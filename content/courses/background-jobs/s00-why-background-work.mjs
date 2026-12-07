/**
 * background-jobs — Section 0 — Why background work / Mục 0 — Vì sao cần việc chạy nền
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-01T20:33. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why background work|||Mục 0 — Vì sao cần việc chạy nền",
  description: "Request phải nhanh; việc chậm đi đâu.",
  lessons: [
    {
      title: "Start here (1/2) — What queues and background jobs are, and why every real app has them|||Bắt đầu tại đây (1/2) — Hàng đợi và việc chạy nền là gì, vì sao app thật nào cũng có",
      slug: "job-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Bài mở đầu (1/2) khoá Hàng đợi & việc chạy nền: hiểu hàng đợi qua hình ảnh đời thường, lịch sử message queue, 3 nhóm việc nền kinh điển chạy thật trên BullMQ/Redis, dự án xuyên suốt LabFlow Notify và câu hỏi phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Overview</span>
<h2>Before your first worker: what queues and background jobs are, and why every real app has them</h2>
<p class="lead">Almost every web tutorial ends with an Express route that saves a row to PostgreSQL and returns <code>201 Created</code>. Real applications do not stop there. The moment a student books a lab room, your system also has to send a confirmation email, resize an uploaded proof photo, schedule a 24-hour reminder, and update a nightly report. This lesson is the front door of the <strong>Queues &amp; Background Jobs</strong> course: you will understand queues through everyday pictures, trace three decades of message-queue history, see three real BullMQ demos run on Redis, pick your capstone project, and learn what interviewers actually test.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js — Lesson 13.1: A request is not the place for heavy work</a>: why doing slow work directly inside an HTTP handler hurts latency and drops requests when a downstream service hits its connection limit, and the basic receive-enqueue-respond split. This course does not repeat that introduction — instead, we build the full mental model and go deep into BullMQ internals, failure recovery, idempotency, scheduling, transactional outbox, production operations, and incident drills.</p></div>

<p>This lesson is Part 1 of "Start here". <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Part 2</a> walks through real incidents when teams ship without a queue (or misuse one) and lays out your week-by-week study rhythm. After that, <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Lesson 0.1</a> formalises the producer-queue-consumer model and <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> sets up Redis and BullMQ cleanly for local development.</p>

<h3>1. What a queue and a background job are — everyday pictures first</h3>
<p>Forget distributed-systems jargon for two minutes and step into a busy restaurant kitchen at noon. When thirty diners order at once, the waiter does <strong>not</strong> stand in the kitchen waiting twelve minutes for the chef to fry rice before walking back to table 2. Instead, the waiter writes an order slip, clips it onto the metal rail above the pass, and immediately walks back to greet the next table. Behind the counter, chefs pull slips off the rail at their own pace. If one dish takes longer, the waiter is still fast; if a rush hits at 12:15, slips pile up neatly on the rail instead of being thrown on the floor.</p>

<p>Every concept you will master in this course maps cleanly to an everyday picture:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Order rail = Queue</span><span class="v">A durable holding line (here stored in Redis) where tasks wait safely until a worker is free.</span></div>
  <div class="kv"><span class="k">Waiter = Producer</span><span class="v">Your HTTP API route (Express/NestJS). It validates input, writes the database record, clips a small job slip onto the rail, and responds in milliseconds.</span></div>
  <div class="kv"><span class="k">Chef = Worker</span><span class="v">A separate Node.js process that pulls jobs off the queue and executes slow or failure-prone work outside the HTTP request cycle.</span></div>
  <div class="kv"><span class="k">Active stoves = Concurrency</span><span class="v">How many jobs one worker handles at the same time (e.g., 5 concurrent email sends instead of 500 hammering the SMTP server).</span></div>
  <div class="kv"><span class="k">Calling back later = Retry + Backoff</span><span class="v">When a customer does not pick up, you wait a little longer before each redial instead of calling ten times in one second.</span></div>
  <div class="kv"><span class="k">Undeliverable mail bin = Dead-letter</span><span class="v">Post-office drawer for letters with an invalid address: set aside so they do not clog the sorting belt, ready for a human to inspect.</span></div>
  <div class="kv"><span class="k">Elevator button = Idempotent</span><span class="v">Pressing floor 4 five times still sends the elevator to floor 4 once — running the same job twice must not send two invoices or double-charge.</span></div>
  <div class="kv"><span class="k">Shift-handover log = Outbox</span><span class="v">Writing the task into the same database transaction as the booking so a crash between database commit and queue push can never lose work.</span></div>
  <div class="kv"><span class="k">Chef fainting mid-dish = Stalled job</span><span class="v">If a worker process crashes while holding a job, the lock expires and another worker detects and reclaims the unfinished slip.</span></div>
</div>

<p>Put those pieces together into one flow for <strong>LabFlow Notify</strong> — the background-work subsystem of a lab-room booking app:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">HTTP request arrives</span><span class="lz-d"><code>POST /api/bookings</code> validates the slot, saves booking <code>BK-101</code> in PostgreSQL, and gets the new booking ID.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Producer enqueues 3 slips</span><span class="lz-d">Express pushes three tiny JSON jobs into Redis via BullMQ (confirmation email, proof-photo resize, 24h reminder) and returns <code>201 Created</code> in a few milliseconds.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Redis holds the state</span><span class="lz-d">Immediate jobs sit in <code>wait</code> lists; the 24h reminder sits in a <code>delayed</code> sorted set ordered by wake-up timestamp.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Dedicated workers execute</span><span class="lz-d"><code>notify-worker</code> talks to the mail server; <code>media-worker</code> compresses the image separately so heavy image work never delays emails.</span></div>
</div>

<p>Under the hood, a BullMQ setup is a clean five-layer stack — and notice that BullMQ is a <em>library</em> inside your Node.js processes, not a separate broker daemon you have to install:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Web API (Producer)</span><span class="lz-v">Express / NestJS handles HTTP traffic, persists core business state in PostgreSQL, and calls <code>queue.add(...)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">BullMQ Client Layer</span><span class="lz-v">Runs atomic Lua scripts inside Redis so moving a job from waiting → active → completed/failed never corrupts state under concurrency.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis (Queue Store)</span><span class="lz-v">Holds job hashes, wait lists, delayed sorted sets, locks, and event streams. Must use <code>maxmemory-policy noeviction</code> so Redis never silently deletes queued jobs.</span></div>
  <div class="lz-layer"><span class="lz-k">Worker Processes</span><span class="lz-v">Standalone Node.js processes (or Docker Compose services) running <code>new Worker(...)</code> with independent scaling and graceful shutdown.</span></div>
  <div class="lz-layer"><span class="lz-k">Downstream Targets</span><span class="lz-v">SMTP / Mailpit, Cloudflare R2 object storage, third-party webhooks, or PostgreSQL tables updated asynchronously.</span></div>
</div>

<h3>2. Where message queues came from — 30+ years of evolution</h3>
<p>Queues are not a Node.js fad. Banks, airlines, and e-commerce platforms invented them decades ago because networks drop packets and downstream systems fail or slow down at peak hours. Every modern tool you hear about in interviews sits on one clear timeline:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1993</span><div class="lz-nbody"><div class="lz-ntitle">IBM MQSeries — commercial messaging is born</div><div class="lz-nsub">IBM introduced MQSeries so banks and enterprises could pass financial messages reliably across mainframes and servers even when one side was temporarily offline.</div></div></div>
  <div class="lz-node"><span class="lz-badge">~2003</span><div class="lz-nbody"><div class="lz-ntitle">AMQP initiated at JPMorgan Chase</div><div class="lz-nsub">Instead of locking into proprietary vendor protocols, engineers at JPMorgan Chase started designing an open wire protocol — the Advanced Message Queuing Protocol (AMQP) — for interoperable messaging.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2004–2006</span><div class="lz-nbody"><div class="lz-ntitle">Amazon SQS — managed cloud queues</div><div class="lz-nsub">One of the earliest AWS services (beta in 2004, generally available in 2006), proving that teams could decouple distributed services using a hosted HTTP queue without operating broker hardware themselves.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2007</span><div class="lz-nbody"><div class="lz-ntitle">RabbitMQ — open-source AMQP broker</div><div class="lz-nsub">Built in Erlang implementing AMQP 0-9-1, RabbitMQ brought flexible routing (exchanges, bindings, acknowledgements) to startups and mid-size teams.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2009</span><div class="lz-nbody"><div class="lz-ntitle">Redis — fast in-memory data structures</div><div class="lz-nsub">Created by Salvatore Sanfilippo. Fast lists, hashes, sorted sets, streams, and atomic Lua scripting turned Redis into the backbone for lightweight application job queues (Sidekiq in Ruby, Bull and later BullMQ in Node.js).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2011–2012</span><div class="lz-nbody"><div class="lz-ntitle">Apache Kafka — distributed commit log</div><div class="lz-nsub">Built at LinkedIn, open-sourced in early 2011, and graduated to an Apache top-level project in 2012. Designed for high-throughput, replayable event streams across many consumers — fundamentally a log, not a task queue.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Today</span><div class="lz-nbody"><div class="lz-ntitle">BullMQ on Redis — pragmatic default for Node.js</div><div class="lz-nsub">Developed by Taskforce.sh as the successor to the older Bull library. Rewritten in TypeScript, using Redis and atomic Lua scripts, BullMQ gives Node.js teams retries, delays, job schedulers, parent-child flows, rate limits, and deduplication without adding a second broker when Redis is already in the stack.</div></div></div>
</div>

<p>The big takeaway from that timeline: when you learn <strong>locks, visibility, retries, dead letters, idempotency, and outbox</strong> through BullMQ in this course, you are not memorising one library. You are learning the shared vocabulary behind RabbitMQ, SQS, and Kafka as well (which we compare head-to-head in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Chapter 7</a>).</p>

<h3>3. How this course relates to neighbouring technologies and courses</h3>
<p>Beginners often confuse "queue", "Redis Pub/Sub", "Kafka", "HTTP 202", and "cron". Here is how the pieces fit together across the technologies and courses on this site:</p>

<table>
  <thead>
    <tr><th>Technology / Neighbouring course</th><th>What it actually does</th><th>How it connects to this course</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Ch. 13 (BullMQ intro)</a></td><td>Introduces basic <code>Queue</code>/<code>Worker</code>, simple retry, and why slow work leaves the request.</td><td>Our starting line. This course goes far deeper: full state machine, stalled-job locks, custom backoff, deduplication, multi-instance cron, flows, outbox, sagas, and production ops.</td></tr>
    <tr><td><a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis — Ch. 8 (Pub/Sub &amp; Streams)</a></td><td>Low-level primitives: fire-and-forget Pub/Sub and append-only Streams with consumer groups.</td><td>BullMQ sits <em>on top of</em> Redis data structures and Lua scripts so you do not hand-roll locking, retries, or delayed timers.</td></tr>
    <tr><td><a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Ch. 10 (Async API &amp; Webhooks)</a></td><td>Designs the HTTP contract: <code>202 Accepted</code>, status polling endpoints, webhook signatures.</td><td>API Design covers the front door (what the client sees); this course builds the kitchen behind that <code>202</code>.</td></tr>
    <tr><td><a href="/courses/kafka">Apache Kafka</a></td><td>Distributed append-only log for high-volume event streaming and replay across multiple services.</td><td>Not a drop-in replacement for task queues like "remind booking #42 in 24h". We compare them in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>.</td></tr>
    <tr><td><a href="/courses/distributed-systems">Distributed Systems</a> &amp; <a href="/courses/system-design">System Design</a></td><td>Theory and architecture of partial failure, consensus, scaling, and data consistency.</td><td>We apply those exact principles concretely in Node.js: at-least-once delivery (Ch. 3), dual-write &amp; outbox (Ch. 6), sagas.</td></tr>
    <tr><td><a href="/courses/nestjs/learn?lessonSlug=nst-9-1-bullmq">NestJS — Ch. 9 (@nestjs/bullmq)</a></td><td>Wraps BullMQ inside NestJS dependency injection, decorators, and modules.</td><td>Same BullMQ engine underneath — everything you learn here transfers directly when a company uses NestJS.</td></tr>
    <tr><td><a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot — Ch. 14 (@Async, Outbox, RabbitMQ)</a></td><td>Java ecosystem equivalents: thread pools, <code>@Scheduled</code>, transactional outbox, and RabbitMQ.</td><td>If you interview for both Node.js and Java roles, the patterns (idempotency, outbox, DLQ) are identical — only the SDK changes.</td></tr>
  </tbody>
</table>

<h3>4. Three classic background jobs — run them for real on BullMQ</h3>
<p>Every production app — whether a student booking portal, an e-commerce store, or a content platform — quickly collects three core families of background work: <strong>sending emails</strong>, <strong>processing images/media</strong>, and <strong>scheduled reminders</strong>. Let us run all three right now using real BullMQ 5.81.6 on a temporary local Redis server.</p>

<p><em>Note on environment:</em> all demos below were executed on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6); millisecond timings on your laptop will differ slightly, and concurrent runs can vary in exact timestamps. On Node 22 LTS, all <code>.mjs</code> scripts run directly with <code>node</code> (if you later write <code>.ts</code> files directly, Node 22.18+ and 23.6+ strip types natively; older Node 22 needs <code>--experimental-strip-types</code>). Because no real SMTP server is assumed here, the mail step simulates an SMTP/Mailpit call with an async timer and log line. The helper <code>batRedisTam</code> imported in the demos below only starts a temporary <code>redis-server</code> on the authoring machine — to copy and run any snippet in your own local folder against a Redis server on port <code>6379</code>, install <code>npm i bullmq ioredis</code>, remove the <code>batRedisTam</code> import/call and <code>await r.tat()</code>, and replace <code>port: r.port</code> with <code>port: 6379</code>.</p>

<h4>Demo 1 — One booking request spawns 3 jobs across 2 queues</h4>
<p>Notice an architectural habit right from day one: we put emails/reminders on <code>labflow-notify</code> and image resizing on a <strong>separate</strong> queue <code>labflow-media</code> so a burst of large image uploads can never starve a confirmation email. To listen for job completion or failure from outside the workers, the script also opens a <code>QueueEvents</code> instance — it maintains a dedicated connection reading BullMQ's Redis Stream of queue events, and calling <code>waitUntilReady()</code> ensures that listener is subscribed before any jobs are enqueued.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-8-bat-dau-tai-day/01-ba-viec-nen-labflow.mjs</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const r = await batRedisTam(18601);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const t0 = Date.now();
const ms = () =&gt; String(Date.now() - t0).padStart(4, ' ') + 'ms';

const notifyQueue = new Queue('labflow-notify', { connection });
const mediaQueue = new Queue('labflow-media', { connection });
const notifyEvents = new QueueEvents('labflow-notify', { connection });
const mediaEvents = new QueueEvents('labflow-media', { connection });
let notifyWorker, mediaWorker;

try {
  await Promise.all([notifyEvents.waitUntilReady(), mediaEvents.waitUntilReady()]);

  <span class="tok-comment">// Simulate POST /api/bookings after booking BK-101 is saved in DB</span>
  const enqueueStart = Date.now();
  const jEmail = await notifyQueue.add('booking-confirm-email', { bookingId: 'BK-101', room: 'Lab-P304' });
  const jImage = await mediaQueue.add('resize-proof-photo', {
    bookingId: 'BK-101', fileKey: 'proofs/bk-101-raw.jpg', sizes: [320, 800],
  });
  const jRemind = await notifyQueue.add(
    'booking-reminder-24h',
    { bookingId: 'BK-101', room: 'Lab-P304', slot: '14:00' },
    { delay: 450, jobId: 'remind-BK-101' }, <span class="tok-comment">// 450ms stands in for 24h</span>
  );
  const enqueueMs = Date.now() - enqueueStart;

  console.log(&#96;[&#36;{ms()}] HTTP POST /api/bookings -&gt; 201 Created (đẩy 3 job hết &#36;{enqueueMs}ms)&#96;);
  console.log(&#96;        job email=&#36;{jEmail.id} (&#36;{await jEmail.getState()}) | ảnh=&#36;{jImage.id} (&#36;{await jImage.getState()}) | nhắc=&#36;{jRemind.id} (&#36;{await jRemind.getState()})&#96;);

  let doneCount = 0, allDone;
  const finished = new Promise((resolve) =&gt; { allDone = resolve; });
  const markDone = () =&gt; { if (++doneCount === 3) allDone(); };

  notifyWorker = new Worker('labflow-notify', async (job) =&gt; {
    console.log(&#96;[&#36;{ms()}] [notify-worker] nhận &#36;{job.name} (booking=&#36;{job.data.bookingId})&#96;);
    await sleep(80); <span class="tok-comment">// simulated Mailpit/SMTP send</span>
    return { channel: 'email-sim', bookingId: job.data.bookingId };
  }, { connection, concurrency: 2 });

  mediaWorker = new Worker('labflow-media', async (job) =&gt; {
    console.log(&#96;[&#36;{ms()}] [media-worker]  nhận &#36;{job.name} (&#36;{job.data.fileKey})&#96;);
    await sleep(80); await job.updateProgress(50);
    await sleep(80); await job.updateProgress(100);
    return { thumbnails: ['320w.webp', '800w.webp'] };
  }, { connection, concurrency: 1 });

  notifyEvents.on('completed', ({ jobId, returnvalue }) =&gt; {
    console.log(&#96;[&#36;{ms()}] [event] labflow-notify xong job=&#36;{jobId} -&gt; &#36;{JSON.stringify(returnvalue)}&#96;);
    markDone();
  });
  mediaEvents.on('completed', ({ jobId, returnvalue }) =&gt; {
    console.log(&#96;[&#36;{ms()}] [event] labflow-media  xong job=&#36;{jobId} -&gt; &#36;{JSON.stringify(returnvalue)}&#96;);
    markDone();
  });

  await finished;
  console.log(&#96;[&#36;{ms()}] Tổng kết labflow-notify:&#96;, JSON.stringify(await notifyQueue.getJobCounts('waiting', 'delayed', 'completed', 'failed')));
  console.log(&#96;[&#36;{ms()}] Tổng kết labflow-media :&#96;, JSON.stringify(await mediaQueue.getJobCounts('waiting', 'delayed', 'completed', 'failed')));
} finally {
  await Promise.allSettled([notifyWorker?.close(), mediaWorker?.close(), notifyEvents.close(), mediaEvents.close(), notifyQueue.close(), mediaQueue.close()]);
  await r.tat();
}</code></pre>

<div class="out">[  17ms] HTTP POST /api/bookings -&gt; 201 Created (đẩy 3 job hết 5ms)
        job email=1 (waiting) | ảnh=1 (waiting) | nhắc=remind-BK-101 (delayed)
[  26ms] [media-worker]  nhận resize-proof-photo (proofs/bk-101-raw.jpg)
[  26ms] [notify-worker] nhận booking-confirm-email (booking=BK-101)
[ 109ms] [event] labflow-notify xong job=1 -&gt; {"channel":"email-sim","bookingId":"BK-101"}
[ 190ms] [event] labflow-media  xong job=1 -&gt; {"thumbnails":["320w.webp","800w.webp"]}
[ 564ms] [notify-worker] nhận booking-reminder-24h (booking=BK-101)
[ 646ms] [event] labflow-notify xong job=remind-BK-101 -&gt; {"channel":"email-sim","bookingId":"BK-101"}
[ 647ms] Tổng kết labflow-notify: {"waiting":0,"delayed":0,"completed":2,"failed":0,"paused":0}
[ 647ms] Tổng kết labflow-media : {"waiting":0,"delayed":0,"completed":1,"failed":0,"paused":0}</div>

<p>Read the timeline from that single run: the HTTP route finished enqueuing all three jobs in <strong>5ms</strong>. Both immediate jobs started in parallel on separate workers at 26ms (email finished at 109ms, image resize finished at 190ms), while the delayed reminder stayed untouched in Redis until its timer matured (~564ms) and only then executed. Notice also <code>maxRetriesPerRequest: null</code> on the connection object (mandatory whenever you pass an existing <code>ioredis</code> instance to a <code>Worker</code> or <code>QueueEvents</code>): if Redis temporarily drops the network connection, blocking commands wait patiently to reconnect instead of being aborted by ioredis with <code>MaxRetriesPerRequestError</code> after its default 20 retry attempts.</p>

<h4>Demo 2 — Look inside Redis and cancel an old reminder when the student reschedules</h4>
<p>What if the student booked Lab P201 for 14:00, and ten minutes later moves the booking to 16:00? If you cannot locate and remove the scheduled reminder in Redis, the student gets a confusing reminder for the old slot. By assigning a deterministic <code>jobId</code>, you can inspect the exact Redis keys BullMQ created and cleanly remove the old job before scheduling the new one:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-8-bat-dau-tai-day/02-huy-nhac-khi-doi-lich.mjs</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const r = await batRedisTam(18602);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });
const queue = new Queue('labflow-reminders', { connection });
let worker;

try {
  await queue.add('booking-reminder', { bookingId: 'BK-205', room: 'Lab-P201', slot: '14:00' }, { delay: 200, jobId: 'remind-BK-205-v1' });

  const keys = (await redis.keys('bull:labflow-reminders:*')).sort();
  console.log('=== Các khoá BullMQ trong Redis khi có 1 job delayed ===');
  for (const k of keys) console.log(&#96;  &#36;{k.padEnd(44, ' ')} -&gt; &#36;{await redis.type(k)}&#96;);
  console.log('Đếm trước khi đổi lịch:', JSON.stringify(await queue.getJobCounts('waiting', 'delayed', 'completed')));

  <span class="tok-comment">// Student reschedules BK-205 from 14:00 to 16:00</span>
  const oldJob = await queue.getJob('remind-BK-205-v1');
  if (oldJob) {
    console.log(&#96;Tìm thấy job cũ: id=&#36;{oldJob.id}, state=&#36;{await oldJob.getState()}, slot=&#36;{oldJob.data.slot}&#96;);
    await oldJob.remove();
    console.log('Đã huỷ job nhắc lịch cũ remind-BK-205-v1.');
  }

  await queue.add('booking-reminder', { bookingId: 'BK-205', room: 'Lab-P201', slot: '16:00' }, { delay: 350, jobId: 'remind-BK-205-v2' });
  console.log('Đã tạo job nhắc lịch mới remind-BK-205-v2 (slot=16:00, delay=350ms).');

  const sent = [];
  worker = new Worker('labflow-reminders', async (job) =&gt; {
    sent.push({ id: job.id, slot: job.data.slot });
    console.log(&#96;[worker] gửi nhắc lịch: id=&#36;{job.id}, phòng=&#36;{job.data.room}, giờ=&#36;{job.data.slot}&#96;);
  }, { connection });

  await sleep(550);
  console.log(&#96;Tổng số nhắc lịch đã gửi: &#36;{sent.length} -&gt; &#36;{JSON.stringify(sent)}&#96;);
} finally {
  await Promise.allSettled([worker?.close(), queue.close(), redis.quit()]);
  await r.tat();
}</code></pre>

<div class="out">=== Các khoá BullMQ trong Redis khi có 1 job delayed ===
  bull:labflow-reminders:delayed               -&gt; zset
  bull:labflow-reminders:events                -&gt; stream
  bull:labflow-reminders:id                    -&gt; string
  bull:labflow-reminders:marker                -&gt; zset
  bull:labflow-reminders:meta                  -&gt; hash
  bull:labflow-reminders:remind-BK-205-v1      -&gt; hash
Đếm trước khi đổi lịch: {"waiting":0,"delayed":1,"completed":0,"paused":0}
Tìm thấy job cũ: id=remind-BK-205-v1, state=delayed, slot=14:00
Đã huỷ job nhắc lịch cũ remind-BK-205-v1.
Đã tạo job nhắc lịch mới remind-BK-205-v2 (slot=16:00, delay=350ms).
[worker] gửi nhắc lịch: id=remind-BK-205-v2, phòng=Lab-P201, giờ=16:00
Tổng số nhắc lịch đã gửi: 1 -&gt; [{"id":"remind-BK-205-v2","slot":"16:00"}]</div>

<p>Look at those Redis data types: <code>delayed</code> is a <strong>Sorted Set (<code>zset</code>)</strong> scored by release time, <code>events</code> is a <strong>Redis Stream</strong>, and the job itself (<code>remind-BK-205-v1</code>) is a <strong>Hash</strong>. Nothing is magical or hidden — you can always inspect it directly with <code>redis-cli</code>. We will master reminder lifecycles and edge cases in <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>.</p>

<h4>Demo 3 — "What if the mail server flakes, or the user triple-clicks?"</h4>
<p>Two classic "what if" scenarios happen on almost every student demo day: (A) the third-party mail provider temporarily returns <code>SMTP 421 Service busy</code>, and (B) an impatient user clicks "Resend confirmation" three times in one second. BullMQ 5 handles both cleanly with <code>attempts</code> + exponential <code>backoff</code> and the <code>deduplication</code> option (which replaces the deprecated <code>debounce</code> option from earlier releases):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-8-bat-dau-tai-day/03-thu-lai-va-chong-trung.mjs</span>
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const r = await batRedisTam(18603);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-safe-mail', { connection });
let worker;

try {
  const t0 = Date.now();
  const ms = () =&gt; String(Date.now() - t0).padStart(4, ' ') + 'ms';
  let smtpCallsFor301 = 0, okFor301 = false, sentFor309 = 0, doneA, doneB;
  const waitA = new Promise((res) =&gt; { doneA = res; });
  const waitB = new Promise((res) =&gt; { doneB = res; });

  worker = new Worker('labflow-safe-mail', async (job) =&gt; {
    if (job.name === 'flaky-mail') {
      smtpCallsFor301++;
      const attempt = job.attemptsMade + 1;
      const maxAttempts = job.opts.attempts ?? 1;
      if (attempt &lt; 3) {
        console.log(&#96;[&#36;{ms()}] [A] lần thử &#36;{attempt}/&#36;{maxAttempts} cho &#36;{job.data.bookingId} -&gt; LỖI tạm: SMTP 421 Service busy&#96;);
        throw new Error('SMTP 421 Service busy');
      }
      console.log(&#96;[&#36;{ms()}] [A] lần thử &#36;{attempt}/&#36;{maxAttempts} cho &#36;{job.data.bookingId} -&gt; THÀNH CÔNG (email đã gửi)&#96;);
      okFor301 = true;
      doneA();
      return { ok: true, attempts: attempt };
    }
    if (job.name === 'confirm-click') {
      sentFor309++;
      console.log(&#96;[&#36;{ms()}] [B] worker xử lý confirm-click cho &#36;{job.data.bookingId} (lần gửi thứ &#36;{sentFor309})&#96;);
      await sleep(60); doneB();
      return { ok: true };
    }
  }, { connection });

  worker.on('failed', (job, err) =&gt; {
    if (job?.name === 'flaky-mail' &amp;&amp; job.attemptsMade &gt;= (job.opts.attempts ?? 1)) {
      console.log(&#96;[&#36;{ms()}] [A] &#36;{job.data.bookingId} dừng hẳn sau &#36;{job.attemptsMade} lần thử: &#36;{err.message}&#96;);
      doneA();
    }
  });

  console.log('=== A) Máy gửi mail chập chờn: attempts=3, exponential backoff delay=120ms ===');
  await queue.add('flaky-mail', { bookingId: 'BK-301' }, { attempts: 3, backoff: { type: 'exponential', delay: 120 } });
  await waitA;

  console.log('=== B) Bấm gửi lại 3 lần liên tiếp: deduplication { id, ttl: 5000 } ===');
  const calls = [];
  for (let i = 1; i &lt;= 3; i++) {
    const j = await queue.add('confirm-click', { bookingId: 'BK-309', click: i }, { deduplication: { id: 'confirm-BK-309', ttl: 5000 } });
    calls.push(&#96;lần &#36;{i} -&gt; jobId=&#36;{j.id}&#96;);
  }
  console.log('Kết quả 3 lần queue.add:', calls.join(' | '));
  await waitB;
  await sleep(150);
  console.log(&#96;Kết quả cuối: BK-301 gọi SMTP &#36;{smtpCallsFor301} lần (&#36;{okFor301 ? &#96;tới đích ở lần &#36;{smtpCallsFor301}&#96; : &#96;dừng hẳn sau &#36;{smtpCallsFor301} lần lỗi&#96;}); BK-309 gửi đúng &#36;{sentFor309} email.&#96;);
} finally {
  await Promise.allSettled([worker?.close(), queue.close()]);
  await r.tat();
}</code></pre>

<div class="out">=== A) Máy gửi mail chập chờn: attempts=3, exponential backoff delay=120ms ===
[  10ms] [A] lần thử 1/3 cho BK-301 -&gt; LỖI tạm: SMTP 421 Service busy
[ 157ms] [A] lần thử 2/3 cho BK-301 -&gt; LỖI tạm: SMTP 421 Service busy
[ 462ms] [A] lần thử 3/3 cho BK-301 -&gt; THÀNH CÔNG (email đã gửi)
=== B) Bấm gửi lại 3 lần liên tiếp: deduplication { id, ttl: 5000 } ===
[ 464ms] [B] worker xử lý confirm-click cho BK-309 (lần gửi thứ 1)
Kết quả 3 lần queue.add: lần 1 -&gt; jobId=2 | lần 2 -&gt; jobId=2 | lần 3 -&gt; jobId=2
Kết quả cuối: BK-301 gọi SMTP 3 lần (tới đích ở lần 3); BK-309 gửi đúng 1 email.</div>

<p>In Part A, attempt 1 failed at 10ms, attempt 2 waited ~147ms (around the 120ms base delay), and attempt 3 waited ~305ms (roughly double — exponential backoff) before succeeding. In Part B, all three clicks returned the exact same <code>jobId=2</code>, and the worker sent <strong>one</strong> email instead of spamming the inbox. We cover retry edge cases and <code>UnrecoverableError</code> in <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a> and deduplication deeply in <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>.</p>

<h4>How this plugs into your Express + TypeScript backend</h4>
<p>In a real project (like your SWP391 repo or a VPS Compose stack), the producer lives in your web server and the worker runs as its own process — here is the minimal shape:</p>

<pre><code class="language-typescript"><span class="tok-comment">// api/routes/bookings.ts (producer — runs inside the Express web container)</span>
app.post('/api/bookings', async (req, res) =&gt; {
  const booking = await prisma.booking.create({ data: req.body });
  <span class="tok-comment">// Pass only IDs and small metadata — never dump huge objects or secrets into Redis</span>
  await notifyQueue.add('booking-confirm-email', { bookingId: booking.id }, {
    attempts: 5,
    backoff: { type: 'exponential', delay: 2000 },
    deduplication: { id: &#96;confirm-&#36;{booking.id}&#96;, ttl: 60_000 },
  });
  return res.status(201).json({ id: booking.id, status: 'confirmed' });
});

<span class="tok-comment">// worker/notify.worker.ts (separate Node.js process / Docker Compose service)</span>
const worker = new Worker('labflow-notify', async (job) =&gt; {
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: job.data.bookingId } });
  await mailClient.sendConfirmation(booking);
}, { connection: redisConnection, concurrency: 5 });</code></pre>
<p><em>(This snippet is illustrative and not executed standalone here because it assumes a full Express + Prisma app; every BullMQ queue, retry, and deduplication behaviour inside it ran for real in Demos 1–3 above.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I put an array <code>const queue = []</code> in Express memory, so I have a background queue."</strong> An in-process array disappears the instant your Node.js process restarts during a deploy or crashes out of memory, cannot be shared across two containers, and shares the same single-threaded event loop as your HTTP routes (one heavy image-resize job stalls every user request). Even if you start a BullMQ <code>Worker</code> inside your Express process as a shortcut in dev, split it into a separate process before production (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>).</p></div>

<h3>5. Real-world incidents, attacker view, and real production constraints</h3>
<p>Background jobs solve real problems, yet they also introduce new failure modes if treated as "fire and forget". Three concrete realities explain why companies treat queue engineering seriously:</p>

<div class="note-ct"><strong>Real constraints on cuongthai.com:</strong>
<ul>
  <li><strong>Cloudflare 524 timeouts (~100–125 seconds):</strong> Cloudflare cuts any HTTP request that waits longer than roughly 100–125 seconds. Long-running AI tasks cannot sit inside a synchronous HTTP response — they must move to streaming or background jobs.</li>
  <li><strong>Desktop release incident (19–20/08/2026):</strong> Multiple sessions triggered releases concurrently, causing 11 version bumps in 4.5 hours; several bumped versions were never published (everyone assumed they were done) and one version was built twice on top of the same release. GitHub Actions <code>concurrency:</code> only <em>queued</em> overlapping runs instead of <em>blocking</em> duplicates. Fix: a single release script checking that no build is running and the version was never published, plus a workflow guard blocking overwrites. That exact lesson applies to job queues: <strong>queuing does not automatically prevent duplicate business actions — you still need deduplication and idempotency</strong>.</li>
</ul>
</div>

<ul>
  <li><strong>Silent background failure — GitLab.com database outage (31/01/2017):</strong> According to GitLab's official postmortem (10/02/2017), after an administrator accidentally deleted production data on the primary database, the team discovered that scheduled <code>pg_dump</code> backup jobs had been failing silently due to a version mismatch — and the failure alert emails were being rejected by DMARC. <strong>Lesson:</strong> a background job that fails quietly without alerting or dead-letter monitoring is worse than a loud error, because everyone trusts it until disaster strikes.</li>
  <li><strong>Retries without idempotency — Stripe (2017):</strong> Stripe published its well-known engineering post on idempotency keys (<code>stripe.com/blog/idempotency</code>) explaining why network retries inevitably deliver the same payment command more than once and how unique idempotency keys let servers return the original result safely instead of charging twice.</li>
  <li><strong>Attacker's perspective — queue flooding and poison pills:</strong> If an attacker finds an unthrottled endpoint that enqueues heavy work (uploading huge files to trigger image resizing, or spamming "resend verification email"), they can fill Redis memory (<strong>queue flooding</strong>) or craft malformed input that makes workers crash repeatedly across retries (<strong>poison pill</strong>), starving legitimate users. <strong>Defences:</strong> put strict rate limits and payload validation at the HTTP edge <em>before</em> <code>queue.add()</code>, cap payload size, isolate high-risk jobs into separate queues, throw <code>UnrecoverableError</code> on invalid data instead of retrying, and monitor queue depth.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "it is in a queue, so it runs once and never fails quietly."</strong> Queues give you <em>at-least-once</em> delivery, not magic <em>exactly-once</em> execution. If a worker finishes charging a card and crashes one millisecond before acknowledging Redis, another worker will run the same job again (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a>). And if a scheduled job fails silently with no alert, nobody notices until users complain — or until you need that backup.</p></div>

<h3>6. Large systems in production (verified official sources)</h3>
<p>Messaging and background-job architectures are foundational infrastructure across major engineering organisations:</p>
<ul>
  <li><strong>LinkedIn &amp; Apache Kafka:</strong> LinkedIn built Kafka internally to handle real-time activity streams and data pipelines across services, open-sourced it in early 2011, and contributed it to the Apache Software Foundation (top-level project in 2012) — documented in the official Apache Kafka documentation.</li>
  <li><strong>Amazon / AWS (SQS):</strong> Amazon built Simple Queue Service as one of the earliest AWS cloud building blocks (beta 2004, general availability 2006) so distributed cloud components can buffer bursts and decouple failures — documented in the official AWS SQS Developer Guide.</li>
  <li><strong>JPMorgan Chase &amp; AMQP / RabbitMQ:</strong> Financial systems at JPMorgan Chase initiated AMQP (~2003) to standardise reliable messaging across trading and banking platforms, directly leading to RabbitMQ (2007) — documented in the official RabbitMQ documentation.</li>
  <li><strong>Stripe:</strong> Uses idempotency keys and safe retry design across payment APIs and asynchronous webhooks so transient network failures never produce duplicate charges — documented on Stripe's official engineering blog (2017).</li>
  <li><strong>Node.js production backends with BullMQ:</strong> Across modern TypeScript/Node.js product teams that already run Redis, BullMQ (maintained by Taskforce.sh) is widely adopted for transactional emails, media pipelines, scheduled reminders, and webhook delivery because it keeps operational overhead small while offering atomic Lua-backed guarantees.</li>
</ul>

<h3>7. Prerequisites, career impact, and course map</h3>
<p><strong>What you need before starting:</strong> basic <a href="/courses/nodejs">Node.js</a> and <a href="/courses/typescript">TypeScript</a>, foundational <a href="/courses/redis">Redis</a>, basic <a href="/courses/postgresql">PostgreSQL</a> / <a href="/courses/prisma-orm">Prisma</a>, and beginner <a href="/courses/docker">Docker</a>. Even if a topic feels rusty, this course is self-contained from zero — every prerequisite concept is briefly refreshed where it is used.</p>

<p><strong>What you can build and which roles test this:</strong> Backend Developer (Node.js/TypeScript — including OJT internships at outsourcing firms like FPT Software and Junior/Mid roles), Full-Stack Developer, and Platform/Infrastructure Engineer. After completing all 10 chapters, you will be able to separate slow I/O and CPU jobs cleanly from Express/NestJS routes, design idempotent workers, prevent duplicate cron executions across multiple containers, implement the transactional outbox pattern on PostgreSQL, monitor queue depth and latency, and deploy workers without dropping in-flight jobs.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Before</span><div class="lz-nbody"><div class="lz-ntitle">Foundations</div><div class="lz-nsub"><a href="/courses/nodejs">Node.js</a> · <a href="/courses/typescript">TypeScript</a> · <a href="/courses/redis">Redis</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/docker">Docker</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Along</span><div class="lz-nbody"><div class="lz-ntitle">Best studied side-by-side</div><div class="lz-nsub"><a href="/courses/api-design">API Design</a> (Ch. 10 async APIs &amp; webhooks) · <a href="/courses/media-processing">Media Processing (Sharp + FFmpeg)</a> · <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a> · <a href="/courses/socket-io">Socket.IO</a> (pushing job completion to the browser)</div></div></div>
  <div class="lz-node"><span class="lz-badge">Next</span><div class="lz-nbody"><div class="lz-ntitle">Where to go after this course</div><div class="lz-nsub"><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> · <a href="/courses/deploy-vps">Deploy to VPS</a> · <a href="/courses/testing">Testing</a> · <a href="/courses/kafka">Apache Kafka</a> · <a href="/courses/distributed-systems">Distributed Systems</a> · <a href="/courses/system-design">System Design</a> · <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a> (SQS)</div></div></div>
  <div class="lz-node"><span class="lz-badge">Paths</span><div class="lz-nbody"><div class="lz-ntitle">Site roadmaps that include queues</div><div class="lz-nsub"><a href="/roadmap/nodejs">Node.js Roadmap</a> · <a href="/roadmap/backend">Backend Roadmap</a> · <a href="/roadmap/fullstack">Full-Stack Roadmap</a> · <a href="/roadmap/system-design">System Design Roadmap</a></div></div></div>
</div>

<h3>8. Your course-long capstone project — LabFlow Notify (plus 4 alternatives)</h3>
<p>Watching lessons without shipping a system leaves nothing in your hands for interviews. Throughout Chapters 0 to 10, every chapter ends with a <strong>🧪 Chapter Lab + 🛠 Project Milestone</strong> that adds one real piece to your capstone project. In <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chapter 10</a>, you wire everything together in Docker Compose and run a live failure drill.</p>

<p>The default track is <strong>LabFlow Notify</strong> — the background-work engine for the LabFlow lab-room booking application (matching your SWP391 domain): confirmation emails via Mailpit, proof-photo resizing, 24-hour booking reminders with cancellation on reschedule, nightly usage reports, transactional outbox on PostgreSQL, and dead-letter recovery. You may pick LabFlow Notify or choose one of the four variations below (or propose your own):</p>

<table>
  <thead>
    <tr><th>Project topic</th><th>Core background jobs you will build across Chapters 1–10</th><th>Best fit for</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Recommended)</strong></td><td>Confirmation email, proof-photo resize, 24h reminder + cancel on reschedule, outbox on booking creation, nightly lab-usage report.</td><td>Matches every example in the course and plugs directly into an SWP391 booking project.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Appointment confirmation email, SMS/email reminder 24h before check-up, cancel/replace reminder on reschedule, PDF slip generation, end-of-day shift summary.</td><td>Healthcare/booking portfolios; strong focus on delayed jobs and cancellation.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Order invoice email, product image thumbnail pipeline, inventory sync via transactional outbox, rate-limited shipping-carrier webhooks.</td><td>E-commerce backend interviews; strong focus on idempotency and sagas.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Drip-email schedule for enrolled students, background certificate image/PDF rendering, duplicate-send guard, nightly completion digest.</td><td>EdTech / SaaS portfolios; strong focus on batching and job schedulers.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Incoming CI/CD webhook ingestion, deduplication of noisy build alerts, rate-limited Discord/email notifications, dead-letter queue for unreachable webhooks.</td><td>DevOps / platform-engineering interviews; strong focus on rate limits and DLQ.</td></tr>
    <tr><td><strong>6. Custom topic (Your choice)</strong></td><td>Bring your own real app idea as long as it includes: (a) user notification email, (b) heavy media/file processing, (c) delayed or recurring schedule, and (d) one side effect that must never run twice.</td><td>Students already building a startup idea or graduation project.</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Choose and register your capstone topic now:</strong> decide which of the 5 topics above (or your own custom topic meeting the 4 criteria) you will build across all 10 milestones, write down its 4 job types in your project README, and register your capstone project topic before moving on to Lesson 0.9.</p></div>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Queue naming and tiny payloads:</strong> Teams name queues by workload profile and domain (e.g., <code>labflow-notify</code>, <code>labflow-media</code>, <code>labflow-reports</code>) and store only IDs plus a schema version inside <code>job.data</code> (<code>{ v: 1, bookingId: 'BK-101' }</code>) — never raw secrets or multi-megabyte buffers.</li>
  <li><strong>Dead-letter runbook:</strong> Failed jobs after all retries are never silently deleted or ignored. Teams document a clear runbook: inspect the error stack, fix the root cause (code bug or bad external credential), then replay failed jobs in controlled batches.</li>
  <li><strong>Monitoring queue depth and wait latency:</strong> Alert when waiting jobs grow faster than workers drain them (queue depth spike) or when the oldest waiting job exceeds your SLA wait time — because a flat CPU graph can still hide a completely stalled worker.</li>
  <li><strong>Graceful worker deploys:</strong> Before stopping an old worker container during deployment, send <code>SIGTERM</code>, call <code>await worker.close()</code> so in-flight jobs finish cleanly, and only then exit — preventing unnecessary stalled-job re-runs (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
  <li><strong>Mandatory code-review question:</strong> Every pull request touching a worker must answer one question before merge: <em>"What happens if this exact job runs twice?"</em></li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why put email sending or image resizing into a queue instead of doing it inside the Express route?"</strong><br />
  <em>Model answer:</em> Keeping slow I/O or CPU work in the HTTP request makes response times depend on third-party servers, risks gateway timeouts (such as Cloudflare's ~100–125s 524 limit), drops the work permanently on temporary errors, and lets traffic spikes overwhelm downstream limits. A queue decouples the response from execution, buffers bursts, and enables automatic retries.<br />
  <em>Follow-up "why":</em> "Why not just call <code>sendEmail()</code> without <code>await</code> inside Express?" → Because if the Node process crashes, restarts on deploy, or the mail server returns a temporary error, that unawaited promise vanishes with no persistence and no retry.<br />
  <em>Common mistake:</em> Answering only "to make the API faster" while forgetting reliability, retries, and backpressure.</li>

  <li><strong>[Junior 1–2 years] "Can a message queue guarantee a job executes exactly once?"</strong><br />
  <em>Model answer:</em> In distributed systems with networks and process crashes, queues practically provide <em>at-least-once</em> delivery. A worker can complete a side effect (sending an email or calling a payment API) and crash before acknowledging Redis, so the job is redelivered. Therefore, the <em>worker logic itself</em> must be idempotent (using unique DB constraints, processed-job tables, or provider idempotency keys).<br />
  <em>Follow-up "why":</em> "Does BullMQ's <code>deduplication</code> option solve that completely?" → No; deduplication prevents duplicate jobs from entering the queue within a window, while idempotency protects against redelivery after a crash or retry.<br />
  <em>Common mistake:</em> Saying "BullMQ uses Redis locks so jobs always run exactly once."</li>

  <li><strong>[Junior–Mid 1–2 years] "When would you split jobs into separate queues instead of one shared queue?"</strong><br />
  <em>Model answer:</em> Split queues when workloads have different urgency, latency, resource profiles, or rate limits — for example, separating fast confirmation emails (I/O-bound, high urgency) from image/video processing (CPU-heavy, slower). Otherwise a backlog of heavy media jobs starves urgent user-facing notifications.<br />
  <em>Follow-up "why":</em> "How does Redis memory policy affect BullMQ?" → Redis must use <code>maxmemory-policy noeviction</code>; cache policies like <code>allkeys-lru</code> will silently evict queued jobs and metadata.<br />
  <em>Common mistake:</em> Putting every job in a single <code>default</code> queue and only hoping priorities will fix starvation.</li>

  <li><strong>[Mid / Senior 3+ years] "Your Express route saves an order in PostgreSQL and then calls <code>queue.add()</code>. What can go wrong, and how do you fix it?"</strong><br />
  <em>Model answer:</em> That is the <em>dual-write problem</em>: if PostgreSQL commits and the process crashes (or Redis is unreachable) before <code>queue.add()</code> succeeds, the order exists with no background job ever created. Conversely, enqueuing before commit lets a worker read a row that does not exist yet — or run for a rolled-back transaction. The standard fix is the <strong>transactional outbox pattern</strong>: write the event row into an <code>outbox</code> table inside the same PostgreSQL transaction, and have a relay publish it to the queue (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>).<br />
  <em>Follow-up "why":</em> "What if the relay publishes the outbox row to BullMQ and crashes before marking the row as sent?" → The relay sends it again on restart, which is why the downstream consumer must still be idempotent.<br />
  <em>Common mistake:</em> Putting <code>await queue.add()</code> inside the database transaction block and assuming PostgreSQL can roll back Redis.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run <code>node chay/job-0-8-bat-dau-tai-day/01-ba-viec-nen-labflow.mjs</code> in the course workspace (or copy the script into your own local folder with <code>npm i bullmq ioredis</code> and Redis running on port <code>6379</code> — remove <code>batRedisTam</code> / <code>await r.tat()</code> and replace <code>port: r.port</code> with <code>port: 6379</code>). Observe the enqueue time versus when the delayed reminder actually executes.</li>
  <li>Run <code>node chay/job-0-8-bat-dau-tai-day/02-huy-nhac-khi-doi-lich.mjs</code>. Modify the script to add a <em>second</em> booking <code>BK-206</code> with <code>delay: 250</code> that is <strong>not</strong> cancelled, and verify that <code>sent.length</code> becomes <code>2</code> (one for <code>BK-205</code> at <code>16:00</code> and one for <code>BK-206</code>).</li>
  <li>Run <code>node chay/job-0-8-bat-dau-tai-day/03-thu-lai-va-chong-trung.mjs</code>. Change <code>attempts</code> from <code>3</code> to <code>2</code> and run again — verify that <code>BK-301</code> stops after 2 failed attempts (printing the final failure line instead of succeeding on attempt 3) and the script still runs Part B and exits cleanly.</li>
  <li>Write a 10-line note in your capstone repository registering your chosen project topic (LabFlow Notify, one of the 4 alternatives, or your custom topic) and listing its 4 core jobs: email, heavy media/file task, delayed/scheduled task, and one job that must be idempotent.</li>
</ol>
<p><strong>Done when:</strong> all three scripts exit cleanly with code <code>0</code>, you have seen <code>bull:labflow-reminders:delayed -&gt; zset</code> in your terminal, you have verified the <code>attempts: 2</code> change, and your capstone topic + 4 jobs are written down.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Background job</span><span class="v">A unit of work executed outside the HTTP request/response lifecycle by a worker process.</span></div>
  <div class="kv"><span class="k">Producer &amp; Consumer (Worker)</span><span class="v">The producer enqueues jobs (usually your API); the consumer/worker pulls and runs them asynchronously.</span></div>
  <div class="kv"><span class="k">Delayed job</span><span class="v">A job scheduled to wait in Redis (sorted set) until a future timestamp before becoming active.</span></div>
  <div class="kv"><span class="k">Exponential backoff</span><span class="v">Retry strategy that doubles (or scales) the wait duration between consecutive failed attempts to avoid hammering a struggling dependency.</span></div>
  <div class="kv"><span class="k">Deduplication</span><span class="v">Blocking duplicate job submissions with the same key during a TTL window before they enter execution.</span></div>
  <div class="kv"><span class="k">Idempotency</span><span class="v">Property of an operation where running it multiple times produces the same final business state as running it once.</span></div>
  <div class="kv"><span class="k">Dead-letter queue (DLQ)</span><span class="v">Storage or separate queue for jobs that exhausted all retries and require human inspection or controlled replay.</span></div>
  <div class="kv"><span class="k">Transactional outbox</span><span class="v">Pattern that writes an event record in the same database transaction as business data so a relay can publish it reliably without dual-write loss.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A queue is the restaurant order rail between your fast HTTP API (producer) and separate worker processes (chefs), keeping requests fast and protecting downstream services.</li>
  <li>Message queues evolved over three decades — IBM MQSeries (1993), AMQP (~2003), AWS SQS (2004/2006), RabbitMQ (2007), Redis (2009), Apache Kafka (2011/2012), and BullMQ on Redis for Node.js.</li>
  <li>Real apps separate workloads by urgency and cost (e.g., confirmation emails vs image resizing vs delayed reminders) and store only small IDs in Redis with <code>noeviction</code>.</li>
  <li>Queuing is not magic: jobs are delivered <em>at-least-once</em>, so production systems pair retries and deduplication with idempotency, dead-letter monitoring, and the transactional outbox.</li>
  <li>Pick your course-long capstone project (LabFlow Notify or one of the 4 alternatives) now — every chapter lab adds one milestone until the full Chapter 10 production drill.</li>
</ul>

<h3>📚 Complete references</h3>
<p>Official documentation, primary postmortems, and foundational literature (book recommendation — not a web link: <em>Enterprise Integration Patterns</em> by Gregor Hohpe &amp; Bobby Woolf):</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Core architecture, Workers, retries, deduplication, job schedulers, flows, and production Redis guidelines.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">GitHub — taskforcesh/bullmq</span><span class="lc-sub">Official TypeScript source code, Lua scripts, and release notes for BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Data types (hashes, lists, sorted sets, streams) and memory policies (<code>noeviction</code>) that power BullMQ.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">AMQP 0-9-1 broker concepts, exchanges, routing, and acknowledgements (covered in Chapter 7).</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS SQS Developer Guide</span><span class="lc-sub">Managed cloud queues, visibility timeouts, FIFO queues, and dead-letter queues.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Documentation</span><span class="lc-sub">Distributed event streaming log, partitions, and consumer groups — why Kafka differs from a task queue.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Clear reference on solving dual-write consistency between PostgreSQL and message queues (Chapter 6).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official incident report showing how silent backup failures and blocked alert emails compound an outage.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Official 2017 engineering article explaining why retries need idempotency keys in real payment systems.</span></span>
</a>
<p class="note-ct"><strong>Next:</strong> <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> — what breaks in production and student projects when you have no queue, plus your weekly study roadmap.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Tổng quan</span>
<h2>Trước dòng code worker đầu tiên: hàng đợi và việc chạy nền là gì, vì sao app thật nào cũng có</h2>
<p class="lead">Gần như mọi bài hướng dẫn làm web đều dừng lại ở một route Express lưu một dòng vào PostgreSQL rồi trả <code>201 Created</code>. App thật không dừng ở đó. Ngay khoảnh khắc sinh viên bấm đặt một phòng lab, hệ thống còn phải gửi email xác nhận, nén ảnh minh chứng vừa tải lên, hẹn lịch nhắc trước 24 giờ, rồi tối khuya tổng hợp báo cáo. Bài này là cánh cửa mở vào khoá <strong>Hàng đợi &amp; việc chạy nền (Queues &amp; Background Jobs)</strong>: bạn sẽ hiểu hàng đợi qua hình ảnh đời thường, nắm hơn 30 năm lịch sử message queue, chạy thật 3 demo BullMQ trên Redis, chọn đề tài dự án xuyên suốt 10 chương, và biết chính xác phỏng vấn viên sẽ hỏi gì.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js — Bài 13.1: Request không phải chỗ để làm việc nặng</a>: vì sao nhét việc chậm vào thẳng HTTP handler làm tăng độ trễ và rớt request khi dịch vụ bên dưới đụng trần kết nối, cùng nguyên tắc tách nhận–xếp hàng–trả lời. Khoá này KHÔNG giảng lại phần nhập môn đó — thay vào đó ta đi thẳng vào bức tranh toàn cảnh và đào sâu cơ chế bên trong BullMQ, phục hồi lỗi, idempotency (chạy lại an toàn), lịch định kỳ, transactional outbox, vận hành production và diễn tập sự cố.</p></div>

<p>Đây là phần 1/2 của mục "Bắt đầu tại đây". <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Phần 2/2</a> đi vào những sự cố thật khi <em>không có</em> hàng đợi (timeout, mất email, trừ tiền hai lần) và lộ trình học không bị ngộp. Sau đó <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Bài 0.1</a> chuẩn hoá mô hình producer–hàng đợi–consumer và <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> hướng dẫn dựng Redis cùng BullMQ gọn gàng trên máy bạn.</p>

<h3>1. Hàng đợi và việc chạy nền là gì — hiểu bằng hình ảnh đời thường trước</h3>
<p>Tạm gác định nghĩa sách giáo khoa sang một bên và bước vào bếp một quán ăn đông khách lúc 12 giờ trưa. Khi ba mươi bàn gọi món cùng lúc, người phục vụ <strong>không bao giờ</strong> đứng chôn chân trong bếp chờ 12 phút nấu xong đĩa cơm rang rồi mới quay ra nhận order của bàn số 2. Phục vụ chỉ ghi phiếu gọi món, kẹp lên thanh treo phiếu trước bếp, rồi quay ra đón khách tiếp ngay lập tức. Phía sau quầy, các đầu bếp lần lượt rút từng phiếu xuống nấu theo tốc độ của mình. Món nào nấu lâu thì phục vụ vẫn nhanh; giờ cao điểm khách ùa vào thì phiếu xếp gọn trên thanh treo chứ không bị vứt xuống sàn.</p>

<p>Mọi khái niệm bạn sẽ học xuyên suốt 10 chương của khoá này đều có một hình ảnh đời thường đi kèm để nhớ mãi không quên:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Thanh treo phiếu = Queue (hàng đợi)</span><span class="v">Nơi giữ danh sách công việc bền vững (ở khoá này nằm trong Redis) chờ tới lượt được xử lý.</span></div>
  <div class="kv"><span class="k">Phục vụ = Producer (bên tạo việc)</span><span class="v">Route HTTP của bạn (Express/NestJS). Kiểm dữ liệu, lưu vào CSDL, kẹp một mẩu phiếu job nhỏ lên hàng đợi rồi trả lời người dùng trong vài mili-giây.</span></div>
  <div class="kv"><span class="k">Đầu bếp = Worker (bên làm việc)</span><span class="v">Một tiến trình Node.js chạy riêng, rút từng job khỏi hàng đợi và thực hiện việc chậm hoặc dễ lỗi bên ngoài vòng đời request HTTP.</span></div>
  <div class="kv"><span class="k">Số bếp đang nấu = Concurrency (độ đồng thời)</span><span class="v">Số job một worker ôm chạy cùng lúc (ví dụ chỉ gửi 5 email song song thay vì để 500 request đâm sầm vào máy chủ SMTP).</span></div>
  <div class="kv"><span class="k">Gọi lại cho khách vắng nhà = Retry + Backoff (thử lại &amp; lùi dần)</span><span class="v">Khách không nghe máy thì mỗi lần gọi lại chờ lâu hơn một chút, thay vì bấm gọi liên tiếp 10 cuộc trong 1 giây.</span></div>
  <div class="kv"><span class="k">Ngăn thư không người nhận = Dead-letter (hàng đợi chết)</span><span class="v">Ngăn riêng ở bưu điện để gom những bức thư sai địa chỉ hoặc hỏng mãi, tránh làm tắc băng chuyền và chờ người mở ra xử lý.</span></div>
  <div class="kv"><span class="k">Bấm nút thang máy = Idempotent (chạy nhiều lần như một)</span><span class="v">Bấm tầng 4 năm lần thì thang vẫn chỉ đi lên tầng 4 đúng một lần — job chạy lại hai lần cũng không được gửi hai hoá đơn hay trừ tiền hai lần.</span></div>
  <div class="kv"><span class="k">Ghi sổ giao ca = Outbox (hộp thư đi trong giao dịch)</span><span class="v">Ghi việc cần làm vào CÙNG transaction (giao dịch) CSDL với đơn đặt phòng rồi mới có người mang đi đẩy hàng đợi, nhờ vậy sập máy giữa chừng cũng không mất việc.</span></div>
  <div class="kv"><span class="k">Đầu bếp ngất giữa ca = Stalled job (job bị treo)</span><span class="v">Worker đang nấu dở thì bị hệ điều hành giết hoặc sập nguồn; khoá giữ việc (lock) hết hạn để worker khác phát hiện và nhận lại phiếu món dở dang.</span></div>
</div>

<p>Ghép các mảnh đó lại thành luồng đi thật của <strong>LabFlow Notify</strong> — hệ thống việc nền của ứng dụng đặt lịch phòng lab:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Request HTTP tới</span><span class="lz-d"><code>POST /api/bookings</code> kiểm tra khung giờ trống, lưu lịch đặt phòng <code>BK-101</code> vào PostgreSQL và lấy mã booking mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Producer kẹp 3 phiếu job</span><span class="lz-d">Express đẩy ba job JSON nhỏ vào Redis qua BullMQ (email xác nhận, nén ảnh minh chứng, nhắc lịch 24h) rồi trả <code>201 Created</code> trong vài mili-giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Redis giữ trạng thái</span><span class="lz-d">Job làm ngay nằm trong danh sách <code>wait</code>; job nhắc lịch 24h nằm trong tập sắp thứ tự <code>delayed</code> theo mốc giờ đánh thức.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Worker tách biệt thực thi</span><span class="lz-d"><code>notify-worker</code> lo gọi máy gửi mail; <code>media-worker</code> lo nén ảnh ở tiến trình riêng để ảnh nặng không bao giờ làm chậm email xác nhận.</span></div>
</div>

<p>Nhìn theo chiều dọc, một hệ thống BullMQ gồm 5 tầng rõ ràng — và để ý một điểm rất dễ nhầm: BullMQ là một <em>thư viện</em> chạy trong mã Node.js của bạn, không phải một phần mềm broker (máy chủ trung gian) cài riêng:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Web API (Producer)</span><span class="lz-v">Express / NestJS nhận request HTTP, lưu dữ liệu nghiệp vụ vào PostgreSQL và gọi <code>queue.add(...)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp thư viện BullMQ</span><span class="lz-v">Chạy các đoạn script Lua nguyên tử (atomic — chạy trọn gói không bị chen ngang) ngay trong Redis để chuyển job qua <code>waiting</code> → <code>active</code> → <code>completed</code>/<code>failed</code> không bị hỏng dữ liệu khi nhiều worker tranh việc.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis (Kho hàng đợi)</span><span class="lz-v">Lưu dữ liệu job (hash), danh sách chờ (list), tập hẹn giờ (sorted set), khoá và luồng sự kiện (stream). BẮT BUỘC đặt <code>maxmemory-policy noeviction</code> để Redis không bao giờ tự xoá job khi đầy RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tiến trình Worker riêng</span><span class="lz-v">Các tiến trình Node.js (hoặc container riêng trong Docker Compose) chạy <code>new Worker(...)</code>, mở rộng số lượng độc lập với web API và tắt êm (graceful shutdown) khi deploy.</span></div>
  <div class="lz-layer"><span class="lz-k">Dịch vụ đích</span><span class="lz-v">Máy chủ gửi mail (SMTP / Mailpit), kho tệp Cloudflare R2, webhook bên thứ ba, hoặc cập nhật bảng tổng hợp trên PostgreSQL.</span></div>
</div>

<h3>2. Lịch sử message queue — hơn 30 năm tiến hoá</h3>
<p>Hàng đợi tin nhắn (message queue) không phải trào lưu mới của Node.js. Ngân hàng, hàng không và thương mại điện tử đã phải phát minh ra nó từ hơn ba mươi năm trước, vì mạng luôn có lúc chập chờn và máy nhận luôn có lúc quá tải hoặc bảo trì. Mọi cái tên bạn hay nghe khi đi phỏng vấn đều nằm trên một trục lịch sử rõ ràng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1993</span><div class="lz-nbody"><div class="lz-ntitle">IBM MQSeries — hàng đợi thương mại ra đời</div><div class="lz-nsub">IBM tung ra MQSeries giúp ngân hàng và doanh nghiệp lớn chuyển thông điệp giao dịch tin cậy giữa máy chủ lớn và các hệ thống vệ tinh ngay cả khi một bên tạm mất kết nối.</div></div></div>
  <div class="lz-node"><span class="lz-badge">~2003</span><div class="lz-nbody"><div class="lz-ntitle">AMQP khởi đầu tại JPMorgan Chase</div><div class="lz-nsub">Thay vì bị trói vào giao thức đóng của từng hãng, đội kỹ sư JPMorgan Chase khởi xướng chuẩn giao thức mở AMQP (Advanced Message Queuing Protocol — giao thức hàng đợi tin nhắn nâng cao) để các hệ thống khác hãng nói chuyện được với nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2004–2006</span><div class="lz-nbody"><div class="lz-ntitle">Amazon SQS — hàng đợi đám mây quản lý sẵn</div><div class="lz-nsub">Một trong những dịch vụ đầu tiên của AWS (bản thử nghiệm 2004, chính thức 2006), chứng minh rằng đội phát triển có thể tách rời các dịch vụ qua hàng đợi HTTP mà không phải tự vận hành máy chủ broker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2007</span><div class="lz-nbody"><div class="lz-ntitle">RabbitMQ — broker AMQP mã nguồn mở</div><div class="lz-nsub">Viết bằng Erlang, cài đặt chuẩn AMQP 0-9-1, RabbitMQ mang cơ chế định tuyến linh hoạt (exchange, binding, ack/nack) tới cộng đồng startup và doanh nghiệp vừa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2009</span><div class="lz-nbody"><div class="lz-ntitle">Redis — kho cấu trúc dữ liệu trong bộ nhớ</div><div class="lz-nsub">Do Salvatore Sanfilippo tạo ra. Tốc độ cực nhanh cùng list, hash, sorted set, stream và script Lua nguyên tử biến Redis thành nền móng cho hàng loạt thư viện hàng đợi gọn nhẹ (như Sidekiq bên Ruby, Bull rồi BullMQ bên Node.js).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2011–2012</span><div class="lz-nbody"><div class="lz-ntitle">Apache Kafka — nhật ký sự kiện phân tán</div><div class="lz-nsub">Do LinkedIn phát triển, mở mã nguồn đầu năm 2011 và trở thành dự án cấp cao của Apache năm 2012. Sinh ra cho dòng sự kiện thông lượng rất lớn và đọc lại được bởi nhiều nhóm — bản chất là một cuốn nhật ký (log), không phải hàng đợi việc nền thông thường.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Hiện nay</span><div class="lz-nbody"><div class="lz-ntitle">BullMQ trên Redis — lựa chọn thực dụng cho Node.js</div><div class="lz-nsub">Do Taskforce.sh phát triển để kế thừa thư viện Bull cũ, viết lại bằng TypeScript, chạy trên Redis với script Lua nguyên tử. Khi app Node.js của bạn đã có sẵn Redis, BullMQ cho đủ retry, delay, job scheduler, luồng cha–con, rate limit và chống trùng mà không phải nuôi thêm một broker nặng.</div></div></div>
</div>

<p>Bài học lớn nhất từ dòng lịch sử đó: những thứ bạn học qua BullMQ trong khoá này — <strong>khoá giữ việc (lock), thử lại lùi dần, hàng đợi chết (DLQ), idempotency, outbox</strong> — không phải mẹo riêng của một thư viện. Đó là ngôn ngữ chung của cả RabbitMQ, AWS SQS lẫn Kafka (bạn sẽ so sánh trực diện các hệ thống này ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Chương 7</a>).</p>

<h3>3. Quan hệ với các công nghệ và khoá học lân cận</h3>
<p>Người mới học rất hay trộn lẫn "hàng đợi", "Redis Pub/Sub", "Kafka", "HTTP 202" và "cron". Bảng dưới đặt mọi thứ cạnh nhau để bạn nhìn rõ ranh giới:</p>

<table>
  <thead>
    <tr><th>Công nghệ / Khoá lân cận</th><th>Nó thật sự làm gì</th><th>Nối với khoá này thế nào</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Ch. 13 (BullMQ nhập môn)</a></td><td>Giới thiệu <code>Queue</code>/<code>Worker</code> cơ bản, retry đơn giản và lý do tách việc khỏi request.</td><td>Điểm xuất phát. Khoá này đi SÂU HƠN hẳn: trọn vòng đời job, cơ chế stalled lock, backoff tuỳ biến, deduplication, cron nhiều máy, luồng cha–con, outbox, saga (quy trình nghiệp vụ nhiều bước có bước bù trừ khi lỗi giữa chừng) và vận hành production.</td></tr>
    <tr><td><a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis — Ch. 8 (Pub/Sub &amp; Stream)</a></td><td>Các viên gạch tầng thấp: Pub/Sub bắn-rồi-quên và Stream kèm consumer group.</td><td>BullMQ xây <em>trên đỉnh</em> cấu trúc dữ liệu và Lua script của Redis để bạn không phải tự viết tay khoá, hẹn giờ hay cơ chế đòi lại job treo.</td></tr>
    <tr><td><a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Ch. 10 (API bất đồng bộ &amp; Webhook)</a></td><td>Thiết kế hợp đồng HTTP: mã <code>202 Accepted</code>, endpoint hỏi trạng thái, chữ ký webhook.</td><td>API Design lo "mặt tiền" (client nhận gì); khoá này xây "gian bếp" phía sau mã <code>202</code> đó.</td></tr>
    <tr><td><a href="/courses/kafka">Apache Kafka</a></td><td>Nhật ký sự kiện phân tán (distributed commit log) cho luồng dữ liệu khổng lồ và phát lại nhiều lần.</td><td>Không phải thay thế trực tiếp cho hàng đợi việc nền kiểu "nhắc lịch booking #42 sau 24 giờ". Ta so kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>.</td></tr>
    <tr><td><a href="/courses/distributed-systems">Distributed Systems</a> &amp; <a href="/courses/system-design">System Design</a></td><td>Nguyên lý hệ phân tán: lỗi cục bộ, nhất quán dữ liệu, mở rộng tải lớn.</td><td>Khoá này biến những nguyên lý đó thành code Node.js chạy thật: giao ít nhất một lần (Ch. 3), dual-write &amp; outbox (Ch. 6), saga.</td></tr>
    <tr><td><a href="/courses/nestjs/learn?lessonSlug=nst-9-1-bullmq">NestJS — Ch. 9 (@nestjs/bullmq)</a></td><td>Bọc BullMQ vào hệ thống dependency injection và decorator của NestJS.</td><td>Lõi bên dưới vẫn là BullMQ — nắm chắc khoá này thì qua công ty dùng NestJS đọc code hiểu ngay.</td></tr>
    <tr><td><a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot — Ch. 14 (@Async, Outbox, RabbitMQ)</a></td><td>Tương đương bên hệ sinh thái Java: thread pool, <code>@Scheduled</code>, transactional outbox và RabbitMQ.</td><td>Nếu bạn phỏng vấn cả vị trí Node.js lẫn Java, các mẫu thiết kế (idempotency, outbox, DLQ) giống hệt nhau — chỉ khác tên thư viện.</td></tr>
  </tbody>
</table>

<h3>4. Ba nhóm việc nền kinh điển: gửi email, xử lý ảnh, nhắc lịch — chạy thật trên BullMQ</h3>
<p>Bất kỳ ứng dụng thật nào — từ đồ án đặt phòng lab SWP391 tới trang thương mại điện tử hay web cá nhân — sớm muộn đều có đủ ba nhóm việc nền: <strong>gửi email</strong>, <strong>xử lý ảnh/tệp nặng</strong>, và <strong>nhắc lịch hẹn giờ</strong>. Hãy chạy thật cả ba nhóm đó ngay bây giờ trên BullMQ 5.81.6 với một <code>redis-server</code> tạm ngay trên máy.</p>

<p><em>Ghi chú môi trường đo:</em> mọi output bên dưới được chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — thời gian mili-giây trên máy bạn sẽ hơi khác, và mỗi lần chạy đồng thời có thể chênh vài mili-giây. Trên Node 22 LTS của bạn, các tệp <code>.mjs</code> chạy trực tiếp bằng lệnh <code>node</code> (sau này nếu bạn viết tệp <code>.ts</code> chạy thẳng, Node 22.18+ và 23.6+ hỗ trợ mặc định; bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Vì trong bài chưa dựng máy chủ Mailpit/SMTP thật, bước gửi thư được mô phỏng bằng một hàm chờ bất đồng bộ và ghi log rõ ràng. Tiện ích <code>batRedisTam</code> trong 3 demo dưới đây chỉ dùng để tự bật một <code>redis-server</code> tạm trên máy soạn — khi bạn chép mã sang thư mục riêng trên máy cá nhân đã có Redis chạy ở cổng <code>6379</code>, hãy cài <code>npm i bullmq ioredis</code>, bỏ dòng <code>import</code>/gọi <code>batRedisTam</code> cùng <code>await r.tat()</code>, rồi đổi <code>port: r.port</code> thành <code>port: 6379</code>.</p>

<h4>Demo 1 — Một lần đặt phòng đẩy 3 loại việc nền vào 2 hàng đợi tách biệt</h4>
<p>Chú ý ngay một thói quen thiết kế chuẩn ngay từ bài đầu: ta đặt email + nhắc lịch vào hàng đợi <code>labflow-notify</code>, còn xử lý ảnh minh chứng sang hàng đợi <strong>riêng</strong> <code>labflow-media</code> để khi có 50 sinh viên tải ảnh nặng cùng lúc, email xác nhận đặt phòng vẫn đi ra tức thì không bị đứng sau hàng ảnh. Để lắng nghe sự kiện job hoàn tất hoặc lỗi từ bên ngoài worker, script mở thêm <code>QueueEvents</code> — một kết nối riêng đọc luồng sự kiện (Redis Stream) của hàng đợi — và gọi <code>waitUntilReady()</code> để bảo đảm kênh nghe đã mở xong trước khi đẩy job.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-8-bat-dau-tai-day/01-ba-viec-nen-labflow.mjs</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const r = await batRedisTam(18601);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const t0 = Date.now();
const ms = () =&gt; String(Date.now() - t0).padStart(4, ' ') + 'ms';

const notifyQueue = new Queue('labflow-notify', { connection });
const mediaQueue = new Queue('labflow-media', { connection });
const notifyEvents = new QueueEvents('labflow-notify', { connection });
const mediaEvents = new QueueEvents('labflow-media', { connection });
let notifyWorker, mediaWorker;

try {
  await Promise.all([notifyEvents.waitUntilReady(), mediaEvents.waitUntilReady()]);

  <span class="tok-comment">// Giả lập route POST /api/bookings vừa lưu xong booking BK-101 vào DB</span>
  const enqueueStart = Date.now();
  const jEmail = await notifyQueue.add('booking-confirm-email', { bookingId: 'BK-101', room: 'Lab-P304' });
  const jImage = await mediaQueue.add('resize-proof-photo', {
    bookingId: 'BK-101', fileKey: 'proofs/bk-101-raw.jpg', sizes: [320, 800],
  });
  const jRemind = await notifyQueue.add(
    'booking-reminder-24h',
    { bookingId: 'BK-101', room: 'Lab-P304', slot: '14:00' },
    { delay: 450, jobId: 'remind-BK-101' }, <span class="tok-comment">// 450ms mô phỏng 24 giờ</span>
  );
  const enqueueMs = Date.now() - enqueueStart;

  console.log(&#96;[&#36;{ms()}] HTTP POST /api/bookings -&gt; 201 Created (đẩy 3 job hết &#36;{enqueueMs}ms)&#96;);
  console.log(&#96;        job email=&#36;{jEmail.id} (&#36;{await jEmail.getState()}) | ảnh=&#36;{jImage.id} (&#36;{await jImage.getState()}) | nhắc=&#36;{jRemind.id} (&#36;{await jRemind.getState()})&#96;);

  let doneCount = 0, allDone;
  const finished = new Promise((resolve) =&gt; { allDone = resolve; });
  const markDone = () =&gt; { if (++doneCount === 3) allDone(); };

  notifyWorker = new Worker('labflow-notify', async (job) =&gt; {
    console.log(&#96;[&#36;{ms()}] [notify-worker] nhận &#36;{job.name} (booking=&#36;{job.data.bookingId})&#96;);
    await sleep(80); <span class="tok-comment">// mô phỏng gọi máy gửi mail (Mailpit/SMTP)</span>
    return { channel: 'email-sim', bookingId: job.data.bookingId };
  }, { connection, concurrency: 2 });

  mediaWorker = new Worker('labflow-media', async (job) =&gt; {
    console.log(&#96;[&#36;{ms()}] [media-worker]  nhận &#36;{job.name} (&#36;{job.data.fileKey})&#96;);
    await sleep(80); await job.updateProgress(50);
    await sleep(80); await job.updateProgress(100);
    return { thumbnails: ['320w.webp', '800w.webp'] };
  }, { connection, concurrency: 1 });

  notifyEvents.on('completed', ({ jobId, returnvalue }) =&gt; {
    console.log(&#96;[&#36;{ms()}] [event] labflow-notify xong job=&#36;{jobId} -&gt; &#36;{JSON.stringify(returnvalue)}&#96;);
    markDone();
  });
  mediaEvents.on('completed', ({ jobId, returnvalue }) =&gt; {
    console.log(&#96;[&#36;{ms()}] [event] labflow-media  xong job=&#36;{jobId} -&gt; &#36;{JSON.stringify(returnvalue)}&#96;);
    markDone();
  });

  await finished;
  console.log(&#96;[&#36;{ms()}] Tổng kết labflow-notify:&#96;, JSON.stringify(await notifyQueue.getJobCounts('waiting', 'delayed', 'completed', 'failed')));
  console.log(&#96;[&#36;{ms()}] Tổng kết labflow-media :&#96;, JSON.stringify(await mediaQueue.getJobCounts('waiting', 'delayed', 'completed', 'failed')));
} finally {
  await Promise.allSettled([notifyWorker?.close(), mediaWorker?.close(), notifyEvents.close(), mediaEvents.close(), notifyQueue.close(), mediaQueue.close()]);
  await r.tat();
}</code></pre>

<div class="out">[  17ms] HTTP POST /api/bookings -&gt; 201 Created (đẩy 3 job hết 5ms)
        job email=1 (waiting) | ảnh=1 (waiting) | nhắc=remind-BK-101 (delayed)
[  26ms] [media-worker]  nhận resize-proof-photo (proofs/bk-101-raw.jpg)
[  26ms] [notify-worker] nhận booking-confirm-email (booking=BK-101)
[ 109ms] [event] labflow-notify xong job=1 -&gt; {"channel":"email-sim","bookingId":"BK-101"}
[ 190ms] [event] labflow-media  xong job=1 -&gt; {"thumbnails":["320w.webp","800w.webp"]}
[ 564ms] [notify-worker] nhận booking-reminder-24h (booking=BK-101)
[ 646ms] [event] labflow-notify xong job=remind-BK-101 -&gt; {"channel":"email-sim","bookingId":"BK-101"}
[ 647ms] Tổng kết labflow-notify: {"waiting":0,"delayed":0,"completed":2,"failed":0,"paused":0}
[ 647ms] Tổng kết labflow-media : {"waiting":0,"delayed":0,"completed":1,"failed":0,"paused":0}</div>

<p>Đọc dòng thời gian từ lần chạy thật này: route HTTP đẩy cả 3 job vào Redis chỉ mất <strong>5ms</strong> rồi trả lời người dùng ngay. Hai job chạy ngay được hai worker riêng kéo cùng lúc ở mốc 26ms (email xong ở 109ms, nén ảnh xong ở 190ms), còn job nhắc lịch đứng yên ở trạng thái <code>delayed</code> trong Redis cho tới đúng hạn (~564ms) mới tự chuyển sang chạy. Để ý luôn tham số <code>maxRetriesPerRequest: null</code> (bắt buộc khi truyền sẵn một instance <code>ioredis</code> vào <code>Worker</code> hoặc <code>QueueEvents</code>): lúc Redis rớt mạng tạm thời, các lệnh chờ chặn (blocking command) của <code>Worker</code>/<code>QueueEvents</code> sẽ kiên nhẫn đợi nối lại thay vì bị ioredis huỷ lệnh với <code>MaxRetriesPerRequestError</code> sau 20 lần thử mặc định.</p>

<h4>Demo 2 — Soi tận mắt khoá trong Redis và huỷ nhắc lịch cũ khi sinh viên đổi giờ</h4>
<p>Tình huống đời thật của <strong>LabFlow Notify</strong>: sinh viên đặt phòng <code>Lab-P201</code> lúc 14:00, mười phút sau đổi sang 16:00. Nếu không tìm lại được job nhắc lịch cũ để huỷ, hệ thống sẽ gửi thông báo nhắc sai giờ. Nhờ đặt <code>jobId</code> có quy ước rõ ràng, ta vừa nhìn thấy chính xác những khoá Redis mà BullMQ tạo ra, vừa huỷ sạch lịch cũ trước khi hẹn lịch mới:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-8-bat-dau-tai-day/02-huy-nhac-khi-doi-lich.mjs</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const r = await batRedisTam(18602);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });
const queue = new Queue('labflow-reminders', { connection });
let worker;

try {
  await queue.add('booking-reminder', { bookingId: 'BK-205', room: 'Lab-P201', slot: '14:00' }, { delay: 200, jobId: 'remind-BK-205-v1' });

  const keys = (await redis.keys('bull:labflow-reminders:*')).sort();
  console.log('=== Các khoá BullMQ trong Redis khi có 1 job delayed ===');
  for (const k of keys) console.log(&#96;  &#36;{k.padEnd(44, ' ')} -&gt; &#36;{await redis.type(k)}&#96;);
  console.log('Đếm trước khi đổi lịch:', JSON.stringify(await queue.getJobCounts('waiting', 'delayed', 'completed')));

  <span class="tok-comment">// Sinh viên đổi lịch BK-205 từ 14:00 sang 16:00</span>
  const oldJob = await queue.getJob('remind-BK-205-v1');
  if (oldJob) {
    console.log(&#96;Tìm thấy job cũ: id=&#36;{oldJob.id}, state=&#36;{await oldJob.getState()}, slot=&#36;{oldJob.data.slot}&#96;);
    await oldJob.remove();
    console.log('Đã huỷ job nhắc lịch cũ remind-BK-205-v1.');
  }

  await queue.add('booking-reminder', { bookingId: 'BK-205', room: 'Lab-P201', slot: '16:00' }, { delay: 350, jobId: 'remind-BK-205-v2' });
  console.log('Đã tạo job nhắc lịch mới remind-BK-205-v2 (slot=16:00, delay=350ms).');

  const sent = [];
  worker = new Worker('labflow-reminders', async (job) =&gt; {
    sent.push({ id: job.id, slot: job.data.slot });
    console.log(&#96;[worker] gửi nhắc lịch: id=&#36;{job.id}, phòng=&#36;{job.data.room}, giờ=&#36;{job.data.slot}&#96;);
  }, { connection });

  await sleep(550);
  console.log(&#96;Tổng số nhắc lịch đã gửi: &#36;{sent.length} -&gt; &#36;{JSON.stringify(sent)}&#96;);
} finally {
  await Promise.allSettled([worker?.close(), queue.close(), redis.quit()]);
  await r.tat();
}</code></pre>

<div class="out">=== Các khoá BullMQ trong Redis khi có 1 job delayed ===
  bull:labflow-reminders:delayed               -&gt; zset
  bull:labflow-reminders:events                -&gt; stream
  bull:labflow-reminders:id                    -&gt; string
  bull:labflow-reminders:marker                -&gt; zset
  bull:labflow-reminders:meta                  -&gt; hash
  bull:labflow-reminders:remind-BK-205-v1      -&gt; hash
Đếm trước khi đổi lịch: {"waiting":0,"delayed":1,"completed":0,"paused":0}
Tìm thấy job cũ: id=remind-BK-205-v1, state=delayed, slot=14:00
Đã huỷ job nhắc lịch cũ remind-BK-205-v1.
Đã tạo job nhắc lịch mới remind-BK-205-v2 (slot=16:00, delay=350ms).
[worker] gửi nhắc lịch: id=remind-BK-205-v2, phòng=Lab-P201, giờ=16:00
Tổng số nhắc lịch đã gửi: 1 -&gt; [{"id":"remind-BK-205-v2","slot":"16:00"}]</div>

<p>Nhìn kỹ kiểu dữ liệu trong Redis: <code>delayed</code> là một <strong>Sorted Set (<code>zset</code> — tập có điểm sắp xếp)</strong> lưu theo mốc thời gian đến hẹn, <code>events</code> là một <strong>Redis Stream</strong>, còn bản thân từng job (<code>remind-BK-205-v1</code>) là một <strong>Hash (bảng khoá–giá trị)</strong>. Không có hộp đen phép thuật nào cả — lúc gỡ lỗi trên server thật bạn mở <code>redis-cli</code> ra thấy ngay. Ta sẽ đào sâu toàn bộ kỹ thuật nhắc lịch và đổi lịch ở <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>.</p>

<h4>Demo 3 — "Nếu máy gửi mail chập chờn, hoặc người dùng bấm đúp 3 lần thì sao?"</h4>
<p>Hai tình huống "nếu… thì sao" gặp liên tục ngay cả lúc chấm đồ án SWP391: (A) máy chủ SMTP tạm bận báo lỗi <code>SMTP 421 Service busy</code> hai lần rồi mới nhận, và (B) người dùng sốt ruột bấm nút "Gửi lại email xác nhận" ba lần liền trong một giây. BullMQ 5 xử lý gọn bằng <code>attempts</code> + <code>backoff</code> lùi dần theo hàm mũ và tuỳ chọn <code>deduplication</code> (API mới của BullMQ 5 thay thế cho <code>debounce</code> cũ đã đánh dấu lỗi thời):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-8-bat-dau-tai-day/03-thu-lai-va-chong-trung.mjs</span>
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const r = await batRedisTam(18603);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-safe-mail', { connection });
let worker;

try {
  const t0 = Date.now();
  const ms = () =&gt; String(Date.now() - t0).padStart(4, ' ') + 'ms';
  let smtpCallsFor301 = 0, okFor301 = false, sentFor309 = 0, doneA, doneB;
  const waitA = new Promise((res) =&gt; { doneA = res; });
  const waitB = new Promise((res) =&gt; { doneB = res; });

  worker = new Worker('labflow-safe-mail', async (job) =&gt; {
    if (job.name === 'flaky-mail') {
      smtpCallsFor301++;
      const attempt = job.attemptsMade + 1;
      const maxAttempts = job.opts.attempts ?? 1;
      if (attempt &lt; 3) {
        console.log(&#96;[&#36;{ms()}] [A] lần thử &#36;{attempt}/&#36;{maxAttempts} cho &#36;{job.data.bookingId} -&gt; LỖI tạm: SMTP 421 Service busy&#96;);
        throw new Error('SMTP 421 Service busy');
      }
      console.log(&#96;[&#36;{ms()}] [A] lần thử &#36;{attempt}/&#36;{maxAttempts} cho &#36;{job.data.bookingId} -&gt; THÀNH CÔNG (email đã gửi)&#96;);
      okFor301 = true;
      doneA();
      return { ok: true, attempts: attempt };
    }
    if (job.name === 'confirm-click') {
      sentFor309++;
      console.log(&#96;[&#36;{ms()}] [B] worker xử lý confirm-click cho &#36;{job.data.bookingId} (lần gửi thứ &#36;{sentFor309})&#96;);
      await sleep(60); doneB();
      return { ok: true };
    }
  }, { connection });

  worker.on('failed', (job, err) =&gt; {
    if (job?.name === 'flaky-mail' &amp;&amp; job.attemptsMade &gt;= (job.opts.attempts ?? 1)) {
      console.log(&#96;[&#36;{ms()}] [A] &#36;{job.data.bookingId} dừng hẳn sau &#36;{job.attemptsMade} lần thử: &#36;{err.message}&#96;);
      doneA();
    }
  });

  console.log('=== A) Máy gửi mail chập chờn: attempts=3, exponential backoff delay=120ms ===');
  await queue.add('flaky-mail', { bookingId: 'BK-301' }, { attempts: 3, backoff: { type: 'exponential', delay: 120 } });
  await waitA;

  console.log('=== B) Bấm gửi lại 3 lần liên tiếp: deduplication { id, ttl: 5000 } ===');
  const calls = [];
  for (let i = 1; i &lt;= 3; i++) {
    const j = await queue.add('confirm-click', { bookingId: 'BK-309', click: i }, { deduplication: { id: 'confirm-BK-309', ttl: 5000 } });
    calls.push(&#96;lần &#36;{i} -&gt; jobId=&#36;{j.id}&#96;);
  }
  console.log('Kết quả 3 lần queue.add:', calls.join(' | '));
  await waitB;
  await sleep(150);
  console.log(&#96;Kết quả cuối: BK-301 gọi SMTP &#36;{smtpCallsFor301} lần (&#36;{okFor301 ? &#96;tới đích ở lần &#36;{smtpCallsFor301}&#96; : &#96;dừng hẳn sau &#36;{smtpCallsFor301} lần lỗi&#96;}); BK-309 gửi đúng &#36;{sentFor309} email.&#96;);
} finally {
  await Promise.allSettled([worker?.close(), queue.close()]);
  await r.tat();
}</code></pre>

<div class="out">=== A) Máy gửi mail chập chờn: attempts=3, exponential backoff delay=120ms ===
[  10ms] [A] lần thử 1/3 cho BK-301 -&gt; LỖI tạm: SMTP 421 Service busy
[ 157ms] [A] lần thử 2/3 cho BK-301 -&gt; LỖI tạm: SMTP 421 Service busy
[ 462ms] [A] lần thử 3/3 cho BK-301 -&gt; THÀNH CÔNG (email đã gửi)
=== B) Bấm gửi lại 3 lần liên tiếp: deduplication { id, ttl: 5000 } ===
[ 464ms] [B] worker xử lý confirm-click cho BK-309 (lần gửi thứ 1)
Kết quả 3 lần queue.add: lần 1 -&gt; jobId=2 | lần 2 -&gt; jobId=2 | lần 3 -&gt; jobId=2
Kết quả cuối: BK-301 gọi SMTP 3 lần (tới đích ở lần 3); BK-309 gửi đúng 1 email.</div>

<p>Ở phần A, lần thử 1 hỏng ở mốc 10ms, lần 2 chờ ~147ms (quanh mốc gốc 120ms), lần 3 chờ ~305ms (khoảng gấp đôi — đúng chất exponential backoff) rồi gửi thành công. Ở phần B, cả ba lần bấm đều trả về đúng một <code>jobId=2</code> và worker chỉ gửi ra <strong>đúng 1</strong> email thay vì dội 3 thư giống nhau vào hộp thư sinh viên. Ta sẽ học kỹ phân loại lỗi tạm vs vĩnh viễn (<code>UnrecoverableError</code>) ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a> và các chế độ <code>deduplication</code> ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>.</p>

<h4>Hình hài khi ghép vào backend Express + TypeScript thật</h4>
<p>Trong dự án thật (đồ án SWP391 hoặc VPS chạy Docker Compose như cuongthai.com), producer nằm trong web server còn worker chạy ở tiến trình riêng:</p>

<pre><code class="language-typescript"><span class="tok-comment">// api/routes/bookings.ts (producer — chạy trong container Express)</span>
app.post('/api/bookings', async (req, res) =&gt; {
  const booking = await prisma.booking.create({ data: req.body });
  <span class="tok-comment">// Chỉ nhét ID và dữ liệu nhỏ — không bao giờ nhét object lớn hay bí mật vào Redis</span>
  await notifyQueue.add('booking-confirm-email', { bookingId: booking.id }, {
    attempts: 5,
    backoff: { type: 'exponential', delay: 2000 },
    deduplication: { id: &#96;confirm-&#36;{booking.id}&#96;, ttl: 60_000 },
  });
  return res.status(201).json({ id: booking.id, status: 'confirmed' });
});

<span class="tok-comment">// worker/notify.worker.ts (tiến trình Node.js riêng / service riêng trong Docker Compose)</span>
const worker = new Worker('labflow-notify', async (job) =&gt; {
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: job.data.bookingId } });
  await mailClient.sendConfirmation(booking);
}, { connection: redisConnection, concurrency: 5 });</code></pre>
<p><em>(Đoạn này không chạy riêng trong bài — cần ứng dụng Express + Prisma đầy đủ; toàn bộ hành vi hàng đợi, thử lại và chống trùng tương đương đã chạy thật ở 3 demo phía trên.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình tạo mảng <code>const queue = []</code> ngay trong Express là có hàng đợi rồi."</strong> Mảng nằm trong RAM sẽ bốc hơi sạch ngay lúc deploy khởi động lại tiến trình hoặc khi container dính hết bộ nhớ, không thể chia việc giữa hai container, và dùng chung một event loop duy nhất với route HTTP (một job nén ảnh nặng làm đơ toàn bộ request của người dùng khác). Kể cả khi chạy thử BullMQ <code>Worker</code> chung tiến trình Express lúc dev, hãy luôn tách ra tiến trình riêng trước khi đưa lên production (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>).</p></div>

<h3>5. Sự cố thật, góc nhìn kẻ xấu và ràng buộc thật ngoài đời</h3>
<p>Hàng đợi giải quyết được rất nhiều nút thắt, nhưng nếu coi nó như kiểu "đẩy vào đó rồi mặc kệ" thì hệ thống sẽ vỡ theo những cách rất tinh vi:</p>

<div class="note-ct"><strong>Tình huống thật trên chính cuongthai.com:</strong>
<ul>
  <li><strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524):</strong> Bất kỳ tác vụ AI chạy lâu nào giữ kết nối HTTP quá ngưỡng đó đều bị Cloudflare cắt ngang giữa chừng — bắt buộc phải đi đường khác (stream hoặc đẩy sang việc chạy nền).</li>
  <li><strong>Sự cố phát hành app desktop (19–20/08/2026):</strong> Nhiều phiên làm việc cùng bấm phát hành dẫn tới 11 lần tăng số phiên bản trong 4,5 giờ; một số phiên bản tăng xong không bao giờ được phát hành (ai cũng tưởng đã xong), và một phiên bản bị dựng HAI lượt chồng lên cùng một bản. Khối <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn</em> việc chạy trùng. Cách sửa: gom về một script phát hành duy nhất kiểm "không có lượt dựng đang chạy" và "số phiên bản chưa từng công bố", thêm chốt kiểm thứ hai ngay trong workflow. Bài học áp thẳng sang hàng đợi: <strong>xếp hàng không tự động chống được chạy trùng nghiệp vụ — bạn vẫn cần deduplication và idempotency</strong>.</li>
</ul>
</div>

<ul>
  <li><strong>Việc chạy nền hỏng âm thầm — sự cố CSDL GitLab.com (31/01/2017):</strong> Theo báo cáo postmortem chính thức của GitLab (10/02/2017), sau khi quản trị viên xoá nhầm dữ liệu trên máy chủ chính, cả đội mới phát hiện tác vụ sao lưu định kỳ <code>pg_dump</code> đã hỏng âm thầm do lệch phiên bản — còn email báo lỗi gửi ra lại bị từ chối bởi chính sách DMARC (cơ chế xác thực tên miền gửi thư chống giả mạo). <strong>Bài học:</strong> một job nền hỏng im lặng mà không có cảnh báo hay theo dõi dead-letter còn nguy hiểm hơn lỗi nổ ra màn hình, vì ai cũng tin nó vẫn đang chạy tốt cho tới ngày cần tới nó.</li>
  <li><strong>Thử lại mà thiếu idempotency — Stripe (2017):</strong> Bài blog kỹ thuật chính thức của Stripe (<code>stripe.com/blog/idempotency</code>) chỉ rõ vì sao mạng chập chờn tất yếu làm cùng một lệnh thanh toán bị gửi lại nhiều lần, và cách dùng <em>idempotency key</em> (khoá chống trùng) để máy chủ trả về đúng kết quả cũ thay vì trừ tiền lần hai.</li>
  <li><strong>Góc kẻ xấu — làm ngập hàng đợi (queue flooding) và thông điệp độc (poison pill):</strong> Kẻ xấu chỉ cần tìm một endpoint chưa bóp tần suất có đẩy job nặng (tải ảnh lớn liên tục để kích hoạt resize, hoặc bấm gửi lại email xác thực hàng nghìn lần) là có thể làm đầy RAM Redis và đẩy người dùng thật xuống cuối hàng chờ. Hoặc chúng gửi dữ liệu cố tình gây lỗi để worker thử lại liên tục gây nghẽn (poison pill). <strong>Cách phòng:</strong> đặt rate limit và kiểm tra dữ liệu chặt ngay tại cổng HTTP <em>trước khi</em> gọi <code>queue.add()</code>, giới hạn kích thước dữ liệu, tách riêng hàng đợi nhạy cảm, ném <code>UnrecoverableError</code> với dữ liệu sai định dạng để khỏi thử lại vô ích, và đặt cảnh báo độ dài hàng đợi.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "đẩy vào hàng đợi rồi là chắc chắn chạy đúng một lần và không bao giờ hỏng thầm".</strong> Hàng đợi trong thực tế chỉ bảo đảm <em>at-least-once</em> (giao ít nhất một lần), không có phép màu <em>exactly-once</em> (đúng một lần). Nếu worker vừa gọi cổng thanh toán xong rồi sập điện trước khi kịp báo xong về Redis, worker khác sẽ nhận lại đúng job đó chạy lần hai (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a>). Và nếu job định kỳ hỏng âm thầm mà không ai giám sát, sự cố chỉ lộ ra khi đã quá muộn.</p></div>

<h3>6. Hệ thống lớn ngoài đời đang áp dụng (có nguồn chính thống)</h3>
<p>Kiến trúc hàng đợi và việc chạy nền là hạ tầng cốt lõi ở hầu hết các tổ chức kỹ thuật lớn:</p>
<ul>
  <li><strong>LinkedIn &amp; Apache Kafka:</strong> LinkedIn tự phát triển Kafka cho đường ống dữ liệu và sự kiện nội bộ, mở mã nguồn đầu năm 2011 rồi đưa vào Apache Software Foundation (dự án cấp cao năm 2012) — ghi trong tài liệu chính thức của Apache Kafka.</li>
  <li><strong>Amazon / AWS (SQS):</strong> Amazon xây Amazon SQS từ những ngày đầu của AWS (beta 2004, chính thức 2006) để tách rời các dịch vụ đám mây và hấp thụ sóng tải — ghi trong AWS SQS Developer Guide chính thức.</li>
  <li><strong>JPMorgan Chase &amp; AMQP / RabbitMQ:</strong> Khối tài chính tại JPMorgan Chase khởi xướng giao thức AMQP (~2003) cho giao tiếp tin nhắn tin cậy giữa các hệ thống giao dịch, mở đường trực tiếp cho RabbitMQ (2007) — ghi trong tài liệu chính thức RabbitMQ.</li>
  <li><strong>Stripe:</strong> Áp dụng chặt chẽ idempotency key và thiết kế retry an toàn cho API thanh toán và webhook bất đồng bộ — công bố trên blog kỹ thuật chính thức của Stripe (2017).</li>
  <li><strong>Các đội sản phẩm Node.js với BullMQ:</strong> Với những hệ thống Node.js/TypeScript đã vận hành sẵn Redis, BullMQ (Taskforce.sh) được dùng rộng rãi cho email giao dịch, xử lý ảnh/tệp, nhắc lịch hẹn và gửi webhook vì gọn hạ tầng mà vẫn giữ đủ cơ chế khoá, thử lại và luồng việc chuẩn mực.</li>
</ul>

<h3>7. Cần biết gì trước, học xong làm gì, và bản đồ nối với khoá khác</h3>
<p><strong>Kiến thức nền nên có trước:</strong> <a href="/courses/nodejs">Node.js</a> và <a href="/courses/typescript">TypeScript</a> cơ bản, <a href="/courses/redis">Redis</a> căn bản, <a href="/courses/postgresql">PostgreSQL</a> / <a href="/courses/prisma-orm">Prisma</a>, và <a href="/courses/docker">Docker</a> cơ bản. Đừng lo nếu bạn quên vài chỗ — khoá này viết tự đủ từ số 0, mọi khái niệm nền dùng tới đều được nhắc gọn 2–3 câu ngay tại chỗ.</p>

<p><strong>Học xong làm được gì &amp; vị trí việc làm:</strong> Lập trình viên Backend (Node.js/TypeScript — từ phỏng vấn thực tập OJT FPT Software tới vị trí Junior/Mid), Full-Stack Developer, hoặc Platform/Infrastructure Engineer. Sau 10 chương, bạn tự tay tách việc chậm khỏi Express/NestJS, viết worker idempotent, chạy cron an toàn trên nhiều container, cài transactional outbox trên PostgreSQL, dựng giám sát hàng đợi và deploy worker không rớt job đang chạy.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Học trước</span><div class="lz-nbody"><div class="lz-ntitle">Nền tảng cốt lõi</div><div class="lz-nsub"><a href="/courses/nodejs">Node.js</a> · <a href="/courses/typescript">TypeScript</a> · <a href="/courses/redis">Redis</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/docker">Docker</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Học kèm</span><div class="lz-nbody"><div class="lz-ntitle">Rất hợp học song song</div><div class="lz-nsub"><a href="/courses/api-design">API Design</a> (Ch. 10 API bất đồng bộ &amp; webhook) · <a href="/courses/media-processing">Media Processing (Sharp + FFmpeg)</a> · <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a> · <a href="/courses/socket-io">Socket.IO</a> (đẩy kết quả job về trình duyệt)</div></div></div>
  <div class="lz-node"><span class="lz-badge">Học sau</span><div class="lz-nbody"><div class="lz-ntitle">Nâng tầm hệ thống lớn</div><div class="lz-nsub"><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> · <a href="/courses/deploy-vps">Deploy lên VPS</a> · <a href="/courses/testing">Testing</a> · <a href="/courses/kafka">Apache Kafka</a> · <a href="/courses/distributed-systems">Distributed Systems</a> · <a href="/courses/system-design">System Design</a> · <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a> (SQS)</div></div></div>
  <div class="lz-node"><span class="lz-badge">Lộ trình</span><div class="lz-nbody"><div class="lz-ntitle">Các roadmap có phần hàng đợi</div><div class="lz-nsub"><a href="/roadmap/nodejs">Lộ trình Node.js</a> · <a href="/roadmap/backend">Lộ trình Backend</a> · <a href="/roadmap/fullstack">Lộ trình Full-Stack</a> · <a href="/roadmap/system-design">Lộ trình System Design</a></div></div></div>
</div>

<h3>8. Dự án xuyên suốt khoá — LabFlow Notify (và 4 biến thể gợi ý)</h3>
<p>Đọc lý thuyết mà không có sản phẩm chạy thật thì tới lúc phỏng vấn bạn vẫn không có chuyện gì để kể. Xuyên suốt 10 chương, cuối mỗi chương có một bài <strong>🧪 Lab chương + 🛠 Mốc dự án</strong> để bạn lắp thêm đúng một mảnh ghép vào dự án của mình. Tới <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chương 10</a>, bạn ghép tất cả chạy trong Docker Compose và tự diễn tập sự cố thật.</p>

<p>Đề tài mặc định là <strong>LabFlow Notify</strong> — hệ thống việc nền cho ứng dụng đặt phòng lab (khớp thẳng mạch đồ án SWP391): email xác nhận &amp; nhắc lịch (qua Mailpit), xử lý ảnh minh chứng, nhắc trước 24 giờ và huỷ nhắc khi đổi lịch, báo cáo dùng phòng mỗi đêm, transactional outbox khi đặt lịch, và quy trình cứu job chết. Bạn có thể chọn LabFlow Notify hoặc một trong 4 biến thể dưới đây (hoặc tự đề xuất đề tài riêng):</p>

<table>
  <thead>
    <tr><th>Đề tài dự án</th><th>Các việc nền bạn sẽ tự tay xây qua Chương 1–10</th><th>Hợp với ai</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Khuyên dùng)</strong></td><td>Email xác nhận, nén ảnh minh chứng, nhắc lịch 24h + huỷ khi đổi giờ, outbox khi đặt phòng, báo cáo dùng phòng mỗi đêm.</td><td>Khớp 100% mọi ví dụ trong khoá và mang thẳng vào đồ án SWP391.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Email xác nhận lịch khám, nhắc hẹn trước 24h, huỷ/tạo lại nhắc khi đổi lịch, xuất phiếu khám PDF, báo cáo cuối ca trực.</td><td>Đồ án phòng khám / đặt lịch; rèn rất kỹ delayed job và huỷ job.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Email hoá đơn đơn hàng, tạo ảnh thu nhỏ sản phẩm, đồng bộ tồn kho qua transactional outbox, gọi webhook hãng giao vận có rate limit.</td><td>Phỏng vấn backend thương mại điện tử; mạnh về idempotency và saga.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Chuỗi email nhắc học theo lịch, vẽ chứng chỉ ảnh/PDF ở nền, chống gửi trùng khi bấm nhiều lần, báo cáo tiến độ hằng đêm.</td><td>Sản phẩm EdTech / SaaS; mạnh về gom lô (batching) và job scheduler.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Nhận webhook từ CI/CD, chống trùng thông báo build nhiễu, đẩy cảnh báo Discord/email theo hạn mức, giữ dead-letter khi kênh nhận sập.</td><td>Định hướng DevOps / Platform; mạnh về rate limit và dead-letter.</td></tr>
    <tr><td><strong>6. Tự chọn đề tài riêng</strong></td><td>Đề xuất dự án thật của chính bạn miễn đáp ứng 4 tiêu chí: (a) gửi thông báo/email, (b) việc xử lý ảnh/tệp nặng, (c) nhắc lịch hoặc chạy định kỳ, (d) ít nhất 1 tác vụ không được phép chạy trùng.</td><td>Bạn đang làm dự án cá nhân hoặc chuẩn bị đồ án tốt nghiệp.</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Mời bạn chọn và đăng ký đề tài dự án cuối khoá của bạn:</strong> ngay bây giờ hãy chọn 1 trong 5 đề tài trên (hoặc ghi đề tài tự chọn đạt đủ 4 tiêu chí), liệt kê 4 loại job chính vào tệp README dự án của bạn và đăng ký đề tài dự án cuối khoá trước khi sang Bài 0.9.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đặt tên hàng đợi và gói dữ liệu job gọn:</strong> Các đội tách tên hàng đợi theo nghiệp vụ và đặc tính tải (ví dụ <code>labflow-notify</code>, <code>labflow-media</code>, <code>labflow-reports</code>) và chỉ để mã ID cùng phiên bản cấu trúc trong <code>job.data</code> (<code>{ v: 1, bookingId: 'BK-101' }</code>) — tuyệt đối không nhét mật khẩu, token bí mật hay ảnh nặng nhiều MB vào Redis.</li>
  <li><strong>Runbook (sổ tay xử lý) cho job chết:</strong> Job hỏng hết số lần thử không bao giờ bị xoá mù. Đội vận hành luôn có quy trình rõ: đọc log lỗi, sửa nguyên nhân gốc (sửa bug hoặc cấp lại khoá API hết hạn), rồi mới cho chạy lại (replay) từng lô nhỏ có kiểm soát.</li>
  <li><strong>Giám sát độ dài hàng đợi và độ trễ chờ:</strong> Đặt cảnh báo khi số job đang chờ (queue depth) tăng nhanh hơn tốc độ rút của worker, hoặc khi job cũ nhất chờ quá lâu so với cam kết — vì CPU máy chủ có thể vẫn thấp lè tè trong khi worker thực chất đã bị treo.</li>
  <li><strong>Deploy worker êm không mất job:</strong> Khi tung bản mới, gửi tín hiệu <code>SIGTERM</code>, gọi <code>await worker.close()</code> chờ các job đang chạy dở kết thúc hẳn rồi mới tắt tiến trình — tránh làm job bị đánh dấu treo và chạy lại oan (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
  <li><strong>Câu hỏi bắt buộc khi review code:</strong> Mọi Pull Request đụng tới worker đều phải trả lời rõ trước khi merge: <em>"Nếu đúng job này bị chạy hai lần thì chuyện gì xảy ra?"</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập OJT / Fresher] "Vì sao phải đưa việc gửi email hay xử lý ảnh vào hàng đợi thay vì làm thẳng trong route Express?"</strong><br />
  <em>Câu trả lời mẫu:</em> Làm việc chậm ngay trong HTTP request khiến độ trễ của người dùng phụ thuộc vào bên thứ ba, dễ dính lỗi hết giờ từ proxy (như Cloudflare cắt sau ~100–125 giây bằng mã 524), hỏng tạm là mất luôn việc, và lúc đông người sẽ đẩy quá tải sang dịch vụ đích. Hàng đợi tách phản hồi khỏi thực thi, làm bộ đệm hứng sóng tải và hỗ trợ thử lại tự động.<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không gọi <code>sendEmail()</code> mà bỏ <code>await</code> đi cho nhanh?" → Vì nếu tiến trình Node sập, restart lúc deploy hoặc SMTP báo lỗi tạm, lời hứa (promise) chạy trôi đó biến mất không dấu vết, không có nơi lưu và không thể thử lại.<br />
  <em>Lỗi trả lời hay gặp:</em> Chỉ nói "để API nhanh hơn" mà quên mất lý do quan trọng hơn là độ tin cậy, thử lại và điều tiết tải (backpressure).</li>

  <li><strong>[Junior 1–2 năm] "Hàng đợi có bảo đảm một job chạy đúng một lần (exactly-once) không?"</strong><br />
  <em>Câu trả lời mẫu:</em> Trong hệ phân tán có mạng và sập tiến trình, hàng đợi thực tế chỉ bảo đảm <em>at-least-once</em> (giao ít nhất một lần). Worker có thể vừa gọi xong API bên ngoài thì sập máy trước khi báo hoàn tất về Redis, dẫn tới job bị giao lại cho worker khác. Do đó bản thân <em>hàm xử lý job</em> phải là idempotent (dùng ràng buộc <code>UNIQUE</code> trong CSDL, bảng đã xử lý, hoặc idempotency key của bên thứ ba).<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Tuỳ chọn <code>deduplication</code> của BullMQ có giải quyết triệt để chuyện đó không?" → Không; <code>deduplication</code> chỉ chặn đẩy trùng job vào hàng đợi trong một cửa sổ thời gian, còn idempotency bảo vệ cả khi một job đã vào hàng đợi bị chạy lại do retry hoặc worker sập.<br />
  <em>Lỗi trả lời hay gặp:</em> Khẳng định "BullMQ có khoá Redis nên chắc chắn chỉ chạy đúng một lần".</li>

  <li><strong>[Junior–Mid 1–2 năm] "Khi nào bạn tách nhiều hàng đợi riêng thay vì dùng chung một hàng đợi?"</strong><br />
  <em>Câu trả lời mẫu:</em> Tách khi các việc khác nhau về độ khẩn cấp, thời gian xử lý, tài nguyên tiêu thụ hoặc hạn mức gọi API — ví dụ tách email xác nhận (nhanh, chờ mạng, cần gấp) khỏi nén ảnh/video (tốn CPU, chạy lâu). Nếu gộp chung, một đợt tải ảnh dày đặc sẽ làm nghẽn và bỏ đói email xác nhận.<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Cấu hình bộ nhớ Redis cho BullMQ có điểm gì bắt buộc?" → Phải đặt <code>maxmemory-policy noeviction</code>; các chính sách kiểu cache như <code>allkeys-lru</code> sẽ âm thầm đẩy mất job và khoá siêu dữ liệu khi đầy RAM.<br />
  <em>Lỗi trả lời hay gặp:</em> Nhét mọi việc vào một hàng đợi <code>default</code> duy nhất rồi hy vọng đặt <code>priority</code> là đủ.</li>

  <li><strong>[Mid / Senior 3+ năm] "Route Express lưu đơn hàng vào PostgreSQL rồi gọi <code>queue.add()</code>. Lỗi gì có thể xảy ra và sửa thế nào?"</strong><br />
  <em>Câu trả lời mẫu:</em> Đó là bài toán <em>dual-write</em> (ghi hai nơi): nếu PostgreSQL commit xong rồi tiến trình sập (hoặc Redis mất mạng) trước khi <code>queue.add()</code> thành công, đơn hàng đã nằm trong CSDL nhưng không có job nào được tạo. Ngược lại, đẩy vào hàng đợi trước khi commit thì worker có thể đọc hụt dòng chưa tồn tại, hoặc chạy job cho một giao dịch sau đó bị rollback. Cách sửa chuẩn là <strong>mẫu transactional outbox</strong>: ghi sự kiện vào bảng <code>outbox</code> trong CÙNG transaction PostgreSQL, rồi một tiến trình relay đọc bảng đó đẩy sang hàng đợi (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>).<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu relay đẩy sang BullMQ xong rồi sập trước khi đánh dấu dòng outbox là đã gửi thì sao?" → Khi bật lại, relay sẽ đẩy lại lần nữa — đó là lý do consumer phía sau vẫn bắt buộc phải idempotent.<br />
  <em>Lỗi trả lời hay gặp:</em> Đặt <code>await queue.add()</code> bên trong khối <code>$transaction</code> của Prisma và tưởng PostgreSQL có thể rollback được Redis.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy <code>node chay/job-0-8-bat-dau-tai-day/01-ba-viec-nen-labflow.mjs</code> trong thư mục khoá học (hoặc chép script sang thư mục riêng, cài <code>npm i bullmq ioredis</code> với Redis đang chạy ở cổng <code>6379</code> — bỏ <code>batRedisTam</code> / <code>await r.tat()</code> và đổi <code>port: r.port</code> thành <code>port: 6379</code>). Đối chiếu thời gian đẩy 3 job với thời điểm job nhắc lịch <code>delayed</code> thực sự chạy.</li>
  <li>Chạy <code>node chay/job-0-8-bat-dau-tai-day/02-huy-nhac-khi-doi-lich.mjs</code>. Sửa nhẹ script để thêm một booking thứ hai <code>BK-206</code> với <code>delay: 250</code> <strong>không</strong> bị huỷ, rồi chạy lại để xác nhận <code>sent.length</code> tăng lên đúng <code>2</code> (một cho <code>BK-205</code> lúc <code>16:00</code> và một cho <code>BK-206</code>).</li>
  <li>Chạy <code>node chay/job-0-8-bat-dau-tai-day/03-thu-lai-va-chong-trung.mjs</code>. Đổi <code>attempts</code> từ <code>3</code> xuống <code>2</code> và chạy lại — quan sát <code>BK-301</code> dừng hẳn sau 2 lần thất bại (in dòng báo dừng hẳn thay vì thành công ở lần 3), phần B vẫn chạy trọn vẹn và script thoát sạch.</li>
  <li>Viết một ghi chú 10 dòng vào README dự án của bạn để đăng ký đề tài dự án cuối khoá (LabFlow Notify, 1 trong 4 biến thể, hoặc đề tài tự chọn) cùng danh sách 4 loại job: email, xử lý ảnh/tệp nặng, hẹn giờ/nhắc lịch, và 1 job bắt buộc phải idempotent.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba script chạy thoát sạch với mã <code>0</code>, bạn nhìn thấy tận mắt dòng <code>bull:labflow-reminders:delayed -&gt; zset</code> trên terminal, kiểm chứng được thay đổi <code>attempts: 2</code>, và đã chốt tên đề tài + 4 loại job cho dự án xuyên suốt của mình.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Background job (việc chạy nền)</span><span class="v">Đơn vị công việc được tiến trình worker thực thi bên ngoài vòng đời request/response HTTP.</span></div>
  <div class="kv"><span class="k">Producer &amp; Consumer / Worker (bên tạo &amp; bên làm việc)</span><span class="v">Producer đẩy job vào hàng đợi (thường là API); consumer/worker kéo job ra xử lý bất đồng bộ.</span></div>
  <div class="kv"><span class="k">Delayed job (job hẹn giờ / có độ trễ)</span><span class="v">Job nằm chờ trong tập sắp thứ tự (sorted set) của Redis tới đúng mốc giờ tương lai mới chuyển sang chạy.</span></div>
  <div class="kv"><span class="k">Exponential backoff (lùi dần theo hàm mũ)</span><span class="v">Chiến lược thử lại tăng gấp đôi (hoặc tăng dần) thời gian chờ sau mỗi lần lỗi để không dội bão lên dịch vụ đang yếu.</span></div>
  <div class="kv"><span class="k">Deduplication (chống trùng đầu vào)</span><span class="v">Chặn các yêu cầu đẩy job mang cùng khoá định danh trong một khoảng thời gian TTL trước khi tạo thêm bản chạy thừa.</span></div>
  <div class="kv"><span class="k">Idempotency (tính chạy lại an toàn)</span><span class="v">Tính chất mà dù một thao tác chạy 1 lần hay nhiều lần, kết quả nghiệp vụ cuối cùng vẫn y hệt như chạy đúng 1 lần.</span></div>
  <div class="kv"><span class="k">Dead-letter queue — DLQ (hàng đợi chết)</span><span class="v">Nơi giữ những job đã thử hết số lần mà vẫn hỏng, tách riêng để người vận hành kiểm tra và chạy lại có kiểm soát.</span></div>
  <div class="kv"><span class="k">Transactional outbox (hộp thư đi trong giao dịch)</span><span class="v">Mẫu ghi sự kiện vào bảng outbox trong cùng transaction CSDL với dữ liệu chính để tiến trình relay đẩy sang hàng đợi không bị mất do ghi hai nơi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hàng đợi giống thanh treo phiếu ở bếp nhà hàng nằm giữa API nhanh (producer) và các tiến trình worker tách biệt (đầu bếp), giúp phản hồi nhanh và bảo vệ dịch vụ phía sau.</li>
  <li>Message queue đã tiến hoá hơn 30 năm: IBM MQSeries (1993), AMQP (~2003), Amazon SQS (2004/2006), RabbitMQ (2007), Redis (2009), Apache Kafka (2011/2012), và BullMQ trên Redis cho hệ sinh thái Node.js.</li>
  <li>Hệ thống thật luôn tách hàng đợi theo độ khẩn cấp và tính chất tải (email xác nhận tách khỏi xử lý ảnh nặng và nhắc lịch), chỉ lưu ID nhỏ trong Redis cấu hình <code>noeviction</code>.</li>
  <li>Hàng đợi không có phép màu: nó chỉ giao <em>ít nhất một lần</em> (at-least-once), nên đi làm luôn phải ghép retry + deduplication với idempotency, giám sát dead-letter và transactional outbox.</li>
  <li>Hãy chốt đề tài dự án xuyên suốt (LabFlow Notify hoặc 1 trong 4 biến thể) ngay hôm nay — mỗi chương sẽ gắn thêm một mốc thật cho tới buổi diễn tập sự cố ở Chương 10.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Tài liệu chính thức, báo cáo sự cố gốc và sách kinh điển để tra cứu xuyên suốt khoá học (sách tham khảo — không phải đường dẫn web: <em>Enterprise Integration Patterns</em> của Gregor Hohpe &amp; Bobby Woolf):</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Kiến trúc cốt lõi, Worker, retry, deduplication, job scheduler, luồng cha–con và khuyến cáo Redis production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng mã TypeScript, các đoạn Lua script nguyên tử và ghi chú thay đổi của BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Các kiểu dữ liệu (hash, list, sorted set, stream) và chính sách bộ nhớ (<code>noeviction</code>) mà BullMQ dựa vào.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ (rabbitmq.com/docs)</span><span class="lc-sub">Khái niệm broker AMQP 0-9-1, exchange, định tuyến và ack/nack (học kỹ ở Chương 7).</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu AWS SQS Developer Guide</span><span class="lc-sub">Hàng đợi đám mây quản lý sẵn, visibility timeout, hàng đợi FIFO và dead-letter queue.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nhật ký sự kiện phân tán, partition và consumer group — hiểu vì sao Kafka khác hàng đợi việc nền.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Tài liệu chuẩn về mẫu hộp thư đi trong giao dịch giúp tránh lỗi ghi hai nơi giữa PostgreSQL và hàng đợi (Chương 6).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy việc chạy nền sao lưu hỏng âm thầm và email cảnh báo bị chặn gây hậu quả lớn thế nào.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API an toàn với Idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật gốc giải thích vì sao retry bắt buộc phải đi cùng idempotency key trong hệ thống thanh toán thật.</span></span>
</a>
<p class="note-ct"><strong>Tiếp theo:</strong> <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a> — những sự cố thật xảy ra khi không có hàng đợi, tình huống đồ án hay vỡ, và kế hoạch học hằng tuần.</p>
</div>
`,
    },
    {
      title: "Start here (2/2) — Life without a queue: timeouts, lost emails, duplicate charges|||Bắt đầu tại đây (2/2) — Khi không có hàng đợi: timeout, mất email, trừ tiền hai lần",
      slug: "job-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Bài mở đầu (2/2) khoá Hàng đợi & việc chạy nền: phân tích sự cố thật có nguồn, tự tái hiện 3 kịch bản vỡ (timeout 524, mất email, trừ tiền hai lần) bằng BullMQ + SQLite, tình huống đồ án và lộ trình học 10 chương.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Life without a queue</span>
<h2>Life without a queue: timeouts, lost emails, duplicate charges</h2>
<p class="lead">In <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw what a message queue is and ran three BullMQ demos on Redis. This second half flips the lens: what actually breaks when you skip a queue (or fake one with an in-memory array)? You will dissect verified production incidents, reproduce all three failure modes live on your own machine — proxy timeout, lost emails on crash, and duplicate charges on network drops — spot the traps that sink capstone projects, and lock in a week-by-week study plan across all ten chapters.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js — Lesson 13.1: Requests are not for heavy work</a>: why stuffing slow work into an HTTP handler spikes user latency and drops requests when a downstream SMTP server hits its concurrent connection cap. We will not repeat that benchmark here — instead, we focus on the three production failure modes when living without a queue, verified real-world outages, runnable failure reproductions for <strong>LabFlow Notify</strong>, and your structured roadmap for this course.</p></div>

<h3>1. Three failure modes when everything runs inside one HTTP request</h3>
<p>Picture a busy post-office counter with no back-room packing bench. If the clerk takes your payment, then walks into the warehouse to pack the parcel, then drives out to deliver it before returning to serve the next person in line, three disasters happen before noon. First, customers waiting in the queue give up and walk out (<strong>timeout</strong>). Second, if the shop loses power while the clerk is halfway through five boxes, the half-packed orders vanish with no receipt (<strong>lost work</strong>). Third, a customer whose card terminal flickered during payment does not know whether the charge went through, so they tap their card a second time and get billed twice (<strong>duplicate charge</strong>).</p>

<p>An Express API that generates PDFs, calls SMTP mail servers, and charges payment gateways directly inside a single route handler fails in the exact same domino chain:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">HTTP request blocks on slow work</span><span class="lz-d">Your route saves a record to PostgreSQL, then awaits a slow PDF export, third-party API, or SMTP call while holding the client connection open.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Proxy cuts the connection (524 / 504)</span><span class="lz-d">Cloudflare or nginx reaches its timeout ceiling and returns an error to the browser — yet your Node.js handler keeps burning CPU and RAM in the background.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Panic workarounds or blind retries</span><span class="lz-d">The user hits Refresh to retry, or the developer drops <code>await</code> (fire-and-forget) so the route responds faster — leaving in-flight work completely unprotected.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Data loss or double side-effects</span><span class="lz-d">A container restart wipes out unawaited emails in RAM, while a retried payment call without an idempotency key charges the user twice.</span></div>
</div>

<table>
  <thead>
    <tr><th>Failure mode</th><th>What the user sees</th><th>What really happened in the backend</th><th>What fixes it permanently in this course</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Timeout (HTTP 524 / 504)</strong></td><td>Spinner freezes, then an ugly gateway timeout page appears; user hits F5 and triggers a second copy.</td><td>Reverse proxy closed the socket before the heavy task finished, while Node kept executing and discarded the result.</td><td>Return <code>202 Accepted</code> + enqueue job to BullMQ; poll status or push updates (<a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">2.4</a>).</td></tr>
    <tr><td><strong>Lost emails / lost tasks</strong></td><td>Booking looks confirmed on screen, yet confirmation mail or proof thumbnail never arrives.</td><td>Developer dropped <code>await</code> or pushed to a RAM array; SMTP returned a temporary error or the container restarted during deploy.</td><td>Durable Redis queue (<code>noeviction</code>), automatic retry with exponential backoff, stalled-job recovery, and transactional outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a>).</td></tr>
    <tr><td><strong>Duplicate charges / double actions</strong></td><td>Bank SMS pings twice for one lab equipment deposit, or two release builds overwrite each other.</td><td>Network dropped <em>after</em> the payment gateway succeeded; client or worker retried without knowing the first call already ran.</td><td>Idempotency key passed to gateway + database <code>UNIQUE</code> ledger + BullMQ <code>jobId</code>/<code>deduplication</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">3.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">3.3</a>).</td></tr>
  </tbody>
</table>

<h3>2. Verified real-world incidents — when background work fails silently or overlaps</h3>
<p>These are not classroom thought experiments. Every failure pattern above has caused major public outages and real operational bruises — including on the very VPS running <strong>cuongthai.com</strong>.</p>

<ul>
  <li><strong>Silent background failure &amp; blocked alert emails — GitLab.com database outage (January 31, 2017):</strong> According to GitLab's official postmortem published on February 10, 2017 (<code>about.gitlab.com</code>), after an engineer accidentally deleted production database data on the primary server, the team discovered that their scheduled <code>pg_dump</code> backup job had been failing silently due to a version mismatch — and the error notification emails sent by the cron job were being rejected because of DMARC (Domain-based Message Authentication, Reporting, and Conformance) email policy. <strong>Root lesson:</strong> a background task that fails quietly without dead-letter tracking, positive heartbeats, and an independent alerting channel is worse than a loud crash, because everyone assumes it is healthy until the day you desperately need it.</li>
  <li><strong>Network drops turning retries into duplicate charges — Stripe Engineering (2017):</strong> In Stripe's official engineering post on idempotency (<code>stripe.com/blog/idempotency</code>), Stripe explains why distributed networks make timeouts fundamentally ambiguous: when a client times out waiting for a charge response, the payment may have failed <em>or</em> succeeded right before the response packet was lost. Retrying blindly creates real double charges; the engineering fix is attaching an <strong>idempotency key</strong> to every mutating call so the server replays the original result instead of charging the card a second time.</li>
</ul>

<div class="note-ct"><strong>Real incidents from cuongthai.com (exact operational record):</strong>
<ul>
  <li><strong>Cloudflare HTTP 524 ceiling (~100–125 seconds):</strong> On cuongthai.com (Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS), any long-running AI task that holds an HTTP request past Cloudflare's ~100–125 second proxy timeout is cut off with <code>524</code>. Long work <em>must</em> move off the synchronous request path (streaming or background queue).</li>
  <li><strong>Uncontrolled test runs leaking real emails and storage garbage (October 10, 2026):</strong> Running dev/test locally with live Cloudflare R2 credentials left 98 test files on the production bucket that had to be cleaned manually, and an automated run sent real report emails outward, triggering dozens of bounces to fake addresses. <strong>Fix applied:</strong> mandatory storage and email sandbox mode whenever the environment is not production (forced on for tests). Every queue worker you build needs the exact same safety switch so dev runs never email real users.</li>
  <li><strong>Overlapping automated jobs colliding (July 3 &amp; July 6, 2026; August 19–20, 2026):</strong> Two push-triggered deploy workflows raced each other on July 3 (causing HTTP 500 because the DB schema lagged behind the new image) and again on July 6 (causing backend container <code>Exited (137)</code> and orphan containers). Later, on August 19–20, 2026, concurrent desktop release triggers bumped version numbers 11 times in 4.5 hours and ran two overlapping builds for the same release because GitHub Actions <code>concurrency:</code> queues runs rather than deduplicating business intent. <strong>Takeaway:</strong> running background automation without serialization, locking, and idempotent guards causes collisions just as destructive as running without a queue.</li>
</ul>
</div>

<p><strong>Attacker perspective — how bad actors exploit synchronous heavy routes and non-idempotent endpoints:</strong></p>
<ul>
  <li><strong>Slow-request denial of service (exhausting workers without high bandwidth):</strong> If <code>POST /api/reports/export</code> builds a heavy PDF inside the Express route with no queue and no rate limit, an attacker does not need a giant botnet. Sending just a few dozen simultaneous export requests can saturate your PostgreSQL connection pool and block the Node.js event loop, making login and homepage endpoints crawl for everyone else.</li>
  <li><strong>Concurrent replay abuse (double-spend / mail-bombing):</strong> If a deposit, voucher-redeem, or "resend confirmation email" endpoint lacks both an idempotency guard and a database <code>UNIQUE</code> constraint, an attacker fires 10 parallel requests within the same millisecond to claim a benefit multiple times or flood an innocent victim's inbox until your sending domain gets blacklisted as spam.</li>
  <li><strong>How to defend:</strong> Put rate limits and strict input validation at the HTTP edge <em>before</em> calling <code>queue.add()</code>; cap worker <code>concurrency</code> so downstream databases and SMTP servers never drown; protect every money or one-time business action with an idempotency key plus a PostgreSQL <code>UNIQUE</code> constraint.</li>
</ul>

<h3>3. Reproduce all 3 LabFlow failures live on your own machine</h3>
<p>Imagine your team's SWP391 capstone defense for <strong>LabFlow</strong>: twenty classmates open the app at once, the lecture-hall Wi-Fi flickers, and the grading panel tests report export, booking receipts, and equipment deposits. Below are three short, self-contained Node.js scripts that reproduce each disaster side-by-side with the BullMQ fix.</p>

<p><em>Measurement environment note:</em> all outputs below were captured from real runs on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — exact millisecond numbers on your computer will differ slightly, and concurrent runs can vary by a few milliseconds. On Node 22 LTS, these <code>.mjs</code> scripts run directly with <code>node</code> (and <code>node:sqlite</code> works without flags from Node 22.13+ / 23.4+; if you later run <code>.ts</code> files directly, Node 22.18+ and 23.6+ support type stripping natively while older Node 22 builds need <code>--experimental-strip-types</code>). Because Mailpit and a live payment gateway are not running here, SMTP sending and the payment gateway are simulated with explicit async helpers. The <code>batRedisTam</code> helper simply boots a temporary local <code>redis-server</code> on the authoring machine; when copying these scripts into your own project with Redis on port <code>6379</code>, install <code>npm i bullmq ioredis</code>, remove the <code>batRedisTam</code> / <code>r.tat()</code> lines, and set <code>port: 6379</code>.</p>

<h4>Demo 1 — Proxy cuts a synchronous PDF export at 250ms while the server keeps wasting work vs BullMQ 202 Accepted</h4>
<p>Watch the timestamps in Part A closely: the proxy cuts the client off at ~250ms with HTTP 524, yet the backend <em>does not know</em> and keeps generating the PDF until ~600ms only to throw the finished file away. In Part B, BullMQ lets the API reply <code>202 Accepted</code> in a couple of milliseconds while a dedicated worker finishes the report cleanly and stores the result in Redis.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-9-bat-dau-khi-khong-co/01-timeout-cat-ngang.mjs</span>
<span class="tok-comment">// Compare heavy PDF export: (A) sync inside request cut by proxy timeout vs (B) BullMQ returning 202 immediately.</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

<span class="tok-comment">// Simulate a 600ms lab PDF report (in production this can take 130s, exceeding Cloudflare's ~100-125s limit)</span>
async function generateLabReportPdf(reportId, onStage) {
  onStage(&#96;bắt đầu tổng hợp dữ liệu cho &#36;{reportId}&#96;);
  await sleep(300);
  onStage(&#96;đang dựng tệp PDF cho &#36;{reportId} (50%)&#96;);
  await sleep(300);
  onStage(&#96;xong tệp reports/&#36;{reportId}.pdf (100%)&#96;);
  return { fileKey: &#96;reports/&#36;{reportId}.pdf&#96;, pages: 42 };
}

<span class="tok-comment">// === A) NO QUEUE: run inline inside the request under a 250ms proxy timeout ===</span>
console.log('=== A) KHÔNG CÓ HÀNG ĐỢI: proxy cắt sau 250ms, báo cáo mất ~600ms ===');
const tA = Date.now();
const msA = () =&gt; String(Date.now() - tA).padStart(4, ' ') + 'ms';

const backgroundWork = generateLabReportPdf('RPT-2026-11', (msg) =&gt; {
  console.log(&#96;[&#36;{msA()}] [server] &#36;{msg}&#96;);
});

try {
  await Promise.race([
    backgroundWork,
    sleep(250).then(() =&gt; {
      throw new Error('HTTP 524 Gateway Timeout (proxy đã ngắt kết nối client)');
    }),
  ]);
} catch (err) {
  console.log(&#96;[&#36;{msA()}] [client] NHẬN LỖI: &#36;{err.message}&#96;);
  console.log(&#96;[&#36;{msA()}] [client] không nhận được tệp -&gt; người dùng sốt ruột bấm F5 gọi lại!&#96;);
}
<span class="tok-comment">// Wait so we can observe the server still burning resources after the client disconnected</span>
await backgroundWork;
console.log(&#96;[&#36;{msA()}] [hậu quả] server chạy xong mà không còn kết nối nào để trả kết quả.&#92;n&#96;);

<span class="tok-comment">// === B) WITH BullMQ: API replies 202 immediately, worker runs separately ===</span>
console.log('=== B) CÓ HÀNG ĐỢI BullMQ: trả 202 Accepted ngay, worker xử lý ở nền ===');
const r = await batRedisTam(18604);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-export-09', { connection });
const events = new QueueEvents('labflow-export-09', { connection });
let worker;

try {
  await events.waitUntilReady();
  const tB = Date.now();
  const msB = () =&gt; String(Date.now() - tB).padStart(4, ' ') + 'ms';

  const enqueueStart = Date.now();
  const job = await queue.add(
    'export-monthly-pdf',
    { reportId: 'RPT-2026-11', requestedBy: 'SV-SE180123' },
    { jobId: 'export-RPT-2026-11' },
  );
  const enqueueMs = Date.now() - enqueueStart;
  console.log(&#96;[&#36;{msB()}] [API]    POST /api/reports/export -&gt; 202 Accepted (jobId=&#36;{job.id}, hết &#36;{enqueueMs}ms)&#96;);

  let markDone;
  const done = new Promise((res) =&gt; { markDone = res; });

  worker = new Worker(
    'labflow-export-09',
    async (j) =&gt; generateLabReportPdf(j.data.reportId, (msg) =&gt; {
      console.log(&#96;[&#36;{msB()}] [worker] &#36;{msg}&#96;);
    }),
    { connection, concurrency: 1 },
  );

  events.on('completed', ({ jobId, returnvalue }) =&gt; {
    console.log(&#96;[&#36;{msB()}] [event]  job=&#36;{jobId} hoàn tất -&gt; &#36;{JSON.stringify(returnvalue)}&#96;);
    markDone();
  });

  await done;
  const saved = await queue.getJob(job.id);
  console.log(&#96;[&#36;{msB()}] [client] GET /api/jobs/&#36;{job.id} -&gt; state=&#36;{await saved.getState()}, result=&#36;{JSON.stringify(saved.returnvalue)}&#96;);
  console.log(&#96;[&#36;{msB()}] [redis]  counts=&#36;{JSON.stringify(await queue.getJobCounts('waiting', 'active', 'completed', 'failed'))}&#96;);
} finally {
  await Promise.allSettled([worker?.close(), events.close(), queue.close()]);
  await r.tat();
}</code></pre>

<div class="out">=== A) KHÔNG CÓ HÀNG ĐỢI: proxy cắt sau 250ms, báo cáo mất ~600ms ===
[   0ms] [server] bắt đầu tổng hợp dữ liệu cho RPT-2026-11
[ 252ms] [client] NHẬN LỖI: HTTP 524 Gateway Timeout (proxy đã ngắt kết nối client)
[ 252ms] [client] không nhận được tệp -&gt; người dùng sốt ruột bấm F5 gọi lại!
[ 302ms] [server] đang dựng tệp PDF cho RPT-2026-11 (50%)
[ 603ms] [server] xong tệp reports/RPT-2026-11.pdf (100%)
[ 603ms] [hậu quả] server chạy xong mà không còn kết nối nào để trả kết quả.

=== B) CÓ HÀNG ĐỢI BullMQ: trả 202 Accepted ngay, worker xử lý ở nền ===
[   2ms] [API]    POST /api/reports/export -&gt; 202 Accepted (jobId=export-RPT-2026-11, hết 2ms)
[   7ms] [worker] bắt đầu tổng hợp dữ liệu cho RPT-2026-11
[ 306ms] [worker] đang dựng tệp PDF cho RPT-2026-11 (50%)
[ 608ms] [worker] xong tệp reports/RPT-2026-11.pdf (100%)
[ 610ms] [event]  job=export-RPT-2026-11 hoàn tất -&gt; {"fileKey":"reports/RPT-2026-11.pdf","pages":42}
[ 611ms] [client] GET /api/jobs/export-RPT-2026-11 -&gt; state=completed, result={"fileKey":"reports/RPT-2026-11.pdf","pages":42}
[ 611ms] [redis]  counts={"waiting":0,"active":0,"completed":1,"failed":0,"paused":0}</div>

<p>Notice the most deceptive line in Part A: at <code>252ms</code> the user already received <code>524 Gateway Timeout</code>, yet at <code>302ms</code> and <code>603ms</code> your Express server kept grinding through the PDF anyway. When the user hits F5 three times, three PDF builds pile up simultaneously on the same server. In Part B, the API responds in <code>2ms</code> with a stable <code>jobId</code>, and even if the user refreshes, the UI simply checks <code>GET /api/jobs/export-RPT-2026-11</code> (<a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Lesson 10.1</a>).</p>

<h4>Demo 2 — Dropping <code>await</code> / using a RAM array loses 4 of 5 emails on crash vs BullMQ stalled recovery</h4>
<p>When students hit their first timeout, the most common shortcut is removing <code>await</code> or pushing emails into a JavaScript array in RAM. Demo 2 proves what happens the moment your container restarts during a deploy or gets OOM-killed (<code>Exited (137)</code>): Part A permanently loses 4 out of 5 booking receipts. In Part B, <code>worker-1</code> dies abruptly mid-job on <code>BK-502</code> (simulated with <code>worker1.close(true)</code>), and <code>worker-2</code> not only drains <code>BK-503..BK-505</code> from Redis, it also detects the expired lock on <code>mail-BK-502</code> (stalled check) and rescues it so all 5/5 emails are delivered.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-9-bat-dau-khi-khong-co/02-mat-email-khi-sap.mjs</span>
<span class="tok-comment">// Compare: (A) RAM array + fire-and-forget loses emails on restart vs (B) BullMQ on Redis survives Worker 1 crashing mid-job.</span>
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const bookings = ['BK-501', 'BK-502', 'BK-503', 'BK-504', 'BK-505'];

<span class="tok-comment">// === A) IN-MEMORY ARRAY + FIRE-AND-FORGET ===</span>
console.log(&#96;=== A) MẢNG TRONG RAM: nhận &#36;{bookings.length} email, tiến trình bị restart sau khi gửi 1 thư ===&#96;);
let inMemoryQueue = [...bookings];
const sentInMemory = [];
let processAlive = true;

async function runInMemoryLoop() {
  while (inMemoryQueue.length &gt; 0 &amp;&amp; processAlive) {
    const id = inMemoryQueue.shift();
    await sleep(60); <span class="tok-comment">// simulate SMTP call</span>
    if (!processAlive) {
      console.log(&#96;[ram-app] tiến trình bị giết đúng lúc đang gửi &#36;{id} -&gt; mất luôn!&#96;);
      break;
    }
    sentInMemory.push(id);
    console.log(&#96;[ram-app] đã gửi biên nhận &#36;{id} (còn trong RAM: &#36;{inMemoryQueue.length})&#96;);
  }
}

const loopPromise = runInMemoryLoop();
await sleep(95); <span class="tok-comment">// container restarts after 1 email finishes and while email 2 is in flight</span>
processAlive = false;
const lostCount = inMemoryQueue.length + 1; <span class="tok-comment">// items left in array + the in-flight email</span>
inMemoryQueue = []; <span class="tok-comment">// RAM is wiped on process restart</span>
await loopPromise;
console.log(&#96;[ram-app] KẾT QUẢ SAU RESTART: gửi được &#36;{sentInMemory.length}/&#36;{bookings.length} · MẤT VĨNH VIỄN: &#36;{lostCount} email!&#92;n&#96;);

<span class="tok-comment">// === B) BullMQ ON REDIS: Worker 1 crashes on job 2, Worker 2 rescues everything ===</span>
console.log(&#96;=== B) BullMQ TRÊN REDIS: đẩy &#36;{bookings.length} email, Worker 1 đứt ngang ở job 2, Worker 2 cứu hết ===&#96;);
const r = await batRedisTam(18605);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-mail-09', { connection });
let worker1, worker2;

try {
  for (const bookingId of bookings) {
    await queue.add('send-receipt', { bookingId }, { jobId: &#96;mail-&#36;{bookingId}&#96; });
  }
  console.log(&#96;[producer] đã đẩy &#36;{bookings.length} job biên nhận vào Redis.&#96;);

  const sentByBull = [];
  let job2Started;
  const waitJob2Start = new Promise((res) =&gt; { job2Started = res; });
  let worker1Alive = true;

  worker1 = new Worker(
    'labflow-mail-09',
    async (job) =&gt; {
      if (job.data.bookingId === 'BK-502') {
        console.log(&#96;[worker-1] đang gửi &#36;{job.data.bookingId} thì MẤT ĐIỆN / BỊ GIẾT ĐỘT NGỘT!&#96;);
        job2Started();
        <span class="tok-comment">// Simulate a dead process that never completes (unref so it will not hold the event loop)</span>
        await new Promise((res) =&gt; setTimeout(res, 5000).unref());
        if (!worker1Alive) return;
      }
      await sleep(50);
      sentByBull.push(&#96;&#36;{job.data.bookingId}(w1)&#96;);
      console.log(&#96;[worker-1] đã gửi biên nhận &#36;{job.data.bookingId}&#96;);
      return { sent: true, by: 'worker-1' };
    },
    { connection, concurrency: 1, lockDuration: 450, stalledInterval: 200 },
  );

  await waitJob2Start;
  worker1Alive = false;
  await worker1.close(true); <span class="tok-comment">// force close = simulate sudden crash without releasing lock</span>
  console.log(&#96;[ops]      worker-1 đã tắt ngang; kiểm Redis: &#36;{JSON.stringify(await queue.getJobCounts('waiting', 'active', 'completed'))}&#96;);

  let allDone;
  const donePromise = new Promise((res) =&gt; { allDone = res; });
  let stalledCount = 0;

  worker2 = new Worker(
    'labflow-mail-09',
    async (job) =&gt; {
      await sleep(40);
      sentByBull.push(&#96;&#36;{job.data.bookingId}(w2)&#96;);
      console.log(&#96;[worker-2] đã gửi biên nhận &#36;{job.data.bookingId}&#96;);
      if (sentByBull.length === bookings.length) allDone();
      return { sent: true, by: 'worker-2' };
    },
    { connection, concurrency: 1, lockDuration: 450, stalledInterval: 200 },
  );

  worker2.on('stalled', (jobId) =&gt; {
    stalledCount++;
    console.log(&#96;[worker-2] PHÁT HIỆN job treo (stalled): &#36;{jobId} -&gt; trả về hàng chờ và chạy lại!&#96;);
  });

  await donePromise;
  await sleep(80);
  console.log(&#96;[kết quả]  BullMQ gửi đủ &#36;{sentByBull.length}/&#36;{bookings.length} email (cứu &#36;{stalledCount} job treo): &#36;{sentByBull.join(', ')}&#96;);
  console.log(&#96;[redis]    trạng thái cuối: &#36;{JSON.stringify(await queue.getJobCounts('waiting', 'active', 'completed', 'failed'))}&#96;);
} finally {
  await Promise.allSettled([worker1?.close(true), worker2?.close(), queue.close()]);
  await r.tat();
}</code></pre>

<div class="out">=== A) MẢNG TRONG RAM: nhận 5 email, tiến trình bị restart sau khi gửi 1 thư ===
[ram-app] đã gửi biên nhận BK-501 (còn trong RAM: 4)
[ram-app] tiến trình bị giết đúng lúc đang gửi BK-502 -&gt; mất luôn!
[ram-app] KẾT QUẢ SAU RESTART: gửi được 1/5 · MẤT VĨNH VIỄN: 4 email!

=== B) BullMQ TRÊN REDIS: đẩy 5 email, Worker 1 đứt ngang ở job 2, Worker 2 cứu hết ===
[producer] đã đẩy 5 job biên nhận vào Redis.
[worker-1] đã gửi biên nhận BK-501
[worker-1] đang gửi BK-502 thì MẤT ĐIỆN / BỊ GIẾT ĐỘT NGỘT!
[ops]      worker-1 đã tắt ngang; kiểm Redis: {"waiting":3,"active":1,"completed":1,"paused":0}
[worker-2] đã gửi biên nhận BK-503
[worker-2] đã gửi biên nhận BK-504
[worker-2] đã gửi biên nhận BK-505
[worker-2] PHÁT HIỆN job treo (stalled): mail-BK-502 -&gt; trả về hàng chờ và chạy lại!
[worker-2] đã gửi biên nhận BK-502
[kết quả]  BullMQ gửi đủ 5/5 email (cứu 1 job treo): BK-501(w1), BK-503(w2), BK-504(w2), BK-505(w2), BK-502(w2)
[redis]    trạng thái cuối: {"waiting":0,"active":0,"completed":5,"failed":0,"paused":0}</div>

<p>Look at line <code>[ops]</code> right after <code>worker-1</code> died: Redis still held <code>waiting: 3</code> and <code>active: 1</code> (the abandoned <code>BK-502</code>). Once its lock expired after <code>lockDuration: 450</code> ms, <code>worker-2</code>'s stalled-job sweep spotted <code>mail-BK-502</code>, moved it back to waiting, and completed it — zero lost receipts. We will dive deep into locks, <code>maxStalledCount</code>, and graceful shutdown in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I just removed <code>await</code> before <code>sendEmail()</code> and the API got 10× faster!"</strong> Removing <code>await</code> (fire-and-forget) does not build a background job system — it turns your emails into ghost promises floating in process RAM. When the container restarts during a deploy, crashes on OOM, or hits a transient SMTP timeout, those promises vanish with no queue, no retry, and no dead-letter record. Worse, an uncaught rejection inside an unawaited promise can crash the entire Node.js process.</p></div>

<h4>Demo 3 — Network drops after payment succeeds: triple-charging 150,000 VND vs BullMQ + idempotency key + SQLite UNIQUE</h4>
<p>Now watch the scariest bug in backend engineering. A student pays a <code>50,000</code> VND deposit to borrow oscilloscope kit <code>EQ-OSC-09</code> for booking <code>BK-601</code>. The payment gateway <em>succeeds</em>, then the network cable flickers (<code>ECONNRESET</code>) right before the response reaches your server. In Part A, retrying blindly charges the student three times (<code>150,000</code> VND). In Part B, BullMQ retries automatically while forwarding a deterministic <code>idempotencyKey</code> (<code>dep-BK-601</code>) and recording the receipt in a <code>node:sqlite</code> ledger table protected by a <code>UNIQUE</code> constraint — so the gateway charges exactly once (<code>50,000</code> VND) and returns the original transaction ID <code>TX-001</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-9-bat-dau-khi-khong-co/03-tru-tien-hai-lan.mjs</span>
<span class="tok-comment">// Reproduce: network drops after payment gateway already charged 50,000 VND deposit -&gt; (A) 3x charge vs (B) BullMQ + idempotencyKey + SQLite UNIQUE.</span>
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

<span class="tok-comment">// Simulate a payment gateway (PSP) with two modes: ignoring vs honoring idempotencyKey (like Stripe)</span>
function createMockGateway() {
  const charges = [];
  const byKey = new Map();
  let callCount = 0;

  return {
    charges,
    async charge({ bookingId, amount, idempotencyKey }) {
      callCount++;
      let tx;
      if (idempotencyKey &amp;&amp; byKey.has(idempotencyKey)) {
        tx = byKey.get(idempotencyKey); <span class="tok-comment">// replay original transaction, DO NOT charge again</span>
      } else {
        tx = { txId: &#96;TX-&#36;{String(charges.length + 1).padStart(3, '0')}&#96;, bookingId, amount };
        charges.push(tx);
        if (idempotencyKey) byKey.set(idempotencyKey, tx);
      }
      <span class="tok-comment">// First 2 calls: gateway ALREADY CHARGED, then network drops right before replying!</span>
      if (callCount &lt;= 2) {
        throw new Error('ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong');
      }
      return tx;
    },
  };
}

<span class="tok-comment">// === A) RETRY WITHOUT IDEMPOTENCY ===</span>
console.log('=== A) KHÔNG CÓ IDEMPOTENCY: cọc bộ dao động ký EQ-OSC-09 (50.000đ), mạng đứt 2 lần ===');
const unsafePsp = createMockGateway();
for (let attempt = 1; attempt &lt;= 3; attempt++) {
  try {
    const tx = await unsafePsp.charge({ bookingId: 'BK-601', amount: 50000 });
    console.log(&#96;[unsafe] lần &#36;{attempt}: nhận phản hồi OK (&#36;{tx.txId})&#96;);
    break;
  } catch (err) {
    console.log(&#96;[unsafe] lần &#36;{attempt}: gặp lỗi "&#36;{err.message}" -&gt; thử lại!&#96;);
  }
}
const unsafeTotal = unsafePsp.charges.reduce((s, c) =&gt; s + c.amount, 0);
console.log(&#96;[unsafe] HẬU QUẢ: cổng thanh toán đã trừ &#36;{unsafePsp.charges.length} lần = &#36;{unsafeTotal}đ (đáng lẽ chỉ 50000đ)!&#92;n&#96;);

<span class="tok-comment">// === B) BullMQ RETRY + IDEMPOTENCY KEY + SQLite UNIQUE LEDGER ===</span>
console.log('=== B) CÓ HÀNG ĐỢI BullMQ + idempotencyKey + RÀNG BUỘC UNIQUE (node:sqlite) ===');
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE deposit_ledger (
    idempotency_key TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL,
    psp_tx_id TEXT NOT NULL
  );
&#96;);

const safePsp = createMockGateway();
const r = await batRedisTam(18606);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-deposit-09', { connection });
let worker;

try {
  let done;
  const finished = new Promise((res) =&gt; { done = res; });

  worker = new Worker(
    'labflow-deposit-09',
    async (job) =&gt; {
      const { bookingId, amount, idempotencyKey } = job.data;
      const attempt = job.attemptsMade + 1;
      const existing = db.prepare('SELECT psp_tx_id FROM deposit_ledger WHERE idempotency_key = ?').get(idempotencyKey);
      if (existing) {
        console.log(&#96;[safe]   lần &#36;{attempt}: đã có biên lai &#36;{existing.psp_tx_id} trong CSDL -&gt; bỏ qua.&#96;);
        return { skipped: true, txId: existing.psp_tx_id };
      }
      try {
        const tx = await safePsp.charge({ bookingId, amount, idempotencyKey });
        db.prepare('INSERT OR IGNORE INTO deposit_ledger (idempotency_key, booking_id, amount, psp_tx_id) VALUES (?, ?, ?, ?)')
          .run(idempotencyKey, bookingId, amount, tx.txId);
        console.log(&#96;[safe]   lần &#36;{attempt}: nhận lại đúng giao dịch &#36;{tx.txId} và ghi sổ cái CSDL.&#96;);
        return tx;
      } catch (err) {
        console.log(&#96;[safe]   lần &#36;{attempt}: &#36;{err.message} -&gt; BullMQ hẹn thử lại.&#96;);
        throw err;
      }
    },
    { connection },
  );

  worker.on('completed', () =&gt; done());
  worker.on('failed', (job) =&gt; {
    if (job &amp;&amp; job.attemptsMade &gt;= (job.opts.attempts ?? 1)) done();
  });

  await queue.add(
    'charge-deposit',
    { bookingId: 'BK-601', amount: 50000, idempotencyKey: 'dep-BK-601' },
    { attempts: 4, backoff: { type: 'fixed', delay: 100 }, jobId: 'dep-BK-601' },
  );

  await finished;
  const safeTotal = safePsp.charges.reduce((s, c) =&gt; s + c.amount, 0);
  const rows = db.prepare('SELECT * FROM deposit_ledger').all();
  console.log(&#96;[safe]   KẾT QUẢ: cổng thanh toán trừ đúng &#36;{safePsp.charges.length} lần = &#36;{safeTotal}đ.&#96;);
  console.log(&#96;[sqlite] sổ cái deposit_ledger (&#36;{rows.length} dòng): &#36;{JSON.stringify(rows)}&#96;);
} finally {
  await Promise.allSettled([worker?.close(), queue.close()]);
  db.close();
  await r.tat();
}</code></pre>

<div class="out">=== A) KHÔNG CÓ IDEMPOTENCY: cọc bộ dao động ký EQ-OSC-09 (50.000đ), mạng đứt 2 lần ===
[unsafe] lần 1: gặp lỗi "ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong" -&gt; thử lại!
[unsafe] lần 2: gặp lỗi "ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong" -&gt; thử lại!
[unsafe] lần 3: nhận phản hồi OK (TX-003)
[unsafe] HẬU QUẢ: cổng thanh toán đã trừ 3 lần = 150000đ (đáng lẽ chỉ 50000đ)!

=== B) CÓ HÀNG ĐỢI BullMQ + idempotencyKey + RÀNG BUỘC UNIQUE (node:sqlite) ===
[safe]   lần 1: ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong -&gt; BullMQ hẹn thử lại.
[safe]   lần 2: ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong -&gt; BullMQ hẹn thử lại.
[safe]   lần 3: nhận lại đúng giao dịch TX-001 và ghi sổ cái CSDL.
[safe]   KẾT QUẢ: cổng thanh toán trừ đúng 1 lần = 50000đ.
[sqlite] sổ cái deposit_ledger (1 dòng): [{"idempotency_key":"dep-BK-601","booking_id":"BK-601","amount":50000,"psp_tx_id":"TX-001"}]</div>

<p>Notice that the two guards in Part B close <strong>two different failure windows</strong>. The <code>idempotencyKey</code> forwarded to the payment gateway protects the <em>external network gap</em>: when the gateway already charged the card but the connection drops (<code>ECONNRESET</code>) <strong>before</strong> the worker can reach the database <code>INSERT</code> (which is why removing <code>idempotencyKey</code> from <code>safePsp.charge(...)</code> in Practice step 3 still charges <code>150000</code> VND even though the <code>UNIQUE</code> table is still present). Meanwhile, the internal <code>deposit_ledger</code> table with its <code>UNIQUE</code> constraint protects the <em>post-commit and duplicate-job gap</em>: when the worker crashes after saving the receipt to the database before reporting completion to Redis (so the stalled job runs again), or when a duplicate job arrives later after Redis evicted the old <code>jobId</code>, the local <code>SELECT</code> / <code>UNIQUE</code> guard stops a second gateway call and blocks duplicate internal accounting updates.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "A timeout means the payment failed, so let's automatically retry or tell the user to pay again."</strong> In networking, a timeout does <strong>not</strong> mean "failed" — it means <strong>"unknown"</strong>. The gateway may have already charged the card before the response packet was lost. Retrying without an idempotency key is the exact mechanism that creates duplicate charges. Read the full HTTP contract side in <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design — Lesson 5.1</a> and the worker side in <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Chapter 3</a>.</p></div>

<h4>Putting all three defenses together in a real Express + Prisma route</h4>
<p>In a real SWP391 or production backend, you combine all three layers so no single failure causes timeouts, lost receipts, or double deposits:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express + Prisma + Transactional Outbox + BullMQ Relay (stops all 3 failure modes at once)</span>
app.post('/api/bookings/:id/deposit', async (req, res) =&gt; {
  const bookingId = req.params.id;
  const idempotencyKey = &#96;dep-&#36;{bookingId}&#96;;

  <span class="tok-comment">// 1. Fast DB transaction: guard against regressing PAID -&gt; PENDING, then write PENDING outbox row (Chapter 6)</span>
  const state = await prisma.&#36;transaction(async (tx) =&gt; {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      select: { depositStatus: true },
    });
    if (!booking) return 'NOT_FOUND' as const;
    if (booking.depositStatus === 'PAID') return 'PAID' as const;

    const updated = await tx.booking.updateMany({
      where: { id: bookingId, depositStatus: { not: 'PAID' } },
      data: { depositStatus: 'PENDING' },
    });
    if (updated.count === 0) return 'PAID' as const;

    await tx.outboxEvent.upsert({
      where: { idempotencyKey },
      create: {
        idempotencyKey,
        type: 'CHARGE_DEPOSIT',
        status: 'PENDING',
        payload: { bookingId, amount: 50000 },
      },
      update: {},
    });
    return 'PENDING' as const;
  });

  if (state === 'NOT_FOUND') return res.status(404).json({ error: 'Booking not found' });
  if (state === 'PAID') return res.status(200).json({ bookingId, depositStatus: 'PAID' });

  <span class="tok-comment">// Reply 202 immediately without waiting on Redis — even if Redis blips, the outbox row is safely committed</span>
  return res.status(202).json({ bookingId, depositStatus: 'PENDING', statusUrl: &#96;/api/jobs/&#36;{idempotencyKey}&#96; });
});

<span class="tok-comment">// 2. Separate Outbox Relay (runs in background, Chapter 6): pushes PENDING rows to BullMQ and marks SENT</span>
async function relayPendingDeposits() {
  const events = await prisma.outboxEvent.findMany({ where: { status: 'PENDING' }, take: 50 });
  for (const ev of events) {
    const { bookingId, amount } = ev.payload as { bookingId: string; amount: number };
    await depositQueue.add(
      'charge-deposit',
      { bookingId, amount, idempotencyKey: ev.idempotencyKey },
      { jobId: ev.idempotencyKey, attempts: 5, backoff: { type: 'exponential', delay: 2000 } },
    );
    await prisma.outboxEvent.update({ where: { id: ev.id }, data: { status: 'SENT' } });
  }
}</code></pre>
<p><em>(This snippet is illustrative and not executed here — it requires a full Express + Prisma + PostgreSQL app; the equivalent queue, stalled-recovery, and SQLite <code>UNIQUE</code> ledger behavior ran live in Demos 1–3 above.)</em></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · HTTP Edge</span><span class="lz-v">Validate input, enforce rate limits, write fast to PostgreSQL, and respond <code>201</code>/<code>202</code> in milliseconds so Cloudflare/nginx never hits a timeout.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Durable Queue</span><span class="lz-v">PostgreSQL Outbox + BullMQ on Redis (<code>maxmemory-policy noeviction</code>) ensures jobs survive process crashes, deploys, and traffic bursts.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Resilient Worker</span><span class="lz-v">Separate Node.js worker with bounded <code>concurrency</code>, exponential backoff, stalled-job lock recovery, and dead-letter alerting.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Idempotency Guard</span><span class="lz-v">Deterministic <code>idempotencyKey</code> sent to third-party APIs + PostgreSQL <code>UNIQUE</code> constraint so at-least-once delivery behaves like exactly-once.</span></div>
</div>

<h3>4. Capstone project check: 4 signs a feature MUST move to a queue (and when NOT to)</h3>
<p>During SWP391, WDP301, or your first OJT sprint at a software company, do not guess whether a feature belongs in a queue. Run every endpoint through this 4-step decision flow:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Does the UI need the result right now?</span><span class="lz-d">If the user cannot see the next screen without it (password verification, checking room availability), keep it <strong>synchronous</strong> inside the HTTP request.</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Slow (&gt; ~200–300ms) or external call?</span><span class="lz-d">Sending email, calling an LLM/payment/shipping API, resizing images, or generating PDFs/Excel should go to a <strong>queue</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Future timer or recurring schedule?</span><span class="lz-d">24-hour lab reminders, auto-canceling unpaid bookings after 15 minutes, or nightly usage reports belong in a <strong>delayed job or job scheduler</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Can you afford to lose it on crash?</span><span class="lz-d">If losing the task during a container restart breaks business promises, never drop <code>await</code> — use a durable queue (and outbox if DB + queue must stay in sync).</span></div>
</div>

<p><strong>What if you put something in a queue when you shouldn't?</strong> Putting a 2ms database lookup or login password check into BullMQ adds a Redis round-trip, wakes a worker, and forces the frontend to poll — making your app <em>slower</em> and harder to debug with zero reliability gain. Queues are a surgical tool, not a blanket rule.</p>

<h3>5. Your 10-chapter roadmap and weekly rhythm (so you never feel overwhelmed)</h3>
<p>Ten chapters plus labs and quizzes look big from the starting line, so break the course into four focused milestones. Every chapter ends with a <strong>🧪 Lab + 🛠 Project Milestone</strong> that bolts one concrete piece onto your <strong>LabFlow Notify</strong> (or chosen variant) repository:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Phase 1</span><div class="lz-nbody"><div class="lz-ntitle">Week 1 — Foundations &amp; BullMQ core (Sections 0 &amp; 1)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1 Model</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2 Setup</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">1.1 Job lifecycle</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">1.2 Worker concurrency</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3 Job data &amp; results</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">1.4 Delays &amp; options</a>. Output: separate API + worker running locally with Redis inspected via <code>redis-cli</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Phase 2</span><div class="lz-nbody"><div class="lz-ntitle">Weeks 2–3 — Surviving real failures (Chapters 2 &amp; 3)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1 Retry &amp; backoff</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2 Poison pills &amp; DLQ</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3 Stalled jobs</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">2.4 Timeouts</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">3.1–3.4 Idempotency &amp; dedup</a>. Output: workers that recover from crashes and never double-charge or spam.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Phase 3</span><div class="lz-nbody"><div class="lz-ntitle">Weeks 4–5 — Real-world workflows &amp; data safety (Chapters 4, 5 &amp; 6)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">4.1–4.4 Multi-instance cron &amp; reminders</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">5.1–5.4 Parent–child flows, rate limits &amp; batching</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1–6.4 Dual-write, Outbox &amp; Saga</a>. Output: 24h reminders with cancellation on reschedule + Postgres transactional outbox.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Phase 4</span><div class="lz-nbody"><div class="lz-ntitle">Week 6 — Production, alternatives &amp; Capstone (Chapters 7–10)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">7.1–7.4 RabbitMQ, SQS, Kafka comparison</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">8.1–8.4 Monitoring, Docker Compose &amp; zero-loss deploys</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">9.1–9.4 Testing, tracing &amp; incidents</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">10.1–10.4 Capstone drill</a>. Output: interview-ready GitHub project with failure drills.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Day of week (5–6 hrs/week)</th><th>Exact activity</th><th>Concrete artifact you finish</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mon – Tue (1.5h)</strong></td><td>Read 2 lessons + run every demo script in <code>chay/</code> on your laptop.</td><td>Real terminal output + inspect <code>bull:*</code> keys in <code>redis-cli</code>.</td></tr>
    <tr><td><strong>Wed – Thu (1.5h)</strong></td><td>Break one parameter in each demo on purpose (lower <code>attempts</code>, kill a worker, remove <code>idempotencyKey</code>) and complete the 🧪 exercises.</td><td>Hands-on proof you can trigger AND fix each bug yourself.</td></tr>
    <tr><td><strong>Fri – Sat (2h)</strong></td><td>Build the chapter's <strong>🧪 Lab + 🛠 Project Milestone</strong> and take the 8-question Quiz.</td><td>One clean Git commit on your <strong>LabFlow Notify</strong> repo + passing quiz.</td></tr>
    <tr><td><strong>Sun (30m)</strong></td><td>Write 5 bullet points in your interview notebook explaining the chapter's bugs in your own words.</td><td>Ready-to-speak stories for OJT and Junior Backend interviews.</td></tr>
  </tbody>
</table>

<h3>How teams handle this in production</h3>
<ul>
  <li><strong>Align timeout budgets across every hop:</strong> Teams map out timeouts from edge to database (Cloudflare/nginx &gt; Express route &gt; downstream HTTP/DB calls) and enforce a hard rule: no synchronous HTTP endpoint may run work that can exceed a few seconds.</li>
  <li><strong>Mandatory dev/test sandbox switches:</strong> Just like cuongthai.com's October 10, 2026 lesson, production teams wire a fail-safe guard in worker startup so non-production environments route all mail to Mailpit/sandbox and all uploads to a separate dev bucket — making accidental customer emails impossible.</li>
  <li><strong>End-to-end idempotency ledger:</strong> Every payment, refund, or one-shot webhook job carries a deterministic business key (e.g. <code>dep-BK-601</code>), forwards it to the payment gateway, and records the final state in a PostgreSQL table with a <code>UNIQUE</code> index.</li>
  <li><strong>Monitor silence, not just errors (dead man's switch):</strong> Following the GitLab 2017 lesson, nightly backup and cleanup schedulers ping a heartbeat endpoint on <em>success</em>; if no ping arrives by the deadline, an alert fires through an independent channel (not the same broken mail server).</li>
  <li><strong>Rehearse deploys and restarts before launch:</strong> Before shipping a new worker service in Docker Compose, engineers test killing a worker mid-job and sending <code>SIGTERM</code> to confirm jobs finish cleanly or recover via stalled checks (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS — Lesson 13.4</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[OJT Intern / Fresher] "An Express route runs for 150 seconds behind Cloudflare. What does the user see, and does your Node.js code stop running?"</strong><br />
  <em>Sample answer:</em> Cloudflare cuts the connection after ~100–125 seconds and returns HTTP <code>524</code> to the browser. However, the Express handler does <strong>not</strong> automatically abort unless you explicitly listen for request close / pass an <code>AbortSignal</code>; it keeps burning CPU and DB connections until it finishes, then discards the response. Worse, the user refreshes and starts a second duplicate run. The fix is moving the heavy work to a queue and returning <code>202 Accepted</code> immediately.<br />
  <em>Follow-up "why":</em> "Why not just raise nginx's timeout to 5 minutes?" → Because upstream proxies like Cloudflare still enforce their own ceiling, long open sockets tie up server resources during traffic spikes, and mobile users switching networks will drop the socket anyway.<br />
  <em>Common mistake:</em> Assuming that once the browser receives a timeout error, the backend function immediately terminates cleanly.</li>

  <li><strong>[Fresher / Junior 1 yr] "Why is calling <code>sendEmail(user).catch(console.error)</code> without <code>await</code> dangerous even though the API becomes fast?"</strong><br />
  <em>Sample answer:</em> That is fire-and-forget in process memory. Whenever the container restarts during a deploy or gets OOM-killed (<code>Exited (137)</code>), every in-flight email vanishes permanently with no audit trail. There is also no automatic retry with backoff when SMTP blips, and no concurrency cap to protect the mail server during traffic spikes.<br />
  <em>Follow-up "why":</em> "What if we save failed emails to a local JSON file on disk?" → Local container disk is ephemeral or isolated per container, cannot be shared across multiple backend replicas, and still lacks atomic locking and scheduling.<br />
  <em>Common mistake:</em> Treating "non-blocking in JavaScript" as equivalent to "durable background job".</li>

  <li><strong>[Junior 1–2 yrs] "A client calls your deposit payment API, times out after 10 seconds, and retries the exact same request. What can go wrong and how do you stop duplicate charges?"</strong><br />
  <em>Sample answer:</em> A timeout only means the outcome is <em>unknown</em> — the payment gateway may have already charged the card before the response was lost. Without protection, retrying charges the user twice. To prevent this, require an <code>Idempotency-Key</code> tied to the booking intent, store a <code>UNIQUE</code> ledger row in PostgreSQL, enqueue with a deterministic <code>jobId</code>, and forward the same idempotency key to the payment gateway so retries return the original transaction ID.<br />
  <em>Follow-up "why":</em> "If BullMQ <code>jobId</code> already blocks duplicate jobs, why do we still need the database <code>UNIQUE</code> constraint and gateway idempotency key?" → Because <code>jobId</code> only deduplicates while the job still exists in Redis (once <code>removeOnComplete</code> cleans it, the same ID can be added again), and it cannot stop a single job from running twice if a worker crashes right after charging the card.<br />
  <em>Common mistake:</em> Relying only on frontend button disabling ("disable button after click") or only on Redis <code>jobId</code>.</li>

  <li><strong>[Mid / Senior 3+ yrs] "You have a nightly backup job that emails ops whenever it fails. How do you avoid a GitLab 2017-style silent failure where both the backup and the alert email fail?"</strong><br />
  <em>Sample answer:</em> Never rely solely on "alert on error" over a single untested path. Use a <strong>dead man's switch</strong> (positive heartbeat monitoring): the job must report success after verifying the backup artifact, and an external monitor alerts via an independent channel if the expected heartbeat is missing. Pair that with dead-letter queue count alerts and scheduled restore drills so backups are proven restorable.<br />
  <em>Follow-up "why":</em> "Why alert on an independent channel?" → Because if SMTP credentials expire or DMARC breaks, the very channel meant to report the outage is itself broken.<br />
  <em>Common mistake:</em> Saying "add more <code>try/catch</code> blocks and log to console" without addressing silent non-execution or broken alert delivery.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run <code>node chay/job-0-9-bat-dau-khi-khong-co/01-timeout-cat-ngang.mjs</code> (or copy to your own folder with local Redis on port <code>6379</code>). Change the proxy timeout in Part A from <code>250</code> to <code>700</code>, rerun, and verify Part A succeeds; then change the PDF duration from <code>300</code>+<code>300</code> to <code>500</code>+<code>500</code> and watch Part A fail again while Part B's API response still stays under a few milliseconds.</li>
  <li>Run <code>node chay/job-0-9-bat-dau-khi-khong-co/02-mat-email-khi-sap.mjs</code>. Observe the <code>[ops]</code> line showing <code>active: 1</code> right after <code>worker-1</code> dies, followed by <code>worker-2</code> rescuing <code>mail-BK-502</code>. Now add two more bookings (<code>BK-506</code>, <code>BK-507</code>) to the <code>bookings</code> array and confirm Part A loses 6/7 emails while Part B delivers all 7/7.</li>
  <li>Run <code>node chay/job-0-9-bat-dau-khi-khong-co/03-tru-tien-hai-lan.mjs</code>. Temporarily remove <code>idempotencyKey</code> from the <code>safePsp.charge(...)</code> call in Part B and rerun — watch BullMQ's own retry mechanism accidentally charge <code>150000</code> VND even while the local <code>UNIQUE</code> table is still intact (because <code>ECONNRESET</code> happens before the <code>INSERT</code>, proving you need the gateway-side <code>idempotencyKey</code> for that network gap as well as the local <code>UNIQUE</code> ledger for post-commit retries). Restore <code>idempotencyKey</code> afterward.</li>
  <li>Open your SWP391 or chosen course project README and classify 6 endpoints into two columns: <strong>Stay synchronous</strong> (e.g., login, check slot) vs <strong>Move to queue</strong> (e.g., export PDF, send receipt, charge deposit, 24h reminder), noting which failure mode each queued endpoint avoids.</li>
</ol>
<p><strong>Done when:</strong> all three scripts exit cleanly with code <code>0</code>, you have personally reproduced the triple-charge when <code>idempotencyKey</code> is removed in <code>03-tru-tien-hai-lan.mjs</code> and fixed it back to <code>50000</code> VND, and your project README lists 6 classified endpoints plus your target weekly study schedule.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Timeout / HTTP 524</span><span class="v">A proxy or client cuts off a slow request after a waiting limit (e.g., Cloudflare ~100–125s), even while the backend may still be running.</span></div>
  <div class="kv"><span class="k">Fire-and-forget</span><span class="v">Triggering async work without awaiting or persisting it in a durable queue — fast on the happy path, lost silently on crash or restart.</span></div>
  <div class="kv"><span class="k">HTTP 202 Accepted</span><span class="v">Status code telling the client "your request was received and queued for background processing, not finished yet."</span></div>
  <div class="kv"><span class="k">Stalled job recovery</span><span class="v">BullMQ's lock-expiration sweep that detects a job abandoned by a dead worker and returns it to the queue for another worker.</span></div>
  <div class="kv"><span class="k">Idempotency key</span><span class="v">A deterministic unique token attached to a mutating operation so retries replay the original result instead of executing twice.</span></div>
  <div class="kv"><span class="k">Silent failure</span><span class="v">A background or scheduled task that stops working without alerting anyone, remaining invisible until a real outage exposes it.</span></div>
  <div class="kv"><span class="k">Dead man's switch</span><span class="v">Positive heartbeat monitoring that alerts when an expected "job succeeded" signal fails to arrive on schedule.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Running slow or external work directly inside an HTTP request triggers a domino effect: proxy timeouts (like Cloudflare 524), wasted backend CPU after the client disconnects, and panicked user retries.</li>
  <li>Shortcuts like dropping <code>await</code> or using an in-memory array lose in-flight emails permanently whenever a container restarts or hits OOM, whereas BullMQ on Redis persists jobs and rescues stalled work.</li>
  <li>A network timeout means <strong>unknown</strong>, never "failed" — retrying without an idempotency key and a database <code>UNIQUE</code> guard turns network blips into real duplicate charges.</li>
  <li>Real outages (GitLab 2017 silent backup + DMARC failure, Stripe's idempotency lessons, and cuongthai.com's Cloudflare 524, sandbox leak, and overlapping deploy runs) prove that durability, sandboxing, and monitoring matter from day one.</li>
  <li>Follow the 4-phase, 5–6 hour/week study rhythm and ship every chapter's Lab + Project Milestone onto your <strong>LabFlow Notify</strong> repo so you finish with real production muscle, not passive notes.</li>
</ul>

<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official incident report showing how silent pg_dump failures and DMARC-blocked alert emails compounded a major production outage.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">Official engineering post explaining why timeouts are ambiguous and how idempotency keys stop duplicate charges on retry.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation (docs.bullmq.io)</span><span class="lc-sub">Primary reference for Workers, lockDuration, stalled checks, retry backoff, and production Redis noeviction configuration.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Canonical pattern reference for keeping database commits and queued events atomic without losing work on crash.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (redis.io/docs)</span><span class="lc-sub">Official reference on persistence (RDB/AOF) and memory policies that keep queued jobs from being silently evicted.</span></span>
</a>
<p class="note-ct"><strong>Next lesson:</strong> <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Lesson 0.1 — Producer, queue, consumer: the model</a> — formalizing time decoupling, load buffering, and delivery guarantees before installing Redis and BullMQ in Lesson 0.2.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Khi không có hàng đợi</span>
<h2>Khi không có hàng đợi: timeout, mất email, trừ tiền hai lần</h2>
<p class="lead">Ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã biết hàng đợi là gì và chạy thử 3 demo BullMQ trên Redis. Phần 2/2 này lật sang mặt còn lại: <strong>chuyện gì thật sự vỡ</strong> khi bạn làm web mà <em>không có</em> hàng đợi (hoặc tự chế tạm bằng mảng trong RAM)? Bạn sẽ mổ xẻ các sự cố thật có nguồn, tự tái hiện sống động cả 3 thảm hoạ ngay trên máy mình — proxy cắt timeout, mất email khi sập tiến trình, và trừ tiền hai lần khi mạng chập chờn — nắm 4 dấu hiệu nhận diện việc cần ra hàng đợi cho đồ án SWP391, rồi chốt nhịp học cả 10 chương không bị ngộp.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js — Bài 13.1: Request không phải chỗ để làm việc nặng</a>: phép đo độ trễ đồng bộ vs bất đồng bộ và lỗi rớt request khi máy chủ SMTP đụng trần kết nối đồng thời. Bài này KHÔNG lặp lại phép đo đó — ta đi thẳng vào <strong>ba kiểu hỏng chết người</strong> khi sống thiếu hàng đợi, đối chiếu các sự cố thật có nguồn, tự tái hiện bằng mã chạy thật cho <strong>LabFlow Notify</strong> và vạch lộ trình học từng tuần xuyên suốt khoá.</p></div>

<h3>1. Ba kịch bản hỏng chết người khi nhét mọi thứ vào một HTTP request</h3>
<p>Hãy tưởng tượng một quầy bưu điện giờ cao điểm nhưng <strong>không có khu đóng gói phía sau</strong>. Nhân viên quầy vừa thu tiền khách số 1, vừa tự chạy vào kho đóng thùng, rồi tự lái xe đi giao tận nhà xong mới quay lại thu tiền khách số 2. Chưa tới trưa sẽ nổ ra đúng ba tai nạn: khách đứng xếp hàng quá lâu bực mình bỏ về (<strong>timeout</strong> — hết thời gian chờ); cửa hàng cúp điện đột ngột khiến năm đơn đang đóng dở mất trắng không biên nhận (<strong>mất email / mất việc</strong>); và vị khách lúc quẹt thẻ bị chập chờn mạng không biết máy đã trừ tiền chưa nên bấm quẹt lại lần nữa thành ra bị trừ hai lần (<strong>trừ tiền hai lần</strong>).</p>

<p>Một route Express vừa xuất tệp PDF, vừa gọi máy chủ SMTP gửi thư, vừa gọi cổng thanh toán ngay trong một lượt request sẽ đổ domino y hệt như vậy:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">HTTP request bị kẹt vì việc chậm</span><span class="lz-d">Route lưu bản ghi vào PostgreSQL rồi <code>await</code> xuất PDF, gọi API bên thứ ba hoặc gửi SMTP trong khi vẫn giữ kết nối trình duyệt mở.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Proxy cắt ngang kết nối (524 / 504)</span><span class="lz-d">Cloudflare hoặc nginx chạm ngưỡng chờ nên trả lỗi về trình duyệt — nhưng hàm Express phía sau VẪN tiếp tục đốt CPU và RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bấm F5 gọi lại hoặc bỏ <code>await</code> cho nhanh</span><span class="lz-d">Người dùng thấy lỗi liền bấm tải lại trang, hoặc lập trình viên chữa cháy bằng cách bỏ <code>await</code> (bắn-rồi-quên) khiến việc đang chạy trôi nổi trong RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mất dữ liệu hoặc tác dụng phụ chạy trùng</span><span class="lz-d">Container khởi động lại xoá trắng đống email chưa kịp gửi trong RAM, còn lệnh thanh toán bị gọi lại khi thiếu khoá chống trùng sẽ trừ tiền hai lần.</span></div>
</div>

<table>
  <thead>
    <tr><th>Kiểu hỏng</th><th>Người dùng thấy gì</th><th>Thứ thật sự xảy ra ở backend</th><th>Thứ chữa dứt điểm trong khoá này</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Timeout (HTTP 524 / 504)</strong></td><td>Vòng xoay quay mãi rồi bật trang lỗi gateway timeout; người dùng bấm F5 tạo thêm một lượt chạy nữa.</td><td>Proxy bên ngoài đã đóng socket trước khi việc nặng xong, trong khi Node vẫn cày tiếp rồi ném kết quả đi.</td><td>Trả <code>202 Accepted</code> + đẩy job vào BullMQ; hỏi lại trạng thái hoặc đẩy thông báo (<a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">2.4</a>).</td></tr>
    <tr><td><strong>Mất email / mất việc âm thầm</strong></td><td>Màn hình báo đặt phòng thành công, nhưng thư biên nhận hay ảnh minh chứng nén mãi không tới.</td><td>Lập trình viên bỏ <code>await</code> hoặc đẩy vào mảng RAM; SMTP lỗi tạm hoặc container khởi động lại lúc deploy làm bốc hơi hết.</td><td>Hàng đợi Redis bền (<code>noeviction</code>), retry lùi dần theo hàm mũ, cứu job treo (stalled) và transactional outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a>).</td></tr>
    <tr><td><strong>Trừ tiền hai lần / chạy trùng</strong></td><td>Tin nhắn ngân hàng báo trừ hai lần tiền cọc thiết bị cho một lịch đặt, hoặc hai lượt build đè lên cùng một bản phát hành.</td><td>Mạng đứt <em>sau khi</em> cổng thanh toán đã trừ tiền xong; client hoặc worker thử lại mà không biết lần đầu đã thành công.</td><td>Idempotency key (khoá chạy lại an toàn) gửi tới cổng thanh toán + sổ cái <code>UNIQUE</code> trong CSDL + <code>jobId</code>/<code>deduplication</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">3.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">3.3</a>).</td></tr>
  </tbody>
</table>

<h3>2. Sự cố thật có nguồn — khi việc nền hỏng âm thầm hoặc chạy chồng</h3>
<p>Ba kiểu vỡ phía trên không phải ví dụ doạ suông trong sách. Chúng đã gây ra những sự cố nổi tiếng ngoài đời — và cả những vết xước vận hành thật trên chính VPS chạy <strong>cuongthai.com</strong>.</p>

<ul>
  <li><strong>Việc chạy nền hỏng âm thầm &amp; email báo lỗi bị chặn — sự cố CSDL GitLab.com (31/01/2017):</strong> Theo báo cáo postmortem (phân tích sau sự cố) chính thức của GitLab đăng ngày 10/02/2017 (<code>about.gitlab.com</code>), sau khi một quản trị viên xoá nhầm dữ liệu trên máy chủ CSDL chính, cả đội mở bản sao lưu ra khôi phục thì mới tá hoả phát hiện tác vụ chạy định kỳ <code>pg_dump</code> đã hỏng âm thầm từ trước do lệch phiên bản — còn những email báo lỗi do job gửi ra lại bị từ chối vì chính sách xác thực thư DMARC (Domain-based Message Authentication, Reporting, and Conformance). <strong>Bài học cốt lõi:</strong> một tác vụ nền hỏng im lặng mà không có giám sát dead-letter (hàng đợi chết), không có tín hiệu báo sống (heartbeat) và không có kênh cảnh báo độc lập còn đáng sợ hơn lỗi sập màn hình, vì ai cũng yên tâm tưởng nó đang chạy tốt cho tới ngày xảy ra thảm hoạ.</li>
  <li><strong>Mạng đứt biến cú thử lại thành trừ tiền hai lần — Stripe Engineering (2017):</strong> Trong bài viết kỹ thuật chính thức về idempotency (<code>stripe.com/blog/idempotency</code>), đội kỹ sư Stripe phân tích vì sao trong mạng phân tán, timeout (hết giờ) mang ý nghĩa hoàn toàn mơ hồ: khi client chờ quá hạn không thấy phản hồi, lệnh trừ tiền có thể đã thất bại <em>hoặc</em> đã thành công ngay trước lúc gói tin trả về bị rớt. Thử lại mù quáng sẽ trừ tiền thật lần thứ hai; cách giải quyết chuẩn là đính kèm một <strong>idempotency key (khoá lặp an toàn)</strong> cho mọi yêu cầu ghi để máy chủ trả lại đúng kết quả cũ thay vì thực thi lại.</li>
</ul>

<div class="note-ct"><strong>Sự cố thật đã xảy ra trên chính cuongthai.com (ghi đúng thực tế vận hành):</strong>
<ul>
  <li><strong>Trần cắt 524 của Cloudflare (~100–125 giây):</strong> Trên cuongthai.com (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), bất kỳ tác vụ AI chạy lâu nào giữ một HTTP request quá ~100–125 giây đều bị Cloudflare cắt ngang với lỗi <code>524</code>. Việc lâu <em>bắt buộc</em> phải tách khỏi đường request đồng bộ (đi qua stream hoặc hàng đợi việc nền).</li>
  <li><strong>Lượt chạy test/dev lọt email thật và rác lưu trữ (10/10/2026):</strong> Chạy test/dev ở máy cá nhân với khoá Cloudflare R2 thật khiến rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo THẬT ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. <strong>Cách sửa đã áp dụng:</strong> tạo "hộp cát" (sandbox) lưu trữ và email khi không phải production (chế độ test bắt buộc tự bật). Mọi worker hàng đợi bạn viết trong khoá này cũng phải có công tắc an toàn y hệt để lúc test ở máy nhà không bao giờ bắn nhầm email tới người dùng thật.</li>
  <li><strong>Tác vụ tự động chạy chồng đua nhau (03/07 &amp; 06/07/2026; 19–20/08/2026):</strong> Ngày 03/07/2026, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau làm feed trả lỗi 500 vì schema CSDL đi sau ảnh mới; ngày 06/07/2026 lại đua khi tạo lại container backend dẫn tới <code>Exited (137)</code> và container mồ côi. Tới ngày 19–20/08/2026, nhiều phiên cùng bấm phát hành app desktop làm tăng 11 số phiên bản trong 4,5 giờ và dựng chồng hai lượt cho cùng một bản vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. <strong>Bài học:</strong> tự động hoá việc nền mà thiếu khoá điều phối và chống trùng nghiệp vụ sẽ đụng nhau y hệt như cron chạy trùng trên nhiều máy (<a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Bài 4.1</a>).</li>
</ul>
</div>

<p><strong>Góc nhìn kẻ xấu — kẻ tấn công khai thác endpoint đồng bộ nặng và thiếu idempotency như thế nào:</strong></p>
<ul>
  <li><strong>Tấn công làm nghẽn bằng request chậm (Slow-request DoS — từ chối dịch vụ không cần nhiều băng thông):</strong> Nếu <code>POST /api/reports/export</code> dựng PDF nặng ngay trong route Express mà không qua hàng đợi và không bóp tần suất, kẻ xấu chẳng cần mạng botnet khổng lồ. Chỉ vài chục request xuất báo cáo gửi song song là đủ chiếm sạch bể kết nối (connection pool) PostgreSQL và làm nghẽn event loop của Node.js, khiến cả trang chủ lẫn trang đăng nhập đơ cứng với mọi người dùng khác.</li>
  <li><strong>Tấn công bắn lặp đồng thời (Replay / Race-condition abuse):</strong> Nếu endpoint trừ cọc, áp mã ưu đãi hoặc "gửi lại email xác nhận" không có khoá idempotency và không có ràng buộc <code>UNIQUE</code> trong CSDL, kẻ xấu gửi 10 request song song trong cùng một mili-giây để nhận quyền lợi nhiều lần hoặc xả bão thư tới hộp thư nạn nhân khiến tên miền gửi thư của bạn bị đánh dấu spam.</li>
  <li><strong>Cách phòng:</strong> Đặt rate limit (giới hạn tần suất) và kiểm tra dữ liệu chặt ngay tại cổng HTTP <em>trước khi</em> gọi <code>queue.add()</code>; giới hạn <code>concurrency</code> (số việc chạy song song) của worker để không bao giờ đánh sập CSDL hay SMTP phía sau; bảo vệ mọi thao tác tiền bạc hoặc thao tác chỉ-chạy-một-lần bằng idempotency key kết hợp ràng buộc <code>UNIQUE</code> ở PostgreSQL.</li>
</ul>

<h3>3. Tái hiện tận mắt trên máy bạn: 3 kịch bản vỡ của đồ án LabFlow</h3>
<p>Hình dung buổi bảo vệ đồ án SWP391 cho ứng dụng đặt phòng lab <strong>LabFlow</strong>: hai mươi bạn cùng mở web test lúc chấm, Wi-Fi hội trường chập chờn, và hội đồng thử ba tính năng quen thuộc — xuất báo cáo PDF, gửi email biên nhận đặt phòng, và thu cọc mượn thiết bị. Dưới đây là 3 script Node.js gọn nhẹ chạy thật ngay trên máy để bạn thấy tận mắt cảnh vỡ khi thiếu hàng đợi và cách BullMQ chữa dứt điểm.</p>

<p><em>Ghi chú môi trường đo:</em> mọi output trong bài được chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — số mili-giây trên máy bạn sẽ chênh nhẹ, và mỗi lần chạy đồng thời có thể khác nhau vài mili-giây. Trên Node 22 LTS, các tệp <code>.mjs</code> chạy trực tiếp bằng lệnh <code>node</code>, còn <code>node:sqlite</code> (<code>DatabaseSync</code>) dùng không cần cờ từ Node 22.13 / 23.4 (nếu bạn viết tệp <code>.ts</code> chạy thẳng, Node 22.18+ và 23.6+ hỗ trợ mặc định; bản Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>). Do bài này không bật Mailpit hay cổng thanh toán thật, bước gửi SMTP và cổng thanh toán được mô phỏng bằng hàm bất đồng bộ có log rõ ràng. Hàm <code>batRedisTam</code> chỉ dùng để tự bật một <code>redis-server</code> tạm trên máy soạn; khi bạn chép mã sang thư mục dự án riêng đã có Redis ở cổng <code>6379</code>, hãy cài <code>npm i bullmq ioredis</code>, bỏ dòng <code>batRedisTam</code> / <code>r.tat()</code> rồi đổi <code>port: r.port</code> thành <code>port: 6379</code>.</p>

<h4>Demo 1 — Proxy cắt ngang lúc xuất PDF đồng bộ ở 250ms (server vẫn đốt CPU vô ích) vs BullMQ trả 202 Accepted ngay</h4>
<p>Đọc thật kỹ mốc thời gian ở phần A: proxy cắt kết nối client ngay mốc ~250ms bằng lỗi 524, nhưng backend <em>hoàn toàn không hay biết</em> và vẫn cặm cụi dựng PDF tới mốc ~600ms rồi vứt kết quả đi. Ở phần B, BullMQ giúp API trả <code>202 Accepted</code> chỉ sau vài mili-giây còn worker chạy riêng hoàn tất tệp và lưu đường dẫn kết quả gọn gàng trong Redis.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-9-bat-dau-khi-khong-co/01-timeout-cat-ngang.mjs</span>
<span class="tok-comment">// So sánh tác vụ xuất báo cáo PDF nặng: (A) chạy thẳng trong request bị proxy cắt timeout vs (B) đẩy vào BullMQ trả 202 ngay.</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

<span class="tok-comment">// Mô phỏng tạo báo cáo PDF phòng lab mất 600ms (ngoài đời có thể mất 130 giây — vượt ngưỡng ~100-125s của Cloudflare)</span>
async function generateLabReportPdf(reportId, onStage) {
  onStage(&#96;bắt đầu tổng hợp dữ liệu cho &#36;{reportId}&#96;);
  await sleep(300);
  onStage(&#96;đang dựng tệp PDF cho &#36;{reportId} (50%)&#96;);
  await sleep(300);
  onStage(&#96;xong tệp reports/&#36;{reportId}.pdf (100%)&#96;);
  return { fileKey: &#96;reports/&#36;{reportId}.pdf&#96;, pages: 42 };
}

<span class="tok-comment">// === A) KHÔNG CÓ HÀNG ĐỢI: làm thẳng trong request với ngưỡng proxy 250ms ===</span>
console.log('=== A) KHÔNG CÓ HÀNG ĐỢI: proxy cắt sau 250ms, báo cáo mất ~600ms ===');
const tA = Date.now();
const msA = () =&gt; String(Date.now() - tA).padStart(4, ' ') + 'ms';

const backgroundWork = generateLabReportPdf('RPT-2026-11', (msg) =&gt; {
  console.log(&#96;[&#36;{msA()}] [server] &#36;{msg}&#96;);
});

try {
  await Promise.race([
    backgroundWork,
    sleep(250).then(() =&gt; {
      throw new Error('HTTP 524 Gateway Timeout (proxy đã ngắt kết nối client)');
    }),
  ]);
} catch (err) {
  console.log(&#96;[&#36;{msA()}] [client] NHẬN LỖI: &#36;{err.message}&#96;);
  console.log(&#96;[&#36;{msA()}] [client] không nhận được tệp -&gt; người dùng sốt ruột bấm F5 gọi lại!&#96;);
}
<span class="tok-comment">// Chờ để thấy server thực tế VẪN đang đốt tài nguyên cho request đã bị client ngắt</span>
await backgroundWork;
console.log(&#96;[&#36;{msA()}] [hậu quả] server chạy xong mà không còn kết nối nào để trả kết quả.&#92;n&#96;);

<span class="tok-comment">// === B) CÓ HÀNG ĐỢI BullMQ: API trả 202 ngay, worker chạy riêng ===</span>
console.log('=== B) CÓ HÀNG ĐỢI BullMQ: trả 202 Accepted ngay, worker xử lý ở nền ===');
const r = await batRedisTam(18604);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-export-09', { connection });
const events = new QueueEvents('labflow-export-09', { connection });
let worker;

try {
  await events.waitUntilReady();
  const tB = Date.now();
  const msB = () =&gt; String(Date.now() - tB).padStart(4, ' ') + 'ms';

  const enqueueStart = Date.now();
  const job = await queue.add(
    'export-monthly-pdf',
    { reportId: 'RPT-2026-11', requestedBy: 'SV-SE180123' },
    { jobId: 'export-RPT-2026-11' },
  );
  const enqueueMs = Date.now() - enqueueStart;
  console.log(&#96;[&#36;{msB()}] [API]    POST /api/reports/export -&gt; 202 Accepted (jobId=&#36;{job.id}, hết &#36;{enqueueMs}ms)&#96;);

  let markDone;
  const done = new Promise((res) =&gt; { markDone = res; });

  worker = new Worker(
    'labflow-export-09',
    async (j) =&gt; generateLabReportPdf(j.data.reportId, (msg) =&gt; {
      console.log(&#96;[&#36;{msB()}] [worker] &#36;{msg}&#96;);
    }),
    { connection, concurrency: 1 },
  );

  events.on('completed', ({ jobId, returnvalue }) =&gt; {
    console.log(&#96;[&#36;{msB()}] [event]  job=&#36;{jobId} hoàn tất -&gt; &#36;{JSON.stringify(returnvalue)}&#96;);
    markDone();
  });

  await done;
  const saved = await queue.getJob(job.id);
  console.log(&#96;[&#36;{msB()}] [client] GET /api/jobs/&#36;{job.id} -&gt; state=&#36;{await saved.getState()}, result=&#36;{JSON.stringify(saved.returnvalue)}&#96;);
  console.log(&#96;[&#36;{msB()}] [redis]  counts=&#36;{JSON.stringify(await queue.getJobCounts('waiting', 'active', 'completed', 'failed'))}&#96;);
} finally {
  await Promise.allSettled([worker?.close(), events.close(), queue.close()]);
  await r.tat();
}</code></pre>

<div class="out">=== A) KHÔNG CÓ HÀNG ĐỢI: proxy cắt sau 250ms, báo cáo mất ~600ms ===
[   0ms] [server] bắt đầu tổng hợp dữ liệu cho RPT-2026-11
[ 252ms] [client] NHẬN LỖI: HTTP 524 Gateway Timeout (proxy đã ngắt kết nối client)
[ 252ms] [client] không nhận được tệp -&gt; người dùng sốt ruột bấm F5 gọi lại!
[ 302ms] [server] đang dựng tệp PDF cho RPT-2026-11 (50%)
[ 603ms] [server] xong tệp reports/RPT-2026-11.pdf (100%)
[ 603ms] [hậu quả] server chạy xong mà không còn kết nối nào để trả kết quả.

=== B) CÓ HÀNG ĐỢI BullMQ: trả 202 Accepted ngay, worker xử lý ở nền ===
[   2ms] [API]    POST /api/reports/export -&gt; 202 Accepted (jobId=export-RPT-2026-11, hết 2ms)
[   7ms] [worker] bắt đầu tổng hợp dữ liệu cho RPT-2026-11
[ 306ms] [worker] đang dựng tệp PDF cho RPT-2026-11 (50%)
[ 608ms] [worker] xong tệp reports/RPT-2026-11.pdf (100%)
[ 610ms] [event]  job=export-RPT-2026-11 hoàn tất -&gt; {"fileKey":"reports/RPT-2026-11.pdf","pages":42}
[ 611ms] [client] GET /api/jobs/export-RPT-2026-11 -&gt; state=completed, result={"fileKey":"reports/RPT-2026-11.pdf","pages":42}
[ 611ms] [redis]  counts={"waiting":0,"active":0,"completed":1,"failed":0,"paused":0}</div>

<p>Điểm đáng sợ nhất ở phần A là dòng <code>302ms</code> và <code>603ms</code>: người dùng đã thấy màn hình <code>524 Gateway Timeout</code> từ lúc <code>252ms</code>, nhưng server Express vẫn còng lưng dựng PDF tiếp rồi bỏ đi. Người dùng bấm F5 ba lần là ba lượt dựng PDF chồng lên nhau trên cùng một VPS. Ngược lại ở phần B, API trả về trong <code>2ms</code> kèm mã <code>jobId</code> cố định, và dù người dùng có tải lại trang thì giao diện vẫn chỉ hỏi <code>GET /api/jobs/export-RPT-2026-11</code> (<a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Bài 10.1</a>).</p>

<h4>Demo 2 — Bỏ <code>await</code> / dùng mảng RAM làm mất 4/5 email khi sập tiến trình vs BullMQ cứu job treo (stalled)</h4>
<p>Gặp lỗi timeout lần đầu, rất nhiều sinh viên nghĩ ra "mẹo": bỏ chữ <code>await</code> trước hàm gửi email hoặc nhét vào một mảng JavaScript ngay trong RAM. Demo 2 cho thấy chuyện xảy ra đúng khoảnh khắc container khởi động lại lúc deploy hoặc dính hết RAM (<code>Exited (137)</code>): phần A mất vĩnh viễn 4/5 thư biên nhận. Ở phần B, <code>worker-1</code> bị tắt ngang giữa lúc đang gửi <code>BK-502</code> (mô phỏng bằng <code>worker1.close(true)</code>), nhưng <code>worker-2</code> vừa xử lý nốt <code>BK-503..BK-505</code> từ Redis, vừa phát hiện khoá của <code>mail-BK-502</code> đã hết hạn (cơ chế kiểm tra job treo — stalled check) rồi nhận lại gửi đủ 5/5 thư.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-9-bat-dau-khi-khong-co/02-mat-email-khi-sap.mjs</span>
<span class="tok-comment">// So sánh: (A) mảng RAM + bỏ await bị mất sạch email khi restart vs (B) BullMQ trên Redis sống sót khi Worker 1 sập giữa chừng.</span>
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const bookings = ['BK-501', 'BK-502', 'BK-503', 'BK-504', 'BK-505'];

<span class="tok-comment">// === A) MẢNG RAM + BỎ AWAIT (fire-and-forget) ===</span>
console.log(&#96;=== A) MẢNG TRONG RAM: nhận &#36;{bookings.length} email, tiến trình bị restart sau khi gửi 1 thư ===&#96;);
let inMemoryQueue = [...bookings];
const sentInMemory = [];
let processAlive = true;

async function runInMemoryLoop() {
  while (inMemoryQueue.length &gt; 0 &amp;&amp; processAlive) {
    const id = inMemoryQueue.shift();
    await sleep(60); <span class="tok-comment">// mô phỏng gọi SMTP</span>
    if (!processAlive) {
      console.log(&#96;[ram-app] tiến trình bị giết đúng lúc đang gửi &#36;{id} -&gt; mất luôn!&#96;);
      break;
    }
    sentInMemory.push(id);
    console.log(&#96;[ram-app] đã gửi biên nhận &#36;{id} (còn trong RAM: &#36;{inMemoryQueue.length})&#96;);
  }
}

const loopPromise = runInMemoryLoop();
await sleep(95); <span class="tok-comment">// kịp gửi xong 1 thư và đang dở thư thứ 2 thì container restart</span>
processAlive = false;
const lostCount = inMemoryQueue.length + 1; <span class="tok-comment">// phần còn nằm trong mảng + thư đang gửi dở</span>
inMemoryQueue = []; <span class="tok-comment">// RAM bị xoá trắng khi khởi động lại tiến trình</span>
await loopPromise;
console.log(&#96;[ram-app] KẾT QUẢ SAU RESTART: gửi được &#36;{sentInMemory.length}/&#36;{bookings.length} · MẤT VĨNH VIỄN: &#36;{lostCount} email!&#92;n&#96;);

<span class="tok-comment">// === B) HÀNG ĐỢI BullMQ TRÊN REDIS: Worker 1 đứt giữa chừng, Worker 2 cứu nốt ===</span>
console.log(&#96;=== B) BullMQ TRÊN REDIS: đẩy &#36;{bookings.length} email, Worker 1 đứt ngang ở job 2, Worker 2 cứu hết ===&#96;);
const r = await batRedisTam(18605);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-mail-09', { connection });
let worker1, worker2;

try {
  for (const bookingId of bookings) {
    await queue.add('send-receipt', { bookingId }, { jobId: &#96;mail-&#36;{bookingId}&#96; });
  }
  console.log(&#96;[producer] đã đẩy &#36;{bookings.length} job biên nhận vào Redis.&#96;);

  const sentByBull = [];
  let job2Started;
  const waitJob2Start = new Promise((res) =&gt; { job2Started = res; });
  let worker1Alive = true;

  worker1 = new Worker(
    'labflow-mail-09',
    async (job) =&gt; {
      if (job.data.bookingId === 'BK-502') {
        console.log(&#96;[worker-1] đang gửi &#36;{job.data.bookingId} thì MẤT ĐIỆN / BỊ GIẾT ĐỘT NGỘT!&#96;);
        job2Started();
        <span class="tok-comment">// Mô phỏng tiến trình chết hẳn: treo không bao giờ báo xong (timer không giữ event loop)</span>
        await new Promise((res) =&gt; setTimeout(res, 5000).unref());
        if (!worker1Alive) return;
      }
      await sleep(50);
      sentByBull.push(&#96;&#36;{job.data.bookingId}(w1)&#96;);
      console.log(&#96;[worker-1] đã gửi biên nhận &#36;{job.data.bookingId}&#96;);
      return { sent: true, by: 'worker-1' };
    },
    { connection, concurrency: 1, lockDuration: 450, stalledInterval: 200 },
  );

  await waitJob2Start;
  worker1Alive = false;
  await worker1.close(true); <span class="tok-comment">// force close = mô phỏng container chết đột ngột, không kịp nhả lock</span>
  console.log(&#96;[ops]      worker-1 đã tắt ngang; kiểm Redis: &#36;{JSON.stringify(await queue.getJobCounts('waiting', 'active', 'completed'))}&#96;);

  let allDone;
  const donePromise = new Promise((res) =&gt; { allDone = res; });
  let stalledCount = 0;

  worker2 = new Worker(
    'labflow-mail-09',
    async (job) =&gt; {
      await sleep(40);
      sentByBull.push(&#96;&#36;{job.data.bookingId}(w2)&#96;);
      console.log(&#96;[worker-2] đã gửi biên nhận &#36;{job.data.bookingId}&#96;);
      if (sentByBull.length === bookings.length) allDone();
      return { sent: true, by: 'worker-2' };
    },
    { connection, concurrency: 1, lockDuration: 450, stalledInterval: 200 },
  );

  worker2.on('stalled', (jobId) =&gt; {
    stalledCount++;
    console.log(&#96;[worker-2] PHÁT HIỆN job treo (stalled): &#36;{jobId} -&gt; trả về hàng chờ và chạy lại!&#96;);
  });

  await donePromise;
  await sleep(80);
  console.log(&#96;[kết quả]  BullMQ gửi đủ &#36;{sentByBull.length}/&#36;{bookings.length} email (cứu &#36;{stalledCount} job treo): &#36;{sentByBull.join(', ')}&#96;);
  console.log(&#96;[redis]    trạng thái cuối: &#36;{JSON.stringify(await queue.getJobCounts('waiting', 'active', 'completed', 'failed'))}&#96;);
} finally {
  await Promise.allSettled([worker1?.close(true), worker2?.close(), queue.close()]);
  await r.tat();
}</code></pre>

<div class="out">=== A) MẢNG TRONG RAM: nhận 5 email, tiến trình bị restart sau khi gửi 1 thư ===
[ram-app] đã gửi biên nhận BK-501 (còn trong RAM: 4)
[ram-app] tiến trình bị giết đúng lúc đang gửi BK-502 -&gt; mất luôn!
[ram-app] KẾT QUẢ SAU RESTART: gửi được 1/5 · MẤT VĨNH VIỄN: 4 email!

=== B) BullMQ TRÊN REDIS: đẩy 5 email, Worker 1 đứt ngang ở job 2, Worker 2 cứu hết ===
[producer] đã đẩy 5 job biên nhận vào Redis.
[worker-1] đã gửi biên nhận BK-501
[worker-1] đang gửi BK-502 thì MẤT ĐIỆN / BỊ GIẾT ĐỘT NGỘT!
[ops]      worker-1 đã tắt ngang; kiểm Redis: {"waiting":3,"active":1,"completed":1,"paused":0}
[worker-2] đã gửi biên nhận BK-503
[worker-2] đã gửi biên nhận BK-504
[worker-2] đã gửi biên nhận BK-505
[worker-2] PHÁT HIỆN job treo (stalled): mail-BK-502 -&gt; trả về hàng chờ và chạy lại!
[worker-2] đã gửi biên nhận BK-502
[kết quả]  BullMQ gửi đủ 5/5 email (cứu 1 job treo): BK-501(w1), BK-503(w2), BK-504(w2), BK-505(w2), BK-502(w2)
[redis]    trạng thái cuối: {"waiting":0,"active":0,"completed":5,"failed":0,"paused":0}</div>

<p>Để ý dòng <code>[ops]</code> ngay sau khi <code>worker-1</code> tắt ngang: trong Redis vẫn còn nguyên <code>waiting: 3</code> và <code>active: 1</code> (job <code>BK-502</code> bị bỏ dở). Hết hạn khoá <code>lockDuration: 450</code> ms, lượt quét của <code>worker-2</code> bắt được <code>mail-BK-502</code>, đưa nó về hàng chờ và gửi nốt — không mất một bức thư nào. Ta sẽ mổ xẻ sâu cơ chế khoá, <code>maxStalledCount</code> và tắt êm ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình chỉ cần xoá chữ <code>await</code> trước <code>sendEmail()</code> là API nhanh gấp 10 lần ngay!"</strong> Bỏ <code>await</code> (fire-and-forget — bắn rồi quên) KHÔNG hề biến tác vụ thành hệ thống việc nền — nó chỉ biến email của bạn thành mấy lời hứa (promise) trôi nổi trong RAM. Hễ container khởi động lại khi deploy, bị OOM giết hay SMTP lỗi tạm, toàn bộ email bốc hơi không dấu vết, không thử lại, không có danh sách lỗi. Tệ hơn, một lỗi không được bắt trong promise trôi nổi có thể làm sập cả tiến trình Node.js.</p></div>

<h4>Demo 3 — Mạng đứt sau khi cổng thanh toán đã trừ cọc: trừ 3 lần (150.000đ) vs BullMQ + idempotencyKey + SQLite UNIQUE</h4>
<p>Đây là lỗi tốn tiền thật nhất trong nghề backend. Sinh viên nộp cọc <code>50.000đ</code> để mượn bộ dao động ký <code>EQ-OSC-09</code> cho lịch đặt <code>BK-601</code>. Cổng thanh toán <em>đã trừ tiền xong</em>, nhưng đúng lúc trả kết quả về thì mạng đứt (<code>ECONNRESET</code>). Ở phần A, thử lại mù quáng khiến cổng thanh toán trừ tới 3 lần (<code>150.000đ</code>). Ở phần B, BullMQ tự động thử lại kèm <code>idempotencyKey</code> cố định (<code>dep-BK-601</code>) và lưu biên lai vào bảng sổ cái <code>node:sqlite</code> có ràng buộc <code>UNIQUE</code> — nhờ vậy cổng thanh toán chỉ trừ đúng <strong>1 lần (<code>50.000đ</code>)</strong> và trả lại đúng mã giao dịch <code>TX-001</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-9-bat-dau-khi-khong-co/03-tru-tien-hai-lan.mjs</span>
<span class="tok-comment">// Tái hiện: mạng rớt sau khi cổng thanh toán đã trừ cọc thiết bị 50.000đ -&gt; (A) trừ trùng 3 lần vs (B) BullMQ + idempotencyKey + SQLite UNIQUE.</span>
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

<span class="tok-comment">// Mô phỏng cổng thanh toán (PSP) có 2 chế độ: bỏ qua khoá vs tôn trọng idempotencyKey (như Stripe)</span>
function createMockGateway() {
  const charges = [];
  const byKey = new Map();
  let callCount = 0;

  return {
    charges,
    async charge({ bookingId, amount, idempotencyKey }) {
      callCount++;
      let tx;
      if (idempotencyKey &amp;&amp; byKey.has(idempotencyKey)) {
        tx = byKey.get(idempotencyKey); <span class="tok-comment">// trả lại đúng giao dịch cũ, KHÔNG trừ thêm tiền</span>
      } else {
        tx = { txId: &#96;TX-&#36;{String(charges.length + 1).padStart(3, '0')}&#96;, bookingId, amount };
        charges.push(tx);
        if (idempotencyKey) byKey.set(idempotencyKey, tx);
      }
      <span class="tok-comment">// 2 lần gọi đầu: cổng ĐÃ TRỪ TIỀN xong nhưng mạng đứt đúng lúc gửi phản hồi về backend!</span>
      if (callCount &lt;= 2) {
        throw new Error('ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong');
      }
      return tx;
    },
  };
}

<span class="tok-comment">// === A) THỬ LẠI KHÔNG CÓ IDEMPOTENCY ===</span>
console.log('=== A) KHÔNG CÓ IDEMPOTENCY: cọc bộ dao động ký EQ-OSC-09 (50.000đ), mạng đứt 2 lần ===');
const unsafePsp = createMockGateway();
for (let attempt = 1; attempt &lt;= 3; attempt++) {
  try {
    const tx = await unsafePsp.charge({ bookingId: 'BK-601', amount: 50000 });
    console.log(&#96;[unsafe] lần &#36;{attempt}: nhận phản hồi OK (&#36;{tx.txId})&#96;);
    break;
  } catch (err) {
    console.log(&#96;[unsafe] lần &#36;{attempt}: gặp lỗi "&#36;{err.message}" -&gt; thử lại!&#96;);
  }
}
const unsafeTotal = unsafePsp.charges.reduce((s, c) =&gt; s + c.amount, 0);
console.log(&#96;[unsafe] HẬU QUẢ: cổng thanh toán đã trừ &#36;{unsafePsp.charges.length} lần = &#36;{unsafeTotal}đ (đáng lẽ chỉ 50000đ)!&#92;n&#96;);

<span class="tok-comment">// === B) BullMQ RETRY + IDEMPOTENCY KEY + SỔ CÁI SQLite UNIQUE ===</span>
console.log('=== B) CÓ HÀNG ĐỢI BullMQ + idempotencyKey + RÀNG BUỘC UNIQUE (node:sqlite) ===');
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE deposit_ledger (
    idempotency_key TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL,
    psp_tx_id TEXT NOT NULL
  );
&#96;);

const safePsp = createMockGateway();
const r = await batRedisTam(18606);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-deposit-09', { connection });
let worker;

try {
  let done;
  const finished = new Promise((res) =&gt; { done = res; });

  worker = new Worker(
    'labflow-deposit-09',
    async (job) =&gt; {
      const { bookingId, amount, idempotencyKey } = job.data;
      const attempt = job.attemptsMade + 1;
      const existing = db.prepare('SELECT psp_tx_id FROM deposit_ledger WHERE idempotency_key = ?').get(idempotencyKey);
      if (existing) {
        console.log(&#96;[safe]   lần &#36;{attempt}: đã có biên lai &#36;{existing.psp_tx_id} trong CSDL -&gt; bỏ qua.&#96;);
        return { skipped: true, txId: existing.psp_tx_id };
      }
      try {
        const tx = await safePsp.charge({ bookingId, amount, idempotencyKey });
        db.prepare('INSERT OR IGNORE INTO deposit_ledger (idempotency_key, booking_id, amount, psp_tx_id) VALUES (?, ?, ?, ?)')
          .run(idempotencyKey, bookingId, amount, tx.txId);
        console.log(&#96;[safe]   lần &#36;{attempt}: nhận lại đúng giao dịch &#36;{tx.txId} và ghi sổ cái CSDL.&#96;);
        return tx;
      } catch (err) {
        console.log(&#96;[safe]   lần &#36;{attempt}: &#36;{err.message} -&gt; BullMQ hẹn thử lại.&#96;);
        throw err;
      }
    },
    { connection },
  );

  worker.on('completed', () =&gt; done());
  worker.on('failed', (job) =&gt; {
    if (job &amp;&amp; job.attemptsMade &gt;= (job.opts.attempts ?? 1)) done();
  });

  await queue.add(
    'charge-deposit',
    { bookingId: 'BK-601', amount: 50000, idempotencyKey: 'dep-BK-601' },
    { attempts: 4, backoff: { type: 'fixed', delay: 100 }, jobId: 'dep-BK-601' },
  );

  await finished;
  const safeTotal = safePsp.charges.reduce((s, c) =&gt; s + c.amount, 0);
  const rows = db.prepare('SELECT * FROM deposit_ledger').all();
  console.log(&#96;[safe]   KẾT QUẢ: cổng thanh toán trừ đúng &#36;{safePsp.charges.length} lần = &#36;{safeTotal}đ.&#96;);
  console.log(&#96;[sqlite] sổ cái deposit_ledger (&#36;{rows.length} dòng): &#36;{JSON.stringify(rows)}&#96;);
} finally {
  await Promise.allSettled([worker?.close(), queue.close()]);
  db.close();
  await r.tat();
}</code></pre>

<div class="out">=== A) KHÔNG CÓ IDEMPOTENCY: cọc bộ dao động ký EQ-OSC-09 (50.000đ), mạng đứt 2 lần ===
[unsafe] lần 1: gặp lỗi "ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong" -&gt; thử lại!
[unsafe] lần 2: gặp lỗi "ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong" -&gt; thử lại!
[unsafe] lần 3: nhận phản hồi OK (TX-003)
[unsafe] HẬU QUẢ: cổng thanh toán đã trừ 3 lần = 150000đ (đáng lẽ chỉ 50000đ)!

=== B) CÓ HÀNG ĐỢI BullMQ + idempotencyKey + RÀNG BUỘC UNIQUE (node:sqlite) ===
[safe]   lần 1: ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong -&gt; BullMQ hẹn thử lại.
[safe]   lần 2: ECONNRESET: mạng đứt sau khi cổng thanh toán đã xử lý xong -&gt; BullMQ hẹn thử lại.
[safe]   lần 3: nhận lại đúng giao dịch TX-001 và ghi sổ cái CSDL.
[safe]   KẾT QUẢ: cổng thanh toán trừ đúng 1 lần = 50000đ.
[sqlite] sổ cái deposit_ledger (1 dòng): [{"idempotency_key":"dep-BK-601","booking_id":"BK-601","amount":50000,"psp_tx_id":"TX-001"}]</div>

<p>Hãy tách rạch ròi <strong>hai khoảng hở khác nhau</strong> mà hai lớp bảo vệ ở phần B đang chắn. Khoá <code>idempotencyKey</code> gửi sang cổng thanh toán bảo vệ <em>khoảng hở mạng bên ngoài</em>: khi cổng đã trừ tiền xong nhưng rớt mạng (<code>ECONNRESET</code>) <strong>trước lúc</strong> worker kịp chạy tới câu <code>INSERT</code> vào CSDL (đó là lý do khi bạn gỡ <code>idempotencyKey</code> ở bài tập mục 3, bảng <code>UNIQUE</code> vẫn còn đó mà cổng vẫn trừ <code>150000đ</code>). Còn bảng sổ cái <code>deposit_ledger</code> với ràng buộc <code>UNIQUE</code> nội bộ bảo vệ <em>khoảng hở sau khi đã ghi CSDL hoặc khi có job trùng gửi tới sau</em>: nếu worker sập ngay sau lúc ghi biên lai mà chưa kịp báo hoàn tất cho Redis (job stalled chạy lại), hoặc một job trùng xuất hiện sau khi Redis đã dọn <code>jobId</code> cũ, lớp kiểm tra <code>SELECT</code> và ràng buộc <code>UNIQUE</code> sẽ chặn gọi lại cổng thanh toán lẫn chặn cập nhật trùng nghiệp vụ nội bộ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Bị timeout nghĩa là thanh toán hỏng rồi, cứ tự thử lại hoặc bảo khách bấm thanh toán lại."</strong> Trong lập trình mạng, timeout <strong>KHÔNG</strong> có nghĩa là "đã thất bại" — nó chỉ có nghĩa là <strong>"không biết kết quả"</strong>. Cổng thanh toán hoàn toàn có thể đã trừ tiền xong ngay trước lúc gói tin trả về bị rớt. Thử lại khi không có idempotency key chính là thứ đẻ ra lỗi trừ tiền hai lần. Xem thêm phía hợp đồng HTTP ở <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design — Bài 5.1</a> và phía worker ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Chương 3</a>.</p></div>

<h4>Ghép cả ba lớp phòng thủ vào một route Express + Prisma thật</h4>
<p>Trong đồ án SWP391 hoặc backend công ty, bạn kết hợp cả ba lớp cùng lúc để chặn gọn timeout, mất việc lẫn trừ tiền trùng:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ route Express + Prisma + Transactional Outbox + BullMQ Relay (chặn cả 3 kiểu hỏng cùng lúc)</span>
app.post('/api/bookings/:id/deposit', async (req, res) =&gt; {
  const bookingId = req.params.id;
  const idempotencyKey = &#96;dep-&#36;{bookingId}&#96;;

  <span class="tok-comment">// 1. Transaction CSDL nhanh: chặn ghi đè PAID về PENDING, rồi ghi dòng outbox PENDING (Chương 6)</span>
  const state = await prisma.&#36;transaction(async (tx) =&gt; {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      select: { depositStatus: true },
    });
    if (!booking) return 'NOT_FOUND' as const;
    if (booking.depositStatus === 'PAID') return 'PAID' as const;

    const updated = await tx.booking.updateMany({
      where: { id: bookingId, depositStatus: { not: 'PAID' } },
      data: { depositStatus: 'PENDING' },
    });
    if (updated.count === 0) return 'PAID' as const;

    await tx.outboxEvent.upsert({
      where: { idempotencyKey },
      create: {
        idempotencyKey,
        type: 'CHARGE_DEPOSIT',
        status: 'PENDING',
        payload: { bookingId, amount: 50000 },
      },
      update: {},
    });
    return 'PENDING' as const;
  });

  if (state === 'NOT_FOUND') return res.status(404).json({ error: 'Booking not found' });
  if (state === 'PAID') return res.status(200).json({ bookingId, depositStatus: 'PAID' });

  <span class="tok-comment">// Trả 202 ngay mà không chờ Redis — dù Redis đang chập chờn thì dòng outbox đã được commit an toàn</span>
  return res.status(202).json({ bookingId, depositStatus: 'PENDING', statusUrl: &#96;/api/jobs/&#36;{idempotencyKey}&#96; });
});

<span class="tok-comment">// 2. Outbox Relay chạy riêng ở nền (Chương 6): đẩy dòng PENDING sang BullMQ rồi đánh dấu SENT</span>
async function relayPendingDeposits() {
  const events = await prisma.outboxEvent.findMany({ where: { status: 'PENDING' }, take: 50 });
  for (const ev of events) {
    const { bookingId, amount } = ev.payload as { bookingId: string; amount: number };
    await depositQueue.add(
      'charge-deposit',
      { bookingId, amount, idempotencyKey: ev.idempotencyKey },
      { jobId: ev.idempotencyKey, attempts: 5, backoff: { type: 'exponential', delay: 2000 } },
    );
    await prisma.outboxEvent.update({ where: { id: ev.id }, data: { status: 'SENT' } });
  }
}</code></pre>
<p><em>(Đoạn này không chạy riêng trong bài — cần ứng dụng Express + Prisma + PostgreSQL đầy đủ; toàn bộ hành vi hàng đợi, cứu job treo và sổ cái <code>UNIQUE</code> trên SQLite tương đương đã chạy thật ở 3 demo phía trên.)</em></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cổng HTTP</span><span class="lz-v">Kiểm dữ liệu, đặt rate limit, ghi nhanh vào PostgreSQL rồi trả <code>201</code>/<code>202</code> trong vài mili-giây để Cloudflare/nginx không bao giờ dính timeout.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Hàng đợi bền</span><span class="lz-v">Bảng Outbox trên PostgreSQL + BullMQ trên Redis (<code>maxmemory-policy noeviction</code>) bảo đảm việc sống sót qua deploy, sập container và sóng tải.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Worker chịu lỗi</span><span class="lz-v">Tiến trình Node.js riêng có giới hạn <code>concurrency</code>, exponential backoff, cơ chế cứu job treo (stalled lock) và cảnh báo dead-letter.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Lá chắn idempotency</span><span class="lz-v">Khoá <code>idempotencyKey</code> cố định gửi sang API bên thứ ba + ràng buộc <code>UNIQUE</code> trên PostgreSQL để giao ít nhất một lần hoạt động an toàn như đúng một lần.</span></div>
</div>

<h3>4. Tình huống đồ án SWP391: 4 dấu hiệu nhận ra tính năng BẮT BUỘC phải ra hàng đợi</h3>
<p>Khi làm đồ án SWP391, WDP301 hay nhận task thực tập OJT, đừng đoán mò xem API nào cần hàng đợi. Cứ đưa từng endpoint đi qua cây kiểm 4 bước sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Màn hình có cần kết quả NGAY lập tức?</span><span class="lz-d">Nếu người dùng không thể đi tiếp bước sau khi thiếu kết quả (kiểm mật khẩu đăng nhập, kiểm phòng còn trống), hãy giữ <strong>đồng bộ</strong> trong HTTP request.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Chậm (&gt; ~200–300ms) hoặc gọi ra ngoài?</span><span class="lz-d">Gửi email, gọi API AI/thanh toán/giao vận, nén ảnh/video, xuất PDF/Excel đều nên đẩy sang <strong>hàng đợi</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Cần hẹn giờ tương lai hay chạy định kỳ?</span><span class="lz-d">Nhắc lịch trước 24 giờ, tự huỷ đơn chưa thanh toán sau 15 phút, hay tổng hợp báo cáo đêm đều thuộc về <strong>delayed job hoặc job scheduler</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Sập máy giữa chừng có được phép mất không?</span><span class="lz-d">Nếu mất việc lúc container khởi động lại làm hỏng cam kết nghiệp vụ, tuyệt đối không bỏ <code>await</code> — phải dùng hàng đợi bền (và outbox nếu CSDL + hàng đợi không được lệch nhau).</span></div>
</div>

<p><strong>Nếu cứ đưa bừa mọi thứ vào hàng đợi thì sao?</strong> Đưa một câu truy vấn kiểm tra đăng nhập mất 2ms vào BullMQ sẽ tốn thêm vòng gọi Redis, đánh thức worker và bắt frontend phải gọi lại hỏi trạng thái — làm app <em>chậm hơn</em> và khó gỡ lỗi hơn mà không tăng thêm độ tin cậy nào. Hàng đợi là dao mổ dùng đúng chỗ, không phải luật áp cho mọi route.</p>

<h3>5. Lộ trình học cả 10 chương và nhịp học hằng tuần không bị ngộp</h3>
<p>Mười chương kèm lab và trắc nghiệm nghe có vẻ dài, nhưng khi chia thành 4 chặng rõ ràng thì mỗi tuần bạn chỉ cần gặm gọn một cụm kỹ năng. Cuối mỗi chương đều có một bài <strong>🧪 Lab chương + 🛠 Mốc dự án</strong> để lắp thêm đúng một mảnh ghép chạy thật vào kho mã <strong>LabFlow Notify</strong> (hoặc đề tài bạn đã chọn ở Bài 0.8):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Chặng 1</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 1 — Nền móng &amp; BullMQ căn bản (Mục 0 &amp; Chương 1)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1 Mô hình</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2 Cài đặt</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">1.1 Vòng đời job</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">1.2 Worker concurrency</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3 Dữ liệu &amp; kết quả</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">1.4 Trễ &amp; tuỳ chọn</a>. Đầu ra: tách riêng API và worker chạy trên máy, tự soi khoá bằng <code>redis-cli</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Chặng 2</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 2–3 — Sống sót qua lỗi thật (Chương 2 &amp; Chương 3)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1 Thử lại &amp; backoff</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2 Thông điệp độc &amp; DLQ</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3 Job treo</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">2.4 Timeout</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">3.1–3.4 Idempotency &amp; chống trùng</a>. Đầu ra: worker tự cứu khi sập và không bao giờ trừ tiền hay gửi thư hai lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Chặng 3</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 4–5 — Luồng thực chiến &amp; toàn vẹn dữ liệu (Chương 4, 5 &amp; 6)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">4.1–4.4 Cron nhiều máy &amp; nhắc lịch</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">5.1–5.4 Luồng cha–con, rate limit &amp; gom lô</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1–6.4 Ghi hai nơi, Outbox &amp; Saga</a>. Đầu ra: nhắc lịch 24h biết huỷ khi đổi giờ + bảng outbox giao dịch trên PostgreSQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Chặng 4</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 6 — So sánh broker, vận hành &amp; Dự án cuối khoá (Chương 7–10)</div><div class="lz-nsub"><a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">7.1–7.4 RabbitMQ, SQS, Kafka</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">8.1–8.4 Giám sát, Docker Compose &amp; deploy không mất job</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">9.1–9.4 Test, trace &amp; sự cố</a> → <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">10.1–10.4 Diễn tập dự án cuối khoá</a>. Đầu ra: dự án GitHub trọn vẹn sẵn sàng kể khi phỏng vấn OJT.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Nhịp trong tuần (5–6 giờ/tuần)</th><th>Làm đúng việc gì</th><th>Đầu ra cầm tay sau buổi học</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Thứ 2 – Thứ 3 (1,5 giờ)</strong></td><td>Đọc 2 bài dạy + chạy thật từng script demo trong thư mục <code>chay/</code> trên máy.</td><td>Thấy output thật trên terminal + tự soi khoá <code>bull:*</code> bằng <code>redis-cli</code>.</td></tr>
    <tr><td><strong>Thứ 4 – Thứ 5 (1,5 giờ)</strong></td><td>Cố tình sửa 1 tham số để làm demo vỡ (hạ <code>attempts</code>, tắt ngang worker, bỏ <code>idempotencyKey</code>) rồi làm bài tập 🧪 cuối bài.</td><td>Tự tay gây lỗi và tự sửa được lỗi thay vì chỉ đọc lướt.</td></tr>
    <tr><td><strong>Thứ 6 – Thứ 7 (2 giờ)</strong></td><td>Làm trọn bài <strong>🧪 Lab chương + 🛠 Mốc dự án</strong> và làm bài kiểm tra 8 câu.</td><td>Một commit sạch trên kho Git <strong>LabFlow Notify</strong> + qua quiz.</td></tr>
    <tr><td><strong>Chủ nhật (30 phút)</strong></td><td>Viết 5 gạch đầu dòng vào sổ tay phỏng vấn giải thích lại lỗi của chương bằng lời của chính mình.</td><td>Câu chuyện thực chiến sẵn sàng trả lời khi phỏng vấn OJT / Junior.</td></tr>
  </tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Khớp ngân sách timeout qua từng tầng:</strong> Các đội luôn vẽ rõ giới hạn chờ từ ngoài vào trong (Cloudflare/nginx &gt; route Express &gt; lời gọi dịch vụ con/CSDL) và đặt luật cứng: không một HTTP route đồng bộ nào được ôm việc có thể kéo dài quá vài giây.</li>
  <li><strong>Bắt buộc có công tắc "hộp cát" cho dev/test:</strong> Đúng bài học ngày 10/10/2026 của cuongthai.com, khi khởi động worker ở môi trường không phải production, mã tự động bẻ mọi email sang Mailpit/sandbox và mọi tệp sang bucket dev riêng — triệt tiêu khả năng gửi nhầm thư thật ra ngoài.</li>
  <li><strong>Sổ cái idempotency xuyên suốt:</strong> Mọi job đụng tới tiền bạc, hoàn tiền hay webhook một lần đều mang khoá nghiệp vụ cố định (như <code>dep-BK-601</code>), truyền thẳng khoá đó sang cổng thanh toán, và lưu biên lai vào bảng PostgreSQL có chỉ mục <code>UNIQUE</code>.</li>
  <li><strong>Giám sát cả sự im lặng (dead man's switch — công tắc người chết):</strong> Rút từ sự cố GitLab 2017, các job sao lưu hay dọn dẹp hằng đêm phải gửi tín hiệu báo <em>thành công</em> sau khi kiểm tra xong; quá giờ mà không thấy tín hiệu thì hệ thống ngoài bắn cảnh báo qua một kênh độc lập (không dùng chung máy chủ mail đang hỏng).</li>
  <li><strong>Diễn tập deploy và giết worker trước khi ra mắt:</strong> Trước khi lên production bằng Docker Compose, kỹ sư luôn thử tắt ngang worker giữa lúc đang chạy job và gửi <code>SIGTERM</code> để chắc chắn job hoàn tất êm hoặc được cơ chế stalled cứu sạch (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy lên VPS — Bài 13.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập OJT / Fresher] "Một route Express chạy mất 150 giây phía sau Cloudflare. Người dùng thấy gì trên màn hình, và hàm Node.js phía sau có tự dừng lại không?"</strong><br />
  <em>Câu trả lời mẫu:</em> Cloudflare sẽ ngắt kết nối sau khoảng ~100–125 giây và trả lỗi HTTP <code>524</code> về trình duyệt. Tuy nhiên, hàm xử lý Express <strong>không</strong> tự dừng trừ khi bạn chủ động lắng nghe sự kiện đóng kết nối hoặc truyền <code>AbortSignal</code>; nó vẫn tiếp tục đốt CPU và giữ kết nối CSDL cho tới khi xong rồi vứt kết quả đi. Tệ hơn, người dùng bấm F5 tạo thêm lượt chạy thứ hai chồng lên. Cách sửa chuẩn là tách việc nặng sang hàng đợi và trả <code>202 Accepted</code> ngay.<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không nâng timeout của nginx lên 5 phút cho khỏi lỗi?" → Vì proxy phía trước như Cloudflare vẫn giữ trần timeout riêng, giữ socket mở lâu sẽ làm cạn tài nguyên khi đông khách, và điện thoại đổi mạng Wi-Fi/4G vẫn sẽ rớt kết nối giữa chừng.<br />
  <em>Lỗi trả lời hay gặp:</em> Tưởng rằng hễ trình duyệt nhận lỗi timeout là code phía backend cũng tự dừng ngay lập tức.</li>

  <li><strong>[Fresher / Junior 1 năm] "Vì sao gọi <code>sendEmail(user).catch(console.error)</code> mà bỏ chữ <code>await</code> lại nguy hiểm dù API trả lời cực nhanh?"</strong><br />
  <em>Câu trả lời mẫu:</em> Đó là kiểu bắn-rồi-quên (fire-and-forget) trong bộ nhớ RAM. Hễ container khởi động lại lúc deploy hoặc bị hệ điều hành giết do hết RAM (<code>Exited (137)</code>), mọi email đang gửi dở bốc hơi vĩnh viễn mà không có dấu vết. Nó cũng không có thử lại lùi dần khi SMTP chập chờn và không có phanh giới hạn số kết nối đồng thời lúc đông người.<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Thế lưu danh sách email lỗi ra tệp JSON trên ổ cứng container thì sao?" → Đĩa trong container bị mất khi tạo lại hoặc tách biệt giữa các bản sao container, không chia sẻ được giữa nhiều máy và vẫn thiếu khoá nguyên tử cùng lịch thử lại.<br />
  <em>Lỗi trả lời hay gặp:</em> Đánh đồng "không chặn luồng trong JavaScript" với "hệ thống việc nền bền vững".</li>

  <li><strong>[Junior 1–2 năm] "Client gọi API nộp cọc, chờ 10 giây bị timeout nên tự gửi lại đúng request đó. Chuyện gì có thể xảy ra và bạn thiết kế thế nào để không bao giờ trừ tiền hai lần?"</strong><br />
  <em>Câu trả lời mẫu:</em> Timeout chỉ có nghĩa là <em>không biết kết quả</em> — cổng thanh toán có thể đã trừ tiền xong ngay trước khi gói tin phản hồi bị mất. Nếu không bảo vệ, lần thử lại sẽ trừ tiền lần hai. Cách thiết kế chuẩn: gắn <code>Idempotency-Key</code> theo ý định nghiệp vụ của booking, lưu sổ cái có ràng buộc <code>UNIQUE</code> trong PostgreSQL, đẩy job kèm <code>jobId</code> cố định, và truyền nguyên khoá idempotency đó sang cổng thanh toán để lần gọi lại nhận đúng mã giao dịch cũ.<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Đã có <code>jobId</code> của BullMQ chặn trùng rồi thì cần gì ràng buộc <code>UNIQUE</code> trong CSDL và khoá ở cổng thanh toán nữa?" → Vì <code>jobId</code> chỉ chặn khi job cũ còn nằm trong Redis (hễ <code>removeOnComplete</code> dọn đi là thêm lại được), và nó không ngăn được cùng một job chạy lần hai nếu worker sập đúng khoảnh khắc sau khi đã gọi cổng thanh toán xong.<br />
  <em>Lỗi trả lời hay gặp:</em> Chỉ tắt nút bấm trên giao diện frontend (disable button) hoặc chỉ trông cậy vào <code>jobId</code> của Redis.</li>

  <li><strong>[Mid / Senior 3+ năm] "Hệ thống có cron sao lưu CSDL hằng đêm và gửi email báo lỗi nếu hỏng. Làm sao tránh sự cố kiểu GitLab 2017 — nơi cả sao lưu lẫn email cảnh báo đều hỏng âm thầm?"</strong><br />
  <em>Câu trả lời mẫu:</em> Không bao giờ chỉ dựa vào cảnh báo "chỉ kêu khi bắt được lỗi" trên một đường duy nhất. Hãy dùng cơ chế <strong>công tắc người chết (dead man's switch)</strong>: job sao lưu phải bắn tín hiệu báo sống (heartbeat) sau khi kiểm chứng bản sao lưu hợp lệ, còn một hệ thống giám sát ngoài sẽ báo động qua kênh độc lập nếu quá giờ mà không thấy tín hiệu. Kết hợp thêm cảnh báo số job trong dead-letter và diễn tập khôi phục định kỳ.<br />
  <em>Câu hỏi đào sâu "vì sao":</em> "Tại sao kênh cảnh báo phải độc lập?" → Vì nếu khoá SMTP hết hạn hoặc DMARC sai cấu hình, chính kênh gửi cảnh báo cũng bị tắc giống hệt sự cố GitLab 2017.<br />
  <em>Lỗi trả lời hay gặp:</em> Chỉ trả lời "bọc thêm <code>try/catch</code> và <code>console.error</code>" mà quên mất tình huống job không chạy hoặc kênh báo lỗi cũng hỏng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy <code>node chay/job-0-9-bat-dau-khi-khong-co/01-timeout-cat-ngang.mjs</code> (hoặc chép sang thư mục riêng với Redis ở cổng <code>6379</code>). Thử đổi ngưỡng cắt proxy ở phần A từ <code>250</code> lên <code>700</code> rồi chạy lại để thấy phần A đi qua được; sau đó tăng thời gian dựng PDF từ <code>300</code>+<code>300</code> lên <code>500</code>+<code>500</code> để thấy phần A lại gãy 524 trong khi phần B vẫn trả <code>202 Accepted</code> trong vài mili-giây.</li>
  <li>Chạy <code>node chay/job-0-9-bat-dau-khi-khong-co/02-mat-email-khi-sap.mjs</code>. Quan sát dòng <code>[ops]</code> báo <code>active: 1</code> ngay lúc <code>worker-1</code> tắt ngang, rồi <code>worker-2</code> cứu lại <code>mail-BK-502</code>. Thử thêm hai mã <code>BK-506</code>, <code>BK-507</code> vào mảng <code>bookings</code> rồi chạy lại để xác nhận phần A mất tới 6/7 thư còn phần B gửi đủ 7/7.</li>
  <li>Chạy <code>node chay/job-0-9-bat-dau-khi-khong-co/03-tru-tien-hai-lan.mjs</code>. Thử xoá tạm tham số <code>idempotencyKey</code> trong lệnh gọi <code>safePsp.charge(...)</code> ở phần B rồi chạy lại — chứng kiến tận mắt chính cơ chế retry của BullMQ tự tay trừ <code>150000đ</code> dù bảng <code>UNIQUE</code> nội bộ vẫn còn (vì lỗi <code>ECONNRESET</code> xảy ra trước câu <code>INSERT</code>, cho thấy bạn cần cả <code>idempotencyKey</code> phía cổng thanh toán cho khoảng hở mạng lẫn sổ cái <code>UNIQUE</code> cho khoảng hở sau khi ghi CSDL). Sau đó khôi phục lại <code>idempotencyKey</code> để số tiền quay về đúng <code>50000đ</code>.</li>
  <li>Mở tệp README của đồ án SWP391 hoặc dự án bạn đã chọn ở Bài 0.8, phân loại 6 endpoint của dự án vào hai cột: <strong>Giữ đồng bộ</strong> (vd đăng nhập, kiểm khung giờ) và <strong>Chuyển sang hàng đợi</strong> (vd xuất PDF, gửi biên nhận, thu cọc, nhắc lịch 24h), ghi rõ mỗi endpoint hàng đợi tránh được kiểu hỏng nào.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba script chạy thoát sạch với mã <code>0</code>, bạn đã tự tái hiện được lỗi trừ <code>150000đ</code> khi gỡ <code>idempotencyKey</code> trong <code>03-tru-tien-hai-lan.mjs</code> rồi sửa lại về đúng <code>50000đ</code>, và tệp README dự án đã có đủ 6 endpoint phân loại kèm lịch học hằng tuần của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Timeout / HTTP 524 (hết giờ chờ)</span><span class="v">Proxy hoặc client tự cắt kết nối khi request chờ quá lâu (vd Cloudflare ~100–125 giây), dù backend phía sau có thể vẫn đang chạy tiếp.</span></div>
  <div class="kv"><span class="k">Fire-and-forget (bắn rồi quên)</span><span class="v">Gọi hàm bất đồng bộ mà bỏ <code>await</code> và không lưu vào hàng đợi bền — nhanh lúc bình thường nhưng mất trắng việc khi sập hoặc restart.</span></div>
  <div class="kv"><span class="k">HTTP 202 Accepted (đã nhận xử lý sau)</span><span class="v">Mã phản hồi HTTP báo cho client biết yêu cầu đã được tiếp nhận và xếp vào hàng đợi chạy nền, chưa hoàn tất ngay lúc trả lời.</span></div>
  <div class="kv"><span class="k">Stalled job recovery (cứu job bị treo)</span><span class="v">Cơ chế quét khoá hết hạn của BullMQ giúp phát hiện job bị worker chết bỏ dở và đưa nó về hàng chờ để worker khác làm nốt.</span></div>
  <div class="kv"><span class="k">Idempotency key (khoá chạy lại an toàn)</span><span class="v">Mã định danh duy nhất gắn với một ý định nghiệp vụ để mọi lần thử lại nhận về đúng kết quả cũ thay vì trừ tiền hay gửi thư lần hai.</span></div>
  <div class="kv"><span class="k">Silent failure (hỏng âm thầm)</span><span class="v">Tác vụ nền hoặc cron ngừng hoạt động mà không ai nhận được cảnh báo, chỉ lộ ra khi đã xảy ra sự cố nghiêm trọng.</span></div>
  <div class="kv"><span class="k">Dead man's switch (công tắc người chết)</span><span class="v">Kiểu giám sát ngược: job phải gửi tín hiệu báo thành công đúng hẹn; nếu im lặng quá giờ thì hệ thống ngoài phát cảnh báo ngay.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nhét việc chậm hoặc gọi dịch vụ ngoài vào HTTP request tạo ra chuỗi đổ domino: proxy cắt timeout (như Cloudflare 524), server đốt CPU vô ích sau khi client đã ngắt, và người dùng bấm F5 gọi chồng thêm lượt mới.</li>
  <li>Mẹo bỏ <code>await</code> hay dùng mảng RAM làm bốc hơi vĩnh viễn email đang chờ mỗi lần deploy/restart, trong khi BullMQ trên Redis lưu bền và tự cứu cả job bị bỏ dở khi worker chết giữa chừng.</li>
  <li>Timeout trong lập trình mạng có nghĩa là <strong>không biết</strong> chứ không phải "thất bại" — thử lại mà thiếu idempotency key và ràng buộc <code>UNIQUE</code> sẽ biến một lần rớt mạng thành trừ tiền hai lần.</li>
  <li>Các sự cố thật (GitLab 2017 hỏng sao lưu âm thầm + DMARC chặn thư, bài học idempotency của Stripe, và các sự cố 524 / rò email hộp cát / deploy chồng của cuongthai.com) chứng minh độ bền, hộp cát và giám sát là thứ bắt buộc ngay từ đầu.</li>
  <li>Bám nhịp 4 chặng, 5–6 giờ/tuần và ghép từng bài Lab + Mốc dự án vào kho <strong>LabFlow Notify</strong> để học tới đâu có sản phẩm và câu chuyện phỏng vấn tới đó.</li>
</ul>

<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy sao lưu pg_dump hỏng âm thầm và email báo lỗi bị chặn bởi DMARC gây hậu quả nặng nề ra sao.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API an toàn với Idempotency (2017)</span><span class="lc-sub">Bài blog kỹ thuật chính thức giải thích vì sao timeout không đồng nghĩa thất bại và cách idempotency key chặn trừ tiền hai lần.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tài liệu gốc về Worker, lockDuration, stalled check, retry backoff và cấu hình Redis noeviction.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Tài liệu chuẩn về mẫu hộp thư đi trong giao dịch CSDL giúp không mất sự kiện giữa PostgreSQL và hàng đợi.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tham khảo chính thức về persistence (RDB/AOF) và chính sách bộ nhớ bảo vệ hàng đợi không bị đẩy khoá.</span></span>
</a>
<p class="note-ct"><strong>Bài tiếp theo:</strong> <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Bài 0.1 — Producer, hàng đợi, consumer: mô hình</a> — chuẩn hoá ba lợi ích cốt lõi (tách thời gian, đệm tải, đảm bảo giao hàng) trước khi tự tay cài đặt Redis và BullMQ ở Bài 0.2.</p>
</div>
`,
    },
    {
      title: "0.1 — Producer, queue, consumer: the model|||0.1 — Producer, hàng đợi, consumer: mô hình",
      slug: "job-0-1-mo-hinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải phẫu mô hình kiến trúc Producer–Queue–Consumer tổng quát qua ba trụ cột: tách thời gian, đệm tải và đảm bảo giao hàng — kèm 3 demo chạy thật trên BullMQ 5 + Redis + SQLite cho LabFlow Notify.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Core mental model</span>
<h2>The Producer–Queue–Consumer model: temporal decoupling, load leveling, and delivery guarantees</h2>
<p class="lead">Before you tune BullMQ options or deploy workers in Docker, you need one rock-solid architectural picture in your head: how a <strong>Producer</strong>, a <strong>Queue</strong>, and a <strong>Consumer</strong> divide responsibility. This lesson unpacks the three pillars that make the model work in production — temporal decoupling, load leveling, and delivery guarantees — and lets you verify every single pillar live with BullMQ 5, Redis, and SQLite on your own machine.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Lesson 10.1: Async APIs (202 Accepted)</a> and <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">Lesson 10.2: Queues and workers</a>: the HTTP contract (<code>202 Accepted</code>, <code>Location</code>, <code>Retry-After</code>, status polling) and moving a two-minute CSV export out of the API process. We will not repeat that HTTP contract or CSV export here — instead, we step back to dissect the general <strong>Producer → Queue → Consumer</strong> architecture: why separating time, absorbing traffic bursts, and handling at-least-once delivery are the foundation of every queue system you will ever touch.</p></div>

<h3>1. Three roles and one boundary: Producer, Queue, Consumer</h3>
<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a> you pictured a restaurant order rail, and in <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Lesson 0.9</a> you saw what explodes when a web server runs slow work inline. To see the architecture cleanly across any system — whether BullMQ, RabbitMQ, AWS SQS, or your own backend — picture a <strong>smart parcel locker bank</strong> in an apartment lobby:</p>
<ul>
  <li><strong>Producer (work creator / sender):</strong> the delivery courier. The courier scans the parcel, drops it into an empty locker, gets a drop-off receipt, and drives away in seconds. The courier does not care whether the resident is home, asleep, or on vacation. In Node.js, your Express route handler or scheduled trigger plays this role by calling <code>queue.add(...)</code>.</li>
  <li><strong>Queue / Broker (durable intermediary):</strong> the bank of locked compartments. It does not unpack parcels or read what is inside; its sole job is to hold each parcel durably outside both the courier and the resident, track which compartments are waiting, which are currently being opened, and which are finished. In this course, Redis managed by BullMQ's atomic Lua scripts plays this role.</li>
  <li><strong>Consumer / Worker (work executor):</strong> the resident who comes downstairs when ready, unlocks one parcel at a time (or several in parallel), performs the actual task, and closes the transaction with an explicit confirmation (<strong>acknowledgment — ack</strong>). In general distributed-systems vocabulary this role is called a <em>consumer</em>; in BullMQ and background-job frameworks it is usually called a <em>worker</em>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Producer</span><span class="lz-t">Create a job</span><span class="lz-d">Your Express API validates the request, writes core state to PostgreSQL, and calls <code>queue.add()</code> with a small JSON payload.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Hand-off</span><span class="lz-t">Persist in Queue</span><span class="lz-d">BullMQ stores the job hash and pushes its ID into a Redis list (<code>wait</code>), then returns immediately to the Producer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Consumer</span><span class="lz-t">Pull &amp; lock</span><span class="lz-d">An idle Worker pulls the job ID into <code>active</code> and acquires a time-limited lock so no other worker grabs it at the same time.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Execute</span><span class="lz-t">Run side effects</span><span class="lz-d">The Worker calls the email gateway, resizes an image, or talks to an external API without holding any user HTTP socket open.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Ack / Nack</span><span class="lz-t">Confirm or retry</span><span class="lz-d">If the handler resolves, BullMQ marks the job <code>completed</code> (ack). If it throws or crashes, the job is retried or moved to <code>failed</code> (nack).</span></div>
</div>

<p>Zoom out to see <strong>where each role physically lives</strong> inside a real deployment (like a VPS running Docker Compose):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Producer tier</span><span class="lz-v">Browser / mobile client → Cloudflare → nginx → Express API container. Fast request-response path (milliseconds); creates jobs and never runs slow external I/O inline.</span></div>
  <div class="lz-layer"><span class="lz-k">Queue / Broker tier</span><span class="lz-v">Dedicated Redis instance holding BullMQ keys (hashes, lists, sorted sets). Lives in its own process and memory space — survives API and worker restarts.</span></div>
  <div class="lz-layer"><span class="lz-k">Consumer / Worker tier</span><span class="lz-v">One or more standalone Node.js worker containers running <code>new Worker(...)</code>. Scaled horizontally based on queue depth, isolated from HTTP latency.</span></div>
  <div class="lz-layer"><span class="lz-k">Downstream tier</span><span class="lz-v">PostgreSQL, Cloudflare R2, SMTP/SMS providers, or LLM gateways — protected by worker concurrency limits and retry policies.</span></div>
</div>

<p>One fundamental rule governs how the Worker tier behaves: a queue uses the <strong>Competing Consumers (point-to-point)</strong> pattern. When multiple <code>Worker</code> instances listen to the same queue, each job is delivered to <strong>exactly one</strong> idle Worker to split the workload horizontally — it is never broadcast to all of them. That is why you can safely scale identical workers of the same service from 1 to 5, whereas two unrelated services must never share one queue name (otherwise one steals the other's jobs); whenever a single business event must be received independently by multiple services, give each service its own queue or use Pub/Sub / Streams (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>).</p>

<p>Why bother adding a middleman instead of having service A just call service B directly over HTTP? Compare the four dimensions of <strong>coupling</strong> (how tightly two components depend on each other):</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Direct synchronous call (HTTP / RPC)</th>
      <th>Producer → Queue → Consumer</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Time coupling</strong></td>
      <td>Caller and callee must both be alive and reachable at the exact same millisecond.</td>
      <td>Producer can finish before Consumer even boots; Consumer can run seconds or hours later.</td>
    </tr>
    <tr>
      <td><strong>Location coupling</strong></td>
      <td>Caller must know the callee's URL, port, or load balancer address.</td>
      <td>Producer only knows the logical queue name (e.g. <code>labflow-checkin</code>), not how many workers exist or where they run.</td>
    </tr>
    <tr>
      <td><strong>Speed coupling</strong></td>
      <td>Caller runs at the speed of the slowest downstream dependency.</td>
      <td>Producer returns at Redis-write speed (a few ms); Consumer drains at downstream's safe pace.</td>
    </tr>
    <tr>
      <td><strong>Blast radius on crash</strong></td>
      <td>If downstream goes down, upstream requests fail immediately for end users.</td>
      <td>If downstream or workers go down, jobs accumulate safely in the queue until recovery.</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Real example from cuongthai.com:</strong> In CT Work (the project-management tool inside cuongthai.com), AI agents act as team members that pick up tasks through a <strong>lease</strong> mechanism: an agent claims a task for a limited window and sends periodic heartbeats; a background scanner runs every 60 seconds and marks any expired lease as <code>Blocked</code> while alerting the owner. That is the exact same Producer–Queue–Consumer philosophy: the human who creates a task never blocks waiting for an agent to finish, and the lease prevents a crashed agent from holding a task forever.</p></div>

<h3>2. Pillar 1 — Temporal decoupling: Producer and Consumer do not need to live at the same time</h3>
<p><strong>Temporal decoupling</strong> means the lifetime of the Producer and the lifetime of the Consumer are completely independent. A Producer can enqueue work at time <code>T1</code> while every single Worker container is shut down for a rolling deploy, and shut itself down too. Minutes later at time <code>T2</code>, new Workers start up, connect to the same queue, and drain every waiting job without losing a single event.</p>
<p>Alongside temporal decoupling comes <strong>spatial decoupling</strong> (location independence): your Express Producer never imports worker code, never opens a socket to a worker, and never changes when you scale from 1 worker container to 5. Both sides agree on only two things: the <strong>Redis address</strong> and the <strong>queue name + job data shape</strong>.</p>
<p><strong>What if…?</strong> Two sharp edge cases you should think through right now:</p>
<ul>
  <li><em>What if all Workers are down for 5 minutes while students keep checking into LabFlow labs?</em> Every check-in notification sits peacefully in Redis under <code>bull:&lt;queue&gt;:wait</code>. As soon as a Worker comes back online, it drains the backlog.</li>
  <li><em>What if Redis (the Queue itself) is down when the Producer calls <code>queue.add()</code>?</em> Temporal decoupling protects you when the <strong>Consumer</strong> is down, NOT when the <strong>Broker</strong> is down. If PostgreSQL commits a booking and then Redis refuses the connection, that notification is lost unless you bridge the two with the <strong>Transactional Outbox</strong> pattern (covered in depth in <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>).</li>
</ul>

<p>Let us prove temporal decoupling live. In Demo 1, the Producer pushes 4 LabFlow check-in alerts into BullMQ while <strong>zero Workers exist</strong>, then <strong>closes the Producer completely</strong>. We inspect the raw Redis keys with <code>ioredis</code> while neither Producer nor Consumer is alive, pause 300 ms to simulate a worker deploy window, and only then boot a Consumer to drain the queue.</p>

<p><em>Note on running the demos on your own machine:</em> The helper <code>batRedisTam</code> imported below only launches an isolated temporary <code>redis-server</code> on the authoring machine (all outputs in this lesson were measured on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; Node 22+ runs <code>.mjs</code> scripts directly, and <code>node:sqlite</code> needs no flags from Node 22.13+ / 23.4+). Because learners on the web do not have the internal file <code>cong-cu/redis-tam.mjs</code> (and <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> walks through Docker Redis setup in detail), to copy and run any of the 3 demos locally against your own Redis on port <code>6379</code>: run <code>npm i bullmq ioredis</code>, delete the <code>batRedisTam</code> import/call and <code>await r.tat()</code>, and replace <code>port: r.port</code> with <code>port: 6379</code>. If you run a script more than once against the same local Redis, clear previous keys first with <code>await producer.obliterate({ force: true })</code> (or <code>await queue.obliterate({ force: true })</code>) — or change <code>QUEUE_NAME</code> — so <code>completed</code> counts from earlier runs do not accumulate.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-1-mo-hinh/01-tach-thoi-gian.mjs</span>
<span class="tok-comment">// Demo 1: Temporal decoupling — Producer enqueues jobs and shuts down with 0 Workers running;</span>
<span class="tok-comment">//         later, a Consumer boots and drains every waiting job from Redis.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18611;
const QUEUE_NAME = 'labflow-checkin';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: exiting after 15s'); process.exit(1); }, 15000);
guard.unref();

const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const inspect = new Redis({ host: '127.0.0.1', port: r.port });
let producer, worker;

try {
  <span class="tok-comment">// STEP 1: Producer pushes 4 jobs while ZERO workers are running</span>
  producer = new Queue(QUEUE_NAME, { connection });
  const events = [
    { bookingId: 'BK-201', student: 'SE180101', lab: 'Lab-IoT-A' },
    { bookingId: 'BK-202', student: 'SE180205', lab: 'Lab-Net-B' },
    { bookingId: 'BK-203', student: 'SE180312', lab: 'Lab-IoT-A' },
    { bookingId: 'BK-204', student: 'SE180419', lab: 'Lab-AI-C' },
  ];

  const t0 = performance.now();
  for (const payload of events) {
    const job = await producer.add('checkin-alert', payload);
    console.log(&#96;[Producer] đã đẩy job#&#36;{job.id} (&#36;{payload.bookingId} -&gt; &#36;{payload.lab})&#96;);
  }
  const acceptMs = (performance.now() - t0).toFixed(1);
  console.log(&#96;[Producer] xong 4 job trong &#36;{acceptMs} ms (0 worker đang chạy)&#96;);

  <span class="tok-comment">// Shut down Producer completely — proving it does not need to stay alive</span>
  await producer.close();
  producer = null;
  console.log('[Producer] đã đóng kết nối hoàn toàn.');

  <span class="tok-comment">// STEP 2: Inspect Redis directly while neither Producer nor Consumer is running</span>
  const keys = (await inspect.keys(&#96;bull:&#36;{QUEUE_NAME}:*&#96;)).sort();
  const waitType = await inspect.type(&#96;bull:&#36;{QUEUE_NAME}:wait&#96;);
  const waitLen = await inspect.llen(&#96;bull:&#36;{QUEUE_NAME}:wait&#96;);
  const firstJob = await inspect.hmget(&#96;bull:&#36;{QUEUE_NAME}:1&#96;, 'name', 'data');
  console.log(&#96;&#92;n[Redis] các khoá đang tồn tại (&#36;{keys.length}): &#36;{keys.join(', ')}&#96;);
  console.log(&#96;[Redis] bull:&#36;{QUEUE_NAME}:wait -&gt; type=&#36;{waitType}, llen=&#36;{waitLen}&#96;);
  console.log(&#96;[Redis] mẫu job#1 -&gt; name=&#36;{firstJob[0]}, data=&#36;{firstJob[1]}&#96;);

  <span class="tok-comment">// Simulate a 300 ms deploy/maintenance gap</span>
  console.log('&#92;n[Hệ thống] chờ 300 ms giả lập Worker đang tắt để deploy...');
  await sleep(300);

  <span class="tok-comment">// STEP 3: Boot Consumer AFTER Producer is already gone</span>
  let doneCount = 0;
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      await sleep(80);
      console.log(&#96;[Consumer] đã xử lý job#&#36;{job.id} (&#36;{job.data.bookingId}, SV &#36;{job.data.student})&#96;);
      doneCount += 1;
      if (doneCount === events.length) resolveAll();
      return { notified: true };
    },
    { connection, concurrency: 2 },
  );

  await allDone;
  await sleep(100);

  const waitAfter = await inspect.llen(&#96;bull:&#36;{QUEUE_NAME}:wait&#96;);
  const completedAfter = await inspect.zcard(&#96;bull:&#36;{QUEUE_NAME}:completed&#96;);
  console.log(&#96;&#92;n[Redis sau khi Consumer hút xong] wait=&#36;{waitAfter}, completed=&#36;{completedAfter}&#96;);
} finally {
  if (worker) await worker.close();
  if (producer) await producer.close();
  inspect.disconnect();
  await r.tat();
}</code></pre>

<p>Run it from the workspace root (Node 22+ with local <code>redis-server</code> installed):</p>
<pre><code class="language-bash">node chay/job-0-1-mo-hinh/01-tach-thoi-gian.mjs</code></pre>

<div class="out">[Producer] đã đẩy job#1 (BK-201 -&gt; Lab-IoT-A)
[Producer] đã đẩy job#2 (BK-202 -&gt; Lab-Net-B)
[Producer] đã đẩy job#3 (BK-203 -&gt; Lab-IoT-A)
[Producer] đã đẩy job#4 (BK-204 -&gt; Lab-AI-C)
[Producer] xong 4 job trong 9.0 ms (0 worker đang chạy)
[Producer] đã đóng kết nối hoàn toàn.

[Redis] các khoá đang tồn tại (9): bull:labflow-checkin:1, bull:labflow-checkin:2, bull:labflow-checkin:3, bull:labflow-checkin:4, bull:labflow-checkin:events, bull:labflow-checkin:id, bull:labflow-checkin:marker, bull:labflow-checkin:meta, bull:labflow-checkin:wait
[Redis] bull:labflow-checkin:wait -&gt; type=list, llen=4
[Redis] mẫu job#1 -&gt; name=checkin-alert, data={"bookingId":"BK-201","student":"SE180101","lab":"Lab-IoT-A"}

[Hệ thống] chờ 300 ms giả lập Worker đang tắt để deploy...
[Consumer] đã xử lý job#1 (BK-201, SV SE180101)
[Consumer] đã xử lý job#2 (BK-202, SV SE180205)
[Consumer] đã xử lý job#3 (BK-203, SV SE180312)
[Consumer] đã xử lý job#4 (BK-204, SV SE180419)

[Redis sau khi Consumer hút xong] wait=0, completed=4</div>

<p>Look closely at that single run (measured on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings on your machine will vary slightly). All four jobs were accepted in <strong>9.0 ms</strong> with zero workers alive. Even after the Producer closed its connection, Redis kept every job as its own hash (<code>bull:labflow-checkin:1..4</code>) plus the waiting queue as a standard Redis <code>list</code> (<code>llen=4</code>). When the Consumer booted 300 ms later, it drained all four jobs cleanly (<code>wait=0, completed=4</code>). You will inspect every BullMQ state key in full detail in <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing temporal decoupling with "forget about user feedback."</strong> Separating execution time frees your HTTP thread, but it does NOT remove your obligation to tell the user what happened. If your frontend clicks "Export report" or "Submit evidence", receives <code>202 Accepted</code>, and displays nothing while the Worker takes 8 seconds, users assume the button is broken and click it five more times. Always pair a decoupled Producer with clear UI status feedback — polling, Server-Sent Events, or an in-app notification.</p></div>

<h3>3. Pillar 2 — Load leveling (shock absorber): turning traffic spikes into a steady stream</h3>
<p>Real traffic is never smooth. At 08:00 AM on Monday morning, dozens of FPTU students open LabFlow at the exact same second to upload check-in photos. Or on a flash-sale site, a minute of normal traffic suddenly jumps tenfold. That sudden spike is called a <strong>burst</strong>.</p>
<p>Picture a <strong>hydroelectric dam / flood-control reservoir</strong> (or a funnel pouring oil into a narrow bottle). If a five-minute cloudburst slams straight into a small downstream pipe — a PostgreSQL connection pool, a third-party mail/SMS API with strict rate limits, or an image-resizing service running on a 6 GB RAM VPS — the pipe bursts with HTTP <code>503</code>, <code>429 Too Many Requests</code>, or an OS out-of-memory kill (<code>Exited (137)</code>). Put a Queue in the middle and it acts as a <strong>shock absorber</strong>: the Producer absorbs the entire burst in milliseconds, while the Consumer opens the valve at the exact rate downstream can safely digest (<code>concurrency</code> and <code>limiter</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Burst arrival</span><span class="lz-t">120 jobs in 2 s</span><span class="lz-d">Incoming spike hits at 60 jobs/sec — far above what downstream can handle synchronously.</span></div>
  <div class="lz-step"><span class="lz-k">Queue buffer</span><span class="lz-t">Peak depth ~104</span><span class="lz-d">Redis absorbs all 120 jobs into the <code>wait</code> list in milliseconds; API stays fast.</span></div>
  <div class="lz-step"><span class="lz-k">Consumer valve</span><span class="lz-t"><code>concurrency: 4</code></span><span class="lz-d">Each job takes 500 ms ⇒ steady drain rate = 4 / 0.5 s = 8 jobs/sec.</span></div>
  <div class="lz-step"><span class="lz-k">Downstream</span><span class="lz-t">0 overload errors</span><span class="lz-d">Downstream never sees more than 4 concurrent requests; the backlog drains in ~15 seconds.</span></div>
</div>

<p><strong>Back-of-the-envelope capacity math (check it yourself):</strong></p>
<ul>
  <li><em>Assumptions:</em> A burst delivers <code>120</code> evidence-photo jobs over <code>2 seconds</code> (arrival rate <code>λ_burst = 60 jobs/s</code>). One Worker runs with <code>concurrency = 4</code>, and each photo takes an average of <code>0.5 seconds</code> ⇒ maximum drain rate <code>μ = 4 / 0.5 = 8 jobs/s</code>.</li>
  <li><em>Peak queue depth:</em> During those 2 seconds, the Worker finishes <code>8 × 2 = 16</code> jobs, so about <code>120 - 16 = 104</code> jobs sit in the queue at the peak.</li>
  <li><em>Time to drain completely:</em> <code>120 / 8 = 15 seconds</code> (or <code>7.5 seconds</code> if you start a second identical Worker).</li>
  <li><em>The survival rule:</em> A queue only absorbs <strong>short-term bursts</strong>. If your <em>sustained</em> average arrival rate exceeds total consumer throughput (<code>λ_avg &gt; μ</code>), the queue will <strong>never</strong> drain — queue depth grows without bound until Redis runs out of RAM or jobs become stale.</li>
</ul>

<p>Let us measure this live in Demo 2. We simulate a thumbnail service whose hard concurrency ceiling is <strong>3 simultaneous tasks</strong> (anything above 3 immediately fails with <code>OVERLOADED_503</code>). First we fire a burst of 18 requests directly at the service; then we pass the exact same burst of 18 jobs through BullMQ with a Worker capped at <code>concurrency: 3</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-1-mo-hinh/02-dem-tai.mjs</span>
<span class="tok-comment">// Demo 2: Load leveling — firing a burst of 18 requests straight at a service capped at 3 concurrent tasks</span>
<span class="tok-comment">//         vs buffering through BullMQ Queue and draining smoothly at concurrency = 3.</span>
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18612;
const QUEUE_NAME = 'labflow-thumbs';
const TOTAL_BURST = 18;
const DOWNSTREAM_CAP = 3;
const TASK_MS = 100;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: exiting after 15s'); process.exit(1); }, 15000);
guard.unref();

<span class="tok-comment">// Simulated downstream image service with a hard concurrency limit of DOWNSTREAM_CAP</span>
function createDownstream() {
  let inFlight = 0;
  let peakInFlight = 0;
  let ok = 0;
  let overloaded = 0;

  async function processPhoto(photoId) {
    inFlight += 1;
    if (inFlight &gt; peakInFlight) peakInFlight = inFlight;
    if (inFlight &gt; DOWNSTREAM_CAP) {
      overloaded += 1;
      inFlight -= 1;
      throw new Error(&#96;OVERLOADED_503 (&#36;{photoId}: vượt trần &#36;{DOWNSTREAM_CAP} tác vụ đồng thời)&#96;);
    }
    try {
      await sleep(TASK_MS);
      ok += 1;
      return { photoId, status: 'resized' };
    } finally {
      inFlight -= 1;
    }
  }

  return { processPhoto, stats: () =&gt; ({ peakInFlight, ok, overloaded }) };
}

<span class="tok-comment">// PART A: No queue — slam all 18 requests directly at the same millisecond</span>
console.log(&#96;=== PHẦN A: Bắn thẳng &#36;{TOTAL_BURST} yêu cầu (trần dịch vụ = &#36;{DOWNSTREAM_CAP}) ===&#96;);
const directSvc = createDownstream();
const tDirect = performance.now();
await Promise.allSettled(
  Array.from({ length: TOTAL_BURST }, (_, i) =&gt; directSvc.processPhoto(&#96;IMG-&#36;{i + 1}&#96;)),
);
const directMs = (performance.now() - tDirect).toFixed(1);
const sA = directSvc.stats();
console.log(&#96;[Không queue] peakInFlight=&#36;{sA.peakInFlight}, thành công=&#36;{sA.ok}/&#36;{TOTAL_BURST}, vỡ 503=&#36;{sA.overloaded}, tổng=&#36;{directMs} ms&#96;);

<span class="tok-comment">// PART B: Buffer through BullMQ — Worker drains steadily at concurrency = 3</span>
console.log(&#96;&#92;n=== PHẦN B: Đệm tải bằng BullMQ (Worker concurrency = &#36;{DOWNSTREAM_CAP}) ===&#96;);
const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
let queue, worker;

try {
  queue = new Queue(QUEUE_NAME, { connection });
  const queuedSvc = createDownstream();

  <span class="tok-comment">// Producer absorbs the whole burst into Redis in one batch</span>
  const tPush = performance.now();
  await queue.addBulk(
    Array.from({ length: TOTAL_BURST }, (_, i) =&gt; ({
      name: 'resize-evidence',
      data: { photoId: &#96;IMG-&#36;{i + 1}&#96; },
    })),
  );
  const acceptMs = (performance.now() - tPush).toFixed(1);
  const countsBefore = await queue.getJobCounts('wait', 'active');
  console.log(&#96;[Producer] hứng xong &#36;{TOTAL_BURST} job trong &#36;{acceptMs} ms (độ sâu hàng đợi lúc đỉnh: wait=&#36;{countsBefore.wait})&#96;);

  let finished = 0;
  let resolveDrain;
  const drained = new Promise((res) =&gt; { resolveDrain = res; });
  const tDrain = performance.now();

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      try {
        return await queuedSvc.processPhoto(job.data.photoId);
      } finally {
        finished += 1;
        if (finished === TOTAL_BURST) resolveDrain();
      }
    },
    { connection, concurrency: DOWNSTREAM_CAP },
  );
  worker.on('failed', (_job, err) =&gt; console.log('  [Worker lỗi]', err.message));

  await drained;
  const drainMs = (performance.now() - tDrain).toFixed(1);
  await sleep(50);
  const sB = queuedSvc.stats();
  console.log(&#96;[Có queue]    peakInFlight=&#36;{sB.peakInFlight}, thành công=&#36;{sB.ok}/&#36;{TOTAL_BURST}, vỡ 503=&#36;{sB.overloaded}, xả sạch trong=&#36;{drainMs} ms&#96;);
} finally {
  if (worker) await worker.close();
  if (queue) await queue.close();
  await r.tat();
}</code></pre>

<pre><code class="language-bash">node chay/job-0-1-mo-hinh/02-dem-tai.mjs</code></pre>

<div class="out">=== PHẦN A: Bắn thẳng 18 yêu cầu (trần dịch vụ = 3) ===
[Không queue] peakInFlight=4, thành công=3/18, vỡ 503=15, tổng=100.7 ms

=== PHẦN B: Đệm tải bằng BullMQ (Worker concurrency = 3) ===
[Producer] hứng xong 18 job trong 8.5 ms (độ sâu hàng đợi lúc đỉnh: wait=18)
[Có queue]    peakInFlight=3, thành công=18/18, vỡ 503=0, xả sạch trong=615.8 ms</div>

<p>Read those numbers from this run (measured on macOS arm64, Node v26.8.1, Redis 8.2.2 — your machine will differ by a few ms):</p>
<ul>
  <li><strong>Without a queue (Part A):</strong> Only <code>3/18</code> succeeded; <strong>15 out of 18 slammed into the ceiling and failed with 503</strong> (notice <code>peakInFlight=4</code> because every excess call crossed the cap of 3 and was immediately rejected).</li>
  <li><strong>With BullMQ buffering (Part B):</strong> The Producer absorbed all 18 jobs in <strong>8.5 ms</strong> (<code>wait=18</code>), then the Worker drained them in 6 neat waves of 3 (<code>18 / 3 × 100 ms ≈ 600 ms</code>, measured <code>615.8 ms</code>) with <code>peakInFlight=3</code> and <strong>18/18 succeeded, zero 503 errors</strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating the queue as a bottomless pit without monitoring wait latency or Redis eviction policy.</strong> A queue hides overload from the Producer until the buffer explodes. If arrival rate stays above drain rate for an hour, an OTP email or lab-booking confirmation sits in <code>wait</code> for 40 minutes and arrives useless. Worse, if you share the same Redis instance with an app cache configured with <code>maxmemory-policy allkeys-lru</code>, Redis will silently evict your queued jobs when memory fills up. Always run BullMQ on a Redis configured with <code>maxmemory-policy noeviction</code> (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>) and apply <strong>backpressure</strong> (rate limiting or shedding load at the Producer) when queue depth crosses your threshold.</p></div>

<h3>4. Pillar 3 — Delivery guarantees: At-most-once, At-least-once, and the myth of Exactly-once</h3>
<p>Once a job crosses a network boundary from Producer → Queue → Consumer, failures can happen at <em>any</em> line of code. Every messaging system must therefore choose one <strong>delivery guarantee</strong> (what promise it makes about how many times a Consumer will receive a job):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">At-most-once (fire-and-forget)</div><div class="lz-nsub">Like a neighborhood loudspeaker: whoever is listening right now hears it; anyone offline misses it forever. Fast and never duplicates, but jobs can be lost. Example: Redis Pub/Sub (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1</a>) or unawaited async functions in RAM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">At-least-once (ack-based — BullMQ's default)</div><div class="lz-nsub">Like registered mail requiring a signature (ack). The queue keeps the job until the Consumer explicitly confirms completion. If the Consumer finishes the work but crashes right before sending the ack, the queue redelivers it. Never loses confirmed jobs, but <strong>duplicates WILL happen</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Effectively-once = At-least-once + Idempotent Consumer</div><div class="lz-nsub">Pure network-level "exactly-once" is virtually impossible across independent systems (two-generals style uncertainty). Production systems achieve the same business outcome by pairing an <strong>at-least-once queue</strong> with a <strong>Consumer that safely ignores duplicates</strong> (database <code>UNIQUE</code> constraints or idempotency keys).</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Guarantee</th>
      <th>Can lose jobs?</th>
      <th>Can run duplicates?</th>
      <th>Typical use cases</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>At-most-once</strong></td>
      <td>Yes</td>
      <td>No</td>
      <td>Live typing indicators, ephemeral telemetry, non-critical UI ticks.</td>
    </tr>
    <tr>
      <td><strong>At-least-once</strong></td>
      <td>No (once persisted in broker)</td>
      <td>Yes (on crash, lock expiry, or retry)</td>
      <td>Default of BullMQ, RabbitMQ, AWS SQS — baseline for all business jobs.</td>
    </tr>
    <tr>
      <td><strong>Effectively-once</strong> (At-least-once + Idempotent)</td>
      <td>No</td>
      <td>Delivered ≥ 1×, but <strong>side-effect happens 1×</strong></td>
      <td>Payments, booking confirmations, equipment approvals, inventory deductions.</td>
    </tr>
  </tbody>
</table>

<p>Why does a duplicate happen even when your code has zero bugs? Trace the gap between <em>doing the work</em> and <em>sending the ack</em>: the Worker updates PostgreSQL (or calls an email API), and one millisecond later the container is OOM-killed or the network drops before BullMQ receives the completion signal. From Redis's point of view, the job's lock expires (or the call errors), so BullMQ faithfully hands the same job to a Worker a second time. You will study stalled locks in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a> and full idempotency techniques in <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Chapter 3</a>.</p>

<p>Demo 3 reproduces that exact "work succeeded, ack lost" moment with BullMQ 5.81.6 and Node's built-in <code>node:sqlite</code> (<code>DatabaseSync</code> — no flags needed from Node 22.13 / 23.4). Both jobs experience a network drop right after writing to the ledger on delivery 1, so BullMQ delivers each job a second time. Watch the contrast between a table without a <code>UNIQUE</code> key (<code>dispatch_unsafe</code>) and one protected by <code>UNIQUE(req_id)</code> (<code>dispatch_safe</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-1-mo-hinh/03-dam-bao-giao-hang.mjs</span>
<span class="tok-comment">// Demo 3: Delivery guarantees (At-least-once vs Effectively-once)</span>
<span class="tok-comment">//         Simulates the classic failure: Consumer finishes the side effect, then loses connection before acking.</span>
<span class="tok-comment">//         BullMQ redelivers -&gt; Compare a non-idempotent consumer (2 rows) vs UNIQUE-guarded consumer (1 row).</span>
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18613;
const QUEUE_NAME = 'labflow-dispatch';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: exiting after 15s'); process.exit(1); }, 15000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE dispatch_unsafe (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    req_id TEXT NOT NULL,
    equipment TEXT NOT NULL,
    attempt INTEGER NOT NULL
  );
  CREATE TABLE dispatch_safe (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    req_id TEXT NOT NULL UNIQUE,
    equipment TEXT NOT NULL,
    attempt INTEGER NOT NULL
  );
&#96;);

const insertUnsafe = db.prepare('INSERT INTO dispatch_unsafe (req_id, equipment, attempt) VALUES (?, ?, ?)');
const insertSafe = db.prepare('INSERT OR IGNORE INTO dispatch_safe (req_id, equipment, attempt) VALUES (?, ?, ?)');

const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
let queue, worker;

try {
  queue = new Queue(QUEUE_NAME, { connection });
  let completedJobs = 0;
  let resolveDone;
  const bothDone = new Promise((res) =&gt; { resolveDone = res; });

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      const attemptNo = job.attemptsMade + 1;
      const { mode, reqId, equipment } = job.data;

      if (mode === 'unsafe') {
        insertUnsafe.run(reqId, equipment, attemptNo);
        console.log(&#96;[Unsafe | lần giao &#36;{attemptNo}] đã gửi phiếu duyệt &#36;{reqId} (&#36;{equipment}) -&gt; ghi vào bảng dispatch_unsafe&#96;);
      } else {
        const res = insertSafe.run(reqId, equipment, attemptNo);
        if (res.changes === 0) {
          console.log(&#96;[Safe   | lần giao &#36;{attemptNo}] phát hiện &#36;{reqId} ĐÃ xử lý trước đó (UNIQUE chặn trùng) -&gt; bỏ qua side-effect&#96;);
        } else {
          console.log(&#96;[Safe   | lần giao &#36;{attemptNo}] đã gửi phiếu duyệt &#36;{reqId} (&#36;{equipment}) -&gt; ghi 1 dòng duy nhất vào dispatch_safe&#96;);
        }
      }

      <span class="tok-comment">// On delivery 1, simulate a crash/drop AFTER the side effect but BEFORE BullMQ receives the ack</span>
      if (job.attemptsMade === 0) {
        console.log(&#96;  -&gt; [Sự cố mạng] mất kết nối ngay trước bước ack cho &#36;{reqId}! BullMQ sẽ giao lại.&#96;);
        throw new Error('ACK_LOST_AFTER_SIDE_EFFECT');
      }

      completedJobs += 1;
      if (completedJobs === 2) resolveDone();
      return { reqId, delivered: true };
    },
    { connection, concurrency: 1 },
  );

  const retryOpts = { attempts: 2, backoff: { type: 'fixed', delay: 150 } };
  await queue.add('approve-equipment', { mode: 'unsafe', reqId: 'REQ-402', equipment: 'Oscilloscope-04' }, retryOpts);
  await queue.add('approve-equipment', { mode: 'safe', reqId: 'REQ-403', equipment: 'LogicAnalyzer-09' }, retryOpts);

  await bothDone;
  await sleep(100);

  const unsafeRows = db.prepare('SELECT id, req_id, equipment, attempt FROM dispatch_unsafe').all();
  const safeRows = db.prepare('SELECT id, req_id, equipment, attempt FROM dispatch_safe').all();

  console.log('&#92;n=== KẾT QUẢ TRONG SỔ SQLITE ===');
  console.log(&#96;dispatch_unsafe (không idempotent): &#36;{unsafeRows.length} dòng -&gt; &#36;{JSON.stringify(unsafeRows)}&#96;);
  console.log(&#96;dispatch_safe   (có UNIQUE)       : &#36;{safeRows.length} dòng -&gt; &#36;{JSON.stringify(safeRows)}&#96;);
} finally {
  if (worker) await worker.close();
  if (queue) await queue.close();
  db.close();
  await r.tat();
}</code></pre>

<pre><code class="language-bash">node chay/job-0-1-mo-hinh/03-dam-bao-giao-hang.mjs</code></pre>

<div class="out">[Unsafe | lần giao 1] đã gửi phiếu duyệt REQ-402 (Oscilloscope-04) -&gt; ghi vào bảng dispatch_unsafe
  -&gt; [Sự cố mạng] mất kết nối ngay trước bước ack cho REQ-402! BullMQ sẽ giao lại.
[Safe   | lần giao 1] đã gửi phiếu duyệt REQ-403 (LogicAnalyzer-09) -&gt; ghi 1 dòng duy nhất vào dispatch_safe
  -&gt; [Sự cố mạng] mất kết nối ngay trước bước ack cho REQ-403! BullMQ sẽ giao lại.
[Unsafe | lần giao 2] đã gửi phiếu duyệt REQ-402 (Oscilloscope-04) -&gt; ghi vào bảng dispatch_unsafe
[Safe   | lần giao 2] phát hiện REQ-403 ĐÃ xử lý trước đó (UNIQUE chặn trùng) -&gt; bỏ qua side-effect

=== KẾT QUẢ TRONG SỔ SQLITE ===
dispatch_unsafe (không idempotent): 2 dòng -&gt; [{"id":1,"req_id":"REQ-402","equipment":"Oscilloscope-04","attempt":1},{"id":2,"req_id":"REQ-402","equipment":"Oscilloscope-04","attempt":2}]
dispatch_safe   (có UNIQUE)       : 1 dòng -&gt; [{"id":1,"req_id":"REQ-403","equipment":"LogicAnalyzer-09","attempt":1}]</div>

<p>That output is the single most important lesson in background-job engineering: <strong>BullMQ did its job correctly on both items</strong> by delivering them twice when the first ack never arrived. The difference between corrupted data (2 rows for <code>REQ-402</code>) and rock-solid correctness (1 row for <code>REQ-403</code>) lived entirely inside the Consumer's idempotency guard.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming BullMQ's unique <code>jobId</code> prevents duplicate side effects.</strong> Setting <code>jobId: 'req-402'</code> only stops a Producer from <em>enqueuing</em> a second copy while that job ID already exists in Redis. It does NOT stop the <em>same</em> job from executing a second time when a worker crashes mid-flight, stalls past <code>lockDuration</code>, or retries after a lost ack. Deduplication at the Producer and idempotency at the Consumer are two separate layers — you need both (detailed in <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p></div>

<h3>5. Real-world incidents, the attacker's perspective, and the model's boundaries</h3>
<p>Every major queue outage traces back to violating one of the three pillars above:</p>
<ul>
  <li><strong>Missing temporal decoupling (cuongthai.com):</strong> Cloudflare drops HTTP requests that wait longer than ~100–125 seconds (error <code>524</code>). Any long-running AI generation or heavy report kept inside a single HTTP request dies at the edge proxy — it must move off the request path into streaming or a background worker.</li>
  <li><strong>Queuing without consumer-side idempotency (cuongthai.com desktop release, 19–20/08/2026):</strong> Multiple sessions triggered releases concurrently; GitHub Actions' <code>concurrency:</code> setting merely <em>queued</em> runs (load leveling) instead of blocking duplicate work. The result was 11 version bumps in 4.5 hours, some bumped versions never actually published, and one version built twice on top of the same release. The fix added a single release script checking "no build in flight" and "version never published before", plus a second guard inside the workflow blocking overwrites.</li>
  <li><strong>Decoupled execution without consumer alerting (GitLab.com, 31/01/2017):</strong> After an operator accidentally wiped production database data, the team discovered that periodic <code>pg_dump</code> background backups had been failing silently due to a version mismatch, and the failure notification emails were rejected by DMARC (official postmortem on <code>about.gitlab.com</code>, 10/02/2017). Decoupling removes immediate feedback — so monitoring both failures and <em>silent non-execution</em> is mandatory.</li>
  <li><strong>Accepting at-least-once as a law of nature (Stripe Engineering, 2017):</strong> In Stripe's official post on idempotency keys (<code>stripe.com/blog/idempotency</code>), the core rule is blunt: networks fail between execution and acknowledgment, so clients and workers must send an idempotency key and consumers must make repeated processing return the original outcome safely.</li>
</ul>

<p><strong>How attackers abuse the Producer–Queue–Consumer model (and how you defend it):</strong></p>
<ul>
  <li><strong>Queue flooding / Resource amplification:</strong> Because your Producer returns <code>202 Accepted</code> in ~5–10 ms while the Consumer spends seconds on CPU-heavy image resizing or paid LLM tokens, an attacker can cheaply spam thousands of requests, filling Redis RAM and pushing real users' wait latency to hours. <em>Defense:</em> enforce per-user and per-IP rate limits at the Producer boundary (just as cuongthai.com caps AI requests per minute, per day, and per IP), and separate fast high-priority queues from slow heavy queues (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>).</li>
  <li><strong>Oversized payload attack:</strong> Stuffing multi-megabyte base64 files or giant JSON blobs directly into <code>job.data</code> drains Redis memory rapidly. <em>Defense:</em> validate strict schemas at the Producer, upload binary files to object storage (Cloudflare R2), and put only lightweight IDs/keys into the queue (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>).</li>
  <li><strong>State-desync / stale-authorization exploit:</strong> A user enqueues a sensitive job, then gets banned or cancels the booking before the Consumer picks it up. If the Consumer blindly trusts old fields in <code>job.data</code>, it executes an action that is no longer allowed. <em>Defense:</em> pass only IDs and always re-read current authorization/status from PostgreSQL inside the Consumer before executing side effects.</li>
</ul>

<p>Here is how a clean Producer–Consumer boundary looks in a real Node.js + Express + Prisma project (illustrative snippet — does not execute in this lesson because it requires a live Express + PostgreSQL stack; the exact queueing and idempotency mechanics were executed in Demos 1–3 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// api/routes/bookings.mjs — PRODUCER process (fast HTTP path, no slow I/O)</span>
app.post('/api/v1/bookings/:id/approve', requireAuth, rateLimitPerUser, async (req, res) =&gt; {
  const booking = await prisma.booking.update({
    where: { id: req.params.id, status: 'PENDING' },
    data: { status: 'APPROVED', approvedBy: req.user.id },
  });

  <span class="tok-comment">// Push only IDs + schema version — never huge objects or raw files</span>
  await notifyQueue.add(
    'booking-approved',
    { bookingId: booking.id, schemaVersion: 1, correlationId: req.id },
    { attempts: 5, backoff: { type: 'exponential', delay: 2000 } },
  );

  <span class="tok-comment">// Booking approval already committed in PostgreSQL -&gt; 200 OK</span>
  <span class="tok-comment">// (Use 202 Accepted + status URL only when the primary action itself runs async in a Worker)</span>
  return res.status(200).json({ bookingId: booking.id, status: 'APPROVED' });
});

<span class="tok-comment">// worker/notify-worker.mjs — CONSUMER process (separate container, independent scaling)</span>
const worker = new Worker(
  'labflow-notify',
  async (job) =&gt; {
    <span class="tok-comment">// Re-read fresh state from PostgreSQL (defends against stale payloads)</span>
    const booking = await prisma.booking.findUnique({ where: { id: job.data.bookingId } });
    if (!booking || booking.status !== 'APPROVED') return { skipped: 'status_changed' };

    <span class="tok-comment">// Check whether this notification is already marked SENT before calling SMTP</span>
    const idempotencyKey = 'booking-approved:' + booking.id;
    const existing = await prisma.notificationLog.findUnique({ where: { idempotencyKey } });
    if (existing?.status === 'SENT') return { skipped: 'already_sent' };

    <span class="tok-comment">// Pass the same idempotencyKey to the mail provider; if SMTP throws transiently, BullMQ retries cleanly</span>
    await sendApprovalEmail(booking, { idempotencyKey });

    <span class="tok-comment">// Only record SENT in PostgreSQL after delivery succeeds</span>
    await prisma.notificationLog.upsert({
      where: { idempotencyKey },
      create: { idempotencyKey, bookingId: booking.id, status: 'SENT' },
      update: { status: 'SENT' },
    });
    return { sent: true };
  },
  { connection, concurrency: 4 },
);</code></pre>

<h3>How teams handle this in production</h3>
<ul>
  <li><strong>Queue naming and ownership:</strong> Teams adopt predictable names such as <code>&lt;domain&gt;-&lt;purpose&gt;</code> (for example <code>labflow-notify</code>, <code>labflow-media</code>) and assign a single service/team to own each queue's consumer. Two unrelated services never silently share one queue name.</li>
  <li><strong>Payload contract discipline:</strong> Treat <code>job.data</code> like a versioned API contract. Put only IDs, <code>schemaVersion</code>, and a <code>correlationId</code> for tracing across HTTP logs and worker logs. When changing fields during a rolling deploy, make the Consumer accept both the old and new versions before the Producer starts emitting the new one (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
  <li><strong>The three-question PR review checklist:</strong> Before merging any new background job, senior engineers ask: (1) <em>What happens if workers are offline for 10 minutes?</em> (temporal decoupling), (2) <em>What happens if traffic spikes 10× for 60 seconds?</em> (load leveling &amp; backpressure), and (3) <em>What happens if this handler runs twice for the exact same input?</em> (at-least-once safety).</li>
  <li><strong>Monitoring what actually hurts users:</strong> Track three live metrics per queue — <strong>queue depth</strong> (<code>wait</code> count), <strong>oldest waiting job age</strong> (often more revealing than raw count, because 50 tiny jobs hurt less than 1 job waiting 20 minutes), and <strong>failed / dead-letter rate</strong> with a documented runbook for inspecting and replaying failed jobs safely.</li>
  <li><strong>Graceful deploy separation:</strong> Run Producer (API) and Consumer (Worker) as separate containers in Docker Compose / Kubernetes. On <code>SIGTERM</code>, the worker calls <code>await worker.close()</code> so it stops pulling new jobs, finishes active jobs cleanly, and exits without triggering unnecessary stalled retries.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[OJT / Intern level] "Explain the Producer–Queue–Consumer model briefly. Why not just use an in-memory JavaScript array inside your Express server instead of Redis + BullMQ?"</strong>
    <p><em>Model answer:</em> Producer creates jobs and returns quickly, Queue stores them durably outside the app, and Consumer processes them at a controlled pace. An in-memory array dies the instant the Node process restarts or crashes (losing every queued job), cannot be shared across multiple API containers behind nginx, and shares the same event loop and RAM budget as HTTP requests.</p>
    <p><em>Follow-up "why":</em> "If you run two Express containers behind nginx and keep a queue array in RAM, what breaks first?" (Container A holds the job in RAM, Container B cannot see its status on polling, and restarting Container A wipes half your users' jobs.)</p>
    <p><em>Common mistake:</em> Answering only "because Redis is faster" — actually, an in-memory JS array is faster in nanoseconds! The real reasons are <strong>durability across restarts, cross-process sharing, and isolated scaling</strong>.</p>
  </li>
  <li><strong>[Junior 1–2 years] "Queues provide load leveling, so if incoming traffic stays higher than our workers' processing capacity all day, does the queue save the system?"</strong>
    <p><em>Model answer:</em> No. A queue is a shock absorber for <em>temporary bursts</em>, not a magic capacity multiplier. If average arrival rate exceeds total drain rate (<code>λ &gt; μ</code>) over a long period, queue depth grows continuously, wait latency skyrockets until jobs become stale, and Redis eventually hits its memory limit. You must combine the queue with horizontal worker scaling, downstream optimization, and Producer-side backpressure (rate limiting or load shedding).</p>
    <p><em>Follow-up "why":</em> "Which metric alerts you earliest before Redis runs out of memory?" (Rising <em>oldest job age / queue wait latency</em> combined with a persistent positive gap between enqueue rate and completion rate.)</p>
    <p><em>Common mistake:</em> Claiming "as long as we have a queue, the backend can never go down."</p>
  </li>
  <li><strong>[Junior–Mid 1–2 years] "Compare At-most-once, At-least-once, and Exactly-once delivery. Which one does BullMQ give you, and what must you write in your worker?"</strong>
    <p><em>Model answer:</em> At-most-once may drop jobs but never duplicates; At-least-once guarantees persisted jobs are delivered until acked, meaning crashes or lock timeouts can cause duplicate runs; pure Exactly-once across independent networked systems is impractical. BullMQ provides <strong>At-least-once</strong> delivery, so the worker must be <strong>idempotent</strong> — using a database <code>UNIQUE</code> constraint, state-transition guard, or third-party idempotency key so a second execution produces the exact same final state (Effectively-once).</p>
    <p><em>Follow-up "why":</em> "If you pass a unique <code>jobId</code> to <code>queue.add()</code>, isn't your job already guaranteed to execute only once?" (No — <code>jobId</code> only deduplicates enqueueing; if a worker stalls or drops the ack after calling an external API, BullMQ re-runs that same <code>jobId</code>.)</p>
    <p><em>Common mistake:</em> Confusing Producer deduplication (<code>jobId</code>) with Consumer idempotency.</p>
  </li>
  <li><strong>[Mid / Senior 3+ years] "Even with Producer–Queue–Consumer, where does tight coupling still hide, and what can become a single point of failure?"</strong>
    <p><em>Model answer:</em> Three hidden coupling points remain: (1) the <strong>Broker itself</strong> (Redis) is a shared dependency — if it hits OOM or goes down without persistence/HA, producers fail and consumers stall; (2) the <strong>job payload schema</strong> couples Producer and Consumer during rolling deploys when old jobs sit in the queue while new code boots; and (3) the <strong>dual-write gap</strong> between committing to PostgreSQL and pushing to Redis, solved with a Transactional Outbox.</p>
    <p><em>Follow-up "why":</em> "You need to rename a field in <code>job.data</code> while 5,000 old jobs are still waiting in Redis. In what order do you deploy?" (Deploy the Consumer first so it reads both old and new field names, then deploy the Producer to emit the new field, and remove old-field support only after the queue has drained.)</p>
    <p><em>Common mistake:</em> Mentioning only "Redis can crash" while overlooking payload-schema evolution and dual-write consistency.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify temporal decoupling:</strong> Run <code>node chay/job-0-1-mo-hinh/01-tach-thoi-gian.mjs</code> in the course workspace (or copy the script to your own folder against Redis on port <code>6379</code> per the local-run note before Demo 1: <code>npm i bullmq ioredis</code>, drop <code>batRedisTam</code>/<code>await r.tat()</code>, and call <code>await producer.obliterate({ force: true })</code> or rename <code>QUEUE_NAME</code> between reruns). Then edit <code>events</code> in <code>01-tach-thoi-gian.mjs</code> to add 2 more bookings (total 6) and increase the offline deploy gap from <code>300</code> ms to <code>800</code> ms. Re-run and verify <code>llen=6</code> while zero workers are alive, followed by <code>wait=0, completed=6</code>.</li>
    <li><strong>Break and fix load leveling:</strong> Run <code>node chay/job-0-1-mo-hinh/02-dem-tai.mjs</code>. Now intentionally misconfigure the Worker by changing <code>concurrency: DOWNSTREAM_CAP</code> to <code>concurrency: 6</code> (exceeding the downstream cap of 3) and observe the <code>OVERLOADED_503</code> worker-failure logs and non-zero 503 count reappear even with a queue, while the script still finishes cleanly with code 0. Restore it to <code>DOWNSTREAM_CAP</code> and compute the expected drain time if <code>TOTAL_BURST = 30</code> and <code>TASK_MS = 100</code> before running to check your prediction.</li>
    <li><strong>Prove why idempotency matters:</strong> Run <code>node chay/job-0-1-mo-hinh/03-dam-bao-giao-hang.mjs</code>. Increase <code>attempts</code> in <code>retryOpts</code> to <code>3</code> and change the simulated crash condition to <code>job.attemptsMade &lt; 2</code> (two lost acks in a row). Observe how <code>dispatch_unsafe</code> grows to 3 duplicate rows while <code>dispatch_safe</code> remains at exactly 1 row.</li>
    <li><strong>Map to LabFlow Notify:</strong> Pick one real action from your chosen capstone project (e.g. LabFlow equipment approval or booking confirmation) and write down on paper: (a) what IDs go into <code>job.data</code>, (b) what downstream concurrency cap exists, and (c) what <code>UNIQUE</code> key makes the Consumer idempotent.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts exit cleanly with code 0, your drain-time prediction for 30 jobs matches the measured run within ~100 ms, and <code>dispatch_safe</code> stays at exactly 1 row even across 3 delivery attempts.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Producer</span><span class="v">The component (such as an Express API) that creates and enqueues jobs without waiting for them to execute.</span></div>
  <div class="kv"><span class="k">Queue / Broker</span><span class="v">The durable intermediary (Redis + BullMQ) that stores waiting jobs outside both Producer and Consumer processes.</span></div>
  <div class="kv"><span class="k">Consumer / Worker</span><span class="v">An independent process that pulls jobs from the queue, executes them, and reports completion (ack) or failure (nack).</span></div>
  <div class="kv"><span class="k">Temporal decoupling</span><span class="v">Independence in time: Producers and Consumers do not need to be online simultaneously for work to succeed.</span></div>
  <div class="kv"><span class="k">Load leveling</span><span class="v">Using a queue as a shock absorber so sudden traffic bursts drain smoothly at a rate downstream services can survive.</span></div>
  <div class="kv"><span class="k">At-least-once delivery</span><span class="v">A guarantee that persisted jobs are delivered until acknowledged, meaning crashes or retries can run a job more than once.</span></div>
  <div class="kv"><span class="k">Backpressure</span><span class="v">Slowing down or rejecting work at the Producer when Consumers cannot keep up, preventing unbounded queue growth.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The Producer–Queue–Consumer model inserts a durable intermediary between work creation and work execution, eliminating time, location, and speed coupling.</li>
  <li><strong>Temporal decoupling</strong> lets your Producer return in milliseconds and even shut down while zero Workers exist — Redis holds every waiting job safely until a Consumer boots (proven in Demo 1).</li>
  <li><strong>Load leveling</strong> turns violent traffic bursts into a smooth stream matched to downstream capacity (<code>3/18</code> direct vs <code>18/18</code> queued in Demo 2) — but only for temporary bursts, never when average arrival permanently exceeds drain rate.</li>
  <li><strong>At-least-once delivery</strong> is BullMQ's default: jobs do not vanish on worker crashes, but lost acks cause redeliveries. Pairing At-least-once with an <strong>idempotent Consumer</strong> (like a SQL <code>UNIQUE</code> constraint in Demo 3) gives you <strong>Effectively-once</strong> results.</li>
  <li>Securing the model means rate-limiting Producers against queue flooding, keeping payloads tiny (IDs only), and re-checking fresh database state inside Consumers.</li>
  <li>Next step: in <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2 — Setting up Redis and BullMQ</a>, you will configure a production-safe Redis instance (<code>noeviction</code>, persistence) and wire your first standalone Producer/Worker project structure.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Queue, Worker, QueueEvents, concurrency, locks, and Redis configuration recommendations.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Understand the Lists, Hashes, and Sorted Sets that BullMQ uses under the hood to store jobs and queues.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">The classic explanation of why network uncertainty forces at-least-once systems to rely on idempotency keys.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (31/01/2017)</span><span class="lc-sub">Why decoupled background jobs must always be paired with active failure alerting and restoration drills.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Mô hình kiến trúc cốt lõi</span>
<h2>Mô hình Producer – Hàng đợi – Consumer: tách thời gian, đệm tải và đảm bảo giao hàng</h2>
<p class="lead">Trước khi đụng tới các tuỳ chọn của BullMQ hay dựng worker trong Docker, bạn cần nắm chắc một bức tranh kiến trúc duy nhất trong đầu: <strong>Producer (bên phát việc)</strong>, <strong>Queue (hàng đợi)</strong> và <strong>Consumer (bên tiêu thụ việc)</strong> chia trách nhiệm với nhau như thế nào. Bài này mổ xẻ ba trụ cột làm nên sức mạnh của mô hình — <strong>tách thời gian</strong>, <strong>đệm tải</strong> và <strong>đảm bảo giao hàng</strong> — rồi cho bạn tự tay kiểm chứng từng trụ cột bằng BullMQ 5, Redis và SQLite chạy thật trên máy mình.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Bài 10.1: API bất đồng bộ (202 Accepted)</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">Bài 10.2: Hàng đợi và worker</a>: hợp đồng phía HTTP (<code>202 Accepted</code>, <code>Location</code>, <code>Retry-After</code>, hỏi lại tiến độ) và thí nghiệm đưa việc xuất file CSV 2 phút ra khỏi tiến trình API. Bài này KHÔNG lặp lại hợp đồng HTTP 202 hay ví dụ xuất CSV — ta lùi ra một bước để giải phẫu <strong>mô hình kiến trúc Producer → Queue → Consumer</strong> ở mức tổng quát: vì sao tách thời gian, hấp thụ sóng tải đột biến và hiểu luật giao ít nhất một lần là nền móng của mọi hệ thống hàng đợi bạn sẽ gặp khi đi làm.</p></div>

<h3>1. Ba vai trò và một ranh giới: Producer, Queue, Consumer</h3>
<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a> bạn đã quen hình ảnh thanh treo phiếu order ở bếp nhà hàng, còn ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Bài 0.9</a> bạn thấy hậu quả khi nhồi việc nặng vào cùng một HTTP request. Để nhìn thật rõ ranh giới giữa ba thành phần ở mọi hệ thống (dù là BullMQ, RabbitMQ hay AWS SQS), hãy liên tưởng tới <strong>dãy tủ gửi đồ tự động (smart locker)</strong> ở sảnh chung cư:</p>
<ul>
  <li><strong>Producer (bên phát việc / người gửi):</strong> là anh giao hàng. Anh quét mã kiện hàng, bỏ vào ngăn tủ trống, nhận biên lai "đã gửi vào tủ" rồi phóng xe đi ngay trong vài giây. Anh không cần biết chủ nhà đang ở phòng, đang đi học hay đang ngủ. Trong Node.js, route Express hoặc một bộ kích hoạt lịch đóng vai Producer khi gọi <code>queue.add(...)</code>.</li>
  <li><strong>Queue / Broker (hàng đợi / trung gian lưu trữ):</strong> là dãy tủ có khoá. Tủ không mở gói hàng ra xem bên trong làm gì; việc duy nhất của nó là giữ kiện hàng an toàn <em>nằm ngoài</em> cả anh giao hàng lẫn chủ nhà, ghi sổ ngăn nào đang chờ (<code>wait</code>), ngăn nào đang được mở ra xử lý (<code>active</code>), ngăn nào đã xong. Trong khoá này, Redis kết hợp các script Lua nguyên tử của BullMQ đóng vai này.</li>
  <li><strong>Consumer / Worker (bên tiêu thụ việc / tiến trình làm việc):</strong> là chủ nhà rảnh lúc nào xuống quét mã mở tủ, lấy từng kiện (hoặc vài kiện song song), thực hiện công việc thật sự, rồi bấm nút xác nhận đã xong (<strong>ack — acknowledgment</strong>). Trong tài liệu kiến trúc hệ phân tán, vai này gọi chung là <em>consumer</em>; trong BullMQ và các thư viện chạy việc nền, người ta quen gọi tiến trình chạy consumer là <em>worker</em>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Producer</span><span class="lz-t">Tạo việc (job)</span><span class="lz-d">API Express kiểm tra dữ liệu, lưu trạng thái lõi vào PostgreSQL, rồi gọi <code>queue.add()</code> với một payload (phần dữ liệu mang theo của job) dạng JSON nhỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Bàn giao</span><span class="lz-t">Lưu bền vào Queue</span><span class="lz-d">BullMQ lưu thông tin job thành một hash và đẩy ID vào danh sách <code>wait</code> trong Redis, rồi trả về ngay cho Producer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Consumer</span><span class="lz-t">Nhận việc &amp; giữ khoá</span><span class="lz-d">Một Worker đang rảnh kéo ID job sang <code>active</code> và lấy một khoá có thời hạn để không worker nào khác tranh cùng việc đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Thực thi</span><span class="lz-t">Chạy tác vụ nặng</span><span class="lz-d">Worker gửi email, resize ảnh hoặc gọi API ngoài mà không hề giữ kết nối HTTP nào của người dùng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Ack / Nack</span><span class="lz-t">Xác nhận hoặc thử lại</span><span class="lz-d">Hàm xử lý trả về thành công ⇒ BullMQ đánh dấu <code>completed</code> (ack). Ném lỗi hoặc sập ⇒ thử lại hoặc chuyển sang <code>failed</code> — gọi là nack (negative acknowledgment — báo xử lý thất bại).</span></div>
</div>

<p>Nhìn rộng ra toàn hệ thống để thấy <strong>mỗi vai nằm ở đâu ngoài đời thật</strong> (chẳng hạn trên một VPS chạy Docker Compose như cuongthai.com):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng biên &amp; Producer</span><span class="lz-v">Trình duyệt / app → Cloudflare → nginx → container Express API. Đường phản hồi nhanh (tính bằng mili-giây); chỉ tạo job, tuyệt đối không ôm I/O chậm bên ngoài.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Queue / Broker</span><span class="lz-v">Tiến trình Redis riêng chứa các khoá BullMQ (hash, list, sorted set). Tách khỏi bộ nhớ của API và Worker — sống sót qua mọi lần khởi động lại code.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Consumer / Worker</span><span class="lz-v">Một hoặc nhiều container Node.js độc lập chạy <code>new Worker(...)</code>. Thêm/bớt số lượng theo độ dài hàng đợi mà không ảnh hưởng độ trễ API.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng đích (Downstream)</span><span class="lz-v">PostgreSQL, Cloudflare R2, máy chủ SMTP/SMS hoặc cổng LLM — được bảo vệ khỏi sốc tải nhờ giới hạn <code>concurrency</code> và cơ chế thử lại của Worker.</span></div>
</div>

<p>Một quy tắc cốt lõi chi phối cách tầng Worker vận hành là mô hình <strong>Competing Consumers (cạnh tranh tiêu thụ / point-to-point)</strong>: khi nhiều <code>Worker</code> cùng lắng nghe một hàng đợi, mỗi job chỉ được giao cho <strong>đúng một</strong> Worker đang rảnh để chia tải ngang chứ không nhân bản gửi cho tất cả. Nhờ vậy bạn có thể mở rộng từ 1 lên 5 Worker giống hệt nhau của cùng một service, nhưng tuyệt đối không để hai service khác nhau dùng chung một tên hàng đợi (nếu không service này sẽ "hút mất" việc của service kia); còn khi muốn phát một sự kiện cho nhiều service độc lập cùng nhận song song, hãy tách hàng đợi riêng cho từng service hoặc dùng Pub/Sub — Stream (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>).</p>

<p>Vì sao phải thêm một tầng trung gian thay vì để dịch vụ A gọi thẳng sang dịch vụ B qua HTTP? Hãy đối chiếu 4 kiểu <strong>ghép nối (coupling)</strong> giữa hai thành phần:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí ghép nối</th>
      <th>Gọi đồng bộ trực tiếp (HTTP / RPC)</th>
      <th>Producer → Queue → Consumer</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ghép nối thời gian</strong></td>
      <td>Bên gọi và bên nhận bắt buộc phải cùng sống, cùng nối mạng ở đúng một mili-giây.</td>
      <td>Producer có thể đẩy xong rồi tắt trước khi Consumer kịp bật; Consumer xử lý sau đó vài giây hay vài giờ đều được.</td>
    </tr>
    <tr>
      <td><strong>Ghép nối vị trí / địa chỉ</strong></td>
      <td>Bên gọi phải biết rõ URL, cổng hoặc địa chỉ bộ cân bằng tải của bên nhận.</td>
      <td>Producer chỉ cần biết <em>tên hàng đợi</em> (vd <code>labflow-checkin</code>), không cần biết phía sau có 1 hay 10 Worker và chúng nằm ở máy nào.</td>
    </tr>
    <tr>
      <td><strong>Ghép nối tốc độ</strong></td>
      <td>Tốc độ phản hồi của bên gọi bị kéo tụt theo mắt xích chậm nhất phía sau.</td>
      <td>Producer phản hồi theo tốc độ ghi Redis (vài ms); Consumer xả đều theo sức chịu đựng của tầng đích.</td>
    </tr>
    <tr>
      <td><strong>Bán kính ảnh hưởng khi hỏng</strong></td>
      <td>Tầng đích sập ⇒ mọi request của người dùng vỡ lỗi ngay lập tức.</td>
      <td>Tầng đích hoặc Worker sập ⇒ job xếp hàng nằm yên trong Queue chờ hệ thống hồi phục.</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Liên hệ ngay trên cuongthai.com:</strong> Trong CT Work (công cụ quản lý dự án trên cuongthai.com), các agent AI tham gia như thành viên nhóm và nhận việc bằng cơ chế <strong>lease</strong> (thuê việc có hạn, phải gửi nhịp tim <em>heartbeat</em>); một bộ quét chạy mỗi 60 giây kiểm tra lease hết hạn thì gắn cờ <code>Blocked</code> và báo người phụ trách. Đó chính là tư duy Producer–Queue–Consumer: người tạo task không ngồi chờ agent làm xong, và cơ chế thuê việc có hạn chặn việc một agent bị treo giữ chết task mãi mãi.</p></div>

<h3>2. Trụ cột 1 — Tách thời gian (Temporal Decoupling): Producer và Consumer không cần sống cùng lúc</h3>
<p><strong>Tách thời gian (temporal decoupling)</strong> nghĩa là vòng đời của Producer và vòng đời của Consumer hoàn toàn độc lập với nhau. Producer có thể đẩy việc ở thời điểm <code>T1</code> ngay giữa lúc toàn bộ container Worker đang tắt để deploy bản mới, thậm chí chính Producer cũng đóng kết nối sau đó. Tới thời điểm <code>T2</code>, Worker mới bật lên, nối vào cùng hàng đợi và hút sạch toàn bộ việc đang chờ mà không rớt một sự kiện nào.</p>
<p>Đi kèm với tách thời gian là <strong>tách không gian / địa chỉ (spatial decoupling)</strong>: mã nguồn Express (Producer) không cần <code>import</code> bất kỳ hàm xử lý nặng nào của Worker, cũng không phải sửa một dòng code nào khi bạn tăng từ 1 container Worker lên 5 container Worker. Hai bên chỉ cần thống nhất đúng hai thứ: <strong>địa chỉ Redis</strong> và <strong>tên hàng đợi + cấu trúc dữ liệu job</strong>.</p>
<p><strong>Nếu… thì sao?</strong> Hai câu hỏi thực tế cần nghĩ thông ngay lúc này:</p>
<ul>
  <li><em>Nếu toàn bộ Worker tắt 5 phút để nâng cấp container trong lúc sinh viên FPTU vẫn liên tục check-in vào phòng lab LabFlow thì sao?</em> Mọi thông báo check-in nằm gọn trong danh sách <code>bull:&lt;queue&gt;:wait</code> của Redis. Ngay khoảnh khắc Worker mới bật lên, hàng chờ được xả sạch.</li>
  <li><em>Nhưng nếu chính Redis (tầng Queue) chết đúng lúc Producer gọi <code>queue.add()</code> thì sao?</em> Tách thời gian cứu bạn khi <strong>Consumer</strong> chết, KHÔNG cứu được khi <strong>Broker</strong> chết. Nếu PostgreSQL đã lưu đơn đặt phòng xong mà bước gọi Redis ném lỗi mạng, thông báo đó sẽ mất trừ khi bạn nối hai nơi bằng mẫu <strong>Transactional Outbox</strong> (học sâu ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>).</li>
</ul>

<p>Hãy tự mắt kiểm chứng trụ cột tách thời gian bằng Demo 1. Producer đẩy 4 job cảnh báo check-in phòng lab của <strong>LabFlow Notify</strong> vào BullMQ khi <strong>chưa có bất kỳ Worker nào đang chạy</strong>, sau đó <strong>đóng hẳn kết nối Producer</strong>. Ta dùng <code>ioredis</code> soi thẳng khoá thật trong Redis khi cả Producer lẫn Consumer đều vắng mặt, chờ 300 ms giả lập khoảng trống deploy, rồi mới bật Consumer lên để hút việc.</p>

<p><em>Ghi chú chạy demo trên máy cá nhân:</em> Tiện ích <code>batRedisTam</code> được <code>import</code> trong 3 demo bên dưới chỉ là công cụ bật sẵn một <code>redis-server</code> tạm trên máy soạn (mọi output trong bài được đo trên macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; Node 22+ chạy trực tiếp tệp <code>.mjs</code> và <code>node:sqlite</code> không cần cờ từ Node 22.13+ / 23.4+). Vì người học trên web không có tệp nội bộ <code>cong-cu/redis-tam.mjs</code> (và <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> sẽ hướng dẫn cài Redis bằng Docker chi tiết), khi chép bất kỳ demo nào về thư mục riêng để chạy với Redis ở cổng <code>6379</code>: hãy chạy <code>npm i bullmq ioredis</code>, bỏ dòng <code>import</code>/gọi <code>batRedisTam</code> cùng <code>await r.tat()</code>, rồi đổi <code>port: r.port</code> thành <code>port: 6379</code>. Nếu chạy lặp lại nhiều lần trên cùng Redis <code>6379</code>, hãy xoá khoá cũ trước bằng <code>await producer.obliterate({ force: true })</code> (hoặc <code>await queue.obliterate({ force: true })</code>), hoặc đổi <code>QUEUE_NAME</code> để số <code>completed</code> của lần trước không bị cộng dồn.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-1-mo-hinh/01-tach-thoi-gian.mjs</span>
<span class="tok-comment">// Demo 1: Tách thời gian (Temporal Decoupling) — Producer đẩy job xong và đóng hoàn toàn khi chưa có Worker nào chạy;</span>
<span class="tok-comment">//         sau đó Worker mới bật lên và hút sạch toàn bộ job đang nằm yên trong Redis.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18611;
const QUEUE_NAME = 'labflow-checkin';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: tự thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const inspect = new Redis({ host: '127.0.0.1', port: r.port });
let producer, worker;

try {
  <span class="tok-comment">// BƯỚC 1: Producer tạo 4 job khi CHƯA CÓ BẤT KỲ WORKER NÀO đang chạy</span>
  producer = new Queue(QUEUE_NAME, { connection });
  const events = [
    { bookingId: 'BK-201', student: 'SE180101', lab: 'Lab-IoT-A' },
    { bookingId: 'BK-202', student: 'SE180205', lab: 'Lab-Net-B' },
    { bookingId: 'BK-203', student: 'SE180312', lab: 'Lab-IoT-A' },
    { bookingId: 'BK-204', student: 'SE180419', lab: 'Lab-AI-C' },
  ];

  const t0 = performance.now();
  for (const payload of events) {
    const job = await producer.add('checkin-alert', payload);
    console.log(&#96;[Producer] đã đẩy job#&#36;{job.id} (&#36;{payload.bookingId} -&gt; &#36;{payload.lab})&#96;);
  }
  const acceptMs = (performance.now() - t0).toFixed(1);
  console.log(&#96;[Producer] xong 4 job trong &#36;{acceptMs} ms (0 worker đang chạy)&#96;);

  <span class="tok-comment">// Đóng hẳn Producer — chứng minh Producer không cần sống tới lúc job được làm</span>
  await producer.close();
  producer = null;
  console.log('[Producer] đã đóng kết nối hoàn toàn.');

  <span class="tok-comment">// BƯỚC 2: Soi trực tiếp bên trong Redis khi không có cả Producer lẫn Worker</span>
  const keys = (await inspect.keys(&#96;bull:&#36;{QUEUE_NAME}:*&#96;)).sort();
  const waitType = await inspect.type(&#96;bull:&#36;{QUEUE_NAME}:wait&#96;);
  const waitLen = await inspect.llen(&#96;bull:&#36;{QUEUE_NAME}:wait&#96;);
  const firstJob = await inspect.hmget(&#96;bull:&#36;{QUEUE_NAME}:1&#96;, 'name', 'data');
  console.log(&#96;&#92;n[Redis] các khoá đang tồn tại (&#36;{keys.length}): &#36;{keys.join(', ')}&#96;);
  console.log(&#96;[Redis] bull:&#36;{QUEUE_NAME}:wait -&gt; type=&#36;{waitType}, llen=&#36;{waitLen}&#96;);
  console.log(&#96;[Redis] mẫu job#1 -&gt; name=&#36;{firstJob[0]}, data=&#36;{firstJob[1]}&#96;);

  <span class="tok-comment">// Giả lập khoảng trống thời gian (deploy / bảo trì worker)</span>
  console.log('&#92;n[Hệ thống] chờ 300 ms giả lập Worker đang tắt để deploy...');
  await sleep(300);

  <span class="tok-comment">// BƯỚC 3: Bật Consumer (Worker) lên sau khi Producer đã biến mất</span>
  let doneCount = 0;
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      await sleep(80);
      console.log(&#96;[Consumer] đã xử lý job#&#36;{job.id} (&#36;{job.data.bookingId}, SV &#36;{job.data.student})&#96;);
      doneCount += 1;
      if (doneCount === events.length) resolveAll();
      return { notified: true };
    },
    { connection, concurrency: 2 },
  );

  await allDone;
  await sleep(100); <span class="tok-comment">// chờ BullMQ hoàn tất cập nhật tập completed</span>

  const waitAfter = await inspect.llen(&#96;bull:&#36;{QUEUE_NAME}:wait&#96;);
  const completedAfter = await inspect.zcard(&#96;bull:&#36;{QUEUE_NAME}:completed&#96;);
  console.log(&#96;&#92;n[Redis sau khi Consumer hút xong] wait=&#36;{waitAfter}, completed=&#36;{completedAfter}&#96;);
} finally {
  if (worker) await worker.close();
  if (producer) await producer.close();
  inspect.disconnect();
  await r.tat();
}</code></pre>

<p>Chạy từ thư mục làm việc (yêu cầu Node 22+ và đã cài <code>redis-server</code> trên máy):</p>
<pre><code class="language-bash">node chay/job-0-1-mo-hinh/01-tach-thoi-gian.mjs</code></pre>

<div class="out">[Producer] đã đẩy job#1 (BK-201 -&gt; Lab-IoT-A)
[Producer] đã đẩy job#2 (BK-202 -&gt; Lab-Net-B)
[Producer] đã đẩy job#3 (BK-203 -&gt; Lab-IoT-A)
[Producer] đã đẩy job#4 (BK-204 -&gt; Lab-AI-C)
[Producer] xong 4 job trong 9.0 ms (0 worker đang chạy)
[Producer] đã đóng kết nối hoàn toàn.

[Redis] các khoá đang tồn tại (9): bull:labflow-checkin:1, bull:labflow-checkin:2, bull:labflow-checkin:3, bull:labflow-checkin:4, bull:labflow-checkin:events, bull:labflow-checkin:id, bull:labflow-checkin:marker, bull:labflow-checkin:meta, bull:labflow-checkin:wait
[Redis] bull:labflow-checkin:wait -&gt; type=list, llen=4
[Redis] mẫu job#1 -&gt; name=checkin-alert, data={"bookingId":"BK-201","student":"SE180101","lab":"Lab-IoT-A"}

[Hệ thống] chờ 300 ms giả lập Worker đang tắt để deploy...
[Consumer] đã xử lý job#1 (BK-201, SV SE180101)
[Consumer] đã xử lý job#2 (BK-202, SV SE180205)
[Consumer] đã xử lý job#3 (BK-203, SV SE180312)
[Consumer] đã xử lý job#4 (BK-204, SV SE180419)

[Redis sau khi Consumer hút xong] wait=0, completed=4</div>

<p>Đọc kỹ một lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn sẽ chênh vài mili-giây): Producer đẩy gọn cả 4 job trong <strong>9,0 ms</strong> lúc không có Worker nào sống. Khi Producer đã đóng kết nối hẳn, Redis vẫn giữ nguyên từng job trong một khoá hash (<code>bull:labflow-checkin:1..4</code>) và xếp ID của chúng trong một Redis <code>list</code> (<code>bull:labflow-checkin:wait</code>, <code>llen=4</code>). Sau 300 ms tắt Worker, Consumer vừa bật lên liền hút hết 4 job và đẩy chúng sang tập <code>completed</code> (<code>wait=0, completed=4</code>). Sang <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a> bạn sẽ soi chi tiết đủ mọi trạng thái còn lại trong Redis.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hiểu nhầm tách thời gian thành "đẩy xong là thôi, khỏi báo lại người dùng".</strong> Tách thời gian giải phóng luồng HTTP, nhưng KHÔNG miễn trách nhiệm cập nhật trạng thái cho giao diện. Nếu giao diện bấm "Xuất báo cáo" hay "Nộp ảnh minh chứng", nhận <code>202 Accepted</code> rồi im lặng suốt 8 giây trong lúc Worker chạy, người dùng sẽ tưởng web đơ và bấm đi bấm lại 5 lần. Luôn đi kèm cơ chế báo trạng thái rõ ràng: hiện spinner "Đang xử lý…", hỏi lại (polling), Server-Sent Events hoặc thông báo khi xong.</p></div>

<h3>3. Trụ cột 2 — Đệm tải (Load Leveling / Shock Absorber): biến cơn sóng thần thành dòng chảy đều</h3>
<p>Lưu lượng ngoài đời không bao giờ chảy đều tăm tắp. Đúng 8 giờ sáng thứ Hai, hàng chục sinh viên FPTU cùng mở LabFlow nộp ảnh check-in phòng lab trong vài giây; hay trên trang bán hàng, một đợt khuyến mãi làm lượng yêu cầu dựng đứng gấp mười lần bình thường. Đợt dồn cục đột ngột đó gọi là <strong>burst (đỉnh lưu lượng ngắn hạn)</strong>.</p>
<p>Hãy liên tưởng tới <strong>hồ điều tiết lũ / đập thuỷ điện</strong> (hoặc chiếc phễu rót dầu vào chai miệng hẹp). Nếu cơn mưa lớn 5 phút đổ thẳng xuống một ống dẫn nhỏ — như connection pool của PostgreSQL, API gửi email/SMS có hạn mức chặt, hay tác vụ resize ảnh bằng Sharp trên một VPS 6 GB RAM — ống dẫn sẽ vỡ ngay với lỗi HTTP <code>503</code>, <code>429 Too Many Requests</code> hoặc bị Linux giết vì tràn RAM (<code>Exited (137)</code>). Đặt hàng đợi ở giữa: hàng đợi đóng vai <strong>bộ giảm xóc (shock absorber)</strong>, hứng trọn cơn sóng trong vài mili-giây rồi để Consumer mở van xả đều đúng tốc độ mà tầng đích chịu nổi (<code>concurrency</code> và <code>limiter</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sóng tải (Burst)</span><span class="lz-t">120 job trong 2 giây</span><span class="lz-d">Tốc độ đổ vào đạt 60 job/giây — vượt xa ngưỡng chịu đựng trực tiếp của tầng đích.</span></div>
  <div class="lz-step"><span class="lz-k">Hồ đệm Queue</span><span class="lz-t">Độ sâu đỉnh ~104 job</span><span class="lz-d">Redis hứng toàn bộ 120 job vào danh sách <code>wait</code> trong vài ms; API vẫn trả lời mượt.</span></div>
  <div class="lz-step"><span class="lz-k">Van xả Consumer</span><span class="lz-t"><code>concurrency: 4</code></span><span class="lz-d">Mỗi ảnh mất 500 ms ⇒ tốc độ xả ổn định = 4 / 0,5 s = 8 job/giây.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng đích</span><span class="lz-t">0 lỗi quá tải</span><span class="lz-d">Tầng đích không bao giờ phải gánh quá 4 tác vụ cùng lúc; hàng đợi xả sạch sau ~15 giây.</span></div>
</div>

<p><strong>Phép tính ước lượng nhanh (back-of-the-envelope — bạn tự tính lại được):</strong></p>
<ul>
  <li><em>Giả định:</em> Một đợt burst đẩy vào <code>120</code> job xử lý ảnh minh chứng trong <code>2 giây</code> (tốc độ đến <code>λ_burst = 60 job/giây</code>). Một Worker đặt <code>concurrency = 4</code>, mỗi ảnh xử lý trung bình <code>0,5 giây</code> ⇒ năng lực xả tối đa <code>μ = 4 / 0,5 = 8 job/giây</code>.</li>
  <li><em>Độ sâu hàng đợi lúc đỉnh (peak queue depth):</em> Trong 2 giây cao điểm đó, Worker kịp xử lý <code>8 × 2 = 16</code> job, vậy đỉnh điểm sẽ có khoảng <code>120 - 16 = 104</code> job nằm chờ trong Redis.</li>
  <li><em>Thời gian xả sạch:</em> <code>120 / 8 = 15 giây</code> (nếu bật thêm 1 Worker giống hệt, thời gian xả giảm còn khoảng <code>7,5 giây</code>).</li>
  <li><em>Điều kiện sống còn:</em> Hàng đợi chỉ san phẳng được <strong>đỉnh ngắn hạn (burst)</strong>. Nếu tốc độ đổ vào <em>trung bình dài hạn</em> vẫn lớn hơn tổng năng lực xả của mọi Worker (<code>λ_tb &gt; μ</code>), hàng đợi sẽ <strong>không bao giờ</strong> cạn — nó phình mãi cho tới khi Redis hết RAM hoặc thông báo đến tay người dùng quá muộn.</li>
</ul>

<p>Cùng đo tận mắt bằng Demo 2. Ta giả lập một dịch vụ tạo ảnh thu nhỏ có <strong>trần chịu tải cứng là 3 tác vụ song song</strong> (tác vụ thứ 4 chen vào cùng lúc sẽ bị ném lỗi <code>OVERLOADED_503</code> ngay). Phần A bắn thẳng 18 yêu cầu cùng lúc bằng <code>Promise.allSettled</code>; Phần B đẩy nguyên 18 yêu cầu đó qua BullMQ và để Worker xả đều với <code>concurrency: 3</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-1-mo-hinh/02-dem-tai.mjs</span>
<span class="tok-comment">// Demo 2: Đệm tải (Load Leveling) — So sánh bắn thẳng đợt burst 18 yêu cầu vào dịch vụ chỉ chịu tối đa 3 tác vụ đồng thời</span>
<span class="tok-comment">//         vs đẩy qua BullMQ Queue và để Worker xả đều với concurrency = 3.</span>
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18612;
const QUEUE_NAME = 'labflow-thumbs';
const TOTAL_BURST = 18;
const DOWNSTREAM_CAP = 3;
const TASK_MS = 100;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: tự thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

<span class="tok-comment">// Giả lập dịch vụ xử lý ảnh/API ngoài chỉ chịu tối đa DOWNSTREAM_CAP tác vụ song song</span>
function createDownstream() {
  let inFlight = 0;
  let peakInFlight = 0;
  let ok = 0;
  let overloaded = 0;

  async function processPhoto(photoId) {
    inFlight += 1;
    if (inFlight &gt; peakInFlight) peakInFlight = inFlight;
    if (inFlight &gt; DOWNSTREAM_CAP) {
      overloaded += 1;
      inFlight -= 1;
      throw new Error(&#96;OVERLOADED_503 (&#36;{photoId}: vượt trần &#36;{DOWNSTREAM_CAP} tác vụ đồng thời)&#96;);
    }
    try {
      await sleep(TASK_MS);
      ok += 1;
      return { photoId, status: 'resized' };
    } finally {
      inFlight -= 1;
    }
  }

  return { processPhoto, stats: () =&gt; ({ peakInFlight, ok, overloaded }) };
}

<span class="tok-comment">// PHẦN A: Không có hàng đợi — bắn thẳng đợt burst 18 yêu cầu cùng lúc</span>
console.log(&#96;=== PHẦN A: Bắn thẳng &#36;{TOTAL_BURST} yêu cầu (trần dịch vụ = &#36;{DOWNSTREAM_CAP}) ===&#96;);
const directSvc = createDownstream();
const tDirect = performance.now();
await Promise.allSettled(
  Array.from({ length: TOTAL_BURST }, (_, i) =&gt; directSvc.processPhoto(&#96;IMG-&#36;{i + 1}&#96;)),
);
const directMs = (performance.now() - tDirect).toFixed(1);
const sA = directSvc.stats();
console.log(&#96;[Không queue] peakInFlight=&#36;{sA.peakInFlight}, thành công=&#36;{sA.ok}/&#36;{TOTAL_BURST}, vỡ 503=&#36;{sA.overloaded}, tổng=&#36;{directMs} ms&#96;);

<span class="tok-comment">// PHẦN B: Qua BullMQ Queue làm bộ đệm tải — Worker xả đều đúng concurrency = 3</span>
console.log(&#96;&#92;n=== PHẦN B: Đệm tải bằng BullMQ (Worker concurrency = &#36;{DOWNSTREAM_CAP}) ===&#96;);
const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
let queue, worker;

try {
  queue = new Queue(QUEUE_NAME, { connection });
  const queuedSvc = createDownstream();

  <span class="tok-comment">// Producer hứng trọn cơn sóng 18 yêu cầu vào hàng đợi</span>
  const tPush = performance.now();
  await queue.addBulk(
    Array.from({ length: TOTAL_BURST }, (_, i) =&gt; ({
      name: 'resize-evidence',
      data: { photoId: &#96;IMG-&#36;{i + 1}&#96; },
    })),
  );
  const acceptMs = (performance.now() - tPush).toFixed(1);
  const countsBefore = await queue.getJobCounts('wait', 'active');
  console.log(&#96;[Producer] hứng xong &#36;{TOTAL_BURST} job trong &#36;{acceptMs} ms (độ sâu hàng đợi lúc đỉnh: wait=&#36;{countsBefore.wait})&#96;);

  let finished = 0;
  let resolveDrain;
  const drained = new Promise((res) =&gt; { resolveDrain = res; });
  const tDrain = performance.now();

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      try {
        return await queuedSvc.processPhoto(job.data.photoId);
      } finally {
        finished += 1;
        if (finished === TOTAL_BURST) resolveDrain();
      }
    },
    { connection, concurrency: DOWNSTREAM_CAP },
  );
  worker.on('failed', (_job, err) =&gt; console.log('  [Worker lỗi]', err.message));

  await drained;
  const drainMs = (performance.now() - tDrain).toFixed(1);
  await sleep(50);
  const sB = queuedSvc.stats();
  console.log(&#96;[Có queue]    peakInFlight=&#36;{sB.peakInFlight}, thành công=&#36;{sB.ok}/&#36;{TOTAL_BURST}, vỡ 503=&#36;{sB.overloaded}, xả sạch trong=&#36;{drainMs} ms&#96;);
} finally {
  if (worker) await worker.close();
  if (queue) await queue.close();
  await r.tat();
}</code></pre>

<pre><code class="language-bash">node chay/job-0-1-mo-hinh/02-dem-tai.mjs</code></pre>

<div class="out">=== PHẦN A: Bắn thẳng 18 yêu cầu (trần dịch vụ = 3) ===
[Không queue] peakInFlight=4, thành công=3/18, vỡ 503=15, tổng=100.7 ms

=== PHẦN B: Đệm tải bằng BullMQ (Worker concurrency = 3) ===
[Producer] hứng xong 18 job trong 8.5 ms (độ sâu hàng đợi lúc đỉnh: wait=18)
[Có queue]    peakInFlight=3, thành công=18/18, vỡ 503=0, xả sạch trong=615.8 ms</div>

<p>Nhìn con số đo thật trong một lần chạy (trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ khác nhẹ vài ms):</p>
<ul>
  <li><strong>Không có hàng đợi (Phần A):</strong> Chỉ <code>3/18</code> lọt qua; <strong>15 trên 18 yêu cầu đập vào trần và vỡ 503</strong> (chú ý <code>peakInFlight=4</code> vì mỗi yêu cầu vượt trần thứ 4 chạm ngưỡng là bị hất văng ngay).</li>
  <li><strong>Đệm tải qua BullMQ (Phần B):</strong> Producer hứng gọn 18 job trong <strong>8,5 ms</strong> (<code>wait=18</code>), sau đó Worker xả thành đúng 6 đợt × 3 tác vụ (ước lượng <code>18 / 3 × 100 ms ≈ 600 ms</code>, đo thật <code>615,8 ms</code>), <code>peakInFlight=3</code> không bao giờ vượt ngưỡng, <strong>thành công trọn vẹn 18/18, 0 lỗi 503</strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi hàng đợi là "thùng không đáy" mà quên độ trễ chờ (wait latency) và chính sách đẩy khoá của Redis.</strong> Hàng đợi che được quá tải trước mắt Producer, nhưng nếu tốc độ đến vượt tốc độ xả kéo dài cả tiếng, một email OTP hay xác nhận đặt phòng sẽ nằm chờ 40 phút trong <code>wait</code> — tới tay người dùng thì đã hết hạn. Tệ hơn, nếu bạn dùng chung Redis làm cache đặt <code>maxmemory-policy allkeys-lru</code>, lúc đầy RAM Redis sẽ âm thầm xoá bớt khoá job đang chờ! Luôn chạy BullMQ trên Redis đặt <code>maxmemory-policy noeviction</code> (xem <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>) và áp dụng <strong>backpressure (áp lực ngược — giới hạn hoặc từ chối bớt ở Producer)</strong> khi hàng đợi vượt ngưỡng an toàn.</p></div>

<h3>4. Trụ cột 3 — Đảm bảo giao hàng (Delivery Guarantees): At-most-once, At-least-once và huyền thoại Exactly-once</h3>
<p>Một khi công việc đi qua ranh giới mạng từ Producer → Queue → Consumer, lỗi có thể xảy ra ở <em>bất kỳ</em> dòng lệnh nào. Vì thế mọi hệ thống hàng đợi đều phải chọn một <strong>cam kết giao hàng (delivery guarantee)</strong> rõ ràng — nói cho lập trình viên biết một job sẽ được đưa tới Consumer bao nhiêu lần khi có sự cố:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">At-most-once (tối đa một lần — bắn rồi quên)</div><div class="lz-nsub">Giống loa phát thanh ở phường: ai đang bật máy ngay lúc đó thì nghe, ai tắt máy thì mất luôn không nhắc lại. Nhanh nhất, không bao giờ chạy trùng, nhưng <strong>có thể mất việc</strong>. Ví dụ: Redis Pub/Sub (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1</a>) hoặc gọi hàm async bỏ <code>await</code> trong RAM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">At-least-once (ít nhất một lần — mặc định của BullMQ)</div><div class="lz-nsub">Giống gửi thư bảo đảm cần ký nhận (ack). Hàng đợi giữ job cho tới khi Consumer xác nhận đã làm xong. Nếu Consumer làm xong bước gọi bên ngoài nhưng sập ngay trước khi kịp gửi ack, hàng đợi sẽ giao lại cho Consumer khác. Không mất việc đã lưu, nhưng <strong>CHẮC CHẮN sẽ có lúc chạy trùng</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Effectively-once (tương đương đúng một lần) = At-least-once + Consumer Idempotent</div><div class="lz-nsub">"Exactly-once" thuần tuý ở tầng mạng giữa hai hệ thống độc lập gần như bất khả thi (vì không bao giờ chắc 100% gói tin ack không bị rớt). Ngoài đời thật, người ta đạt kết quả tương đương bằng công thức vàng: <strong>hàng đợi giao ít nhất một lần + Consumer chịu được chạy lặp</strong> (dùng ràng buộc <code>UNIQUE</code> trong CSDL hoặc idempotency key).</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Cấp độ đảm bảo</th>
      <th>Có thể mất việc?</th>
      <th>Có thể chạy trùng?</th>
      <th>Dùng cho việc gì?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>At-most-once</strong></td>
      <td>Có</td>
      <td>Không</td>
      <td>Trạng thái "đang gõ…", số liệu theo dõi tức thời, sự kiện mất một nhịp cũng không sao.</td>
    </tr>
    <tr>
      <td><strong>At-least-once</strong></td>
      <td>Không (khi broker đã lưu)</td>
      <td>Có (khi sập, hết hạn khoá, hoặc retry)</td>
      <td>Mặc định của BullMQ, RabbitMQ, AWS SQS — nền tảng cho hầu hết việc nghiệp vụ.</td>
    </tr>
    <tr>
      <td><strong>Effectively-once</strong> (At-least-once + Idempotent)</td>
      <td>Không</td>
      <td>Giao ≥ 1 lần, nhưng <strong>tác động thật chỉ xảy ra 1 lần</strong></td>
      <td>Thanh toán, xác nhận đặt phòng, duyệt mượn thiết bị, trừ kho, gửi hoá đơn.</td>
    </tr>
  </tbody>
</table>

<p>Vì sao trùng việc vẫn xảy ra ngay cả khi code của bạn không hề có bug logic? Hãy soi đúng khe hở giữa bước <em>thực hiện tác vụ</em> và bước <em>gửi ack về Redis</em>: Worker vừa ghi xong vào PostgreSQL (hoặc vừa gọi xong cổng gửi email), đúng 1 mili-giây sau container bị giết hoặc rớt mạng trước khi BullMQ nhận được tín hiệu hoàn tất. Đứng từ góc nhìn của Redis, khoá job hết hạn (hoặc phiên xử lý báo lỗi), nên BullMQ làm đúng trách nhiệm: giao lại job đó một lần nữa. Bạn sẽ học kỹ cơ chế khoá treo (stalled job) ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a> và toàn bộ kỹ thuật viết job idempotent ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Chương 3</a>.</p>

<p>Demo 3 tái hiện đúng khe hở "đã làm xong side-effect (tác động thực tế ra bên ngoài như ghi CSDL, gửi email, trừ tiền) nhưng mất kết nối ngay trước bước ack" trên BullMQ 5.81.6 kết hợp <code>node:sqlite</code> (<code>DatabaseSync</code> — dùng thẳng không cần cờ từ Node 22.13 / 23.4). Cả hai job duyệt mượn thiết bị LabFlow đều gặp sự cố mạng sau khi ghi sổ ở lần giao 1, khiến BullMQ giao lại lần 2. Hãy đối chiếu bảng không có khoá <code>UNIQUE</code> (<code>dispatch_unsafe</code>) với bảng có chốt <code>UNIQUE(req_id)</code> (<code>dispatch_safe</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-1-mo-hinh/03-dam-bao-giao-hang.mjs</span>
<span class="tok-comment">// Demo 3: Đảm bảo giao hàng (At-least-once vs Effectively-once)</span>
<span class="tok-comment">//         Mô phỏng sự cố kinh điển: Consumer đã thực hiện side-effect nhưng rớt mạng trước khi kịp ack về hàng đợi.</span>
<span class="tok-comment">//         BullMQ giao lại lần 2 -&gt; So sánh Consumer KHÔNG idempotent (ghi trùng 2 lần) vs CÓ ràng buộc UNIQUE (đúng 1 lần).</span>
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18613;
const QUEUE_NAME = 'labflow-dispatch';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: tự thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE dispatch_unsafe (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    req_id TEXT NOT NULL,
    equipment TEXT NOT NULL,
    attempt INTEGER NOT NULL
  );
  CREATE TABLE dispatch_safe (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    req_id TEXT NOT NULL UNIQUE,
    equipment TEXT NOT NULL,
    attempt INTEGER NOT NULL
  );
&#96;);

const insertUnsafe = db.prepare('INSERT INTO dispatch_unsafe (req_id, equipment, attempt) VALUES (?, ?, ?)');
const insertSafe = db.prepare('INSERT OR IGNORE INTO dispatch_safe (req_id, equipment, attempt) VALUES (?, ?, ?)');

const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
let queue, worker;

try {
  queue = new Queue(QUEUE_NAME, { connection });
  let completedJobs = 0;
  let resolveDone;
  const bothDone = new Promise((res) =&gt; { resolveDone = res; });

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      const attemptNo = job.attemptsMade + 1;
      const { mode, reqId, equipment } = job.data;

      if (mode === 'unsafe') {
        insertUnsafe.run(reqId, equipment, attemptNo);
        console.log(&#96;[Unsafe | lần giao &#36;{attemptNo}] đã gửi phiếu duyệt &#36;{reqId} (&#36;{equipment}) -&gt; ghi vào bảng dispatch_unsafe&#96;);
      } else {
        const res = insertSafe.run(reqId, equipment, attemptNo);
        if (res.changes === 0) {
          console.log(&#96;[Safe   | lần giao &#36;{attemptNo}] phát hiện &#36;{reqId} ĐÃ xử lý trước đó (UNIQUE chặn trùng) -&gt; bỏ qua side-effect&#96;);
        } else {
          console.log(&#96;[Safe   | lần giao &#36;{attemptNo}] đã gửi phiếu duyệt &#36;{reqId} (&#36;{equipment}) -&gt; ghi 1 dòng duy nhất vào dispatch_safe&#96;);
        }
      }

      <span class="tok-comment">// Ở lần giao đầu tiên, giả lập rớt mạng/sập ngay SAU khi đã thực hiện side-effect nhưng TRƯỚC khi kịp ack</span>
      if (job.attemptsMade === 0) {
        console.log(&#96;  -&gt; [Sự cố mạng] mất kết nối ngay trước bước ack cho &#36;{reqId}! BullMQ sẽ giao lại.&#96;);
        throw new Error('ACK_LOST_AFTER_SIDE_EFFECT');
      }

      completedJobs += 1;
      if (completedJobs === 2) resolveDone();
      return { reqId, delivered: true };
    },
    { connection, concurrency: 1 },
  );

  const retryOpts = { attempts: 2, backoff: { type: 'fixed', delay: 150 } };
  await queue.add('approve-equipment', { mode: 'unsafe', reqId: 'REQ-402', equipment: 'Oscilloscope-04' }, retryOpts);
  await queue.add('approve-equipment', { mode: 'safe', reqId: 'REQ-403', equipment: 'LogicAnalyzer-09' }, retryOpts);

  await bothDone;
  await sleep(100);

  const unsafeRows = db.prepare('SELECT id, req_id, equipment, attempt FROM dispatch_unsafe').all();
  const safeRows = db.prepare('SELECT id, req_id, equipment, attempt FROM dispatch_safe').all();

  console.log('&#92;n=== KẾT QUẢ TRONG SỔ SQLITE ===');
  console.log(&#96;dispatch_unsafe (không idempotent): &#36;{unsafeRows.length} dòng -&gt; &#36;{JSON.stringify(unsafeRows)}&#96;);
  console.log(&#96;dispatch_safe   (có UNIQUE)       : &#36;{safeRows.length} dòng -&gt; &#36;{JSON.stringify(safeRows)}&#96;);
} finally {
  if (worker) await worker.close();
  if (queue) await queue.close();
  db.close();
  await r.tat();
}</code></pre>

<pre><code class="language-bash">node chay/job-0-1-mo-hinh/03-dam-bao-giao-hang.mjs</code></pre>

<div class="out">[Unsafe | lần giao 1] đã gửi phiếu duyệt REQ-402 (Oscilloscope-04) -&gt; ghi vào bảng dispatch_unsafe
  -&gt; [Sự cố mạng] mất kết nối ngay trước bước ack cho REQ-402! BullMQ sẽ giao lại.
[Safe   | lần giao 1] đã gửi phiếu duyệt REQ-403 (LogicAnalyzer-09) -&gt; ghi 1 dòng duy nhất vào dispatch_safe
  -&gt; [Sự cố mạng] mất kết nối ngay trước bước ack cho REQ-403! BullMQ sẽ giao lại.
[Unsafe | lần giao 2] đã gửi phiếu duyệt REQ-402 (Oscilloscope-04) -&gt; ghi vào bảng dispatch_unsafe
[Safe   | lần giao 2] phát hiện REQ-403 ĐÃ xử lý trước đó (UNIQUE chặn trùng) -&gt; bỏ qua side-effect

=== KẾT QUẢ TRONG SỔ SQLITE ===
dispatch_unsafe (không idempotent): 2 dòng -&gt; [{"id":1,"req_id":"REQ-402","equipment":"Oscilloscope-04","attempt":1},{"id":2,"req_id":"REQ-402","equipment":"Oscilloscope-04","attempt":2}]
dispatch_safe   (có UNIQUE)       : 1 dòng -&gt; [{"id":1,"req_id":"REQ-403","equipment":"LogicAnalyzer-09","attempt":1}]</div>

<p>Output trên chốt lại nguyên lý quan trọng nhất khi lập trình việc chạy nền: <strong>BullMQ đã làm tròn bổn phận với cả hai job</strong> khi giao lại lần 2 lúc ack bị mất. Sự khác biệt giữa dữ liệu hỏng (2 dòng cho <code>REQ-402</code>) và dữ liệu sạch tuyệt đối (1 dòng cho <code>REQ-403</code>) nằm hoàn toàn ở chốt chặn idempotent bên phía Consumer.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng đặt <code>jobId</code> duy nhất trong BullMQ là đã chống được chạy trùng tác vụ.</strong> Tham số <code>jobId: 'req-402'</code> chỉ ngăn Producer <em>đẩy thêm bản sao thứ hai</em> khi job đó còn nằm trong Redis. Nó KHÔNG ngăn <em>chính job đó</em> chạy lại lần hai khi Worker sập giữa chừng, hết hạn khoá <code>lockDuration</code> (stalled), hay retry do mất ack. Chống trùng ở Producer (deduplication) và chịu chạy lặp ở Consumer (idempotency) là hai lớp bảo vệ riêng — bạn cần cả hai (chi tiết ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p></div>

<h3>5. Sự cố thật, góc nhìn kẻ xấu và ranh giới của mô hình</h3>
<p>Hầu như mọi sự cố lớn liên quan tới hàng đợi ngoài đời đều bắt nguồn từ việc hổng một trong ba trụ cột vừa học:</p>
<ul>
  <li><strong>Thiếu tách thời gian (cuongthai.com):</strong> Cloudflare cắt đứt các HTTP request chờ quá ~100–125 giây (lỗi <code>524</code>). Mọi tác vụ AI chạy lâu hoặc tổng hợp báo cáo nặng nếu để chung trong vòng đời request đều bị chặn ngang ở proxy biên — bắt buộc phải chuyển sang stream hoặc hàng đợi chạy nền.</li>
  <li><strong>Có xếp hàng nhưng thiếu chốt idempotent ở consumer (phát hành app desktop cuongthai.com, ngày 19–20/08/2026):</strong> Nhiều phiên làm việc cùng bấm phát hành; cấu hình <code>concurrency:</code> của GitHub Actions chỉ đóng vai trò <em>xếp hàng</em> (đệm tải) chứ không chặn công việc trùng. Hậu quả là 11 lần tăng số phiên bản trong 4,5 giờ, có phiên bản tăng rồi không bao giờ được công bố, và một phiên bản bị dựng hai lượt chồng lên nhau. Cách sửa triệt để là một script phát hành duy nhất kiểm "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố", kèm chốt thứ hai ngay trong workflow chặn dựng đè.</li>
  <li><strong>Tách thời gian nhưng thiếu giám sát consumer (GitLab.com, 31/01/2017):</strong> Sau sự cố một quản trị viên xoá nhầm dữ liệu trên máy chính, đội ngũ phát hiện job sao lưu <code>pg_dump</code> định kỳ đã hỏng âm thầm vì lệch phiên bản và email báo lỗi bị từ chối bởi DMARC (theo postmortem chính thức trên <code>about.gitlab.com</code>, 10/02/2017). Tách thời gian đồng nghĩa mất phản hồi tức thì — nên cảnh báo cả khi job lỗi lẫn khi job <em>im lặng không chạy</em> là bắt buộc.</li>
  <li><strong>Chấp nhận At-least-once là quy luật (Stripe Engineering, 2017):</strong> Trong bài blog kỹ thuật chính thức về idempotency key (<code>stripe.com/blog/idempotency</code>), nguyên tắc cốt lõi là: mạng luôn có thể đứt đúng khe giữa bước thực thi và bước xác nhận, nên đầu gửi phải đính kèm idempotency key và đầu nhận phải đảm bảo xử lý lặp vẫn cho ra đúng một kết quả duy nhất.</li>
</ul>

<p><strong>Góc nhìn kẻ xấu — mô hình Producer–Queue–Consumer bị lợi dụng thế nào và cách phòng:</strong></p>
<ul>
  <li><strong>Bơm ngập hàng đợi / khuếch đại tài nguyên (Queue Flooding):</strong> Vì Producer trả <code>202 Accepted</code> cực nhanh (5–10 ms) trong khi Consumer phía sau phải tốn vài giây CPU xử lý ảnh hoặc tốn tiền gọi cổng LLM, kẻ xấu chỉ cần gửi loạt request rẻ tiền để nhồi hàng chục nghìn job, làm phình RAM Redis và đẩy thời gian chờ của người dùng thật lên hàng giờ. <em>Cách phòng:</em> giới hạn tần suất (rate limit) theo tài khoản và IP ngay tại Producer (như cuongthai.com chặn số câu hỏi AI theo phút/ngày/IP), đồng thời tách hàng đợi riêng giữa tác vụ nhẹ ưu tiên cao với tác vụ nặng (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>).</li>
  <li><strong>Nhồi payload khổng lồ vào hàng đợi (Oversized Payload):</strong> Đẩy cả chuỗi base64 ảnh nhiều MB hoặc JSON khổng lồ thẳng vào <code>job.data</code> khiến RAM Redis cạn rất nhanh. <em>Cách phòng:</em> kiểm tra schema chặt ở Producer, đẩy file nhị phân lên kho lưu trữ đối tượng (Cloudflare R2) và chỉ đưa ID/khoá tham chiếu nhẹ vào job (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>).</li>
  <li><strong>Khai thác lệch trạng thái giữa Producer và Consumer (Stale Authorization):</strong> Người dùng bấm tạo việc rồi ngay lập tức huỷ đơn hoặc bị khoá tài khoản trước khi Worker kịp chạy. Nếu Consumer tin mù quáng vào các trường cũ trong <code>job.data</code>, nó sẽ thực thi hành động đáng lẽ đã bị chặn. <em>Cách phòng:</em> chỉ truyền ID trong job và luôn đọc lại trạng thái/quyền mới nhất từ PostgreSQL trong Consumer trước khi tạo side-effect.</li>
</ul>

<p>Dưới đây là cách tách ranh giới Producer–Consumer sạch sẽ trong một dự án Node.js + Express + Prisma thật (đoạn này chỉ để minh hoạ, không chạy trong bài vì cần máy chủ Express và PostgreSQL thật; hành vi đẩy hàng đợi và chốt idempotent tương đương đã chạy thật ở Demo 1–3 phía trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// api/routes/bookings.mjs — Tiến trình PRODUCER (đường HTTP nhanh, không I/O chậm)</span>
app.post('/api/v1/bookings/:id/approve', requireAuth, rateLimitPerUser, async (req, res) =&gt; {
  const booking = await prisma.booking.update({
    where: { id: req.params.id, status: 'PENDING' },
    data: { status: 'APPROVED', approvedBy: req.user.id },
  });

  <span class="tok-comment">// Chỉ đẩy ID + phiên bản schema — không nhét cả object lớn hay file ảnh</span>
  await notifyQueue.add(
    'booking-approved',
    { bookingId: booking.id, schemaVersion: 1, correlationId: req.id },
    { attempts: 5, backoff: { type: 'exponential', delay: 2000 } },
  );

  <span class="tok-comment">// Bản thân thao tác duyệt đơn đã lưu xong trong PostgreSQL -&gt; trả 200 OK</span>
  <span class="tok-comment">// (Chỉ trả 202 Accepted kèm URL theo dõi job khi chính thao tác nghiệp vụ chạy bất đồng bộ ở Worker)</span>
  return res.status(200).json({ bookingId: booking.id, status: 'APPROVED' });
});

<span class="tok-comment">// worker/notify-worker.mjs — Tiến trình CONSUMER (container riêng, mở rộng độc lập)</span>
const worker = new Worker(
  'labflow-notify',
  async (job) =&gt; {
    <span class="tok-comment">// Đọc lại trạng thái mới nhất từ PostgreSQL (chống payload cũ/hết quyền)</span>
    const booking = await prisma.booking.findUnique({ where: { id: job.data.bookingId } });
    if (!booking || booking.status !== 'APPROVED') return { skipped: 'status_changed' };

    <span class="tok-comment">// Kiểm tra trạng thái đã gửi (SENT) trước khi gọi SMTP</span>
    const idempotencyKey = 'booking-approved:' + booking.id;
    const existing = await prisma.notificationLog.findUnique({ where: { idempotencyKey } });
    if (existing?.status === 'SENT') return { skipped: 'already_sent' };

    <span class="tok-comment">// Truyền cùng idempotencyKey sang dịch vụ gửi thư; nếu SMTP lỗi tạm thời, BullMQ sẽ retry bình thường</span>
    await sendApprovalEmail(booking, { idempotencyKey });

    <span class="tok-comment">// Chỉ ghi nhận SENT vào PostgreSQL sau khi gửi thành công</span>
    await prisma.notificationLog.upsert({
      where: { idempotencyKey },
      create: { idempotencyKey, bookingId: booking.id, status: 'SENT' },
      update: { status: 'SENT' },
    });
    return { sent: true };
  },
  { connection, concurrency: 4 },
);</code></pre>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đặt tên hàng đợi và phân chủ sở hữu rõ ràng:</strong> Đặt theo quy ước <code>&lt;miền-nghiệp-vụ&gt;-&lt;mục-đích&gt;</code> (vd <code>labflow-notify</code>, <code>labflow-media</code>) và mỗi hàng đợi thuộc quyền một nhóm Consumer duy nhất. Không để hai service không liên quan dùng chung một tên hàng đợi rồi tranh nhau hút job.</li>
  <li><strong>Kỷ luật hợp đồng dữ liệu job (payload contract):</strong> Coi <code>job.data</code> nghiêm ngặt như hợp đồng API. Chỉ truyền ID, <code>schemaVersion</code> và <code>correlationId</code> để lần vết xuyên từ log HTTP sang log Worker. Khi đổi cấu trúc dữ liệu lúc deploy, luôn nâng cấp Consumer đọc được cả dạng cũ lẫn mới trước khi cho Producer đẩy dạng mới (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
  <li><strong>Bộ 3 câu hỏi bắt buộc khi review PR có job mới:</strong> Trước khi gộp code, kỹ sư senior luôn hỏi: (1) <em>Nếu Worker tắt 10 phút thì sao?</em> (tách thời gian), (2) <em>Nếu lưu lượng vọt gấp 10 lần trong 1 phút thì sao?</em> (đệm tải &amp; backpressure), và (3) <em>Nếu hàm xử lý này chạy 2 lần liên tiếp cho cùng một đầu vào thì sao?</em> (an toàn At-least-once).</li>
  <li><strong>Giám sát 3 chỉ số sống còn &amp; runbook job chết:</strong> Theo dõi <strong>queue depth</strong> (số job đang chờ trong <code>wait</code>), <strong>tuổi của job chờ lâu nhất (oldest waiting job age)</strong> — chỉ số này thường nhạy hơn tổng số job vì 50 job nhỏ không đáng sợ bằng 1 job chờ 20 phút — và <strong>tỷ lệ job failed / dead-letter</strong> kèm quy trình (runbook) soi lỗi và chạy lại có kiểm soát.</li>
  <li><strong>Tách tiến trình khi deploy (graceful shutdown):</strong> Chạy API (Producer) và Worker (Consumer) ở container riêng trong Docker Compose / Kubernetes. Khi nhận <code>SIGTERM</code> lúc deploy, Worker gọi <code>await worker.close()</code> để thôi nhận việc mới, làm nốt việc đang giữ rồi mới thoát êm — tránh biến job đang làm dở thành stalled job.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Cấp OJT / Intern — FPT Software] "Giải thích ngắn gọn mô hình Producer – Queue – Consumer. Tại sao không dùng luôn một mảng trong RAM của server Express thay cho Redis + BullMQ?"</strong>
    <p><em>Câu trả lời mẫu:</em> Producer tạo việc rồi trả lời nhanh, Queue lưu trữ việc bền vững nằm ngoài ứng dụng, còn Consumer rút việc ra xử lý theo tốc độ phù hợp. Một mảng trong RAM sẽ bay sạch ngay khi tiến trình Node khởi động lại hoặc crash (mất toàn bộ job đang chờ), không chia sẻ được giữa nhiều container API sau nginx, và tranh chung event loop lẫn bộ nhớ với luồng xử lý HTTP.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu bạn chạy 2 container Express sau nginx mà dùng mảng trong RAM thì điều gì vỡ đầu tiên?" (Container A giữ job trong RAM nên Container B không thấy trạng thái khi client hỏi lại, và chỉ cần restart Container A là mất một nửa số job đang chờ.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ nói "vì Redis nhanh hơn" — thực tế mảng JS trong RAM còn nhanh hơn gọi mạng sang Redis! Lý do thật sự là <strong>sống sót qua restart, chia sẻ liên tiến trình và mở rộng độc lập</strong>.</p>
  </li>
  <li><strong>[Cấp Junior 1–2 năm] "Hàng đợi giúp đệm tải (load leveling), vậy nếu lượng request đổ vào cứ cao hơn sức xử lý của Worker suốt cả ngày thì hàng đợi có cứu được hệ thống không?"</strong>
    <p><em>Câu trả lời mẫu:</em> Không. Hàng đợi chỉ là bộ giảm xóc cho <em>đỉnh tải ngắn hạn (burst)</em>, không tự đẻ ra năng lực xử lý. Nếu tốc độ đến trung bình dài hạn vượt tổng tốc độ xả (<code>λ &gt; μ</code>), độ dài hàng đợi sẽ phình vô hạn, thời gian chờ tăng vọt khiến job bị quá hạn nghiệp vụ, và cuối cùng Redis chạm trần RAM. Phải kết hợp thêm Worker (scale ngang), tối ưu tầng đích, và đặt áp lực ngược (backpressure: rate limit / từ chối bớt ở Producer).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Chỉ số nào báo động sớm nhất trước khi Redis đầy RAM?" (<em>Tuổi của job chờ lâu nhất</em> tăng liên tục kèm khoảng cách dương kéo dài giữa tốc độ đẩy vào và tốc độ hoàn thành.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Tưởng rằng "cứ đặt hàng đợi vào giữa là hệ thống không bao giờ sập".</p>
  </li>
  <li><strong>[Cấp Junior–Mid 1–2 năm] "Phân biệt At-most-once, At-least-once và Exactly-once. BullMQ thuộc loại nào và khi viết Consumer bạn phải làm gì?"</strong>
    <p><em>Câu trả lời mẫu:</em> At-most-once có thể mất việc nhưng không trùng; At-least-once đảm bảo việc đã lưu sẽ được giao cho tới khi có ack, nên khi crash hoặc hết hạn khoá việc có thể chạy lại; Exactly-once thuần tuý qua mạng giữa hai hệ thống độc lập gần như bất khả thi. BullMQ chạy theo <strong>At-least-once</strong>, nên Consumer bắt buộc phải <strong>idempotent</strong> — dùng ràng buộc <code>UNIQUE</code> trong CSDL, điều kiện chuyển trạng thái hoặc idempotency key của bên thứ ba để chạy lặp vẫn chỉ tạo đúng một tác động cuối cùng (Effectively-once).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu đã truyền <code>jobId</code> duy nhất vào <code>queue.add()</code> thì có chắc chắn job chỉ chạy đúng một lần không?" (Không — <code>jobId</code> chỉ chống đẩy trùng ở phía Producer; nếu Worker bị treo hết khoá hoặc mất ack sau khi gọi API ngoài, BullMQ vẫn chạy lại đúng <code>jobId</code> đó lần hai.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đánh đồng chống đẩy trùng ở Producer (<code>jobId</code>) với idempotent ở Consumer.</p>
  </li>
  <li><strong>[Cấp Mid / Senior 3+ năm] "Dù đã dùng Producer–Queue–Consumer, điểm ghép nối chặt (coupling) và điểm lỗi đơn (single point of failure) vẫn còn ẩn ở đâu?"</strong>
    <p><em>Câu trả lời mẫu:</em> Còn ba điểm ẩn: (1) chính <strong>Broker (Redis)</strong> là hạ tầng dùng chung — nếu đầy bộ nhớ hoặc sập mà thiếu lưu đĩa/HA thì Producer lỗi và Consumer đứng hình; (2) <strong>cấu trúc payload <code>job.data</code></strong> ghép nối Producer với Consumer lúc deploy cuốn chiếu khi hàng nghìn job dạng cũ vẫn nằm trong hàng đợi; và (3) <strong>khe hở ghi hai nơi (dual-write)</strong> giữa bước lưu PostgreSQL và bước đẩy Redis, cần mẫu Transactional Outbox để bịt.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Cần đổi tên một trường trong <code>job.data</code> khi đang có 5.000 job cũ chờ trong Redis, bạn deploy theo thứ tự nào?" (Deploy Consumer trước để đọc hiểu cả trường cũ lẫn mới, sau đó mới deploy Producer phát trường mới, và chỉ xoá nhánh đọc trường cũ sau khi hàng đợi cũ đã xả sạch.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ nêu "Redis có thể sập" mà bỏ qua tiến hoá schema payload và bài toán dual-write.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng tách thời gian:</strong> Chạy <code>node chay/job-0-1-mo-hinh/01-tach-thoi-gian.mjs</code> trong thư mục khoá học (hoặc chép script sang thư mục riêng chạy với Redis cổng <code>6379</code> theo ghi chú trước Demo 1: <code>npm i bullmq ioredis</code>, bỏ <code>batRedisTam</code>/<code>await r.tat()</code>, và gọi <code>await producer.obliterate({ force: true })</code> hoặc đổi <code>QUEUE_NAME</code> giữa các lần chạy lại). Sau đó mở tệp <code>01-tach-thoi-gian.mjs</code>, thêm 2 lượt đặt phòng nữa vào mảng <code>events</code> (tổng 6) và tăng khoảng nghỉ giả lập deploy từ <code>300</code> ms lên <code>800</code> ms. Chạy lại và xác nhận Redis báo <code>llen=6</code> khi có 0 Worker, rồi về <code>wait=0, completed=6</code> sau khi Consumer bật lên.</li>
    <li><strong>Phá rồi sửa bộ đệm tải:</strong> Chạy <code>node chay/job-0-1-mo-hinh/02-dem-tai.mjs</code>. Thử cố tình đặt sai <code>concurrency: 6</code> (vượt trần <code>DOWNSTREAM_CAP = 3</code>) rồi chạy lại để thấy các dòng log <code>[Worker lỗi] OVERLOADED_503</code> và số lỗi 503 quay lại dù có hàng đợi, trong khi script vẫn thoát gọn với mã 0. Trả về <code>DOWNSTREAM_CAP</code>, đổi <code>TOTAL_BURST = 30</code>, tự nhẩm thời gian xả sạch trước rồi mới chạy kiểm chứng.</li>
    <li><strong>Thử thách Consumer idempotent:</strong> Chạy <code>node chay/job-0-1-mo-hinh/03-dam-bao-giao-hang.mjs</code>. Nâng <code>attempts</code> trong <code>retryOpts</code> lên <code>3</code> và đổi điều kiện giả lập rớt mạng thành <code>job.attemptsMade &lt; 2</code> (mất ack liên tiếp 2 lần). Quan sát <code>dispatch_unsafe</code> phình lên 3 dòng trùng trong khi <code>dispatch_safe</code> vẫn giữ nguyên đúng 1 dòng.</li>
    <li><strong>Áp vào LabFlow Notify:</strong> Chọn một tác vụ thật trong dự án cuối khoá bạn đã đăng ký (vd duyệt mượn thiết bị hoặc gửi mail xác nhận đặt phòng) và ghi ra giấy 3 dòng: (a) những ID nào được đặt vào <code>job.data</code>, (b) tầng đích phía sau chịu được bao nhiêu tác vụ đồng thời, và (c) khoá <code>UNIQUE</code> nào giúp Consumer chạy lại an toàn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 kịch bản chạy xong với mã thoát 0, dự đoán thời gian xả cho 30 job khớp thực tế trong khoảng ~100 ms, và bảng <code>dispatch_safe</code> giữ đúng 1 dòng duy nhất kể cả khi BullMQ giao lại tới 3 lần.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Producer (bên phát việc)</span><span class="v">Thành phần (như API Express) tạo và đẩy job vào hàng đợi mà không ngồi chờ kết quả thực thi.</span></div>
  <div class="kv"><span class="k">Queue / Broker (hàng đợi / trung gian)</span><span class="v">Nơi lưu trữ job bền vững nằm ngoài tiến trình Producer và Consumer (trong khoá này là Redis + BullMQ).</span></div>
  <div class="kv"><span class="k">Consumer / Worker (bên tiêu thụ / tiến trình làm việc)</span><span class="v">Tiến trình độc lập rút job từ hàng đợi ra thực thi rồi gửi xác nhận xong (ack) hoặc báo lỗi (nack).</span></div>
  <div class="kv"><span class="k">Temporal decoupling (tách thời gian)</span><span class="v">Producer và Consumer không cần cùng sống tại một thời điểm để công việc hoàn tất.</span></div>
  <div class="kv"><span class="k">Load leveling (đệm tải)</span><span class="v">Dùng hàng đợi làm bộ giảm xóc hứng đỉnh lưu lượng đột biến rồi xả đều theo ngưỡng chịu đựng của tầng đích.</span></div>
  <div class="kv"><span class="k">At-least-once delivery (giao ít nhất một lần)</span><span class="v">Cam kết không làm rơi job đã lưu nhưng có thể giao lại nhiều hơn một lần khi gặp lỗi mạng, sập worker hoặc hết hạn khoá.</span></div>
  <div class="kv"><span class="k">Backpressure (áp lực ngược)</span><span class="v">Cơ chế làm chậm hoặc từ chối bớt yêu cầu ở Producer khi Consumer xả không kịp, tránh phình hàng đợi vô hạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mô hình Producer–Queue–Consumer chèn một tầng trung gian bền vững giữa nơi phát việc và nơi làm việc, tháo gỡ ghép nối về thời gian, vị trí và tốc độ.</li>
  <li><strong>Tách thời gian</strong> giúp Producer trả lời trong vài mili-giây và thậm chí đóng hẳn khi 0 Worker đang chạy — Redis giữ nguyên job trong danh sách <code>wait</code> cho tới khi Consumer bật lên (Demo 1).</li>
  <li><strong>Đệm tải</strong> biến cơn sóng burst thành dòng chảy đều khớp trần tầng đích (<code>3/18</code> bắn thẳng vs <code>18/18</code> qua hàng đợi ở Demo 2) — nhưng chỉ cứu được đỉnh ngắn hạn, không thay được năng lực xử lý khi <code>λ &gt; μ</code> kéo dài.</li>
  <li><strong>Giao ít nhất một lần (At-least-once)</strong> là mặc định của BullMQ: mất ack hay sập worker sẽ dẫn tới giao lại. Ghép At-least-once với <strong>Consumer idempotent</strong> (như khoá <code>UNIQUE</code> trong SQL ở Demo 3) sẽ cho kết quả <strong>tương đương đúng một lần (Effectively-once)</strong>.</li>
  <li>Phòng thủ mô hình gồm: đặt rate limit ở Producer chống bơm ngập hàng đợi, giữ <code>job.data</code> nhỏ gọn (chỉ truyền ID), và luôn đọc lại trạng thái mới nhất từ CSDL trong Consumer.</li>
  <li>Bước kế tiếp: sang <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2 — Cài Redis và BullMQ</a> để cấu hình Redis chuẩn sản xuất (<code>noeviction</code>, lưu đĩa) và dựng cấu trúc dự án Producer/Worker tách biệt đầu tiên.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu chi tiết Queue, Worker, QueueEvents, concurrency, cơ chế lock và khuyến nghị cấu hình Redis.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Hiểu rõ các cấu trúc List, Hash và Sorted Set mà BullMQ dùng bên dưới để lưu job và hàng đợi.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao sự bất định của mạng buộc hệ At-least-once phải dùng idempotency key.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Bài học thực tế vì sao mọi tác vụ chạy nền tách thời gian đều phải đi kèm cảnh báo lỗi và diễn tập khôi phục.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Setting up Redis and BullMQ|||0.2 — Cài Redis và BullMQ",
      slug: "job-0-2-cai-dat",
      type: "LESSON",
      isFreePreview: true,
      description: "Cấu hình Redis chuẩn hàng đợi (noeviction, AOF persistence) trong Docker, rào chắn kết nối BullMQ 5 (maxRetriesPerRequest, prefix), cấu trúc dự án Producer/Worker/QueueEvents cho LabFlow Notify và dựng bảng điều khiển quan sát hàng đợi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Environment &amp; setup</span>
<h2>Setting up Redis and BullMQ the production way: dedicated queue Redis, connection guardrails, project layout, and a dashboard</h2>
<p class="lead">Getting a demo queue to run on localhost takes five minutes; setting up Redis and BullMQ so your jobs do not silently vanish on a busy VPS takes deliberate configuration from day one. In this lesson you will configure a dedicated BullMQ-grade Redis instance in Docker, verify BullMQ 5 connection guardrails live, structure your first separated Producer/Worker/QueueEvents project for <strong>LabFlow Notify</strong>, and build a working queue dashboard backed by BullMQ's official inspection APIs.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/redis/learn?lessonSlug=rd-0-2-cai-dat">Redis — Lesson 0.2: Getting Redis up and running</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Lesson 13.2: BullMQ basics (Queue, Worker, and Redis hashes)</a>: launching basic Redis, the three core BullMQ objects (<code>Queue</code>, <code>Worker</code>, <code>Job</code>), inspecting a job hash, <code>addBulk</code> throughput, and I/O vs CPU concurrency. We will not repeat those introductory exercises here — instead, this lesson goes straight into production-ready Redis configuration for queues (<code>noeviction</code>, persistence, isolation from cache), BullMQ 5 connection guardrails, clean Producer/Worker project structure, and queue dashboards.</p></div>

<h3>1. Configuring a dedicated Redis for BullMQ in Docker: why you must NOT share your cache Redis</h3>
<p>The single most common setup mistake in Node.js teams — especially on a compact single-VPS deployment — is pointing BullMQ at the exact same Redis instance already used for API response caching or user sessions. On paper it looks economical: "Redis is already running on port 6379, why spin up a second container?" In practice, a <strong>cache</strong> and a <strong>queue</strong> have opposite survival rules.</p>
<p>Picture two storage spaces in a small coffee shop:</p>
<ul>
  <li><strong>Cache Redis = the sample display shelf at the counter:</strong> when the shelf gets full, staff throw away the oldest untouched sample to make room for a new one (<code>allkeys-lru</code> — Least Recently Used eviction). Nothing breaks, because the real recipe still lives in the kitchen database.</li>
  <li><strong>Queue Redis = the active order-ticket cabinet:</strong> every ticket represents a real customer action waiting to be fulfilled (a LabFlow booking email, a payment receipt, a 24-hour reminder). If the cabinet fills up and silently shreds waiting tickets to free space, customers lose notifications and nobody even gets an error alert.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Setting</th>
      <th>Redis for Cache / Sessions</th>
      <th>Redis for BullMQ Queue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>maxmemory-policy</code></strong></td>
      <td><code>allkeys-lru</code> or <code>volatile-lru</code> (evict old keys when full)</td>
      <td><strong><code>noeviction</code> (mandatory)</strong> — reject new writes with an explicit <code>OOM</code> error instead of deleting jobs</td>
    </tr>
    <tr>
      <td><strong>Disk persistence</strong></td>
      <td>Usually off (<code>--save "" --appendonly no</code>); cache can warm up again</td>
      <td><strong>AOF enabled</strong> (<code>--appendonly yes --appendfsync everysec</code>) plus RDB snapshots on a Docker volume so queued jobs survive restarts</td>
    </tr>
    <tr>
      <td><strong><code>maxmemory</code> ceiling</strong></td>
      <td>Tight cap (e.g. 128–256 MB) so cache stays bounded</td>
      <td>Sized for expected burst backlog + headroom, with alerts well before hitting the ceiling</td>
    </tr>
    <tr>
      <td><strong>Network exposure</strong></td>
      <td>Private Docker network (or <code>127.0.0.1</code> in local dev)</td>
      <td>Private Docker network + password (<code>--requirepass</code> / ACL); never exposed on <code>0.0.0.0</code></td>
    </tr>
    <tr>
      <td><strong>Failure mode when full</strong></td>
      <td>Cache hit rate drops; app falls back to PostgreSQL</td>
      <td><code>queue.add()</code> throws <code>OOM</code> so Producer logs, alerts, or triggers outbox fallback instead of silently losing work</td>
    </tr>
  </tbody>
</table>

<p>A production-ready BullMQ Redis container stacks four protective layers from disk up to health checks:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Healthcheck</span><span class="lz-v">Docker runs <code>redis-cli ping</code> every few seconds so API and Worker containers wait until Redis is genuinely ready before booting.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Network &amp; Auth</span><span class="lz-v">Bound to <code>127.0.0.1</code> in dev (or internal Docker network only in prod) and protected with <code>--requirepass</code> so no stray host on the internet can read or inject jobs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Memory Policy</span><span class="lz-v"><code>--maxmemory-policy noeviction</code> paired with an explicit <code>--maxmemory</code> cap so Redis never silently deletes waiting jobs and never triggers an OS OOM kill on neighboring containers.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Persistence</span><span class="lz-v"><code>--appendonly yes --appendfsync everysec</code> backed by a named Docker volume (<code>redis_queue_data:/data</code>) so at most ~1 second of queued writes is at risk during an abrupt power loss.</span></div>
</div>

<p>Here is a clean <code>docker-compose.yml</code> that separates <code>redis-cache</code> and <code>redis-queue</code> on your local machine (and maps directly to a VPS). Notice that on your development laptop, <code>redis-queue</code> binds strictly to <code>127.0.0.1:6380</code> (avoiding port collisions with any existing <code>6379</code> cache instance). <em>(This YAML block is illustrative and not executed on the authoring machine because Docker is not installed in the authoring environment; the equivalent Redis memory policy and eviction behavior are verified live in Demo 1 below. See also <a href="/courses/docker/learn?lessonSlug=dk-10-2-tang-du-lieu">Docker — Lesson 10.2: Data layer</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a> for full production Compose.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Separate cache Redis from BullMQ queue Redis from day one</span>
services:
  redis-cache:
    image: redis:7-alpine
    command: &gt;
      redis-server
      --maxmemory 128mb
      --maxmemory-policy allkeys-lru
      --save ""
      --appendonly no
    ports:
      - "127.0.0.1:6379:6379"

  redis-queue:
    image: redis:7-alpine
    command: &gt;
      redis-server
      --requirepass dev_queue_secret
      --maxmemory 256mb
      --maxmemory-policy noeviction
      --appendonly yes
      --appendfsync everysec
    ports:
      - "127.0.0.1:6380:6379"
    volumes:
      - redis_queue_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "dev_queue_secret", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  redis_queue_data:</code></pre>

<div class="note-ct"><p><strong>Real context from cuongthai.com:</strong> The production server runs everything — Next.js, Express + TypeScript, PostgreSQL, and Redis — inside Docker Compose on a single <strong>6 GB RAM VPS</strong>, where the existing Redis instance is configured as an <code>allkeys-lru</code> cache. Adding BullMQ to that VPS means launching a <strong>second dedicated <code>redis-queue</code> service</strong> with <code>maxmemory-policy noeviction</code>, AOF enabled, and a sensible <code>maxmemory</code> cap so a sudden backlog cannot steal RAM from PostgreSQL or trigger Linux OOM killer (<code>Exited (137)</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming Docker's default <code>redis:7-alpine</code> image is already safe for queues.</strong> The default image starts with <code>noeviction</code>, which is good, <em>but</em> without <code>--appendonly yes</code> it only writes infrequent RDB snapshots — meaning an unexpected container crash or VPS reboot can wipe minutes of queued jobs. Even worse, if someone copies a cache config with <code>allkeys-lru</code> into your queue container, BullMQ prints a warning in startup logs, keeps accepting <code>queue.add()</code> calls, and silently loses jobs the moment RAM gets tight (see <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis — Lesson 9.2</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a> for deep memory tuning).</p></div>

<h3>2. BullMQ 5 connection guardrails: <code>maxRetriesPerRequest</code>, <code>prefix</code>, and live verification</h3>
<p>Installing BullMQ in a Node.js project takes one command: <code>npm i bullmq ioredis</code> (BullMQ bundles <code>ioredis</code> as a dependency, and installing <code>ioredis</code> explicitly lets you inspect Redis or share typed options cleanly). Before writing your first queue, check four hard rules built directly into BullMQ 5's <code>RedisConnection</code> class (verified against <code>bullmq@5.81.6</code>):</p>
<ol>
  <li><strong>Redis server version:</strong> BullMQ 5 refuses Redis versions below <code>5.0.0</code> and logs a strong recommendation for <code>6.2.0</code> or higher (it also automatically detects Valkey and Dragonfly). Running Redis 7 or 8 satisfies every feature cleanly.</li>
  <li><strong><code>maxRetriesPerRequest: null</code> is mandatory for blocking connections (<code>Worker</code> and <code>QueueEvents</code>), NOT for Producers (<code>Queue</code>):</strong> A <code>Worker</code> holds long-lived Redis blocking commands waiting for new jobs, and <code>QueueEvents</code> blocks reading the Redis Stream <code>events</code>. By default, <code>ioredis</code> retries a stalled command only 20 times and then throws <code>MaxRetriesPerRequestError</code>, which would kill a waiting Worker during a brief network hiccup. Therefore BullMQ enforces <code>maxRetriesPerRequest: null</code> on blocking connections — if you pass a default <code>new Redis()</code> instance to a <code>Worker</code>, BullMQ immediately throws an error. Conversely, <code>Queue</code> (Producer) is <em>non-blocking</em>: keeping a small finite retry count (e.g. <code>maxRetriesPerRequest: 2</code>) lets your Express API fail fast and return a controlled 503/fallback instead of hanging HTTP requests indefinitely when Redis drops.</li>
  <li><strong>Never use <code>ioredis</code>'s <code>keyPrefix</code> option — use BullMQ's <code>prefix</code> option:</strong> BullMQ executes atomic Lua scripts that compute key names internally. If you pass an <code>ioredis</code> client configured with <code>keyPrefix</code>, BullMQ immediately rejects it with an error. To namespace keys per app or environment (replacing the default <code>bull</code> prefix with e.g. <code>labflow</code>), pass <code>prefix: 'labflow'</code> in the BullMQ <code>Queue</code>, <code>Worker</code>, and <code>QueueEvents</code> options.</li>
  <li><strong>Queue names cannot contain a colon (<code>:</code>):</strong> Because BullMQ formats every Redis key as <code>&lt;prefix&gt;:&lt;queueName&gt;:&lt;suffix&gt;</code>, passing a queue name like <code>labflow:notify</code> throws <code>Queue name cannot contain :</code> right in the constructor. Use hyphens instead (<code>labflow-notify</code>).</li>
</ol>

<p><strong>Note on running the demos on your own machine:</strong> All outputs in this lesson were measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings and chunk counts on your machine may differ). On your laptop with Node 22 LTS, <code>.mjs</code> files run out of the box with <code>node file.mjs</code> (if you switch to <code>.ts</code> files with erasable TypeScript syntax, Node runs them natively from Node 22.18+ / 23.6+, while older Node 22 releases need <code>node --experimental-strip-types file.ts</code>). The internal helper <code>batRedisTam</code> used in the workspace scripts simply boots an isolated temporary <code>redis-server</code> on ports <code>18621–18624</code> and shuts it down in <code>finally</code>. To run <strong>Demo 2 and Demo 3</strong> against your own Docker <code>redis-queue</code> container on port <code>6380</code> (keep <code>batRedisTam</code> for <strong>Demo 1</strong>, because Demo 1 requires two specially configured servers — one with <code>allkeys-lru</code> and one with a tight <code>2mb</code> cap — whereas pumping ~4 MB into a <code>256mb</code> container will not trigger <code>OOM</code>), install <code>npm i bullmq ioredis</code>, remove the <code>batRedisTam</code> import/call and <code>await r.tat()</code>, and pass <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>. When re-running Demo 2 or Demo 3 on an AOF-enabled Redis, call <code>await queue.obliterate({ force: true })</code> at startup (or change <code>QUEUE_NAME</code>) so leftover jobs from the previous run — such as the 5-second delayed <code>BK-704</code> job in Demo 3 — do not trip the completion counter early.</p>

<p>Let us prove all four guardrails — and compare <code>allkeys-lru</code> vs <code>noeviction</code> hitting a 2 MB memory cap — in Demo 1:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-2-cai-dat/01-kiem-tra-cau-hinh-redis.mjs</span>
<span class="tok-comment">// Demo 1: Verify the most common BullMQ 5 + Redis setup traps live:</span>
<span class="tok-comment">//   (1) Worker without maxRetriesPerRequest: null, ioredis keyPrefix, colon in queue name</span>
<span class="tok-comment">//   (2) Cache Redis (allkeys-lru warning) vs Queue Redis (noeviction throws explicit OOM without losing job#1)</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT_LRU = 18621;
const PORT_NOEVICT = 18622;
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

console.log('=== PHẦN A: Kiểm tra rào chắn kết nối &amp; tên hàng đợi của BullMQ 5 ===');

<span class="tok-comment">// 1) Passing a default ioredis instance (maxRetriesPerRequest = 20) into Worker -&gt; throws immediately</span>
const badWorkerClient = new Redis({ host: '127.0.0.1', port: PORT_NOEVICT, lazyConnect: true });
try {
  new Worker('labflow-check', async () =&gt; {}, { connection: badWorkerClient, autorun: false });
} catch (err) {
  console.log(&#96;[Bẫy 1 - Worker thiếu maxRetriesPerRequest: null] &#36;{err.message}&#96;);
} finally {
  badWorkerClient.disconnect();
}

<span class="tok-comment">// 2) Passing an ioredis instance with keyPrefix into Queue -&gt; throws immediately</span>
const prefixedClient = new Redis({ host: '127.0.0.1', port: PORT_NOEVICT, keyPrefix: 'app:', lazyConnect: true });
try {
  new Queue('labflow-check', { connection: prefixedClient });
} catch (err) {
  console.log(&#96;[Bẫy 2 - Dùng keyPrefix của ioredis] &#36;{err.message}&#96;);
} finally {
  prefixedClient.disconnect();
}

<span class="tok-comment">// 3) Queue name containing ':' -&gt; throws immediately</span>
try {
  new Queue('labflow:notify', { connection: { host: '127.0.0.1', port: PORT_NOEVICT } });
} catch (err) {
  console.log(&#96;[Bẫy 3 - Tên hàng đợi có dấu ':'] &#36;{err.message}&#96;);
}

console.log('&#92;n=== PHẦN B: Redis cache (allkeys-lru) vs Redis queue (noeviction) ===');

<span class="tok-comment">// Start a cache-style Redis (allkeys-lru) to observe BullMQ's automatic startup warning</span>
const rLru = await batRedisTam(PORT_LRU, ['--maxmemory', '4mb', '--maxmemory-policy', 'allkeys-lru']);
let qLru;
try {
  console.log('[Kiểm tra Redis kiểu cache: maxmemory-policy = allkeys-lru]');
  qLru = new Queue('labflow-lru-check', {
    connection: { host: '127.0.0.1', port: rLru.port, maxRetriesPerRequest: 2 },
    prefix: 'labflow',
  });
  await qLru.waitUntilReady();
} finally {
  if (qLru) await qLru.close();
  await rLru.tat();
}

<span class="tok-comment">// Start a queue-grade Redis (noeviction, 2 MB cap) and fill memory to observe explicit OOM protection</span>
const rNoEvict = await batRedisTam(PORT_NOEVICT, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']);
const admin = new Redis({ host: '127.0.0.1', port: rNoEvict.port });
let qSafe;
try {
  const [, policy] = await admin.config('GET', 'maxmemory-policy');
  const infoServer = await admin.info('server');
  const verMatch = infoServer.match(/redis_version:([^&#92;r&#92;n]+)/);
  console.log(&#96;&#92;n[Redis chuẩn queue] version=&#36;{verMatch?.[1] ?? 'unknown'}, maxmemory-policy=&#36;{policy}&#96;);

  qSafe = new Queue('labflow-safe', {
    connection: { host: '127.0.0.1', port: rNoEvict.port, maxRetriesPerRequest: 2 },
    prefix: 'labflow',
  });
  const okJob = await qSafe.add('booking-confirm', { bookingId: 'BK-501' });
  const keys = (await admin.keys('labflow:labflow-safe:*')).sort();
  console.log(&#96;[Thêm job bình thường] OK -&gt; job#&#36;{okJob.id}, khoá Redis dùng prefix 'labflow': &#36;{keys.join(', ')}&#96;);

  <span class="tok-comment">// Fill Redis right up to the 2 MB ceiling (64 KB blocks first, then 2 KB blocks)</span>
  const bigChunk = 'x'.repeat(64 * 1024);
  const smallChunk = 'y'.repeat(2 * 1024);
  let paddedBig = 0;
  let paddedSmall = 0;
  try {
    for (let i = 0; i &lt; 64; i++) {
      await admin.set(&#96;pad:big:&#36;{i}&#96;, bigChunk);
      paddedBig += 1;
    }
  } catch { <span class="tok-comment">/* approaching ceiling */</span> }
  try {
    for (let i = 0; i &lt; 64; i++) {
      await admin.set(&#96;pad:small:&#36;{i}&#96;, smallChunk);
      paddedSmall += 1;
    }
  } catch { <span class="tok-comment">/* right at the 2 MB maxmemory cap */</span> }
  console.log(&#96;[Ép chạm trần maxmemory 2 MB] đã bơm &#36;{paddedBig} khối 64 KB + &#36;{paddedSmall} khối 2 KB&#96;);

  <span class="tok-comment">// Attempting to enqueue while full -&gt; noeviction rejects explicitly and preserves job#1</span>
  try {
    await qSafe.add('booking-confirm', { bookingId: 'BK-502', note: 'n'.repeat(2048) });
    console.log('[Thêm job lúc đầy RAM] bất ngờ thành công');
  } catch (err) {
    console.log(&#96;[Thêm job lúc đầy RAM với noeviction] Producer BẮT ĐƯỢC LỖI: &#36;{err.message}&#96;);
  }

  const stillAlive = await admin.hget('labflow:labflow-safe:1', 'data');
  if (stillAlive === '{"bookingId":"BK-501"}') {
    console.log(&#96;[Kiểm tra job#1 đã lưu trước đó] vẫn còn nguyên vẹn: &#36;{stillAlive}&#96;);
  } else {
    const preview = stillAlive ? &#96;&#36;{stillAlive.slice(0, 60)}...&#96; : 'null';
    console.log(&#96;[Kiểm tra job#1 đã lưu trước đó] ĐÃ MẤT hoặc bị ghi đè! Dữ liệu ở job#1: &#36;{preview}&#96;);
  }
} finally {
  if (qSafe) await qSafe.close();
  admin.disconnect();
  await rNoEvict.tat();
}</code></pre>

<pre><code class="language-bash">node chay/job-0-2-cai-dat/01-kiem-tra-cau-hinh-redis.mjs</code></pre>

<div class="out">=== PHẦN A: Kiểm tra rào chắn kết nối &amp; tên hàng đợi của BullMQ 5 ===
[Bẫy 1 - Worker thiếu maxRetriesPerRequest: null] BullMQ: Your redis options maxRetriesPerRequest must be null.
[Bẫy 2 - Dùng keyPrefix của ioredis] BullMQ: ioredis does not support ioredis prefixes, use the prefix option instead.
[Bẫy 3 - Tên hàng đợi có dấu ':'] Queue name cannot contain :

=== PHẦN B: Redis cache (allkeys-lru) vs Redis queue (noeviction) ===
[Kiểm tra Redis kiểu cache: maxmemory-policy = allkeys-lru]
IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"

[Redis chuẩn queue] version=8.2.2, maxmemory-policy=noeviction
[Thêm job bình thường] OK -&gt; job#1, khoá Redis dùng prefix 'labflow': labflow:labflow-safe:1, labflow:labflow-safe:events, labflow:labflow-safe:id, labflow:labflow-safe:marker, labflow:labflow-safe:meta, labflow:labflow-safe:wait
[Ép chạm trần maxmemory 2 MB] đã bơm 8 khối 64 KB + 22 khối 2 KB
[Thêm job lúc đầy RAM với noeviction] Producer BẮT ĐƯỢC LỖI: OOM command not allowed when used memory &gt; 'maxmemory'. script: 808626431266f2e834f108cac6b35ce556927132, on @user_script:507.
[Kiểm tra job#1 đã lưu trước đó] vẫn còn nguyên vẹn: {"bookingId":"BK-501"}</div>

<p>Read those last three lines carefully — that is why <code>noeviction</code> is non-negotiable. First, the error message even reveals BullMQ's internal Lua script (<code>@user_script:507</code>) executing atomically inside Redis. Second, when memory hit the 2 MB cap, Redis <strong>refused the new write loudly</strong> so the Producer caught an explicit <code>OOM</code> error (which can be logged, alerted, or safely deferred via a Transactional Outbox in <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), while <strong><code>job#1</code> (<code>BK-501</code>) stayed 100% intact</strong> instead of being silently evicted.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reusing one <code>maxRetriesPerRequest: null</code> connection object for both your Express API Producer and your Worker.</strong> If your API route calls <code>await notifyQueue.add(...)</code> on a client with <code>maxRetriesPerRequest: null</code> and Redis goes down, that Promise will wait forever until the upstream proxy (like Cloudflare's ~100–125 s <code>524</code> cutoff on cuongthai.com) kills the user's request — tying up every open HTTP slot on your Express server. Always define two connection profiles: <strong>fail-fast</strong> (small <code>maxRetriesPerRequest</code>) for Producers, and <strong><code>maxRetriesPerRequest: null</code></strong> strictly for Workers and <code>QueueEvents</code>.</p></div>

<h3>3. Your first separated Producer / Worker / QueueEvents project layout for LabFlow Notify</h3>
<p>In tutorials, people often dump <code>new Queue(...)</code> and <code>new Worker(...)</code> into a single 30-line <code>index.js</code>. That works for a five-minute smoke test, but it breeds two nasty production bugs: (1) heavy Worker code ends up sharing the Express HTTP event loop, and (2) queue names, <code>prefix</code>, and <code>defaultJobOptions</code> drift out of sync across files. Think of a restaurant floor plan: the <strong>front desk</strong> (<code>producer</code>) takes orders, the <strong>separate kitchen</strong> (<code>worker</code>) cooks them, the <strong>shared rulebook</strong> (<code>shared/</code>) defines menu names and ticket format, and the <strong>order status chime</strong> (<code>QueueEvents</code>) announces state transitions globally.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>shared/connection.mjs</code> — Two Redis profiles</div><div class="lz-nsub">Exports <code>producerConnection</code> (fail-fast <code>maxRetriesPerRequest: 2</code>) and <code>workerConnection</code> (blocking <code>maxRetriesPerRequest: null</code>), reading host/port/password and <code>BULL_PREFIX</code> from environment variables.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>shared/queues.mjs</code> — Single source of truth</div><div class="lz-nsub">Declares queue names (e.g. <code>labflow-notify</code>), shared <code>prefix: 'labflow'</code>, and <code>defaultJobOptions</code> (<code>attempts</code>, <code>backoff</code>, <code>removeOnComplete</code>, <code>removeOnFail</code>) so memory never grows forever.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>producer.mjs</code> (inside Express API)</div><div class="lz-nsub">Imports only <code>Queue</code> and enqueues lightweight IDs after validating the request and saving to PostgreSQL. Never imports heavy worker processors.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>worker.mjs</code> &amp; <code>events.mjs</code> (standalone process)</div><div class="lz-nsub">Runs <code>new Worker(...)</code> in its own Node process/container with controlled <code>concurrency</code>, plus optional <code>QueueEvents</code> listening to <code>&lt;prefix&gt;:&lt;queue&gt;:events</code> for centralized logging or realtime updates.</div></div></div>
</div>

<p>Pay special attention to two options we configure right inside <code>defaultJobOptions</code> from day one:</p>
<ul>
  <li><strong><code>removeOnComplete: { count: 50 }</code> and <code>removeOnFail: { count: 100 }</code>:</strong> By default, BullMQ keeps finished jobs in Redis indefinitely unless told otherwise! On a busy app, millions of old completed hashes will quietly fill your 256 MB <code>redis-queue</code> ceiling until <code>noeviction</code> starts rejecting new jobs. Retaining only the latest N (or setting an <code>age</code> in seconds — explored deeply in <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>) keeps Redis lean while still letting you inspect recent runs on the dashboard.</li>
  <li><strong>Clean shutdown order:</strong> Always close in the order <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.close()</code>. Calling <code>worker.close()</code> first tells BullMQ to stop pulling new jobs while finishing any in-flight job gracefully (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>).</li>
</ul>

<p>In Demo 2, we run all four layers together for <strong>LabFlow Notify</strong> in a single self-contained script (with clear modular boundaries matching the layout above). Because the authoring environment does not run Mailpit, our email sender is a clearly marked local sandbox function (<code>sendMailSandbox</code>) that logs to console instead of touching real SMTP. Notice how <code>job#2</code> intentionally fails on attempt 1 with a simulated transient SMTP error, retries automatically after 120 ms, and succeeds on attempt 2 while <code>QueueEvents</code> streams every state transition live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-2-cai-dat/02-du-an-dau-tien.mjs</span>
<span class="tok-comment">// Demo 2: Separated Producer / Worker / QueueEvents architecture for LabFlow Notify</span>
<span class="tok-comment">//   - Separate connection profiles: fail-fast Producer vs blocking Worker/QueueEvents</span>
<span class="tok-comment">//   - Shared 'labflow' prefix + defaultJobOptions (retry + memory cleanup)</span>
<span class="tok-comment">//   - Local sandbox email function (no external SMTP) + clean shutdown order</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18623;
const PREFIX = 'labflow';
const QUEUE_NAME = 'labflow-notify';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

<span class="tok-comment">// Simulated local mail sandbox (replaces Mailpit on the authoring machine)</span>
async function sendMailSandbox({ to, bookingId, room, attempt }) {
  await sleep(60);
  return { mailbox: 'sandbox-console', to, subject: &#96;[LabFlow] Xác nhận &#36;{bookingId} (&#36;{room})&#96;, attempt };
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);

<span class="tok-comment">// 1) shared/connection: separate Producer (non-blocking) vs Worker/Events (blocking)</span>
const producerConnection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConnection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

const inspect = new Redis({ host: '127.0.0.1', port: r.port });
let notifyQueue, notifyEvents, notifyWorker;

try {
  <span class="tok-comment">// 2) shared/queues: single source of truth for prefix and defaultJobOptions</span>
  notifyQueue = new Queue(QUEUE_NAME, {
    connection: producerConnection,
    prefix: PREFIX,
    defaultJobOptions: {
      attempts: 2,
      backoff: { type: 'fixed', delay: 120 },
      removeOnComplete: { count: 50 },
      removeOnFail: { count: 100 },
    },
  });

  <span class="tok-comment">// 3) Global event stream listener (QueueEvents reads labflow:labflow-notify:events)</span>
  notifyEvents = new QueueEvents(QUEUE_NAME, { connection: workerConnection, prefix: PREFIX });
  await notifyEvents.waitUntilReady();

  notifyEvents.on('waiting', ({ jobId }) =&gt; {
    console.log(&#96;[QueueEvents] waiting   -&gt; job#&#36;{jobId}&#96;);
  });
  notifyEvents.on('active', ({ jobId }) =&gt; {
    console.log(&#96;[QueueEvents] active    -&gt; job#&#36;{jobId}&#96;);
  });
  notifyEvents.on('completed', ({ jobId, returnvalue }) =&gt; {
    const formatted = typeof returnvalue === 'string' ? returnvalue : JSON.stringify(returnvalue);
    console.log(&#96;[QueueEvents] completed -&gt; job#&#36;{jobId} | result=&#36;{formatted}&#96;);
  });
  notifyEvents.on('failed', ({ jobId, failedReason }) =&gt; {
    console.log(&#96;[QueueEvents] failed    -&gt; job#&#36;{jobId} | reason=&#36;{failedReason}&#96;);
  });

  <span class="tok-comment">// 4) Worker tier (runs in its own process/container in production)</span>
  let completedCount = 0;
  let resolveDone;
  const allCompleted = new Promise((res) =&gt; { resolveDone = res; });

  notifyWorker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      const attempt = job.attemptsMade + 1;
      const { bookingId, email, room, simulateTempError } = job.data;

      if (simulateTempError &amp;&amp; attempt === 1) {
        console.log(&#96;[Worker] job#&#36;{job.id} (&#36;{bookingId}) gặp lỗi SMTP tạm thời ở lần &#36;{attempt} -&gt; chờ BullMQ retry&#96;);
        throw new Error('SMTP_421_TRY_AGAIN');
      }

      const receipt = await sendMailSandbox({ to: email, bookingId, room, attempt });
      console.log(&#96;[Worker] job#&#36;{job.id} gửi mail hộp cát thành công -&gt; &#36;{receipt.to} (lần &#36;{attempt})&#96;);
      return receipt;
    },
    { connection: workerConnection, prefix: PREFIX, concurrency: 2 },
  );

  notifyWorker.on('completed', () =&gt; {
    completedCount += 1;
    if (completedCount === 3) resolveDone();
  });

  await notifyWorker.waitUntilReady();

  <span class="tok-comment">// 5) Producer tier (mirrors an Express POST /api/v1/bookings route)</span>
  const bookings = [
    { bookingId: 'BK-601', email: 'an.se18@fpt.edu.vn', room: 'Lab-IoT-A', simulateTempError: false },
    { bookingId: 'BK-602', email: 'binh.se18@fpt.edu.vn', room: 'Lab-Net-B', simulateTempError: true },
    { bookingId: 'BK-603', email: 'chi.se18@fpt.edu.vn', room: 'Lab-AI-C', simulateTempError: false },
  ];

  for (const b of bookings) {
    const job = await notifyQueue.add('booking-confirm', b);
    console.log(&#96;[Producer] đã đẩy job#&#36;{job.id} (&#36;{b.bookingId} -&gt; &#36;{b.room})&#96;);
  }

  await allCompleted;
  await sleep(100);

  <span class="tok-comment">// Inspect the Redis keys created under the 'labflow' prefix and final counts</span>
  const keys = (await inspect.keys(&#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:*&#96;)).sort();
  const counts = await notifyQueue.getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed');
  const bullVersion = await notifyQueue.getVersion();
  console.log(&#96;&#92;n[Kiểm tra Redis] meta version = &#36;{bullVersion}&#96;);
  console.log(&#96;[Kiểm tra Redis] tổng &#36;{keys.length} khoá dưới tiền tố '&#36;{PREFIX}:': &#36;{keys.join(', ')}&#96;);
  console.log(&#96;[Tổng kết hàng đợi] &#36;{JSON.stringify(counts)}&#96;);
} finally {
  <span class="tok-comment">// Graceful shutdown order: stop Worker -&gt; close QueueEvents -&gt; close Queue -&gt; stop Redis</span>
  if (notifyWorker) await notifyWorker.close();
  if (notifyEvents) await notifyEvents.close();
  if (notifyQueue) await notifyQueue.close();
  inspect.disconnect();
  await r.tat();
  console.log('[Shutdown] đã đóng Worker, QueueEvents, Queue và Redis sạch sẽ.');
}</code></pre>

<pre><code class="language-bash">node chay/job-0-2-cai-dat/02-du-an-dau-tien.mjs</code></pre>

<div class="out">[QueueEvents] waiting   -&gt; job#1
[Producer] đã đẩy job#1 (BK-601 -&gt; Lab-IoT-A)
[QueueEvents] waiting   -&gt; job#2
[Producer] đã đẩy job#2 (BK-602 -&gt; Lab-Net-B)
[QueueEvents] active    -&gt; job#1
[Producer] đã đẩy job#3 (BK-603 -&gt; Lab-AI-C)
[Worker] job#2 (BK-602) gặp lỗi SMTP tạm thời ở lần 1 -&gt; chờ BullMQ retry
[QueueEvents] waiting   -&gt; job#3
[QueueEvents] active    -&gt; job#2
[QueueEvents] active    -&gt; job#3
[Worker] job#1 gửi mail hộp cát thành công -&gt; an.se18@fpt.edu.vn (lần 1)
[Worker] job#3 gửi mail hộp cát thành công -&gt; chi.se18@fpt.edu.vn (lần 1)
[QueueEvents] completed -&gt; job#1 | result={"mailbox":"sandbox-console","to":"an.se18@fpt.edu.vn","subject":"[LabFlow] Xác nhận BK-601 (Lab-IoT-A)","attempt":1}
[QueueEvents] completed -&gt; job#3 | result={"mailbox":"sandbox-console","to":"chi.se18@fpt.edu.vn","subject":"[LabFlow] Xác nhận BK-603 (Lab-AI-C)","attempt":1}
[QueueEvents] waiting   -&gt; job#2
[QueueEvents] active    -&gt; job#2
[Worker] job#2 gửi mail hộp cát thành công -&gt; binh.se18@fpt.edu.vn (lần 2)
[QueueEvents] completed -&gt; job#2 | result={"mailbox":"sandbox-console","to":"binh.se18@fpt.edu.vn","subject":"[LabFlow] Xác nhận BK-602 (Lab-Net-B)","attempt":2}

[Kiểm tra Redis] meta version = bullmq:5.81.6
[Kiểm tra Redis] tổng 8 khoá dưới tiền tố 'labflow:': labflow:labflow-notify:1, labflow:labflow-notify:2, labflow:labflow-notify:3, labflow:labflow-notify:completed, labflow:labflow-notify:events, labflow:labflow-notify:id, labflow:labflow-notify:meta, labflow:labflow-notify:stalled-check
[Tổng kết hàng đợi] {"waiting":0,"active":0,"completed":3,"failed":0,"delayed":0,"paused":0}
[Shutdown] đã đóng Worker, QueueEvents, Queue và Redis sạch sẽ.</div>

<p>Look at two subtle insights from that single run (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — event print order between concurrent callbacks can interleave slightly across runs): (1) <code>QueueEvents</code> (<code>notifyEvents</code>) did <strong>not</strong> emit a <code>failed</code> event for <code>job#2</code> on attempt 1 because it still had 1 retry left (<code>attempts: 2</code>) — BullMQ moved it into <code>delayed</code> for 120 ms, back to <code>waiting</code>, then <code>active</code>, and finally <code>completed</code> on attempt 2 (note: the local <code>worker.on('failed')</code> listener on a <code>Worker</code> instance still fires on every failed attempt, whereas the Redis Stream behind <code>QueueEvents</code> emits <code>failed</code> only once all <code>attempts</code> are exhausted; full state transitions come in <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>); and (2) every single Redis key sits neatly under <code>labflow:labflow-notify:*</code>, including <code>meta</code> storing <code>bullmq:5.81.6</code> and <code>events</code> backing <code>QueueEvents</code>.</p>

<h3>4. The Queue Dashboard: turning an invisible background box into a live instrument panel</h3>
<p>Once background work moves out of the HTTP request, you lose the instant browser Network tab. Driving a production queue without a dashboard is like driving a car with a blacked-out instrument panel: you only find out the engine overheated when smoke comes out of the hood (or when ten students message you saying nobody received LabFlow booking emails).</p>
<p>A <strong>Queue Dashboard</strong> (such as open-source <strong>Bull Board</strong>, or Taskforce.sh's hosted UI) is not magic infrastructure — it is simply a lightweight web interface sitting on top of BullMQ's official <code>Queue</code> inspection methods:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Auth gate</span><span class="lz-t">Verify admin access</span><span class="lz-d">Reverse proxy (VPN / Cloudflare Access) or Express auth middleware blocks unauthenticated traffic with HTTP <code>401</code>/<code>403</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Inspect</span><span class="lz-t">Query BullMQ getters</span><span class="lz-d">Dashboard calls <code>queue.getJobCounts()</code> and <code>queue.getJobs(['failed'], 0, 9)</code> against Redis via a read/admin <code>Queue</code> instance.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Diagnose</span><span class="lz-t">Read <code>failedReason</code></span><span class="lz-d">Engineer sees exact counts across <code>waiting</code>, <code>active</code>, <code>delayed</code>, <code>completed</code>, <code>failed</code> plus the error message and stack trace of failed jobs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Operate</span><span class="lz-t">Fix root cause &amp; retry</span><span class="lz-d">After fixing the broken downstream config, engineer triggers <code>job.retry()</code> (or pauses/resumes a queue) right from the dashboard.</span></div>
</div>

<p>Before we show how to mount Bull Board in Express, let us <strong>build and run the exact engine under Bull Board</strong> in 90 lines of pure Node.js (<code>node:http</code> + BullMQ) in Demo 3. We seed 4 jobs in <code>labflow-reminders</code> (2 completed, 1 failed because a simulated mail gateway returns <code>401</code>, and 1 delayed by 5 seconds), protect our mini-dashboard with an <code>x-admin-token</code> header, query its JSON summary, fix the gateway flag, and hit <code>POST /admin/queues/failed/:id/retry</code> to watch the failed job recover live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-2-cai-dat/03-mini-dashboard.mjs</span>
<span class="tok-comment">// Demo 3: Live Mini Queue Dashboard built with node:http + BullMQ admin APIs</span>
<span class="tok-comment">//   - Demonstrates the exact calls underneath Bull Board: getJobCounts(), getJobs(), job.retry()</span>
<span class="tok-comment">//   - Enforces admin token auth (401 when missing) — never expose a queue dashboard publicly</span>
import http from 'node:http';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18624;
const HTTP_PORT = 18625;
const PREFIX = 'labflow';
const QUEUE_NAME = 'labflow-reminders';
const ADMIN_TOKEN = 'demo-admin-local-token';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

const r = await batRedisTam(REDIS_PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

let queue, worker, server;
<span class="tok-comment">// Flag simulating a misconfigured mail gateway initially; engineer fixes it then triggers Retry</span>
let mailGatewayBroken = true;

try {
  queue = new Queue(QUEUE_NAME, { connection: producerConn, prefix: PREFIX });

  let initialSettled = 0;
  let resolveInitial;
  const initialReady = new Promise((res) =&gt; { resolveInitial = res; });

  let retryDoneResolve;
  const retryDone = new Promise((res) =&gt; { retryDoneResolve = res; });
  let waitingForRetry = false;

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      await sleep(40);
      if (job.data.needsGateway &amp;&amp; mailGatewayBroken) {
        throw new Error('MAIL_GATEWAY_AUTH_401');
      }
      return { deliveredTo: job.data.student, bookingId: job.data.bookingId };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 2 },
  );

  worker.on('completed', (job) =&gt; {
    if (waitingForRetry) {
      retryDoneResolve(job.id);
    } else {
      initialSettled += 1;
      if (initialSettled === 3) resolveInitial();
    }
  });
  worker.on('failed', () =&gt; {
    initialSettled += 1;
    if (initialSettled === 3) resolveInitial();
  });

  await worker.waitUntilReady();

  <span class="tok-comment">// Seed 4 jobs: 2 succeed, 1 fails (attempts: 1), 1 delayed by 5s</span>
  await queue.add('remind-24h', { bookingId: 'BK-701', student: 'SE180101', needsGateway: false });
  await queue.add('remind-24h', { bookingId: 'BK-702', student: 'SE180202', needsGateway: false });
  const failJob = await queue.add('remind-24h', { bookingId: 'BK-703', student: 'SE180303', needsGateway: true }, { attempts: 1 });
  await queue.add('remind-24h', { bookingId: 'BK-704', student: 'SE180404', needsGateway: false }, { delay: 5000 });

  await initialReady;
  await sleep(80);

  <span class="tok-comment">// Start the authenticated HTTP Mini-Dashboard</span>
  server = http.createServer(async (req, res) =&gt; {
    const sendJson = (code, body) =&gt; {
      res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    };

    if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
      return sendJson(401, { error: 'Unauthorized: thiếu hoặc sai x-admin-token' });
    }

    if (req.method === 'GET' &amp;&amp; req.url === '/admin/queues/summary') {
      const counts = await queue.getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed', 'paused');
      const failedJobs = await queue.getJobs(['failed'], 0, 9);
      return sendJson(200, {
        queue: QUEUE_NAME,
        counts,
        failed: failedJobs.map((j) =&gt; ({
          id: j.id,
          name: j.name,
          bookingId: j.data.bookingId,
          attemptsMade: j.attemptsMade,
          failedReason: j.failedReason,
        })),
      });
    }

    const retryMatch = req.method === 'POST' &amp;&amp; req.url?.match(/^&#92;/admin&#92;/queues&#92;/failed&#92;/([^&#92;/]+)&#92;/retry$/);
    if (retryMatch) {
      const targetJob = await queue.getJob(retryMatch[1]);
      if (!targetJob) return sendJson(404, { error: 'Không tìm thấy job' });
      await targetJob.retry();
      return sendJson(200, { retriedJobId: targetJob.id, state: 're-queued' });
    }

    return sendJson(404, { error: 'Route không tồn tại' });
  });

  await new Promise((res) =&gt; server.listen(HTTP_PORT, '127.0.0.1', res));
  const baseUrl = &#96;http://127.0.0.1:&#36;{HTTP_PORT}&#96;;
  console.log(&#96;[Mini-Dashboard] đang nghe tại &#36;{baseUrl}&#96;);

  <span class="tok-comment">// Step 1: Unauthenticated request -&gt; must be rejected with HTTP 401</span>
  const rUnauth = await fetch(&#96;&#36;{baseUrl}/admin/queues/summary&#96;);
  console.log(&#96;[1. Không token] HTTP &#36;{rUnauth.status} -&gt; &#36;{await rUnauth.text()}&#96;);

  <span class="tok-comment">// Step 2: Authenticated summary -&gt; inspect queue counts and failed job details</span>
  const rSummary1 = await fetch(&#96;&#36;{baseUrl}/admin/queues/summary&#96;, {
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  const summary1 = await rSummary1.json();
  console.log(&#96;[2. Bảng điều khiển trước khi sửa] HTTP &#36;{rSummary1.status}&#96;);
  console.log(&#96;    counts = &#36;{JSON.stringify(summary1.counts)}&#96;);
  console.log(&#96;    failed = &#36;{JSON.stringify(summary1.failed)}&#96;);

  <span class="tok-comment">// Step 3: Engineer fixes the mail gateway, then triggers Retry on the failed job</span>
  mailGatewayBroken = false;
  waitingForRetry = true;
  const rRetry = await fetch(&#96;&#36;{baseUrl}/admin/queues/failed/&#36;{failJob.id}/retry&#96;, {
    method: 'POST',
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  console.log(&#96;[3. Bấm Retry job#&#36;{failJob.id}] HTTP &#36;{rRetry.status} -&gt; &#36;{await rRetry.text()}&#96;);

  await retryDone;
  await sleep(80);

  <span class="tok-comment">// Step 4: Re-check dashboard counts after Retry</span>
  const rSummary2 = await fetch(&#96;&#36;{baseUrl}/admin/queues/summary&#96;, {
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  const summary2 = await rSummary2.json();
  console.log(&#96;[4. Bảng điều khiển sau khi Retry] counts = &#36;{JSON.stringify(summary2.counts)}, failed = &#36;{summary2.failed.length}&#96;);
} finally {
  if (server) await new Promise((res) =&gt; server.close(res));
  if (worker) await worker.close();
  if (queue) await queue.close();
  await r.tat();
  console.log('[Shutdown] đã tắt Mini-Dashboard, Worker, Queue và Redis.');
}</code></pre>

<pre><code class="language-bash">node chay/job-0-2-cai-dat/03-mini-dashboard.mjs</code></pre>

<div class="out">[Mini-Dashboard] đang nghe tại http://127.0.0.1:18625
[1. Không token] HTTP 401 -&gt; {"error":"Unauthorized: thiếu hoặc sai x-admin-token"}
[2. Bảng điều khiển trước khi sửa] HTTP 200
    counts = {"waiting":0,"active":0,"completed":2,"failed":1,"delayed":1,"paused":0}
    failed = [{"id":"3","name":"remind-24h","bookingId":"BK-703","attemptsMade":1,"failedReason":"MAIL_GATEWAY_AUTH_401"}]
[3. Bấm Retry job#3] HTTP 200 -&gt; {"retriedJobId":"3","state":"re-queued"}
[4. Bảng điều khiển sau khi Retry] counts = {"waiting":0,"active":0,"completed":3,"failed":0,"delayed":1,"paused":0}, failed = 0
[Shutdown] đã tắt Mini-Dashboard, Worker, Queue và Redis.</div>

<p>In a real Express application, you do not have to hand-code the HTML UI — you mount <strong>Bull Board</strong> (<code>@bull-board/api</code> + <code>@bull-board/express</code>) behind an admin authentication middleware so it exposes a full browser UI over those exact same BullMQ calls. <em>(This snippet is illustrative and not executed here because <code>@bull-board/*</code> and <code>express</code> are not installed in the authoring sandbox; the underlying inspection, auth guard, and retry behavior ran live in Demo 3 above. Full production metrics, latency charts, and alerting are covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// dashboard.mjs — Mounting Bull Board inside Express behind mandatory admin auth</span>
import express from 'express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { notifyQueue, reminderQueue } from './shared/queues.mjs';
import { requireAdminAuth } from './middleware/requireAdminAuth.mjs';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [new BullMQAdapter(notifyQueue), new BullMQAdapter(reminderQueue)],
  serverAdapter,
});

const app = express();
<span class="tok-comment">// ALWAYS place auth middleware (or VPN/Cloudflare Access) in front of the UI</span>
app.use('/admin/queues', requireAdminAuth, serverAdapter.getRouter());</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Exposing <code>/admin/queues</code> on the public internet without authentication.</strong> Bull Board is not a read-only chart; it displays raw <code>job.data</code> (emails, user IDs, booking payloads) and provides one-click buttons to <strong>Retry</strong>, <strong>Promote</strong>, <strong>Pause</strong>, or <strong>Clean/Delete</strong> every job in Redis. Leaving <code>app.use('/admin/queues', serverAdapter.getRouter())</code> unprotected turns your queue dashboard into an instant data leak and operational kill switch. Always gate it behind admin auth plus network restrictions (VPN, SSH tunnel, or Cloudflare Access).</p></div>

<h3>5. Real incidents, attacker perspective, and "what if…?" edge cases</h3>
<p>Environment setup bugs rarely look dramatic when you type them — they detonate weeks later when real traffic or real credentials enter the picture:</p>
<ul>
  <li><strong>Dev pointing at production resources (cuongthai.com, 10/10/2026):</strong> Running local dev/test scripts with live production credentials polluted the production Cloudflare R2 bucket with 98 test files and fired real automated report emails that bounced against fake addresses. The permanent fix was a mandatory local storage + email sandbox whenever not in production. Apply the exact same rule to BullMQ from day one: <strong>never</strong> paste a production <code>REDIS_QUEUE_URL</code> into a local <code>.env</code>, give every environment a distinct <code>prefix</code> (e.g. <code>labflow-dev</code> vs <code>labflow-prod</code>), and route dev emails strictly to Mailpit or a console sandbox.</li>
  <li><strong>"Green build" does not guarantee a healthy runtime container (cuongthai.com, 18/08/2026):</strong> A mismatched Dockerfile caused a green build and swap to crash-loop in production, causing roughly seven minutes of API <code>502</code> errors. With Redis and BullMQ, the parallel lesson is: never trust a container just because <code>docker compose up</code> exited 0 — add a Docker <code>healthcheck</code>, verify <code>CONFIG GET maxmemory-policy</code> equals <code>noeviction</code> at startup, and watch startup logs for BullMQ's eviction warning.</li>
</ul>

<p><strong>Attacker perspective — how misconfigured Redis and dashboards get exploited, and how to defend:</strong></p>
<ul>
  <li><strong>Redis port <code>6379</code> bound to <code>0.0.0.0</code> without a password:</strong> Automated scanners sweep cloud VPS IP ranges continuously for open port 6379. An attacker who reaches an unprotected BullMQ Redis can dump all <code>job.data</code> hashes, inject forged jobs (e.g. forged <code>password-reset</code> or <code>booking-approved</code> payloads) directly into <code>bull:&lt;queue&gt;:wait</code>, or wipe your entire queue with <code>FLUSHALL</code>. <em>Defense:</em> bind to <code>127.0.0.1</code> in local dev, omit public <code>ports:</code> completely on production Docker Compose (talk only over the private Compose network), and enforce <code>--requirepass</code> (or Redis ACLs).</li>
  <li><strong>Unprotected Bull Board UI:</strong> Even when Redis itself is private, exposing Bull Board publicly lets anyone read payloads, pause your queues (denial of service), or hammer "Retry All" to trigger duplicate emails or downstream load spikes. <em>Defense:</em> require admin auth middleware AND restrict access via nginx/VPN/Cloudflare Access; disable destructive actions (read-only mode) for non-admin viewers if needed.</li>
  <li><strong>Shared Redis without environment isolation (accidental self-sabotage):</strong> On a university team project (SWP391), two teammates point their laptops at one shared dev Redis with the same default prefix <code>bull</code>. Teammate A runs a local Worker that steals jobs enqueued by Teammate B's API and crashes them with unfinished code! <em>Defense:</em> run Redis locally in Docker per developer, or require each developer to set a personal <code>BULL_PREFIX=labflow-&lt;username&gt;</code> in <code>.env.local</code>.</li>
</ul>

<p><strong>What if…? Two setup edge cases to check right now:</strong></p>
<ul>
  <li><em>What if your <code>redis-queue</code> container restarts when <code>--appendonly no</code> and no recent RDB snapshot exists?</em> Every waiting, delayed, and failed job sitting in RAM vanishes instantly, and neither BullMQ nor Express knows what was lost. Always turn on <code>--appendonly yes --appendfsync everysec</code> backed by a persistent Docker volume.</li>
  <li><em>What if your Producer sets <code>prefix: 'labflow'</code>, but you forget to pass <code>prefix: 'labflow'</code> to the Worker?</em> Neither side throws an error! Producer pushes jobs into <code>labflow:labflow-notify:wait</code> while the Worker patiently listens on <code>bull:labflow-notify:wait</code> forever — jobs pile up silently at 0 throughput. That is why exporting <code>QUEUE_PREFIX</code> from a single <code>shared/queues.mjs</code> file is non-negotiable.</li>
</ul>

<h3>How companies do it in practice</h3>
<ul>
  <li><strong>Two distinct environment variables from day one:</strong> Production services declare <code>REDIS_CACHE_URL</code> and <code>REDIS_QUEUE_URL</code> separately — even if both run on the same host in early MVP stages — so moving the queue to a dedicated managed Redis later is a zero-code config change.</li>
  <li><strong>One-command local onboarding:</strong> Every backend repository ships a <code>docker-compose.dev.yml</code> containing PostgreSQL, <code>redis-queue</code> (with <code>noeviction</code> and AOF), and Mailpit (local SMTP catcher), so a new intern or OJT developer runs <code>docker compose up -d</code> and has a safe, isolated sandbox in under a minute.</li>
  <li><strong>Startup policy guard in CI and boot code:</strong> Teams either fail container startup or fire an immediate error log if <code>CONFIG GET maxmemory-policy</code> on the queue Redis is not <code>noeviction</code>, catching misconfigured staging/production Redis instances before any user job enters the queue.</li>
  <li><strong>Strict Producer/Worker separation in code and containers:</strong> API containers never import worker handlers and never instantiate <code>new Worker(...)</code>. Workers live in their own entrypoint (<code>npm run start:worker</code>) and container, with independent scaling and graceful <code>SIGTERM</code> shutdown calling <code>worker.close()</code>.</li>
  <li><strong>Locked-down dashboard + runbook:</strong> Bull Board runs behind SSO / Cloudflare Access / VPN (often on a separate internal admin port or service, not on the public API domain), paired with a written runbook: <em>never</em> hit "Retry All" on failed jobs until you confirm the root cause is fixed and the job handler is idempotent.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[OJT / Intern — FPT Software] "Your project already has Redis running for caching. Why not reuse that exact same Redis instance for BullMQ?"</strong>
    <p><em>Model answer:</em> Cache Redis uses an eviction policy like <code>allkeys-lru</code> and usually disables disk persistence because losing a cache entry is harmless. BullMQ stores active jobs and queue state in Redis, so it requires <code>maxmemory-policy noeviction</code> and AOF persistence; sharing an <code>allkeys-lru</code> Redis means Redis will silently delete queued jobs and internal counters whenever RAM fills up.</p>
    <p><em>Follow-up "why":</em> "With <code>noeviction</code>, what actually happens when Redis hits <code>maxmemory</code> — does it crash?" (No — Redis stays up, preserves every already-queued job, and rejects new write commands with an explicit <code>OOM</code> error so the Producer can log, alert, or fall back cleanly.)</p>
    <p><em>Common mistake:</em> Saying "sharing Redis is too slow." The real problem is conflicting eviction and persistence semantics, not raw speed.</p>
  </li>
  <li><strong>[Junior 1–2 years] "Why does BullMQ require <code>maxRetriesPerRequest: null</code> on a Worker, and should you copy that same setting onto your Express API Producer?"</strong>
    <p><em>Model answer:</em> A BullMQ Worker (and <code>QueueEvents</code>) uses long-lived Redis blocking commands to wait for incoming jobs; <code>ioredis</code> defaults to 20 retries per request and would throw <code>MaxRetriesPerRequestError</code> during temporary reconnects, so BullMQ mandates <code>maxRetriesPerRequest: null</code> for blocking clients. You should <em>not</em> blindly copy <code>null</code> onto your HTTP Producer's <code>Queue</code> connection, because if Redis goes down, <code>queue.add()</code> would hang incoming HTTP requests until proxy timeout instead of failing fast.</p>
    <p><em>Follow-up "why":</em> "What happens if you pass a plain <code>new Redis()</code> instance without <code>maxRetriesPerRequest: null</code> into <code>new Worker(...)</code> in BullMQ 5?" (BullMQ immediately throws <code>BullMQ: Your redis options maxRetriesPerRequest must be null.</code> before the worker even starts.)</p>
    <p><em>Common mistake:</em> Creating one global <code>redis</code> singleton with <code>maxRetriesPerRequest: null</code> and sharing it everywhere across Express routes, cache reads, and Workers.</p>
  </li>
  <li><strong>[Junior–Mid 1–2 years] "Your BullMQ Producer pushes jobs with zero errors, Redis is up, and your Worker process is running — yet <code>waiting</code> keeps growing and the Worker does nothing. What setup bugs do you check first?"</strong>
    <p><em>Model answer:</em> Check four alignment points immediately: (1) do Producer and Worker point to the exact same Redis host/port/DB index; (2) do both use the exact same <code>queueName</code> and BullMQ <code>prefix</code> (mismatching <code>prefix: 'labflow'</code> vs default <code>'bull'</code> produces zero errors while reading different keys); (3) is the queue paused (<code>queue.isPaused()</code>); and (4) did the Worker start with <code>autorun: false</code> or crash on an unhandled Redis auth error.</p>
    <p><em>Follow-up "why":</em> "How would you verify the key mismatch in 10 seconds with <code>redis-cli</code>?" (Check <code>SCAN 0 MATCH *:wait COUNT 100</code> — safer than <code>KEYS *</code> in production — to see which prefix actually holds the waiting list.)</p>
    <p><em>Common mistake:</em> Jumping straight to blaming BullMQ or restarting Redis without checking prefix, DB number, or paused state.</p>
  </li>
  <li><strong>[Mid / Senior 3+ years] "How do you safely expose and operate a Bull Board dashboard in production on a single VPS without introducing security or performance risks?"</strong>
    <p><em>Model answer:</em> First, treat Bull Board as a privileged admin control plane: put it behind strong authentication plus network isolation (VPN, SSH port forwarding, or Cloudflare Access), never public internet. Second, prevent Redis memory bloat by configuring <code>removeOnComplete</code> and <code>removeOnFail</code> bounds so the dashboard is not scanning hundreds of thousands of retained jobs. Third, pair the UI with automated metric alerts (queue depth, oldest job age, failed count) because nobody stares at a dashboard at 3 AM, and require a runbook check before bulk-retrying failed jobs.</p>
    <p><em>Follow-up "why":</em> "Why can opening Bull Board on a queue with 500,000 retained <code>completed</code> jobs hurt your production Redis?" (Large range queries and repeated polling add CPU and network load on single-threaded Redis — see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js — Lesson 12.6</a>.)</p>
    <p><em>Common mistake:</em> Relying solely on Bull Board as a "monitoring system" (a UI you have to open manually is not alerting) or protecting it only with an obscure URL path.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify Redis &amp; BullMQ 5 guardrails:</strong> Run <code>node chay/job-0-2-cai-dat/01-kiem-tra-cau-hinh-redis.mjs</code>. Inspect all three Part A errors and the Part B <code>OOM</code> rejection under <code>noeviction</code>. Then temporarily change <code>'--maxmemory-policy', 'noeviction'</code> on the second server to <code>'--maxmemory-policy', 'allkeys-lru'</code> and run it once: notice how pumping &gt;4 MB into the 2 MB cap silently evicts both <code>labflow:labflow-safe:1</code> (<code>BK-501</code>) and BullMQ's counter key <code>labflow:labflow-safe:id</code>, so the subsequent <code>qSafe.add()</code> for <code>BK-502</code> stops throwing <code>OOM</code>, runs <code>INCR</code> from 0 to regenerate <code>jobId = 1</code>, and overwrites <code>labflow:labflow-safe:1</code> (the final line reports lost/overwritten instead of keeping <code>BK-501</code>) — then change it back to <code>noeviction</code>.</li>
    <li><strong>Test prefix mismatch &amp; fix it:</strong> Run <code>node chay/job-0-2-cai-dat/02-du-an-dau-tien.mjs</code> and confirm all 3 jobs finish (<code>completed: 3</code>) under the <code>labflow:</code> prefix. Next, intentionally change <code>prefix: PREFIX</code> on <code>notifyWorker</code> to <code>prefix: 'bull'</code> (leaving <code>notifyQueue</code> on <code>'labflow'</code>) — observe how the script hangs until the 15 s guard triggers because Producer and Worker look at different namespaces! Restore <code>prefix: PREFIX</code> and re-verify it completes cleanly.</li>
    <li><strong>Operate the Mini-Dashboard:</strong> Run <code>node chay/job-0-2-cai-dat/03-mini-dashboard.mjs</code>. Add a second failed job (<code>BK-705</code> with <code>needsGateway: true</code> and <code>attempts: 1</code>) and adjust <code>initialSettled === 4</code>, then verify <code>GET /admin/queues/summary</code> reports <code>failed: 2</code> with both <code>failedReason</code> entries listed before you retry them.</li>
    <li><strong>Spin up your local Docker queue Redis (on your own machine):</strong> Save the <code>docker-compose.yml</code> from Section 1 in your LabFlow workspace, run <code>docker compose up -d redis-queue</code>, and verify with <code>docker compose exec redis-queue redis-cli -a dev_queue_secret CONFIG GET maxmemory-policy</code> and <code>CONFIG GET appendonly</code> that it returns <code>noeviction</code> and <code>yes</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts in <code>chay/job-0-2-cai-dat/</code> exit with code 0 on your machine, you have witnessed the prefix-mismatch hang and fixed it, and your local Docker <code>redis-queue</code> container reports <code>maxmemory-policy = noeviction</code> and <code>appendonly = yes</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">maxmemory-policy: noeviction</span><span class="v">Redis memory policy that refuses new writes with an explicit OOM error when full instead of silently deleting queued jobs.</span></div>
  <div class="kv"><span class="k">AOF (Append-Only File)</span><span class="v">Redis disk persistence log that records every write command (typically flushed every second with <code>everysec</code>) so queued jobs survive restarts.</span></div>
  <div class="kv"><span class="k">maxRetriesPerRequest: null</span><span class="v">Mandatory <code>ioredis</code> setting for BullMQ blocking connections (<code>Worker</code>, <code>QueueEvents</code>) so waiting loops do not crash on brief reconnects.</span></div>
  <div class="kv"><span class="k">BullMQ prefix</span><span class="v">Namespace prepended to all Redis keys of a queue (<code>&lt;prefix&gt;:&lt;queueName&gt;:*</code>); must be set via BullMQ's <code>prefix</code> option, never <code>ioredis</code>'s <code>keyPrefix</code>.</span></div>
  <div class="kv"><span class="k">defaultJobOptions</span><span class="v">Queue-level defaults (such as <code>attempts</code>, <code>backoff</code>, <code>removeOnComplete</code>, <code>removeOnFail</code>) applied automatically to every added job.</span></div>
  <div class="kv"><span class="k">QueueEvents</span><span class="v">BullMQ class that subscribes to global queue lifecycle events (<code>waiting</code>, <code>active</code>, <code>completed</code>, <code>failed</code>) via a dedicated Redis Stream.</span></div>
  <div class="kv"><span class="k">Bull Board</span><span class="v">Open-source web dashboard mounted on Express/Fastify/NestJS to inspect queue counts, view failed job errors, and retry jobs manually.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never share an <code>allkeys-lru</code> cache Redis with BullMQ: give queues a dedicated Redis container configured with <code>maxmemory-policy noeviction</code>, AOF persistence (<code>--appendonly yes --appendfsync everysec</code>), a Docker volume, authentication, and a healthcheck.</li>
  <li>Respect BullMQ 5's built-in connection guardrails: pass <code>maxRetriesPerRequest: null</code> to blocking clients (<code>Worker</code>, <code>QueueEvents</code>), keep Producers fail-fast, use BullMQ's <code>prefix</code> instead of <code>ioredis</code>'s <code>keyPrefix</code>, and never put <code>:</code> in a queue name (verified in Demo 1).</li>
  <li>Structure even your first queue project into separated <code>shared/connection</code>, <code>shared/queues</code>, <code>producer</code>, and standalone <code>worker</code> layers with bounded <code>removeOnComplete</code>/<code>removeOnFail</code> retention and ordered graceful shutdown (Demo 2).</li>
  <li>A queue dashboard like Bull Board works directly over BullMQ's official getters (<code>getJobCounts</code>, <code>getJobs</code>, <code>job.retry</code>) — always lock it behind admin authentication and network controls (Demo 3).</li>
  <li>Isolate local development completely from production Redis and SMTP (learning from cuongthai.com's 10/10/2026 sandbox incident) using local Docker Compose, distinct prefixes, and local mail sandboxes.</li>
  <li>Next step: put Section 0 together in <a href="/courses/background-jobs/learn?lessonSlug=job-0-3-lab">Lesson 0.3 — Lab 0 &amp; Project Milestone 0</a>, and then inspect every job state in <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1 — The life of a job</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Official reference for Redis configuration (<code>noeviction</code>), connections, <code>QueueEvents</code>, graceful shutdown, and production checklists.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Repository</span><span class="lc-sub">Read the actual <code>RedisConnection</code> guardrails, Lua scripts, and TypeScript definitions behind BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Deep reference on AOF/RDB persistence, <code>maxmemory-policy</code>, ACL security, and memory management.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Môi trường &amp; cài đặt</span>
<h2>Cài Redis và BullMQ đúng chuẩn production: Redis riêng cho hàng đợi, rào chắn kết nối, cấu trúc dự án và bảng điều khiển</h2>
<p class="lead">Cho một hàng đợi chạy thử trên localhost chỉ mất năm phút; nhưng cài Redis và BullMQ sao cho job không biến mất âm thầm trên một chiếc VPS đang chịu tải thì phải cấu hình đúng ngay từ ngày đầu. Trong bài này, bạn sẽ dựng cấu hình Redis chuyên dụng cho BullMQ trong Docker, kiểm chứng sống các rào chắn kết nối của BullMQ 5, tổ chức cấu trúc dự án tách bạch Producer / Worker / QueueEvents đầu tiên cho <strong>LabFlow Notify</strong>, và tự tay chạy một bảng điều khiển hàng đợi dùng đúng các API giám sát chính thức của BullMQ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-0-2-cai-dat">Redis — Bài 0.2: Cho Redis chạy lên</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Bài 13.2: BullMQ căn bản (Queue, Worker, và một job thực chất là gì trong Redis)</a>: cách bật Redis cơ bản, ba đối tượng cốt lõi (<code>Queue</code>, <code>Worker</code>, <code>Job</code>), soi hash của một job trong Redis, tốc độ <code>addBulk</code> và đo <code>concurrency</code> cho tác vụ I/O so với CPU. Ta không giảng lại phần nhập môn đó — toàn bộ bài này đi sâu vào cấu hình Redis chuyên biệt cho hàng đợi (<code>noeviction</code>, lưu đĩa, tách khỏi cache), rào chắn kết nối BullMQ 5, kiến trúc thư mục Producer/Worker chuẩn và bảng điều khiển (dashboard).</p></div>

<h3>1. Cấu hình Redis riêng cho BullMQ trong Docker: vì sao KHÔNG dùng chung Redis cache</h3>
<p>Lỗi cài đặt phổ biến nhất ở các đội Node.js — nhất là khi chạy mọi thứ trên một chiếc VPS gọn nhẹ — là trỏ thẳng BullMQ vào đúng instance (thể hiện) Redis đang dùng để cache API hoặc lưu phiên đăng nhập (session). Nghe qua có vẻ tiết kiệm: "Redis đã chạy sẵn ở cổng 6379 rồi, bật thêm container thứ hai làm gì?" Nhưng trên thực tế, <strong>cache (bộ nhớ đệm)</strong> và <strong>queue (hàng đợi)</strong> có hai quy tắc sinh tồn ngược nhau hoàn toàn.</p>
<p>Hãy liên tưởng tới hai khu vực lưu trữ trong một quán cà phê nhỏ:</p>
<ul>
  <li><strong>Redis làm Cache = kệ trưng bày mẫu ở quầy:</strong> khi kệ chật, nhân viên vứt bớt mẫu cũ nhất ít ai xem để nhường chỗ cho mẫu mới (chính sách <code>allkeys-lru</code> — trục xuất khoá ít dùng gần đây nhất). Không có gì hỏng cả, vì công thức thật vẫn còn nguyên trong bếp (cơ sở dữ liệu PostgreSQL).</li>
  <li><strong>Redis làm Hàng đợi = tủ giữ phiếu đơn hàng đang chờ giao:</strong> mỗi phiếu là một việc thật khách đang đợi (email xác nhận đặt phòng LabFlow, hoá đơn thanh toán, thông báo nhắc lịch trước 24 giờ). Nếu tủ đầy mà tự động xé âm thầm các phiếu chờ để lấy chỗ trống, khách mất thông báo mà hệ thống thậm chí chẳng báo một dòng lỗi nào.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Cấu hình</th>
      <th>Redis cho Cache / Session</th>
      <th>Redis cho Hàng đợi BullMQ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>maxmemory-policy</code></strong> (chính sách khi đầy RAM)</td>
      <td><code>allkeys-lru</code> hoặc <code>volatile-lru</code> (tự đẩy bớt khoá cũ khi đầy)</td>
      <td><strong><code>noeviction</code> (bắt buộc)</strong> — từ chối lệnh ghi mới bằng lỗi <code>OOM</code> rõ ràng thay vì xoá job</td>
    </tr>
    <tr>
      <td><strong>Lưu bền vững xuống đĩa (persistence)</strong></td>
      <td>Thường tắt (<code>--save "" --appendonly no</code>); cache mất có thể làm ấm lại</td>
      <td><strong>Bật AOF</strong> (<code>--appendonly yes --appendfsync everysec</code>) kèm snapshot RDB trên Docker volume để job sống sót qua lần khởi động lại</td>
    </tr>
    <tr>
      <td><strong>Trần bộ nhớ <code>maxmemory</code></strong></td>
      <td>Đặt chặt (vd 128–256 MB) để cache không ăn lấn RAM</td>
      <td>Tính dư cho đỉnh ùn (burst backlog) + khoảng thở, và gắn cảnh báo từ trước khi chạm trần</td>
    </tr>
    <tr>
      <td><strong>Phạm vi mạng</strong></td>
      <td>Mạng nội bộ Docker (hoặc <code>127.0.0.1</code> trên máy dev)</td>
      <td>Mạng nội bộ Docker + mật khẩu (<code>--requirepass</code> / ACL); tuyệt đối không mở ra <code>0.0.0.0</code></td>
    </tr>
    <tr>
      <td><strong>Hành vi khi chạm trần</strong></td>
      <td>Tỷ lệ trúng cache giảm; ứng dụng đọc lùi về PostgreSQL</td>
      <td><code>queue.add()</code> ném lỗi <code>OOM</code> để Producer ghi log, báo động, hoặc chuyển sang dự phòng Outbox thay vì mất việc âm thầm</td>
    </tr>
  </tbody>
</table>

<p>Một container Redis đạt chuẩn cho BullMQ xếp chồng bốn lớp bảo vệ từ đĩa cứng lên tới kiểm tra sức khoẻ (healthcheck):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Healthcheck</span><span class="lz-v">Docker chạy <code>redis-cli ping</code> định kỳ vài giây một lần để container API và Worker chỉ khởi động sau khi Redis thật sự sẵn sàng nhận lệnh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Mạng &amp; Xác thực</span><span class="lz-v">Gắn chặt vào <code>127.0.0.1</code> ở máy dev (hoặc chỉ nằm trong mạng nội bộ Docker ở production) kèm <code>--requirepass</code> để người ngoài internet không thể đọc hay chèn job giả.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chính sách RAM</span><span class="lz-v"><code>--maxmemory-policy noeviction</code> đi cùng trần <code>--maxmemory</code> rõ ràng để Redis không bao giờ xoá ngầm job đang chờ và cũng không gây tràn RAM khiến hệ điều hành giết container hàng xóm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Lưu đĩa (AOF)</span><span class="lz-v"><code>--appendonly yes --appendfsync everysec</code> (Append-Only File — tệp nhật ký ghi nối đuôi đồng bộ đĩa mỗi giây) gắn vào Docker volume có tên (<code>redis_queue_data:/data</code>) để tối đa chỉ rủi ro ~1 giây lệnh ghi nếu mất điện đột ngột.</span></div>
</div>

<p>Dưới đây là tệp <code>docker-compose.yml</code> sạch gọn tách riêng <code>redis-cache</code> và <code>redis-queue</code> trên máy cá nhân của bạn (và ánh xạ thẳng lên VPS). Để ý rằng trên máy dev, <code>redis-queue</code> chỉ gắn vào <code>127.0.0.1:6380</code> (tránh đụng cổng <code>6379</code> của Redis cache). <em>(Đoạn cấu hình YAML này chỉ để minh hoạ, không chạy trong bài vì máy soạn không cài Docker; hành vi chính sách bộ nhớ và lỗi đầy RAM tương đương của Redis đã được chạy thật ở Demo 1 ngay bên dưới. Xem thêm <a href="/courses/docker/learn?lessonSlug=dk-10-2-tang-du-lieu">Docker — Bài 10.2: Tầng dữ liệu Postgres và Redis</a> và hẹn phần Compose chạy Worker trên production ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Tách riêng Redis cache và Redis hàng đợi ngay từ ngày đầu</span>
services:
  redis-cache:
    image: redis:7-alpine
    command: &gt;
      redis-server
      --maxmemory 128mb
      --maxmemory-policy allkeys-lru
      --save ""
      --appendonly no
    ports:
      - "127.0.0.1:6379:6379"

  redis-queue:
    image: redis:7-alpine
    command: &gt;
      redis-server
      --requirepass dev_queue_secret
      --maxmemory 256mb
      --maxmemory-policy noeviction
      --appendonly yes
      --appendfsync everysec
    ports:
      - "127.0.0.1:6380:6379"
    volumes:
      - redis_queue_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "dev_queue_secret", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  redis_queue_data:</code></pre>

<div class="note-ct"><p><strong>Tình huống thật từ cuongthai.com:</strong> Máy chủ production đang chạy toàn bộ Next.js, Express + TypeScript, PostgreSQL và Redis bằng Docker Compose trên một chiếc <strong>VPS 6 GB RAM</strong> duy nhất, trong đó Redis hiện có đang chạy như một cache <code>allkeys-lru</code>. Nếu gắn BullMQ vào VPS đó, bắt buộc phải bật thêm một dịch vụ <strong><code>redis-queue</code> riêng biệt</strong> đặt <code>maxmemory-policy noeviction</code>, bật AOF, và giới hạn trần <code>maxmemory</code> hợp lý để một đợt ùn hàng đợi không ăn hết RAM của PostgreSQL hay khiến Linux OOM killer giết container (<code>Exited (137)</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng ảnh Docker <code>redis:7-alpine</code> mặc định là đã đủ an toàn cho hàng đợi.</strong> Ảnh mặc định đúng là đặt sẵn <code>noeviction</code>, <em>nhưng</em> khi chưa bật <code>--appendonly yes</code> nó chỉ chụp RDB thưa thớt — nghĩa là container sập đột ngột hoặc VPS khởi động lại có thể làm bay sạch nhiều phút job đang nằm trong RAM. Nguy hiểm hơn, nếu ai đó chép cấu hình cache <code>allkeys-lru</code> sang container hàng đợi, BullMQ chỉ in một dòng cảnh báo lúc khởi động, vẫn nhận <code>queue.add()</code> bình thường, rồi xoá ngầm job ngay khi RAM căng (xem thêm <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis — Bài 9.2</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a> cho phần tinh chỉnh bộ nhớ sâu hơn).</p></div>

<h3>2. Rào chắn kết nối của BullMQ 5: <code>maxRetriesPerRequest</code>, <code>prefix</code> và kiểm chứng chạy thật</h3>
<p>Cài BullMQ vào dự án Node.js chỉ cần một lệnh: <code>npm i bullmq ioredis</code> (BullMQ có sẵn <code>ioredis</code> làm gói phụ thuộc; cài thêm <code>ioredis</code> tường minh giúp bạn tự soi Redis hoặc dùng chung kiểu cấu hình gọn gàng). Trước khi viết dòng code đầu tiên, hãy nắm bốn luật cứng được viết thẳng trong lớp <code>RedisConnection</code> của BullMQ 5 (đã kiểm trực tiếp trong mã nguồn <code>bullmq@5.81.6</code>):</p>
<ol>
  <li><strong>Phiên bản máy chủ Redis:</strong> BullMQ 5 từ chối chạy với Redis thấp hơn <code>5.0.0</code> và in khuyến nghị mạnh nên dùng từ <code>6.2.0</code> trở lên (thư viện còn tự nhận diện cả Valkey và Dragonfly). Chạy Redis 7 hoặc 8 là đáp ứng trọn vẹn.</li>
  <li><strong><code>maxRetriesPerRequest: null</code> bắt buộc cho kết nối chờ chặn (blocking connection — <code>Worker</code> và <code>QueueEvents</code>), KHÔNG nên áp cho Producer (<code>Queue</code>):</strong> Một <code>Worker</code> giữ lệnh chờ lâu trên Redis để hứng job mới ngay khi có, và <code>QueueEvents</code> chờ đọc trên Redis Stream <code>events</code>. Mặc định, <code>ioredis</code> chỉ thử lại một lệnh tối đa 20 lần rồi ném lỗi <code>MaxRetriesPerRequestError</code>, làm chết luôn Worker đang chờ nếu mạng chập chờn ngắn. Do đó BullMQ ép buộc <code>maxRetriesPerRequest: null</code> cho kết nối blocking — nếu bạn truyền một đối tượng <code>new Redis()</code> mặc định vào <code>Worker</code>, BullMQ ném lỗi ngay lập tức. Ngược lại, <code>Queue</code> (Producer) là kết nối <em>không chờ chặn (non-blocking)</em>: giữ số lần thử lại hữu hạn nhỏ (vd <code>maxRetriesPerRequest: 2</code>) giúp API Express <strong>báo lỗi nhanh (fail-fast)</strong> và trả 503 có kiểm soát thay vì treo vô tận mọi request HTTP lúc Redis sập.</li>
  <li><strong>Tuyệt đối không dùng <code>keyPrefix</code> của <code>ioredis</code> — hãy dùng <code>prefix</code> của BullMQ:</strong> BullMQ chạy các script Lua nguyên tử tự ghép tên khoá bên trong Redis. Nếu bạn truyền một client <code>ioredis</code> có đặt <code>keyPrefix</code>, BullMQ lập tức chặn và ném lỗi. Muốn đặt không gian tên (namespace) riêng theo ứng dụng hoặc môi trường (thay tiền tố mặc định <code>bull</code> bằng vd <code>labflow</code>), hãy truyền <code>prefix: 'labflow'</code> vào tuỳ chọn của <code>Queue</code>, <code>Worker</code> và <code>QueueEvents</code>.</li>
  <li><strong>Tên hàng đợi không được chứa dấu hai chấm (<code>:</code>):</strong> Vì BullMQ ghép mọi khoá Redis theo mẫu <code>&lt;prefix&gt;:&lt;queueName&gt;:&lt;hậu-tố&gt;</code>, đặt tên hàng đợi kiểu <code>labflow:notify</code> sẽ văng lỗi <code>Queue name cannot contain :</code> ngay trong hàm khởi tạo. Hãy dùng dấu gạch ngang (<code>labflow-notify</code>).</li>
</ol>

<p><strong>Ghi chú chạy demo trên máy của bạn:</strong> Mọi output trong bài được đo thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — thời gian và số khối đệm trên máy bạn sẽ hơi khác). Trên máy cá nhân dùng Node 22 LTS, các tệp <code>.mjs</code> chạy thẳng bằng <code>node ten-tep.mjs</code> (nếu bạn viết tệp <code>.ts</code> dùng cú pháp kiểu xoá được, Node chạy thẳng mặc định từ bản 22.18+ / 23.6+; bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types file.ts</code>). Hàm nội bộ <code>batRedisTam</code> trong các script ở đây chỉ bật một <code>redis-server</code> tạm biệt lập ở các cổng <code>18621–18624</code> rồi tự tắt trong khối <code>finally</code>. Để tự chép và chạy <strong>Demo 2 và Demo 3</strong> với container Docker <code>redis-queue</code> ở cổng <code>6380</code> trên máy bạn (riêng <strong>Demo 1</strong> hãy giữ nguyên <code>batRedisTam</code> vì Demo 1 cần một Redis <code>allkeys-lru</code> và một Redis trần chặt <code>2mb</code> — bơm ~4 MB vào container <code>256mb</code> sẽ không chạm trần <code>OOM</code>): cài <code>npm i bullmq ioredis</code>, bỏ dòng import/gọi <code>batRedisTam</code> và <code>await r.tat()</code>, rồi truyền <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>. Khi chạy lại Demo 2 hoặc Demo 3 trên Redis có bật AOF, nhớ gọi <code>await queue.obliterate({ force: true })</code> ngay lúc khởi đầu (hoặc đổi <code>QUEUE_NAME</code>) để các job tồn từ lần chạy trước — như job trễ 5 giây <code>BK-704</code> ở Demo 3 — không làm nhảy bộ đếm kết thúc sớm.</p>

<p>Ta hãy kiểm chứng sống cả bốn rào chắn trên — đồng thời so sánh trực tiếp <code>allkeys-lru</code> với <code>noeviction</code> khi chạm trần 2 MB RAM — trong Demo 1:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-2-cai-dat/01-kiem-tra-cau-hinh-redis.mjs</span>
<span class="tok-comment">// Demo 1: Kiểm chứng các lỗi cấu hình hay gặp nhất khi nối BullMQ 5 với Redis:</span>
<span class="tok-comment">//   (1) Worker thiếu maxRetriesPerRequest: null, keyPrefix của ioredis, dấu ':' trong tên hàng đợi</span>
<span class="tok-comment">//   (2) Redis cache (cảnh báo allkeys-lru) vs Redis queue (noeviction báo lỗi OOM rõ ràng, giữ nguyên job#1)</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT_LRU = 18621;
const PORT_NOEVICT = 18622;
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

console.log('=== PHẦN A: Kiểm tra rào chắn kết nối &amp; tên hàng đợi của BullMQ 5 ===');

<span class="tok-comment">// 1) Truyền instance ioredis mặc định (maxRetriesPerRequest = 20) vào Worker -&gt; lỗi ngay</span>
const badWorkerClient = new Redis({ host: '127.0.0.1', port: PORT_NOEVICT, lazyConnect: true });
try {
  new Worker('labflow-check', async () =&gt; {}, { connection: badWorkerClient, autorun: false });
} catch (err) {
  console.log(&#96;[Bẫy 1 - Worker thiếu maxRetriesPerRequest: null] &#36;{err.message}&#96;);
} finally {
  badWorkerClient.disconnect();
}

<span class="tok-comment">// 2) Truyền instance ioredis có keyPrefix vào Queue -&gt; lỗi ngay</span>
const prefixedClient = new Redis({ host: '127.0.0.1', port: PORT_NOEVICT, keyPrefix: 'app:', lazyConnect: true });
try {
  new Queue('labflow-check', { connection: prefixedClient });
} catch (err) {
  console.log(&#96;[Bẫy 2 - Dùng keyPrefix của ioredis] &#36;{err.message}&#96;);
} finally {
  prefixedClient.disconnect();
}

<span class="tok-comment">// 3) Tên hàng đợi chứa dấu ':' -&gt; lỗi ngay</span>
try {
  new Queue('labflow:notify', { connection: { host: '127.0.0.1', port: PORT_NOEVICT } });
} catch (err) {
  console.log(&#96;[Bẫy 3 - Tên hàng đợi có dấu ':'] &#36;{err.message}&#96;);
}

console.log('&#92;n=== PHẦN B: Redis cache (allkeys-lru) vs Redis queue (noeviction) ===');

<span class="tok-comment">// Bật Redis kiểu cache (allkeys-lru) để thấy BullMQ cảnh báo ngay khi kết nối</span>
const rLru = await batRedisTam(PORT_LRU, ['--maxmemory', '4mb', '--maxmemory-policy', 'allkeys-lru']);
let qLru;
try {
  console.log('[Kiểm tra Redis kiểu cache: maxmemory-policy = allkeys-lru]');
  qLru = new Queue('labflow-lru-check', {
    connection: { host: '127.0.0.1', port: rLru.port, maxRetriesPerRequest: 2 },
    prefix: 'labflow',
  });
  await qLru.waitUntilReady();
} finally {
  if (qLru) await qLru.close();
  await rLru.tat();
}

<span class="tok-comment">// Bật Redis chuẩn hàng đợi (noeviction, trần 2 MB) rồi ép chạm trần để thấy lỗi OOM rõ ràng</span>
const rNoEvict = await batRedisTam(PORT_NOEVICT, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']);
const admin = new Redis({ host: '127.0.0.1', port: rNoEvict.port });
let qSafe;
try {
  const [, policy] = await admin.config('GET', 'maxmemory-policy');
  const infoServer = await admin.info('server');
  const verMatch = infoServer.match(/redis_version:([^&#92;r&#92;n]+)/);
  console.log(&#96;&#92;n[Redis chuẩn queue] version=&#36;{verMatch?.[1] ?? 'unknown'}, maxmemory-policy=&#36;{policy}&#96;);

  qSafe = new Queue('labflow-safe', {
    connection: { host: '127.0.0.1', port: rNoEvict.port, maxRetriesPerRequest: 2 },
    prefix: 'labflow',
  });
  const okJob = await qSafe.add('booking-confirm', { bookingId: 'BK-501' });
  const keys = (await admin.keys('labflow:labflow-safe:*')).sort();
  console.log(&#96;[Thêm job bình thường] OK -&gt; job#&#36;{okJob.id}, khoá Redis dùng prefix 'labflow': &#36;{keys.join(', ')}&#96;);

  <span class="tok-comment">// Bơm dữ liệu vào Redis cho đến khi chạm sát trần 2 MB (khối 64 KB trước, rồi khối 2 KB lấp khe dư)</span>
  const bigChunk = 'x'.repeat(64 * 1024);
  const smallChunk = 'y'.repeat(2 * 1024);
  let paddedBig = 0;
  let paddedSmall = 0;
  try {
    for (let i = 0; i &lt; 64; i++) {
      await admin.set(&#96;pad:big:&#36;{i}&#96;, bigChunk);
      paddedBig += 1;
    }
  } catch { <span class="tok-comment">/* đã gần chạm trần */</span> }
  try {
    for (let i = 0; i &lt; 64; i++) {
      await admin.set(&#96;pad:small:&#36;{i}&#96;, smallChunk);
      paddedSmall += 1;
    }
  } catch { <span class="tok-comment">/* đã chạm sát trần maxmemory 2 MB */</span> }
  console.log(&#96;[Ép chạm trần maxmemory 2 MB] đã bơm &#36;{paddedBig} khối 64 KB + &#36;{paddedSmall} khối 2 KB&#96;);

  <span class="tok-comment">// Thử đẩy thêm 1 job khi Redis đã đầy -&gt; noeviction từ chối rõ ràng, không xoá job#1</span>
  try {
    await qSafe.add('booking-confirm', { bookingId: 'BK-502', note: 'n'.repeat(2048) });
    console.log('[Thêm job lúc đầy RAM] bất ngờ thành công');
  } catch (err) {
    console.log(&#96;[Thêm job lúc đầy RAM với noeviction] Producer BẮT ĐƯỢC LỖI: &#36;{err.message}&#96;);
  }

  const stillAlive = await admin.hget('labflow:labflow-safe:1', 'data');
  if (stillAlive === '{"bookingId":"BK-501"}') {
    console.log(&#96;[Kiểm tra job#1 đã lưu trước đó] vẫn còn nguyên vẹn: &#36;{stillAlive}&#96;);
  } else {
    const preview = stillAlive ? &#96;&#36;{stillAlive.slice(0, 60)}...&#96; : 'null';
    console.log(&#96;[Kiểm tra job#1 đã lưu trước đó] ĐÃ MẤT hoặc bị ghi đè! Dữ liệu ở job#1: &#36;{preview}&#96;);
  }
} finally {
  if (qSafe) await qSafe.close();
  admin.disconnect();
  await rNoEvict.tat();
}</code></pre>

<pre><code class="language-bash">node chay/job-0-2-cai-dat/01-kiem-tra-cau-hinh-redis.mjs</code></pre>

<div class="out">=== PHẦN A: Kiểm tra rào chắn kết nối &amp; tên hàng đợi của BullMQ 5 ===
[Bẫy 1 - Worker thiếu maxRetriesPerRequest: null] BullMQ: Your redis options maxRetriesPerRequest must be null.
[Bẫy 2 - Dùng keyPrefix của ioredis] BullMQ: ioredis does not support ioredis prefixes, use the prefix option instead.
[Bẫy 3 - Tên hàng đợi có dấu ':'] Queue name cannot contain :

=== PHẦN B: Redis cache (allkeys-lru) vs Redis queue (noeviction) ===
[Kiểm tra Redis kiểu cache: maxmemory-policy = allkeys-lru]
IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"

[Redis chuẩn queue] version=8.2.2, maxmemory-policy=noeviction
[Thêm job bình thường] OK -&gt; job#1, khoá Redis dùng prefix 'labflow': labflow:labflow-safe:1, labflow:labflow-safe:events, labflow:labflow-safe:id, labflow:labflow-safe:marker, labflow:labflow-safe:meta, labflow:labflow-safe:wait
[Ép chạm trần maxmemory 2 MB] đã bơm 8 khối 64 KB + 22 khối 2 KB
[Thêm job lúc đầy RAM với noeviction] Producer BẮT ĐƯỢC LỖI: OOM command not allowed when used memory &gt; 'maxmemory'. script: 808626431266f2e834f108cac6b35ce556927132, on @user_script:507.
[Kiểm tra job#1 đã lưu trước đó] vẫn còn nguyên vẹn: {"bookingId":"BK-501"}</div>

<p>Đọc kỹ ba dòng cuối — đó chính là lý do <code>noeviction</code> không thể nhân nhượng. Thứ nhất, thông báo lỗi còn để lộ luôn script Lua nội bộ của BullMQ (<code>@user_script:507</code>) đang chạy nguyên tử bên trong Redis. Thứ hai, khi bộ nhớ chạm trần 2 MB, Redis <strong>từ chối lệnh ghi mới rất rõ ràng</strong> để Producer bắt được lỗi <code>OOM</code> tường minh (từ đó ghi log, bắn cảnh báo, hoặc chuyển sang dự phòng Transactional Outbox ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), trong khi <strong><code>job#1</code> (<code>BK-501</code>) vẫn còn nguyên vẹn 100%</strong> chứ không bị trục xuất âm thầm.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng chung một đối tượng kết nối <code>maxRetriesPerRequest: null</code> cho cả API Express (Producer) lẫn Worker.</strong> Nếu route API gọi <code>await notifyQueue.add(...)</code> qua kết nối đặt <code>maxRetriesPerRequest: null</code> mà Redis sập, Promise đó sẽ treo vô hạn cho tới khi proxy phía trước (như mốc ~100–125 giây lỗi <code>524</code> của Cloudflare trên cuongthai.com) chặt ngang request — làm kẹt hàng loạt kết nối HTTP đang mở trên máy chủ Express. Luôn tách hai cấu hình kết nối: <strong>báo lỗi nhanh (fail-fast)</strong> (<code>maxRetriesPerRequest</code> nhỏ) cho Producer, và <strong><code>maxRetriesPerRequest: null</code></strong> chỉ dành riêng cho Worker và <code>QueueEvents</code>.</p></div>

<h3>3. Cấu trúc dự án Producer / Worker / QueueEvents tách biệt đầu tiên cho LabFlow Notify</h3>
<p>Ở các bài hướng dẫn ngắn, người ta hay nhét cả <code>new Queue(...)</code> lẫn <code>new Worker(...)</code> vào chung một tệp <code>index.js</code> 30 dòng. Cách đó chỉ dùng để kiểm tra máy chạy được hay chưa; mang sang đồ án thật hay đi làm sẽ sinh hai lỗi chí mạng: (1) code xử lý nặng của Worker chiếm chung event loop với HTTP Express, và (2) tên hàng đợi, <code>prefix</code>, <code>defaultJobOptions</code> bị lệch nhau giữa các tệp. Hãy hình dung mặt bằng một nhà hàng: <strong>quầy lễ tân</strong> (<code>producer</code>) nhận phiếu, <strong>phòng bếp riêng</strong> (<code>worker</code>) nấu món, <strong>cuốn quy định chung</strong> (<code>shared/</code>) chốt tên món và định dạng phiếu, còn <strong>loa báo trạng thái</strong> (<code>QueueEvents</code>) phát thông báo toàn hệ thống mỗi khi món đổi bước.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>shared/connection.mjs</code> — Hai hồ sơ kết nối Redis</div><div class="lz-nsub">Xuất riêng <code>producerConnection</code> (fail-fast <code>maxRetriesPerRequest: 2</code>) và <code>workerConnection</code> (blocking <code>maxRetriesPerRequest: null</code>), đọc host/port/password và <code>BULL_PREFIX</code> từ biến môi trường.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>shared/queues.mjs</code> — Một nguồn sự thật duy nhất</div><div class="lz-nsub">Khai báo tên hàng đợi (vd <code>labflow-notify</code>), dùng chung <code>prefix: 'labflow'</code>, và đặt sẵn <code>defaultJobOptions</code> (<code>attempts</code>, <code>backoff</code>, <code>removeOnComplete</code>, <code>removeOnFail</code>) để bộ nhớ Redis không phình vô hạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>producer.mjs</code> (nằm trong API Express)</div><div class="lz-nsub">Chỉ import <code>Queue</code> và đẩy các ID gọn nhẹ sau khi kiểm tra đầu vào và lưu xong PostgreSQL. Tuyệt đối không import hàm xử lý nặng của Worker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>worker.mjs</code> &amp; <code>events.mjs</code> (tiến trình riêng)</div><div class="lz-nsub">Chạy <code>new Worker(...)</code> trong tiến trình/container Node riêng với <code>concurrency</code> có kiểm soát, kèm <code>QueueEvents</code> nghe dòng sự kiện <code>&lt;prefix&gt;:&lt;queue&gt;:events</code> cho log tập trung hoặc cập nhật thời gian thực.</div></div></div>
</div>

<p>Chú ý kỹ hai điểm ta chốt ngay trong <code>defaultJobOptions</code> và quy trình tắt tiến trình ngay từ bài đầu:</p>
<ul>
  <li><strong><code>removeOnComplete: { count: 50 }</code> và <code>removeOnFail: { count: 100 }</code>:</strong> Mặc định, BullMQ giữ lại job đã chạy xong trong Redis mãi mãi nếu bạn không dặn dọn! Trên ứng dụng có lưu lượng đều, hàng triệu hash cũ sẽ lặng lẽ ăn sạch trần 256 MB của <code>redis-queue</code> cho tới khi <code>noeviction</code> bắt đầu từ chối job mới. Giữ lại đúng N job gần nhất (hoặc giới hạn theo số giây <code>age</code> — học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>) giúp Redis luôn gọn mà bảng điều khiển vẫn xem lại được các lượt chạy gần đây.</li>
  <li><strong>Thứ tự tắt êm (graceful shutdown):</strong> Luôn đóng theo đúng thứ tự <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.close()</code>. Gọi <code>worker.close()</code> trước báo cho BullMQ ngừng nhận job mới và làm nốt job đang dở tay trước khi thoát (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>).</li>
</ul>

<p>Trong Demo 2, ta chạy trọn vẹn cả bốn lớp cho <strong>LabFlow Notify</strong> trong một script tự đủ (với ranh giới rạch ròi giống hệt cấu trúc thư mục ở trên). Vì môi trường máy soạn không chạy Mailpit, hàm gửi email được tách rõ thành hộp cát cục bộ (<code>sendMailSandbox</code>) ghi ra console thay vì chạm SMTP thật. Hãy quan sát <code>job#2</code> cố tình gặp lỗi SMTP tạm thời ở lần 1, tự retry sau 120 ms rồi thành công ở lần 2 trong lúc <code>QueueEvents</code> phát từng bước trạng thái trực tiếp:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-2-cai-dat/02-du-an-dau-tien.mjs</span>
<span class="tok-comment">// Demo 2: Cấu trúc Producer / Worker / QueueEvents tách biệt cho LabFlow Notify</span>
<span class="tok-comment">//   - Tách cấu hình kết nối: Producer fail-fast (maxRetriesPerRequest: 2) vs Worker/QueueEvents blocking (null)</span>
<span class="tok-comment">//   - Dùng prefix riêng ('labflow') và defaultJobOptions thống nhất</span>
<span class="tok-comment">//   - Mô phỏng máy gửi mail cục bộ (không gọi SMTP thật), tắt êm theo thứ tự chuẩn</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18623;
const PREFIX = 'labflow';
const QUEUE_NAME = 'labflow-notify';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

<span class="tok-comment">// Mô phỏng cổng gửi email cục bộ (thay cho Mailpit vì máy soạn không chạy Mailpit)</span>
async function sendMailSandbox({ to, bookingId, room, attempt }) {
  await sleep(60);
  return { mailbox: 'sandbox-console', to, subject: &#96;[LabFlow] Xác nhận &#36;{bookingId} (&#36;{room})&#96;, attempt };
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);

<span class="tok-comment">// 1) Tầng shared/connection: tách cấu hình cho Producer (non-blocking) vs Worker/Events (blocking)</span>
const producerConnection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConnection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

const inspect = new Redis({ host: '127.0.0.1', port: r.port });
let notifyQueue, notifyEvents, notifyWorker;

try {
  <span class="tok-comment">// 2) Tầng shared/queues: chuẩn hoá prefix và defaultJobOptions ở một chỗ duy nhất</span>
  notifyQueue = new Queue(QUEUE_NAME, {
    connection: producerConnection,
    prefix: PREFIX,
    defaultJobOptions: {
      attempts: 2,
      backoff: { type: 'fixed', delay: 120 },
      removeOnComplete: { count: 50 },
      removeOnFail: { count: 100 },
    },
  });

  <span class="tok-comment">// 3) Tầng giám sát sự kiện toàn cục (QueueEvents đọc Redis Stream labflow:labflow-notify:events)</span>
  notifyEvents = new QueueEvents(QUEUE_NAME, { connection: workerConnection, prefix: PREFIX });
  await notifyEvents.waitUntilReady();

  notifyEvents.on('waiting', ({ jobId }) =&gt; {
    console.log(&#96;[QueueEvents] waiting   -&gt; job#&#36;{jobId}&#96;);
  });
  notifyEvents.on('active', ({ jobId }) =&gt; {
    console.log(&#96;[QueueEvents] active    -&gt; job#&#36;{jobId}&#96;);
  });
  notifyEvents.on('completed', ({ jobId, returnvalue }) =&gt; {
    const formatted = typeof returnvalue === 'string' ? returnvalue : JSON.stringify(returnvalue);
    console.log(&#96;[QueueEvents] completed -&gt; job#&#36;{jobId} | result=&#36;{formatted}&#96;);
  });
  notifyEvents.on('failed', ({ jobId, failedReason }) =&gt; {
    console.log(&#96;[QueueEvents] failed    -&gt; job#&#36;{jobId} | reason=&#36;{failedReason}&#96;);
  });

  <span class="tok-comment">// 4) Tầng Worker (ở dự án thật chạy trong tiến trình / container riêng)</span>
  let completedCount = 0;
  let resolveDone;
  const allCompleted = new Promise((res) =&gt; { resolveDone = res; });

  notifyWorker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      const attempt = job.attemptsMade + 1;
      const { bookingId, email, room, simulateTempError } = job.data;

      if (simulateTempError &amp;&amp; attempt === 1) {
        console.log(&#96;[Worker] job#&#36;{job.id} (&#36;{bookingId}) gặp lỗi SMTP tạm thời ở lần &#36;{attempt} -&gt; chờ BullMQ retry&#96;);
        throw new Error('SMTP_421_TRY_AGAIN');
      }

      const receipt = await sendMailSandbox({ to: email, bookingId, room, attempt });
      console.log(&#96;[Worker] job#&#36;{job.id} gửi mail hộp cát thành công -&gt; &#36;{receipt.to} (lần &#36;{attempt})&#96;);
      return receipt;
    },
    { connection: workerConnection, prefix: PREFIX, concurrency: 2 },
  );

  notifyWorker.on('completed', () =&gt; {
    completedCount += 1;
    if (completedCount === 3) resolveDone();
  });

  await notifyWorker.waitUntilReady();

  <span class="tok-comment">// 5) Tầng Producer (giống route POST /api/v1/bookings trong Express)</span>
  const bookings = [
    { bookingId: 'BK-601', email: 'an.se18@fpt.edu.vn', room: 'Lab-IoT-A', simulateTempError: false },
    { bookingId: 'BK-602', email: 'binh.se18@fpt.edu.vn', room: 'Lab-Net-B', simulateTempError: true },
    { bookingId: 'BK-603', email: 'chi.se18@fpt.edu.vn', room: 'Lab-AI-C', simulateTempError: false },
  ];

  for (const b of bookings) {
    const job = await notifyQueue.add('booking-confirm', b);
    console.log(&#96;[Producer] đã đẩy job#&#36;{job.id} (&#36;{b.bookingId} -&gt; &#36;{b.room})&#96;);
  }

  await allCompleted;
  await sleep(100);

  <span class="tok-comment">// Soi các khoá BullMQ sinh ra dưới prefix 'labflow' và số đếm cuối</span>
  const keys = (await inspect.keys(&#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:*&#96;)).sort();
  const counts = await notifyQueue.getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed');
  const bullVersion = await notifyQueue.getVersion();
  console.log(&#96;&#92;n[Kiểm tra Redis] meta version = &#36;{bullVersion}&#96;);
  console.log(&#96;[Kiểm tra Redis] tổng &#36;{keys.length} khoá dưới tiền tố '&#36;{PREFIX}:': &#36;{keys.join(', ')}&#96;);
  console.log(&#96;[Tổng kết hàng đợi] &#36;{JSON.stringify(counts)}&#96;);
} finally {
  <span class="tok-comment">// Tắt êm theo thứ tự: dừng Worker nhận việc mới -&gt; đóng QueueEvents -&gt; đóng Queue -&gt; tắt Redis</span>
  if (notifyWorker) await notifyWorker.close();
  if (notifyEvents) await notifyEvents.close();
  if (notifyQueue) await notifyQueue.close();
  inspect.disconnect();
  await r.tat();
  console.log('[Shutdown] đã đóng Worker, QueueEvents, Queue và Redis sạch sẽ.');
}</code></pre>

<pre><code class="language-bash">node chay/job-0-2-cai-dat/02-du-an-dau-tien.mjs</code></pre>

<div class="out">[QueueEvents] waiting   -&gt; job#1
[Producer] đã đẩy job#1 (BK-601 -&gt; Lab-IoT-A)
[QueueEvents] waiting   -&gt; job#2
[Producer] đã đẩy job#2 (BK-602 -&gt; Lab-Net-B)
[QueueEvents] active    -&gt; job#1
[Producer] đã đẩy job#3 (BK-603 -&gt; Lab-AI-C)
[Worker] job#2 (BK-602) gặp lỗi SMTP tạm thời ở lần 1 -&gt; chờ BullMQ retry
[QueueEvents] waiting   -&gt; job#3
[QueueEvents] active    -&gt; job#2
[QueueEvents] active    -&gt; job#3
[Worker] job#1 gửi mail hộp cát thành công -&gt; an.se18@fpt.edu.vn (lần 1)
[Worker] job#3 gửi mail hộp cát thành công -&gt; chi.se18@fpt.edu.vn (lần 1)
[QueueEvents] completed -&gt; job#1 | result={"mailbox":"sandbox-console","to":"an.se18@fpt.edu.vn","subject":"[LabFlow] Xác nhận BK-601 (Lab-IoT-A)","attempt":1}
[QueueEvents] completed -&gt; job#3 | result={"mailbox":"sandbox-console","to":"chi.se18@fpt.edu.vn","subject":"[LabFlow] Xác nhận BK-603 (Lab-AI-C)","attempt":1}
[QueueEvents] waiting   -&gt; job#2
[QueueEvents] active    -&gt; job#2
[Worker] job#2 gửi mail hộp cát thành công -&gt; binh.se18@fpt.edu.vn (lần 2)
[QueueEvents] completed -&gt; job#2 | result={"mailbox":"sandbox-console","to":"binh.se18@fpt.edu.vn","subject":"[LabFlow] Xác nhận BK-602 (Lab-Net-B)","attempt":2}

[Kiểm tra Redis] meta version = bullmq:5.81.6
[Kiểm tra Redis] tổng 8 khoá dưới tiền tố 'labflow:': labflow:labflow-notify:1, labflow:labflow-notify:2, labflow:labflow-notify:3, labflow:labflow-notify:completed, labflow:labflow-notify:events, labflow:labflow-notify:id, labflow:labflow-notify:meta, labflow:labflow-notify:stalled-check
[Tổng kết hàng đợi] {"waiting":0,"active":0,"completed":3,"failed":0,"delayed":0,"paused":0}
[Shutdown] đã đóng Worker, QueueEvents, Queue và Redis sạch sẽ.</div>

<p>Để ý hai chi tiết tinh tế trong một lần chạy đó (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — thứ tự in các dòng sự kiện đồng thời có thể xen kẽ nhẹ giữa các lần chạy): (1) <code>QueueEvents</code> (<code>notifyEvents</code>) <strong>không</strong> phát sự kiện <code>failed</code> cho <code>job#2</code> ở lần 1 vì nó vẫn còn 1 lượt thử lại (<code>attempts: 2</code>) — BullMQ chuyển nó sang <code>delayed</code> trong 120 ms, quay lại <code>waiting</code>, sang <code>active</code> rồi <code>completed</code> ở lần 2 (lưu ý: bộ nghe <code>worker.on('failed')</code> cục bộ trên đối tượng <code>Worker</code> vẫn nổ ở từng lần thử lỗi, còn Redis Stream nuôi <code>QueueEvents</code> chỉ phát <code>failed</code> khi đã cạn sạch <code>attempts</code>; ta sẽ mổ xẻ trọn vòng đời trạng thái ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>); và (2) toàn bộ khoá Redis đều nằm gọn dưới không gian tên <code>labflow:labflow-notify:*</code>, gồm cả khoá <code>meta</code> lưu phiên bản <code>bullmq:5.81.6</code> và khoá stream <code>events</code> nuôi <code>QueueEvents</code>.</p>

<h3>4. Bảng điều khiển (Queue Dashboard): biến "hộp đen" chạy nền thành màn hình quan sát được</h3>
<p>Một khi việc nặng đã rời khỏi request HTTP, bạn không còn tab Network trên trình duyệt để nhìn thấy nó chạy hay lỗi nữa. Vận hành hàng đợi mà không có bảng điều khiển giống như lái xe mà bảng đồng hồ tap-lô tối om: bạn chỉ biết máy quá nhiệt khi khói bốc lên (hoặc khi mười sinh viên nhắn tin hỏi sao chẳng ai nhận được email đặt phòng LabFlow).</p>
<p>Một <strong>Bảng điều khiển hàng đợi (Queue Dashboard)</strong> — như dự án mã nguồn mở <strong>Bull Board</strong> hay giao diện dịch vụ của Taskforce.sh — không phải phép màu hạ tầng gì bí ẩn; thực chất nó chỉ là một giao diện web gọn nhẹ gọi thẳng các phương thức tra cứu chính thức của lớp <code>Queue</code> trong BullMQ:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Cửa kiểm</span><span class="lz-t">Xác thực quản trị</span><span class="lz-d">Proxy biên (VPN / Cloudflare Access) hoặc middleware xác thực của Express chặn mọi truy cập chưa đăng nhập bằng HTTP <code>401</code>/<code>403</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Truy vấn</span><span class="lz-t">Gọi getter BullMQ</span><span class="lz-d">Dashboard gọi <code>queue.getJobCounts()</code> và <code>queue.getJobs(['failed'], 0, 9)</code> sang Redis qua một đối tượng <code>Queue</code> chỉ dùng để đọc/quản trị.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Chẩn đoán</span><span class="lz-t">Đọc <code>failedReason</code></span><span class="lz-d">Kỹ sư nhìn ngay số lượng ở các ngăn <code>waiting</code>, <code>active</code>, <code>delayed</code>, <code>completed</code>, <code>failed</code> cùng lý do lỗi và stack trace của job hỏng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Thao tác</span><span class="lz-t">Sửa gốc rồi Retry</span><span class="lz-d">Sau khi sửa xong cấu hình tầng đích, kỹ sư bấm gọi <code>job.retry()</code> (hoặc <code>queue.pause()</code>/<code>resume()</code>) ngay trên bảng điều khiển.</span></div>
</div>

<p>Trước khi xem cách gắn Bull Board vào Express, ta hãy <strong>tự tay dựng và chạy đúng cái lõi bên dưới Bull Board</strong> chỉ trong khoảng 90 dòng Node.js thuần (<code>node:http</code> + BullMQ) ở Demo 3. Ta tạo sẵn 4 job trong hàng đợi <code>labflow-reminders</code> (2 job thành công, 1 job lỗi vì cổng gửi mail mô phỏng trả <code>401</code>, và 1 job hẹn giờ 5 giây ở trạng thái <code>delayed</code>), khoá bảng điều khiển bằng header <code>x-admin-token</code>, gọi xem bảng tóm tắt JSON, bật sửa cờ sự cố rồi bấm <code>POST /admin/queues/failed/:id/retry</code> để thấy job lỗi hồi sinh tận mắt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-2-cai-dat/03-mini-dashboard.mjs</span>
<span class="tok-comment">// Demo 3: Mini Queue Dashboard bằng node:http + API quản trị chính thức của BullMQ</span>
<span class="tok-comment">//   - Chứng minh cơ chế bên dưới Bull Board: getJobCounts(), getJobs(), job.retry()</span>
<span class="tok-comment">//   - Bắt buộc xác thực token quản trị (401 nếu thiếu) — không bao giờ mở dashboard trần ra ngoài</span>
import http from 'node:http';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18624;
const HTTP_PORT = 18625;
const PREFIX = 'labflow';
const QUEUE_NAME = 'labflow-reminders';
const ADMIN_TOKEN = 'demo-admin-local-token';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const guard = setTimeout(() =&gt; { console.error('TIMEOUT: thoát sau 15s'); process.exit(1); }, 15000);
guard.unref();

const r = await batRedisTam(REDIS_PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

let queue, worker, server;
<span class="tok-comment">// Cờ mô phỏng cổng gửi nhắc lịch bị lỗi cấu hình lúc đầu, sau đó kỹ sư sửa lại rồi bấm Retry</span>
let mailGatewayBroken = true;

try {
  queue = new Queue(QUEUE_NAME, { connection: producerConn, prefix: PREFIX });

  let initialSettled = 0;
  let resolveInitial;
  const initialReady = new Promise((res) =&gt; { resolveInitial = res; });

  let retryDoneResolve;
  const retryDone = new Promise((res) =&gt; { retryDoneResolve = res; });
  let waitingForRetry = false;

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      await sleep(40);
      if (job.data.needsGateway &amp;&amp; mailGatewayBroken) {
        throw new Error('MAIL_GATEWAY_AUTH_401');
      }
      return { deliveredTo: job.data.student, bookingId: job.data.bookingId };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 2 },
  );

  worker.on('completed', (job) =&gt; {
    if (waitingForRetry) {
      retryDoneResolve(job.id);
    } else {
      initialSettled += 1;
      if (initialSettled === 3) resolveInitial();
    }
  });
  worker.on('failed', () =&gt; {
    initialSettled += 1;
    if (initialSettled === 3) resolveInitial();
  });

  await worker.waitUntilReady();

  <span class="tok-comment">// Đẩy 4 job mẫu: 2 job thành công, 1 job fail (attempts: 1), 1 job hẹn giờ 5 giây (delayed)</span>
  await queue.add('remind-24h', { bookingId: 'BK-701', student: 'SE180101', needsGateway: false });
  await queue.add('remind-24h', { bookingId: 'BK-702', student: 'SE180202', needsGateway: false });
  const failJob = await queue.add('remind-24h', { bookingId: 'BK-703', student: 'SE180303', needsGateway: true }, { attempts: 1 });
  await queue.add('remind-24h', { bookingId: 'BK-704', student: 'SE180404', needsGateway: false }, { delay: 5000 });

  await initialReady;
  await sleep(80);

  <span class="tok-comment">// Dựng HTTP Mini-Dashboard bảo vệ bằng x-admin-token</span>
  server = http.createServer(async (req, res) =&gt; {
    const sendJson = (code, body) =&gt; {
      res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    };

    if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
      return sendJson(401, { error: 'Unauthorized: thiếu hoặc sai x-admin-token' });
    }

    if (req.method === 'GET' &amp;&amp; req.url === '/admin/queues/summary') {
      const counts = await queue.getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed', 'paused');
      const failedJobs = await queue.getJobs(['failed'], 0, 9);
      return sendJson(200, {
        queue: QUEUE_NAME,
        counts,
        failed: failedJobs.map((j) =&gt; ({
          id: j.id,
          name: j.name,
          bookingId: j.data.bookingId,
          attemptsMade: j.attemptsMade,
          failedReason: j.failedReason,
        })),
      });
    }

    const retryMatch = req.method === 'POST' &amp;&amp; req.url?.match(/^&#92;/admin&#92;/queues&#92;/failed&#92;/([^&#92;/]+)&#92;/retry$/);
    if (retryMatch) {
      const targetJob = await queue.getJob(retryMatch[1]);
      if (!targetJob) return sendJson(404, { error: 'Không tìm thấy job' });
      await targetJob.retry();
      return sendJson(200, { retriedJobId: targetJob.id, state: 're-queued' });
    }

    return sendJson(404, { error: 'Route không tồn tại' });
  });

  await new Promise((res) =&gt; server.listen(HTTP_PORT, '127.0.0.1', res));
  const baseUrl = &#96;http://127.0.0.1:&#36;{HTTP_PORT}&#96;;
  console.log(&#96;[Mini-Dashboard] đang nghe tại &#36;{baseUrl}&#96;);

  <span class="tok-comment">// Bước 1: Gọi KHÔNG có token -&gt; phải bị chặn 401</span>
  const rUnauth = await fetch(&#96;&#36;{baseUrl}/admin/queues/summary&#96;);
  console.log(&#96;[1. Không token] HTTP &#36;{rUnauth.status} -&gt; &#36;{await rUnauth.text()}&#96;);

  <span class="tok-comment">// Bước 2: Gọi CÓ token -&gt; xem bức tranh toàn bộ hàng đợi + job lỗi</span>
  const rSummary1 = await fetch(&#96;&#36;{baseUrl}/admin/queues/summary&#96;, {
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  const summary1 = await rSummary1.json();
  console.log(&#96;[2. Bảng điều khiển trước khi sửa] HTTP &#36;{rSummary1.status}&#96;);
  console.log(&#96;    counts = &#36;{JSON.stringify(summary1.counts)}&#96;);
  console.log(&#96;    failed = &#36;{JSON.stringify(summary1.failed)}&#96;);

  <span class="tok-comment">// Bước 3: Kỹ sư sửa lỗi cổng mail rồi bấm Retry đúng job lỗi qua endpoint dashboard</span>
  mailGatewayBroken = false;
  waitingForRetry = true;
  const rRetry = await fetch(&#96;&#36;{baseUrl}/admin/queues/failed/&#36;{failJob.id}/retry&#96;, {
    method: 'POST',
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  console.log(&#96;[3. Bấm Retry job#&#36;{failJob.id}] HTTP &#36;{rRetry.status} -&gt; &#36;{await rRetry.text()}&#96;);

  await retryDone;
  await sleep(80);

  <span class="tok-comment">// Bước 4: Xem lại bảng điều khiển sau khi Retry</span>
  const rSummary2 = await fetch(&#96;&#36;{baseUrl}/admin/queues/summary&#96;, {
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  const summary2 = await rSummary2.json();
  console.log(&#96;[4. Bảng điều khiển sau khi Retry] counts = &#36;{JSON.stringify(summary2.counts)}, failed = &#36;{summary2.failed.length}&#96;);
} finally {
  if (server) await new Promise((res) =&gt; server.close(res));
  if (worker) await worker.close();
  if (queue) await queue.close();
  await r.tat();
  console.log('[Shutdown] đã tắt Mini-Dashboard, Worker, Queue và Redis.');
}</code></pre>

<pre><code class="language-bash">node chay/job-0-2-cai-dat/03-mini-dashboard.mjs</code></pre>

<div class="out">[Mini-Dashboard] đang nghe tại http://127.0.0.1:18625
[1. Không token] HTTP 401 -&gt; {"error":"Unauthorized: thiếu hoặc sai x-admin-token"}
[2. Bảng điều khiển trước khi sửa] HTTP 200
    counts = {"waiting":0,"active":0,"completed":2,"failed":1,"delayed":1,"paused":0}
    failed = [{"id":"3","name":"remind-24h","bookingId":"BK-703","attemptsMade":1,"failedReason":"MAIL_GATEWAY_AUTH_401"}]
[3. Bấm Retry job#3] HTTP 200 -&gt; {"retriedJobId":"3","state":"re-queued"}
[4. Bảng điều khiển sau khi Retry] counts = {"waiting":0,"active":0,"completed":3,"failed":0,"delayed":1,"paused":0}, failed = 0
[Shutdown] đã tắt Mini-Dashboard, Worker, Queue và Redis.</div>

<p>Trong dự án Express thật, bạn không cần tự viết giao diện HTML bằng tay — chỉ cần gắn <strong>Bull Board</strong> (<code>@bull-board/api</code> + <code>@bull-board/express</code>) phía sau middleware xác thực quản trị để có ngay giao diện trình duyệt đầy đủ chạy trên đúng các hàm BullMQ bạn vừa thấy. <em>(Đoạn mã này chỉ để minh hoạ, không chạy trong bài vì cần cài thêm gói <code>@bull-board/*</code> và <code>express</code>; hành vi truy vấn đếm số, chặn xác thực 401 và bấm Retry tương đương đã chạy thật ở Demo 3 phía trên. Phần chỉ số giám sát nâng cao và cảnh báo production sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// dashboard.mjs — Gắn Bull Board vào Express phía sau lớp xác thực quản trị bắt buộc</span>
import express from 'express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { notifyQueue, reminderQueue } from './shared/queues.mjs';
import { requireAdminAuth } from './middleware/requireAdminAuth.mjs';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [new BullMQAdapter(notifyQueue), new BullMQAdapter(reminderQueue)],
  serverAdapter,
});

const app = express();
<span class="tok-comment">// LUÔN đặt middleware xác thực (hoặc VPN/Cloudflare Access) trước giao diện quản trị</span>
app.use('/admin/queues', requireAdminAuth, serverAdapter.getRouter());</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mở <code>/admin/queues</code> ra internet công khai mà quên gắn xác thực.</strong> Bull Board không phải biểu đồ chỉ đọc; nó hiển thị thẳng toàn bộ <code>job.data</code> (email, ID người dùng, dữ liệu đặt phòng) và có nút bấm một chạm để <strong>Retry (chạy lại)</strong>, <strong>Promote (đẩy chạy sớm)</strong>, <strong>Pause (tạm dừng)</strong> hoặc <strong>Clean/Delete (xoá sạch)</strong> mọi job trong Redis. Để trần <code>app.use('/admin/queues', serverAdapter.getRouter())</code> tương đương mở sẵn cửa hậu lộ dữ liệu và công tắc phá hệ thống. Luôn khoá bằng xác thực quản trị cộng rào mạng (VPN, đường hầm SSH hoặc Cloudflare Access).</p></div>

<h3>5. Sự cố thật, góc nhìn kẻ xấu và tình huống "nếu… thì sao" khi dựng môi trường</h3>
<p>Lỗi lúc cài đặt môi trường hiếm khi nổ ngay trước mắt lúc bạn đang gõ — chúng thường chỉ phát nổ vài tuần sau khi có lưu lượng thật hoặc khoá production đi qua:</p>
<ul>
  <li><strong>Máy dev trỏ nhầm vào tài nguyên production (cuongthai.com, ngày 10/10/2026):</strong> Chạy test/dev trên máy cá nhân nhưng dùng khoá thật đã làm rác 98 tệp thử nghiệm trên bucket Cloudflare R2 production và gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa dứt điểm là buộc bật "hộp cát" (sandbox) lưu trữ và email mỗi khi không phải production. Hãy áp đúng kỷ luật đó cho BullMQ ngay hôm nay: <strong>tuyệt đối không</strong> dán <code>REDIS_QUEUE_URL</code> của production vào <code>.env</code> máy cá nhân, đặt <code>prefix</code> tách biệt theo môi trường (vd <code>labflow-dev</code> khác <code>labflow-prod</code>), và mọi email dev chỉ đi qua Mailpit hoặc hàm hộp cát console.</li>
  <li><strong>"Build xanh" chưa đồng nghĩa container chạy khoẻ (cuongthai.com, ngày 18/08/2026):</strong> Dựng nhầm Dockerfile khiến build xanh, đẩy xanh, tráo xanh nhưng backend khởi động lại vô tận, API chết <code>502</code> khoảng bảy phút. Với Redis và BullMQ, bài học tương đương là: đừng tin container chỉ vì <code>docker compose up</code> thoát mã 0 — phải gắn <code>healthcheck</code>, kiểm tra <code>CONFIG GET maxmemory-policy</code> đúng là <code>noeviction</code> ngay lúc khởi động, và đọc log khởi động xem BullMQ có in cảnh báo eviction hay không.</li>
</ul>

<p><strong>Góc nhìn kẻ xấu — Redis và bảng điều khiển cài ẩu bị khai thác thế nào, và cách phòng:</strong></p>
<ul>
  <li><strong>Mở cổng Redis <code>6379</code> ra <code>0.0.0.0</code> không mật khẩu:</strong> Các bot quét tự động rà liên tục dải IP của VPS tìm cổng 6379 mở trần. Kẻ tấn công chạm được vào Redis của BullMQ có thể đọc sạch hash <code>job.data</code>, bơm job giả mạo (vd tự tạo job <code>password-reset</code> hay <code>booking-approved</code> đẩy thẳng vào list <code>bull:&lt;queue&gt;:wait</code>), hoặc quét sạch hàng đợi bằng <code>FLUSHALL</code>. <em>Cách phòng:</em> chỉ bind <code>127.0.0.1</code> trên máy dev, bỏ hẳn mục <code>ports:</code> công khai trong Docker Compose production (chỉ giao tiếp qua mạng nội bộ Compose), và bắt buộc <code>--requirepass</code> (hoặc Redis ACL).</li>
  <li><strong>Bull Board lộ không xác thực:</strong> Dù Redis nằm trong mạng nội bộ, để hở Bull Board ra ngoài vẫn cho phép kẻ xấu đọc payload, bấm <code>Pause</code> làm tê liệt toàn bộ việc chạy nền (tấn công từ chối dịch vụ), hoặc bấm "Retry All" liên tục gây spam email và khuếch đại tải xuống tầng đích. <em>Cách phòng:</em> chặn bằng middleware xác thực admin VÀ giới hạn tầng mạng (nginx/VPN/Cloudflare Access); bật chế độ chỉ đọc (read-only) cho tài khoản không cần quyền thao tác.</li>
  <li><strong>Cả nhóm đồ án dùng chung một Redis dev mà quên tách <code>prefix</code> (tự phá nhau vô tình):</strong> Trong đồ án SWP391, hai bạn cùng trỏ máy cá nhân vào một Redis dev chung với <code>prefix</code> mặc định <code>bull</code>. Worker đang chạy dở trên máy bạn A sẽ hút mất job do API trên máy bạn B vừa đẩy lên rồi làm crash job bằng code chưa hoàn thiện! <em>Cách phòng:</em> mỗi người chạy Docker Redis cục bộ trên máy mình, hoặc đặt riêng <code>BULL_PREFIX=labflow-&lt;ten-ban&gt;</code> trong <code>.env.local</code>.</li>
</ul>

<p><strong>Tình huống "nếu… thì sao" nên kiểm ngay:</strong></p>
<ul>
  <li><em>Nếu container <code>redis-queue</code> bị khởi động lại khi đang để <code>--appendonly no</code> và chưa có snapshot RDB gần đây thì sao?</em> Toàn bộ job <code>waiting</code>, <code>delayed</code>, <code>failed</code> trong RAM bay sạch tức thì; cả BullMQ lẫn Express đều không hề biết đã mất những đơn nào. Luôn bật <code>--appendonly yes --appendfsync everysec</code> gắn volume bền vững.</li>
  <li><em>Nếu Producer đặt <code>prefix: 'labflow'</code> nhưng bạn quên đặt <code>prefix: 'labflow'</code> ở Worker thì sao?</em> Cả hai bên đều KHÔNG báo một lỗi nào! Producer đẩy job vào <code>labflow:labflow-notify:wait</code> trong khi Worker ngồi đợi mãi trên <code>bull:labflow-notify:wait</code> — hàng đợi ùn dần với tốc độ xử lý bằng 0. Đó là lý do mọi dự án đều phải xuất <code>QUEUE_PREFIX</code> từ đúng một tệp <code>shared/queues.mjs</code> duy nhất.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tách hai biến môi trường ngay từ ngày đầu:</strong> Các dịch vụ production luôn khai báo riêng <code>REDIS_CACHE_URL</code> và <code>REDIS_QUEUE_URL</code> — kể cả lúc mới khởi chạy trên cùng một máy chủ — để sau này tách hàng đợi sang một Redis chuyên biệt chỉ cần đổi cấu hình, không phải sửa một dòng code nào.</li>
  <li><strong>Một lệnh dựng sạch môi trường dev cho người mới:</strong> Kho mã nguồn backend nào cũng kèm tệp <code>docker-compose.dev.yml</code> đóng sẵn PostgreSQL, <code>redis-queue</code> (đặt sẵn <code>noeviction</code> và AOF) cùng Mailpit (hộp thư SMTP giả lập cục bộ), để sinh viên OJT ngày đầu vào nhóm chỉ cần gõ <code>docker compose up -d</code> là có ngay hộp cát an toàn trong chưa đầy một phút.</li>
  <li><strong>Chốt kiểm <code>maxmemory-policy</code> ngay lúc khởi động:</strong> Nhiều đội viết đoạn kiểm tra lúc boot (hoặc trong CI/smoke-test): gọi <code>CONFIG GET maxmemory-policy</code> trên Redis hàng đợi, nếu khác <code>noeviction</code> thì báo lỗi đỏ ngay lập tức — chặn cấu hình lệch trên staging/production trước khi có job thật đổ vào.</li>
  <li><strong>Tách hẳn Producer và Worker ở cả mã nguồn lẫn container:</strong> Container API tuyệt đối không import hàm xử lý của Worker và không gọi <code>new Worker(...)</code>. Worker có điểm vào riêng (<code>npm run start:worker</code>) và chạy trong container riêng, co giãn số lượng độc lập và bắt tín hiệu <code>SIGTERM</code> để gọi <code>worker.close()</code> tắt êm.</li>
  <li><strong>Khoá chặt Bull Board kèm sổ tay vận hành (runbook):</strong> Bull Board chỉ mở sau SSO / Cloudflare Access / VPN (thường đặt ở cổng quản trị nội bộ thay vì tên miền API công khai), kèm quy tắc cứng trong runbook: <em>tuyệt đối không</em> bấm "Retry All" cho loạt job lỗi trước khi xác nhận nguyên nhân gốc đã được sửa và hàm xử lý là idempotent.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Cấp OJT / Intern — FPT Software] "Hệ thống đã có sẵn một Redis đang dùng làm cache rồi. Tại sao không trỏ luôn BullMQ vào đó cho đỡ tốn tài nguyên?"</strong>
    <p><em>Câu trả lời mẫu:</em> Redis làm cache thường bật chính sách đẩy khoá như <code>allkeys-lru</code> và tắt lưu đĩa vì mất dữ liệu cache vẫn đọc lại được từ CSDL. BullMQ lưu trực tiếp job và trạng thái hàng đợi trong Redis nên bắt buộc cần <code>maxmemory-policy noeviction</code> và bật AOF; nếu dùng chung Redis <code>allkeys-lru</code>, lúc bộ nhớ đầy Redis sẽ âm thầm xoá job đang chờ và cả bộ đếm nội bộ của BullMQ mà không báo lỗi.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Khi đặt <code>noeviction</code> mà Redis chạm trần <code>maxmemory</code> thì Redis có bị sập tiến trình không?" (Không — Redis vẫn sống, bảo toàn nguyên vẹn toàn bộ job đã lưu trước đó, và từ chối lệnh ghi mới bằng lỗi <code>OOM</code> tường minh để Producer ghi log, báo động hoặc xử lý dự phòng.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ nói "vì dùng chung sẽ chậm". Vấn đề cốt lõi là xung đột giữa quy tắc đẩy khoá / lưu đĩa của cache và hàng đợi, không phải tốc độ thuần.</p>
  </li>
  <li><strong>[Cấp Junior 1–2 năm] "Vì sao BullMQ bắt buộc <code>maxRetriesPerRequest: null</code> cho Worker, và có nên chép y nguyên thiết lập đó sang Producer trong API Express không?"</strong>
    <p><em>Câu trả lời mẫu:</em> Worker (và <code>QueueEvents</code>) dùng các lệnh chờ chặn dài (blocking command) trên Redis để đón job mới; <code>ioredis</code> mặc định chỉ thử lại 20 lần rồi ném <code>MaxRetriesPerRequestError</code> khiến Worker chết nếu mạng chập chờn ngắn, nên BullMQ bắt buộc <code>maxRetriesPerRequest: null</code> cho kết nối blocking. Không nên chép mù quáng <code>null</code> sang kết nối <code>Queue</code> của Producer trên API Express, vì khi Redis rớt mạng, lệnh <code>queue.add()</code> sẽ treo vô hạn mọi request HTTP cho tới khi proxy cắt timeout thay vì báo lỗi nhanh (fail-fast).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu bạn truyền thẳng <code>new Redis()</code> mặc định chưa đặt <code>maxRetriesPerRequest: null</code> vào <code>new Worker(...)</code> trong BullMQ 5 thì chuyện gì xảy ra?" (BullMQ lập tức ném lỗi <code>BullMQ: Your redis options maxRetriesPerRequest must be null.</code> ngay lúc khởi tạo Worker.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Tạo đúng một biến <code>redis</code> dùng chung với <code>maxRetriesPerRequest: null</code> cho cả route Express, cache lẫn Worker.</p>
  </li>
  <li><strong>[Cấp Junior–Mid 1–2 năm] "Producer đẩy job vào BullMQ không báo lỗi, Redis vẫn sống, Worker vẫn đang chạy — nhưng số job <code>waiting</code> cứ tăng còn Worker không xử lý gì cả. Bạn kiểm tra những lỗi cài đặt nào trước tiên?"</strong>
    <p><em>Câu trả lời mẫu:</em> Kiểm tra ngay bốn điểm lệch: (1) Producer và Worker có đang trỏ đúng cùng host, port và chỉ số DB Redis hay không; (2) cả hai có khớp chính xác <code>queueName</code> và <code>prefix</code> của BullMQ không (lệch <code>prefix: 'labflow'</code> với mặc định <code>'bull'</code> không hề báo lỗi nhưng đọc hai bộ khoá khác nhau); (3) hàng đợi có đang bị tạm dừng (<code>queue.isPaused()</code>) không; và (4) Worker có bị truyền <code>autorun: false</code> hoặc nuốt lỗi xác thực Redis lúc khởi động không.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao kiểm tra lệch tiền tố khoá trong 10 giây bằng <code>redis-cli</code> trên production?" (Dùng <code>SCAN 0 MATCH *:wait COUNT 100</code> — an toàn hơn <code>KEYS *</code> vì không làm đứng hình Redis đơn luồng — để xem chính xác tiền tố nào đang chứa danh sách chờ.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Vội đổ lỗi cho BullMQ hoặc khởi động lại Redis mà không soi prefix, số DB hay trạng thái paused.</p>
  </li>
  <li><strong>[Cấp Mid / Senior 3+ năm] "Triển khai Bull Board trên một chiếc VPS production thế nào để vừa quan sát tốt vừa không mở lỗ hổng bảo mật hay ảnh hưởng hiệu năng Redis?"</strong>
    <p><em>Câu trả lời mẫu:</em> Thứ nhất, coi Bull Board là bảng điều khiển đặc quyền quản trị: luôn khoá sau xác thực mạnh kết hợp rào mạng (VPN, đường hầm SSH hoặc Cloudflare Access), không mở trần ra internet. Thứ hai, đặt giới hạn dọn dẹp <code>removeOnComplete</code> và <code>removeOnFail</code> ngay ở cấu hình hàng đợi để giao diện không phải quét hàng trăm nghìn job cũ gây tải lên Redis đơn luồng. Thứ ba, coi dashboard chỉ là công cụ soi và thao tác sự cố — luôn ghép kèm cảnh báo tự động theo chỉ số (độ dài hàng đợi, tuổi job chờ lâu nhất, số job failed) và quy trình kiểm tra idempotency trước khi bấm Retry hàng loạt.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao mở Bull Board trên một hàng đợi đang giữ 500.000 job <code>completed</code> lại có thể làm chậm cả hệ thống?" (Các truy vấn lấy danh sách lớn và tần suất làm mới liên tục tạo thêm tải CPU và băng thông lên tiến trình đơn luồng của Redis — xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js — Bài 12.6</a>.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Tưởng gắn Bull Board xong là đã có "hệ thống giám sát" (không ai ngồi mở trình duyệt canh lúc 3 giờ sáng) hoặc chỉ giấu sau một đường dẫn URL khó đoán thay vì xác thực thật.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng rào chắn Redis &amp; BullMQ 5:</strong> Chạy <code>node chay/job-0-2-cai-dat/01-kiem-tra-cau-hinh-redis.mjs</code>. Đọc kỹ 3 thông báo lỗi ở Phần A và lỗi <code>OOM</code> ở Phần B dưới <code>noeviction</code>. Sau đó thử đổi tạm <code>'--maxmemory-policy', 'noeviction'</code> ở máy chủ thứ hai thành <code>'--maxmemory-policy', 'allkeys-lru'</code> rồi chạy lại một lần: quan sát cách vòng lặp bơm &gt;4 MB vào trần 2 MB trục xuất ngầm cả <code>labflow:labflow-safe:1</code> (<code>BK-501</code>) lẫn khoá đếm <code>labflow:labflow-safe:id</code>, khiến lệnh <code>qSafe.add()</code> cho <code>BK-502</code> không còn báo <code>OOM</code>, chạy <code>INCR</code> từ 0 sinh lại <code>jobId = 1</code> và ghi đè lên <code>labflow:labflow-safe:1</code> (dòng cuối sẽ báo <code>ĐÃ MẤT hoặc bị ghi đè</code> thay vì còn nguyên <code>BK-501</code>) — rồi trả lại về <code>noeviction</code>.</li>
    <li><strong>Tái hiện lỗi lệch <code>prefix</code> rồi sửa:</strong> Chạy <code>node chay/job-0-2-cai-dat/02-du-an-dau-tien.mjs</code> và xác nhận cả 3 job hoàn tất (<code>completed: 3</code>) dưới tiền tố <code>labflow:</code>. Kế tiếp, cố tình đổi <code>prefix: PREFIX</code> ở <code>notifyWorker</code> thành <code>prefix: 'bull'</code> (giữ nguyên <code>notifyQueue</code> là <code>'labflow'</code>) rồi chạy lại — quan sát script im lặng treo cho tới khi bộ hẹn giờ <code>guard</code> 15 giây cắt ngang vì Producer và Worker nhìn hai không gian tên khác nhau! Đổi lại <code>prefix: PREFIX</code> và kiểm chứng chạy xong sạch sẽ.</li>
    <li><strong>Vận hành Mini-Dashboard:</strong> Chạy <code>node chay/job-0-2-cai-dat/03-mini-dashboard.mjs</code>. Thêm một job lỗi thứ hai (<code>BK-705</code> đặt <code>needsGateway: true</code> và <code>attempts: 1</code>) và chỉnh <code>initialSettled === 4</code>, sau đó chạy lại để thấy <code>GET /admin/queues/summary</code> báo <code>failed: 2</code> kèm đầy đủ hai dòng <code>failedReason</code> trước khi bấm Retry.</li>
    <li><strong>Dựng Redis hàng đợi bằng Docker trên máy cá nhân:</strong> Lưu tệp <code>docker-compose.yml</code> ở Mục 1 vào thư mục dự án LabFlow của bạn, chạy <code>docker compose up -d redis-queue</code>, rồi kiểm tra bằng hai lệnh <code>docker compose exec redis-queue redis-cli -a dev_queue_secret CONFIG GET maxmemory-policy</code> và <code>CONFIG GET appendonly</code> để xác nhận trả về đúng <code>noeviction</code> và <code>yes</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script trong <code>chay/job-0-2-cai-dat/</code> thoát với mã 0 trên máy bạn, bạn đã tự tay tái hiện và sửa lỗi lệch <code>prefix</code>, và container <code>redis-queue</code> trên Docker báo đúng <code>maxmemory-policy = noeviction</code> cùng <code>appendonly = yes</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">maxmemory-policy: noeviction (không trục xuất khoá)</span><span class="v">Chính sách bộ nhớ Redis từ chối lệnh ghi mới bằng lỗi OOM rõ ràng khi đầy RAM thay vì tự ý xoá job đang chờ.</span></div>
  <div class="kv"><span class="k">AOF — Append-Only File (nhật ký ghi nối đuôi)</span><span class="v">Cơ chế lưu đĩa bền vững của Redis ghi lại từng lệnh thay đổi dữ liệu (thường đồng bộ mỗi giây bằng <code>everysec</code>) giúp job sống sót qua lần restart.</span></div>
  <div class="kv"><span class="k">maxRetriesPerRequest: null (không giới hạn số lần thử lại mỗi lệnh)</span><span class="v">Tuỳ chọn <code>ioredis</code> bắt buộc cho kết nối chờ chặn (<code>Worker</code>, <code>QueueEvents</code>) để vòng chờ không bị chết khi mạng chập chờn ngắn.</span></div>
  <div class="kv"><span class="k">BullMQ prefix (tiền tố không gian tên)</span><span class="v">Chuỗi đứng đầu mọi khoá Redis của hàng đợi (<code>&lt;prefix&gt;:&lt;queueName&gt;:*</code>); phải đặt qua tuỳ chọn <code>prefix</code> của BullMQ, không dùng <code>keyPrefix</code> của <code>ioredis</code>.</span></div>
  <div class="kv"><span class="k">defaultJobOptions (tuỳ chọn job mặc định)</span><span class="v">Cấu hình áp chung ở cấp hàng đợi (như <code>attempts</code>, <code>backoff</code>, <code>removeOnComplete</code>, <code>removeOnFail</code>) cho mọi job được thêm vào.</span></div>
  <div class="kv"><span class="k">QueueEvents (bộ nghe sự kiện hàng đợi)</span><span class="v">Lớp của BullMQ đăng ký nhận các sự kiện vòng đời toàn cục (<code>waiting</code>, <code>active</code>, <code>completed</code>, <code>failed</code>) qua một Redis Stream riêng.</span></div>
  <div class="kv"><span class="k">Bull Board (bảng điều khiển BullMQ)</span><span class="v">Giao diện web mã nguồn mở gắn vào Express/Fastify/NestJS để xem số lượng job theo trạng thái, đọc lý do lỗi và bấm chạy lại thủ công.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không bao giờ dùng chung Redis cache <code>allkeys-lru</code> cho BullMQ: hãy cấp cho hàng đợi một container Redis riêng cấu hình <code>maxmemory-policy noeviction</code>, bật lưu đĩa AOF (<code>--appendonly yes --appendfsync everysec</code>), gắn volume Docker, mật khẩu và healthcheck.</li>
  <li>Tuân thủ rào chắn kết nối của BullMQ 5: đặt <code>maxRetriesPerRequest: null</code> cho kết nối blocking (<code>Worker</code>, <code>QueueEvents</code>), giữ Producer báo lỗi nhanh (fail-fast), dùng <code>prefix</code> của BullMQ thay cho <code>keyPrefix</code> của <code>ioredis</code>, và không đặt dấu <code>:</code> trong tên hàng đợi (đã chứng minh ở Demo 1).</li>
  <li>Tổ chức ngay từ dự án đầu tiên thành các lớp tách bạch <code>shared/connection</code>, <code>shared/queues</code>, <code>producer</code> và <code>worker</code> chạy tiến trình riêng, đặt sẵn giới hạn dọn <code>removeOnComplete</code>/<code>removeOnFail</code> và tắt êm theo đúng thứ tự (Demo 2).</li>
  <li>Bảng điều khiển hàng đợi như Bull Board thực chất chỉ là giao diện đặt trên các API tra cứu chính thức (<code>getJobCounts</code>, <code>getJobs</code>, <code>job.retry</code>) — và luôn phải được khoá chặt sau lớp xác thực quản trị cùng rào mạng (Demo 3).</li>
  <li>Cách ly tuyệt đối môi trường dev với Redis và SMTP production (bài học từ sự cố hộp cát ngày 10/10/2026 trên cuongthai.com) bằng Docker Compose cục bộ, tiền tố <code>prefix</code> riêng và hộp cát gửi thư.</li>
  <li>Bước kế tiếp: tổng hợp toàn bộ Mục 0 trong <a href="/courses/background-jobs/learn?lessonSlug=job-0-3-lab">Bài 0.3 — 🧪 Lab chương 0 + 🛠 Mốc dự án 0</a>, sau đó bước vào <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1 — Vòng đời một job</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tham khảo chuẩn về cấu hình Redis (<code>noeviction</code>), kết nối, <code>QueueEvents</code>, tắt êm và danh mục kiểm tra production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn taskforcesh/bullmq</span><span class="lc-sub">Đọc trực tiếp mã nguồn kiểm tra kết nối <code>RedisConnection</code>, các script Lua và định nghĩa kiểu TypeScript của BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu gốc về lưu đĩa AOF/RDB, chính sách bộ nhớ <code>maxmemory-policy</code>, bảo mật ACL và quản trị bộ nhớ.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0: Rescue MockExam Portal with BullMQ & Milestone 0|||0.3 — 🧪 Lab 0: Giải cứu MockExam Portal bằng BullMQ & Mốc dự án 0",
      slug: "job-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 0 (tách request 202, đệm tải concurrency, Redis noeviction, chống gửi trùng khi retry, mini-dashboard có xác thực) và Mốc dự án 0 cho đề tài xuyên suốt khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · 🧪 Chapter 0 Lab + 🛠 Project Milestone 0</span>
<h2>Rescue MockExam Portal with BullMQ and lay your capstone queue foundation (Milestone 0)</h2>
<p class="lead">Reading about queues is easy; watching a broken synchronous portal collapse under 16 concurrent clicks and rebuilding it into a resilient BullMQ pipeline is how the architecture sticks. In this lab you fix 5 real production flaws in <strong>MockExam Portal</strong>, grade yourself against a 10-point rubric, and then ship <strong>Milestone 0</strong> of your course-long capstone project.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js 13.1 — Requests are not for heavy work</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 — BullMQ basics</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — Async APIs &amp; HTTP 202</a>, and <a href="/courses/redis/learn?lessonSlug=rd-0-2-cai-dat">Redis 0.2 — Getting Redis running</a>: why slow work leaves the HTTP request, how <code>Queue</code>/<code>Worker</code> work, what <code>202 Accepted</code> promises, and how to start Redis.</p></div>
<p>This lab does not re-teach those basics; it synthesizes everything from Section 0 (<a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">0.8</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">0.9</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>) into one end-to-end rescue drill plus your first capstone deliverable.</p>

<h3>1. Context and brief: rescuing the MockExam Portal registration gateway</h3>
<p>Imagine you just joined a university team maintaining <strong>MockExam Portal</strong> — an online exam-slot registration portal for students. Every time the registration window opens at 12:00 sharp, a sudden wave of students hits <code>POST /registrations</code> at the exact same second. Right now the portal breaks in five ways at once:</p>
<ul>
  <li><strong>Synchronous blocking:</strong> the API builds the exam-ticket PDF and calls the SMTP gateway right inside the HTTP request, holding every student waiting until mail delivery finishes.</li>
  <li><strong>No load leveling:</strong> the sandbox SMTP gateway only accepts <strong>3 concurrent connections</strong>. When 16 students click together, connections 4 through 16 immediately fail with <code>503 SMTP_OVERLOADED</code>.</li>
  <li><strong>Wrong Redis memory policy:</strong> the server runs Redis with cache settings (<code>maxmemory-policy allkeys-lru</code>), meaning Redis can silently evict queued jobs when memory fills up.</li>
  <li><strong>Duplicate tickets on retry:</strong> when the Worker crashes or loses its Redis connection <em>after</em> SMTP has already returned <code>250 OK</code> and the Worker has logged the ticket in SQLite, but <em>before</em> sending the completion ack back to the queue, retrying sends a second exam ticket because <code>sent_tickets</code> has no <code>UNIQUE</code> / <code>PRIMARY KEY</code> guard and the worker never checks it. (By contrast, if TCP drops mid-flight <em>before</em> the mail gateway returns <code>200/250 OK</code>, an internal ledger alone is not enough — you must also pass an <code>Idempotency-Key</code> header to an idempotent mail API, just like Stripe's 2017 pattern in <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>, or let the sandbox gateway accept an <code>idempotencyKey</code>.)</li>
  <li><strong>Exposed admin endpoint:</strong> <code>GET /admin/queues/summary</code> responds <code>200 OK</code> to anyone without authentication.</li>
</ul>

<p>Think of it like an exam check-in desk trying to print, stamp, and hand-deliver every boarding slip right at the front window while 16 students crowd the counter, writing pending slips on an erasable whiteboard that someone wipes when full (<code>allkeys-lru</code>), and leaving the staff control panel unlocked in the public hallway. Your ticket for today is to replace that fragile front desk with a proper BullMQ pipeline.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Boot Guard</span><span class="lz-t">Verify Redis <code>noeviction</code></span><span class="lz-d">Query <code>CONFIG GET maxmemory-policy</code> at startup; abort immediately if Redis is configured like a cache.</span></div>
  <div class="lz-step"><span class="lz-k">2. Producer (HTTP)</span><span class="lz-t">Fast <code>202 Accepted</code></span><span class="lz-d">Enqueue a compact ID-only payload using a fail-fast Redis connection (<code>maxRetriesPerRequest: 2</code>) under prefix <code>examportal</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Shock Absorber</span><span class="lz-t">Worker <code>concurrency: 3</code></span><span class="lz-d">Drain the 16-request burst smoothly at the SMTP cap (3 concurrent calls), zero <code>503</code> errors, blocking connection (<code>maxRetriesPerRequest: null</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4. Idempotent Guard</span><span class="lz-t">SQLite <code>PRIMARY KEY</code></span><span class="lz-d">Check <code>sent_tickets</code>, reserve a <code>'SENDING'</code> row (<code>PRIMARY KEY</code>) before calling SMTP, and mark <code>'SENT'</code> on <code>250 OK</code> so retries after a lost BullMQ ack never send twice.</span></div>
  <div class="lz-step"><span class="lz-k">5. Operations</span><span class="lz-t">Auth Dashboard &amp; Shutdown</span><span class="lz-d">Guard <code>/admin/queues/*</code> with <code>x-admin-token</code> (<code>401</code> without it), rescue failed jobs via <code>job.retry()</code>, and shut down cleanly in order.</span></div>
</div>

<div class="note-ct"><strong>Why these exact 5 checks matter in real production (including <code>cuongthai.com</code>):</strong> On <code>cuongthai.com</code>, Cloudflare cuts any HTTP request running past ~100–125 seconds with HTTP 524, so slow work must leave the request path. On <code>18/08/2026</code>, a green build hid a broken container that caused ~7 minutes of 502 errors — proving why startup health checks (like our Redis <code>noeviction</code> boot guard) catch misconfiguration before traffic hits. On <code>10/10/2026</code>, running dev/test code with production credentials polluted R2 with 98 test files and sent real report emails outward — which is why this lab strictly uses an in-process <strong>sandbox email simulator</strong> instead of real SMTP. And as Stripe Engineering documented in 2017, a dropped connection after the server already executed an action means retries will duplicate side-effects unless your ledger is idempotent.</div>

<p><strong>Attacker perspective &amp; "what if…?" check:</strong> What happens if someone discovers an unauthenticated <code>/admin/queues/*</code> endpoint? They can read student registration IDs and error stack traces from failed jobs, or spam <code>POST /retry</code> to trigger a self-inflicted email flood against your SMTP quota. What if a malicious script floods <code>POST /registrations</code> with 10,000 requests? Separating Producer and Worker protects your SMTP gateway from crashing immediately, and pairing the API with rate limiting (see <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>) stops the queue itself from filling Redis memory.</p>

<h3>2. Five mandatory requirements and automated self-check</h3>
<p>Copy the starter script <code>chay/job-0-3-lab/01-khoi-dau-hong.mjs</code> to your working copy (or edit your own file) and fix it until <strong>all 5 automated checks print <code>PASS</code></strong> and the process exits cleanly with zero hanging Redis or HTTP handles:</p>
<ol>
  <li><strong>Redis queue policy &amp; startup guard:</strong> Start Redis with <code>--maxmemory-policy noeviction</code> and write an async guard function (<code>assertQueueRedisPolicy</code>) that runs <code>CONFIG GET maxmemory-policy</code> before accepting traffic, throwing immediately if the policy is not <code>noeviction</code>.</li>
  <li><strong>Separated BullMQ 5 connections &amp; fast <code>202 Accepted</code>:</strong> Create two distinct connection options — Producer with <code>maxRetriesPerRequest: 2</code> (fail-fast) and Worker / <code>QueueEvents</code> with <code>maxRetriesPerRequest: null</code> (blocking). Share a single <code>prefix: 'examportal'</code> and <code>QUEUE_NAME = 'exam-ticket-mail'</code>, configure <code>defaultJobOptions</code> (<code>attempts: 3</code>, exponential backoff, <code>removeOnComplete</code> and <code>removeOnFail</code> bounds), and change <code>POST /registrations</code> to enqueue a compact payload (<code>schemaVersion: 1</code> + IDs only) and return <code>202 Accepted</code> immediately.</li>
  <li><strong>Load leveling across the 16-request burst:</strong> Run a BullMQ <code>Worker</code> with <code>concurrency: 3</code> matching the sandbox SMTP limit. All 16 simultaneous registrations must complete with peak SMTP concurrency <code>&lt;= 3</code> and <code>0</code> <code>503 SMTP_OVERLOADED</code> errors.</li>
  <li><strong>Idempotent consumer when BullMQ ack drops:</strong> Keep the sandbox SMTP gateway decoupled from your database — all <code>sent_tickets</code> writes belong on the <strong>Worker</strong> side. Give <code>sent_tickets</code> both <code>registration_id TEXT PRIMARY KEY</code> and a <code>status</code> column: check if the ticket already exists, insert a <code>'SENDING'</code> reservation row <em>before</em> calling SMTP (deleting that <code>'SENDING'</code> row in <code>catch</code> if SMTP fails before sending so retries do not drop the email), then update to <code>'SENT'</code> after SMTP returns <code>250 OK</code>. When <code>REG-104</code> simulates a Worker crash / lost Redis ack (<code>REDIS_ACK_LOST</code>) after SMTP <code>250 OK</code> and DB commit on attempt #1, BullMQ retries on attempt #2 and the worker must skip re-sending — leaving exactly <strong>1 row</strong> for <code>REG-104</code>, <code>16</code> total SMTP sends, and <code>1</code> skipped duplicate. (Note: if a connection drops mid-flight <em>before</em> an external mail API replies <code>200/250 OK</code>, pair this ledger with an <code>Idempotency-Key</code> sent to the mail provider as in <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>.)</li>
  <li><strong>Authenticated Mini-Dashboard, manual retry, and ordered graceful shutdown:</strong> Protect all <code>/admin/queues/*</code> routes with header <code>x-admin-token</code> (return <code>401</code> if missing or wrong). Implement <code>GET /admin/queues/summary</code> using <code>queue.getJobCounts(...)</code> + <code>queue.getJobs(['failed'])</code> and <code>POST /admin/queues/failed/:id/retry</code> using <code>queue.getJob(id)</code> + <code>job.retry()</code>. Verify that a failed job (<code>REG-999</code> when <code>mailTemplateReady = false</code>) appears in <code>failed</code>, then after flipping <code>mailTemplateReady = true</code> and calling <code>/retry</code>, moves to <code>completed</code> (<code>completed: 17, failed: 0</code>). Finally, shut down in exact order inside <code>finally</code>: HTTP server → Worker → QueueEvents → Queue → Redis client → temporary <code>redis-server</code> → SQLite.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sharing <code>maxRetriesPerRequest: null</code> with your HTTP Producer or using ioredis <code>keyPrefix</code>.</strong> BullMQ requires <code>maxRetriesPerRequest: null</code> ONLY on blocking connections (<code>Worker</code> and <code>QueueEvents</code>). If you reuse that same setting on the HTTP Producer's <code>Queue</code>, a brief Redis outage makes every incoming API request hang indefinitely instead of failing fast with <code>503</code>. Likewise, never use ioredis <code>keyPrefix</code>: passing an <code>ioredis</code> <em>instance</em> created with <code>new Redis({ keyPrefix })</code> makes BullMQ throw an error immediately at startup (verified in Lesson <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>), while putting <code>keyPrefix</code> inside a plain <code>connection</code> options object (like <code>{ host, port, keyPrefix }</code>) does <em>not</em> throw at boot in BullMQ 5.81.6 — it silently corrupts internal Lua script keys! Avoid <code>keyPrefix</code> in both forms and always use BullMQ's own <code>prefix</code> option.</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<p>Before writing a single fix, run the broken starter script to observe all five failures with your own eyes. The script uses Node's built-in <code>node:sqlite</code> (available without flags from Node 22.13 / 23.4; if you prefer TypeScript <code>.ts</code>, Node 22.18+ and 23.6+ run it natively by default, while older Node 22 releases need <code>--experimental-strip-types</code>) and the course helper <code>cong-cu/redis-tam.mjs</code> (spins up an isolated temporary <code>redis-server</code> on localhost and shuts it down in <code>finally</code>). Keep <code>batRedisTam</code> for <code>01-khoi-dau-hong.mjs</code> so Check 1 reproduces <code>FAIL (allkeys-lru)</code> (or, if running outside the course repo without <code>cong-cu/redis-tam.mjs</code>, point it to port <code>6379</code> <code>redis-cache</code>, which also runs <code>allkeys-lru</code>). When running <code>02-loi-giai-chuan.mjs</code> or <code>03-moc-du-an-0-mau.mjs</code> against Docker <code>redis-queue</code> on port <code>6380</code> from Lesson <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>, pass <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>, remove both <code>batRedisTam</code> and <code>await r.tat()</code>, and call <code>await queue.obliterate({ force: true })</code> at the start of the script to clear old AOF jobs from previous runs.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-3-lab/01-khoi-dau-hong.mjs</span>
<span class="tok-comment">// STARTER CODE (INTENTIONALLY BROKEN) for Chapter 0 Lab — MockExam Portal.</span>
<span class="tok-comment">// Run this first to see 5 real failures: sync blocking, wrong Redis policy, SMTP 503, duplicate send, and open admin route.</span>
<span class="tok-comment">// Note: keep batRedisTam to reproduce cache-mode Redis (allkeys-lru). If running standalone outside this repo without cong-cu/redis-tam.mjs, point to port 6379 (redis-cache, also allkeys-lru) and remove batRedisTam + await r.tat().</span>

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18631;
const HTTP_PORT = 18632;

<span class="tok-comment">// Safety timer: never hang longer than 15 seconds</span>
const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 15 giây — ép thoát');
  process.exit(1);
}, 15000);
guard.unref();

<span class="tok-comment">// --- Exam ticket mail gateway (SANDBOX SIMULATOR — sends no real external emails) ---</span>
<span class="tok-comment">// Hard limit of 3 concurrent connections; exceeding it throws 503 SMTP_OVERLOADED.</span>
let activeSmtp = 0;
let maxConcurrentSeen = 0;
const db = new DatabaseSync(':memory:');
<span class="tok-comment">// BUG 4: sent_tickets table has NO UNIQUE(registration_id) constraint</span>
db.exec(&#96;
  CREATE TABLE sent_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id TEXT NOT NULL,
    student_code TEXT NOT NULL,
    sent_at INTEGER NOT NULL
  );
&#96;);

async function sendExamTicketEmail({ registrationId, studentCode }) {
  activeSmtp++;
  if (activeSmtp &gt; maxConcurrentSeen) maxConcurrentSeen = activeSmtp;
  try {
    if (activeSmtp &gt; 3) {
      const err = new Error('503 SMTP_OVERLOADED (vượt trần 3 kết nối đồng thời)');
      err.code = 503;
      throw err;
    }
    <span class="tok-comment">// Simulate PDF build + external SMTP call (~90ms) -&gt; returns 250 OK</span>
    await new Promise((r) =&gt; setTimeout(r, 90));
    return { smtpCode: 250, registrationId, studentCode };
  } finally {
    activeSmtp--;
  }
}

<span class="tok-comment">// App/Worker handler: calls external SMTP, then records sent_tickets in internal SQLite</span>
async function deliverAndRecordTicket({ registrationId, studentCode, failBeforeAck }) {
  await sendExamTicketEmail({ registrationId, studentCode });
  db.prepare('INSERT INTO sent_tickets (registration_id, student_code, sent_at) VALUES (?, ?, ?)').run(
    registrationId,
    studentCode,
    Date.now()
  );
  <span class="tok-comment">// Simulate Worker crash / lost Redis connection after SMTP 250 OK &amp; DB write, before queue ack</span>
  if (failBeforeAck) {
    throw new Error(
      'REDIS_ACK_LOST: SMTP đã trả 250 OK và đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về hàng đợi'
    );
  }
  return { delivered: true };
}

<span class="tok-comment">// BUG 2: Starting Redis with cache eviction policy (allkeys-lru) — dangerous for queues</span>
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'allkeys-lru']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

<span class="tok-comment">// BUG 1: Sending exam ticket SYNCHRONOUSLY inside the HTTP request (no queue, no load leveling)</span>
const server = http.createServer((req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url === '/registrations') {
    let raw = '';
    req.on('data', (chunk) =&gt; (raw += chunk));
    req.on('end', async () =&gt; {
      const body = JSON.parse(raw);
      try {
        await deliverAndRecordTicket({
          registrationId: body.registrationId,
          studentCode: body.studentCode,
          failBeforeAck: false,
        });
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ status: 'sent_sync', registrationId: body.registrationId }));
      } catch (err) {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: err.message, registrationId: body.registrationId }));
      }
    });
    return;
  }
  <span class="tok-comment">// BUG 5: Exposing admin summary endpoint WITHOUT authentication</span>
  if (req.method === 'GET' &amp;&amp; req.url === '/admin/queues/summary') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ warning: 'NO_AUTH_AND_NO_QUEUE', mode: 'sync' }));
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

try {
  await new Promise((resolve) =&gt; server.listen(HTTP_PORT, '127.0.0.1', resolve));

  <span class="tok-comment">// Inspect current Redis eviction policy</span>
  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  console.log('=== HIỆN TRẠNG MÃ KHỞI ĐẦU (CHƯA QUA HÀNG ĐỢI) ===');
  console.log(&#96;[REDIS] maxmemory-policy hiện tại = &#36;{policy}&#96;);

  <span class="tok-comment">// 1) Fire 16 simultaneous exam-slot registrations (12:00 rush)</span>
  const totalRequests = 16;
  const startAll = Date.now();
  const responses = await Promise.all(
    Array.from({ length: totalRequests }, async (_, i) =&gt; {
      const registrationId = &#96;REG-&#36;{String(101 + i)}&#96;;
      const studentCode = &#96;SE18&#36;{String(101 + i)}&#96;;
      const t0 = Date.now();
      const resp = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/registrations&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ registrationId, studentCode, slotCode: 'SLOT-12H' }),
      });
      const data = await resp.json();
      return { registrationId, httpStatus: resp.status, ms: Date.now() - t0, data };
    })
  );
  const totalMs = Date.now() - startAll;

  const okCount = responses.filter((x) =&gt; x.httpStatus === 200).length;
  const err503Count = responses.filter((x) =&gt; x.httpStatus === 503).length;
  const maxHttpMs = Math.max(...responses.map((x) =&gt; x.ms));
  console.log(
    &#96;[BURST 16 REQUEST] thành công=&#36;{okCount}/&#36;{totalRequests} | lỗi 503=&#36;{err503Count} | đỉnh kết nối SMTP=&#36;{maxConcurrentSeen} | HTTP chậm nhất=&#36;{maxHttpMs}ms (tổng &#36;{totalMs}ms)&#96;
  );

  <span class="tok-comment">// 2) Reproduce Worker losing connection after SMTP 250 OK &amp; DB write, before queue ack -&gt; naive retry sends a DUPLICATE ticket</span>
  const dupTarget = { registrationId: 'REG-204', studentCode: 'SE18204' };
  try {
    await deliverAndRecordTicket({ ...dupTarget, failBeforeAck: true });
  } catch (err) {
    console.log(&#96;[RETRY KHÔNG IDEMPOTENT] Lần 1 gặp lỗi: &#36;{err.message}&#96;);
  }
  await deliverAndRecordTicket({ ...dupTarget, failBeforeAck: false });
  const dupRows = db
    .prepare('SELECT COUNT(*) AS cnt FROM sent_tickets WHERE registration_id = ?')
    .get(dupTarget.registrationId).cnt;
  console.log(&#96;[RETRY KHÔNG IDEMPOTENT] Số phiếu đã gửi cho &#36;{dupTarget.registrationId} = &#36;{dupRows} (bị gửi trùng!)&#96;);

  <span class="tok-comment">// 3) Call admin endpoint WITHOUT token</span>
  const adminRes = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;);
  console.log(&#96;[ADMIN AUTH] GET /admin/queues/summary không token -&gt; HTTP &#36;{adminRes.status} (lộ công khai!)&#96;);

  <span class="tok-comment">// 4) 5-point self-check scorecard for Chapter 0 Lab</span>
  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ (MÃ KHỞI ĐẦU) ---');
  console.log(&#96;1. Redis maxmemory-policy == noeviction : &#36;{policy === 'noeviction' ? 'PASS' : 'FAIL (' + policy + ')'}&#96;);
  console.log(&#96;2. API trả 202 nhanh (&lt; 50ms)           : FAIL (đang chặn đồng bộ tới &#36;{maxHttpMs}ms)&#96;);
  console.log(&#96;3. Đệm tải 16 burst, 0 lỗi 503 SMTP     : &#36;{err503Count === 0 ? 'PASS' : 'FAIL (' + err503Count + ' lỗi 503)'}&#96;);
  console.log(&#96;4. Chống gửi trùng khi retry (1 phiếu)  : &#36;{dupRows === 1 ? 'PASS' : 'FAIL (gửi ' + dupRows + ' lần)'}&#96;);
  console.log(&#96;5. Dashboard chặn 401 khi thiếu token   : &#36;{adminRes.status === 401 ? 'PASS' : 'FAIL (trả ' + adminRes.status + ')'}&#96;);
} finally {
  await new Promise((resolve) =&gt; server.close(resolve));
  await redis.quit();
  await r.tat();
  db.close();
}</code></pre>

<p>Real output measured in a single run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 — your timings will vary slightly by CPU):</p>
<div class="out">=== HIỆN TRẠNG MÃ KHỞI ĐẦU (CHƯA QUA HÀNG ĐỢI) ===
[REDIS] maxmemory-policy hiện tại = allkeys-lru
[BURST 16 REQUEST] thành công=3/16 | lỗi 503=13 | đỉnh kết nối SMTP=4 | HTTP chậm nhất=104ms (tổng 105ms)
[RETRY KHÔNG IDEMPOTENT] Lần 1 gặp lỗi: REDIS_ACK_LOST: SMTP đã trả 250 OK và đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về hàng đợi
[RETRY KHÔNG IDEMPOTENT] Số phiếu đã gửi cho REG-204 = 2 (bị gửi trùng!)
[ADMIN AUTH] GET /admin/queues/summary không token -&gt; HTTP 200 (lộ công khai!)

--- BẢNG KIỂM TRA 5 TIÊU CHÍ (MÃ KHỞI ĐẦU) ---
1. Redis maxmemory-policy == noeviction : FAIL (allkeys-lru)
2. API trả 202 nhanh (&lt; 50ms)           : FAIL (đang chặn đồng bộ tới 104ms)
3. Đệm tải 16 burst, 0 lỗi 503 SMTP     : FAIL (13 lỗi 503)
4. Chống gửi trùng khi retry (1 phiếu)  : FAIL (gửi 2 lần)
5. Dashboard chặn 401 khi thiếu token   : FAIL (trả 200)</div>

<p>Look at that output: <strong>13 out of 16 students got slapped with HTTP 503</strong> the instant registration opened, the 3 lucky ones waited up to 104 ms just for an email call, <code>REG-204</code> received <strong>2 duplicate exam tickets</strong>, Redis was set to <code>allkeys-lru</code>, and anyone on the internet could read <code>/admin/queues/summary</code>. Every single criterion is red (<code>FAIL</code>). Now try rebuilding it yourself before peeking at the hints.</p>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Attempt the fix on your own first. Only move to the next tier if you stay stuck for more than 10 minutes:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction &amp; architecture (no code yet)</div><div class="lz-nsub">Break the work into 4 independent moves: (a) switch Redis to <code>noeviction</code> and check it before booting HTTP; (b) let <code>POST /registrations</code> only call <code>queue.add(...)</code> and reply <code>202 Accepted</code>; (c) cap the Worker at <code>concurrency: 3</code> so the queue acts as a shock absorber in front of SMTP; (d) keep <code>sent_tickets</code> on the Worker side with a <code>PRIMARY KEY</code> ledger (reserve <code>'SENDING'</code> before SMTP, mark <code>'SENT'</code> after) and lock <code>/admin/queues/*</code> behind a token header.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact BullMQ 5 APIs &amp; schema</div><div class="lz-nsub">Use <code>import { Queue, Worker, QueueEvents } from 'bullmq'</code>. Producer options: <code>connection: { host: '127.0.0.1', port, maxRetriesPerRequest: 2 }</code>, <code>prefix: 'examportal'</code>, <code>defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 80 }, removeOnComplete: { count: 200 }, removeOnFail: { count: 500 } }</code>. Worker &amp; <code>QueueEvents</code> options: same <code>prefix</code>, <code>maxRetriesPerRequest: null</code>, and <code>concurrency: 3</code>. In SQLite, make <code>registration_id TEXT PRIMARY KEY</code> plus <code>status TEXT NOT NULL</code>. On the dashboard, wrap async handlers in <code>try/catch</code> and call <code>queue.getJobCounts('waiting', 'active', 'delayed', 'completed', 'failed')</code>, <code>queue.getJobs(['failed'], 0, 10)</code>, and <code>(await queue.getJob(id)).retry()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Wiring details &amp; clean shutdown order</div><div class="lz-nsub">Wait for <code>await queueEvents.waitUntilReady()</code> and <code>await worker.waitUntilReady()</code> before firing the 16 requests. Inside the worker processor, check <code>SELECT status FROM sent_tickets WHERE registration_id = ?</code> first — if found, increment <code>skippedDuplicates</code> and return early. Otherwise insert a <code>'SENDING'</code> reservation row <em>before</em> calling SMTP (delete that <code>'SENDING'</code> row in <code>catch</code> on pre-send errors so retries still send), then update to <code>'SENT'</code> after SMTP returns <code>250 OK</code>. Wait for the burst with <code>while (completedEvents + failedEvents &lt; totalBurst)</code> so even a forced failure exits cleanly. In <code>finally</code>, close in reverse traffic order: <code>server.close</code> → <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.close()</code> → <code>adminRedis.quit()</code> → <code>r.tat()</code> → <code>db.close()</code>.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your solution strictly against this 10-point table (passing bar for Chapter 0: <strong>at least 8.0 / 10</strong>, with no single criterion scoring 0):</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Weight</th><th>Full marks (2.0 pts)</th><th>Zero marks (0 pts)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Redis <code>noeviction</code> &amp; split connections</strong></td>
      <td>2.0</td>
      <td>Redis runs <code>noeviction</code>, startup guard checks <code>CONFIG GET maxmemory-policy</code> and throws if wrong; Producer uses finite <code>maxRetriesPerRequest</code> while Worker/<code>QueueEvents</code> use <code>null</code>; shared BullMQ <code>prefix</code> (no ioredis <code>keyPrefix</code>).</td>
      <td>Leaves <code>allkeys-lru</code>, skips boot guard, or reuses <code>maxRetriesPerRequest: null</code> on Producer.</td>
    </tr>
    <tr>
      <td><strong>2. Fast HTTP <code>202 Accepted</code> &amp; clean payload</strong></td>
      <td>2.0</td>
      <td><code>POST /registrations</code> returns <code>202</code> with <code>jobId</code> immediately without awaiting SMTP (verified by <code>sendsAtHttpReturn &lt; totalBurst</code>), returns <code>400</code> on bad JSON / <code>503</code> when queue fails fast; payload stays compact (<code>schemaVersion</code> + IDs only); <code>defaultJobOptions</code> bounds <code>removeOnComplete</code> and <code>removeOnFail</code>.</td>
      <td>Still awaits SMTP in HTTP handler, returns <code>200</code> synchronously, or leaves history unbounded in Redis.</td>
    </tr>
    <tr>
      <td><strong>3. Load leveling (16 burst, 0 errors)</strong></td>
      <td>2.0</td>
      <td><code>Worker</code> sets <code>concurrency: 3</code>; all 16 concurrent requests finish with peak SMTP connections <code>&lt;= 3</code> and <code>0</code> <code>503 SMTP_OVERLOADED</code> errors.</td>
      <td>Any <code>503</code> error occurs, or concurrency exceeds the 3-connection SMTP cap.</td>
    </tr>
    <tr>
      <td><strong>4. Idempotent retry on <code>REG-104</code></strong></td>
      <td>2.0</td>
      <td>Worker owns the <code>sent_tickets</code> ledger (<code>PRIMARY KEY (registration_id)</code> + <code>status</code>: reserves <code>'SENDING'</code> before SMTP, marks <code>'SENT'</code> on <code>250 OK</code>); when <code>REG-104</code> loses its BullMQ ack on attempt #1 and retries on attempt #2, worker detects the row and skips sending (1 row in DB, 1 actual send).</td>
      <td><code>REG-104</code> sends 2 tickets, throws an unhandled constraint error, or never retries.</td>
    </tr>
    <tr>
      <td><strong>5. Auth Dashboard, retry &amp; graceful shutdown</strong></td>
      <td>2.0</td>
      <td>Missing/wrong <code>x-admin-token</code> gets <code>401</code>; async dashboard routes are wrapped in <code>try/catch</code> (<code>409</code> if job is not failed, <code>503</code> on Redis error); dashboard inspects <code>failed</code> job <code>REG-999</code> and rescues it via <code>job.retry()</code> to <code>completed: 17, failed: 0</code>; <code>finally</code> closes HTTP → Worker → QueueEvents → Queue → Redis cleanly.</td>
      <td>Admin routes stay open (<code>200</code> without token), unhandled rejections crash the server, manual retry fails, or process hangs / leaks <code>redis-server</code>.</td>
    </tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Only compare with this reference implementation after you have built and run your own version. Notice how every single Chapter 0 principle clicks together in one clean, self-contained file:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-3-lab/02-loi-giai-chuan.mjs</span>
<span class="tok-comment">// 10/10 REFERENCE SOLUTION for Chapter 0 Lab — MockExam Portal.</span>
<span class="tok-comment">// Combines Section 0: Redis noeviction + split BullMQ 5 connections + HTTP 202 + concurrency:3 load leveling</span>
<span class="tok-comment">// + idempotent consumer via SQLite PRIMARY KEY + Auth Mini-Dashboard &amp; retry + ordered graceful shutdown.</span>

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18633;
const HTTP_PORT = 18634;
const QUEUE_PREFIX = 'examportal';
const QUEUE_NAME = 'exam-ticket-mail';
const ADMIN_TOKEN = 'lab0-admin-secret';

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

<span class="tok-comment">// --- Req 1: Startup guard verifying Redis eviction policy ---</span>
async function assertQueueRedisPolicy(redisClient) {
  const [, policy] = await redisClient.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') {
    throw new Error(&#96;CHẶN KHỞI ĐỘNG: maxmemory-policy đang là "&#36;{policy}", bắt buộc "noeviction"!&#96;);
  }
  return policy;
}

<span class="tok-comment">// --- Req 2: Split connection configs (Producer fail-fast vs Worker/QueueEvents blocking) ---</span>
function createProducerConnection(port) {
  return { host: '127.0.0.1', port, maxRetriesPerRequest: 2 };
}
function createWorkerConnection(port) {
  return { host: '127.0.0.1', port, maxRetriesPerRequest: null };
}

<span class="tok-comment">// --- Idempotent ledger in node:sqlite + Sandbox mail gateway (no real emails sent) ---</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE sent_tickets (
    registration_id TEXT PRIMARY KEY,
    student_code TEXT NOT NULL,
    status TEXT NOT NULL,
    sent_at INTEGER NOT NULL
  );
&#96;);

let activeSmtp = 0;
let maxConcurrentSeen = 0;
let totalActualSends = 0;
let mailTemplateReady = true;
const ackFailedOnce = new Set();

<span class="tok-comment">// Sandbox SMTP gateway (simulates external mail server — NEVER touches the app's internal DB)</span>
async function sandboxSendTicket({ registrationId, studentCode }) {
  activeSmtp++;
  if (activeSmtp &gt; maxConcurrentSeen) maxConcurrentSeen = activeSmtp;
  try {
    if (!mailTemplateReady) {
      throw new Error('TEMPLATE_OFFLINE: mẫu phiếu dự thi tạm thời chưa tải');
    }
    if (activeSmtp &gt; 3) {
      throw new Error('503 SMTP_OVERLOADED (vượt trần 3 kết nối đồng thời)');
    }
    await new Promise((r) =&gt; setTimeout(r, 60));
    totalActualSends++;
    return { smtpCode: 250, registrationId, studentCode };
  } finally {
    activeSmtp--;
  }
}

<span class="tok-comment">// 1. Launch queue-safe Redis (noeviction)</span>
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
const adminRedis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

let queue;
let worker;
let queueEvents;
let server;

try {
  const verifiedPolicy = await assertQueueRedisPolicy(adminRedis);
  console.log('=== LỜI GIẢI CHUẨN LAB CHƯƠNG 0 (MOCKEXAM PORTAL) ===');
  console.log(&#96;[BOOT] Kiểm tra Redis thành công: maxmemory-policy = &#36;{verifiedPolicy}&#96;);

  <span class="tok-comment">// 2. Initialize Queue, QueueEvents, and Worker sharing QUEUE_PREFIX &amp; QUEUE_NAME</span>
  queue = new Queue(QUEUE_NAME, {
    connection: createProducerConnection(REDIS_PORT),
    prefix: QUEUE_PREFIX,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 80 },
      removeOnComplete: { count: 200 },
      removeOnFail: { count: 500 },
    },
  });

  queueEvents = new QueueEvents(QUEUE_NAME, {
    connection: createWorkerConnection(REDIS_PORT),
    prefix: QUEUE_PREFIX,
  });

  let completedEvents = 0;
  let failedEvents = 0;
  let skippedDuplicates = 0;
  let smtpErrors = 0;

  queueEvents.on('completed', () =&gt; {
    completedEvents++;
  });
  queueEvents.on('failed', () =&gt; {
    failedEvents++;
  });
  await queueEvents.waitUntilReady();

  <span class="tok-comment">// Req 3 &amp; 4: Load-leveling Worker (concurrency: 3) + idempotent check &amp; reservation before calling SMTP</span>
  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      const { registrationId, studentCode, simulateAckDrop } = job.data;

      <span class="tok-comment">// Step 1 — Idempotent pre-check: if already recorded in ledger, skip re-sending</span>
      const existing = db
        .prepare('SELECT status FROM sent_tickets WHERE registration_id = ?')
        .get(registrationId);
      if (existing) {
        skippedDuplicates++;
        console.log(
          &#96;[WORKER] job#&#36;{job.id} (&#36;{registrationId}) lần thử #&#36;{job.attemptsMade + 1}: ĐÃ GỬI TRƯỚC ĐÓ (&#36;{existing.status}) -&gt; bỏ qua để không gửi trùng&#96;
        );
        return { registrationId, status: 'already_sent_skipped' };
      }

      <span class="tok-comment">// Step 2 — Reserve 'SENDING' row BEFORE calling SMTP so PRIMARY KEY blocks duplicates before any email is sent</span>
      db.prepare(
        "INSERT INTO sent_tickets (registration_id, student_code, status, sent_at) VALUES (?, ?, 'SENDING', ?)"
      ).run(registrationId, studentCode, Date.now());

      try {
        await sandboxSendTicket({ registrationId, studentCode });
      } catch (err) {
        <span class="tok-comment">// Pre-send failure (e.g. TEMPLATE_OFFLINE or 503) -&gt; delete 'SENDING' row so retries can still send</span>
        db.prepare("DELETE FROM sent_tickets WHERE registration_id = ? AND status = 'SENDING'").run(registrationId);
        if (err.message.includes('503')) smtpErrors++;
        throw err;
      }

      <span class="tok-comment">// Step 3 — SMTP returned 250 OK -&gt; finalize 'SENT' in Worker's SQLite ledger</span>
      db.prepare("UPDATE sent_tickets SET status = 'SENT', sent_at = ? WHERE registration_id = ?").run(
        Date.now(),
        registrationId
      );

      <span class="tok-comment">// Simulate Worker crash / lost Redis connection AFTER SMTP 250 OK &amp; DB write, BEFORE acking BullMQ</span>
      if (simulateAckDrop &amp;&amp; !ackFailedOnce.has(registrationId)) {
        ackFailedOnce.add(registrationId);
        throw new Error(
          'REDIS_ACK_LOST: SMTP đã trả 250 OK &amp; đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về BullMQ'
        );
      }
      return { registrationId, status: 'sent' };
    },
    {
      connection: createWorkerConnection(REDIS_PORT),
      prefix: QUEUE_PREFIX,
      concurrency: 3,
    }
  );
  worker.on('failed', (job, err) =&gt; {
    console.log(
      &#96;[WORKER] job#&#36;{job?.id} (&#36;{job?.data?.registrationId}) lỗi ở lần thử #&#36;{job?.attemptsMade}: &#36;{err.message}&#96;
    );
  });
  await worker.waitUntilReady();

  <span class="tok-comment">// 3. HTTP Server: POST /registrations returns 202 Accepted + Mini-Dashboard guarded by x-admin-token</span>
  server = http.createServer((req, res) =&gt; {
    if (req.method === 'POST' &amp;&amp; req.url === '/registrations') {
      let raw = '';
      req.on('data', (c) =&gt; (raw += c));
      req.on('end', async () =&gt; {
        let body;
        try {
          body = JSON.parse(raw);
        } catch {
          res.writeHead(400, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid JSON body' }));
          return;
        }
        try {
          <span class="tok-comment">// Keep payload compact (IDs + schemaVersion), never embed big files/objects</span>
          const job = await queue.add(
            'send-exam-ticket',
            {
              schemaVersion: 1,
              registrationId: body.registrationId,
              studentCode: body.studentCode,
              slotCode: body.slotCode,
              simulateAckDrop: Boolean(body.simulateAckDrop),
            },
            body.attempts ? { attempts: body.attempts } : undefined
          );
          res.writeHead(202, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ status: 'queued', jobId: job.id, registrationId: body.registrationId }));
        } catch (err) {
          res.writeHead(503, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    <span class="tok-comment">// Protect all /admin/queues/* routes with x-admin-token</span>
    if (req.url?.startsWith('/admin/queues')) {
      if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unauthorized: thiếu hoặc sai x-admin-token' }));
        return;
      }

      if (req.method === 'GET' &amp;&amp; req.url === '/admin/queues/summary') {
        (async () =&gt; {
          try {
            const counts = await queue.getJobCounts('waiting', 'active', 'delayed', 'completed', 'failed');
            const failedJobs = await queue.getJobs(['failed'], 0, 10);
            res.writeHead(200, { 'content-type': 'application/json' });
            res.end(
              JSON.stringify({
                policy: verifiedPolicy,
                prefix: QUEUE_PREFIX,
                queue: QUEUE_NAME,
                counts,
                failed: failedJobs.map((j) =&gt; ({
                  id: j.id,
                  registrationId: j.data.registrationId,
                  reason: j.failedReason,
                })),
              })
            );
          } catch (err) {
            res.writeHead(503, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
          }
        })();
        return;
      }

      const retryMatch = req.method === 'POST' &amp;&amp; req.url.match(/^&#92;/admin&#92;/queues&#92;/failed&#92;/([^&#92;/]+)&#92;/retry$/);
      if (retryMatch) {
        (async () =&gt; {
          try {
            const job = await queue.getJob(retryMatch[1]);
            if (!job) {
              res.writeHead(404, { 'content-type': 'application/json' });
              res.end(JSON.stringify({ error: 'Không tìm thấy job' }));
              return;
            }
            await job.retry();
            res.writeHead(200, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ retried: job.id }));
          } catch (err) {
            const status = err.message?.includes('not in the failed state') ? 409 : 503;
            res.writeHead(status, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
          }
        })();
        return;
      }
    }

    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise((resolve) =&gt; server.listen(HTTP_PORT, '127.0.0.1', resolve));

  <span class="tok-comment">// --- Test Scenario A: Fire 16 concurrent registrations (REG-104 drops ack on attempt #1) ---</span>
  const totalBurst = 16;
  const tBurst = Date.now();
  const httpResults = await Promise.all(
    Array.from({ length: totalBurst }, async (_, i) =&gt; {
      const registrationId = &#96;REG-&#36;{101 + i}&#96;;
      const studentCode = &#96;SE18&#36;{101 + i}&#96;;
      const t0 = Date.now();
      const resp = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/registrations&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          studentCode,
          slotCode: 'SLOT-12H',
          simulateAckDrop: registrationId === 'REG-104',
        }),
      });
      const body = await resp.json();
      return { registrationId, status: resp.status, ms: Date.now() - t0, jobId: body.jobId };
    })
  );
  const burstHttpMs = Date.now() - tBurst;
  const sendsAtHttpReturn = totalActualSends;
  const accepted202 = httpResults.filter((x) =&gt; x.status === 202).length;
  const maxHttpMs = Math.max(...httpResults.map((x) =&gt; x.ms));
  console.log(
    &#96;[HTTP 202] nhận &#36;{accepted202}/&#36;{totalBurst} lệnh trong &#36;{burstHttpMs}ms | request chậm nhất=&#36;{maxHttpMs}ms | SMTP xong lúc trả HTTP=&#36;{sendsAtHttpReturn}/&#36;{totalBurst}&#96;
  );

  <span class="tok-comment">// Wait until Worker finishes all 16 jobs (counting failedEvents too so Stretch Challenge #3 exits cleanly)</span>
  while (completedEvents + failedEvents &lt; totalBurst) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  const totalDbRows = db.prepare('SELECT COUNT(*) AS cnt FROM sent_tickets').get().cnt;
  const reg104Rows = db
    .prepare('SELECT COUNT(*) AS cnt FROM sent_tickets WHERE registration_id = ?')
    .get('REG-104').cnt;
  console.log(
    &#96;[WORKER XONG 16 JOB] đỉnh kết nối SMTP=&#36;{maxConcurrentSeen}/3 | lỗi 503=&#36;{smtpErrors} | dòng DB=&#36;{totalDbRows} | tổng lần gọi SMTP thật=&#36;{totalActualSends} | bỏ qua gửi trùng=&#36;{skippedDuplicates} | phiếu REG-104=&#36;{reg104Rows}&#96;
  );

  <span class="tok-comment">// --- Test Scenario B: Mini-Dashboard blocks 401, inspects failed job, and rescues via Retry ---</span>
  const noAuthResp = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;);
  console.log(&#96;[ADMIN AUTH] gọi không token -&gt; HTTP &#36;{noAuthResp.status}&#96;);

  <span class="tok-comment">// Simulate broken mail template so REG-999 (attempts: 1) lands in failed</span>
  const failedBeforeB = failedEvents;
  const completedBeforeB = completedEvents;
  mailTemplateReady = false;
  const failReq = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/registrations&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ registrationId: 'REG-999', studentCode: 'SE18999', slotCode: 'SLOT-12H', attempts: 1 }),
  });
  const failBody = await failReq.json();
  while (failedEvents &lt; failedBeforeB + 1) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  const summaryBefore = await (
    await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;, {
      headers: { 'x-admin-token': ADMIN_TOKEN },
    })
  ).json();
  console.log(
    &#96;[DASHBOARD TRƯỚC RETRY] counts=&#36;{JSON.stringify(summaryBefore.counts)} | failed=&#36;{JSON.stringify(summaryBefore.failed)}&#96;
  );

  <span class="tok-comment">// Fix root cause first, then trigger Retry through Mini-Dashboard</span>
  mailTemplateReady = true;
  const retryResp = await (
    await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/failed/&#36;{failBody.jobId}/retry&#96;, {
      method: 'POST',
      headers: { 'x-admin-token': ADMIN_TOKEN },
    })
  ).json();
  while (completedEvents &lt; completedBeforeB + 1) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }
  const summaryAfter = await (
    await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;, {
      headers: { 'x-admin-token': ADMIN_TOKEN },
    })
  ).json();
  console.log(
    &#96;[DASHBOARD SAU RETRY] retried=job#&#36;{retryResp.retried} | counts=&#36;{JSON.stringify(summaryAfter.counts)}&#96;
  );

  <span class="tok-comment">// Inspect Redis keyspace under isolated prefix</span>
  const keys = (await adminRedis.keys(&#96;&#36;{QUEUE_PREFIX}:&#36;{QUEUE_NAME}:*&#96;)).sort();
  console.log(&#96;[REDIS KEYS] prefix=&#36;{QUEUE_PREFIX} | tổng khoá=&#36;{keys.length} | mẫu=&#36;{keys.slice(0, 5).join(', ')}&#96;);

  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ (LỜI GIẢI CHUẨN) ---');
  console.log(&#96;1. Redis maxmemory-policy == noeviction : &#36;{verifiedPolicy === 'noeviction' ? 'PASS' : 'FAIL'}&#96;);
  console.log(
    &#96;2. API trả 202 nhanh (16/16, bất đồng bộ): &#36;{accepted202 === totalBurst &amp;&amp; sendsAtHttpReturn &lt; totalBurst ? 'PASS' : 'FAIL'} (max &#36;{maxHttpMs}ms, SMTP xong lúc trả=&#36;{sendsAtHttpReturn}/&#36;{totalBurst})&#96;
  );
  console.log(&#96;3. Đệm tải concurrency:3, 0 lỗi 503     : &#36;{smtpErrors === 0 &amp;&amp; maxConcurrentSeen &lt;= 3 ? 'PASS' : 'FAIL'} (đỉnh &#36;{maxConcurrentSeen}/3)&#96;);
  console.log(&#96;4. Chống gửi trùng khi retry REG-104    : &#36;{reg104Rows === 1 &amp;&amp; skippedDuplicates === 1 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;5. Dashboard chặn 401 &amp; Retry cứu job   : &#36;{noAuthResp.status === 401 &amp;&amp; summaryAfter.counts.failed === 0 &amp;&amp; summaryAfter.counts.completed === 17 ? 'PASS' : 'FAIL'}&#96;);
} finally {
  <span class="tok-comment">// Graceful shutdown in exact order: HTTP server -&gt; Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis client -&gt; redis-server</span>
  if (server) await new Promise((resolve) =&gt; server.close(resolve));
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  await adminRedis.quit();
  await r.tat();
  db.close();
  console.log('[SHUTDOWN] Đã tắt êm HTTP -&gt; Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis sạch sẽ.');
}</code></pre>

<p>Real output measured in a single run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings will vary on your machine):</p>
<div class="out">=== LỜI GIẢI CHUẨN LAB CHƯƠNG 0 (MOCKEXAM PORTAL) ===
[BOOT] Kiểm tra Redis thành công: maxmemory-policy = noeviction
[HTTP 202] nhận 16/16 lệnh trong 28ms | request chậm nhất=22ms | SMTP xong lúc trả HTTP=0/16
[WORKER] job#4 (REG-104) lỗi ở lần thử #1: REDIS_ACK_LOST: SMTP đã trả 250 OK &amp; đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về BullMQ
[WORKER] job#4 (REG-104) lần thử #2: ĐÃ GỬI TRƯỚC ĐÓ (SENT) -&gt; bỏ qua để không gửi trùng
[WORKER XONG 16 JOB] đỉnh kết nối SMTP=3/3 | lỗi 503=0 | dòng DB=16 | tổng lần gọi SMTP thật=16 | bỏ qua gửi trùng=1 | phiếu REG-104=1
[ADMIN AUTH] gọi không token -&gt; HTTP 401
[WORKER] job#17 (REG-999) lỗi ở lần thử #1: TEMPLATE_OFFLINE: mẫu phiếu dự thi tạm thời chưa tải
[DASHBOARD TRƯỚC RETRY] counts={"waiting":0,"active":0,"delayed":0,"completed":16,"failed":1,"paused":0} | failed=[{"id":"17","registrationId":"REG-999","reason":"TEMPLATE_OFFLINE: mẫu phiếu dự thi tạm thời chưa tải"}]
[DASHBOARD SAU RETRY] retried=job#17 | counts={"waiting":0,"active":0,"delayed":0,"completed":17,"failed":0,"paused":0}
[REDIS KEYS] prefix=examportal | tổng khoá=22 | mẫu=examportal:exam-ticket-mail:1, examportal:exam-ticket-mail:10, examportal:exam-ticket-mail:11, examportal:exam-ticket-mail:12, examportal:exam-ticket-mail:13

--- BẢNG KIỂM TRA 5 TIÊU CHÍ (LỜI GIẢI CHUẨN) ---
1. Redis maxmemory-policy == noeviction : PASS
2. API trả 202 nhanh (16/16, bất đồng bộ): PASS (max 22ms, SMTP xong lúc trả=0/16)
3. Đệm tải concurrency:3, 0 lỗi 503     : PASS (đỉnh 3/3)
4. Chống gửi trùng khi retry REG-104    : PASS
5. Dashboard chặn 401 &amp; Retry cứu job   : PASS
[SHUTDOWN] Đã tắt êm HTTP -&gt; Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis sạch sẽ.</div>

<p>Compare the numbers side by side: all 16 HTTP requests returned <code>202 Accepted</code> within <strong>28 ms total</strong> while <code>0/16</code> SMTP calls had even finished yet (slowest single request: 22 ms vs 104 ms blocking before), peak SMTP concurrency stayed locked at <strong>3/3 with 0 errors</strong> (vs 13/16 errors before), <code>REG-104</code> lost its BullMQ ack on attempt #1 and skipped re-sending on attempt #2, and <code>REG-999</code> was rescued cleanly from <code>failed</code> to <code>completed</code> via the authenticated dashboard. Notice how every async HTTP route wraps its work in <code>try/catch</code> (returning <code>400</code> on bad JSON, <code>409</code> if a job is not in <code>failed</code>, and <code>503</code> on Redis fail-fast errors) so an unhandled rejection never crashes Node; in a real Express server you would centralize that via Express error middleware, and when two workers race simultaneously on the exact same ID, the database <code>PRIMARY KEY</code> reservation is the final safety net (we will dive deep into distributed race protection in <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Redis Guard</span><span class="lz-v"><code>noeviction</code> verified on boot + isolated <code>examportal</code> prefix prevents silent job deletion and key collisions.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Fast Producer</span><span class="lz-v"><code>POST /registrations</code> returns <code>202 Accepted</code> in milliseconds using fail-fast <code>maxRetriesPerRequest: 2</code> and bounded job history.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Shock Absorber</span><span class="lz-v"><code>Worker</code> with <code>concurrency: 3</code> and <code>maxRetriesPerRequest: null</code> protects the 3-connection SMTP cap from burst crashes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Idempotency</span><span class="lz-v">SQLite <code>sent_tickets (registration_id PRIMARY KEY)</code> turns BullMQ's at-least-once retry into effectively-once delivery.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Operations</span><span class="lz-v"><code>x-admin-token</code> blocks unauthorized dashboard access, <code>job.retry()</code> rescues fixed failures, and ordered <code>close()</code> prevents orphaned work.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Clicking Retry before fixing the root cause, or closing Redis before <code>worker.close()</code>.</strong> If an operator calls <code>POST /admin/queues/failed/17/retry</code> while <code>mailTemplateReady</code> is still <code>false</code>, the job immediately fails again and burns logs/quota. Always read <code>failedReason</code> and fix the underlying bug first (as in the reference script). Second, always stop accepting HTTP requests and await <code>worker.close()</code> <em>before</em> closing Redis — closing Redis first cuts off in-flight jobs mid-execution and leaves them stalled until lock expiry.</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<p>Finished early and scored 10/10? Push the system harder with three quick experiments on your copy of <code>02-loi-giai-chuan.mjs</code>:</p>
<ol>
  <li><strong>Break the boot guard on purpose:</strong> Change <code>--maxmemory-policy</code> from <code>noeviction</code> to <code>allkeys-lru</code> at startup and run the script. Confirm it refuses to start with <code>CHẶN KHỞI ĐỘNG</code> instead of silently accepting jobs on a cache-configured Redis.</li>
  <li><strong>Stop double-clicks at the Producer door with <code>jobId</code>:</strong> Pass <code>{ jobId: 'ticket-' + body.registrationId }</code> into <code>queue.add(...)</code>, fire two identical <code>POST /registrations</code> requests for <code>REG-101</code>, and verify BullMQ keeps only one job. Notice the difference: <code>jobId</code> blocks duplicate enqueues at the Producer (covered in depth in <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), whereas <code>sent_tickets</code> blocks duplicate side-effects when a single job retries at the Consumer.</li>
  <li><strong>Test the database safety net directly:</strong> Temporarily comment out the <code>if (existing)</code> pre-check in the worker and re-run <code>02-loi-giai-chuan.mjs</code>. Because the worker inserts a <code>'SENDING'</code> reservation row <em>before</em> calling SMTP, <code>node:sqlite</code> throws <code>UNIQUE constraint failed: sent_tickets.registration_id</code> on attempts #2 and #3 <em>before</em> any duplicate email is sent (<code>totalActualSends</code> stays at <code>16</code> for the burst, proving that even if two workers race at the exact same millisecond, the database <code>PRIMARY KEY</code> stops a duplicate send — covered in <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>), and the script still exits cleanly through <code>finally</code> without leaking <code>redis-server</code>.</li>
</ol>

<h3>🛠 Course project · Milestone 0 — Laying the queue foundation for your capstone</h3>
<p>Now apply everything from Section 0 to the <strong>course-long capstone topic</strong> you chose in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a>. Every chapter from here through Chapter 9 adds one real production milestone to the same repository, culminating in the full operations drill in <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chapter 10</a>.</p>

<table>
  <thead>
    <tr><th>Capstone topic (from Lesson 0.8)</th><th>What you build in Milestone 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Recommended)</strong></td><td>Dedicated <code>redis-queue</code> (<code>noeviction</code> + AOF), prefix <code>labflow-dev</code>, queue <code>labflow-notify</code>, sandbox Producer + Worker sending <code>booking-confirmed</code> + delayed <code>reminder-24h</code> (with predictable <code>jobId</code>).</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Dedicated <code>redis-queue</code>, prefix <code>clinic-dev</code>, queue <code>clinic-remind</code>, Producer + Worker pushing <code>appointment-booked</code> + delayed <code>checkup-reminder</code>.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Dedicated <code>redis-queue</code>, prefix <code>shoppulse-dev</code>, queue <code>order-notify</code>, Producer + Worker pushing <code>invoice-email</code> + delayed <code>delivery-followup</code>.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Dedicated <code>redis-queue</code>, prefix <code>coursemail-dev</code>, queue <code>student-mail</code>, Producer + Worker pushing <code>enrolment-welcome</code> + delayed <code>day1-nudge</code>.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Dedicated <code>redis-queue</code>, prefix <code>devdeploy-dev</code>, queue <code>build-alerts</code>, Producer + Worker pushing <code>build-finished</code> + delayed <code>stale-pr-check</code>.</td></tr>
    <tr><td><strong>6. Custom topic</strong></td><td>Same infrastructure requirements (<code>noeviction</code> + AOF, split connections, custom <code>prefix</code>, sandbox Worker); document in <code>README.md</code> your 4 core job types (notification, heavy file/media, delayed/scheduled, idempotent).</td></tr>
  </tbody>
</table>

<h4>Mandatory requirements for Milestone 0</h4>
<ol>
  <li><strong>Initialize your repo &amp; register your topic in <code>README.md</code>:</strong> State the project name, domain, and list the 4 background job types you will build across the course (notification/email, heavy media/file processing, delayed/scheduled reminder, and 1 job that must be idempotent).</li>
  <li><strong>Add a queue-safe <code>docker-compose.yml</code>:</strong> Define a dedicated <code>redis-queue</code> service on <code>127.0.0.1:6380</code> with <code>--maxmemory-policy noeviction</code>, <code>--appendonly yes --appendfsync everysec</code>, a named volume, password, and <code>healthcheck</code> (following Lesson <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>).</li>
  <li><strong>Separate project modules:</strong> Split <code>shared/connection</code> (Producer vs Worker options), <code>shared/queues</code> (shared <code>prefix</code> + <code>defaultJobOptions</code>), <code>producer</code>, and <code>worker</code> (sandbox console or Mailpit — never real SMTP credentials).</li>
  <li><strong>Run one end-to-end smoke script:</strong> Verify <code>noeviction</code> on startup, push 1 immediate job and 1 delayed job with a deterministic <code>jobId</code>, print <code>getJobCounts()</code> before and after starting the Worker, inspect the Redis keys under <code>&lt;prefix&gt;:&lt;queue&gt;:*</code>, and shut down cleanly.</li>
</ol>

<h4>▶️ Minimal working example — sample topic “CourtSlot Notify” (Badminton court booking)</h4>
<div class="note-ct">This sample topic is deliberately <strong>not</strong> one of the 5 suggested topics: it demonstrates the exact structure and verification output without handing you a copy-paste answer for your own domain. The script below ran for real on macOS arm64, Node v26.8.1, Redis 8.2.2, and BullMQ 5.81.6; its output is pasted verbatim.</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-3-lab/03-moc-du-an-0-mau.mjs</span>
<span class="tok-comment">// MINIMAL WORKING EXAMPLE for 🛠 Milestone 0 — Sample topic: "CourtSlot Notify" (Badminton court booking).</span>
<span class="tok-comment">// Deliberately outside the 5 suggested topics from Lesson 0.8 so it shows the moves without solving yours.</span>

import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18635;
const PREFIX = 'courtslot-dev';
const QUEUE_NAME = 'court-notify';

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 12 giây — ép thoát');
  process.exit(1);
}, 12000);
guard.unref();

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

let queue;
let worker;
let queueEvents;

try {
  <span class="tok-comment">// 1. Startup guard for Redis eviction policy</span>
  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') throw new Error(&#96;Sai policy: &#36;{policy}&#96;);
  console.log(&#96;[MỐC 0 · COURTSLOT] Redis policy = &#36;{policy} | prefix = &#36;{PREFIX}&#96;);

  <span class="tok-comment">// 2. Create Queue + QueueEvents + Worker sharing config constants</span>
  queue = new Queue(QUEUE_NAME, {
    connection: { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 },
    prefix: PREFIX,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 100 },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 200 },
    },
  });

  queueEvents = new QueueEvents(QUEUE_NAME, {
    connection: { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null },
    prefix: PREFIX,
  });
  let done = 0;
  queueEvents.on('completed', () =&gt; {
    done++;
  });
  await queueEvents.waitUntilReady();

  <span class="tok-comment">// 3. Producer enqueues 2 jobs: immediate booking confirmation + delayed match reminder (250ms simulating 2h)</span>
  const confirmJob = await queue.add('booking-confirmed', {
    schemaVersion: 1,
    bookingId: 'CS-401',
    court: 'Sân 3',
    memberEmail: 'demo@sandbox.local',
  });
  const reminderJob = await queue.add(
    'match-reminder',
    { schemaVersion: 1, bookingId: 'CS-401', court: 'Sân 3', leadTime: '2h' },
    { jobId: 'remind-CS-401', delay: 250 }
  );

  const countsBefore = await queue.getJobCounts('waiting', 'delayed', 'completed');
  console.log(
    &#96;[PRODUCER] đã đẩy confirm=#&#36;{confirmJob.id} &amp; reminder=#&#36;{reminderJob.id} | counts trước khi bật worker=&#36;{JSON.stringify(countsBefore)}&#96;
  );

  <span class="tok-comment">// 4. Start sandbox Worker (console output only, no real email sent)</span>
  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      console.log(&#96;[SANDBOX WORKER] chạy &#36;{job.name} (#&#36;{job.id}) -&gt; bookingId=&#36;{job.data.bookingId}, court=&#36;{job.data.court}&#96;);
      return { ok: true };
    },
    {
      connection: { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null },
      prefix: PREFIX,
      concurrency: 2,
    }
  );
  await worker.waitUntilReady();

  while (done &lt; 2) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  const countsAfter = await queue.getJobCounts('waiting', 'delayed', 'completed', 'failed');
  const sampleKeys = (await redis.keys(&#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:*&#96;)).sort();
  console.log(&#96;[SAU XỬ LÝ] counts=&#36;{JSON.stringify(countsAfter)}&#96;);
  console.log(&#96;[SOI KHOÁ REDIS] tìm thấy &#36;{sampleKeys.length} khoá dưới "&#36;{PREFIX}:&#36;{QUEUE_NAME}:*" -&gt; &#36;{sampleKeys.join(', ')}&#96;);
} finally {
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  await redis.quit();
  await r.tat();
  console.log('[MỐC 0 · COURTSLOT] Tắt êm thành công, không còn tiến trình chạy ngầm.');
}</code></pre>

<div class="out">[MỐC 0 · COURTSLOT] Redis policy = noeviction | prefix = courtslot-dev
[PRODUCER] đã đẩy confirm=#1 &amp; reminder=#remind-CS-401 | counts trước khi bật worker={"waiting":1,"delayed":1,"completed":0,"paused":0}
[SANDBOX WORKER] chạy booking-confirmed (#1) -&gt; bookingId=CS-401, court=Sân 3
[SANDBOX WORKER] chạy match-reminder (#remind-CS-401) -&gt; bookingId=CS-401, court=Sân 3
[SAU XỬ LÝ] counts={"waiting":0,"delayed":0,"completed":2,"failed":0,"paused":0}
[SOI KHOÁ REDIS] tìm thấy 7 khoá dưới "courtslot-dev:court-notify:*" -&gt; courtslot-dev:court-notify:1, courtslot-dev:court-notify:completed, courtslot-dev:court-notify:events, courtslot-dev:court-notify:id, courtslot-dev:court-notify:meta, courtslot-dev:court-notify:remind-CS-401, courtslot-dev:court-notify:stalled-check
[MỐC 0 · COURTSLOT] Tắt êm thành công, không còn tiến trình chạy ngầm.</div>

<p>Recommended folder layout for your Milestone 0 repository (illustrative layout — adapt filenames to <code>.ts</code> if running Node 22.18+ / 23.6+ or <code>.mjs</code> for any Node 22 LTS):</p>
<pre><code class="language-text">my-capstone-notify/
├── README.md                  # Topic registration + 4 job types + how to run Milestone 0
├── docker-compose.yml         # Dedicated redis-queue (noeviction + AOF + volume + healthcheck)
├── package.json               # bullmq, ioredis
└── src/
    ├── shared/
    │   ├── connection.mjs     # createProducerConnection vs createWorkerConnection + assertQueueRedisPolicy
    │   └── queues.mjs         # QUEUE_PREFIX, QUEUE_NAME, defaultJobOptions
    ├── producer.mjs           # Enqueues immediate + delayed jobs with schemaVersion &amp; IDs
    └── worker.mjs             # Sandbox processor + SIGTERM/SIGINT graceful shutdown</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Milestone 0</span><span class="lz-t">Foundation (Today)</span><span class="lz-d">Queue-safe Redis, split Producer/Worker, prefix isolation, 2 sandbox jobs running end to end.</span></div>
  <div class="lz-step"><span class="lz-k">Milestones 1–3</span><span class="lz-t">Resilience &amp; Safety</span><span class="lz-d">Job lifecycle, retries/backoff, dead-letter handling, stalled recovery, and idempotency.</span></div>
  <div class="lz-step"><span class="lz-k">Milestones 4–6</span><span class="lz-t">Scheduling &amp; Outbox</span><span class="lz-d">Job schedulers, 24h reminders + cancellation, parent–child flows, rate limits, and Postgres outbox.</span></div>
  <div class="lz-step"><span class="lz-k">Milestones 7–9 &amp; Chapter 10</span><span class="lz-t">Scale, Ops &amp; Capstone</span><span class="lz-d">Queue trade-offs (RabbitMQ/SQS/Kafka), Docker Compose worker scaling, monitoring, testing &amp; incident drills, and Chapter 10 capstone + interview story.</span></div>
</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 0):</strong></p>
  <ul>
    <li><code>README.md</code> clearly registers your chosen topic and lists its 4 background job types.</li>
    <li><code>docker compose up -d</code> starts <code>redis-queue</code> healthy with <code>maxmemory-policy noeviction</code> and AOF enabled.</li>
    <li>Running your Milestone 0 script verifies <code>noeviction</code>, processes 1 immediate + 1 delayed job in sandbox mode, prints Redis keys under your custom <code>prefix</code>, and exits cleanly.</li>
  </ul>
  <p><strong>📤 Deliverables to submit for Milestone 0:</strong> repository URL + commit/tag <code>milestone-0</code> + terminal screenshot/log showing both the verified <code>noeviction</code> policy and the <code>&lt;prefix&gt;:&lt;queue&gt;:*</code> Redis keys.</p>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/job-0-3-lab/01-khoi-dau-hong.mjs</code> and confirm all 5 scorecard lines print <code>FAIL</code> (note the 13/16 <code>503</code> errors and 2 duplicate tickets for <code>REG-204</code>).</li>
    <li>Build your own fix based on the 5 requirements and rubric — only open <code>node chay/job-0-3-lab/02-loi-giai-chuan.mjs</code> afterward to compare and verify 5/5 <code>PASS</code>.</li>
    <li>Run <code>node chay/job-0-3-lab/03-moc-du-an-0-mau.mjs</code> to see the Milestone 0 smoke-test pattern on CourtSlot Notify, observing how <code>waiting: 1, delayed: 1</code> transitions to <code>completed: 2</code> and creates 7 keys under <code>courtslot-dev:court-notify:*</code>.</li>
    <li>Create your own Milestone 0 repository for <strong>LabFlow Notify</strong> (or one of the other 4 tracks / your custom topic), add <code>README.md</code> + <code>docker-compose.yml</code> + split Producer/Worker, run it against your local Redis, and tag commit <code>milestone-0</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your fixed MockExam Portal script scores 10/10 (5/5 <code>PASS</code>) with clean shutdown, AND your capstone repo has a tagged <code>milestone-0</code> commit whose smoke script prints <code>noeviction</code>, <code>completed: 2</code>, and your custom prefix keys.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Boot Guard</span><span class="v">A startup check (such as <code>CONFIG GET maxmemory-policy</code>) that refuses to boot the app if critical infrastructure is misconfigured.</span></div>
  <div class="kv"><span class="k">Load Leveling</span><span class="v">Absorbing a sudden burst of requests in a queue and draining them at a steady worker concurrency that downstream services can handle.</span></div>
  <div class="kv"><span class="k">Idempotent Consumer</span><span class="v">A worker designed with a unique ledger/constraint so retrying the same job after a lost ack never repeats the real-world side-effect.</span></div>
  <div class="kv"><span class="k">HTTP 202 Accepted</span><span class="v">Status code telling the client the request was validated and queued, not yet finished executing in the background.</span></div>
  <div class="kv"><span class="k">Sandbox Simulator</span><span class="v">A local fake mail/storage adapter used in dev and tests so experiments never send real emails or pollute production buckets.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown</span><span class="v">Closing HTTP intake first, awaiting <code>worker.close()</code> to finish active jobs, then closing <code>QueueEvents</code>, <code>Queue</code>, and Redis in order.</span></div>
  <div class="kv"><span class="k">Capstone Milestone</span><span class="v">One concrete, runnable increment added to your course-long project at the end of each chapter.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Fixing MockExam Portal proved how all four Section 0 lessons reinforce each other: <code>202 Accepted</code> decoupling, <code>concurrency: 3</code> load leveling, <code>noeviction</code> Redis safety, SQLite <code>PRIMARY KEY</code> idempotency, and authenticated dashboard recovery.</li>
  <li>Always split Producer connections (fail-fast finite <code>maxRetriesPerRequest</code>) from Worker/<code>QueueEvents</code> connections (<code>maxRetriesPerRequest: null</code>), and isolate every app with BullMQ's own <code>prefix</code> option.</li>
  <li>Never click Retry on a failed job until you read <code>failedReason</code> and fix the root cause; always close resources in reverse traffic order (HTTP → Worker → QueueEvents → Queue → Redis).</li>
  <li>Never run lab or dev workers against production email/storage credentials — use a local sandbox simulator or Mailpit to prevent accidental real-world side-effects.</li>
  <li>With <strong>Milestone 0</strong> tagged in your repository, your capstone foundation is ready for the Chapter 0 check in <a href="/courses/background-jobs/learn?lessonSlug=job-0-4-quiz">Lesson 0.4 — Chapter 0 Quiz</a> and the deep dive into BullMQ job states in <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1 — The life of a job</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference guide for Queue, Worker, QueueEvents, connection options, Redis noeviction requirements, and graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Detailed reference for maxmemory-policy, AOF persistence, and inspecting queue keys safely.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Classic 2017 engineering write-up explaining why network timeouts require idempotent retries.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code on GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Inspect the actual TypeScript implementation of RedisConnection guardrails, Lua scripts, and Worker shutdown.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · 🧪 Lab chương 0 + 🛠 Mốc dự án 0</span>
<h2>Giải cứu MockExam Portal bằng BullMQ và dựng móng dự án xuyên suốt (Mốc 0)</h2>
<p class="lead">Đọc lý thuyết về hàng đợi thì dễ gật gù; tự tay nhìn một cổng đăng ký đồng bộ vỡ tan trước 16 cú bấm cùng lúc rồi dựng lại thành đường ống BullMQ vững chắc mới làm kiến thức đọng lại. Trong bài lab này, bạn sẽ sửa 5 lỗi thực chiến của <strong>MockExam Portal</strong>, tự chấm bằng bảng tiêu chí chấm (rubric) 10 điểm, rồi hoàn thành <strong>Mốc dự án 0</strong> cho đề tài xuyên suốt khoá của chính bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js 13.1 — Request không phải chỗ để làm việc nặng</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 — BullMQ cơ bản</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — API bất đồng bộ &amp; HTTP 202</a> và <a href="/courses/redis/learn?lessonSlug=rd-0-2-cai-dat">Redis 0.2 — Cho Redis chạy lên</a>: vì sao việc chậm phải rời khỏi HTTP request, cách dùng <code>Queue</code>/<code>Worker</code>, ý nghĩa mã <code>202 Accepted</code> và cách khởi chạy Redis.</p></div>
<p>Bài lab này không giảng lại các nền tảng đó mà tổng hợp trọn vẹn bốn bài của Mục 0 (<a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">0.8</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">0.9</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>) vào một ca giải cứu hoàn chỉnh và mốc đầu tiên của dự án cuối khoá.</p>

<h3>1. Bối cảnh và đề bài: giải cứu cổng đăng ký ca thi MockExam Portal</h3>
<p>Hình dung bạn vừa nhận một ticket khẩn từ nhóm phát triển <strong>MockExam Portal</strong> — cổng đăng ký ca thi thử cho sinh viên. Cứ đúng 12:00 giờ mở cổng, hàng loạt sinh viên cùng bấm <code>POST /registrations</code> trong cùng một giây. Hiện tại hệ thống đang vỡ cùng lúc ở năm chỗ:</p>
<ul>
  <li><strong>Chặn đồng bộ (synchronous blocking):</strong> API tự dựng phiếu dự thi và gọi cổng gửi mail ngay trong HTTP request, bắt từng sinh viên đứng chờ tới khi gửi xong mới nhận được phản hồi.</li>
  <li><strong>Không có đệm tải (load leveling):</strong> cổng gửi mail hộp cát chỉ chịu tối đa <strong>3 kết nối đồng thời</strong>. Khi 16 sinh viên bấm cùng lúc, từ lượt thứ 4 trở đi lập tức ăn lỗi <code>503 SMTP_OVERLOADED</code>.</li>
  <li><strong>Redis sai chính sách bộ nhớ:</strong> Redis đang bật cấu hình cache (<code>maxmemory-policy allkeys-lru</code>), tức là khi đầy RAM nó có thể âm thầm đẩy mất job đang xếp hàng.</li>
  <li><strong>Gửi trùng phiếu khi thử lại (retry):</strong> khi Worker sập hoặc mất kết nối tới Redis <em>sau khi</em> cổng SMTP đã trả <code>250 OK</code> và Worker đã ghi sổ vào SQLite, nhưng <em>trước khi</em> gửi báo nhận hoàn tất (ack — acknowledgment) về hàng đợi, thao tác thử lại gửi thêm một phiếu thứ hai vì bảng <code>sent_tickets</code> chưa có ràng buộc <code>UNIQUE</code> / <code>PRIMARY KEY</code> và worker không kiểm tra sổ cái. (Lưu ý phân biệt: nếu mạng đứt giữa chừng <em>trước khi</em> cổng mail kịp trả <code>200/250 OK</code> thì chỉ bảng <code>sent_tickets</code> nội bộ là chưa đủ — bạn cần truyền thêm header <code>Idempotency-Key</code> sang API gửi thư có hỗ trợ idempotency như bài Stripe 2017 ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Bài 0.9</a>, hoặc cho cổng hộp cát nhận <code>idempotencyKey</code>.)</li>
  <li><strong>Lộ trang quản trị:</strong> <code>GET /admin/queues/summary</code> trả thẳng <code>200 OK</code> cho bất kỳ ai gọi mà không cần xác thực.</li>
</ul>

<p>Liên tưởng đời thường: hệ thống hiện tại giống một quầy phát số thi bắt nhân viên lễ tân vừa nhận đơn, vừa in, đóng dấu rồi tự chạy đi giao từng tờ ngay trước cửa quầy trong khi 16 sinh viên chen nhau đứng đợi; danh sách chờ lại viết trên bảng trắng dễ bị xoá khi hết chỗ (<code>allkeys-lru</code>), còn bảng công tắc vận hành thì để hớ hênh ngoài hành lang không khoá. Nhiệm vụ của bạn hôm nay là thay quầy lễ tân mong manh đó bằng một đường ống BullMQ bài bản.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Chốt khởi động</span><span class="lz-t">Kiểm Redis <code>noeviction</code></span><span class="lz-d">Hỏi <code>CONFIG GET maxmemory-policy</code> ngay lúc bật app; chặn khởi động ngay nếu Redis đang cấu hình kiểu cache.</span></div>
  <div class="lz-step"><span class="lz-k">2. Producer (HTTP)</span><span class="lz-t">Trả nhanh <code>202 Accepted</code></span><span class="lz-d">Đẩy payload (gói dữ liệu của job) gọn chỉ gồm ID bằng kết nối lỗi nhanh (<code>maxRetriesPerRequest: 2</code>) dưới tiền tố <code>examportal</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Van đệm tải</span><span class="lz-t">Worker <code>concurrency: 3</code></span><span class="lz-d">Hút đợt tải dồn dập (burst) 16 lượt đăng ký êm ái theo đúng trần SMTP (3 kết nối song song), 0 lỗi <code>503</code>, dùng kết nối chặn (<code>maxRetriesPerRequest: null</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4. Chốt idempotent</span><span class="lz-t">SQLite <code>PRIMARY KEY</code></span><span class="lz-d">Kiểm sổ <code>sent_tickets</code>, ghi giữ chỗ <code>'SENDING'</code> (<code>PRIMARY KEY</code>) trước khi gọi SMTP và chốt <code>'SENT'</code> khi nhận <code>250 OK</code> để thử lại (retry) sau khi mất báo nhận hoàn tất (ack — acknowledgment) từ BullMQ không bao giờ gửi hai lần.</span></div>
  <div class="lz-step"><span class="lz-k">5. Vận hành</span><span class="lz-t">Dashboard có auth &amp; tắt êm</span><span class="lz-d">Khoá <code>/admin/queues/*</code> bằng <code>x-admin-token</code> (trả <code>401</code> nếu thiếu), cứu job hỏng bằng <code>job.retry()</code> và đóng tài nguyên đúng thứ tự.</span></div>
</div>

<div class="note-ct"><strong>Vì sao đúng 5 chốt này lại sống còn ngoài đời thật (kể cả trên <code>cuongthai.com</code>):</strong> Trên <code>cuongthai.com</code>, Cloudflare cắt thẳng mọi HTTP request quá ~100–125 giây bằng lỗi 524, nên tác vụ chậm bắt buộc phải rời khỏi request. Ngày <code>18/08/2026</code>, một bản build báo xanh vẫn giấu container hỏng làm API chết 502 khoảng 7 phút — chứng minh chốt kiểm lúc khởi động (như chốt kiểm <code>noeviction</code> ở đây) giúp chặn cấu hình sai trước khi hứng traffic. Ngày <code>10/10/2026</code>, chạy dev/test bằng khoá production từng tạo 98 tệp rác trên R2 và gửi email báo cáo thật ra ngoài — nên bài lab này bắt buộc dùng <strong>cổng mail hộp cát (sandbox simulator)</strong> trong bộ nhớ thay vì SMTP thật. Và như bài viết năm 2017 của Stripe Engineering chỉ rõ, mất kết nối sau khi bên nhận đã thực hiện xong sẽ biến mọi lần retry thành thao tác lặp nguy hiểm nếu thiếu sổ cái idempotent.</div>

<p><strong>Góc nhìn kẻ xấu và câu hỏi "nếu… thì sao":</strong> Điều gì xảy ra nếu kẻ xấu dò ra đường dẫn <code>/admin/queues/*</code> không có xác thực? Họ vừa đọc được mã đăng ký sinh viên và thông báo lỗi nội bộ trong danh sách job hỏng, vừa có thể bấm spam <code>POST /retry</code> để tự đốt hạn mức SMTP của bạn. Còn nếu một script spam bắn 10.000 request vào <code>POST /registrations</code> thì sao? Tách Producer và Worker giúp cổng SMTP không sập ngay tức thì, và kết hợp thêm giới hạn tần suất (rate limiting — xem <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>) ở cửa API sẽ ngăn hàng đợi phình đầy RAM Redis.</p>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<p>Sao chép tệp khởi đầu <code>chay/job-0-3-lab/01-khoi-dau-hong.mjs</code> sang bản làm việc của bạn rồi sửa dần tới khi <strong>cả 5 dòng tự kiểm đều in <code>PASS</code></strong> và tiến trình thoát gọn không còn Redis hay HTTP chạy ngầm:</p>
<ol>
  <li><strong>Cấu hình Redis chuẩn hàng đợi và chốt kiểm khởi động (boot guard):</strong> Khởi chạy Redis với <code>--maxmemory-policy noeviction</code> và viết hàm kiểm tra <code>assertQueueRedisPolicy</code> gọi <code>CONFIG GET maxmemory-policy</code> trước khi mở HTTP server; nếu khác <code>noeviction</code> thì ném lỗi dừng ngay.</li>
  <li><strong>Tách 2 kết nối BullMQ 5 và trả nhanh <code>202 Accepted</code>:</strong> Tách cấu hình kết nối cho Producer (<code>maxRetriesPerRequest: 2</code>, fail-fast — báo lỗi nhanh khi Redis đứt) với Worker / <code>QueueEvents</code> (<code>maxRetriesPerRequest: null</code>, kết nối chờ chặn). Dùng chung <code>prefix: 'examportal'</code> và <code>QUEUE_NAME = 'exam-ticket-mail'</code>, cài <code>defaultJobOptions</code> (<code>attempts: 3</code>, lùi thời gian chờ theo cấp số nhân (exponential backoff), giới hạn <code>removeOnComplete</code> và <code>removeOnFail</code>), đồng thời sửa <code>POST /registrations</code> chỉ đẩy payload gọn (<code>schemaVersion: 1</code> + các mã ID) rồi trả ngay <code>202 Accepted</code>.</li>
  <li><strong>Đệm tải mượt qua cơn 16 request đồng thời:</strong> Dựng BullMQ <code>Worker</code> với <code>concurrency: 3</code> khớp đúng trần của cổng SMTP hộp cát. Cả 16 lượt đăng ký dồn cùng lúc phải hoàn tất với đỉnh kết nối SMTP <code>&lt;= 3</code> và <code>0</code> lỗi <code>503 SMTP_OVERLOADED</code>.</li>
  <li><strong>Consumer idempotent (chạy lại an toàn) khi mất ack về BullMQ:</strong> Tách hoàn toàn thao tác ghi sổ <code>sent_tickets</code> ra khỏi cổng SMTP hộp cát về phía <strong>Worker</strong>. Đặt <code>registration_id TEXT PRIMARY KEY</code> kèm cột <code>status</code> cho bảng <code>sent_tickets</code> trong <code>node:sqlite</code>: kiểm tra sổ cái trước, ghi giữ chỗ dòng <code>'SENDING'</code> <em>trước</em> khi gọi SMTP (nếu SMTP lỗi trước khi gửi xong thì xoá dòng <code>'SENDING'</code> trong <code>catch</code> để lần thử lại không làm mất thư), rồi mới cập nhật thành <code>'SENT'</code> sau khi SMTP trả <code>250 OK</code>. Khi <code>REG-104</code> mô phỏng Worker sập / mất kết nối tới Redis (<code>REDIS_ACK_LOST</code>) sau khi SMTP đã trả <code>250 OK</code> và đã ghi sổ ở lần thử #1, BullMQ tự chạy lại lần #2 và worker phải nhận ra phiếu đã gửi rồi mà bỏ qua — kết quả bảng <code>sent_tickets</code> có đúng <strong>1 dòng</strong> cho <code>REG-104</code>, tổng <code>16</code> lần gọi SMTP thật và <code>1</code> lượt bỏ qua gửi trùng. (Lưu ý phân biệt: nếu đứt mạng giữa chừng <em>trước khi</em> cổng mail ngoài trả <code>200/250 OK</code> thì phải truyền thêm <code>Idempotency-Key</code> sang API gửi thư hỗ trợ idempotency như <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Bài 0.9</a>.)</li>
  <li><strong>Mini-Dashboard có xác thực, cứu job hỏng bằng tay và tắt êm đúng thứ tự:</strong> Bảo vệ mọi route dưới <code>/admin/queues/*</code> bằng header <code>x-admin-token</code> (thiếu hoặc sai thì trả <code>401</code>). Cài <code>GET /admin/queues/summary</code> bằng <code>queue.getJobCounts(...)</code> + <code>queue.getJobs(['failed'])</code> và <code>POST /admin/queues/failed/:id/retry</code> bằng <code>queue.getJob(id)</code> + <code>job.retry()</code>. Kiểm chứng bằng cách làm hỏng tạm mẫu mail (<code>mailTemplateReady = false</code>) để <code>REG-999</code> rơi vào <code>failed</code>, sau đó sửa <code>mailTemplateReady = true</code> rồi gọi <code>/retry</code> cứu về <code>completed: 17, failed: 0</code>. Cuối cùng đóng sạch trong <code>finally</code> theo đúng thứ tự: HTTP server → Worker → QueueEvents → Queue → Redis client → <code>redis-server</code> tạm → SQLite.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng chung <code>maxRetriesPerRequest: null</code> cho HTTP Producer hoặc dùng <code>keyPrefix</code> của ioredis.</strong> BullMQ chỉ bắt buộc <code>maxRetriesPerRequest: null</code> ở các kết nối chặn (<code>Worker</code> và <code>QueueEvents</code>). Nếu bạn bê nguyên cấu hình đó cho <code>Queue</code> nằm trong API Express/HTTP, chỉ cần Redis chập chờn là mọi request của người dùng treo vĩnh viễn thay vì báo lỗi nhanh với <code>503</code>. Tương tự, tuyệt đối không dùng <code>keyPrefix</code> của ioredis ở cả hai cách: truyền một <em>instance</em> <code>new Redis({ keyPrefix })</code> bị BullMQ ném lỗi ngay lúc khởi động (đã kiểm chứng ở Bài <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>), còn đặt <code>keyPrefix</code> trong object <code>connection</code> thuần (như <code>{ host, port, keyPrefix }</code>) thì <em>không</em> báo lỗi lúc khởi động trên BullMQ 5.81.6 nhưng làm lệch ngầm khoá của script Lua bên trong! Hãy luôn dùng tuỳ chọn <code>prefix</code> riêng của BullMQ.</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<p>Trước khi sửa dòng code nào, hãy chạy nguyên tệp mã khởi đầu để tận mắt thấy cả năm lỗ hổng nổ ra cùng lúc. Tệp dùng sẵn <code>node:sqlite</code> tích hợp trong Node (chạy không cần cờ từ Node 22.13 / 23.4; nếu bạn muốn viết bằng TypeScript <code>.ts</code> thì Node 22.18+ và 23.6+ chạy thẳng mặc định, bản Node 22 cũ hơn cần thêm <code>--experimental-strip-types</code>) cùng tiện ích <code>cong-cu/redis-tam.mjs</code> (tự bật <code>redis-server</code> tạm ở localhost và tự tắt trong <code>finally</code>). Hãy giữ <code>batRedisTam</code> cho <code>01-khoi-dau-hong.mjs</code> để tiêu chí 1 tái hiện đúng <code>FAIL (allkeys-lru)</code> (hoặc nếu chạy độc lập ngoài repo khoá không có <code>cong-cu/redis-tam.mjs</code>, trỏ sang cổng <code>6379</code> <code>redis-cache</code> cũng đang chạy <code>allkeys-lru</code>). Khi chạy <code>02-loi-giai-chuan.mjs</code> hoặc <code>03-moc-du-an-0-mau.mjs</code> với Docker <code>redis-queue</code> cổng <code>6380</code> từ Bài <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>, hãy truyền <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>, bỏ cả <code>batRedisTam</code> lẫn <code>await r.tat()</code>, và gọi <code>await queue.obliterate({ force: true })</code> ở đầu script để xoá job AOF cũ từ lần chạy trước.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-3-lab/01-khoi-dau-hong.mjs</span>
<span class="tok-comment">// MÃ KHỞI ĐẦU (CỐ TÌNH HỎNG) cho Lab Chương 0 — Cổng đăng ký ca thi MockExam Portal.</span>
<span class="tok-comment">// Chạy thử để tự mắt thấy 5 lỗi chết người khi làm đồng bộ + Redis sai chính sách + không idempotent.</span>
<span class="tok-comment">// Lưu ý: Giữ batRedisTam để tái hiện Redis cấu hình cache (allkeys-lru). Nếu chạy độc lập ngoài repo khoá không có cong-cu/redis-tam.mjs, trỏ về redis-cache cổng 6379 (cũng chạy allkeys-lru) và xoá batRedisTam + await r.tat().</span>

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18631;
const HTTP_PORT = 18632;

<span class="tok-comment">// Hẹn giờ an toàn: không bao giờ treo quá 15 giây</span>
const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 15 giây — ép thoát');
  process.exit(1);
}, 15000);
guard.unref();

<span class="tok-comment">// --- Cổng gửi phiếu báo dự thi (HỘP CÁT MÔ PHỎNG — không gửi email thật ra ngoài) ---</span>
<span class="tok-comment">// Giới hạn tối đa 3 kết nối đồng thời; vượt trần sẽ trả lỗi 503 SMTP_OVERLOADED.</span>
let activeSmtp = 0;
let maxConcurrentSeen = 0;
const db = new DatabaseSync(':memory:');
<span class="tok-comment">// LỖI 4: Bảng sent_tickets KHÔNG có ràng buộc UNIQUE(registration_id)</span>
db.exec(&#96;
  CREATE TABLE sent_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id TEXT NOT NULL,
    student_code TEXT NOT NULL,
    sent_at INTEGER NOT NULL
  );
&#96;);

async function sendExamTicketEmail({ registrationId, studentCode }) {
  activeSmtp++;
  if (activeSmtp &gt; maxConcurrentSeen) maxConcurrentSeen = activeSmtp;
  try {
    if (activeSmtp &gt; 3) {
      const err = new Error('503 SMTP_OVERLOADED (vượt trần 3 kết nối đồng thời)');
      err.code = 503;
      throw err;
    }
    <span class="tok-comment">// Mô phỏng thời gian dựng PDF + gọi cổng SMTP ngoài (~90ms) -&gt; trả 250 OK</span>
    await new Promise((r) =&gt; setTimeout(r, 90));
    return { smtpCode: 250, registrationId, studentCode };
  } finally {
    activeSmtp--;
  }
}

<span class="tok-comment">// Hàm xử lý phía ứng dụng/Worker: gọi SMTP ngoài rồi tự ghi sổ sent_tickets vào SQLite nội bộ</span>
async function deliverAndRecordTicket({ registrationId, studentCode, failBeforeAck }) {
  await sendExamTicketEmail({ registrationId, studentCode });
  db.prepare('INSERT INTO sent_tickets (registration_id, student_code, sent_at) VALUES (?, ?, ?)').run(
    registrationId,
    studentCode,
    Date.now()
  );
  <span class="tok-comment">// Mô phỏng Worker sập / mất kết nối tới Redis sau khi SMTP đã trả 250 OK và đã ghi sổ, nhưng trước khi báo hoàn tất (ack)</span>
  if (failBeforeAck) {
    throw new Error(
      'REDIS_ACK_LOST: SMTP đã trả 250 OK và đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về hàng đợi'
    );
  }
  return { delivered: true };
}

<span class="tok-comment">// LỖI 2: Bật Redis bằng cấu hình cache (allkeys-lru) — nguy hiểm cho hàng đợi</span>
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'allkeys-lru']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

<span class="tok-comment">// LỖI 1: Xử lý gửi phiếu báo ĐỒNG BỘ ngay trong HTTP request (không có hàng đợi, không đệm tải)</span>
const server = http.createServer((req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url === '/registrations') {
    let raw = '';
    req.on('data', (chunk) =&gt; (raw += chunk));
    req.on('end', async () =&gt; {
      const body = JSON.parse(raw);
      try {
        await deliverAndRecordTicket({
          registrationId: body.registrationId,
          studentCode: body.studentCode,
          failBeforeAck: false,
        });
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ status: 'sent_sync', registrationId: body.registrationId }));
      } catch (err) {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: err.message, registrationId: body.registrationId }));
      }
    });
    return;
  }
  <span class="tok-comment">// LỖI 5: Mở endpoint xem trạng thái KHÔNG có xác thực</span>
  if (req.method === 'GET' &amp;&amp; req.url === '/admin/queues/summary') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ warning: 'NO_AUTH_AND_NO_QUEUE', mode: 'sync' }));
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

try {
  await new Promise((resolve) =&gt; server.listen(HTTP_PORT, '127.0.0.1', resolve));

  <span class="tok-comment">// Kiểm tra chính sách bộ nhớ Redis hiện tại</span>
  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  console.log('=== HIỆN TRẠNG MÃ KHỞI ĐẦU (CHƯA QUA HÀNG ĐỢI) ===');
  console.log(&#96;[REDIS] maxmemory-policy hiện tại = &#36;{policy}&#96;);

  <span class="tok-comment">// 1) Bắn 16 lượt đăng ký ca thi đồng thời (giờ mở cổng 12:00)</span>
  const totalRequests = 16;
  const startAll = Date.now();
  const responses = await Promise.all(
    Array.from({ length: totalRequests }, async (_, i) =&gt; {
      const registrationId = &#96;REG-&#36;{String(101 + i)}&#96;;
      const studentCode = &#96;SE18&#36;{String(101 + i)}&#96;;
      const t0 = Date.now();
      const resp = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/registrations&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ registrationId, studentCode, slotCode: 'SLOT-12H' }),
      });
      const data = await resp.json();
      return { registrationId, httpStatus: resp.status, ms: Date.now() - t0, data };
    })
  );
  const totalMs = Date.now() - startAll;

  const okCount = responses.filter((x) =&gt; x.httpStatus === 200).length;
  const err503Count = responses.filter((x) =&gt; x.httpStatus === 503).length;
  const maxHttpMs = Math.max(...responses.map((x) =&gt; x.ms));
  console.log(
    &#96;[BURST 16 REQUEST] thành công=&#36;{okCount}/&#36;{totalRequests} | lỗi 503=&#36;{err503Count} | đỉnh kết nối SMTP=&#36;{maxConcurrentSeen} | HTTP chậm nhất=&#36;{maxHttpMs}ms (tổng &#36;{totalMs}ms)&#96;
  );

  <span class="tok-comment">// 2) Tái hiện kịch bản Worker mất kết nối sau khi SMTP trả 250 OK &amp; đã ghi sổ nhưng trước khi báo ack -&gt; thử lại gây gửi TRÙNG</span>
  const dupTarget = { registrationId: 'REG-204', studentCode: 'SE18204' };
  try {
    await deliverAndRecordTicket({ ...dupTarget, failBeforeAck: true });
  } catch (err) {
    console.log(&#96;[RETRY KHÔNG IDEMPOTENT] Lần 1 gặp lỗi: &#36;{err.message}&#96;);
  }
  await deliverAndRecordTicket({ ...dupTarget, failBeforeAck: false });
  const dupRows = db
    .prepare('SELECT COUNT(*) AS cnt FROM sent_tickets WHERE registration_id = ?')
    .get(dupTarget.registrationId).cnt;
  console.log(&#96;[RETRY KHÔNG IDEMPOTENT] Số phiếu đã gửi cho &#36;{dupTarget.registrationId} = &#36;{dupRows} (bị gửi trùng!)&#96;);

  <span class="tok-comment">// 3) Thử gọi endpoint quản trị KHÔNG có token</span>
  const adminRes = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;);
  console.log(&#96;[ADMIN AUTH] GET /admin/queues/summary không token -&gt; HTTP &#36;{adminRes.status} (lộ công khai!)&#96;);

  <span class="tok-comment">// 4) Bảng tự chấm 5 tiêu chí Lab Chương 0</span>
  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ (MÃ KHỞI ĐẦU) ---');
  console.log(&#96;1. Redis maxmemory-policy == noeviction : &#36;{policy === 'noeviction' ? 'PASS' : 'FAIL (' + policy + ')'}&#96;);
  console.log(&#96;2. API trả 202 nhanh (&lt; 50ms)           : FAIL (đang chặn đồng bộ tới &#36;{maxHttpMs}ms)&#96;);
  console.log(&#96;3. Đệm tải 16 burst, 0 lỗi 503 SMTP     : &#36;{err503Count === 0 ? 'PASS' : 'FAIL (' + err503Count + ' lỗi 503)'}&#96;);
  console.log(&#96;4. Chống gửi trùng khi retry (1 phiếu)  : &#36;{dupRows === 1 ? 'PASS' : 'FAIL (gửi ' + dupRows + ' lần)'}&#96;);
  console.log(&#96;5. Dashboard chặn 401 khi thiếu token   : &#36;{adminRes.status === 401 ? 'PASS' : 'FAIL (trả ' + adminRes.status + ')'}&#96;);
} finally {
  await new Promise((resolve) =&gt; server.close(resolve));
  await redis.quit();
  await r.tat();
  db.close();
}</code></pre>

<p>Output chạy thật (một lần chạy đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn có thể chênh vài mili-giây):</p>
<div class="out">=== HIỆN TRẠNG MÃ KHỞI ĐẦU (CHƯA QUA HÀNG ĐỢI) ===
[REDIS] maxmemory-policy hiện tại = allkeys-lru
[BURST 16 REQUEST] thành công=3/16 | lỗi 503=13 | đỉnh kết nối SMTP=4 | HTTP chậm nhất=104ms (tổng 105ms)
[RETRY KHÔNG IDEMPOTENT] Lần 1 gặp lỗi: REDIS_ACK_LOST: SMTP đã trả 250 OK và đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về hàng đợi
[RETRY KHÔNG IDEMPOTENT] Số phiếu đã gửi cho REG-204 = 2 (bị gửi trùng!)
[ADMIN AUTH] GET /admin/queues/summary không token -&gt; HTTP 200 (lộ công khai!)

--- BẢNG KIỂM TRA 5 TIÊU CHÍ (MÃ KHỞI ĐẦU) ---
1. Redis maxmemory-policy == noeviction : FAIL (allkeys-lru)
2. API trả 202 nhanh (&lt; 50ms)           : FAIL (đang chặn đồng bộ tới 104ms)
3. Đệm tải 16 burst, 0 lỗi 503 SMTP     : FAIL (13 lỗi 503)
4. Chống gửi trùng khi retry (1 phiếu)  : FAIL (gửi 2 lần)
5. Dashboard chặn 401 khi thiếu token   : FAIL (trả 200)</div>

<p>Nhìn thẳng vào kết quả: <strong>13 trên 16 sinh viên ăn ngay lỗi HTTP 503</strong> vào đúng giờ mở cổng, 3 người lọt qua cũng phải chờ tới 104 ms chỉ để gửi mail, mã <code>REG-204</code> bị gửi tới <strong>2 phiếu dự thi trùng nhau</strong>, Redis đang bật <code>allkeys-lru</code>, còn <code>/admin/queues/summary</code> thì mở toang. Cả 5 dòng tự kiểm đều đỏ rực (<code>FAIL</code>). Bây giờ hãy tự tay sửa trước khi đọc gợi ý.</p>

<h3>4. Gợi ý 3 bậc — chỉ mở khi thật sự kẹt</h3>
<p>Tự làm trước đã. Nếu kẹt hơn 10 phút mới đọc Bậc 1, kẹt nữa mới sang Bậc 2 rồi Bậc 3:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ kiến trúc (chưa viết mã)</div><div class="lz-nsub">Tách bài toán thành 4 bước độc lập: (a) đổi Redis sang <code>noeviction</code> và viết hàm kiểm tra trước khi mở HTTP; (b) sửa <code>POST /registrations</code> chỉ gọi <code>queue.add(...)</code> rồi trả ngay <code>202 Accepted</code>; (c) giới hạn Worker ở <code>concurrency: 3</code> để hàng đợi làm van đệm tải trước cổng SMTP; (d) đặt sổ <code>sent_tickets</code> phía Worker với <code>PRIMARY KEY</code> (ghi giữ chỗ <code>'SENDING'</code> trước khi gọi SMTP, chốt <code>'SENT'</code> sau) và khoá nhánh <code>/admin/queues/*</code> bằng token header.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Khung API BullMQ 5 và lược đồ SQLite</div><div class="lz-nsub">Nhập <code>import { Queue, Worker, QueueEvents } from 'bullmq'</code>. Producer dùng <code>connection: { host: '127.0.0.1', port, maxRetriesPerRequest: 2 }</code>, <code>prefix: 'examportal'</code>, <code>defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 80 }, removeOnComplete: { count: 200 }, removeOnFail: { count: 500 } }</code>. Worker và <code>QueueEvents</code> dùng cùng <code>prefix</code>, <code>maxRetriesPerRequest: null</code> và <code>concurrency: 3</code>. Trong SQLite đặt <code>registration_id TEXT PRIMARY KEY</code> kèm cột <code>status TEXT NOT NULL</code>. Mini-Dashboard bọc <code>try/catch</code> cho nhánh async và gọi <code>queue.getJobCounts('waiting', 'active', 'delayed', 'completed', 'failed')</code>, <code>queue.getJobs(['failed'], 0, 10)</code> và <code>(await queue.getJob(id)).retry()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chi tiết đấu nối và thứ tự tắt êm (gần lời giải)</div><div class="lz-nsub">Chờ <code>await queueEvents.waitUntilReady()</code> và <code>await worker.waitUntilReady()</code> trước khi bắn 16 request. Trong hàm xử lý của Worker, chạy <code>SELECT status FROM sent_tickets WHERE registration_id = ?</code> trước — nếu đã có thì tăng <code>skippedDuplicates</code> và trả sớm. Nếu chưa có thì ghi giữ chỗ <code>'SENDING'</code> <em>trước</em> khi gọi SMTP (xoá dòng <code>'SENDING'</code> trong <code>catch</code> nếu lỗi xảy ra trước khi gửi xong để retry không mất thư), rồi cập nhật <code>'SENT'</code> sau khi SMTP trả <code>250 OK</code>. Chờ xong đợt tải dồn dập (burst) bằng <code>while (completedEvents + failedEvents &lt; totalBurst)</code> để kể cả khi có job failed script vẫn thoát sạch. Trong <code>finally</code>, đóng ngược chiều lưu lượng: <code>server.close</code> → <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.close()</code> → <code>adminRedis.quit()</code> → <code>r.tat()</code> → <code>db.close()</code>.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm bài làm của mình thật chặt theo bảng 10 điểm dưới đây (mức đạt qua Chương 0: <strong>từ 8,0 / 10 điểm trở lên</strong> và không có tiêu chí nào bị 0 điểm):</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt điểm tối đa (2,0 điểm)</th><th>Không đạt (0 điểm)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Redis <code>noeviction</code> &amp; tách kết nối</strong></td>
      <td>2,0</td>
      <td>Redis chạy <code>noeviction</code>, chốt khởi động kiểm <code>CONFIG GET maxmemory-policy</code> và báo lỗi nếu sai; Producer dùng <code>maxRetriesPerRequest</code> hữu hạn, Worker/<code>QueueEvents</code> dùng <code>null</code>; dùng chung <code>prefix</code> của BullMQ (không dùng <code>keyPrefix</code> của ioredis).</td>
      <td>Vẫn để <code>allkeys-lru</code>, thiếu chốt kiểm lúc bật app, hoặc dùng chung <code>maxRetriesPerRequest: null</code> cho Producer.</td>
    </tr>
    <tr>
      <td><strong>2. API trả nhanh <code>202 Accepted</code> &amp; payload gọn</strong></td>
      <td>2,0</td>
      <td><code>POST /registrations</code> trả <code>202</code> kèm <code>jobId</code> ngay lập tức mà không chờ SMTP (kiểm thêm <code>sendsAtHttpReturn &lt; totalBurst</code>), trả <code>400</code> khi JSON sai / <code>503</code> khi hàng đợi lỗi nhanh; payload chỉ chứa <code>schemaVersion</code> và mã ID; <code>defaultJobOptions</code> có giới hạn <code>removeOnComplete</code> và <code>removeOnFail</code>.</td>
      <td>Vẫn chờ SMTP trong HTTP handler, trả <code>200</code> đồng bộ, hoặc để lịch sử job phình vô hạn trong Redis.</td>
    </tr>
    <tr>
      <td><strong>3. Đệm tải 16 burst, 0 lỗi 503</strong></td>
      <td>2,0</td>
      <td><code>Worker</code> đặt <code>concurrency: 3</code>; toàn bộ 16 request đồng thời hoàn tất với đỉnh kết nối SMTP <code>&lt;= 3</code> và <code>0</code> lỗi <code>503 SMTP_OVERLOADED</code>.</td>
      <td>Còn xuất hiện lỗi <code>503</code> hoặc đỉnh kết nối vượt trần 3 của SMTP.</td>
    </tr>
    <tr>
      <td><strong>4. Chống gửi trùng khi retry <code>REG-104</code></strong></td>
      <td>2,0</td>
      <td>Worker quản lý sổ <code>sent_tickets</code> (<code>PRIMARY KEY (registration_id)</code> + <code>status</code>: ghi giữ chỗ <code>'SENDING'</code> trước khi gọi SMTP, chốt <code>'SENT'</code> khi nhận <code>250 OK</code>); khi <code>REG-104</code> mất ack về BullMQ ở lần #1 và chạy lại lần #2, worker kiểm sổ và bỏ qua gửi lại (còn đúng 1 dòng trong DB, 1 lần gọi SMTP thật).</td>
      <td><code>REG-104</code> bị gửi 2 phiếu, văng lỗi ràng buộc không xử lý, hoặc không tự retry.</td>
    </tr>
    <tr>
      <td><strong>5. Dashboard có auth, retry &amp; tắt êm</strong></td>
      <td>2,0</td>
      <td>Gọi thiếu/sai <code>x-admin-token</code> nhận <code>401</code>; các route async của dashboard bọc <code>try/catch</code> (trả <code>409</code> nếu job không ở trạng thái <code>failed</code>, <code>503</code> khi lỗi Redis); soi thấy <code>REG-999</code> trong <code>failed</code> rồi bấm <code>job.retry()</code> cứu thành <code>completed: 17, failed: 0</code>; <code>finally</code> tắt sạch HTTP → Worker → QueueEvents → Queue → Redis.</td>
      <td>Endpoint quản trị mở công khai (<code>200</code> khi thiếu token), lỗi Promise chưa bắt đánh sập server, không retry được job hỏng, hoặc script treo / rò tiến trình <code>redis-server</code>.</td>
    </tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu lời giải này sau khi bạn đã tự viết và tự chạy bản của mình. Hãy để ý cách toàn bộ kiến thức Chương 0 ăn khớp thành một chỉnh thể gọn gàng trong một tệp chạy thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-3-lab/02-loi-giai-chuan.mjs</span>
<span class="tok-comment">// LỜI GIẢI THAM KHẢO ĐẠT 10/10 cho Lab Chương 0 — Cổng đăng ký ca thi MockExam Portal.</span>
<span class="tok-comment">// Tổng hợp toàn bộ Mục 0: Redis noeviction + tách kết nối BullMQ 5 + HTTP 202 + đệm tải concurrency:3</span>
<span class="tok-comment">// + consumer idempotent bằng UNIQUE(node:sqlite) + Mini-Dashboard có auth &amp; retry + tắt êm đúng thứ tự.</span>

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18633;
const HTTP_PORT = 18634;
const QUEUE_PREFIX = 'examportal';
const QUEUE_NAME = 'exam-ticket-mail';
const ADMIN_TOKEN = 'lab0-admin-secret';

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

<span class="tok-comment">// --- Yêu cầu 1: Chốt kiểm chính sách bộ nhớ Redis ngay lúc khởi động ---</span>
async function assertQueueRedisPolicy(redisClient) {
  const [, policy] = await redisClient.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') {
    throw new Error(&#96;CHẶN KHỞI ĐỘNG: maxmemory-policy đang là "&#36;{policy}", bắt buộc "noeviction"!&#96;);
  }
  return policy;
}

<span class="tok-comment">// --- Yêu cầu 2: Tách 2 cấu hình kết nối (Producer fail-fast vs Worker/QueueEvents blocking) ---</span>
function createProducerConnection(port) {
  return { host: '127.0.0.1', port, maxRetriesPerRequest: 2 };
}
function createWorkerConnection(port) {
  return { host: '127.0.0.1', port, maxRetriesPerRequest: null };
}

<span class="tok-comment">// --- Sổ cái idempotent trên node:sqlite + Cổng mail hộp cát (không gửi thư thật) ---</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE sent_tickets (
    registration_id TEXT PRIMARY KEY,
    student_code TEXT NOT NULL,
    status TEXT NOT NULL,
    sent_at INTEGER NOT NULL
  );
&#96;);

let activeSmtp = 0;
let maxConcurrentSeen = 0;
let totalActualSends = 0;
let mailTemplateReady = true;
const ackFailedOnce = new Set();

<span class="tok-comment">// Cổng SMTP hộp cát (mô phỏng dịch vụ mail ngoài — KHÔNG tự đụng vào CSDL nội bộ của ứng dụng)</span>
async function sandboxSendTicket({ registrationId, studentCode }) {
  activeSmtp++;
  if (activeSmtp &gt; maxConcurrentSeen) maxConcurrentSeen = activeSmtp;
  try {
    if (!mailTemplateReady) {
      throw new Error('TEMPLATE_OFFLINE: mẫu phiếu dự thi tạm thời chưa tải');
    }
    if (activeSmtp &gt; 3) {
      throw new Error('503 SMTP_OVERLOADED (vượt trần 3 kết nối đồng thời)');
    }
    await new Promise((r) =&gt; setTimeout(r, 60));
    totalActualSends++;
    return { smtpCode: 250, registrationId, studentCode };
  } finally {
    activeSmtp--;
  }
}

<span class="tok-comment">// 1. Khởi chạy Redis chuẩn hàng đợi (noeviction)</span>
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
const adminRedis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

let queue;
let worker;
let queueEvents;
let server;

try {
  const verifiedPolicy = await assertQueueRedisPolicy(adminRedis);
  console.log('=== LỜI GIẢI CHUẨN LAB CHƯƠNG 0 (MOCKEXAM PORTAL) ===');
  console.log(&#96;[BOOT] Kiểm tra Redis thành công: maxmemory-policy = &#36;{verifiedPolicy}&#96;);

  <span class="tok-comment">// 2. Khởi tạo Queue, QueueEvents và Worker dùng chung QUEUE_PREFIX &amp; QUEUE_NAME</span>
  queue = new Queue(QUEUE_NAME, {
    connection: createProducerConnection(REDIS_PORT),
    prefix: QUEUE_PREFIX,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 80 },
      removeOnComplete: { count: 200 },
      removeOnFail: { count: 500 },
    },
  });

  queueEvents = new QueueEvents(QUEUE_NAME, {
    connection: createWorkerConnection(REDIS_PORT),
    prefix: QUEUE_PREFIX,
  });

  let completedEvents = 0;
  let failedEvents = 0;
  let skippedDuplicates = 0;
  let smtpErrors = 0;

  queueEvents.on('completed', () =&gt; {
    completedEvents++;
  });
  queueEvents.on('failed', () =&gt; {
    failedEvents++;
  });
  await queueEvents.waitUntilReady();

  <span class="tok-comment">// Yêu cầu 3 &amp; 4: Worker đệm tải concurrency: 3 + kiểm tra &amp; ghi giữ chỗ idempotent trước khi gọi SMTP</span>
  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      const { registrationId, studentCode, simulateAckDrop } = job.data;

      <span class="tok-comment">// Bước 1 — Kiểm tra idempotent: đã ghi sổ trước đó thì bỏ qua gửi lại</span>
      const existing = db
        .prepare('SELECT status FROM sent_tickets WHERE registration_id = ?')
        .get(registrationId);
      if (existing) {
        skippedDuplicates++;
        console.log(
          &#96;[WORKER] job#&#36;{job.id} (&#36;{registrationId}) lần thử #&#36;{job.attemptsMade + 1}: ĐÃ GỬI TRƯỚC ĐÓ (&#36;{existing.status}) -&gt; bỏ qua để không gửi trùng&#96;
        );
        return { registrationId, status: 'already_sent_skipped' };
      }

      <span class="tok-comment">// Bước 2 — Ghi giữ chỗ 'SENDING' TRƯỚC khi gọi SMTP để PRIMARY KEY chặn trùng trước khi phát sinh gửi mail thật</span>
      db.prepare(
        "INSERT INTO sent_tickets (registration_id, student_code, status, sent_at) VALUES (?, ?, 'SENDING', ?)"
      ).run(registrationId, studentCode, Date.now());

      try {
        await sandboxSendTicket({ registrationId, studentCode });
      } catch (err) {
        <span class="tok-comment">// Lỗi xảy ra trước khi gửi xong (vd: TEMPLATE_OFFLINE hoặc 503) -&gt; xoá dòng 'SENDING' để retry gửi lại được</span>
        db.prepare("DELETE FROM sent_tickets WHERE registration_id = ? AND status = 'SENDING'").run(registrationId);
        if (err.message.includes('503')) smtpErrors++;
        throw err;
      }

      <span class="tok-comment">// Bước 3 — SMTP đã trả 250 OK -&gt; chốt trạng thái 'SENT' trong sổ cái của Worker</span>
      db.prepare("UPDATE sent_tickets SET status = 'SENT', sent_at = ? WHERE registration_id = ?").run(
        Date.now(),
        registrationId
      );

      <span class="tok-comment">// Mô phỏng Worker sập / mất kết nối tới Redis SAU KHI SMTP đã trả 250 OK &amp; đã ghi sổ, nhưng TRƯỚC KHI báo ack về BullMQ</span>
      if (simulateAckDrop &amp;&amp; !ackFailedOnce.has(registrationId)) {
        ackFailedOnce.add(registrationId);
        throw new Error(
          'REDIS_ACK_LOST: SMTP đã trả 250 OK &amp; đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về BullMQ'
        );
      }
      return { registrationId, status: 'sent' };
    },
    {
      connection: createWorkerConnection(REDIS_PORT),
      prefix: QUEUE_PREFIX,
      concurrency: 3,
    }
  );
  worker.on('failed', (job, err) =&gt; {
    console.log(
      &#96;[WORKER] job#&#36;{job?.id} (&#36;{job?.data?.registrationId}) lỗi ở lần thử #&#36;{job?.attemptsMade}: &#36;{err.message}&#96;
    );
  });
  await worker.waitUntilReady();

  <span class="tok-comment">// 3. HTTP Server: POST /registrations trả 202 Accepted + Mini-Dashboard có xác thực x-admin-token</span>
  server = http.createServer((req, res) =&gt; {
    if (req.method === 'POST' &amp;&amp; req.url === '/registrations') {
      let raw = '';
      req.on('data', (c) =&gt; (raw += c));
      req.on('end', async () =&gt; {
        let body;
        try {
          body = JSON.parse(raw);
        } catch {
          res.writeHead(400, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid JSON body' }));
          return;
        }
        try {
          <span class="tok-comment">// Chỉ đưa payload gọn (ID + siêu dữ liệu phiên bản), không nhét tệp/object cồng kềnh</span>
          const job = await queue.add(
            'send-exam-ticket',
            {
              schemaVersion: 1,
              registrationId: body.registrationId,
              studentCode: body.studentCode,
              slotCode: body.slotCode,
              simulateAckDrop: Boolean(body.simulateAckDrop),
            },
            body.attempts ? { attempts: body.attempts } : undefined
          );
          res.writeHead(202, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ status: 'queued', jobId: job.id, registrationId: body.registrationId }));
        } catch (err) {
          res.writeHead(503, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    <span class="tok-comment">// Bảo vệ toàn bộ nhánh /admin/queues/* bằng x-admin-token</span>
    if (req.url?.startsWith('/admin/queues')) {
      if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unauthorized: thiếu hoặc sai x-admin-token' }));
        return;
      }

      if (req.method === 'GET' &amp;&amp; req.url === '/admin/queues/summary') {
        (async () =&gt; {
          try {
            const counts = await queue.getJobCounts('waiting', 'active', 'delayed', 'completed', 'failed');
            const failedJobs = await queue.getJobs(['failed'], 0, 10);
            res.writeHead(200, { 'content-type': 'application/json' });
            res.end(
              JSON.stringify({
                policy: verifiedPolicy,
                prefix: QUEUE_PREFIX,
                queue: QUEUE_NAME,
                counts,
                failed: failedJobs.map((j) =&gt; ({
                  id: j.id,
                  registrationId: j.data.registrationId,
                  reason: j.failedReason,
                })),
              })
            );
          } catch (err) {
            res.writeHead(503, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
          }
        })();
        return;
      }

      const retryMatch = req.method === 'POST' &amp;&amp; req.url.match(/^&#92;/admin&#92;/queues&#92;/failed&#92;/([^&#92;/]+)&#92;/retry$/);
      if (retryMatch) {
        (async () =&gt; {
          try {
            const job = await queue.getJob(retryMatch[1]);
            if (!job) {
              res.writeHead(404, { 'content-type': 'application/json' });
              res.end(JSON.stringify({ error: 'Không tìm thấy job' }));
              return;
            }
            await job.retry();
            res.writeHead(200, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ retried: job.id }));
          } catch (err) {
            const status = err.message?.includes('not in the failed state') ? 409 : 503;
            res.writeHead(status, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
          }
        })();
        return;
      }
    }

    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise((resolve) =&gt; server.listen(HTTP_PORT, '127.0.0.1', resolve));

  <span class="tok-comment">// --- Kịch bản kiểm thử A: Bắn 16 lượt đăng ký đồng thời (REG-104 cố tình rớt ack ở lần 1) ---</span>
  const totalBurst = 16;
  const tBurst = Date.now();
  const httpResults = await Promise.all(
    Array.from({ length: totalBurst }, async (_, i) =&gt; {
      const registrationId = &#96;REG-&#36;{101 + i}&#96;;
      const studentCode = &#96;SE18&#36;{101 + i}&#96;;
      const t0 = Date.now();
      const resp = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/registrations&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          studentCode,
          slotCode: 'SLOT-12H',
          simulateAckDrop: registrationId === 'REG-104',
        }),
      });
      const body = await resp.json();
      return { registrationId, status: resp.status, ms: Date.now() - t0, jobId: body.jobId };
    })
  );
  const burstHttpMs = Date.now() - tBurst;
  const sendsAtHttpReturn = totalActualSends;
  const accepted202 = httpResults.filter((x) =&gt; x.status === 202).length;
  const maxHttpMs = Math.max(...httpResults.map((x) =&gt; x.ms));
  console.log(
    &#96;[HTTP 202] nhận &#36;{accepted202}/&#36;{totalBurst} lệnh trong &#36;{burstHttpMs}ms | request chậm nhất=&#36;{maxHttpMs}ms | SMTP xong lúc trả HTTP=&#36;{sendsAtHttpReturn}/&#36;{totalBurst}&#96;
  );

  <span class="tok-comment">// Chờ Worker xử lý sạch 16 job (gồm cả 1 lượt retry của REG-104; tính cả failedEvents để không treo khi thử thách #3)</span>
  while (completedEvents + failedEvents &lt; totalBurst) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  const totalDbRows = db.prepare('SELECT COUNT(*) AS cnt FROM sent_tickets').get().cnt;
  const reg104Rows = db
    .prepare('SELECT COUNT(*) AS cnt FROM sent_tickets WHERE registration_id = ?')
    .get('REG-104').cnt;
  console.log(
    &#96;[WORKER XONG 16 JOB] đỉnh kết nối SMTP=&#36;{maxConcurrentSeen}/3 | lỗi 503=&#36;{smtpErrors} | dòng DB=&#36;{totalDbRows} | tổng lần gọi SMTP thật=&#36;{totalActualSends} | bỏ qua gửi trùng=&#36;{skippedDuplicates} | phiếu REG-104=&#36;{reg104Rows}&#96;
  );

  <span class="tok-comment">// --- Kịch bản kiểm thử B: Mini-Dashboard chặn 401, soi job failed và bấm Retry cứu sống ---</span>
  const noAuthResp = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;);
  console.log(&#96;[ADMIN AUTH] gọi không token -&gt; HTTP &#36;{noAuthResp.status}&#96;);

  <span class="tok-comment">// Cố tình làm hỏng mẫu mail để 1 job (REG-999, attempts: 1) rơi vào failed</span>
  const failedBeforeB = failedEvents;
  const completedBeforeB = completedEvents;
  mailTemplateReady = false;
  const failReq = await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/registrations&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ registrationId: 'REG-999', studentCode: 'SE18999', slotCode: 'SLOT-12H', attempts: 1 }),
  });
  const failBody = await failReq.json();
  while (failedEvents &lt; failedBeforeB + 1) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  const summaryBefore = await (
    await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;, {
      headers: { 'x-admin-token': ADMIN_TOKEN },
    })
  ).json();
  console.log(
    &#96;[DASHBOARD TRƯỚC RETRY] counts=&#36;{JSON.stringify(summaryBefore.counts)} | failed=&#36;{JSON.stringify(summaryBefore.failed)}&#96;
  );

  <span class="tok-comment">// Sửa nguyên nhân gốc rồi bấm Retry qua Mini-Dashboard</span>
  mailTemplateReady = true;
  const retryResp = await (
    await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/failed/&#36;{failBody.jobId}/retry&#96;, {
      method: 'POST',
      headers: { 'x-admin-token': ADMIN_TOKEN },
    })
  ).json();
  while (completedEvents &lt; completedBeforeB + 1) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }
  const summaryAfter = await (
    await fetch(&#96;http://127.0.0.1:&#36;{HTTP_PORT}/admin/queues/summary&#96;, {
      headers: { 'x-admin-token': ADMIN_TOKEN },
    })
  ).json();
  console.log(
    &#96;[DASHBOARD SAU RETRY] retried=job#&#36;{retryResp.retried} | counts=&#36;{JSON.stringify(summaryAfter.counts)}&#96;
  );

  <span class="tok-comment">// Soi không gian khoá Redis dưới prefix riêng</span>
  const keys = (await adminRedis.keys(&#96;&#36;{QUEUE_PREFIX}:&#36;{QUEUE_NAME}:*&#96;)).sort();
  console.log(&#96;[REDIS KEYS] prefix=&#36;{QUEUE_PREFIX} | tổng khoá=&#36;{keys.length} | mẫu=&#36;{keys.slice(0, 5).join(', ')}&#96;);

  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ (LỜI GIẢI CHUẨN) ---');
  console.log(&#96;1. Redis maxmemory-policy == noeviction : &#36;{verifiedPolicy === 'noeviction' ? 'PASS' : 'FAIL'}&#96;);
  console.log(
    &#96;2. API trả 202 nhanh (16/16, bất đồng bộ): &#36;{accepted202 === totalBurst &amp;&amp; sendsAtHttpReturn &lt; totalBurst ? 'PASS' : 'FAIL'} (max &#36;{maxHttpMs}ms, SMTP xong lúc trả=&#36;{sendsAtHttpReturn}/&#36;{totalBurst})&#96;
  );
  console.log(&#96;3. Đệm tải concurrency:3, 0 lỗi 503     : &#36;{smtpErrors === 0 &amp;&amp; maxConcurrentSeen &lt;= 3 ? 'PASS' : 'FAIL'} (đỉnh &#36;{maxConcurrentSeen}/3)&#96;);
  console.log(&#96;4. Chống gửi trùng khi retry REG-104    : &#36;{reg104Rows === 1 &amp;&amp; skippedDuplicates === 1 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;5. Dashboard chặn 401 &amp; Retry cứu job   : &#36;{noAuthResp.status === 401 &amp;&amp; summaryAfter.counts.failed === 0 &amp;&amp; summaryAfter.counts.completed === 17 ? 'PASS' : 'FAIL'}&#96;);
} finally {
  <span class="tok-comment">// Tắt êm theo đúng thứ tự: HTTP server -&gt; Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis client -&gt; redis-server</span>
  if (server) await new Promise((resolve) =&gt; server.close(resolve));
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  await adminRedis.quit();
  await r.tat();
  db.close();
  console.log('[SHUTDOWN] Đã tắt êm HTTP -&gt; Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis sạch sẽ.');
}</code></pre>

<p>Output chạy thật (một lần chạy đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn có thể chênh vài mili-giây):</p>
<div class="out">=== LỜI GIẢI CHUẨN LAB CHƯƠNG 0 (MOCKEXAM PORTAL) ===
[BOOT] Kiểm tra Redis thành công: maxmemory-policy = noeviction
[HTTP 202] nhận 16/16 lệnh trong 28ms | request chậm nhất=22ms | SMTP xong lúc trả HTTP=0/16
[WORKER] job#4 (REG-104) lỗi ở lần thử #1: REDIS_ACK_LOST: SMTP đã trả 250 OK &amp; đã ghi sổ nhưng mất kết nối trước khi báo hoàn tất (ack) về BullMQ
[WORKER] job#4 (REG-104) lần thử #2: ĐÃ GỬI TRƯỚC ĐÓ (SENT) -&gt; bỏ qua để không gửi trùng
[WORKER XONG 16 JOB] đỉnh kết nối SMTP=3/3 | lỗi 503=0 | dòng DB=16 | tổng lần gọi SMTP thật=16 | bỏ qua gửi trùng=1 | phiếu REG-104=1
[ADMIN AUTH] gọi không token -&gt; HTTP 401
[WORKER] job#17 (REG-999) lỗi ở lần thử #1: TEMPLATE_OFFLINE: mẫu phiếu dự thi tạm thời chưa tải
[DASHBOARD TRƯỚC RETRY] counts={"waiting":0,"active":0,"delayed":0,"completed":16,"failed":1,"paused":0} | failed=[{"id":"17","registrationId":"REG-999","reason":"TEMPLATE_OFFLINE: mẫu phiếu dự thi tạm thời chưa tải"}]
[DASHBOARD SAU RETRY] retried=job#17 | counts={"waiting":0,"active":0,"delayed":0,"completed":17,"failed":0,"paused":0}
[REDIS KEYS] prefix=examportal | tổng khoá=22 | mẫu=examportal:exam-ticket-mail:1, examportal:exam-ticket-mail:10, examportal:exam-ticket-mail:11, examportal:exam-ticket-mail:12, examportal:exam-ticket-mail:13

--- BẢNG KIỂM TRA 5 TIÊU CHÍ (LỜI GIẢI CHUẨN) ---
1. Redis maxmemory-policy == noeviction : PASS
2. API trả 202 nhanh (16/16, bất đồng bộ): PASS (max 22ms, SMTP xong lúc trả=0/16)
3. Đệm tải concurrency:3, 0 lỗi 503     : PASS (đỉnh 3/3)
4. Chống gửi trùng khi retry REG-104    : PASS
5. Dashboard chặn 401 &amp; Retry cứu job   : PASS
[SHUTDOWN] Đã tắt êm HTTP -&gt; Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis sạch sẽ.</div>

<p>Đặt hai bảng số cạnh nhau để thấy sức nặng của kiến trúc: cả 16 HTTP request nhận <code>202 Accepted</code> chỉ trong <strong>tổng 28 ms</strong> khi mới có <code>0/16</code> lượt SMTP kịp chạy xong (chậm nhất 22 ms thay vì bị chặn 104 ms), đỉnh kết nối SMTP đứng im ở <strong>3/3 với 0 lỗi 503</strong> (thay vì 13/16 sinh viên bị lỗi), <code>REG-104</code> mất ack về BullMQ ở lần #1 và bỏ qua gửi trùng ở lần #2, còn <code>REG-999</code> được cứu từ <code>failed</code> về <code>completed</code> ngay qua dashboard có xác thực. Để ý mọi route HTTP <code>async</code> đều đã được bọc <code>try/catch</code> (trả <code>400</code> khi JSON lỗi, <code>409</code> nếu job không ở trạng thái <code>failed</code>, <code>503</code> khi Redis báo lỗi nhanh) để không bao giờ chết tiến trình vì <code>UnhandledPromiseRejection</code>; khi lên Express production bạn gom gọn vào middleware bắt lỗi chuẩn của Express, còn nếu hai worker chạy song song cùng đụng một mã <code>registrationId</code> ở đúng một mili-giây, dòng giữ chỗ <code>PRIMARY KEY</code> ở tầng CSDL mới là lưới chặn cuối cùng (chúng ta sẽ đào sâu tranh chấp đồng thời ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Chốt Redis</span><span class="lz-v">Kiểm <code>noeviction</code> lúc bật app + cô lập khoá bằng <code>prefix: 'examportal'</code>, chặn mất job âm thầm và đè khoá.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Producer nhanh</span><span class="lz-v"><code>POST /registrations</code> trả <code>202 Accepted</code> trong vài chục ms, kết nối fail-fast <code>maxRetriesPerRequest: 2</code> và giới hạn lịch sử job.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Van đệm tải</span><span class="lz-v"><code>Worker</code> với <code>concurrency: 3</code> và <code>maxRetriesPerRequest: null</code> bảo vệ cổng SMTP trần 3 kết nối khỏi cơn burst.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Chốt idempotent</span><span class="lz-v">Bảng <code>sent_tickets (registration_id PRIMARY KEY)</code> biến cơ chế giao ít nhất một lần thành hiệu quả như đúng một lần.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Vận hành</span><span class="lz-v"><code>x-admin-token</code> chặn truy cập trái phép, <code>job.retry()</code> cứu job sau khi sửa lỗi gốc, đóng đúng thứ tự tránh treo job.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bấm Retry trước khi sửa lỗi gốc, hoặc tắt Redis trước khi <code>worker.close()</code> xong.</strong> Nếu người vận hành gọi <code>POST /admin/queues/failed/17/retry</code> khi <code>mailTemplateReady</code> vẫn đang <code>false</code>, job sẽ lại rơi vào <code>failed</code> ngay tức khắc và chỉ làm rác log / tốn hạn mức. Luôn đọc <code>failedReason</code> và vá nguyên nhân gốc trước (như kịch bản trong lời giải). Thứ hai, luôn đóng cổng nhận HTTP và chờ <code>worker.close()</code> làm nốt job đang chạy <em>trước khi</em> ngắt Redis — cắt Redis trước sẽ làm job đang chạy dở bị kẹt ở trạng thái <code>stalled</code> (treo) cho tới khi hết hạn khoá.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<p>Đã đạt 10/10 và vẫn còn sung sức? Tự thử ba bài phá máy nhỏ ngay trên bản sao tệp <code>02-loi-giai-chuan.mjs</code> của bạn:</p>
<ol>
  <li><strong>Cố tình phá chốt khởi động:</strong> Đổi <code>--maxmemory-policy</code> từ <code>noeviction</code> thành <code>allkeys-lru</code> ở dòng bật Redis rồi chạy lại. Xác nhận chương trình chặn ngay từ đầu với dòng <code>CHẶN KHỞI ĐỘNG</code> thay vì lặng lẽ mở cổng trên một Redis kiểu cache.</li>
  <li><strong>Chặn bấm đúp ở cửa Producer bằng <code>jobId</code>:</strong> Truyền thêm <code>{ jobId: 'ticket-' + body.registrationId }</code> vào <code>queue.add(...)</code>, bắn hai request <code>POST /registrations</code> y hệt nhau cho cùng <code>REG-101</code> rồi xem BullMQ chỉ giữ lại một job. Phân biệt rạch ròi hai lớp: <code>jobId</code> chặn đẩy trùng ở phía Producer (sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), còn bảng <code>sent_tickets</code> chặn chạy trùng ở phía Consumer khi một job phải retry.</li>
  <li><strong>Kiểm tra hàng rào <code>PRIMARY KEY</code> ở tầng CSDL:</strong> Tạm bỏ nhánh <code>if (existing)</code> trong worker rồi chạy lại <code>02-loi-giai-chuan.mjs</code>. Vì worker ghi giữ chỗ dòng <code>'SENDING'</code> <em>trước</em> khi gọi SMTP, <code>node:sqlite</code> sẽ ném lỗi <code>UNIQUE constraint failed: sent_tickets.registration_id</code> ngay ở lần thử #2 và #3 <em>trước</em> khi phát sinh gửi mail trùng (<code>totalActualSends</code> giữ nguyên ở <code>16</code> cho đợt tải dồn dập — chứng minh ngay cả khi hai worker lọt qua bước kiểm tra ở cùng một mili-giây, ràng buộc <code>PRIMARY KEY</code> vẫn chặn đứng gửi trùng, mở đường sang <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>), đồng thời script vẫn thoát sạch qua <code>finally</code> mà không treo hay rò <code>redis-server</code>.</li>
</ol>

<h3>🛠 Mốc dự án 0 — Dựng móng hàng đợi cho đề tài xuyên suốt khoá</h3>
<p>Bây giờ hãy áp toàn bộ kiến thức Mục 0 vào <strong>đề tài dự án xuyên suốt khoá</strong> bạn đã chọn ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a>. Từ đây tới Chương 9, cuối mỗi chương bạn sẽ gắn thêm một mốc thực chiến lên đúng cùng một repository, để tới <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chương 10</a> gom trọn hệ thống và diễn tập sự cố.</p>

<table>
  <thead>
    <tr><th>Đề tài xuyên suốt (từ Bài 0.8)</th><th>Phần bạn xây ở Mốc 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Khuyên dùng)</strong></td><td><code>redis-queue</code> riêng (<code>noeviction</code> + AOF), prefix <code>labflow-dev</code>, hàng đợi <code>labflow-notify</code>, Producer + Worker hộp cát chạy <code>booking-confirmed</code> + job trễ <code>reminder-24h</code> (có <code>jobId</code> quy ước).</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td><code>redis-queue</code> riêng, prefix <code>clinic-dev</code>, hàng đợi <code>clinic-remind</code>, Producer + Worker đẩy <code>appointment-booked</code> + job trễ <code>checkup-reminder</code>.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td><code>redis-queue</code> riêng, prefix <code>shoppulse-dev</code>, hàng đợi <code>order-notify</code>, Producer + Worker đẩy <code>invoice-email</code> + job trễ <code>delivery-followup</code>.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td><code>redis-queue</code> riêng, prefix <code>coursemail-dev</code>, hàng đợi <code>student-mail</code>, Producer + Worker đẩy <code>enrolment-welcome</code> + job trễ <code>day1-nudge</code>.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td><code>redis-queue</code> riêng, prefix <code>devdeploy-dev</code>, hàng đợi <code>build-alerts</code>, Producer + Worker đẩy <code>build-finished</code> + job trễ <code>stale-pr-check</code>.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Giữ nguyên yêu cầu hạ tầng (<code>noeviction</code> + AOF, tách kết nối, <code>prefix</code> riêng, Worker hộp cát); ghi rõ trong <code>README.md</code> 4 loại job của đề tài bạn (thông báo, xử lý tệp/ảnh nặng, hẹn giờ/định kỳ, và 1 job bắt buộc idempotent).</td></tr>
  </tbody>
</table>

<h4>Yêu cầu bắt buộc của Mốc dự án 0</h4>
<ol>
  <li><strong>Khởi tạo repository &amp; đăng ký đề tài trong <code>README.md</code>:</strong> Ghi tên đề tài, bối cảnh nghiệp vụ và liệt kê đủ 4 nhóm job sẽ xây xuyên suốt khoá (email/thông báo, xử lý ảnh/tệp nặng, hẹn giờ/nhắc lịch, và 1 job bắt buộc idempotent).</li>
  <li><strong>Dựng <code>docker-compose.yml</code> chuẩn hàng đợi:</strong> Khai báo service <code>redis-queue</code> riêng ở cổng <code>127.0.0.1:6380</code> với <code>--maxmemory-policy noeviction</code>, <code>--appendonly yes --appendfsync everysec</code>, volume lưu đĩa, mật khẩu và <code>healthcheck</code> (theo mẫu Bài <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a>).</li>
  <li><strong>Tổ chức thư mục tách lớp:</strong> Chia rõ <code>shared/connection</code> (tách Producer vs Worker), <code>shared/queues</code> (dùng chung <code>prefix</code> theo đề tài + <code>defaultJobOptions</code>), <code>producer</code> và <code>worker</code> (chạy hộp cát console hoặc Mailpit — tuyệt đối không dùng khoá SMTP thật).</li>
  <li><strong>Chạy thông 1 kịch bản kiểm tra khói chạy thông luồng chính (smoke-test) từ đầu tới cuối:</strong> Kiểm <code>noeviction</code> lúc khởi động, đẩy 1 job chạy ngay và 1 job hẹn giờ có <code>jobId</code> quy ước, in <code>getJobCounts()</code> trước/sau khi bật Worker, soi danh sách khoá Redis dưới <code>&lt;prefix&gt;:&lt;queue&gt;:*</code> và tắt êm không rò tiến trình.</li>
</ol>

<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Đặt sân cầu lông (CourtSlot Notify)”</h4>
<div class="note-ct">Đề tài mẫu này cố ý <strong>không nằm trong 5 đề tài gợi ý</strong>: nó cho thấy đúng hình hài kỹ thuật và output kiểm chứng, không làm hộ lời giải cho đề tài của bạn. Đoạn mã dưới đây đã chạy THẬT trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6); output được chép nguyên văn.</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-0-3-lab/03-moc-du-an-0-mau.mjs</span>
<span class="tok-comment">// VÍ DỤ TỐI THIỂU CHẠY ĐƯỢC cho 🛠 Mốc dự án 0 — Đề tài mẫu: "Đặt sân cầu lông (CourtSlot Notify)".</span>
<span class="tok-comment">// Đề tài mẫu cố ý khác 5 đề tài gợi ý ở Bài 0.8 để minh hoạ cấu trúc &amp; kiểm chứng, không giải hộ đề tài của bạn.</span>

import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18635;
const PREFIX = 'courtslot-dev';
const QUEUE_NAME = 'court-notify';

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 12 giây — ép thoát');
  process.exit(1);
}, 12000);
guard.unref();

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

let queue;
let worker;
let queueEvents;

try {
  <span class="tok-comment">// 1. Chốt kiểm chính sách bộ nhớ Redis</span>
  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') throw new Error(&#96;Sai policy: &#36;{policy}&#96;);
  console.log(&#96;[MỐC 0 · COURTSLOT] Redis policy = &#36;{policy} | prefix = &#36;{PREFIX}&#96;);

  <span class="tok-comment">// 2. Tạo Queue + QueueEvents + Worker dùng chung hằng số cấu hình</span>
  queue = new Queue(QUEUE_NAME, {
    connection: { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 },
    prefix: PREFIX,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 100 },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 200 },
    },
  });

  queueEvents = new QueueEvents(QUEUE_NAME, {
    connection: { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null },
    prefix: PREFIX,
  });
  let done = 0;
  queueEvents.on('completed', () =&gt; {
    done++;
  });
  await queueEvents.waitUntilReady();

  <span class="tok-comment">// 3. Producer đẩy 2 job: xác nhận đặt sân ngay + nhắc trước giờ đánh (delay 250ms mô phỏng 2h)</span>
  const confirmJob = await queue.add('booking-confirmed', {
    schemaVersion: 1,
    bookingId: 'CS-401',
    court: 'Sân 3',
    memberEmail: 'demo@sandbox.local',
  });
  const reminderJob = await queue.add(
    'match-reminder',
    { schemaVersion: 1, bookingId: 'CS-401', court: 'Sân 3', leadTime: '2h' },
    { jobId: 'remind-CS-401', delay: 250 }
  );

  const countsBefore = await queue.getJobCounts('waiting', 'delayed', 'completed');
  console.log(
    &#96;[PRODUCER] đã đẩy confirm=#&#36;{confirmJob.id} &amp; reminder=#&#36;{reminderJob.id} | counts trước khi bật worker=&#36;{JSON.stringify(countsBefore)}&#96;
  );

  <span class="tok-comment">// 4. Bật Worker xử lý (hộp cát console, không gửi thư thật)</span>
  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      console.log(&#96;[SANDBOX WORKER] chạy &#36;{job.name} (#&#36;{job.id}) -&gt; bookingId=&#36;{job.data.bookingId}, court=&#36;{job.data.court}&#96;);
      return { ok: true };
    },
    {
      connection: { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null },
      prefix: PREFIX,
      concurrency: 2,
    }
  );
  await worker.waitUntilReady();

  while (done &lt; 2) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  const countsAfter = await queue.getJobCounts('waiting', 'delayed', 'completed', 'failed');
  const sampleKeys = (await redis.keys(&#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:*&#96;)).sort();
  console.log(&#96;[SAU XỬ LÝ] counts=&#36;{JSON.stringify(countsAfter)}&#96;);
  console.log(&#96;[SOI KHOÁ REDIS] tìm thấy &#36;{sampleKeys.length} khoá dưới "&#36;{PREFIX}:&#36;{QUEUE_NAME}:*" -&gt; &#36;{sampleKeys.join(', ')}&#96;);
} finally {
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  await redis.quit();
  await r.tat();
  console.log('[MỐC 0 · COURTSLOT] Tắt êm thành công, không còn tiến trình chạy ngầm.');
}</code></pre>

<div class="out">[MỐC 0 · COURTSLOT] Redis policy = noeviction | prefix = courtslot-dev
[PRODUCER] đã đẩy confirm=#1 &amp; reminder=#remind-CS-401 | counts trước khi bật worker={"waiting":1,"delayed":1,"completed":0,"paused":0}
[SANDBOX WORKER] chạy booking-confirmed (#1) -&gt; bookingId=CS-401, court=Sân 3
[SANDBOX WORKER] chạy match-reminder (#remind-CS-401) -&gt; bookingId=CS-401, court=Sân 3
[SAU XỬ LÝ] counts={"waiting":0,"delayed":0,"completed":2,"failed":0,"paused":0}
[SOI KHOÁ REDIS] tìm thấy 7 khoá dưới "courtslot-dev:court-notify:*" -&gt; courtslot-dev:court-notify:1, courtslot-dev:court-notify:completed, courtslot-dev:court-notify:events, courtslot-dev:court-notify:id, courtslot-dev:court-notify:meta, courtslot-dev:court-notify:remind-CS-401, courtslot-dev:court-notify:stalled-check
[MỐC 0 · COURTSLOT] Tắt êm thành công, không còn tiến trình chạy ngầm.</div>

<p>Cấu trúc thư mục gợi ý cho repository Mốc 0 của bạn (sơ đồ minh hoạ — có thể dùng đuôi <code>.ts</code> trên Node 22.18+ / 23.6+ hoặc <code>.mjs</code> cho mọi bản Node 22 LTS):</p>
<pre><code class="language-text">my-capstone-notify/
├── README.md                  # Đăng ký đề tài + 4 loại job + cách chạy Mốc 0
├── docker-compose.yml         # Dịch vụ redis-queue riêng (noeviction + AOF + volume + healthcheck)
├── package.json               # bullmq, ioredis
└── src/
    ├── shared/
    │   ├── connection.mjs     # createProducerConnection vs createWorkerConnection + assertQueueRedisPolicy
    │   └── queues.mjs         # QUEUE_PREFIX, QUEUE_NAME, defaultJobOptions
    ├── producer.mjs           # Đẩy job chạy ngay + job hẹn giờ với schemaVersion &amp; mã ID
    └── worker.mjs             # Worker hộp cát + tắt êm khi nhận SIGTERM/SIGINT</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mốc 0</span><span class="lz-t">Dựng móng (Hôm nay)</span><span class="lz-d">Redis chuẩn hàng đợi, tách Producer/Worker, cô lập prefix, 2 job hộp cát chạy thông suốt.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 1–3</span><span class="lz-t">Chịu lỗi &amp; an toàn</span><span class="lz-d">Vòng đời job, retry/backoff, dead-letter, cứu job treo (stalled) và idempotency.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 4–6</span><span class="lz-t">Lập lịch &amp; Outbox</span><span class="lz-d">Job scheduler, nhắc lịch 24h + huỷ khi đổi giờ, luồng cha–con, rate limit và Postgres outbox.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 7–9 &amp; Chương 10</span><span class="lz-t">Mở rộng, vận hành &amp; tổng kết</span><span class="lz-d">Chọn hệ hàng đợi khác (RabbitMQ/SQS/Kafka), Docker Compose scale worker, giám sát, test/diễn tập sự cố và dự án cuối khoá Chương 10 + kể khi phỏng vấn.</span></div>
</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 0):</strong></p>
  <ul>
    <li><code>README.md</code> ghi rõ tên đề tài bạn chọn và liệt kê đủ 4 loại job nền của đề tài.</li>
    <li><code>docker compose up -d</code> đưa <code>redis-queue</code> lên trạng thái khoẻ với <code>maxmemory-policy noeviction</code> và bật AOF.</li>
    <li>Chạy script Mốc 0 tự kiểm <code>noeviction</code>, xử lý xong 1 job chạy ngay + 1 job trễ ở chế độ hộp cát, in ra các khoá Redis nằm dưới <code>prefix</code> riêng của bạn và thoát sạch.</li>
  </ul>
  <p><strong>📤 Đầu ra nộp Mốc 0:</strong> link repository + mã commit hoặc tag <code>milestone-0</code> + ảnh chụp / log terminal thể hiện chính sách <code>noeviction</code> đã xác nhận và danh sách khoá <code>&lt;prefix&gt;:&lt;queue&gt;:*</code>.</p>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/job-0-3-lab/01-khoi-dau-hong.mjs</code> và xác nhận cả 5 dòng tự chấm in <code>FAIL</code> (để ý 13/16 lỗi <code>503</code> và 2 phiếu trùng của <code>REG-204</code>).</li>
    <li>Tự viết bản sửa theo đúng 5 yêu cầu và bảng rubric — làm xong mới chạy <code>node chay/job-0-3-lab/02-loi-giai-chuan.mjs</code> để đối chiếu và xác nhận 5/5 <code>PASS</code>.</li>
    <li>Chạy <code>node chay/job-0-3-lab/03-moc-du-an-0-mau.mjs</code> để xem khuôn mẫu Mốc 0 trên đề tài CourtSlot Notify, quan sát trạng thái chuyển từ <code>waiting: 1, delayed: 1</code> sang <code>completed: 2</code> cùng 7 khoá dưới <code>courtslot-dev:court-notify:*</code>.</li>
    <li>Tạo repository Mốc 0 cho đề tài <strong>LabFlow Notify</strong> (hoặc 1 trong 4 biến thể / đề tài tự chọn của bạn), hoàn thiện <code>README.md</code> + <code>docker-compose.yml</code> + tách Producer/Worker, chạy thử với Redis trên máy rồi gắn tag <code>milestone-0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bản sửa MockExam Portal của bạn đạt 10/10 (5/5 <code>PASS</code>) và thoát sạch không treo tiến trình, đồng thời repo dự án xuyên suốt có tag <code>milestone-0</code> chạy in ra <code>noeviction</code>, <code>completed: 2</code> và danh sách khoá đúng prefix riêng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Boot Guard (chốt kiểm khởi động)</span><span class="v">Hàm kiểm tra cấu hình sống còn (như <code>CONFIG GET maxmemory-policy</code>) ngay lúc bật ứng dụng để chặn chạy tiếp nếu hạ tầng cấu hình sai.</span></div>
  <div class="kv"><span class="k">Load Leveling (đệm tải)</span><span class="v">Hứng cơn sóng request dồn cục bộ vào hàng đợi rồi xả đều qua worker theo mức <code>concurrency</code> mà dịch vụ phía sau chịu nổi.</span></div>
  <div class="kv"><span class="k">Idempotent Consumer (consumer chạy lại an toàn)</span><span class="v">Worker dùng sổ cái / ràng buộc duy nhất để việc thử lại cùng một job sau khi rớt ack không bao giờ lặp lại tác động phụ.</span></div>
  <div class="kv"><span class="k">HTTP 202 Accepted (đã nhận, chưa làm xong)</span><span class="v">Mã phản hồi báo cho client rằng yêu cầu hợp lệ và đã vào hàng đợi, không phải đã xử lý xong ngay.</span></div>
  <div class="kv"><span class="k">Sandbox Simulator (bộ mô phỏng hộp cát)</span><span class="v">Cổng gửi mail/lưu trữ giả chạy cục bộ khi dev và test để không bao giờ bắn email thật hay làm bẩn bucket production.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (tắt êm)</span><span class="v">Đóng cổng nhận HTTP trước, chờ <code>worker.close()</code> làm nốt job đang dở, rồi mới đóng <code>QueueEvents</code>, <code>Queue</code> và Redis theo đúng thứ tự.</span></div>
  <div class="kv"><span class="k">Capstone Milestone (mốc dự án xuyên suốt)</span><span class="v">Một mảnh sản phẩm chạy thật được gắn thêm vào dự án cuối khoá sau mỗi chương học.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ca giải cứu MockExam Portal cho thấy bốn bài của Mục 0 ghép khớp với nhau thế nào: tách request <code>202 Accepted</code>, đệm tải <code>concurrency: 3</code>, chốt Redis <code>noeviction</code>, sổ cái SQLite <code>PRIMARY KEY</code> chống gửi trùng và dashboard có xác thực.</li>
  <li>Luôn tách kết nối Producer (<code>maxRetriesPerRequest</code> hữu hạn để báo lỗi nhanh) khỏi kết nối chặn của Worker/<code>QueueEvents</code> (<code>maxRetriesPerRequest: null</code>), và cô lập khoá bằng tuỳ chọn <code>prefix</code> riêng của BullMQ.</li>
  <li>Đừng bao giờ bấm Retry khi chưa đọc <code>failedReason</code> và sửa nguyên nhân gốc; luôn đóng tài nguyên ngược chiều lưu lượng (HTTP → Worker → QueueEvents → Queue → Redis).</li>
  <li>Không bao giờ chạy bài lab hay worker dev với khoá SMTP/lưu trữ production — luôn dùng hộp cát mô phỏng hoặc Mailpit để tránh sự cố rò dữ liệu thật.</li>
  <li>Sau khi gắn tag <code>milestone-0</code> cho dự án xuyên suốt, hãy tự kiểm tra kiến thức Mục 0 ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-4-quiz">Bài 0.4 — Kiểm tra Chương 0</a> rồi bước vào Chương 1 ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1 — Vòng đời một job</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu đầy đủ Queue, Worker, QueueEvents, rào chắn kết nối, khuyến cáo Redis noeviction và tắt êm.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tài liệu gốc về chính sách maxmemory-policy, bền vững AOF và các lệnh kiểm tra khoá hàng đợi.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Bài viết kinh điển năm 2017 giải thích vì sao timeout mạng buộc hệ thống phải thiết kế retry idempotent.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng mã TypeScript cho rào chắn RedisConnection, script Lua nguyên tử và cơ chế đóng Worker.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "job-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0: vì sao cần hàng đợi, timeout và trừ tiền hai lần, ba trụ cột Producer–Queue–Consumer, cấu hình Redis noeviction/AOF, rào chắn BullMQ 5 và vận hành bảng điều khiển.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.4 · Quiz</span>
<h2>Check whether Chapter 0 actually stuck before moving to BullMQ internals</h2>
<p class="lead">Eight realistic production scenarios covering everything in Chapter 0 — from why in-memory arrays and missing <code>await</code> break on a VPS to delivery guarantees, Redis <code>noeviction</code>/AOF configuration, BullMQ 5 guardrails, and safe dashboard operations. Answer by reasoning through each failure mode rather than memorizing definitions.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Every question follows the order of Chapter 0 lessons. The two instincts that pay off most in interviews and real OJT work are: (1) never confusing producer-side <code>jobId</code> deduplication with consumer-side idempotency, and (2) never sharing a cache Redis (<code>allkeys-lru</code>) or a blocking <code>maxRetriesPerRequest: null</code> connection with an HTTP API Producer.</p>
</div>

<h3>Self-check before you start</h3>
<p>Take 30 seconds to scan this checklist. If any line feels hazy, open the linked lesson first and skim its diagrams before starting the timer:</p>
<ul>
  <li>I can explain why an in-memory array inside Express loses scheduled work on restart and name the three classic background workloads from <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8 (Start here 1/2)</a>.</li>
  <li>I can diagnose proxy timeouts (such as Cloudflare 524 around 100–125 seconds), fire-and-forget bugs from dropping <code>await</code>, and why a network timeout on a payment call does not mean the charge failed from <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Lesson 0.9 (Start here 2/2)</a>.</li>
  <li>I can apply the three pillars of the Producer–Queue–Consumer model — temporal decoupling, load leveling (including when arrival rate exceeds drain rate), and at-least-once delivery — from <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Lesson 0.1 (The model)</a>.</li>
  <li>I can explain why BullMQ requires a dedicated Redis instance with <code>maxmemory-policy noeviction</code> and <code>--appendonly yes</code> instead of sharing an <code>allkeys-lru</code> web cache from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2 (Setting up Redis and BullMQ)</a>.</li>
  <li>I can spot BullMQ 5 connection pitfalls: avoiding ioredis <code>keyPrefix</code> (using BullMQ <code>prefix</code>), banning colons in queue names, and separating a fail-fast Producer connection from a Worker <code>maxRetriesPerRequest: null</code> connection from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>.</li>
  <li>I can lock down a queue dashboard behind authentication, fix the root cause before clicking Retry, and shut down gracefully by awaiting <code>worker.close()</code> before closing that process's Redis connection (or before stopping the Redis server when shutting down the whole stack) from <a href="/courses/background-jobs/learn?lessonSlug=job-0-3-lab">Lesson 0.3 (Lab &amp; Milestone 0)</a>.</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap — the two mistakes learners miss most often in this quiz.</strong> First, many developers assume setting <code>jobId</code> on <code>queue.add()</code> guarantees an email or charge executes exactly once. It does not: <code>jobId</code> only stops the Producer from enqueueing a duplicate while the job is still in Redis; if a Worker sends an email and then throws an error in a follow-up step before returning (or crashes / loses its Redis connection past <code>lockDuration</code> before the ack reaches Redis), the exact same job runs again under at-least-once delivery unless the Consumer guards it with a database constraint or an idempotency key. Second, sharing a single <code>maxRetriesPerRequest: null</code> Redis client across both Express and the Worker will quietly hang HTTP routes during a Redis outage instead of failing fast with 503.</p>
</div>

<h3>Chapter 0 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 0.8</span><span class="lz-t">Separate slow work</span><span class="lz-d">Move email, media, and reminders out of HTTP requests and volatile Express RAM into a durable queue.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 0.9</span><span class="lz-t">Recognise failure modes</span><span class="lz-d">Spot 524 proxy cutoffs, fire-and-forget loss on restart, and duplicate charges after network timeouts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 0.1</span><span class="lz-t">Apply three pillars</span><span class="lz-d">Decouple lifecycles, buffer spikes while keeping average inflow below drain rate, and pair at-least-once with idempotency.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 0.2</span><span class="lz-t">Harden Redis &amp; BullMQ 5</span><span class="lz-d">Isolate Redis with noeviction + AOF, split fail-fast Producer from blocking Worker connections, and use BullMQ prefix.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 0.3</span><span class="lz-t">Operate &amp; shut down safely</span><span class="lz-d">Protect admin dashboards with auth, fix root causes before retrying failed jobs, and await worker.close() before closing the process's Redis connection (or stopping the Redis server on full stack shutdown).</span></div>
</div>

<p>Once you score at least 7/8 and read every explanation for the options you hesitated on, continue to Chapter 1 starting with <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1 — The life of a job</a> to inspect every BullMQ state inside Redis.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for BullMQ 5 Queue, Worker, QueueEvents, connection options, prefix rules, and production Redis configuration.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Authoritative guide to Redis persistence (AOF vs RDB) and memory eviction policies such as noeviction vs allkeys-lru.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Classic 2017 engineering post explaining why network timeouts are ambiguous and how idempotency keys stop duplicate charges.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.4 · Kiểm tra</span>
<h2>Kiểm tra xem Chương 0 đã thật sự ngấm trước khi đi sâu vào BullMQ</h2>
<p class="lead">Tám câu hỏi tình huống sát thực tế tổng hợp toàn bộ Chương 0 — từ lý do mảng RAM và lỗi bỏ <code>await</code> sập trên VPS, cho tới ba trụ cột mô hình hàng đợi, cấu hình Redis <code>noeviction</code> (không tự xoá khoá khi đầy RAM) và AOF (nhật ký ghi nối thêm ra đĩa), rào chắn kết nối BullMQ 5 và vận hành bảng điều khiển an toàn. Hãy suy luận từ cơ chế hỏng hóc thay vì học thuộc định nghĩa.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Các câu hỏi đi đúng thứ tự bài trong Chương 0. Hai phản xạ đắt giá nhất khi đi thực tập OJT và trả lời phỏng vấn là: (1) không bao giờ nhầm chống trùng bằng <code>jobId</code> ở phía Producer (bên gửi việc) với tính luỹ đẳng <code>idempotency</code> (chạy lại nhiều lần vẫn cho đúng một kết quả) ở phía Consumer (bên xử lý nền), và (2) không dùng chung Redis cache cấu hình <code>allkeys-lru</code> (tự đẩy khoá ít truy cập gần đây nhất khi đầy RAM) hay kết nối chặn <code>maxRetriesPerRequest: null</code> cho API Producer.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà nhanh 6 mục dưới đây. Mục nào thấy còn mơ hồ thì bấm lại đúng bài để nhìn sơ đồ trước khi bắt đầu tính giờ:</p>
<ul>
  <li>Tôi giải thích được vì sao lưu việc vào mảng RAM ngay trong Express sẽ mất sạch lịch hẹn khi khởi động lại, và nêu được ba nhóm việc nền kinh điển từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8 (Bắt đầu tại đây 1/2)</a>.</li>
  <li>Tôi chẩn đoán được lỗi proxy cắt ngang (như Cloudflare 524 sau khoảng 100–125 giây), rủi ro bắn rồi quên (fire-and-forget) khi bỏ <code>await</code>, và lý do timeout mạng khi gọi thanh toán không đồng nghĩa với thất bại từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-9-bat-dau-khi-khong-co">Bài 0.9 (Bắt đầu tại đây 2/2)</a>.</li>
  <li>Tôi vận dụng được ba trụ cột Producer–Queue–Consumer — tách thời gian, đệm tải (và biết khi nào tốc độ đến vượt tốc độ xả làm vỡ đệm), cùng đảm bảo giao hàng ít nhất một lần (at-least-once) từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Bài 0.1 (Mô hình)</a>.</li>
  <li>Tôi phân biệt được vì sao BullMQ cần một Redis riêng đặt <code>maxmemory-policy noeviction</code> và bật <code>--appendonly yes</code> thay vì dùng chung Redis cache chạy <code>allkeys-lru</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2 (Cài Redis và BullMQ)</a>.</li>
  <li>Tôi nhận ra các rào chắn kết nối của BullMQ 5: cấm <code>keyPrefix</code> của <code>ioredis</code> (dùng tuỳ chọn <code>prefix</code> của BullMQ), cấm dấu hai chấm trong tên hàng đợi, và tách kết nối fail-fast (báo lỗi nhanh) cho HTTP Producer khỏi kết nối <code>maxRetriesPerRequest: null</code> của Worker từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>.</li>
  <li>Tôi biết khoá bảng điều khiển hàng đợi sau lớp xác thực, sửa nguyên nhân gốc trước khi bấm Retry, và tắt êm (graceful shutdown) bằng cách chờ <code>worker.close()</code> xong trước khi đóng kết nối Redis của tiến trình đó (hoặc trước khi dừng máy chủ Redis nếu tắt toàn bộ cụm) từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-3-lab">Bài 0.3 (Lab &amp; Mốc dự án 0)</a>.</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — hai câu dễ mất điểm nhất trong bài kiểm tra này.</strong> Thứ nhất, rất nhiều bạn tưởng đặt <code>jobId</code> khi gọi <code>queue.add()</code> là email hay lệnh trừ tiền chắc chắn chỉ chạy đúng một lần. Không phải vậy: <code>jobId</code> chỉ chặn Producer đẩy thêm bản sao mới khi job cũ còn nằm trong Redis; nếu Worker đã gửi mail xong rồi hàm xử lý ném lỗi ở bước kế tiếp trước khi trả về (hoặc Worker sập / đứt kết nối Redis quá hạn khoá <code>lockDuration</code> trước khi gói báo xong ack tới Redis), chính job đó vẫn chạy lại lần 2 theo cơ chế giao ít nhất một lần trừ khi Consumer tự chốt bằng ràng buộc CSDL hoặc khoá idempotency. Thứ hai, dùng chung một kết nối <code>maxRetriesPerRequest: null</code> cho cả Express lẫn Worker sẽ khiến route HTTP treo lửng khi Redis chết thay vì báo lỗi nhanh 503.</p>
</div>

<h3>Ôn nhanh mạch Chương 0 trong một dòng chảy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 0.8</span><span class="lz-t">Tách việc chậm ra nền</span><span class="lz-d">Đưa email, xử lý ảnh và nhắc lịch ra khỏi HTTP request và mảng RAM dễ bay hơi của Express sang hàng đợi bền vững.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 0.9</span><span class="lz-t">Nhận diện 3 kiểu vỡ</span><span class="lz-d">Phân biệt proxy cắt 524, mất việc do bỏ await khi restart, và trừ tiền hai lần khi timeout che mất kết quả thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 0.1</span><span class="lz-t">Nắm chắc 3 trụ cột</span><span class="lz-d">Tách thời gian, đệm tải trong giới hạn tốc độ đến trung bình nhỏ hơn tốc độ xả, và ghép at-least-once với idempotency.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 0.2</span><span class="lz-t">Dựng Redis &amp; BullMQ 5 chuẩn</span><span class="lz-d">Tách Redis đặt noeviction + AOF, tách kết nối fail-fast của Producer khỏi Worker, và dùng prefix của BullMQ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 0.3</span><span class="lz-t">Vận hành &amp; tắt êm an toàn</span><span class="lz-d">Khoá bảng điều khiển sau xác thực, sửa lỗi gốc trước khi bấm Retry, và chờ worker.close() trước khi đóng kết nối Redis của tiến trình (hoặc dừng máy chủ Redis khi tắt cả cụm).</span></div>
</div>

<p>Khi đã đạt tối thiểu 7/8 và đọc kỹ giải thích ở những câu mình còn phân vân, bạn đã sẵn sàng bước sang Chương 1 với <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1 — Vòng đời một job</a> để soi từng trạng thái nội bộ của BullMQ bên trong Redis.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu nhanh cấu hình kết nối BullMQ 5, tuỳ chọn prefix, Queue, Worker, QueueEvents và khuyến nghị Redis cho production.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io)</span><span class="lc-sub">Đọc sâu về cơ chế lưu đĩa bền vững AOF/RDB và sự khác biệt giữa các chính sách đẩy khoá noeviction với allkeys-lru.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật kinh điển giải thích vì sao timeout mạng là trạng thái bất định và cách khoá idempotency ngăn trừ tiền trùng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In your SWP391 project (LabFlow), a teammate proposes storing 24-hour lab reminder emails in an in-memory array (const pendingReminders = []) inside Express and scanning it with setInterval every 5 seconds instead of running Redis + BullMQ. What is the most serious consequence once deployed on a VPS?|||Trong đồ án SWP391 (LabFlow), một thành viên đề xuất lưu các email nhắc lịch phòng lab 24 giờ trước giờ học vào mảng RAM (const pendingReminders = []) ngay trong Express rồi dùng setInterval quét mỗi 5 giây thay vì chạy Redis + BullMQ. Hậu quả nghiêm trọng nhất khi triển khai lên VPS là gì?",
            "options": [
              "Node.js cannot run setInterval concurrently with Express, so every HTTP route freezes completely until the entire reminder array is empty and every socket closes.|||Node.js không chạy được setInterval song song với Express, nên mọi route HTTP sẽ đứng cứng hoàn toàn cho đến khi mảng nhắc lịch trống sạch và mọi kết nối đóng lại.",
              "JavaScript arrays cap out at a few thousand items on a VPS, so Express crashes immediately with an out-of-memory error whenever ten students book rooms at once.|||Mảng JavaScript chỉ chứa tối đa vài nghìn phần tử trên VPS, nên Express sẽ lập tức sập vì tràn bộ nhớ mỗi khi có mười sinh viên đặt phòng lab cùng một lúc.",
              "Any deploy restart or out-of-memory kill wipes out all pending 24-hour reminders in RAM, and multiple Express instances cannot share or coordinate separate arrays.|||Mỗi lần khởi động lại lúc deploy hoặc bị giết do hết RAM sẽ xoá sạch lịch nhắc 24 giờ trong RAM, và nhiều bản sao Express không chia sẻ hay phối hợp mảng riêng được.",
              "SMTP servers reject emails triggered from setInterval because outgoing messages miss the built-in authentication header that BullMQ injects into every transport call.|||Máy chủ SMTP sẽ từ chối email gửi từ setInterval vì thư đi bị thiếu tiêu đề xác thực nội bộ mà thư viện BullMQ tự động chèn vào mọi lệnh gửi qua mạng."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: process RAM is volatile, so any deploy restart or OOM kill silently drops every scheduled reminder, and separate processes cannot share an in-memory array (Lesson 0.8). The most tempting wrong option is A: an asynchronous setInterval doing network I/O does not freeze Express routes on its own — the real fatal flaw is losing durable state on restart and lacking cross-process coordination.|||C đúng: RAM của tiến trình là bộ nhớ bay hơi nên mỗi lần restart lúc deploy hay chết do hết RAM sẽ làm bốc hơi sạch toàn bộ lịch nhắc chưa tới giờ, đồng thời nhiều bản sao Express không chia sẻ được mảng RAM (Bài 0.8). Phương án dễ nhầm nhất là A: setInterval gọi I/O bất đồng bộ không khoá cứng toàn bộ route HTTP — lỗ hổng chết người thật sự là mất sạch dữ liệu bền vững khi restart và không phối hợp được giữa nhiều tiến trình."
          },
          {
            "question": "An API route POST /api/reports/export behind Cloudflare generates a heavy PDF that takes ~130 seconds. A developer considers two shortcuts: (1) keep it synchronous inside the HTTP request, or (2) drop the await keyword before generateAndEmailPdf(reportId) and immediately return 200 OK. Why do both fail in production?|||Route POST /api/reports/export đặt sau Cloudflare tạo tệp PDF nặng mất khoảng ~130 giây. Một lập trình viên cân nhắc hai cách tắt: (1) giữ nguyên chạy đồng bộ trong HTTP request, hoặc (2) xoá từ khoá await trước generateAndEmailPdf(reportId) rồi trả ngay 200 OK. Vì sao cả hai cách đều hỏng trên production?",
            "options": [
              "Approach (1) hits Cloudflare's ~100–125s timeout (524) while the backend keeps burning CPU; approach (2) is fire-and-forget, losing work on restart with no retries or concurrency cap.|||Cách (1) bị Cloudflare cắt lỗi 524 (~100–125 giây) trong khi backend vẫn đốt CPU; cách (2) là bắn rồi quên, restart là mất việc, không thử lại và không giới hạn số việc đồng thời.",
              "Approach (1) forces PostgreSQL to roll back every open transaction at exactly 60 seconds; approach (2) triggers a JavaScript syntax error because Express routes mandate await on async calls.|||Cách (1) ép PostgreSQL tự động rollback mọi giao dịch đang mở ở đúng mốc 60 giây; cách (2) gây lỗi cú pháp JavaScript vì route Express bắt buộc phải có await trước mọi hàm async.",
              "Approach (1) fails only on mobile browsers while server-to-server calls succeed normally; approach (2) becomes completely production-safe once you chain .catch(console.error) onto the promise.|||Cách (1) chỉ hỏng trên trình duyệt điện thoại còn gọi API giữa các máy chủ vẫn chạy bình thường; cách (2) sẽ an toàn tuyệt đối ngay khi bạn nối thêm .catch(console.error) vào promise.",
              "Approach (1) blocks Express from serving any second user because Node.js is single-threaded; approach (2) automatically offloads the work to Redis but leaves out a deduplication key for retries.|||Cách (1) chặn Express phục vụ người dùng thứ hai vì Node.js đơn luồng; cách (2) tự động đẩy tác vụ sang Redis nhưng lại bỏ quên khoá chống trùng cho những lần chạy lại sau đó."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: reverse proxies like Cloudflare cut long requests around 100–125 seconds (HTTP 524) without cancelling backend work, whereas dropping await (fire-and-forget) loses jobs on restart, swallows failures without retries, and allows unbounded parallel PDF builds (Lesson 0.9). The most tempting wrong option is C: chaining .catch(console.error) only prevents unhandled rejection crashes; it does not survive restarts, schedule retries, or cap concurrency.|||A đúng: proxy như Cloudflare cắt request chạy quá ~100–125 giây (lỗi 524) mà không dừng việc đang chạy ở backend, còn xoá await (fire-and-forget) sẽ mất việc khi restart, không có cơ chế thử lại và không giới hạn số PDF dựng song song (Bài 0.9). Phương án hấp dẫn nhất là C: gắn .catch(console.error) chỉ chặn sập tiến trình vì unhandled rejection (lỗi promise bị từ chối không có nơi bắt), chứ không cứu được việc mất khi restart, không tự retry và không kiểm soát tải."
          },
          {
            "question": "When a student pays a 50,000 VND equipment deposit, your backend calls a payment gateway (PSP). After 10 seconds, the request times out with no HTTP response. Your code retries the exact same charge request twice without an idempotency key. What can happen, and what is the real fix?|||Khi sinh viên nộp cọc thiết bị 50.000đ, backend gọi cổng thanh toán (PSP). Sau 10 giây, kết nối đứt vì timeout mà chưa nhận được HTTP response. Mã nguồn tự động gọi lại y hệt yêu cầu trừ tiền đó thêm 2 lần không kèm khoá chống trùng. Chuyện gì có thể xảy ra và cách sửa đúng là gì?",
            "options": [
              "A timeout proves the PSP never received the first packet, so retrying up to three times with exponential backoff is always safe and charges the student only once.|||Timeout chứng tỏ cổng thanh toán chưa nhận được gói tin đầu tiên, nên thử lại tối đa ba lần kèm lùi dần (exponential backoff) là an toàn và chỉ trừ tiền một lần.",
              "Moving the payment call out of Express into a BullMQ Worker solves the problem by itself, because BullMQ guarantees strict exactly-once execution for every queued job.|||Chuyển lời gọi cổng thanh toán từ Express sang BullMQ Worker là tự giải quyết được, vì BullMQ bảo đảm cơ chế chạy đúng một lần (exactly-once) cho mọi job trong hàng đợi.",
              "Payment gateways automatically discard any second request with the same amount from the same user within one minute, so the backend needs no extra tracking key at all.|||Cổng thanh toán tự động huỷ mọi yêu cầu thứ hai có cùng số tiền từ cùng người dùng trong vòng một phút, nên backend không cần gửi thêm bất kỳ khoá theo dõi nào.",
              "The PSP may already have charged attempt 1 before the response dropped, causing duplicate charges; send a stable idempotency key so retries return the original result.|||Cổng thanh toán có thể đã trừ tiền lần 1 trước khi mất phản hồi, gây trừ trùng nhiều lần; phải gửi khoá idempotency cố định để mọi lần gọi lại chỉ trả về kết quả cũ."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: in networked systems, a timeout never means 'failed' — it means 'outcome unknown'. As Stripe documented in 2017 and Lesson 0.9 demonstrated, retries must carry a stable idempotency key so the PSP deduplicates repeated calls. The most tempting wrong option is B: BullMQ provides at-least-once delivery, not magical exactly-once delivery, so a Worker retry after a lost response will still double-charge without an idempotency key.|||D đúng: trong hệ thống mạng, timeout KHÔNG bao giờ đồng nghĩa với 'đã thất bại' — nó chỉ có nghĩa là 'chưa biết kết quả'. Như Stripe phân tích (2017) và Bài 0.9 chứng minh, mọi lần gọi lại phải kèm khoá idempotency cố định để cổng thanh toán nhận ra bản sao. Phương án hấp dẫn nhất là B: BullMQ chỉ giao ít nhất một lần (at-least-once), nên nếu Worker thử lại khi mất phản hồi thì vẫn trừ tiền lần 2 nếu thiếu idempotency key."
          },
          {
            "question": "During a registration spike, 120 email jobs arrive in 2 seconds, followed by 5 quiet minutes. You run one BullMQ Worker with concurrency: 4, and each email takes 500 ms (draining at 8 jobs/s). What happens during the spike, and when does load leveling stop working?|||Trong một đợt mở đăng ký cao điểm, có 120 job gửi email đổ vào trong 2 giây, sau đó hệ thống yên ắng 5 phút. Bạn chạy một BullMQ Worker đặt concurrency: 4 (tối đa 4 việc xử lý đồng thời), mỗi email tốn trung bình 500 ms (tốc độ xả 8 job/giây). Chuyện gì xảy ra trong đợt cao điểm đó, và khi nào thì cơ chế đệm tải hết tác dụng?",
            "options": [
              "BullMQ immediately rejects 112 incoming jobs with an overload error because the 60 jobs/s burst temporarily exceeds the Worker's 8 jobs/s maximum drain rate.|||BullMQ lập tức từ chối 112 job mới tới kèm lỗi quá tải vì tốc độ đỉnh 60 job/giây tạm thời vượt quá tốc độ xả tối đa 8 job/giây của Worker.",
              "The queue buffers ~104 overflow jobs and drains smoothly at 8 jobs/s over ~15s; load leveling breaks only if the long-term average inflow exceeds the drain rate.|||Hàng đợi giữ phần tràn (~104 job) rồi xả đều 8 job/giây trong ~15 giây; đệm tải chỉ vỡ khi tốc độ đến trung bình dài hạn vượt quá tốc độ xả tối đa.",
              "BullMQ automatically raises Worker concurrency from 4 up to 60 for those 2 peak seconds to send all 120 emails right away, then scales concurrency back to 4.|||BullMQ tự động nâng concurrency của Worker từ 4 lên 60 trong đúng 2 giây cao điểm để gửi sạch 120 email ngay lập tức, rồi tự hạ lại về 4.",
              "Load leveling handles any sustained traffic indefinitely as long as you give Redis enough RAM, regardless of whether long-term average arrivals stay above drain rate.|||Đệm tải gánh được mọi mức tải kéo dài vô hạn miễn là cấp đủ RAM cho Redis, không cần quan tâm tốc độ đến trung bình dài hạn có lớn hơn tốc độ xả hay không."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: during the 2-second burst the Worker finishes 2 × 8 = 16 jobs, so the queue absorbs ~104 buffered jobs and drains all 120 in 120 / 8 = 15 seconds while keeping SMTP under its concurrency cap (Lesson 0.1). The most tempting wrong option is D: adding RAM only postpones the crash; if long-term average arrival rate λ exceeds drain rate μ, backlog and wait latency grow without bound.|||B đúng: trong 2 giây cao điểm Worker xử lý được 2 × 8 = 16 job nên hàng đợi hấp thụ phần tràn khoảng ~104 job và xả sạch cả 120 job trong 120 / 8 = 15 giây mà không làm vỡ trần SMTP (Bài 0.1). Phương án hấp dẫn nhất là D: tăng RAM chỉ trì hoãn thời điểm sập; nếu tốc độ đến trung bình λ lớn hơn tốc độ xả μ kéo dài thì hàng đợi phình vô hạn và độ trễ chờ tăng mãi."
          },
          {
            "question": "A developer calls queue.add('send-ticket', payload, { jobId: 'reg-104', attempts: 3 }) and assumes each student can receive at most one exam ticket email. Later, right after SMTP finishes sending the email, the processor throws an error on the next step before returning (or the Worker crashes / loses its Redis connection past lockDuration before the completion ack reaches Redis), so BullMQ runs the job a second time. What happens if the Worker has no database guard?|||Một lập trình viên gọi queue.add('send-ticket', payload, { jobId: 'reg-104', attempts: 3 }) và tin rằng mỗi sinh viên chỉ nhận tối đa một email phiếu dự thi. Sau đó, ngay khi SMTP đã gửi xong email, hàm xử lý ném lỗi ở bước kế tiếp trước khi trả về (hoặc Worker sập / mất kết nối Redis quá hạn khoá lockDuration trước khi gói báo xong ack tới Redis), khiến BullMQ giao chạy lại job lần thứ hai. Chuyện gì xảy ra nếu Worker không có chốt kiểm trong CSDL?",
            "options": [
              "BullMQ detects that jobId 'reg-104' has already executed once before, automatically cancels attempt 2, and guarantees no second email ever leaves the Worker.|||BullMQ nhận ra jobId 'reg-104' đã từng chạy một lần trước đó, tự động huỷ lần thử thứ 2 và bảo đảm không có email thứ hai nào rời khỏi Worker.",
              "Redis rejects the duplicate job key during the retry handshake, causing the Worker to throw a permanent error and abort before touching the SMTP client again.|||Redis từ chối khoá job trùng khi bắt tay thử lại, khiến Worker ném lỗi vĩnh viễn và dừng hẳn trước khi kịp gọi lại máy chủ gửi thư SMTP.",
              "Attempt 2 sends a duplicate email because jobId only deduplicates Producer pushes in Redis; you still need consumer-side idempotency such as a UNIQUE DB guard.|||Lần thử 2 vẫn gửi email trùng vì jobId chỉ chặn Producer đẩy trùng khi job còn trong Redis; bạn vẫn phải làm idempotent ở Consumer như chốt UNIQUE trong CSDL.",
              "The job remains stuck in the active state permanently and never retries, because BullMQ disables automatic retries whenever a custom jobId string is passed in.|||Job bị kẹt vĩnh viễn ở trạng thái active và không bao giờ chạy lại, vì BullMQ mặc định tắt cơ chế retry tự động mỗi khi lập trình viên truyền jobId tuỳ biến."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: jobId is producer-side deduplication, not consumer-side idempotency. Under at-least-once delivery, throwing after an external side effect (triggering attempts: 3) or crashing / losing the Redis connection past lockDuration before the ack reaches Redis causes the SAME job to run again, so the Worker must guard the side effect with a durable check like a UNIQUE/PRIMARY KEY record or downstream idempotency key (Lessons 0.1 and 0.3). The most tempting wrong option is A: BullMQ has no way to know that SMTP already succeeded before the error or crash.|||C đúng: jobId chỉ chống trùng ở phía Producer, không phải tính luỹ đẳng (idempotency) ở phía Consumer. Dưới cơ chế giao ít nhất một lần (at-least-once), việc hàm xử lý ném lỗi sau khi đã gửi mail (kích hoạt attempts: 3) hoặc Worker sập / mất kết nối Redis quá hạn khoá lockDuration trước khi gói ack tới Redis đều khiến CHÍNH job đó chạy lại lần 2, nên Worker bắt buộc phải có chốt chặn bền vững như ràng buộc UNIQUE/PRIMARY KEY trong CSDL hoặc khoá idempotency phía đích (Bài 0.1 và 0.3). Phương án hấp dẫn nhất là A: BullMQ không thể biết SMTP đã gửi xong hay chưa trước khi xảy ra lỗi hay sự cố sập Worker."
          },
          {
            "question": "On a 6 GB RAM VPS, you consider pointing BullMQ at the existing web cache Redis container, which runs with maxmemory 256mb, maxmemory-policy allkeys-lru, and appendonly no. What happens when Redis hits 256 MB or restarts unexpectedly?|||Trên một VPS 6 GB RAM, bạn định cho BullMQ dùng chung container Redis cache đang có sẵn với cấu hình maxmemory 256mb, maxmemory-policy allkeys-lru và appendonly no. Chuyện gì xảy ra khi Redis chạm mốc 256 MB hoặc khởi động lại đột ngột?",
            "options": [
              "At 256 MB, allkeys-lru silently evicts BullMQ keys and corrupts queues, while restarting without AOF loses recent jobs; use a dedicated Redis with noeviction and AOF.|||Khi chạm 256 MB, allkeys-lru âm thầm xoá khoá BullMQ làm hỏng hàng đợi, còn restart khi tắt AOF làm mất job mới đẩy; phải tách Redis riêng đặt noeviction và bật AOF.",
              "Redis automatically exempts every key beginning with the bull: prefix from allkeys-lru, so only web cache entries are evicted while all BullMQ job data stays intact.|||Redis tự động miễn trừ mọi khoá bắt đầu bằng tiền tố bull: khỏi chính sách allkeys-lru, nên chỉ dữ liệu cache web bị đẩy ra còn toàn bộ dữ liệu job vẫn nguyên vẹn.",
              "BullMQ automatically switches Redis to noeviction as soon as the Worker connects and mirrors every waiting job onto local disk files managed by the Node.js process.|||BullMQ tự động đổi cấu hình Redis sang noeviction ngay khi Worker kết nối tới và đồng thời sao lưu mọi job đang chờ ra tệp đĩa cục bộ do tiến trình Node.js quản lý.",
              "allkeys-lru evicts only expired completed jobs and never touches waiting or delayed jobs, so sharing the existing cache container remains safe under memory pressure.|||allkeys-lru chỉ đẩy ra các job completed đã hết hạn và không bao giờ đụng tới job waiting hay delayed, nên dùng chung container cache vẫn an toàn khi thiếu bộ nhớ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Redis does not distinguish cache keys from queue keys — under allkeys-lru, quiet keys such as delayed jobs or queue metadata get silently evicted, and without AOF (--appendonly yes) recent jobs vanish on a crash (Lesson 0.2). BullMQ only logs a warning; it never reconfigures Redis for you. The most tempting wrong option is D: LRU tracks recency of key access, not BullMQ job status, so a waiting or delayed job can be evicted first.|||A đúng: Redis không phân biệt khoá cache với khoá hàng đợi — dưới allkeys-lru, các khoá ít được chạm như job hẹn giờ (delayed) hay metadata (siêu dữ liệu) hàng đợi sẽ bị xoá âm thầm, còn khi tắt AOF (--appendonly yes) thì sập bất ngờ sẽ mất job mới đẩy (Bài 0.2). BullMQ chỉ in cảnh báo chứ không tự đổi cấu hình Redis. Phương án hấp dẫn nhất là D: LRU (ít dùng gần đây nhất) chỉ nhìn thời gian truy cập gần nhất chứ không hiểu trạng thái waiting hay delayed của BullMQ."
          },
          {
            "question": "Review this BullMQ 5 setup used by both an Express API and a Worker: const shared = new Redis({ host: '127.0.0.1', port: 6380, maxRetriesPerRequest: null, keyPrefix: 'labflow:' }); followed by new Queue('notify', { connection: shared }) and new Worker('notify', fn, { connection: shared }). What are the two critical bugs here?|||Hãy rà soát đoạn cấu hình BullMQ 5 dùng chung cho cả Express API lẫn Worker sau: const shared = new Redis({ host: '127.0.0.1', port: 6380, maxRetriesPerRequest: null, keyPrefix: 'labflow:' }); rồi truyền vào cả new Queue('notify', { connection: shared }) và new Worker('notify', fn, { connection: shared }). Hai lỗi nghiêm trọng ẩn trong đoạn mã này là gì?",
            "options": [
              "Port 6380 is rejected because BullMQ only connects to default Redis port 6379, and an ioredis instance refuses to start unless a non-empty password field is provided.|||Cổng 6380 bị từ chối vì BullMQ chỉ kết nối tới cổng Redis mặc định 6379, và đối tượng ioredis sẽ không chịu khởi động nếu chưa truyền kèm một trường mật khẩu khác rỗng.",
              "The queue name 'notify' is too short and collides with Redis pub/sub channels, and Worker connections must set maxRetriesPerRequest: 1 so they terminate on outages.|||Tên hàng đợi 'notify' quá ngắn nên đụng độ với kênh pub/sub của Redis, còn kết nối của Worker phải đặt maxRetriesPerRequest: 1 để tự dừng hẳn mỗi khi Redis mất mạng.",
              "Queue and Worker cannot import the same ioredis version in one repository, and environment isolation requires putting a colon inside the queue name like 'labflow:notify'.|||Queue và Worker không được dùng cùng phiên bản ioredis trong một dự án, và muốn tách môi trường phải ghép dấu hai chấm ngay trong tên hàng đợi dạng 'labflow:notify'.",
              "BullMQ 5 forbids ioredis keyPrefix (use BullMQ's prefix option instead), and maxRetriesPerRequest: null on an HTTP Producer Queue hangs API requests when Redis is down.|||BullMQ 5 cấm keyPrefix của ioredis (phải dùng tuỳ chọn prefix của BullMQ), và đặt maxRetriesPerRequest: null cho Queue trong HTTP Producer làm treo request khi Redis chết."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: verified directly against BullMQ 5.81.6 in Lessons 0.2 and 0.3, BullMQ rejects ioredis keyPrefix (use { prefix: 'labflow' } on Queue/Worker/QueueEvents), and only blocking connections (Worker, QueueEvents) require maxRetriesPerRequest: null — HTTP Producers should use a separate fail-fast connection (such as maxRetriesPerRequest: 1 or 2) so routes return 503 promptly during a Redis outage. The most tempting wrong option is C: BullMQ explicitly forbids colons in queue names ('Queue name cannot contain :').|||D đúng: đã kiểm chứng trực tiếp trên BullMQ 5.81.6 ở Bài 0.2 và 0.3, BullMQ cấm keyPrefix của ioredis (phải dùng { prefix: 'labflow' } của BullMQ), và chỉ kết nối chặn (Worker, QueueEvents) mới bắt buộc maxRetriesPerRequest: null — còn HTTP Producer cần kết nối riêng fail-fast (như maxRetriesPerRequest: 1 hoặc 2) để trả 503 ngay khi Redis chết. Phương án hấp dẫn nhất là C: BullMQ cấm hẳn dấu ':' trong tên hàng đợi ('Queue name cannot contain :')."
          },
          {
            "question": "On your /admin/queues dashboard, 40 email jobs have landed in failed with the error 'Template booking-confirmed missing', and you are about to deploy a fix to the Worker container. Which operational sequence is correct?|||Trên bảng điều khiển /admin/queues, có 40 job gửi email rơi vào trạng thái failed với lỗi 'Template booking-confirmed missing', và bạn sắp deploy bản vá cho container Worker. Trình tự vận hành nào sau đây là ĐÚNG?",
            "options": [
              "Keep /admin/queues open for quick team access, click 'Retry All' right away before deploying the template fix, and stop Redis before shutting down the Worker container.|||Mở công khai /admin/queues để cả nhóm xem nhanh, bấm 'Retry All' ngay trước khi deploy bản vá template, rồi dừng container Redis trước khi tắt container Worker.",
              "Protect /admin/queues with auth, keep Redis running, send SIGTERM so the old Worker awaits worker.close() before closing its Redis connection, verify the fix, then retry.|||Khoá /admin/queues bằng xác thực, giữ máy chủ Redis chạy, gửi SIGTERM để Worker cũ await worker.close() trước khi đóng kết nối Redis của nó, xác nhận đã sửa rồi mới retry.",
              "Leave the old Worker container running, clear all failed keys with FLUSHDB in Redis so the dashboard looks clean again, and ask users to submit their bookings a second time.|||Giữ container Worker cũ chạy tiếp, chạy FLUSHDB (lệnh xoá sạch khoá trong DB Redis hiện tại) để bảng điều khiển xanh trở lại, rồi nhờ người dùng tự đặt lịch lại từ đầu.",
              "Call queue.close() and stop the Redis server first, then call worker.close() afterwards so the active Worker process cannot pull any new jobs while shutting down.|||Gọi queue.close() và dừng máy chủ Redis trước, sau đó mới gọi worker.close() để tiến trình Worker đang chạy không thể rút thêm job mới nào trong lúc đang tắt."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: dashboards expose job.data and destructive actions so they must require authentication; retrying before fixing the root cause only fails all 40 jobs a second time; and during a Worker deploy, the Redis server stays running for the API Producer and the 40 failed jobs while the old Worker handles SIGTERM by awaiting worker.close() so in-flight jobs finish and send their ack before closing that process's Redis connection (only stop the Redis server after worker.close() when shutting down the whole stack; Lessons 0.2 and 0.3). The most tempting wrong option is D: stopping the Redis server before worker.close() cuts off the active Worker from acknowledging finished jobs, risking lost acks and duplicate execution on restart.|||B đúng: bảng điều khiển lộ toàn bộ job.data và có nút retry/xoá nên bắt buộc phải xác thực; bấm retry trước khi sửa lỗi gốc chỉ làm cả 40 job chết tiếp lần 2; và khi deploy bản vá cho container Worker, máy chủ Redis phải giữ nguyên chạy xuyên suốt cho API Producer cùng 40 job failed, trong khi Worker cũ nhận SIGTERM sẽ await worker.close() để các job đang chạy hoàn tất và gửi ack xong rồi mới đóng kết nối Redis của tiến trình đó (chỉ dừng máy chủ Redis sau worker.close() khi tắt toàn bộ cụm; Bài 0.2 và 0.3). Phương án hấp dẫn nhất là D: dừng máy chủ Redis trước worker.close() khiến Worker đang chạy không báo xong (ack) được cho job đang xử lý dở, dễ gây mất ack và chạy trùng khi bật lại."
          }
        ]
      },
    },
  ],
};
