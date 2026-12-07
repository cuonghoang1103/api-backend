/**
 * redis — 🧪 Lab 6 — LabFlow caching: invalidation, stampede, consistency & metrics / 🧪 Lab 6 — Bộ đệm LabFlow: đẩy khoá cũ, chống giẫm đạp, nhất quán và đo hiệu quả
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-6.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-6/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — LabFlow caching: invalidation, stampede, consistency & metrics|||🧪 Lab 6 — Bộ đệm LabFlow: đẩy khoá cũ, chống giẫm đạp, nhất quán và đo hiệu quả",
  slug: "rd-lab-6",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán bộ đệm thực chiến chương 6 trên Redis thật và ioredis cho LabFlow: nâng cấp cache-aside năm dòng (try/catch suy giảm an toàn, đệm dấu hiệu rỗng, rắc nhiễu TTL, chọn đúng tầng DTO và chọn khuôn), làm chủ 5 chiến lược đẩy khoá cũ kèm bộ đệm danh sách suy ra và RESP3 CLIENT TRACKING, chống giẫm đạp bằng Single-flight + Lua nhả khoá an toàn + XFetch + Stale-While-Revalidate, trị cuộc đua nhất quán CSDL-Redis cùng lỗi đọc-thấy-cái-mình-vừa-ghi do độ trễ bản sao, đo khối việc tránh được (Work Avoided) cùng SLOWLOG/LATENCY LATEST, và kiểm toán 4 lỗi ẩn trong một PR sự cố lúc 2 giờ sáng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lab 6 · Caching, Invalidation, Stampede, Consistency &amp; Metrics</span>
<h2>Build a resilient LabFlow caching layer: safe invalidation, stampede defense, consistency, and real metrics</h2>
<p class="lead">Two days before LabFlow's campus lab-booking rush, a naive 5-line Redis cache in front of PostgreSQL breaks staging in six painful ways: a brief Redis outage turns into HTTP 500 errors; a bot scraping missing room IDs punches straight through to PostgreSQL; <code>FLUSHDB</code> logs out every active student while derived building lists stay stale; 60 concurrent misses on an expired homepage trigger 60 identical queries while a plain <code>DEL</code> steals another worker's lock; a delete-then-update handler plus read-replica lag poisons profiles for 5 minutes; and an 83.8% global hit rate hides a failing 20% room cache. In this hands-on lab you reproduce every failure on real Redis and ship the production fixes.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, and <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, your team operates <strong>LabFlow</strong> (the SWP391 campus lab booking and IoT equipment lending platform) on a shared 6 GB RAM VPS alongside Next.js, Express, and PostgreSQL. Staging load tests and QA open six urgent tickets right before launch:</p>
<ul>
  <li><strong>Naive 5-line cache-aside breaks on edge cases:</strong> Unwrapped <code>redis.get()</code> calls turn a Redis blip into HTTP 500 instead of degrading to PostgreSQL; missing IDs (<code>/api/labs/999001</code>) never get cached so bots cause 100% database penetration; warmed keys all share one identical TTL; and caching the cheap 4 ms database row still pays 37 ms to assemble permissions and the DTO on every hit (<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Lesson 6.1</a>).</li>
  <li><strong>Invalidation messes &amp; derived list caches:</strong> Updating room 42 deletes only <code>labflow:room:42</code>, leaving <code>labflow:building:A:page:1</code> and search results stale; a tag set expires <em>before</em> the pages it tracks; and the deploy "clear cache" script runs <code>FLUSHDB</code>, wiping active student sessions and login rate limits (<a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Lesson 6.2</a>).</li>
  <li><strong>Cache stampede &amp; broken lock release:</strong> When <code>labflow:hot:homepage</code> expires, 60 concurrent requests hit the database simultaneously with 60 identical queries; and a single-flight lock released via plain <code>DEL</code> deletes another worker's active lock after a slow recompute (<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Lesson 6.3</a>).</li>
  <li><strong>Cache-DB consistency races &amp; replica lag:</strong> A delete-then-update handler lets concurrent readers re-cache old prices; two concurrent writers using update-DB-then-update-cache overwrite newer data with older data; a slow reader survives even write-then-delete; and students who edit their own bio still see their old bio because a lagging read replica poisons Redis (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Lesson 6.4</a>).</li>
  <li><strong>Vanity hit ratios &amp; hidden slow commands:</strong> The team celebrates an 83.8% global <code>INFO stats</code> hit rate while session hits mask a 20% room-detail cache, two keys leak with no TTL, someone optimizes a 99% cache on a 0.5 ms lookup instead of a 60% cache on a 120 ms aggregation, and a hidden <code>HGETALL</code> stalls the event loop (<a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Lesson 6.5</a>).</li>
  <li><strong>2 AM mystery PR audit:</strong> A teammate opens an unannotated PR bundling four silent Chapter 6 bugs that pass tiny smoke tests. You must diagnose each against live Redis and turn <code>0/4 passed</code> into <code>4/4 passed</code>.</li>
</ul>
<p><strong>Estimated time:</strong> 75–100 minutes. This lab drills all five lessons of Chapter 6: <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">6.1 Four caching patterns</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">6.2 Five invalidation strategies</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3 Stampede defense</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">6.4 Cache-DB consistency</a>, and <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">6.5 Measuring cache effectiveness</a>.</p>

<div class="callout ok"><p><strong>Everyday analogy — the mini-fridge next to the kitchen stove.</strong> Redis is a <strong>mini-fridge beside the stove</strong>: grabbing a prepped dish takes milliseconds, capacity is tight, and if the power cuts out the fridge empties while the main pantry (PostgreSQL) still holds every ingredient. <strong>TTL</strong> is the expiry date printed on each lunchbox. <strong>Jitter</strong> means not cooking 500 lunchboxes at the exact same minute so they do not all spoil together. A <strong>stampede</strong> is 200 hungry guests spotting an empty fridge shelf and all rushing the chef at once to cook the exact same bowl of pho. <strong>Surrogate-key tags</strong> are a sticky note on the fridge door listing which three pots to toss whenever the broth recipe changes. <strong>Namespace generation</strong> is flipping the menu board from "Menu v12" to "Menu v13" so old boxes quietly expire without pulling the restaurant's main circuit breaker (<code>FLUSHDB</code>). And <strong>cache penetration</strong> is a prankster repeatedly ordering dishes not on the menu, forcing the chef to walk to the pantry every single time.</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> cuongthai.com runs Next.js, Express, PostgreSQL, and Redis on a single 6 GB RAM VPS behind Cloudflare and nginx. Because student sessions, AI question rate-limit counters, and read caches share that Redis instance, running <code>FLUSHDB</code> during a deploy would log out learners and reset anti-spam limits — making namespace generation bumps and scoped <code>UNLINK</code> essential. Furthermore, Cloudflare cuts any request exceeding ~100–125 seconds with a <code>524</code> timeout: an unmitigated cache stampede piling up database queries can push slow endpoints straight over that cliff.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Patterns (6.1)</span><span class="lz-v">Production cache-aside: <code>try/catch</code> graceful degrade + <code>"__NULL__"</code> sentinel + upward TTL jitter + DTO-layer caching + 4-pattern selector</span></div>
  <div class="lz-layer"><span class="lz-k">Invalidation (6.2)</span><span class="lz-v">TTL safety net &rarr; <code>UNLINK</code> on write &rarr; versioned keys (<code>INCR</code>) &rarr; surrogate tags (tag TTL &gt; page TTL) &rarr; namespace generation + RESP3 <code>CLIENT TRACKING</code></span></div>
  <div class="lz-layer"><span class="lz-k">Stampede (6.3)</span><span class="lz-v">Jitter (synchronized expiry) + Single-flight <code>SET NX EX</code> &amp; Lua token release + XFetch early recompute + Stale-While-Revalidate (SWR)</span></div>
  <div class="lz-layer"><span class="lz-k">Consistency (6.4)</span><span class="lz-v">Write DB first then <code>UNLINK</code> + delayed double <code>UNLINK</code> for T0&rarr;T3 slow reader + primary pinning (<code>pin:user:&lt;id&gt;</code>) for replica lag + CDC trade-offs</span></div>
  <div class="lz-layer"><span class="lz-k">Metrics (6.5)</span><span class="lz-v">Two-sample <code>INFO stats</code> delta + <code>INFO keyspace</code> no-TTL audit + per-cache <code>Work Avoided</code> + <code>SLOWLOG</code> / <code>commandstats</code> / <code>LATENCY LATEST</code></span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can say:</p>
<ul>
  <li>I can harden a 5-line cache-aside wrapper with graceful <code>try/catch</code> degradation, short-TTL null-sentinel caching, upward TTL jitter, and DTO-layer caching, and pick honestly among cache-aside, read-through, write-through, and write-behind.</li>
  <li>I can apply all five invalidation strategies from Lesson 6.2 — TTL safety net, non-blocking <code>UNLINK</code>, <code>O(1)</code> versioned keys, surrogate-key tags (with tag TTL strictly exceeding page TTL and single variadic <code>UNLINK</code>), and namespace generation bumps replacing <code>FLUSHDB</code>/<code>KEYS *</code> — plus verify RESP3 <code>CLIENT TRACKING</code>.</li>
  <li>I can defend hot keys against stampedes using Single-flight locks with token-checked Lua release (avoiding the plain-<code>DEL</code> lock theft bug), XFetch probabilistic early recomputation, and Stale-While-Revalidate (soft <code>staleAt</code> + hard <code>EX</code>).</li>
  <li>I can prove why write-DB-then-<code>UNLINK</code> beats delete-then-update and update-DB-then-update-cache, narrow the surviving T0&rarr;T3 slow-reader race with delayed double <code>UNLINK</code>, and fix read-your-own-writes under read-replica lag using primary pinning.</li>
  <li>I can unmask misleading global <code>INFO stats</code> hit ratios with per-cache counters, justify a cache using <strong>Work Avoided</strong> rather than raw hit rate, detect no-TTL key leaks via <code>INFO keyspace</code>, pinpoint slow commands with <code>SLOWLOG</code> and <code>LATENCY LATEST</code>, and audit a broken PR at 2 AM.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All five incident scripts (<code>01-cache-aside-buggy.mjs</code>, <code>02-invalidation-buggy.mjs</code>, <code>03-stampede-buggy.mjs</code>, <code>04-consistency-buggy.mjs</code>, <code>06-incident-pr-audit.mjs</code>) reproduce their documented failures; all six solution/audit scripts exit with code <code>0</code> against local Redis 7.4+; Task 1 degrades cleanly on Redis outage, drops missing-ID <code>dbReads</code> from <code>15</code> to <code>5</code>, spreads 10 TTLs inside <code>[300..360]</code>, and matches <code>4/4</code> patterns; Task 2 invalidates derived pages via <code>INCR</code> version and a single multi-key tag <code>UNLINK</code>, preserves <code>session</code> and <code>rateLimit</code> across a generation bump, and prints <code>flags on</code> in <code>CLIENT TRACKINGINFO</code>; Task 3 collapses <code>60</code> concurrent misses into <code>dbQueries=1</code>, rejects Worker 1's late Lua release (<code>0</code>), refreshes early via XFetch (<code>gen=2</code>), and serves stale immediately via SWR; Task 4 keeps concurrent writers consistent, catches T3 stale write-back with delayed 2nd <code>UNLINK</code> (<code>OPEN</code> &rarr; <code>null</code>), and returns <code>source=primary-pinned</code> without poisoning Redis; Task 5 exposes the <code>20%</code> room cache hidden behind an <code>83.8%</code> global rate, ranks <code>Cache B</code> as winner by <code>Work Avoided</code>, finds <code>keysWithoutTTL=2</code>, and names <code>hgetall</code> + <code>labflow-api-worker</code> in <code>SLOWLOG</code>; and Task 6 turns <code>0/4 passed</code> into <code>4/4 passed</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+, <code>redis-cli</code>, and Redis 7.4+ (or 8.x). All commands used in this lab exist in Redis 7.4+ (and <code>CLIENT TRACKING</code> has existed since Redis 6.0). The Docker command below launches a <strong>dedicated</strong> <code>redis:7.4-alpine</code> container on port <code>6390</code> so it never touches your existing Redis on <code>6379</code>; the <code>.out</code> snapshots in this lab were captured verbatim on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1) — so <strong>your millisecond/microsecond timings and random jitter values will differ</strong>, and every "Done when" check relies only on stable invariants.</p>
<div class="callout warn"><p><strong>Warning — every script wipes the connected Redis DB:</strong> Every incident, starter, and solution script in this lab calls <code>FLUSHDB</code> at startup so each run starts from a clean slate. <strong>Never point <code>REDIS_PORT</code> at a shared Redis instance</strong> holding Lab 1–5 data or real application sessions — always run against the isolated <code>lab6-redis</code> container on port <code>6390</code>.</p></div>
<pre><code class="language-bash"># 1. Start a DEDICATED Redis 7.4+ container for Lab 6 on port 6390 (bound strictly to 127.0.0.1)
docker run -d --name lab6-redis -p 127.0.0.1:6390:6379 redis:7.4-alpine

# Verify connectivity on port 6390
redis-cli -p 6390 PING

# 2. Create the lab workspace and install ioredis
mkdir -p lab-redis-ch6 &amp;&amp; cd lab-redis-ch6
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis

# Optional: make REDIS_PORT=6390 explicit in your shell (scripts also default to 6390)
export REDIS_PORT=6390</code></pre>
<p><em>Note on ports, files &amp; outputs:</em> Every script connects to <code>127.0.0.1:6390</code> by default (override via <code>REDIS_PORT</code>), so pass <code>-p 6390</code> when running <code>redis-cli</code>. Every incident script and starter skeleton (including <code>main()</code> and all test cases) is printed verbatim in the Tasks section below — copy and save each file into <code>lab-redis-ch6/</code> before running. All <code>.out</code> blocks below were captured verbatim from live runs against isolated temporary Redis 8.2.2 instances.</p>
<pre><code class="language-bash"># Useful redis-cli inspection commands during this lab (always pass -p 6390 for lab6-redis)
redis-cli -p 6390 INFO stats | grep -E "keyspace_hits|keyspace_misses|expired_keys|evicted_keys"
redis-cli -p 6390 INFO keyspace
redis-cli -p 6390 INFO commandstats | grep -E "cmdstat_get|cmdstat_hgetall"
redis-cli -p 6390 SLOWLOG GET 5
redis-cli -p 6390 LATENCY LATEST

# For RESP3 client-side tracking, run inside ONE interactive session
# (a one-shot 'redis-cli -p 6390 -3 CLIENT TRACKING ON' disconnects immediately and shows nothing):
redis-cli -p 6390 -3
# Inside the prompt, type in order:
#   CLIENT TRACKING ON
#   GET labflow:room:42
#   CLIENT TRACKINGINFO</code></pre>

<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch6/
├── package.json                       ("type": "module", dependency: "ioredis")
├── 01-cache-aside-buggy.mjs           (Task 1 incident — 500 on outage, penetration, no jitter, wrong layer)
├── 01-cache-aside-fixed.mjs           (Task 1 starter skeleton — TODOs 1–4)
├── 02-invalidation-buggy.mjs          (Task 2 incident — stale lists, tag TTL &lt; page TTL, FLUSHDB disaster)
├── 02-invalidation-fixed.mjs          (Task 2 starter skeleton — TODOs 1–4 + RESP3 CLIENT TRACKING)
├── 03-stampede-buggy.mjs              (Task 3 incident — 60-miss hot-key stampede &amp; plain-DEL lock theft)
├── 03-stampede-fixed.mjs              (Task 3 starter skeleton — Single-flight Lua, XFetch, SWR)
├── 04-consistency-buggy.mjs           (Task 4 incident — 4 write-order &amp; replica-lag consistency bugs)
├── 04-consistency-fixed.mjs           (Task 4 starter skeleton — write-then-UNLINK, double delete, primary pin)
├── 05-metrics-slowlog.mjs             (Task 5 starter skeleton — INFO delta, Work Avoided, SLOWLOG &amp; LATENCY)
└── 06-incident-pr-audit.mjs           (Task 6 2 AM PR audit — diagnose &amp; fix 4 silent Chapter 6 bugs)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch6/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-6 starter kit (10 starter files)
# Run this inside the lab-redis-ch6/ folder you created above

cat &gt; 01-cache-aside-buggy.mjs &lt;&lt;'EOF'
// Task 1 Incident: 01-cache-aside-buggy.mjs
// Reproduces 4 real-world failures of a naive 5-line cache-aside in LabFlow:
//   (1) Redis outage throws unhandled error -&gt; HTTP 500 instead of degrading to DB
//   (2) Missing IDs (/api/labs/999001..999020) are never cached -&gt; 100% DB penetration
//   (3) Fixed TTL without jitter -&gt; all warmed keys share the exact same expiry
//   (4) Caching the wrong layer (cheap 2 ms row) while repeating 45 ms DTO/permission assembly
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function dbFindRoom(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4));
  return FAKE_DB.get(id) ?? null;
}

async function assembleRoomDto(row) {
  // Simulates permission checks + schedule join + formatting (~35 ms)
  await new Promise((r) =&gt; setTimeout(r, 35));
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

// Naive 5-line cache-aside (missing try/catch, null caching, and jitter)
async function getRoomNaive(redis, id) {
  const key = &#96;labflow:room:&#36;{id}&#96;;
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const row = await dbFindRoom(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Redis outage turns into HTTP 500 (no try/catch degrade) ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25, // nothing listens here
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      await getRoomNaive(deadRedis, 101);
      console.log('Returned room successfully');
    } catch (err) {
      console.log(&#96;HTTP 500! Unhandled Redis error: &#36;{err.message}&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Bug 2: Bot scraping non-existent IDs (cache penetration) ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomNaive(redis, id);
      }
    }
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (expected &lt;= 5 if nulls were cached!)&#96;);

    console.log('&#92;n=== Bug 3: Uniform TTL without jitter ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 5; i++) {
      pipe.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', 300);
    }
    await pipe.exec();
    const ttls = await Promise.all([1, 2, 3, 4, 5].map((i) =&gt; redis.ttl(&#96;labflow:warm:&#36;{i}&#96;)));
    console.log(&#96;TTLs of 5 warmed keys: [&#36;{ttls.join(', ')}] (distinct=&#36;{new Set(ttls).size} -&gt; all expire together!)&#96;);

    console.log('&#92;n=== Bug 4: Caching the cheap DB row instead of the assembled DTO ===');
    await getRoomNaive(redis, 101); // warm row cache
    const t0 = performance.now();
    const cachedRow = await getRoomNaive(redis, 101);
    const dto = await assembleRoomDto(cachedRow);
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;Row cache HIT, still paid &#36;{elapsedMs} ms to assemble DTO ("&#36;{dto.summary}")!&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-cache-aside-fixed.mjs &lt;&lt;'EOF'
// Task 1 Starter: 01-cache-aside-fixed.mjs
// Complete TODO 1-4 to build a production-grade cache-aside wrapper for LabFlow:
//   TODO 1: Wrap Redis GET/SET in try/catch so an unreachable Redis degrades to a DB miss
//   TODO 2: Cache missing IDs using a sentinel value ("__NULL__") with short TTL (30s)
//   TODO 3: Add upward TTL jitter (+0..20% of base TTL) inside ttlWithJitter()
//   TODO 4: Cache the assembled DTO (highest user-independent layer) + implement chooseCachePattern()
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const NULL_SENTINEL = '__NULL__';

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function loadRoomDto(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4)); // DB row lookup
  const row = FAKE_DB.get(id);
  if (!row) return null;
  await new Promise((r) =&gt; setTimeout(r, 35)); // DTO assembly
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

function ttlWithJitter(baseSec) {
  // TODO 3: Return baseSec + random integer in [0, Math.ceil(baseSec * 0.2)]
  //         (jitter UPWARD from the minimum acceptable TTL, never downward!)
  return baseSec;
}

async function getRoomDtoSafe(redis, id, baseTtl = 300) {
  const key = &#96;labflow:room:dto:&#36;{id}&#96;;

  // TODO 1: Read from Redis inside try/catch. On Redis error, treat as miss (raw = null) and continue!
  // TODO 2: If raw === NULL_SENTINEL, return null immediately without hitting DB.
  //         If raw !== null, return JSON.parse(raw).
  //         On miss, call loadRoomDto(id).
  //         If result is null, store NULL_SENTINEL with EX 30 (inside try/catch).
  //         Otherwise store JSON.stringify(result) with EX ttlWithJitter(baseTtl) (inside try/catch).
  void redis;
  void baseTtl;
  void key;
  throw new Error('TODO 1-3: implement getRoomDtoSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.lossAcceptable=false] - true for lossy counters/analytics -&gt; 'write-behind'
 * @param {boolean} [opts.staleUnacceptable=false] - true for fees/quotas/roles -&gt; 'write-through'
 * @param {boolean} [opts.manyCallSitesNeedUniformPolicy=false] - true for shared catalog -&gt; 'read-through'
 * @returns {'cache-aside' | 'read-through' | 'write-through' | 'write-behind'}
 */
function chooseCachePattern({
  lossAcceptable = false,
  staleUnacceptable = false,
  manyCallSitesNeedUniformPolicy = false,
} = {}) {
  // TODO 4: Return 'write-behind' | 'write-through' | 'read-through' | 'cache-aside'
  void lossAcceptable;
  void staleUnacceptable;
  void manyCallSitesNeedUniformPolicy;
  throw new Error('TODO 4: implement chooseCachePattern()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Graceful degradation when Redis is down ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      const degraded = await getRoomDtoSafe(deadRedis, 101);
      console.log(&#96;Redis down -&gt; degraded cleanly to DB: "&#36;{degraded.summary}"&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Fix 2: Null-sentinel caching blocks penetration ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomDtoSafe(redis, id);
      }
    }
    const sentinelVal = await redis.get('labflow:room:dto:999001');
    const sentinelTtl = await redis.ttl('labflow:room:dto:999001');
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (sentinel="&#36;{sentinelVal}", ttl=&#36;{sentinelTtl}s)&#96;);

    console.log('&#92;n=== Fix 3: Upward TTL jitter + Cache warming ===');
    const ttls = [];
    for (let i = 1; i &lt;= 10; i++) {
      await redis.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', ttlWithJitter(300));
      ttls.push(await redis.ttl(&#96;labflow:warm:&#36;{i}&#96;));
    }
    console.log(&#96;10 warmed keys TTLs: min=&#36;{Math.min(...ttls)}s, max=&#36;{Math.max(...ttls)}s, distinct=&#36;{new Set(ttls).size} (all in [300..360])&#96;);

    console.log('&#92;n=== Fix 4: DTO-layer caching + Pattern decision matrix ===');
    dbReads = 0;
    const tMiss0 = performance.now();
    const first = await getRoomDtoSafe(redis, 101);
    const missMs = (performance.now() - tMiss0).toFixed(1);

    const tHit0 = performance.now();
    const second = await getRoomDtoSafe(redis, 101);
    const hitMs = (performance.now() - tHit0).toFixed(2);
    console.log(&#96;DTO MISS: &#36;{missMs} ms | DTO HIT: &#36;{hitMs} ms | dbReads=&#36;{dbReads} | same=&#36;{first.summary === second.summary}&#96;);

    const cases = [
      { name: 'Lab room detail page', opts: {}, expected: 'cache-aside' },
      { name: 'Shared catalog across 12 services', opts: { manyCallSitesNeedUniformPolicy: true }, expected: 'read-through' },
      { name: 'Equipment deposit fee &amp; access role', opts: { staleUnacceptable: true }, expected: 'write-through' },
      { name: 'Room view counter &amp; last-seen ping', opts: { lossAcceptable: true }, expected: 'write-behind' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseCachePattern(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Pattern selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 02-invalidation-buggy.mjs &lt;&lt;'EOF'
// Task 2 Incident: 02-invalidation-buggy.mjs
// Reproduces 3 painful cache invalidation bugs in LabFlow:
//   (1) Updating room:42 deletes only the entity key -&gt; derived building list &amp; search cache stay STALE
//   (2) Tag set expires BEFORE the cached pages (tag TTL 60s &lt; page TTL 600s) -&gt; pages become un-invalidatable
//   (3) Deploy "clear cache" runs FLUSHDB -&gt; wipes active student sessions &amp; rate-limit counters!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Deleting only the entity leaves derived list caches STALE ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 600);
    await redis.set('labflow:building:A:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    await redis.set('labflow:search:iot:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);

    // Room 42 seats updated in DB to 18; naive code only deletes labflow:room:42
    await redis.del('labflow:room:42');
    const entity = await redis.get('labflow:room:42');
    const buildingPage = await redis.get('labflow:building:A:page:1');
    const searchPage = await redis.get('labflow:search:iot:page:1');
    console.log(&#96;Entity after DEL:        &#36;{entity}&#96;);
    console.log(&#96;Building list (STALE!):  &#36;{buildingPage}&#96;);
    console.log(&#96;Search result (STALE!):  &#36;{searchPage}&#96;);

    console.log('&#92;n=== Bug 2: Tag set TTL shorter than page TTL ===');
    await redis.set('labflow:page:home', JSON.stringify({ featuredSeats: 30 }), 'EX', 600);
    await redis.sadd('labflow:tag:room:42', 'labflow:page:home');
    await redis.pexpire('labflow:tag:room:42', 80); // shorter than page TTL!
    await new Promise((r) =&gt; setTimeout(r, 120));
    const tagMembers = await redis.smembers('labflow:tag:room:42');
    const orphanPage = await redis.get('labflow:page:home');
    console.log(&#96;Tag members after 120ms: [&#36;{tagMembers.join(', ')}] (tag already expired!)&#96;);
    console.log(&#96;Page still cached &amp; un-invalidatable: &#36;{orphanPage}&#96;);

    console.log('&#92;n=== Bug 3: FLUSHDB wipes sessions &amp; rate-limit counters along with cache ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:room:42', JSON.stringify({ v: 1 }), 'EX', 300);
    console.log(&#96;Before FLUSHDB -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    await redis.flushdb();
    console.log(&#96;After FLUSHDB  -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')} (ALL STUDENTS LOGGED OUT!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-invalidation-fixed.mjs &lt;&lt;'EOF'
// Task 2 Starter: 02-invalidation-fixed.mjs
// Complete TODO 1-4 covering Lesson 6.2's 5 invalidation strategies + RESP3 CLIENT TRACKING:
//   TODO 1: Strategy 2 (delete-on-write with UNLINK, not DEL) + TTL safety net
//   TODO 2: Strategy 3 (versioned keys via INCR building:A:v) for O(1) group invalidation
//   TODO 3: Strategy 4 (surrogate-key tags: tag TTL &gt; page TTL, single multi-key UNLINK)
//   TODO 4: Strategy 5 (namespace generation INCR labflow:cache:gen) replacing FLUSHDB + SCAN cleanup
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function invalidateByTag(redis, tagKey) {
  // TODO 3: Read tag members via SMEMBERS; if non-empty, UNLINK all member keys AND tagKey in ONE UNLINK call!
  // Return the number of keys unlinked (0 if empty).
  void redis;
  void tagKey;
  throw new Error('TODO 3: implement invalidateByTag()');
}

async function scanGenerationKeys(redis, gen) {
  // TODO 4a: Use cursor-based SCAN MATCH &#96;labflow:cache:g&#36;{gen}:*&#96; COUNT 200 (never KEYS *)
  // Return the sorted list of matching keys.
  void redis;
  void gen;
  throw new Error('TODO 4a: implement scanGenerationKeys()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 300);
    const ttlBefore = await redis.ttl('labflow:room:42');
    // TODO 1: Replace 0 with non-blocking UNLINK (not DEL) on 'labflow:room:42'
    const unlinked = 0;
    console.log(&#96;room:42 ttlBefore=&#36;{ttlBefore}s -&gt; UNLINK removed=&#36;{unlinked}, exists=&#36;{await redis.exists('labflow:room:42')}&#96;);

    console.log('&#92;n=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===');
    await redis.set('labflow:building:A:v', '7');
    await redis.set('labflow:building:A:v7:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    // TODO 2: Bump 'labflow:building:A:v' with INCR so v7 becomes an orphan with its own TTL
    const newVer = 7;
    const oldStillExists = await redis.exists('labflow:building:A:v7:page:1');
    const oldTtl = await redis.ttl('labflow:building:A:v7:page:1');
    const newKeyVal = await redis.get(&#96;labflow:building:A:v&#36;{newVer}:page:1&#96;);
    console.log(&#96;INCR building:A:v -&gt; v&#36;{newVer} | new key=&#36;{newKeyVal} (miss -&gt; reloads fresh) | orphan v7 exists=&#36;{oldStillExists} (self-expires in &#36;{oldTtl}s)&#96;);

    console.log('&#92;n=== Strategy 4: Surrogate-key tags for irregular derived pages ===');
    const pages = ['labflow:page:home', 'labflow:building:A:page:1', 'labflow:search:iot:page:1'];
    const tagKey = 'labflow:tag:room:42';
    const pipe = redis.pipeline();
    for (const p of pages) pipe.set(p, JSON.stringify({ room42Seats: 30 }), 'EX', 600);
    pipe.sadd(tagKey, ...pages);
    pipe.expire(tagKey, 900); // tag TTL (900s) MUST outlive page TTL (600s)
    await pipe.exec();
    const tagTtl = await redis.ttl(tagKey);
    const pageTtl = await redis.ttl(pages[0]);
    const removedCount = await invalidateByTag(redis, tagKey);
    const remaining = await redis.exists(...pages, tagKey);
    console.log(&#96;Tag TTL (&#36;{tagTtl}s) &gt; Page TTL (&#36;{pageTtl}s) -&gt; single UNLINK removed=&#36;{removedCount}, remaining=&#36;{remaining}&#96;);

    console.log('&#92;n=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:gen', '12');
    await redis.set('labflow:cache:g12:room:42', '{"seats":30}', 'EX', 300);
    await redis.set('labflow:cache:g12:room:43', '{"seats":24}', 'EX', 300);
    // TODO 4b: Replace 12 with INCR on 'labflow:cache:gen' (never FLUSHDB!)
    const nextGen = 12;
    const oldKeys = await scanGenerationKeys(redis, 12);
    console.log(&#96;Bumped labflow:cache:gen -&gt; &#36;{nextGen} | session intact=&#36;{await redis.exists('labflow:session:stu1042')} | rateLimit intact=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    console.log(&#96;SCAN old gen 12 keys (&#36;{oldKeys.length}): [&#36;{oldKeys.join(', ')}]&#96;);

    console.log('&#92;n=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 18 }), 'EX', 300);
    const cliOut = execFileSync('redis-cli', ['-p', String(PORT), '-3'], {
      input: 'CLIENT TRACKING ON&#92;nGET labflow:room:42&#92;nCLIENT TRACKINGINFO&#92;n',
      encoding: 'utf8',
    }).trim();
    console.log(cliOut);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 03-stampede-buggy.mjs &lt;&lt;'EOF'
// Task 3 Incident: 03-stampede-buggy.mjs
// Reproduces 2 severe stampede &amp; lock failures in LabFlow:
//   (1) Hot-key stampede: 60 concurrent requests hit an expired key -&gt; 60 identical DB queries!
//   (2) Plain DEL lock release bug: slow Worker 1 finishes after TTL expires and deletes Worker 2's active lock!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], generatedAt: Date.now() };
}

async function getHomepageNaive(redis, key) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const data = await expensiveHomepageQuery();
  await redis.set(key, JSON.stringify(data), 'EX', 60);
  return data;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Hot-key stampede (60 concurrent misses on expired homepage) ===');
    const hotKey = 'labflow:hot:homepage';
    dbQueries = 0;
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 60 }, () =&gt; getHomepageNaive(redis, hotKey)));
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (59 redundant DB queries!) in &#36;{elapsedMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Plain DEL releases ANOTHER worker&#92;'s lock ===');
    const lockKey = 'lock:labflow:hot:homepage';
    // Worker 1 acquires a short 100ms lock
    const w1Got = await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    console.log(&#96;Worker 1 acquired lock: &#36;{w1Got}&#96;);

    // Worker 1 stalls for 150ms (&gt; 100ms TTL); lock expires and Worker 2 acquires it at t=120ms
    await new Promise((r) =&gt; setTimeout(r, 120));
    const w2Got = await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 2 acquired lock after expiry: &#36;{w2Got} (owner=&#36;{await redis.get(lockKey)})&#96;);

    // Worker 1 finishes and blindly runs DEL lockKey in finally{}!
    await redis.del(lockKey);
    const ownerAfterBuggyDel = await redis.get(lockKey);
    console.log(&#96;After Worker 1 plain DEL -&gt; lock owner is now: &#36;{ownerAfterBuggyDel} (Worker 2's lock was STOLEN!)&#96;);

    // Now Worker 3 enters the critical section while Worker 2 is still running!
    const w3Got = await redis.set(lockKey, 'worker-3-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 3 also acquired lock simultaneously: &#36;{w3Got} (TWO workers in critical section!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-stampede-fixed.mjs &lt;&lt;'EOF'
// Task 3 Starter: 03-stampede-fixed.mjs
// Complete TODO 1-4 to defend LabFlow against hot-key stampedes &amp; lock theft (Lesson 6.3):
//   TODO 1: Fix B (Single-flight lock): SET lockKey token EX 10 NX + retry polling (10 x 20ms) + Lua release
//   TODO 2: Prove token-checked Lua release refuses to delete Worker 2's lock when Worker 1 finishes late
//   TODO 3: Fix C (XFetch probabilistic early recomputation): store { value, delta, expiry } envelope
//   TODO 4: Fix D (Stale-While-Revalidate): logical staleAt &lt; physical EX + non-blocking background refresh
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], gen: dbQueries };
}

function jitter(baseSec) {
  return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2)));
}

async function getWithSingleFlight(redis, key, loader, ttlSec = 60) {
  // TODO 1:
  //   1. Check cache via redis.get(key). If hit, return JSON.parse(hit).
  //   2. Try SET &#96;lock:&#36;{key}&#96; token EX 10 NX (token = crypto.randomUUID()).
  //   3. If NOT acquired: poll in a loop up to 10 times (sleep 20ms, re-read redis.get(key);
  //      if hit return JSON.parse(hit)); only after exhausting attempts (~200ms) fallback to loader().
  //   4. If acquired: run loader() in try{}, SET key with EX jitter(ttlSec),
  //      and release lock in finally{} using redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).
  void redis;
  void key;
  void loader;
  void ttlSec;
  void crypto;
  void jitter;
  void RELEASE_LOCK_LUA;
  throw new Error('TODO 1: implement getWithSingleFlight()');
}

async function getWithXFetch(redis, key, loader, ttlSec = 2, beta = 1.0, randFn = Math.random) {
  // TODO 3:
  //   1. Read envelope { value, delta, expiry } from Redis.
  //   2. If present, compute early = now - delta * beta * Math.log(Math.max(1e-9, randFn())).
  //      If early &lt; expiry, return { value, refreshed: false }.
  //   3. Otherwise measure loader() time -&gt; delta (ms), write envelope with EX ttlSec + 1,
  //      and return { value, refreshed: true, delta }.
  void redis;
  void key;
  void loader;
  void ttlSec;
  void beta;
  void randFn;
  throw new Error('TODO 3: implement getWithXFetch()');
}

async function getWithSWR(redis, key, loader, softTtlMs = 120, hardTtlSec = 60) {
  // TODO 4:
  //   1. Read envelope { value, staleAt } from Redis.
  //   2. If fresh (now &lt; staleAt), return { value, status: 'FRESH', refreshPromise: null }.
  //   3. If stale (now &gt;= staleAt), try SET &#96;refresh:&#36;{key}&#96; token EX 10 NX;
  //      if acquired, trigger background refresh (do NOT await before returning!) and release via Lua in finally{},
  //      and immediately return { value, status: 'STALE_SERVED', refreshPromise }.
  //   4. If missing, load synchronously, store { value, staleAt: Date.now() + softTtlMs } with EX hardTtlSec,
  //      and return { value, status: 'COLD_MISS', refreshPromise: null }.
  void redis;
  void key;
  void loader;
  void softTtlMs;
  void hardTtlSec;
  throw new Error('TODO 4: implement getWithSWR()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===');
    dbQueries = 0;
    const t0 = performance.now();
    const results = await Promise.all(
      Array.from({ length: 60 }, () =&gt; getWithSingleFlight(redis, 'labflow:hot:homepage', expensiveHomepageQuery)),
    );
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (down from 60!), all got gen=&#36;{results[0].gen} in &#36;{(performance.now() - t0).toFixed(1)} ms&#96;);

    console.log('&#92;n=== Fix 2: Token-checked Lua release protects Worker 2&#92;'s lock ===');
    const lockKey = 'lock:labflow:safe-demo';
    await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    await new Promise((r) =&gt; setTimeout(r, 120));
    await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    // TODO 2: Call redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-1-token') (must return 0),
    //         check ownerStillW2 = await redis.get(lockKey), then release with 'worker-2-token' (must return 1).
    const w1Released = -1;
    const ownerStillW2 = await redis.get(lockKey);
    const w2Released = -1;
    console.log(&#96;Late Worker 1 Lua release -&gt; &#36;{w1Released} | owner still="&#36;{ownerStillW2}" | Worker 2 Lua release -&gt; &#36;{w2Released}&#96;);

    console.log('&#92;n=== Fix 3: XFetch probabilistic early recomputation ===');
    dbQueries = 1;
    const xfKey = 'labflow:xfetch:homepage';
    await redis.set(xfKey, JSON.stringify({ value: { gen: 1 }, delta: 80, expiry: Date.now() + 200 }), 'EX', 10);
    const rA = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.8);
    const rB = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.01);
    console.log(&#96;Reader A (rand=0.80): refreshed=&#36;{rA.refreshed}, gen=&#36;{rA.value.gen}&#96;);
    console.log(&#96;Reader B (rand=0.01): refreshed=&#36;{rB.refreshed}, new gen=&#36;{rB.value.gen} (refreshed BEFORE expiry, dbQueries=&#36;{dbQueries - 1})&#96;);

    console.log('&#92;n=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===');
    dbQueries = 0;
    const swrKey = 'labflow:swr:homepage';
    await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    await new Promise((r) =&gt; setTimeout(r, 130));
    const tSwr0 = performance.now();
    const swrRes = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Stale read returned immediately in &#36;{(performance.now() - tSwr0).toFixed(2)} ms -&gt; status=&#36;{swrRes.status}, served gen=&#36;{swrRes.value.gen}&#96;);
    if (swrRes.refreshPromise) await swrRes.refreshPromise;
    const afterRefresh = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Next read after background refresh -&gt; status=&#36;{afterRefresh.status}, gen=&#36;{afterRefresh.value.gen}, hardTTL=&#36;{await redis.ttl(swrKey)}s&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 04-consistency-buggy.mjs &lt;&lt;'EOF'
// Task 4 Incident: 04-consistency-buggy.mjs
// Reproduces 4 real Cache-DB consistency bugs from Lesson 6.4 in LabFlow:
//   (1) Delete-then-update order: concurrent reader caches old row for full TTL!
//   (2) Update-DB-then-update-cache order: two concurrent writers interleave -&gt; stale value wins!
//   (3) Surviving race under write-then-delete: slow reader writes back pre-write row after UNLINK!
//   (4) Read-Your-Own-Writes broken by replica lag: valid UNLINK, next read hits lagging replica -&gt; caches stale bio!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Delete-then-update (reader slips into window) ===');
    let dbPrice = 129900;
    const k1 = 'labflow:fee:room42';
    await redis.set(k1, String(dbPrice), 'EX', 300);

    // Writer deletes cache FIRST, then takes 40ms to commit DB update
    const writer1 = (async () =&gt; {
      await redis.unlink(k1);
      await new Promise((r) =&gt; setTimeout(r, 40));
      dbPrice = 99900;
    })();
    // Concurrent reader misses at t=10ms, reads OLD dbPrice (129900), caches it for 300s!
    const reader1 = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      const hit = await redis.get(k1);
      if (hit === null) {
        const val = dbPrice; // still 129900!
        await redis.set(k1, String(val), 'EX', 300);
      }
    })();
    await Promise.all([writer1, reader1]);
    console.log(&#96;DB fee=&#36;{dbPrice}, Redis cache=&#36;{await redis.get(k1)} (STALE for 300s!)&#96;);

    console.log('&#92;n=== Bug 2: Update-DB-then-update-cache (writer A/B race) ===');
    let dbQuota = 10;
    const k2 = 'labflow:quota:room42';
    // Writer A updates DB=12 first, stalls before updating cache
    const writerA = (async () =&gt; {
      dbQuota = 12;
      await new Promise((r) =&gt; setTimeout(r, 40));
      await redis.set(k2, '12', 'EX', 300); // overwrites B's newer value!
    })();
    // Writer B updates DB=20 second, updates cache=20 immediately
    const writerB = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      dbQuota = 20;
      await redis.set(k2, '20', 'EX', 300);
    })();
    await Promise.all([writerA, writerB]);
    console.log(&#96;DB quota=&#36;{dbQuota}, Redis cache=&#36;{await redis.get(k2)} (older writer A overwrote newer B!)&#96;);

    console.log('&#92;n=== Bug 3: The rare race that survives write-then-delete (T0-&gt;T3) ===');
    let dbStatus = 'OPEN';
    const k3 = 'labflow:status:room42';
    // T0: Cache is empty (just expired); slow reader R misses and reads T1='OPEN', then pauses (GC/CPU)
    const slowReader = (async () =&gt; {
      const hit = await redis.get(k3); // nil
      if (hit === null) {
        const snapshot = dbStatus; // T1: 'OPEN'
        await new Promise((r) =&gt; setTimeout(r, 40)); // GC pause
        await redis.set(k3, snapshot, 'EX', 300); // T3: writes back stale 'OPEN'!
      }
    })();
    // T2: Writer updates DB='MAINTENANCE' and UNLINKs k3 (key doesn't exist yet -&gt; no-op!)
    const goodWriter = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      dbStatus = 'MAINTENANCE';
      await redis.unlink(k3);
    })();
    await Promise.all([slowReader, goodWriter]);
    console.log(&#96;DB status=&#36;{dbStatus}, Redis cache=&#36;{await redis.get(k3)} (slow reader wrote back stale value at T3!)&#96;);

    console.log('&#92;n=== Bug 4: Read-Your-Own-Writes broken by read-replica lag ===');
    let primaryBio = 'Old bio';
    let replicaBio = 'Old bio'; // lags 60ms behind primary
    const k4 = 'labflow:profile:1042';
    // Student edits bio -&gt; write primary + UNLINK cache (both done properly!)
    primaryBio = 'SWP391 Backend Lead';
    setTimeout(() =&gt; { replicaBio = primaryBio; }, 60);
    await redis.unlink(k4);

    // Student immediately reloads profile page -&gt; cache miss -&gt; queries lagging replica -&gt; caches 'Old bio' for 300s!
    let cachedBio = await redis.get(k4);
    if (cachedBio === null) {
      cachedBio = replicaBio; // replica still has 'Old bio'!
      await redis.set(k4, cachedBio, 'EX', 300);
    }
    await new Promise((r) =&gt; setTimeout(r, 80)); // replica caught up, but cache is already poisoned!
    console.log(&#96;Primary="&#36;{primaryBio}", Replica="&#36;{replicaBio}", Redis cache="&#36;{await redis.get(k4)}" (poisoned for 300s!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-consistency-fixed.mjs &lt;&lt;'EOF'
// Task 4 Starter: 04-consistency-fixed.mjs
// Complete TODO 1-4 to fix LabFlow's Cache-DB consistency issues (Lesson 6.4):
//   TODO 1: Use best write order (update DB FIRST, then UNLINK cache) for concurrent writers
//   TODO 2: Narrow the surviving T0-&gt;T3 slow-reader race with delayed double UNLINK
//   TODO 3: Fix Read-Your-Own-Writes under replica lag using primary pinning (&#96;pin:user:&lt;id&gt;&#96;)
//           and NEVER populating Redis cache from a read replica
//   TODO 4: Implement chooseConsistencyStrategy() matching Lesson 6.4's pragmatic advice
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function writeAndDelayedDoubleDelete(redis, key, updateDbFn, delayMs = 70) {
  // TODO 2:
  //   1. Call await updateDbFn() FIRST.
  //   2. Immediately await redis.unlink(key).catch(() =&gt; {}) (TTL is the safety net).
  //   3. Schedule a second redis.unlink(key) after delayMs and return { secondDelete }
  //      (wrap the Promise in an object so &#96;await writeAndDelayedDoubleDelete(...)&#96; does not wait for the timer!).
  void redis;
  void key;
  void updateDbFn;
  void delayMs;
  throw new Error('TODO 2: implement writeAndDelayedDoubleDelete()');
}

async function updateBioAndPin(redis, userId, newBio, writePrimaryFn) {
  // TODO 3a: Write to primary first, UNLINK &#96;labflow:profile:&#36;{userId}&#96;,
  //          and SET &#96;pin:user:&#36;{userId}&#96; '1' EX 10 so this user reads primary briefly.
  void redis;
  void userId;
  void newBio;
  void writePrimaryFn;
  throw new Error('TODO 3a: implement updateBioAndPin()');
}

async function readBioSafe(redis, userId, readPrimaryFn, readReplicaFn) {
  // TODO 3b:
  //   1. Check &#96;(await redis.exists('pin:user:' + userId)) === 1&#96;.
  //   2. If pinned -&gt; return &#96;{ bio: await readPrimaryFn(), source: 'primary-pinned' }&#96;.
  //   3. If not pinned -&gt; check Redis cache; on hit return &#96;{ bio: hit, source: 'cache' }&#96;.
  //   4. On miss from replica -&gt; return &#96;{ bio: await readReplicaFn(), source: 'replica-no-cache' }&#96; (NEVER cache!).
  void redis;
  void userId;
  void readPrimaryFn;
  void readReplicaFn;
  throw new Error('TODO 3b: implement readBioSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.strongConsistencyRequired=false] - seat lock / bank balance -&gt; 'dont-cache'
 * @param {boolean} [opts.manyUncontrolledWriters=false] - admin SQL / ETL / 3rd-party -&gt; 'cdc-debezium'
 * @param {boolean} [opts.hasReadReplica=false] - read replica exists
 * @param {boolean} [opts.userSeesOwnWrite=false] - user reloads right after editing
 * @returns {'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'}
 */
function chooseConsistencyStrategy({
  strongConsistencyRequired = false,
  manyUncontrolledWriters = false,
  hasReadReplica = false,
  userSeesOwnWrite = false,
} = {}) {
  // TODO 4: Return 'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'
  void strongConsistencyRequired;
  void manyUncontrolledWriters;
  void hasReadReplica;
  void userSeesOwnWrite;
  throw new Error('TODO 4: implement chooseConsistencyStrategy()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===');
    let dbQuota = 10;
    const k1 = 'labflow:quota:room42';
    await redis.set(k1, '10', 'EX', 300);
    // TODO 1: Replace redis.set() in both writers with redis.unlink(k1) AFTER updating dbQuota
    await Promise.all([
      (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 35)); await redis.set(k1, '12', 'EX', 300); })(),
      (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.set(k1, '20', 'EX', 300); })(),
    ]);
    await redis.set(k1, (await redis.get(k1)) ?? String(dbQuota), 'EX', 300);
    console.log(&#96;DB quota=&#36;{dbQuota}, cache after next read=&#36;{await redis.get(k1)} (consistent!)&#96;);

    console.log('&#92;n=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===');
    let dbStatus = 'OPEN';
    let secondDeletePromise;
    const k2 = 'labflow:status:room42';
    await Promise.all([
      (async () =&gt; {
        if ((await redis.get(k2)) === null) {
          const snapshot = dbStatus;
          await new Promise((r) =&gt; setTimeout(r, 35));
          await redis.set(k2, snapshot, 'EX', 300);
        }
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        const res = await writeAndDelayedDoubleDelete(redis, k2, async () =&gt; { dbStatus = 'MAINTENANCE'; }, 70);
        secondDeletePromise = res.secondDelete;
      })(),
    ]);
    console.log(&#96;Right after T3 (before 2nd UNLINK): cache=&#36;{await redis.get(k2)}&#96;);
    await secondDeletePromise;
    console.log(&#96;After delayed 2nd UNLINK:           cache=&#36;{await redis.get(k2)} (stale write-back evicted -&gt; next read gets "&#36;{dbStatus}")&#96;);

    console.log('&#92;n=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===');
    let primaryBio = 'Old bio';
    let replicaBio = 'Old bio';
    await updateBioAndPin(redis, 1042, 'SWP391 Backend Lead', async (bio) =&gt; {
      primaryBio = bio;
      setTimeout(() =&gt; { replicaBio = bio; }, 60);
    });
    const immediateRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;Immediate reload -&gt; bio="&#36;{immediateRead.bio}", source=&#36;{immediateRead.source}, cache=&#36;{await redis.get('labflow:profile:1042')} (NOT poisoned!)&#96;);
    await new Promise((r) =&gt; setTimeout(r, 80));
    await redis.unlink('pin:user:1042');
    const laterRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;After replica caught up -&gt; bio="&#36;{laterRead.bio}", source=&#36;{laterRead.source}&#96;);

    console.log('&#92;n=== Fix 4: Consistency strategy decision matrix ===');
    const cases = [
      { name: 'Room reservation seat lock / balance', opts: { strongConsistencyRequired: true }, expected: 'dont-cache' },
      { name: 'Lab room description (60s stale OK)', opts: {}, expected: 'write-then-unlink+ttl' },
      { name: 'Student profile edit with read replica', opts: { hasReadReplica: true, userSeesOwnWrite: true }, expected: 'primary-pin+write-then-unlink' },
      { name: 'Catalog updated by app + admin SQL + ETL', opts: { manyUncontrolledWriters: true }, expected: 'cdc-debezium' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseConsistencyStrategy(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Strategy selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 05-metrics-slowlog.mjs &lt;&lt;'EOF'
// Task 5 Starter: 05-metrics-slowlog.mjs
// Complete TODO 1-4 to measure whether LabFlow's caches actually help (Lesson 6.5):
//   TODO 1: Parse INFO stats twice (delta hit rate) + parse INFO keyspace to spot keys without TTL
//   TODO 2: Implement per-cache wrapper cached() &amp; summary() to unmask a 20% room cache behind 99% sessions
//   TODO 3: Compute Work Avoided = hits * (avgMissMs - avgHitMs) to compare Cache A vs Cache B
//   TODO 4: Configure slowlog-log-slower-than (100 us) &amp; latency-monitor-threshold (1 ms), run HGETALL,
//           and diagnose the culprit using SLOWLOG LEN/GET, INFO commandstats, and LATENCY LATEST
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

function parseInfoFields(infoText, fieldNames) {
  // TODO 1a: Parse "key:value" lines from INFO output and return an object with numeric values
  void infoText;
  void fieldNames;
  throw new Error('TODO 1a: implement parseInfoFields()');
}

function parseKeyspaceDb0(keyspaceText) {
  // TODO 1b: Match /db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/ and return { keys, expires, avgTtl, noTtl }
  void keyspaceText;
  throw new Error('TODO 1b: implement parseKeyspaceDb0()');
}

function createCacheMetrics() {
  const stats = new Map();
  function ensure(name) {
    if (!stats.has(name)) stats.set(name, { hits: 0, misses: 0, hitMsTotal: 0, missMsTotal: 0 });
    return stats.get(name);
  }
  return {
    recordHit(name, ms) {
      const s = ensure(name);
      s.hits++;
      s.hitMsTotal += ms;
    },
    recordMiss(name, ms) {
      const s = ensure(name);
      s.misses++;
      s.missMsTotal += ms;
    },
    summary(name) {
      // TODO 2 &amp; 3: Return { hits, misses, hitRatePct, avgHitMs, avgMissMs, workAvoidedMs }
      //             where workAvoidedMs = Math.max(0, hits * (avgMissMs - avgHitMs))
      void name;
      throw new Error('TODO 2-3: implement summary()');
    },
  };
}

async function cached(redis, metrics, name, key, loader, ttlSec = 120) {
  // TODO 2: Measure elapsed time with performance.now(), GET key (wrapped in try/catch),
  //         record hit or miss in metrics, and populate cache with upward jitter on miss.
  void redis;
  void metrics;
  void name;
  void key;
  void loader;
  void ttlSec;
  throw new Error('TODO 2: implement cached()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!
    await redis.call('CLIENT', 'SETNAME', 'labflow-api-worker');

    // Seed 2 keys WITHOUT TTL (simulating a leak) + 50 session keys WITH TTL
    await redis.set('labflow:leaked:temp1', 'orphan');
    await redis.set('labflow:leaked:temp2', 'orphan');
    for (let i = 1; i &lt;= 50; i++) {
      await redis.set(&#96;labflow:sess:&#36;{i}&#96;, JSON.stringify({ uid: i }), 'EX', 3600);
    }

    console.log('=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===');
    const s1 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const metrics = createCacheMetrics();
    for (let i = 0; i &lt; 400; i++) {
      const id = (i % 50) + 1;
      await cached(redis, metrics, 'session', &#96;labflow:sess:&#36;{id}&#96;, async () =&gt; ({ uid: id }), 3600);
    }
    await cached(redis, metrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    const roomMetrics = createCacheMetrics();
    for (let i = 1; i &lt;= 20; i++) {
      await cached(redis, roomMetrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    }
    for (let i = 100; i &lt; 180; i++) {
      await cached(redis, roomMetrics, 'room-detail', &#96;labflow:room:&#36;{i}&#96;, async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 2));
        return { id: i };
      }, 120);
    }

    const s2 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const dHits = s2.keyspace_hits - s1.keyspace_hits;
    const dMisses = s2.keyspace_misses - s1.keyspace_misses;
    const ks = parseKeyspaceDb0(await redis.info('keyspace'));
    console.log(&#96;Global INFO delta: hits=&#36;{dHits}, misses=&#36;{dMisses}, globalHitRate=&#36;{((dHits / (dHits + dMisses)) * 100).toFixed(1)}%, evicted_keys=&#36;{s2.evicted_keys}&#96;);
    console.log(&#96;Per-cache -&gt; session:     &#36;{JSON.stringify(metrics.summary('session'))}&#96;);
    console.log(&#96;Per-cache -&gt; room-detail: &#36;{JSON.stringify(roomMetrics.summary('room-detail'))}&#96;);
    console.log(&#96;INFO keyspace db0: keys=&#36;{ks.keys}, expires=&#36;{ks.expires}, keysWithoutTTL=&#36;{ks.noTtl} (spot the 2 leaked keys!)&#96;);

    console.log('&#92;n=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===');
    const waMetrics = createCacheMetrics();
    for (let i = 0; i &lt; 99; i++) waMetrics.recordHit('fast-lookup-A', 0.3);
    waMetrics.recordMiss('fast-lookup-A', 0.5);
    for (let i = 0; i &lt; 60; i++) waMetrics.recordHit('heavy-report-B', 0.4);
    for (let i = 0; i &lt; 40; i++) waMetrics.recordMiss('heavy-report-B', 120.0);
    const sumA = waMetrics.summary('fast-lookup-A');
    const sumB = waMetrics.summary('heavy-report-B');
    console.log(&#96;Cache A (99% on 0.5ms):   hitRate=&#36;{sumA.hitRatePct}%, workAvoided=&#36;{sumA.workAvoidedMs} ms&#96;);
    console.log(&#96;Cache B (60% on 120ms):   hitRate=&#36;{sumB.hitRatePct}%, workAvoided=&#36;{sumB.workAvoidedMs} ms&#96;);
    console.log(&#96;Winner by Work Avoided:   &#36;{sumB.workAvoidedMs &gt; sumA.workAvoidedMs ? 'Cache B' : 'Cache A'} (&#36;{(sumB.workAvoidedMs / sumA.workAvoidedMs).toFixed(0)}x more DB time saved!)&#96;);

    console.log('&#92;n=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===');
    const bigHash = 'labflow:legacy:big_audit';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 120_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) args.push(&#96;k&#36;{j}&#96;, &#96;v&#36;{j}&#96;);
      pipe.hset(bigHash, ...args);
    }
    await pipe.exec();
    // Reset and enable SLOWLOG (100 us) &amp; LATENCY (1 ms) right after seeding so only HGETALL is recorded
    await redis.call('SLOWLOG', 'RESET');
    await redis.call('LATENCY', 'RESET');
    await redis.call('CONFIG', 'SET', 'slowlog-log-slower-than', '100'); // 100 us = 0.1 ms
    await redis.call('CONFIG', 'SET', 'latency-monitor-threshold', '1'); // 1 ms
    await redis.hgetall(bigHash);

    // TODO 4: Read SLOWLOG LEN, SLOWLOG GET 3, INFO commandstats (cmdstat_get &amp; cmdstat_hgetall),
    //         and LATENCY LATEST, then print the offending command and client name.
    throw new Error('TODO 4: print SLOWLOG, INFO commandstats, and LATENCY LATEST');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
// A teammate opened a 2 AM staging PR combining 4 silent Chapter 6 caching bugs.
// Run this script first to see 0/4 passed, then fix all 4 functions until it reports 4/4 passed!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
// Provided from Task 3 — use this atomic Lua script in releaseLock() to fix Bug 3:
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

// BUG 1 (Lesson 6.1 &amp; 6.3): No try/catch degrade on Redis outage AND no null-sentinel caching
async function getEquipment(redis, id, dbLoad) {
  const key = &#96;labflow:eq:&#36;{id}&#96;;
  const raw = await redis.get(key);
  if (raw !== null) return JSON.parse(raw);
  const row = await dbLoad(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

// BUG 2 (Lesson 6.2): Runs FLUSHDB to clear cache (wiping active sessions!) AND sets tag TTL &lt; page TTL
async function flushCatalogCache(redis) {
  await redis.flushdb();
}

async function cacheTaggedPage(redis, pageKey, tagKey, payload) {
  await redis.set(pageKey, JSON.stringify(payload), 'EX', 600);
  await redis.sadd(tagKey, pageKey);
  await redis.expire(tagKey, 120); // BUG: shorter than page TTL (600s)!
}

// BUG 3 (Lesson 6.3): Releases single-flight lock using plain DEL (deletes another worker's lock!)
async function releaseLock(redis, lockKey, _myToken) {
  return redis.del(lockKey);
}

// BUG 4 (Lesson 6.4): Delete-then-update order AND no primary pin after write
async function updateStudentBio(redis, userId, newBio, writePrimary) {
  await redis.unlink(&#96;labflow:bio:&#36;{userId}&#96;); // BUG: deleted BEFORE DB update!
  await writePrimary(newBio);
  // BUG: forgot to set pin:user:&lt;id&gt; so immediate reload hits lagging replica
}

async function runAudit() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    // Check 1: Graceful degrade + null-sentinel caching
    let c1DegradeOk = false;
    const dead = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    dead.on('error', () =&gt; {});
    try {
      const r = await getEquipment(dead, 7, async () =&gt; ({ id: 7, name: 'Oscilloscope' }));
      c1DegradeOk = r?.name === 'Oscilloscope';
    } catch {
      c1DegradeOk = false;
    } finally {
      dead.disconnect();
    }
    let missCalls = 0;
    for (let i = 0; i &lt; 4; i++) {
      await getEquipment(redis, 99999, async () =&gt; { missCalls++; return null; });
    }
    const c1Ok = c1DegradeOk &amp;&amp; missCalls === 1;
    if (c1Ok) passed++;
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=&#36;{c1DegradeOk}, missingIdDbCalls=&#36;{missCalls} (need 1)&#96;);

    // Check 2: Generation bump preserves sessions + tag TTL &gt; page TTL
    await redis.set('labflow:session:keepme', 'alive', 'EX', 3600);
    await redis.set('labflow:cache:gen', '1');
    await flushCatalogCache(redis);
    const sessionAlive = (await redis.exists('labflow:session:keepme')) === 1;
    const genAfter = Number(await redis.get('labflow:cache:gen'));
    await cacheTaggedPage(redis, 'labflow:page:eq', 'labflow:tag:eq:7', { ok: true });
    const pageTtl = await redis.ttl('labflow:page:eq');
    const tagTtl = await redis.ttl('labflow:tag:eq:7');
    const c2Ok = sessionAlive &amp;&amp; genAfter === 2 &amp;&amp; tagTtl &gt; pageTtl;
    if (c2Ok) passed++;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=&#36;{sessionAlive}, gen=&#36;{genAfter}, tagTtl=&#36;{tagTtl}s &gt; pageTtl=&#36;{pageTtl}s&#96;);

    // Check 3: Conditional Lua lock release does not delete another worker's lock
    const lk = 'lock:labflow:audit';
    await redis.set(lk, 'worker-2-token', 'EX', 30, 'NX');
    const staleRelease = await releaseLock(redis, lk, 'worker-1-stale-token');
    const stillW2 = (await redis.get(lk)) === 'worker-2-token';
    const ownerRelease = await releaseLock(redis, lk, 'worker-2-token');
    const c3Ok = staleRelease === 0 &amp;&amp; stillW2 &amp;&amp; ownerRelease === 1;
    if (c3Ok) passed++;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (6.3 Token lock release): staleRelease=&#36;{staleRelease}, w2Intact=&#36;{stillW2}, ownerRelease=&#36;{ownerRelease}&#96;);

    // Check 4: Write-then-UNLINK order + primary pinning
    const kBio = 'labflow:bio:1042';
    let dbBio = 'Old bio';
    await redis.set(kBio, dbBio, 'EX', 300);
    const writer = updateStudentBio(redis, 1042, 'New bio', async (b) =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 35));
      dbBio = b;
    });
    const concurrentReader = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      const hit = await redis.get(kBio);
      if (hit === null) await redis.set(kBio, dbBio, 'EX', 300);
    })();
    await Promise.all([writer, concurrentReader]);
    const cacheAfter = await redis.get(kBio);
    const pinned = (await redis.exists('pin:user:1042')) === 1;
    const c4Ok = cacheAfter === null &amp;&amp; pinned;
    if (c4Ok) passed++;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=&#36;{cacheAfter}, pinned=&#36;{pinned}&#96;);

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
  }
}

runAudit().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Harden cache-aside</span><span class="lz-d">Add <code>try/catch</code> degrade, <code>"__NULL__"</code> caching, upward jitter, DTO-layer cache, and pattern selector.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">5 invalidations</span><span class="lz-d">Use <code>UNLINK</code>, versioned keys, surrogate tags, generation bumps (no <code>FLUSHDB</code>), and RESP3 tracking.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Stop stampedes</span><span class="lz-d">Collapse 60 misses to 1 with Lua-safe Single-flight, then add XFetch and Stale-While-Revalidate.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Fix consistency</span><span class="lz-d">Prove write-then-<code>UNLINK</code>, catch T3 slow readers with double delete, and pin reads after writes.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Measure &amp; diagnose</span><span class="lz-d">Unmask global hit rate, compute <code>Work Avoided</code>, spot no-TTL leaks, and read <code>SLOWLOG</code>/<code>LATENCY</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">2 AM PR audit</span><span class="lz-d">Audit an unannotated staging PR, fix 4 silent Chapter 6 bugs, and turn <code>0/4</code> into <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Harden 5-line cache-aside, cache the right layer, and choose the right pattern</h4>
<p><strong>Why this step:</strong> Nearly every real cache starts as a 5-line cache-aside function, and nearly every outage happens because those five lines omit four mandatory production pieces: error handling, null caching, TTL jitter, and anti-stampede (<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Lesson 6.1</a>; see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a>). You also prove why caching a cheap 4 ms DB row while repeating a 35 ms DTO assembly step wastes your effort ("caching the wrong layer").</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>01-cache-aside-buggy.mjs</code> to observe all four failures live: unhandled Redis error crashing as HTTP 500, 15 database reads for 5 missing IDs, 5 warmed keys sharing one identical TTL (<code>distinct=1</code>), and a row-cache hit still paying ~37 ms to assemble the DTO.</li>
  <li>Save <code>01-cache-aside-fixed.mjs</code> and complete <code>TODO 1–4</code>: wrap Redis <code>GET</code>/<code>SET</code> in <code>try/catch</code>, store <code>"__NULL__"</code> with <code>EX 30</code> for missing IDs, jitter TTL upward by 0–20%, cache the assembled DTO, and implement <code>chooseCachePattern({ lossAcceptable, staleUnacceptable, manyCallSitesNeedUniformPolicy } = {})</code> (all three properties are optional booleans defaulting to <code>false</code>).</li>
</ol>
<pre><code class="language-javascript">// Task 1 Incident: 01-cache-aside-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function dbFindRoom(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4));
  return FAKE_DB.get(id) ?? null;
}

async function assembleRoomDto(row) {
  // Simulates permission checks + schedule join + formatting (~35 ms)
  await new Promise((r) =&gt; setTimeout(r, 35));
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

// Naive 5-line cache-aside (missing try/catch, null caching, and jitter)
async function getRoomNaive(redis, id) {
  const key = &#96;labflow:room:&#36;{id}&#96;;
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const row = await dbFindRoom(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Redis outage turns into HTTP 500 (no try/catch degrade) ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      await getRoomNaive(deadRedis, 101);
      console.log('Returned room successfully');
    } catch (err) {
      console.log(&#96;HTTP 500! Unhandled Redis error: &#36;{err.message}&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Bug 2: Bot scraping non-existent IDs (cache penetration) ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomNaive(redis, id);
      }
    }
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (expected &lt;= 5 if nulls were cached!)&#96;);

    console.log('&#92;n=== Bug 3: Uniform TTL without jitter ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 5; i++) {
      pipe.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', 300);
    }
    await pipe.exec();
    const ttls = await Promise.all([1, 2, 3, 4, 5].map((i) =&gt; redis.ttl(&#96;labflow:warm:&#36;{i}&#96;)));
    console.log(&#96;TTLs of 5 warmed keys: [&#36;{ttls.join(', ')}] (distinct=&#36;{new Set(ttls).size} -&gt; all expire together!)&#96;);

    console.log('&#92;n=== Bug 4: Caching the cheap DB row instead of the assembled DTO ===');
    await getRoomNaive(redis, 101);
    const t0 = performance.now();
    const cachedRow = await getRoomNaive(redis, 101);
    const dto = await assembleRoomDto(cachedRow);
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;Row cache HIT, still paid &#36;{elapsedMs} ms to assemble DTO ("&#36;{dto.summary}")!&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Observed incident output</strong> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your ms timing will differ):</p>
<div class="out">=== Bug 1: Redis outage turns into HTTP 500 (no try/catch degrade) ===
HTTP 500! Unhandled Redis error: Stream isn't writeable and enableOfflineQueue options is false

=== Bug 2: Bot scraping non-existent IDs (cache penetration) ===
15 requests for 5 missing IDs -&gt; dbReads=15 (expected &lt;= 5 if nulls were cached!)

=== Bug 3: Uniform TTL without jitter ===
TTLs of 5 warmed keys: [300, 300, 300, 300, 300] (distinct=1 -&gt; all expire together!)

=== Bug 4: Caching the cheap DB row instead of the assembled DTO ===
Row cache HIT, still paid 37.2 ms to assemble DTO ("A101 - IoT Robotics Lab (30 seats)")!</div>

<pre><code class="language-javascript">// Task 1 Starter: 01-cache-aside-fixed.mjs
// Complete TODO 1-4 to build a production-grade cache-aside wrapper for LabFlow:
//   TODO 1: Wrap Redis GET/SET in try/catch so an unreachable Redis degrades to a DB miss
//   TODO 2: Cache missing IDs using a sentinel value ("__NULL__") with short TTL (30s)
//   TODO 3: Add upward TTL jitter (+0..20% of base TTL) inside ttlWithJitter()
//   TODO 4: Cache the assembled DTO (highest user-independent layer) + implement chooseCachePattern()
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const NULL_SENTINEL = '__NULL__';

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function loadRoomDto(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4)); // DB row lookup
  const row = FAKE_DB.get(id);
  if (!row) return null;
  await new Promise((r) =&gt; setTimeout(r, 35)); // DTO assembly
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

function ttlWithJitter(baseSec) {
  // TODO 3: Return baseSec + random integer in [0, Math.ceil(baseSec * 0.2)]
  //         (jitter UPWARD from the minimum acceptable TTL, never downward!)
  return baseSec;
}

async function getRoomDtoSafe(redis, id, baseTtl = 300) {
  const key = &#96;labflow:room:dto:&#36;{id}&#96;;

  // TODO 1: Read from Redis inside try/catch. On Redis error, treat as miss (raw = null) and continue!
  // TODO 2: If raw === NULL_SENTINEL, return null immediately without hitting DB.
  //         If raw !== null, return JSON.parse(raw).
  //         On miss, call loadRoomDto(id).
  //         If result is null, store NULL_SENTINEL with EX 30 (inside try/catch).
  //         Otherwise store JSON.stringify(result) with EX ttlWithJitter(baseTtl) (inside try/catch).
  void redis;
  void baseTtl;
  void key;
  throw new Error('TODO 1-3: implement getRoomDtoSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.lossAcceptable=false] - true for lossy counters/analytics -&gt; 'write-behind'
 * @param {boolean} [opts.staleUnacceptable=false] - true for fees/quotas/roles -&gt; 'write-through'
 * @param {boolean} [opts.manyCallSitesNeedUniformPolicy=false] - true for shared catalog -&gt; 'read-through'
 * @returns {'cache-aside' | 'read-through' | 'write-through' | 'write-behind'}
 */
function chooseCachePattern({
  lossAcceptable = false,
  staleUnacceptable = false,
  manyCallSitesNeedUniformPolicy = false,
} = {}) {
  // TODO 4: Return 'write-behind' | 'write-through' | 'read-through' | 'cache-aside'
  void lossAcceptable;
  void staleUnacceptable;
  void manyCallSitesNeedUniformPolicy;
  throw new Error('TODO 4: implement chooseCachePattern()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Graceful degradation when Redis is down ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      const degraded = await getRoomDtoSafe(deadRedis, 101);
      console.log(&#96;Redis down -&gt; degraded cleanly to DB: "&#36;{degraded.summary}"&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Fix 2: Null-sentinel caching blocks penetration ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomDtoSafe(redis, id);
      }
    }
    const sentinelVal = await redis.get('labflow:room:dto:999001');
    const sentinelTtl = await redis.ttl('labflow:room:dto:999001');
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (sentinel="&#36;{sentinelVal}", ttl=&#36;{sentinelTtl}s)&#96;);

    console.log('&#92;n=== Fix 3: Upward TTL jitter + Cache warming ===');
    const ttls = [];
    for (let i = 1; i &lt;= 10; i++) {
      await redis.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', ttlWithJitter(300));
      ttls.push(await redis.ttl(&#96;labflow:warm:&#36;{i}&#96;));
    }
    console.log(&#96;10 warmed keys TTLs: min=&#36;{Math.min(...ttls)}s, max=&#36;{Math.max(...ttls)}s, distinct=&#36;{new Set(ttls).size} (all in [300..360])&#96;);

    console.log('&#92;n=== Fix 4: DTO-layer caching + Pattern decision matrix ===');
    dbReads = 0;
    const tMiss0 = performance.now();
    const first = await getRoomDtoSafe(redis, 101);
    const missMs = (performance.now() - tMiss0).toFixed(1);

    const tHit0 = performance.now();
    const second = await getRoomDtoSafe(redis, 101);
    const hitMs = (performance.now() - tHit0).toFixed(2);
    console.log(&#96;DTO MISS: &#36;{missMs} ms | DTO HIT: &#36;{hitMs} ms | dbReads=&#36;{dbReads} | same=&#36;{first.summary === second.summary}&#96;);

    const cases = [
      { name: 'Lab room detail page', opts: {}, expected: 'cache-aside' },
      { name: 'Shared catalog across 12 services', opts: { manyCallSitesNeedUniformPolicy: true }, expected: 'read-through' },
      { name: 'Equipment deposit fee &amp; access role', opts: { staleUnacceptable: true }, expected: 'write-through' },
      { name: 'Room view counter &amp; last-seen ping', opts: { lossAcceptable: true }, expected: 'write-behind' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseCachePattern(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Pattern selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing Task 1</strong> (random jitter min/max/distinct and ms timings will differ on your machine):</p>
<div class="out">=== Fix 1: Graceful degradation when Redis is down ===
Redis down -&gt; degraded cleanly to DB: "A101 - IoT Robotics Lab (30 seats)"

=== Fix 2: Null-sentinel caching blocks penetration ===
15 requests for 5 missing IDs -&gt; dbReads=5 (sentinel="__NULL__", ttl=30s)

=== Fix 3: Upward TTL jitter + Cache warming ===
10 warmed keys TTLs: min=303s, max=356s, distinct=8 (all in [300..360])

=== Fix 4: DTO-layer caching + Pattern decision matrix ===
DTO MISS: 41.5 ms | DTO HIT: 0.18 ms | dbReads=1 | same=true
  [OK] Lab room detail page -&gt; cache-aside
  [OK] Shared catalog across 12 services -&gt; read-through
  [OK] Equipment deposit fee &amp; access role -&gt; write-through
  [OK] Room view counter &amp; last-seen ping -&gt; write-behind
Pattern selector matched: 4/4</div>
<p><strong>Done when:</strong> Dead Redis degrades cleanly to DB without throwing; 15 requests for 5 missing IDs trigger exactly <code>dbReads=5</code> with <code>sentinel="__NULL__"</code>; all 10 warmed TTLs fall in <code>[300..360]</code> with <code>distinct &gt; 1</code>; DTO check prints <code>dbReads=1</code>, <code>same=true</code>, and DTO HIT is under 5 ms (or at least 10&times; faster than DTO MISS); and pattern selector prints <code>4/4</code>.</p>

<h4>Task 2 — Master all five invalidation strategies, derived lists, and RESP3 client tracking</h4>
<p><strong>Why this step:</strong> Invalidating one entity key is easy; invalidating derived list caches, search pages, and whole namespaces without freezing Redis or logging out users is where production teams get burned (<a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Lesson 6.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Lesson 2.3</a>). You practice all five ranked strategies plus the RESP3 <code>CLIENT TRACKING</code> bonus.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>02-invalidation-buggy.mjs</code> to see derived list caches stay stale after deleting only <code>labflow:room:42</code>, a tag set expire before its cached page, and <code>FLUSHDB</code> wipe both active sessions and login rate limits.</li>
  <li>Complete <code>TODO 1–4</code> in <code>02-invalidation-fixed.mjs</code>: use <code>UNLINK</code> (non-blocking) with TTL safety net; use versioned keys (<code>INCR labflow:building:A:v</code>) for <code>O(1)</code> group invalidation; use surrogate-key tags where tag TTL (<code>900s</code>) &gt; page TTL (<code>600s</code>) and remove all members plus the tag in ONE variadic <code>UNLINK</code>; replace <code>FLUSHDB</code> with <code>INCR labflow:cache:gen</code> + cursor-based <code>SCAN MATCH</code>; and verify RESP3 <code>CLIENT TRACKING ON</code> &amp; <code>CLIENT TRACKINGINFO</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 2 Incident: 02-invalidation-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Deleting only the entity leaves derived list caches STALE ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 600);
    await redis.set('labflow:building:A:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    await redis.set('labflow:search:iot:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);

    await redis.del('labflow:room:42');
    console.log(&#96;Entity after DEL:        &#36;{await redis.get('labflow:room:42')}&#96;);
    console.log(&#96;Building list (STALE!):  &#36;{await redis.get('labflow:building:A:page:1')}&#96;);
    console.log(&#96;Search result (STALE!):  &#36;{await redis.get('labflow:search:iot:page:1')}&#96;);

    console.log('&#92;n=== Bug 2: Tag set TTL shorter than page TTL ===');
    await redis.set('labflow:page:home', JSON.stringify({ featuredSeats: 30 }), 'EX', 600);
    await redis.sadd('labflow:tag:room:42', 'labflow:page:home');
    await redis.pexpire('labflow:tag:room:42', 80); // shorter than page TTL!
    await new Promise((r) =&gt; setTimeout(r, 120));
    console.log(&#96;Tag members after 120ms: [&#36;{(await redis.smembers('labflow:tag:room:42')).join(', ')}] (tag already expired!)&#96;);
    console.log(&#96;Page still cached &amp; un-invalidatable: &#36;{await redis.get('labflow:page:home')}&#96;);

    console.log('&#92;n=== Bug 3: FLUSHDB wipes sessions &amp; rate-limit counters along with cache ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:room:42', JSON.stringify({ v: 1 }), 'EX', 300);
    console.log(&#96;Before FLUSHDB -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    await redis.flushdb();
    console.log(&#96;After FLUSHDB  -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')} (ALL STUDENTS LOGGED OUT!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Observed incident output:</strong></p>
<div class="out">=== Bug 1: Deleting only the entity leaves derived list caches STALE ===
Entity after DEL:        null
Building list (STALE!):  [{"id":42,"seats":30}]
Search result (STALE!):  [{"id":42,"seats":30}]

=== Bug 2: Tag set TTL shorter than page TTL ===
Tag members after 120ms: [] (tag already expired!)
Page still cached &amp; un-invalidatable: {"featuredSeats":30}

=== Bug 3: FLUSHDB wipes sessions &amp; rate-limit counters along with cache ===
Before FLUSHDB -&gt; session=1, rateLimit=1
After FLUSHDB  -&gt; session=0, rateLimit=0 (ALL STUDENTS LOGGED OUT!)</div>

<pre><code class="language-javascript">// Task 2 Starter: 02-invalidation-fixed.mjs
// Complete TODO 1-4 covering Lesson 6.2's 5 invalidation strategies + RESP3 CLIENT TRACKING:
//   TODO 1: Strategy 2 (delete-on-write with UNLINK, not DEL) + TTL safety net
//   TODO 2: Strategy 3 (versioned keys via INCR building:A:v) for O(1) group invalidation
//   TODO 3: Strategy 4 (surrogate-key tags: tag TTL &gt; page TTL, single multi-key UNLINK)
//   TODO 4: Strategy 5 (namespace generation INCR labflow:cache:gen) replacing FLUSHDB + SCAN cleanup
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function invalidateByTag(redis, tagKey) {
  // TODO 3: Read tag members via SMEMBERS; if non-empty, UNLINK all member keys AND tagKey in ONE UNLINK call!
  // Return the number of keys unlinked (0 if empty).
  void redis;
  void tagKey;
  throw new Error('TODO 3: implement invalidateByTag()');
}

async function scanGenerationKeys(redis, gen) {
  // TODO 4a: Use cursor-based SCAN MATCH &#96;labflow:cache:g&#36;{gen}:*&#96; COUNT 200 (never KEYS *)
  // Return the sorted list of matching keys.
  void redis;
  void gen;
  throw new Error('TODO 4a: implement scanGenerationKeys()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 300);
    const ttlBefore = await redis.ttl('labflow:room:42');
    // TODO 1: Replace 0 with non-blocking UNLINK (not DEL) on 'labflow:room:42'
    const unlinked = 0;
    console.log(&#96;room:42 ttlBefore=&#36;{ttlBefore}s -&gt; UNLINK removed=&#36;{unlinked}, exists=&#36;{await redis.exists('labflow:room:42')}&#96;);

    console.log('&#92;n=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===');
    await redis.set('labflow:building:A:v', '7');
    await redis.set('labflow:building:A:v7:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    // TODO 2: Bump 'labflow:building:A:v' with INCR so v7 becomes an orphan with its own TTL
    const newVer = 7;
    const oldStillExists = await redis.exists('labflow:building:A:v7:page:1');
    const oldTtl = await redis.ttl('labflow:building:A:v7:page:1');
    const newKeyVal = await redis.get(&#96;labflow:building:A:v&#36;{newVer}:page:1&#96;);
    console.log(&#96;INCR building:A:v -&gt; v&#36;{newVer} | new key=&#36;{newKeyVal} (miss -&gt; reloads fresh) | orphan v7 exists=&#36;{oldStillExists} (self-expires in &#36;{oldTtl}s)&#96;);

    console.log('&#92;n=== Strategy 4: Surrogate-key tags for irregular derived pages ===');
    const pages = ['labflow:page:home', 'labflow:building:A:page:1', 'labflow:search:iot:page:1'];
    const tagKey = 'labflow:tag:room:42';
    const pipe = redis.pipeline();
    for (const p of pages) pipe.set(p, JSON.stringify({ room42Seats: 30 }), 'EX', 600);
    pipe.sadd(tagKey, ...pages);
    pipe.expire(tagKey, 900); // tag TTL (900s) MUST outlive page TTL (600s)
    await pipe.exec();
    const tagTtl = await redis.ttl(tagKey);
    const pageTtl = await redis.ttl(pages[0]);
    const removedCount = await invalidateByTag(redis, tagKey);
    const remaining = await redis.exists(...pages, tagKey);
    console.log(&#96;Tag TTL (&#36;{tagTtl}s) &gt; Page TTL (&#36;{pageTtl}s) -&gt; single UNLINK removed=&#36;{removedCount}, remaining=&#36;{remaining}&#96;);

    console.log('&#92;n=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:gen', '12');
    await redis.set('labflow:cache:g12:room:42', '{"seats":30}', 'EX', 300);
    await redis.set('labflow:cache:g12:room:43', '{"seats":24}', 'EX', 300);
    // TODO 4b: Replace 12 with INCR on 'labflow:cache:gen' (never FLUSHDB!)
    const nextGen = 12;
    const oldKeys = await scanGenerationKeys(redis, 12);
    console.log(&#96;Bumped labflow:cache:gen -&gt; &#36;{nextGen} | session intact=&#36;{await redis.exists('labflow:session:stu1042')} | rateLimit intact=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    console.log(&#96;SCAN old gen 12 keys (&#36;{oldKeys.length}): [&#36;{oldKeys.join(', ')}]&#96;);

    console.log('&#92;n=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 18 }), 'EX', 300);
    const cliOut = execFileSync('redis-cli', ['-p', String(PORT), '-3'], {
      input: 'CLIENT TRACKING ON&#92;nGET labflow:room:42&#92;nCLIENT TRACKINGINFO&#92;n',
      encoding: 'utf8',
    }).trim();
    console.log(cliOut);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing Task 2:</strong></p>
<div class="out">=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===
room:42 ttlBefore=300s -&gt; UNLINK removed=1, exists=0

=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===
INCR building:A:v -&gt; v8 | new key=null (miss -&gt; reloads fresh) | orphan v7 exists=1 (self-expires in 600s)

=== Strategy 4: Surrogate-key tags for irregular derived pages ===
Tag TTL (900s) &gt; Page TTL (600s) -&gt; single UNLINK removed=4, remaining=0

=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===
Bumped labflow:cache:gen -&gt; 13 | session intact=1 | rateLimit intact=1
SCAN old gen 12 keys (2): [labflow:cache:g12:room:42, labflow:cache:g12:room:43]

=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===
OK
{"id":42,"seats":18}
flags on
redirect 0
prefixes</div>
<p><strong>Done when:</strong> <code>UNLINK</code> removes <code>room:42</code>; <code>INCR building:A:v</code> moves to <code>v8</code> leaving orphan <code>v7</code> with a positive TTL; surrogate tag has <code>Tag TTL &gt; Page TTL</code> and a single <code>UNLINK</code> removes all <code>4</code> keys (<code>remaining=0</code>); bumping <code>labflow:cache:gen</code> keeps <code>session intact=1</code> and <code>rateLimit intact=1</code> while <code>SCAN</code> finds the 2 old keys; and <code>CLIENT TRACKINGINFO</code> reports <code>flags on</code>.</p>

<h4>Task 3 — Survive a hot-key stampede: Single-flight Lua lock, XFetch, and Stale-While-Revalidate</h4>
<p><strong>Why this step:</strong> TTL jitter fixes synchronized expiry across many keys, but does <em>nothing</em> when 60 requests simultaneously miss on a single hot key (<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Lesson 6.3</a>). You reproduce the 60-query stampede and the classic plain-<code>DEL</code> lock-theft bug, then implement all three hot-key defenses: Single-flight with atomic Lua token release (Lua internals are covered in depth in <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>), XFetch probabilistic early recomputation, and Stale-While-Revalidate (SWR).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>03-stampede-buggy.mjs</code> to observe 60 concurrent misses firing <code>dbQueries=60</code>, and slow Worker 1 accidentally deleting Worker 2's lock with plain <code>DEL</code> so Worker 3 enters the critical section simultaneously.</li>
  <li>Complete <code>TODO 1–4</code> in <code>03-stampede-fixed.mjs</code>: collapse 60 misses into <code>1</code> query via <code>SET lock:... token EX 10 NX</code> + short retry polling loop (up to 10 attempts &times; 20 ms, ~200 ms max, before falling back to <code>loader()</code> so slow machines or Docker for Mac still keep <code>dbQueries=1</code>) + conditional Lua release; prove late Worker 1's Lua release returns <code>0</code> leaving Worker 2's lock intact; implement XFetch envelope <code>{ value, delta, expiry }</code>; and implement SWR with logical <code>staleAt</code> &lt; physical <code>EX</code> and a background refresh lock.</li>
</ol>
<pre><code class="language-javascript">// Task 3 Incident: 03-stampede-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], generatedAt: Date.now() };
}

async function getHomepageNaive(redis, key) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const data = await expensiveHomepageQuery();
  await redis.set(key, JSON.stringify(data), 'EX', 60);
  return data;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Hot-key stampede (60 concurrent misses on expired homepage) ===');
    const hotKey = 'labflow:hot:homepage';
    dbQueries = 0;
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 60 }, () =&gt; getHomepageNaive(redis, hotKey)));
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (59 redundant DB queries!) in &#36;{elapsedMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Plain DEL releases ANOTHER worker&#92;'s lock ===');
    const lockKey = 'lock:labflow:hot:homepage';
    const w1Got = await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    console.log(&#96;Worker 1 acquired lock: &#36;{w1Got}&#96;);

    await new Promise((r) =&gt; setTimeout(r, 120));
    const w2Got = await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 2 acquired lock after expiry: &#36;{w2Got} (owner=&#36;{await redis.get(lockKey)})&#96;);

    await redis.del(lockKey); // BUG: deletes Worker 2's active lock!
    console.log(&#96;After Worker 1 plain DEL -&gt; lock owner is now: &#36;{await redis.get(lockKey)} (Worker 2's lock was STOLEN!)&#96;);

    const w3Got = await redis.set(lockKey, 'worker-3-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 3 also acquired lock simultaneously: &#36;{w3Got} (TWO workers in critical section!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Observed incident output</strong> (ms timing will differ on your machine):</p>
<div class="out">=== Bug 1: Hot-key stampede (60 concurrent misses on expired homepage) ===
60 concurrent requests -&gt; dbQueries=60 (59 redundant DB queries!) in 43.0 ms

=== Bug 2: Plain DEL releases ANOTHER worker's lock ===
Worker 1 acquired lock: OK
Worker 2 acquired lock after expiry: OK (owner=worker-2-token)
After Worker 1 plain DEL -&gt; lock owner is now: null (Worker 2's lock was STOLEN!)
Worker 3 also acquired lock simultaneously: OK (TWO workers in critical section!)</div>

<pre><code class="language-javascript">// Task 3 Starter: 03-stampede-fixed.mjs
// Complete TODO 1-4 to defend LabFlow against hot-key stampedes &amp; lock theft (Lesson 6.3):
//   TODO 1: Fix B (Single-flight lock): SET lockKey token EX 10 NX + retry polling (10 x 20ms) + Lua release
//   TODO 2: Prove token-checked Lua release refuses to delete Worker 2's lock when Worker 1 finishes late
//   TODO 3: Fix C (XFetch probabilistic early recomputation): store { value, delta, expiry } envelope
//   TODO 4: Fix D (Stale-While-Revalidate): logical staleAt &lt; physical EX + non-blocking background refresh
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], gen: dbQueries };
}

function jitter(baseSec) {
  return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2)));
}

async function getWithSingleFlight(redis, key, loader, ttlSec = 60) {
  // TODO 1:
  //   1. Check cache via redis.get(key). If hit, return JSON.parse(hit).
  //   2. Try SET &#96;lock:&#36;{key}&#96; token EX 10 NX (token = crypto.randomUUID()).
  //   3. If NOT acquired: poll in a loop up to 10 times (sleep 20ms, re-read redis.get(key);
  //      if hit return JSON.parse(hit)); only after exhausting attempts (~200ms) fallback to loader().
  //   4. If acquired: run loader() in try{}, SET key with EX jitter(ttlSec),
  //      and release lock in finally{} using redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).
  void redis;
  void key;
  void loader;
  void ttlSec;
  void crypto;
  void jitter;
  void RELEASE_LOCK_LUA;
  throw new Error('TODO 1: implement getWithSingleFlight()');
}

async function getWithXFetch(redis, key, loader, ttlSec = 2, beta = 1.0, randFn = Math.random) {
  // TODO 3:
  //   1. Read envelope { value, delta, expiry } from Redis.
  //   2. If present, compute early = now - delta * beta * Math.log(Math.max(1e-9, randFn())).
  //      If early &lt; expiry, return { value, refreshed: false }.
  //   3. Otherwise measure loader() time -&gt; delta (ms), write envelope with EX ttlSec + 1,
  //      and return { value, refreshed: true, delta }.
  void redis;
  void key;
  void loader;
  void ttlSec;
  void beta;
  void randFn;
  throw new Error('TODO 3: implement getWithXFetch()');
}

async function getWithSWR(redis, key, loader, softTtlMs = 120, hardTtlSec = 60) {
  // TODO 4:
  //   1. Read envelope { value, staleAt } from Redis.
  //   2. If fresh (now &lt; staleAt), return { value, status: 'FRESH', refreshPromise: null }.
  //   3. If stale (now &gt;= staleAt), try SET &#96;refresh:&#36;{key}&#96; token EX 10 NX;
  //      if acquired, trigger background refresh (do NOT await before returning!) and release via Lua in finally{},
  //      and immediately return { value, status: 'STALE_SERVED', refreshPromise }.
  //   4. If missing, load synchronously, store { value, staleAt: Date.now() + softTtlMs } with EX hardTtlSec,
  //      and return { value, status: 'COLD_MISS', refreshPromise: null }.
  void redis;
  void key;
  void loader;
  void softTtlMs;
  void hardTtlSec;
  throw new Error('TODO 4: implement getWithSWR()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===');
    dbQueries = 0;
    const t0 = performance.now();
    const results = await Promise.all(
      Array.from({ length: 60 }, () =&gt; getWithSingleFlight(redis, 'labflow:hot:homepage', expensiveHomepageQuery)),
    );
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (down from 60!), all got gen=&#36;{results[0].gen} in &#36;{(performance.now() - t0).toFixed(1)} ms&#96;);

    console.log('&#92;n=== Fix 2: Token-checked Lua release protects Worker 2&#92;'s lock ===');
    const lockKey = 'lock:labflow:safe-demo';
    await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    await new Promise((r) =&gt; setTimeout(r, 120));
    await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    // TODO 2: Call redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-1-token') (must return 0),
    //         check ownerStillW2 = await redis.get(lockKey), then release with 'worker-2-token' (must return 1).
    const w1Released = -1;
    const ownerStillW2 = await redis.get(lockKey);
    const w2Released = -1;
    console.log(&#96;Late Worker 1 Lua release -&gt; &#36;{w1Released} | owner still="&#36;{ownerStillW2}" | Worker 2 Lua release -&gt; &#36;{w2Released}&#96;);

    console.log('&#92;n=== Fix 3: XFetch probabilistic early recomputation ===');
    dbQueries = 1;
    const xfKey = 'labflow:xfetch:homepage';
    await redis.set(xfKey, JSON.stringify({ value: { gen: 1 }, delta: 80, expiry: Date.now() + 200 }), 'EX', 10);
    const rA = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.8);
    const rB = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.01);
    console.log(&#96;Reader A (rand=0.80): refreshed=&#36;{rA.refreshed}, gen=&#36;{rA.value.gen}&#96;);
    console.log(&#96;Reader B (rand=0.01): refreshed=&#36;{rB.refreshed}, new gen=&#36;{rB.value.gen} (refreshed BEFORE expiry, dbQueries=&#36;{dbQueries - 1})&#96;);

    console.log('&#92;n=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===');
    dbQueries = 0;
    const swrKey = 'labflow:swr:homepage';
    await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    await new Promise((r) =&gt; setTimeout(r, 130));
    const tSwr0 = performance.now();
    const swrRes = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Stale read returned immediately in &#36;{(performance.now() - tSwr0).toFixed(2)} ms -&gt; status=&#36;{swrRes.status}, served gen=&#36;{swrRes.value.gen}&#96;);
    if (swrRes.refreshPromise) await swrRes.refreshPromise;
    const afterRefresh = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Next read after background refresh -&gt; status=&#36;{afterRefresh.status}, gen=&#36;{afterRefresh.value.gen}, hardTTL=&#36;{await redis.ttl(swrKey)}s&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing Task 3</strong> (ms timings will differ on your machine):</p>
<div class="out">=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===
60 concurrent requests -&gt; dbQueries=1 (down from 60!), all got gen=1 in 44.6 ms

=== Fix 2: Token-checked Lua release protects Worker 2's lock ===
Late Worker 1 Lua release -&gt; 0 | owner still="worker-2-token" | Worker 2 Lua release -&gt; 1

=== Fix 3: XFetch probabilistic early recomputation ===
Reader A (rand=0.80): refreshed=false, gen=1
Reader B (rand=0.01): refreshed=true, new gen=2 (refreshed BEFORE expiry, dbQueries=1)

=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===
Stale read returned immediately in 0.45 ms -&gt; status=STALE_SERVED, served gen=1
Next read after background refresh -&gt; status=FRESH, gen=2, hardTTL=60s</div>
<p><strong>Done when:</strong> 60 concurrent requests trigger <code>dbQueries=1</code>; late Worker 1's Lua release returns <code>0</code> leaving <code>worker-2-token</code> intact; XFetch serves cached on <code>0.80</code> and refreshes early to <code>gen=2</code> on <code>0.01</code>; and SWR returns <code>STALE_SERVED</code> immediately (&lt; 5 ms) while the next read after background refresh gets <code>FRESH</code> <code>gen=2</code>.</p>

<h4>Task 4 — Resolve Cache-DB consistency races and Read-Your-Own-Writes under replica lag</h4>
<p><strong>Why this step:</strong> There is no transaction spanning PostgreSQL and Redis (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Lesson 6.4</a>; note that Redis <code>MULTI</code> only makes Redis commands atomic with each other, covered in <a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Lesson 7.1</a>). You reproduce all four real-world consistency failures, prove why write-DB-then-<code>UNLINK</code> is the right default, catch the surviving T0&rarr;T3 slow-reader race with delayed double <code>UNLINK</code>, and solve the #1 user bug on systems with read replicas: read-your-own-writes via primary pinning.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>04-consistency-buggy.mjs</code> to watch all four failures happen deterministically: delete-then-update caches stale <code>129900</code>; concurrent writers leave stale <code>12</code> while DB is <code>20</code>; a slow reader writes back stale <code>OPEN</code> after a valid <code>UNLINK</code>; and read-replica lag poisons a student's profile cache with <code>"Old bio"</code> for 300 s.</li>
  <li>Complete <code>TODO 1–4</code> in <code>04-consistency-fixed.mjs</code>: switch concurrent writers to write-then-<code>UNLINK</code>; implement <code>writeAndDelayedDoubleDelete()</code> returning <code>{ secondDelete }</code> so you can observe <code>cache=OPEN</code> right after T3 and <code>cache=null</code> after the delayed second <code>UNLINK</code>; implement <code>updateBioAndPin()</code> + <code>readBioSafe()</code> using <code>pin:user:&lt;id&gt;</code> and never caching from a replica; and implement <code>chooseConsistencyStrategy({ strongConsistencyRequired, manyUncontrolledWriters, hasReadReplica, userSeesOwnWrite } = {})</code> (all four properties are optional booleans defaulting to <code>false</code>).</li>
</ol>
<pre><code class="language-javascript">// Task 4 Incident: 04-consistency-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Delete-then-update (reader slips into window) ===');
    let dbPrice = 129900;
    const k1 = 'labflow:fee:room42';
    await redis.set(k1, String(dbPrice), 'EX', 300);
    const writer1 = (async () =&gt; {
      await redis.unlink(k1);
      await new Promise((r) =&gt; setTimeout(r, 40));
      dbPrice = 99900;
    })();
    const reader1 = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      if ((await redis.get(k1)) === null) await redis.set(k1, String(dbPrice), 'EX', 300);
    })();
    await Promise.all([writer1, reader1]);
    console.log(&#96;DB fee=&#36;{dbPrice}, Redis cache=&#36;{await redis.get(k1)} (STALE for 300s!)&#96;);

    console.log('&#92;n=== Bug 2: Update-DB-then-update-cache (writer A/B race) ===');
    let dbQuota = 10;
    const k2 = 'labflow:quota:room42';
    const writerA = (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 40)); await redis.set(k2, '12', 'EX', 300); })();
    const writerB = (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.set(k2, '20', 'EX', 300); })();
    await Promise.all([writerA, writerB]);
    console.log(&#96;DB quota=&#36;{dbQuota}, Redis cache=&#36;{await redis.get(k2)} (older writer A overwrote newer B!)&#96;);

    console.log('&#92;n=== Bug 3: The rare race that survives write-then-delete (T0-&gt;T3) ===');
    let dbStatus = 'OPEN';
    const k3 = 'labflow:status:room42';
    const slowReader = (async () =&gt; {
      if ((await redis.get(k3)) === null) {
        const snapshot = dbStatus;
        await new Promise((r) =&gt; setTimeout(r, 40));
        await redis.set(k3, snapshot, 'EX', 300);
      }
    })();
    const goodWriter = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      dbStatus = 'MAINTENANCE';
      await redis.unlink(k3);
    })();
    await Promise.all([slowReader, goodWriter]);
    console.log(&#96;DB status=&#36;{dbStatus}, Redis cache=&#36;{await redis.get(k3)} (slow reader wrote back stale value at T3!)&#96;);

    console.log('&#92;n=== Bug 4: Read-Your-Own-Writes broken by read-replica lag ===');
    let primaryBio = 'Old bio', replicaBio = 'Old bio';
    const k4 = 'labflow:profile:1042';
    primaryBio = 'SWP391 Backend Lead';
    setTimeout(() =&gt; { replicaBio = primaryBio; }, 60);
    await redis.unlink(k4);
    if ((await redis.get(k4)) === null) await redis.set(k4, replicaBio, 'EX', 300);
    await new Promise((r) =&gt; setTimeout(r, 80));
    console.log(&#96;Primary="&#36;{primaryBio}", Replica="&#36;{replicaBio}", Redis cache="&#36;{await redis.get(k4)}" (poisoned for 300s!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Observed incident output:</strong></p>
<div class="out">=== Bug 1: Delete-then-update (reader slips into window) ===
DB fee=99900, Redis cache=129900 (STALE for 300s!)

=== Bug 2: Update-DB-then-update-cache (writer A/B race) ===
DB quota=20, Redis cache=12 (older writer A overwrote newer B!)

=== Bug 3: The rare race that survives write-then-delete (T0-&gt;T3) ===
DB status=MAINTENANCE, Redis cache=OPEN (slow reader wrote back stale value at T3!)

=== Bug 4: Read-Your-Own-Writes broken by read-replica lag ===
Primary="SWP391 Backend Lead", Replica="SWP391 Backend Lead", Redis cache="Old bio" (poisoned for 300s!)</div>

<pre><code class="language-javascript">// Task 4 Starter: 04-consistency-fixed.mjs
// Complete TODO 1-4 to fix LabFlow's Cache-DB consistency issues (Lesson 6.4):
//   TODO 1: Use best write order (update DB FIRST, then UNLINK cache) for concurrent writers
//   TODO 2: Narrow the surviving T0-&gt;T3 slow-reader race with delayed double UNLINK
//   TODO 3: Fix Read-Your-Own-Writes under replica lag using primary pinning (&#96;pin:user:&lt;id&gt;&#96;)
//           and NEVER populating Redis cache from a read replica
//   TODO 4: Implement chooseConsistencyStrategy() matching Lesson 6.4's pragmatic advice
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function writeAndDelayedDoubleDelete(redis, key, updateDbFn, delayMs = 70) {
  // TODO 2:
  //   1. Call await updateDbFn() FIRST.
  //   2. Immediately await redis.unlink(key).catch(() =&gt; {}) (TTL is the safety net).
  //   3. Schedule a second redis.unlink(key) after delayMs and return { secondDelete }
  //      (wrap the Promise in an object so &#96;await writeAndDelayedDoubleDelete(...)&#96; does not wait for the timer!).
  void redis;
  void key;
  void updateDbFn;
  void delayMs;
  throw new Error('TODO 2: implement writeAndDelayedDoubleDelete()');
}

async function updateBioAndPin(redis, userId, newBio, writePrimaryFn) {
  // TODO 3a: Write to primary first, UNLINK &#96;labflow:profile:&#36;{userId}&#96;,
  //          and SET &#96;pin:user:&#36;{userId}&#96; '1' EX 10 so this user reads primary briefly.
  void redis;
  void userId;
  void newBio;
  void writePrimaryFn;
  throw new Error('TODO 3a: implement updateBioAndPin()');
}

async function readBioSafe(redis, userId, readPrimaryFn, readReplicaFn) {
  // TODO 3b:
  //   1. Check &#96;(await redis.exists('pin:user:' + userId)) === 1&#96;.
  //   2. If pinned -&gt; return &#96;{ bio: await readPrimaryFn(), source: 'primary-pinned' }&#96;.
  //   3. If not pinned -&gt; check Redis cache; on hit return &#96;{ bio: hit, source: 'cache' }&#96;.
  //   4. On miss from replica -&gt; return &#96;{ bio: await readReplicaFn(), source: 'replica-no-cache' }&#96; (NEVER cache!).
  void redis;
  void userId;
  void readPrimaryFn;
  void readReplicaFn;
  throw new Error('TODO 3b: implement readBioSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.strongConsistencyRequired=false] - seat lock / bank balance -&gt; 'dont-cache'
 * @param {boolean} [opts.manyUncontrolledWriters=false] - admin SQL / ETL / 3rd-party -&gt; 'cdc-debezium'
 * @param {boolean} [opts.hasReadReplica=false] - read replica exists
 * @param {boolean} [opts.userSeesOwnWrite=false] - user reloads right after editing
 * @returns {'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'}
 */
function chooseConsistencyStrategy({
  strongConsistencyRequired = false,
  manyUncontrolledWriters = false,
  hasReadReplica = false,
  userSeesOwnWrite = false,
} = {}) {
  // TODO 4: Return 'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'
  void strongConsistencyRequired;
  void manyUncontrolledWriters;
  void hasReadReplica;
  void userSeesOwnWrite;
  throw new Error('TODO 4: implement chooseConsistencyStrategy()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===');
    let dbQuota = 10;
    const k1 = 'labflow:quota:room42';
    await redis.set(k1, '10', 'EX', 300);
    // TODO 1: Replace redis.set() in both writers with redis.unlink(k1) AFTER updating dbQuota
    await Promise.all([
      (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 35)); await redis.set(k1, '12', 'EX', 300); })(),
      (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.set(k1, '20', 'EX', 300); })(),
    ]);
    await redis.set(k1, (await redis.get(k1)) ?? String(dbQuota), 'EX', 300);
    console.log(&#96;DB quota=&#36;{dbQuota}, cache after next read=&#36;{await redis.get(k1)} (consistent!)&#96;);

    console.log('&#92;n=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===');
    let dbStatus = 'OPEN';
    let secondDeletePromise;
    const k2 = 'labflow:status:room42';
    await Promise.all([
      (async () =&gt; {
        if ((await redis.get(k2)) === null) {
          const snapshot = dbStatus;
          await new Promise((r) =&gt; setTimeout(r, 35));
          await redis.set(k2, snapshot, 'EX', 300);
        }
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        const res = await writeAndDelayedDoubleDelete(redis, k2, async () =&gt; { dbStatus = 'MAINTENANCE'; }, 70);
        secondDeletePromise = res.secondDelete;
      })(),
    ]);
    console.log(&#96;Right after T3 (before 2nd UNLINK): cache=&#36;{await redis.get(k2)}&#96;);
    await secondDeletePromise;
    console.log(&#96;After delayed 2nd UNLINK:           cache=&#36;{await redis.get(k2)} (stale write-back evicted -&gt; next read gets "&#36;{dbStatus}")&#96;);

    console.log('&#92;n=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===');
    let primaryBio = 'Old bio';
    let replicaBio = 'Old bio';
    await updateBioAndPin(redis, 1042, 'SWP391 Backend Lead', async (bio) =&gt; {
      primaryBio = bio;
      setTimeout(() =&gt; { replicaBio = bio; }, 60);
    });
    const immediateRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;Immediate reload -&gt; bio="&#36;{immediateRead.bio}", source=&#36;{immediateRead.source}, cache=&#36;{await redis.get('labflow:profile:1042')} (NOT poisoned!)&#96;);
    await new Promise((r) =&gt; setTimeout(r, 80));
    await redis.unlink('pin:user:1042');
    const laterRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;After replica caught up -&gt; bio="&#36;{laterRead.bio}", source=&#36;{laterRead.source}&#96;);

    console.log('&#92;n=== Fix 4: Consistency strategy decision matrix ===');
    const cases = [
      { name: 'Room reservation seat lock / balance', opts: { strongConsistencyRequired: true }, expected: 'dont-cache' },
      { name: 'Lab room description (60s stale OK)', opts: {}, expected: 'write-then-unlink+ttl' },
      { name: 'Student profile edit with read replica', opts: { hasReadReplica: true, userSeesOwnWrite: true }, expected: 'primary-pin+write-then-unlink' },
      { name: 'Catalog updated by app + admin SQL + ETL', opts: { manyUncontrolledWriters: true }, expected: 'cdc-debezium' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseConsistencyStrategy(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Strategy selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing Task 4:</strong></p>
<div class="out">=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===
DB quota=20, cache after next read=20 (consistent!)

=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===
Right after T3 (before 2nd UNLINK): cache=OPEN
After delayed 2nd UNLINK:           cache=null (stale write-back evicted -&gt; next read gets "MAINTENANCE")

=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===
Immediate reload -&gt; bio="SWP391 Backend Lead", source=primary-pinned, cache=null (NOT poisoned!)
After replica caught up -&gt; bio="SWP391 Backend Lead", source=replica-no-cache

=== Fix 4: Consistency strategy decision matrix ===
  [OK] Room reservation seat lock / balance -&gt; dont-cache
  [OK] Lab room description (60s stale OK) -&gt; write-then-unlink+ttl
  [OK] Student profile edit with read replica -&gt; primary-pin+write-then-unlink
  [OK] Catalog updated by app + admin SQL + ETL -&gt; cdc-debezium
Strategy selector matched: 4/4</div>
<p><strong>Done when:</strong> Concurrent writers leave <code>cache=20</code> matching DB; delayed double delete shows <code>cache=OPEN</code> right after T3 and <code>cache=null</code> after the 2nd <code>UNLINK</code>; immediate profile reload returns <code>SWP391 Backend Lead</code> with <code>source=primary-pinned</code> and <code>cache=null</code>; and strategy selector matches <code>4/4</code>.</p>

<h4>Task 5 — Measure whether your cache helps: per-cache metrics, Work Avoided, and SLOWLOG</h4>
<p><strong>Why this step:</strong> Global <code>INFO stats</code> counters are cumulative since startup and mix sessions, rate limiters, and caches together (<a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Lesson 6.5</a>). A "healthy" 83.8% global hit ratio can hide a broken 20% cache, and a 99% cache on a 0.5 ms lookup is worth far less than a 60% cache on a 120 ms report. You also practice spotting no-TTL key leaks via <code>INFO keyspace</code> and diagnosing a blocking command with <code>SLOWLOG</code>, <code>INFO commandstats</code>, and <code>LATENCY LATEST</code> (see also <a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Lesson 12.3</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save <code>05-metrics-slowlog.mjs</code> and implement <code>TODO 1–4</code>: parse two snapshots of <code>INFO stats</code> and subtract them; parse <code>INFO keyspace</code> to compute <code>keys - expires</code> (finding 2 leaked keys without TTL); instrument <code>cached(redis, metrics, name, key, loader, ttl)</code> to separate <code>session</code> (100%) from <code>room-detail</code> (20%); compute <code>workAvoidedMs = hits * (avgMissMs - avgHitMs)</code> comparing Cache A (99% on 0.5 ms) vs Cache B (60% on 120 ms); and trigger a 120,000-field <code>HGETALL</code> right after resetting and setting <code>slowlog-log-slower-than 100</code> (100 &mu;s) + <code>latency-monitor-threshold 1</code> (1 ms) to read the exact culprit in <code>SLOWLOG GET</code>, <code>INFO commandstats</code>, and <code>LATENCY LATEST</code>. (If <code>SLOWLOG LEN</code> is still <code>0</code> on an unusually fast machine, increase the hash size to <code>200_000</code> fields.)</li>
</ol>
<pre><code class="language-javascript">// Task 5 Starter: 05-metrics-slowlog.mjs
// Complete TODO 1-4 to measure whether LabFlow's caches actually help (Lesson 6.5):
//   TODO 1: Parse INFO stats twice (delta hit rate) + parse INFO keyspace to spot keys without TTL
//   TODO 2: Implement per-cache wrapper cached() &amp; summary() to unmask a 20% room cache behind 99% sessions
//   TODO 3: Compute Work Avoided = hits * (avgMissMs - avgHitMs) to compare Cache A vs Cache B
//   TODO 4: Configure slowlog-log-slower-than (100 us) &amp; latency-monitor-threshold (1 ms), run HGETALL,
//           and diagnose the culprit using SLOWLOG LEN/GET, INFO commandstats, and LATENCY LATEST
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

function parseInfoFields(infoText, fieldNames) {
  // TODO 1a: Parse "key:value" lines from INFO output and return an object with numeric values
  void infoText;
  void fieldNames;
  throw new Error('TODO 1a: implement parseInfoFields()');
}

function parseKeyspaceDb0(keyspaceText) {
  // TODO 1b: Match /db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/ and return { keys, expires, avgTtl, noTtl }
  void keyspaceText;
  throw new Error('TODO 1b: implement parseKeyspaceDb0()');
}

function createCacheMetrics() {
  const stats = new Map();
  function ensure(name) {
    if (!stats.has(name)) stats.set(name, { hits: 0, misses: 0, hitMsTotal: 0, missMsTotal: 0 });
    return stats.get(name);
  }
  return {
    recordHit(name, ms) {
      const s = ensure(name);
      s.hits++;
      s.hitMsTotal += ms;
    },
    recordMiss(name, ms) {
      const s = ensure(name);
      s.misses++;
      s.missMsTotal += ms;
    },
    summary(name) {
      // TODO 2 &amp; 3: Return { hits, misses, hitRatePct, avgHitMs, avgMissMs, workAvoidedMs }
      //             where workAvoidedMs = Math.max(0, hits * (avgMissMs - avgHitMs))
      void name;
      throw new Error('TODO 2-3: implement summary()');
    },
  };
}

async function cached(redis, metrics, name, key, loader, ttlSec = 120) {
  // TODO 2: Measure elapsed time with performance.now(), GET key (wrapped in try/catch),
  //         record hit or miss in metrics, and populate cache with upward jitter on miss.
  void redis;
  void metrics;
  void name;
  void key;
  void loader;
  void ttlSec;
  throw new Error('TODO 2: implement cached()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!
    await redis.call('CLIENT', 'SETNAME', 'labflow-api-worker');

    // Seed 2 keys WITHOUT TTL (simulating a leak) + 50 session keys WITH TTL
    await redis.set('labflow:leaked:temp1', 'orphan');
    await redis.set('labflow:leaked:temp2', 'orphan');
    for (let i = 1; i &lt;= 50; i++) {
      await redis.set(&#96;labflow:sess:&#36;{i}&#96;, JSON.stringify({ uid: i }), 'EX', 3600);
    }

    console.log('=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===');
    const s1 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const metrics = createCacheMetrics();
    for (let i = 0; i &lt; 400; i++) {
      const id = (i % 50) + 1;
      await cached(redis, metrics, 'session', &#96;labflow:sess:&#36;{id}&#96;, async () =&gt; ({ uid: id }), 3600);
    }
    await cached(redis, metrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    const roomMetrics = createCacheMetrics();
    for (let i = 1; i &lt;= 20; i++) {
      await cached(redis, roomMetrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    }
    for (let i = 100; i &lt; 180; i++) {
      await cached(redis, roomMetrics, 'room-detail', &#96;labflow:room:&#36;{i}&#96;, async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 2));
        return { id: i };
      }, 120);
    }

    const s2 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const dHits = s2.keyspace_hits - s1.keyspace_hits;
    const dMisses = s2.keyspace_misses - s1.keyspace_misses;
    const ks = parseKeyspaceDb0(await redis.info('keyspace'));
    console.log(&#96;Global INFO delta: hits=&#36;{dHits}, misses=&#36;{dMisses}, globalHitRate=&#36;{((dHits / (dHits + dMisses)) * 100).toFixed(1)}%, evicted_keys=&#36;{s2.evicted_keys}&#96;);
    console.log(&#96;Per-cache -&gt; session:     &#36;{JSON.stringify(metrics.summary('session'))}&#96;);
    console.log(&#96;Per-cache -&gt; room-detail: &#36;{JSON.stringify(roomMetrics.summary('room-detail'))}&#96;);
    console.log(&#96;INFO keyspace db0: keys=&#36;{ks.keys}, expires=&#36;{ks.expires}, keysWithoutTTL=&#36;{ks.noTtl} (spot the 2 leaked keys!)&#96;);

    console.log('&#92;n=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===');
    const waMetrics = createCacheMetrics();
    for (let i = 0; i &lt; 99; i++) waMetrics.recordHit('fast-lookup-A', 0.3);
    waMetrics.recordMiss('fast-lookup-A', 0.5);
    for (let i = 0; i &lt; 60; i++) waMetrics.recordHit('heavy-report-B', 0.4);
    for (let i = 0; i &lt; 40; i++) waMetrics.recordMiss('heavy-report-B', 120.0);
    const sumA = waMetrics.summary('fast-lookup-A');
    const sumB = waMetrics.summary('heavy-report-B');
    console.log(&#96;Cache A (99% on 0.5ms):   hitRate=&#36;{sumA.hitRatePct}%, workAvoided=&#36;{sumA.workAvoidedMs} ms&#96;);
    console.log(&#96;Cache B (60% on 120ms):   hitRate=&#36;{sumB.hitRatePct}%, workAvoided=&#36;{sumB.workAvoidedMs} ms&#96;);
    console.log(&#96;Winner by Work Avoided:   &#36;{sumB.workAvoidedMs &gt; sumA.workAvoidedMs ? 'Cache B' : 'Cache A'} (&#36;{(sumB.workAvoidedMs / sumA.workAvoidedMs).toFixed(0)}x more DB time saved!)&#96;);

    console.log('&#92;n=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===');
    const bigHash = 'labflow:legacy:big_audit';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 120_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) args.push(&#96;k&#36;{j}&#96;, &#96;v&#36;{j}&#96;);
      pipe.hset(bigHash, ...args);
    }
    await pipe.exec();
    // Reset and enable SLOWLOG (100 us) &amp; LATENCY (1 ms) right after seeding so only HGETALL is recorded
    await redis.call('SLOWLOG', 'RESET');
    await redis.call('LATENCY', 'RESET');
    await redis.call('CONFIG', 'SET', 'slowlog-log-slower-than', '100'); // 100 us = 0.1 ms
    await redis.call('CONFIG', 'SET', 'latency-monitor-threshold', '1'); // 1 ms
    await redis.hgetall(bigHash);

    // TODO 4: Read SLOWLOG LEN, SLOWLOG GET 3, INFO commandstats (cmdstat_get &amp; cmdstat_hgetall),
    //         and LATENCY LATEST, then print the offending command and client name.
    throw new Error('TODO 4: print SLOWLOG, INFO commandstats, and LATENCY LATEST');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing Task 5</strong> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your ms/us timings and <code>LATENCY LATEST</code> will differ):</p>
<div class="out">=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===
Global INFO delta: hits=420, misses=81, globalHitRate=83.8%, evicted_keys=0
Per-cache -&gt; session:     {"hits":400,"misses":0,"hitRatePct":100,"avgHitMs":0.29,"avgMissMs":0,"workAvoidedMs":0}
Per-cache -&gt; room-detail: {"hits":20,"misses":80,"hitRatePct":20,"avgHitMs":0.1,"avgMissMs":2.56,"workAvoidedMs":49.1}
INFO keyspace db0: keys=133, expires=131, keysWithoutTTL=2 (spot the 2 leaked keys!)

=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===
Cache A (99% on 0.5ms):   hitRate=99%, workAvoided=19.8 ms
Cache B (60% on 120ms):   hitRate=60%, workAvoided=7176 ms
Winner by Work Avoided:   Cache B (362x more DB time saved!)

=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===
SLOWLOG LEN: 1
  entry#0: 10.47 ms (10471 us) | cmd="hgetall labflow:legacy:big_audit" | client="labflow-api-worker"
commandstats -&gt; cmdstat_get:calls=501,usec=351,usec_per_call=0.70,rejected_calls=0,failed_calls=0
commandstats -&gt; cmdstat_hgetall:calls=1,usec=10471,usec_per_call=10471.00,rejected_calls=0,failed_calls=0
LATENCY LATEST events: command(latest=10ms,max=10ms)</div>
<p><strong>Done when:</strong> Two-sample delta reports <code>globalHitRate=83.8%</code> while per-cache metrics expose <code>room-detail</code> at <code>hitRatePct=20</code>; <code>INFO keyspace</code> reports <code>keysWithoutTTL=2</code>; <code>Cache B</code> beats <code>Cache A</code> by &gt; 300&times; in <code>workAvoidedMs</code>; and <code>SLOWLOG</code> plus <code>INFO commandstats</code> explicitly identify <code>hgetall</code> from <code>labflow-api-worker</code>.</p>

<h4>Task 6 — 2 AM Incident PR Audit: diagnose and fix 4 silent Chapter 6 bugs</h4>
<p><strong>Why this step:</strong> On the job, you rarely write a cache from scratch — you review a teammate's PR or debug a 2 AM staging incident where unit tests look green while production quietly degrades. This audit combines four real Chapter 6 bugs into one script.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>06-incident-pr-audit.mjs</code> unmodified and observe <code>AUDIT RESULT: 0/4 passed</code>.</li>
  <li>Diagnose and fix all four functions (<code>getEquipment</code>, <code>flushCatalogCache</code> + <code>cacheTaggedPage</code>, <code>releaseLock</code>, <code>updateStudentBio</code>) without modifying <code>runAudit()</code> until it prints <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
// Provided from Task 3 — use this atomic Lua script in releaseLock() to fix Bug 3:
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

// BUG 1 (Lesson 6.1 &amp; 6.3): No try/catch degrade on Redis outage AND no null-sentinel caching
async function getEquipment(redis, id, dbLoad) {
  const key = &#96;labflow:eq:&#36;{id}&#96;;
  const raw = await redis.get(key);
  if (raw !== null) return JSON.parse(raw);
  const row = await dbLoad(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

// BUG 2 (Lesson 6.2): Runs FLUSHDB (wipes sessions!) AND sets tag TTL &lt; page TTL
async function flushCatalogCache(redis) {
  await redis.flushdb();
}

async function cacheTaggedPage(redis, pageKey, tagKey, payload) {
  await redis.set(pageKey, JSON.stringify(payload), 'EX', 600);
  await redis.sadd(tagKey, pageKey);
  await redis.expire(tagKey, 120); // BUG: shorter than page TTL (600s)!
}

// BUG 3 (Lesson 6.3): Releases single-flight lock using plain DEL
async function releaseLock(redis, lockKey, _myToken) {
  return redis.del(lockKey);
}

// BUG 4 (Lesson 6.4): Delete-then-update order AND no primary pin after write
async function updateStudentBio(redis, userId, newBio, writePrimary) {
  await redis.unlink(&#96;labflow:bio:&#36;{userId}&#96;); // BUG: deleted BEFORE DB update!
  await writePrimary(newBio);
}

async function runAudit() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    // Check 1: Graceful degrade + null-sentinel caching
    let c1DegradeOk = false;
    const dead = new Redis({ host: '127.0.0.1', port: PORT + 25, maxRetriesPerRequest: 0, enableOfflineQueue: false, retryStrategy: () =&gt; null });
    dead.on('error', () =&gt; {});
    try {
      const r = await getEquipment(dead, 7, async () =&gt; ({ id: 7, name: 'Oscilloscope' }));
      c1DegradeOk = r?.name === 'Oscilloscope';
    } catch { c1DegradeOk = false; } finally { dead.disconnect(); }
    let missCalls = 0;
    for (let i = 0; i &lt; 4; i++) await getEquipment(redis, 99999, async () =&gt; { missCalls++; return null; });
    const c1Ok = c1DegradeOk &amp;&amp; missCalls === 1;
    if (c1Ok) passed++;
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=&#36;{c1DegradeOk}, missingIdDbCalls=&#36;{missCalls} (need 1)&#96;);

    // Check 2: Generation bump preserves sessions + tag TTL &gt; page TTL
    await redis.set('labflow:session:keepme', 'alive', 'EX', 3600);
    await redis.set('labflow:cache:gen', '1');
    await flushCatalogCache(redis);
    const sessionAlive = (await redis.exists('labflow:session:keepme')) === 1;
    const genAfter = Number(await redis.get('labflow:cache:gen'));
    await cacheTaggedPage(redis, 'labflow:page:eq', 'labflow:tag:eq:7', { ok: true });
    const pageTtl = await redis.ttl('labflow:page:eq');
    const tagTtl = await redis.ttl('labflow:tag:eq:7');
    const c2Ok = sessionAlive &amp;&amp; genAfter === 2 &amp;&amp; tagTtl &gt; pageTtl;
    if (c2Ok) passed++;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=&#36;{sessionAlive}, gen=&#36;{genAfter}, tagTtl=&#36;{tagTtl}s &gt; pageTtl=&#36;{pageTtl}s&#96;);

    // Check 3: Conditional Lua lock release does not delete another worker's lock
    const lk = 'lock:labflow:audit';
    await redis.set(lk, 'worker-2-token', 'EX', 30, 'NX');
    const staleRelease = await releaseLock(redis, lk, 'worker-1-stale-token');
    const stillW2 = (await redis.get(lk)) === 'worker-2-token';
    const ownerRelease = await releaseLock(redis, lk, 'worker-2-token');
    const c3Ok = staleRelease === 0 &amp;&amp; stillW2 &amp;&amp; ownerRelease === 1;
    if (c3Ok) passed++;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (6.3 Token lock release): staleRelease=&#36;{staleRelease}, w2Intact=&#36;{stillW2}, ownerRelease=&#36;{ownerRelease}&#96;);

    // Check 4: Write-then-UNLINK order + primary pinning
    const kBio = 'labflow:bio:1042';
    let dbBio = 'Old bio';
    await redis.set(kBio, dbBio, 'EX', 300);
    const writer = updateStudentBio(redis, 1042, 'New bio', async (b) =&gt; { await new Promise((r) =&gt; setTimeout(r, 35)); dbBio = b; });
    const concurrentReader = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      if ((await redis.get(kBio)) === null) await redis.set(kBio, dbBio, 'EX', 300);
    })();
    await Promise.all([writer, concurrentReader]);
    const cacheAfter = await redis.get(kBio);
    const pinned = (await redis.exists('pin:user:1042')) === 1;
    const c4Ok = cacheAfter === null &amp;&amp; pinned;
    if (c4Ok) passed++;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=&#36;{cacheAfter}, pinned=&#36;{pinned}&#96;);

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
  }
}

runAudit().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Initial failing audit output:</strong></p>
<div class="out">[FAIL] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=false, missingIdDbCalls=4 (need 1)
[FAIL] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=false, gen=0, tagTtl=120s &gt; pageTtl=600s
[FAIL] Check 3 (6.3 Token lock release): staleRelease=1, w2Intact=false, ownerRelease=0
[FAIL] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=Old bio, pinned=false

AUDIT RESULT: 0/4 passed</div>
<p><strong>Expected output after fixing all 4 bugs:</strong></p>
<div class="out">[PASS] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=true, missingIdDbCalls=1 (need 1)
[PASS] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=true, gen=2, tagTtl=900s &gt; pageTtl=600s
[PASS] Check 3 (6.3 Token lock release): staleRelease=0, w2Intact=true, ownerRelease=1
[PASS] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=null, pinned=true

AUDIT RESULT: 4/4 passed</div>
<p><strong>Done when:</strong> Every check prints <code>[PASS]</code> and the final line reports <code>AUDIT RESULT: 4/4 passed</code> without touching <code>runAudit()</code>.</p>

<h3>⚠️ Common mistakes</h3>
<ul>
  <li><strong>Symptom:</strong> One 10-second Redis restart causes 100% HTTP 500 across read endpoints.<br><strong>Cause:</strong> Calling <code>redis.get()</code> / <code>redis.set()</code> without <code>try/catch</code> turns a soft cache into a hard dependency.<br><strong>Fix:</strong> Wrap every cache read/write in <code>try/catch</code>, log a throttled metric, and treat Redis errors as a cache miss.</li>
  <li><strong>Symptom:</strong> Adding TTL jitter still leaves PostgreSQL crushed whenever the homepage key expires.<br><strong>Cause:</strong> Jitter spreads expiries across <em>many</em> keys (synchronized expiry), not 200 concurrent misses on <em>one</em> hot key.<br><strong>Fix:</strong> Combine jitter with Single-flight (<code>SET NX EX</code> + Lua release), XFetch, or Stale-While-Revalidate.</li>
  <li><strong>Symptom:</strong> A user edits their profile, reloads immediately, and sees the old bio for 5 minutes even though <code>UNLINK</code> ran after the database commit.<br><strong>Cause:</strong> Read-replica lag — the miss hit a replica 40 ms behind primary and cached the pre-write row for the full TTL.<br><strong>Fix:</strong> Set a short primary pin (<code>SET pin:user:&lt;id&gt; 1 EX 10</code>) after writes, and never populate Redis from a lagging read replica.</li>
  <li><strong>Symptom:</strong> Global <code>INFO stats</code> shows a 95% hit rate while database CPU keeps climbing, or running <code>MONITOR</code> to debug makes latency worse.<br><strong>Cause:</strong> Global counters mix 99%-hit sessions with failing caches and are lifetime cumulative totals; <code>MONITOR</code> streams every command and slashes throughput on a single-threaded server.<br><strong>Fix:</strong> Sample <code>INFO stats</code> twice and subtract, track hits/misses/latency per cache name in application code, judge caches by <strong>Work Avoided</strong>, and use <code>SLOWLOG GET</code> / <code>LATENCY LATEST</code> instead of <code>MONITOR</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Cache Penetration &amp; Cache-Busting DoS (Attacker Angle).</strong> An attacker does not need a botnet to exhaust PostgreSQL behind an unprotected cache: they simply walk <code>/api/labs/1000001..9999999</code> or append random query parameters (<code>?v=918273</code>). Every request misses Redis, finds nothing in PostgreSQL, stores nothing in Redis, and loops — turning your cache into a transparent pipe straight to the database while your hit-ratio dashboard barely notices. Defense in depth: (1) validate ID format/range before touching Redis or DB, (2) cache a short-TTL null sentinel (<code>"__NULL__"</code>, 30–60 s) for legitimate missing IDs, (3) ignore unknown query parameters when building cache keys, (4) enforce per-IP rate limits (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Lesson 3.5</a>), and (5) place a Bloom filter in front for hostile random-ID traffic.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Gaming the Hit Ratio (Goodhart's Law) &amp; Returning a Raw Promise from an <code>async</code> Function.</strong> Two subtle traps bite engineers here. First, inflating a cache's hit ratio by stretching TTLs or caching cheap 0.4 ms lookups hurts freshness and wastes RAM without saving real database time — always alert on a rising miss rate under flat traffic, <code>evicted_keys &gt; 0</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Chapter 9</a>), p99 <code>--latency</code> spikes, and <code>blocked_clients == 0</code> when using blocking workers. Second, in Node.js (Task 4), returning a bare <code>Promise</code> from an <code>async</code> function causes JavaScript to <em>await</em> that promise before resolving the caller — wrap background promises in an object like <code>{ secondDelete }</code> when callers need to proceed immediately.</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Direction of thinking (read this first if stuck)</summary>
<p>Check the invariant behind each failure before writing code:</p>
<ul>
  <li><strong>Task 1:</strong> A cache error must look identical to a cache miss; a missing DB row must still leave a short-lived marker in Redis so the second request does not touch PostgreSQL; jitter always adds <em>on top of</em> the minimum TTL.</li>
  <li><strong>Task 2:</strong> Never wipe an entire Redis DB with <code>FLUSHDB</code> when sessions share it — change the key prefix generation with <code>INCR</code> instead. For tags, ask: "what happens if the index dies before the items it points to?"</li>
  <li><strong>Task 3:</strong> Every lock needs an expiry (<code>EX</code>) AND an owner token checked atomically on release. For XFetch, <code>Math.log(r)</code> for <code>r in (0, 1)</code> is negative, so subtracting <code>delta * beta * Math.log(r)</code> pushes "now" forward in time.</li>
  <li><strong>Task 4:</strong> Deletions are idempotent, cache writes are not. Always commit DB first, then <code>UNLINK</code>. Under replica lag, route the writer's own immediate reads to primary.</li>
  <li><strong>Task 5:</strong> Redis cannot split <code>keyspace_hits</code> by prefix — your wrapper function has to count per cache name and measure elapsed ms with <code>performance.now()</code>.</li>
</ul>
</details>

<details><summary>Hint 2 — Exact Redis commands &amp; ioredis arguments</summary>
<ul>
  <li><strong>Task 1 (ioredis):</strong> <code>await redis.set(key, '__NULL__', 'EX', 30)</code> and <code>ttl = baseSec + Math.floor(Math.random() * (Math.ceil(baseSec * 0.2) + 1))</code>.</li>
  <li><strong>Task 2:</strong> <code>await redis.unlink(...members, tagKey)</code> removes all tagged pages plus the tag set in one command; <code>redis.scan(cursor, 'MATCH', pattern, 'COUNT', 200)</code> loops until <code>cursor === '0'</code>; RESP3 tracking can be checked via <code>redis-cli -3</code> with <code>CLIENT TRACKING ON</code> + <code>CLIENT TRACKINGINFO</code>.</li>
  <li><strong>Task 3:</strong> Acquire with <code>await redis.set(lockKey, token, 'EX', 10, 'NX')</code>; losers poll in a loop up to 10 times (sleep 20 ms, re-read <code>redis.get(key)</code>, ~200 ms max) before falling back to <code>loader()</code>; release with <code>await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token)</code>. In SWR, store <code>{ value, staleAt: Date.now() + softTtlMs }</code> with physical <code>EX hardTtlSec</code>.</li>
  <li><strong>Task 4:</strong> Wrap the delayed second delete promise inside <code>return { secondDelete }</code> so <code>await writeAndDelayedDoubleDelete(...)</code> returns right after the first <code>UNLINK</code>.</li>
  <li><strong>Task 5:</strong> Parse <code>INFO keyspace</code> with regex <code>/db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/</code>; after seeding the 120,000-field hash, call <code>SLOWLOG RESET</code>, <code>LATENCY RESET</code>, <code>CONFIG SET slowlog-log-slower-than 100</code> (100 &mu;s), and <code>CONFIG SET latency-monitor-threshold 1</code> (1 ms) right before <code>HGETALL</code>; then read <code>SLOWLOG GET 3</code> and <code>LATENCY LATEST</code> (if <code>SLOWLOG LEN</code> is still <code>0</code>, raise the hash to 200,000 fields).</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution checklist for Task 6 (PR Audit)</summary>
<ul>
  <li><strong>Check 1:</strong> Wrap <code>redis.get</code> and <code>redis.set</code> in <code>try/catch</code>; if <code>raw === '__NULL__'</code> return <code>null</code>; if <code>!row</code> call <code>redis.set(key, '__NULL__', 'EX', 30).catch(() =&gt; {})</code>.</li>
  <li><strong>Check 2:</strong> Replace <code>redis.flushdb()</code> with <code>redis.incr('labflow:cache:gen')</code>; change <code>redis.expire(tagKey, 120)</code> to <code>900</code> (&gt; <code>600</code>).</li>
  <li><strong>Check 3:</strong> Use the <code>RELEASE_LOCK_LUA</code> constant at the top of <code>06-incident-pr-audit.mjs</code> (copied from Task 3) and replace <code>redis.del(lockKey)</code> with <code>redis.eval(RELEASE_LOCK_LUA, 1, lockKey, myToken)</code>.</li>
  <li><strong>Check 4:</strong> Move <code>await writePrimary(newBio)</code> <em>above</em> <code>await redis.unlink(...)</code>, then add <code>await redis.set(&#96;pin:user:&#36;{userId}&#96;, '1', 'EX', 10)</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: Production cache-aside (graceful degrade, null sentinel, upward jitter, DTO layer, 4-pattern selector)</td><td>1.5</td><td><code>01-cache-aside-fixed.mjs</code> exits 0, dead Redis returns DTO, missing-ID <code>dbReads=5</code>, TTLs in <code>[300..360]</code>, pattern selector <code>4/4</code></td></tr>
    <tr><td>Task 2: All 5 invalidation strategies + derived list tags + RESP3 <code>CLIENT TRACKING</code></td><td>1.5</td><td><code>02-invalidation-fixed.mjs</code> exits 0, single tag <code>UNLINK</code> removes <code>4</code> keys, <code>session intact=1</code> after generation bump, <code>flags on</code></td></tr>
    <tr><td>Task 3: Stampede defense (Single-flight Lua lock, XFetch early refresh, Stale-While-Revalidate)</td><td>2</td><td><code>03-stampede-fixed.mjs</code> exits 0, 60 misses &rarr; <code>dbQueries=1</code>, late Worker 1 Lua release returns <code>0</code>, XFetch <code>gen=2</code>, SWR <code>STALE_SERVED</code> &rarr; <code>FRESH</code></td></tr>
    <tr><td>Task 4: Consistency &amp; replica lag (write-then-<code>UNLINK</code>, delayed double delete, primary pin, selector)</td><td>2</td><td><code>04-consistency-fixed.mjs</code> exits 0, T3 shows <code>OPEN</code> then <code>null</code>, immediate reload <code>source=primary-pinned</code> without caching stale replica, selector <code>4/4</code></td></tr>
    <tr><td>Task 5: Cache observability (2-sample <code>INFO</code> delta, no-TTL leak audit, <code>Work Avoided</code>, <code>SLOWLOG</code>/<code>LATENCY</code>)</td><td>1.5</td><td><code>05-metrics-slowlog.mjs</code> exits 0, exposes <code>20%</code> room cache, finds <code>keysWithoutTTL=2</code>, ranks <code>Cache B</code> #1, names <code>hgetall</code> &amp; <code>labflow-api-worker</code></td></tr>
    <tr><td>Task 6: 2 AM Incident PR Audit (4 silent bugs fixed cleanly)</td><td>1.5</td><td><code>06-incident-pr-audit.mjs</code> turns from <code>0/4 passed</code> to <code>AUDIT RESULT: 4/4 passed</code> without changing <code>runAudit()</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 tasks verified end-to-end on local Redis 7.4+</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code and reasoning against the six complete solutions below. Every snippet ran verbatim against isolated Redis 8.2.2 instances to produce the <code>.out</code> snapshots above.</p>

<p><strong>1. <code>01-cache-aside-fixed.mjs</code></strong> — Wraps both read and write in <code>try/catch</code> so Redis stays a soft dependency, caches <code>"__NULL__"</code> for 30 s so missing-ID bots hit DB only once per key, adds upward jitter (+0–20%) so warmed keys never expire together, and caches the assembled DTO (the highest user-independent layer).</p>
<pre><code class="language-javascript">// Task 1 Solution: 01-cache-aside-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const NULL_SENTINEL = '__NULL__';

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function loadRoomDto(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4));
  const row = FAKE_DB.get(id);
  if (!row) return null;
  await new Promise((r) =&gt; setTimeout(r, 35));
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

function ttlWithJitter(baseSec) {
  const spread = Math.max(1, Math.ceil(baseSec * 0.2));
  return baseSec + Math.floor(Math.random() * (spread + 1));
}

async function getRoomDtoSafe(redis, id, baseTtl = 300) {
  const key = &#96;labflow:room:dto:&#36;{id}&#96;;
  let raw = null;
  try { raw = await redis.get(key); } catch { raw = null; }

  if (raw === NULL_SENTINEL) return null;
  if (raw !== null) return JSON.parse(raw);

  const dto = await loadRoomDto(id);
  if (dto === null) {
    try { await redis.set(key, NULL_SENTINEL, 'EX', 30); } catch {}
    return null;
  }
  try { await redis.set(key, JSON.stringify(dto), 'EX', ttlWithJitter(baseTtl)); } catch {}
  return dto;
}

function chooseCachePattern({ lossAcceptable = false, staleUnacceptable = false, manyCallSitesNeedUniformPolicy = false } = {}) {
  if (lossAcceptable) return 'write-behind';
  if (staleUnacceptable) return 'write-through';
  if (manyCallSitesNeedUniformPolicy) return 'read-through';
  return 'cache-aside';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Graceful degradation when Redis is down ===');
    const deadRedis = new Redis({ host: '127.0.0.1', port: PORT + 25, maxRetriesPerRequest: 0, enableOfflineQueue: false, retryStrategy: () =&gt; null });
    deadRedis.on('error', () =&gt; {});
    try {
      const degraded = await getRoomDtoSafe(deadRedis, 101);
      console.log(&#96;Redis down -&gt; degraded cleanly to DB: "&#36;{degraded.summary}"&#96;);
    } finally { deadRedis.disconnect(); }

    console.log('&#92;n=== Fix 2: Null-sentinel caching blocks penetration ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) await getRoomDtoSafe(redis, id);
    }
    const sentinelVal = await redis.get('labflow:room:dto:999001');
    const sentinelTtl = await redis.ttl('labflow:room:dto:999001');
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (sentinel="&#36;{sentinelVal}", ttl=&#36;{sentinelTtl}s)&#96;);

    console.log('&#92;n=== Fix 3: Upward TTL jitter + Cache warming ===');
    const ttls = [];
    for (let i = 1; i &lt;= 10; i++) {
      await redis.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', ttlWithJitter(300));
      ttls.push(await redis.ttl(&#96;labflow:warm:&#36;{i}&#96;));
    }
    console.log(&#96;10 warmed keys TTLs: min=&#36;{Math.min(...ttls)}s, max=&#36;{Math.max(...ttls)}s, distinct=&#36;{new Set(ttls).size} (all in [300..360])&#96;);

    console.log('&#92;n=== Fix 4: DTO-layer caching + Pattern decision matrix ===');
    dbReads = 0;
    const tMiss0 = performance.now();
    const first = await getRoomDtoSafe(redis, 101);
    const missMs = (performance.now() - tMiss0).toFixed(1);
    const tHit0 = performance.now();
    const second = await getRoomDtoSafe(redis, 101);
    const hitMs = (performance.now() - tHit0).toFixed(2);
    console.log(&#96;DTO MISS: &#36;{missMs} ms | DTO HIT: &#36;{hitMs} ms | dbReads=&#36;{dbReads} | same=&#36;{first.summary === second.summary}&#96;);

    const cases = [
      { name: 'Lab room detail page', opts: {}, expected: 'cache-aside' },
      { name: 'Shared catalog across 12 services', opts: { manyCallSitesNeedUniformPolicy: true }, expected: 'read-through' },
      { name: 'Equipment deposit fee &amp; access role', opts: { staleUnacceptable: true }, expected: 'write-through' },
      { name: 'Room view counter &amp; last-seen ping', opts: { lossAcceptable: true }, expected: 'write-behind' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseCachePattern(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Pattern selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>2. <code>02-invalidation-fixed.mjs</code></strong> — Pairs TTL safety nets with non-blocking <code>UNLINK</code>, uses <code>INCR</code> for <code>O(1)</code> group/namespace invalidation without touching sessions, guarantees surrogate tag TTL &gt; page TTL with a single variadic <code>UNLINK</code>, and verifies RESP3 <code>CLIENT TRACKING</code>.</p>
<pre><code class="language-javascript">// Task 2 Solution: 02-invalidation-fixed.mjs
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function invalidateByTag(redis, tagKey) {
  const members = await redis.smembers(tagKey);
  if (members.length === 0) return 0;
  return redis.unlink(...members, tagKey);
}

async function scanGenerationKeys(redis, gen) {
  const pattern = &#96;labflow:cache:g&#36;{gen}:*&#96;;
  const found = [];
  let cursor = '0';
  do {
    const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 200);
    cursor = nextCursor;
    found.push(...keys);
  } while (cursor !== '0');
  return found.sort();
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 300);
    const ttlBefore = await redis.ttl('labflow:room:42');
    const unlinked = await redis.unlink('labflow:room:42');
    console.log(&#96;room:42 ttlBefore=&#36;{ttlBefore}s -&gt; UNLINK removed=&#36;{unlinked}, exists=&#36;{await redis.exists('labflow:room:42')}&#96;);

    console.log('&#92;n=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===');
    await redis.set('labflow:building:A:v', '7');
    await redis.set('labflow:building:A:v7:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    const newVer = await redis.incr('labflow:building:A:v');
    console.log(&#96;INCR building:A:v -&gt; v&#36;{newVer} | new key=&#36;{await redis.get(&#96;labflow:building:A:v&#36;{newVer}:page:1&#96;)} (miss -&gt; reloads fresh) | orphan v7 exists=&#36;{await redis.exists('labflow:building:A:v7:page:1')} (self-expires in &#36;{await redis.ttl('labflow:building:A:v7:page:1')}s)&#96;);

    console.log('&#92;n=== Strategy 4: Surrogate-key tags for irregular derived pages ===');
    const pages = ['labflow:page:home', 'labflow:building:A:page:1', 'labflow:search:iot:page:1'];
    const tagKey = 'labflow:tag:room:42';
    const pipe = redis.pipeline();
    for (const p of pages) pipe.set(p, JSON.stringify({ room42Seats: 30 }), 'EX', 600);
    pipe.sadd(tagKey, ...pages);
    pipe.expire(tagKey, 900);
    await pipe.exec();
    const tagTtl = await redis.ttl(tagKey);
    const pageTtl = await redis.ttl(pages[0]);
    const removedCount = await invalidateByTag(redis, tagKey);
    console.log(&#96;Tag TTL (&#36;{tagTtl}s) &gt; Page TTL (&#36;{pageTtl}s) -&gt; single UNLINK removed=&#36;{removedCount}, remaining=&#36;{await redis.exists(...pages, tagKey)}&#96;);

    console.log('&#92;n=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:gen', '12');
    await redis.set('labflow:cache:g12:room:42', '{"seats":30}', 'EX', 300);
    await redis.set('labflow:cache:g12:room:43', '{"seats":24}', 'EX', 300);
    const nextGen = await redis.incr('labflow:cache:gen');
    const oldKeys = await scanGenerationKeys(redis, 12);
    console.log(&#96;Bumped labflow:cache:gen -&gt; &#36;{nextGen} | session intact=&#36;{await redis.exists('labflow:session:stu1042')} | rateLimit intact=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    console.log(&#96;SCAN old gen 12 keys (&#36;{oldKeys.length}): [&#36;{oldKeys.join(', ')}]&#96;);

    console.log('&#92;n=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 18 }), 'EX', 300);
    const cliOut = execFileSync('redis-cli', ['-p', String(PORT), '-3'], {
      input: 'CLIENT TRACKING ON&#92;nGET labflow:room:42&#92;nCLIENT TRACKINGINFO&#92;n',
      encoding: 'utf8',
    }).trim();
    console.log(cliOut);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>3. <code>03-stampede-fixed.mjs</code></strong> — Collapses 60 concurrent misses into 1 DB query via Single-flight <code>SET NX EX</code> + atomic Lua token release (which returns <code>0</code> when a stale worker tries to delete another worker's lock), then adds XFetch early recomputation and Stale-While-Revalidate for constant read latency.</p>
<pre><code class="language-javascript">// Task 3 Solution: 03-stampede-fixed.mjs
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], gen: dbQueries };
}

function jitter(baseSec) {
  return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2)));
}

async function getWithSingleFlight(redis, key, loader, ttlSec = 60) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);

  const lockKey = &#96;lock:&#36;{key}&#96;;
  const token = crypto.randomUUID();
  const got = await redis.set(lockKey, token, 'EX', 10, 'NX');
  if (!got) {
    // Poll up to 10 times (20 ms each, ~200 ms max) before falling back to loader()
    for (let attempt = 0; attempt &lt; 10; attempt++) {
      await new Promise((r) =&gt; setTimeout(r, 20));
      const retryHit = await redis.get(key);
      if (retryHit !== null) return JSON.parse(retryHit);
    }
    return loader();
  }
  try {
    const value = await loader();
    await redis.set(key, JSON.stringify(value), 'EX', jitter(ttlSec));
    return value;
  } finally {
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token);
  }
}

async function getWithXFetch(redis, key, loader, ttlSec = 2, beta = 1.0, randFn = Math.random) {
  const raw = await redis.get(key);
  const now = Date.now();
  if (raw !== null) {
    const { value, delta, expiry } = JSON.parse(raw);
    const early = now - delta * beta * Math.log(Math.max(1e-9, randFn()));
    if (early &lt; expiry) return { value, refreshed: false };
  }
  const t0 = performance.now();
  const value = await loader();
  const delta = Math.max(1, Math.round(performance.now() - t0));
  await redis.set(key, JSON.stringify({ value, delta, expiry: Date.now() + ttlSec * 1000 }), 'EX', ttlSec + 1);
  return { value, refreshed: true, delta };
}

async function getWithSWR(redis, key, loader, softTtlMs = 120, hardTtlSec = 60) {
  const raw = await redis.get(key);
  const now = Date.now();
  if (raw !== null) {
    const { value, staleAt } = JSON.parse(raw);
    if (now &lt; staleAt) return { value, status: 'FRESH', refreshPromise: null };
    const lockKey = &#96;refresh:&#36;{key}&#96;;
    const token = crypto.randomUUID();
    const got = await redis.set(lockKey, token, 'EX', 10, 'NX');
    let refreshPromise = null;
    if (got) {
      refreshPromise = (async () =&gt; {
        try {
          const fresh = await loader();
          await redis.set(key, JSON.stringify({ value: fresh, staleAt: Date.now() + softTtlMs }), 'EX', hardTtlSec);
        } finally {
          await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).catch(() =&gt; {});
        }
      })();
    }
    return { value, status: 'STALE_SERVED', refreshPromise };
  }
  const fresh = await loader();
  await redis.set(key, JSON.stringify({ value: fresh, staleAt: Date.now() + softTtlMs }), 'EX', hardTtlSec);
  return { value: fresh, status: 'COLD_MISS', refreshPromise: null };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===');
    dbQueries = 0;
    const t0 = performance.now();
    const results = await Promise.all(Array.from({ length: 60 }, () =&gt; getWithSingleFlight(redis, 'labflow:hot:homepage', expensiveHomepageQuery)));
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (down from 60!), all got gen=&#36;{results[0].gen} in &#36;{(performance.now() - t0).toFixed(1)} ms&#96;);

    console.log('&#92;n=== Fix 2: Token-checked Lua release protects Worker 2&#92;'s lock ===');
    const lockKey = 'lock:labflow:safe-demo';
    await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    await new Promise((r) =&gt; setTimeout(r, 120));
    await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    const w1Released = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-1-token');
    const ownerStillW2 = await redis.get(lockKey);
    const w2Released = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-2-token');
    console.log(&#96;Late Worker 1 Lua release -&gt; &#36;{w1Released} | owner still="&#36;{ownerStillW2}" | Worker 2 Lua release -&gt; &#36;{w2Released}&#96;);

    console.log('&#92;n=== Fix 3: XFetch probabilistic early recomputation ===');
    dbQueries = 1;
    const xfKey = 'labflow:xfetch:homepage';
    await redis.set(xfKey, JSON.stringify({ value: { gen: 1 }, delta: 80, expiry: Date.now() + 200 }), 'EX', 10);
    const rA = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.8);
    const rB = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.01);
    console.log(&#96;Reader A (rand=0.80): refreshed=&#36;{rA.refreshed}, gen=&#36;{rA.value.gen}&#96;);
    console.log(&#96;Reader B (rand=0.01): refreshed=&#36;{rB.refreshed}, new gen=&#36;{rB.value.gen} (refreshed BEFORE expiry, dbQueries=&#36;{dbQueries - 1})&#96;);

    console.log('&#92;n=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===');
    dbQueries = 0;
    const swrKey = 'labflow:swr:homepage';
    await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    await new Promise((r) =&gt; setTimeout(r, 130));
    const tSwr0 = performance.now();
    const swrRes = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Stale read returned immediately in &#36;{(performance.now() - tSwr0).toFixed(2)} ms -&gt; status=&#36;{swrRes.status}, served gen=&#36;{swrRes.value.gen}&#96;);
    if (swrRes.refreshPromise) await swrRes.refreshPromise;
    const afterRefresh = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Next read after background refresh -&gt; status=&#36;{afterRefresh.status}, gen=&#36;{afterRefresh.value.gen}, hardTTL=&#36;{await redis.ttl(swrKey)}s&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>4. <code>04-consistency-fixed.mjs</code></strong> — Uses idempotent write-then-<code>UNLINK</code>, catches the T0&rarr;T3 slow reader via delayed double <code>UNLINK</code> (wrapping <code>secondDelete</code> in an object so <code>await</code> returns right after the first delete), pins recent writers to primary via <code>pin:user:&lt;id&gt;</code>, and encodes Lesson 6.4's pragmatic decision rules.</p>
<pre><code class="language-javascript">// Task 4 Solution: 04-consistency-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function writeAndDelayedDoubleDelete(redis, key, updateDbFn, delayMs = 70) {
  await updateDbFn();
  await redis.unlink(key).catch(() =&gt; {});
  const secondDelete = new Promise((resolve) =&gt; {
    setTimeout(async () =&gt; {
      await redis.unlink(key).catch(() =&gt; {});
      resolve();
    }, delayMs);
  });
  return { secondDelete };
}

async function updateBioAndPin(redis, userId, newBio, writePrimaryFn) {
  await writePrimaryFn(newBio);
  await redis.unlink(&#96;labflow:profile:&#36;{userId}&#96;).catch(() =&gt; {});
  await redis.set(&#96;pin:user:&#36;{userId}&#96;, '1', 'EX', 10);
}

async function readBioSafe(redis, userId, readPrimaryFn, readReplicaFn) {
  const key = &#96;labflow:profile:&#36;{userId}&#96;;
  if ((await redis.exists(&#96;pin:user:&#36;{userId}&#96;)) === 1) {
    return { bio: await readPrimaryFn(), source: 'primary-pinned' };
  }
  const hit = await redis.get(key);
  if (hit !== null) return { bio: hit, source: 'cache' };
  return { bio: await readReplicaFn(), source: 'replica-no-cache' };
}

function chooseConsistencyStrategy({ strongConsistencyRequired = false, manyUncontrolledWriters = false, hasReadReplica = false, userSeesOwnWrite = false } = {}) {
  if (strongConsistencyRequired) return 'dont-cache';
  if (manyUncontrolledWriters) return 'cdc-debezium';
  if (hasReadReplica &amp;&amp; userSeesOwnWrite) return 'primary-pin+write-then-unlink';
  return 'write-then-unlink+ttl';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===');
    let dbQuota = 10;
    const k1 = 'labflow:quota:room42';
    await redis.set(k1, '10', 'EX', 300);
    await Promise.all([
      (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 35)); await redis.unlink(k1); })(),
      (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.unlink(k1); })(),
    ]);
    await redis.set(k1, (await redis.get(k1)) ?? String(dbQuota), 'EX', 300);
    console.log(&#96;DB quota=&#36;{dbQuota}, cache after next read=&#36;{await redis.get(k1)} (consistent!)&#96;);

    console.log('&#92;n=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===');
    let dbStatus = 'OPEN', secondDeletePromise;
    const k2 = 'labflow:status:room42';
    await Promise.all([
      (async () =&gt; {
        if ((await redis.get(k2)) === null) {
          const snapshot = dbStatus;
          await new Promise((r) =&gt; setTimeout(r, 35));
          await redis.set(k2, snapshot, 'EX', 300);
        }
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        const res = await writeAndDelayedDoubleDelete(redis, k2, async () =&gt; { dbStatus = 'MAINTENANCE'; }, 70);
        secondDeletePromise = res.secondDelete;
      })(),
    ]);
    console.log(&#96;Right after T3 (before 2nd UNLINK): cache=&#36;{await redis.get(k2)}&#96;);
    await secondDeletePromise;
    console.log(&#96;After delayed 2nd UNLINK:           cache=&#36;{await redis.get(k2)} (stale write-back evicted -&gt; next read gets "&#36;{dbStatus}")&#96;);

    console.log('&#92;n=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===');
    let primaryBio = 'Old bio', replicaBio = 'Old bio';
    await updateBioAndPin(redis, 1042, 'SWP391 Backend Lead', async (bio) =&gt; {
      primaryBio = bio;
      setTimeout(() =&gt; { replicaBio = bio; }, 60);
    });
    const immediateRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;Immediate reload -&gt; bio="&#36;{immediateRead.bio}", source=&#36;{immediateRead.source}, cache=&#36;{await redis.get('labflow:profile:1042')} (NOT poisoned!)&#96;);
    await new Promise((r) =&gt; setTimeout(r, 80));
    await redis.unlink('pin:user:1042');
    const laterRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;After replica caught up -&gt; bio="&#36;{laterRead.bio}", source=&#36;{laterRead.source}&#96;);

    console.log('&#92;n=== Fix 4: Consistency strategy decision matrix ===');
    const cases = [
      { name: 'Room reservation seat lock / balance', opts: { strongConsistencyRequired: true }, expected: 'dont-cache' },
      { name: 'Lab room description (60s stale OK)', opts: {}, expected: 'write-then-unlink+ttl' },
      { name: 'Student profile edit with read replica', opts: { hasReadReplica: true, userSeesOwnWrite: true }, expected: 'primary-pin+write-then-unlink' },
      { name: 'Catalog updated by app + admin SQL + ETL', opts: { manyUncontrolledWriters: true }, expected: 'cdc-debezium' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseConsistencyStrategy(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Strategy selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>5. <code>05-metrics-slowlog.mjs</code></strong> — Samples <code>INFO stats</code> twice for a true window delta, audits <code>INFO keyspace</code> for missing TTLs, instruments per-cache counters + <code>Work Avoided</code>, and pinpoints a blocking <code>HGETALL</code> via <code>SLOWLOG</code>, <code>INFO commandstats</code>, and <code>LATENCY LATEST</code>.</p>
<pre><code class="language-javascript">// Task 5 Solution: 05-metrics-slowlog.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

function parseInfoFields(infoText, fieldNames) {
  const out = {};
  const wanted = new Set(fieldNames);
  for (const line of infoText.split('&#92;r&#92;n')) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt;= 0 &amp;&amp; wanted.has(line.slice(0, idx))) out[line.slice(0, idx)] = Number(line.slice(idx + 1));
  }
  return out;
}

function parseKeyspaceDb0(keyspaceText) {
  const m = keyspaceText.match(/db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/);
  if (!m) return { keys: 0, expires: 0, avgTtl: 0, noTtl: 0 };
  return { keys: Number(m[1]), expires: Number(m[2]), avgTtl: Number(m[3]), noTtl: Number(m[1]) - Number(m[2]) };
}

function createCacheMetrics() {
  const stats = new Map();
  const ensure = (n) =&gt; { if (!stats.has(n)) stats.set(n, { hits: 0, misses: 0, hitMsTotal: 0, missMsTotal: 0 }); return stats.get(n); };
  return {
    recordHit(name, ms) { const s = ensure(name); s.hits++; s.hitMsTotal += ms; },
    recordMiss(name, ms) { const s = ensure(name); s.misses++; s.missMsTotal += ms; },
    summary(name) {
      const s = ensure(name);
      const total = s.hits + s.misses;
      const avgHitMs = s.hits ? s.hitMsTotal / s.hits : 0;
      const avgMissMs = s.misses ? s.missMsTotal / s.misses : 0;
      return {
        hits: s.hits,
        misses: s.misses,
        hitRatePct: Number((total ? (s.hits / total) * 100 : 0).toFixed(1)),
        avgHitMs: Number(avgHitMs.toFixed(2)),
        avgMissMs: Number(avgMissMs.toFixed(2)),
        workAvoidedMs: Number(Math.max(0, s.hits * (avgMissMs - avgHitMs)).toFixed(1)),
      };
    },
  };
}

async function cached(redis, metrics, name, key, loader, ttlSec = 120) {
  const t0 = performance.now();
  let raw = null;
  try { raw = await redis.get(key); } catch { raw = null; }
  if (raw === null) {
    const value = await loader();
    metrics.recordMiss(name, performance.now() - t0);
    const jittered = ttlSec + Math.floor(Math.random() * Math.max(1, Math.ceil(ttlSec * 0.2)));
    await redis.set(key, JSON.stringify(value), 'EX', jittered).catch(() =&gt; {});
    return value;
  }
  metrics.recordHit(name, performance.now() - t0);
  return JSON.parse(raw);
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!
    await redis.call('CLIENT', 'SETNAME', 'labflow-api-worker');

    await redis.set('labflow:leaked:temp1', 'orphan');
    await redis.set('labflow:leaked:temp2', 'orphan');
    for (let i = 1; i &lt;= 50; i++) await redis.set(&#96;labflow:sess:&#36;{i}&#96;, JSON.stringify({ uid: i }), 'EX', 3600);

    const s1 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const metrics = createCacheMetrics();
    for (let i = 0; i &lt; 400; i++) {
      const id = (i % 50) + 1;
      await cached(redis, metrics, 'session', &#96;labflow:sess:&#36;{id}&#96;, async () =&gt; ({ uid: id }), 3600);
    }
    await cached(redis, metrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    const roomMetrics = createCacheMetrics();
    for (let i = 1; i &lt;= 20; i++) await cached(redis, roomMetrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    for (let i = 100; i &lt; 180; i++) {
      await cached(redis, roomMetrics, 'room-detail', &#96;labflow:room:&#36;{i}&#96;, async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 2)); return { id: i }; }, 120);
    }

    const s2 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const dHits = s2.keyspace_hits - s1.keyspace_hits, dMisses = s2.keyspace_misses - s1.keyspace_misses;
    const ks = parseKeyspaceDb0(await redis.info('keyspace'));
    console.log('=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===');
    console.log(&#96;Global INFO delta: hits=&#36;{dHits}, misses=&#36;{dMisses}, globalHitRate=&#36;{((dHits / (dHits + dMisses)) * 100).toFixed(1)}%, evicted_keys=&#36;{s2.evicted_keys}&#96;);
    console.log(&#96;Per-cache -&gt; session:     &#36;{JSON.stringify(metrics.summary('session'))}&#96;);
    console.log(&#96;Per-cache -&gt; room-detail: &#36;{JSON.stringify(roomMetrics.summary('room-detail'))}&#96;);
    console.log(&#96;INFO keyspace db0: keys=&#36;{ks.keys}, expires=&#36;{ks.expires}, keysWithoutTTL=&#36;{ks.noTtl} (spot the 2 leaked keys!)&#96;);

    console.log('&#92;n=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===');
    const waMetrics = createCacheMetrics();
    for (let i = 0; i &lt; 99; i++) waMetrics.recordHit('fast-lookup-A', 0.3);
    waMetrics.recordMiss('fast-lookup-A', 0.5);
    for (let i = 0; i &lt; 60; i++) waMetrics.recordHit('heavy-report-B', 0.4);
    for (let i = 0; i &lt; 40; i++) waMetrics.recordMiss('heavy-report-B', 120.0);
    const sumA = waMetrics.summary('fast-lookup-A'), sumB = waMetrics.summary('heavy-report-B');
    console.log(&#96;Cache A (99% on 0.5ms):   hitRate=&#36;{sumA.hitRatePct}%, workAvoided=&#36;{sumA.workAvoidedMs} ms&#96;);
    console.log(&#96;Cache B (60% on 120ms):   hitRate=&#36;{sumB.hitRatePct}%, workAvoided=&#36;{sumB.workAvoidedMs} ms&#96;);
    console.log(&#96;Winner by Work Avoided:   &#36;{sumB.workAvoidedMs &gt; sumA.workAvoidedMs ? 'Cache B' : 'Cache A'} (&#36;{(sumB.workAvoidedMs / sumA.workAvoidedMs).toFixed(0)}x more DB time saved!)&#96;);

    console.log('&#92;n=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===');
    const bigHash = 'labflow:legacy:big_audit';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 120_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) args.push(&#96;k&#36;{j}&#96;, &#96;v&#36;{j}&#96;);
      pipe.hset(bigHash, ...args);
    }
    await pipe.exec();
    await redis.call('SLOWLOG', 'RESET');
    await redis.call('LATENCY', 'RESET');
    await redis.call('CONFIG', 'SET', 'slowlog-log-slower-than', '100');
    await redis.call('CONFIG', 'SET', 'latency-monitor-threshold', '1');
    await redis.hgetall(bigHash);

    console.log(&#96;SLOWLOG LEN: &#36;{await redis.call('SLOWLOG', 'LEN')}&#96;);
    for (const [id, , durationUs, cmdArgs, clientAddr, clientName] of await redis.call('SLOWLOG', 'GET', '3')) {
      console.log(&#96;  entry#&#36;{id}: &#36;{(durationUs / 1000).toFixed(2)} ms (&#36;{durationUs} us) | cmd="&#36;{cmdArgs.slice(0, 3).join(' ')}" | client="&#36;{clientName || clientAddr}"&#96;);
    }
    const cmdStats = (await redis.info('commandstats')).split('&#92;r&#92;n');
    console.log(&#96;commandstats -&gt; &#36;{cmdStats.find((l) =&gt; l.startsWith('cmdstat_get:'))}&#96;);
    console.log(&#96;commandstats -&gt; &#36;{cmdStats.find((l) =&gt; l.startsWith('cmdstat_hgetall:'))}&#96;);
    const latencyLatest = await redis.call('LATENCY', 'LATEST');
    console.log(&#96;LATENCY LATEST events: &#36;{latencyLatest.map((e) =&gt; &#96;&#36;{e[0]}(latest=&#36;{e[2]}ms,max=&#36;{e[3]}ms)&#96;).join(', ')}&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>6. <code>06-incident-pr-audit-fixed.mjs</code></strong> — Fixes all four silent PR bugs in place: graceful <code>try/catch</code> + null sentinel, <code>INCR</code> generation bump + tag TTL &gt; page TTL, atomic Lua token release, and write-first-then-<code>UNLINK</code> + primary pinning.</p>
<pre><code class="language-javascript">// Task 6 Solution: 06-incident-pr-audit-fixed.mjs (fixed 4 functions)
const NULL_SENTINEL = '__NULL__';
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

async function getEquipment(redis, id, dbLoad) {
  const key = &#96;labflow:eq:&#36;{id}&#96;;
  let raw = null;
  try { raw = await redis.get(key); } catch { raw = null; }
  if (raw === NULL_SENTINEL) return null;
  if (raw !== null) return JSON.parse(raw);

  const row = await dbLoad(id);
  if (!row) {
    await redis.set(key, NULL_SENTINEL, 'EX', 30).catch(() =&gt; {});
    return null;
  }
  const ttl = 300 + Math.floor(Math.random() * 61);
  await redis.set(key, JSON.stringify(row), 'EX', ttl).catch(() =&gt; {});
  return row;
}

async function flushCatalogCache(redis) {
  return redis.incr('labflow:cache:gen');
}

async function cacheTaggedPage(redis, pageKey, tagKey, payload) {
  await redis.set(pageKey, JSON.stringify(payload), 'EX', 600);
  await redis.sadd(tagKey, pageKey);
  await redis.expire(tagKey, 900);
}

async function releaseLock(redis, lockKey, myToken) {
  return redis.eval(RELEASE_LOCK_LUA, 1, lockKey, myToken);
}

async function updateStudentBio(redis, userId, newBio, writePrimary) {
  await writePrimary(newBio);
  await redis.unlink(&#96;labflow:bio:&#36;{userId}&#96;).catch(() =&gt; {});
  await redis.set(&#96;pin:user:&#36;{userId}&#96;, '1', 'EX', 10).catch(() =&gt; {});
}</code></pre>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Bounded surrogate tags + fallback:</strong> In Task 2, cap every tag set at 500 members using <code>SCARD</code> before <code>SADD</code>. Once a popular room exceeds 500 tagged pages, stop appending individual pages and fall back to bumping a coarse building generation counter (<code>INCR labflow:building:A:gen</code>) so <code>SMEMBERS</code> never becomes an <code>O(10,000)</code> stall. <em>Done when:</em> inserting 600 pages leaves <code>SCARD &lt;= 500</code> and invalidation still drops every derived page.</li>
  <li><strong>In-process Single-flight + Redis lock two-tier defense:</strong> Combine an in-memory Node <code>Map&lt;string, Promise&gt;</code> (deduplicating concurrent misses inside one Express process with zero Redis lock traffic) with Task 3's Redis <code>SET NX EX</code> lock (deduplicating across multiple Node replicas). <em>Done when:</em> 200 concurrent requests across 2 simulated Node instances produce 1 DB query and at most 2 Redis lock attempts instead of 200.</li>
  <li><strong>Monotonic version-guarded cache write (preview of Chapter 7):</strong> Replace delayed double delete in Task 4 with a short Lua script that stores <code>{ v: rowVersion, data }</code> and refuses to overwrite Redis if the stored <code>v</code> is already &gt;= the incoming <code>v</code> — eliminating the T0&rarr;T3 slow-reader race cleanly. <em>Done when:</em> writing <code>v=2</code> followed by a delayed <code>v=1</code> leaves <code>v=2</code> intact in Redis.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this maps at work:</strong> Almost every backend internship or junior engineer ticket that says "this API endpoint is slow, add Redis caching" really tests whether you remember the parts beyond the 5-line happy path: soft failure on Redis downtime, safe invalidation of derived list caches, stampede protection on hot keys, read-your-own-writes consistency, and proving with numbers that the cache actually lowered database load.</p>
<ul>
  <li><strong>Interview Q1: "We added Redis caching to a product page, and now a 15-second Redis restart causes HTTP 500 everywhere. Why, and how do you fix it?"</strong><br><strong>Sample answer:</strong> Cache-aside only degrades safely when every Redis call is wrapped in <code>try/catch</code> with tight timeouts so an unreachable cache is treated as a miss. Without that, you turned an optional cache into a hard single point of failure — and to prevent the DB from collapsing during that fallback, add a short circuit breaker and connection pool limits.</li>
  <li><strong>Interview Q2: "Our homepage key expires every 5 minutes and spikes PostgreSQL CPU every 5 minutes. A teammate suggested adding TTL jitter. Will that fix it?"</strong><br><strong>Sample answer:</strong> No. Jitter only spreads expiries across <em>many</em> keys (fixing synchronized expiry). A single hot key still has one expiry timestamp; when it expires, all concurrent readers miss together. Fix a hot key with Single-flight (<code>SET NX EX</code> + UUID token + Lua release), XFetch probabilistic early refresh, or Stale-While-Revalidate so readers never pile onto the database.</li>
  <li><strong>Interview Q3: "How do you decide whether an existing Redis cache is worth keeping — and what if its hit rate is 98%?"</strong><br><strong>Sample answer:</strong> Raw hit rate is unitless and easily gamed. First, separate metrics per cache name (global <code>INFO stats</code> mixes sessions with app caches). Second, compute <strong>Work Avoided</strong> = hits &times; (miss latency &minus; hit latency) and check p99 user latency: a 98% cache saving 0.4 ms per call adds invalidation complexity for almost zero DB relief, whereas a 60% cache avoiding a 900 ms aggregation may be keeping the service alive.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cache-aside (lazy loading)</span><span class="v">The app checks Redis first, loads from DB on miss, and writes back — the safe default when wrapped in <code>try/catch</code>.</span></div>
  <div class="kv"><span class="k">Null sentinel</span><span class="v">A short-TTL marker (e.g. <code>"__NULL__"</code>) stored for non-existent IDs to stop cache penetration attacks.</span></div>
  <div class="kv"><span class="k">Surrogate key (tag)</span><span class="v">A Redis Set mapping one entity to all derived cached pages; its TTL must always exceed the pages' TTL.</span></div>
  <div class="kv"><span class="k">Namespace generation</span><span class="v">A tiny integer counter embedded in cache keys; one <code>INCR</code> orphans an entire cache in <code>O(1)</code> without touching sessions.</span></div>
  <div class="kv"><span class="k">Single-flight</span><span class="v">Using <code>SET lock:... token NX EX</code> + Lua token release so one worker recomputes a hot key while others wait briefly.</span></div>
  <div class="kv"><span class="k">XFetch / SWR</span><span class="v">Probabilistic early refresh (XFetch) and serving slightly stale data while refreshing in the background (SWR) eliminate reader waits.</span></div>
  <div class="kv"><span class="k">Primary pinning</span><span class="v">Routing a user's immediate post-write reads to the primary DB for a few seconds so replica lag cannot break read-your-own-writes.</span></div>
  <div class="kv"><span class="k">Work Avoided</span><span class="v">Hits multiplied by the true cost saved per miss — the unit-bearing metric that proves whether a cache earns its keep.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Start with <strong>cache-aside</strong>, but never ship the 5-line version: always add <code>try/catch</code> degradation, short-TTL null sentinels, upward TTL jitter, and cache the highest user-independent layer (such as an assembled DTO).</li>
  <li>Keep TTL as a permanent safety net under every invalidation strategy; prefer non-blocking <code>UNLINK</code> over <code>DEL</code>, versioned keys or tags for derived lists, and <code>INCR</code> generation bumps instead of <code>FLUSHDB</code> or <code>KEYS *</code>.</li>
  <li>Match the stampede defense to the cause: jitter for synchronized expiry, warming for cold starts, and Single-flight (with token-verified Lua release), XFetch, or Stale-While-Revalidate for hot keys — plus null caching / Bloom filters for penetration.</li>
  <li>Always write the database <strong>first</strong> and <code>UNLINK</code> the cache <strong>second</strong>; use delayed double delete or version guards for the rare T0&rarr;T3 slow reader, and pin recent writers to primary when read replicas lag.</li>
  <li>Judge caches by per-cache <strong>Work Avoided</strong> and user p99 latency rather than global <code>INFO stats</code> hit ratios, watch <code>INFO keyspace</code> for no-TTL leaks, and diagnose stalls with <code>SLOWLOG</code> and <code>LATENCY LATEST</code> instead of <code>MONITOR</code>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Commands Reference</span><span class="lc-sub">Official syntax, complexity, and options for SET NX EX, UNLINK, SCAN, INFO, SLOWLOG, LATENCY, and CLIENT TRACKING.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">ioredis Documentation</span><span class="lc-sub">Reference for pipelines, eval() Lua scripts, connection timeouts, offline queues, and error handling in Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs</span><span class="lc-sub">Details on performance.now() high-resolution timers and crypto.randomUUID() used for lock tokens and cache latency tracking.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab 6 · Bộ đệm, đẩy khoá cũ, chống giẫm đạp, nhất quán và đo hiệu quả</span>
<h2>Xây tầng bộ đệm chuẩn production cho LabFlow: đẩy khoá cũ an toàn, chống giẫm đạp, giữ nhất quán và đo thật</h2>
<p class="lead">Hai ngày trước đợt cao điểm đặt phòng lab đầu học kỳ của LabFlow, đoạn bộ đệm (cache) Redis năm dòng viết vội trước PostgreSQL làm sập môi trường staging theo đúng sáu cách đau đớn: Redis chớp tắt vài giây biến thành lỗi HTTP 500; một con bot cào ID phòng không tồn tại xuyên thẳng xuống PostgreSQL; lệnh <code>FLUSHDB</code> đăng xuất sạch sinh viên đang trực tuyến trong khi danh sách phòng theo toà nhà vẫn hiện dữ liệu cũ; 60 yêu cầu cùng trượt trên trang chủ hết hạn bắn 60 truy vấn giống hệt nhau còn lệnh <code>DEL</code> trơn xoá nhầm khoá của worker khác; bộ xử lý xoá-rồi-ghi cộng độ trễ bản sao đầu độc hồ sơ sinh viên suốt 5 phút; và tỉ lệ trúng toàn máy 83,8% che giấu hoàn toàn bộ đệm phòng lab chỉ đạt 20%. Trong bài lab thực hành này, bạn tự tay tái hiện từng lỗi trên Redis thật và viết bản sửa chạy được ở production.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a> và <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, đội của bạn vận hành <strong>LabFlow</strong> (nền tảng đặt phòng lab và mượn thiết bị IoT — đồ án SWP391) trên một VPS 6 GB RAM dùng chung cho Next.js, Express, PostgreSQL và Redis. Đợt kiểm thử tải (load test) trên staging mở ra sáu ticket khẩn ngay trước ngày ra mắt:</p>
<ul>
  <li><strong>Cache-aside (nạp lười) 5 dòng gãy ở mọi tình huống biên:</strong> gọi <code>redis.get()</code> không bọc <code>try/catch</code> biến một cú chớp của Redis thành HTTP 500 thay vì tự rơi về PostgreSQL; các ID không tồn tại (<code>/api/labs/999001</code>) không bao giờ được đệm nên bot đánh xuyên thẳng xuống CSDL; các khoá làm ấm có chung một hạn TTL; và đệm nhầm dòng CSDL rẻ 4 ms khiến mỗi lượt trúng vẫn phải tốn 37 ms lắp quyền và DTO (đối tượng truyền dữ liệu) (<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Bài 6.1</a>).</li>
  <li><strong>Rối loạn đẩy khoá cũ (cache invalidation) và bộ đệm danh sách suy ra:</strong> sửa phòng 42 chỉ xoá đúng <code>labflow:room:42</code>, để mặc <code>labflow:building:A:page:1</code> và kết quả tìm kiếm phục vụ dữ liệu ôi; tập nhãn (surrogate key) hết hạn <em>trước</em> cả các trang nó trỏ tới; và script "xoá cache" sau khi deploy gọi <code>FLUSHDB</code>, quét sạch phiên đăng nhập lẫn bộ đếm giới hạn tần suất (<a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Bài 6.2</a>).</li>
  <li><strong>Giẫm đạp bộ đệm (cache stampede) và lỗi nhả khoá:</strong> ngay khoảnh khắc <code>labflow:hot:homepage</code> hết hạn, 60 yêu cầu đồng thời cùng đánh xuống CSDL với 60 truy vấn giống hệt nhau; và một khoá một-lượt-duy-nhất (single-flight) nhả bằng lệnh <code>DEL</code> trơn đã xoá mất khoá đang chạy của worker khác sau một lượt tính chậm (<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Bài 6.3</a>).</li>
  <li><strong>Cuộc đua nhất quán CSDL–Redis và độ trễ bản sao (replica lag):</strong> bộ xử lý xoá-rồi-ghi để bên đọc đồng thời nạp ngược giá cũ vào đệm; hai bên ghi đồng thời dùng ghi-CSDL-rồi-ghi-đệm khiến giá trị cũ đè giá trị mới; một bên đọc chậm vẫn sống sót qua cả thứ tự ghi-rồi-xoá; và sinh viên tự sửa tiểu sử xong tải lại trang vẫn thấy tiểu sử cũ vì bản sao đọc chưa kịp đồng bộ đã đầu độc Redis (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Bài 6.4</a>).</li>
  <li><strong>Tỉ lệ trúng ảo và lệnh chậm ẩn mình:</strong> cả đội ăn mừng tỉ lệ trúng toàn máy 83,8% trong <code>INFO stats</code> trong khi lượt trúng phiên đăng nhập đang che lấp bộ đệm chi tiết phòng chỉ đạt 20%, hai khoá rò rỉ không có TTL, có người tối ưu bộ đệm trúng 99% cho truy vấn 0,5 ms thay vì bộ đệm 60% cho báo cáo tổng hợp 120 ms, và một lệnh <code>HGETALL</code> âm thầm chặn vòng lặp sự kiện (<a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Bài 6.5</a>).</li>
  <li><strong>Kiểm toán PR sự cố lúc 2 giờ sáng:</strong> đồng đội mở một PR không chú thích gom bốn lỗi âm thầm của Chương 6 mà kiểm thử nhỏ không phát hiện ra. Bạn phải chẩn đoán từng lỗi trên Redis thật và biến <code>0/4 passed</code> thành <code>4/4 passed</code>.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–100 phút. Bài lab luyện trọn vẹn năm bài của Chương 6: <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">6.1 Bốn khuôn làm bộ đệm</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">6.2 Năm chiến lược đẩy khoá cũ</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3 Chống giẫm đạp</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">6.4 Nhất quán bộ đệm–CSDL</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">6.5 Đo hiệu quả bộ đệm</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — chiếc tủ lạnh nhỏ cạnh bếp nấu.</strong> Redis giống như <strong>chiếc tủ lạnh đặt ngay cạnh bếp</strong>: lấy món đã sơ chế ra cực nhanh, nhưng sức chứa nhỏ và mất điện thì trống trơn, trong khi kho nguyên liệu chính (PostgreSQL) vẫn giữ đầy đủ mọi thứ. <strong>TTL (thời gian sống)</strong> là hạn sử dụng in trên nắp từng hộp đồ ăn. <strong>Rắc nhiễu (jitter)</strong> là không nấu cùng lúc 500 hộp ở đúng một phút để tránh cả 500 hộp cùng hỏng trong cùng một giây. <strong>Giẫm đạp (stampede)</strong> là 200 thực khách thấy kệ tủ trống liền ùa vào bếp cùng gọi đúng một món phở làm đầu bếp sập nguồn. <strong>Nhãn (surrogate key)</strong> là tờ giấy ghi chú dán ngoài cửa tủ ghi rõ "nếu đổi công thức nước dùng thì đổ bỏ 3 nồi nào". <strong>Đổi thế hệ không gian tên (namespace generation)</strong> là đổi bảng thực đơn từ "Thực đơn v12" sang "Thực đơn v13" để món cũ tự hết hạn mà không cần gạt cầu dao tổng cả quán (<code>FLUSHDB</code>). Còn <strong>xuyên thủng bộ đệm (cache penetration)</strong> là kẻ phá đám cứ vào hỏi món không có trong thực đơn, bắt đầu bếp phải chạy ra kho kiểm tra từng lượt một.</p></div>

<div class="note-ct"><p><strong>Liên hệ hệ thống thật trên cuongthai.com:</strong> cuongthai.com chạy chung Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB RAM phía sau Cloudflare và nginx. Vì phiên đăng nhập, bộ đếm giới hạn tần suất câu hỏi AI và bộ đệm đọc nằm chung trên Redis đó, gõ <code>FLUSHDB</code> lúc deploy sẽ đá văng người học đang đăng nhập và xoá sạch bộ đếm chống spam — nên đổi thế hệ không gian tên và <code>UNLINK</code> có phạm vi là bắt buộc. Ngoài ra, Cloudflare tự cắt mọi request chạy quá ~100–125 giây bằng lỗi <code>524</code>: một cú giẫm đạp làm truy vấn CSDL xếp hàng hoàn toàn có thể đẩy API chậm vượt qua ngưỡng đó.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Khuôn mẫu (6.1)</span><span class="lz-v">Cache-aside chuẩn production: <code>try/catch</code> suy giảm an toàn + dấu hiệu rỗng <code>"__NULL__"</code> + rắc nhiễu TTL hướng lên + đệm tầng DTO + chọn khuôn</span></div>
  <div class="lz-layer"><span class="lz-k">Đẩy khoá cũ (6.2)</span><span class="lz-v">TTL lưới đỡ &rarr; <code>UNLINK</code> khi ghi &rarr; khoá phiên bản (<code>INCR</code>) &rarr; nhãn (TTL nhãn &gt; TTL trang) &rarr; đổi thế hệ không gian tên + RESP3 <code>CLIENT TRACKING</code></span></div>
  <div class="lz-layer"><span class="lz-k">Giẫm đạp (6.3)</span><span class="lz-v">Rắc nhiễu (hết hạn đồng loạt) + Một-lượt <code>SET NX EX</code> &amp; Lua nhả khoá theo token + XFetch tính lại sớm + Phục vụ đồ ôi làm mới nền (SWR)</span></div>
  <div class="lz-layer"><span class="lz-k">Nhất quán (6.4)</span><span class="lz-v">Ghi CSDL trước rồi <code>UNLINK</code> + xoá đôi có trễ bắt bên đọc chậm T0&rarr;T3 + ghim bản chính (<code>pin:user:&lt;id&gt;</code>) trị độ trễ bản sao + đánh đổi CDC</span></div>
  <div class="lz-layer"><span class="lz-k">Đo đạc (6.5)</span><span class="lz-v">Lấy mẫu 2 lần <code>INFO stats</code> + kiểm khoá thiếu TTL trong <code>INFO keyspace</code> + <code>Work Avoided</code> theo từng bộ đệm + <code>SLOWLOG</code> / <code>commandstats</code> / <code>LATENCY LATEST</code></span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn có thể tự tin nói:</p>
<ul>
  <li>Tôi nâng cấp được đoạn <code>cache-aside</code> 5 dòng bằng <code>try/catch</code> suy giảm an toàn khi Redis chết, đệm dấu hiệu rỗng TTL ngắn, rắc nhiễu TTL hướng lên và đệm đúng tầng DTO; đồng thời chọn thành thật giữa cache-aside, read-through, write-through và write-behind.</li>
  <li>Tôi vận dụng được trọn bộ năm chiến lược đẩy khoá cũ của Bài 6.2 — TTL lưới đỡ, <code>UNLINK</code> không chặn, khoá có phiên bản <code>O(1)</code>, nhãn (surrogate key) có TTL dài hơn trang kèm một lệnh <code>UNLINK</code> nhiều khoá, và đổi thế hệ không gian tên thay cho <code>FLUSHDB</code>/<code>KEYS *</code> — cùng kiểm chứng RESP3 <code>CLIENT TRACKING</code>.</li>
  <li>Tôi bảo vệ được khoá nóng trước giẫm đạp bằng một-lượt-duy-nhất (Single-flight) có script Lua kiểm token khi nhả khoá (tránh lỗi <code>DEL</code> trơn cướp khoá), tính lại sớm theo xác suất XFetch, và phục vụ đồ ôi làm mới nền Stale-While-Revalidate (SWR).</li>
  <li>Tôi chứng minh được vì sao ghi-CSDL-rồi-<code>UNLINK</code> vượt trội hơn xoá-rồi-ghi và ghi-CSDL-rồi-ghi-đệm, thu hẹp cuộc đua bên đọc chậm T0&rarr;T3 bằng xoá đôi có trễ, và chữa lỗi đọc-thấy-cái-mình-vừa-ghi (Read-Your-Own-Writes) dưới độ trễ bản sao bằng ghim bản chính.</li>
  <li>Tôi vạch trần được con số tỉ lệ trúng toàn máy đánh lừa trong <code>INFO stats</code> bằng bộ đếm theo từng bộ đệm, đánh giá bộ đệm bằng <strong>khối việc tránh được (Work Avoided)</strong> thay vì tỉ lệ trúng thô, tìm khoá rò rỉ không TTL qua <code>INFO keyspace</code>, gọi tên lệnh chậm bằng <code>SLOWLOG</code> và <code>LATENCY LATEST</code>, và kiểm toán được PR lỗi lúc 2 giờ sáng.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt cả lab:</strong> Toàn bộ năm kịch bản tái hiện sự cố (<code>01-cache-aside-buggy.mjs</code>, <code>02-invalidation-buggy.mjs</code>, <code>03-stampede-buggy.mjs</code>, <code>04-consistency-buggy.mjs</code>, <code>06-incident-pr-audit.mjs</code>) tái hiện đúng lỗi đã nêu; cả sáu kịch bản lời giải/kiểm toán thoát với mã <code>0</code> trên Redis 7.4+ máy bạn; Nhiệm vụ 1 suy giảm mượt khi Redis tắt, kéo <code>dbReads</code> của ID thiếu từ <code>15</code> xuống <code>5</code>, rải 10 TTL trong <code>[300..360]</code> và khớp <code>4/4</code> khuôn; Nhiệm vụ 2 vô hiệu hoá trang suy ra bằng <code>INCR</code> và một lệnh <code>UNLINK</code> theo nhãn, giữ nguyên <code>session</code> và <code>rateLimit</code> khi đổi thế hệ, và in <code>flags on</code> ở <code>CLIENT TRACKINGINFO</code>; Nhiệm vụ 3 gom <code>60</code> lượt trượt thành <code>dbQueries=1</code>, từ chối nhả khoá trễ của Worker 1 (<code>0</code>), làm mới sớm bằng XFetch (<code>gen=2</code>) và trả ngay <code>STALE_SERVED</code> ở SWR; Nhiệm vụ 4 giữ nhất quán khi ghi song song, bắt bên đọc chậm T3 bằng lần <code>UNLINK</code> thứ hai (<code>OPEN</code> &rarr; <code>null</code>) và trả <code>source=primary-pinned</code> không đầu độc Redis; Nhiệm vụ 5 lật mặt bộ đệm phòng <code>20%</code> nấp sau tỉ lệ toàn máy <code>83,8%</code>, chọn <code>Cache B</code> thắng theo <code>Work Avoided</code>, phát hiện <code>keysWithoutTTL=2</code> và chỉ đúng <code>hgetall</code> từ <code>labflow-api-worker</code> trong <code>SLOWLOG</code>; và Nhiệm vụ 6 đổi <code>0/4 passed</code> thành <code>4/4 passed</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+, <code>redis-cli</code> và Redis 7.4+ (hoặc 8.x). Mọi lệnh trong bài đều có từ Redis 7.4+ (riêng <code>CLIENT TRACKING</code> đã có từ Redis 6.0). Lệnh Docker bên dưới bật một container <code>redis:7.4-alpine</code> <strong>dành riêng cho Lab 6</strong> ở cổng <code>6390</code> để không bao giờ đụng vào Redis sẵn có trên cổng <code>6379</code>; các khung <code>.out</code> trong bài được chụp nguyên văn trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1) — vì thế <strong>số mili giây/micro giây và giá trị ngẫu nhiên của rắc nhiễu trên máy bạn sẽ khác</strong>, và mọi tiêu chí "Đạt khi" chỉ bám vào tính chất ổn định.</p>
<div class="callout warn"><p><strong>Cảnh báo — mọi script sẽ xoá toàn bộ DB Redis đang nối:</strong> Mọi kịch bản sự cố, khung khởi đầu và lời giải trong bài đều gọi <code>FLUSHDB</code> ở đầu để bắt đầu từ trạng thái sạch. <strong>Tuyệt đối không trỏ <code>REDIS_PORT</code> vào Redis dùng chung</strong> đang giữ dữ liệu Lab 1–5 hoặc phiên ứng dụng thật — hãy luôn chạy trên container <code>lab6-redis</code> tách riêng ở cổng <code>6390</code>.</p></div>
<pre><code class="language-bash"># 1. Bật container Redis 7.4+ DÀNH RIÊNG cho Lab 6 ở cổng 6390 (chỉ nghe trên 127.0.0.1)
docker run -d --name lab6-redis -p 127.0.0.1:6390:6379 redis:7.4-alpine

# Kiểm tra kết nối trên cổng 6390
redis-cli -p 6390 PING

# 2. Tạo thư mục lab và cài ioredis
mkdir -p lab-redis-ch6 &amp;&amp; cd lab-redis-ch6
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis

# Tuỳ chọn: đặt rõ REDIS_PORT=6390 trong shell (mọi script cũng đã mặc định 6390)
export REDIS_PORT=6390</code></pre>
<p><em>Lưu ý về cổng, tệp mã và output:</em> Mọi script mặc định nối tới <code>127.0.0.1:6390</code> (đổi được bằng biến môi trường <code>REDIS_PORT</code>), nên hãy thêm cờ <code>-p 6390</code> khi gõ <code>redis-cli</code>. Toàn bộ tệp sự cố và khung khởi đầu (gồm đủ <code>main()</code> và bảng ca thử) đều được in nguyên văn trong mục Các nhiệm vụ bên dưới — bạn chỉ cần sao chép và lưu từng tệp vào <code>lab-redis-ch6/</code> rồi chạy. Mọi khung <code>.out</code> bên dưới được chép nguyên văn từ các lần chạy thật trên máy chủ Redis 8.2.2 tạm độc lập.</p>
<pre><code class="language-bash"># Các lệnh redis-cli hay dùng để soi trực tiếp trong bài lab (luôn truyền -p 6390 cho lab6-redis)
redis-cli -p 6390 INFO stats | grep -E "keyspace_hits|keyspace_misses|expired_keys|evicted_keys"
redis-cli -p 6390 INFO keyspace
redis-cli -p 6390 INFO commandstats | grep -E "cmdstat_get|cmdstat_hgetall"
redis-cli -p 6390 SLOWLOG GET 5
redis-cli -p 6390 LATENCY LATEST

# Với RESP3 client tracking, phải chạy trong CÙNG MỘT phiên tương tác
# (chạy lẻ 'redis-cli -p 6390 -3 CLIENT TRACKING ON' thì kết nối đóng ngay, không thấy gì):
redis-cli -p 6390 -3
# Trong dấu nhắc lệnh, gõ lần lượt:
#   CLIENT TRACKING ON
#   GET labflow:room:42
#   CLIENT TRACKINGINFO</code></pre>

<p><strong>Cấu trúc thư mục khởi đầu:</strong></p>
<pre><code class="language-text">lab-redis-ch6/
├── package.json                       ("type": "module", dependency: "ioredis")
├── 01-cache-aside-buggy.mjs           (Sự cố Nhiệm vụ 1 — 500 khi mất Redis, xuyên thủng, không nhiễu, sai tầng)
├── 01-cache-aside-fixed.mjs           (Khung Nhiệm vụ 1 — điền TODO 1–4)
├── 02-invalidation-buggy.mjs          (Sự cố Nhiệm vụ 2 — danh sách ôi, TTL nhãn &lt; trang, thảm hoạ FLUSHDB)
├── 02-invalidation-fixed.mjs          (Khung Nhiệm vụ 2 — điền TODO 1–4 + RESP3 CLIENT TRACKING)
├── 03-stampede-buggy.mjs              (Sự cố Nhiệm vụ 3 — giẫm đạp 60 lượt trượt &amp; lỗi DEL cướp khoá)
├── 03-stampede-fixed.mjs              (Khung Nhiệm vụ 3 — Single-flight Lua, XFetch, SWR)
├── 04-consistency-buggy.mjs           (Sự cố Nhiệm vụ 4 — 4 lỗi thứ tự ghi &amp; độ trễ bản sao)
├── 04-consistency-fixed.mjs           (Khung Nhiệm vụ 4 — ghi-rồi-UNLINK, xoá đôi, ghim bản chính)
├── 05-metrics-slowlog.mjs             (Khung Nhiệm vụ 5 — INFO delta, Work Avoided, SLOWLOG &amp; LATENCY)
└── 06-incident-pr-audit.mjs           (Kiểm toán PR Nhiệm vụ 6 — bắt &amp; sửa 4 lỗi âm thầm Chương 6)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch6/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-6 (10 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch6/ vừa tạo ở trên

cat &gt; 01-cache-aside-buggy.mjs &lt;&lt;'EOF'
// Task 1 Incident: 01-cache-aside-buggy.mjs
// Reproduces 4 real-world failures of a naive 5-line cache-aside in LabFlow:
//   (1) Redis outage throws unhandled error -&gt; HTTP 500 instead of degrading to DB
//   (2) Missing IDs (/api/labs/999001..999020) are never cached -&gt; 100% DB penetration
//   (3) Fixed TTL without jitter -&gt; all warmed keys share the exact same expiry
//   (4) Caching the wrong layer (cheap 2 ms row) while repeating 45 ms DTO/permission assembly
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function dbFindRoom(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4));
  return FAKE_DB.get(id) ?? null;
}

async function assembleRoomDto(row) {
  // Simulates permission checks + schedule join + formatting (~35 ms)
  await new Promise((r) =&gt; setTimeout(r, 35));
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

// Naive 5-line cache-aside (missing try/catch, null caching, and jitter)
async function getRoomNaive(redis, id) {
  const key = &#96;labflow:room:&#36;{id}&#96;;
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const row = await dbFindRoom(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Redis outage turns into HTTP 500 (no try/catch degrade) ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25, // nothing listens here
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      await getRoomNaive(deadRedis, 101);
      console.log('Returned room successfully');
    } catch (err) {
      console.log(&#96;HTTP 500! Unhandled Redis error: &#36;{err.message}&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Bug 2: Bot scraping non-existent IDs (cache penetration) ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomNaive(redis, id);
      }
    }
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (expected &lt;= 5 if nulls were cached!)&#96;);

    console.log('&#92;n=== Bug 3: Uniform TTL without jitter ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 5; i++) {
      pipe.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', 300);
    }
    await pipe.exec();
    const ttls = await Promise.all([1, 2, 3, 4, 5].map((i) =&gt; redis.ttl(&#96;labflow:warm:&#36;{i}&#96;)));
    console.log(&#96;TTLs of 5 warmed keys: [&#36;{ttls.join(', ')}] (distinct=&#36;{new Set(ttls).size} -&gt; all expire together!)&#96;);

    console.log('&#92;n=== Bug 4: Caching the cheap DB row instead of the assembled DTO ===');
    await getRoomNaive(redis, 101); // warm row cache
    const t0 = performance.now();
    const cachedRow = await getRoomNaive(redis, 101);
    const dto = await assembleRoomDto(cachedRow);
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;Row cache HIT, still paid &#36;{elapsedMs} ms to assemble DTO ("&#36;{dto.summary}")!&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-cache-aside-fixed.mjs &lt;&lt;'EOF'
// Task 1 Starter: 01-cache-aside-fixed.mjs
// Complete TODO 1-4 to build a production-grade cache-aside wrapper for LabFlow:
//   TODO 1: Wrap Redis GET/SET in try/catch so an unreachable Redis degrades to a DB miss
//   TODO 2: Cache missing IDs using a sentinel value ("__NULL__") with short TTL (30s)
//   TODO 3: Add upward TTL jitter (+0..20% of base TTL) inside ttlWithJitter()
//   TODO 4: Cache the assembled DTO (highest user-independent layer) + implement chooseCachePattern()
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const NULL_SENTINEL = '__NULL__';

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function loadRoomDto(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4)); // DB row lookup
  const row = FAKE_DB.get(id);
  if (!row) return null;
  await new Promise((r) =&gt; setTimeout(r, 35)); // DTO assembly
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

function ttlWithJitter(baseSec) {
  // TODO 3: Return baseSec + random integer in [0, Math.ceil(baseSec * 0.2)]
  //         (jitter UPWARD from the minimum acceptable TTL, never downward!)
  return baseSec;
}

async function getRoomDtoSafe(redis, id, baseTtl = 300) {
  const key = &#96;labflow:room:dto:&#36;{id}&#96;;

  // TODO 1: Read from Redis inside try/catch. On Redis error, treat as miss (raw = null) and continue!
  // TODO 2: If raw === NULL_SENTINEL, return null immediately without hitting DB.
  //         If raw !== null, return JSON.parse(raw).
  //         On miss, call loadRoomDto(id).
  //         If result is null, store NULL_SENTINEL with EX 30 (inside try/catch).
  //         Otherwise store JSON.stringify(result) with EX ttlWithJitter(baseTtl) (inside try/catch).
  void redis;
  void baseTtl;
  void key;
  throw new Error('TODO 1-3: implement getRoomDtoSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.lossAcceptable=false] - true for lossy counters/analytics -&gt; 'write-behind'
 * @param {boolean} [opts.staleUnacceptable=false] - true for fees/quotas/roles -&gt; 'write-through'
 * @param {boolean} [opts.manyCallSitesNeedUniformPolicy=false] - true for shared catalog -&gt; 'read-through'
 * @returns {'cache-aside' | 'read-through' | 'write-through' | 'write-behind'}
 */
function chooseCachePattern({
  lossAcceptable = false,
  staleUnacceptable = false,
  manyCallSitesNeedUniformPolicy = false,
} = {}) {
  // TODO 4: Return 'write-behind' | 'write-through' | 'read-through' | 'cache-aside'
  void lossAcceptable;
  void staleUnacceptable;
  void manyCallSitesNeedUniformPolicy;
  throw new Error('TODO 4: implement chooseCachePattern()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Graceful degradation when Redis is down ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      const degraded = await getRoomDtoSafe(deadRedis, 101);
      console.log(&#96;Redis down -&gt; degraded cleanly to DB: "&#36;{degraded.summary}"&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Fix 2: Null-sentinel caching blocks penetration ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomDtoSafe(redis, id);
      }
    }
    const sentinelVal = await redis.get('labflow:room:dto:999001');
    const sentinelTtl = await redis.ttl('labflow:room:dto:999001');
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (sentinel="&#36;{sentinelVal}", ttl=&#36;{sentinelTtl}s)&#96;);

    console.log('&#92;n=== Fix 3: Upward TTL jitter + Cache warming ===');
    const ttls = [];
    for (let i = 1; i &lt;= 10; i++) {
      await redis.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', ttlWithJitter(300));
      ttls.push(await redis.ttl(&#96;labflow:warm:&#36;{i}&#96;));
    }
    console.log(&#96;10 warmed keys TTLs: min=&#36;{Math.min(...ttls)}s, max=&#36;{Math.max(...ttls)}s, distinct=&#36;{new Set(ttls).size} (all in [300..360])&#96;);

    console.log('&#92;n=== Fix 4: DTO-layer caching + Pattern decision matrix ===');
    dbReads = 0;
    const tMiss0 = performance.now();
    const first = await getRoomDtoSafe(redis, 101);
    const missMs = (performance.now() - tMiss0).toFixed(1);

    const tHit0 = performance.now();
    const second = await getRoomDtoSafe(redis, 101);
    const hitMs = (performance.now() - tHit0).toFixed(2);
    console.log(&#96;DTO MISS: &#36;{missMs} ms | DTO HIT: &#36;{hitMs} ms | dbReads=&#36;{dbReads} | same=&#36;{first.summary === second.summary}&#96;);

    const cases = [
      { name: 'Lab room detail page', opts: {}, expected: 'cache-aside' },
      { name: 'Shared catalog across 12 services', opts: { manyCallSitesNeedUniformPolicy: true }, expected: 'read-through' },
      { name: 'Equipment deposit fee &amp; access role', opts: { staleUnacceptable: true }, expected: 'write-through' },
      { name: 'Room view counter &amp; last-seen ping', opts: { lossAcceptable: true }, expected: 'write-behind' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseCachePattern(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Pattern selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 02-invalidation-buggy.mjs &lt;&lt;'EOF'
// Task 2 Incident: 02-invalidation-buggy.mjs
// Reproduces 3 painful cache invalidation bugs in LabFlow:
//   (1) Updating room:42 deletes only the entity key -&gt; derived building list &amp; search cache stay STALE
//   (2) Tag set expires BEFORE the cached pages (tag TTL 60s &lt; page TTL 600s) -&gt; pages become un-invalidatable
//   (3) Deploy "clear cache" runs FLUSHDB -&gt; wipes active student sessions &amp; rate-limit counters!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Deleting only the entity leaves derived list caches STALE ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 600);
    await redis.set('labflow:building:A:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    await redis.set('labflow:search:iot:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);

    // Room 42 seats updated in DB to 18; naive code only deletes labflow:room:42
    await redis.del('labflow:room:42');
    const entity = await redis.get('labflow:room:42');
    const buildingPage = await redis.get('labflow:building:A:page:1');
    const searchPage = await redis.get('labflow:search:iot:page:1');
    console.log(&#96;Entity after DEL:        &#36;{entity}&#96;);
    console.log(&#96;Building list (STALE!):  &#36;{buildingPage}&#96;);
    console.log(&#96;Search result (STALE!):  &#36;{searchPage}&#96;);

    console.log('&#92;n=== Bug 2: Tag set TTL shorter than page TTL ===');
    await redis.set('labflow:page:home', JSON.stringify({ featuredSeats: 30 }), 'EX', 600);
    await redis.sadd('labflow:tag:room:42', 'labflow:page:home');
    await redis.pexpire('labflow:tag:room:42', 80); // shorter than page TTL!
    await new Promise((r) =&gt; setTimeout(r, 120));
    const tagMembers = await redis.smembers('labflow:tag:room:42');
    const orphanPage = await redis.get('labflow:page:home');
    console.log(&#96;Tag members after 120ms: [&#36;{tagMembers.join(', ')}] (tag already expired!)&#96;);
    console.log(&#96;Page still cached &amp; un-invalidatable: &#36;{orphanPage}&#96;);

    console.log('&#92;n=== Bug 3: FLUSHDB wipes sessions &amp; rate-limit counters along with cache ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:room:42', JSON.stringify({ v: 1 }), 'EX', 300);
    console.log(&#96;Before FLUSHDB -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    await redis.flushdb();
    console.log(&#96;After FLUSHDB  -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')} (ALL STUDENTS LOGGED OUT!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-invalidation-fixed.mjs &lt;&lt;'EOF'
// Task 2 Starter: 02-invalidation-fixed.mjs
// Complete TODO 1-4 covering Lesson 6.2's 5 invalidation strategies + RESP3 CLIENT TRACKING:
//   TODO 1: Strategy 2 (delete-on-write with UNLINK, not DEL) + TTL safety net
//   TODO 2: Strategy 3 (versioned keys via INCR building:A:v) for O(1) group invalidation
//   TODO 3: Strategy 4 (surrogate-key tags: tag TTL &gt; page TTL, single multi-key UNLINK)
//   TODO 4: Strategy 5 (namespace generation INCR labflow:cache:gen) replacing FLUSHDB + SCAN cleanup
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function invalidateByTag(redis, tagKey) {
  // TODO 3: Read tag members via SMEMBERS; if non-empty, UNLINK all member keys AND tagKey in ONE UNLINK call!
  // Return the number of keys unlinked (0 if empty).
  void redis;
  void tagKey;
  throw new Error('TODO 3: implement invalidateByTag()');
}

async function scanGenerationKeys(redis, gen) {
  // TODO 4a: Use cursor-based SCAN MATCH &#96;labflow:cache:g&#36;{gen}:*&#96; COUNT 200 (never KEYS *)
  // Return the sorted list of matching keys.
  void redis;
  void gen;
  throw new Error('TODO 4a: implement scanGenerationKeys()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 300);
    const ttlBefore = await redis.ttl('labflow:room:42');
    // TODO 1: Replace 0 with non-blocking UNLINK (not DEL) on 'labflow:room:42'
    const unlinked = 0;
    console.log(&#96;room:42 ttlBefore=&#36;{ttlBefore}s -&gt; UNLINK removed=&#36;{unlinked}, exists=&#36;{await redis.exists('labflow:room:42')}&#96;);

    console.log('&#92;n=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===');
    await redis.set('labflow:building:A:v', '7');
    await redis.set('labflow:building:A:v7:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    // TODO 2: Bump 'labflow:building:A:v' with INCR so v7 becomes an orphan with its own TTL
    const newVer = 7;
    const oldStillExists = await redis.exists('labflow:building:A:v7:page:1');
    const oldTtl = await redis.ttl('labflow:building:A:v7:page:1');
    const newKeyVal = await redis.get(&#96;labflow:building:A:v&#36;{newVer}:page:1&#96;);
    console.log(&#96;INCR building:A:v -&gt; v&#36;{newVer} | new key=&#36;{newKeyVal} (miss -&gt; reloads fresh) | orphan v7 exists=&#36;{oldStillExists} (self-expires in &#36;{oldTtl}s)&#96;);

    console.log('&#92;n=== Strategy 4: Surrogate-key tags for irregular derived pages ===');
    const pages = ['labflow:page:home', 'labflow:building:A:page:1', 'labflow:search:iot:page:1'];
    const tagKey = 'labflow:tag:room:42';
    const pipe = redis.pipeline();
    for (const p of pages) pipe.set(p, JSON.stringify({ room42Seats: 30 }), 'EX', 600);
    pipe.sadd(tagKey, ...pages);
    pipe.expire(tagKey, 900); // tag TTL (900s) MUST outlive page TTL (600s)
    await pipe.exec();
    const tagTtl = await redis.ttl(tagKey);
    const pageTtl = await redis.ttl(pages[0]);
    const removedCount = await invalidateByTag(redis, tagKey);
    const remaining = await redis.exists(...pages, tagKey);
    console.log(&#96;Tag TTL (&#36;{tagTtl}s) &gt; Page TTL (&#36;{pageTtl}s) -&gt; single UNLINK removed=&#36;{removedCount}, remaining=&#36;{remaining}&#96;);

    console.log('&#92;n=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:gen', '12');
    await redis.set('labflow:cache:g12:room:42', '{"seats":30}', 'EX', 300);
    await redis.set('labflow:cache:g12:room:43', '{"seats":24}', 'EX', 300);
    // TODO 4b: Replace 12 with INCR on 'labflow:cache:gen' (never FLUSHDB!)
    const nextGen = 12;
    const oldKeys = await scanGenerationKeys(redis, 12);
    console.log(&#96;Bumped labflow:cache:gen -&gt; &#36;{nextGen} | session intact=&#36;{await redis.exists('labflow:session:stu1042')} | rateLimit intact=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    console.log(&#96;SCAN old gen 12 keys (&#36;{oldKeys.length}): [&#36;{oldKeys.join(', ')}]&#96;);

    console.log('&#92;n=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 18 }), 'EX', 300);
    const cliOut = execFileSync('redis-cli', ['-p', String(PORT), '-3'], {
      input: 'CLIENT TRACKING ON&#92;nGET labflow:room:42&#92;nCLIENT TRACKINGINFO&#92;n',
      encoding: 'utf8',
    }).trim();
    console.log(cliOut);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 03-stampede-buggy.mjs &lt;&lt;'EOF'
// Task 3 Incident: 03-stampede-buggy.mjs
// Reproduces 2 severe stampede &amp; lock failures in LabFlow:
//   (1) Hot-key stampede: 60 concurrent requests hit an expired key -&gt; 60 identical DB queries!
//   (2) Plain DEL lock release bug: slow Worker 1 finishes after TTL expires and deletes Worker 2's active lock!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], generatedAt: Date.now() };
}

async function getHomepageNaive(redis, key) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const data = await expensiveHomepageQuery();
  await redis.set(key, JSON.stringify(data), 'EX', 60);
  return data;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Hot-key stampede (60 concurrent misses on expired homepage) ===');
    const hotKey = 'labflow:hot:homepage';
    dbQueries = 0;
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 60 }, () =&gt; getHomepageNaive(redis, hotKey)));
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (59 redundant DB queries!) in &#36;{elapsedMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Plain DEL releases ANOTHER worker&#92;'s lock ===');
    const lockKey = 'lock:labflow:hot:homepage';
    // Worker 1 acquires a short 100ms lock
    const w1Got = await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    console.log(&#96;Worker 1 acquired lock: &#36;{w1Got}&#96;);

    // Worker 1 stalls for 150ms (&gt; 100ms TTL); lock expires and Worker 2 acquires it at t=120ms
    await new Promise((r) =&gt; setTimeout(r, 120));
    const w2Got = await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 2 acquired lock after expiry: &#36;{w2Got} (owner=&#36;{await redis.get(lockKey)})&#96;);

    // Worker 1 finishes and blindly runs DEL lockKey in finally{}!
    await redis.del(lockKey);
    const ownerAfterBuggyDel = await redis.get(lockKey);
    console.log(&#96;After Worker 1 plain DEL -&gt; lock owner is now: &#36;{ownerAfterBuggyDel} (Worker 2's lock was STOLEN!)&#96;);

    // Now Worker 3 enters the critical section while Worker 2 is still running!
    const w3Got = await redis.set(lockKey, 'worker-3-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 3 also acquired lock simultaneously: &#36;{w3Got} (TWO workers in critical section!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-stampede-fixed.mjs &lt;&lt;'EOF'
// Task 3 Starter: 03-stampede-fixed.mjs
// Complete TODO 1-4 to defend LabFlow against hot-key stampedes &amp; lock theft (Lesson 6.3):
//   TODO 1: Fix B (Single-flight lock): SET lockKey token EX 10 NX + retry polling (10 x 20ms) + Lua release
//   TODO 2: Prove token-checked Lua release refuses to delete Worker 2's lock when Worker 1 finishes late
//   TODO 3: Fix C (XFetch probabilistic early recomputation): store { value, delta, expiry } envelope
//   TODO 4: Fix D (Stale-While-Revalidate): logical staleAt &lt; physical EX + non-blocking background refresh
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], gen: dbQueries };
}

function jitter(baseSec) {
  return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2)));
}

async function getWithSingleFlight(redis, key, loader, ttlSec = 60) {
  // TODO 1:
  //   1. Check cache via redis.get(key). If hit, return JSON.parse(hit).
  //   2. Try SET &#96;lock:&#36;{key}&#96; token EX 10 NX (token = crypto.randomUUID()).
  //   3. If NOT acquired: poll in a loop up to 10 times (sleep 20ms, re-read redis.get(key);
  //      if hit return JSON.parse(hit)); only after exhausting attempts (~200ms) fallback to loader().
  //   4. If acquired: run loader() in try{}, SET key with EX jitter(ttlSec),
  //      and release lock in finally{} using redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).
  void redis;
  void key;
  void loader;
  void ttlSec;
  void crypto;
  void jitter;
  void RELEASE_LOCK_LUA;
  throw new Error('TODO 1: implement getWithSingleFlight()');
}

async function getWithXFetch(redis, key, loader, ttlSec = 2, beta = 1.0, randFn = Math.random) {
  // TODO 3:
  //   1. Read envelope { value, delta, expiry } from Redis.
  //   2. If present, compute early = now - delta * beta * Math.log(Math.max(1e-9, randFn())).
  //      If early &lt; expiry, return { value, refreshed: false }.
  //   3. Otherwise measure loader() time -&gt; delta (ms), write envelope with EX ttlSec + 1,
  //      and return { value, refreshed: true, delta }.
  void redis;
  void key;
  void loader;
  void ttlSec;
  void beta;
  void randFn;
  throw new Error('TODO 3: implement getWithXFetch()');
}

async function getWithSWR(redis, key, loader, softTtlMs = 120, hardTtlSec = 60) {
  // TODO 4:
  //   1. Read envelope { value, staleAt } from Redis.
  //   2. If fresh (now &lt; staleAt), return { value, status: 'FRESH', refreshPromise: null }.
  //   3. If stale (now &gt;= staleAt), try SET &#96;refresh:&#36;{key}&#96; token EX 10 NX;
  //      if acquired, trigger background refresh (do NOT await before returning!) and release via Lua in finally{},
  //      and immediately return { value, status: 'STALE_SERVED', refreshPromise }.
  //   4. If missing, load synchronously, store { value, staleAt: Date.now() + softTtlMs } with EX hardTtlSec,
  //      and return { value, status: 'COLD_MISS', refreshPromise: null }.
  void redis;
  void key;
  void loader;
  void softTtlMs;
  void hardTtlSec;
  throw new Error('TODO 4: implement getWithSWR()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===');
    dbQueries = 0;
    const t0 = performance.now();
    const results = await Promise.all(
      Array.from({ length: 60 }, () =&gt; getWithSingleFlight(redis, 'labflow:hot:homepage', expensiveHomepageQuery)),
    );
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (down from 60!), all got gen=&#36;{results[0].gen} in &#36;{(performance.now() - t0).toFixed(1)} ms&#96;);

    console.log('&#92;n=== Fix 2: Token-checked Lua release protects Worker 2&#92;'s lock ===');
    const lockKey = 'lock:labflow:safe-demo';
    await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    await new Promise((r) =&gt; setTimeout(r, 120));
    await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    // TODO 2: Call redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-1-token') (must return 0),
    //         check ownerStillW2 = await redis.get(lockKey), then release with 'worker-2-token' (must return 1).
    const w1Released = -1;
    const ownerStillW2 = await redis.get(lockKey);
    const w2Released = -1;
    console.log(&#96;Late Worker 1 Lua release -&gt; &#36;{w1Released} | owner still="&#36;{ownerStillW2}" | Worker 2 Lua release -&gt; &#36;{w2Released}&#96;);

    console.log('&#92;n=== Fix 3: XFetch probabilistic early recomputation ===');
    dbQueries = 1;
    const xfKey = 'labflow:xfetch:homepage';
    await redis.set(xfKey, JSON.stringify({ value: { gen: 1 }, delta: 80, expiry: Date.now() + 200 }), 'EX', 10);
    const rA = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.8);
    const rB = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.01);
    console.log(&#96;Reader A (rand=0.80): refreshed=&#36;{rA.refreshed}, gen=&#36;{rA.value.gen}&#96;);
    console.log(&#96;Reader B (rand=0.01): refreshed=&#36;{rB.refreshed}, new gen=&#36;{rB.value.gen} (refreshed BEFORE expiry, dbQueries=&#36;{dbQueries - 1})&#96;);

    console.log('&#92;n=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===');
    dbQueries = 0;
    const swrKey = 'labflow:swr:homepage';
    await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    await new Promise((r) =&gt; setTimeout(r, 130));
    const tSwr0 = performance.now();
    const swrRes = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Stale read returned immediately in &#36;{(performance.now() - tSwr0).toFixed(2)} ms -&gt; status=&#36;{swrRes.status}, served gen=&#36;{swrRes.value.gen}&#96;);
    if (swrRes.refreshPromise) await swrRes.refreshPromise;
    const afterRefresh = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Next read after background refresh -&gt; status=&#36;{afterRefresh.status}, gen=&#36;{afterRefresh.value.gen}, hardTTL=&#36;{await redis.ttl(swrKey)}s&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 04-consistency-buggy.mjs &lt;&lt;'EOF'
// Task 4 Incident: 04-consistency-buggy.mjs
// Reproduces 4 real Cache-DB consistency bugs from Lesson 6.4 in LabFlow:
//   (1) Delete-then-update order: concurrent reader caches old row for full TTL!
//   (2) Update-DB-then-update-cache order: two concurrent writers interleave -&gt; stale value wins!
//   (3) Surviving race under write-then-delete: slow reader writes back pre-write row after UNLINK!
//   (4) Read-Your-Own-Writes broken by replica lag: valid UNLINK, next read hits lagging replica -&gt; caches stale bio!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Bug 1: Delete-then-update (reader slips into window) ===');
    let dbPrice = 129900;
    const k1 = 'labflow:fee:room42';
    await redis.set(k1, String(dbPrice), 'EX', 300);

    // Writer deletes cache FIRST, then takes 40ms to commit DB update
    const writer1 = (async () =&gt; {
      await redis.unlink(k1);
      await new Promise((r) =&gt; setTimeout(r, 40));
      dbPrice = 99900;
    })();
    // Concurrent reader misses at t=10ms, reads OLD dbPrice (129900), caches it for 300s!
    const reader1 = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      const hit = await redis.get(k1);
      if (hit === null) {
        const val = dbPrice; // still 129900!
        await redis.set(k1, String(val), 'EX', 300);
      }
    })();
    await Promise.all([writer1, reader1]);
    console.log(&#96;DB fee=&#36;{dbPrice}, Redis cache=&#36;{await redis.get(k1)} (STALE for 300s!)&#96;);

    console.log('&#92;n=== Bug 2: Update-DB-then-update-cache (writer A/B race) ===');
    let dbQuota = 10;
    const k2 = 'labflow:quota:room42';
    // Writer A updates DB=12 first, stalls before updating cache
    const writerA = (async () =&gt; {
      dbQuota = 12;
      await new Promise((r) =&gt; setTimeout(r, 40));
      await redis.set(k2, '12', 'EX', 300); // overwrites B's newer value!
    })();
    // Writer B updates DB=20 second, updates cache=20 immediately
    const writerB = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      dbQuota = 20;
      await redis.set(k2, '20', 'EX', 300);
    })();
    await Promise.all([writerA, writerB]);
    console.log(&#96;DB quota=&#36;{dbQuota}, Redis cache=&#36;{await redis.get(k2)} (older writer A overwrote newer B!)&#96;);

    console.log('&#92;n=== Bug 3: The rare race that survives write-then-delete (T0-&gt;T3) ===');
    let dbStatus = 'OPEN';
    const k3 = 'labflow:status:room42';
    // T0: Cache is empty (just expired); slow reader R misses and reads T1='OPEN', then pauses (GC/CPU)
    const slowReader = (async () =&gt; {
      const hit = await redis.get(k3); // nil
      if (hit === null) {
        const snapshot = dbStatus; // T1: 'OPEN'
        await new Promise((r) =&gt; setTimeout(r, 40)); // GC pause
        await redis.set(k3, snapshot, 'EX', 300); // T3: writes back stale 'OPEN'!
      }
    })();
    // T2: Writer updates DB='MAINTENANCE' and UNLINKs k3 (key doesn't exist yet -&gt; no-op!)
    const goodWriter = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      dbStatus = 'MAINTENANCE';
      await redis.unlink(k3);
    })();
    await Promise.all([slowReader, goodWriter]);
    console.log(&#96;DB status=&#36;{dbStatus}, Redis cache=&#36;{await redis.get(k3)} (slow reader wrote back stale value at T3!)&#96;);

    console.log('&#92;n=== Bug 4: Read-Your-Own-Writes broken by read-replica lag ===');
    let primaryBio = 'Old bio';
    let replicaBio = 'Old bio'; // lags 60ms behind primary
    const k4 = 'labflow:profile:1042';
    // Student edits bio -&gt; write primary + UNLINK cache (both done properly!)
    primaryBio = 'SWP391 Backend Lead';
    setTimeout(() =&gt; { replicaBio = primaryBio; }, 60);
    await redis.unlink(k4);

    // Student immediately reloads profile page -&gt; cache miss -&gt; queries lagging replica -&gt; caches 'Old bio' for 300s!
    let cachedBio = await redis.get(k4);
    if (cachedBio === null) {
      cachedBio = replicaBio; // replica still has 'Old bio'!
      await redis.set(k4, cachedBio, 'EX', 300);
    }
    await new Promise((r) =&gt; setTimeout(r, 80)); // replica caught up, but cache is already poisoned!
    console.log(&#96;Primary="&#36;{primaryBio}", Replica="&#36;{replicaBio}", Redis cache="&#36;{await redis.get(k4)}" (poisoned for 300s!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-consistency-fixed.mjs &lt;&lt;'EOF'
// Task 4 Starter: 04-consistency-fixed.mjs
// Complete TODO 1-4 to fix LabFlow's Cache-DB consistency issues (Lesson 6.4):
//   TODO 1: Use best write order (update DB FIRST, then UNLINK cache) for concurrent writers
//   TODO 2: Narrow the surviving T0-&gt;T3 slow-reader race with delayed double UNLINK
//   TODO 3: Fix Read-Your-Own-Writes under replica lag using primary pinning (&#96;pin:user:&lt;id&gt;&#96;)
//           and NEVER populating Redis cache from a read replica
//   TODO 4: Implement chooseConsistencyStrategy() matching Lesson 6.4's pragmatic advice
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function writeAndDelayedDoubleDelete(redis, key, updateDbFn, delayMs = 70) {
  // TODO 2:
  //   1. Call await updateDbFn() FIRST.
  //   2. Immediately await redis.unlink(key).catch(() =&gt; {}) (TTL is the safety net).
  //   3. Schedule a second redis.unlink(key) after delayMs and return { secondDelete }
  //      (wrap the Promise in an object so &#96;await writeAndDelayedDoubleDelete(...)&#96; does not wait for the timer!).
  void redis;
  void key;
  void updateDbFn;
  void delayMs;
  throw new Error('TODO 2: implement writeAndDelayedDoubleDelete()');
}

async function updateBioAndPin(redis, userId, newBio, writePrimaryFn) {
  // TODO 3a: Write to primary first, UNLINK &#96;labflow:profile:&#36;{userId}&#96;,
  //          and SET &#96;pin:user:&#36;{userId}&#96; '1' EX 10 so this user reads primary briefly.
  void redis;
  void userId;
  void newBio;
  void writePrimaryFn;
  throw new Error('TODO 3a: implement updateBioAndPin()');
}

async function readBioSafe(redis, userId, readPrimaryFn, readReplicaFn) {
  // TODO 3b:
  //   1. Check &#96;(await redis.exists('pin:user:' + userId)) === 1&#96;.
  //   2. If pinned -&gt; return &#96;{ bio: await readPrimaryFn(), source: 'primary-pinned' }&#96;.
  //   3. If not pinned -&gt; check Redis cache; on hit return &#96;{ bio: hit, source: 'cache' }&#96;.
  //   4. On miss from replica -&gt; return &#96;{ bio: await readReplicaFn(), source: 'replica-no-cache' }&#96; (NEVER cache!).
  void redis;
  void userId;
  void readPrimaryFn;
  void readReplicaFn;
  throw new Error('TODO 3b: implement readBioSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.strongConsistencyRequired=false] - seat lock / bank balance -&gt; 'dont-cache'
 * @param {boolean} [opts.manyUncontrolledWriters=false] - admin SQL / ETL / 3rd-party -&gt; 'cdc-debezium'
 * @param {boolean} [opts.hasReadReplica=false] - read replica exists
 * @param {boolean} [opts.userSeesOwnWrite=false] - user reloads right after editing
 * @returns {'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'}
 */
function chooseConsistencyStrategy({
  strongConsistencyRequired = false,
  manyUncontrolledWriters = false,
  hasReadReplica = false,
  userSeesOwnWrite = false,
} = {}) {
  // TODO 4: Return 'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'
  void strongConsistencyRequired;
  void manyUncontrolledWriters;
  void hasReadReplica;
  void userSeesOwnWrite;
  throw new Error('TODO 4: implement chooseConsistencyStrategy()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    console.log('=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===');
    let dbQuota = 10;
    const k1 = 'labflow:quota:room42';
    await redis.set(k1, '10', 'EX', 300);
    // TODO 1: Replace redis.set() in both writers with redis.unlink(k1) AFTER updating dbQuota
    await Promise.all([
      (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 35)); await redis.set(k1, '12', 'EX', 300); })(),
      (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.set(k1, '20', 'EX', 300); })(),
    ]);
    await redis.set(k1, (await redis.get(k1)) ?? String(dbQuota), 'EX', 300);
    console.log(&#96;DB quota=&#36;{dbQuota}, cache after next read=&#36;{await redis.get(k1)} (consistent!)&#96;);

    console.log('&#92;n=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===');
    let dbStatus = 'OPEN';
    let secondDeletePromise;
    const k2 = 'labflow:status:room42';
    await Promise.all([
      (async () =&gt; {
        if ((await redis.get(k2)) === null) {
          const snapshot = dbStatus;
          await new Promise((r) =&gt; setTimeout(r, 35));
          await redis.set(k2, snapshot, 'EX', 300);
        }
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        const res = await writeAndDelayedDoubleDelete(redis, k2, async () =&gt; { dbStatus = 'MAINTENANCE'; }, 70);
        secondDeletePromise = res.secondDelete;
      })(),
    ]);
    console.log(&#96;Right after T3 (before 2nd UNLINK): cache=&#36;{await redis.get(k2)}&#96;);
    await secondDeletePromise;
    console.log(&#96;After delayed 2nd UNLINK:           cache=&#36;{await redis.get(k2)} (stale write-back evicted -&gt; next read gets "&#36;{dbStatus}")&#96;);

    console.log('&#92;n=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===');
    let primaryBio = 'Old bio';
    let replicaBio = 'Old bio';
    await updateBioAndPin(redis, 1042, 'SWP391 Backend Lead', async (bio) =&gt; {
      primaryBio = bio;
      setTimeout(() =&gt; { replicaBio = bio; }, 60);
    });
    const immediateRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;Immediate reload -&gt; bio="&#36;{immediateRead.bio}", source=&#36;{immediateRead.source}, cache=&#36;{await redis.get('labflow:profile:1042')} (NOT poisoned!)&#96;);
    await new Promise((r) =&gt; setTimeout(r, 80));
    await redis.unlink('pin:user:1042');
    const laterRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;After replica caught up -&gt; bio="&#36;{laterRead.bio}", source=&#36;{laterRead.source}&#96;);

    console.log('&#92;n=== Fix 4: Consistency strategy decision matrix ===');
    const cases = [
      { name: 'Room reservation seat lock / balance', opts: { strongConsistencyRequired: true }, expected: 'dont-cache' },
      { name: 'Lab room description (60s stale OK)', opts: {}, expected: 'write-then-unlink+ttl' },
      { name: 'Student profile edit with read replica', opts: { hasReadReplica: true, userSeesOwnWrite: true }, expected: 'primary-pin+write-then-unlink' },
      { name: 'Catalog updated by app + admin SQL + ETL', opts: { manyUncontrolledWriters: true }, expected: 'cdc-debezium' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseConsistencyStrategy(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Strategy selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 05-metrics-slowlog.mjs &lt;&lt;'EOF'
// Task 5 Starter: 05-metrics-slowlog.mjs
// Complete TODO 1-4 to measure whether LabFlow's caches actually help (Lesson 6.5):
//   TODO 1: Parse INFO stats twice (delta hit rate) + parse INFO keyspace to spot keys without TTL
//   TODO 2: Implement per-cache wrapper cached() &amp; summary() to unmask a 20% room cache behind 99% sessions
//   TODO 3: Compute Work Avoided = hits * (avgMissMs - avgHitMs) to compare Cache A vs Cache B
//   TODO 4: Configure slowlog-log-slower-than (100 us) &amp; latency-monitor-threshold (1 ms), run HGETALL,
//           and diagnose the culprit using SLOWLOG LEN/GET, INFO commandstats, and LATENCY LATEST
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

function parseInfoFields(infoText, fieldNames) {
  // TODO 1a: Parse "key:value" lines from INFO output and return an object with numeric values
  void infoText;
  void fieldNames;
  throw new Error('TODO 1a: implement parseInfoFields()');
}

function parseKeyspaceDb0(keyspaceText) {
  // TODO 1b: Match /db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/ and return { keys, expires, avgTtl, noTtl }
  void keyspaceText;
  throw new Error('TODO 1b: implement parseKeyspaceDb0()');
}

function createCacheMetrics() {
  const stats = new Map();
  function ensure(name) {
    if (!stats.has(name)) stats.set(name, { hits: 0, misses: 0, hitMsTotal: 0, missMsTotal: 0 });
    return stats.get(name);
  }
  return {
    recordHit(name, ms) {
      const s = ensure(name);
      s.hits++;
      s.hitMsTotal += ms;
    },
    recordMiss(name, ms) {
      const s = ensure(name);
      s.misses++;
      s.missMsTotal += ms;
    },
    summary(name) {
      // TODO 2 &amp; 3: Return { hits, misses, hitRatePct, avgHitMs, avgMissMs, workAvoidedMs }
      //             where workAvoidedMs = Math.max(0, hits * (avgMissMs - avgHitMs))
      void name;
      throw new Error('TODO 2-3: implement summary()');
    },
  };
}

async function cached(redis, metrics, name, key, loader, ttlSec = 120) {
  // TODO 2: Measure elapsed time with performance.now(), GET key (wrapped in try/catch),
  //         record hit or miss in metrics, and populate cache with upward jitter on miss.
  void redis;
  void metrics;
  void name;
  void key;
  void loader;
  void ttlSec;
  throw new Error('TODO 2: implement cached()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!
    await redis.call('CLIENT', 'SETNAME', 'labflow-api-worker');

    // Seed 2 keys WITHOUT TTL (simulating a leak) + 50 session keys WITH TTL
    await redis.set('labflow:leaked:temp1', 'orphan');
    await redis.set('labflow:leaked:temp2', 'orphan');
    for (let i = 1; i &lt;= 50; i++) {
      await redis.set(&#96;labflow:sess:&#36;{i}&#96;, JSON.stringify({ uid: i }), 'EX', 3600);
    }

    console.log('=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===');
    const s1 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const metrics = createCacheMetrics();
    for (let i = 0; i &lt; 400; i++) {
      const id = (i % 50) + 1;
      await cached(redis, metrics, 'session', &#96;labflow:sess:&#36;{id}&#96;, async () =&gt; ({ uid: id }), 3600);
    }
    await cached(redis, metrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    const roomMetrics = createCacheMetrics();
    for (let i = 1; i &lt;= 20; i++) {
      await cached(redis, roomMetrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    }
    for (let i = 100; i &lt; 180; i++) {
      await cached(redis, roomMetrics, 'room-detail', &#96;labflow:room:&#36;{i}&#96;, async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 2));
        return { id: i };
      }, 120);
    }

    const s2 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const dHits = s2.keyspace_hits - s1.keyspace_hits;
    const dMisses = s2.keyspace_misses - s1.keyspace_misses;
    const ks = parseKeyspaceDb0(await redis.info('keyspace'));
    console.log(&#96;Global INFO delta: hits=&#36;{dHits}, misses=&#36;{dMisses}, globalHitRate=&#36;{((dHits / (dHits + dMisses)) * 100).toFixed(1)}%, evicted_keys=&#36;{s2.evicted_keys}&#96;);
    console.log(&#96;Per-cache -&gt; session:     &#36;{JSON.stringify(metrics.summary('session'))}&#96;);
    console.log(&#96;Per-cache -&gt; room-detail: &#36;{JSON.stringify(roomMetrics.summary('room-detail'))}&#96;);
    console.log(&#96;INFO keyspace db0: keys=&#36;{ks.keys}, expires=&#36;{ks.expires}, keysWithoutTTL=&#36;{ks.noTtl} (spot the 2 leaked keys!)&#96;);

    console.log('&#92;n=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===');
    const waMetrics = createCacheMetrics();
    for (let i = 0; i &lt; 99; i++) waMetrics.recordHit('fast-lookup-A', 0.3);
    waMetrics.recordMiss('fast-lookup-A', 0.5);
    for (let i = 0; i &lt; 60; i++) waMetrics.recordHit('heavy-report-B', 0.4);
    for (let i = 0; i &lt; 40; i++) waMetrics.recordMiss('heavy-report-B', 120.0);
    const sumA = waMetrics.summary('fast-lookup-A');
    const sumB = waMetrics.summary('heavy-report-B');
    console.log(&#96;Cache A (99% on 0.5ms):   hitRate=&#36;{sumA.hitRatePct}%, workAvoided=&#36;{sumA.workAvoidedMs} ms&#96;);
    console.log(&#96;Cache B (60% on 120ms):   hitRate=&#36;{sumB.hitRatePct}%, workAvoided=&#36;{sumB.workAvoidedMs} ms&#96;);
    console.log(&#96;Winner by Work Avoided:   &#36;{sumB.workAvoidedMs &gt; sumA.workAvoidedMs ? 'Cache B' : 'Cache A'} (&#36;{(sumB.workAvoidedMs / sumA.workAvoidedMs).toFixed(0)}x more DB time saved!)&#96;);

    console.log('&#92;n=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===');
    const bigHash = 'labflow:legacy:big_audit';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 120_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) args.push(&#96;k&#36;{j}&#96;, &#96;v&#36;{j}&#96;);
      pipe.hset(bigHash, ...args);
    }
    await pipe.exec();
    // Reset and enable SLOWLOG (100 us) &amp; LATENCY (1 ms) right after seeding so only HGETALL is recorded
    await redis.call('SLOWLOG', 'RESET');
    await redis.call('LATENCY', 'RESET');
    await redis.call('CONFIG', 'SET', 'slowlog-log-slower-than', '100'); // 100 us = 0.1 ms
    await redis.call('CONFIG', 'SET', 'latency-monitor-threshold', '1'); // 1 ms
    await redis.hgetall(bigHash);

    // TODO 4: Read SLOWLOG LEN, SLOWLOG GET 3, INFO commandstats (cmdstat_get &amp; cmdstat_hgetall),
    //         and LATENCY LATEST, then print the offending command and client name.
    throw new Error('TODO 4: print SLOWLOG, INFO commandstats, and LATENCY LATEST');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Task 6 Incident PR Audit: 06-incident-pr-audit.mjs
// A teammate opened a 2 AM staging PR combining 4 silent Chapter 6 caching bugs.
// Run this script first to see 0/4 passed, then fix all 4 functions until it reports 4/4 passed!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
// Provided from Task 3 — use this atomic Lua script in releaseLock() to fix Bug 3:
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

// BUG 1 (Lesson 6.1 &amp; 6.3): No try/catch degrade on Redis outage AND no null-sentinel caching
async function getEquipment(redis, id, dbLoad) {
  const key = &#96;labflow:eq:&#36;{id}&#96;;
  const raw = await redis.get(key);
  if (raw !== null) return JSON.parse(raw);
  const row = await dbLoad(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

// BUG 2 (Lesson 6.2): Runs FLUSHDB to clear cache (wiping active sessions!) AND sets tag TTL &lt; page TTL
async function flushCatalogCache(redis) {
  await redis.flushdb();
}

async function cacheTaggedPage(redis, pageKey, tagKey, payload) {
  await redis.set(pageKey, JSON.stringify(payload), 'EX', 600);
  await redis.sadd(tagKey, pageKey);
  await redis.expire(tagKey, 120); // BUG: shorter than page TTL (600s)!
}

// BUG 3 (Lesson 6.3): Releases single-flight lock using plain DEL (deletes another worker's lock!)
async function releaseLock(redis, lockKey, _myToken) {
  return redis.del(lockKey);
}

// BUG 4 (Lesson 6.4): Delete-then-update order AND no primary pin after write
async function updateStudentBio(redis, userId, newBio, writePrimary) {
  await redis.unlink(&#96;labflow:bio:&#36;{userId}&#96;); // BUG: deleted BEFORE DB update!
  await writePrimary(newBio);
  // BUG: forgot to set pin:user:&lt;id&gt; so immediate reload hits lagging replica
}

async function runAudit() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb(); // WARNING: wipes entire connected DB — run only on isolated lab6-redis (port 6390)!

    // Check 1: Graceful degrade + null-sentinel caching
    let c1DegradeOk = false;
    const dead = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    dead.on('error', () =&gt; {});
    try {
      const r = await getEquipment(dead, 7, async () =&gt; ({ id: 7, name: 'Oscilloscope' }));
      c1DegradeOk = r?.name === 'Oscilloscope';
    } catch {
      c1DegradeOk = false;
    } finally {
      dead.disconnect();
    }
    let missCalls = 0;
    for (let i = 0; i &lt; 4; i++) {
      await getEquipment(redis, 99999, async () =&gt; { missCalls++; return null; });
    }
    const c1Ok = c1DegradeOk &amp;&amp; missCalls === 1;
    if (c1Ok) passed++;
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=&#36;{c1DegradeOk}, missingIdDbCalls=&#36;{missCalls} (need 1)&#96;);

    // Check 2: Generation bump preserves sessions + tag TTL &gt; page TTL
    await redis.set('labflow:session:keepme', 'alive', 'EX', 3600);
    await redis.set('labflow:cache:gen', '1');
    await flushCatalogCache(redis);
    const sessionAlive = (await redis.exists('labflow:session:keepme')) === 1;
    const genAfter = Number(await redis.get('labflow:cache:gen'));
    await cacheTaggedPage(redis, 'labflow:page:eq', 'labflow:tag:eq:7', { ok: true });
    const pageTtl = await redis.ttl('labflow:page:eq');
    const tagTtl = await redis.ttl('labflow:tag:eq:7');
    const c2Ok = sessionAlive &amp;&amp; genAfter === 2 &amp;&amp; tagTtl &gt; pageTtl;
    if (c2Ok) passed++;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=&#36;{sessionAlive}, gen=&#36;{genAfter}, tagTtl=&#36;{tagTtl}s &gt; pageTtl=&#36;{pageTtl}s&#96;);

    // Check 3: Conditional Lua lock release does not delete another worker's lock
    const lk = 'lock:labflow:audit';
    await redis.set(lk, 'worker-2-token', 'EX', 30, 'NX');
    const staleRelease = await releaseLock(redis, lk, 'worker-1-stale-token');
    const stillW2 = (await redis.get(lk)) === 'worker-2-token';
    const ownerRelease = await releaseLock(redis, lk, 'worker-2-token');
    const c3Ok = staleRelease === 0 &amp;&amp; stillW2 &amp;&amp; ownerRelease === 1;
    if (c3Ok) passed++;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (6.3 Token lock release): staleRelease=&#36;{staleRelease}, w2Intact=&#36;{stillW2}, ownerRelease=&#36;{ownerRelease}&#96;);

    // Check 4: Write-then-UNLINK order + primary pinning
    const kBio = 'labflow:bio:1042';
    let dbBio = 'Old bio';
    await redis.set(kBio, dbBio, 'EX', 300);
    const writer = updateStudentBio(redis, 1042, 'New bio', async (b) =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 35));
      dbBio = b;
    });
    const concurrentReader = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      const hit = await redis.get(kBio);
      if (hit === null) await redis.set(kBio, dbBio, 'EX', 300);
    })();
    await Promise.all([writer, concurrentReader]);
    const cacheAfter = await redis.get(kBio);
    const pinned = (await redis.exists('pin:user:1042')) === 1;
    const c4Ok = cacheAfter === null &amp;&amp; pinned;
    if (c4Ok) passed++;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=&#36;{cacheAfter}, pinned=&#36;{pinned}&#96;);

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
  }
}

runAudit().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Gia cố cache-aside</span><span class="lz-d">Thêm <code>try/catch</code> suy giảm, đệm <code>"__NULL__"</code>, rắc nhiễu hướng lên, đệm tầng DTO và hàm chọn khuôn.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">5 cách đẩy khoá cũ</span><span class="lz-d">Dùng <code>UNLINK</code>, khoá phiên bản, nhãn, đổi thế hệ (bỏ <code>FLUSHDB</code>) và kiểm RESP3 tracking.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Chặn giẫm đạp</span><span class="lz-d">Gom 60 lượt trượt còn 1 bằng Single-flight Lua, sau đó thêm XFetch và Stale-While-Revalidate.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Sửa lỗi nhất quán</span><span class="lz-d">Chứng minh ghi-rồi-<code>UNLINK</code>, bắt bên đọc chậm T3 bằng xoá đôi, và ghim bản chính sau khi ghi.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Đo &amp; chẩn đoán</span><span class="lz-d">Lật tẩy tỉ lệ toàn máy, tính <code>Work Avoided</code>, soi khoá thiếu TTL và đọc <code>SLOWLOG</code>/<code>LATENCY</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán PR 2h sáng</span><span class="lz-d">Soi PR staging không chú thích, sửa 4 lỗi âm thầm Chương 6 để chuyển <code>0/4</code> sang <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Gia cố cache-aside 5 dòng, đệm đúng tầng và chọn đúng khuôn</h4>
<p><strong>Vì sao làm bước này:</strong> Gần như mọi bộ đệm ngoài đời đều khởi đầu bằng đoạn <code>cache-aside</code> 5 dòng, và gần như mọi sự cố đều nổ ra vì 5 dòng đó thiếu bốn chi tiết bắt buộc: bắt lỗi khi Redis chết, đệm kết quả rỗng, rắc nhiễu TTL và chống giẫm đạp (<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Bài 6.1</a>; xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a>). Bạn cũng tự đo xem đệm nhầm tầng (đệm dòng CSDL 4 ms mà vẫn chạy lại bước lắp DTO 35 ms) phí công thế nào.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>01-cache-aside-buggy.mjs</code> để tận mắt thấy cả bốn lỗi: mất Redis bắn HTTP 500, 15 yêu cầu cho 5 ID không tồn tại đánh xuống CSDL đủ 15 lần, 5 khoá làm ấm có chung đúng một hạn TTL (<code>distinct=1</code>), và dù trúng bộ đệm dòng CSDL vẫn tốn ~37 ms lắp DTO.</li>
  <li>Lưu <code>01-cache-aside-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code>: bọc <code>GET</code>/<code>SET</code> trong <code>try/catch</code>, lưu dấu hiệu <code>"__NULL__"</code> với <code>EX 30</code> cho ID thiếu, rắc nhiễu TTL hướng lên thêm 0–20%, đệm thẳng đối tượng DTO đã lắp xong, và cài <code>chooseCachePattern({ lossAcceptable, staleUnacceptable, manyCallSitesNeedUniformPolicy } = {})</code> (cả ba thuộc tính là boolean tuỳ chọn, mặc định <code>false</code>).</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 1: 01-cache-aside-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function dbFindRoom(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4));
  return FAKE_DB.get(id) ?? null;
}

async function assembleRoomDto(row) {
  // Mô phỏng kiểm quyền + ghép lịch + dựng chuỗi DTO (~35 ms)
  await new Promise((r) =&gt; setTimeout(r, 35));
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

// Cache-aside 5 dòng ngây thơ (thiếu try/catch, đệm rỗng và rắc nhiễu)
async function getRoomNaive(redis, id) {
  const key = &#96;labflow:room:&#36;{id}&#96;;
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const row = await dbFindRoom(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Bug 1: Redis outage turns into HTTP 500 (no try/catch degrade) ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      await getRoomNaive(deadRedis, 101);
      console.log('Returned room successfully');
    } catch (err) {
      console.log(&#96;HTTP 500! Unhandled Redis error: &#36;{err.message}&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Bug 2: Bot scraping non-existent IDs (cache penetration) ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomNaive(redis, id);
      }
    }
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (expected &lt;= 5 if nulls were cached!)&#96;);

    console.log('&#92;n=== Bug 3: Uniform TTL without jitter ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 5; i++) {
      pipe.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', 300);
    }
    await pipe.exec();
    const ttls = await Promise.all([1, 2, 3, 4, 5].map((i) =&gt; redis.ttl(&#96;labflow:warm:&#36;{i}&#96;)));
    console.log(&#96;TTLs of 5 warmed keys: [&#36;{ttls.join(', ')}] (distinct=&#36;{new Set(ttls).size} -&gt; all expire together!)&#96;);

    console.log('&#92;n=== Bug 4: Caching the cheap DB row instead of the assembled DTO ===');
    await getRoomNaive(redis, 101);
    const t0 = performance.now();
    const cachedRow = await getRoomNaive(redis, 101);
    const dto = await assembleRoomDto(cachedRow);
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;Row cache HIT, still paid &#36;{elapsedMs} ms to assemble DTO ("&#36;{dto.summary}")!&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Output sự cố quan sát được</strong> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — con số ms trên máy bạn sẽ khác):</p>
<div class="out">=== Bug 1: Redis outage turns into HTTP 500 (no try/catch degrade) ===
HTTP 500! Unhandled Redis error: Stream isn't writeable and enableOfflineQueue options is false

=== Bug 2: Bot scraping non-existent IDs (cache penetration) ===
15 requests for 5 missing IDs -&gt; dbReads=15 (expected &lt;= 5 if nulls were cached!)

=== Bug 3: Uniform TTL without jitter ===
TTLs of 5 warmed keys: [300, 300, 300, 300, 300] (distinct=1 -&gt; all expire together!)

=== Bug 4: Caching the cheap DB row instead of the assembled DTO ===
Row cache HIT, still paid 37.2 ms to assemble DTO ("A101 - IoT Robotics Lab (30 seats)")!</div>

<pre><code class="language-javascript">// Khung Nhiệm vụ 1: 01-cache-aside-fixed.mjs
// Hoàn thiện TODO 1-4 để xây lớp bọc cache-aside chuẩn production cho LabFlow:
//   TODO 1: Bọc Redis GET/SET trong try/catch để Redis tắt thì suy giảm thành trượt về CSDL
//   TODO 2: Đệm ID thiếu bằng dấu hiệu ("__NULL__") với TTL ngắn (30 giây)
//   TODO 3: Thêm rắc nhiễu TTL hướng lên (+0..20% TTL gốc) trong ttlWithJitter()
//   TODO 4: Đệm thẳng DTO đã lắp xong (tầng cao nhất không phụ thuộc người dùng) + cài chooseCachePattern()
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const NULL_SENTINEL = '__NULL__';

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function loadRoomDto(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4)); // Tra dòng CSDL
  const row = FAKE_DB.get(id);
  if (!row) return null;
  await new Promise((r) =&gt; setTimeout(r, 35)); // Lắp DTO
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

function ttlWithJitter(baseSec) {
  // TODO 3: Trả về baseSec + số nguyên ngẫu nhiên trong [0, Math.ceil(baseSec * 0.2)]
  //         (luôn rắc nhiễu HƯỚNG LÊN từ mức TTL tối thiểu, không bao giờ trừ xuống!)
  return baseSec;
}

async function getRoomDtoSafe(redis, id, baseTtl = 300) {
  const key = &#96;labflow:room:dto:&#36;{id}&#96;;

  // TODO 1: Đọc Redis trong try/catch. Khi Redis lỗi, coi như trượt (raw = null) và chạy tiếp!
  // TODO 2: Nếu raw === NULL_SENTINEL, trả null ngay không chạm CSDL.
  //         Nếu raw !== null, trả JSON.parse(raw).
  //         Khi trượt, gọi loadRoomDto(id).
  //         Nếu kết quả null, lưu NULL_SENTINEL với EX 30 (bên trong try/catch).
  //         Ngược lại lưu JSON.stringify(result) với EX ttlWithJitter(baseTtl) (bên trong try/catch).
  void redis;
  void baseTtl;
  void key;
  throw new Error('TODO 1-3: implement getRoomDtoSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.lossAcceptable=false] - true với bộ đếm lượt xem/ping chấp nhận mất -&gt; 'write-behind'
 * @param {boolean} [opts.staleUnacceptable=false] - true với phí cọc/quyền/hạn mức -&gt; 'write-through'
 * @param {boolean} [opts.manyCallSitesNeedUniformPolicy=false] - true với danh mục dùng chung nhiều dịch vụ -&gt; 'read-through'
 * @returns {'cache-aside' | 'read-through' | 'write-through' | 'write-behind'}
 */
function chooseCachePattern({
  lossAcceptable = false,
  staleUnacceptable = false,
  manyCallSitesNeedUniformPolicy = false,
} = {}) {
  // TODO 4: Trả về 'write-behind' | 'write-through' | 'read-through' | 'cache-aside'
  void lossAcceptable;
  void staleUnacceptable;
  void manyCallSitesNeedUniformPolicy;
  throw new Error('TODO 4: implement chooseCachePattern()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Fix 1: Graceful degradation when Redis is down ===');
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: PORT + 25,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
    });
    deadRedis.on('error', () =&gt; {});
    try {
      const degraded = await getRoomDtoSafe(deadRedis, 101);
      console.log(&#96;Redis down -&gt; degraded cleanly to DB: "&#36;{degraded.summary}"&#96;);
    } finally {
      deadRedis.disconnect();
    }

    console.log('&#92;n=== Fix 2: Null-sentinel caching blocks penetration ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) {
        await getRoomDtoSafe(redis, id);
      }
    }
    const sentinelVal = await redis.get('labflow:room:dto:999001');
    const sentinelTtl = await redis.ttl('labflow:room:dto:999001');
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (sentinel="&#36;{sentinelVal}", ttl=&#36;{sentinelTtl}s)&#96;);

    console.log('&#92;n=== Fix 3: Upward TTL jitter + Cache warming ===');
    const ttls = [];
    for (let i = 1; i &lt;= 10; i++) {
      await redis.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', ttlWithJitter(300));
      ttls.push(await redis.ttl(&#96;labflow:warm:&#36;{i}&#96;));
    }
    console.log(&#96;10 warmed keys TTLs: min=&#36;{Math.min(...ttls)}s, max=&#36;{Math.max(...ttls)}s, distinct=&#36;{new Set(ttls).size} (all in [300..360])&#96;);

    console.log('&#92;n=== Fix 4: DTO-layer caching + Pattern decision matrix ===');
    dbReads = 0;
    const tMiss0 = performance.now();
    const first = await getRoomDtoSafe(redis, 101);
    const missMs = (performance.now() - tMiss0).toFixed(1);

    const tHit0 = performance.now();
    const second = await getRoomDtoSafe(redis, 101);
    const hitMs = (performance.now() - tHit0).toFixed(2);
    console.log(&#96;DTO MISS: &#36;{missMs} ms | DTO HIT: &#36;{hitMs} ms | dbReads=&#36;{dbReads} | same=&#36;{first.summary === second.summary}&#96;);

    const cases = [
      { name: 'Lab room detail page', opts: {}, expected: 'cache-aside' },
      { name: 'Shared catalog across 12 services', opts: { manyCallSitesNeedUniformPolicy: true }, expected: 'read-through' },
      { name: 'Equipment deposit fee &amp; access role', opts: { staleUnacceptable: true }, expected: 'write-through' },
      { name: 'Room view counter &amp; last-seen ping', opts: { lossAcceptable: true }, expected: 'write-behind' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseCachePattern(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Pattern selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành Nhiệm vụ 1</strong> (giá trị min/max/distinct ngẫu nhiên và ms sẽ khác trên máy bạn):</p>
<div class="out">=== Fix 1: Graceful degradation when Redis is down ===
Redis down -&gt; degraded cleanly to DB: "A101 - IoT Robotics Lab (30 seats)"

=== Fix 2: Null-sentinel caching blocks penetration ===
15 requests for 5 missing IDs -&gt; dbReads=5 (sentinel="__NULL__", ttl=30s)

=== Fix 3: Upward TTL jitter + Cache warming ===
10 warmed keys TTLs: min=303s, max=356s, distinct=8 (all in [300..360])

=== Fix 4: DTO-layer caching + Pattern decision matrix ===
DTO MISS: 41.5 ms | DTO HIT: 0.18 ms | dbReads=1 | same=true
  [OK] Lab room detail page -&gt; cache-aside
  [OK] Shared catalog across 12 services -&gt; read-through
  [OK] Equipment deposit fee &amp; access role -&gt; write-through
  [OK] Room view counter &amp; last-seen ping -&gt; write-behind
Pattern selector matched: 4/4</div>
<p><strong>Đạt khi:</strong> Redis tắt vẫn trả DTO mượt không ném ngoại lệ; 15 yêu cầu cho 5 ID thiếu chỉ tạo đúng <code>dbReads=5</code> kèm <code>sentinel="__NULL__"</code>; cả 10 TTL làm ấm nằm trong <code>[300..360]</code> với <code>distinct &gt; 1</code>; mục DTO in <code>dbReads=1</code>, <code>same=true</code>, và DTO HIT nhỏ hơn 5 ms (hoặc nhanh hơn DTO MISS ít nhất 10 lần); và hàm chọn khuôn khớp <code>4/4</code>.</p>

<h4>Nhiệm vụ 2 — Làm chủ năm chiến lược đẩy khoá cũ, bộ đệm danh sách suy ra và RESP3 client tracking</h4>
<p><strong>Vì sao làm bước này:</strong> Xoá một khoá thực thể thì dễ; vô hiệu hoá bộ đệm danh sách suy ra, trang tìm kiếm và cả không gian tên mà không làm đứng Redis hay đăng xuất toàn bộ sinh viên mới là chỗ hay gây sự cố thật (<a href="/courses/redis/learn?lessonSlug=rd-6-2-day-khoa-cu">Bài 6.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Bài 2.3</a>). Bạn thực hành đủ cả năm chiến lược xếp hạng cộng món thêm RESP3 <code>CLIENT TRACKING</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>02-invalidation-buggy.mjs</code> để thấy danh sách phòng và trang tìm kiếm vẫn ôi sau khi chỉ xoá <code>labflow:room:42</code>, tập nhãn hết hạn trước cả trang nó quản lý, và lệnh <code>FLUSHDB</code> quét sạch phiên đăng nhập lẫn bộ đếm giới hạn tần suất.</li>
  <li>Hoàn thiện <code>TODO 1–4</code> trong <code>02-invalidation-fixed.mjs</code>: dùng <code>UNLINK</code> không chặn kèm lưới đỡ TTL; dùng khoá có phiên bản (<code>INCR labflow:building:A:v</code>) vô hiệu hoá nhóm trong <code>O(1)</code>; dùng nhãn có TTL nhãn (<code>900s</code>) &gt; TTL trang (<code>600s</code>) và xoá sạch mọi trang kèm nhãn trong MỘT lệnh <code>UNLINK</code> nhiều tham số; thay <code>FLUSHDB</code> bằng đổi thế hệ <code>INCR labflow:cache:gen</code> + <code>SCAN MATCH</code>; và kiểm tra <code>CLIENT TRACKING ON</code> + <code>CLIENT TRACKINGINFO</code> qua RESP3.</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 2: 02-invalidation-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Bug 1: Deleting only the entity leaves derived list caches STALE ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 600);
    await redis.set('labflow:building:A:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    await redis.set('labflow:search:iot:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);

    await redis.del('labflow:room:42');
    console.log(&#96;Entity after DEL:        &#36;{await redis.get('labflow:room:42')}&#96;);
    console.log(&#96;Building list (STALE!):  &#36;{await redis.get('labflow:building:A:page:1')}&#96;);
    console.log(&#96;Search result (STALE!):  &#36;{await redis.get('labflow:search:iot:page:1')}&#96;);

    console.log('&#92;n=== Bug 2: Tag set TTL shorter than page TTL ===');
    await redis.set('labflow:page:home', JSON.stringify({ featuredSeats: 30 }), 'EX', 600);
    await redis.sadd('labflow:tag:room:42', 'labflow:page:home');
    await redis.pexpire('labflow:tag:room:42', 80); // ngắn hơn TTL của trang!
    await new Promise((r) =&gt; setTimeout(r, 120));
    console.log(&#96;Tag members after 120ms: [&#36;{(await redis.smembers('labflow:tag:room:42')).join(', ')}] (tag already expired!)&#96;);
    console.log(&#96;Page still cached &amp; un-invalidatable: &#36;{await redis.get('labflow:page:home')}&#96;);

    console.log('&#92;n=== Bug 3: FLUSHDB wipes sessions &amp; rate-limit counters along with cache ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:room:42', JSON.stringify({ v: 1 }), 'EX', 300);
    console.log(&#96;Before FLUSHDB -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    await redis.flushdb();
    console.log(&#96;After FLUSHDB  -&gt; session=&#36;{await redis.exists('labflow:session:stu1042')}, rateLimit=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')} (ALL STUDENTS LOGGED OUT!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Output sự cố quan sát được:</strong></p>
<div class="out">=== Bug 1: Deleting only the entity leaves derived list caches STALE ===
Entity after DEL:        null
Building list (STALE!):  [{"id":42,"seats":30}]
Search result (STALE!):  [{"id":42,"seats":30}]

=== Bug 2: Tag set TTL shorter than page TTL ===
Tag members after 120ms: [] (tag already expired!)
Page still cached &amp; un-invalidatable: {"featuredSeats":30}

=== Bug 3: FLUSHDB wipes sessions &amp; rate-limit counters along with cache ===
Before FLUSHDB -&gt; session=1, rateLimit=1
After FLUSHDB  -&gt; session=0, rateLimit=0 (ALL STUDENTS LOGGED OUT!)</div>

<pre><code class="language-javascript">// Khung Nhiệm vụ 2: 02-invalidation-fixed.mjs
// Hoàn thiện TODO 1-4 thực hành đủ 5 chiến lược đẩy khoá cũ Bài 6.2 + RESP3 CLIENT TRACKING:
//   TODO 1: Chiến lược 2 (xoá khi ghi bằng UNLINK không chặn, thay DEL) + lưới đỡ TTL
//   TODO 2: Chiến lược 3 (khoá có phiên bản qua INCR building:A:v) vô hiệu hoá nhóm trong O(1)
//   TODO 3: Chiến lược 4 (nhãn phụ thuộc: TTL nhãn &gt; TTL trang, một lệnh UNLINK nhiều khoá)
//   TODO 4: Chiến lược 5 (đổi thế hệ INCR labflow:cache:gen) thay FLUSHDB + quét dọn bằng SCAN
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function invalidateByTag(redis, tagKey) {
  // TODO 3: Đọc phần tử nhãn bằng SMEMBERS; nếu không rỗng, UNLINK mọi trang VÀ tagKey trong MỘT lệnh!
  // Trả về số khoá đã gỡ (0 nếu rỗng).
  void redis;
  void tagKey;
  throw new Error('TODO 3: implement invalidateByTag()');
}

async function scanGenerationKeys(redis, gen) {
  // TODO 4a: Quét theo con trỏ SCAN MATCH &#96;labflow:cache:g&#36;{gen}:*&#96; COUNT 200 (không dùng KEYS *)
  // Trả về mảng tên khoá đã sắp xếp tăng dần.
  void redis;
  void gen;
  throw new Error('TODO 4a: implement scanGenerationKeys()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 300);
    const ttlBefore = await redis.ttl('labflow:room:42');
    // TODO 1: Thay 0 bằng lệnh UNLINK không chặn (không dùng DEL) cho 'labflow:room:42'
    const unlinked = 0;
    console.log(&#96;room:42 ttlBefore=&#36;{ttlBefore}s -&gt; UNLINK removed=&#36;{unlinked}, exists=&#36;{await redis.exists('labflow:room:42')}&#96;);

    console.log('&#92;n=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===');
    await redis.set('labflow:building:A:v', '7');
    await redis.set('labflow:building:A:v7:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    // TODO 2: Tăng 'labflow:building:A:v' bằng INCR để v7 thành khoá mồ côi tự hết hạn theo TTL
    const newVer = 7;
    const oldStillExists = await redis.exists('labflow:building:A:v7:page:1');
    const oldTtl = await redis.ttl('labflow:building:A:v7:page:1');
    const newKeyVal = await redis.get(&#96;labflow:building:A:v&#36;{newVer}:page:1&#96;);
    console.log(&#96;INCR building:A:v -&gt; v&#36;{newVer} | new key=&#36;{newKeyVal} (miss -&gt; reloads fresh) | orphan v7 exists=&#36;{oldStillExists} (self-expires in &#36;{oldTtl}s)&#96;);

    console.log('&#92;n=== Strategy 4: Surrogate-key tags for irregular derived pages ===');
    const pages = ['labflow:page:home', 'labflow:building:A:page:1', 'labflow:search:iot:page:1'];
    const tagKey = 'labflow:tag:room:42';
    const pipe = redis.pipeline();
    for (const p of pages) pipe.set(p, JSON.stringify({ room42Seats: 30 }), 'EX', 600);
    pipe.sadd(tagKey, ...pages);
    pipe.expire(tagKey, 900); // TTL nhãn (900s) BẮT BUỘC dài hơn TTL trang (600s)
    await pipe.exec();
    const tagTtl = await redis.ttl(tagKey);
    const pageTtl = await redis.ttl(pages[0]);
    const removedCount = await invalidateByTag(redis, tagKey);
    const remaining = await redis.exists(...pages, tagKey);
    console.log(&#96;Tag TTL (&#36;{tagTtl}s) &gt; Page TTL (&#36;{pageTtl}s) -&gt; single UNLINK removed=&#36;{removedCount}, remaining=&#36;{remaining}&#96;);

    console.log('&#92;n=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:gen', '12');
    await redis.set('labflow:cache:g12:room:42', '{"seats":30}', 'EX', 300);
    await redis.set('labflow:cache:g12:room:43', '{"seats":24}', 'EX', 300);
    // TODO 4b: Thay 12 bằng INCR trên 'labflow:cache:gen' (tuyệt đối không dùng FLUSHDB!)
    const nextGen = 12;
    const oldKeys = await scanGenerationKeys(redis, 12);
    console.log(&#96;Bumped labflow:cache:gen -&gt; &#36;{nextGen} | session intact=&#36;{await redis.exists('labflow:session:stu1042')} | rateLimit intact=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    console.log(&#96;SCAN old gen 12 keys (&#36;{oldKeys.length}): [&#36;{oldKeys.join(', ')}]&#96;);

    console.log('&#92;n=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 18 }), 'EX', 300);
    const cliOut = execFileSync('redis-cli', ['-p', String(PORT), '-3'], {
      input: 'CLIENT TRACKING ON&#92;nGET labflow:room:42&#92;nCLIENT TRACKINGINFO&#92;n',
      encoding: 'utf8',
    }).trim();
    console.log(cliOut);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành Nhiệm vụ 2:</strong></p>
<div class="out">=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===
room:42 ttlBefore=300s -&gt; UNLINK removed=1, exists=0

=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===
INCR building:A:v -&gt; v8 | new key=null (miss -&gt; reloads fresh) | orphan v7 exists=1 (self-expires in 600s)

=== Strategy 4: Surrogate-key tags for irregular derived pages ===
Tag TTL (900s) &gt; Page TTL (600s) -&gt; single UNLINK removed=4, remaining=0

=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===
Bumped labflow:cache:gen -&gt; 13 | session intact=1 | rateLimit intact=1
SCAN old gen 12 keys (2): [labflow:cache:g12:room:42, labflow:cache:g12:room:43]

=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===
OK
{"id":42,"seats":18}
flags on
redirect 0
prefixes</div>
<p><strong>Đạt khi:</strong> <code>UNLINK</code> gỡ sạch <code>room:42</code>; <code>INCR building:A:v</code> nhảy sang <code>v8</code> trong khi khoá mồ côi <code>v7</code> vẫn còn TTL tự dọn; nhãn có <code>Tag TTL &gt; Page TTL</code> và một lệnh <code>UNLINK</code> xoá sạch <code>4</code> khoá (<code>remaining=0</code>); tăng <code>labflow:cache:gen</code> giữ nguyên <code>session intact=1</code> và <code>rateLimit intact=1</code> còn <code>SCAN</code> gom đúng 2 khoá cũ; và <code>CLIENT TRACKINGINFO</code> in <code>flags on</code>.</p>

<h4>Nhiệm vụ 3 — Sống sót qua giẫm đạp khoá nóng: Single-flight bằng Lua, XFetch và Stale-While-Revalidate</h4>
<p><strong>Vì sao làm bước này:</strong> Rắc nhiễu TTL chỉ giải quyết chuyện nhiều khoá hết hạn đồng loạt, chứ hoàn toàn bất lực khi 60 yêu cầu cùng trượt trên MỘT khoá nóng (<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Bài 6.3</a>). Bạn tự tay tái hiện cơn giẫm đạp 60 truy vấn và lỗi kinh điển nhả khoá bằng <code>DEL</code> trơn, rồi cài cả ba lớp phòng thủ cho khoá nóng: một-lượt-duy-nhất (Single-flight) kèm script Lua kiểm token nguyên tử (chi tiết Lua sẽ học kỹ ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>), tính lại sớm theo xác suất XFetch, và phục vụ đồ ôi làm mới nền (Stale-While-Revalidate — SWR).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>03-stampede-buggy.mjs</code> để thấy 60 lượt trượt đồng thời tạo ra <code>dbQueries=60</code>, và Worker 1 chậm hơn TTL đã dùng <code>DEL</code> trơn xoá mất khoá của Worker 2 khiến Worker 3 cùng chui vào vùng tới hạn.</li>
  <li>Hoàn thiện <code>TODO 1–4</code> trong <code>03-stampede-fixed.mjs</code>: gom 60 lượt trượt còn <code>1</code> truy vấn bằng <code>SET lock:... token EX 10 NX</code> + thăm dò lặp ngắn (tối đa 10 lần &times; 20 ms, tổng ~200 ms rồi mới fallback về <code>loader()</code> để máy chậm hoặc Docker for Mac vẫn giữ <code>dbQueries=1</code>) + nhả khoá bằng Lua kiểm token; chứng minh Worker 1 nhả trễ trả về <code>0</code> giữ nguyên khoá Worker 2; cài phong bì XFetch <code>{ value, delta, expiry }</code>; và cài SWR với hạn logic <code>staleAt</code> &lt; hạn vật lý <code>EX</code> kèm khoá làm mới phía sau.</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 3: 03-stampede-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], generatedAt: Date.now() };
}

async function getHomepageNaive(redis, key) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const data = await expensiveHomepageQuery();
  await redis.set(key, JSON.stringify(data), 'EX', 60);
  return data;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Bug 1: Hot-key stampede (60 concurrent misses on expired homepage) ===');
    const hotKey = 'labflow:hot:homepage';
    dbQueries = 0;
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 60 }, () =&gt; getHomepageNaive(redis, hotKey)));
    const elapsedMs = (performance.now() - t0).toFixed(1);
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (59 redundant DB queries!) in &#36;{elapsedMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Plain DEL releases ANOTHER worker&#92;'s lock ===');
    const lockKey = 'lock:labflow:hot:homepage';
    const w1Got = await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    console.log(&#96;Worker 1 acquired lock: &#36;{w1Got}&#96;);

    await new Promise((r) =&gt; setTimeout(r, 120));
    const w2Got = await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 2 acquired lock after expiry: &#36;{w2Got} (owner=&#36;{await redis.get(lockKey)})&#96;);

    await redis.del(lockKey); // LỖI: xoá mất khoá đang chạy của Worker 2!
    console.log(&#96;After Worker 1 plain DEL -&gt; lock owner is now: &#36;{await redis.get(lockKey)} (Worker 2's lock was STOLEN!)&#96;);

    const w3Got = await redis.set(lockKey, 'worker-3-token', 'PX', 5000, 'NX');
    console.log(&#96;Worker 3 also acquired lock simultaneously: &#36;{w3Got} (TWO workers in critical section!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Output sự cố quan sát được</strong> (con số ms trên máy bạn sẽ khác):</p>
<div class="out">=== Bug 1: Hot-key stampede (60 concurrent misses on expired homepage) ===
60 concurrent requests -&gt; dbQueries=60 (59 redundant DB queries!) in 43.0 ms

=== Bug 2: Plain DEL releases ANOTHER worker's lock ===
Worker 1 acquired lock: OK
Worker 2 acquired lock after expiry: OK (owner=worker-2-token)
After Worker 1 plain DEL -&gt; lock owner is now: null (Worker 2's lock was STOLEN!)
Worker 3 also acquired lock simultaneously: OK (TWO workers in critical section!)</div>

<pre><code class="language-javascript">// Khung Nhiệm vụ 3: 03-stampede-fixed.mjs
// Hoàn thiện TODO 1-4 để bảo vệ LabFlow khỏi giẫm đạp khoá nóng &amp; lỗi cướp khoá (Bài 6.3):
//   TODO 1: Cách B (Single-flight): SET lockKey token EX 10 NX + thăm dò lặp (10 x 20ms) + Lua nhả khoá
//   TODO 2: Chứng minh Lua kiểm token từ chối xoá khoá của Worker 2 khi Worker 1 xong trễ
//   TODO 3: Cách C (XFetch tính lại sớm theo xác suất): lưu phong bì { value, delta, expiry }
//   TODO 4: Cách D (Stale-While-Revalidate): hạn logic staleAt &lt; hạn vật lý EX + làm mới nền không chặn
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], gen: dbQueries };
}

function jitter(baseSec) {
  return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2)));
}

async function getWithSingleFlight(redis, key, loader, ttlSec = 60) {
  // TODO 1:
  //   1. Kiểm tra đệm bằng redis.get(key). Nếu trúng, trả JSON.parse(hit).
  //   2. Thử giành khoá SET &#96;lock:&#36;{key}&#96; token EX 10 NX (token = crypto.randomUUID()).
  //   3. Nếu KHÔNG giành được: thăm dò lặp tối đa 10 lần (ngủ 20ms rồi đọc lại redis.get(key);
  //      nếu thấy dữ liệu thì trả JSON.parse(hit)); hết 10 lần (~200ms) mới fallback gọi loader().
  //   4. Nếu giành được: chạy loader() trong try{}, SET key với EX jitter(ttlSec),
  //      và nhả khoá trong finally{} bằng redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).
  void redis;
  void key;
  void loader;
  void ttlSec;
  void crypto;
  void jitter;
  void RELEASE_LOCK_LUA;
  throw new Error('TODO 1: implement getWithSingleFlight()');
}

async function getWithXFetch(redis, key, loader, ttlSec = 2, beta = 1.0, randFn = Math.random) {
  // TODO 3:
  //   1. Đọc phong bì { value, delta, expiry } từ Redis.
  //   2. Nếu có, tính early = now - delta * beta * Math.log(Math.max(1e-9, randFn())).
  //      Nếu early &lt; expiry, trả { value, refreshed: false }.
  //   3. Ngược lại đo thời gian chạy loader() -&gt; delta (ms), ghi phong bì với EX ttlSec + 1,
  //      và trả { value, refreshed: true, delta }.
  void redis;
  void key;
  void loader;
  void ttlSec;
  void beta;
  void randFn;
  throw new Error('TODO 3: implement getWithXFetch()');
}

async function getWithSWR(redis, key, loader, softTtlMs = 120, hardTtlSec = 60) {
  // TODO 4:
  //   1. Đọc phong bì { value, staleAt } từ Redis.
  //   2. Nếu còn tươi (now &lt; staleAt), trả { value, status: 'FRESH', refreshPromise: null }.
  //   3. Nếu đã ôi (now &gt;= staleAt), thử SET &#96;refresh:&#36;{key}&#96; token EX 10 NX;
  //      nếu giành được, kích hoạt làm mới nền (KHÔNG await trước khi return!) và nhả bằng Lua trong finally{},
  //      rồi trả ngay { value, status: 'STALE_SERVED', refreshPromise }.
  //   4. Nếu chưa có trong đệm, tải đồng bộ, lưu { value, staleAt: Date.now() + softTtlMs } với EX hardTtlSec,
  //      và trả { value, status: 'COLD_MISS', refreshPromise: null }.
  void redis;
  void key;
  void loader;
  void softTtlMs;
  void hardTtlSec;
  throw new Error('TODO 4: implement getWithSWR()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===');
    dbQueries = 0;
    const t0 = performance.now();
    const results = await Promise.all(
      Array.from({ length: 60 }, () =&gt; getWithSingleFlight(redis, 'labflow:hot:homepage', expensiveHomepageQuery)),
    );
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (down from 60!), all got gen=&#36;{results[0].gen} in &#36;{(performance.now() - t0).toFixed(1)} ms&#96;);

    console.log('&#92;n=== Fix 2: Token-checked Lua release protects Worker 2&#92;'s lock ===');
    const lockKey = 'lock:labflow:safe-demo';
    await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    await new Promise((r) =&gt; setTimeout(r, 120));
    await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    // TODO 2: Gọi redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-1-token') (phải trả 0),
    //         kiểm tra ownerStillW2 = await redis.get(lockKey), rồi nhả bằng 'worker-2-token' (phải trả 1).
    const w1Released = -1;
    const ownerStillW2 = await redis.get(lockKey);
    const w2Released = -1;
    console.log(&#96;Late Worker 1 Lua release -&gt; &#36;{w1Released} | owner still="&#36;{ownerStillW2}" | Worker 2 Lua release -&gt; &#36;{w2Released}&#96;);

    console.log('&#92;n=== Fix 3: XFetch probabilistic early recomputation ===');
    dbQueries = 1;
    const xfKey = 'labflow:xfetch:homepage';
    await redis.set(xfKey, JSON.stringify({ value: { gen: 1 }, delta: 80, expiry: Date.now() + 200 }), 'EX', 10);
    const rA = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.8);
    const rB = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.01);
    console.log(&#96;Reader A (rand=0.80): refreshed=&#36;{rA.refreshed}, gen=&#36;{rA.value.gen}&#96;);
    console.log(&#96;Reader B (rand=0.01): refreshed=&#36;{rB.refreshed}, new gen=&#36;{rB.value.gen} (refreshed BEFORE expiry, dbQueries=&#36;{dbQueries - 1})&#96;);

    console.log('&#92;n=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===');
    dbQueries = 0;
    const swrKey = 'labflow:swr:homepage';
    await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    await new Promise((r) =&gt; setTimeout(r, 130));
    const tSwr0 = performance.now();
    const swrRes = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Stale read returned immediately in &#36;{(performance.now() - tSwr0).toFixed(2)} ms -&gt; status=&#36;{swrRes.status}, served gen=&#36;{swrRes.value.gen}&#96;);
    if (swrRes.refreshPromise) await swrRes.refreshPromise;
    const afterRefresh = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Next read after background refresh -&gt; status=&#36;{afterRefresh.status}, gen=&#36;{afterRefresh.value.gen}, hardTTL=&#36;{await redis.ttl(swrKey)}s&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành Nhiệm vụ 3</strong> (con số ms trên máy bạn sẽ khác):</p>
<div class="out">=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===
60 concurrent requests -&gt; dbQueries=1 (down from 60!), all got gen=1 in 44.6 ms

=== Fix 2: Token-checked Lua release protects Worker 2's lock ===
Late Worker 1 Lua release -&gt; 0 | owner still="worker-2-token" | Worker 2 Lua release -&gt; 1

=== Fix 3: XFetch probabilistic early recomputation ===
Reader A (rand=0.80): refreshed=false, gen=1
Reader B (rand=0.01): refreshed=true, new gen=2 (refreshed BEFORE expiry, dbQueries=1)

=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===
Stale read returned immediately in 0.45 ms -&gt; status=STALE_SERVED, served gen=1
Next read after background refresh -&gt; status=FRESH, gen=2, hardTTL=60s</div>
<p><strong>Đạt khi:</strong> 60 yêu cầu đồng thời chỉ bắn <code>dbQueries=1</code>; Worker 1 gọi Lua nhả trễ nhận <code>0</code> và <code>worker-2-token</code> vẫn còn nguyên; XFetch trả bản đệm khi tung <code>0.80</code> và làm mới sớm sang <code>gen=2</code> khi tung <code>0.01</code>; và SWR trả <code>STALE_SERVED</code> ngay lập tức (&lt; 5 ms) còn lượt đọc kế tiếp sau làm mới nền nhận <code>FRESH</code> <code>gen=2</code>.</p>

<h4>Nhiệm vụ 4 — Trị cuộc đua nhất quán CSDL–Redis và lỗi đọc-thấy-cái-mình-vừa-ghi do độ trễ bản sao</h4>
<p><strong>Vì sao làm bước này:</strong> Không có giao dịch nào bắc qua cả PostgreSQL lẫn Redis (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Bài 6.4</a>; lưu ý <code>MULTI</code> chỉ gom nguyên tử giữa các lệnh Redis với nhau, học ở <a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Bài 7.1</a>). Bạn tái hiện cả bốn lỗi nhất quán thật, chứng minh vì sao ghi-CSDL-rồi-<code>UNLINK</code> là mặc định đúng, thu hẹp cuộc đua bên đọc chậm T0&rarr;T3 bằng xoá đôi có trễ, và sửa phiếu lỗi người dùng hay báo nhất trên hệ thống có bản sao đọc: đọc-thấy-cái-mình-vừa-ghi (Read-Your-Own-Writes) bằng ghim bản chính.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>04-consistency-buggy.mjs</code> để xem cả bốn lỗi xảy ra rõ ràng: xoá-rồi-ghi đệm lại giá cũ <code>129900</code>; hai bên ghi dùng ghi-CSDL-rồi-ghi-đệm để giá trị cũ <code>12</code> đè giá trị mới <code>20</code>; bên đọc chậm ghi ngược <code>OPEN</code> sau khi bên ghi đã <code>UNLINK</code>; và độ trễ bản sao đầu độc hồ sơ bằng <code>"Old bio"</code> suốt 300 giây.</li>
  <li>Hoàn thiện <code>TODO 1–4</code> trong <code>04-consistency-fixed.mjs</code>: chuyển hai bên ghi song song sang ghi-rồi-<code>UNLINK</code>; cài <code>writeAndDelayedDoubleDelete()</code> trả về đối tượng <code>{ secondDelete }</code> để quan sát <code>cache=OPEN</code> ngay sau T3 và <code>cache=null</code> sau lần <code>UNLINK</code> thứ hai có trễ; cài <code>updateBioAndPin()</code> + <code>readBioSafe()</code> dùng <code>pin:user:&lt;id&gt;</code> và không bao giờ đệm từ bản sao; và cài <code>chooseConsistencyStrategy({ strongConsistencyRequired, manyUncontrolledWriters, hasReadReplica, userSeesOwnWrite } = {})</code> (cả bốn thuộc tính là boolean tuỳ chọn, mặc định <code>false</code>).</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 4: 04-consistency-buggy.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Bug 1: Delete-then-update (reader slips into window) ===');
    let dbPrice = 129900;
    const k1 = 'labflow:fee:room42';
    await redis.set(k1, String(dbPrice), 'EX', 300);
    const writer1 = (async () =&gt; {
      await redis.unlink(k1);
      await new Promise((r) =&gt; setTimeout(r, 40));
      dbPrice = 99900;
    })();
    const reader1 = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      if ((await redis.get(k1)) === null) await redis.set(k1, String(dbPrice), 'EX', 300);
    })();
    await Promise.all([writer1, reader1]);
    console.log(&#96;DB fee=&#36;{dbPrice}, Redis cache=&#36;{await redis.get(k1)} (STALE for 300s!)&#96;);

    console.log('&#92;n=== Bug 2: Update-DB-then-update-cache (writer A/B race) ===');
    let dbQuota = 10;
    const k2 = 'labflow:quota:room42';
    const writerA = (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 40)); await redis.set(k2, '12', 'EX', 300); })();
    const writerB = (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.set(k2, '20', 'EX', 300); })();
    await Promise.all([writerA, writerB]);
    console.log(&#96;DB quota=&#36;{dbQuota}, Redis cache=&#36;{await redis.get(k2)} (older writer A overwrote newer B!)&#96;);

    console.log('&#92;n=== Bug 3: The rare race that survives write-then-delete (T0-&gt;T3) ===');
    let dbStatus = 'OPEN';
    const k3 = 'labflow:status:room42';
    const slowReader = (async () =&gt; {
      if ((await redis.get(k3)) === null) {
        const snapshot = dbStatus;
        await new Promise((r) =&gt; setTimeout(r, 40));
        await redis.set(k3, snapshot, 'EX', 300);
      }
    })();
    const goodWriter = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      dbStatus = 'MAINTENANCE';
      await redis.unlink(k3);
    })();
    await Promise.all([slowReader, goodWriter]);
    console.log(&#96;DB status=&#36;{dbStatus}, Redis cache=&#36;{await redis.get(k3)} (slow reader wrote back stale value at T3!)&#96;);

    console.log('&#92;n=== Bug 4: Read-Your-Own-Writes broken by read-replica lag ===');
    let primaryBio = 'Old bio', replicaBio = 'Old bio';
    const k4 = 'labflow:profile:1042';
    primaryBio = 'SWP391 Backend Lead';
    setTimeout(() =&gt; { replicaBio = primaryBio; }, 60);
    await redis.unlink(k4);
    if ((await redis.get(k4)) === null) await redis.set(k4, replicaBio, 'EX', 300);
    await new Promise((r) =&gt; setTimeout(r, 80));
    console.log(&#96;Primary="&#36;{primaryBio}", Replica="&#36;{replicaBio}", Redis cache="&#36;{await redis.get(k4)}" (poisoned for 300s!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Output sự cố quan sát được:</strong></p>
<div class="out">=== Bug 1: Delete-then-update (reader slips into window) ===
DB fee=99900, Redis cache=129900 (STALE for 300s!)

=== Bug 2: Update-DB-then-update-cache (writer A/B race) ===
DB quota=20, Redis cache=12 (older writer A overwrote newer B!)

=== Bug 3: The rare race that survives write-then-delete (T0-&gt;T3) ===
DB status=MAINTENANCE, Redis cache=OPEN (slow reader wrote back stale value at T3!)

=== Bug 4: Read-Your-Own-Writes broken by read-replica lag ===
Primary="SWP391 Backend Lead", Replica="SWP391 Backend Lead", Redis cache="Old bio" (poisoned for 300s!)</div>

<pre><code class="language-javascript">// Khung Nhiệm vụ 4: 04-consistency-fixed.mjs
// Hoàn thiện TODO 1-4 để sửa các lỗi nhất quán CSDL-Redis của LabFlow (Bài 6.4):
//   TODO 1: Dùng thứ tự ghi tốt nhất (ghi CSDL TRƯỚC, rồi UNLINK bộ đệm) cho hai bên ghi song song
//   TODO 2: Thu hẹp cuộc đua bên đọc chậm T0-&gt;T3 bằng xoá đôi có trễ (delayed double UNLINK)
//   TODO 3: Sửa lỗi đọc-thấy-cái-mình-vừa-ghi dưới độ trễ bản sao bằng ghim bản chính (&#96;pin:user:&lt;id&gt;&#96;)
//           và TUYỆT ĐỐI không nạp Redis cache từ bản sao đọc
//   TODO 4: Cài chooseConsistencyStrategy() theo lời khuyên thực dụng của Bài 6.4
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function writeAndDelayedDoubleDelete(redis, key, updateDbFn, delayMs = 70) {
  // TODO 2:
  //   1. Gọi await updateDbFn() TRƯỚC.
  //   2. Gọi ngay await redis.unlink(key).catch(() =&gt; {}) (TTL là lưới đỡ).
  //   3. Hẹn lần redis.unlink(key) thứ hai sau delayMs và trả về { secondDelete }
  //      (bọc Promise trong object để &#96;await writeAndDelayedDoubleDelete(...)&#96; không bị chặn chờ bộ hẹn giờ!).
  void redis;
  void key;
  void updateDbFn;
  void delayMs;
  throw new Error('TODO 2: implement writeAndDelayedDoubleDelete()');
}

async function updateBioAndPin(redis, userId, newBio, writePrimaryFn) {
  // TODO 3a: Ghi bản chính trước, UNLINK &#96;labflow:profile:&#36;{userId}&#96;,
  //          và SET &#96;pin:user:&#36;{userId}&#96; '1' EX 10 để người này đọc thẳng bản chính vài giây.
  void redis;
  void userId;
  void newBio;
  void writePrimaryFn;
  throw new Error('TODO 3a: implement updateBioAndPin()');
}

async function readBioSafe(redis, userId, readPrimaryFn, readReplicaFn) {
  // TODO 3b:
  //   1. Kiểm tra &#96;(await redis.exists('pin:user:' + userId)) === 1&#96;.
  //   2. Nếu đang ghim -&gt; trả &#96;{ bio: await readPrimaryFn(), source: 'primary-pinned' }&#96;.
  //   3. Nếu không ghim -&gt; kiểm tra bộ đệm Redis; trúng thì trả &#96;{ bio: hit, source: 'cache' }&#96;.
  //   4. Khi trượt đọc từ bản sao -&gt; trả &#96;{ bio: await readReplicaFn(), source: 'replica-no-cache' }&#96; (KHÔNG đệm!).
  void redis;
  void userId;
  void readPrimaryFn;
  void readReplicaFn;
  throw new Error('TODO 3b: implement readBioSafe()');
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.strongConsistencyRequired=false] - khoá ghế / số dư -&gt; 'dont-cache'
 * @param {boolean} [opts.manyUncontrolledWriters=false] - admin SQL / ETL / bên thứ ba -&gt; 'cdc-debezium'
 * @param {boolean} [opts.hasReadReplica=false] - hệ thống có bản sao đọc
 * @param {boolean} [opts.userSeesOwnWrite=false] - người dùng tải lại ngay sau khi sửa
 * @returns {'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'}
 */
function chooseConsistencyStrategy({
  strongConsistencyRequired = false,
  manyUncontrolledWriters = false,
  hasReadReplica = false,
  userSeesOwnWrite = false,
} = {}) {
  // TODO 4: Trả về 'dont-cache' | 'cdc-debezium' | 'primary-pin+write-then-unlink' | 'write-then-unlink+ttl'
  void strongConsistencyRequired;
  void manyUncontrolledWriters;
  void hasReadReplica;
  void userSeesOwnWrite;
  throw new Error('TODO 4: implement chooseConsistencyStrategy()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===');
    let dbQuota = 10;
    const k1 = 'labflow:quota:room42';
    await redis.set(k1, '10', 'EX', 300);
    // TODO 1: Thay redis.set() ở cả hai bên ghi bằng redis.unlink(k1) SAU khi cập nhật dbQuota
    await Promise.all([
      (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 35)); await redis.set(k1, '12', 'EX', 300); })(),
      (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.set(k1, '20', 'EX', 300); })(),
    ]);
    await redis.set(k1, (await redis.get(k1)) ?? String(dbQuota), 'EX', 300);
    console.log(&#96;DB quota=&#36;{dbQuota}, cache after next read=&#36;{await redis.get(k1)} (consistent!)&#96;);

    console.log('&#92;n=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===');
    let dbStatus = 'OPEN';
    let secondDeletePromise;
    const k2 = 'labflow:status:room42';
    await Promise.all([
      (async () =&gt; {
        if ((await redis.get(k2)) === null) {
          const snapshot = dbStatus;
          await new Promise((r) =&gt; setTimeout(r, 35));
          await redis.set(k2, snapshot, 'EX', 300);
        }
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        const res = await writeAndDelayedDoubleDelete(redis, k2, async () =&gt; { dbStatus = 'MAINTENANCE'; }, 70);
        secondDeletePromise = res.secondDelete;
      })(),
    ]);
    console.log(&#96;Right after T3 (before 2nd UNLINK): cache=&#36;{await redis.get(k2)}&#96;);
    await secondDeletePromise;
    console.log(&#96;After delayed 2nd UNLINK:           cache=&#36;{await redis.get(k2)} (stale write-back evicted -&gt; next read gets "&#36;{dbStatus}")&#96;);

    console.log('&#92;n=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===');
    let primaryBio = 'Old bio';
    let replicaBio = 'Old bio';
    await updateBioAndPin(redis, 1042, 'SWP391 Backend Lead', async (bio) =&gt; {
      primaryBio = bio;
      setTimeout(() =&gt; { replicaBio = bio; }, 60);
    });
    const immediateRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;Immediate reload -&gt; bio="&#36;{immediateRead.bio}", source=&#36;{immediateRead.source}, cache=&#36;{await redis.get('labflow:profile:1042')} (NOT poisoned!)&#96;);
    await new Promise((r) =&gt; setTimeout(r, 80));
    await redis.unlink('pin:user:1042');
    const laterRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;After replica caught up -&gt; bio="&#36;{laterRead.bio}", source=&#36;{laterRead.source}&#96;);

    console.log('&#92;n=== Fix 4: Consistency strategy decision matrix ===');
    const cases = [
      { name: 'Room reservation seat lock / balance', opts: { strongConsistencyRequired: true }, expected: 'dont-cache' },
      { name: 'Lab room description (60s stale OK)', opts: {}, expected: 'write-then-unlink+ttl' },
      { name: 'Student profile edit with read replica', opts: { hasReadReplica: true, userSeesOwnWrite: true }, expected: 'primary-pin+write-then-unlink' },
      { name: 'Catalog updated by app + admin SQL + ETL', opts: { manyUncontrolledWriters: true }, expected: 'cdc-debezium' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseConsistencyStrategy(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Strategy selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành Nhiệm vụ 4:</strong></p>
<div class="out">=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===
DB quota=20, cache after next read=20 (consistent!)

=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===
Right after T3 (before 2nd UNLINK): cache=OPEN
After delayed 2nd UNLINK:           cache=null (stale write-back evicted -&gt; next read gets "MAINTENANCE")

=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===
Immediate reload -&gt; bio="SWP391 Backend Lead", source=primary-pinned, cache=null (NOT poisoned!)
After replica caught up -&gt; bio="SWP391 Backend Lead", source=replica-no-cache

=== Fix 4: Consistency strategy decision matrix ===
  [OK] Room reservation seat lock / balance -&gt; dont-cache
  [OK] Lab room description (60s stale OK) -&gt; write-then-unlink+ttl
  [OK] Student profile edit with read replica -&gt; primary-pin+write-then-unlink
  [OK] Catalog updated by app + admin SQL + ETL -&gt; cdc-debezium
Strategy selector matched: 4/4</div>
<p><strong>Đạt khi:</strong> Hai bên ghi song song để <code>cache=20</code> khớp CSDL; xoá đôi có trễ cho thấy <code>cache=OPEN</code> ngay sau T3 và <code>cache=null</code> sau lần <code>UNLINK</code> thứ hai; tải lại hồ sơ ngay sau khi sửa trả <code>SWP391 Backend Lead</code> với <code>source=primary-pinned</code> và <code>cache=null</code>; và hàm chọn chiến lược khớp <code>4/4</code>.</p>

<h4>Nhiệm vụ 5 — Đo xem bộ đệm có thật sự giúp gì không: số liệu theo từng bộ đệm, Work Avoided và SLOWLOG</h4>
<p><strong>Vì sao làm bước này:</strong> Các bộ đếm trong <code>INFO stats</code> cộng dồn từ lúc máy chủ bật và gộp chung phiên đăng nhập, giới hạn tần suất lẫn bộ đệm ứng dụng (<a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Bài 6.5</a>). Con số 83,8% "đẹp mắt" toàn máy có thể đang che giấu một bộ đệm 20% sắp vô dụng, và bộ đệm 99% cho truy vấn 0,5 ms kém giá trị hơn rất xa bộ đệm 60% cho báo cáo 120 ms. Bạn cũng thực hành tìm khoá rò rỉ không TTL bằng <code>INFO keyspace</code> và bắt lệnh chậm bằng <code>SLOWLOG</code>, <code>INFO commandstats</code> cùng <code>LATENCY LATEST</code> (xem thêm <a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Bài 12.3</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu <code>05-metrics-slowlog.mjs</code> và hoàn thiện <code>TODO 1–4</code>: lấy mẫu <code>INFO stats</code> hai lần rồi trừ; đọc <code>INFO keyspace</code> tính <code>keys - expires</code> để tìm ra 2 khoá rò rỉ không TTL; bọc <code>cached(redis, metrics, name, key, loader, ttl)</code> tách riêng <code>session</code> (100%) khỏi <code>room-detail</code> (20%); tính <code>workAvoidedMs = hits * (avgMissMs - avgHitMs)</code> so sánh Bộ đệm A (99% trên 0,5 ms) với Bộ đệm B (60% trên 120 ms); và kích hoạt lệnh <code>HGETALL</code> trên hash 120.000 trường ngay sau khi xoá sạch log cũ và đặt <code>slowlog-log-slower-than 100</code> (100 &mu;s) + <code>latency-monitor-threshold 1</code> (1 ms) để đọc đúng thủ phạm trong <code>SLOWLOG GET</code>, <code>INFO commandstats</code> và <code>LATENCY LATEST</code>. (Nếu chạy trên máy rất nhanh mà <code>SLOWLOG LEN</code> vẫn bằng <code>0</code>, hãy tăng số trường hash lên <code>200_000</code>.)</li>
</ol>
<pre><code class="language-javascript">// Khung Nhiệm vụ 5: 05-metrics-slowlog.mjs
// Hoàn thiện TODO 1-4 để đo xem bộ đệm của LabFlow có thật sự giúp ích không (Bài 6.5):
//   TODO 1: Đọc INFO stats hai lần (hiệu tỉ lệ trúng) + đọc INFO keyspace phát hiện khoá thiếu TTL
//   TODO 2: Cài lớp bọc theo tên cached() &amp; summary() vạch trần bộ đệm phòng 20% sau phiên 99%
//   TODO 3: Tính Work Avoided = hits * (avgMissMs - avgHitMs) so sánh Cache A với Cache B
//   TODO 4: Cấu hình slowlog-log-slower-than (100 us) &amp; latency-monitor-threshold (1 ms), chạy HGETALL,
//           và chẩn đoán thủ phạm qua SLOWLOG LEN/GET, INFO commandstats và LATENCY LATEST
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

function parseInfoFields(infoText, fieldNames) {
  // TODO 1a: Tách các dòng "key:value" từ đầu ra INFO thành object chứa giá trị số
  void infoText;
  void fieldNames;
  throw new Error('TODO 1a: implement parseInfoFields()');
}

function parseKeyspaceDb0(keyspaceText) {
  // TODO 1b: Khớp /db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/ và trả về { keys, expires, avgTtl, noTtl }
  void keyspaceText;
  throw new Error('TODO 1b: implement parseKeyspaceDb0()');
}

function createCacheMetrics() {
  const stats = new Map();
  function ensure(name) {
    if (!stats.has(name)) stats.set(name, { hits: 0, misses: 0, hitMsTotal: 0, missMsTotal: 0 });
    return stats.get(name);
  }
  return {
    recordHit(name, ms) {
      const s = ensure(name);
      s.hits++;
      s.hitMsTotal += ms;
    },
    recordMiss(name, ms) {
      const s = ensure(name);
      s.misses++;
      s.missMsTotal += ms;
    },
    summary(name) {
      // TODO 2 &amp; 3: Trả về { hits, misses, hitRatePct, avgHitMs, avgMissMs, workAvoidedMs }
      //             với workAvoidedMs = Math.max(0, hits * (avgMissMs - avgHitMs))
      void name;
      throw new Error('TODO 2-3: implement summary()');
    },
  };
}

async function cached(redis, metrics, name, key, loader, ttlSec = 120) {
  // TODO 2: Đo thời gian bằng performance.now(), GET key (bọc try/catch),
  //         ghi nhận hit hoặc miss vào metrics, và nạp lại kèm rắc nhiễu hướng lên khi trượt.
  void redis;
  void metrics;
  void name;
  void key;
  void loader;
  void ttlSec;
  throw new Error('TODO 2: implement cached()');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!
    await redis.call('CLIENT', 'SETNAME', 'labflow-api-worker');

    // Gieo 2 khoá KHÔNG TTL (mô phỏng rò rỉ) + 50 khoá phiên CÓ TTL
    await redis.set('labflow:leaked:temp1', 'orphan');
    await redis.set('labflow:leaked:temp2', 'orphan');
    for (let i = 1; i &lt;= 50; i++) {
      await redis.set(&#96;labflow:sess:&#36;{i}&#96;, JSON.stringify({ uid: i }), 'EX', 3600);
    }

    console.log('=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===');
    const s1 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const metrics = createCacheMetrics();
    for (let i = 0; i &lt; 400; i++) {
      const id = (i % 50) + 1;
      await cached(redis, metrics, 'session', &#96;labflow:sess:&#36;{id}&#96;, async () =&gt; ({ uid: id }), 3600);
    }
    await cached(redis, metrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    const roomMetrics = createCacheMetrics();
    for (let i = 1; i &lt;= 20; i++) {
      await cached(redis, roomMetrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    }
    for (let i = 100; i &lt; 180; i++) {
      await cached(redis, roomMetrics, 'room-detail', &#96;labflow:room:&#36;{i}&#96;, async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 2));
        return { id: i };
      }, 120);
    }

    const s2 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const dHits = s2.keyspace_hits - s1.keyspace_hits;
    const dMisses = s2.keyspace_misses - s1.keyspace_misses;
    const ks = parseKeyspaceDb0(await redis.info('keyspace'));
    console.log(&#96;Global INFO delta: hits=&#36;{dHits}, misses=&#36;{dMisses}, globalHitRate=&#36;{((dHits / (dHits + dMisses)) * 100).toFixed(1)}%, evicted_keys=&#36;{s2.evicted_keys}&#96;);
    console.log(&#96;Per-cache -&gt; session:     &#36;{JSON.stringify(metrics.summary('session'))}&#96;);
    console.log(&#96;Per-cache -&gt; room-detail: &#36;{JSON.stringify(roomMetrics.summary('room-detail'))}&#96;);
    console.log(&#96;INFO keyspace db0: keys=&#36;{ks.keys}, expires=&#36;{ks.expires}, keysWithoutTTL=&#36;{ks.noTtl} (spot the 2 leaked keys!)&#96;);

    console.log('&#92;n=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===');
    const waMetrics = createCacheMetrics();
    for (let i = 0; i &lt; 99; i++) waMetrics.recordHit('fast-lookup-A', 0.3);
    waMetrics.recordMiss('fast-lookup-A', 0.5);
    for (let i = 0; i &lt; 60; i++) waMetrics.recordHit('heavy-report-B', 0.4);
    for (let i = 0; i &lt; 40; i++) waMetrics.recordMiss('heavy-report-B', 120.0);
    const sumA = waMetrics.summary('fast-lookup-A');
    const sumB = waMetrics.summary('heavy-report-B');
    console.log(&#96;Cache A (99% on 0.5ms):   hitRate=&#36;{sumA.hitRatePct}%, workAvoided=&#36;{sumA.workAvoidedMs} ms&#96;);
    console.log(&#96;Cache B (60% on 120ms):   hitRate=&#36;{sumB.hitRatePct}%, workAvoided=&#36;{sumB.workAvoidedMs} ms&#96;);
    console.log(&#96;Winner by Work Avoided:   &#36;{sumB.workAvoidedMs &gt; sumA.workAvoidedMs ? 'Cache B' : 'Cache A'} (&#36;{(sumB.workAvoidedMs / sumA.workAvoidedMs).toFixed(0)}x more DB time saved!)&#96;);

    console.log('&#92;n=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===');
    const bigHash = 'labflow:legacy:big_audit';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 120_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) args.push(&#96;k&#36;{j}&#96;, &#96;v&#36;{j}&#96;);
      pipe.hset(bigHash, ...args);
    }
    await pipe.exec();
    // Xoá log cũ và bật SLOWLOG (100 us) + LATENCY (1 ms) ngay sau khi gieo dữ liệu để chỉ ghi đúng HGETALL
    await redis.call('SLOWLOG', 'RESET');
    await redis.call('LATENCY', 'RESET');
    await redis.call('CONFIG', 'SET', 'slowlog-log-slower-than', '100'); // 100 us = 0.1 ms
    await redis.call('CONFIG', 'SET', 'latency-monitor-threshold', '1'); // 1 ms
    await redis.hgetall(bigHash);

    // TODO 4: Đọc SLOWLOG LEN, SLOWLOG GET 3, INFO commandstats (cmdstat_get &amp; cmdstat_hgetall),
    //         và LATENCY LATEST, rồi in đúng lệnh thủ phạm cùng tên client.
    throw new Error('TODO 4: print SLOWLOG, INFO commandstats, and LATENCY LATEST');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành Nhiệm vụ 5</strong> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — con số ms/µs và <code>LATENCY LATEST</code> trên máy bạn sẽ khác):</p>
<div class="out">=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===
Global INFO delta: hits=420, misses=81, globalHitRate=83.8%, evicted_keys=0
Per-cache -&gt; session:     {"hits":400,"misses":0,"hitRatePct":100,"avgHitMs":0.29,"avgMissMs":0,"workAvoidedMs":0}
Per-cache -&gt; room-detail: {"hits":20,"misses":80,"hitRatePct":20,"avgHitMs":0.1,"avgMissMs":2.56,"workAvoidedMs":49.1}
INFO keyspace db0: keys=133, expires=131, keysWithoutTTL=2 (spot the 2 leaked keys!)

=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===
Cache A (99% on 0.5ms):   hitRate=99%, workAvoided=19.8 ms
Cache B (60% on 120ms):   hitRate=60%, workAvoided=7176 ms
Winner by Work Avoided:   Cache B (362x more DB time saved!)

=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===
SLOWLOG LEN: 1
  entry#0: 10.47 ms (10471 us) | cmd="hgetall labflow:legacy:big_audit" | client="labflow-api-worker"
commandstats -&gt; cmdstat_get:calls=501,usec=351,usec_per_call=0.70,rejected_calls=0,failed_calls=0
commandstats -&gt; cmdstat_hgetall:calls=1,usec=10471,usec_per_call=10471.00,rejected_calls=0,failed_calls=0
LATENCY LATEST events: command(latest=10ms,max=10ms)</div>
<p><strong>Đạt khi:</strong> Hiệu hai lần lấy mẫu in <code>globalHitRate=83.8%</code> trong khi số liệu theo từng bộ đệm vạch trần <code>room-detail</code> ở <code>hitRatePct=20</code>; <code>INFO keyspace</code> chỉ ra <code>keysWithoutTTL=2</code>; <code>Cache B</code> thắng <code>Cache A</code> hơn 300&times; về <code>workAvoidedMs</code>; và <code>SLOWLOG</code> cùng <code>INFO commandstats</code> nêu đích danh <code>hgetall</code> từ máy khách <code>labflow-api-worker</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm toán PR sự cố lúc 2 giờ sáng: bắt và sửa 4 lỗi âm thầm của Chương 6</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật, hiếm khi bạn viết bộ đệm từ trang trắng — phần lớn thời gian bạn duyệt PR của đồng đội hoặc chữa sự cố lúc 2 giờ sáng khi kiểm thử nhỏ vẫn xanh nhưng production âm thầm hỏng. Bài kiểm toán này gom bốn lỗi Chương 6 điển hình vào cùng một tệp.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy nguyên văn <code>06-incident-pr-audit.mjs</code> để thấy <code>AUDIT RESULT: 0/4 passed</code>.</li>
  <li>Chẩn đoán và sửa cả bốn hàm (<code>getEquipment</code>, <code>flushCatalogCache</code> + <code>cacheTaggedPage</code>, <code>releaseLock</code>, <code>updateStudentBio</code>) mà KHÔNG sửa <code>runAudit()</code> cho tới khi in ra <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Kiểm toán PR Nhiệm vụ 6: 06-incident-pr-audit.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
// Chép sẵn từ Nhiệm vụ 3 — dùng script Lua nguyên tử này trong releaseLock() để sửa Lỗi 3:
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

// LỖI 1 (Bài 6.1 &amp; 6.3): Thiếu try/catch suy giảm khi mất Redis VÀ không đệm dấu hiệu rỗng
async function getEquipment(redis, id, dbLoad) {
  const key = &#96;labflow:eq:&#36;{id}&#96;;
  const raw = await redis.get(key);
  if (raw !== null) return JSON.parse(raw);
  const row = await dbLoad(id);
  if (!row) return null;
  await redis.set(key, JSON.stringify(row), 'EX', 300);
  return row;
}

// LỖI 2 (Bài 6.2): Chạy FLUSHDB (xoá sạch phiên!) VÀ đặt TTL nhãn &lt; TTL trang
async function flushCatalogCache(redis) {
  await redis.flushdb();
}

async function cacheTaggedPage(redis, pageKey, tagKey, payload) {
  await redis.set(pageKey, JSON.stringify(payload), 'EX', 600);
  await redis.sadd(tagKey, pageKey);
  await redis.expire(tagKey, 120); // LỖI: ngắn hơn TTL trang (600s)!
}

// LỖI 3 (Bài 6.3): Nhả khoá một-lượt bằng DEL trơn
async function releaseLock(redis, lockKey, _myToken) {
  return redis.del(lockKey);
}

// LỖI 4 (Bài 6.4): Thứ tự xoá-rồi-ghi VÀ quên ghim bản chính sau khi ghi
async function updateStudentBio(redis, userId, newBio, writePrimary) {
  await redis.unlink(&#96;labflow:bio:&#36;{userId}&#96;); // LỖI: xoá TRƯỚC khi ghi CSDL!
  await writePrimary(newBio);
}

async function runAudit() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  let passed = 0;
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    // Check 1: Suy giảm an toàn + đệm dấu hiệu rỗng
    let c1DegradeOk = false;
    const dead = new Redis({ host: '127.0.0.1', port: PORT + 25, maxRetriesPerRequest: 0, enableOfflineQueue: false, retryStrategy: () =&gt; null });
    dead.on('error', () =&gt; {});
    try {
      const r = await getEquipment(dead, 7, async () =&gt; ({ id: 7, name: 'Oscilloscope' }));
      c1DegradeOk = r?.name === 'Oscilloscope';
    } catch { c1DegradeOk = false; } finally { dead.disconnect(); }
    let missCalls = 0;
    for (let i = 0; i &lt; 4; i++) await getEquipment(redis, 99999, async () =&gt; { missCalls++; return null; });
    const c1Ok = c1DegradeOk &amp;&amp; missCalls === 1;
    if (c1Ok) passed++;
    console.log(&#96;[&#36;{c1Ok ? 'PASS' : 'FAIL'}] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=&#36;{c1DegradeOk}, missingIdDbCalls=&#36;{missCalls} (need 1)&#96;);

    // Check 2: Đổi thế hệ giữ phiên + TTL nhãn &gt; TTL trang
    await redis.set('labflow:session:keepme', 'alive', 'EX', 3600);
    await redis.set('labflow:cache:gen', '1');
    await flushCatalogCache(redis);
    const sessionAlive = (await redis.exists('labflow:session:keepme')) === 1;
    const genAfter = Number(await redis.get('labflow:cache:gen'));
    await cacheTaggedPage(redis, 'labflow:page:eq', 'labflow:tag:eq:7', { ok: true });
    const pageTtl = await redis.ttl('labflow:page:eq');
    const tagTtl = await redis.ttl('labflow:tag:eq:7');
    const c2Ok = sessionAlive &amp;&amp; genAfter === 2 &amp;&amp; tagTtl &gt; pageTtl;
    if (c2Ok) passed++;
    console.log(&#96;[&#36;{c2Ok ? 'PASS' : 'FAIL'}] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=&#36;{sessionAlive}, gen=&#36;{genAfter}, tagTtl=&#36;{tagTtl}s &gt; pageTtl=&#36;{pageTtl}s&#96;);

    // Check 3: Lua nhả khoá theo token không xoá nhầm khoá worker khác
    const lk = 'lock:labflow:audit';
    await redis.set(lk, 'worker-2-token', 'EX', 30, 'NX');
    const staleRelease = await releaseLock(redis, lk, 'worker-1-stale-token');
    const stillW2 = (await redis.get(lk)) === 'worker-2-token';
    const ownerRelease = await releaseLock(redis, lk, 'worker-2-token');
    const c3Ok = staleRelease === 0 &amp;&amp; stillW2 &amp;&amp; ownerRelease === 1;
    if (c3Ok) passed++;
    console.log(&#96;[&#36;{c3Ok ? 'PASS' : 'FAIL'}] Check 3 (6.3 Token lock release): staleRelease=&#36;{staleRelease}, w2Intact=&#36;{stillW2}, ownerRelease=&#36;{ownerRelease}&#96;);

    // Check 4: Ghi-rồi-UNLINK + ghim bản chính
    const kBio = 'labflow:bio:1042';
    let dbBio = 'Old bio';
    await redis.set(kBio, dbBio, 'EX', 300);
    const writer = updateStudentBio(redis, 1042, 'New bio', async (b) =&gt; { await new Promise((r) =&gt; setTimeout(r, 35)); dbBio = b; });
    const concurrentReader = (async () =&gt; {
      await new Promise((r) =&gt; setTimeout(r, 10));
      if ((await redis.get(kBio)) === null) await redis.set(kBio, dbBio, 'EX', 300);
    })();
    await Promise.all([writer, concurrentReader]);
    const cacheAfter = await redis.get(kBio);
    const pinned = (await redis.exists('pin:user:1042')) === 1;
    const c4Ok = cacheAfter === null &amp;&amp; pinned;
    if (c4Ok) passed++;
    console.log(&#96;[&#36;{c4Ok ? 'PASS' : 'FAIL'}] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=&#36;{cacheAfter}, pinned=&#36;{pinned}&#96;);

    console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/4 passed&#96;);
  } finally {
    await redis.quit();
  }
}

runAudit().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<p><strong>Output lỗi ban đầu:</strong></p>
<div class="out">[FAIL] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=false, missingIdDbCalls=4 (need 1)
[FAIL] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=false, gen=0, tagTtl=120s &gt; pageTtl=600s
[FAIL] Check 3 (6.3 Token lock release): staleRelease=1, w2Intact=false, ownerRelease=0
[FAIL] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=Old bio, pinned=false

AUDIT RESULT: 0/4 passed</div>
<p><strong>Output mong đợi sau khi sửa đủ 4 lỗi:</strong></p>
<div class="out">[PASS] Check 1 (6.1/6.3 Degrade + Null cache): degradeOk=true, missingIdDbCalls=1 (need 1)
[PASS] Check 2 (6.2 Safe clear + Tag TTL): sessionAlive=true, gen=2, tagTtl=900s &gt; pageTtl=600s
[PASS] Check 3 (6.3 Token lock release): staleRelease=0, w2Intact=true, ownerRelease=1
[PASS] Check 4 (6.4 Write-then-UNLINK + Pin): cacheAfter=null, pinned=true

AUDIT RESULT: 4/4 passed</div>
<p><strong>Đạt khi:</strong> Cả bốn mục đều in <code>[PASS]</code> và dòng cuối báo <code>AUDIT RESULT: 4/4 passed</code> mà không sửa bất kỳ dòng nào trong <code>runAudit()</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ul>
  <li><strong>Triệu chứng:</strong> Redis khởi động lại 10 giây khiến toàn bộ API đọc trả về HTTP 500.<br><strong>Nguyên nhân:</strong> Gọi <code>redis.get()</code> / <code>redis.set()</code> mà không bọc <code>try/catch</code> biến bộ đệm thành phụ thuộc cứng.<br><strong>Cách sửa:</strong> Bọc mọi lời gọi Redis trong <code>try/catch</code>, ghi log có giới hạn tần suất và coi lỗi Redis như một lần trượt bộ đệm.</li>
  <li><strong>Triệu chứng:</strong> Đã thêm rắc nhiễu TTL nhưng PostgreSQL vẫn sập mỗi khi khoá trang chủ hết hạn.<br><strong>Nguyên nhân:</strong> Rắc nhiễu chỉ tách hạn của <em>nhiều</em> khoá khác nhau (hết hạn đồng loạt), chứ không giúp gì khi 200 yêu cầu cùng trượt trên <em>một</em> khoá nóng.<br><strong>Cách sửa:</strong> Kết hợp rắc nhiễu với Single-flight (<code>SET NX EX</code> + Lua nhả khoá), XFetch hoặc Stale-While-Revalidate.</li>
  <li><strong>Triệu chứng:</strong> Người dùng sửa tiểu sử, tải lại trang ngay và thấy tiểu sử cũ suốt 5 phút dù lệnh <code>UNLINK</code> đã chạy đúng sau khi ghi CSDL.<br><strong>Nguyên nhân:</strong> Độ trễ bản sao (replica lag) — lượt đọc bị trượt đi vào bản sao đọc chậm 40 ms rồi đệm dòng cũ suốt trọn TTL.<br><strong>Cách sửa:</strong> Ghim người vừa ghi vào bản chính trong vài giây (<code>SET pin:user:&lt;id&gt; 1 EX 10</code>) và tuyệt đối không nạp bộ đệm từ bản sao đọc.</li>
  <li><strong>Triệu chứng:</strong> <code>INFO stats</code> báo tỉ lệ trúng 95% nhưng CPU CSDL vẫn leo thang, hoặc chạy <code>MONITOR</code> để gỡ lỗi làm độ trễ tăng vọt.<br><strong>Nguyên nhân:</strong> Bộ đếm toàn máy gộp chung phiên đăng nhập 99% với bộ đệm hỏng và là tổng cộng dồn cả đời; còn <code>MONITOR</code> đổ mọi lệnh ra terminal làm tụt mạnh thông lượng của máy chủ đơn luồng.<br><strong>Cách sửa:</strong> Lấy mẫu <code>INFO stats</code> hai lần rồi trừ, tự đếm hit/miss/độ trễ theo tên bộ đệm trong mã ứng dụng, đánh giá bằng <strong>Work Avoided</strong>, và dùng <code>SLOWLOG GET</code> / <code>LATENCY LATEST</code> thay cho <code>MONITOR</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xuyên thủng bộ đệm &amp; tấn công phá cache (góc kẻ xấu / hacker).</strong> Kẻ xấu không cần botnet lớn để làm sập PostgreSQL sau một bộ đệm viết ẩu: chỉ cần chạy vòng lặp gõ <code>/api/labs/1000001..9999999</code> hoặc gắn tham số rác ngẫu nhiên (<code>?v=918273</code>). Mọi yêu cầu đều trượt Redis, tìm không thấy trong PostgreSQL, chẳng ghi gì vào Redis rồi lặp lại — biến bộ đệm thành ống dẫn trong suốt đánh thẳng xuống CSDL trong khi bảng điều khiển tỉ lệ trúng gần như không báo động. Cách phòng nhiều lớp: (1) kiểm tra định dạng/biên độ ID trước khi chạm Redis hay CSDL, (2) đệm dấu hiệu rỗng TTL ngắn (<code>"__NULL__"</code>, 30–60 giây) cho ID thiếu hợp lệ, (3) bỏ qua tham số query lạ khi ghép khoá bộ đệm, (4) đặt giới hạn tần suất theo IP (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Bài 3.5</a>), và (5) đặt thêm bộ lọc Bloom (Bloom filter) phía trước nếu gặp lưu lượng tấn công ID ngẫu nhiên.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy theo tỉ lệ trúng ảo (định luật Goodhart) &amp; trả thẳng Promise từ hàm <code>async</code>.</strong> Hai cái bẫy tinh vi rất dễ dính ở bài này. Thứ nhất, thổi phồng tỉ lệ trúng bằng cách kéo dài TTL hay đệm truy vấn 0,4 ms vừa làm tăng dữ liệu ôi vừa tốn RAM mà chẳng cứu nổi CSDL — hãy đặt cảnh báo vào bốn tín hiệu thật: tỉ lệ trượt tăng khi lưu lượng phẳng, <code>evicted_keys &gt; 0</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Chương 9</a>), p99 <code>--latency</code> vọt lên, và <code>blocked_clients == 0</code> nếu có worker chặn. Thứ hai, trong Node.js (Nhiệm vụ 4), nếu một hàm <code>async</code> <code>return</code> thẳng một <code>Promise</code> thì JavaScript tự động <code>await</code> xong Promise đó rồi mới trả về cho bên gọi — hãy bọc promise chạy trễ vào object <code>{ secondDelete }</code> khi bên gọi cần tiếp tục ngay sau lần xoá đầu tiên.</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (mở trước khi kẹt)</summary>
<p>Kiểm tra lại bất biến cốt lõi đằng sau từng lỗi trước khi viết mã:</p>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Một lỗi Redis phải trông y hệt một lần trượt bộ đệm; một dòng thiếu trong CSDL vẫn cần để lại dấu hiệu ngắn hạn trong Redis để lượt thứ hai không đánh xuống CSDL; rắc nhiễu luôn cộng <em>lên trên</em> mức TTL tối thiểu.</li>
  <li><strong>Nhiệm vụ 2:</strong> Không bao giờ chạy <code>FLUSHDB</code> khi phiên đăng nhập dùng chung Redis — hãy đổi số thế hệ trong tiền tố khoá bằng <code>INCR</code>. Với nhãn, hãy hỏi: "điều gì xảy ra nếu tập nhãn hết hạn trước cả trang nó trỏ tới?"</li>
  <li><strong>Nhiệm vụ 3:</strong> Mọi khoá đều cần hạn sống (<code>EX</code>) VÀ mã thông báo chủ sở hữu kiểm tra nguyên tử lúc nhả. Trong XFetch, <code>Math.log(r)</code> với <code>r</code> trong <code>(0, 1)</code> là số âm, nên trừ <code>delta * beta * Math.log(r)</code> đẩy mốc "bây giờ" tiến lên phía trước.</li>
  <li><strong>Nhiệm vụ 4:</strong> Lệnh xoá gọi bao nhiêu lần cũng ra một kết quả (idempotent), còn lệnh ghi giá trị vào đệm thì không. Luôn ghi CSDL trước rồi <code>UNLINK</code> sau. Khi có độ trễ bản sao, hãy điều hướng lượt đọc ngay sau khi ghi của chính người dùng đó về bản chính.</li>
  <li><strong>Nhiệm vụ 5:</strong> Redis không tự tách <code>keyspace_hits</code> theo tiền tố — hàm bọc trong ứng dụng phải tự đếm theo từng tên bộ đệm và đo thời gian bằng <code>performance.now()</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Lệnh Redis và tham số ioredis chính xác</summary>
<ul>
  <li><strong>Nhiệm vụ 1 (ioredis):</strong> <code>await redis.set(key, '__NULL__', 'EX', 30)</code> và <code>ttl = baseSec + Math.floor(Math.random() * (Math.ceil(baseSec * 0.2) + 1))</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> <code>await redis.unlink(...members, tagKey)</code> xoá mọi trang gắn nhãn cùng tập nhãn trong đúng một lệnh; <code>redis.scan(cursor, 'MATCH', pattern, 'COUNT', 200)</code> lặp tới khi <code>cursor === '0'</code>; kiểm tra RESP3 tracking bằng <code>redis-cli -3</code> với <code>CLIENT TRACKING ON</code> + <code>CLIENT TRACKINGINFO</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Giành khoá bằng <code>await redis.set(lockKey, token, 'EX', 10, 'NX')</code>; kẻ thua thăm dò lặp tối đa 10 lần (ngủ 20 ms rồi đọc lại <code>redis.get(key)</code>, tổng ~200 ms) rồi mới fallback về <code>loader()</code>; nhả khoá bằng <code>await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token)</code>. Trong SWR, lưu <code>{ value, staleAt: Date.now() + softTtlMs }</code> với hạn vật lý <code>EX hardTtlSec</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Bọc promise xoá lần hai vào <code>return { secondDelete }</code> để <code>await writeAndDelayedDoubleDelete(...)</code> quay lại ngay sau lần <code>UNLINK</code> đầu tiên.</li>
  <li><strong>Nhiệm vụ 5:</strong> Tách <code>INFO keyspace</code> bằng regex <code>/db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/</code>; sau khi gieo hash 120.000 trường, gọi <code>SLOWLOG RESET</code>, <code>LATENCY RESET</code>, <code>CONFIG SET slowlog-log-slower-than 100</code> (100 &mu;s) và <code>CONFIG SET latency-monitor-threshold 1</code> (1 ms) ngay trước lệnh <code>HGETALL</code>; rồi đọc <code>SLOWLOG GET 3</code> và <code>LATENCY LATEST</code> (nếu <code>SLOWLOG LEN</code> vẫn bằng <code>0</code> thì tăng lên 200.000 trường).</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Danh sách gần lời giải cho Nhiệm vụ 6 (Kiểm toán PR)</summary>
<ul>
  <li><strong>Check 1:</strong> Bọc <code>redis.get</code> và <code>redis.set</code> trong <code>try/catch</code>; gặp <code>raw === '__NULL__'</code> trả <code>null</code>; nếu <code>!row</code> gọi <code>redis.set(key, '__NULL__', 'EX', 30).catch(() =&gt; {})</code>.</li>
  <li><strong>Check 2:</strong> Thay <code>redis.flushdb()</code> bằng <code>redis.incr('labflow:cache:gen')</code>; đổi <code>redis.expire(tagKey, 120)</code> thành <code>900</code> (&gt; <code>600</code>).</li>
  <li><strong>Check 3:</strong> Dùng hằng <code>RELEASE_LOCK_LUA</code> đã khai báo sẵn ở đầu tệp <code>06-incident-pr-audit.mjs</code> (chép từ Nhiệm vụ 3) và thay <code>redis.del(lockKey)</code> bằng <code>redis.eval(RELEASE_LOCK_LUA, 1, lockKey, myToken)</code>.</li>
  <li><strong>Check 4:</strong> Đưa <code>await writePrimary(newBio)</code> lên <em>trước</em> <code>await redis.unlink(...)</code>, rồi thêm <code>await redis.set(&#96;pin:user:&#36;{userId}&#96;, '1', 'EX', 10)</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Cache-aside chuẩn production (suy giảm an toàn, dấu hiệu rỗng, rắc nhiễu hướng lên, tầng DTO, chọn khuôn)</td><td>1.5</td><td><code>01-cache-aside-fixed.mjs</code> thoát 0, mất Redis vẫn trả DTO, <code>dbReads=5</code> với ID thiếu, TTL trong <code>[300..360]</code>, chọn khuôn <code>4/4</code></td></tr>
    <tr><td>Nhiệm vụ 2: Đủ 5 chiến lược đẩy khoá cũ + nhãn danh sách suy ra + RESP3 <code>CLIENT TRACKING</code></td><td>1.5</td><td><code>02-invalidation-fixed.mjs</code> thoát 0, 1 lệnh <code>UNLINK</code> xoá <code>4</code> khoá, giữ nguyên <code>session intact=1</code> sau tăng thế hệ, <code>flags on</code></td></tr>
    <tr><td>Nhiệm vụ 3: Chống giẫm đạp (Single-flight Lua nhả khoá an toàn, XFetch làm mới sớm, Stale-While-Revalidate)</td><td>2</td><td><code>03-stampede-fixed.mjs</code> thoát 0, 60 lượt trượt &rarr; <code>dbQueries=1</code>, Worker 1 nhả trễ trả <code>0</code>, XFetch <code>gen=2</code>, SWR <code>STALE_SERVED</code> &rarr; <code>FRESH</code></td></tr>
    <tr><td>Nhiệm vụ 4: Nhất quán &amp; độ trễ bản sao (ghi-rồi-<code>UNLINK</code>, xoá đôi có trễ, ghim bản chính, hàm chọn chiến lược)</td><td>2</td><td><code>04-consistency-fixed.mjs</code> thoát 0, sau T3 hiện <code>OPEN</code> rồi thành <code>null</code>, tải lại ngay <code>source=primary-pinned</code> không đầu độc đệm, chọn chiến lược <code>4/4</code></td></tr>
    <tr><td>Nhiệm vụ 5: Đo bộ đệm (lấy mẫu 2 lần <code>INFO</code>, kiểm khoá thiếu TTL, <code>Work Avoided</code>, <code>SLOWLOG</code>/<code>LATENCY</code>)</td><td>1.5</td><td><code>05-metrics-slowlog.mjs</code> thoát 0, lật tẩy bộ đệm phòng <code>20%</code>, tìm <code>keysWithoutTTL=2</code>, <code>Cache B</code> thắng, gọi tên <code>hgetall</code> &amp; <code>labflow-api-worker</code></td></tr>
    <tr><td>Nhiệm vụ 6: Kiểm toán PR lúc 2 giờ sáng (sửa sạch 4 lỗi âm thầm)</td><td>1.5</td><td><code>06-incident-pr-audit.mjs</code> chuyển từ <code>0/4 passed</code> sang <code>AUDIT RESULT: 4/4 passed</code> không đụng <code>runAudit()</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 nhiệm vụ chạy kiểm chứng đầy đủ trên Redis 7.4+ cục bộ</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu mã và lập luận của bạn với sáu lời giải đầy đủ dưới đây. Từng tệp đã chạy thật trên máy chủ Redis 8.2.2 độc lập để sinh ra các khung <code>.out</code> ở trên.</p>

<p><strong>1. <code>01-cache-aside-fixed.mjs</code></strong> — Bọc cả đọc lẫn ghi trong <code>try/catch</code> để Redis mãi là phụ thuộc mềm, đệm <code>"__NULL__"</code> 30 giây chặn bot cào ID thiếu, rắc nhiễu hướng lên (+0–20%) tách hạn khoá làm ấm, và đệm thẳng tầng DTO đã lắp xong.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 1: 01-cache-aside-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const NULL_SENTINEL = '__NULL__';

const FAKE_DB = new Map([
  [101, { id: 101, code: 'A101', name: 'IoT Robotics Lab', seats: 30, quotaPerHr: 12 }],
  [102, { id: 102, code: 'B204', name: 'Embedded Systems Lab', seats: 24, quotaPerHr: 10 }],
]);

let dbReads = 0;
async function loadRoomDto(id) {
  dbReads++;
  await new Promise((r) =&gt; setTimeout(r, 4));
  const row = FAKE_DB.get(id);
  if (!row) return null;
  await new Promise((r) =&gt; setTimeout(r, 35));
  return { ...row, summary: &#96;&#36;{row.code} - &#36;{row.name} (&#36;{row.seats} seats)&#96; };
}

function ttlWithJitter(baseSec) {
  const spread = Math.max(1, Math.ceil(baseSec * 0.2));
  return baseSec + Math.floor(Math.random() * (spread + 1));
}

async function getRoomDtoSafe(redis, id, baseTtl = 300) {
  const key = &#96;labflow:room:dto:&#36;{id}&#96;;
  let raw = null;
  try { raw = await redis.get(key); } catch { raw = null; }

  if (raw === NULL_SENTINEL) return null;
  if (raw !== null) return JSON.parse(raw);

  const dto = await loadRoomDto(id);
  if (dto === null) {
    try { await redis.set(key, NULL_SENTINEL, 'EX', 30); } catch {}
    return null;
  }
  try { await redis.set(key, JSON.stringify(dto), 'EX', ttlWithJitter(baseTtl)); } catch {}
  return dto;
}

function chooseCachePattern({ lossAcceptable = false, staleUnacceptable = false, manyCallSitesNeedUniformPolicy = false } = {}) {
  if (lossAcceptable) return 'write-behind';
  if (staleUnacceptable) return 'write-through';
  if (manyCallSitesNeedUniformPolicy) return 'read-through';
  return 'cache-aside';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Fix 1: Graceful degradation when Redis is down ===');
    const deadRedis = new Redis({ host: '127.0.0.1', port: PORT + 25, maxRetriesPerRequest: 0, enableOfflineQueue: false, retryStrategy: () =&gt; null });
    deadRedis.on('error', () =&gt; {});
    try {
      const degraded = await getRoomDtoSafe(deadRedis, 101);
      console.log(&#96;Redis down -&gt; degraded cleanly to DB: "&#36;{degraded.summary}"&#96;);
    } finally { deadRedis.disconnect(); }

    console.log('&#92;n=== Fix 2: Null-sentinel caching blocks penetration ===');
    dbReads = 0;
    for (let round = 0; round &lt; 3; round++) {
      for (let id = 999001; id &lt;= 999005; id++) await getRoomDtoSafe(redis, id);
    }
    const sentinelVal = await redis.get('labflow:room:dto:999001');
    const sentinelTtl = await redis.ttl('labflow:room:dto:999001');
    console.log(&#96;15 requests for 5 missing IDs -&gt; dbReads=&#36;{dbReads} (sentinel="&#36;{sentinelVal}", ttl=&#36;{sentinelTtl}s)&#96;);

    console.log('&#92;n=== Fix 3: Upward TTL jitter + Cache warming ===');
    const ttls = [];
    for (let i = 1; i &lt;= 10; i++) {
      await redis.set(&#96;labflow:warm:&#36;{i}&#96;, JSON.stringify({ id: i }), 'EX', ttlWithJitter(300));
      ttls.push(await redis.ttl(&#96;labflow:warm:&#36;{i}&#96;));
    }
    console.log(&#96;10 warmed keys TTLs: min=&#36;{Math.min(...ttls)}s, max=&#36;{Math.max(...ttls)}s, distinct=&#36;{new Set(ttls).size} (all in [300..360])&#96;);

    console.log('&#92;n=== Fix 4: DTO-layer caching + Pattern decision matrix ===');
    dbReads = 0;
    const tMiss0 = performance.now();
    const first = await getRoomDtoSafe(redis, 101);
    const missMs = (performance.now() - tMiss0).toFixed(1);
    const tHit0 = performance.now();
    const second = await getRoomDtoSafe(redis, 101);
    const hitMs = (performance.now() - tHit0).toFixed(2);
    console.log(&#96;DTO MISS: &#36;{missMs} ms | DTO HIT: &#36;{hitMs} ms | dbReads=&#36;{dbReads} | same=&#36;{first.summary === second.summary}&#96;);

    const cases = [
      { name: 'Lab room detail page', opts: {}, expected: 'cache-aside' },
      { name: 'Shared catalog across 12 services', opts: { manyCallSitesNeedUniformPolicy: true }, expected: 'read-through' },
      { name: 'Equipment deposit fee &amp; access role', opts: { staleUnacceptable: true }, expected: 'write-through' },
      { name: 'Room view counter &amp; last-seen ping', opts: { lossAcceptable: true }, expected: 'write-behind' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseCachePattern(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Pattern selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>2. <code>02-invalidation-fixed.mjs</code></strong> — Kết hợp lưới đỡ TTL với <code>UNLINK</code> không chặn, dùng <code>INCR</code> vô hiệu hoá cả nhóm/không gian tên trong <code>O(1)</code> mà không đụng tới phiên đăng nhập, giữ TTL nhãn &gt; TTL trang kèm một lệnh <code>UNLINK</code> nhiều khoá, và kiểm chứng RESP3 <code>CLIENT TRACKING</code>.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 2: 02-invalidation-fixed.mjs
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function invalidateByTag(redis, tagKey) {
  const members = await redis.smembers(tagKey);
  if (members.length === 0) return 0;
  return redis.unlink(...members, tagKey);
}

async function scanGenerationKeys(redis, gen) {
  const pattern = &#96;labflow:cache:g&#36;{gen}:*&#96;;
  const found = [];
  let cursor = '0';
  do {
    const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 200);
    cursor = nextCursor;
    found.push(...keys);
  } while (cursor !== '0');
  return found.sort();
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Strategy 1 &amp; 2: TTL safety net + UNLINK on write ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 30 }), 'EX', 300);
    const ttlBefore = await redis.ttl('labflow:room:42');
    const unlinked = await redis.unlink('labflow:room:42');
    console.log(&#96;room:42 ttlBefore=&#36;{ttlBefore}s -&gt; UNLINK removed=&#36;{unlinked}, exists=&#36;{await redis.exists('labflow:room:42')}&#96;);

    console.log('&#92;n=== Strategy 3: Versioned keys (O(1) group invalidation via INCR) ===');
    await redis.set('labflow:building:A:v', '7');
    await redis.set('labflow:building:A:v7:page:1', JSON.stringify([{ id: 42, seats: 30 }]), 'EX', 600);
    const newVer = await redis.incr('labflow:building:A:v');
    console.log(&#96;INCR building:A:v -&gt; v&#36;{newVer} | new key=&#36;{await redis.get(&#96;labflow:building:A:v&#36;{newVer}:page:1&#96;)} (miss -&gt; reloads fresh) | orphan v7 exists=&#36;{await redis.exists('labflow:building:A:v7:page:1')} (self-expires in &#36;{await redis.ttl('labflow:building:A:v7:page:1')}s)&#96;);

    console.log('&#92;n=== Strategy 4: Surrogate-key tags for irregular derived pages ===');
    const pages = ['labflow:page:home', 'labflow:building:A:page:1', 'labflow:search:iot:page:1'];
    const tagKey = 'labflow:tag:room:42';
    const pipe = redis.pipeline();
    for (const p of pages) pipe.set(p, JSON.stringify({ room42Seats: 30 }), 'EX', 600);
    pipe.sadd(tagKey, ...pages);
    pipe.expire(tagKey, 900);
    await pipe.exec();
    const tagTtl = await redis.ttl(tagKey);
    const pageTtl = await redis.ttl(pages[0]);
    const removedCount = await invalidateByTag(redis, tagKey);
    console.log(&#96;Tag TTL (&#36;{tagTtl}s) &gt; Page TTL (&#36;{pageTtl}s) -&gt; single UNLINK removed=&#36;{removedCount}, remaining=&#36;{await redis.exists(...pages, tagKey)}&#96;);

    console.log('&#92;n=== Strategy 5: Namespace generation bump (safe replacement for FLUSHDB) ===');
    await redis.set('labflow:session:stu1042', JSON.stringify({ userId: 1042 }), 'EX', 3600);
    await redis.set('labflow:rl:login:10.0.0.5', '4', 'EX', 60);
    await redis.set('labflow:cache:gen', '12');
    await redis.set('labflow:cache:g12:room:42', '{"seats":30}', 'EX', 300);
    await redis.set('labflow:cache:g12:room:43', '{"seats":24}', 'EX', 300);
    const nextGen = await redis.incr('labflow:cache:gen');
    const oldKeys = await scanGenerationKeys(redis, 12);
    console.log(&#96;Bumped labflow:cache:gen -&gt; &#36;{nextGen} | session intact=&#36;{await redis.exists('labflow:session:stu1042')} | rateLimit intact=&#36;{await redis.exists('labflow:rl:login:10.0.0.5')}&#96;);
    console.log(&#96;SCAN old gen 12 keys (&#36;{oldKeys.length}): [&#36;{oldKeys.join(', ')}]&#96;);

    console.log('&#92;n=== Bonus (6.2): RESP3 CLIENT TRACKING ON &amp; TRACKINGINFO ===');
    await redis.set('labflow:room:42', JSON.stringify({ id: 42, seats: 18 }), 'EX', 300);
    const cliOut = execFileSync('redis-cli', ['-p', String(PORT), '-3'], {
      input: 'CLIENT TRACKING ON&#92;nGET labflow:room:42&#92;nCLIENT TRACKINGINFO&#92;n',
      encoding: 'utf8',
    }).trim();
    console.log(cliOut);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>3. <code>03-stampede-fixed.mjs</code></strong> — Gom 60 lượt trượt đồng thời xuống còn đúng 1 truy vấn bằng Single-flight <code>SET NX EX</code> + Lua nhả khoá theo token (trả về <code>0</code> khi worker chậm cố xoá khoá của người khác), sau đó thêm XFetch tính lại sớm và SWR cho độ trễ đọc hằng số.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 3: 03-stampede-fixed.mjs
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

let dbQueries = 0;
async function expensiveHomepageQuery() {
  dbQueries++;
  await new Promise((r) =&gt; setTimeout(r, 40));
  return { featuredRooms: ['A101', 'B204', 'C305'], gen: dbQueries };
}

function jitter(baseSec) {
  return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2)));
}

async function getWithSingleFlight(redis, key, loader, ttlSec = 60) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);

  const lockKey = &#96;lock:&#36;{key}&#96;;
  const token = crypto.randomUUID();
  const got = await redis.set(lockKey, token, 'EX', 10, 'NX');
  if (!got) {
    // Thăm dò lặp tối đa 10 lần (mỗi lần 20 ms, tổng ~200 ms) rồi mới fallback về loader()
    for (let attempt = 0; attempt &lt; 10; attempt++) {
      await new Promise((r) =&gt; setTimeout(r, 20));
      const retryHit = await redis.get(key);
      if (retryHit !== null) return JSON.parse(retryHit);
    }
    return loader();
  }
  try {
    const value = await loader();
    await redis.set(key, JSON.stringify(value), 'EX', jitter(ttlSec));
    return value;
  } finally {
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token);
  }
}

async function getWithXFetch(redis, key, loader, ttlSec = 2, beta = 1.0, randFn = Math.random) {
  const raw = await redis.get(key);
  const now = Date.now();
  if (raw !== null) {
    const { value, delta, expiry } = JSON.parse(raw);
    const early = now - delta * beta * Math.log(Math.max(1e-9, randFn()));
    if (early &lt; expiry) return { value, refreshed: false };
  }
  const t0 = performance.now();
  const value = await loader();
  const delta = Math.max(1, Math.round(performance.now() - t0));
  await redis.set(key, JSON.stringify({ value, delta, expiry: Date.now() + ttlSec * 1000 }), 'EX', ttlSec + 1);
  return { value, refreshed: true, delta };
}

async function getWithSWR(redis, key, loader, softTtlMs = 120, hardTtlSec = 60) {
  const raw = await redis.get(key);
  const now = Date.now();
  if (raw !== null) {
    const { value, staleAt } = JSON.parse(raw);
    if (now &lt; staleAt) return { value, status: 'FRESH', refreshPromise: null };
    const lockKey = &#96;refresh:&#36;{key}&#96;;
    const token = crypto.randomUUID();
    const got = await redis.set(lockKey, token, 'EX', 10, 'NX');
    let refreshPromise = null;
    if (got) {
      refreshPromise = (async () =&gt; {
        try {
          const fresh = await loader();
          await redis.set(key, JSON.stringify({ value: fresh, staleAt: Date.now() + softTtlMs }), 'EX', hardTtlSec);
        } finally {
          await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).catch(() =&gt; {});
        }
      })();
    }
    return { value, status: 'STALE_SERVED', refreshPromise };
  }
  const fresh = await loader();
  await redis.set(key, JSON.stringify({ value: fresh, staleAt: Date.now() + softTtlMs }), 'EX', hardTtlSec);
  return { value: fresh, status: 'COLD_MISS', refreshPromise: null };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Fix 1: Single-flight lock collapses 60 misses into 1 DB query ===');
    dbQueries = 0;
    const t0 = performance.now();
    const results = await Promise.all(Array.from({ length: 60 }, () =&gt; getWithSingleFlight(redis, 'labflow:hot:homepage', expensiveHomepageQuery)));
    console.log(&#96;60 concurrent requests -&gt; dbQueries=&#36;{dbQueries} (down from 60!), all got gen=&#36;{results[0].gen} in &#36;{(performance.now() - t0).toFixed(1)} ms&#96;);

    console.log('&#92;n=== Fix 2: Token-checked Lua release protects Worker 2&#92;'s lock ===');
    const lockKey = 'lock:labflow:safe-demo';
    await redis.set(lockKey, 'worker-1-token', 'PX', 100, 'NX');
    await new Promise((r) =&gt; setTimeout(r, 120));
    await redis.set(lockKey, 'worker-2-token', 'PX', 5000, 'NX');
    const w1Released = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-1-token');
    const ownerStillW2 = await redis.get(lockKey);
    const w2Released = await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, 'worker-2-token');
    console.log(&#96;Late Worker 1 Lua release -&gt; &#36;{w1Released} | owner still="&#36;{ownerStillW2}" | Worker 2 Lua release -&gt; &#36;{w2Released}&#96;);

    console.log('&#92;n=== Fix 3: XFetch probabilistic early recomputation ===');
    dbQueries = 1;
    const xfKey = 'labflow:xfetch:homepage';
    await redis.set(xfKey, JSON.stringify({ value: { gen: 1 }, delta: 80, expiry: Date.now() + 200 }), 'EX', 10);
    const rA = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.8);
    const rB = await getWithXFetch(redis, xfKey, expensiveHomepageQuery, 5, 1.0, () =&gt; 0.01);
    console.log(&#96;Reader A (rand=0.80): refreshed=&#36;{rA.refreshed}, gen=&#36;{rA.value.gen}&#96;);
    console.log(&#96;Reader B (rand=0.01): refreshed=&#36;{rB.refreshed}, new gen=&#36;{rB.value.gen} (refreshed BEFORE expiry, dbQueries=&#36;{dbQueries - 1})&#96;);

    console.log('&#92;n=== Fix 4: Stale-While-Revalidate (constant read latency + background refresh) ===');
    dbQueries = 0;
    const swrKey = 'labflow:swr:homepage';
    await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    await new Promise((r) =&gt; setTimeout(r, 130));
    const tSwr0 = performance.now();
    const swrRes = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Stale read returned immediately in &#36;{(performance.now() - tSwr0).toFixed(2)} ms -&gt; status=&#36;{swrRes.status}, served gen=&#36;{swrRes.value.gen}&#96;);
    if (swrRes.refreshPromise) await swrRes.refreshPromise;
    const afterRefresh = await getWithSWR(redis, swrKey, expensiveHomepageQuery, 100, 60);
    console.log(&#96;Next read after background refresh -&gt; status=&#36;{afterRefresh.status}, gen=&#36;{afterRefresh.value.gen}, hardTTL=&#36;{await redis.ttl(swrKey)}s&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>4. <code>04-consistency-fixed.mjs</code></strong> — Dùng ghi-rồi-<code>UNLINK</code> gọi nhiều lần không lệch, bắt bên đọc chậm T0&rarr;T3 bằng xoá đôi có trễ (bọc <code>secondDelete</code> trong object để <code>await</code> quay lại ngay sau lần xoá đầu), ghim người vừa ghi vào bản chính bằng <code>pin:user:&lt;id&gt;</code>, và cài quy tắc chọn chiến lược thực dụng của Bài 6.4.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 4: 04-consistency-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

async function writeAndDelayedDoubleDelete(redis, key, updateDbFn, delayMs = 70) {
  await updateDbFn();
  await redis.unlink(key).catch(() =&gt; {});
  const secondDelete = new Promise((resolve) =&gt; {
    setTimeout(async () =&gt; {
      await redis.unlink(key).catch(() =&gt; {});
      resolve();
    }, delayMs);
  });
  return { secondDelete };
}

async function updateBioAndPin(redis, userId, newBio, writePrimaryFn) {
  await writePrimaryFn(newBio);
  await redis.unlink(&#96;labflow:profile:&#36;{userId}&#96;).catch(() =&gt; {});
  await redis.set(&#96;pin:user:&#36;{userId}&#96;, '1', 'EX', 10);
}

async function readBioSafe(redis, userId, readPrimaryFn, readReplicaFn) {
  const key = &#96;labflow:profile:&#36;{userId}&#96;;
  if ((await redis.exists(&#96;pin:user:&#36;{userId}&#96;)) === 1) {
    return { bio: await readPrimaryFn(), source: 'primary-pinned' };
  }
  const hit = await redis.get(key);
  if (hit !== null) return { bio: hit, source: 'cache' };
  return { bio: await readReplicaFn(), source: 'replica-no-cache' };
}

function chooseConsistencyStrategy({ strongConsistencyRequired = false, manyUncontrolledWriters = false, hasReadReplica = false, userSeesOwnWrite = false } = {}) {
  if (strongConsistencyRequired) return 'dont-cache';
  if (manyUncontrolledWriters) return 'cdc-debezium';
  if (hasReadReplica &amp;&amp; userSeesOwnWrite) return 'primary-pin+write-then-unlink';
  return 'write-then-unlink+ttl';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!

    console.log('=== Fix 1: Concurrent writers with write-then-UNLINK (no stale overwrite) ===');
    let dbQuota = 10;
    const k1 = 'labflow:quota:room42';
    await redis.set(k1, '10', 'EX', 300);
    await Promise.all([
      (async () =&gt; { dbQuota = 12; await new Promise((r) =&gt; setTimeout(r, 35)); await redis.unlink(k1); })(),
      (async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 10)); dbQuota = 20; await redis.unlink(k1); })(),
    ]);
    await redis.set(k1, (await redis.get(k1)) ?? String(dbQuota), 'EX', 300);
    console.log(&#96;DB quota=&#36;{dbQuota}, cache after next read=&#36;{await redis.get(k1)} (consistent!)&#96;);

    console.log('&#92;n=== Fix 2: Delayed double UNLINK catches T0-&gt;T3 slow reader ===');
    let dbStatus = 'OPEN', secondDeletePromise;
    const k2 = 'labflow:status:room42';
    await Promise.all([
      (async () =&gt; {
        if ((await redis.get(k2)) === null) {
          const snapshot = dbStatus;
          await new Promise((r) =&gt; setTimeout(r, 35));
          await redis.set(k2, snapshot, 'EX', 300);
        }
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        const res = await writeAndDelayedDoubleDelete(redis, k2, async () =&gt; { dbStatus = 'MAINTENANCE'; }, 70);
        secondDeletePromise = res.secondDelete;
      })(),
    ]);
    console.log(&#96;Right after T3 (before 2nd UNLINK): cache=&#36;{await redis.get(k2)}&#96;);
    await secondDeletePromise;
    console.log(&#96;After delayed 2nd UNLINK:           cache=&#36;{await redis.get(k2)} (stale write-back evicted -&gt; next read gets "&#36;{dbStatus}")&#96;);

    console.log('&#92;n=== Fix 3: Primary pinning fixes Read-Your-Own-Writes under replica lag ===');
    let primaryBio = 'Old bio', replicaBio = 'Old bio';
    await updateBioAndPin(redis, 1042, 'SWP391 Backend Lead', async (bio) =&gt; {
      primaryBio = bio;
      setTimeout(() =&gt; { replicaBio = bio; }, 60);
    });
    const immediateRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;Immediate reload -&gt; bio="&#36;{immediateRead.bio}", source=&#36;{immediateRead.source}, cache=&#36;{await redis.get('labflow:profile:1042')} (NOT poisoned!)&#96;);
    await new Promise((r) =&gt; setTimeout(r, 80));
    await redis.unlink('pin:user:1042');
    const laterRead = await readBioSafe(redis, 1042, async () =&gt; primaryBio, async () =&gt; replicaBio);
    console.log(&#96;After replica caught up -&gt; bio="&#36;{laterRead.bio}", source=&#36;{laterRead.source}&#96;);

    console.log('&#92;n=== Fix 4: Consistency strategy decision matrix ===');
    const cases = [
      { name: 'Room reservation seat lock / balance', opts: { strongConsistencyRequired: true }, expected: 'dont-cache' },
      { name: 'Lab room description (60s stale OK)', opts: {}, expected: 'write-then-unlink+ttl' },
      { name: 'Student profile edit with read replica', opts: { hasReadReplica: true, userSeesOwnWrite: true }, expected: 'primary-pin+write-then-unlink' },
      { name: 'Catalog updated by app + admin SQL + ETL', opts: { manyUncontrolledWriters: true }, expected: 'cdc-debezium' },
    ];
    let matched = 0;
    for (const c of cases) {
      const got = chooseConsistencyStrategy(c.opts);
      if (got === c.expected) matched++;
      console.log(&#96;  [&#36;{got === c.expected ? 'OK' : 'FAIL'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;Strategy selector matched: &#36;{matched}/&#36;{cases.length}&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>5. <code>05-metrics-slowlog.mjs</code></strong> — Lấy mẫu <code>INFO stats</code> hai lần để có hiệu thật, kiểm toán <code>INFO keyspace</code> bắt khoá không TTL, gắn đo đạc theo tên bộ đệm + <code>Work Avoided</code>, và chỉ điểm lệnh <code>HGETALL</code> chặn bằng <code>SLOWLOG</code>, <code>INFO commandstats</code> và <code>LATENCY LATEST</code>.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 5: 05-metrics-slowlog.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6390);

function parseInfoFields(infoText, fieldNames) {
  const out = {};
  const wanted = new Set(fieldNames);
  for (const line of infoText.split('&#92;r&#92;n')) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt;= 0 &amp;&amp; wanted.has(line.slice(0, idx))) out[line.slice(0, idx)] = Number(line.slice(idx + 1));
  }
  return out;
}

function parseKeyspaceDb0(keyspaceText) {
  const m = keyspaceText.match(/db0:keys=(&#92;d+),expires=(&#92;d+),avg_ttl=(&#92;d+)/);
  if (!m) return { keys: 0, expires: 0, avgTtl: 0, noTtl: 0 };
  return { keys: Number(m[1]), expires: Number(m[2]), avgTtl: Number(m[3]), noTtl: Number(m[1]) - Number(m[2]) };
}

function createCacheMetrics() {
  const stats = new Map();
  const ensure = (n) =&gt; { if (!stats.has(n)) stats.set(n, { hits: 0, misses: 0, hitMsTotal: 0, missMsTotal: 0 }); return stats.get(n); };
  return {
    recordHit(name, ms) { const s = ensure(name); s.hits++; s.hitMsTotal += ms; },
    recordMiss(name, ms) { const s = ensure(name); s.misses++; s.missMsTotal += ms; },
    summary(name) {
      const s = ensure(name);
      const total = s.hits + s.misses;
      const avgHitMs = s.hits ? s.hitMsTotal / s.hits : 0;
      const avgMissMs = s.misses ? s.missMsTotal / s.misses : 0;
      return {
        hits: s.hits,
        misses: s.misses,
        hitRatePct: Number((total ? (s.hits / total) * 100 : 0).toFixed(1)),
        avgHitMs: Number(avgHitMs.toFixed(2)),
        avgMissMs: Number(avgMissMs.toFixed(2)),
        workAvoidedMs: Number(Math.max(0, s.hits * (avgMissMs - avgHitMs)).toFixed(1)),
      };
    },
  };
}

async function cached(redis, metrics, name, key, loader, ttlSec = 120) {
  const t0 = performance.now();
  let raw = null;
  try { raw = await redis.get(key); } catch { raw = null; }
  if (raw === null) {
    const value = await loader();
    metrics.recordMiss(name, performance.now() - t0);
    const jittered = ttlSec + Math.floor(Math.random() * Math.max(1, Math.ceil(ttlSec * 0.2)));
    await redis.set(key, JSON.stringify(value), 'EX', jittered).catch(() =&gt; {});
    return value;
  }
  metrics.recordHit(name, performance.now() - t0);
  return JSON.parse(raw);
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb(); // CẢNH BÁO: xoá sạch DB đang nối — chỉ chạy trên container lab6-redis (cổng 6390)!
    await redis.call('CLIENT', 'SETNAME', 'labflow-api-worker');

    await redis.set('labflow:leaked:temp1', 'orphan');
    await redis.set('labflow:leaked:temp2', 'orphan');
    for (let i = 1; i &lt;= 50; i++) await redis.set(&#96;labflow:sess:&#36;{i}&#96;, JSON.stringify({ uid: i }), 'EX', 3600);

    const s1 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const metrics = createCacheMetrics();
    for (let i = 0; i &lt; 400; i++) {
      const id = (i % 50) + 1;
      await cached(redis, metrics, 'session', &#96;labflow:sess:&#36;{id}&#96;, async () =&gt; ({ uid: id }), 3600);
    }
    await cached(redis, metrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    const roomMetrics = createCacheMetrics();
    for (let i = 1; i &lt;= 20; i++) await cached(redis, roomMetrics, 'room-detail', 'labflow:room:1', async () =&gt; ({ id: 1 }), 120);
    for (let i = 100; i &lt; 180; i++) {
      await cached(redis, roomMetrics, 'room-detail', &#96;labflow:room:&#36;{i}&#96;, async () =&gt; { await new Promise((r) =&gt; setTimeout(r, 2)); return { id: i }; }, 120);
    }

    const s2 = parseInfoFields(await redis.info('stats'), ['keyspace_hits', 'keyspace_misses', 'expired_keys', 'evicted_keys']);
    const dHits = s2.keyspace_hits - s1.keyspace_hits, dMisses = s2.keyspace_misses - s1.keyspace_misses;
    const ks = parseKeyspaceDb0(await redis.info('keyspace'));
    console.log('=== Step 1 &amp; 2: Global INFO stats lies vs Per-cache metrics ===');
    console.log(&#96;Global INFO delta: hits=&#36;{dHits}, misses=&#36;{dMisses}, globalHitRate=&#36;{((dHits / (dHits + dMisses)) * 100).toFixed(1)}%, evicted_keys=&#36;{s2.evicted_keys}&#96;);
    console.log(&#96;Per-cache -&gt; session:     &#36;{JSON.stringify(metrics.summary('session'))}&#96;);
    console.log(&#96;Per-cache -&gt; room-detail: &#36;{JSON.stringify(roomMetrics.summary('room-detail'))}&#96;);
    console.log(&#96;INFO keyspace db0: keys=&#36;{ks.keys}, expires=&#36;{ks.expires}, keysWithoutTTL=&#36;{ks.noTtl} (spot the 2 leaked keys!)&#96;);

    console.log('&#92;n=== Step 3: Work Avoided proves 60% hit rate (slow query) &gt;&gt; 99% hit rate (fast query) ===');
    const waMetrics = createCacheMetrics();
    for (let i = 0; i &lt; 99; i++) waMetrics.recordHit('fast-lookup-A', 0.3);
    waMetrics.recordMiss('fast-lookup-A', 0.5);
    for (let i = 0; i &lt; 60; i++) waMetrics.recordHit('heavy-report-B', 0.4);
    for (let i = 0; i &lt; 40; i++) waMetrics.recordMiss('heavy-report-B', 120.0);
    const sumA = waMetrics.summary('fast-lookup-A'), sumB = waMetrics.summary('heavy-report-B');
    console.log(&#96;Cache A (99% on 0.5ms):   hitRate=&#36;{sumA.hitRatePct}%, workAvoided=&#36;{sumA.workAvoidedMs} ms&#96;);
    console.log(&#96;Cache B (60% on 120ms):   hitRate=&#36;{sumB.hitRatePct}%, workAvoided=&#36;{sumB.workAvoidedMs} ms&#96;);
    console.log(&#96;Winner by Work Avoided:   &#36;{sumB.workAvoidedMs &gt; sumA.workAvoidedMs ? 'Cache B' : 'Cache A'} (&#36;{(sumB.workAvoidedMs / sumA.workAvoidedMs).toFixed(0)}x more DB time saved!)&#96;);

    console.log('&#92;n=== Step 4: Diagnose a slow command via SLOWLOG, INFO commandstats &amp; LATENCY LATEST ===');
    const bigHash = 'labflow:legacy:big_audit';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 120_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) args.push(&#96;k&#36;{j}&#96;, &#96;v&#36;{j}&#96;);
      pipe.hset(bigHash, ...args);
    }
    await pipe.exec();
    await redis.call('SLOWLOG', 'RESET');
    await redis.call('LATENCY', 'RESET');
    await redis.call('CONFIG', 'SET', 'slowlog-log-slower-than', '100');
    await redis.call('CONFIG', 'SET', 'latency-monitor-threshold', '1');
    await redis.hgetall(bigHash);

    console.log(&#96;SLOWLOG LEN: &#36;{await redis.call('SLOWLOG', 'LEN')}&#96;);
    for (const [id, , durationUs, cmdArgs, clientAddr, clientName] of await redis.call('SLOWLOG', 'GET', '3')) {
      console.log(&#96;  entry#&#36;{id}: &#36;{(durationUs / 1000).toFixed(2)} ms (&#36;{durationUs} us) | cmd="&#36;{cmdArgs.slice(0, 3).join(' ')}" | client="&#36;{clientName || clientAddr}"&#96;);
    }
    const cmdStats = (await redis.info('commandstats')).split('&#92;r&#92;n');
    console.log(&#96;commandstats -&gt; &#36;{cmdStats.find((l) =&gt; l.startsWith('cmdstat_get:'))}&#96;);
    console.log(&#96;commandstats -&gt; &#36;{cmdStats.find((l) =&gt; l.startsWith('cmdstat_hgetall:'))}&#96;);
    const latencyLatest = await redis.call('LATENCY', 'LATEST');
    console.log(&#96;LATENCY LATEST events: &#36;{latencyLatest.map((e) =&gt; &#96;&#36;{e[0]}(latest=&#36;{e[2]}ms,max=&#36;{e[3]}ms)&#96;).join(', ')}&#96;);
  } finally { await redis.quit(); }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>6. <code>06-incident-pr-audit-fixed.mjs</code></strong> — Sửa sạch bốn lỗi PR tại chỗ: <code>try/catch</code> suy giảm + dấu hiệu rỗng, <code>INCR</code> đổi thế hệ + TTL nhãn &gt; TTL trang, Lua nhả khoá kiểm token nguyên tử, và ghi-CSDL-trước-<code>UNLINK</code>-sau + ghim bản chính.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 6: 06-incident-pr-audit-fixed.mjs (4 hàm đã sửa)
const NULL_SENTINEL = '__NULL__';
const RELEASE_LOCK_LUA = &#96;
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  else
    return 0
  end
&#96;;

async function getEquipment(redis, id, dbLoad) {
  const key = &#96;labflow:eq:&#36;{id}&#96;;
  let raw = null;
  try { raw = await redis.get(key); } catch { raw = null; }
  if (raw === NULL_SENTINEL) return null;
  if (raw !== null) return JSON.parse(raw);

  const row = await dbLoad(id);
  if (!row) {
    await redis.set(key, NULL_SENTINEL, 'EX', 30).catch(() =&gt; {});
    return null;
  }
  const ttl = 300 + Math.floor(Math.random() * 61);
  await redis.set(key, JSON.stringify(row), 'EX', ttl).catch(() =&gt; {});
  return row;
}

async function flushCatalogCache(redis) {
  return redis.incr('labflow:cache:gen');
}

async function cacheTaggedPage(redis, pageKey, tagKey, payload) {
  await redis.set(pageKey, JSON.stringify(payload), 'EX', 600);
  await redis.sadd(tagKey, pageKey);
  await redis.expire(tagKey, 900);
}

async function releaseLock(redis, lockKey, myToken) {
  return redis.eval(RELEASE_LOCK_LUA, 1, lockKey, myToken);
}

async function updateStudentBio(redis, userId, newBio, writePrimary) {
  await writePrimary(newBio);
  await redis.unlink(&#96;labflow:bio:&#36;{userId}&#96;).catch(() =&gt; {});
  await redis.set(&#96;pin:user:&#36;{userId}&#96;, '1', 'EX', 10).catch(() =&gt; {});
}</code></pre>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Chặn trần tập nhãn + chuyển sang bộ đếm thế hệ:</strong> Ở Nhiệm vụ 2, chặn trần mỗi tập nhãn ở 500 phần tử bằng <code>SCARD</code> trước khi <code>SADD</code>. Khi một phòng phổ biến vượt 500 trang gắn nhãn, ngừng ghi thêm vào set và chuyển sang tăng bộ đếm thế hệ thô theo toà nhà (<code>INCR labflow:building:A:gen</code>) để <code>SMEMBERS</code> không bao giờ biến thành lệnh <code>O(10.000)</code> chặn máy chủ. <em>Đạt khi:</em> thêm 600 trang mà <code>SCARD &lt;= 500</code> và thao tác vô hiệu hoá vẫn làm mới mọi trang suy ra.</li>
  <li><strong>Single-flight hai tầng (trong tiến trình Node + khoá Redis):</strong> Kết hợp một <code>Map&lt;string, Promise&gt;</code> trong RAM của Node (gom các lượt trượt đồng thời bên trong cùng một tiến trình Express mà không tốn lệnh khoá Redis) với khoá <code>SET NX EX</code> ở Nhiệm vụ 3 (gom giữa nhiều bản sao Node khác nhau). <em>Đạt khi:</em> 200 yêu cầu đồng thời chia trên 2 thực thể Node giả lập chỉ bắn 1 truy vấn CSDL và tối đa 2 lệnh giành khoá Redis thay vì 200.</li>
  <li><strong>Ghi bộ đệm chốt bằng phiên bản đơn điệu (xem trước Chương 7):</strong> Thay xoá đôi có trễ ở Nhiệm vụ 4 bằng một script Lua ngắn lưu <code>{ v: rowVersion, data }</code> và từ chối ghi đè vào Redis nếu <code>v</code> đang lưu đã &gt;= <code>v</code> mới gửi tới — triệt tiêu sạch cuộc đua bên đọc chậm T0&rarr;T3. <em>Đạt khi:</em> ghi <code>v=2</code> rồi gửi trễ <code>v=1</code> vẫn giữ nguyên <code>v=2</code> trong Redis.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Ứng với việc gì khi đi làm:</strong> Gần như mọi ticket thực tập sinh hoặc junior backend kiểu "API này chậm quá, gắn Redis cache vào đi" thực chất đều kiểm xem bạn có nhớ những phần nằm ngoài 5 dòng chạy đẹp hay không: suy giảm an toàn khi Redis tắt, vô hiệu hoá được bộ đệm danh sách suy ra, chống giẫm đạp cho khoá nóng, giữ nhất quán đọc-thấy-cái-mình-vừa-ghi, và chứng minh bằng số liệu rằng bộ đệm thật sự giảm tải cho CSDL.</p>
<ul>
  <li><strong>Câu phỏng vấn 1: "Đội mình mới thêm Redis cache cho trang sản phẩm, giờ hễ Redis khởi động lại 15 giây là web lỗi 500 hàng loạt. Tại sao và sửa thế nào?"</strong><br><strong>Trả lời mẫu:</strong> Cache-aside chỉ suy giảm an toàn khi mọi lệnh Redis đều nằm trong <code>try/catch</code> kèm thời gian chờ ngắn để một Redis mất kết nối được coi như trượt bộ đệm. Thiếu nó, bạn đã biến bộ đệm tuỳ chọn thành điểm hỏng đơn lẻ (single point of failure) — và để CSDL không sập khi hứng tải rơi về, hãy đặt thêm cầu dao ngắt mạch (circuit breaker) ngắn cùng giới hạn bể kết nối.</li>
  <li><strong>Câu phỏng vấn 2: "Khoá trang chủ cứ 5 phút hết hạn một lần và 5 phút một lần CPU PostgreSQL lại nhảy vọt. Đồng đội đề xuất thêm rắc nhiễu TTL. Cách đó có chữa được không?"</strong><br><strong>Trả lời mẫu:</strong> Không. Rắc nhiễu chỉ rải hạn của <em>nhiều</em> khoá khác nhau (chữa hết hạn đồng loạt). Một khoá nóng duy nhất vẫn chỉ có một mốc hết hạn; tới mốc đó mọi bên đọc đồng thời vẫn trượt cùng nhau. Khoá nóng cần Single-flight (<code>SET NX EX</code> + UUID token + Lua nhả khoá), tính lại sớm XFetch, hoặc Stale-While-Revalidate để không tạo đàn giẫm đạp xuống CSDL.</li>
  <li><strong>Câu phỏng vấn 3: "Bạn quyết định giữ hay bỏ một bộ đệm Redis bằng cách nào — nếu tỉ lệ trúng của nó đang là 98% thì sao?"</strong><br><strong>Trả lời mẫu:</strong> Tỉ lệ trúng thô không mang đơn vị và rất dễ làm đẹp ảo. Trước hết phải tách chỉ số theo từng tên bộ đệm (vì <code>INFO stats</code> toàn máy gộp lẫn phiên đăng nhập). Sau đó tính <strong>Work Avoided (khối việc tránh được)</strong> = số lượt trúng &times; (độ trễ trượt &minus; độ trễ trúng) và soi độ trễ p99 người dùng thấy: bộ đệm 98% cho truy vấn 0,4 ms thêm rắc rối vô hiệu hoá mà gần như chẳng giảm tải CSDL, còn bộ đệm 60% tránh được truy vấn tổng hợp 900 ms có thể đang một mình cứu sống cả dịch vụ.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cache-aside (nạp lười)</span><span class="v">Ứng dụng tự hỏi Redis trước, trượt thì đọc CSDL rồi ghi lại — khuôn mặc định an toàn khi bọc <code>try/catch</code>.</span></div>
  <div class="kv"><span class="k">Null sentinel (dấu hiệu rỗng)</span><span class="v">Giá trị đánh dấu TTL ngắn (vd <code>"__NULL__"</code>) lưu cho ID không tồn tại để chặn tấn công xuyên thủng bộ đệm.</span></div>
  <div class="kv"><span class="k">Surrogate key (nhãn phụ thuộc)</span><span class="v">Một Redis Set nối một thực thể với mọi trang suy ra đã đệm; TTL của nhãn luôn phải dài hơn TTL của trang.</span></div>
  <div class="kv"><span class="k">Namespace generation (thế hệ không gian tên)</span><span class="v">Bộ đếm số nguyên nhỏ gắn trong tên khoá; một lệnh <code>INCR</code> vô hiệu hoá cả bộ đệm trong <code>O(1)</code> mà không đụng phiên đăng nhập.</span></div>
  <div class="kv"><span class="k">Single-flight (một lượt duy nhất)</span><span class="v">Dùng <code>SET lock:... token NX EX</code> + Lua nhả khoá theo token để chỉ một worker tính lại khoá nóng còn người khác chờ ngắn.</span></div>
  <div class="kv"><span class="k">XFetch / SWR (tính lại sớm / phục vụ đồ ôi)</span><span class="v">Làm mới sớm theo xác suất (XFetch) hoặc trả ngay bản hơi cũ trong lúc làm mới nền (SWR) giúp không ai phải chờ.</span></div>
  <div class="kv"><span class="k">Primary pinning (ghim bản chính)</span><span class="v">Chuyển các lượt đọc ngay sau khi ghi của chính người dùng đó về bản chính vài giây để độ trễ bản sao không làm hỏng trải nghiệm.</span></div>
  <div class="kv"><span class="k">Work Avoided (khối việc tránh được)</span><span class="v">Số lượt trúng nhân với chi phí thật tiết kiệm mỗi lượt trượt — thước đo có đơn vị chứng minh bộ đệm đáng tồn tại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hãy mặc định chọn <strong>cache-aside</strong>, nhưng đừng bao giờ đẩy bản 5 dòng lên production: luôn thêm <code>try/catch</code> suy giảm an toàn, đệm dấu hiệu rỗng TTL ngắn, rắc nhiễu TTL hướng lên và đệm ở tầng cao nhất không phụ thuộc người dùng (như DTO đã lắp xong).</li>
  <li>Luôn giữ TTL làm lưới đỡ dưới mọi chiến lược đẩy khoá cũ; ưu tiên <code>UNLINK</code> không chặn hơn <code>DEL</code>, dùng khoá phiên bản hoặc nhãn cho bộ đệm danh sách suy ra, và dùng <code>INCR</code> đổi thế hệ thay cho <code>FLUSHDB</code> hay <code>KEYS *</code>.</li>
  <li>Chọn đúng thuốc chữa giẫm đạp theo nguyên nhân: rắc nhiễu cho hết hạn đồng loạt, làm ấm cho khởi động nguội, và Single-flight (có Lua kiểm token nhả khoá), XFetch hoặc Stale-While-Revalidate cho khoá nóng — kèm đệm dấu hiệu rỗng / bộ lọc Bloom chống xuyên thủng.</li>
  <li>Luôn ghi CSDL <strong>trước</strong> rồi <code>UNLINK</code> bộ đệm <strong>sau</strong>; dùng xoá đôi có trễ hoặc chốt phiên bản cho cuộc đua hiếm T0&rarr;T3 của bên đọc chậm, và ghim người vừa ghi vào bản chính khi hệ thống có bản sao đọc bị trễ.</li>
  <li>Đánh giá bộ đệm bằng <strong>Work Avoided</strong> theo từng bộ đệm và độ trễ p99 người dùng thấy thay vì tỉ lệ trúng toàn máy trong <code>INFO stats</code>, soi <code>INFO keyspace</code> tìm khoá thiếu TTL, và chẩn đoán lệnh chậm bằng <code>SLOWLOG</code> cùng <code>LATENCY LATEST</code> thay vì <code>MONITOR</code>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu lệnh Redis chính thức</span><span class="lc-sub">Cú pháp, độ phức tạp và tham số của SET NX EX, UNLINK, SCAN, INFO, SLOWLOG, LATENCY và CLIENT TRACKING.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu thư viện ioredis</span><span class="lc-sub">Hướng dẫn pipeline, chạy script Lua bằng eval(), cấu hình timeout, offline queue và xử lý lỗi trong Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Chi tiết bộ đo thời gian độ phân giải cao performance.now() và crypto.randomUUID() dùng cho mã khoá và đo độ trễ bộ đệm.</span></span>
</a>
</div>
`,
};
