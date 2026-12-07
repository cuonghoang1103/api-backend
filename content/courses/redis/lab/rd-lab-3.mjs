/**
 * redis — 🧪 Lab 3 — LabFlow strings, counters, bitmaps, HyperLogLog & rate limiters / 🧪 Lab 3 — Chuỗi, bộ đếm, bitmap, HyperLogLog và giới hạn tần suất cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-3.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-3/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 3 — LabFlow strings, counters, bitmaps, HyperLogLog & rate limiters|||🧪 Lab 3 — Chuỗi, bộ đếm, bitmap, HyperLogLog và giới hạn tần suất cho LabFlow",
  slug: "rd-lab-3",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 5 bài toán thực chiến chương 3 trên Redis thật và ioredis: soi 3 kiểu mã hoá chuỗi và vá lỗi phình APPEND/4 MB blob, sửa race bộ đếm và lỗi số thực INCRBYFLOAT, chặn bom RAM bitmap ID thưa và đo 200k sinh viên, dựng phân tích HyperLogLog 100k UUID, và cài đủ 4 thuật toán giới hạn tần suất.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lab 3 · Strings, Counters, Bitmaps, HyperLogLog &amp; Rate Limiting</span>
<h2>Build LabFlow's telemetry, analytics, and rate-limit shield on Redis</h2>
<p class="lead">Right before mid-semester rush week, LabFlow's staging load test exposes five painful surprises inside Redis's "simplest" data type: a 4 MB floor-plan string stalls every other API call, room view counters drop 98% of increments under concurrency while deposit balances drift with floats, one sparse student ID blows 10 MB of RAM on a single bit, visitor sets eat megabytes per page, and the naive login rate limiter lets 40 requests slip past a limit of 20. In this lab you reproduce every failure on a real local Redis server and engineer the production fixes from scratch.</p>

<h3>🎬 Scenario</h3>
<p>After fixing LabFlow's execution model in <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> and taming its keyspace and TTL leaks in <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, your team prepares <strong>LabFlow</strong> (the SWP391 campus lab-room booking, IoT equipment lending, and AI assistant platform) for mid-semester peak traffic on a single 6 GB RAM VPS. Staging load tests drop five urgent tickets on your desk:</p>
<ul>
  <li><strong>Latency spikes, bloated buffers &amp; lost JSON fields:</strong> Someone cached a 4 MB floor-plan image directly in a Redis string, slowing concurrent healthchecks by over 10&times;; sensor logs built with <code>APPEND</code> waste nearly 2&times; RAM; concurrent room JSON updates overwrite each other silently; and an unchecked <code>SETRANGE</code> offset lets any user allocate megabytes of zeros (<a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">Lesson 3.1</a>).</li>
  <li><strong>Broken counters, float deposit drift &amp; immortal buckets:</strong> Room view counters use <code>GET</code> + <code>SET</code> and lose almost all increments under 50 concurrent requests; equipment deposit balances tracked with <code>INCRBYFLOAT</code> show floating-point drift; and per-minute view buckets leak permanent keys whenever a worker crashes between <code>INCR</code> and <code>EXPIRE</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Lesson 3.2</a>).</li>
  <li><strong>10 MB for one student &amp; off-by-8 dashboard counts:</strong> Daily attendance passed a sparse <code>80,000,000</code> ID straight into <code>SETBIT</code>, allocating 10 MB for a single bit; meanwhile, a dashboard calling <code>BITCOUNT key 0 150</code> accidentally counted bytes (bits 0–1,207) instead of bits (<a href="/courses/redis/learn?lessonSlug=rd-3-3-bitmap">Lesson 3.3</a>).</li>
  <li><strong>Expensive unique-visitor analytics:</strong> Public room pages receive anonymous visitors identified by UUID cookies (not dense integers, so bitmaps do not fit). Keeping Redis Sets per page per day consumes megabytes per dimension (<a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Lesson 3.4</a>).</li>
  <li><strong>Porous rate limiter &amp; campus Wi-Fi lockouts:</strong> The login and AI assistant rate limiter checks <code>GET</code> before <code>INCR</code> (letting 40 parallel requests beat a limit of 20), allows a 2&times; burst across the minute boundary, and keys solely by IP — so one student polling <code>/api/health</code> blocks everyone else behind the campus NAT (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Lesson 3.5</a>).</li>
</ul>
<p><strong>Estimated time:</strong> 75–105 minutes. This lab drills every lesson of Chapter 3: <a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">3.1 Strings &amp; encodings</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">3.2 Atomic counters</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-3-bitmap">3.3 Bitmaps</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">3.4 HyperLogLog</a>, and <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">3.5 Four rate limiters</a>.</p>

<div class="callout ok"><p><strong>Everyday analogy — four tools hiding inside one roll of paper tape.</strong> A Redis <strong>String</strong> is like a strip of paper tape: short notes fit straight on the box label (<code>embstr</code>, up to 44 bytes), longer notes need a separate roll (<code>raw</code>), and small integers are written directly as a number without unrolling tape at all (<code>int</code>). An <strong>atomic counter</strong> (<code>INCR</code>) is a single-lane mechanical clicker at a stadium gate — people pass one by one, so two clerks can never write over each other's count. A <strong>Bitmap</strong> is a numbered attendance grid (seats <code>0, 1, 2…</code>) where each student gets one tiny checkbox (1 bit) — brilliant when seats are tightly packed, catastrophic if someone asks for seat <code>80,000,000</code> and forces you to buy 10 MB of blank paper just to tick one box. <strong>HyperLogLog</strong> is guessing how many people flipped coins by recording only the <em>longest streak of leading heads</em> across 16,384 buckets: 12 KB of notepad tracks a billion unique visitors with ~0.81% standard error, at the cost of never remembering any individual name. And a <strong>Token Bucket</strong> is a water jug refilling drop by drop every second: idle users save up a full jug for an intentional short burst, and an empty jug tells them the exact <code>Retry-After</code> time until the next drop.</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> cuongthai.com runs Cloudflare &rarr; nginx &rarr; Docker Compose on a single 6 GB RAM VPS (Next.js + Express + PostgreSQL + Redis). Large images and videos live on <strong>Cloudflare R2</strong> instead of VPS RAM or Redis strings — the exact architectural rule behind Task 1's 4 MB blob latency test. Likewise, cuongthai.com's AI spam shield enforces per-minute, per-day, and per-IP question limits behind Cloudflare and nginx — making scoped rate-limit keys and proper <code>trust proxy</code> configuration (Task 5) essential in real production.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Strings (3.1)</span><span class="lz-v"><code>int</code> / <code>embstr</code> (&le;44 B) / <code>raw</code> + modern <code>SET</code> flags + clamped <code>SETRANGE</code> + <code>APPEND</code> compaction + R2 URL cache</span></div>
  <div class="lz-layer"><span class="lz-k">Counters (3.2)</span><span class="lz-v">Atomic <code>INCR</code> family + integer minor units (no <code>INCRBYFLOAT</code> money) + time buckets with <code>EXPIRE … NX</code> + <code>MGET</code></span></div>
  <div class="lz-layer"><span class="lz-k">Bitmaps (3.3)</span><span class="lz-v">Offset guard + dense ID map + 200k RAM proof + <code>BITCOUNT … BIT</code> (7.0+) + <code>BITPOS</code> + <code>BITFIELD SAT</code> + <code>BITOP</code></span></div>
  <div class="lz-layer"><span class="lz-k">HyperLogLog (3.4)</span><span class="lz-v"><code>PFADD</code> / <code>PFCOUNT</code> / <code>PFMERGE</code> + 100k UUID proof (~12 KB) + sparse&rarr;dense transition + exactness policy guard</span></div>
  <div class="lz-layer"><span class="lz-k">Rate Limiters (3.5)</span><span class="lz-v">Atomic Fixed Window + Weighted Sliding Approx + Lua Sliding Log + Lua Token Bucket + scoped keys &amp; <code>RateLimit-*</code> headers</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can say:</p>
<ul>
  <li>I can predict and verify Redis string encodings (<code>int</code>, <code>embstr</code> at 44 B, <code>raw</code> at 45 B, one-way promotion), use modern atomic <code>SET</code> flags (<code>EX</code>, <code>NX</code>, <code>XX</code>, <code>KEEPTTL</code>, <code>GET</code>), clamp <code>SETRANGE</code> offsets, compact <code>APPEND</code> SDS over-allocation, and keep large blobs out of Redis.</li>
  <li>I can prove and eliminate read-modify-write lost updates with <code>INCR</code>, use the full <code>INCR</code> family safely, store money in integer minor units instead of <code>INCRBYFLOAT</code>, and build self-healing time-windowed counters with <code>EXPIRE … NX</code> and <code>MGET</code>.</li>
  <li>I can block sparse-ID bitmap memory bombs using offset guards and dense ID maps, measure bitmap vs Set RAM savings, avoid the <code>BITCOUNT</code> byte-vs-bit trap, allocate free slots with <code>BITPOS</code>, enforce saturating quotas with <code>BITFIELD</code>, and compute retention/reach/churn via <code>BITOP</code>.</li>
  <li>I can benchmark HyperLogLog against Set on 100,000 UUIDs, observe sparse-to-dense growth, build multi-dimensional daily/sitewide rollups with <code>PFCOUNT</code>, and reject HLL whenever exactness, member listing, or deletion is required.</li>
  <li>I can implement and choose between all four production rate-limiting algorithms (atomic fixed window, weighted sliding window, Lua sliding window log, Lua token bucket), design non-starving scoped keys, and return standard <code>RateLimit-*</code> and <code>Retry-After</code> headers.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All four incident scripts (<code>01-string-audit-buggy.mjs</code>, <code>02-counters-buggy.mjs</code>, <code>03-bitmap-buggy.mjs</code>, <code>05-ratelimit-buggy.mjs</code>) clearly reproduce the broken behaviors; all six solution/audit scripts exit with code 0 against your local Redis; Task 1 verifies <code>int</code>/<code>embstr</code>/<code>raw</code> + one-way promotion, blocks offset <code>5000000</code>, saves memory after <code>compactAppendedString</code> using <code>KEEPTTL</code>, preserves both fields via <code>HSET</code>, and drops concurrent PING latency by caching an R2 URL; Task 2 reaches exact <code>Actual=2000</code>, exact <code>0</code> cent refund, and <code>keys === expires</code>; Task 3 blocks offset <code>80000000</code>, shows Set uses &gt;100&times; more RAM than Bitmap on 200k IDs, distinguishes <code>BITCOUNT</code> byte (<code>2</code>) vs <code>BIT</code> (<code>1</code>), allocates locker <code>#3</code>, saturates quota at <code>255</code>, and computes <code>AND=1 / OR=3 / XOR=1</code>; Task 4 shows HLL uses &gt;100&times; less RAM than Set on 100k UUIDs with relative error &lt;2.5%, transitions sparse&rarr;dense (<code>STRLEN=12304</code>), passes determinism (<code>identical=true</code>), and classifies all 4 use cases accurately; Task 5 blocks all race leaks (exact <code>20/20</code>), kills the 2&times; boundary burst (<code>allowed=false</code>), enforces exact <code>5/30</code> in Lua log, returns <code>retryAfterMs=500</code> in Lua token bucket, and isolates students/routes behind campus NAT; and Task 6 independently diagnoses every hidden bug in <code>allowBookingPr</code> with live Redis measurements before verifying the atomic fix.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (authoring outputs below ran on macOS arm64, Node v26.8.1, Redis 8.2.2 — exact millisecond timings, <code>MEMORY USAGE</code> byte counts, and <code>INCRBYFLOAT</code> decimal formatting differ across CPU/OS and Redis 7.4 vs 8.x), <code>redis-cli</code>, and Redis 7.4+ or 8.x.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start a local Redis 7.4+ container bound strictly to 127.0.0.1</span>
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

<span class="tok-comment"># Verify version (&gt;= 7.4) and connectivity</span>
redis-cli INFO server | grep redis_version
redis-cli PING

<span class="tok-comment"># 2. Create the lab workspace and install ioredis</span>
mkdir -p lab-redis-ch3 &amp;&amp; cd lab-redis-ch3
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports &amp; outputs:</em> Every script defaults to <code>127.0.0.1:6379</code> (overridable via <code>REDIS_PORT</code>). All <code>.out</code> blocks below were captured verbatim from real runs against temporary Redis 8.2.2 servers on isolated local ports; on your machine run <code>redis-cli</code> without <code>-p</code> against port <code>6379</code>.</p>

<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch3/
├── package.json                  ("type": "module", dependency: "ioredis")
├── 01-string-audit-buggy.mjs     (Task 1 incident code — APPEND bloat, lost JSON field, SETRANGE, 4 MB blob)
├── 01-string-audit-fixed.mjs     (Task 1 starter skeleton — TODOs 1–5)
├── 02-counters-buggy.mjs         (Task 2 incident code — GET+SET race, float drift, TTL leak)
├── 02-counters-fixed.mjs         (Task 2 starter skeleton — TODOs 1–4)
├── 03-bitmap-buggy.mjs           (Task 3 incident code — 10 MB sparse ID bomb &amp; BITCOUNT off-by-8)
├── 03-bitmap-fixed.mjs           (Task 3 starter skeleton — TODOs 1–5)
├── 04-hyperloglog-analytics.mjs  (Task 4 starter skeleton — TODOs 1–5)
├── 05-ratelimit-buggy.mjs        (Task 5 incident code — GET-then-INCR race, 2x burst, NAT starvation)
├── 05-ratelimit-fixed.mjs        (Task 5 starter skeleton — TODOs 1–5)
└── 06-mystery-pr-audit.mjs       (Task 6 mystery PR — find hidden bugs, prove with measurements, fix)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch3/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-3 starter kit (10 starter files)
# Run this inside the lab-redis-ch3/ folder you created above

cat &gt; 01-string-audit-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/01-string-audit-buggy.mjs
// Incident code: reproduces 4 string misuse bugs in LabFlow:
// 1) APPEND building a buffer wastes ~2x RAM via SDS over-allocation
// 2) JSON string read-modify-write loses concurrent field updates
// 3) Unbounded SETRANGE offset from user input allocates huge zero-padded memory
// 4) Storing a 4 MB blob in Redis stalls concurrent PING latency on the single thread
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: APPEND SDS over-allocation ===');
    const chunk100 = '0123456789'.repeat(10);
    for (let i = 0; i &lt; 165; i++) {
      await redis.append('labflow:buf:sensor', chunk100);
    }
    const bufLen = await redis.strlen('labflow:buf:sensor');
    const bufMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    const bufEnc = await redis.call('OBJECT', 'ENCODING', 'labflow:buf:sensor');
    console.log(&#96;STRLEN=&#36;{bufLen} MEMORY_USAGE=&#36;{bufMem} ENCODING=&#36;{bufEnc} ratio=&#36;{(bufMem / bufLen).toFixed(2)}x&#96;);

    console.log('&#92;n=== Bug 2: JSON string read-modify-write lost update ===');
    await redis.set('labflow:room:A101:json', JSON.stringify({ room: 'A101', seats: 40, lastSeen: 0, projector: 'off' }));
    // Two concurrent requests read the exact same snapshot before either writes back
    const [raw1, raw2] = await Promise.all([
      redis.get('labflow:room:A101:json'),
      redis.get('labflow:room:A101:json'),
    ]);
    const doc1 = JSON.parse(raw1);
    doc1.lastSeen = 1796540000;
    const doc2 = JSON.parse(raw2);
    doc2.projector = 'on';
    await Promise.all([
      redis.set('labflow:room:A101:json', JSON.stringify(doc1)),
      redis.set('labflow:room:A101:json', JSON.stringify(doc2)),
    ]);
    console.log('Final JSON (lastSeen update was silently lost!):', await redis.get('labflow:room:A101:json'));

    console.log('&#92;n=== Bug 3: Unbounded SETRANGE offset from user input ===');
    const attackerOffset = 5_000_000; // 5 MB zero-padded allocation from a single user parameter
    const newLen = await redis.setrange('labflow:rec:unsafe', attackerOffset, 'x');
    const recMem = await redis.call('MEMORY', 'USAGE', 'labflow:rec:unsafe');
    console.log(&#96;SETRANGE offset=&#36;{attackerOffset} -&gt; STRLEN=&#36;{newLen} MEMORY_USAGE=&#36;{recMem} bytes&#96;);

    console.log('&#92;n=== Bug 4: 4 MB blob in Redis stalls concurrent PINGs ===');
    const blob4MB = 'A'.repeat(4 * 1024 * 1024);
    await redis.set('labflow:floorplan:4mb', blob4MB);
    console.log('Blob STRLEN:', await redis.strlen('labflow:floorplan:4mb'));

    // Measure baseline PING latency when idle
    const idlePings = [];
    for (let i = 0; i &lt; 40; i++) {
      const t0 = performance.now();
      await probe.ping();
      idlePings.push(performance.now() - t0);
    }

    // Now flood 120 GETs of the 4 MB string while probing PING latency concurrently
    let probing = true;
    const busyPings = [];
    const probeLoop = (async () =&gt; {
      while (probing) {
        const t0 = performance.now();
        await probe.ping();
        busyPings.push(performance.now() - t0);
      }
    })();

    for (let i = 0; i &lt; 120; i++) {
      await redis.get('labflow:floorplan:4mb');
    }
    probing = false;
    await probeLoop;

    const avg = (arr) =&gt; (arr.reduce((a, b) =&gt; a + b, 0) / arr.length).toFixed(2);
    const max = (arr) =&gt; Math.max(...arr).toFixed(2);
    console.log(&#96;Idle PING  (&#36;{idlePings.length} samples): avg=&#36;{avg(idlePings)}ms max=&#36;{max(idlePings)}ms&#96;);
    console.log(&#96;Under 4MB GET load (&#36;{busyPings.length} samples): avg=&#36;{avg(busyPings)}ms max=&#36;{max(busyPings)}ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 01-string-audit-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/01-string-audit-fixed.mjs
// Starter skeleton — complete TODO 1–5
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_SETRANGE_OFFSET = 4096;

export async function safeSetRange(redis, key, offset, value) {
  // TODO 3: reject negative, non-integer, or offset &gt; MAX_SETRANGE_OFFSET loudly before calling SETRANGE
  throw new Error('TODO 3: implement safeSetRange');
}

export async function compactAppendedString(redis, key) {
  // TODO 4: read the current string and rewrite it with SET key val KEEPTTL (Redis &gt;= 6.0)
  // to reclaim SDS over-allocation without reading PTTL or drifting the expiration.
  // Warning: GET + SET ... KEEPTTL is not atomic — only compact after writers stop calling APPEND,
  // or wrap in WATCH/MULTI or a Lua script (Chapter 7) so a concurrent APPEND is never overwritten.
  throw new Error('TODO 4: implement compactAppendedString');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Three encodings &amp; 44-byte boundary ===');
    // TODO 1: SET enc:int = "42", enc:emb44 = 44 'x' chars, enc:raw45 = 45 'x' chars,
    // enc:promo = "short text" then APPEND "!". Inspect OBJECT ENCODING and MEMORY USAGE for each.
    throw new Error('TODO 1: inspect int, embstr (44B), raw (45B), and one-way APPEND promotion');

    console.log('&#92;n=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===');
    // TODO 2: demonstrate:
    // - SET lock:room:A101 tok-1 EX 60 NX -&gt; OK, second NX -&gt; null
    // - SET lock:room:A101 tok-2 XX KEEPTTL GET -&gt; returns "tok-1" and keeps TTL &gt; 0
    // - MSETNX k1 v1 k2 v2 when k1 already exists -&gt; 0 (neither written)
    // - unknown option SET k v IDLE 0 -&gt; syntax error

    console.log('&#92;n=== Part C: GETRANGE / clamped SETRANGE ===');
    // Seed: SET log:2026-12-06 'GET /home 200 GET /api 401 POST /login 200'
    // 1) Print GETRANGE 0 12 ("GET /home 200") and GETRANGE -9 -1 ("login 200")
    // 2) Call safeSetRange(redis, 'log:2026-12-06', 10, '404') and print GETRANGE 0 20 ("GET /home 404 GET /ap")
    // 3) Call safeSetRange(redis, 'rec:padded', 10, 'hello') and print STRLEN (15: 10 zero-bytes + 5)
    // 4) Call safeSetRange(redis, 'rec:padded', 5_000_000, 'x') inside try/catch (must throw RangeError)

    console.log('&#92;n=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===');
    // Build 16,500-byte string with 165 APPENDs of 100 bytes, compact it, print before/after STRLEN &amp; MEMORY USAGE

    console.log('&#92;n=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===');
    // TODO 5:
    // 1) Update lastSeen and projector concurrently using HSET on labflow:room:A101:hash (zero lost updates)
    // 2) Cache a tiny Cloudflare R2 URL (~64 bytes) instead of a 4 MB blob, run 120 GETs with concurrent PINGs
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-counters-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/02-counters-buggy.mjs
// Incident code: reproduces 3 counter bugs in LabFlow:
// 1) Read-modify-write GET + SET loses increments under concurrency
// 2) INCRBYFLOAT hides binary representation error on equipment deposit balances
// 3) Setting EXPIRE only when count === 1 leaks immortal keys on crash/race
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-modify-write lost updates (50 workers x 40 bumps = 2000 expected) ===');
    await redis.set('views:room:A101', '0');
    await Promise.all(
      Array.from({ length: 50 }, async () =&gt; {
        for (let i = 0; i &lt; 40; i++) {
          const cur = Number(await redis.get('views:room:A101')) || 0;
          await redis.set('views:room:A101', String(cur + 1));
        }
      })
    );
    const actual = Number(await redis.get('views:room:A101'));
    console.log(&#96;Expected=2000 Actual=&#36;{actual} Lost=&#36;{2000 - actual}&#96;);

    console.log('&#92;n=== Bug 2: INCRBYFLOAT hides floating-point representation error ===');
    await redis.set('deposit:float:SE18042', '0');
    console.log('After +0.1:', await redis.incrbyfloat('deposit:float:SE18042', 0.1));
    console.log('After +0.2:', await redis.incrbyfloat('deposit:float:SE18042', 0.2));
    // Notice subtracting JS 0.1 + 0.2 (0.30000000000000004) yields exact "0" because long double hid the drift!
    console.log('After -0.30000000000000004:', await redis.incrbyfloat('deposit:float:SE18042', -0.30000000000000004));
    // Repeat 0.1 ten times vs integer cents
    await redis.set('deposit:float:loop', '0');
    for (let i = 0; i &lt; 10; i++) await redis.incrbyfloat('deposit:float:loop', 0.1);
    console.log('10 x 0.1 formatted by Redis:', await redis.get('deposit:float:loop'), '| JS 0.1+0.2 =', 0.1 + 0.2);

    console.log('&#92;n=== Bug 3: EXPIRE-only-on-1 leaks immortal time-window keys ===');
    // Simulate 100 minute buckets where 20% of workers crash between INCR (returning 1) and EXPIRE
    for (let b = 1; b &lt;= 100; b++) {
      const key = &#96;views:room:A101:m:&#36;{b}&#96;;
      const c = await redis.incr(key);
      const crashedBeforeExpire = b % 5 === 0;
      if (c === 1 &amp;&amp; !crashedBeforeExpire) {
        await redis.expire(key, 3600);
      }
      // Subsequent traffic bumps the key, so c is never 1 again -&gt; TTL is NEVER repaired!
      await redis.incr(key);
    }
    const ks = await redis.info('keyspace');
    const db0Line = ks.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? 'db0:empty';
    console.log('INFO keyspace (notice keys &gt; expires):', db0Line);
    console.log('Sample leaked key TTL (views:room:A101:m:5):', await redis.ttl('views:room:A101:m:5'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-counters-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/02-counters-fixed.mjs
// Starter skeleton — complete TODO 1–4
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function bumpWindowCounter(redis, metric, bucket, ttlSeconds = 3600) {
  // TODO 4: use multi() with INCR + EXPIRE key ttlSeconds 'NX' on EVERY bump (idempotent, never leaks TTL)
  // Return the incremented integer count.
  throw new Error('TODO 4: implement bumpWindowCounter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===');
    // TODO 1: run 50 concurrent workers x 40 INCRs on views:room:A101 and verify count === 2000 &amp; encoding === int
    throw new Error('TODO 1: implement concurrent atomic INCR proof');

    console.log('&#92;n=== Part B: Full INCR family + loud type &amp; overflow errors ===');
    // TODO 2: demonstrate INCR (auto-creates at 1), DECR, INCRBY 25, DECRBY 10, INCRBYFLOAT 0.5,
    // HINCRBY on stats:room:A101, ZINCRBY on board:rooms, non-integer error on "abc", and 64-bit overflow error on 9223372036854775807

    console.log('&#92;n=== Part C: Exact integer minor-unit deposits (no float drift) ===');
    // TODO 3: track student deposit in cents (INCRBY deposit:cents:SE18042 10, +20, -30) and format on display

    console.log('&#92;n=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===');
    // TODO 4 (Part D): flushdb(), pre-seed leaked views:room:A101:m:1002 with 1 raw INCR (no TTL -&gt; TTL = -1),
    // then call bumpWindowCounter(redis, 'room:A101', bucket, 3600):
    //   - bucket 1001: 5 times
    //   - bucket 1002: 3 more times (already INCR'd once above -&gt; total 4, self-heals missing TTL)
    //   - bucket 1003: skip (0 calls -&gt; MGET returns null)
    //   - bucket 1004: 1 time
    // Read [1001..1004] in 1 round trip with MGET (expect ["5","4",null,"1"] -&gt; [5,4,0,1]),
    // verify m:1002 TTL &gt; 0, and check INFO keyspace has keys === expires.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-bitmap-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/03-bitmap-buggy.mjs
// Incident code: reproduces 2 classic bitmap mistakes in LabFlow:
// 1) Passing a sparse/large ID directly to SETBIT allocates ~10 MB for a SINGLE student
// 2) Calling BITCOUNT with 0 150 counts BYTES (bits 0..1207), NOT bits 0..150!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Sparse ID memory bomb (1 student = ~10 MB!) ===');
    const sparseStudentId = 80_000_000; // Imagine a Snowflake or large sequence ID (4B would eat 500 MB!)
    await redis.setbit('active:2026-12-06:sparse', sparseStudentId, 1);
    const bitCount = await redis.bitcount('active:2026-12-06:sparse');
    const strLen = await redis.strlen('active:2026-12-06:sparse');
    const memBytes = await redis.call('MEMORY', 'USAGE', 'active:2026-12-06:sparse');
    console.log(&#96;BITCOUNT=&#36;{bitCount} (only 1 user!) STRLEN=&#36;{strLen} bytes MEMORY_USAGE=&#36;{memBytes} bytes&#96;);

    console.log('&#92;n=== Bug 2: BITCOUNT off-by-8 trap (default unit is BYTE, not BIT) ===');
    await redis.setbit('active:2026-12-06:range', 7, 1);
    await redis.setbit('active:2026-12-06:range', 1042, 1);
    await redis.setbit('active:2026-12-06:range', 2091, 1);
    // Developer wanted to count active users with IDs 0..150 (only ID 7 should match -&gt; 1),
    // but forgot 'BIT', so Redis counted BYTES 0..150 (bits 0..1207 -&gt; includes 1042 -&gt; 2!)
    const wrongByteCount = await redis.call('BITCOUNT', 'active:2026-12-06:range', 0, 150);
    console.log(&#96;BITCOUNT 0 150 (interpreted as BYTES 0..150 = bits 0..1207): &#36;{wrongByteCount} (expected 1 for bits 0..150!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-bitmap-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/03-bitmap-fixed.mjs
// Starter skeleton — complete TODO 1–5
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_BITMAP_OFFSET = 1_000_000;

export async function markActiveSafe(redis, key, offset) {
  // TODO 1: validate integer 0 &lt;= offset &lt;= MAX_BITMAP_OFFSET before calling SETBIT
  throw new Error('TODO 1: implement markActiveSafe');
}

export async function getOrAssignDenseId(redis, externalId) {
  // TODO 2: map arbitrary externalId (e.g. "SNOWFLAKE_80000000") to a dense integer 0, 1, 2...
  // stored in hash 'labflow:student:dense_map' using atomic counter 'labflow:student:next_id' + HSETNX.
  // Note: under a rare race for the same new externalId, the losing worker discards its INCR value
  // (leaving a 1-bit hole in the bitmap — acceptable in practice; wrap HGET+INCR+HSET in Lua in Chapter 7 for zero gaps).
  throw new Error('TODO 2: implement getOrAssignDenseId');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Offset guard &amp; dense ID mapping ===');
    // Reject raw 80_000_000 loudly, then map external IDs to dense offsets 0, 1, 2 and mark active
    try {
      await markActiveSafe(redis, 'active:2026-12-06', 80_000_000);
    } catch (err) {
      console.log('Blocked sparse offset:', err.message);
    }
    const denseIds = [];
    for (const ext of ['SNOWFLAKE_80000000', 'SE180042', 'SE180099', 'SNOWFLAKE_80000000']) {
      const id = await getOrAssignDenseId(redis, ext);
      denseIds.push(&#96;&#36;{ext}-&gt;&#36;{id}&#96;);
      await markActiveSafe(redis, 'active:2026-12-06', id);
    }
    console.log('Dense mappings:', denseIds.join(', '));
    console.log('Safe bitmap STRLEN:', await redis.strlen('active:2026-12-06'), 'BITCOUNT:', await redis.bitcount('active:2026-12-06'));

    console.log('&#92;n=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===');
    // TODO 3: load 200,000 dense IDs (0..199999) into 'bench:bitmap' (SETBIT) and 'bench:set' (SADD) in pipelined batches,
    // then print STRLEN, BITCOUNT/SCARD, MEMORY USAGE for both and the memory ratio.
    throw new Error('TODO 3: implement 200k Bitmap vs Set benchmark');

    console.log('&#92;n=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===');
    // TODO 4:
    // 1) Set bits 7, 1042, 2091 on 'active:range'; compare BITCOUNT 0 150 (byte) vs BITCOUNT 0 150 BIT (bit)
    // 2) Set bits 0, 1, 2, 4 on 'lockers:alpha'; call BITPOS lockers:alpha 0 (returns #3), SETBIT #3 to 1, then BITPOS again (returns #5)
    // 3) On 'quota:print:2026-12-06', run BITFIELD ... OVERFLOW SAT INCRBY u8 #0 200, then +100 -&gt; saturates at 255

    console.log('&#92;n=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===');
    // TODO 5: seed day1 (bits 7, 1042), day2 (bits 1042, 2091), day3 (bits 7, 1042, 2091),
    // compute BITOP AND (retained), BITOP OR (reach, with EXPIRE 3600), and BITOP XOR (day2 vs day3 churn)
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 04-hyperloglog-analytics.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/04-hyperloglog-analytics.mjs
// Starter skeleton — complete TODO 1–5
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function chooseCardinalityStructure({ needsExact, needsMembership, needsMemberList, needsDelete, denseIntIds }) {
  // TODO 5: return 'hll', 'bitmap', or 'set':
  // - If needsMemberList -&gt; 'set' (neither bitmap nor HLL returns member lists directly)
  // - If needsExact || needsMembership || needsDelete -&gt; denseIntIds ? 'bitmap' : 'set'
  // - Otherwise (approximate unique count at scale) -&gt; 'hll'
  throw new Error('TODO 5: implement chooseCardinalityStructure');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===');
    // TODO 1:
    // - PFADD 'uv:/rooms/A101:2026-12-05' with 'uuid-1042', 'uuid-2091', 'uuid-1042' (expect PFCOUNT = 2)
    // - PFADD 'uv:/rooms/A101:2026-12-06' with 'uuid-1042', 'uuid-7788' (expect PFCOUNT = 2)
    // - Compute on-the-fly 2-day PFCOUNT union (expect 3) and PFMERGE into 'uv:/rooms/A101:2days' (expect 3).
    throw new Error('TODO 1: implement basic PFADD / PFCOUNT / PFMERGE');

    console.log('&#92;n=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===');
    // TODO 2: load 100,000 items &#96;vis:550e8400-e29b-41d4-a716-&#36;{String(i).padStart(12, '0')}&#96; (i = 0..99999)
    // into 'uv:bench:hll' and 'uv:bench:set' via pipeline batches of 2000;
    // print PFCOUNT, SCARD, relative error %, STRLEN, MEMORY USAGE for both, and RAM ratio.

    console.log('&#92;n=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===');
    // TODO 3: read CONFIG GET hll-sparse-max-bytes, then on 'uv:grow':
    // 1) PFADD 'a', 'b', 'c' (3 items) -&gt; measure STRLEN &amp; MEMORY USAGE
    // 2) PFADD item:1 .. item:200 (203 total) -&gt; measure STRLEN &amp; MEMORY USAGE
    // 3) PFADD item:201 .. item:5200 (5,203 total) -&gt; measure STRLEN, MEMORY USAGE, and PFCOUNT (5270 with these exact keys)

    console.log('&#92;n=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===');
    // TODO 4:
    // 1) Determinism: build 2,000 items &#96;stu:SE&#36;{180000 + i}&#96; (i = 0..1999); PFADD forward to 'hll:det:fwd'
    //    and reversed to 'hll:det:rev', verify identical PFCOUNT (1980 with these exact keys).
    // 2) Rollups: pages = ['/rooms/A101', '/rooms/B202', '/guides/oscilloscope'], days = ['2026-12-04', '2026-12-05', '2026-12-06'].
    //    For each day index d (0..2) and page index p (0..2), PFADD 40 visitors &#96;u:&#36;{(i + d * 15 + p * 10) % 90}&#96; (i = 0..39)
    //    into &#96;uv:&#36;{pages[p]}:&#36;{days[d]}&#96; with EXPIRE 86400.
    //    Query 3-day union for '/rooms/A101' (72) and sitewide 3-page union on '2026-12-06' (61) in 1 PFCOUNT call each.

    console.log('&#92;n=== Part E: Exact vs approximate decision guard ===');
    // Calls chooseCardinalityStructure() on 4 LabFlow scenarios
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 05-ratelimit-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/05-ratelimit-buggy.mjs
// Incident code: reproduces 3 production rate-limiting bugs in LabFlow:
// 1) Check-then-increment race (GET -&gt; if &lt; limit -&gt; INCR) lets &gt; limit through under concurrency
// 2) Fixed window allows 2x burst across the window boundary
// 3) Global IP-only key lets a cheap polling endpoint starve expensive AI/login endpoints across campus NAT
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function checkThenIncrementBuggy(redis, key, limit) {
  const current = Number(await redis.get(key)) || 0;
  if (current &gt;= limit) return false;
  await redis.incr(key);
  await redis.expire(key, 60, 'NX');
  return true;
}

async function fixedWindowAt(redis, id, limit, windowMs, nowMs) {
  const bucket = Math.floor(nowMs / windowMs);
  const key = &#96;rl:fw:&#36;{id}:&#36;{bucket}&#96;;
  const res = await redis.multi().incr(key).call('EXPIRE', key, String(Math.ceil(windowMs / 1000)), 'NX').exec();
  const count = res[0][1];
  return count &lt;= limit;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Check-then-increment race (limit=20, 40 concurrent requests) ===');
    const results = await Promise.all(
      Array.from({ length: 40 }, () =&gt; checkThenIncrementBuggy(redis, 'rl:bug:login:SE18042', 20))
    );
    const allowed = results.filter(Boolean).length;
    console.log(&#96;Limit=20 | Allowed=&#36;{allowed} (leaked &#36;{Math.max(0, allowed - 20)} extra requests!)&#96;);

    console.log('&#92;n=== Bug 2: Fixed-window 2x boundary burst (limit=10 per 60s) ===');
    let burstAllowed = 0;
    // 10 requests at 59.9s (end of window 100) + 10 requests at 60.1s (start of window 101) = 200ms span!
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 100 * 60_000 + 59_900)) burstAllowed++;
    }
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 101 * 60_000 + 100)) burstAllowed++;
    }
    console.log(&#96;Limit=10/min | Allowed in 200ms across boundary: &#36;{burstAllowed}/20 (2x spike!)&#96;);

    console.log('&#92;n=== Bug 3: Global IP-only key causes campus NAT starvation ===');
    // Student A polls /api/health 10 times from campus NAT IP 203.0.113.10 -&gt; exhausts the shared IP bucket
    const campusIp = '203.0.113.10';
    for (let i = 0; i &lt; 10; i++) {
      await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000);
    }
    // Student B behind the same campus Wi-Fi tries ONE /api/ai/ask call -&gt; blocked!
    const studentBAllowed = await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000 + 500);
    console.log(&#96;Student B /api/ai/ask allowed after Student A polled /api/health: &#36;{studentBAllowed}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 05-ratelimit-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/05-ratelimit-fixed.mjs
// Starter skeleton — complete TODO 1–5 (all 4 algorithms + scoped keys &amp; standard HTTP headers)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Return contract: string (e.g. 'rl:u:&lt;userId&gt;:&lt;route&gt;' or 'rl:ip:&lt;ip&gt;:&lt;route&gt;')
export function buildRateLimitKey({ userId, ip, route }) {
  // TODO 5a: scope by route AND userId (when authenticated), falling back to IP only when unauthenticated
  throw new Error('TODO 5a: implement buildRateLimitKey');
}

// Return contract: { 'RateLimit-Limit': string, 'RateLimit-Remaining': string, 'RateLimit-Reset': string, 'Retry-After'?: string }
export function formatRateLimitHeaders({ limit, remaining, resetSec, allowed, retryAfterSec }) {
  // TODO 5b: return RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, plus Retry-After when !allowed
  throw new Error('TODO 5b: implement formatRateLimitHeaders');
}

// Return contract: { allowed: boolean, count: number, remaining: number, resetSec: number }
export async function fixedWindowAtomic(redis, keyPrefix, limit, windowSec, nowMs = Date.now()) {
  // TODO 1: INCR-first inside multi() with EXPIRE key windowSec 'NX' — no check-then-increment race!
  throw new Error('TODO 1: implement fixedWindowAtomic');
}

// Return contract: { allowed: boolean, weighted: number, count: number, prev: number, remaining: number }
export async function slidingWindowApprox(redis, keyPrefix, limit, windowMs, nowMs = Date.now()) {
  // TODO 2: increment current bucket, EXPIRE (ceil(windowMs/500)) NX, GET previous bucket,
  // compute weighted = count + prev * (1 - elapsed), return allowed: weighted &lt;= limit
  throw new Error('TODO 2: implement slidingWindowApprox');
}

// Return contract: { allowed: boolean, used: number, remaining: number }
export async function slidingWindowLogLua(redis, key, limit, windowMs, nowMs, reqId) {
  // TODO 3: atomic Lua script running ZREMRANGEBYSCORE, ZCARD, conditional ZADD + PEXPIRE
  throw new Error('TODO 3: implement slidingWindowLogLua');
}

// Return contract: { allowed: boolean, remaining: number, retryAfterMs: number }
// Note: convert the Lua tostring(tokens) reply back to a JS number with Number(...) so remaining.toFixed(2) works!
export async function tokenBucketLua(redis, key, ratePerSec, capacity, cost, nowMs) {
  // TODO 4: atomic Lua script using HMGET(tokens, ts), lazy refill capped at capacity,
  // deduct cost if enough tokens else compute retryAfterMs
  throw new Error('TODO 4: implement tokenBucketLua');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===');
    const a1 = await Promise.all(
      Array.from({ length: 40 }, () =&gt; fixedWindowAtomic(redis, 'rl:fw:u:SE18042:/api/rooms', 20, 60, 100 * 60_000))
    );
    console.log(&#96;Limit=20 | Allowed=&#36;{a1.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a1.filter((x) =&gt; !x.allowed).length}&#96;);

    console.log('&#92;n=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===');
    let w1Allowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      const r = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 100 * 60_000 + 59_900);
      if (r.allowed) w1Allowed++;
    }
    const crossCheck = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 101 * 60_000 + 100);
    console.log(&#96;Window 100 (59.9s) allowed=&#36;{w1Allowed}/10 | Window 101 (60.1s) first req allowed=&#36;{crossCheck.allowed} weighted=&#36;{crossCheck.weighted.toFixed(2)}&#96;);

    console.log('&#92;n=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===');
    const baseNow = 1_796_540_000_000;
    const a3 = await Promise.all(
      Array.from({ length: 30 }, (_, i) =&gt;
        slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + i, &#96;req-&#36;{i}&#96;)
      )
    );
    const afterExpiry = await slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + 60_100, 'req-after');
    console.log(&#96;Limit=5 | Concurrent Allowed=&#36;{a3.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a3.filter((x) =&gt; !x.allowed).length} | After 60.1s allowed=&#36;{afterExpiry.allowed} used=&#36;{afterExpiry.used}&#96;);

    console.log('&#92;n=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===');
    const tbKey = 'rl:tb:u:SE18042:/api/ai/ask';
    const burst = [];
    for (let i = 0; i &lt; 7; i++) {
      burst.push(await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_000));
    }
    const denied6 = burst[5];
    const afterRefill = await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_600);
    console.log(&#96;7 burst reqs at t=0: allowed=&#36;{burst.filter((x) =&gt; x.allowed).length} rejected=&#36;{burst.filter((x) =&gt; !x.allowed).length}&#96;);
    console.log(&#96;Req #6 denied: retryAfterMs=&#36;{denied6.retryAfterMs} remaining=&#36;{denied6.remaining.toFixed(2)}&#96;);
    console.log(&#96;After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=&#36;{afterRefill.allowed} remaining=&#36;{afterRefill.remaining.toFixed(2)}&#96;);

    console.log('&#92;n=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===');
    const kHealth = buildRateLimitKey({ userId: 'SE18042', ip: '203.0.113.10', route: '/api/health' });
    const kAiOther = buildRateLimitKey({ userId: 'SE18099', ip: '203.0.113.10', route: '/api/ai/ask' });
    const kAnonLogin = buildRateLimitKey({ userId: null, ip: '203.0.113.10', route: '/api/auth/login' });
    for (let i = 0; i &lt; 10; i++) await fixedWindowAtomic(redis, kHealth, 10, 60, 200 * 60_000);
    const otherUserRes = await fixedWindowAtomic(redis, kAiOther, 10, 60, 200 * 60_000 + 500);
    console.log(&#96;Keys: health=&#36;{kHealth} | ai=&#36;{kAiOther} | anon=&#36;{kAnonLogin}&#96;);
    console.log(&#96;Student B /api/ai/ask allowed=&#36;{otherUserRes.allowed} remaining=&#36;{otherUserRes.remaining}&#96;);
    console.log('429 Headers:', JSON.stringify(formatRateLimitHeaders({
      limit: 5,
      remaining: 0,
      resetSec: 1,
      allowed: false,
      retryAfterSec: Math.ceil(denied6.retryAfterMs / 1000),
    })));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 06-mystery-pr-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/06-mystery-pr-audit.mjs
// Task 6 (Mystery PR Audit): A junior teammate opened this PR for /api/bookings and said:
// "My 1-request smoke test passed! Ready to merge?"
// Your job: inspect allowBookingPr WITHOUT hints, find every hidden bug, write probes that prove
// each bug with real Redis measurements, then implement allowBookingFixed and re-run the same probes.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function allowBookingPr(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;                     // L1
  const current = Number(await redis.get(key)) || 0;         // L2
  if (current === 0) {                                       // L3
    await redis.expire(key, windowSec);                      // L4
  }
  if (current &gt;= limit) {                                    // L5
    return { allowed: false, count: current };               // L6
  }
  const next = await redis.incr(key);                        // L7
  return { allowed: true, count: next };                     // L8
}

// Return contract: { allowed: boolean, count: number, remaining: number }
export async function allowBookingFixed(redis, studentId, limit = 5, windowSec = 60) {
  // TODO 2: rewrite allowBookingPr so every bug you measured in TODO 1 is eliminated
  throw new Error('TODO 2: implement allowBookingFixed');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log("=== Teammate's naive smoke test ===");
    const first = await allowBookingPr(redis, 'SE18042', 5, 60);
    console.log('Smoke test (1 req):', JSON.stringify(first));

    // TODO 1: Write two live Redis probes against allowBookingPr:
    // Probe A (key lifecycle / expiration): inspect TTL and INFO keyspace after 1 and 6 requests.
    // Probe B (concurrency burst): fire 20 parallel requests via Promise.all for a fresh student (limit = 5).
    // Then record which exact lines (L1..L8) are broken and why, and run the exact same probes on allowBookingFixed!
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Strings &amp; blobs</span><span class="lz-d">Inspect 3 encodings, modern <code>SET</code>, clamp <code>SETRANGE</code>, compact <code>APPEND</code>, replace 4 MB blob.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Atomic counters</span><span class="lz-d">Kill <code>GET</code>+<code>SET</code> race with <code>INCR</code>, fix float deposits, repair TTL leaks via <code>EXPIRE NX</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Dense bitmaps</span><span class="lz-d">Block 10 MB sparse IDs, benchmark 200k vs Set, master <code>BITCOUNT BIT</code>, <code>BITPOS</code>, <code>BITFIELD</code>, <code>BITOP</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">HyperLogLog</span><span class="lz-d">Benchmark 100k UUIDs (~12 KB), watch sparse&rarr;dense, build rollups, guard exactness.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">4 Rate limiters</span><span class="lz-d">Fix races &amp; 2&times; bursts with Fixed, Sliding Approx, Lua Log, Lua Token Bucket + headers.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Mystery PR audit</span><span class="lz-d">Inspect an unannotated PR, spot hidden Redis bugs yourself, prove them with metrics, and fix.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Audit LabFlow's strings: 3 encodings, modern <code>SET</code>, clamped <code>SETRANGE</code>, <code>APPEND</code> compaction &amp; the 4 MB blob</h4>
<p><strong>Why this step:</strong> A Redis string is a byte sequence up to 512 MB, yet Redis stores it in three completely different internal encodings depending on shape and size (<a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">Lesson 3.1</a>). Misusing strings — appending incrementally without compacting, updating one field inside a serialized JSON string, letting users control <code>SETRANGE</code> offsets, or caching multi-megabyte blobs — creates silent data corruption, RAM bloat, and single-thread latency spikes (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>01-string-audit-buggy.mjs</code> first to witness all four bugs live: ~1.99&times; SDS over-allocation on <code>APPEND</code>, lost <code>lastSeen</code> on concurrent JSON string writes, a 5 MB zero-padded <code>SETRANGE</code> allocation, and a &gt;10&times; concurrent <code>PING</code> latency spike while reading a 4 MB blob.</li>
  <li>Save <code>01-string-audit-fixed.mjs</code> and complete <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Store <code>"42"</code>, 44 <code>'x'</code> chars, 45 <code>'x'</code> chars, and <code>"short text"</code> + <code>APPEND "!"</code>; inspect <code>OBJECT ENCODING</code> and <code>MEMORY USAGE</code> to verify <code>int</code>, <code>embstr</code>, <code>raw</code>, and one-way promotion.</li>
      <li><code>TODO 2</code>: Exercise <code>SET … EX 60 NX</code> (lock acquire), <code>SET … XX KEEPTTL GET</code> (atomic swap preserving TTL), <code>MSETNX</code> (all-or-nothing), and an invalid option (<code>IDLE 0</code> &rarr; <code>ERR syntax error</code>).</li>
      <li><code>TODO 3</code>: Implement <code>safeSetRange(redis, key, offset, value)</code> rejecting offsets outside <code>[0..4096]</code>.</li>
      <li><code>TODO 4</code>: Implement <code>compactAppendedString(redis, key)</code> to rewrite an appended string via <code>SET key val KEEPTTL</code> (Redis &ge; 6.0 — no <code>PTTL</code> read or TTL drift) and reclaim SDS over-allocation. <em>Safety note:</em> <code>GET</code> + <code>SET … KEEPTTL</code> is two steps, so compact only after writers stop calling <code>APPEND</code>, or wrap compaction in <code>WATCH</code>/<code>MULTI</code> or a Lua script (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>).</li>
      <li><code>TODO 5</code>: Update <code>lastSeen</code> and <code>projector</code> concurrently using <code>HSET</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Chapter 5</a>) and replace the 4 MB blob with a cached Cloudflare R2 URL.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 01-string-audit-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: APPEND SDS over-allocation ===');
    const chunk100 = '0123456789'.repeat(10);
    for (let i = 0; i &lt; 165; i++) {
      await redis.append('labflow:buf:sensor', chunk100);
    }
    const bufLen = await redis.strlen('labflow:buf:sensor');
    const bufMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    const bufEnc = await redis.call('OBJECT', 'ENCODING', 'labflow:buf:sensor');
    console.log(&#96;STRLEN=&#36;{bufLen} MEMORY_USAGE=&#36;{bufMem} ENCODING=&#36;{bufEnc} ratio=&#36;{(bufMem / bufLen).toFixed(2)}x&#96;);

    console.log('&#92;n=== Bug 2: JSON string read-modify-write lost update ===');
    await redis.set('labflow:room:A101:json', JSON.stringify({ room: 'A101', seats: 40, lastSeen: 0, projector: 'off' }));
    const [raw1, raw2] = await Promise.all([
      redis.get('labflow:room:A101:json'),
      redis.get('labflow:room:A101:json'),
    ]);
    const doc1 = JSON.parse(raw1);
    doc1.lastSeen = 1796540000;
    const doc2 = JSON.parse(raw2);
    doc2.projector = 'on';
    await Promise.all([
      redis.set('labflow:room:A101:json', JSON.stringify(doc1)),
      redis.set('labflow:room:A101:json', JSON.stringify(doc2)),
    ]);
    console.log('Final JSON (lastSeen update was silently lost!):', await redis.get('labflow:room:A101:json'));

    console.log('&#92;n=== Bug 3: Unbounded SETRANGE offset from user input ===');
    const attackerOffset = 5_000_000;
    const newLen = await redis.setrange('labflow:rec:unsafe', attackerOffset, 'x');
    const recMem = await redis.call('MEMORY', 'USAGE', 'labflow:rec:unsafe');
    console.log(&#96;SETRANGE offset=&#36;{attackerOffset} -&gt; STRLEN=&#36;{newLen} MEMORY_USAGE=&#36;{recMem} bytes&#96;);

    console.log('&#92;n=== Bug 4: 4 MB blob in Redis stalls concurrent PINGs ===');
    const blob4MB = 'A'.repeat(4 * 1024 * 1024);
    await redis.set('labflow:floorplan:4mb', blob4MB);
    console.log('Blob STRLEN:', await redis.strlen('labflow:floorplan:4mb'));

    const idlePings = [];
    for (let i = 0; i &lt; 40; i++) {
      const t0 = performance.now();
      await probe.ping();
      idlePings.push(performance.now() - t0);
    }

    let probing = true;
    const busyPings = [];
    const probeLoop = (async () =&gt; {
      while (probing) {
        const t0 = performance.now();
        await probe.ping();
        busyPings.push(performance.now() - t0);
      }
    })();

    for (let i = 0; i &lt; 120; i++) {
      await redis.get('labflow:floorplan:4mb');
    }
    probing = false;
    await probeLoop;

    const avg = (arr) =&gt; (arr.reduce((a, b) =&gt; a + b, 0) / arr.length).toFixed(2);
    const max = (arr) =&gt; Math.max(...arr).toFixed(2);
    console.log(&#96;Idle PING  (&#36;{idlePings.length} samples): avg=&#36;{avg(idlePings)}ms max=&#36;{max(idlePings)}ms&#96;);
    console.log(&#96;Under 4MB GET load (&#36;{busyPings.length} samples): avg=&#36;{avg(busyPings)}ms max=&#36;{max(busyPings)}ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Observed incident output</strong> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your exact byte counts and millisecond timings will differ):</p>
<div class="out">=== Bug 1: APPEND SDS over-allocation ===
STRLEN=16500 MEMORY_USAGE=32816 ENCODING=raw ratio=1.99x

=== Bug 2: JSON string read-modify-write lost update ===
Final JSON (lastSeen update was silently lost!): {"room":"A101","seats":40,"lastSeen":0,"projector":"on"}

=== Bug 3: Unbounded SETRANGE offset from user input ===
SETRANGE offset=5000000 -&gt; STRLEN=5000001 MEMORY_USAGE=5013552 bytes

=== Bug 4: 4 MB blob in Redis stalls concurrent PINGs ===
Blob STRLEN: 4194304
Idle PING  (40 samples): avg=0.06ms max=0.16ms
Under 4MB GET load (158 samples): avg=1.66ms max=3.66ms</div>

<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 01-string-audit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_SETRANGE_OFFSET = 4096;

export async function safeSetRange(redis, key, offset, value) {
  <span class="tok-comment">// TODO 3: reject negative, non-integer, or offset &gt; MAX_SETRANGE_OFFSET loudly before calling SETRANGE</span>
  throw new Error('TODO 3: implement safeSetRange');
}

export async function compactAppendedString(redis, key) {
  <span class="tok-comment">// TODO 4: read the current string and rewrite it with SET key val KEEPTTL (Redis &gt;= 6.0)</span>
  <span class="tok-comment">// to reclaim SDS over-allocation without reading PTTL or drifting TTL.</span>
  <span class="tok-comment">// Warning: GET + SET ... KEEPTTL is not atomic — only compact after writers stop calling APPEND,</span>
  <span class="tok-comment">// or wrap in WATCH/MULTI or a Lua script (Chapter 7) so a concurrent APPEND is never overwritten.</span>
  throw new Error('TODO 4: implement compactAppendedString');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Three encodings &amp; 44-byte boundary ===');
    <span class="tok-comment">// TODO 1: SET enc:int = "42", enc:emb44 = 44 'x' chars, enc:raw45 = 45 'x' chars,</span>
    <span class="tok-comment">// enc:promo = "short text" then APPEND "!". Inspect OBJECT ENCODING and MEMORY USAGE for each.</span>
    throw new Error('TODO 1: inspect int, embstr (44B), raw (45B), and one-way APPEND promotion');

    console.log('&#92;n=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===');
    <span class="tok-comment">// TODO 2: SET lock:room:A101 tok-1 EX 60 NX, second NX -&gt; null, XX KEEPTTL GET -&gt; "tok-1",</span>
    <span class="tok-comment">// MSETNX when k1 exists -&gt; 0, and unknown option IDLE 0 -&gt; ERR syntax error</span>

    console.log('&#92;n=== Part C: GETRANGE / clamped SETRANGE ===');
    <span class="tok-comment">// Seed: SET log:2026-12-06 'GET /home 200 GET /api 401 POST /login 200'</span>
    <span class="tok-comment">// 1) Print GETRANGE 0 12 ("GET /home 200") and GETRANGE -9 -1 ("login 200")</span>
    <span class="tok-comment">// 2) Call safeSetRange(redis, 'log:2026-12-06', 10, '404') and print GETRANGE 0 20 ("GET /home 404 GET /ap")</span>
    <span class="tok-comment">// 3) Call safeSetRange(redis, 'rec:padded', 10, 'hello') and print STRLEN (15: 10 zero-bytes + 5)</span>
    <span class="tok-comment">// 4) Call safeSetRange(redis, 'rec:padded', 5_000_000, 'x') inside try/catch (must throw RangeError)</span>

    console.log('&#92;n=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===');
    <span class="tok-comment">// Build 16,500-byte string with 165 APPENDs of 100 bytes, compact it, print before/after STRLEN &amp; MEMORY USAGE</span>

    console.log('&#92;n=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===');
    <span class="tok-comment">// TODO 5: concurrent HSET on labflow:room:A101:hash + cache 59-byte R2 URL instead of 4 MB blob</span>
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output after fixing</strong> (authoring run on macOS arm64, Redis 8.2.2 — exact byte counts and millisecond timings will vary on your machine):</p>
<div class="out">=== Part A: Three encodings &amp; 44-byte boundary ===
enc:int    STRLEN=2   ENCODING=int     MEMORY_USAGE=32
enc:emb44  STRLEN=44  ENCODING=embstr  MEMORY_USAGE=80
enc:raw45  STRLEN=45  ENCODING=raw     MEMORY_USAGE=96
enc:promo  STRLEN=11  ENCODING=raw     MEMORY_USAGE=64
One-way promotion on 11-byte string: embstr -&gt; raw

=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===
NX acquire #1=OK, #2=null
XX KEEPTTL GET oldValue=tok-1, newValue=tok-2, ttl=60s
MSETNX when k1 exists -&gt; 0, k2=null
Unknown option rejected loudly: ERR syntax error

=== Part C: GETRANGE / clamped SETRANGE ===
GETRANGE 0 12: GET /home 200
GETRANGE -9 -1: login 200
After safeSetRange(10, "404"): GET /home 404 GET /ap
Zero-padded STRLEN: 15
Blocked giant offset: SETRANGE offset 5000000 out of allowed bounds [0..4096]

=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===
STRLEN=16500 MEMORY_USAGE before=32816 -&gt; after=20528 (saved 12288 bytes)

=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===
Concurrent HSET result (both fields preserved): {"room":"A101","seats":"40","lastSeen":"1796540000","projector":"on"}
URL string STRLEN=59 (122 PING samples): avg=0.06ms max=0.15ms</div>
<p><strong>Done when:</strong> <code>enc:int</code> is <code>int</code>, <code>enc:emb44</code> is <code>embstr</code>, <code>enc:raw45</code> is <code>raw</code>, and <code>enc:promo</code> transitions <code>embstr -&gt; raw</code>; <code>NX</code> #2 returns <code>null</code> while <code>XX KEEPTTL GET</code> returns <code>tok-1</code> with <code>ttl &gt; 0</code>; <code>safeSetRange</code> rejects offset <code>5000000</code>; <code>compactAppendedString</code> uses <code>SET … KEEPTTL</code> and reduces <code>MEMORY USAGE</code> (<code>saved &gt; 0</code>); concurrent <code>HSET</code> preserves both <code>lastSeen</code> and <code>projector</code>; and reading the 59-byte URL keeps concurrent PING average dramatically lower than the 4 MB blob run (e.g. &le; 1/5).</p>

<h4>Task 2 — Fix LabFlow's counters: kill read-modify-write races, floating-point deposits &amp; immortal time buckets</h4>
<p><strong>Why this step:</strong> Counting in a distributed backend fails silently whenever two workers run <code>GET</code> then <code>SET</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Lesson 3.2</a>). Meanwhile, <code>INCRBYFLOAT</code> hides binary rounding drift behind 17-digit formatting (or exposes it outright on ARM64 where <code>long double</code> is 64-bit IEEE-754!), and putting <code>EXPIRE</code> inside <code>if (count === 1)</code> permanently leaks immortal keys whenever a process crashes between the two commands (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>02-counters-buggy.mjs</code> to see 50 workers &times; 40 increments lose ~1,960 out of 2,000 updates, see <code>INCRBYFLOAT</code> drift on <code>0.1 + 0.2</code> and <code>10 &times; 0.1</code>, and see <code>INFO keyspace</code> report <code>keys &gt; expires</code> with <code>TTL = -1</code> on leaked buckets.</li>
  <li>Save <code>02-counters-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code>: Replace <code>GET</code>+<code>SET</code> with atomic <code>INCR</code> across 50 concurrent workers &times; 40 increments and verify exact <code>2000</code> with encoding <code>int</code>.</li>
      <li><code>TODO 2</code>: Exercise <code>INCR</code> (on a missing key), <code>INCRBY</code>, <code>DECRBY</code>, <code>DECR</code>, <code>INCRBYFLOAT</code>, <code>HINCRBY</code>, <code>ZINCRBY</code>, non-integer error on <code>"abc"</code>, and 64-bit overflow error on <code>9223372036854775807</code>.</li>
      <li><code>TODO 3</code>: Track LabFlow's equipment deposit in integer cents (<code>INCRBY</code> +10, +20, <code>DECRBY</code> 30 &rarr; exact <code>0</code>) and format only when displaying.</li>
      <li><code>TODO 4</code>: Implement <code>bumpWindowCounter(redis, metric, bucket, ttlSeconds)</code> running <code>INCR</code> + <code>EXPIRE key ttlSeconds NX</code> in one <code>multi()</code> on every call — proving it even self-heals a pre-existing key whose TTL was <code>-1</code> — and read four minute buckets in one round trip via <code>MGET</code> (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Lesson 1.4</a>).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 02-counters-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-modify-write lost updates (50 workers x 40 bumps = 2000 expected) ===');
    await redis.set('views:room:A101', '0');
    await Promise.all(
      Array.from({ length: 50 }, async () =&gt; {
        for (let i = 0; i &lt; 40; i++) {
          const cur = Number(await redis.get('views:room:A101')) || 0;
          await redis.set('views:room:A101', String(cur + 1));
        }
      })
    );
    const actual = Number(await redis.get('views:room:A101'));
    console.log(&#96;Expected=2000 Actual=&#36;{actual} Lost=&#36;{2000 - actual}&#96;);

    console.log('&#92;n=== Bug 2: INCRBYFLOAT hides floating-point representation error ===');
    await redis.set('deposit:float:SE18042', '0');
    console.log('After +0.1:', await redis.incrbyfloat('deposit:float:SE18042', 0.1));
    console.log('After +0.2:', await redis.incrbyfloat('deposit:float:SE18042', 0.2));
    console.log('After -0.30000000000000004:', await redis.incrbyfloat('deposit:float:SE18042', -0.30000000000000004));
    await redis.set('deposit:float:loop', '0');
    for (let i = 0; i &lt; 10; i++) await redis.incrbyfloat('deposit:float:loop', 0.1);
    console.log('10 x 0.1 formatted by Redis:', await redis.get('deposit:float:loop'), '| JS 0.1+0.2 =', 0.1 + 0.2);

    console.log('&#92;n=== Bug 3: EXPIRE-only-on-1 leaks immortal time-window keys ===');
    for (let b = 1; b &lt;= 100; b++) {
      const key = &#96;views:room:A101:m:&#36;{b}&#96;;
      const c = await redis.incr(key);
      const crashedBeforeExpire = b % 5 === 0;
      if (c === 1 &amp;&amp; !crashedBeforeExpire) {
        await redis.expire(key, 3600);
      }
      await redis.incr(key);
    }
    const ks = await redis.info('keyspace');
    const db0Line = ks.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? 'db0:empty';
    console.log('INFO keyspace (notice keys &gt; expires):', db0Line);
    console.log('Sample leaked key TTL (views:room:A101:m:5):', await redis.ttl('views:room:A101:m:5'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Observed incident output</strong> (note: on Linux x86_64 Docker, 80-bit <code>long double</code> hides <code>0.1 + 0.2</code> as <code>"0.3"</code> while still returning <code>0</code> when subtracting <code>0.30000000000000004</code>; on macOS arm64 where <code>long double</code> is 64-bit, the drift prints straight out; also Redis 8.x adds <code>,subexpiry=0</code> to <code>INFO keyspace</code>):</p>
<div class="out">=== Bug 1: Read-modify-write lost updates (50 workers x 40 bumps = 2000 expected) ===
Expected=2000 Actual=40 Lost=1960

=== Bug 2: INCRBYFLOAT hides floating-point representation error ===
After +0.1: 0.10000000000000001
After +0.2: 0.30000000000000004
After -0.30000000000000004: 0
10 x 0.1 formatted by Redis: 0.99999999999999989 | JS 0.1+0.2 = 0.30000000000000004

=== Bug 3: EXPIRE-only-on-1 leaks immortal time-window keys ===
INFO keyspace (notice keys &gt; expires): db0:keys=103,expires=80,avg_ttl=0,subexpiry=0
Sample leaked key TTL (views:room:A101:m:5): -1</div>

<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 02-counters-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function bumpWindowCounter(redis, metric, bucket, ttlSeconds = 3600) {
  <span class="tok-comment">// TODO 4: use multi() with INCR + EXPIRE key ttlSeconds 'NX' on EVERY bump (idempotent, never leaks TTL)</span>
  throw new Error('TODO 4: implement bumpWindowCounter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===');
    <span class="tok-comment">// TODO 1: run 50 concurrent workers x 40 INCRs on views:room:A101 and verify count === 2000 &amp; encoding === int</span>
    throw new Error('TODO 1: implement concurrent atomic INCR proof');

    console.log('&#92;n=== Part B: Full INCR family + loud type &amp; overflow errors ===');
    <span class="tok-comment">// TODO 2: INCR missing key, INCRBY 25, DECRBY 10, DECR, INCRBYFLOAT 0.5, HINCRBY, ZINCRBY,</span>
    <span class="tok-comment">// non-integer error on "abc", and 64-bit overflow error on 9223372036854775807</span>

    console.log('&#92;n=== Part C: Exact integer minor-unit deposits (no float drift) ===');
    <span class="tok-comment">// TODO 3: INCRBY deposit:cents:SE18042 10, +20, then DECRBY 30 -&gt; exact 0 cents</span>

    console.log('&#92;n=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===');
    <span class="tok-comment">// TODO 4 (Part D): flushdb(), pre-seed leaked views:room:A101:m:1002 with 1 raw INCR (no TTL -&gt; TTL = -1),</span>
    <span class="tok-comment">// then call bumpWindowCounter on 'room:A101' (ttlSeconds = 3600):</span>
    <span class="tok-comment">//   1001: 5 times; 1002: 3 more times (already INCR'd once -&gt; total 4, self-heals TTL); skip 1003; 1004: 1 time.</span>
    <span class="tok-comment">// Read MGET [1001..1004] (expect ["5","4",null,"1"] -&gt; [5,4,0,1]) and check INFO keyspace keys === expires.</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output after fixing:</strong></p>
<div class="out">=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===
Expected=2000 Actual=2000 ENCODING=int

=== Part B: Full INCR family + loud type &amp; overflow errors ===
INCR missing key: 1
INCRBY 25: 26
DECRBY 10: 16
DECR: 15
INCRBYFLOAT 0.5: 15.5
HINCRBY stats:room:A101 bookings 3: 3
ZINCRBY board:rooms 10 A101: 10
Non-integer error: ERR value is not an integer or out of range
64-bit overflow error: ERR increment or decrement would overflow

=== Part C: Exact integer minor-unit deposits (no float drift) ===
Deposit cents=30 (display $0.30) -&gt; after refund=0 cents

=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===
Before repair TTL of m:1002: -1
MGET [1001..1004]: ["5","4",null,"1"] -&gt; normalized: [5,4,0,1]
After repair TTL of m:1002 (&gt;0): true
INFO keyspace (keys === expires): db0:keys=3,expires=3,avg_ttl=0,subexpiry=0</div>
<p><strong>Done when:</strong> Part A prints exact <code>Actual=2000</code> and <code>ENCODING=int</code>; Part B triggers both Redis errors loudly; Part C settles at exact <code>0 cents</code>; Part D repairs <code>m:1002</code> from <code>-1</code> to <code>&gt; 0</code>, maps missing <code>m:1003</code> (<code>null</code>) to <code>0</code> via one <code>MGET</code>, and reports <code>keys=3,expires=3</code>.</p>

<h4>Task 3 — Defuse the 10 MB bitmap bomb &amp; build LabFlow's dense attendance, locker allocator &amp; print quotas</h4>
<p><strong>Why this step:</strong> A bitmap is just a string addressed by bit — so its memory scales with the <strong>highest bit offset ever written</strong>, never with the count of set bits (<a href="/courses/redis/learn?lessonSlug=rd-3-3-bitmap">Lesson 3.3</a>). One careless sparse ID turns a 125 KB structure into a half-gigabyte blocking allocation. Conversely, when IDs are dense integers starting at 0, bitmaps crush Redis Sets by over 300&times; in RAM and unlock <code>BITCOUNT</code>, <code>BITPOS</code>, <code>BITFIELD</code>, and multi-day <code>BITOP</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>03-bitmap-buggy.mjs</code> to see one student with ID <code>80,000,000</code> consume ~10 MB (<code>STRLEN=10000001</code>) and see <code>BITCOUNT 0 150</code> return <code>2</code> instead of <code>1</code> because the default unit is bytes.</li>
  <li>Save <code>03-bitmap-fixed.mjs</code> and complete <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Implement <code>markActiveSafe(redis, key, offset)</code> rejecting any non-integer or out-of-range offset outside <code>[0..1_000_000]</code>.</li>
      <li><code>TODO 2</code>: Implement <code>getOrAssignDenseId(redis, externalId)</code> mapping arbitrary external IDs (<code>SNOWFLAKE_80000000</code>, <code>SE180042</code>) to dense 0-based integers using a hash + atomic <code>INCR</code> + <code>HSETNX</code> (note: a rare race on the exact same brand-new external ID leaves a 1-bit ID hole — acceptable in practice; bundle <code>HGET</code> + <code>INCR</code> + <code>HSET</code> in a Lua script from <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a> if strictly gap-free IDs are needed).</li>
      <li><code>TODO 3</code>: Load 200,000 dense IDs into <code>bench:bitmap</code> and <code>bench:set</code> via pipelined batches and print their exact <code>MEMORY USAGE</code> and ratio.</li>
      <li><code>TODO 4</code>: Set bits <code>7, 1042, 2091</code> on <code>active:range</code> and compare <code>BITCOUNT 0 150</code> (byte) vs <code>BITCOUNT 0 150 BIT</code> (Redis 7.0+); set bits <code>0, 1, 2, 4</code> on <code>lockers:alpha</code> and use <code>BITPOS lockers:alpha 0</code> to allocate the lowest free locker (<code>#3</code>, mark it set, then next free <code>#5</code>); on <code>quota:print:2026-12-06</code>, run <code>BITFIELD … OVERFLOW SAT INCRBY u8 #0 200</code> then <code>+100</code> to saturate at <code>255</code> without wrapping to 0.</li>
      <li><code>TODO 5</code>: Compute 3-day retention (<code>BITOP AND</code>), 3-day reach (<code>BITOP OR</code> with <code>EXPIRE 3600</code>), and day2-vs-day3 change (<code>BITOP XOR</code>).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 03-bitmap-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Sparse ID memory bomb (1 student = ~10 MB!) ===');
    const sparseStudentId = 80_000_000;
    await redis.setbit('active:2026-12-06:sparse', sparseStudentId, 1);
    const bitCount = await redis.bitcount('active:2026-12-06:sparse');
    const strLen = await redis.strlen('active:2026-12-06:sparse');
    const memBytes = await redis.call('MEMORY', 'USAGE', 'active:2026-12-06:sparse');
    console.log(&#96;BITCOUNT=&#36;{bitCount} (only 1 user!) STRLEN=&#36;{strLen} bytes MEMORY_USAGE=&#36;{memBytes} bytes&#96;);

    console.log('&#92;n=== Bug 2: BITCOUNT off-by-8 trap (default unit is BYTE, not BIT) ===');
    await redis.setbit('active:2026-12-06:range', 7, 1);
    await redis.setbit('active:2026-12-06:range', 1042, 1);
    await redis.setbit('active:2026-12-06:range', 2091, 1);
    const wrongByteCount = await redis.call('BITCOUNT', 'active:2026-12-06:range', 0, 150);
    console.log(&#96;BITCOUNT 0 150 (interpreted as BYTES 0..150 = bits 0..1207): &#36;{wrongByteCount} (expected 1 for bits 0..150!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Observed incident output:</strong></p>
<div class="out">=== Bug 1: Sparse ID memory bomb (1 student = ~10 MB!) ===
BITCOUNT=1 (only 1 user!) STRLEN=10000001 bytes MEMORY_USAGE=10010672 bytes

=== Bug 2: BITCOUNT off-by-8 trap (default unit is BYTE, not BIT) ===
BITCOUNT 0 150 (interpreted as BYTES 0..150 = bits 0..1207): 2 (expected 1 for bits 0..150!)</div>

<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 03-bitmap-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_BITMAP_OFFSET = 1_000_000;

export async function markActiveSafe(redis, key, offset) {
  <span class="tok-comment">// TODO 1: validate integer 0 &lt;= offset &lt;= MAX_BITMAP_OFFSET before calling SETBIT</span>
  throw new Error('TODO 1: implement markActiveSafe');
}

export async function getOrAssignDenseId(redis, externalId) {
  <span class="tok-comment">// TODO 2: map arbitrary externalId to a dense integer 0, 1, 2...</span>
  <span class="tok-comment">// stored in hash 'labflow:student:dense_map' using atomic counter 'labflow:student:next_id' + HSETNX.</span>
  <span class="tok-comment">// Note: a rare race on the same brand-new externalId leaves a 1-bit hole (acceptable; use Lua HGET+INCR+HSET in Ch. 7 for zero gaps).</span>
  throw new Error('TODO 2: implement getOrAssignDenseId');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Offset guard &amp; dense ID mapping ===');
    try {
      await markActiveSafe(redis, 'active:2026-12-06', 80_000_000);
    } catch (err) {
      console.log('Blocked sparse offset:', err.message);
    }
    const denseIds = [];
    for (const ext of ['SNOWFLAKE_80000000', 'SE180042', 'SE180099', 'SNOWFLAKE_80000000']) {
      const id = await getOrAssignDenseId(redis, ext);
      denseIds.push(&#96;&#36;{ext}-&gt;&#36;{id}&#96;);
      await markActiveSafe(redis, 'active:2026-12-06', id);
    }
    console.log('Dense mappings:', denseIds.join(', '));
    console.log('Safe bitmap STRLEN:', await redis.strlen('active:2026-12-06'), 'BITCOUNT:', await redis.bitcount('active:2026-12-06'));

    console.log('&#92;n=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===');
    <span class="tok-comment">// TODO 3: load 200,000 dense IDs (0..199999) into 'bench:bitmap' and 'bench:set' via pipeline batches,</span>
    <span class="tok-comment">// print STRLEN, BITCOUNT/SCARD, MEMORY USAGE for both and the memory ratio.</span>
    throw new Error('TODO 3: implement 200k Bitmap vs Set benchmark');

    console.log('&#92;n=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===');
    <span class="tok-comment">// TODO 4:</span>
    <span class="tok-comment">// 1) Set bits 7, 1042, 2091 on 'active:range'; compare BITCOUNT 0 150 (BYTE) vs BITCOUNT 0 150 BIT</span>
    <span class="tok-comment">// 2) Set bits 0, 1, 2, 4 on 'lockers:alpha'; call BITPOS lockers:alpha 0 (#3), SETBIT #3 = 1, call BITPOS again (#5)</span>
    <span class="tok-comment">// 3) On 'quota:print:2026-12-06', run BITFIELD ... OVERFLOW SAT INCRBY u8 #0 200, then +100 -&gt; saturates at 255</span>

    console.log('&#92;n=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===');
    <span class="tok-comment">// TODO 5: day1 [7,1042], day2 [1042,2091], day3 [7,1042,2091] -&gt; BITOP AND, OR (+EXPIRE 3600), XOR</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output after fixing</strong> (authoring run on macOS arm64, Redis 8.2.2 — exact <code>MEMORY USAGE</code> bytes vary slightly between Redis 7.4 and 8.x, while <code>STRLEN=25000</code> and the &gt;100&times; savings ratio hold everywhere):</p>
<div class="out">=== Part A: Offset guard &amp; dense ID mapping ===
Blocked sparse offset: Bitmap offset 80000000 out of allowed bounds [0..1000000]
Dense mappings: SNOWFLAKE_80000000-&gt;0, SE180042-&gt;1, SE180099-&gt;2, SNOWFLAKE_80000000-&gt;0
Safe bitmap STRLEN: 1 BITCOUNT: 3

=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===
Bitmap: STRLEN=25000 BITCOUNT=200000 MEMORY_USAGE=32800 bytes
Set:    SCARD=200000 MEMORY_USAGE=11145816 bytes
Ratio:  Set uses 339.8x more RAM than Bitmap

=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===
BITCOUNT 0 150 (BYTE)=2 | BITCOUNT 0 150 BIT=1
BITPOS allocated locker #3 -&gt; next free locker #5
BITFIELD u8 SAT quota: +200 -&gt; 200, +100 -&gt; 255 (saturated at 255, no wrap)

=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===
BITOP AND (all 3 days retained): 1
BITOP OR  (any of 3 days reach): 3 (ttl=3600s)
BITOP XOR (changed day2 vs day3): 1</div>
<p><strong>Done when:</strong> Sparse offset <code>80000000</code> is rejected loudly; <code>SNOWFLAKE_80000000</code> maps idempotently to <code>0</code> with <code>STRLEN=1</code>; 200k Bitmap uses <code>STRLEN=25000</code> and Set uses &gt;100&times; more RAM; <code>BITCOUNT … BIT</code> returns <code>1</code> while byte-mode returns <code>2</code>; <code>BITPOS</code> returns <code>#3</code> then <code>#5</code>; <code>BITFIELD</code> saturates at <code>255</code>; and <code>BITOP</code> prints <code>AND=1</code>, <code>OR=3</code> with TTL, <code>XOR=1</code>.</p>

<h4>Task 4 — Build campus-wide unique visitor analytics with HyperLogLog (100k UUIDs in 12 KB)</h4>
<p><strong>Why this step:</strong> Public LabFlow pages see anonymous guests identified by UUID cookies — not dense integers, so bitmaps cannot be used. HyperLogLog hashes every string into 16,384 registers (~12 KB fixed max) with ~0.81% standard error, supports free multi-key unions via <code>PFCOUNT</code>, and starts in a tiny sparse encoding so thousands of low-traffic page keys do not each cost 12 KB (<a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Lesson 3.4</a>). Equally important: knowing when approximate counts are <em>forbidden</em>.</p>
<p><strong>What to do:</strong> Save <code>04-hyperloglog-analytics.mjs</code> and complete <code>TODO 1–5</code>:</p>
<ol>
  <li><code>TODO 1</code>: Use <code>PFADD</code>, single-key <code>PFCOUNT</code>, on-the-fly multi-key <code>PFCOUNT</code> union, and <code>PFMERGE</code> across two days of room page visitors.</li>
  <li><code>TODO 2</code>: Load 100,000 unique UUID strings into both <code>uv:bench:hll</code> and <code>uv:bench:set</code> via pipelining; print <code>PFCOUNT</code>, <code>SCARD</code>, relative error %, <code>STRLEN</code> (<code>12304</code>), <code>MEMORY USAGE</code>, and RAM savings ratio.</li>
  <li><code>TODO 3</code>: Read <code>CONFIG GET hll-sparse-max-bytes</code> and measure <code>STRLEN</code> &amp; <code>MEMORY USAGE</code> after 3 items, 203 items, and 5,203 items to watch sparse &rarr; dense promotion.</li>
  <li><code>TODO 4</code>: Prove determinism (forward vs reversed insertion gives identical <code>PFCOUNT</code>) and build daily-per-page HLL keys (<code>uv:&lt;page&gt;:&lt;date&gt;</code> with <code>EXPIRE 86400</code>) to query 3-day page uniques and sitewide uniques in one <code>PFCOUNT</code> call.</li>
  <li><code>TODO 5</code>: Implement <code>chooseCardinalityStructure(...)</code> so billing invoices, list-adjacent counts, and membership/delete requirements never mistakenly pick HLL.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 04-hyperloglog-analytics.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function chooseCardinalityStructure({ needsExact, needsMembership, needsMemberList, needsDelete, denseIntIds }) {
  <span class="tok-comment">// TODO 5: return 'hll', 'bitmap', or 'set':</span>
  <span class="tok-comment">// - If needsMemberList -&gt; 'set' (neither bitmap nor HLL returns member lists directly)</span>
  <span class="tok-comment">// - If needsExact || needsMembership || needsDelete -&gt; denseIntIds ? 'bitmap' : 'set'</span>
  <span class="tok-comment">// - Otherwise (approximate unique count at scale) -&gt; 'hll'</span>
  throw new Error('TODO 5: implement chooseCardinalityStructure');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===');
    <span class="tok-comment">// TODO 1:</span>
    <span class="tok-comment">// - PFADD 'uv:/rooms/A101:2026-12-05' with 'uuid-1042', 'uuid-2091', 'uuid-1042' (PFCOUNT = 2)</span>
    <span class="tok-comment">// - PFADD 'uv:/rooms/A101:2026-12-06' with 'uuid-1042', 'uuid-7788' (PFCOUNT = 2)</span>
    <span class="tok-comment">// - Compute on-the-fly 2-day PFCOUNT union (3) and PFMERGE into 'uv:/rooms/A101:2days' (3).</span>
    throw new Error('TODO 1: implement basic PFADD / PFCOUNT / PFMERGE');

    console.log('&#92;n=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===');
    <span class="tok-comment">// TODO 2: load 100,000 strings &#96;vis:550e8400-e29b-41d4-a716-&#36;{String(i).padStart(12, '0')}&#96; (i = 0..99999)</span>
    <span class="tok-comment">// into 'uv:bench:hll' and 'uv:bench:set' via pipeline batches of 2000;</span>
    <span class="tok-comment">// print PFCOUNT, SCARD, relative error %, STRLEN, MEMORY USAGE for both, and RAM ratio.</span>

    console.log('&#92;n=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===');
    <span class="tok-comment">// TODO 3: read CONFIG GET hll-sparse-max-bytes, then on 'uv:grow':</span>
    <span class="tok-comment">// 1) PFADD 'a', 'b', 'c' (3 items) -&gt; measure STRLEN &amp; MEMORY USAGE</span>
    <span class="tok-comment">// 2) PFADD item:1 .. item:200 (203 total) -&gt; measure STRLEN &amp; MEMORY USAGE</span>
    <span class="tok-comment">// 3) PFADD item:201 .. item:5200 (5,203 total) -&gt; measure STRLEN, MEMORY USAGE, and PFCOUNT (5270 with these exact keys)</span>

    console.log('&#92;n=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===');
    <span class="tok-comment">// TODO 4:</span>
    <span class="tok-comment">// 1) Determinism: 2,000 items &#96;stu:SE&#36;{180000 + i}&#96; (i = 0..1999); PFADD forward to 'hll:det:fwd' and reversed to 'hll:det:rev'</span>
    <span class="tok-comment">// 2) Rollups: pages = ['/rooms/A101', '/rooms/B202', '/guides/oscilloscope'], days = ['2026-12-04', '2026-12-05', '2026-12-06'].</span>
    <span class="tok-comment">//    For each d (0..2) and p (0..2), PFADD 40 visitors &#96;u:&#36;{(i + d * 15 + p * 10) % 90}&#96; (i = 0..39) into &#96;uv:&#36;{pages[p]}:&#36;{days[d]}&#96; + EXPIRE 86400.</span>
    <span class="tok-comment">//    Query 3-day union for '/rooms/A101' (72) and sitewide union on '2026-12-06' (61) in 1 PFCOUNT call each.</span>

    console.log('&#92;n=== Part E: Exact vs approximate decision guard ===');
    <span class="tok-comment">// Calls chooseCardinalityStructure() on 4 LabFlow scenarios</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output after fixing</strong> (using the exact seed strings in the TODO comments above — if you pick your own item strings, exact HLL estimates like <code>98731</code>, <code>5270</code>, <code>1980</code>, <code>72</code>, <code>61</code> will differ slightly within ~2&sigma; of the 0.81% standard error while all invariant checks in "Done when" hold):</p>
<div class="out">=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===
Day 1 PFCOUNT: 2
Day 2 PFCOUNT: 2
On-the-fly 2-day PFCOUNT union: 3
PFMERGE stored 2-day PFCOUNT: 3

=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===
HLL: PFCOUNT=98731 STRLEN=12304 MEMORY_USAGE=14368 bytes
Set: SCARD=100000 MEMORY_USAGE=8772952 bytes
Error=1.27% (std error ~0.81%) | Set uses 610.6x more RAM

=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===
CONFIG hll-sparse-max-bytes=3000
After 3 items:    STRLEN=27 MEMORY_USAGE=80
After 203 items:  STRLEN=511 MEMORY_USAGE=800
After 5203 items: STRLEN=12304 MEMORY_USAGE=14368 PFCOUNT=5270

=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===
Determinism check: forward=1980 reverse=1980 identical=true
3-day uniques for /rooms/A101: 72
Sitewide uniques on 2026-12-06 (3 pages union): 61

=== Part E: Exact vs approximate decision guard ===
Campus-wide unique visitor dashboard (UUIDs) -&gt; hll
Monthly API billing invoice (unique customer UUIDs) -&gt; set
Post reaction count shown right next to user list -&gt; set
Daily active students (dense 0..99999 IDs, membership) -&gt; bitmap</div>
<p><strong>Done when:</strong> Part A deduplicates overlapping visitors across both days (union = <code>3</code>); Part B shows <code>STRLEN=12304</code>, relative error <code>&lt; 2.5%</code>, and Set using &gt;100&times; more RAM; Part C shows sparse <code>STRLEN &lt; 100</code> at 3 items growing to dense <code>12304</code> at 5,203 items; Part D prints <code>identical=true</code>; and Part E outputs <code>hll</code>, <code>set</code>, <code>set</code>, <code>bitmap</code>.</p>

<h4>Task 5 — Harden LabFlow's rate-limit shield: implement all 4 algorithms, scoped keys &amp; <code>RateLimit-*</code> headers</h4>
<p><strong>Why this step:</strong> Rate limiting is the quintessential Redis workload — and also the easiest place to ship subtle concurrency bugs (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Lesson 3.5</a>). Checking <code>GET</code> before calling <code>INCR</code> collapses under burst traffic; fixed windows allow 2&times; spikes at minute boundaries; exact algorithms (sorted set log and token bucket) require atomic Lua scripts (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>); and choosing the wrong key locks out an entire office/campus behind one NAT IP or lets attackers spoof <code>X-Forwarded-For</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>05-ratelimit-buggy.mjs</code> to reproduce all three incidents: <code>GET</code>-then-<code>INCR</code> leaking 40/40 requests past limit 20, fixed-window allowing 20/20 requests in 200 ms across a minute boundary (limit 10/min), and one global IP key starving Student B's <code>/api/ai/ask</code> after Student A polled <code>/api/health</code>.</li>
  <li>Save <code>05-ratelimit-fixed.mjs</code> and complete <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Implement <code>fixedWindowAtomic</code> using <code>INCR</code>-first + <code>EXPIRE … NX</code> in one <code>multi()</code> so 40 concurrent requests yield exact <code>20 allowed / 20 rejected</code>.</li>
      <li><code>TODO 2</code>: Implement <code>slidingWindowApprox</code> weighting the previous window by <code>1 - elapsed</code> (with 2&times; TTL so the previous bucket survives) and prove the 200 ms boundary burst is blocked (<code>weighted=10.98 &gt; 10</code>).</li>
      <li><code>TODO 3</code>: Implement <code>slidingWindowLogLua</code> using a single atomic Lua script (<code>ZREMRANGEBYSCORE</code> + <code>ZCARD</code> + conditional <code>ZADD</code> + <code>PEXPIRE</code>; Sorted Sets are covered in depth in <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Chapter 4</a>) for <code>/api/auth/login</code> (limit 5/60s, 30 concurrent &rarr; exact <code>5 allowed / 25 rejected</code>).</li>
      <li><code>TODO 4</code>: Implement <code>tokenBucketLua</code> using a Hash (<code>tokens</code>, <code>ts</code>) + lazy refill <code>math.min(cap, tokens + elapsed * rate / 1000)</code> inside one atomic Lua script, returning exact <code>retryAfterMs=500</code> when empty and refilling after +600 ms.</li>
      <li><code>TODO 5</code>: Implement <code>buildRateLimitKey</code> (scoped by user + route, IP fallback for unauthenticated routes) and <code>formatRateLimitHeaders</code> (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, plus <code>Retry-After</code> on 429).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 05-ratelimit-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function checkThenIncrementBuggy(redis, key, limit) {
  const current = Number(await redis.get(key)) || 0;
  if (current &gt;= limit) return false;
  await redis.incr(key);
  await redis.expire(key, 60, 'NX');
  return true;
}

async function fixedWindowAt(redis, id, limit, windowMs, nowMs) {
  const bucket = Math.floor(nowMs / windowMs);
  const key = &#96;rl:fw:&#36;{id}:&#36;{bucket}&#96;;
  const res = await redis.multi().incr(key).call('EXPIRE', key, String(Math.ceil(windowMs / 1000)), 'NX').exec();
  const count = res[0][1];
  return count &lt;= limit;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Check-then-increment race (limit=20, 40 concurrent requests) ===');
    const results = await Promise.all(
      Array.from({ length: 40 }, () =&gt; checkThenIncrementBuggy(redis, 'rl:bug:login:SE18042', 20))
    );
    const allowed = results.filter(Boolean).length;
    console.log(&#96;Limit=20 | Allowed=&#36;{allowed} (leaked &#36;{Math.max(0, allowed - 20)} extra requests!)&#96;);

    console.log('&#92;n=== Bug 2: Fixed-window 2x boundary burst (limit=10 per 60s) ===');
    let burstAllowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 100 * 60_000 + 59_900)) burstAllowed++;
    }
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 101 * 60_000 + 100)) burstAllowed++;
    }
    console.log(&#96;Limit=10/min | Allowed in 200ms across boundary: &#36;{burstAllowed}/20 (2x spike!)&#96;);

    console.log('&#92;n=== Bug 3: Global IP-only key causes campus NAT starvation ===');
    const campusIp = '203.0.113.10';
    for (let i = 0; i &lt; 10; i++) {
      await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000);
    }
    const studentBAllowed = await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000 + 500);
    console.log(&#96;Student B /api/ai/ask allowed after Student A polled /api/health: &#36;{studentBAllowed}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Observed incident output</strong> (exact leak count in Bug 1 varies slightly by event-loop timing, always &gt; 20):</p>
<div class="out">=== Bug 1: Check-then-increment race (limit=20, 40 concurrent requests) ===
Limit=20 | Allowed=40 (leaked 20 extra requests!)

=== Bug 2: Fixed-window 2x boundary burst (limit=10 per 60s) ===
Limit=10/min | Allowed in 200ms across boundary: 20/20 (2x spike!)

=== Bug 3: Global IP-only key causes campus NAT starvation ===
Student B /api/ai/ask allowed after Student A polled /api/health: false</div>

<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 05-ratelimit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

<span class="tok-comment">// Return contract: string (e.g. 'rl:u:&lt;userId&gt;:&lt;route&gt;' or 'rl:ip:&lt;ip&gt;:&lt;route&gt;')</span>
export function buildRateLimitKey({ userId, ip, route }) {
  <span class="tok-comment">// TODO 5a: scope by route AND userId (when authenticated), falling back to IP only when unauthenticated</span>
  throw new Error('TODO 5a: implement buildRateLimitKey');
}

<span class="tok-comment">// Return contract: { 'RateLimit-Limit': string, 'RateLimit-Remaining': string, 'RateLimit-Reset': string, 'Retry-After'?: string }</span>
export function formatRateLimitHeaders({ limit, remaining, resetSec, allowed, retryAfterSec }) {
  <span class="tok-comment">// TODO 5b: return RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, plus Retry-After when !allowed</span>
  throw new Error('TODO 5b: implement formatRateLimitHeaders');
}

<span class="tok-comment">// Return contract: { allowed: boolean, count: number, remaining: number, resetSec: number }</span>
export async function fixedWindowAtomic(redis, keyPrefix, limit, windowSec, nowMs = Date.now()) {
  <span class="tok-comment">// TODO 1: INCR-first inside multi() with EXPIRE key windowSec 'NX' — no check-then-increment race!</span>
  throw new Error('TODO 1: implement fixedWindowAtomic');
}

<span class="tok-comment">// Return contract: { allowed: boolean, weighted: number, count: number, prev: number, remaining: number }</span>
export async function slidingWindowApprox(redis, keyPrefix, limit, windowMs, nowMs = Date.now()) {
  <span class="tok-comment">// TODO 2: INCR cur, EXPIRE ceil(windowMs/500) NX, GET prev, weighted = count + prev * (1 - elapsed)</span>
  throw new Error('TODO 2: implement slidingWindowApprox');
}

<span class="tok-comment">// Return contract: { allowed: boolean, used: number, remaining: number }</span>
export async function slidingWindowLogLua(redis, key, limit, windowMs, nowMs, reqId) {
  <span class="tok-comment">// TODO 3: atomic Lua script running ZREMRANGEBYSCORE, ZCARD, conditional ZADD + PEXPIRE</span>
  throw new Error('TODO 3: implement slidingWindowLogLua');
}

<span class="tok-comment">// Return contract: { allowed: boolean, remaining: number, retryAfterMs: number }</span>
<span class="tok-comment">// Note: convert the Lua tostring(tokens) reply back to a JS number with Number(...) so remaining.toFixed(2) works!</span>
export async function tokenBucketLua(redis, key, ratePerSec, capacity, cost, nowMs) {
  <span class="tok-comment">// TODO 4: atomic Lua script using HMGET(tokens, ts), lazy refill capped at capacity,</span>
  <span class="tok-comment">// deduct cost if enough tokens else compute retryAfterMs</span>
  throw new Error('TODO 4: implement tokenBucketLua');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===');
    const a1 = await Promise.all(
      Array.from({ length: 40 }, () =&gt; fixedWindowAtomic(redis, 'rl:fw:u:SE18042:/api/rooms', 20, 60, 100 * 60_000))
    );
    console.log(&#96;Limit=20 | Allowed=&#36;{a1.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a1.filter((x) =&gt; !x.allowed).length}&#96;);

    console.log('&#92;n=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===');
    let w1Allowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      const r = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 100 * 60_000 + 59_900);
      if (r.allowed) w1Allowed++;
    }
    const crossCheck = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 101 * 60_000 + 100);
    console.log(&#96;Window 100 (59.9s) allowed=&#36;{w1Allowed}/10 | Window 101 (60.1s) first req allowed=&#36;{crossCheck.allowed} weighted=&#36;{crossCheck.weighted.toFixed(2)}&#96;);

    console.log('&#92;n=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===');
    const baseNow = 1_796_540_000_000;
    const a3 = await Promise.all(
      Array.from({ length: 30 }, (_, i) =&gt;
        slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + i, &#96;req-&#36;{i}&#96;)
      )
    );
    const afterExpiry = await slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + 60_100, 'req-after');
    console.log(&#96;Limit=5 | Concurrent Allowed=&#36;{a3.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a3.filter((x) =&gt; !x.allowed).length} | After 60.1s allowed=&#36;{afterExpiry.allowed} used=&#36;{afterExpiry.used}&#96;);

    console.log('&#92;n=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===');
    const tbKey = 'rl:tb:u:SE18042:/api/ai/ask';
    const burst = [];
    for (let i = 0; i &lt; 7; i++) {
      burst.push(await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_000));
    }
    const denied6 = burst[5];
    const afterRefill = await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_600);
    console.log(&#96;7 burst reqs at t=0: allowed=&#36;{burst.filter((x) =&gt; x.allowed).length} rejected=&#36;{burst.filter((x) =&gt; !x.allowed).length}&#96;);
    console.log(&#96;Req #6 denied: retryAfterMs=&#36;{denied6.retryAfterMs} remaining=&#36;{denied6.remaining.toFixed(2)}&#96;);
    console.log(&#96;After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=&#36;{afterRefill.allowed} remaining=&#36;{afterRefill.remaining.toFixed(2)}&#96;);

    console.log('&#92;n=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===');
    const kHealth = buildRateLimitKey({ userId: 'SE18042', ip: '203.0.113.10', route: '/api/health' });
    const kAiOther = buildRateLimitKey({ userId: 'SE18099', ip: '203.0.113.10', route: '/api/ai/ask' });
    const kAnonLogin = buildRateLimitKey({ userId: null, ip: '203.0.113.10', route: '/api/auth/login' });
    for (let i = 0; i &lt; 10; i++) await fixedWindowAtomic(redis, kHealth, 10, 60, 200 * 60_000);
    const otherUserRes = await fixedWindowAtomic(redis, kAiOther, 10, 60, 200 * 60_000 + 500);
    console.log(&#96;Keys: health=&#36;{kHealth} | ai=&#36;{kAiOther} | anon=&#36;{kAnonLogin}&#96;);
    console.log(&#96;Student B /api/ai/ask allowed=&#36;{otherUserRes.allowed} remaining=&#36;{otherUserRes.remaining}&#96;);
    console.log('429 Headers:', JSON.stringify(formatRateLimitHeaders({
      limit: 5,
      remaining: 0,
      resetSec: 1,
      allowed: false,
      retryAfterSec: Math.ceil(denied6.retryAfterMs / 1000),
    })));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output after fixing:</strong></p>
<div class="out">=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===
Limit=20 | Allowed=20 Rejected=20

=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===
Window 100 (59.9s) allowed=10/10 | Window 101 (60.1s) first req allowed=false weighted=10.98

=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===
Limit=5 | Concurrent Allowed=5 Rejected=25 | After 60.1s allowed=true used=1

=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===
7 burst reqs at t=0: allowed=5 rejected=2
Req #6 denied: retryAfterMs=500 remaining=0.00
After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=true remaining=0.20

=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===
Keys: health=rl:u:SE18042:/api/health | ai=rl:u:SE18099:/api/ai/ask | anon=rl:ip:203.0.113.10:/api/auth/login
Student B /api/ai/ask allowed=true remaining=9
429 Headers: {"RateLimit-Limit":"5","RateLimit-Remaining":"0","RateLimit-Reset":"1","Retry-After":"1"}</div>
<p><strong>Done when:</strong> Algo 1 allows exact <code>20/40</code>; Algo 2 rejects the boundary request (<code>allowed=false</code>, <code>weighted=10.98</code>); Algo 3 allows exact <code>5/30</code> and recovers after <code>60.1s</code>; Algo 4 allows a burst of <code>5</code>, returns <code>retryAfterMs=500</code> on #6, and refills after <code>+600ms</code>; and Part E isolates Student B's <code>/api/ai/ask</code> while returning all four HTTP rate-limit headers.</p>

<h4>Task 6 — Mystery PR audit: spot the hidden bugs yourself &amp; prove them with measurements</h4>
<p><strong>Why this step:</strong> In Tasks 1–5 the incident scripts told you what was broken upfront. In real pull-request reviews nobody labels the buggy lines for you — code that looks clean and passes a 1-request smoke test still ships subtle Redis outages to production. This short audit trains you to read Redis commands critically, pinpoint faulty lines on your own, back up every finding with a live measurement, and verify your fix with the exact same probes.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save <code>06-mystery-pr-audit.mjs</code> and run it once to confirm your teammate's 1-request smoke test passes cleanly.</li>
  <li>Read <code>allowBookingPr</code> line by line (<code>L1–L8</code>) <strong>without</strong> opening Hints or the Reference solution. Identify every bug hidden in those 8 lines.</li>
  <li>Complete <code>TODO 1</code> by writing two live Redis probes against <code>allowBookingPr</code>:
    <ul>
      <li><strong>Probe A (key lifecycle / expiration):</strong> Inspect <code>TTL</code> and <code>INFO keyspace</code> after 1 request and after 6 sequential requests.</li>
      <li><strong>Probe B (concurrency burst):</strong> Fire 20 parallel requests via <code>Promise.all</code> for a fresh student (<code>limit = 5</code>) and count allowed vs rejected requests.</li>
    </ul>
  </li>
  <li>Write down the exact faulty line numbers (<code>L1–L8</code>) and why each line fails, then complete <code>TODO 2</code> by implementing <code>allowBookingFixed</code> and re-running the exact same two probes against it.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mystery PR starter: 06-mystery-pr-audit.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function allowBookingPr(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;                     <span class="tok-comment">// L1</span>
  const current = Number(await redis.get(key)) || 0;         <span class="tok-comment">// L2</span>
  if (current === 0) {                                       <span class="tok-comment">// L3</span>
    await redis.expire(key, windowSec);                      <span class="tok-comment">// L4</span>
  }
  if (current &gt;= limit) {                                    <span class="tok-comment">// L5</span>
    return { allowed: false, count: current };               <span class="tok-comment">// L6</span>
  }
  const next = await redis.incr(key);                        <span class="tok-comment">// L7</span>
  return { allowed: true, count: next };                     <span class="tok-comment">// L8</span>
}

<span class="tok-comment">// Return contract: { allowed: boolean, count: number, remaining: number }</span>
export async function allowBookingFixed(redis, studentId, limit = 5, windowSec = 60) {
  <span class="tok-comment">// TODO 2: rewrite allowBookingPr so every bug you measured in TODO 1 is eliminated</span>
  throw new Error('TODO 2: implement allowBookingFixed');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log("=== Teammate's naive smoke test ===");
    const first = await allowBookingPr(redis, 'SE18042', 5, 60);
    console.log('Smoke test (1 req):', JSON.stringify(first));

    <span class="tok-comment">// TODO 1: Write Probe A (TTL + INFO keyspace after 1 and 6 requests) and</span>
    <span class="tok-comment">// Probe B (20 concurrent Promise.all requests, limit = 5) against allowBookingPr,</span>
    <span class="tok-comment">// pinpoint the faulty lines (L1..L8), then run the exact same probes on allowBookingFixed!</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Teammate's initial smoke-test output</strong> (looks completely fine until your probes expose the hidden bugs):</p>
<div class="out">=== Teammate's naive smoke test ===
Smoke test (1 req): {"allowed":true,"count":1}</div>
<p><strong>Done when:</strong> You name the exact faulty lines in <code>allowBookingPr</code> and explain why each fails; your live probes against <code>allowBookingPr</code> capture measured Redis proof of every hidden bug (both lifecycle/TTL and concurrent burst); and re-running the exact same probes on <code>allowBookingFixed</code> confirms <code>TTL &gt; 0</code>, <code>keys === expires</code> in <code>INFO keyspace</code>, and exact <code>5 allowed / 15 rejected</code> under 20 parallel requests.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Checking a rate limit with <code>GET</code> before calling <code>INCR</code> (or updating a JSON string with <code>GET</code> + <code>SET</code>).</strong> Both bugs look completely clean in unit tests and fail catastrophically under concurrent traffic. Two requests read <code>19</code> at the same millisecond, both pass <code>&lt; 20</code>, and both call <code>INCR</code> — under 40 parallel requests, our incident script leaked 20 extra requests past a limit of 20. Fix: make <code>INCR</code> itself the check (increment first, compare the returned value against the limit), or move multi-step read-decide-write logic into a single Lua script. For partial object updates, switch from serialized JSON strings to a Hash (<code>HSET</code>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Passing raw user IDs (Snowflake, DB sequences, UUIDs) or unsanitized offsets into <code>SETBIT</code> / <code>SETRANGE</code>.</strong> Unlike every other Redis data type, bitmap and <code>SETRANGE</code> memory scales with the <em>highest offset touched</em>, not the number of entries. One <code>SETBIT active 4000000000 1</code> allocates 500 MB in a single blocking call on the main thread — an instant denial-of-service vector if an attacker controls the offset. Always enforce a strict upper bound in code before calling <code>SETBIT</code>/<code>SETRANGE</code>, maintain a dense internal ID map for bitmaps, or switch to HyperLogLog/Set for UUIDs.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Putting HyperLogLog next to a visible list or invoice, and forgetting <code>BIT</code> on <code>BITCOUNT</code>.</strong> Showing a HyperLogLog count of <code>46</code> right next to a list of <code>47</code> names destroys user trust; putting a ~0.81% approximate count on a billing invoice is a financial bug. Reserve HLL for large-scale analytics where no human reconciles the count against an enumerated list. Similarly, <code>BITCOUNT key 0 150</code> counts <em>bytes</em> (bits 0–1,207) unless you explicitly pass the Redis 7.0+ <code>BIT</code> flag.</p></div>
<ul>
  <li><strong>Symptom:</strong> Counter keys accumulate forever in <code>INFO keyspace</code> (<code>keys &gt; expires</code>). <strong>Cause:</strong> Calling <code>EXPIRE</code> only when <code>count === 1</code> — any crash or race between <code>INCR</code> and <code>EXPIRE</code> leaves an immortal key. <strong>Fix:</strong> Pipeline <code>EXPIRE key ttl NX</code> (Redis 7.0+) on <em>every</em> increment so missed TTLs heal automatically.</li>
  <li><strong>Symptom:</strong> Attackers bypass IP rate limits trivially behind nginx/Cloudflare. <strong>Cause:</strong> Reading raw <code>X-Forwarded-For</code> headers directly or setting Express <code>trust proxy</code> to <code>true</code> blindly lets any client forge arbitrary IPs and earn infinite buckets. <strong>Fix:</strong> Configure exact proxy hop depth (see <a href="/courses/docker/learn?lessonSlug=dk-10-5-nginx-lap-rap">Docker 10.5 — nginx in front</a>) and prefer authenticated <code>userId + route</code> keys.</li>
  <li><strong>Symptom:</strong> <code>ioredis</code> <code>multi().exec()</code> returns nested arrays like <code>[[null, 1], [null, 1]]</code> instead of <code>[1, 1]</code>, causing <code>NaN</code> in weighted sliding window math. <strong>Cause:</strong> Unlike <code>node-redis</code>, <code>ioredis</code> wraps each command result as <code>[err, value]</code>. <strong>Fix:</strong> Always unpack <code>res[0][1]</code> and <code>res[2][1]</code> (and check <code>res[i][0]</code> for errors).</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Direction to think (open first if stuck)</summary>
<ul>
  <li><strong>Task 1:</strong> Why does 44 bytes mark the exact cliff between <code>embstr</code> and <code>raw</code>? Think of jemalloc's 64-byte slab minus headers. And to reclaim <code>APPEND</code> over-allocation, what command allocates an exact-sized SDS buffer?</li>
  <li><strong>Task 2:</strong> Why can't <code>if (count === 1) await redis.expire(...)</code> ever recover once a crash skips the second line? What Redis 7.0+ flag makes calling <code>EXPIRE</code> on every bump safe without resetting the window?</li>
  <li><strong>Task 3:</strong> If external IDs look like <code>SNOWFLAKE_80000000</code>, how can you assign each newly seen external ID a sequential <code>0, 1, 2…</code> integer safely across concurrent workers?</li>
  <li><strong>Task 4:</strong> Does HyperLogLog support membership checks or deleting a member? Use those two missing operations as your rule for <code>chooseCardinalityStructure</code>.</li>
  <li><strong>Task 5:</strong> Why does Lua return strings (<code>tostring(tokens)</code>) for fractional token counts instead of Lua numbers? Recall that Redis truncates Lua numbers to integers when converting back to RESP!</li>
  <li><strong>Task 6:</strong> Trace <code>allowBookingPr</code> on the very first request when the key does not exist yet in Redis — what does <code>EXPIRE</code> return on a missing key? Then trace 20 requests hitting line <code>L2</code> at the exact same millisecond.</li>
</ul>
</details>

<details><summary>Hint 2 — Exact Redis commands and formulas</summary>
<ul>
  <li><strong>Task 1:</strong> <code>redis.call('SET', key, 'tok-2', 'XX', 'KEEPTTL', 'GET')</code> swaps atomically without resetting TTL. In <code>compactAppendedString</code>, use <code>await redis.set(key, val, 'KEEPTTL')</code> (Redis &ge; 6.0) directly — do <em>not</em> read <code>PTTL</code> and pass <code>PX pttl</code> (that drifts TTL and adds an extra non-atomic step). Also remember that <code>GET</code> + <code>SET … KEEPTTL</code> is only safe once no writer is still calling <code>APPEND</code>; otherwise wrap it in <code>WATCH</code>/<code>MULTI</code> or a Lua script (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>).</li>
  <li><strong>Task 2:</strong> <code>redis.multi().incr(key).call('EXPIRE', key, String(ttlSeconds), 'NX').exec()</code> returns <code>res[0][1]</code> as the new integer count.</li>
  <li><strong>Task 3:</strong> For dense ID assignment: check <code>HGET</code>; if missing, <code>nextId = (await redis.incr('labflow:student:next_id')) - 1</code>, then <code>HSETNX</code> so concurrent callers never assign two different dense IDs to the same external ID. Note the trade-off: if two workers race on the exact same brand-new external ID, the loser burns one integer and leaves a 1-bit hole in the bitmap (acceptable in practice since each hole costs only 1 bit); if you need strictly gap-free sequential IDs, bundle <code>HGET</code> + <code>INCR</code> + <code>HSET</code> into a single Lua script (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>). For quota saturation: <code>redis.call('BITFIELD', key, 'OVERFLOW', 'SAT', 'INCRBY', 'u8', '#0', '100')</code>.</li>
  <li><strong>Task 4:</strong> Multi-key <code>PFCOUNT</code> accepts spread keys: <code>redis.pfcount(...days.map(d =&gt; ...))</code>. Relative error is <code>Math.abs(hllEst - setExact) / setExact * 100</code>.</li>
  <li><strong>Task 5:</strong> In weighted sliding window, set TTL to <code>Math.ceil(windowMs / 500)</code> (2&times; window) so <code>cur - 1</code> never expires before <code>cur</code> finishes. In Token Bucket Lua, <code>retryAfterMs = math.ceil(((cost - tokens) / rate) * 1000.0)</code> and convert the returned string token count with <code>Number(...)</code>.</li>
  <li><strong>Task 6:</strong> In <code>allowBookingPr</code>, check lines <code>L3–L4</code> (calling <code>EXPIRE</code> before <code>INCR</code> creates the key) and <code>L2 / L5 / L7</code> (check-then-increment race). Replace the whole function with a single <code>multi().incr(key).call('EXPIRE', key, String(windowSec), 'NX').exec()</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Key snippets for Lua rate limiters &amp; EXPIRE NX</summary>
<pre><code class="language-javascript"><span class="tok-comment">// Self-healing time-bucket bump (ioredis)</span>
const res = await redis.multi()
  .incr(key)
  .call('EXPIRE', key, String(ttlSeconds), 'NX')
  .exec();
const count = res[0][1];

<span class="tok-comment">// Sliding Window Log Lua skeleton (pass KEYS[1], ARGV: now, window, limit, uniqueMember)</span>
<span class="tok-comment">// 1. redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)</span>
<span class="tok-comment">// 2. local used = redis.call('ZCARD', KEYS[1])</span>
<span class="tok-comment">// 3. if used &gt;= limit then return {0, used} end</span>
<span class="tok-comment">// 4. redis.call('ZADD', KEYS[1], now, member)</span>
<span class="tok-comment">// 5. redis.call('PEXPIRE', KEYS[1], window)</span>
<span class="tok-comment">// 6. return {1, used + 1}</span>

<span class="tok-comment">// Token Bucket Lua note: return tostring(tokens) so Redis does NOT truncate floats to integers!</span></code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — String encodings, modern <code>SET</code>, clamped <code>SETRANGE</code>, <code>APPEND</code> compaction, Hash &amp; URL cache</td><td>1.5</td><td>Buggy run reproduces all 4 issues; fixed run proves <code>int</code>/<code>embstr</code>/<code>raw</code> + one-way promotion, blocks offset <code>5000000</code>, saves bytes using <code>SET … KEEPTTL</code>, keeps both Hash fields, and cuts concurrent PING avg sharply vs 4 MB blob.</td></tr>
    <tr><td>Task 2 — Atomic <code>INCR</code>, full family, integer minor-unit deposits &amp; self-healing <code>EXPIRE NX</code></td><td>1.5</td><td>Buggy run drops increments and leaves <code>TTL=-1</code>; fixed run prints exact <code>Actual=2000</code>, triggers non-integer &amp; overflow errors, settles exact <code>0 cents</code>, repairs <code>m:1002</code>, and reaches <code>keys=3,expires=3</code>.</td></tr>
    <tr><td>Task 3 — Bitmap offset guard, dense ID map, 200k benchmark, <code>BITCOUNT BIT</code>, <code>BITPOS</code>, <code>BITFIELD</code>, <code>BITOP</code></td><td>2</td><td>Buggy run shows 10 MB for 1 bit and off-by-8 count <code>2</code>; fixed run blocks <code>80000000</code>, maps dense IDs, proves &gt;100&times; RAM savings vs Set, gets <code>BITCOUNT BIT=1</code>, allocates locker <code>#3</code>, saturates at <code>255</code>, and outputs <code>AND=1/OR=3/XOR=1</code>.</td></tr>
    <tr><td>Task 4 — HyperLogLog 100k UUID benchmark, sparse&rarr;dense, determinism, rollups &amp; policy guard</td><td>1.5</td><td>100k HLL uses <code>STRLEN=12304</code> with error <code>&lt; 2.5%</code> and &gt;100&times; less RAM than Set; sparse&rarr;dense progression shown; <code>identical=true</code>; 3-day &amp; sitewide unions computed; all 4 policy cases classified accurately.</td></tr>
    <tr><td>Task 5 — All 4 rate limiters + scoped keys &amp; standard HTTP headers</td><td>2</td><td>Buggy run leaks race requests, allows 20/20 boundary burst, and starves Student B; fixed run gives exact <code>20/40</code> (Fixed), <code>allowed=false</code> (Weighted), exact <code>5/30</code> (Lua Log), <code>retryAfterMs=500</code> + refill (Lua Token Bucket), and isolated scoped keys + 429 headers.</td></tr>
    <tr><td>Task 6 — Mystery PR audit: hidden bug diagnosis, measured proof &amp; atomic fix</td><td>1.5</td><td>Pinpoints both hidden bugs (<code>L3–L4</code> <code>EXPIRE</code> before key creation &amp; <code>L2/L5/L7</code> race), proves them with live <code>TTL=-1</code>, <code>expires=0</code>, and <code>20/20</code> burst metrics, and verifies <code>TTL=60s</code>, <code>keys===expires</code>, and exact <code>5/20</code> after fixing.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 11 scripts execute cleanly with exit code 0 on local Redis 7.4+/8.x; zero <code>GET</code>-then-<code>SET</code> races or unbounded offsets remain.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Every script below ran verbatim against local Redis 8.2.2 (ports 19121–19126) and produced the exact <code>.out</code> outputs shown in Tasks 1–6.</p>

<p><strong>1. Task 1 solution — <code>01-string-audit-fixed.mjs</code>:</strong> Note how <code>compactAppendedString</code> uses <code>SET key val KEEPTTL</code> (Redis &ge; 6.0) instead of reading <code>PTTL</code> and calling <code>PX pttl</code> — eliminating TTL drift and staying consistent with TODO 2 (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>). Because <code>GET</code> + <code>SET … KEEPTTL</code> is still two separate commands, only compact once writers have stopped calling <code>APPEND</code> (otherwise wrap it in <code>WATCH</code>/<code>MULTI</code> or a Lua script in <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a> so a concurrent <code>APPEND</code> is never overwritten). Meanwhile, replacing the 4 MB floor plan with a 59-byte Cloudflare R2 URL eliminates the 4 MB memcpy stall on Redis's single thread.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 01-string-audit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_SETRANGE_OFFSET = 4096;

export async function safeSetRange(redis, key, offset, value) {
  if (!Number.isInteger(offset) || offset &lt; 0 || offset &gt; MAX_SETRANGE_OFFSET) {
    throw new RangeError(&#96;SETRANGE offset &#36;{offset} out of allowed bounds [0..&#36;{MAX_SETRANGE_OFFSET}]&#96;);
  }
  return redis.setrange(key, offset, value);
}

export async function compactAppendedString(redis, key) {
  <span class="tok-comment">// Warning: GET + SET ... KEEPTTL is two commands — only safe after writers stop calling APPEND.</span>
  <span class="tok-comment">// If concurrent APPENDs may still arrive, wrap compaction in WATCH/MULTI or a Lua script (Chapter 7).</span>
  const val = await redis.get(key);
  if (val === null) return null;
  await redis.set(key, val, 'KEEPTTL');
  return val.length;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Three encodings &amp; 44-byte boundary ===');
    await redis.set('enc:int', '42');
    await redis.set('enc:emb44', 'x'.repeat(44));
    await redis.set('enc:raw45', 'x'.repeat(45));
    await redis.set('enc:promo', 'short text');
    const promoBefore = await redis.call('OBJECT', 'ENCODING', 'enc:promo');
    await redis.append('enc:promo', '!');
    const promoAfter = await redis.call('OBJECT', 'ENCODING', 'enc:promo');

    for (const k of ['enc:int', 'enc:emb44', 'enc:raw45', 'enc:promo']) {
      const enc = await redis.call('OBJECT', 'ENCODING', k);
      const len = await redis.strlen(k);
      const mem = await redis.call('MEMORY', 'USAGE', k);
      console.log(&#96;&#36;{k.padEnd(10)} STRLEN=&#36;{String(len).padEnd(3)} ENCODING=&#36;{String(enc).padEnd(7)} MEMORY_USAGE=&#36;{mem}&#96;);
    }
    console.log(&#96;One-way promotion on 11-byte string: &#36;{promoBefore} -&gt; &#36;{promoAfter}&#96;);

    console.log('&#92;n=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===');
    const lock1 = await redis.set('lock:room:A101', 'tok-1', 'EX', 60, 'NX');
    const lock2 = await redis.set('lock:room:A101', 'tok-2', 'EX', 60, 'NX');
    const swapped = await redis.call('SET', 'lock:room:A101', 'tok-2', 'XX', 'KEEPTTL', 'GET');
    const lockTtl = await redis.ttl('lock:room:A101');
    console.log(&#96;NX acquire #1=&#36;{lock1}, #2=&#36;{lock2}&#96;);
    console.log(&#96;XX KEEPTTL GET oldValue=&#36;{swapped}, newValue=&#36;{await redis.get('lock:room:A101')}, ttl=&#36;{lockTtl}s&#96;);

    await redis.set('mset:k1', 'existing');
    const msetnxRes = await redis.msetnx('mset:k1', 'new1', 'mset:k2', 'new2');
    console.log(&#96;MSETNX when k1 exists -&gt; &#36;{msetnxRes}, k2=&#36;{await redis.get('mset:k2')}&#96;);

    try {
      await redis.call('SET', 'bad:opt', 'v', 'IDLE', '0');
    } catch (err) {
      console.log(&#96;Unknown option rejected loudly: &#36;{err.message}&#96;);
    }

    console.log('&#92;n=== Part C: GETRANGE / clamped SETRANGE ===');
    await redis.set('log:2026-12-06', 'GET /home 200 GET /api 401 POST /login 200');
    console.log('GETRANGE 0 12:', await redis.getrange('log:2026-12-06', 0, 12));
    console.log('GETRANGE -9 -1:', await redis.getrange('log:2026-12-06', -9, -1));
    await safeSetRange(redis, 'log:2026-12-06', 10, '404');
    console.log('After safeSetRange(10, "404"):', await redis.getrange('log:2026-12-06', 0, 20));
    await safeSetRange(redis, 'rec:padded', 10, 'hello');
    console.log('Zero-padded STRLEN:', await redis.strlen('rec:padded'));
    try {
      await safeSetRange(redis, 'rec:padded', 5_000_000, 'x');
    } catch (err) {
      console.log('Blocked giant offset:', err.message);
    }

    console.log('&#92;n=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===');
    const chunk100 = '0123456789'.repeat(10);
    for (let i = 0; i &lt; 165; i++) {
      await redis.append('labflow:buf:sensor', chunk100);
    }
    const beforeMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    await compactAppendedString(redis, 'labflow:buf:sensor');
    const afterMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    const finalLen = await redis.strlen('labflow:buf:sensor');
    console.log(&#96;STRLEN=&#36;{finalLen} MEMORY_USAGE before=&#36;{beforeMem} -&gt; after=&#36;{afterMem} (saved &#36;{beforeMem - afterMem} bytes)&#96;);

    console.log('&#92;n=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===');
    await redis.hset('labflow:room:A101:hash', 'room', 'A101', 'seats', '40', 'lastSeen', '0', 'projector', 'off');
    await Promise.all([
      redis.hset('labflow:room:A101:hash', 'lastSeen', '1796540000'),
      redis.hset('labflow:room:A101:hash', 'projector', 'on'),
    ]);
    console.log('Concurrent HSET result (both fields preserved):', JSON.stringify(await redis.hgetall('labflow:room:A101:hash')));

    const r2Url = 'https://cdn.labflow.internal/floorplans/alpha-floor2-v3.png';
    await redis.set('cache:v2:floorplan:alpha-2:url', r2Url, 'EX', 3600);
    let probing = true;
    const urlPings = [];
    const probeLoop = (async () =&gt; {
      while (probing) {
        const t0 = performance.now();
        await probe.ping();
        urlPings.push(performance.now() - t0);
      }
    })();
    for (let i = 0; i &lt; 120; i++) {
      await redis.get('cache:v2:floorplan:alpha-2:url');
    }
    probing = false;
    await probeLoop;
    const avg = (arr) =&gt; (arr.reduce((a, b) =&gt; a + b, 0) / arr.length).toFixed(2);
    const max = (arr) =&gt; Math.max(...arr).toFixed(2);
    console.log(&#96;URL string STRLEN=&#36;{await redis.strlen('cache:v2:floorplan:alpha-2:url')} (&#36;{urlPings.length} PING samples): avg=&#36;{avg(urlPings)}ms max=&#36;{max(urlPings)}ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>2. Task 2 solution — <code>02-counters-fixed.mjs</code>:</strong> Putting <code>EXPIRE key ttlSeconds NX</code> right beside <code>INCR</code> inside <code>multi()</code> guarantees both single-round-trip latency and automatic self-healing if any previous key ever lost its TTL.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 02-counters-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function bumpWindowCounter(redis, metric, bucket, ttlSeconds = 3600) {
  const key = &#96;views:&#36;{metric}:m:&#36;{bucket}&#96;;
  const res = await redis.multi()
    .incr(key)
    .call('EXPIRE', key, String(ttlSeconds), 'NX')
    .exec();
  return res[0][1];
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===');
    await Promise.all(
      Array.from({ length: 50 }, async () =&gt; {
        for (let i = 0; i &lt; 40; i++) {
          await redis.incr('views:room:A101');
        }
      })
    );
    const total = await redis.get('views:room:A101');
    const enc = await redis.call('OBJECT', 'ENCODING', 'views:room:A101');
    console.log(&#96;Expected=2000 Actual=&#36;{total} ENCODING=&#36;{enc}&#96;);

    console.log('&#92;n=== Part B: Full INCR family + loud type &amp; overflow errors ===');
    console.log('INCR missing key:', await redis.incr('cnt:demo'));
    console.log('INCRBY 25:', await redis.incrby('cnt:demo', 25));
    console.log('DECRBY 10:', await redis.decrby('cnt:demo', 10));
    console.log('DECR:', await redis.decr('cnt:demo'));
    console.log('INCRBYFLOAT 0.5:', await redis.incrbyfloat('cnt:demo', 0.5));
    console.log('HINCRBY stats:room:A101 bookings 3:', await redis.hincrby('stats:room:A101', 'bookings', 3));
    console.log('ZINCRBY board:rooms 10 A101:', await redis.zincrby('board:rooms', 10, 'A101'));

    await redis.set('cnt:notnum', 'abc');
    try {
      await redis.incr('cnt:notnum');
    } catch (err) {
      console.log('Non-integer error:', err.message);
    }

    await redis.set('cnt:max64', '9223372036854775807');
    try {
      await redis.incr('cnt:max64');
    } catch (err) {
      console.log('64-bit overflow error:', err.message);
    }

    console.log('&#92;n=== Part C: Exact integer minor-unit deposits (no float drift) ===');
    await redis.incrby('deposit:cents:SE18042', 10);
    await redis.incrby('deposit:cents:SE18042', 20);
    const balCents = Number(await redis.get('deposit:cents:SE18042'));
    const afterRefund = await redis.decrby('deposit:cents:SE18042', 30);
    console.log(&#96;Deposit cents=&#36;{balCents} (display $&#36;{(balCents / 100).toFixed(2)}) -&gt; after refund=&#36;{afterRefund} cents&#96;);

    console.log('&#92;n=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===');
    await redis.flushdb();
    await redis.incr('views:room:A101:m:1002');
    console.log('Before repair TTL of m:1002:', await redis.ttl('views:room:A101:m:1002'));

    for (let i = 0; i &lt; 5; i++) await bumpWindowCounter(redis, 'room:A101', 1001, 3600);
    for (let i = 0; i &lt; 3; i++) await bumpWindowCounter(redis, 'room:A101', 1002, 3600);
    await bumpWindowCounter(redis, 'room:A101', 1004, 3600);

    const range = await redis.mget(
      'views:room:A101:m:1001',
      'views:room:A101:m:1002',
      'views:room:A101:m:1003',
      'views:room:A101:m:1004'
    );
    console.log('MGET [1001..1004]:', JSON.stringify(range), '-&gt; normalized:', JSON.stringify(range.map((v) =&gt; Number(v || 0))));
    console.log('After repair TTL of m:1002 (&gt;0):', (await redis.ttl('views:room:A101:m:1002')) &gt; 0);

    const ks = await redis.info('keyspace');
    const db0Line = ks.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? '';
    console.log('INFO keyspace (keys === expires):', db0Line);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>3. Task 3 solution — <code>03-bitmap-fixed.mjs</code>:</strong> Combining <code>MAX_BITMAP_OFFSET</code> validation with a dense 0-based ID map prevents sparse-ID memory bombs while preserving the ~340&times; RAM advantage over Sets. Notice the concurrency nuance in <code>getOrAssignDenseId</code>: if two workers concurrently register the exact same new <code>externalId</code>, both run <code>INCR</code> and the <code>HSETNX</code> loser discards its integer — creating a 1-bit ID hole in the bitmap. In practice this is acceptable because each hole wastes only 1 bit; if you ever need strictly gap-free sequential IDs, bundle <code>HGET</code> + <code>INCR</code> + <code>HSET</code> into one atomic Lua script (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>).</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 03-bitmap-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_BITMAP_OFFSET = 1_000_000;

export async function markActiveSafe(redis, key, offset) {
  if (!Number.isInteger(offset) || offset &lt; 0 || offset &gt; MAX_BITMAP_OFFSET) {
    throw new RangeError(&#96;Bitmap offset &#36;{offset} out of allowed bounds [0..&#36;{MAX_BITMAP_OFFSET}]&#96;);
  }
  return redis.setbit(key, offset, 1);
}

export async function getOrAssignDenseId(redis, externalId) {
  <span class="tok-comment">// Note: a rare race on the same new externalId discards the HSETNX loser's INCR value</span>
  <span class="tok-comment">// (leaving a 1-bit hole — acceptable in practice; use a single Lua HGET+INCR+HSET script in Ch. 7 for zero gaps).</span>
  const existing = await redis.hget('labflow:student:dense_map', externalId);
  if (existing !== null) return Number(existing);
  const nextId = (await redis.incr('labflow:student:next_id')) - 1;
  const created = await redis.hsetnx('labflow:student:dense_map', externalId, String(nextId));
  if (created === 1) return nextId;
  return Number(await redis.hget('labflow:student:dense_map', externalId));
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Offset guard &amp; dense ID mapping ===');
    try {
      await markActiveSafe(redis, 'active:2026-12-06', 80_000_000);
    } catch (err) {
      console.log('Blocked sparse offset:', err.message);
    }
    const denseIds = [];
    for (const ext of ['SNOWFLAKE_80000000', 'SE180042', 'SE180099', 'SNOWFLAKE_80000000']) {
      const id = await getOrAssignDenseId(redis, ext);
      denseIds.push(&#96;&#36;{ext}-&gt;&#36;{id}&#96;);
      await markActiveSafe(redis, 'active:2026-12-06', id);
    }
    console.log('Dense mappings:', denseIds.join(', '));
    console.log('Safe bitmap STRLEN:', await redis.strlen('active:2026-12-06'), 'BITCOUNT:', await redis.bitcount('active:2026-12-06'));

    console.log('&#92;n=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===');
    const N = 200_000;
    const BATCH = 5000;
    for (let start = 0; start &lt; N; start += BATCH) {
      const pipe = redis.pipeline();
      const setMembers = [];
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.setbit('bench:bitmap', i, 1);
        setMembers.push(String(i));
      }
      pipe.sadd('bench:set', ...setMembers);
      await pipe.exec();
    }
    const bmLen = await redis.strlen('bench:bitmap');
    const bmCount = await redis.bitcount('bench:bitmap');
    const bmMem = await redis.call('MEMORY', 'USAGE', 'bench:bitmap');
    const setCard = await redis.scard('bench:set');
    const setMem = await redis.call('MEMORY', 'USAGE', 'bench:set');
    console.log(&#96;Bitmap: STRLEN=&#36;{bmLen} BITCOUNT=&#36;{bmCount} MEMORY_USAGE=&#36;{bmMem} bytes&#96;);
    console.log(&#96;Set:    SCARD=&#36;{setCard} MEMORY_USAGE=&#36;{setMem} bytes&#96;);
    console.log(&#96;Ratio:  Set uses &#36;{(setMem / bmMem).toFixed(1)}x more RAM than Bitmap&#96;);

    console.log('&#92;n=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===');
    await redis.setbit('active:range', 7, 1);
    await redis.setbit('active:range', 1042, 1);
    await redis.setbit('active:range', 2091, 1);
    const byByte = await redis.call('BITCOUNT', 'active:range', 0, 150);
    const byBit = await redis.call('BITCOUNT', 'active:range', 0, 150, 'BIT');
    console.log(&#96;BITCOUNT 0 150 (BYTE)=&#36;{byByte} | BITCOUNT 0 150 BIT=&#36;{byBit}&#96;);

    for (const locker of [0, 1, 2, 4]) {
      await redis.setbit('lockers:alpha', locker, 1);
    }
    const freeLocker = await redis.bitpos('lockers:alpha', 0);
    await redis.setbit('lockers:alpha', freeLocker, 1);
    const nextFreeLocker = await redis.bitpos('lockers:alpha', 0);
    console.log(&#96;BITPOS allocated locker #&#36;{freeLocker} -&gt; next free locker #&#36;{nextFreeLocker}&#96;);

    const q1 = await redis.call('BITFIELD', 'quota:print:2026-12-06', 'OVERFLOW', 'SAT', 'INCRBY', 'u8', '#0', '200');
    const q2 = await redis.call('BITFIELD', 'quota:print:2026-12-06', 'OVERFLOW', 'SAT', 'INCRBY', 'u8', '#0', '100');
    console.log(&#96;BITFIELD u8 SAT quota: +200 -&gt; &#36;{q1[0]}, +100 -&gt; &#36;{q2[0]} (saturated at 255, no wrap)&#96;);

    console.log('&#92;n=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===');
    for (const u of [7, 1042]) await redis.setbit('active:day1', u, 1);
    for (const u of [1042, 2091]) await redis.setbit('active:day2', u, 1);
    for (const u of [7, 1042, 2091]) await redis.setbit('active:day3', u, 1);

    await redis.bitop('AND', 'active:retained:3d', 'active:day1', 'active:day2', 'active:day3');
    await redis.bitop('OR', 'active:reach:3d', 'active:day1', 'active:day2', 'active:day3');
    await redis.expire('active:reach:3d', 3600);
    await redis.bitop('XOR', 'active:changed:d2d3', 'active:day2', 'active:day3');

    console.log(&#96;BITOP AND (all 3 days retained): &#36;{await redis.bitcount('active:retained:3d')}&#96;);
    console.log(&#96;BITOP OR  (any of 3 days reach): &#36;{await redis.bitcount('active:reach:3d')} (ttl=&#36;{await redis.ttl('active:reach:3d')}s)&#96;);
    console.log(&#96;BITOP XOR (changed day2 vs day3): &#36;{await redis.bitcount('active:changed:d2d3')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>4. Task 4 solution — <code>04-hyperloglog-analytics.mjs</code>:</strong> Because HLL hashes every element deterministically, it works on raw UUIDs, merges across arbitrary days/pages in one <code>PFCOUNT</code>, and saves 610&times; RAM on 100k visitors.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 04-hyperloglog-analytics.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function chooseCardinalityStructure({ needsExact, needsMembership, needsMemberList, needsDelete, denseIntIds }) {
  if (needsMemberList) return 'set';
  if (needsExact || needsMembership || needsDelete) {
    return denseIntIds ? 'bitmap' : 'set';
  }
  return 'hll';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===');
    await redis.pfadd('uv:/rooms/A101:2026-12-05', 'uuid-1042', 'uuid-2091', 'uuid-1042');
    await redis.pfadd('uv:/rooms/A101:2026-12-06', 'uuid-1042', 'uuid-7788');
    console.log('Day 1 PFCOUNT:', await redis.pfcount('uv:/rooms/A101:2026-12-05'));
    console.log('Day 2 PFCOUNT:', await redis.pfcount('uv:/rooms/A101:2026-12-06'));
    console.log('On-the-fly 2-day PFCOUNT union:', await redis.pfcount('uv:/rooms/A101:2026-12-05', 'uv:/rooms/A101:2026-12-06'));
    await redis.pfmerge('uv:/rooms/A101:2days', 'uv:/rooms/A101:2026-12-05', 'uv:/rooms/A101:2026-12-06');
    console.log('PFMERGE stored 2-day PFCOUNT:', await redis.pfcount('uv:/rooms/A101:2days'));

    console.log('&#92;n=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===');
    const N = 100_000;
    const BATCH = 2000;
    for (let start = 0; start &lt; N; start += BATCH) {
      const items = [];
      for (let i = start; i &lt; start + BATCH; i++) {
        items.push(&#96;vis:550e8400-e29b-41d4-a716-&#36;{String(i).padStart(12, '0')}&#96;);
      }
      const pipe = redis.pipeline();
      pipe.pfadd('uv:bench:hll', ...items);
      pipe.sadd('uv:bench:set', ...items);
      await pipe.exec();
    }
    const hllEst = await redis.pfcount('uv:bench:hll');
    const setExact = await redis.scard('uv:bench:set');
    const hllLen = await redis.strlen('uv:bench:hll');
    const hllMem = await redis.call('MEMORY', 'USAGE', 'uv:bench:hll');
    const setMem = await redis.call('MEMORY', 'USAGE', 'uv:bench:set');
    const relErrPct = (Math.abs(hllEst - setExact) / setExact) * 100;
    console.log(&#96;HLL: PFCOUNT=&#36;{hllEst} STRLEN=&#36;{hllLen} MEMORY_USAGE=&#36;{hllMem} bytes&#96;);
    console.log(&#96;Set: SCARD=&#36;{setExact} MEMORY_USAGE=&#36;{setMem} bytes&#96;);
    console.log(&#96;Error=&#36;{relErrPct.toFixed(2)}% (std error ~0.81%) | Set uses &#36;{(setMem / hllMem).toFixed(1)}x more RAM&#96;);

    console.log('&#92;n=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===');
    const [, sparseMax] = await redis.config('GET', 'hll-sparse-max-bytes');
    console.log(&#96;CONFIG hll-sparse-max-bytes=&#36;{sparseMax}&#96;);

    await redis.pfadd('uv:grow', 'a', 'b', 'c');
    console.log(&#96;After 3 items:    STRLEN=&#36;{await redis.strlen('uv:grow')} MEMORY_USAGE=&#36;{await redis.call('MEMORY', 'USAGE', 'uv:grow')}&#96;);

    const batch200 = Array.from({ length: 200 }, (_, i) =&gt; &#96;item:&#36;{i + 1}&#96;);
    await redis.pfadd('uv:grow', ...batch200);
    console.log(&#96;After 203 items:  STRLEN=&#36;{await redis.strlen('uv:grow')} MEMORY_USAGE=&#36;{await redis.call('MEMORY', 'USAGE', 'uv:grow')}&#96;);

    const batch5000 = Array.from({ length: 5000 }, (_, i) =&gt; &#96;item:&#36;{i + 201}&#96;);
    await redis.pfadd('uv:grow', ...batch5000);
    console.log(&#96;After 5203 items: STRLEN=&#36;{await redis.strlen('uv:grow')} MEMORY_USAGE=&#36;{await redis.call('MEMORY', 'USAGE', 'uv:grow')} PFCOUNT=&#36;{await redis.pfcount('uv:grow')}&#96;);

    console.log('&#92;n=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===');
    const sample = Array.from({ length: 2000 }, (_, i) =&gt; &#96;stu:SE&#36;{180000 + i}&#96;);
    await redis.pfadd('hll:det:fwd', ...sample);
    await redis.pfadd('hll:det:rev', ...[...sample].reverse());
    const fwd = await redis.pfcount('hll:det:fwd');
    const rev = await redis.pfcount('hll:det:rev');
    console.log(&#96;Determinism check: forward=&#36;{fwd} reverse=&#36;{rev} identical=&#36;{fwd === rev}&#96;);

    const pages = ['/rooms/A101', '/rooms/B202', '/guides/oscilloscope'];
    const days = ['2026-12-04', '2026-12-05', '2026-12-06'];
    for (let d = 0; d &lt; days.length; d++) {
      for (let p = 0; p &lt; pages.length; p++) {
        const key = &#96;uv:&#36;{pages[p]}:&#36;{days[d]}&#96;;
        const visitors = Array.from({ length: 40 }, (_, i) =&gt; &#96;u:&#36;{(i + d * 15 + p * 10) % 90}&#96;);
        await redis.pfadd(key, ...visitors);
        await redis.expire(key, 86400);
      }
    }
    const page3d = await redis.pfcount(...days.map((d) =&gt; &#96;uv:/rooms/A101:&#36;{d}&#96;));
    const siteToday = await redis.pfcount(...pages.map((p) =&gt; &#96;uv:&#36;{p}:2026-12-06&#96;));
    console.log(&#96;3-day uniques for /rooms/A101: &#36;{page3d}&#96;);
    console.log(&#96;Sitewide uniques on 2026-12-06 (3 pages union): &#36;{siteToday}&#96;);

    console.log('&#92;n=== Part E: Exact vs approximate decision guard ===');
    const cases = [
      { name: 'Campus-wide unique visitor dashboard (UUIDs)', needsExact: false, needsMembership: false, needsMemberList: false, needsDelete: false, denseIntIds: false },
      { name: 'Monthly API billing invoice (unique customer UUIDs)', needsExact: true, needsMembership: false, needsMemberList: false, needsDelete: false, denseIntIds: false },
      { name: 'Post reaction count shown right next to user list', needsExact: true, needsMembership: true, needsMemberList: true, needsDelete: true, denseIntIds: true },
      { name: 'Daily active students (dense 0..99999 IDs, membership)', needsExact: true, needsMembership: true, needsMemberList: false, needsDelete: false, denseIntIds: true },
    ];
    for (const c of cases) {
      console.log(&#96;&#36;{c.name} -&gt; &#36;{chooseCardinalityStructure(c)}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>5. Task 5 solution — <code>05-ratelimit-fixed.mjs</code>:</strong> Notice how Algo 1 makes <code>INCR</code> the check, Algo 2 weights the previous bucket to kill boundary bursts in two counters, Algo 3 executes trim+count+add atomically in Lua for expensive login/AI routes, and Algo 4 computes lazy refills + exact <code>retryAfterMs</code> in constant memory.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 05-ratelimit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const SLIDING_LOG_LUA = &#96;
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)
local used = redis.call('ZCARD', KEYS[1])
if used &gt;= limit then
  return {0, used}
end
redis.call('ZADD', KEYS[1], now, member)
redis.call('PEXPIRE', KEYS[1], window)
return {1, used + 1}
&#96;;

const TOKEN_BUCKET_LUA = &#96;
local rate = tonumber(ARGV[1])
local cap = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local now = tonumber(ARGV[4])

local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1])
local ts = tonumber(b[2])
if tokens == nil then
  tokens = cap
  ts = now
end

local elapsed = math.max(0, now - ts)
tokens = math.min(cap, tokens + (elapsed * rate / 1000.0))

if tokens &lt; cost then
  local missing = cost - tokens
  local retryAfterMs = math.ceil((missing / rate) * 1000.0)
  return {0, tostring(tokens), retryAfterMs}
end

tokens = tokens - cost
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
local ttlSec = math.max(1, math.ceil((cap / rate) * 2))
redis.call('EXPIRE', KEYS[1], ttlSec)
return {1, tostring(tokens), 0}
&#96;;

export function buildRateLimitKey({ userId, ip, route }) {
  const cleanRoute = route.replace(/[^a-zA-Z0-9/_-]/g, '');
  if (userId) return &#96;rl:u:&#36;{userId}:&#36;{cleanRoute}&#96;;
  return &#96;rl:ip:&#36;{ip}:&#36;{cleanRoute}&#96;;
}

export function formatRateLimitHeaders({ limit, remaining, resetSec, allowed, retryAfterSec }) {
  const headers = {
    'RateLimit-Limit': String(limit),
    'RateLimit-Remaining': String(Math.max(0, remaining)),
    'RateLimit-Reset': String(Math.max(0, resetSec)),
  };
  if (!allowed) {
    headers['Retry-After'] = String(Math.max(1, retryAfterSec ?? resetSec));
  }
  return headers;
}

export async function fixedWindowAtomic(redis, keyPrefix, limit, windowSec, nowMs = Date.now()) {
  const windowMs = windowSec * 1000;
  const bucket = Math.floor(nowMs / windowMs);
  const key = &#96;&#36;{keyPrefix}:&#36;{bucket}&#96;;
  const res = await redis.multi()
    .incr(key)
    .call('EXPIRE', key, String(windowSec), 'NX')
    .exec();
  const count = res[0][1];
  const resetSec = Math.ceil(((bucket + 1) * windowMs - nowMs) / 1000);
  return {
    allowed: count &lt;= limit,
    count,
    remaining: Math.max(0, limit - count),
    resetSec,
  };
}

export async function slidingWindowApprox(redis, keyPrefix, limit, windowMs, nowMs = Date.now()) {
  const cur = Math.floor(nowMs / windowMs);
  const elapsed = (nowMs % windowMs) / windowMs;
  const curKey = &#96;&#36;{keyPrefix}:&#36;{cur}&#96;;
  const prevKey = &#96;&#36;{keyPrefix}:&#36;{cur - 1}&#96;;
  const ttlSec = Math.ceil(windowMs / 500);

  const res = await redis.multi()
    .incr(curKey)
    .call('EXPIRE', curKey, String(ttlSec), 'NX')
    .get(prevKey)
    .exec();

  const count = res[0][1];
  const prev = Number(res[2][1] || 0);
  const weighted = count + prev * (1 - elapsed);
  return {
    allowed: weighted &lt;= limit,
    weighted,
    count,
    prev,
    remaining: Math.max(0, Math.floor(limit - weighted)),
  };
}

export async function slidingWindowLogLua(redis, key, limit, windowMs, nowMs, reqId) {
  const [ok, used] = await redis.eval(
    SLIDING_LOG_LUA,
    1,
    key,
    String(nowMs),
    String(windowMs),
    String(limit),
    &#96;&#36;{nowMs}-&#36;{reqId}&#96;
  );
  return { allowed: ok === 1, used: Number(used), remaining: Math.max(0, limit - Number(used)) };
}

export async function tokenBucketLua(redis, key, ratePerSec, capacity, cost, nowMs) {
  const [ok, remainingStr, retryAfterMs] = await redis.eval(
    TOKEN_BUCKET_LUA,
    1,
    key,
    String(ratePerSec),
    String(capacity),
    String(cost),
    String(nowMs)
  );
  return {
    allowed: ok === 1,
    remaining: Number(remainingStr),
    retryAfterMs: Number(retryAfterMs),
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===');
    const a1 = await Promise.all(
      Array.from({ length: 40 }, () =&gt; fixedWindowAtomic(redis, 'rl:fw:u:SE18042:/api/rooms', 20, 60, 100 * 60_000))
    );
    console.log(&#96;Limit=20 | Allowed=&#36;{a1.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a1.filter((x) =&gt; !x.allowed).length}&#96;);

    console.log('&#92;n=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===');
    let w1Allowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      const r = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 100 * 60_000 + 59_900);
      if (r.allowed) w1Allowed++;
    }
    const crossCheck = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 101 * 60_000 + 100);
    console.log(&#96;Window 100 (59.9s) allowed=&#36;{w1Allowed}/10 | Window 101 (60.1s) first req allowed=&#36;{crossCheck.allowed} weighted=&#36;{crossCheck.weighted.toFixed(2)}&#96;);

    console.log('&#92;n=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===');
    const baseNow = 1_796_540_000_000;
    const a3 = await Promise.all(
      Array.from({ length: 30 }, (_, i) =&gt;
        slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + i, &#96;req-&#36;{i}&#96;)
      )
    );
    const afterExpiry = await slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + 60_100, 'req-after');
    console.log(&#96;Limit=5 | Concurrent Allowed=&#36;{a3.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a3.filter((x) =&gt; !x.allowed).length} | After 60.1s allowed=&#36;{afterExpiry.allowed} used=&#36;{afterExpiry.used}&#96;);

    console.log('&#92;n=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===');
    const tbKey = 'rl:tb:u:SE18042:/api/ai/ask';
    const burst = [];
    for (let i = 0; i &lt; 7; i++) {
      burst.push(await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_000));
    }
    const denied6 = burst[5];
    const afterRefill = await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_600);
    console.log(&#96;7 burst reqs at t=0: allowed=&#36;{burst.filter((x) =&gt; x.allowed).length} rejected=&#36;{burst.filter((x) =&gt; !x.allowed).length}&#96;);
    console.log(&#96;Req #6 denied: retryAfterMs=&#36;{denied6.retryAfterMs} remaining=&#36;{denied6.remaining.toFixed(2)}&#96;);
    console.log(&#96;After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=&#36;{afterRefill.allowed} remaining=&#36;{afterRefill.remaining.toFixed(2)}&#96;);

    console.log('&#92;n=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===');
    const kHealth = buildRateLimitKey({ userId: 'SE18042', ip: '203.0.113.10', route: '/api/health' });
    const kAiOther = buildRateLimitKey({ userId: 'SE18099', ip: '203.0.113.10', route: '/api/ai/ask' });
    const kAnonLogin = buildRateLimitKey({ userId: null, ip: '203.0.113.10', route: '/api/auth/login' });
    for (let i = 0; i &lt; 10; i++) await fixedWindowAtomic(redis, kHealth, 10, 60, 200 * 60_000);
    const otherUserRes = await fixedWindowAtomic(redis, kAiOther, 10, 60, 200 * 60_000 + 500);
    console.log(&#96;Keys: health=&#36;{kHealth} | ai=&#36;{kAiOther} | anon=&#36;{kAnonLogin}&#96;);
    console.log(&#96;Student B /api/ai/ask allowed=&#36;{otherUserRes.allowed} remaining=&#36;{otherUserRes.remaining}&#96;);
    console.log('429 Headers:', JSON.stringify(formatRateLimitHeaders({
      limit: 5,
      remaining: 0,
      resetSec: 1,
      allowed: false,
      retryAfterSec: Math.ceil(denied6.retryAfterMs / 1000),
    })));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>6. Task 6 solution — <code>06-mystery-pr-audit-fixed.mjs</code>:</strong> Two hidden bugs lurked inside <code>allowBookingPr</code>:</p>
<ul>
  <li><strong>Hidden Bug #1 (Lines <code>L3–L4</code>):</strong> <code>EXPIRE</code> is called right after <code>GET</code> when <code>current === 0</code> — <em>before</em> <code>INCR</code> at <code>L7</code> has created the key! Redis silently returns <code>0</code> (no-op) for <code>EXPIRE</code> on a missing key, so <code>L7</code> creates an immortal key with <code>TTL = -1</code>. Once a student hits 5 bookings, they are permanently locked out until someone manually flushes Redis.</li>
  <li><strong>Hidden Bug #2 (Lines <code>L2, L5, L7</code>):</strong> Classic check-then-increment race: 20 concurrent requests all read <code>current = 0</code> at <code>L2</code>, all pass <code>L5</code>, and all call <code>INCR</code> at <code>L7</code> — letting <code>20/20</code> requests through a limit of <code>5</code>.</li>
  <li><strong>Fix:</strong> Replace <code>GET</code> + conditional <code>EXPIRE</code> + <code>INCR</code> with a single atomic <code>multi().incr(key).call('EXPIRE', key, String(windowSec), 'NX').exec()</code> so <code>INCR</code> creates/increments first and <code>EXPIRE … NX</code> sets the TTL exactly once without ever resetting an active window.</li>
</ul>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 06-mystery-pr-audit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function allowBookingPr(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;                     <span class="tok-comment">// L1</span>
  const current = Number(await redis.get(key)) || 0;         <span class="tok-comment">// L2  &lt;-- Bug 2: GET before INCR (check-then-act race)</span>
  if (current === 0) {                                       <span class="tok-comment">// L3  &lt;-- Bug 1: runs BEFORE the key even exists!</span>
    await redis.expire(key, windowSec);                      <span class="tok-comment">// L4  &lt;-- EXPIRE returns 0 (no-op) on missing key -&gt; TTL stays -1 forever</span>
  }
  if (current &gt;= limit) {                                    <span class="tok-comment">// L5  &lt;-- Bug 2: concurrent callers all pass current &lt; limit</span>
    return { allowed: false, count: current };               <span class="tok-comment">// L6</span>
  }
  const next = await redis.incr(key);                        <span class="tok-comment">// L7  &lt;-- Creates key with NO TTL; leaks past limit under concurrency</span>
  return { allowed: true, count: next };                     <span class="tok-comment">// L8</span>
}

export async function allowBookingFixed(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;
  const res = await redis.multi()
    .incr(key)
    .call('EXPIRE', key, String(windowSec), 'NX')
    .exec();
  const count = res[0][1];
  return {
    allowed: count &lt;= limit,
    count,
    remaining: Math.max(0, limit - count),
  };
}

async function runProbes(redis, label, fn) {
  await redis.flushdb();
  console.log(&#96;=== &#36;{label} ===&#96;);

  const first = await fn(redis, 'SE18042', 5, 60);
  const ttlAfter1 = await redis.ttl('rl:booking:SE18042');
  for (let i = 0; i &lt; 5; i++) await fn(redis, 'SE18042', 5, 60);
  const ttlAfter6 = await redis.ttl('rl:booking:SE18042');
  const ks = (await redis.info('keyspace')).split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? '';
  console.log(&#96;Probe A (lifecycle): first=&#36;{JSON.stringify(first)} | ttlAfter1=&#36;{ttlAfter1}s ttlAfter6=&#36;{ttlAfter6}s | &#36;{ks}&#96;);

  const burst = await Promise.all(
    Array.from({ length: 20 }, () =&gt; fn(redis, 'SE18099', 5, 60))
  );
  const allowed = burst.filter((r) =&gt; r.allowed).length;
  const rejected = burst.length - allowed;
  const burstTtl = await redis.ttl('rl:booking:SE18099');
  console.log(&#96;Probe B (20 concurrent, limit=5): allowed=&#36;{allowed} rejected=&#36;{rejected} | ttl=&#36;{burstTtl}s&#96;);
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await runProbes(redis, 'Audit of Mystery PR (allowBookingPr)', allowBookingPr);
    console.log('');
    await runProbes(redis, 'Verification after Fix (allowBookingFixed)', allowBookingFixed);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<div class="out">=== Audit of Mystery PR (allowBookingPr) ===
Probe A (lifecycle): first={"allowed":true,"count":1} | ttlAfter1=-1s ttlAfter6=-1s | db0:keys=1,expires=0,avg_ttl=0,subexpiry=0
Probe B (20 concurrent, limit=5): allowed=20 rejected=0 | ttl=-1s

=== Verification after Fix (allowBookingFixed) ===
Probe A (lifecycle): first={"allowed":true,"count":1,"remaining":4} | ttlAfter1=60s ttlAfter6=60s | db0:keys=1,expires=1,avg_ttl=0,subexpiry=0
Probe B (20 concurrent, limit=5): allowed=5 rejected=15 | ttl=60s</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Nightly minute-to-day rollup without key explosion:</strong> Extend Task 2 by writing a small rollup script that scans <code>views:room:A101:m:*</code>, sums all buckets from yesterday into a single permanent daily key <code>views:room:A101:d:2026-12-05</code> (or a daily Hash using <code>HINCRBY</code>), and removes the old minute keys with chunked <code>UNLINK</code>. <strong>Done when:</strong> 60 minute buckets collapse into 1 key whose total equals the exact sum of all 60 buckets and zero minute keys remain.</li>
  <li><strong>Find "new today" vs "churned today" with pure <code>BITOP</code>:</strong> Using <code>active:day2</code> and <code>active:day3</code> from Task 3, compute two exact bitmaps without touching a database: (a) students who appeared on day 3 but NOT day 2, and (b) students who appeared on day 2 but NOT day 3 (hint: combine <code>BITOP NOT</code> with <code>BITOP AND</code>, or <code>BITOP XOR</code> with <code>BITOP AND</code>). <strong>Done when:</strong> your script prints exact counts for both cohorts and attaches a TTL to the temporary intermediate bitmap keys.</li>
  <li><strong>Weighted multi-cost AI Token Bucket + <code>EVALSHA</code>:</strong> Upgrade Task 5's <code>tokenBucketLua</code> so a cheap text question costs <code>cost = 1</code> token while an image-analysis AI request costs <code>cost = 4</code> tokens, and preload the script with <code>SCRIPT LOAD</code> + <code>EVALSHA</code> (with <code>NOSCRIPT</code> fallback, previewing <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>). <strong>Done when:</strong> a <code>cap = 5</code> bucket allows one image request (<code>cost = 4</code>) + one text request (<code>cost = 1</code>), rejects a second image request with exact <code>retryAfterMs</code>, and runs via <code>EVALSHA</code> without resending Lua source on every call.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every task in this lab maps straight to daily backend tickets at outsourcing firms and product startups: reviewing a PR that caches large PDFs/JSON blobs in Redis, fixing silent counter drift on analytics dashboards, choosing between Set / Bitmap / HyperLogLog for DAU/MAU reporting on a tight RAM budget, and shipping a multi-instance Express/Spring Boot rate limiter that survives burst traffic without locking out corporate NAT offices.</p>
<ul>
  <li><strong>Interview Q1 — "A developer caches a 3 MB JSON catalog in a Redis string and updates one product price by doing <code>GET</code> &rarr; <code>JSON.parse</code> &rarr; modify &rarr; <code>SET</code>. What are the three problems with this design?"</strong><br>
  <em>Model answer:</em> First, every read of a 3 MB string copies 3 MB on Redis's single execution thread, spiking latency for every other client (put large payloads in object storage/CDN or split them). Second, transferring 3 MB twice over the network just to change 8 bytes wastes bandwidth and CPU. Third, read-modify-write in the application creates a silent lost-update race between concurrent writers; updating individual fields belongs in a Hash (<code>HSET</code>) or a properly structured database + targeted cache.</li>
  <li><strong>Interview Q2 — "We want daily and monthly unique active users (DAU/MAU) for 1 million users. Compare Redis Set, Bitmap, and HyperLogLog."</strong><br>
  <em>Model answer:</em> A Set gives exact counts, membership checks (<code>SISMEMBER</code>), and member listing, but costs ~42 MB per day. A Bitmap gives exact counts, <code>GETBIT</code> membership, and fast <code>BITOP AND/OR/XOR</code> retention/MAU in just ~125 KB per day (~335&times; smaller), <em>provided</em> user IDs are dense integers starting at 0 (sparse/Snowflake IDs cause catastrophic allocations). HyperLogLog works on arbitrary IDs (UUIDs, emails, IPs) in a fixed 12 KB (~3,400&times; smaller than Set) with free multi-key <code>PFCOUNT</code> unions, trading ~0.81% standard error and giving up membership checks and deletion — so never use it for billing or counts next to a member list.</li>
  <li><strong>Interview Q3 — "Compare the four Redis rate-limiting algorithms and explain why <code>GET</code>-then-<code>INCR</code> fails under load."</strong><br>
  <em>Model answer:</em> <code>GET</code>-then-<code>INCR</code> has a classic check-then-act race: concurrent requests all read <code>limit - 1</code> and all proceed. Always make <code>INCR</code> the check (Atomic Fixed Window: 2 commands, simple, but allows a 2&times; burst across window boundaries). Weighted Sliding Window Approx keeps two counters and weights the previous bucket by <code>1 - elapsed</code> — killing the 2&times; spike in constant memory, making it the pragmatic production default. Sliding Window Log (Sorted Set + Lua) is 100% exact at <code>O(limit)</code> memory per client, ideal for expensive login/AI endpoints. Token Bucket (Hash + Lua) uses constant memory, intentionally permits bounded bursts up to <code>capacity</code>, and yields an exact <code>Retry-After</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">int / embstr / raw</span><span class="v">The three internal Redis string encodings; 44 bytes is the <code>embstr</code> ceiling, and any mutation promotes to <code>raw</code> permanently.</span></div>
  <div class="kv"><span class="k">SDS over-allocation</span><span class="v">Redis doubles string buffer capacity during <code>APPEND</code> (up to 1 MB steps) for amortized <code>O(1)</code> appends, costing up to ~2&times; RAM until rewritten with <code>SET</code>.</span></div>
  <div class="kv"><span class="k">EXPIRE … NX</span><span class="v">Redis 7.0+ option that sets TTL only when missing — calling it alongside every <code>INCR</code> makes counters self-healing and prevents immortal key leaks.</span></div>
  <div class="kv"><span class="k">Dense vs Sparse IDs</span><span class="v">Bitmaps allocate RAM proportional to the highest bit offset; dense 0-based integers use ~125 KB per million users, whereas sparse IDs cause huge blocking allocations.</span></div>
  <div class="kv"><span class="k">BITCOUNT … BIT / BITPOS / BITFIELD</span><span class="v">Explicit bit-range counting (7.0+), finding the first 0/1 bit for slot allocation, and packed integer fields with <code>SAT</code>/<code>FAIL</code> overflow modes.</span></div>
  <div class="kv"><span class="k">HyperLogLog (sparse &rarr; dense)</span><span class="v">Probabilistic cardinality estimator (~0.81% std error) starting at ~27 bytes sparse and capping at 12,304 bytes dense regardless of scale, with free <code>PFCOUNT</code> unions.</span></div>
  <div class="kv"><span class="k">Weighted Sliding Window</span><span class="v">Pragmatic default rate limiter: two counters plus <code>prev * (1 - elapsed)</code> eliminates the fixed-window 2&times; boundary burst in constant RAM.</span></div>
  <div class="kv"><span class="k">Token Bucket (Lua)</span><span class="v">Constant-memory Hash + Lua rate limiter with lazy refill, intentional burst capacity, and exact <code>Retry-After</code> computation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Strings hide three encodings (<code>int</code>, <code>embstr</code> &le; 44 B, <code>raw</code> &gt; 44 B); always clamp <code>SETRANGE</code> offsets, compact appended buffers, switch partial JSON updates to Hashes, and keep multi-megabyte blobs in object storage (like Cloudflare R2).</li>
  <li>Atomic <code>INCR</code> eliminates concurrent read-modify-write races; keep money in integer minor units instead of <code>INCRBYFLOAT</code>; and pair every windowed <code>INCR</code> with <code>EXPIRE … NX</code> so keys never leak permanently.</li>
  <li>Bitmaps beat Sets by &gt;300&times; RAM only for dense integer IDs — guard offsets strictly, pass <code>BIT</code> explicitly to <code>BITCOUNT</code>, and run heavy <code>BITOP</code> rollups on a schedule.</li>
  <li>HyperLogLog counts arbitrary unique IDs (UUIDs, IPs) in 12 KB with ~0.81% standard error and free multi-key unions, but is forbidden for invoices, member lists, membership tests, or deletions.</li>
  <li>Make <code>INCR</code> the check (never <code>GET</code>-then-<code>INCR</code>), default to Weighted Sliding Window for general APIs, use Lua Sliding Log or Token Bucket for login/AI routes, scope keys by user + route, and emit standard <code>RateLimit-*</code> + <code>Retry-After</code> headers.</li>
  <li>Related deep dives: <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 — RAM cost of Redis data types</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Atomic rate limits &amp; locks</a> · <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Token bucket, headers &amp; proxy traps</a> · <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4 — Shared rate limit across instances</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Command Reference</span><span class="lc-sub">Full reference for SET options, GETRANGE/SETRANGE/APPEND, INCR family, SETBIT/BITCOUNT/BITPOS/BITFIELD/BITOP, PFADD/PFCOUNT/PFMERGE, and EVAL.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types Guide</span><span class="lc-sub">Official guides on Strings, Bitmaps, Bitfields, and HyperLogLog internals, memory limits, and standard error bounds.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis Official Documentation</span><span class="lc-sub">Patterns for multi()/pipeline() result tuples, call() for Redis 7.0+ flags (EXPIRE NX, BITCOUNT BIT), and Lua eval().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for high-resolution performance.now() latency measurement and Promise.all() concurrency harnesses.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab 3 · Chuỗi, Bộ đếm, Bitmap, HyperLogLog &amp; Giới hạn tần suất</span>
<h2>Dựng hệ thống đo đạc, phân tích và lá chắn giới hạn tần suất cho LabFlow trên Redis</h2>
<p class="lead">Ngay trước tuần cao điểm giữa kỳ, bài kiểm tải trên môi trường thử nghiệm của LabFlow làm lộ năm cú sốc ngay bên trong kiểu dữ liệu "đơn giản nhất" của Redis: một chuỗi sơ đồ phòng 4 MB làm đứng mọi lời gọi API khác, bộ đếm lượt xem mất 98% lượt tăng khi có nhiều yêu cầu đồng thời còn tiền cọc thiết bị bị lệch số thực, một mã sinh viên thưa thớt nuốt trọn 10 MB RAM chỉ cho 1 bit, tập Set đếm khách truy cập ngốn hàng megabyte mỗi trang, và bộ giới hạn tần suất đăng nhập để lọt 40 yêu cầu qua mức trần 20. Trong bài lab này, bạn tự tay tái hiện từng lỗi trên Redis thật rồi viết lại trọn bộ giải pháp chuẩn production.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi bạn cứu mô hình thực thi ở <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> và thuần hoá không gian khoá cùng TTL ở <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, nhóm chuẩn bị mở <strong>LabFlow</strong> (nền tảng đặt phòng lab, mượn thiết bị IoT và trợ lý AI — đồ án SWP391) đón đợt cao điểm giữa kỳ trên một VPS 6 GB RAM. Vòng kiểm tải (<em>load test</em>) trước giờ chạy thật đẩy thẳng năm phiếu lỗi khẩn lên bàn bạn:</p>
<ul>
  <li><strong>Độ trễ tăng vọt, bộ đệm phình gấp đôi &amp; mất trường JSON:</strong> Một bạn lưu thẳng ảnh sơ đồ tầng 4 MB vào một chuỗi Redis, làm lệnh kiểm tra sức khoẻ (<em>healthcheck</em>) chạy song song chậm hơn 10 lần; bộ đệm cảm biến dựng bằng <code>APPEND</code> tốn gần gấp đôi RAM; cập nhật JSON phòng đồng thời âm thầm ghi đè mất trường của nhau; và một tham số vị trí <code>SETRANGE</code> không chặn giới hạn cho phép kẻ xấu cấp phát hàng megabyte byte 0 (<a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">Bài 3.1</a>).</li>
  <li><strong>Bộ đếm sai số, lệch tiền cọc &amp; khoá ô thời gian sống bất tử:</strong> Bộ đếm lượt xem dùng <code>GET</code> + <code>SET</code> làm rơi gần hết lượt tăng dưới 50 yêu cầu đồng thời; số dư tiền cọc thiết bị dùng <code>INCRBYFLOAT</code> bị sai số dấu phẩy động; và các ô đếm theo phút rò rỉ khoá vĩnh viễn mỗi khi tiến trình chết giữa <code>INCR</code> và <code>EXPIRE</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Bài 3.2</a>).</li>
  <li><strong>10 MB cho đúng 1 sinh viên &amp; bảng đếm lệch 8 lần:</strong> Tính năng điểm danh hằng ngày đẩy thẳng mã sinh viên thưa <code>80.000.000</code> vào <code>SETBIT</code>, ngốn ngay 10 MB chỉ để ghi 1 bit; trong khi đó, bảng điều khiển gọi <code>BITCOUNT key 0 150</code> vô tình đếm theo byte (bit 0–1.207) thay vì theo bit (<a href="/courses/redis/learn?lessonSlug=rd-3-3-bitmap">Bài 3.3</a>).</li>
  <li><strong>Phân tích khách truy cập duy nhất tốn quá nhiều RAM:</strong> Các trang phòng lab công khai đón khách ẩn danh định danh bằng cookie UUID (<em>Universally Unique Identifier</em> — mã định danh duy nhất ngẫu nhiên, không phải số nguyên liên tiếp nên không dùng bitmap được). Lưu bằng Set theo từng trang từng ngày ngốn hàng megabyte cho mỗi chiều thống kê (<a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Bài 3.4</a>).</li>
  <li><strong>Lá chắn giới hạn tần suất thủng lỗ chỗ &amp; khoá oan cả Wi-Fi trường:</strong> Bộ giới hạn tần suất (<em>rate limiter</em>) cho đăng nhập và trợ lý AI chạy <code>GET</code> trước rồi mới <code>INCR</code> (để lọt cả 40 yêu cầu song song qua trần 20), dính cú bùng nổ gấp đôi ở ranh giới phút, và đặt khoá chỉ theo IP — nên một sinh viên gọi liên tục <code>/api/health</code> làm mọi bạn khác sau cùng mạng NAT Wi-Fi trường bị chặn truy cập <code>/api/ai/ask</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Bài 3.5</a>).</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–105 phút. Bài lab này luyện trọn vẹn cả năm bài của Chương 3: <a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">3.1 Chuỗi &amp; ba cách mã hoá</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">3.2 Bộ đếm nguyên tử</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-3-bitmap">3.3 Bitmap</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">3.4 HyperLogLog</a>, và <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">3.5 Bốn cách giới hạn tần suất</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — bốn công cụ giấu trong cùng một cuộn băng giấy.</strong> Một <strong>chuỗi Redis</strong> (<em>string</em>) giống cuộn băng giấy ghi chú: câu ngắn ghi thẳng lên nhãn hộp (<code>embstr</code>, tới 44 byte), câu dài cần cuộn giấy riêng (<code>raw</code>), còn số nguyên nhỏ thì ghi thẳng bằng con số khỏi cần kéo giấy (<code>int</code>). <strong>Bộ đếm nguyên tử</strong> (<code>INCR</code>) là chiếc máy bấm số một cửa ở cổng sân vận động — từng người qua một, không bao giờ có chuyện hai nhân viên cùng đọc số 100 rồi cùng ghi đè số 101. <strong>Bitmap</strong> là tờ bảng điểm danh đánh số ghế <code>0, 1, 2…</code>, mỗi sinh viên tốn đúng một ô tick (1 bit) — siêu gọn khi số ghế sát nhau, nhưng thảm hoạ nếu ai đó đòi ngồi ghế số <code>80.000.000</code> khiến bạn phải trải 10 MB giấy trắng chỉ để tick 1 ô. <strong>HyperLogLog</strong> giống trò đoán xem đã có bao nhiêu người tung đồng xu chỉ bằng cách ghi lại <em>chuỗi mặt ngửa liên tiếp dài nhất</em> trên 16.384 sổ nhỏ: cố định 12 KB sổ ghi chép đoán được tới một tỷ người với sai số chuẩn ~0,81%, đổi lại không nhớ nổi tên từng người. Còn <strong>gáo token</strong> (<em>token bucket</em>) là chiếc gáo nước nhỏ giọt đều theo giây: lúc rảnh nước tích đầy gáo để xả nhanh một đợt (bùng nổ có chủ đích), cạn gáo thì báo ngay cho khách chính xác mấy giây nữa có giọt mới (<code>Retry-After</code>).</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế với cuongthai.com:</strong> cuongthai.com chạy Cloudflare &rarr; nginx &rarr; Docker Compose trên đúng một VPS 6 GB RAM (Next.js + Express + PostgreSQL + Redis). Toàn bộ ảnh và video nặng được đặt trên <strong>Cloudflare R2</strong> thay vì nhét vào RAM hay chuỗi Redis — đúng nguyên tắc kiến trúc đằng sau bài đo chuỗi 4 MB ở Nhiệm vụ 1. Tương tự, tính năng chống spam câu hỏi AI của cuongthai.com giới hạn câu/phút, câu/ngày và câu/ngày theo IP sau lớp Cloudflare và nginx — nên việc thiết kế đúng khoá giới hạn và cấu hình <code>trust proxy</code> (Nhiệm vụ 5) là chuyện sống còn trên production thật.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chuỗi (3.1)</span><span class="lz-v"><code>int</code> / <code>embstr</code> (&le;44 B) / <code>raw</code> + cờ <code>SET</code> đời mới + chặn <code>SETRANGE</code> + nén <code>APPEND</code> + cache URL R2</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ đếm (3.2)</span><span class="lz-v">Họ lệnh <code>INCR</code> nguyên tử + số nguyên đơn vị nhỏ nhất (không dùng <code>INCRBYFLOAT</code> cho tiền) + ô thời gian <code>EXPIRE … NX</code> + <code>MGET</code></span></div>
  <div class="lz-layer"><span class="lz-k">Bitmap (3.3)</span><span class="lz-v">Rào chặn vị trí + ánh xạ ID dày đặc + đo 200k RAM + <code>BITCOUNT … BIT</code> (7.0+) + <code>BITPOS</code> + <code>BITFIELD SAT</code> + <code>BITOP</code></span></div>
  <div class="lz-layer"><span class="lz-k">HyperLogLog (3.4)</span><span class="lz-v"><code>PFADD</code> / <code>PFCOUNT</code> / <code>PFMERGE</code> + đo 100k UUID (~12 KB) + chuyển mã hoá thưa&rarr;dày + bộ luật chặn dùng sai</span></div>
  <div class="lz-layer"><span class="lz-k">Giới hạn tần suất (3.5)</span><span class="lz-v">Cửa sổ cố định nguyên tử + Cửa sổ trượt xấp xỉ + Nhật ký trượt Lua + Gáo token Lua + khoá tách tuyến &amp; header <code>RateLimit-*</code></span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn tự tin nói được:</p>
<ul>
  <li>Tôi đoán và kiểm chứng được ba kiểu mã hoá chuỗi (<code>int</code>, <code>embstr</code> tại 44 B, <code>raw</code> tại 45 B, quy tắc nâng cấp một chiều), dùng thành thạo các cờ <code>SET</code> nguyên tử (<code>EX</code>, <code>NX</code>, <code>XX</code>, <code>KEEPTTL</code>, <code>GET</code>), chặn giới hạn vị trí <code>SETRANGE</code>, thu hồi phần phình SDS của <code>APPEND</code>, và đẩy tệp nặng ra khỏi Redis.</li>
  <li>Tôi tái hiện và triệt tiêu được cuộc đua mất cập nhật bằng <code>INCR</code>, nắm rõ cả họ <code>INCR</code> (kể cả lỗi kiểu và lỗi tràn 64 bit), lưu tiền bằng số nguyên đơn vị nhỏ nhất thay cho <code>INCRBYFLOAT</code>, và dựng ô đếm thời gian tự vá TTL bằng <code>EXPIRE … NX</code> cùng <code>MGET</code>.</li>
  <li>Tôi chặn được bom RAM bitmap ID thưa bằng rào giới hạn và bảng ánh xạ ID dày đặc, tự đo chênh lệch RAM giữa Bitmap và Set, tránh bẫy lệch 8 của <code>BITCOUNT</code>, cấp phát chỗ trống bằng <code>BITPOS</code>, giữ trần hạn mức bằng <code>BITFIELD</code>, và tính giữ chân/độ phủ/rời bỏ bằng <code>BITOP</code>.</li>
  <li>Tôi tự đo được HyperLogLog so với Set trên 100.000 UUID, quan sát chuyển đổi mã hoá thưa sang dày, gộp thống kê đa chiều theo ngày/trang bằng <code>PFCOUNT</code>, và biết chính xác khi nào cấm dùng HLL.</li>
  <li>Tôi cài đặt và chọn đúng giữa cả bốn thuật toán giới hạn tần suất (cửa sổ cố định nguyên tử, cửa sổ trượt xấp xỉ có trọng số, nhật ký cửa sổ trượt bằng Lua, gáo token bằng Lua), thiết kế khoá tránh nghẽn NAT/tuyến, và trả đúng bộ header chuẩn <code>RateLimit-*</code> cùng <code>Retry-After</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab):</strong> Cả bốn script tái hiện sự cố (<code>01-string-audit-buggy.mjs</code>, <code>02-counters-buggy.mjs</code>, <code>03-bitmap-buggy.mjs</code>, <code>05-ratelimit-buggy.mjs</code>) đều hiện rõ lỗi thật; cả sáu script lời giải/kiểm toán thoát với mã 0 trên Redis cục bộ của bạn; Nhiệm vụ 1 xác nhận đủ <code>int</code>/<code>embstr</code>/<code>raw</code> + nâng cấp một chiều, chặn vị trí <code>5000000</code>, tiết kiệm RAM sau <code>compactAppendedString</code> dùng <code>KEEPTTL</code>, giữ đủ cả hai trường bằng <code>HSET</code>, và kéo độ trễ PING xuống mạnh nhờ cache URL R2; Nhiệm vụ 2 ra đúng <code>Actual=2000</code>, hoàn cọc đúng <code>0 cents</code>, và <code>keys === expires</code>; Nhiệm vụ 3 chặn vị trí <code>80000000</code>, chứng minh Set tốn &gt;100 lần RAM so với Bitmap trên 200k ID, phân biệt <code>BITCOUNT</code> theo byte (<code>2</code>) với <code>BIT</code> (<code>1</code>), cấp tủ <code>#3</code>, bão hoà hạn mức tại <code>255</code>, và ra <code>AND=1 / OR=3 / XOR=1</code>; Nhiệm vụ 4 chứng minh HLL tiết kiệm &gt;100 lần RAM so với Set trên 100k UUID với sai số &lt;2,5%, chuyển thưa&rarr;dày (<code>STRLEN=12304</code>), vượt kiểm thử tất định (<code>identical=true</code>), và phân loại đúng cả 4 tình huống; Nhiệm vụ 5 chặn sạch lỗ hổng đồng thời (đúng <code>20/20</code>), dập cú bùng nổ 2&times; (<code>allowed=false</code>), giữ đúng <code>5/30</code> trong nhật ký Lua, trả <code>retryAfterMs=500</code> trong gáo token Lua, và cô lập được sinh viên/tuyến sau NAT trường; và Nhiệm vụ 6 tự phát hiện đúng mọi lỗi ẩn trong <code>allowBookingPr</code> kèm bằng chứng đo thực tế rồi xác minh bản sửa nguyên tử.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+ (các output bên dưới chạy thật trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — số mili giây, số byte <code>MEMORY USAGE</code> và cách hiển thị số thập phân của <code>INCRBYFLOAT</code> sẽ khác đôi chút tuỳ CPU/HĐH và bản Redis 7.4 hay 8.x trên máy bạn), <code>redis-cli</code>, và Redis 7.4+ hoặc 8.x.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bật container Redis 7.4+ cục bộ, gắn chặt vào 127.0.0.1</span>
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

<span class="tok-comment"># Kiểm tra phiên bản (&gt;= 7.4) và kết nối</span>
redis-cli INFO server | grep redis_version
redis-cli PING

<span class="tok-comment"># 2. Tạo thư mục làm lab và cài ioredis</span>
mkdir -p lab-redis-ch3 &amp;&amp; cd lab-redis-ch3
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Lưu ý về cổng và output:</em> Mọi script mặc định nối tới <code>127.0.0.1:6379</code> (đổi được qua biến môi trường <code>REDIS_PORT</code>). Toàn bộ các khối <code>.out</code> bên dưới được chép nguyên văn từ lần chạy thật trên các máy chủ Redis 8.2.2 tạm ở cổng nội bộ của máy soạn; trên máy bạn gõ <code>redis-cli</code> bỏ <code>-p</code> vì dùng cổng mặc định <code>6379</code>.</p>

<p><strong>Cây thư mục làm việc:</strong></p>
<pre><code class="language-text">lab-redis-ch3/
├── package.json                  ("type": "module", dependency: "ioredis")
├── 01-string-audit-buggy.mjs     (Nhiệm vụ 1 mã lỗi — phình APPEND, mất trường JSON, SETRANGE, blob 4 MB)
├── 01-string-audit-fixed.mjs     (Nhiệm vụ 1 khung khởi đầu — TODO 1–5)
├── 02-counters-buggy.mjs         (Nhiệm vụ 2 mã lỗi — cuộc đua GET+SET, lệch số thực, rò TTL)
├── 02-counters-fixed.mjs         (Nhiệm vụ 2 khung khởi đầu — TODO 1–4)
├── 03-bitmap-buggy.mjs           (Nhiệm vụ 3 mã lỗi — bom RAM 10 MB ID thưa &amp; bẫy lệch-8 BITCOUNT)
├── 03-bitmap-fixed.mjs           (Nhiệm vụ 3 khung khởi đầu — TODO 1–5)
├── 04-hyperloglog-analytics.mjs  (Nhiệm vụ 4 khung khởi đầu — TODO 1–5)
├── 05-ratelimit-buggy.mjs        (Nhiệm vụ 5 mã lỗi — cuộc đua GET-rồi-INCR, bùng nổ 2x, nghẽn NAT)
├── 05-ratelimit-fixed.mjs        (Nhiệm vụ 5 khung khởi đầu — TODO 1–5)
└── 06-mystery-pr-audit.mjs       (Nhiệm vụ 6 PR bí ẩn — tự tìm lỗi ẩn, đo bằng chứng, tự sửa)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch3/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-3 (10 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch3/ vừa tạo ở trên

cat &gt; 01-string-audit-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/01-string-audit-buggy.mjs
// Incident code: reproduces 4 string misuse bugs in LabFlow:
// 1) APPEND building a buffer wastes ~2x RAM via SDS over-allocation
// 2) JSON string read-modify-write loses concurrent field updates
// 3) Unbounded SETRANGE offset from user input allocates huge zero-padded memory
// 4) Storing a 4 MB blob in Redis stalls concurrent PING latency on the single thread
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: APPEND SDS over-allocation ===');
    const chunk100 = '0123456789'.repeat(10);
    for (let i = 0; i &lt; 165; i++) {
      await redis.append('labflow:buf:sensor', chunk100);
    }
    const bufLen = await redis.strlen('labflow:buf:sensor');
    const bufMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    const bufEnc = await redis.call('OBJECT', 'ENCODING', 'labflow:buf:sensor');
    console.log(&#96;STRLEN=&#36;{bufLen} MEMORY_USAGE=&#36;{bufMem} ENCODING=&#36;{bufEnc} ratio=&#36;{(bufMem / bufLen).toFixed(2)}x&#96;);

    console.log('&#92;n=== Bug 2: JSON string read-modify-write lost update ===');
    await redis.set('labflow:room:A101:json', JSON.stringify({ room: 'A101', seats: 40, lastSeen: 0, projector: 'off' }));
    // Two concurrent requests read the exact same snapshot before either writes back
    const [raw1, raw2] = await Promise.all([
      redis.get('labflow:room:A101:json'),
      redis.get('labflow:room:A101:json'),
    ]);
    const doc1 = JSON.parse(raw1);
    doc1.lastSeen = 1796540000;
    const doc2 = JSON.parse(raw2);
    doc2.projector = 'on';
    await Promise.all([
      redis.set('labflow:room:A101:json', JSON.stringify(doc1)),
      redis.set('labflow:room:A101:json', JSON.stringify(doc2)),
    ]);
    console.log('Final JSON (lastSeen update was silently lost!):', await redis.get('labflow:room:A101:json'));

    console.log('&#92;n=== Bug 3: Unbounded SETRANGE offset from user input ===');
    const attackerOffset = 5_000_000; // 5 MB zero-padded allocation from a single user parameter
    const newLen = await redis.setrange('labflow:rec:unsafe', attackerOffset, 'x');
    const recMem = await redis.call('MEMORY', 'USAGE', 'labflow:rec:unsafe');
    console.log(&#96;SETRANGE offset=&#36;{attackerOffset} -&gt; STRLEN=&#36;{newLen} MEMORY_USAGE=&#36;{recMem} bytes&#96;);

    console.log('&#92;n=== Bug 4: 4 MB blob in Redis stalls concurrent PINGs ===');
    const blob4MB = 'A'.repeat(4 * 1024 * 1024);
    await redis.set('labflow:floorplan:4mb', blob4MB);
    console.log('Blob STRLEN:', await redis.strlen('labflow:floorplan:4mb'));

    // Measure baseline PING latency when idle
    const idlePings = [];
    for (let i = 0; i &lt; 40; i++) {
      const t0 = performance.now();
      await probe.ping();
      idlePings.push(performance.now() - t0);
    }

    // Now flood 120 GETs of the 4 MB string while probing PING latency concurrently
    let probing = true;
    const busyPings = [];
    const probeLoop = (async () =&gt; {
      while (probing) {
        const t0 = performance.now();
        await probe.ping();
        busyPings.push(performance.now() - t0);
      }
    })();

    for (let i = 0; i &lt; 120; i++) {
      await redis.get('labflow:floorplan:4mb');
    }
    probing = false;
    await probeLoop;

    const avg = (arr) =&gt; (arr.reduce((a, b) =&gt; a + b, 0) / arr.length).toFixed(2);
    const max = (arr) =&gt; Math.max(...arr).toFixed(2);
    console.log(&#96;Idle PING  (&#36;{idlePings.length} samples): avg=&#36;{avg(idlePings)}ms max=&#36;{max(idlePings)}ms&#96;);
    console.log(&#96;Under 4MB GET load (&#36;{busyPings.length} samples): avg=&#36;{avg(busyPings)}ms max=&#36;{max(busyPings)}ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 01-string-audit-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/01-string-audit-fixed.mjs
// Starter skeleton — complete TODO 1–5
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_SETRANGE_OFFSET = 4096;

export async function safeSetRange(redis, key, offset, value) {
  // TODO 3: reject negative, non-integer, or offset &gt; MAX_SETRANGE_OFFSET loudly before calling SETRANGE
  throw new Error('TODO 3: implement safeSetRange');
}

export async function compactAppendedString(redis, key) {
  // TODO 4: read the current string and rewrite it with SET key val KEEPTTL (Redis &gt;= 6.0)
  // to reclaim SDS over-allocation without reading PTTL or drifting the expiration.
  // Warning: GET + SET ... KEEPTTL is not atomic — only compact after writers stop calling APPEND,
  // or wrap in WATCH/MULTI or a Lua script (Chapter 7) so a concurrent APPEND is never overwritten.
  throw new Error('TODO 4: implement compactAppendedString');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Three encodings &amp; 44-byte boundary ===');
    // TODO 1: SET enc:int = "42", enc:emb44 = 44 'x' chars, enc:raw45 = 45 'x' chars,
    // enc:promo = "short text" then APPEND "!". Inspect OBJECT ENCODING and MEMORY USAGE for each.
    throw new Error('TODO 1: inspect int, embstr (44B), raw (45B), and one-way APPEND promotion');

    console.log('&#92;n=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===');
    // TODO 2: demonstrate:
    // - SET lock:room:A101 tok-1 EX 60 NX -&gt; OK, second NX -&gt; null
    // - SET lock:room:A101 tok-2 XX KEEPTTL GET -&gt; returns "tok-1" and keeps TTL &gt; 0
    // - MSETNX k1 v1 k2 v2 when k1 already exists -&gt; 0 (neither written)
    // - unknown option SET k v IDLE 0 -&gt; syntax error

    console.log('&#92;n=== Part C: GETRANGE / clamped SETRANGE ===');
    // Seed: SET log:2026-12-06 'GET /home 200 GET /api 401 POST /login 200'
    // 1) Print GETRANGE 0 12 ("GET /home 200") and GETRANGE -9 -1 ("login 200")
    // 2) Call safeSetRange(redis, 'log:2026-12-06', 10, '404') and print GETRANGE 0 20 ("GET /home 404 GET /ap")
    // 3) Call safeSetRange(redis, 'rec:padded', 10, 'hello') and print STRLEN (15: 10 zero-bytes + 5)
    // 4) Call safeSetRange(redis, 'rec:padded', 5_000_000, 'x') inside try/catch (must throw RangeError)

    console.log('&#92;n=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===');
    // Build 16,500-byte string with 165 APPENDs of 100 bytes, compact it, print before/after STRLEN &amp; MEMORY USAGE

    console.log('&#92;n=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===');
    // TODO 5:
    // 1) Update lastSeen and projector concurrently using HSET on labflow:room:A101:hash (zero lost updates)
    // 2) Cache a tiny Cloudflare R2 URL (~64 bytes) instead of a 4 MB blob, run 120 GETs with concurrent PINGs
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-counters-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/02-counters-buggy.mjs
// Incident code: reproduces 3 counter bugs in LabFlow:
// 1) Read-modify-write GET + SET loses increments under concurrency
// 2) INCRBYFLOAT hides binary representation error on equipment deposit balances
// 3) Setting EXPIRE only when count === 1 leaks immortal keys on crash/race
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-modify-write lost updates (50 workers x 40 bumps = 2000 expected) ===');
    await redis.set('views:room:A101', '0');
    await Promise.all(
      Array.from({ length: 50 }, async () =&gt; {
        for (let i = 0; i &lt; 40; i++) {
          const cur = Number(await redis.get('views:room:A101')) || 0;
          await redis.set('views:room:A101', String(cur + 1));
        }
      })
    );
    const actual = Number(await redis.get('views:room:A101'));
    console.log(&#96;Expected=2000 Actual=&#36;{actual} Lost=&#36;{2000 - actual}&#96;);

    console.log('&#92;n=== Bug 2: INCRBYFLOAT hides floating-point representation error ===');
    await redis.set('deposit:float:SE18042', '0');
    console.log('After +0.1:', await redis.incrbyfloat('deposit:float:SE18042', 0.1));
    console.log('After +0.2:', await redis.incrbyfloat('deposit:float:SE18042', 0.2));
    // Notice subtracting JS 0.1 + 0.2 (0.30000000000000004) yields exact "0" because long double hid the drift!
    console.log('After -0.30000000000000004:', await redis.incrbyfloat('deposit:float:SE18042', -0.30000000000000004));
    // Repeat 0.1 ten times vs integer cents
    await redis.set('deposit:float:loop', '0');
    for (let i = 0; i &lt; 10; i++) await redis.incrbyfloat('deposit:float:loop', 0.1);
    console.log('10 x 0.1 formatted by Redis:', await redis.get('deposit:float:loop'), '| JS 0.1+0.2 =', 0.1 + 0.2);

    console.log('&#92;n=== Bug 3: EXPIRE-only-on-1 leaks immortal time-window keys ===');
    // Simulate 100 minute buckets where 20% of workers crash between INCR (returning 1) and EXPIRE
    for (let b = 1; b &lt;= 100; b++) {
      const key = &#96;views:room:A101:m:&#36;{b}&#96;;
      const c = await redis.incr(key);
      const crashedBeforeExpire = b % 5 === 0;
      if (c === 1 &amp;&amp; !crashedBeforeExpire) {
        await redis.expire(key, 3600);
      }
      // Subsequent traffic bumps the key, so c is never 1 again -&gt; TTL is NEVER repaired!
      await redis.incr(key);
    }
    const ks = await redis.info('keyspace');
    const db0Line = ks.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? 'db0:empty';
    console.log('INFO keyspace (notice keys &gt; expires):', db0Line);
    console.log('Sample leaked key TTL (views:room:A101:m:5):', await redis.ttl('views:room:A101:m:5'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-counters-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/02-counters-fixed.mjs
// Starter skeleton — complete TODO 1–4
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function bumpWindowCounter(redis, metric, bucket, ttlSeconds = 3600) {
  // TODO 4: use multi() with INCR + EXPIRE key ttlSeconds 'NX' on EVERY bump (idempotent, never leaks TTL)
  // Return the incremented integer count.
  throw new Error('TODO 4: implement bumpWindowCounter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===');
    // TODO 1: run 50 concurrent workers x 40 INCRs on views:room:A101 and verify count === 2000 &amp; encoding === int
    throw new Error('TODO 1: implement concurrent atomic INCR proof');

    console.log('&#92;n=== Part B: Full INCR family + loud type &amp; overflow errors ===');
    // TODO 2: demonstrate INCR (auto-creates at 1), DECR, INCRBY 25, DECRBY 10, INCRBYFLOAT 0.5,
    // HINCRBY on stats:room:A101, ZINCRBY on board:rooms, non-integer error on "abc", and 64-bit overflow error on 9223372036854775807

    console.log('&#92;n=== Part C: Exact integer minor-unit deposits (no float drift) ===');
    // TODO 3: track student deposit in cents (INCRBY deposit:cents:SE18042 10, +20, -30) and format on display

    console.log('&#92;n=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===');
    // TODO 4 (Part D): flushdb(), pre-seed leaked views:room:A101:m:1002 with 1 raw INCR (no TTL -&gt; TTL = -1),
    // then call bumpWindowCounter(redis, 'room:A101', bucket, 3600):
    //   - bucket 1001: 5 times
    //   - bucket 1002: 3 more times (already INCR'd once above -&gt; total 4, self-heals missing TTL)
    //   - bucket 1003: skip (0 calls -&gt; MGET returns null)
    //   - bucket 1004: 1 time
    // Read [1001..1004] in 1 round trip with MGET (expect ["5","4",null,"1"] -&gt; [5,4,0,1]),
    // verify m:1002 TTL &gt; 0, and check INFO keyspace has keys === expires.
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-bitmap-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/03-bitmap-buggy.mjs
// Incident code: reproduces 2 classic bitmap mistakes in LabFlow:
// 1) Passing a sparse/large ID directly to SETBIT allocates ~10 MB for a SINGLE student
// 2) Calling BITCOUNT with 0 150 counts BYTES (bits 0..1207), NOT bits 0..150!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Sparse ID memory bomb (1 student = ~10 MB!) ===');
    const sparseStudentId = 80_000_000; // Imagine a Snowflake or large sequence ID (4B would eat 500 MB!)
    await redis.setbit('active:2026-12-06:sparse', sparseStudentId, 1);
    const bitCount = await redis.bitcount('active:2026-12-06:sparse');
    const strLen = await redis.strlen('active:2026-12-06:sparse');
    const memBytes = await redis.call('MEMORY', 'USAGE', 'active:2026-12-06:sparse');
    console.log(&#96;BITCOUNT=&#36;{bitCount} (only 1 user!) STRLEN=&#36;{strLen} bytes MEMORY_USAGE=&#36;{memBytes} bytes&#96;);

    console.log('&#92;n=== Bug 2: BITCOUNT off-by-8 trap (default unit is BYTE, not BIT) ===');
    await redis.setbit('active:2026-12-06:range', 7, 1);
    await redis.setbit('active:2026-12-06:range', 1042, 1);
    await redis.setbit('active:2026-12-06:range', 2091, 1);
    // Developer wanted to count active users with IDs 0..150 (only ID 7 should match -&gt; 1),
    // but forgot 'BIT', so Redis counted BYTES 0..150 (bits 0..1207 -&gt; includes 1042 -&gt; 2!)
    const wrongByteCount = await redis.call('BITCOUNT', 'active:2026-12-06:range', 0, 150);
    console.log(&#96;BITCOUNT 0 150 (interpreted as BYTES 0..150 = bits 0..1207): &#36;{wrongByteCount} (expected 1 for bits 0..150!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-bitmap-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/03-bitmap-fixed.mjs
// Starter skeleton — complete TODO 1–5
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_BITMAP_OFFSET = 1_000_000;

export async function markActiveSafe(redis, key, offset) {
  // TODO 1: validate integer 0 &lt;= offset &lt;= MAX_BITMAP_OFFSET before calling SETBIT
  throw new Error('TODO 1: implement markActiveSafe');
}

export async function getOrAssignDenseId(redis, externalId) {
  // TODO 2: map arbitrary externalId (e.g. "SNOWFLAKE_80000000") to a dense integer 0, 1, 2...
  // stored in hash 'labflow:student:dense_map' using atomic counter 'labflow:student:next_id' + HSETNX.
  // Note: under a rare race for the same new externalId, the losing worker discards its INCR value
  // (leaving a 1-bit hole in the bitmap — acceptable in practice; wrap HGET+INCR+HSET in Lua in Chapter 7 for zero gaps).
  throw new Error('TODO 2: implement getOrAssignDenseId');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Offset guard &amp; dense ID mapping ===');
    // Reject raw 80_000_000 loudly, then map external IDs to dense offsets 0, 1, 2 and mark active
    try {
      await markActiveSafe(redis, 'active:2026-12-06', 80_000_000);
    } catch (err) {
      console.log('Blocked sparse offset:', err.message);
    }
    const denseIds = [];
    for (const ext of ['SNOWFLAKE_80000000', 'SE180042', 'SE180099', 'SNOWFLAKE_80000000']) {
      const id = await getOrAssignDenseId(redis, ext);
      denseIds.push(&#96;&#36;{ext}-&gt;&#36;{id}&#96;);
      await markActiveSafe(redis, 'active:2026-12-06', id);
    }
    console.log('Dense mappings:', denseIds.join(', '));
    console.log('Safe bitmap STRLEN:', await redis.strlen('active:2026-12-06'), 'BITCOUNT:', await redis.bitcount('active:2026-12-06'));

    console.log('&#92;n=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===');
    // TODO 3: load 200,000 dense IDs (0..199999) into 'bench:bitmap' (SETBIT) and 'bench:set' (SADD) in pipelined batches,
    // then print STRLEN, BITCOUNT/SCARD, MEMORY USAGE for both and the memory ratio.
    throw new Error('TODO 3: implement 200k Bitmap vs Set benchmark');

    console.log('&#92;n=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===');
    // TODO 4:
    // 1) Set bits 7, 1042, 2091 on 'active:range'; compare BITCOUNT 0 150 (byte) vs BITCOUNT 0 150 BIT (bit)
    // 2) Set bits 0, 1, 2, 4 on 'lockers:alpha'; call BITPOS lockers:alpha 0 (returns #3), SETBIT #3 to 1, then BITPOS again (returns #5)
    // 3) On 'quota:print:2026-12-06', run BITFIELD ... OVERFLOW SAT INCRBY u8 #0 200, then +100 -&gt; saturates at 255

    console.log('&#92;n=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===');
    // TODO 5: seed day1 (bits 7, 1042), day2 (bits 1042, 2091), day3 (bits 7, 1042, 2091),
    // compute BITOP AND (retained), BITOP OR (reach, with EXPIRE 3600), and BITOP XOR (day2 vs day3 churn)
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 04-hyperloglog-analytics.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/04-hyperloglog-analytics.mjs
// Starter skeleton — complete TODO 1–5
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function chooseCardinalityStructure({ needsExact, needsMembership, needsMemberList, needsDelete, denseIntIds }) {
  // TODO 5: return 'hll', 'bitmap', or 'set':
  // - If needsMemberList -&gt; 'set' (neither bitmap nor HLL returns member lists directly)
  // - If needsExact || needsMembership || needsDelete -&gt; denseIntIds ? 'bitmap' : 'set'
  // - Otherwise (approximate unique count at scale) -&gt; 'hll'
  throw new Error('TODO 5: implement chooseCardinalityStructure');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===');
    // TODO 1:
    // - PFADD 'uv:/rooms/A101:2026-12-05' with 'uuid-1042', 'uuid-2091', 'uuid-1042' (expect PFCOUNT = 2)
    // - PFADD 'uv:/rooms/A101:2026-12-06' with 'uuid-1042', 'uuid-7788' (expect PFCOUNT = 2)
    // - Compute on-the-fly 2-day PFCOUNT union (expect 3) and PFMERGE into 'uv:/rooms/A101:2days' (expect 3).
    throw new Error('TODO 1: implement basic PFADD / PFCOUNT / PFMERGE');

    console.log('&#92;n=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===');
    // TODO 2: load 100,000 items &#96;vis:550e8400-e29b-41d4-a716-&#36;{String(i).padStart(12, '0')}&#96; (i = 0..99999)
    // into 'uv:bench:hll' and 'uv:bench:set' via pipeline batches of 2000;
    // print PFCOUNT, SCARD, relative error %, STRLEN, MEMORY USAGE for both, and RAM ratio.

    console.log('&#92;n=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===');
    // TODO 3: read CONFIG GET hll-sparse-max-bytes, then on 'uv:grow':
    // 1) PFADD 'a', 'b', 'c' (3 items) -&gt; measure STRLEN &amp; MEMORY USAGE
    // 2) PFADD item:1 .. item:200 (203 total) -&gt; measure STRLEN &amp; MEMORY USAGE
    // 3) PFADD item:201 .. item:5200 (5,203 total) -&gt; measure STRLEN, MEMORY USAGE, and PFCOUNT (5270 with these exact keys)

    console.log('&#92;n=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===');
    // TODO 4:
    // 1) Determinism: build 2,000 items &#96;stu:SE&#36;{180000 + i}&#96; (i = 0..1999); PFADD forward to 'hll:det:fwd'
    //    and reversed to 'hll:det:rev', verify identical PFCOUNT (1980 with these exact keys).
    // 2) Rollups: pages = ['/rooms/A101', '/rooms/B202', '/guides/oscilloscope'], days = ['2026-12-04', '2026-12-05', '2026-12-06'].
    //    For each day index d (0..2) and page index p (0..2), PFADD 40 visitors &#96;u:&#36;{(i + d * 15 + p * 10) % 90}&#96; (i = 0..39)
    //    into &#96;uv:&#36;{pages[p]}:&#36;{days[d]}&#96; with EXPIRE 86400.
    //    Query 3-day union for '/rooms/A101' (72) and sitewide 3-page union on '2026-12-06' (61) in 1 PFCOUNT call each.

    console.log('&#92;n=== Part E: Exact vs approximate decision guard ===');
    // Calls chooseCardinalityStructure() on 4 LabFlow scenarios
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 05-ratelimit-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/05-ratelimit-buggy.mjs
// Incident code: reproduces 3 production rate-limiting bugs in LabFlow:
// 1) Check-then-increment race (GET -&gt; if &lt; limit -&gt; INCR) lets &gt; limit through under concurrency
// 2) Fixed window allows 2x burst across the window boundary
// 3) Global IP-only key lets a cheap polling endpoint starve expensive AI/login endpoints across campus NAT
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function checkThenIncrementBuggy(redis, key, limit) {
  const current = Number(await redis.get(key)) || 0;
  if (current &gt;= limit) return false;
  await redis.incr(key);
  await redis.expire(key, 60, 'NX');
  return true;
}

async function fixedWindowAt(redis, id, limit, windowMs, nowMs) {
  const bucket = Math.floor(nowMs / windowMs);
  const key = &#96;rl:fw:&#36;{id}:&#36;{bucket}&#96;;
  const res = await redis.multi().incr(key).call('EXPIRE', key, String(Math.ceil(windowMs / 1000)), 'NX').exec();
  const count = res[0][1];
  return count &lt;= limit;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Check-then-increment race (limit=20, 40 concurrent requests) ===');
    const results = await Promise.all(
      Array.from({ length: 40 }, () =&gt; checkThenIncrementBuggy(redis, 'rl:bug:login:SE18042', 20))
    );
    const allowed = results.filter(Boolean).length;
    console.log(&#96;Limit=20 | Allowed=&#36;{allowed} (leaked &#36;{Math.max(0, allowed - 20)} extra requests!)&#96;);

    console.log('&#92;n=== Bug 2: Fixed-window 2x boundary burst (limit=10 per 60s) ===');
    let burstAllowed = 0;
    // 10 requests at 59.9s (end of window 100) + 10 requests at 60.1s (start of window 101) = 200ms span!
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 100 * 60_000 + 59_900)) burstAllowed++;
    }
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 101 * 60_000 + 100)) burstAllowed++;
    }
    console.log(&#96;Limit=10/min | Allowed in 200ms across boundary: &#36;{burstAllowed}/20 (2x spike!)&#96;);

    console.log('&#92;n=== Bug 3: Global IP-only key causes campus NAT starvation ===');
    // Student A polls /api/health 10 times from campus NAT IP 203.0.113.10 -&gt; exhausts the shared IP bucket
    const campusIp = '203.0.113.10';
    for (let i = 0; i &lt; 10; i++) {
      await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000);
    }
    // Student B behind the same campus Wi-Fi tries ONE /api/ai/ask call -&gt; blocked!
    const studentBAllowed = await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000 + 500);
    console.log(&#96;Student B /api/ai/ask allowed after Student A polled /api/health: &#36;{studentBAllowed}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 05-ratelimit-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/05-ratelimit-fixed.mjs
// Starter skeleton — complete TODO 1–5 (all 4 algorithms + scoped keys &amp; standard HTTP headers)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Return contract: string (e.g. 'rl:u:&lt;userId&gt;:&lt;route&gt;' or 'rl:ip:&lt;ip&gt;:&lt;route&gt;')
export function buildRateLimitKey({ userId, ip, route }) {
  // TODO 5a: scope by route AND userId (when authenticated), falling back to IP only when unauthenticated
  throw new Error('TODO 5a: implement buildRateLimitKey');
}

// Return contract: { 'RateLimit-Limit': string, 'RateLimit-Remaining': string, 'RateLimit-Reset': string, 'Retry-After'?: string }
export function formatRateLimitHeaders({ limit, remaining, resetSec, allowed, retryAfterSec }) {
  // TODO 5b: return RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, plus Retry-After when !allowed
  throw new Error('TODO 5b: implement formatRateLimitHeaders');
}

// Return contract: { allowed: boolean, count: number, remaining: number, resetSec: number }
export async function fixedWindowAtomic(redis, keyPrefix, limit, windowSec, nowMs = Date.now()) {
  // TODO 1: INCR-first inside multi() with EXPIRE key windowSec 'NX' — no check-then-increment race!
  throw new Error('TODO 1: implement fixedWindowAtomic');
}

// Return contract: { allowed: boolean, weighted: number, count: number, prev: number, remaining: number }
export async function slidingWindowApprox(redis, keyPrefix, limit, windowMs, nowMs = Date.now()) {
  // TODO 2: increment current bucket, EXPIRE (ceil(windowMs/500)) NX, GET previous bucket,
  // compute weighted = count + prev * (1 - elapsed), return allowed: weighted &lt;= limit
  throw new Error('TODO 2: implement slidingWindowApprox');
}

// Return contract: { allowed: boolean, used: number, remaining: number }
export async function slidingWindowLogLua(redis, key, limit, windowMs, nowMs, reqId) {
  // TODO 3: atomic Lua script running ZREMRANGEBYSCORE, ZCARD, conditional ZADD + PEXPIRE
  throw new Error('TODO 3: implement slidingWindowLogLua');
}

// Return contract: { allowed: boolean, remaining: number, retryAfterMs: number }
// Note: convert the Lua tostring(tokens) reply back to a JS number with Number(...) so remaining.toFixed(2) works!
export async function tokenBucketLua(redis, key, ratePerSec, capacity, cost, nowMs) {
  // TODO 4: atomic Lua script using HMGET(tokens, ts), lazy refill capped at capacity,
  // deduct cost if enough tokens else compute retryAfterMs
  throw new Error('TODO 4: implement tokenBucketLua');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===');
    const a1 = await Promise.all(
      Array.from({ length: 40 }, () =&gt; fixedWindowAtomic(redis, 'rl:fw:u:SE18042:/api/rooms', 20, 60, 100 * 60_000))
    );
    console.log(&#96;Limit=20 | Allowed=&#36;{a1.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a1.filter((x) =&gt; !x.allowed).length}&#96;);

    console.log('&#92;n=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===');
    let w1Allowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      const r = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 100 * 60_000 + 59_900);
      if (r.allowed) w1Allowed++;
    }
    const crossCheck = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 101 * 60_000 + 100);
    console.log(&#96;Window 100 (59.9s) allowed=&#36;{w1Allowed}/10 | Window 101 (60.1s) first req allowed=&#36;{crossCheck.allowed} weighted=&#36;{crossCheck.weighted.toFixed(2)}&#96;);

    console.log('&#92;n=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===');
    const baseNow = 1_796_540_000_000;
    const a3 = await Promise.all(
      Array.from({ length: 30 }, (_, i) =&gt;
        slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + i, &#96;req-&#36;{i}&#96;)
      )
    );
    const afterExpiry = await slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + 60_100, 'req-after');
    console.log(&#96;Limit=5 | Concurrent Allowed=&#36;{a3.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a3.filter((x) =&gt; !x.allowed).length} | After 60.1s allowed=&#36;{afterExpiry.allowed} used=&#36;{afterExpiry.used}&#96;);

    console.log('&#92;n=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===');
    const tbKey = 'rl:tb:u:SE18042:/api/ai/ask';
    const burst = [];
    for (let i = 0; i &lt; 7; i++) {
      burst.push(await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_000));
    }
    const denied6 = burst[5];
    const afterRefill = await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_600);
    console.log(&#96;7 burst reqs at t=0: allowed=&#36;{burst.filter((x) =&gt; x.allowed).length} rejected=&#36;{burst.filter((x) =&gt; !x.allowed).length}&#96;);
    console.log(&#96;Req #6 denied: retryAfterMs=&#36;{denied6.retryAfterMs} remaining=&#36;{denied6.remaining.toFixed(2)}&#96;);
    console.log(&#96;After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=&#36;{afterRefill.allowed} remaining=&#36;{afterRefill.remaining.toFixed(2)}&#96;);

    console.log('&#92;n=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===');
    const kHealth = buildRateLimitKey({ userId: 'SE18042', ip: '203.0.113.10', route: '/api/health' });
    const kAiOther = buildRateLimitKey({ userId: 'SE18099', ip: '203.0.113.10', route: '/api/ai/ask' });
    const kAnonLogin = buildRateLimitKey({ userId: null, ip: '203.0.113.10', route: '/api/auth/login' });
    for (let i = 0; i &lt; 10; i++) await fixedWindowAtomic(redis, kHealth, 10, 60, 200 * 60_000);
    const otherUserRes = await fixedWindowAtomic(redis, kAiOther, 10, 60, 200 * 60_000 + 500);
    console.log(&#96;Keys: health=&#36;{kHealth} | ai=&#36;{kAiOther} | anon=&#36;{kAnonLogin}&#96;);
    console.log(&#96;Student B /api/ai/ask allowed=&#36;{otherUserRes.allowed} remaining=&#36;{otherUserRes.remaining}&#96;);
    console.log('429 Headers:', JSON.stringify(formatRateLimitHeaders({
      limit: 5,
      remaining: 0,
      resetSec: 1,
      allowed: false,
      retryAfterSec: Math.ceil(denied6.retryAfterMs / 1000),
    })));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 06-mystery-pr-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-3/khoi-dau/06-mystery-pr-audit.mjs
// Task 6 (Mystery PR Audit): A junior teammate opened this PR for /api/bookings and said:
// "My 1-request smoke test passed! Ready to merge?"
// Your job: inspect allowBookingPr WITHOUT hints, find every hidden bug, write probes that prove
// each bug with real Redis measurements, then implement allowBookingFixed and re-run the same probes.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function allowBookingPr(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;                     // L1
  const current = Number(await redis.get(key)) || 0;         // L2
  if (current === 0) {                                       // L3
    await redis.expire(key, windowSec);                      // L4
  }
  if (current &gt;= limit) {                                    // L5
    return { allowed: false, count: current };               // L6
  }
  const next = await redis.incr(key);                        // L7
  return { allowed: true, count: next };                     // L8
}

// Return contract: { allowed: boolean, count: number, remaining: number }
export async function allowBookingFixed(redis, studentId, limit = 5, windowSec = 60) {
  // TODO 2: rewrite allowBookingPr so every bug you measured in TODO 1 is eliminated
  throw new Error('TODO 2: implement allowBookingFixed');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log("=== Teammate's naive smoke test ===");
    const first = await allowBookingPr(redis, 'SE18042', 5, 60);
    console.log('Smoke test (1 req):', JSON.stringify(first));

    // TODO 1: Write two live Redis probes against allowBookingPr:
    // Probe A (key lifecycle / expiration): inspect TTL and INFO keyspace after 1 and 6 requests.
    // Probe B (concurrency burst): fire 20 parallel requests via Promise.all for a fresh student (limit = 5).
    // Then record which exact lines (L1..L8) are broken and why, and run the exact same probes on allowBookingFixed!
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chuỗi &amp; blob</span><span class="lz-d">Soi 3 mã hoá, cờ <code>SET</code>, chặn <code>SETRANGE</code>, nén <code>APPEND</code>, thay blob 4 MB bằng URL.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Bộ đếm nguyên tử</span><span class="lz-d">Diệt lỗi <code>GET</code>+<code>SET</code> bằng <code>INCR</code>, sửa tiền cọc số thực, vá rò TTL bằng <code>EXPIRE NX</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Bitmap dày đặc</span><span class="lz-d">Chặn bom 10 MB ID thưa, đo 200k vs Set, dùng <code>BITCOUNT BIT</code>, <code>BITPOS</code>, <code>BITFIELD</code>, <code>BITOP</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">HyperLogLog</span><span class="lz-d">Đo 100k UUID (~12 KB), xem thưa&rarr;dày, gộp đa chiều, đặt rào cấm dùng sai.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">4 Bộ giới hạn</span><span class="lz-d">Vá cuộc đua &amp; bùng nổ 2&times; bằng Fixed, Trượt xấp xỉ, Nhật ký Lua, Gáo token Lua + header.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Soát PR bí ẩn</span><span class="lz-d">Đọc đoạn PR chưa gắn nhãn lỗi, tự chỉ ra dòng sai, chứng minh bằng số đo rồi sửa.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Kiểm toán chuỗi của LabFlow: ba cách mã hoá, cờ <code>SET</code> đời mới, chặn <code>SETRANGE</code>, nén <code>APPEND</code> &amp; quả bom blob 4 MB</h4>
<p><strong>Vì sao làm bước này:</strong> Chuỗi Redis là dãy byte tới 512 MB, nhưng bên trong Redis chọn ba cách lưu hoàn toàn khác nhau tuỳ giá trị (<a href="/courses/redis/learn?lessonSlug=rd-3-1-chuoi">Bài 3.1</a>). Dùng chuỗi sai cách — nối dần bằng <code>APPEND</code> mà không nén lại, đọc-sửa-ghi từng trường trong chuỗi JSON, cho người dùng quyết định vị trí <code>SETRANGE</code>, hay nhét tệp vài megabyte vào Redis — sẽ gây mất dữ liệu âm thầm, phình gấp đôi RAM và làm đứng cả luồng đơn của Redis (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>01-string-audit-buggy.mjs</code> để tự mắt thấy bốn sự cố thật: <code>APPEND</code> phình 1,99&times; bộ nhớ, mất trường <code>lastSeen</code> khi cập nhật JSON song song, <code>SETRANGE</code> đệm 5 MB byte 0 từ một tham số đầu vào, và độ trễ <code>PING</code> song song tăng hơn 10 lần khi đọc chuỗi 4 MB.</li>
  <li>Lưu khung khởi đầu <code>01-string-audit-fixed.mjs</code> và hoàn thành <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Ghi <code>"42"</code>, chuỗi 44 ký tự <code>'x'</code>, chuỗi 45 ký tự <code>'x'</code>, và <code>"short text"</code> rồi <code>APPEND "!"</code>; soi <code>OBJECT ENCODING</code> và <code>MEMORY USAGE</code> để kiểm chứng <code>int</code>, <code>embstr</code>, <code>raw</code> và quy tắc nâng cấp một chiều.</li>
      <li><code>TODO 2</code>: Thử <code>SET … EX 60 NX</code> (giành khoá), <code>SET … XX KEEPTTL GET</code> (hoán đổi nguyên tử giữ nguyên TTL), <code>MSETNX</code> (được-tất-hoặc-không-gì), và tuỳ chọn sai <code>IDLE 0</code> (&rarr; <code>ERR syntax error</code>).</li>
      <li><code>TODO 3</code>: Viết <code>safeSetRange(redis, key, offset, value)</code> từ chối to tiếng mọi vị trí ngoài <code>[0..4096]</code>.</li>
      <li><code>TODO 4</code>: Viết <code>compactAppendedString(redis, key)</code> đọc lại chuỗi và ghi đè bằng <code>SET key val KEEPTTL</code> (Redis &ge; 6.0 — không cần đọc <code>PTTL</code> hay làm lệch TTL) để thu hồi phần cấp phát dư của SDS (<em>Simple Dynamic Strings</em> — cấu trúc chuỗi động của Redis). <em>Lưu ý an toàn:</em> <code>GET</code> + <code>SET … KEEPTTL</code> vẫn là hai lệnh tách rời nên chỉ nén khi không còn writer nào đang gọi <code>APPEND</code>; nếu vẫn có luồng ghi đồng thời, hãy bọc trong <code>WATCH</code>/<code>MULTI</code> hoặc script Lua (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>).</li>
      <li><code>TODO 5</code>: Cập nhật song song <code>lastSeen</code> và <code>projector</code> bằng <code>HSET</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Chương 5</a>) và thay blob 4 MB bằng URL trỏ tới Cloudflare R2.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã tái hiện sự cố: 01-string-audit-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: APPEND SDS over-allocation ===');
    const chunk100 = '0123456789'.repeat(10);
    for (let i = 0; i &lt; 165; i++) {
      await redis.append('labflow:buf:sensor', chunk100);
    }
    const bufLen = await redis.strlen('labflow:buf:sensor');
    const bufMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    const bufEnc = await redis.call('OBJECT', 'ENCODING', 'labflow:buf:sensor');
    console.log(&#96;STRLEN=&#36;{bufLen} MEMORY_USAGE=&#36;{bufMem} ENCODING=&#36;{bufEnc} ratio=&#36;{(bufMem / bufLen).toFixed(2)}x&#96;);

    console.log('&#92;n=== Bug 2: JSON string read-modify-write lost update ===');
    await redis.set('labflow:room:A101:json', JSON.stringify({ room: 'A101', seats: 40, lastSeen: 0, projector: 'off' }));
    const [raw1, raw2] = await Promise.all([
      redis.get('labflow:room:A101:json'),
      redis.get('labflow:room:A101:json'),
    ]);
    const doc1 = JSON.parse(raw1);
    doc1.lastSeen = 1796540000;
    const doc2 = JSON.parse(raw2);
    doc2.projector = 'on';
    await Promise.all([
      redis.set('labflow:room:A101:json', JSON.stringify(doc1)),
      redis.set('labflow:room:A101:json', JSON.stringify(doc2)),
    ]);
    console.log('Final JSON (lastSeen update was silently lost!):', await redis.get('labflow:room:A101:json'));

    console.log('&#92;n=== Bug 3: Unbounded SETRANGE offset from user input ===');
    const attackerOffset = 5_000_000;
    const newLen = await redis.setrange('labflow:rec:unsafe', attackerOffset, 'x');
    const recMem = await redis.call('MEMORY', 'USAGE', 'labflow:rec:unsafe');
    console.log(&#96;SETRANGE offset=&#36;{attackerOffset} -&gt; STRLEN=&#36;{newLen} MEMORY_USAGE=&#36;{recMem} bytes&#96;);

    console.log('&#92;n=== Bug 4: 4 MB blob in Redis stalls concurrent PINGs ===');
    const blob4MB = 'A'.repeat(4 * 1024 * 1024);
    await redis.set('labflow:floorplan:4mb', blob4MB);
    console.log('Blob STRLEN:', await redis.strlen('labflow:floorplan:4mb'));

    const idlePings = [];
    for (let i = 0; i &lt; 40; i++) {
      const t0 = performance.now();
      await probe.ping();
      idlePings.push(performance.now() - t0);
    }

    let probing = true;
    const busyPings = [];
    const probeLoop = (async () =&gt; {
      while (probing) {
        const t0 = performance.now();
        await probe.ping();
        busyPings.push(performance.now() - t0);
      }
    })();

    for (let i = 0; i &lt; 120; i++) {
      await redis.get('labflow:floorplan:4mb');
    }
    probing = false;
    await probeLoop;

    const avg = (arr) =&gt; (arr.reduce((a, b) =&gt; a + b, 0) / arr.length).toFixed(2);
    const max = (arr) =&gt; Math.max(...arr).toFixed(2);
    console.log(&#96;Idle PING  (&#36;{idlePings.length} samples): avg=&#36;{avg(idlePings)}ms max=&#36;{max(idlePings)}ms&#96;);
    console.log(&#96;Under 4MB GET load (&#36;{busyPings.length} samples): avg=&#36;{avg(busyPings)}ms max=&#36;{max(busyPings)}ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output sự cố đo thật</strong> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — số byte và mili giây trên máy bạn sẽ khác):</p>
<div class="out">=== Bug 1: APPEND SDS over-allocation ===
STRLEN=16500 MEMORY_USAGE=32816 ENCODING=raw ratio=1.99x

=== Bug 2: JSON string read-modify-write lost update ===
Final JSON (lastSeen update was silently lost!): {"room":"A101","seats":40,"lastSeen":0,"projector":"on"}

=== Bug 3: Unbounded SETRANGE offset from user input ===
SETRANGE offset=5000000 -&gt; STRLEN=5000001 MEMORY_USAGE=5013552 bytes

=== Bug 4: 4 MB blob in Redis stalls concurrent PINGs ===
Blob STRLEN: 4194304
Idle PING  (40 samples): avg=0.06ms max=0.16ms
Under 4MB GET load (158 samples): avg=1.66ms max=3.66ms</div>

<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 01-string-audit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_SETRANGE_OFFSET = 4096;

export async function safeSetRange(redis, key, offset, value) {
  <span class="tok-comment">// TODO 3: từ chối nếu offset âm, không phải số nguyên, hoặc &gt; MAX_SETRANGE_OFFSET trước khi gọi SETRANGE</span>
  throw new Error('TODO 3: implement safeSetRange');
}

export async function compactAppendedString(redis, key) {
  <span class="tok-comment">// TODO 4: đọc chuỗi hiện tại và ghi lại bằng SET key val KEEPTTL (Redis &gt;= 6.0)</span>
  <span class="tok-comment">// để thu hồi phần cấp phát dư của SDS mà không cần đọc PTTL hay làm lệch TTL.</span>
  <span class="tok-comment">// Cảnh báo: GET + SET ... KEEPTTL là hai lệnh không nguyên tử — chỉ nén khi không còn writer đang APPEND,</span>
  <span class="tok-comment">// hoặc bọc trong WATCH/MULTI hay script Lua (Chương 7) để tránh ghi đè mất dữ liệu vừa APPEND.</span>
  throw new Error('TODO 4: implement compactAppendedString');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Three encodings &amp; 44-byte boundary ===');
    <span class="tok-comment">// TODO 1: SET enc:int = "42", enc:emb44 = 44 ký tự 'x', enc:raw45 = 45 ký tự 'x',</span>
    <span class="tok-comment">// enc:promo = "short text" rồi APPEND "!". Soi OBJECT ENCODING và MEMORY USAGE của từng khoá.</span>
    throw new Error('TODO 1: inspect int, embstr (44B), raw (45B), and one-way APPEND promotion');

    console.log('&#92;n=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===');
    <span class="tok-comment">// TODO 2: SET lock:room:A101 tok-1 EX 60 NX, lần NX thứ hai -&gt; null, XX KEEPTTL GET -&gt; "tok-1",</span>
    <span class="tok-comment">// MSETNX khi k1 đã tồn tại -&gt; 0, và tuỳ chọn lạ IDLE 0 -&gt; ERR syntax error</span>

    console.log('&#92;n=== Part C: GETRANGE / clamped SETRANGE ===');
    <span class="tok-comment">// Chuỗi nguồn: SET log:2026-12-06 'GET /home 200 GET /api 401 POST /login 200'</span>
    <span class="tok-comment">// 1) In GETRANGE 0 12 ("GET /home 200") và GETRANGE -9 -1 ("login 200")</span>
    <span class="tok-comment">// 2) Gọi safeSetRange(redis, 'log:2026-12-06', 10, '404') rồi in GETRANGE 0 20 ("GET /home 404 GET /ap")</span>
    <span class="tok-comment">// 3) Gọi safeSetRange(redis, 'rec:padded', 10, 'hello') rồi in STRLEN (15: 10 byte 0 đệm + 5)</span>
    <span class="tok-comment">// 4) Gọi safeSetRange(redis, 'rec:padded', 5_000_000, 'x') trong try/catch (phải ném RangeError)</span>

    console.log('&#92;n=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===');
    <span class="tok-comment">// Dựng chuỗi 16.500 byte bằng 165 lệnh APPEND (100 byte/lần), nén lại và in MEMORY USAGE trước/sau</span>

    console.log('&#92;n=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===');
    <span class="tok-comment">// TODO 5: cập nhật đồng thời bằng HSET trên labflow:room:A101:hash + cache URL R2 59 byte thay cho blob 4 MB</span>
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi sau khi sửa</strong> (đo trên máy soạn macOS arm64, Redis 8.2.2 — số byte và mili giây sẽ khác trên máy bạn):</p>
<div class="out">=== Part A: Three encodings &amp; 44-byte boundary ===
enc:int    STRLEN=2   ENCODING=int     MEMORY_USAGE=32
enc:emb44  STRLEN=44  ENCODING=embstr  MEMORY_USAGE=80
enc:raw45  STRLEN=45  ENCODING=raw     MEMORY_USAGE=96
enc:promo  STRLEN=11  ENCODING=raw     MEMORY_USAGE=64
One-way promotion on 11-byte string: embstr -&gt; raw

=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===
NX acquire #1=OK, #2=null
XX KEEPTTL GET oldValue=tok-1, newValue=tok-2, ttl=60s
MSETNX when k1 exists -&gt; 0, k2=null
Unknown option rejected loudly: ERR syntax error

=== Part C: GETRANGE / clamped SETRANGE ===
GETRANGE 0 12: GET /home 200
GETRANGE -9 -1: login 200
After safeSetRange(10, "404"): GET /home 404 GET /ap
Zero-padded STRLEN: 15
Blocked giant offset: SETRANGE offset 5000000 out of allowed bounds [0..4096]

=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===
STRLEN=16500 MEMORY_USAGE before=32816 -&gt; after=20528 (saved 12288 bytes)

=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===
Concurrent HSET result (both fields preserved): {"room":"A101","seats":"40","lastSeen":"1796540000","projector":"on"}
URL string STRLEN=59 (122 PING samples): avg=0.06ms max=0.15ms</div>
<p><strong>Đạt khi:</strong> <code>enc:int</code> là <code>int</code>, <code>enc:emb44</code> là <code>embstr</code>, <code>enc:raw45</code> là <code>raw</code>, và <code>enc:promo</code> nâng <code>embstr -&gt; raw</code>; <code>NX</code> lần 2 trả <code>null</code> còn <code>XX KEEPTTL GET</code> trả <code>tok-1</code> với <code>ttl &gt; 0</code>; <code>safeSetRange</code> chặn vị trí <code>5000000</code>; <code>compactAppendedString</code> dùng <code>SET … KEEPTTL</code> và giảm <code>MEMORY USAGE</code> (<code>saved &gt; 0</code>); <code>HSET</code> song song giữ đủ cả <code>lastSeen</code> lẫn <code>projector</code>; và đọc URL 59 byte giúp độ trễ PING trung bình thấp hơn rõ rệt so với bản blob 4 MB (ví dụ &le; 1/5).</p>

<h4>Nhiệm vụ 2 — Chữa bộ đếm của LabFlow: diệt cuộc đua đọc-sửa-ghi, bỏ số thực cho tiền cọc &amp; vá rò TTL ô thời gian</h4>
<p><strong>Vì sao làm bước này:</strong> Đếm trong hệ thống có nhiều yêu cầu cùng lúc là chỗ dễ sai âm thầm nhất nếu ứng dụng tự chạy <code>GET</code> rồi <code>SET</code> (<a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Bài 3.2</a>). Trong khi đó, <code>INCRBYFLOAT</code> dùng số thực nhị phân <code>long double</code> (trên Linux x86_64 Docker nó che sai số bằng định dạng 17 chữ số, còn trên macOS/ARM64 nó phơi thẳng <code>0.30000000000000004</code>!), và đặt <code>EXPIRE</code> bên trong nhánh <code>if (count === 1)</code> sẽ để lại khoá bất tử mỗi khi tiến trình chết giữa chừng (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>02-counters-buggy.mjs</code> để tận mắt thấy 50 worker &times; 40 lượt tăng làm mất gần 1.960/2.000 lượt, thấy sai số của <code>INCRBYFLOAT</code> với <code>0.1 + 0.2</code> và <code>10 &times; 0.1</code>, và thấy <code>INFO keyspace</code> báo <code>keys &gt; expires</code> với các ô bị rò có <code>TTL = -1</code>.</li>
  <li>Lưu khung khởi đầu <code>02-counters-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code>: Đổi <code>GET</code>+<code>SET</code> sang <code>INCR</code> nguyên tử cho 50 worker &times; 40 lượt tăng, xác nhận ra đúng <code>2000</code> với mã hoá <code>int</code>.</li>
      <li><code>TODO 2</code>: Thực hành cả họ <code>INCR</code>: <code>INCR</code> trên khoá chưa tồn tại, <code>INCRBY</code>, <code>DECRBY</code>, <code>DECR</code>, <code>INCRBYFLOAT</code>, <code>HINCRBY</code>, <code>ZINCRBY</code>, lỗi không phải số trên <code>"abc"</code>, và lỗi tràn số nguyên 64 bit có dấu trên <code>9223372036854775807</code>.</li>
      <li><code>TODO 3</code>: Lưu tiền cọc thiết bị theo đơn vị nhỏ nhất dạng số nguyên (<code>INCRBY</code> +10, +20, <code>DECRBY</code> 30 &rarr; đúng <code>0</code> cent), chỉ chia 100 lúc hiển thị.</li>
      <li><code>TODO 4</code>: Viết <code>bumpWindowCounter(redis, metric, bucket, ttlSeconds)</code> chạy <code>INCR</code> + <code>EXPIRE key ttlSeconds NX</code> trong một <code>multi()</code> ở MỌI lượt tăng — tự vá cả khoá cũ từng bị mất TTL — rồi đọc liền 4 ô phút bằng một lệnh <code>MGET</code> (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Bài 1.4</a>).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã tái hiện sự cố: 02-counters-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Read-modify-write lost updates (50 workers x 40 bumps = 2000 expected) ===');
    await redis.set('views:room:A101', '0');
    await Promise.all(
      Array.from({ length: 50 }, async () =&gt; {
        for (let i = 0; i &lt; 40; i++) {
          const cur = Number(await redis.get('views:room:A101')) || 0;
          await redis.set('views:room:A101', String(cur + 1));
        }
      })
    );
    const actual = Number(await redis.get('views:room:A101'));
    console.log(&#96;Expected=2000 Actual=&#36;{actual} Lost=&#36;{2000 - actual}&#96;);

    console.log('&#92;n=== Bug 2: INCRBYFLOAT hides floating-point representation error ===');
    await redis.set('deposit:float:SE18042', '0');
    console.log('After +0.1:', await redis.incrbyfloat('deposit:float:SE18042', 0.1));
    console.log('After +0.2:', await redis.incrbyfloat('deposit:float:SE18042', 0.2));
    console.log('After -0.30000000000000004:', await redis.incrbyfloat('deposit:float:SE18042', -0.30000000000000004));
    await redis.set('deposit:float:loop', '0');
    for (let i = 0; i &lt; 10; i++) await redis.incrbyfloat('deposit:float:loop', 0.1);
    console.log('10 x 0.1 formatted by Redis:', await redis.get('deposit:float:loop'), '| JS 0.1+0.2 =', 0.1 + 0.2);

    console.log('&#92;n=== Bug 3: EXPIRE-only-on-1 leaks immortal time-window keys ===');
    for (let b = 1; b &lt;= 100; b++) {
      const key = &#96;views:room:A101:m:&#36;{b}&#96;;
      const c = await redis.incr(key);
      const crashedBeforeExpire = b % 5 === 0;
      if (c === 1 &amp;&amp; !crashedBeforeExpire) {
        await redis.expire(key, 3600);
      }
      await redis.incr(key);
    }
    const ks = await redis.info('keyspace');
    const db0Line = ks.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? 'db0:empty';
    console.log('INFO keyspace (notice keys &gt; expires):', db0Line);
    console.log('Sample leaked key TTL (views:room:A101:m:5):', await redis.ttl('views:room:A101:m:5'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output sự cố đo thật</strong> (lưu ý: trên Docker Linux x86_64, <code>long double</code> 80 bit giấu sai số thành <code>"0.3"</code> nhưng trừ <code>0.30000000000000004</code> vẫn về <code>0</code>; trên macOS arm64 <code>long double</code> chỉ 64 bit nên in thẳng phần lẻ sai số; Redis 8.x có thêm trường <code>,subexpiry=0</code> ở <code>INFO keyspace</code>):</p>
<div class="out">=== Bug 1: Read-modify-write lost updates (50 workers x 40 bumps = 2000 expected) ===
Expected=2000 Actual=40 Lost=1960

=== Bug 2: INCRBYFLOAT hides floating-point representation error ===
After +0.1: 0.10000000000000001
After +0.2: 0.30000000000000004
After -0.30000000000000004: 0
10 x 0.1 formatted by Redis: 0.99999999999999989 | JS 0.1+0.2 = 0.30000000000000004

=== Bug 3: EXPIRE-only-on-1 leaks immortal time-window keys ===
INFO keyspace (notice keys &gt; expires): db0:keys=103,expires=80,avg_ttl=0,subexpiry=0
Sample leaked key TTL (views:room:A101:m:5): -1</div>

<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 02-counters-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function bumpWindowCounter(redis, metric, bucket, ttlSeconds = 3600) {
  <span class="tok-comment">// TODO 4: dùng multi() chạy INCR + EXPIRE key ttlSeconds 'NX' ở MỌI lượt tăng (bất biến, tự vá TTL bị thiếu)</span>
  throw new Error('TODO 4: implement bumpWindowCounter');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===');
    <span class="tok-comment">// TODO 1: chạy 50 worker song song x 40 lệnh INCR trên views:room:A101, kiểm tra đúng 2000 và mã hoá int</span>
    throw new Error('TODO 1: implement concurrent atomic INCR proof');

    console.log('&#92;n=== Part B: Full INCR family + loud type &amp; overflow errors ===');
    <span class="tok-comment">// TODO 2: INCR khoá mới, INCRBY 25, DECRBY 10, DECR, INCRBYFLOAT 0.5, HINCRBY, ZINCRBY,</span>
    <span class="tok-comment">// lỗi không phải số trên "abc", và lỗi tràn 64 bit trên 9223372036854775807</span>

    console.log('&#92;n=== Part C: Exact integer minor-unit deposits (no float drift) ===');
    <span class="tok-comment">// TODO 3: INCRBY deposit:cents:SE18042 +10, +20, rồi DECRBY 30 -&gt; đúng 0 cents</span>

    console.log('&#92;n=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===');
    <span class="tok-comment">// TODO 4 (Phần D): flushdb(), tạo sẵn khoá rò views:room:A101:m:1002 bằng 1 lệnh INCR (không TTL -&gt; TTL = -1),</span>
    <span class="tok-comment">// rồi gọi bumpWindowCounter cho 'room:A101' (ttlSeconds = 3600):</span>
    <span class="tok-comment">//   1001 gọi 5 lần; 1002 đã INCR sẵn 1 lần rồi gọi thêm 3 lần (tổng 4, tự vá TTL); bỏ qua 1003; 1004 gọi 1 lần.</span>
    <span class="tok-comment">// Đọc MGET [1001..1004] (ra ["5","4",null,"1"] -&gt; [5,4,0,1]) và kiểm tra INFO keyspace có keys === expires.</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi sau khi sửa:</strong></p>
<div class="out">=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===
Expected=2000 Actual=2000 ENCODING=int

=== Part B: Full INCR family + loud type &amp; overflow errors ===
INCR missing key: 1
INCRBY 25: 26
DECRBY 10: 16
DECR: 15
INCRBYFLOAT 0.5: 15.5
HINCRBY stats:room:A101 bookings 3: 3
ZINCRBY board:rooms 10 A101: 10
Non-integer error: ERR value is not an integer or out of range
64-bit overflow error: ERR increment or decrement would overflow

=== Part C: Exact integer minor-unit deposits (no float drift) ===
Deposit cents=30 (display $0.30) -&gt; after refund=0 cents

=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===
Before repair TTL of m:1002: -1
MGET [1001..1004]: ["5","4",null,"1"] -&gt; normalized: [5,4,0,1]
After repair TTL of m:1002 (&gt;0): true
INFO keyspace (keys === expires): db0:keys=3,expires=3,avg_ttl=0,subexpiry=0</div>
<p><strong>Đạt khi:</strong> Phần A in đúng <code>Actual=2000</code> và <code>ENCODING=int</code>; Phần B làm Redis báo to tiếng cả hai lỗi kiểu và tràn 64 bit; Phần C hoàn cọc về đúng <code>0 cents</code>; Phần D tự vá <code>m:1002</code> từ <code>-1</code> lên <code>&gt; 0</code>, chuyển <code>null</code> của <code>m:1003</code> thành <code>0</code> qua một lệnh <code>MGET</code>, và in <code>keys=3,expires=3</code>.</p>

<h4>Nhiệm vụ 3 — Gỡ quả bom bitmap 10 MB &amp; dựng bảng điểm danh dày đặc, cấp tủ đồ và hạn mức in cho LabFlow</h4>
<p><strong>Vì sao làm bước này:</strong> Bitmap thực chất là một chuỗi thường được đánh địa chỉ theo từng bit — nên bộ nhớ của nó phụ thuộc vào <strong>vị trí bit lớn nhất từng chạm vào</strong>, không phụ thuộc số bit bật 1 (<a href="/courses/redis/learn?lessonSlug=rd-3-3-bitmap">Bài 3.3</a>). Chỉ một mã sinh viên thưa thớt cũng biến cấu trúc 125 KB thành cú cấp phát chặn nửa gigabyte. Ngược lại, với ID nguyên dày đặc từ 0, bitmap tiết kiệm hơn Set trên 300 lần RAM và mở khoá hàng loạt phép toán siêu nhanh như <code>BITCOUNT</code>, <code>BITPOS</code>, <code>BITFIELD</code> và <code>BITOP</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>03-bitmap-buggy.mjs</code> để thấy 1 sinh viên mang ID <code>80.000.000</code> ngốn ~10 MB (<code>STRLEN=10000001</code>) và thấy <code>BITCOUNT 0 150</code> trả về <code>2</code> thay vì <code>1</code> vì mặc định đếm theo byte.</li>
  <li>Lưu khung khởi đầu <code>03-bitmap-fixed.mjs</code> và hoàn thành <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Viết <code>markActiveSafe(redis, key, offset)</code> chặn mọi vị trí không phải số nguyên hoặc nằm ngoài <code>[0..1_000_000]</code>.</li>
      <li><code>TODO 2</code>: Viết <code>getOrAssignDenseId(redis, externalId)</code> ánh xạ ID ngoài (<code>SNOWFLAKE_80000000</code>, <code>SE180042</code>) sang chỉ số dày đặc từ 0 trong một hash kết hợp <code>INCR</code> + <code>HSETNX</code> (lưu ý: nếu hai worker đua nhau trên cùng một ID ngoài mới tinh, bên thua bỏ phí một số nguyên và tạo lỗ hổng 1 bit — chấp nhận được trong thực tế; nếu cần ID liền mạch tuyệt đối, gom <code>HGET</code> + <code>INCR</code> + <code>HSET</code> vào một script Lua ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>).</li>
      <li><code>TODO 3</code>: Nạp 200.000 ID dày đặc vào <code>bench:bitmap</code> và <code>bench:set</code> theo mẻ pipeline rồi in <code>MEMORY USAGE</code> và tỷ lệ tiết kiệm RAM thật.</li>
      <li><code>TODO 4</code>: Đặt bit <code>7, 1042, 2091</code> của <code>active:range</code> rồi so sánh <code>BITCOUNT 0 150</code> (byte) với <code>BITCOUNT 0 150 BIT</code> (Redis 7.0+); đặt bit <code>0, 1, 2, 4</code> của <code>lockers:alpha</code> rồi dùng <code>BITPOS lockers:alpha 0</code> cấp tủ đồ trống thấp nhất (<code>#3</code>, bật bit <code>#3</code> rồi gọi lại ra <code>#5</code>); trên <code>quota:print:2026-12-06</code>, chạy <code>BITFIELD … OVERFLOW SAT INCRBY u8 #0 200</code> rồi cộng <code>+100</code> để bão hoà tại <code>255</code> không quay vòng về 0.</li>
      <li><code>TODO 5</code>: Tính giữ chân 3 ngày (<code>BITOP AND</code>), độ phủ 3 ngày (<code>BITOP OR</code> kèm <code>EXPIRE 3600</code>), và biến động ngày 2–3 (<code>BITOP XOR</code>).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã tái hiện sự cố: 03-bitmap-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Sparse ID memory bomb (1 student = ~10 MB!) ===');
    const sparseStudentId = 80_000_000;
    await redis.setbit('active:2026-12-06:sparse', sparseStudentId, 1);
    const bitCount = await redis.bitcount('active:2026-12-06:sparse');
    const strLen = await redis.strlen('active:2026-12-06:sparse');
    const memBytes = await redis.call('MEMORY', 'USAGE', 'active:2026-12-06:sparse');
    console.log(&#96;BITCOUNT=&#36;{bitCount} (only 1 user!) STRLEN=&#36;{strLen} bytes MEMORY_USAGE=&#36;{memBytes} bytes&#96;);

    console.log('&#92;n=== Bug 2: BITCOUNT off-by-8 trap (default unit is BYTE, not BIT) ===');
    await redis.setbit('active:2026-12-06:range', 7, 1);
    await redis.setbit('active:2026-12-06:range', 1042, 1);
    await redis.setbit('active:2026-12-06:range', 2091, 1);
    const wrongByteCount = await redis.call('BITCOUNT', 'active:2026-12-06:range', 0, 150);
    console.log(&#96;BITCOUNT 0 150 (interpreted as BYTES 0..150 = bits 0..1207): &#36;{wrongByteCount} (expected 1 for bits 0..150!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output sự cố đo thật:</strong></p>
<div class="out">=== Bug 1: Sparse ID memory bomb (1 student = ~10 MB!) ===
BITCOUNT=1 (only 1 user!) STRLEN=10000001 bytes MEMORY_USAGE=10010672 bytes

=== Bug 2: BITCOUNT off-by-8 trap (default unit is BYTE, not BIT) ===
BITCOUNT 0 150 (interpreted as BYTES 0..150 = bits 0..1207): 2 (expected 1 for bits 0..150!)</div>

<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 03-bitmap-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_BITMAP_OFFSET = 1_000_000;

export async function markActiveSafe(redis, key, offset) {
  <span class="tok-comment">// TODO 1: kiểm tra số nguyên 0 &lt;= offset &lt;= MAX_BITMAP_OFFSET trước khi gọi SETBIT</span>
  throw new Error('TODO 1: implement markActiveSafe');
}

export async function getOrAssignDenseId(redis, externalId) {
  <span class="tok-comment">// TODO 2: ánh xạ externalId bất kỳ sang số nguyên dày đặc 0, 1, 2...</span>
  <span class="tok-comment">// lưu trong hash 'labflow:student:dense_map' với bộ đếm nguyên tử 'labflow:student:next_id' + HSETNX.</span>
  <span class="tok-comment">// Lưu ý: cuộc đua hiếm trên cùng 1 externalId mới tạo lỗ hổng 1 bit (chấp nhận được; muốn liền mạch tuyệt đối thì gom HGET+INCR+HSET vào Lua ở Chương 7).</span>
  throw new Error('TODO 2: implement getOrAssignDenseId');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Offset guard &amp; dense ID mapping ===');
    try {
      await markActiveSafe(redis, 'active:2026-12-06', 80_000_000);
    } catch (err) {
      console.log('Blocked sparse offset:', err.message);
    }
    const denseIds = [];
    for (const ext of ['SNOWFLAKE_80000000', 'SE180042', 'SE180099', 'SNOWFLAKE_80000000']) {
      const id = await getOrAssignDenseId(redis, ext);
      denseIds.push(&#96;&#36;{ext}-&gt;&#36;{id}&#96;);
      await markActiveSafe(redis, 'active:2026-12-06', id);
    }
    console.log('Dense mappings:', denseIds.join(', '));
    console.log('Safe bitmap STRLEN:', await redis.strlen('active:2026-12-06'), 'BITCOUNT:', await redis.bitcount('active:2026-12-06'));

    console.log('&#92;n=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===');
    <span class="tok-comment">// TODO 3: nạp 200.000 ID dày đặc (0..199999) vào 'bench:bitmap' và 'bench:set' bằng pipeline theo mẻ,</span>
    <span class="tok-comment">// in STRLEN, BITCOUNT/SCARD, MEMORY USAGE của cả hai và tỷ lệ chênh lệch RAM.</span>
    throw new Error('TODO 3: implement 200k Bitmap vs Set benchmark');

    console.log('&#92;n=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===');
    <span class="tok-comment">// TODO 4:</span>
    <span class="tok-comment">// 1) Đặt bit 7, 1042, 2091 của 'active:range'; so sánh BITCOUNT 0 150 (BYTE) với BITCOUNT 0 150 BIT</span>
    <span class="tok-comment">// 2) Đặt bit 0, 1, 2, 4 của 'lockers:alpha'; gọi BITPOS lockers:alpha 0 (#3), SETBIT #3 = 1, gọi BITPOS lại (#5)</span>
    <span class="tok-comment">// 3) Trên 'quota:print:2026-12-06', chạy BITFIELD ... OVERFLOW SAT INCRBY u8 #0 200, rồi cộng +100 -&gt; bão hoà tại 255</span>

    console.log('&#92;n=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===');
    <span class="tok-comment">// TODO 5: day1 [7,1042], day2 [1042,2091], day3 [7,1042,2091] -&gt; BITOP AND, OR (+EXPIRE 3600), XOR</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi sau khi sửa</strong> (đo trên máy soạn macOS arm64, Redis 8.2.2 — số byte <code>MEMORY USAGE</code> lệch nhẹ giữa 7.4 và 8.x nhưng <code>STRLEN=25000</code> và tỷ lệ tiết kiệm &gt;100 lần luôn giữ nguyên):</p>
<div class="out">=== Part A: Offset guard &amp; dense ID mapping ===
Blocked sparse offset: Bitmap offset 80000000 out of allowed bounds [0..1000000]
Dense mappings: SNOWFLAKE_80000000-&gt;0, SE180042-&gt;1, SE180099-&gt;2, SNOWFLAKE_80000000-&gt;0
Safe bitmap STRLEN: 1 BITCOUNT: 3

=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===
Bitmap: STRLEN=25000 BITCOUNT=200000 MEMORY_USAGE=32800 bytes
Set:    SCARD=200000 MEMORY_USAGE=11145816 bytes
Ratio:  Set uses 339.8x more RAM than Bitmap

=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===
BITCOUNT 0 150 (BYTE)=2 | BITCOUNT 0 150 BIT=1
BITPOS allocated locker #3 -&gt; next free locker #5
BITFIELD u8 SAT quota: +200 -&gt; 200, +100 -&gt; 255 (saturated at 255, no wrap)

=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===
BITOP AND (all 3 days retained): 1
BITOP OR  (any of 3 days reach): 3 (ttl=3600s)
BITOP XOR (changed day2 vs day3): 1</div>
<p><strong>Đạt khi:</strong> Vị trí thưa <code>80000000</code> bị chặn to tiếng; <code>SNOWFLAKE_80000000</code> luôn ánh xạ về <code>0</code> với <code>STRLEN=1</code>; 200k Bitmap có <code>STRLEN=25000</code> và Set tốn &gt;100 lần RAM; <code>BITCOUNT … BIT</code> trả <code>1</code> còn chế độ byte trả <code>2</code>; <code>BITPOS</code> cấp tủ <code>#3</code> rồi <code>#5</code>; <code>BITFIELD</code> dừng tại <code>255</code>; và <code>BITOP</code> in <code>AND=1</code>, <code>OR=3</code> kèm TTL, <code>XOR=1</code>.</p>

<h4>Nhiệm vụ 4 — Dựng thống kê khách truy cập duy nhất toàn trường bằng HyperLogLog (100k UUID trong 12 KB)</h4>
<p><strong>Vì sao làm bước này:</strong> Các trang công khai của LabFlow nhận khách vãng lai định danh bằng cookie UUID — không phải số nguyên dày đặc nên không dùng bitmap được. HyperLogLog băm mọi chuỗi vào 16.384 ô nhớ (~12 KB tối đa) với sai số chuẩn ~0,81%, cho phép hợp nhiều khoá miễn phí qua <code>PFCOUNT</code>, và khởi đầu bằng mã hoá thưa (<em>sparse encoding</em>) siêu nhỏ nên hàng nghìn trang ít khách không tốn mỗi trang 12 KB (<a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Bài 3.4</a>). Quan trọng ngang nhau: biết khi nào <em>cấm</em> dùng số ước lượng.</p>
<p><strong>Việc phải làm:</strong> Lưu <code>04-hyperloglog-analytics.mjs</code> và hoàn thành <code>TODO 1–5</code>:</p>
<ol>
  <li><code>TODO 1</code>: Dùng <code>PFADD</code>, <code>PFCOUNT</code> một khoá, <code>PFCOUNT</code> nhiều khoá (hợp ngay tại chỗ không lưu), và <code>PFMERGE</code> cho hai ngày truy cập trang phòng lab.</li>
  <li><code>TODO 2</code>: Nạp 100.000 chuỗi UUID duy nhất vào cả <code>uv:bench:hll</code> và <code>uv:bench:set</code> qua pipeline; in <code>PFCOUNT</code>, <code>SCARD</code>, sai số tương đối %, <code>STRLEN</code> (<code>12304</code>), <code>MEMORY USAGE</code> và tỷ lệ tiết kiệm RAM.</li>
  <li><code>TODO 3</code>: Đọc <code>CONFIG GET hll-sparse-max-bytes</code> và đo <code>STRLEN</code> cùng <code>MEMORY USAGE</code> ở mốc 3 mục, 203 mục và 5.203 mục để thấy rõ cú chuyển thưa &rarr; dày.</li>
  <li><code>TODO 4</code>: Chứng minh tính tất định (<em>determinism</em> — thêm theo chiều ngược vẫn cho cùng một <code>PFCOUNT</code>) và dựng khoá theo ngày-trang (<code>uv:&lt;page&gt;:&lt;date&gt;</code> kèm <code>EXPIRE 86400</code>) để hỏi lượt khách duy nhất 3 ngày và toàn trang chỉ trong một lệnh <code>PFCOUNT</code>.</li>
  <li><code>TODO 5</code>: Viết hàm <code>chooseCardinalityStructure(...)</code> để hoá đơn tính tiền, con số đứng cạnh danh sách tên, hoặc yêu cầu kiểm thành viên/xoá bớt không bao giờ chọn nhầm HLL.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 04-hyperloglog-analytics.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function chooseCardinalityStructure({ needsExact, needsMembership, needsMemberList, needsDelete, denseIntIds }) {
  <span class="tok-comment">// TODO 5: trả về 'hll', 'bitmap', hoặc 'set':</span>
  <span class="tok-comment">// - Nếu cần lấy danh sách thành viên (needsMemberList) -&gt; 'set'</span>
  <span class="tok-comment">// - Nếu cần chính xác tuyệt đối, kiểm thành viên, hoặc xoá bớt -&gt; denseIntIds ? 'bitmap' : 'set'</span>
  <span class="tok-comment">// - Còn lại (đếm ước lượng quy mô lớn) -&gt; 'hll'</span>
  throw new Error('TODO 5: implement chooseCardinalityStructure');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===');
    <span class="tok-comment">// TODO 1:</span>
    <span class="tok-comment">// - PFADD 'uv:/rooms/A101:2026-12-05' các phần tử 'uuid-1042', 'uuid-2091', 'uuid-1042' (PFCOUNT = 2)</span>
    <span class="tok-comment">// - PFADD 'uv:/rooms/A101:2026-12-06' các phần tử 'uuid-1042', 'uuid-7788' (PFCOUNT = 2)</span>
    <span class="tok-comment">// - Tính hợp 2 ngày tại chỗ bằng PFCOUNT hai khoá (3) và lưu bằng PFMERGE vào 'uv:/rooms/A101:2days' (3).</span>
    throw new Error('TODO 1: implement basic PFADD / PFCOUNT / PFMERGE');

    console.log('&#92;n=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===');
    <span class="tok-comment">// TODO 2: nạp 100.000 chuỗi &#96;vis:550e8400-e29b-41d4-a716-&#36;{String(i).padStart(12, '0')}&#96; (i = 0..99999)</span>
    <span class="tok-comment">// vào 'uv:bench:hll' và 'uv:bench:set' qua pipeline theo mẻ 2.000;</span>
    <span class="tok-comment">// in PFCOUNT, SCARD, sai số tương đối %, STRLEN, MEMORY USAGE và tỷ lệ RAM.</span>

    console.log('&#92;n=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===');
    <span class="tok-comment">// TODO 3: đọc CONFIG GET hll-sparse-max-bytes, rồi trên khoá 'uv:grow':</span>
    <span class="tok-comment">// 1) PFADD 'a', 'b', 'c' (3 mục) -&gt; đo STRLEN &amp; MEMORY USAGE</span>
    <span class="tok-comment">// 2) PFADD item:1 .. item:200 (tổng 203 mục) -&gt; đo STRLEN &amp; MEMORY USAGE</span>
    <span class="tok-comment">// 3) PFADD item:201 .. item:5200 (tổng 5.203 mục) -&gt; đo STRLEN, MEMORY USAGE và PFCOUNT (ra 5270 với đúng bộ chuỗi này)</span>

    console.log('&#92;n=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===');
    <span class="tok-comment">// TODO 4:</span>
    <span class="tok-comment">// 1) Tất định: tạo 2.000 chuỗi &#96;stu:SE&#36;{180000 + i}&#96; (i = 0..1999); PFADD xuôi vào 'hll:det:fwd' và ngược vào 'hll:det:rev'</span>
    <span class="tok-comment">// 2) Gộp đa chiều: pages = ['/rooms/A101', '/rooms/B202', '/guides/oscilloscope'], days = ['2026-12-04', '2026-12-05', '2026-12-06'].</span>
    <span class="tok-comment">//    Với mỗi d (0..2) và p (0..2), PFADD 40 khách &#96;u:&#36;{(i + d * 15 + p * 10) % 90}&#96; (i = 0..39) vào &#96;uv:&#36;{pages[p]}:&#36;{days[d]}&#96; + EXPIRE 86400.</span>
    <span class="tok-comment">//    Hỏi hợp 3 ngày cho '/rooms/A101' (ra 72) và hợp toàn trang ngày '2026-12-06' (ra 61), mỗi phép 1 lệnh PFCOUNT.</span>

    console.log('&#92;n=== Part E: Exact vs approximate decision guard ===');
    <span class="tok-comment">// Gọi chooseCardinalityStructure() cho 4 bài toán của LabFlow</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi sau khi sửa</strong> (với đúng bộ chuỗi mẫu ghi trong comment TODO ở trên — nếu bạn tự đặt tên phần tử khác, các con số ước lượng HLL như <code>98731</code>, <code>5270</code>, <code>1980</code>, <code>72</code>, <code>61</code> sẽ khác đôi chút trong phạm vi ~2&sigma; của sai số chuẩn 0,81%, còn mọi tiêu chí bất biến trong "Đạt khi" luôn đúng):</p>
<div class="out">=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===
Day 1 PFCOUNT: 2
Day 2 PFCOUNT: 2
On-the-fly 2-day PFCOUNT union: 3
PFMERGE stored 2-day PFCOUNT: 3

=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===
HLL: PFCOUNT=98731 STRLEN=12304 MEMORY_USAGE=14368 bytes
Set: SCARD=100000 MEMORY_USAGE=8772952 bytes
Error=1.27% (std error ~0.81%) | Set uses 610.6x more RAM

=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===
CONFIG hll-sparse-max-bytes=3000
After 3 items:    STRLEN=27 MEMORY_USAGE=80
After 203 items:  STRLEN=511 MEMORY_USAGE=800
After 5203 items: STRLEN=12304 MEMORY_USAGE=14368 PFCOUNT=5270

=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===
Determinism check: forward=1980 reverse=1980 identical=true
3-day uniques for /rooms/A101: 72
Sitewide uniques on 2026-12-06 (3 pages union): 61

=== Part E: Exact vs approximate decision guard ===
Campus-wide unique visitor dashboard (UUIDs) -&gt; hll
Monthly API billing invoice (unique customer UUIDs) -&gt; set
Post reaction count shown right next to user list -&gt; set
Daily active students (dense 0..99999 IDs, membership) -&gt; bitmap</div>
<p><strong>Đạt khi:</strong> Phần A khử trùng đúng khách quay lại qua hai ngày (hợp = <code>3</code>); Phần B đạt <code>STRLEN=12304</code>, sai số <code>&lt; 2,5%</code> và Set tốn &gt;100 lần RAM; Phần C thể hiện dạng thưa <code>STRLEN &lt; 100</code> ở 3 mục lên dạng dày <code>12304</code> ở 5.203 mục; Phần D in <code>identical=true</code>; và Phần E trả về đúng thứ tự <code>hll</code>, <code>set</code>, <code>set</code>, <code>bitmap</code>.</p>

<h4>Nhiệm vụ 5 — Gia cố lá chắn giới hạn tần suất cho LabFlow: cài đủ 4 thuật toán, tách khoá &amp; header <code>RateLimit-*</code></h4>
<p><strong>Vì sao làm bước này:</strong> Giới hạn tần suất là bài toán Redis mẫu mực nhất — và cũng là chỗ dễ lọt lỗi đồng thời nhất (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Bài 3.5</a>). Chạy <code>GET</code> rồi mới <code>INCR</code> sụp ngay dưới tải bùng nổ; cửa sổ cố định để lọt gấp đôi ở ranh giới phút; hai thuật toán chính xác (nhật ký sorted set và gáo token) bắt buộc nằm trong script Lua nguyên tử (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>); còn chọn sai khoá thì khoá oan cả trường sau một địa chỉ IP NAT hoặc để kẻ tấn công giả mạo <code>X-Forwarded-For</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>05-ratelimit-buggy.mjs</code> để tái hiện đủ ba sự cố: cuộc đua kiểm-rồi-tăng để lọt 40/40 yêu cầu qua mức trần 20, cửa sổ cố định cho lọt 20/20 yêu cầu trong 200 ms qua ranh giới phút (trần 10/phút), và khoá IP toàn cục khiến Sinh viên B bị chặn gọi <code>/api/ai/ask</code> chỉ vì Sinh viên A thăm dò <code>/api/health</code>.</li>
  <li>Lưu khung khởi đầu <code>05-ratelimit-fixed.mjs</code> và hoàn thành <code>TODO 1–5</code>:
    <ul>
      <li><code>TODO 1</code>: Viết <code>fixedWindowAtomic</code> dùng <code>INCR</code>-trước + <code>EXPIRE … NX</code> trong một <code>multi()</code> để 40 yêu cầu đồng thời ra đúng <code>20 allowed / 20 rejected</code>.</li>
      <li><code>TODO 2</code>: Viết <code>slidingWindowApprox</code> đánh trọng số cửa sổ trước theo <code>1 - elapsed</code> (đặt TTL gấp đôi cửa sổ để ô trước còn sống) và chứng minh cú bùng nổ 200 ms bị chặn ngay (<code>weighted=10.98 &gt; 10</code>).</li>
      <li><code>TODO 3</code>: Viết <code>slidingWindowLogLua</code> bằng một script Lua nguyên tử (<code>ZREMRANGEBYSCORE</code> + <code>ZCARD</code> + <code>ZADD</code> có điều kiện + <code>PEXPIRE</code>; Sorted Set sẽ học kỹ ở <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Chương 4</a>) cho <code>/api/auth/login</code> (trần 5/60 giây, 30 yêu cầu song song &rarr; đúng <code>5 allowed / 25 rejected</code>).</li>
      <li><code>TODO 4</code>: Viết <code>tokenBucketLua</code> dùng Hash (<code>tokens</code>, <code>ts</code>) + nạp lười <code>math.min(cap, tokens + elapsed * rate / 1000)</code> trong một script Lua, trả đúng <code>retryAfterMs=500</code> khi cạn gáo và nạp lại sau +600 ms.</li>
      <li><code>TODO 5</code>: Viết <code>buildRateLimitKey</code> (tách theo người dùng + tuyến, chỉ rơi về IP khi chưa đăng nhập) và <code>formatRateLimitHeaders</code> (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, cộng <code>Retry-After</code> khi bị chặn 429).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã tái hiện sự cố: 05-ratelimit-buggy.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function checkThenIncrementBuggy(redis, key, limit) {
  const current = Number(await redis.get(key)) || 0;
  if (current &gt;= limit) return false;
  await redis.incr(key);
  await redis.expire(key, 60, 'NX');
  return true;
}

async function fixedWindowAt(redis, id, limit, windowMs, nowMs) {
  const bucket = Math.floor(nowMs / windowMs);
  const key = &#96;rl:fw:&#36;{id}:&#36;{bucket}&#96;;
  const res = await redis.multi().incr(key).call('EXPIRE', key, String(Math.ceil(windowMs / 1000)), 'NX').exec();
  const count = res[0][1];
  return count &lt;= limit;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Check-then-increment race (limit=20, 40 concurrent requests) ===');
    const results = await Promise.all(
      Array.from({ length: 40 }, () =&gt; checkThenIncrementBuggy(redis, 'rl:bug:login:SE18042', 20))
    );
    const allowed = results.filter(Boolean).length;
    console.log(&#96;Limit=20 | Allowed=&#36;{allowed} (leaked &#36;{Math.max(0, allowed - 20)} extra requests!)&#96;);

    console.log('&#92;n=== Bug 2: Fixed-window 2x boundary burst (limit=10 per 60s) ===');
    let burstAllowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 100 * 60_000 + 59_900)) burstAllowed++;
    }
    for (let i = 0; i &lt; 10; i++) {
      if (await fixedWindowAt(redis, 'bot-1', 10, 60_000, 101 * 60_000 + 100)) burstAllowed++;
    }
    console.log(&#96;Limit=10/min | Allowed in 200ms across boundary: &#36;{burstAllowed}/20 (2x spike!)&#96;);

    console.log('&#92;n=== Bug 3: Global IP-only key causes campus NAT starvation ===');
    const campusIp = '203.0.113.10';
    for (let i = 0; i &lt; 10; i++) {
      await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000);
    }
    const studentBAllowed = await fixedWindowAt(redis, &#96;ip:&#36;{campusIp}&#96;, 10, 60_000, 200 * 60_000 + 500);
    console.log(&#96;Student B /api/ai/ask allowed after Student A polled /api/health: &#36;{studentBAllowed}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output sự cố đo thật</strong> (số yêu cầu lọt ở Bug 1 có thể lệch nhẹ tuỳ lịch sự kiện Node trên máy bạn, nhưng luôn &gt; 20):</p>
<div class="out">=== Bug 1: Check-then-increment race (limit=20, 40 concurrent requests) ===
Limit=20 | Allowed=40 (leaked 20 extra requests!)

=== Bug 2: Fixed-window 2x boundary burst (limit=10 per 60s) ===
Limit=10/min | Allowed in 200ms across boundary: 20/20 (2x spike!)

=== Bug 3: Global IP-only key causes campus NAT starvation ===
Student B /api/ai/ask allowed after Student A polled /api/health: false</div>

<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 05-ratelimit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

<span class="tok-comment">// Hợp đồng trả về: string (vd 'rl:u:&lt;userId&gt;:&lt;route&gt;' hoặc 'rl:ip:&lt;ip&gt;:&lt;route&gt;')</span>
export function buildRateLimitKey({ userId, ip, route }) {
  <span class="tok-comment">// TODO 5a: tách khoá theo route VÀ userId (khi đã đăng nhập), chỉ rơi về IP khi chưa đăng nhập</span>
  throw new Error('TODO 5a: implement buildRateLimitKey');
}

<span class="tok-comment">// Hợp đồng trả về: { 'RateLimit-Limit': string, 'RateLimit-Remaining': string, 'RateLimit-Reset': string, 'Retry-After'?: string }</span>
export function formatRateLimitHeaders({ limit, remaining, resetSec, allowed, retryAfterSec }) {
  <span class="tok-comment">// TODO 5b: trả RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, cộng Retry-After khi !allowed</span>
  throw new Error('TODO 5b: implement formatRateLimitHeaders');
}

<span class="tok-comment">// Hợp đồng trả về: { allowed: boolean, count: number, remaining: number, resetSec: number }</span>
export async function fixedWindowAtomic(redis, keyPrefix, limit, windowSec, nowMs = Date.now()) {
  <span class="tok-comment">// TODO 1: INCR-trước bên trong multi() cùng EXPIRE key windowSec 'NX' — triệt tiêu cuộc đua kiểm-rồi-tăng</span>
  throw new Error('TODO 1: implement fixedWindowAtomic');
}

<span class="tok-comment">// Hợp đồng trả về: { allowed: boolean, weighted: number, count: number, prev: number, remaining: number }</span>
export async function slidingWindowApprox(redis, keyPrefix, limit, windowMs, nowMs = Date.now()) {
  <span class="tok-comment">// TODO 2: INCR cur, EXPIRE ceil(windowMs/500) NX, GET prev, weighted = count + prev * (1 - elapsed)</span>
  throw new Error('TODO 2: implement slidingWindowApprox');
}

<span class="tok-comment">// Hợp đồng trả về: { allowed: boolean, used: number, remaining: number }</span>
export async function slidingWindowLogLua(redis, key, limit, windowMs, nowMs, reqId) {
  <span class="tok-comment">// TODO 3: script Lua nguyên tử chạy ZREMRANGEBYSCORE, ZCARD, ZADD có điều kiện + PEXPIRE</span>
  throw new Error('TODO 3: implement slidingWindowLogLua');
}

<span class="tok-comment">// Hợp đồng trả về: { allowed: boolean, remaining: number, retryAfterMs: number }</span>
<span class="tok-comment">// Lưu ý: nhớ ép chuỗi Lua trả về từ tostring(tokens) bằng Number(...) để remaining.toFixed(2) chạy đúng!</span>
export async function tokenBucketLua(redis, key, ratePerSec, capacity, cost, nowMs) {
  <span class="tok-comment">// TODO 4: script Lua nguyên tử dùng HMGET(tokens, ts), nạp lười có trần capacity,</span>
  <span class="tok-comment">// trừ cost nếu đủ token, ngược lại tính retryAfterMs</span>
  throw new Error('TODO 4: implement tokenBucketLua');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===');
    const a1 = await Promise.all(
      Array.from({ length: 40 }, () =&gt; fixedWindowAtomic(redis, 'rl:fw:u:SE18042:/api/rooms', 20, 60, 100 * 60_000))
    );
    console.log(&#96;Limit=20 | Allowed=&#36;{a1.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a1.filter((x) =&gt; !x.allowed).length}&#96;);

    console.log('&#92;n=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===');
    let w1Allowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      const r = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 100 * 60_000 + 59_900);
      if (r.allowed) w1Allowed++;
    }
    const crossCheck = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 101 * 60_000 + 100);
    console.log(&#96;Window 100 (59.9s) allowed=&#36;{w1Allowed}/10 | Window 101 (60.1s) first req allowed=&#36;{crossCheck.allowed} weighted=&#36;{crossCheck.weighted.toFixed(2)}&#96;);

    console.log('&#92;n=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===');
    const baseNow = 1_796_540_000_000;
    const a3 = await Promise.all(
      Array.from({ length: 30 }, (_, i) =&gt;
        slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + i, &#96;req-&#36;{i}&#96;)
      )
    );
    const afterExpiry = await slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + 60_100, 'req-after');
    console.log(&#96;Limit=5 | Concurrent Allowed=&#36;{a3.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a3.filter((x) =&gt; !x.allowed).length} | After 60.1s allowed=&#36;{afterExpiry.allowed} used=&#36;{afterExpiry.used}&#96;);

    console.log('&#92;n=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===');
    const tbKey = 'rl:tb:u:SE18042:/api/ai/ask';
    const burst = [];
    for (let i = 0; i &lt; 7; i++) {
      burst.push(await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_000));
    }
    const denied6 = burst[5];
    const afterRefill = await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_600);
    console.log(&#96;7 burst reqs at t=0: allowed=&#36;{burst.filter((x) =&gt; x.allowed).length} rejected=&#36;{burst.filter((x) =&gt; !x.allowed).length}&#96;);
    console.log(&#96;Req #6 denied: retryAfterMs=&#36;{denied6.retryAfterMs} remaining=&#36;{denied6.remaining.toFixed(2)}&#96;);
    console.log(&#96;After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=&#36;{afterRefill.allowed} remaining=&#36;{afterRefill.remaining.toFixed(2)}&#96;);

    console.log('&#92;n=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===');
    const kHealth = buildRateLimitKey({ userId: 'SE18042', ip: '203.0.113.10', route: '/api/health' });
    const kAiOther = buildRateLimitKey({ userId: 'SE18099', ip: '203.0.113.10', route: '/api/ai/ask' });
    const kAnonLogin = buildRateLimitKey({ userId: null, ip: '203.0.113.10', route: '/api/auth/login' });
    for (let i = 0; i &lt; 10; i++) await fixedWindowAtomic(redis, kHealth, 10, 60, 200 * 60_000);
    const otherUserRes = await fixedWindowAtomic(redis, kAiOther, 10, 60, 200 * 60_000 + 500);
    console.log(&#96;Keys: health=&#36;{kHealth} | ai=&#36;{kAiOther} | anon=&#36;{kAnonLogin}&#96;);
    console.log(&#96;Student B /api/ai/ask allowed=&#36;{otherUserRes.allowed} remaining=&#36;{otherUserRes.remaining}&#96;);
    console.log('429 Headers:', JSON.stringify(formatRateLimitHeaders({
      limit: 5,
      remaining: 0,
      resetSec: 1,
      allowed: false,
      retryAfterSec: Math.ceil(denied6.retryAfterMs / 1000),
    })));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi sau khi sửa:</strong></p>
<div class="out">=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===
Limit=20 | Allowed=20 Rejected=20

=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===
Window 100 (59.9s) allowed=10/10 | Window 101 (60.1s) first req allowed=false weighted=10.98

=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===
Limit=5 | Concurrent Allowed=5 Rejected=25 | After 60.1s allowed=true used=1

=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===
7 burst reqs at t=0: allowed=5 rejected=2
Req #6 denied: retryAfterMs=500 remaining=0.00
After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=true remaining=0.20

=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===
Keys: health=rl:u:SE18042:/api/health | ai=rl:u:SE18099:/api/ai/ask | anon=rl:ip:203.0.113.10:/api/auth/login
Student B /api/ai/ask allowed=true remaining=9
429 Headers: {"RateLimit-Limit":"5","RateLimit-Remaining":"0","RateLimit-Reset":"1","Retry-After":"1"}</div>
<p><strong>Đạt khi:</strong> Thuật toán 1 cho lọt đúng <code>20/40</code>; Thuật toán 2 chặn phát qua ranh giới (<code>allowed=false</code>, <code>weighted=10.98</code>); Thuật toán 3 cho lọt đúng <code>5/30</code> và mở lại sau <code>60.1s</code>; Thuật toán 4 cho bùng nổ <code>5</code> phát, báo <code>retryAfterMs=500</code> ở phát #6 và nạp lại sau <code>+600ms</code>; Phần E không chặn oan Sinh viên B và in đủ 4 header HTTP giới hạn tần suất.</p>

<h4>Nhiệm vụ 6 — Soát PR bí ẩn: tự tìm lỗi ẩn &amp; chứng minh bằng số đo</h4>
<p><strong>Vì sao làm bước này:</strong> Ở Nhiệm vụ 1–5, các script <code>-buggy</code> đã chỉ sẵn cho bạn biết lỗi ở đâu. Khi duyệt pull request (PR) ngoài đời thật, không ai gắn nhãn dòng sai hộ bạn — một đoạn mã trông sạch sẽ và vượt gọn bài thử 1 yêu cầu vẫn có thể đẩy sự cố Redis ngầm lên production. Bài kiểm toán ngắn này luyện cho bạn thói quen đọc kỹ từng lệnh Redis, tự chỉ ra dòng sai, chứng minh bằng số đo trực tiếp rồi xác minh bản vá bằng đúng phép đo đó.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu <code>06-mystery-pr-audit.mjs</code> và chạy thử một lần để xác nhận bài kiểm thử đơn giản 1 yêu cầu của đồng đội đi qua êm xuôi.</li>
  <li>Đọc kỹ từng dòng (<code>L1–L8</code>) của <code>allowBookingPr</code> mà <strong>không</strong> mở Gợi ý hay Lời giải tham khảo. Tự phát hiện toàn bộ các lỗi ẩn bên trong 8 dòng này.</li>
  <li>Hoàn thành <code>TODO 1</code> bằng cách viết hai phép đo trực tiếp trên Redis đối với <code>allowBookingPr</code>:
    <ul>
      <li><strong>Phép đo A (vòng đời khoá / hết hạn):</strong> Kiểm tra <code>TTL</code> và <code>INFO keyspace</code> sau 1 yêu cầu và sau 6 yêu cầu tuần tự.</li>
      <li><strong>Phép đo B (bùng nổ đồng thời):</strong> Bắn 20 yêu cầu song song bằng <code>Promise.all</code> cho một sinh viên mới tinh (<code>limit = 5</code>) và đếm số yêu cầu được phép so với bị chặn.</li>
    </ul>
  </li>
  <li>Chỉ rõ số dòng sai (<code>L1–L8</code>) cùng nguyên nhân từng lỗi, sau đó hoàn thành <code>TODO 2</code> bằng cách viết <code>allowBookingFixed</code> rồi chạy lại đúng hai phép đo đó để kiểm chứng.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// PR bí ẩn cần soát: 06-mystery-pr-audit.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function allowBookingPr(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;                     <span class="tok-comment">// L1</span>
  const current = Number(await redis.get(key)) || 0;         <span class="tok-comment">// L2</span>
  if (current === 0) {                                       <span class="tok-comment">// L3</span>
    await redis.expire(key, windowSec);                      <span class="tok-comment">// L4</span>
  }
  if (current &gt;= limit) {                                    <span class="tok-comment">// L5</span>
    return { allowed: false, count: current };               <span class="tok-comment">// L6</span>
  }
  const next = await redis.incr(key);                        <span class="tok-comment">// L7</span>
  return { allowed: true, count: next };                     <span class="tok-comment">// L8</span>
}

<span class="tok-comment">// Hợp đồng trả về: { allowed: boolean, count: number, remaining: number }</span>
export async function allowBookingFixed(redis, studentId, limit = 5, windowSec = 60) {
  <span class="tok-comment">// TODO 2: viết lại allowBookingPr để triệt tiêu toàn bộ lỗi bạn vừa đo được ở TODO 1</span>
  throw new Error('TODO 2: implement allowBookingFixed');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log("=== Teammate's naive smoke test ===");
    const first = await allowBookingPr(redis, 'SE18042', 5, 60);
    console.log('Smoke test (1 req):', JSON.stringify(first));

    <span class="tok-comment">// TODO 1: Viết Phép đo A (TTL + INFO keyspace sau 1 và 6 yêu cầu) và</span>
    <span class="tok-comment">// Phép đo B (20 yêu cầu song song bằng Promise.all, limit = 5) trên allowBookingPr,</span>
    <span class="tok-comment">// chỉ ra chính xác dòng sai (L1..L8), rồi chạy lại đúng hai phép đo đó trên allowBookingFixed!</span>
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output bài kiểm thử sơ sài của đồng đội</strong> (trông hoàn toàn ổn cho tới khi phép đo của bạn vạch trần các lỗi ẩn):</p>
<div class="out">=== Teammate's naive smoke test ===
Smoke test (1 req): {"allowed":true,"count":1}</div>
<p><strong>Đạt khi:</strong> Bạn chỉ ra đúng các dòng sai trong <code>allowBookingPr</code> và giải thích vì sao từng dòng hỏng; phép đo trực tiếp trên <code>allowBookingPr</code> thu được bằng chứng Redis thật cho mọi lỗi ẩn (cả vòng đời/TTL lẫn tải song song); và chạy lại đúng hai phép đo đó trên <code>allowBookingFixed</code> xác nhận <code>TTL &gt; 0</code>, <code>keys === expires</code> trong <code>INFO keyspace</code>, và đúng <code>5 allowed / 15 rejected</code> dưới 20 yêu cầu song song.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kiểm tra giới hạn bằng <code>GET</code> trước rồi mới gọi <code>INCR</code> (hoặc cập nhật chuỗi JSON bằng <code>GET</code> + <code>SET</code>).</strong> Cả hai lỗi đều qua gọn unit test chạy đơn lẻ rồi vỡ tan dưới tải song song. Hai yêu cầu đọc cùng số <code>19</code> ở cùng một mili giây, cả hai đều qua cửa <code>&lt; 20</code> và cả hai cùng <code>INCR</code> — với 40 yêu cầu song song, mã lỗi ở trên để lọt thêm hẳn 20 yêu cầu vượt trần. Cách sửa: biến chính lệnh <code>INCR</code> thành phép kiểm (tăng trước, so giá trị trả về với trần), hoặc gom chuỗi đọc-quyết-ghi vào một script Lua duy nhất. Với đối tượng cần sửa từng trường, hãy đổi từ chuỗi JSON sang Hash (<code>HSET</code>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đẩy thẳng ID người dùng thô (Snowflake, chuỗi số CSDL, UUID) hoặc vị trí người dùng nhập vào <code>SETBIT</code> / <code>SETRANGE</code>.</strong> Khác mọi kiểu dữ liệu khác của Redis, RAM của bitmap và <code>SETRANGE</code> tỷ lệ theo <em>vị trí lớn nhất từng chạm</em> chứ không theo số mục được bật. Một lệnh <code>SETBIT active 4000000000 1</code> duy nhất cấp phát ngay 500 MB theo kiểu chặn trên luồng chính — là lỗ hổng đánh sập RAM (<em>DoS</em>) miễn phí nếu kẻ tấn công điều khiển được vị trí. Luôn chặn trần vị trí ngay trong mã ứng dụng trước khi gọi <code>SETBIT</code>/<code>SETRANGE</code>, ánh xạ sang ID dày đặc cho bitmap, hoặc chuyển sang HyperLogLog/Set cho UUID.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt số đếm HyperLogLog ngay cạnh một danh sách hiển thị hay hoá đơn, và quên cờ <code>BIT</code> ở <code>BITCOUNT</code>.</strong> Hiện số đếm HLL là <code>46</code> ngay cạnh danh sách có <code>47</code> cái tên sẽ làm người dùng mất niềm tin ngay lập tức; đưa số xấp xỉ ~0,81% lên hoá đơn tính tiền là lỗi tài chính nghiêm trọng. Chỉ dùng HLL cho phân tích quy mô lớn nơi không ai đối chiếu với danh sách. Tương tự, <code>BITCOUNT key 0 150</code> mặc định đếm theo <em>byte</em> (bit 0–1.207) nếu bạn quên gắn cờ <code>BIT</code> của Redis 7.0+.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> Khoá bộ đếm phình mãi trong <code>INFO keyspace</code> (<code>keys &gt; expires</code>). <strong>Nguyên nhân:</strong> Chỉ gọi <code>EXPIRE</code> khi <code>count === 1</code> — chỉ cần một cú sập hoặc cuộc đua giữa <code>INCR</code> và <code>EXPIRE</code> là khoá đó sống bất tử. <strong>Cách sửa:</strong> Đóng pipeline <code>EXPIRE key ttl NX</code> (Redis 7.0+) ở <em>mọi</em> lượt tăng để mọi khoá thiếu TTL tự lành lại.</li>
  <li><strong>Triệu chứng:</strong> Kẻ xấu vượt rào giới hạn IP dễ dàng khi ứng dụng đứng sau nginx/Cloudflare. <strong>Nguyên nhân:</strong> Đọc thẳng header <code>X-Forwarded-For</code> từ khách hoặc bật <code>trust proxy: true</code> bừa bãi trong Express cho phép kẻ tấn công tự bịa IP mới và nhận vô hạn gáo giới hạn. <strong>Cách sửa:</strong> Khai báo đúng số chặng proxy tin cậy (xem <a href="/courses/docker/learn?lessonSlug=dk-10-5-nginx-lap-rap">Docker 10.5 — nginx đứng trước</a>) và ưu tiên khoá <code>userId + route</code> sau khi đăng nhập.</li>
  <li><strong>Triệu chứng:</strong> <code>multi().exec()</code> của <code>ioredis</code> trả mảng lồng nhau kiểu <code>[[null, 1], [null, 1]]</code> thay vì <code>[1, 1]</code>, làm công thức cửa sổ trượt ra <code>NaN</code>. <strong>Nguyên nhân:</strong> Khác <code>node-redis</code>, <code>ioredis</code> bọc kết quả từng lệnh thành cặp <code>[err, value]</code>. <strong>Cách sửa:</strong> Luôn lấy <code>res[0][1]</code> và <code>res[2][1]</code> (đồng thời kiểm tra <code>res[i][0]</code> xem có lỗi không).</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (mở trước khi kẹt)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Vì sao 44 byte là vách ngăn đúng giữa <code>embstr</code> và <code>raw</code>? Hãy nhớ phép trừ trong lớp cấp phát 64 byte của jemalloc. Và để thu hồi phần cấp phát dư của <code>APPEND</code>, lệnh nào cấp phát lại bộ đệm SDS vừa khít?</li>
  <li><strong>Nhiệm vụ 2:</strong> Vì sao <code>if (count === 1) await redis.expire(...)</code> không bao giờ tự hồi phục nếu tiến trình chết sau lệnh đầu? Cờ nào của Redis 7.0+ cho phép gọi <code>EXPIRE</code> ở mọi lượt tăng mà không làm trượt lại hạn cũ?</li>
  <li><strong>Nhiệm vụ 3:</strong> Nếu ID ngoài có dạng <code>SNOWFLAKE_80000000</code>, làm sao cấp cho mỗi ID mới xuất hiện một số nguyên liên tiếp <code>0, 1, 2…</code> an toàn khi nhiều yêu cầu tới cùng lúc?</li>
  <li><strong>Nhiệm vụ 4:</strong> HyperLogLog có hỗ trợ kiểm tra thành viên hay xoá một phần tử không? Hãy lấy đúng hai điểm thiếu đó làm luật cho hàm <code>chooseCardinalityStructure</code>.</li>
  <li><strong>Nhiệm vụ 5:</strong> Vì sao trong script Lua ta trả <code>tostring(tokens)</code> thay vì số thực Lua? Nhớ rằng khi chuyển số Lua về RESP, Redis cắt cụt phần thập phân thành số nguyên!</li>
  <li><strong>Nhiệm vụ 6:</strong> Hãy lần từng dòng <code>allowBookingPr</code> ở yêu cầu ĐẦU TIÊN khi khoá chưa hề tồn tại trong Redis — lệnh <code>EXPIRE</code> trả về gì khi khoá chưa có? Sau đó tưởng tượng 20 yêu cầu cùng chạm dòng <code>L2</code> ở cùng một mili giây.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Lệnh Redis và công thức cụ thể</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> <code>redis.call('SET', key, 'tok-2', 'XX', 'KEEPTTL', 'GET')</code> hoán đổi nguyên tử mà không mất TTL. Trong <code>compactAppendedString</code>, hãy gọi thẳng <code>await redis.set(key, val, 'KEEPTTL')</code> (Redis &ge; 6.0) — <em>không</em> cần đọc <code>PTTL</code> rồi truyền <code>PX pttl</code> (vừa lệch TTL vừa thêm bước không nguyên tử). Cũng nhớ rằng <code>GET</code> + <code>SET … KEEPTTL</code> chỉ an toàn khi không còn writer nào đang gọi <code>APPEND</code>; nếu vẫn có ghi đồng thời, hãy bọc trong <code>WATCH</code>/<code>MULTI</code> hoặc script Lua (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>).</li>
  <li><strong>Nhiệm vụ 2:</strong> <code>redis.multi().incr(key).call('EXPIRE', key, String(ttlSeconds), 'NX').exec()</code> trả về số đếm mới ở <code>res[0][1]</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Để ánh xạ ID dày đặc: gọi <code>HGET</code>; nếu chưa có thì <code>nextId = (await redis.incr('labflow:student:next_id')) - 1</code> rồi dùng <code>HSETNX</code> để hai yêu cầu song song không gán hai ID khác nhau cho cùng một sinh viên. Lưu ý đánh đổi: nếu hai worker đua nhau trên đúng cùng một ID ngoài mới tinh, bên thua đã tiêu mất một số nguyên và tạo ra lỗ hổng 1 bit trong bitmap (chấp nhận được trong thực tế vì mỗi lỗ chỉ tốn đúng 1 bit); nếu cần ID liền mạch tuyệt đối, hãy gom <code>HGET</code> + <code>INCR</code> + <code>HSET</code> vào một script Lua (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>). Với hạn mức in bão hoà: <code>redis.call('BITFIELD', key, 'OVERFLOW', 'SAT', 'INCRBY', 'u8', '#0', '100')</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> <code>PFCOUNT</code> nhiều khoá nhận danh sách khoá trải ra: <code>redis.pfcount(...days.map(d =&gt; ...))</code>. Sai số tương đối bằng <code>Math.abs(hllEst - setExact) / setExact * 100</code>.</li>
  <li><strong>Nhiệm vụ 5:</strong> Trong cửa sổ trượt xấp xỉ, đặt TTL là <code>Math.ceil(windowMs / 500)</code> (gấp đôi cửa sổ) để ô <code>cur - 1</code> còn sống suốt cửa sổ <code>cur</code>. Trong Lua gáo token, <code>retryAfterMs = math.ceil(((cost - tokens) / rate) * 1000.0)</code> và nhớ ép chuỗi số token trả về bằng <code>Number(...)</code>.</li>
  <li><strong>Nhiệm vụ 6:</strong> Trong <code>allowBookingPr</code>, hãy soi dòng <code>L3–L4</code> (gọi <code>EXPIRE</code> trước khi <code>INCR</code> kịp tạo khoá) và <code>L2 / L5 / L7</code> (cuộc đua kiểm-rồi-tăng). Thay cả hàm bằng một <code>multi().incr(key).call('EXPIRE', key, String(windowSec), 'NX').exec()</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung lệnh mấu chốt cho Lua giới hạn tần suất &amp; EXPIRE NX</summary>
<pre><code class="language-javascript"><span class="tok-comment">// Bộ đếm ô thời gian tự vá TTL (ioredis)</span>
const res = await redis.multi()
  .incr(key)
  .call('EXPIRE', key, String(ttlSeconds), 'NX')
  .exec();
const count = res[0][1];

<span class="tok-comment">// Khung Lua cho Nhật ký cửa sổ trượt (KEYS[1], ARGV: now, window, limit, uniqueMember)</span>
<span class="tok-comment">// 1. redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)</span>
<span class="tok-comment">// 2. local used = redis.call('ZCARD', KEYS[1])</span>
<span class="tok-comment">// 3. if used &gt;= limit then return {0, used} end</span>
<span class="tok-comment">// 4. redis.call('ZADD', KEYS[1], now, member)</span>
<span class="tok-comment">// 5. redis.call('PEXPIRE', KEYS[1], window)</span>
<span class="tok-comment">// 6. return {1, used + 1}</span>

<span class="tok-comment">// Lưu ý Lua Gáo token: trả tostring(tokens) để Redis KHÔNG cắt cụt phần thập phân!</span></code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Ba mã hoá chuỗi, cờ <code>SET</code>, chặn <code>SETRANGE</code>, nén <code>APPEND</code>, Hash &amp; cache URL</td><td>1.5</td><td>Bản lỗi tái hiện đủ 4 lỗi; bản sửa chứng minh <code>int</code>/<code>embstr</code>/<code>raw</code> + nâng một chiều, chặn <code>5000000</code>, tiết kiệm RAM bằng <code>SET … KEEPTTL</code>, giữ đủ hai trường Hash, và giảm mạnh PING trung bình so với blob 4 MB.</td></tr>
    <tr><td>Nhiệm vụ 2 — <code>INCR</code> nguyên tử, cả họ lệnh, tiền cọc số nguyên &amp; <code>EXPIRE NX</code> tự vá</td><td>1.5</td><td>Bản lỗi mất lượt tăng và để lọt <code>TTL=-1</code>; bản sửa đạt đúng <code>Actual=2000</code>, kích hoạt hai lỗi kiểu/tràn, hoàn cọc đúng <code>0 cents</code>, vá <code>m:1002</code>, và đạt <code>keys=3,expires=3</code>.</td></tr>
    <tr><td>Nhiệm vụ 3 — Rào vị trí bitmap, ánh xạ ID dày đặc, đo 200k, <code>BITCOUNT BIT</code>, <code>BITPOS</code>, <code>BITFIELD</code>, <code>BITOP</code></td><td>2</td><td>Bản lỗi phình 10 MB cho 1 bit và lệch-8 ra <code>2</code>; bản sửa chặn <code>80000000</code>, ánh xạ dày đặc, chứng minh tiết kiệm &gt;100 lần RAM so với Set, ra <code>BITCOUNT BIT=1</code>, cấp tủ <code>#3</code>, bão hoà <code>255</code>, và in <code>AND=1/OR=3/XOR=1</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — HyperLogLog 100k UUID, thưa&rarr;dày, tất định, gộp đa chiều &amp; rào chính sách</td><td>1.5</td><td>HLL 100k có <code>STRLEN=12304</code>, sai số <code>&lt; 2,5%</code> và tiết kiệm &gt;100 lần RAM so với Set; thấy rõ chuyển thưa&rarr;dày; <code>identical=true</code>; tính đúng gộp 3 ngày/toàn trang; phân loại chuẩn cả 4 tình huống.</td></tr>
    <tr><td>Nhiệm vụ 5 — Đủ 4 thuật toán giới hạn tần suất + tách khoá &amp; header HTTP chuẩn</td><td>2</td><td>Bản lỗi lọt cuộc đua, lọt 20/20 qua ranh giới và chặn oan Sinh viên B; bản sửa đạt đúng <code>20/40</code> (Cố định), <code>allowed=false</code> (Trượt xấp xỉ), đúng <code>5/30</code> (Nhật ký Lua), <code>retryAfterMs=500</code> + nạp lại (Gáo token Lua), và cô lập khoá + đủ header 429.</td></tr>
    <tr><td>Nhiệm vụ 6 — Soát PR bí ẩn: tự bắt lỗi ẩn, chứng minh bằng số đo &amp; vá nguyên tử</td><td>1.5</td><td>Chỉ đúng cả hai lỗi ẩn (<code>L3–L4</code> gọi <code>EXPIRE</code> trước khi khoá tồn tại &amp; cuộc đua <code>L2/L5/L7</code>), chứng minh bằng số đo thật <code>TTL=-1</code>, <code>expires=0</code>, bùng nổ <code>20/20</code>, và xác nhận sau khi sửa ra <code>TTL=60s</code>, <code>keys===expires</code>, đúng <code>5/20</code>.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 11 script chạy sạch với mã thoát 0 trên Redis 7.4+/8.x cục bộ; không còn cuộc đua <code>GET</code>-rồi-<code>SET</code> hay vị trí không chặn trần.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Mọi đoạn mã dưới đây đã chạy thật trên Redis 8.2.2 cục bộ (cổng 19121–19126) và sinh ra nguyên văn các khối <code>.out</code> ở Nhiệm vụ 1–6.</p>

<p><strong>1. Lời giải Nhiệm vụ 1 — <code>01-string-audit-fixed.mjs</code>:</strong> Để ý hàm <code>compactAppendedString</code> dùng <code>SET key val KEEPTTL</code> (Redis &ge; 6.0) thay vì đọc <code>PTTL</code> rồi truyền <code>PX pttl</code> — vừa tránh lệch TTL vừa thống nhất với bài học TODO 2 (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>). Vì <code>GET</code> + <code>SET … KEEPTTL</code> vẫn là hai lệnh rời nên chỉ an toàn khi không còn writer nào đang gọi <code>APPEND</code> (nếu có ghi đồng thời, hãy bọc trong <code>WATCH</code>/<code>MULTI</code> hoặc script Lua ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a> để không ghi đè mất dữ liệu vừa nối). Còn việc đổi sơ đồ 4 MB sang URL Cloudflare R2 59 byte giúp xoá sạch cú khựng chép 4 MB trên luồng đơn.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 01-string-audit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_SETRANGE_OFFSET = 4096;

export async function safeSetRange(redis, key, offset, value) {
  if (!Number.isInteger(offset) || offset &lt; 0 || offset &gt; MAX_SETRANGE_OFFSET) {
    throw new RangeError(&#96;SETRANGE offset &#36;{offset} out of allowed bounds [0..&#36;{MAX_SETRANGE_OFFSET}]&#96;);
  }
  return redis.setrange(key, offset, value);
}

export async function compactAppendedString(redis, key) {
  <span class="tok-comment">// Cảnh báo: GET + SET ... KEEPTTL là hai lệnh — chỉ an toàn khi không còn writer đang APPEND.</span>
  <span class="tok-comment">// Nếu có thể có APPEND chen vào giữa, hãy bọc trong WATCH/MULTI hoặc script Lua (Chương 7).</span>
  const val = await redis.get(key);
  if (val === null) return null;
  await redis.set(key, val, 'KEEPTTL');
  return val.length;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Three encodings &amp; 44-byte boundary ===');
    await redis.set('enc:int', '42');
    await redis.set('enc:emb44', 'x'.repeat(44));
    await redis.set('enc:raw45', 'x'.repeat(45));
    await redis.set('enc:promo', 'short text');
    const promoBefore = await redis.call('OBJECT', 'ENCODING', 'enc:promo');
    await redis.append('enc:promo', '!');
    const promoAfter = await redis.call('OBJECT', 'ENCODING', 'enc:promo');

    for (const k of ['enc:int', 'enc:emb44', 'enc:raw45', 'enc:promo']) {
      const enc = await redis.call('OBJECT', 'ENCODING', k);
      const len = await redis.strlen(k);
      const mem = await redis.call('MEMORY', 'USAGE', k);
      console.log(&#96;&#36;{k.padEnd(10)} STRLEN=&#36;{String(len).padEnd(3)} ENCODING=&#36;{String(enc).padEnd(7)} MEMORY_USAGE=&#36;{mem}&#96;);
    }
    console.log(&#96;One-way promotion on 11-byte string: &#36;{promoBefore} -&gt; &#36;{promoAfter}&#96;);

    console.log('&#92;n=== Part B: Modern SET options (EX, NX, XX, KEEPTTL, GET, MSETNX) ===');
    const lock1 = await redis.set('lock:room:A101', 'tok-1', 'EX', 60, 'NX');
    const lock2 = await redis.set('lock:room:A101', 'tok-2', 'EX', 60, 'NX');
    const swapped = await redis.call('SET', 'lock:room:A101', 'tok-2', 'XX', 'KEEPTTL', 'GET');
    const lockTtl = await redis.ttl('lock:room:A101');
    console.log(&#96;NX acquire #1=&#36;{lock1}, #2=&#36;{lock2}&#96;);
    console.log(&#96;XX KEEPTTL GET oldValue=&#36;{swapped}, newValue=&#36;{await redis.get('lock:room:A101')}, ttl=&#36;{lockTtl}s&#96;);

    await redis.set('mset:k1', 'existing');
    const msetnxRes = await redis.msetnx('mset:k1', 'new1', 'mset:k2', 'new2');
    console.log(&#96;MSETNX when k1 exists -&gt; &#36;{msetnxRes}, k2=&#36;{await redis.get('mset:k2')}&#96;);

    try {
      await redis.call('SET', 'bad:opt', 'v', 'IDLE', '0');
    } catch (err) {
      console.log(&#96;Unknown option rejected loudly: &#36;{err.message}&#96;);
    }

    console.log('&#92;n=== Part C: GETRANGE / clamped SETRANGE ===');
    await redis.set('log:2026-12-06', 'GET /home 200 GET /api 401 POST /login 200');
    console.log('GETRANGE 0 12:', await redis.getrange('log:2026-12-06', 0, 12));
    console.log('GETRANGE -9 -1:', await redis.getrange('log:2026-12-06', -9, -1));
    await safeSetRange(redis, 'log:2026-12-06', 10, '404');
    console.log('After safeSetRange(10, "404"):', await redis.getrange('log:2026-12-06', 0, 20));
    await safeSetRange(redis, 'rec:padded', 10, 'hello');
    console.log('Zero-padded STRLEN:', await redis.strlen('rec:padded'));
    try {
      await safeSetRange(redis, 'rec:padded', 5_000_000, 'x');
    } catch (err) {
      console.log('Blocked giant offset:', err.message);
    }

    console.log('&#92;n=== Part D: Reclaim APPEND SDS bloat with compactAppendedString ===');
    const chunk100 = '0123456789'.repeat(10);
    for (let i = 0; i &lt; 165; i++) {
      await redis.append('labflow:buf:sensor', chunk100);
    }
    const beforeMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    await compactAppendedString(redis, 'labflow:buf:sensor');
    const afterMem = await redis.call('MEMORY', 'USAGE', 'labflow:buf:sensor');
    const finalLen = await redis.strlen('labflow:buf:sensor');
    console.log(&#96;STRLEN=&#36;{finalLen} MEMORY_USAGE before=&#36;{beforeMem} -&gt; after=&#36;{afterMem} (saved &#36;{beforeMem - afterMem} bytes)&#96;);

    console.log('&#92;n=== Part E: Fix lost-update (Hash) &amp; 4 MB blob latency (cache R2 URL) ===');
    await redis.hset('labflow:room:A101:hash', 'room', 'A101', 'seats', '40', 'lastSeen', '0', 'projector', 'off');
    await Promise.all([
      redis.hset('labflow:room:A101:hash', 'lastSeen', '1796540000'),
      redis.hset('labflow:room:A101:hash', 'projector', 'on'),
    ]);
    console.log('Concurrent HSET result (both fields preserved):', JSON.stringify(await redis.hgetall('labflow:room:A101:hash')));

    const r2Url = 'https://cdn.labflow.internal/floorplans/alpha-floor2-v3.png';
    await redis.set('cache:v2:floorplan:alpha-2:url', r2Url, 'EX', 3600);
    let probing = true;
    const urlPings = [];
    const probeLoop = (async () =&gt; {
      while (probing) {
        const t0 = performance.now();
        await probe.ping();
        urlPings.push(performance.now() - t0);
      }
    })();
    for (let i = 0; i &lt; 120; i++) {
      await redis.get('cache:v2:floorplan:alpha-2:url');
    }
    probing = false;
    await probeLoop;
    const avg = (arr) =&gt; (arr.reduce((a, b) =&gt; a + b, 0) / arr.length).toFixed(2);
    const max = (arr) =&gt; Math.max(...arr).toFixed(2);
    console.log(&#96;URL string STRLEN=&#36;{await redis.strlen('cache:v2:floorplan:alpha-2:url')} (&#36;{urlPings.length} PING samples): avg=&#36;{avg(urlPings)}ms max=&#36;{max(urlPings)}ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>2. Lời giải Nhiệm vụ 2 — <code>02-counters-fixed.mjs</code>:</strong> Đặt <code>EXPIRE key ttlSeconds NX</code> ngay cạnh <code>INCR</code> trong <code>multi()</code> vừa tốn đúng một vòng mạng vừa tự chữa được khoá từng bị rò TTL do sập máy trước đó.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 02-counters-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function bumpWindowCounter(redis, metric, bucket, ttlSeconds = 3600) {
  const key = &#96;views:&#36;{metric}:m:&#36;{bucket}&#96;;
  const res = await redis.multi()
    .incr(key)
    .call('EXPIRE', key, String(ttlSeconds), 'NX')
    .exec();
  return res[0][1];
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Atomic INCR (50 workers x 40 bumps = 2000 exact) ===');
    await Promise.all(
      Array.from({ length: 50 }, async () =&gt; {
        for (let i = 0; i &lt; 40; i++) {
          await redis.incr('views:room:A101');
        }
      })
    );
    const total = await redis.get('views:room:A101');
    const enc = await redis.call('OBJECT', 'ENCODING', 'views:room:A101');
    console.log(&#96;Expected=2000 Actual=&#36;{total} ENCODING=&#36;{enc}&#96;);

    console.log('&#92;n=== Part B: Full INCR family + loud type &amp; overflow errors ===');
    console.log('INCR missing key:', await redis.incr('cnt:demo'));
    console.log('INCRBY 25:', await redis.incrby('cnt:demo', 25));
    console.log('DECRBY 10:', await redis.decrby('cnt:demo', 10));
    console.log('DECR:', await redis.decr('cnt:demo'));
    console.log('INCRBYFLOAT 0.5:', await redis.incrbyfloat('cnt:demo', 0.5));
    console.log('HINCRBY stats:room:A101 bookings 3:', await redis.hincrby('stats:room:A101', 'bookings', 3));
    console.log('ZINCRBY board:rooms 10 A101:', await redis.zincrby('board:rooms', 10, 'A101'));

    await redis.set('cnt:notnum', 'abc');
    try {
      await redis.incr('cnt:notnum');
    } catch (err) {
      console.log('Non-integer error:', err.message);
    }

    await redis.set('cnt:max64', '9223372036854775807');
    try {
      await redis.incr('cnt:max64');
    } catch (err) {
      console.log('64-bit overflow error:', err.message);
    }

    console.log('&#92;n=== Part C: Exact integer minor-unit deposits (no float drift) ===');
    await redis.incrby('deposit:cents:SE18042', 10);
    await redis.incrby('deposit:cents:SE18042', 20);
    const balCents = Number(await redis.get('deposit:cents:SE18042'));
    const afterRefund = await redis.decrby('deposit:cents:SE18042', 30);
    console.log(&#96;Deposit cents=&#36;{balCents} (display $&#36;{(balCents / 100).toFixed(2)}) -&gt; after refund=&#36;{afterRefund} cents&#96;);

    console.log('&#92;n=== Part D: Self-healing time-windowed buckets with EXPIRE NX + MGET ===');
    await redis.flushdb();
    await redis.incr('views:room:A101:m:1002');
    console.log('Before repair TTL of m:1002:', await redis.ttl('views:room:A101:m:1002'));

    for (let i = 0; i &lt; 5; i++) await bumpWindowCounter(redis, 'room:A101', 1001, 3600);
    for (let i = 0; i &lt; 3; i++) await bumpWindowCounter(redis, 'room:A101', 1002, 3600);
    await bumpWindowCounter(redis, 'room:A101', 1004, 3600);

    const range = await redis.mget(
      'views:room:A101:m:1001',
      'views:room:A101:m:1002',
      'views:room:A101:m:1003',
      'views:room:A101:m:1004'
    );
    console.log('MGET [1001..1004]:', JSON.stringify(range), '-&gt; normalized:', JSON.stringify(range.map((v) =&gt; Number(v || 0))));
    console.log('After repair TTL of m:1002 (&gt;0):', (await redis.ttl('views:room:A101:m:1002')) &gt; 0);

    const ks = await redis.info('keyspace');
    const db0Line = ks.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? '';
    console.log('INFO keyspace (keys === expires):', db0Line);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>3. Lời giải Nhiệm vụ 3 — <code>03-bitmap-fixed.mjs</code>:</strong> Ghép rào kiểm <code>MAX_BITMAP_OFFSET</code> với bảng ánh xạ ID dày đặc từ 0 giúp chặn tuyệt đối bom RAM ID thưa mà vẫn giữ nguyên lợi thế tiết kiệm ~340 lần RAM so với Set. Lưu ý chi tiết đồng thời ở <code>getOrAssignDenseId</code>: nếu hai worker cùng đăng ký đúng một <code>externalId</code> mới tinh cùng lúc, cả hai đều gọi <code>INCR</code> và bên thua <code>HSETNX</code> sẽ bỏ phí một số nguyên — tạo ra lỗ hổng ID trong bitmap. Thực tế điều này chấp nhận được vì mỗi lỗ hổng chỉ tốn đúng 1 bit; nếu hệ thống yêu cầu ID liền mạch tuyệt đối không thủng, hãy gom <code>HGET</code> + <code>INCR</code> + <code>HSET</code> vào một script Lua nguyên tử (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>).</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 03-bitmap-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const MAX_BITMAP_OFFSET = 1_000_000;

export async function markActiveSafe(redis, key, offset) {
  if (!Number.isInteger(offset) || offset &lt; 0 || offset &gt; MAX_BITMAP_OFFSET) {
    throw new RangeError(&#96;Bitmap offset &#36;{offset} out of allowed bounds [0..&#36;{MAX_BITMAP_OFFSET}]&#96;);
  }
  return redis.setbit(key, offset, 1);
}

export async function getOrAssignDenseId(redis, externalId) {
  <span class="tok-comment">// Lưu ý: cuộc đua hiếm trên cùng 1 externalId mới làm bên thua HSETNX bỏ phí 1 số INCR</span>
  <span class="tok-comment">// (tạo lỗ hổng 1 bit — chấp nhận được; muốn liền mạch tuyệt đối thì gom HGET+INCR+HSET vào Lua ở Chương 7).</span>
  const existing = await redis.hget('labflow:student:dense_map', externalId);
  if (existing !== null) return Number(existing);
  const nextId = (await redis.incr('labflow:student:next_id')) - 1;
  const created = await redis.hsetnx('labflow:student:dense_map', externalId, String(nextId));
  if (created === 1) return nextId;
  return Number(await redis.hget('labflow:student:dense_map', externalId));
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Offset guard &amp; dense ID mapping ===');
    try {
      await markActiveSafe(redis, 'active:2026-12-06', 80_000_000);
    } catch (err) {
      console.log('Blocked sparse offset:', err.message);
    }
    const denseIds = [];
    for (const ext of ['SNOWFLAKE_80000000', 'SE180042', 'SE180099', 'SNOWFLAKE_80000000']) {
      const id = await getOrAssignDenseId(redis, ext);
      denseIds.push(&#96;&#36;{ext}-&gt;&#36;{id}&#96;);
      await markActiveSafe(redis, 'active:2026-12-06', id);
    }
    console.log('Dense mappings:', denseIds.join(', '));
    console.log('Safe bitmap STRLEN:', await redis.strlen('active:2026-12-06'), 'BITCOUNT:', await redis.bitcount('active:2026-12-06'));

    console.log('&#92;n=== Part B: Real RAM benchmark — 200,000 dense students (Bitmap vs Set) ===');
    const N = 200_000;
    const BATCH = 5000;
    for (let start = 0; start &lt; N; start += BATCH) {
      const pipe = redis.pipeline();
      const setMembers = [];
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.setbit('bench:bitmap', i, 1);
        setMembers.push(String(i));
      }
      pipe.sadd('bench:set', ...setMembers);
      await pipe.exec();
    }
    const bmLen = await redis.strlen('bench:bitmap');
    const bmCount = await redis.bitcount('bench:bitmap');
    const bmMem = await redis.call('MEMORY', 'USAGE', 'bench:bitmap');
    const setCard = await redis.scard('bench:set');
    const setMem = await redis.call('MEMORY', 'USAGE', 'bench:set');
    console.log(&#96;Bitmap: STRLEN=&#36;{bmLen} BITCOUNT=&#36;{bmCount} MEMORY_USAGE=&#36;{bmMem} bytes&#96;);
    console.log(&#96;Set:    SCARD=&#36;{setCard} MEMORY_USAGE=&#36;{setMem} bytes&#96;);
    console.log(&#96;Ratio:  Set uses &#36;{(setMem / bmMem).toFixed(1)}x more RAM than Bitmap&#96;);

    console.log('&#92;n=== Part C: BITCOUNT … BIT (7.0+), BITPOS locker allocator &amp; BITFIELD quota ===');
    await redis.setbit('active:range', 7, 1);
    await redis.setbit('active:range', 1042, 1);
    await redis.setbit('active:range', 2091, 1);
    const byByte = await redis.call('BITCOUNT', 'active:range', 0, 150);
    const byBit = await redis.call('BITCOUNT', 'active:range', 0, 150, 'BIT');
    console.log(&#96;BITCOUNT 0 150 (BYTE)=&#36;{byByte} | BITCOUNT 0 150 BIT=&#36;{byBit}&#96;);

    for (const locker of [0, 1, 2, 4]) {
      await redis.setbit('lockers:alpha', locker, 1);
    }
    const freeLocker = await redis.bitpos('lockers:alpha', 0);
    await redis.setbit('lockers:alpha', freeLocker, 1);
    const nextFreeLocker = await redis.bitpos('lockers:alpha', 0);
    console.log(&#96;BITPOS allocated locker #&#36;{freeLocker} -&gt; next free locker #&#36;{nextFreeLocker}&#96;);

    const q1 = await redis.call('BITFIELD', 'quota:print:2026-12-06', 'OVERFLOW', 'SAT', 'INCRBY', 'u8', '#0', '200');
    const q2 = await redis.call('BITFIELD', 'quota:print:2026-12-06', 'OVERFLOW', 'SAT', 'INCRBY', 'u8', '#0', '100');
    console.log(&#96;BITFIELD u8 SAT quota: +200 -&gt; &#36;{q1[0]}, +100 -&gt; &#36;{q2[0]} (saturated at 255, no wrap)&#96;);

    console.log('&#92;n=== Part D: 3-day set algebra with BITOP AND / OR / XOR ===');
    for (const u of [7, 1042]) await redis.setbit('active:day1', u, 1);
    for (const u of [1042, 2091]) await redis.setbit('active:day2', u, 1);
    for (const u of [7, 1042, 2091]) await redis.setbit('active:day3', u, 1);

    await redis.bitop('AND', 'active:retained:3d', 'active:day1', 'active:day2', 'active:day3');
    await redis.bitop('OR', 'active:reach:3d', 'active:day1', 'active:day2', 'active:day3');
    await redis.expire('active:reach:3d', 3600);
    await redis.bitop('XOR', 'active:changed:d2d3', 'active:day2', 'active:day3');

    console.log(&#96;BITOP AND (all 3 days retained): &#36;{await redis.bitcount('active:retained:3d')}&#96;);
    console.log(&#96;BITOP OR  (any of 3 days reach): &#36;{await redis.bitcount('active:reach:3d')} (ttl=&#36;{await redis.ttl('active:reach:3d')}s)&#96;);
    console.log(&#96;BITOP XOR (changed day2 vs day3): &#36;{await redis.bitcount('active:changed:d2d3')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>4. Lời giải Nhiệm vụ 4 — <code>04-hyperloglog-analytics.mjs</code>:</strong> Vì HLL băm tất định mọi chuỗi đầu vào, nó chạy thẳng trên UUID thô, hợp nhiều ngày/nhiều trang trong một lệnh <code>PFCOUNT</code>, và tiết kiệm 610 lần RAM cho 100.000 khách truy cập.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 04-hyperloglog-analytics.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function chooseCardinalityStructure({ needsExact, needsMembership, needsMemberList, needsDelete, denseIntIds }) {
  if (needsMemberList) return 'set';
  if (needsExact || needsMembership || needsDelete) {
    return denseIntIds ? 'bitmap' : 'set';
  }
  return 'hll';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: PFADD, PFCOUNT (single &amp; multi-key union) &amp; PFMERGE ===');
    await redis.pfadd('uv:/rooms/A101:2026-12-05', 'uuid-1042', 'uuid-2091', 'uuid-1042');
    await redis.pfadd('uv:/rooms/A101:2026-12-06', 'uuid-1042', 'uuid-7788');
    console.log('Day 1 PFCOUNT:', await redis.pfcount('uv:/rooms/A101:2026-12-05'));
    console.log('Day 2 PFCOUNT:', await redis.pfcount('uv:/rooms/A101:2026-12-06'));
    console.log('On-the-fly 2-day PFCOUNT union:', await redis.pfcount('uv:/rooms/A101:2026-12-05', 'uv:/rooms/A101:2026-12-06'));
    await redis.pfmerge('uv:/rooms/A101:2days', 'uv:/rooms/A101:2026-12-05', 'uv:/rooms/A101:2026-12-06');
    console.log('PFMERGE stored 2-day PFCOUNT:', await redis.pfcount('uv:/rooms/A101:2days'));

    console.log('&#92;n=== Part B: Real benchmark — 100,000 unique visitor UUIDs (HLL vs Set) ===');
    const N = 100_000;
    const BATCH = 2000;
    for (let start = 0; start &lt; N; start += BATCH) {
      const items = [];
      for (let i = start; i &lt; start + BATCH; i++) {
        items.push(&#96;vis:550e8400-e29b-41d4-a716-&#36;{String(i).padStart(12, '0')}&#96;);
      }
      const pipe = redis.pipeline();
      pipe.pfadd('uv:bench:hll', ...items);
      pipe.sadd('uv:bench:set', ...items);
      await pipe.exec();
    }
    const hllEst = await redis.pfcount('uv:bench:hll');
    const setExact = await redis.scard('uv:bench:set');
    const hllLen = await redis.strlen('uv:bench:hll');
    const hllMem = await redis.call('MEMORY', 'USAGE', 'uv:bench:hll');
    const setMem = await redis.call('MEMORY', 'USAGE', 'uv:bench:set');
    const relErrPct = (Math.abs(hllEst - setExact) / setExact) * 100;
    console.log(&#96;HLL: PFCOUNT=&#36;{hllEst} STRLEN=&#36;{hllLen} MEMORY_USAGE=&#36;{hllMem} bytes&#96;);
    console.log(&#96;Set: SCARD=&#36;{setExact} MEMORY_USAGE=&#36;{setMem} bytes&#96;);
    console.log(&#96;Error=&#36;{relErrPct.toFixed(2)}% (std error ~0.81%) | Set uses &#36;{(setMem / hllMem).toFixed(1)}x more RAM&#96;);

    console.log('&#92;n=== Part C: Sparse -&gt; dense transition &amp; hll-sparse-max-bytes ===');
    const [, sparseMax] = await redis.config('GET', 'hll-sparse-max-bytes');
    console.log(&#96;CONFIG hll-sparse-max-bytes=&#36;{sparseMax}&#96;);

    await redis.pfadd('uv:grow', 'a', 'b', 'c');
    console.log(&#96;After 3 items:    STRLEN=&#36;{await redis.strlen('uv:grow')} MEMORY_USAGE=&#36;{await redis.call('MEMORY', 'USAGE', 'uv:grow')}&#96;);

    const batch200 = Array.from({ length: 200 }, (_, i) =&gt; &#96;item:&#36;{i + 1}&#96;);
    await redis.pfadd('uv:grow', ...batch200);
    console.log(&#96;After 203 items:  STRLEN=&#36;{await redis.strlen('uv:grow')} MEMORY_USAGE=&#36;{await redis.call('MEMORY', 'USAGE', 'uv:grow')}&#96;);

    const batch5000 = Array.from({ length: 5000 }, (_, i) =&gt; &#96;item:&#36;{i + 201}&#96;);
    await redis.pfadd('uv:grow', ...batch5000);
    console.log(&#96;After 5203 items: STRLEN=&#36;{await redis.strlen('uv:grow')} MEMORY_USAGE=&#36;{await redis.call('MEMORY', 'USAGE', 'uv:grow')} PFCOUNT=&#36;{await redis.pfcount('uv:grow')}&#96;);

    console.log('&#92;n=== Part D: Determinism &amp; multi-dimensional daily/sitewide rollups ===');
    const sample = Array.from({ length: 2000 }, (_, i) =&gt; &#96;stu:SE&#36;{180000 + i}&#96;);
    await redis.pfadd('hll:det:fwd', ...sample);
    await redis.pfadd('hll:det:rev', ...[...sample].reverse());
    const fwd = await redis.pfcount('hll:det:fwd');
    const rev = await redis.pfcount('hll:det:rev');
    console.log(&#96;Determinism check: forward=&#36;{fwd} reverse=&#36;{rev} identical=&#36;{fwd === rev}&#96;);

    const pages = ['/rooms/A101', '/rooms/B202', '/guides/oscilloscope'];
    const days = ['2026-12-04', '2026-12-05', '2026-12-06'];
    for (let d = 0; d &lt; days.length; d++) {
      for (let p = 0; p &lt; pages.length; p++) {
        const key = &#96;uv:&#36;{pages[p]}:&#36;{days[d]}&#96;;
        const visitors = Array.from({ length: 40 }, (_, i) =&gt; &#96;u:&#36;{(i + d * 15 + p * 10) % 90}&#96;);
        await redis.pfadd(key, ...visitors);
        await redis.expire(key, 86400);
      }
    }
    const page3d = await redis.pfcount(...days.map((d) =&gt; &#96;uv:/rooms/A101:&#36;{d}&#96;));
    const siteToday = await redis.pfcount(...pages.map((p) =&gt; &#96;uv:&#36;{p}:2026-12-06&#96;));
    console.log(&#96;3-day uniques for /rooms/A101: &#36;{page3d}&#96;);
    console.log(&#96;Sitewide uniques on 2026-12-06 (3 pages union): &#36;{siteToday}&#96;);

    console.log('&#92;n=== Part E: Exact vs approximate decision guard ===');
    const cases = [
      { name: 'Campus-wide unique visitor dashboard (UUIDs)', needsExact: false, needsMembership: false, needsMemberList: false, needsDelete: false, denseIntIds: false },
      { name: 'Monthly API billing invoice (unique customer UUIDs)', needsExact: true, needsMembership: false, needsMemberList: false, needsDelete: false, denseIntIds: false },
      { name: 'Post reaction count shown right next to user list', needsExact: true, needsMembership: true, needsMemberList: true, needsDelete: true, denseIntIds: true },
      { name: 'Daily active students (dense 0..99999 IDs, membership)', needsExact: true, needsMembership: true, needsMemberList: false, needsDelete: false, denseIntIds: true },
    ];
    for (const c of cases) {
      console.log(&#96;&#36;{c.name} -&gt; &#36;{chooseCardinalityStructure(c)}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>5. Lời giải Nhiệm vụ 5 — <code>05-ratelimit-fixed.mjs</code>:</strong> Để ý cách Thuật toán 1 lấy chính <code>INCR</code> làm phép kiểm, Thuật toán 2 đánh trọng số ô trước để triệt cú bùng nổ ranh giới chỉ bằng hai bộ đếm, Thuật toán 3 gom cắt-đếm-thêm vào Lua cho tuyến đăng nhập/AI đắt đỏ, còn Thuật toán 4 nạp lười + trả chính xác <code>retryAfterMs</code> với bộ nhớ hằng số.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 05-ratelimit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

const SLIDING_LOG_LUA = &#96;
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)
local used = redis.call('ZCARD', KEYS[1])
if used &gt;= limit then
  return {0, used}
end
redis.call('ZADD', KEYS[1], now, member)
redis.call('PEXPIRE', KEYS[1], window)
return {1, used + 1}
&#96;;

const TOKEN_BUCKET_LUA = &#96;
local rate = tonumber(ARGV[1])
local cap = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local now = tonumber(ARGV[4])

local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1])
local ts = tonumber(b[2])
if tokens == nil then
  tokens = cap
  ts = now
end

local elapsed = math.max(0, now - ts)
tokens = math.min(cap, tokens + (elapsed * rate / 1000.0))

if tokens &lt; cost then
  local missing = cost - tokens
  local retryAfterMs = math.ceil((missing / rate) * 1000.0)
  return {0, tostring(tokens), retryAfterMs}
end

tokens = tokens - cost
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'ts', tostring(now))
local ttlSec = math.max(1, math.ceil((cap / rate) * 2))
redis.call('EXPIRE', KEYS[1], ttlSec)
return {1, tostring(tokens), 0}
&#96;;

export function buildRateLimitKey({ userId, ip, route }) {
  const cleanRoute = route.replace(/[^a-zA-Z0-9/_-]/g, '');
  if (userId) return &#96;rl:u:&#36;{userId}:&#36;{cleanRoute}&#96;;
  return &#96;rl:ip:&#36;{ip}:&#36;{cleanRoute}&#96;;
}

export function formatRateLimitHeaders({ limit, remaining, resetSec, allowed, retryAfterSec }) {
  const headers = {
    'RateLimit-Limit': String(limit),
    'RateLimit-Remaining': String(Math.max(0, remaining)),
    'RateLimit-Reset': String(Math.max(0, resetSec)),
  };
  if (!allowed) {
    headers['Retry-After'] = String(Math.max(1, retryAfterSec ?? resetSec));
  }
  return headers;
}

export async function fixedWindowAtomic(redis, keyPrefix, limit, windowSec, nowMs = Date.now()) {
  const windowMs = windowSec * 1000;
  const bucket = Math.floor(nowMs / windowMs);
  const key = &#96;&#36;{keyPrefix}:&#36;{bucket}&#96;;
  const res = await redis.multi()
    .incr(key)
    .call('EXPIRE', key, String(windowSec), 'NX')
    .exec();
  const count = res[0][1];
  const resetSec = Math.ceil(((bucket + 1) * windowMs - nowMs) / 1000);
  return {
    allowed: count &lt;= limit,
    count,
    remaining: Math.max(0, limit - count),
    resetSec,
  };
}

export async function slidingWindowApprox(redis, keyPrefix, limit, windowMs, nowMs = Date.now()) {
  const cur = Math.floor(nowMs / windowMs);
  const elapsed = (nowMs % windowMs) / windowMs;
  const curKey = &#96;&#36;{keyPrefix}:&#36;{cur}&#96;;
  const prevKey = &#96;&#36;{keyPrefix}:&#36;{cur - 1}&#96;;
  const ttlSec = Math.ceil(windowMs / 500);

  const res = await redis.multi()
    .incr(curKey)
    .call('EXPIRE', curKey, String(ttlSec), 'NX')
    .get(prevKey)
    .exec();

  const count = res[0][1];
  const prev = Number(res[2][1] || 0);
  const weighted = count + prev * (1 - elapsed);
  return {
    allowed: weighted &lt;= limit,
    weighted,
    count,
    prev,
    remaining: Math.max(0, Math.floor(limit - weighted)),
  };
}

export async function slidingWindowLogLua(redis, key, limit, windowMs, nowMs, reqId) {
  const [ok, used] = await redis.eval(
    SLIDING_LOG_LUA,
    1,
    key,
    String(nowMs),
    String(windowMs),
    String(limit),
    &#96;&#36;{nowMs}-&#36;{reqId}&#96;
  );
  return { allowed: ok === 1, used: Number(used), remaining: Math.max(0, limit - Number(used)) };
}

export async function tokenBucketLua(redis, key, ratePerSec, capacity, cost, nowMs) {
  const [ok, remainingStr, retryAfterMs] = await redis.eval(
    TOKEN_BUCKET_LUA,
    1,
    key,
    String(ratePerSec),
    String(capacity),
    String(cost),
    String(nowMs)
  );
  return {
    allowed: ok === 1,
    remaining: Number(remainingStr),
    retryAfterMs: Number(retryAfterMs),
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Algo 1: Atomic INCR-first Fixed Window (limit=20, 40 concurrent) ===');
    const a1 = await Promise.all(
      Array.from({ length: 40 }, () =&gt; fixedWindowAtomic(redis, 'rl:fw:u:SE18042:/api/rooms', 20, 60, 100 * 60_000))
    );
    console.log(&#96;Limit=20 | Allowed=&#36;{a1.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a1.filter((x) =&gt; !x.allowed).length}&#96;);

    console.log('&#92;n=== Algo 2: Weighted Sliding Window Approx (kills 2x boundary burst) ===');
    let w1Allowed = 0;
    for (let i = 0; i &lt; 10; i++) {
      const r = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 100 * 60_000 + 59_900);
      if (r.allowed) w1Allowed++;
    }
    const crossCheck = await slidingWindowApprox(redis, 'rl:swa:u:bot1:/api/rooms', 10, 60_000, 101 * 60_000 + 100);
    console.log(&#96;Window 100 (59.9s) allowed=&#36;{w1Allowed}/10 | Window 101 (60.1s) first req allowed=&#36;{crossCheck.allowed} weighted=&#36;{crossCheck.weighted.toFixed(2)}&#96;);

    console.log('&#92;n=== Algo 3: Exact Sliding Window Log via Lua (login limit=5/60s, 30 concurrent) ===');
    const baseNow = 1_796_540_000_000;
    const a3 = await Promise.all(
      Array.from({ length: 30 }, (_, i) =&gt;
        slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + i, &#96;req-&#36;{i}&#96;)
      )
    );
    const afterExpiry = await slidingWindowLogLua(redis, 'rl:log:ip:203.0.113.10:/api/auth/login', 5, 60_000, baseNow + 60_100, 'req-after');
    console.log(&#96;Limit=5 | Concurrent Allowed=&#36;{a3.filter((x) =&gt; x.allowed).length} Rejected=&#36;{a3.filter((x) =&gt; !x.allowed).length} | After 60.1s allowed=&#36;{afterExpiry.allowed} used=&#36;{afterExpiry.used}&#96;);

    console.log('&#92;n=== Algo 4: Token Bucket via Lua (cap=5, rate=2/s, burst + Retry-After) ===');
    const tbKey = 'rl:tb:u:SE18042:/api/ai/ask';
    const burst = [];
    for (let i = 0; i &lt; 7; i++) {
      burst.push(await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_000));
    }
    const denied6 = burst[5];
    const afterRefill = await tokenBucketLua(redis, tbKey, 2, 5, 1, 10_600);
    console.log(&#96;7 burst reqs at t=0: allowed=&#36;{burst.filter((x) =&gt; x.allowed).length} rejected=&#36;{burst.filter((x) =&gt; !x.allowed).length}&#96;);
    console.log(&#96;Req #6 denied: retryAfterMs=&#36;{denied6.retryAfterMs} remaining=&#36;{denied6.remaining.toFixed(2)}&#96;);
    console.log(&#96;After +600ms refill (rate=2/s -&gt; +1.2 tokens): allowed=&#36;{afterRefill.allowed} remaining=&#36;{afterRefill.remaining.toFixed(2)}&#96;);

    console.log('&#92;n=== Part E: Scoped keys (no NAT/route starvation) &amp; RateLimit-* headers ===');
    const kHealth = buildRateLimitKey({ userId: 'SE18042', ip: '203.0.113.10', route: '/api/health' });
    const kAiOther = buildRateLimitKey({ userId: 'SE18099', ip: '203.0.113.10', route: '/api/ai/ask' });
    const kAnonLogin = buildRateLimitKey({ userId: null, ip: '203.0.113.10', route: '/api/auth/login' });
    for (let i = 0; i &lt; 10; i++) await fixedWindowAtomic(redis, kHealth, 10, 60, 200 * 60_000);
    const otherUserRes = await fixedWindowAtomic(redis, kAiOther, 10, 60, 200 * 60_000 + 500);
    console.log(&#96;Keys: health=&#36;{kHealth} | ai=&#36;{kAiOther} | anon=&#36;{kAnonLogin}&#96;);
    console.log(&#96;Student B /api/ai/ask allowed=&#36;{otherUserRes.allowed} remaining=&#36;{otherUserRes.remaining}&#96;);
    console.log('429 Headers:', JSON.stringify(formatRateLimitHeaders({
      limit: 5,
      remaining: 0,
      resetSec: 1,
      allowed: false,
      retryAfterSec: Math.ceil(denied6.retryAfterMs / 1000),
    })));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>6. Lời giải Nhiệm vụ 6 — <code>06-mystery-pr-audit-fixed.mjs</code>:</strong> Có hai lỗi ẩn nằm gọn trong <code>allowBookingPr</code>:</p>
<ul>
  <li><strong>Lỗi ẩn #1 (Dòng <code>L3–L4</code>):</strong> Lệnh <code>EXPIRE</code> được đặt ngay sau <code>GET</code> khi <code>current === 0</code> — tức <em>trước</em> khi <code>INCR</code> ở dòng <code>L7</code> kịp tạo khoá! Redis âm thầm trả <code>0</code> (không làm gì cả) khi gọi <code>EXPIRE</code> trên khoá chưa tồn tại, nên <code>L7</code> tạo ra một khoá bất tử có <code>TTL = -1</code>. Một khi sinh viên đặt đủ 5 lượt, họ bị khoá vĩnh viễn cho tới khi có người xoá tay trên Redis.</li>
  <li><strong>Lỗi ẩn #2 (Dòng <code>L2, L5, L7</code>):</strong> Cuộc đua kiểm-rồi-tăng kinh điển: 20 yêu cầu song song cùng đọc <code>current = 0</code> ở <code>L2</code>, cùng qua cửa <code>L5</code>, rồi cùng gọi <code>INCR</code> ở <code>L7</code> — để lọt hẳn <code>20/20</code> yêu cầu qua mức trần <code>5</code>.</li>
  <li><strong>Cách sửa:</strong> Thay toàn bộ chuỗi <code>GET</code> + <code>EXPIRE</code> rẽ nhánh + <code>INCR</code> bằng một khối nguyên tử <code>multi().incr(key).call('EXPIRE', key, String(windowSec), 'NX').exec()</code> để <code>INCR</code> tạo/tăng trước và <code>EXPIRE … NX</code> gắn TTL đúng một lần mà không làm trượt cửa sổ đang chạy.</li>
</ul>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 06-mystery-pr-audit-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export async function allowBookingPr(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;                     <span class="tok-comment">// L1</span>
  const current = Number(await redis.get(key)) || 0;         <span class="tok-comment">// L2  &lt;-- Lỗi 2: GET trước INCR (cuộc đua kiểm-rồi-tăng)</span>
  if (current === 0) {                                       <span class="tok-comment">// L3  &lt;-- Lỗi 1: chạy TRƯỚC khi khoá kịp tồn tại!</span>
    await redis.expire(key, windowSec);                      <span class="tok-comment">// L4  &lt;-- EXPIRE trả 0 (vô tác dụng) trên khoá rỗng -&gt; TTL mãi -1</span>
  }
  if (current &gt;= limit) {                                    <span class="tok-comment">// L5  &lt;-- Lỗi 2: các yêu cầu đồng thời đều vượt qua current &lt; limit</span>
    return { allowed: false, count: current };               <span class="tok-comment">// L6</span>
  }
  const next = await redis.incr(key);                        <span class="tok-comment">// L7  &lt;-- Tạo khoá KHÔNG TTL; lọt vượt trần dưới tải song song</span>
  return { allowed: true, count: next };                     <span class="tok-comment">// L8</span>
}

export async function allowBookingFixed(redis, studentId, limit = 5, windowSec = 60) {
  const key = &#96;rl:booking:&#36;{studentId}&#96;;
  const res = await redis.multi()
    .incr(key)
    .call('EXPIRE', key, String(windowSec), 'NX')
    .exec();
  const count = res[0][1];
  return {
    allowed: count &lt;= limit,
    count,
    remaining: Math.max(0, limit - count),
  };
}

async function runProbes(redis, label, fn) {
  await redis.flushdb();
  console.log(&#96;=== &#36;{label} ===&#96;);

  const first = await fn(redis, 'SE18042', 5, 60);
  const ttlAfter1 = await redis.ttl('rl:booking:SE18042');
  for (let i = 0; i &lt; 5; i++) await fn(redis, 'SE18042', 5, 60);
  const ttlAfter6 = await redis.ttl('rl:booking:SE18042');
  const ks = (await redis.info('keyspace')).split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('db0:')) ?? '';
  console.log(&#96;Probe A (lifecycle): first=&#36;{JSON.stringify(first)} | ttlAfter1=&#36;{ttlAfter1}s ttlAfter6=&#36;{ttlAfter6}s | &#36;{ks}&#96;);

  const burst = await Promise.all(
    Array.from({ length: 20 }, () =&gt; fn(redis, 'SE18099', 5, 60))
  );
  const allowed = burst.filter((r) =&gt; r.allowed).length;
  const rejected = burst.length - allowed;
  const burstTtl = await redis.ttl('rl:booking:SE18099');
  console.log(&#96;Probe B (20 concurrent, limit=5): allowed=&#36;{allowed} rejected=&#36;{rejected} | ttl=&#36;{burstTtl}s&#96;);
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await runProbes(redis, 'Audit of Mystery PR (allowBookingPr)', allowBookingPr);
    console.log('');
    await runProbes(redis, 'Verification after Fix (allowBookingFixed)', allowBookingFixed);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<div class="out">=== Audit of Mystery PR (allowBookingPr) ===
Probe A (lifecycle): first={"allowed":true,"count":1} | ttlAfter1=-1s ttlAfter6=-1s | db0:keys=1,expires=0,avg_ttl=0,subexpiry=0
Probe B (20 concurrent, limit=5): allowed=20 rejected=0 | ttl=-1s

=== Verification after Fix (allowBookingFixed) ===
Probe A (lifecycle): first={"allowed":true,"count":1,"remaining":4} | ttlAfter1=60s ttlAfter6=60s | db0:keys=1,expires=1,avg_ttl=0,subexpiry=0
Probe B (20 concurrent, limit=5): allowed=5 rejected=15 | ttl=60s</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Gộp ô phút thành tổng ngày lúc nửa đêm mà không phình khoá:</strong> Mở rộng Nhiệm vụ 2 bằng một script gộp chạy <code>SCAN</code> trên <code>views:room:A101:m:*</code>, cộng dồn toàn bộ các ô phút của hôm qua vào đúng một khoá ngày <code>views:room:A101:d:2026-12-05</code> (hoặc một Hash ngày bằng <code>HINCRBY</code>), rồi xoá sạch các ô phút cũ bằng <code>UNLINK</code> theo mẻ. <strong>Đạt khi:</strong> 60 ô phút gộp gọn thành 1 khoá có tổng đúng bằng tổng 60 ô và không còn ô phút nào sót lại.</li>
  <li><strong>Tìm chính xác "ai mới đến hôm nay" và "ai vừa rời đi" chỉ bằng <code>BITOP</code>:</strong> Dùng <code>active:day2</code> và <code>active:day3</code> ở Nhiệm vụ 3 để tính hai bitmap mới mà không chạm CSDL: (a) sinh viên xuất hiện ngày 3 nhưng KHÔNG có mặt ngày 2, và (b) sinh viên xuất hiện ngày 2 nhưng KHÔNG có mặt ngày 3 (gợi ý: kết hợp <code>BITOP NOT</code> với <code>BITOP AND</code>, hoặc <code>BITOP XOR</code> với <code>BITOP AND</code>). <strong>Đạt khi:</strong> script in ra đúng số lượng cả hai nhóm và gắn TTL cho mọi bitmap tạm trung gian.</li>
  <li><strong>Gáo token đa chi phí cho trợ lý AI + <code>EVALSHA</code>:</strong> Nâng cấp <code>tokenBucketLua</code> ở Nhiệm vụ 5 sao cho câu hỏi chữ nhẹ tốn <code>cost = 1</code> token còn câu hỏi kèm ảnh tốn <code>cost = 4</code> token, đồng thời nạp sẵn script bằng <code>SCRIPT LOAD</code> và gọi bằng <code>EVALSHA</code> (có nhánh dự phòng <code>NOSCRIPT</code>, làm quen trước <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>). <strong>Đạt khi:</strong> gáo <code>cap = 5</code> cho qua 1 câu ảnh (<code>cost = 4</code>) + 1 câu chữ (<code>cost = 1</code>), chặn câu ảnh thứ hai kèm <code>retryAfterMs</code> chính xác, và chạy qua <code>EVALSHA</code> không gửi lại mã nguồn Lua mỗi lượt.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Mọi nhiệm vụ trong bài lab này đều là các ticket thật hằng ngày của lập trình viên backend ở công ty outsourcing lẫn công ty sản phẩm: duyệt PR có bạn lưu tệp PDF/JSON vài megabyte vào Redis, điều tra số lượt xem bị hụt trên bảng thống kê, chọn giữa Set / Bitmap / HyperLogLog cho báo cáo DAU/MAU trên VPS ít RAM, và dựng lớp giới hạn tần suất dùng chung qua nhiều instance Express/Spring Boot mà không khoá oan cả văn phòng sau NAT.</p>
<ul>
  <li><strong>Câu phỏng vấn 1 — "Một lập trình viên cache danh mục sản phẩm JSON 3 MB trong chuỗi Redis và sửa giá một món bằng cách <code>GET</code> &rarr; <code>JSON.parse</code> &rarr; sửa &rarr; <code>SET</code>. Thiết kế này có ba vấn đề gì?"</strong><br>
  <em>Trả lời mẫu:</em> Thứ nhất, mỗi lần đọc chuỗi 3 MB là Redis phải chép 3 MB ngay trên luồng thực thi duy nhất, kéo độ trễ của mọi client khác tăng vọt (tệp lớn phải đặt ở object storage/CDN hoặc tách nhỏ). Thứ hai, truyền 3 MB hai chiều qua mạng chỉ để đổi 8 byte cực kỳ lãng phí băng thông và CPU. Thứ ba, đọc-sửa-ghi trong ứng dụng tạo cuộc đua mất cập nhật âm thầm khi hai request chạy đồng thời; sửa từng trường phải dùng Hash (<code>HSET</code>) hoặc cập nhật ở CSDL kèm cache mục tiêu.</li>
  <li><strong>Câu phỏng vấn 2 — "Hệ thống cần đếm người dùng hoạt động theo ngày/tháng (DAU/MAU) cho 1 triệu người dùng. Hãy so sánh Redis Set, Bitmap và HyperLogLog."</strong><br>
  <em>Trả lời mẫu:</em> Set cho số đếm chính xác, kiểm thành viên (<code>SISMEMBER</code>) và lấy được danh sách, nhưng tốn ~42 MB/ngày. Bitmap cũng cho số đếm chính xác, kiểm thành viên (<code>GETBIT</code>) và tính giữ chân/MAU bằng <code>BITOP AND/OR/XOR</code> chỉ trong ~125 KB/ngày (nhỏ hơn ~335 lần), <em>với điều kiện</em> ID người dùng là số nguyên dày đặc từ 0 (ID thưa/Snowflake sẽ gây cú cấp phát RAM thảm hoạ). HyperLogLog nhận mọi loại ID (UUID, email, IP) trong 12 KB cố định (nhỏ hơn Set ~3.400 lần) với phép hợp đa khoá <code>PFCOUNT</code> miễn phí, đổi lại có sai số chuẩn ~0,81% và bỏ hoàn toàn kiểm thành viên lẫn xoá — nên cấm dùng cho hoá đơn hoặc con số đứng cạnh danh sách.</li>
  <li><strong>Câu phỏng vấn 3 — "So sánh bốn thuật toán giới hạn tần suất trên Redis và giải thích vì sao <code>GET</code>-rồi-<code>INCR</code> hỏng khi có tải?"</strong><br>
  <em>Trả lời mẫu:</em> <code>GET</code>-rồi-<code>INCR</code> dính cuộc đua kiểm-rồi-làm: nhiều yêu cầu đồng thời cùng đọc ra <code>limit - 1</code> rồi cùng đi qua. Luôn lấy chính <code>INCR</code> làm phép kiểm (Cửa sổ cố định nguyên tử: 2 lệnh, đơn giản, nhưng cho lọt gấp đôi ở ranh giới). Cửa sổ trượt xấp xỉ giữ hai bộ đếm và đánh trọng số ô trước theo <code>1 - elapsed</code> — dập cú bùng nổ 2&times; với bộ nhớ hằng số, là mặc định thực dụng nhất trên production. Nhật ký cửa sổ trượt (Sorted Set + Lua) chính xác 100% nhưng tốn <code>O(limit)</code> RAM mỗi khách, hợp cho đăng nhập/AI đắt tiền. Gáo token (Hash + Lua) tốn bộ nhớ hằng số, cố ý cho bùng nổ ngắn trong sức chứa <code>capacity</code>, và trả chính xác <code>Retry-After</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">int / embstr / raw (ba mã hoá chuỗi)</span><span class="v">Ba cách Redis lưu chuỗi bên trong; 44 byte là trần của <code>embstr</code>, và mọi phép sửa đổi đều nâng vĩnh viễn lên <code>raw</code>.</span></div>
  <div class="kv"><span class="k">SDS over-allocation (cấp phát dư SDS)</span><span class="v">Redis nhân đôi dung lượng bộ đệm chuỗi khi <code>APPEND</code> (tới bước 1 MB) để nối khấu hao <code>O(1)</code>, tốn tới ~2&times; RAM tới khi ghi lại bằng <code>SET</code>.</span></div>
  <div class="kv"><span class="k">EXPIRE … NX (đặt TTL chỉ khi chưa có)</span><span class="v">Tuỳ chọn Redis 7.0+ giúp gọi kèm <code>INCR</code> ở mọi lượt tăng mà không trượt hạn cũ, tự vá mọi khoá bị mất TTL.</span></div>
  <div class="kv"><span class="k">Dense vs Sparse IDs (ID dày đặc so với ID thưa)</span><span class="v">Bitmap tốn RAM theo vị trí bit lớn nhất; ID dày đặc từ 0 chỉ tốn ~125 KB cho 1 triệu người, còn ID thưa gây cú cấp phát chặn khổng lồ.</span></div>
  <div class="kv"><span class="k">BITCOUNT … BIT / BITPOS / BITFIELD</span><span class="v">Đếm theo dải bit tường minh (7.0+), tìm bit 0/1 đầu tiên để cấp chỗ trống, và mảng số nguyên đóng gói hỗ trợ chế độ tràn <code>SAT</code>/<code>FAIL</code>.</span></div>
  <div class="kv"><span class="k">HyperLogLog (thưa &rarr; dày)</span><span class="v">Bộ ước lượng số phần tử duy nhất (~0,81% sai số chuẩn) khởi đầu ~27 byte dạng thưa và tối đa 12.304 byte dạng dày, hợp nhiều khoá miễn phí bằng <code>PFCOUNT</code>.</span></div>
  <div class="kv"><span class="k">Weighted Sliding Window (cửa sổ trượt xấp xỉ)</span><span class="v">Mặc định thực dụng cho giới hạn tần suất: hai bộ đếm cộng <code>prev * (1 - elapsed)</code> dập cú bùng nổ 2&times; ở ranh giới trong RAM hằng số.</span></div>
  <div class="kv"><span class="k">Token Bucket (gáo token bằng Lua)</span><span class="v">Bộ giới hạn dùng Hash + Lua tốn RAM hằng số, nạp lười theo thời gian, cho phép bùng nổ có chủ đích và tính chính xác <code>Retry-After</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một chuỗi Redis giấu ba kiểu mã hoá (<code>int</code>, <code>embstr</code> &le; 44 B, <code>raw</code> &gt; 44 B); luôn chặn vị trí <code>SETRANGE</code>, nén lại chuỗi dựng bằng <code>APPEND</code>, chuyển cập nhật một phần JSON sang Hash, và cất tệp vài megabyte trên object storage (như Cloudflare R2).</li>
  <li><code>INCR</code> nguyên tử triệt tiêu cuộc đua đọc-sửa-ghi; luôn lưu tiền theo số nguyên đơn vị nhỏ nhất thay cho <code>INCRBYFLOAT</code>; và gắn <code>EXPIRE … NX</code> cạnh mọi <code>INCR</code> theo ô thời gian để không bao giờ rò khoá bất tử.</li>
  <li>Bitmap tiết kiệm &gt;300 lần RAM so với Set nhưng CHỈ với ID nguyên dày đặc — luôn chặn trần vị trí, truyền rõ cờ <code>BIT</code> cho <code>BITCOUNT</code>, và chạy các lệnh <code>BITOP</code> nặng theo lịch.</li>
  <li>HyperLogLog đếm mọi loại ID duy nhất (UUID, IP) trong 12 KB với sai số chuẩn ~0,81% và phép hợp nhiều khoá miễn phí, nhưng tuyệt đối không dùng cho hoá đơn, danh sách hiển thị, kiểm thành viên hay phép xoá.</li>
  <li>Lấy chính <code>INCR</code> làm phép kiểm (cấm <code>GET</code>-rồi-<code>INCR</code>), chọn Cửa sổ trượt xấp xỉ làm mặc định, dùng Nhật ký trượt Lua hoặc Gáo token Lua cho tuyến đăng nhập/AI, tách khoá theo người dùng + tuyến, và trả chuẩn bộ header <code>RateLimit-*</code> cùng <code>Retry-After</code>.</li>
  <li>Đọc sâu thêm: <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 — Chọn đúng cấu trúc dữ liệu Redis</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Giới hạn tần suất &amp; khoá nguyên tử</a> · <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Xô token, header RateLimit &amp; bẫy proxy</a> · <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4 — Dùng chung rate limit giữa nhiều instance</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức các câu lệnh Redis</span><span class="lc-sub">Tra cứu đầy đủ tuỳ chọn SET, GETRANGE/SETRANGE/APPEND, họ INCR, SETBIT/BITCOUNT/BITPOS/BITFIELD/BITOP, PFADD/PFCOUNT/PFMERGE và EVAL.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn kiểu dữ liệu Redis</span><span class="lc-sub">Giải thích chính thức về Strings, Bitmaps, Bitfields và HyperLogLog cùng giới hạn bộ nhớ và sai số chuẩn.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ioredis</span><span class="lc-sub">Cách đọc mảng kết quả [err, val] của multi()/pipeline(), gọi lệnh cờ mới bằng call(), và chạy script Lua bằng eval().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tham khảo performance.now() để đo độ trễ mili giây chính xác và Promise.all() để tạo tải đồng thời kiểm thử.</span></span>
</a>
</div>
`,
};
