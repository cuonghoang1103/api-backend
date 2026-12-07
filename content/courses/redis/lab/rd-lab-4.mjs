/**
 * redis — 🧪 Lab 4 — LabFlow queues, sets, sorted sets & geo in Redis / 🧪 Lab 4 — Hàng đợi List, đại số Set, năm khuôn Sorted Set và Geo cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-4.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-4/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 4 — LabFlow queues, sets, sorted sets & geo in Redis|||🧪 Lab 4 — Hàng đợi List, đại số Set, năm khuôn Sorted Set và Geo cho LabFlow",
  slug: "rd-lab-4",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán thực chiến chương 4 trên Redis thật và ioredis: dựng hàng đợi tin cậy BLMOVE kèm bộ quét theo lease và dòng có trần LPUSH+LTRIM, kiểm toán 3 kiểu mã hoá Set cùng SSCAN/đại số tập hợp/SPOP/chống trùng có TTL, xây bảng xếp hạng ZADD GT CH tránh bẫy double 53 bit, cài bộ hẹn giờ ZREM/cửa sổ trượt/chỉ mục phụ/gợi ý gõ BYLEX, đo tỉ lệ RAM 1:5:9 và bản đồ Geo có dọn dẹp, rồi bắt 4 nhóm lỗi âm thầm trong một PR sự cố.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lab 4 · Lists, Sets, Sorted Sets &amp; Geo</span>
<h2>Engineer LabFlow's queues, tag filters, leaderboards, schedulers, and Geo search on Redis</h2>
<p class="lead">Before LabFlow's mid-semester demo, your collection layer fails in six quiet ways: workers lose PDF jobs on crash while an uncapped activity feed stalls Redis for ~76 ms; <code>SMEMBERS</code> freezes the server and an unbounded webhook set leaks RAM forever; concurrent score updates overwrite higher scores while 64-bit IDs silently round at <code>2^53</code>; two workers fire the same reminder email while one stray score of <code>1</code> breaks room autocomplete with zero errors; and a <code>BYBOX</code> query drops Da Nang completely. In this lab you reproduce every incident on real Redis and build the production fixes hands-on.</p>

<h3>🎬 Scenario</h3>
<p>Continuing straight from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, and <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, your team builds the core interactive features of <strong>LabFlow</strong> (the SWP391 campus lab-room booking, IoT equipment lending, and AI assistant platform) on a shared 6 GB RAM VPS. Staging soak tests hand you six urgent tickets:</p>
<ul>
  <li><strong>Vanishing background jobs &amp; bloated room feeds:</strong> Exporting equipment handover PDFs uses <code>LPOP</code>, so a crashed worker drops jobs silently; meanwhile <code>labflow:feed:A101</code> grows to 400,000 entries without <code>LTRIM</code>, turning <code>LRANGE 0 -1</code> into a ~76 ms single-thread stall (<a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Lesson 4.1</a>).</li>
  <li><strong>Blocking <code>SMEMBERS</code>, unbounded dedup set &amp; silent memory inflation:</strong> Checking active devices pulls 80,000 members with <code>SMEMBERS</code>; <code>labflow:seen:webhooks</code> grows forever without per-event TTLs; <code>SINTERSTORE</code> leaves orphan keys with <code>TTL=-1</code>; and temporary spikes permanently lock sets in <code>hashtable</code> encoding (<a href="/courses/redis/learn?lessonSlug=rd-4-2-set">Lesson 4.2</a>).</li>
  <li><strong>Lost high scores, rounded 64-bit IDs &amp; float reward drift:</strong> Concurrent leaderboard updates run <code>ZSCORE</code> then <code>ZADD</code> in Node, letting a lower score overwrite a higher one; storing 64-bit snowflake order IDs in sorted-set scores silently rounds <code>9007199254740993</code> down to <code>9007199254740992</code>; and <code>ZINCRBY 0.1</code> drifts away from exact currency (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Lesson 4.3</a>).</li>
  <li><strong>Duplicate reminders, dropped same-millisecond traffic &amp; silent autocomplete corruption:</strong> Multiple scheduler workers read due reminders with <code>ZRANGE … BYSCORE</code> and execute the same job twice; a sliding window uses the raw millisecond timestamp as the member so 5 same-ms requests collapse into 1; and a single item inserted with score <code>1</code> corrupts <code>ZRANGE … BYLEX</code> with no warning (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Lesson 4.4</a>).</li>
  <li><strong>Wrong data structures &amp; stale Geo pins:</strong> Engineers debate whether to keep events in a List, Set, or Sorted Set without measuring the <code>1 : 5 : 9</code> RAM ratio or the <code>O(N)</code> <code>LPOS</code> trap; meanwhile, a campus Geo search misuses a <code>BYBOX</code> rectangle (whose half-height is shorter than Hanoi&ndash;Da Nang's north&ndash;south offset) and never evicts offline IoT equipment carts (<a href="/courses/redis/learn?lessonSlug=rd-4-5-chon-cau-truc">Lesson 4.5</a>).</li>
  <li><strong>2 AM mystery PR audit:</strong> A teammate submits an unannotated PR combining four silent Chapter 4 bug groups that pass small unit tests but fail under real scale. You must catch every bug group with live Redis inspection and ship the fix.</li>
</ul>
<p><strong>Estimated time:</strong> 75–105 minutes. This lab drills every lesson of Chapter 4: <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">4.1 Lists</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-2-set">4.2 Sets &amp; algebra</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">4.3 Sorted sets</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">4.4 Five sorted-set patterns</a>, and <a href="/courses/redis/learn?lessonSlug=rd-4-5-chon-cau-truc">4.5 Choosing structures &amp; Geo</a>.</p>

<div class="callout ok"><p><strong>Everyday analogy — four ways to organize tickets behind a busy kitchen counter.</strong> A Redis <strong>List</strong> is an order-ticket rail: grabbing from either end is instant (<code>O(1)</code>), digging into the middle of 400,000 tickets freezes the whole kitchen (<code>O(N)</code>), <code>LMOVE</code> clips the active ticket onto chef #1's board so a manager can rescue it if chef #1 collapses, and <code>LTRIM</code> caps the rail at 100 tickets so older ones drop straight into the bin. A <strong>Set</strong> is an indexed attendance register: asking "is An on the list?" takes one instant lookup (<code>O(1)</code>) whether there are 10 names or 10 million, whereas <code>SMEMBERS</code> forces the clerk to read every single name aloud before serving anyone else. A <strong>Sorted Set</strong> is a wall-mounted leaderboard paired with a quick phonebook: look up An's score instantly in the phonebook (<code>ZSCORE</code>, <code>O(1)</code>), or jump down rank tiers to answer "who is top 10?" and "what rank am I?" in <code>O(log N)</code>. And <strong>Geo</strong> is not a separate map engine — it is literally that same wall leaderboard in disguise, where longitude and latitude are interleaved bit-by-bit into a 52-bit geohash score.</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> On cuongthai.com, Cloudflare cuts HTTP requests that run longer than ~100–125 seconds (error 524), so long-running AI tasks must move off the request path into background queues rather than holding a web connection open — directly mirroring Task 1's blocking worker pattern. Likewise, <strong>CT Work</strong> assigns AI agents tasks via time-limited leases with a 60-second sweeper that flags expired leases as Blocked, matching Task 1's <code>processing:*</code> sweeper and Task 4's delayed scheduler. And because cuongthai.com runs Next.js, Express, PostgreSQL, and Redis on a single 6 GB RAM VPS, knowing the <code>1 : 5 : 9</code> memory ratio and avoiding unbounded sets prevents out-of-memory kills (exit 137).</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lists (4.1)</span><span class="lz-v">Dedicated <code>BLPOP</code> priority queues + crash-safe <code>BLMOVE</code>/<code>LMOVE</code> + sweeper + pipelined <code>LPUSH</code>+<code>LTRIM</code> capped feed</span></div>
  <div class="lz-layer"><span class="lz-k">Sets (4.2)</span><span class="lz-v"><code>intset</code> / <code>listpack</code> / <code>hashtable</code> (~23&times; gap) + <code>SISMEMBER</code>/<code>SMISMEMBER</code>/<code>SSCAN</code> + <code>SINTERCARD LIMIT</code> + <code>SPOP</code> + per-event TTL keys</span></div>
  <div class="lz-layer"><span class="lz-k">Sorted Sets (4.3)</span><span class="lz-v">Race-free <code>ZADD GT CH</code> + unified <code>ZRANGE</code> (<code>REV</code>/<code>BYSCORE</code>/<code>LIMIT</code>) + <code>ZREVRANK WITHSCORE</code> + <code>2^53</code> safe IDs &amp; integer money</span></div>
  <div class="lz-layer"><span class="lz-k">5 Patterns (4.4)</span><span class="lz-v">Leaderboard + <code>ZREM</code> atomic delayed scheduler + unique-member sliding window + secondary index + normalized <code>BYLEX</code> (score=0 guard)</span></div>
  <div class="lz-layer"><span class="lz-k">Choice &amp; Geo (4.5)</span><span class="lz-v">Live <code>1 : 5 : 9</code> RAM proof + <code>LPOS</code> O(N) trap + question-based selector + <code>GEOSEARCH</code> <code>BYRADIUS</code>/<code>BYBOX</code> + companion TTL sweeper</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can say:</p>
<ul>
  <li>I can isolate blocking consumers (<code>BLPOP</code>/<code>BLMOVE</code>) on dedicated connections, build a crash-resilient worker queue with per-worker <code>processing:*</code> lists and a sweeper, cap feeds atomically with pipelined <code>LPUSH</code> + <code>LTRIM</code>, and spot <code>O(N)</code> list hazards (<code>LREM</code>, <code>LRANGE 0 -1</code>).</li>
  <li>I can measure and explain the three Set encodings (<code>intset</code>, <code>listpack</code>, <code>hashtable</code>) and one-way promotion, replace <code>SMEMBERS</code> with <code>SISMEMBER</code>/<code>SMISMEMBER</code>/<code>SSCAN</code>, offload filtering to <code>SINTER</code>/<code>SDIFF</code>/<code>SUNION</code>/<code>SINTERCARD … LIMIT 1</code>, issue one-time vouchers with <code>SPOP</code>, and eliminate unbounded dedup sets and TTL-less <code>*STORE</code> leaks.</li>
  <li>I can eliminate leaderboard score races with <code>ZADD GT CH</code>, render Top N + "my rank" + "around me" screens with <code>ZREVRANK … WITHSCORE</code> and <code>ZREMRANGEBYRANK</code>, build safe composite tie-break scores under <code>2^53</code>, avoid 64-bit snowflake rounding and float money drift, and combine seasonal boards via <code>ZUNIONSTORE … WEIGHTS</code> with TTL.</li>
  <li>I can implement all four remaining production Sorted Set patterns: distributed delayed scheduler using <code>ZREM === 1</code> as a lock-free claim, accurate sliding window counters with unique members and <code>EXPIRE</code>, secondary range indexes, and normalized Vietnamese-safe <code>ZRANGE … BYLEX</code> autocomplete protected by a strict <code>score === 0</code> guard and raw <code>0xFF</code> byte bound.</li>
  <li>I can prove the <code>1 : 5 : 9</code> memory ratio and <code>LPOS</code> latency trap on real data, choose the right Redis structure by the questions asked, use <code>GEOSEARCH</code> without falling for the <code>BYBOX</code> half-side trap, and expire stale Geo devices with a companion last-seen sorted set.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All four incident scripts (<code>01-list-queue-buggy.mjs</code>, <code>02-set-algebra-buggy.mjs</code>, <code>03-zset-leaderboard-buggy.mjs</code>, <code>04-zset-patterns-buggy.mjs</code>) reproduce the documented failures; all six solution/audit scripts exit with code 0 against your local Redis; Task 1 observes <code>blocked_clients:1</code> with fast producer <code>PING</code>, restores only expired <code>job:pdf-101</code> via the lease-aware sweeper while leaving active <code>job:pdf-102</code> untouched, and keeps the capped feed at <code>LLEN=100</code> (<code>listpack</code>); Task 2 verifies <code>intset</code>/<code>listpack</code>/<code>hashtable</code> + rebuild, completes <code>SSCAN</code> with <code>total=2000</code>, sets <code>TTL=60s</code> on <code>SINTERSTORE</code>, issues 1 voucher via <code>SPOP</code>, and deduplicates webhooks with <code>TTL=604800s</code>; Task 3 reaches exact <code>3550</code> via <code>GT CH</code> + <code>XX INCR</code>, trims top 10, flips tie order so first-to-reach wins, preserves <code>9007199254740993</code> in member, and reaches exact <code>100 cents</code>; Task 4 claims exactly <code>2</code> due jobs across 10 concurrent workers, counts all <code>5</code> same-ms requests with <code>TTL=120s</code>, queries deposit range <code>total=3</code>, rejects <code>score=1</code>, and returns all <code>4</code> rooms for <code>"phong a"</code>; Task 5 reproduces the ~<code>1 : 5 : 9</code> RAM progression, confirms 1,000 pipelined <code>LPOS</code> calls are at least 2&times; slower than <code>SISMEMBER</code> (typically &gt;50&times;), passes <code>allMatched=true</code>, verifies Geo <code>TYPE=zset</code> and <code>BYBOX 900x900</code> vs <code>1400x1400</code>/<code>BYRADIUS 700</code>, and evicts 2 stale carts leaving <code>cart:03</code>; and Task 6 identifies and fixes all 4 silent bug groups in <code>06-mystery-pr-audit.mjs</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (authoring outputs below ran on macOS arm64, Node v26.8.1, Redis 8.2.2 — exact millisecond timings, <code>MEMORY USAGE</code> byte counts, and random <code>SPOP</code> picks differ across machines and Redis 7.4 vs 8.x), <code>redis-cli</code>, and Redis 7.4+ or 8.x.</p>
<pre><code class="language-bash"># 1. Start a local Redis 7.4+ container bound strictly to 127.0.0.1
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Verify version (&gt;= 7.4) and connectivity
redis-cli INFO server | grep redis_version
redis-cli PING

# 2. Create the lab workspace and install ioredis
mkdir -p lab-redis-ch4 &amp;&amp; cd lab-redis-ch4
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports &amp; outputs:</em> Every script defaults to <code>127.0.0.1:6379</code> (overridable via <code>REDIS_PORT</code>). All <code>.out</code> blocks below were captured verbatim from real runs against isolated temporary Redis 8.2.2 instances on local ports; on your machine, omit <code>-p</code> when calling <code>redis-cli</code> against port <code>6379</code>.</p>
<pre><code class="language-bash"># Quick redis-cli verification commands (on your machine, omit -p for default port 6379)
redis-cli INFO clients | grep blocked_clients
redis-cli OBJECT ENCODING labflow:feed:A101
redis-cli TTL labflow:tmp:search:1
redis-cli ZREVRANK labflow:lb:top st:06 WITHSCORE
redis-cli TYPE labflow:campuses
redis-cli GEOSEARCH labflow:campuses FROMMEMBER hanoi BYRADIUS 700 km ASC WITHDIST</code></pre>

<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch4/
├── package.json                     ("type": "module", dependency: "ioredis")
├── 01-list-queue-buggy.mjs          (Task 1 incident — LPOP job loss, uncapped feed, hijacked BLPOP)
├── 01-list-queue-fixed.mjs          (Task 1 starter skeleton — TODOs 1–4)
├── 02-set-algebra-buggy.mjs         (Task 2 incident — SMEMBERS block, unbounded set, 1-way hashtable)
├── 02-set-algebra-fixed.mjs         (Task 2 starter skeleton — TODOs 1–5)
├── 03-zset-leaderboard-buggy.mjs    (Task 3 incident — score race, 2^53 rounding, float drift)
├── 03-zset-leaderboard-fixed.mjs    (Task 3 starter skeleton — TODOs 1–5)
├── 04-zset-patterns-buggy.mjs       (Task 4 incident — duplicate jobs, same-ms loss, broken BYLEX)
├── 04-zset-patterns-fixed.mjs       (Task 4 starter skeleton — TODOs 1–4)
├── 05-choose-and-geo.mjs            (Task 5 starter skeleton — 1:5:9 RAM, LPOS, decision matrix, Geo)
└── 06-mystery-pr-audit.mjs          (Task 6 mystery PR — find 4 silent bug groups, prove with Redis, fix)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch4/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-4 starter kit (10 starter files)
# Run this inside the lab-redis-ch4/ folder you created above

cat &gt; 01-list-queue-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 1: 01-list-queue-buggy.mjs
// Tái hiện 3 lỗi dùng List ở LabFlow:
//   (1) LPOP làm mất việc khi worker sập giữa chừng
//   (2) Dòng hoạt động quên LTRIM → list phình + phân trang sâu LRANGE / LINDEX chậm O(N)
//   (3) Dùng chung một kết nối cho BLPOP và lệnh thường (kết nối bị bắt cóc)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: LPOP loses job when worker crashes ===');
    await redis.rpush('labflow:queue:reports', 'job:pdf-101', 'job:pdf-102', 'job:pdf-103');
    const taken = await redis.lpop('labflow:queue:reports');
    console.log(&#96;Worker took via LPOP: &#36;{taken}&#96;);
    // Mô phỏng worker sập ngay trước khi xử lý xong
    console.log('Worker crashed before finishing job:pdf-101!');
    const remaining = await redis.lrange('labflow:queue:reports', 0, -1);
    console.log(&#96;Remaining in queue: &#36;{JSON.stringify(remaining)} (job:pdf-101 is GONE forever)&#96;);

    console.log('&#92;n=== Bug 2: Uncapped activity feed &amp; O(N) deep offset ===');
    const pipe = redis.pipeline();
    for (let base = 0; base &lt; 400000; base += 1000) {
      const batch = [];
      for (let j = 1; j &lt;= 1000; j++) batch.push(&#96;evt:&#36;{base + j}:checkin&#96;);
      pipe.lpush('labflow:feed:A101', ...batch);
    }
    await pipe.exec();
    const len = await redis.llen('labflow:feed:A101');
    const enc = await redis.call('OBJECT', 'ENCODING', 'labflow:feed:A101');
    const mem = await redis.call('MEMORY', 'USAGE', 'labflow:feed:A101');
    console.log(&#96;Feed LLEN=&#36;{len} ENCODING=&#36;{enc} MEMORY_USAGE=&#36;{mem} bytes&#96;);

    // Làm nóng 1 lần trước khi đo
    await redis.lrange('labflow:feed:A101', 0, 19);
    const tHead0 = performance.now();
    for (let i = 0; i &lt; 30; i++) await redis.lrange('labflow:feed:A101', 0, 19);
    const tHeadMs = (performance.now() - tHead0) / 30;

    const tLrem0 = performance.now();
    const removedMid = await redis.lrem('labflow:feed:A101', 1, 'evt:1:checkin');
    const tLremMs = performance.now() - tLrem0;

    const tAll0 = performance.now();
    const allItems = await redis.lrange('labflow:feed:A101', 0, -1);
    const tAllMs = performance.now() - tAll0;

    console.log(&#96;Avg LRANGE 0..19 (head): &#36;{tHeadMs.toFixed(3)} ms | LREM tail (O(N), rm=&#36;{removedMid}): &#36;{tLremMs.toFixed(2)} ms | LRANGE 0 -1 (&#36;{allItems.length} items): &#36;{tAllMs.toFixed(2)} ms&#96;);

    console.log('&#92;n=== Bug 3: Sharing one connection for BLPOP stalls ordinary commands ===');
    const shared = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const t0 = performance.now();
      // BLPOP đợi 1 giây trên khoá rỗng; lệnh PING trên CÙNG kết nối phải xếp hàng phía sau
      const blpopPromise = shared.blpop('labflow:queue:empty', 1);
      const pingPromise = shared.ping();
      const [blpopRes, pingRes] = await Promise.all([blpopPromise, pingPromise]);
      const elapsed = Math.round(performance.now() - t0);
      console.log(&#96;Shared connection: BLPOP=&#36;{blpopRes} PING=&#36;{pingRes} waited ~&#36;{elapsed} ms (hijacked!)&#96;);
    } finally {
      await shared.quit();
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

cat &gt; 01-list-queue-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 1: 01-list-queue-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 01-list-queue-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const producer = new Redis({ host: '127.0.0.1', port: PORT });
  const blocker = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await producer.flushdb();

    console.log('=== Step 1: Dedicated blocking connection + priority queues ===');
    // TODO 1:
    // - Dùng kết nối &#96;blocker&#96; riêng gọi &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96;
    // - Trong khi &#96;blocker&#96; đang chờ (~100 ms sau), dùng &#96;producer&#96; kiểm &#96;INFO clients&#96; xem &#96;blocked_clients&#96;
    //   và gọi &#96;producer.ping()&#96; để chứng minh máy chủ không bị chặn.
    // - Đẩy 1 việc vào &#96;labflow:q:normal&#96;, rồi tiếp tục đẩy 1 việc vào &#96;labflow:q:urgent&#96; và 1 việc vào &#96;labflow:q:normal&#96;,
    //   dùng &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96; để chứng minh &#96;urgent&#96; luôn thắng &#96;normal&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===');
    // TODO 2:
    // - Dùng mốc &#96;now = 1765000000000&#96;.
    // - Đẩy 3 việc ('job:pdf-101', 'job:pdf-102', 'job:pdf-103') vào &#96;labflow:q:jobs&#96; bằng RPUSH.
    // - Worker 1 lấy 2 việc nguyên tử bằng &#96;blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)&#96;
    //   và ghi hạn thuê (lease) vào sorted set &#96;labflow:lease:w1&#96;:
    //     * 'job:pdf-101' hết hạn 5 giây trước (&#96;now - 5000&#96;, giả lập kẹt quá hạn 60 giây)
    //     * 'job:pdf-102' vẫn còn hạn 45 giây nữa (&#96;now + 45000&#96;, đang chạy bình thường)
    // - Viết sweeper chỉ cứu việc đã quá hạn: quét &#96;ZRANGE labflow:lease:w1 -inf now BYSCORE&#96;,
    //   với mỗi việc quá hạn thì &#96;LREM labflow:processing:w1 1 jobId&#96; (chỉ đẩy trả nếu gỡ được === 1),
    //   đẩy về đầu &#96;labflow:q:jobs&#96; bằng &#96;LPUSH&#96;, và xoá khỏi &#96;labflow:lease:w1&#96; bằng &#96;ZREM&#96;.
    //   (Chứng minh 'job:pdf-101' được cứu còn 'job:pdf-102' đang chạy không bị cướp!)
    // - Worker 2 lấy lại 'job:pdf-101' bằng &#96;blmove&#96; vào &#96;labflow:processing:w2&#96;, xử lý xong thì gỡ bằng &#96;lrem&#96;.

    console.log('&#92;n=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===');
    // TODO 3:
    // - Đẩy 250 sự kiện vào &#96;labflow:feed:A101&#96;, mỗi lượt gửi &#96;lpush&#96; + &#96;ltrim(key, 0, 99)&#96; trong một pipeline.
    // - In LLEN (phải đúng 100), OBJECT ENCODING (100 mục ngắn vẫn dưới giới hạn 8 KB mặc định —
    //   &#96;list-max-listpack-size = -2&#96; — của list nên còn là listpack), và 3 mục đầu của LRANGE 0 19.

    console.log('&#92;n=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===');
    // TODO 4:
    // - Đẩy 4 thông báo nhỏ không quan trọng vào &#96;labflow:q:batch&#96; và lấy ra 2 phần tử một lượt bằng &#96;lpop(key, 2)&#96;.
  } finally {
    await Promise.allSettled([blocker.quit(), producer.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-set-algebra-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 2: 02-set-algebra-buggy.mjs
// Tái hiện 3 lỗi Set kinh điển ở LabFlow:
//   (1) SMEMBERS kéo cả 80.000 phần tử về Node chỉ để kiểm 1 phần tử có tồn tại không (chặn server!)
//   (2) Set chống trùng webhook vô hạn (không TTL từng mục) + SINTERSTORE tạo khoá tạm không có TTL
//   (3) Nâng cấp mã hoá một chiều: intset -&gt; listpack -&gt; hashtable, xoá còn 3 mục vẫn mãi là hashtable
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: SMEMBERS on an 80k-member set blocks the server ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 80000; i++) pipe.sadd('labflow:devices:active', &#96;dev:&#36;{i}&#96;);
    await pipe.exec();

    const t0 = performance.now();
    const all = await redis.smembers('labflow:devices:active');
    const found = all.includes('dev:79999');
    const smembersMs = (performance.now() - t0).toFixed(2);
    console.log(&#96;SMEMBERS fetched &#36;{all.length} items to check 1 device: found=&#36;{found} in &#36;{smembersMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Unbounded seen:webhooks set &amp; immortal SINTERSTORE key ===');
    const first = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const dup = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const seenTtl = await redis.ttl('labflow:seen:webhooks');
    console.log(&#96;seen:webhooks SADD first=&#36;{first} dup=&#36;{dup} TTL=&#36;{seenTtl} (grows forever!)&#96;);

    await redis.sadd('labflow:tag:oscilloscope', 'room:A101', 'room:A102', 'room:B201');
    await redis.sadd('labflow:tag:ac-power', 'room:A101', 'room:B201', 'room:C301');
    await redis.sinterstore('labflow:tmp:search:1', 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');
    const tmpTtl = await redis.ttl('labflow:tmp:search:1');
    console.log(&#96;SINTERSTORE dest key TTL=&#36;{tmpTtl} (-1 = leaked forever unless EXPIRE is called!)&#96;);

    console.log('&#92;n=== Bug 3: One-way encoding upgrade (hashtable never shrinks back) ===');
    await redis.sadd('labflow:perm:tmp', '1', '2', '3');
    const enc1 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.sadd('labflow:perm:tmp', 'admin');
    const enc2 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    const bulk = [];
    for (let i = 1; i &lt;= 200; i++) bulk.push(&#96;u:&#36;{i}&#96;);
    await redis.sadd('labflow:perm:tmp', ...bulk);
    const enc3 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.srem('labflow:perm:tmp', ...bulk, 'admin');
    const cardAfter = await redis.scard('labflow:perm:tmp');
    const encAfter = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    console.log(&#96;Encodings: int=&#36;{enc1} -&gt; +string=&#36;{enc2} -&gt; +200=&#36;{enc3} -&gt; after SREM to &#36;{cardAfter} ints: STILL &#36;{encAfter}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-set-algebra-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 2: 02-set-algebra-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 02-set-algebra-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function scanSetAll(redis, key, count = 500) {
  // TODO 2b: Dùng vòng lặp SSCAN với con trỏ bắt đầu từ '0' tới khi về '0',
  // gom phần tử vào một Set JS để loại trùng lặp có thể phát sinh khi duyệt.
  throw new Error('TODO 2b not implemented');
}

async function claimWebhookOnce(redis, eventId, ttlSeconds = 604800) {
  // TODO 5: Thay set vô hạn &#96;seen:webhooks&#96; bằng khoá từng sự kiện có TTL:
  // &#96;SET labflow:seen:evt:&lt;eventId&gt; 1 EX &lt;ttlSeconds&gt; NX&#96;
  // Trả về true nếu lần đầu (OK), false nếu trùng (null).
  throw new Error('TODO 5 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===');
    // TODO 1:
    // - Tạo 3 set:
    //   &#96;s:intset&#96; gồm 500 số nguyên (1..500)
    //   &#96;s:listpack&#96; gồm 50 chuỗi ngắn (&#96;role:1&#96;..&#96;role:50&#96;)
    //   &#96;s:hashtable&#96; gồm 500 chuỗi (&#96;user:1&#96;..&#96;user:500&#96;)
    // - In OBJECT ENCODING và MEMORY USAGE của cả 3, tính byte/phần tử giữa intset và hashtable.
    // - Chứng minh tái tạo (DEL + SADD lại 3 số nguyên) đưa &#96;s:hashtable&#96; về lại &#96;intset&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===');
    // TODO 2a:
    // - Nạp 2.000 thiết bị vào &#96;labflow:devices:active&#96;.
    // - Kiểm 1 thiết bị bằng SISMEMBER và kiểm 4 thiết bị cùng lúc bằng SMISMEMBER.
    // - Gọi &#96;scanSetAll(redis, 'labflow:devices:active', 500)&#96; để đếm mà không dùng SMEMBERS.

    console.log('&#92;n=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===');
    // TODO 3:
    // - Nạp 3 tập thẻ phòng: &#96;tag:oscilloscope&#96;, &#96;tag:ac-power&#96;, &#96;tag:maintenance&#96; và 2 tập toà &#96;bldg:alpha&#96;, &#96;bldg:beta&#96;.
    // - Chạy SINTER, SDIFF, SUNION, &#96;SINTERCARD 2 tag:oscilloscope tag:ac-power LIMIT 1&#96;.
    // - Chạy SINTERSTORE kèm EXPIRE 60 trong cùng một pipeline và kiểm TTL &gt; 0.

    console.log('&#92;n=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===');
    // TODO 4:
    // - Nạp 4 mã ưu tiên vào &#96;labflow:vouchers:vip&#96;.
    // - Gọi SRANDMEMBER với count = 3 (khác nhau, SCARD giữ nguyên 4),
    //   SRANDMEMBER với count = -6 (có hoàn lại, cho phép lặp, dài đúng 6),
    //   và SPOP với count = 1 (phát 1 lần duy nhất, SCARD còn 3).

    console.log('&#92;n=== Step 5: Bounded webhook dedup via per-event TTL keys ===');
    // TODO 5: Gọi &#96;claimWebhookOnce&#96; 2 lần cho 'evt_9001' và kiểm TTL của khoá &#96;labflow:seen:evt:evt_9001&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-zset-leaderboard-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 3: 03-zset-leaderboard-buggy.mjs
// Tái hiện 3 lỗi Sorted Set kinh điển ở LabFlow:
//   (1) Cuộc đua đọc-so-ghi (ZSCORE -&gt; so trong Node -&gt; ZADD) làm điểm thấp đè điểm cao
//   (2) Lưu ID snowflake 64-bit làm score bị làm tròn âm thầm vì double IEEE-754 chỉ chính xác tới 2^53
//   (3) Cộng tiền thưởng bằng ZINCRBY trên số thập phân 0.1 gây trôi dạt số thực
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-compare-write race overwrites high score with lower score ===');
    await redis.zadd('labflow:lb:bug', 1500, 'student:an');

    async function naiveUpdateHighScore(newScore, delayMs) {
      const cur = Number((await redis.zscore('labflow:lb:bug', 'student:an')) ?? -Infinity);
      if (newScore &gt; cur) {
        await sleep(delayMs); // mô phỏng độ trễ mạng / xử lý giữa hai máy chủ Node
        await redis.zadd('labflow:lb:bug', newScore, 'student:an');
      }
    }
    // Hai server cùng đọc được 1500; server A có 2400 ghi trước, server B có 1800 ghi sau -&gt; 1800 thắng!
    await Promise.all([
      naiveUpdateHighScore(2400, 10),
      naiveUpdateHighScore(1800, 60),
    ]);
    const finalBugScore = await redis.zscore('labflow:lb:bug', 'student:an');
    console.log(&#96;Submitted 2400 and 1800 concurrently -&gt; stored=&#36;{finalBugScore} (expected 2400, lost high score!)&#96;);

    console.log('&#92;n=== Bug 2: 64-bit snowflake ID silently rounded in IEEE-754 double ===');
    await redis.call('ZADD', 'labflow:snowflakes', '9007199254740993', 'req:A', '9007199254740994', 'req:B');
    const scoreA = await redis.zscore('labflow:snowflakes', 'req:A');
    const scoreB = await redis.zscore('labflow:snowflakes', 'req:B');
    console.log(&#96;Input 9007199254740993 -&gt; stored=&#36;{scoreA} (silently rounded to 2^53!)&#96;);
    console.log(&#96;Input 9007199254740994 -&gt; stored=&#36;{scoreB}&#96;);

    console.log('&#92;n=== Bug 3: Floating-point drift when accumulating money with ZINCRBY ===');
    for (let i = 0; i &lt; 10; i++) {
      await redis.zincrby('labflow:reward:usd', 0.1, 'student:an');
    }
    const drifted = await redis.zscore('labflow:reward:usd', 'student:an');
    console.log(&#96;10 x ZINCRBY 0.1 -&gt; stored=&#36;{drifted} (exact 1.0 expected, binary float drifted!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-zset-leaderboard-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 3: 03-zset-leaderboard-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 03-zset-leaderboard-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function encodeTieBreakScore(points, reachedUnixSec) {
  // TODO 3: Ghép điểm (&#96;points&#96;) và thời điểm đảo ngược (reachedUnixSec nhỏ hơn -&gt; phần phụ lớn hơn)
  // vào một số nguyên an toàn &lt;= 2^53 (9_007_199_254_740_991), sao cho điểm cao hơn luôn đứng trên
  // và bằng điểm thì ai đạt TRƯỚC đứng trên. Kiểm tra an toàn bằng &#96;Number.isSafeInteger(score)&#96;.
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===');
    // TODO 1:
    // - Đặt điểm khởi đầu bằng &#96;ZADD labflow:lb:s1 NX 1500 student:an&#96;.
    // - Thử ghi đè bằng &#96;ZADD ... NX 9999 student:an&#96; (phải trả 0, điểm vẫn 1500).
    // - Chạy 20 cập nhật đồng thời (từ 1600 tới 3500 theo thứ tự xáo trộn) bằng &#96;ZADD key GT CH &lt;score&gt; student:an&#96;.
    // - Chứng minh điểm cuối cùng LUÔN là 3500, thử hạ xuống 2000 bằng &#96;XX GT CH&#96; trả về 0, rồi cộng 50 bằng &#96;XX INCR&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===');
    const players = [
      [1100, 'st:01'], [1250, 'st:02'], [1400, 'st:03'], [1550, 'st:04'],
      [1700, 'st:05'], [1850, 'st:06'], [2000, 'st:07'], [2150, 'st:08'],
      [2300, 'st:09'], [2450, 'st:10'], [2600, 'st:11'], [2750, 'st:12'],
    ];
    // TODO 2:
    // - Nạp lần lượt 12 sinh viên trong &#96;players&#96; vào &#96;labflow:lb:top&#96;, mỗi lượt cắt trần giữ top 10 bằng &#96;ZREMRANGEBYRANK key 0 -11&#96;.
    // - Lấy top 5 bằng &#96;ZRANGE labflow:lb:top 0 4 REV WITHSCORES&#96;.
    // - Lấy hạng + điểm của &#96;st:06&#96; bằng &#96;ZREVRANK labflow:lb:top st:06 WITHSCORE&#96; (7.2+), cộng 1 thành hạng 1-based.
    // - Lấy lát cắt "những người quanh tôi" (2 trên + mình + 2 dưới) và kiểm chứng &#96;st:ghost&#96; trả null.

    console.log('&#92;n=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===');
    // TODO 3:
    // - Chứng minh bằng điểm mặc định: &#96;student:an&#96; và &#96;student:binh&#96; cùng 2000 điểm -&gt; &#96;ZRANGE ... REV&#96; xếp &#96;binh&#96; trước &#96;an&#96;
    //   (vì REV đảo ngược thứ tự byte: "binh" &gt; "an"!).
    // - Dùng &#96;encodeTieBreakScore&#96; sao cho &#96;student:an&#96; đạt 2000 lúc t=1760001000 đứng TRƯỚC &#96;student:binh&#96; đạt 2000 lúc t=1760001050.

    console.log('&#92;n=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===');
    const week1 = [[100, 'st:06'], [200, 'st:09']];
    const week2 = [[150, 'st:06'], [80, 'st:12']];
    // TODO 4:
    // - Trên &#96;labflow:lb:top&#96;, chạy hai lệnh ZRANGE hợp nhất:
    //     1) &#96;ZRANGE labflow:lb:top (1850 +inf BYSCORE&#96; (đầu mút mở dưới)
    //     2) &#96;ZRANGE labflow:lb:top 2500 -inf BYSCORE REV LIMIT 0 2&#96; (nhớ đầu mút cao trước khi có REV!)
    //   và đếm &#96;ZCOUNT labflow:lb:top 1500 2300&#96;.
    // - Nạp &#96;week1&#96; vào &#96;labflow:lb:w1&#96; và &#96;week2&#96; vào &#96;labflow:lb:w2&#96;, rồi gộp vào &#96;labflow:lb:combined&#96; bằng
    //   &#96;ZUNIONSTORE labflow:lb:combined 2 labflow:lb:w1 labflow:lb:w2 WEIGHTS 0.5 1 AGGREGATE SUM&#96;
    //   kèm &#96;EXPIRE labflow:lb:combined 3600&#96; trong pipeline.

    console.log('&#92;n=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===');
    // TODO 5:
    // - Lưu ID 64-bit &#96;'9007199254740993'&#96; và &#96;'9007199254740994'&#96; vào &#96;member&#96;, mốc &#96;tsMs = 1765000000123&#96; (và &#96;tsMs + 1&#96;) vào &#96;score&#96;.
    // - Cộng 10 lần 10 cents (số nguyên) bằng &#96;ZINCRBY&#96; -&gt; chính xác 100 cents (= &#36;1.00, không trôi dạt).
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-zset-patterns-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 4: 04-zset-patterns-buggy.mjs
// Tái hiện 3 lỗi âm thầm ở các khuôn mẫu Sorted Set:
//   (1) Bộ hẹn giờ không dùng ZREM để nhận việc nguyên tử -&gt; nhiều worker chạy trùng cùng 1 job
//   (2) Cửa sổ trượt dùng chính timestamp &#96;now&#96; làm member (mất request cùng mili giây) và quên EXPIRE
//   (3) Gợi ý gõ BYLEX bị lẫn 1 mục có score=1 (thay vì 0) + chữ hoa -&gt; trả thiếu/sai âm thầm không lỗi!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Delayed scheduler without ZREM claim runs the same job twice ===');
    const now = 1765000000000;
    await redis.zadd('labflow:sched:bug', now - 1000, 'remind:return-oscilloscope-42');

    // Hai worker cùng thăm dò ZRANGE BYSCORE mà không dùng ZREM === 1 làm khoá nhận việc
    const [w1Due, w2Due] = await Promise.all([
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
    ]);
    console.log(&#96;Worker-1 saw: &#36;{JSON.stringify(w1Due)} | Worker-2 saw: &#36;{JSON.stringify(w2Due)} -&gt; BOTH send duplicate email!&#96;);

    console.log('&#92;n=== Bug 2: Sliding window overwrites same-ms requests &amp; leaks empty key ===');
    const sameMs = 1765000050000;
    for (let i = 0; i &lt; 5; i++) {
      // LỖI: member chỉ là chuỗi &#96;&#36;{sameMs}&#96; -&gt; 5 request cùng mili giây đè thành 1!
      await redis.zadd('labflow:rl:bug:u1', sameMs, String(sameMs));
    }
    const buggyCount = await redis.zcard('labflow:rl:bug:u1');
    const buggyTtl = await redis.ttl('labflow:rl:bug:u1');
    console.log(&#96;5 requests at same ms -&gt; ZCARD=&#36;{buggyCount} (lost 4!) | TTL=&#36;{buggyTtl} (leaked forever!)&#96;);

    console.log('&#92;n=== Bug 3: Non-zero score &amp; unnormalized case silently corrupt ZRANGE BYLEX ===');
    await redis.zadd(
      'labflow:ac:bug',
      0, 'phong a101',
      0, 'phong a102',
      1, 'phong a103',     // LỖI: đồng nghiệp lỡ truyền điểm 1 thay vì 0!
      0, 'Phong a104',     // LỖI: chữ P viết hoa (0x50 &lt; 0x70) nằm xa 'p'!
      0, 'phong b201',
    );
    const maxBound = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
    const buggySuggest = await redis.call('ZRANGE', 'labflow:ac:bug', '[phong a', maxBound, 'BYLEX');
    console.log(&#96;Prefix "phong a" returned: &#36;{JSON.stringify(buggySuggest)} (missed phong a103 &amp; Phong a104 with ZERO errors!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-zset-patterns-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 4: 04-zset-patterns-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 04-zset-patterns-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function normalizeTerm(label) {
  // Chuẩn hoá tiếng Việt không dấu, chữ thường, giữ nhãn hiển thị sau dấu '|'
  const norm = label
    .normalize('NFD')
    .replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
  return &#96;&#36;{norm}|&#36;{label}&#96;;
}

async function addAutocompleteItem(redis, key, label, score = 0) {
  // TODO 4a: Từ chối ngay nếu score !== 0 (bảo vệ bất biến của ZRANGE BYLEX),
  // rồi ghi &#96;ZADD key 0 &lt;normalizeTerm(label)&gt;&#96;.
  throw new Error('TODO 4a not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Delayed job scheduler with atomic ZREM claim ===');
    const now = 1765000000000;
    const scheduledJobs = [
      [now - 5000, 'remind:oscilloscope-42'],
      [now - 1000, 'remind:arduino-kit-17'],
      [now - 2000, 'remind:cancelled-99'],
      [now + 60000, 'remind:future-room-B201'],
    ];
    // TODO 1:
    // - Nạp 4 việc trong &#96;scheduledJobs&#96; vào &#96;labflow:jobs:scheduled&#96;, rồi huỷ &#96;'remind:cancelled-99'&#96; bằng &#96;ZREM&#96;.
    // - Cho 10 worker song song cùng đọc &#96;ZRANGE labflow:jobs:scheduled -inf now BYSCORE LIMIT 0 10&#96;,
    //   rồi từng worker gọi &#96;ZREM&#96; để giành việc; chỉ worker nhận lại 1 mới đẩy sang &#96;RPUSH labflow:q:reminders&#96;.
    // - Chứng minh tổng số lần nhận thành công đúng bằng 2 và &#96;labflow:jobs:scheduled&#96; còn đúng &#96;'remind:future-room-B201'&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===');
    // TODO 2:
    // - Cài cửa sổ trượt 60_000 ms trên &#96;labflow:rl:u42&#96;:
    //   1) Ghi 2 request cũ lúc &#96;now - 90_000&#96; và &#96;now - 70_000&#96; (member &#96;&#36;{ts}-&#36;{seq}&#96;).
    //   2) Ghi 5 request mới cùng 1 mili giây &#96;now&#96; với hậu tố duy nhất &#96;&#36;{now}-&#36;{seq}&#96;.
    //   3) Trong 1 pipeline: &#96;ZREMRANGEBYSCORE key -inf (&#36;{now - 60000}&#96;, &#96;ZCARD key&#96;, &#96;EXPIRE key 120&#96;.
    // - Chứng minh 2 request cũ bị quét sạch, ZCARD === 5, và TTL &gt; 0.

    console.log('&#92;n=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===');
    const deposits = [
      [50000, 'eq:hdmi-cable'],
      [150000, 'eq:arduino-uno'],
      [300000, 'eq:raspberry-pi5'],
      [450000, 'eq:logic-analyzer'],
      [900000, 'eq:oscilloscope-pro'],
    ];
    const bookings = [
      [now - 30000, 'bk:101'],
      [now - 10000, 'bk:102'],
      [now - 1000, 'bk:103'],
    ];
    // TODO 3:
    // - Nạp &#96;deposits&#96; vào &#96;labflow:idx:deposit&#96;, truy vấn khoảng &#96;100000..500000&#96; bằng
    //   &#96;ZRANGE labflow:idx:deposit 100000 500000 BYSCORE LIMIT 0 20&#96; và tổng bằng &#96;ZCOUNT&#96;.
    // - Nạp &#96;bookings&#96; vào &#96;labflow:idx:bookings:new&#96; và đọc 2 đơn mới nhất bằng
    //   &#96;ZRANGE labflow:idx:bookings:new +inf -inf BYSCORE REV LIMIT 0 2&#96;.

    console.log('&#92;n=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===');
    const rooms = ['Phòng A101', 'Phòng A102', 'Phòng A103', 'Phòng A104', 'Phòng B201'];
    // TODO 4b:
    // - Gọi &#96;addAutocompleteItem&#96; nạp 5 phòng trong &#96;rooms&#96; vào &#96;labflow:ac:rooms&#96;.
    // - Xác nhận gọi &#96;addAutocompleteItem(redis, 'labflow:ac:rooms', 'Phòng C301', 1)&#96; bị từ chối bằng Error.
    // - Truy vấn tiền tố &#96;'phong a'&#96; bằng &#96;ZRANGE key '[phong a' &lt;Buffer('[phong a' + 0xff)&gt; BYLEX LIMIT 0 10&#96;
    //   và đếm tổng bằng &#96;ZLEXCOUNT&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-choose-and-geo.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 5: 05-choose-and-geo.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 05-choose-and-geo.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseStructure(requirement) {
  // TODO 3: Trả về một trong: 'list' | 'set' | 'zset' | 'stream' | 'hll' | 'hash'
  // Dựa trên câu hỏi của ứng dụng (Bài 4.5), KHÔNG dựa trên hình dạng dữ liệu:
  //   - needsAckAndReplay -&gt; 'stream'
  //   - exactCountNotNeeded &amp;&amp; scaleMillions -&gt; 'hll'
  //   - objectFieldUpdates -&gt; 'hash'
  //   - needsOrderOrRangeOrRank -&gt; 'zset'
  //   - needsMembershipOrAlgebra -&gt; 'set'
  //   - needsDuplicatesOrFifo -&gt; 'list'
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===');
    // TODO 1:
    // - Nạp 30.000 sự kiện &#96;evt:0&#96;..&#96;evt:29999&#96; vào 3 khoá:
    //   &#96;ev:list&#96; (RPUSH), &#96;ev:set&#96; (SADD), &#96;ev:zset&#96; (ZADD với score = 1765000000 + i) bằng pipeline.
    // - In OBJECT ENCODING, MEMORY USAGE, byte/phần tử và tỉ lệ so với &#96;ev:list&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===');
    // TODO 2:
    // - Gửi 1.000 lượt mỗi lệnh trong MỘT pipeline (khử nhiễu thời gian vòng mạng RTT) để tìm phần tử cuối &#96;evt:29999&#96;:
    //   SISMEMBER ev:set evt:29999 (O(1))
    //   ZSCORE    ev:zset evt:29999 (O(1))
    //   ZRANK     ev:zset evt:29999 (O(log N))
    //   LPOS      ev:list evt:29999 (O(N) — đi bộ hết 30.000 phần tử!)
    // - In tổng thời gian (ms) của 1.000 lượt cho cả 4 lệnh và tỉ lệ &#96;LPOS / SISMEMBER&#96;.

    console.log('&#92;n=== Step 3: Decision matrix — choose by the question you ask ===');
    // TODO 3: Kiểm chứng &#96;chooseStructure&#96; trên 6 bài toán thật của LabFlow.

    console.log('&#92;n=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===');
    // TODO 4:
    // - Dùng GEOADD nạp 3 điểm vào &#96;labflow:campuses&#96;:
    //   Hà Nội (105.8542, 21.0285, 'hanoi'), Đà Nẵng (108.2208, 16.0678, 'danang'), TP.HCM (106.6822, 10.7626, 'hcmc').
    // - Kiểm TYPE (phải là 'zset'), OBJECT ENCODING ('listpack'), và ZSCORE 'hanoi' (geohash 52-bit &lt; 2^53).
    // - Tính khoảng cách Hà Nội &lt;-&gt; Đà Nẵng bằng GEODIST ... km.
    // - Chạy GEOSEARCH FROMMEMBER hanoi BYBOX 900 900 km ASC (chỉ có hanoi vì hộp cao 900 km, nửa cạnh 450 km,
    //   Hà Nội–Đà Nẵng lệch bắc–nam ~551 km!) so với BYBOX 1400 1400 km ASC và BYRADIUS 700 km ASC WITHDIST.

    console.log('&#92;n=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===');
    const now = 1765000000000;
    const cartsGeo = [
      [105.5252, 21.0124, 'cart:01'],
      [105.5260, 21.0130, 'cart:02'],
      [105.5270, 21.0135, 'cart:03'],
    ];
    const cartsLastSeen = [
      [now - 600000, 'cart:01'], // mất tín hiệu 10 phút trước
      [now - 420000, 'cart:02'], // mất tín hiệu 7 phút trước
      [now - 30000, 'cart:03'],  // mới báo 30 giây trước
    ];
    // TODO 5:
    // - Nạp &#96;cartsGeo&#96; vào &#96;labflow:geo:carts&#96; (GEOADD) và &#96;cartsLastSeen&#96; vào &#96;labflow:geo:carts:seen&#96; (ZADD).
    // - Với ngưỡng &#96;cutoff = now - 300000&#96; (5 phút), quét &#96;ZRANGE labflow:geo:carts:seen -inf cutoff BYSCORE&#96;
    //   rồi dùng &#96;ZREM&#96; xoá các thiết bị cũ khỏi CẢ HAI khoá trong một pipeline.
    // - Chứng minh &#96;ZCARD labflow:geo:carts === 1&#96; và chỉ còn &#96;'cart:03'&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 06-mystery-pr-audit.mjs &lt;&lt;'EOF'
// Nhiệm vụ 6 (Bắt lỗi PR lúc 2 giờ sáng): 06-mystery-pr-audit.mjs
// Cố tình KHÔNG ghi chú lỗi — hãy chạy, soi trạng thái Redis, tìm ra ĐỦ 4 nhóm lỗi âm thầm (ứng với 4 khối đánh số) rồi viết bản sửa!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function dispatchAndSearchPr(redis) {
  // 1. Lấy việc từ hàng đợi và ghi nhật ký phòng
  await redis.rpush('pr:queue:lending', 'loan:1', 'loan:2');
  const job = await redis.lpop('pr:queue:lending');
  // (giả sử tiến trình tắt ngang ngay lúc đang xử lý &#96;job&#96;)
  for (let i = 1; i &lt;= 180; i++) {
    await redis.lpush('pr:feed:lab', &#96;ev:&#36;{i}&#96;);
  }

  // 2. Lọc phòng đủ điều kiện rồi đếm thành viên
  await redis.sadd('pr:tag:hdmi', 'room:A101', 'room:B201');
  await redis.sadd('pr:tag:mic', 'room:A101', 'room:C301');
  await redis.sinterstore('pr:tmp:eligible', 'pr:tag:hdmi', 'pr:tag:mic');
  const eligible = await redis.smembers('pr:tmp:eligible');

  // 3. Gợi ý gõ phòng và lưu mã đơn 64-bit làm điểm
  await redis.zadd('pr:ac:rooms', 0, 'phong a101', 1, 'phong a102', 0, 'phong b201');
  const upper = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
  const suggestions = await redis.call('ZRANGE', 'pr:ac:rooms', '[phong a', upper, 'BYLEX');
  await redis.call('ZADD', 'pr:orders', '9007199254740993', 'ord:first');

  // 4. Tìm cơ sở gần Hà Nội trong khoảng 700 km
  await redis.geoadd('pr:sites', 105.8542, 21.0285, 'hanoi', 108.2208, 16.0678, 'danang');
  const nearby = await redis.call('GEOSEARCH', 'pr:sites', 'FROMMEMBER', 'hanoi', 'BYBOX', 900, 900, 'km', 'ASC');

  return { job, eligible, suggestions, nearby };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await dispatchAndSearchPr(redis);
    const feedLen = await redis.llen('pr:feed:lab');
    const tmpTtl = await redis.ttl('pr:tmp:eligible');
    const ordScore = await redis.zscore('pr:orders', 'ord:first');
    console.log(&#96;PR output: &#36;{JSON.stringify(res)}&#96;);
    console.log(&#96;Post-check: feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl} ordScore=&#36;{ordScore} queueLeft=&#36;{await redis.llen('pr:queue:lending')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">List queues &amp; feed</span><span class="lz-d">Isolate <code>BLPOP</code>, build crash-safe <code>BLMOVE</code> + sweeper, cap feed with <code>LPUSH</code>+<code>LTRIM</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Sets &amp; algebra</span><span class="lz-d">Measure 3 encodings, replace <code>SMEMBERS</code> with <code>SSCAN</code>, run <code>SINTERCARD</code>, <code>SPOP</code>, per-event TTL.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Leaderboards</span><span class="lz-d">Kill score races with <code>ZADD GT CH</code>, render ranks, tie-break fairly, avoid <code>2^53</code> &amp; float traps.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">4 ZSet patterns</span><span class="lz-d">Build <code>ZREM</code> scheduler, unique-member window, range index, and guarded <code>BYLEX</code> search.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Choice &amp; Geo</span><span class="lz-d">Prove <code>1 : 5 : 9</code> RAM &amp; <code>LPOS</code> trap, classify 6 workloads, master <code>GEOSEARCH</code> &amp; eviction.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Mystery PR audit</span><span class="lz-d">Inspect an unannotated PR, prove 4 silent Chapter 4 bug groups in Redis, and verify the fix.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Build a crash-safe <code>BLMOVE</code> worker queue and a capped <code>LPUSH</code>+<code>LTRIM</code> feed</h4>
<p><strong>Why this step:</strong> A Redis List is a doubly-linked sequence of listpacks (<code>quicklist</code>): operations at both ends are <code>O(1)</code> at any size, while scanning the middle (<code>LREM</code>, <code>LRANGE 0 -1</code>) is <code>O(N)</code> and freezes the single-threaded server (<a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Lesson 4.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a>). Blocking pops (<code>BLPOP</code>/<code>BLMOVE</code>) park only the caller's socket — never the server — which is why blocking consumers require a dedicated connection (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>01-list-queue-buggy.mjs</code> first to witness all three list incidents live: <code>LPOP</code> permanently drops <code>job:pdf-101</code> when the worker crashes; an uncapped 400,000-item feed burns ~8.1 MB while <code>LREM</code> takes ~4.9 ms and <code>LRANGE 0 -1</code> stalls for ~76 ms (compared to 0.06 ms for <code>LRANGE 0 19</code>); and sharing one connection for <code>BLPOP</code> hijacks a subsequent <code>PING</code> for ~1 second.</li>
  <li>Save <code>01-list-queue-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code>: Call <code>blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)</code> on a dedicated connection; while it waits, inspect <code>INFO clients</code> on <code>producer</code> to see <code>blocked_clients:1</code> and verify <code>producer.ping()</code> returns instantaneously. Push to both queues and prove <code>urgent</code> always drains before <code>normal</code>.</li>
      <li><code>TODO 2</code>: Claim two jobs atomically using <code>blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)</code> and record each job's lease expiry timestamp in <code>labflow:lease:w1</code> (<code>ZADD</code>): set <code>job:pdf-101</code> as already expired (<code>now - 5000</code>, simulating a stalled worker past its 60-second lease) and <code>job:pdf-102</code> as still active (<code>now + 45000</code>). Write a <strong>lease-aware sweeper</strong> that queries only expired jobs via <code>ZRANGE labflow:lease:w1 -inf now BYSCORE</code>, removes each expired job from <code>processing:w1</code> (<code>LREM … 1</code>), re-queues it to the head of <code>labflow:q:jobs</code> (<code>LPUSH</code>), and deletes its lease (<code>ZREM</code>) — proving active <code>job:pdf-102</code> is never stolen. (Note: blindly <code>LMOVE</code>-ing everything out of <code>processing:w1</code> without lease timestamps is only safe if you have already confirmed worker-1 is stopped.) Have worker-2 re-claim <code>job:pdf-101</code> and finish with <code>lrem</code>. <em>Production note:</em> once you also need heartbeats, retries, and dead-letter queues, switch to Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chapter 8</a>) or BullMQ (<a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2</a>).</li>
      <li><code>TODO 3</code>: Push 250 events into <code>labflow:feed:A101</code> pairing <code>lpush</code> and <code>ltrim(key, 0, 99)</code> inside one pipeline (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Lesson 1.4</a>); verify <code>LLEN=100</code> and compact <code>listpack</code> encoding (100 short entries stay well below List's default 8 KB node limit, <code>list-max-listpack-size = -2</code>).</li>
      <li><code>TODO 4</code>: Pop 2 low-stakes notifications in one round trip with <code>lpop(key, 2)</code> (Redis 6.2+).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 1: 01-list-queue-buggy.mjs
// Tái hiện 3 lỗi dùng List ở LabFlow:
//   (1) LPOP làm mất việc khi worker sập giữa chừng
//   (2) Dòng hoạt động quên LTRIM → list phình + phân trang sâu LRANGE / LINDEX chậm O(N)
//   (3) Dùng chung một kết nối cho BLPOP và lệnh thường (kết nối bị bắt cóc)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: LPOP loses job when worker crashes ===');
    await redis.rpush('labflow:queue:reports', 'job:pdf-101', 'job:pdf-102', 'job:pdf-103');
    const taken = await redis.lpop('labflow:queue:reports');
    console.log(&#96;Worker took via LPOP: &#36;{taken}&#96;);
    // Mô phỏng worker sập ngay trước khi xử lý xong
    console.log('Worker crashed before finishing job:pdf-101!');
    const remaining = await redis.lrange('labflow:queue:reports', 0, -1);
    console.log(&#96;Remaining in queue: &#36;{JSON.stringify(remaining)} (job:pdf-101 is GONE forever)&#96;);

    console.log('&#92;n=== Bug 2: Uncapped activity feed &amp; O(N) deep offset ===');
    const pipe = redis.pipeline();
    for (let base = 0; base &lt; 400000; base += 1000) {
      const batch = [];
      for (let j = 1; j &lt;= 1000; j++) batch.push(&#96;evt:&#36;{base + j}:checkin&#96;);
      pipe.lpush('labflow:feed:A101', ...batch);
    }
    await pipe.exec();
    const len = await redis.llen('labflow:feed:A101');
    const enc = await redis.call('OBJECT', 'ENCODING', 'labflow:feed:A101');
    const mem = await redis.call('MEMORY', 'USAGE', 'labflow:feed:A101');
    console.log(&#96;Feed LLEN=&#36;{len} ENCODING=&#36;{enc} MEMORY_USAGE=&#36;{mem} bytes&#96;);

    // Làm nóng 1 lần trước khi đo
    await redis.lrange('labflow:feed:A101', 0, 19);
    const tHead0 = performance.now();
    for (let i = 0; i &lt; 30; i++) await redis.lrange('labflow:feed:A101', 0, 19);
    const tHeadMs = (performance.now() - tHead0) / 30;

    const tLrem0 = performance.now();
    const removedMid = await redis.lrem('labflow:feed:A101', 1, 'evt:1:checkin');
    const tLremMs = performance.now() - tLrem0;

    const tAll0 = performance.now();
    const allItems = await redis.lrange('labflow:feed:A101', 0, -1);
    const tAllMs = performance.now() - tAll0;

    console.log(&#96;Avg LRANGE 0..19 (head): &#36;{tHeadMs.toFixed(3)} ms | LREM tail (O(N), rm=&#36;{removedMid}): &#36;{tLremMs.toFixed(2)} ms | LRANGE 0 -1 (&#36;{allItems.length} items): &#36;{tAllMs.toFixed(2)} ms&#96;);

    console.log('&#92;n=== Bug 3: Sharing one connection for BLPOP stalls ordinary commands ===');
    const shared = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const t0 = performance.now();
      // BLPOP đợi 1 giây trên khoá rỗng; lệnh PING trên CÙNG kết nối phải xếp hàng phía sau
      const blpopPromise = shared.blpop('labflow:queue:empty', 1);
      const pingPromise = shared.ping();
      const [blpopRes, pingRes] = await Promise.all([blpopPromise, pingPromise]);
      const elapsed = Math.round(performance.now() - t0);
      console.log(&#96;Shared connection: BLPOP=&#36;{blpopRes} PING=&#36;{pingRes} waited ~&#36;{elapsed} ms (hijacked!)&#96;);
    } finally {
      await shared.quit();
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident run</strong> (measured on macOS arm64, Node v26.8.1, Redis 8.2.2 — exact millisecond timings and <code>MEMORY_USAGE</code> byte counts will differ on your machine):</p>
<div class="out">=== Bug 1: LPOP loses job when worker crashes ===
Worker took via LPOP: job:pdf-101
Worker crashed before finishing job:pdf-101!
Remaining in queue: ["job:pdf-102","job:pdf-103"] (job:pdf-101 is GONE forever)

=== Bug 2: Uncapped activity feed &amp; O(N) deep offset ===
Feed LLEN=400000 ENCODING=quicklist MEMORY_USAGE=8101508 bytes
Avg LRANGE 0..19 (head): 0.061 ms | LREM tail (O(N), rm=1): 4.85 ms | LRANGE 0 -1 (399999 items): 76.31 ms

=== Bug 3: Sharing one connection for BLPOP stalls ordinary commands ===
Shared connection: BLPOP=null PING=PONG waited ~1049 ms (hijacked!)</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 1: 01-list-queue-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 01-list-queue-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const producer = new Redis({ host: '127.0.0.1', port: PORT });
  const blocker = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await producer.flushdb();

    console.log('=== Step 1: Dedicated blocking connection + priority queues ===');
    // TODO 1:
    // - Dùng kết nối &#96;blocker&#96; riêng gọi &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96;
    // - Trong khi &#96;blocker&#96; đang chờ (~100 ms sau), dùng &#96;producer&#96; kiểm &#96;INFO clients&#96; xem &#96;blocked_clients&#96;
    //   và gọi &#96;producer.ping()&#96; để chứng minh máy chủ không bị chặn.
    // - Đẩy 1 việc vào &#96;labflow:q:normal&#96;, rồi tiếp tục đẩy 1 việc vào &#96;labflow:q:urgent&#96; và 1 việc vào &#96;labflow:q:normal&#96;,
    //   dùng &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96; để chứng minh &#96;urgent&#96; luôn thắng &#96;normal&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===');
    // TODO 2:
    // - Dùng mốc &#96;now = 1765000000000&#96;.
    // - Đẩy 3 việc ('job:pdf-101', 'job:pdf-102', 'job:pdf-103') vào &#96;labflow:q:jobs&#96; bằng RPUSH.
    // - Worker 1 lấy 2 việc nguyên tử bằng &#96;blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)&#96;
    //   và ghi hạn thuê (lease) vào sorted set &#96;labflow:lease:w1&#96;:
    //     * 'job:pdf-101' hết hạn 5 giây trước (&#96;now - 5000&#96;, giả lập kẹt quá hạn 60 giây)
    //     * 'job:pdf-102' vẫn còn hạn 45 giây nữa (&#96;now + 45000&#96;, đang chạy bình thường)
    // - Viết sweeper chỉ cứu việc đã quá hạn: quét &#96;ZRANGE labflow:lease:w1 -inf now BYSCORE&#96;,
    //   với mỗi việc quá hạn thì &#96;LREM labflow:processing:w1 1 jobId&#96; (chỉ đẩy trả nếu gỡ được === 1),
    //   đẩy về đầu &#96;labflow:q:jobs&#96; bằng &#96;LPUSH&#96;, và xoá khỏi &#96;labflow:lease:w1&#96; bằng &#96;ZREM&#96;.
    //   (Chứng minh 'job:pdf-101' được cứu còn 'job:pdf-102' đang chạy không bị cướp!)
    // - Worker 2 lấy lại 'job:pdf-101' bằng &#96;blmove&#96; vào &#96;labflow:processing:w2&#96;, xử lý xong thì gỡ bằng &#96;lrem&#96;.

    console.log('&#92;n=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===');
    // TODO 3:
    // - Đẩy 250 sự kiện vào &#96;labflow:feed:A101&#96;, mỗi lượt gửi &#96;lpush&#96; + &#96;ltrim(key, 0, 99)&#96; trong một pipeline.
    // - In LLEN (phải đúng 100), OBJECT ENCODING (100 mục ngắn vẫn dưới giới hạn 8 KB mặc định —
    //   &#96;list-max-listpack-size = -2&#96; — của list nên còn là listpack), và 3 mục đầu của LRANGE 0 19.

    console.log('&#92;n=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===');
    // TODO 4:
    // - Đẩy 4 thông báo nhỏ không quan trọng vào &#96;labflow:q:batch&#96; và lấy ra 2 phần tử một lượt bằng &#96;lpop(key, 2)&#96;.
  } finally {
    await Promise.allSettled([blocker.quit(), producer.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after fixing <code>01-list-queue-fixed.mjs</code></strong> (the <code>PING</code> duration will vary slightly on your machine):</p>
<div class="out">=== Step 1: Dedicated blocking connection + priority queues ===
While worker waits: blocked_clients:1 | producer PING=PONG (0.222 ms)
Woken up immediately with: ["labflow:q:normal","mail:welcome-1"]
Priority order: 1st=["labflow:q:urgent","alert:sensor-overheat"] 2nd=["labflow:q:normal","mail:digest-2"]

=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===
Worker-1 claimed atomically: job:pdf-101 (expired lease), job:pdf-102 (active lease)
Queue now: ["job:pdf-103"]
Processing w1 before sweep: ["job:pdf-101","job:pdf-102"]
Sweeper requeued=1 (expired=["job:pdf-101"]) | Queue restored: ["job:pdf-101","job:pdf-103"]
Processing w1 untouched active jobs: ["job:pdf-102"]
Worker-2 finished=job:pdf-101 LREM=1 | processing:w2 LLEN=0

=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===
Capped feed: LLEN=100 ENCODING=listpack page1.length=20 top3=["evt:250:checkin","evt:249:checkin","evt:248:checkin"]

=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===
Batch LPOP 2: ["n1","n2"] | remaining LLEN=2</div>
<p><strong>Done when:</strong> <code>01-list-queue-buggy.mjs</code> shows <code>job:pdf-101</code> missing, <code>LLEN=400000</code>, <code>LRANGE 0 -1</code> orders of magnitude slower than <code>LRANGE 0..19</code>, and shared <code>PING</code> delayed &gt;950 ms; <code>01-list-queue-fixed.mjs</code> exits 0 with <code>blocked_clients:1</code>, <code>urgent</code> popped before <code>normal</code>, <code>Sweeper requeued=1</code> restoring only expired <code>job:pdf-101</code> while leaving active <code>job:pdf-102</code> in <code>processing:w1</code>, <code>processing:w2 LLEN=0</code>, capped feed <code>LLEN=100</code> with <code>ENCODING=listpack</code>, and <code>Batch LPOP 2</code> leaving <code>LLEN=2</code>.</p>

<h4>Task 2 — Master Set encodings, <code>SSCAN</code>, set algebra, <code>SPOP</code>, and bounded deduplication</h4>
<p><strong>Why this step:</strong> Sets deliver <code>O(1)</code> membership (<code>SISMEMBER</code>) and server-side set algebra (<code>SINTER</code>, <code>SDIFF</code>, <code>SUNION</code>, <code>SINTERCARD … LIMIT</code>), but they hide three sharp production edges (<a href="/courses/redis/learn?lessonSlug=rd-4-2-set">Lesson 4.2</a>): <code>SMEMBERS</code> is <code>O(N)</code> and blocks everyone; encoding upgrades (<code>intset</code> &rarr; <code>listpack</code> &rarr; <code>hashtable</code>) are permanent one-way trips costing ~10–23&times; more RAM per item; and sets bounded only by time (such as <code>seen:webhooks</code>) or <code>*STORE</code> destination keys without <code>EXPIRE</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>) leak memory indefinitely.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>02-set-algebra-buggy.mjs</code> to observe <code>SMEMBERS</code> pulling 80,000 items to test 1 ID, <code>seen:webhooks</code> and <code>SINTERSTORE</code> both sitting at <code>TTL=-1</code>, and a set shrunk back to 3 integers remaining permanently stuck in <code>hashtable</code>.</li>
  <li>Save <code>02-set-algebra-fixed.mjs</code> and complete <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Create <code>s:intset</code> (500 ints), <code>s:listpack</code> (50 short strings), and <code>s:hashtable</code> (500 strings); print <code>OBJECT ENCODING</code> and <code>MEMORY USAGE</code>, then prove <code>DEL</code> + rebuild restores <code>intset</code>.</li>
      <li><code>TODO 2</code>: Check membership in <code>O(1)</code> via <code>SISMEMBER</code> and batch-check 4 IDs via <code>SMISMEMBER</code> (6.2+); implement <code>scanSetAll</code> with cursor-based <code>SSCAN</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Lesson 2.3</a>) so the server never stalls.</li>
      <li><code>TODO 3</code>: Run <code>SINTER</code>, <code>SDIFF</code>, <code>SUNION</code>, early-exit <code>SINTERCARD 2 … LIMIT 1</code> (7.0+), and pipelined <code>SINTERSTORE</code> + <code>EXPIRE 60</code>.</li>
      <li><code>TODO 4</code>: Contrast <code>SRANDMEMBER key 3</code> (distinct, non-destructive), <code>SRANDMEMBER key -6</code> (with replacement, length can exceed <code>SCARD</code>), and <code>SPOP key 1</code> (atomic single-use voucher issue).</li>
      <li><code>TODO 5</code>: Implement <code>claimWebhookOnce</code> using per-event TTL keys (<code>SET labflow:seen:evt:&lt;id&gt; 1 EX 604800 NX</code>) instead of an unbounded set.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 2: 02-set-algebra-buggy.mjs
// Tái hiện 3 lỗi Set kinh điển ở LabFlow:
//   (1) SMEMBERS kéo cả 80.000 phần tử về Node chỉ để kiểm 1 phần tử có tồn tại không (chặn server!)
//   (2) Set chống trùng webhook vô hạn (không TTL từng mục) + SINTERSTORE tạo khoá tạm không có TTL
//   (3) Nâng cấp mã hoá một chiều: intset -&gt; listpack -&gt; hashtable, xoá còn 3 mục vẫn mãi là hashtable
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: SMEMBERS on an 80k-member set blocks the server ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 80000; i++) pipe.sadd('labflow:devices:active', &#96;dev:&#36;{i}&#96;);
    await pipe.exec();

    const t0 = performance.now();
    const all = await redis.smembers('labflow:devices:active');
    const found = all.includes('dev:79999');
    const smembersMs = (performance.now() - t0).toFixed(2);
    console.log(&#96;SMEMBERS fetched &#36;{all.length} items to check 1 device: found=&#36;{found} in &#36;{smembersMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Unbounded seen:webhooks set &amp; immortal SINTERSTORE key ===');
    const first = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const dup = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const seenTtl = await redis.ttl('labflow:seen:webhooks');
    console.log(&#96;seen:webhooks SADD first=&#36;{first} dup=&#36;{dup} TTL=&#36;{seenTtl} (grows forever!)&#96;);

    await redis.sadd('labflow:tag:oscilloscope', 'room:A101', 'room:A102', 'room:B201');
    await redis.sadd('labflow:tag:ac-power', 'room:A101', 'room:B201', 'room:C301');
    await redis.sinterstore('labflow:tmp:search:1', 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');
    const tmpTtl = await redis.ttl('labflow:tmp:search:1');
    console.log(&#96;SINTERSTORE dest key TTL=&#36;{tmpTtl} (-1 = leaked forever unless EXPIRE is called!)&#96;);

    console.log('&#92;n=== Bug 3: One-way encoding upgrade (hashtable never shrinks back) ===');
    await redis.sadd('labflow:perm:tmp', '1', '2', '3');
    const enc1 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.sadd('labflow:perm:tmp', 'admin');
    const enc2 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    const bulk = [];
    for (let i = 1; i &lt;= 200; i++) bulk.push(&#96;u:&#36;{i}&#96;);
    await redis.sadd('labflow:perm:tmp', ...bulk);
    const enc3 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.srem('labflow:perm:tmp', ...bulk, 'admin');
    const cardAfter = await redis.scard('labflow:perm:tmp');
    const encAfter = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    console.log(&#96;Encodings: int=&#36;{enc1} -&gt; +string=&#36;{enc2} -&gt; +200=&#36;{enc3} -&gt; after SREM to &#36;{cardAfter} ints: STILL &#36;{encAfter}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident run</strong> (<code>SMEMBERS</code> timing varies by CPU):</p>
<div class="out">=== Bug 1: SMEMBERS on an 80k-member set blocks the server ===
SMEMBERS fetched 80000 items to check 1 device: found=true in 15.62 ms

=== Bug 2: Unbounded seen:webhooks set &amp; immortal SINTERSTORE key ===
seen:webhooks SADD first=1 dup=0 TTL=-1 (grows forever!)
SINTERSTORE dest key TTL=-1 (-1 = leaked forever unless EXPIRE is called!)

=== Bug 3: One-way encoding upgrade (hashtable never shrinks back) ===
Encodings: int=intset -&gt; +string=listpack -&gt; +200=hashtable -&gt; after SREM to 3 ints: STILL hashtable</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 2: 02-set-algebra-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 02-set-algebra-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function scanSetAll(redis, key, count = 500) {
  // TODO 2b: Dùng vòng lặp SSCAN với con trỏ bắt đầu từ '0' tới khi về '0',
  // gom phần tử vào một Set JS để loại trùng lặp có thể phát sinh khi duyệt.
  throw new Error('TODO 2b not implemented');
}

async function claimWebhookOnce(redis, eventId, ttlSeconds = 604800) {
  // TODO 5: Thay set vô hạn &#96;seen:webhooks&#96; bằng khoá từng sự kiện có TTL:
  // &#96;SET labflow:seen:evt:&lt;eventId&gt; 1 EX &lt;ttlSeconds&gt; NX&#96;
  // Trả về true nếu lần đầu (OK), false nếu trùng (null).
  throw new Error('TODO 5 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===');
    // TODO 1:
    // - Tạo 3 set:
    //   &#96;s:intset&#96; gồm 500 số nguyên (1..500)
    //   &#96;s:listpack&#96; gồm 50 chuỗi ngắn (&#96;role:1&#96;..&#96;role:50&#96;)
    //   &#96;s:hashtable&#96; gồm 500 chuỗi (&#96;user:1&#96;..&#96;user:500&#96;)
    // - In OBJECT ENCODING và MEMORY USAGE của cả 3, tính byte/phần tử giữa intset và hashtable.
    // - Chứng minh tái tạo (DEL + SADD lại 3 số nguyên) đưa &#96;s:hashtable&#96; về lại &#96;intset&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===');
    // TODO 2a:
    // - Nạp 2.000 thiết bị vào &#96;labflow:devices:active&#96;.
    // - Kiểm 1 thiết bị bằng SISMEMBER và kiểm 4 thiết bị cùng lúc bằng SMISMEMBER.
    // - Gọi &#96;scanSetAll(redis, 'labflow:devices:active', 500)&#96; để đếm mà không dùng SMEMBERS.

    console.log('&#92;n=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===');
    // TODO 3:
    // - Nạp 3 tập thẻ phòng: &#96;tag:oscilloscope&#96;, &#96;tag:ac-power&#96;, &#96;tag:maintenance&#96; và 2 tập toà &#96;bldg:alpha&#96;, &#96;bldg:beta&#96;.
    // - Chạy SINTER, SDIFF, SUNION, &#96;SINTERCARD 2 tag:oscilloscope tag:ac-power LIMIT 1&#96;.
    // - Chạy SINTERSTORE kèm EXPIRE 60 trong cùng một pipeline và kiểm TTL &gt; 0.

    console.log('&#92;n=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===');
    // TODO 4:
    // - Nạp 4 mã ưu tiên vào &#96;labflow:vouchers:vip&#96;.
    // - Gọi SRANDMEMBER với count = 3 (khác nhau, SCARD giữ nguyên 4),
    //   SRANDMEMBER với count = -6 (có hoàn lại, cho phép lặp, dài đúng 6),
    //   và SPOP với count = 1 (phát 1 lần duy nhất, SCARD còn 3).

    console.log('&#92;n=== Step 5: Bounded webhook dedup via per-event TTL keys ===');
    // TODO 5: Gọi &#96;claimWebhookOnce&#96; 2 lần cho 'evt_9001' và kiểm TTL của khoá &#96;labflow:seen:evt:evt_9001&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after fixing <code>02-set-algebra-fixed.mjs</code></strong> (exact <code>MEMORY USAGE</code> bytes, <code>SSCAN</code> batch count, and the random voucher ID returned by <code>SPOP</code> will vary on your machine):</p>
<div class="out">=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===
s:intset    (500 ints) : encoding=intset mem=1056 B (2.1 B/item)
s:listpack  ( 50 strs) : encoding=listpack mem=480 B (9.6 B/item)
s:hashtable (500 strs) : encoding=hashtable mem=24184 B (48.4 B/item) | ratio=22.9x
After DEL + rebuild with 3 ints: encoding=intset

=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===
SISMEMBER dev:1999=1 | SMISMEMBER=[1,0,1,0]
SSCAN non-blocking total=2000 across 5 cursor batches

=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===
SINTER=["room:A101","room:B201"] | SDIFF=["room:A101","room:A102"] | SUNION=["room:A101","room:A102","room:B201","room:C301"]
SINTERCARD LIMIT 1=1 (early-exit) | full=2 | SINTERSTORE count=2 TTL=60s

=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===
SRANDMEMBER +3: len=3 unique=3 SCARD_still=4
SRANDMEMBER -6: len=6 (with replacement, &gt; SCARD allowed)
SPOP 1 issued=["VIP-02"] SCARD_now=3

=== Step 5: Bounded webhook dedup via per-event TTL keys ===
claimWebhookOnce first=true duplicate=false TTL=604800s (auto-expires)</div>
<p><strong>Done when:</strong> <code>s:intset</code>/<code>s:listpack</code>/<code>s:hashtable</code> report their exact three encodings with <code>hashtable</code> using &gt;10&times; more RAM than <code>intset</code> and rebuilding back to <code>intset</code> after <code>DEL</code>; <code>SMISMEMBER</code> returns <code>[1,0,1,0]</code>; <code>SSCAN</code> visits all <code>2000</code> devices; <code>SINTERCARD LIMIT 1</code> returns <code>1</code> and <code>SINTERSTORE</code> key has <code>TTL &gt; 0</code>; <code>SRANDMEMBER +3</code> leaves <code>SCARD=4</code> while <code>SPOP 1</code> reduces it to <code>3</code>; and <code>claimWebhookOnce</code> returns <code>first=true</code>, <code>duplicate=false</code>, <code>TTL &gt; 0</code>.</p>

<h4>Task 3 — Race-free leaderboards with <code>ZADD GT CH</code>, unified <code>ZRANGE</code>, tie-breaks &amp; the <code>2^53</code> double cliff</h4>
<p><strong>Why this step:</strong> A Sorted Set combines a hash table (<code>ZSCORE</code> in <code>O(1)</code>) with a skip list (<code>ZRANGE</code>/<code>ZREVRANK</code>/<code>ZCOUNT</code> in <code>O(log N)</code>) (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Lesson 4.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Lesson 4.4 Pattern 1</a>). Knowing <code>ZADD</code>'s six flags eliminates read-compare-write score races without Lua, while respecting IEEE-754 double limits prevents silent corruption of 64-bit IDs and currency.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>03-zset-leaderboard-buggy.mjs</code> to see a concurrent <code>1800</code> overwrite <code>2400</code>, snowflake ID <code>9007199254740993</code> silently collapse to <code>9007199254740992</code>, and <code>10 &times; ZINCRBY 0.1</code> drift to <code>0.9999999999999999</code>.</li>
  <li>Save <code>03-zset-leaderboard-fixed.mjs</code> and complete <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Use <code>ZADD NX</code> for initialization, fire 20 concurrent <code>ZADD GT CH</code> updates (6.2+) proving the highest score (<code>3500</code>) always wins, verify a lower score returns <code>0</code>, and bump by 50 via <code>ZADD XX INCR</code>.</li>
      <li><code>TODO 2</code>: Load the starter's 12-student <code>players</code> dataset (<code>1100..2750</code>) into <code>labflow:lb:top</code>, capping to top 10 on write via pipelined <code>ZREMRANGEBYRANK key 0 -11</code>; fetch Top 5 with <code>ZRANGE 0 4 REV WITHSCORES</code>, fetch <code>st:06</code>'s rank+score in one call via <code>ZREVRANK … WITHSCORE</code> (7.2+, add 1 for human display), check <code>null</code> for <code>st:ghost</code>, and fetch the 5-row "around me" neighborhood.</li>
      <li><code>TODO 3</code>: Demonstrate default lexicographical tie ordering (<code>REV</code> puts <code>"student:binh"</code> ahead of <code>"student:an"</code>), then implement <code>encodeTieBreakScore(points, reachedUnixSec)</code> inside <code>Number.isSafeInteger</code> so the earlier achiever ranks first.</li>
      <li><code>TODO 4</code>: Run two unified <code>ZRANGE</code> queries on <code>labflow:lb:top</code> — an exclusive-lower-bound range <code>ZRANGE labflow:lb:top (1850 +inf BYSCORE</code> and a reversed score range <code>ZRANGE labflow:lb:top 2500 -inf BYSCORE REV LIMIT 0 2</code> (remember: high bound first with <code>REV</code>!) — plus <code>ZCOUNT labflow:lb:top 1500 2300</code>; then load the starter's <code>week1</code>/<code>week2</code> datasets into <code>labflow:lb:w1</code>/<code>labflow:lb:w2</code> and merge them via <code>ZUNIONSTORE labflow:lb:combined 2 labflow:lb:w1 labflow:lb:w2 WEIGHTS 0.5 1 AGGREGATE SUM</code> paired with <code>EXPIRE 3600</code>.</li>
      <li><code>TODO 5</code>: Store 64-bit order IDs in <code>member</code> with millisecond timestamps in <code>score</code>, and accumulate rewards in integer cents via <code>ZINCRBY 10</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 3: 03-zset-leaderboard-buggy.mjs
// Tái hiện 3 lỗi Sorted Set kinh điển ở LabFlow:
//   (1) Cuộc đua đọc-so-ghi (ZSCORE -&gt; so trong Node -&gt; ZADD) làm điểm thấp đè điểm cao
//   (2) Lưu ID snowflake 64-bit làm score bị làm tròn âm thầm vì double IEEE-754 chỉ chính xác tới 2^53
//   (3) Cộng tiền thưởng bằng ZINCRBY trên số thập phân 0.1 gây trôi dạt số thực
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-compare-write race overwrites high score with lower score ===');
    await redis.zadd('labflow:lb:bug', 1500, 'student:an');

    async function naiveUpdateHighScore(newScore, delayMs) {
      const cur = Number((await redis.zscore('labflow:lb:bug', 'student:an')) ?? -Infinity);
      if (newScore &gt; cur) {
        await sleep(delayMs); // mô phỏng độ trễ mạng / xử lý giữa hai máy chủ Node
        await redis.zadd('labflow:lb:bug', newScore, 'student:an');
      }
    }
    // Hai server cùng đọc được 1500; server A có 2400 ghi trước, server B có 1800 ghi sau -&gt; 1800 thắng!
    await Promise.all([
      naiveUpdateHighScore(2400, 10),
      naiveUpdateHighScore(1800, 60),
    ]);
    const finalBugScore = await redis.zscore('labflow:lb:bug', 'student:an');
    console.log(&#96;Submitted 2400 and 1800 concurrently -&gt; stored=&#36;{finalBugScore} (expected 2400, lost high score!)&#96;);

    console.log('&#92;n=== Bug 2: 64-bit snowflake ID silently rounded in IEEE-754 double ===');
    await redis.call('ZADD', 'labflow:snowflakes', '9007199254740993', 'req:A', '9007199254740994', 'req:B');
    const scoreA = await redis.zscore('labflow:snowflakes', 'req:A');
    const scoreB = await redis.zscore('labflow:snowflakes', 'req:B');
    console.log(&#96;Input 9007199254740993 -&gt; stored=&#36;{scoreA} (silently rounded to 2^53!)&#96;);
    console.log(&#96;Input 9007199254740994 -&gt; stored=&#36;{scoreB}&#96;);

    console.log('&#92;n=== Bug 3: Floating-point drift when accumulating money with ZINCRBY ===');
    for (let i = 0; i &lt; 10; i++) {
      await redis.zincrby('labflow:reward:usd', 0.1, 'student:an');
    }
    const drifted = await redis.zscore('labflow:reward:usd', 'student:an');
    console.log(&#96;10 x ZINCRBY 0.1 -&gt; stored=&#36;{drifted} (exact 1.0 expected, binary float drifted!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident run:</strong></p>
<div class="out">=== Bug 1: Read-compare-write race overwrites high score with lower score ===
Submitted 2400 and 1800 concurrently -&gt; stored=1800 (expected 2400, lost high score!)

=== Bug 2: 64-bit snowflake ID silently rounded in IEEE-754 double ===
Input 9007199254740993 -&gt; stored=9007199254740992 (silently rounded to 2^53!)
Input 9007199254740994 -&gt; stored=9007199254740994

=== Bug 3: Floating-point drift when accumulating money with ZINCRBY ===
10 x ZINCRBY 0.1 -&gt; stored=0.9999999999999999 (exact 1.0 expected, binary float drifted!)</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 3: 03-zset-leaderboard-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 03-zset-leaderboard-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function encodeTieBreakScore(points, reachedUnixSec) {
  // TODO 3: Ghép điểm (&#96;points&#96;) và thời điểm đảo ngược (reachedUnixSec nhỏ hơn -&gt; phần phụ lớn hơn)
  // vào một số nguyên an toàn &lt;= 2^53 (9_007_199_254_740_991), sao cho điểm cao hơn luôn đứng trên
  // và bằng điểm thì ai đạt TRƯỚC đứng trên. Kiểm tra an toàn bằng &#96;Number.isSafeInteger(score)&#96;.
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===');
    // TODO 1:
    // - Đặt điểm khởi đầu bằng &#96;ZADD labflow:lb:s1 NX 1500 student:an&#96;.
    // - Thử ghi đè bằng &#96;ZADD ... NX 9999 student:an&#96; (phải trả 0, điểm vẫn 1500).
    // - Chạy 20 cập nhật đồng thời (từ 1600 tới 3500 theo thứ tự xáo trộn) bằng &#96;ZADD key GT CH &lt;score&gt; student:an&#96;.
    // - Chứng minh điểm cuối cùng LUÔN là 3500, thử hạ xuống 2000 bằng &#96;XX GT CH&#96; trả về 0, rồi cộng 50 bằng &#96;XX INCR&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===');
    const players = [
      [1100, 'st:01'], [1250, 'st:02'], [1400, 'st:03'], [1550, 'st:04'],
      [1700, 'st:05'], [1850, 'st:06'], [2000, 'st:07'], [2150, 'st:08'],
      [2300, 'st:09'], [2450, 'st:10'], [2600, 'st:11'], [2750, 'st:12'],
    ];
    // TODO 2:
    // - Nạp lần lượt 12 sinh viên trong &#96;players&#96; vào &#96;labflow:lb:top&#96;, mỗi lượt cắt trần giữ top 10 bằng &#96;ZREMRANGEBYRANK key 0 -11&#96;.
    // - Lấy top 5 bằng &#96;ZRANGE labflow:lb:top 0 4 REV WITHSCORES&#96;.
    // - Lấy hạng + điểm của &#96;st:06&#96; bằng &#96;ZREVRANK labflow:lb:top st:06 WITHSCORE&#96; (7.2+), cộng 1 thành hạng 1-based.
    // - Lấy lát cắt "những người quanh tôi" (2 trên + mình + 2 dưới) và kiểm chứng &#96;st:ghost&#96; trả null.

    console.log('&#92;n=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===');
    // TODO 3:
    // - Chứng minh bằng điểm mặc định: &#96;student:an&#96; và &#96;student:binh&#96; cùng 2000 điểm -&gt; &#96;ZRANGE ... REV&#96; xếp &#96;binh&#96; trước &#96;an&#96;
    //   (vì REV đảo ngược thứ tự byte: "binh" &gt; "an"!).
    // - Dùng &#96;encodeTieBreakScore&#96; sao cho &#96;student:an&#96; đạt 2000 lúc t=1760001000 đứng TRƯỚC &#96;student:binh&#96; đạt 2000 lúc t=1760001050.

    console.log('&#92;n=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===');
    const week1 = [[100, 'st:06'], [200, 'st:09']];
    const week2 = [[150, 'st:06'], [80, 'st:12']];
    // TODO 4:
    // - Trên &#96;labflow:lb:top&#96;, chạy hai lệnh ZRANGE hợp nhất:
    //     1) &#96;ZRANGE labflow:lb:top (1850 +inf BYSCORE&#96; (đầu mút mở dưới)
    //     2) &#96;ZRANGE labflow:lb:top 2500 -inf BYSCORE REV LIMIT 0 2&#96; (nhớ đầu mút cao trước khi có REV!)
    //   và đếm &#96;ZCOUNT labflow:lb:top 1500 2300&#96;.
    // - Nạp &#96;week1&#96; vào &#96;labflow:lb:w1&#96; và &#96;week2&#96; vào &#96;labflow:lb:w2&#96;, rồi gộp vào &#96;labflow:lb:combined&#96; bằng
    //   &#96;ZUNIONSTORE labflow:lb:combined 2 labflow:lb:w1 labflow:lb:w2 WEIGHTS 0.5 1 AGGREGATE SUM&#96;
    //   kèm &#96;EXPIRE labflow:lb:combined 3600&#96; trong pipeline.

    console.log('&#92;n=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===');
    // TODO 5:
    // - Lưu ID 64-bit &#96;'9007199254740993'&#96; và &#96;'9007199254740994'&#96; vào &#96;member&#96;, mốc &#96;tsMs = 1765000000123&#96; (và &#96;tsMs + 1&#96;) vào &#96;score&#96;.
    // - Cộng 10 lần 10 cents (số nguyên) bằng &#96;ZINCRBY&#96; -&gt; chính xác 100 cents (= $1.00, không trôi dạt).
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after fixing <code>03-zset-leaderboard-fixed.mjs</code>:</strong></p>
<div class="out">=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===
NX init=1 NX overwrite=0 | after 20 concurrent GT=3500 | GT downgrade=0 | XX INCR +50=3550

=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===
Capped ZCARD=10 (st:01 &amp; st:02 trimmed)
Top 5: ["st:12","2750","st:11","2600","st:10","2450","st:09","2300","st:08","2150"]
st:06 displayRank=#7 score=1850 | ghost=null
Around st:06: ["st:08","2150","st:07","2000","st:06","1850","st:05","1700","st:04","1550"]

=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===
Default REV tie (lexicographical): ["student:binh","student:an"]
Composite REV tie (first-to-reach wins): ["student:an","student:binh"]

=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===
BYSCORE (1850..+inf=["st:07","st:08","st:09","st:10","st:11","st:12"] | REV LIMIT 0 2 &lt;=2500=["st:10","st:09"] | ZCOUNT 1500..2300=6
ZUNIONSTORE (0.5*w1 + 1*w2): ["st:06","200","st:09","100","st:12","80"] | TTL=3600s

=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===
64-bit IDs preserved in member: ["9007199254740993","9007199254740994"] | 10 x 10 cents=100 cents ($1.00)</div>
<p><strong>Done when:</strong> <code>after 20 concurrent GT=3500</code> and <code>GT downgrade=0</code>; <code>Capped ZCARD=10</code>, <code>st:06 displayRank=#7 score=1850 | ghost=null</code>; composite tie-break orders <code>["student:an","student:binh"]</code>; <code>ZUNIONSTORE</code> returns <code>st:06=200</code> with <code>TTL &gt; 0</code>; and <code>9007199254740993</code> is preserved intact alongside exact <code>100 cents</code>.</p>

<h4>Task 4 — Build the other four Sorted Set patterns: <code>ZREM</code> scheduler, sliding window, secondary index &amp; <code>BYLEX</code> autocomplete</h4>
<p><strong>Why this step:</strong> The exact same Sorted Set structure powers four completely different production systems (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Lesson 4.4 Patterns 2–5</a>) — and every one of them has a silent edge case that only appears under concurrency or real user text.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>04-zset-patterns-buggy.mjs</code> to see two workers both fire the same reminder job, 5 same-millisecond requests collapse into <code>ZCARD=1</code> with <code>TTL=-1</code>, and a single score of <code>1</code> plus one capital letter silently hide two rooms from <code>ZRANGE … BYLEX</code>.</li>
  <li>Save <code>04-zset-patterns-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code> (<strong>Delayed job scheduler</strong>): Load the starter's 4 entries in <code>scheduledJobs</code> into <code>labflow:jobs:scheduled</code>, cancel <code>'remind:cancelled-99'</code> via <code>ZREM</code>, then run 10 concurrent workers polling <code>ZRANGE labflow:jobs:scheduled -inf now BYSCORE LIMIT 0 10</code> and competing via <code>ZREM === 1</code> to push winners onto <code>RPUSH labflow:q:reminders</code>. <em>Note:</em> the tiny crash gap between <code>ZREM</code> and <code>RPUSH</code> is closed atomically with <code>MULTI</code>/Lua in <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a> (and handled inside BullMQ in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4</a>).</li>
      <li><code>TODO 2</code> (<strong>Sliding window</strong>): Give every event a unique member (<code>&#36;{ts}-&#36;{seq}</code>), prune expired entries with <code>ZREMRANGEBYSCORE</code> <em>before</em> counting <code>ZCARD</code>, and set <code>EXPIRE 120</code> (2&times; window) inside one pipeline.</li>
      <li><code>TODO 3</code> (<strong>Secondary index</strong>): Load the starter's <code>deposits</code> and <code>bookings</code> arrays; query equipment deposits in <code>100000..500000</code> VND via <code>ZRANGE labflow:idx:deposit 100000 500000 BYSCORE LIMIT 0 20</code> + <code>ZCOUNT</code>, and fetch the 2 newest bookings via <code>ZRANGE labflow:idx:bookings:new +inf -inf BYSCORE REV LIMIT 0 2</code>.</li>
      <li><code>TODO 4</code> (<strong>Guarded Vietnamese <code>BYLEX</code> autocomplete</strong>): Enforce <code>score === 0</code> inside <code>addAutocompleteItem</code>, load the starter's 5 <code>rooms</code> (normalized as <code>"normalized|Display Label"</code>), verify passing <code>'Phòng C301'</code> with <code>score = 1</code> throws an Error, and query with a true single-byte <code>0xFF</code> upper bound (<code>Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])])</code> — avoiding the Node UTF-8 pitfall where <code>"&#92;u00ff"</code> encodes as two bytes <code>0xC3 0xBF</code>!).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 4: 04-zset-patterns-buggy.mjs
// Tái hiện 3 lỗi âm thầm ở các khuôn mẫu Sorted Set:
//   (1) Bộ hẹn giờ không dùng ZREM để nhận việc nguyên tử -&gt; nhiều worker chạy trùng cùng 1 job
//   (2) Cửa sổ trượt dùng chính timestamp &#96;now&#96; làm member (mất request cùng mili giây) và quên EXPIRE
//   (3) Gợi ý gõ BYLEX bị lẫn 1 mục có score=1 (thay vì 0) + chữ hoa -&gt; trả thiếu/sai âm thầm không lỗi!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Delayed scheduler without ZREM claim runs the same job twice ===');
    const now = 1765000000000;
    await redis.zadd('labflow:sched:bug', now - 1000, 'remind:return-oscilloscope-42');

    // Hai worker cùng thăm dò ZRANGE BYSCORE mà không dùng ZREM === 1 làm khoá nhận việc
    const [w1Due, w2Due] = await Promise.all([
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
    ]);
    console.log(&#96;Worker-1 saw: &#36;{JSON.stringify(w1Due)} | Worker-2 saw: &#36;{JSON.stringify(w2Due)} -&gt; BOTH send duplicate email!&#96;);

    console.log('&#92;n=== Bug 2: Sliding window overwrites same-ms requests &amp; leaks empty key ===');
    const sameMs = 1765000050000;
    for (let i = 0; i &lt; 5; i++) {
      // LỖI: member chỉ là chuỗi &#96;&#36;{sameMs}&#96; -&gt; 5 request cùng mili giây đè thành 1!
      await redis.zadd('labflow:rl:bug:u1', sameMs, String(sameMs));
    }
    const buggyCount = await redis.zcard('labflow:rl:bug:u1');
    const buggyTtl = await redis.ttl('labflow:rl:bug:u1');
    console.log(&#96;5 requests at same ms -&gt; ZCARD=&#36;{buggyCount} (lost 4!) | TTL=&#36;{buggyTtl} (leaked forever!)&#96;);

    console.log('&#92;n=== Bug 3: Non-zero score &amp; unnormalized case silently corrupt ZRANGE BYLEX ===');
    await redis.zadd(
      'labflow:ac:bug',
      0, 'phong a101',
      0, 'phong a102',
      1, 'phong a103',     // LỖI: đồng nghiệp lỡ truyền điểm 1 thay vì 0!
      0, 'Phong a104',     // LỖI: chữ P viết hoa (0x50 &lt; 0x70) nằm xa 'p'!
      0, 'phong b201',
    );
    const maxBound = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
    const buggySuggest = await redis.call('ZRANGE', 'labflow:ac:bug', '[phong a', maxBound, 'BYLEX');
    console.log(&#96;Prefix "phong a" returned: &#36;{JSON.stringify(buggySuggest)} (missed phong a103 &amp; Phong a104 with ZERO errors!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident run:</strong></p>
<div class="out">=== Bug 1: Delayed scheduler without ZREM claim runs the same job twice ===
Worker-1 saw: ["remind:return-oscilloscope-42"] | Worker-2 saw: ["remind:return-oscilloscope-42"] -&gt; BOTH send duplicate email!

=== Bug 2: Sliding window overwrites same-ms requests &amp; leaks empty key ===
5 requests at same ms -&gt; ZCARD=1 (lost 4!) | TTL=-1 (leaked forever!)

=== Bug 3: Non-zero score &amp; unnormalized case silently corrupt ZRANGE BYLEX ===
Prefix "phong a" returned: ["phong a101","phong a102"] (missed phong a103 &amp; Phong a104 with ZERO errors!)</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 4: 04-zset-patterns-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 04-zset-patterns-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function normalizeTerm(label) {
  // Chuẩn hoá tiếng Việt không dấu, chữ thường, giữ nhãn hiển thị sau dấu '|'
  const norm = label
    .normalize('NFD')
    .replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
  return &#96;&#36;{norm}|&#36;{label}&#96;;
}

async function addAutocompleteItem(redis, key, label, score = 0) {
  // TODO 4a: Từ chối ngay nếu score !== 0 (bảo vệ bất biến của ZRANGE BYLEX),
  // rồi ghi &#96;ZADD key 0 &lt;normalizeTerm(label)&gt;&#96;.
  throw new Error('TODO 4a not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Delayed job scheduler with atomic ZREM claim ===');
    const now = 1765000000000;
    const scheduledJobs = [
      [now - 5000, 'remind:oscilloscope-42'],
      [now - 1000, 'remind:arduino-kit-17'],
      [now - 2000, 'remind:cancelled-99'],
      [now + 60000, 'remind:future-room-B201'],
    ];
    // TODO 1:
    // - Nạp 4 việc trong &#96;scheduledJobs&#96; vào &#96;labflow:jobs:scheduled&#96;, rồi huỷ &#96;'remind:cancelled-99'&#96; bằng &#96;ZREM&#96;.
    // - Cho 10 worker song song cùng đọc &#96;ZRANGE labflow:jobs:scheduled -inf now BYSCORE LIMIT 0 10&#96;,
    //   rồi từng worker gọi &#96;ZREM&#96; để giành việc; chỉ worker nhận lại 1 mới đẩy sang &#96;RPUSH labflow:q:reminders&#96;.
    // - Chứng minh tổng số lần nhận thành công đúng bằng 2 và &#96;labflow:jobs:scheduled&#96; còn đúng &#96;'remind:future-room-B201'&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===');
    // TODO 2:
    // - Cài cửa sổ trượt 60_000 ms trên &#96;labflow:rl:u42&#96;:
    //   1) Ghi 2 request cũ lúc &#96;now - 90_000&#96; và &#96;now - 70_000&#96; (member &#96;&#36;{ts}-&#36;{seq}&#96;).
    //   2) Ghi 5 request mới cùng 1 mili giây &#96;now&#96; với hậu tố duy nhất &#96;&#36;{now}-&#36;{seq}&#96;.
    //   3) Trong 1 pipeline: &#96;ZREMRANGEBYSCORE key -inf (&#36;{now - 60000}&#96;, &#96;ZCARD key&#96;, &#96;EXPIRE key 120&#96;.
    // - Chứng minh 2 request cũ bị quét sạch, ZCARD === 5, và TTL &gt; 0.

    console.log('&#92;n=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===');
    const deposits = [
      [50000, 'eq:hdmi-cable'],
      [150000, 'eq:arduino-uno'],
      [300000, 'eq:raspberry-pi5'],
      [450000, 'eq:logic-analyzer'],
      [900000, 'eq:oscilloscope-pro'],
    ];
    const bookings = [
      [now - 30000, 'bk:101'],
      [now - 10000, 'bk:102'],
      [now - 1000, 'bk:103'],
    ];
    // TODO 3:
    // - Nạp &#96;deposits&#96; vào &#96;labflow:idx:deposit&#96;, truy vấn khoảng &#96;100000..500000&#96; bằng
    //   &#96;ZRANGE labflow:idx:deposit 100000 500000 BYSCORE LIMIT 0 20&#96; và tổng bằng &#96;ZCOUNT&#96;.
    // - Nạp &#96;bookings&#96; vào &#96;labflow:idx:bookings:new&#96; và đọc 2 đơn mới nhất bằng
    //   &#96;ZRANGE labflow:idx:bookings:new +inf -inf BYSCORE REV LIMIT 0 2&#96;.

    console.log('&#92;n=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===');
    const rooms = ['Phòng A101', 'Phòng A102', 'Phòng A103', 'Phòng A104', 'Phòng B201'];
    // TODO 4b:
    // - Gọi &#96;addAutocompleteItem&#96; nạp 5 phòng trong &#96;rooms&#96; vào &#96;labflow:ac:rooms&#96;.
    // - Xác nhận gọi &#96;addAutocompleteItem(redis, 'labflow:ac:rooms', 'Phòng C301', 1)&#96; bị từ chối bằng Error.
    // - Truy vấn tiền tố &#96;'phong a'&#96; bằng &#96;ZRANGE key '[phong a' &lt;Buffer('[phong a' + 0xff)&gt; BYLEX LIMIT 0 10&#96;
    //   và đếm tổng bằng &#96;ZLEXCOUNT&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after fixing <code>04-zset-patterns-fixed.mjs</code>:</strong></p>
<div class="out">=== Step 1: Delayed job scheduler with atomic ZREM claim ===
10 concurrent workers -&gt; totalClaimed=2 queued=["remind:arduino-kit-17","remind:oscilloscope-42"]
Future jobs untouched: ["remind:future-room-B201"]

=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===
Pruned old=2 | Active in 60s window=5 (all 5 same-ms kept!) | TTL=120s

=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===
Deposit 100k..500k VND: items=["eq:arduino-uno","eq:raspberry-pi5","eq:logic-analyzer"] total=3
Newest 2 bookings: ["bk:103","bk:102"]

=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===
Guard blocked bad write: ZRANGE BYLEX requires all scores === 0 (rejected score=1 for "Phòng C301")
Prefix "phong a" (guard=true): ZLEXCOUNT=4 labels=["Phòng A101","Phòng A102","Phòng A103","Phòng A104"]</div>
<p><strong>Done when:</strong> 10 concurrent workers achieve exact <code>totalClaimed=2</code> with the future job untouched; sliding window prunes <code>2</code> old items, retains all <code>5</code> same-ms requests, and has <code>TTL &gt; 0</code>; secondary index returns <code>total=3</code> and newest <code>["bk:103","bk:102"]</code>; and <code>addAutocompleteItem</code> throws on <code>score=1</code> while returning <code>ZLEXCOUNT=4</code> matching all four A-wing rooms.</p>

<h4>Task 5 — Prove the <code>1 : 5 : 9</code> RAM ratio, expose the <code>LPOS</code> trap, and master Geo (with stale-device eviction)</h4>
<p><strong>Why this step:</strong> Lists, Sets, and Sorted Sets overlap enough that almost any collection can be crammed into the wrong one — and everything looks fine on 20 test rows (<a href="/courses/redis/learn?lessonSlug=rd-4-5-chon-cau-truc">Lesson 4.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3</a>). Measuring real memory and latency on 30,000 items makes the cost impossible to ignore, and inspecting Geo reveals that it is literally a Sorted Set storing 52-bit geohashes — meaning it inherits every Sorted Set capability and every Sorted Set trap.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save <code>05-choose-and-geo.mjs</code> and complete <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Load the exact same 30,000 events (<code>evt:0</code>…<code>evt:29999</code>) into <code>ev:list</code>, <code>ev:set</code>, and <code>ev:zset</code> via pipelined batches; print <code>OBJECT ENCODING</code>, <code>MEMORY USAGE</code>, bytes/item, and ratio vs List.</li>
      <li><code>TODO 2</code>: Benchmark <strong>1,000 pipelined calls</strong> of each lookup for the tail element <code>evt:29999</code> — eliminating per-command network round-trip noise — across <code>SISMEMBER</code> (<code>O(1)</code>), <code>ZSCORE</code> (<code>O(1)</code>), <code>ZRANK</code> (<code>O(log N)</code>), and <code>LPOS</code> (<code>O(N)</code>), and print the <code>LPOS / SISMEMBER</code> ratio.</li>
      <li><code>TODO 3</code>: Implement <code>chooseStructure(req)</code> selecting by the <em>questions asked</em> (<code>list</code>, <code>set</code>, <code>zset</code>, <code>stream</code>, <code>hll</code>, <code>hash</code>) and verify all 6 LabFlow cases.</li>
      <li><code>TODO 4</code>: Load Hanoi, Da Nang, and Ho Chi Minh City with <code>GEOADD</code>; inspect <code>TYPE</code> (<code>zset</code>), <code>OBJECT ENCODING</code> (<code>listpack</code>), <code>ZSCORE</code> (52-bit geohash &lt; <code>2^53</code>), <code>GEODIST … km</code> (~605.5 km Hanoi&ndash;Da Nang), and compare <code>BYBOX 900 900 km</code> (a 900 km &times; 900 km rectangle whose 450 km half-height is smaller than Hanoi&ndash;Da Nang's ~551 km north&ndash;south offset, dropping Da Nang!) against <code>BYBOX 1400 1400 km</code> (half-side 700 km) and <code>BYRADIUS 700 km WITHDIST</code>.</li>
      <li><code>TODO 5</code>: Because Geo has no per-member TTL, load the starter's <code>cartsGeo</code> into <code>labflow:geo:carts</code> and <code>cartsLastSeen</code> into <code>labflow:geo:carts:seen</code> (score = <code>lastSeenMs</code>); sweep stale carts older than 5 minutes (<code>cutoff = now - 300000</code>) using <code>ZRANGE … BYSCORE</code> and <code>ZREM</code> them from <em>both</em> keys in one pipeline.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 5: 05-choose-and-geo.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 05-choose-and-geo.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseStructure(requirement) {
  // TODO 3: Trả về một trong: 'list' | 'set' | 'zset' | 'stream' | 'hll' | 'hash'
  // Dựa trên câu hỏi của ứng dụng (Bài 4.5), KHÔNG dựa trên hình dạng dữ liệu:
  //   - needsAckAndReplay -&gt; 'stream'
  //   - exactCountNotNeeded &amp;&amp; scaleMillions -&gt; 'hll'
  //   - objectFieldUpdates -&gt; 'hash'
  //   - needsOrderOrRangeOrRank -&gt; 'zset'
  //   - needsMembershipOrAlgebra -&gt; 'set'
  //   - needsDuplicatesOrFifo -&gt; 'list'
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===');
    // TODO 1:
    // - Nạp 30.000 sự kiện &#96;evt:0&#96;..&#96;evt:29999&#96; vào 3 khoá:
    //   &#96;ev:list&#96; (RPUSH), &#96;ev:set&#96; (SADD), &#96;ev:zset&#96; (ZADD với score = 1765000000 + i) bằng pipeline.
    // - In OBJECT ENCODING, MEMORY USAGE, byte/phần tử và tỉ lệ so với &#96;ev:list&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===');
    // TODO 2:
    // - Gửi 1.000 lượt mỗi lệnh trong MỘT pipeline (khử nhiễu thời gian vòng mạng RTT) để tìm phần tử cuối &#96;evt:29999&#96;:
    //   SISMEMBER ev:set evt:29999 (O(1))
    //   ZSCORE    ev:zset evt:29999 (O(1))
    //   ZRANK     ev:zset evt:29999 (O(log N))
    //   LPOS      ev:list evt:29999 (O(N) — đi bộ hết 30.000 phần tử!)
    // - In tổng thời gian (ms) của 1.000 lượt cho cả 4 lệnh và tỉ lệ &#96;LPOS / SISMEMBER&#96;.

    console.log('&#92;n=== Step 3: Decision matrix — choose by the question you ask ===');
    // TODO 3: Kiểm chứng &#96;chooseStructure&#96; trên 6 bài toán thật của LabFlow.

    console.log('&#92;n=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===');
    // TODO 4:
    // - Dùng GEOADD nạp 3 điểm vào &#96;labflow:campuses&#96;:
    //   Hà Nội (105.8542, 21.0285, 'hanoi'), Đà Nẵng (108.2208, 16.0678, 'danang'), TP.HCM (106.6822, 10.7626, 'hcmc').
    // - Kiểm TYPE (phải là 'zset'), OBJECT ENCODING ('listpack'), và ZSCORE 'hanoi' (geohash 52-bit &lt; 2^53).
    // - Tính khoảng cách Hà Nội &lt;-&gt; Đà Nẵng bằng GEODIST ... km.
    // - Chạy GEOSEARCH FROMMEMBER hanoi BYBOX 900 900 km ASC (chỉ có hanoi vì hộp cao 900 km, nửa cạnh 450 km,
    //   Hà Nội–Đà Nẵng lệch bắc–nam ~551 km!) so với BYBOX 1400 1400 km ASC và BYRADIUS 700 km ASC WITHDIST.

    console.log('&#92;n=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===');
    const now = 1765000000000;
    const cartsGeo = [
      [105.5252, 21.0124, 'cart:01'],
      [105.5260, 21.0130, 'cart:02'],
      [105.5270, 21.0135, 'cart:03'],
    ];
    const cartsLastSeen = [
      [now - 600000, 'cart:01'], // mất tín hiệu 10 phút trước
      [now - 420000, 'cart:02'], // mất tín hiệu 7 phút trước
      [now - 30000, 'cart:03'],  // mới báo 30 giây trước
    ];
    // TODO 5:
    // - Nạp &#96;cartsGeo&#96; vào &#96;labflow:geo:carts&#96; (GEOADD) và &#96;cartsLastSeen&#96; vào &#96;labflow:geo:carts:seen&#96; (ZADD).
    // - Với ngưỡng &#96;cutoff = now - 300000&#96; (5 phút), quét &#96;ZRANGE labflow:geo:carts:seen -inf cutoff BYSCORE&#96;
    //   rồi dùng &#96;ZREM&#96; xoá các thiết bị cũ khỏi CẢ HAI khoá trong một pipeline.
    // - Chứng minh &#96;ZCARD labflow:geo:carts === 1&#96; và chỉ còn &#96;'cart:03'&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output after completing <code>05-choose-and-geo.mjs</code></strong> (measured on macOS arm64, Node v26.8.1, Redis 8.2.2 — exact byte counts and millisecond timings will differ on your machine, but the ~<code>1 : 5 : 9</code> shape and <code>LPOS</code> slowdown remain clear):</p>
<div class="out">=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===
ev:list  encoding=quicklist  mem= 294282 B (  9.8 B/item | 1.0x list)
ev:set   encoding=hashtable  mem=1462232 B ( 48.7 B/item | 5.0x list)
ev:zset  encoding=skiplist   mem=2854920 B ( 95.2 B/item | 9.7x list)

=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===
Total for 1000 pipelined calls: SISMEMBER=3.72ms | ZSCORE=1.70ms | ZRANK=3.34ms | LPOS(O(N))=394.05ms (105.8x SISMEMBER)

=== Step 3: Decision matrix — choose by the question you ask ===
- Capped activity log (duplicates ok)        -&gt; list   (ok=true)
- Room tag filter &amp; role membership          -&gt; set    (ok=true)
- Top rooms &amp; delayed return reminders       -&gt; zset   (ok=true)
- Job queue needing ACK, retry &amp; DLQ         -&gt; stream (ok=true)
- Unique visitors across 10M IPs (~1% err)   -&gt; hll    (ok=true)
- Room profile with per-field updates        -&gt; hash   (ok=true)
Decision matrix allMatched=true

=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===
TYPE=zset ENCODING=listpack ZSCORE(hanoi)=3973593206939046 (&lt; 2^53: true)
GEODIST hanoi&lt;-&gt;danang=605.5281 km
BYBOX 900x900 (half-height=450km &lt; ~551km N-S): ["hanoi"] | BYBOX 1400x1400 (half=700km): ["hanoi","danang"]
BYRADIUS 700km WITHDIST: [["hanoi","0.0000"],["danang","605.5281"]]

=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===
Evicted stale=["cart:01","cart:02"] | Remaining active carts=["cart:03"] (ZCARD=1)</div>
<p><strong>Done when:</strong> Encodings are <code>quicklist</code> / <code>hashtable</code> / <code>skiplist</code> with <code>ev:set</code> ~4–6&times; and <code>ev:zset</code> ~8–11&times; larger than <code>ev:list</code>; over 1,000 pipelined calls, <code>LPOS</code> takes at least 2&times; (typically 20&times;&ndash;150&times;) longer than <code>SISMEMBER</code> (if background CPU spikes skew a run, re-run once); <code>Decision matrix allMatched=true</code>; Geo reports <code>TYPE=zset</code>, <code>ZSCORE &lt; 2^53</code>, <code>BYBOX 900x900</code> returns <code>["hanoi"]</code> while <code>BYBOX 1400x1400</code> and <code>BYRADIUS 700km</code> return both <code>hanoi</code> and <code>danang</code>; and the sweeper leaves only <code>["cart:03"]</code> (<code>ZCARD=1</code>).</p>

<h4>Task 6 — 2 AM Mystery PR Audit: hunt down four silent Chapter 4 bug groups</h4>
<p><strong>Why this step:</strong> Real production incidents rarely throw an exception on your laptop. They look like clean code that passes small tests and quietly drops jobs, leaks memory, rounds IDs, or hides search results once traffic arrives. This final task gives you an unannotated PR (<code>06-mystery-pr-audit.mjs</code>) structured into <strong>four numbered blocks</strong> corresponding to <strong>four silent bug groups</strong> across Lessons 4.1–4.5.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>06-mystery-pr-audit.mjs</code> without peeking at the hints.</li>
  <li>Inspect its output and check every key left in Redis (<code>LLEN</code>, <code>TTL</code>, <code>ZSCORE</code>, <code>ZRANGE … BYLEX</code>, <code>GEOSEARCH</code>). Document all <strong>four bug groups</strong> (matching blocks 1–4 in <code>dispatchAndSearchPr</code>) and why each breaks in production:
    <ul>
      <li><strong>Group 1 — List (queue + feed):</strong> unreliable <code>LPOP</code> (drops <code>loan:1</code> on crash) and uncapped <code>pr:feed:lab</code> (grows to 180 instead of capped 100 via pipelined <code>LTRIM 0 99</code>).</li>
      <li><strong>Group 2 — Set temporary key:</strong> <code>SINTERSTORE</code> creates <code>pr:tmp:eligible</code> with no <code>EXPIRE</code> (<code>tmpTtl=-1</code>, leaking forever). <em>(Note: <code>SMEMBERS</code> on this 1-room intersection is NOT a bug here — only unbounded/large sets require <code>SSCAN</code>.)</em></li>
      <li><strong>Group 3 — Sorted Set data (<code>BYLEX</code> + 64-bit ID):</strong> score <code>1</code> on <code>'phong a102'</code> silently breaks <code>BYLEX</code>, and storing 64-bit ID <code>'9007199254740993'</code> as a score rounds it to <code>9007199254740992</code>.</li>
      <li><strong>Group 4 — Geo (<code>BYBOX</code>):</strong> <code>BYBOX 900 900 km</code> has a 450 km half-height (&lt; ~551 km Hanoi&ndash;Da Nang north&ndash;south offset), silently dropping <code>'danang'</code> when the intent is a 700 km radius search.</li>
    </ul>
  </li>
  <li>Create <code>06-mystery-pr-audit-fixed.mjs</code> fixing all four bug groups and printing two verification lines in this exact format:
    <ul>
      <li><code>Fixed output: &#36;{JSON.stringify(res)}</code> (with <code>{ job, eligible, suggestions, nearby }</code>)</li>
      <li><code>Post-check: inFlight=&#36;{JSON.stringify(inFlight)} feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl}s exactOrders=&#36;{JSON.stringify(exactOrders)}</code> — where <code>inFlight</code> is <code>LRANGE pr:processing:w1 0 -1</code>, <code>feedLen</code> is <code>LLEN pr:feed:lab</code>, <code>tmpTtl</code> is <code>TTL pr:tmp:eligible</code>, and <code>exactOrders</code> is <code>ZRANGE pr:orders 0 -1</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Nhiệm vụ 6 (Bắt lỗi PR lúc 2 giờ sáng): 06-mystery-pr-audit.mjs
// Cố tình KHÔNG ghi chú lỗi — hãy chạy, soi trạng thái Redis, tìm ra ĐỦ 4 nhóm lỗi âm thầm (ứng với 4 khối đánh số) rồi viết bản sửa!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function dispatchAndSearchPr(redis) {
  // 1. Lấy việc từ hàng đợi và ghi nhật ký phòng
  await redis.rpush('pr:queue:lending', 'loan:1', 'loan:2');
  const job = await redis.lpop('pr:queue:lending');
  // (giả sử tiến trình tắt ngang ngay lúc đang xử lý &#96;job&#96;)
  for (let i = 1; i &lt;= 180; i++) {
    await redis.lpush('pr:feed:lab', &#96;ev:&#36;{i}&#96;);
  }

  // 2. Lọc phòng đủ điều kiện rồi đếm thành viên
  await redis.sadd('pr:tag:hdmi', 'room:A101', 'room:B201');
  await redis.sadd('pr:tag:mic', 'room:A101', 'room:C301');
  await redis.sinterstore('pr:tmp:eligible', 'pr:tag:hdmi', 'pr:tag:mic');
  const eligible = await redis.smembers('pr:tmp:eligible');

  // 3. Gợi ý gõ phòng và lưu mã đơn 64-bit làm điểm
  await redis.zadd('pr:ac:rooms', 0, 'phong a101', 1, 'phong a102', 0, 'phong b201');
  const upper = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
  const suggestions = await redis.call('ZRANGE', 'pr:ac:rooms', '[phong a', upper, 'BYLEX');
  await redis.call('ZADD', 'pr:orders', '9007199254740993', 'ord:first');

  // 4. Tìm cơ sở gần Hà Nội trong khoảng 700 km
  await redis.geoadd('pr:sites', 105.8542, 21.0285, 'hanoi', 108.2208, 16.0678, 'danang');
  const nearby = await redis.call('GEOSEARCH', 'pr:sites', 'FROMMEMBER', 'hanoi', 'BYBOX', 900, 900, 'km', 'ASC');

  return { job, eligible, suggestions, nearby };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await dispatchAndSearchPr(redis);
    const feedLen = await redis.llen('pr:feed:lab');
    const tmpTtl = await redis.ttl('pr:tmp:eligible');
    const ordScore = await redis.zscore('pr:orders', 'ord:first');
    console.log(&#96;PR output: &#36;{JSON.stringify(res)}&#96;);
    console.log(&#96;Post-check: feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl} ordScore=&#36;{ordScore} queueLeft=&#36;{await redis.llen('pr:queue:lending')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the buggy PR:</strong></p>
<div class="out">PR output: {"job":"loan:1","eligible":["room:A101"],"suggestions":["phong a101"],"nearby":["hanoi"]}
Post-check: feedLen=180 tmpTtl=-1 ordScore=9007199254740992 queueLeft=1</div>
<p><strong>Expected output after you write <code>06-mystery-pr-audit-fixed.mjs</code>:</strong></p>
<div class="out">Fixed output: {"job":"loan:1","eligible":["room:A101"],"suggestions":["phong a101","phong a102"],"nearby":["hanoi","danang"]}
Post-check: inFlight=["loan:1"] feedLen=100 tmpTtl=60s exactOrders=["9007199254740993"]</div>
<p><strong>Done when:</strong> You have documented all 4 bug groups (List queue <code>LPOP</code> + uncapped <code>pr:feed:lab</code>; Set <code>SINTERSTORE</code> missing <code>EXPIRE</code>; Sorted Set <code>BYLEX</code> score <code>1</code> + 64-bit ID rounded to <code>9007199254740992</code>; Geo <code>BYBOX 900 900</code> dropping Da Nang) and <code>06-mystery-pr-audit-fixed.mjs</code> prints <code>inFlight=["loan:1"]</code>, <code>feedLen=100</code>, <code>tmpTtl=60s</code>, <code>suggestions=["phong a101","phong a102"]</code>, <code>exactOrders=["9007199254740993"]</code>, and <code>nearby=["hanoi","danang"]</code>.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>ZRANGE … BYLEX</code> or <code>ZADD</code> will warn you when scores are wrong.</strong> Redis never throws an error when one teammate inserts a score of <code>1</code> into a <code>score=0</code> autocomplete sorted set, nor when you pass a 64-bit snowflake ID like <code>9007199254740993</code> as a score. Both succeed silently and corrupt your data — missing autocomplete suggestions and merged IDs. Always guard <code>score === 0</code> in code for <code>BYLEX</code>, put 64-bit IDs in the <code>member</code> string (with millisecond timestamps in <code>score</code>), and build Node <code>0xFF</code> bounds with <code>Buffer.from([0xff])</code> instead of UTF-8 <code>"&#92;u00ff"</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Letting unbounded collections or <code>O(N)</code> endpoints become an accidental DoS / OOM attack surface.</strong> If an attacker replays 100,000 random webhook IDs into a single <code>seen:webhooks</code> Set, or hammers <code>?page=5000</code> on an uncapped List using <code>LRANGE</code>, or queries <code>GEOSEARCH … BYRADIUS 5000 km</code> without a <code>COUNT</code> cap, they can exhaust your 6 GB VPS RAM or lock Redis's single thread without triggering a single error log. Verify webhook signatures before touching Redis, store dedup markers as per-event keys with TTL, cap feeds with <code>LTRIM</code>, put <code>EXPIRE</code> on every <code>*STORE</code> key, and clamp search radius and page depth at the API layer.</p></div>

<ul>
  <li><strong>Symptom:</strong> Worker restarts or crashes lose background jobs that never appear in logs.<br><strong>Cause:</strong> Consuming with <code>LPOP</code>/<code>BLPOP</code> removes the item before work finishes.<br><strong>Fix:</strong> Move jobs atomically into a per-worker processing list with <code>BLMOVE queue processing:&lt;id&gt; LEFT RIGHT 5</code>, remove with <code>LREM</code> only after success, and run a periodic sweeper (or adopt Streams/BullMQ in <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chapter 8</a>).</li>
  <li><strong>Symptom:</strong> Redis memory keeps creeping upward week after week even though user counts stay flat.<br><strong>Cause:</strong> Temporary <code>SINTERSTORE</code> / <code>ZUNIONSTORE</code> destination keys created without <code>EXPIRE</code>, unbounded <code>seen:*</code> sets, stale Geo members never pruned, or small sets permanently stuck in <code>hashtable</code> after a temporary spike.<br><strong>Fix:</strong> Always pipeline <code>*STORE</code> + <code>EXPIRE</code>, switch time-bounded dedup to <code>SET key 1 NX EX …</code>, pair Geo keys with a last-seen sorted set sweeper, and inspect with <code>redis-cli --bigkeys</code> (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Chapter 12</a>).</li>
  <li><strong>Symptom:</strong> Reversed score queries like <code>ZRANGE key 0 2500 BYSCORE REV</code> unexpectedly return an empty array <code>[]</code>.<br><strong>Cause:</strong> When <code>REV</code> is combined with <code>BYSCORE</code> (or <code>BYLEX</code>), Redis requires the <em>higher</em> bound first (<code>2500</code> then <code>0</code>).<br><strong>Fix:</strong> Always write <code>ZRANGE key max min BYSCORE REV LIMIT offset count</code>.</li>
  <li><strong>Symptom:</strong> <code>GEOSEARCH … BYBOX 900 900 km</code> drops Da Nang even though its straight-line distance from Hanoi is only 605.5 km.<br><strong>Cause:</strong> <code>BYBOX width height</code> defines an axis-aligned <em>rectangle</em> centered on the search point, checking each axis <strong>independently</strong>: a point matches only if its east&ndash;west offset is &le; <code>width/2</code> <em>and</em> its north&ndash;south offset is &le; <code>height/2</code> (it does NOT compare straight-line distance against half-side). Hanoi&ndash;Da Nang is ~250 km east&ndash;west (inside 450 km) but ~551 km north&ndash;south, which exceeds the 450 km half-height of a 900 km box.<br><strong>Fix:</strong> Use <code>BYRADIUS</code> for circular distance queries. Only use <code>BYBOX</code> when you want a rectangular bounding box, passing the full width and full height (each axis must be at least <code>2 &times;</code> the max offset along that axis).</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open hints one layer at a time only if stuck.</p>
<details><summary>Hint 1 — Direction of thinking (which command solves each failure)</summary>
<ul>
  <li><strong>Task 1:</strong> Blocking calls hijack the caller's socket — create two <code>new Redis()</code> instances. Use <code>BLMOVE</code> instead of <code>LPOP</code> so a crashed worker leaves a trace in <code>processing:w1</code>, track lease deadlines in <code>labflow:lease:w1</code> so the sweeper rescues only expired jobs, and always send <code>LPUSH</code> + <code>LTRIM 0 99</code> together in a pipeline.</li>
  <li><strong>Task 2:</strong> Check <code>OBJECT ENCODING</code> across 500 ints vs 50 strings vs 500 strings; loop <code>SSCAN</code> until cursor returns <code>"0"</code>; use <code>SINTERCARD 2 a b LIMIT 1</code> for yes/no overlap; and replace the single <code>seen:webhooks</code> set with one key per event using <code>SET … EX … NX</code>.</li>
  <li><strong>Task 3:</strong> Replace <code>ZSCORE</code> + <code>if</code> + <code>ZADD</code> with one server-side <code>ZADD key GT CH</code>. For tie-breaking, pack points in the higher digits and an inverted timestamp (smaller Unix seconds &rarr; larger suffix) in the lower digits into a single integer &le; <code>2^53</code>, and guard it with <code>Number.isSafeInteger</code>.</li>
  <li><strong>Task 4:</strong> In the scheduler, let every worker read due jobs but only proceed when <code>await redis.zrem(key, jobId) === 1</code>. In the sliding window, append a sequence/random suffix to the timestamp member and call <code>ZREMRANGEBYSCORE</code> before <code>ZCARD</code>. In <code>BYLEX</code>, reject any <code>score !== 0</code> and pass a <code>Buffer</code> ending in <code>0xFF</code>.</li>
  <li><strong>Task 5 &amp; 6:</strong> Load the same 30,000 IDs into <code>ev:list</code>/<code>ev:set</code>/<code>ev:zset</code> and pipeline 1,000 lookups to remove RTT noise; remember Geo is a <code>zset</code> so <code>ZREM</code> deletes Geo members cleanly; in Task 6 check all 4 bug groups: List (<code>LMOVE</code>/<code>LTRIM</code>), Set temporary key (<code>TTL</code>), Sorted Set (<code>BYLEX</code> score + <code>ZSCORE</code> rounding), and Geo (<code>BYBOX</code> rectangle half-height vs <code>BYRADIUS</code>).</li>
</ul>
</details>

<details><summary>Hint 2 — Exact Redis command shapes &amp; edge cases to watch</summary>
<ul>
  <li><code>blocker.blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)</code> moves a job atomically into <code>processing:w1</code>, while <code>zadd('labflow:lease:w1', expireMs, jobId)</code> records its lease deadline. The sweeper finds only expired items via <code>ZRANGE labflow:lease:w1 -inf now BYSCORE</code>, removes them with <code>lrem('labflow:processing:w1', 1, jobId)</code>, and re-queues via <code>lpush</code> + <code>zrem</code> (only use a raw <code>lmove</code> drain loop if you know the worker process is stopped).</li>
  <li>With <code>ioredis</code>, newer or flag-heavy commands stay clearest via <code>redis.call(...)</code>: <code>redis.call('SINTERCARD', 2, k1, k2, 'LIMIT', 1)</code>, <code>redis.call('ZREVRANK', key, member, 'WITHSCORE')</code>, <code>redis.call('ZRANGE', key, '(1850', '+inf', 'BYSCORE')</code>, <code>redis.call('ZRANGE', key, '2500', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, 2)</code>, and <code>redis.call('GEOSEARCH', key, 'FROMMEMBER', 'hanoi', 'BYRADIUS', 700, 'km', 'ASC', 'WITHDIST')</code>.</li>
  <li>For <code>BYLEX</code> upper bound in Node: <code>const upperBound = Buffer.concat([Buffer.from(&#96;[&#36;{prefix}&#96;, 'utf8'), Buffer.from([0xff])]);</code>. Remember <code>ZREVRANK</code> returns <code>0</code> for first place (add 1 for UI) and <code>null</code> if absent.</li>
  <li>For Geo stale-cart eviction: query <code>ZRANGE labflow:geo:carts:seen -inf cutoff BYSCORE</code>, then pipeline <code>zrem('labflow:geo:carts', ...stale)</code> and <code>zrem('labflow:geo:carts:seen', ...stale)</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution snippets for the trickiest steps</summary>
<pre><code class="language-javascript">// 1. Composite tie-break score (Task 3): points in high digits, inverted unixSec in low 10 digits
function encodeTieBreakScore(points, reachedUnixSec) {
  const MAX_TS = 9_999_999_999;
  const score = points * 1e10 + (MAX_TS - reachedUnixSec);
  if (!Number.isSafeInteger(score)) throw new RangeError(&#96;Exceeds 2^53: &#36;{score}&#96;);
  return score;
}

// 2. Atomic ZREM claim inside 10 concurrent scheduler workers (Task 4)
const due = await redis.call('ZRANGE', 'labflow:jobs:scheduled', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10);
for (const jobId of due) {
  if ((await redis.zrem('labflow:jobs:scheduled', jobId)) === 1) {
    await redis.rpush('labflow:q:reminders', jobId);
  }
}

// 3. Sliding window pipeline: prune first, then count, always set 2x TTL (Task 4)
const rlPipe = redis.pipeline();
rlPipe.zremrangebyscore(rlKey, '-inf', &#96;(&#36;{now - 60000}&#96;);
rlPipe.zcard(rlKey);
rlPipe.expire(rlKey, 120);
const rlRes = await rlPipe.exec();

// 4. Safe Vietnamese BYLEX autocomplete bound in Node (Task 4)
const upperBound = Buffer.concat([Buffer.from(&#96;[&#36;{prefix}&#96;, 'utf8'), Buffer.from([0xff])]);
const rawMatches = await redis.call('ZRANGE', acKey, &#96;[&#36;{prefix}&#96;, upperBound, 'BYLEX', 'LIMIT', 0, 10);</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Isolated <code>BLPOP</code> priority queues, crash-safe <code>BLMOVE</code> + lease-aware sweeper, capped <code>LPUSH</code>+<code>LTRIM</code> feed &amp; <code>LPOP</code> batch</td><td>1.5</td><td><code>01-list-queue-fixed.mjs</code> shows <code>blocked_clients:1</code>, <code>urgent</code> before <code>normal</code>, <code>Sweeper requeued=1</code> leaving active <code>job:pdf-102</code> untouched, <code>LLEN=100</code> (<code>listpack</code>), and batch pop leaving <code>2</code>.</td></tr>
    <tr><td>Task 2 — Three Set encodings + rebuild, <code>SISMEMBER</code>/<code>SMISMEMBER</code>/<code>SSCAN</code>, algebra + <code>SINTERCARD LIMIT</code> + TTL, <code>SPOP</code> &amp; per-event dedup</td><td>2</td><td><code>02-set-algebra-fixed.mjs</code> prints <code>intset</code>/<code>listpack</code>/<code>hashtable</code>, rebuilds to <code>intset</code>, scans <code>2000</code> items without <code>SMEMBERS</code>, sets <code>TTL=60s</code> on <code>SINTERSTORE</code>, pops 1 voucher, and deduplicates with <code>TTL=604800s</code>.</td></tr>
    <tr><td>Task 3 — Race-free <code>ZADD GT CH</code>, Top-N + <code>ZREVRANK WITHSCORE</code> + around-me, composite tie-break, unified <code>ZRANGE</code> + <code>ZUNIONSTORE</code> TTL, safe 64-bit IDs &amp; integer money</td><td>2</td><td><code>03-zset-leaderboard-fixed.mjs</code> hits <code>3500</code>/<code>3550</code>, caps at <code>10</code>, places <code>student:an</code> ahead of <code>student:binh</code>, sets <code>TTL=3600s</code> on rollup, keeps <code>9007199254740993</code> intact, and reaches exact <code>100 cents</code>.</td></tr>
    <tr><td>Task 4 — Atomic <code>ZREM</code> scheduler, unique-member sliding window + TTL, secondary index &amp; guarded normalized <code>BYLEX</code></td><td>2</td><td><code>04-zset-patterns-fixed.mjs</code> claims exactly <code>2</code> jobs across 10 workers, counts <code>5</code> same-ms requests with <code>TTL=120s</code>, returns <code>3</code> deposits in range, rejects <code>score=1</code>, and finds all <code>4</code> A-wing rooms.</td></tr>
    <tr><td>Task 5 — Live <code>1 : 5 : 9</code> RAM benchmark, pipelined <code>LPOS</code> latency trap, 6-case decision matrix, Geo <code>BYBOX</code> vs <code>BYRADIUS</code> &amp; stale-device sweeper</td><td>1.5</td><td><code>05-choose-and-geo.mjs</code> prints <code>quicklist</code>/<code>hashtable</code>/<code>skiplist</code> (~<code>1:5:9</code>), 1,000 pipelined <code>LPOS</code> &ge; 2&times; slower than <code>SISMEMBER</code>, <code>allMatched=true</code>, <code>TYPE=zset</code>, <code>BYBOX 900x900</code> vs <code>1400x1400</code>, and <code>ZCARD=1</code> after sweeping stale carts.</td></tr>
    <tr><td>Task 6 — Mystery PR audit: independently diagnose and fix all 4 silent bug groups</td><td>1</td><td><code>06-mystery-pr-audit-fixed.mjs</code> outputs <code>inFlight=["loan:1"]</code>, <code>feedLen=100</code>, <code>tmpTtl=60s</code>, both A-wing suggestions, exact <code>9007199254740993</code>, and <code>["hanoi","danang"]</code>.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All scripts exit with code 0 on local Redis with zero leaked background processes.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Every file below ran verbatim against local Redis 8.2.2 instances on isolated ports (19131–19136) using <code>ioredis</code> 5.11.1. Study the <em>why</em> behind each design choice — especially dedicated connections, lease-aware sweeping, pipelined TTLs, server-side flags (<code>GT CH</code>, <code>SINTERCARD LIMIT</code>), atomic <code>ZREM === 1</code> claiming, and <code>Buffer([0xff])</code> upper bounds.</p>

<h4>Solution 1 — <code>01-list-queue-fixed.mjs</code></h4>
<p><strong>Why it works:</strong> Putting <code>BLPOP</code>/<code>BLMOVE</code> on <code>blocker</code> keeps <code>producer</code> unblocked; <code>BLMOVE</code> moves jobs into <code>processing:w1</code> atomically while <code>labflow:lease:w1</code> tracks lease expiry so the sweeper rescues only expired jobs without touching still-active work; and pipelining <code>LPUSH</code> + <code>LTRIM 0 99</code> deletes at most 1 item per write (<code>O(1)</code> amortized) while keeping the 100 short entries well under List's 8 KB default node limit (<code>listpack</code>).</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 1: 01-list-queue-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const producer = new Redis({ host: '127.0.0.1', port: PORT });
  const blocker = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await producer.flushdb();

    console.log('=== Step 1: Dedicated blocking connection + priority queues ===');
    const waitJob = blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2);
    await sleep(100);

    const infoClients = await producer.info('clients');
    const blockedLine = infoClients.split('&#92;r&#92;n').find((l) =&gt; l.startsWith('blocked_clients:'));
    const tPing0 = performance.now();
    const pong = await producer.ping();
    const pingMs = (performance.now() - tPing0).toFixed(3);
    console.log(&#96;While worker waits: &#36;{blockedLine} | producer PING=&#36;{pong} (&#36;{pingMs} ms)&#96;);

    await producer.rpush('labflow:q:normal', 'mail:welcome-1');
    const firstOut = await waitJob;
    console.log(&#96;Woken up immediately with: &#36;{JSON.stringify(firstOut)}&#96;);

    // Kiểm thứ tự ưu tiên: cả 2 hàng đều có việc -&gt; urgent luôn ra trước
    await producer.rpush('labflow:q:normal', 'mail:digest-2');
    await producer.rpush('labflow:q:urgent', 'alert:sensor-overheat');
    const prio1 = await blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2);
    const prio2 = await blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2);
    console.log(&#96;Priority order: 1st=&#36;{JSON.stringify(prio1)} 2nd=&#36;{JSON.stringify(prio2)}&#96;);

    console.log('&#92;n=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===');
    const now = 1765000000000;
    await producer.rpush('labflow:q:jobs', 'job:pdf-101', 'job:pdf-102', 'job:pdf-103');
    const claimedA = await blocker.blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2);
    const claimedB = await blocker.blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2);
    // Ghi hạn thuê (lease): pdf-101 đã quá hạn 5s (worker kẹt/sập), pdf-102 còn hạn 45s (đang xử lý)
    await producer.zadd('labflow:lease:w1', now - 5000, claimedA, now + 45000, claimedB);
    console.log(&#96;Worker-1 claimed atomically: &#36;{claimedA} (expired lease), &#36;{claimedB} (active lease)&#96;);
    console.log(&#96;Queue now: &#36;{JSON.stringify(await producer.lrange('labflow:q:jobs', 0, -1))}&#96;);
    console.log(&#96;Processing w1 before sweep: &#36;{JSON.stringify(await producer.lrange('labflow:processing:w1', 0, -1))}&#96;);

    // Tiến trình quét (sweeper) CHỈ cứu việc có lease quá hạn (không chạm vào việc còn hạn đang chạy)
    const expiredJobs = await producer.call('ZRANGE', 'labflow:lease:w1', '-inf', now, 'BYSCORE');
    let requeued = 0;
    for (const jobId of expiredJobs) {
      if ((await producer.lrem('labflow:processing:w1', 1, jobId)) === 1) {
        await producer.pipeline()
          .lpush('labflow:q:jobs', jobId)
          .zrem('labflow:lease:w1', jobId)
          .exec();
        requeued++;
      }
    }
    console.log(&#96;Sweeper requeued=&#36;{requeued} (expired=&#36;{JSON.stringify(expiredJobs)}) | Queue restored: &#36;{JSON.stringify(await producer.lrange('labflow:q:jobs', 0, -1))}&#96;);
    console.log(&#96;Processing w1 untouched active jobs: &#36;{JSON.stringify(await producer.lrange('labflow:processing:w1', 0, -1))}&#96;);

    // Worker-2 nhận lại việc vừa cứu, chạy xong rồi gỡ khỏi danh sách xử lý riêng
    const claimedW2 = await blocker.blmove('labflow:q:jobs', 'labflow:processing:w2', 'LEFT', 'RIGHT', 2);
    const removed = await producer.lrem('labflow:processing:w2', 1, claimedW2);
    console.log(&#96;Worker-2 finished=&#36;{claimedW2} LREM=&#36;{removed} | processing:w2 LLEN=&#36;{await producer.llen('labflow:processing:w2')}&#96;);

    console.log('&#92;n=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===');
    const pipe = producer.pipeline();
    for (let i = 1; i &lt;= 250; i++) {
      pipe.lpush('labflow:feed:A101', &#96;evt:&#36;{i}:checkin&#96;);
      pipe.ltrim('labflow:feed:A101', 0, 99);
    }
    await pipe.exec();
    const feedLen = await producer.llen('labflow:feed:A101');
    const feedEnc = await producer.call('OBJECT', 'ENCODING', 'labflow:feed:A101');
    const page1 = await producer.lrange('labflow:feed:A101', 0, 19);
    console.log(&#96;Capped feed: LLEN=&#36;{feedLen} ENCODING=&#36;{feedEnc} page1.length=&#36;{page1.length} top3=&#36;{JSON.stringify(page1.slice(0, 3))}&#96;);

    console.log('&#92;n=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===');
    await producer.rpush('labflow:q:batch', 'n1', 'n2', 'n3', 'n4');
    const batch = await producer.lpop('labflow:q:batch', 2);
    const leftLen = await producer.llen('labflow:q:batch');
    console.log(&#96;Batch LPOP 2: &#36;{JSON.stringify(batch)} | remaining LLEN=&#36;{leftLen}&#96;);
  } finally {
    await Promise.allSettled([blocker.quit(), producer.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Dedicated blocking connection + priority queues ===
While worker waits: blocked_clients:1 | producer PING=PONG (0.222 ms)
Woken up immediately with: ["labflow:q:normal","mail:welcome-1"]
Priority order: 1st=["labflow:q:urgent","alert:sensor-overheat"] 2nd=["labflow:q:normal","mail:digest-2"]

=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===
Worker-1 claimed atomically: job:pdf-101 (expired lease), job:pdf-102 (active lease)
Queue now: ["job:pdf-103"]
Processing w1 before sweep: ["job:pdf-101","job:pdf-102"]
Sweeper requeued=1 (expired=["job:pdf-101"]) | Queue restored: ["job:pdf-101","job:pdf-103"]
Processing w1 untouched active jobs: ["job:pdf-102"]
Worker-2 finished=job:pdf-101 LREM=1 | processing:w2 LLEN=0

=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===
Capped feed: LLEN=100 ENCODING=listpack page1.length=20 top3=["evt:250:checkin","evt:249:checkin","evt:248:checkin"]

=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===
Batch LPOP 2: ["n1","n2"] | remaining LLEN=2</div>

<h4>Solution 2 — <code>02-set-algebra-fixed.mjs</code></h4>
<p><strong>Why it works:</strong> <code>SSCAN</code> yields control to other clients between small cursor batches; <code>SINTERCARD … LIMIT 1</code> exits on the first intersection match; pipelining <code>SINTERSTORE</code> + <code>EXPIRE</code> prevents permanent orphan keys; and per-event keys with <code>SET … EX … NX</code> let Redis automatically expire old webhook IDs instead of growing a single set forever.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 2: 02-set-algebra-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function scanSetAll(redis, key, count = 500) {
  let cursor = '0';
  let batches = 0;
  const seen = new Set();
  do {
    const [nextCursor, items] = await redis.sscan(key, cursor, 'COUNT', count);
    cursor = nextCursor;
    batches++;
    for (const item of items) seen.add(item);
  } while (cursor !== '0');
  return { count: seen.size, batches };
}

async function claimWebhookOnce(redis, eventId, ttlSeconds = 604800) {
  const key = &#96;labflow:seen:evt:&#36;{eventId}&#96;;
  const res = await redis.set(key, '1', 'EX', ttlSeconds, 'NX');
  return res === 'OK';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===');
    const ints = Array.from({ length: 500 }, (_, i) =&gt; String(i + 1));
    const smallStrs = Array.from({ length: 50 }, (_, i) =&gt; &#96;role:&#36;{i + 1}&#96;);
    const bigStrs = Array.from({ length: 500 }, (_, i) =&gt; &#96;user:&#36;{i + 1}&#96;);
    await redis.sadd('s:intset', ...ints);
    await redis.sadd('s:listpack', ...smallStrs);
    await redis.sadd('s:hashtable', ...bigStrs);

    const encInt = await redis.call('OBJECT', 'ENCODING', 's:intset');
    const memInt = await redis.call('MEMORY', 'USAGE', 's:intset');
    const encLp = await redis.call('OBJECT', 'ENCODING', 's:listpack');
    const memLp = await redis.call('MEMORY', 'USAGE', 's:listpack');
    const encHt = await redis.call('OBJECT', 'ENCODING', 's:hashtable');
    const memHt = await redis.call('MEMORY', 'USAGE', 's:hashtable');
    console.log(&#96;s:intset    (500 ints) : encoding=&#36;{encInt} mem=&#36;{memInt} B (&#36;{(memInt / 500).toFixed(1)} B/item)&#96;);
    console.log(&#96;s:listpack  ( 50 strs) : encoding=&#36;{encLp} mem=&#36;{memLp} B (&#36;{(memLp / 50).toFixed(1)} B/item)&#96;);
    console.log(&#96;s:hashtable (500 strs) : encoding=&#36;{encHt} mem=&#36;{memHt} B (&#36;{(memHt / 500).toFixed(1)} B/item) | ratio=&#36;{(memHt / memInt).toFixed(1)}x&#96;);

    // DEL rồi dựng lại để thu hồi chi phí hashtable khi tập đã co nhỏ lâu dài
    await redis.del('s:hashtable');
    await redis.sadd('s:hashtable', '1', '2', '3');
    const rebuiltEnc = await redis.call('OBJECT', 'ENCODING', 's:hashtable');
    console.log(&#96;After DEL + rebuild with 3 ints: encoding=&#36;{rebuiltEnc}&#96;);

    console.log('&#92;n=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 2000; i++) pipe.sadd('labflow:devices:active', &#96;dev:&#36;{i}&#96;);
    await pipe.exec();

    const hasOne = await redis.sismember('labflow:devices:active', 'dev:1999');
    const multiCheck = await redis.smismember('labflow:devices:active', 'dev:1', 'dev:9999', 'dev:2000', 'dev:0');
    const scanned = await scanSetAll(redis, 'labflow:devices:active', 500);
    console.log(&#96;SISMEMBER dev:1999=&#36;{hasOne} | SMISMEMBER=&#36;{JSON.stringify(multiCheck)}&#96;);
    console.log(&#96;SSCAN non-blocking total=&#36;{scanned.count} across &#36;{scanned.batches} cursor batches&#96;);

    console.log('&#92;n=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===');
    await redis.sadd('labflow:tag:oscilloscope', 'room:A101', 'room:A102', 'room:B201');
    await redis.sadd('labflow:tag:ac-power', 'room:A101', 'room:B201', 'room:C301');
    await redis.sadd('labflow:tag:maintenance', 'room:B201');
    await redis.sadd('labflow:bldg:alpha', 'room:A101', 'room:A102');
    await redis.sadd('labflow:bldg:beta', 'room:B201', 'room:C301');

    const both = (await redis.sinter('labflow:tag:oscilloscope', 'labflow:tag:ac-power')).sort();
    const usable = (await redis.sdiff('labflow:tag:oscilloscope', 'labflow:tag:maintenance')).sort();
    const allRooms = (await redis.sunion('labflow:bldg:alpha', 'labflow:bldg:beta')).sort();
    const hasAnyCommon = await redis.call('SINTERCARD', 2, 'labflow:tag:oscilloscope', 'labflow:tag:ac-power', 'LIMIT', 1);
    const fullCommonCard = await redis.call('SINTERCARD', 2, 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');

    const storePipe = redis.pipeline();
    storePipe.sinterstore('labflow:tmp:search:1', 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');
    storePipe.expire('labflow:tmp:search:1', 60);
    const storeRes = await storePipe.exec();
    const tmpTtl = await redis.ttl('labflow:tmp:search:1');
    console.log(&#96;SINTER=&#36;{JSON.stringify(both)} | SDIFF=&#36;{JSON.stringify(usable)} | SUNION=&#36;{JSON.stringify(allRooms)}&#96;);
    console.log(&#96;SINTERCARD LIMIT 1=&#36;{hasAnyCommon} (early-exit) | full=&#36;{fullCommonCard} | SINTERSTORE count=&#36;{storeRes[0][1]} TTL=&#36;{tmpTtl}s&#96;);

    console.log('&#92;n=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===');
    await redis.sadd('labflow:vouchers:vip', 'VIP-01', 'VIP-02', 'VIP-03', 'VIP-04');
    const distinct3 = await redis.srandmember('labflow:vouchers:vip', 3);
    const withReplacement6 = await redis.srandmember('labflow:vouchers:vip', -6);
    const cardBeforePop = await redis.scard('labflow:vouchers:vip');
    const issued = await redis.spop('labflow:vouchers:vip', 1);
    const cardAfterPop = await redis.scard('labflow:vouchers:vip');
    const uniqueDistinct3 = new Set(distinct3).size;
    console.log(&#96;SRANDMEMBER +3: len=&#36;{distinct3.length} unique=&#36;{uniqueDistinct3} SCARD_still=&#36;{cardBeforePop}&#96;);
    console.log(&#96;SRANDMEMBER -6: len=&#36;{withReplacement6.length} (with replacement, &gt; SCARD allowed)&#96;);
    console.log(&#96;SPOP 1 issued=&#36;{JSON.stringify(issued)} SCARD_now=&#36;{cardAfterPop}&#96;);

    console.log('&#92;n=== Step 5: Bounded webhook dedup via per-event TTL keys ===');
    const first = await claimWebhookOnce(redis, 'evt_9001', 604800);
    const second = await claimWebhookOnce(redis, 'evt_9001', 604800);
    const evtTtl = await redis.ttl('labflow:seen:evt:evt_9001');
    console.log(&#96;claimWebhookOnce first=&#36;{first} duplicate=&#36;{second} TTL=&#36;{evtTtl}s (auto-expires)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===
s:intset    (500 ints) : encoding=intset mem=1056 B (2.1 B/item)
s:listpack  ( 50 strs) : encoding=listpack mem=480 B (9.6 B/item)
s:hashtable (500 strs) : encoding=hashtable mem=24184 B (48.4 B/item) | ratio=22.9x
After DEL + rebuild with 3 ints: encoding=intset

=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===
SISMEMBER dev:1999=1 | SMISMEMBER=[1,0,1,0]
SSCAN non-blocking total=2000 across 5 cursor batches

=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===
SINTER=["room:A101","room:B201"] | SDIFF=["room:A101","room:A102"] | SUNION=["room:A101","room:A102","room:B201","room:C301"]
SINTERCARD LIMIT 1=1 (early-exit) | full=2 | SINTERSTORE count=2 TTL=60s

=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===
SRANDMEMBER +3: len=3 unique=3 SCARD_still=4
SRANDMEMBER -6: len=6 (with replacement, &gt; SCARD allowed)
SPOP 1 issued=["VIP-02"] SCARD_now=3

=== Step 5: Bounded webhook dedup via per-event TTL keys ===
claimWebhookOnce first=true duplicate=false TTL=604800s (auto-expires)</div>

<h4>Solution 3 — <code>03-zset-leaderboard-fixed.mjs</code></h4>
<p><strong>Why it works:</strong> <code>ZADD GT CH</code> moves the comparison inside Redis's single thread, eliminating the read-compare-write race without Lua; <code>encodeTieBreakScore</code> encodes both points and inverted timestamp inside <code>2^53</code>; and moving 64-bit snowflake IDs into <code>member</code> + currency into integer cents removes both IEEE-754 cliffs completely.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 3: 03-zset-leaderboard-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function encodeTieBreakScore(points, reachedUnixSec) {
  const MAX_TS = 9_999_999_999; // đủ dùng cho unix seconds trong nhiều trăm năm
  const score = points * 1e10 + (MAX_TS - reachedUnixSec);
  if (!Number.isSafeInteger(score)) {
    throw new RangeError(&#96;Composite score exceeds 2^53 safe integer limit: &#36;{score}&#96;);
  }
  return score;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===');
    const initAdded = await redis.zadd('labflow:lb:s1', 'NX', 1500, 'student:an');
    const nxIgnored = await redis.zadd('labflow:lb:s1', 'NX', 9999, 'student:an');
    const scores = [2100, 3500, 1800, 2900, 3200, 1600, 3400, 2700, 1900, 3100, 2200, 3300, 1700, 2600, 3000, 2500, 2800, 2300, 2000, 2400];
    await Promise.all(scores.map((sc) =&gt; redis.zadd('labflow:lb:s1', 'GT', 'CH', sc, 'student:an')));
    const afterRace = await redis.zscore('labflow:lb:s1', 'student:an');
    const downgradeChanged = await redis.zadd('labflow:lb:s1', 'XX', 'GT', 'CH', 2000, 'student:an');
    const incrScore = await redis.call('ZADD', 'labflow:lb:s1', 'XX', 'INCR', 50, 'student:an');
    console.log(&#96;NX init=&#36;{initAdded} NX overwrite=&#36;{nxIgnored} | after 20 concurrent GT=&#36;{afterRace} | GT downgrade=&#36;{downgradeChanged} | XX INCR +50=&#36;{incrScore}&#96;);

    console.log('&#92;n=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===');
    const players = [
      [1100, 'st:01'], [1250, 'st:02'], [1400, 'st:03'], [1550, 'st:04'],
      [1700, 'st:05'], [1850, 'st:06'], [2000, 'st:07'], [2150, 'st:08'],
      [2300, 'st:09'], [2450, 'st:10'], [2600, 'st:11'], [2750, 'st:12'],
    ];
    for (const [sc, m] of players) {
      await redis.pipeline()
        .zadd('labflow:lb:top', sc, m)
        .zremrangebyrank('labflow:lb:top', 0, -11) // chỉ giữ top 10
        .exec();
    }
    const card = await redis.zcard('labflow:lb:top');
    const top5 = await redis.call('ZRANGE', 'labflow:lb:top', 0, 4, 'REV', 'WITHSCORES');
    const myRankWithScore = await redis.call('ZREVRANK', 'labflow:lb:top', 'st:06', 'WITHSCORE');
    const ghostRank = await redis.call('ZREVRANK', 'labflow:lb:top', 'st:ghost', 'WITHSCORE');
    const myZeroRank = myRankWithScore[0];
    const start = Math.max(0, myZeroRank - 2);
    const aroundMe = await redis.call('ZRANGE', 'labflow:lb:top', start, start + 4, 'REV', 'WITHSCORES');
    console.log(&#96;Capped ZCARD=&#36;{card} (st:01 &amp; st:02 trimmed)&#96;);
    console.log(&#96;Top 5: &#36;{JSON.stringify(top5)}&#96;);
    console.log(&#96;st:06 displayRank=#&#36;{myZeroRank + 1} score=&#36;{myRankWithScore[1]} | ghost=&#36;{ghostRank}&#96;);
    console.log(&#96;Around st:06: &#36;{JSON.stringify(aroundMe)}&#96;);

    console.log('&#92;n=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===');
    await redis.zadd('labflow:lb:tie-default', 2000, 'student:an', 2000, 'student:binh');
    const defaultRev = await redis.call('ZRANGE', 'labflow:lb:tie-default', 0, -1, 'REV');
    // Dùng điểm ghép: an đạt 2000 lúc t=1760001000, binh đạt 2000 lúc t=1760001050 -&gt; an đứng trước
    await redis.zadd(
      'labflow:lb:tie-fair',
      encodeTieBreakScore(2000, 1760001000), 'student:an',
      encodeTieBreakScore(2000, 1760001050), 'student:binh',
    );
    const fairRev = await redis.call('ZRANGE', 'labflow:lb:tie-fair', 0, -1, 'REV');
    console.log(&#96;Default REV tie (lexicographical): &#36;{JSON.stringify(defaultRev)}&#96;);
    console.log(&#96;Composite REV tie (first-to-reach wins): &#36;{JSON.stringify(fairRev)}&#96;);

    console.log('&#92;n=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===');
    const above1850 = await redis.call('ZRANGE', 'labflow:lb:top', '(1850', '+inf', 'BYSCORE');
    const top2Under2500 = await redis.call('ZRANGE', 'labflow:lb:top', '2500', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, 2);
    const midCount = await redis.zcount('labflow:lb:top', 1500, 2300);
    console.log(&#96;BYSCORE (1850..+inf=&#36;{JSON.stringify(above1850)} | REV LIMIT 0 2 &lt;=2500=&#36;{JSON.stringify(top2Under2500)} | ZCOUNT 1500..2300=&#36;{midCount}&#96;);

    await redis.zadd('labflow:lb:w1', 100, 'st:06', 200, 'st:09');
    await redis.zadd('labflow:lb:w2', 150, 'st:06', 80, 'st:12');
    const unionPipe = redis.pipeline();
    unionPipe.zunionstore('labflow:lb:combined', 2, 'labflow:lb:w1', 'labflow:lb:w2', 'WEIGHTS', 0.5, 1, 'AGGREGATE', 'SUM');
    unionPipe.expire('labflow:lb:combined', 3600);
    await unionPipe.exec();
    const combined = await redis.call('ZRANGE', 'labflow:lb:combined', 0, -1, 'REV', 'WITHSCORES');
    const combinedTtl = await redis.ttl('labflow:lb:combined');
    console.log(&#96;ZUNIONSTORE (0.5*w1 + 1*w2): &#36;{JSON.stringify(combined)} | TTL=&#36;{combinedTtl}s&#96;);

    console.log('&#92;n=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===');
    const tsMs = 1765000000123;
    await redis.zadd('labflow:orders:by-time', tsMs, '9007199254740993', tsMs + 1, '9007199254740994');
    const exactMembers = await redis.zrange('labflow:orders:by-time', 0, -1);
    for (let i = 0; i &lt; 10; i++) await redis.zincrby('labflow:reward:cents', 10, 'student:an');
    const exactCents = await redis.zscore('labflow:reward:cents', 'student:an');
    console.log(&#96;64-bit IDs preserved in member: &#36;{JSON.stringify(exactMembers)} | 10 x 10 cents=&#36;{exactCents} cents ($&#36;{(Number(exactCents) / 100).toFixed(2)})&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===
NX init=1 NX overwrite=0 | after 20 concurrent GT=3500 | GT downgrade=0 | XX INCR +50=3550

=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===
Capped ZCARD=10 (st:01 &amp; st:02 trimmed)
Top 5: ["st:12","2750","st:11","2600","st:10","2450","st:09","2300","st:08","2150"]
st:06 displayRank=#7 score=1850 | ghost=null
Around st:06: ["st:08","2150","st:07","2000","st:06","1850","st:05","1700","st:04","1550"]

=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===
Default REV tie (lexicographical): ["student:binh","student:an"]
Composite REV tie (first-to-reach wins): ["student:an","student:binh"]

=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===
BYSCORE (1850..+inf=["st:07","st:08","st:09","st:10","st:11","st:12"] | REV LIMIT 0 2 &lt;=2500=["st:10","st:09"] | ZCOUNT 1500..2300=6
ZUNIONSTORE (0.5*w1 + 1*w2): ["st:06","200","st:09","100","st:12","80"] | TTL=3600s

=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===
64-bit IDs preserved in member: ["9007199254740993","9007199254740994"] | 10 x 10 cents=100 cents ($1.00)</div>

<h4>Solution 4 — <code>04-zset-patterns-fixed.mjs</code></h4>
<p><strong>Why it works:</strong> Even when 10 workers see the same due jobs, <code>ZREM</code> returns <code>1</code> to exactly one winner; adding a sequence suffix prevents same-ms collisions while pruning before <code>ZCARD</code> keeps the count exact; and enforcing <code>score === 0</code> plus a true <code>0xFF</code> byte buffer guarantees accurate Vietnamese prefix search.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 4: 04-zset-patterns-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function normalizeTerm(label) {
  const norm = label
    .normalize('NFD')
    .replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
  return &#96;&#36;{norm}|&#36;{label}&#96;;
}

async function addAutocompleteItem(redis, key, label, score = 0) {
  if (score !== 0) {
    throw new Error(&#96;ZRANGE BYLEX requires all scores === 0 (rejected score=&#36;{score} for "&#36;{label}")&#96;);
  }
  await redis.zadd(key, 0, normalizeTerm(label));
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Delayed job scheduler with atomic ZREM claim ===');
    const now = 1765000000000;
    await redis.zadd(
      'labflow:jobs:scheduled',
      now - 5000, 'remind:oscilloscope-42',
      now - 1000, 'remind:arduino-kit-17',
      now - 2000, 'remind:cancelled-99',
      now + 60000, 'remind:future-room-B201',
    );
    // Huỷ một việc trước khi tới hạn
    await redis.zrem('labflow:jobs:scheduled', 'remind:cancelled-99');

    // 10 worker chạy song song cùng quét và tranh nhau giành việc bằng ZREM === 1
    let totalClaimed = 0;
    await Promise.all(
      Array.from({ length: 10 }, async () =&gt; {
        const due = await redis.call('ZRANGE', 'labflow:jobs:scheduled', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10);
        for (const jobId of due) {
          if ((await redis.zrem('labflow:jobs:scheduled', jobId)) === 1) {
            totalClaimed++;
            await redis.rpush('labflow:q:reminders', jobId);
          }
        }
      }),
    );
    const queued = (await redis.lrange('labflow:q:reminders', 0, -1)).sort();
    const stillScheduled = await redis.zrange('labflow:jobs:scheduled', 0, -1);
    console.log(&#96;10 concurrent workers -&gt; totalClaimed=&#36;{totalClaimed} queued=&#36;{JSON.stringify(queued)}&#96;);
    console.log(&#96;Future jobs untouched: &#36;{JSON.stringify(stillScheduled)}&#96;);

    console.log('&#92;n=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===');
    const rlKey = 'labflow:rl:u42';
    let seq = 0;
    // 2 request cũ ngoài cửa sổ 60s
    await redis.zadd(rlKey, now - 90000, &#96;&#36;{now - 90000}-&#36;{++seq}&#96;, now - 70000, &#96;&#36;{now - 70000}-&#36;{++seq}&#96;);
    // 5 request đến CÙNG một mili giây với hậu tố duy nhất
    for (let i = 0; i &lt; 5; i++) {
      await redis.zadd(rlKey, now, &#96;&#36;{now}-&#36;{++seq}&#96;);
    }
    const rlPipe = redis.pipeline();
    rlPipe.zremrangebyscore(rlKey, '-inf', &#96;(&#36;{now - 60000}&#96;);
    rlPipe.zcard(rlKey);
    rlPipe.expire(rlKey, 120);
    const rlRes = await rlPipe.exec();
    const pruned = rlRes[0][1];
    const activeInWindow = rlRes[1][1];
    const rlTtl = await redis.ttl(rlKey);
    console.log(&#96;Pruned old=&#36;{pruned} | Active in 60s window=&#36;{activeInWindow} (all 5 same-ms kept!) | TTL=&#36;{rlTtl}s&#96;);

    console.log('&#92;n=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===');
    await redis.zadd(
      'labflow:idx:deposit',
      50000, 'eq:hdmi-cable',
      150000, 'eq:arduino-uno',
      300000, 'eq:raspberry-pi5',
      450000, 'eq:logic-analyzer',
      900000, 'eq:oscilloscope-pro',
    );
    const midEquip = await redis.call('ZRANGE', 'labflow:idx:deposit', 100000, 500000, 'BYSCORE', 'LIMIT', 0, 20);
    const midTotal = await redis.zcount('labflow:idx:deposit', 100000, 500000);
    console.log(&#96;Deposit 100k..500k VND: items=&#36;{JSON.stringify(midEquip)} total=&#36;{midTotal}&#96;);

    await redis.zadd(
      'labflow:idx:bookings:new',
      now - 30000, 'bk:101',
      now - 10000, 'bk:102',
      now - 1000, 'bk:103',
    );
    const newest2 = await redis.call('ZRANGE', 'labflow:idx:bookings:new', '+inf', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, 2);
    console.log(&#96;Newest 2 bookings: &#36;{JSON.stringify(newest2)}&#96;);

    console.log('&#92;n=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===');
    const acKey = 'labflow:ac:rooms';
    for (const label of ['Phòng A101', 'Phòng A102', 'Phòng A103', 'Phòng A104', 'Phòng B201']) {
      await addAutocompleteItem(redis, acKey, label, 0);
    }
    let blockedNonZero = false;
    try {
      await addAutocompleteItem(redis, acKey, 'Phòng C301', 1);
    } catch (e) {
      blockedNonZero = true;
      console.log(&#96;Guard blocked bad write: &#36;{e.message}&#96;);
    }
    const prefix = 'phong a';
    // Dùng Buffer byte 0xFF thật (tránh UTF-8 "&#92;u00ff" bị mã hoá thành 2 byte 0xC3 0xBF)
    const upperBound = Buffer.concat([Buffer.from(&#96;[&#36;{prefix}&#96;, 'utf8'), Buffer.from([0xff])]);
    const rawMatches = await redis.call('ZRANGE', acKey, &#96;[&#36;{prefix}&#96;, upperBound, 'BYLEX', 'LIMIT', 0, 10);
    const lexCount = await redis.call('ZLEXCOUNT', acKey, &#96;[&#36;{prefix}&#96;, upperBound);
    const labels = rawMatches.map((entry) =&gt; entry.split('|')[1]);
    console.log(&#96;Prefix "&#36;{prefix}" (guard=&#36;{blockedNonZero}): ZLEXCOUNT=&#36;{lexCount} labels=&#36;{JSON.stringify(labels)}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Delayed job scheduler with atomic ZREM claim ===
10 concurrent workers -&gt; totalClaimed=2 queued=["remind:arduino-kit-17","remind:oscilloscope-42"]
Future jobs untouched: ["remind:future-room-B201"]

=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===
Pruned old=2 | Active in 60s window=5 (all 5 same-ms kept!) | TTL=120s

=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===
Deposit 100k..500k VND: items=["eq:arduino-uno","eq:raspberry-pi5","eq:logic-analyzer"] total=3
Newest 2 bookings: ["bk:103","bk:102"]

=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===
Guard blocked bad write: ZRANGE BYLEX requires all scores === 0 (rejected score=1 for "Phòng C301")
Prefix "phong a" (guard=true): ZLEXCOUNT=4 labels=["Phòng A101","Phòng A102","Phòng A103","Phòng A104"]</div>

<h4>Solution 5 — <code>05-choose-and-geo.mjs</code></h4>
<p><strong>Why it works:</strong> Measuring identical data proves why you should never pay Sorted Set RAM (~9–10&times; List) for a simple FIFO queue, nor run <code>LPOS</code> on a large List. Treating Geo as a Sorted Set lets standard <code>ZREM</code> sweep stale devices using a companion last-seen index.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 5: 05-choose-and-geo.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseStructure(req) {
  if (req.needsAckAndReplay) return 'stream';
  if (req.exactCountNotNeeded &amp;&amp; req.scaleMillions) return 'hll';
  if (req.objectFieldUpdates) return 'hash';
  if (req.needsOrderOrRangeOrRank) return 'zset';
  if (req.needsMembershipOrAlgebra) return 'set';
  return 'list';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===');
    const N = 30000;
    const chunk = 2000;
    for (let start = 0; start &lt; N; start += chunk) {
      const pipe = redis.pipeline();
      const end = Math.min(start + chunk, N);
      for (let i = start; i &lt; end; i++) {
        const m = &#96;evt:&#36;{i}&#96;;
        pipe.rpush('ev:list', m);
        pipe.sadd('ev:set', m);
        pipe.zadd('ev:zset', 1765000000 + i, m);
      }
      await pipe.exec();
    }

    const stats = {};
    for (const k of ['ev:list', 'ev:set', 'ev:zset']) {
      const enc = await redis.call('OBJECT', 'ENCODING', k);
      const mem = Number(await redis.call('MEMORY', 'USAGE', k));
      stats[k] = { enc, mem, perItem: mem / N };
    }
    const base = stats['ev:list'].mem;
    for (const k of ['ev:list', 'ev:set', 'ev:zset']) {
      const s = stats[k];
      console.log(&#96;&#36;{k.padEnd(8)} encoding=&#36;{s.enc.padEnd(10)} mem=&#36;{String(s.mem).padStart(7)} B (&#36;{s.perItem.toFixed(1).padStart(5)} B/item | &#36;{(s.mem / base).toFixed(1)}x list)&#96;);
    }

    console.log('&#92;n=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===');
    const rounds = 1000;
    async function benchPipeline(enqueue) {
      const pipe = redis.pipeline();
      for (let i = 0; i &lt; rounds; i++) enqueue(pipe);
      const t0 = performance.now();
      await pipe.exec();
      return performance.now() - t0;
    }
    const msSismember = await benchPipeline((p) =&gt; p.sismember('ev:set', 'evt:29999'));
    const msZscore = await benchPipeline((p) =&gt; p.zscore('ev:zset', 'evt:29999'));
    const msZrank = await benchPipeline((p) =&gt; p.zrank('ev:zset', 'evt:29999'));
    const msLpos = await benchPipeline((p) =&gt; p.call('LPOS', 'ev:list', 'evt:29999'));
    const ratio = (msLpos / Math.max(msSismember, 0.001)).toFixed(1);
    console.log(&#96;Total for &#36;{rounds} pipelined calls: SISMEMBER=&#36;{msSismember.toFixed(2)}ms | ZSCORE=&#36;{msZscore.toFixed(2)}ms | ZRANK=&#36;{msZrank.toFixed(2)}ms | LPOS(O(N))=&#36;{msLpos.toFixed(2)}ms (&#36;{ratio}x SISMEMBER)&#96;);

    console.log('&#92;n=== Step 3: Decision matrix — choose by the question you ask ===');
    const cases = [
      { name: 'Capped activity log (duplicates ok)', req: { needsDuplicatesOrFifo: true }, expected: 'list' },
      { name: 'Room tag filter &amp; role membership', req: { needsMembershipOrAlgebra: true }, expected: 'set' },
      { name: 'Top rooms &amp; delayed return reminders', req: { needsOrderOrRangeOrRank: true }, expected: 'zset' },
      { name: 'Job queue needing ACK, retry &amp; DLQ', req: { needsAckAndReplay: true }, expected: 'stream' },
      { name: 'Unique visitors across 10M IPs (~1% err)', req: { exactCountNotNeeded: true, scaleMillions: true }, expected: 'hll' },
      { name: 'Room profile with per-field updates', req: { objectFieldUpdates: true }, expected: 'hash' },
    ];
    let allMatched = true;
    for (const c of cases) {
      const got = chooseStructure(c.req);
      const ok = got === c.expected;
      if (!ok) allMatched = false;
      console.log(&#96;- &#36;{c.name.padEnd(42)} -&gt; &#36;{got.padEnd(6)} (ok=&#36;{ok})&#96;);
    }
    console.log(&#96;Decision matrix allMatched=&#36;{allMatched}&#96;);

    console.log('&#92;n=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===');
    await redis.geoadd(
      'labflow:campuses',
      105.8542, 21.0285, 'hanoi',
      108.2208, 16.0678, 'danang',
      106.6822, 10.7626, 'hcmc',
    );
    const geoType = await redis.type('labflow:campuses');
    const geoEnc = await redis.call('OBJECT', 'ENCODING', 'labflow:campuses');
    const rawGeohash = await redis.zscore('labflow:campuses', 'hanoi');
    const distHnDn = await redis.geodist('labflow:campuses', 'hanoi', 'danang', 'km');
    const box900 = await redis.call('GEOSEARCH', 'labflow:campuses', 'FROMMEMBER', 'hanoi', 'BYBOX', 900, 900, 'km', 'ASC');
    const box1400 = await redis.call('GEOSEARCH', 'labflow:campuses', 'FROMMEMBER', 'hanoi', 'BYBOX', 1400, 1400, 'km', 'ASC');
    const radius700 = await redis.call('GEOSEARCH', 'labflow:campuses', 'FROMMEMBER', 'hanoi', 'BYRADIUS', 700, 'km', 'ASC', 'WITHDIST');
    console.log(&#96;TYPE=&#36;{geoType} ENCODING=&#36;{geoEnc} ZSCORE(hanoi)=&#36;{rawGeohash} (&lt; 2^53: &#36;{Number(rawGeohash) &lt; 2 ** 53})&#96;);
    console.log(&#96;GEODIST hanoi&lt;-&gt;danang=&#36;{distHnDn} km&#96;);
    console.log(&#96;BYBOX 900x900 (half-height=450km &lt; ~551km N-S): &#36;{JSON.stringify(box900)} | BYBOX 1400x1400 (half=700km): &#36;{JSON.stringify(box1400)}&#96;);
    console.log(&#96;BYRADIUS 700km WITHDIST: &#36;{JSON.stringify(radius700)}&#96;);

    console.log('&#92;n=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===');
    const now = 1765000000000;
    await redis.geoadd(
      'labflow:geo:carts',
      105.5252, 21.0124, 'cart:01',
      105.5260, 21.0130, 'cart:02',
      105.5270, 21.0135, 'cart:03',
    );
    await redis.zadd(
      'labflow:geo:carts:seen',
      now - 600000, 'cart:01', // mất tín hiệu 10 phút trước
      now - 420000, 'cart:02', // mất tín hiệu 7 phút trước
      now - 30000, 'cart:03',  // mới báo 30 giây trước
    );
    const cutoff = now - 300000; // quá 5 phút thì dọn
    const stale = await redis.call('ZRANGE', 'labflow:geo:carts:seen', '-inf', cutoff, 'BYSCORE');
    if (stale.length &gt; 0) {
      await redis.pipeline()
        .zrem('labflow:geo:carts', ...stale)
        .zrem('labflow:geo:carts:seen', ...stale)
        .exec();
    }
    const remainingGeo = await redis.zrange('labflow:geo:carts', 0, -1);
    console.log(&#96;Evicted stale=&#36;{JSON.stringify(stale)} | Remaining active carts=&#36;{JSON.stringify(remainingGeo)} (ZCARD=&#36;{remainingGeo.length})&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===
ev:list  encoding=quicklist  mem= 294282 B (  9.8 B/item | 1.0x list)
ev:set   encoding=hashtable  mem=1462232 B ( 48.7 B/item | 5.0x list)
ev:zset  encoding=skiplist   mem=2854920 B ( 95.2 B/item | 9.7x list)

=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===
Total for 1000 pipelined calls: SISMEMBER=3.72ms | ZSCORE=1.70ms | ZRANK=3.34ms | LPOS(O(N))=394.05ms (105.8x SISMEMBER)

=== Step 3: Decision matrix — choose by the question you ask ===
- Capped activity log (duplicates ok)        -&gt; list   (ok=true)
- Room tag filter &amp; role membership          -&gt; set    (ok=true)
- Top rooms &amp; delayed return reminders       -&gt; zset   (ok=true)
- Job queue needing ACK, retry &amp; DLQ         -&gt; stream (ok=true)
- Unique visitors across 10M IPs (~1% err)   -&gt; hll    (ok=true)
- Room profile with per-field updates        -&gt; hash   (ok=true)
Decision matrix allMatched=true

=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===
TYPE=zset ENCODING=listpack ZSCORE(hanoi)=3973593206939046 (&lt; 2^53: true)
GEODIST hanoi&lt;-&gt;danang=605.5281 km
BYBOX 900x900 (half-height=450km &lt; ~551km N-S): ["hanoi"] | BYBOX 1400x1400 (half=700km): ["hanoi","danang"]
BYRADIUS 700km WITHDIST: [["hanoi","0.0000"],["danang","605.5281"]]

=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===
Evicted stale=["cart:01","cart:02"] | Remaining active carts=["cart:03"] (ZCARD=1)</div>

<h4>Solution 6 — <code>06-mystery-pr-audit-fixed.mjs</code></h4>
<p><strong>Why it works:</strong> Each of the four silent PR bug groups maps straight back to a Chapter 4 invariant: <code>LMOVE</code> + <code>LTRIM</code> for crash safety and bounded List RAM, pipelined <code>EXPIRE</code> on <code>SINTERSTORE</code> temporary keys (while <code>SMEMBERS</code> on a 1-item intersection is fine), uniform <code>score=0</code> + ID-in-member for sorted sets, and <code>BYRADIUS</code> for circular Geo distance.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 6: 06-mystery-pr-audit-fixed.mjs
// Đã vá đủ 4 nhóm lỗi âm thầm trong PR:
//   (1) List (hàng đợi + feed): dùng LMOVE sang pr:processing:w1 thay LPOP + LPUSH &amp; LTRIM 0 99 trong pipeline
//   (2) Set (khoá tạm): đặt EXPIRE 60 ngay sau SINTERSTORE trong pipeline (hết rò khoá tạm; tập kết quả 1 phần tử dùng SMEMBERS không phải lỗi)
//   (3) Sorted Set (dữ liệu BYLEX + ID 64-bit): ép score=0 cho mọi mục BYLEX + đưa ID 64-bit vào member (timestamp ms vào score)
//   (4) Geo (BYBOX): dùng BYRADIUS 700 km thay cho BYBOX 900x900 (hộp cao 900 km có nửa cạnh 450 km &lt; ~551 km lệch bắc–nam Hà Nội–Đà Nẵng)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function dispatchAndSearchFixed(redis) {
  // Fix 1: Hàng đợi tin cậy LMOVE + dòng có trần 100 phần tử trong pipeline
  await redis.rpush('pr:queue:lending', 'loan:1', 'loan:2');
  const job = await redis.lmove('pr:queue:lending', 'pr:processing:w1', 'LEFT', 'RIGHT');
  const feedPipe = redis.pipeline();
  for (let i = 1; i &lt;= 180; i++) {
    feedPipe.lpush('pr:feed:lab', &#96;ev:&#36;{i}&#96;);
    feedPipe.ltrim('pr:feed:lab', 0, 99);
  }
  await feedPipe.exec();

  // Fix 2: SINTERSTORE kèm EXPIRE 60 trong pipeline để tránh rò khoá tạm
  await redis.sadd('pr:tag:hdmi', 'room:A101', 'room:B201');
  await redis.sadd('pr:tag:mic', 'room:A101', 'room:C301');
  await redis.pipeline()
    .sinterstore('pr:tmp:eligible', 'pr:tag:hdmi', 'pr:tag:mic')
    .expire('pr:tmp:eligible', 60)
    .exec();
  // Tập kết quả ở đây rất nhỏ (1 phòng) nên SMEMBERS ổn; chỉ cần SSCAN nếu tập giao có thể lớn
  const eligible = await redis.smembers('pr:tmp:eligible');

  // Fix 3: Mọi mục gợi ý đều score=0 + ID 64-bit nằm ở member, mốc ms nằm ở score
  await redis.zadd('pr:ac:rooms', 0, 'phong a101', 0, 'phong a102', 0, 'phong b201');
  const upper = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
  const suggestions = await redis.call('ZRANGE', 'pr:ac:rooms', '[phong a', upper, 'BYLEX');
  await redis.zadd('pr:orders', 1765000000123, '9007199254740993');

  // Fix 4: Dùng BYRADIUS 700 km (đúng ý định bán kính tìm kiếm, trả cả hanoi và danang)
  await redis.geoadd('pr:sites', 105.8542, 21.0285, 'hanoi', 108.2208, 16.0678, 'danang');
  const nearby = await redis.call('GEOSEARCH', 'pr:sites', 'FROMMEMBER', 'hanoi', 'BYRADIUS', 700, 'km', 'ASC');

  return { job, eligible, suggestions, nearby };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await dispatchAndSearchFixed(redis);
    const inFlight = await redis.lrange('pr:processing:w1', 0, -1);
    const feedLen = await redis.llen('pr:feed:lab');
    const tmpTtl = await redis.ttl('pr:tmp:eligible');
    const exactOrders = await redis.zrange('pr:orders', 0, -1);
    console.log(&#96;Fixed output: &#36;{JSON.stringify(res)}&#96;);
    console.log(&#96;Post-check: inFlight=&#36;{JSON.stringify(inFlight)} feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl}s exactOrders=&#36;{JSON.stringify(exactOrders)}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">Fixed output: {"job":"loan:1","eligible":["room:A101"],"suggestions":["phong a101","phong a102"],"nearby":["hanoi","danang"]}
Post-check: inFlight=["loan:1"] feedLen=100 tmpTtl=60s exactOrders=["9007199254740993"]</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Add retry counter + dead-letter list to Task 1's sweeper:</strong> Track retry counts in a separate key (or hash) per job ID; when the sweeper rescues a stuck job from <code>processing:w1</code> more than 3 times, move it via <code>LMOVE</code> into <code>labflow:q:dead-letter</code> instead of looping forever. <em>Done when:</em> a poison job fails 3 times and lands in <code>labflow:q:dead-letter</code> while healthy jobs continue flowing.</li>
  <li><strong>Close the <code>ZREM</code> &rarr; <code>RPUSH</code> crash window in Task 4:</strong> In Task 4 Step 1, if Node crashes right after <code>ZREM</code> and before <code>RPUSH</code>, the reminder is lost. Preview <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7 (Lua)</a> by writing a 6-line <code>EVAL</code> script that fetches due jobs, removes them with <code>ZREM</code>, and pushes them to <code>RPUSH</code> inside a single atomic server step. <em>Done when:</em> 10 concurrent workers call the script and move every due job with zero intermediate crash window.</li>
  <li><strong>Multi-campus Geo load guard:</strong> Insert 50,000 synthetic IoT sensors across Vietnam into a Geo key and compare <code>GEOSEARCH … BYRADIUS 500 km COUNT 10</code> against <code>BYRADIUS 500 km COUNT 10 ANY</code>. Explain why <code>COUNT</code> without <code>ANY</code> still computes and sorts the entire matching radius before slicing! <em>Done when:</em> you print both latencies and verify that <code>ANY</code> returns up to 10 results faster while dropping distance-sorted order.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In backend engineering roles (Node.js/Express, NestJS, or Spring Boot), Chapter 4 collections show up in almost every system-design ticket: background job dispatching, real-time leaderboards, RBAC permission caches, multi-tag search filters, delayed webhook retries, and driver/branch proximity search. Interviewers love probing the hidden production cliffs you just fixed:</p>
<ul>
  <li><strong>Interview Q1: "Why not use a Redis List with <code>LPOP</code> as our production job queue, and what happens if we call <code>BLPOP</code> on our shared Express Redis client?"</strong><br><em>Sample answer:</em> <code>LPOP</code> deletes the job before processing finishes, so a worker crash drops the job permanently; <code>BLMOVE</code> into a per-worker processing list plus a sweeper prevents silent loss, though once you need acknowledgements, retries, and dead-letter queues you should use Redis Streams or BullMQ. Calling <code>BLPOP</code> on the shared Express client hijacks that TCP socket for the entire wait, stalling every other HTTP request queued on the same connection — blocking consumers must always use a dedicated connection.</li>
  <li><strong>Interview Q2: "How does a Redis Sorted Set answer both <code>ZSCORE</code> in <code>O(1)</code> and <code>ZREVRANK</code> in <code>O(log N)</code>, and what is the biggest trap with Sorted Set scores?"</strong><br><em>Sample answer:</em> Internally (above the small <code>listpack</code> threshold), Redis maintains two structures in lockstep: a hash table mapping <code>member &rarr; score</code> for <code>O(1)</code> lookups and a skip list ordered by <code>(score, member)</code> with level spans for <code>O(log N)</code> rank and range queries. The biggest trap is that scores are IEEE-754 doubles, which are exact for integers only up to <code>2^53</code> — 64-bit snowflake IDs or nanosecond timestamps round silently without errors, and decimal money drifts under repeated <code>ZINCRBY</code>.</li>
  <li><strong>Interview Q3: "How would you design a distributed delayed-job scheduler or nearby-driver tracker in Redis without leaking memory?"</strong><br><em>Sample answer:</em> For delayed jobs, store <code>runAtMs</code> as the score in a Sorted Set, poll due items with <code>ZRANGE … -inf now BYSCORE LIMIT</code>, claim atomically via <code>ZREM === 1</code> (or a small Lua script moving straight into a queue), and hand execution to a real queue. For nearby drivers, <code>GEOADD</code> stores 52-bit geohashes inside a Sorted Set, which lacks per-member TTL — so pair it with a companion <code>last_seen</code> Sorted Set and periodically sweep expired IDs with <code>ZRANGE … BYSCORE</code> + <code>ZREM</code> on both keys.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">quicklist / listpack</span><span class="v">Internal List encodings: compact flat memory blocks linked together for <code>O(1)</code> pushes/pops at both ends.</span></div>
  <div class="kv"><span class="k">BLPOP / BLMOVE</span><span class="v">Blocking List commands that park only the caller's socket (never the server) and atomically move jobs to a worker processing list.</span></div>
  <div class="kv"><span class="k">intset / listpack / hashtable</span><span class="v">Three Set encodings; upgrades are automatic and one-way, shifting RAM from ~2–8 B/item to ~50–90 B/item.</span></div>
  <div class="kv"><span class="k">SSCAN / SINTERCARD LIMIT</span><span class="v">Non-blocking cursor iteration over Sets and early-exit intersection counting (Redis 7.0+) that avoid <code>O(N)</code> stalls.</span></div>
  <div class="kv"><span class="k">Skip list + Hash table</span><span class="v">Dual data structure inside a Sorted Set giving <code>O(1)</code> <code>ZSCORE</code> and <code>O(log N)</code> rank/range queries, breaking ties by member bytes.</span></div>
  <div class="kv"><span class="k">ZADD GT CH</span><span class="v">Server-side conditional update (6.2+) that updates only higher scores and reports actual changes, eliminating read-compare-write races.</span></div>
  <div class="kv"><span class="k">IEEE-754 2^53 limit</span><span class="v">Maximum exact integer representable in a Sorted Set double score; safe for millisecond timestamps, unsafe for 64-bit snowflakes.</span></div>
  <div class="kv"><span class="k">Geohash 52-bit (GEOSEARCH)</span><span class="v">Interleaved longitude/latitude integer stored as a Sorted Set score, enabling circular <code>BYRADIUS</code> and axis-aligned rectangular <code>BYBOX width height</code> (checked independently per axis against half-width and half-height) queries.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Keep Lists on their <code>O(1)</code> ends (<code>LPUSH</code>/<code>RPUSH</code>/<code>BLMOVE</code> + pipelined <code>LTRIM</code>), isolate blocking consumers on dedicated sockets, pair worker processing lists with lease timestamps for safe sweeping, and never scan huge Lists with <code>LREM</code>, <code>LPOS</code>, or <code>LRANGE 0 -1</code>.</li>
  <li>Use Sets for <code>O(1)</code> membership and server-side algebra (<code>SISMEMBER</code>, <code>SMISMEMBER</code>, <code>SINTER</code>, <code>SINTERCARD … LIMIT 1</code>), iterate large sets with <code>SSCAN</code>, put <code>EXPIRE</code> on every <code>*STORE</code> key, and replace unbounded time-based dedup sets with per-event TTL keys.</li>
  <li>Use <code>ZADD GT CH</code> for race-free high scores, unified <code>ZRANGE</code> for rank/score/lex slices, integer minor units for money, and member strings (not scores) for 64-bit IDs.</li>
  <li>Reuse Sorted Sets cleanly across all five patterns — leaderboards, <code>ZREM === 1</code> delayed schedulers, unique-member sliding windows with TTL, secondary indexes, and <code>score === 0</code> normalized <code>BYLEX</code> autocomplete with raw <code>0xFF</code> bounds.</li>
  <li>Choose by the questions asked while respecting the ~<code>1 : 5 : 9</code> memory ratio (List : Set : Sorted Set), and remember that Geo is a Sorted Set needing <code>BYRADIUS</code> for circular search (while <code>BYBOX width height</code> is a rectangle checked independently on each axis against <code>width/2</code> and <code>height/2</code>) plus a companion last-seen sweeper.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types Documentation</span><span class="lc-sub">Official reference for Lists, Sets, Sorted Sets, Geospatial indexes, memory encodings, and canonical patterns.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Commands Reference</span><span class="lc-sub">Exact syntax, Big-O time complexity, and version flags for BLMOVE, SINTERCARD, ZADD GT, ZRANGE, and GEOSEARCH.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">ioredis Official Repository</span><span class="lc-sub">Node.js client API for pipelines, dedicated blocking connections, Buffer arguments, and raw redis.call() commands.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Lab 4 · List, Set, Sorted Set &amp; Geo</span>
<h2>Dựng hàng đợi, bộ lọc thẻ, bảng xếp hạng, hẹn giờ và tìm kiếm Geo cho LabFlow trên Redis</h2>
<p class="lead">Ngay trước buổi demo giữa kỳ của LabFlow, tầng tập hợp Redis bộc lộ sáu sự cố âm thầm: worker sập làm mất việc xuất PDF trong khi dòng hoạt động không trần làm treo Redis ~76 ms; <code>SMEMBERS</code> chặn cả máy chủ còn set chống trùng webhook rò RAM mãi mãi; cập nhật điểm cao đồng thời bị điểm thấp đè lên còn ID 64-bit bị làm tròn âm thầm ở <code>2^53</code>; hai worker cùng gửi trùng email nhắc trả thiết bị trong khi một mục mang điểm <code>1</code> làm hỏng gợi ý gõ mà không báo lỗi; và truy vấn <code>BYBOX</code> bỏ sót hẳn Đà Nẵng. Trong bài lab này, bạn tự tay tái hiện từng sự cố trên Redis thật rồi viết bản vá đạt chuẩn production.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a> và <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, nhóm bạn xây các tính năng tương tác lõi cho <strong>LabFlow</strong> (nền tảng đặt phòng lab, mượn thiết bị IoT và trợ lý AI — đồ án SWP391) chạy trên một VPS 6 GB RAM. Đợt kiểm thử tải trên staging đẩy thẳng sáu ticket gấp xuống bàn bạn:</p>
<ul>
  <li><strong>Mất việc chạy nền &amp; dòng hoạt động phình to:</strong> Worker xuất biên bản PDF dùng <code>LPOP</code> nên cứ sập giữa chừng là mất việc không dấu vết; đồng thời dòng <code>labflow:feed:A101</code> tích lên 400.000 mục vì quên <code>LTRIM</code>, biến một lệnh <code>LRANGE 0 -1</code> thành cú đứng hình ~76 ms trên luồng duy nhất (<a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Bài 4.1</a>).</li>
  <li><strong><code>SMEMBERS</code> gây chặn, set chống trùng vô hạn &amp; phình RAM âm thầm:</strong> Kiểm tra thiết bị đang hoạt động kéo cả 80.000 phần tử bằng <code>SMEMBERS</code>; khoá <code>labflow:seen:webhooks</code> phình vô tận vì không có TTL từng sự kiện; <code>SINTERSTORE</code> để lại khoá rác <code>TTL=-1</code>; và các set từng thoáng lớn bị khoá vĩnh viễn ở mã hoá <code>hashtable</code> (<a href="/courses/redis/learn?lessonSlug=rd-4-2-set">Bài 4.2</a>).</li>
  <li><strong>Mất điểm cao, ID 64-bit bị làm tròn &amp; trôi tiền thưởng:</strong> Hai máy chủ Node cùng chạy <code>ZSCORE</code> rồi <code>ZADD</code> làm điểm thấp ghi sau đè điểm cao; lưu mã đơn snowflake 64-bit làm điểm sorted set âm thầm làm tròn <code>9007199254740993</code> xuống <code>9007199254740992</code>; và cộng thưởng bằng <code>ZINCRBY 0.1</code> bị trôi dạt số thực (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Bài 4.3</a>).</li>
  <li><strong>Gửi trùng nhắc nhở, rớt request cùng mili giây &amp; vỡ gợi ý gõ không lỗi:</strong> Nhiều worker hẹn giờ cùng đọc <code>ZRANGE … BYSCORE</code> rồi chạy trùng một việc; cửa sổ trượt dùng đúng mốc mili giây làm tên phần tử nên 5 request cùng 1 ms gộp thành 1; và chỉ một mục lỡ ghi điểm <code>1</code> đã làm hỏng <code>ZRANGE … BYLEX</code> mà không hề có cảnh báo (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Bài 4.4</a>).</li>
  <li><strong>Chọn sai cấu trúc &amp; tủ IoT cũ nằm lì trên bản đồ Geo:</strong> Nhóm tranh cãi nên lưu sự kiện bằng List, Set hay Sorted Set mà chưa đo tỉ lệ RAM <code>1 : 5 : 9</code> và bẫy <code>LPOS</code> <code>O(N)</code>; trong khi đó tính năng tìm cơ sở bằng Geo dùng sai hình chữ nhật <code>BYBOX</code> (nửa chiều cao hộp ngắn hơn độ lệch bắc&ndash;nam Hà Nội&ndash;Đà Nẵng) và không dọn các xe thiết bị IoT đã mất tín hiệu (<a href="/courses/redis/learn?lessonSlug=rd-4-5-chon-cau-truc">Bài 4.5</a>).</li>
  <li><strong>Soát PR sự cố lúc 2 giờ sáng:</strong> Một thành viên gửi PR không chú thích, gom sẵn 4 nhóm lỗi âm thầm của Chương 4 — test nhỏ thì xanh nhưng ra production là hỏng. Bạn phải tự đo bằng Redis, chỉ mặt đủ 4 nhóm lỗi và viết bản vá.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–105 phút. Bài lab luyện trọn 5 bài nền của Chương 4: <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">4.1 List</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-2-set">4.2 Set và đại số tập hợp</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">4.3 Sorted set</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">4.4 Năm khuôn mẫu sorted set</a>, và <a href="/courses/redis/learn?lessonSlug=rd-4-5-chon-cau-truc">4.5 Chọn cấu trúc và món quà Geo</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — bốn cách xếp phiếu sau quầy bếp đông khách.</strong> <strong>List</strong> giống thanh kẹp phiếu gọi món: nhét hay rút ở hai đầu tức thì (<code>O(1)</code>), bới tìm một tờ giữa chồng 400.000 tờ làm cả bếp đứng hình (<code>O(N)</code>), <code>LMOVE</code> là kẹp tờ phiếu sang bảng "đang nấu của đầu bếp 1" để đầu bếp 1 có nghỉ ngang thì quản lý vẫn thấy mà giao người khác, còn <code>LTRIM</code> là thanh kẹp dài đúng 100 chỗ — nhét tờ mới vào thì tờ thứ 101 tự rớt thùng rác. <strong>Set</strong> giống cuốn sổ điểm danh có bảng tra mục lục: hỏi "bạn An có trong sổ không?" mất đúng một cái liếc (<code>O(1)</code>) dù sổ 10 người hay 10 triệu người, còn <code>SMEMBERS</code> là bắt thủ thư đọc to cả 10 triệu cái tên trước khi tiếp người kế tiếp. <strong>Sorted Set</strong> là bảng xếp hạng dán tường gắn kèm cuốn danh bạ: tra điểm của An thì mở danh bạ ra ngay (<code>ZSCORE</code>, <code>O(1)</code>), còn hỏi "top 10 ai dẫn đầu" hay "tôi hạng mấy" thì nhảy cóc theo các bậc thang thứ hạng (<code>O(log N)</code>). Còn <strong>Geo</strong> không phải hệ bản đồ riêng — nó đúng nghĩa là bảng xếp hạng dán tường đội lốt, bện từng bit kinh độ và vĩ độ thành một con số điểm geohash 52 bit.</p></div>

<div class="note-ct"><p><strong>Liên hệ vận hành thật trên cuongthai.com:</strong> Trên cuongthai.com, Cloudflare cắt mọi HTTP request chạy quá ~100–125 giây (lỗi 524), nên tác vụ AI chạy lâu bắt buộc phải đi đường chạy nền qua hàng đợi thay vì giữ request chờ — khớp trực tiếp với mô hình worker chặn ở Nhiệm vụ 1. Tương tự, <strong>CT Work</strong> giao việc cho agent AI bằng lease (thuê việc có hạn) kèm bộ quét mỗi 60 giây đánh dấu việc quá hạn thành Blocked — cùng tư duy với bộ quét <code>processing:*</code> ở Nhiệm vụ 1 và bộ hẹn giờ ở Nhiệm vụ 4. Và vì cuongthai.com chạy chung Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB RAM, nắm chắc tỉ lệ RAM <code>1 : 5 : 9</code> cùng cách chặn set vô hạn chính là lá chắn chống OOM (exit 137).</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">List (4.1)</span><span class="lz-v">Tách kết nối <code>BLPOP</code> ưu tiên + hàng đợi tin cậy <code>BLMOVE</code>/<code>LMOVE</code> + bộ quét + dòng có trần <code>LPUSH</code>+<code>LTRIM</code></span></div>
  <div class="lz-layer"><span class="lz-k">Set (4.2)</span><span class="lz-v">3 mã hoá <code>intset</code> / <code>listpack</code> / <code>hashtable</code> (~23&times;) + <code>SISMEMBER</code>/<code>SMISMEMBER</code>/<code>SSCAN</code> + <code>SINTERCARD LIMIT</code> + <code>SPOP</code> + khoá TTL</span></div>
  <div class="lz-layer"><span class="lz-k">Sorted Set (4.3)</span><span class="lz-v">Chống đua <code>ZADD GT CH</code> + <code>ZRANGE</code> hợp nhất (<code>REV</code>/<code>BYSCORE</code>/<code>LIMIT</code>) + <code>ZREVRANK WITHSCORE</code> + an toàn <code>2^53</code> &amp; tiền nguyên</span></div>
  <div class="lz-layer"><span class="lz-k">5 khuôn mẫu (4.4)</span><span class="lz-v">Bảng xếp hạng + bộ hẹn giờ <code>ZREM === 1</code> + cửa sổ trượt thành viên duy nhất + chỉ mục phụ + gợi ý gõ <code>BYLEX</code> (chốt <code>score=0</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Chọn kiểu &amp; Geo (4.5)</span><span class="lz-v">Đo thật RAM <code>1 : 5 : 9</code> + bẫy <code>LPOS</code> O(N) + chọn theo câu hỏi + <code>GEOSEARCH</code> <code>BYRADIUS</code>/<code>BYBOX</code> + quét thiết bị Geo cũ</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi hoàn thành lab này, bạn có thể tự tin nói:</p>
<ul>
  <li>Tôi tách được kết nối cho bên tiêu thụ chặn (<code>BLPOP</code>/<code>BLMOVE</code>), dựng được hàng đợi an toàn trước sập bằng list <code>processing:*</code> riêng từng worker kèm tiến trình quét, giữ trần dòng hoạt động bằng <code>LPUSH</code> + <code>LTRIM</code> trong pipeline, và nhận ra các lệnh list <code>O(N)</code> gây treo (<code>LREM</code>, <code>LRANGE 0 -1</code>).</li>
  <li>Tôi đo và giải thích được 3 kiểu mã hoá Set (<code>intset</code>, <code>listpack</code>, <code>hashtable</code>) cùng quy tắc nâng cấp một chiều, thay <code>SMEMBERS</code> bằng <code>SISMEMBER</code>/<code>SMISMEMBER</code>/<code>SSCAN</code>, đẩy đại số tập hợp (<code>SINTER</code>, <code>SDIFF</code>, <code>SUNION</code>, <code>SINTERCARD … LIMIT 1</code>) lên Redis, phát phiếu một lần bằng <code>SPOP</code>, và xoá sổ set chống trùng vô hạn lẫn khoá <code>*STORE</code> quên <code>EXPIRE</code>.</li>
  <li>Tôi dập được cuộc đua điểm cao bằng <code>ZADD GT CH</code>, dựng trọn màn hình bảng xếp hạng (Top N, "tôi hạng mấy?" bằng <code>ZREVRANK … WITHSCORE</code>, "những người quanh tôi", cắt trần bằng <code>ZREMRANGEBYRANK</code>), viết điểm ghép phân định bằng điểm an toàn trong <code>2^53</code>, tránh làm tròn ID 64-bit và trôi tiền tệ float, và gộp bảng theo kỳ bằng <code>ZUNIONSTORE … WEIGHTS</code> có TTL.</li>
  <li>Tôi dựng thành thạo 4 khuôn mẫu Sorted Set còn lại: bộ hẹn giờ phân tán nhận việc không khoá bằng <code>ZREM === 1</code>, bộ đếm cửa sổ trượt chống đè cùng mili giây kèm <code>EXPIRE</code>, chỉ mục phụ lọc theo dải giá/thời gian, và bộ gợi ý gõ tiếng Việt <code>ZRANGE … BYLEX</code> có chốt chặn <code>score === 0</code> cùng đầu mút byte <code>0xFF</code> thật.</li>
  <li>Tôi chứng minh được tỉ lệ RAM <code>1 : 5 : 9</code> và bẫy <code>LPOS</code> trên dữ liệu thật, chọn cấu trúc theo đúng câu hỏi ứng dụng đặt ra, dùng <code>GEOSEARCH</code> không dính bẫy nửa cạnh <code>BYBOX</code>, và tự dọn thiết bị Geo quá hạn bằng sorted set đồng hành.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong> Cả 4 script sự cố (<code>01-list-queue-buggy.mjs</code>, <code>02-set-algebra-buggy.mjs</code>, <code>03-zset-leaderboard-buggy.mjs</code>, <code>04-zset-patterns-buggy.mjs</code>) tái hiện rõ lỗi như mô tả; cả 6 script lời giải/soát lỗi chạy thoát mã 0 trên Redis cục bộ của bạn; Nhiệm vụ 1 thấy <code>blocked_clients:1</code> trong khi <code>PING</code> vẫn tức thì, bộ quét theo lease chỉ khôi phục đúng việc quá hạn <code>job:pdf-101</code> mà giữ nguyên <code>job:pdf-102</code> đang chạy, và giữ feed ở <code>LLEN=100</code> (<code>listpack</code>); Nhiệm vụ 2 in đủ <code>intset</code>/<code>listpack</code>/<code>hashtable</code> + tái tạo về <code>intset</code>, <code>SSCAN</code> đếm đủ <code>2000</code>, khoá <code>SINTERSTORE</code> có <code>TTL=60s</code>, <code>SPOP 1</code> giảm <code>SCARD</code> còn <code>3</code>, và chống trùng webhook có <code>TTL=604800s</code>; Nhiệm vụ 3 đạt chính xác <code>3550</code> qua <code>GT CH</code> + <code>XX INCR</code>, cắt top 10, đảo thứ tự bằng điểm để người đạt trước thắng, giữ nguyên <code>9007199254740993</code> trong member và ra đúng <code>100 cents</code>; Nhiệm vụ 4 có 10 worker chỉ nhận đúng <code>2</code> việc tới hạn, giữ đủ <code>5</code> request cùng mili giây với <code>TTL=120s</code>, lọc dải cọc <code>total=3</code>, chặn <code>score=1</code> và trả đủ <code>4</code> phòng cho <code>"phong a"</code>; Nhiệm vụ 5 tái hiện tỉ lệ RAM ~<code>1 : 5 : 9</code>, chứng minh 1.000 lượt <code>LPOS</code> trong pipeline chậm hơn ít nhất 2&times; (thường &gt;50&times;) so với <code>SISMEMBER</code>, đạt <code>allMatched=true</code>, kiểm <code>TYPE=zset</code> và bẫy <code>BYBOX 900x900</code> so với <code>1400x1400</code>/<code>BYRADIUS 700</code>, và dọn 2 xe cũ còn đúng <code>cart:03</code>; và Nhiệm vụ 6 tự tìm + vá đủ 4 nhóm lỗi âm thầm trong <code>06-mystery-pr-audit.mjs</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+ (output mẫu bên dưới được đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — con số mili giây, số byte <code>MEMORY USAGE</code> và mã ngẫu nhiên của <code>SPOP</code> trên máy bạn sẽ khác), <code>redis-cli</code>, và Redis 7.4+ hoặc 8.x.</p>
<pre><code class="language-bash"># 1. Bật container Redis 7.4+ cục bộ chỉ gắn vào 127.0.0.1
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Kiểm tra phiên bản (&gt;= 7.4) và kết nối
redis-cli INFO server | grep redis_version
redis-cli PING

# 2. Tạo thư mục làm lab và cài ioredis
mkdir -p lab-redis-ch4 &amp;&amp; cd lab-redis-ch4
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Lưu ý về cổng và output:</em> Mọi script mặc định nối vào <code>127.0.0.1:6379</code> (đổi được qua biến môi trường <code>REDIS_PORT</code>). Toàn bộ khối <code>.out</code> dưới đây chép nguyên văn từ lần chạy thật trên các Redis 8.2.2 tạm ở cổng cô lập; trên máy bạn, khi gõ <code>redis-cli</code> hãy bỏ <code>-p</code> vì Redis đang chạy ở cổng mặc định <code>6379</code>.</p>
<pre><code class="language-bash"># Các lệnh redis-cli kiểm chứng nhanh (trên máy bạn bỏ -p vì cổng mặc định là 6379)
redis-cli INFO clients | grep blocked_clients
redis-cli OBJECT ENCODING labflow:feed:A101
redis-cli TTL labflow:tmp:search:1
redis-cli ZREVRANK labflow:lb:top st:06 WITHSCORE
redis-cli TYPE labflow:campuses
redis-cli GEOSEARCH labflow:campuses FROMMEMBER hanoi BYRADIUS 700 km ASC WITHDIST</code></pre>

<p><strong>Cây thư mục làm việc:</strong></p>
<pre><code class="language-text">lab-redis-ch4/
├── package.json                     ("type": "module", dependency: "ioredis")
├── 01-list-queue-buggy.mjs          (Sự cố Nhiệm vụ 1 — LPOP mất việc, feed không trần, BLPOP bắt cóc)
├── 01-list-queue-fixed.mjs          (Khung Nhiệm vụ 1 — TODO 1–4)
├── 02-set-algebra-buggy.mjs         (Sự cố Nhiệm vụ 2 — SMEMBERS chặn, set vô hạn, hashtable 1 chiều)
├── 02-set-algebra-fixed.mjs         (Khung Nhiệm vụ 2 — TODO 1–5)
├── 03-zset-leaderboard-buggy.mjs    (Sự cố Nhiệm vụ 3 — đua điểm cao, làm tròn 2^53, trôi float)
├── 03-zset-leaderboard-fixed.mjs    (Khung Nhiệm vụ 3 — TODO 1–5)
├── 04-zset-patterns-buggy.mjs       (Sự cố Nhiệm vụ 4 — chạy trùng job, mất request cùng ms, vỡ BYLEX)
├── 04-zset-patterns-fixed.mjs       (Khung Nhiệm vụ 4 — TODO 1–4)
├── 05-choose-and-geo.mjs            (Khung Nhiệm vụ 5 — đo RAM 1:5:9, LPOS, chọn cấu trúc, Geo)
└── 06-mystery-pr-audit.mjs          (PR bí ẩn Nhiệm vụ 6 — tự tìm 4 nhóm lỗi âm thầm, chứng minh và vá)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch4/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-4 (10 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch4/ vừa tạo ở trên

cat &gt; 01-list-queue-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 1: 01-list-queue-buggy.mjs
// Tái hiện 3 lỗi dùng List ở LabFlow:
//   (1) LPOP làm mất việc khi worker sập giữa chừng
//   (2) Dòng hoạt động quên LTRIM → list phình + phân trang sâu LRANGE / LINDEX chậm O(N)
//   (3) Dùng chung một kết nối cho BLPOP và lệnh thường (kết nối bị bắt cóc)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: LPOP loses job when worker crashes ===');
    await redis.rpush('labflow:queue:reports', 'job:pdf-101', 'job:pdf-102', 'job:pdf-103');
    const taken = await redis.lpop('labflow:queue:reports');
    console.log(&#96;Worker took via LPOP: &#36;{taken}&#96;);
    // Mô phỏng worker sập ngay trước khi xử lý xong
    console.log('Worker crashed before finishing job:pdf-101!');
    const remaining = await redis.lrange('labflow:queue:reports', 0, -1);
    console.log(&#96;Remaining in queue: &#36;{JSON.stringify(remaining)} (job:pdf-101 is GONE forever)&#96;);

    console.log('&#92;n=== Bug 2: Uncapped activity feed &amp; O(N) deep offset ===');
    const pipe = redis.pipeline();
    for (let base = 0; base &lt; 400000; base += 1000) {
      const batch = [];
      for (let j = 1; j &lt;= 1000; j++) batch.push(&#96;evt:&#36;{base + j}:checkin&#96;);
      pipe.lpush('labflow:feed:A101', ...batch);
    }
    await pipe.exec();
    const len = await redis.llen('labflow:feed:A101');
    const enc = await redis.call('OBJECT', 'ENCODING', 'labflow:feed:A101');
    const mem = await redis.call('MEMORY', 'USAGE', 'labflow:feed:A101');
    console.log(&#96;Feed LLEN=&#36;{len} ENCODING=&#36;{enc} MEMORY_USAGE=&#36;{mem} bytes&#96;);

    // Làm nóng 1 lần trước khi đo
    await redis.lrange('labflow:feed:A101', 0, 19);
    const tHead0 = performance.now();
    for (let i = 0; i &lt; 30; i++) await redis.lrange('labflow:feed:A101', 0, 19);
    const tHeadMs = (performance.now() - tHead0) / 30;

    const tLrem0 = performance.now();
    const removedMid = await redis.lrem('labflow:feed:A101', 1, 'evt:1:checkin');
    const tLremMs = performance.now() - tLrem0;

    const tAll0 = performance.now();
    const allItems = await redis.lrange('labflow:feed:A101', 0, -1);
    const tAllMs = performance.now() - tAll0;

    console.log(&#96;Avg LRANGE 0..19 (head): &#36;{tHeadMs.toFixed(3)} ms | LREM tail (O(N), rm=&#36;{removedMid}): &#36;{tLremMs.toFixed(2)} ms | LRANGE 0 -1 (&#36;{allItems.length} items): &#36;{tAllMs.toFixed(2)} ms&#96;);

    console.log('&#92;n=== Bug 3: Sharing one connection for BLPOP stalls ordinary commands ===');
    const shared = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const t0 = performance.now();
      // BLPOP đợi 1 giây trên khoá rỗng; lệnh PING trên CÙNG kết nối phải xếp hàng phía sau
      const blpopPromise = shared.blpop('labflow:queue:empty', 1);
      const pingPromise = shared.ping();
      const [blpopRes, pingRes] = await Promise.all([blpopPromise, pingPromise]);
      const elapsed = Math.round(performance.now() - t0);
      console.log(&#96;Shared connection: BLPOP=&#36;{blpopRes} PING=&#36;{pingRes} waited ~&#36;{elapsed} ms (hijacked!)&#96;);
    } finally {
      await shared.quit();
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

cat &gt; 01-list-queue-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 1: 01-list-queue-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 01-list-queue-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const producer = new Redis({ host: '127.0.0.1', port: PORT });
  const blocker = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await producer.flushdb();

    console.log('=== Step 1: Dedicated blocking connection + priority queues ===');
    // TODO 1:
    // - Dùng kết nối &#96;blocker&#96; riêng gọi &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96;
    // - Trong khi &#96;blocker&#96; đang chờ (~100 ms sau), dùng &#96;producer&#96; kiểm &#96;INFO clients&#96; xem &#96;blocked_clients&#96;
    //   và gọi &#96;producer.ping()&#96; để chứng minh máy chủ không bị chặn.
    // - Đẩy 1 việc vào &#96;labflow:q:normal&#96;, rồi tiếp tục đẩy 1 việc vào &#96;labflow:q:urgent&#96; và 1 việc vào &#96;labflow:q:normal&#96;,
    //   dùng &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96; để chứng minh &#96;urgent&#96; luôn thắng &#96;normal&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===');
    // TODO 2:
    // - Dùng mốc &#96;now = 1765000000000&#96;.
    // - Đẩy 3 việc ('job:pdf-101', 'job:pdf-102', 'job:pdf-103') vào &#96;labflow:q:jobs&#96; bằng RPUSH.
    // - Worker 1 lấy 2 việc nguyên tử bằng &#96;blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)&#96;
    //   và ghi hạn thuê (lease) vào sorted set &#96;labflow:lease:w1&#96;:
    //     * 'job:pdf-101' hết hạn 5 giây trước (&#96;now - 5000&#96;, giả lập kẹt quá hạn 60 giây)
    //     * 'job:pdf-102' vẫn còn hạn 45 giây nữa (&#96;now + 45000&#96;, đang chạy bình thường)
    // - Viết sweeper chỉ cứu việc đã quá hạn: quét &#96;ZRANGE labflow:lease:w1 -inf now BYSCORE&#96;,
    //   với mỗi việc quá hạn thì &#96;LREM labflow:processing:w1 1 jobId&#96; (chỉ đẩy trả nếu gỡ được === 1),
    //   đẩy về đầu &#96;labflow:q:jobs&#96; bằng &#96;LPUSH&#96;, và xoá khỏi &#96;labflow:lease:w1&#96; bằng &#96;ZREM&#96;.
    //   (Chứng minh 'job:pdf-101' được cứu còn 'job:pdf-102' đang chạy không bị cướp!)
    // - Worker 2 lấy lại 'job:pdf-101' bằng &#96;blmove&#96; vào &#96;labflow:processing:w2&#96;, xử lý xong thì gỡ bằng &#96;lrem&#96;.

    console.log('&#92;n=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===');
    // TODO 3:
    // - Đẩy 250 sự kiện vào &#96;labflow:feed:A101&#96;, mỗi lượt gửi &#96;lpush&#96; + &#96;ltrim(key, 0, 99)&#96; trong một pipeline.
    // - In LLEN (phải đúng 100), OBJECT ENCODING (100 mục ngắn vẫn dưới giới hạn 8 KB mặc định —
    //   &#96;list-max-listpack-size = -2&#96; — của list nên còn là listpack), và 3 mục đầu của LRANGE 0 19.

    console.log('&#92;n=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===');
    // TODO 4:
    // - Đẩy 4 thông báo nhỏ không quan trọng vào &#96;labflow:q:batch&#96; và lấy ra 2 phần tử một lượt bằng &#96;lpop(key, 2)&#96;.
  } finally {
    await Promise.allSettled([blocker.quit(), producer.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-set-algebra-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 2: 02-set-algebra-buggy.mjs
// Tái hiện 3 lỗi Set kinh điển ở LabFlow:
//   (1) SMEMBERS kéo cả 80.000 phần tử về Node chỉ để kiểm 1 phần tử có tồn tại không (chặn server!)
//   (2) Set chống trùng webhook vô hạn (không TTL từng mục) + SINTERSTORE tạo khoá tạm không có TTL
//   (3) Nâng cấp mã hoá một chiều: intset -&gt; listpack -&gt; hashtable, xoá còn 3 mục vẫn mãi là hashtable
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: SMEMBERS on an 80k-member set blocks the server ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 80000; i++) pipe.sadd('labflow:devices:active', &#96;dev:&#36;{i}&#96;);
    await pipe.exec();

    const t0 = performance.now();
    const all = await redis.smembers('labflow:devices:active');
    const found = all.includes('dev:79999');
    const smembersMs = (performance.now() - t0).toFixed(2);
    console.log(&#96;SMEMBERS fetched &#36;{all.length} items to check 1 device: found=&#36;{found} in &#36;{smembersMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Unbounded seen:webhooks set &amp; immortal SINTERSTORE key ===');
    const first = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const dup = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const seenTtl = await redis.ttl('labflow:seen:webhooks');
    console.log(&#96;seen:webhooks SADD first=&#36;{first} dup=&#36;{dup} TTL=&#36;{seenTtl} (grows forever!)&#96;);

    await redis.sadd('labflow:tag:oscilloscope', 'room:A101', 'room:A102', 'room:B201');
    await redis.sadd('labflow:tag:ac-power', 'room:A101', 'room:B201', 'room:C301');
    await redis.sinterstore('labflow:tmp:search:1', 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');
    const tmpTtl = await redis.ttl('labflow:tmp:search:1');
    console.log(&#96;SINTERSTORE dest key TTL=&#36;{tmpTtl} (-1 = leaked forever unless EXPIRE is called!)&#96;);

    console.log('&#92;n=== Bug 3: One-way encoding upgrade (hashtable never shrinks back) ===');
    await redis.sadd('labflow:perm:tmp', '1', '2', '3');
    const enc1 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.sadd('labflow:perm:tmp', 'admin');
    const enc2 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    const bulk = [];
    for (let i = 1; i &lt;= 200; i++) bulk.push(&#96;u:&#36;{i}&#96;);
    await redis.sadd('labflow:perm:tmp', ...bulk);
    const enc3 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.srem('labflow:perm:tmp', ...bulk, 'admin');
    const cardAfter = await redis.scard('labflow:perm:tmp');
    const encAfter = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    console.log(&#96;Encodings: int=&#36;{enc1} -&gt; +string=&#36;{enc2} -&gt; +200=&#36;{enc3} -&gt; after SREM to &#36;{cardAfter} ints: STILL &#36;{encAfter}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-set-algebra-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 2: 02-set-algebra-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 02-set-algebra-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function scanSetAll(redis, key, count = 500) {
  // TODO 2b: Dùng vòng lặp SSCAN với con trỏ bắt đầu từ '0' tới khi về '0',
  // gom phần tử vào một Set JS để loại trùng lặp có thể phát sinh khi duyệt.
  throw new Error('TODO 2b not implemented');
}

async function claimWebhookOnce(redis, eventId, ttlSeconds = 604800) {
  // TODO 5: Thay set vô hạn &#96;seen:webhooks&#96; bằng khoá từng sự kiện có TTL:
  // &#96;SET labflow:seen:evt:&lt;eventId&gt; 1 EX &lt;ttlSeconds&gt; NX&#96;
  // Trả về true nếu lần đầu (OK), false nếu trùng (null).
  throw new Error('TODO 5 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===');
    // TODO 1:
    // - Tạo 3 set:
    //   &#96;s:intset&#96; gồm 500 số nguyên (1..500)
    //   &#96;s:listpack&#96; gồm 50 chuỗi ngắn (&#96;role:1&#96;..&#96;role:50&#96;)
    //   &#96;s:hashtable&#96; gồm 500 chuỗi (&#96;user:1&#96;..&#96;user:500&#96;)
    // - In OBJECT ENCODING và MEMORY USAGE của cả 3, tính byte/phần tử giữa intset và hashtable.
    // - Chứng minh tái tạo (DEL + SADD lại 3 số nguyên) đưa &#96;s:hashtable&#96; về lại &#96;intset&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===');
    // TODO 2a:
    // - Nạp 2.000 thiết bị vào &#96;labflow:devices:active&#96;.
    // - Kiểm 1 thiết bị bằng SISMEMBER và kiểm 4 thiết bị cùng lúc bằng SMISMEMBER.
    // - Gọi &#96;scanSetAll(redis, 'labflow:devices:active', 500)&#96; để đếm mà không dùng SMEMBERS.

    console.log('&#92;n=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===');
    // TODO 3:
    // - Nạp 3 tập thẻ phòng: &#96;tag:oscilloscope&#96;, &#96;tag:ac-power&#96;, &#96;tag:maintenance&#96; và 2 tập toà &#96;bldg:alpha&#96;, &#96;bldg:beta&#96;.
    // - Chạy SINTER, SDIFF, SUNION, &#96;SINTERCARD 2 tag:oscilloscope tag:ac-power LIMIT 1&#96;.
    // - Chạy SINTERSTORE kèm EXPIRE 60 trong cùng một pipeline và kiểm TTL &gt; 0.

    console.log('&#92;n=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===');
    // TODO 4:
    // - Nạp 4 mã ưu tiên vào &#96;labflow:vouchers:vip&#96;.
    // - Gọi SRANDMEMBER với count = 3 (khác nhau, SCARD giữ nguyên 4),
    //   SRANDMEMBER với count = -6 (có hoàn lại, cho phép lặp, dài đúng 6),
    //   và SPOP với count = 1 (phát 1 lần duy nhất, SCARD còn 3).

    console.log('&#92;n=== Step 5: Bounded webhook dedup via per-event TTL keys ===');
    // TODO 5: Gọi &#96;claimWebhookOnce&#96; 2 lần cho 'evt_9001' và kiểm TTL của khoá &#96;labflow:seen:evt:evt_9001&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-zset-leaderboard-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 3: 03-zset-leaderboard-buggy.mjs
// Tái hiện 3 lỗi Sorted Set kinh điển ở LabFlow:
//   (1) Cuộc đua đọc-so-ghi (ZSCORE -&gt; so trong Node -&gt; ZADD) làm điểm thấp đè điểm cao
//   (2) Lưu ID snowflake 64-bit làm score bị làm tròn âm thầm vì double IEEE-754 chỉ chính xác tới 2^53
//   (3) Cộng tiền thưởng bằng ZINCRBY trên số thập phân 0.1 gây trôi dạt số thực
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-compare-write race overwrites high score with lower score ===');
    await redis.zadd('labflow:lb:bug', 1500, 'student:an');

    async function naiveUpdateHighScore(newScore, delayMs) {
      const cur = Number((await redis.zscore('labflow:lb:bug', 'student:an')) ?? -Infinity);
      if (newScore &gt; cur) {
        await sleep(delayMs); // mô phỏng độ trễ mạng / xử lý giữa hai máy chủ Node
        await redis.zadd('labflow:lb:bug', newScore, 'student:an');
      }
    }
    // Hai server cùng đọc được 1500; server A có 2400 ghi trước, server B có 1800 ghi sau -&gt; 1800 thắng!
    await Promise.all([
      naiveUpdateHighScore(2400, 10),
      naiveUpdateHighScore(1800, 60),
    ]);
    const finalBugScore = await redis.zscore('labflow:lb:bug', 'student:an');
    console.log(&#96;Submitted 2400 and 1800 concurrently -&gt; stored=&#36;{finalBugScore} (expected 2400, lost high score!)&#96;);

    console.log('&#92;n=== Bug 2: 64-bit snowflake ID silently rounded in IEEE-754 double ===');
    await redis.call('ZADD', 'labflow:snowflakes', '9007199254740993', 'req:A', '9007199254740994', 'req:B');
    const scoreA = await redis.zscore('labflow:snowflakes', 'req:A');
    const scoreB = await redis.zscore('labflow:snowflakes', 'req:B');
    console.log(&#96;Input 9007199254740993 -&gt; stored=&#36;{scoreA} (silently rounded to 2^53!)&#96;);
    console.log(&#96;Input 9007199254740994 -&gt; stored=&#36;{scoreB}&#96;);

    console.log('&#92;n=== Bug 3: Floating-point drift when accumulating money with ZINCRBY ===');
    for (let i = 0; i &lt; 10; i++) {
      await redis.zincrby('labflow:reward:usd', 0.1, 'student:an');
    }
    const drifted = await redis.zscore('labflow:reward:usd', 'student:an');
    console.log(&#96;10 x ZINCRBY 0.1 -&gt; stored=&#36;{drifted} (exact 1.0 expected, binary float drifted!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-zset-leaderboard-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 3: 03-zset-leaderboard-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 03-zset-leaderboard-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function encodeTieBreakScore(points, reachedUnixSec) {
  // TODO 3: Ghép điểm (&#96;points&#96;) và thời điểm đảo ngược (reachedUnixSec nhỏ hơn -&gt; phần phụ lớn hơn)
  // vào một số nguyên an toàn &lt;= 2^53 (9_007_199_254_740_991), sao cho điểm cao hơn luôn đứng trên
  // và bằng điểm thì ai đạt TRƯỚC đứng trên. Kiểm tra an toàn bằng &#96;Number.isSafeInteger(score)&#96;.
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===');
    // TODO 1:
    // - Đặt điểm khởi đầu bằng &#96;ZADD labflow:lb:s1 NX 1500 student:an&#96;.
    // - Thử ghi đè bằng &#96;ZADD ... NX 9999 student:an&#96; (phải trả 0, điểm vẫn 1500).
    // - Chạy 20 cập nhật đồng thời (từ 1600 tới 3500 theo thứ tự xáo trộn) bằng &#96;ZADD key GT CH &lt;score&gt; student:an&#96;.
    // - Chứng minh điểm cuối cùng LUÔN là 3500, thử hạ xuống 2000 bằng &#96;XX GT CH&#96; trả về 0, rồi cộng 50 bằng &#96;XX INCR&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===');
    const players = [
      [1100, 'st:01'], [1250, 'st:02'], [1400, 'st:03'], [1550, 'st:04'],
      [1700, 'st:05'], [1850, 'st:06'], [2000, 'st:07'], [2150, 'st:08'],
      [2300, 'st:09'], [2450, 'st:10'], [2600, 'st:11'], [2750, 'st:12'],
    ];
    // TODO 2:
    // - Nạp lần lượt 12 sinh viên trong &#96;players&#96; vào &#96;labflow:lb:top&#96;, mỗi lượt cắt trần giữ top 10 bằng &#96;ZREMRANGEBYRANK key 0 -11&#96;.
    // - Lấy top 5 bằng &#96;ZRANGE labflow:lb:top 0 4 REV WITHSCORES&#96;.
    // - Lấy hạng + điểm của &#96;st:06&#96; bằng &#96;ZREVRANK labflow:lb:top st:06 WITHSCORE&#96; (7.2+), cộng 1 thành hạng 1-based.
    // - Lấy lát cắt "những người quanh tôi" (2 trên + mình + 2 dưới) và kiểm chứng &#96;st:ghost&#96; trả null.

    console.log('&#92;n=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===');
    // TODO 3:
    // - Chứng minh bằng điểm mặc định: &#96;student:an&#96; và &#96;student:binh&#96; cùng 2000 điểm -&gt; &#96;ZRANGE ... REV&#96; xếp &#96;binh&#96; trước &#96;an&#96;
    //   (vì REV đảo ngược thứ tự byte: "binh" &gt; "an"!).
    // - Dùng &#96;encodeTieBreakScore&#96; sao cho &#96;student:an&#96; đạt 2000 lúc t=1760001000 đứng TRƯỚC &#96;student:binh&#96; đạt 2000 lúc t=1760001050.

    console.log('&#92;n=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===');
    const week1 = [[100, 'st:06'], [200, 'st:09']];
    const week2 = [[150, 'st:06'], [80, 'st:12']];
    // TODO 4:
    // - Trên &#96;labflow:lb:top&#96;, chạy hai lệnh ZRANGE hợp nhất:
    //     1) &#96;ZRANGE labflow:lb:top (1850 +inf BYSCORE&#96; (đầu mút mở dưới)
    //     2) &#96;ZRANGE labflow:lb:top 2500 -inf BYSCORE REV LIMIT 0 2&#96; (nhớ đầu mút cao trước khi có REV!)
    //   và đếm &#96;ZCOUNT labflow:lb:top 1500 2300&#96;.
    // - Nạp &#96;week1&#96; vào &#96;labflow:lb:w1&#96; và &#96;week2&#96; vào &#96;labflow:lb:w2&#96;, rồi gộp vào &#96;labflow:lb:combined&#96; bằng
    //   &#96;ZUNIONSTORE labflow:lb:combined 2 labflow:lb:w1 labflow:lb:w2 WEIGHTS 0.5 1 AGGREGATE SUM&#96;
    //   kèm &#96;EXPIRE labflow:lb:combined 3600&#96; trong pipeline.

    console.log('&#92;n=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===');
    // TODO 5:
    // - Lưu ID 64-bit &#96;'9007199254740993'&#96; và &#96;'9007199254740994'&#96; vào &#96;member&#96;, mốc &#96;tsMs = 1765000000123&#96; (và &#96;tsMs + 1&#96;) vào &#96;score&#96;.
    // - Cộng 10 lần 10 cents (số nguyên) bằng &#96;ZINCRBY&#96; -&gt; chính xác 100 cents (= &#36;1.00, không trôi dạt).
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-zset-patterns-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 4: 04-zset-patterns-buggy.mjs
// Tái hiện 3 lỗi âm thầm ở các khuôn mẫu Sorted Set:
//   (1) Bộ hẹn giờ không dùng ZREM để nhận việc nguyên tử -&gt; nhiều worker chạy trùng cùng 1 job
//   (2) Cửa sổ trượt dùng chính timestamp &#96;now&#96; làm member (mất request cùng mili giây) và quên EXPIRE
//   (3) Gợi ý gõ BYLEX bị lẫn 1 mục có score=1 (thay vì 0) + chữ hoa -&gt; trả thiếu/sai âm thầm không lỗi!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Delayed scheduler without ZREM claim runs the same job twice ===');
    const now = 1765000000000;
    await redis.zadd('labflow:sched:bug', now - 1000, 'remind:return-oscilloscope-42');

    // Hai worker cùng thăm dò ZRANGE BYSCORE mà không dùng ZREM === 1 làm khoá nhận việc
    const [w1Due, w2Due] = await Promise.all([
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
    ]);
    console.log(&#96;Worker-1 saw: &#36;{JSON.stringify(w1Due)} | Worker-2 saw: &#36;{JSON.stringify(w2Due)} -&gt; BOTH send duplicate email!&#96;);

    console.log('&#92;n=== Bug 2: Sliding window overwrites same-ms requests &amp; leaks empty key ===');
    const sameMs = 1765000050000;
    for (let i = 0; i &lt; 5; i++) {
      // LỖI: member chỉ là chuỗi &#96;&#36;{sameMs}&#96; -&gt; 5 request cùng mili giây đè thành 1!
      await redis.zadd('labflow:rl:bug:u1', sameMs, String(sameMs));
    }
    const buggyCount = await redis.zcard('labflow:rl:bug:u1');
    const buggyTtl = await redis.ttl('labflow:rl:bug:u1');
    console.log(&#96;5 requests at same ms -&gt; ZCARD=&#36;{buggyCount} (lost 4!) | TTL=&#36;{buggyTtl} (leaked forever!)&#96;);

    console.log('&#92;n=== Bug 3: Non-zero score &amp; unnormalized case silently corrupt ZRANGE BYLEX ===');
    await redis.zadd(
      'labflow:ac:bug',
      0, 'phong a101',
      0, 'phong a102',
      1, 'phong a103',     // LỖI: đồng nghiệp lỡ truyền điểm 1 thay vì 0!
      0, 'Phong a104',     // LỖI: chữ P viết hoa (0x50 &lt; 0x70) nằm xa 'p'!
      0, 'phong b201',
    );
    const maxBound = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
    const buggySuggest = await redis.call('ZRANGE', 'labflow:ac:bug', '[phong a', maxBound, 'BYLEX');
    console.log(&#96;Prefix "phong a" returned: &#36;{JSON.stringify(buggySuggest)} (missed phong a103 &amp; Phong a104 with ZERO errors!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-zset-patterns-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 4: 04-zset-patterns-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 04-zset-patterns-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function normalizeTerm(label) {
  // Chuẩn hoá tiếng Việt không dấu, chữ thường, giữ nhãn hiển thị sau dấu '|'
  const norm = label
    .normalize('NFD')
    .replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
  return &#96;&#36;{norm}|&#36;{label}&#96;;
}

async function addAutocompleteItem(redis, key, label, score = 0) {
  // TODO 4a: Từ chối ngay nếu score !== 0 (bảo vệ bất biến của ZRANGE BYLEX),
  // rồi ghi &#96;ZADD key 0 &lt;normalizeTerm(label)&gt;&#96;.
  throw new Error('TODO 4a not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Delayed job scheduler with atomic ZREM claim ===');
    const now = 1765000000000;
    const scheduledJobs = [
      [now - 5000, 'remind:oscilloscope-42'],
      [now - 1000, 'remind:arduino-kit-17'],
      [now - 2000, 'remind:cancelled-99'],
      [now + 60000, 'remind:future-room-B201'],
    ];
    // TODO 1:
    // - Nạp 4 việc trong &#96;scheduledJobs&#96; vào &#96;labflow:jobs:scheduled&#96;, rồi huỷ &#96;'remind:cancelled-99'&#96; bằng &#96;ZREM&#96;.
    // - Cho 10 worker song song cùng đọc &#96;ZRANGE labflow:jobs:scheduled -inf now BYSCORE LIMIT 0 10&#96;,
    //   rồi từng worker gọi &#96;ZREM&#96; để giành việc; chỉ worker nhận lại 1 mới đẩy sang &#96;RPUSH labflow:q:reminders&#96;.
    // - Chứng minh tổng số lần nhận thành công đúng bằng 2 và &#96;labflow:jobs:scheduled&#96; còn đúng &#96;'remind:future-room-B201'&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===');
    // TODO 2:
    // - Cài cửa sổ trượt 60_000 ms trên &#96;labflow:rl:u42&#96;:
    //   1) Ghi 2 request cũ lúc &#96;now - 90_000&#96; và &#96;now - 70_000&#96; (member &#96;&#36;{ts}-&#36;{seq}&#96;).
    //   2) Ghi 5 request mới cùng 1 mili giây &#96;now&#96; với hậu tố duy nhất &#96;&#36;{now}-&#36;{seq}&#96;.
    //   3) Trong 1 pipeline: &#96;ZREMRANGEBYSCORE key -inf (&#36;{now - 60000}&#96;, &#96;ZCARD key&#96;, &#96;EXPIRE key 120&#96;.
    // - Chứng minh 2 request cũ bị quét sạch, ZCARD === 5, và TTL &gt; 0.

    console.log('&#92;n=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===');
    const deposits = [
      [50000, 'eq:hdmi-cable'],
      [150000, 'eq:arduino-uno'],
      [300000, 'eq:raspberry-pi5'],
      [450000, 'eq:logic-analyzer'],
      [900000, 'eq:oscilloscope-pro'],
    ];
    const bookings = [
      [now - 30000, 'bk:101'],
      [now - 10000, 'bk:102'],
      [now - 1000, 'bk:103'],
    ];
    // TODO 3:
    // - Nạp &#96;deposits&#96; vào &#96;labflow:idx:deposit&#96;, truy vấn khoảng &#96;100000..500000&#96; bằng
    //   &#96;ZRANGE labflow:idx:deposit 100000 500000 BYSCORE LIMIT 0 20&#96; và tổng bằng &#96;ZCOUNT&#96;.
    // - Nạp &#96;bookings&#96; vào &#96;labflow:idx:bookings:new&#96; và đọc 2 đơn mới nhất bằng
    //   &#96;ZRANGE labflow:idx:bookings:new +inf -inf BYSCORE REV LIMIT 0 2&#96;.

    console.log('&#92;n=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===');
    const rooms = ['Phòng A101', 'Phòng A102', 'Phòng A103', 'Phòng A104', 'Phòng B201'];
    // TODO 4b:
    // - Gọi &#96;addAutocompleteItem&#96; nạp 5 phòng trong &#96;rooms&#96; vào &#96;labflow:ac:rooms&#96;.
    // - Xác nhận gọi &#96;addAutocompleteItem(redis, 'labflow:ac:rooms', 'Phòng C301', 1)&#96; bị từ chối bằng Error.
    // - Truy vấn tiền tố &#96;'phong a'&#96; bằng &#96;ZRANGE key '[phong a' &lt;Buffer('[phong a' + 0xff)&gt; BYLEX LIMIT 0 10&#96;
    //   và đếm tổng bằng &#96;ZLEXCOUNT&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-choose-and-geo.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 5: 05-choose-and-geo.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 05-choose-and-geo.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseStructure(requirement) {
  // TODO 3: Trả về một trong: 'list' | 'set' | 'zset' | 'stream' | 'hll' | 'hash'
  // Dựa trên câu hỏi của ứng dụng (Bài 4.5), KHÔNG dựa trên hình dạng dữ liệu:
  //   - needsAckAndReplay -&gt; 'stream'
  //   - exactCountNotNeeded &amp;&amp; scaleMillions -&gt; 'hll'
  //   - objectFieldUpdates -&gt; 'hash'
  //   - needsOrderOrRangeOrRank -&gt; 'zset'
  //   - needsMembershipOrAlgebra -&gt; 'set'
  //   - needsDuplicatesOrFifo -&gt; 'list'
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===');
    // TODO 1:
    // - Nạp 30.000 sự kiện &#96;evt:0&#96;..&#96;evt:29999&#96; vào 3 khoá:
    //   &#96;ev:list&#96; (RPUSH), &#96;ev:set&#96; (SADD), &#96;ev:zset&#96; (ZADD với score = 1765000000 + i) bằng pipeline.
    // - In OBJECT ENCODING, MEMORY USAGE, byte/phần tử và tỉ lệ so với &#96;ev:list&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===');
    // TODO 2:
    // - Gửi 1.000 lượt mỗi lệnh trong MỘT pipeline (khử nhiễu thời gian vòng mạng RTT) để tìm phần tử cuối &#96;evt:29999&#96;:
    //   SISMEMBER ev:set evt:29999 (O(1))
    //   ZSCORE    ev:zset evt:29999 (O(1))
    //   ZRANK     ev:zset evt:29999 (O(log N))
    //   LPOS      ev:list evt:29999 (O(N) — đi bộ hết 30.000 phần tử!)
    // - In tổng thời gian (ms) của 1.000 lượt cho cả 4 lệnh và tỉ lệ &#96;LPOS / SISMEMBER&#96;.

    console.log('&#92;n=== Step 3: Decision matrix — choose by the question you ask ===');
    // TODO 3: Kiểm chứng &#96;chooseStructure&#96; trên 6 bài toán thật của LabFlow.

    console.log('&#92;n=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===');
    // TODO 4:
    // - Dùng GEOADD nạp 3 điểm vào &#96;labflow:campuses&#96;:
    //   Hà Nội (105.8542, 21.0285, 'hanoi'), Đà Nẵng (108.2208, 16.0678, 'danang'), TP.HCM (106.6822, 10.7626, 'hcmc').
    // - Kiểm TYPE (phải là 'zset'), OBJECT ENCODING ('listpack'), và ZSCORE 'hanoi' (geohash 52-bit &lt; 2^53).
    // - Tính khoảng cách Hà Nội &lt;-&gt; Đà Nẵng bằng GEODIST ... km.
    // - Chạy GEOSEARCH FROMMEMBER hanoi BYBOX 900 900 km ASC (chỉ có hanoi vì hộp cao 900 km, nửa cạnh 450 km,
    //   Hà Nội–Đà Nẵng lệch bắc–nam ~551 km!) so với BYBOX 1400 1400 km ASC và BYRADIUS 700 km ASC WITHDIST.

    console.log('&#92;n=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===');
    const now = 1765000000000;
    const cartsGeo = [
      [105.5252, 21.0124, 'cart:01'],
      [105.5260, 21.0130, 'cart:02'],
      [105.5270, 21.0135, 'cart:03'],
    ];
    const cartsLastSeen = [
      [now - 600000, 'cart:01'], // mất tín hiệu 10 phút trước
      [now - 420000, 'cart:02'], // mất tín hiệu 7 phút trước
      [now - 30000, 'cart:03'],  // mới báo 30 giây trước
    ];
    // TODO 5:
    // - Nạp &#96;cartsGeo&#96; vào &#96;labflow:geo:carts&#96; (GEOADD) và &#96;cartsLastSeen&#96; vào &#96;labflow:geo:carts:seen&#96; (ZADD).
    // - Với ngưỡng &#96;cutoff = now - 300000&#96; (5 phút), quét &#96;ZRANGE labflow:geo:carts:seen -inf cutoff BYSCORE&#96;
    //   rồi dùng &#96;ZREM&#96; xoá các thiết bị cũ khỏi CẢ HAI khoá trong một pipeline.
    // - Chứng minh &#96;ZCARD labflow:geo:carts === 1&#96; và chỉ còn &#96;'cart:03'&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 06-mystery-pr-audit.mjs &lt;&lt;'EOF'
// Nhiệm vụ 6 (Bắt lỗi PR lúc 2 giờ sáng): 06-mystery-pr-audit.mjs
// Cố tình KHÔNG ghi chú lỗi — hãy chạy, soi trạng thái Redis, tìm ra ĐỦ 4 nhóm lỗi âm thầm (ứng với 4 khối đánh số) rồi viết bản sửa!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function dispatchAndSearchPr(redis) {
  // 1. Lấy việc từ hàng đợi và ghi nhật ký phòng
  await redis.rpush('pr:queue:lending', 'loan:1', 'loan:2');
  const job = await redis.lpop('pr:queue:lending');
  // (giả sử tiến trình tắt ngang ngay lúc đang xử lý &#96;job&#96;)
  for (let i = 1; i &lt;= 180; i++) {
    await redis.lpush('pr:feed:lab', &#96;ev:&#36;{i}&#96;);
  }

  // 2. Lọc phòng đủ điều kiện rồi đếm thành viên
  await redis.sadd('pr:tag:hdmi', 'room:A101', 'room:B201');
  await redis.sadd('pr:tag:mic', 'room:A101', 'room:C301');
  await redis.sinterstore('pr:tmp:eligible', 'pr:tag:hdmi', 'pr:tag:mic');
  const eligible = await redis.smembers('pr:tmp:eligible');

  // 3. Gợi ý gõ phòng và lưu mã đơn 64-bit làm điểm
  await redis.zadd('pr:ac:rooms', 0, 'phong a101', 1, 'phong a102', 0, 'phong b201');
  const upper = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
  const suggestions = await redis.call('ZRANGE', 'pr:ac:rooms', '[phong a', upper, 'BYLEX');
  await redis.call('ZADD', 'pr:orders', '9007199254740993', 'ord:first');

  // 4. Tìm cơ sở gần Hà Nội trong khoảng 700 km
  await redis.geoadd('pr:sites', 105.8542, 21.0285, 'hanoi', 108.2208, 16.0678, 'danang');
  const nearby = await redis.call('GEOSEARCH', 'pr:sites', 'FROMMEMBER', 'hanoi', 'BYBOX', 900, 900, 'km', 'ASC');

  return { job, eligible, suggestions, nearby };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await dispatchAndSearchPr(redis);
    const feedLen = await redis.llen('pr:feed:lab');
    const tmpTtl = await redis.ttl('pr:tmp:eligible');
    const ordScore = await redis.zscore('pr:orders', 'ord:first');
    console.log(&#96;PR output: &#36;{JSON.stringify(res)}&#96;);
    console.log(&#96;Post-check: feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl} ordScore=&#36;{ordScore} queueLeft=&#36;{await redis.llen('pr:queue:lending')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Hàng đợi &amp; dòng tin</span><span class="lz-d">Tách <code>BLPOP</code>, dựng <code>BLMOVE</code> + sweeper chống mất việc, chốt trần <code>LPUSH</code>+<code>LTRIM</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Set &amp; đại số tập</span><span class="lz-d">Đo 3 mã hoá, thay <code>SMEMBERS</code> bằng <code>SSCAN</code>, dùng <code>SINTERCARD</code>, <code>SPOP</code>, chống trùng có TTL.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Bảng xếp hạng</span><span class="lz-d">Dập đua điểm cao bằng <code>ZADD GT CH</code>, hạng + hàng xóm, phân định công bằng, tránh bẫy <code>2^53</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">4 khuôn ZSet</span><span class="lz-d">Hẹn giờ <code>ZREM</code>, cửa sổ trượt thành viên duy nhất, chỉ mục phụ, gợi ý gõ <code>BYLEX</code> có chốt.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Chọn kiểu &amp; Geo</span><span class="lz-d">Đo RAM <code>1 : 5 : 9</code> và bẫy <code>LPOS</code>, bảng chọn 6 ca, làm chủ <code>GEOSEARCH</code> và dọn thiết bị cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Soát PR bí ẩn</span><span class="lz-d">Đọc PR không chú thích, chứng minh 4 nhóm lỗi âm thầm bằng Redis thật rồi viết bản vá.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Dựng hàng đợi tin cậy <code>BLMOVE</code> và dòng hoạt động có trần <code>LPUSH</code>+<code>LTRIM</code></h4>
<p><strong>Vì sao làm bước này:</strong> List trong Redis là chuỗi liên kết các khối <code>listpack</code> (mã hoá <code>quicklist</code> — danh sách nhanh): đẩy/lấy ở hai đầu luôn là <code>O(1)</code> ở mọi kích thước, còn quét vào khúc giữa (<code>LREM</code>, <code>LRANGE 0 -1</code>) là <code>O(N)</code> và làm đứng cả máy chủ đơn luồng (<a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Bài 4.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>). Lệnh lấy ra kiểu chặn (<code>BLPOP</code>/<code>BLMOVE</code>) chỉ đỗ lại socket của người gọi chứ không chặn máy chủ — đó là lý do mỗi bên tiêu thụ chặn bắt buộc có kết nối riêng (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>01-list-queue-buggy.mjs</code> trước để tận mắt thấy 3 sự cố: <code>LPOP</code> làm mất vĩnh viễn <code>job:pdf-101</code> khi worker sập; dòng hoạt động không trần phình lên 400.000 mục (~8,1 MB) khiến <code>LREM</code> mất ~4,9 ms và <code>LRANGE 0 -1</code> treo tới ~76 ms (trong khi <code>LRANGE 0 19</code> chỉ 0,06 ms); và dùng chung một kết nối cho <code>BLPOP</code> làm lệnh <code>PING</code> phía sau bị bắt cóc chờ tới ~1 giây.</li>
  <li>Lưu khung <code>01-list-queue-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code>: Gọi <code>blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)</code> trên kết nối riêng; trong lúc chờ, dùng <code>producer</code> đọc <code>INFO clients</code> để thấy <code>blocked_clients:1</code> và gọi <code>producer.ping()</code> chứng minh máy chủ vẫn phản hồi tức thì. Đẩy việc vào cả hai hàng để kiểm chứng <code>urgent</code> luôn được vét trước <code>normal</code>.</li>
      <li><code>TODO 2</code>: Cho worker-1 nhận 2 việc nguyên tử bằng <code>blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)</code> và ghi mốc hết hạn thuê (lease) vào <code>labflow:lease:w1</code> (<code>ZADD</code>): đặt <code>job:pdf-101</code> đã quá hạn 5 giây (<code>now - 5000</code>, giả lập kẹt vượt hạn 60 giây) còn <code>job:pdf-102</code> vẫn còn hạn 45 giây (<code>now + 45000</code>, đang chạy). Viết <strong>sweeper có kiểm lease</strong> chỉ cứu việc quá hạn qua <code>ZRANGE labflow:lease:w1 -inf now BYSCORE</code>, gỡ khỏi <code>processing:w1</code> bằng <code>LREM … 1</code>, đẩy trả đầu <code>labflow:q:jobs</code> bằng <code>LPUSH</code> và xoá hạn bằng <code>ZREM</code> — chứng minh <code>job:pdf-102</code> đang chạy không bị cướp. (Lưu ý: vòng lặp <code>LMOVE</code> vét sạch <code>processing:w1</code> mà không kiểm dấu thời gian chỉ an toàn khi bạn đã chắc chắn tắt hẳn worker-1 trước lúc quét.) Sau đó cho worker-2 nhận lại <code>job:pdf-101</code> và gỡ bằng <code>lrem</code> khi chạy xong. <em>Ghi chú thực tế:</em> khi đã cần nhịp tim, đếm số lần thử lại và hàng đợi thư chết, hãy chuyển sang Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chương 8</a>) hoặc BullMQ (<a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2</a>).</li>
      <li><code>TODO 3</code>: Đẩy 250 sự kiện vào <code>labflow:feed:A101</code>, mỗi lượt gửi cặp <code>lpush</code> + <code>ltrim(key, 0, 99)</code> trong cùng một pipeline (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Bài 1.4</a>); xác nhận <code>LLEN=100</code> và mã hoá gọn <code>listpack</code> (100 mục ngắn vẫn nằm dưới giới hạn 8 KB mặc định mỗi nút của list — <code>list-max-listpack-size = -2</code>).</li>
      <li><code>TODO 4</code>: Lấy lô 2 thông báo nhỏ một lượt bằng <code>lpop(key, 2)</code> (Redis 6.2+).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 1: 01-list-queue-buggy.mjs
// Tái hiện 3 lỗi dùng List ở LabFlow:
//   (1) LPOP làm mất việc khi worker sập giữa chừng
//   (2) Dòng hoạt động quên LTRIM → list phình + phân trang sâu LRANGE / LINDEX chậm O(N)
//   (3) Dùng chung một kết nối cho BLPOP và lệnh thường (kết nối bị bắt cóc)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: LPOP loses job when worker crashes ===');
    await redis.rpush('labflow:queue:reports', 'job:pdf-101', 'job:pdf-102', 'job:pdf-103');
    const taken = await redis.lpop('labflow:queue:reports');
    console.log(&#96;Worker took via LPOP: &#36;{taken}&#96;);
    // Mô phỏng worker sập ngay trước khi xử lý xong
    console.log('Worker crashed before finishing job:pdf-101!');
    const remaining = await redis.lrange('labflow:queue:reports', 0, -1);
    console.log(&#96;Remaining in queue: &#36;{JSON.stringify(remaining)} (job:pdf-101 is GONE forever)&#96;);

    console.log('&#92;n=== Bug 2: Uncapped activity feed &amp; O(N) deep offset ===');
    const pipe = redis.pipeline();
    for (let base = 0; base &lt; 400000; base += 1000) {
      const batch = [];
      for (let j = 1; j &lt;= 1000; j++) batch.push(&#96;evt:&#36;{base + j}:checkin&#96;);
      pipe.lpush('labflow:feed:A101', ...batch);
    }
    await pipe.exec();
    const len = await redis.llen('labflow:feed:A101');
    const enc = await redis.call('OBJECT', 'ENCODING', 'labflow:feed:A101');
    const mem = await redis.call('MEMORY', 'USAGE', 'labflow:feed:A101');
    console.log(&#96;Feed LLEN=&#36;{len} ENCODING=&#36;{enc} MEMORY_USAGE=&#36;{mem} bytes&#96;);

    // Làm nóng 1 lần trước khi đo
    await redis.lrange('labflow:feed:A101', 0, 19);
    const tHead0 = performance.now();
    for (let i = 0; i &lt; 30; i++) await redis.lrange('labflow:feed:A101', 0, 19);
    const tHeadMs = (performance.now() - tHead0) / 30;

    const tLrem0 = performance.now();
    const removedMid = await redis.lrem('labflow:feed:A101', 1, 'evt:1:checkin');
    const tLremMs = performance.now() - tLrem0;

    const tAll0 = performance.now();
    const allItems = await redis.lrange('labflow:feed:A101', 0, -1);
    const tAllMs = performance.now() - tAll0;

    console.log(&#96;Avg LRANGE 0..19 (head): &#36;{tHeadMs.toFixed(3)} ms | LREM tail (O(N), rm=&#36;{removedMid}): &#36;{tLremMs.toFixed(2)} ms | LRANGE 0 -1 (&#36;{allItems.length} items): &#36;{tAllMs.toFixed(2)} ms&#96;);

    console.log('&#92;n=== Bug 3: Sharing one connection for BLPOP stalls ordinary commands ===');
    const shared = new Redis({ host: '127.0.0.1', port: PORT });
    try {
      const t0 = performance.now();
      // BLPOP đợi 1 giây trên khoá rỗng; lệnh PING trên CÙNG kết nối phải xếp hàng phía sau
      const blpopPromise = shared.blpop('labflow:queue:empty', 1);
      const pingPromise = shared.ping();
      const [blpopRes, pingRes] = await Promise.all([blpopPromise, pingPromise]);
      const elapsed = Math.round(performance.now() - t0);
      console.log(&#96;Shared connection: BLPOP=&#36;{blpopRes} PING=&#36;{pingRes} waited ~&#36;{elapsed} ms (hijacked!)&#96;);
    } finally {
      await shared.quit();
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi khi chạy mã sự cố</strong> (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — con số mili giây và <code>MEMORY_USAGE</code> trên máy bạn sẽ khác):</p>
<div class="out">=== Bug 1: LPOP loses job when worker crashes ===
Worker took via LPOP: job:pdf-101
Worker crashed before finishing job:pdf-101!
Remaining in queue: ["job:pdf-102","job:pdf-103"] (job:pdf-101 is GONE forever)

=== Bug 2: Uncapped activity feed &amp; O(N) deep offset ===
Feed LLEN=400000 ENCODING=quicklist MEMORY_USAGE=8101508 bytes
Avg LRANGE 0..19 (head): 0.061 ms | LREM tail (O(N), rm=1): 4.85 ms | LRANGE 0 -1 (399999 items): 76.31 ms

=== Bug 3: Sharing one connection for BLPOP stalls ordinary commands ===
Shared connection: BLPOP=null PING=PONG waited ~1049 ms (hijacked!)</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 1: 01-list-queue-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 01-list-queue-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const producer = new Redis({ host: '127.0.0.1', port: PORT });
  const blocker = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await producer.flushdb();

    console.log('=== Step 1: Dedicated blocking connection + priority queues ===');
    // TODO 1:
    // - Dùng kết nối &#96;blocker&#96; riêng gọi &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96;
    // - Trong khi &#96;blocker&#96; đang chờ (~100 ms sau), dùng &#96;producer&#96; kiểm &#96;INFO clients&#96; xem &#96;blocked_clients&#96;
    //   và gọi &#96;producer.ping()&#96; để chứng minh máy chủ không bị chặn.
    // - Đẩy 1 việc vào &#96;labflow:q:normal&#96;, rồi tiếp tục đẩy 1 việc vào &#96;labflow:q:urgent&#96; và 1 việc vào &#96;labflow:q:normal&#96;,
    //   dùng &#96;blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2)&#96; để chứng minh &#96;urgent&#96; luôn thắng &#96;normal&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===');
    // TODO 2:
    // - Dùng mốc &#96;now = 1765000000000&#96;.
    // - Đẩy 3 việc ('job:pdf-101', 'job:pdf-102', 'job:pdf-103') vào &#96;labflow:q:jobs&#96; bằng RPUSH.
    // - Worker 1 lấy 2 việc nguyên tử bằng &#96;blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)&#96;
    //   và ghi hạn thuê (lease) vào sorted set &#96;labflow:lease:w1&#96;:
    //     * 'job:pdf-101' hết hạn 5 giây trước (&#96;now - 5000&#96;, giả lập kẹt quá hạn 60 giây)
    //     * 'job:pdf-102' vẫn còn hạn 45 giây nữa (&#96;now + 45000&#96;, đang chạy bình thường)
    // - Viết sweeper chỉ cứu việc đã quá hạn: quét &#96;ZRANGE labflow:lease:w1 -inf now BYSCORE&#96;,
    //   với mỗi việc quá hạn thì &#96;LREM labflow:processing:w1 1 jobId&#96; (chỉ đẩy trả nếu gỡ được === 1),
    //   đẩy về đầu &#96;labflow:q:jobs&#96; bằng &#96;LPUSH&#96;, và xoá khỏi &#96;labflow:lease:w1&#96; bằng &#96;ZREM&#96;.
    //   (Chứng minh 'job:pdf-101' được cứu còn 'job:pdf-102' đang chạy không bị cướp!)
    // - Worker 2 lấy lại 'job:pdf-101' bằng &#96;blmove&#96; vào &#96;labflow:processing:w2&#96;, xử lý xong thì gỡ bằng &#96;lrem&#96;.

    console.log('&#92;n=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===');
    // TODO 3:
    // - Đẩy 250 sự kiện vào &#96;labflow:feed:A101&#96;, mỗi lượt gửi &#96;lpush&#96; + &#96;ltrim(key, 0, 99)&#96; trong một pipeline.
    // - In LLEN (phải đúng 100), OBJECT ENCODING (100 mục ngắn vẫn dưới giới hạn 8 KB mặc định —
    //   &#96;list-max-listpack-size = -2&#96; — của list nên còn là listpack), và 3 mục đầu của LRANGE 0 19.

    console.log('&#92;n=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===');
    // TODO 4:
    // - Đẩy 4 thông báo nhỏ không quan trọng vào &#96;labflow:q:batch&#96; và lấy ra 2 phần tử một lượt bằng &#96;lpop(key, 2)&#96;.
  } finally {
    await Promise.allSettled([blocker.quit(), producer.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành <code>01-list-queue-fixed.mjs</code></strong> (thời gian <code>PING</code> trên máy bạn sẽ xê dịch nhẹ):</p>
<div class="out">=== Step 1: Dedicated blocking connection + priority queues ===
While worker waits: blocked_clients:1 | producer PING=PONG (0.222 ms)
Woken up immediately with: ["labflow:q:normal","mail:welcome-1"]
Priority order: 1st=["labflow:q:urgent","alert:sensor-overheat"] 2nd=["labflow:q:normal","mail:digest-2"]

=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===
Worker-1 claimed atomically: job:pdf-101 (expired lease), job:pdf-102 (active lease)
Queue now: ["job:pdf-103"]
Processing w1 before sweep: ["job:pdf-101","job:pdf-102"]
Sweeper requeued=1 (expired=["job:pdf-101"]) | Queue restored: ["job:pdf-101","job:pdf-103"]
Processing w1 untouched active jobs: ["job:pdf-102"]
Worker-2 finished=job:pdf-101 LREM=1 | processing:w2 LLEN=0

=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===
Capped feed: LLEN=100 ENCODING=listpack page1.length=20 top3=["evt:250:checkin","evt:249:checkin","evt:248:checkin"]

=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===
Batch LPOP 2: ["n1","n2"] | remaining LLEN=2</div>
<p><strong>Đạt khi:</strong> <code>01-list-queue-buggy.mjs</code> cho thấy <code>job:pdf-101</code> biến mất, <code>LLEN=400000</code>, <code>LRANGE 0 -1</code> chậm hơn hàng trăm lần so với <code>LRANGE 0..19</code>, và <code>PING</code> trên kết nối chung bị kéo chậm &gt;950 ms; <code>01-list-queue-fixed.mjs</code> thoát mã 0 với <code>blocked_clients:1</code>, <code>urgent</code> ra trước <code>normal</code>, <code>Sweeper requeued=1</code> chỉ cứu đúng <code>job:pdf-101</code> quá hạn và giữ nguyên <code>job:pdf-102</code> đang chạy trong <code>processing:w1</code>, <code>processing:w2 LLEN=0</code>, dòng hoạt động giữ đúng <code>LLEN=100</code> ở mã hoá <code>listpack</code>, và <code>Batch LPOP 2</code> để lại <code>LLEN=2</code>.</p>

<h4>Nhiệm vụ 2 — Làm chủ 3 kiểu mã hoá Set, <code>SSCAN</code>, đại số tập hợp, <code>SPOP</code> và chống trùng có trần</h4>
<p><strong>Vì sao làm bước này:</strong> Set mang lại kiểm tra thành viên <code>O(1)</code> (<code>SISMEMBER</code>) và đại số tập hợp ngay trên máy chủ (<code>SINTER</code>, <code>SDIFF</code>, <code>SUNION</code>, <code>SINTERCARD … LIMIT</code>), nhưng giấu ba cạnh sắc hay làm sập production (<a href="/courses/redis/learn?lessonSlug=rd-4-2-set">Bài 4.2</a>): <code>SMEMBERS</code> là <code>O(N)</code> chặn mọi khách khác; nâng cấp mã hoá (<code>intset</code> &rarr; <code>listpack</code> &rarr; <code>hashtable</code>) là đường một chiều tốn gấp ~10–23 lần RAM mỗi phần tử; và set chỉ bị chặn bởi thời gian (<code>seen:webhooks</code>) hoặc khoá đích <code>*STORE</code> quên <code>EXPIRE</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>) sẽ rò RAM vô hạn.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>02-set-algebra-buggy.mjs</code> để tận mắt thấy <code>SMEMBERS</code> kéo cả 80.000 mục chỉ để hỏi 1 thiết bị, cả <code>seen:webhooks</code> lẫn khoá <code>SINTERSTORE</code> đều mang <code>TTL=-1</code>, và một set đã xoá bớt về còn 3 số nguyên vẫn kẹt vĩnh viễn ở <code>hashtable</code>.</li>
  <li>Lưu khung <code>02-set-algebra-fixed.mjs</code> và hoàn thành <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Tạo <code>s:intset</code> (500 số nguyên), <code>s:listpack</code> (50 chuỗi ngắn) và <code>s:hashtable</code> (500 chuỗi); in <code>OBJECT ENCODING</code> cùng <code>MEMORY USAGE</code>, rồi chứng minh <code>DEL</code> + dựng lại mới đưa được khoá về lại <code>intset</code>.</li>
      <li><code>TODO 2</code>: Kiểm tra 1 thiết bị bằng <code>SISMEMBER</code> và 4 thiết bị trong một vòng mạng bằng <code>SMISMEMBER</code> (6.2+); viết hàm <code>scanSetAll</code> duyệt không chặn bằng vòng lặp con trỏ <code>SSCAN</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Bài 2.3</a>).</li>
      <li><code>TODO 3</code>: Chạy <code>SINTER</code>, <code>SDIFF</code>, <code>SUNION</code>, lệnh dừng sớm <code>SINTERCARD 2 … LIMIT 1</code> (7.0+), và cặp <code>SINTERSTORE</code> + <code>EXPIRE 60</code> trong cùng một pipeline.</li>
      <li><code>TODO 4</code>: Phân biệt rõ <code>SRANDMEMBER key 3</code> (3 mục khác nhau, không đổi set), <code>SRANDMEMBER key -6</code> (có hoàn lại, độ dài có thể lớn hơn <code>SCARD</code>), và <code>SPOP key 1</code> (phát nguyên tử phiếu ưu tiên dùng đúng 1 lần).</li>
      <li><code>TODO 5</code>: Cài <code>claimWebhookOnce</code> dùng mỗi sự kiện một khoá có TTL (<code>SET labflow:seen:evt:&lt;id&gt; 1 EX 604800 NX</code>) thay cho set không trần.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 2: 02-set-algebra-buggy.mjs
// Tái hiện 3 lỗi Set kinh điển ở LabFlow:
//   (1) SMEMBERS kéo cả 80.000 phần tử về Node chỉ để kiểm 1 phần tử có tồn tại không (chặn server!)
//   (2) Set chống trùng webhook vô hạn (không TTL từng mục) + SINTERSTORE tạo khoá tạm không có TTL
//   (3) Nâng cấp mã hoá một chiều: intset -&gt; listpack -&gt; hashtable, xoá còn 3 mục vẫn mãi là hashtable
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: SMEMBERS on an 80k-member set blocks the server ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 80000; i++) pipe.sadd('labflow:devices:active', &#96;dev:&#36;{i}&#96;);
    await pipe.exec();

    const t0 = performance.now();
    const all = await redis.smembers('labflow:devices:active');
    const found = all.includes('dev:79999');
    const smembersMs = (performance.now() - t0).toFixed(2);
    console.log(&#96;SMEMBERS fetched &#36;{all.length} items to check 1 device: found=&#36;{found} in &#36;{smembersMs} ms&#96;);

    console.log('&#92;n=== Bug 2: Unbounded seen:webhooks set &amp; immortal SINTERSTORE key ===');
    const first = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const dup = await redis.sadd('labflow:seen:webhooks', 'evt_9001');
    const seenTtl = await redis.ttl('labflow:seen:webhooks');
    console.log(&#96;seen:webhooks SADD first=&#36;{first} dup=&#36;{dup} TTL=&#36;{seenTtl} (grows forever!)&#96;);

    await redis.sadd('labflow:tag:oscilloscope', 'room:A101', 'room:A102', 'room:B201');
    await redis.sadd('labflow:tag:ac-power', 'room:A101', 'room:B201', 'room:C301');
    await redis.sinterstore('labflow:tmp:search:1', 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');
    const tmpTtl = await redis.ttl('labflow:tmp:search:1');
    console.log(&#96;SINTERSTORE dest key TTL=&#36;{tmpTtl} (-1 = leaked forever unless EXPIRE is called!)&#96;);

    console.log('&#92;n=== Bug 3: One-way encoding upgrade (hashtable never shrinks back) ===');
    await redis.sadd('labflow:perm:tmp', '1', '2', '3');
    const enc1 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.sadd('labflow:perm:tmp', 'admin');
    const enc2 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    const bulk = [];
    for (let i = 1; i &lt;= 200; i++) bulk.push(&#96;u:&#36;{i}&#96;);
    await redis.sadd('labflow:perm:tmp', ...bulk);
    const enc3 = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    await redis.srem('labflow:perm:tmp', ...bulk, 'admin');
    const cardAfter = await redis.scard('labflow:perm:tmp');
    const encAfter = await redis.call('OBJECT', 'ENCODING', 'labflow:perm:tmp');
    console.log(&#96;Encodings: int=&#36;{enc1} -&gt; +string=&#36;{enc2} -&gt; +200=&#36;{enc3} -&gt; after SREM to &#36;{cardAfter} ints: STILL &#36;{encAfter}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi khi chạy mã sự cố</strong> (thời gian <code>SMEMBERS</code> phụ thuộc CPU máy bạn):</p>
<div class="out">=== Bug 1: SMEMBERS on an 80k-member set blocks the server ===
SMEMBERS fetched 80000 items to check 1 device: found=true in 15.62 ms

=== Bug 2: Unbounded seen:webhooks set &amp; immortal SINTERSTORE key ===
seen:webhooks SADD first=1 dup=0 TTL=-1 (grows forever!)
SINTERSTORE dest key TTL=-1 (-1 = leaked forever unless EXPIRE is called!)

=== Bug 3: One-way encoding upgrade (hashtable never shrinks back) ===
Encodings: int=intset -&gt; +string=listpack -&gt; +200=hashtable -&gt; after SREM to 3 ints: STILL hashtable</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 2: 02-set-algebra-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 02-set-algebra-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function scanSetAll(redis, key, count = 500) {
  // TODO 2b: Dùng vòng lặp SSCAN với con trỏ bắt đầu từ '0' tới khi về '0',
  // gom phần tử vào một Set JS để loại trùng lặp có thể phát sinh khi duyệt.
  throw new Error('TODO 2b not implemented');
}

async function claimWebhookOnce(redis, eventId, ttlSeconds = 604800) {
  // TODO 5: Thay set vô hạn &#96;seen:webhooks&#96; bằng khoá từng sự kiện có TTL:
  // &#96;SET labflow:seen:evt:&lt;eventId&gt; 1 EX &lt;ttlSeconds&gt; NX&#96;
  // Trả về true nếu lần đầu (OK), false nếu trùng (null).
  throw new Error('TODO 5 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===');
    // TODO 1:
    // - Tạo 3 set:
    //   &#96;s:intset&#96; gồm 500 số nguyên (1..500)
    //   &#96;s:listpack&#96; gồm 50 chuỗi ngắn (&#96;role:1&#96;..&#96;role:50&#96;)
    //   &#96;s:hashtable&#96; gồm 500 chuỗi (&#96;user:1&#96;..&#96;user:500&#96;)
    // - In OBJECT ENCODING và MEMORY USAGE của cả 3, tính byte/phần tử giữa intset và hashtable.
    // - Chứng minh tái tạo (DEL + SADD lại 3 số nguyên) đưa &#96;s:hashtable&#96; về lại &#96;intset&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===');
    // TODO 2a:
    // - Nạp 2.000 thiết bị vào &#96;labflow:devices:active&#96;.
    // - Kiểm 1 thiết bị bằng SISMEMBER và kiểm 4 thiết bị cùng lúc bằng SMISMEMBER.
    // - Gọi &#96;scanSetAll(redis, 'labflow:devices:active', 500)&#96; để đếm mà không dùng SMEMBERS.

    console.log('&#92;n=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===');
    // TODO 3:
    // - Nạp 3 tập thẻ phòng: &#96;tag:oscilloscope&#96;, &#96;tag:ac-power&#96;, &#96;tag:maintenance&#96; và 2 tập toà &#96;bldg:alpha&#96;, &#96;bldg:beta&#96;.
    // - Chạy SINTER, SDIFF, SUNION, &#96;SINTERCARD 2 tag:oscilloscope tag:ac-power LIMIT 1&#96;.
    // - Chạy SINTERSTORE kèm EXPIRE 60 trong cùng một pipeline và kiểm TTL &gt; 0.

    console.log('&#92;n=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===');
    // TODO 4:
    // - Nạp 4 mã ưu tiên vào &#96;labflow:vouchers:vip&#96;.
    // - Gọi SRANDMEMBER với count = 3 (khác nhau, SCARD giữ nguyên 4),
    //   SRANDMEMBER với count = -6 (có hoàn lại, cho phép lặp, dài đúng 6),
    //   và SPOP với count = 1 (phát 1 lần duy nhất, SCARD còn 3).

    console.log('&#92;n=== Step 5: Bounded webhook dedup via per-event TTL keys ===');
    // TODO 5: Gọi &#96;claimWebhookOnce&#96; 2 lần cho 'evt_9001' và kiểm TTL của khoá &#96;labflow:seen:evt:evt_9001&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành <code>02-set-algebra-fixed.mjs</code></strong> (số byte <code>MEMORY USAGE</code>, số lô <code>SSCAN</code> và mã phiếu ngẫu nhiên từ <code>SPOP</code> trên máy bạn sẽ khác):</p>
<div class="out">=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===
s:intset    (500 ints) : encoding=intset mem=1056 B (2.1 B/item)
s:listpack  ( 50 strs) : encoding=listpack mem=480 B (9.6 B/item)
s:hashtable (500 strs) : encoding=hashtable mem=24184 B (48.4 B/item) | ratio=22.9x
After DEL + rebuild with 3 ints: encoding=intset

=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===
SISMEMBER dev:1999=1 | SMISMEMBER=[1,0,1,0]
SSCAN non-blocking total=2000 across 5 cursor batches

=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===
SINTER=["room:A101","room:B201"] | SDIFF=["room:A101","room:A102"] | SUNION=["room:A101","room:A102","room:B201","room:C301"]
SINTERCARD LIMIT 1=1 (early-exit) | full=2 | SINTERSTORE count=2 TTL=60s

=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===
SRANDMEMBER +3: len=3 unique=3 SCARD_still=4
SRANDMEMBER -6: len=6 (with replacement, &gt; SCARD allowed)
SPOP 1 issued=["VIP-02"] SCARD_now=3

=== Step 5: Bounded webhook dedup via per-event TTL keys ===
claimWebhookOnce first=true duplicate=false TTL=604800s (auto-expires)</div>
<p><strong>Đạt khi:</strong> <code>s:intset</code>/<code>s:listpack</code>/<code>s:hashtable</code> hiện đúng 3 kiểu mã hoá với <code>hashtable</code> tốn &gt;10&times; RAM so với <code>intset</code> và về lại <code>intset</code> sau <code>DEL</code> + dựng lại; <code>SMISMEMBER</code> trả <code>[1,0,1,0]</code>; <code>SSCAN</code> duyệt đủ <code>2000</code> thiết bị; <code>SINTERCARD LIMIT 1</code> trả <code>1</code> và khoá <code>SINTERSTORE</code> có <code>TTL &gt; 0</code>; <code>SRANDMEMBER +3</code> giữ nguyên <code>SCARD=4</code> còn <code>SPOP 1</code> hạ xuống <code>3</code>; và <code>claimWebhookOnce</code> trả <code>first=true</code>, <code>duplicate=false</code>, <code>TTL &gt; 0</code>.</p>

<h4>Nhiệm vụ 3 — Bảng xếp hạng chống đua <code>ZADD GT CH</code>, <code>ZRANGE</code> hợp nhất, phân định bằng điểm &amp; vách <code>2^53</code></h4>
<p><strong>Vì sao làm bước này:</strong> Sorted set ghép hai cấu trúc làm một — bảng băm (<code>ZSCORE</code> trong <code>O(1)</code>) và skip list (<code>ZRANGE</code>/<code>ZREVRANK</code>/<code>ZCOUNT</code> trong <code>O(log N)</code>) (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Bài 4.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Bài 4.4 Khuôn 1</a>). Sáu cờ của <code>ZADD</code> giúp bạn xoá sổ cuộc đua đọc-so-ghi mà không cần Lua, trong khi hiểu giới hạn <code>double</code> IEEE-754 giúp bạn tránh làm tròn âm thầm ID 64-bit và trôi dạt tiền tệ.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>03-zset-leaderboard-buggy.mjs</code> để thấy điểm thấp <code>1800</code> ghi sau đè mất <code>2400</code>, mã snowflake <code>9007199254740993</code> tự biến thành <code>9007199254740992</code> không báo lỗi, và <code>10 &times; ZINCRBY 0.1</code> trôi thành <code>0.9999999999999999</code>.</li>
  <li>Lưu khung <code>03-zset-leaderboard-fixed.mjs</code> và hoàn thành <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Khởi tạo bằng <code>ZADD NX</code>, bắn 20 lệnh <code>ZADD GT CH</code> đồng thời (6.2+) để chứng minh điểm cao nhất (<code>3500</code>) luôn thắng, thử hạ điểm bằng <code>GT CH</code> trả về <code>0</code>, rồi cộng thưởng bằng <code>ZADD XX INCR</code>.</li>
      <li><code>TODO 2</code>: Nạp mảng 12 sinh viên <code>players</code> (<code>1100..2750</code>) có sẵn trong khung vào <code>labflow:lb:top</code>, cắt trần top 10 ngay lúc ghi bằng pipeline <code>ZREMRANGEBYRANK key 0 -11</code>; lấy Top 5 bằng <code>ZRANGE 0 4 REV WITHSCORES</code>, lấy cả hạng lẫn điểm của <code>st:06</code> trong 1 lệnh bằng <code>ZREVRANK … WITHSCORE</code> (7.2+, cộng 1 khi hiển thị), kiểm <code>null</code> cho <code>st:ghost</code>, và cắt lát 5 người quanh <code>st:06</code>.</li>
      <li><code>TODO 3</code>: Chứng minh khi bằng điểm mặc định <code>REV</code> xếp <code>"student:binh"</code> trước <code>"student:an"</code> (đảo thứ tự chuỗi byte), rồi viết <code>encodeTieBreakScore(points, reachedUnixSec)</code> nằm gọn trong <code>Number.isSafeInteger</code> để ai đạt điểm trước đứng trên.</li>
      <li><code>TODO 4</code>: Chạy đủ hai lệnh <code>ZRANGE</code> hợp nhất trên <code>labflow:lb:top</code> — khoảng có đầu mút mở dưới <code>ZRANGE labflow:lb:top (1850 +inf BYSCORE</code> và khoảng ngược <code>ZRANGE labflow:lb:top 2500 -inf BYSCORE REV LIMIT 0 2</code> (nhớ: có <code>REV</code> phải ghi đầu mút CAO trước!) — kèm <code>ZCOUNT labflow:lb:top 1500 2300</code>; rồi nạp hai bộ dữ liệu <code>week1</code>/<code>week2</code> có sẵn trong khung vào <code>labflow:lb:w1</code>/<code>labflow:lb:w2</code> để gộp bằng <code>ZUNIONSTORE labflow:lb:combined 2 labflow:lb:w1 labflow:lb:w2 WEIGHTS 0.5 1 AGGREGATE SUM</code> kèm <code>EXPIRE 3600</code>.</li>
      <li><code>TODO 5</code>: Đưa ID đơn 64-bit vào <code>member</code> (mốc thời gian mili giây vào <code>score</code>) và tích luỹ tiền thưởng bằng số nguyên xu qua <code>ZINCRBY 10</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 3: 03-zset-leaderboard-buggy.mjs
// Tái hiện 3 lỗi Sorted Set kinh điển ở LabFlow:
//   (1) Cuộc đua đọc-so-ghi (ZSCORE -&gt; so trong Node -&gt; ZADD) làm điểm thấp đè điểm cao
//   (2) Lưu ID snowflake 64-bit làm score bị làm tròn âm thầm vì double IEEE-754 chỉ chính xác tới 2^53
//   (3) Cộng tiền thưởng bằng ZINCRBY trên số thập phân 0.1 gây trôi dạt số thực
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-compare-write race overwrites high score with lower score ===');
    await redis.zadd('labflow:lb:bug', 1500, 'student:an');

    async function naiveUpdateHighScore(newScore, delayMs) {
      const cur = Number((await redis.zscore('labflow:lb:bug', 'student:an')) ?? -Infinity);
      if (newScore &gt; cur) {
        await sleep(delayMs); // mô phỏng độ trễ mạng / xử lý giữa hai máy chủ Node
        await redis.zadd('labflow:lb:bug', newScore, 'student:an');
      }
    }
    // Hai server cùng đọc được 1500; server A có 2400 ghi trước, server B có 1800 ghi sau -&gt; 1800 thắng!
    await Promise.all([
      naiveUpdateHighScore(2400, 10),
      naiveUpdateHighScore(1800, 60),
    ]);
    const finalBugScore = await redis.zscore('labflow:lb:bug', 'student:an');
    console.log(&#96;Submitted 2400 and 1800 concurrently -&gt; stored=&#36;{finalBugScore} (expected 2400, lost high score!)&#96;);

    console.log('&#92;n=== Bug 2: 64-bit snowflake ID silently rounded in IEEE-754 double ===');
    await redis.call('ZADD', 'labflow:snowflakes', '9007199254740993', 'req:A', '9007199254740994', 'req:B');
    const scoreA = await redis.zscore('labflow:snowflakes', 'req:A');
    const scoreB = await redis.zscore('labflow:snowflakes', 'req:B');
    console.log(&#96;Input 9007199254740993 -&gt; stored=&#36;{scoreA} (silently rounded to 2^53!)&#96;);
    console.log(&#96;Input 9007199254740994 -&gt; stored=&#36;{scoreB}&#96;);

    console.log('&#92;n=== Bug 3: Floating-point drift when accumulating money with ZINCRBY ===');
    for (let i = 0; i &lt; 10; i++) {
      await redis.zincrby('labflow:reward:usd', 0.1, 'student:an');
    }
    const drifted = await redis.zscore('labflow:reward:usd', 'student:an');
    console.log(&#96;10 x ZINCRBY 0.1 -&gt; stored=&#36;{drifted} (exact 1.0 expected, binary float drifted!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi khi chạy mã sự cố:</strong></p>
<div class="out">=== Bug 1: Read-compare-write race overwrites high score with lower score ===
Submitted 2400 and 1800 concurrently -&gt; stored=1800 (expected 2400, lost high score!)

=== Bug 2: 64-bit snowflake ID silently rounded in IEEE-754 double ===
Input 9007199254740993 -&gt; stored=9007199254740992 (silently rounded to 2^53!)
Input 9007199254740994 -&gt; stored=9007199254740994

=== Bug 3: Floating-point drift when accumulating money with ZINCRBY ===
10 x ZINCRBY 0.1 -&gt; stored=0.9999999999999999 (exact 1.0 expected, binary float drifted!)</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 3: 03-zset-leaderboard-fixed.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 03-zset-leaderboard-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function encodeTieBreakScore(points, reachedUnixSec) {
  // TODO 3: Ghép điểm (&#96;points&#96;) và thời điểm đảo ngược (reachedUnixSec nhỏ hơn -&gt; phần phụ lớn hơn)
  // vào một số nguyên an toàn &lt;= 2^53 (9_007_199_254_740_991), sao cho điểm cao hơn luôn đứng trên
  // và bằng điểm thì ai đạt TRƯỚC đứng trên. Kiểm tra an toàn bằng &#96;Number.isSafeInteger(score)&#96;.
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===');
    // TODO 1:
    // - Đặt điểm khởi đầu bằng &#96;ZADD labflow:lb:s1 NX 1500 student:an&#96;.
    // - Thử ghi đè bằng &#96;ZADD ... NX 9999 student:an&#96; (phải trả 0, điểm vẫn 1500).
    // - Chạy 20 cập nhật đồng thời (từ 1600 tới 3500 theo thứ tự xáo trộn) bằng &#96;ZADD key GT CH &lt;score&gt; student:an&#96;.
    // - Chứng minh điểm cuối cùng LUÔN là 3500, thử hạ xuống 2000 bằng &#96;XX GT CH&#96; trả về 0, rồi cộng 50 bằng &#96;XX INCR&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===');
    const players = [
      [1100, 'st:01'], [1250, 'st:02'], [1400, 'st:03'], [1550, 'st:04'],
      [1700, 'st:05'], [1850, 'st:06'], [2000, 'st:07'], [2150, 'st:08'],
      [2300, 'st:09'], [2450, 'st:10'], [2600, 'st:11'], [2750, 'st:12'],
    ];
    // TODO 2:
    // - Nạp lần lượt 12 sinh viên trong &#96;players&#96; vào &#96;labflow:lb:top&#96;, mỗi lượt cắt trần giữ top 10 bằng &#96;ZREMRANGEBYRANK key 0 -11&#96;.
    // - Lấy top 5 bằng &#96;ZRANGE labflow:lb:top 0 4 REV WITHSCORES&#96;.
    // - Lấy hạng + điểm của &#96;st:06&#96; bằng &#96;ZREVRANK labflow:lb:top st:06 WITHSCORE&#96; (7.2+), cộng 1 thành hạng 1-based.
    // - Lấy lát cắt "những người quanh tôi" (2 trên + mình + 2 dưới) và kiểm chứng &#96;st:ghost&#96; trả null.

    console.log('&#92;n=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===');
    // TODO 3:
    // - Chứng minh bằng điểm mặc định: &#96;student:an&#96; và &#96;student:binh&#96; cùng 2000 điểm -&gt; &#96;ZRANGE ... REV&#96; xếp &#96;binh&#96; trước &#96;an&#96;
    //   (vì REV đảo ngược thứ tự byte: "binh" &gt; "an"!).
    // - Dùng &#96;encodeTieBreakScore&#96; sao cho &#96;student:an&#96; đạt 2000 lúc t=1760001000 đứng TRƯỚC &#96;student:binh&#96; đạt 2000 lúc t=1760001050.

    console.log('&#92;n=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===');
    const week1 = [[100, 'st:06'], [200, 'st:09']];
    const week2 = [[150, 'st:06'], [80, 'st:12']];
    // TODO 4:
    // - Trên &#96;labflow:lb:top&#96;, chạy hai lệnh ZRANGE hợp nhất:
    //     1) &#96;ZRANGE labflow:lb:top (1850 +inf BYSCORE&#96; (đầu mút mở dưới)
    //     2) &#96;ZRANGE labflow:lb:top 2500 -inf BYSCORE REV LIMIT 0 2&#96; (nhớ đầu mút cao trước khi có REV!)
    //   và đếm &#96;ZCOUNT labflow:lb:top 1500 2300&#96;.
    // - Nạp &#96;week1&#96; vào &#96;labflow:lb:w1&#96; và &#96;week2&#96; vào &#96;labflow:lb:w2&#96;, rồi gộp vào &#96;labflow:lb:combined&#96; bằng
    //   &#96;ZUNIONSTORE labflow:lb:combined 2 labflow:lb:w1 labflow:lb:w2 WEIGHTS 0.5 1 AGGREGATE SUM&#96;
    //   kèm &#96;EXPIRE labflow:lb:combined 3600&#96; trong pipeline.

    console.log('&#92;n=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===');
    // TODO 5:
    // - Lưu ID 64-bit &#96;'9007199254740993'&#96; và &#96;'9007199254740994'&#96; vào &#96;member&#96;, mốc &#96;tsMs = 1765000000123&#96; (và &#96;tsMs + 1&#96;) vào &#96;score&#96;.
    // - Cộng 10 lần 10 cents (số nguyên) bằng &#96;ZINCRBY&#96; -&gt; chính xác 100 cents (= $1.00, không trôi dạt).
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành <code>03-zset-leaderboard-fixed.mjs</code>:</strong></p>
<div class="out">=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===
NX init=1 NX overwrite=0 | after 20 concurrent GT=3500 | GT downgrade=0 | XX INCR +50=3550

=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===
Capped ZCARD=10 (st:01 &amp; st:02 trimmed)
Top 5: ["st:12","2750","st:11","2600","st:10","2450","st:09","2300","st:08","2150"]
st:06 displayRank=#7 score=1850 | ghost=null
Around st:06: ["st:08","2150","st:07","2000","st:06","1850","st:05","1700","st:04","1550"]

=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===
Default REV tie (lexicographical): ["student:binh","student:an"]
Composite REV tie (first-to-reach wins): ["student:an","student:binh"]

=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===
BYSCORE (1850..+inf=["st:07","st:08","st:09","st:10","st:11","st:12"] | REV LIMIT 0 2 &lt;=2500=["st:10","st:09"] | ZCOUNT 1500..2300=6
ZUNIONSTORE (0.5*w1 + 1*w2): ["st:06","200","st:09","100","st:12","80"] | TTL=3600s

=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===
64-bit IDs preserved in member: ["9007199254740993","9007199254740994"] | 10 x 10 cents=100 cents ($1.00)</div>
<p><strong>Đạt khi:</strong> <code>after 20 concurrent GT=3500</code> và <code>GT downgrade=0</code>; <code>Capped ZCARD=10</code>, <code>st:06 displayRank=#7 score=1850 | ghost=null</code>; điểm ghép xếp <code>["student:an","student:binh"]</code>; <code>ZUNIONSTORE</code> ra <code>st:06=200</code> kèm <code>TTL &gt; 0</code>; và <code>9007199254740993</code> giữ nguyên từng chữ số cạnh đúng <code>100 cents</code>.</p>

<h4>Nhiệm vụ 4 — Bốn khuôn mẫu Sorted Set còn lại: hẹn giờ <code>ZREM</code>, cửa sổ trượt, chỉ mục phụ &amp; gợi ý gõ <code>BYLEX</code></h4>
<p><strong>Vì sao làm bước này:</strong> Đúng một cấu trúc Sorted Set nhưng chỉ cần đổi quyết định "cái gì vào điểm, cái gì vào phần tử" là dựng được bốn hệ thống production hoàn toàn khác nhau (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Bài 4.4 Khuôn 2–5</a>) — và khuôn nào cũng có một cạnh sắc chỉ lộ ra dưới tải song song hoặc dữ liệu tiếng Việt thật.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>04-zset-patterns-buggy.mjs</code> để thấy 2 worker cùng gửi trùng 1 email nhắc nhở, 5 request trong cùng 1 mili giây rớt còn <code>ZCARD=1</code> kèm <code>TTL=-1</code>, và một mục mang điểm <code>1</code> cùng một chữ viết hoa âm thầm làm biến mất 2 phòng khỏi <code>ZRANGE … BYLEX</code>.</li>
  <li>Lưu khung <code>04-zset-patterns-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code> (<strong>Bộ hẹn giờ chạy việc</strong>): Nạp 4 nhắc nhở trong mảng <code>scheduledJobs</code> có sẵn vào <code>labflow:jobs:scheduled</code>, huỷ <code>'remind:cancelled-99'</code> bằng <code>ZREM</code>, rồi cho 10 worker song song cùng quét <code>ZRANGE labflow:jobs:scheduled -inf now BYSCORE LIMIT 0 10</code> và tranh nhau nhận việc bằng <code>ZREM === 1</code> — chỉ người thắng mới đẩy sang <code>RPUSH labflow:q:reminders</code>. <em>Lưu ý:</em> khe hở chết tiến trình giữa <code>ZREM</code> và <code>RPUSH</code> sẽ được đóng kín nguyên tử bằng <code>MULTI</code>/Lua ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a> (và BullMQ đã bọc sẵn ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4</a>).</li>
      <li><code>TODO 2</code> (<strong>Cửa sổ trượt</strong>): Đặt phần tử có hậu tố duy nhất (<code>&#36;{ts}-&#36;{seq}</code>), quét mục cũ bằng <code>ZREMRANGEBYSCORE</code> <em>trước</em> rồi mới đếm <code>ZCARD</code>, và luôn đặt <code>EXPIRE 120</code> (gấp đôi độ dài cửa sổ) trong cùng một pipeline.</li>
      <li><code>TODO 3</code> (<strong>Chỉ mục phụ</strong>): Nạp hai mảng <code>deposits</code> và <code>bookings</code> có sẵn trong khung; truy vấn thiết bị có tiền cọc từ <code>100000..500000</code> VND bằng <code>ZRANGE labflow:idx:deposit 100000 500000 BYSCORE LIMIT 0 20</code> + <code>ZCOUNT</code>, và lấy 2 đơn đặt mới nhất bằng <code>ZRANGE labflow:idx:bookings:new +inf -inf BYSCORE REV LIMIT 0 2</code>.</li>
      <li><code>TODO 4</code> (<strong>Gợi ý gõ tiếng Việt <code>BYLEX</code> có chốt chặn</strong>): Từ chối mọi <code>score !== 0</code> trong <code>addAutocompleteItem</code>, nạp 5 phòng trong mảng <code>rooms</code> (chuẩn hoá thành <code>"phong a101|Phòng A101"</code>), xác nhận truyền <code>'Phòng C301'</code> với <code>score = 1</code> bị chặn bằng Error, và tạo đầu mút trên bằng đúng byte đơn <code>0xFF</code> (<code>Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])])</code> — tránh bẫy UTF-8 ở Node khi chuỗi <code>"&#92;u00ff"</code> bị mã hoá thành 2 byte <code>0xC3 0xBF</code>!).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 4: 04-zset-patterns-buggy.mjs
// Tái hiện 3 lỗi âm thầm ở các khuôn mẫu Sorted Set:
//   (1) Bộ hẹn giờ không dùng ZREM để nhận việc nguyên tử -&gt; nhiều worker chạy trùng cùng 1 job
//   (2) Cửa sổ trượt dùng chính timestamp &#96;now&#96; làm member (mất request cùng mili giây) và quên EXPIRE
//   (3) Gợi ý gõ BYLEX bị lẫn 1 mục có score=1 (thay vì 0) + chữ hoa -&gt; trả thiếu/sai âm thầm không lỗi!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Delayed scheduler without ZREM claim runs the same job twice ===');
    const now = 1765000000000;
    await redis.zadd('labflow:sched:bug', now - 1000, 'remind:return-oscilloscope-42');

    // Hai worker cùng thăm dò ZRANGE BYSCORE mà không dùng ZREM === 1 làm khoá nhận việc
    const [w1Due, w2Due] = await Promise.all([
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
      redis.call('ZRANGE', 'labflow:sched:bug', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10),
    ]);
    console.log(&#96;Worker-1 saw: &#36;{JSON.stringify(w1Due)} | Worker-2 saw: &#36;{JSON.stringify(w2Due)} -&gt; BOTH send duplicate email!&#96;);

    console.log('&#92;n=== Bug 2: Sliding window overwrites same-ms requests &amp; leaks empty key ===');
    const sameMs = 1765000050000;
    for (let i = 0; i &lt; 5; i++) {
      // LỖI: member chỉ là chuỗi &#96;&#36;{sameMs}&#96; -&gt; 5 request cùng mili giây đè thành 1!
      await redis.zadd('labflow:rl:bug:u1', sameMs, String(sameMs));
    }
    const buggyCount = await redis.zcard('labflow:rl:bug:u1');
    const buggyTtl = await redis.ttl('labflow:rl:bug:u1');
    console.log(&#96;5 requests at same ms -&gt; ZCARD=&#36;{buggyCount} (lost 4!) | TTL=&#36;{buggyTtl} (leaked forever!)&#96;);

    console.log('&#92;n=== Bug 3: Non-zero score &amp; unnormalized case silently corrupt ZRANGE BYLEX ===');
    await redis.zadd(
      'labflow:ac:bug',
      0, 'phong a101',
      0, 'phong a102',
      1, 'phong a103',     // LỖI: đồng nghiệp lỡ truyền điểm 1 thay vì 0!
      0, 'Phong a104',     // LỖI: chữ P viết hoa (0x50 &lt; 0x70) nằm xa 'p'!
      0, 'phong b201',
    );
    const maxBound = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
    const buggySuggest = await redis.call('ZRANGE', 'labflow:ac:bug', '[phong a', maxBound, 'BYLEX');
    console.log(&#96;Prefix "phong a" returned: &#36;{JSON.stringify(buggySuggest)} (missed phong a103 &amp; Phong a104 with ZERO errors!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi khi chạy mã sự cố:</strong></p>
<div class="out">=== Bug 1: Delayed scheduler without ZREM claim runs the same job twice ===
Worker-1 saw: ["remind:return-oscilloscope-42"] | Worker-2 saw: ["remind:return-oscilloscope-42"] -&gt; BOTH send duplicate email!

=== Bug 2: Sliding window overwrites same-ms requests &amp; leaks empty key ===
5 requests at same ms -&gt; ZCARD=1 (lost 4!) | TTL=-1 (leaked forever!)

=== Bug 3: Non-zero score &amp; unnormalized case silently corrupt ZRANGE BYLEX ===
Prefix "phong a" returned: ["phong a101","phong a102"] (missed phong a103 &amp; Phong a104 with ZERO errors!)</div>

<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 4: 04-zset-patterns-fixed.mjs
// Hoàn thành TODO 1–4 rồi chạy: node 04-zset-patterns-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function normalizeTerm(label) {
  // Chuẩn hoá tiếng Việt không dấu, chữ thường, giữ nhãn hiển thị sau dấu '|'
  const norm = label
    .normalize('NFD')
    .replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
  return &#96;&#36;{norm}|&#36;{label}&#96;;
}

async function addAutocompleteItem(redis, key, label, score = 0) {
  // TODO 4a: Từ chối ngay nếu score !== 0 (bảo vệ bất biến của ZRANGE BYLEX),
  // rồi ghi &#96;ZADD key 0 &lt;normalizeTerm(label)&gt;&#96;.
  throw new Error('TODO 4a not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Delayed job scheduler with atomic ZREM claim ===');
    const now = 1765000000000;
    const scheduledJobs = [
      [now - 5000, 'remind:oscilloscope-42'],
      [now - 1000, 'remind:arduino-kit-17'],
      [now - 2000, 'remind:cancelled-99'],
      [now + 60000, 'remind:future-room-B201'],
    ];
    // TODO 1:
    // - Nạp 4 việc trong &#96;scheduledJobs&#96; vào &#96;labflow:jobs:scheduled&#96;, rồi huỷ &#96;'remind:cancelled-99'&#96; bằng &#96;ZREM&#96;.
    // - Cho 10 worker song song cùng đọc &#96;ZRANGE labflow:jobs:scheduled -inf now BYSCORE LIMIT 0 10&#96;,
    //   rồi từng worker gọi &#96;ZREM&#96; để giành việc; chỉ worker nhận lại 1 mới đẩy sang &#96;RPUSH labflow:q:reminders&#96;.
    // - Chứng minh tổng số lần nhận thành công đúng bằng 2 và &#96;labflow:jobs:scheduled&#96; còn đúng &#96;'remind:future-room-B201'&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===');
    // TODO 2:
    // - Cài cửa sổ trượt 60_000 ms trên &#96;labflow:rl:u42&#96;:
    //   1) Ghi 2 request cũ lúc &#96;now - 90_000&#96; và &#96;now - 70_000&#96; (member &#96;&#36;{ts}-&#36;{seq}&#96;).
    //   2) Ghi 5 request mới cùng 1 mili giây &#96;now&#96; với hậu tố duy nhất &#96;&#36;{now}-&#36;{seq}&#96;.
    //   3) Trong 1 pipeline: &#96;ZREMRANGEBYSCORE key -inf (&#36;{now - 60000}&#96;, &#96;ZCARD key&#96;, &#96;EXPIRE key 120&#96;.
    // - Chứng minh 2 request cũ bị quét sạch, ZCARD === 5, và TTL &gt; 0.

    console.log('&#92;n=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===');
    const deposits = [
      [50000, 'eq:hdmi-cable'],
      [150000, 'eq:arduino-uno'],
      [300000, 'eq:raspberry-pi5'],
      [450000, 'eq:logic-analyzer'],
      [900000, 'eq:oscilloscope-pro'],
    ];
    const bookings = [
      [now - 30000, 'bk:101'],
      [now - 10000, 'bk:102'],
      [now - 1000, 'bk:103'],
    ];
    // TODO 3:
    // - Nạp &#96;deposits&#96; vào &#96;labflow:idx:deposit&#96;, truy vấn khoảng &#96;100000..500000&#96; bằng
    //   &#96;ZRANGE labflow:idx:deposit 100000 500000 BYSCORE LIMIT 0 20&#96; và tổng bằng &#96;ZCOUNT&#96;.
    // - Nạp &#96;bookings&#96; vào &#96;labflow:idx:bookings:new&#96; và đọc 2 đơn mới nhất bằng
    //   &#96;ZRANGE labflow:idx:bookings:new +inf -inf BYSCORE REV LIMIT 0 2&#96;.

    console.log('&#92;n=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===');
    const rooms = ['Phòng A101', 'Phòng A102', 'Phòng A103', 'Phòng A104', 'Phòng B201'];
    // TODO 4b:
    // - Gọi &#96;addAutocompleteItem&#96; nạp 5 phòng trong &#96;rooms&#96; vào &#96;labflow:ac:rooms&#96;.
    // - Xác nhận gọi &#96;addAutocompleteItem(redis, 'labflow:ac:rooms', 'Phòng C301', 1)&#96; bị từ chối bằng Error.
    // - Truy vấn tiền tố &#96;'phong a'&#96; bằng &#96;ZRANGE key '[phong a' &lt;Buffer('[phong a' + 0xff)&gt; BYLEX LIMIT 0 10&#96;
    //   và đếm tổng bằng &#96;ZLEXCOUNT&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành <code>04-zset-patterns-fixed.mjs</code>:</strong></p>
<div class="out">=== Step 1: Delayed job scheduler with atomic ZREM claim ===
10 concurrent workers -&gt; totalClaimed=2 queued=["remind:arduino-kit-17","remind:oscilloscope-42"]
Future jobs untouched: ["remind:future-room-B201"]

=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===
Pruned old=2 | Active in 60s window=5 (all 5 same-ms kept!) | TTL=120s

=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===
Deposit 100k..500k VND: items=["eq:arduino-uno","eq:raspberry-pi5","eq:logic-analyzer"] total=3
Newest 2 bookings: ["bk:103","bk:102"]

=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===
Guard blocked bad write: ZRANGE BYLEX requires all scores === 0 (rejected score=1 for "Phòng C301")
Prefix "phong a" (guard=true): ZLEXCOUNT=4 labels=["Phòng A101","Phòng A102","Phòng A103","Phòng A104"]</div>
<p><strong>Đạt khi:</strong> 10 worker song song nhận đúng <code>totalClaimed=2</code> và việc tương lai còn nguyên; cửa sổ trượt quét sạch <code>2</code> mục cũ, giữ đủ <code>5</code> request cùng mili giây và có <code>TTL &gt; 0</code>; chỉ mục phụ trả <code>total=3</code> và đơn mới nhất <code>["bk:103","bk:102"]</code>; và <code>addAutocompleteItem</code> ném lỗi khi gặp <code>score=1</code> trong khi trả đủ <code>ZLEXCOUNT=4</code> phòng khu A.</p>

<h4>Nhiệm vụ 5 — Đo RAM thực chiến <code>1 : 5 : 9</code>, bóc bẫy <code>LPOS</code> và bản đồ Geo có dọn thiết bị cũ</h4>
<p><strong>Vì sao làm bước này:</strong> List, Set và Sorted Set giẫm lên nhau đủ nhiều để nhét sai cấu trúc mà trên 20 dòng dữ liệu test vẫn chạy êm (<a href="/courses/redis/learn?lessonSlug=rd-4-5-chon-cau-truc">Bài 4.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3</a>). Tự tay đo bộ nhớ và độ trễ trên 30.000 mục giúp bạn thấy rõ cái giá của từng năng lực, còn mổ xẻ Geo cho thấy nó đúng nghĩa là một Sorted Set mang điểm geohash 52 bit — thừa hưởng cả lệnh <code>Z*</code> lẫn cái bẫy không có TTL theo phần tử.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu khung <code>05-choose-and-geo.mjs</code> và hoàn thành <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Nạp cùng 30.000 sự kiện (<code>evt:0</code>…<code>evt:29999</code>) vào <code>ev:list</code>, <code>ev:set</code> và <code>ev:zset</code> bằng pipeline; in <code>OBJECT ENCODING</code>, <code>MEMORY USAGE</code>, byte/phần tử và tỉ lệ so với List.</li>
      <li><code>TODO 2</code>: Đo tổng thời gian <strong>1.000 lượt gửi chung một pipeline</strong> (khử hoàn toàn nhiễu thời gian vòng mạng RTT) để tìm phần tử cuối <code>evt:29999</code> qua <code>SISMEMBER</code> (<code>O(1)</code>), <code>ZSCORE</code> (<code>O(1)</code>), <code>ZRANK</code> (<code>O(log N)</code>) và <code>LPOS</code> (<code>O(N)</code>), kèm tỉ lệ <code>LPOS / SISMEMBER</code>.</li>
      <li><code>TODO 3</code>: Cài <code>chooseStructure(req)</code> chọn đúng cấu trúc theo <em>câu hỏi</em> (<code>list</code>, <code>set</code>, <code>zset</code>, <code>stream</code>, <code>hll</code>, <code>hash</code>) và kiểm đủ 6 bài toán thật của LabFlow.</li>
      <li><code>TODO 4</code>: Nạp Hà Nội, Đà Nẵng và TP.HCM bằng <code>GEOADD</code>; kiểm <code>TYPE</code> (<code>zset</code>), <code>OBJECT ENCODING</code> (<code>listpack</code>), <code>ZSCORE</code> (geohash 52 bit &lt; <code>2^53</code>), <code>GEODIST … km</code> (~605,5 km Hà Nội&ndash;Đà Nẵng), và so <code>BYBOX 900 900 km</code> (hình chữ nhật cao 900 km, nửa cạnh 450 km, kiểm riêng từng trục nên bỏ sót Đà Nẵng do lệch bắc&ndash;nam ~551 km!) với <code>BYBOX 1400 1400 km</code> (nửa cạnh 700 km) cùng <code>BYRADIUS 700 km WITHDIST</code>.</li>
      <li><code>TODO 5</code>: Vì khoá Geo không có TTL cho từng thành viên, nạp <code>cartsGeo</code> có sẵn trong khung vào <code>labflow:geo:carts</code> và <code>cartsLastSeen</code> vào sorted set đồng hành <code>labflow:geo:carts:seen</code> (score = <code>lastSeenMs</code>); quét xe mất tín hiệu quá 5 phút (<code>cutoff = now - 300000</code>) bằng <code>ZRANGE … BYSCORE</code> rồi <code>ZREM</code> sạch khỏi <em>cả hai</em> khoá trong một pipeline.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 5: 05-choose-and-geo.mjs
// Hoàn thành TODO 1–5 rồi chạy: node 05-choose-and-geo.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseStructure(requirement) {
  // TODO 3: Trả về một trong: 'list' | 'set' | 'zset' | 'stream' | 'hll' | 'hash'
  // Dựa trên câu hỏi của ứng dụng (Bài 4.5), KHÔNG dựa trên hình dạng dữ liệu:
  //   - needsAckAndReplay -&gt; 'stream'
  //   - exactCountNotNeeded &amp;&amp; scaleMillions -&gt; 'hll'
  //   - objectFieldUpdates -&gt; 'hash'
  //   - needsOrderOrRangeOrRank -&gt; 'zset'
  //   - needsMembershipOrAlgebra -&gt; 'set'
  //   - needsDuplicatesOrFifo -&gt; 'list'
  throw new Error('TODO 3 not implemented');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===');
    // TODO 1:
    // - Nạp 30.000 sự kiện &#96;evt:0&#96;..&#96;evt:29999&#96; vào 3 khoá:
    //   &#96;ev:list&#96; (RPUSH), &#96;ev:set&#96; (SADD), &#96;ev:zset&#96; (ZADD với score = 1765000000 + i) bằng pipeline.
    // - In OBJECT ENCODING, MEMORY USAGE, byte/phần tử và tỉ lệ so với &#96;ev:list&#96;.
    throw new Error('TODO 1 not implemented');

    console.log('&#92;n=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===');
    // TODO 2:
    // - Gửi 1.000 lượt mỗi lệnh trong MỘT pipeline (khử nhiễu thời gian vòng mạng RTT) để tìm phần tử cuối &#96;evt:29999&#96;:
    //   SISMEMBER ev:set evt:29999 (O(1))
    //   ZSCORE    ev:zset evt:29999 (O(1))
    //   ZRANK     ev:zset evt:29999 (O(log N))
    //   LPOS      ev:list evt:29999 (O(N) — đi bộ hết 30.000 phần tử!)
    // - In tổng thời gian (ms) của 1.000 lượt cho cả 4 lệnh và tỉ lệ &#96;LPOS / SISMEMBER&#96;.

    console.log('&#92;n=== Step 3: Decision matrix — choose by the question you ask ===');
    // TODO 3: Kiểm chứng &#96;chooseStructure&#96; trên 6 bài toán thật của LabFlow.

    console.log('&#92;n=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===');
    // TODO 4:
    // - Dùng GEOADD nạp 3 điểm vào &#96;labflow:campuses&#96;:
    //   Hà Nội (105.8542, 21.0285, 'hanoi'), Đà Nẵng (108.2208, 16.0678, 'danang'), TP.HCM (106.6822, 10.7626, 'hcmc').
    // - Kiểm TYPE (phải là 'zset'), OBJECT ENCODING ('listpack'), và ZSCORE 'hanoi' (geohash 52-bit &lt; 2^53).
    // - Tính khoảng cách Hà Nội &lt;-&gt; Đà Nẵng bằng GEODIST ... km.
    // - Chạy GEOSEARCH FROMMEMBER hanoi BYBOX 900 900 km ASC (chỉ có hanoi vì hộp cao 900 km, nửa cạnh 450 km,
    //   Hà Nội–Đà Nẵng lệch bắc–nam ~551 km!) so với BYBOX 1400 1400 km ASC và BYRADIUS 700 km ASC WITHDIST.

    console.log('&#92;n=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===');
    const now = 1765000000000;
    const cartsGeo = [
      [105.5252, 21.0124, 'cart:01'],
      [105.5260, 21.0130, 'cart:02'],
      [105.5270, 21.0135, 'cart:03'],
    ];
    const cartsLastSeen = [
      [now - 600000, 'cart:01'], // mất tín hiệu 10 phút trước
      [now - 420000, 'cart:02'], // mất tín hiệu 7 phút trước
      [now - 30000, 'cart:03'],  // mới báo 30 giây trước
    ];
    // TODO 5:
    // - Nạp &#96;cartsGeo&#96; vào &#96;labflow:geo:carts&#96; (GEOADD) và &#96;cartsLastSeen&#96; vào &#96;labflow:geo:carts:seen&#96; (ZADD).
    // - Với ngưỡng &#96;cutoff = now - 300000&#96; (5 phút), quét &#96;ZRANGE labflow:geo:carts:seen -inf cutoff BYSCORE&#96;
    //   rồi dùng &#96;ZREM&#96; xoá các thiết bị cũ khỏi CẢ HAI khoá trong một pipeline.
    // - Chứng minh &#96;ZCARD labflow:geo:carts === 1&#96; và chỉ còn &#96;'cart:03'&#96;.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành <code>05-choose-and-geo.mjs</code></strong> (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — số byte chính xác và thời gian mili giây trên máy bạn sẽ khác, nhưng tỉ lệ ~<code>1 : 5 : 9</code> và độ chậm của <code>LPOS</code> giữ nguyên):</p>
<div class="out">=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===
ev:list  encoding=quicklist  mem= 294282 B (  9.8 B/item | 1.0x list)
ev:set   encoding=hashtable  mem=1462232 B ( 48.7 B/item | 5.0x list)
ev:zset  encoding=skiplist   mem=2854920 B ( 95.2 B/item | 9.7x list)

=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===
Total for 1000 pipelined calls: SISMEMBER=3.72ms | ZSCORE=1.70ms | ZRANK=3.34ms | LPOS(O(N))=394.05ms (105.8x SISMEMBER)

=== Step 3: Decision matrix — choose by the question you ask ===
- Capped activity log (duplicates ok)        -&gt; list   (ok=true)
- Room tag filter &amp; role membership          -&gt; set    (ok=true)
- Top rooms &amp; delayed return reminders       -&gt; zset   (ok=true)
- Job queue needing ACK, retry &amp; DLQ         -&gt; stream (ok=true)
- Unique visitors across 10M IPs (~1% err)   -&gt; hll    (ok=true)
- Room profile with per-field updates        -&gt; hash   (ok=true)
Decision matrix allMatched=true

=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===
TYPE=zset ENCODING=listpack ZSCORE(hanoi)=3973593206939046 (&lt; 2^53: true)
GEODIST hanoi&lt;-&gt;danang=605.5281 km
BYBOX 900x900 (half-height=450km &lt; ~551km N-S): ["hanoi"] | BYBOX 1400x1400 (half=700km): ["hanoi","danang"]
BYRADIUS 700km WITHDIST: [["hanoi","0.0000"],["danang","605.5281"]]

=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===
Evicted stale=["cart:01","cart:02"] | Remaining active carts=["cart:03"] (ZCARD=1)</div>
<p><strong>Đạt khi:</strong> Ba khoá có mã hoá <code>quicklist</code> / <code>hashtable</code> / <code>skiplist</code> với <code>ev:set</code> lớn gấp ~4–6&times; và <code>ev:zset</code> lớn gấp ~8–11&times; <code>ev:list</code>; trong bài đo 1.000 lượt pipeline, tổng thời gian <code>LPOS</code> lớn hơn ít nhất 2&times; (thường 20&times;&ndash;150&times;) so với <code>SISMEMBER</code> (nếu máy đang tải nền gây nhiễu thì chạy lại một lần); <code>Decision matrix allMatched=true</code>; Geo báo <code>TYPE=zset</code>, <code>ZSCORE &lt; 2^53</code>, <code>BYBOX 900x900</code> chỉ trả <code>["hanoi"]</code> còn <code>BYBOX 1400x1400</code> và <code>BYRADIUS 700km</code> trả cả <code>hanoi</code> lẫn <code>danang</code>; và bộ quét chỉ để lại đúng <code>["cart:03"]</code> (<code>ZCARD=1</code>).</p>

<h4>Nhiệm vụ 6 — Bắt lỗi PR sự cố lúc 2 giờ sáng: săn đủ bốn nhóm lỗi âm thầm Chương 4</h4>
<p><strong>Vì sao làm bước này:</strong> Sự cố production thực tế hiếm khi quăng exception ngay trên laptop. Chúng trông như đoạn mã sạch sẽ, test nhỏ xanh hết — nhưng ra tải thật thì âm thầm mất việc, rò RAM, làm tròn ID và bỏ sót kết quả tìm kiếm. Nhiệm vụ cuối đưa cho bạn một PR không chú thích lỗi (<code>06-mystery-pr-audit.mjs</code>) chia làm <strong>bốn khối đánh số</strong> tương ứng <strong>bốn nhóm lỗi âm thầm</strong> phủ trọn Bài 4.1–4.5.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>06-mystery-pr-audit.mjs</code> khi chưa mở gợi ý.</li>
  <li>Đọc kỹ output và tự soi trạng thái các khoá còn lại trong Redis (<code>LLEN</code>, <code>TTL</code>, <code>ZSCORE</code>, <code>ZRANGE … BYLEX</code>, <code>GEOSEARCH</code>). Liệt kê đủ <strong>bốn nhóm lỗi</strong> (ứng với 4 khối đánh số trong <code>dispatchAndSearchPr</code>) và giải thích vì sao từng nhóm nguy hiểm ở production:
    <ul>
      <li><strong>Nhóm 1 — List (hàng đợi + feed):</strong> dùng <code>LPOP</code> làm mất <code>loan:1</code> khi sập (sửa bằng <code>LMOVE</code> sang <code>pr:processing:w1</code>) và <code>pr:feed:lab</code> không cắt trần (phình lên 180 thay vì giữ 100 bằng <code>LTRIM 0 99</code> trong pipeline).</li>
      <li><strong>Nhóm 2 — Set (khoá tạm):</strong> <code>SINTERSTORE</code> tạo khoá <code>pr:tmp:eligible</code> không có <code>EXPIRE</code> (<code>tmpTtl=-1</code>, rò vĩnh viễn). <em>(Lưu ý: <code>SMEMBERS</code> trên tập giao chỉ có 1 phòng ở đây KHÔNG phải lỗi — chỉ tập có thể phình lớn mới cần <code>SSCAN</code>.)</em></li>
      <li><strong>Nhóm 3 — Sorted Set (dữ liệu <code>BYLEX</code> + ID 64-bit):</strong> điểm <code>1</code> ở <code>'phong a102'</code> phá âm thầm <code>BYLEX</code>, và đặt ID 64-bit <code>'9007199254740993'</code> vào <code>score</code> khiến nó bị làm tròn thành <code>9007199254740992</code>.</li>
      <li><strong>Nhóm 4 — Geo (<code>BYBOX</code>):</strong> <code>BYBOX 900 900 km</code> có nửa chiều cao 450 km (&lt; ~551 km lệch bắc&ndash;nam Hà Nội&ndash;Đà Nẵng), âm thầm bỏ sót <code>'danang'</code> khi ý định là tìm theo bán kính 700 km.</li>
    </ul>
  </li>
  <li>Tạo tệp <code>06-mystery-pr-audit-fixed.mjs</code> vá trọn cả bốn nhóm lỗi và in đúng 2 dòng kiểm chứng theo định dạng:
    <ul>
      <li><code>Fixed output: &#36;{JSON.stringify(res)}</code> (chứa <code>{ job, eligible, suggestions, nearby }</code>)</li>
      <li><code>Post-check: inFlight=&#36;{JSON.stringify(inFlight)} feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl}s exactOrders=&#36;{JSON.stringify(exactOrders)}</code> — trong đó <code>inFlight</code> là <code>LRANGE pr:processing:w1 0 -1</code>, <code>feedLen</code> là <code>LLEN pr:feed:lab</code>, <code>tmpTtl</code> là <code>TTL pr:tmp:eligible</code>, và <code>exactOrders</code> là <code>ZRANGE pr:orders 0 -1</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Nhiệm vụ 6 (Bắt lỗi PR lúc 2 giờ sáng): 06-mystery-pr-audit.mjs
// Cố tình KHÔNG ghi chú lỗi — hãy chạy, soi trạng thái Redis, tìm ra ĐỦ 4 nhóm lỗi âm thầm (ứng với 4 khối đánh số) rồi viết bản sửa!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function dispatchAndSearchPr(redis) {
  // 1. Lấy việc từ hàng đợi và ghi nhật ký phòng
  await redis.rpush('pr:queue:lending', 'loan:1', 'loan:2');
  const job = await redis.lpop('pr:queue:lending');
  // (giả sử tiến trình tắt ngang ngay lúc đang xử lý &#96;job&#96;)
  for (let i = 1; i &lt;= 180; i++) {
    await redis.lpush('pr:feed:lab', &#96;ev:&#36;{i}&#96;);
  }

  // 2. Lọc phòng đủ điều kiện rồi đếm thành viên
  await redis.sadd('pr:tag:hdmi', 'room:A101', 'room:B201');
  await redis.sadd('pr:tag:mic', 'room:A101', 'room:C301');
  await redis.sinterstore('pr:tmp:eligible', 'pr:tag:hdmi', 'pr:tag:mic');
  const eligible = await redis.smembers('pr:tmp:eligible');

  // 3. Gợi ý gõ phòng và lưu mã đơn 64-bit làm điểm
  await redis.zadd('pr:ac:rooms', 0, 'phong a101', 1, 'phong a102', 0, 'phong b201');
  const upper = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
  const suggestions = await redis.call('ZRANGE', 'pr:ac:rooms', '[phong a', upper, 'BYLEX');
  await redis.call('ZADD', 'pr:orders', '9007199254740993', 'ord:first');

  // 4. Tìm cơ sở gần Hà Nội trong khoảng 700 km
  await redis.geoadd('pr:sites', 105.8542, 21.0285, 'hanoi', 108.2208, 16.0678, 'danang');
  const nearby = await redis.call('GEOSEARCH', 'pr:sites', 'FROMMEMBER', 'hanoi', 'BYBOX', 900, 900, 'km', 'ASC');

  return { job, eligible, suggestions, nearby };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await dispatchAndSearchPr(redis);
    const feedLen = await redis.llen('pr:feed:lab');
    const tmpTtl = await redis.ttl('pr:tmp:eligible');
    const ordScore = await redis.zscore('pr:orders', 'ord:first');
    console.log(&#96;PR output: &#36;{JSON.stringify(res)}&#96;);
    console.log(&#96;Post-check: feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl} ordScore=&#36;{ordScore} queueLeft=&#36;{await redis.llen('pr:queue:lending')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của PR còn lỗi:</strong></p>
<div class="out">PR output: {"job":"loan:1","eligible":["room:A101"],"suggestions":["phong a101"],"nearby":["hanoi"]}
Post-check: feedLen=180 tmpTtl=-1 ordScore=9007199254740992 queueLeft=1</div>
<p><strong>Output mong đợi sau khi bạn viết <code>06-mystery-pr-audit-fixed.mjs</code>:</strong></p>
<div class="out">Fixed output: {"job":"loan:1","eligible":["room:A101"],"suggestions":["phong a101","phong a102"],"nearby":["hanoi","danang"]}
Post-check: inFlight=["loan:1"] feedLen=100 tmpTtl=60s exactOrders=["9007199254740993"]</div>
<p><strong>Đạt khi:</strong> Bạn chỉ mặt đủ 4 nhóm lỗi (List: <code>LPOP</code> dễ mất việc + <code>pr:feed:lab</code> quên <code>LTRIM</code>; Set: <code>SINTERSTORE</code> không <code>EXPIRE</code>; Sorted Set: điểm <code>1</code> phá <code>BYLEX</code> + ID 64-bit bị làm tròn về <code>9007199254740992</code>; Geo: <code>BYBOX 900 900</code> bỏ sót Đà Nẵng) và <code>06-mystery-pr-audit-fixed.mjs</code> in <code>inFlight=["loan:1"]</code>, <code>feedLen=100</code>, <code>tmpTtl=60s</code>, đủ cả 2 phòng khu A, đúng <code>exactOrders=["9007199254740993"]</code>, và <code>nearby=["hanoi","danang"]</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng <code>ZRANGE … BYLEX</code> hay <code>ZADD</code> sẽ báo lỗi khi điểm số sai.</strong> Redis không bao giờ báo lỗi khi một đồng nghiệp lỡ chèn mục điểm <code>1</code> vào sorted set gợi ý gõ vốn phải toàn điểm <code>0</code>, cũng không cảnh báo khi bạn ném mã snowflake 64-bit <code>9007199254740993</code> vào score. Cả hai đều chạy êm và âm thầm làm sai dữ liệu — mất gợi ý gõ và sập trùng ID. Luôn chốt kiểm <code>score === 0</code> ngay trong hàm ghi cho <code>BYLEX</code>, đặt ID 64-bit vào chuỗi <code>member</code> (mốc thời gian mili giây vào <code>score</code>), và dựng đầu mút <code>0xFF</code> ở Node bằng <code>Buffer.from([0xff])</code> thay vì chuỗi UTF-8 <code>"&#92;u00ff"</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để tập hợp không trần hoặc lệnh <code>O(N)</code> mở ra mặt tấn công DoS / OOM miễn phí.</strong> Nếu kẻ xấu bắn 100.000 webhook giả mang ID ngẫu nhiên vào một Set <code>seen:webhooks</code> không trần, hoặc gọi liên tục <code>?page=5000</code> lên một List lớn dùng <code>LRANGE</code>, hoặc gọi <code>GEOSEARCH … BYRADIUS 5000 km</code> không có trần <code>COUNT</code>, họ có thể vét cạn 6 GB RAM VPS hoặc làm đứng luồng duy nhất của Redis mà không sinh ra một dòng log lỗi nào. Hãy xác thực chữ ký webhook trước khi ghi Redis, đổi chống trùng sang khoá từng sự kiện có TTL, luôn cắt trần feed bằng <code>LTRIM</code>, đặt <code>EXPIRE</code> cho mọi khoá <code>*STORE</code>, và chặn trần bán kính lẫn số trang ngay ở tầng API.</p></div>

<ul>
  <li><strong>Triệu chứng:</strong> Worker khởi động lại hoặc sập là việc chạy nền biến mất không thấy log lỗi.<br><strong>Nguyên nhân:</strong> Dùng <code>LPOP</code>/<code>BLPOP</code> đã xoá phần tử khỏi Redis trước khi việc chạy xong.<br><strong>Cách sửa:</strong> Chuyển việc nguyên tử sang list xử lý riêng của từng worker bằng <code>BLMOVE queue processing:&lt;id&gt; LEFT RIGHT 5</code>, xong việc mới gọi <code>LREM</code>, và chạy bộ quét định kỳ (hoặc dùng Streams/BullMQ ở <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chương 8</a>).</li>
  <li><strong>Triệu chứng:</strong> RAM Redis tăng dần tuần này qua tuần khác dù số người dùng không tăng.<br><strong>Nguyên nhân:</strong> Khoá đích <code>SINTERSTORE</code> / <code>ZUNIONSTORE</code> không có <code>EXPIRE</code>, set <code>seen:*</code> không trần, điểm Geo cũ không được quét, hoặc các set nhỏ bị kẹt vĩnh viễn ở <code>hashtable</code> sau một đợt phình tạm.<br><strong>Cách sửa:</strong> Luôn gửi <code>*STORE</code> + <code>EXPIRE</code> chung pipeline, chuyển chống trùng theo thời gian sang <code>SET key 1 NX EX …</code>, ghép khoá Geo với sorted set <code>last_seen</code> để quét định kỳ, và soi bằng <code>redis-cli --bigkeys</code> (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Chương 12</a>).</li>
  <li><strong>Triệu chứng:</strong> Gọi <code>ZRANGE key 0 2500 BYSCORE REV</code> lại trả về mảng rỗng <code>[]</code> dù dữ liệu có thật.<br><strong>Nguyên nhân:</strong> Khi ghép <code>REV</code> với <code>BYSCORE</code> (hoặc <code>BYLEX</code>), Redis bắt buộc ghi đầu mút <em>cao</em> trước (<code>2500</code> rồi mới tới <code>0</code>).<br><strong>Cách sửa:</strong> Luôn viết đúng thứ tự <code>ZRANGE key max min BYSCORE REV LIMIT offset count</code>.</li>
  <li><strong>Triệu chứng:</strong> Gọi <code>GEOSEARCH … BYBOX 900 900 km</code> lại bỏ sót Đà Nẵng dù khoảng cách chim bay từ Hà Nội chỉ 605,5 km.<br><strong>Nguyên nhân:</strong> <code>BYBOX width height</code> là một <em>hình chữ nhật</em> lấy điểm truy vấn làm tâm, kiểm tra <strong>riêng từng trục</strong>: một điểm chỉ lọt hộp khi độ lệch đông&ndash;tây &le; <code>width/2</code> <em>và</em> độ lệch bắc&ndash;nam &le; <code>height/2</code> (KHÔNG phải so khoảng cách chim bay với nửa cạnh). Hà Nội&ndash;Đà Nẵng lệch đông&ndash;tây ~250 km (lọt 450 km) nhưng lệch bắc&ndash;nam theo vĩ độ ~551 km, vượt quá nửa chiều cao 450 km của hộp cao 900 km nên bị loại.<br><strong>Cách sửa:</strong> Dùng <code>BYRADIUS</code> cho bài toán bán kính hình tròn. Chỉ dùng <code>BYBOX</code> khi thực sự cần khung chữ nhật, truyền đúng chiều rộng và chiều cao toàn hộp (mỗi trục phải tối thiểu gấp đôi độ lệch lớn nhất theo trục đó).</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Kẹt ở đâu mới mở từng tầng gợi ý một.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ (lệnh nào giải quyết sự cố nào)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Lệnh chặn bắt cóc socket người gọi — tạo 2 kết nối <code>new Redis()</code>. Dùng <code>BLMOVE</code> thay <code>LPOP</code> để worker sập còn vết trong <code>processing:w1</code>, ghi hạn lease vào <code>labflow:lease:w1</code> để bộ quét chỉ cứu việc quá hạn, và luôn gửi <code>LPUSH</code> + <code>LTRIM 0 99</code> trong cùng một pipeline.</li>
  <li><strong>Nhiệm vụ 2:</strong> Soi <code>OBJECT ENCODING</code> cho 500 số nguyên vs 50 chuỗi vs 500 chuỗi; lặp <code>SSCAN</code> tới khi con trỏ về <code>"0"</code>; dùng <code>SINTERCARD 2 a b LIMIT 1</code> để hỏi nhanh có/không; và đổi set <code>seen:webhooks</code> sang mỗi sự kiện một khoá bằng <code>SET … EX … NX</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Thay <code>ZSCORE</code> + <code>if</code> + <code>ZADD</code> bằng đúng 1 lệnh phía máy chủ <code>ZADD key GT CH</code>. Để phân định bằng điểm theo ai tới trước, hãy ghép điểm ở phần chữ số cao và thời điểm đảo ngược (số giây Unix nhỏ hơn cho phần đuôi lớn hơn) vào một số nguyên &le; <code>2^53</code>, rồi kiểm bằng <code>Number.isSafeInteger</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Trong bộ hẹn giờ, mọi worker cùng đọc việc tới hạn nhưng chỉ chạy tiếp nếu <code>await redis.zrem(key, jobId) === 1</code>. Trong cửa sổ trượt, nối hậu tố tăng dần/ngẫu nhiên vào member và gọi <code>ZREMRANGEBYSCORE</code> trước <code>ZCARD</code>. Trong <code>BYLEX</code>, chặn mọi <code>score !== 0</code> và truyền <code>Buffer</code> kết thúc bằng <code>0xFF</code>.</li>
  <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Nạp cùng 30.000 mã vào <code>ev:list</code>/<code>ev:set</code>/<code>ev:zset</code> và đo 1.000 lượt trong pipeline để khử nhiễu RTT; nhớ Geo chính là <code>zset</code> nên <code>ZREM</code> xoá gọn phần tử Geo; ở Nhiệm vụ 6 hãy soi đủ 4 nhóm lỗi: List (<code>LMOVE</code>/<code>LTRIM</code>), khoá tạm Set (<code>TTL</code>), Sorted Set (điểm <code>BYLEX</code> + làm tròn <code>ZSCORE</code>), và Geo (nửa chiều cao hình chữ nhật <code>BYBOX</code> so với <code>BYRADIUS</code>).</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Cú pháp lệnh chính xác &amp; các chỗ dễ trượt tay</summary>
<ul>
  <li><code>blocker.blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2)</code> chuyển việc nguyên tử vào <code>processing:w1</code>, kèm <code>zadd('labflow:lease:w1', expireMs, jobId)</code> ghi hạn lease. Sweeper chỉ tìm việc quá hạn bằng <code>ZRANGE labflow:lease:w1 -inf now BYSCORE</code>, gỡ bằng <code>lrem('labflow:processing:w1', 1, jobId)</code> rồi đẩy trả bằng <code>lpush</code> + <code>zrem</code> (chỉ dùng vòng <code>lmove</code> vét thẳng khi đã chắc chắn tắt worker).</li>
  <li>Với <code>ioredis</code>, các lệnh mới hoặc nhiều cờ rõ ràng nhất khi gọi qua <code>redis.call(...)</code>: <code>redis.call('SINTERCARD', 2, k1, k2, 'LIMIT', 1)</code>, <code>redis.call('ZREVRANK', key, member, 'WITHSCORE')</code>, <code>redis.call('ZRANGE', key, '(1850', '+inf', 'BYSCORE')</code>, <code>redis.call('ZRANGE', key, '2500', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, 2)</code>, và <code>redis.call('GEOSEARCH', key, 'FROMMEMBER', 'hanoi', 'BYRADIUS', 700, 'km', 'ASC', 'WITHDIST')</code>.</li>
  <li>Đầu mút trên cho <code>BYLEX</code> ở Node: <code>const upperBound = Buffer.concat([Buffer.from(&#96;[&#36;{prefix}&#96;, 'utf8'), Buffer.from([0xff])]);</code>. Nhớ <code>ZREVRANK</code> trả <code>0</code> cho hạng nhất (cộng 1 khi hiện lên giao diện) và <code>null</code> nếu không có trong bảng.</li>
  <li>Dọn thiết bị Geo cũ: lấy danh sách quá hạn bằng <code>ZRANGE labflow:geo:carts:seen -inf cutoff BYSCORE</code>, rồi pipeline <code>zrem('labflow:geo:carts', ...stale)</code> và <code>zrem('labflow:geo:carts:seen', ...stale)</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Đoạn mã gần lời giải cho các bước khó nhất</summary>
<pre><code class="language-javascript">// 1. Điểm ghép phân định bằng điểm (Nhiệm vụ 3): điểm ở chữ số cao, unixSec đảo ngược ở 10 chữ số thấp
function encodeTieBreakScore(points, reachedUnixSec) {
  const MAX_TS = 9_999_999_999;
  const score = points * 1e10 + (MAX_TS - reachedUnixSec);
  if (!Number.isSafeInteger(score)) throw new RangeError(&#96;Exceeds 2^53: &#36;{score}&#96;);
  return score;
}

// 2. Nhận việc phân tán nguyên tử bằng ZREM trong 10 worker chạy song song (Nhiệm vụ 4)
const due = await redis.call('ZRANGE', 'labflow:jobs:scheduled', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10);
for (const jobId of due) {
  if ((await redis.zrem('labflow:jobs:scheduled', jobId)) === 1) {
    await redis.rpush('labflow:q:reminders', jobId);
  }
}

// 3. Pipeline cửa sổ trượt: quét trước rồi mới đếm, luôn đặt TTL gấp đôi (Nhiệm vụ 4)
const rlPipe = redis.pipeline();
rlPipe.zremrangebyscore(rlKey, '-inf', &#96;(&#36;{now - 60000}&#96;);
rlPipe.zcard(rlKey);
rlPipe.expire(rlKey, 120);
const rlRes = await rlPipe.exec();

// 4. Đầu mút BYLEX an toàn tiếng Việt trong Node (Nhiệm vụ 4)
const upperBound = Buffer.concat([Buffer.from(&#96;[&#36;{prefix}&#96;, 'utf8'), Buffer.from([0xff])]);
const rawMatches = await redis.call('ZRANGE', acKey, &#96;[&#36;{prefix}&#96;, upperBound, 'BYLEX', 'LIMIT', 0, 10);</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Tách kết nối <code>BLPOP</code> ưu tiên, hàng đợi tin cậy <code>BLMOVE</code> + sweeper theo lease, dòng có trần <code>LPUSH</code>+<code>LTRIM</code> &amp; <code>LPOP</code> theo lô</td><td>1.5</td><td><code>01-list-queue-fixed.mjs</code> hiện <code>blocked_clients:1</code>, <code>urgent</code> ra trước <code>normal</code>, <code>Sweeper requeued=1</code> giữ nguyên <code>job:pdf-102</code> đang chạy, <code>LLEN=100</code> (<code>listpack</code>), và lấy lô 2 còn <code>2</code>.</td></tr>
    <tr><td>Nhiệm vụ 2 — 3 mã hoá Set + tái tạo, <code>SISMEMBER</code>/<code>SMISMEMBER</code>/<code>SSCAN</code>, đại số + <code>SINTERCARD LIMIT</code> + TTL, <code>SPOP</code> &amp; chống trùng theo khoá</td><td>2</td><td><code>02-set-algebra-fixed.mjs</code> in đủ <code>intset</code>/<code>listpack</code>/<code>hashtable</code>, tái tạo về <code>intset</code>, <code>SSCAN</code> đủ <code>2000</code>, khoá <code>SINTERSTORE</code> có <code>TTL=60s</code>, phát 1 phiếu <code>SPOP</code>, và chống trùng có <code>TTL=604800s</code>.</td></tr>
    <tr><td>Nhiệm vụ 3 — Chống đua <code>ZADD GT CH</code>, Top-N + <code>ZREVRANK WITHSCORE</code> + hàng xóm, phân định điểm ghép, <code>ZRANGE</code> hợp nhất + <code>ZUNIONSTORE</code> TTL, ID 64-bit &amp; tiền nguyên</td><td>2</td><td><code>03-zset-leaderboard-fixed.mjs</code> đạt <code>3500</code>/<code>3550</code>, cắt còn <code>10</code>, xếp <code>student:an</code> trước <code>student:binh</code>, <code>ZUNIONSTORE</code> có <code>TTL=3600s</code>, giữ nguyên <code>9007199254740993</code> và đúng <code>100 cents</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — Bộ hẹn giờ <code>ZREM</code>, cửa sổ trượt thành viên duy nhất + TTL, chỉ mục phụ &amp; gợi ý gõ <code>BYLEX</code> có chốt chặn</td><td>2</td><td><code>04-zset-patterns-fixed.mjs</code> nhận đúng <code>2</code> việc qua 10 worker, đếm đủ <code>5</code> request cùng ms kèm <code>TTL=120s</code>, lọc dải cọc ra <code>3</code> thiết bị, chặn <code>score=1</code> và trả đủ <code>4</code> phòng khu A.</td></tr>
    <tr><td>Nhiệm vụ 5 — Đo RAM thật <code>1 : 5 : 9</code>, bẫy <code>LPOS</code> qua pipeline, bảng quyết định 6 ca, Geo <code>BYBOX</code> vs <code>BYRADIUS</code> &amp; quét thiết bị cũ</td><td>1.5</td><td><code>05-choose-and-geo.mjs</code> in <code>quicklist</code>/<code>hashtable</code>/<code>skiplist</code> (~<code>1:5:9</code>), 1.000 lượt <code>LPOS</code> chậm &ge; 2&times; <code>SISMEMBER</code>, <code>allMatched=true</code>, <code>TYPE=zset</code>, so <code>BYBOX 900x900</code> vs <code>1400x1400</code>, và dọn còn <code>ZCARD=1</code>.</td></tr>
    <tr><td>Nhiệm vụ 6 — Soát PR bí ẩn: tự chỉ mặt và vá đủ 4 nhóm lỗi âm thầm</td><td>1</td><td><code>06-mystery-pr-audit-fixed.mjs</code> in <code>inFlight=["loan:1"]</code>, <code>feedLen=100</code>, <code>tmpTtl=60s</code>, đủ 2 phòng gợi ý khu A, đúng <code>9007199254740993</code>, và <code>["hanoi","danang"]</code>.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mọi script thoát mã 0 trên Redis cục bộ và không bỏ sót tiến trình chạy nền.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Mọi tệp dưới đây đều đã chạy thật nguyên văn trên Redis 8.2.2 cục bộ ở các cổng cô lập (19131–19136) với <code>ioredis</code> 5.11.1. Hãy đọc kỹ phần <em>vì sao</em> sau mỗi quyết định — đặc biệt là tách kết nối chặn, bộ quét kiểm hạn lease, pipeline kèm TTL, các cờ xử lý phía máy chủ (<code>GT CH</code>, <code>SINTERCARD LIMIT</code>), phép nhận việc <code>ZREM === 1</code>, và đầu mút <code>Buffer([0xff])</code>.</p>

<h4>Lời giải 1 — <code>01-list-queue-fixed.mjs</code></h4>
<p><strong>Vì sao chọn cách này:</strong> Đặt <code>BLPOP</code>/<code>BLMOVE</code> trên kết nối riêng <code>blocker</code> giữ cho <code>producer</code> luôn thông suốt; <code>BLMOVE</code> đưa việc vào <code>processing:w1</code> nguyên tử kèm mốc hạn trong <code>labflow:lease:w1</code> để sweeper chỉ cứu việc quá hạn mà không chạm vào việc đang chạy; và gửi cặp <code>LPUSH</code> + <code>LTRIM 0 99</code> trong pipeline chỉ cắt nhiều nhất 1 phần tử mỗi lượt (<code>O(1)</code> trung bình) đồng thời giữ 100 mục ngắn dưới giới hạn 8 KB mặc định mỗi nút của list (<code>listpack</code>).</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 1: 01-list-queue-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const producer = new Redis({ host: '127.0.0.1', port: PORT });
  const blocker = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await producer.flushdb();

    console.log('=== Step 1: Dedicated blocking connection + priority queues ===');
    const waitJob = blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2);
    await sleep(100);

    const infoClients = await producer.info('clients');
    const blockedLine = infoClients.split('&#92;r&#92;n').find((l) =&gt; l.startsWith('blocked_clients:'));
    const tPing0 = performance.now();
    const pong = await producer.ping();
    const pingMs = (performance.now() - tPing0).toFixed(3);
    console.log(&#96;While worker waits: &#36;{blockedLine} | producer PING=&#36;{pong} (&#36;{pingMs} ms)&#96;);

    await producer.rpush('labflow:q:normal', 'mail:welcome-1');
    const firstOut = await waitJob;
    console.log(&#96;Woken up immediately with: &#36;{JSON.stringify(firstOut)}&#96;);

    // Kiểm thứ tự ưu tiên: cả 2 hàng đều có việc -&gt; urgent luôn ra trước
    await producer.rpush('labflow:q:normal', 'mail:digest-2');
    await producer.rpush('labflow:q:urgent', 'alert:sensor-overheat');
    const prio1 = await blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2);
    const prio2 = await blocker.blpop('labflow:q:urgent', 'labflow:q:normal', 2);
    console.log(&#96;Priority order: 1st=&#36;{JSON.stringify(prio1)} 2nd=&#36;{JSON.stringify(prio2)}&#96;);

    console.log('&#92;n=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===');
    const now = 1765000000000;
    await producer.rpush('labflow:q:jobs', 'job:pdf-101', 'job:pdf-102', 'job:pdf-103');
    const claimedA = await blocker.blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2);
    const claimedB = await blocker.blmove('labflow:q:jobs', 'labflow:processing:w1', 'LEFT', 'RIGHT', 2);
    // Ghi hạn thuê (lease): pdf-101 đã quá hạn 5s (worker kẹt/sập), pdf-102 còn hạn 45s (đang xử lý)
    await producer.zadd('labflow:lease:w1', now - 5000, claimedA, now + 45000, claimedB);
    console.log(&#96;Worker-1 claimed atomically: &#36;{claimedA} (expired lease), &#36;{claimedB} (active lease)&#96;);
    console.log(&#96;Queue now: &#36;{JSON.stringify(await producer.lrange('labflow:q:jobs', 0, -1))}&#96;);
    console.log(&#96;Processing w1 before sweep: &#36;{JSON.stringify(await producer.lrange('labflow:processing:w1', 0, -1))}&#96;);

    // Tiến trình quét (sweeper) CHỈ cứu việc có lease quá hạn (không chạm vào việc còn hạn đang chạy)
    const expiredJobs = await producer.call('ZRANGE', 'labflow:lease:w1', '-inf', now, 'BYSCORE');
    let requeued = 0;
    for (const jobId of expiredJobs) {
      if ((await producer.lrem('labflow:processing:w1', 1, jobId)) === 1) {
        await producer.pipeline()
          .lpush('labflow:q:jobs', jobId)
          .zrem('labflow:lease:w1', jobId)
          .exec();
        requeued++;
      }
    }
    console.log(&#96;Sweeper requeued=&#36;{requeued} (expired=&#36;{JSON.stringify(expiredJobs)}) | Queue restored: &#36;{JSON.stringify(await producer.lrange('labflow:q:jobs', 0, -1))}&#96;);
    console.log(&#96;Processing w1 untouched active jobs: &#36;{JSON.stringify(await producer.lrange('labflow:processing:w1', 0, -1))}&#96;);

    // Worker-2 nhận lại việc vừa cứu, chạy xong rồi gỡ khỏi danh sách xử lý riêng
    const claimedW2 = await blocker.blmove('labflow:q:jobs', 'labflow:processing:w2', 'LEFT', 'RIGHT', 2);
    const removed = await producer.lrem('labflow:processing:w2', 1, claimedW2);
    console.log(&#96;Worker-2 finished=&#36;{claimedW2} LREM=&#36;{removed} | processing:w2 LLEN=&#36;{await producer.llen('labflow:processing:w2')}&#96;);

    console.log('&#92;n=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===');
    const pipe = producer.pipeline();
    for (let i = 1; i &lt;= 250; i++) {
      pipe.lpush('labflow:feed:A101', &#96;evt:&#36;{i}:checkin&#96;);
      pipe.ltrim('labflow:feed:A101', 0, 99);
    }
    await pipe.exec();
    const feedLen = await producer.llen('labflow:feed:A101');
    const feedEnc = await producer.call('OBJECT', 'ENCODING', 'labflow:feed:A101');
    const page1 = await producer.lrange('labflow:feed:A101', 0, 19);
    console.log(&#96;Capped feed: LLEN=&#36;{feedLen} ENCODING=&#36;{feedEnc} page1.length=&#36;{page1.length} top3=&#36;{JSON.stringify(page1.slice(0, 3))}&#96;);

    console.log('&#92;n=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===');
    await producer.rpush('labflow:q:batch', 'n1', 'n2', 'n3', 'n4');
    const batch = await producer.lpop('labflow:q:batch', 2);
    const leftLen = await producer.llen('labflow:q:batch');
    console.log(&#96;Batch LPOP 2: &#36;{JSON.stringify(batch)} | remaining LLEN=&#36;{leftLen}&#96;);
  } finally {
    await Promise.allSettled([blocker.quit(), producer.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Dedicated blocking connection + priority queues ===
While worker waits: blocked_clients:1 | producer PING=PONG (0.222 ms)
Woken up immediately with: ["labflow:q:normal","mail:welcome-1"]
Priority order: 1st=["labflow:q:urgent","alert:sensor-overheat"] 2nd=["labflow:q:normal","mail:digest-2"]

=== Step 2: Reliable queue with BLMOVE + lease-aware crash sweeper ===
Worker-1 claimed atomically: job:pdf-101 (expired lease), job:pdf-102 (active lease)
Queue now: ["job:pdf-103"]
Processing w1 before sweep: ["job:pdf-101","job:pdf-102"]
Sweeper requeued=1 (expired=["job:pdf-101"]) | Queue restored: ["job:pdf-101","job:pdf-103"]
Processing w1 untouched active jobs: ["job:pdf-102"]
Worker-2 finished=job:pdf-101 LREM=1 | processing:w2 LLEN=0

=== Step 3: Capped activity feed (LPUSH + LTRIM in one pipeline) ===
Capped feed: LLEN=100 ENCODING=listpack page1.length=20 top3=["evt:250:checkin","evt:249:checkin","evt:248:checkin"]

=== Step 4: Batch pop with LPOP count (Redis 6.2+) ===
Batch LPOP 2: ["n1","n2"] | remaining LLEN=2</div>

<h4>Lời giải 2 — <code>02-set-algebra-fixed.mjs</code></h4>
<p><strong>Vì sao chọn cách này:</strong> <code>SSCAN</code> nhường CPU cho các khách khác giữa từng lô con trỏ nhỏ; <code>SINTERCARD … LIMIT 1</code> thoát ngay khi trúng phần tử chung đầu tiên; ghép <code>SINTERSTORE</code> + <code>EXPIRE</code> trong pipeline chặn rò khoá rác vĩnh viễn; và đổi sang khoá từng sự kiện <code>SET … EX … NX</code> giúp Redis tự dọn mã webhook cũ thay vì tích luỹ vô hạn trong một set.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 2: 02-set-algebra-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function scanSetAll(redis, key, count = 500) {
  let cursor = '0';
  let batches = 0;
  const seen = new Set();
  do {
    const [nextCursor, items] = await redis.sscan(key, cursor, 'COUNT', count);
    cursor = nextCursor;
    batches++;
    for (const item of items) seen.add(item);
  } while (cursor !== '0');
  return { count: seen.size, batches };
}

async function claimWebhookOnce(redis, eventId, ttlSeconds = 604800) {
  const key = &#96;labflow:seen:evt:&#36;{eventId}&#96;;
  const res = await redis.set(key, '1', 'EX', ttlSeconds, 'NX');
  return res === 'OK';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===');
    const ints = Array.from({ length: 500 }, (_, i) =&gt; String(i + 1));
    const smallStrs = Array.from({ length: 50 }, (_, i) =&gt; &#96;role:&#36;{i + 1}&#96;);
    const bigStrs = Array.from({ length: 500 }, (_, i) =&gt; &#96;user:&#36;{i + 1}&#96;);
    await redis.sadd('s:intset', ...ints);
    await redis.sadd('s:listpack', ...smallStrs);
    await redis.sadd('s:hashtable', ...bigStrs);

    const encInt = await redis.call('OBJECT', 'ENCODING', 's:intset');
    const memInt = await redis.call('MEMORY', 'USAGE', 's:intset');
    const encLp = await redis.call('OBJECT', 'ENCODING', 's:listpack');
    const memLp = await redis.call('MEMORY', 'USAGE', 's:listpack');
    const encHt = await redis.call('OBJECT', 'ENCODING', 's:hashtable');
    const memHt = await redis.call('MEMORY', 'USAGE', 's:hashtable');
    console.log(&#96;s:intset    (500 ints) : encoding=&#36;{encInt} mem=&#36;{memInt} B (&#36;{(memInt / 500).toFixed(1)} B/item)&#96;);
    console.log(&#96;s:listpack  ( 50 strs) : encoding=&#36;{encLp} mem=&#36;{memLp} B (&#36;{(memLp / 50).toFixed(1)} B/item)&#96;);
    console.log(&#96;s:hashtable (500 strs) : encoding=&#36;{encHt} mem=&#36;{memHt} B (&#36;{(memHt / 500).toFixed(1)} B/item) | ratio=&#36;{(memHt / memInt).toFixed(1)}x&#96;);

    // DEL rồi dựng lại để thu hồi chi phí hashtable khi tập đã co nhỏ lâu dài
    await redis.del('s:hashtable');
    await redis.sadd('s:hashtable', '1', '2', '3');
    const rebuiltEnc = await redis.call('OBJECT', 'ENCODING', 's:hashtable');
    console.log(&#96;After DEL + rebuild with 3 ints: encoding=&#36;{rebuiltEnc}&#96;);

    console.log('&#92;n=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===');
    const pipe = redis.pipeline();
    for (let i = 1; i &lt;= 2000; i++) pipe.sadd('labflow:devices:active', &#96;dev:&#36;{i}&#96;);
    await pipe.exec();

    const hasOne = await redis.sismember('labflow:devices:active', 'dev:1999');
    const multiCheck = await redis.smismember('labflow:devices:active', 'dev:1', 'dev:9999', 'dev:2000', 'dev:0');
    const scanned = await scanSetAll(redis, 'labflow:devices:active', 500);
    console.log(&#96;SISMEMBER dev:1999=&#36;{hasOne} | SMISMEMBER=&#36;{JSON.stringify(multiCheck)}&#96;);
    console.log(&#96;SSCAN non-blocking total=&#36;{scanned.count} across &#36;{scanned.batches} cursor batches&#96;);

    console.log('&#92;n=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===');
    await redis.sadd('labflow:tag:oscilloscope', 'room:A101', 'room:A102', 'room:B201');
    await redis.sadd('labflow:tag:ac-power', 'room:A101', 'room:B201', 'room:C301');
    await redis.sadd('labflow:tag:maintenance', 'room:B201');
    await redis.sadd('labflow:bldg:alpha', 'room:A101', 'room:A102');
    await redis.sadd('labflow:bldg:beta', 'room:B201', 'room:C301');

    const both = (await redis.sinter('labflow:tag:oscilloscope', 'labflow:tag:ac-power')).sort();
    const usable = (await redis.sdiff('labflow:tag:oscilloscope', 'labflow:tag:maintenance')).sort();
    const allRooms = (await redis.sunion('labflow:bldg:alpha', 'labflow:bldg:beta')).sort();
    const hasAnyCommon = await redis.call('SINTERCARD', 2, 'labflow:tag:oscilloscope', 'labflow:tag:ac-power', 'LIMIT', 1);
    const fullCommonCard = await redis.call('SINTERCARD', 2, 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');

    const storePipe = redis.pipeline();
    storePipe.sinterstore('labflow:tmp:search:1', 'labflow:tag:oscilloscope', 'labflow:tag:ac-power');
    storePipe.expire('labflow:tmp:search:1', 60);
    const storeRes = await storePipe.exec();
    const tmpTtl = await redis.ttl('labflow:tmp:search:1');
    console.log(&#96;SINTER=&#36;{JSON.stringify(both)} | SDIFF=&#36;{JSON.stringify(usable)} | SUNION=&#36;{JSON.stringify(allRooms)}&#96;);
    console.log(&#96;SINTERCARD LIMIT 1=&#36;{hasAnyCommon} (early-exit) | full=&#36;{fullCommonCard} | SINTERSTORE count=&#36;{storeRes[0][1]} TTL=&#36;{tmpTtl}s&#96;);

    console.log('&#92;n=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===');
    await redis.sadd('labflow:vouchers:vip', 'VIP-01', 'VIP-02', 'VIP-03', 'VIP-04');
    const distinct3 = await redis.srandmember('labflow:vouchers:vip', 3);
    const withReplacement6 = await redis.srandmember('labflow:vouchers:vip', -6);
    const cardBeforePop = await redis.scard('labflow:vouchers:vip');
    const issued = await redis.spop('labflow:vouchers:vip', 1);
    const cardAfterPop = await redis.scard('labflow:vouchers:vip');
    const uniqueDistinct3 = new Set(distinct3).size;
    console.log(&#96;SRANDMEMBER +3: len=&#36;{distinct3.length} unique=&#36;{uniqueDistinct3} SCARD_still=&#36;{cardBeforePop}&#96;);
    console.log(&#96;SRANDMEMBER -6: len=&#36;{withReplacement6.length} (with replacement, &gt; SCARD allowed)&#96;);
    console.log(&#96;SPOP 1 issued=&#36;{JSON.stringify(issued)} SCARD_now=&#36;{cardAfterPop}&#96;);

    console.log('&#92;n=== Step 5: Bounded webhook dedup via per-event TTL keys ===');
    const first = await claimWebhookOnce(redis, 'evt_9001', 604800);
    const second = await claimWebhookOnce(redis, 'evt_9001', 604800);
    const evtTtl = await redis.ttl('labflow:seen:evt:evt_9001');
    console.log(&#96;claimWebhookOnce first=&#36;{first} duplicate=&#36;{second} TTL=&#36;{evtTtl}s (auto-expires)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Three encodings &amp; ~10x memory gap + rebuild ===
s:intset    (500 ints) : encoding=intset mem=1056 B (2.1 B/item)
s:listpack  ( 50 strs) : encoding=listpack mem=480 B (9.6 B/item)
s:hashtable (500 strs) : encoding=hashtable mem=24184 B (48.4 B/item) | ratio=22.9x
After DEL + rebuild with 3 ints: encoding=intset

=== Step 2: O(1) SISMEMBER, SMISMEMBER (6.2+) &amp; non-blocking SSCAN ===
SISMEMBER dev:1999=1 | SMISMEMBER=[1,0,1,0]
SSCAN non-blocking total=2000 across 5 cursor batches

=== Step 3: Set algebra in Redis (SINTER, SDIFF, SUNION, SINTERCARD LIMIT, SINTERSTORE+TTL) ===
SINTER=["room:A101","room:B201"] | SDIFF=["room:A101","room:A102"] | SUNION=["room:A101","room:A102","room:B201","room:C301"]
SINTERCARD LIMIT 1=1 (early-exit) | full=2 | SINTERSTORE count=2 TTL=60s

=== Step 4: Random sampling (SRANDMEMBER +N/-N) vs atomic issue (SPOP) ===
SRANDMEMBER +3: len=3 unique=3 SCARD_still=4
SRANDMEMBER -6: len=6 (with replacement, &gt; SCARD allowed)
SPOP 1 issued=["VIP-02"] SCARD_now=3

=== Step 5: Bounded webhook dedup via per-event TTL keys ===
claimWebhookOnce first=true duplicate=false TTL=604800s (auto-expires)</div>

<h4>Lời giải 3 — <code>03-zset-leaderboard-fixed.mjs</code></h4>
<p><strong>Vì sao chọn cách này:</strong> <code>ZADD GT CH</code> đẩy phép so sánh vào thẳng luồng duy nhất của Redis nên dập cuộc đua đọc-so-ghi mà không cần Lua; <code>encodeTieBreakScore</code> gói gọn cả điểm lẫn thời gian đảo ngược trong giới hạn <code>2^53</code>; và đưa ID 64-bit vào <code>member</code> cùng tiền tệ về số nguyên xu loại bỏ sạch hai cạnh sắc của số thực IEEE-754.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 3: 03-zset-leaderboard-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function encodeTieBreakScore(points, reachedUnixSec) {
  const MAX_TS = 9_999_999_999; // đủ dùng cho unix seconds trong nhiều trăm năm
  const score = points * 1e10 + (MAX_TS - reachedUnixSec);
  if (!Number.isSafeInteger(score)) {
    throw new RangeError(&#96;Composite score exceeds 2^53 safe integer limit: &#36;{score}&#96;);
  }
  return score;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===');
    const initAdded = await redis.zadd('labflow:lb:s1', 'NX', 1500, 'student:an');
    const nxIgnored = await redis.zadd('labflow:lb:s1', 'NX', 9999, 'student:an');
    const scores = [2100, 3500, 1800, 2900, 3200, 1600, 3400, 2700, 1900, 3100, 2200, 3300, 1700, 2600, 3000, 2500, 2800, 2300, 2000, 2400];
    await Promise.all(scores.map((sc) =&gt; redis.zadd('labflow:lb:s1', 'GT', 'CH', sc, 'student:an')));
    const afterRace = await redis.zscore('labflow:lb:s1', 'student:an');
    const downgradeChanged = await redis.zadd('labflow:lb:s1', 'XX', 'GT', 'CH', 2000, 'student:an');
    const incrScore = await redis.call('ZADD', 'labflow:lb:s1', 'XX', 'INCR', 50, 'student:an');
    console.log(&#96;NX init=&#36;{initAdded} NX overwrite=&#36;{nxIgnored} | after 20 concurrent GT=&#36;{afterRace} | GT downgrade=&#36;{downgradeChanged} | XX INCR +50=&#36;{incrScore}&#96;);

    console.log('&#92;n=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===');
    const players = [
      [1100, 'st:01'], [1250, 'st:02'], [1400, 'st:03'], [1550, 'st:04'],
      [1700, 'st:05'], [1850, 'st:06'], [2000, 'st:07'], [2150, 'st:08'],
      [2300, 'st:09'], [2450, 'st:10'], [2600, 'st:11'], [2750, 'st:12'],
    ];
    for (const [sc, m] of players) {
      await redis.pipeline()
        .zadd('labflow:lb:top', sc, m)
        .zremrangebyrank('labflow:lb:top', 0, -11) // chỉ giữ top 10
        .exec();
    }
    const card = await redis.zcard('labflow:lb:top');
    const top5 = await redis.call('ZRANGE', 'labflow:lb:top', 0, 4, 'REV', 'WITHSCORES');
    const myRankWithScore = await redis.call('ZREVRANK', 'labflow:lb:top', 'st:06', 'WITHSCORE');
    const ghostRank = await redis.call('ZREVRANK', 'labflow:lb:top', 'st:ghost', 'WITHSCORE');
    const myZeroRank = myRankWithScore[0];
    const start = Math.max(0, myZeroRank - 2);
    const aroundMe = await redis.call('ZRANGE', 'labflow:lb:top', start, start + 4, 'REV', 'WITHSCORES');
    console.log(&#96;Capped ZCARD=&#36;{card} (st:01 &amp; st:02 trimmed)&#96;);
    console.log(&#96;Top 5: &#36;{JSON.stringify(top5)}&#96;);
    console.log(&#96;st:06 displayRank=#&#36;{myZeroRank + 1} score=&#36;{myRankWithScore[1]} | ghost=&#36;{ghostRank}&#96;);
    console.log(&#96;Around st:06: &#36;{JSON.stringify(aroundMe)}&#96;);

    console.log('&#92;n=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===');
    await redis.zadd('labflow:lb:tie-default', 2000, 'student:an', 2000, 'student:binh');
    const defaultRev = await redis.call('ZRANGE', 'labflow:lb:tie-default', 0, -1, 'REV');
    // Dùng điểm ghép: an đạt 2000 lúc t=1760001000, binh đạt 2000 lúc t=1760001050 -&gt; an đứng trước
    await redis.zadd(
      'labflow:lb:tie-fair',
      encodeTieBreakScore(2000, 1760001000), 'student:an',
      encodeTieBreakScore(2000, 1760001050), 'student:binh',
    );
    const fairRev = await redis.call('ZRANGE', 'labflow:lb:tie-fair', 0, -1, 'REV');
    console.log(&#96;Default REV tie (lexicographical): &#36;{JSON.stringify(defaultRev)}&#96;);
    console.log(&#96;Composite REV tie (first-to-reach wins): &#36;{JSON.stringify(fairRev)}&#96;);

    console.log('&#92;n=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===');
    const above1850 = await redis.call('ZRANGE', 'labflow:lb:top', '(1850', '+inf', 'BYSCORE');
    const top2Under2500 = await redis.call('ZRANGE', 'labflow:lb:top', '2500', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, 2);
    const midCount = await redis.zcount('labflow:lb:top', 1500, 2300);
    console.log(&#96;BYSCORE (1850..+inf=&#36;{JSON.stringify(above1850)} | REV LIMIT 0 2 &lt;=2500=&#36;{JSON.stringify(top2Under2500)} | ZCOUNT 1500..2300=&#36;{midCount}&#96;);

    await redis.zadd('labflow:lb:w1', 100, 'st:06', 200, 'st:09');
    await redis.zadd('labflow:lb:w2', 150, 'st:06', 80, 'st:12');
    const unionPipe = redis.pipeline();
    unionPipe.zunionstore('labflow:lb:combined', 2, 'labflow:lb:w1', 'labflow:lb:w2', 'WEIGHTS', 0.5, 1, 'AGGREGATE', 'SUM');
    unionPipe.expire('labflow:lb:combined', 3600);
    await unionPipe.exec();
    const combined = await redis.call('ZRANGE', 'labflow:lb:combined', 0, -1, 'REV', 'WITHSCORES');
    const combinedTtl = await redis.ttl('labflow:lb:combined');
    console.log(&#96;ZUNIONSTORE (0.5*w1 + 1*w2): &#36;{JSON.stringify(combined)} | TTL=&#36;{combinedTtl}s&#96;);

    console.log('&#92;n=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===');
    const tsMs = 1765000000123;
    await redis.zadd('labflow:orders:by-time', tsMs, '9007199254740993', tsMs + 1, '9007199254740994');
    const exactMembers = await redis.zrange('labflow:orders:by-time', 0, -1);
    for (let i = 0; i &lt; 10; i++) await redis.zincrby('labflow:reward:cents', 10, 'student:an');
    const exactCents = await redis.zscore('labflow:reward:cents', 'student:an');
    console.log(&#96;64-bit IDs preserved in member: &#36;{JSON.stringify(exactMembers)} | 10 x 10 cents=&#36;{exactCents} cents ($&#36;{(Number(exactCents) / 100).toFixed(2)})&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Race-free high score with ZADD GT CH (+ NX, XX, LT, INCR) ===
NX init=1 NX overwrite=0 | after 20 concurrent GT=3500 | GT downgrade=0 | XX INCR +50=3550

=== Step 2: Leaderboard screen (Top 5, ZREVRANK WITHSCORE, aroundMe, ZREMRANGEBYRANK cap) ===
Capped ZCARD=10 (st:01 &amp; st:02 trimmed)
Top 5: ["st:12","2750","st:11","2600","st:10","2450","st:09","2300","st:08","2150"]
st:06 displayRank=#7 score=1850 | ghost=null
Around st:06: ["st:08","2150","st:07","2000","st:06","1850","st:05","1700","st:04","1550"]

=== Step 3: Tie-breaking — default lexicographical vs first-to-reach composite score ===
Default REV tie (lexicographical): ["student:binh","student:an"]
Composite REV tie (first-to-reach wins): ["student:an","student:binh"]

=== Step 4: Unified ZRANGE (BYSCORE, exclusive (, REV LIMIT, ZCOUNT) &amp; ZUNIONSTORE WEIGHTS + TTL ===
BYSCORE (1850..+inf=["st:07","st:08","st:09","st:10","st:11","st:12"] | REV LIMIT 0 2 &lt;=2500=["st:10","st:09"] | ZCOUNT 1500..2300=6
ZUNIONSTORE (0.5*w1 + 1*w2): ["st:06","200","st:09","100","st:12","80"] | TTL=3600s

=== Step 5: Safe 64-bit IDs (in member, ms in score) &amp; integer cents/VND ===
64-bit IDs preserved in member: ["9007199254740993","9007199254740994"] | 10 x 10 cents=100 cents ($1.00)</div>

<h4>Lời giải 4 — <code>04-zset-patterns-fixed.mjs</code></h4>
<p><strong>Vì sao chọn cách này:</strong> Dù 10 worker cùng thấy việc tới hạn, <code>ZREM</code> chỉ trả về <code>1</code> cho đúng một người thắng; nối hậu tố tăng dần chống đè các request cùng mili giây trong khi quét trước <code>ZCARD</code> giữ số đếm chuẩn xác; và chốt kiểm <code>score === 0</code> cộng đệm byte <code>0xFF</code> thật bảo đảm tìm tiền tố tiếng Việt luôn đúng.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 4: 04-zset-patterns-fixed.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function normalizeTerm(label) {
  const norm = label
    .normalize('NFD')
    .replace(/[&#92;u0300-&#92;u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
  return &#96;&#36;{norm}|&#36;{label}&#96;;
}

async function addAutocompleteItem(redis, key, label, score = 0) {
  if (score !== 0) {
    throw new Error(&#96;ZRANGE BYLEX requires all scores === 0 (rejected score=&#36;{score} for "&#36;{label}")&#96;);
  }
  await redis.zadd(key, 0, normalizeTerm(label));
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Delayed job scheduler with atomic ZREM claim ===');
    const now = 1765000000000;
    await redis.zadd(
      'labflow:jobs:scheduled',
      now - 5000, 'remind:oscilloscope-42',
      now - 1000, 'remind:arduino-kit-17',
      now - 2000, 'remind:cancelled-99',
      now + 60000, 'remind:future-room-B201',
    );
    // Huỷ một việc trước khi tới hạn
    await redis.zrem('labflow:jobs:scheduled', 'remind:cancelled-99');

    // 10 worker chạy song song cùng quét và tranh nhau giành việc bằng ZREM === 1
    let totalClaimed = 0;
    await Promise.all(
      Array.from({ length: 10 }, async () =&gt; {
        const due = await redis.call('ZRANGE', 'labflow:jobs:scheduled', '-inf', now, 'BYSCORE', 'LIMIT', 0, 10);
        for (const jobId of due) {
          if ((await redis.zrem('labflow:jobs:scheduled', jobId)) === 1) {
            totalClaimed++;
            await redis.rpush('labflow:q:reminders', jobId);
          }
        }
      }),
    );
    const queued = (await redis.lrange('labflow:q:reminders', 0, -1)).sort();
    const stillScheduled = await redis.zrange('labflow:jobs:scheduled', 0, -1);
    console.log(&#96;10 concurrent workers -&gt; totalClaimed=&#36;{totalClaimed} queued=&#36;{JSON.stringify(queued)}&#96;);
    console.log(&#96;Future jobs untouched: &#36;{JSON.stringify(stillScheduled)}&#96;);

    console.log('&#92;n=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===');
    const rlKey = 'labflow:rl:u42';
    let seq = 0;
    // 2 request cũ ngoài cửa sổ 60s
    await redis.zadd(rlKey, now - 90000, &#96;&#36;{now - 90000}-&#36;{++seq}&#96;, now - 70000, &#96;&#36;{now - 70000}-&#36;{++seq}&#96;);
    // 5 request đến CÙNG một mili giây với hậu tố duy nhất
    for (let i = 0; i &lt; 5; i++) {
      await redis.zadd(rlKey, now, &#96;&#36;{now}-&#36;{++seq}&#96;);
    }
    const rlPipe = redis.pipeline();
    rlPipe.zremrangebyscore(rlKey, '-inf', &#96;(&#36;{now - 60000}&#96;);
    rlPipe.zcard(rlKey);
    rlPipe.expire(rlKey, 120);
    const rlRes = await rlPipe.exec();
    const pruned = rlRes[0][1];
    const activeInWindow = rlRes[1][1];
    const rlTtl = await redis.ttl(rlKey);
    console.log(&#96;Pruned old=&#36;{pruned} | Active in 60s window=&#36;{activeInWindow} (all 5 same-ms kept!) | TTL=&#36;{rlTtl}s&#96;);

    console.log('&#92;n=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===');
    await redis.zadd(
      'labflow:idx:deposit',
      50000, 'eq:hdmi-cable',
      150000, 'eq:arduino-uno',
      300000, 'eq:raspberry-pi5',
      450000, 'eq:logic-analyzer',
      900000, 'eq:oscilloscope-pro',
    );
    const midEquip = await redis.call('ZRANGE', 'labflow:idx:deposit', 100000, 500000, 'BYSCORE', 'LIMIT', 0, 20);
    const midTotal = await redis.zcount('labflow:idx:deposit', 100000, 500000);
    console.log(&#96;Deposit 100k..500k VND: items=&#36;{JSON.stringify(midEquip)} total=&#36;{midTotal}&#96;);

    await redis.zadd(
      'labflow:idx:bookings:new',
      now - 30000, 'bk:101',
      now - 10000, 'bk:102',
      now - 1000, 'bk:103',
    );
    const newest2 = await redis.call('ZRANGE', 'labflow:idx:bookings:new', '+inf', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, 2);
    console.log(&#96;Newest 2 bookings: &#36;{JSON.stringify(newest2)}&#96;);

    console.log('&#92;n=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===');
    const acKey = 'labflow:ac:rooms';
    for (const label of ['Phòng A101', 'Phòng A102', 'Phòng A103', 'Phòng A104', 'Phòng B201']) {
      await addAutocompleteItem(redis, acKey, label, 0);
    }
    let blockedNonZero = false;
    try {
      await addAutocompleteItem(redis, acKey, 'Phòng C301', 1);
    } catch (e) {
      blockedNonZero = true;
      console.log(&#96;Guard blocked bad write: &#36;{e.message}&#96;);
    }
    const prefix = 'phong a';
    // Dùng Buffer byte 0xFF thật (tránh UTF-8 "&#92;u00ff" bị mã hoá thành 2 byte 0xC3 0xBF)
    const upperBound = Buffer.concat([Buffer.from(&#96;[&#36;{prefix}&#96;, 'utf8'), Buffer.from([0xff])]);
    const rawMatches = await redis.call('ZRANGE', acKey, &#96;[&#36;{prefix}&#96;, upperBound, 'BYLEX', 'LIMIT', 0, 10);
    const lexCount = await redis.call('ZLEXCOUNT', acKey, &#96;[&#36;{prefix}&#96;, upperBound);
    const labels = rawMatches.map((entry) =&gt; entry.split('|')[1]);
    console.log(&#96;Prefix "&#36;{prefix}" (guard=&#36;{blockedNonZero}): ZLEXCOUNT=&#36;{lexCount} labels=&#36;{JSON.stringify(labels)}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Delayed job scheduler with atomic ZREM claim ===
10 concurrent workers -&gt; totalClaimed=2 queued=["remind:arduino-kit-17","remind:oscilloscope-42"]
Future jobs untouched: ["remind:future-room-B201"]

=== Step 2: Sliding window counter (unique member + prune-before-count + TTL) ===
Pruned old=2 | Active in 60s window=5 (all 5 same-ms kept!) | TTL=120s

=== Step 3: Secondary index (deposit price range &amp; newest bookings) ===
Deposit 100k..500k VND: items=["eq:arduino-uno","eq:raspberry-pi5","eq:logic-analyzer"] total=3
Newest 2 bookings: ["bk:103","bk:102"]

=== Step 4: Normalized ZRANGE BYLEX autocomplete with score=0 guard ===
Guard blocked bad write: ZRANGE BYLEX requires all scores === 0 (rejected score=1 for "Phòng C301")
Prefix "phong a" (guard=true): ZLEXCOUNT=4 labels=["Phòng A101","Phòng A102","Phòng A103","Phòng A104"]</div>

<h4>Lời giải 5 — <code>05-choose-and-geo.mjs</code></h4>
<p><strong>Vì sao chọn cách này:</strong> Đo trực tiếp trên cùng dữ liệu chứng minh vì sao không nên trả RAM Sorted Set (~9–10&times; List) cho một hàng đợi FIFO đơn giản, hay gọi <code>LPOS</code> trên List dài. Nhìn thấu Geo là Sorted Set cho phép bạn dùng thẳng <code>ZREM</code> dọn thiết bị cũ dựa trên chỉ mục đồng hành ghi thời điểm thấy lần cuối.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 5: 05-choose-and-geo.mjs
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseStructure(req) {
  if (req.needsAckAndReplay) return 'stream';
  if (req.exactCountNotNeeded &amp;&amp; req.scaleMillions) return 'hll';
  if (req.objectFieldUpdates) return 'hash';
  if (req.needsOrderOrRangeOrRank) return 'zset';
  if (req.needsMembershipOrAlgebra) return 'set';
  return 'list';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===');
    const N = 30000;
    const chunk = 2000;
    for (let start = 0; start &lt; N; start += chunk) {
      const pipe = redis.pipeline();
      const end = Math.min(start + chunk, N);
      for (let i = start; i &lt; end; i++) {
        const m = &#96;evt:&#36;{i}&#96;;
        pipe.rpush('ev:list', m);
        pipe.sadd('ev:set', m);
        pipe.zadd('ev:zset', 1765000000 + i, m);
      }
      await pipe.exec();
    }

    const stats = {};
    for (const k of ['ev:list', 'ev:set', 'ev:zset']) {
      const enc = await redis.call('OBJECT', 'ENCODING', k);
      const mem = Number(await redis.call('MEMORY', 'USAGE', k));
      stats[k] = { enc, mem, perItem: mem / N };
    }
    const base = stats['ev:list'].mem;
    for (const k of ['ev:list', 'ev:set', 'ev:zset']) {
      const s = stats[k];
      console.log(&#96;&#36;{k.padEnd(8)} encoding=&#36;{s.enc.padEnd(10)} mem=&#36;{String(s.mem).padStart(7)} B (&#36;{s.perItem.toFixed(1).padStart(5)} B/item | &#36;{(s.mem / base).toFixed(1)}x list)&#96;);
    }

    console.log('&#92;n=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===');
    const rounds = 1000;
    async function benchPipeline(enqueue) {
      const pipe = redis.pipeline();
      for (let i = 0; i &lt; rounds; i++) enqueue(pipe);
      const t0 = performance.now();
      await pipe.exec();
      return performance.now() - t0;
    }
    const msSismember = await benchPipeline((p) =&gt; p.sismember('ev:set', 'evt:29999'));
    const msZscore = await benchPipeline((p) =&gt; p.zscore('ev:zset', 'evt:29999'));
    const msZrank = await benchPipeline((p) =&gt; p.zrank('ev:zset', 'evt:29999'));
    const msLpos = await benchPipeline((p) =&gt; p.call('LPOS', 'ev:list', 'evt:29999'));
    const ratio = (msLpos / Math.max(msSismember, 0.001)).toFixed(1);
    console.log(&#96;Total for &#36;{rounds} pipelined calls: SISMEMBER=&#36;{msSismember.toFixed(2)}ms | ZSCORE=&#36;{msZscore.toFixed(2)}ms | ZRANK=&#36;{msZrank.toFixed(2)}ms | LPOS(O(N))=&#36;{msLpos.toFixed(2)}ms (&#36;{ratio}x SISMEMBER)&#96;);

    console.log('&#92;n=== Step 3: Decision matrix — choose by the question you ask ===');
    const cases = [
      { name: 'Capped activity log (duplicates ok)', req: { needsDuplicatesOrFifo: true }, expected: 'list' },
      { name: 'Room tag filter &amp; role membership', req: { needsMembershipOrAlgebra: true }, expected: 'set' },
      { name: 'Top rooms &amp; delayed return reminders', req: { needsOrderOrRangeOrRank: true }, expected: 'zset' },
      { name: 'Job queue needing ACK, retry &amp; DLQ', req: { needsAckAndReplay: true }, expected: 'stream' },
      { name: 'Unique visitors across 10M IPs (~1% err)', req: { exactCountNotNeeded: true, scaleMillions: true }, expected: 'hll' },
      { name: 'Room profile with per-field updates', req: { objectFieldUpdates: true }, expected: 'hash' },
    ];
    let allMatched = true;
    for (const c of cases) {
      const got = chooseStructure(c.req);
      const ok = got === c.expected;
      if (!ok) allMatched = false;
      console.log(&#96;- &#36;{c.name.padEnd(42)} -&gt; &#36;{got.padEnd(6)} (ok=&#36;{ok})&#96;);
    }
    console.log(&#96;Decision matrix allMatched=&#36;{allMatched}&#96;);

    console.log('&#92;n=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===');
    await redis.geoadd(
      'labflow:campuses',
      105.8542, 21.0285, 'hanoi',
      108.2208, 16.0678, 'danang',
      106.6822, 10.7626, 'hcmc',
    );
    const geoType = await redis.type('labflow:campuses');
    const geoEnc = await redis.call('OBJECT', 'ENCODING', 'labflow:campuses');
    const rawGeohash = await redis.zscore('labflow:campuses', 'hanoi');
    const distHnDn = await redis.geodist('labflow:campuses', 'hanoi', 'danang', 'km');
    const box900 = await redis.call('GEOSEARCH', 'labflow:campuses', 'FROMMEMBER', 'hanoi', 'BYBOX', 900, 900, 'km', 'ASC');
    const box1400 = await redis.call('GEOSEARCH', 'labflow:campuses', 'FROMMEMBER', 'hanoi', 'BYBOX', 1400, 1400, 'km', 'ASC');
    const radius700 = await redis.call('GEOSEARCH', 'labflow:campuses', 'FROMMEMBER', 'hanoi', 'BYRADIUS', 700, 'km', 'ASC', 'WITHDIST');
    console.log(&#96;TYPE=&#36;{geoType} ENCODING=&#36;{geoEnc} ZSCORE(hanoi)=&#36;{rawGeohash} (&lt; 2^53: &#36;{Number(rawGeohash) &lt; 2 ** 53})&#96;);
    console.log(&#96;GEODIST hanoi&lt;-&gt;danang=&#36;{distHnDn} km&#96;);
    console.log(&#96;BYBOX 900x900 (half-height=450km &lt; ~551km N-S): &#36;{JSON.stringify(box900)} | BYBOX 1400x1400 (half=700km): &#36;{JSON.stringify(box1400)}&#96;);
    console.log(&#96;BYRADIUS 700km WITHDIST: &#36;{JSON.stringify(radius700)}&#96;);

    console.log('&#92;n=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===');
    const now = 1765000000000;
    await redis.geoadd(
      'labflow:geo:carts',
      105.5252, 21.0124, 'cart:01',
      105.5260, 21.0130, 'cart:02',
      105.5270, 21.0135, 'cart:03',
    );
    await redis.zadd(
      'labflow:geo:carts:seen',
      now - 600000, 'cart:01', // mất tín hiệu 10 phút trước
      now - 420000, 'cart:02', // mất tín hiệu 7 phút trước
      now - 30000, 'cart:03',  // mới báo 30 giây trước
    );
    const cutoff = now - 300000; // quá 5 phút thì dọn
    const stale = await redis.call('ZRANGE', 'labflow:geo:carts:seen', '-inf', cutoff, 'BYSCORE');
    if (stale.length &gt; 0) {
      await redis.pipeline()
        .zrem('labflow:geo:carts', ...stale)
        .zrem('labflow:geo:carts:seen', ...stale)
        .exec();
    }
    const remainingGeo = await redis.zrange('labflow:geo:carts', 0, -1);
    console.log(&#96;Evicted stale=&#36;{JSON.stringify(stale)} | Remaining active carts=&#36;{JSON.stringify(remainingGeo)} (ZCARD=&#36;{remainingGeo.length})&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Same 30,000 events across List, Set, Sorted Set (1 : 5 : 9 RAM proof) ===
ev:list  encoding=quicklist  mem= 294282 B (  9.8 B/item | 1.0x list)
ev:set   encoding=hashtable  mem=1462232 B ( 48.7 B/item | 5.0x list)
ev:zset  encoding=skiplist   mem=2854920 B ( 95.2 B/item | 9.7x list)

=== Step 2: O(1) &amp; O(log N) vs the O(N) LPOS trap on 30,000 items ===
Total for 1000 pipelined calls: SISMEMBER=3.72ms | ZSCORE=1.70ms | ZRANK=3.34ms | LPOS(O(N))=394.05ms (105.8x SISMEMBER)

=== Step 3: Decision matrix — choose by the question you ask ===
- Capped activity log (duplicates ok)        -&gt; list   (ok=true)
- Room tag filter &amp; role membership          -&gt; set    (ok=true)
- Top rooms &amp; delayed return reminders       -&gt; zset   (ok=true)
- Job queue needing ACK, retry &amp; DLQ         -&gt; stream (ok=true)
- Unique visitors across 10M IPs (~1% err)   -&gt; hll    (ok=true)
- Room profile with per-field updates        -&gt; hash   (ok=true)
Decision matrix allMatched=true

=== Step 4: Geo bonus — a sorted set in disguise + BYRADIUS vs BYBOX half-side trap ===
TYPE=zset ENCODING=listpack ZSCORE(hanoi)=3973593206939046 (&lt; 2^53: true)
GEODIST hanoi&lt;-&gt;danang=605.5281 km
BYBOX 900x900 (half-height=450km &lt; ~551km N-S): ["hanoi"] | BYBOX 1400x1400 (half=700km): ["hanoi","danang"]
BYRADIUS 700km WITHDIST: [["hanoi","0.0000"],["danang","605.5281"]]

=== Step 5: Evicting stale Geo devices via companion last-seen sorted set ===
Evicted stale=["cart:01","cart:02"] | Remaining active carts=["cart:03"] (ZCARD=1)</div>

<h4>Lời giải 6 — <code>06-mystery-pr-audit-fixed.mjs</code></h4>
<p><strong>Vì sao chọn cách này:</strong> Bốn nhóm lỗi âm thầm trong PR tương ứng bốn bất biến sống còn của Chương 4: <code>LMOVE</code> + <code>LTRIM</code> để an toàn trước sập và chặn trần RAM List, <code>EXPIRE</code> trong pipeline cho khoá tạm <code>SINTERSTORE</code> (còn <code>SMEMBERS</code> trên tập giao 1 phòng thì không phải lỗi), điểm <code>0</code> đồng nhất + ID trong member cho sorted set, và <code>BYRADIUS</code> cho khoảng cách tròn của Geo.</p>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 6: 06-mystery-pr-audit-fixed.mjs
// Đã vá đủ 4 nhóm lỗi âm thầm trong PR:
//   (1) List (hàng đợi + feed): dùng LMOVE sang pr:processing:w1 thay LPOP + LPUSH &amp; LTRIM 0 99 trong pipeline
//   (2) Set (khoá tạm): đặt EXPIRE 60 ngay sau SINTERSTORE trong pipeline (hết rò khoá tạm; tập kết quả 1 phần tử dùng SMEMBERS không phải lỗi)
//   (3) Sorted Set (dữ liệu BYLEX + ID 64-bit): ép score=0 cho mọi mục BYLEX + đưa ID 64-bit vào member (timestamp ms vào score)
//   (4) Geo (BYBOX): dùng BYRADIUS 700 km thay cho BYBOX 900x900 (hộp cao 900 km có nửa cạnh 450 km &lt; ~551 km lệch bắc–nam Hà Nội–Đà Nẵng)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function dispatchAndSearchFixed(redis) {
  // Fix 1: Hàng đợi tin cậy LMOVE + dòng có trần 100 phần tử trong pipeline
  await redis.rpush('pr:queue:lending', 'loan:1', 'loan:2');
  const job = await redis.lmove('pr:queue:lending', 'pr:processing:w1', 'LEFT', 'RIGHT');
  const feedPipe = redis.pipeline();
  for (let i = 1; i &lt;= 180; i++) {
    feedPipe.lpush('pr:feed:lab', &#96;ev:&#36;{i}&#96;);
    feedPipe.ltrim('pr:feed:lab', 0, 99);
  }
  await feedPipe.exec();

  // Fix 2: SINTERSTORE kèm EXPIRE 60 trong pipeline để tránh rò khoá tạm
  await redis.sadd('pr:tag:hdmi', 'room:A101', 'room:B201');
  await redis.sadd('pr:tag:mic', 'room:A101', 'room:C301');
  await redis.pipeline()
    .sinterstore('pr:tmp:eligible', 'pr:tag:hdmi', 'pr:tag:mic')
    .expire('pr:tmp:eligible', 60)
    .exec();
  // Tập kết quả ở đây rất nhỏ (1 phòng) nên SMEMBERS ổn; chỉ cần SSCAN nếu tập giao có thể lớn
  const eligible = await redis.smembers('pr:tmp:eligible');

  // Fix 3: Mọi mục gợi ý đều score=0 + ID 64-bit nằm ở member, mốc ms nằm ở score
  await redis.zadd('pr:ac:rooms', 0, 'phong a101', 0, 'phong a102', 0, 'phong b201');
  const upper = Buffer.concat([Buffer.from('[phong a', 'utf8'), Buffer.from([0xff])]);
  const suggestions = await redis.call('ZRANGE', 'pr:ac:rooms', '[phong a', upper, 'BYLEX');
  await redis.zadd('pr:orders', 1765000000123, '9007199254740993');

  // Fix 4: Dùng BYRADIUS 700 km (đúng ý định bán kính tìm kiếm, trả cả hanoi và danang)
  await redis.geoadd('pr:sites', 105.8542, 21.0285, 'hanoi', 108.2208, 16.0678, 'danang');
  const nearby = await redis.call('GEOSEARCH', 'pr:sites', 'FROMMEMBER', 'hanoi', 'BYRADIUS', 700, 'km', 'ASC');

  return { job, eligible, suggestions, nearby };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await dispatchAndSearchFixed(redis);
    const inFlight = await redis.lrange('pr:processing:w1', 0, -1);
    const feedLen = await redis.llen('pr:feed:lab');
    const tmpTtl = await redis.ttl('pr:tmp:eligible');
    const exactOrders = await redis.zrange('pr:orders', 0, -1);
    console.log(&#96;Fixed output: &#36;{JSON.stringify(res)}&#96;);
    console.log(&#96;Post-check: inFlight=&#36;{JSON.stringify(inFlight)} feedLen=&#36;{feedLen} tmpTtl=&#36;{tmpTtl}s exactOrders=&#36;{JSON.stringify(exactOrders)}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">Fixed output: {"job":"loan:1","eligible":["room:A101"],"suggestions":["phong a101","phong a102"],"nearby":["hanoi","danang"]}
Post-check: inFlight=["loan:1"] feedLen=100 tmpTtl=60s exactOrders=["9007199254740993"]</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Thêm bộ đếm thử lại + hàng đợi thư chết (dead-letter list) cho sweeper ở Nhiệm vụ 1:</strong> Lưu số lần thử lại của từng mã việc; nếu sweeper phải cứu cùng một việc từ <code>processing:w1</code> quá 3 lần, hãy dùng <code>LMOVE</code> đẩy nó sang <code>labflow:q:dead-letter</code> thay vì đẩy lại vòng lặp vô tận. <em>Đạt khi:</em> một việc lỗi độc hại thất bại 3 lần rồi nằm gọn trong <code>labflow:q:dead-letter</code> mà không làm nghẽn các việc lành mạnh khác.</li>
  <li><strong>Đóng kín khe hở <code>ZREM</code> &rarr; <code>RPUSH</code> ở Nhiệm vụ 4:</strong> Ở Bước 1 Nhiệm vụ 4, nếu Node sập đúng sau <code>ZREM</code> và trước <code>RPUSH</code> thì nhắc nhở bị mất. Hãy đi trước một bước sang <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7 (Lua)</a> bằng cách viết một script <code>EVAL</code> 6 dòng vừa đọc việc tới hạn, vừa <code>ZREM</code>, vừa <code>RPUSH</code> trong đúng một bước nguyên tử phía máy chủ. <em>Đạt khi:</em> 10 worker song song gọi script và chuyển toàn bộ việc tới hạn không còn khe hở sập giữa chừng.</li>
  <li><strong>Lá chắn tải cho Geo nhiều cảm biến:</strong> Nạp 50.000 cảm biến IoT giả lập khắp Việt Nam vào một khoá Geo rồi so thời gian <code>GEOSEARCH … BYRADIUS 500 km COUNT 10</code> với <code>BYRADIUS 500 km COUNT 10 ANY</code>. Giải thích vì sao <code>COUNT</code> không kèm <code>ANY</code> vẫn phải tính và sắp xếp toàn bộ điểm trong bán kính trước khi cắt còn 10! <em>Đạt khi:</em> bạn in ra cả hai độ trễ và xác nhận <code>ANY</code> nhanh hơn hẳn đổi lại không còn thứ tự gần-tới-xa.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở vị trí backend (Node.js/Express, NestJS hay Spring Boot), các cấu trúc Chương 4 xuất hiện trong hầu hết ticket thiết kế hệ thống: hàng đợi việc nền, bảng xếp hạng thời gian thực, cache phân quyền RBAC, lọc đa thẻ sản phẩm/phòng, bộ hẹn giờ gửi lại webhook, và tìm tài xế/chi nhánh lân cận. Người phỏng vấn rất thích hỏi xoáy những cạnh sắc bạn vừa tự tay xử lý:</p>
<ul>
  <li><strong>Câu phỏng vấn 1: "Vì sao không dùng Redis List với <code>LPOP</code> làm hàng đợi việc production, và điều gì xảy ra nếu gọi <code>BLPOP</code> trên kết nối Redis dùng chung của Express?"</strong><br><em>Trả lời mẫu:</em> <code>LPOP</code> xoá việc khỏi Redis trước khi worker chạy xong, nên worker sập là mất việc vĩnh viễn; <code>BLMOVE</code> sang list xử lý riêng của từng worker kèm bộ quét tránh được mất việc âm thầm, nhưng khi đã cần xác nhận (ACK), thử lại và thư chết thì nên dùng Redis Streams hoặc BullMQ. Gọi <code>BLPOP</code> trên kết nối dùng chung của Express sẽ bắt cóc luôn socket TCP đó suốt thời gian chờ, khiến mọi HTTP request khác phải xếp hàng tắc phía sau — bên tiêu thụ chặn bắt buộc dùng kết nối riêng.</li>
  <li><strong>Câu phỏng vấn 2: "Làm sao Sorted Set vừa trả lời <code>ZSCORE</code> trong <code>O(1)</code> vừa trả lời <code>ZREVRANK</code> trong <code>O(log N)</code>, và cái bẫy lớn nhất với điểm số (score) là gì?"</strong><br><em>Trả lời mẫu:</em> Bên trong (khi vượt ngưỡng <code>listpack</code> nhỏ), Redis duy trì song song hai cấu trúc: một bảng băm ánh xạ <code>member &rarr; score</code> cho phép tra <code>O(1)</code> và một skip list xếp theo <code>(score, member)</code> có lưu nhịp nhảy tầng (span) cho phép tính hạng và cắt khoảng trong <code>O(log N)</code>. Cái bẫy lớn nhất là điểm số dùng số thực <code>double</code> IEEE-754, chỉ chính xác với số nguyên tới <code>2^53</code> — lưu ID snowflake 64-bit hay mốc nano giây sẽ bị làm tròn âm thầm không lỗi, còn tiền tệ thập phân sẽ trôi dạt sau nhiều lần <code>ZINCRBY</code>.</li>
  <li><strong>Câu phỏng vấn 3: "Bạn thiết kế bộ hẹn giờ chạy việc phân tán hoặc tính năng tìm tài xế gần nhất trên Redis thế nào để không bị rò RAM?"</strong><br><em>Trả lời mẫu:</em> Với bộ hẹn giờ, lưu <code>runAtMs</code> làm score trong Sorted Set, thăm dò việc tới hạn bằng <code>ZRANGE … -inf now BYSCORE LIMIT</code>, nhận việc nguyên tử bằng <code>ZREM === 1</code> (hoặc script Lua đẩy thẳng sang hàng đợi) để nhiều worker không chạy trùng. Với tài xế gần nhất, <code>GEOADD</code> lưu geohash 52 bit trong một Sorted Set vốn không có TTL theo phần tử — nên ghép thêm một Sorted Set đồng hành ghi thời điểm báo nhịp tim cuối rồi định kỳ quét <code>ZRANGE … BYSCORE</code> và <code>ZREM</code> sạch ở cả hai khoá.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">quicklist / listpack (danh sách nhanh / khối gói gọn)</span><span class="v">Kiểu mã hoá bên trong của List: các khối bộ nhớ phẳng nối với nhau giúp đẩy/lấy hai đầu luôn <code>O(1)</code>.</span></div>
  <div class="kv"><span class="k">BLPOP / BLMOVE (lấy ra / chuyển kiểu chặn)</span><span class="v">Lệnh chặn chỉ đỗ socket của người gọi (không đỗ máy chủ) và chuyển việc nguyên tử sang list xử lý riêng của worker.</span></div>
  <div class="kv"><span class="k">intset / listpack / hashtable (tập nguyên / gói gọn / bảng băm)</span><span class="v">Ba kiểu mã hoá của Set; chuyển kiểu tự động một chiều, nâng RAM từ ~2–8 B/mục lên ~50–90 B/mục.</span></div>
  <div class="kv"><span class="k">SSCAN / SINTERCARD LIMIT (duyệt con trỏ / đếm giao dừng sớm)</span><span class="v">Cách duyệt Set không chặn máy chủ và đếm giao thoát sớm (Redis 7.0+) thay cho các lệnh <code>O(N)</code>.</span></div>
  <div class="kv"><span class="k">Skip list + Hash table (danh sách nhảy + bảng băm)</span><span class="v">Cấu trúc kép trong Sorted Set cho <code>ZSCORE</code> <code>O(1)</code> và hạng/khoảng <code>O(log N)</code>, bằng điểm xếp theo chuỗi byte phần tử.</span></div>
  <div class="kv"><span class="k">ZADD GT CH (cập nhật lớn hơn &amp; đếm thay đổi)</span><span class="v">Cờ phía máy chủ (6.2+) chỉ ghi khi điểm mới lớn hơn và báo có đổi thật hay không, triệt tiêu cuộc đua đọc-so-ghi.</span></div>
  <div class="kv"><span class="k">Giới hạn 2^53 (IEEE-754 double)</span><span class="v">Số nguyên chính xác tối đa trong điểm số Sorted Set: an toàn cho mốc mili giây, nguy hiểm cho ID snowflake 64-bit.</span></div>
  <div class="kv"><span class="k">Geohash 52-bit / GEOSEARCH (băm toạ độ / tìm kiếm vị trí)</span><span class="v">Kinh độ và vĩ độ bện bit thành điểm số trong Sorted Set để truy vấn lân cận hình tròn <code>BYRADIUS</code> và hình chữ nhật <code>BYBOX width height</code> (kiểm riêng từng trục theo nửa chiều rộng và nửa chiều cao).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giữ List ở đúng hai đầu <code>O(1)</code> (<code>LPUSH</code>/<code>RPUSH</code>/<code>BLMOVE</code> + <code>LTRIM</code> trong pipeline), tách kết nối riêng cho bên tiêu thụ chặn, ghép list xử lý với mốc hạn lease để quét an toàn, và tránh quét List lớn bằng <code>LREM</code>, <code>LPOS</code> hay <code>LRANGE 0 -1</code>.</li>
  <li>Dùng Set cho kiểm tra thành viên <code>O(1)</code> và đại số tập hợp trên máy chủ (<code>SISMEMBER</code>, <code>SMISMEMBER</code>, <code>SINTER</code>, <code>SINTERCARD … LIMIT 1</code>), duyệt tập lớn bằng <code>SSCAN</code>, luôn đặt <code>EXPIRE</code> cho khoá <code>*STORE</code>, và đổi chống trùng theo thời gian sang khoá từng sự kiện có TTL.</li>
  <li>Dùng <code>ZADD GT CH</code> để cập nhật điểm cao không đua, <code>ZRANGE</code> hợp nhất cho mọi lát cắt hạng/điểm/chữ, lưu tiền bằng số nguyên xu/VND, và giữ ID 64-bit ở phần tử thay vì điểm số.</li>
  <li>Tái sử dụng Sorted Set gọn gàng cho cả 5 khuôn mẫu: bảng xếp hạng, bộ hẹn giờ <code>ZREM === 1</code>, cửa sổ trượt thành viên duy nhất có TTL, chỉ mục phụ, và gợi ý gõ <code>BYLEX</code> chuẩn hoá có chốt <code>score === 0</code> cùng đầu mút byte <code>0xFF</code>.</li>
  <li>Chọn cấu trúc theo câu hỏi cần trả lời đồng thời nhớ tỉ lệ RAM ~<code>1 : 5 : 9</code> (List : Set : Sorted Set), và nhớ Geo chính là Sorted Set cần <code>BYRADIUS</code> cho bán kính hình tròn (còn <code>BYBOX width height</code> là hình chữ nhật kiểm riêng từng trục theo <code>width/2</code> và <code>height/2</code>) kèm sorted set đồng hành để dọn thiết bị cũ.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types Documentation</span><span class="lc-sub">Tài liệu chính thức về List, Set, Sorted Set, Geo, mã hoá bộ nhớ và các khuôn mẫu chuẩn.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Commands Reference</span><span class="lc-sub">Tra cứu cú pháp, độ phức tạp Big-O và cờ phiên bản cho BLMOVE, SINTERCARD, ZADD GT, ZRANGE và GEOSEARCH.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">ioredis Official Repository</span><span class="lc-sub">Tài liệu thư viện Node.js cho pipeline, kết nối chặn riêng, tham số Buffer và gọi lệnh gốc qua redis.call().</span></span>
</a>
</div>
`,
};
