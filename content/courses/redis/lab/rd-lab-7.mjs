/**
 * redis — 🧪 Lab 7 — LabFlow atomicity: MULTI, WATCH, Lua, Functions & locks / 🧪 Lab 7 — Tính nguyên tử cho LabFlow: MULTI, WATCH, Lua, Functions và khoá phân tán
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-7.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-7/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 7 — LabFlow atomicity: MULTI, WATCH, Lua, Functions & locks|||🧪 Lab 7 — Tính nguyên tử cho LabFlow: MULTI, WATCH, Lua, Functions và khoá phân tán",
  slug: "rd-lab-7",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán tính nguyên tử chương 7 trên Redis thật và ioredis cho LabFlow: chứng minh MULTI/EXEC không có quay lui và phân biệt EXECABORT với lỗi runtime, sửa vòng lặp WATCH/UNWATCH và đo sự sụp đổ trên khoá nóng so với Lua, trị 5 bẫy chuyển đổi kiểu Lua cùng EVALSHA/NOSCRIPT và giải cứu SCRIPT KILL, đóng gói Redis Functions (FCALL/FCALL_RO, DUMP/RESTORE, kiểm sàn 7.0), xây khoá phân tán có watchdog tự dừng cùng mã hàng rào (fencing token) và lặp-lại-vô-hại, rồi kiểm toán 4 lỗi ẩn trong một PR sự cố lúc 2 giờ sáng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lab 7 · Atomicity: MULTI, WATCH, Lua, Functions &amp; Distributed Locks</span>
<h2>Make LabFlow operations truly atomic: MULTI/EXEC, WATCH, Lua, Functions, and fenced locks</h2>
<p class="lead">One week before LabFlow opens IoT kit borrowing for 600 FPTU students, staging load tests expose six concurrency failures that single Redis commands cannot solve: a <code>MULTI</code> batch swallows a mid-batch <code>WRONGTYPE</code> error without rolling back while a read-before-<code>MULTI</code> race drives Pi 5 stock to <code>-1</code>; a leaked <code>WATCH</code> poisons unrelated transactions on a shared connection and optimistic locking collapses on a hot key; a Lua script silently truncates <code>4.8</code> to <code>4</code> and crashes on missing keys; a shared inventory library breaks across restarts until packaged as Redis Functions; and a plain-<code>DEL</code> lock plus a simulated GC pause overwrites fresh booking approvals. In this lab you reproduce every failure on real Redis and ship the production fixes.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, and <a href="/courses/redis/learn?lessonSlug=rd-lab-6">Lab 6</a>, your team runs <strong>LabFlow</strong> (the SWP391 campus lab booking and IoT equipment lending platform) on Node.js + Express + PostgreSQL + Redis. Single commands like <code>INCR</code> or <code>HSET</code> are already atomic, but every real booking workflow needs <em>read-decide-write</em> across multiple keys. QA files six blocking tickets:</p>
<ul>
  <li><strong>Half-applied MULTI batches &amp; negative stock:</strong> A teammate assumed <code>MULTI/EXEC</code> rolls back like PostgreSQL <code>BEGIN/COMMIT</code>, ignored per-element errors in the reply array, and checked stock before calling <code>MULTI</code> — letting two students borrow the last Raspberry Pi 5 (<a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Lesson 7.1</a>).</li>
  <li><strong>WATCH leaks &amp; hot-key collapse:</strong> A quota-transfer handler reads before <code>WATCH</code>, forgets <code>UNWATCH</code> on early return (aborting an unrelated profile update that reuses the connection), and degrades severely when 20 workers hammer the same hot counter (<a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Lesson 7.2</a>).</li>
  <li><strong>Lua conversion traps, NOSCRIPT, and runaway scripts:</strong> A Lua rate-limiter and refund script silently truncates floats (<code>4.8</code> &rarr; <code>4</code>), confuses <code>false</code> with missing keys, compares <code>"10" &lt; "9"</code> as strings, crashes with <code>NOSCRIPT</code> after <code>SCRIPT FLUSH</code>, and needs a safe <code>SCRIPT KILL</code> runbook (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Lesson 7.3</a>).</li>
  <li><strong>Ephemeral scripts across three services:</strong> Three LabFlow services share kit-reservation logic and keep shipping subtly different copies of the same Lua string. Moving that logic into a versioned <strong>Redis Function</strong> library with <code>no-writes</code> read contracts, <code>DUMP/RESTORE</code>, and a loud Redis 7.0+ version check fixes ownership (<a href="/courses/redis/learn?lessonSlug=rd-7-4-functions">Lesson 7.4</a>).</li>
  <li><strong>Broken distributed lock &amp; GC-pause overwrite:</strong> The nightly report cron uses plain <code>DEL</code> to unlock (deleting another worker's active lock), has no watchdog to abort when a lock is lost, and writes straight to storage without a <strong>fencing token</strong> or idempotency guard (<a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Lesson 7.5</a>).</li>
  <li><strong>2 AM mystery PR audit:</strong> A hurried staging PR bundles four silent Chapter 7 bugs that slip past happy-path unit tests. You must diagnose each against live Redis and turn <code>0/4 passed</code> into <code>4/4 passed</code>.</li>
</ul>
<p><strong>Estimated time:</strong> 80–110 minutes. This lab drills all five lessons of Chapter 7: <a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">7.1 MULTI/EXEC</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">7.2 WATCH optimistic locking</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">7.3 Lua scripting</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-4-functions">7.4 Redis Functions</a>, and <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">7.5 Distributed locks and fencing tokens</a> (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1</a> for the SQL rollback contrast).</p>

<div class="callout ok"><p><strong>Everyday analogy — cooking a full dish without anyone cutting in.</strong> Think of Redis's single thread as one chef at one stove. <strong><code>MULTI/EXEC</code></strong> is handing the chef a ticket with three dishes stapled together so nobody else's order slips between them — but if dish 2 lacks an ingredient, the chef does <em>not</em> un-cook dish 1 (no rollback). <strong><code>WATCH</code></strong> is watching a pot on the stove: if anyone lifts the lid before you pour the sauce, you throw out your prep and start over — fine when the kitchen is quiet, disastrous when 20 cooks grab the same pot. A <strong>Lua script</strong> is one chef cooking the entire dish from start to finish with the kitchen door locked: nobody cuts in, no retries, zero half-steps — just never spend 5 seconds chopping a mountain of onions while the dining room freezes. A <strong>Redis Function</strong> is writing that recipe permanently on the kitchen's laminated menu board instead of dictating it on every order. And a <strong>TTL lock</strong> is a library room pass stamped with an expiry time: if you fall asleep (GC pause) past the stamp, the desk hands the room to someone else — only a monotonically increasing <strong>fencing token</strong> (a numbered stamp checked by the vault keeper) stops a sleepy worker from overwriting fresher work.</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> Concurrency races are not theoretical — they caused three real incidents on cuongthai.com. On <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two auto-deploy workflows raced on <code>main</code>, leaving the API returning HTTP 500 and an <code>Exited (137)</code> orphaned backend container. On <strong>19–20/08/2026</strong>, parallel desktop release sessions bumped the version 11 times in 4.5 hours and built two overlapping releases because GitHub Actions <code>concurrency:</code> only queues runs instead of rejecting duplicate releases — fixed by a single gated script plus an in-workflow guard checking whether a version was already published. Meanwhile, <strong>CT Work</strong> assigns tasks to AI agents using a timed <em>lease</em> with heartbeats and a 60-second sweeper that marks expired leases <code>Blocked</code> — the exact same lease-and-watchdog model you build in Task 5.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · MULTI (7.1)</span><span class="lz-v">Isolation queue without rollback: inspect every <code>[err, val]</code> reply, separate <code>EXECABORT</code> from runtime errors, use <code>DISCARD</code>, and pick <code>pipeline()</code> vs <code>multi()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · WATCH (7.2)</span><span class="lz-v">Optimistic CAS loop: <code>WATCH</code> before read, <code>UNWATCH</code> on early exit, jittered retry cap, know what counts as modified, and recognize hot-key collapse.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Lua (7.3)</span><span class="lz-v">Server-side critical section: pass all keys via <code>KEYS</code>, master all 5 type-conversion rules, cache SHA with <code>NOSCRIPT</code> fallback, and rescue stuck scripts via <code>SCRIPT KILL</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Functions (7.4)</span><span class="lz-v">Persistent, replicated named libraries: <code>#!lua name=...</code>, <code>(keys, args)</code>, <code>no-writes</code> + <code>FCALL_RO</code>, atomic <code>REPLACE</code>, <code>DUMP/RESTORE</code>, and Redis 7.0+ version gate.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Locks (7.5)</span><span class="lz-v"><code>SET NX PX</code> + Lua token release + aborting watchdog + monotonic <code>INCR</code> fencing token checked by storage + per-event idempotency (<code>SET NX EX</code> / conditional SQL) for true correctness.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can say:</p>
<ul>
  <li>I can prove why <code>MULTI/EXEC</code> has no rollback, catch per-command runtime errors inside the reply array separately from <code>EXECABORT</code>, cancel queued work with <code>DISCARD</code>, and choose cleanly between <code>pipeline()</code> and <code>multi()</code>.</li>
  <li>I can write a leak-free <code>WATCH</code> retry loop (<code>WATCH</code> before read, <code>UNWATCH</code> on abort, jittered backoff, retry cap) that preserves multi-key invariants under concurrency, and benchmark why optimistic locking collapses on hot keys compared to Lua.</li>
  <li>I can write Cluster-safe Lua scripts using <code>KEYS</code>/<code>ARGV</code> without falling into any of the five Redis&harr;Lua type-conversion traps, handle <code>EVALSHA</code>/<code>NOSCRIPT</code> recovery after <code>SCRIPT FLUSH</code>, and rescue a runaway read-only script with <code>SCRIPT KILL</code>.</li>
  <li>I can package shared server-side logic as a Redis Function library with <code>no-writes</code> contracts (<code>FCALL</code> vs <code>FCALL_RO</code>), migrate it via binary <code>FUNCTION DUMP</code>/<code>RESTORE</code>, and fail loud when Redis lacks 7.0+ Functions support.</li>
  <li>I can build a single-node distributed lock with Lua token release and an aborting watchdog, prove why TTL leases still break under GC pauses, defend target storage with monotonic fencing tokens, replace unnecessary locks with idempotency, and audit a buggy 2 AM PR.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All six incident scripts reproduce their documented failures verbatim; all six solution scripts exit with code <code>0</code> against local Redis 7.4+; Task 1 detects <code>PARTIAL_FAILURE</code> on the mid-batch runtime error, keeps session TTL inside <code>(1700..1800]</code>, reads dashboard stats via pipeline, and cancels writes via <code>DISCARD</code>; Task 2 eliminates connection-pool <code>WATCH</code> leaks, keeps 20 concurrent transfers summing to exactly <code>200</code>, and proves Lua runs at <code>scriptCalls=500 (1.00x)</code> while <code>WATCH</code> reports <code>execAttempts &gt;= 500</code> (wall time observed alongside); Task 3 preserves float <code>"4.8"</code>, recovers from <code>SCRIPT FLUSH</code> (<code>recoveredFromNoScript: true</code>), clamps cart counts cleanly, computes deterministic token buckets (<code>"3.5"</code>), and kills a runaway script via <code>SCRIPT KILL</code>; Task 4 enforces the 7.0+ version gate, passes <code>FCALL</code> / <code>FCALL_RO</code> checks while rejecting <code>FCALL_RO</code> on write functions, and survives <code>DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE</code>; Task 5 blocks late Lua release (<code>0</code>), proves both watchdog extension (<code>extensions&gt;=2</code>) and abort on lost lock (<code>lock lost</code>), rejects stale writes via <code>STALE_FENCE</code>, and deduplicates notifications via per-event <code>SET NX EX</code>; and Task 6 turns <code>0/4 passed</code> into <code>4/4 passed</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (files use plain ESM <code>.mjs</code>; if you write TypeScript <code>.ts</code>, Node 22.18+ and 23.6+ strip types by default while earlier Node 22 builds need <code>--experimental-strip-types</code>), Docker, and Redis 7.4+ (or 8.x). Having <code>redis-cli</code> installed on your host is optional — if it is not installed locally, prefix every <code>redis-cli</code> command below with <code>docker exec -it lab7-redis</code>. Every command in this lab exists in Redis 7.4+ (Functions arrived in Redis 7.0; <code>MULTI</code>/<code>WATCH</code>/<code>EVAL</code> existed long before). All <code>.out</code> snapshots in this lab were captured verbatim on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1) — <strong>your millisecond timings, retry counts, and script SHA hashes will differ</strong>, and every "Done when" check relies only on stable invariants.</p>
<div class="callout warn"><p><strong>Warning — every script calls <code>FLUSHDB</code> at startup:</strong> Every incident, starter, and solution script wipes the connected Redis database (and Task 4 also runs <code>FUNCTION FLUSH</code>) so each run starts cleanly. <strong>Never point <code>REDIS_PORT</code> at a shared Redis instance</strong> holding real sessions or data from earlier labs — run against the dedicated <code>lab7-redis</code> container.</p></div>
<pre><code class="language-bash"># 1. Start a DEDICATED Redis 7.4+ container for Lab 7 on default port 6379 (bound strictly to 127.0.0.1)
docker run -d --name lab7-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Verify connectivity (default port 6379 needs no -p flag)
redis-cli PING
# Or, if redis-cli is not installed on your host machine:
docker exec -it lab7-redis redis-cli PING

# (If port 6379 is busy on your machine, use port 6391 instead:
#  docker run -d --name lab7-redis -p 127.0.0.1:6391:6379 redis:7.4-alpine
#  export REDIS_PORT=6391   # and pass -p 6391 to redis-cli)

# 2. Create the lab workspace and install ioredis
mkdir -p lab-redis-ch7 &amp;&amp; cd lab-redis-ch7
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports and outputs:</em> All scripts connect to <code>127.0.0.1:6379</code> by default (override via <code>REDIS_PORT</code>), so you can omit <code>-p</code> when typing <code>redis-cli</code> on your machine. Every incident script and starter skeleton is printed verbatim in the Tasks section below — save each file into <code>lab-redis-ch7/</code> and run with <code>node &lt;file&gt;.mjs</code>.</p>
<pre><code class="language-bash"># Inspect Lua scripts, Redis Functions, and runtime limits directly with redis-cli (drop -p on default port 6379)
# (No host redis-cli? Replace redis-cli with "docker exec -it lab7-redis redis-cli" on any line below.)
redis-cli INFO server | grep redis_version
redis-cli COMMAND INFO fcall
redis-cli FUNCTION LIST
redis-cli FUNCTION STATS
redis-cli CONFIG GET busy-reply-threshold

# Interactive MULTI/EXEC session (must run in ONE session — one-shot redis-cli commands open a new connection each time):
redis-cli
# (Without host redis-cli: docker exec -it lab7-redis redis-cli)
# Inside the prompt:
#   SET labflow:demo 10
#   MULTI
#   DECR labflow:demo
#   EXEC</code></pre>
<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch7/
├── package.json                      ("type": "module", dependency: "ioredis")
├── 01-multi-buggy.mjs                (Task 1 incident — no rollback, EXECABORT vs runtime error, read-before-MULTI race)
├── 01-multi-fixed.mjs                (Task 1 starter skeleton — TODOs 1–4)
├── 02-watch-buggy.mjs                (Task 2 incident — read-before-WATCH, leaked UNWATCH, what counts as modified)
├── 02-watch-fixed.mjs                (Task 2 starter skeleton — transferQuota + WATCH vs Lua hot-key benchmark)
├── 03-lua-buggy.mjs                  (Task 3 incident — 5 type-conversion traps &amp; NOSCRIPT after SCRIPT FLUSH)
├── 03-lua-fixed.mjs                  (Task 3 starter skeleton — EVALSHA fallback, 3 real scripts, SCRIPT KILL rescue)
├── 04-functions-buggy.mjs            (Task 4 incident — missing shebang, KEYS global error, duplicate LOAD, FCALL_RO)
├── 04-functions-fixed.mjs            (Task 4 starter skeleton — version gate, labflow_inv library, DUMP/RESTORE)
├── 05-lock-fencing-buggy.mjs         (Task 5 incident — plain-DEL lock theft &amp; GC pause overwriting fresher data)
├── 05-lock-fencing-fixed.mjs         (Task 5 starter skeleton — Lua lock, aborting watchdog, fencing token, idempotency)
└── 06-incident-pr-audit.mjs          (Task 6 2 AM PR audit — diagnose &amp; fix 4 silent Chapter 7 bugs)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch7/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-7 starter kit (11 starter files)
# Run this inside the lab-redis-ch7/ folder you created above

cat &gt; 01-multi-buggy.mjs &lt;&lt;'EOF'
// Task 1 Incident: 01-multi-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi hiểu nhầm MULTI/EXEC như giao dịch SQL (Bài 7.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const rival = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Lỗi lúc chạy (runtime error): KHÔNG có quay lui, kết quả nửa vời bị nuốt
    console.log('=== 1. Runtime error inside MULTI (no rollback) ===');
    await redis.set('labflow:kit:esp32:status', 'ready'); // chuỗi, KHÔNG phải số nguyên
    await redis.set('labflow:kit:esp32:qty', '10');

    const replies = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')         // lệnh 1: OK (10 -&gt; 9)
      .incr('labflow:kit:esp32:status')      // lệnh 2: LỖI lúc chạy (không phải số nguyên!)
      .set('labflow:order:901', 'confirmed') // lệnh 3: VẪN CHẠY dù lệnh 2 hỏng!
      .exec();

    // BUG: chỉ kiểm replies !== null, quên duyệt từng phần tử [err, val]
    console.log('Naive check (replies !== null):', replies !== null ? 'TREATED AS SUCCESS' : 'ABORTED');
    console.log('Raw replies errors:', replies.map(([err]) =&gt; (err ? err.message : 'OK')));
    console.log('After partial failure -&gt; qty=%s, order=%s',
      await redis.get('labflow:kit:esp32:qty'),
      await redis.get('labflow:order:901'));

    // 2. Lỗi lúc xếp hàng (queue-time error): EXECABORT huỷ cả khối
    console.log('&#92;n=== 2. Queue-time syntax/arity error (EXECABORT) ===');
    await redis.set('labflow:before:abort', 'unchanged');
    try {
      await redis
        .multi()
        .set('labflow:before:abort', 'mutated')
        .call('SET', 'labflow:missing:value') // sai số tham số lúc xếp hàng
        .exec();
    } catch (err) {
      console.log('EXEC threw:', err.message);
    }
    console.log('After EXECABORT -&gt; labflow:before:abort=%s', await redis.get('labflow:before:abort'));

    // 3. Đọc trước MULTI (check-then-MULTI): cuộc đua trừ âm tồn kho
    console.log('&#92;n=== 3. Read-before-MULTI race (stock goes negative) ===');
    await redis.set('labflow:kit:pi5:stock', '1');

    async function reserveBuggy(client, student) {
      const stock = Number(await client.get('labflow:kit:pi5:stock'));
      if (stock &lt; 1) return { student, ok: false };
      // Khe hở giữa lượt đọc và lệnh MULTI/EXEC
      await new Promise((r) =&gt; setTimeout(r, 25));
      await client
        .multi()
        .decr('labflow:kit:pi5:stock')
        .sadd('labflow:kit:pi5:borrowers', student)
        .exec();
      return { student, ok: true };
    }

    const [r1, r2] = await Promise.all([
      reserveBuggy(redis, 'sv-an'),
      reserveBuggy(rival, 'sv-binh'),
    ]);
    console.log('Concurrent results:', JSON.stringify([r1, r2]));
    console.log('Final stock (NEGATIVE!):', await redis.get('labflow:kit:pi5:stock'));
    console.log('Borrowers:', (await redis.smembers('labflow:kit:pi5:borrowers')).sort());
  } finally {
    await redis.quit();
    await rival.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-multi-fixed.mjs &lt;&lt;'EOF'
// Task 1 Starter: 01-multi-fixed.mjs
// Hoàn thành TODO 1–4 để kiểm lỗi từng lệnh trong MULTI, dùng DISCARD, và tách đúng pipeline vs MULTI
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết hàm inspectMultiReplies(replies)
// - Nếu replies === null -&gt; trả về { status: 'ABORTED_BY_WATCH', values: [], errors: [] }
// - Duyệt từng cặp [err, val] theo chỉ số i:
//   + Nếu err tồn tại -&gt; thêm { index: i, message: err.message } vào errors
//   + Đẩy val vào values
// - Nếu errors.length &gt; 0 -&gt; trả về { status: 'PARTIAL_FAILURE', values, errors }
// - Ngược lại -&gt; trả về { status: 'OK', values, errors: [] }
export function inspectMultiReplies(replies) {
  throw new Error('TODO 1: implement inspectMultiReplies');
}

// TODO 2: Viết hàm createSessionAtomically(redis, sid, uid, ttlSec)
// Dùng redis.multi() để HSET labflow:sess:&lt;sid&gt; { user: String(uid), role: 'student' }
// VÀ EXPIRE labflow:sess:&lt;sid&gt; ttlSec trong CÙNG một khối cô lập (không bao giờ tồn tại khoá thiếu TTL).
// Kiểm kết quả qua inspectMultiReplies; nếu status !== 'OK' thì ném lỗi.
export async function createSessionAtomically(redis, sid, uid, ttlSec) {
  throw new Error('TODO 2: implement createSessionAtomically');
}

// TODO 3: Viết hàm readDashboardStats(redis, roomId)
// Dùng redis.pipeline() (KHÔNG cần MULTI vì 3 lệnh đọc độc lập) để GET:
//   labflow:views:&lt;roomId&gt;, labflow:likes:&lt;roomId&gt;, labflow:bookings:&lt;roomId&gt;
// Trả về { views: Number(...), likes: Number(...), bookings: Number(...) } (mặc định 0 nếu null).
export async function readDashboardStats(redis, roomId) {
  throw new Error('TODO 3: implement readDashboardStats');
}

// TODO 4: Viết hàm queueThenDiscard(redis, key)
// Dùng một kết nối chuyên biệt (hoặc lệnh thô MULTI / SET / DISCARD trên kết nối hiện tại):
// Gọi redis.call('MULTI'), rồi redis.call('SET', key, 'should-not-commit'),
// rồi quyết định huỷ bằng redis.call('DISCARD'). Trả về kết quả của DISCARD ('OK').
export async function queueThenDiscard(redis, key) {
  throw new Error('TODO 4: implement queueThenDiscard');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Catch runtime errors inside MULTI ===');
    await redis.set('labflow:kit:esp32:status', 'ready');
    await redis.set('labflow:kit:esp32:qty', '10');
    const raw = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')
      .incr('labflow:kit:esp32:status')
      .set('labflow:order:901', 'confirmed')
      .exec();
    const checked = inspectMultiReplies(raw);
    console.log('Status:', checked.status);
    console.log('Errors:', JSON.stringify(checked.errors));
    console.log('Values:', JSON.stringify(checked.values));

    console.log('&#92;n=== 2. MULTI for isolation: session never exists without TTL ===');
    await createSessionAtomically(redis, 's-701', 2026, 1800);
    const sess = await redis.hgetall('labflow:sess:s-701');
    const ttl = await redis.ttl('labflow:sess:s-701');
    console.log('Session:', JSON.stringify(sess), 'TTL_in_range:', ttl &gt; 1700 &amp;&amp; ttl &lt;= 1800);

    console.log('&#92;n=== 3. Pipeline for independent reads (no MULTI overhead needed) ===');
    await redis.mset(
      'labflow:views:A101', '420',
      'labflow:likes:A101', '58',
      'labflow:bookings:A101', '19'
    );
    const stats = await readDashboardStats(redis, 'A101');
    console.log('Dashboard stats:', JSON.stringify(stats));

    console.log('&#92;n=== 4. DISCARD drops queued commands cleanly ===');
    await redis.set('labflow:draft:room', 'original');
    const discardRes = await queueThenDiscard(redis, 'labflow:draft:room');
    console.log('DISCARD reply:', discardRes, '| key value:', await redis.get('labflow:draft:room'));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 02-watch-buggy.mjs &lt;&lt;'EOF'
// Task 2 Incident: 02-watch-buggy.mjs
// Tái hiện 3 bẫy kinh điển của WATCH (Bài 7.2): đọc trước WATCH, rò rỉ UNWATCH, và "cái gì tính là đã đổi"
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const connA = new Redis({ host: '127.0.0.1', port: PORT });
  const connB = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await connA.flushdb();

    // 1. BUG: Đọc TRƯỚC khi WATCH -&gt; cửa sổ race lọt qua không bị phát hiện
    console.log('=== 1. Read BEFORE WATCH misses concurrent write ===');
    await connA.set('labflow:quota:slot1', '1');
    const seenByA = Number(await connA.get('labflow:quota:slot1')); // Đọc trước!
    // Conn B chen vào giảm xuống 0 TRƯỚC khi Conn A kịp WATCH
    await connB.decr('labflow:quota:slot1');
    await connA.watch('labflow:quota:slot1'); // Muộn rồi!
    const res1 = seenByA &gt;= 1
      ? await connA.multi().decr('labflow:quota:slot1').exec()
      : null;
    console.log('A saw=%d, EXEC returned=%s, final quota=%s (NEGATIVE!)',
      seenByA, res1 === null ? 'null' : JSON.stringify(res1.map(([, v]) =&gt; v)),
      await connA.get('labflow:quota:slot1'));

    // 2. BUG: Quên UNWATCH khi quyết định không ghi -&gt; rò rỉ phép canh sang việc sau trên cùng kết nối
    console.log('&#92;n=== 2. Leaked WATCH (missing UNWATCH) poisons unrelated transaction ===');
    await connA.set('labflow:wallet:sv1', '5');
    await connA.set('labflow:profile:sv9', 'old');

    // Handler 1 dùng connA: WATCH wallet:sv1, thấy không đủ 50 điểm -&gt; return sớm mà QUÊN UNWATCH!
    await connA.watch('labflow:wallet:sv1');
    const bal = Number(await connA.get('labflow:wallet:sv1'));
    if (bal &lt; 50) {
      console.log('Handler 1 aborted early (bal=%d &lt; 50) WITHOUT calling UNWATCH', bal);
    }

    // Trong lúc đó, connB sửa wallet:sv1 (không liên quan gì tới profile:sv9)
    await connB.incr('labflow:wallet:sv1');

    // Handler 2 mượn lại connA từ pool để cập nhật profile:sv9 (chẳng hề đụng wallet:sv1!)
    const leakedExec = await connA.multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Handler 2 EXEC on profile:sv9 returned:', leakedExec, '(NULL because of leaked WATCH!)');
    console.log('profile:sv9 is still:', await connA.get('labflow:profile:sv9'));

    // 3. Cái gì tính là "đã đổi": đọc GET, ghi cùng giá trị, tự hết hạn TTL, và DEL tường minh
    console.log('&#92;n=== 3. What counts as modified? ===');
    await connA.set('labflow:readonly', 'v1');
    await connA.watch('labflow:readonly');
    await connB.get('labflow:readonly'); // Chỉ đọc -&gt; KHÔNG tính là sửa đổi
    const roRes = await connA.multi().set('labflow:ro:marker', '1').exec();
    console.log('Read-only GET from peer -&gt; EXEC:', roRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:same', 'v1');
    await connA.watch('labflow:same');
    await connB.set('labflow:same', 'v1'); // Ghi y hệt giá trị cũ!
    const sameRes = await connA.multi().set('labflow:same:marker', '1').exec();
    console.log('Same-value overwrite -&gt; EXEC:', sameRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:ttlkey', 'temp', 'PX', 80);
    await connA.watch('labflow:ttlkey');
    await new Promise((r) =&gt; setTimeout(r, 150)); // Chờ hết hạn tự nhiên (active expire)
    const ttlRes = await connA.multi().set('labflow:ttl:marker', '1').exec();
    console.log('Natural TTL expiration (active expire, Redis 6.0.9+) -&gt; EXEC:', ttlRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:delkey', 'temp');
    await connA.watch('labflow:delkey');
    await connB.del('labflow:delkey'); // Xoá tường minh
    const delRes = await connA.multi().set('labflow:del:marker', '1').exec();
    console.log('Explicit DEL -&gt; EXEC:', delRes === null ? 'ABORTED (null)' : 'COMMITTED');
  } finally {
    await connA.quit();
    await connB.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-watch-fixed.mjs &lt;&lt;'EOF'
// Task 2 Starter: 02-watch-fixed.mjs
// Hoàn thành TODO 1–2: vòng lặp WATCH chuyển điểm chuẩn + benchmark WATCH vs Lua trên khoá nóng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết transferQuota(client, fromKey, toKey, amount, maxRetries = 10)
// Quy tắc bắt buộc:
// 1. Mỗi lần thử (attempt 0..maxRetries-1):
//    - Gọi client.watch(fromKey, toKey) TRƯỚC khi đọc.
//    - Đọc số dư hiện tại bằng client.mget(fromKey, toKey).
//    - Nếu Number(fromBal ?? 0) &lt; amount:
//      + GỌI await client.unwatch() để không làm rò rỉ phép canh trên kết nối!
//      + Trả về { ok: false, reason: 'INSUFFICIENT', attempts: attempt + 1 }.
//    - Gửi client.multi().decrby(fromKey, amount).incrby(toKey, amount).exec().
//    - Nếu kết quả !== null: kiểm từng phần tử [err], trả { ok: true, attempts: attempt + 1 }.
//    - Nếu kết quả === null (xung đột WATCH): ngủ lùi dần có nhiễu (vd Math.floor(Math.random() * (attempt + 1) * 4) + 1 ms) rồi lặp.
// 2. Hết maxRetries mà vẫn xung đột -&gt; trả { ok: false, reason: 'MAX_RETRIES', attempts: maxRetries }.
export async function transferQuota(client, fromKey, toKey, amount, maxRetries = 10) {
  throw new Error('TODO 1: implement transferQuota with WATCH + UNWATCH + jittered retry');
}

// TODO 2: Viết benchmarkHotKey(port, clientsCount, opsPerClient)
// So sánh WATCH retry loop với Lua script khi clientsCount khách cùng trừ 1 khoá nóng:
// - Chuẩn bị khoá 'labflow:hot:watch' = totalOps, chạy clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng WATCH (maxRetries = 15). Đếm: succeeded, execAttempts, gaveUp, wallMs.
//   (execAttempts = tổng số lần gọi .exec() — tăng 1 ở mỗi lần gửi MULTI...EXEC, tính cả thành công lẫn trả null.)
// - Chuẩn bị khoá 'labflow:hot:lua' = totalOps, chạy cùng clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng Lua EVAL (đọc -&gt; kiểm &gt;= 1 -&gt; DECR). Đếm: succeeded, scriptCalls, wallMs.
// - Đóng sạch toàn bộ kết nối trong finally và trả về { watch: {...}, lua: {...} }.
export async function benchmarkHotKey(port, clientsCount = 20, opsPerClient = 25) {
  throw new Error('TODO 2: implement benchmarkHotKey comparing WATCH vs Lua');
}

async function main() {
  const admin = new Redis({ host: '127.0.0.1', port: PORT });
  const workers = Array.from({ length: 4 }, () =&gt; new Redis({ host: '127.0.0.1', port: PORT }));
  try {
    await admin.flushdb();

    console.log('=== 1. Safe UNWATCH prevents connection-pool leak ===');
    await admin.set('labflow:wallet:sv1', '5');
    await admin.set('labflow:wallet:sv2', '100');
    await admin.set('labflow:profile:sv9', 'old');
    const low = await transferQuota(workers[0], 'labflow:wallet:sv1', 'labflow:wallet:sv2', 50);
    await admin.incr('labflow:wallet:sv1'); // đổi wallet:sv1 sau khi workers[0] đã UNWATCH
    const unrelated = await workers[0].multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Insufficient transfer:', JSON.stringify(low));
    console.log('Unrelated tx on same conn:', unrelated !== null ? 'COMMITTED' : 'LEAKED_ABORT',
      '| profile:sv9=', await admin.get('labflow:profile:sv9'));

    console.log('&#92;n=== 2. Concurrent multi-key transfer preserves total invariant ===');
    await admin.set('labflow:wallet:A', '100');
    await admin.set('labflow:wallet:B', '100');
    // 4 worker thực hiện 20 giao dịch luân phiên A-&gt;B và B-&gt;A
    const results = await Promise.all(
      workers.map(async (w, idx) =&gt; {
        const out = [];
        for (let i = 0; i &lt; 5; i++) {
          const from = (idx + i) % 2 === 0 ? 'labflow:wallet:A' : 'labflow:wallet:B';
          const to = from === 'labflow:wallet:A' ? 'labflow:wallet:B' : 'labflow:wallet:A';
          out.push(await transferQuota(w, from, to, 7, 25));
        }
        return out;
      })
    );
    const flat = results.flat();
    const okCount = flat.filter((r) =&gt; r.ok).length;
    const totalRetries = flat.reduce((s, r) =&gt; s + (r.attempts - 1), 0);
    const balA = Number(await admin.get('labflow:wallet:A'));
    const balB = Number(await admin.get('labflow:wallet:B'));
    console.log('Transfers ok=%d/%d | retries=%d | A=%d, B=%d, total=%d (expected 200)',
      okCount, flat.length, totalRetries, balA, balB, balA + balB);

    console.log('&#92;n=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===');
    const bench = await benchmarkHotKey(PORT, 20, 25);
    const amp = (bench.watch.execAttempts / Math.max(1, bench.watch.succeeded)).toFixed(2);
    console.log(&#96;WATCH: ok=&#36;{bench.watch.succeeded}/500 | execAttempts=&#36;{bench.watch.execAttempts} (&#36;{amp}x) | gaveUp=&#36;{bench.watch.gaveUp} | wall=&#36;{bench.watch.wallMs}ms&#96;);
    console.log(&#96;LUA:   ok=&#36;{bench.lua.succeeded}/500 | scriptCalls=&#36;{bench.lua.scriptCalls} (1.00x) | wall=&#36;{bench.lua.wallMs}ms&#96;);
  } finally {
    await Promise.all([admin.quit(), ...workers.map((w) =&gt; w.quit())]);
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 03-lua-buggy.mjs &lt;&lt;'EOF'
// Task 3 Incident: 03-lua-buggy.mjs
// Tái hiện 5 bẫy chuyển đổi kiểu Lua&lt;-&gt;Redis, so sánh chuỗi và lỗi NOSCRIPT sau SCRIPT FLUSH (Bài 7.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Five Lua&lt;-&gt;Redis type-conversion traps ===');
    // Bẫy 1: số thực bị cắt cụt thành số nguyên
    const trunc = await redis.eval('return 4.8', 0);
    console.log('Trap 1 (float 4.8 truncated):', trunc);

    // Bẫy 2: false thành null — giống hệt không trả về gì
    const boolFalse = await redis.eval('return false', 0);
    const missingKey = await redis.eval("return redis.call('GET', KEYS[1])", 1, 'labflow:nosuch');
    console.log('Trap 2 (false vs missing key):', { boolFalse, missingKey });

    // Bẫy 3: bảng dừng ở nil đầu tiên
    const cutArray = await redis.eval('return {1, 2, nil, 4}', 0);
    console.log('Trap 3 (table stops at nil):', JSON.stringify(cutArray));

    // Bẫy 4: khoá vắng mặt trả false -&gt; tonumber(false) là nil -&gt; nổ khi so sánh
    try {
      await redis.eval(
        "local cur = tonumber(redis.call('GET', KEYS[1])); if cur &lt; 1 then return 0 end; return cur",
        1,
        'labflow:absent:stock'
      );
    } catch (err) {
      console.log('Trap 4 (missing key without or 0):', err.message.split('&#92;n')[0]);
    }

    // Bẫy 5: ARGV là chuỗi -&gt; "10" &lt; "9" đúng theo thứ tự từ điển!
    const strCmp = await redis.eval('if ARGV[1] &lt; ARGV[2] then return 1 else return 0 end', 0, '10', '9');
    console.log('Trap 5 (string compare "10" &lt; "9"):', strCmp, '(WRONG! Forgot tonumber())');

    console.log('&#92;n=== 2. EVALSHA without NOSCRIPT fallback after SCRIPT FLUSH ===');
    const sha = await redis.script('LOAD', "return redis.call('GET', KEYS[1])");
    await redis.set('labflow:hello', 'world');
    console.log('Before SCRIPT FLUSH -&gt; EVALSHA:', await redis.evalsha(sha, 1, 'labflow:hello'));
    await redis.script('FLUSH');
    try {
      await redis.evalsha(sha, 1, 'labflow:hello');
    } catch (err) {
      console.log('After SCRIPT FLUSH -&gt; EVALSHA threw:', err.message);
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

cat &gt; 03-lua-fixed.mjs &lt;&lt;'EOF'
// Task 3 Starter: 03-lua-fixed.mjs
// Hoàn thành TODO 1–4: luật chuyển kiểu sạch, EVALSHA+NOSCRIPT fallback, 3 script chuẩn và giải cứu SCRIPT KILL
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết evalCached(redis, cacheMap, name, script, keys, args)
// - Nếu cacheMap chưa có SHA cho &#96;name&#96;, gọi redis.script('LOAD', script) và lưu vào cacheMap.
// - Gọi redis.evalsha(sha, keys.length, ...keys, ...args).
// - Nếu gặp lỗi có chữ 'NOSCRIPT' trong err.message:
//   gọi lại redis.eval(script, keys.length, ...keys, ...args) (lùi về EVAL sẽ nạp lại vào máy chủ),
//   và trả về { value, recoveredFromNoScript: true }.
// - Ngược lại trả về { value, recoveredFromNoScript: false }.
export async function evalCached(redis, cacheMap, name, script, keys, args) {
  throw new Error('TODO 1: implement evalCached with NOSCRIPT fallback');
}

// TODO 2: Viết 2 script Lua chuẩn (KHÔNG ghép tên khoá bên trong script; mọi khoá qua KEYS):
// A. CLAMPED_CART_DEC_LUA:
//    KEYS[1] = khoá hash giỏ mượn, ARGV[1] = mã thiết bị (field), ARGV[2] = delta (âm hoặc dương).
//    Chạy HINCRBY KEYS[1] ARGV[1] tonumber(ARGV[2]).
//    Nếu kết quả &lt;= 0 -&gt; HDEL KEYS[1] ARGV[1] và trả 0. Ngược lại trả kết quả mới.
export const CLAMPED_CART_DEC_LUA = &#96;-- TODO 2A&#96;;

// B. TOKEN_BUCKET_LUA:
//    KEYS[1] = khoá hash gáo token
//    ARGV[1] = capacity, ARGV[2] = refillPerSec (có thể là số thực, vd 0.5),
//    ARGV[3] = nowMs (truyền từ ngoài để kiểm thử được!), ARGV[4] = cost (vd 1)
//    - Đọc tokens, ts từ HMGET KEYS[1] 'tokens' 'ts'.
//    - Nếu chưa tồn tại -&gt; tokens = capacity, ts = nowMs.
//    - Tính tokens = math.min(capacity, tokens + math.max(0, (nowMs - ts) / 1000) * refillPerSec).
//    - Nếu tokens &gt;= cost: trừ cost, HSET tokens &amp; ts, PEXPIRE 60000, trả { 1, tostring(tokens) }.
//    - Ngược lại: giữ nguyên tokens (đã nạp), HSET tokens &amp; ts, PEXPIRE 60000, trả { 0, tostring(tokens) }.
export const TOKEN_BUCKET_LUA = &#96;-- TODO 2B&#96;;

// TODO 3: Viết script SAFE_PCALL_INCR_LUA dùng redis.pcall('INCR', KEYS[1]).
// Nếu ok.err tồn tại -&gt; trả về 'handled: ' .. ok.err. Ngược lại trả về ok.
export const SAFE_PCALL_INCR_LUA = &#96;-- TODO 3&#96;;

// TODO 4: Viết rescueStuckScript(port)
// - Mở 2 kết nối: victim và rescuer.
// - Lưu busy-reply-threshold cũ, đặt CONFIG SET busy-reply-threshold 200.
// - Trên victim, khởi chạy EVAL "while true do end" 0 (KHÔNG await ngay; nhớ gắn .catch để bắt lỗi killed).
// - Đợi 300ms để vượt ngưỡng 200ms.
// - Trên rescuer, thử gọi GET labflow:any -&gt; bắt lỗi BUSY (ghi busyErr).
// - Trên rescuer, gọi SCRIPT KILL -&gt; ghi killReply ('OK').
// - Đợi victim settled (ghi victimErr), kiểm tra rescuer.ping() === 'PONG'.
// - Khôi phục busy-reply-threshold về giá trị cũ và đóng 2 kết nối trong finally.
// - Trả về { busyErr, killReply, victimErr, pingAfter }.
export async function rescueStuckScript(port) {
  throw new Error('TODO 4: implement rescueStuckScript');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Clean Lua type conversions + protocol replies ===');
    const floatStr = await redis.eval('return tostring(4.8)', 0);
    const boolInt = await redis.eval('if tonumber(ARGV[1]) &lt; tonumber(ARGV[2]) then return 1 else return 0 end', 0, '10', '9');
    const packed = await redis.eval('local t = {}; table.insert(t, 1); table.insert(t, 2); table.insert(t, 4); return t', 0);
    const absentSafe = await redis.eval("return tonumber(redis.call('GET', KEYS[1]) or 0)", 1, 'labflow:absent:stock');
    const customOk = await redis.eval("return { ok = 'RESERVED' }", 0);
    let customErr = '';
    try {
      await redis.eval("return { err = 'ERR_OUT_OF_STOCK' }", 0);
    } catch (e) {
      customErr = e.message;
    }
    console.log('floatStr=%s | cmp("10"&lt;"9")=%d | packed=%s | absent=%d | ok=%s | err=%s',
      floatStr, boolInt, JSON.stringify(packed), absentSafe, customOk, customErr);

    console.log('&#92;n=== 2. EVALSHA with automatic NOSCRIPT fallback ===');
    const shaCache = new Map();
    const getScript = "return redis.call('GET', KEYS[1])";
    await redis.set('labflow:hello', 'world');
    const first = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    await redis.script('FLUSH');
    const afterFlush = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    console.log('Before flush:', JSON.stringify(first));
    console.log('After SCRIPT FLUSH:', JSON.stringify(afterFlush));

    console.log('&#92;n=== 3. Three production Lua scripts ===');
    // 3A. Clamped cart decrement
    await redis.hset('labflow:cart:sv1', 'esp32', '2');
    const c1 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-1');
    const c2 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-5');
    const fieldExists = await redis.hexists('labflow:cart:sv1', 'esp32');
    console.log('Clamped cart -&gt; after -1: %d | after -5: %d | fieldExists: %d', c1, c2, fieldExists);

    // 3B. Deterministic token bucket returning float as string
    const tb1 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '1000', '1');
    const tb2 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '1');
    const tb3 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '4');
    console.log('Token bucket -&gt; t=1000 cost 1: %s | t=2000(+0.5) cost 1: %s | t=2000 cost 4: %s',
      JSON.stringify(tb1), JSON.stringify(tb2), JSON.stringify(tb3));

    // 3C. redis.pcall catches expected error cleanly
    await redis.set('labflow:badint', 'not-a-number');
    const pcallRes = await redis.eval(SAFE_PCALL_INCR_LUA, 1, 'labflow:badint');
    console.log('pcall result:', pcallRes);

    console.log('&#92;n=== 4. Rescue runaway read-only script with SCRIPT KILL ===');
    const rescued = await rescueStuckScript(PORT);
    console.log('BUSY error:', rescued.busyErr);
    console.log('SCRIPT KILL:', rescued.killReply, '| victimErr:', rescued.victimErr, '| PING after:', rescued.pingAfter);
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 04-functions-buggy.mjs &lt;&lt;'EOF'
// Task 4 Incident: 04-functions-buggy.mjs
// Tái hiện 4 lỗi khi chuyển từ EVAL sang Redis Functions (Bài 7.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    // 1. Quên dòng shebang #!lua name=... ở dòng đầu
    console.log('=== 1. Missing shebang line ===');
    try {
      await redis.call('FUNCTION', 'LOAD', "redis.register_function('bad', function(keys, args) return 1 end)");
    } catch (err) {
      console.log('Missing shebang -&gt;', err.message);
    }

    // 2. Dùng biến toàn cục KEYS/ARGV kiểu EVAL bên trong Function (phải dùng tham số keys, args)
    console.log('&#92;n=== 2. Using EVAL globals KEYS/ARGV inside a Function ===');
    const badGlobalsLib = &#96;#!lua name=bad_globals
redis.register_function('read_bad', function()
  return redis.call('GET', KEYS[1])
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    await redis.set('labflow:stock:esp32', '10');
    try {
      await redis.call('FCALL', 'read_bad', 1, 'labflow:stock:esp32');
    } catch (err) {
      console.log('Calling bad_globals.read_bad -&gt;', err.message.split('&#92;n')[0]);
    }

    // 3. Nạp lại cùng tên thư viện mà quên cờ REPLACE
    console.log('&#92;n=== 3. FUNCTION LOAD without REPLACE on existing library ===');
    try {
      await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    } catch (err) {
      console.log('Duplicate LOAD without REPLACE -&gt;', err.message);
    }

    // 4. Gọi FCALL_RO trên hàm không khai báo cờ no-writes
    console.log('&#92;n=== 4. FCALL_RO on a function without no-writes flag ===');
    const writeLib = &#96;#!lua name=bad_ro
redis.register_function('reserve_only', function(keys, args)
  return redis.call('DECRBY', keys[1], tonumber(args[1]))
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', writeLib);
    try {
      await redis.call('FCALL_RO', 'reserve_only', 1, 'labflow:stock:esp32', '2');
    } catch (err) {
      console.log('FCALL_RO on write function -&gt;', err.message);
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

cat &gt; 04-functions-fixed.mjs &lt;&lt;'EOF'
// Task 4 Starter: 04-functions-fixed.mjs
// Hoàn thành TODO 1–4: kiểm sàn Redis 7.0+, nạp thư viện labflow_inv, FCALL/FCALL_RO, DUMP/RESTORE
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết mã thư viện Lua LABFLOW_INV_LIB với shebang &#96;#!lua name=labflow_inv&#96;
// Đăng ký 2 hàm (nhận tham số thường &#96;(keys, args)&#96;):
// 1. &#96;reserve_kit&#96;:
//    keys[1] = khoá tồn kho (string số nguyên), keys[2] = khoá hash các đơn đã giữ
//    args[1] = số lượng cần giữ, args[2] = mã đơn (vd 'order:88')
//    - Đọc stock = tonumber(redis.call('GET', keys[1]) or 0), qty = tonumber(args[1])
//    - Nếu stock &lt; qty -&gt; trả về { err = 'ERR_INSUFFICIENT_STOCK' }
//    - Ngược lại: DECRBY keys[1] qty, HSET keys[2] args[2] qty, trả về stock - qty.
// 2. &#96;peek_kit&#96; (dùng dạng bảng với &#96;function_name&#96;, &#96;callback&#96;, &#96;description&#96;, &#96;flags = { 'no-writes' }&#96;):
//    keys[1] = khoá tồn kho -&gt; trả về redis.call('GET', keys[1]) or '0'.
export const LABFLOW_INV_LIB = &#96;-- TODO 1&#96;;

// TODO 2: Viết assertFunctionsSupported(redis)
// - Đọc &#96;INFO server&#96;, trích &#96;redis_version&#96; (vd "8.2.2" hoặc "7.4.0").
// - Kiểm major &gt;= 7; nếu &lt; 7 thì ném Error rõ ràng (fail loud, KHÔNG lùi sang mã không nguyên tử).
// - Gọi &#96;COMMAND INFO fcall&#96;; nếu không có phần tử hợp lệ -&gt; ném Error "FCALL command unavailable".
// - Trả về { redisVersion, fcallSupported: true }.
export async function assertFunctionsSupported(redis) {
  throw new Error('TODO 2: implement assertFunctionsSupported');
}

// TODO 3: Viết backupAndRestoreFunctions(redis)
// - Gọi &#96;redis.callBuffer('FUNCTION', 'DUMP')&#96; để lấy Buffer nhị phân nguyên vẹn.
// - Xoá sạch toàn bộ thư viện hiện có bằng &#96;redis.call('FUNCTION', 'FLUSH')&#96;.
// - Khôi phục lại từ Buffer bằng &#96;redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE')&#96;.
// - Trả về { dumpBytes: dumpBuf.length, restoreReply }.
export async function backupAndRestoreFunctions(redis) {
  throw new Error('TODO 3: implement backupAndRestoreFunctions');
}

// TODO 4: Viết chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {})
// - Nếu !supportsFunctions -&gt; trả 'EVAL' (hoặc cảnh báo môi trường khoá Functions).
// - Nếu sharedAcrossServices -&gt; trả 'REDIS_FUNCTIONS' (nhiều dịch vụ phụ thuộc, cần tên/phiên bản/tồn tại trong RDB).
// - Ngược lại -&gt; trả 'EVAL' (script riêng 1 dịch vụ, thư viện khách tự lo SHA/NOSCRIPT).
export function chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {}) {
  throw new Error('TODO 4: implement chooseProgrammability');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    console.log('=== 1. Version &amp; COMMAND INFO gate (fail loud) ===');
    const envCheck = await assertFunctionsSupported(redis);
    console.log('Redis supports Functions:', envCheck.fcallSupported, '| major &gt;= 7:', Number(envCheck.redisVersion.split('.')[0]) &gt;= 7);

    console.log('&#92;n=== 2. Load library labflow_inv &amp; inspect metadata ===');
    const libName = await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const list = await redis.call('FUNCTION', 'LIST', 'LIBRARYNAME', 'labflow_inv');
    const stats = await redis.call('FUNCTION', 'STATS');
    const engineIdx = stats.indexOf('engines');
    const luaStats = stats[engineIdx + 1][1];
    console.log('Loaded library:', libName, '| list count:', list.length, '| stats:', JSON.stringify(luaStats));

    console.log('&#92;n=== 3. FCALL write vs FCALL_RO read-only contract ===');
    await redis.set('labflow:stock:esp32', '10');
    const rem1 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '3', 'order:88');
    const peek1 = await redis.call('FCALL_RO', 'peek_kit', 1, 'labflow:stock:esp32');
    const reserved = await redis.hgetall('labflow:reserved:esp32');
    let roWriteErr = '';
    try {
      await redis.call('FCALL_RO', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '1', 'order:89');
    } catch (e) {
      roWriteErr = e.message;
    }
    let overbookErr = '';
    try {
      await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '20', 'order:90');
    } catch (e) {
      overbookErr = e.message;
    }
    console.log('After reserve 3 -&gt; remaining=%d | FCALL_RO peek=%s | reserved=%s', rem1, peek1, JSON.stringify(reserved));
    console.log('FCALL_RO on write fn:', roWriteErr);
    console.log('Overbook error:', overbookErr);

    console.log('&#92;n=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===');
    await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const mig = await backupAndRestoreFunctions(redis);
    const rem2 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '2', 'order:91');
    console.log(&#96;DUMP bytes &gt; 0: &#36;{mig.dumpBytes &gt; 0} | RESTORE: &#36;{mig.restoreReply} | FCALL after restore -&gt; remaining=&#36;{rem2}&#96;);

    console.log('&#92;n=== 5. EVAL vs Functions decision matrix ===');
    console.log('Single service, 5-line unlock:', chooseProgrammability({ sharedAcrossServices: false, supportsFunctions: true }));
    console.log('3 services sharing inventory:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: true }));
    console.log('Managed Redis without Functions:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: false }));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 05-lock-fencing-buggy.mjs &lt;&lt;'EOF'
// Task 5 Incident: 05-lock-fencing-buggy.mjs
// Tái hiện 2 sự cố kinh điển của khoá phân tán (Bài 7.5):
// (1) DEL trơn xoá nhầm khoá người khác, (2) GC pause khiến khoá hết hạn và ghi đè dữ liệu mới
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Khoá một máy viết SAI: nhả bằng DEL trơn
const RELEASE_LUA_SAFE = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. BUG: DEL trơn xoá nhầm khoá của Worker B -&gt; Worker C chui vào cùng B
    console.log('=== 1. Plain DEL steals Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const gotA = await redis.set(lockKey, 'worker-A', 'PX', 180, 'NX');
    console.log('t=0ms   Worker A acquire:', gotA);

    await sleep(230); // Worker A chạy chậm quá TTL 180ms -&gt; khoá tự hết hạn
    const gotB = await redis.set(lockKey, 'worker-B', 'PX', 500, 'NX');
    console.log('t=230ms Worker B acquire (after A expired):', gotB);

    // Worker A làm xong muộn và gọi DEL trơn trong finally!
    await redis.del(lockKey);
    console.log('t=240ms Worker A ran plain DEL -&gt; holder now:', await redis.get(lockKey));

    // Worker C giành khoá ngay trong lúc Worker B vẫn đang làm việc!
    const gotC = await redis.set(lockKey, 'worker-C', 'PX', 500, 'NX');
    console.log('t=250ms Worker C acquire while B still running:', gotC, '(BOTH B &amp; C IN CRITICAL SECTION!)');

    // 2. BUG: Kể cả khi dùng Lua nhả đúng, nhịp dừng GC &gt; TTL vẫn cho A ghi đè dữ liệu mới của B!
    console.log('&#92;n=== 2. Process pause (GC stall) breaks TTL lock even WITH safe Lua release ===');
    const dbRow = { bookingId: 'BK-77', payload: 'init' };
    const key2 = 'labflow:lock:booking:BK-77';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();

    await redis.set(key2, tokA, 'PX', 150, 'NX');
    console.log('t=0ms   Worker A acquired lock (TTL 150ms), then freezes in GC pause...');
    await sleep(210); // GC pause 210ms &gt; TTL 150ms

    const bOk = await redis.set(key2, tokB, 'PX', 500, 'NX');
    console.log('t=210ms Worker B acquired lock:', bOk);
    dbRow.payload = 'approved-by-B';
    console.log('t=220ms Worker B wrote to DB -&gt;', dbRow.payload);

    // Worker A tỉnh lại, tin rằng mình vẫn giữ khoá, ghi thẳng xuống DB không có fencing token!
    dbRow.payload = 'stale-overwrite-by-A';
    const aRel = await redis.eval(RELEASE_LUA_SAFE, 1, key2, tokA);
    console.log('t=240ms Worker A woke up, overwrote DB -&gt;', dbRow.payload, '| Lua release returned:', aRel);
    console.log('Final DB row CORRUPTED:', JSON.stringify(dbRow));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-lock-fencing-fixed.mjs &lt;&lt;'EOF'
// Task 5 Starter: 05-lock-fencing-fixed.mjs
// Hoàn thành TODO 1–4: khoá Lua an toàn, watchdog tự dừng khi mất khoá, fencing token, và lặp-lại-vô-hại
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// TODO 1: Viết 3 script Lua chuẩn cho khoá phân tán:
// A. ACQUIRE_FENCED_LUA:
//    KEYS[1] = lockKey, KEYS[2] = fenceKey (KHÔNG đặt TTL cho fenceKey!), ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu SET KEYS[1] ARGV[1] NX PX ARGV[2] thành công -&gt; tăng và trả INCR KEYS[2] (số fence &gt; 0).
//    Ngược lại -&gt; trả 0.
export const ACQUIRE_FENCED_LUA = &#96;-- TODO 1A&#96;;

// B. RELEASE_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả DEL KEYS[1]. Ngược lại -&gt; trả 0.
export const RELEASE_LOCK_LUA = &#96;-- TODO 1B&#96;;

// C. EXTEND_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả PEXPIRE KEYS[1] ARGV[2]. Ngược lại -&gt; trả 0.
export const EXTEND_LOCK_LUA = &#96;-- TODO 1C&#96;;

// TODO 2: Viết hàm runWithWatchdog(redis, name, ttlMs, workFn)
// - Tên khoá BẮT BUỘC khớp harness bên dưới:
//   + lockKey = &#96;labflow:lock:&#36;{name}&#96;
//   + fenceKey = &#96;&#36;{lockKey}:fence&#96; (KHÔNG được đặt TTL cho fenceKey để bộ đếm tăng đơn điệu mãi!)
// - Giành khoá bằng ACQUIRE_FENCED_LUA (token = crypto.randomUUID()). Nếu fence === 0 -&gt; trả { acquired: false }.
// - Tạo AbortController; đặt setInterval mỗi Math.max(20, Math.floor(ttlMs / 3)) ms gọi EXTEND_LOCK_LUA.
//   + Nếu EXTEND trả 1 -&gt; tăng biến extensions.
//   + Nếu EXTEND trả 0 -&gt; ĐÃ MẤT KHOÁ! gọi controller.abort(new Error('lock lost')) và clearInterval ngay!
// - Gọi await workFn({ fence, token, signal: controller.signal }).
// - Trong finally: clearInterval và nhả khoá bằng RELEASE_LOCK_LUA (bỏ qua nếu trả 0).
// - Trả về { acquired: true, fence, extensions, value }.
export async function runWithWatchdog(redis, name, ttlMs, workFn) {
  throw new Error('TODO 2: implement runWithWatchdog');
}

// TODO 3: Viết lớp FencedStore mô phỏng bảng DB kiểm mã hàng rào (WHERE fence &lt; newFence)
// - write(id, value, fence): nếu bản ghi hiện tại có existing.fence &gt;= fence -&gt; KHÔNG ghi đè,
//   trả { accepted: false, reason: 'STALE_FENCE', currentFence: existing.fence }.
//   Ngược lại -&gt; lưu { value, fence } và trả { accepted: true, fence }.
// - read(id): trả bản ghi hiện tại hoặc null.
export class FencedStore {
  constructor() {
    this.rows = new Map();
  }
  write(id, value, fence) {
    throw new Error('TODO 3: implement FencedStore.write');
  }
  read(id) {
    return this.rows.get(id) ?? null;
  }
}

// TODO 4: Viết sendNotificationIdempotent(redis, eventId)
// Không cần khoá phân tán! Dùng khoá riêng cho từng sự kiện:
//   SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600
//   (redis.set(&#96;labflow:sent:&#36;{eventId}&#96;, '1', 'EX', 3600, 'NX'))
// Vì sao không dùng một Set chung + EXPIRE? Vì EXPIRE bị làm mới ở mỗi lần gọi — khi có tải đều,
// Set chung không bao giờ hết hạn, phình mãi và kéo trượt cửa sổ chống trùng!
// - Nếu SET trả 'OK' -&gt; lần đầu thấy -&gt; trả { sent: true, duplicate: false }.
// - Nếu SET trả null -&gt; đã gửi trong cửa sổ 3600s -&gt; trả { sent: false, duplicate: true }.
export async function sendNotificationIdempotent(redis, eventId) {
  throw new Error('TODO 4: implement sendNotificationIdempotent');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Safe Lua release prevents stealing Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const fenceKey = 'labflow:lock:export-report:fence';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();
    const tokC = crypto.randomUUID();
    const fA = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokA, '160');
    await sleep(210); // A expired
    const fB = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokB, '600');
    const lateReleaseA = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokA);
    const fC = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokC, '600');
    const relB = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokB);
    console.log('fA=%d, fB=%d | late A release=%d (0=blocked) | C while B active=%d (0=blocked) | B release=%d',
      fA, fB, lateReleaseA, fC, relB);

    console.log('&#92;n=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===');
    const okRun = await runWithWatchdog(redis, 'nightly-sync', 180, async ({ fence, signal }) =&gt; {
      await sleep(290); // dài hơn TTL 180ms nhưng watchdog tự gia hạn
      return { finished: !signal.aborted, fence };
    });
    console.log('Long job with watchdog -&gt; acquired=%s, extensions&gt;=2:%s, value=%s',
      okRun.acquired, okRun.extensions &gt;= 2, JSON.stringify(okRun.value));

    let abortedReason = '';
    try {
      await runWithWatchdog(redis, 'stolen-job', 180, async ({ signal }) =&gt; {
        // Giả lập sự cố: khoá bị mất và worker khác chiếm lấy giữa chừng
        await redis.set('labflow:lock:stolen-job', 'other-worker-token', 'PX', 1000);
        await new Promise((resolve, reject) =&gt; {
          const t = setTimeout(resolve, 400);
          signal.addEventListener('abort', () =&gt; {
            clearTimeout(t);
            reject(signal.reason);
          });
        });
      });
    } catch (err) {
      abortedReason = err.message;
    }
    console.log('Watchdog abort on lost lock -&gt;', abortedReason);

    console.log('&#92;n=== 3. Fencing token stops stale write after GC pause ===');
    const store = new FencedStore();
    const k3 = 'labflow:lock:booking:BK-77';
    const fk3 = 'labflow:lock:booking:BK-77:fence';
    const fence1 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-A', '140');
    await sleep(190); // A dính GC pause quá TTL 140ms
    const fence2 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-B', '600');
    const writeB = store.write('BK-77', 'approved-by-B', fence2);
    const writeA = store.write('BK-77', 'stale-overwrite-by-A', fence1);
    console.log('Worker B write (fence=%d): %s', fence2, JSON.stringify(writeB));
    console.log('Worker A stale write (fence=%d): %s', fence1, JSON.stringify(writeA));
    console.log('Final DB row INTACT:', JSON.stringify(store.read('BK-77')));

    console.log('&#92;n=== 4. Idempotency replaces lock for duplicate-safe actions ===');
    const n1 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    const n2 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    console.log('Call 1:', JSON.stringify(n1), '| Call 2 (duplicate):', JSON.stringify(n2));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Task 6 Incident PR Audit (Starter): 06-incident-pr-audit.mjs
// Một PR gấp lúc 2 giờ sáng gom 4 lỗi chương 7 âm thầm.
// Chạy thử để thấy 0/4 passed, sau đó sửa 4 hàm (TODO 1–4) để đạt 4/4 passed!
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// BUG 1 (Bài 7.1): Nuốt lỗi runtime bên trong MULTI/EXEC
// TODO 1: Kiểm từng phần tử [err, val] trong replies; nếu có bất kỳ err nào thì trả { ok: false, errors }
// ============================================================================
async function submitBookingBatch(redis, qtyKey, badCounterKey, orderKey) {
  const replies = await redis
    .multi()
    .decr(qtyKey)
    .incr(badCounterKey) // lỗi runtime nếu badCounterKey chứa chuỗi
    .set(orderKey, 'ok')
    .exec();
  // BUG: chỉ kiểm replies !== null!
  if (replies !== null) return { ok: true, errors: [] };
  return { ok: false, errors: ['ABORTED'] };
}

// ============================================================================
// BUG 2 (Bài 7.2): Quên UNWATCH khi bỏ ghi làm rò rỉ phép canh trên kết nối
// TODO 2: WATCH trước khi đọc; nếu số dư &lt; amount phải gọi UNWATCH trước khi return!
// ============================================================================
async function reserveCreditsWatch(client, key, amount) {
  const cur = Number((await client.get(key)) ?? 0); // BUG: đọc TRƯỚC WATCH
  await client.watch(key);
  if (cur &lt; amount) {
    // BUG: quên await client.unwatch()!
    return { ok: false, reason: 'INSUFFICIENT' };
  }
  const res = await client.multi().decrby(key, amount).exec();
  return res !== null ? { ok: true } : { ok: false, reason: 'CONFLICT' };
}

// ============================================================================
// BUG 3 (Bài 7.3): Ba lỗi Lua gộp chung — ghép khoá trong script, quên or 0, cắt cụt số thực &amp; trả false
// TODO 3: Truyền khoá qua KEYS[1] bằng redis.eval(script, 1, 'labflow:credit:' + userId, String(rateFloat))
//         (rateFloat là ARGV[1]). Dùng local cur = tonumber(redis.call('GET', KEYS[1]) or 0).
//         - Nếu khoá vắng mặt hoặc cur &lt; 1 -&gt; trả { 0, '0' } (0 = không đủ tín dụng).
//         - Ngược lại -&gt; tính refund = cur * tonumber(ARGV[1]) và trả { 1, tostring(refund) } (1 = hợp lệ).
// ============================================================================
async function computeRefundLua(redis, userId, rateFloat) {
  const badScript = &#96;
    local k = 'labflow:credit:' .. ARGV[1]
    local cur = tonumber(redis.call('GET', k))
    if cur &lt; 1 then return false end
    local refund = cur * tonumber(ARGV[2])
    return refund
  &#96;;
  return await redis.eval(badScript, 0, userId, String(rateFloat));
}

// ============================================================================
// BUG 4 (Bài 7.5): Nhả khoá bằng DEL trơn + ghi xuống DB không kiểm fencing token
// TODO 4: Dùng lại ACQUIRE_FENCED_LUA và RELEASE_LOCK_LUA ở Nhiệm vụ 5:
//         - acquireLock: lockKey = &#96;labflow:prlock:&#36;{name}&#96;, fenceKey = &#96;labflow:prlock:&#36;{name}:fence&#96;
//           (khoá fence là một khoá riêng, KHÔNG đặt TTL, tăng INCR KEYS[2] trong cùng script Lua khi SET NX PX thành công).
//         - releaseLock: nhả bằng Lua so token trước khi DEL.
//         - writeResource: từ chối ghi nếu existing &amp;&amp; existing.fence &gt;= fence ({ accepted: false, reason: 'STALE_FENCE' }).
// ============================================================================
async function acquireLock(redis, name, ttlMs) {
  const token = crypto.randomUUID();
  const ok = await redis.set(&#96;labflow:prlock:&#36;{name}&#96;, token, 'PX', ttlMs, 'NX');
  if (!ok) return null;
  return { token, fence: 0 }; // BUG: không có fencing token
}

async function releaseLock(redis, name, token) {
  // BUG: DEL trơn xoá nhầm khoá của worker khác!
  return await redis.del(&#96;labflow:prlock:&#36;{name}&#96;);
}

function writeResource(store, id, value, fence) {
  // BUG: không kiểm fence -&gt; cho phép worker bị khựng ghi đè dữ liệu mới!
  store.set(id, { value, fence });
  return { accepted: true };
}

// ============================================================================
// HARNESS KIỂM TOÁN (KHÔNG SỬA PHẦN DƯỚI NÀY)
// ============================================================================
async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1: MULTI phải phát hiện lỗi runtime ở lệnh thứ 2
    await redis.set('pr:qty', '5');
    await redis.set('pr:bad', 'not-int');
    const c1 = await submitBookingBatch(redis, 'pr:qty', 'pr:bad', 'pr:order:1');
    const ok1 = c1.ok === false &amp;&amp; c1.errors.length === 1;
    console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (7.1 MULTI runtime error): ok=&#36;{c1.ok}, errors=&#36;{c1.errors.length}&#96;);
    if (ok1) passed++;

    // Check 2: WATCH phải UNWATCH khi bỏ ghi để không phá giao dịch kế tiếp trên cùng kết nối
    await redis.set('pr:wallet', '10');
    await redis.set('pr:other', 'v0');
    const r2 = await reserveCreditsWatch(redis, 'pr:wallet', 99);
    await peer.incr('pr:wallet'); // bên ngoài sửa pr:wallet
    const unrelated = await redis.multi().set('pr:other', 'v1').exec();
    const ok2 = r2.ok === false &amp;&amp; unrelated !== null &amp;&amp; (await redis.get('pr:other')) === 'v1';
    console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=&#36;{!r2.ok}, unrelatedCommitted=&#36;{unrelated !== null}&#96;);
    if (ok2) passed++;

    // Check 3: Lua phải xử lý khoá vắng mặt (trả [0, "0"]) và giữ nguyên số thực "3.75" qua KEYS[1]
    let c3Missing, c3Float;
    try {
      c3Missing = await computeRefundLua(redis, 'absent-user', 0.75);
      await redis.set('labflow:credit:u42', '5');
      c3Float = await computeRefundLua(redis, 'u42', 0.75);
    } catch (e) {
      c3Missing = e.message;
    }
    const ok3 =
      Array.isArray(c3Missing) &amp;&amp; c3Missing[0] === 0 &amp;&amp;
      Array.isArray(c3Float) &amp;&amp; c3Float[0] === 1 &amp;&amp; Number(c3Float[1]) === 3.75;
    console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (7.3 Lua types &amp; KEYS): missing=&#36;{JSON.stringify(c3Missing)}, float=&#36;{JSON.stringify(c3Float)}&#96;);
    if (ok3) passed++;

    // Check 4: Lua release không xoá khoá của B + fencing token chặn lượt ghi cũ của A
    const store = new Map();
    const lockA = await acquireLock(redis, 'job1', 120);
    await sleep(170); // A hết hạn
    const lockB = await acquireLock(redis, 'job1', 500);
    const lateDel = await releaseLock(redis, 'job1', lockA.token);
    const holderAfterLateDel = await redis.get('labflow:prlock:job1');
    const wB = writeResource(store, 'doc1', 'fresh-from-B', lockB.fence);
    const wA = writeResource(store, 'doc1', 'stale-from-A', lockA.fence);
    const ok4 =
      lateDel === 0 &amp;&amp;
      holderAfterLateDel === lockB.token &amp;&amp;
      wB.accepted === true &amp;&amp;
      wA.accepted === false &amp;&amp;
      store.get('doc1')?.value === 'fresh-from-B';
    console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (7.5 Lua release + fence): lateDel=&#36;{lateDel}, holderIntact=&#36;{holderAfterLateDel === lockB.token}, staleRejected=&#36;{!wA.accepted}, final=&#36;{store.get('doc1')?.value}&#96;);
    if (ok4) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">MULTI limits</span><span class="lz-d">Reproduce no-rollback, <code>EXECABORT</code>, and read-before-<code>MULTI</code>; inspect replies and split <code>multi</code> vs <code>pipeline</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">WATCH &amp; hot keys</span><span class="lz-d">Fix <code>WATCH</code>/<code>UNWATCH</code> leaks, build multi-key transfer, and benchmark <code>WATCH</code> collapse vs Lua.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Lua mastery</span><span class="lz-d">Beat all 5 type traps, handle <code>NOSCRIPT</code>, ship 3 production scripts, and rescue with <code>SCRIPT KILL</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Redis Functions</span><span class="lz-d">Gate on Redis 7.0+, load <code>labflow_inv</code>, test <code>FCALL_RO</code>, and migrate via <code>DUMP/RESTORE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fenced locks</span><span class="lz-d">Ship Lua unlock, aborting watchdog, monotonic fencing token, and lock-free idempotency.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">2 AM PR audit</span><span class="lz-d">Diagnose and fix 4 silent Chapter 7 bugs in a staging PR: <code>0/4</code> &rarr; <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — MULTI/EXEC: prove no rollback, catch per-command errors, and separate MULTI from pipeline</h4>
<p><strong>Why this step:</strong> Developers arriving from PostgreSQL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1</a>) assume <code>MULTI/EXEC</code> rolls back on error. In reality, Redis guarantees only isolation — zero interleaving between queued commands — and explicitly refuses to roll back runtime errors (<a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Lesson 7.1</a>; compare with <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Lesson 1.4 Pipeline</a>). Worse, <code>ioredis</code> resolves <code>.exec()</code> with an array of <code>[err, val]</code> tuples instead of throwing on runtime errors, so naive code silently ignores partial corruption.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>01-multi-buggy.mjs</code> to watch all three failures live: a mid-batch <code>INCR</code> on a string fails while command 1 (<code>DECR</code>) and command 3 (<code>SET</code>) still commit; a queue-time arity error triggers <code>EXECABORT</code> leaving data untouched; and reading stock before <code>MULTI</code> lets two concurrent students drive Pi 5 stock to <code>-1</code>.</li>
  <li>Save <code>01-multi-fixed.mjs</code> and implement <code>TODO 1–4</code>: write <code>inspectMultiReplies</code> to inspect every <code>[err, val]</code> element, isolate session creation + TTL in <code>multi()</code>, batch three independent dashboard reads in <code>pipeline()</code>, and cancel queued work cleanly with <code>DISCARD</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 1 Incident: 01-multi-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi hiểu nhầm MULTI/EXEC như giao dịch SQL (Bài 7.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const rival = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Lỗi lúc chạy (runtime error): KHÔNG có quay lui, kết quả nửa vời bị nuốt
    console.log('=== 1. Runtime error inside MULTI (no rollback) ===');
    await redis.set('labflow:kit:esp32:status', 'ready'); // chuỗi, KHÔNG phải số nguyên
    await redis.set('labflow:kit:esp32:qty', '10');

    const replies = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')         // lệnh 1: OK (10 -&gt; 9)
      .incr('labflow:kit:esp32:status')      // lệnh 2: LỖI lúc chạy (không phải số nguyên!)
      .set('labflow:order:901', 'confirmed') // lệnh 3: VẪN CHẠY dù lệnh 2 hỏng!
      .exec();

    // BUG: chỉ kiểm replies !== null, quên duyệt từng phần tử [err, val]
    console.log('Naive check (replies !== null):', replies !== null ? 'TREATED AS SUCCESS' : 'ABORTED');
    console.log('Raw replies errors:', replies.map(([err]) =&gt; (err ? err.message : 'OK')));
    console.log('After partial failure -&gt; qty=%s, order=%s',
      await redis.get('labflow:kit:esp32:qty'),
      await redis.get('labflow:order:901'));

    // 2. Lỗi lúc xếp hàng (queue-time error): EXECABORT huỷ cả khối
    console.log('&#92;n=== 2. Queue-time syntax/arity error (EXECABORT) ===');
    await redis.set('labflow:before:abort', 'unchanged');
    try {
      await redis
        .multi()
        .set('labflow:before:abort', 'mutated')
        .call('SET', 'labflow:missing:value') // sai số tham số lúc xếp hàng
        .exec();
    } catch (err) {
      console.log('EXEC threw:', err.message);
    }
    console.log('After EXECABORT -&gt; labflow:before:abort=%s', await redis.get('labflow:before:abort'));

    // 3. Đọc trước MULTI (check-then-MULTI): cuộc đua trừ âm tồn kho
    console.log('&#92;n=== 3. Read-before-MULTI race (stock goes negative) ===');
    await redis.set('labflow:kit:pi5:stock', '1');

    async function reserveBuggy(client, student) {
      const stock = Number(await client.get('labflow:kit:pi5:stock'));
      if (stock &lt; 1) return { student, ok: false };
      // Khe hở giữa lượt đọc và lệnh MULTI/EXEC
      await new Promise((r) =&gt; setTimeout(r, 25));
      await client
        .multi()
        .decr('labflow:kit:pi5:stock')
        .sadd('labflow:kit:pi5:borrowers', student)
        .exec();
      return { student, ok: true };
    }

    const [r1, r2] = await Promise.all([
      reserveBuggy(redis, 'sv-an'),
      reserveBuggy(rival, 'sv-binh'),
    ]);
    console.log('Concurrent results:', JSON.stringify([r1, r2]));
    console.log('Final stock (NEGATIVE!):', await redis.get('labflow:kit:pi5:stock'));
    console.log('Borrowers:', (await redis.smembers('labflow:kit:pi5:borrowers')).sort());
  } finally {
    await redis.quit();
    await rival.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>node 01-multi-buggy.mjs</code> (captured from real Redis):</strong></p>
<div class="out">=== 1. Runtime error inside MULTI (no rollback) ===
Naive check (replies !== null): TREATED AS SUCCESS
Raw replies errors: [ 'OK', 'ERR value is not an integer or out of range', 'OK' ]
After partial failure -&gt; qty=9, order=confirmed

=== 2. Queue-time syntax/arity error (EXECABORT) ===
EXEC threw: EXECABORT Transaction discarded because of previous errors.
After EXECABORT -&gt; labflow:before:abort=unchanged

=== 3. Read-before-MULTI race (stock goes negative) ===
Concurrent results: [{"student":"sv-an","ok":true},{"student":"sv-binh","ok":true}]
Final stock (NEGATIVE!): -1
Borrowers: [ 'sv-an', 'sv-binh' ]</div>
<p><strong>Starter skeleton (<code>01-multi-fixed.mjs</code> — fill in TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 1 Starter: 01-multi-fixed.mjs
// Hoàn thành TODO 1–4 để kiểm lỗi từng lệnh trong MULTI, dùng DISCARD, và tách đúng pipeline vs MULTI
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết hàm inspectMultiReplies(replies)
// - Nếu replies === null -&gt; trả về { status: 'ABORTED_BY_WATCH', values: [], errors: [] }
// - Duyệt từng cặp [err, val] theo chỉ số i:
//   + Nếu err tồn tại -&gt; thêm { index: i, message: err.message } vào errors
//   + Đẩy val vào values
// - Nếu errors.length &gt; 0 -&gt; trả về { status: 'PARTIAL_FAILURE', values, errors }
// - Ngược lại -&gt; trả về { status: 'OK', values, errors: [] }
export function inspectMultiReplies(replies) {
  throw new Error('TODO 1: implement inspectMultiReplies');
}

// TODO 2: Viết hàm createSessionAtomically(redis, sid, uid, ttlSec)
// Dùng redis.multi() để HSET labflow:sess:&lt;sid&gt; { user: String(uid), role: 'student' }
// VÀ EXPIRE labflow:sess:&lt;sid&gt; ttlSec trong CÙNG một khối cô lập (không bao giờ tồn tại khoá thiếu TTL).
// Kiểm kết quả qua inspectMultiReplies; nếu status !== 'OK' thì ném lỗi.
export async function createSessionAtomically(redis, sid, uid, ttlSec) {
  throw new Error('TODO 2: implement createSessionAtomically');
}

// TODO 3: Viết hàm readDashboardStats(redis, roomId)
// Dùng redis.pipeline() (KHÔNG cần MULTI vì 3 lệnh đọc độc lập) để GET:
//   labflow:views:&lt;roomId&gt;, labflow:likes:&lt;roomId&gt;, labflow:bookings:&lt;roomId&gt;
// Trả về { views: Number(...), likes: Number(...), bookings: Number(...) } (mặc định 0 nếu null).
export async function readDashboardStats(redis, roomId) {
  throw new Error('TODO 3: implement readDashboardStats');
}

// TODO 4: Viết hàm queueThenDiscard(redis, key)
// Dùng một kết nối chuyên biệt (hoặc lệnh thô MULTI / SET / DISCARD trên kết nối hiện tại):
// Gọi redis.call('MULTI'), rồi redis.call('SET', key, 'should-not-commit'),
// rồi quyết định huỷ bằng redis.call('DISCARD'). Trả về kết quả của DISCARD ('OK').
export async function queueThenDiscard(redis, key) {
  throw new Error('TODO 4: implement queueThenDiscard');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Catch runtime errors inside MULTI ===');
    await redis.set('labflow:kit:esp32:status', 'ready');
    await redis.set('labflow:kit:esp32:qty', '10');
    const raw = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')
      .incr('labflow:kit:esp32:status')
      .set('labflow:order:901', 'confirmed')
      .exec();
    const checked = inspectMultiReplies(raw);
    console.log('Status:', checked.status);
    console.log('Errors:', JSON.stringify(checked.errors));
    console.log('Values:', JSON.stringify(checked.values));

    console.log('&#92;n=== 2. MULTI for isolation: session never exists without TTL ===');
    await createSessionAtomically(redis, 's-701', 2026, 1800);
    const sess = await redis.hgetall('labflow:sess:s-701');
    const ttl = await redis.ttl('labflow:sess:s-701');
    console.log('Session:', JSON.stringify(sess), 'TTL_in_range:', ttl &gt; 1700 &amp;&amp; ttl &lt;= 1800);

    console.log('&#92;n=== 3. Pipeline for independent reads (no MULTI overhead needed) ===');
    await redis.mset(
      'labflow:views:A101', '420',
      'labflow:likes:A101', '58',
      'labflow:bookings:A101', '19'
    );
    const stats = await readDashboardStats(redis, 'A101');
    console.log('Dashboard stats:', JSON.stringify(stats));

    console.log('&#92;n=== 4. DISCARD drops queued commands cleanly ===');
    await redis.set('labflow:draft:room', 'original');
    const discardRes = await queueThenDiscard(redis, 'labflow:draft:room');
    console.log('DISCARD reply:', discardRes, '| key value:', await redis.get('labflow:draft:room'));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Expected output of <code>node 01-multi-fixed.mjs</code> after completing TODO 1–4:</strong></p>
<div class="out">=== 1. Catch runtime errors inside MULTI ===
Status: PARTIAL_FAILURE
Errors: [{"index":1,"message":"ERR value is not an integer or out of range"}]
Values: [9,null,"OK"]

=== 2. MULTI for isolation: session never exists without TTL ===
Session: {"user":"2026","role":"student"} TTL_in_range: true

=== 3. Pipeline for independent reads (no MULTI overhead needed) ===
Dashboard stats: {"views":420,"likes":58,"bookings":19}

=== 4. DISCARD drops queued commands cleanly ===
DISCARD reply: OK | key value: original</div>
<p><strong>Done when:</strong> Running <code>01-multi-buggy.mjs</code> prints <code>qty=9, order=confirmed</code>, <code>EXECABORT</code>, and <code>Final stock (NEGATIVE!): -1</code>; running your finished <code>01-multi-fixed.mjs</code> exits <code>0</code> with <code>Status: PARTIAL_FAILURE</code>, <code>Errors</code> containing index <code>1</code>, <code>TTL_in_range: true</code>, <code>{"views":420,"likes":58,"bookings":19}</code>, and <code>DISCARD reply: OK | key value: original</code>.</p>

<h4>Task 2 — WATCH: fix optimistic concurrency loops, stop connection-pool leaks, and benchmark hot-key collapse</h4>
<p><strong>Why this step:</strong> <code>WATCH</code> solves the read-decide-write gap that <code>MULTI</code> cannot express, without holding locks (<a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Lesson 7.2</a>). However, it breaks in two subtle ways in production: forgetting <code>UNWATCH</code> on an early return leaves a stale watch attached to a shared connection, and optimistic concurrency collapses into retry amplification when many clients contend on a single hot key.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>02-watch-buggy.mjs</code> to observe: (1) reading before <code>WATCH</code> driving quota to <code>-1</code>; (2) skipping <code>UNWATCH</code> aborting an unrelated <code>profile:sv9</code> update on the same connection; and (3) what actually counts as a modification on live Redis 7.4+/8.x (read-only <code>GET</code> commits, whereas same-value <code>SET</code>, explicit <code>DEL</code>, and active TTL expiration all abort <code>EXEC</code> with <code>null</code>).</li>
  <li>Save <code>02-watch-fixed.mjs</code> and implement <code>TODO 1–2</code>: build <code>transferQuota</code> (always <code>WATCH</code> both keys first, call <code>UNWATCH</code> when balance is insufficient, retry on <code>null</code> with jittered backoff and a hard cap) and <code>benchmarkHotKey</code> comparing 20 concurrent clients running 25 decrements each via <code>WATCH</code> vs Lua.</li>
</ol>
<pre><code class="language-javascript">// Task 2 Incident: 02-watch-buggy.mjs
// Tái hiện 3 bẫy kinh điển của WATCH (Bài 7.2): đọc trước WATCH, rò rỉ UNWATCH, và "cái gì tính là đã đổi"
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const connA = new Redis({ host: '127.0.0.1', port: PORT });
  const connB = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await connA.flushdb();

    // 1. BUG: Đọc TRƯỚC khi WATCH -&gt; cửa sổ race lọt qua không bị phát hiện
    console.log('=== 1. Read BEFORE WATCH misses concurrent write ===');
    await connA.set('labflow:quota:slot1', '1');
    const seenByA = Number(await connA.get('labflow:quota:slot1')); // Đọc trước!
    // Conn B chen vào giảm xuống 0 TRƯỚC khi Conn A kịp WATCH
    await connB.decr('labflow:quota:slot1');
    await connA.watch('labflow:quota:slot1'); // Muộn rồi!
    const res1 = seenByA &gt;= 1
      ? await connA.multi().decr('labflow:quota:slot1').exec()
      : null;
    console.log('A saw=%d, EXEC returned=%s, final quota=%s (NEGATIVE!)',
      seenByA, res1 === null ? 'null' : JSON.stringify(res1.map(([, v]) =&gt; v)),
      await connA.get('labflow:quota:slot1'));

    // 2. BUG: Quên UNWATCH khi quyết định không ghi -&gt; rò rỉ phép canh sang việc sau trên cùng kết nối
    console.log('&#92;n=== 2. Leaked WATCH (missing UNWATCH) poisons unrelated transaction ===');
    await connA.set('labflow:wallet:sv1', '5');
    await connA.set('labflow:profile:sv9', 'old');

    // Handler 1 dùng connA: WATCH wallet:sv1, thấy không đủ 50 điểm -&gt; return sớm mà QUÊN UNWATCH!
    await connA.watch('labflow:wallet:sv1');
    const bal = Number(await connA.get('labflow:wallet:sv1'));
    if (bal &lt; 50) {
      console.log('Handler 1 aborted early (bal=%d &lt; 50) WITHOUT calling UNWATCH', bal);
    }

    // Trong lúc đó, connB sửa wallet:sv1 (không liên quan gì tới profile:sv9)
    await connB.incr('labflow:wallet:sv1');

    // Handler 2 mượn lại connA từ pool để cập nhật profile:sv9 (chẳng hề đụng wallet:sv1!)
    const leakedExec = await connA.multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Handler 2 EXEC on profile:sv9 returned:', leakedExec, '(NULL because of leaked WATCH!)');
    console.log('profile:sv9 is still:', await connA.get('labflow:profile:sv9'));

    // 3. Cái gì tính là "đã đổi": đọc GET, ghi cùng giá trị, tự hết hạn TTL, và DEL tường minh
    console.log('&#92;n=== 3. What counts as modified? ===');
    await connA.set('labflow:readonly', 'v1');
    await connA.watch('labflow:readonly');
    await connB.get('labflow:readonly'); // Chỉ đọc -&gt; KHÔNG tính là sửa đổi
    const roRes = await connA.multi().set('labflow:ro:marker', '1').exec();
    console.log('Read-only GET from peer -&gt; EXEC:', roRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:same', 'v1');
    await connA.watch('labflow:same');
    await connB.set('labflow:same', 'v1'); // Ghi y hệt giá trị cũ!
    const sameRes = await connA.multi().set('labflow:same:marker', '1').exec();
    console.log('Same-value overwrite -&gt; EXEC:', sameRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:ttlkey', 'temp', 'PX', 80);
    await connA.watch('labflow:ttlkey');
    await new Promise((r) =&gt; setTimeout(r, 150)); // Chờ hết hạn tự nhiên (active expire)
    const ttlRes = await connA.multi().set('labflow:ttl:marker', '1').exec();
    console.log('Natural TTL expiration (active expire, Redis 6.0.9+) -&gt; EXEC:', ttlRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:delkey', 'temp');
    await connA.watch('labflow:delkey');
    await connB.del('labflow:delkey'); // Xoá tường minh
    const delRes = await connA.multi().set('labflow:del:marker', '1').exec();
    console.log('Explicit DEL -&gt; EXEC:', delRes === null ? 'ABORTED (null)' : 'COMMITTED');
  } finally {
    await connA.quit();
    await connB.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>node 02-watch-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Read BEFORE WATCH misses concurrent write ===
A saw=1, EXEC returned=[-1], final quota=-1 (NEGATIVE!)

=== 2. Leaked WATCH (missing UNWATCH) poisons unrelated transaction ===
Handler 1 aborted early (bal=5 &lt; 50) WITHOUT calling UNWATCH
Handler 2 EXEC on profile:sv9 returned: null (NULL because of leaked WATCH!)
profile:sv9 is still: old

=== 3. What counts as modified? ===
Read-only GET from peer -&gt; EXEC: COMMITTED
Same-value overwrite -&gt; EXEC: ABORTED (null)
Natural TTL expiration (active expire, Redis 6.0.9+) -&gt; EXEC: ABORTED (null)
Explicit DEL -&gt; EXEC: ABORTED (null)</div>
<div class="callout ok"><p><strong>TTL expiration rule (Redis 6.0.9+):</strong> As covered in <a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Lesson 7.2</a>, a key that expires <em>after</em> <code>WATCH</code> aborts <code>EXEC</code> with <code>null</code>; only a key that had already expired <em>before</em> <code>WATCH</code> does not count as modified and leaves <code>EXEC</code> intact.</p></div>
<p><strong>Starter skeleton (<code>02-watch-fixed.mjs</code> — fill in TODO 1–2):</strong></p>
<pre><code class="language-javascript">// Task 2 Starter: 02-watch-fixed.mjs
// Hoàn thành TODO 1–2: vòng lặp WATCH chuyển điểm chuẩn + benchmark WATCH vs Lua trên khoá nóng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết transferQuota(client, fromKey, toKey, amount, maxRetries = 10)
// Quy tắc bắt buộc:
// 1. Mỗi lần thử (attempt 0..maxRetries-1):
//    - Gọi client.watch(fromKey, toKey) TRƯỚC khi đọc.
//    - Đọc số dư hiện tại bằng client.mget(fromKey, toKey).
//    - Nếu Number(fromBal ?? 0) &lt; amount:
//      + GỌI await client.unwatch() để không làm rò rỉ phép canh trên kết nối!
//      + Trả về { ok: false, reason: 'INSUFFICIENT', attempts: attempt + 1 }.
//    - Gửi client.multi().decrby(fromKey, amount).incrby(toKey, amount).exec().
//    - Nếu kết quả !== null: kiểm từng phần tử [err], trả { ok: true, attempts: attempt + 1 }.
//    - Nếu kết quả === null (xung đột WATCH): ngủ lùi dần có nhiễu (vd Math.floor(Math.random() * (attempt + 1) * 4) + 1 ms) rồi lặp.
// 2. Hết maxRetries mà vẫn xung đột -&gt; trả { ok: false, reason: 'MAX_RETRIES', attempts: maxRetries }.
export async function transferQuota(client, fromKey, toKey, amount, maxRetries = 10) {
  throw new Error('TODO 1: implement transferQuota with WATCH + UNWATCH + jittered retry');
}

// TODO 2: Viết benchmarkHotKey(port, clientsCount, opsPerClient)
// So sánh WATCH retry loop với Lua script khi clientsCount khách cùng trừ 1 khoá nóng:
// - Chuẩn bị khoá 'labflow:hot:watch' = totalOps, chạy clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng WATCH (maxRetries = 15). Đếm: succeeded, execAttempts, gaveUp, wallMs.
//   (execAttempts = tổng số lần gọi .exec() — tăng 1 ở mỗi lần gửi MULTI...EXEC, tính cả thành công lẫn trả null.)
// - Chuẩn bị khoá 'labflow:hot:lua' = totalOps, chạy cùng clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng Lua EVAL (đọc -&gt; kiểm &gt;= 1 -&gt; DECR). Đếm: succeeded, scriptCalls, wallMs.
// - Đóng sạch toàn bộ kết nối trong finally và trả về { watch: {...}, lua: {...} }.
export async function benchmarkHotKey(port, clientsCount = 20, opsPerClient = 25) {
  throw new Error('TODO 2: implement benchmarkHotKey comparing WATCH vs Lua');
}

async function main() {
  const admin = new Redis({ host: '127.0.0.1', port: PORT });
  const workers = Array.from({ length: 4 }, () =&gt; new Redis({ host: '127.0.0.1', port: PORT }));
  try {
    await admin.flushdb();

    console.log('=== 1. Safe UNWATCH prevents connection-pool leak ===');
    await admin.set('labflow:wallet:sv1', '5');
    await admin.set('labflow:wallet:sv2', '100');
    await admin.set('labflow:profile:sv9', 'old');
    const low = await transferQuota(workers[0], 'labflow:wallet:sv1', 'labflow:wallet:sv2', 50);
    await admin.incr('labflow:wallet:sv1'); // đổi wallet:sv1 sau khi workers[0] đã UNWATCH
    const unrelated = await workers[0].multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Insufficient transfer:', JSON.stringify(low));
    console.log('Unrelated tx on same conn:', unrelated !== null ? 'COMMITTED' : 'LEAKED_ABORT',
      '| profile:sv9=', await admin.get('labflow:profile:sv9'));

    console.log('&#92;n=== 2. Concurrent multi-key transfer preserves total invariant ===');
    await admin.set('labflow:wallet:A', '100');
    await admin.set('labflow:wallet:B', '100');
    // 4 worker thực hiện 20 giao dịch luân phiên A-&gt;B và B-&gt;A
    const results = await Promise.all(
      workers.map(async (w, idx) =&gt; {
        const out = [];
        for (let i = 0; i &lt; 5; i++) {
          const from = (idx + i) % 2 === 0 ? 'labflow:wallet:A' : 'labflow:wallet:B';
          const to = from === 'labflow:wallet:A' ? 'labflow:wallet:B' : 'labflow:wallet:A';
          out.push(await transferQuota(w, from, to, 7, 25));
        }
        return out;
      })
    );
    const flat = results.flat();
    const okCount = flat.filter((r) =&gt; r.ok).length;
    const totalRetries = flat.reduce((s, r) =&gt; s + (r.attempts - 1), 0);
    const balA = Number(await admin.get('labflow:wallet:A'));
    const balB = Number(await admin.get('labflow:wallet:B'));
    console.log('Transfers ok=%d/%d | retries=%d | A=%d, B=%d, total=%d (expected 200)',
      okCount, flat.length, totalRetries, balA, balB, balA + balB);

    console.log('&#92;n=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===');
    const bench = await benchmarkHotKey(PORT, 20, 25);
    const amp = (bench.watch.execAttempts / Math.max(1, bench.watch.succeeded)).toFixed(2);
    console.log(&#96;WATCH: ok=&#36;{bench.watch.succeeded}/500 | execAttempts=&#36;{bench.watch.execAttempts} (&#36;{amp}x) | gaveUp=&#36;{bench.watch.gaveUp} | wall=&#36;{bench.watch.wallMs}ms&#96;);
    console.log(&#96;LUA:   ok=&#36;{bench.lua.succeeded}/500 | scriptCalls=&#36;{bench.lua.scriptCalls} (1.00x) | wall=&#36;{bench.lua.wallMs}ms&#96;);
  } finally {
    await Promise.all([admin.quit(), ...workers.map((w) =&gt; w.quit())]);
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Expected output of <code>node 02-watch-fixed.mjs</code> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your retry count, amplification ratio, and wall milliseconds will differ):</strong></p>
<div class="out">=== 1. Safe UNWATCH prevents connection-pool leak ===
Insufficient transfer: {"ok":false,"reason":"INSUFFICIENT","attempts":1}
Unrelated tx on same conn: COMMITTED | profile:sv9= updated

=== 2. Concurrent multi-key transfer preserves total invariant ===
Transfers ok=20/20 | retries=6 | A=100, B=100, total=200 (expected 200)

=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===
WATCH: ok=500/500 | execAttempts=825 (1.65x) | gaveUp=0 | wall=126ms
LUA:   ok=500/500 | scriptCalls=500 (1.00x) | wall=8ms</div>
<p><strong>Done when:</strong> Section 1 prints <code>Unrelated tx on same conn: COMMITTED | profile:sv9= updated</code>; Section 2 completes <code>20/20</code> transfers with <code>total=200 (expected 200)</code>; and Section 3 shows Lua completing <code>500/500</code> with <code>scriptCalls=500 (1.00x)</code> and <code>WATCH</code> reporting <code>execAttempts &gt;= 500</code> (compare <code>wallMs</code> for observation; exact latency and retry counts vary by hardware).</p>

<h4>Task 3 — Lua inside Redis: defeat all 5 type-conversion traps, survive SCRIPT FLUSH, and rescue stuck scripts</h4>
<p><strong>Why this step:</strong> Moving read-decide-write logic into Lua gives you a single-round-trip critical section with zero retries (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Lesson 7.3</a>). Yet Lua scripts fail quietly because of five Lua&harr;Redis type rules, crash with <code>NOSCRIPT</code> after restarts/flushes if you cache SHAs naively, and can freeze the entire single-threaded server (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a>) if a loop runs away.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>03-lua-buggy.mjs</code> to see all five type traps (<code>4.8 &rarr; 4</code>, <code>false &rarr; null</code>, <code>{1,2,nil,4} &rarr; [1,2]</code>, missing key throwing <code>attempt to compare nil with number</code>, and string comparison <code>"10" &lt; "9"</code> returning <code>1</code>) plus <code>EVALSHA</code> failing with <code>NOSCRIPT</code> after <code>SCRIPT FLUSH</code>.</li>
  <li>Save <code>03-lua-fixed.mjs</code> and implement <code>TODO 1–4</code>: build <code>evalCached</code> with automatic <code>NOSCRIPT</code> recovery, write the clamped cart decrement script (fixing the negative-cart bug from <a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Lesson 5.5</a>), a deterministic token bucket accepting <code>now</code> via <code>ARGV[3]</code> and returning <code>tostring(tokens)</code>, a <code>redis.pcall</code> error handler, and <code>rescueStuckScript</code> demonstrating <code>BUSY</code> + <code>SCRIPT KILL</code> against a 200 ms threshold.</li>
</ol>
<pre><code class="language-javascript">// Task 3 Incident: 03-lua-buggy.mjs
// Tái hiện 5 bẫy chuyển đổi kiểu Lua&lt;-&gt;Redis, so sánh chuỗi và lỗi NOSCRIPT sau SCRIPT FLUSH (Bài 7.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Five Lua&lt;-&gt;Redis type-conversion traps ===');
    // Bẫy 1: số thực bị cắt cụt thành số nguyên
    const trunc = await redis.eval('return 4.8', 0);
    console.log('Trap 1 (float 4.8 truncated):', trunc);

    // Bẫy 2: false thành null — giống hệt không trả về gì
    const boolFalse = await redis.eval('return false', 0);
    const missingKey = await redis.eval("return redis.call('GET', KEYS[1])", 1, 'labflow:nosuch');
    console.log('Trap 2 (false vs missing key):', { boolFalse, missingKey });

    // Bẫy 3: bảng dừng ở nil đầu tiên
    const cutArray = await redis.eval('return {1, 2, nil, 4}', 0);
    console.log('Trap 3 (table stops at nil):', JSON.stringify(cutArray));

    // Bẫy 4: khoá vắng mặt trả false -&gt; tonumber(false) là nil -&gt; nổ khi so sánh
    try {
      await redis.eval(
        "local cur = tonumber(redis.call('GET', KEYS[1])); if cur &lt; 1 then return 0 end; return cur",
        1,
        'labflow:absent:stock'
      );
    } catch (err) {
      console.log('Trap 4 (missing key without or 0):', err.message.split('&#92;n')[0]);
    }

    // Bẫy 5: ARGV là chuỗi -&gt; "10" &lt; "9" đúng theo thứ tự từ điển!
    const strCmp = await redis.eval('if ARGV[1] &lt; ARGV[2] then return 1 else return 0 end', 0, '10', '9');
    console.log('Trap 5 (string compare "10" &lt; "9"):', strCmp, '(WRONG! Forgot tonumber())');

    console.log('&#92;n=== 2. EVALSHA without NOSCRIPT fallback after SCRIPT FLUSH ===');
    const sha = await redis.script('LOAD', "return redis.call('GET', KEYS[1])");
    await redis.set('labflow:hello', 'world');
    console.log('Before SCRIPT FLUSH -&gt; EVALSHA:', await redis.evalsha(sha, 1, 'labflow:hello'));
    await redis.script('FLUSH');
    try {
      await redis.evalsha(sha, 1, 'labflow:hello');
    } catch (err) {
      console.log('After SCRIPT FLUSH -&gt; EVALSHA threw:', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>node 03-lua-buggy.mjs</code> (your script SHA hash may differ if whitespace changes):</strong></p>
<div class="out">=== 1. Five Lua&lt;-&gt;Redis type-conversion traps ===
Trap 1 (float 4.8 truncated): 4
Trap 2 (false vs missing key): { boolFalse: null, missingKey: null }
Trap 3 (table stops at nil): [1,2]
Trap 4 (missing key without or 0): ERR user_script:1: attempt to compare nil with number script: f68b185c3d5834850ebd31a0dfc9124aa60271d6, on @user_script:1.
Trap 5 (string compare "10" &lt; "9"): 1 (WRONG! Forgot tonumber())

=== 2. EVALSHA without NOSCRIPT fallback after SCRIPT FLUSH ===
Before SCRIPT FLUSH -&gt; EVALSHA: world
After SCRIPT FLUSH -&gt; EVALSHA threw: NOSCRIPT No matching script. Please use EVAL.</div>
<p><strong>Starter skeleton (<code>03-lua-fixed.mjs</code> — fill in TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 3 Starter: 03-lua-fixed.mjs
// Hoàn thành TODO 1–4: luật chuyển kiểu sạch, EVALSHA+NOSCRIPT fallback, 3 script chuẩn và giải cứu SCRIPT KILL
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết evalCached(redis, cacheMap, name, script, keys, args)
// - Nếu cacheMap chưa có SHA cho &#96;name&#96;, gọi redis.script('LOAD', script) và lưu vào cacheMap.
// - Gọi redis.evalsha(sha, keys.length, ...keys, ...args).
// - Nếu gặp lỗi có chữ 'NOSCRIPT' trong err.message:
//   gọi lại redis.eval(script, keys.length, ...keys, ...args) (lùi về EVAL sẽ nạp lại vào máy chủ),
//   và trả về { value, recoveredFromNoScript: true }.
// - Ngược lại trả về { value, recoveredFromNoScript: false }.
export async function evalCached(redis, cacheMap, name, script, keys, args) {
  throw new Error('TODO 1: implement evalCached with NOSCRIPT fallback');
}

// TODO 2: Viết 2 script Lua chuẩn (KHÔNG ghép tên khoá bên trong script; mọi khoá qua KEYS):
// A. CLAMPED_CART_DEC_LUA:
//    KEYS[1] = khoá hash giỏ mượn, ARGV[1] = mã thiết bị (field), ARGV[2] = delta (âm hoặc dương).
//    Chạy HINCRBY KEYS[1] ARGV[1] tonumber(ARGV[2]).
//    Nếu kết quả &lt;= 0 -&gt; HDEL KEYS[1] ARGV[1] và trả 0. Ngược lại trả kết quả mới.
export const CLAMPED_CART_DEC_LUA = &#96;-- TODO 2A&#96;;

// B. TOKEN_BUCKET_LUA:
//    KEYS[1] = khoá hash gáo token
//    ARGV[1] = capacity, ARGV[2] = refillPerSec (có thể là số thực, vd 0.5),
//    ARGV[3] = nowMs (truyền từ ngoài để kiểm thử được!), ARGV[4] = cost (vd 1)
//    - Đọc tokens, ts từ HMGET KEYS[1] 'tokens' 'ts'.
//    - Nếu chưa tồn tại -&gt; tokens = capacity, ts = nowMs.
//    - Tính tokens = math.min(capacity, tokens + math.max(0, (nowMs - ts) / 1000) * refillPerSec).
//    - Nếu tokens &gt;= cost: trừ cost, HSET tokens &amp; ts, PEXPIRE 60000, trả { 1, tostring(tokens) }.
//    - Ngược lại: giữ nguyên tokens (đã nạp), HSET tokens &amp; ts, PEXPIRE 60000, trả { 0, tostring(tokens) }.
export const TOKEN_BUCKET_LUA = &#96;-- TODO 2B&#96;;

// TODO 3: Viết script SAFE_PCALL_INCR_LUA dùng redis.pcall('INCR', KEYS[1]).
// Nếu ok.err tồn tại -&gt; trả về 'handled: ' .. ok.err. Ngược lại trả về ok.
export const SAFE_PCALL_INCR_LUA = &#96;-- TODO 3&#96;;

// TODO 4: Viết rescueStuckScript(port)
// - Mở 2 kết nối: victim và rescuer.
// - Lưu busy-reply-threshold cũ, đặt CONFIG SET busy-reply-threshold 200.
// - Trên victim, khởi chạy EVAL "while true do end" 0 (KHÔNG await ngay; nhớ gắn .catch để bắt lỗi killed).
// - Đợi 300ms để vượt ngưỡng 200ms.
// - Trên rescuer, thử gọi GET labflow:any -&gt; bắt lỗi BUSY (ghi busyErr).
// - Trên rescuer, gọi SCRIPT KILL -&gt; ghi killReply ('OK').
// - Đợi victim settled (ghi victimErr), kiểm tra rescuer.ping() === 'PONG'.
// - Khôi phục busy-reply-threshold về giá trị cũ và đóng 2 kết nối trong finally.
// - Trả về { busyErr, killReply, victimErr, pingAfter }.
export async function rescueStuckScript(port) {
  throw new Error('TODO 4: implement rescueStuckScript');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Clean Lua type conversions + protocol replies ===');
    const floatStr = await redis.eval('return tostring(4.8)', 0);
    const boolInt = await redis.eval('if tonumber(ARGV[1]) &lt; tonumber(ARGV[2]) then return 1 else return 0 end', 0, '10', '9');
    const packed = await redis.eval('local t = {}; table.insert(t, 1); table.insert(t, 2); table.insert(t, 4); return t', 0);
    const absentSafe = await redis.eval("return tonumber(redis.call('GET', KEYS[1]) or 0)", 1, 'labflow:absent:stock');
    const customOk = await redis.eval("return { ok = 'RESERVED' }", 0);
    let customErr = '';
    try {
      await redis.eval("return { err = 'ERR_OUT_OF_STOCK' }", 0);
    } catch (e) {
      customErr = e.message;
    }
    console.log('floatStr=%s | cmp("10"&lt;"9")=%d | packed=%s | absent=%d | ok=%s | err=%s',
      floatStr, boolInt, JSON.stringify(packed), absentSafe, customOk, customErr);

    console.log('&#92;n=== 2. EVALSHA with automatic NOSCRIPT fallback ===');
    const shaCache = new Map();
    const getScript = "return redis.call('GET', KEYS[1])";
    await redis.set('labflow:hello', 'world');
    const first = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    await redis.script('FLUSH');
    const afterFlush = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    console.log('Before flush:', JSON.stringify(first));
    console.log('After SCRIPT FLUSH:', JSON.stringify(afterFlush));

    console.log('&#92;n=== 3. Three production Lua scripts ===');
    // 3A. Clamped cart decrement
    await redis.hset('labflow:cart:sv1', 'esp32', '2');
    const c1 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-1');
    const c2 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-5');
    const fieldExists = await redis.hexists('labflow:cart:sv1', 'esp32');
    console.log('Clamped cart -&gt; after -1: %d | after -5: %d | fieldExists: %d', c1, c2, fieldExists);

    // 3B. Deterministic token bucket returning float as string
    const tb1 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '1000', '1');
    const tb2 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '1');
    const tb3 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '4');
    console.log('Token bucket -&gt; t=1000 cost 1: %s | t=2000(+0.5) cost 1: %s | t=2000 cost 4: %s',
      JSON.stringify(tb1), JSON.stringify(tb2), JSON.stringify(tb3));

    // 3C. redis.pcall catches expected error cleanly
    await redis.set('labflow:badint', 'not-a-number');
    const pcallRes = await redis.eval(SAFE_PCALL_INCR_LUA, 1, 'labflow:badint');
    console.log('pcall result:', pcallRes);

    console.log('&#92;n=== 4. Rescue runaway read-only script with SCRIPT KILL ===');
    const rescued = await rescueStuckScript(PORT);
    console.log('BUSY error:', rescued.busyErr);
    console.log('SCRIPT KILL:', rescued.killReply, '| victimErr:', rescued.victimErr, '| PING after:', rescued.pingAfter);
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Expected output of <code>node 03-lua-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Clean Lua type conversions + protocol replies ===
floatStr=4.8 | cmp("10"&lt;"9")=0 | packed=[1,2,4] | absent=0 | ok=RESERVED | err=ERR_OUT_OF_STOCK

=== 2. EVALSHA with automatic NOSCRIPT fallback ===
Before flush: {"value":"world","recoveredFromNoScript":false}
After SCRIPT FLUSH: {"value":"world","recoveredFromNoScript":true}

=== 3. Three production Lua scripts ===
Clamped cart -&gt; after -1: 1 | after -5: 0 | fieldExists: 0
Token bucket -&gt; t=1000 cost 1: [1,"4"] | t=2000(+0.5) cost 1: [1,"3.5"] | t=2000 cost 4: [0,"3.5"]
pcall result: handled: ERR value is not an integer or out of range

=== 4. Rescue runaway read-only script with SCRIPT KILL ===
BUSY error: BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
SCRIPT KILL: OK | victimErr: ERR Script killed by user with SCRIPT KILL... script: 694a5fe1ddb97a4c6a1bf299d9537c7d3d0f84e7, on @user_script:1. | PING after: PONG</div>
<p><strong>Done when:</strong> Section 1 prints <code>floatStr=4.8 | cmp("10"&lt;"9")=0 | packed=[1,2,4] | absent=0 | ok=RESERVED | err=ERR_OUT_OF_STOCK</code>; Section 2 recovers automatically after <code>SCRIPT FLUSH</code> (<code>"recoveredFromNoScript":true</code>); Section 3 deletes the cart field on clamp (<code>fieldExists: 0</code>), preserves decimal tokens (<code>[1,"3.5"]</code> and <code>[0,"3.5"]</code>), and handles <code>INCR</code> type errors via <code>pcall</code>; and Section 4 triggers <code>BUSY</code>, kills the script (<code>SCRIPT KILL: OK</code>), and verifies <code>PING after: PONG</code>.</p>

<h4>Task 4 — Redis Functions: package labflow_inv as a persistent library with FCALL_RO and DUMP/RESTORE</h4>
<p><strong>Why this step:</strong> <code>EVAL</code> scripts live only in RAM and vanish on restart or failover. When multiple LabFlow services depend on the exact same reservation rules, <strong>Redis Functions</strong> (introduced in Redis 7.0) turn those rules into a named, versioned, replicated library stored in RDB (<a href="/courses/redis/learn?lessonSlug=rd-7-4-functions">Lesson 7.4</a>; <a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Lesson 9.3 RDB</a> — later chapter, for awareness only, not required yet). You also learn why you must check version/command support loudly instead of falling back to non-atomic JavaScript.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>04-functions-buggy.mjs</code> to observe the four classic migration errors: missing <code>#!lua name=...</code> shebang, referencing <code>EVAL</code> global <code>KEYS</code> inside a Function, loading an existing library without <code>REPLACE</code>, and calling <code>FCALL_RO</code> on a function missing the <code>no-writes</code> flag.</li>
  <li>Save <code>04-functions-fixed.mjs</code> and implement <code>TODO 1–4</code>: define the <code>labflow_inv</code> library (<code>reserve_kit</code> + read-only <code>peek_kit</code> with <code>flags = { 'no-writes' }</code>), build <code>assertFunctionsSupported</code> checking <code>INFO server</code> and <code>COMMAND INFO fcall</code>, implement binary <code>FUNCTION DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE REPLACE</code> using <code>callBuffer</code>, and implement <code>chooseProgrammability</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 4 Incident: 04-functions-buggy.mjs
// Tái hiện 4 lỗi khi chuyển từ EVAL sang Redis Functions (Bài 7.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    // 1. Quên dòng shebang #!lua name=... ở dòng đầu
    console.log('=== 1. Missing shebang line ===');
    try {
      await redis.call('FUNCTION', 'LOAD', "redis.register_function('bad', function(keys, args) return 1 end)");
    } catch (err) {
      console.log('Missing shebang -&gt;', err.message);
    }

    // 2. Dùng biến toàn cục KEYS/ARGV kiểu EVAL bên trong Function (phải dùng tham số keys, args)
    console.log('&#92;n=== 2. Using EVAL globals KEYS/ARGV inside a Function ===');
    const badGlobalsLib = &#96;#!lua name=bad_globals
redis.register_function('read_bad', function()
  return redis.call('GET', KEYS[1])
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    await redis.set('labflow:stock:esp32', '10');
    try {
      await redis.call('FCALL', 'read_bad', 1, 'labflow:stock:esp32');
    } catch (err) {
      console.log('Calling bad_globals.read_bad -&gt;', err.message.split('&#92;n')[0]);
    }

    // 3. Nạp lại cùng tên thư viện mà quên cờ REPLACE
    console.log('&#92;n=== 3. FUNCTION LOAD without REPLACE on existing library ===');
    try {
      await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    } catch (err) {
      console.log('Duplicate LOAD without REPLACE -&gt;', err.message);
    }

    // 4. Gọi FCALL_RO trên hàm không khai báo cờ no-writes
    console.log('&#92;n=== 4. FCALL_RO on a function without no-writes flag ===');
    const writeLib = &#96;#!lua name=bad_ro
redis.register_function('reserve_only', function(keys, args)
  return redis.call('DECRBY', keys[1], tonumber(args[1]))
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', writeLib);
    try {
      await redis.call('FCALL_RO', 'reserve_only', 1, 'labflow:stock:esp32', '2');
    } catch (err) {
      console.log('FCALL_RO on write function -&gt;', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>node 04-functions-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Missing shebang line ===
Missing shebang -&gt; ERR Missing library metadata

=== 2. Using EVAL globals KEYS/ARGV inside a Function ===
Calling bad_globals.read_bad -&gt; ERR user_function:3: Script attempted to access nonexistent global variable 'KEYS' script: read_bad, on @user_function:3.

=== 3. FUNCTION LOAD without REPLACE on existing library ===
Duplicate LOAD without REPLACE -&gt; ERR Library 'bad_globals' already exists

=== 4. FCALL_RO on a function without no-writes flag ===
FCALL_RO on write function -&gt; ERR Can not execute a script with write flag using *_ro command.</div>
<p><strong>Starter skeleton (<code>04-functions-fixed.mjs</code> — fill in TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 4 Starter: 04-functions-fixed.mjs
// Hoàn thành TODO 1–4: kiểm sàn Redis 7.0+, nạp thư viện labflow_inv, FCALL/FCALL_RO, DUMP/RESTORE
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết mã thư viện Lua LABFLOW_INV_LIB với shebang &#96;#!lua name=labflow_inv&#96;
// Đăng ký 2 hàm (nhận tham số thường &#96;(keys, args)&#96;):
// 1. &#96;reserve_kit&#96;:
//    keys[1] = khoá tồn kho (string số nguyên), keys[2] = khoá hash các đơn đã giữ
//    args[1] = số lượng cần giữ, args[2] = mã đơn (vd 'order:88')
//    - Đọc stock = tonumber(redis.call('GET', keys[1]) or 0), qty = tonumber(args[1])
//    - Nếu stock &lt; qty -&gt; trả về { err = 'ERR_INSUFFICIENT_STOCK' }
//    - Ngược lại: DECRBY keys[1] qty, HSET keys[2] args[2] qty, trả về stock - qty.
// 2. &#96;peek_kit&#96; (dùng dạng bảng với &#96;function_name&#96;, &#96;callback&#96;, &#96;description&#96;, &#96;flags = { 'no-writes' }&#96;):
//    keys[1] = khoá tồn kho -&gt; trả về redis.call('GET', keys[1]) or '0'.
export const LABFLOW_INV_LIB = &#96;-- TODO 1&#96;;

// TODO 2: Viết assertFunctionsSupported(redis)
// - Đọc &#96;INFO server&#96;, trích &#96;redis_version&#96; (vd "8.2.2" hoặc "7.4.0").
// - Kiểm major &gt;= 7; nếu &lt; 7 thì ném Error rõ ràng (fail loud, KHÔNG lùi sang mã không nguyên tử).
// - Gọi &#96;COMMAND INFO fcall&#96;; nếu không có phần tử hợp lệ -&gt; ném Error "FCALL command unavailable".
// - Trả về { redisVersion, fcallSupported: true }.
export async function assertFunctionsSupported(redis) {
  throw new Error('TODO 2: implement assertFunctionsSupported');
}

// TODO 3: Viết backupAndRestoreFunctions(redis)
// - Gọi &#96;redis.callBuffer('FUNCTION', 'DUMP')&#96; để lấy Buffer nhị phân nguyên vẹn.
// - Xoá sạch toàn bộ thư viện hiện có bằng &#96;redis.call('FUNCTION', 'FLUSH')&#96;.
// - Khôi phục lại từ Buffer bằng &#96;redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE')&#96;.
// - Trả về { dumpBytes: dumpBuf.length, restoreReply }.
export async function backupAndRestoreFunctions(redis) {
  throw new Error('TODO 3: implement backupAndRestoreFunctions');
}

// TODO 4: Viết chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {})
// - Nếu !supportsFunctions -&gt; trả 'EVAL' (hoặc cảnh báo môi trường khoá Functions).
// - Nếu sharedAcrossServices -&gt; trả 'REDIS_FUNCTIONS' (nhiều dịch vụ phụ thuộc, cần tên/phiên bản/tồn tại trong RDB).
// - Ngược lại -&gt; trả 'EVAL' (script riêng 1 dịch vụ, thư viện khách tự lo SHA/NOSCRIPT).
export function chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {}) {
  throw new Error('TODO 4: implement chooseProgrammability');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    console.log('=== 1. Version &amp; COMMAND INFO gate (fail loud) ===');
    const envCheck = await assertFunctionsSupported(redis);
    console.log('Redis supports Functions:', envCheck.fcallSupported, '| major &gt;= 7:', Number(envCheck.redisVersion.split('.')[0]) &gt;= 7);

    console.log('&#92;n=== 2. Load library labflow_inv &amp; inspect metadata ===');
    const libName = await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const list = await redis.call('FUNCTION', 'LIST', 'LIBRARYNAME', 'labflow_inv');
    const stats = await redis.call('FUNCTION', 'STATS');
    const engineIdx = stats.indexOf('engines');
    const luaStats = stats[engineIdx + 1][1];
    console.log('Loaded library:', libName, '| list count:', list.length, '| stats:', JSON.stringify(luaStats));

    console.log('&#92;n=== 3. FCALL write vs FCALL_RO read-only contract ===');
    await redis.set('labflow:stock:esp32', '10');
    const rem1 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '3', 'order:88');
    const peek1 = await redis.call('FCALL_RO', 'peek_kit', 1, 'labflow:stock:esp32');
    const reserved = await redis.hgetall('labflow:reserved:esp32');
    let roWriteErr = '';
    try {
      await redis.call('FCALL_RO', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '1', 'order:89');
    } catch (e) {
      roWriteErr = e.message;
    }
    let overbookErr = '';
    try {
      await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '20', 'order:90');
    } catch (e) {
      overbookErr = e.message;
    }
    console.log('After reserve 3 -&gt; remaining=%d | FCALL_RO peek=%s | reserved=%s', rem1, peek1, JSON.stringify(reserved));
    console.log('FCALL_RO on write fn:', roWriteErr);
    console.log('Overbook error:', overbookErr);

    console.log('&#92;n=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===');
    await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const mig = await backupAndRestoreFunctions(redis);
    const rem2 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '2', 'order:91');
    console.log(&#96;DUMP bytes &gt; 0: &#36;{mig.dumpBytes &gt; 0} | RESTORE: &#36;{mig.restoreReply} | FCALL after restore -&gt; remaining=&#36;{rem2}&#96;);

    console.log('&#92;n=== 5. EVAL vs Functions decision matrix ===');
    console.log('Single service, 5-line unlock:', chooseProgrammability({ sharedAcrossServices: false, supportsFunctions: true }));
    console.log('3 services sharing inventory:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: true }));
    console.log('Managed Redis without Functions:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: false }));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Expected output of <code>node 04-functions-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Version &amp; COMMAND INFO gate (fail loud) ===
Redis supports Functions: true | major &gt;= 7: true

=== 2. Load library labflow_inv &amp; inspect metadata ===
Loaded library: labflow_inv | list count: 1 | stats: ["libraries_count",1,"functions_count",2]

=== 3. FCALL write vs FCALL_RO read-only contract ===
After reserve 3 -&gt; remaining=7 | FCALL_RO peek=7 | reserved={"order:88":"3"}
FCALL_RO on write fn: ERR Can not execute a script with write flag using *_ro command.
Overbook error: ERR_INSUFFICIENT_STOCK

=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===
DUMP bytes &gt; 0: true | RESTORE: OK | FCALL after restore -&gt; remaining=5

=== 5. EVAL vs Functions decision matrix ===
Single service, 5-line unlock: EVAL
3 services sharing inventory: REDIS_FUNCTIONS
Managed Redis without Functions: EVAL</div>
<p><strong>Done when:</strong> Version check returns <code>fcallSupported: true | major &gt;= 7: true</code>; <code>FUNCTION STATS</code> shows <code>["libraries_count",1,"functions_count",2]</code>; <code>FCALL reserve_kit</code> decrements stock to <code>7</code> and records <code>order:88</code> while <code>FCALL_RO peek_kit</code> returns <code>7</code>; <code>FCALL_RO reserve_kit</code> is rejected with the read-only error and overbooking returns <code>ERR_INSUFFICIENT_STOCK</code>; <code>DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE</code> succeeds (<code>RESTORE: OK</code>, subsequent <code>FCALL</code> yields <code>remaining=5</code>); and the decision matrix outputs <code>EVAL</code>, <code>REDIS_FUNCTIONS</code>, <code>EVAL</code>.</p>

<h4>Task 5 — Distributed locks, aborting watchdogs, fencing tokens, and lock-free idempotency</h4>
<p><strong>Why this step:</strong> A Redis lock is a <em>timed lease</em>, not strict mutual exclusion (<a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Lesson 7.5</a>; see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>). Even after fixing the classic plain-<code>DEL</code> bug with a Lua compare-and-delete script, a long garbage-collection pause or CPU stall lets a worker wake up believing it still owns an expired lock and overwrite fresher data. Real correctness requires either a <strong>fencing token</strong> enforced by the target datastore or <strong>idempotency</strong> — using a dedicated per-event key <code>SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">Lesson 3.1 SET NX EX</a> and <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2 TTL</a>) or database constraints (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>). Avoid putting all event IDs into one shared Set with <code>EXPIRE 3600</code>: under steady traffic, every call resets the Set's TTL, so the Set never expires, grows unbounded, and slides the deduplication window forward.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>05-lock-fencing-buggy.mjs</code> to witness both disasters: plain <code>DEL</code> from slow Worker A deleting Worker B's lock (allowing Worker C into the critical section simultaneously), and a GC pause letting Worker A overwrite Worker B's fresh approval even when Lua release is already fixed!</li>
  <li>Save <code>05-lock-fencing-fixed.mjs</code> and implement <code>TODO 1–4</code>: write atomic <code>ACQUIRE_FENCED_LUA</code>, <code>RELEASE_LOCK_LUA</code>, and <code>EXTEND_LOCK_LUA</code>; build <code>runWithWatchdog</code> (using <code>lockKey = labflow:lock:&#36;{name}</code> and a no-TTL <code>fenceKey = &#36;{lockKey}:fence</code>) that renews every <code>TTL/3</code> and aborts via <code>AbortController</code> the instant renewal returns <code>0</code>; build <code>FencedStore</code> rejecting stale tokens; and build lock-free idempotent notification dispatch using per-event <code>SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 5 Incident: 05-lock-fencing-buggy.mjs
// Tái hiện 2 sự cố kinh điển của khoá phân tán (Bài 7.5):
// (1) DEL trơn xoá nhầm khoá người khác, (2) GC pause khiến khoá hết hạn và ghi đè dữ liệu mới
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Khoá một máy viết SAI: nhả bằng DEL trơn
const RELEASE_LUA_SAFE = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. BUG: DEL trơn xoá nhầm khoá của Worker B -&gt; Worker C chui vào cùng B
    console.log('=== 1. Plain DEL steals Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const gotA = await redis.set(lockKey, 'worker-A', 'PX', 180, 'NX');
    console.log('t=0ms   Worker A acquire:', gotA);

    await sleep(230); // Worker A chạy chậm quá TTL 180ms -&gt; khoá tự hết hạn
    const gotB = await redis.set(lockKey, 'worker-B', 'PX', 500, 'NX');
    console.log('t=230ms Worker B acquire (after A expired):', gotB);

    // Worker A làm xong muộn và gọi DEL trơn trong finally!
    await redis.del(lockKey);
    console.log('t=240ms Worker A ran plain DEL -&gt; holder now:', await redis.get(lockKey));

    // Worker C giành khoá ngay trong lúc Worker B vẫn đang làm việc!
    const gotC = await redis.set(lockKey, 'worker-C', 'PX', 500, 'NX');
    console.log('t=250ms Worker C acquire while B still running:', gotC, '(BOTH B &amp; C IN CRITICAL SECTION!)');

    // 2. BUG: Kể cả khi dùng Lua nhả đúng, nhịp dừng GC &gt; TTL vẫn cho A ghi đè dữ liệu mới của B!
    console.log('&#92;n=== 2. Process pause (GC stall) breaks TTL lock even WITH safe Lua release ===');
    const dbRow = { bookingId: 'BK-77', payload: 'init' };
    const key2 = 'labflow:lock:booking:BK-77';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();

    await redis.set(key2, tokA, 'PX', 150, 'NX');
    console.log('t=0ms   Worker A acquired lock (TTL 150ms), then freezes in GC pause...');
    await sleep(210); // GC pause 210ms &gt; TTL 150ms

    const bOk = await redis.set(key2, tokB, 'PX', 500, 'NX');
    console.log('t=210ms Worker B acquired lock:', bOk);
    dbRow.payload = 'approved-by-B';
    console.log('t=220ms Worker B wrote to DB -&gt;', dbRow.payload);

    // Worker A tỉnh lại, tin rằng mình vẫn giữ khoá, ghi thẳng xuống DB không có fencing token!
    dbRow.payload = 'stale-overwrite-by-A';
    const aRel = await redis.eval(RELEASE_LUA_SAFE, 1, key2, tokA);
    console.log('t=240ms Worker A woke up, overwrote DB -&gt;', dbRow.payload, '| Lua release returned:', aRel);
    console.log('Final DB row CORRUPTED:', JSON.stringify(dbRow));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of <code>node 05-lock-fencing-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Plain DEL steals Worker B lock ===
t=0ms   Worker A acquire: OK
t=230ms Worker B acquire (after A expired): OK
t=240ms Worker A ran plain DEL -&gt; holder now: null
t=250ms Worker C acquire while B still running: OK (BOTH B &amp; C IN CRITICAL SECTION!)

=== 2. Process pause (GC stall) breaks TTL lock even WITH safe Lua release ===
t=0ms   Worker A acquired lock (TTL 150ms), then freezes in GC pause...
t=210ms Worker B acquired lock: OK
t=220ms Worker B wrote to DB -&gt; approved-by-B
t=240ms Worker A woke up, overwrote DB -&gt; stale-overwrite-by-A | Lua release returned: 0
Final DB row CORRUPTED: {"bookingId":"BK-77","payload":"stale-overwrite-by-A"}</div>
<p><strong>Starter skeleton (<code>05-lock-fencing-fixed.mjs</code> — fill in TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 5 Starter: 05-lock-fencing-fixed.mjs
// Hoàn thành TODO 1–4: khoá Lua an toàn, watchdog tự dừng khi mất khoá, fencing token, và lặp-lại-vô-hại
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// TODO 1: Viết 3 script Lua chuẩn cho khoá phân tán:
// A. ACQUIRE_FENCED_LUA:
//    KEYS[1] = lockKey, KEYS[2] = fenceKey (KHÔNG đặt TTL cho fenceKey!), ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu SET KEYS[1] ARGV[1] NX PX ARGV[2] thành công -&gt; tăng và trả INCR KEYS[2] (số fence &gt; 0).
//    Ngược lại -&gt; trả 0.
export const ACQUIRE_FENCED_LUA = &#96;-- TODO 1A&#96;;

// B. RELEASE_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả DEL KEYS[1]. Ngược lại -&gt; trả 0.
export const RELEASE_LOCK_LUA = &#96;-- TODO 1B&#96;;

// C. EXTEND_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả PEXPIRE KEYS[1] ARGV[2]. Ngược lại -&gt; trả 0.
export const EXTEND_LOCK_LUA = &#96;-- TODO 1C&#96;;

// TODO 2: Viết hàm runWithWatchdog(redis, name, ttlMs, workFn)
// - Tên khoá BẮT BUỘC khớp harness bên dưới:
//   + lockKey = &#96;labflow:lock:&#36;{name}&#96;
//   + fenceKey = &#96;&#36;{lockKey}:fence&#96; (KHÔNG được đặt TTL cho fenceKey để bộ đếm tăng đơn điệu mãi!)
// - Giành khoá bằng ACQUIRE_FENCED_LUA (token = crypto.randomUUID()). Nếu fence === 0 -&gt; trả { acquired: false }.
// - Tạo AbortController; đặt setInterval mỗi Math.max(20, Math.floor(ttlMs / 3)) ms gọi EXTEND_LOCK_LUA.
//   + Nếu EXTEND trả 1 -&gt; tăng biến extensions.
//   + Nếu EXTEND trả 0 -&gt; ĐÃ MẤT KHOÁ! gọi controller.abort(new Error('lock lost')) và clearInterval ngay!
// - Gọi await workFn({ fence, token, signal: controller.signal }).
// - Trong finally: clearInterval và nhả khoá bằng RELEASE_LOCK_LUA (bỏ qua nếu trả 0).
// - Trả về { acquired: true, fence, extensions, value }.
export async function runWithWatchdog(redis, name, ttlMs, workFn) {
  throw new Error('TODO 2: implement runWithWatchdog');
}

// TODO 3: Viết lớp FencedStore mô phỏng bảng DB kiểm mã hàng rào (WHERE fence &lt; newFence)
// - write(id, value, fence): nếu bản ghi hiện tại có existing.fence &gt;= fence -&gt; KHÔNG ghi đè,
//   trả { accepted: false, reason: 'STALE_FENCE', currentFence: existing.fence }.
//   Ngược lại -&gt; lưu { value, fence } và trả { accepted: true, fence }.
// - read(id): trả bản ghi hiện tại hoặc null.
export class FencedStore {
  constructor() {
    this.rows = new Map();
  }
  write(id, value, fence) {
    throw new Error('TODO 3: implement FencedStore.write');
  }
  read(id) {
    return this.rows.get(id) ?? null;
  }
}

// TODO 4: Viết sendNotificationIdempotent(redis, eventId)
// Không cần khoá phân tán! Dùng khoá riêng cho từng sự kiện:
//   SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600
//   (redis.set(&#96;labflow:sent:&#36;{eventId}&#96;, '1', 'EX', 3600, 'NX'))
// Vì sao không dùng một Set chung + EXPIRE? Vì EXPIRE bị làm mới ở mỗi lần gọi — khi có tải đều,
// Set chung không bao giờ hết hạn, phình mãi và kéo trượt cửa sổ chống trùng!
// - Nếu SET trả 'OK' -&gt; lần đầu thấy -&gt; trả { sent: true, duplicate: false }.
// - Nếu SET trả null -&gt; đã gửi trong cửa sổ 3600s -&gt; trả { sent: false, duplicate: true }.
export async function sendNotificationIdempotent(redis, eventId) {
  throw new Error('TODO 4: implement sendNotificationIdempotent');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Safe Lua release prevents stealing Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const fenceKey = 'labflow:lock:export-report:fence';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();
    const tokC = crypto.randomUUID();
    const fA = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokA, '160');
    await sleep(210); // A expired
    const fB = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokB, '600');
    const lateReleaseA = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokA);
    const fC = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokC, '600');
    const relB = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokB);
    console.log('fA=%d, fB=%d | late A release=%d (0=blocked) | C while B active=%d (0=blocked) | B release=%d',
      fA, fB, lateReleaseA, fC, relB);

    console.log('&#92;n=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===');
    const okRun = await runWithWatchdog(redis, 'nightly-sync', 180, async ({ fence, signal }) =&gt; {
      await sleep(290); // dài hơn TTL 180ms nhưng watchdog tự gia hạn
      return { finished: !signal.aborted, fence };
    });
    console.log('Long job with watchdog -&gt; acquired=%s, extensions&gt;=2:%s, value=%s',
      okRun.acquired, okRun.extensions &gt;= 2, JSON.stringify(okRun.value));

    let abortedReason = '';
    try {
      await runWithWatchdog(redis, 'stolen-job', 180, async ({ signal }) =&gt; {
        // Giả lập sự cố: khoá bị mất và worker khác chiếm lấy giữa chừng
        await redis.set('labflow:lock:stolen-job', 'other-worker-token', 'PX', 1000);
        await new Promise((resolve, reject) =&gt; {
          const t = setTimeout(resolve, 400);
          signal.addEventListener('abort', () =&gt; {
            clearTimeout(t);
            reject(signal.reason);
          });
        });
      });
    } catch (err) {
      abortedReason = err.message;
    }
    console.log('Watchdog abort on lost lock -&gt;', abortedReason);

    console.log('&#92;n=== 3. Fencing token stops stale write after GC pause ===');
    const store = new FencedStore();
    const k3 = 'labflow:lock:booking:BK-77';
    const fk3 = 'labflow:lock:booking:BK-77:fence';
    const fence1 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-A', '140');
    await sleep(190); // A dính GC pause quá TTL 140ms
    const fence2 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-B', '600');
    const writeB = store.write('BK-77', 'approved-by-B', fence2);
    const writeA = store.write('BK-77', 'stale-overwrite-by-A', fence1);
    console.log('Worker B write (fence=%d): %s', fence2, JSON.stringify(writeB));
    console.log('Worker A stale write (fence=%d): %s', fence1, JSON.stringify(writeA));
    console.log('Final DB row INTACT:', JSON.stringify(store.read('BK-77')));

    console.log('&#92;n=== 4. Idempotency replaces lock for duplicate-safe actions ===');
    const n1 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    const n2 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    console.log('Call 1:', JSON.stringify(n1), '| Call 2 (duplicate):', JSON.stringify(n2));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Expected output of <code>node 05-lock-fencing-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Safe Lua release prevents stealing Worker B lock ===
fA=1, fB=2 | late A release=0 (0=blocked) | C while B active=0 (0=blocked) | B release=1

=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===
Long job with watchdog -&gt; acquired=true, extensions&gt;=2:true, value={"finished":true,"fence":1}
Watchdog abort on lost lock -&gt; lock lost

=== 3. Fencing token stops stale write after GC pause ===
Worker B write (fence=2): {"accepted":true,"fence":2}
Worker A stale write (fence=1): {"accepted":false,"reason":"STALE_FENCE","currentFence":2}
Final DB row INTACT: {"value":"approved-by-B","fence":2}

=== 4. Idempotency replaces lock for duplicate-safe actions ===
Call 1: {"sent":true,"duplicate":false} | Call 2 (duplicate): {"sent":false,"duplicate":true}</div>
<p><strong>Done when:</strong> Section 1 shows <code>late A release=0</code> and <code>C while B active=0</code>; Section 2 passes both watchdog paths (<code>extensions&gt;=2:true</code> with <code>finished:true</code>, and <code>Watchdog abort on lost lock -&gt; lock lost</code>); Section 3 rejects Worker A's stale write (<code>"accepted":false,"reason":"STALE_FENCE"</code>) leaving <code>approved-by-B</code> intact; and Section 4 uses per-event <code>SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600</code> so Call 1 returns <code>"OK"</code> (<code>sent:true</code>) and Call 2 returns <code>null</code> (<code>duplicate:true</code>).</p>

<h4>Task 6 — 2 AM Incident PR Audit: diagnose and fix 4 silent Chapter 7 bugs</h4>
<p><strong>Why this step:</strong> On the job, concurrency bugs rarely arrive labeled "write a Lua script." They hide inside an urgent PR that passes single-user smoke tests and corrupts production data only under real traffic. This incident task combines Lessons 7.1, 7.2, 7.3, and 7.5 into one unannotated review harness.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>06-incident-pr-audit.mjs</code> as-is. Confirm it prints <code>AUDIT RESULT: 0/4 passed</code>.</li>
  <li>Diagnose and fix all four functions (<code>submitBookingBatch</code>, <code>reserveCreditsWatch</code>, <code>computeRefundLua</code>, and the lock/store pair <code>acquireLock</code>/<code>releaseLock</code>/<code>writeResource</code>) without touching the audit harness at the bottom. Re-run until you reach <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 6 Incident PR Audit (Starter): 06-incident-pr-audit.mjs
// Một PR gấp lúc 2 giờ sáng gom 4 lỗi chương 7 âm thầm.
// Chạy thử để thấy 0/4 passed, sau đó sửa 4 hàm (TODO 1–4) để đạt 4/4 passed!
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// BUG 1 (Bài 7.1): Nuốt lỗi runtime bên trong MULTI/EXEC
// TODO 1: Kiểm từng phần tử [err, val] trong replies; nếu có bất kỳ err nào thì trả { ok: false, errors }
// ============================================================================
async function submitBookingBatch(redis, qtyKey, badCounterKey, orderKey) {
  const replies = await redis
    .multi()
    .decr(qtyKey)
    .incr(badCounterKey) // lỗi runtime nếu badCounterKey chứa chuỗi
    .set(orderKey, 'ok')
    .exec();
  // BUG: chỉ kiểm replies !== null!
  if (replies !== null) return { ok: true, errors: [] };
  return { ok: false, errors: ['ABORTED'] };
}

// ============================================================================
// BUG 2 (Bài 7.2): Quên UNWATCH khi bỏ ghi làm rò rỉ phép canh trên kết nối
// TODO 2: WATCH trước khi đọc; nếu số dư &lt; amount phải gọi UNWATCH trước khi return!
// ============================================================================
async function reserveCreditsWatch(client, key, amount) {
  const cur = Number((await client.get(key)) ?? 0); // BUG: đọc TRƯỚC WATCH
  await client.watch(key);
  if (cur &lt; amount) {
    // BUG: quên await client.unwatch()!
    return { ok: false, reason: 'INSUFFICIENT' };
  }
  const res = await client.multi().decrby(key, amount).exec();
  return res !== null ? { ok: true } : { ok: false, reason: 'CONFLICT' };
}

// ============================================================================
// BUG 3 (Bài 7.3): Ba lỗi Lua gộp chung — ghép khoá trong script, quên or 0, cắt cụt số thực &amp; trả false
// TODO 3: Truyền khoá qua KEYS[1] bằng redis.eval(script, 1, 'labflow:credit:' + userId, String(rateFloat))
//         (rateFloat là ARGV[1]). Dùng local cur = tonumber(redis.call('GET', KEYS[1]) or 0).
//         - Nếu khoá vắng mặt hoặc cur &lt; 1 -&gt; trả { 0, '0' } (0 = không đủ tín dụng).
//         - Ngược lại -&gt; tính refund = cur * tonumber(ARGV[1]) và trả { 1, tostring(refund) } (1 = hợp lệ).
// ============================================================================
async function computeRefundLua(redis, userId, rateFloat) {
  const badScript = &#96;
    local k = 'labflow:credit:' .. ARGV[1]
    local cur = tonumber(redis.call('GET', k))
    if cur &lt; 1 then return false end
    local refund = cur * tonumber(ARGV[2])
    return refund
  &#96;;
  return await redis.eval(badScript, 0, userId, String(rateFloat));
}

// ============================================================================
// BUG 4 (Bài 7.5): Nhả khoá bằng DEL trơn + ghi xuống DB không kiểm fencing token
// TODO 4: Dùng lại ACQUIRE_FENCED_LUA và RELEASE_LOCK_LUA ở Nhiệm vụ 5:
//         - acquireLock: lockKey = &#96;labflow:prlock:&#36;{name}&#96;, fenceKey = &#96;labflow:prlock:&#36;{name}:fence&#96;
//           (khoá fence là một khoá riêng, KHÔNG đặt TTL, tăng INCR KEYS[2] trong cùng script Lua khi SET NX PX thành công).
//         - releaseLock: nhả bằng Lua so token trước khi DEL.
//         - writeResource: từ chối ghi nếu existing &amp;&amp; existing.fence &gt;= fence ({ accepted: false, reason: 'STALE_FENCE' }).
// ============================================================================
async function acquireLock(redis, name, ttlMs) {
  const token = crypto.randomUUID();
  const ok = await redis.set(&#96;labflow:prlock:&#36;{name}&#96;, token, 'PX', ttlMs, 'NX');
  if (!ok) return null;
  return { token, fence: 0 }; // BUG: không có fencing token
}

async function releaseLock(redis, name, token) {
  // BUG: DEL trơn xoá nhầm khoá của worker khác!
  return await redis.del(&#96;labflow:prlock:&#36;{name}&#96;);
}

function writeResource(store, id, value, fence) {
  // BUG: không kiểm fence -&gt; cho phép worker bị khựng ghi đè dữ liệu mới!
  store.set(id, { value, fence });
  return { accepted: true };
}

// ============================================================================
// HARNESS KIỂM TOÁN (KHÔNG SỬA PHẦN DƯỚI NÀY)
// ============================================================================
async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1: MULTI phải phát hiện lỗi runtime ở lệnh thứ 2
    await redis.set('pr:qty', '5');
    await redis.set('pr:bad', 'not-int');
    const c1 = await submitBookingBatch(redis, 'pr:qty', 'pr:bad', 'pr:order:1');
    const ok1 = c1.ok === false &amp;&amp; c1.errors.length === 1;
    console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (7.1 MULTI runtime error): ok=&#36;{c1.ok}, errors=&#36;{c1.errors.length}&#96;);
    if (ok1) passed++;

    // Check 2: WATCH phải UNWATCH khi bỏ ghi để không phá giao dịch kế tiếp trên cùng kết nối
    await redis.set('pr:wallet', '10');
    await redis.set('pr:other', 'v0');
    const r2 = await reserveCreditsWatch(redis, 'pr:wallet', 99);
    await peer.incr('pr:wallet'); // bên ngoài sửa pr:wallet
    const unrelated = await redis.multi().set('pr:other', 'v1').exec();
    const ok2 = r2.ok === false &amp;&amp; unrelated !== null &amp;&amp; (await redis.get('pr:other')) === 'v1';
    console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=&#36;{!r2.ok}, unrelatedCommitted=&#36;{unrelated !== null}&#96;);
    if (ok2) passed++;

    // Check 3: Lua phải xử lý khoá vắng mặt (trả [0, "0"]) và giữ nguyên số thực "3.75" qua KEYS[1]
    let c3Missing, c3Float;
    try {
      c3Missing = await computeRefundLua(redis, 'absent-user', 0.75);
      await redis.set('labflow:credit:u42', '5');
      c3Float = await computeRefundLua(redis, 'u42', 0.75);
    } catch (e) {
      c3Missing = e.message;
    }
    const ok3 =
      Array.isArray(c3Missing) &amp;&amp; c3Missing[0] === 0 &amp;&amp;
      Array.isArray(c3Float) &amp;&amp; c3Float[0] === 1 &amp;&amp; Number(c3Float[1]) === 3.75;
    console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (7.3 Lua types &amp; KEYS): missing=&#36;{JSON.stringify(c3Missing)}, float=&#36;{JSON.stringify(c3Float)}&#96;);
    if (ok3) passed++;

    // Check 4: Lua release không xoá khoá của B + fencing token chặn lượt ghi cũ của A
    const store = new Map();
    const lockA = await acquireLock(redis, 'job1', 120);
    await sleep(170); // A hết hạn
    const lockB = await acquireLock(redis, 'job1', 500);
    const lateDel = await releaseLock(redis, 'job1', lockA.token);
    const holderAfterLateDel = await redis.get('labflow:prlock:job1');
    const wB = writeResource(store, 'doc1', 'fresh-from-B', lockB.fence);
    const wA = writeResource(store, 'doc1', 'stale-from-A', lockA.fence);
    const ok4 =
      lateDel === 0 &amp;&amp;
      holderAfterLateDel === lockB.token &amp;&amp;
      wB.accepted === true &amp;&amp;
      wA.accepted === false &amp;&amp;
      store.get('doc1')?.value === 'fresh-from-B';
    console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (7.5 Lua release + fence): lateDel=&#36;{lateDel}, holderIntact=&#36;{holderAfterLateDel === lockB.token}, staleRejected=&#36;{!wA.accepted}, final=&#36;{store.get('doc1')?.value}&#96;);
    if (ok4) passed++;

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
<p><strong>Expected output BEFORE your fixes (<code>node 06-incident-pr-audit.mjs</code>):</strong></p>
<div class="out">[FAIL] Check 1 (7.1 MULTI runtime error): ok=true, errors=0
[FAIL] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=true, unrelatedCommitted=false
[FAIL] Check 3 (7.3 Lua types &amp; KEYS): missing="ERR user_script:4: attempt to compare nil with number script: 274e8f516b7d92b13f325746cefb0b1d4fe3f8cd, on @user_script:4.", float=undefined
[FAIL] Check 4 (7.5 Lua release + fence): lateDel=1, holderIntact=false, staleRejected=false, final=stale-from-A

AUDIT RESULT: 0/4 passed</div>
<p><strong>Expected output AFTER your fixes:</strong></p>
<div class="out">[PASS] Check 1 (7.1 MULTI runtime error): ok=false, errors=1
[PASS] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=true, unrelatedCommitted=true
[PASS] Check 3 (7.3 Lua types &amp; KEYS): missing=[0,"0"], float=[1,"3.75"]
[PASS] Check 4 (7.5 Lua release + fence): lateDel=0, holderIntact=true, staleRejected=true, final=fresh-from-B

AUDIT RESULT: 4/4 passed</div>
<p><strong>Done when:</strong> All four checks print <code>[PASS]</code> and the final line reads <code>AUDIT RESULT: 4/4 passed</code> without modifying the harness below the divider line.</p>

<h3>⚠️ Common mistakes</h3>
<ul>
  <li><strong>Symptom:</strong> <code>MULTI/EXEC</code> returns an array without throwing, yet one field in Redis is wrong and another was updated anyway. <strong>Cause:</strong> A runtime type error (like <code>INCR</code> on a non-integer or <code>WRONGTYPE</code>) fails only that single element; Redis never rolls back and <code>ioredis</code> puts the <code>Error</code> inside the tuple <code>[err, val]</code>. <strong>Fix:</strong> Always loop through every tuple returned by <code>.exec()</code> and treat any non-null <code>err</code> as a partial failure — and validate types before queuing.</li>
  <li><strong>Symptom:</strong> Random, unrelated <code>MULTI/EXEC</code> transactions fail with <code>null</code> on a busy Node.js server even when nobody touched their keys. <strong>Cause:</strong> An earlier handler called <code>WATCH</code> on a pooled connection and returned early without calling <code>UNWATCH</code>. <strong>Fix:</strong> Always call <code>UNWATCH</code> on every early exit path before <code>EXEC</code>/<code>DISCARD</code>, or use a dedicated connection for <code>WATCH</code> loops.</li>
  <li><strong>Symptom:</strong> A Lua script works on single-node localhost for months, then fails on Redis Cluster (covered in a later chapter, for awareness only — this lab runs on a single node) with <code>ERR Script attempted to access a non local key in a cluster node</code>, or truncates decimal scores/balances. <strong>Cause:</strong> Keys were concatenated dynamically inside Lua (<code>'user:' .. ARGV[1]</code>) instead of declared in <code>KEYS</code>, so Redis Cluster could not route the script to the right hash slot (by contrast, <code>CROSSSLOT</code> appears when multiple keys <em>already declared in <code>KEYS</code></em> map to different hash slots); or floats were returned directly without <code>tostring()</code>. <strong>Fix:</strong> Declare every touched key in <code>KEYS</code> so Cluster can route it, coerce inputs with <code>tonumber()</code>, wrap missing keys with <code>or 0</code>, return <code>1</code>/<code>0</code> for booleans, and return <code>tostring(x)</code> for decimals.</li>
  <li><strong>Symptom:</strong> <code>FUNCTION RESTORE</code> fails with a payload version or checksum error in Node.js. <strong>Cause:</strong> Reading <code>FUNCTION DUMP</code> with <code>redis.call()</code> converts binary RDB bytes into a UTF-8 string, corrupting non-UTF-8 bytes. <strong>Fix:</strong> Always fetch the binary dump via <code>redis.callBuffer('FUNCTION', 'DUMP')</code> and pass the intact <code>Buffer</code> to <code>FUNCTION RESTORE</code>.</li>
  <li><strong>Symptom:</strong> Two workers both report "acquired lock" and corrupt a database row during a traffic spike, even with Lua release in place. <strong>Cause:</strong> The lock TTL was shorter than p99 work time (or a GC pause stalled Worker A), and the watchdog either did not exist or ignored a <code>0</code> renewal return. <strong>Fix:</strong> Renew every <code>TTL/3</code> with an abort-on-zero watchdog, and protect correctness at the datastore using monotonic fencing tokens or idempotency constraints.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Lua script injection and the unkillable write script.</strong> Never interpolate user input into a Lua script string (<code>&#96;return redis.call('GET', '&#36;{userInput}')&#96;</code>). An attacker passing <code>') redis.call('FLUSHALL') --</code> achieves full arbitrary command execution inside Redis — the exact Redis equivalent of SQL injection. Always treat script source as a static constant and pass all variable data through <code>KEYS</code> and <code>ARGV</code>. Second, never loop over large collections (<code>KEYS *</code>, <code>SMEMBERS</code> on a million items) inside Lua or a Function: once a runaway script performs even <em>one write</em>, <code>SCRIPT KILL</code> / <code>FUNCTION KILL</code> refuses to stop it because Redis has no rollback, leaving <code>SHUTDOWN NOSAVE</code> (losing unsaved writes) as your only exit.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Redlock or a longer TTL as a correctness guarantee.</strong> Raising TTL from 5 s to 60 s or deploying five Redis primaries for Redlock removes single-node failover loss, but it still issues a wall-clock lease. A paused VM, swapped container, or stop-the-world GC pause cannot tell time has passed and will still wake up thinking it holds the lock. Use locks for <em>efficiency</em> (avoiding duplicate expensive work); get <em>correctness</em> from fencing tokens checked by the datastore, <code>UNIQUE</code> constraints, idempotency keys, or conditional updates (<code>WHERE status = 'pending'</code>).</p></div>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open one hint layer at a time only when stuck.</p>
<details><summary>Hint 1 — Mental model &amp; direction for Tasks 1–6</summary>
<ul>
  <li><strong>Task 1:</strong> In <code>ioredis</code>, <code>multi().exec()</code> returns <code>null</code> only when aborted by <code>WATCH</code>; otherwise it returns <code>[[err0, val0], [err1, val1], ...]</code>. Iterate through that array rather than trusting <code>replies !== null</code>.</li>
  <li><strong>Task 2:</strong> Think of <code>WATCH</code> as state attached to the TCP connection itself, not to a JavaScript variable. Ask two questions: (1) if another client writes between your read and your <code>WATCH</code>, will Redis notice? (2) when your function returns early without running <code>EXEC</code> or <code>DISCARD</code>, where does that watch live and what happens when the next request reuses the connection?</li>
  <li><strong>Task 3:</strong> Lua tables are 1-indexed (<code>KEYS[1]</code>, <code>ARGV[1]</code>) and every <code>ARGV</code> arrives as a string. Missing keys return Lua <code>false</code>, so <code>redis.call('GET', KEYS[1]) or 0</code> protects <code>tonumber()</code>.</li>
  <li><strong>Task 4:</strong> Functions replace global <code>KEYS</code>/<code>ARGV</code> with lowercase function arguments <code>(keys, args)</code>. Register read-only helpers with the table form containing <code>flags = { 'no-writes' }</code>.</li>
  <li><strong>Task 5:</strong> Separate two questions: how does a running worker notice it lost its lease mid-flight, and how does the target datastore distinguish a fresh write from a delayed one after a GC pause? Ask what breaks if the fence counter increments on failed attempts (or expires via TTL), and what the worker should do the moment renewal fails.</li>
  <li><strong>Task 6:</strong> Re-read the four failing lines printed by <code>06-incident-pr-audit.mjs</code> — each maps 1-to-1 to Lesson 7.1, 7.2, 7.3, and 7.5.</li>
</ul>
</details>

<details><summary>Hint 2 — Exact command shapes and edge cases</summary>
<ul>
  <li><strong>Task 1 (DISCARD):</strong> On a dedicated connection, run <code>await redis.call('MULTI')</code>, then <code>await redis.call('SET', key, '...')</code>, then <code>await redis.call('DISCARD')</code>.</li>
  <li><strong>Task 2 (WATCH loop &amp; hot-key benchmark):</strong> Put <code>await client.watch(fromKey, toKey)</code> at the very top of each loop iteration, call <code>await client.unwatch()</code> on every early <code>return</code> before <code>EXEC</code>, and re-<code>WATCH</code> on retry because <code>EXEC</code> clears all watches. For the benchmark: increment <code>execAttempts</code> right before every <code>.exec()</code> call; for Lua, pre-load once with <code>redis.script('LOAD', DECR_IF_POS_LUA)</code> and invoke <code>c.evalsha(sha, 1, 'labflow:hot:lua')</code> across all 20 connections with <code>Promise.all</code>.</li>
  <li><strong>Task 3 (SCRIPT KILL):</strong> Open two separate <code>ioredis</code> clients with <code>maxRetriesPerRequest: 1</code>. Set <code>CONFIG SET busy-reply-threshold 200</code>, start <code>victim.eval('while true do end', 0)</code> without awaiting immediately (attach <code>.catch()</code>), sleep 300 ms, let <code>rescuer</code> hit <code>BUSY</code> on <code>GET</code>, then call <code>rescuer.script('KILL')</code> and restore the old threshold.</li>
  <li><strong>Task 4 (DUMP/RESTORE):</strong> Use <code>const dumpBuf = await redis.callBuffer('FUNCTION', 'DUMP')</code> so Node preserves raw bytes; then <code>await redis.call('FUNCTION', 'FLUSH')</code> and <code>await redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE')</code>.</li>
  <li><strong>Task 5 (Lock, watchdog, FencedStore &amp; idempotency):</strong> Combine <code>SET NX PX</code> and <code>INCR fence</code> in one Lua script using <code>lockKey = labflow:lock:&#36;{name}</code> and a no-TTL <code>fenceKey = &#36;{lockKey}:fence</code>. Inside the watchdog timer, if <code>ok !== 1</code>, immediately call <code>clearInterval(timer)</code> and <code>controller.abort(new Error('lock lost'))</code>. In <code>FencedStore</code>, reject writes when <code>existing &amp;&amp; existing.fence &gt;= fence</code>. For idempotency, use <code>await redis.set(&#96;labflow:sent:&#36;{eventId}&#96;, '1', 'EX', 3600, 'NX')</code> — it returns <code>'OK'</code> on the first call and <code>null</code> on duplicates.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution snippets for the trickiest parts</summary>
<p><strong>Token bucket core (Task 3):</strong></p>
<pre><code class="language-lua">local data = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(data[1])
local ts = tonumber(data[2])
if not tokens or not ts then
  tokens = capacity
  ts = now
else
  local elapsed = math.max(0, (now - ts) / 1000.0)
  tokens = math.min(capacity, tokens + elapsed * rate)
end
local allowed = 0
if tokens &gt;= cost then
  tokens = tokens - cost
  allowed = 1
end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
redis.call('PEXPIRE', KEYS[1], 60000)
return { allowed, tostring(tokens) }</code></pre>
<p><strong>Fenced acquire + watchdog abort (Task 5):</strong></p>
<pre><code class="language-lua">local ok = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2])
if not ok then return 0 end
return redis.call('INCR', KEYS[2])</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — MULTI/EXEC reply inspection, session isolation, pipeline reads, and DISCARD</td><td>1.5</td><td><code>01-multi-fixed.mjs</code> reports <code>PARTIAL_FAILURE</code> on runtime error index 1, creates session with valid TTL, reads 3 dashboard counters via pipeline, and keeps key <code>original</code> after <code>DISCARD</code>.</td></tr>
    <tr><td>Task 2 — Leak-free WATCH/UNWATCH transfer loop &amp; hot-key benchmark</td><td>1.5</td><td><code>02-watch-fixed.mjs</code> commits unrelated tx after early <code>UNWATCH</code>, preserves <code>A + B = 200</code> across 20 concurrent transfers, and demonstrates Lua <code>scriptCalls=500 (1.00x)</code> alongside <code>WATCH execAttempts &gt;= 500</code>.</td></tr>
    <tr><td>Task 3 — 5 Lua type rules, EVALSHA/NOSCRIPT fallback, 3 scripts, and SCRIPT KILL</td><td>2</td><td><code>03-lua-fixed.mjs</code> keeps <code>"4.8"</code>, recovers from <code>SCRIPT FLUSH</code>, clamps cart to 0 and deletes field, computes deterministic token bucket <code>"3.5"</code>, handles <code>pcall</code>, and rescues via <code>SCRIPT KILL</code>.</td></tr>
    <tr><td>Task 4 — Redis Functions library, version gate, FCALL_RO, and DUMP/RESTORE</td><td>1.5</td><td><code>04-functions-fixed.mjs</code> passes 7.0+ gate, rejects <code>FCALL_RO</code> on <code>reserve_kit</code> while accepting <code>peek_kit</code>, and preserves the library across <code>DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE</code>.</td></tr>
    <tr><td>Task 5 — Safe Lua lock, aborting watchdog, fencing token, and idempotency</td><td>2</td><td><code>05-lock-fencing-fixed.mjs</code> blocks late release (<code>0</code>), extends long jobs and aborts on lost lock (<code>lock lost</code>), rejects stale writes with <code>STALE_FENCE</code>, and deduplicates notifications via per-event <code>SET NX EX</code>.</td></tr>
    <tr><td>Task 6 — 2 AM Incident PR Audit</td><td>1.5</td><td><code>06-incident-pr-audit.mjs</code> turns from <code>0/4 passed</code> to <code>AUDIT RESULT: 4/4 passed</code> without editing the test harness.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 solution scripts exit with code <code>0</code> against live Redis 7.4+ with zero skipped checks.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your implementations against the reference solutions below. Focus on <em>why</em> each invariant holds: inspecting every tuple from <code>MULTI</code>, calling <code>UNWATCH</code> on every early return, declaring keys strictly in <code>KEYS</code>, passing binary <code>Buffer</code> for <code>FUNCTION DUMP</code>, and checking fencing tokens at the target store.</p>

<p><strong>Task 1 solution (<code>01-multi-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 1 Solution: 01-multi-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function inspectMultiReplies(replies) {
  if (replies === null) {
    return { status: 'ABORTED_BY_WATCH', values: [], errors: [] };
  }
  const values = [];
  const errors = [];
  for (let i = 0; i &lt; replies.length; i++) {
    const [err, val] = replies[i];
    if (err) {
      errors.push({ index: i, message: err.message });
    }
    values.push(val);
  }
  return {
    status: errors.length &gt; 0 ? 'PARTIAL_FAILURE' : 'OK',
    values,
    errors,
  };
}

export async function createSessionAtomically(redis, sid, uid, ttlSec) {
  const key = &#96;labflow:sess:&#36;{sid}&#96;;
  const replies = await redis
    .multi()
    .hset(key, { user: String(uid), role: 'student' })
    .expire(key, ttlSec)
    .exec();
  const checked = inspectMultiReplies(replies);
  if (checked.status !== 'OK') {
    throw new Error(&#96;createSessionAtomically failed: &#36;{JSON.stringify(checked.errors)}&#96;);
  }
  return checked.values;
}

export async function readDashboardStats(redis, roomId) {
  const replies = await redis
    .pipeline()
    .get(&#96;labflow:views:&#36;{roomId}&#96;)
    .get(&#96;labflow:likes:&#36;{roomId}&#96;)
    .get(&#96;labflow:bookings:&#36;{roomId}&#96;)
    .exec();
  const checked = inspectMultiReplies(replies);
  if (checked.status !== 'OK') {
    throw new Error(&#96;readDashboardStats failed: &#36;{JSON.stringify(checked.errors)}&#96;);
  }
  const [views, likes, bookings] = checked.values;
  return {
    views: Number(views ?? 0),
    likes: Number(likes ?? 0),
    bookings: Number(bookings ?? 0),
  };
}

export async function queueThenDiscard(redis, key) {
  await redis.call('MULTI');
  await redis.call('SET', key, 'should-not-commit');
  return await redis.call('DISCARD');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Catch runtime errors inside MULTI ===');
    await redis.set('labflow:kit:esp32:status', 'ready');
    await redis.set('labflow:kit:esp32:qty', '10');
    const raw = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')
      .incr('labflow:kit:esp32:status')
      .set('labflow:order:901', 'confirmed')
      .exec();
    const checked = inspectMultiReplies(raw);
    console.log('Status:', checked.status);
    console.log('Errors:', JSON.stringify(checked.errors));
    console.log('Values:', JSON.stringify(checked.values));

    console.log('&#92;n=== 2. MULTI for isolation: session never exists without TTL ===');
    await createSessionAtomically(redis, 's-701', 2026, 1800);
    const sess = await redis.hgetall('labflow:sess:s-701');
    const ttl = await redis.ttl('labflow:sess:s-701');
    console.log('Session:', JSON.stringify(sess), 'TTL_in_range:', ttl &gt; 1700 &amp;&amp; ttl &lt;= 1800);

    console.log('&#92;n=== 3. Pipeline for independent reads (no MULTI overhead needed) ===');
    await redis.mset(
      'labflow:views:A101', '420',
      'labflow:likes:A101', '58',
      'labflow:bookings:A101', '19'
    );
    const stats = await readDashboardStats(redis, 'A101');
    console.log('Dashboard stats:', JSON.stringify(stats));

    console.log('&#92;n=== 4. DISCARD drops queued commands cleanly ===');
    await redis.set('labflow:draft:room', 'original');
    const discardRes = await queueThenDiscard(redis, 'labflow:draft:room');
    console.log('DISCARD reply:', discardRes, '| key value:', await redis.get('labflow:draft:room'));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Catch runtime errors inside MULTI ===
Status: PARTIAL_FAILURE
Errors: [{"index":1,"message":"ERR value is not an integer or out of range"}]
Values: [9,null,"OK"]

=== 2. MULTI for isolation: session never exists without TTL ===
Session: {"user":"2026","role":"student"} TTL_in_range: true

=== 3. Pipeline for independent reads (no MULTI overhead needed) ===
Dashboard stats: {"views":420,"likes":58,"bookings":19}

=== 4. DISCARD drops queued commands cleanly ===
DISCARD reply: OK | key value: original</div>

<p><strong>Task 2 solution (<code>02-watch-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 2 Solution: 02-watch-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export async function transferQuota(client, fromKey, toKey, amount, maxRetries = 10) {
  for (let attempt = 0; attempt &lt; maxRetries; attempt++) {
    await client.watch(fromKey, toKey);
    const [rawFrom] = await client.mget(fromKey, toKey);
    const bal = Number(rawFrom ?? 0);
    if (bal &lt; amount) {
      await client.unwatch();
      return { ok: false, reason: 'INSUFFICIENT', attempts: attempt + 1 };
    }
    const replies = await client
      .multi()
      .decrby(fromKey, amount)
      .incrby(toKey, amount)
      .exec();
    if (replies !== null) {
      const err = replies.find(([e]) =&gt; e !== null)?.[0];
      if (err) throw err;
      return { ok: true, attempts: attempt + 1 };
    }
    const backoff = Math.floor(Math.random() * (attempt + 1) * 4) + 1;
    await sleep(backoff);
  }
  return { ok: false, reason: 'MAX_RETRIES', attempts: maxRetries };
}

const DECR_IF_POS_LUA = &#96;
local cur = tonumber(redis.call('GET', KEYS[1]) or 0)
if cur &lt; 1 then return 0 end
return redis.call('DECR', KEYS[1])
&#96;;

export async function benchmarkHotKey(port, clientsCount = 20, opsPerClient = 25) {
  const totalOps = clientsCount * opsPerClient;
  const admin = new Redis({ host: '127.0.0.1', port });
  const conns = Array.from({ length: clientsCount }, () =&gt; new Redis({ host: '127.0.0.1', port }));
  try {
    // 1. WATCH benchmark
    await admin.set('labflow:hot:watch', String(totalOps));
    let wOk = 0;
    let wAttempts = 0;
    let wGaveUp = 0;
    const wStart = performance.now();
    await Promise.all(
      conns.map(async (c) =&gt; {
        for (let i = 0; i &lt; opsPerClient; i++) {
          let done = false;
          for (let attempt = 0; attempt &lt; 15; attempt++) {
            await c.watch('labflow:hot:watch');
            const cur = Number((await c.get('labflow:hot:watch')) ?? 0);
            if (cur &lt; 1) {
              await c.unwatch();
              break;
            }
            wAttempts++;
            const res = await c.multi().decr('labflow:hot:watch').exec();
            if (res !== null) {
              wOk++;
              done = true;
              break;
            }
            await sleep(Math.floor(Math.random() * (attempt + 1) * 2) + 1);
          }
          if (!done) wGaveUp++;
        }
      })
    );
    const wWall = Math.round(performance.now() - wStart);

    // 2. Lua benchmark
    await admin.set('labflow:hot:lua', String(totalOps));
    const sha = await admin.script('LOAD', DECR_IF_POS_LUA);
    let lOk = 0;
    let lCalls = 0;
    const lStart = performance.now();
    await Promise.all(
      conns.map(async (c) =&gt; {
        for (let i = 0; i &lt; opsPerClient; i++) {
          lCalls++;
          await c.evalsha(sha, 1, 'labflow:hot:lua');
          lOk++;
        }
      })
    );
    const lWall = Math.round(performance.now() - lStart);

    return {
      watch: { succeeded: wOk, execAttempts: wAttempts, gaveUp: wGaveUp, wallMs: wWall },
      lua: { succeeded: lOk, scriptCalls: lCalls, wallMs: lWall },
    };
  } finally {
    await Promise.all([admin.quit(), ...conns.map((c) =&gt; c.quit())]);
  }
}

async function main() {
  const admin = new Redis({ host: '127.0.0.1', port: PORT });
  const workers = Array.from({ length: 4 }, () =&gt; new Redis({ host: '127.0.0.1', port: PORT }));
  try {
    await admin.flushdb();

    console.log('=== 1. Safe UNWATCH prevents connection-pool leak ===');
    await admin.set('labflow:wallet:sv1', '5');
    await admin.set('labflow:wallet:sv2', '100');
    await admin.set('labflow:profile:sv9', 'old');
    const low = await transferQuota(workers[0], 'labflow:wallet:sv1', 'labflow:wallet:sv2', 50);
    await admin.incr('labflow:wallet:sv1');
    const unrelated = await workers[0].multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Insufficient transfer:', JSON.stringify(low));
    console.log('Unrelated tx on same conn:', unrelated !== null ? 'COMMITTED' : 'LEAKED_ABORT',
      '| profile:sv9=', await admin.get('labflow:profile:sv9'));

    console.log('&#92;n=== 2. Concurrent multi-key transfer preserves total invariant ===');
    await admin.set('labflow:wallet:A', '100');
    await admin.set('labflow:wallet:B', '100');
    const results = await Promise.all(
      workers.map(async (w, idx) =&gt; {
        const out = [];
        for (let i = 0; i &lt; 5; i++) {
          const from = (idx + i) % 2 === 0 ? 'labflow:wallet:A' : 'labflow:wallet:B';
          const to = from === 'labflow:wallet:A' ? 'labflow:wallet:B' : 'labflow:wallet:A';
          out.push(await transferQuota(w, from, to, 7, 25));
        }
        return out;
      })
    );
    const flat = results.flat();
    const okCount = flat.filter((r) =&gt; r.ok).length;
    const totalRetries = flat.reduce((s, r) =&gt; s + (r.attempts - 1), 0);
    const balA = Number(await admin.get('labflow:wallet:A'));
    const balB = Number(await admin.get('labflow:wallet:B'));
    console.log('Transfers ok=%d/%d | retries=%d | A=%d, B=%d, total=%d (expected 200)',
      okCount, flat.length, totalRetries, balA, balB, balA + balB);

    console.log('&#92;n=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===');
    const bench = await benchmarkHotKey(PORT, 20, 25);
    const amp = (bench.watch.execAttempts / Math.max(1, bench.watch.succeeded)).toFixed(2);
    console.log(&#96;WATCH: ok=&#36;{bench.watch.succeeded}/500 | execAttempts=&#36;{bench.watch.execAttempts} (&#36;{amp}x) | gaveUp=&#36;{bench.watch.gaveUp} | wall=&#36;{bench.watch.wallMs}ms&#96;);
    console.log(&#96;LUA:   ok=&#36;{bench.lua.succeeded}/500 | scriptCalls=&#36;{bench.lua.scriptCalls} (1.00x) | wall=&#36;{bench.lua.wallMs}ms&#96;);
  } finally {
    await Promise.all([admin.quit(), ...workers.map((w) =&gt; w.quit())]);
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Safe UNWATCH prevents connection-pool leak ===
Insufficient transfer: {"ok":false,"reason":"INSUFFICIENT","attempts":1}
Unrelated tx on same conn: COMMITTED | profile:sv9= updated

=== 2. Concurrent multi-key transfer preserves total invariant ===
Transfers ok=20/20 | retries=6 | A=100, B=100, total=200 (expected 200)

=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===
WATCH: ok=500/500 | execAttempts=825 (1.65x) | gaveUp=0 | wall=126ms
LUA:   ok=500/500 | scriptCalls=500 (1.00x) | wall=8ms</div>

<p><strong>Task 3 solution (<code>03-lua-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 3 Solution: 03-lua-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function evalCached(redis, cacheMap, name, script, keys, args) {
  let sha = cacheMap.get(name);
  if (!sha) {
    sha = await redis.script('LOAD', script);
    cacheMap.set(name, sha);
  }
  try {
    const value = await redis.evalsha(sha, keys.length, ...keys, ...args);
    return { value, recoveredFromNoScript: false };
  } catch (err) {
    if (err.message &amp;&amp; err.message.includes('NOSCRIPT')) {
      const value = await redis.eval(script, keys.length, ...keys, ...args);
      return { value, recoveredFromNoScript: true };
    }
    throw err;
  }
}

export const CLAMPED_CART_DEC_LUA = &#96;
local n = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if n &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return n
&#96;;

export const TOKEN_BUCKET_LUA = &#96;
local capacity = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local cost = tonumber(ARGV[4])
local data = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(data[1])
local ts = tonumber(data[2])
if not tokens or not ts then
  tokens = capacity
  ts = now
else
  local elapsed = math.max(0, (now - ts) / 1000.0)
  tokens = math.min(capacity, tokens + elapsed * rate)
end
local allowed = 0
if tokens &gt;= cost then
  tokens = tokens - cost
  allowed = 1
end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
redis.call('PEXPIRE', KEYS[1], 60000)
return { allowed, tostring(tokens) }
&#96;;

export const SAFE_PCALL_INCR_LUA = &#96;
local ok = redis.pcall('INCR', KEYS[1])
if type(ok) == 'table' and ok.err then
  return 'handled: ' .. ok.err
end
return ok
&#96;;

export async function rescueStuckScript(port) {
  const victim = new Redis({ host: '127.0.0.1', port, maxRetriesPerRequest: 1 });
  const rescuer = new Redis({ host: '127.0.0.1', port, maxRetriesPerRequest: 1 });
  let prevThreshold = '5000';
  try {
    const cfg = await rescuer.config('GET', 'busy-reply-threshold');
    prevThreshold = cfg[1] ?? '5000';
    await rescuer.config('SET', 'busy-reply-threshold', '200');

    let victimErr = '';
    const stuckPromise = victim.eval('while true do end', 0).catch((e) =&gt; {
      victimErr = e.message;
    });

    await new Promise((r) =&gt; setTimeout(r, 300));

    let busyErr = '';
    try {
      await rescuer.get('labflow:any');
    } catch (e) {
      busyErr = e.message;
    }

    const killReply = await rescuer.script('KILL');
    await stuckPromise;
    const pingAfter = await rescuer.ping();
    await rescuer.config('SET', 'busy-reply-threshold', prevThreshold);

    return { busyErr, killReply, victimErr, pingAfter };
  } finally {
    await victim.quit().catch(() =&gt; victim.disconnect());
    await rescuer.quit().catch(() =&gt; rescuer.disconnect());
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Clean Lua type conversions + protocol replies ===');
    const floatStr = await redis.eval('return tostring(4.8)', 0);
    const boolInt = await redis.eval('if tonumber(ARGV[1]) &lt; tonumber(ARGV[2]) then return 1 else return 0 end', 0, '10', '9');
    const packed = await redis.eval('local t = {}; table.insert(t, 1); table.insert(t, 2); table.insert(t, 4); return t', 0);
    const absentSafe = await redis.eval("return tonumber(redis.call('GET', KEYS[1]) or 0)", 1, 'labflow:absent:stock');
    const customOk = await redis.eval("return { ok = 'RESERVED' }", 0);
    let customErr = '';
    try {
      await redis.eval("return { err = 'ERR_OUT_OF_STOCK' }", 0);
    } catch (e) {
      customErr = e.message;
    }
    console.log('floatStr=%s | cmp("10"&lt;"9")=%d | packed=%s | absent=%d | ok=%s | err=%s',
      floatStr, boolInt, JSON.stringify(packed), absentSafe, customOk, customErr);

    console.log('&#92;n=== 2. EVALSHA with automatic NOSCRIPT fallback ===');
    const shaCache = new Map();
    const getScript = "return redis.call('GET', KEYS[1])";
    await redis.set('labflow:hello', 'world');
    const first = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    await redis.script('FLUSH');
    const afterFlush = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    console.log('Before flush:', JSON.stringify(first));
    console.log('After SCRIPT FLUSH:', JSON.stringify(afterFlush));

    console.log('&#92;n=== 3. Three production Lua scripts ===');
    await redis.hset('labflow:cart:sv1', 'esp32', '2');
    const c1 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-1');
    const c2 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-5');
    const fieldExists = await redis.hexists('labflow:cart:sv1', 'esp32');
    console.log('Clamped cart -&gt; after -1: %d | after -5: %d | fieldExists: %d', c1, c2, fieldExists);

    const tb1 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '1000', '1');
    const tb2 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '1');
    const tb3 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '4');
    console.log('Token bucket -&gt; t=1000 cost 1: %s | t=2000(+0.5) cost 1: %s | t=2000 cost 4: %s',
      JSON.stringify(tb1), JSON.stringify(tb2), JSON.stringify(tb3));

    await redis.set('labflow:badint', 'not-a-number');
    const pcallRes = await redis.eval(SAFE_PCALL_INCR_LUA, 1, 'labflow:badint');
    console.log('pcall result:', pcallRes);

    console.log('&#92;n=== 4. Rescue runaway read-only script with SCRIPT KILL ===');
    const rescued = await rescueStuckScript(PORT);
    console.log('BUSY error:', rescued.busyErr);
    console.log('SCRIPT KILL:', rescued.killReply, '| victimErr:', rescued.victimErr, '| PING after:', rescued.pingAfter);
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Clean Lua type conversions + protocol replies ===
floatStr=4.8 | cmp("10"&lt;"9")=0 | packed=[1,2,4] | absent=0 | ok=RESERVED | err=ERR_OUT_OF_STOCK

=== 2. EVALSHA with automatic NOSCRIPT fallback ===
Before flush: {"value":"world","recoveredFromNoScript":false}
After SCRIPT FLUSH: {"value":"world","recoveredFromNoScript":true}

=== 3. Three production Lua scripts ===
Clamped cart -&gt; after -1: 1 | after -5: 0 | fieldExists: 0
Token bucket -&gt; t=1000 cost 1: [1,"4"] | t=2000(+0.5) cost 1: [1,"3.5"] | t=2000 cost 4: [0,"3.5"]
pcall result: handled: ERR value is not an integer or out of range

=== 4. Rescue runaway read-only script with SCRIPT KILL ===
BUSY error: BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
SCRIPT KILL: OK | victimErr: ERR Script killed by user with SCRIPT KILL... script: 694a5fe1ddb97a4c6a1bf299d9537c7d3d0f84e7, on @user_script:1. | PING after: PONG</div>

<p><strong>Task 4 solution (<code>04-functions-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 4 Solution: 04-functions-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export const LABFLOW_INV_LIB = &#96;#!lua name=labflow_inv

local function reserve_kit(keys, args)
  local stock = tonumber(redis.call('GET', keys[1]) or 0)
  local qty = tonumber(args[1])
  if not qty or qty &lt;= 0 then
    return { err = 'ERR_INVALID_QTY' }
  end
  if stock &lt; qty then
    return { err = 'ERR_INSUFFICIENT_STOCK' }
  end
  local rem = redis.call('DECRBY', keys[1], qty)
  redis.call('HSET', keys[2], args[2], tostring(qty))
  return rem
end

local function peek_kit(keys, args)
  return redis.call('GET', keys[1]) or '0'
end

redis.register_function('reserve_kit', reserve_kit)
redis.register_function({
  function_name = 'peek_kit',
  callback = peek_kit,
  description = 'Read kit stock without modifying it',
  flags = { 'no-writes' },
})
&#96;;

export async function assertFunctionsSupported(redis) {
  const info = await redis.info('server');
  const m = info.match(/redis_version:(&#92;d+&#92;.&#92;d+&#92;.&#92;d+)/);
  if (!m) throw new Error('Cannot parse redis_version from INFO server');
  const redisVersion = m[1];
  const major = Number(redisVersion.split('.')[0]);
  if (major &lt; 7) {
    throw new Error(&#96;Redis Functions require Redis 7.0+, found &#36;{redisVersion}&#96;);
  }
  const cmd = await redis.call('COMMAND', 'INFO', 'fcall');
  if (!Array.isArray(cmd) || !cmd[0]) {
    throw new Error('FCALL command unavailable (server disabled scripting/functions)');
  }
  return { redisVersion, fcallSupported: true };
}

export async function backupAndRestoreFunctions(redis) {
  const dumpBuf = await redis.callBuffer('FUNCTION', 'DUMP');
  await redis.call('FUNCTION', 'FLUSH');
  const restoreReply = await redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE');
  return { dumpBytes: dumpBuf.length, restoreReply };
}

export function chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {}) {
  if (!supportsFunctions) return 'EVAL';
  return sharedAcrossServices ? 'REDIS_FUNCTIONS' : 'EVAL';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    console.log('=== 1. Version &amp; COMMAND INFO gate (fail loud) ===');
    const envCheck = await assertFunctionsSupported(redis);
    console.log('Redis supports Functions:', envCheck.fcallSupported, '| major &gt;= 7:', Number(envCheck.redisVersion.split('.')[0]) &gt;= 7);

    console.log('&#92;n=== 2. Load library labflow_inv &amp; inspect metadata ===');
    const libName = await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const list = await redis.call('FUNCTION', 'LIST', 'LIBRARYNAME', 'labflow_inv');
    const stats = await redis.call('FUNCTION', 'STATS');
    const engineIdx = stats.indexOf('engines');
    const luaStats = stats[engineIdx + 1][1];
    console.log('Loaded library:', libName, '| list count:', list.length, '| stats:', JSON.stringify(luaStats));

    console.log('&#92;n=== 3. FCALL write vs FCALL_RO read-only contract ===');
    await redis.set('labflow:stock:esp32', '10');
    const rem1 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '3', 'order:88');
    const peek1 = await redis.call('FCALL_RO', 'peek_kit', 1, 'labflow:stock:esp32');
    const reserved = await redis.hgetall('labflow:reserved:esp32');
    let roWriteErr = '';
    try {
      await redis.call('FCALL_RO', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '1', 'order:89');
    } catch (e) {
      roWriteErr = e.message;
    }
    let overbookErr = '';
    try {
      await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '20', 'order:90');
    } catch (e) {
      overbookErr = e.message;
    }
    console.log('After reserve 3 -&gt; remaining=%d | FCALL_RO peek=%s | reserved=%s', rem1, peek1, JSON.stringify(reserved));
    console.log('FCALL_RO on write fn:', roWriteErr);
    console.log('Overbook error:', overbookErr);

    console.log('&#92;n=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===');
    await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const mig = await backupAndRestoreFunctions(redis);
    const rem2 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '2', 'order:91');
    console.log(&#96;DUMP bytes &gt; 0: &#36;{mig.dumpBytes &gt; 0} | RESTORE: &#36;{mig.restoreReply} | FCALL after restore -&gt; remaining=&#36;{rem2}&#96;);

    console.log('&#92;n=== 5. EVAL vs Functions decision matrix ===');
    console.log('Single service, 5-line unlock:', chooseProgrammability({ sharedAcrossServices: false, supportsFunctions: true }));
    console.log('3 services sharing inventory:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: true }));
    console.log('Managed Redis without Functions:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: false }));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Version &amp; COMMAND INFO gate (fail loud) ===
Redis supports Functions: true | major &gt;= 7: true

=== 2. Load library labflow_inv &amp; inspect metadata ===
Loaded library: labflow_inv | list count: 1 | stats: ["libraries_count",1,"functions_count",2]

=== 3. FCALL write vs FCALL_RO read-only contract ===
After reserve 3 -&gt; remaining=7 | FCALL_RO peek=7 | reserved={"order:88":"3"}
FCALL_RO on write fn: ERR Can not execute a script with write flag using *_ro command.
Overbook error: ERR_INSUFFICIENT_STOCK

=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===
DUMP bytes &gt; 0: true | RESTORE: OK | FCALL after restore -&gt; remaining=5

=== 5. EVAL vs Functions decision matrix ===
Single service, 5-line unlock: EVAL
3 services sharing inventory: REDIS_FUNCTIONS
Managed Redis without Functions: EVAL</div>

<p><strong>Task 5 solution (<code>05-lock-fencing-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 5 Solution: 05-lock-fencing-fixed.mjs
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export const ACQUIRE_FENCED_LUA = &#96;
local ok = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2])
if not ok then
  return 0
end
return redis.call('INCR', KEYS[2])
&#96;;

export const RELEASE_LOCK_LUA = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
&#96;;

export const EXTEND_LOCK_LUA = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('PEXPIRE', KEYS[1], ARGV[2])
end
return 0
&#96;;

export async function runWithWatchdog(redis, name, ttlMs, workFn) {
  const lockKey = &#96;labflow:lock:&#36;{name}&#96;;
  const fenceKey = &#96;labflow:lock:&#36;{name}:fence&#96;;
  const token = crypto.randomUUID();
  const fence = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, token, String(ttlMs));
  if (!fence) return { acquired: false };

  const controller = new AbortController();
  let extensions = 0;
  const intervalMs = Math.max(20, Math.floor(ttlMs / 3));
  const timer = setInterval(async () =&gt; {
    try {
      const ok = await redis.eval(EXTEND_LOCK_LUA, 1, lockKey, token, String(ttlMs));
      if (ok === 1) {
        extensions++;
      } else {
        clearInterval(timer);
        controller.abort(new Error('lock lost'));
      }
    } catch (err) {
      clearInterval(timer);
      controller.abort(err);
    }
  }, intervalMs);
  timer.unref?.();

  try {
    const value = await workFn({ fence, token, signal: controller.signal });
    return { acquired: true, fence, extensions, value };
  } finally {
    clearInterval(timer);
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).catch(() =&gt; {});
  }
}

export class FencedStore {
  constructor() {
    this.rows = new Map();
  }
  write(id, value, fence) {
    const existing = this.rows.get(id);
    if (existing &amp;&amp; existing.fence &gt;= fence) {
      return { accepted: false, reason: 'STALE_FENCE', currentFence: existing.fence };
    }
    this.rows.set(id, { value, fence });
    return { accepted: true, fence };
  }
  read(id) {
    return this.rows.get(id) ?? null;
  }
}

export async function sendNotificationIdempotent(redis, eventId) {
  const key = &#96;labflow:sent:&#36;{eventId}&#96;;
  const res = await redis.set(key, '1', 'EX', 3600, 'NX');
  if (res === 'OK') {
    return { sent: true, duplicate: false };
  }
  return { sent: false, duplicate: true };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Safe Lua release prevents stealing Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const fenceKey = 'labflow:lock:export-report:fence';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();
    const tokC = crypto.randomUUID();
    const fA = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokA, '160');
    await sleep(210);
    const fB = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokB, '600');
    const lateReleaseA = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokA);
    const fC = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokC, '600');
    const relB = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokB);
    console.log('fA=%d, fB=%d | late A release=%d (0=blocked) | C while B active=%d (0=blocked) | B release=%d',
      fA, fB, lateReleaseA, fC, relB);

    console.log('&#92;n=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===');
    const okRun = await runWithWatchdog(redis, 'nightly-sync', 180, async ({ fence, signal }) =&gt; {
      await sleep(290);
      return { finished: !signal.aborted, fence };
    });
    console.log('Long job with watchdog -&gt; acquired=%s, extensions&gt;=2:%s, value=%s',
      okRun.acquired, okRun.extensions &gt;= 2, JSON.stringify(okRun.value));

    let abortedReason = '';
    try {
      await runWithWatchdog(redis, 'stolen-job', 180, async ({ signal }) =&gt; {
        await redis.set('labflow:lock:stolen-job', 'other-worker-token', 'PX', 1000);
        await new Promise((resolve, reject) =&gt; {
          const t = setTimeout(resolve, 400);
          signal.addEventListener('abort', () =&gt; {
            clearTimeout(t);
            reject(signal.reason);
          });
        });
      });
    } catch (err) {
      abortedReason = err.message;
    }
    console.log('Watchdog abort on lost lock -&gt;', abortedReason);

    console.log('&#92;n=== 3. Fencing token stops stale write after GC pause ===');
    const store = new FencedStore();
    const k3 = 'labflow:lock:booking:BK-77';
    const fk3 = 'labflow:lock:booking:BK-77:fence';
    const fence1 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-A', '140');
    await sleep(190);
    const fence2 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-B', '600');
    const writeB = store.write('BK-77', 'approved-by-B', fence2);
    const writeA = store.write('BK-77', 'stale-overwrite-by-A', fence1);
    console.log('Worker B write (fence=%d): %s', fence2, JSON.stringify(writeB));
    console.log('Worker A stale write (fence=%d): %s', fence1, JSON.stringify(writeA));
    console.log('Final DB row INTACT:', JSON.stringify(store.read('BK-77')));

    console.log('&#92;n=== 4. Idempotency replaces lock for duplicate-safe actions ===');
    const n1 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    const n2 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    console.log('Call 1:', JSON.stringify(n1), '| Call 2 (duplicate):', JSON.stringify(n2));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Safe Lua release prevents stealing Worker B lock ===
fA=1, fB=2 | late A release=0 (0=blocked) | C while B active=0 (0=blocked) | B release=1

=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===
Long job with watchdog -&gt; acquired=true, extensions&gt;=2:true, value={"finished":true,"fence":1}
Watchdog abort on lost lock -&gt; lock lost

=== 3. Fencing token stops stale write after GC pause ===
Worker B write (fence=2): {"accepted":true,"fence":2}
Worker A stale write (fence=1): {"accepted":false,"reason":"STALE_FENCE","currentFence":2}
Final DB row INTACT: {"value":"approved-by-B","fence":2}

=== 4. Idempotency replaces lock for duplicate-safe actions ===
Call 1: {"sent":true,"duplicate":false} | Call 2 (duplicate): {"sent":false,"duplicate":true}</div>

<p><strong>Task 6 solution (<code>06-incident-pr-audit-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 6 Incident PR Audit (Solution): 06-incident-pr-audit-fixed.mjs
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// FIX 1 (Bài 7.1): Duyệt từng cặp [err, val] trong replies
async function submitBookingBatch(redis, qtyKey, badCounterKey, orderKey) {
  const replies = await redis
    .multi()
    .decr(qtyKey)
    .incr(badCounterKey)
    .set(orderKey, 'ok')
    .exec();
  if (replies === null) return { ok: false, errors: ['ABORTED'] };
  const errors = [];
  for (let i = 0; i &lt; replies.length; i++) {
    const [err] = replies[i];
    if (err) errors.push(&#96;cmd[&#36;{i}]: &#36;{err.message}&#96;);
  }
  return { ok: errors.length === 0, errors };
}

// FIX 2 (Bài 7.2): WATCH trước khi đọc, và UNWATCH khi quyết định không ghi
async function reserveCreditsWatch(client, key, amount) {
  await client.watch(key);
  const cur = Number((await client.get(key)) ?? 0);
  if (cur &lt; amount) {
    await client.unwatch();
    return { ok: false, reason: 'INSUFFICIENT' };
  }
  const res = await client.multi().decrby(key, amount).exec();
  return res !== null ? { ok: true } : { ok: false, reason: 'CONFLICT' };
}

// FIX 3 (Bài 7.3): Khai khoá qua KEYS[1], dùng (GET or 0), trả { 1|0, tostring(val) }
const REFUND_LUA = &#96;
local cur = tonumber(redis.call('GET', KEYS[1]) or 0)
if cur &lt; 1 then
  return { 0, '0' }
end
local refund = cur * tonumber(ARGV[1])
return { 1, tostring(refund) }
&#96;;

async function computeRefundLua(redis, userId, rateFloat) {
  const key = &#96;labflow:credit:&#36;{userId}&#96;;
  return await redis.eval(REFUND_LUA, 1, key, String(rateFloat));
}

// FIX 4 (Bài 7.5): SET NX PX + INCR fence (Lua), Lua release theo token, và kiểm fence ở store
const ACQUIRE_LUA = &#96;
local ok = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2])
if not ok then return 0 end
return redis.call('INCR', KEYS[2])
&#96;;

const RELEASE_LUA = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
&#96;;

async function acquireLock(redis, name, ttlMs) {
  const token = crypto.randomUUID();
  const fence = await redis.eval(
    ACQUIRE_LUA,
    2,
    &#96;labflow:prlock:&#36;{name}&#96;,
    &#96;labflow:prlock:&#36;{name}:fence&#96;,
    token,
    String(ttlMs)
  );
  if (!fence) return null;
  return { token, fence };
}

async function releaseLock(redis, name, token) {
  return await redis.eval(RELEASE_LUA, 1, &#96;labflow:prlock:&#36;{name}&#96;, token);
}

function writeResource(store, id, value, fence) {
  const existing = store.get(id);
  if (existing &amp;&amp; existing.fence &gt;= fence) {
    return { accepted: false, reason: 'STALE_FENCE' };
  }
  store.set(id, { value, fence });
  return { accepted: true, fence };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    await redis.set('pr:qty', '5');
    await redis.set('pr:bad', 'not-int');
    const c1 = await submitBookingBatch(redis, 'pr:qty', 'pr:bad', 'pr:order:1');
    const ok1 = c1.ok === false &amp;&amp; c1.errors.length === 1;
    console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (7.1 MULTI runtime error): ok=&#36;{c1.ok}, errors=&#36;{c1.errors.length}&#96;);
    if (ok1) passed++;

    await redis.set('pr:wallet', '10');
    await redis.set('pr:other', 'v0');
    const r2 = await reserveCreditsWatch(redis, 'pr:wallet', 99);
    await peer.incr('pr:wallet');
    const unrelated = await redis.multi().set('pr:other', 'v1').exec();
    const ok2 = r2.ok === false &amp;&amp; unrelated !== null &amp;&amp; (await redis.get('pr:other')) === 'v1';
    console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=&#36;{!r2.ok}, unrelatedCommitted=&#36;{unrelated !== null}&#96;);
    if (ok2) passed++;

    let c3Missing, c3Float;
    try {
      c3Missing = await computeRefundLua(redis, 'absent-user', 0.75);
      await redis.set('labflow:credit:u42', '5');
      c3Float = await computeRefundLua(redis, 'u42', 0.75);
    } catch (e) {
      c3Missing = e.message;
    }
    const ok3 =
      Array.isArray(c3Missing) &amp;&amp; c3Missing[0] === 0 &amp;&amp;
      Array.isArray(c3Float) &amp;&amp; c3Float[0] === 1 &amp;&amp; Number(c3Float[1]) === 3.75;
    console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (7.3 Lua types &amp; KEYS): missing=&#36;{JSON.stringify(c3Missing)}, float=&#36;{JSON.stringify(c3Float)}&#96;);
    if (ok3) passed++;

    const store = new Map();
    const lockA = await acquireLock(redis, 'job1', 120);
    await sleep(170);
    const lockB = await acquireLock(redis, 'job1', 500);
    const lateDel = await releaseLock(redis, 'job1', lockA.token);
    const holderAfterLateDel = await redis.get('labflow:prlock:job1');
    const wB = writeResource(store, 'doc1', 'fresh-from-B', lockB.fence);
    const wA = writeResource(store, 'doc1', 'stale-from-A', lockA.fence);
    const ok4 =
      lateDel === 0 &amp;&amp;
      holderAfterLateDel === lockB.token &amp;&amp;
      wB.accepted === true &amp;&amp;
      wA.accepted === false &amp;&amp;
      store.get('doc1')?.value === 'fresh-from-B';
    console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (7.5 Lua release + fence): lateDel=&#36;{lateDel}, holderIntact=&#36;{holderAfterLateDel === lockB.token}, staleRejected=&#36;{!wA.accepted}, final=&#36;{store.get('doc1')?.value}&#96;);
    if (ok4) passed++;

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
<div class="out">[PASS] Check 1 (7.1 MULTI runtime error): ok=false, errors=1
[PASS] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=true, unrelatedCommitted=true
[PASS] Check 3 (7.3 Lua types &amp; KEYS): missing=[0,"0"], float=[1,"3.75"]
[PASS] Check 4 (7.5 Lua release + fence): lateDel=0, holderIntact=true, staleRejected=true, final=fresh-from-B

AUDIT RESULT: 4/4 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Conditional version-guarded cache write in Lua:</strong> Write a Lua script <code>SET_IF_NEWER</code> taking <code>KEYS[1]</code> (hash holding <code>version</code> and <code>payload</code>) and <code>ARGV[1..3]</code> (<code>newVersion</code>, <code>newPayload</code>, <code>ttlSec</code>). Accept the write only if <code>newVersion &gt; currentVersion</code> (or key is missing), returning <code>1</code> when applied and <code>0</code> when ignored. <strong>Done when:</strong> Writing version <code>5</code> followed by an out-of-order version <code>3</code> returns <code>1</code> then <code>0</code>, and the stored payload stays at version <code>5</code>.</li>
  <li><strong>Prove what happens when a runaway script HAS written:</strong> On a disposable Redis instance (never a shared one!), start a Lua script that calls <code>redis.call('SET', 'dirty', '1')</code> before entering <code>while true do end</code>, wait past <code>busy-reply-threshold</code>, and run <code>SCRIPT KILL</code> from a second client. <strong>Done when:</strong> You observe <code>UNKILLABLE Sorry the script already executed write commands against the dataset</code> and cleanly stop the disposable container afterward.</li>
  <li><strong>PostgreSQL-backed fencing token + idempotency key:</strong> Wire Task 5's Redis <code>ACQUIRE_FENCED_LUA</code> into a real PostgreSQL table <code>lab_bookings(id TEXT PRIMARY KEY, status TEXT, fence BIGINT NOT NULL DEFAULT 0)</code> and run <code>UPDATE lab_bookings SET status = 'APPROVED', fence = $1 WHERE id = $2 AND fence &lt; $1</code>. <strong>Done when:</strong> Worker B's update (<code>fence=2</code>) updates <code>rowCount=1</code> and Worker A's late update (<code>fence=1</code>) updates <code>rowCount=0</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js/Express and Spring Boot backend teams, Chapter 7 skills show up whenever a feature must be correct under concurrent clicks or multiple app replicas: flash-sale or room-slot reservation, distributed rate limiters behind a load balancer, preventing duplicate scheduled jobs (cron), and guarding payment or webhook processors.</p>
<ul>
  <li><strong>Q1: "Is Redis <code>MULTI/EXEC</code> an ACID transaction like PostgreSQL? What happens if command 2 out of 3 fails?"</strong><br><strong>Model answer:</strong> No. <code>MULTI/EXEC</code> guarantees isolation (no other client interleaves commands between them), but Redis has no rollback. Queue-time syntax/arity errors abort the whole batch with <code>EXECABORT</code>, whereas runtime type errors (e.g., <code>WRONGTYPE</code> or <code>INCR</code> on text) fail only that command while commands 1 and 3 still execute. You must inspect every element in the reply array, and if you need read-then-branch logic you must use <code>WATCH</code> or Lua.</li>
  <li><strong>Q2: "When do you choose <code>WATCH</code> vs Lua vs Redis Functions?"</strong><br><strong>Model answer:</strong> First check whether a single atomic command (<code>SET NX</code>, <code>INCR</code>, <code>ZADD GT</code>) already solves it. Use <code>WATCH</code> only for low-contention read-decide-write flows where retries are rare, making sure to <code>WATCH</code> before reading and <code>UNWATCH</code> on early exit. On hot keys, <code>WATCH</code> suffers severe retry amplification — move the critical section into a short Lua script (1 RTT, zero retries, all keys in <code>KEYS</code>). Choose Redis Functions over <code>EVAL</code> when multiple services share the same server-side logic and need named, versioned deployment that persists in RDB and replicates across failovers (after verifying Redis 7.0+ support).</li>
  <li><strong>Q3: "Why isn't a Redis lock (or even Redlock) enough to guarantee financial correctness?"</strong><br><strong>Model answer:</strong> Any TTL-based lock is a timed lease, not strict mutual exclusion. If Worker A hits a GC pause or VM stall longer than the TTL, the lock expires, Worker B acquires it, and Worker A wakes up believing it still holds the lock — both are now in the critical section. Use locks for efficiency (with <code>SET NX PX</code>, Lua token release, and an abort-on-zero watchdog), and enforce correctness at the datastore using monotonic fencing tokens (<code>WHERE fence &lt; $1</code>), <code>UNIQUE</code> constraints, or idempotency keys.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">MULTI / EXEC / DISCARD</span><span class="v">Queues commands on a connection and runs them with zero interleaving (or drops them), explicitly without rollback.</span></div>
  <div class="kv"><span class="k">EXECABORT vs runtime error</span><span class="v">Queue-time syntax/arity errors cancel the whole batch; runtime type errors fail only one slot and leave partial state.</span></div>
  <div class="kv"><span class="k">WATCH / UNWATCH</span><span class="v">Optimistic compare-and-set: aborts <code>EXEC</code> with <code>null</code> if watched keys change; must <code>UNWATCH</code> on early exit.</span></div>
  <div class="kv"><span class="k">EVAL / EVALSHA / NOSCRIPT</span><span class="v">Runs a Lua critical section on the server; cache by SHA and fall back to <code>EVAL</code> if the script cache was flushed.</span></div>
  <div class="kv"><span class="k">KEYS vs ARGV</span><span class="v">Every touched key must be declared in 1-indexed <code>KEYS</code> for Cluster routing; dynamic values go in <code>ARGV</code> as strings.</span></div>
  <div class="kv"><span class="k">Redis Functions (FCALL / FCALL_RO)</span><span class="v">Named, persistent, replicated Lua libraries (Redis 7.0+) using <code>(keys, args)</code> and flags like <code>no-writes</code>.</span></div>
  <div class="kv"><span class="k">Fencing token</span><span class="v">A monotonically increasing number issued per lock acquisition and verified by target storage to reject stale writes.</span></div>
  <div class="kv"><span class="k">Idempotency</span><span class="v">Designing an operation (per-event <code>SET NX EX</code>, <code>UNIQUE</code>, conditional <code>UPDATE</code>) so running it twice produces the exact same safe state.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>MULTI/EXEC</code> gives isolation without rollback — always check every <code>[err, val]</code> reply, use <code>pipeline()</code> for independent reads, and move conditional logic to <code>WATCH</code> or Lua.</li>
  <li><code>WATCH</code> works only under low contention (always <code>WATCH</code> before reading and <code>UNWATCH</code> on early return); on hot keys, switch to a single atomic command or Lua to eliminate retry amplification.</li>
  <li>Keep Lua scripts short, pass all keys in <code>KEYS</code>, apply all five type-conversion safeguards (<code>tostring</code>, <code>1/0</code>, <code>or 0</code>, <code>tonumber</code>, <code>table.insert</code>), recover cleanly from <code>NOSCRIPT</code>, and know when <code>SCRIPT KILL</code> works.</li>
  <li>Promote shared multi-service logic to Redis Functions (<code>#!lua name=...</code>, <code>no-writes</code>, <code>FUNCTION LOAD REPLACE</code>, <code>DUMP/RESTORE</code>) after verifying Redis 7.0+ support loudly.</li>
  <li>Treat every Redis lock as an efficiency lease (<code>SET NX PX</code> + Lua token release + aborting watchdog) and anchor correctness in fencing tokens or idempotency.</li>
</ul>
<p><strong>Cleanup when finished:</strong> remove the dedicated Lab 7 container so port <code>6379</code> is free for later labs:</p>
<pre><code class="language-bash">docker rm -f lab7-redis</code></pre>
<a class="link-card" href="https://redis.io/docs/latest/develop/interact/programmability/eval-intro/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Docs — Scripting with Lua</span><span class="lc-sub">Authoritative reference for EVAL, KEYS/ARGV Cluster rules, Lua-to-Redis type conversions, script caching, and read-only safety.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Redis Commands Reference</span><span class="lc-sub">Full specification for MULTI, EXEC, DISCARD, WATCH, UNWATCH, EVALSHA, SCRIPT KILL, FUNCTION LOAD/DUMP/RESTORE, FCALL, and SET NX PX.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis — Node.js Redis Client</span><span class="lc-sub">Official documentation for multi(), pipeline(), callBuffer() binary dumps, custom Lua scripts, and connection handling in Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Reference for crypto.randomUUID(), AbortController/AbortSignal used in the lock watchdog, and performance.now() timing.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Lab 7 · Tính nguyên tử: MULTI, WATCH, Lua, Functions và Khoá phân tán</span>
<h2>Làm cho thao tác của LabFlow thật sự nguyên tử: MULTI/EXEC, WATCH, Lua, Functions và khoá có hàng rào</h2>
<p class="lead">Một tuần trước khi LabFlow mở cổng mượn thiết bị IoT cho 600 sinh viên FPTU, kiểm thử tải trên staging phơi bày sáu sự cố đồng thời mà một lệnh Redis đơn không giải được: khối <code>MULTI</code> nuốt mất lỗi <code>WRONGTYPE</code> giữa chừng mà không quay lui trong khi cuộc đua đọc-trước-<code>MULTI</code> kéo tồn kho Pi 5 xuống <code>-1</code>; một phép <code>WATCH</code> bị rò rỉ làm huỷ oan giao dịch khác trên kết nối dùng chung và sụp đổ trên khoá nóng; script Lua âm thầm cắt cụt <code>4.8</code> thành <code>4</code> và nổ khi gặp khoá vắng mặt; logic giữ hàng dùng chung ba dịch vụ mất sạch sau khi khởi động lại nếu chưa đóng gói thành Redis Functions; và khoá nhả bằng <code>DEL</code> trơn cộng nhịp dừng GC ghi đè lên đơn đã duyệt. Trong bài lab thực hành này, bạn tự tay tái hiện cả sáu sự cố trên Redis thật rồi viết lời giải chuẩn production.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a> và <a href="/courses/redis/learn?lessonSlug=rd-lab-6">Lab 6</a>, nhóm bạn đang vận hành <strong>LabFlow</strong> (nền tảng đặt phòng lab và mượn thiết bị IoT cho đồ án SWP391) trên Node.js + Express + PostgreSQL + Redis. Mỗi lệnh đơn như <code>INCR</code> hay <code>HSET</code> vốn đã nguyên tử sẵn, nhưng hầu hết nghiệp vụ thật đều cần chuỗi <em>đọc – quyết định – ghi</em> trên nhiều khoá. Đội QA mở sáu ticket chặn phát hành:</p>
<ul>
  <li><strong>Khối MULTI chạy nửa vời và tồn kho âm:</strong> Đồng đội tưởng <code>MULTI/EXEC</code> có quay lui (rollback) như giao dịch SQL, bỏ qua lỗi từng phần tử trong mảng trả về, lại còn đọc tồn kho trước khi gọi <code>MULTI</code> khiến hai sinh viên cùng mượn được chiếc Raspberry Pi 5 cuối cùng (<a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Bài 7.1</a>).</li>
  <li><strong>Rò rỉ WATCH và sụp đổ trên khoá nóng:</strong> Hàm chuyển hạn mức đọc trước khi <code>WATCH</code>, quên <code>UNWATCH</code> khi thoát sớm (làm hỏng một giao dịch cập nhật hồ sơ không liên quan mượn lại cùng kết nối), và chậm đi trông thấy khi 20 worker cùng đụng một khoá nóng (<a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Bài 7.2</a>).</li>
  <li><strong>Bẫy chuyển kiểu Lua, lỗi NOSCRIPT và script treo máy:</strong> Script Lua giới hạn tần suất và hoàn điểm âm thầm cắt cụt số thực (<code>4.8</code> &rarr; <code>4</code>), lẫn <code>false</code> với khoá vắng mặt, so sánh chuỗi <code>"10" &lt; "9"</code>, nổ <code>NOSCRIPT</code> sau khi <code>SCRIPT FLUSH</code>, và chưa có quy trình giải cứu <code>SCRIPT KILL</code> (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Bài 7.3</a>).</li>
  <li><strong>Script phù du phân tán ở ba dịch vụ:</strong> Ba dịch vụ của LabFlow cùng giữ thiết bị nhưng chép ba bản Lua hơi khác nhau và tự lo nhớ SHA. Đưa phần logic dùng chung đó lên <strong>Redis Functions</strong> có tên, có cờ <code>no-writes</code> cho <code>FCALL_RO</code>, có đường di trú <code>DUMP/RESTORE</code> và chốt kiểm phiên bản 7.0+ giải quyết tận gốc quyền sở hữu (<a href="/courses/redis/learn?lessonSlug=rd-7-4-functions">Bài 7.4</a>).</li>
  <li><strong>Khoá phân tán hỏng và ghi đè do nhịp dừng GC:</strong> Cron xuất báo cáo đêm nhả khoá bằng <code>DEL</code> trơn (xoá mất khoá của worker khác), không có chó canh gia hạn (watchdog) biết tự dừng khi mất khoá, và ghi thẳng xuống kho lưu trữ mà không có <strong>mã hàng rào (fencing token)</strong> hay chốt lặp-lại-vô-hại (<a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Bài 7.5</a>).</li>
  <li><strong>Kiểm toán PR sự cố lúc 2 giờ sáng:</strong> Một PR gấp trên staging gom bốn lỗi ẩn chương 7 lọt qua kiểm thử nhỏ. Bạn phải bắt đúng từng lỗi trên Redis thật và đưa kết quả từ <code>0/4 passed</code> lên <code>4/4 passed</code>.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 80–110 phút. Lab này luyện trọn vẹn cả năm bài của Chương 7: <a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">7.1 MULTI/EXEC</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">7.2 WATCH kiểm soát đồng thời lạc quan</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">7.3 Lua bên trong máy chủ</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-4-functions">7.4 Redis Functions</a> và <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">7.5 Khoá phân tán và mã hàng rào</a> (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1</a> để đối chiếu với giao dịch có quay lui trong SQL).</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — một người đầu bếp làm trọn món không ai chen ngang.</strong> Hãy hình dung luồng duy nhất của Redis như một anh đầu bếp đứng trước một cái bếp. <strong><code>MULTI/EXEC</code></strong> là kẹp ba món vào cùng một tờ phiếu để không ai chen đơn vào giữa — nhưng nếu món 2 thiếu nguyên liệu thì anh ta <em>không</em> hoàn tác món 1 đã nấu xong (không quay lui). <strong><code>WATCH</code></strong> giống như canh nồi nước: hễ thấy ai vừa mở nắp trước khi bạn kịp nêm gia vị thì bạn đổ mẻ đó làm lại — rất ổn lúc bếp vắng, nhưng vỡ trận khi 20 đầu bếp cùng giành một cái nồi. <strong>Lua script</strong> là một người đầu bếp khoá cửa bếp lại làm trọn món từ đầu tới cuối: không ai chen ngang, không phải thử lại — chỉ tuyệt đối đừng đứng băm một núi hành suốt năm giây làm cả quán đóng băng. <strong>Redis Function</strong> là chép công thức đó lên bảng thực đơn gắn tường cố định thay vì đọc lại công thức mỗi lần gọi món. Còn <strong>khoá phân tán có TTL</strong> giống thẻ mượn phòng ghi giờ trả: nếu bạn ngủ quên (nhịp dừng GC) quá giờ ghi trên thẻ, lễ tân đã giao phòng cho người khác — chỉ có <strong>mã hàng rào (fencing token)</strong> là số thứ tự đóng dấu tăng dần được thủ kho kiểm trước khi ghi sổ mới chặn được người tỉnh dậy muộn ghi đè lên công việc mới hơn.</p></div>

<div class="note-ct"><p><strong>Liên hệ sự cố thật trên cuongthai.com:</strong> Lỗi đua đồng thời không phải lý thuyết trên giấy — nó từng gây ra ba sự cố thật trên chính cuongthai.com. Ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, làm feed trả lỗi 500 và sinh container backend chết <code>Exited (137)</code> kèm container mồ côi. Ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop bấm chồng lên nhau khiến số phiên bản tăng 11 lần trong 4,5 giờ và dựng hai lượt đè lên cùng một bản phát hành vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng — phải sửa bằng một script chốt trạng thái duy nhất cộng chốt kiểm thứ hai ngay trong workflow. Ngoài ra, hệ thống <strong>CT Work</strong> của cuongthai.com giao việc cho agent AI bằng đúng mô hình <em>lease</em> (thuê việc có hạn kèm heartbeat) cùng bộ quét mỗi 60 giây gắn cờ <code>Blocked</code> khi hết hạn — đúng nguyên lý chó canh và hợp đồng thuê bạn tự tay cài ở Nhiệm vụ 5.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · MULTI (7.1)</span><span class="lz-v">Hàng đợi cô lập không quay lui: duyệt từng cặp <code>[err, val]</code>, phân biệt <code>EXECABORT</code> với lỗi lúc chạy, huỷ bằng <code>DISCARD</code>, tách <code>pipeline()</code> và <code>multi()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · WATCH (7.2)</span><span class="lz-v">So-sánh-rồi-tráo lạc quan: <code>WATCH</code> trước khi đọc, <code>UNWATCH</code> khi thoát sớm, thử lại có nhiễu và trần, hiểu cái gì tính là đã đổi, thấy rõ khoá nóng sụp đổ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Lua (7.3)</span><span class="lz-v">Vùng tới hạn trên máy chủ: khai mọi khoá qua <code>KEYS</code>, nắm đủ 5 luật chuyển kiểu, bọc <code>EVALSHA</code> lùi về <code>EVAL</code> khi <code>NOSCRIPT</code>, giải cứu bằng <code>SCRIPT KILL</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Functions (7.4)</span><span class="lz-v">Thư viện sống hẳn trên máy chủ: shebang <code>#!lua name=...</code>, tham số <code>(keys, args)</code>, cờ <code>no-writes</code> + <code>FCALL_RO</code>, <code>DUMP/RESTORE</code>, chốt phiên bản 7.0+.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Khoá (7.5)</span><span class="lz-v"><code>SET NX PX</code> + Lua nhả theo token + watchdog tự dừng khi mất khoá + mã hàng rào <code>INCR</code> kiểm ở kho đích + lặp-lại-vô-hại theo từng sự kiện (<code>SET NX EX</code> / SQL có điều kiện).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi hoàn thành lab này, bạn có thể tự tin nói:</p>
<ul>
  <li>Tôi chứng minh được vì sao <code>MULTI/EXEC</code> không quay lui, bắt được lỗi lúc chạy từng phần tử trong mảng trả về tách bạch với <code>EXECABORT</code>, huỷ khối bằng <code>DISCARD</code>, và chọn đúng khi nào dùng <code>pipeline()</code> hay <code>multi()</code>.</li>
  <li>Tôi viết được vòng lặp <code>WATCH</code> không rò rỉ kết nối (<code>WATCH</code> trước khi đọc, <code>UNWATCH</code> khi thoát sớm, lùi dần có nhiễu, có trần thử lại) giữ nguyên tổng số dư dưới tải song song, và đo được vì sao khoá nóng làm <code>WATCH</code> thua xa Lua.</li>
  <li>Tôi viết được script Lua an toàn cho Cluster với <code>KEYS</code>/<code>ARGV</code> không dính năm bẫy chuyển đổi kiểu, xử lý tự động lỗi <code>NOSCRIPT</code> sau <code>SCRIPT FLUSH</code>, và biết giải cứu script chỉ đọc bị treo bằng <code>SCRIPT KILL</code>.</li>
  <li>Tôi đóng gói được logic dùng chung thành thư viện Redis Functions có hợp đồng đọc <code>no-writes</code> (<code>FCALL</code> vs <code>FCALL_RO</code>), sao lưu/khôi phục nhị phân bằng <code>FUNCTION DUMP</code>/<code>RESTORE</code>, và kiểm sàn 7.0+ hỏng thật to.</li>
  <li>Tôi cài được khoá một máy đúng chuẩn kèm watchdog tự dừng khi mất khoá, chứng minh vì sao khoá có TTL vẫn hỏng khi gặp nhịp dừng GC, chặn ghi đè cũ bằng mã hàng rào (fencing token), thay khoá thừa bằng lặp-lại-vô-hại, và kiểm toán xong một PR hỏng lúc 2 giờ sáng.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong> Tất cả sáu script sự cố tái hiện đúng lỗi như tài liệu; tất cả sáu script lời giải thoát với mã <code>0</code> trên Redis 7.4+ thật; Nhiệm vụ 1 phát hiện <code>PARTIAL_FAILURE</code> ở lệnh giữa, tạo phiên có TTL trong <code>(1700..1800]</code>, đọc 3 số liệu qua pipeline và huỷ ghi bằng <code>DISCARD</code>; Nhiệm vụ 2 chặn rò rỉ <code>WATCH</code>, giữ tổng <code>total=200</code> qua 20 giao dịch song song và chứng minh Lua chạy đúng <code>scriptCalls=500 (1.00x)</code> còn <code>WATCH</code> ghi nhận <code>execAttempts &gt;= 500</code> (quan sát thêm thời gian chạy); Nhiệm vụ 3 giữ nguyên số thực <code>"4.8"</code>, tự phục hồi sau <code>SCRIPT FLUSH</code> (<code>recoveredFromNoScript: true</code>), kẹp giỏ mượn về 0 và xoá trường, chạy gáo token ra <code>"3.5"</code> và cứu máy bằng <code>SCRIPT KILL</code>; Nhiệm vụ 4 qua chốt phiên bản 7.0+, từ chối <code>FCALL_RO</code> trên hàm ghi nhưng cho phép <code>peek_kit</code> và sống sót qua <code>DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE</code>; Nhiệm vụ 5 chặn lệnh nhả muộn (<code>0</code>), chạy đạt cả hai nhánh watchdog (<code>extensions&gt;=2</code> và <code>lock lost</code>), từ chối ghi cũ bằng <code>STALE_FENCE</code> và chống trùng bằng <code>SET NX EX</code> cho từng sự kiện; và Nhiệm vụ 6 đổi <code>0/4 passed</code> thành <code>4/4 passed</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+ (mọi tệp dùng ESM thuần <code>.mjs</code>; nếu bạn tự chuyển sang TypeScript <code>.ts</code> thì Node 22.18+ và 23.6+ chạy thẳng được, còn bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>), Docker và Redis 7.4+ (hoặc 8.x). Cài sẵn <code>redis-cli</code> trên máy chủ nhà là tuỳ chọn — nếu máy bạn chưa có <code>redis-cli</code>, cứ thêm tiền tố <code>docker exec -it lab7-redis</code> vào trước mọi lệnh <code>redis-cli</code> bên dưới. Mọi lệnh trong lab đều có ở Redis 7.4+ (Functions có từ Redis 7.0). Toàn bộ khung <code>.out</code> bên dưới được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1) — <strong>thời gian mili giây, số lần thử lại và mã SHA trên máy bạn sẽ khác</strong>, nên mọi mục "Đạt khi" chỉ dựa trên các bất biến ổn định.</p>
<div class="callout warn"><p><strong>Cảnh báo — mọi script đều gọi <code>FLUSHDB</code> lúc khởi động:</strong> Mọi script sự cố, khởi đầu và lời giải đều xoá sạch cơ sở dữ liệu Redis đang nối vào (riêng Nhiệm vụ 4 còn chạy <code>FUNCTION FLUSH</code>) để lần chạy sạch sẽ từ đầu. <strong>Đừng bao giờ trỏ <code>REDIS_PORT</code> vào Redis đang chứa phiên đăng nhập thật hay dữ liệu của lab khác</strong> — hãy luôn chạy trên container <code>lab7-redis</code> riêng.</p></div>
<pre><code class="language-bash"># 1. Bật một container Redis 7.4+ RIÊNG cho Lab 7 trên cổng mặc định 6379 (chỉ nghe 127.0.0.1)
docker run -d --name lab7-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Kiểm tra kết nối (trên máy bạn dùng cổng mặc định 6379 nên bỏ -p)
redis-cli PING
# Hoặc nếu máy chủ nhà chưa cài redis-cli, chạy thẳng trong container:
docker exec -it lab7-redis redis-cli PING

# (Nếu cổng 6379 trên máy bạn đang chạy dự án khác, đổi sang cổng 6391:
#  docker run -d --name lab7-redis -p 127.0.0.1:6391:6379 redis:7.4-alpine
#  export REDIS_PORT=6391   # và thêm -p 6391 khi gõ redis-cli)

# 2. Tạo thư mục làm lab và cài ioredis
mkdir -p lab-redis-ch7 &amp;&amp; cd lab-redis-ch7
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Ghi chú về cổng và tệp:</em> Mọi script mặc định nối tới <code>127.0.0.1:6379</code> (đổi được qua biến môi trường <code>REDIS_PORT</code>), nên trên máy bạn dùng cổng mặc định 6379 thì gõ <code>redis-cli</code> KHÔNG cần <code>-p</code>. Toàn bộ script sự cố và khung khởi đầu được in nguyên văn trong mục Các nhiệm vụ bên dưới — bạn lưu từng tệp vào <code>lab-redis-ch7/</code> rồi chạy bằng <code>node &lt;tên-tệp&gt;.mjs</code>.</p>
<pre><code class="language-bash"># Kiểm tra script Lua, Redis Functions và ngưỡng treo bằng redis-cli (trên máy bạn bỏ -p khi dùng cổng 6379)
# (Chưa cài redis-cli trên máy chủ nhà? Thay redis-cli bằng "docker exec -it lab7-redis redis-cli" ở mọi dòng dưới.)
redis-cli INFO server | grep redis_version
redis-cli COMMAND INFO fcall
redis-cli FUNCTION LIST
redis-cli FUNCTION STATS
redis-cli CONFIG GET busy-reply-threshold

# Thử MULTI/EXEC trực tiếp (PHẢI gõ trong MỘT phiên — mỗi lệnh redis-cli rời mở một kết nối mới):
redis-cli
# (Nếu chưa cài redis-cli trên máy chủ nhà: docker exec -it lab7-redis redis-cli)
# Bên trong dấu nhắc:
#   SET labflow:demo 10
#   MULTI
#   DECR labflow:demo
#   EXEC</code></pre>
<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">lab-redis-ch7/
├── package.json                      ("type": "module", phụ thuộc: "ioredis")
├── 01-multi-buggy.mjs                (Nhiệm vụ 1 sự cố — không quay lui, EXECABORT vs lỗi lúc chạy, race đọc-trước-MULTI)
├── 01-multi-fixed.mjs                (Nhiệm vụ 1 khung khởi đầu — TODO 1–4)
├── 02-watch-buggy.mjs                (Nhiệm vụ 2 sự cố — đọc trước WATCH, rò rỉ UNWATCH, cái gì tính là đã đổi)
├── 02-watch-fixed.mjs                (Nhiệm vụ 2 khung khởi đầu — transferQuota + benchmark WATCH vs Lua khoá nóng)
├── 03-lua-buggy.mjs                  (Nhiệm vụ 3 sự cố — 5 bẫy chuyển kiểu Lua &amp; lỗi NOSCRIPT sau SCRIPT FLUSH)
├── 03-lua-fixed.mjs                  (Nhiệm vụ 3 khung khởi đầu — EVALSHA fallback, 3 script thật, giải cứu SCRIPT KILL)
├── 04-functions-buggy.mjs            (Nhiệm vụ 4 sự cố — thiếu shebang, lỗi biến toàn cục KEYS, LOAD trùng, FCALL_RO)
├── 04-functions-fixed.mjs            (Nhiệm vụ 4 khung khởi đầu — kiểm sàn 7.0, thư viện labflow_inv, DUMP/RESTORE)
├── 05-lock-fencing-buggy.mjs         (Nhiệm vụ 5 sự cố — DEL trơn cướp khoá &amp; nhịp dừng GC ghi đè dữ liệu mới)
├── 05-lock-fencing-fixed.mjs         (Nhiệm vụ 5 khung khởi đầu — khoá Lua, watchdog tự dừng, fencing token, lặp-lại-vô-hại)
└── 06-incident-pr-audit.mjs          (Nhiệm vụ 6 kiểm toán PR 2 giờ sáng — bắt &amp; sửa 4 lỗi ẩn chương 7)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch7/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-7 (11 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch7/ vừa tạo ở trên

cat &gt; 01-multi-buggy.mjs &lt;&lt;'EOF'
// Task 1 Incident: 01-multi-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi hiểu nhầm MULTI/EXEC như giao dịch SQL (Bài 7.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const rival = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Lỗi lúc chạy (runtime error): KHÔNG có quay lui, kết quả nửa vời bị nuốt
    console.log('=== 1. Runtime error inside MULTI (no rollback) ===');
    await redis.set('labflow:kit:esp32:status', 'ready'); // chuỗi, KHÔNG phải số nguyên
    await redis.set('labflow:kit:esp32:qty', '10');

    const replies = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')         // lệnh 1: OK (10 -&gt; 9)
      .incr('labflow:kit:esp32:status')      // lệnh 2: LỖI lúc chạy (không phải số nguyên!)
      .set('labflow:order:901', 'confirmed') // lệnh 3: VẪN CHẠY dù lệnh 2 hỏng!
      .exec();

    // BUG: chỉ kiểm replies !== null, quên duyệt từng phần tử [err, val]
    console.log('Naive check (replies !== null):', replies !== null ? 'TREATED AS SUCCESS' : 'ABORTED');
    console.log('Raw replies errors:', replies.map(([err]) =&gt; (err ? err.message : 'OK')));
    console.log('After partial failure -&gt; qty=%s, order=%s',
      await redis.get('labflow:kit:esp32:qty'),
      await redis.get('labflow:order:901'));

    // 2. Lỗi lúc xếp hàng (queue-time error): EXECABORT huỷ cả khối
    console.log('&#92;n=== 2. Queue-time syntax/arity error (EXECABORT) ===');
    await redis.set('labflow:before:abort', 'unchanged');
    try {
      await redis
        .multi()
        .set('labflow:before:abort', 'mutated')
        .call('SET', 'labflow:missing:value') // sai số tham số lúc xếp hàng
        .exec();
    } catch (err) {
      console.log('EXEC threw:', err.message);
    }
    console.log('After EXECABORT -&gt; labflow:before:abort=%s', await redis.get('labflow:before:abort'));

    // 3. Đọc trước MULTI (check-then-MULTI): cuộc đua trừ âm tồn kho
    console.log('&#92;n=== 3. Read-before-MULTI race (stock goes negative) ===');
    await redis.set('labflow:kit:pi5:stock', '1');

    async function reserveBuggy(client, student) {
      const stock = Number(await client.get('labflow:kit:pi5:stock'));
      if (stock &lt; 1) return { student, ok: false };
      // Khe hở giữa lượt đọc và lệnh MULTI/EXEC
      await new Promise((r) =&gt; setTimeout(r, 25));
      await client
        .multi()
        .decr('labflow:kit:pi5:stock')
        .sadd('labflow:kit:pi5:borrowers', student)
        .exec();
      return { student, ok: true };
    }

    const [r1, r2] = await Promise.all([
      reserveBuggy(redis, 'sv-an'),
      reserveBuggy(rival, 'sv-binh'),
    ]);
    console.log('Concurrent results:', JSON.stringify([r1, r2]));
    console.log('Final stock (NEGATIVE!):', await redis.get('labflow:kit:pi5:stock'));
    console.log('Borrowers:', (await redis.smembers('labflow:kit:pi5:borrowers')).sort());
  } finally {
    await redis.quit();
    await rival.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-multi-fixed.mjs &lt;&lt;'EOF'
// Task 1 Starter: 01-multi-fixed.mjs
// Hoàn thành TODO 1–4 để kiểm lỗi từng lệnh trong MULTI, dùng DISCARD, và tách đúng pipeline vs MULTI
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết hàm inspectMultiReplies(replies)
// - Nếu replies === null -&gt; trả về { status: 'ABORTED_BY_WATCH', values: [], errors: [] }
// - Duyệt từng cặp [err, val] theo chỉ số i:
//   + Nếu err tồn tại -&gt; thêm { index: i, message: err.message } vào errors
//   + Đẩy val vào values
// - Nếu errors.length &gt; 0 -&gt; trả về { status: 'PARTIAL_FAILURE', values, errors }
// - Ngược lại -&gt; trả về { status: 'OK', values, errors: [] }
export function inspectMultiReplies(replies) {
  throw new Error('TODO 1: implement inspectMultiReplies');
}

// TODO 2: Viết hàm createSessionAtomically(redis, sid, uid, ttlSec)
// Dùng redis.multi() để HSET labflow:sess:&lt;sid&gt; { user: String(uid), role: 'student' }
// VÀ EXPIRE labflow:sess:&lt;sid&gt; ttlSec trong CÙNG một khối cô lập (không bao giờ tồn tại khoá thiếu TTL).
// Kiểm kết quả qua inspectMultiReplies; nếu status !== 'OK' thì ném lỗi.
export async function createSessionAtomically(redis, sid, uid, ttlSec) {
  throw new Error('TODO 2: implement createSessionAtomically');
}

// TODO 3: Viết hàm readDashboardStats(redis, roomId)
// Dùng redis.pipeline() (KHÔNG cần MULTI vì 3 lệnh đọc độc lập) để GET:
//   labflow:views:&lt;roomId&gt;, labflow:likes:&lt;roomId&gt;, labflow:bookings:&lt;roomId&gt;
// Trả về { views: Number(...), likes: Number(...), bookings: Number(...) } (mặc định 0 nếu null).
export async function readDashboardStats(redis, roomId) {
  throw new Error('TODO 3: implement readDashboardStats');
}

// TODO 4: Viết hàm queueThenDiscard(redis, key)
// Dùng một kết nối chuyên biệt (hoặc lệnh thô MULTI / SET / DISCARD trên kết nối hiện tại):
// Gọi redis.call('MULTI'), rồi redis.call('SET', key, 'should-not-commit'),
// rồi quyết định huỷ bằng redis.call('DISCARD'). Trả về kết quả của DISCARD ('OK').
export async function queueThenDiscard(redis, key) {
  throw new Error('TODO 4: implement queueThenDiscard');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Catch runtime errors inside MULTI ===');
    await redis.set('labflow:kit:esp32:status', 'ready');
    await redis.set('labflow:kit:esp32:qty', '10');
    const raw = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')
      .incr('labflow:kit:esp32:status')
      .set('labflow:order:901', 'confirmed')
      .exec();
    const checked = inspectMultiReplies(raw);
    console.log('Status:', checked.status);
    console.log('Errors:', JSON.stringify(checked.errors));
    console.log('Values:', JSON.stringify(checked.values));

    console.log('&#92;n=== 2. MULTI for isolation: session never exists without TTL ===');
    await createSessionAtomically(redis, 's-701', 2026, 1800);
    const sess = await redis.hgetall('labflow:sess:s-701');
    const ttl = await redis.ttl('labflow:sess:s-701');
    console.log('Session:', JSON.stringify(sess), 'TTL_in_range:', ttl &gt; 1700 &amp;&amp; ttl &lt;= 1800);

    console.log('&#92;n=== 3. Pipeline for independent reads (no MULTI overhead needed) ===');
    await redis.mset(
      'labflow:views:A101', '420',
      'labflow:likes:A101', '58',
      'labflow:bookings:A101', '19'
    );
    const stats = await readDashboardStats(redis, 'A101');
    console.log('Dashboard stats:', JSON.stringify(stats));

    console.log('&#92;n=== 4. DISCARD drops queued commands cleanly ===');
    await redis.set('labflow:draft:room', 'original');
    const discardRes = await queueThenDiscard(redis, 'labflow:draft:room');
    console.log('DISCARD reply:', discardRes, '| key value:', await redis.get('labflow:draft:room'));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 02-watch-buggy.mjs &lt;&lt;'EOF'
// Task 2 Incident: 02-watch-buggy.mjs
// Tái hiện 3 bẫy kinh điển của WATCH (Bài 7.2): đọc trước WATCH, rò rỉ UNWATCH, và "cái gì tính là đã đổi"
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const connA = new Redis({ host: '127.0.0.1', port: PORT });
  const connB = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await connA.flushdb();

    // 1. BUG: Đọc TRƯỚC khi WATCH -&gt; cửa sổ race lọt qua không bị phát hiện
    console.log('=== 1. Read BEFORE WATCH misses concurrent write ===');
    await connA.set('labflow:quota:slot1', '1');
    const seenByA = Number(await connA.get('labflow:quota:slot1')); // Đọc trước!
    // Conn B chen vào giảm xuống 0 TRƯỚC khi Conn A kịp WATCH
    await connB.decr('labflow:quota:slot1');
    await connA.watch('labflow:quota:slot1'); // Muộn rồi!
    const res1 = seenByA &gt;= 1
      ? await connA.multi().decr('labflow:quota:slot1').exec()
      : null;
    console.log('A saw=%d, EXEC returned=%s, final quota=%s (NEGATIVE!)',
      seenByA, res1 === null ? 'null' : JSON.stringify(res1.map(([, v]) =&gt; v)),
      await connA.get('labflow:quota:slot1'));

    // 2. BUG: Quên UNWATCH khi quyết định không ghi -&gt; rò rỉ phép canh sang việc sau trên cùng kết nối
    console.log('&#92;n=== 2. Leaked WATCH (missing UNWATCH) poisons unrelated transaction ===');
    await connA.set('labflow:wallet:sv1', '5');
    await connA.set('labflow:profile:sv9', 'old');

    // Handler 1 dùng connA: WATCH wallet:sv1, thấy không đủ 50 điểm -&gt; return sớm mà QUÊN UNWATCH!
    await connA.watch('labflow:wallet:sv1');
    const bal = Number(await connA.get('labflow:wallet:sv1'));
    if (bal &lt; 50) {
      console.log('Handler 1 aborted early (bal=%d &lt; 50) WITHOUT calling UNWATCH', bal);
    }

    // Trong lúc đó, connB sửa wallet:sv1 (không liên quan gì tới profile:sv9)
    await connB.incr('labflow:wallet:sv1');

    // Handler 2 mượn lại connA từ pool để cập nhật profile:sv9 (chẳng hề đụng wallet:sv1!)
    const leakedExec = await connA.multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Handler 2 EXEC on profile:sv9 returned:', leakedExec, '(NULL because of leaked WATCH!)');
    console.log('profile:sv9 is still:', await connA.get('labflow:profile:sv9'));

    // 3. Cái gì tính là "đã đổi": đọc GET, ghi cùng giá trị, tự hết hạn TTL, và DEL tường minh
    console.log('&#92;n=== 3. What counts as modified? ===');
    await connA.set('labflow:readonly', 'v1');
    await connA.watch('labflow:readonly');
    await connB.get('labflow:readonly'); // Chỉ đọc -&gt; KHÔNG tính là sửa đổi
    const roRes = await connA.multi().set('labflow:ro:marker', '1').exec();
    console.log('Read-only GET from peer -&gt; EXEC:', roRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:same', 'v1');
    await connA.watch('labflow:same');
    await connB.set('labflow:same', 'v1'); // Ghi y hệt giá trị cũ!
    const sameRes = await connA.multi().set('labflow:same:marker', '1').exec();
    console.log('Same-value overwrite -&gt; EXEC:', sameRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:ttlkey', 'temp', 'PX', 80);
    await connA.watch('labflow:ttlkey');
    await new Promise((r) =&gt; setTimeout(r, 150)); // Chờ hết hạn tự nhiên (active expire)
    const ttlRes = await connA.multi().set('labflow:ttl:marker', '1').exec();
    console.log('Natural TTL expiration (active expire, Redis 6.0.9+) -&gt; EXEC:', ttlRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:delkey', 'temp');
    await connA.watch('labflow:delkey');
    await connB.del('labflow:delkey'); // Xoá tường minh
    const delRes = await connA.multi().set('labflow:del:marker', '1').exec();
    console.log('Explicit DEL -&gt; EXEC:', delRes === null ? 'ABORTED (null)' : 'COMMITTED');
  } finally {
    await connA.quit();
    await connB.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-watch-fixed.mjs &lt;&lt;'EOF'
// Task 2 Starter: 02-watch-fixed.mjs
// Hoàn thành TODO 1–2: vòng lặp WATCH chuyển điểm chuẩn + benchmark WATCH vs Lua trên khoá nóng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết transferQuota(client, fromKey, toKey, amount, maxRetries = 10)
// Quy tắc bắt buộc:
// 1. Mỗi lần thử (attempt 0..maxRetries-1):
//    - Gọi client.watch(fromKey, toKey) TRƯỚC khi đọc.
//    - Đọc số dư hiện tại bằng client.mget(fromKey, toKey).
//    - Nếu Number(fromBal ?? 0) &lt; amount:
//      + GỌI await client.unwatch() để không làm rò rỉ phép canh trên kết nối!
//      + Trả về { ok: false, reason: 'INSUFFICIENT', attempts: attempt + 1 }.
//    - Gửi client.multi().decrby(fromKey, amount).incrby(toKey, amount).exec().
//    - Nếu kết quả !== null: kiểm từng phần tử [err], trả { ok: true, attempts: attempt + 1 }.
//    - Nếu kết quả === null (xung đột WATCH): ngủ lùi dần có nhiễu (vd Math.floor(Math.random() * (attempt + 1) * 4) + 1 ms) rồi lặp.
// 2. Hết maxRetries mà vẫn xung đột -&gt; trả { ok: false, reason: 'MAX_RETRIES', attempts: maxRetries }.
export async function transferQuota(client, fromKey, toKey, amount, maxRetries = 10) {
  throw new Error('TODO 1: implement transferQuota with WATCH + UNWATCH + jittered retry');
}

// TODO 2: Viết benchmarkHotKey(port, clientsCount, opsPerClient)
// So sánh WATCH retry loop với Lua script khi clientsCount khách cùng trừ 1 khoá nóng:
// - Chuẩn bị khoá 'labflow:hot:watch' = totalOps, chạy clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng WATCH (maxRetries = 15). Đếm: succeeded, execAttempts, gaveUp, wallMs.
//   (execAttempts = tổng số lần gọi .exec() — tăng 1 ở mỗi lần gửi MULTI...EXEC, tính cả thành công lẫn trả null.)
// - Chuẩn bị khoá 'labflow:hot:lua' = totalOps, chạy cùng clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng Lua EVAL (đọc -&gt; kiểm &gt;= 1 -&gt; DECR). Đếm: succeeded, scriptCalls, wallMs.
// - Đóng sạch toàn bộ kết nối trong finally và trả về { watch: {...}, lua: {...} }.
export async function benchmarkHotKey(port, clientsCount = 20, opsPerClient = 25) {
  throw new Error('TODO 2: implement benchmarkHotKey comparing WATCH vs Lua');
}

async function main() {
  const admin = new Redis({ host: '127.0.0.1', port: PORT });
  const workers = Array.from({ length: 4 }, () =&gt; new Redis({ host: '127.0.0.1', port: PORT }));
  try {
    await admin.flushdb();

    console.log('=== 1. Safe UNWATCH prevents connection-pool leak ===');
    await admin.set('labflow:wallet:sv1', '5');
    await admin.set('labflow:wallet:sv2', '100');
    await admin.set('labflow:profile:sv9', 'old');
    const low = await transferQuota(workers[0], 'labflow:wallet:sv1', 'labflow:wallet:sv2', 50);
    await admin.incr('labflow:wallet:sv1'); // đổi wallet:sv1 sau khi workers[0] đã UNWATCH
    const unrelated = await workers[0].multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Insufficient transfer:', JSON.stringify(low));
    console.log('Unrelated tx on same conn:', unrelated !== null ? 'COMMITTED' : 'LEAKED_ABORT',
      '| profile:sv9=', await admin.get('labflow:profile:sv9'));

    console.log('&#92;n=== 2. Concurrent multi-key transfer preserves total invariant ===');
    await admin.set('labflow:wallet:A', '100');
    await admin.set('labflow:wallet:B', '100');
    // 4 worker thực hiện 20 giao dịch luân phiên A-&gt;B và B-&gt;A
    const results = await Promise.all(
      workers.map(async (w, idx) =&gt; {
        const out = [];
        for (let i = 0; i &lt; 5; i++) {
          const from = (idx + i) % 2 === 0 ? 'labflow:wallet:A' : 'labflow:wallet:B';
          const to = from === 'labflow:wallet:A' ? 'labflow:wallet:B' : 'labflow:wallet:A';
          out.push(await transferQuota(w, from, to, 7, 25));
        }
        return out;
      })
    );
    const flat = results.flat();
    const okCount = flat.filter((r) =&gt; r.ok).length;
    const totalRetries = flat.reduce((s, r) =&gt; s + (r.attempts - 1), 0);
    const balA = Number(await admin.get('labflow:wallet:A'));
    const balB = Number(await admin.get('labflow:wallet:B'));
    console.log('Transfers ok=%d/%d | retries=%d | A=%d, B=%d, total=%d (expected 200)',
      okCount, flat.length, totalRetries, balA, balB, balA + balB);

    console.log('&#92;n=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===');
    const bench = await benchmarkHotKey(PORT, 20, 25);
    const amp = (bench.watch.execAttempts / Math.max(1, bench.watch.succeeded)).toFixed(2);
    console.log(&#96;WATCH: ok=&#36;{bench.watch.succeeded}/500 | execAttempts=&#36;{bench.watch.execAttempts} (&#36;{amp}x) | gaveUp=&#36;{bench.watch.gaveUp} | wall=&#36;{bench.watch.wallMs}ms&#96;);
    console.log(&#96;LUA:   ok=&#36;{bench.lua.succeeded}/500 | scriptCalls=&#36;{bench.lua.scriptCalls} (1.00x) | wall=&#36;{bench.lua.wallMs}ms&#96;);
  } finally {
    await Promise.all([admin.quit(), ...workers.map((w) =&gt; w.quit())]);
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 03-lua-buggy.mjs &lt;&lt;'EOF'
// Task 3 Incident: 03-lua-buggy.mjs
// Tái hiện 5 bẫy chuyển đổi kiểu Lua&lt;-&gt;Redis, so sánh chuỗi và lỗi NOSCRIPT sau SCRIPT FLUSH (Bài 7.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Five Lua&lt;-&gt;Redis type-conversion traps ===');
    // Bẫy 1: số thực bị cắt cụt thành số nguyên
    const trunc = await redis.eval('return 4.8', 0);
    console.log('Trap 1 (float 4.8 truncated):', trunc);

    // Bẫy 2: false thành null — giống hệt không trả về gì
    const boolFalse = await redis.eval('return false', 0);
    const missingKey = await redis.eval("return redis.call('GET', KEYS[1])", 1, 'labflow:nosuch');
    console.log('Trap 2 (false vs missing key):', { boolFalse, missingKey });

    // Bẫy 3: bảng dừng ở nil đầu tiên
    const cutArray = await redis.eval('return {1, 2, nil, 4}', 0);
    console.log('Trap 3 (table stops at nil):', JSON.stringify(cutArray));

    // Bẫy 4: khoá vắng mặt trả false -&gt; tonumber(false) là nil -&gt; nổ khi so sánh
    try {
      await redis.eval(
        "local cur = tonumber(redis.call('GET', KEYS[1])); if cur &lt; 1 then return 0 end; return cur",
        1,
        'labflow:absent:stock'
      );
    } catch (err) {
      console.log('Trap 4 (missing key without or 0):', err.message.split('&#92;n')[0]);
    }

    // Bẫy 5: ARGV là chuỗi -&gt; "10" &lt; "9" đúng theo thứ tự từ điển!
    const strCmp = await redis.eval('if ARGV[1] &lt; ARGV[2] then return 1 else return 0 end', 0, '10', '9');
    console.log('Trap 5 (string compare "10" &lt; "9"):', strCmp, '(WRONG! Forgot tonumber())');

    console.log('&#92;n=== 2. EVALSHA without NOSCRIPT fallback after SCRIPT FLUSH ===');
    const sha = await redis.script('LOAD', "return redis.call('GET', KEYS[1])");
    await redis.set('labflow:hello', 'world');
    console.log('Before SCRIPT FLUSH -&gt; EVALSHA:', await redis.evalsha(sha, 1, 'labflow:hello'));
    await redis.script('FLUSH');
    try {
      await redis.evalsha(sha, 1, 'labflow:hello');
    } catch (err) {
      console.log('After SCRIPT FLUSH -&gt; EVALSHA threw:', err.message);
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

cat &gt; 03-lua-fixed.mjs &lt;&lt;'EOF'
// Task 3 Starter: 03-lua-fixed.mjs
// Hoàn thành TODO 1–4: luật chuyển kiểu sạch, EVALSHA+NOSCRIPT fallback, 3 script chuẩn và giải cứu SCRIPT KILL
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết evalCached(redis, cacheMap, name, script, keys, args)
// - Nếu cacheMap chưa có SHA cho &#96;name&#96;, gọi redis.script('LOAD', script) và lưu vào cacheMap.
// - Gọi redis.evalsha(sha, keys.length, ...keys, ...args).
// - Nếu gặp lỗi có chữ 'NOSCRIPT' trong err.message:
//   gọi lại redis.eval(script, keys.length, ...keys, ...args) (lùi về EVAL sẽ nạp lại vào máy chủ),
//   và trả về { value, recoveredFromNoScript: true }.
// - Ngược lại trả về { value, recoveredFromNoScript: false }.
export async function evalCached(redis, cacheMap, name, script, keys, args) {
  throw new Error('TODO 1: implement evalCached with NOSCRIPT fallback');
}

// TODO 2: Viết 2 script Lua chuẩn (KHÔNG ghép tên khoá bên trong script; mọi khoá qua KEYS):
// A. CLAMPED_CART_DEC_LUA:
//    KEYS[1] = khoá hash giỏ mượn, ARGV[1] = mã thiết bị (field), ARGV[2] = delta (âm hoặc dương).
//    Chạy HINCRBY KEYS[1] ARGV[1] tonumber(ARGV[2]).
//    Nếu kết quả &lt;= 0 -&gt; HDEL KEYS[1] ARGV[1] và trả 0. Ngược lại trả kết quả mới.
export const CLAMPED_CART_DEC_LUA = &#96;-- TODO 2A&#96;;

// B. TOKEN_BUCKET_LUA:
//    KEYS[1] = khoá hash gáo token
//    ARGV[1] = capacity, ARGV[2] = refillPerSec (có thể là số thực, vd 0.5),
//    ARGV[3] = nowMs (truyền từ ngoài để kiểm thử được!), ARGV[4] = cost (vd 1)
//    - Đọc tokens, ts từ HMGET KEYS[1] 'tokens' 'ts'.
//    - Nếu chưa tồn tại -&gt; tokens = capacity, ts = nowMs.
//    - Tính tokens = math.min(capacity, tokens + math.max(0, (nowMs - ts) / 1000) * refillPerSec).
//    - Nếu tokens &gt;= cost: trừ cost, HSET tokens &amp; ts, PEXPIRE 60000, trả { 1, tostring(tokens) }.
//    - Ngược lại: giữ nguyên tokens (đã nạp), HSET tokens &amp; ts, PEXPIRE 60000, trả { 0, tostring(tokens) }.
export const TOKEN_BUCKET_LUA = &#96;-- TODO 2B&#96;;

// TODO 3: Viết script SAFE_PCALL_INCR_LUA dùng redis.pcall('INCR', KEYS[1]).
// Nếu ok.err tồn tại -&gt; trả về 'handled: ' .. ok.err. Ngược lại trả về ok.
export const SAFE_PCALL_INCR_LUA = &#96;-- TODO 3&#96;;

// TODO 4: Viết rescueStuckScript(port)
// - Mở 2 kết nối: victim và rescuer.
// - Lưu busy-reply-threshold cũ, đặt CONFIG SET busy-reply-threshold 200.
// - Trên victim, khởi chạy EVAL "while true do end" 0 (KHÔNG await ngay; nhớ gắn .catch để bắt lỗi killed).
// - Đợi 300ms để vượt ngưỡng 200ms.
// - Trên rescuer, thử gọi GET labflow:any -&gt; bắt lỗi BUSY (ghi busyErr).
// - Trên rescuer, gọi SCRIPT KILL -&gt; ghi killReply ('OK').
// - Đợi victim settled (ghi victimErr), kiểm tra rescuer.ping() === 'PONG'.
// - Khôi phục busy-reply-threshold về giá trị cũ và đóng 2 kết nối trong finally.
// - Trả về { busyErr, killReply, victimErr, pingAfter }.
export async function rescueStuckScript(port) {
  throw new Error('TODO 4: implement rescueStuckScript');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Clean Lua type conversions + protocol replies ===');
    const floatStr = await redis.eval('return tostring(4.8)', 0);
    const boolInt = await redis.eval('if tonumber(ARGV[1]) &lt; tonumber(ARGV[2]) then return 1 else return 0 end', 0, '10', '9');
    const packed = await redis.eval('local t = {}; table.insert(t, 1); table.insert(t, 2); table.insert(t, 4); return t', 0);
    const absentSafe = await redis.eval("return tonumber(redis.call('GET', KEYS[1]) or 0)", 1, 'labflow:absent:stock');
    const customOk = await redis.eval("return { ok = 'RESERVED' }", 0);
    let customErr = '';
    try {
      await redis.eval("return { err = 'ERR_OUT_OF_STOCK' }", 0);
    } catch (e) {
      customErr = e.message;
    }
    console.log('floatStr=%s | cmp("10"&lt;"9")=%d | packed=%s | absent=%d | ok=%s | err=%s',
      floatStr, boolInt, JSON.stringify(packed), absentSafe, customOk, customErr);

    console.log('&#92;n=== 2. EVALSHA with automatic NOSCRIPT fallback ===');
    const shaCache = new Map();
    const getScript = "return redis.call('GET', KEYS[1])";
    await redis.set('labflow:hello', 'world');
    const first = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    await redis.script('FLUSH');
    const afterFlush = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    console.log('Before flush:', JSON.stringify(first));
    console.log('After SCRIPT FLUSH:', JSON.stringify(afterFlush));

    console.log('&#92;n=== 3. Three production Lua scripts ===');
    // 3A. Clamped cart decrement
    await redis.hset('labflow:cart:sv1', 'esp32', '2');
    const c1 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-1');
    const c2 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-5');
    const fieldExists = await redis.hexists('labflow:cart:sv1', 'esp32');
    console.log('Clamped cart -&gt; after -1: %d | after -5: %d | fieldExists: %d', c1, c2, fieldExists);

    // 3B. Deterministic token bucket returning float as string
    const tb1 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '1000', '1');
    const tb2 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '1');
    const tb3 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '4');
    console.log('Token bucket -&gt; t=1000 cost 1: %s | t=2000(+0.5) cost 1: %s | t=2000 cost 4: %s',
      JSON.stringify(tb1), JSON.stringify(tb2), JSON.stringify(tb3));

    // 3C. redis.pcall catches expected error cleanly
    await redis.set('labflow:badint', 'not-a-number');
    const pcallRes = await redis.eval(SAFE_PCALL_INCR_LUA, 1, 'labflow:badint');
    console.log('pcall result:', pcallRes);

    console.log('&#92;n=== 4. Rescue runaway read-only script with SCRIPT KILL ===');
    const rescued = await rescueStuckScript(PORT);
    console.log('BUSY error:', rescued.busyErr);
    console.log('SCRIPT KILL:', rescued.killReply, '| victimErr:', rescued.victimErr, '| PING after:', rescued.pingAfter);
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 04-functions-buggy.mjs &lt;&lt;'EOF'
// Task 4 Incident: 04-functions-buggy.mjs
// Tái hiện 4 lỗi khi chuyển từ EVAL sang Redis Functions (Bài 7.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    // 1. Quên dòng shebang #!lua name=... ở dòng đầu
    console.log('=== 1. Missing shebang line ===');
    try {
      await redis.call('FUNCTION', 'LOAD', "redis.register_function('bad', function(keys, args) return 1 end)");
    } catch (err) {
      console.log('Missing shebang -&gt;', err.message);
    }

    // 2. Dùng biến toàn cục KEYS/ARGV kiểu EVAL bên trong Function (phải dùng tham số keys, args)
    console.log('&#92;n=== 2. Using EVAL globals KEYS/ARGV inside a Function ===');
    const badGlobalsLib = &#96;#!lua name=bad_globals
redis.register_function('read_bad', function()
  return redis.call('GET', KEYS[1])
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    await redis.set('labflow:stock:esp32', '10');
    try {
      await redis.call('FCALL', 'read_bad', 1, 'labflow:stock:esp32');
    } catch (err) {
      console.log('Calling bad_globals.read_bad -&gt;', err.message.split('&#92;n')[0]);
    }

    // 3. Nạp lại cùng tên thư viện mà quên cờ REPLACE
    console.log('&#92;n=== 3. FUNCTION LOAD without REPLACE on existing library ===');
    try {
      await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    } catch (err) {
      console.log('Duplicate LOAD without REPLACE -&gt;', err.message);
    }

    // 4. Gọi FCALL_RO trên hàm không khai báo cờ no-writes
    console.log('&#92;n=== 4. FCALL_RO on a function without no-writes flag ===');
    const writeLib = &#96;#!lua name=bad_ro
redis.register_function('reserve_only', function(keys, args)
  return redis.call('DECRBY', keys[1], tonumber(args[1]))
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', writeLib);
    try {
      await redis.call('FCALL_RO', 'reserve_only', 1, 'labflow:stock:esp32', '2');
    } catch (err) {
      console.log('FCALL_RO on write function -&gt;', err.message);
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

cat &gt; 04-functions-fixed.mjs &lt;&lt;'EOF'
// Task 4 Starter: 04-functions-fixed.mjs
// Hoàn thành TODO 1–4: kiểm sàn Redis 7.0+, nạp thư viện labflow_inv, FCALL/FCALL_RO, DUMP/RESTORE
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết mã thư viện Lua LABFLOW_INV_LIB với shebang &#96;#!lua name=labflow_inv&#96;
// Đăng ký 2 hàm (nhận tham số thường &#96;(keys, args)&#96;):
// 1. &#96;reserve_kit&#96;:
//    keys[1] = khoá tồn kho (string số nguyên), keys[2] = khoá hash các đơn đã giữ
//    args[1] = số lượng cần giữ, args[2] = mã đơn (vd 'order:88')
//    - Đọc stock = tonumber(redis.call('GET', keys[1]) or 0), qty = tonumber(args[1])
//    - Nếu stock &lt; qty -&gt; trả về { err = 'ERR_INSUFFICIENT_STOCK' }
//    - Ngược lại: DECRBY keys[1] qty, HSET keys[2] args[2] qty, trả về stock - qty.
// 2. &#96;peek_kit&#96; (dùng dạng bảng với &#96;function_name&#96;, &#96;callback&#96;, &#96;description&#96;, &#96;flags = { 'no-writes' }&#96;):
//    keys[1] = khoá tồn kho -&gt; trả về redis.call('GET', keys[1]) or '0'.
export const LABFLOW_INV_LIB = &#96;-- TODO 1&#96;;

// TODO 2: Viết assertFunctionsSupported(redis)
// - Đọc &#96;INFO server&#96;, trích &#96;redis_version&#96; (vd "8.2.2" hoặc "7.4.0").
// - Kiểm major &gt;= 7; nếu &lt; 7 thì ném Error rõ ràng (fail loud, KHÔNG lùi sang mã không nguyên tử).
// - Gọi &#96;COMMAND INFO fcall&#96;; nếu không có phần tử hợp lệ -&gt; ném Error "FCALL command unavailable".
// - Trả về { redisVersion, fcallSupported: true }.
export async function assertFunctionsSupported(redis) {
  throw new Error('TODO 2: implement assertFunctionsSupported');
}

// TODO 3: Viết backupAndRestoreFunctions(redis)
// - Gọi &#96;redis.callBuffer('FUNCTION', 'DUMP')&#96; để lấy Buffer nhị phân nguyên vẹn.
// - Xoá sạch toàn bộ thư viện hiện có bằng &#96;redis.call('FUNCTION', 'FLUSH')&#96;.
// - Khôi phục lại từ Buffer bằng &#96;redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE')&#96;.
// - Trả về { dumpBytes: dumpBuf.length, restoreReply }.
export async function backupAndRestoreFunctions(redis) {
  throw new Error('TODO 3: implement backupAndRestoreFunctions');
}

// TODO 4: Viết chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {})
// - Nếu !supportsFunctions -&gt; trả 'EVAL' (hoặc cảnh báo môi trường khoá Functions).
// - Nếu sharedAcrossServices -&gt; trả 'REDIS_FUNCTIONS' (nhiều dịch vụ phụ thuộc, cần tên/phiên bản/tồn tại trong RDB).
// - Ngược lại -&gt; trả 'EVAL' (script riêng 1 dịch vụ, thư viện khách tự lo SHA/NOSCRIPT).
export function chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {}) {
  throw new Error('TODO 4: implement chooseProgrammability');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    console.log('=== 1. Version &amp; COMMAND INFO gate (fail loud) ===');
    const envCheck = await assertFunctionsSupported(redis);
    console.log('Redis supports Functions:', envCheck.fcallSupported, '| major &gt;= 7:', Number(envCheck.redisVersion.split('.')[0]) &gt;= 7);

    console.log('&#92;n=== 2. Load library labflow_inv &amp; inspect metadata ===');
    const libName = await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const list = await redis.call('FUNCTION', 'LIST', 'LIBRARYNAME', 'labflow_inv');
    const stats = await redis.call('FUNCTION', 'STATS');
    const engineIdx = stats.indexOf('engines');
    const luaStats = stats[engineIdx + 1][1];
    console.log('Loaded library:', libName, '| list count:', list.length, '| stats:', JSON.stringify(luaStats));

    console.log('&#92;n=== 3. FCALL write vs FCALL_RO read-only contract ===');
    await redis.set('labflow:stock:esp32', '10');
    const rem1 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '3', 'order:88');
    const peek1 = await redis.call('FCALL_RO', 'peek_kit', 1, 'labflow:stock:esp32');
    const reserved = await redis.hgetall('labflow:reserved:esp32');
    let roWriteErr = '';
    try {
      await redis.call('FCALL_RO', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '1', 'order:89');
    } catch (e) {
      roWriteErr = e.message;
    }
    let overbookErr = '';
    try {
      await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '20', 'order:90');
    } catch (e) {
      overbookErr = e.message;
    }
    console.log('After reserve 3 -&gt; remaining=%d | FCALL_RO peek=%s | reserved=%s', rem1, peek1, JSON.stringify(reserved));
    console.log('FCALL_RO on write fn:', roWriteErr);
    console.log('Overbook error:', overbookErr);

    console.log('&#92;n=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===');
    await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const mig = await backupAndRestoreFunctions(redis);
    const rem2 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '2', 'order:91');
    console.log(&#96;DUMP bytes &gt; 0: &#36;{mig.dumpBytes &gt; 0} | RESTORE: &#36;{mig.restoreReply} | FCALL after restore -&gt; remaining=&#36;{rem2}&#96;);

    console.log('&#92;n=== 5. EVAL vs Functions decision matrix ===');
    console.log('Single service, 5-line unlock:', chooseProgrammability({ sharedAcrossServices: false, supportsFunctions: true }));
    console.log('3 services sharing inventory:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: true }));
    console.log('Managed Redis without Functions:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: false }));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 05-lock-fencing-buggy.mjs &lt;&lt;'EOF'
// Task 5 Incident: 05-lock-fencing-buggy.mjs
// Tái hiện 2 sự cố kinh điển của khoá phân tán (Bài 7.5):
// (1) DEL trơn xoá nhầm khoá người khác, (2) GC pause khiến khoá hết hạn và ghi đè dữ liệu mới
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Khoá một máy viết SAI: nhả bằng DEL trơn
const RELEASE_LUA_SAFE = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. BUG: DEL trơn xoá nhầm khoá của Worker B -&gt; Worker C chui vào cùng B
    console.log('=== 1. Plain DEL steals Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const gotA = await redis.set(lockKey, 'worker-A', 'PX', 180, 'NX');
    console.log('t=0ms   Worker A acquire:', gotA);

    await sleep(230); // Worker A chạy chậm quá TTL 180ms -&gt; khoá tự hết hạn
    const gotB = await redis.set(lockKey, 'worker-B', 'PX', 500, 'NX');
    console.log('t=230ms Worker B acquire (after A expired):', gotB);

    // Worker A làm xong muộn và gọi DEL trơn trong finally!
    await redis.del(lockKey);
    console.log('t=240ms Worker A ran plain DEL -&gt; holder now:', await redis.get(lockKey));

    // Worker C giành khoá ngay trong lúc Worker B vẫn đang làm việc!
    const gotC = await redis.set(lockKey, 'worker-C', 'PX', 500, 'NX');
    console.log('t=250ms Worker C acquire while B still running:', gotC, '(BOTH B &amp; C IN CRITICAL SECTION!)');

    // 2. BUG: Kể cả khi dùng Lua nhả đúng, nhịp dừng GC &gt; TTL vẫn cho A ghi đè dữ liệu mới của B!
    console.log('&#92;n=== 2. Process pause (GC stall) breaks TTL lock even WITH safe Lua release ===');
    const dbRow = { bookingId: 'BK-77', payload: 'init' };
    const key2 = 'labflow:lock:booking:BK-77';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();

    await redis.set(key2, tokA, 'PX', 150, 'NX');
    console.log('t=0ms   Worker A acquired lock (TTL 150ms), then freezes in GC pause...');
    await sleep(210); // GC pause 210ms &gt; TTL 150ms

    const bOk = await redis.set(key2, tokB, 'PX', 500, 'NX');
    console.log('t=210ms Worker B acquired lock:', bOk);
    dbRow.payload = 'approved-by-B';
    console.log('t=220ms Worker B wrote to DB -&gt;', dbRow.payload);

    // Worker A tỉnh lại, tin rằng mình vẫn giữ khoá, ghi thẳng xuống DB không có fencing token!
    dbRow.payload = 'stale-overwrite-by-A';
    const aRel = await redis.eval(RELEASE_LUA_SAFE, 1, key2, tokA);
    console.log('t=240ms Worker A woke up, overwrote DB -&gt;', dbRow.payload, '| Lua release returned:', aRel);
    console.log('Final DB row CORRUPTED:', JSON.stringify(dbRow));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-lock-fencing-fixed.mjs &lt;&lt;'EOF'
// Task 5 Starter: 05-lock-fencing-fixed.mjs
// Hoàn thành TODO 1–4: khoá Lua an toàn, watchdog tự dừng khi mất khoá, fencing token, và lặp-lại-vô-hại
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// TODO 1: Viết 3 script Lua chuẩn cho khoá phân tán:
// A. ACQUIRE_FENCED_LUA:
//    KEYS[1] = lockKey, KEYS[2] = fenceKey (KHÔNG đặt TTL cho fenceKey!), ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu SET KEYS[1] ARGV[1] NX PX ARGV[2] thành công -&gt; tăng và trả INCR KEYS[2] (số fence &gt; 0).
//    Ngược lại -&gt; trả 0.
export const ACQUIRE_FENCED_LUA = &#96;-- TODO 1A&#96;;

// B. RELEASE_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả DEL KEYS[1]. Ngược lại -&gt; trả 0.
export const RELEASE_LOCK_LUA = &#96;-- TODO 1B&#96;;

// C. EXTEND_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả PEXPIRE KEYS[1] ARGV[2]. Ngược lại -&gt; trả 0.
export const EXTEND_LOCK_LUA = &#96;-- TODO 1C&#96;;

// TODO 2: Viết hàm runWithWatchdog(redis, name, ttlMs, workFn)
// - Tên khoá BẮT BUỘC khớp harness bên dưới:
//   + lockKey = &#96;labflow:lock:&#36;{name}&#96;
//   + fenceKey = &#96;&#36;{lockKey}:fence&#96; (KHÔNG được đặt TTL cho fenceKey để bộ đếm tăng đơn điệu mãi!)
// - Giành khoá bằng ACQUIRE_FENCED_LUA (token = crypto.randomUUID()). Nếu fence === 0 -&gt; trả { acquired: false }.
// - Tạo AbortController; đặt setInterval mỗi Math.max(20, Math.floor(ttlMs / 3)) ms gọi EXTEND_LOCK_LUA.
//   + Nếu EXTEND trả 1 -&gt; tăng biến extensions.
//   + Nếu EXTEND trả 0 -&gt; ĐÃ MẤT KHOÁ! gọi controller.abort(new Error('lock lost')) và clearInterval ngay!
// - Gọi await workFn({ fence, token, signal: controller.signal }).
// - Trong finally: clearInterval và nhả khoá bằng RELEASE_LOCK_LUA (bỏ qua nếu trả 0).
// - Trả về { acquired: true, fence, extensions, value }.
export async function runWithWatchdog(redis, name, ttlMs, workFn) {
  throw new Error('TODO 2: implement runWithWatchdog');
}

// TODO 3: Viết lớp FencedStore mô phỏng bảng DB kiểm mã hàng rào (WHERE fence &lt; newFence)
// - write(id, value, fence): nếu bản ghi hiện tại có existing.fence &gt;= fence -&gt; KHÔNG ghi đè,
//   trả { accepted: false, reason: 'STALE_FENCE', currentFence: existing.fence }.
//   Ngược lại -&gt; lưu { value, fence } và trả { accepted: true, fence }.
// - read(id): trả bản ghi hiện tại hoặc null.
export class FencedStore {
  constructor() {
    this.rows = new Map();
  }
  write(id, value, fence) {
    throw new Error('TODO 3: implement FencedStore.write');
  }
  read(id) {
    return this.rows.get(id) ?? null;
  }
}

// TODO 4: Viết sendNotificationIdempotent(redis, eventId)
// Không cần khoá phân tán! Dùng khoá riêng cho từng sự kiện:
//   SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600
//   (redis.set(&#96;labflow:sent:&#36;{eventId}&#96;, '1', 'EX', 3600, 'NX'))
// Vì sao không dùng một Set chung + EXPIRE? Vì EXPIRE bị làm mới ở mỗi lần gọi — khi có tải đều,
// Set chung không bao giờ hết hạn, phình mãi và kéo trượt cửa sổ chống trùng!
// - Nếu SET trả 'OK' -&gt; lần đầu thấy -&gt; trả { sent: true, duplicate: false }.
// - Nếu SET trả null -&gt; đã gửi trong cửa sổ 3600s -&gt; trả { sent: false, duplicate: true }.
export async function sendNotificationIdempotent(redis, eventId) {
  throw new Error('TODO 4: implement sendNotificationIdempotent');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Safe Lua release prevents stealing Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const fenceKey = 'labflow:lock:export-report:fence';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();
    const tokC = crypto.randomUUID();
    const fA = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokA, '160');
    await sleep(210); // A expired
    const fB = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokB, '600');
    const lateReleaseA = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokA);
    const fC = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokC, '600');
    const relB = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokB);
    console.log('fA=%d, fB=%d | late A release=%d (0=blocked) | C while B active=%d (0=blocked) | B release=%d',
      fA, fB, lateReleaseA, fC, relB);

    console.log('&#92;n=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===');
    const okRun = await runWithWatchdog(redis, 'nightly-sync', 180, async ({ fence, signal }) =&gt; {
      await sleep(290); // dài hơn TTL 180ms nhưng watchdog tự gia hạn
      return { finished: !signal.aborted, fence };
    });
    console.log('Long job with watchdog -&gt; acquired=%s, extensions&gt;=2:%s, value=%s',
      okRun.acquired, okRun.extensions &gt;= 2, JSON.stringify(okRun.value));

    let abortedReason = '';
    try {
      await runWithWatchdog(redis, 'stolen-job', 180, async ({ signal }) =&gt; {
        // Giả lập sự cố: khoá bị mất và worker khác chiếm lấy giữa chừng
        await redis.set('labflow:lock:stolen-job', 'other-worker-token', 'PX', 1000);
        await new Promise((resolve, reject) =&gt; {
          const t = setTimeout(resolve, 400);
          signal.addEventListener('abort', () =&gt; {
            clearTimeout(t);
            reject(signal.reason);
          });
        });
      });
    } catch (err) {
      abortedReason = err.message;
    }
    console.log('Watchdog abort on lost lock -&gt;', abortedReason);

    console.log('&#92;n=== 3. Fencing token stops stale write after GC pause ===');
    const store = new FencedStore();
    const k3 = 'labflow:lock:booking:BK-77';
    const fk3 = 'labflow:lock:booking:BK-77:fence';
    const fence1 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-A', '140');
    await sleep(190); // A dính GC pause quá TTL 140ms
    const fence2 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-B', '600');
    const writeB = store.write('BK-77', 'approved-by-B', fence2);
    const writeA = store.write('BK-77', 'stale-overwrite-by-A', fence1);
    console.log('Worker B write (fence=%d): %s', fence2, JSON.stringify(writeB));
    console.log('Worker A stale write (fence=%d): %s', fence1, JSON.stringify(writeA));
    console.log('Final DB row INTACT:', JSON.stringify(store.read('BK-77')));

    console.log('&#92;n=== 4. Idempotency replaces lock for duplicate-safe actions ===');
    const n1 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    const n2 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    console.log('Call 1:', JSON.stringify(n1), '| Call 2 (duplicate):', JSON.stringify(n2));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Task 6 Incident PR Audit (Starter): 06-incident-pr-audit.mjs
// Một PR gấp lúc 2 giờ sáng gom 4 lỗi chương 7 âm thầm.
// Chạy thử để thấy 0/4 passed, sau đó sửa 4 hàm (TODO 1–4) để đạt 4/4 passed!
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// BUG 1 (Bài 7.1): Nuốt lỗi runtime bên trong MULTI/EXEC
// TODO 1: Kiểm từng phần tử [err, val] trong replies; nếu có bất kỳ err nào thì trả { ok: false, errors }
// ============================================================================
async function submitBookingBatch(redis, qtyKey, badCounterKey, orderKey) {
  const replies = await redis
    .multi()
    .decr(qtyKey)
    .incr(badCounterKey) // lỗi runtime nếu badCounterKey chứa chuỗi
    .set(orderKey, 'ok')
    .exec();
  // BUG: chỉ kiểm replies !== null!
  if (replies !== null) return { ok: true, errors: [] };
  return { ok: false, errors: ['ABORTED'] };
}

// ============================================================================
// BUG 2 (Bài 7.2): Quên UNWATCH khi bỏ ghi làm rò rỉ phép canh trên kết nối
// TODO 2: WATCH trước khi đọc; nếu số dư &lt; amount phải gọi UNWATCH trước khi return!
// ============================================================================
async function reserveCreditsWatch(client, key, amount) {
  const cur = Number((await client.get(key)) ?? 0); // BUG: đọc TRƯỚC WATCH
  await client.watch(key);
  if (cur &lt; amount) {
    // BUG: quên await client.unwatch()!
    return { ok: false, reason: 'INSUFFICIENT' };
  }
  const res = await client.multi().decrby(key, amount).exec();
  return res !== null ? { ok: true } : { ok: false, reason: 'CONFLICT' };
}

// ============================================================================
// BUG 3 (Bài 7.3): Ba lỗi Lua gộp chung — ghép khoá trong script, quên or 0, cắt cụt số thực &amp; trả false
// TODO 3: Truyền khoá qua KEYS[1] bằng redis.eval(script, 1, 'labflow:credit:' + userId, String(rateFloat))
//         (rateFloat là ARGV[1]). Dùng local cur = tonumber(redis.call('GET', KEYS[1]) or 0).
//         - Nếu khoá vắng mặt hoặc cur &lt; 1 -&gt; trả { 0, '0' } (0 = không đủ tín dụng).
//         - Ngược lại -&gt; tính refund = cur * tonumber(ARGV[1]) và trả { 1, tostring(refund) } (1 = hợp lệ).
// ============================================================================
async function computeRefundLua(redis, userId, rateFloat) {
  const badScript = &#96;
    local k = 'labflow:credit:' .. ARGV[1]
    local cur = tonumber(redis.call('GET', k))
    if cur &lt; 1 then return false end
    local refund = cur * tonumber(ARGV[2])
    return refund
  &#96;;
  return await redis.eval(badScript, 0, userId, String(rateFloat));
}

// ============================================================================
// BUG 4 (Bài 7.5): Nhả khoá bằng DEL trơn + ghi xuống DB không kiểm fencing token
// TODO 4: Dùng lại ACQUIRE_FENCED_LUA và RELEASE_LOCK_LUA ở Nhiệm vụ 5:
//         - acquireLock: lockKey = &#96;labflow:prlock:&#36;{name}&#96;, fenceKey = &#96;labflow:prlock:&#36;{name}:fence&#96;
//           (khoá fence là một khoá riêng, KHÔNG đặt TTL, tăng INCR KEYS[2] trong cùng script Lua khi SET NX PX thành công).
//         - releaseLock: nhả bằng Lua so token trước khi DEL.
//         - writeResource: từ chối ghi nếu existing &amp;&amp; existing.fence &gt;= fence ({ accepted: false, reason: 'STALE_FENCE' }).
// ============================================================================
async function acquireLock(redis, name, ttlMs) {
  const token = crypto.randomUUID();
  const ok = await redis.set(&#96;labflow:prlock:&#36;{name}&#96;, token, 'PX', ttlMs, 'NX');
  if (!ok) return null;
  return { token, fence: 0 }; // BUG: không có fencing token
}

async function releaseLock(redis, name, token) {
  // BUG: DEL trơn xoá nhầm khoá của worker khác!
  return await redis.del(&#96;labflow:prlock:&#36;{name}&#96;);
}

function writeResource(store, id, value, fence) {
  // BUG: không kiểm fence -&gt; cho phép worker bị khựng ghi đè dữ liệu mới!
  store.set(id, { value, fence });
  return { accepted: true };
}

// ============================================================================
// HARNESS KIỂM TOÁN (KHÔNG SỬA PHẦN DƯỚI NÀY)
// ============================================================================
async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1: MULTI phải phát hiện lỗi runtime ở lệnh thứ 2
    await redis.set('pr:qty', '5');
    await redis.set('pr:bad', 'not-int');
    const c1 = await submitBookingBatch(redis, 'pr:qty', 'pr:bad', 'pr:order:1');
    const ok1 = c1.ok === false &amp;&amp; c1.errors.length === 1;
    console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (7.1 MULTI runtime error): ok=&#36;{c1.ok}, errors=&#36;{c1.errors.length}&#96;);
    if (ok1) passed++;

    // Check 2: WATCH phải UNWATCH khi bỏ ghi để không phá giao dịch kế tiếp trên cùng kết nối
    await redis.set('pr:wallet', '10');
    await redis.set('pr:other', 'v0');
    const r2 = await reserveCreditsWatch(redis, 'pr:wallet', 99);
    await peer.incr('pr:wallet'); // bên ngoài sửa pr:wallet
    const unrelated = await redis.multi().set('pr:other', 'v1').exec();
    const ok2 = r2.ok === false &amp;&amp; unrelated !== null &amp;&amp; (await redis.get('pr:other')) === 'v1';
    console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=&#36;{!r2.ok}, unrelatedCommitted=&#36;{unrelated !== null}&#96;);
    if (ok2) passed++;

    // Check 3: Lua phải xử lý khoá vắng mặt (trả [0, "0"]) và giữ nguyên số thực "3.75" qua KEYS[1]
    let c3Missing, c3Float;
    try {
      c3Missing = await computeRefundLua(redis, 'absent-user', 0.75);
      await redis.set('labflow:credit:u42', '5');
      c3Float = await computeRefundLua(redis, 'u42', 0.75);
    } catch (e) {
      c3Missing = e.message;
    }
    const ok3 =
      Array.isArray(c3Missing) &amp;&amp; c3Missing[0] === 0 &amp;&amp;
      Array.isArray(c3Float) &amp;&amp; c3Float[0] === 1 &amp;&amp; Number(c3Float[1]) === 3.75;
    console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (7.3 Lua types &amp; KEYS): missing=&#36;{JSON.stringify(c3Missing)}, float=&#36;{JSON.stringify(c3Float)}&#96;);
    if (ok3) passed++;

    // Check 4: Lua release không xoá khoá của B + fencing token chặn lượt ghi cũ của A
    const store = new Map();
    const lockA = await acquireLock(redis, 'job1', 120);
    await sleep(170); // A hết hạn
    const lockB = await acquireLock(redis, 'job1', 500);
    const lateDel = await releaseLock(redis, 'job1', lockA.token);
    const holderAfterLateDel = await redis.get('labflow:prlock:job1');
    const wB = writeResource(store, 'doc1', 'fresh-from-B', lockB.fence);
    const wA = writeResource(store, 'doc1', 'stale-from-A', lockA.fence);
    const ok4 =
      lateDel === 0 &amp;&amp;
      holderAfterLateDel === lockB.token &amp;&amp;
      wB.accepted === true &amp;&amp;
      wA.accepted === false &amp;&amp;
      store.get('doc1')?.value === 'fresh-from-B';
    console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (7.5 Lua release + fence): lateDel=&#36;{lateDel}, holderIntact=&#36;{holderAfterLateDel === lockB.token}, staleRejected=&#36;{!wA.accepted}, final=&#36;{store.get('doc1')?.value}&#96;);
    if (ok4) passed++;

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
    await peer.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Giới hạn MULTI</span><span class="lz-d">Tái hiện không quay lui, <code>EXECABORT</code>, race đọc-trước-<code>MULTI</code>; kiểm từng kết quả và tách <code>multi</code> vs <code>pipeline</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">WATCH &amp; khoá nóng</span><span class="lz-d">Sửa rò rỉ <code>WATCH</code>/<code>UNWATCH</code>, chuyển điểm nhiều khoá, và đo <code>WATCH</code> sụp đổ so với Lua.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Làm chủ Lua</span><span class="lz-d">Trị 5 bẫy chuyển kiểu, xử lý <code>NOSCRIPT</code>, viết 3 script thật và cứu máy bằng <code>SCRIPT KILL</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Redis Functions</span><span class="lz-d">Kiểm sàn 7.0+, nạp thư viện <code>labflow_inv</code>, thử <code>FCALL_RO</code>, và di trú <code>DUMP/RESTORE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Khoá có hàng rào</span><span class="lz-d">Cài nhả khoá Lua, watchdog tự dừng, fencing token ở kho đích và lặp-lại-vô-hại không cần khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán PR 2h sáng</span><span class="lz-d">Bắt và sửa 4 lỗi nguyên tử ẩn trong một PR staging: đưa <code>0/4</code> lên <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — MULTI/EXEC: chứng minh không quay lui, bắt lỗi từng lệnh và tách MULTI khỏi pipeline</h4>
<p><strong>Vì sao làm bước này:</strong> Người quen PostgreSQL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1</a>) hay tưởng <code>MULTI/EXEC</code> tự hoàn tác khi có lỗi. Thật ra Redis chỉ hứa tính cô lập (isolation — không khách nào chen lệnh vào giữa) và tường minh không quay lui (no rollback) khi gặp lỗi lúc chạy (<a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Bài 7.1</a>; đối chiếu với <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Bài 1.4 Pipeline</a>). Tệ hơn, <code>ioredis</code> không ném ngoại lệ với lỗi lúc chạy mà nhét đối tượng <code>Error</code> vào bên trong mảng cặp <code>[err, val]</code>, khiến mã thiếu kiểm tra âm thầm nuốt hỏng dữ liệu.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>01-multi-buggy.mjs</code> để nhìn tận mắt cả ba lỗi: lệnh <code>INCR</code> lên chuỗi ở vị trí thứ 2 hỏng nhưng lệnh 1 (<code>DECR</code>) và lệnh 3 (<code>SET</code>) vẫn ghi xong; lệnh sai số tham số lúc xếp hàng gây <code>EXECABORT</code> huỷ cả khối; và đọc tồn kho trước <code>MULTI</code> khiến hai sinh viên kéo tồn kho Pi 5 xuống <code>-1</code>.</li>
  <li>Lưu <code>01-multi-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>: viết <code>inspectMultiReplies</code> duyệt từng cặp <code>[err, val]</code>, gom tạo phiên + <code>EXPIRE</code> trong <code>multi()</code>, gom ba lệnh đọc độc lập bằng <code>pipeline()</code>, và huỷ hàng đợi sạch sẽ bằng <code>DISCARD</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 1 Incident: 01-multi-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi hiểu nhầm MULTI/EXEC như giao dịch SQL (Bài 7.1)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const rival = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. Lỗi lúc chạy (runtime error): KHÔNG có quay lui, kết quả nửa vời bị nuốt
    console.log('=== 1. Runtime error inside MULTI (no rollback) ===');
    await redis.set('labflow:kit:esp32:status', 'ready'); // chuỗi, KHÔNG phải số nguyên
    await redis.set('labflow:kit:esp32:qty', '10');

    const replies = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')         // lệnh 1: OK (10 -&gt; 9)
      .incr('labflow:kit:esp32:status')      // lệnh 2: LỖI lúc chạy (không phải số nguyên!)
      .set('labflow:order:901', 'confirmed') // lệnh 3: VẪN CHẠY dù lệnh 2 hỏng!
      .exec();

    // BUG: chỉ kiểm replies !== null, quên duyệt từng phần tử [err, val]
    console.log('Naive check (replies !== null):', replies !== null ? 'TREATED AS SUCCESS' : 'ABORTED');
    console.log('Raw replies errors:', replies.map(([err]) =&gt; (err ? err.message : 'OK')));
    console.log('After partial failure -&gt; qty=%s, order=%s',
      await redis.get('labflow:kit:esp32:qty'),
      await redis.get('labflow:order:901'));

    // 2. Lỗi lúc xếp hàng (queue-time error): EXECABORT huỷ cả khối
    console.log('&#92;n=== 2. Queue-time syntax/arity error (EXECABORT) ===');
    await redis.set('labflow:before:abort', 'unchanged');
    try {
      await redis
        .multi()
        .set('labflow:before:abort', 'mutated')
        .call('SET', 'labflow:missing:value') // sai số tham số lúc xếp hàng
        .exec();
    } catch (err) {
      console.log('EXEC threw:', err.message);
    }
    console.log('After EXECABORT -&gt; labflow:before:abort=%s', await redis.get('labflow:before:abort'));

    // 3. Đọc trước MULTI (check-then-MULTI): cuộc đua trừ âm tồn kho
    console.log('&#92;n=== 3. Read-before-MULTI race (stock goes negative) ===');
    await redis.set('labflow:kit:pi5:stock', '1');

    async function reserveBuggy(client, student) {
      const stock = Number(await client.get('labflow:kit:pi5:stock'));
      if (stock &lt; 1) return { student, ok: false };
      // Khe hở giữa lượt đọc và lệnh MULTI/EXEC
      await new Promise((r) =&gt; setTimeout(r, 25));
      await client
        .multi()
        .decr('labflow:kit:pi5:stock')
        .sadd('labflow:kit:pi5:borrowers', student)
        .exec();
      return { student, ok: true };
    }

    const [r1, r2] = await Promise.all([
      reserveBuggy(redis, 'sv-an'),
      reserveBuggy(rival, 'sv-binh'),
    ]);
    console.log('Concurrent results:', JSON.stringify([r1, r2]));
    console.log('Final stock (NEGATIVE!):', await redis.get('labflow:kit:pi5:stock'));
    console.log('Borrowers:', (await redis.smembers('labflow:kit:pi5:borrowers')).sort());
  } finally {
    await redis.quit();
    await rival.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>node 01-multi-buggy.mjs</code> (chép từ lần chạy thật trên Redis):</strong></p>
<div class="out">=== 1. Runtime error inside MULTI (no rollback) ===
Naive check (replies !== null): TREATED AS SUCCESS
Raw replies errors: [ 'OK', 'ERR value is not an integer or out of range', 'OK' ]
After partial failure -&gt; qty=9, order=confirmed

=== 2. Queue-time syntax/arity error (EXECABORT) ===
EXEC threw: EXECABORT Transaction discarded because of previous errors.
After EXECABORT -&gt; labflow:before:abort=unchanged

=== 3. Read-before-MULTI race (stock goes negative) ===
Concurrent results: [{"student":"sv-an","ok":true},{"student":"sv-binh","ok":true}]
Final stock (NEGATIVE!): -1
Borrowers: [ 'sv-an', 'sv-binh' ]</div>
<p><strong>Khung khởi đầu (<code>01-multi-fixed.mjs</code> — điền TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 1 Starter: 01-multi-fixed.mjs
// Hoàn thành TODO 1–4 để kiểm lỗi từng lệnh trong MULTI, dùng DISCARD, và tách đúng pipeline vs MULTI
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết hàm inspectMultiReplies(replies)
// - Nếu replies === null -&gt; trả về { status: 'ABORTED_BY_WATCH', values: [], errors: [] }
// - Duyệt từng cặp [err, val] theo chỉ số i:
//   + Nếu err tồn tại -&gt; thêm { index: i, message: err.message } vào errors
//   + Đẩy val vào values
// - Nếu errors.length &gt; 0 -&gt; trả về { status: 'PARTIAL_FAILURE', values, errors }
// - Ngược lại -&gt; trả về { status: 'OK', values, errors: [] }
export function inspectMultiReplies(replies) {
  throw new Error('TODO 1: implement inspectMultiReplies');
}

// TODO 2: Viết hàm createSessionAtomically(redis, sid, uid, ttlSec)
// Dùng redis.multi() để HSET labflow:sess:&lt;sid&gt; { user: String(uid), role: 'student' }
// VÀ EXPIRE labflow:sess:&lt;sid&gt; ttlSec trong CÙNG một khối cô lập (không bao giờ tồn tại khoá thiếu TTL).
// Kiểm kết quả qua inspectMultiReplies; nếu status !== 'OK' thì ném lỗi.
export async function createSessionAtomically(redis, sid, uid, ttlSec) {
  throw new Error('TODO 2: implement createSessionAtomically');
}

// TODO 3: Viết hàm readDashboardStats(redis, roomId)
// Dùng redis.pipeline() (KHÔNG cần MULTI vì 3 lệnh đọc độc lập) để GET:
//   labflow:views:&lt;roomId&gt;, labflow:likes:&lt;roomId&gt;, labflow:bookings:&lt;roomId&gt;
// Trả về { views: Number(...), likes: Number(...), bookings: Number(...) } (mặc định 0 nếu null).
export async function readDashboardStats(redis, roomId) {
  throw new Error('TODO 3: implement readDashboardStats');
}

// TODO 4: Viết hàm queueThenDiscard(redis, key)
// Dùng một kết nối chuyên biệt (hoặc lệnh thô MULTI / SET / DISCARD trên kết nối hiện tại):
// Gọi redis.call('MULTI'), rồi redis.call('SET', key, 'should-not-commit'),
// rồi quyết định huỷ bằng redis.call('DISCARD'). Trả về kết quả của DISCARD ('OK').
export async function queueThenDiscard(redis, key) {
  throw new Error('TODO 4: implement queueThenDiscard');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Catch runtime errors inside MULTI ===');
    await redis.set('labflow:kit:esp32:status', 'ready');
    await redis.set('labflow:kit:esp32:qty', '10');
    const raw = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')
      .incr('labflow:kit:esp32:status')
      .set('labflow:order:901', 'confirmed')
      .exec();
    const checked = inspectMultiReplies(raw);
    console.log('Status:', checked.status);
    console.log('Errors:', JSON.stringify(checked.errors));
    console.log('Values:', JSON.stringify(checked.values));

    console.log('&#92;n=== 2. MULTI for isolation: session never exists without TTL ===');
    await createSessionAtomically(redis, 's-701', 2026, 1800);
    const sess = await redis.hgetall('labflow:sess:s-701');
    const ttl = await redis.ttl('labflow:sess:s-701');
    console.log('Session:', JSON.stringify(sess), 'TTL_in_range:', ttl &gt; 1700 &amp;&amp; ttl &lt;= 1800);

    console.log('&#92;n=== 3. Pipeline for independent reads (no MULTI overhead needed) ===');
    await redis.mset(
      'labflow:views:A101', '420',
      'labflow:likes:A101', '58',
      'labflow:bookings:A101', '19'
    );
    const stats = await readDashboardStats(redis, 'A101');
    console.log('Dashboard stats:', JSON.stringify(stats));

    console.log('&#92;n=== 4. DISCARD drops queued commands cleanly ===');
    await redis.set('labflow:draft:room', 'original');
    const discardRes = await queueThenDiscard(redis, 'labflow:draft:room');
    console.log('DISCARD reply:', discardRes, '| key value:', await redis.get('labflow:draft:room'));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Output mong đợi của <code>node 01-multi-fixed.mjs</code> sau khi hoàn thành TODO 1–4:</strong></p>
<div class="out">=== 1. Catch runtime errors inside MULTI ===
Status: PARTIAL_FAILURE
Errors: [{"index":1,"message":"ERR value is not an integer or out of range"}]
Values: [9,null,"OK"]

=== 2. MULTI for isolation: session never exists without TTL ===
Session: {"user":"2026","role":"student"} TTL_in_range: true

=== 3. Pipeline for independent reads (no MULTI overhead needed) ===
Dashboard stats: {"views":420,"likes":58,"bookings":19}

=== 4. DISCARD drops queued commands cleanly ===
DISCARD reply: OK | key value: original</div>
<p><strong>Đạt khi:</strong> Chạy <code>01-multi-buggy.mjs</code> in ra <code>qty=9, order=confirmed</code>, <code>EXECABORT</code> và <code>Final stock (NEGATIVE!): -1</code>; chạy <code>01-multi-fixed.mjs</code> thoát mã <code>0</code> với <code>Status: PARTIAL_FAILURE</code>, mảng <code>Errors</code> chỉ ra chỉ số <code>1</code>, <code>TTL_in_range: true</code>, <code>{"views":420,"likes":58,"bookings":19}</code> và <code>DISCARD reply: OK | key value: original</code>.</p>

<h4>Nhiệm vụ 2 — WATCH: viết chuẩn vòng lặp đồng thời lạc quan, chặn rò rỉ kết nối và đo khoá nóng sụp đổ</h4>
<p><strong>Vì sao làm bước này:</strong> <code>WATCH</code> giải quyết bài toán đọc-quyết-ghi mà <code>MULTI</code> bó tay mà không cần khoá trước (<a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Bài 7.2</a>). Nhưng khi đưa lên thật, hai lỗi thường đánh sập hệ thống: quên <code>UNWATCH</code> ở nhánh thoát sớm làm phép canh rò rỉ sang người mượn lại kết nối trong bể (connection pool), và kiểm soát đồng thời lạc quan (optimistic concurrency) sụp thành khuếch đại thử lại (retry amplification) ngay khi gặp một khoá nóng.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>02-watch-buggy.mjs</code> để tận mắt thấy: (1) đọc trước khi <code>WATCH</code> để lọt cuộc đua kéo hạn mức về <code>-1</code>; (2) bỏ quên <code>UNWATCH</code> làm huỷ oan giao dịch <code>profile:sv9</code> không liên quan chạy sau đó trên cùng kết nối; và (3) kiểm chứng trên Redis đang chạy xem thao tác nào tính là "đã đổi" (<code>GET</code> chỉ đọc vẫn cho commit, còn ghi đè cùng giá trị, <code>DEL</code> tường minh và hết hạn TTL chủ động từ Redis 6.0.9+ đều làm <code>EXEC</code> trả <code>null</code>).</li>
  <li>Lưu <code>02-watch-fixed.mjs</code> và hoàn thành <code>TODO 1–2</code>: cài hàm <code>transferQuota</code> (luôn <code>WATCH</code> cả hai khoá trước khi đọc, gọi <code>UNWATCH</code> nếu thiếu số dư, thử lại khi <code>EXEC</code> trả <code>null</code> kèm nhịp lùi có nhiễu ngẫu nhiên và trần thử lại) cùng hàm <code>benchmarkHotKey</code> so sánh 20 kết nối đồng thời trừ 500 lần bằng <code>WATCH</code> so với Lua.</li>
</ol>
<pre><code class="language-javascript">// Task 2 Incident: 02-watch-buggy.mjs
// Tái hiện 3 bẫy kinh điển của WATCH (Bài 7.2): đọc trước WATCH, rò rỉ UNWATCH, và "cái gì tính là đã đổi"
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const connA = new Redis({ host: '127.0.0.1', port: PORT });
  const connB = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await connA.flushdb();

    // 1. BUG: Đọc TRƯỚC khi WATCH -&gt; cửa sổ race lọt qua không bị phát hiện
    console.log('=== 1. Read BEFORE WATCH misses concurrent write ===');
    await connA.set('labflow:quota:slot1', '1');
    const seenByA = Number(await connA.get('labflow:quota:slot1')); // Đọc trước!
    // Conn B chen vào giảm xuống 0 TRƯỚC khi Conn A kịp WATCH
    await connB.decr('labflow:quota:slot1');
    await connA.watch('labflow:quota:slot1'); // Muộn rồi!
    const res1 = seenByA &gt;= 1
      ? await connA.multi().decr('labflow:quota:slot1').exec()
      : null;
    console.log('A saw=%d, EXEC returned=%s, final quota=%s (NEGATIVE!)',
      seenByA, res1 === null ? 'null' : JSON.stringify(res1.map(([, v]) =&gt; v)),
      await connA.get('labflow:quota:slot1'));

    // 2. BUG: Quên UNWATCH khi quyết định không ghi -&gt; rò rỉ phép canh sang việc sau trên cùng kết nối
    console.log('&#92;n=== 2. Leaked WATCH (missing UNWATCH) poisons unrelated transaction ===');
    await connA.set('labflow:wallet:sv1', '5');
    await connA.set('labflow:profile:sv9', 'old');

    // Handler 1 dùng connA: WATCH wallet:sv1, thấy không đủ 50 điểm -&gt; return sớm mà QUÊN UNWATCH!
    await connA.watch('labflow:wallet:sv1');
    const bal = Number(await connA.get('labflow:wallet:sv1'));
    if (bal &lt; 50) {
      console.log('Handler 1 aborted early (bal=%d &lt; 50) WITHOUT calling UNWATCH', bal);
    }

    // Trong lúc đó, connB sửa wallet:sv1 (không liên quan gì tới profile:sv9)
    await connB.incr('labflow:wallet:sv1');

    // Handler 2 mượn lại connA từ pool để cập nhật profile:sv9 (chẳng hề đụng wallet:sv1!)
    const leakedExec = await connA.multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Handler 2 EXEC on profile:sv9 returned:', leakedExec, '(NULL because of leaked WATCH!)');
    console.log('profile:sv9 is still:', await connA.get('labflow:profile:sv9'));

    // 3. Cái gì tính là "đã đổi": đọc GET, ghi cùng giá trị, tự hết hạn TTL, và DEL tường minh
    console.log('&#92;n=== 3. What counts as modified? ===');
    await connA.set('labflow:readonly', 'v1');
    await connA.watch('labflow:readonly');
    await connB.get('labflow:readonly'); // Chỉ đọc -&gt; KHÔNG tính là sửa đổi
    const roRes = await connA.multi().set('labflow:ro:marker', '1').exec();
    console.log('Read-only GET from peer -&gt; EXEC:', roRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:same', 'v1');
    await connA.watch('labflow:same');
    await connB.set('labflow:same', 'v1'); // Ghi y hệt giá trị cũ!
    const sameRes = await connA.multi().set('labflow:same:marker', '1').exec();
    console.log('Same-value overwrite -&gt; EXEC:', sameRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:ttlkey', 'temp', 'PX', 80);
    await connA.watch('labflow:ttlkey');
    await new Promise((r) =&gt; setTimeout(r, 150)); // Chờ hết hạn tự nhiên (active expire)
    const ttlRes = await connA.multi().set('labflow:ttl:marker', '1').exec();
    console.log('Natural TTL expiration (active expire, Redis 6.0.9+) -&gt; EXEC:', ttlRes === null ? 'ABORTED (null)' : 'COMMITTED');

    await connA.set('labflow:delkey', 'temp');
    await connA.watch('labflow:delkey');
    await connB.del('labflow:delkey'); // Xoá tường minh
    const delRes = await connA.multi().set('labflow:del:marker', '1').exec();
    console.log('Explicit DEL -&gt; EXEC:', delRes === null ? 'ABORTED (null)' : 'COMMITTED');
  } finally {
    await connA.quit();
    await connB.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>node 02-watch-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Read BEFORE WATCH misses concurrent write ===
A saw=1, EXEC returned=[-1], final quota=-1 (NEGATIVE!)

=== 2. Leaked WATCH (missing UNWATCH) poisons unrelated transaction ===
Handler 1 aborted early (bal=5 &lt; 50) WITHOUT calling UNWATCH
Handler 2 EXEC on profile:sv9 returned: null (NULL because of leaked WATCH!)
profile:sv9 is still: old

=== 3. What counts as modified? ===
Read-only GET from peer -&gt; EXEC: COMMITTED
Same-value overwrite -&gt; EXEC: ABORTED (null)
Natural TTL expiration (active expire, Redis 6.0.9+) -&gt; EXEC: ABORTED (null)
Explicit DEL -&gt; EXEC: ABORTED (null)</div>
<div class="callout ok"><p><strong>Quy tắc hết hạn TTL (từ Redis 6.0.9+):</strong> Khớp với <a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Bài 7.2</a>, khoá tự hết hạn <em>sau</em> khi <code>WATCH</code> sẽ huỷ <code>EXEC</code> (trả <code>null</code>); chỉ khoá đã hết hạn <em>trước</em> khi <code>WATCH</code> mới không bị tính là đã đổi và vẫn cho <code>EXEC</code> chạy bình thường.</p></div>
<p><strong>Khung khởi đầu (<code>02-watch-fixed.mjs</code> — điền TODO 1–2):</strong></p>
<pre><code class="language-javascript">// Task 2 Starter: 02-watch-fixed.mjs
// Hoàn thành TODO 1–2: vòng lặp WATCH chuyển điểm chuẩn + benchmark WATCH vs Lua trên khoá nóng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết transferQuota(client, fromKey, toKey, amount, maxRetries = 10)
// Quy tắc bắt buộc:
// 1. Mỗi lần thử (attempt 0..maxRetries-1):
//    - Gọi client.watch(fromKey, toKey) TRƯỚC khi đọc.
//    - Đọc số dư hiện tại bằng client.mget(fromKey, toKey).
//    - Nếu Number(fromBal ?? 0) &lt; amount:
//      + GỌI await client.unwatch() để không làm rò rỉ phép canh trên kết nối!
//      + Trả về { ok: false, reason: 'INSUFFICIENT', attempts: attempt + 1 }.
//    - Gửi client.multi().decrby(fromKey, amount).incrby(toKey, amount).exec().
//    - Nếu kết quả !== null: kiểm từng phần tử [err], trả { ok: true, attempts: attempt + 1 }.
//    - Nếu kết quả === null (xung đột WATCH): ngủ lùi dần có nhiễu (vd Math.floor(Math.random() * (attempt + 1) * 4) + 1 ms) rồi lặp.
// 2. Hết maxRetries mà vẫn xung đột -&gt; trả { ok: false, reason: 'MAX_RETRIES', attempts: maxRetries }.
export async function transferQuota(client, fromKey, toKey, amount, maxRetries = 10) {
  throw new Error('TODO 1: implement transferQuota with WATCH + UNWATCH + jittered retry');
}

// TODO 2: Viết benchmarkHotKey(port, clientsCount, opsPerClient)
// So sánh WATCH retry loop với Lua script khi clientsCount khách cùng trừ 1 khoá nóng:
// - Chuẩn bị khoá 'labflow:hot:watch' = totalOps, chạy clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng WATCH (maxRetries = 15). Đếm: succeeded, execAttempts, gaveUp, wallMs.
//   (execAttempts = tổng số lần gọi .exec() — tăng 1 ở mỗi lần gửi MULTI...EXEC, tính cả thành công lẫn trả null.)
// - Chuẩn bị khoá 'labflow:hot:lua' = totalOps, chạy cùng clientsCount kết nối song song, mỗi kết nối
//   giảm opsPerClient lần bằng Lua EVAL (đọc -&gt; kiểm &gt;= 1 -&gt; DECR). Đếm: succeeded, scriptCalls, wallMs.
// - Đóng sạch toàn bộ kết nối trong finally và trả về { watch: {...}, lua: {...} }.
export async function benchmarkHotKey(port, clientsCount = 20, opsPerClient = 25) {
  throw new Error('TODO 2: implement benchmarkHotKey comparing WATCH vs Lua');
}

async function main() {
  const admin = new Redis({ host: '127.0.0.1', port: PORT });
  const workers = Array.from({ length: 4 }, () =&gt; new Redis({ host: '127.0.0.1', port: PORT }));
  try {
    await admin.flushdb();

    console.log('=== 1. Safe UNWATCH prevents connection-pool leak ===');
    await admin.set('labflow:wallet:sv1', '5');
    await admin.set('labflow:wallet:sv2', '100');
    await admin.set('labflow:profile:sv9', 'old');
    const low = await transferQuota(workers[0], 'labflow:wallet:sv1', 'labflow:wallet:sv2', 50);
    await admin.incr('labflow:wallet:sv1'); // đổi wallet:sv1 sau khi workers[0] đã UNWATCH
    const unrelated = await workers[0].multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Insufficient transfer:', JSON.stringify(low));
    console.log('Unrelated tx on same conn:', unrelated !== null ? 'COMMITTED' : 'LEAKED_ABORT',
      '| profile:sv9=', await admin.get('labflow:profile:sv9'));

    console.log('&#92;n=== 2. Concurrent multi-key transfer preserves total invariant ===');
    await admin.set('labflow:wallet:A', '100');
    await admin.set('labflow:wallet:B', '100');
    // 4 worker thực hiện 20 giao dịch luân phiên A-&gt;B và B-&gt;A
    const results = await Promise.all(
      workers.map(async (w, idx) =&gt; {
        const out = [];
        for (let i = 0; i &lt; 5; i++) {
          const from = (idx + i) % 2 === 0 ? 'labflow:wallet:A' : 'labflow:wallet:B';
          const to = from === 'labflow:wallet:A' ? 'labflow:wallet:B' : 'labflow:wallet:A';
          out.push(await transferQuota(w, from, to, 7, 25));
        }
        return out;
      })
    );
    const flat = results.flat();
    const okCount = flat.filter((r) =&gt; r.ok).length;
    const totalRetries = flat.reduce((s, r) =&gt; s + (r.attempts - 1), 0);
    const balA = Number(await admin.get('labflow:wallet:A'));
    const balB = Number(await admin.get('labflow:wallet:B'));
    console.log('Transfers ok=%d/%d | retries=%d | A=%d, B=%d, total=%d (expected 200)',
      okCount, flat.length, totalRetries, balA, balB, balA + balB);

    console.log('&#92;n=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===');
    const bench = await benchmarkHotKey(PORT, 20, 25);
    const amp = (bench.watch.execAttempts / Math.max(1, bench.watch.succeeded)).toFixed(2);
    console.log(&#96;WATCH: ok=&#36;{bench.watch.succeeded}/500 | execAttempts=&#36;{bench.watch.execAttempts} (&#36;{amp}x) | gaveUp=&#36;{bench.watch.gaveUp} | wall=&#36;{bench.watch.wallMs}ms&#96;);
    console.log(&#96;LUA:   ok=&#36;{bench.lua.succeeded}/500 | scriptCalls=&#36;{bench.lua.scriptCalls} (1.00x) | wall=&#36;{bench.lua.wallMs}ms&#96;);
  } finally {
    await Promise.all([admin.quit(), ...workers.map((w) =&gt; w.quit())]);
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Output mong đợi của <code>node 02-watch-fixed.mjs</code> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — số lần thử lại, hệ số khuếch đại và thời gian mili giây trên máy bạn sẽ khác):</strong></p>
<div class="out">=== 1. Safe UNWATCH prevents connection-pool leak ===
Insufficient transfer: {"ok":false,"reason":"INSUFFICIENT","attempts":1}
Unrelated tx on same conn: COMMITTED | profile:sv9= updated

=== 2. Concurrent multi-key transfer preserves total invariant ===
Transfers ok=20/20 | retries=6 | A=100, B=100, total=200 (expected 200)

=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===
WATCH: ok=500/500 | execAttempts=825 (1.65x) | gaveUp=0 | wall=126ms
LUA:   ok=500/500 | scriptCalls=500 (1.00x) | wall=8ms</div>
<p><strong>Đạt khi:</strong> Mục 1 in <code>Unrelated tx on same conn: COMMITTED | profile:sv9= updated</code>; Mục 2 hoàn tất <code>20/20</code> giao dịch với <code>total=200 (expected 200)</code>; và Mục 3 cho thấy Lua hoàn thành <code>500/500</code> với <code>scriptCalls=500 (1.00x)</code> và <code>WATCH</code> ghi nhận <code>execAttempts &gt;= 500</code> (đối chiếu <code>wallMs</code> để quan sát; thời gian và số lần thử lại cụ thể tuỳ máy).</p>

<h4>Nhiệm vụ 3 — Lua trong Redis: trị đủ 5 bẫy chuyển kiểu, vượt qua SCRIPT FLUSH và giải cứu bằng SCRIPT KILL</h4>
<p><strong>Vì sao làm bước này:</strong> Đưa chuỗi đọc-rẽ nhánh-ghi vào Lua cho bạn một vùng tới hạn (critical section) nguyên tử trọn vẹn trong một vòng đi-về duy nhất và không bao giờ phải thử lại (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Bài 7.3</a>). Nhưng script Lua hay cắn người ở năm luật chuyển đổi kiểu Lua&harr;Redis, dễ nổ <code>NOSCRIPT</code> sau khi khởi động lại hoặc <code>SCRIPT FLUSH</code>, và có thể làm treo cứng cả máy chủ đơn luồng (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>) nếu dính vòng lặp lâu.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>03-lua-buggy.mjs</code> để thấy cả năm bẫy chuyển kiểu (<code>4.8 &rarr; 4</code>, <code>false &rarr; null</code>, <code>{1,2,nil,4} &rarr; [1,2]</code>, khoá vắng mặt gây lỗi <code>attempt to compare nil with number</code>, và so chuỗi <code>"10" &lt; "9"</code> trả <code>1</code>) cộng lỗi <code>NOSCRIPT</code> sau khi chạy <code>SCRIPT FLUSH</code>.</li>
  <li>Lưu <code>03-lua-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>: cài lớp bọc <code>evalCached</code> tự nạp SHA và lùi về <code>EVAL</code> khi gặp <code>NOSCRIPT</code>; viết ba script thực chiến gồm giảm giỏ mượn có kẹp (chữa tận gốc lỗi giỏ âm ở <a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Bài 5.5</a>), gáo token (token bucket) nhận <code>now</code> qua <code>ARGV[3]</code> để kiểm thử được và trả <code>tostring(tokens)</code>, cùng xử lý lỗi dự kiến bằng <code>redis.pcall</code>; cuối cùng viết <code>rescueStuckScript</code> hạ ngưỡng <code>busy-reply-threshold</code> xuống 200 ms để tự tay gặp <code>BUSY</code> rồi giải cứu bằng <code>SCRIPT KILL</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 3 Incident: 03-lua-buggy.mjs
// Tái hiện 5 bẫy chuyển đổi kiểu Lua&lt;-&gt;Redis, so sánh chuỗi và lỗi NOSCRIPT sau SCRIPT FLUSH (Bài 7.3)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Five Lua&lt;-&gt;Redis type-conversion traps ===');
    // Bẫy 1: số thực bị cắt cụt thành số nguyên
    const trunc = await redis.eval('return 4.8', 0);
    console.log('Trap 1 (float 4.8 truncated):', trunc);

    // Bẫy 2: false thành null — giống hệt không trả về gì
    const boolFalse = await redis.eval('return false', 0);
    const missingKey = await redis.eval("return redis.call('GET', KEYS[1])", 1, 'labflow:nosuch');
    console.log('Trap 2 (false vs missing key):', { boolFalse, missingKey });

    // Bẫy 3: bảng dừng ở nil đầu tiên
    const cutArray = await redis.eval('return {1, 2, nil, 4}', 0);
    console.log('Trap 3 (table stops at nil):', JSON.stringify(cutArray));

    // Bẫy 4: khoá vắng mặt trả false -&gt; tonumber(false) là nil -&gt; nổ khi so sánh
    try {
      await redis.eval(
        "local cur = tonumber(redis.call('GET', KEYS[1])); if cur &lt; 1 then return 0 end; return cur",
        1,
        'labflow:absent:stock'
      );
    } catch (err) {
      console.log('Trap 4 (missing key without or 0):', err.message.split('&#92;n')[0]);
    }

    // Bẫy 5: ARGV là chuỗi -&gt; "10" &lt; "9" đúng theo thứ tự từ điển!
    const strCmp = await redis.eval('if ARGV[1] &lt; ARGV[2] then return 1 else return 0 end', 0, '10', '9');
    console.log('Trap 5 (string compare "10" &lt; "9"):', strCmp, '(WRONG! Forgot tonumber())');

    console.log('&#92;n=== 2. EVALSHA without NOSCRIPT fallback after SCRIPT FLUSH ===');
    const sha = await redis.script('LOAD', "return redis.call('GET', KEYS[1])");
    await redis.set('labflow:hello', 'world');
    console.log('Before SCRIPT FLUSH -&gt; EVALSHA:', await redis.evalsha(sha, 1, 'labflow:hello'));
    await redis.script('FLUSH');
    try {
      await redis.evalsha(sha, 1, 'labflow:hello');
    } catch (err) {
      console.log('After SCRIPT FLUSH -&gt; EVALSHA threw:', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>node 03-lua-buggy.mjs</code> (mã SHA script có thể khác nếu bạn thay đổi khoảng trắng):</strong></p>
<div class="out">=== 1. Five Lua&lt;-&gt;Redis type-conversion traps ===
Trap 1 (float 4.8 truncated): 4
Trap 2 (false vs missing key): { boolFalse: null, missingKey: null }
Trap 3 (table stops at nil): [1,2]
Trap 4 (missing key without or 0): ERR user_script:1: attempt to compare nil with number script: f68b185c3d5834850ebd31a0dfc9124aa60271d6, on @user_script:1.
Trap 5 (string compare "10" &lt; "9"): 1 (WRONG! Forgot tonumber())

=== 2. EVALSHA without NOSCRIPT fallback after SCRIPT FLUSH ===
Before SCRIPT FLUSH -&gt; EVALSHA: world
After SCRIPT FLUSH -&gt; EVALSHA threw: NOSCRIPT No matching script. Please use EVAL.</div>
<p><strong>Khung khởi đầu (<code>03-lua-fixed.mjs</code> — điền TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 3 Starter: 03-lua-fixed.mjs
// Hoàn thành TODO 1–4: luật chuyển kiểu sạch, EVALSHA+NOSCRIPT fallback, 3 script chuẩn và giải cứu SCRIPT KILL
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết evalCached(redis, cacheMap, name, script, keys, args)
// - Nếu cacheMap chưa có SHA cho &#96;name&#96;, gọi redis.script('LOAD', script) và lưu vào cacheMap.
// - Gọi redis.evalsha(sha, keys.length, ...keys, ...args).
// - Nếu gặp lỗi có chữ 'NOSCRIPT' trong err.message:
//   gọi lại redis.eval(script, keys.length, ...keys, ...args) (lùi về EVAL sẽ nạp lại vào máy chủ),
//   và trả về { value, recoveredFromNoScript: true }.
// - Ngược lại trả về { value, recoveredFromNoScript: false }.
export async function evalCached(redis, cacheMap, name, script, keys, args) {
  throw new Error('TODO 1: implement evalCached with NOSCRIPT fallback');
}

// TODO 2: Viết 2 script Lua chuẩn (KHÔNG ghép tên khoá bên trong script; mọi khoá qua KEYS):
// A. CLAMPED_CART_DEC_LUA:
//    KEYS[1] = khoá hash giỏ mượn, ARGV[1] = mã thiết bị (field), ARGV[2] = delta (âm hoặc dương).
//    Chạy HINCRBY KEYS[1] ARGV[1] tonumber(ARGV[2]).
//    Nếu kết quả &lt;= 0 -&gt; HDEL KEYS[1] ARGV[1] và trả 0. Ngược lại trả kết quả mới.
export const CLAMPED_CART_DEC_LUA = &#96;-- TODO 2A&#96;;

// B. TOKEN_BUCKET_LUA:
//    KEYS[1] = khoá hash gáo token
//    ARGV[1] = capacity, ARGV[2] = refillPerSec (có thể là số thực, vd 0.5),
//    ARGV[3] = nowMs (truyền từ ngoài để kiểm thử được!), ARGV[4] = cost (vd 1)
//    - Đọc tokens, ts từ HMGET KEYS[1] 'tokens' 'ts'.
//    - Nếu chưa tồn tại -&gt; tokens = capacity, ts = nowMs.
//    - Tính tokens = math.min(capacity, tokens + math.max(0, (nowMs - ts) / 1000) * refillPerSec).
//    - Nếu tokens &gt;= cost: trừ cost, HSET tokens &amp; ts, PEXPIRE 60000, trả { 1, tostring(tokens) }.
//    - Ngược lại: giữ nguyên tokens (đã nạp), HSET tokens &amp; ts, PEXPIRE 60000, trả { 0, tostring(tokens) }.
export const TOKEN_BUCKET_LUA = &#96;-- TODO 2B&#96;;

// TODO 3: Viết script SAFE_PCALL_INCR_LUA dùng redis.pcall('INCR', KEYS[1]).
// Nếu ok.err tồn tại -&gt; trả về 'handled: ' .. ok.err. Ngược lại trả về ok.
export const SAFE_PCALL_INCR_LUA = &#96;-- TODO 3&#96;;

// TODO 4: Viết rescueStuckScript(port)
// - Mở 2 kết nối: victim và rescuer.
// - Lưu busy-reply-threshold cũ, đặt CONFIG SET busy-reply-threshold 200.
// - Trên victim, khởi chạy EVAL "while true do end" 0 (KHÔNG await ngay; nhớ gắn .catch để bắt lỗi killed).
// - Đợi 300ms để vượt ngưỡng 200ms.
// - Trên rescuer, thử gọi GET labflow:any -&gt; bắt lỗi BUSY (ghi busyErr).
// - Trên rescuer, gọi SCRIPT KILL -&gt; ghi killReply ('OK').
// - Đợi victim settled (ghi victimErr), kiểm tra rescuer.ping() === 'PONG'.
// - Khôi phục busy-reply-threshold về giá trị cũ và đóng 2 kết nối trong finally.
// - Trả về { busyErr, killReply, victimErr, pingAfter }.
export async function rescueStuckScript(port) {
  throw new Error('TODO 4: implement rescueStuckScript');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Clean Lua type conversions + protocol replies ===');
    const floatStr = await redis.eval('return tostring(4.8)', 0);
    const boolInt = await redis.eval('if tonumber(ARGV[1]) &lt; tonumber(ARGV[2]) then return 1 else return 0 end', 0, '10', '9');
    const packed = await redis.eval('local t = {}; table.insert(t, 1); table.insert(t, 2); table.insert(t, 4); return t', 0);
    const absentSafe = await redis.eval("return tonumber(redis.call('GET', KEYS[1]) or 0)", 1, 'labflow:absent:stock');
    const customOk = await redis.eval("return { ok = 'RESERVED' }", 0);
    let customErr = '';
    try {
      await redis.eval("return { err = 'ERR_OUT_OF_STOCK' }", 0);
    } catch (e) {
      customErr = e.message;
    }
    console.log('floatStr=%s | cmp("10"&lt;"9")=%d | packed=%s | absent=%d | ok=%s | err=%s',
      floatStr, boolInt, JSON.stringify(packed), absentSafe, customOk, customErr);

    console.log('&#92;n=== 2. EVALSHA with automatic NOSCRIPT fallback ===');
    const shaCache = new Map();
    const getScript = "return redis.call('GET', KEYS[1])";
    await redis.set('labflow:hello', 'world');
    const first = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    await redis.script('FLUSH');
    const afterFlush = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    console.log('Before flush:', JSON.stringify(first));
    console.log('After SCRIPT FLUSH:', JSON.stringify(afterFlush));

    console.log('&#92;n=== 3. Three production Lua scripts ===');
    // 3A. Clamped cart decrement
    await redis.hset('labflow:cart:sv1', 'esp32', '2');
    const c1 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-1');
    const c2 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-5');
    const fieldExists = await redis.hexists('labflow:cart:sv1', 'esp32');
    console.log('Clamped cart -&gt; after -1: %d | after -5: %d | fieldExists: %d', c1, c2, fieldExists);

    // 3B. Deterministic token bucket returning float as string
    const tb1 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '1000', '1');
    const tb2 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '1');
    const tb3 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '4');
    console.log('Token bucket -&gt; t=1000 cost 1: %s | t=2000(+0.5) cost 1: %s | t=2000 cost 4: %s',
      JSON.stringify(tb1), JSON.stringify(tb2), JSON.stringify(tb3));

    // 3C. redis.pcall catches expected error cleanly
    await redis.set('labflow:badint', 'not-a-number');
    const pcallRes = await redis.eval(SAFE_PCALL_INCR_LUA, 1, 'labflow:badint');
    console.log('pcall result:', pcallRes);

    console.log('&#92;n=== 4. Rescue runaway read-only script with SCRIPT KILL ===');
    const rescued = await rescueStuckScript(PORT);
    console.log('BUSY error:', rescued.busyErr);
    console.log('SCRIPT KILL:', rescued.killReply, '| victimErr:', rescued.victimErr, '| PING after:', rescued.pingAfter);
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Output mong đợi của <code>node 03-lua-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Clean Lua type conversions + protocol replies ===
floatStr=4.8 | cmp("10"&lt;"9")=0 | packed=[1,2,4] | absent=0 | ok=RESERVED | err=ERR_OUT_OF_STOCK

=== 2. EVALSHA with automatic NOSCRIPT fallback ===
Before flush: {"value":"world","recoveredFromNoScript":false}
After SCRIPT FLUSH: {"value":"world","recoveredFromNoScript":true}

=== 3. Three production Lua scripts ===
Clamped cart -&gt; after -1: 1 | after -5: 0 | fieldExists: 0
Token bucket -&gt; t=1000 cost 1: [1,"4"] | t=2000(+0.5) cost 1: [1,"3.5"] | t=2000 cost 4: [0,"3.5"]
pcall result: handled: ERR value is not an integer or out of range

=== 4. Rescue runaway read-only script with SCRIPT KILL ===
BUSY error: BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
SCRIPT KILL: OK | victimErr: ERR Script killed by user with SCRIPT KILL... script: 694a5fe1ddb97a4c6a1bf299d9537c7d3d0f84e7, on @user_script:1. | PING after: PONG</div>
<p><strong>Đạt khi:</strong> Mục 1 in <code>floatStr=4.8 | cmp("10"&lt;"9")=0 | packed=[1,2,4] | absent=0 | ok=RESERVED | err=ERR_OUT_OF_STOCK</code>; Mục 2 tự phục hồi sau <code>SCRIPT FLUSH</code> (<code>"recoveredFromNoScript":true</code>); Mục 3 xoá trường giỏ mượn khi kẹp về 0 (<code>fieldExists: 0</code>), giữ nguyên phần thập phân của gáo token (<code>[1,"3.5"]</code> rồi <code>[0,"3.5"]</code>), bắt lỗi bằng <code>pcall</code>; và Mục 4 nhận <code>BUSY</code>, dừng script với <code>SCRIPT KILL: OK</code> rồi xác nhận <code>PING after: PONG</code>.</p>

<h4>Nhiệm vụ 4 — Redis Functions: đóng gói thư viện labflow_inv, hợp đồng FCALL_RO và di trú DUMP/RESTORE</h4>
<p><strong>Vì sao làm bước này:</strong> Script <code>EVAL</code> chỉ sống trong RAM và biến mất sau mỗi lần khởi động lại hay chuyển đổi dự phòng. Khi nhiều dịch vụ của LabFlow cùng phụ thuộc vào cùng một quy tắc giữ thiết bị, <strong>Redis Functions</strong> (từ Redis 7.0) đóng gói logic thành thư viện có tên, lưu trong tệp RDB và nhân bản sang bản sao (<a href="/courses/redis/learn?lessonSlug=rd-7-4-functions">Bài 7.4</a>; <a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Bài 9.3 RDB</a> — chương sau, chỉ để biết, chưa cần học). Bạn đồng thời tập thói quen kiểm tra sàn phiên bản và hỏng thật to (fail loud) thay vì âm thầm rơi về nhánh không nguyên tử.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>04-functions-buggy.mjs</code> để nhìn rõ bốn lỗi hay vấp khi chuyển từ <code>EVAL</code> sang Functions: thiếu dòng shebang <code>#!lua name=...</code>, dùng biến toàn cục <code>KEYS</code> thay vì tham số thường, nạp trùng tên thư viện mà quên cờ <code>REPLACE</code>, và gọi <code>FCALL_RO</code> lên hàm thiếu cờ <code>no-writes</code>.</li>
  <li>Lưu <code>04-functions-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>: viết thư viện <code>labflow_inv</code> (hàm ghi <code>reserve_kit</code> + hàm đọc <code>peek_kit</code> có <code>flags = { 'no-writes' }</code>), viết hàm <code>assertFunctionsSupported</code> kiểm <code>INFO server</code> và <code>COMMAND INFO fcall</code>, cài <code>backupAndRestoreFunctions</code> dùng <code>callBuffer</code> để sao lưu/khôi phục nguyên vẹn byte nhị phân, và cài hàm quyết định <code>chooseProgrammability</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 4 Incident: 04-functions-buggy.mjs
// Tái hiện 4 lỗi khi chuyển từ EVAL sang Redis Functions (Bài 7.4)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    // 1. Quên dòng shebang #!lua name=... ở dòng đầu
    console.log('=== 1. Missing shebang line ===');
    try {
      await redis.call('FUNCTION', 'LOAD', "redis.register_function('bad', function(keys, args) return 1 end)");
    } catch (err) {
      console.log('Missing shebang -&gt;', err.message);
    }

    // 2. Dùng biến toàn cục KEYS/ARGV kiểu EVAL bên trong Function (phải dùng tham số keys, args)
    console.log('&#92;n=== 2. Using EVAL globals KEYS/ARGV inside a Function ===');
    const badGlobalsLib = &#96;#!lua name=bad_globals
redis.register_function('read_bad', function()
  return redis.call('GET', KEYS[1])
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    await redis.set('labflow:stock:esp32', '10');
    try {
      await redis.call('FCALL', 'read_bad', 1, 'labflow:stock:esp32');
    } catch (err) {
      console.log('Calling bad_globals.read_bad -&gt;', err.message.split('&#92;n')[0]);
    }

    // 3. Nạp lại cùng tên thư viện mà quên cờ REPLACE
    console.log('&#92;n=== 3. FUNCTION LOAD without REPLACE on existing library ===');
    try {
      await redis.call('FUNCTION', 'LOAD', badGlobalsLib);
    } catch (err) {
      console.log('Duplicate LOAD without REPLACE -&gt;', err.message);
    }

    // 4. Gọi FCALL_RO trên hàm không khai báo cờ no-writes
    console.log('&#92;n=== 4. FCALL_RO on a function without no-writes flag ===');
    const writeLib = &#96;#!lua name=bad_ro
redis.register_function('reserve_only', function(keys, args)
  return redis.call('DECRBY', keys[1], tonumber(args[1]))
end)&#96;;
    await redis.call('FUNCTION', 'LOAD', writeLib);
    try {
      await redis.call('FCALL_RO', 'reserve_only', 1, 'labflow:stock:esp32', '2');
    } catch (err) {
      console.log('FCALL_RO on write function -&gt;', err.message);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>node 04-functions-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Missing shebang line ===
Missing shebang -&gt; ERR Missing library metadata

=== 2. Using EVAL globals KEYS/ARGV inside a Function ===
Calling bad_globals.read_bad -&gt; ERR user_function:3: Script attempted to access nonexistent global variable 'KEYS' script: read_bad, on @user_function:3.

=== 3. FUNCTION LOAD without REPLACE on existing library ===
Duplicate LOAD without REPLACE -&gt; ERR Library 'bad_globals' already exists

=== 4. FCALL_RO on a function without no-writes flag ===
FCALL_RO on write function -&gt; ERR Can not execute a script with write flag using *_ro command.</div>
<p><strong>Khung khởi đầu (<code>04-functions-fixed.mjs</code> — điền TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 4 Starter: 04-functions-fixed.mjs
// Hoàn thành TODO 1–4: kiểm sàn Redis 7.0+, nạp thư viện labflow_inv, FCALL/FCALL_RO, DUMP/RESTORE
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết mã thư viện Lua LABFLOW_INV_LIB với shebang &#96;#!lua name=labflow_inv&#96;
// Đăng ký 2 hàm (nhận tham số thường &#96;(keys, args)&#96;):
// 1. &#96;reserve_kit&#96;:
//    keys[1] = khoá tồn kho (string số nguyên), keys[2] = khoá hash các đơn đã giữ
//    args[1] = số lượng cần giữ, args[2] = mã đơn (vd 'order:88')
//    - Đọc stock = tonumber(redis.call('GET', keys[1]) or 0), qty = tonumber(args[1])
//    - Nếu stock &lt; qty -&gt; trả về { err = 'ERR_INSUFFICIENT_STOCK' }
//    - Ngược lại: DECRBY keys[1] qty, HSET keys[2] args[2] qty, trả về stock - qty.
// 2. &#96;peek_kit&#96; (dùng dạng bảng với &#96;function_name&#96;, &#96;callback&#96;, &#96;description&#96;, &#96;flags = { 'no-writes' }&#96;):
//    keys[1] = khoá tồn kho -&gt; trả về redis.call('GET', keys[1]) or '0'.
export const LABFLOW_INV_LIB = &#96;-- TODO 1&#96;;

// TODO 2: Viết assertFunctionsSupported(redis)
// - Đọc &#96;INFO server&#96;, trích &#96;redis_version&#96; (vd "8.2.2" hoặc "7.4.0").
// - Kiểm major &gt;= 7; nếu &lt; 7 thì ném Error rõ ràng (fail loud, KHÔNG lùi sang mã không nguyên tử).
// - Gọi &#96;COMMAND INFO fcall&#96;; nếu không có phần tử hợp lệ -&gt; ném Error "FCALL command unavailable".
// - Trả về { redisVersion, fcallSupported: true }.
export async function assertFunctionsSupported(redis) {
  throw new Error('TODO 2: implement assertFunctionsSupported');
}

// TODO 3: Viết backupAndRestoreFunctions(redis)
// - Gọi &#96;redis.callBuffer('FUNCTION', 'DUMP')&#96; để lấy Buffer nhị phân nguyên vẹn.
// - Xoá sạch toàn bộ thư viện hiện có bằng &#96;redis.call('FUNCTION', 'FLUSH')&#96;.
// - Khôi phục lại từ Buffer bằng &#96;redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE')&#96;.
// - Trả về { dumpBytes: dumpBuf.length, restoreReply }.
export async function backupAndRestoreFunctions(redis) {
  throw new Error('TODO 3: implement backupAndRestoreFunctions');
}

// TODO 4: Viết chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {})
// - Nếu !supportsFunctions -&gt; trả 'EVAL' (hoặc cảnh báo môi trường khoá Functions).
// - Nếu sharedAcrossServices -&gt; trả 'REDIS_FUNCTIONS' (nhiều dịch vụ phụ thuộc, cần tên/phiên bản/tồn tại trong RDB).
// - Ngược lại -&gt; trả 'EVAL' (script riêng 1 dịch vụ, thư viện khách tự lo SHA/NOSCRIPT).
export function chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {}) {
  throw new Error('TODO 4: implement chooseProgrammability');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    console.log('=== 1. Version &amp; COMMAND INFO gate (fail loud) ===');
    const envCheck = await assertFunctionsSupported(redis);
    console.log('Redis supports Functions:', envCheck.fcallSupported, '| major &gt;= 7:', Number(envCheck.redisVersion.split('.')[0]) &gt;= 7);

    console.log('&#92;n=== 2. Load library labflow_inv &amp; inspect metadata ===');
    const libName = await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const list = await redis.call('FUNCTION', 'LIST', 'LIBRARYNAME', 'labflow_inv');
    const stats = await redis.call('FUNCTION', 'STATS');
    const engineIdx = stats.indexOf('engines');
    const luaStats = stats[engineIdx + 1][1];
    console.log('Loaded library:', libName, '| list count:', list.length, '| stats:', JSON.stringify(luaStats));

    console.log('&#92;n=== 3. FCALL write vs FCALL_RO read-only contract ===');
    await redis.set('labflow:stock:esp32', '10');
    const rem1 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '3', 'order:88');
    const peek1 = await redis.call('FCALL_RO', 'peek_kit', 1, 'labflow:stock:esp32');
    const reserved = await redis.hgetall('labflow:reserved:esp32');
    let roWriteErr = '';
    try {
      await redis.call('FCALL_RO', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '1', 'order:89');
    } catch (e) {
      roWriteErr = e.message;
    }
    let overbookErr = '';
    try {
      await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '20', 'order:90');
    } catch (e) {
      overbookErr = e.message;
    }
    console.log('After reserve 3 -&gt; remaining=%d | FCALL_RO peek=%s | reserved=%s', rem1, peek1, JSON.stringify(reserved));
    console.log('FCALL_RO on write fn:', roWriteErr);
    console.log('Overbook error:', overbookErr);

    console.log('&#92;n=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===');
    await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const mig = await backupAndRestoreFunctions(redis);
    const rem2 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '2', 'order:91');
    console.log(&#96;DUMP bytes &gt; 0: &#36;{mig.dumpBytes &gt; 0} | RESTORE: &#36;{mig.restoreReply} | FCALL after restore -&gt; remaining=&#36;{rem2}&#96;);

    console.log('&#92;n=== 5. EVAL vs Functions decision matrix ===');
    console.log('Single service, 5-line unlock:', chooseProgrammability({ sharedAcrossServices: false, supportsFunctions: true }));
    console.log('3 services sharing inventory:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: true }));
    console.log('Managed Redis without Functions:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: false }));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Output mong đợi của <code>node 04-functions-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Version &amp; COMMAND INFO gate (fail loud) ===
Redis supports Functions: true | major &gt;= 7: true

=== 2. Load library labflow_inv &amp; inspect metadata ===
Loaded library: labflow_inv | list count: 1 | stats: ["libraries_count",1,"functions_count",2]

=== 3. FCALL write vs FCALL_RO read-only contract ===
After reserve 3 -&gt; remaining=7 | FCALL_RO peek=7 | reserved={"order:88":"3"}
FCALL_RO on write fn: ERR Can not execute a script with write flag using *_ro command.
Overbook error: ERR_INSUFFICIENT_STOCK

=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===
DUMP bytes &gt; 0: true | RESTORE: OK | FCALL after restore -&gt; remaining=5

=== 5. EVAL vs Functions decision matrix ===
Single service, 5-line unlock: EVAL
3 services sharing inventory: REDIS_FUNCTIONS
Managed Redis without Functions: EVAL</div>
<p><strong>Đạt khi:</strong> Phép kiểm môi trường trả <code>fcallSupported: true | major &gt;= 7: true</code>; <code>FUNCTION STATS</code> báo <code>["libraries_count",1,"functions_count",2]</code>; <code>FCALL reserve_kit</code> trừ còn <code>7</code> và ghi <code>order:88</code>, <code>FCALL_RO peek_kit</code> đọc ra <code>7</code>; <code>FCALL_RO reserve_kit</code> bị từ chối rõ ràng và đặt vượt tồn kho báo <code>ERR_INSUFFICIENT_STOCK</code>; chuỗi <code>DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE</code> trả <code>RESTORE: OK</code> và gọi lại <code>FCALL</code> ra <code>remaining=5</code>; bảng quyết định in đúng <code>EVAL</code>, <code>REDIS_FUNCTIONS</code>, <code>EVAL</code>.</p>

<h4>Nhiệm vụ 5 — Khoá phân tán, watchdog tự dừng, mã hàng rào (fencing token) và lặp-lại-vô-hại</h4>
<p><strong>Vì sao làm bước này:</strong> Khoá phân tán trên Redis là một <em>hợp đồng thuê có hạn (timed lease)</em>, không phải sự loại trừ lẫn nhau tuyệt đối (<a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Bài 7.5</a>; xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>). Ngay cả khi bạn đã thay <code>DEL</code> trơn bằng script Lua kiểm token, một nhịp dọn rác dừng-cả-thế-giới (stop-the-world GC pause) hay container bị bóp CPU vẫn khiến worker A tỉnh dậy tưởng mình còn giữ khoá và ghi đè lên công việc mới hơn của worker B. Tính đúng đắn thật sự phải đến từ <strong>mã hàng rào (fencing token)</strong> được kho dữ liệu đích kiểm tra, hoặc <strong>tính lặp-lại-vô-hại (idempotency)</strong> — dùng khoá riêng cho từng sự kiện <code>SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">Bài 3.1 SET NX EX</a> và <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2 TTL</a>) hoặc ràng buộc CSDL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>). Tránh gom mọi <code>eventId</code> vào một Set chung rồi gọi <code>EXPIRE 3600</code>: khi có tải đều, mỗi lần gọi lại làm mới TTL khiến Set không bao giờ hết hạn, phình mãi và kéo trượt cửa sổ chống trùng.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>05-lock-fencing-buggy.mjs</code> để chứng kiến cả hai thảm hoạ: Worker A chạy chậm gọi <code>DEL</code> trơn xoá mất khoá của Worker B (để Worker C chui vào cùng lúc), và ngay cả khi đã nhả bằng Lua, nhịp tạm dừng GC vẫn cho Worker A ghi đè <code>stale-overwrite-by-A</code> lên bản ghi đã duyệt của Worker B!</li>
  <li>Lưu <code>05-lock-fencing-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>: viết 3 script Lua (<code>ACQUIRE_FENCED_LUA</code> vừa <code>SET NX PX</code> vừa <code>INCR</code> mã hàng rào, <code>RELEASE_LOCK_LUA</code> kiểm token trước khi <code>DEL</code>, <code>EXTEND_LOCK_LUA</code> kiểm token trước khi <code>PEXPIRE</code>); cài <code>runWithWatchdog</code> (dùng đúng <code>lockKey = labflow:lock:&#36;{name}</code> và khoá <code>fenceKey = &#36;{lockKey}:fence</code> không TTL) gia hạn mỗi <code>TTL/3</code> và lập tức gọi <code>AbortController.abort('lock lost')</code> khi gia hạn trả <code>0</code>; cài <code>FencedStore</code> từ chối mọi mã hàng rào cũ; và cài <code>sendNotificationIdempotent</code> dùng khoá riêng <code>SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600</code> thay vì khoá phân tán.</li>
</ol>
<pre><code class="language-javascript">// Task 5 Incident: 05-lock-fencing-buggy.mjs
// Tái hiện 2 sự cố kinh điển của khoá phân tán (Bài 7.5):
// (1) DEL trơn xoá nhầm khoá người khác, (2) GC pause khiến khoá hết hạn và ghi đè dữ liệu mới
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Khoá một máy viết SAI: nhả bằng DEL trơn
const RELEASE_LUA_SAFE = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // 1. BUG: DEL trơn xoá nhầm khoá của Worker B -&gt; Worker C chui vào cùng B
    console.log('=== 1. Plain DEL steals Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const gotA = await redis.set(lockKey, 'worker-A', 'PX', 180, 'NX');
    console.log('t=0ms   Worker A acquire:', gotA);

    await sleep(230); // Worker A chạy chậm quá TTL 180ms -&gt; khoá tự hết hạn
    const gotB = await redis.set(lockKey, 'worker-B', 'PX', 500, 'NX');
    console.log('t=230ms Worker B acquire (after A expired):', gotB);

    // Worker A làm xong muộn và gọi DEL trơn trong finally!
    await redis.del(lockKey);
    console.log('t=240ms Worker A ran plain DEL -&gt; holder now:', await redis.get(lockKey));

    // Worker C giành khoá ngay trong lúc Worker B vẫn đang làm việc!
    const gotC = await redis.set(lockKey, 'worker-C', 'PX', 500, 'NX');
    console.log('t=250ms Worker C acquire while B still running:', gotC, '(BOTH B &amp; C IN CRITICAL SECTION!)');

    // 2. BUG: Kể cả khi dùng Lua nhả đúng, nhịp dừng GC &gt; TTL vẫn cho A ghi đè dữ liệu mới của B!
    console.log('&#92;n=== 2. Process pause (GC stall) breaks TTL lock even WITH safe Lua release ===');
    const dbRow = { bookingId: 'BK-77', payload: 'init' };
    const key2 = 'labflow:lock:booking:BK-77';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();

    await redis.set(key2, tokA, 'PX', 150, 'NX');
    console.log('t=0ms   Worker A acquired lock (TTL 150ms), then freezes in GC pause...');
    await sleep(210); // GC pause 210ms &gt; TTL 150ms

    const bOk = await redis.set(key2, tokB, 'PX', 500, 'NX');
    console.log('t=210ms Worker B acquired lock:', bOk);
    dbRow.payload = 'approved-by-B';
    console.log('t=220ms Worker B wrote to DB -&gt;', dbRow.payload);

    // Worker A tỉnh lại, tin rằng mình vẫn giữ khoá, ghi thẳng xuống DB không có fencing token!
    dbRow.payload = 'stale-overwrite-by-A';
    const aRel = await redis.eval(RELEASE_LUA_SAFE, 1, key2, tokA);
    console.log('t=240ms Worker A woke up, overwrote DB -&gt;', dbRow.payload, '| Lua release returned:', aRel);
    console.log('Final DB row CORRUPTED:', JSON.stringify(dbRow));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của <code>node 05-lock-fencing-buggy.mjs</code>:</strong></p>
<div class="out">=== 1. Plain DEL steals Worker B lock ===
t=0ms   Worker A acquire: OK
t=230ms Worker B acquire (after A expired): OK
t=240ms Worker A ran plain DEL -&gt; holder now: null
t=250ms Worker C acquire while B still running: OK (BOTH B &amp; C IN CRITICAL SECTION!)

=== 2. Process pause (GC stall) breaks TTL lock even WITH safe Lua release ===
t=0ms   Worker A acquired lock (TTL 150ms), then freezes in GC pause...
t=210ms Worker B acquired lock: OK
t=220ms Worker B wrote to DB -&gt; approved-by-B
t=240ms Worker A woke up, overwrote DB -&gt; stale-overwrite-by-A | Lua release returned: 0
Final DB row CORRUPTED: {"bookingId":"BK-77","payload":"stale-overwrite-by-A"}</div>
<p><strong>Khung khởi đầu (<code>05-lock-fencing-fixed.mjs</code> — điền TODO 1–4):</strong></p>
<pre><code class="language-javascript">// Task 5 Starter: 05-lock-fencing-fixed.mjs
// Hoàn thành TODO 1–4: khoá Lua an toàn, watchdog tự dừng khi mất khoá, fencing token, và lặp-lại-vô-hại
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// TODO 1: Viết 3 script Lua chuẩn cho khoá phân tán:
// A. ACQUIRE_FENCED_LUA:
//    KEYS[1] = lockKey, KEYS[2] = fenceKey (KHÔNG đặt TTL cho fenceKey!), ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu SET KEYS[1] ARGV[1] NX PX ARGV[2] thành công -&gt; tăng và trả INCR KEYS[2] (số fence &gt; 0).
//    Ngược lại -&gt; trả 0.
export const ACQUIRE_FENCED_LUA = &#96;-- TODO 1A&#96;;

// B. RELEASE_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả DEL KEYS[1]. Ngược lại -&gt; trả 0.
export const RELEASE_LOCK_LUA = &#96;-- TODO 1B&#96;;

// C. EXTEND_LOCK_LUA:
//    KEYS[1] = lockKey, ARGV[1] = token, ARGV[2] = ttlMs
//    Nếu GET KEYS[1] == ARGV[1] -&gt; trả PEXPIRE KEYS[1] ARGV[2]. Ngược lại -&gt; trả 0.
export const EXTEND_LOCK_LUA = &#96;-- TODO 1C&#96;;

// TODO 2: Viết hàm runWithWatchdog(redis, name, ttlMs, workFn)
// - Tên khoá BẮT BUỘC khớp harness bên dưới:
//   + lockKey = &#96;labflow:lock:&#36;{name}&#96;
//   + fenceKey = &#96;&#36;{lockKey}:fence&#96; (KHÔNG được đặt TTL cho fenceKey để bộ đếm tăng đơn điệu mãi!)
// - Giành khoá bằng ACQUIRE_FENCED_LUA (token = crypto.randomUUID()). Nếu fence === 0 -&gt; trả { acquired: false }.
// - Tạo AbortController; đặt setInterval mỗi Math.max(20, Math.floor(ttlMs / 3)) ms gọi EXTEND_LOCK_LUA.
//   + Nếu EXTEND trả 1 -&gt; tăng biến extensions.
//   + Nếu EXTEND trả 0 -&gt; ĐÃ MẤT KHOÁ! gọi controller.abort(new Error('lock lost')) và clearInterval ngay!
// - Gọi await workFn({ fence, token, signal: controller.signal }).
// - Trong finally: clearInterval và nhả khoá bằng RELEASE_LOCK_LUA (bỏ qua nếu trả 0).
// - Trả về { acquired: true, fence, extensions, value }.
export async function runWithWatchdog(redis, name, ttlMs, workFn) {
  throw new Error('TODO 2: implement runWithWatchdog');
}

// TODO 3: Viết lớp FencedStore mô phỏng bảng DB kiểm mã hàng rào (WHERE fence &lt; newFence)
// - write(id, value, fence): nếu bản ghi hiện tại có existing.fence &gt;= fence -&gt; KHÔNG ghi đè,
//   trả { accepted: false, reason: 'STALE_FENCE', currentFence: existing.fence }.
//   Ngược lại -&gt; lưu { value, fence } và trả { accepted: true, fence }.
// - read(id): trả bản ghi hiện tại hoặc null.
export class FencedStore {
  constructor() {
    this.rows = new Map();
  }
  write(id, value, fence) {
    throw new Error('TODO 3: implement FencedStore.write');
  }
  read(id) {
    return this.rows.get(id) ?? null;
  }
}

// TODO 4: Viết sendNotificationIdempotent(redis, eventId)
// Không cần khoá phân tán! Dùng khoá riêng cho từng sự kiện:
//   SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600
//   (redis.set(&#96;labflow:sent:&#36;{eventId}&#96;, '1', 'EX', 3600, 'NX'))
// Vì sao không dùng một Set chung + EXPIRE? Vì EXPIRE bị làm mới ở mỗi lần gọi — khi có tải đều,
// Set chung không bao giờ hết hạn, phình mãi và kéo trượt cửa sổ chống trùng!
// - Nếu SET trả 'OK' -&gt; lần đầu thấy -&gt; trả { sent: true, duplicate: false }.
// - Nếu SET trả null -&gt; đã gửi trong cửa sổ 3600s -&gt; trả { sent: false, duplicate: true }.
export async function sendNotificationIdempotent(redis, eventId) {
  throw new Error('TODO 4: implement sendNotificationIdempotent');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Safe Lua release prevents stealing Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const fenceKey = 'labflow:lock:export-report:fence';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();
    const tokC = crypto.randomUUID();
    const fA = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokA, '160');
    await sleep(210); // A expired
    const fB = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokB, '600');
    const lateReleaseA = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokA);
    const fC = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokC, '600');
    const relB = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokB);
    console.log('fA=%d, fB=%d | late A release=%d (0=blocked) | C while B active=%d (0=blocked) | B release=%d',
      fA, fB, lateReleaseA, fC, relB);

    console.log('&#92;n=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===');
    const okRun = await runWithWatchdog(redis, 'nightly-sync', 180, async ({ fence, signal }) =&gt; {
      await sleep(290); // dài hơn TTL 180ms nhưng watchdog tự gia hạn
      return { finished: !signal.aborted, fence };
    });
    console.log('Long job with watchdog -&gt; acquired=%s, extensions&gt;=2:%s, value=%s',
      okRun.acquired, okRun.extensions &gt;= 2, JSON.stringify(okRun.value));

    let abortedReason = '';
    try {
      await runWithWatchdog(redis, 'stolen-job', 180, async ({ signal }) =&gt; {
        // Giả lập sự cố: khoá bị mất và worker khác chiếm lấy giữa chừng
        await redis.set('labflow:lock:stolen-job', 'other-worker-token', 'PX', 1000);
        await new Promise((resolve, reject) =&gt; {
          const t = setTimeout(resolve, 400);
          signal.addEventListener('abort', () =&gt; {
            clearTimeout(t);
            reject(signal.reason);
          });
        });
      });
    } catch (err) {
      abortedReason = err.message;
    }
    console.log('Watchdog abort on lost lock -&gt;', abortedReason);

    console.log('&#92;n=== 3. Fencing token stops stale write after GC pause ===');
    const store = new FencedStore();
    const k3 = 'labflow:lock:booking:BK-77';
    const fk3 = 'labflow:lock:booking:BK-77:fence';
    const fence1 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-A', '140');
    await sleep(190); // A dính GC pause quá TTL 140ms
    const fence2 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-B', '600');
    const writeB = store.write('BK-77', 'approved-by-B', fence2);
    const writeA = store.write('BK-77', 'stale-overwrite-by-A', fence1);
    console.log('Worker B write (fence=%d): %s', fence2, JSON.stringify(writeB));
    console.log('Worker A stale write (fence=%d): %s', fence1, JSON.stringify(writeA));
    console.log('Final DB row INTACT:', JSON.stringify(store.read('BK-77')));

    console.log('&#92;n=== 4. Idempotency replaces lock for duplicate-safe actions ===');
    const n1 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    const n2 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    console.log('Call 1:', JSON.stringify(n1), '| Call 2 (duplicate):', JSON.stringify(n2));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<p><strong>Output mong đợi của <code>node 05-lock-fencing-fixed.mjs</code>:</strong></p>
<div class="out">=== 1. Safe Lua release prevents stealing Worker B lock ===
fA=1, fB=2 | late A release=0 (0=blocked) | C while B active=0 (0=blocked) | B release=1

=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===
Long job with watchdog -&gt; acquired=true, extensions&gt;=2:true, value={"finished":true,"fence":1}
Watchdog abort on lost lock -&gt; lock lost

=== 3. Fencing token stops stale write after GC pause ===
Worker B write (fence=2): {"accepted":true,"fence":2}
Worker A stale write (fence=1): {"accepted":false,"reason":"STALE_FENCE","currentFence":2}
Final DB row INTACT: {"value":"approved-by-B","fence":2}

=== 4. Idempotency replaces lock for duplicate-safe actions ===
Call 1: {"sent":true,"duplicate":false} | Call 2 (duplicate): {"sent":false,"duplicate":true}</div>
<p><strong>Đạt khi:</strong> Mục 1 in <code>late A release=0</code> và <code>C while B active=0</code>; Mục 2 chạy đạt cả hai nhánh watchdog (<code>extensions&gt;=2:true</code> cùng <code>finished:true</code>, và nhánh mất khoá dừng ngay với <code>lock lost</code>); Mục 3 từ chối lượt ghi muộn của Worker A (<code>"accepted":false,"reason":"STALE_FENCE"</code>) giữ nguyên <code>approved-by-B</code>; và Mục 4 dùng khoá riêng <code>SET labflow:sent:&lt;eventId&gt; 1 NX EX 3600</code> để lần 1 trả <code>"OK"</code> (<code>sent:true</code>), lần 2 trả <code>null</code> (<code>duplicate:true</code>).</p>

<h4>Nhiệm vụ 6 — Kiểm toán PR sự cố lúc 2 giờ sáng: bắt và sửa 4 lỗi ẩn chương 7</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật, lỗi đồng thời hiếm khi mang nhãn "hãy viết một script Lua". Chúng lẩn trong một PR đẩy gấp, chạy xanh bài test một người dùng và chỉ làm hỏng dữ liệu khi có tải thật. Nhiệm vụ bắt lỗi này gộp bốn bài học 7.1, 7.2, 7.3 và 7.5 vào cùng một bộ kiểm toán.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy nguyên trạng <code>06-incident-pr-audit.mjs</code>. Xác nhận đầu ra là <code>AUDIT RESULT: 0/4 passed</code>.</li>
  <li>Chẩn đoán và sửa trọn vẹn bốn nhóm hàm (<code>submitBookingBatch</code>, <code>reserveCreditsWatch</code>, <code>computeRefundLua</code>, và cụm khoá/kho lưu trữ <code>acquireLock</code>/<code>releaseLock</code>/<code>writeResource</code>) mà KHÔNG sửa phần harness kiểm toán bên dưới. Chạy lại tới khi đạt <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 6 Incident PR Audit (Starter): 06-incident-pr-audit.mjs
// Một PR gấp lúc 2 giờ sáng gom 4 lỗi chương 7 âm thầm.
// Chạy thử để thấy 0/4 passed, sau đó sửa 4 hàm (TODO 1–4) để đạt 4/4 passed!
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// BUG 1 (Bài 7.1): Nuốt lỗi runtime bên trong MULTI/EXEC
// TODO 1: Kiểm từng phần tử [err, val] trong replies; nếu có bất kỳ err nào thì trả { ok: false, errors }
// ============================================================================
async function submitBookingBatch(redis, qtyKey, badCounterKey, orderKey) {
  const replies = await redis
    .multi()
    .decr(qtyKey)
    .incr(badCounterKey) // lỗi runtime nếu badCounterKey chứa chuỗi
    .set(orderKey, 'ok')
    .exec();
  // BUG: chỉ kiểm replies !== null!
  if (replies !== null) return { ok: true, errors: [] };
  return { ok: false, errors: ['ABORTED'] };
}

// ============================================================================
// BUG 2 (Bài 7.2): Quên UNWATCH khi bỏ ghi làm rò rỉ phép canh trên kết nối
// TODO 2: WATCH trước khi đọc; nếu số dư &lt; amount phải gọi UNWATCH trước khi return!
// ============================================================================
async function reserveCreditsWatch(client, key, amount) {
  const cur = Number((await client.get(key)) ?? 0); // BUG: đọc TRƯỚC WATCH
  await client.watch(key);
  if (cur &lt; amount) {
    // BUG: quên await client.unwatch()!
    return { ok: false, reason: 'INSUFFICIENT' };
  }
  const res = await client.multi().decrby(key, amount).exec();
  return res !== null ? { ok: true } : { ok: false, reason: 'CONFLICT' };
}

// ============================================================================
// BUG 3 (Bài 7.3): Ba lỗi Lua gộp chung — ghép khoá trong script, quên or 0, cắt cụt số thực &amp; trả false
// TODO 3: Truyền khoá qua KEYS[1] bằng redis.eval(script, 1, 'labflow:credit:' + userId, String(rateFloat))
//         (rateFloat là ARGV[1]). Dùng local cur = tonumber(redis.call('GET', KEYS[1]) or 0).
//         - Nếu khoá vắng mặt hoặc cur &lt; 1 -&gt; trả { 0, '0' } (0 = không đủ tín dụng).
//         - Ngược lại -&gt; tính refund = cur * tonumber(ARGV[1]) và trả { 1, tostring(refund) } (1 = hợp lệ).
// ============================================================================
async function computeRefundLua(redis, userId, rateFloat) {
  const badScript = &#96;
    local k = 'labflow:credit:' .. ARGV[1]
    local cur = tonumber(redis.call('GET', k))
    if cur &lt; 1 then return false end
    local refund = cur * tonumber(ARGV[2])
    return refund
  &#96;;
  return await redis.eval(badScript, 0, userId, String(rateFloat));
}

// ============================================================================
// BUG 4 (Bài 7.5): Nhả khoá bằng DEL trơn + ghi xuống DB không kiểm fencing token
// TODO 4: Dùng lại ACQUIRE_FENCED_LUA và RELEASE_LOCK_LUA ở Nhiệm vụ 5:
//         - acquireLock: lockKey = &#96;labflow:prlock:&#36;{name}&#96;, fenceKey = &#96;labflow:prlock:&#36;{name}:fence&#96;
//           (khoá fence là một khoá riêng, KHÔNG đặt TTL, tăng INCR KEYS[2] trong cùng script Lua khi SET NX PX thành công).
//         - releaseLock: nhả bằng Lua so token trước khi DEL.
//         - writeResource: từ chối ghi nếu existing &amp;&amp; existing.fence &gt;= fence ({ accepted: false, reason: 'STALE_FENCE' }).
// ============================================================================
async function acquireLock(redis, name, ttlMs) {
  const token = crypto.randomUUID();
  const ok = await redis.set(&#96;labflow:prlock:&#36;{name}&#96;, token, 'PX', ttlMs, 'NX');
  if (!ok) return null;
  return { token, fence: 0 }; // BUG: không có fencing token
}

async function releaseLock(redis, name, token) {
  // BUG: DEL trơn xoá nhầm khoá của worker khác!
  return await redis.del(&#96;labflow:prlock:&#36;{name}&#96;);
}

function writeResource(store, id, value, fence) {
  // BUG: không kiểm fence -&gt; cho phép worker bị khựng ghi đè dữ liệu mới!
  store.set(id, { value, fence });
  return { accepted: true };
}

// ============================================================================
// HARNESS KIỂM TOÁN (KHÔNG SỬA PHẦN DƯỚI NÀY)
// ============================================================================
async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    // Check 1: MULTI phải phát hiện lỗi runtime ở lệnh thứ 2
    await redis.set('pr:qty', '5');
    await redis.set('pr:bad', 'not-int');
    const c1 = await submitBookingBatch(redis, 'pr:qty', 'pr:bad', 'pr:order:1');
    const ok1 = c1.ok === false &amp;&amp; c1.errors.length === 1;
    console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (7.1 MULTI runtime error): ok=&#36;{c1.ok}, errors=&#36;{c1.errors.length}&#96;);
    if (ok1) passed++;

    // Check 2: WATCH phải UNWATCH khi bỏ ghi để không phá giao dịch kế tiếp trên cùng kết nối
    await redis.set('pr:wallet', '10');
    await redis.set('pr:other', 'v0');
    const r2 = await reserveCreditsWatch(redis, 'pr:wallet', 99);
    await peer.incr('pr:wallet'); // bên ngoài sửa pr:wallet
    const unrelated = await redis.multi().set('pr:other', 'v1').exec();
    const ok2 = r2.ok === false &amp;&amp; unrelated !== null &amp;&amp; (await redis.get('pr:other')) === 'v1';
    console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=&#36;{!r2.ok}, unrelatedCommitted=&#36;{unrelated !== null}&#96;);
    if (ok2) passed++;

    // Check 3: Lua phải xử lý khoá vắng mặt (trả [0, "0"]) và giữ nguyên số thực "3.75" qua KEYS[1]
    let c3Missing, c3Float;
    try {
      c3Missing = await computeRefundLua(redis, 'absent-user', 0.75);
      await redis.set('labflow:credit:u42', '5');
      c3Float = await computeRefundLua(redis, 'u42', 0.75);
    } catch (e) {
      c3Missing = e.message;
    }
    const ok3 =
      Array.isArray(c3Missing) &amp;&amp; c3Missing[0] === 0 &amp;&amp;
      Array.isArray(c3Float) &amp;&amp; c3Float[0] === 1 &amp;&amp; Number(c3Float[1]) === 3.75;
    console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (7.3 Lua types &amp; KEYS): missing=&#36;{JSON.stringify(c3Missing)}, float=&#36;{JSON.stringify(c3Float)}&#96;);
    if (ok3) passed++;

    // Check 4: Lua release không xoá khoá của B + fencing token chặn lượt ghi cũ của A
    const store = new Map();
    const lockA = await acquireLock(redis, 'job1', 120);
    await sleep(170); // A hết hạn
    const lockB = await acquireLock(redis, 'job1', 500);
    const lateDel = await releaseLock(redis, 'job1', lockA.token);
    const holderAfterLateDel = await redis.get('labflow:prlock:job1');
    const wB = writeResource(store, 'doc1', 'fresh-from-B', lockB.fence);
    const wA = writeResource(store, 'doc1', 'stale-from-A', lockA.fence);
    const ok4 =
      lateDel === 0 &amp;&amp;
      holderAfterLateDel === lockB.token &amp;&amp;
      wB.accepted === true &amp;&amp;
      wA.accepted === false &amp;&amp;
      store.get('doc1')?.value === 'fresh-from-B';
    console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (7.5 Lua release + fence): lateDel=&#36;{lateDel}, holderIntact=&#36;{holderAfterLateDel === lockB.token}, staleRejected=&#36;{!wA.accepted}, final=&#36;{store.get('doc1')?.value}&#96;);
    if (ok4) passed++;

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
<p><strong>Output mong đợi TRƯỚC khi sửa (<code>node 06-incident-pr-audit.mjs</code>):</strong></p>
<div class="out">[FAIL] Check 1 (7.1 MULTI runtime error): ok=true, errors=0
[FAIL] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=true, unrelatedCommitted=false
[FAIL] Check 3 (7.3 Lua types &amp; KEYS): missing="ERR user_script:4: attempt to compare nil with number script: 274e8f516b7d92b13f325746cefb0b1d4fe3f8cd, on @user_script:4.", float=undefined
[FAIL] Check 4 (7.5 Lua release + fence): lateDel=1, holderIntact=false, staleRejected=false, final=stale-from-A

AUDIT RESULT: 0/4 passed</div>
<p><strong>Output mong đợi SAU khi sửa đúng:</strong></p>
<div class="out">[PASS] Check 1 (7.1 MULTI runtime error): ok=false, errors=1
[PASS] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=true, unrelatedCommitted=true
[PASS] Check 3 (7.3 Lua types &amp; KEYS): missing=[0,"0"], float=[1,"3.75"]
[PASS] Check 4 (7.5 Lua release + fence): lateDel=0, holderIntact=true, staleRejected=true, final=fresh-from-B

AUDIT RESULT: 4/4 passed</div>
<p><strong>Đạt khi:</strong> Cả bốn dòng kiểm tra đều in <code>[PASS]</code> và dòng cuối in <code>AUDIT RESULT: 4/4 passed</code> mà không chỉnh sửa phần harness.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ul>
  <li><strong>Triệu chứng:</strong> <code>MULTI/EXEC</code> trả về một mảng mà không ném lỗi, nhưng một khoá bị hỏng còn các khoá khác vẫn đổi dữ liệu. <strong>Nguyên nhân:</strong> Lỗi kiểu lúc chạy (như <code>INCR</code> lên chuỗi hoặc <code>WRONGTYPE</code>) chỉ làm hỏng đúng lệnh đó; Redis không có quay lui và <code>ioredis</code> đặt đối tượng <code>Error</code> vào từng cặp <code>[err, val]</code>. <strong>Cách sửa:</strong> Luôn duyệt toàn bộ mảng cặp trả về từ <code>.exec()</code>, coi bất kỳ <code>err !== null</code> nào là hỏng nửa vời, và kiểm kiểu dữ liệu trước khi xếp hàng.</li>
  <li><strong>Triệu chứng:</strong> Các khối <code>MULTI/EXEC</code> hoàn toàn không liên quan thỉnh thoảng trả <code>null</code> trên máy chủ Node.js có tải. <strong>Nguyên nhân:</strong> Một handler chạy trước gọi <code>WATCH</code> trên kết nối dùng chung rồi <code>return</code> sớm mà quên gọi <code>UNWATCH</code>. <strong>Cách sửa:</strong> Luôn gọi <code>UNWATCH</code> ở mọi nhánh thoát sớm trước <code>EXEC</code>/<code>DISCARD</code>, hoặc tách kết nối riêng cho vòng lặp <code>WATCH</code>.</li>
  <li><strong>Triệu chứng:</strong> Script Lua chạy ổn trên một nút ở máy cá nhân suốt nhiều tháng rồi vỡ trên Redis Cluster (chương sau, chỉ để biết, chưa cần học — lab này chỉ chạy trên một nút) với lỗi <code>ERR Script attempted to access a non local key in a cluster node</code>, hoặc bị mất phần thập phân của số điểm/tiền. <strong>Nguyên nhân:</strong> Ghép tên khoá bên trong script (<code>'user:' .. ARGV[1]</code>) thay vì khai trong <code>KEYS</code> khiến Cluster không định tuyến được script về đúng slot (còn lỗi <code>CROSSSLOT</code> chỉ xuất hiện khi nhiều khoá <em>đã khai trong <code>KEYS</code></em> rơi vào các slot khác nhau); hoặc trả thẳng số thực mà quên <code>tostring()</code>. <strong>Cách sửa:</strong> Mọi khoá chạm tới đều phải khai trong <code>KEYS</code> để Cluster định tuyến đúng; ép kiểu tham số bằng <code>tonumber()</code>, bọc khoá vắng mặt bằng <code>or 0</code>, trả <code>1</code>/<code>0</code> cho đúng-sai và <code>tostring(x)</code> cho số lẻ.</li>
  <li><strong>Triệu chứng:</strong> Lệnh <code>FUNCTION RESTORE</code> báo lỗi phiên bản payload hoặc checksum sai trong Node.js. <strong>Nguyên nhân:</strong> Gọi <code>redis.call('FUNCTION', 'DUMP')</code> khiến <code>ioredis</code> ép luồng byte nhị phân thành chuỗi UTF-8, làm hỏng các byte không hợp lệ. <strong>Cách sửa:</strong> Luôn lấy bản sao lưu bằng <code>redis.callBuffer('FUNCTION', 'DUMP')</code> rồi truyền nguyên đối tượng <code>Buffer</code> đó vào <code>FUNCTION RESTORE</code>.</li>
  <li><strong>Triệu chứng:</strong> Hai worker cùng báo đã giành được khoá và ghi đè hỏng bản ghi DB trong giờ cao điểm, dù đã nhả khoá bằng Lua. <strong>Nguyên nhân:</strong> TTL khoá ngắn hơn thời gian xử lý thực tế ở đuôi p99 (hoặc gặp nhịp dừng GC), và watchdog không tồn tại hoặc bỏ qua kết quả <code>0</code> khi gia hạn. <strong>Cách sửa:</strong> Gia hạn mỗi <code>TTL/3</code> với watchdog tự huỷ khi nhận <code>0</code>, và đặt tính đúng đắn ở kho lưu trữ đích bằng mã hàng rào tăng đơn điệu hoặc chốt lặp-lại-vô-hại.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tiêm mã Lua (script injection) và script đã ghi không thể giết.</strong> Tuyệt đối không bao giờ nối dữ liệu người dùng vào chuỗi thân script Lua (<code>&#96;return redis.call('GET', '&#36;{userInput}')&#96;</code>). Kẻ xấu chỉ cần gửi chuỗi <code>') redis.call('FLUSHALL') --</code> là chạy được lệnh bất kỳ ngay bên trong máy chủ Redis — tương đương tiêm SQL (SQL injection) ở tầng Redis. Thân script phải luôn là hằng số cố định; mọi dữ liệu động đi qua <code>KEYS</code> và <code>ARGV</code>. Bẫy thứ hai: đừng bao giờ lặp qua tập hợp lớn (<code>KEYS *</code>, <code>SMEMBERS</code> hàng triệu phần tử) trong Lua hay Function — ngay khi một script bị treo đã kịp thực hiện dù chỉ <em>một lệnh ghi</em>, Redis sẽ từ chối <code>SCRIPT KILL</code> / <code>FUNCTION KILL</code> vì không có quay lui, ép bạn chỉ còn lối thoát đau đớn là <code>SHUTDOWN NOSAVE</code> (mất dữ liệu chưa lưu xuống đĩa).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng tăng TTL hay dùng Redlock sẽ bảo đảm tính đúng đắn tuyệt đối.</strong> Tăng TTL từ 5 giây lên 60 giây hoặc dựng năm máy chủ Redis độc lập chạy Redlock giải quyết được chuyện mất khoá khi một máy chính khởi động lại, nhưng bản chất nó vẫn là một hợp đồng thuê theo đồng hồ treo tường. Một tiến trình bị tạm dừng do dọn rác GC, máy ảo treo hay container bị bóp CPU hoàn toàn không biết thời gian đang trôi và sẽ tỉnh dậy tin rằng mình vẫn giữ khoá. Hãy nhớ câu chốt của Chương 7: <strong>khoá dùng để tối ưu hiệu quả</strong> (tránh làm trùng việc tốn tài nguyên); <strong>tính đúng đắn phải lấy từ mã hàng rào, ràng buộc duy nhất (<code>UNIQUE</code>), khoá chống trùng hay cập nhật có điều kiện</strong>.</p></div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng bậc gợi ý một khi thật sự kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 1–6</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Trong <code>ioredis</code>, <code>multi().exec()</code> chỉ trả <code>null</code> khi bị <code>WATCH</code> huỷ; còn lại nó trả về mảng các cặp <code>[[err0, val0], [err1, val1], ...]</code>. Hãy duyệt từng phần tử thay vì chỉ kiểm <code>replies !== null</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Hãy coi <code>WATCH</code> là trạng thái bám trực tiếp vào kết nối TCP, không nằm trong biến JavaScript. Tự hỏi hai câu: (1) nếu khách khác ghi đè vào khoảng giữa lúc đọc và lúc gọi <code>WATCH</code> thì Redis có phát hiện được không? (2) khi hàm thoát sớm mà không chạy <code>EXEC</code> hay <code>DISCARD</code>, phép canh đang nằm ở đâu và điều gì xảy ra khi giao dịch kế tiếp mượn lại kết nối đó?</li>
  <li><strong>Nhiệm vụ 3:</strong> Bảng Lua đánh chỉ số từ 1 (<code>KEYS[1]</code>, <code>ARGV[1]</code>) và mọi <code>ARGV</code> đều là chuỗi. Khoá vắng mặt trả về <code>false</code> của Lua nên hãy viết <code>redis.call('GET', KEYS[1]) or 0</code> trước khi bọc <code>tonumber()</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Trong Redis Functions không còn biến toàn cục <code>KEYS</code>/<code>ARGV</code> mà dùng tham số viết thường <code>(keys, args)</code>. Hàm chỉ đọc đăng ký bằng dạng bảng có <code>flags = { 'no-writes' }</code>.</li>
  <li><strong>Nhiệm vụ 5:</strong> Hãy tách làm hai câu hỏi: làm sao worker đang chạy biết mình vừa mất hợp đồng thuê giữa chừng, và làm sao kho lưu trữ đích phân biệt được lượt ghi mới với lượt ghi cũ sau nhịp dừng GC? Thử nghĩ chuyện gì hỏng nếu bộ đếm hàng rào tăng cả khi giành khoá trượt (hoặc bị gắn TTL rồi reset về 1), và worker cần làm gì ngay khi nhịp gia hạn thất bại.</li>
  <li><strong>Nhiệm vụ 6:</strong> Đọc bốn dòng <code>[FAIL]</code> của <code>06-incident-pr-audit.mjs</code> — mỗi lỗi ứng đúng 1-1 với Bài 7.1, 7.2, 7.3 và 7.5.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Cú pháp lệnh và trường hợp biên cần nhớ</summary>
<ul>
  <li><strong>Nhiệm vụ 1 (DISCARD):</strong> Trên kết nối riêng, gọi tuần tự <code>await redis.call('MULTI')</code>, <code>await redis.call('SET', key, '...')</code> rồi <code>await redis.call('DISCARD')</code>.</li>
  <li><strong>Nhiệm vụ 2 (Vòng lặp WATCH &amp; benchmark khoá nóng):</strong> Đặt <code>await client.watch(fromKey, toKey)</code> ngay đầu mỗi vòng lặp, gọi <code>await client.unwatch()</code> ở mọi nhánh <code>return</code> sớm trước <code>EXEC</code>, và nhớ gọi lại <code>WATCH</code> ở vòng kế vì <code>EXEC</code> tự xoá phép canh. Trong benchmark: tăng <code>execAttempts</code> ngay trước mỗi lần gọi <code>.exec()</code>; bản Lua nạp sẵn một lần bằng <code>redis.script('LOAD', DECR_IF_POS_LUA)</code> rồi gọi <code>c.evalsha(sha, 1, 'labflow:hot:lua')</code> song song trên cả 20 kết nối qua <code>Promise.all</code>.</li>
  <li><strong>Nhiệm vụ 3 (SCRIPT KILL):</strong> Mở 2 kết nối <code>ioredis</code> đặt <code>maxRetriesPerRequest: 1</code>. Hạ <code>CONFIG SET busy-reply-threshold 200</code>, gọi <code>victim.eval('while true do end', 0)</code> nhưng không <code>await</code> ngay (gắn <code>.catch()</code>), ngủ 300 ms, cho <code>rescuer</code> gọi <code>GET</code> nhận lỗi <code>BUSY</code>, rồi gọi <code>rescuer.script('KILL')</code> và trả ngưỡng về giá trị cũ.</li>
  <li><strong>Nhiệm vụ 4 (DUMP/RESTORE):</strong> Dùng <code>const dumpBuf = await redis.callBuffer('FUNCTION', 'DUMP')</code> để giữ nguyên byte nhị phân; sau đó gọi <code>FUNCTION FLUSH</code> rồi <code>redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE')</code>.</li>
  <li><strong>Nhiệm vụ 5 (Khoá, watchdog, FencedStore &amp; lặp-lại-vô-hại):</strong> Gộp <code>SET NX PX</code> và <code>INCR fence</code> vào một script Lua với <code>lockKey = labflow:lock:&#36;{name}</code> và <code>fenceKey = &#36;{lockKey}:fence</code> (không TTL). Trong bộ hẹn giờ watchdog, hễ <code>ok !== 1</code> thì gọi ngay <code>clearInterval(timer)</code> và <code>controller.abort(new Error('lock lost'))</code>. Trong <code>FencedStore</code>, từ chối ghi khi <code>existing &amp;&amp; existing.fence &gt;= fence</code>. Với lặp-lại-vô-hại, gọi <code>await redis.set(&#96;labflow:sent:&#36;{eventId}&#96;, '1', 'EX', 3600, 'NX')</code> — trả <code>'OK'</code> ở lần đầu và <code>null</code> khi trùng.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Đoạn mã gần lời giải cho phần khó nhất</summary>
<p><strong>Lõi gáo token (Nhiệm vụ 3):</strong></p>
<pre><code class="language-lua">local data = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(data[1])
local ts = tonumber(data[2])
if not tokens or not ts then
  tokens = capacity
  ts = now
else
  local elapsed = math.max(0, (now - ts) / 1000.0)
  tokens = math.min(capacity, tokens + elapsed * rate)
end
local allowed = 0
if tokens &gt;= cost then
  tokens = tokens - cost
  allowed = 1
end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
redis.call('PEXPIRE', KEYS[1], 60000)
return { allowed, tostring(tokens) }</code></pre>
<p><strong>Giành khoá kèm mã hàng rào (Nhiệm vụ 5):</strong></p>
<pre><code class="language-lua">local ok = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2])
if not ok then return 0 end
return redis.call('INCR', KEYS[2])</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Kiểm lỗi từng lệnh MULTI/EXEC, cô lập phiên, pipeline đọc và DISCARD</td><td>1.5</td><td><code>01-multi-fixed.mjs</code> báo <code>PARTIAL_FAILURE</code> ở chỉ số 1, tạo phiên có TTL hợp lệ, đọc 3 số liệu qua pipeline và giữ nguyên khoá <code>original</code> sau <code>DISCARD</code>.</td></tr>
    <tr><td>Nhiệm vụ 2 — Vòng lặp WATCH/UNWATCH không rò rỉ và benchmark khoá nóng</td><td>1.5</td><td><code>02-watch-fixed.mjs</code> commit được giao dịch sau khi <code>UNWATCH</code>, giữ nguyên <code>A + B = 200</code> qua 20 giao dịch song song và chứng minh Lua chạy <code>scriptCalls=500 (1.00x)</code> cùng <code>WATCH execAttempts &gt;= 500</code>.</td></tr>
    <tr><td>Nhiệm vụ 3 — 5 luật chuyển kiểu Lua, EVALSHA/NOSCRIPT, 3 script chuẩn và SCRIPT KILL</td><td>2</td><td><code>03-lua-fixed.mjs</code> giữ <code>"4.8"</code>, tự phục hồi sau <code>SCRIPT FLUSH</code>, kẹp giỏ về 0 và xoá trường, tính đúng gáo token <code>"3.5"</code>, xử lý <code>pcall</code> và cứu máy bằng <code>SCRIPT KILL</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — Thư viện Redis Functions, chốt phiên bản 7.0+, FCALL_RO và DUMP/RESTORE</td><td>1.5</td><td><code>04-functions-fixed.mjs</code> qua chốt 7.0+, từ chối <code>FCALL_RO</code> trên <code>reserve_kit</code> nhưng cho phép <code>peek_kit</code>, và khôi phục trọn vẹn sau <code>DUMP</code> &rarr; <code>FLUSH</code> &rarr; <code>RESTORE</code>.</td></tr>
    <tr><td>Nhiệm vụ 5 — Khoá Lua an toàn, watchdog tự dừng, mã hàng rào và lặp-lại-vô-hại</td><td>2</td><td><code>05-lock-fencing-fixed.mjs</code> chặn lệnh nhả muộn (<code>0</code>), gia hạn việc dài và tự dừng khi mất khoá (<code>lock lost</code>), chặn ghi đè bằng <code>STALE_FENCE</code> và khử trùng thông báo bằng <code>SET NX EX</code> theo từng sự kiện.</td></tr>
    <tr><td>Nhiệm vụ 6 — Kiểm toán PR sự cố lúc 2 giờ sáng</td><td>1.5</td><td><code>06-incident-pr-audit.mjs</code> chuyển từ <code>0/4 passed</code> sang <code>AUDIT RESULT: 4/4 passed</code> mà không sửa harness kiểm toán.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 script lời giải thoát mã <code>0</code> trên Redis 7.4+ thật, không bỏ qua kiểm tra nào.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu bài làm của bạn với lời giải đầy đủ dưới đây. Hãy chú ý <em>vì sao</em> từng quyết định lại cần thiết: duyệt từng cặp lỗi trong <code>MULTI</code>, gọi <code>UNWATCH</code> ở mọi nhánh thoát sớm, khai đủ khoá trong <code>KEYS</code>, dùng <code>callBuffer</code> cho <code>FUNCTION DUMP</code> và kiểm mã hàng rào ở kho dữ liệu đích.</p>

<p><strong>Lời giải Nhiệm vụ 1 (<code>01-multi-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 1 Solution: 01-multi-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function inspectMultiReplies(replies) {
  if (replies === null) {
    return { status: 'ABORTED_BY_WATCH', values: [], errors: [] };
  }
  const values = [];
  const errors = [];
  for (let i = 0; i &lt; replies.length; i++) {
    const [err, val] = replies[i];
    if (err) {
      errors.push({ index: i, message: err.message });
    }
    values.push(val);
  }
  return {
    status: errors.length &gt; 0 ? 'PARTIAL_FAILURE' : 'OK',
    values,
    errors,
  };
}

export async function createSessionAtomically(redis, sid, uid, ttlSec) {
  const key = &#96;labflow:sess:&#36;{sid}&#96;;
  const replies = await redis
    .multi()
    .hset(key, { user: String(uid), role: 'student' })
    .expire(key, ttlSec)
    .exec();
  const checked = inspectMultiReplies(replies);
  if (checked.status !== 'OK') {
    throw new Error(&#96;createSessionAtomically failed: &#36;{JSON.stringify(checked.errors)}&#96;);
  }
  return checked.values;
}

export async function readDashboardStats(redis, roomId) {
  const replies = await redis
    .pipeline()
    .get(&#96;labflow:views:&#36;{roomId}&#96;)
    .get(&#96;labflow:likes:&#36;{roomId}&#96;)
    .get(&#96;labflow:bookings:&#36;{roomId}&#96;)
    .exec();
  const checked = inspectMultiReplies(replies);
  if (checked.status !== 'OK') {
    throw new Error(&#96;readDashboardStats failed: &#36;{JSON.stringify(checked.errors)}&#96;);
  }
  const [views, likes, bookings] = checked.values;
  return {
    views: Number(views ?? 0),
    likes: Number(likes ?? 0),
    bookings: Number(bookings ?? 0),
  };
}

export async function queueThenDiscard(redis, key) {
  await redis.call('MULTI');
  await redis.call('SET', key, 'should-not-commit');
  return await redis.call('DISCARD');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Catch runtime errors inside MULTI ===');
    await redis.set('labflow:kit:esp32:status', 'ready');
    await redis.set('labflow:kit:esp32:qty', '10');
    const raw = await redis
      .multi()
      .decr('labflow:kit:esp32:qty')
      .incr('labflow:kit:esp32:status')
      .set('labflow:order:901', 'confirmed')
      .exec();
    const checked = inspectMultiReplies(raw);
    console.log('Status:', checked.status);
    console.log('Errors:', JSON.stringify(checked.errors));
    console.log('Values:', JSON.stringify(checked.values));

    console.log('&#92;n=== 2. MULTI for isolation: session never exists without TTL ===');
    await createSessionAtomically(redis, 's-701', 2026, 1800);
    const sess = await redis.hgetall('labflow:sess:s-701');
    const ttl = await redis.ttl('labflow:sess:s-701');
    console.log('Session:', JSON.stringify(sess), 'TTL_in_range:', ttl &gt; 1700 &amp;&amp; ttl &lt;= 1800);

    console.log('&#92;n=== 3. Pipeline for independent reads (no MULTI overhead needed) ===');
    await redis.mset(
      'labflow:views:A101', '420',
      'labflow:likes:A101', '58',
      'labflow:bookings:A101', '19'
    );
    const stats = await readDashboardStats(redis, 'A101');
    console.log('Dashboard stats:', JSON.stringify(stats));

    console.log('&#92;n=== 4. DISCARD drops queued commands cleanly ===');
    await redis.set('labflow:draft:room', 'original');
    const discardRes = await queueThenDiscard(redis, 'labflow:draft:room');
    console.log('DISCARD reply:', discardRes, '| key value:', await redis.get('labflow:draft:room'));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Catch runtime errors inside MULTI ===
Status: PARTIAL_FAILURE
Errors: [{"index":1,"message":"ERR value is not an integer or out of range"}]
Values: [9,null,"OK"]

=== 2. MULTI for isolation: session never exists without TTL ===
Session: {"user":"2026","role":"student"} TTL_in_range: true

=== 3. Pipeline for independent reads (no MULTI overhead needed) ===
Dashboard stats: {"views":420,"likes":58,"bookings":19}

=== 4. DISCARD drops queued commands cleanly ===
DISCARD reply: OK | key value: original</div>

<p><strong>Lời giải Nhiệm vụ 2 (<code>02-watch-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 2 Solution: 02-watch-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export async function transferQuota(client, fromKey, toKey, amount, maxRetries = 10) {
  for (let attempt = 0; attempt &lt; maxRetries; attempt++) {
    await client.watch(fromKey, toKey);
    const [rawFrom] = await client.mget(fromKey, toKey);
    const bal = Number(rawFrom ?? 0);
    if (bal &lt; amount) {
      await client.unwatch();
      return { ok: false, reason: 'INSUFFICIENT', attempts: attempt + 1 };
    }
    const replies = await client
      .multi()
      .decrby(fromKey, amount)
      .incrby(toKey, amount)
      .exec();
    if (replies !== null) {
      const err = replies.find(([e]) =&gt; e !== null)?.[0];
      if (err) throw err;
      return { ok: true, attempts: attempt + 1 };
    }
    const backoff = Math.floor(Math.random() * (attempt + 1) * 4) + 1;
    await sleep(backoff);
  }
  return { ok: false, reason: 'MAX_RETRIES', attempts: maxRetries };
}

const DECR_IF_POS_LUA = &#96;
local cur = tonumber(redis.call('GET', KEYS[1]) or 0)
if cur &lt; 1 then return 0 end
return redis.call('DECR', KEYS[1])
&#96;;

export async function benchmarkHotKey(port, clientsCount = 20, opsPerClient = 25) {
  const totalOps = clientsCount * opsPerClient;
  const admin = new Redis({ host: '127.0.0.1', port });
  const conns = Array.from({ length: clientsCount }, () =&gt; new Redis({ host: '127.0.0.1', port }));
  try {
    // 1. WATCH benchmark
    await admin.set('labflow:hot:watch', String(totalOps));
    let wOk = 0;
    let wAttempts = 0;
    let wGaveUp = 0;
    const wStart = performance.now();
    await Promise.all(
      conns.map(async (c) =&gt; {
        for (let i = 0; i &lt; opsPerClient; i++) {
          let done = false;
          for (let attempt = 0; attempt &lt; 15; attempt++) {
            await c.watch('labflow:hot:watch');
            const cur = Number((await c.get('labflow:hot:watch')) ?? 0);
            if (cur &lt; 1) {
              await c.unwatch();
              break;
            }
            wAttempts++;
            const res = await c.multi().decr('labflow:hot:watch').exec();
            if (res !== null) {
              wOk++;
              done = true;
              break;
            }
            await sleep(Math.floor(Math.random() * (attempt + 1) * 2) + 1);
          }
          if (!done) wGaveUp++;
        }
      })
    );
    const wWall = Math.round(performance.now() - wStart);

    // 2. Lua benchmark
    await admin.set('labflow:hot:lua', String(totalOps));
    const sha = await admin.script('LOAD', DECR_IF_POS_LUA);
    let lOk = 0;
    let lCalls = 0;
    const lStart = performance.now();
    await Promise.all(
      conns.map(async (c) =&gt; {
        for (let i = 0; i &lt; opsPerClient; i++) {
          lCalls++;
          await c.evalsha(sha, 1, 'labflow:hot:lua');
          lOk++;
        }
      })
    );
    const lWall = Math.round(performance.now() - lStart);

    return {
      watch: { succeeded: wOk, execAttempts: wAttempts, gaveUp: wGaveUp, wallMs: wWall },
      lua: { succeeded: lOk, scriptCalls: lCalls, wallMs: lWall },
    };
  } finally {
    await Promise.all([admin.quit(), ...conns.map((c) =&gt; c.quit())]);
  }
}

async function main() {
  const admin = new Redis({ host: '127.0.0.1', port: PORT });
  const workers = Array.from({ length: 4 }, () =&gt; new Redis({ host: '127.0.0.1', port: PORT }));
  try {
    await admin.flushdb();

    console.log('=== 1. Safe UNWATCH prevents connection-pool leak ===');
    await admin.set('labflow:wallet:sv1', '5');
    await admin.set('labflow:wallet:sv2', '100');
    await admin.set('labflow:profile:sv9', 'old');
    const low = await transferQuota(workers[0], 'labflow:wallet:sv1', 'labflow:wallet:sv2', 50);
    await admin.incr('labflow:wallet:sv1');
    const unrelated = await workers[0].multi().set('labflow:profile:sv9', 'updated').exec();
    console.log('Insufficient transfer:', JSON.stringify(low));
    console.log('Unrelated tx on same conn:', unrelated !== null ? 'COMMITTED' : 'LEAKED_ABORT',
      '| profile:sv9=', await admin.get('labflow:profile:sv9'));

    console.log('&#92;n=== 2. Concurrent multi-key transfer preserves total invariant ===');
    await admin.set('labflow:wallet:A', '100');
    await admin.set('labflow:wallet:B', '100');
    const results = await Promise.all(
      workers.map(async (w, idx) =&gt; {
        const out = [];
        for (let i = 0; i &lt; 5; i++) {
          const from = (idx + i) % 2 === 0 ? 'labflow:wallet:A' : 'labflow:wallet:B';
          const to = from === 'labflow:wallet:A' ? 'labflow:wallet:B' : 'labflow:wallet:A';
          out.push(await transferQuota(w, from, to, 7, 25));
        }
        return out;
      })
    );
    const flat = results.flat();
    const okCount = flat.filter((r) =&gt; r.ok).length;
    const totalRetries = flat.reduce((s, r) =&gt; s + (r.attempts - 1), 0);
    const balA = Number(await admin.get('labflow:wallet:A'));
    const balB = Number(await admin.get('labflow:wallet:B'));
    console.log('Transfers ok=%d/%d | retries=%d | A=%d, B=%d, total=%d (expected 200)',
      okCount, flat.length, totalRetries, balA, balB, balA + balB);

    console.log('&#92;n=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===');
    const bench = await benchmarkHotKey(PORT, 20, 25);
    const amp = (bench.watch.execAttempts / Math.max(1, bench.watch.succeeded)).toFixed(2);
    console.log(&#96;WATCH: ok=&#36;{bench.watch.succeeded}/500 | execAttempts=&#36;{bench.watch.execAttempts} (&#36;{amp}x) | gaveUp=&#36;{bench.watch.gaveUp} | wall=&#36;{bench.watch.wallMs}ms&#96;);
    console.log(&#96;LUA:   ok=&#36;{bench.lua.succeeded}/500 | scriptCalls=&#36;{bench.lua.scriptCalls} (1.00x) | wall=&#36;{bench.lua.wallMs}ms&#96;);
  } finally {
    await Promise.all([admin.quit(), ...workers.map((w) =&gt; w.quit())]);
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Safe UNWATCH prevents connection-pool leak ===
Insufficient transfer: {"ok":false,"reason":"INSUFFICIENT","attempts":1}
Unrelated tx on same conn: COMMITTED | profile:sv9= updated

=== 2. Concurrent multi-key transfer preserves total invariant ===
Transfers ok=20/20 | retries=6 | A=100, B=100, total=200 (expected 200)

=== 3. Hot-key benchmark: 20 clients x 25 ops = 500 decrements ===
WATCH: ok=500/500 | execAttempts=825 (1.65x) | gaveUp=0 | wall=126ms
LUA:   ok=500/500 | scriptCalls=500 (1.00x) | wall=8ms</div>

<p><strong>Lời giải Nhiệm vụ 3 (<code>03-lua-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 3 Solution: 03-lua-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function evalCached(redis, cacheMap, name, script, keys, args) {
  let sha = cacheMap.get(name);
  if (!sha) {
    sha = await redis.script('LOAD', script);
    cacheMap.set(name, sha);
  }
  try {
    const value = await redis.evalsha(sha, keys.length, ...keys, ...args);
    return { value, recoveredFromNoScript: false };
  } catch (err) {
    if (err.message &amp;&amp; err.message.includes('NOSCRIPT')) {
      const value = await redis.eval(script, keys.length, ...keys, ...args);
      return { value, recoveredFromNoScript: true };
    }
    throw err;
  }
}

export const CLAMPED_CART_DEC_LUA = &#96;
local n = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if n &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return n
&#96;;

export const TOKEN_BUCKET_LUA = &#96;
local capacity = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local cost = tonumber(ARGV[4])
local data = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(data[1])
local ts = tonumber(data[2])
if not tokens or not ts then
  tokens = capacity
  ts = now
else
  local elapsed = math.max(0, (now - ts) / 1000.0)
  tokens = math.min(capacity, tokens + elapsed * rate)
end
local allowed = 0
if tokens &gt;= cost then
  tokens = tokens - cost
  allowed = 1
end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
redis.call('PEXPIRE', KEYS[1], 60000)
return { allowed, tostring(tokens) }
&#96;;

export const SAFE_PCALL_INCR_LUA = &#96;
local ok = redis.pcall('INCR', KEYS[1])
if type(ok) == 'table' and ok.err then
  return 'handled: ' .. ok.err
end
return ok
&#96;;

export async function rescueStuckScript(port) {
  const victim = new Redis({ host: '127.0.0.1', port, maxRetriesPerRequest: 1 });
  const rescuer = new Redis({ host: '127.0.0.1', port, maxRetriesPerRequest: 1 });
  let prevThreshold = '5000';
  try {
    const cfg = await rescuer.config('GET', 'busy-reply-threshold');
    prevThreshold = cfg[1] ?? '5000';
    await rescuer.config('SET', 'busy-reply-threshold', '200');

    let victimErr = '';
    const stuckPromise = victim.eval('while true do end', 0).catch((e) =&gt; {
      victimErr = e.message;
    });

    await new Promise((r) =&gt; setTimeout(r, 300));

    let busyErr = '';
    try {
      await rescuer.get('labflow:any');
    } catch (e) {
      busyErr = e.message;
    }

    const killReply = await rescuer.script('KILL');
    await stuckPromise;
    const pingAfter = await rescuer.ping();
    await rescuer.config('SET', 'busy-reply-threshold', prevThreshold);

    return { busyErr, killReply, victimErr, pingAfter };
  } finally {
    await victim.quit().catch(() =&gt; victim.disconnect());
    await rescuer.quit().catch(() =&gt; rescuer.disconnect());
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Clean Lua type conversions + protocol replies ===');
    const floatStr = await redis.eval('return tostring(4.8)', 0);
    const boolInt = await redis.eval('if tonumber(ARGV[1]) &lt; tonumber(ARGV[2]) then return 1 else return 0 end', 0, '10', '9');
    const packed = await redis.eval('local t = {}; table.insert(t, 1); table.insert(t, 2); table.insert(t, 4); return t', 0);
    const absentSafe = await redis.eval("return tonumber(redis.call('GET', KEYS[1]) or 0)", 1, 'labflow:absent:stock');
    const customOk = await redis.eval("return { ok = 'RESERVED' }", 0);
    let customErr = '';
    try {
      await redis.eval("return { err = 'ERR_OUT_OF_STOCK' }", 0);
    } catch (e) {
      customErr = e.message;
    }
    console.log('floatStr=%s | cmp("10"&lt;"9")=%d | packed=%s | absent=%d | ok=%s | err=%s',
      floatStr, boolInt, JSON.stringify(packed), absentSafe, customOk, customErr);

    console.log('&#92;n=== 2. EVALSHA with automatic NOSCRIPT fallback ===');
    const shaCache = new Map();
    const getScript = "return redis.call('GET', KEYS[1])";
    await redis.set('labflow:hello', 'world');
    const first = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    await redis.script('FLUSH');
    const afterFlush = await evalCached(redis, shaCache, 'get', getScript, ['labflow:hello'], []);
    console.log('Before flush:', JSON.stringify(first));
    console.log('After SCRIPT FLUSH:', JSON.stringify(afterFlush));

    console.log('&#92;n=== 3. Three production Lua scripts ===');
    await redis.hset('labflow:cart:sv1', 'esp32', '2');
    const c1 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-1');
    const c2 = await redis.eval(CLAMPED_CART_DEC_LUA, 1, 'labflow:cart:sv1', 'esp32', '-5');
    const fieldExists = await redis.hexists('labflow:cart:sv1', 'esp32');
    console.log('Clamped cart -&gt; after -1: %d | after -5: %d | fieldExists: %d', c1, c2, fieldExists);

    const tb1 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '1000', '1');
    const tb2 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '1');
    const tb3 = await redis.eval(TOKEN_BUCKET_LUA, 1, 'labflow:rl:sv1', '5', '0.5', '2000', '4');
    console.log('Token bucket -&gt; t=1000 cost 1: %s | t=2000(+0.5) cost 1: %s | t=2000 cost 4: %s',
      JSON.stringify(tb1), JSON.stringify(tb2), JSON.stringify(tb3));

    await redis.set('labflow:badint', 'not-a-number');
    const pcallRes = await redis.eval(SAFE_PCALL_INCR_LUA, 1, 'labflow:badint');
    console.log('pcall result:', pcallRes);

    console.log('&#92;n=== 4. Rescue runaway read-only script with SCRIPT KILL ===');
    const rescued = await rescueStuckScript(PORT);
    console.log('BUSY error:', rescued.busyErr);
    console.log('SCRIPT KILL:', rescued.killReply, '| victimErr:', rescued.victimErr, '| PING after:', rescued.pingAfter);
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Clean Lua type conversions + protocol replies ===
floatStr=4.8 | cmp("10"&lt;"9")=0 | packed=[1,2,4] | absent=0 | ok=RESERVED | err=ERR_OUT_OF_STOCK

=== 2. EVALSHA with automatic NOSCRIPT fallback ===
Before flush: {"value":"world","recoveredFromNoScript":false}
After SCRIPT FLUSH: {"value":"world","recoveredFromNoScript":true}

=== 3. Three production Lua scripts ===
Clamped cart -&gt; after -1: 1 | after -5: 0 | fieldExists: 0
Token bucket -&gt; t=1000 cost 1: [1,"4"] | t=2000(+0.5) cost 1: [1,"3.5"] | t=2000 cost 4: [0,"3.5"]
pcall result: handled: ERR value is not an integer or out of range

=== 4. Rescue runaway read-only script with SCRIPT KILL ===
BUSY error: BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
SCRIPT KILL: OK | victimErr: ERR Script killed by user with SCRIPT KILL... script: 694a5fe1ddb97a4c6a1bf299d9537c7d3d0f84e7, on @user_script:1. | PING after: PONG</div>

<p><strong>Lời giải Nhiệm vụ 4 (<code>04-functions-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 4 Solution: 04-functions-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export const LABFLOW_INV_LIB = &#96;#!lua name=labflow_inv

local function reserve_kit(keys, args)
  local stock = tonumber(redis.call('GET', keys[1]) or 0)
  local qty = tonumber(args[1])
  if not qty or qty &lt;= 0 then
    return { err = 'ERR_INVALID_QTY' }
  end
  if stock &lt; qty then
    return { err = 'ERR_INSUFFICIENT_STOCK' }
  end
  local rem = redis.call('DECRBY', keys[1], qty)
  redis.call('HSET', keys[2], args[2], tostring(qty))
  return rem
end

local function peek_kit(keys, args)
  return redis.call('GET', keys[1]) or '0'
end

redis.register_function('reserve_kit', reserve_kit)
redis.register_function({
  function_name = 'peek_kit',
  callback = peek_kit,
  description = 'Read kit stock without modifying it',
  flags = { 'no-writes' },
})
&#96;;

export async function assertFunctionsSupported(redis) {
  const info = await redis.info('server');
  const m = info.match(/redis_version:(&#92;d+&#92;.&#92;d+&#92;.&#92;d+)/);
  if (!m) throw new Error('Cannot parse redis_version from INFO server');
  const redisVersion = m[1];
  const major = Number(redisVersion.split('.')[0]);
  if (major &lt; 7) {
    throw new Error(&#96;Redis Functions require Redis 7.0+, found &#36;{redisVersion}&#96;);
  }
  const cmd = await redis.call('COMMAND', 'INFO', 'fcall');
  if (!Array.isArray(cmd) || !cmd[0]) {
    throw new Error('FCALL command unavailable (server disabled scripting/functions)');
  }
  return { redisVersion, fcallSupported: true };
}

export async function backupAndRestoreFunctions(redis) {
  const dumpBuf = await redis.callBuffer('FUNCTION', 'DUMP');
  await redis.call('FUNCTION', 'FLUSH');
  const restoreReply = await redis.call('FUNCTION', 'RESTORE', dumpBuf, 'REPLACE');
  return { dumpBytes: dumpBuf.length, restoreReply };
}

export function chooseProgrammability({ sharedAcrossServices = false, supportsFunctions = true } = {}) {
  if (!supportsFunctions) return 'EVAL';
  return sharedAcrossServices ? 'REDIS_FUNCTIONS' : 'EVAL';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    await redis.call('FUNCTION', 'FLUSH');

    console.log('=== 1. Version &amp; COMMAND INFO gate (fail loud) ===');
    const envCheck = await assertFunctionsSupported(redis);
    console.log('Redis supports Functions:', envCheck.fcallSupported, '| major &gt;= 7:', Number(envCheck.redisVersion.split('.')[0]) &gt;= 7);

    console.log('&#92;n=== 2. Load library labflow_inv &amp; inspect metadata ===');
    const libName = await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const list = await redis.call('FUNCTION', 'LIST', 'LIBRARYNAME', 'labflow_inv');
    const stats = await redis.call('FUNCTION', 'STATS');
    const engineIdx = stats.indexOf('engines');
    const luaStats = stats[engineIdx + 1][1];
    console.log('Loaded library:', libName, '| list count:', list.length, '| stats:', JSON.stringify(luaStats));

    console.log('&#92;n=== 3. FCALL write vs FCALL_RO read-only contract ===');
    await redis.set('labflow:stock:esp32', '10');
    const rem1 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '3', 'order:88');
    const peek1 = await redis.call('FCALL_RO', 'peek_kit', 1, 'labflow:stock:esp32');
    const reserved = await redis.hgetall('labflow:reserved:esp32');
    let roWriteErr = '';
    try {
      await redis.call('FCALL_RO', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '1', 'order:89');
    } catch (e) {
      roWriteErr = e.message;
    }
    let overbookErr = '';
    try {
      await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '20', 'order:90');
    } catch (e) {
      overbookErr = e.message;
    }
    console.log('After reserve 3 -&gt; remaining=%d | FCALL_RO peek=%s | reserved=%s', rem1, peek1, JSON.stringify(reserved));
    console.log('FCALL_RO on write fn:', roWriteErr);
    console.log('Overbook error:', overbookErr);

    console.log('&#92;n=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===');
    await redis.call('FUNCTION', 'LOAD', 'REPLACE', LABFLOW_INV_LIB);
    const mig = await backupAndRestoreFunctions(redis);
    const rem2 = await redis.call('FCALL', 'reserve_kit', 2, 'labflow:stock:esp32', 'labflow:reserved:esp32', '2', 'order:91');
    console.log(&#96;DUMP bytes &gt; 0: &#36;{mig.dumpBytes &gt; 0} | RESTORE: &#36;{mig.restoreReply} | FCALL after restore -&gt; remaining=&#36;{rem2}&#96;);

    console.log('&#92;n=== 5. EVAL vs Functions decision matrix ===');
    console.log('Single service, 5-line unlock:', chooseProgrammability({ sharedAcrossServices: false, supportsFunctions: true }));
    console.log('3 services sharing inventory:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: true }));
    console.log('Managed Redis without Functions:', chooseProgrammability({ sharedAcrossServices: true, supportsFunctions: false }));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Version &amp; COMMAND INFO gate (fail loud) ===
Redis supports Functions: true | major &gt;= 7: true

=== 2. Load library labflow_inv &amp; inspect metadata ===
Loaded library: labflow_inv | list count: 1 | stats: ["libraries_count",1,"functions_count",2]

=== 3. FCALL write vs FCALL_RO read-only contract ===
After reserve 3 -&gt; remaining=7 | FCALL_RO peek=7 | reserved={"order:88":"3"}
FCALL_RO on write fn: ERR Can not execute a script with write flag using *_ro command.
Overbook error: ERR_INSUFFICIENT_STOCK

=== 4. Atomic FUNCTION LOAD REPLACE + DUMP / FLUSH / RESTORE ===
DUMP bytes &gt; 0: true | RESTORE: OK | FCALL after restore -&gt; remaining=5

=== 5. EVAL vs Functions decision matrix ===
Single service, 5-line unlock: EVAL
3 services sharing inventory: REDIS_FUNCTIONS
Managed Redis without Functions: EVAL</div>

<p><strong>Lời giải Nhiệm vụ 5 (<code>05-lock-fencing-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 5 Solution: 05-lock-fencing-fixed.mjs
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export const ACQUIRE_FENCED_LUA = &#96;
local ok = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2])
if not ok then
  return 0
end
return redis.call('INCR', KEYS[2])
&#96;;

export const RELEASE_LOCK_LUA = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
&#96;;

export const EXTEND_LOCK_LUA = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('PEXPIRE', KEYS[1], ARGV[2])
end
return 0
&#96;;

export async function runWithWatchdog(redis, name, ttlMs, workFn) {
  const lockKey = &#96;labflow:lock:&#36;{name}&#96;;
  const fenceKey = &#96;labflow:lock:&#36;{name}:fence&#96;;
  const token = crypto.randomUUID();
  const fence = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, token, String(ttlMs));
  if (!fence) return { acquired: false };

  const controller = new AbortController();
  let extensions = 0;
  const intervalMs = Math.max(20, Math.floor(ttlMs / 3));
  const timer = setInterval(async () =&gt; {
    try {
      const ok = await redis.eval(EXTEND_LOCK_LUA, 1, lockKey, token, String(ttlMs));
      if (ok === 1) {
        extensions++;
      } else {
        clearInterval(timer);
        controller.abort(new Error('lock lost'));
      }
    } catch (err) {
      clearInterval(timer);
      controller.abort(err);
    }
  }, intervalMs);
  timer.unref?.();

  try {
    const value = await workFn({ fence, token, signal: controller.signal });
    return { acquired: true, fence, extensions, value };
  } finally {
    clearInterval(timer);
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).catch(() =&gt; {});
  }
}

export class FencedStore {
  constructor() {
    this.rows = new Map();
  }
  write(id, value, fence) {
    const existing = this.rows.get(id);
    if (existing &amp;&amp; existing.fence &gt;= fence) {
      return { accepted: false, reason: 'STALE_FENCE', currentFence: existing.fence };
    }
    this.rows.set(id, { value, fence });
    return { accepted: true, fence };
  }
  read(id) {
    return this.rows.get(id) ?? null;
  }
}

export async function sendNotificationIdempotent(redis, eventId) {
  const key = &#96;labflow:sent:&#36;{eventId}&#96;;
  const res = await redis.set(key, '1', 'EX', 3600, 'NX');
  if (res === 'OK') {
    return { sent: true, duplicate: false };
  }
  return { sent: false, duplicate: true };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== 1. Safe Lua release prevents stealing Worker B lock ===');
    const lockKey = 'labflow:lock:export-report';
    const fenceKey = 'labflow:lock:export-report:fence';
    const tokA = crypto.randomUUID();
    const tokB = crypto.randomUUID();
    const tokC = crypto.randomUUID();
    const fA = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokA, '160');
    await sleep(210);
    const fB = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokB, '600');
    const lateReleaseA = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokA);
    const fC = await redis.eval(ACQUIRE_FENCED_LUA, 2, lockKey, fenceKey, tokC, '600');
    const relB = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, tokB);
    console.log('fA=%d, fB=%d | late A release=%d (0=blocked) | C while B active=%d (0=blocked) | B release=%d',
      fA, fB, lateReleaseA, fC, relB);

    console.log('&#92;n=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===');
    const okRun = await runWithWatchdog(redis, 'nightly-sync', 180, async ({ fence, signal }) =&gt; {
      await sleep(290);
      return { finished: !signal.aborted, fence };
    });
    console.log('Long job with watchdog -&gt; acquired=%s, extensions&gt;=2:%s, value=%s',
      okRun.acquired, okRun.extensions &gt;= 2, JSON.stringify(okRun.value));

    let abortedReason = '';
    try {
      await runWithWatchdog(redis, 'stolen-job', 180, async ({ signal }) =&gt; {
        await redis.set('labflow:lock:stolen-job', 'other-worker-token', 'PX', 1000);
        await new Promise((resolve, reject) =&gt; {
          const t = setTimeout(resolve, 400);
          signal.addEventListener('abort', () =&gt; {
            clearTimeout(t);
            reject(signal.reason);
          });
        });
      });
    } catch (err) {
      abortedReason = err.message;
    }
    console.log('Watchdog abort on lost lock -&gt;', abortedReason);

    console.log('&#92;n=== 3. Fencing token stops stale write after GC pause ===');
    const store = new FencedStore();
    const k3 = 'labflow:lock:booking:BK-77';
    const fk3 = 'labflow:lock:booking:BK-77:fence';
    const fence1 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-A', '140');
    await sleep(190);
    const fence2 = await redis.eval(ACQUIRE_FENCED_LUA, 2, k3, fk3, 'tok-B', '600');
    const writeB = store.write('BK-77', 'approved-by-B', fence2);
    const writeA = store.write('BK-77', 'stale-overwrite-by-A', fence1);
    console.log('Worker B write (fence=%d): %s', fence2, JSON.stringify(writeB));
    console.log('Worker A stale write (fence=%d): %s', fence1, JSON.stringify(writeA));
    console.log('Final DB row INTACT:', JSON.stringify(store.read('BK-77')));

    console.log('&#92;n=== 4. Idempotency replaces lock for duplicate-safe actions ===');
    const n1 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    const n2 = await sendNotificationIdempotent(redis, 'evt-booking-901');
    console.log('Call 1:', JSON.stringify(n1), '| Call 2 (duplicate):', JSON.stringify(n2));
  } finally {
    await redis.quit();
  }
}

if (import.meta.url === &#96;file://&#36;{process.argv[1]}&#96;) {
  main().catch((err) =&gt; {
    console.error(err);
    process.exit(1);
  });
}</code></pre>
<div class="out">=== 1. Safe Lua release prevents stealing Worker B lock ===
fA=1, fB=2 | late A release=0 (0=blocked) | C while B active=0 (0=blocked) | B release=1

=== 2. Watchdog extends lock for long work AND aborts when lock is lost ===
Long job with watchdog -&gt; acquired=true, extensions&gt;=2:true, value={"finished":true,"fence":1}
Watchdog abort on lost lock -&gt; lock lost

=== 3. Fencing token stops stale write after GC pause ===
Worker B write (fence=2): {"accepted":true,"fence":2}
Worker A stale write (fence=1): {"accepted":false,"reason":"STALE_FENCE","currentFence":2}
Final DB row INTACT: {"value":"approved-by-B","fence":2}

=== 4. Idempotency replaces lock for duplicate-safe actions ===
Call 1: {"sent":true,"duplicate":false} | Call 2 (duplicate): {"sent":false,"duplicate":true}</div>

<p><strong>Lời giải Nhiệm vụ 6 (<code>06-incident-pr-audit-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 6 Incident PR Audit (Solution): 06-incident-pr-audit-fixed.mjs
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// FIX 1 (Bài 7.1): Duyệt từng cặp [err, val] trong replies
async function submitBookingBatch(redis, qtyKey, badCounterKey, orderKey) {
  const replies = await redis
    .multi()
    .decr(qtyKey)
    .incr(badCounterKey)
    .set(orderKey, 'ok')
    .exec();
  if (replies === null) return { ok: false, errors: ['ABORTED'] };
  const errors = [];
  for (let i = 0; i &lt; replies.length; i++) {
    const [err] = replies[i];
    if (err) errors.push(&#96;cmd[&#36;{i}]: &#36;{err.message}&#96;);
  }
  return { ok: errors.length === 0, errors };
}

// FIX 2 (Bài 7.2): WATCH trước khi đọc, và UNWATCH khi quyết định không ghi
async function reserveCreditsWatch(client, key, amount) {
  await client.watch(key);
  const cur = Number((await client.get(key)) ?? 0);
  if (cur &lt; amount) {
    await client.unwatch();
    return { ok: false, reason: 'INSUFFICIENT' };
  }
  const res = await client.multi().decrby(key, amount).exec();
  return res !== null ? { ok: true } : { ok: false, reason: 'CONFLICT' };
}

// FIX 3 (Bài 7.3): Khai khoá qua KEYS[1], dùng (GET or 0), trả { 1|0, tostring(val) }
const REFUND_LUA = &#96;
local cur = tonumber(redis.call('GET', KEYS[1]) or 0)
if cur &lt; 1 then
  return { 0, '0' }
end
local refund = cur * tonumber(ARGV[1])
return { 1, tostring(refund) }
&#96;;

async function computeRefundLua(redis, userId, rateFloat) {
  const key = &#96;labflow:credit:&#36;{userId}&#96;;
  return await redis.eval(REFUND_LUA, 1, key, String(rateFloat));
}

// FIX 4 (Bài 7.5): SET NX PX + INCR fence (Lua), Lua release theo token, và kiểm fence ở store
const ACQUIRE_LUA = &#96;
local ok = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2])
if not ok then return 0 end
return redis.call('INCR', KEYS[2])
&#96;;

const RELEASE_LUA = &#96;
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
&#96;;

async function acquireLock(redis, name, ttlMs) {
  const token = crypto.randomUUID();
  const fence = await redis.eval(
    ACQUIRE_LUA,
    2,
    &#96;labflow:prlock:&#36;{name}&#96;,
    &#96;labflow:prlock:&#36;{name}:fence&#96;,
    token,
    String(ttlMs)
  );
  if (!fence) return null;
  return { token, fence };
}

async function releaseLock(redis, name, token) {
  return await redis.eval(RELEASE_LUA, 1, &#96;labflow:prlock:&#36;{name}&#96;, token);
}

function writeResource(store, id, value, fence) {
  const existing = store.get(id);
  if (existing &amp;&amp; existing.fence &gt;= fence) {
    return { accepted: false, reason: 'STALE_FENCE' };
  }
  store.set(id, { value, fence });
  return { accepted: true, fence };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const peer = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb();

    await redis.set('pr:qty', '5');
    await redis.set('pr:bad', 'not-int');
    const c1 = await submitBookingBatch(redis, 'pr:qty', 'pr:bad', 'pr:order:1');
    const ok1 = c1.ok === false &amp;&amp; c1.errors.length === 1;
    console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (7.1 MULTI runtime error): ok=&#36;{c1.ok}, errors=&#36;{c1.errors.length}&#96;);
    if (ok1) passed++;

    await redis.set('pr:wallet', '10');
    await redis.set('pr:other', 'v0');
    const r2 = await reserveCreditsWatch(redis, 'pr:wallet', 99);
    await peer.incr('pr:wallet');
    const unrelated = await redis.multi().set('pr:other', 'v1').exec();
    const ok2 = r2.ok === false &amp;&amp; unrelated !== null &amp;&amp; (await redis.get('pr:other')) === 'v1';
    console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=&#36;{!r2.ok}, unrelatedCommitted=&#36;{unrelated !== null}&#96;);
    if (ok2) passed++;

    let c3Missing, c3Float;
    try {
      c3Missing = await computeRefundLua(redis, 'absent-user', 0.75);
      await redis.set('labflow:credit:u42', '5');
      c3Float = await computeRefundLua(redis, 'u42', 0.75);
    } catch (e) {
      c3Missing = e.message;
    }
    const ok3 =
      Array.isArray(c3Missing) &amp;&amp; c3Missing[0] === 0 &amp;&amp;
      Array.isArray(c3Float) &amp;&amp; c3Float[0] === 1 &amp;&amp; Number(c3Float[1]) === 3.75;
    console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (7.3 Lua types &amp; KEYS): missing=&#36;{JSON.stringify(c3Missing)}, float=&#36;{JSON.stringify(c3Float)}&#96;);
    if (ok3) passed++;

    const store = new Map();
    const lockA = await acquireLock(redis, 'job1', 120);
    await sleep(170);
    const lockB = await acquireLock(redis, 'job1', 500);
    const lateDel = await releaseLock(redis, 'job1', lockA.token);
    const holderAfterLateDel = await redis.get('labflow:prlock:job1');
    const wB = writeResource(store, 'doc1', 'fresh-from-B', lockB.fence);
    const wA = writeResource(store, 'doc1', 'stale-from-A', lockA.fence);
    const ok4 =
      lateDel === 0 &amp;&amp;
      holderAfterLateDel === lockB.token &amp;&amp;
      wB.accepted === true &amp;&amp;
      wA.accepted === false &amp;&amp;
      store.get('doc1')?.value === 'fresh-from-B';
    console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (7.5 Lua release + fence): lateDel=&#36;{lateDel}, holderIntact=&#36;{holderAfterLateDel === lockB.token}, staleRejected=&#36;{!wA.accepted}, final=&#36;{store.get('doc1')?.value}&#96;);
    if (ok4) passed++;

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
<div class="out">[PASS] Check 1 (7.1 MULTI runtime error): ok=false, errors=1
[PASS] Check 2 (7.2 WATCH UNWATCH leak): earlyReturn=true, unrelatedCommitted=true
[PASS] Check 3 (7.3 Lua types &amp; KEYS): missing=[0,"0"], float=[1,"3.75"]
[PASS] Check 4 (7.5 Lua release + fence): lateDel=0, holderIntact=true, staleRejected=true, final=fresh-from-B

AUDIT RESULT: 4/4 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Ghi bộ đệm có điều kiện theo phiên bản bằng Lua:</strong> Viết script <code>SET_IF_NEWER</code> nhận <code>KEYS[1]</code> (hash lưu <code>version</code> và <code>payload</code>) cùng <code>ARGV[1..3]</code> (<code>newVersion</code>, <code>newPayload</code>, <code>ttlSec</code>). Chỉ ghi khi <code>newVersion &gt; currentVersion</code> (hoặc khoá chưa tồn tại), trả <code>1</code> nếu ghi và <code>0</code> nếu bỏ qua. <strong>Đạt khi:</strong> Ghi phiên bản <code>5</code> rồi ghi muộn phiên bản <code>3</code> trả lần lượt <code>1</code> rồi <code>0</code>, dữ liệu vẫn giữ ở phiên bản <code>5</code>.</li>
  <li><strong>Chứng kiến cảnh script đã ghi trở nên "bất tử" với SCRIPT KILL:</strong> Trên một container Redis dùng một lần (tuyệt đối không dùng Redis chung!), chạy script Lua gọi <code>redis.call('SET', 'dirty', '1')</code> trước khi vào <code>while true do end</code>, chờ quá <code>busy-reply-threshold</code> rồi gọi <code>SCRIPT KILL</code> từ kết nối thứ hai. <strong>Đạt khi:</strong> Bạn thấy thông báo <code>UNKILLABLE Sorry the script already executed write commands against the dataset</code> rồi tắt sạch container thử nghiệm sau đó.</li>
  <li><strong>Nối mã hàng rào Redis với bảng PostgreSQL thật:</strong> Kết hợp <code>ACQUIRE_FENCED_LUA</code> ở Nhiệm vụ 5 với bảng PostgreSQL <code>lab_bookings(id TEXT PRIMARY KEY, status TEXT, fence BIGINT NOT NULL DEFAULT 0)</code> và chạy <code>UPDATE lab_bookings SET status = 'APPROVED', fence = $1 WHERE id = $2 AND fence &lt; $1</code>. <strong>Đạt khi:</strong> Lệnh của Worker B (<code>fence=2</code>) cập nhật <code>rowCount=1</code> còn lệnh muộn của Worker A (<code>fence=1</code>) chỉ khớp <code>rowCount=0</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở các đội backend Node.js/Express hay Spring Boot ngoài thực tế (như kỳ OJT sắp tới tại FPT Software), kiến thức Chương 7 xuất hiện dày đặc mỗi khi tính năng phải chạy đúng dưới lượt bấm đồng thời hoặc nhiều bản sao ứng dụng: giữ chỗ phòng/vé/tồn kho bán chớp nhoáng, bộ giới hạn tần suất dùng chung sau bộ cân bằng tải, chống chạy trùng cron job, và bảo vệ webhook thanh toán.</p>
<ul>
  <li><strong>Câu 1: "<code>MULTI/EXEC</code> của Redis có phải giao dịch ACID như PostgreSQL không? Nếu lệnh thứ 2 trên 3 bị lỗi thì sao?"</strong><br><strong>Trả lời mẫu:</strong> Không. <code>MULTI/EXEC</code> chỉ đảm bảo tính cô lập (không có lệnh của khách khác xen vào giữa), còn Redis hoàn toàn không có quay lui. Lỗi cú pháp/sai số tham số lúc xếp hàng huỷ cả khối với <code>EXECABORT</code>, nhưng lỗi sai kiểu lúc chạy (ví dụ <code>WRONGTYPE</code> hay <code>INCR</code> lên chữ) chỉ làm hỏng đúng lệnh đó trong khi lệnh 1 và 3 vẫn chạy xong. Phải luôn duyệt mảng kết quả để kiểm lỗi từng phần tử, và khi cần đọc-rồi-rẽ-nhánh phải chuyển sang <code>WATCH</code> hoặc Lua.</li>
  <li><strong>Câu 2: "Khi nào bạn chọn <code>WATCH</code>, khi nào chọn Lua, khi nào chọn Redis Functions?"</strong><br><strong>Trả lời mẫu:</strong> Trước tiên kiểm xem một lệnh nguyên tử đơn (<code>SET NX</code>, <code>INCR</code>, <code>ZADD GT</code>) đã đủ chưa. Chỉ dùng <code>WATCH</code> cho khoá ít tranh chấp (nhớ <code>WATCH</code> trước khi đọc và <code>UNWATCH</code> khi thoát sớm). Khi gặp khoá nóng, <code>WATCH</code> bị khuếch đại thử lại nặng — chuyển sang script Lua ngắn (1 vòng mạng, 0 thử lại, khai mọi khoá trong <code>KEYS</code>). Chọn Redis Functions thay cho <code>EVAL</code> khi nhiều dịch vụ cùng phụ thuộc vào một bộ logic, cần triển khai có tên/phiên bản và tồn tại lâu dài trong RDB qua các lần chuyển đổi (sau khi đã kiểm Redis hỗ trợ 7.0+).</li>
  <li><strong>Câu 3: "Vì sao khoá phân tán trên Redis (kể cả Redlock) không đủ để bảo đảm tính đúng đắn cho số dư tiền?"</strong><br><strong>Trả lời mẫu:</strong> Mọi khoá có TTL đều là hợp đồng thuê dựa trên đồng hồ treo tường, không phải loại trừ lẫn nhau tuyệt đối. Nếu Worker A dính nhịp dừng GC hoặc treo máy ảo lâu hơn TTL, khoá tự hết hạn, Worker B lấy được khoá, rồi A tỉnh dậy tưởng mình vẫn giữ khoá — cả hai cùng nằm trong vùng tới hạn. Hãy dùng khoá cho hiệu quả (kèm <code>SET NX PX</code>, nhả bằng Lua kiểm token và watchdog tự dừng khi gia hạn trả <code>0</code>), còn tính đúng đắn phải đặt ở kho lưu trữ đích bằng mã hàng rào (<code>WHERE fence &lt; $1</code>), ràng buộc <code>UNIQUE</code> hoặc khoá chống trùng lặp-lại-vô-hại.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">MULTI / EXEC / DISCARD (Hàng đợi cô lập / thực thi / huỷ)</span><span class="v">Xếp hàng các lệnh trên một kết nối rồi chạy liền không xen kẽ (hoặc vứt bỏ), tuyệt đối không có quay lui.</span></div>
  <div class="kv"><span class="k">EXECABORT vs Runtime error (Lỗi xếp hàng vs lỗi lúc chạy)</span><span class="v">Lỗi cú pháp/số tham số lúc xếp hàng huỷ cả khối; lỗi kiểu lúc chạy chỉ hỏng một ô và để lại trạng thái nửa vời.</span></div>
  <div class="kv"><span class="k">WATCH / UNWATCH (Canh / bỏ canh lạc quan)</span><span class="v">So-sánh-rồi-tráo không khoá: huỷ <code>EXEC</code> bằng <code>null</code> nếu khoá đổi; bắt buộc <code>UNWATCH</code> khi thoát sớm.</span></div>
  <div class="kv"><span class="k">EVAL / EVALSHA / NOSCRIPT (Chạy Lua theo thân / mã băm)</span><span class="v">Chạy vùng tới hạn Lua ngay trên máy chủ; nhớ đệm SHA và lùi về <code>EVAL</code> khi kho script bị xoá.</span></div>
  <div class="kv"><span class="k">KEYS vs ARGV (Danh sách khoá vs tham số dữ liệu)</span><span class="v">Mọi khoá đụng tới phải khai trong <code>KEYS</code> (đánh số từ 1) để định tuyến Cluster; dữ liệu động truyền qua <code>ARGV</code> dạng chuỗi.</span></div>
  <div class="kv"><span class="k">Redis Functions (Thư viện hàm bền vững)</span><span class="v">Thư viện Lua có tên sống trong RDB và nhân bản (từ Redis 7.0), nhận <code>(keys, args)</code> và hỗ trợ cờ <code>no-writes</code> cho <code>FCALL_RO</code>.</span></div>
  <div class="kv"><span class="k">Fencing token (Mã hàng rào tăng đơn điệu)</span><span class="v">Con số tăng dần cấp mỗi lần giành khoá để kho dữ liệu đích từ chối mọi lượt ghi cũ từ tiến trình bị tạm dừng.</span></div>
  <div class="kv"><span class="k">Idempotency (Tính lặp-lại-vô-hại)</span><span class="v">Thiết kế thao tác (<code>SET NX EX</code> theo sự kiện, ràng buộc <code>UNIQUE</code>, <code>UPDATE</code> có điều kiện) sao cho chạy hai lần vẫn ra đúng một trạng thái an toàn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>MULTI/EXEC</code> chỉ cho tính cô lập, không quay lui — luôn duyệt từng cặp <code>[err, val]</code>, dùng <code>pipeline()</code> cho các lệnh đọc độc lập, và chuyển logic có điều kiện sang <code>WATCH</code> hoặc Lua.</li>
  <li><code>WATCH</code> chỉ hợp khi tranh chấp thấp (luôn <code>WATCH</code> trước khi đọc và <code>UNWATCH</code> khi thoát sớm); trên khoá nóng, hãy chuyển sang một lệnh nguyên tử hoặc Lua để dứt điểm khuếch đại thử lại.</li>
  <li>Giữ script Lua ngắn, khai đủ khoá trong <code>KEYS</code>, tuân thủ trọn năm luật chuyển đổi kiểu (<code>tostring</code>, <code>1/0</code>, <code>or 0</code>, <code>tonumber</code>, <code>table.insert</code>), tự phục hồi <code>NOSCRIPT</code> và nắm rõ giới hạn của <code>SCRIPT KILL</code>.</li>
  <li>Nâng logic dùng chung nhiều dịch vụ lên Redis Functions (<code>#!lua name=...</code>, cờ <code>no-writes</code>, <code>FUNCTION LOAD REPLACE</code>, <code>DUMP/RESTORE</code>) kèm chốt kiểm phiên bản 7.0+ hỏng thật to.</li>
  <li>Coi mọi khoá phân tán trên Redis là hợp đồng thuê tối ưu hiệu quả (<code>SET NX PX</code> + Lua nhả theo token + watchdog tự dừng) và neo tính đúng đắn bằng mã hàng rào hoặc tính lặp-lại-vô-hại.</li>
</ul>
<p><strong>Dọn dẹp sau khi làm xong:</strong> xoá container riêng của Lab 7 để giải phóng cổng <code>6379</code> cho các lab sau:</p>
<pre><code class="language-bash">docker rm -f lab7-redis</code></pre>
<a class="link-card" href="https://redis.io/docs/latest/develop/interact/programmability/eval-intro/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Scripting with Lua</span><span class="lc-sub">Tài liệu gốc về EVAL, quy tắc định tuyến KEYS/ARGV trong Cluster, bảng chuyển đổi kiểu Lua&harr;Redis, bộ nhớ đệm script và chế độ chỉ đọc.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Bảng tra cứu lệnh Redis chính thức</span><span class="lc-sub">Đặc tả đầy đủ của MULTI, EXEC, DISCARD, WATCH, UNWATCH, EVALSHA, SCRIPT KILL, FUNCTION LOAD/DUMP/RESTORE, FCALL và SET NX PX.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis — Thư viện khách Redis cho Node.js</span><span class="lc-sub">Tài liệu chính thức cho multi(), pipeline(), callBuffer() sao lưu nhị phân, script Lua tuỳ biến và quản lý kết nối trong Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tra cứu crypto.randomUUID(), AbortController/AbortSignal dùng cho watchdog gia hạn khoá, và hàm đo thời gian performance.now().</span></span>
</a>
</div>
`,
};
