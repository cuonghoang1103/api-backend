/**
 * redis — 🧪 Lab 8 — LabFlow messaging: Pub/Sub, Streams, consumer groups & DLQ / 🧪 Lab 8 — Nhắn tin LabFlow: Pub/Sub, Stream, nhóm tiêu thụ và thư chết
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-8.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-8/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 8 — LabFlow messaging: Pub/Sub, Streams, consumer groups & DLQ|||🧪 Lab 8 — Nhắn tin LabFlow: Pub/Sub, Stream, nhóm tiêu thụ và thư chết",
  slug: "rd-lab-8",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán nhắn tin và hàng đợi Chương 8 trên Redis thật và ioredis cho LabFlow: chứng minh 3 giới hạn của Pub/Sub và dùng đúng với duplicate() cùng SPUBLISH, chặn rò RAM Stream bằng MAXLEN ~/MINID thay cho bia mộ XDEL, dựng nhóm tiêu thụ 2 tầng có vét '0' lúc khởi động và khoá chống trùng lặp-lại-vô-hại, viết tiến trình quét XAUTOCLAIM kèm nhịp tim JUSTID và DLQ nguyên tử, đo benchmark 4 cơ chế cùng phép tính RAM và kiểm toán độ bền, rồi kiểm toán 4 lỗi ẩn trong một PR sự cố lúc 2 giờ sáng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lab 8 · Pub/Sub, Streams, Consumer Groups, XAUTOCLAIM &amp; Dead-Letter Queues</span>
<h2>Stop losing LabFlow messages: Pub/Sub, Streams, consumer groups, XAUTOCLAIM, and dead-letter queues</h2>
<p class="lead">Two weeks before LabFlow opens campus-wide lab booking and automated email receipts for 600 FPTU students, staging tests reveal five painful messaging failures: a teammate wired email jobs onto Redis Pub/Sub — dropping every job during a 4-second deploy, running every receipt three times across three workers, and crashing unrelated <code>GET</code> calls with subscriber-mode errors; an unbounded Stream leaks RAM even after deleting thousands of items with <code>XDEL</code>; a consumer group swallows failed jobs inside <code>finally</code> and double-charges student credits after a crash; a sweeper with an overly aggressive <code>min-idle-time</code> steals active work from healthy workers while poison messages loop forever; and the queue runs on a cache-configured Redis with <code>allkeys-lru</code> and <code>appendonly no</code>. In this lab you reproduce every incident on real Redis and ship the production fixes.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-6">Lab 6</a>, and <a href="/courses/redis/learn?lessonSlug=rd-lab-7">Lab 7</a>, your team operates <strong>LabFlow</strong> (the SWP391 campus lab booking, IoT lending, and automated notification platform) on Node.js + Express + PostgreSQL + Redis. Because slow tasks like sending receipt emails, generating PDF reports, and calling AI graders cannot sit inside an HTTP request (Cloudflare cuts requests past ~100–125 seconds with error 524), the team offloaded them to Redis. QA filed six blocking tickets:</p>
<ul>
  <li><strong>Vanishing jobs &amp; duplicated emails on Pub/Sub:</strong> Booking jobs pushed with <code>PUBLISH</code> disappear whenever workers restart (returning <code>0</code>), run three times when three workers listen, and break unrelated <code>GET</code> queries because <code>subscribe()</code> ran on the shared main client (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Lesson 8.1</a>).</li>
  <li><strong>Unbounded event log &amp; XDEL memory ghost:</strong> The booking audit stream grows without a cap; a cron job tried cleaning it with scattered <code>XDEL</code> calls, dropping <code>XLEN</code> while <code>MEMORY USAGE</code> did not budge by a single byte (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Lesson 8.2</a>).</li>
  <li><strong>Swallowed failures &amp; double credit deduction:</strong> A consumer-group worker calls <code>XACK</code> inside <code>finally</code> (silently losing failed jobs), jumps straight to <code>&gt;</code> on restart instead of draining its pending list (<code>0</code>), and deducts credits twice when a worker dies right before <code>XACK</code> (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Lesson 8.3</a>).</li>
  <li><strong>Dead workers, stolen active jobs &amp; poison loops:</strong> Crashed workers leave entries stuck in the PEL forever; a naive sweeper set <code>min-idle-time</code> shorter than a healthy slow handler (causing concurrent double execution), used <code>XCLAIM ... JUSTID</code> incorrectly so poison counters never advanced, and had no dead-letter queue (<a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Lesson 8.4</a>).</li>
  <li><strong>Wrong transport &amp; unsafe cache-mode Redis:</strong> The team argues over Pub/Sub vs List vs Stream vs BullMQ vs Kafka without measuring bytes per entry or checking <code>appendonly</code> and <code>maxmemory-policy</code> before trusting Redis with non-droppable work (<a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Lesson 8.5</a>).</li>
  <li><strong>2 AM mystery PR audit:</strong> A rushed staging PR bundles four silent Chapter 8 bugs that pass happy-path smoke tests. You must diagnose each against live Redis and turn <code>0/4 passed</code> into <code>4/4 passed</code>.</li>
</ul>
<p><strong>Estimated time:</strong> 85–115 minutes. This lab drills all five lessons of Chapter 8: <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">8.1 Pub/Sub</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">8.2 Streams</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">8.3 Consumer groups</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">8.4 XCLAIM, XAUTOCLAIM &amp; dead-letter queues</a>, and <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">8.5 Choosing the right messaging tool</a> (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-5-pubsub-streams">Node.js 12.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 BullMQ</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 retries &amp; idempotency</a>; persistence and eviction policies are covered in depth in <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Lesson 9.2</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Lesson 9.4</a>).</p>

<div class="callout ok"><p><strong>Everyday analogy — hallway loudspeaker vs shift logbook vs counter ticket board.</strong> <strong>Pub/Sub</strong> is a campus hallway loudspeaker: everyone standing there right now hears the announcement; walk in one second late and it is gone forever — nobody replays it. A <strong>Stream</strong> is a numbered shift logbook stamped with the clock: new entries are appended at the end, multiple departments (groups) read the same book at their own page, and a clerk returning from a break picks up right where they left off. A <strong>Consumer Group + PEL</strong> is a service counter ticket board: each ticket goes to exactly one clerk in the group and stays pinned as "in progress" until the clerk finishes and removes the pin (<code>XACK</code>). And <strong><code>XAUTOCLAIM</code> + <code>min-idle-time</code> + Dead-Letter Queue</strong> is the shift manager checking overdue pins: if a clerk collapsed, hand their pin to someone else — never too early (or two clerks serve the same customer) — and if a defective ticket breaks three times in a row, move it into the "human review" tray (DLQ) so it stops jamming the line.</p></div>

<div class="note-ct"><p><strong>Real production parallels on cuongthai.com:</strong> Every pattern in this lab maps directly to real operations on cuongthai.com. First, <strong>Cloudflare terminates requests past ~100–125 seconds</strong> (HTTP 524), which is why long AI or reporting work must move off the request thread into a background queue instead of blocking Express. Second, on <strong>10/10/2026</strong>, an automated dev run sent real report emails outside the sandbox — reminding us why email/notification workers must be strictly idempotent and must never run on fan-out Pub/Sub where three workers send three duplicate emails. Third, <strong>CT Work</strong> assigns tasks to AI agents using a timed <em>lease</em> with heartbeats and a 60-second sweeper that marks expired leases <code>Blocked</code> — the exact same architecture as PEL + <code>XCLAIM ... JUSTID</code> heartbeats + the <code>XAUTOCLAIM</code> sweeper you build in Task 4.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Pub/Sub (8.1)</span><span class="lz-v">At-most-once hints only: isolate subscribers via <code>redis.duplicate()</code>, inspect via <code>PUBSUB</code>, invalidate L1 caches with TTL fallback, and use <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> (7.0+) for Cluster readiness.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Stream Log (8.2)</span><span class="lz-v">Append-only <code>ms-seq</code> journal: replay from saved ID, block on dedicated socket with <code>XREAD BLOCK</code>, cap memory on write via <code>MAXLEN ~</code> / <code>MINID</code> (never rely on scattered <code>XDEL</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Consumer Group (8.3)</span><span class="lz-v">Compete inside a group, fan-out across groups: <code>MKSTREAM</code> + ignore <code>BUSYGROUP</code>, drain <code>0</code> on startup before <code>&gt;</code>, never <code>XACK</code> in <code>finally</code>, and guard handlers with <code>SET done:&lt;id&gt; 1 NX EX</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Recovery &amp; DLQ (8.4)</span><span class="lz-v"><code>XAUTOCLAIM</code> sweeper loop, <code>XCLAIM ... JUSTID</code> heartbeats for long jobs, atomic <code>MULTI(XADD dead + XACK)</code> after <code>MAX_DELIVERIES</code>, orphan PEL cleanup (7.0+), and <code>XGROUP DELCONSUMER</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Selection &amp; Safety (8.5)</span><span class="lz-v">Benchmark Pub/Sub vs List vs Stream (pipelined), run <code>MEMORY USAGE / XLEN</code> capacity math, apply the 3 decision questions (including BullMQ/Kafka/RabbitMQ), and audit <code>appendonly</code> + <code>maxmemory-policy</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can say:</p>
<ul>
  <li>I can prove all three Pub/Sub failure modes (lost messages when <code>PUBLISH</code> returns <code>0</code>, 3x job duplication across 3 workers, and RESP2 subscriber-mode crash), fix them with <code>redis.duplicate()</code>, inspect live channels with <code>PUBSUB</code>, and use sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>.</li>
  <li>I can build a replayable Stream event log with <code>XREAD BLOCK</code> on a separate connection, query by timestamp via the <code>ms</code> prefix, prove why scattered <code>XDEL</code> leaves <code>MEMORY USAGE</code> unchanged, and reclaim real RAM using <code>XADD MAXLEN ~</code>, incremental <code>XTRIM ... LIMIT</code>, and <code>MINID</code>.</li>
  <li>I can operate independent consumer groups (compete inside a group, fan-out across groups), write a crash-safe worker loop (<code>drain('0')</code> before <code>&gt;</code>, no <code>XACK</code> in <code>finally</code>), make handlers idempotent using the stream entry ID, and read <code>XINFO GROUPS</code> (<code>lag</code>, <code>pending</code>, <code>entries-read</code>).</li>
  <li>I can rescue crashed workers with an <code>XAUTOCLAIM</code> sweeper, prevent active-job theft using safe <code>min-idle-time</code> plus <code>XCLAIM ... JUSTID</code> heartbeats, route poison messages atomically to a dead-letter stream with <code>MULTI</code>, clean ghost consumers, and replay repaired DLQ items.</li>
  <li>I can benchmark messaging transports, compute exact RAM requirements via Lua <code>MEMORY USAGE / XLEN</code>, classify real requirements across Pub/Sub, List, Stream, BullMQ, RabbitMQ, and Kafka, audit <code>appendonly</code>/<code>maxmemory-policy</code>, and pass a 2 AM PR incident audit.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All six incident scripts reproduce their failures verbatim; all six solution scripts exit with code <code>0</code> against local Redis 7.4+; Task 1 proves <code>GET</code> works on <code>mainClient</code>, invalidates both L1 caches (<code>app1=false, app2=false</code>), and delivers sharded <code>SPUBLISH</code>; Task 2 proves scattered <code>XDEL</code> frees <code>delta=0 bytes</code> while <code>XTRIM MAXLEN ~ 5000 LIMIT 5000</code> frees real radix nodes and RAM; Task 3 shows <code>Overlap: 0</code> inside <code>fulfillment</code>, full 6-item delivery in <code>audit</code>, and <code>credits=25</code> with zero double-charging after crash-before-ACK recovery; Task 4 shows <code>Mid-run sweep claimed=0</code> under <code>JUSTID</code> heartbeats, <code>orphanCleaned=1</code>, <code>deadLettered=1</code> at <code>_deliveries=4</code>, clean DLQ replay, and final <code>pending=0, lag=0, DLQ XLEN=0</code>; Task 5 proves <code>Stream LOST=0</code> vs Pub/Sub/List loss, <code>Pipelined XADD faster: true</code>, capacity calculation, 6/6 transport classifications, and durability audit; and Task 6 turns <code>0/4 passed</code> into <code>4/4 passed</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (all scripts are plain ESM <code>.mjs</code>; if you prefer TypeScript <code>.ts</code>, Node 22.18+ and 23.6+ strip types by default while older Node 22 builds require <code>--experimental-strip-types</code>), Docker, and Redis 7.4+ (or 8.x). Every command in this lab works on Redis 7.4+ (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, <code>XINFO GROUPS lag</code>, and the 3-element <code>XAUTOCLAIM</code> deleted-IDs array arrived in Redis 7.0; <code>XTRIM MINID</code> and <code>XPENDING IDLE</code> arrived in Redis 6.2). All <code>.out</code> blocks below were captured verbatim on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1) — <strong>exact byte counts from <code>MEMORY USAGE</code> and millisecond benchmark timings will vary slightly between Redis 7.4/8.2 and hardware</strong>, so every "Done when" check uses only stable invariants.</p>
<div class="callout warn"><p><strong>Warning — every script calls <code>FLUSHDB</code> at startup:</strong> Every incident, starter, and solution script clears the connected database so runs are reproducible. <strong>Never point <code>REDIS_PORT</code> at a shared Redis server</strong> holding real data — start the dedicated <code>lab8-redis</code> container below.</p></div>
<pre><code class="language-bash"># 1. Start a DEDICATED Redis 7.4+ container for Lab 8 on default port 6379 (bound strictly to 127.0.0.1)
docker run -d --name lab8-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Verify connectivity (default port 6379 needs no -p flag)
redis-cli PING
# Or, if redis-cli is not installed locally:
docker exec -it lab8-redis redis-cli PING

# (If port 6379 is already busy on your machine, map 6391 instead:
#  docker run -d --name lab8-redis -p 127.0.0.1:6391:6379 redis:7.4-alpine
#  export REDIS_PORT=6391   # and pass -p 6391 to redis-cli)

# 2. Create the lab workspace and install ioredis
mkdir -p lab-redis-ch8 &amp;&amp; cd lab-redis-ch8
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports and CLI inspection:</em> All scripts connect to <code>127.0.0.1:6379</code> by default (override via <code>REDIS_PORT</code>), so drop <code>-p</code> when typing <code>redis-cli</code> on your machine. You can inspect Pub/Sub, Streams, consumer groups, and durability settings directly from the terminal at any point:</p>
<pre><code class="language-bash"># Quick redis-cli inspection commands for Chapter 8 (drop -p on default port 6379)
redis-cli PUBSUB CHANNELS
redis-cli CONFIG GET client-output-buffer-limit
redis-cli XINFO STREAM labflow:bookings
redis-cli XINFO GROUPS labflow:bookings
redis-cli XINFO CONSUMERS labflow:bookings fulfillment
redis-cli XPENDING labflow:bookings fulfillment - + 10
redis-cli CONFIG GET appendonly
redis-cli CONFIG GET maxmemory-policy</code></pre>
<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch8/
├── package.json                       ("type": "module", dependency: "ioredis")
├── 01-pubsub-buggy.mjs                (Task 1 incident — PUBLISH=0 loss, 3x job dup, subscriber-mode crash)
├── 01-pubsub-fixed.mjs                (Task 1 starter skeleton — duplicate(), PUBSUB, L1 cache, SPUBLISH)
├── 02-stream-buggy.mjs                (Task 2 incident — unbounded stream, scattered XDEL delta=0 bytes, stale ID)
├── 02-stream-fixed.mjs                (Task 2 starter skeleton — MAXLEN ~, XREAD BLOCK, replay, XTRIM LIMIT/MINID)
├── 03-group-buggy.mjs                 (Task 3 incident — missing MKSTREAM, finally XACK, skip '0', double charge)
├── 03-group-fixed.mjs                 (Task 3 starter skeleton — 2 groups, worker loop, idempotent SET NX EX, XINFO)
├── 04-xclaim-buggy.mjs                (Task 4 incident — dead worker PEL, short min-idle double run, JUSTID trap)
├── 04-xclaim-fixed.mjs                (Task 4 starter skeleton — JUSTID heartbeat, XAUTOCLAIM, MULTI DLQ, replay)
├── 05-choose-bench-buggy.mjs          (Task 5 incident — crash loss Pub/Sub vs List vs Stream &amp; cache-mode risk)
├── 05-choose-bench-fixed.mjs          (Task 5 starter skeleton — 4-mode bench, Lua capacity math, 3 questions, audit)
└── 06-incident-pr-audit.mjs           (Task 6 2 AM PR audit — diagnose &amp; fix 4 silent Chapter 8 bugs)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch8/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-8 starter kit (11 starter files)
# Run this inside the lab-redis-ch8/ folder you created above

cat &gt; 01-pubsub-buggy.mjs &lt;&lt;'EOF'
// Task 1 Incident: 01-pubsub-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng Redis Pub/Sub sai cách (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const w1 = new Redis({ host: '127.0.0.1', port: PORT });
  const w2 = new Redis({ host: '127.0.0.1', port: PORT });
  const w3 = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Nhiều-nhất-một-lần (at-most-once): PUBLISH khi chưa có ai nghe trả 0 và mất vĩnh viễn
    console.log('=== 1. At-most-once: PUBLISH before subscriber connects ===');
    const r0a = await redis.publish('labflow:jobs:email', 'booking:1001');
    const r0b = await redis.publish('labflow:jobs:email', 'booking:1002');
    console.log('PUBLISH while offline -&gt; receivers:', r0a, r0b, '(both VANISHED forever)');

    const lateReceived = [];
    w1.on('message', (_ch, msg) =&gt; lateReceived.push(msg));
    await w1.subscribe('labflow:jobs:email');
    const r1 = await redis.publish('labflow:jobs:email', 'booking:1003');
    await sleep(60);
    console.log('PUBLISH after w1 joined -&gt; receivers:', r1);
    console.log('w1 received only:', JSON.stringify(lateReceived), '(missed 1001 &amp; 1002)');

    // 2. Bẫy dùng Pub/Sub làm hàng đợi việc: 3 worker nhận CÙNG 1 việc (chạy 3 lần!)
    console.log('&#92;n=== 2. Pub/Sub as a job queue: 3 workers duplicate the same job ===');
    const executedBy = [];
    w2.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w2:&#36;{msg}&#96;));
    w3.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w3:&#36;{msg}&#96;));
    await w2.subscribe('labflow:jobs:email');
    await w3.subscribe('labflow:jobs:email');
    // w1 đã nghe từ trước -&gt; tổng 3 worker cùng nghe
    const pubCount = await redis.publish('labflow:jobs:email', 'job:send-invoice-55');
    await sleep(60);
    console.log('PUBLISH job:send-invoice-55 -&gt; receivers:', pubCount);
    console.log('Total executions (w1 + w2 + w3):', 1 + executedBy.length, '-&gt; duplicated on:', ['w1:job:send-invoice-55', ...executedBy].sort().join(', '));

    // 3. Chế độ đăng ký trên kết nối chính (RESP2): gọi GET bị ném lỗi
    console.log('&#92;n=== 3. Subscriber mode breaks normal commands on the same connection ===');
    await redis.set('labflow:room:A101', 'available');
    console.log('DBSIZE before subscribe (channels are NOT keys):', await redis.dbsize());
    await redis.subscribe('labflow:alerts');
    try {
      await redis.get('labflow:room:A101');
    } catch (err) {
      console.log('GET on subscribed connection threw:', err.message);
    }

    // 4. Kiểm tra giới hạn bộ đệm đầu ra cho pubsub (bảo vệ RAM khi bên nhận chậm)
    console.log('&#92;n=== 4. Slow subscriber protection (client-output-buffer-limit) ===');
    const inspector = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const cfg = await inspector.config('GET', 'client-output-buffer-limit');
      console.log('client-output-buffer-limit:', cfg[1]);
    } finally {
      await inspector.quit();
    }
  } finally {
    w1.disconnect();
    w2.disconnect();
    w3.disconnect();
    redis.disconnect();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-pubsub-fixed.mjs &lt;&lt;'EOF'
// Task 1 Starter: 01-pubsub-fixed.mjs
// Sửa đúng kiến trúc Pub/Sub cho LabFlow: tách kết nối, soi kênh, vô hiệu cache L1, và SPUBLISH (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const mainClient = new Redis({ host: '127.0.0.1', port: PORT });
  // TODO 1: Tạo 2 kết nối đăng ký riêng bằng mainClient.duplicate() (app1Sub, app2Sub)
  //         và 1 kết nối đăng ký theo mẫu / shard (shardSub) để mainClient không bao giờ rơi vào subscriber mode.
  const app1Sub = null;
  const app2Sub = null;
  const shardSub = null;

  try {
    await mainClient.flushdb();
    await mainClient.set('labflow:room:A101', 'open', 'EX', 60);

    // Giả lập bộ đệm cục bộ L1 trên 2 máy ứng dụng Express (có TTL 60s đỡ lưng nếu lỡ tin)
    const app1Cache = new Map([['room:A101', 'open']]);
    const app2Cache = new Map([['room:A101', 'open']]);
    const patternEvents = [];
    const shardEvents = [];

    // TODO 2: Đăng ký 'labflow:cache:invalidate' trên cả app1Sub và app2Sub:
    //         khi nhận được tên khoá (vd 'room:A101'), xoá nó khỏi app1Cache / app2Cache.
    //         Đồng thời cho app1Sub gọi psubscribe('labflow:room:*') để nhận thông báo phòng theo mẫu glob.

    // TODO 3: Dùng mainClient (vẫn chạy lệnh thường bình thường!) để:
    //         - Đọc lại 'labflow:room:A101' (chứng minh kết nối chính không bị khoá)
    //         - Gọi PUBSUB CHANNELS 'labflow:*', PUBSUB NUMSUB cho cả 'labflow:cache:invalidate' và 'labflow:empty' (để thấy 0), và PUBSUB NUMPAT
    //         - PUBLISH 'labflow:cache:invalidate' 'room:A101', PUBLISH 'labflow:room:A101' 'maintenance', và PUBLISH cả 'labflow:empty' 'ping' (để thấy empty=0)

    // TODO 4: Dùng Pub/Sub chia mảnh (Redis 7.0+):
    //         - shardSub.ssubscribe('labflow:shard:room1') và lắng nghe sự kiện 'smessage'
    //         - mainClient.spublish('labflow:shard:room1', 'sensor:temp=26.4')
    //         - Soi bằng mainClient.call('PUBSUB', 'SHARDCHANNELS') và mainClient.call('PUBSUB', 'SHARDNUMSUB', 'labflow:shard:room1')

    await sleep(80);
    console.log('TODO not implemented yet:', { app1Sub: !!app1Sub, app2Sub: !!app2Sub, shardSub: !!shardSub, app1Cache: app1Cache.size, app2Cache: app2Cache.size, patternEvents, shardEvents });
  } finally {
    app1Sub?.disconnect();
    app2Sub?.disconnect();
    shardSub?.disconnect();
    await mainClient.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-stream-buggy.mjs &lt;&lt;'EOF'
// Task 2 Incident: 02-stream-buggy.mjs
// Tái hiện bẫy stream không trần, bia mộ XDEL không trả RAM, và mã tường minh sai thứ tự (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseXInfo(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Ghi 25.000 mục KHÔNG đặt MAXLEN -&gt; stream phình tự do
    console.log('=== 1. Unbounded stream + scattered XDEL tombstones ===');
    const TOTAL = 25_000;
    const BATCH = 1000;
    for (let start = 0; start &lt; TOTAL; start += BATCH) {
      const pipe = redis.pipeline();
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.xadd('labflow:events:leaky', '*', 'seq', String(i), 'room', &#96;R&#36;{i % 20}&#96;, 'payload', &#96;check-in:&#36;{i}&#96;);
      }
      await pipe.exec();
    }

    const lenBefore = await redis.xlen('labflow:events:leaky');
    const memBefore = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoBefore = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('Before XDEL -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes', lenBefore, infoBefore['radix-tree-nodes'], memBefore);

    // 2. Xoá rải rác 2.000 mục (cách đều nhau) bằng XDEL -&gt; XLEN giảm nhưng RAM KHÔNG về!
    const all = await redis.xrange('labflow:events:leaky', '-', '+');
    const scatteredIds = [];
    for (let i = 0; i &lt; all.length &amp;&amp; scatteredIds.length &lt; 2000; i += 12) {
      scatteredIds.push(all[i][0]);
    }
    const delCount = await redis.xdel('labflow:events:leaky', ...scatteredIds);

    const lenAfter = await redis.xlen('labflow:events:leaky');
    const memAfter = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoAfter = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('XDEL scattered deleted:', delCount);
    console.log('After XDEL  -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes (delta=%d bytes)',
      lenAfter, infoAfter['radix-tree-nodes'], memAfter, memAfter - memBefore);

    // 3. Thử ghi mã tường minh không tăng nghiêm ngặt -&gt; Redis từ chối
    console.log('&#92;n=== 2. Explicit non-monotonic ID rejected ===');
    try {
      await redis.xadd('labflow:events:leaky', '1-0', 'seq', 'bad');
    } catch (err) {
      console.log('XADD with stale ID threw:', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-stream-fixed.mjs &lt;&lt;'EOF'
// Task 2 Starter: 02-stream-fixed.mjs
// Dựng cuốn nhật ký sự kiện LabFlow bằng Stream: ghi có trần MAXLEN ~, đọc chặn, phát lại, cắt theo tuổi MINID (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const writer = new Redis({ host: '127.0.0.1', port: PORT });
  const reader = writer.duplicate(); // kết nối riêng cho XREAD BLOCK
  try {
    await writer.flushdb();

    // TODO 1: Ghi 3 sự kiện đặt phòng vào 'labflow:events' với XADD kèm MAXLEN '~' 1000 '*':
    //         (room='A101', action='booked', student='sv01'), (room='B202', action='booked', student='sv02'),
    //         (room='A101', action='checked-in', student='sv01').
    //         Kiểm tra TYPE, OBJECT ENCODING, XLEN, XRANGE - + COUNT 2 và XREVRANGE + - COUNT 1.

    // TODO 2: Đọc mục mới theo thời gian thực bằng XREAD BLOCK 1500 STREAMS labflow:events '&#36;' trên kết nối reader,
    //         đồng thời sau 50ms writer ghi thêm sự kiện thứ 4 (room='C303', action='booked', student='sv03').
    //         Sau đó mô phỏng một dịch vụ vừa khởi động lại từ mã thứ 2 (lastId):
    //         dùng XREAD COUNT 10 STREAMS labflow:events &lt;lastId&gt; để phát lại đủ các mục nằm sau nó.
    //         Truy vấn theo khoảng thời gian từ phần mili giây đầu tiên của mã mục: XRANGE &lt;firstMs&gt; +.

    // TODO 3: Nạp 25.000 mục vào 'labflow:events:big', đo XLEN &amp; MEMORY USAGE SAMPLES 0,
    //         rồi cắt từng bước bằng XTRIM 'labflow:events:big' MAXLEN '~' 5000 LIMIT 5000 (chạy vòng lặp tới khi ngừng cắt)
    //         và so sánh bộ nhớ trước/sau (chứng minh XTRIM thật sự giải phóng nút radix).
    //         Cuối cùng minh hoạ XTRIM MINID trên 'labflow:events' (giữ từ mã thứ 3 trở về sau).

    await sleep(20);
    console.log('TODO not implemented yet:', typeof fieldsToObj);
  } finally {
    await reader.quit();
    await writer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-group-buggy.mjs &lt;&lt;'EOF'
// Task 3 Incident: 03-group-buggy.mjs
// Tái hiện 4 lỗi nhóm tiêu thụ: thiếu MKSTREAM, XACK trong finally, bỏ qua vét '0', và trừ tín dụng 2 lần (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Tạo nhóm khi stream chưa tồn tại và QUÊN MKSTREAM
    console.log('=== 1. XGROUP CREATE without MKSTREAM on missing key ===');
    try {
      await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '&#36;');
    } catch (err) {
      console.log('XGROUP CREATE threw:', err.message);
    }

    // Tạo nhóm đúng để tái hiện các lỗi tiếp theo
    await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '&#36;', 'MKSTREAM');

    // 2. Bẫy gọi XACK trong finally: handler ném lỗi nhưng việc vẫn bị gỡ khỏi PEL và biến mất!
    console.log('&#92;n=== 2. Bug: XACK inside finally silently drops failed job ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-BAD-1', 'fail', '1');
    const batch1 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 1, 'STREAMS', 'labflow:bookings', '&gt;');
    const [badId, badFields] = batch1[0][1][0];
    const badJob = fieldsToObj(badFields);
    let caughtErr = '';
    try {
      if (badJob.fail === '1') throw new Error('SMTP gateway timeout');
    } catch (err) {
      caughtErr = err.message;
    } finally {
      // BUG: ack trong finally -&gt; công việc thất bại bị xoá khỏi PEL vĩnh viễn!
      await redis.xack('labflow:bookings', 'fulfillment', badId);
    }
    const pendingAfterFinally = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Handler failed with "%s", yet XPENDING count is:', caughtErr, pendingAfterFinally[0], '(LOST FOREVER!)');

    // 3. Bẫy khởi động lại worker nhảy thẳng vào '&gt;' mà không vét '0' -&gt; mục cũ kẹt mãi trong PEL
    console.log('&#92;n=== 3. Bug: Worker restarts straight to "&gt;" and abandons PEL ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-101', 'fee', '10');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-102', 'fee', '10');
    const batch2 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 2, 'STREAMS', 'labflow:bookings', '&gt;');
    // Giả lập: worker-1 xử lý xong BK-101, ack nó, rồi SẬP trước khi kịp xử lý BK-102
    await redis.xack('labflow:bookings', 'fulfillment', batch2[0][1][0][0]);
    // Worker-1 khởi động lại nhưng chỉ đọc '&gt;' (mục mới)
    const restartRead = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '&gt;');
    const pendingAfterRestart = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Restart reading "&gt;" returned:', restartRead, '| still stuck in PEL:', pendingAfterRestart[0]);

    // 4. Bẫy không lặp-lại-vô-hại (non-idempotent): chết giữa lúc trừ tín dụng và XACK -&gt; trừ 2 lần!
    console.log('&#92;n=== 4. Bug: Non-idempotent handler double-charges on redelivery ===');
    let studentCredits = 100;
    const stuckRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [stuckId, stuckFields] = stuckRes[0][1][0];
    const stuckJob = fieldsToObj(stuckFields);
    // Lần 1: trừ tín dụng thành công, nhưng tiến trình chết NGAY TRƯỚC khi gửi XACK
    studentCredits -= Number(stuckJob.fee);
    console.log('Attempt 1 deducted %s -&gt; credits=%d (crashed BEFORE XACK!)', stuckJob.fee, studentCredits);
    // Lần 2: worker bật lại vét '0', nhận lại đúng mục đó và trừ thêm lần nữa!
    const retryRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [retryId, retryFields] = retryRes[0][1][0];
    studentCredits -= Number(fieldsToObj(retryFields).fee);
    await redis.xack('labflow:bookings', 'fulfillment', retryId);
    console.log('Attempt 2 (same entry=%s) deducted again -&gt; credits=%d (expected 90, DOUBLE CHARGED!)', retryId === stuckId, studentCredits);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-group-fixed.mjs &lt;&lt;'EOF'
// Task 3 Starter: 03-group-fixed.mjs
// Dựng dàn worker nhóm tiêu thụ chuẩn: 2 nhóm độc lập, chia việc trong nhóm, vét '0' lúc khởi động, lặp-lại-vô-hại &amp; XINFO (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:bookings';

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết ensureGroup(redis, stream, group) gọi XGROUP CREATE ... '&#36;' MKSTREAM
//         - Trả 'CREATED' khi tạo mới thành công.
//         - Nếu thông báo lỗi chứa 'BUSYGROUP' -&gt; trả 'EXISTS' (mọi lỗi khác phải ném lại).
async function ensureGroup(redis, stream, group) {
  throw new Error('TODO 1: implement ensureGroup');
}

// TODO 2: Viết processEntryIdempotent(redis, entryId, job, ledger, opts = {}):
//         - Nếu job.fail === '1' -&gt; ném lỗi ngay (không đặt khoá done, không trừ tín dụng).
//         - Dùng chính entryId làm khoá chống trùng: SET labflow:done:&lt;entryId&gt; 1 EX 86400 NX
//           (Lưu ý thực tế: khoá Redis tách rời chỉ chặn trừ trùng khi crash xảy ra SAU tác dụng phụ, ngay trước XACK;
//            muốn nguyên tử thật sự phải đặt khoá UNIQUE cùng giao dịch DB với bước trừ tín dụng.)
//         - Nếu khoá đã tồn tại (SET trả null) -&gt; tăng ledger.dedupSkipped++, trả { skipped: true }.
//         - Ngược lại trừ ledger.credits -= Number(job.fee) và đẩy job.bookingId vào ledger.appliedBookings.
//         - Nếu opts.simulateCrashBeforeAck === true -&gt; ném lỗi 'SIMULATED_CRASH_BEFORE_XACK' để giả lập chết trước XACK.
//         - Trả { skipped: false }.
async function processEntryIdempotent(redis, entryId, job, ledger, opts = {}) {
  throw new Error('TODO 2: implement processEntryIdempotent');
}

// TODO 3: Viết drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}):
//         - Với fromId === '&gt;' gọi XREADGROUP ... COUNT &lt;count&gt; BLOCK &lt;blockMs&gt; STREAMS &lt;STREAM&gt; '&gt;'
//           (với '0' không cần BLOCK, đọc ngay PEL của consumer).
//         - Nếu kết quả là null (hết giờ BLOCK) -&gt; trả { processed: 0, failed: 0, bookings: [] } bình thường.
//         - Với từng mục: gọi processEntryIdempotent(ackClient, id, job, ledger, opts);
//           CHỈ gọi ackClient.xack(STREAM, group, id) sau khi thành công (tuyệt đối KHÔNG trong finally!).
//         - Trả { processed, failed, bookings }.
async function drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}) {
  throw new Error('TODO 3: implement drainBatch');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const r1 = redis.duplicate();
  const r2 = redis.duplicate();
  const rAudit = redis.duplicate();
  try {
    await redis.flushdb();

    // 1. Tạo nhóm an toàn (MKSTREAM + bỏ qua BUSYGROUP)
    console.log('=== 1. Idempotent group setup (2 independent groups) ===');
    const g1a = await ensureGroup(redis, STREAM, 'fulfillment');
    const g1b = await ensureGroup(redis, STREAM, 'fulfillment');
    const g2 = await ensureGroup(redis, STREAM, 'audit');
    console.log('ensureGroup -&gt; fulfillment(1st)=%s, fulfillment(2nd)=%s, audit=%s', g1a, g1b, g2);

    // 2. Chia việc bên trong nhóm 'fulfillment', toả đủ sang nhóm 'audit'
    console.log('&#92;n=== 2. Compete inside group, fan-out across groups ===');
    for (let i = 1; i &lt;= 6; i++) {
      await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', &#96;BK-&#36;{i}&#96;, 'fee', '10', 'fail', '0');
    }
    const ledger = { credits: 100, appliedBookings: [], dedupSkipped: 0 };
    const w1Res = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 100 });
    const w2Res = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, { count: 3, blockMs: 100 });
    const emptyBlock = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 80 });

    const auditSeen = [];
    const auditRaw = await rAudit.xreadgroup('GROUP', 'audit', 'audit-1', 'COUNT', 10, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of auditRaw[0][1]) {
      auditSeen.push(fieldsToObj(rawFields).bookingId);
      await redis.xack(STREAM, 'audit', id);
    }
    const overlap = w1Res.bookings.filter((b) =&gt; w2Res.bookings.includes(b));
    console.log('fulfillment/worker-1:', JSON.stringify(w1Res.bookings));
    console.log('fulfillment/worker-2:', JSON.stringify(w2Res.bookings));
    console.log('Overlap inside fulfillment:', overlap.length, '| BLOCK timeout processed:', emptyBlock.processed);
    console.log('audit/audit-1 received all:', JSON.stringify(auditSeen));

    // 3. Handler thất bại ở lại PEL + chết sau khi trừ tín dụng (ngay trước XACK) vẫn an toàn nhờ vét '0' &amp; khoá chống trùng
    console.log('&#92;n=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-7-FAIL', 'fee', '10', 'fail', '1');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-8-CRASH', 'fee', '15', 'fail', '0');

    const failRun = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 1, blockMs: 100 });
    const crashRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, {
      count: 1,
      blockMs: 100,
      simulateCrashBeforeAck: true,
    });
    const pendMid = await redis.xpending(STREAM, 'fulfillment');
    console.log('After fail &amp; crash -&gt; failRun.failed=%d, crashRun.failed=%d, PEL pending=%d, credits=%d',
      failRun.failed, crashRun.failed, pendMid[0], ledger.credits);

    const recoveryRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '0', ledger, { count: 10 });
    console.log('worker-2 startup drain("0") -&gt; processed=%d, dedupSkipped=%d, credits=%d (expected 25, NO double charge!)',
      recoveryRun.processed, ledger.dedupSkipped, ledger.credits);

    // 4. Giám sát sức khoẻ bằng XINFO GROUPS &amp; XINFO CONSUMERS (audit chưa đọc 2 mục mới -&gt; lag=2)
    console.log('&#92;n=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===');
    const groups = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    for (const g of groups) {
      console.log('GROUP %s -&gt; consumers=%d, pending=%d, entries-read=%d, lag=%d',
        String(g.name).padEnd(11), g.consumers, g.pending, g['entries-read'], g.lag);
    }
    const consumers = (await redis.xinfo('CONSUMERS', STREAM, 'fulfillment')).map(parseKvList);
    for (const c of consumers) {
      console.log('CONSUMER %s -&gt; pending=%d (idle&gt;=0ms)', String(c.name).padEnd(8), c.pending);
    }
  } finally {
    await r1.quit();
    await r2.quit();
    await rAudit.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-xclaim-buggy.mjs &lt;&lt;'EOF'
// Task 4 Incident: 04-xclaim-buggy.mjs
// Tái hiện 3 sự cố hồi phục worker: mục kẹt vĩnh viễn khi thiếu sweeper, min-idle-time quá ngắn chạy trùng 2 lần, và JUSTID không tăng bộ đếm (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const GROUP = 'emailers';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '&#36;', 'MKSTREAM');

    // 1. Worker chết sau khi lấy việc -&gt; không có sweeper thì nằm kẹt trong PEL mãi mãi
    console.log('=== 1. Dead worker leaves orphaned entries in PEL ===');
    const deadId = await redis.xadd(STREAM, '*', 'job', 'send-receipt', 'orderId', 'ORD-901');
    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');
    await sleep(120);
    const stuck = await redis.xpending(STREAM, GROUP, 'IDLE', 80, '-', '+', 10);
    console.log('XPENDING IDLE &gt;= 80ms -&gt; count=%d, owner=%s, deliveries=%d',
      stuck.length, stuck[0][1], stuck[0][3]);

    // 2. Bẫy min-idle-time quá ngắn (80ms) so với handler chậm hợp lệ (240ms) -&gt; chạy HAI LẦN đồng thời!
    console.log('&#92;n=== 2. Trap: min-idle-time (80ms) &lt; legitimate handler (240ms) ===');
    const slowId = await redis.xadd(STREAM, '*', 'job', 'render-pdf', 'orderId', 'ORD-902');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    let concurrentExecutions = 0;
    const healthyWork = (async () =&gt; {
      await sleep(240); // handler hợp lệ mất 240ms
      concurrentExecutions++;
      await redis.xack(STREAM, GROUP, slowId);
    })();

    // Tiến trình quét đặt min-idle-time quá ngắn (80ms) -&gt; cướp việc của worker-healthy đang sống!
    await sleep(110);
    const stolen = await redis.xclaim(STREAM, GROUP, 'worker-sweeper', 80, slowId);
    if (stolen.length &gt; 0) {
      concurrentExecutions++; // sweeper chạy ĐỒNG THỜI với worker-healthy!
    }
    await healthyWork;
    console.log('Stolen from healthy worker:', stolen.length &gt; 0, '| total executions for ORD-902:', concurrentExecutions, '(DOUBLE EXECUTION!)');

    // 3. Bẫy dùng XCLAIM ... JUSTID cho việc đòi lại: bộ đếm deliveries KHÔNG tăng!
    console.log('&#92;n=== 3. Side effect: XCLAIM ... JUSTID does not increment deliveries ===');
    const beforeJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    await redis.xclaim(STREAM, GROUP, 'worker-monitor', 50, deadId, 'JUSTID');
    const afterJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    console.log('Deliveries before JUSTID=%d -&gt; after JUSTID=%d (poison counter NEVER advances!)',
      beforeJustId[0][3], afterJustId[0][3]);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-xclaim-fixed.mjs &lt;&lt;'EOF'
// Task 4 Starter: 04-xclaim-fixed.mjs
// Tiến trình quét XAUTOCLAIM đầy đủ, nhịp tim XCLAIM JUSTID cho việc dài, DLQ bằng MULTI, dọn consumer bóng ma &amp; phát lại DLQ (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const DLQ_STREAM = 'labflow:jobs:dead';
const GROUP = 'emailers';
const MAX_DELIVERIES = 3;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs):
//         Trong lúc chạy việc dài (workMs), định kỳ mỗi heartbeatEveryMs gọi
//         XCLAIM &lt;STREAM&gt; &lt;GROUP&gt; &lt;consumer&gt; 0 &lt;entryId&gt; JUSTID để đặt lại idle về 0 mà không tăng deliveries;
//         sau khi xong gọi XACK, dọn interval trong finally, và trả về số nhịp tim đã gửi.
async function runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs) {
  throw new Error('TODO 1: implement runLongJobWithHeartbeat');
}

// TODO 2: Viết moveToDeadLetter(redis, entryId, job, deliveries, reason):
//         Dùng redis.multi():
//           - XADD DLQ_STREAM MAXLEN '~' 1000 '*' ... (giữ các trường gốc + _origId, _deliveries, _failedAt, _reason)
//           - XACK STREAM GROUP entryId  (cắt vòng lặp giao lại trong cùng MULTI!)
async function moveToDeadLetter(redis, entryId, job, deliveries, reason) {
  throw new Error('TODO 2: implement moveToDeadLetter');
}

// TODO 3: Viết sweepOnce(redis, sweeperConsumer, minIdleMs, handler):
//         Lặp XAUTOCLAIM STREAM GROUP sweeperConsumer minIdleMs cursor COUNT 20 cho tới khi nextCursor === '0-0'.
//         Cộng dồn deletedIds.length vào stats.orphanCleaned (mảng thứ 3, Redis 7.0+ tự dọn mục PEL mồ côi).
//         Với mỗi mục đòi được:
//           - Đọc số lần giao hiện tại bằng XPENDING STREAM GROUP id id 1
//           - Nếu deliveries &gt; MAX_DELIVERIES -&gt; gọi moveToDeadLetter(..., 'exceeded_max_deliveries'), tăng deadLettered và continue
//           - Ngược lại thử gọi handler(job); thành công thì XACK và tăng acked, thất bại thì tăng retriedFailed (giữ trong PEL).
//         Trả về { claimed, acked, retriedFailed, deadLettered, orphanCleaned }.
async function sweepOnce(redis, sweeperConsumer, minIdleMs, handler) {
  throw new Error('TODO 3: implement sweepOnce');
}

// TODO 4: Viết replayDeadLetter(redis):
//         Đọc các mục trong DLQ_STREAM (XRANGE - +), sửa poison='0', đẩy lại vào STREAM chính kèm replayedFrom=_origId
//         và XDEL mục đó khỏi DLQ_STREAM trong cùng MULTI; trả về số mục đã phát lại.
async function replayDeadLetter(redis) {
  throw new Error('TODO 4: implement replayDeadLetter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '&#36;', 'MKSTREAM');

    // 1. Việc dài (260ms) gửi nhịp tim mỗi 50ms -&gt; sweeper quét lúc 160ms với minIdle=120ms KHÔNG cướp việc!
    console.log('=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===');
    const longId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-LONG', 'poison', '0');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    const longPromise = runLongJobWithHeartbeat(redis, longId, 'worker-healthy', 260, 50);
    await sleep(160);
    const midSweep = await sweepOnce(redis, 'worker-sweeper', 120, async () =&gt; {});
    const hbCount = await longPromise;
    console.log('Mid-run sweep claimed=%d (must be 0!) | heartbeats sent&gt;=2: %s', midSweep.claimed, hbCount &gt;= 2);

    // 2. Worker chết bỏ lại 3 tình huống: ORD-GOOD, ORD-POISON (poison='1'), và ORD-ORPHAN (bị XDEL khỏi stream)
    console.log('&#92;n=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-GOOD', 'poison', '0');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-POISON', 'poison', '1');
    const orphanId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-ORPHAN', 'poison', '0');

    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    await redis.xdel(STREAM, orphanId);

    const jobHandler = async (job) =&gt; {
      if (job.poison === '1') throw new Error('Malformed JSON payload');
    };

    // 3 vòng quét cách nhau 70ms với minIdle=50ms (deliveries: 1 -&gt; 2 -&gt; 3 -&gt; 4 &gt; MAX_DELIVERIES=3 =&gt; DLQ)
    for (let round = 1; round &lt;= 3; round++) {
      await sleep(70);
      const st = await sweepOnce(redis, 'worker-sweeper', 50, jobHandler);
      console.log('Sweep round %d -&gt; claimed=%d, acked=%d, retriedFailed=%d, deadLettered=%d, orphanCleaned=%d',
        round, st.claimed, st.acked, st.retriedFailed, st.deadLettered, st.orphanCleaned);
    }

    // 3. Kiểm tra DLQ, dọn consumer bóng ma bằng XGROUP DELCONSUMER, và phát lại DLQ sau khi sửa lỗi
    console.log('&#92;n=== 3. Ghost consumer cleanup &amp; DLQ replay ===');
    const dlqLenBefore = await redis.xlen(DLQ_STREAM);
    const dlqEntry = fieldsToObj((await redis.xrange(DLQ_STREAM, '-', '+', 'COUNT', 1))[0][1]);
    console.log('DLQ len=%d | entry orderId=%s, _deliveries=%s, hasOrigId=%s, _reason=%s',
      dlqLenBefore, dlqEntry.orderId, dlqEntry._deliveries, Boolean(dlqEntry._origId), dlqEntry._reason);

    const removedPending = await redis.xgroup('DELCONSUMER', STREAM, GROUP, 'worker-dead');
    const replayed = await replayDeadLetter(redis);
    const replayedBatch = await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of replayedBatch[0][1]) {
      await jobHandler(fieldsToObj(rawFields));
      await redis.xack(STREAM, GROUP, id);
    }
    console.log('DELCONSUMER worker-dead (removed pending)=%d | DLQ replayed=%d | DLQ len after=%d',
      removedPending, replayed, await redis.xlen(DLQ_STREAM));

    // 4. Các con số khoẻ mạnh cuối cùng
    console.log('&#92;n=== 4. Healthy final metrics ===');
    const [g] = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    const pendFinal = await redis.xpending(STREAM, GROUP);
    console.log('XINFO GROUPS -&gt; consumers=%d, pending=%d, lag=%d | XPENDING=%d | DLQ XLEN=%d',
      g.consumers, g.pending, g.lag, pendFinal[0], await redis.xlen(DLQ_STREAM));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-choose-bench-buggy.mjs &lt;&lt;'EOF'
// Task 5 Incident: 05-choose-bench-buggy.mjs
// Chứng minh sự khác biệt mất tin khi worker sập (Pub/Sub vs List vs Stream) &amp; chứng minh trực tiếp allkeys-lru đẩy mất khoá Stream (Bài 8.5)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  let origMaxMem = '0';
  let origPolicy = 'noeviction';
  try {
    await redis.flushdb();
    [, origMaxMem] = await redis.config('GET', 'maxmemory');
    [, origPolicy] = await redis.config('GET', 'maxmemory-policy');

    // 1. Giả lập sự cố worker rớt/chết giữa 50 thông điệp trên 3 cơ chế
    console.log('=== 1. Message loss on worker crash/disconnect (50 jobs each) ===');

    // (a) Pub/Sub: subscriber rớt kết nối giữa chừng -&gt; mọi tin phát trong lúc vắng mặt MẤT VĨNH VIỄN
    let pubsubGot = 0;
    sub.on('message', () =&gt; { pubsubGot++; });
    await sub.subscribe('labflow:cmp:pubsub');
    for (let i = 0; i &lt; 20; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(40);
    await sub.unsubscribe('labflow:cmp:pubsub'); // mô phỏng deploy / rớt kết nối
    for (let i = 20; i &lt; 50; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(30);
    console.log('Pub/Sub  -&gt; sent=50, received=%d, LOST=%d', pubsubGot, 50 - pubsubGot);

    // (b) List (LPUSH/RPOP không dùng LMOVE): worker lấy ra 3 việc rồi sập trước khi xử lý -&gt; 3 việc MẤT VĨNH VIỄN
    for (let i = 0; i &lt; 50; i++) await redis.lpush('labflow:cmp:list', &#96;job:&#36;{i}&#96;);
    let listDone = 0;
    for (let i = 0; i &lt; 47; i++) {
      await redis.rpop('labflow:cmp:list');
      listDone++;
    }
    // Worker lấy ra 3 việc cuối rồi SẬP (không bao giờ xử lý xong)
    for (let i = 0; i &lt; 3; i++) await redis.rpop('labflow:cmp:list');
    const listRemaining = await redis.llen('labflow:cmp:list');
    console.log('List     -&gt; sent=50, done=%d, remainingInQueue=%d, LOST=%d', listDone, listRemaining, 50 - listDone - listRemaining);

    // (c) Stream (XADD/XREADGROUP): worker lấy 3 việc cuối rồi SẬP -&gt; 3 việc CÒN NGUYÊN trong PEL -&gt; 0 việc mất!
    await redis.xgroup('CREATE', 'labflow:cmp:stream', 'workers', '&#36;', 'MKSTREAM');
    for (let i = 0; i &lt; 50; i++) await redis.xadd('labflow:cmp:stream', 'MAXLEN', '~', 1000, '*', 'job', &#96;job:&#36;{i}&#96;);
    let streamDone = 0;
    const first47 = await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 47, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    for (const [id] of first47[0][1]) {
      await redis.xack('labflow:cmp:stream', 'workers', id);
      streamDone++;
    }
    // Worker lấy 3 việc cuối rồi SẬP trước khi XACK
    await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 3, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    const pend = await redis.xpending('labflow:cmp:stream', 'workers');
    console.log('Stream   -&gt; sent=50, done=%d, recoverableInPEL=%d, LOST=%d', streamDone, pend[0], 50 - streamDone - pend[0]);

    // 2. Chứng minh trực tiếp: đặt maxmemory 2mb + allkeys-lru rồi đổ dữ liệu cache -&gt; Redis ĐẨY BAY khoá Stream!
    console.log('&#92;n=== 2. Durability trap: live Stream eviction under allkeys-lru ===');
    const existsBefore = await redis.exists('labflow:cmp:stream');
    const xlenBefore = await redis.xlen('labflow:cmp:stream');
    await redis.config('SET', 'maxmemory', '2mb');
    await redis.config('SET', 'maxmemory-policy', 'allkeys-lru');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    console.log('Current server config -&gt; appendonly=%s, maxmemory=2mb, maxmemory-policy=%s', aof, policy);

    const filler = 'x'.repeat(16384); // 16 KB mỗi khoá cache chia sẻ
    for (let i = 0; i &lt; 600; i++) {
      await redis.set(&#96;labflow:cache:fill:&#36;{i}&#96;, filler);
      if (i % 5 === 0 &amp;&amp; (await redis.exists('labflow:cmp:stream')) === 0) break;
    }
    const existsAfter = await redis.exists('labflow:cmp:stream');
    const xlenAfter = await redis.xlen('labflow:cmp:stream');
    console.log('EXISTS labflow:cmp:stream -&gt; before=%d (XLEN=%d) | after=%d (XLEN=%d) [STREAM KEY EVICTED=%s]',
      existsBefore, xlenBefore, existsAfter, xlenAfter, existsAfter === 0);
  } finally {
    // Khôi phục cấu hình ban đầu để không ảnh hưởng bài sau
    await redis.config('SET', 'maxmemory', origMaxMem).catch(() =&gt; {});
    await redis.config('SET', 'maxmemory-policy', origPolicy).catch(() =&gt; {});
    sub.disconnect();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-choose-bench-fixed.mjs &lt;&lt;'EOF'
// Task 5 Starter: 05-choose-bench-fixed.mjs
// Đo thực nghiệm 4 cơ chế, tính dung lượng RAM mỗi mục bằng Lua, bộ phân loại ưu tiên của lab và kiểm toán độ bền (Bài 8.5)
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function benchmarkFourModes(redis, count = 4000) {
  const tPub = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.publish('labflow:bench:ps', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const pubMs = performance.now() - tPub;

  const tList = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.lpush('labflow:bench:list', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const listMs = performance.now() - tList;
  const listMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:list', 'SAMPLES', '0');

  const tStr = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.xadd('labflow:bench:stream1', '*', 'id', String(i), 'room', 'A101');
  }
  const strMs = performance.now() - tStr;
  const strMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream1', 'SAMPLES', '0');

  const tPipe = performance.now();
  for (let start = 0; start &lt; count; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; count; i++) {
      pipe.xadd('labflow:bench:stream2', '*', 'id', String(i), 'room', 'A101');
    }
    await pipe.exec();
  }
  const pipeMs = performance.now() - tPipe;
  const pipeMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream2', 'SAMPLES', '0');

  return { count, pubMs, listMs, listMem, strMs, strMem, pipeMs, pipeMem };
}

// TODO 1: Viết measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) dùng EVAL đúng như Bài 8.5:
//         "return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])"
//         Trả về { memBytes, len, bytesPerEntry, oneHourGB, oneDayGB } cho lưu lượng eventsPerSec sự kiện/giây.
async function measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) {
  throw new Error('TODO 1: implement measureBytesPerEntry');
}

// TODO 2: Viết chooseMessagingTransport(req) theo đúng thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi Bài 8.5):
//         1) receiverSelfRecovers         -&gt; 'PUBSUB'
//         2) needComplexRouting           -&gt; 'RABBITMQ'
//         3) retentionExceedsRam          -&gt; 'KAFKA'   (kiểm trước Stream để ca nhiều consumer nhưng vượt RAM đi sang Kafka)
//         4) needJobQueueFeatures         -&gt; 'BULLMQ'
//         5) multipleIndependentConsumers -&gt; 'REDIS_STREAM'
//         6) còn lại                      -&gt; 'LIST'
function chooseMessagingTransport(req) {
  throw new Error('TODO 2: implement chooseMessagingTransport');
}

// TODO 3: Viết evaluateDurabilityConfig({ appendonly, appendfsync, maxmemoryPolicy }):
//         An toàn cho hàng đợi không được mất tin chỉ khi:
//         - appendonly === 'yes'
//         - maxmemoryPolicy === 'noeviction'
//         - appendfsync là 'everysec' hoặc 'always' (khi appendonly === 'yes')
//         Trả về { safe: boolean, issues: string[] }
function evaluateDurabilityConfig(cfg) {
  throw new Error('TODO 3: implement evaluateDurabilityConfig');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Đo thực nghiệm 4 cơ chế trên cùng 4.000 thông điệp
    console.log('=== 1. Live benchmark (4,000 messages) ===');
    const b = await benchmarkFourModes(redis, 4000);
    const rate = (ms) =&gt; Math.round((b.count / ms) * 1000);
    console.log('pubsub  (PUBLISH)        %d msgs  %dms  %d/s  mem=0B', b.count, Math.round(b.pubMs), rate(b.pubMs));
    console.log('list    (LPUSH)          %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.listMs), rate(b.listMs), b.listMem);
    console.log('stream  (XADD)           %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.strMs), rate(b.strMs), b.strMem);
    console.log('stream  (pipelined XADD) %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.pipeMs), rate(b.pipeMs), b.pipeMem);
    console.log('Pipelined XADD faster than sequential XADD:', b.pipeMs &lt; b.strMs);

    // 2. Phép tính dung lượng RAM bằng Lua (MEMORY USAGE / XLEN)
    console.log('&#92;n=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===');
    const cap = await measureBytesPerEntry(redis, 'labflow:bench:stream2', 5000);
    console.log('XLEN=%d, MEMORY_USAGE=%dB -&gt; ~%d bytes/entry', cap.len, cap.memBytes, cap.bytesPerEntry);
    console.log('At 5,000 events/s -&gt; 1h=%s GB (Redis Streams OK), 24h=%s GB (Kafka or short-TTL + R2 archive)',
      cap.oneHourGB.toFixed(2), cap.oneDayGB.toFixed(2));

    // 3. Phân loại 6 yêu cầu thật của LabFlow &amp; cuongthai.com
    console.log('&#92;n=== 3. Transport decision matrix (6 real scenarios) ===');
    const scenarios = [
      { name: 'L1 cache invalidation (TTL fallback)', req: { receiverSelfRecovers: true } },
      { name: 'AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)', req: { receiverSelfRecovers: false, needJobQueueFeatures: true } },
      { name: 'Booking event log (billing + analytics + audit replay)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false } },
      { name: '30-day IoT telemetry archive (100 GB/month)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true } },
      { name: 'Header-based routing to 3 of 11 partner queues', req: { receiverSelfRecovers: false, needComplexRouting: true } },
      { name: 'Simple single-worker thumbnail resize (ephemeral)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false } },
    ];
    for (const s of scenarios) {
      console.log('%s -&gt; %s', s.name.padEnd(60), chooseMessagingTransport(s.req));
    }

    // 4. Kiểm toán độ bền cấu hình Redis (Local từ CONFIG GET, Shared cache, Dedicated queue)
    console.log('&#92;n=== 4. Pre-flight durability audit ===');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, fsync] = await redis.config('GET', 'appendfsync');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    const currentAudit = evaluateDurabilityConfig({ appendonly: aof, appendfsync: fsync, maxmemoryPolicy: policy });
    const cacheRedisAudit = evaluateDurabilityConfig({ appendonly: 'no', appendfsync: 'everysec', maxmemoryPolicy: 'allkeys-lru' });
    const prodQueueAudit = evaluateDurabilityConfig({ appendonly: 'yes', appendfsync: 'everysec', maxmemoryPolicy: 'noeviction' });
    console.log('Local ephemeral Redis -&gt; safe=%s, issues=%d', currentAudit.safe, currentAudit.issues.length);
    console.log('Shared cache Redis    -&gt; safe=%s, issues=%d', cacheRedisAudit.safe, cacheRedisAudit.issues.length);
    console.log('Dedicated queue Redis -&gt; safe=%s, issues=%d', prodQueueAudit.safe, prodQueueAudit.issues.length);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
// Một PR vội lúc 2 giờ sáng gom 4 lỗi âm thầm của Chương 8 — hãy chẩn đoán và sửa cả 4 để đạt 4/4 passed!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// BUG 1 (Bài 8.1): Đăng ký Pub/Sub ngay trên kết nối chính -&gt; gọi GET bị ném lỗi subscriber mode!
//                  Và không PUBLISH lên chính &#96;channel&#96; trước khi có ai subscribe để bắt kết quả thật = 0.
async function subscribeAndReadBuggy(mainRedis, channel, cacheKey) {
  await mainRedis.subscribe(channel);
  const val = await mainRedis.get(cacheKey); // NỔ: subscriber mode!
  const receivers = await mainRedis.publish(channel, 'ping');
  return { val, receivers, liveReceivers: 0, warnedNoListeners: false };
}

// BUG 2 (Bài 8.2): Ghi stream KHÔNG có trần MAXLEN ~ mà định dọn từng mục bằng XDEL -&gt; stream phình vượt trần!
async function appendBoundedBuggy(redis, streamKey, maxLen, totalEvents) {
  for (let i = 0; i &lt; totalEvents; i++) {
    await redis.xadd(streamKey, '*', 'seq', String(i));
  }
  return await redis.xlen(streamKey);
}

// BUG 3 (Bài 8.3): Worker ack trong finally (nuốt lỗi) + handler không lặp-lại-vô-hại (trừ 2 lần khi giao lại)
async function processEntryBuggy(redis, stream, group, id, job, ledger) {
  try {
    if (job.fail === '1') throw new Error('downstream error');
    ledger.charged += Number(job.amount);
    if (job.crashBeforeAck === '1') throw new Error('crash before ack');
  } finally {
    // BUG: luôn XACK kể cả khi ném lỗi!
    await redis.xack(stream, group, id);
  }
}

// BUG 4 (Bài 8.4 &amp; 8.5): Sweeper không có trần MAX_DELIVERIES -&gt; không đẩy mục độc sang DLQ + bỏ qua kiểm độ bền
async function sweepPoisonBuggy(redis, stream, dlqStream, group, minIdleMs, maxDeliveries) {
  const [, entries] = await redis.xautoclaim(stream, group, 'sweeper', minIdleMs, '0-0', 'COUNT', 10);
  return { movedToDlq: 0, claimed: entries.length };
}

function isQueueRedisSafeBuggy(_cfg) {
  // BUG: luôn trả true, bỏ qua appendonly và maxmemory-policy!
  return true;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1 (8.1): PUBLISH lên chính &#96;pr8:ch&#96; trước khi có ai subscribe trả receivers===0,
    //                sau đó duplicate() subscribe &#96;pr8:ch&#96; mà mainRedis vẫn GET được 'A101' và PUBLISH lại trả 1
    await peer.set('pr8:room', 'A101');
    let c1Ok = false;
    let c1Msg = '';
    try {
      const r1 = await subscribeAndReadBuggy(redis, 'pr8:ch', 'pr8:room');
      c1Ok = r1.val === 'A101' &amp;&amp; r1.receivers === 0 &amp;&amp; r1.liveReceivers === 1 &amp;&amp; r1.warnedNoListeners === true;
      c1Msg = &#96;val=&#36;{r1.val}, receivers=&#36;{r1.receivers}, liveReceivers=&#36;{r1.liveReceivers}, warnedNoListeners=&#36;{r1.warnedNoListeners}&#96;;
    } catch (e) {
      c1Msg = &#96;threw "&#36;{e.message}"&#96;;
    }
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (8.1 duplicate() &amp; PUBLISH=0): &#36;{c1Msg}&#96;);
    if (c1Ok) passed++;

    // Check 2 (8.2): Stream luôn bị chặn bằng MAXLEN ~ ngay khi XADD (chấp nhận sai số nút radix ~500 cho trần 500 trên 2000 mục)
    const len2 = await appendBoundedBuggy(peer, 'pr8:events', 500, 2000);
    const c2Ok = len2 &gt;= 500 &amp;&amp; len2 &lt;= 1000;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=&#36;{len2} (expected ~500..1000, not 2000)&#96;);
    if (c2Ok) passed++;

    // Check 3 (8.3): Lỗi vẫn ở trong PEL (không ack trong finally) &amp; giao lại không trừ tiền 2 lần
    await peer.xgroup('CREATE', 'pr8:orders', 'billing', '&#36;', 'MKSTREAM');
    const failId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '1', 'crashBeforeAck', '0');
    const crashId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '0', 'crashBeforeAck', '1');
    const batch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 2, 'STREAMS', 'pr8:orders', '&gt;');
    const ledger = { charged: 0 };
    for (const [id, raw] of batch[0][1]) {
      const job = {};
      for (let i = 0; i &lt; raw.length; i += 2) job[raw[i]] = raw[i + 1];
      try {
        await processEntryBuggy(peer, 'pr8:orders', 'billing', id, job, ledger);
      } catch {}
    }
    // Khởi động lại vét '0' cho crashId (lần này không sập nữa)
    const retryBatch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 5, 'STREAMS', 'pr8:orders', '0');
    const retryIds = retryBatch ? retryBatch[0][1].map(([id]) =&gt; id) : [];
    if (retryIds.includes(crashId)) {
      await processEntryBuggy(peer, 'pr8:orders', 'billing', crashId, { amount: '50', fail: '0', crashBeforeAck: '0' }, ledger);
    }
    const pendAfter3 = await peer.xpending('pr8:orders', 'billing');
    const failStillPending = retryIds.includes(failId) &amp;&amp; pendAfter3[0] === 1;
    const c3Ok = failStillPending &amp;&amp; ledger.charged === 50;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=&#36;{failStillPending}, charged=&#36;{ledger.charged} (expected 50)&#96;);
    if (c3Ok) passed++;

    // Check 4 (8.4 &amp; 8.5): Đẩy mục độc (deliveries &gt; 2) vào DLQ + XACK và chặn cấu hình allkeys-lru / appendonly=no
    await peer.xgroup('CREATE', 'pr8:dlqtest', 'g1', '&#36;', 'MKSTREAM');
    const poisonId = await peer.xadd('pr8:dlqtest', '*', 'job', 'bad-json');
    await peer.xreadgroup('GROUP', 'g1', 'dead-w', 'COUNT', 1, 'STREAMS', 'pr8:dlqtest', '&gt;'); // delivery 1
    await sleep(40);
    await peer.xclaim('pr8:dlqtest', 'g1', 'w2', 20, poisonId); // delivery 2
    await sleep(40);
    const sw = await sweepPoisonBuggy(peer, 'pr8:dlqtest', 'pr8:dlqtest:dead', 'g1', 20, 2); // delivery 3 &gt; 2 -&gt; DLQ!
    const dlqLen = await peer.xlen('pr8:dlqtest:dead');
    const dlqPend = (await peer.xpending('pr8:dlqtest', 'g1'))[0];
    const cfgBlocksBad = isQueueRedisSafeBuggy({ appendonly: 'no', maxmemoryPolicy: 'allkeys-lru' }) === false;
    const cfgAllowsGood = isQueueRedisSafeBuggy({ appendonly: 'yes', maxmemoryPolicy: 'noeviction' }) === true;
    const c4Ok = sw.movedToDlq === 1 &amp;&amp; dlqLen === 1 &amp;&amp; dlqPend === 0 &amp;&amp; cfgBlocksBad &amp;&amp; cfgAllowsGood;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=&#36;{sw.movedToDlq}, dlqLen=&#36;{dlqLen}, pending=&#36;{dlqPend}, cfgGuard=&#36;{cfgBlocksBad &amp;&amp; cfgAllowsGood}&#96;);
    if (c4Ok) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    redis.disconnect();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Pub/Sub limits</span><span class="lz-d">Reproduce <code>PUBLISH=0</code> loss, 3x job dup, and RESP2 crash; fix with <code>duplicate()</code> &amp; <code>SPUBLISH</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Stream &amp; XDEL</span><span class="lz-d">Prove scattered <code>XDEL</code> frees 0 bytes; build replayable logs capped via <code>MAXLEN ~</code> &amp; <code>MINID</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Consumer groups</span><span class="lz-d">Split work inside a group, fan-out across groups, drain <code>0</code>, drop <code>finally</code> ACK, add idempotency.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">XAUTOCLAIM &amp; DLQ</span><span class="lz-d">Guard long jobs via <code>JUSTID</code> heartbeats, sweep dead workers, route poison jobs to DLQ atomically.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Choose &amp; size</span><span class="lz-d">Compare crash loss, benchmark pipelined Streams, compute RAM/entry, audit durability configs.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">2 AM PR audit</span><span class="lz-d">Diagnose and fix 4 silent Chapter 8 bugs in a staging PR: <code>0/4</code> &rarr; <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Pub/Sub: reproduce the three silent traps and wire a safe invalidation bus</h4>
<p><strong>Why this step:</strong> Pub/Sub looks like a one-line job queue until 3 AM (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Lesson 8.1</a>; see also <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Lesson 1.3 RESP</a> and <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Lesson 6.2 cache invalidation</a>). Under RESP2, subscribing hijacks the socket so normal commands fail; <code>PUBLISH</code> returns <code>0</code> with no error when nobody is connected; and every subscriber gets a copy of every message (fan-out, never competing workers). You must see all three failures live before using Pub/Sub strictly where it shines: recoverable hints such as L1 cache invalidation and sharded Cluster channels (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, Redis 7.0+).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>01-pubsub-buggy.mjs</code> to observe <code>PUBLISH</code> returning <code>0</code> (losing 2 jobs), 3 workers executing the same invoice job 3 times, <code>GET</code> throwing on a subscribed socket, and the default <code>client-output-buffer-limit pubsub</code> setting.</li>
  <li>Save <code>01-pubsub-fixed.mjs</code> and implement <code>TODO 1–4</code>: isolate subscriber sockets with <code>mainClient.duplicate()</code>, inspect active channels/patterns via <code>PUBSUB</code> (including <code>PUBSUB NUMSUB</code> and <code>PUBLISH</code> on an unsubscribed channel <code>labflow:empty</code> so you see <code>0</code>), invalidate two L1 app caches safely while keeping <code>mainClient</code> healthy, and verify sharded Pub/Sub (<code>SSUBSCRIBE</code>/<code>SPUBLISH</code>/<code>PUBSUB SHARDCHANNELS</code>).</li>
</ol>
<pre><code class="language-javascript">// Task 1 Incident: 01-pubsub-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng Redis Pub/Sub sai cách (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const w1 = new Redis({ host: '127.0.0.1', port: PORT });
  const w2 = new Redis({ host: '127.0.0.1', port: PORT });
  const w3 = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Nhiều-nhất-một-lần (at-most-once): PUBLISH khi chưa có ai nghe trả 0 và mất vĩnh viễn
    console.log('=== 1. At-most-once: PUBLISH before subscriber connects ===');
    const r0a = await redis.publish('labflow:jobs:email', 'booking:1001');
    const r0b = await redis.publish('labflow:jobs:email', 'booking:1002');
    console.log('PUBLISH while offline -&gt; receivers:', r0a, r0b, '(both VANISHED forever)');

    const lateReceived = [];
    w1.on('message', (_ch, msg) =&gt; lateReceived.push(msg));
    await w1.subscribe('labflow:jobs:email');
    const r1 = await redis.publish('labflow:jobs:email', 'booking:1003');
    await sleep(60);
    console.log('PUBLISH after w1 joined -&gt; receivers:', r1);
    console.log('w1 received only:', JSON.stringify(lateReceived), '(missed 1001 &amp; 1002)');

    // 2. Bẫy dùng Pub/Sub làm hàng đợi việc: 3 worker nhận CÙNG 1 việc (chạy 3 lần!)
    console.log('&#92;n=== 2. Pub/Sub as a job queue: 3 workers duplicate the same job ===');
    const executedBy = [];
    w2.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w2:&#36;{msg}&#96;));
    w3.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w3:&#36;{msg}&#96;));
    await w2.subscribe('labflow:jobs:email');
    await w3.subscribe('labflow:jobs:email');
    // w1 đã nghe từ trước -&gt; tổng 3 worker cùng nghe
    const pubCount = await redis.publish('labflow:jobs:email', 'job:send-invoice-55');
    await sleep(60);
    console.log('PUBLISH job:send-invoice-55 -&gt; receivers:', pubCount);
    console.log('Total executions (w1 + w2 + w3):', 1 + executedBy.length, '-&gt; duplicated on:', ['w1:job:send-invoice-55', ...executedBy].sort().join(', '));

    // 3. Chế độ đăng ký trên kết nối chính (RESP2): gọi GET bị ném lỗi
    console.log('&#92;n=== 3. Subscriber mode breaks normal commands on the same connection ===');
    await redis.set('labflow:room:A101', 'available');
    console.log('DBSIZE before subscribe (channels are NOT keys):', await redis.dbsize());
    await redis.subscribe('labflow:alerts');
    try {
      await redis.get('labflow:room:A101');
    } catch (err) {
      console.log('GET on subscribed connection threw:', err.message);
    }

    // 4. Kiểm tra giới hạn bộ đệm đầu ra cho pubsub (bảo vệ RAM khi bên nhận chậm)
    console.log('&#92;n=== 4. Slow subscriber protection (client-output-buffer-limit) ===');
    const inspector = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const cfg = await inspector.config('GET', 'client-output-buffer-limit');
      console.log('client-output-buffer-limit:', cfg[1]);
    } finally {
      await inspector.quit();
    }
  } finally {
    w1.disconnect();
    w2.disconnect();
    w3.disconnect();
    redis.disconnect();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>01-pubsub-buggy.mjs</code> (real run):</strong></p>
<div class="out">=== 1. At-most-once: PUBLISH before subscriber connects ===
PUBLISH while offline -&gt; receivers: 0 0 (both VANISHED forever)
PUBLISH after w1 joined -&gt; receivers: 1
w1 received only: ["booking:1003"] (missed 1001 &amp; 1002)

=== 2. Pub/Sub as a job queue: 3 workers duplicate the same job ===
PUBLISH job:send-invoice-55 -&gt; receivers: 3
Total executions (w1 + w2 + w3): 3 -&gt; duplicated on: w1:job:send-invoice-55, w2:job:send-invoice-55, w3:job:send-invoice-55

=== 3. Subscriber mode breaks normal commands on the same connection ===
DBSIZE before subscribe (channels are NOT keys): 1
GET on subscribed connection threw: Connection in subscriber mode, only subscriber commands may be used

=== 4. Slow subscriber protection (client-output-buffer-limit) ===
client-output-buffer-limit: normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60</div>
<p>Now implement <code>TODO 1–4</code> in <code>01-pubsub-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 1 Starter: 01-pubsub-fixed.mjs
// Sửa đúng kiến trúc Pub/Sub cho LabFlow: tách kết nối, soi kênh, vô hiệu cache L1, và SPUBLISH (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const mainClient = new Redis({ host: '127.0.0.1', port: PORT });
  // TODO 1: Tạo 2 kết nối đăng ký riêng bằng mainClient.duplicate() (app1Sub, app2Sub)
  //         và 1 kết nối đăng ký theo mẫu / shard (shardSub) để mainClient không bao giờ rơi vào subscriber mode.
  const app1Sub = null;
  const app2Sub = null;
  const shardSub = null;

  try {
    await mainClient.flushdb();
    await mainClient.set('labflow:room:A101', 'open', 'EX', 60);

    // Giả lập bộ đệm cục bộ L1 trên 2 máy ứng dụng Express (có TTL 60s đỡ lưng nếu lỡ tin)
    const app1Cache = new Map([['room:A101', 'open']]);
    const app2Cache = new Map([['room:A101', 'open']]);
    const patternEvents = [];
    const shardEvents = [];

    // TODO 2: Đăng ký 'labflow:cache:invalidate' trên cả app1Sub và app2Sub:
    //         khi nhận được tên khoá (vd 'room:A101'), xoá nó khỏi app1Cache / app2Cache.
    //         Đồng thời cho app1Sub gọi psubscribe('labflow:room:*') để nhận thông báo phòng theo mẫu glob.

    // TODO 3: Dùng mainClient (vẫn chạy lệnh thường bình thường!) để:
    //         - Đọc lại 'labflow:room:A101' (chứng minh kết nối chính không bị khoá)
    //         - Gọi PUBSUB CHANNELS 'labflow:*', PUBSUB NUMSUB cho cả 'labflow:cache:invalidate' và 'labflow:empty' (để thấy 0), và PUBSUB NUMPAT
    //         - PUBLISH 'labflow:cache:invalidate' 'room:A101', PUBLISH 'labflow:room:A101' 'maintenance', và PUBLISH cả 'labflow:empty' 'ping' (để thấy empty=0)

    // TODO 4: Dùng Pub/Sub chia mảnh (Redis 7.0+):
    //         - shardSub.ssubscribe('labflow:shard:room1') và lắng nghe sự kiện 'smessage'
    //         - mainClient.spublish('labflow:shard:room1', 'sensor:temp=26.4')
    //         - Soi bằng mainClient.call('PUBSUB', 'SHARDCHANNELS') và mainClient.call('PUBSUB', 'SHARDNUMSUB', 'labflow:shard:room1')

    await sleep(80);
    console.log('TODO not implemented yet:', { app1Sub: !!app1Sub, app2Sub: !!app2Sub, shardSub: !!shardSub, app1Cache: app1Cache.size, app2Cache: app2Cache.size, patternEvents, shardEvents });
  } finally {
    app1Sub?.disconnect();
    app2Sub?.disconnect();
    shardSub?.disconnect();
    await mainClient.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing <code>01-pubsub-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Main connection stays healthy ===
GET labflow:room:A101 on mainClient: open

=== 2. PUBSUB inspection ===
PUBSUB CHANNELS: ["labflow:cache:invalidate"]
PUBSUB NUMSUB: ["labflow:cache:invalidate",2,"labflow:empty",0]
PUBSUB NUMPAT: 1

=== 3. Cache invalidation &amp; pattern fan-out ===
PUBLISH receivers -&gt; invalidate=2, pattern=1, empty=0
L1 cache has room:A101 -&gt; app1=false, app2=false
Pattern events: ["labflow:room:*|labflow:room:A101=maintenance"]

=== 4. Sharded Pub/Sub (Redis 7.0+) ===
PUBSUB SHARDCHANNELS: ["labflow:shard:room1"]
PUBSUB SHARDNUMSUB: ["labflow:shard:room1",1]
SPUBLISH receivers: 1
Shard events: ["labflow:shard:room1=sensor:temp=26.4"]</div>
<p><strong>Done when:</strong> <code>01-pubsub-buggy.mjs</code> reproduces <code>receivers: 0 0</code>, <code>Total executions (w1 + w2 + w3): 3</code>, and <code>Connection in subscriber mode</code>; <code>01-pubsub-fixed.mjs</code> reads <code>GET labflow:room:A101 on mainClient: open</code> without error, prints <code>PUBSUB NUMPAT: 1</code>, clears both L1 caches (<code>app1=false, app2=false</code>), and delivers <code>sensor:temp=26.4</code> via <code>SPUBLISH</code>.</p>

<h4>Task 2 — Streams: replayable event log, XREAD BLOCK, trimming, and the XDEL memory myth</h4>
<p><strong>Why this step:</strong> A Redis Stream keeps entries after they are read, giving every entry a strictly increasing <code>ms-seq</code> ID (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Lesson 8.2</a>). That single property enables offline replay and free time-range queries — but it also turns an uncapped stream into a memory leak. Worse, many developers try to shrink streams by calling <code>XDEL</code> on processed IDs without realizing Streams pack entries into radix-tree macro-nodes: scattered <code>XDEL</code> only leaves tombstones and frees zero bytes until an entire macro-node empties.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>02-stream-buggy.mjs</code>: insert 25,000 events without <code>MAXLEN ~</code>, delete 2,000 scattered entries with <code>XDEL</code>, verify that <code>XLEN</code> drops to <code>23000</code> while <code>radix-tree-nodes</code> and <code>MEMORY USAGE ... SAMPLES 0</code> stay completely flat (<code>delta=0 bytes</code>), and observe Redis rejecting a non-monotonic explicit ID (<code>1-0</code>).</li>
  <li>Save <code>02-stream-fixed.mjs</code> and implement <code>TODO 1–3</code>: append with <code>MAXLEN ~ 1000</code>, verify <code>TYPE</code>/<code>OBJECT ENCODING</code>/<code>XRANGE</code>/<code>XREVRANGE</code>, wait for live events via <code>XREAD BLOCK</code> on a dedicated connection, replay missed events after <code>id2</code>, query by timestamp prefix, and free real RAM on a 25,000-entry stream using an incremental <code>XTRIM MAXLEN ~ 5000 LIMIT 5000</code> loop plus <code>XTRIM MINID</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 2 Incident: 02-stream-buggy.mjs
// Tái hiện bẫy stream không trần, bia mộ XDEL không trả RAM, và mã tường minh sai thứ tự (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseXInfo(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Ghi 25.000 mục KHÔNG đặt MAXLEN -&gt; stream phình tự do
    console.log('=== 1. Unbounded stream + scattered XDEL tombstones ===');
    const TOTAL = 25_000;
    const BATCH = 1000;
    for (let start = 0; start &lt; TOTAL; start += BATCH) {
      const pipe = redis.pipeline();
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.xadd('labflow:events:leaky', '*', 'seq', String(i), 'room', &#96;R&#36;{i % 20}&#96;, 'payload', &#96;check-in:&#36;{i}&#96;);
      }
      await pipe.exec();
    }

    const lenBefore = await redis.xlen('labflow:events:leaky');
    const memBefore = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoBefore = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('Before XDEL -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes', lenBefore, infoBefore['radix-tree-nodes'], memBefore);

    // 2. Xoá rải rác 2.000 mục (cách đều nhau) bằng XDEL -&gt; XLEN giảm nhưng RAM KHÔNG về!
    const all = await redis.xrange('labflow:events:leaky', '-', '+');
    const scatteredIds = [];
    for (let i = 0; i &lt; all.length &amp;&amp; scatteredIds.length &lt; 2000; i += 12) {
      scatteredIds.push(all[i][0]);
    }
    const delCount = await redis.xdel('labflow:events:leaky', ...scatteredIds);

    const lenAfter = await redis.xlen('labflow:events:leaky');
    const memAfter = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoAfter = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('XDEL scattered deleted:', delCount);
    console.log('After XDEL  -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes (delta=%d bytes)',
      lenAfter, infoAfter['radix-tree-nodes'], memAfter, memAfter - memBefore);

    // 3. Thử ghi mã tường minh không tăng nghiêm ngặt -&gt; Redis từ chối
    console.log('&#92;n=== 2. Explicit non-monotonic ID rejected ===');
    try {
      await redis.xadd('labflow:events:leaky', '1-0', 'seq', 'bad');
    } catch (err) {
      console.log('XADD with stale ID threw:', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>02-stream-buggy.mjs</code> (measured on authoring machine — your exact byte count may vary slightly across Redis 7.4/8.2, but <code>delta=0 bytes</code> holds):</strong></p>
<div class="out">=== 1. Unbounded stream + scattered XDEL tombstones ===
Before XDEL -&gt; XLEN=25000, radix-tree-nodes=440, MEMORY_USAGE=1135520 bytes
XDEL scattered deleted: 2000
After XDEL  -&gt; XLEN=23000, radix-tree-nodes=440, MEMORY_USAGE=1135520 bytes (delta=0 bytes)

=== 2. Explicit non-monotonic ID rejected ===
XADD with stale ID threw: ERR The ID specified in XADD is equal or smaller than the target stream top item</div>
<p>Now implement <code>TODO 1–3</code> in <code>02-stream-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 2 Starter: 02-stream-fixed.mjs
// Dựng cuốn nhật ký sự kiện LabFlow bằng Stream: ghi có trần MAXLEN ~, đọc chặn, phát lại, cắt theo tuổi MINID (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const writer = new Redis({ host: '127.0.0.1', port: PORT });
  const reader = writer.duplicate(); // kết nối riêng cho XREAD BLOCK
  try {
    await writer.flushdb();

    // TODO 1: Ghi 3 sự kiện đặt phòng vào 'labflow:events' với XADD kèm MAXLEN '~' 1000 '*':
    //         (room='A101', action='booked', student='sv01'), (room='B202', action='booked', student='sv02'),
    //         (room='A101', action='checked-in', student='sv01').
    //         Kiểm tra TYPE, OBJECT ENCODING, XLEN, XRANGE - + COUNT 2 và XREVRANGE + - COUNT 1.

    // TODO 2: Đọc mục mới theo thời gian thực bằng XREAD BLOCK 1500 STREAMS labflow:events '$' trên kết nối reader,
    //         đồng thời sau 50ms writer ghi thêm sự kiện thứ 4 (room='C303', action='booked', student='sv03').
    //         Sau đó mô phỏng một dịch vụ vừa khởi động lại từ mã thứ 2 (lastId):
    //         dùng XREAD COUNT 10 STREAMS labflow:events &lt;lastId&gt; để phát lại đủ các mục nằm sau nó.
    //         Truy vấn theo khoảng thời gian từ phần mili giây đầu tiên của mã mục: XRANGE &lt;firstMs&gt; +.

    // TODO 3: Nạp 25.000 mục vào 'labflow:events:big', đo XLEN &amp; MEMORY USAGE SAMPLES 0,
    //         rồi cắt từng bước bằng XTRIM 'labflow:events:big' MAXLEN '~' 5000 LIMIT 5000 (chạy vòng lặp tới khi ngừng cắt)
    //         và so sánh bộ nhớ trước/sau (chứng minh XTRIM thật sự giải phóng nút radix).
    //         Cuối cùng minh hoạ XTRIM MINID trên 'labflow:events' (giữ từ mã thứ 3 trở về sau).

    await sleep(20);
    console.log('TODO not implemented yet:', typeof fieldsToObj);
  } finally {
    await reader.quit();
    await writer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing <code>02-stream-fixed.mjs</code></strong> (exact radix-tree node and byte totals fluctuate by a few units across runs depending on millisecond boundaries and Redis version; "Done when" checks only for a sharp drop):</p>
<div class="out">=== 1. Append with MAXLEN ~ &amp; range queries ===
TYPE=stream, ENCODING=stream, XLEN=3
XRANGE first 2 actions: [ 'booked', 'booked' ]
XREVRANGE latest: { room: 'A101', action: 'checked-in', student: 'sv01' }

=== 2. XREAD BLOCK (live) &amp; replay from saved ID ===
XREAD BLOCK received matches id4: true { room: 'C303', action: 'booked', student: 'sv03' }
Replay strictly after id2 -&gt; count=2, items=[{"match":"id3","room":"A101","action":"checked-in","student":"sv01"},{"match":"id4","room":"C303","action":"booked","student":"sv03"}]
Time-range query XRANGE &lt;firstMs&gt; + -&gt; count=4

=== 3. Bounded trimming: XTRIM MAXLEN ~ LIMIT &amp; MINID ===
XTRIM MAXLEN ~ 5000 LIMIT 5000 -&gt; rounds=5, trimmed=20000, XLEN_after=5000
Radix nodes: 439 -&gt; 88 | MEMORY_USAGE: 1135276 -&gt; 227232 bytes (freed 908044 bytes)
XTRIM MINID id3 -&gt; removed=2, remaining XLEN=2</div>
<p><strong>Done when:</strong> <code>02-stream-buggy.mjs</code> proves scattered <code>XDEL</code> leaves <code>delta=0 bytes</code> and <code>XADD 1-0</code> throws the monotonic ID error; <code>02-stream-fixed.mjs</code> reports <code>TYPE=stream, ENCODING=stream</code>, matches <code>id4</code> on <code>XREAD BLOCK</code>, replays exactly <code>2</code> entries after <code>id2</code>, drops radix nodes sharply and frees substantial RAM via <code>XTRIM MAXLEN ~ 5000 LIMIT 5000</code>, and leaves <code>remaining XLEN=2</code> after <code>XTRIM MINID</code>.</p>

<h4>Task 3 — Consumer groups: competing workers, multi-group fan-out, PEL recovery, and idempotency</h4>
<p><strong>Why this step:</strong> Plain <code>XREAD</code> fans out every entry to every reader. Consumer groups add competing workers inside a group while preserving fan-out across independent groups (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Lesson 8.3</a>). The secret sauce is the Pending Entries List (PEL): entries stay pending until <code>XACK</code>. Because Redis and external side effects (databases, payment APIs, email) cannot commit atomically together (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Lesson 6.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Lesson 7.5</a>), consumer groups guarantee <strong>at-least-once</strong> delivery — so every worker handler must be idempotent.</p>
<div class="callout ok"><p><strong>Library note (<code>node-redis</code> vs <code>ioredis</code>):</strong> Lesson 8.3 and 8.4 show camelCase <code>node-redis</code> calls (<code>xReadGroup</code>, <code>xAutoClaim</code> returning objects). This lab uses <code>ioredis</code> 5.11.1, where methods mirror Redis commands (<code>xreadgroup</code>, <code>xautoclaim</code>, <code>xpending</code>) and return nested RESP arrays. Knowing how to read raw RESP arrays makes switching between any Node/Java/Python client effortless.</p></div>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>03-group-buggy.mjs</code> to see all four classic consumer-group bugs live: <code>XGROUP CREATE</code> failing without <code>MKSTREAM</code>, <code>XACK</code> inside <code>finally</code> wiping a failed job from the PEL, restarting straight into <code>&gt;</code> abandoning pending work, and a non-idempotent handler double-charging credits (<code>100 &rarr; 90 &rarr; 80</code>) after a crash before <code>XACK</code>.</li>
  <li>Save <code>03-group-fixed.mjs</code> and implement <code>TODO 1–3</code> (<code>ensureGroup</code>, <code>processEntryIdempotent</code> with <code>opts.simulateCrashBeforeAck</code>, and <code>drainBatch</code>). The test harness in <code>main()</code> is already wired for you:
    <ul>
      <li>Creates <code>fulfillment</code> twice (expecting <code>CREATED</code> then <code>EXISTS</code> via <code>BUSYGROUP</code>) and <code>audit</code> once.</li>
      <li>Appends 6 bookings (<code>BK-1</code>..<code>BK-6</code>, <code>fee=10</code>, <code>fail=0</code>); starts <code>ledger.credits = 100</code>; reads <code>COUNT 3</code> each on <code>worker-1</code> and <code>worker-2</code> (plus an empty <code>BLOCK</code> timeout check) while <code>audit-1</code> reads all 6.</li>
      <li>Appends 2 more bookings — <code>BK-7-FAIL</code> (<code>fee=10, fail=1</code>) and <code>BK-8-CRASH</code> (<code>fee=15, fail=0</code>, processed with <code>simulateCrashBeforeAck: true</code>) — leaving <code>audit</code> behind at <code>lag=2</code>, then recovers <code>worker-2</code> via startup <code>drainBatch(..., '0', ...)</code> and inspects <code>XINFO GROUPS</code> / <code>XINFO CONSUMERS</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Task 3 Incident: 03-group-buggy.mjs
// Tái hiện 4 lỗi nhóm tiêu thụ: thiếu MKSTREAM, XACK trong finally, bỏ qua vét '0', và trừ tín dụng 2 lần (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Tạo nhóm khi stream chưa tồn tại và QUÊN MKSTREAM
    console.log('=== 1. XGROUP CREATE without MKSTREAM on missing key ===');
    try {
      await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '$');
    } catch (err) {
      console.log('XGROUP CREATE threw:', err.message);
    }

    // Tạo nhóm đúng để tái hiện các lỗi tiếp theo
    await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '$', 'MKSTREAM');

    // 2. Bẫy gọi XACK trong finally: handler ném lỗi nhưng việc vẫn bị gỡ khỏi PEL và biến mất!
    console.log('&#92;n=== 2. Bug: XACK inside finally silently drops failed job ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-BAD-1', 'fail', '1');
    const batch1 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 1, 'STREAMS', 'labflow:bookings', '&gt;');
    const [badId, badFields] = batch1[0][1][0];
    const badJob = fieldsToObj(badFields);
    let caughtErr = '';
    try {
      if (badJob.fail === '1') throw new Error('SMTP gateway timeout');
    } catch (err) {
      caughtErr = err.message;
    } finally {
      // BUG: ack trong finally -&gt; công việc thất bại bị xoá khỏi PEL vĩnh viễn!
      await redis.xack('labflow:bookings', 'fulfillment', badId);
    }
    const pendingAfterFinally = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Handler failed with "%s", yet XPENDING count is:', caughtErr, pendingAfterFinally[0], '(LOST FOREVER!)');

    // 3. Bẫy khởi động lại worker nhảy thẳng vào '&gt;' mà không vét '0' -&gt; mục cũ kẹt mãi trong PEL
    console.log('&#92;n=== 3. Bug: Worker restarts straight to "&gt;" and abandons PEL ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-101', 'fee', '10');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-102', 'fee', '10');
    const batch2 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 2, 'STREAMS', 'labflow:bookings', '&gt;');
    // Giả lập: worker-1 xử lý xong BK-101, ack nó, rồi SẬP trước khi kịp xử lý BK-102
    await redis.xack('labflow:bookings', 'fulfillment', batch2[0][1][0][0]);
    // Worker-1 khởi động lại nhưng chỉ đọc '&gt;' (mục mới)
    const restartRead = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '&gt;');
    const pendingAfterRestart = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Restart reading "&gt;" returned:', restartRead, '| still stuck in PEL:', pendingAfterRestart[0]);

    // 4. Bẫy không lặp-lại-vô-hại (non-idempotent): chết giữa lúc trừ tín dụng và XACK -&gt; trừ 2 lần!
    console.log('&#92;n=== 4. Bug: Non-idempotent handler double-charges on redelivery ===');
    let studentCredits = 100;
    const stuckRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [stuckId, stuckFields] = stuckRes[0][1][0];
    const stuckJob = fieldsToObj(stuckFields);
    // Lần 1: trừ tín dụng thành công, nhưng tiến trình chết NGAY TRƯỚC khi gửi XACK
    studentCredits -= Number(stuckJob.fee);
    console.log('Attempt 1 deducted %s -&gt; credits=%d (crashed BEFORE XACK!)', stuckJob.fee, studentCredits);
    // Lần 2: worker bật lại vét '0', nhận lại đúng mục đó và trừ thêm lần nữa!
    const retryRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [retryId, retryFields] = retryRes[0][1][0];
    studentCredits -= Number(fieldsToObj(retryFields).fee);
    await redis.xack('labflow:bookings', 'fulfillment', retryId);
    console.log('Attempt 2 (same entry=%s) deducted again -&gt; credits=%d (expected 90, DOUBLE CHARGED!)', retryId === stuckId, studentCredits);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>03-group-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. XGROUP CREATE without MKSTREAM on missing key ===
XGROUP CREATE threw: ERR The XGROUP subcommand requires the key to exist. Note that for CREATE you may want to use the MKSTREAM option to create an empty stream automatically.

=== 2. Bug: XACK inside finally silently drops failed job ===
Handler failed with "SMTP gateway timeout", yet XPENDING count is: 0 (LOST FOREVER!)

=== 3. Bug: Worker restarts straight to "&gt;" and abandons PEL ===
Restart reading "&gt;" returned: null | still stuck in PEL: 1

=== 4. Bug: Non-idempotent handler double-charges on redelivery ===
Attempt 1 deducted 10 -&gt; credits=90 (crashed BEFORE XACK!)
Attempt 2 (same entry=true) deducted again -&gt; credits=80 (expected 90, DOUBLE CHARGED!)</div>
<p>Now implement <code>TODO 1–3</code> in <code>03-group-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 3 Starter: 03-group-fixed.mjs
// Dựng dàn worker nhóm tiêu thụ chuẩn: 2 nhóm độc lập, chia việc trong nhóm, vét '0' lúc khởi động, lặp-lại-vô-hại &amp; XINFO (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:bookings';

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết ensureGroup(redis, stream, group) gọi XGROUP CREATE ... '$' MKSTREAM
//         - Trả 'CREATED' khi tạo mới thành công.
//         - Nếu thông báo lỗi chứa 'BUSYGROUP' -&gt; trả 'EXISTS' (mọi lỗi khác phải ném lại).
async function ensureGroup(redis, stream, group) {
  throw new Error('TODO 1: implement ensureGroup');
}

// TODO 2: Viết processEntryIdempotent(redis, entryId, job, ledger, opts = {}):
//         - Nếu job.fail === '1' -&gt; ném lỗi ngay (không đặt khoá done, không trừ tín dụng).
//         - Dùng chính entryId làm khoá chống trùng: SET labflow:done:&lt;entryId&gt; 1 EX 86400 NX
//           (Lưu ý thực tế: khoá Redis tách rời chỉ chặn trừ trùng khi crash xảy ra SAU tác dụng phụ, ngay trước XACK;
//            muốn nguyên tử thật sự phải đặt khoá UNIQUE cùng giao dịch DB với bước trừ tín dụng.)
//         - Nếu khoá đã tồn tại (SET trả null) -&gt; tăng ledger.dedupSkipped++, trả { skipped: true }.
//         - Ngược lại trừ ledger.credits -= Number(job.fee) và đẩy job.bookingId vào ledger.appliedBookings.
//         - Nếu opts.simulateCrashBeforeAck === true -&gt; ném lỗi 'SIMULATED_CRASH_BEFORE_XACK' để giả lập chết trước XACK.
//         - Trả { skipped: false }.
async function processEntryIdempotent(redis, entryId, job, ledger, opts = {}) {
  throw new Error('TODO 2: implement processEntryIdempotent');
}

// TODO 3: Viết drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}):
//         - Với fromId === '&gt;' gọi XREADGROUP ... COUNT &lt;count&gt; BLOCK &lt;blockMs&gt; STREAMS &lt;STREAM&gt; '&gt;'
//           (với '0' không cần BLOCK, đọc ngay PEL của consumer).
//         - Nếu kết quả là null (hết giờ BLOCK) -&gt; trả { processed: 0, failed: 0, bookings: [] } bình thường.
//         - Với từng mục: gọi processEntryIdempotent(ackClient, id, job, ledger, opts);
//           CHỈ gọi ackClient.xack(STREAM, group, id) sau khi thành công (tuyệt đối KHÔNG trong finally!).
//         - Trả { processed, failed, bookings }.
async function drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}) {
  throw new Error('TODO 3: implement drainBatch');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const r1 = redis.duplicate();
  const r2 = redis.duplicate();
  const rAudit = redis.duplicate();
  try {
    await redis.flushdb();

    // 1. Tạo nhóm an toàn (MKSTREAM + bỏ qua BUSYGROUP)
    console.log('=== 1. Idempotent group setup (2 independent groups) ===');
    const g1a = await ensureGroup(redis, STREAM, 'fulfillment');
    const g1b = await ensureGroup(redis, STREAM, 'fulfillment');
    const g2 = await ensureGroup(redis, STREAM, 'audit');
    console.log('ensureGroup -&gt; fulfillment(1st)=%s, fulfillment(2nd)=%s, audit=%s', g1a, g1b, g2);

    // 2. Chia việc bên trong nhóm 'fulfillment', toả đủ sang nhóm 'audit'
    console.log('&#92;n=== 2. Compete inside group, fan-out across groups ===');
    for (let i = 1; i &lt;= 6; i++) {
      await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', &#96;BK-&#36;{i}&#96;, 'fee', '10', 'fail', '0');
    }
    const ledger = { credits: 100, appliedBookings: [], dedupSkipped: 0 };
    const w1Res = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 100 });
    const w2Res = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, { count: 3, blockMs: 100 });
    const emptyBlock = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 80 });

    const auditSeen = [];
    const auditRaw = await rAudit.xreadgroup('GROUP', 'audit', 'audit-1', 'COUNT', 10, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of auditRaw[0][1]) {
      auditSeen.push(fieldsToObj(rawFields).bookingId);
      await redis.xack(STREAM, 'audit', id);
    }
    const overlap = w1Res.bookings.filter((b) =&gt; w2Res.bookings.includes(b));
    console.log('fulfillment/worker-1:', JSON.stringify(w1Res.bookings));
    console.log('fulfillment/worker-2:', JSON.stringify(w2Res.bookings));
    console.log('Overlap inside fulfillment:', overlap.length, '| BLOCK timeout processed:', emptyBlock.processed);
    console.log('audit/audit-1 received all:', JSON.stringify(auditSeen));

    // 3. Handler thất bại ở lại PEL + chết sau khi trừ tín dụng (ngay trước XACK) vẫn an toàn nhờ vét '0' &amp; khoá chống trùng
    console.log('&#92;n=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-7-FAIL', 'fee', '10', 'fail', '1');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-8-CRASH', 'fee', '15', 'fail', '0');

    const failRun = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 1, blockMs: 100 });
    const crashRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, {
      count: 1,
      blockMs: 100,
      simulateCrashBeforeAck: true,
    });
    const pendMid = await redis.xpending(STREAM, 'fulfillment');
    console.log('After fail &amp; crash -&gt; failRun.failed=%d, crashRun.failed=%d, PEL pending=%d, credits=%d',
      failRun.failed, crashRun.failed, pendMid[0], ledger.credits);

    const recoveryRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '0', ledger, { count: 10 });
    console.log('worker-2 startup drain("0") -&gt; processed=%d, dedupSkipped=%d, credits=%d (expected 25, NO double charge!)',
      recoveryRun.processed, ledger.dedupSkipped, ledger.credits);

    // 4. Giám sát sức khoẻ bằng XINFO GROUPS &amp; XINFO CONSUMERS (audit chưa đọc 2 mục mới -&gt; lag=2)
    console.log('&#92;n=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===');
    const groups = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    for (const g of groups) {
      console.log('GROUP %s -&gt; consumers=%d, pending=%d, entries-read=%d, lag=%d',
        String(g.name).padEnd(11), g.consumers, g.pending, g['entries-read'], g.lag);
    }
    const consumers = (await redis.xinfo('CONSUMERS', STREAM, 'fulfillment')).map(parseKvList);
    for (const c of consumers) {
      console.log('CONSUMER %s -&gt; pending=%d (idle&gt;=0ms)', String(c.name).padEnd(8), c.pending);
    }
  } finally {
    await r1.quit();
    await r2.quit();
    await rAudit.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing <code>03-group-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Idempotent group setup (2 independent groups) ===
ensureGroup -&gt; fulfillment(1st)=CREATED, fulfillment(2nd)=EXISTS, audit=CREATED

=== 2. Compete inside group, fan-out across groups ===
fulfillment/worker-1: ["BK-1","BK-2","BK-3"]
fulfillment/worker-2: ["BK-4","BK-5","BK-6"]
Overlap inside fulfillment: 0 | BLOCK timeout processed: 0
audit/audit-1 received all: ["BK-1","BK-2","BK-3","BK-4","BK-5","BK-6"]

=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===
After fail &amp; crash -&gt; failRun.failed=1, crashRun.failed=1, PEL pending=2, credits=25
worker-2 startup drain("0") -&gt; processed=1, dedupSkipped=1, credits=25 (expected 25, NO double charge!)

=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===
GROUP audit       -&gt; consumers=1, pending=0, entries-read=6, lag=2
GROUP fulfillment -&gt; consumers=2, pending=1, entries-read=8, lag=0
CONSUMER worker-1 -&gt; pending=1 (idle&gt;=0ms)
CONSUMER worker-2 -&gt; pending=0 (idle&gt;=0ms)</div>
<p><strong>Done when:</strong> <code>03-group-buggy.mjs</code> shows <code>XPENDING count is: 0 (LOST FOREVER!)</code> and <code>credits=80 (expected 90, DOUBLE CHARGED!)</code>; <code>03-group-fixed.mjs</code> reports <code>fulfillment(2nd)=EXISTS</code>, <code>Overlap inside fulfillment: 0</code>, all 6 bookings delivered to <code>audit-1</code>, <code>dedupSkipped=1</code> with final <code>credits=25</code> (no double charge), and <code>XINFO GROUPS</code> showing <code>audit lag=2</code> and <code>fulfillment pending=1, lag=0</code>.</p>

<h4>Task 4 — Dead workers, XAUTOCLAIM sweeper, JUSTID heartbeats, and atomic Dead-Letter Queue</h4>
<p><strong>Why this step:</strong> Redis records every pending entry in the PEL and then does absolutely nothing with it (<a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Lesson 8.4</a>). Without a sweeper, every job held by a crashed pod sits in the PEL forever. Worse, two opposite bugs lurk in recovery code: setting <code>min-idle-time</code> shorter than a legitimate slow job steals live work and runs it twice concurrently, while failing to cap delivery attempts lets a single poison message loop forever and starve healthy jobs.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>04-xclaim-buggy.mjs</code> to observe an orphaned entry caught by <code>XPENDING ... IDLE</code>, a sweeper with <code>min-idle-time=80ms</code> stealing a <code>240ms</code> job from a healthy worker (causing <code>total executions: 2</code>), and <code>XCLAIM ... JUSTID</code> leaving the delivery counter stuck at <code>1</code>.</li>
  <li>Save <code>04-xclaim-fixed.mjs</code> and implement <code>TODO 1–4</code> (<code>runLongJobWithHeartbeat</code>, <code>moveToDeadLetter</code>, <code>sweepOnce</code>, and <code>replayDeadLetter</code>). The scenario in <code>main()</code> is already wired for you:
    <ul>
      <li><strong>Part 1 (heartbeat):</strong> appends <code>ORD-LONG</code>, runs <code>runLongJobWithHeartbeat</code> for <code>260ms</code> with heartbeats every <code>50ms</code>, sleeps <code>160ms</code>, and runs a mid-flight sweep with <code>minIdle=120ms</code> (must claim <code>0</code>).</li>
      <li><strong>Part 2 (sweeper &amp; DLQ):</strong> appends <code>ORD-GOOD</code> (<code>poison='0'</code>), <code>ORD-POISON</code> (<code>poison='1'</code>), and <code>ORD-ORPHAN</code> (deleted via <code>XDEL</code> after <code>worker-dead</code> reads all three), then runs 3 sweep rounds spaced <code>70ms</code> apart with <code>minIdle=50ms</code> so <code>ORD-ORPHAN</code> is purged via <code>deletedIds</code>, <code>ORD-GOOD</code> is rescued in round 1, and <code>ORD-POISON</code> hits <code>deliveries=4 &gt; MAX_DELIVERIES=3</code> in round 3 and moves to <code>labflow:jobs:dead</code> atomically via <code>MULTI</code>.</li>
      <li><strong>Parts 3–4 (cleanup &amp; replay):</strong> removes ghost consumer <code>worker-dead</code> via <code>XGROUP DELCONSUMER</code>, replays the repaired DLQ entry, processes it on <code>worker-healthy</code>, and prints clean final <code>XINFO GROUPS</code> / <code>XPENDING</code> / DLQ metrics.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Task 4 Incident: 04-xclaim-buggy.mjs
// Tái hiện 3 sự cố hồi phục worker: mục kẹt vĩnh viễn khi thiếu sweeper, min-idle-time quá ngắn chạy trùng 2 lần, và JUSTID không tăng bộ đếm (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const GROUP = 'emailers';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '$', 'MKSTREAM');

    // 1. Worker chết sau khi lấy việc -&gt; không có sweeper thì nằm kẹt trong PEL mãi mãi
    console.log('=== 1. Dead worker leaves orphaned entries in PEL ===');
    const deadId = await redis.xadd(STREAM, '*', 'job', 'send-receipt', 'orderId', 'ORD-901');
    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');
    await sleep(120);
    const stuck = await redis.xpending(STREAM, GROUP, 'IDLE', 80, '-', '+', 10);
    console.log('XPENDING IDLE &gt;= 80ms -&gt; count=%d, owner=%s, deliveries=%d',
      stuck.length, stuck[0][1], stuck[0][3]);

    // 2. Bẫy min-idle-time quá ngắn (80ms) so với handler chậm hợp lệ (240ms) -&gt; chạy HAI LẦN đồng thời!
    console.log('&#92;n=== 2. Trap: min-idle-time (80ms) &lt; legitimate handler (240ms) ===');
    const slowId = await redis.xadd(STREAM, '*', 'job', 'render-pdf', 'orderId', 'ORD-902');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    let concurrentExecutions = 0;
    const healthyWork = (async () =&gt; {
      await sleep(240); // handler hợp lệ mất 240ms
      concurrentExecutions++;
      await redis.xack(STREAM, GROUP, slowId);
    })();

    // Tiến trình quét đặt min-idle-time quá ngắn (80ms) -&gt; cướp việc của worker-healthy đang sống!
    await sleep(110);
    const stolen = await redis.xclaim(STREAM, GROUP, 'worker-sweeper', 80, slowId);
    if (stolen.length &gt; 0) {
      concurrentExecutions++; // sweeper chạy ĐỒNG THỜI với worker-healthy!
    }
    await healthyWork;
    console.log('Stolen from healthy worker:', stolen.length &gt; 0, '| total executions for ORD-902:', concurrentExecutions, '(DOUBLE EXECUTION!)');

    // 3. Bẫy dùng XCLAIM ... JUSTID cho việc đòi lại: bộ đếm deliveries KHÔNG tăng!
    console.log('&#92;n=== 3. Side effect: XCLAIM ... JUSTID does not increment deliveries ===');
    const beforeJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    await redis.xclaim(STREAM, GROUP, 'worker-monitor', 50, deadId, 'JUSTID');
    const afterJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    console.log('Deliveries before JUSTID=%d -&gt; after JUSTID=%d (poison counter NEVER advances!)',
      beforeJustId[0][3], afterJustId[0][3]);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>04-xclaim-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Dead worker leaves orphaned entries in PEL ===
XPENDING IDLE &gt;= 80ms -&gt; count=1, owner=worker-dead, deliveries=1

=== 2. Trap: min-idle-time (80ms) &lt; legitimate handler (240ms) ===
Stolen from healthy worker: true | total executions for ORD-902: 2 (DOUBLE EXECUTION!)

=== 3. Side effect: XCLAIM ... JUSTID does not increment deliveries ===
Deliveries before JUSTID=1 -&gt; after JUSTID=1 (poison counter NEVER advances!)</div>
<p>Now implement <code>TODO 1–4</code> in <code>04-xclaim-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 4 Starter: 04-xclaim-fixed.mjs
// Tiến trình quét XAUTOCLAIM đầy đủ, nhịp tim XCLAIM JUSTID cho việc dài, DLQ bằng MULTI, dọn consumer bóng ma &amp; phát lại DLQ (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const DLQ_STREAM = 'labflow:jobs:dead';
const GROUP = 'emailers';
const MAX_DELIVERIES = 3;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs):
//         Trong lúc chạy việc dài (workMs), định kỳ mỗi heartbeatEveryMs gọi
//         XCLAIM &lt;STREAM&gt; &lt;GROUP&gt; &lt;consumer&gt; 0 &lt;entryId&gt; JUSTID để đặt lại idle về 0 mà không tăng deliveries;
//         sau khi xong gọi XACK, dọn interval trong finally, và trả về số nhịp tim đã gửi.
async function runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs) {
  throw new Error('TODO 1: implement runLongJobWithHeartbeat');
}

// TODO 2: Viết moveToDeadLetter(redis, entryId, job, deliveries, reason):
//         Dùng redis.multi():
//           - XADD DLQ_STREAM MAXLEN '~' 1000 '*' ... (giữ các trường gốc + _origId, _deliveries, _failedAt, _reason)
//           - XACK STREAM GROUP entryId  (cắt vòng lặp giao lại trong cùng MULTI!)
async function moveToDeadLetter(redis, entryId, job, deliveries, reason) {
  throw new Error('TODO 2: implement moveToDeadLetter');
}

// TODO 3: Viết sweepOnce(redis, sweeperConsumer, minIdleMs, handler):
//         Lặp XAUTOCLAIM STREAM GROUP sweeperConsumer minIdleMs cursor COUNT 20 cho tới khi nextCursor === '0-0'.
//         Cộng dồn deletedIds.length vào stats.orphanCleaned (mảng thứ 3, Redis 7.0+ tự dọn mục PEL mồ côi).
//         Với mỗi mục đòi được:
//           - Đọc số lần giao hiện tại bằng XPENDING STREAM GROUP id id 1
//           - Nếu deliveries &gt; MAX_DELIVERIES -&gt; gọi moveToDeadLetter(..., 'exceeded_max_deliveries'), tăng deadLettered và continue
//           - Ngược lại thử gọi handler(job); thành công thì XACK và tăng acked, thất bại thì tăng retriedFailed (giữ trong PEL).
//         Trả về { claimed, acked, retriedFailed, deadLettered, orphanCleaned }.
async function sweepOnce(redis, sweeperConsumer, minIdleMs, handler) {
  throw new Error('TODO 3: implement sweepOnce');
}

// TODO 4: Viết replayDeadLetter(redis):
//         Đọc các mục trong DLQ_STREAM (XRANGE - +), sửa poison='0', đẩy lại vào STREAM chính kèm replayedFrom=_origId
//         và XDEL mục đó khỏi DLQ_STREAM trong cùng MULTI; trả về số mục đã phát lại.
async function replayDeadLetter(redis) {
  throw new Error('TODO 4: implement replayDeadLetter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '$', 'MKSTREAM');

    // 1. Việc dài (260ms) gửi nhịp tim mỗi 50ms -&gt; sweeper quét lúc 160ms với minIdle=120ms KHÔNG cướp việc!
    console.log('=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===');
    const longId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-LONG', 'poison', '0');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    const longPromise = runLongJobWithHeartbeat(redis, longId, 'worker-healthy', 260, 50);
    await sleep(160);
    const midSweep = await sweepOnce(redis, 'worker-sweeper', 120, async () =&gt; {});
    const hbCount = await longPromise;
    console.log('Mid-run sweep claimed=%d (must be 0!) | heartbeats sent&gt;=2: %s', midSweep.claimed, hbCount &gt;= 2);

    // 2. Worker chết bỏ lại 3 tình huống: ORD-GOOD, ORD-POISON (poison='1'), và ORD-ORPHAN (bị XDEL khỏi stream)
    console.log('&#92;n=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-GOOD', 'poison', '0');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-POISON', 'poison', '1');
    const orphanId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-ORPHAN', 'poison', '0');

    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    await redis.xdel(STREAM, orphanId);

    const jobHandler = async (job) =&gt; {
      if (job.poison === '1') throw new Error('Malformed JSON payload');
    };

    // 3 vòng quét cách nhau 70ms với minIdle=50ms (deliveries: 1 -&gt; 2 -&gt; 3 -&gt; 4 &gt; MAX_DELIVERIES=3 =&gt; DLQ)
    for (let round = 1; round &lt;= 3; round++) {
      await sleep(70);
      const st = await sweepOnce(redis, 'worker-sweeper', 50, jobHandler);
      console.log('Sweep round %d -&gt; claimed=%d, acked=%d, retriedFailed=%d, deadLettered=%d, orphanCleaned=%d',
        round, st.claimed, st.acked, st.retriedFailed, st.deadLettered, st.orphanCleaned);
    }

    // 3. Kiểm tra DLQ, dọn consumer bóng ma bằng XGROUP DELCONSUMER, và phát lại DLQ sau khi sửa lỗi
    console.log('&#92;n=== 3. Ghost consumer cleanup &amp; DLQ replay ===');
    const dlqLenBefore = await redis.xlen(DLQ_STREAM);
    const dlqEntry = fieldsToObj((await redis.xrange(DLQ_STREAM, '-', '+', 'COUNT', 1))[0][1]);
    console.log('DLQ len=%d | entry orderId=%s, _deliveries=%s, hasOrigId=%s, _reason=%s',
      dlqLenBefore, dlqEntry.orderId, dlqEntry._deliveries, Boolean(dlqEntry._origId), dlqEntry._reason);

    const removedPending = await redis.xgroup('DELCONSUMER', STREAM, GROUP, 'worker-dead');
    const replayed = await replayDeadLetter(redis);
    const replayedBatch = await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of replayedBatch[0][1]) {
      await jobHandler(fieldsToObj(rawFields));
      await redis.xack(STREAM, GROUP, id);
    }
    console.log('DELCONSUMER worker-dead (removed pending)=%d | DLQ replayed=%d | DLQ len after=%d',
      removedPending, replayed, await redis.xlen(DLQ_STREAM));

    // 4. Các con số khoẻ mạnh cuối cùng
    console.log('&#92;n=== 4. Healthy final metrics ===');
    const [g] = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    const pendFinal = await redis.xpending(STREAM, GROUP);
    console.log('XINFO GROUPS -&gt; consumers=%d, pending=%d, lag=%d | XPENDING=%d | DLQ XLEN=%d',
      g.consumers, g.pending, g.lag, pendFinal[0], await redis.xlen(DLQ_STREAM));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing <code>04-xclaim-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===
Mid-run sweep claimed=0 (must be 0!) | heartbeats sent&gt;=2: true

=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===
Sweep round 1 -&gt; claimed=2, acked=1, retriedFailed=1, deadLettered=0, orphanCleaned=1
Sweep round 2 -&gt; claimed=1, acked=0, retriedFailed=1, deadLettered=0, orphanCleaned=0
Sweep round 3 -&gt; claimed=1, acked=0, retriedFailed=0, deadLettered=1, orphanCleaned=0

=== 3. Ghost consumer cleanup &amp; DLQ replay ===
DLQ len=1 | entry orderId=ORD-POISON, _deliveries=4, hasOrigId=true, _reason=exceeded_max_deliveries
DELCONSUMER worker-dead (removed pending)=0 | DLQ replayed=1 | DLQ len after=0

=== 4. Healthy final metrics ===
XINFO GROUPS -&gt; consumers=2, pending=0, lag=0 | XPENDING=0 | DLQ XLEN=0</div>
<p><strong>Done when:</strong> <code>04-xclaim-buggy.mjs</code> reproduces <code>total executions for ORD-902: 2</code> and <code>Deliveries before JUSTID=1 -&gt; after JUSTID=1</code>; <code>04-xclaim-fixed.mjs</code> prints <code>Mid-run sweep claimed=0</code> with <code>heartbeats sent&gt;=2: true</code>, cleans <code>orphanCleaned=1</code> in round 1, moves <code>ORD-POISON</code> to DLQ in round 3 with <code>_deliveries=4</code>, deletes <code>worker-dead</code> cleanly, replays DLQ back to <code>0</code>, and ends at <code>pending=0, lag=0 | XPENDING=0 | DLQ XLEN=0</code>.</p>

<h4>Task 5 — Choosing the right tool: crash loss, pipelined benchmark, RAM capacity math, and durability audit</h4>
<p><strong>Why this step:</strong> Streams win on features, yet picking a messaging transport is really about which failure mode you can live with, how much RAM retention costs, and how much infrastructure your team can operate (<a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Lesson 8.5</a>; see also <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Lesson 1.4 Pipeline</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Lesson 4.1 Lists</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 BullMQ</a>). Just as critical: a Stream is an ordinary Redis key, so running a critical job queue on a Redis server configured with <code>appendonly no</code> or <code>maxmemory-policy allkeys-lru</code> can wipe your entire queue during a crash or memory spike (covered fully in <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Lesson 9.2</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Lesson 9.4</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>05-choose-bench-buggy.mjs</code> to measure real message loss on a simulated crash across 50 jobs (Pub/Sub <code>LOST=30</code>, plain List <code>LPUSH/RPOP</code> <code>LOST=3</code>, Stream <code>LOST=0</code> via PEL) — and then watch <code>allkeys-lru</code> <strong>actually evict</strong> the Stream key live: the script sets <code>CONFIG SET maxmemory 2mb</code> and <code>maxmemory-policy allkeys-lru</code>, writes 16 KB filler cache keys until <code>EXISTS labflow:cmp:stream</code> drops from <code>1</code> (<code>XLEN=50</code>) to <code>0</code> (<code>XLEN=0</code>), and restores the original config in <code>finally</code>. <em>Optional persistence check on your lab container:</em> with <code>appendonly no</code> and no RDB snapshot saved, running <code>docker restart lab8-redis</code> followed by <code>redis-cli XLEN labflow:cmp:stream</code> likewise returns <code>0</code>.</li>
  <li>Save <code>05-choose-bench-fixed.mjs</code> and implement <code>TODO 1–3</code> (<code>measureBytesPerEntry</code>, <code>chooseMessagingTransport</code>, and <code>evaluateDurabilityConfig</code>). The 4-mode benchmark (<code>PUBLISH</code>, <code>LPUSH</code>, sequential <code>XADD</code>, pipelined <code>XADD</code>) and <code>main()</code> test harness are already wired for you, testing the 6 scenarios and 3 durability profiles listed in the tables below using the lab's priority order (extending Lesson 8.5's three questions).</li>
</ol>
<p><strong>Decision matrix scenarios wired in <code>main()</code> (lab priority order: <code>receiverSelfRecovers</code> &rarr; <code>needComplexRouting</code> &rarr; <code>retentionExceedsRam</code> &rarr; <code>needJobQueueFeatures</code> &rarr; <code>multipleIndependentConsumers</code> &rarr; <code>LIST</code>):</strong></p>
<table>
  <thead>
    <tr><th>Scenario</th><th><code>req</code> flags</th><th>Expected</th></tr>
  </thead>
  <tbody>
    <tr><td>L1 cache invalidation (TTL fallback)</td><td><code>receiverSelfRecovers: true</code></td><td><code>PUBSUB</code></td></tr>
    <tr><td>AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)</td><td><code>receiverSelfRecovers: false, needJobQueueFeatures: true</code></td><td><code>BULLMQ</code></td></tr>
    <tr><td>Booking event log (billing + analytics + audit replay)</td><td><code>receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false</code></td><td><code>REDIS_STREAM</code></td></tr>
    <tr><td>30-day IoT telemetry archive (100 GB/month)</td><td><code>receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true</code></td><td><code>KAFKA</code></td></tr>
    <tr><td>Header-based routing to 3 of 11 partner queues</td><td><code>receiverSelfRecovers: false, needComplexRouting: true</code></td><td><code>RABBITMQ</code></td></tr>
    <tr><td>Simple single-worker thumbnail resize (ephemeral)</td><td><code>receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false</code></td><td><code>LIST</code></td></tr>
  </tbody>
</table>
<p><strong>Durability audit profiles wired in <code>main()</code>:</strong></p>
<table>
  <thead>
    <tr><th>Profile name</th><th><code>appendonly</code></th><th><code>appendfsync</code></th><th><code>maxmemoryPolicy</code></th><th>Expected</th></tr>
  </thead>
  <tbody>
    <tr><td>Local ephemeral Redis</td><td>Live <code>CONFIG GET appendonly</code> (<code>no</code>)</td><td>Live <code>CONFIG GET appendfsync</code> (<code>everysec</code>)</td><td>Live <code>CONFIG GET maxmemory-policy</code> (<code>noeviction</code>)</td><td><code>safe=false, issues=1</code></td></tr>
    <tr><td>Shared cache Redis</td><td><code>no</code></td><td><code>everysec</code></td><td><code>allkeys-lru</code></td><td><code>safe=false, issues=2</code></td></tr>
    <tr><td>Dedicated queue Redis</td><td><code>yes</code></td><td><code>everysec</code></td><td><code>noeviction</code></td><td><code>safe=true, issues=0</code></td></tr>
  </tbody>
</table>
<pre><code class="language-javascript">// Task 5 Incident: 05-choose-bench-buggy.mjs
// Chứng minh sự khác biệt mất tin khi worker sập (Pub/Sub vs List vs Stream) &amp; chứng minh trực tiếp allkeys-lru đẩy mất khoá Stream (Bài 8.5)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  let origMaxMem = '0';
  let origPolicy = 'noeviction';
  try {
    await redis.flushdb();
    [, origMaxMem] = await redis.config('GET', 'maxmemory');
    [, origPolicy] = await redis.config('GET', 'maxmemory-policy');

    // 1. Giả lập sự cố worker rớt/chết giữa 50 thông điệp trên 3 cơ chế
    console.log('=== 1. Message loss on worker crash/disconnect (50 jobs each) ===');

    // (a) Pub/Sub: subscriber rớt kết nối giữa chừng -&gt; mọi tin phát trong lúc vắng mặt MẤT VĨNH VIỄN
    let pubsubGot = 0;
    sub.on('message', () =&gt; { pubsubGot++; });
    await sub.subscribe('labflow:cmp:pubsub');
    for (let i = 0; i &lt; 20; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(40);
    await sub.unsubscribe('labflow:cmp:pubsub'); // mô phỏng deploy / rớt kết nối
    for (let i = 20; i &lt; 50; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(30);
    console.log('Pub/Sub  -&gt; sent=50, received=%d, LOST=%d', pubsubGot, 50 - pubsubGot);

    // (b) List (LPUSH/RPOP không dùng LMOVE): worker lấy ra 3 việc rồi sập trước khi xử lý -&gt; 3 việc MẤT VĨNH VIỄN
    for (let i = 0; i &lt; 50; i++) await redis.lpush('labflow:cmp:list', &#96;job:&#36;{i}&#96;);
    let listDone = 0;
    for (let i = 0; i &lt; 47; i++) {
      await redis.rpop('labflow:cmp:list');
      listDone++;
    }
    // Worker lấy ra 3 việc cuối rồi SẬP (không bao giờ xử lý xong)
    for (let i = 0; i &lt; 3; i++) await redis.rpop('labflow:cmp:list');
    const listRemaining = await redis.llen('labflow:cmp:list');
    console.log('List     -&gt; sent=50, done=%d, remainingInQueue=%d, LOST=%d', listDone, listRemaining, 50 - listDone - listRemaining);

    // (c) Stream (XADD/XREADGROUP): worker lấy 3 việc cuối rồi SẬP -&gt; 3 việc CÒN NGUYÊN trong PEL -&gt; 0 việc mất!
    await redis.xgroup('CREATE', 'labflow:cmp:stream', 'workers', '$', 'MKSTREAM');
    for (let i = 0; i &lt; 50; i++) await redis.xadd('labflow:cmp:stream', 'MAXLEN', '~', 1000, '*', 'job', &#96;job:&#36;{i}&#96;);
    let streamDone = 0;
    const first47 = await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 47, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    for (const [id] of first47[0][1]) {
      await redis.xack('labflow:cmp:stream', 'workers', id);
      streamDone++;
    }
    // Worker lấy 3 việc cuối rồi SẬP trước khi XACK
    await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 3, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    const pend = await redis.xpending('labflow:cmp:stream', 'workers');
    console.log('Stream   -&gt; sent=50, done=%d, recoverableInPEL=%d, LOST=%d', streamDone, pend[0], 50 - streamDone - pend[0]);

    // 2. Chứng minh trực tiếp: đặt maxmemory 2mb + allkeys-lru rồi đổ dữ liệu cache -&gt; Redis ĐẨY BAY khoá Stream!
    console.log('&#92;n=== 2. Durability trap: live Stream eviction under allkeys-lru ===');
    const existsBefore = await redis.exists('labflow:cmp:stream');
    const xlenBefore = await redis.xlen('labflow:cmp:stream');
    await redis.config('SET', 'maxmemory', '2mb');
    await redis.config('SET', 'maxmemory-policy', 'allkeys-lru');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    console.log('Current server config -&gt; appendonly=%s, maxmemory=2mb, maxmemory-policy=%s', aof, policy);

    const filler = 'x'.repeat(16384); // 16 KB mỗi khoá cache chia sẻ
    for (let i = 0; i &lt; 600; i++) {
      await redis.set(&#96;labflow:cache:fill:&#36;{i}&#96;, filler);
      if (i % 5 === 0 &amp;&amp; (await redis.exists('labflow:cmp:stream')) === 0) break;
    }
    const existsAfter = await redis.exists('labflow:cmp:stream');
    const xlenAfter = await redis.xlen('labflow:cmp:stream');
    console.log('EXISTS labflow:cmp:stream -&gt; before=%d (XLEN=%d) | after=%d (XLEN=%d) [STREAM KEY EVICTED=%s]',
      existsBefore, xlenBefore, existsAfter, xlenAfter, existsAfter === 0);
  } finally {
    // Khôi phục cấu hình ban đầu để không ảnh hưởng bài sau
    await redis.config('SET', 'maxmemory', origMaxMem).catch(() =&gt; {});
    await redis.config('SET', 'maxmemory-policy', origPolicy).catch(() =&gt; {});
    sub.disconnect();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>05-choose-bench-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Message loss on worker crash/disconnect (50 jobs each) ===
Pub/Sub  -&gt; sent=50, received=20, LOST=30
List     -&gt; sent=50, done=47, remainingInQueue=0, LOST=3
Stream   -&gt; sent=50, done=47, recoverableInPEL=3, LOST=0

=== 2. Durability trap: live Stream eviction under allkeys-lru ===
Current server config -&gt; appendonly=no, maxmemory=2mb, maxmemory-policy=allkeys-lru
EXISTS labflow:cmp:stream -&gt; before=1 (XLEN=50) | after=0 (XLEN=0) [STREAM KEY EVICTED=true]</div>
<p>Now implement <code>TODO 1–3</code> in <code>05-choose-bench-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 5 Starter: 05-choose-bench-fixed.mjs
// Đo thực nghiệm 4 cơ chế, tính dung lượng RAM mỗi mục bằng Lua, bộ phân loại ưu tiên của lab và kiểm toán độ bền (Bài 8.5)
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function benchmarkFourModes(redis, count = 4000) {
  const tPub = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.publish('labflow:bench:ps', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const pubMs = performance.now() - tPub;

  const tList = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.lpush('labflow:bench:list', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const listMs = performance.now() - tList;
  const listMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:list', 'SAMPLES', '0');

  const tStr = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.xadd('labflow:bench:stream1', '*', 'id', String(i), 'room', 'A101');
  }
  const strMs = performance.now() - tStr;
  const strMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream1', 'SAMPLES', '0');

  const tPipe = performance.now();
  for (let start = 0; start &lt; count; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; count; i++) {
      pipe.xadd('labflow:bench:stream2', '*', 'id', String(i), 'room', 'A101');
    }
    await pipe.exec();
  }
  const pipeMs = performance.now() - tPipe;
  const pipeMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream2', 'SAMPLES', '0');

  return { count, pubMs, listMs, listMem, strMs, strMem, pipeMs, pipeMem };
}

// TODO 1: Viết measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) dùng EVAL đúng như Bài 8.5:
//         "return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])"
//         Trả về { memBytes, len, bytesPerEntry, oneHourGB, oneDayGB } cho lưu lượng eventsPerSec sự kiện/giây.
async function measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) {
  throw new Error('TODO 1: implement measureBytesPerEntry');
}

// TODO 2: Viết chooseMessagingTransport(req) theo đúng thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi Bài 8.5):
//         1) receiverSelfRecovers         -&gt; 'PUBSUB'
//         2) needComplexRouting           -&gt; 'RABBITMQ'
//         3) retentionExceedsRam          -&gt; 'KAFKA'   (kiểm trước Stream để ca nhiều consumer nhưng vượt RAM đi sang Kafka)
//         4) needJobQueueFeatures         -&gt; 'BULLMQ'
//         5) multipleIndependentConsumers -&gt; 'REDIS_STREAM'
//         6) còn lại                      -&gt; 'LIST'
function chooseMessagingTransport(req) {
  throw new Error('TODO 2: implement chooseMessagingTransport');
}

// TODO 3: Viết evaluateDurabilityConfig({ appendonly, appendfsync, maxmemoryPolicy }):
//         An toàn cho hàng đợi không được mất tin chỉ khi:
//         - appendonly === 'yes'
//         - maxmemoryPolicy === 'noeviction'
//         - appendfsync là 'everysec' hoặc 'always' (khi appendonly === 'yes')
//         Trả về { safe: boolean, issues: string[] }
function evaluateDurabilityConfig(cfg) {
  throw new Error('TODO 3: implement evaluateDurabilityConfig');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Đo thực nghiệm 4 cơ chế trên cùng 4.000 thông điệp
    console.log('=== 1. Live benchmark (4,000 messages) ===');
    const b = await benchmarkFourModes(redis, 4000);
    const rate = (ms) =&gt; Math.round((b.count / ms) * 1000);
    console.log('pubsub  (PUBLISH)        %d msgs  %dms  %d/s  mem=0B', b.count, Math.round(b.pubMs), rate(b.pubMs));
    console.log('list    (LPUSH)          %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.listMs), rate(b.listMs), b.listMem);
    console.log('stream  (XADD)           %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.strMs), rate(b.strMs), b.strMem);
    console.log('stream  (pipelined XADD) %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.pipeMs), rate(b.pipeMs), b.pipeMem);
    console.log('Pipelined XADD faster than sequential XADD:', b.pipeMs &lt; b.strMs);

    // 2. Phép tính dung lượng RAM bằng Lua (MEMORY USAGE / XLEN)
    console.log('&#92;n=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===');
    const cap = await measureBytesPerEntry(redis, 'labflow:bench:stream2', 5000);
    console.log('XLEN=%d, MEMORY_USAGE=%dB -&gt; ~%d bytes/entry', cap.len, cap.memBytes, cap.bytesPerEntry);
    console.log('At 5,000 events/s -&gt; 1h=%s GB (Redis Streams OK), 24h=%s GB (Kafka or short-TTL + R2 archive)',
      cap.oneHourGB.toFixed(2), cap.oneDayGB.toFixed(2));

    // 3. Phân loại 6 yêu cầu thật của LabFlow &amp; cuongthai.com
    console.log('&#92;n=== 3. Transport decision matrix (6 real scenarios) ===');
    const scenarios = [
      { name: 'L1 cache invalidation (TTL fallback)', req: { receiverSelfRecovers: true } },
      { name: 'AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)', req: { receiverSelfRecovers: false, needJobQueueFeatures: true } },
      { name: 'Booking event log (billing + analytics + audit replay)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false } },
      { name: '30-day IoT telemetry archive (100 GB/month)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true } },
      { name: 'Header-based routing to 3 of 11 partner queues', req: { receiverSelfRecovers: false, needComplexRouting: true } },
      { name: 'Simple single-worker thumbnail resize (ephemeral)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false } },
    ];
    for (const s of scenarios) {
      console.log('%s -&gt; %s', s.name.padEnd(60), chooseMessagingTransport(s.req));
    }

    // 4. Kiểm toán độ bền cấu hình Redis (Local từ CONFIG GET, Shared cache, Dedicated queue)
    console.log('&#92;n=== 4. Pre-flight durability audit ===');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, fsync] = await redis.config('GET', 'appendfsync');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    const currentAudit = evaluateDurabilityConfig({ appendonly: aof, appendfsync: fsync, maxmemoryPolicy: policy });
    const cacheRedisAudit = evaluateDurabilityConfig({ appendonly: 'no', appendfsync: 'everysec', maxmemoryPolicy: 'allkeys-lru' });
    const prodQueueAudit = evaluateDurabilityConfig({ appendonly: 'yes', appendfsync: 'everysec', maxmemoryPolicy: 'noeviction' });
    console.log('Local ephemeral Redis -&gt; safe=%s, issues=%d', currentAudit.safe, currentAudit.issues.length);
    console.log('Shared cache Redis    -&gt; safe=%s, issues=%d', cacheRedisAudit.safe, cacheRedisAudit.issues.length);
    console.log('Dedicated queue Redis -&gt; safe=%s, issues=%d', prodQueueAudit.safe, prodQueueAudit.issues.length);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing <code>05-choose-bench-fixed.mjs</code> (measured on authoring machine — macOS arm64, Node v26.8.1, Redis 8.2.2; your millisecond/rate numbers and exact byte count will differ slightly):</strong></p>
<div class="out">=== 1. Live benchmark (4,000 messages) ===
pubsub  (PUBLISH)        4000 msgs  156ms  25600/s  mem=0B
list    (LPUSH)          4000 msgs  136ms  29306/s  mem=108040B
stream  (XADD)           4000 msgs  132ms  30401/s  mem=97608B
stream  (pipelined XADD) 4000 msgs  13ms  312489/s  mem=94792B
Pipelined XADD faster than sequential XADD: true

=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===
XLEN=4000, MEMORY_USAGE=94792B -&gt; ~23 bytes/entry
At 5,000 events/s -&gt; 1h=0.41 GB (Redis Streams OK), 24h=9.94 GB (Kafka or short-TTL + R2 archive)

=== 3. Transport decision matrix (6 real scenarios) ===
L1 cache invalidation (TTL fallback)                         -&gt; PUBSUB
AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit) -&gt; BULLMQ
Booking event log (billing + analytics + audit replay)       -&gt; REDIS_STREAM
30-day IoT telemetry archive (100 GB/month)                  -&gt; KAFKA
Header-based routing to 3 of 11 partner queues               -&gt; RABBITMQ
Simple single-worker thumbnail resize (ephemeral)            -&gt; LIST

=== 4. Pre-flight durability audit ===
Local ephemeral Redis -&gt; safe=false, issues=1
Shared cache Redis    -&gt; safe=false, issues=2
Dedicated queue Redis -&gt; safe=true, issues=0</div>
<p><em>Honest reading of the memory column:</em> When all 4,000 unread entries sit in memory simultaneously, a Stream's radix listpack compresses repeated field names tightly (<code>94,792 B</code> here vs <code>108,040 B</code> for 4,000 JSON strings in a List). The ~3.5x memory gap in <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Lesson 8.5</a>'s live-consumer benchmark (<code>+38 MB</code> for Stream vs <code>+11 MB</code> for List) appears once workers are running: <code>RPOP</code> frees List items immediately as they are consumed, whereas a Stream retains history for replay until <code>MAXLEN ~</code> trims old macro-nodes. Also note that Redis truncates Lua floating-point returns to integers: <code>94,792 / 4,000 = 23.70</code> bytes/entry becomes <code>23</code> (nearly 24 B real), so <code>0.41 GB</code> (1h) and <code>9.94 GB</code> (24h) slightly underestimate the true <code>~0.43 GB</code> and <code>~10.24 GB</code>.</p>
<p><strong>Done when:</strong> <code>05-choose-bench-buggy.mjs</code> proves <code>Pub/Sub LOST=30</code>, <code>List LOST=3</code>, <code>Stream LOST=0</code>, and live Stream eviction under <code>allkeys-lru</code> (<code>EXISTS labflow:cmp:stream</code> drops from <code>1</code> to <code>0</code>, <code>[STREAM KEY EVICTED=true]</code>); <code>05-choose-bench-fixed.mjs</code> proves <code>Pipelined XADD faster than sequential XADD: true</code>, computes non-zero bytes/entry via Lua, classifies all 6 scenarios exactly (<code>PUBSUB</code>, <code>BULLMQ</code>, <code>REDIS_STREAM</code>, <code>KAFKA</code>, <code>RABBITMQ</code>, <code>LIST</code>), and flags both <code>Local ephemeral Redis</code> and <code>Shared cache Redis</code> as <code>safe=false</code> while approving <code>Dedicated queue Redis</code> (<code>safe=true</code>).</p>

<h4>Task 6 — Incident troubleshooting: audit a 2 AM LabFlow PR with four hidden Chapter 8 bugs</h4>
<p><strong>Why this step:</strong> On the job you rarely write messaging code from a blank file — you review a teammate's PR or debug a broken worker at 2 AM. This script bundles four real Chapter 8 defects (one from each core area: Pub/Sub socket sharing, unbounded Stream growth, <code>finally</code> ACK + non-idempotency, and missing DLQ cap + durability gate). All four checks start failing (<code>0/4 passed</code>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>06-incident-pr-audit.mjs</code> as-is and verify it prints <code>AUDIT RESULT: 0/4 passed</code>.</li>
  <li>Read the four failing check outputs carefully, diagnose the root cause of each bug, and patch all four functions directly inside <code>06-incident-pr-audit.mjs</code> until every check passes (<code>4/4 passed</code>).</li>
</ol>
<pre><code class="language-javascript">// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
// Một PR vội lúc 2 giờ sáng gom 4 lỗi âm thầm của Chương 8 — hãy chẩn đoán và sửa cả 4 để đạt 4/4 passed!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// BUG 1 (Bài 8.1): Đăng ký Pub/Sub ngay trên kết nối chính -&gt; gọi GET bị ném lỗi subscriber mode!
//                  Và không PUBLISH lên chính &#96;channel&#96; trước khi có ai subscribe để bắt kết quả thật = 0.
async function subscribeAndReadBuggy(mainRedis, channel, cacheKey) {
  await mainRedis.subscribe(channel);
  const val = await mainRedis.get(cacheKey); // NỔ: subscriber mode!
  const receivers = await mainRedis.publish(channel, 'ping');
  return { val, receivers, liveReceivers: 0, warnedNoListeners: false };
}

// BUG 2 (Bài 8.2): Ghi stream KHÔNG có trần MAXLEN ~ mà định dọn từng mục bằng XDEL -&gt; stream phình vượt trần!
async function appendBoundedBuggy(redis, streamKey, maxLen, totalEvents) {
  for (let i = 0; i &lt; totalEvents; i++) {
    await redis.xadd(streamKey, '*', 'seq', String(i));
  }
  return await redis.xlen(streamKey);
}

// BUG 3 (Bài 8.3): Worker ack trong finally (nuốt lỗi) + handler không lặp-lại-vô-hại (trừ 2 lần khi giao lại)
async function processEntryBuggy(redis, stream, group, id, job, ledger) {
  try {
    if (job.fail === '1') throw new Error('downstream error');
    ledger.charged += Number(job.amount);
    if (job.crashBeforeAck === '1') throw new Error('crash before ack');
  } finally {
    // BUG: luôn XACK kể cả khi ném lỗi!
    await redis.xack(stream, group, id);
  }
}

// BUG 4 (Bài 8.4 &amp; 8.5): Sweeper không có trần MAX_DELIVERIES -&gt; không đẩy mục độc sang DLQ + bỏ qua kiểm độ bền
async function sweepPoisonBuggy(redis, stream, dlqStream, group, minIdleMs, maxDeliveries) {
  const [, entries] = await redis.xautoclaim(stream, group, 'sweeper', minIdleMs, '0-0', 'COUNT', 10);
  return { movedToDlq: 0, claimed: entries.length };
}

function isQueueRedisSafeBuggy(_cfg) {
  // BUG: luôn trả true, bỏ qua appendonly và maxmemory-policy!
  return true;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1 (8.1): PUBLISH lên chính &#96;pr8:ch&#96; trước khi có ai subscribe trả receivers===0,
    //                sau đó duplicate() subscribe &#96;pr8:ch&#96; mà mainRedis vẫn GET được 'A101' và PUBLISH lại trả 1
    await peer.set('pr8:room', 'A101');
    let c1Ok = false;
    let c1Msg = '';
    try {
      const r1 = await subscribeAndReadBuggy(redis, 'pr8:ch', 'pr8:room');
      c1Ok = r1.val === 'A101' &amp;&amp; r1.receivers === 0 &amp;&amp; r1.liveReceivers === 1 &amp;&amp; r1.warnedNoListeners === true;
      c1Msg = &#96;val=&#36;{r1.val}, receivers=&#36;{r1.receivers}, liveReceivers=&#36;{r1.liveReceivers}, warnedNoListeners=&#36;{r1.warnedNoListeners}&#96;;
    } catch (e) {
      c1Msg = &#96;threw "&#36;{e.message}"&#96;;
    }
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (8.1 duplicate() &amp; PUBLISH=0): &#36;{c1Msg}&#96;);
    if (c1Ok) passed++;

    // Check 2 (8.2): Stream luôn bị chặn bằng MAXLEN ~ ngay khi XADD (chấp nhận sai số nút radix ~500 cho trần 500 trên 2000 mục)
    const len2 = await appendBoundedBuggy(peer, 'pr8:events', 500, 2000);
    const c2Ok = len2 &gt;= 500 &amp;&amp; len2 &lt;= 1000;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=&#36;{len2} (expected ~500..1000, not 2000)&#96;);
    if (c2Ok) passed++;

    // Check 3 (8.3): Lỗi vẫn ở trong PEL (không ack trong finally) &amp; giao lại không trừ tiền 2 lần
    await peer.xgroup('CREATE', 'pr8:orders', 'billing', '$', 'MKSTREAM');
    const failId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '1', 'crashBeforeAck', '0');
    const crashId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '0', 'crashBeforeAck', '1');
    const batch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 2, 'STREAMS', 'pr8:orders', '&gt;');
    const ledger = { charged: 0 };
    for (const [id, raw] of batch[0][1]) {
      const job = {};
      for (let i = 0; i &lt; raw.length; i += 2) job[raw[i]] = raw[i + 1];
      try {
        await processEntryBuggy(peer, 'pr8:orders', 'billing', id, job, ledger);
      } catch {}
    }
    // Khởi động lại vét '0' cho crashId (lần này không sập nữa)
    const retryBatch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 5, 'STREAMS', 'pr8:orders', '0');
    const retryIds = retryBatch ? retryBatch[0][1].map(([id]) =&gt; id) : [];
    if (retryIds.includes(crashId)) {
      await processEntryBuggy(peer, 'pr8:orders', 'billing', crashId, { amount: '50', fail: '0', crashBeforeAck: '0' }, ledger);
    }
    const pendAfter3 = await peer.xpending('pr8:orders', 'billing');
    const failStillPending = retryIds.includes(failId) &amp;&amp; pendAfter3[0] === 1;
    const c3Ok = failStillPending &amp;&amp; ledger.charged === 50;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=&#36;{failStillPending}, charged=&#36;{ledger.charged} (expected 50)&#96;);
    if (c3Ok) passed++;

    // Check 4 (8.4 &amp; 8.5): Đẩy mục độc (deliveries &gt; 2) vào DLQ + XACK và chặn cấu hình allkeys-lru / appendonly=no
    await peer.xgroup('CREATE', 'pr8:dlqtest', 'g1', '$', 'MKSTREAM');
    const poisonId = await peer.xadd('pr8:dlqtest', '*', 'job', 'bad-json');
    await peer.xreadgroup('GROUP', 'g1', 'dead-w', 'COUNT', 1, 'STREAMS', 'pr8:dlqtest', '&gt;'); // delivery 1
    await sleep(40);
    await peer.xclaim('pr8:dlqtest', 'g1', 'w2', 20, poisonId); // delivery 2
    await sleep(40);
    const sw = await sweepPoisonBuggy(peer, 'pr8:dlqtest', 'pr8:dlqtest:dead', 'g1', 20, 2); // delivery 3 &gt; 2 -&gt; DLQ!
    const dlqLen = await peer.xlen('pr8:dlqtest:dead');
    const dlqPend = (await peer.xpending('pr8:dlqtest', 'g1'))[0];
    const cfgBlocksBad = isQueueRedisSafeBuggy({ appendonly: 'no', maxmemoryPolicy: 'allkeys-lru' }) === false;
    const cfgAllowsGood = isQueueRedisSafeBuggy({ appendonly: 'yes', maxmemoryPolicy: 'noeviction' }) === true;
    const c4Ok = sw.movedToDlq === 1 &amp;&amp; dlqLen === 1 &amp;&amp; dlqPend === 0 &amp;&amp; cfgBlocksBad &amp;&amp; cfgAllowsGood;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=&#36;{sw.movedToDlq}, dlqLen=&#36;{dlqLen}, pending=&#36;{dlqPend}, cfgGuard=&#36;{cfgBlocksBad &amp;&amp; cfgAllowsGood}&#96;);
    if (c4Ok) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    redis.disconnect();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Initial broken output (<code>0/4 passed</code>):</strong></p>
<div class="out">[FAIL] Check 1 (8.1 duplicate() &amp; PUBLISH=0): threw "Connection in subscriber mode, only subscriber commands may be used"
[FAIL] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=2000 (expected ~500..1000, not 2000)
[FAIL] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=false, charged=50 (expected 50)
[FAIL] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=0, dlqLen=0, pending=1, cfgGuard=false

AUDIT RESULT: 0/4 passed</div>
<p><strong>Expected output after fixing all four bugs:</strong></p>
<div class="out">[PASS] Check 1 (8.1 duplicate() &amp; PUBLISH=0): val=A101, receivers=0, liveReceivers=1, warnedNoListeners=true
[PASS] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=500 (expected ~500..1000, not 2000)
[PASS] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=true, charged=50 (expected 50)
[PASS] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=1, dlqLen=1, pending=0, cfgGuard=true

AUDIT RESULT: 4/4 passed</div>
<p><strong>Done when:</strong> Your patched <code>06-incident-pr-audit.mjs</code> prints <code>[PASS]</code> for all four checks and finishes with <code>AUDIT RESULT: 4/4 passed</code> (no test assertions altered).</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Shrinking a Stream with <code>XDEL</code> and trusting <code>XLEN</code> while RAM keeps climbing.</strong> Symptom: <code>XLEN</code> drops steadily after workers delete processed messages, yet Redis RAM hits 90% and triggers eviction or OOM. Cause: Redis Streams pack many entries into contiguous radix-tree macro-nodes; <code>XDEL</code> only marks a tombstone in place and releases zero bytes until every entry in that macro-node is gone (you proved <code>delta=0 bytes</code> across 2,000 scattered deletes in Task 2). Fix: Always pass <code>MAXLEN ~ N</code> or <code>MINID</code> directly on <code>XADD</code>, or run incremental <code>XTRIM ... LIMIT</code> loops that drop whole macro-nodes from the head.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>min-idle-time</code> too short and leaving poison messages uncapped.</strong> Symptom: Under load spikes, valid slow jobs execute twice concurrently (duplicate emails or double deductions), and a single malformed payload locks up worker slots forever. Cause: <code>XPENDING</code> idle time counts from delivery time, not from whether the worker is alive; if <code>min-idle-time</code> is shorter than a slow legitimate handler, the sweeper steals live work and amplifies load. Meanwhile, an uncapped retry loop or a sweeper using <code>XCLAIM ... JUSTID</code> prevents the delivery counter from triggering a dead-letter move. Fix: Set <code>min-idle-time</code> to 5–10x your measured p99 handler duration, send <code>XCLAIM ... JUSTID</code> heartbeats from genuinely long jobs, enforce <code>MAX_DELIVERIES</code>, and atomically move poison items to a capped DLQ via <code>MULTI(XADD dead + XACK)</code>.</p></div>
<ul>
  <li><strong>Calling <code>subscribe()</code> on the shared application Redis client:</strong> <em>Symptom:</em> Unrelated HTTP routes start throwing <code>Connection in subscriber mode, only subscriber commands may be used</code>. <em>Cause:</em> Under RESP2, a subscribed connection is locked to Pub/Sub commands. <em>Fix:</em> Always create a dedicated subscriber socket via <code>redis.duplicate()</code> (and a dedicated socket for blocking <code>XREAD</code>/<code>XREADGROUP BLOCK</code> as well).</li>
  <li><strong>Calling <code>XACK</code> inside a <code>finally</code> block (or passing <code>NOACK</code>):</strong> <em>Symptom:</em> Downstream SMTP or DB timeouts occur, logs show errors, yet <code>XPENDING</code> is <code>0</code> and those bookings vanish forever. <em>Cause:</em> Acknowledging on failure removes the entry from the PEL so neither startup recovery nor the sweeper can retry it. <em>Fix:</em> Call <code>XACK</code> strictly after the handler succeeds; leave failures in the PEL.</li>
  <li><strong>Random UUID consumer names on every pod restart:</strong> <em>Symptom:</em> <code>XINFO CONSUMERS</code> accumulates thousands of dead entries and workers never recover their own pre-crash work via <code>drain('0')</code>. <em>Cause:</em> A new UUID creates a brand-new consumer while the old one's pending entries sit abandoned until swept. <em>Fix:</em> Use stable consumer IDs (<code>POD_NAME</code> / container hostname) and clean retired consumers with <code>XGROUP DELCONSUMER</code> once their pending count reaches <code>0</code>.</li>
  <li><strong>Running a critical Stream on a cache-configured Redis:</strong> <em>Symptom:</em> After a traffic burst or crash, the entire job queue disappears overnight. <em>Cause:</em> Streams are normal keys — <code>allkeys-lru</code> evicts them when RAM fills, and <code>appendonly no</code> loses writes since the last RDB snapshot. <em>Fix:</em> Run queues on a dedicated Redis instance with <code>appendonly yes</code>, <code>appendfsync everysec</code> (or <code>always</code>), and <code>maxmemory-policy noeviction</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open hints one layer at a time only when stuck.</p>
<details><summary>Hint 1 — Mental model and direction</summary>
<ul>
  <li><strong>Task 1:</strong> Never share a socket between Pub/Sub and normal commands. Use <code>mainClient.duplicate()</code> for every subscriber, and remember <code>pmessage</code> fires for <code>psubscribe</code> while <code>smessage</code> fires for <code>ssubscribe</code>.</li>
  <li><strong>Task 2:</strong> In <code>ioredis</code>, <code>xadd(key, 'MAXLEN', '~', 1000, '*', field, val...)</code> caps on write; <code>xread('BLOCK', ms, 'STREAMS', key, '$')</code> must run on a separate connection; <code>xtrim(key, 'MAXLEN', '~', 5000, 'LIMIT', 5000)</code> returns the count removed in one step, so loop until it returns <code>0</code>.</li>
  <li><strong>Task 3:</strong> Think in two phases for every worker: startup recovery (<code>'0'</code>) first, then steady-state new entries (<code>'&gt;'</code>). Separate "work succeeded" from "ACK sent" using <code>SET labflow:done:&lt;id&gt; 1 EX 86400 NX</code>.</li>
  <li><strong>Task 4:</strong> Keep three concerns separate: heartbeats (<code>XCLAIM ... JUSTID</code> with min-idle <code>0</code> on the worker's own entry), sweeping (<code>XAUTOCLAIM</code> cursor loop), and DLQ routing (<code>MULTI</code> combining <code>XADD</code> + <code>XACK</code>).</li>
  <li><strong>Task 5 &amp; 6:</strong> Follow the lab's priority order (extending the three questions in Lesson 8.5): self-recover? &rarr; Pub/Sub; complex routing? &rarr; RabbitMQ; retention &gt; RAM? &rarr; Kafka (checked before Stream so a multi-consumer stream whose retention exceeds RAM routes to Kafka); full job queue features? &rarr; BullMQ; multiple consumers / replay? &rarr; Stream; else List. In Task 6, Check 1 requires publishing to the actual <code>channel</code> <em>before</em> subscribing (getting real <code>receivers === 0</code>), then subscribing on <code>mainRedis.duplicate()</code> so <code>mainRedis.get(cacheKey)</code> succeeds and a follow-up <code>PUBLISH</code> returns <code>1</code>; Check 3 tests both non-<code>finally</code> ACK <em>and</em> idempotency.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact ioredis signatures and return shapes</summary>
<ul>
  <li><strong>Sharded Pub/Sub (Task 1):</strong> <code>await shardSub.ssubscribe('labflow:shard:room1')</code>, listen with <code>shardSub.on('smessage', (ch, msg) =&gt; ...)</code>, publish with <code>await mainClient.spublish(...)</code>, inspect with <code>await mainClient.call('PUBSUB', 'SHARDCHANNELS', 'labflow:*')</code>.</li>
  <li><strong>XREAD / XREADGROUP shape (Tasks 2–3):</strong> Returns <code>null</code> on timeout, or <code>[[streamName, [[id, [k1, v1, k2, v2]], ...]]]</code>. Notice <code>XREADGROUP</code> with <code>'0'</code> does not need <code>BLOCK</code> — it returns the consumer's current PEL immediately.</li>
  <li><strong>XAUTOCLAIM &amp; XPENDING shape (Task 4):</strong> <code>const [nextCursor, entries, deletedIds = []] = await redis.xautoclaim(STREAM, GROUP, consumer, minIdleMs, cursor, 'COUNT', 20)</code>. And <code>const rows = await redis.xpending(STREAM, GROUP, id, id, 1)</code> returns <code>[[id, owner, idleMs, deliveries]]</code> where <code>rows[0][3]</code> is the delivery count.</li>
  <li><strong>Lua capacity formula (Task 5):</strong> <code>await redis.eval("return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])", 1, streamKey)</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution snippets for the trickiest pieces</summary>
<pre><code class="language-javascript">// Task 3 — Idempotent handler + safe ACK (never inside finally)
// Caveat: setting a standalone Redis dedup key before the side effect only guards against
// crashes AFTER the side effect (right before XACK). For true atomicity, place the dedup
// UNIQUE constraint and the state write inside the same DB transaction (or use an API idempotency key).
const claimed = await ackClient.set(&#96;labflow:done:&#36;{id}&#96;, '1', 'EX', 86400, 'NX');
if (claimed !== null) {
  ledger.credits -= Number(job.fee);
}
await ackClient.xack(STREAM, group, id);

// Task 4 — Atomic DLQ transfer inside MULTI (prevents gap between copy and ACK)
await redis
  .multi()
  .xadd(DLQ_STREAM, 'MAXLEN', '~', 1000, '*', ...flatFields, '_origId', id, '_deliveries', String(deliveries))
  .xack(STREAM, GROUP, id)
  .exec();

// Task 6 — Durability gate
function isQueueRedisSafeFixed({ appendonly, maxmemoryPolicy }) {
  return appendonly === 'yes' &amp;&amp; maxmemoryPolicy === 'noeviction';
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Pub/Sub isolation, inspection, L1 invalidation &amp; sharded Pub/Sub (8.1)</td><td>1.5</td><td><code>01-pubsub-buggy.mjs</code> reproduces all 3 bugs; <code>01-pubsub-fixed.mjs</code> reads <code>open</code> on <code>mainClient</code>, clears both L1 caches, and receives <code>smessage</code> via <code>SPUBLISH</code>.</td></tr>
    <tr><td>Task 2 — Bounded Stream, live XREAD BLOCK, replay &amp; XTRIM vs XDEL (8.2)</td><td>1.5</td><td><code>02-stream-buggy.mjs</code> shows <code>delta=0 bytes</code> on scattered <code>XDEL</code>; <code>02-stream-fixed.mjs</code> replays 2 items after <code>id2</code>, frees real RAM via <code>XTRIM LIMIT</code>, and trims with <code>MINID</code>.</td></tr>
    <tr><td>Task 3 — Multi-group fan-out, startup <code>0</code> drain, no-finally ACK &amp; idempotency (8.3)</td><td>2</td><td><code>03-group-fixed.mjs</code> shows <code>Overlap: 0</code> in <code>fulfillment</code>, all 6 items in <code>audit</code>, <code>dedupSkipped=1</code> with <code>credits=25</code>, and accurate <code>XINFO GROUPS</code> <code>lag</code>/<code>pending</code>.</td></tr>
    <tr><td>Task 4 — JUSTID heartbeat, XAUTOCLAIM sweeper, atomic DLQ &amp; replay (8.4)</td><td>2</td><td><code>04-xclaim-fixed.mjs</code> shows <code>Mid-run sweep claimed=0</code>, <code>orphanCleaned=1</code>, <code>deadLettered=1</code> with <code>_deliveries=4</code>, <code>DELCONSUMER</code> cleanup, and final <code>pending=0, lag=0, DLQ XLEN=0</code>.</td></tr>
    <tr><td>Task 5 — Crash comparison, 4-mode benchmark, Lua capacity math &amp; durability audit (8.5)</td><td>1.5</td><td><code>05-choose-bench-buggy.mjs</code> shows <code>Stream LOST=0</code>; <code>05-choose-bench-fixed.mjs</code> proves pipelined speedup, computes bytes/entry, classifies 6/6 scenarios, and audits durability configs.</td></tr>
    <tr><td>Task 6 — 2 AM PR incident audit (all 4 Chapter 8 bugs fixed)</td><td>1.5</td><td><code>06-incident-pr-audit.mjs</code> goes from <code>AUDIT RESULT: 0/4 passed</code> to <code>AUDIT RESULT: 4/4 passed</code> with unmodified test checks.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 incident scripts and 6 solution scripts run cleanly against local Redis 7.4+ with exit code <code>0</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are all six complete reference solutions and their verbatim real-run outputs from Redis 8.2.2 + Node v26.8.1 + <code>ioredis</code> 5.11.1, with explanations of why each design choice matters.</p>

<h4>Solution 1 — <code>01-pubsub-fixed.mjs</code></h4>
<p><strong>Why:</strong> Calling <code>mainClient.duplicate()</code> isolates every subscriber onto its own TCP socket so RESP2 subscriber mode never disrupts normal <code>GET</code>/<code>SET</code>/<code>PUBLISH</code> traffic. L1 cache invalidation is an ideal Pub/Sub workload because every cached entry carries a 60-second TTL fallback — even if a server restarts and misses one invalidation packet, it self-heals when the TTL expires. Using <code>SSUBSCRIBE</code>/<code>SPUBLISH</code> hashes the channel name to a single slot so traffic scales linearly if LabFlow ever moves to Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Lesson 11.4</a>).</p>
<pre><code class="language-javascript">// Task 1 Solution: 01-pubsub-fixed.mjs
// Kiến trúc Pub/Sub chuẩn cho LabFlow: tách kết nối bằng duplicate(), soi kênh, vô hiệu cache L1 và SPUBLISH (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const mainClient = new Redis({ host: '127.0.0.1', port: PORT });
  const app1Sub = mainClient.duplicate();
  const app2Sub = mainClient.duplicate();
  const shardSub = mainClient.duplicate();

  try {
    await mainClient.flushdb();
    await mainClient.set('labflow:room:A101', 'open', 'EX', 60);

    // Bộ đệm cục bộ L1 trên 2 máy ứng dụng Express (TTL 60s đỡ lưng nếu lỡ 1 tin vô hiệu hoá)
    const app1Cache = new Map([['room:A101', 'open']]);
    const app2Cache = new Map([['room:A101', 'open']]);
    const patternEvents = [];
    const shardEvents = [];

    app1Sub.on('message', (channel, message) =&gt; {
      if (channel === 'labflow:cache:invalidate') app1Cache.delete(message);
    });
    app1Sub.on('pmessage', (pattern, channel, message) =&gt; {
      patternEvents.push(&#96;&#36;{pattern}|&#36;{channel}=&#36;{message}&#96;);
    });
    app2Sub.on('message', (channel, message) =&gt; {
      if (channel === 'labflow:cache:invalidate') app2Cache.delete(message);
    });
    shardSub.on('smessage', (channel, message) =&gt; {
      shardEvents.push(&#96;&#36;{channel}=&#36;{message}&#96;);
    });

    await app1Sub.subscribe('labflow:cache:invalidate');
    await app1Sub.psubscribe('labflow:room:*');
    await app2Sub.subscribe('labflow:cache:invalidate');
    await shardSub.ssubscribe('labflow:shard:room1');

    // 1. Kết nối chính vẫn chạy GET/SET bình thường nhờ tách kết nối
    const roomVal = await mainClient.get('labflow:room:A101');
    console.log('=== 1. Main connection stays healthy ===');
    console.log('GET labflow:room:A101 on mainClient:', roomVal);

    // 2. Soi trạng thái kênh trước khi phát
    const channels = await mainClient.call('PUBSUB', 'CHANNELS', 'labflow:*');
    const numsub = await mainClient.call('PUBSUB', 'NUMSUB', 'labflow:cache:invalidate', 'labflow:empty');
    const numpat = await mainClient.call('PUBSUB', 'NUMPAT');
    console.log('&#92;n=== 2. PUBSUB inspection ===');
    console.log('PUBSUB CHANNELS:', JSON.stringify(channels));
    console.log('PUBSUB NUMSUB:', JSON.stringify(numsub));
    console.log('PUBSUB NUMPAT:', numpat);

    // 3. Dùng Pub/Sub đúng chỗ: vô hiệu hoá cache L1 &amp; thông báo phòng theo mẫu
    const invCount = await mainClient.publish('labflow:cache:invalidate', 'room:A101');
    const patCount = await mainClient.publish('labflow:room:A101', 'maintenance');
    const emptyCount = await mainClient.publish('labflow:empty', 'ping');
    await sleep(60);
    console.log('&#92;n=== 3. Cache invalidation &amp; pattern fan-out ===');
    console.log('PUBLISH receivers -&gt; invalidate=%d, pattern=%d, empty=%d', invCount, patCount, emptyCount);
    console.log('L1 cache has room:A101 -&gt; app1=%s, app2=%s', app1Cache.has('room:A101'), app2Cache.has('room:A101'));
    console.log('Pattern events:', JSON.stringify(patternEvents));

    // 4. Sharded Pub/Sub (Redis 7.0+): băm kênh về đúng slot trong Cluster
    const shardChannels = await mainClient.call('PUBSUB', 'SHARDCHANNELS', 'labflow:*');
    const shardNumSub = await mainClient.call('PUBSUB', 'SHARDNUMSUB', 'labflow:shard:room1');
    const spubCount = await mainClient.spublish('labflow:shard:room1', 'sensor:temp=26.4');
    await sleep(60);
    console.log('&#92;n=== 4. Sharded Pub/Sub (Redis 7.0+) ===');
    console.log('PUBSUB SHARDCHANNELS:', JSON.stringify(shardChannels));
    console.log('PUBSUB SHARDNUMSUB:', JSON.stringify(shardNumSub));
    console.log('SPUBLISH receivers:', spubCount);
    console.log('Shard events:', JSON.stringify(shardEvents));
  } finally {
    app1Sub.disconnect();
    app2Sub.disconnect();
    shardSub.disconnect();
    await mainClient.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Main connection stays healthy ===
GET labflow:room:A101 on mainClient: open

=== 2. PUBSUB inspection ===
PUBSUB CHANNELS: ["labflow:cache:invalidate"]
PUBSUB NUMSUB: ["labflow:cache:invalidate",2,"labflow:empty",0]
PUBSUB NUMPAT: 1

=== 3. Cache invalidation &amp; pattern fan-out ===
PUBLISH receivers -&gt; invalidate=2, pattern=1, empty=0
L1 cache has room:A101 -&gt; app1=false, app2=false
Pattern events: ["labflow:room:*|labflow:room:A101=maintenance"]

=== 4. Sharded Pub/Sub (Redis 7.0+) ===
PUBSUB SHARDCHANNELS: ["labflow:shard:room1"]
PUBSUB SHARDNUMSUB: ["labflow:shard:room1",1]
SPUBLISH receivers: 1
Shard events: ["labflow:shard:room1=sensor:temp=26.4"]</div>

<h4>Solution 2 — <code>02-stream-fixed.mjs</code></h4>
<p><strong>Why:</strong> Passing <code>MAXLEN ~ 1000</code> on every <code>XADD</code> keeps memory bounded continuously in amortized O(1) time instead of waiting for a nightly cron job. Separating <code>reader</code> via <code>duplicate()</code> prevents <code>XREAD BLOCK</code> from head-of-line blocking writes on <code>writer</code>. When trimming an overgrown 25,000-entry stream, looping <code>XTRIM ... MAXLEN ~ 5000 LIMIT 5000</code> avoids a long single-thread stall while still freeing whole radix-tree macro-nodes (dropping from 439 to 88 nodes and reclaiming 908,044 bytes / ~908 KB in the run below, unlike scattered <code>XDEL</code> which reclaimed 0 bytes).</p>
<pre><code class="language-javascript">// Task 2 Solution: 02-stream-fixed.mjs
// Cuốn nhật ký sự kiện LabFlow bằng Stream: ghi có trần MAXLEN ~, đọc chặn, phát lại, và cắt thật bằng XTRIM (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseXInfo(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function main() {
  const writer = new Redis({ host: '127.0.0.1', port: PORT });
  const reader = writer.duplicate();
  try {
    await writer.flushdb();

    // 1. Ghi thêm kèm MAXLEN ~ ngay trên nhánh XADD và đọc lát bằng XRANGE/XREVRANGE
    console.log('=== 1. Append with MAXLEN ~ &amp; range queries ===');
    const id1 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'A101', 'action', 'booked', 'student', 'sv01');
    const id2 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'B202', 'action', 'booked', 'student', 'sv02');
    const id3 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'A101', 'action', 'checked-in', 'student', 'sv01');

    const type = await writer.type('labflow:events');
    const enc = await writer.object('ENCODING', 'labflow:events');
    const len = await writer.xlen('labflow:events');
    const firstTwo = await writer.xrange('labflow:events', '-', '+', 'COUNT', 2);
    const latestOne = await writer.xrevrange('labflow:events', '+', '-', 'COUNT', 1);
    console.log('TYPE=%s, ENCODING=%s, XLEN=%d', type, enc, len);
    console.log('XRANGE first 2 actions:', firstTwo.map(([, f]) =&gt; fieldsToObj(f).action));
    console.log('XREVRANGE latest:', fieldsToObj(latestOne[0][1]));

    // 2. XREAD BLOCK trên kết nối riêng + phát lại sau khi ngoại tuyến + truy vấn theo mốc ms
    console.log('&#92;n=== 2. XREAD BLOCK (live) &amp; replay from saved ID ===');
    const livePromise = reader.xread('BLOCK', 1500, 'STREAMS', 'labflow:events', '$');
    await sleep(50);
    const id4 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'C303', 'action', 'booked', 'student', 'sv03');
    const liveRes = await livePromise;
    const liveEntry = liveRes[0][1][0];
    console.log('XREAD BLOCK received matches id4:', liveEntry[0] === id4, fieldsToObj(liveEntry[1]));

    // Dịch vụ khởi động lại với mốc đã lưu là id2 -&gt; phát lại tất cả mục sau hẳn id2 (phải nhận id3 &amp; id4)
    const replayRes = await writer.xread('COUNT', 10, 'STREAMS', 'labflow:events', id2);
    const replayed = replayRes[0][1].map(([id, f]) =&gt; ({ match: id === id3 ? 'id3' : id === id4 ? 'id4' : 'other', ...fieldsToObj(f) }));
    console.log('Replay strictly after id2 -&gt; count=%d, items=%s', replayed.length, JSON.stringify(replayed));

    // Truy vấn theo thời gian miễn phí bằng nửa trái (ms) của mã mục
    const firstMs = id1.split('-')[0];
    const sinceFirstMs = await writer.xrange('labflow:events', firstMs, '+');
    console.log('Time-range query XRANGE &lt;firstMs&gt; + -&gt; count=%d', sinceFirstMs.length);

    // 3. Chứng minh XTRIM MAXLEN ~ LIMIT thật sự giải phóng nút radix và trả lại RAM
    console.log('&#92;n=== 3. Bounded trimming: XTRIM MAXLEN ~ LIMIT &amp; MINID ===');
    const TOTAL = 25_000;
    for (let start = 0; start &lt; TOTAL; start += 1000) {
      const pipe = writer.pipeline();
      for (let i = start; i &lt; start + 1000; i++) {
        pipe.xadd('labflow:events:big', '*', 'seq', String(i), 'room', &#96;R&#36;{i % 20}&#96;, 'payload', &#96;check-in:&#36;{i}&#96;);
      }
      await pipe.exec();
    }
    const memBefore = await writer.call('MEMORY', 'USAGE', 'labflow:events:big', 'SAMPLES', '0');
    const nodesBefore = parseXInfo(await writer.xinfo('STREAM', 'labflow:events:big'))['radix-tree-nodes'];

    let rounds = 0;
    let totalTrimmed = 0;
    while (true) {
      const removed = await writer.xtrim('labflow:events:big', 'MAXLEN', '~', 5000, 'LIMIT', 5000);
      rounds++;
      totalTrimmed += removed;
      if (removed === 0) break;
    }
    const lenAfter = await writer.xlen('labflow:events:big');
    const memAfter = await writer.call('MEMORY', 'USAGE', 'labflow:events:big', 'SAMPLES', '0');
    const nodesAfter = parseXInfo(await writer.xinfo('STREAM', 'labflow:events:big'))['radix-tree-nodes'];
    console.log('XTRIM MAXLEN ~ 5000 LIMIT 5000 -&gt; rounds=%d, trimmed=%d, XLEN_after=%d', rounds, totalTrimmed, lenAfter);
    console.log('Radix nodes: %d -&gt; %d | MEMORY_USAGE: %d -&gt; %d bytes (freed %d bytes)',
      nodesBefore, nodesAfter, memBefore, memAfter, memBefore - memAfter);

    // Cắt theo tuổi/mốc mã bằng MINID (Redis 6.2+): giữ từ id3 trở đi
    const minidRemoved = await writer.xtrim('labflow:events', 'MINID', id3);
    console.log('XTRIM MINID id3 -&gt; removed=%d, remaining XLEN=%d', minidRemoved, await writer.xlen('labflow:events'));
  } finally {
    await reader.quit();
    await writer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Append with MAXLEN ~ &amp; range queries ===
TYPE=stream, ENCODING=stream, XLEN=3
XRANGE first 2 actions: [ 'booked', 'booked' ]
XREVRANGE latest: { room: 'A101', action: 'checked-in', student: 'sv01' }

=== 2. XREAD BLOCK (live) &amp; replay from saved ID ===
XREAD BLOCK received matches id4: true { room: 'C303', action: 'booked', student: 'sv03' }
Replay strictly after id2 -&gt; count=2, items=[{"match":"id3","room":"A101","action":"checked-in","student":"sv01"},{"match":"id4","room":"C303","action":"booked","student":"sv03"}]
Time-range query XRANGE &lt;firstMs&gt; + -&gt; count=4

=== 3. Bounded trimming: XTRIM MAXLEN ~ LIMIT &amp; MINID ===
XTRIM MAXLEN ~ 5000 LIMIT 5000 -&gt; rounds=5, trimmed=20000, XLEN_after=5000
Radix nodes: 439 -&gt; 88 | MEMORY_USAGE: 1135276 -&gt; 227232 bytes (freed 908044 bytes)
XTRIM MINID id3 -&gt; removed=2, remaining XLEN=2</div>

<h4>Solution 3 — <code>03-group-fixed.mjs</code></h4>
<p><strong>Why:</strong> Two independent groups (<code>fulfillment</code> and <code>audit</code>) read the exact same stream without interfering — inside <code>fulfillment</code>, workers compete so overlap is <code>0</code>, while <code>audit</code> independently tracks its own offset (which is why <code>XINFO GROUPS</code> shows <code>audit lag=2</code> once two new events arrive). Draining <code>'0'</code> on startup recovers work abandoned by a crashed consumer immediately. Checking <code>SET labflow:done:&lt;entryId&gt; 1 EX 86400 NX</code> prevents double-charging <strong>when a crash hits after the side effect</strong> (right before <code>XACK</code>), which is what this demo simulates. Be honest about the remaining gap (as Lesson 8.3 warns): if the process crashes <em>between</em> <code>SET NX</code> and deducting credits, redelivery sees the key and skips the deduction permanently. A deduplication guard and a business side effect are only truly atomic when both live in the <strong>same database transaction</strong> (e.g., an <code>INSERT</code> with a <code>UNIQUE(entry_id)</code> constraint alongside the balance <code>UPDATE</code>) or via a downstream provider's native idempotency key.</p>
<pre><code class="language-javascript">// Task 3 Solution: 03-group-fixed.mjs
// Dàn worker nhóm tiêu thụ chuẩn: 2 nhóm độc lập, chia việc trong nhóm, vét '0' lúc khởi động, lặp-lại-vô-hại &amp; XINFO (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:bookings';

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function ensureGroup(redis, stream, group) {
  try {
    await redis.xgroup('CREATE', stream, group, '$', 'MKSTREAM');
    return 'CREATED';
  } catch (err) {
    if (String(err.message).includes('BUSYGROUP')) return 'EXISTS';
    throw err;
  }
}

async function processEntryIdempotent(redis, entryId, job, ledger, opts = {}) {
  if (job.fail === '1') {
    throw new Error(&#96;transient failure for &#36;{job.bookingId}&#96;);
  }
  // Khoá chống trùng dùng chính mã mục stream (ms-seq là duy nhất và có sẵn).
  // Lưu ý thực tế: SET NX tách rời chỉ chặn trừ trùng khi crash xảy ra SAU tác dụng phụ (ngay trước XACK);
  // muốn nguyên tử cả hai bước phải đặt ràng buộc UNIQUE và lệnh trừ tiền trong cùng một giao dịch DB.
  const claimed = await redis.set(&#96;labflow:done:&#36;{entryId}&#96;, '1', 'EX', 86400, 'NX');
  if (claimed === null) {
    ledger.dedupSkipped++;
    return { skipped: true };
  }
  ledger.credits -= Number(job.fee);
  ledger.appliedBookings.push(job.bookingId);
  if (opts.simulateCrashBeforeAck) {
    throw new Error('SIMULATED_CRASH_BEFORE_XACK');
  }
  return { skipped: false };
}

async function drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}) {
  const count = opts.count ?? 10;
  const blockMs = opts.blockMs ?? 100;
  const res =
    fromId === '&gt;'
      ? await reader.xreadgroup('GROUP', group, consumer, 'COUNT', count, 'BLOCK', blockMs, 'STREAMS', STREAM, fromId)
      : await reader.xreadgroup('GROUP', group, consumer, 'COUNT', count, 'STREAMS', STREAM, fromId);

  if (!res) return { processed: 0, failed: 0, bookings: [] };

  let processed = 0;
  let failed = 0;
  const bookings = [];
  for (const [, entries] of res) {
    for (const [id, rawFields] of entries) {
      const job = fieldsToObj(rawFields);
      try {
        await processEntryIdempotent(ackClient, id, job, ledger, opts);
        // CHỈ XACK sau khi handler thành công — tuyệt đối không đặt trong finally
        await ackClient.xack(STREAM, group, id);
        processed++;
        bookings.push(job.bookingId);
      } catch (err) {
        failed++;
      }
    }
  }
  return { processed, failed, bookings };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const r1 = redis.duplicate();
  const r2 = redis.duplicate();
  const rAudit = redis.duplicate();
  try {
    await redis.flushdb();

    // 1. Tạo nhóm an toàn (MKSTREAM + bỏ qua BUSYGROUP)
    console.log('=== 1. Idempotent group setup (2 independent groups) ===');
    const g1a = await ensureGroup(redis, STREAM, 'fulfillment');
    const g1b = await ensureGroup(redis, STREAM, 'fulfillment');
    const g2 = await ensureGroup(redis, STREAM, 'audit');
    console.log('ensureGroup -&gt; fulfillment(1st)=%s, fulfillment(2nd)=%s, audit=%s', g1a, g1b, g2);

    // 2. Chia việc bên trong nhóm 'fulfillment', toả đủ sang nhóm 'audit'
    console.log('&#92;n=== 2. Compete inside group, fan-out across groups ===');
    for (let i = 1; i &lt;= 6; i++) {
      await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', &#96;BK-&#36;{i}&#96;, 'fee', '10', 'fail', '0');
    }
    const ledger = { credits: 100, appliedBookings: [], dedupSkipped: 0 };
    const w1Res = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 100 });
    const w2Res = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, { count: 3, blockMs: 100 });
    // Kiểm BLOCK hết giờ trả null bình thường (processed=0)
    const emptyBlock = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 80 });

    const auditSeen = [];
    const auditRaw = await rAudit.xreadgroup('GROUP', 'audit', 'audit-1', 'COUNT', 10, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of auditRaw[0][1]) {
      auditSeen.push(fieldsToObj(rawFields).bookingId);
      await redis.xack(STREAM, 'audit', id);
    }
    const overlap = w1Res.bookings.filter((b) =&gt; w2Res.bookings.includes(b));
    console.log('fulfillment/worker-1:', JSON.stringify(w1Res.bookings));
    console.log('fulfillment/worker-2:', JSON.stringify(w2Res.bookings));
    console.log('Overlap inside fulfillment:', overlap.length, '| BLOCK timeout processed:', emptyBlock.processed);
    console.log('audit/audit-1 received all:', JSON.stringify(auditSeen));

    // 3. Handler thất bại ở lại PEL + chết giữa trừ tín dụng và XACK vẫn an toàn nhờ vét '0' &amp; khoá chống trùng
    console.log('&#92;n=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-7-FAIL', 'fee', '10', 'fail', '1');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-8-CRASH', 'fee', '15', 'fail', '0');

    // BK-7-FAIL ném lỗi -&gt; không ack -&gt; nằm trong PEL
    const failRun = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 1, blockMs: 100 });
    // BK-8-CRASH trừ tiền xong rồi "chết" ngay trước XACK -&gt; vẫn nằm trong PEL
    const crashRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, {
      count: 1,
      blockMs: 100,
      simulateCrashBeforeAck: true,
    });
    const pendMid = await redis.xpending(STREAM, 'fulfillment');
    console.log('After fail &amp; crash -&gt; failRun.failed=%d, crashRun.failed=%d, PEL pending=%d, credits=%d',
      failRun.failed, crashRun.failed, pendMid[0], ledger.credits);

    // worker-2 khởi động lại: VÉT '0' TRƯỚC KHI ĐỌC '&gt;' -&gt; gặp lại BK-8-CRASH -&gt; khoá chống trùng bỏ qua trừ tiền, chỉ XACK!
    const recoveryRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '0', ledger, { count: 10 });
    console.log('worker-2 startup drain("0") -&gt; processed=%d, dedupSkipped=%d, credits=%d (expected 25, NO double charge!)',
      recoveryRun.processed, ledger.dedupSkipped, ledger.credits);

    // 4. Giám sát sức khoẻ bằng XINFO GROUPS &amp; XINFO CONSUMERS
    console.log('&#92;n=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===');
    const groups = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    for (const g of groups) {
      console.log('GROUP %s -&gt; consumers=%d, pending=%d, entries-read=%d, lag=%d',
        String(g.name).padEnd(11), g.consumers, g.pending, g['entries-read'], g.lag);
    }
    const consumers = (await redis.xinfo('CONSUMERS', STREAM, 'fulfillment')).map(parseKvList);
    for (const c of consumers) {
      console.log('CONSUMER %s -&gt; pending=%d (idle&gt;=0ms)', String(c.name).padEnd(8), c.pending);
    }
  } finally {
    await r1.quit();
    await r2.quit();
    await rAudit.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Idempotent group setup (2 independent groups) ===
ensureGroup -&gt; fulfillment(1st)=CREATED, fulfillment(2nd)=EXISTS, audit=CREATED

=== 2. Compete inside group, fan-out across groups ===
fulfillment/worker-1: ["BK-1","BK-2","BK-3"]
fulfillment/worker-2: ["BK-4","BK-5","BK-6"]
Overlap inside fulfillment: 0 | BLOCK timeout processed: 0
audit/audit-1 received all: ["BK-1","BK-2","BK-3","BK-4","BK-5","BK-6"]

=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===
After fail &amp; crash -&gt; failRun.failed=1, crashRun.failed=1, PEL pending=2, credits=25
worker-2 startup drain("0") -&gt; processed=1, dedupSkipped=1, credits=25 (expected 25, NO double charge!)

=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===
GROUP audit       -&gt; consumers=1, pending=0, entries-read=6, lag=2
GROUP fulfillment -&gt; consumers=2, pending=1, entries-read=8, lag=0
CONSUMER worker-1 -&gt; pending=1 (idle&gt;=0ms)
CONSUMER worker-2 -&gt; pending=0 (idle&gt;=0ms)</div>

<h4>Solution 4 — <code>04-xclaim-fixed.mjs</code></h4>
<p><strong>Why:</strong> Periodic <code>XCLAIM ... JUSTID</code> heartbeats from <code>worker-healthy</code> reset the PEL idle timer without incrementing <code>deliveries</code>, so the sweeper leaves active long-running jobs alone (<code>Mid-run sweep claimed=0</code>). On dead workers, <code>XAUTOCLAIM</code> scans and claims in one round-trip, automatically purges orphan PEL entries whose underlying stream item was deleted (Redis 7.0+ 3rd array element, <code>orphanCleaned=1</code>), and uses <code>XPENDING</code>'s delivery counter to detect poison messages. Copying to <code>labflow:jobs:dead</code> (also capped with <code>MAXLEN ~ 1000</code>) and calling <code>XACK</code> inside one <code>MULTI</code> guarantees the poison item is neither lost in the gap nor re-queued forever.</p>
<pre><code class="language-javascript">// Task 4 Solution: 04-xclaim-fixed.mjs
// Tiến trình quét XAUTOCLAIM, nhịp tim XCLAIM JUSTID, DLQ nguyên tử bằng MULTI, dọn consumer bóng ma &amp; phát lại DLQ (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const DLQ_STREAM = 'labflow:jobs:dead';
const GROUP = 'emailers';
const MAX_DELIVERIES = 3;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs) {
  let heartbeats = 0;
  const iv = setInterval(() =&gt; {
    // Nhịp tim: đặt lại idle về 0 mà KHÔNG tăng số lần giao
    redis.xclaim(STREAM, GROUP, consumer, 0, entryId, 'JUSTID').then(() =&gt; {
      heartbeats++;
    }).catch(() =&gt; {});
  }, heartbeatEveryMs);
  try {
    await sleep(workMs);
    await redis.xack(STREAM, GROUP, entryId);
  } finally {
    clearInterval(iv);
  }
  return heartbeats;
}

async function moveToDeadLetter(redis, entryId, job, deliveries, reason) {
  const flatFields = [];
  for (const [k, v] of Object.entries(job)) flatFields.push(k, String(v));
  flatFields.push(
    '_origId', entryId,
    '_deliveries', String(deliveries),
    '_failedAt', String(Date.now()),
    '_reason', reason,
  );
  // Chép sang DLQ trước + XACK sau trong CÙNG một MULTI để không mất ở khoảng giữa
  const replies = await redis
    .multi()
    .xadd(DLQ_STREAM, 'MAXLEN', '~', 1000, '*', ...flatFields)
    .xack(STREAM, GROUP, entryId)
    .exec();
  for (const [err] of replies) if (err) throw err;
}

async function sweepOnce(redis, sweeperConsumer, minIdleMs, handler) {
  let cursor = '0-0';
  const stats = { claimed: 0, acked: 0, retriedFailed: 0, deadLettered: 0, orphanCleaned: 0 };

  do {
    // Redis 7.0+ trả 3 phần tử: [nextCursor, entries, deletedIds]
    const [nextCursor, entries, deletedIds = []] = await redis.xautoclaim(
      STREAM, GROUP, sweeperConsumer, minIdleMs, cursor, 'COUNT', 20,
    );
    cursor = nextCursor;
    stats.orphanCleaned += deletedIds.length;

    for (const [id, rawFields] of entries) {
      stats.claimed++;
      const job = fieldsToObj(rawFields);
      const rows = await redis.xpending(STREAM, GROUP, id, id, 1);
      const deliveries = rows.length ? Number(rows[0][3]) : 1;

      if (deliveries &gt; MAX_DELIVERIES) {
        await moveToDeadLetter(redis, id, job, deliveries, 'exceeded_max_deliveries');
        stats.deadLettered++;
        continue;
      }
      try {
        await handler(job);
        await redis.xack(STREAM, GROUP, id);
        stats.acked++;
      } catch {
        stats.retriedFailed++;
      }
    }
  } while (cursor !== '0-0');

  return stats;
}

async function replayDeadLetter(redis) {
  const items = await redis.xrange(DLQ_STREAM, '-', '+');
  let replayed = 0;
  for (const [dlqId, rawFields] of items) {
    const data = fieldsToObj(rawFields);
    // Giả lập đã sửa dữ liệu/lỗi ứng dụng: poison='0' và đẩy lại vào stream chính
    await redis
      .multi()
      .xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', data.orderId, 'poison', '0', 'replayedFrom', data._origId)
      .xdel(DLQ_STREAM, dlqId)
      .exec();
    replayed++;
  }
  return replayed;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '$', 'MKSTREAM');

    // 1. Việc dài dùng nhịp tim XCLAIM ... JUSTID -&gt; sweeper KHÔNG cướp việc đang sống!
    console.log('=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===');
    const longId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-LONG', 'poison', '0');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    const longPromise = runLongJobWithHeartbeat(redis, longId, 'worker-healthy', 260, 50);
    await sleep(160);
    // Sweeper quét với minIdle=120ms giữa chừng — nhờ nhịp tim mỗi 50ms, idle luôn &lt; 120ms!
    const midSweep = await sweepOnce(redis, 'worker-sweeper', 120, async () =&gt; {});
    const hbCount = await longPromise;
    console.log('Mid-run sweep claimed=%d (must be 0!) | heartbeats sent&gt;=2: %s', midSweep.claimed, hbCount &gt;= 2);

    // 2. Worker chết bỏ lại 3 tình huống: việc cứu được, thông điệp độc (poison), và mục PEL mồ côi
    console.log('&#92;n=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-GOOD', 'poison', '0');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-POISON', 'poison', '1');
    const orphanId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-ORPHAN', 'poison', '0');

    // worker-dead nhận cả 3 rồi chết
    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    // Xoá mục thứ 3 khỏi stream để tạo mục PEL mồ côi (mô phỏng mục bị cắt/xoá trước khi ack)
    await redis.xdel(STREAM, orphanId);

    const jobHandler = async (job) =&gt; {
      if (job.poison === '1') throw new Error('Malformed JSON payload');
    };

    // Chạy 3 lượt quét (deliveries: 1 -&gt; 2 -&gt; 3 -&gt; 4 &gt; MAX_DELIVERIES=3 =&gt; đẩy vào DLQ!)
    for (let round = 1; round &lt;= 3; round++) {
      await sleep(70);
      const st = await sweepOnce(redis, 'worker-sweeper', 50, jobHandler);
      console.log('Sweep round %d -&gt; claimed=%d, acked=%d, retriedFailed=%d, deadLettered=%d, orphanCleaned=%d',
        round, st.claimed, st.acked, st.retriedFailed, st.deadLettered, st.orphanCleaned);
    }

    // 3. Kiểm tra DLQ, dọn consumer bóng ma bằng XGROUP DELCONSUMER, và phát lại DLQ sau khi sửa lỗi
    console.log('&#92;n=== 3. Ghost consumer cleanup &amp; DLQ replay ===');
    const dlqLenBefore = await redis.xlen(DLQ_STREAM);
    const dlqEntry = fieldsToObj((await redis.xrange(DLQ_STREAM, '-', '+', 'COUNT', 1))[0][1]);
    console.log('DLQ len=%d | entry orderId=%s, _deliveries=%s, hasOrigId=%s, _reason=%s',
      dlqLenBefore, dlqEntry.orderId, dlqEntry._deliveries, Boolean(dlqEntry._origId), dlqEntry._reason);

    const removedPending = await redis.xgroup('DELCONSUMER', STREAM, GROUP, 'worker-dead');
    const replayed = await replayDeadLetter(redis);
    // Worker khoẻ xử lý nốt mục vừa phát lại từ DLQ
    const replayedBatch = await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of replayedBatch[0][1]) {
      await jobHandler(fieldsToObj(rawFields));
      await redis.xack(STREAM, GROUP, id);
    }
    console.log('DELCONSUMER worker-dead (removed pending)=%d | DLQ replayed=%d | DLQ len after=%d',
      removedPending, replayed, await redis.xlen(DLQ_STREAM));

    // 4. Các con số khoẻ mạnh cuối cùng
    console.log('&#92;n=== 4. Healthy final metrics ===');
    const [g] = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    const pendFinal = await redis.xpending(STREAM, GROUP);
    console.log('XINFO GROUPS -&gt; consumers=%d, pending=%d, lag=%d | XPENDING=%d | DLQ XLEN=%d',
      g.consumers, g.pending, g.lag, pendFinal[0], await redis.xlen(DLQ_STREAM));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===
Mid-run sweep claimed=0 (must be 0!) | heartbeats sent&gt;=2: true

=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===
Sweep round 1 -&gt; claimed=2, acked=1, retriedFailed=1, deadLettered=0, orphanCleaned=1
Sweep round 2 -&gt; claimed=1, acked=0, retriedFailed=1, deadLettered=0, orphanCleaned=0
Sweep round 3 -&gt; claimed=1, acked=0, retriedFailed=0, deadLettered=1, orphanCleaned=0

=== 3. Ghost consumer cleanup &amp; DLQ replay ===
DLQ len=1 | entry orderId=ORD-POISON, _deliveries=4, hasOrigId=true, _reason=exceeded_max_deliveries
DELCONSUMER worker-dead (removed pending)=0 | DLQ replayed=1 | DLQ len after=0

=== 4. Healthy final metrics ===
XINFO GROUPS -&gt; consumers=2, pending=0, lag=0 | XPENDING=0 | DLQ XLEN=0</div>

<h4>Solution 5 — <code>05-choose-bench-fixed.mjs</code></h4>
<p><strong>Why:</strong> Pipelining <code>XADD</code> in batches of 200 eliminates per-command round-trip overhead, pushing throughput over 10x higher than sequential <code>XADD</code> on localhost (and far more over a real network). Measuring actual <code>MEMORY USAGE / XLEN</code> with Lua turns architecture debates into simple arithmetic (<code>0.41 GB</code> for 1 hour fits easily in Redis, whereas multi-day multi-gigabyte retention belongs in Kafka or short Redis retention plus object-storage archiving to Cloudflare R2). Finally, checking <code>appendonly</code> and <code>maxmemory-policy</code> before launch prevents silent queue loss on cache-tuned Redis servers.</p>
<pre><code class="language-javascript">// Task 5 Solution: 05-choose-bench-fixed.mjs
// Benchmark 4 cơ chế, tính dung lượng RAM bằng Lua, bộ phân loại 3 câu hỏi quyết định và kiểm toán độ bền (Bài 8.5)
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function benchmarkFourModes(redis, count = 4000) {
  // 1. Pub/Sub sequential
  const tPub = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.publish('labflow:bench:ps', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const pubMs = performance.now() - tPub;

  // 2. List LPUSH sequential
  const tList = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.lpush('labflow:bench:list', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const listMs = performance.now() - tList;
  const listMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:list', 'SAMPLES', '0');

  // 3. Stream XADD sequential
  const tStr = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.xadd('labflow:bench:stream1', '*', 'id', String(i), 'room', 'A101');
  }
  const strMs = performance.now() - tStr;
  const strMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream1', 'SAMPLES', '0');

  // 4. Stream XADD pipelined (lô 200 lệnh/vòng mạng -&gt; loại nút cổ chai RTT)
  const tPipe = performance.now();
  for (let start = 0; start &lt; count; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; count; i++) {
      pipe.xadd('labflow:bench:stream2', '*', 'id', String(i), 'room', 'A101');
    }
    await pipe.exec();
  }
  const pipeMs = performance.now() - tPipe;
  const pipeMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream2', 'SAMPLES', '0');

  return { count, pubMs, listMs, listMem, strMs, strMem, pipeMs, pipeMem };
}

async function measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) {
  const memBytes = Number(await redis.call('MEMORY', 'USAGE', streamKey, 'SAMPLES', '0'));
  const len = Number(await redis.xlen(streamKey));
  // Lua y hệt Bài 8.5 (Redis cắt phần thập phân số nguyên ở Lua return)
  const bytesPerEntryInt = Number(
    await redis.eval("return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])", 1, streamKey),
  );
  const oneHourGB = (eventsPerSec * 3600 * bytesPerEntryInt) / 1e9;
  const oneDayGB = (eventsPerSec * 86400 * bytesPerEntryInt) / 1e9;
  return { memBytes, len, bytesPerEntry: bytesPerEntryInt, oneHourGB, oneDayGB };
}

function chooseMessagingTransport(req) {
  // Thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi Bài 8.5):
  // 1) Mất 1 tin thì bên nhận có tự hồi phục được không? -&gt; Pub/Sub
  if (req.receiverSelfRecovers) return 'PUBSUB';
  // 2) Định tuyến phức tạp theo exchange/header/binding -&gt; RabbitMQ
  if (req.needComplexRouting) return 'RABBITMQ';
  // 3) Thời gian lưu vượt lượng RAM sẵn lòng mua -&gt; Kafka (kiểm trước Stream để ca multi-consumer vượt RAM đi sang Kafka)
  if (req.retentionExceedsRam) return 'KAFKA';
  // 4) Cần tính năng hàng đợi việc đầy đủ (backoff, delay, priority, UI) -&gt; BullMQ thay vì tự viết
  if (req.needJobQueueFeatures) return 'BULLMQ';
  // 5) Có &gt;1 bên tiêu thụ độc lập hoặc cần phát lại/nhật ký sự kiện trong giới hạn RAM -&gt; Redis Stream
  if (req.multipleIndependentConsumers) return 'REDIS_STREAM';
  // 6) 1 bên tiêu thụ đơn giản, không cần phát lại -&gt; List (kèm LMOVE nếu cần độ tin cậy)
  return 'LIST';
}

function evaluateDurabilityConfig({ appendonly, appendfsync, maxmemoryPolicy }) {
  const issues = [];
  if (appendonly !== 'yes') {
    issues.push(&#96;appendonly=&#36;{appendonly} (only RDB snapshots or none; crash loses recent stream entries)&#96;);
  }
  if (maxmemoryPolicy !== 'noeviction') {
    issues.push(&#96;maxmemory-policy=&#36;{maxmemoryPolicy} (Redis may evict entire stream key when full)&#96;);
  }
  if (appendonly === 'yes' &amp;&amp; appendfsync !== 'everysec' &amp;&amp; appendfsync !== 'always') {
    issues.push(&#96;appendfsync=&#36;{appendfsync} (prefer everysec or always for queues)&#96;);
  }
  return { safe: issues.length === 0, issues };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Đo thực nghiệm 4 cơ chế trên cùng 4.000 thông điệp
    console.log('=== 1. Live benchmark (4,000 messages) ===');
    const b = await benchmarkFourModes(redis, 4000);
    const rate = (ms) =&gt; Math.round((b.count / ms) * 1000);
    console.log('pubsub  (PUBLISH)        %d msgs  %dms  %d/s  mem=0B', b.count, Math.round(b.pubMs), rate(b.pubMs));
    console.log('list    (LPUSH)          %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.listMs), rate(b.listMs), b.listMem);
    console.log('stream  (XADD)           %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.strMs), rate(b.strMs), b.strMem);
    console.log('stream  (pipelined XADD) %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.pipeMs), rate(b.pipeMs), b.pipeMem);
    console.log('Pipelined XADD faster than sequential XADD:', b.pipeMs &lt; b.strMs);

    // 2. Phép tính dung lượng RAM bằng Lua (MEMORY USAGE / XLEN)
    console.log('&#92;n=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===');
    const cap = await measureBytesPerEntry(redis, 'labflow:bench:stream2', 5000);
    console.log('XLEN=%d, MEMORY_USAGE=%dB -&gt; ~%d bytes/entry', cap.len, cap.memBytes, cap.bytesPerEntry);
    console.log('At 5,000 events/s -&gt; 1h=%s GB (Redis Streams OK), 24h=%s GB (Kafka or short-TTL + R2 archive)',
      cap.oneHourGB.toFixed(2), cap.oneDayGB.toFixed(2));

    // 3. Phân loại 6 yêu cầu thật của LabFlow &amp; cuongthai.com
    console.log('&#92;n=== 3. Transport decision matrix (6 real scenarios) ===');
    const scenarios = [
      { name: 'L1 cache invalidation (TTL fallback)', req: { receiverSelfRecovers: true } },
      { name: 'AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)', req: { receiverSelfRecovers: false, needJobQueueFeatures: true } },
      { name: 'Booking event log (billing + analytics + audit replay)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false } },
      { name: '30-day IoT telemetry archive (100 GB/month)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true } },
      { name: 'Header-based routing to 3 of 11 partner queues', req: { receiverSelfRecovers: false, needComplexRouting: true } },
      { name: 'Simple single-worker thumbnail resize (ephemeral)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false } },
    ];
    for (const s of scenarios) {
      console.log('%s -&gt; %s', s.name.padEnd(60), chooseMessagingTransport(s.req));
    }

    // 4. Kiểm toán độ bền cấu hình Redis (trước khi giao hàng đợi thật)
    console.log('&#92;n=== 4. Pre-flight durability audit ===');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, fsync] = await redis.config('GET', 'appendfsync');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    const currentAudit = evaluateDurabilityConfig({ appendonly: aof, appendfsync: fsync, maxmemoryPolicy: policy });
    const cacheRedisAudit = evaluateDurabilityConfig({ appendonly: 'no', appendfsync: 'everysec', maxmemoryPolicy: 'allkeys-lru' });
    const prodQueueAudit = evaluateDurabilityConfig({ appendonly: 'yes', appendfsync: 'everysec', maxmemoryPolicy: 'noeviction' });
    console.log('Local ephemeral Redis -&gt; safe=%s, issues=%d', currentAudit.safe, currentAudit.issues.length);
    console.log('Shared cache Redis    -&gt; safe=%s, issues=%d', cacheRedisAudit.safe, cacheRedisAudit.issues.length);
    console.log('Dedicated queue Redis -&gt; safe=%s, issues=%d', prodQueueAudit.safe, prodQueueAudit.issues.length);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Live benchmark (4,000 messages) ===
pubsub  (PUBLISH)        4000 msgs  156ms  25600/s  mem=0B
list    (LPUSH)          4000 msgs  136ms  29306/s  mem=108040B
stream  (XADD)           4000 msgs  132ms  30401/s  mem=97608B
stream  (pipelined XADD) 4000 msgs  13ms  312489/s  mem=94792B
Pipelined XADD faster than sequential XADD: true

=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===
XLEN=4000, MEMORY_USAGE=94792B -&gt; ~23 bytes/entry
At 5,000 events/s -&gt; 1h=0.41 GB (Redis Streams OK), 24h=9.94 GB (Kafka or short-TTL + R2 archive)

=== 3. Transport decision matrix (6 real scenarios) ===
L1 cache invalidation (TTL fallback)                         -&gt; PUBSUB
AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit) -&gt; BULLMQ
Booking event log (billing + analytics + audit replay)       -&gt; REDIS_STREAM
30-day IoT telemetry archive (100 GB/month)                  -&gt; KAFKA
Header-based routing to 3 of 11 partner queues               -&gt; RABBITMQ
Simple single-worker thumbnail resize (ephemeral)            -&gt; LIST

=== 4. Pre-flight durability audit ===
Local ephemeral Redis -&gt; safe=false, issues=1
Shared cache Redis    -&gt; safe=false, issues=2
Dedicated queue Redis -&gt; safe=true, issues=0</div>

<h4>Solution 6 — <code>06-incident-pr-audit-fixed.mjs</code></h4>
<p><strong>Why:</strong> Every fix addresses the exact root cause without altering any test assertion: publishing to the target <code>channel</code> <em>before</em> anyone subscribes to observe a genuine <code>receivers === 0</code>, isolating the subscriber on <code>mainRedis.duplicate()</code> so <code>mainRedis.get(cacheKey)</code> still succeeds while subscribed (and a follow-up <code>PUBLISH</code> returns <code>liveReceivers === 1</code>); capping the Stream inside <code>XADD MAXLEN ~</code>; removing the <code>finally</code> ACK and adding a per-entry <code>SET NX EX</code> idempotency key; and adding both the <code>MAX_DELIVERIES</code> + <code>MULTI</code> DLQ move and the <code>appendonly === 'yes' &amp;&amp; maxmemoryPolicy === 'noeviction'</code> safety check.</p>
<pre><code class="language-javascript">// Task 6 Solution: 06-incident-pr-audit-fixed.mjs
// Sửa sạch cả 4 lỗi âm thầm Chương 8 trong PR sự cố 2 giờ sáng -&gt; AUDIT RESULT: 4/4 passed
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// FIX 1 (Bài 8.1): PUBLISH lên chính &#96;channel&#96; trước khi có ai subscribe -&gt; nhận receivers thật = 0,
//                  rồi tách kết nối đăng ký bằng duplicate() để mainRedis vẫn chạy GET &amp; PUBLISH bình thường.
async function subscribeAndReadFixed(mainRedis, channel, cacheKey) {
  const receivers = await mainRedis.publish(channel, 'ping'); // 0 thật: chưa ai subscribe &#96;channel&#96;
  const sub = mainRedis.duplicate();
  try {
    await sub.subscribe(channel);
    const val = await mainRedis.get(cacheKey); // vẫn chạy được trên mainRedis sau khi sub đã subscribe!
    const liveReceivers = await mainRedis.publish(channel, 'live'); // 1 thật: sub đang nghe &#96;channel&#96;
    return { val, receivers, liveReceivers, warnedNoListeners: receivers === 0 };
  } finally {
    sub.disconnect();
  }
}

// FIX 2 (Bài 8.2): Gắn MAXLEN '~' ngay trong XADD (dùng pipeline cho nhanh)
async function appendBoundedFixed(redis, streamKey, maxLen, totalEvents) {
  for (let start = 0; start &lt; totalEvents; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; totalEvents; i++) {
      pipe.xadd(streamKey, 'MAXLEN', '~', maxLen, '*', 'seq', String(i));
    }
    await pipe.exec();
  }
  return await redis.xlen(streamKey);
}

// FIX 3 (Bài 8.3): Chỉ XACK sau thành công (không trong finally) + khoá chống trùng SET NX EX theo entryId
async function processEntryFixed(redis, stream, group, id, job, ledger) {
  if (job.fail === '1') throw new Error('downstream error');
  const firstTime = await redis.set(&#96;pr8:done:&#36;{id}&#96;, '1', 'EX', 3600, 'NX');
  if (firstTime !== null) {
    ledger.charged += Number(job.amount);
  }
  if (job.crashBeforeAck === '1') throw new Error('crash before ack');
  await redis.xack(stream, group, id);
}

// FIX 4 (Bài 8.4 &amp; 8.5): Sweeper kiểm deliveries &gt; maxDeliveries -&gt; MULTI(XADD DLQ + XACK), và kiểm appendonly + noeviction
async function sweepPoisonFixed(redis, stream, dlqStream, group, minIdleMs, maxDeliveries) {
  let cursor = '0-0';
  let movedToDlq = 0;
  let claimed = 0;
  do {
    const [nextCursor, entries] = await redis.xautoclaim(stream, group, 'sweeper', minIdleMs, cursor, 'COUNT', 10);
    cursor = nextCursor;
    for (const [id, rawFields] of entries) {
      claimed++;
      const rows = await redis.xpending(stream, group, id, id, 1);
      const deliveries = rows.length ? Number(rows[0][3]) : 1;
      if (deliveries &gt; maxDeliveries) {
        await redis
          .multi()
          .xadd(dlqStream, 'MAXLEN', '~', 1000, '*', ...rawFields, '_origId', id, '_deliveries', String(deliveries))
          .xack(stream, group, id)
          .exec();
        movedToDlq++;
      }
    }
  } while (cursor !== '0-0');
  return { movedToDlq, claimed };
}

function isQueueRedisSafeFixed({ appendonly, maxmemoryPolicy }) {
  return appendonly === 'yes' &amp;&amp; maxmemoryPolicy === 'noeviction';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1 (8.1)
    await peer.set('pr8:room', 'A101');
    const r1 = await subscribeAndReadFixed(redis, 'pr8:ch', 'pr8:room');
    const c1Ok = r1.val === 'A101' &amp;&amp; r1.receivers === 0 &amp;&amp; r1.liveReceivers === 1 &amp;&amp; r1.warnedNoListeners === true;
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (8.1 duplicate() &amp; PUBLISH=0): val=&#36;{r1.val}, receivers=&#36;{r1.receivers}, liveReceivers=&#36;{r1.liveReceivers}, warnedNoListeners=&#36;{r1.warnedNoListeners}&#96;);
    if (c1Ok) passed++;

    // Check 2 (8.2)
    const len2 = await appendBoundedFixed(peer, 'pr8:events', 500, 2000);
    const c2Ok = len2 &gt;= 500 &amp;&amp; len2 &lt;= 1000;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=&#36;{len2} (expected ~500..1000, not 2000)&#96;);
    if (c2Ok) passed++;

    // Check 3 (8.3)
    await peer.xgroup('CREATE', 'pr8:orders', 'billing', '$', 'MKSTREAM');
    const failId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '1', 'crashBeforeAck', '0');
    const crashId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '0', 'crashBeforeAck', '1');
    const batch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 2, 'STREAMS', 'pr8:orders', '&gt;');
    const ledger = { charged: 0 };
    for (const [id, raw] of batch[0][1]) {
      const job = {};
      for (let i = 0; i &lt; raw.length; i += 2) job[raw[i]] = raw[i + 1];
      try {
        await processEntryFixed(peer, 'pr8:orders', 'billing', id, job, ledger);
      } catch {}
    }
    const retryBatch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 5, 'STREAMS', 'pr8:orders', '0');
    const retryIds = retryBatch ? retryBatch[0][1].map(([id]) =&gt; id) : [];
    if (retryIds.includes(crashId)) {
      await processEntryFixed(peer, 'pr8:orders', 'billing', crashId, { amount: '50', fail: '0', crashBeforeAck: '0' }, ledger);
    }
    const pendAfter3 = await peer.xpending('pr8:orders', 'billing');
    const failStillPending = retryIds.includes(failId) &amp;&amp; pendAfter3[0] === 1;
    const c3Ok = failStillPending &amp;&amp; ledger.charged === 50;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=&#36;{failStillPending}, charged=&#36;{ledger.charged} (expected 50)&#96;);
    if (c3Ok) passed++;

    // Check 4 (8.4 &amp; 8.5)
    await peer.xgroup('CREATE', 'pr8:dlqtest', 'g1', '$', 'MKSTREAM');
    const poisonId = await peer.xadd('pr8:dlqtest', '*', 'job', 'bad-json');
    await peer.xreadgroup('GROUP', 'g1', 'dead-w', 'COUNT', 1, 'STREAMS', 'pr8:dlqtest', '&gt;');
    await sleep(40);
    await peer.xclaim('pr8:dlqtest', 'g1', 'w2', 20, poisonId);
    await sleep(40);
    const sw = await sweepPoisonFixed(peer, 'pr8:dlqtest', 'pr8:dlqtest:dead', 'g1', 20, 2);
    const dlqLen = await peer.xlen('pr8:dlqtest:dead');
    const dlqPend = (await peer.xpending('pr8:dlqtest', 'g1'))[0];
    const cfgBlocksBad = isQueueRedisSafeFixed({ appendonly: 'no', maxmemoryPolicy: 'allkeys-lru' }) === false;
    const cfgAllowsGood = isQueueRedisSafeFixed({ appendonly: 'yes', maxmemoryPolicy: 'noeviction' }) === true;
    const c4Ok = sw.movedToDlq === 1 &amp;&amp; dlqLen === 1 &amp;&amp; dlqPend === 0 &amp;&amp; cfgBlocksBad &amp;&amp; cfgAllowsGood;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=&#36;{sw.movedToDlq}, dlqLen=&#36;{dlqLen}, pending=&#36;{dlqPend}, cfgGuard=&#36;{cfgBlocksBad &amp;&amp; cfgAllowsGood}&#96;);
    if (c4Ok) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">[PASS] Check 1 (8.1 duplicate() &amp; PUBLISH=0): val=A101, receivers=0, liveReceivers=1, warnedNoListeners=true
[PASS] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=500 (expected ~500..1000, not 2000)
[PASS] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=true, charged=50 (expected 50)
[PASS] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=1, dlqLen=1, pending=0, cfgGuard=true

AUDIT RESULT: 4/4 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Archive-to-file cold consumer (hybrid Redis + object storage pattern from Lesson 8.5):</strong> Seed <code>labflow:bookings</code> with at least <strong>1,000 events</strong> (not just 100 — because Redis packs up to <code>stream-node-max-entries=100</code> entries into a single macro-node, calling <code>XTRIM MAXLEN ~ 10</code> on 100 events trims zero entries!). Add a third independent consumer group <code>archiver</code> that reads batches of 50 events via <code>XREADGROUP</code>, appends them as newline-delimited JSON (<code>.ndjson</code>) to a local archive file (standing in for Cloudflare R2), and only calls <code>XACK</code> after <code>fs.promises.appendFile</code> succeeds. Once <code>archiver</code> finishes reading all 1,000 events, trim <code>labflow:bookings</code> with <code>XTRIM MAXLEN ~ 100</code> (or exact <code>XTRIM MAXLEN = 10</code>). <strong>Done when:</strong> <code>XLEN labflow:bookings</code> drops well below 1,000 after trimming, yet the line count of your <code>.ndjson</code> file equals the initial <code>XLEN</code> (1,000 unique events, zero duplicates).</li>
  <li><strong>Two concurrent sweepers racing safely on the same PEL:</strong> Spawn two independent sweeper loops (<code>sweeper-A</code> and <code>sweeper-B</code>) running <code>Promise.all</code> against 20 abandoned entries from <code>worker-dead</code> with <code>minIdleMs=100</code>. <strong>Done when:</strong> Every one of the 20 entries is claimed and processed by <em>either</em> <code>sweeper-A</code> or <code>sweeper-B</code> (never both concurrently), summing to exactly 20 completions and <code>XPENDING=0</code> — proving why <code>min-idle-time</code> makes concurrent sweepers safe.</li>
  <li><strong>Delayed job scheduler + Stream executor (Lesson 4.4 + Lesson 8.5 combo):</strong> Combine a Sorted Set <code>labflow:delayed</code> (score = Unix ms run timestamp) with a 100ms poller that atomically pops due jobs (via Lua <code>ZRANGEBYSCORE</code> + <code>ZREM</code>) and appends them into <code>labflow:bookings</code> for consumer-group execution. <strong>Done when:</strong> A reminder scheduled 500ms in the future does not appear in <code>labflow:bookings</code> before 500ms, then executes exactly once inside the consumer group immediately after.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js/Express and Spring Boot backend teams (including OJT interviews at FPT Software), messaging questions separate candidates who only built CRUD endpoints from engineers who can run reliable background workers under real traffic, deploys, and crashes.</p>
<ul>
  <li><strong>Q1: "When would you choose Redis Pub/Sub over Redis Streams, and what breaks if you use Pub/Sub as a job queue?"</strong><br><strong>Sample answer:</strong> Pub/Sub is strictly at-most-once with zero storage — use it only for recoverable hints like L1 cache invalidation (backed by TTL), live WebSocket fan-out across app instances, or real-time telemetry ticks. As a job queue it breaks four ways: 3 workers duplicate every job 3x (fan-out, no competing consumers), a 4-second deploy silently drops all jobs sent during the window (<code>PUBLISH</code> returns <code>0</code> with no error), there is no ACK/PEL when a worker crashes mid-job, and slow consumers get disconnected when hitting <code>client-output-buffer-limit pubsub</code>.</li>
  <li><strong>Q2: "How do Redis Stream consumer groups guarantee at-least-once delivery, and what do you still have to build yourself?"</strong><br><strong>Sample answer:</strong> <code>XREADGROUP</code> records every delivered entry in the Pending Entries List (PEL) and keeps it there until the worker calls <code>XACK</code> after finishing. However, Redis never automatically retries abandoned PEL entries — you must still (1) drain <code>'0'</code> on worker startup before reading <code>'&gt;'</code>, (2) run a separate <code>XAUTOCLAIM</code> sweeper with a safe <code>min-idle-time</code> (plus <code>XCLAIM ... JUSTID</code> heartbeats for long jobs), (3) route poison messages exceeding <code>MAX_DELIVERIES</code> to a dead-letter stream via <code>MULTI(XADD + XACK)</code>, and (4) make every handler idempotent — atomically via a <code>UNIQUE</code> DB constraint inside the same transaction as the state write or a provider's idempotency key (a standalone Redis <code>SET done:&lt;id&gt; 1 NX EX</code> key only prevents double-execution when the crash occurs <em>after</em> the side effect, right before <code>XACK</code>).</li>
  <li><strong>Q3: "Your team wants to put order events into Redis Streams instead of Kafka or BullMQ. What three checks do you run first?"</strong><br><strong>Sample answer:</strong> First, check whether you need a job queue (delays, exponential backoff, priorities, admin UI) — if yes, use BullMQ on Redis instead of hand-rolling a sweeper and retry framework. Second, measure actual <code>MEMORY USAGE / XLEN</code> bytes per entry and multiply by event rate &times; retention window; if retention exceeds affordable RAM (multi-day/terabyte), pick Kafka (or keep short retention in Redis and archive to object storage). Third, audit Redis config (<code>appendonly yes</code> + <code>maxmemory-policy noeviction</code>), because a Stream is a normal key and <code>allkeys-lru</code> can evict the entire queue.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">At-most-once (Pub/Sub)</span><span class="v">Fire-and-forget delivery with no storage: offline subscribers miss messages permanently and <code>PUBLISH</code> returns <code>0</code>.</span></div>
  <div class="kv"><span class="k">Subscriber mode (RESP2)</span><span class="v">Connection state after <code>SUBSCRIBE</code> where normal commands throw errors; always isolate with <code>redis.duplicate()</code>.</span></div>
  <div class="kv"><span class="k">Sharded Pub/Sub (SPUBLISH / SSUBSCRIBE)</span><span class="v">Redis 7.0+ Pub/Sub that hashes channels to Cluster slots instead of broadcasting across every node.</span></div>
  <div class="kv"><span class="k">XDEL tombstone</span><span class="v">Marking an entry deleted inside a packed radix macro-node without freeing RAM; use <code>MAXLEN ~</code> or <code>MINID</code> instead.</span></div>
  <div class="kv"><span class="k">PEL (Pending Entries List)</span><span class="v">Per-group ledger of delivered-but-unacknowledged entries (owner, idle ms, delivery count) that turns a Stream into a queue.</span></div>
  <div class="kv"><span class="k">XAUTOCLAIM &amp; min-idle-time</span><span class="v">Cursor-based sweeper command (6.2+, cleans orphan PELs in 7.0+) guarded by a minimum idle threshold to avoid stealing live work.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue (DLQ)</span><span class="v">Secondary capped stream storing poison messages that exceeded <code>MAX_DELIVERIES</code>, moved atomically with <code>MULTI(XADD + XACK)</code>.</span></div>
  <div class="kv"><span class="k">At-least-once &amp; Idempotency</span><span class="v">Redelivery is unavoidable on crashes before <code>XACK</code>; dedup and side effects are only atomic inside one DB transaction (<code>UNIQUE</code> constraint) or provider idempotency key — a standalone Redis <code>SET NX</code> key only guards against crashes after the side effect.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Use Pub/Sub only for recoverable hints (L1 cache invalidation with TTL, live fan-out), always on a dedicated <code>redis.duplicate()</code> socket, and prefer <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> when planning for Cluster.</li>
  <li>Bound every Stream on the write path with <code>XADD ... MAXLEN ~ N</code> or <code>MINID</code> (and incremental <code>XTRIM ... LIMIT</code>) — scattered <code>XDEL</code> only leaves tombstones and frees zero RAM.</li>
  <li>Consumer groups compete inside a group and fan-out across groups; always drain <code>'0'</code> on startup before <code>'&gt;'</code>, never call <code>XACK</code> in <code>finally</code>, and make every handler idempotent — atomically via a <code>UNIQUE</code> DB constraint in the same transaction as the side effect (remembering a standalone Redis <code>SET done:&lt;id&gt; NX</code> key only prevents double-charging when a crash hits <em>after</em> the side effect, right before <code>XACK</code>).</li>
  <li>Pair every consumer group with an <code>XAUTOCLAIM</code> sweeper, safe <code>min-idle-time</code> (plus <code>XCLAIM ... JUSTID</code> heartbeats for long jobs), atomic <code>MULTI</code> dead-letter routing for poison messages, and <code>XGROUP DELCONSUMER</code> cleanup.</li>
  <li>Choose between Pub/Sub, List, Stream, BullMQ, RabbitMQ, and Kafka using the lab's decision order (extending Lesson 8.5's three questions) plus real <code>MEMORY USAGE / XLEN</code> capacity math, and verify <code>appendonly=yes</code> with <code>maxmemory-policy=noeviction</code> — because you saw live that <code>allkeys-lru</code> evicts an entire Stream key under memory pressure and <code>appendonly=no</code> loses unsaved entries on restart.</li>
</ul>
<p><strong>Cleanup after finishing:</strong> remove the dedicated Lab 8 container to free port <code>6379</code> for Chapter 9:</p>
<pre><code class="language-bash">docker rm -f lab8-redis</code></pre>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Redis Docs — Data Types (Streams &amp; Pub/Sub)</span><span class="lc-sub">Reference guides on Redis Streams internals, radix macro-nodes, consumer groups, PEL recovery, and Pub/Sub semantics.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Official Redis Command Reference</span><span class="lc-sub">Full specifications for PUBLISH, SUBSCRIBE, SPUBLISH, XADD, XTRIM, XREAD, XGROUP, XREADGROUP, XPENDING, XCLAIM, XAUTOCLAIM, and XINFO.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis — Redis Client for Node.js</span><span class="lc-sub">Official documentation for duplicate() subscriber sockets, pipeline() batching, multi() transactions, and Stream commands in Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Reference for node:perf_hooks (performance.now), timers (setInterval heartbeats), and async ESM scripting in Node.js 22+.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab 8 · Pub/Sub, Stream, Nhóm tiêu thụ, XAUTOCLAIM và Thư chết</span>
<h2>Chặn đứt bức thư biến mất cho LabFlow: Pub/Sub, Stream, nhóm tiêu thụ, XAUTOCLAIM và thư chết</h2>
<p class="lead">Hai tuần trước ngày LabFlow mở đăng ký phòng lab và gửi biên nhận email tự động cho 600 sinh viên FPTU, đợt kiểm thử trên môi trường dàn dựng làm lộ năm sự cố nhắn tin đau đầu: một bạn cùng nhóm đẩy việc gửi email lên Redis Pub/Sub — mất sạch việc trong 4 giây deploy, chạy trùng mỗi email ba lần trên ba worker, và làm nổ hàng loạt lệnh <code>GET</code> chẳng liên quan vì lỗi chế độ đăng ký; một Stream không đặt trần rò RAM dù đã xoá hàng nghìn mục bằng <code>XDEL</code>; một nhóm tiêu thụ nuốt mất việc lỗi ngay trong khối <code>finally</code> và trừ tín dụng sinh viên hai lần sau cú sập; một tiến trình quét đặt <code>min-idle-time</code> quá ngắn đi cướp việc của worker khoẻ trong khi thông điệp độc lặp vô tận; và hàng đợi lại chạy trên Redis cấu hình làm cache với <code>allkeys-lru</code> và <code>appendonly no</code>. Trong lab này bạn tự tay tái hiện từng sự cố trên Redis thật và triển khai bản sửa chuẩn production.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-6">Lab 6</a> và <a href="/courses/redis/learn?lessonSlug=rd-lab-7">Lab 7</a>, nhóm bạn đang vận hành <strong>LabFlow</strong> (nền tảng đặt phòng lab, mượn thiết bị IoT và thông báo tự động của đồ án SWP391) trên Node.js + Express + PostgreSQL + Redis. Vì các việc chậm như gửi email biên nhận, dựng báo cáo PDF hay gọi AI chấm bài không thể giữ kết nối HTTP chờ lâu (Cloudflare cắt request quá ~100–125 giây với lỗi 524), cả nhóm đẩy chúng sang Redis. Đội QA vừa mở sáu phiếu chặn phát hành:</p>
<ul>
  <li><strong>Việc biến mất và gửi trùng email trên Pub/Sub:</strong> Việc đặt phòng gửi qua <code>PUBLISH</code> biến mất mỗi khi worker khởi động lại (trả về <code>0</code>), chạy ba lần khi có ba worker cùng nghe, và làm hỏng các lệnh <code>GET</code> khác vì gọi <code>subscribe()</code> ngay trên kết nối chính (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Bài 8.1</a>).</li>
  <li><strong>Nhật ký không trần và bóng ma bộ nhớ XDEL:</strong> Stream nhật ký đặt phòng phình không phanh; một job dọn định kỳ thử xoá bớt bằng <code>XDEL</code> rải rác làm <code>XLEN</code> tụt mạnh nhưng <code>MEMORY USAGE</code> không giảm lấy một byte (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Bài 8.2</a>).</li>
  <li><strong>Nuốt việc lỗi và trừ tín dụng hai lần:</strong> Worker nhóm tiêu thụ gọi <code>XACK</code> bên trong <code>finally</code> (xoá sạch việc hỏng khỏi PEL), lúc bật lại nhảy thẳng vào <code>&gt;</code> bỏ rơi mục đang chờ (<code>0</code>), và trừ tín dụng hai lượt khi worker chết ngay trước lệnh <code>XACK</code> (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Bài 8.3</a>).</li>
  <li><strong>Worker chết bỏ rơi việc, cướp việc sống và vòng lặp thông điệp độc:</strong> Worker bị giết để lại mục kẹt mãi trong PEL; tiến trình quét đặt <code>min-idle-time</code> ngắn hơn thời gian chạy thật của một việc chậm (gây chạy trùng 2 lần song song), dùng sai <code>XCLAIM ... JUSTID</code> khiến bộ đếm thử lại đứng im, và thiếu stream thư chết (<a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Bài 8.4</a>).</li>
  <li><strong>Chọn sai phương tiện và chạy hàng đợi trên Redis cache:</strong> Cả nhóm tranh cãi Pub/Sub, List, Stream, BullMQ hay Kafka theo cảm tính mà chưa đo số byte mỗi mục và chưa kiểm <code>appendonly</code> cùng <code>maxmemory-policy</code> trước khi giao dữ liệu không thể mất (<a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Bài 8.5</a>).</li>
  <li><strong>Kiểm toán PR sự cố lúc 2 giờ sáng:</strong> Một PR dàn dựng viết vội gom bốn lỗi âm thầm của Chương 8 lọt qua bài kiểm đường đẹp. Bạn phải tự chẩn đoán trên Redis sống và đưa kết quả từ <code>0/4 passed</code> lên <code>4/4 passed</code>.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 85–115 phút. Lab này luyện trọn vẹn cả năm bài của Chương 8: <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">8.1 Pub/Sub</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">8.2 Stream</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">8.3 Nhóm tiêu thụ</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">8.4 XCLAIM, XAUTOCLAIM và thư chết</a>, và <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">8.5 Chọn công cụ nhắn tin</a> (xem thêm liên kết thực chiến phía Node.js ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-5-pubsub-streams">Node.js 12.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 BullMQ</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 thử lại &amp; lặp-lại-vô-hại</a>; cấu hình lưu lâu dài và đẩy khoá sẽ học sâu ở <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Bài 9.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Bài 9.4</a>).</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — loa hành lang, sổ giao ca và bảng phiếu trực quầy.</strong> <strong>Pub/Sub</strong> giống cái loa phát thanh ở hành lang trường: ai đang đứng đó lúc phát thì nghe được, bước ra khỏi cửa trễ một giây là lỡ vĩnh viễn — không ai phát lại. <strong>Stream</strong> giống cuốn sổ giao ca đánh số trang theo đồng hồ: việc mới ghi nối vào cuối, nhiều phòng ban (nhóm tiêu thụ) đọc cùng một cuốn ở trang riêng của mình, người đi vắng quay lại vẫn đọc tiếp đúng dòng đang dở. <strong>Nhóm tiêu thụ + PEL</strong> giống bảng phân công trực quầy: mỗi phiếu yêu cầu chỉ giao cho đúng một nhân viên trong nhóm và ghim lên bảng ở trạng thái "đang xử lý" cho tới khi làm xong mới rút phiếu (<code>XACK</code>). Còn <strong><code>XAUTOCLAIM</code> + <code>min-idle-time</code> + Thư chết (DLQ)</strong> giống trưởng ca đi kiểm phiếu quá hạn: nhân viên nào ngất giữa ca thì chuyển phiếu cho người khác làm tiếp — nhưng đừng kiểm quá sớm kẻo cướp việc người đang làm — còn phiếu nào lỗi hỏng quá 3 lần thì bỏ sang khay "hồ sơ lỗi chờ người kiểm tra" (DLQ) để khỏi làm tắc cả hàng.</p></div>

<div class="note-ct"><p><strong>Song song thực tế trên cuongthai.com:</strong> Mọi khuôn mẫu trong lab này đều gắn thẳng với vận hành thật của cuongthai.com. Thứ nhất, <strong>Cloudflare cắt request quá ~100–125 giây</strong> (lỗi 524), nên mọi tác vụ AI hoặc dựng báo cáo lâu phải đi sang hàng đợi nền thay vì giữ HTTP request chờ. Thứ hai, ngày <strong>10/10/2026</strong>, một lượt chạy tự động gửi nhầm hàng loạt email báo cáo thật ra ngoài — lời nhắc trực diện vì sao worker gửi email bắt buộc phải lặp-lại-vô-hại (idempotent) và tuyệt đối không được chạy trên Pub/Sub toả tin. Thứ ba, <strong>CT Work</strong> giao việc cho agent AI bằng cơ chế <em>lease</em> (thuê việc có hạn) kèm nhịp tim (heartbeat) và một bộ quét chạy mỗi 60 giây gắn cờ <code>Blocked</code> cho lease hết hạn — đúng y kiến trúc PEL + nhịp tim <code>XCLAIM ... JUSTID</code> + tiến trình quét <code>XAUTOCLAIM</code> bạn sẽ tự viết ở Nhiệm vụ 4.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Pub/Sub (8.1)</span><span class="lz-v">Chỉ dùng cho lời mách hồi phục được: tách kết nối bằng <code>redis.duplicate()</code>, soi bằng <code>PUBSUB</code>, vô hiệu cache L1 có TTL đỡ lưng, và dùng <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> (7.0+) cho Cluster.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Nhật ký Stream (8.2)</span><span class="lz-v">Nhật ký ghi thêm có mã <code>ms-seq</code>: phát lại từ mã đã lưu, đọc chặn trên socket riêng bằng <code>XREAD BLOCK</code>, chặn RAM ngay khi ghi bằng <code>MAXLEN ~</code> / <code>MINID</code> (không dựa vào <code>XDEL</code> rải rác).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Nhóm tiêu thụ (8.3)</span><span class="lz-v">Chia bên trong nhóm, toả giữa các nhóm: <code>MKSTREAM</code> + bỏ qua <code>BUSYGROUP</code>, vét <code>0</code> lúc khởi động trước <code>&gt;</code>, không <code>XACK</code> trong <code>finally</code>, và bảo vệ handler bằng <code>SET done:&lt;id&gt; 1 NX EX</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Hồi phục &amp; DLQ (8.4)</span><span class="lz-v">Vòng quét <code>XAUTOCLAIM</code>, nhịp tim <code>XCLAIM ... JUSTID</code> cho việc dài, chuyển thư chết nguyên tử bằng <code>MULTI(XADD dead + XACK)</code> sau <code>MAX_DELIVERIES</code>, dọn PEL mồ côi (7.0+) và <code>XGROUP DELCONSUMER</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Chọn &amp; kiểm bền (8.5)</span><span class="lz-v">Đo thực nghiệm Pub/Sub vs List vs Stream (pipelined), chạy phép tính RAM <code>MEMORY USAGE / XLEN</code>, áp 3 câu hỏi quyết định (gồm BullMQ/Kafka/RabbitMQ), và kiểm <code>appendonly</code> + <code>maxmemory-policy</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong lab này, bạn tự tin nói được:</p>
<ul>
  <li>Tôi tự chứng minh được ba kiểu hỏng của Pub/Sub (mất tin khi <code>PUBLISH</code> trả <code>0</code>, 3 worker chạy trùng 3 lần, và nổ lệnh thường vì chế độ đăng ký RESP2), sửa bằng <code>redis.duplicate()</code>, soi kênh sống bằng <code>PUBSUB</code>, và dùng Pub/Sub chia mảnh <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>.</li>
  <li>Tôi dựng được nhật ký sự kiện bằng Stream có phát lại và <code>XREAD BLOCK</code> trên kết nối riêng, truy vấn theo mốc thời gian từ nửa trái mã <code>ms-seq</code>, chứng minh <code>XDEL</code> rải rác không trả RAM, và giải phóng bộ nhớ thật bằng <code>XADD MAXLEN ~</code>, <code>XTRIM ... LIMIT</code> và <code>MINID</code>.</li>
  <li>Tôi vận hành được nhiều nhóm tiêu thụ độc lập (chia việc bên trong nhóm, toả đủ giữa các nhóm), viết vòng lặp worker chống mất việc (vét <code>'0'</code> lúc khởi động trước <code>'&gt;'</code>, không <code>XACK</code> trong <code>finally</code>), làm handler lặp-lại-vô-hại bằng mã mục stream, và đọc <code>XINFO GROUPS</code> (<code>lag</code>, <code>pending</code>, <code>entries-read</code>).</li>
  <li>Tôi cứu được việc của worker chết bằng tiến trình quét <code>XAUTOCLAIM</code>, chống cướp việc đang chạy bằng <code>min-idle-time</code> đủ rộng kèm nhịp tim <code>XCLAIM ... JUSTID</code>, đẩy thông điệp độc sang stream thư chết nguyên tử qua <code>MULTI</code>, dọn consumer bóng ma, và phát lại DLQ sau khi sửa lỗi.</li>
  <li>Tôi đo được tốc độ và mất tin giữa các phương tiện, tính dung lượng RAM mỗi mục bằng Lua <code>MEMORY USAGE / XLEN</code>, phân loại đúng yêu cầu giữa Pub/Sub, List, Stream, BullMQ, RabbitMQ và Kafka, kiểm toán <code>appendonly</code>/<code>maxmemory-policy</code>, và kiểm toán xong PR sự cố 2 giờ sáng.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn lab):</strong> Cả sáu script sự cố tái hiện nguyên văn lỗi; cả sáu script lời giải thoát mã <code>0</code> trên Redis 7.4+ cục bộ; Nhiệm vụ 1 đọc được <code>GET</code> trên <code>mainClient</code>, xoá sạch cả hai cache L1 (<code>app1=false, app2=false</code>) và nhận tin <code>SPUBLISH</code>; Nhiệm vụ 2 chứng minh <code>XDEL</code> rải rác trả <code>delta=0 bytes</code> trong khi <code>XTRIM MAXLEN ~ 5000 LIMIT 5000</code> giảm mạnh nút radix và giải phóng RAM thật; Nhiệm vụ 3 đạt <code>Overlap: 0</code> trong <code>fulfillment</code>, đủ 6 đơn ở <code>audit</code> và giữ <code>credits=25</code> không trừ trùng sau khi sập trước <code>XACK</code>; Nhiệm vụ 4 đạt <code>Mid-run sweep claimed=0</code> nhờ nhịp tim <code>JUSTID</code>, <code>orphanCleaned=1</code>, <code>deadLettered=1</code> ở <code>_deliveries=4</code>, phát lại DLQ sạch và chốt <code>pending=0, lag=0, DLQ XLEN=0</code>; Nhiệm vụ 5 chứng minh <code>Stream LOST=0</code> so với Pub/Sub/List, <code>Pipelined XADD faster: true</code>, ra đúng phép tính dung lượng, 6/6 tình huống chọn công cụ và kiểm toán độ bền; Nhiệm vụ 6 đổi <code>0/4 passed</code> thành <code>4/4 passed</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+ (mọi tệp là ESM thuần <code>.mjs</code>; nếu bạn viết TypeScript <code>.ts</code>, Node 22.18+ và 23.6+ chạy thẳng mặc định còn bản Node 22 cũ hơn cần thêm <code>--experimental-strip-types</code>), Docker, và Redis 7.4+ (hoặc 8.x). Mọi lệnh trong lab đều có sẵn từ Redis 7.4+ (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, chỉ số <code>lag</code> trong <code>XINFO GROUPS</code> và mảng phần tử thứ ba <code>deletedIds</code> của <code>XAUTOCLAIM</code> có từ Redis 7.0; <code>XTRIM MINID</code> và <code>XPENDING IDLE</code> có từ Redis 6.2). Toàn bộ các khối <code>.out</code> bên dưới được đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1) — <strong>máy bạn sẽ khác ở số byte chính xác của <code>MEMORY USAGE</code> (giữa 7.4 và 8.2) cùng tốc độ mili giây / tốc độ thông điệp mỗi giây</strong>, nên mọi điều kiện "Đạt khi" đều chỉ dựa trên các bất biến ổn định.</p>
<div class="callout warn"><p><strong>Cảnh báo — mọi script đều gọi <code>FLUSHDB</code> lúc bắt đầu:</strong> Mỗi script sự cố, khung khởi đầu và lời giải đều xoá sạch cơ sở dữ liệu Redis đang nối vào để lần chạy tái lập sạch sẽ. <strong>Tuyệt đối không trỏ <code>REDIS_PORT</code> vào Redis đang dùng chung</strong> chứa dữ liệu thật — hãy bật container riêng <code>lab8-redis</code> như bên dưới.</p></div>
<pre><code class="language-bash"># 1. Bật một container Redis 7.4+ RIÊNG cho Lab 8 trên cổng mặc định 6379 (chỉ gắn 127.0.0.1)
docker run -d --name lab8-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Kiểm tra kết nối (dùng cổng mặc định 6379 nên trên máy bạn bỏ -p)
redis-cli PING
# Hoặc nếu máy bạn chưa cài sẵn redis-cli:
docker exec -it lab8-redis redis-cli PING

# (Nếu cổng 6379 trên máy bạn đang bận, hãy đổi sang cổng 6391:
#  docker run -d --name lab8-redis -p 127.0.0.1:6391:6379 redis:7.4-alpine
#  export REDIS_PORT=6391   # và thêm -p 6391 khi gõ redis-cli)

# 2. Tạo thư mục làm việc của lab và cài ioredis
mkdir -p lab-redis-ch8 &amp;&amp; cd lab-redis-ch8
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Ghi chú về cổng và lệnh terminal:</em> Mọi script mặc định nối vào <code>127.0.0.1:6379</code> (đổi được qua biến môi trường <code>REDIS_PORT</code>), nên khi gõ <code>redis-cli</code> trên máy bạn không cần thêm <code>-p</code>. Bạn có thể soi trực tiếp Pub/Sub, Stream, nhóm tiêu thụ và cấu hình độ bền bằng các lệnh sau:</p>
<pre><code class="language-bash"># Các lệnh redis-cli hay dùng để soi Chương 8 (trên máy bạn dùng cổng 6379 nên bỏ -p)
redis-cli PUBSUB CHANNELS
redis-cli CONFIG GET client-output-buffer-limit
redis-cli XINFO STREAM labflow:bookings
redis-cli XINFO GROUPS labflow:bookings
redis-cli XINFO CONSUMERS labflow:bookings fulfillment
redis-cli XPENDING labflow:bookings fulfillment - + 10
redis-cli CONFIG GET appendonly
redis-cli CONFIG GET maxmemory-policy</code></pre>
<p><strong>Cấu trúc thư mục khởi đầu:</strong></p>
<pre><code class="language-text">lab-redis-ch8/
├── package.json                       ("type": "module", dependency: "ioredis")
├── 01-pubsub-buggy.mjs                (Nhiệm vụ 1 sự cố — PUBLISH=0 mất tin, chạy trùng 3x, lỗi chế độ đăng ký)
├── 01-pubsub-fixed.mjs                (Nhiệm vụ 1 khung khởi đầu — duplicate(), PUBSUB, cache L1, SPUBLISH)
├── 02-stream-buggy.mjs                (Nhiệm vụ 2 sự cố — stream không trần, XDEL rải rác delta=0 byte, mã sai thứ tự)
├── 02-stream-fixed.mjs                (Nhiệm vụ 2 khung khởi đầu — MAXLEN ~, XREAD BLOCK, phát lại, XTRIM LIMIT/MINID)
├── 03-group-buggy.mjs                 (Nhiệm vụ 3 sự cố — thiếu MKSTREAM, XACK trong finally, bỏ vét '0', trừ tiền 2 lần)
├── 03-group-fixed.mjs                 (Nhiệm vụ 3 khung khởi đầu — 2 nhóm, vòng lặp worker, chống trùng SET NX EX, XINFO)
├── 04-xclaim-buggy.mjs                (Nhiệm vụ 4 sự cố — worker chết kẹt PEL, min-idle ngắn chạy 2 lần, bẫy JUSTID)
├── 04-xclaim-fixed.mjs                (Nhiệm vụ 4 khung khởi đầu — nhịp tim JUSTID, XAUTOCLAIM, DLQ MULTI, phát lại DLQ)
├── 05-choose-bench-buggy.mjs          (Nhiệm vụ 5 sự cố — so sánh mất tin Pub/Sub vs List vs Stream &amp; rủi ro Redis cache)
├── 05-choose-bench-fixed.mjs          (Nhiệm vụ 5 khung khởi đầu — benchmark 4 chế độ, Lua tính RAM, 3 câu hỏi, kiểm bền)
└── 06-incident-pr-audit.mjs           (Nhiệm vụ 6 kiểm toán PR 2 giờ sáng — chẩn đoán &amp; sửa 4 lỗi ẩn Chương 8)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch8/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-8 (11 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch8/ vừa tạo ở trên

cat &gt; 01-pubsub-buggy.mjs &lt;&lt;'EOF'
// Task 1 Incident: 01-pubsub-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng Redis Pub/Sub sai cách (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const w1 = new Redis({ host: '127.0.0.1', port: PORT });
  const w2 = new Redis({ host: '127.0.0.1', port: PORT });
  const w3 = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Nhiều-nhất-một-lần (at-most-once): PUBLISH khi chưa có ai nghe trả 0 và mất vĩnh viễn
    console.log('=== 1. At-most-once: PUBLISH before subscriber connects ===');
    const r0a = await redis.publish('labflow:jobs:email', 'booking:1001');
    const r0b = await redis.publish('labflow:jobs:email', 'booking:1002');
    console.log('PUBLISH while offline -&gt; receivers:', r0a, r0b, '(both VANISHED forever)');

    const lateReceived = [];
    w1.on('message', (_ch, msg) =&gt; lateReceived.push(msg));
    await w1.subscribe('labflow:jobs:email');
    const r1 = await redis.publish('labflow:jobs:email', 'booking:1003');
    await sleep(60);
    console.log('PUBLISH after w1 joined -&gt; receivers:', r1);
    console.log('w1 received only:', JSON.stringify(lateReceived), '(missed 1001 &amp; 1002)');

    // 2. Bẫy dùng Pub/Sub làm hàng đợi việc: 3 worker nhận CÙNG 1 việc (chạy 3 lần!)
    console.log('&#92;n=== 2. Pub/Sub as a job queue: 3 workers duplicate the same job ===');
    const executedBy = [];
    w2.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w2:&#36;{msg}&#96;));
    w3.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w3:&#36;{msg}&#96;));
    await w2.subscribe('labflow:jobs:email');
    await w3.subscribe('labflow:jobs:email');
    // w1 đã nghe từ trước -&gt; tổng 3 worker cùng nghe
    const pubCount = await redis.publish('labflow:jobs:email', 'job:send-invoice-55');
    await sleep(60);
    console.log('PUBLISH job:send-invoice-55 -&gt; receivers:', pubCount);
    console.log('Total executions (w1 + w2 + w3):', 1 + executedBy.length, '-&gt; duplicated on:', ['w1:job:send-invoice-55', ...executedBy].sort().join(', '));

    // 3. Chế độ đăng ký trên kết nối chính (RESP2): gọi GET bị ném lỗi
    console.log('&#92;n=== 3. Subscriber mode breaks normal commands on the same connection ===');
    await redis.set('labflow:room:A101', 'available');
    console.log('DBSIZE before subscribe (channels are NOT keys):', await redis.dbsize());
    await redis.subscribe('labflow:alerts');
    try {
      await redis.get('labflow:room:A101');
    } catch (err) {
      console.log('GET on subscribed connection threw:', err.message);
    }

    // 4. Kiểm tra giới hạn bộ đệm đầu ra cho pubsub (bảo vệ RAM khi bên nhận chậm)
    console.log('&#92;n=== 4. Slow subscriber protection (client-output-buffer-limit) ===');
    const inspector = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const cfg = await inspector.config('GET', 'client-output-buffer-limit');
      console.log('client-output-buffer-limit:', cfg[1]);
    } finally {
      await inspector.quit();
    }
  } finally {
    w1.disconnect();
    w2.disconnect();
    w3.disconnect();
    redis.disconnect();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-pubsub-fixed.mjs &lt;&lt;'EOF'
// Task 1 Starter: 01-pubsub-fixed.mjs
// Sửa đúng kiến trúc Pub/Sub cho LabFlow: tách kết nối, soi kênh, vô hiệu cache L1, và SPUBLISH (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const mainClient = new Redis({ host: '127.0.0.1', port: PORT });
  // TODO 1: Tạo 2 kết nối đăng ký riêng bằng mainClient.duplicate() (app1Sub, app2Sub)
  //         và 1 kết nối đăng ký theo mẫu / shard (shardSub) để mainClient không bao giờ rơi vào subscriber mode.
  const app1Sub = null;
  const app2Sub = null;
  const shardSub = null;

  try {
    await mainClient.flushdb();
    await mainClient.set('labflow:room:A101', 'open', 'EX', 60);

    // Giả lập bộ đệm cục bộ L1 trên 2 máy ứng dụng Express (có TTL 60s đỡ lưng nếu lỡ tin)
    const app1Cache = new Map([['room:A101', 'open']]);
    const app2Cache = new Map([['room:A101', 'open']]);
    const patternEvents = [];
    const shardEvents = [];

    // TODO 2: Đăng ký 'labflow:cache:invalidate' trên cả app1Sub và app2Sub:
    //         khi nhận được tên khoá (vd 'room:A101'), xoá nó khỏi app1Cache / app2Cache.
    //         Đồng thời cho app1Sub gọi psubscribe('labflow:room:*') để nhận thông báo phòng theo mẫu glob.

    // TODO 3: Dùng mainClient (vẫn chạy lệnh thường bình thường!) để:
    //         - Đọc lại 'labflow:room:A101' (chứng minh kết nối chính không bị khoá)
    //         - Gọi PUBSUB CHANNELS 'labflow:*', PUBSUB NUMSUB cho cả 'labflow:cache:invalidate' và 'labflow:empty' (để thấy 0), và PUBSUB NUMPAT
    //         - PUBLISH 'labflow:cache:invalidate' 'room:A101', PUBLISH 'labflow:room:A101' 'maintenance', và PUBLISH cả 'labflow:empty' 'ping' (để thấy empty=0)

    // TODO 4: Dùng Pub/Sub chia mảnh (Redis 7.0+):
    //         - shardSub.ssubscribe('labflow:shard:room1') và lắng nghe sự kiện 'smessage'
    //         - mainClient.spublish('labflow:shard:room1', 'sensor:temp=26.4')
    //         - Soi bằng mainClient.call('PUBSUB', 'SHARDCHANNELS') và mainClient.call('PUBSUB', 'SHARDNUMSUB', 'labflow:shard:room1')

    await sleep(80);
    console.log('TODO not implemented yet:', { app1Sub: !!app1Sub, app2Sub: !!app2Sub, shardSub: !!shardSub, app1Cache: app1Cache.size, app2Cache: app2Cache.size, patternEvents, shardEvents });
  } finally {
    app1Sub?.disconnect();
    app2Sub?.disconnect();
    shardSub?.disconnect();
    await mainClient.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-stream-buggy.mjs &lt;&lt;'EOF'
// Task 2 Incident: 02-stream-buggy.mjs
// Tái hiện bẫy stream không trần, bia mộ XDEL không trả RAM, và mã tường minh sai thứ tự (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseXInfo(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Ghi 25.000 mục KHÔNG đặt MAXLEN -&gt; stream phình tự do
    console.log('=== 1. Unbounded stream + scattered XDEL tombstones ===');
    const TOTAL = 25_000;
    const BATCH = 1000;
    for (let start = 0; start &lt; TOTAL; start += BATCH) {
      const pipe = redis.pipeline();
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.xadd('labflow:events:leaky', '*', 'seq', String(i), 'room', &#96;R&#36;{i % 20}&#96;, 'payload', &#96;check-in:&#36;{i}&#96;);
      }
      await pipe.exec();
    }

    const lenBefore = await redis.xlen('labflow:events:leaky');
    const memBefore = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoBefore = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('Before XDEL -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes', lenBefore, infoBefore['radix-tree-nodes'], memBefore);

    // 2. Xoá rải rác 2.000 mục (cách đều nhau) bằng XDEL -&gt; XLEN giảm nhưng RAM KHÔNG về!
    const all = await redis.xrange('labflow:events:leaky', '-', '+');
    const scatteredIds = [];
    for (let i = 0; i &lt; all.length &amp;&amp; scatteredIds.length &lt; 2000; i += 12) {
      scatteredIds.push(all[i][0]);
    }
    const delCount = await redis.xdel('labflow:events:leaky', ...scatteredIds);

    const lenAfter = await redis.xlen('labflow:events:leaky');
    const memAfter = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoAfter = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('XDEL scattered deleted:', delCount);
    console.log('After XDEL  -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes (delta=%d bytes)',
      lenAfter, infoAfter['radix-tree-nodes'], memAfter, memAfter - memBefore);

    // 3. Thử ghi mã tường minh không tăng nghiêm ngặt -&gt; Redis từ chối
    console.log('&#92;n=== 2. Explicit non-monotonic ID rejected ===');
    try {
      await redis.xadd('labflow:events:leaky', '1-0', 'seq', 'bad');
    } catch (err) {
      console.log('XADD with stale ID threw:', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-stream-fixed.mjs &lt;&lt;'EOF'
// Task 2 Starter: 02-stream-fixed.mjs
// Dựng cuốn nhật ký sự kiện LabFlow bằng Stream: ghi có trần MAXLEN ~, đọc chặn, phát lại, cắt theo tuổi MINID (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const writer = new Redis({ host: '127.0.0.1', port: PORT });
  const reader = writer.duplicate(); // kết nối riêng cho XREAD BLOCK
  try {
    await writer.flushdb();

    // TODO 1: Ghi 3 sự kiện đặt phòng vào 'labflow:events' với XADD kèm MAXLEN '~' 1000 '*':
    //         (room='A101', action='booked', student='sv01'), (room='B202', action='booked', student='sv02'),
    //         (room='A101', action='checked-in', student='sv01').
    //         Kiểm tra TYPE, OBJECT ENCODING, XLEN, XRANGE - + COUNT 2 và XREVRANGE + - COUNT 1.

    // TODO 2: Đọc mục mới theo thời gian thực bằng XREAD BLOCK 1500 STREAMS labflow:events '&#36;' trên kết nối reader,
    //         đồng thời sau 50ms writer ghi thêm sự kiện thứ 4 (room='C303', action='booked', student='sv03').
    //         Sau đó mô phỏng một dịch vụ vừa khởi động lại từ mã thứ 2 (lastId):
    //         dùng XREAD COUNT 10 STREAMS labflow:events &lt;lastId&gt; để phát lại đủ các mục nằm sau nó.
    //         Truy vấn theo khoảng thời gian từ phần mili giây đầu tiên của mã mục: XRANGE &lt;firstMs&gt; +.

    // TODO 3: Nạp 25.000 mục vào 'labflow:events:big', đo XLEN &amp; MEMORY USAGE SAMPLES 0,
    //         rồi cắt từng bước bằng XTRIM 'labflow:events:big' MAXLEN '~' 5000 LIMIT 5000 (chạy vòng lặp tới khi ngừng cắt)
    //         và so sánh bộ nhớ trước/sau (chứng minh XTRIM thật sự giải phóng nút radix).
    //         Cuối cùng minh hoạ XTRIM MINID trên 'labflow:events' (giữ từ mã thứ 3 trở về sau).

    await sleep(20);
    console.log('TODO not implemented yet:', typeof fieldsToObj);
  } finally {
    await reader.quit();
    await writer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-group-buggy.mjs &lt;&lt;'EOF'
// Task 3 Incident: 03-group-buggy.mjs
// Tái hiện 4 lỗi nhóm tiêu thụ: thiếu MKSTREAM, XACK trong finally, bỏ qua vét '0', và trừ tín dụng 2 lần (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Tạo nhóm khi stream chưa tồn tại và QUÊN MKSTREAM
    console.log('=== 1. XGROUP CREATE without MKSTREAM on missing key ===');
    try {
      await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '&#36;');
    } catch (err) {
      console.log('XGROUP CREATE threw:', err.message);
    }

    // Tạo nhóm đúng để tái hiện các lỗi tiếp theo
    await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '&#36;', 'MKSTREAM');

    // 2. Bẫy gọi XACK trong finally: handler ném lỗi nhưng việc vẫn bị gỡ khỏi PEL và biến mất!
    console.log('&#92;n=== 2. Bug: XACK inside finally silently drops failed job ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-BAD-1', 'fail', '1');
    const batch1 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 1, 'STREAMS', 'labflow:bookings', '&gt;');
    const [badId, badFields] = batch1[0][1][0];
    const badJob = fieldsToObj(badFields);
    let caughtErr = '';
    try {
      if (badJob.fail === '1') throw new Error('SMTP gateway timeout');
    } catch (err) {
      caughtErr = err.message;
    } finally {
      // BUG: ack trong finally -&gt; công việc thất bại bị xoá khỏi PEL vĩnh viễn!
      await redis.xack('labflow:bookings', 'fulfillment', badId);
    }
    const pendingAfterFinally = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Handler failed with "%s", yet XPENDING count is:', caughtErr, pendingAfterFinally[0], '(LOST FOREVER!)');

    // 3. Bẫy khởi động lại worker nhảy thẳng vào '&gt;' mà không vét '0' -&gt; mục cũ kẹt mãi trong PEL
    console.log('&#92;n=== 3. Bug: Worker restarts straight to "&gt;" and abandons PEL ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-101', 'fee', '10');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-102', 'fee', '10');
    const batch2 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 2, 'STREAMS', 'labflow:bookings', '&gt;');
    // Giả lập: worker-1 xử lý xong BK-101, ack nó, rồi SẬP trước khi kịp xử lý BK-102
    await redis.xack('labflow:bookings', 'fulfillment', batch2[0][1][0][0]);
    // Worker-1 khởi động lại nhưng chỉ đọc '&gt;' (mục mới)
    const restartRead = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '&gt;');
    const pendingAfterRestart = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Restart reading "&gt;" returned:', restartRead, '| still stuck in PEL:', pendingAfterRestart[0]);

    // 4. Bẫy không lặp-lại-vô-hại (non-idempotent): chết giữa lúc trừ tín dụng và XACK -&gt; trừ 2 lần!
    console.log('&#92;n=== 4. Bug: Non-idempotent handler double-charges on redelivery ===');
    let studentCredits = 100;
    const stuckRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [stuckId, stuckFields] = stuckRes[0][1][0];
    const stuckJob = fieldsToObj(stuckFields);
    // Lần 1: trừ tín dụng thành công, nhưng tiến trình chết NGAY TRƯỚC khi gửi XACK
    studentCredits -= Number(stuckJob.fee);
    console.log('Attempt 1 deducted %s -&gt; credits=%d (crashed BEFORE XACK!)', stuckJob.fee, studentCredits);
    // Lần 2: worker bật lại vét '0', nhận lại đúng mục đó và trừ thêm lần nữa!
    const retryRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [retryId, retryFields] = retryRes[0][1][0];
    studentCredits -= Number(fieldsToObj(retryFields).fee);
    await redis.xack('labflow:bookings', 'fulfillment', retryId);
    console.log('Attempt 2 (same entry=%s) deducted again -&gt; credits=%d (expected 90, DOUBLE CHARGED!)', retryId === stuckId, studentCredits);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-group-fixed.mjs &lt;&lt;'EOF'
// Task 3 Starter: 03-group-fixed.mjs
// Dựng dàn worker nhóm tiêu thụ chuẩn: 2 nhóm độc lập, chia việc trong nhóm, vét '0' lúc khởi động, lặp-lại-vô-hại &amp; XINFO (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:bookings';

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết ensureGroup(redis, stream, group) gọi XGROUP CREATE ... '&#36;' MKSTREAM
//         - Trả 'CREATED' khi tạo mới thành công.
//         - Nếu thông báo lỗi chứa 'BUSYGROUP' -&gt; trả 'EXISTS' (mọi lỗi khác phải ném lại).
async function ensureGroup(redis, stream, group) {
  throw new Error('TODO 1: implement ensureGroup');
}

// TODO 2: Viết processEntryIdempotent(redis, entryId, job, ledger, opts = {}):
//         - Nếu job.fail === '1' -&gt; ném lỗi ngay (không đặt khoá done, không trừ tín dụng).
//         - Dùng chính entryId làm khoá chống trùng: SET labflow:done:&lt;entryId&gt; 1 EX 86400 NX
//           (Lưu ý thực tế: khoá Redis tách rời chỉ chặn trừ trùng khi crash xảy ra SAU tác dụng phụ, ngay trước XACK;
//            muốn nguyên tử thật sự phải đặt khoá UNIQUE cùng giao dịch DB với bước trừ tín dụng.)
//         - Nếu khoá đã tồn tại (SET trả null) -&gt; tăng ledger.dedupSkipped++, trả { skipped: true }.
//         - Ngược lại trừ ledger.credits -= Number(job.fee) và đẩy job.bookingId vào ledger.appliedBookings.
//         - Nếu opts.simulateCrashBeforeAck === true -&gt; ném lỗi 'SIMULATED_CRASH_BEFORE_XACK' để giả lập chết trước XACK.
//         - Trả { skipped: false }.
async function processEntryIdempotent(redis, entryId, job, ledger, opts = {}) {
  throw new Error('TODO 2: implement processEntryIdempotent');
}

// TODO 3: Viết drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}):
//         - Với fromId === '&gt;' gọi XREADGROUP ... COUNT &lt;count&gt; BLOCK &lt;blockMs&gt; STREAMS &lt;STREAM&gt; '&gt;'
//           (với '0' không cần BLOCK, đọc ngay PEL của consumer).
//         - Nếu kết quả là null (hết giờ BLOCK) -&gt; trả { processed: 0, failed: 0, bookings: [] } bình thường.
//         - Với từng mục: gọi processEntryIdempotent(ackClient, id, job, ledger, opts);
//           CHỈ gọi ackClient.xack(STREAM, group, id) sau khi thành công (tuyệt đối KHÔNG trong finally!).
//         - Trả { processed, failed, bookings }.
async function drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}) {
  throw new Error('TODO 3: implement drainBatch');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const r1 = redis.duplicate();
  const r2 = redis.duplicate();
  const rAudit = redis.duplicate();
  try {
    await redis.flushdb();

    // 1. Tạo nhóm an toàn (MKSTREAM + bỏ qua BUSYGROUP)
    console.log('=== 1. Idempotent group setup (2 independent groups) ===');
    const g1a = await ensureGroup(redis, STREAM, 'fulfillment');
    const g1b = await ensureGroup(redis, STREAM, 'fulfillment');
    const g2 = await ensureGroup(redis, STREAM, 'audit');
    console.log('ensureGroup -&gt; fulfillment(1st)=%s, fulfillment(2nd)=%s, audit=%s', g1a, g1b, g2);

    // 2. Chia việc bên trong nhóm 'fulfillment', toả đủ sang nhóm 'audit'
    console.log('&#92;n=== 2. Compete inside group, fan-out across groups ===');
    for (let i = 1; i &lt;= 6; i++) {
      await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', &#96;BK-&#36;{i}&#96;, 'fee', '10', 'fail', '0');
    }
    const ledger = { credits: 100, appliedBookings: [], dedupSkipped: 0 };
    const w1Res = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 100 });
    const w2Res = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, { count: 3, blockMs: 100 });
    const emptyBlock = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 80 });

    const auditSeen = [];
    const auditRaw = await rAudit.xreadgroup('GROUP', 'audit', 'audit-1', 'COUNT', 10, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of auditRaw[0][1]) {
      auditSeen.push(fieldsToObj(rawFields).bookingId);
      await redis.xack(STREAM, 'audit', id);
    }
    const overlap = w1Res.bookings.filter((b) =&gt; w2Res.bookings.includes(b));
    console.log('fulfillment/worker-1:', JSON.stringify(w1Res.bookings));
    console.log('fulfillment/worker-2:', JSON.stringify(w2Res.bookings));
    console.log('Overlap inside fulfillment:', overlap.length, '| BLOCK timeout processed:', emptyBlock.processed);
    console.log('audit/audit-1 received all:', JSON.stringify(auditSeen));

    // 3. Handler thất bại ở lại PEL + chết sau khi trừ tín dụng (ngay trước XACK) vẫn an toàn nhờ vét '0' &amp; khoá chống trùng
    console.log('&#92;n=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-7-FAIL', 'fee', '10', 'fail', '1');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-8-CRASH', 'fee', '15', 'fail', '0');

    const failRun = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 1, blockMs: 100 });
    const crashRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, {
      count: 1,
      blockMs: 100,
      simulateCrashBeforeAck: true,
    });
    const pendMid = await redis.xpending(STREAM, 'fulfillment');
    console.log('After fail &amp; crash -&gt; failRun.failed=%d, crashRun.failed=%d, PEL pending=%d, credits=%d',
      failRun.failed, crashRun.failed, pendMid[0], ledger.credits);

    const recoveryRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '0', ledger, { count: 10 });
    console.log('worker-2 startup drain("0") -&gt; processed=%d, dedupSkipped=%d, credits=%d (expected 25, NO double charge!)',
      recoveryRun.processed, ledger.dedupSkipped, ledger.credits);

    // 4. Giám sát sức khoẻ bằng XINFO GROUPS &amp; XINFO CONSUMERS (audit chưa đọc 2 mục mới -&gt; lag=2)
    console.log('&#92;n=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===');
    const groups = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    for (const g of groups) {
      console.log('GROUP %s -&gt; consumers=%d, pending=%d, entries-read=%d, lag=%d',
        String(g.name).padEnd(11), g.consumers, g.pending, g['entries-read'], g.lag);
    }
    const consumers = (await redis.xinfo('CONSUMERS', STREAM, 'fulfillment')).map(parseKvList);
    for (const c of consumers) {
      console.log('CONSUMER %s -&gt; pending=%d (idle&gt;=0ms)', String(c.name).padEnd(8), c.pending);
    }
  } finally {
    await r1.quit();
    await r2.quit();
    await rAudit.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-xclaim-buggy.mjs &lt;&lt;'EOF'
// Task 4 Incident: 04-xclaim-buggy.mjs
// Tái hiện 3 sự cố hồi phục worker: mục kẹt vĩnh viễn khi thiếu sweeper, min-idle-time quá ngắn chạy trùng 2 lần, và JUSTID không tăng bộ đếm (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const GROUP = 'emailers';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '&#36;', 'MKSTREAM');

    // 1. Worker chết sau khi lấy việc -&gt; không có sweeper thì nằm kẹt trong PEL mãi mãi
    console.log('=== 1. Dead worker leaves orphaned entries in PEL ===');
    const deadId = await redis.xadd(STREAM, '*', 'job', 'send-receipt', 'orderId', 'ORD-901');
    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');
    await sleep(120);
    const stuck = await redis.xpending(STREAM, GROUP, 'IDLE', 80, '-', '+', 10);
    console.log('XPENDING IDLE &gt;= 80ms -&gt; count=%d, owner=%s, deliveries=%d',
      stuck.length, stuck[0][1], stuck[0][3]);

    // 2. Bẫy min-idle-time quá ngắn (80ms) so với handler chậm hợp lệ (240ms) -&gt; chạy HAI LẦN đồng thời!
    console.log('&#92;n=== 2. Trap: min-idle-time (80ms) &lt; legitimate handler (240ms) ===');
    const slowId = await redis.xadd(STREAM, '*', 'job', 'render-pdf', 'orderId', 'ORD-902');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    let concurrentExecutions = 0;
    const healthyWork = (async () =&gt; {
      await sleep(240); // handler hợp lệ mất 240ms
      concurrentExecutions++;
      await redis.xack(STREAM, GROUP, slowId);
    })();

    // Tiến trình quét đặt min-idle-time quá ngắn (80ms) -&gt; cướp việc của worker-healthy đang sống!
    await sleep(110);
    const stolen = await redis.xclaim(STREAM, GROUP, 'worker-sweeper', 80, slowId);
    if (stolen.length &gt; 0) {
      concurrentExecutions++; // sweeper chạy ĐỒNG THỜI với worker-healthy!
    }
    await healthyWork;
    console.log('Stolen from healthy worker:', stolen.length &gt; 0, '| total executions for ORD-902:', concurrentExecutions, '(DOUBLE EXECUTION!)');

    // 3. Bẫy dùng XCLAIM ... JUSTID cho việc đòi lại: bộ đếm deliveries KHÔNG tăng!
    console.log('&#92;n=== 3. Side effect: XCLAIM ... JUSTID does not increment deliveries ===');
    const beforeJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    await redis.xclaim(STREAM, GROUP, 'worker-monitor', 50, deadId, 'JUSTID');
    const afterJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    console.log('Deliveries before JUSTID=%d -&gt; after JUSTID=%d (poison counter NEVER advances!)',
      beforeJustId[0][3], afterJustId[0][3]);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-xclaim-fixed.mjs &lt;&lt;'EOF'
// Task 4 Starter: 04-xclaim-fixed.mjs
// Tiến trình quét XAUTOCLAIM đầy đủ, nhịp tim XCLAIM JUSTID cho việc dài, DLQ bằng MULTI, dọn consumer bóng ma &amp; phát lại DLQ (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const DLQ_STREAM = 'labflow:jobs:dead';
const GROUP = 'emailers';
const MAX_DELIVERIES = 3;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs):
//         Trong lúc chạy việc dài (workMs), định kỳ mỗi heartbeatEveryMs gọi
//         XCLAIM &lt;STREAM&gt; &lt;GROUP&gt; &lt;consumer&gt; 0 &lt;entryId&gt; JUSTID để đặt lại idle về 0 mà không tăng deliveries;
//         sau khi xong gọi XACK, dọn interval trong finally, và trả về số nhịp tim đã gửi.
async function runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs) {
  throw new Error('TODO 1: implement runLongJobWithHeartbeat');
}

// TODO 2: Viết moveToDeadLetter(redis, entryId, job, deliveries, reason):
//         Dùng redis.multi():
//           - XADD DLQ_STREAM MAXLEN '~' 1000 '*' ... (giữ các trường gốc + _origId, _deliveries, _failedAt, _reason)
//           - XACK STREAM GROUP entryId  (cắt vòng lặp giao lại trong cùng MULTI!)
async function moveToDeadLetter(redis, entryId, job, deliveries, reason) {
  throw new Error('TODO 2: implement moveToDeadLetter');
}

// TODO 3: Viết sweepOnce(redis, sweeperConsumer, minIdleMs, handler):
//         Lặp XAUTOCLAIM STREAM GROUP sweeperConsumer minIdleMs cursor COUNT 20 cho tới khi nextCursor === '0-0'.
//         Cộng dồn deletedIds.length vào stats.orphanCleaned (mảng thứ 3, Redis 7.0+ tự dọn mục PEL mồ côi).
//         Với mỗi mục đòi được:
//           - Đọc số lần giao hiện tại bằng XPENDING STREAM GROUP id id 1
//           - Nếu deliveries &gt; MAX_DELIVERIES -&gt; gọi moveToDeadLetter(..., 'exceeded_max_deliveries'), tăng deadLettered và continue
//           - Ngược lại thử gọi handler(job); thành công thì XACK và tăng acked, thất bại thì tăng retriedFailed (giữ trong PEL).
//         Trả về { claimed, acked, retriedFailed, deadLettered, orphanCleaned }.
async function sweepOnce(redis, sweeperConsumer, minIdleMs, handler) {
  throw new Error('TODO 3: implement sweepOnce');
}

// TODO 4: Viết replayDeadLetter(redis):
//         Đọc các mục trong DLQ_STREAM (XRANGE - +), sửa poison='0', đẩy lại vào STREAM chính kèm replayedFrom=_origId
//         và XDEL mục đó khỏi DLQ_STREAM trong cùng MULTI; trả về số mục đã phát lại.
async function replayDeadLetter(redis) {
  throw new Error('TODO 4: implement replayDeadLetter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '&#36;', 'MKSTREAM');

    // 1. Việc dài (260ms) gửi nhịp tim mỗi 50ms -&gt; sweeper quét lúc 160ms với minIdle=120ms KHÔNG cướp việc!
    console.log('=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===');
    const longId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-LONG', 'poison', '0');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    const longPromise = runLongJobWithHeartbeat(redis, longId, 'worker-healthy', 260, 50);
    await sleep(160);
    const midSweep = await sweepOnce(redis, 'worker-sweeper', 120, async () =&gt; {});
    const hbCount = await longPromise;
    console.log('Mid-run sweep claimed=%d (must be 0!) | heartbeats sent&gt;=2: %s', midSweep.claimed, hbCount &gt;= 2);

    // 2. Worker chết bỏ lại 3 tình huống: ORD-GOOD, ORD-POISON (poison='1'), và ORD-ORPHAN (bị XDEL khỏi stream)
    console.log('&#92;n=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-GOOD', 'poison', '0');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-POISON', 'poison', '1');
    const orphanId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-ORPHAN', 'poison', '0');

    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    await redis.xdel(STREAM, orphanId);

    const jobHandler = async (job) =&gt; {
      if (job.poison === '1') throw new Error('Malformed JSON payload');
    };

    // 3 vòng quét cách nhau 70ms với minIdle=50ms (deliveries: 1 -&gt; 2 -&gt; 3 -&gt; 4 &gt; MAX_DELIVERIES=3 =&gt; DLQ)
    for (let round = 1; round &lt;= 3; round++) {
      await sleep(70);
      const st = await sweepOnce(redis, 'worker-sweeper', 50, jobHandler);
      console.log('Sweep round %d -&gt; claimed=%d, acked=%d, retriedFailed=%d, deadLettered=%d, orphanCleaned=%d',
        round, st.claimed, st.acked, st.retriedFailed, st.deadLettered, st.orphanCleaned);
    }

    // 3. Kiểm tra DLQ, dọn consumer bóng ma bằng XGROUP DELCONSUMER, và phát lại DLQ sau khi sửa lỗi
    console.log('&#92;n=== 3. Ghost consumer cleanup &amp; DLQ replay ===');
    const dlqLenBefore = await redis.xlen(DLQ_STREAM);
    const dlqEntry = fieldsToObj((await redis.xrange(DLQ_STREAM, '-', '+', 'COUNT', 1))[0][1]);
    console.log('DLQ len=%d | entry orderId=%s, _deliveries=%s, hasOrigId=%s, _reason=%s',
      dlqLenBefore, dlqEntry.orderId, dlqEntry._deliveries, Boolean(dlqEntry._origId), dlqEntry._reason);

    const removedPending = await redis.xgroup('DELCONSUMER', STREAM, GROUP, 'worker-dead');
    const replayed = await replayDeadLetter(redis);
    const replayedBatch = await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of replayedBatch[0][1]) {
      await jobHandler(fieldsToObj(rawFields));
      await redis.xack(STREAM, GROUP, id);
    }
    console.log('DELCONSUMER worker-dead (removed pending)=%d | DLQ replayed=%d | DLQ len after=%d',
      removedPending, replayed, await redis.xlen(DLQ_STREAM));

    // 4. Các con số khoẻ mạnh cuối cùng
    console.log('&#92;n=== 4. Healthy final metrics ===');
    const [g] = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    const pendFinal = await redis.xpending(STREAM, GROUP);
    console.log('XINFO GROUPS -&gt; consumers=%d, pending=%d, lag=%d | XPENDING=%d | DLQ XLEN=%d',
      g.consumers, g.pending, g.lag, pendFinal[0], await redis.xlen(DLQ_STREAM));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-choose-bench-buggy.mjs &lt;&lt;'EOF'
// Task 5 Incident: 05-choose-bench-buggy.mjs
// Chứng minh sự khác biệt mất tin khi worker sập (Pub/Sub vs List vs Stream) &amp; chứng minh trực tiếp allkeys-lru đẩy mất khoá Stream (Bài 8.5)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  let origMaxMem = '0';
  let origPolicy = 'noeviction';
  try {
    await redis.flushdb();
    [, origMaxMem] = await redis.config('GET', 'maxmemory');
    [, origPolicy] = await redis.config('GET', 'maxmemory-policy');

    // 1. Giả lập sự cố worker rớt/chết giữa 50 thông điệp trên 3 cơ chế
    console.log('=== 1. Message loss on worker crash/disconnect (50 jobs each) ===');

    // (a) Pub/Sub: subscriber rớt kết nối giữa chừng -&gt; mọi tin phát trong lúc vắng mặt MẤT VĨNH VIỄN
    let pubsubGot = 0;
    sub.on('message', () =&gt; { pubsubGot++; });
    await sub.subscribe('labflow:cmp:pubsub');
    for (let i = 0; i &lt; 20; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(40);
    await sub.unsubscribe('labflow:cmp:pubsub'); // mô phỏng deploy / rớt kết nối
    for (let i = 20; i &lt; 50; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(30);
    console.log('Pub/Sub  -&gt; sent=50, received=%d, LOST=%d', pubsubGot, 50 - pubsubGot);

    // (b) List (LPUSH/RPOP không dùng LMOVE): worker lấy ra 3 việc rồi sập trước khi xử lý -&gt; 3 việc MẤT VĨNH VIỄN
    for (let i = 0; i &lt; 50; i++) await redis.lpush('labflow:cmp:list', &#96;job:&#36;{i}&#96;);
    let listDone = 0;
    for (let i = 0; i &lt; 47; i++) {
      await redis.rpop('labflow:cmp:list');
      listDone++;
    }
    // Worker lấy ra 3 việc cuối rồi SẬP (không bao giờ xử lý xong)
    for (let i = 0; i &lt; 3; i++) await redis.rpop('labflow:cmp:list');
    const listRemaining = await redis.llen('labflow:cmp:list');
    console.log('List     -&gt; sent=50, done=%d, remainingInQueue=%d, LOST=%d', listDone, listRemaining, 50 - listDone - listRemaining);

    // (c) Stream (XADD/XREADGROUP): worker lấy 3 việc cuối rồi SẬP -&gt; 3 việc CÒN NGUYÊN trong PEL -&gt; 0 việc mất!
    await redis.xgroup('CREATE', 'labflow:cmp:stream', 'workers', '&#36;', 'MKSTREAM');
    for (let i = 0; i &lt; 50; i++) await redis.xadd('labflow:cmp:stream', 'MAXLEN', '~', 1000, '*', 'job', &#96;job:&#36;{i}&#96;);
    let streamDone = 0;
    const first47 = await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 47, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    for (const [id] of first47[0][1]) {
      await redis.xack('labflow:cmp:stream', 'workers', id);
      streamDone++;
    }
    // Worker lấy 3 việc cuối rồi SẬP trước khi XACK
    await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 3, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    const pend = await redis.xpending('labflow:cmp:stream', 'workers');
    console.log('Stream   -&gt; sent=50, done=%d, recoverableInPEL=%d, LOST=%d', streamDone, pend[0], 50 - streamDone - pend[0]);

    // 2. Chứng minh trực tiếp: đặt maxmemory 2mb + allkeys-lru rồi đổ dữ liệu cache -&gt; Redis ĐẨY BAY khoá Stream!
    console.log('&#92;n=== 2. Durability trap: live Stream eviction under allkeys-lru ===');
    const existsBefore = await redis.exists('labflow:cmp:stream');
    const xlenBefore = await redis.xlen('labflow:cmp:stream');
    await redis.config('SET', 'maxmemory', '2mb');
    await redis.config('SET', 'maxmemory-policy', 'allkeys-lru');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    console.log('Current server config -&gt; appendonly=%s, maxmemory=2mb, maxmemory-policy=%s', aof, policy);

    const filler = 'x'.repeat(16384); // 16 KB mỗi khoá cache chia sẻ
    for (let i = 0; i &lt; 600; i++) {
      await redis.set(&#96;labflow:cache:fill:&#36;{i}&#96;, filler);
      if (i % 5 === 0 &amp;&amp; (await redis.exists('labflow:cmp:stream')) === 0) break;
    }
    const existsAfter = await redis.exists('labflow:cmp:stream');
    const xlenAfter = await redis.xlen('labflow:cmp:stream');
    console.log('EXISTS labflow:cmp:stream -&gt; before=%d (XLEN=%d) | after=%d (XLEN=%d) [STREAM KEY EVICTED=%s]',
      existsBefore, xlenBefore, existsAfter, xlenAfter, existsAfter === 0);
  } finally {
    // Khôi phục cấu hình ban đầu để không ảnh hưởng bài sau
    await redis.config('SET', 'maxmemory', origMaxMem).catch(() =&gt; {});
    await redis.config('SET', 'maxmemory-policy', origPolicy).catch(() =&gt; {});
    sub.disconnect();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-choose-bench-fixed.mjs &lt;&lt;'EOF'
// Task 5 Starter: 05-choose-bench-fixed.mjs
// Đo thực nghiệm 4 cơ chế, tính dung lượng RAM mỗi mục bằng Lua, bộ phân loại ưu tiên của lab và kiểm toán độ bền (Bài 8.5)
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function benchmarkFourModes(redis, count = 4000) {
  const tPub = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.publish('labflow:bench:ps', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const pubMs = performance.now() - tPub;

  const tList = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.lpush('labflow:bench:list', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const listMs = performance.now() - tList;
  const listMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:list', 'SAMPLES', '0');

  const tStr = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.xadd('labflow:bench:stream1', '*', 'id', String(i), 'room', 'A101');
  }
  const strMs = performance.now() - tStr;
  const strMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream1', 'SAMPLES', '0');

  const tPipe = performance.now();
  for (let start = 0; start &lt; count; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; count; i++) {
      pipe.xadd('labflow:bench:stream2', '*', 'id', String(i), 'room', 'A101');
    }
    await pipe.exec();
  }
  const pipeMs = performance.now() - tPipe;
  const pipeMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream2', 'SAMPLES', '0');

  return { count, pubMs, listMs, listMem, strMs, strMem, pipeMs, pipeMem };
}

// TODO 1: Viết measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) dùng EVAL đúng như Bài 8.5:
//         "return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])"
//         Trả về { memBytes, len, bytesPerEntry, oneHourGB, oneDayGB } cho lưu lượng eventsPerSec sự kiện/giây.
async function measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) {
  throw new Error('TODO 1: implement measureBytesPerEntry');
}

// TODO 2: Viết chooseMessagingTransport(req) theo đúng thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi Bài 8.5):
//         1) receiverSelfRecovers         -&gt; 'PUBSUB'
//         2) needComplexRouting           -&gt; 'RABBITMQ'
//         3) retentionExceedsRam          -&gt; 'KAFKA'   (kiểm trước Stream để ca nhiều consumer nhưng vượt RAM đi sang Kafka)
//         4) needJobQueueFeatures         -&gt; 'BULLMQ'
//         5) multipleIndependentConsumers -&gt; 'REDIS_STREAM'
//         6) còn lại                      -&gt; 'LIST'
function chooseMessagingTransport(req) {
  throw new Error('TODO 2: implement chooseMessagingTransport');
}

// TODO 3: Viết evaluateDurabilityConfig({ appendonly, appendfsync, maxmemoryPolicy }):
//         An toàn cho hàng đợi không được mất tin chỉ khi:
//         - appendonly === 'yes'
//         - maxmemoryPolicy === 'noeviction'
//         - appendfsync là 'everysec' hoặc 'always' (khi appendonly === 'yes')
//         Trả về { safe: boolean, issues: string[] }
function evaluateDurabilityConfig(cfg) {
  throw new Error('TODO 3: implement evaluateDurabilityConfig');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Đo thực nghiệm 4 cơ chế trên cùng 4.000 thông điệp
    console.log('=== 1. Live benchmark (4,000 messages) ===');
    const b = await benchmarkFourModes(redis, 4000);
    const rate = (ms) =&gt; Math.round((b.count / ms) * 1000);
    console.log('pubsub  (PUBLISH)        %d msgs  %dms  %d/s  mem=0B', b.count, Math.round(b.pubMs), rate(b.pubMs));
    console.log('list    (LPUSH)          %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.listMs), rate(b.listMs), b.listMem);
    console.log('stream  (XADD)           %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.strMs), rate(b.strMs), b.strMem);
    console.log('stream  (pipelined XADD) %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.pipeMs), rate(b.pipeMs), b.pipeMem);
    console.log('Pipelined XADD faster than sequential XADD:', b.pipeMs &lt; b.strMs);

    // 2. Phép tính dung lượng RAM bằng Lua (MEMORY USAGE / XLEN)
    console.log('&#92;n=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===');
    const cap = await measureBytesPerEntry(redis, 'labflow:bench:stream2', 5000);
    console.log('XLEN=%d, MEMORY_USAGE=%dB -&gt; ~%d bytes/entry', cap.len, cap.memBytes, cap.bytesPerEntry);
    console.log('At 5,000 events/s -&gt; 1h=%s GB (Redis Streams OK), 24h=%s GB (Kafka or short-TTL + R2 archive)',
      cap.oneHourGB.toFixed(2), cap.oneDayGB.toFixed(2));

    // 3. Phân loại 6 yêu cầu thật của LabFlow &amp; cuongthai.com
    console.log('&#92;n=== 3. Transport decision matrix (6 real scenarios) ===');
    const scenarios = [
      { name: 'L1 cache invalidation (TTL fallback)', req: { receiverSelfRecovers: true } },
      { name: 'AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)', req: { receiverSelfRecovers: false, needJobQueueFeatures: true } },
      { name: 'Booking event log (billing + analytics + audit replay)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false } },
      { name: '30-day IoT telemetry archive (100 GB/month)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true } },
      { name: 'Header-based routing to 3 of 11 partner queues', req: { receiverSelfRecovers: false, needComplexRouting: true } },
      { name: 'Simple single-worker thumbnail resize (ephemeral)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false } },
    ];
    for (const s of scenarios) {
      console.log('%s -&gt; %s', s.name.padEnd(60), chooseMessagingTransport(s.req));
    }

    // 4. Kiểm toán độ bền cấu hình Redis (Local từ CONFIG GET, Shared cache, Dedicated queue)
    console.log('&#92;n=== 4. Pre-flight durability audit ===');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, fsync] = await redis.config('GET', 'appendfsync');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    const currentAudit = evaluateDurabilityConfig({ appendonly: aof, appendfsync: fsync, maxmemoryPolicy: policy });
    const cacheRedisAudit = evaluateDurabilityConfig({ appendonly: 'no', appendfsync: 'everysec', maxmemoryPolicy: 'allkeys-lru' });
    const prodQueueAudit = evaluateDurabilityConfig({ appendonly: 'yes', appendfsync: 'everysec', maxmemoryPolicy: 'noeviction' });
    console.log('Local ephemeral Redis -&gt; safe=%s, issues=%d', currentAudit.safe, currentAudit.issues.length);
    console.log('Shared cache Redis    -&gt; safe=%s, issues=%d', cacheRedisAudit.safe, cacheRedisAudit.issues.length);
    console.log('Dedicated queue Redis -&gt; safe=%s, issues=%d', prodQueueAudit.safe, prodQueueAudit.issues.length);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
// Một PR vội lúc 2 giờ sáng gom 4 lỗi âm thầm của Chương 8 — hãy chẩn đoán và sửa cả 4 để đạt 4/4 passed!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// BUG 1 (Bài 8.1): Đăng ký Pub/Sub ngay trên kết nối chính -&gt; gọi GET bị ném lỗi subscriber mode!
//                  Và không PUBLISH lên chính &#96;channel&#96; trước khi có ai subscribe để bắt kết quả thật = 0.
async function subscribeAndReadBuggy(mainRedis, channel, cacheKey) {
  await mainRedis.subscribe(channel);
  const val = await mainRedis.get(cacheKey); // NỔ: subscriber mode!
  const receivers = await mainRedis.publish(channel, 'ping');
  return { val, receivers, liveReceivers: 0, warnedNoListeners: false };
}

// BUG 2 (Bài 8.2): Ghi stream KHÔNG có trần MAXLEN ~ mà định dọn từng mục bằng XDEL -&gt; stream phình vượt trần!
async function appendBoundedBuggy(redis, streamKey, maxLen, totalEvents) {
  for (let i = 0; i &lt; totalEvents; i++) {
    await redis.xadd(streamKey, '*', 'seq', String(i));
  }
  return await redis.xlen(streamKey);
}

// BUG 3 (Bài 8.3): Worker ack trong finally (nuốt lỗi) + handler không lặp-lại-vô-hại (trừ 2 lần khi giao lại)
async function processEntryBuggy(redis, stream, group, id, job, ledger) {
  try {
    if (job.fail === '1') throw new Error('downstream error');
    ledger.charged += Number(job.amount);
    if (job.crashBeforeAck === '1') throw new Error('crash before ack');
  } finally {
    // BUG: luôn XACK kể cả khi ném lỗi!
    await redis.xack(stream, group, id);
  }
}

// BUG 4 (Bài 8.4 &amp; 8.5): Sweeper không có trần MAX_DELIVERIES -&gt; không đẩy mục độc sang DLQ + bỏ qua kiểm độ bền
async function sweepPoisonBuggy(redis, stream, dlqStream, group, minIdleMs, maxDeliveries) {
  const [, entries] = await redis.xautoclaim(stream, group, 'sweeper', minIdleMs, '0-0', 'COUNT', 10);
  return { movedToDlq: 0, claimed: entries.length };
}

function isQueueRedisSafeBuggy(_cfg) {
  // BUG: luôn trả true, bỏ qua appendonly và maxmemory-policy!
  return true;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1 (8.1): PUBLISH lên chính &#96;pr8:ch&#96; trước khi có ai subscribe trả receivers===0,
    //                sau đó duplicate() subscribe &#96;pr8:ch&#96; mà mainRedis vẫn GET được 'A101' và PUBLISH lại trả 1
    await peer.set('pr8:room', 'A101');
    let c1Ok = false;
    let c1Msg = '';
    try {
      const r1 = await subscribeAndReadBuggy(redis, 'pr8:ch', 'pr8:room');
      c1Ok = r1.val === 'A101' &amp;&amp; r1.receivers === 0 &amp;&amp; r1.liveReceivers === 1 &amp;&amp; r1.warnedNoListeners === true;
      c1Msg = &#96;val=&#36;{r1.val}, receivers=&#36;{r1.receivers}, liveReceivers=&#36;{r1.liveReceivers}, warnedNoListeners=&#36;{r1.warnedNoListeners}&#96;;
    } catch (e) {
      c1Msg = &#96;threw "&#36;{e.message}"&#96;;
    }
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (8.1 duplicate() &amp; PUBLISH=0): &#36;{c1Msg}&#96;);
    if (c1Ok) passed++;

    // Check 2 (8.2): Stream luôn bị chặn bằng MAXLEN ~ ngay khi XADD (chấp nhận sai số nút radix ~500 cho trần 500 trên 2000 mục)
    const len2 = await appendBoundedBuggy(peer, 'pr8:events', 500, 2000);
    const c2Ok = len2 &gt;= 500 &amp;&amp; len2 &lt;= 1000;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=&#36;{len2} (expected ~500..1000, not 2000)&#96;);
    if (c2Ok) passed++;

    // Check 3 (8.3): Lỗi vẫn ở trong PEL (không ack trong finally) &amp; giao lại không trừ tiền 2 lần
    await peer.xgroup('CREATE', 'pr8:orders', 'billing', '&#36;', 'MKSTREAM');
    const failId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '1', 'crashBeforeAck', '0');
    const crashId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '0', 'crashBeforeAck', '1');
    const batch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 2, 'STREAMS', 'pr8:orders', '&gt;');
    const ledger = { charged: 0 };
    for (const [id, raw] of batch[0][1]) {
      const job = {};
      for (let i = 0; i &lt; raw.length; i += 2) job[raw[i]] = raw[i + 1];
      try {
        await processEntryBuggy(peer, 'pr8:orders', 'billing', id, job, ledger);
      } catch {}
    }
    // Khởi động lại vét '0' cho crashId (lần này không sập nữa)
    const retryBatch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 5, 'STREAMS', 'pr8:orders', '0');
    const retryIds = retryBatch ? retryBatch[0][1].map(([id]) =&gt; id) : [];
    if (retryIds.includes(crashId)) {
      await processEntryBuggy(peer, 'pr8:orders', 'billing', crashId, { amount: '50', fail: '0', crashBeforeAck: '0' }, ledger);
    }
    const pendAfter3 = await peer.xpending('pr8:orders', 'billing');
    const failStillPending = retryIds.includes(failId) &amp;&amp; pendAfter3[0] === 1;
    const c3Ok = failStillPending &amp;&amp; ledger.charged === 50;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=&#36;{failStillPending}, charged=&#36;{ledger.charged} (expected 50)&#96;);
    if (c3Ok) passed++;

    // Check 4 (8.4 &amp; 8.5): Đẩy mục độc (deliveries &gt; 2) vào DLQ + XACK và chặn cấu hình allkeys-lru / appendonly=no
    await peer.xgroup('CREATE', 'pr8:dlqtest', 'g1', '&#36;', 'MKSTREAM');
    const poisonId = await peer.xadd('pr8:dlqtest', '*', 'job', 'bad-json');
    await peer.xreadgroup('GROUP', 'g1', 'dead-w', 'COUNT', 1, 'STREAMS', 'pr8:dlqtest', '&gt;'); // delivery 1
    await sleep(40);
    await peer.xclaim('pr8:dlqtest', 'g1', 'w2', 20, poisonId); // delivery 2
    await sleep(40);
    const sw = await sweepPoisonBuggy(peer, 'pr8:dlqtest', 'pr8:dlqtest:dead', 'g1', 20, 2); // delivery 3 &gt; 2 -&gt; DLQ!
    const dlqLen = await peer.xlen('pr8:dlqtest:dead');
    const dlqPend = (await peer.xpending('pr8:dlqtest', 'g1'))[0];
    const cfgBlocksBad = isQueueRedisSafeBuggy({ appendonly: 'no', maxmemoryPolicy: 'allkeys-lru' }) === false;
    const cfgAllowsGood = isQueueRedisSafeBuggy({ appendonly: 'yes', maxmemoryPolicy: 'noeviction' }) === true;
    const c4Ok = sw.movedToDlq === 1 &amp;&amp; dlqLen === 1 &amp;&amp; dlqPend === 0 &amp;&amp; cfgBlocksBad &amp;&amp; cfgAllowsGood;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=&#36;{sw.movedToDlq}, dlqLen=&#36;{dlqLen}, pending=&#36;{dlqPend}, cfgGuard=&#36;{cfgBlocksBad &amp;&amp; cfgAllowsGood}&#96;);
    if (c4Ok) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    redis.disconnect();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Giới hạn Pub/Sub</span><span class="lz-d">Tái hiện mất tin <code>PUBLISH=0</code>, trùng 3x và lỗi RESP2; sửa bằng <code>duplicate()</code> &amp; <code>SPUBLISH</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Stream &amp; XDEL</span><span class="lz-d">Chứng minh <code>XDEL</code> rải rác trả 0 byte; dựng nhật ký phát lại có trần <code>MAXLEN ~</code> &amp; <code>MINID</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Nhóm tiêu thụ</span><span class="lz-d">Chia việc trong nhóm, toả giữa các nhóm, vét <code>0</code>, bỏ <code>finally</code> ACK, thêm lặp-lại-vô-hại.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">XAUTOCLAIM &amp; DLQ</span><span class="lz-d">Giữ việc dài bằng nhịp tim <code>JUSTID</code>, quét worker chết, đẩy tin độc sang DLQ nguyên tử.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Chọn &amp; tính RAM</span><span class="lz-d">So sánh mất tin, đo pipelined Stream, tính byte/mục bằng Lua và kiểm toán độ bền.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán PR 2h sáng</span><span class="lz-d">Chẩn đoán và sửa 4 lỗi ẩn Chương 8 trong một PR dàn dựng: <code>0/4</code> &rarr; <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Pub/Sub: tái hiện ba cái bẫy âm thầm và dựng kênh thông báo an toàn</h4>
<p><strong>Vì sao làm bước này:</strong> Pub/Sub trông giống một hàng đợi việc một dòng cho tới khi sự cố nổ ra lúc 3 giờ sáng (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Bài 8.1</a>; xem lại <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Bài 1.3 giao thức RESP</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Bài 6.2 đẩy khoá bộ đệm cũ</a>). Dưới RESP2, kết nối vừa <code>SUBSCRIBE</code> sẽ đổi tính nết và từ chối mọi lệnh thường; <code>PUBLISH</code> trả về <code>0</code> mà không báo lỗi khi không có ai nghe; và mỗi bên đăng ký nhận một bản sao giống hệt nhau (toả tin, hoàn toàn không có cơ chế worker tranh việc). Bạn cần tận mắt thấy cả ba kiểu hỏng này rồi mới đặt Pub/Sub về đúng chỗ nó giỏi nhất: những lời mách hồi phục được như vô hiệu hoá cache cục bộ L1 và Pub/Sub chia mảnh (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, Redis 7.0+).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>01-pubsub-buggy.mjs</code> để tận mắt thấy <code>PUBLISH</code> trả <code>0</code> (làm mất 2 việc), 3 worker chạy trùng cùng một hoá đơn 3 lần, lệnh <code>GET</code> bị ném lỗi trên kết nối đã đăng ký, và xem giá trị mặc định của <code>client-output-buffer-limit pubsub</code>.</li>
  <li>Lưu <code>01-pubsub-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code>: tách socket đăng ký bằng <code>mainClient.duplicate()</code>, soi kênh/mẫu đang sống qua <code>PUBSUB</code> (gồm gọi <code>PUBSUB NUMSUB</code> và <code>PUBLISH</code> lên cả kênh chưa có ai nghe <code>labflow:empty</code> để tận mắt thấy <code>0</code>), vô hiệu hoá cache L1 trên 2 máy Express trong khi <code>mainClient</code> vẫn đọc <code>GET</code> bình thường, và chạy thử Pub/Sub chia mảnh (<code>SSUBSCRIBE</code>/<code>SPUBLISH</code>/<code>PUBSUB SHARDCHANNELS</code>).</li>
</ol>
<pre><code class="language-javascript">// Task 1 Incident: 01-pubsub-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng Redis Pub/Sub sai cách (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const w1 = new Redis({ host: '127.0.0.1', port: PORT });
  const w2 = new Redis({ host: '127.0.0.1', port: PORT });
  const w3 = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Nhiều-nhất-một-lần (at-most-once): PUBLISH khi chưa có ai nghe trả 0 và mất vĩnh viễn
    console.log('=== 1. At-most-once: PUBLISH before subscriber connects ===');
    const r0a = await redis.publish('labflow:jobs:email', 'booking:1001');
    const r0b = await redis.publish('labflow:jobs:email', 'booking:1002');
    console.log('PUBLISH while offline -&gt; receivers:', r0a, r0b, '(both VANISHED forever)');

    const lateReceived = [];
    w1.on('message', (_ch, msg) =&gt; lateReceived.push(msg));
    await w1.subscribe('labflow:jobs:email');
    const r1 = await redis.publish('labflow:jobs:email', 'booking:1003');
    await sleep(60);
    console.log('PUBLISH after w1 joined -&gt; receivers:', r1);
    console.log('w1 received only:', JSON.stringify(lateReceived), '(missed 1001 &amp; 1002)');

    // 2. Bẫy dùng Pub/Sub làm hàng đợi việc: 3 worker nhận CÙNG 1 việc (chạy 3 lần!)
    console.log('&#92;n=== 2. Pub/Sub as a job queue: 3 workers duplicate the same job ===');
    const executedBy = [];
    w2.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w2:&#36;{msg}&#96;));
    w3.on('message', (_ch, msg) =&gt; executedBy.push(&#96;w3:&#36;{msg}&#96;));
    await w2.subscribe('labflow:jobs:email');
    await w3.subscribe('labflow:jobs:email');
    // w1 đã nghe từ trước -&gt; tổng 3 worker cùng nghe
    const pubCount = await redis.publish('labflow:jobs:email', 'job:send-invoice-55');
    await sleep(60);
    console.log('PUBLISH job:send-invoice-55 -&gt; receivers:', pubCount);
    console.log('Total executions (w1 + w2 + w3):', 1 + executedBy.length, '-&gt; duplicated on:', ['w1:job:send-invoice-55', ...executedBy].sort().join(', '));

    // 3. Chế độ đăng ký trên kết nối chính (RESP2): gọi GET bị ném lỗi
    console.log('&#92;n=== 3. Subscriber mode breaks normal commands on the same connection ===');
    await redis.set('labflow:room:A101', 'available');
    console.log('DBSIZE before subscribe (channels are NOT keys):', await redis.dbsize());
    await redis.subscribe('labflow:alerts');
    try {
      await redis.get('labflow:room:A101');
    } catch (err) {
      console.log('GET on subscribed connection threw:', err.message);
    }

    // 4. Kiểm tra giới hạn bộ đệm đầu ra cho pubsub (bảo vệ RAM khi bên nhận chậm)
    console.log('&#92;n=== 4. Slow subscriber protection (client-output-buffer-limit) ===');
    const inspector = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const cfg = await inspector.config('GET', 'client-output-buffer-limit');
      console.log('client-output-buffer-limit:', cfg[1]);
    } finally {
      await inspector.quit();
    }
  } finally {
    w1.disconnect();
    w2.disconnect();
    w3.disconnect();
    redis.disconnect();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>01-pubsub-buggy.mjs</code> (chạy thật):</strong></p>
<div class="out">=== 1. At-most-once: PUBLISH before subscriber connects ===
PUBLISH while offline -&gt; receivers: 0 0 (both VANISHED forever)
PUBLISH after w1 joined -&gt; receivers: 1
w1 received only: ["booking:1003"] (missed 1001 &amp; 1002)

=== 2. Pub/Sub as a job queue: 3 workers duplicate the same job ===
PUBLISH job:send-invoice-55 -&gt; receivers: 3
Total executions (w1 + w2 + w3): 3 -&gt; duplicated on: w1:job:send-invoice-55, w2:job:send-invoice-55, w3:job:send-invoice-55

=== 3. Subscriber mode breaks normal commands on the same connection ===
DBSIZE before subscribe (channels are NOT keys): 1
GET on subscribed connection threw: Connection in subscriber mode, only subscriber commands may be used

=== 4. Slow subscriber protection (client-output-buffer-limit) ===
client-output-buffer-limit: normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60</div>
<p>Bây giờ hoàn thiện <code>TODO 1–4</code> trong <code>01-pubsub-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 1 Starter: 01-pubsub-fixed.mjs
// Sửa đúng kiến trúc Pub/Sub cho LabFlow: tách kết nối, soi kênh, vô hiệu cache L1, và SPUBLISH (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const mainClient = new Redis({ host: '127.0.0.1', port: PORT });
  // TODO 1: Tạo 2 kết nối đăng ký riêng bằng mainClient.duplicate() (app1Sub, app2Sub)
  //         và 1 kết nối đăng ký theo mẫu / shard (shardSub) để mainClient không bao giờ rơi vào subscriber mode.
  const app1Sub = null;
  const app2Sub = null;
  const shardSub = null;

  try {
    await mainClient.flushdb();
    await mainClient.set('labflow:room:A101', 'open', 'EX', 60);

    // Giả lập bộ đệm cục bộ L1 trên 2 máy ứng dụng Express (có TTL 60s đỡ lưng nếu lỡ tin)
    const app1Cache = new Map([['room:A101', 'open']]);
    const app2Cache = new Map([['room:A101', 'open']]);
    const patternEvents = [];
    const shardEvents = [];

    // TODO 2: Đăng ký 'labflow:cache:invalidate' trên cả app1Sub và app2Sub:
    //         khi nhận được tên khoá (vd 'room:A101'), xoá nó khỏi app1Cache / app2Cache.
    //         Đồng thời cho app1Sub gọi psubscribe('labflow:room:*') để nhận thông báo phòng theo mẫu glob.

    // TODO 3: Dùng mainClient (vẫn chạy lệnh thường bình thường!) để:
    //         - Đọc lại 'labflow:room:A101' (chứng minh kết nối chính không bị khoá)
    //         - Gọi PUBSUB CHANNELS 'labflow:*', PUBSUB NUMSUB cho cả 'labflow:cache:invalidate' và 'labflow:empty' (để thấy 0), và PUBSUB NUMPAT
    //         - PUBLISH 'labflow:cache:invalidate' 'room:A101', PUBLISH 'labflow:room:A101' 'maintenance', và PUBLISH cả 'labflow:empty' 'ping' (để thấy empty=0)

    // TODO 4: Dùng Pub/Sub chia mảnh (Redis 7.0+):
    //         - shardSub.ssubscribe('labflow:shard:room1') và lắng nghe sự kiện 'smessage'
    //         - mainClient.spublish('labflow:shard:room1', 'sensor:temp=26.4')
    //         - Soi bằng mainClient.call('PUBSUB', 'SHARDCHANNELS') và mainClient.call('PUBSUB', 'SHARDNUMSUB', 'labflow:shard:room1')

    await sleep(80);
    console.log('TODO not implemented yet:', { app1Sub: !!app1Sub, app2Sub: !!app2Sub, shardSub: !!shardSub, app1Cache: app1Cache.size, app2Cache: app2Cache.size, patternEvents, shardEvents });
  } finally {
    app1Sub?.disconnect();
    app2Sub?.disconnect();
    shardSub?.disconnect();
    await mainClient.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện <code>01-pubsub-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Main connection stays healthy ===
GET labflow:room:A101 on mainClient: open

=== 2. PUBSUB inspection ===
PUBSUB CHANNELS: ["labflow:cache:invalidate"]
PUBSUB NUMSUB: ["labflow:cache:invalidate",2,"labflow:empty",0]
PUBSUB NUMPAT: 1

=== 3. Cache invalidation &amp; pattern fan-out ===
PUBLISH receivers -&gt; invalidate=2, pattern=1, empty=0
L1 cache has room:A101 -&gt; app1=false, app2=false
Pattern events: ["labflow:room:*|labflow:room:A101=maintenance"]

=== 4. Sharded Pub/Sub (Redis 7.0+) ===
PUBSUB SHARDCHANNELS: ["labflow:shard:room1"]
PUBSUB SHARDNUMSUB: ["labflow:shard:room1",1]
SPUBLISH receivers: 1
Shard events: ["labflow:shard:room1=sensor:temp=26.4"]</div>
<p><strong>Đạt khi:</strong> <code>01-pubsub-buggy.mjs</code> tái hiện đủ <code>receivers: 0 0</code>, <code>Total executions (w1 + w2 + w3): 3</code> và lỗi <code>Connection in subscriber mode</code>; <code>01-pubsub-fixed.mjs</code> đọc được <code>GET labflow:room:A101 on mainClient: open</code> không lỗi, in <code>PUBSUB NUMPAT: 1</code>, xoá sạch cả hai cache L1 (<code>app1=false, app2=false</code>) và nhận được <code>sensor:temp=26.4</code> qua <code>SPUBLISH</code>.</p>

<h4>Nhiệm vụ 2 — Stream: nhật ký biết nhớ, XREAD BLOCK, cắt bớt và cái bẫy bia mộ XDEL</h4>
<p><strong>Vì sao làm bước này:</strong> Stream của Redis giữ lại các mục sau khi đọc và cấp cho mỗi mục một mã <code>ms-seq</code> tăng nghiêm ngặt (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Bài 8.2</a>). Nhờ đúng tính chất đó mà bạn có phát lại sau khi ngoại tuyến và truy vấn theo khoảng thời gian miễn phí — nhưng cũng vì thế mà một stream không có trần sẽ trở thành lỗ rò bộ nhớ. Nguy hiểm hơn, rất nhiều người thử thu nhỏ stream bằng <code>XDEL</code> lên từng mục đã xử lý mà không biết Stream lưu thành cây radix gồm các nút vĩ mô nhồi chặt: <code>XDEL</code> rải rác chỉ dựng bia mộ và không trả lại một byte nào cho tới khi cả nút trống hẳn.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>02-stream-buggy.mjs</code>: bơm 25.000 sự kiện không đặt <code>MAXLEN ~</code>, dùng <code>XDEL</code> xoá rải rác 2.000 mục, chứng kiến <code>XLEN</code> tụt xuống <code>23000</code> nhưng <code>radix-tree-nodes</code> và <code>MEMORY USAGE ... SAMPLES 0</code> đứng yên nguyên vẹn (<code>delta=0 bytes</code>), đồng thời xem Redis từ chối mã tường minh nhỏ hơn mã cuối (<code>1-0</code>).</li>
  <li>Lưu <code>02-stream-fixed.mjs</code> và hoàn thiện <code>TODO 1–3</code>: ghi thêm kèm <code>MAXLEN ~ 1000</code>, kiểm <code>TYPE</code>/<code>OBJECT ENCODING</code>/<code>XRANGE</code>/<code>XREVRANGE</code>, chờ mục mới bằng <code>XREAD BLOCK</code> trên kết nối riêng, phát lại mọi mục nằm sau <code>id2</code>, truy vấn theo phần mili giây đầu mã mục, và giải phóng RAM thật trên stream 25.000 mục bằng vòng lặp <code>XTRIM MAXLEN ~ 5000 LIMIT 5000</code> kèm <code>XTRIM MINID</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 2 Incident: 02-stream-buggy.mjs
// Tái hiện bẫy stream không trần, bia mộ XDEL không trả RAM, và mã tường minh sai thứ tự (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseXInfo(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Ghi 25.000 mục KHÔNG đặt MAXLEN -&gt; stream phình tự do
    console.log('=== 1. Unbounded stream + scattered XDEL tombstones ===');
    const TOTAL = 25_000;
    const BATCH = 1000;
    for (let start = 0; start &lt; TOTAL; start += BATCH) {
      const pipe = redis.pipeline();
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.xadd('labflow:events:leaky', '*', 'seq', String(i), 'room', &#96;R&#36;{i % 20}&#96;, 'payload', &#96;check-in:&#36;{i}&#96;);
      }
      await pipe.exec();
    }

    const lenBefore = await redis.xlen('labflow:events:leaky');
    const memBefore = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoBefore = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('Before XDEL -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes', lenBefore, infoBefore['radix-tree-nodes'], memBefore);

    // 2. Xoá rải rác 2.000 mục (cách đều nhau) bằng XDEL -&gt; XLEN giảm nhưng RAM KHÔNG về!
    const all = await redis.xrange('labflow:events:leaky', '-', '+');
    const scatteredIds = [];
    for (let i = 0; i &lt; all.length &amp;&amp; scatteredIds.length &lt; 2000; i += 12) {
      scatteredIds.push(all[i][0]);
    }
    const delCount = await redis.xdel('labflow:events:leaky', ...scatteredIds);

    const lenAfter = await redis.xlen('labflow:events:leaky');
    const memAfter = await redis.call('MEMORY', 'USAGE', 'labflow:events:leaky', 'SAMPLES', '0');
    const infoAfter = parseXInfo(await redis.xinfo('STREAM', 'labflow:events:leaky'));
    console.log('XDEL scattered deleted:', delCount);
    console.log('After XDEL  -&gt; XLEN=%d, radix-tree-nodes=%d, MEMORY_USAGE=%d bytes (delta=%d bytes)',
      lenAfter, infoAfter['radix-tree-nodes'], memAfter, memAfter - memBefore);

    // 3. Thử ghi mã tường minh không tăng nghiêm ngặt -&gt; Redis từ chối
    console.log('&#92;n=== 2. Explicit non-monotonic ID rejected ===');
    try {
      await redis.xadd('labflow:events:leaky', '1-0', 'seq', 'bad');
    } catch (err) {
      console.log('XADD with stale ID threw:', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>02-stream-buggy.mjs</code> (đo trên máy soạn — số byte cụ thể có thể lệch nhẹ giữa Redis 7.4 và 8.2, nhưng <code>delta=0 bytes</code> luôn giữ nguyên):</strong></p>
<div class="out">=== 1. Unbounded stream + scattered XDEL tombstones ===
Before XDEL -&gt; XLEN=25000, radix-tree-nodes=440, MEMORY_USAGE=1135520 bytes
XDEL scattered deleted: 2000
After XDEL  -&gt; XLEN=23000, radix-tree-nodes=440, MEMORY_USAGE=1135520 bytes (delta=0 bytes)

=== 2. Explicit non-monotonic ID rejected ===
XADD with stale ID threw: ERR The ID specified in XADD is equal or smaller than the target stream top item</div>
<p>Bây giờ hoàn thiện <code>TODO 1–3</code> trong <code>02-stream-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 2 Starter: 02-stream-fixed.mjs
// Dựng cuốn nhật ký sự kiện LabFlow bằng Stream: ghi có trần MAXLEN ~, đọc chặn, phát lại, cắt theo tuổi MINID (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const writer = new Redis({ host: '127.0.0.1', port: PORT });
  const reader = writer.duplicate(); // kết nối riêng cho XREAD BLOCK
  try {
    await writer.flushdb();

    // TODO 1: Ghi 3 sự kiện đặt phòng vào 'labflow:events' với XADD kèm MAXLEN '~' 1000 '*':
    //         (room='A101', action='booked', student='sv01'), (room='B202', action='booked', student='sv02'),
    //         (room='A101', action='checked-in', student='sv01').
    //         Kiểm tra TYPE, OBJECT ENCODING, XLEN, XRANGE - + COUNT 2 và XREVRANGE + - COUNT 1.

    // TODO 2: Đọc mục mới theo thời gian thực bằng XREAD BLOCK 1500 STREAMS labflow:events '$' trên kết nối reader,
    //         đồng thời sau 50ms writer ghi thêm sự kiện thứ 4 (room='C303', action='booked', student='sv03').
    //         Sau đó mô phỏng một dịch vụ vừa khởi động lại từ mã thứ 2 (lastId):
    //         dùng XREAD COUNT 10 STREAMS labflow:events &lt;lastId&gt; để phát lại đủ các mục nằm sau nó.
    //         Truy vấn theo khoảng thời gian từ phần mili giây đầu tiên của mã mục: XRANGE &lt;firstMs&gt; +.

    // TODO 3: Nạp 25.000 mục vào 'labflow:events:big', đo XLEN &amp; MEMORY USAGE SAMPLES 0,
    //         rồi cắt từng bước bằng XTRIM 'labflow:events:big' MAXLEN '~' 5000 LIMIT 5000 (chạy vòng lặp tới khi ngừng cắt)
    //         và so sánh bộ nhớ trước/sau (chứng minh XTRIM thật sự giải phóng nút radix).
    //         Cuối cùng minh hoạ XTRIM MINID trên 'labflow:events' (giữ từ mã thứ 3 trở về sau).

    await sleep(20);
    console.log('TODO not implemented yet:', typeof fieldsToObj);
  } finally {
    await reader.quit();
    await writer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện <code>02-stream-fixed.mjs</code></strong> (số nút cây radix và tổng số byte dao động vài đơn vị giữa các lần chạy tuỳ mốc mili giây và phiên bản Redis; mục "Đạt khi" chỉ yêu cầu giảm mạnh):</p>
<div class="out">=== 1. Append with MAXLEN ~ &amp; range queries ===
TYPE=stream, ENCODING=stream, XLEN=3
XRANGE first 2 actions: [ 'booked', 'booked' ]
XREVRANGE latest: { room: 'A101', action: 'checked-in', student: 'sv01' }

=== 2. XREAD BLOCK (live) &amp; replay from saved ID ===
XREAD BLOCK received matches id4: true { room: 'C303', action: 'booked', student: 'sv03' }
Replay strictly after id2 -&gt; count=2, items=[{"match":"id3","room":"A101","action":"checked-in","student":"sv01"},{"match":"id4","room":"C303","action":"booked","student":"sv03"}]
Time-range query XRANGE &lt;firstMs&gt; + -&gt; count=4

=== 3. Bounded trimming: XTRIM MAXLEN ~ LIMIT &amp; MINID ===
XTRIM MAXLEN ~ 5000 LIMIT 5000 -&gt; rounds=5, trimmed=20000, XLEN_after=5000
Radix nodes: 439 -&gt; 88 | MEMORY_USAGE: 1135276 -&gt; 227232 bytes (freed 908044 bytes)
XTRIM MINID id3 -&gt; removed=2, remaining XLEN=2</div>
<p><strong>Đạt khi:</strong> <code>02-stream-buggy.mjs</code> chứng minh <code>XDEL</code> rải rác cho <code>delta=0 bytes</code> và <code>XADD 1-0</code> ném lỗi thứ tự mã; <code>02-stream-fixed.mjs</code> in <code>TYPE=stream, ENCODING=stream</code>, bắt khớp <code>id4</code> qua <code>XREAD BLOCK</code>, phát lại đúng <code>2</code> mục sau <code>id2</code>, giảm mạnh số nút radix cùng bộ nhớ bằng <code>XTRIM MAXLEN ~ 5000 LIMIT 5000</code>, và còn <code>remaining XLEN=2</code> sau <code>XTRIM MINID</code>.</p>

<h4>Nhiệm vụ 3 — Nhóm tiêu thụ: worker tranh việc, toả nhiều nhóm, hồi phục PEL và lặp-lại-vô-hại</h4>
<p><strong>Vì sao làm bước này:</strong> Lệnh <code>XREAD</code> thường đưa mọi mục cho mọi bên đọc. Nhóm tiêu thụ (consumer group) bổ sung cơ chế chia việc giữa các worker trong cùng một nhóm trong khi các nhóm khác nhau vẫn nhận đủ cả stream (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Bài 8.3</a>). Trái tim của nó là danh sách chờ <strong>PEL (Pending Entries List)</strong>: mục được giao sẽ nằm trong PEL cho tới khi worker gọi <code>XACK</code>. Vì không thể gộp thao tác bên ngoài (cơ sở dữ liệu, email, thanh toán) và lệnh <code>XACK</code> thành một giao dịch nguyên tử (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Bài 6.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Bài 7.5</a>), nhóm tiêu thụ chỉ hứa <strong>giao ít-nhất-một-lần (at-least-once)</strong> — nên mọi handler đều bắt buộc lặp-lại-vô-hại (idempotent).</p>
<div class="callout ok"><p><strong>Ghi chú thư viện (<code>node-redis</code> so với <code>ioredis</code>):</strong> Bài nền 8.3 và 8.4 minh hoạ bằng <code>node-redis</code> (tên hàm camelCase như <code>xReadGroup</code>, <code>xAutoClaim</code> trả về object). Lab này dùng <code>ioredis</code> 5.11.1, trong đó tên phương thức viết thường theo lệnh Redis (<code>xreadgroup</code>, <code>xautoclaim</code>, <code>xpending</code>) và trả về mảng RESP lồng nhau. Đọc thạo mảng RESP giúp bạn đổi sang bất kỳ thư viện Node/Java/Python nào cũng không bỡ ngỡ.</p></div>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>03-group-buggy.mjs</code> để tận mắt chứng kiến bốn lỗi kinh điển của nhóm tiêu thụ: <code>XGROUP CREATE</code> thiếu <code>MKSTREAM</code> nổ lỗi, <code>XACK</code> đặt trong <code>finally</code> xoá mất việc hỏng khỏi PEL, worker bật lại nhảy thẳng sang <code>&gt;</code> bỏ rơi việc cũ, và handler không lặp-lại-vô-hại trừ tín dụng hai lần (<code>100 &rarr; 90 &rarr; 80</code>) khi sập ngay trước <code>XACK</code>.</li>
  <li>Lưu <code>03-group-fixed.mjs</code> và hoàn thiện <code>TODO 1–3</code> (<code>ensureGroup</code>, <code>processEntryIdempotent</code> kèm <code>opts.simulateCrashBeforeAck</code>, và <code>drainBatch</code>). Kịch bản kiểm thử trong <code>main()</code> đã được dựng sẵn cho bạn:
    <ul>
      <li>Tạo <code>fulfillment</code> hai lần (phải trả <code>CREATED</code> rồi <code>EXISTS</code> qua <code>BUSYGROUP</code>) và tạo <code>audit</code> một lần.</li>
      <li>Ghi 6 đơn (<code>BK-1</code>..<code>BK-6</code>, <code>fee=10</code>, <code>fail=0</code>); khởi tạo <code>ledger.credits = 100</code>; mỗi worker <code>worker-1</code> và <code>worker-2</code> đọc <code>COUNT 3</code> (kèm 1 lượt kiểm <code>BLOCK</code> hết giờ trả <code>null</code>) trong khi <code>audit-1</code> đọc đủ cả 6 đơn.</li>
      <li>Ghi thêm 2 đơn — <code>BK-7-FAIL</code> (<code>fee=10, fail=1</code>) và <code>BK-8-CRASH</code> (<code>fee=15, fail=0</code>, chạy với <code>simulateCrashBeforeAck: true</code>) — khiến nhóm <code>audit</code> tụt lại ở <code>lag=2</code>, rồi cho <code>worker-2</code> khởi động lại vét <code>'0'</code> qua <code>drainBatch(..., '0', ...)</code> và kiểm <code>XINFO GROUPS</code> / <code>XINFO CONSUMERS</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Task 3 Incident: 03-group-buggy.mjs
// Tái hiện 4 lỗi nhóm tiêu thụ: thiếu MKSTREAM, XACK trong finally, bỏ qua vét '0', và trừ tín dụng 2 lần (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Tạo nhóm khi stream chưa tồn tại và QUÊN MKSTREAM
    console.log('=== 1. XGROUP CREATE without MKSTREAM on missing key ===');
    try {
      await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '$');
    } catch (err) {
      console.log('XGROUP CREATE threw:', err.message);
    }

    // Tạo nhóm đúng để tái hiện các lỗi tiếp theo
    await redis.xgroup('CREATE', 'labflow:bookings', 'fulfillment', '$', 'MKSTREAM');

    // 2. Bẫy gọi XACK trong finally: handler ném lỗi nhưng việc vẫn bị gỡ khỏi PEL và biến mất!
    console.log('&#92;n=== 2. Bug: XACK inside finally silently drops failed job ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-BAD-1', 'fail', '1');
    const batch1 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 1, 'STREAMS', 'labflow:bookings', '&gt;');
    const [badId, badFields] = batch1[0][1][0];
    const badJob = fieldsToObj(badFields);
    let caughtErr = '';
    try {
      if (badJob.fail === '1') throw new Error('SMTP gateway timeout');
    } catch (err) {
      caughtErr = err.message;
    } finally {
      // BUG: ack trong finally -&gt; công việc thất bại bị xoá khỏi PEL vĩnh viễn!
      await redis.xack('labflow:bookings', 'fulfillment', badId);
    }
    const pendingAfterFinally = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Handler failed with "%s", yet XPENDING count is:', caughtErr, pendingAfterFinally[0], '(LOST FOREVER!)');

    // 3. Bẫy khởi động lại worker nhảy thẳng vào '&gt;' mà không vét '0' -&gt; mục cũ kẹt mãi trong PEL
    console.log('&#92;n=== 3. Bug: Worker restarts straight to "&gt;" and abandons PEL ===');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-101', 'fee', '10');
    await redis.xadd('labflow:bookings', '*', 'bookingId', 'BK-102', 'fee', '10');
    const batch2 = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 2, 'STREAMS', 'labflow:bookings', '&gt;');
    // Giả lập: worker-1 xử lý xong BK-101, ack nó, rồi SẬP trước khi kịp xử lý BK-102
    await redis.xack('labflow:bookings', 'fulfillment', batch2[0][1][0][0]);
    // Worker-1 khởi động lại nhưng chỉ đọc '&gt;' (mục mới)
    const restartRead = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '&gt;');
    const pendingAfterRestart = await redis.xpending('labflow:bookings', 'fulfillment');
    console.log('Restart reading "&gt;" returned:', restartRead, '| still stuck in PEL:', pendingAfterRestart[0]);

    // 4. Bẫy không lặp-lại-vô-hại (non-idempotent): chết giữa lúc trừ tín dụng và XACK -&gt; trừ 2 lần!
    console.log('&#92;n=== 4. Bug: Non-idempotent handler double-charges on redelivery ===');
    let studentCredits = 100;
    const stuckRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [stuckId, stuckFields] = stuckRes[0][1][0];
    const stuckJob = fieldsToObj(stuckFields);
    // Lần 1: trừ tín dụng thành công, nhưng tiến trình chết NGAY TRƯỚC khi gửi XACK
    studentCredits -= Number(stuckJob.fee);
    console.log('Attempt 1 deducted %s -&gt; credits=%d (crashed BEFORE XACK!)', stuckJob.fee, studentCredits);
    // Lần 2: worker bật lại vét '0', nhận lại đúng mục đó và trừ thêm lần nữa!
    const retryRes = await redis.xreadgroup('GROUP', 'fulfillment', 'worker-1', 'COUNT', 5, 'STREAMS', 'labflow:bookings', '0');
    const [retryId, retryFields] = retryRes[0][1][0];
    studentCredits -= Number(fieldsToObj(retryFields).fee);
    await redis.xack('labflow:bookings', 'fulfillment', retryId);
    console.log('Attempt 2 (same entry=%s) deducted again -&gt; credits=%d (expected 90, DOUBLE CHARGED!)', retryId === stuckId, studentCredits);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>03-group-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. XGROUP CREATE without MKSTREAM on missing key ===
XGROUP CREATE threw: ERR The XGROUP subcommand requires the key to exist. Note that for CREATE you may want to use the MKSTREAM option to create an empty stream automatically.

=== 2. Bug: XACK inside finally silently drops failed job ===
Handler failed with "SMTP gateway timeout", yet XPENDING count is: 0 (LOST FOREVER!)

=== 3. Bug: Worker restarts straight to "&gt;" and abandons PEL ===
Restart reading "&gt;" returned: null | still stuck in PEL: 1

=== 4. Bug: Non-idempotent handler double-charges on redelivery ===
Attempt 1 deducted 10 -&gt; credits=90 (crashed BEFORE XACK!)
Attempt 2 (same entry=true) deducted again -&gt; credits=80 (expected 90, DOUBLE CHARGED!)</div>
<p>Bây giờ hoàn thiện <code>TODO 1–3</code> trong <code>03-group-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 3 Starter: 03-group-fixed.mjs
// Dựng dàn worker nhóm tiêu thụ chuẩn: 2 nhóm độc lập, chia việc trong nhóm, vét '0' lúc khởi động, lặp-lại-vô-hại &amp; XINFO (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:bookings';

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết ensureGroup(redis, stream, group) gọi XGROUP CREATE ... '$' MKSTREAM
//         - Trả 'CREATED' khi tạo mới thành công.
//         - Nếu thông báo lỗi chứa 'BUSYGROUP' -&gt; trả 'EXISTS' (mọi lỗi khác phải ném lại).
async function ensureGroup(redis, stream, group) {
  throw new Error('TODO 1: implement ensureGroup');
}

// TODO 2: Viết processEntryIdempotent(redis, entryId, job, ledger, opts = {}):
//         - Nếu job.fail === '1' -&gt; ném lỗi ngay (không đặt khoá done, không trừ tín dụng).
//         - Dùng chính entryId làm khoá chống trùng: SET labflow:done:&lt;entryId&gt; 1 EX 86400 NX
//           (Lưu ý thực tế: khoá Redis tách rời chỉ chặn trừ trùng khi crash xảy ra SAU tác dụng phụ, ngay trước XACK;
//            muốn nguyên tử thật sự phải đặt khoá UNIQUE cùng giao dịch DB với bước trừ tín dụng.)
//         - Nếu khoá đã tồn tại (SET trả null) -&gt; tăng ledger.dedupSkipped++, trả { skipped: true }.
//         - Ngược lại trừ ledger.credits -= Number(job.fee) và đẩy job.bookingId vào ledger.appliedBookings.
//         - Nếu opts.simulateCrashBeforeAck === true -&gt; ném lỗi 'SIMULATED_CRASH_BEFORE_XACK' để giả lập chết trước XACK.
//         - Trả { skipped: false }.
async function processEntryIdempotent(redis, entryId, job, ledger, opts = {}) {
  throw new Error('TODO 2: implement processEntryIdempotent');
}

// TODO 3: Viết drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}):
//         - Với fromId === '&gt;' gọi XREADGROUP ... COUNT &lt;count&gt; BLOCK &lt;blockMs&gt; STREAMS &lt;STREAM&gt; '&gt;'
//           (với '0' không cần BLOCK, đọc ngay PEL của consumer).
//         - Nếu kết quả là null (hết giờ BLOCK) -&gt; trả { processed: 0, failed: 0, bookings: [] } bình thường.
//         - Với từng mục: gọi processEntryIdempotent(ackClient, id, job, ledger, opts);
//           CHỈ gọi ackClient.xack(STREAM, group, id) sau khi thành công (tuyệt đối KHÔNG trong finally!).
//         - Trả { processed, failed, bookings }.
async function drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}) {
  throw new Error('TODO 3: implement drainBatch');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const r1 = redis.duplicate();
  const r2 = redis.duplicate();
  const rAudit = redis.duplicate();
  try {
    await redis.flushdb();

    // 1. Tạo nhóm an toàn (MKSTREAM + bỏ qua BUSYGROUP)
    console.log('=== 1. Idempotent group setup (2 independent groups) ===');
    const g1a = await ensureGroup(redis, STREAM, 'fulfillment');
    const g1b = await ensureGroup(redis, STREAM, 'fulfillment');
    const g2 = await ensureGroup(redis, STREAM, 'audit');
    console.log('ensureGroup -&gt; fulfillment(1st)=%s, fulfillment(2nd)=%s, audit=%s', g1a, g1b, g2);

    // 2. Chia việc bên trong nhóm 'fulfillment', toả đủ sang nhóm 'audit'
    console.log('&#92;n=== 2. Compete inside group, fan-out across groups ===');
    for (let i = 1; i &lt;= 6; i++) {
      await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', &#96;BK-&#36;{i}&#96;, 'fee', '10', 'fail', '0');
    }
    const ledger = { credits: 100, appliedBookings: [], dedupSkipped: 0 };
    const w1Res = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 100 });
    const w2Res = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, { count: 3, blockMs: 100 });
    const emptyBlock = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 80 });

    const auditSeen = [];
    const auditRaw = await rAudit.xreadgroup('GROUP', 'audit', 'audit-1', 'COUNT', 10, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of auditRaw[0][1]) {
      auditSeen.push(fieldsToObj(rawFields).bookingId);
      await redis.xack(STREAM, 'audit', id);
    }
    const overlap = w1Res.bookings.filter((b) =&gt; w2Res.bookings.includes(b));
    console.log('fulfillment/worker-1:', JSON.stringify(w1Res.bookings));
    console.log('fulfillment/worker-2:', JSON.stringify(w2Res.bookings));
    console.log('Overlap inside fulfillment:', overlap.length, '| BLOCK timeout processed:', emptyBlock.processed);
    console.log('audit/audit-1 received all:', JSON.stringify(auditSeen));

    // 3. Handler thất bại ở lại PEL + chết sau khi trừ tín dụng (ngay trước XACK) vẫn an toàn nhờ vét '0' &amp; khoá chống trùng
    console.log('&#92;n=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-7-FAIL', 'fee', '10', 'fail', '1');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-8-CRASH', 'fee', '15', 'fail', '0');

    const failRun = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 1, blockMs: 100 });
    const crashRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, {
      count: 1,
      blockMs: 100,
      simulateCrashBeforeAck: true,
    });
    const pendMid = await redis.xpending(STREAM, 'fulfillment');
    console.log('After fail &amp; crash -&gt; failRun.failed=%d, crashRun.failed=%d, PEL pending=%d, credits=%d',
      failRun.failed, crashRun.failed, pendMid[0], ledger.credits);

    const recoveryRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '0', ledger, { count: 10 });
    console.log('worker-2 startup drain("0") -&gt; processed=%d, dedupSkipped=%d, credits=%d (expected 25, NO double charge!)',
      recoveryRun.processed, ledger.dedupSkipped, ledger.credits);

    // 4. Giám sát sức khoẻ bằng XINFO GROUPS &amp; XINFO CONSUMERS (audit chưa đọc 2 mục mới -&gt; lag=2)
    console.log('&#92;n=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===');
    const groups = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    for (const g of groups) {
      console.log('GROUP %s -&gt; consumers=%d, pending=%d, entries-read=%d, lag=%d',
        String(g.name).padEnd(11), g.consumers, g.pending, g['entries-read'], g.lag);
    }
    const consumers = (await redis.xinfo('CONSUMERS', STREAM, 'fulfillment')).map(parseKvList);
    for (const c of consumers) {
      console.log('CONSUMER %s -&gt; pending=%d (idle&gt;=0ms)', String(c.name).padEnd(8), c.pending);
    }
  } finally {
    await r1.quit();
    await r2.quit();
    await rAudit.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện <code>03-group-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Idempotent group setup (2 independent groups) ===
ensureGroup -&gt; fulfillment(1st)=CREATED, fulfillment(2nd)=EXISTS, audit=CREATED

=== 2. Compete inside group, fan-out across groups ===
fulfillment/worker-1: ["BK-1","BK-2","BK-3"]
fulfillment/worker-2: ["BK-4","BK-5","BK-6"]
Overlap inside fulfillment: 0 | BLOCK timeout processed: 0
audit/audit-1 received all: ["BK-1","BK-2","BK-3","BK-4","BK-5","BK-6"]

=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===
After fail &amp; crash -&gt; failRun.failed=1, crashRun.failed=1, PEL pending=2, credits=25
worker-2 startup drain("0") -&gt; processed=1, dedupSkipped=1, credits=25 (expected 25, NO double charge!)

=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===
GROUP audit       -&gt; consumers=1, pending=0, entries-read=6, lag=2
GROUP fulfillment -&gt; consumers=2, pending=1, entries-read=8, lag=0
CONSUMER worker-1 -&gt; pending=1 (idle&gt;=0ms)
CONSUMER worker-2 -&gt; pending=0 (idle&gt;=0ms)</div>
<p><strong>Đạt khi:</strong> <code>03-group-buggy.mjs</code> in <code>XPENDING count is: 0 (LOST FOREVER!)</code> và <code>credits=80 (expected 90, DOUBLE CHARGED!)</code>; <code>03-group-fixed.mjs</code> in <code>fulfillment(2nd)=EXISTS</code>, <code>Overlap inside fulfillment: 0</code>, <code>audit-1</code> nhận đủ cả 6 đơn, <code>dedupSkipped=1</code> với <code>credits=25</code> (không trừ đúp), và <code>XINFO GROUPS</code> báo rõ <code>audit lag=2</code> cùng <code>fulfillment pending=1, lag=0</code>.</p>

<h4>Nhiệm vụ 4 — Worker chết, tiến trình quét XAUTOCLAIM, nhịp tim JUSTID và stream thư chết nguyên tử</h4>
<p><strong>Vì sao làm bước này:</strong> Redis ghi sổ mọi mục đang chờ vào PEL nhưng tuyệt đối không bao giờ tự hành động theo nó (<a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Bài 8.4</a>). Thiếu tiến trình quét (sweeper), toàn bộ việc mà một pod bị giết đang ôm sẽ nằm lì trong PEL vĩnh viễn. Nhưng viết sweeper sai lại đẻ ra hai sự cố ngược chiều: đặt <code>min-idle-time</code> ngắn hơn handler chậm hợp lệ sẽ cướp việc đang chạy và thực thi hai lần song song, còn không giới hạn số lần thử sẽ để một thông điệp độc (poison message) xoay vòng mãi mãi làm nghẹt toàn bộ worker.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>04-xclaim-buggy.mjs</code> để thấy mục bị bỏ rơi hiện ra trong <code>XPENDING ... IDLE</code>, tiến trình quét đặt <code>min-idle-time=80ms</code> cướp việc đang chạy <code>240ms</code> của worker khoẻ (gây <code>total executions: 2</code>), và <code>XCLAIM ... JUSTID</code> giữ nguyên bộ đếm giao hàng ở <code>1</code>.</li>
  <li>Lưu <code>04-xclaim-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code> (<code>runLongJobWithHeartbeat</code>, <code>moveToDeadLetter</code>, <code>sweepOnce</code>, và <code>replayDeadLetter</code>). Kịch bản trong <code>main()</code> đã được dựng sẵn cho bạn:
    <ul>
      <li><strong>Phần 1 (nhịp tim):</strong> ghi <code>ORD-LONG</code>, chạy <code>runLongJobWithHeartbeat</code> trong <code>260ms</code> với nhịp tim mỗi <code>50ms</code>, ngủ <code>160ms</code> rồi quét giữa chừng bằng <code>minIdle=120ms</code> (phải đòi <code>0</code> mục).</li>
      <li><strong>Phần 2 (sweeper &amp; DLQ):</strong> ghi <code>ORD-GOOD</code> (<code>poison='0'</code>), <code>ORD-POISON</code> (<code>poison='1'</code>) và <code>ORD-ORPHAN</code> (bị <code>XDEL</code> sau khi <code>worker-dead</code> đọc cả ba), rồi chạy 3 lượt quét cách nhau <code>70ms</code> với <code>minIdle=50ms</code> để dọn <code>ORD-ORPHAN</code> qua <code>deletedIds</code>, cứu <code>ORD-GOOD</code> ở lượt 1, và đẩy <code>ORD-POISON</code> sang <code>labflow:jobs:dead</code> nguyên tử bằng <code>MULTI</code> ở lượt 3 khi <code>deliveries=4 &gt; MAX_DELIVERIES=3</code>.</li>
      <li><strong>Phần 3–4 (dọn dẹp &amp; phát lại):</strong> xoá consumer bóng ma <code>worker-dead</code> bằng <code>XGROUP DELCONSUMER</code>, phát lại mục DLQ đã sửa lỗi, xử lý trên <code>worker-healthy</code>, và in các chỉ số <code>XINFO GROUPS</code> / <code>XPENDING</code> / DLQ sạch cuối cùng.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Task 4 Incident: 04-xclaim-buggy.mjs
// Tái hiện 3 sự cố hồi phục worker: mục kẹt vĩnh viễn khi thiếu sweeper, min-idle-time quá ngắn chạy trùng 2 lần, và JUSTID không tăng bộ đếm (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const GROUP = 'emailers';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '$', 'MKSTREAM');

    // 1. Worker chết sau khi lấy việc -&gt; không có sweeper thì nằm kẹt trong PEL mãi mãi
    console.log('=== 1. Dead worker leaves orphaned entries in PEL ===');
    const deadId = await redis.xadd(STREAM, '*', 'job', 'send-receipt', 'orderId', 'ORD-901');
    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');
    await sleep(120);
    const stuck = await redis.xpending(STREAM, GROUP, 'IDLE', 80, '-', '+', 10);
    console.log('XPENDING IDLE &gt;= 80ms -&gt; count=%d, owner=%s, deliveries=%d',
      stuck.length, stuck[0][1], stuck[0][3]);

    // 2. Bẫy min-idle-time quá ngắn (80ms) so với handler chậm hợp lệ (240ms) -&gt; chạy HAI LẦN đồng thời!
    console.log('&#92;n=== 2. Trap: min-idle-time (80ms) &lt; legitimate handler (240ms) ===');
    const slowId = await redis.xadd(STREAM, '*', 'job', 'render-pdf', 'orderId', 'ORD-902');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    let concurrentExecutions = 0;
    const healthyWork = (async () =&gt; {
      await sleep(240); // handler hợp lệ mất 240ms
      concurrentExecutions++;
      await redis.xack(STREAM, GROUP, slowId);
    })();

    // Tiến trình quét đặt min-idle-time quá ngắn (80ms) -&gt; cướp việc của worker-healthy đang sống!
    await sleep(110);
    const stolen = await redis.xclaim(STREAM, GROUP, 'worker-sweeper', 80, slowId);
    if (stolen.length &gt; 0) {
      concurrentExecutions++; // sweeper chạy ĐỒNG THỜI với worker-healthy!
    }
    await healthyWork;
    console.log('Stolen from healthy worker:', stolen.length &gt; 0, '| total executions for ORD-902:', concurrentExecutions, '(DOUBLE EXECUTION!)');

    // 3. Bẫy dùng XCLAIM ... JUSTID cho việc đòi lại: bộ đếm deliveries KHÔNG tăng!
    console.log('&#92;n=== 3. Side effect: XCLAIM ... JUSTID does not increment deliveries ===');
    const beforeJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    await redis.xclaim(STREAM, GROUP, 'worker-monitor', 50, deadId, 'JUSTID');
    const afterJustId = await redis.xpending(STREAM, GROUP, deadId, deadId, 1);
    console.log('Deliveries before JUSTID=%d -&gt; after JUSTID=%d (poison counter NEVER advances!)',
      beforeJustId[0][3], afterJustId[0][3]);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>04-xclaim-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Dead worker leaves orphaned entries in PEL ===
XPENDING IDLE &gt;= 80ms -&gt; count=1, owner=worker-dead, deliveries=1

=== 2. Trap: min-idle-time (80ms) &lt; legitimate handler (240ms) ===
Stolen from healthy worker: true | total executions for ORD-902: 2 (DOUBLE EXECUTION!)

=== 3. Side effect: XCLAIM ... JUSTID does not increment deliveries ===
Deliveries before JUSTID=1 -&gt; after JUSTID=1 (poison counter NEVER advances!)</div>
<p>Bây giờ hoàn thiện <code>TODO 1–4</code> trong <code>04-xclaim-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 4 Starter: 04-xclaim-fixed.mjs
// Tiến trình quét XAUTOCLAIM đầy đủ, nhịp tim XCLAIM JUSTID cho việc dài, DLQ bằng MULTI, dọn consumer bóng ma &amp; phát lại DLQ (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const DLQ_STREAM = 'labflow:jobs:dead';
const GROUP = 'emailers';
const MAX_DELIVERIES = 3;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// TODO 1: Viết runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs):
//         Trong lúc chạy việc dài (workMs), định kỳ mỗi heartbeatEveryMs gọi
//         XCLAIM &lt;STREAM&gt; &lt;GROUP&gt; &lt;consumer&gt; 0 &lt;entryId&gt; JUSTID để đặt lại idle về 0 mà không tăng deliveries;
//         sau khi xong gọi XACK, dọn interval trong finally, và trả về số nhịp tim đã gửi.
async function runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs) {
  throw new Error('TODO 1: implement runLongJobWithHeartbeat');
}

// TODO 2: Viết moveToDeadLetter(redis, entryId, job, deliveries, reason):
//         Dùng redis.multi():
//           - XADD DLQ_STREAM MAXLEN '~' 1000 '*' ... (giữ các trường gốc + _origId, _deliveries, _failedAt, _reason)
//           - XACK STREAM GROUP entryId  (cắt vòng lặp giao lại trong cùng MULTI!)
async function moveToDeadLetter(redis, entryId, job, deliveries, reason) {
  throw new Error('TODO 2: implement moveToDeadLetter');
}

// TODO 3: Viết sweepOnce(redis, sweeperConsumer, minIdleMs, handler):
//         Lặp XAUTOCLAIM STREAM GROUP sweeperConsumer minIdleMs cursor COUNT 20 cho tới khi nextCursor === '0-0'.
//         Cộng dồn deletedIds.length vào stats.orphanCleaned (mảng thứ 3, Redis 7.0+ tự dọn mục PEL mồ côi).
//         Với mỗi mục đòi được:
//           - Đọc số lần giao hiện tại bằng XPENDING STREAM GROUP id id 1
//           - Nếu deliveries &gt; MAX_DELIVERIES -&gt; gọi moveToDeadLetter(..., 'exceeded_max_deliveries'), tăng deadLettered và continue
//           - Ngược lại thử gọi handler(job); thành công thì XACK và tăng acked, thất bại thì tăng retriedFailed (giữ trong PEL).
//         Trả về { claimed, acked, retriedFailed, deadLettered, orphanCleaned }.
async function sweepOnce(redis, sweeperConsumer, minIdleMs, handler) {
  throw new Error('TODO 3: implement sweepOnce');
}

// TODO 4: Viết replayDeadLetter(redis):
//         Đọc các mục trong DLQ_STREAM (XRANGE - +), sửa poison='0', đẩy lại vào STREAM chính kèm replayedFrom=_origId
//         và XDEL mục đó khỏi DLQ_STREAM trong cùng MULTI; trả về số mục đã phát lại.
async function replayDeadLetter(redis) {
  throw new Error('TODO 4: implement replayDeadLetter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '$', 'MKSTREAM');

    // 1. Việc dài (260ms) gửi nhịp tim mỗi 50ms -&gt; sweeper quét lúc 160ms với minIdle=120ms KHÔNG cướp việc!
    console.log('=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===');
    const longId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-LONG', 'poison', '0');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    const longPromise = runLongJobWithHeartbeat(redis, longId, 'worker-healthy', 260, 50);
    await sleep(160);
    const midSweep = await sweepOnce(redis, 'worker-sweeper', 120, async () =&gt; {});
    const hbCount = await longPromise;
    console.log('Mid-run sweep claimed=%d (must be 0!) | heartbeats sent&gt;=2: %s', midSweep.claimed, hbCount &gt;= 2);

    // 2. Worker chết bỏ lại 3 tình huống: ORD-GOOD, ORD-POISON (poison='1'), và ORD-ORPHAN (bị XDEL khỏi stream)
    console.log('&#92;n=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-GOOD', 'poison', '0');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-POISON', 'poison', '1');
    const orphanId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-ORPHAN', 'poison', '0');

    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    await redis.xdel(STREAM, orphanId);

    const jobHandler = async (job) =&gt; {
      if (job.poison === '1') throw new Error('Malformed JSON payload');
    };

    // 3 vòng quét cách nhau 70ms với minIdle=50ms (deliveries: 1 -&gt; 2 -&gt; 3 -&gt; 4 &gt; MAX_DELIVERIES=3 =&gt; DLQ)
    for (let round = 1; round &lt;= 3; round++) {
      await sleep(70);
      const st = await sweepOnce(redis, 'worker-sweeper', 50, jobHandler);
      console.log('Sweep round %d -&gt; claimed=%d, acked=%d, retriedFailed=%d, deadLettered=%d, orphanCleaned=%d',
        round, st.claimed, st.acked, st.retriedFailed, st.deadLettered, st.orphanCleaned);
    }

    // 3. Kiểm tra DLQ, dọn consumer bóng ma bằng XGROUP DELCONSUMER, và phát lại DLQ sau khi sửa lỗi
    console.log('&#92;n=== 3. Ghost consumer cleanup &amp; DLQ replay ===');
    const dlqLenBefore = await redis.xlen(DLQ_STREAM);
    const dlqEntry = fieldsToObj((await redis.xrange(DLQ_STREAM, '-', '+', 'COUNT', 1))[0][1]);
    console.log('DLQ len=%d | entry orderId=%s, _deliveries=%s, hasOrigId=%s, _reason=%s',
      dlqLenBefore, dlqEntry.orderId, dlqEntry._deliveries, Boolean(dlqEntry._origId), dlqEntry._reason);

    const removedPending = await redis.xgroup('DELCONSUMER', STREAM, GROUP, 'worker-dead');
    const replayed = await replayDeadLetter(redis);
    const replayedBatch = await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of replayedBatch[0][1]) {
      await jobHandler(fieldsToObj(rawFields));
      await redis.xack(STREAM, GROUP, id);
    }
    console.log('DELCONSUMER worker-dead (removed pending)=%d | DLQ replayed=%d | DLQ len after=%d',
      removedPending, replayed, await redis.xlen(DLQ_STREAM));

    // 4. Các con số khoẻ mạnh cuối cùng
    console.log('&#92;n=== 4. Healthy final metrics ===');
    const [g] = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    const pendFinal = await redis.xpending(STREAM, GROUP);
    console.log('XINFO GROUPS -&gt; consumers=%d, pending=%d, lag=%d | XPENDING=%d | DLQ XLEN=%d',
      g.consumers, g.pending, g.lag, pendFinal[0], await redis.xlen(DLQ_STREAM));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện <code>04-xclaim-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===
Mid-run sweep claimed=0 (must be 0!) | heartbeats sent&gt;=2: true

=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===
Sweep round 1 -&gt; claimed=2, acked=1, retriedFailed=1, deadLettered=0, orphanCleaned=1
Sweep round 2 -&gt; claimed=1, acked=0, retriedFailed=1, deadLettered=0, orphanCleaned=0
Sweep round 3 -&gt; claimed=1, acked=0, retriedFailed=0, deadLettered=1, orphanCleaned=0

=== 3. Ghost consumer cleanup &amp; DLQ replay ===
DLQ len=1 | entry orderId=ORD-POISON, _deliveries=4, hasOrigId=true, _reason=exceeded_max_deliveries
DELCONSUMER worker-dead (removed pending)=0 | DLQ replayed=1 | DLQ len after=0

=== 4. Healthy final metrics ===
XINFO GROUPS -&gt; consumers=2, pending=0, lag=0 | XPENDING=0 | DLQ XLEN=0</div>
<p><strong>Đạt khi:</strong> <code>04-xclaim-buggy.mjs</code> tái hiện <code>total executions for ORD-902: 2</code> và <code>Deliveries before JUSTID=1 -&gt; after JUSTID=1</code>; <code>04-xclaim-fixed.mjs</code> in <code>Mid-run sweep claimed=0</code> với <code>heartbeats sent&gt;=2: true</code>, dọn <code>orphanCleaned=1</code> ở lượt 1, đẩy <code>ORD-POISON</code> sang DLQ ở lượt 3 với <code>_deliveries=4</code>, xoá sạch <code>worker-dead</code>, phát lại DLQ về <code>0</code>, và chốt <code>pending=0, lag=0 | XPENDING=0 | DLQ XLEN=0</code>.</p>

<h4>Nhiệm vụ 5 — Chọn đúng công cụ: đo mất tin, benchmark pipeline, phép tính RAM và kiểm toán độ bền</h4>
<p><strong>Vì sao làm bước này:</strong> Stream mạnh hơn hẳn về tính năng, nhưng chọn phương tiện nhắn tin không phải thi xem ai mạnh nhất — mà là bạn chịu được kiểu hỏng nào, sẵn lòng trả bao nhiêu RAM cho thời gian lưu, và muốn vận hành bao nhiêu bộ máy (<a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Bài 8.5</a>; xem thêm <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Bài 1.4 Pipeline</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Bài 4.1 List</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 BullMQ</a>). Quan trọng không kém: Stream vẫn chỉ là một cái khoá bình thường trong Redis, nên đặt hàng đợi quan trọng lên máy Redis cấu hình <code>appendonly no</code> hay <code>maxmemory-policy allkeys-lru</code> có thể làm bay sạch cả hàng đợi khi máy sập hoặc đầy bộ nhớ (sẽ học kỹ ở <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Bài 9.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Bài 9.4</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>05-choose-bench-buggy.mjs</code> để đo mất tin thật khi giả lập worker rớt/sập giữa 50 việc (Pub/Sub <code>LOST=30</code>, List <code>LPUSH/RPOP</code> thuần <code>LOST=3</code>, Stream <code>LOST=0</code> nhờ PEL) — rồi tận mắt thấy <code>allkeys-lru</code> <strong>thật sự đẩy bay</strong> khoá Stream: script đặt <code>CONFIG SET maxmemory 2mb</code> và <code>maxmemory-policy allkeys-lru</code>, nạp các khoá cache độn 16 KB cho tới khi <code>EXISTS labflow:cmp:stream</code> tụt từ <code>1</code> (<code>XLEN=50</code>) xuống <code>0</code> (<code>XLEN=0</code>), rồi tự khôi phục cấu hình ban đầu trong <code>finally</code>. <em>Kiểm tra tuỳ chọn trên container lab:</em> với <code>appendonly no</code> và chưa chụp RDB, chạy <code>docker restart lab8-redis</code> rồi <code>redis-cli XLEN labflow:cmp:stream</code> cũng sẽ ra <code>0</code>.</li>
  <li>Lưu <code>05-choose-bench-fixed.mjs</code> và hoàn thiện <code>TODO 1–3</code> (<code>measureBytesPerEntry</code>, <code>chooseMessagingTransport</code>, và <code>evaluateDurabilityConfig</code>). Phần benchmark 4 chế độ (<code>PUBLISH</code>, <code>LPUSH</code>, <code>XADD</code> tuần tự, <code>XADD</code> pipelined) và khung chạy <code>main()</code> đã được dựng sẵn, kiểm 6 ca thực tế và 3 cấu hình độ bền ở hai bảng dưới đây theo thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi của Bài 8.5).</li>
</ol>
<p><strong>6 ca phân loại dựng sẵn trong <code>main()</code> (thứ tự ưu tiên của lab: <code>receiverSelfRecovers</code> &rarr; <code>needComplexRouting</code> &rarr; <code>retentionExceedsRam</code> &rarr; <code>needJobQueueFeatures</code> &rarr; <code>multipleIndependentConsumers</code> &rarr; <code>LIST</code>):</strong></p>
<table>
  <thead>
    <tr><th>Ca thực tế</th><th>Các cờ trong <code>req</code></th><th>Kỳ vọng</th></tr>
  </thead>
  <tbody>
    <tr><td>L1 cache invalidation (TTL fallback)</td><td><code>receiverSelfRecovers: true</code></td><td><code>PUBSUB</code></td></tr>
    <tr><td>AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)</td><td><code>receiverSelfRecovers: false, needJobQueueFeatures: true</code></td><td><code>BULLMQ</code></td></tr>
    <tr><td>Booking event log (billing + analytics + audit replay)</td><td><code>receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false</code></td><td><code>REDIS_STREAM</code></td></tr>
    <tr><td>30-day IoT telemetry archive (100 GB/month)</td><td><code>receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true</code></td><td><code>KAFKA</code></td></tr>
    <tr><td>Header-based routing to 3 of 11 partner queues</td><td><code>receiverSelfRecovers: false, needComplexRouting: true</code></td><td><code>RABBITMQ</code></td></tr>
    <tr><td>Simple single-worker thumbnail resize (ephemeral)</td><td><code>receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false</code></td><td><code>LIST</code></td></tr>
  </tbody>
</table>
<p><strong>3 hồ sơ cấu hình độ bền dựng sẵn trong <code>main()</code>:</strong></p>
<table>
  <thead>
    <tr><th>Tên cấu hình</th><th><code>appendonly</code></th><th><code>appendfsync</code></th><th><code>maxmemoryPolicy</code></th><th>Kỳ vọng</th></tr>
  </thead>
  <tbody>
    <tr><td>Local ephemeral Redis</td><td>Đọc thật từ <code>CONFIG GET appendonly</code> (<code>no</code>)</td><td>Đọc thật từ <code>CONFIG GET appendfsync</code> (<code>everysec</code>)</td><td>Đọc thật từ <code>CONFIG GET maxmemory-policy</code> (<code>noeviction</code>)</td><td><code>safe=false, issues=1</code></td></tr>
    <tr><td>Shared cache Redis</td><td><code>no</code></td><td><code>everysec</code></td><td><code>allkeys-lru</code></td><td><code>safe=false, issues=2</code></td></tr>
    <tr><td>Dedicated queue Redis</td><td><code>yes</code></td><td><code>everysec</code></td><td><code>noeviction</code></td><td><code>safe=true, issues=0</code></td></tr>
  </tbody>
</table>
<pre><code class="language-javascript">// Task 5 Incident: 05-choose-bench-buggy.mjs
// Chứng minh sự khác biệt mất tin khi worker sập (Pub/Sub vs List vs Stream) &amp; chứng minh trực tiếp allkeys-lru đẩy mất khoá Stream (Bài 8.5)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  let origMaxMem = '0';
  let origPolicy = 'noeviction';
  try {
    await redis.flushdb();
    [, origMaxMem] = await redis.config('GET', 'maxmemory');
    [, origPolicy] = await redis.config('GET', 'maxmemory-policy');

    // 1. Giả lập sự cố worker rớt/chết giữa 50 thông điệp trên 3 cơ chế
    console.log('=== 1. Message loss on worker crash/disconnect (50 jobs each) ===');

    // (a) Pub/Sub: subscriber rớt kết nối giữa chừng -&gt; mọi tin phát trong lúc vắng mặt MẤT VĨNH VIỄN
    let pubsubGot = 0;
    sub.on('message', () =&gt; { pubsubGot++; });
    await sub.subscribe('labflow:cmp:pubsub');
    for (let i = 0; i &lt; 20; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(40);
    await sub.unsubscribe('labflow:cmp:pubsub'); // mô phỏng deploy / rớt kết nối
    for (let i = 20; i &lt; 50; i++) await redis.publish('labflow:cmp:pubsub', &#96;job:&#36;{i}&#96;);
    await sleep(30);
    console.log('Pub/Sub  -&gt; sent=50, received=%d, LOST=%d', pubsubGot, 50 - pubsubGot);

    // (b) List (LPUSH/RPOP không dùng LMOVE): worker lấy ra 3 việc rồi sập trước khi xử lý -&gt; 3 việc MẤT VĨNH VIỄN
    for (let i = 0; i &lt; 50; i++) await redis.lpush('labflow:cmp:list', &#96;job:&#36;{i}&#96;);
    let listDone = 0;
    for (let i = 0; i &lt; 47; i++) {
      await redis.rpop('labflow:cmp:list');
      listDone++;
    }
    // Worker lấy ra 3 việc cuối rồi SẬP (không bao giờ xử lý xong)
    for (let i = 0; i &lt; 3; i++) await redis.rpop('labflow:cmp:list');
    const listRemaining = await redis.llen('labflow:cmp:list');
    console.log('List     -&gt; sent=50, done=%d, remainingInQueue=%d, LOST=%d', listDone, listRemaining, 50 - listDone - listRemaining);

    // (c) Stream (XADD/XREADGROUP): worker lấy 3 việc cuối rồi SẬP -&gt; 3 việc CÒN NGUYÊN trong PEL -&gt; 0 việc mất!
    await redis.xgroup('CREATE', 'labflow:cmp:stream', 'workers', '$', 'MKSTREAM');
    for (let i = 0; i &lt; 50; i++) await redis.xadd('labflow:cmp:stream', 'MAXLEN', '~', 1000, '*', 'job', &#96;job:&#36;{i}&#96;);
    let streamDone = 0;
    const first47 = await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 47, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    for (const [id] of first47[0][1]) {
      await redis.xack('labflow:cmp:stream', 'workers', id);
      streamDone++;
    }
    // Worker lấy 3 việc cuối rồi SẬP trước khi XACK
    await redis.xreadgroup('GROUP', 'workers', 'w1', 'COUNT', 3, 'STREAMS', 'labflow:cmp:stream', '&gt;');
    const pend = await redis.xpending('labflow:cmp:stream', 'workers');
    console.log('Stream   -&gt; sent=50, done=%d, recoverableInPEL=%d, LOST=%d', streamDone, pend[0], 50 - streamDone - pend[0]);

    // 2. Chứng minh trực tiếp: đặt maxmemory 2mb + allkeys-lru rồi đổ dữ liệu cache -&gt; Redis ĐẨY BAY khoá Stream!
    console.log('&#92;n=== 2. Durability trap: live Stream eviction under allkeys-lru ===');
    const existsBefore = await redis.exists('labflow:cmp:stream');
    const xlenBefore = await redis.xlen('labflow:cmp:stream');
    await redis.config('SET', 'maxmemory', '2mb');
    await redis.config('SET', 'maxmemory-policy', 'allkeys-lru');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    console.log('Current server config -&gt; appendonly=%s, maxmemory=2mb, maxmemory-policy=%s', aof, policy);

    const filler = 'x'.repeat(16384); // 16 KB mỗi khoá cache chia sẻ
    for (let i = 0; i &lt; 600; i++) {
      await redis.set(&#96;labflow:cache:fill:&#36;{i}&#96;, filler);
      if (i % 5 === 0 &amp;&amp; (await redis.exists('labflow:cmp:stream')) === 0) break;
    }
    const existsAfter = await redis.exists('labflow:cmp:stream');
    const xlenAfter = await redis.xlen('labflow:cmp:stream');
    console.log('EXISTS labflow:cmp:stream -&gt; before=%d (XLEN=%d) | after=%d (XLEN=%d) [STREAM KEY EVICTED=%s]',
      existsBefore, xlenBefore, existsAfter, xlenAfter, existsAfter === 0);
  } finally {
    // Khôi phục cấu hình ban đầu để không ảnh hưởng bài sau
    await redis.config('SET', 'maxmemory', origMaxMem).catch(() =&gt; {});
    await redis.config('SET', 'maxmemory-policy', origPolicy).catch(() =&gt; {});
    sub.disconnect();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>05-choose-bench-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Message loss on worker crash/disconnect (50 jobs each) ===
Pub/Sub  -&gt; sent=50, received=20, LOST=30
List     -&gt; sent=50, done=47, remainingInQueue=0, LOST=3
Stream   -&gt; sent=50, done=47, recoverableInPEL=3, LOST=0

=== 2. Durability trap: live Stream eviction under allkeys-lru ===
Current server config -&gt; appendonly=no, maxmemory=2mb, maxmemory-policy=allkeys-lru
EXISTS labflow:cmp:stream -&gt; before=1 (XLEN=50) | after=0 (XLEN=0) [STREAM KEY EVICTED=true]</div>
<p>Bây giờ hoàn thiện <code>TODO 1–3</code> trong <code>05-choose-bench-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Task 5 Starter: 05-choose-bench-fixed.mjs
// Đo thực nghiệm 4 cơ chế, tính dung lượng RAM mỗi mục bằng Lua, bộ phân loại ưu tiên của lab và kiểm toán độ bền (Bài 8.5)
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function benchmarkFourModes(redis, count = 4000) {
  const tPub = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.publish('labflow:bench:ps', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const pubMs = performance.now() - tPub;

  const tList = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.lpush('labflow:bench:list', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const listMs = performance.now() - tList;
  const listMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:list', 'SAMPLES', '0');

  const tStr = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.xadd('labflow:bench:stream1', '*', 'id', String(i), 'room', 'A101');
  }
  const strMs = performance.now() - tStr;
  const strMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream1', 'SAMPLES', '0');

  const tPipe = performance.now();
  for (let start = 0; start &lt; count; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; count; i++) {
      pipe.xadd('labflow:bench:stream2', '*', 'id', String(i), 'room', 'A101');
    }
    await pipe.exec();
  }
  const pipeMs = performance.now() - tPipe;
  const pipeMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream2', 'SAMPLES', '0');

  return { count, pubMs, listMs, listMem, strMs, strMem, pipeMs, pipeMem };
}

// TODO 1: Viết measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) dùng EVAL đúng như Bài 8.5:
//         "return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])"
//         Trả về { memBytes, len, bytesPerEntry, oneHourGB, oneDayGB } cho lưu lượng eventsPerSec sự kiện/giây.
async function measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) {
  throw new Error('TODO 1: implement measureBytesPerEntry');
}

// TODO 2: Viết chooseMessagingTransport(req) theo đúng thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi Bài 8.5):
//         1) receiverSelfRecovers         -&gt; 'PUBSUB'
//         2) needComplexRouting           -&gt; 'RABBITMQ'
//         3) retentionExceedsRam          -&gt; 'KAFKA'   (kiểm trước Stream để ca nhiều consumer nhưng vượt RAM đi sang Kafka)
//         4) needJobQueueFeatures         -&gt; 'BULLMQ'
//         5) multipleIndependentConsumers -&gt; 'REDIS_STREAM'
//         6) còn lại                      -&gt; 'LIST'
function chooseMessagingTransport(req) {
  throw new Error('TODO 2: implement chooseMessagingTransport');
}

// TODO 3: Viết evaluateDurabilityConfig({ appendonly, appendfsync, maxmemoryPolicy }):
//         An toàn cho hàng đợi không được mất tin chỉ khi:
//         - appendonly === 'yes'
//         - maxmemoryPolicy === 'noeviction'
//         - appendfsync là 'everysec' hoặc 'always' (khi appendonly === 'yes')
//         Trả về { safe: boolean, issues: string[] }
function evaluateDurabilityConfig(cfg) {
  throw new Error('TODO 3: implement evaluateDurabilityConfig');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Đo thực nghiệm 4 cơ chế trên cùng 4.000 thông điệp
    console.log('=== 1. Live benchmark (4,000 messages) ===');
    const b = await benchmarkFourModes(redis, 4000);
    const rate = (ms) =&gt; Math.round((b.count / ms) * 1000);
    console.log('pubsub  (PUBLISH)        %d msgs  %dms  %d/s  mem=0B', b.count, Math.round(b.pubMs), rate(b.pubMs));
    console.log('list    (LPUSH)          %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.listMs), rate(b.listMs), b.listMem);
    console.log('stream  (XADD)           %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.strMs), rate(b.strMs), b.strMem);
    console.log('stream  (pipelined XADD) %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.pipeMs), rate(b.pipeMs), b.pipeMem);
    console.log('Pipelined XADD faster than sequential XADD:', b.pipeMs &lt; b.strMs);

    // 2. Phép tính dung lượng RAM bằng Lua (MEMORY USAGE / XLEN)
    console.log('&#92;n=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===');
    const cap = await measureBytesPerEntry(redis, 'labflow:bench:stream2', 5000);
    console.log('XLEN=%d, MEMORY_USAGE=%dB -&gt; ~%d bytes/entry', cap.len, cap.memBytes, cap.bytesPerEntry);
    console.log('At 5,000 events/s -&gt; 1h=%s GB (Redis Streams OK), 24h=%s GB (Kafka or short-TTL + R2 archive)',
      cap.oneHourGB.toFixed(2), cap.oneDayGB.toFixed(2));

    // 3. Phân loại 6 yêu cầu thật của LabFlow &amp; cuongthai.com
    console.log('&#92;n=== 3. Transport decision matrix (6 real scenarios) ===');
    const scenarios = [
      { name: 'L1 cache invalidation (TTL fallback)', req: { receiverSelfRecovers: true } },
      { name: 'AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)', req: { receiverSelfRecovers: false, needJobQueueFeatures: true } },
      { name: 'Booking event log (billing + analytics + audit replay)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false } },
      { name: '30-day IoT telemetry archive (100 GB/month)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true } },
      { name: 'Header-based routing to 3 of 11 partner queues', req: { receiverSelfRecovers: false, needComplexRouting: true } },
      { name: 'Simple single-worker thumbnail resize (ephemeral)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false } },
    ];
    for (const s of scenarios) {
      console.log('%s -&gt; %s', s.name.padEnd(60), chooseMessagingTransport(s.req));
    }

    // 4. Kiểm toán độ bền cấu hình Redis (Local từ CONFIG GET, Shared cache, Dedicated queue)
    console.log('&#92;n=== 4. Pre-flight durability audit ===');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, fsync] = await redis.config('GET', 'appendfsync');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    const currentAudit = evaluateDurabilityConfig({ appendonly: aof, appendfsync: fsync, maxmemoryPolicy: policy });
    const cacheRedisAudit = evaluateDurabilityConfig({ appendonly: 'no', appendfsync: 'everysec', maxmemoryPolicy: 'allkeys-lru' });
    const prodQueueAudit = evaluateDurabilityConfig({ appendonly: 'yes', appendfsync: 'everysec', maxmemoryPolicy: 'noeviction' });
    console.log('Local ephemeral Redis -&gt; safe=%s, issues=%d', currentAudit.safe, currentAudit.issues.length);
    console.log('Shared cache Redis    -&gt; safe=%s, issues=%d', cacheRedisAudit.safe, cacheRedisAudit.issues.length);
    console.log('Dedicated queue Redis -&gt; safe=%s, issues=%d', prodQueueAudit.safe, prodQueueAudit.issues.length);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện <code>05-choose-bench-fixed.mjs</code> (đo trên máy soạn — macOS arm64, Node v26.8.1, Redis 8.2.2; số mili giây, tốc độ/giây và số byte chính xác trên máy bạn sẽ khác):</strong></p>
<div class="out">=== 1. Live benchmark (4,000 messages) ===
pubsub  (PUBLISH)        4000 msgs  156ms  25600/s  mem=0B
list    (LPUSH)          4000 msgs  136ms  29306/s  mem=108040B
stream  (XADD)           4000 msgs  132ms  30401/s  mem=97608B
stream  (pipelined XADD) 4000 msgs  13ms  312489/s  mem=94792B
Pipelined XADD faster than sequential XADD: true

=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===
XLEN=4000, MEMORY_USAGE=94792B -&gt; ~23 bytes/entry
At 5,000 events/s -&gt; 1h=0.41 GB (Redis Streams OK), 24h=9.94 GB (Kafka or short-TTL + R2 archive)

=== 3. Transport decision matrix (6 real scenarios) ===
L1 cache invalidation (TTL fallback)                         -&gt; PUBSUB
AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit) -&gt; BULLMQ
Booking event log (billing + analytics + audit replay)       -&gt; REDIS_STREAM
30-day IoT telemetry archive (100 GB/month)                  -&gt; KAFKA
Header-based routing to 3 of 11 partner queues               -&gt; RABBITMQ
Simple single-worker thumbnail resize (ephemeral)            -&gt; LIST

=== 4. Pre-flight durability audit ===
Local ephemeral Redis -&gt; safe=false, issues=1
Shared cache Redis    -&gt; safe=false, issues=2
Dedicated queue Redis -&gt; safe=true, issues=0</div>
<p><em>Đọc trung thực cột bộ nhớ:</em> Khi cả 4.000 mục chưa đọc còn nằm nguyên trong RAM, cấu trúc listpack của Stream nén tên trường lặp lại rất gọn (<code>94.792 B</code> so với <code>108.040 B</code> của 4.000 chuỗi JSON trong List). Khoảng cách bộ nhớ gấp ~3,5 lần trong benchmark có worker chạy song song ở <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Bài 8.5</a> (<code>+38 MB</code> cho Stream so với <code>+11 MB</code> cho List) xuất hiện khi worker đang chạy: <code>RPOP</code> giải phóng phần tử List ngay lúc lấy ra, còn Stream giữ nguyên toàn bộ lịch sử để phát lại cho tới khi chạm trần <code>MAXLEN ~</code>. Ngoài ra, chú ý rằng Redis cắt phần thập phân khi trả số từ Lua: <code>94.792 / 4.000 = 23,70</code> byte/mục bị cắt cụt xuống số nguyên <code>23</code> (thực tế gần 24 B), nên <code>0.41 GB</code> (1 giờ) và <code>9.94 GB</code> (24 giờ) là ước lượng thấp hơn một chút so với con số thật <code>~0,43 GB</code> và <code>~10,24 GB</code>.</p>
<p><strong>Đạt khi:</strong> <code>05-choose-bench-buggy.mjs</code> chứng minh <code>Pub/Sub LOST=30</code>, <code>List LOST=3</code>, <code>Stream LOST=0</code> và thấy trực tiếp khoá Stream bị <code>allkeys-lru</code> đẩy mất (<code>EXISTS labflow:cmp:stream</code> từ <code>1</code> xuống <code>0</code>, <code>[STREAM KEY EVICTED=true]</code>); <code>05-choose-bench-fixed.mjs</code> xác nhận <code>Pipelined XADD faster than sequential XADD: true</code>, tính được số byte/mục lớn hơn 0 qua Lua, phân loại đúng đủ 6 tình huống (<code>PUBSUB</code>, <code>BULLMQ</code>, <code>REDIS_STREAM</code>, <code>KAFKA</code>, <code>RABBITMQ</code>, <code>LIST</code>), và đánh dấu <code>safe=false</code> cho hai cấu hình không an toàn trong khi duyệt <code>Dedicated queue Redis</code> (<code>safe=true</code>).</p>

<h4>Nhiệm vụ 6 — Bắt lỗi sự cố: kiểm toán một PR lúc 2 giờ sáng chứa bốn lỗi ẩn Chương 8</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm bạn hiếm khi viết hệ hàng đợi từ trang giấy trắng — việc thường gặp hơn là duyệt PR của đồng đội hoặc chẩn đoán một worker lỗi lúc 2 giờ sáng. Script này gom bốn lỗi thật của Chương 8 (mỗi lỗi từ một mảng cốt lõi: dùng chung socket Pub/Sub, Stream không có trần, <code>XACK</code> trong <code>finally</code> + thiếu lặp-lại-vô-hại, và thiếu giới hạn DLQ + cổng kiểm độ bền). Lúc mới chạy cả bốn phép kiểm đều hỏng (<code>0/4 passed</code>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy nguyên văn <code>06-incident-pr-audit.mjs</code> để thấy kết quả ban đầu <code>AUDIT RESULT: 0/4 passed</code>.</li>
  <li>Đọc kỹ từng dòng <code>[FAIL]</code>, truy ra nguyên nhân gốc rồi sửa trực tiếp bốn hàm lỗi ngay trong <code>06-incident-pr-audit.mjs</code> cho tới khi đạt <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
// Một PR vội lúc 2 giờ sáng gom 4 lỗi âm thầm của Chương 8 — hãy chẩn đoán và sửa cả 4 để đạt 4/4 passed!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// BUG 1 (Bài 8.1): Đăng ký Pub/Sub ngay trên kết nối chính -&gt; gọi GET bị ném lỗi subscriber mode!
//                  Và không PUBLISH lên chính &#96;channel&#96; trước khi có ai subscribe để bắt kết quả thật = 0.
async function subscribeAndReadBuggy(mainRedis, channel, cacheKey) {
  await mainRedis.subscribe(channel);
  const val = await mainRedis.get(cacheKey); // NỔ: subscriber mode!
  const receivers = await mainRedis.publish(channel, 'ping');
  return { val, receivers, liveReceivers: 0, warnedNoListeners: false };
}

// BUG 2 (Bài 8.2): Ghi stream KHÔNG có trần MAXLEN ~ mà định dọn từng mục bằng XDEL -&gt; stream phình vượt trần!
async function appendBoundedBuggy(redis, streamKey, maxLen, totalEvents) {
  for (let i = 0; i &lt; totalEvents; i++) {
    await redis.xadd(streamKey, '*', 'seq', String(i));
  }
  return await redis.xlen(streamKey);
}

// BUG 3 (Bài 8.3): Worker ack trong finally (nuốt lỗi) + handler không lặp-lại-vô-hại (trừ 2 lần khi giao lại)
async function processEntryBuggy(redis, stream, group, id, job, ledger) {
  try {
    if (job.fail === '1') throw new Error('downstream error');
    ledger.charged += Number(job.amount);
    if (job.crashBeforeAck === '1') throw new Error('crash before ack');
  } finally {
    // BUG: luôn XACK kể cả khi ném lỗi!
    await redis.xack(stream, group, id);
  }
}

// BUG 4 (Bài 8.4 &amp; 8.5): Sweeper không có trần MAX_DELIVERIES -&gt; không đẩy mục độc sang DLQ + bỏ qua kiểm độ bền
async function sweepPoisonBuggy(redis, stream, dlqStream, group, minIdleMs, maxDeliveries) {
  const [, entries] = await redis.xautoclaim(stream, group, 'sweeper', minIdleMs, '0-0', 'COUNT', 10);
  return { movedToDlq: 0, claimed: entries.length };
}

function isQueueRedisSafeBuggy(_cfg) {
  // BUG: luôn trả true, bỏ qua appendonly và maxmemory-policy!
  return true;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1 (8.1): PUBLISH lên chính &#96;pr8:ch&#96; trước khi có ai subscribe trả receivers===0,
    //                sau đó duplicate() subscribe &#96;pr8:ch&#96; mà mainRedis vẫn GET được 'A101' và PUBLISH lại trả 1
    await peer.set('pr8:room', 'A101');
    let c1Ok = false;
    let c1Msg = '';
    try {
      const r1 = await subscribeAndReadBuggy(redis, 'pr8:ch', 'pr8:room');
      c1Ok = r1.val === 'A101' &amp;&amp; r1.receivers === 0 &amp;&amp; r1.liveReceivers === 1 &amp;&amp; r1.warnedNoListeners === true;
      c1Msg = &#96;val=&#36;{r1.val}, receivers=&#36;{r1.receivers}, liveReceivers=&#36;{r1.liveReceivers}, warnedNoListeners=&#36;{r1.warnedNoListeners}&#96;;
    } catch (e) {
      c1Msg = &#96;threw "&#36;{e.message}"&#96;;
    }
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (8.1 duplicate() &amp; PUBLISH=0): &#36;{c1Msg}&#96;);
    if (c1Ok) passed++;

    // Check 2 (8.2): Stream luôn bị chặn bằng MAXLEN ~ ngay khi XADD (chấp nhận sai số nút radix ~500 cho trần 500 trên 2000 mục)
    const len2 = await appendBoundedBuggy(peer, 'pr8:events', 500, 2000);
    const c2Ok = len2 &gt;= 500 &amp;&amp; len2 &lt;= 1000;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=&#36;{len2} (expected ~500..1000, not 2000)&#96;);
    if (c2Ok) passed++;

    // Check 3 (8.3): Lỗi vẫn ở trong PEL (không ack trong finally) &amp; giao lại không trừ tiền 2 lần
    await peer.xgroup('CREATE', 'pr8:orders', 'billing', '$', 'MKSTREAM');
    const failId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '1', 'crashBeforeAck', '0');
    const crashId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '0', 'crashBeforeAck', '1');
    const batch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 2, 'STREAMS', 'pr8:orders', '&gt;');
    const ledger = { charged: 0 };
    for (const [id, raw] of batch[0][1]) {
      const job = {};
      for (let i = 0; i &lt; raw.length; i += 2) job[raw[i]] = raw[i + 1];
      try {
        await processEntryBuggy(peer, 'pr8:orders', 'billing', id, job, ledger);
      } catch {}
    }
    // Khởi động lại vét '0' cho crashId (lần này không sập nữa)
    const retryBatch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 5, 'STREAMS', 'pr8:orders', '0');
    const retryIds = retryBatch ? retryBatch[0][1].map(([id]) =&gt; id) : [];
    if (retryIds.includes(crashId)) {
      await processEntryBuggy(peer, 'pr8:orders', 'billing', crashId, { amount: '50', fail: '0', crashBeforeAck: '0' }, ledger);
    }
    const pendAfter3 = await peer.xpending('pr8:orders', 'billing');
    const failStillPending = retryIds.includes(failId) &amp;&amp; pendAfter3[0] === 1;
    const c3Ok = failStillPending &amp;&amp; ledger.charged === 50;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=&#36;{failStillPending}, charged=&#36;{ledger.charged} (expected 50)&#96;);
    if (c3Ok) passed++;

    // Check 4 (8.4 &amp; 8.5): Đẩy mục độc (deliveries &gt; 2) vào DLQ + XACK và chặn cấu hình allkeys-lru / appendonly=no
    await peer.xgroup('CREATE', 'pr8:dlqtest', 'g1', '$', 'MKSTREAM');
    const poisonId = await peer.xadd('pr8:dlqtest', '*', 'job', 'bad-json');
    await peer.xreadgroup('GROUP', 'g1', 'dead-w', 'COUNT', 1, 'STREAMS', 'pr8:dlqtest', '&gt;'); // delivery 1
    await sleep(40);
    await peer.xclaim('pr8:dlqtest', 'g1', 'w2', 20, poisonId); // delivery 2
    await sleep(40);
    const sw = await sweepPoisonBuggy(peer, 'pr8:dlqtest', 'pr8:dlqtest:dead', 'g1', 20, 2); // delivery 3 &gt; 2 -&gt; DLQ!
    const dlqLen = await peer.xlen('pr8:dlqtest:dead');
    const dlqPend = (await peer.xpending('pr8:dlqtest', 'g1'))[0];
    const cfgBlocksBad = isQueueRedisSafeBuggy({ appendonly: 'no', maxmemoryPolicy: 'allkeys-lru' }) === false;
    const cfgAllowsGood = isQueueRedisSafeBuggy({ appendonly: 'yes', maxmemoryPolicy: 'noeviction' }) === true;
    const c4Ok = sw.movedToDlq === 1 &amp;&amp; dlqLen === 1 &amp;&amp; dlqPend === 0 &amp;&amp; cfgBlocksBad &amp;&amp; cfgAllowsGood;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=&#36;{sw.movedToDlq}, dlqLen=&#36;{dlqLen}, pending=&#36;{dlqPend}, cfgGuard=&#36;{cfgBlocksBad &amp;&amp; cfgAllowsGood}&#96;);
    if (c4Ok) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    redis.disconnect();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output hỏng ban đầu (<code>0/4 passed</code>):</strong></p>
<div class="out">[FAIL] Check 1 (8.1 duplicate() &amp; PUBLISH=0): threw "Connection in subscriber mode, only subscriber commands may be used"
[FAIL] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=2000 (expected ~500..1000, not 2000)
[FAIL] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=false, charged=50 (expected 50)
[FAIL] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=0, dlqLen=0, pending=1, cfgGuard=false

AUDIT RESULT: 0/4 passed</div>
<p><strong>Output mong đợi sau khi sửa đủ bốn lỗi:</strong></p>
<div class="out">[PASS] Check 1 (8.1 duplicate() &amp; PUBLISH=0): val=A101, receivers=0, liveReceivers=1, warnedNoListeners=true
[PASS] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=500 (expected ~500..1000, not 2000)
[PASS] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=true, charged=50 (expected 50)
[PASS] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=1, dlqLen=1, pending=0, cfgGuard=true

AUDIT RESULT: 4/4 passed</div>
<p><strong>Đạt khi:</strong> Tệp <code>06-incident-pr-audit.mjs</code> bạn sửa in <code>[PASS]</code> cho cả bốn phép kiểm và chốt <code>AUDIT RESULT: 4/4 passed</code> (không sửa điều kiện kiểm thử).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cắt Stream bằng <code>XDEL</code> và tin vào <code>XLEN</code> trong khi RAM vẫn leo dốc.</strong> Triệu chứng: <code>XLEN</code> tụt đều đặn sau khi worker xoá mục đã xử lý, nhưng RAM của Redis vẫn chạm 90% rồi bị đẩy khoá hoặc hết bộ nhớ. Nguyên nhân: Stream nhồi nhiều mục vào một nút vĩ mô liền mạch trong cây radix; <code>XDEL</code> chỉ đánh dấu bia mộ tại chỗ và không trả lại một byte nào cho tới khi mọi mục trong nút đó biến mất (bạn đã đo <code>delta=0 bytes</code> khi xoá rải rác 2.000 mục ở Nhiệm vụ 2). Cách sửa: Luôn đặt <code>MAXLEN ~ N</code> hoặc <code>MINID</code> ngay trong lệnh <code>XADD</code>, hoặc dùng vòng lặp <code>XTRIM ... LIMIT</code> để gỡ trọn từng nút từ đầu stream.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>min-idle-time</code> quá ngắn và thả lỏng thông điệp độc không có trần thử lại.</strong> Triệu chứng: Khi tải tăng, một việc chậm hợp lệ chạy hai lần song song (gửi trùng email hoặc trừ tiền hai lượt), còn một payload hỏng (hoặc kẻ xấu cố tình gửi JSON dị dạng) chiếm trọn suất worker mãi mãi. Nguyên nhân: Đồng hồ <code>idle</code> của <code>XPENDING</code> tính từ lúc giao hàng chứ không biết worker còn sống hay đã chết; <code>min-idle-time</code> ngắn hơn thời gian xử lý thật khiến sweeper cướp việc của worker khoẻ và khuếch đại tải. Trong khi đó, quên kiểm <code>MAX_DELIVERIES</code> hoặc dùng <code>XCLAIM ... JUSTID</code> khi đòi việc khiến bộ đếm giao hàng không bao giờ chạm ngưỡng thư chết. Cách sửa: Đặt <code>min-idle-time</code> gấp 5–10 lần p99 đo được của handler, gửi nhịp tim <code>XCLAIM ... JUSTID</code> cho việc thật sự dài, chốt trần <code>MAX_DELIVERIES</code> và đẩy tin độc sang DLQ có trần bằng <code>MULTI(XADD dead + XACK)</code>.</p></div>
<ul>
  <li><strong>Gọi <code>subscribe()</code> ngay trên kết nối Redis chính của ứng dụng:</strong> <em>Triệu chứng:</em> Các API chẳng liên quan bỗng ném lỗi <code>Connection in subscriber mode, only subscriber commands may be used</code>. <em>Nguyên nhân:</em> Dưới RESP2, kết nối đã đăng ký bị khoá sang nhóm lệnh Pub/Sub. <em>Cách sửa:</em> Luôn tách kết nối đăng ký riêng bằng <code>redis.duplicate()</code> (và tách kết nối riêng cho mọi lệnh chặn <code>XREAD BLOCK</code> / <code>XREADGROUP BLOCK</code>).</li>
  <li><strong>Đặt <code>XACK</code> trong khối <code>finally</code> (hoặc dùng cờ <code>NOACK</code>):</strong> <em>Triệu chứng:</em> Dịch vụ SMTP hoặc cơ sở dữ liệu timeout, log có báo lỗi, nhưng <code>XPENDING</code> vẫn bằng <code>0</code> và các đơn đó mất tăm vĩnh viễn. <em>Nguyên nhân:</em> Xác nhận khi thất bại sẽ gỡ mục khỏi PEL nên cả vòng vét lúc khởi động lẫn tiến trình quét đều không còn thấy nó để thử lại. <em>Cách sửa:</em> Chỉ gọi <code>XACK</code> sau khi handler chạy thành công; thất bại thì để mục ở lại PEL.</li>
  <li><strong>Đặt tên consumer bằng UUID ngẫu nhiên mỗi lần khởi động:</strong> <em>Triệu chứng:</em> <code>XINFO CONSUMERS</code> phình ra hàng nghìn bóng ma và worker bật lại không bao giờ tự vét được việc cũ qua <code>drain('0')</code>. <em>Nguyên nhân:</em> UUID mới tạo ra một consumer mới tinh, bỏ mặc các mục đang chờ dưới tên consumer cũ. <em>Cách sửa:</em> Dùng tên ổn định (<code>POD_NAME</code> hoặc tên container) và gọi <code>XGROUP DELCONSUMER</code> để dọn consumer cũ khi danh sách chờ của nó đã về <code>0</code>.</li>
  <li><strong>Đặt Stream hàng đợi quan trọng trên Redis cấu hình làm cache:</strong> <em>Triệu chứng:</em> Sau một đợt tăng tải hoặc sập máy chủ, cả hàng đợi đơn hàng biến mất sạch. <em>Nguyên nhân:</em> Stream là một khoá Redis bình thường — <code>allkeys-lru</code> sẵn sàng đẩy bay cả khoá stream khi đầy RAM, còn <code>appendonly no</code> làm mất dữ liệu kể từ lần chụp RDB gần nhất. <em>Cách sửa:</em> Chạy hàng đợi trên máy Redis riêng bật <code>appendonly yes</code>, <code>appendfsync everysec</code> (hoặc <code>always</code>) và <code>maxmemory-policy noeviction</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho từng nhiệm vụ</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Tuyệt đối không dùng chung socket cho Pub/Sub và lệnh thường. Gọi <code>mainClient.duplicate()</code> cho từng bên đăng ký, và nhớ <code>pmessage</code> bắt sự kiện của <code>psubscribe</code> còn <code>smessage</code> bắt sự kiện của <code>ssubscribe</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Trong <code>ioredis</code>, <code>xadd(key, 'MAXLEN', '~', 1000, '*', field, val...)</code> cắt ngay khi ghi; <code>xread('BLOCK', ms, 'STREAMS', key, '$')</code> phải chạy trên kết nối riêng; <code>xtrim(key, 'MAXLEN', '~', 5000, 'LIMIT', 5000)</code> trả về số mục vừa gỡ ở lượt đó, nên cứ lặp cho tới khi nó trả <code>0</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Luôn chia vòng đời worker làm hai pha: khởi động vét <code>'0'</code> trước, rồi mới lặp <code>'&gt;'</code>. Chặn trừ trùng bằng <code>SET labflow:done:&lt;id&gt; 1 EX 86400 NX</code> để tách biệt giữa "đã xử lý" và "đã <code>XACK</code>".</li>
  <li><strong>Nhiệm vụ 4:</strong> Tách rạch ròi ba mảnh: nhịp tim (<code>XCLAIM ... JUSTID</code> với min-idle <code>0</code> lên chính mục worker đang làm), tiến trình quét (vòng lặp con trỏ <code>XAUTOCLAIM</code>), và chuyển thư chết (<code>MULTI</code> gom <code>XADD</code> + <code>XACK</code>).</li>
  <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Đi theo thứ tự ưu tiên mà lab quy định (mở rộng từ ba câu hỏi của Bài 8.5): tự hồi phục? &rarr; Pub/Sub; định tuyến phức tạp theo header? &rarr; RabbitMQ; lưu lâu vượt RAM? &rarr; Kafka (kiểm trước Stream để ca nhiều consumer nhưng vượt RAM đi sang Kafka); cần tính năng hàng đợi việc đầy đủ? &rarr; BullMQ; nhiều bên tiêu thụ / phát lại? &rarr; Stream; còn lại List. Ở Nhiệm vụ 6, Check 1 yêu cầu <code>PUBLISH</code> lên chính <code>channel</code> <em>trước khi</em> có ai subscribe để nhận <code>receivers === 0</code> thật, rồi mới subscribe trên <code>mainRedis.duplicate()</code> sao cho <code>mainRedis.get(cacheKey)</code> vẫn chạy và <code>PUBLISH</code> sau đó trả <code>1</code>; còn Check 3 kiểm cả bỏ <code>finally</code> ACK <em>lẫn</em> khoá chống trùng.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Cú pháp chính xác và kiểu trả về của ioredis</summary>
<ul>
  <li><strong>Pub/Sub chia mảnh (Nhiệm vụ 1):</strong> <code>await shardSub.ssubscribe('labflow:shard:room1')</code>, lắng nghe qua <code>shardSub.on('smessage', (ch, msg) =&gt; ...)</code>, đăng bài bằng <code>await mainClient.spublish(...)</code>, soi kênh bằng <code>await mainClient.call('PUBSUB', 'SHARDCHANNELS', 'labflow:*')</code>.</li>
  <li><strong>Kiểu trả về XREAD / XREADGROUP (Nhiệm vụ 2–3):</strong> Trả <code>null</code> khi hết giờ chờ, hoặc mảng <code>[[streamName, [[id, [k1, v1, k2, v2]], ...]]]</code>. Chú ý khi gọi <code>XREADGROUP</code> với mã <code>'0'</code> thì không cần <code>BLOCK</code> — Redis trả ngay các mục PEL hiện tại của consumer đó.</li>
  <li><strong>Kiểu trả về XAUTOCLAIM &amp; XPENDING (Nhiệm vụ 4):</strong> <code>const [nextCursor, entries, deletedIds = []] = await redis.xautoclaim(STREAM, GROUP, consumer, minIdleMs, cursor, 'COUNT', 20)</code>. Còn <code>const rows = await redis.xpending(STREAM, GROUP, id, id, 1)</code> trả về <code>[[id, owner, idleMs, deliveries]]</code>, trong đó <code>rows[0][3]</code> là số lần đã giao.</li>
  <li><strong>Phép tính dung lượng bằng Lua (Nhiệm vụ 5):</strong> <code>await redis.eval("return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])", 1, streamKey)</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung mã gần lời giải cho các đoạn khó nhất</summary>
<pre><code class="language-javascript">// Nhiệm vụ 3 — Handler lặp-lại-vô-hại + chỉ XACK sau thành công (không đặt trong finally)
// Lưu ý thực tế: đặt khoá SET NX riêng trên Redis trước tác dụng phụ chỉ chặn trừ trùng khi
// crash xảy ra SAU tác dụng phụ (ngay trước XACK). Muốn nguyên tử thật sự, phải đặt ràng buộc
// UNIQUE và lệnh ghi trạng thái trong CÙNG giao dịch DB (hoặc dùng idempotency key của API ngoài).
const claimed = await ackClient.set(&#96;labflow:done:&#36;{id}&#96;, '1', 'EX', 86400, 'NX');
if (claimed !== null) {
  ledger.credits -= Number(job.fee);
}
await ackClient.xack(STREAM, group, id);

// Nhiệm vụ 4 — Chuyển thư chết nguyên tử trong MULTI (không có khe hở giữa chép và XACK)
await redis
  .multi()
  .xadd(DLQ_STREAM, 'MAXLEN', '~', 1000, '*', ...flatFields, '_origId', id, '_deliveries', String(deliveries))
  .xack(STREAM, GROUP, id)
  .exec();

// Nhiệm vụ 6 — Cổng kiểm độ bền cấu hình Redis cho hàng đợi
function isQueueRedisSafeFixed({ appendonly, maxmemoryPolicy }) {
  return appendonly === 'yes' &amp;&amp; maxmemoryPolicy === 'noeviction';
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Tách kết nối Pub/Sub, soi PUBSUB, vô hiệu cache L1 và SPUBLISH (8.1)</td><td>1.5</td><td><code>01-pubsub-buggy.mjs</code> tái hiện đủ 3 lỗi; <code>01-pubsub-fixed.mjs</code> đọc được <code>open</code> trên <code>mainClient</code>, xoá sạch cả 2 cache L1 và nhận <code>smessage</code> từ <code>SPUBLISH</code>.</td></tr>
    <tr><td>Nhiệm vụ 2 — Stream có trần, XREAD BLOCK, phát lại và XTRIM so với XDEL (8.2)</td><td>1.5</td><td><code>02-stream-buggy.mjs</code> ra <code>delta=0 bytes</code> với <code>XDEL</code> rải rác; <code>02-stream-fixed.mjs</code> phát lại đủ 2 mục sau <code>id2</code>, giải phóng RAM thật bằng <code>XTRIM LIMIT</code> và cắt <code>MINID</code>.</td></tr>
    <tr><td>Nhiệm vụ 3 — Nhiều nhóm tiêu thụ, vét <code>0</code> lúc khởi động, bỏ <code>finally</code> ACK và lặp-lại-vô-hại (8.3)</td><td>2</td><td><code>03-group-fixed.mjs</code> ra <code>Overlap: 0</code> trong <code>fulfillment</code>, đủ 6 đơn ở <code>audit</code>, <code>dedupSkipped=1</code> giữ <code>credits=25</code>, và <code>XINFO GROUPS</code> hiện đúng <code>lag</code>/<code>pending</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — Nhịp tim JUSTID, vòng quét XAUTOCLAIM, DLQ nguyên tử và phát lại DLQ (8.4)</td><td>2</td><td><code>04-xclaim-fixed.mjs</code> đạt <code>Mid-run sweep claimed=0</code>, <code>orphanCleaned=1</code>, <code>deadLettered=1</code> với <code>_deliveries=4</code>, dọn <code>DELCONSUMER</code> và chốt <code>pending=0, lag=0, DLQ XLEN=0</code>.</td></tr>
    <tr><td>Nhiệm vụ 5 — So sánh mất tin, benchmark 4 chế độ, phép tính RAM bằng Lua và kiểm độ bền (8.5)</td><td>1.5</td><td><code>05-choose-bench-buggy.mjs</code> chứng minh <code>Stream LOST=0</code>; <code>05-choose-bench-fixed.mjs</code> chứng minh pipeline nhanh hơn, tính đúng byte/mục, phân loại 6/6 tình huống và kiểm toán độ bền.</td></tr>
    <tr><td>Nhiệm vụ 6 — Kiểm toán PR sự cố 2 giờ sáng (sửa đủ 4 lỗi ẩn Chương 8)</td><td>1.5</td><td><code>06-incident-pr-audit.mjs</code> chuyển từ <code>AUDIT RESULT: 0/4 passed</code> sang <code>AUDIT RESULT: 4/4 passed</code> mà không sửa các dòng kiểm thử.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 script sự cố và 6 script lời giải chạy sạch trên Redis 7.4+ cục bộ với mã thoát <code>0</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là toàn bộ sáu tệp lời giải đầy đủ kèm output chạy thật nguyên văn trên Redis 8.2.2 + Node v26.8.1 + <code>ioredis</code> 5.11.1, cùng giải thích vì sao chọn từng quyết định thiết kế.</p>

<h4>Lời giải 1 — <code>01-pubsub-fixed.mjs</code></h4>
<p><strong>Vì sao:</strong> Gọi <code>mainClient.duplicate()</code> tách mỗi bên đăng ký ra một socket TCP riêng để chế độ đăng ký RESP2 không bao giờ làm gián đoạn các lệnh <code>GET</code>/<code>SET</code>/<code>PUBLISH</code> trên kết nối chính. Vô hiệu hoá cache cục bộ L1 là tình huống chuẩn mực cho Pub/Sub vì mỗi mục cache đã có TTL 60 giây đỡ lưng — kể cả một máy Express khởi động lại và bỏ lỡ một tin vô hiệu hoá thì nó vẫn tự hồi phục khi hết TTL. Dùng <code>SSUBSCRIBE</code>/<code>SPUBLISH</code> băm tên kênh về đúng một ô nên lưu lượng mở rộng tuyến tính nếu sau này LabFlow chuyển lên Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Bài 11.4</a>).</p>
<pre><code class="language-javascript">// Task 1 Solution: 01-pubsub-fixed.mjs
// Kiến trúc Pub/Sub chuẩn cho LabFlow: tách kết nối bằng duplicate(), soi kênh, vô hiệu cache L1 và SPUBLISH (Bài 8.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const mainClient = new Redis({ host: '127.0.0.1', port: PORT });
  const app1Sub = mainClient.duplicate();
  const app2Sub = mainClient.duplicate();
  const shardSub = mainClient.duplicate();

  try {
    await mainClient.flushdb();
    await mainClient.set('labflow:room:A101', 'open', 'EX', 60);

    // Bộ đệm cục bộ L1 trên 2 máy ứng dụng Express (TTL 60s đỡ lưng nếu lỡ 1 tin vô hiệu hoá)
    const app1Cache = new Map([['room:A101', 'open']]);
    const app2Cache = new Map([['room:A101', 'open']]);
    const patternEvents = [];
    const shardEvents = [];

    app1Sub.on('message', (channel, message) =&gt; {
      if (channel === 'labflow:cache:invalidate') app1Cache.delete(message);
    });
    app1Sub.on('pmessage', (pattern, channel, message) =&gt; {
      patternEvents.push(&#96;&#36;{pattern}|&#36;{channel}=&#36;{message}&#96;);
    });
    app2Sub.on('message', (channel, message) =&gt; {
      if (channel === 'labflow:cache:invalidate') app2Cache.delete(message);
    });
    shardSub.on('smessage', (channel, message) =&gt; {
      shardEvents.push(&#96;&#36;{channel}=&#36;{message}&#96;);
    });

    await app1Sub.subscribe('labflow:cache:invalidate');
    await app1Sub.psubscribe('labflow:room:*');
    await app2Sub.subscribe('labflow:cache:invalidate');
    await shardSub.ssubscribe('labflow:shard:room1');

    // 1. Kết nối chính vẫn chạy GET/SET bình thường nhờ tách kết nối
    const roomVal = await mainClient.get('labflow:room:A101');
    console.log('=== 1. Main connection stays healthy ===');
    console.log('GET labflow:room:A101 on mainClient:', roomVal);

    // 2. Soi trạng thái kênh trước khi phát
    const channels = await mainClient.call('PUBSUB', 'CHANNELS', 'labflow:*');
    const numsub = await mainClient.call('PUBSUB', 'NUMSUB', 'labflow:cache:invalidate', 'labflow:empty');
    const numpat = await mainClient.call('PUBSUB', 'NUMPAT');
    console.log('&#92;n=== 2. PUBSUB inspection ===');
    console.log('PUBSUB CHANNELS:', JSON.stringify(channels));
    console.log('PUBSUB NUMSUB:', JSON.stringify(numsub));
    console.log('PUBSUB NUMPAT:', numpat);

    // 3. Dùng Pub/Sub đúng chỗ: vô hiệu hoá cache L1 &amp; thông báo phòng theo mẫu
    const invCount = await mainClient.publish('labflow:cache:invalidate', 'room:A101');
    const patCount = await mainClient.publish('labflow:room:A101', 'maintenance');
    const emptyCount = await mainClient.publish('labflow:empty', 'ping');
    await sleep(60);
    console.log('&#92;n=== 3. Cache invalidation &amp; pattern fan-out ===');
    console.log('PUBLISH receivers -&gt; invalidate=%d, pattern=%d, empty=%d', invCount, patCount, emptyCount);
    console.log('L1 cache has room:A101 -&gt; app1=%s, app2=%s', app1Cache.has('room:A101'), app2Cache.has('room:A101'));
    console.log('Pattern events:', JSON.stringify(patternEvents));

    // 4. Sharded Pub/Sub (Redis 7.0+): băm kênh về đúng slot trong Cluster
    const shardChannels = await mainClient.call('PUBSUB', 'SHARDCHANNELS', 'labflow:*');
    const shardNumSub = await mainClient.call('PUBSUB', 'SHARDNUMSUB', 'labflow:shard:room1');
    const spubCount = await mainClient.spublish('labflow:shard:room1', 'sensor:temp=26.4');
    await sleep(60);
    console.log('&#92;n=== 4. Sharded Pub/Sub (Redis 7.0+) ===');
    console.log('PUBSUB SHARDCHANNELS:', JSON.stringify(shardChannels));
    console.log('PUBSUB SHARDNUMSUB:', JSON.stringify(shardNumSub));
    console.log('SPUBLISH receivers:', spubCount);
    console.log('Shard events:', JSON.stringify(shardEvents));
  } finally {
    app1Sub.disconnect();
    app2Sub.disconnect();
    shardSub.disconnect();
    await mainClient.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Main connection stays healthy ===
GET labflow:room:A101 on mainClient: open

=== 2. PUBSUB inspection ===
PUBSUB CHANNELS: ["labflow:cache:invalidate"]
PUBSUB NUMSUB: ["labflow:cache:invalidate",2,"labflow:empty",0]
PUBSUB NUMPAT: 1

=== 3. Cache invalidation &amp; pattern fan-out ===
PUBLISH receivers -&gt; invalidate=2, pattern=1, empty=0
L1 cache has room:A101 -&gt; app1=false, app2=false
Pattern events: ["labflow:room:*|labflow:room:A101=maintenance"]

=== 4. Sharded Pub/Sub (Redis 7.0+) ===
PUBSUB SHARDCHANNELS: ["labflow:shard:room1"]
PUBSUB SHARDNUMSUB: ["labflow:shard:room1",1]
SPUBLISH receivers: 1
Shard events: ["labflow:shard:room1=sensor:temp=26.4"]</div>

<h4>Lời giải 2 — <code>02-stream-fixed.mjs</code></h4>
<p><strong>Vì sao:</strong> Gắn <code>MAXLEN ~ 1000</code> ngay trên mỗi lệnh <code>XADD</code> giữ bộ nhớ nằm trong trần liên tục với chi phí O(1) khấu hao thay vì chờ một cron chạy mỗi đêm. Tách <code>reader</code> bằng <code>duplicate()</code> giúp <code>XREAD BLOCK</code> không chặn đầu hàng các lượt ghi trên <code>writer</code>. Khi cần thu gọn một stream đã phình tới 25.000 mục, lặp <code>XTRIM ... MAXLEN ~ 5000 LIMIT 5000</code> tránh làm khựng luồng đơn của Redis trong một lần gọi mà vẫn gỡ trọn các nút vĩ mô của cây radix (từ 439 xuống 88 nút, giải phóng 908.044 byte / ~908 KB ở lần chạy ngay dưới — trái ngược hẳn <code>XDEL</code> rải rác trả đúng 0 byte).</p>
<pre><code class="language-javascript">// Task 2 Solution: 02-stream-fixed.mjs
// Cuốn nhật ký sự kiện LabFlow bằng Stream: ghi có trần MAXLEN ~, đọc chặn, phát lại, và cắt thật bằng XTRIM (Bài 8.2)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseXInfo(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function main() {
  const writer = new Redis({ host: '127.0.0.1', port: PORT });
  const reader = writer.duplicate();
  try {
    await writer.flushdb();

    // 1. Ghi thêm kèm MAXLEN ~ ngay trên nhánh XADD và đọc lát bằng XRANGE/XREVRANGE
    console.log('=== 1. Append with MAXLEN ~ &amp; range queries ===');
    const id1 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'A101', 'action', 'booked', 'student', 'sv01');
    const id2 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'B202', 'action', 'booked', 'student', 'sv02');
    const id3 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'A101', 'action', 'checked-in', 'student', 'sv01');

    const type = await writer.type('labflow:events');
    const enc = await writer.object('ENCODING', 'labflow:events');
    const len = await writer.xlen('labflow:events');
    const firstTwo = await writer.xrange('labflow:events', '-', '+', 'COUNT', 2);
    const latestOne = await writer.xrevrange('labflow:events', '+', '-', 'COUNT', 1);
    console.log('TYPE=%s, ENCODING=%s, XLEN=%d', type, enc, len);
    console.log('XRANGE first 2 actions:', firstTwo.map(([, f]) =&gt; fieldsToObj(f).action));
    console.log('XREVRANGE latest:', fieldsToObj(latestOne[0][1]));

    // 2. XREAD BLOCK trên kết nối riêng + phát lại sau khi ngoại tuyến + truy vấn theo mốc ms
    console.log('&#92;n=== 2. XREAD BLOCK (live) &amp; replay from saved ID ===');
    const livePromise = reader.xread('BLOCK', 1500, 'STREAMS', 'labflow:events', '$');
    await sleep(50);
    const id4 = await writer.xadd('labflow:events', 'MAXLEN', '~', 1000, '*', 'room', 'C303', 'action', 'booked', 'student', 'sv03');
    const liveRes = await livePromise;
    const liveEntry = liveRes[0][1][0];
    console.log('XREAD BLOCK received matches id4:', liveEntry[0] === id4, fieldsToObj(liveEntry[1]));

    // Dịch vụ khởi động lại với mốc đã lưu là id2 -&gt; phát lại tất cả mục sau hẳn id2 (phải nhận id3 &amp; id4)
    const replayRes = await writer.xread('COUNT', 10, 'STREAMS', 'labflow:events', id2);
    const replayed = replayRes[0][1].map(([id, f]) =&gt; ({ match: id === id3 ? 'id3' : id === id4 ? 'id4' : 'other', ...fieldsToObj(f) }));
    console.log('Replay strictly after id2 -&gt; count=%d, items=%s', replayed.length, JSON.stringify(replayed));

    // Truy vấn theo thời gian miễn phí bằng nửa trái (ms) của mã mục
    const firstMs = id1.split('-')[0];
    const sinceFirstMs = await writer.xrange('labflow:events', firstMs, '+');
    console.log('Time-range query XRANGE &lt;firstMs&gt; + -&gt; count=%d', sinceFirstMs.length);

    // 3. Chứng minh XTRIM MAXLEN ~ LIMIT thật sự giải phóng nút radix và trả lại RAM
    console.log('&#92;n=== 3. Bounded trimming: XTRIM MAXLEN ~ LIMIT &amp; MINID ===');
    const TOTAL = 25_000;
    for (let start = 0; start &lt; TOTAL; start += 1000) {
      const pipe = writer.pipeline();
      for (let i = start; i &lt; start + 1000; i++) {
        pipe.xadd('labflow:events:big', '*', 'seq', String(i), 'room', &#96;R&#36;{i % 20}&#96;, 'payload', &#96;check-in:&#36;{i}&#96;);
      }
      await pipe.exec();
    }
    const memBefore = await writer.call('MEMORY', 'USAGE', 'labflow:events:big', 'SAMPLES', '0');
    const nodesBefore = parseXInfo(await writer.xinfo('STREAM', 'labflow:events:big'))['radix-tree-nodes'];

    let rounds = 0;
    let totalTrimmed = 0;
    while (true) {
      const removed = await writer.xtrim('labflow:events:big', 'MAXLEN', '~', 5000, 'LIMIT', 5000);
      rounds++;
      totalTrimmed += removed;
      if (removed === 0) break;
    }
    const lenAfter = await writer.xlen('labflow:events:big');
    const memAfter = await writer.call('MEMORY', 'USAGE', 'labflow:events:big', 'SAMPLES', '0');
    const nodesAfter = parseXInfo(await writer.xinfo('STREAM', 'labflow:events:big'))['radix-tree-nodes'];
    console.log('XTRIM MAXLEN ~ 5000 LIMIT 5000 -&gt; rounds=%d, trimmed=%d, XLEN_after=%d', rounds, totalTrimmed, lenAfter);
    console.log('Radix nodes: %d -&gt; %d | MEMORY_USAGE: %d -&gt; %d bytes (freed %d bytes)',
      nodesBefore, nodesAfter, memBefore, memAfter, memBefore - memAfter);

    // Cắt theo tuổi/mốc mã bằng MINID (Redis 6.2+): giữ từ id3 trở đi
    const minidRemoved = await writer.xtrim('labflow:events', 'MINID', id3);
    console.log('XTRIM MINID id3 -&gt; removed=%d, remaining XLEN=%d', minidRemoved, await writer.xlen('labflow:events'));
  } finally {
    await reader.quit();
    await writer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Append with MAXLEN ~ &amp; range queries ===
TYPE=stream, ENCODING=stream, XLEN=3
XRANGE first 2 actions: [ 'booked', 'booked' ]
XREVRANGE latest: { room: 'A101', action: 'checked-in', student: 'sv01' }

=== 2. XREAD BLOCK (live) &amp; replay from saved ID ===
XREAD BLOCK received matches id4: true { room: 'C303', action: 'booked', student: 'sv03' }
Replay strictly after id2 -&gt; count=2, items=[{"match":"id3","room":"A101","action":"checked-in","student":"sv01"},{"match":"id4","room":"C303","action":"booked","student":"sv03"}]
Time-range query XRANGE &lt;firstMs&gt; + -&gt; count=4

=== 3. Bounded trimming: XTRIM MAXLEN ~ LIMIT &amp; MINID ===
XTRIM MAXLEN ~ 5000 LIMIT 5000 -&gt; rounds=5, trimmed=20000, XLEN_after=5000
Radix nodes: 439 -&gt; 88 | MEMORY_USAGE: 1135276 -&gt; 227232 bytes (freed 908044 bytes)
XTRIM MINID id3 -&gt; removed=2, remaining XLEN=2</div>

<h4>Lời giải 3 — <code>03-group-fixed.mjs</code></h4>
<p><strong>Vì sao:</strong> Hai nhóm độc lập (<code>fulfillment</code> và <code>audit</code>) đọc cùng một stream mà không giẫm chân nhau — bên trong <code>fulfillment</code>, hai worker chia việc với <code>Overlap: 0</code>, trong khi <code>audit</code> giữ vị trí đọc riêng (đó là lý do <code>XINFO GROUPS</code> hiện <code>audit lag=2</code> khi có thêm 2 đơn mới). Vét <code>'0'</code> ngay lúc khởi động giúp worker lấy lại ngay việc đang dở sau cú sập. Kiểm khoá <code>SET labflow:done:&lt;entryId&gt; 1 EX 86400 NX</code> giúp tránh trừ tiền hai lần <strong>khi crash xảy ra sau tác dụng phụ</strong> (ngay trước lệnh <code>XACK</code>), đúng với kịch bản demo giả lập. Tuy nhiên cần nhìn thẳng khe hở còn lại (như Bài 8.3 đã cảnh báo): nếu tiến trình chết <em>giữa</em> lệnh <code>SET NX</code> và bước trừ tín dụng, lần giao lại sẽ thấy khoá đã tồn tại và bỏ qua bước trừ mãi mãi. Khoá chống trùng và tác dụng phụ chỉ thật sự nguyên tử khi cùng nằm trong <strong>một giao dịch cơ sở dữ liệu</strong> (vd <code>INSERT</code> kèm ràng buộc <code>UNIQUE(entry_id)</code> chung giao dịch với <code>UPDATE</code> số dư) hoặc dùng khoá chống trùng nguyên bản của API thanh toán bên ngoài.</p>
<pre><code class="language-javascript">// Task 3 Solution: 03-group-fixed.mjs
// Dàn worker nhóm tiêu thụ chuẩn: 2 nhóm độc lập, chia việc trong nhóm, vét '0' lúc khởi động, lặp-lại-vô-hại &amp; XINFO (Bài 8.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:bookings';

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function ensureGroup(redis, stream, group) {
  try {
    await redis.xgroup('CREATE', stream, group, '$', 'MKSTREAM');
    return 'CREATED';
  } catch (err) {
    if (String(err.message).includes('BUSYGROUP')) return 'EXISTS';
    throw err;
  }
}

async function processEntryIdempotent(redis, entryId, job, ledger, opts = {}) {
  if (job.fail === '1') {
    throw new Error(&#96;transient failure for &#36;{job.bookingId}&#96;);
  }
  // Khoá chống trùng dùng chính mã mục stream (ms-seq là duy nhất và có sẵn).
  // Lưu ý thực tế: SET NX tách rời chỉ chặn trừ trùng khi crash xảy ra SAU tác dụng phụ (ngay trước XACK);
  // muốn nguyên tử cả hai bước phải đặt ràng buộc UNIQUE và lệnh trừ tiền trong cùng một giao dịch DB.
  const claimed = await redis.set(&#96;labflow:done:&#36;{entryId}&#96;, '1', 'EX', 86400, 'NX');
  if (claimed === null) {
    ledger.dedupSkipped++;
    return { skipped: true };
  }
  ledger.credits -= Number(job.fee);
  ledger.appliedBookings.push(job.bookingId);
  if (opts.simulateCrashBeforeAck) {
    throw new Error('SIMULATED_CRASH_BEFORE_XACK');
  }
  return { skipped: false };
}

async function drainBatch(reader, ackClient, group, consumer, fromId, ledger, opts = {}) {
  const count = opts.count ?? 10;
  const blockMs = opts.blockMs ?? 100;
  const res =
    fromId === '&gt;'
      ? await reader.xreadgroup('GROUP', group, consumer, 'COUNT', count, 'BLOCK', blockMs, 'STREAMS', STREAM, fromId)
      : await reader.xreadgroup('GROUP', group, consumer, 'COUNT', count, 'STREAMS', STREAM, fromId);

  if (!res) return { processed: 0, failed: 0, bookings: [] };

  let processed = 0;
  let failed = 0;
  const bookings = [];
  for (const [, entries] of res) {
    for (const [id, rawFields] of entries) {
      const job = fieldsToObj(rawFields);
      try {
        await processEntryIdempotent(ackClient, id, job, ledger, opts);
        // CHỈ XACK sau khi handler thành công — tuyệt đối không đặt trong finally
        await ackClient.xack(STREAM, group, id);
        processed++;
        bookings.push(job.bookingId);
      } catch (err) {
        failed++;
      }
    }
  }
  return { processed, failed, bookings };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const r1 = redis.duplicate();
  const r2 = redis.duplicate();
  const rAudit = redis.duplicate();
  try {
    await redis.flushdb();

    // 1. Tạo nhóm an toàn (MKSTREAM + bỏ qua BUSYGROUP)
    console.log('=== 1. Idempotent group setup (2 independent groups) ===');
    const g1a = await ensureGroup(redis, STREAM, 'fulfillment');
    const g1b = await ensureGroup(redis, STREAM, 'fulfillment');
    const g2 = await ensureGroup(redis, STREAM, 'audit');
    console.log('ensureGroup -&gt; fulfillment(1st)=%s, fulfillment(2nd)=%s, audit=%s', g1a, g1b, g2);

    // 2. Chia việc bên trong nhóm 'fulfillment', toả đủ sang nhóm 'audit'
    console.log('&#92;n=== 2. Compete inside group, fan-out across groups ===');
    for (let i = 1; i &lt;= 6; i++) {
      await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', &#96;BK-&#36;{i}&#96;, 'fee', '10', 'fail', '0');
    }
    const ledger = { credits: 100, appliedBookings: [], dedupSkipped: 0 };
    const w1Res = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 100 });
    const w2Res = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, { count: 3, blockMs: 100 });
    // Kiểm BLOCK hết giờ trả null bình thường (processed=0)
    const emptyBlock = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 3, blockMs: 80 });

    const auditSeen = [];
    const auditRaw = await rAudit.xreadgroup('GROUP', 'audit', 'audit-1', 'COUNT', 10, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of auditRaw[0][1]) {
      auditSeen.push(fieldsToObj(rawFields).bookingId);
      await redis.xack(STREAM, 'audit', id);
    }
    const overlap = w1Res.bookings.filter((b) =&gt; w2Res.bookings.includes(b));
    console.log('fulfillment/worker-1:', JSON.stringify(w1Res.bookings));
    console.log('fulfillment/worker-2:', JSON.stringify(w2Res.bookings));
    console.log('Overlap inside fulfillment:', overlap.length, '| BLOCK timeout processed:', emptyBlock.processed);
    console.log('audit/audit-1 received all:', JSON.stringify(auditSeen));

    // 3. Handler thất bại ở lại PEL + chết giữa trừ tín dụng và XACK vẫn an toàn nhờ vét '0' &amp; khoá chống trùng
    console.log('&#92;n=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-7-FAIL', 'fee', '10', 'fail', '1');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'bookingId', 'BK-8-CRASH', 'fee', '15', 'fail', '0');

    // BK-7-FAIL ném lỗi -&gt; không ack -&gt; nằm trong PEL
    const failRun = await drainBatch(r1, redis, 'fulfillment', 'worker-1', '&gt;', ledger, { count: 1, blockMs: 100 });
    // BK-8-CRASH trừ tiền xong rồi "chết" ngay trước XACK -&gt; vẫn nằm trong PEL
    const crashRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '&gt;', ledger, {
      count: 1,
      blockMs: 100,
      simulateCrashBeforeAck: true,
    });
    const pendMid = await redis.xpending(STREAM, 'fulfillment');
    console.log('After fail &amp; crash -&gt; failRun.failed=%d, crashRun.failed=%d, PEL pending=%d, credits=%d',
      failRun.failed, crashRun.failed, pendMid[0], ledger.credits);

    // worker-2 khởi động lại: VÉT '0' TRƯỚC KHI ĐỌC '&gt;' -&gt; gặp lại BK-8-CRASH -&gt; khoá chống trùng bỏ qua trừ tiền, chỉ XACK!
    const recoveryRun = await drainBatch(r2, redis, 'fulfillment', 'worker-2', '0', ledger, { count: 10 });
    console.log('worker-2 startup drain("0") -&gt; processed=%d, dedupSkipped=%d, credits=%d (expected 25, NO double charge!)',
      recoveryRun.processed, ledger.dedupSkipped, ledger.credits);

    // 4. Giám sát sức khoẻ bằng XINFO GROUPS &amp; XINFO CONSUMERS
    console.log('&#92;n=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===');
    const groups = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    for (const g of groups) {
      console.log('GROUP %s -&gt; consumers=%d, pending=%d, entries-read=%d, lag=%d',
        String(g.name).padEnd(11), g.consumers, g.pending, g['entries-read'], g.lag);
    }
    const consumers = (await redis.xinfo('CONSUMERS', STREAM, 'fulfillment')).map(parseKvList);
    for (const c of consumers) {
      console.log('CONSUMER %s -&gt; pending=%d (idle&gt;=0ms)', String(c.name).padEnd(8), c.pending);
    }
  } finally {
    await r1.quit();
    await r2.quit();
    await rAudit.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Idempotent group setup (2 independent groups) ===
ensureGroup -&gt; fulfillment(1st)=CREATED, fulfillment(2nd)=EXISTS, audit=CREATED

=== 2. Compete inside group, fan-out across groups ===
fulfillment/worker-1: ["BK-1","BK-2","BK-3"]
fulfillment/worker-2: ["BK-4","BK-5","BK-6"]
Overlap inside fulfillment: 0 | BLOCK timeout processed: 0
audit/audit-1 received all: ["BK-1","BK-2","BK-3","BK-4","BK-5","BK-6"]

=== 3. Failure stays in PEL + crash-before-ACK safe via drain("0") &amp; idempotency ===
After fail &amp; crash -&gt; failRun.failed=1, crashRun.failed=1, PEL pending=2, credits=25
worker-2 startup drain("0") -&gt; processed=1, dedupSkipped=1, credits=25 (expected 25, NO double charge!)

=== 4. Observability: XINFO GROUPS &amp; XINFO CONSUMERS ===
GROUP audit       -&gt; consumers=1, pending=0, entries-read=6, lag=2
GROUP fulfillment -&gt; consumers=2, pending=1, entries-read=8, lag=0
CONSUMER worker-1 -&gt; pending=1 (idle&gt;=0ms)
CONSUMER worker-2 -&gt; pending=0 (idle&gt;=0ms)</div>

<h4>Lời giải 4 — <code>04-xclaim-fixed.mjs</code></h4>
<p><strong>Vì sao:</strong> Nhịp tim định kỳ <code>XCLAIM ... JUSTID</code> từ <code>worker-healthy</code> đặt lại đồng hồ nằm im trong PEL về 0 mà không làm tăng bộ đếm <code>deliveries</code>, nên tiến trình quét không cướp việc của worker đang làm thật (<code>Mid-run sweep claimed=0</code>). Với worker đã chết, <code>XAUTOCLAIM</code> vừa quét vừa đòi trong một vòng mạng, tự động dọn mục PEL mồ côi khi mục stream gốc đã bị xoá (mảng phần tử thứ ba ở Redis 7.0+, <code>orphanCleaned=1</code>), và dựa vào số lần giao từ <code>XPENDING</code> để phát hiện thông điệp độc. Ghi sang <code>labflow:jobs:dead</code> (cũng đặt trần <code>MAXLEN ~ 1000</code>) và <code>XACK</code> trong cùng một <code>MULTI</code> đảm bảo tin độc không bị mất ở khoảng giữa cũng không lặp lại vô tận.</p>
<pre><code class="language-javascript">// Task 4 Solution: 04-xclaim-fixed.mjs
// Tiến trình quét XAUTOCLAIM, nhịp tim XCLAIM JUSTID, DLQ nguyên tử bằng MULTI, dọn consumer bóng ma &amp; phát lại DLQ (Bài 8.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const STREAM = 'labflow:jobs';
const DLQ_STREAM = 'labflow:jobs:dead';
const GROUP = 'emailers';
const MAX_DELIVERIES = 3;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function fieldsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

function parseKvList(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

async function runLongJobWithHeartbeat(redis, entryId, consumer, workMs, heartbeatEveryMs) {
  let heartbeats = 0;
  const iv = setInterval(() =&gt; {
    // Nhịp tim: đặt lại idle về 0 mà KHÔNG tăng số lần giao
    redis.xclaim(STREAM, GROUP, consumer, 0, entryId, 'JUSTID').then(() =&gt; {
      heartbeats++;
    }).catch(() =&gt; {});
  }, heartbeatEveryMs);
  try {
    await sleep(workMs);
    await redis.xack(STREAM, GROUP, entryId);
  } finally {
    clearInterval(iv);
  }
  return heartbeats;
}

async function moveToDeadLetter(redis, entryId, job, deliveries, reason) {
  const flatFields = [];
  for (const [k, v] of Object.entries(job)) flatFields.push(k, String(v));
  flatFields.push(
    '_origId', entryId,
    '_deliveries', String(deliveries),
    '_failedAt', String(Date.now()),
    '_reason', reason,
  );
  // Chép sang DLQ trước + XACK sau trong CÙNG một MULTI để không mất ở khoảng giữa
  const replies = await redis
    .multi()
    .xadd(DLQ_STREAM, 'MAXLEN', '~', 1000, '*', ...flatFields)
    .xack(STREAM, GROUP, entryId)
    .exec();
  for (const [err] of replies) if (err) throw err;
}

async function sweepOnce(redis, sweeperConsumer, minIdleMs, handler) {
  let cursor = '0-0';
  const stats = { claimed: 0, acked: 0, retriedFailed: 0, deadLettered: 0, orphanCleaned: 0 };

  do {
    // Redis 7.0+ trả 3 phần tử: [nextCursor, entries, deletedIds]
    const [nextCursor, entries, deletedIds = []] = await redis.xautoclaim(
      STREAM, GROUP, sweeperConsumer, minIdleMs, cursor, 'COUNT', 20,
    );
    cursor = nextCursor;
    stats.orphanCleaned += deletedIds.length;

    for (const [id, rawFields] of entries) {
      stats.claimed++;
      const job = fieldsToObj(rawFields);
      const rows = await redis.xpending(STREAM, GROUP, id, id, 1);
      const deliveries = rows.length ? Number(rows[0][3]) : 1;

      if (deliveries &gt; MAX_DELIVERIES) {
        await moveToDeadLetter(redis, id, job, deliveries, 'exceeded_max_deliveries');
        stats.deadLettered++;
        continue;
      }
      try {
        await handler(job);
        await redis.xack(STREAM, GROUP, id);
        stats.acked++;
      } catch {
        stats.retriedFailed++;
      }
    }
  } while (cursor !== '0-0');

  return stats;
}

async function replayDeadLetter(redis) {
  const items = await redis.xrange(DLQ_STREAM, '-', '+');
  let replayed = 0;
  for (const [dlqId, rawFields] of items) {
    const data = fieldsToObj(rawFields);
    // Giả lập đã sửa dữ liệu/lỗi ứng dụng: poison='0' và đẩy lại vào stream chính
    await redis
      .multi()
      .xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', data.orderId, 'poison', '0', 'replayedFrom', data._origId)
      .xdel(DLQ_STREAM, dlqId)
      .exec();
    replayed++;
  }
  return replayed;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.xgroup('CREATE', STREAM, GROUP, '$', 'MKSTREAM');

    // 1. Việc dài dùng nhịp tim XCLAIM ... JUSTID -&gt; sweeper KHÔNG cướp việc đang sống!
    console.log('=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===');
    const longId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-LONG', 'poison', '0');
    await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 1, 'STREAMS', STREAM, '&gt;');

    const longPromise = runLongJobWithHeartbeat(redis, longId, 'worker-healthy', 260, 50);
    await sleep(160);
    // Sweeper quét với minIdle=120ms giữa chừng — nhờ nhịp tim mỗi 50ms, idle luôn &lt; 120ms!
    const midSweep = await sweepOnce(redis, 'worker-sweeper', 120, async () =&gt; {});
    const hbCount = await longPromise;
    console.log('Mid-run sweep claimed=%d (must be 0!) | heartbeats sent&gt;=2: %s', midSweep.claimed, hbCount &gt;= 2);

    // 2. Worker chết bỏ lại 3 tình huống: việc cứu được, thông điệp độc (poison), và mục PEL mồ côi
    console.log('&#92;n=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-GOOD', 'poison', '0');
    await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-POISON', 'poison', '1');
    const orphanId = await redis.xadd(STREAM, 'MAXLEN', '~', 1000, '*', 'orderId', 'ORD-ORPHAN', 'poison', '0');

    // worker-dead nhận cả 3 rồi chết
    await redis.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    // Xoá mục thứ 3 khỏi stream để tạo mục PEL mồ côi (mô phỏng mục bị cắt/xoá trước khi ack)
    await redis.xdel(STREAM, orphanId);

    const jobHandler = async (job) =&gt; {
      if (job.poison === '1') throw new Error('Malformed JSON payload');
    };

    // Chạy 3 lượt quét (deliveries: 1 -&gt; 2 -&gt; 3 -&gt; 4 &gt; MAX_DELIVERIES=3 =&gt; đẩy vào DLQ!)
    for (let round = 1; round &lt;= 3; round++) {
      await sleep(70);
      const st = await sweepOnce(redis, 'worker-sweeper', 50, jobHandler);
      console.log('Sweep round %d -&gt; claimed=%d, acked=%d, retriedFailed=%d, deadLettered=%d, orphanCleaned=%d',
        round, st.claimed, st.acked, st.retriedFailed, st.deadLettered, st.orphanCleaned);
    }

    // 3. Kiểm tra DLQ, dọn consumer bóng ma bằng XGROUP DELCONSUMER, và phát lại DLQ sau khi sửa lỗi
    console.log('&#92;n=== 3. Ghost consumer cleanup &amp; DLQ replay ===');
    const dlqLenBefore = await redis.xlen(DLQ_STREAM);
    const dlqEntry = fieldsToObj((await redis.xrange(DLQ_STREAM, '-', '+', 'COUNT', 1))[0][1]);
    console.log('DLQ len=%d | entry orderId=%s, _deliveries=%s, hasOrigId=%s, _reason=%s',
      dlqLenBefore, dlqEntry.orderId, dlqEntry._deliveries, Boolean(dlqEntry._origId), dlqEntry._reason);

    const removedPending = await redis.xgroup('DELCONSUMER', STREAM, GROUP, 'worker-dead');
    const replayed = await replayDeadLetter(redis);
    // Worker khoẻ xử lý nốt mục vừa phát lại từ DLQ
    const replayedBatch = await redis.xreadgroup('GROUP', GROUP, 'worker-healthy', 'COUNT', 5, 'STREAMS', STREAM, '&gt;');
    for (const [id, rawFields] of replayedBatch[0][1]) {
      await jobHandler(fieldsToObj(rawFields));
      await redis.xack(STREAM, GROUP, id);
    }
    console.log('DELCONSUMER worker-dead (removed pending)=%d | DLQ replayed=%d | DLQ len after=%d',
      removedPending, replayed, await redis.xlen(DLQ_STREAM));

    // 4. Các con số khoẻ mạnh cuối cùng
    console.log('&#92;n=== 4. Healthy final metrics ===');
    const [g] = (await redis.xinfo('GROUPS', STREAM)).map(parseKvList);
    const pendFinal = await redis.xpending(STREAM, GROUP);
    console.log('XINFO GROUPS -&gt; consumers=%d, pending=%d, lag=%d | XPENDING=%d | DLQ XLEN=%d',
      g.consumers, g.pending, g.lag, pendFinal[0], await redis.xlen(DLQ_STREAM));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Long job protected by XCLAIM ... JUSTID heartbeat ===
Mid-run sweep claimed=0 (must be 0!) | heartbeats sent&gt;=2: true

=== 2. XAUTOCLAIM sweeper: recover good job, DLQ poison job, clean orphan PEL ===
Sweep round 1 -&gt; claimed=2, acked=1, retriedFailed=1, deadLettered=0, orphanCleaned=1
Sweep round 2 -&gt; claimed=1, acked=0, retriedFailed=1, deadLettered=0, orphanCleaned=0
Sweep round 3 -&gt; claimed=1, acked=0, retriedFailed=0, deadLettered=1, orphanCleaned=0

=== 3. Ghost consumer cleanup &amp; DLQ replay ===
DLQ len=1 | entry orderId=ORD-POISON, _deliveries=4, hasOrigId=true, _reason=exceeded_max_deliveries
DELCONSUMER worker-dead (removed pending)=0 | DLQ replayed=1 | DLQ len after=0

=== 4. Healthy final metrics ===
XINFO GROUPS -&gt; consumers=2, pending=0, lag=0 | XPENDING=0 | DLQ XLEN=0</div>

<h4>Lời giải 5 — <code>05-choose-bench-fixed.mjs</code></h4>
<p><strong>Vì sao:</strong> Gom lô <code>XADD</code> qua <code>pipeline()</code> (200 lệnh mỗi vòng mạng) triệt tiêu độ trễ vòng đi-về, đẩy tốc độ ghi tăng hơn 10 lần ngay trên máy cục bộ (và còn chênh lệch mạnh hơn nữa qua mạng thật). Đo thẳng <code>MEMORY USAGE / XLEN</code> bằng Lua biến cuộc tranh luận chọn kiến trúc thành phép nhân rõ ràng (<code>0.41 GB</code> cho 1 giờ gọn nhẹ trong Redis, còn lưu nhiều ngày nhiều gigabyte thuộc về Kafka hoặc giữ ngắn trên Redis rồi lưu trữ lạnh sang Cloudflare R2). Cuối cùng, kiểm <code>appendonly</code> và <code>maxmemory-policy</code> trước khi chạy thật giúp chặn thảm hoạ mất cả hàng đợi trên máy Redis cấu hình làm cache.</p>
<pre><code class="language-javascript">// Task 5 Solution: 05-choose-bench-fixed.mjs
// Benchmark 4 cơ chế, tính dung lượng RAM bằng Lua, bộ phân loại 3 câu hỏi quyết định và kiểm toán độ bền (Bài 8.5)
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function benchmarkFourModes(redis, count = 4000) {
  // 1. Pub/Sub sequential
  const tPub = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.publish('labflow:bench:ps', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const pubMs = performance.now() - tPub;

  // 2. List LPUSH sequential
  const tList = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.lpush('labflow:bench:list', &#96;{"id":&#36;{i},"room":"A101"}&#96;);
  }
  const listMs = performance.now() - tList;
  const listMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:list', 'SAMPLES', '0');

  // 3. Stream XADD sequential
  const tStr = performance.now();
  for (let i = 0; i &lt; count; i++) {
    await redis.xadd('labflow:bench:stream1', '*', 'id', String(i), 'room', 'A101');
  }
  const strMs = performance.now() - tStr;
  const strMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream1', 'SAMPLES', '0');

  // 4. Stream XADD pipelined (lô 200 lệnh/vòng mạng -&gt; loại nút cổ chai RTT)
  const tPipe = performance.now();
  for (let start = 0; start &lt; count; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; count; i++) {
      pipe.xadd('labflow:bench:stream2', '*', 'id', String(i), 'room', 'A101');
    }
    await pipe.exec();
  }
  const pipeMs = performance.now() - tPipe;
  const pipeMem = await redis.call('MEMORY', 'USAGE', 'labflow:bench:stream2', 'SAMPLES', '0');

  return { count, pubMs, listMs, listMem, strMs, strMem, pipeMs, pipeMem };
}

async function measureBytesPerEntry(redis, streamKey, eventsPerSec = 5000) {
  const memBytes = Number(await redis.call('MEMORY', 'USAGE', streamKey, 'SAMPLES', '0'));
  const len = Number(await redis.xlen(streamKey));
  // Lua y hệt Bài 8.5 (Redis cắt phần thập phân số nguyên ở Lua return)
  const bytesPerEntryInt = Number(
    await redis.eval("return redis.call('MEMORY','USAGE',KEYS[1],'SAMPLES','0') / redis.call('XLEN',KEYS[1])", 1, streamKey),
  );
  const oneHourGB = (eventsPerSec * 3600 * bytesPerEntryInt) / 1e9;
  const oneDayGB = (eventsPerSec * 86400 * bytesPerEntryInt) / 1e9;
  return { memBytes, len, bytesPerEntry: bytesPerEntryInt, oneHourGB, oneDayGB };
}

function chooseMessagingTransport(req) {
  // Thứ tự ưu tiên của lab (mở rộng từ 3 câu hỏi Bài 8.5):
  // 1) Mất 1 tin thì bên nhận có tự hồi phục được không? -&gt; Pub/Sub
  if (req.receiverSelfRecovers) return 'PUBSUB';
  // 2) Định tuyến phức tạp theo exchange/header/binding -&gt; RabbitMQ
  if (req.needComplexRouting) return 'RABBITMQ';
  // 3) Thời gian lưu vượt lượng RAM sẵn lòng mua -&gt; Kafka (kiểm trước Stream để ca multi-consumer vượt RAM đi sang Kafka)
  if (req.retentionExceedsRam) return 'KAFKA';
  // 4) Cần tính năng hàng đợi việc đầy đủ (backoff, delay, priority, UI) -&gt; BullMQ thay vì tự viết
  if (req.needJobQueueFeatures) return 'BULLMQ';
  // 5) Có &gt;1 bên tiêu thụ độc lập hoặc cần phát lại/nhật ký sự kiện trong giới hạn RAM -&gt; Redis Stream
  if (req.multipleIndependentConsumers) return 'REDIS_STREAM';
  // 6) 1 bên tiêu thụ đơn giản, không cần phát lại -&gt; List (kèm LMOVE nếu cần độ tin cậy)
  return 'LIST';
}

function evaluateDurabilityConfig({ appendonly, appendfsync, maxmemoryPolicy }) {
  const issues = [];
  if (appendonly !== 'yes') {
    issues.push(&#96;appendonly=&#36;{appendonly} (only RDB snapshots or none; crash loses recent stream entries)&#96;);
  }
  if (maxmemoryPolicy !== 'noeviction') {
    issues.push(&#96;maxmemory-policy=&#36;{maxmemoryPolicy} (Redis may evict entire stream key when full)&#96;);
  }
  if (appendonly === 'yes' &amp;&amp; appendfsync !== 'everysec' &amp;&amp; appendfsync !== 'always') {
    issues.push(&#96;appendfsync=&#36;{appendfsync} (prefer everysec or always for queues)&#96;);
  }
  return { safe: issues.length === 0, issues };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Đo thực nghiệm 4 cơ chế trên cùng 4.000 thông điệp
    console.log('=== 1. Live benchmark (4,000 messages) ===');
    const b = await benchmarkFourModes(redis, 4000);
    const rate = (ms) =&gt; Math.round((b.count / ms) * 1000);
    console.log('pubsub  (PUBLISH)        %d msgs  %dms  %d/s  mem=0B', b.count, Math.round(b.pubMs), rate(b.pubMs));
    console.log('list    (LPUSH)          %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.listMs), rate(b.listMs), b.listMem);
    console.log('stream  (XADD)           %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.strMs), rate(b.strMs), b.strMem);
    console.log('stream  (pipelined XADD) %d msgs  %dms  %d/s  mem=%dB', b.count, Math.round(b.pipeMs), rate(b.pipeMs), b.pipeMem);
    console.log('Pipelined XADD faster than sequential XADD:', b.pipeMs &lt; b.strMs);

    // 2. Phép tính dung lượng RAM bằng Lua (MEMORY USAGE / XLEN)
    console.log('&#92;n=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===');
    const cap = await measureBytesPerEntry(redis, 'labflow:bench:stream2', 5000);
    console.log('XLEN=%d, MEMORY_USAGE=%dB -&gt; ~%d bytes/entry', cap.len, cap.memBytes, cap.bytesPerEntry);
    console.log('At 5,000 events/s -&gt; 1h=%s GB (Redis Streams OK), 24h=%s GB (Kafka or short-TTL + R2 archive)',
      cap.oneHourGB.toFixed(2), cap.oneDayGB.toFixed(2));

    // 3. Phân loại 6 yêu cầu thật của LabFlow &amp; cuongthai.com
    console.log('&#92;n=== 3. Transport decision matrix (6 real scenarios) ===');
    const scenarios = [
      { name: 'L1 cache invalidation (TTL fallback)', req: { receiverSelfRecovers: true } },
      { name: 'AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit)', req: { receiverSelfRecovers: false, needJobQueueFeatures: true } },
      { name: 'Booking event log (billing + analytics + audit replay)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: false } },
      { name: '30-day IoT telemetry archive (100 GB/month)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: true, retentionExceedsRam: true } },
      { name: 'Header-based routing to 3 of 11 partner queues', req: { receiverSelfRecovers: false, needComplexRouting: true } },
      { name: 'Simple single-worker thumbnail resize (ephemeral)', req: { receiverSelfRecovers: false, multipleIndependentConsumers: false, needJobQueueFeatures: false, retentionExceedsRam: false } },
    ];
    for (const s of scenarios) {
      console.log('%s -&gt; %s', s.name.padEnd(60), chooseMessagingTransport(s.req));
    }

    // 4. Kiểm toán độ bền cấu hình Redis (trước khi giao hàng đợi thật)
    console.log('&#92;n=== 4. Pre-flight durability audit ===');
    const [, aof] = await redis.config('GET', 'appendonly');
    const [, fsync] = await redis.config('GET', 'appendfsync');
    const [, policy] = await redis.config('GET', 'maxmemory-policy');
    const currentAudit = evaluateDurabilityConfig({ appendonly: aof, appendfsync: fsync, maxmemoryPolicy: policy });
    const cacheRedisAudit = evaluateDurabilityConfig({ appendonly: 'no', appendfsync: 'everysec', maxmemoryPolicy: 'allkeys-lru' });
    const prodQueueAudit = evaluateDurabilityConfig({ appendonly: 'yes', appendfsync: 'everysec', maxmemoryPolicy: 'noeviction' });
    console.log('Local ephemeral Redis -&gt; safe=%s, issues=%d', currentAudit.safe, currentAudit.issues.length);
    console.log('Shared cache Redis    -&gt; safe=%s, issues=%d', cacheRedisAudit.safe, cacheRedisAudit.issues.length);
    console.log('Dedicated queue Redis -&gt; safe=%s, issues=%d', prodQueueAudit.safe, prodQueueAudit.issues.length);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== 1. Live benchmark (4,000 messages) ===
pubsub  (PUBLISH)        4000 msgs  156ms  25600/s  mem=0B
list    (LPUSH)          4000 msgs  136ms  29306/s  mem=108040B
stream  (XADD)           4000 msgs  132ms  30401/s  mem=97608B
stream  (pipelined XADD) 4000 msgs  13ms  312489/s  mem=94792B
Pipelined XADD faster than sequential XADD: true

=== 2. Capacity math via Lua (MEMORY USAGE / XLEN) ===
XLEN=4000, MEMORY_USAGE=94792B -&gt; ~23 bytes/entry
At 5,000 events/s -&gt; 1h=0.41 GB (Redis Streams OK), 24h=9.94 GB (Kafka or short-TTL + R2 archive)

=== 3. Transport decision matrix (6 real scenarios) ===
L1 cache invalidation (TTL fallback)                         -&gt; PUBSUB
AI grading job (retry/backoff/delay &gt; 125s Cloudflare limit) -&gt; BULLMQ
Booking event log (billing + analytics + audit replay)       -&gt; REDIS_STREAM
30-day IoT telemetry archive (100 GB/month)                  -&gt; KAFKA
Header-based routing to 3 of 11 partner queues               -&gt; RABBITMQ
Simple single-worker thumbnail resize (ephemeral)            -&gt; LIST

=== 4. Pre-flight durability audit ===
Local ephemeral Redis -&gt; safe=false, issues=1
Shared cache Redis    -&gt; safe=false, issues=2
Dedicated queue Redis -&gt; safe=true, issues=0</div>

<h4>Lời giải 6 — <code>06-incident-pr-audit-fixed.mjs</code></h4>
<p><strong>Vì sao:</strong> Cả bốn bản sửa đi thẳng vào nguyên nhân gốc mà không đụng tới bất kỳ phép kiểm nào: gọi <code>PUBLISH</code> lên chính kênh <code>channel</code> <em>trước khi</em> có ai subscribe để nhận <code>receivers === 0</code> thật, tách kết nối đăng ký bằng <code>mainRedis.duplicate()</code> sao cho <code>mainRedis.get(cacheKey)</code> vẫn chạy bình thường khi đang subscribe (và <code>PUBLISH</code> lại trả <code>liveReceivers === 1</code>); đặt trần ngay trong <code>XADD MAXLEN ~</code>; bỏ <code>XACK</code> khỏi <code>finally</code> và gắn khoá chống trùng <code>SET NX EX</code> theo mã mục; cuối cùng thêm ngưỡng <code>MAX_DELIVERIES</code> kèm <code>MULTI</code> đẩy DLQ và cổng kiểm <code>appendonly === 'yes' &amp;&amp; maxmemoryPolicy === 'noeviction'</code>.</p>
<pre><code class="language-javascript">// Task 6 Solution: 06-incident-pr-audit-fixed.mjs
// Sửa sạch cả 4 lỗi âm thầm Chương 8 trong PR sự cố 2 giờ sáng -&gt; AUDIT RESULT: 4/4 passed
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// FIX 1 (Bài 8.1): PUBLISH lên chính &#96;channel&#96; trước khi có ai subscribe -&gt; nhận receivers thật = 0,
//                  rồi tách kết nối đăng ký bằng duplicate() để mainRedis vẫn chạy GET &amp; PUBLISH bình thường.
async function subscribeAndReadFixed(mainRedis, channel, cacheKey) {
  const receivers = await mainRedis.publish(channel, 'ping'); // 0 thật: chưa ai subscribe &#96;channel&#96;
  const sub = mainRedis.duplicate();
  try {
    await sub.subscribe(channel);
    const val = await mainRedis.get(cacheKey); // vẫn chạy được trên mainRedis sau khi sub đã subscribe!
    const liveReceivers = await mainRedis.publish(channel, 'live'); // 1 thật: sub đang nghe &#96;channel&#96;
    return { val, receivers, liveReceivers, warnedNoListeners: receivers === 0 };
  } finally {
    sub.disconnect();
  }
}

// FIX 2 (Bài 8.2): Gắn MAXLEN '~' ngay trong XADD (dùng pipeline cho nhanh)
async function appendBoundedFixed(redis, streamKey, maxLen, totalEvents) {
  for (let start = 0; start &lt; totalEvents; start += 200) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + 200 &amp;&amp; i &lt; totalEvents; i++) {
      pipe.xadd(streamKey, 'MAXLEN', '~', maxLen, '*', 'seq', String(i));
    }
    await pipe.exec();
  }
  return await redis.xlen(streamKey);
}

// FIX 3 (Bài 8.3): Chỉ XACK sau thành công (không trong finally) + khoá chống trùng SET NX EX theo entryId
async function processEntryFixed(redis, stream, group, id, job, ledger) {
  if (job.fail === '1') throw new Error('downstream error');
  const firstTime = await redis.set(&#96;pr8:done:&#36;{id}&#96;, '1', 'EX', 3600, 'NX');
  if (firstTime !== null) {
    ledger.charged += Number(job.amount);
  }
  if (job.crashBeforeAck === '1') throw new Error('crash before ack');
  await redis.xack(stream, group, id);
}

// FIX 4 (Bài 8.4 &amp; 8.5): Sweeper kiểm deliveries &gt; maxDeliveries -&gt; MULTI(XADD DLQ + XACK), và kiểm appendonly + noeviction
async function sweepPoisonFixed(redis, stream, dlqStream, group, minIdleMs, maxDeliveries) {
  let cursor = '0-0';
  let movedToDlq = 0;
  let claimed = 0;
  do {
    const [nextCursor, entries] = await redis.xautoclaim(stream, group, 'sweeper', minIdleMs, cursor, 'COUNT', 10);
    cursor = nextCursor;
    for (const [id, rawFields] of entries) {
      claimed++;
      const rows = await redis.xpending(stream, group, id, id, 1);
      const deliveries = rows.length ? Number(rows[0][3]) : 1;
      if (deliveries &gt; maxDeliveries) {
        await redis
          .multi()
          .xadd(dlqStream, 'MAXLEN', '~', 1000, '*', ...rawFields, '_origId', id, '_deliveries', String(deliveries))
          .xack(stream, group, id)
          .exec();
        movedToDlq++;
      }
    }
  } while (cursor !== '0-0');
  return { movedToDlq, claimed };
}

function isQueueRedisSafeFixed({ appendonly, maxmemoryPolicy }) {
  return appendonly === 'yes' &amp;&amp; maxmemoryPolicy === 'noeviction';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1 (8.1)
    await peer.set('pr8:room', 'A101');
    const r1 = await subscribeAndReadFixed(redis, 'pr8:ch', 'pr8:room');
    const c1Ok = r1.val === 'A101' &amp;&amp; r1.receivers === 0 &amp;&amp; r1.liveReceivers === 1 &amp;&amp; r1.warnedNoListeners === true;
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (8.1 duplicate() &amp; PUBLISH=0): val=&#36;{r1.val}, receivers=&#36;{r1.receivers}, liveReceivers=&#36;{r1.liveReceivers}, warnedNoListeners=&#36;{r1.warnedNoListeners}&#96;);
    if (c1Ok) passed++;

    // Check 2 (8.2)
    const len2 = await appendBoundedFixed(peer, 'pr8:events', 500, 2000);
    const c2Ok = len2 &gt;= 500 &amp;&amp; len2 &lt;= 1000;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=&#36;{len2} (expected ~500..1000, not 2000)&#96;);
    if (c2Ok) passed++;

    // Check 3 (8.3)
    await peer.xgroup('CREATE', 'pr8:orders', 'billing', '$', 'MKSTREAM');
    const failId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '1', 'crashBeforeAck', '0');
    const crashId = await peer.xadd('pr8:orders', '*', 'amount', '50', 'fail', '0', 'crashBeforeAck', '1');
    const batch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 2, 'STREAMS', 'pr8:orders', '&gt;');
    const ledger = { charged: 0 };
    for (const [id, raw] of batch[0][1]) {
      const job = {};
      for (let i = 0; i &lt; raw.length; i += 2) job[raw[i]] = raw[i + 1];
      try {
        await processEntryFixed(peer, 'pr8:orders', 'billing', id, job, ledger);
      } catch {}
    }
    const retryBatch = await peer.xreadgroup('GROUP', 'billing', 'w1', 'COUNT', 5, 'STREAMS', 'pr8:orders', '0');
    const retryIds = retryBatch ? retryBatch[0][1].map(([id]) =&gt; id) : [];
    if (retryIds.includes(crashId)) {
      await processEntryFixed(peer, 'pr8:orders', 'billing', crashId, { amount: '50', fail: '0', crashBeforeAck: '0' }, ledger);
    }
    const pendAfter3 = await peer.xpending('pr8:orders', 'billing');
    const failStillPending = retryIds.includes(failId) &amp;&amp; pendAfter3[0] === 1;
    const c3Ok = failStillPending &amp;&amp; ledger.charged === 50;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=&#36;{failStillPending}, charged=&#36;{ledger.charged} (expected 50)&#96;);
    if (c3Ok) passed++;

    // Check 4 (8.4 &amp; 8.5)
    await peer.xgroup('CREATE', 'pr8:dlqtest', 'g1', '$', 'MKSTREAM');
    const poisonId = await peer.xadd('pr8:dlqtest', '*', 'job', 'bad-json');
    await peer.xreadgroup('GROUP', 'g1', 'dead-w', 'COUNT', 1, 'STREAMS', 'pr8:dlqtest', '&gt;');
    await sleep(40);
    await peer.xclaim('pr8:dlqtest', 'g1', 'w2', 20, poisonId);
    await sleep(40);
    const sw = await sweepPoisonFixed(peer, 'pr8:dlqtest', 'pr8:dlqtest:dead', 'g1', 20, 2);
    const dlqLen = await peer.xlen('pr8:dlqtest:dead');
    const dlqPend = (await peer.xpending('pr8:dlqtest', 'g1'))[0];
    const cfgBlocksBad = isQueueRedisSafeFixed({ appendonly: 'no', maxmemoryPolicy: 'allkeys-lru' }) === false;
    const cfgAllowsGood = isQueueRedisSafeFixed({ appendonly: 'yes', maxmemoryPolicy: 'noeviction' }) === true;
    const c4Ok = sw.movedToDlq === 1 &amp;&amp; dlqLen === 1 &amp;&amp; dlqPend === 0 &amp;&amp; cfgBlocksBad &amp;&amp; cfgAllowsGood;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=&#36;{sw.movedToDlq}, dlqLen=&#36;{dlqLen}, pending=&#36;{dlqPend}, cfgGuard=&#36;{cfgBlocksBad &amp;&amp; cfgAllowsGood}&#96;);
    if (c4Ok) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">[PASS] Check 1 (8.1 duplicate() &amp; PUBLISH=0): val=A101, receivers=0, liveReceivers=1, warnedNoListeners=true
[PASS] Check 2 (8.2 XADD MAXLEN ~ bound): XLEN=500 (expected ~500..1000, not 2000)
[PASS] Check 3 (8.3 no-finally-ACK &amp; idempotent): failStillPending=true, charged=50 (expected 50)
[PASS] Check 4 (8.4 DLQ &amp; 8.5 durability gate): movedToDlq=1, dlqLen=1, pending=0, cfgGuard=true

AUDIT RESULT: 4/4 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Bên tiêu thụ lưu trữ lạnh (khuôn lai Redis + kho đối tượng từ Bài 8.5):</strong> Nạp ít nhất <strong>1.000 sự kiện</strong> vào <code>labflow:bookings</code> (không chỉ 100 — vì Redis gom mặc định tới <code>stream-node-max-entries=100</code> mục vào cùng một nút vĩ mô nên gọi <code>XTRIM MAXLEN ~ 10</code> trên 100 mục sẽ không cắt mục nào!). Thêm nhóm tiêu thụ độc lập thứ ba tên <code>archiver</code> đọc từng lô 50 sự kiện bằng <code>XREADGROUP</code>, ghi nối tiếp dạng JSON mỗi dòng (<code>.ndjson</code>) xuống tệp lưu trữ cục bộ (đóng vai Cloudflare R2), và chỉ gọi <code>XACK</code> sau khi <code>fs.promises.appendFile</code> thành công. Sau khi <code>archiver</code> đọc xong hết 1.000 sự kiện, cắt <code>labflow:bookings</code> bằng <code>XTRIM MAXLEN ~ 100</code> (hoặc cắt chính xác <code>XTRIM MAXLEN = 10</code>). <strong>Đạt khi:</strong> <code>XLEN labflow:bookings</code> giảm mạnh xuống thấp hơn nhiều so với 1.000 sau khi cắt, nhưng tổng số dòng trong tệp <code>.ndjson</code> khớp đúng với <code>XLEN</code> ban đầu (1.000 sự kiện duy nhất, 0 dòng trùng).</li>
  <li><strong>Hai tiến trình quét cùng đua an toàn trên một PEL:</strong> Chạy song song hai tiến trình quét độc lập (<code>sweeper-A</code> và <code>sweeper-B</code>) bằng <code>Promise.all</code> lên 20 mục bị <code>worker-dead</code> bỏ rơi với <code>minIdleMs=100</code>. <strong>Đạt khi:</strong> Mỗi mục trong 20 mục chỉ được đòi và xử lý bởi <em>hoặc</em> <code>sweeper-A</code> hoặc <code>sweeper-B</code> (không bao giờ cả hai chạy chồng), tổng số mục hoàn thành đúng 20 và <code>XPENDING=0</code> — chứng minh <code>min-idle-time</code> làm cho nhiều sweeper chạy đồng thời vẫn an toàn.</li>
  <li><strong>Bộ hẹn giờ Sorted Set đổ vào Stream thực thi (tổ hợp Bài 4.4 + Bài 8.5):</strong> Kết hợp một Sorted Set <code>labflow:delayed</code> (điểm số = mốc thời gian Unix ms cần chạy) với vòng quét mỗi 100ms lấy nguyên tử các việc đến hạn (bằng Lua <code>ZRANGEBYSCORE</code> + <code>ZREM</code>) rồi <code>XADD</code> vào <code>labflow:bookings</code> cho nhóm tiêu thụ xử lý. <strong>Đạt khi:</strong> Một thông báo hẹn sau 500ms chưa xuất hiện trong <code>labflow:bookings</code> trước mốc 500ms, rồi chạy đúng một lần trong nhóm tiêu thụ ngay sau khi đến giờ.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở các đội backend Node.js/Express hay Spring Boot ngoài thực tế (gồm cả vòng phỏng vấn OJT tại FPT Software), các câu hỏi về hệ nhắn tin phân tách rất rõ ứng viên mới dừng ở CRUD với kỹ sư đủ sức vận hành hàng đợi việc nền an toàn khi có deploy, tăng tải và sập tiến trình.</p>
<ul>
  <li><strong>Câu 1: "Khi nào chọn Redis Pub/Sub thay vì Redis Streams, và chuyện gì hỏng nếu dùng Pub/Sub làm hàng đợi việc?"</strong><br><strong>Trả lời mẫu:</strong> Pub/Sub là giao nhiều-nhất-một-lần và không lưu trữ gì — chỉ dùng cho các lời mách mà bên nhận tự hồi phục được như vô hiệu hoá cache L1 (đã có TTL đỡ lưng), toả tin WebSocket giữa nhiều máy ứng dụng, hoặc nhịp số liệu trực tiếp. Dùng làm hàng đợi việc sẽ hỏng theo bốn cách: 3 worker chạy trùng cùng 1 việc 3 lần (toả tin chứ không tranh việc), một lần deploy 4 giây làm mất sạch việc phát trong khoảng đó (<code>PUBLISH</code> trả <code>0</code> không báo lỗi), không có PEL/XACK khi worker sập giữa chừng, và bên nhận chậm bị ngắt kết nối khi chạm <code>client-output-buffer-limit pubsub</code>.</li>
  <li><strong>Câu 2: "Nhóm tiêu thụ Redis Stream đảm bảo giao ít-nhất-một-lần bằng cách nào, và bạn vẫn phải tự viết thêm những gì?"</strong><br><strong>Trả lời mẫu:</strong> <code>XREADGROUP</code> ghi mọi mục đã giao vào danh sách chờ PEL và giữ nguyên ở đó cho tới khi worker gọi <code>XACK</code> sau khi xử lý xong. Tuy nhiên Redis không tự thử lại mục bị bỏ rơi — ta vẫn phải tự làm bốn việc: (1) vét <code>'0'</code> lúc worker khởi động trước khi lặp <code>'&gt;'</code>, (2) chạy tiến trình quét <code>XAUTOCLAIM</code> với <code>min-idle-time</code> rộng hơn p99 handler (kèm nhịp tim <code>XCLAIM ... JUSTID</code> cho việc dài), (3) đẩy thông điệp độc quá <code>MAX_DELIVERIES</code> sang stream thư chết nguyên tử bằng <code>MULTI(XADD + XACK)</code>, và (4) làm mọi handler lặp-lại-vô-hại — nguyên tử qua ràng buộc <code>UNIQUE</code> trong cùng giao dịch DB với bước ghi trạng thái hoặc khoá chống trùng của API đối tác (lưu ý khoá Redis <code>SET done:&lt;id&gt; 1 NX EX</code> tách rời chỉ chặn trừ trùng khi crash xảy ra <em>sau</em> tác dụng phụ, ngay trước <code>XACK</code>).</li>
  <li><strong>Câu 3: "Nhóm bạn muốn đẩy sự kiện đơn hàng lên Redis Streams thay vì Kafka hay BullMQ. Bạn kiểm ba điều gì trước tiên?"</strong><br><strong>Trả lời mẫu:</strong> Thứ nhất, xem bài toán có cần tính năng hàng đợi việc đầy đủ không (hẹn giờ, nhịp lùi luỹ thừa, ưu tiên, giao diện xem lỗi) — nếu có thì dùng BullMQ dựng sẵn trên Redis thay vì tự viết lại sweeper và DLQ. Thứ hai, đo thật <code>MEMORY USAGE / XLEN</code> ra số byte mỗi mục rồi nhân với lưu lượng &times; thời gian lưu; nếu vượt lượng RAM sẵn lòng mua (nhiều ngày / hàng trăm GB) thì chọn Kafka (hoặc lưu ngắn ở Redis kèm worker đẩy sang kho đối tượng như R2/S3). Thứ ba, kiểm cấu hình <code>appendonly yes</code> và <code>maxmemory-policy noeviction</code> vì Stream là khoá bình thường và <code>allkeys-lru</code> có thể đẩy bay cả hàng đợi.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">At-most-once (Nhiều-nhất-một-lần)</span><span class="v">Cơ chế bắn-rồi-quên của Pub/Sub: không lưu trữ, bên đăng ký vắng mặt mất tin vĩnh viễn và <code>PUBLISH</code> trả <code>0</code>.</span></div>
  <div class="kv"><span class="k">Subscriber mode (Chế độ đăng ký RESP2)</span><span class="v">Trạng thái kết nối sau <code>SUBSCRIBE</code> không chạy được lệnh thường; luôn phải tách socket bằng <code>redis.duplicate()</code>.</span></div>
  <div class="kv"><span class="k">Sharded Pub/Sub (Pub/Sub chia mảnh)</span><span class="v">Lệnh <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> từ Redis 7.0 băm tên kênh về đúng ô trong Cluster thay vì phát rộng khắp cụm.</span></div>
  <div class="kv"><span class="k">XDEL tombstone (Bia mộ XDEL)</span><span class="v">Đánh dấu mục đã xoá bên trong nút vĩ mô radix mà không trả lại RAM; hãy cắt bằng <code>MAXLEN ~</code> hoặc <code>MINID</code>.</span></div>
  <div class="kv"><span class="k">PEL (Danh sách mục chờ — Pending Entries List)</span><span class="v">Sổ theo dõi theo từng nhóm các mục đã giao nhưng chưa <code>XACK</code> (chủ sở hữu, thời gian nằm im, số lần giao).</span></div>
  <div class="kv"><span class="k">XAUTOCLAIM &amp; min-idle-time (Quét đòi việc &amp; ngưỡng nằm im)</span><span class="v">Lệnh quét theo con trỏ một vòng mạng (6.2+, tự dọn PEL mồ côi từ 7.0+) dùng chốt thời gian nằm im để tránh cướp việc sống.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue / DLQ (Hàng đợi thư chết)</span><span class="v">Stream phụ có trần chứa thông điệp độc đã vượt <code>MAX_DELIVERIES</code>, chuyển sang nguyên tử bằng <code>MULTI(XADD + XACK)</code>.</span></div>
  <div class="kv"><span class="k">At-least-once &amp; Idempotency (Ít-nhất-một-lần &amp; Lặp-lại-vô-hại)</span><span class="v">Giao lại là tất yếu khi sập trước <code>XACK</code>; khoá chống trùng và tác dụng phụ chỉ nguyên tử khi cùng nằm trong một giao dịch DB (ràng buộc <code>UNIQUE</code>) hoặc idempotency key của API — khoá Redis <code>SET NX</code> tách rời chỉ an toàn khi crash xảy ra sau tác dụng phụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chỉ dùng Pub/Sub cho các lời mách hồi phục được (vô hiệu cache L1 có TTL, toả tin trực tiếp), luôn tách kết nối bằng <code>redis.duplicate()</code>, và ưu tiên <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> khi chuẩn bị cho Cluster.</li>
  <li>Luôn chặn trần mọi Stream ngay trên đường ghi bằng <code>XADD ... MAXLEN ~ N</code> hoặc <code>MINID</code> (và vòng lặp <code>XTRIM ... LIMIT</code>) — <code>XDEL</code> rải rác chỉ để lại bia mộ và trả về 0 byte RAM.</li>
  <li>Nhóm tiêu thụ chia việc bên trong nhóm và toả ra giữa các nhóm; luôn vét <code>'0'</code> lúc khởi động trước <code>'&gt;'</code>, không bao giờ gọi <code>XACK</code> trong <code>finally</code>, và bảo vệ mọi handler lặp-lại-vô-hại — nguyên tử qua ràng buộc <code>UNIQUE</code> trong cùng giao dịch DB với tác dụng phụ (nhớ rằng khoá Redis <code>SET done:&lt;id&gt; NX</code> tách rời chỉ chặn trừ trùng khi crash xảy ra <em>sau</em> tác dụng phụ, ngay trước <code>XACK</code>).</li>
  <li>Mọi nhóm tiêu thụ đều cần đi kèm tiến trình quét <code>XAUTOCLAIM</code>, <code>min-idle-time</code> đủ rộng (kèm nhịp tim <code>XCLAIM ... JUSTID</code> cho việc dài), chuyển tin độc sang DLQ nguyên tử bằng <code>MULTI</code>, và dọn consumer bóng ma bằng <code>XGROUP DELCONSUMER</code>.</li>
  <li>Chọn giữa Pub/Sub, List, Stream, BullMQ, RabbitMQ và Kafka theo thứ tự ưu tiên của lab (mở rộng từ ba câu hỏi Bài 8.5) kèm phép tính <code>MEMORY USAGE / XLEN</code>, và luôn kiểm <code>appendonly=yes</code> cùng <code>maxmemory-policy=noeviction</code> — vì bạn đã tận mắt thấy <code>allkeys-lru</code> đẩy mất nguyên khoá Stream khi đầy RAM và <code>appendonly=no</code> mất tin chưa chụp sau khi khởi động lại.</li>
</ul>
<p><strong>Dọn dẹp sau khi làm xong:</strong> xoá container riêng của Lab 8 để giải phóng cổng <code>6379</code> cho Chương 9:</p>
<pre><code class="language-bash">docker rm -f lab8-redis</code></pre>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Các kiểu dữ liệu (Streams &amp; Pub/Sub)</span><span class="lc-sub">Hướng dẫn gốc về cấu trúc bên trong của Redis Streams, nút vĩ mô radix, nhóm tiêu thụ, hồi phục PEL và cơ chế Pub/Sub.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Bảng tra cứu lệnh Redis chính thức</span><span class="lc-sub">Đặc tả đầy đủ của PUBLISH, SUBSCRIBE, SPUBLISH, XADD, XTRIM, XREAD, XGROUP, XREADGROUP, XPENDING, XCLAIM, XAUTOCLAIM và XINFO.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis — Thư viện khách Redis cho Node.js</span><span class="lc-sub">Tài liệu chính thức cho kết nối duplicate() dùng trong Pub/Sub, pipeline(), giao dịch multi() và các lệnh Stream trong Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tra cứu node:perf_hooks (performance.now), bộ đếm thời gian (setInterval cho nhịp tim) và chạy script ESM trong Node.js 22+.</span></span>
</a>
</div>
`,
};
