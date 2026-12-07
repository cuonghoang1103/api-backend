/**
 * redis — 🧪 Lab 2 — Designing LabFlow's keyspace, TTL, SCAN & keyspace notifications / 🧪 Lab 2 — Thiết kế khoá, sửa rò TTL, SCAN/UNLINK và thông báo cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-2.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-2/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 2 — Designing LabFlow's keyspace, TTL, SCAN & keyspace notifications|||🧪 Lab 2 — Thiết kế khoá, sửa rò TTL, SCAN/UNLINK và thông báo cho LabFlow",
  slug: "rd-lab-2",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 sự cố thực chiến chương 2 trên Redis thật và ioredis: thiết kế tên khoá chống WRONGTYPE và tấn công rò RAM, vá lỗi SET xoá TTL và dùng HEXPIRE 7.4, sửa SCAN/UNLINK và bật lazyfree-*, chống mất sự kiện keyspace notification, gỡ lỗi SELECT leak cùng DUMP/RESTORE, và điều tra RAM bằng OBJECT/--bigkeys/--memkeys.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lab 2 · Key design, TTL, SCAN/UNLINK, Keyspace Notifications &amp; Forensics</span>
<h2>Tame LabFlow's runaway Redis keyspace before RAM hits 100%</h2>
<p class="lead">Two weeks after LabFlow's beta launch, Redis memory keeps climbing every night with no drop, search queries spawn giant immortal keys, a stale-cache cleanup script freezes the API while leaving 100% of stale keys behind, equipment-hold expirations vanish during deploys, and a shared client silently writes room data into the wrong database. In this lab you reproduce every failure on a real local Redis server and fix the keyspace end to end.</p>

<h3>🎬 Scenario</h3>
<p>After you rescued LabFlow's execution model and client lifecycle in <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, the team opened LabFlow (the SWP391 lab-room booking and IoT equipment lending platform) for campus beta testing on a single 6 GB VPS running Docker Compose. Ten days in, the 2:00 AM monitoring alert wakes you up with five connected symptoms:</p>
<ul>
  <li><strong>Crashes &amp; unbounded search keys:</strong> Two teammates both wrote to <code>labflow:room:A101</code> (one storing JSON strings, one storing a hash), triggering <code>WRONGTYPE</code> errors; meanwhile, a search crawler hitting <code>GET /api/search?q=…</code> created thousands of 400-byte keys with no TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Lesson 2.1</a>).</li>
  <li><strong>Immortal student sessions:</strong> RAM rises smoothly every day. In <code>INFO keyspace</code>, <code>keys</code> climbs while <code>expires</code> falls behind — every session refresh runs a plain <code>SET</code> that wipes the TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>).</li>
  <li><strong>Broken cleanup &amp; API freeze:</strong> A cron script meant to purge <code>cache:v1:*</code> stops after the first empty <code>SCAN</code> batch, and deleting a 500,000-member telemetry set with <code>DEL</code> stalls healthchecks on the single thread (<a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Lesson 2.3</a>).</li>
  <li><strong>Vanishing hold releases:</strong> Equipment holds use keyspace notifications, but first nothing fired at all (misconfigured flag <code>x</code>), and once fixed, holds still stayed locked forever whenever a container restarted during deploy (<a href="/courses/redis/learn?lessonSlug=rd-2-4-thong-bao">Lesson 2.4</a>).</li>
  <li><strong>Cross-database ghosting &amp; mystery RAM hogs:</strong> A reporting helper ran <code>SELECT 3</code> on the shared client and never switched back, stranding room updates in <code>db3</code>; meanwhile nobody knows which keys are eating megabytes of RAM (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Lesson 2.5</a>).</li>
</ul>
<p><strong>Estimated time:</strong> 75–105 minutes. This lab drills all five lessons of Chapter 2: <a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">2.1 Key naming</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">2.2 How expiration really works</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">2.3 Safe SCAN &amp; UNLINK</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-4-thong-bao">2.4 Keyspace notifications</a>, and <a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">2.5 Numbered databases &amp; key commands</a>.</p>

<div class="callout ok"><p><strong>Everyday analogy — the kitchen fridge next to the stove.</strong> Think of Redis as a small fridge next to your kitchen stove: fast to grab from, limited in space, and cleared if power cuts. <strong>Key prefixes</strong> are shelf labels (<code>cache:</code> = leftovers you can throw out at 3 AM; <code>session:</code> = active dinner boxes). <strong>TTL</strong> is the expiry date printed on each box — an expired box does not teleport into the trash at midnight; it gets thrown away when someone opens it (<em>lazy expiration</em>) or when the cook randomly checks 20 boxes ten times a second (<em>active expiration</em>). <strong>Keyspace notifications</strong> are a kitchen loudspeaker calling out tossed boxes — if you take your headphones off during a deploy, you miss the announcement forever. And <strong>numbered databases</strong> (<code>SELECT 0..15</code>) are 16 drawers sharing the same fridge power and total capacity — stuffing drawer 3 still pushes food out of drawer 0.</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> cuongthai.com runs Cloudflare &rarr; nginx &rarr; Docker Compose on a single 6 GB RAM VPS (Next.js + Express + PostgreSQL + Redis). On a 6 GB host shared with PostgreSQL, an unversioned keyspace or a session TTL leak does not just hurt Redis — it starves the whole VPS. And just like cuongthai.com's 10/10/2026 lesson (never mix dev/test traffic with production storage — enforce strict isolation), trying to separate apps or environments with <code>SELECT 3</code> on a shared Redis instance gives a false sense of isolation while sharing one thread, one memory cap, and one AOF.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Naming schema</span><span class="lz-v"><code>cache:v2:…</code> (disposable + versioned), <code>room:&lt;id&gt;:meta</code> (shape-safe), <code>cache:v2:search:&lt;sha256_16&gt;</code> (bounded + TTL)</span></div>
  <div class="lz-layer"><span class="lz-k">TTL &amp; Lifecycle</span><span class="lz-v"><code>KEEPTTL</code> / <code>EX</code> / <code>EXPIRE GT</code> / <code>EXAT</code> + Redis 7.4 <code>HEXPIRE</code> (<code>listpackex</code>) + active/lazy expiration</span></div>
  <div class="lz-layer"><span class="lz-k">Safe Operations</span><span class="lz-v"><code>SCAN</code> cursor loop (stop only at <code>"0"</code>) + chunked <code>UNLINK</code> + 4 <code>lazyfree-lazy-*</code> flags + <code>FLUSHDB ASYNC</code></span></div>
  <div class="lz-layer"><span class="lz-k">Events &amp; Sweep</span><span class="lz-v"><code>notify-keyspace-events Ex</code> fast hint + fallback <code>SCAN</code> sweeper for deploy outages</span></div>
  <div class="lz-layer"><span class="lz-k">Migration &amp; Audit</span><span class="lz-v"><code>db0</code> prefixes only + <code>COPY</code>/<code>RENAME</code>/<code>DUMP</code>/<code>RESTORE</code> (CRC64) + <code>OBJECT</code>/<code>MEMORY USAGE</code>/<code>--memkeys</code></span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can say:</p>
<ul>
  <li>I can design a production Redis key schema (disposable prefixes, versioned caches, hashed user inputs with mandatory TTL) that prevents <code>WRONGTYPE</code> collisions and memory-exhaustion fuzzing attacks.</li>
  <li>I can diagnose a silent TTL memory leak from <code>INFO keyspace</code> (<code>keys</code> vs <code>expires</code>), pick the right TTL command (<code>KEEPTTL</code>, <code>EX</code>, <code>EXPIRE GT</code>, <code>EXAT</code>, or Redis 7.4 <code>HEXPIRE</code>), and explain why active expiration drains bulk keys over multiple ticks.</li>
  <li>I can write a bug-free <code>SCAN</code> + chunked <code>UNLINK</code> loop that survives empty batches, use <code>HSCAN … NOVALUES</code>, measure <code>DEL</code> vs <code>UNLINK</code> latency stalls, and enable all four <code>lazyfree-lazy-*</code> flags.</li>
  <li>I can configure minimal <code>notify-keyspace-events</code> flags (<code>Ex</code>), prove why <code>expired</code> arrives late and drops during disconnects, and pair notifications with a <code>SCAN</code> reconciliation sweeper.</li>
  <li>I can explain why numbered databases (<code>SELECT</code>) break shared clients and Redis Cluster, move keys across servers with <code>DUMP</code>/<code>RESTORE</code> (verified by CRC64) and <code>MIGRATE</code>, and hunt memory hogs safely with <code>OBJECT</code>, <code>MEMORY USAGE</code>, <code>--bigkeys</code>, and <code>--memkeys</code>.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All three buggy incident scripts (<code>02-ttl-buggy.mjs</code>, <code>03-scan-unlink-buggy.mjs</code>, <code>04-keyspace-notify-buggy.mjs</code>) clearly reproduce the broken production behavior; all six solution scripts exit with code 0 against your local Redis; Task 1 eliminates <code>WRONGTYPE</code> and shrinks a 412-byte search key to 32 bytes with TTL; Task 2 keeps <code>keys === expires</code>, drains all 160,000 keys to <code>DBSIZE=0</code> with <code>expired_delta=160000</code>, and transitions a hash from <code>listpack</code> to <code>listpackex</code> via <code>HEXPIRE</code>; Task 3 deletes 120/120 stale keys despite <code>emptyBatches &gt;= 1</code> and makes <code>UNLINK</code> sharply lower in both <code>opMs</code> and concurrent <code>maxPingMs</code> than <code>DEL</code> on the 500k set (e.g. &le; 1/5); Task 4 recovers a hold missed during a Pub/Sub disconnect via the <code>SCAN</code> sweeper; Task 5 transfers keys with TTL intact across two servers (including <code>MIGRATE -&gt; OK</code> over <code>lab-net</code>) and proves corrupted <code>RESTORE</code> rejection; and Task 6 identifies both memory hogs using <code>--bigkeys</code> and <code>--memkeys</code> without ever calling <code>KEYS *</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (authoring benchmarks below ran on macOS arm64, Node v26.8.1, Redis 8.2.2; exact byte counts and millisecond timings will differ on your machine and on Redis 7.4), <code>redis-cli</code>, and Redis 7.4+ or 8.x (required for <code>HEXPIRE</code> and <code>HSCAN NOVALUES</code>).</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start your primary local Redis 7.4+ bound strictly to 127.0.0.1</span>
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

<span class="tok-comment"># Verify Redis version (&gt;= 7.4) and connectivity</span>
redis-cli INFO server | grep redis_version
redis-cli PING

<span class="tok-comment"># 2. Create the lab workspace and install ioredis</span>
mkdir -p lab-redis-ch2 &amp;&amp; cd lab-redis-ch2
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports &amp; outputs:</em> Every script defaults to <code>127.0.0.1:6379</code> (Task 5 also connects to a second local server on port <code>6380</code>; instructions are inside Task 5). All <code>.out</code> outputs below were captured from real runs against temporary Redis 8.2.2 instances on isolated local ports; on your machine, run <code>redis-cli</code> commands without <code>-p</code> against default port <code>6379</code>.</p>

<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch2/
├── package.json                  ("type": "module", dependency: "ioredis")
├── 01-keyspace-audit.mjs         (Task 1 starter — TODOs for key schema &amp; overhead)
├── 02-ttl-buggy.mjs              (Task 2 incident code — reproduces silent SET TTL leak)
├── 02-ttl-and-hexpire.mjs        (Task 2 starter skeleton — TODOs for KEEPTTL, EXAT drain, HEXPIRE)
├── 03-scan-unlink-buggy.mjs      (Task 3 incident code — broken SCAN + blocking DEL)
├── 03-scan-unlink-fixed.mjs      (Task 3 starter skeleton — TODOs for SCAN cursor, UNLINK, lazyfree-*)
├── 04-keyspace-notify-buggy.mjs  (Task 4 incident code — flag "x" + deploy drop)
├── 04-keyspace-notify-fixed.mjs  (Task 4 starter skeleton — TODOs for Ex hint + SCAN sweeper)
├── 05-db-select-and-migrate.mjs  (Task 5 starter — SELECT leak, COPY/RENAME, DUMP/RESTORE)
└── 06-keyspace-forensics.mjs     (Task 6 starter — OBJECT, MEMORY USAGE, --bigkeys/--memkeys)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch2/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-2 starter kit (9 starter files)
# Run this inside the lab-redis-ch2/ folder you created above

cat &gt; 01-keyspace-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/01-keyspace-audit.mjs
// Nhiệm vụ 1 (Khởi đầu): Thiết kế tên khoá, sửa WRONGTYPE, băm đầu vào tìm kiếm, đo chi phí bộ nhớ mỗi khoá.
import { createHash } from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const CACHE_VERSION = 'v2';

export function roomCacheKey(roomId) {
  // TODO 1: trả về tiền tố vứt-được có phiên bản và hình dạng, vd: cache:v2:room:&lt;roomId&gt;:json
  throw new Error('TODO 1: implement roomCacheKey');
}

export function roomMetaKey(roomId) {
  // TODO 2: trả về khoá riêng cho hash metadata của phòng, vd: room:&lt;roomId&gt;:meta
  throw new Error('TODO 2: implement roomMetaKey');
}

export function searchCacheKey(rawQuery) {
  // TODO 3: băm rawQuery bằng SHA-256, cắt 16 ký tự hex, trả về cache:v2:search:&lt;hash16&gt;
  throw new Error('TODO 3: implement searchCacheKey');
}

async function measureBulkOverhead(redis, prefix, count) {
  await redis.flushdb();
  const baseInfo = await redis.info('memory');
  const baseMem = Number(baseInfo.match(/used_memory:(&#92;d+)/)[1]);

  // Nạp theo lô 2.000 lệnh bằng pipeline (Bài 1.4)
  const BATCH = 2000;
  for (let start = 1; start &lt;= count; start += BATCH) {
    const pipe = redis.pipeline();
    const end = Math.min(start + BATCH - 1, count);
    for (let i = start; i &lt;= end; i++) {
      pipe.set(&#96;&#36;{prefix}&#36;{i}&#96;, '1');
    }
    await pipe.exec();
  }

  const afterInfo = await redis.info('memory');
  const afterMem = Number(afterInfo.match(/used_memory:(&#92;d+)/)[1]);
  const singleUsage = await redis.call('MEMORY', 'USAGE', &#96;&#36;{prefix}1&#96;);
  return {
    baseMem,
    afterMem,
    deltaBytes: afterMem - baseMem,
    bytesPerKey: Number(((afterMem - baseMem) / count).toFixed(1)),
    singleUsage,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // Phần A: Tái hiện WRONGTYPE do 2 tính năng dùng chung tên khoá labflow:room:A101
    console.log('=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===');
    await redis.set('labflow:room:A101', JSON.stringify({ status: 'available', seats: 40 }));
    try {
      await redis.hset('labflow:room:A101', 'building', 'Alpha', 'floor', '2');
    } catch (err) {
      console.log('Collision error:', err.message);
      console.log('TYPE labflow:room:A101:', await redis.type('labflow:room:A101'));
    }

    // TODO 4: dùng roomCacheKey('A101') cho JSON (kèm EX 300) và roomMetaKey('A101') cho hash
    const cacheK = roomCacheKey('A101');
    const metaK = roomMetaKey('A101');
    await redis.set(cacheK, JSON.stringify({ status: 'available', seats: 40 }), 'EX', 300);
    await redis.hset(metaK, 'building', 'Alpha', 'floor', '2');
    console.log(&#96;Fixed: &#36;{cacheK} (type=&#36;{await redis.type(cacheK)}, ttl=&#36;{await redis.ttl(cacheK)})&#96;);
    console.log(&#96;Fixed: &#36;{metaK} (type=&#36;{await redis.type(metaK)})&#96;);

    // Phần B: Đầu vào tìm kiếm không giới hạn -&gt; băm cố định 16 hex + bắt buộc TTL
    console.log('&#92;n=== Part B: Bounded search key vs 400-byte raw key ===');
    const longQuery = 'oscilloscope 100MHz '.repeat(20).trim();
    const badKey = &#96;cache:search:&#36;{longQuery}&#96;;
    await redis.set(badKey, '["OSC-01"]');
    const badUsage = await redis.call('MEMORY', 'USAGE', badKey);

    const goodKey = searchCacheKey(longQuery);
    await redis.set(goodKey, '["OSC-01"]', 'EX', 120);
    const goodUsage = await redis.call('MEMORY', 'USAGE', goodKey);
    const goodTtl = await redis.ttl(goodKey);
    console.log(&#96;Raw key:    len=&#36;{badKey.length} bytes, MEMORY USAGE=&#36;{badUsage} bytes, TTL=&#36;{await redis.ttl(badKey)}&#96;);
    console.log(&#96;Hashed key: &#36;{goodKey} (len=&#36;{goodKey.length} bytes, MEMORY USAGE=&#36;{goodUsage} bytes, TTL=&#36;{goodTtl})&#96;);

    // Phần C: Đo chi phí cố định mỗi khoá (20.000 khoá tên ngắn vs tên dài)
    console.log('&#92;n=== Part C: Per-key memory overhead (20,000 keys) ===');
    const shortRes = await measureBulkOverhead(redis, 'u:', 20_000);
    const longRes = await measureBulkOverhead(redis, 'labflow:application:cache:room:profile:data:', 20_000);
    console.log(&#96;Short keys ("u:1"):  delta=&#36;{shortRes.deltaBytes} B (~&#36;{shortRes.bytesPerKey} B/key), MEMORY USAGE u:1=&#36;{shortRes.singleUsage} B&#96;);
    console.log(&#96;Long  keys (44+ ch): delta=&#36;{longRes.deltaBytes} B (~&#36;{longRes.bytesPerKey} B/key), MEMORY USAGE ...:1=&#36;{longRes.singleUsage} B&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-ttl-and-hexpire.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/02-ttl-and-hexpire.mjs
// Nhiệm vụ 2 (Khung khởi đầu): Sửa rò rỉ TTL (KEEPTTL / EX / EXPIRE GT / EXAT / PX / PERSIST),
// quan sát hết hạn chủ động theo thời gian, và dùng HEXPIRE/HTTL/HPERSIST (Redis 7.4+).
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function refreshSessionKeepTtl(redis, studentId) {
  // TODO 1a: đọc session:&lt;studentId&gt;, cập nhật lastSeen, ghi lại bằng SET ... KEEPTTL
  throw new Error('TODO 1a: implement refreshSessionKeepTtl');
}

async function refreshSessionSliding(redis, studentId, windowSec = 1800) {
  // TODO 1b: đọc session:&lt;studentId&gt;, cập nhật lastSeen, ghi lại bằng SET ... EX windowSec
  throw new Error('TODO 1b: implement refreshSessionSliding');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Fixing session TTL leak &amp; TTL options ===');
    // TODO 1c: tạo 5 phiên session:SE18001..5 (EX 1200);
    //   gọi refreshSessionKeepTtl (SE18001), refreshSessionSliding (SE18002, 1800);
    //   thử EXPIRE session:SE18003 3600 GT rồi 600 GT;
    //   thử SET quota:daily:SE18001 '5' EXAT (now + 86400) + kiểm EXPIRETIME;
    //   thử SET token:otp:SE18001 '948210' PX 45000 -&gt; PTTL -&gt; PERSIST -&gt; TTL (rồi DEL trước khi in INFO keyspace).

    console.log('&#92;n=== Part B: Active expiration drain (160,000 keys expiring at same second) ===');
    // TODO 2: FLUSHDB, đọc mốc expired_keys ban đầu từ INFO stats;
    //   đặt targetExat = Math.floor(Date.now() / 1000) + 3;
    //   pipeline nạp 160.000 khoá burst:1..160000 với EXAT targetExat;
    //   sleep tới ngay sau targetExat (+50ms), rồi lặp mỗi 250ms in DBSIZE và expired_delta tới khi DBSIZE === 0.

    console.log('&#92;n=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===');
    // TODO 3: FLUSHDB, tạo hash cart:student:SE18042 với 3 trường:
    //   kit:oscilloscope='1', kit:multimeter='2', note:lab='Phong A101';
    //   đo OBJECT ENCODING trước/sau khi HEXPIRE kit:oscilloscope=30s và kit:multimeter=60s;
    //   đọc HTTL cho 4 trường [kit:oscilloscope, kit:multimeter, note:lab, missing:field];
    //   chạy HPERSIST cho kit:multimeter rồi kiểm HTTL lại;
    //   tạo hash 1 trường hold:temp:SE18042 (kit:probe='1', HEXPIRE 1), sleep 1250ms, kiểm EXISTS.
    throw new Error('TODO 1-3: implement Task 2');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-ttl-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/02-ttl-buggy.mjs
// Nhiệm vụ 2 (Mã lỗi sự cố): Tái hiện lỗi rò bộ nhớ kho phiên đăng nhập do lệnh SET trơn xoá mất TTL.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// ❌ LỖI PRODUCTION: nạp phiên, cập nhật lastSeen rồi ghi ngược bằng SET trơn -&gt; xoá sạch TTL!
async function refreshSessionBuggy(redis, studentId) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session)); // &lt;-- KHÔNG có KEEPTTL hay EX!
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // Tạo 5 phiên sinh viên có TTL 1800 giây
    for (let i = 1; i &lt;= 5; i++) {
      await redis.set(&#96;session:SE1800&#36;{i}&#96;, JSON.stringify({ user: &#96;SE1800&#36;{i}&#96;, role: 'student' }), 'EX', 1800);
    }
    const beforeKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('Before refresh:', beforeKeyspace);
    console.log('TTL session:SE18001 before:', await redis.ttl('session:SE18001'));

    // 3 sinh viên hoạt động và làm mới phiên bằng hàm lỗi
    await refreshSessionBuggy(redis, 'SE18001');
    await refreshSessionBuggy(redis, 'SE18002');
    await refreshSessionBuggy(redis, 'SE18003');

    const afterKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('After buggy refresh:', afterKeyspace);
    console.log('TTL session:SE18001 after SET:', await redis.ttl('session:SE18001'));

    // Kiểm thêm lệnh thay thế giá trị (GETSET) so với lệnh sửa tại chỗ (APPEND, INCR)
    await redis.set('labflow:token:demo', 'v1', 'EX', 100);
    await redis.getset('labflow:token:demo', 'v2');
    console.log('TTL after GETSET:', await redis.ttl('labflow:token:demo'));

    await redis.set('labflow:log:demo', 'start', 'EX', 100);
    await redis.append('labflow:log:demo', '|ok');
    console.log('TTL after APPEND:', await redis.ttl('labflow:log:demo'));

    await redis.set('labflow:hits:demo', '10', 'EX', 100);
    await redis.incr('labflow:hits:demo');
    console.log('TTL after INCR:', await redis.ttl('labflow:hits:demo'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-scan-unlink-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/03-scan-unlink-buggy.mjs
// Nhiệm vụ 3 (Mã lỗi sự cố): Tái hiện 2 lỗi thực tế:
//   Bug A: Vòng lặp SCAN dừng khi gặp mẻ rỗng -&gt; bỏ sót phần lớn cache:v1:*
//   Bug B: DEL một set 500.000 phần tử làm đông cứng luồng chính, PING từ client khác bị chặn.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    // BUG A: SCAN dừng sớm khi gặp mẻ rỗng vì MATCH lọc SAU khi lấy về
    console.log('=== Bug A: SCAN stopping on empty batch ===');
    await seedSparseKeyspace(redis);
    let cursor = '0';
    let calls = 0;
    let deleted = 0;
    while (true) {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'cache:v1:*', 'COUNT', 100);
      calls++;
      if (keys.length === 0) {
        console.log(&#96;Stopped early on call #&#36;{calls} because keys.length === 0 (cursor was "&#36;{next}")&#96;);
        break; // ❌ SAI: dừng vì mẻ rỗng thay vì cursor === '0'!
      }
      deleted += await redis.del(...keys);
      cursor = next;
      if (cursor === '0') break;
    }
    // Đếm thật còn bao nhiêu cache:v1:* bị bỏ sót
    let remaining = 0;
    let c = '0';
    do {
      const [n, ks] = await redis.scan(c, 'MATCH', 'cache:v1:*', 'COUNT', 1000);
      remaining += ks.length;
      c = n;
    } while (c !== '0');
    console.log(&#96;Buggy cleanup deleted=&#36;{deleted}, left behind=&#36;{remaining} of 120 stale keys&#96;);

    // BUG B: DEL một set 500.000 phần tử chặn luồng chính
    console.log('&#92;n=== Bug B: Blocking DEL on a 500,000-member set ===');
    await redis.flushdb();
    await redis.config('SET', 'lazyfree-lazy-user-del', 'no');
    const bigKey = 'labflow:telemetry:old-readings';
    await seedBigSet(redis, bigKey, 500_000);
    const card = await redis.scard(bigKey);
    const usage = await redis.call('MEMORY', 'USAGE', bigKey);
    console.log(&#96;Seeded &#36;{bigKey}: SCARD=&#36;{card}, MEMORY USAGE=&#36;{usage} bytes&#96;);

    let maxPingMs = 0;
    let running = true;
    const pingLoop = (async () =&gt; {
      while (running) {
        const t0 = performance.now();
        await probe.ping();
        const dt = performance.now() - t0;
        if (dt &gt; maxPingMs) maxPingMs = dt;
        await new Promise((r) =&gt; setTimeout(r, 2));
      }
    })();

    await new Promise((r) =&gt; setTimeout(r, 10));
    const tDel = performance.now();
    await redis.del(bigKey);
    const delMs = performance.now() - tDel;
    running = false;
    await pingLoop;
    console.log(&#96;DEL took=&#36;{delMs.toFixed(1)} ms | concurrent PING max stall=&#36;{maxPingMs.toFixed(1)} ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-scan-unlink-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/03-scan-unlink-fixed.mjs
// Nhiệm vụ 3 (Khung khởi đầu): Vòng lặp SCAN + UNLINK an toàn, TYPE hash, HSCAN NOVALUES,
// so găng DEL vs UNLINK trên set 500.000 phần tử, bật 4 cờ lazyfree-* và thử FLUSHDB ASYNC.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  pipe.hset('labflow:room:A101:sensors', 'temp', '24.5', 'humidity', '60', 'power_w', '310', 'door', 'closed');
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function scanAndUnlink(redis, pattern, count = 100) {
  // TODO 1: duyệt toàn bộ không gian khoá với SCAN (giữ cursor là chuỗi, KHÔNG dừng ở mẻ rỗng),
  //   đếm calls &amp; emptyBatches, khử trùng bằng Set, và chỉ gọi UNLINK khi có khoá mới.
  //   Trả về { calls, emptyBatches, uniqueFound, unlinked }.
  throw new Error('TODO 1: implement scanAndUnlink');
}

async function measureDeleteWithProbe(redis, probe, method, key) {
  // TODO 3: chạy vòng lặp probe.ping() song song (mỗi 2ms) trong lúc gọi DEL hoặc UNLINK trên key,
  //   trả về { opMs, maxPingMs }.
  throw new Error('TODO 3: implement measureDeleteWithProbe');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===');
    await seedSparseKeyspace(redis);
    // TODO 2: gọi scanAndUnlink(redis, 'cache:v1:*', 100), in kết quả &amp; DBSIZE còn lại (10001);
    //   chạy SCAN ... TYPE hash tìm labflow:room:A101:sensors;
    //   chạy HSCAN labflow:room:A101:sensors 0 COUNT 10 NOVALUES (Redis 7.4+).

    console.log('&#92;n=== Part B: DEL vs UNLINK on 500,000-member set ===');
    // TODO 3b: FLUSHDB, đặt lazyfree-lazy-user-del = no, seedBigSet 500_000 phần tử cho
    //   labflow:telemetry:old-readings, đo DEL rồi seed lại và đo UNLINK bằng measureDeleteWithProbe.

    console.log('&#92;n=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===');
    // TODO 4: bật 4 cờ lazyfree-lazy-{user-del,expire,eviction,server-del} -&gt; yes;
    //   nạp set 100_000 phần tử labflow:scratch:dump rồi đo FLUSHDB ASYNC (DBSIZE 1 -&gt; 0).
    throw new Error('TODO 1-4: implement Task 3');
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 04-keyspace-notify-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/04-keyspace-notify-buggy.mjs
// Nhiệm vụ 4 (Mã lỗi sự cố): Tái hiện 2 lỗi khi dùng Keyspace Notifications:
//   Bug A: Đặt notify-keyspace-events = "x" (thiếu E hoặc K) -&gt; không nhận được sự kiện nào!
//   Bug B: Chỉ dựa vào sự kiện expired mà không có vòng quét dự phòng -&gt; mất sự kiện khi subscriber ngắt kết nối.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    // BUG A: Cấu hình thiếu E/K -&gt; im lặng không gửi gì
    console.log('=== Bug A: notify-keyspace-events "x" (missing E or K) ===');
    await cmd.config('SET', 'notify-keyspace-events', 'x');
    console.log('CONFIG GET notify-keyspace-events:', (await cmd.config('GET', 'notify-keyspace-events'))[1]);

    const gotBugA = [];
    sub.on('message', (channel, key) =&gt; gotBugA.push({ channel, key }));
    await sub.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-01', 'SE18042', 'EX', 1);
    await sleep(1600);
    // Đọc kích hoạt hết hạn lười nếu chu kỳ chủ động chưa quét tới
    await cmd.get('hold:eq:OSC-01');
    await sleep(100);
    console.log(&#96;Events received with flag "x": &#36;{gotBugA.length}&#96;);

    // BUG B: Sửa thành "Ex" nhưng subscriber bị ngắt đúng lúc khoá hết hạn (giống lúc deploy!)
    console.log('&#92;n=== Bug B: Subscriber disconnects during deploy -&gt; missed forever ===');
    await cmd.config('SET', 'notify-keyspace-events', 'Ex');
    const gotBugB = [];
    const sub2 = cmd.duplicate();
    sub2.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub2.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-02', 'SE18042', 'EX', 1);
    // Giả lập subscriber bị ngắt khi deploy lại container backend
    sub2.disconnect();
    await sleep(1400);
    await cmd.get('hold:eq:OSC-02'); // hết hạn xảy ra khi sub2 vắng mặt

    // Subscriber mới kết nối lại sau khi deploy xong
    const sub3 = cmd.duplicate();
    sub3.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub3.subscribe('__keyevent@0__:expired');
    await sleep(300);
    console.log(&#96;Events received for OSC-02 after reconnect: &#36;{gotBugB.length} (hold leaked forever!)&#96;);
    await sub3.quit();
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([sub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 04-keyspace-notify-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/04-keyspace-notify-fixed.mjs
// Nhiệm vụ 4 (Khung khởi đầu): Phân biệt __keyspace@0__ vs __keyevent@0__, đặt cờ tối thiểu "Ex",
// đo độ trễ sự kiện expired, và ghép "thông báo làm gợi ý + vòng quét SCAN dự phòng".
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function reconcileExpiredHolds(cmd, released) {
  // TODO 4: quét toàn bộ hold:meta:* bằng SCAN; với mỗi eqId, nếu hold:eq:&lt;eqId&gt; không còn tồn tại
  //   (EXISTS === 0) thì thêm eqId vào released (nếu chưa có), đẩy vào mảng swept, và UNLINK hold:meta:&lt;eqId&gt;.
  //   Trả về mảng swept.
  throw new Error('TODO 4: implement reconcileExpiredHolds');
}

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const debugSub = cmd.duplicate();
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    console.log('=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===');
    // TODO 1: đặt notify-keyspace-events = "KEx", psubscribe('__key*@0__:*') bằng debugSub,
    //   tạo hold:demo:1 (EX 1), chờ 1300ms + GET để đảm bảo xoá vật lý, in cả 2 dòng pmessage rồi punsubscribe.

    console.log('&#92;n=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===');
    // TODO 2: chuyển notify-keyspace-events = "Ex" (in giá trị CONFIG GET trả về),
    //   đăng ký __keyevent@0__:expired trên sub (nhận hold:eq:&lt;id&gt; -&gt; ghi nhận thời điểm, thêm vào released, UNLINK hold:meta:&lt;id&gt;);
    //   tạo cặp khoá cho OSC-01: hold:meta:OSC-01 (không TTL, JSON { student: 'SE18042', expiresAt })
    //   và hold:eq:OSC-01 ('SE18042', EX 1); chờ sự kiện tới (không GET) và in độ trễ sau mốc 1000ms.

    console.log('&#92;n=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===');
    // TODO 3: tạo cặp khoá cho OSC-02 (hold:meta:OSC-02 không TTL + hold:eq:OSC-02 EX 1);
    //   gọi sub.disconnect(false) giả lập container khởi động lại 1,4 giây trong lúc OSC-02 hết hạn;
    //   in released.has('OSC-02') (phải là false), sau đó gọi reconcileExpiredHolds(cmd, released)
    //   và in danh sách sweeper cứu được + Final released holds: [OSC-01, OSC-02].
    throw new Error('TODO 1-4: implement Task 4');
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([debugSub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 05-db-select-and-migrate.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/05-db-select-and-migrate.mjs
// Nhiệm vụ 5 (Khởi đầu): Tái hiện rò rỉ trạng thái SELECT trên client dùng chung,
// thực hành COPY / RENAMENX / RENAME giữ TTL, và DUMP / RESTORE có kiểm tra CRC64 sang Redis thứ hai.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TARGET_PORT = Number(process.env.REDIS_TARGET_PORT ?? 6380);
const MIGRATE_HOST = process.env.MIGRATE_HOST ?? '127.0.0.1';
const MIGRATE_PORT = Number(process.env.MIGRATE_PORT ?? TARGET_PORT);

async function main() {
  const shared = new Redis({ host: '127.0.0.1', port: PORT });
  const freshDb0 = new Redis({ host: '127.0.0.1', port: PORT });
  const target = new Redis({ host: '127.0.0.1', port: TARGET_PORT });

  try {
    await shared.flushall();
    await target.flushall();

    // Phần A: Tái hiện lỗi rò trạng thái SELECT trên client dùng chung
    console.log('=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===');
    console.log('CONFIG GET databases:', (await shared.config('GET', 'databases'))[1]);
    await shared.select(3);
    await shared.set('report:daily', 'ok');
    // Handler khác dùng chung &#96;shared&#96;, tưởng mình đang ở db0!
    await shared.set('room:B202:status', 'booked');
    console.log('Leak check — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));
    const leakKs = (await freshDb0.info('keyspace')).split('&#92;r&#92;n').filter((l) =&gt; l.startsWith('db'));
    console.log('Keyspace during leak:', leakKs.join(' | '));

    // TODO 1 (Part A fix): Đưa shared về db0, flushall, ghi report:daily:2026-12-06 ('ok', EX 3600)
    //   và room:B202:status ('booked', EX 3600) trên db0; xác nhận freshDb0.get('room:B202:status') === 'booked'.
    // TODO 2 (Part B): Tạo session:lab:101 = '{"student":"SE18042"}' (EX 600) và session:lab:102 = '{"student":"SE18099"}' (EX 900);
    //   thử COPY -&gt; session:lab:101:bak, RENAMENX -&gt; session:lab:102 (phải trả 0), và RENAME -&gt; session:lab:101:moved giữ nguyên TTL.
    // TODO 3 (Part C &amp; D): Dùng callBuffer('DUMP', 'session:lab:101:moved') + RESTORE sang target kèm PTTL,
    //   lật 1 byte trong buffer để kiểm lỗi CRC64; sau đó chạy MIGRATE bằng MIGRATE_HOST và MIGRATE_PORT
    //   (MIGRATE &lt;MIGRATE_HOST&gt; &lt;MIGRATE_PORT&gt; session:lab:102 0 5000 COPY REPLACE).
    throw new Error('TODO 1-3: implement Task 5');
  } finally {
    await Promise.allSettled([shared.quit(), freshDb0.quit(), target.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 06-keyspace-forensics.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/06-keyspace-forensics.mjs
// Nhiệm vụ 6 (Khởi đầu): Nạp một không gian khoá "bí ẩn" rồi điều tra an toàn KHÔNG dùng KEYS *.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedMysteryInstance(redis) {
  await redis.flushdb();
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 500; i++) {
    pipe.set(&#96;cache:v2:room:R&#36;{i}:status&#96;, 'available', 'EX', 600);
  }
  pipe.set('stats:rooms:active', '42');
  pipe.set('stats:requests:total', '100000');
  pipe.set('cache:v2:export:full-semester', 'X'.repeat(1_500_000), 'EX', 3600);
  for (let i = 1; i &lt;= 40; i++) {
    pipe.hset('room:A101:schedule', &#96;slot:&#36;{i}&#96;, &#96;SE180&#36;{i}&#96;);
  }
  await pipe.exec();

  // Một set lớn 50.000 thành viên
  const BATCH = 5000;
  for (let start = 0; start &lt; 50_000; start += BATCH) {
    const members = [];
    for (let i = start; i &lt; start + BATCH; i++) members.push(&#96;SE&#36;{180000 + i}&#96;);
    await redis.sadd('labflow:audit:all-student-ids', ...members);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await seedMysteryInstance(redis);

    // TODO 1: In DBSIZE và lấy mẫu 5 khoá bằng RANDOMKEY (kèm TYPE)
    // TODO 2: Kiểm OBJECT ENCODING cho 4 khoá đại diện và OBJECT REFCOUNT cho stats:rooms:active vs stats:requests:total
    // TODO 3: Chờ 1,1 giây rồi kiểm OBJECT IDLETIME và MEMORY USAGE ... SAMPLES 0 cho 2 khoá lớn nhất
    // TODO 4: Chạy redis-cli --bigkeys và redis-cli --memkeys (dùng execFileSync hoặc gõ thẳng trên terminal)
    throw new Error('TODO 1-4: implement safe keyspace forensics');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Key schema &amp; RAM</span><span class="lz-d">Fix <code>WRONGTYPE</code>, hash search keys + TTL, measure 20k key overhead.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">TTL &amp; HEXPIRE</span><span class="lz-d">Fix <code>SET</code> leak, watch 160k active expiration, test 7.4 <code>HEXPIRE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">SCAN &amp; UNLINK</span><span class="lz-d">Fix empty-batch exit, race <code>DEL</code> vs <code>UNLINK</code>, enable <code>lazyfree-*</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Notify + sweeper</span><span class="lz-d">Fix flag <code>x</code> &rarr; <code>Ex</code>, measure lag, recover lost Pub/Sub holds.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">DBs &amp; migration</span><span class="lz-d">Reproduce <code>SELECT</code> leak, test <code>COPY</code>/<code>RENAME</code>, <code>DUMP</code>/<code>RESTORE</code> CRC64.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Forensics</span><span class="lz-d">Audit mystery RAM with <code>RANDOMKEY</code>, <code>OBJECT</code>, <code>--bigkeys</code> &amp; <code>--memkeys</code>.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Design LabFlow's keyspace: kill <code>WRONGTYPE</code>, bound search keys &amp; measure key overhead</h4>
<p><strong>Why this step:</strong> Redis has no tables and no <code>ALTER TABLE</code> — your key name <em>is</em> your schema (<a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Lesson 2.1</a>). Two features picking the same key cause <code>WRONGTYPE</code> in production, raw user search strings in keys hand attackers a free memory-exhaustion vector, and misunderstanding per-key overhead leads developers to optimize key names instead of key count (covered in <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Chapter 5</a>).</p>
<p><strong>What to do:</strong> Save <code>01-keyspace-audit.mjs</code> below and complete <code>TODO 1–4</code>:</p>
<ol>
  <li>Implement <code>roomCacheKey(roomId)</code> returning <code>cache:v2:room:&lt;roomId&gt;:json</code> (encodes disposability, version, and data shape) and <code>roomMetaKey(roomId)</code> returning <code>room:&lt;roomId&gt;:meta</code>.</li>
  <li>Implement <code>searchCacheKey(rawQuery)</code> hashing <code>rawQuery</code> with SHA-256 truncated to 16 hex characters under <code>cache:v2:search:&lt;hash16&gt;</code>, and always write it with <code>EX 120</code>.</li>
  <li>Run <code>node 01-keyspace-audit.mjs</code> to observe the <code>WRONGTYPE</code> collision and fix, compare a 412-byte raw search key against the 32-byte hashed key, and measure 20,000 short keys (<code>u:1</code>) versus 20,000 long descriptive keys.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 01-keyspace-audit.mjs</span>
import { createHash } from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const CACHE_VERSION = 'v2';

export function roomCacheKey(roomId) {
  <span class="tok-comment">// TODO 1: return a disposable, versioned, shape-clear key, e.g. cache:v2:room:&lt;roomId&gt;:json</span>
  throw new Error('TODO 1: implement roomCacheKey');
}

export function roomMetaKey(roomId) {
  <span class="tok-comment">// TODO 2: return a dedicated hash key for room metadata, e.g. room:&lt;roomId&gt;:meta</span>
  throw new Error('TODO 2: implement roomMetaKey');
}

export function searchCacheKey(rawQuery) {
  <span class="tok-comment">// TODO 3: SHA-256 hash rawQuery, slice first 16 hex chars, return cache:v2:search:&lt;hash16&gt;</span>
  throw new Error('TODO 3: implement searchCacheKey');
}

async function measureBulkOverhead(redis, prefix, count) {
  await redis.flushdb();
  const baseInfo = await redis.info('memory');
  const baseMem = Number(baseInfo.match(/used_memory:(&#92;d+)/)[1]);

  const BATCH = 2000;
  for (let start = 1; start &lt;= count; start += BATCH) {
    const pipe = redis.pipeline();
    const end = Math.min(start + BATCH - 1, count);
    for (let i = start; i &lt;= end; i++) {
      pipe.set(&#96;&#36;{prefix}&#36;{i}&#96;, '1');
    }
    await pipe.exec();
  }

  const afterInfo = await redis.info('memory');
  const afterMem = Number(afterInfo.match(/used_memory:(&#92;d+)/)[1]);
  const singleUsage = await redis.call('MEMORY', 'USAGE', &#96;&#36;{prefix}1&#96;);
  return {
    baseMem,
    afterMem,
    deltaBytes: afterMem - baseMem,
    bytesPerKey: Number(((afterMem - baseMem) / count).toFixed(1)),
    singleUsage,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===');
    await redis.set('labflow:room:A101', JSON.stringify({ status: 'available', seats: 40 }));
    try {
      await redis.hset('labflow:room:A101', 'building', 'Alpha', 'floor', '2');
    } catch (err) {
      console.log('Collision error:', err.message);
      console.log('TYPE labflow:room:A101:', await redis.type('labflow:room:A101'));
    }

    <span class="tok-comment">// TODO 4: use roomCacheKey('A101') with EX 300 and roomMetaKey('A101') for the hash</span>
    const cacheK = roomCacheKey('A101');
    const metaK = roomMetaKey('A101');
    await redis.set(cacheK, JSON.stringify({ status: 'available', seats: 40 }), 'EX', 300);
    await redis.hset(metaK, 'building', 'Alpha', 'floor', '2');
    console.log(&#96;Fixed: &#36;{cacheK} (type=&#36;{await redis.type(cacheK)}, ttl=&#36;{await redis.ttl(cacheK)})&#96;);
    console.log(&#96;Fixed: &#36;{metaK} (type=&#36;{await redis.type(metaK)})&#96;);

    console.log('&#92;n=== Part B: Bounded search key vs 400-byte raw key ===');
    const longQuery = 'oscilloscope 100MHz '.repeat(20).trim();
    const badKey = &#96;cache:search:&#36;{longQuery}&#96;;
    await redis.set(badKey, '["OSC-01"]');
    const badUsage = await redis.call('MEMORY', 'USAGE', badKey);

    const goodKey = searchCacheKey(longQuery);
    await redis.set(goodKey, '["OSC-01"]', 'EX', 120);
    const goodUsage = await redis.call('MEMORY', 'USAGE', goodKey);
    const goodTtl = await redis.ttl(goodKey);
    console.log(&#96;Raw key:    len=&#36;{badKey.length} bytes, MEMORY USAGE=&#36;{badUsage} bytes, TTL=&#36;{await redis.ttl(badKey)}&#96;);
    console.log(&#96;Hashed key: &#36;{goodKey} (len=&#36;{goodKey.length} bytes, MEMORY USAGE=&#36;{goodUsage} bytes, TTL=&#36;{goodTtl})&#96;);

    console.log('&#92;n=== Part C: Per-key memory overhead (20,000 keys) ===');
    const shortRes = await measureBulkOverhead(redis, 'u:', 20_000);
    const longRes = await measureBulkOverhead(redis, 'labflow:application:cache:room:profile:data:', 20_000);
    console.log(&#96;Short keys ("u:1"):  delta=&#36;{shortRes.deltaBytes} B (~&#36;{shortRes.bytesPerKey} B/key), MEMORY USAGE u:1=&#36;{shortRes.singleUsage} B&#96;);
    console.log(&#96;Long  keys (44+ ch): delta=&#36;{longRes.deltaBytes} B (~&#36;{longRes.bytesPerKey} B/key), MEMORY USAGE ...:1=&#36;{longRes.singleUsage} B&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output</strong> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your byte counts will differ slightly; note Redis 7.4 averages ~83 B/key for short keys while Redis 8.x's newer compact hash table lowers that to ~57 B/key):</p>
<div class="out">=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===
Collision error: WRONGTYPE Operation against a key holding the wrong kind of value
TYPE labflow:room:A101: string
Fixed: cache:v2:room:A101:json (type=string, ttl=300)
Fixed: room:A101:meta (type=hash)

=== Part B: Bounded search key vs 400-byte raw key ===
Raw key:    len=412 bytes, MEMORY USAGE=464 bytes, TTL=-1
Hashed key: cache:v2:search:27d214fd8884f72a (len=32 bytes, MEMORY USAGE=80 bytes, TTL=120)

=== Part C: Per-key memory overhead (20,000 keys) ===
Short keys ("u:1"):  delta=1142400 B (~57.1 B/key), MEMORY USAGE u:1=32 B
Long  keys (44+ ch): delta=2103840 B (~105.2 B/key), MEMORY USAGE ...:1=80 B</div>
<p><em>Security &amp; Cluster note:</em> Leaving raw search input in a key with <code>TTL=-1</code> lets any bot sending <code>?q=&lt;random-400-bytes&gt;</code> fill your RAM for free (or trigger evictions of active sessions). Also remember for <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Chapter 11 (Cluster)</a>: if two keys must live on the same hash slot for multi-key commands, wrap the shared ID in curly braces like <code>room:{A101}:meta</code> and <code>room:{A101}:slots</code>.</p>
<p><strong>Done when:</strong> <code>cache:v2:room:A101:json</code> has <code>type=string</code> and positive TTL, <code>room:A101:meta</code> has <code>type=hash</code> with zero <code>WRONGTYPE</code> error, <code>searchCacheKey</code> outputs a fixed 32-byte key with <code>TTL=120</code>, and Part C shows that even tiny 3-byte keys still consume tens of bytes of fixed overhead each.</p>

<h4>Task 2 — Hunt the session TTL leak, watch active expiration &amp; use Redis 7.4 <code>HEXPIRE</code></h4>
<p><strong>Why this step:</strong> Plain <code>SET</code> and <code>GETSET</code> silently erase TTL, creating the single most common production memory leak in Redis (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>). Meanwhile, expiration is <em>lazy + sampled</em> (never exact-to-the-second), and Redis 7.4 introduced per-field hash TTL (<code>HEXPIRE</code>) so you can expire individual cart items without exploding your key count.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>First save and run the incident script <code>02-ttl-buggy.mjs</code> below to reproduce the exact <code>INFO keyspace</code> symptom (<code>keys=5,expires=2</code>) and see how <code>SET</code> and <code>GETSET</code> drop TTL to <code>-1</code> while <code>APPEND</code> and <code>INCR</code> preserve it.</li>
  <li>Next save the starter skeleton <code>02-ttl-and-hexpire.mjs</code> below and complete <code>TODO 1–3</code>:
    <ul>
      <li><strong>Part (a) — Fix session refresh &amp; 6 TTL modes:</strong> Seed 5 sessions <code>session:SE18001..5</code> with <code>EX 1200</code>; refresh <code>SE18001</code> via <code>SET … KEEPTTL</code> and <code>SE18002</code> via sliding <code>SET … EX 1800</code>; test conditional <code>EXPIRE session:SE18003 3600 GT</code> (<code>1</code>) vs <code>600 GT</code> (<code>0</code>); write <code>quota:daily:SE18001</code> with absolute <code>EXAT</code> (+86400 s) verified via <code>EXPIRETIME</code>; test <code>PX 45000</code> &rarr; <code>PTTL</code> &rarr; <code>PERSIST</code> &rarr; <code>TTL</code> on <code>token:otp:SE18001</code> (then <code>DEL</code> it before checking <code>INFO keyspace</code>).</li>
      <li><strong>Part (b) — Active expiration drain:</strong> Call <code>FLUSHDB</code>, read baseline <code>expired_keys</code> from <code>INFO stats</code>, pick <code>targetExat = Math.floor(Date.now() / 1000) + 3</code> (a few seconds ahead so pipelining finishes before expiry), pipeline-seed 160,000 keys <code>burst:1..160000</code> with <code>EXAT targetExat</code>, then <code>sleep</code> until just past <code>targetExat</code> (<code>targetExat * 1000 - Date.now() + 50</code>) and poll every 250 ms printing <code>DBSIZE</code> and <code>expired_delta</code> (current <code>expired_keys</code> from <code>INFO stats</code> minus baseline) until <code>DBSIZE === 0</code>.</li>
      <li><strong>Part (c) — Redis 7.4 per-field Hash TTL:</strong> Call <code>FLUSHDB</code>, create hash <code>cart:student:SE18042</code> with fields <code>kit:oscilloscope</code> (<code>"1"</code>), <code>kit:multimeter</code> (<code>"2"</code>), and <code>note:lab</code> (<code>"Phong A101"</code>); check <code>OBJECT ENCODING</code> before and after setting <code>HEXPIRE</code> on <code>kit:oscilloscope</code> = <code>30</code> s and <code>kit:multimeter</code> = <code>60</code> s (leaving <code>note:lab</code> with no TTL); run <code>HTTL</code> on all 4 names <code>[kit:oscilloscope, kit:multimeter, note:lab, missing:field]</code>; call <code>HPERSIST</code> on <code>kit:multimeter</code> and re-check <code>HTTL</code>; finally create single-field hash <code>hold:temp:SE18042</code> (<code>kit:probe</code> = <code>"1"</code>, <code>HEXPIRE 1</code>), sleep 1.25 s, and check <code>EXISTS</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 02-ttl-buggy.mjs — reproduces the classic session TTL leak</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

<span class="tok-comment">// BUG: plain SET replaces the key and silently wipes its TTL!</span>
async function refreshSessionBuggy(redis, studentId) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session));
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    for (let i = 1; i &lt;= 5; i++) {
      await redis.set(&#96;session:SE1800&#36;{i}&#96;, JSON.stringify({ user: &#96;SE1800&#36;{i}&#96;, role: 'student' }), 'EX', 1800);
    }
    const beforeKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('Before refresh:', beforeKeyspace);
    console.log('TTL session:SE18001 before:', await redis.ttl('session:SE18001'));

    await refreshSessionBuggy(redis, 'SE18001');
    await refreshSessionBuggy(redis, 'SE18002');
    await refreshSessionBuggy(redis, 'SE18003');

    const afterKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('After buggy refresh:', afterKeyspace);
    console.log('TTL session:SE18001 after SET:', await redis.ttl('session:SE18001'));

    await redis.set('labflow:token:demo', 'v1', 'EX', 100);
    await redis.getset('labflow:token:demo', 'v2');
    console.log('TTL after GETSET:', await redis.ttl('labflow:token:demo'));

    await redis.set('labflow:log:demo', 'start', 'EX', 100);
    await redis.append('labflow:log:demo', '|ok');
    console.log('TTL after APPEND:', await redis.ttl('labflow:log:demo'));

    await redis.set('labflow:hits:demo', '10', 'EX', 100);
    await redis.incr('labflow:hits:demo');
    console.log('TTL after INCR:', await redis.ttl('labflow:hits:demo'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output of buggy script</strong> (<code>node 02-ttl-buggy.mjs</code> — watch <code>expires</code> drop from <code>5</code> to <code>2</code> while <code>keys</code> stays <code>5</code>!):</p>
<div class="out">Before refresh: db0:keys=5,expires=5,avg_ttl=0,subexpiry=0
TTL session:SE18001 before: 1800
After buggy refresh: db0:keys=5,expires=2,avg_ttl=0,subexpiry=0
TTL session:SE18001 after SET: -1
TTL after GETSET: -1
TTL after APPEND: 100
TTL after INCR: 100</div>
<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 02-ttl-and-hexpire.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function refreshSessionKeepTtl(redis, studentId) {
  <span class="tok-comment">// TODO 1a: read session:&lt;studentId&gt;, update lastSeen, write back with SET ... KEEPTTL</span>
  throw new Error('TODO 1a: implement refreshSessionKeepTtl');
}

async function refreshSessionSliding(redis, studentId, windowSec = 1800) {
  <span class="tok-comment">// TODO 1b: read session:&lt;studentId&gt;, update lastSeen, write back with SET ... EX windowSec</span>
  throw new Error('TODO 1b: implement refreshSessionSliding');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Fixing session TTL leak &amp; TTL options ===');
    <span class="tok-comment">// TODO 1c: seed 5 sessions (EX 1200), test KEEPTTL, EX 1800, EXPIRE GT, EXAT/EXPIRETIME, PX/PTTL/PERSIST</span>

    console.log('&#92;n=== Part B: Active expiration drain (160,000 keys expiring at same second) ===');
    <span class="tok-comment">// TODO 2: read baseline expired_keys from INFO stats, set targetExat = now + 3s, pipeline 160k keys,</span>
    <span class="tok-comment">//   sleep past targetExat (+50ms), poll DBSIZE &amp; expired_delta every 250ms until DBSIZE === 0</span>

    console.log('&#92;n=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===');
    <span class="tok-comment">// TODO 3: create cart:student:SE18042 (kit:oscilloscope=30s, kit:multimeter=60s, note:lab no TTL),</span>
    <span class="tok-comment">//   inspect OBJECT ENCODING, HTTL (including missing:field), HPERSIST, and single-field auto-delete</span>
    throw new Error('TODO 1-3: implement Task 2');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output of your fixed script</strong> (<code>node 02-ttl-and-hexpire.mjs</code>; exact per-tick drain counts — including <code>+0.00s</code>, since polling starts 50 ms after <code>EXAT</code> — depend on CPU speed and Redis version, and Redis 7.4 omits the <code>subexpiry=0</code> field in <code>INFO keyspace</code>):</p>
<div class="out">=== Part A: Fixing session TTL leak &amp; TTL options ===
SE18001 (KEEPTTL): TTL=1200s
SE18002 (EX 1800): TTL=1800s
SE18003 (EXPIRE GT 3600 -&gt; 1, GT 600 -&gt; 0): TTL=3600s
EXAT matches EXPIRETIME: true (diff=86400s)
PX PTTL=45000ms -&gt; PERSIST=1 -&gt; TTL=-1
INFO keyspace (all keys have TTL): db0:keys=6,expires=6,avg_ttl=0,subexpiry=0

=== Part B: Active expiration drain (160,000 keys expiring at same second) ===
+0.00s after EXAT  DBSIZE=160000  expired_delta=0
+0.25s after EXAT  DBSIZE=12746   expired_delta=150495
+0.50s after EXAT  DBSIZE=0       expired_delta=160000

=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===
OBJECT ENCODING: before=listpack -&gt; after HEXPIRE=listpackex
HEXPIRE replies: oscilloscope=1, multimeter=1
HTTL [oscilloscope, multimeter, note:lab, missing]: [30, 60, -1, -2]
HPERSIST multimeter=1 -&gt; HTTL [oscilloscope, multimeter]: [30, -1]
Single-field hash after 1.25s: EXISTS=0</div>
<p><em>Replica reminder (Lesson 2.2):</em> A Redis replica <strong>never</strong> expires keys on its own — it waits for the primary to send an explicit <code>DEL</code> so reads on primary and replica stay consistent. If you read a logically expired key on a replica, it returns <code>(nil)</code> while <code>DBSIZE</code> still counts it and <code>expired_keys</code> stays <code>0</code> (you will build and inspect replication directly in <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Chapter 11</a>, or try Extra Challenge 1 below).</p>
<p><strong>Done when:</strong> <code>02-ttl-buggy.mjs</code> shows <code>keys=5,expires=2</code> and <code>-1</code> after plain <code>SET</code>/<code>GETSET</code>; your fixed script keeps <code>keys === expires</code>, proves <code>EXPIRE … GT</code> refuses to shorten TTL (returns <code>0</code>), in Part B the final reading reaches <code>DBSIZE=0</code> with <code>expired_delta=160000</code> (exact per-tick counts, including <code>+0.00s</code> which reads 50 ms after <code>EXAT</code>, are not required since active expiration speed depends on CPU and Redis version), and Part C shows <code>OBJECT ENCODING</code> changing from <code>listpack</code> to <code>listpackex</code> with <code>HTTL</code> returning <code>[positive, positive, -1, -2]</code> and <code>EXISTS=0</code> once the last field expires.</p>

<h4>Task 3 — Fix broken <code>SCAN</code> cleanup, race <code>DEL</code> vs <code>UNLINK</code> &amp; enable <code>lazyfree-*</code></h4>
<p><strong>Why this step:</strong> Listing keys with <code>KEYS *</code> or deleting a massive collection with <code>DEL</code> freezes Redis's single execution thread (<a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Lesson 2.3</a>). Even teams that switch to <code>SCAN</code> regularly ship a subtle bug: exiting the loop on an empty batch, which silently misses keys because <code>MATCH</code> filters <em>after</em> Redis reads each hash-table bucket.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run the incident script <code>03-scan-unlink-buggy.mjs</code> below. Notice how Bug A stops on call #1 with <code>deleted=0</code> out of 120 stale keys, and Bug B's <code>DEL</code> stalls concurrent <code>PING</code> probes.</li>
  <li>Save the starter skeleton <code>03-scan-unlink-fixed.mjs</code> below and complete <code>TODO 1–4</code>: (a) traverse the full keyspace with <code>SCAN</code> keeping the opaque 64-bit cursor as a <em>string</em> without exiting on empty batches, deduplicating with a <code>Set</code>, and deleting in chunks with <code>UNLINK</code>; (b) run <code>SCAN … TYPE hash</code> to find <code>labflow:room:A101:sensors</code> and Redis 7.4 <code>HSCAN … NOVALUES</code> to list its 4 fields (<code>temp</code>, <code>humidity</code>, <code>power_w</code>, <code>door</code>); (c) compare <code>DEL</code> vs <code>UNLINK</code> on a 500,000-member set with a concurrent <code>PING</code> probe; (d) flip all four <code>lazyfree-lazy-*</code> settings from <code>no</code> to <code>yes</code>; and (e) test <code>FLUSHDB ASYNC</code> (remember: non-blocking does <em>not</em> mean safe — data is gone immediately!).</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 03-scan-unlink-buggy.mjs — reproduces empty-batch SCAN bug &amp; blocking DEL</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Bug A: SCAN stopping on empty batch ===');
    await seedSparseKeyspace(redis);
    let cursor = '0';
    let calls = 0;
    let deleted = 0;
    while (true) {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'cache:v1:*', 'COUNT', 100);
      calls++;
      if (keys.length === 0) {
        console.log(&#96;Stopped early on call #&#36;{calls} because keys.length === 0 (cursor was "&#36;{next}")&#96;);
        break; <span class="tok-comment">// BUG: empty batch does NOT mean SCAN is done!</span>
      }
      deleted += await redis.del(...keys);
      cursor = next;
      if (cursor === '0') break;
    }
    let remaining = 0;
    let c = '0';
    do {
      const [n, ks] = await redis.scan(c, 'MATCH', 'cache:v1:*', 'COUNT', 1000);
      remaining += ks.length;
      c = n;
    } while (c !== '0');
    console.log(&#96;Buggy cleanup deleted=&#36;{deleted}, left behind=&#36;{remaining} of 120 stale keys&#96;);

    console.log('&#92;n=== Bug B: Blocking DEL on a 500,000-member set ===');
    await redis.flushdb();
    await redis.config('SET', 'lazyfree-lazy-user-del', 'no');
    const bigKey = 'labflow:telemetry:old-readings';
    await seedBigSet(redis, bigKey, 500_000);
    const card = await redis.scard(bigKey);
    const usage = await redis.call('MEMORY', 'USAGE', bigKey);
    console.log(&#96;Seeded &#36;{bigKey}: SCARD=&#36;{card}, MEMORY USAGE=&#36;{usage} bytes&#96;);

    let maxPingMs = 0;
    let running = true;
    const pingLoop = (async () =&gt; {
      while (running) {
        const t0 = performance.now();
        await probe.ping();
        const dt = performance.now() - t0;
        if (dt &gt; maxPingMs) maxPingMs = dt;
        await new Promise((r) =&gt; setTimeout(r, 2));
      }
    })();

    await new Promise((r) =&gt; setTimeout(r, 10));
    const tDel = performance.now();
    await redis.del(bigKey);
    const delMs = performance.now() - tDel;
    running = false;
    await pingLoop;
    console.log(&#96;DEL took=&#36;{delMs.toFixed(1)} ms | concurrent PING max stall=&#36;{maxPingMs.toFixed(1)} ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output of buggy script</strong> (<code>node 03-scan-unlink-buggy.mjs</code> — measured on authoring machine; your cursor value and ms will differ):</p>
<div class="out">=== Bug A: SCAN stopping on empty batch ===
Stopped early on call #1 because keys.length === 0 (cursor was "3136")
Buggy cleanup deleted=0, left behind=120 of 120 stale keys

=== Bug B: Blocking DEL on a 500,000-member set ===
Seeded labflow:telemetry:old-readings: SCARD=500000, MEMORY USAGE=24194424 bytes
DEL took=24.1 ms | concurrent PING max stall=24.1 ms</div>
<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 03-scan-unlink-fixed.mjs (reuses seedSparseKeyspace &amp; seedBigSet)</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  pipe.hset('labflow:room:A101:sensors', 'temp', '24.5', 'humidity', '60', 'power_w', '310', 'door', 'closed');
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) chunk.push(&#96;reading:&#36;{i}&#96;);
    await redis.sadd(key, ...chunk);
  }
}

async function scanAndUnlink(redis, pattern, count = 100) {
  <span class="tok-comment">// TODO 1: scan the full keyspace (cursor as string, do NOT exit on empty batches),</span>
  <span class="tok-comment">//   track calls &amp; emptyBatches, deduplicate with Set, UNLINK non-empty fresh chunks.</span>
  throw new Error('TODO 1: implement scanAndUnlink');
}

async function measureDeleteWithProbe(redis, probe, method, key) {
  <span class="tok-comment">// TODO 3: run concurrent probe.ping() loop (every 2ms) while executing DEL or UNLINK on key;</span>
  <span class="tok-comment">//   return { opMs, maxPingMs }.</span>
  throw new Error('TODO 3: implement measureDeleteWithProbe');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===');
    await seedSparseKeyspace(redis);
    <span class="tok-comment">// TODO 2: call scanAndUnlink(redis, 'cache:v1:*', 100), print DBSIZE (10001),</span>
    <span class="tok-comment">//   SCAN ... TYPE hash, and HSCAN labflow:room:A101:sensors 0 COUNT 10 NOVALUES</span>

    console.log('&#92;n=== Part B: DEL vs UNLINK on 500,000-member set ===');
    <span class="tok-comment">// TODO 3b: FLUSHDB, lazyfree-lazy-user-del=no, seedBigSet 500k, race DEL vs UNLINK</span>

    console.log('&#92;n=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===');
    <span class="tok-comment">// TODO 4: flip all 4 lazyfree-lazy-* flags to yes, seed 100k set, measure FLUSHDB ASYNC</span>
    throw new Error('TODO 1-4: implement Task 3');
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output of your fixed script</strong> (<code>node 03-scan-unlink-fixed.mjs</code> — notice 29 empty batches encountered, yet 120/120 stale keys cleanly unlinked, and <code>UNLINK</code> runs ~100&times; faster than <code>DEL</code>):</p>
<div class="out">=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===
Fixed SCAN: calls=101, emptyBatches=29, uniqueFound=120, unlinked=120
Remaining DBSIZE (10,000 sessions + 1 hash): 10001
SCAN TYPE hash found: [labflow:room:A101:sensors]
HSCAN NOVALUES fields: [temp, humidity, power_w, door]

=== Part B: DEL vs UNLINK on 500,000-member set ===
DEL    500k set: op=23.6 ms | concurrent PING max stall=23.5 ms
UNLINK 500k set: op=0.2 ms | concurrent PING max stall=0.2 ms

=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===
lazyfree-lazy-user-del: no -&gt; yes
lazyfree-lazy-expire: no -&gt; yes
lazyfree-lazy-eviction: no -&gt; yes
lazyfree-lazy-server-del: no -&gt; yes
FLUSHDB ASYNC: DBSIZE 1 -&gt; 0 in 0.1 ms (data gone immediately; RAM frees in background)</div>
<p><strong>Done when:</strong> The fixed <code>SCAN</code> encounters <code>emptyBatches &gt;= 1</code> yet deletes 120/120 <code>cache:v1:*</code> keys while preserving all 10,000 sessions; <code>HSCAN NOVALUES</code> returns only the 4 field names; on the 500k set, <code>UNLINK</code> achieves sharply lower <code>opMs</code> and concurrent <code>maxPingMs</code> than <code>DEL</code> (e.g. &le; 1/5 of <code>DEL</code>); all four <code>lazyfree-lazy-*</code> settings flip to <code>yes</code>; and <code>FLUSHDB ASYNC</code> drops <code>DBSIZE</code> to <code>0</code> immediately.</p>

<h4>Task 4 — Debug silent Keyspace Notifications &amp; pair fast hints with a <code>SCAN</code> sweeper</h4>
<p><strong>Why this step:</strong> Keyspace notifications run on Redis Pub/Sub (<a href="/courses/redis/learn?lessonSlug=rd-2-4-thong-bao">Lesson 2.4</a>). They are disabled by default, silently emit nothing if you forget <code>K</code> or <code>E</code>, fire on <em>physical deletion</em> (late by design), and deliver <em>at-most-once</em> — so any deploy restart drops events permanently unless you back them with a reconciliation sweeper (or switch to durable Streams in <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chapter 8</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run the incident script <code>04-keyspace-notify-buggy.mjs</code> below to reproduce both Bug A (<code>notify-keyspace-events "x"</code> = 0 events) and Bug B (deploy disconnect loses <code>OSC-02</code>'s expiry forever).</li>
  <li>Save the starter skeleton <code>04-keyspace-notify-fixed.mjs</code> below and complete <code>TODO 1–4</code> using this <strong>two-key hold convention</strong>: whenever you create a hold for equipment <code>&lt;id&gt;</code>, write <em>two</em> keys together — (1) <code>hold:eq:&lt;id&gt;</code> storing the student ID with <code>EX 1</code> (the expiring lease that triggers the fast notification) and (2) <code>hold:meta:&lt;id&gt;</code> storing <code>JSON.stringify({ student, expiresAt })</code> with <strong>no TTL</strong> (so the fallback <code>SCAN</code> sweeper can detect holds whose lease vanished while Pub/Sub was offline). Whenever a hold is released (by Pub/Sub or by the sweeper), record <code>&lt;id&gt;</code> in <code>released</code> and <code>UNLINK hold:meta:&lt;id&gt;</code>:
    <ul>
      <li><strong>(a) Dev inspection:</strong> Temporarily set <code>KEx</code> and <code>PSUBSCRIBE __key*@0__:*</code> to observe both <code>__keyspace@0__:hold:demo:1</code> and <code>__keyevent@0__:expired</code>.</li>
      <li><strong>(b) Minimal production flag &amp; lag:</strong> Switch to <code>Ex</code> (never <code>KEA</code> in production!), create both <code>hold:meta:OSC-01</code> (no TTL) and <code>hold:eq:OSC-01</code> (<code>SE18042</code>, <code>EX 1</code>), do <em>not</em> <code>GET</code> it, and measure how many milliseconds past 1,000 ms the <code>expired</code> event arrives.</li>
      <li><strong>(c) Deploy outage &amp; reconciliation sweeper:</strong> Create both <code>hold:meta:OSC-02</code> (no TTL) and <code>hold:eq:OSC-02</code> (<code>SE18099</code>, <code>EX 1</code>), disconnect the subscriber with <code>sub.disconnect(false)</code> for 1.4 s while <code>OSC-02</code> expires, prove Pub/Sub missed it (<code>released.has('OSC-02') === false</code>), then run <code>reconcileExpiredHolds(cmd, released)</code> scanning <code>hold:meta:*</code> to check <code>EXISTS hold:eq:&lt;id&gt;</code>, recover missing holds, and <code>UNLINK</code> stale metadata keys.</li>
      <li><strong>(d) Required output:</strong> Print both <code>pmessage</code> channel formats in Part A; the normalized <code>CONFIG GET</code> value (<code>xE</code>), <code>OSC-01</code> arrival/lag time, and fast-hint release boolean in Part B; and in Part C the outage notice, <code>After outage, OSC-02 released by Pub/Sub? false</code>, the array returned by <code>reconcileExpiredHolds</code> (<code>Sweeper caught &amp; released: [OSC-02]</code>), and <code>Final released holds: [OSC-01, OSC-02]</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Incident code: 04-keyspace-notify-buggy.mjs — reproduces flag "x" silence &amp; Pub/Sub deploy loss</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    <span class="tok-comment">// BUG A: Missing E or K in notify-keyspace-events emits ZERO events</span>
    console.log('=== Bug A: notify-keyspace-events "x" (missing E or K) ===');
    await cmd.config('SET', 'notify-keyspace-events', 'x');
    console.log('CONFIG GET notify-keyspace-events:', (await cmd.config('GET', 'notify-keyspace-events'))[1]);

    const gotBugA = [];
    sub.on('message', (channel, key) =&gt; gotBugA.push({ channel, key }));
    await sub.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-01', 'SE18042', 'EX', 1);
    await sleep(1600);
    await cmd.get('hold:eq:OSC-01');
    await sleep(100);
    console.log(&#96;Events received with flag "x": &#36;{gotBugA.length}&#96;);

    <span class="tok-comment">// BUG B: Subscriber disconnects during deploy while key expires -&gt; lost forever</span>
    console.log('&#92;n=== Bug B: Subscriber disconnects during deploy -&gt; missed forever ===');
    await cmd.config('SET', 'notify-keyspace-events', 'Ex');
    const gotBugB = [];
    const sub2 = cmd.duplicate();
    sub2.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub2.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-02', 'SE18042', 'EX', 1);
    sub2.disconnect();
    await sleep(1400);
    await cmd.get('hold:eq:OSC-02');

    const sub3 = cmd.duplicate();
    sub3.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub3.subscribe('__keyevent@0__:expired');
    await sleep(300);
    console.log(&#96;Events received for OSC-02 after reconnect: &#36;{gotBugB.length} (hold leaked forever!)&#96;);
    await sub3.quit();
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([sub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output of buggy script</strong> (<code>node 04-keyspace-notify-buggy.mjs</code>):</p>
<div class="out">=== Bug A: notify-keyspace-events "x" (missing E or K) ===
CONFIG GET notify-keyspace-events: x
Events received with flag "x": 0

=== Bug B: Subscriber disconnects during deploy -&gt; missed forever ===
Events received for OSC-02 after reconnect: 0 (hold leaked forever!)</div>
<pre><code class="language-javascript"><span class="tok-comment">// Starter skeleton: 04-keyspace-notify-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function reconcileExpiredHolds(cmd, released) {
  <span class="tok-comment">// TODO 4: SCAN all hold:meta:* keys; for each eqId, if EXISTS hold:eq:&lt;eqId&gt; === 0,</span>
  <span class="tok-comment">//   add eqId to released (if missing), push to swept[], and UNLINK hold:meta:&lt;eqId&gt;. Return swept.</span>
  throw new Error('TODO 4: implement reconcileExpiredHolds');
}

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const debugSub = cmd.duplicate();
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    console.log('=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===');
    <span class="tok-comment">// TODO 1: set KEx, psubscribe __key*@0__:*, expire hold:demo:1 (EX 1), log both pmessage lines, punsubscribe</span>

    console.log('&#92;n=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===');
    <span class="tok-comment">// TODO 2: set Ex, subscribe __keyevent@0__:expired on sub, write hold:meta:OSC-01 (no TTL) + hold:eq:OSC-01 (EX 1),</span>
    <span class="tok-comment">//   wait for event without GET, print arrival time, lag past 1000ms, and released.has('OSC-01')</span>

    console.log('&#92;n=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===');
    <span class="tok-comment">// TODO 3: write hold:meta:OSC-02 (no TTL) + hold:eq:OSC-02 (EX 1), call sub.disconnect(false) for 1.4s,</span>
    <span class="tok-comment">//   log released.has('OSC-02') === false, then call reconcileExpiredHolds(cmd, released) and print results</span>
    throw new Error('TODO 1-4: implement Task 4');
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([debugSub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output of your fixed script</strong> (<code>node 04-keyspace-notify-fixed.mjs</code> — note Redis normalizes <code>Ex</code> to canonical order <code>xE</code>; your lag in ms will vary):</p>
<div class="out">=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===
pmessage: __keyspace@0__:hold:demo:1 =&gt; expired
pmessage: __keyevent@0__:expired =&gt; hold:demo:1

=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===
CONFIG GET notify-keyspace-events: xE
OSC-01 expired event arrived after 1023 ms (lag past 1000ms TTL: +23 ms)
OSC-01 released via fast hint: true

=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===
Simulated deploy restart: subscriber disconnected for 1.4s while OSC-02 expires
After outage, OSC-02 released by Pub/Sub? false
Sweeper caught &amp; released: [OSC-02]
Final released holds: [OSC-01, OSC-02]</div>
<p><strong>Done when:</strong> Buggy script logs <code>0</code> events in both Bug A and Bug B; fixed script shows both channel formats in Part A, logs positive lag past 1000 ms for <code>OSC-01</code> under minimal flag <code>Ex</code> (<code>xE</code>), proves Pub/Sub missed <code>OSC-02</code> during the disconnect (<code>false</code>), and ends with <code>Final released holds: [OSC-01, OSC-02]</code> after the <code>SCAN</code> sweeper runs.</p>

<h4>Task 5 — Reproduce the <code>SELECT</code> state leak, move keys safely &amp; <code>DUMP</code>/<code>RESTORE</code> across servers</h4>
<p><strong>Why this step:</strong> Redis's 16 numbered databases share one thread, one memory cap, and one AOF, break in Redis Cluster (which only supports <code>db0</code>), and leak connection state across shared clients (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Lesson 2.5</a>). Meanwhile, <code>COPY</code>, <code>RENAME</code>, and <code>RENAMENX</code> preserve TTL (unlike <code>SET</code>), and <code>DUMP</code>/<code>RESTORE</code> (plus <code>MIGRATE</code>) let you move individual keys across servers with built-in version and CRC64 integrity checks.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li><strong>Mandatory Task 5 setup (two Redis instances + Docker network):</strong> Start a second Redis container <code>lab-redis-2</code> on host port <code>6380</code>, create a shared Docker network <code>lab-net</code>, and connect <strong>both</strong> <code>lab-redis</code> and <code>lab-redis-2</code> to it. Why is <code>lab-net</code> mandatory? Because <code>MIGRATE</code> runs <em>server-to-server</em> from <code>lab-redis</code> to <code>lab-redis-2</code>, and inside container 1, <code>127.0.0.1</code> refers to container 1 itself! On Docker, run the script with <code>MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379</code> (if you run two native local <code>redis-server</code> processes on 6379/6380 instead of Docker, defaults <code>127.0.0.1</code>/<code>6380</code> work directly).</li>
  <li>Save <code>05-db-select-and-migrate.mjs</code> below and complete <code>TODO 1–3</code>: (a) switch <code>shared</code> back to <code>db0</code>, <code>flushall</code>, and store <code>report:daily:2026-12-06</code> and <code>room:B202:status</code> (<code>booked</code>, <code>EX 3600</code>) using key prefixes on <code>db0</code> instead of <code>SELECT</code>; (b) create <code>session:lab:101</code> = <code>{"student":"SE18042"}</code> with <code>EX 600</code> and <code>session:lab:102</code> = <code>{"student":"SE18099"}</code> with <code>EX 900</code>, then test <code>COPY</code> (to <code>session:lab:101:bak</code>), <code>RENAMENX</code> (to <code>session:lab:102</code>, confirming <code>0</code>), and <code>RENAME</code> (to <code>session:lab:101:moved</code>), verifying TTL survives all three; (c) transfer <code>session:lab:101:moved</code> to port <code>6380</code> using binary <code>callBuffer('DUMP', …)</code> + <code>RESTORE</code> with <code>PTTL</code>, then flip 1 byte of the dump buffer to prove <code>RESTORE</code> rejects corrupted payloads via CRC64; and (d) run atomic <code>MIGRATE</code> using <code>MIGRATE_HOST</code> and <code>MIGRATE_PORT</code> (<code>MIGRATE &lt;MIGRATE_HOST&gt; &lt;MIGRATE_PORT&gt; session:lab:102 0 5000 COPY REPLACE</code>).</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start the second Redis container on host port 6380</span>
docker run -d --name lab-redis-2 -p 127.0.0.1:6380:6379 redis:7.4-alpine

<span class="tok-comment"># 2. Mandatory for Docker MIGRATE: attach both containers to one shared network</span>
docker network create lab-net
docker network connect lab-net lab-redis
docker network connect lab-net lab-redis-2

<span class="tok-comment"># 3. Run Task 5 passing container 2's Docker DNS name and internal port 6379</span>
MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379 node 05-db-select-and-migrate.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 05-db-select-and-migrate.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TARGET_PORT = Number(process.env.REDIS_TARGET_PORT ?? 6380);
const MIGRATE_HOST = process.env.MIGRATE_HOST ?? '127.0.0.1';
const MIGRATE_PORT = Number(process.env.MIGRATE_PORT ?? TARGET_PORT);

async function main() {
  const shared = new Redis({ host: '127.0.0.1', port: PORT });
  const freshDb0 = new Redis({ host: '127.0.0.1', port: PORT });
  const target = new Redis({ host: '127.0.0.1', port: TARGET_PORT });

  try {
    await shared.flushall();
    await target.flushall();

    console.log('=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===');
    console.log('CONFIG GET databases:', (await shared.config('GET', 'databases'))[1]);
    await shared.select(3);
    await shared.set('report:daily', 'ok');
    <span class="tok-comment">// Another handler sharing the same client thinks it is writing to db0!</span>
    await shared.set('room:B202:status', 'booked');
    console.log('Leak check — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));
    const leakKs = (await freshDb0.info('keyspace')).split('&#92;r&#92;n').filter((l) =&gt; l.startsWith('db'));
    console.log('Keyspace during leak:', leakKs.join(' | '));

    <span class="tok-comment">// TODO 1 (Part A fix): switch shared back to db0, flushall, set report:daily:2026-12-06 ('ok', EX 3600)</span>
    <span class="tok-comment">//   and room:B202:status ('booked', EX 3600) on db0; verify freshDb0.get('room:B202:status') === 'booked'.</span>
    <span class="tok-comment">// TODO 2 (Part B): create session:lab:101 = '{"student":"SE18042"}' (EX 600) and session:lab:102 = '{"student":"SE18099"}' (EX 900);</span>
    <span class="tok-comment">//   test COPY -&gt; session:lab:101:bak, RENAMENX -&gt; session:lab:102 (returns 0), and RENAME -&gt; session:lab:101:moved preserving TTL.</span>
    <span class="tok-comment">// TODO 3 (Part C &amp; D): callBuffer('DUMP', 'session:lab:101:moved') + RESTORE to target with PTTL,</span>
    <span class="tok-comment">//   flip 1 byte to verify CRC64 rejection, then call MIGRATE using MIGRATE_HOST and MIGRATE_PORT</span>
    <span class="tok-comment">//   (MIGRATE &lt;MIGRATE_HOST&gt; &lt;MIGRATE_PORT&gt; session:lab:102 0 5000 COPY REPLACE).</span>
    throw new Error('TODO 1-3: implement Task 5');
  } finally {
    await Promise.allSettled([shared.quit(), freshDb0.quit(), target.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output</strong> (run with <code>MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379 node 05-db-select-and-migrate.mjs</code> on Docker's <code>lab-net</code>, or plain <code>node 05-db-select-and-migrate.mjs</code> with two native local servers on 6379/6380):</p>
<div class="out">=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===
CONFIG GET databases: 16
Leak check — freshDb0 GET room:B202:status: null
Keyspace during leak: db3:keys=2,expires=0,avg_ttl=0,subexpiry=0
Fixed (db0 prefix) — freshDb0 GET room:B202:status: booked

=== Part B: COPY, RENAMENX, RENAME preserve TTL ===
COPY -&gt; 1, backup TTL=600s
RENAMENX onto existing key -&gt; 0 (refused overwrite)
RENAME -&gt; OK, moved TTL=600s

=== Part C: DUMP / RESTORE across servers &amp; CRC64 check ===
DUMP payload: 33 bytes, source PTTL=599998 ms
Target RESTORE -&gt; OK, value={"student":"SE18042"}, TTL=600s
Corrupted RESTORE rejected: ERR DUMP payload version or checksum are wrong

=== Part D: Atomic MIGRATE COPY REPLACE ===
MIGRATE -&gt; OK, target GET={"student":"SE18099"}, target TTL=900s</div>
<p><strong>Done when:</strong> Part A reproduces <code>freshDb0 GET</code> returning <code>null</code> during the <code>SELECT 3</code> leak and <code>booked</code> after switching to <code>db0</code> prefixes; Part B shows positive TTL preserved on <code>COPY</code> and <code>RENAME</code> plus <code>0</code> from <code>RENAMENX</code>; Part C transfers <code>session:lab:101:moved</code> with value <code>{"student":"SE18042"}</code> and TTL intact and triggers <code>ERR DUMP payload version or checksum are wrong</code> on the tampered byte; and Part D succeeds with <code>MIGRATE -&gt; OK</code>, <code>target GET={"student":"SE18099"}</code>, and positive <code>target TTL</code> (run over <code>lab-net</code> with <code>MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379</code> on Docker).</p>

<h4>Task 6 — Keyspace forensics: inspect a mystery instance safely with <code>OBJECT</code>, <code>MEMORY USAGE</code>, <code>--bigkeys</code> &amp; <code>--memkeys</code></h4>
<p><strong>Why this step:</strong> At 2:00 AM on an unfamiliar production server, running <code>KEYS *</code> can knock it offline. Lesson 2.5 gives you a safe, production-ready toolkit: O(1) <code>DBSIZE</code> and <code>RANDOMKEY</code> sampling, targeted <code>OBJECT</code> and <code>MEMORY USAGE … SAMPLES 0</code>, and <code>SCAN</code>-based <code>redis-cli --bigkeys</code> and <code>--memkeys</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Lesson 2.5</a>).</p>
<p><strong>What to do:</strong> Save <code>06-keyspace-forensics.mjs</code> below and complete <code>TODO 1–4</code> without ever calling <code>KEYS *</code>:</p>
<ol>
  <li>Print <code>DBSIZE</code> and take 5 O(1) samples using <code>RANDOMKEY</code> + <code>TYPE</code>.</li>
  <li>Inspect <code>TYPE</code>, <code>OBJECT ENCODING</code>, <code>OBJECT REFCOUNT</code>, and exact <code>MEMORY USAGE &lt;key&gt; SAMPLES 0</code> on the six seeded representative keys (<code>stats:rooms:active</code>, <code>stats:requests:total</code>, <code>cache:v2:room:R1:status</code>, <code>cache:v2:export:full-semester</code>, <code>room:A101:schedule</code>, <code>labflow:audit:all-student-ids</code>).</li>
  <li>Wait 1.1 seconds and read <code>OBJECT IDLETIME room:A101:schedule</code>.</li>
  <li>Run <code>redis-cli --bigkeys</code> and <code>redis-cli --memkeys</code> (either via <code>execFileSync</code> in your script or directly in your terminal; if you only run Redis inside Docker without a local <code>redis-cli</code> binary, run <code>docker exec -it lab-redis redis-cli --bigkeys</code> and <code>--memkeys</code>) and compare which key wins by element count versus which key wins by actual bytes!</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 06-keyspace-forensics.mjs</span>
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedMysteryInstance(redis) {
  await redis.flushdb();
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 500; i++) {
    pipe.set(&#96;cache:v2:room:R&#36;{i}:status&#96;, 'available', 'EX', 600);
  }
  pipe.set('stats:rooms:active', '42');
  pipe.set('stats:requests:total', '100000');
  pipe.set('cache:v2:export:full-semester', 'X'.repeat(1_500_000), 'EX', 3600);
  for (let i = 1; i &lt;= 40; i++) {
    pipe.hset('room:A101:schedule', &#96;slot:&#36;{i}&#96;, &#96;SE180&#36;{i}&#96;);
  }
  await pipe.exec();

  const BATCH = 5000;
  for (let start = 0; start &lt; 50_000; start += BATCH) {
    const members = [];
    for (let i = start; i &lt; start + BATCH; i++) members.push(&#96;SE&#36;{180000 + i}&#96;);
    await redis.sadd('labflow:audit:all-student-ids', ...members);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await seedMysteryInstance(redis);

    <span class="tok-comment">// TODO 1: print DBSIZE and 5 RANDOMKEY samples with their TYPE</span>
    <span class="tok-comment">// TODO 2: print TYPE, OBJECT ENCODING, OBJECT REFCOUNT, and MEMORY USAGE ... SAMPLES 0</span>
    <span class="tok-comment">// TODO 3: sleep 1100ms and read OBJECT IDLETIME room:A101:schedule</span>
    <span class="tok-comment">// TODO 4: run redis-cli --bigkeys and redis-cli --memkeys and print their summary sections</span>
    throw new Error('TODO 1-4: implement safe keyspace forensics');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output</strong> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your <code>RANDOMKEY</code> samples will be random and exact byte sizes may differ slightly between Redis 7.4 and 8.2.2; also note an interesting version difference: on Redis 7.4 with default <code>noeviction</code>, small shared integers <code>0–9999</code> like <code>"42"</code> report <code>OBJECT REFCOUNT = 2147483647</code>, whereas Redis 8.2.2 reports <code>1</code> while still using <code>encoding=int</code>):</p>
<div class="out">=== Part A: DBSIZE &amp; O(1) RANDOMKEY sampling ===
DBSIZE: 505
Sample #1: cache:v2:room:R74:status (type=string)
Sample #2: cache:v2:room:R70:status (type=string)
Sample #3: cache:v2:room:R338:status (type=string)
Sample #4: cache:v2:room:R310:status (type=string)
Sample #5: cache:v2:room:R338:status (type=string)

=== Part B: OBJECT introspection &amp; exact MEMORY USAGE ===
stats:rooms:active               type=string encoding=int       refcount=1          bytes=48
stats:requests:total             type=string encoding=int       refcount=1          bytes=48
cache:v2:room:R1:status          type=string encoding=embstr    refcount=1          bytes=64
cache:v2:export:full-semester    type=string encoding=raw       refcount=1          bytes=1507392
room:A101:schedule               type=hash   encoding=listpack  refcount=1          bytes=816
labflow:audit:all-student-ids    type=set    encoding=hashtable refcount=1          bytes=2786536
OBJECT IDLETIME room:A101:schedule after 1.1s: 1s

=== Part C: redis-cli --bigkeys (summary) ===
-------- summary -------

Sampled 505 keys in the keyspace!
Total key length in bytes is 12506 (avg len 24.76)

Biggest   hash found "room:A101:schedule" has 40 fields
Biggest string found "cache:v2:export:full-semester" has 1500000 bytes
Biggest    set found "labflow:audit:all-student-ids" has 50000 members
…
=== Part D: redis-cli --memkeys (summary) ===
-------- summary -------

Sampled 505 keys in the keyspace!
Total key length in bytes is 12506 (avg len 24.76)

Biggest   hash found "room:A101:schedule" has 816 bytes
Biggest string found "cache:v2:export:full-semester" has 1507392 bytes
Biggest    set found "labflow:audit:all-student-ids" has 2786536 bytes</div>
<p>Notice why <code>--memkeys</code> is so valuable: <code>--bigkeys</code> only tells you <code>labflow:audit:all-student-ids</code> has <code>50000 members</code> while <code>cache:v2:export:full-semester</code> has <code>1500000 bytes</code> — you cannot compare "members" against "bytes" directly! <code>--memkeys</code> puts everything into real bytes (~2.78 MB for the set vs ~1.50 MB for the string) so you immediately know the 50,000-member set is the #1 memory hog. (When you enable an LFU eviction policy in <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Chapter 9</a>, <code>redis-cli --hotkeys</code> adds a third view showing which keys are read most frequently.)</p>
<p><strong>Done when:</strong> <code>DBSIZE</code> is <code>505</code>, <code>OBJECT ENCODING</code> clearly shows all five encodings (<code>int</code>, <code>embstr</code>, <code>raw</code>, <code>listpack</code>, <code>hashtable</code>), <code>OBJECT IDLETIME</code> is <code>&gt;= 1</code>, and both <code>--bigkeys</code> and <code>--memkeys</code> flag <code>labflow:audit:all-student-ids</code> and <code>cache:v2:export:full-semester</code> as the top offenders without calling <code>KEYS *</code>. Note: <code>OBJECT REFCOUNT</code> values are <em>not</em> graded (Docker <code>redis:7.4</code> prints <code>2147483647</code> for shared integer <code>"42"</code> whereas Redis 8.x prints <code>1</code>) — only <code>OBJECT ENCODING</code> is checked.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — refreshing a session with plain <code>SET</code> or <code>GETSET</code>.</strong> Symptom: no errors today, but RAM creeps upward over weeks while <code>INFO keyspace</code> shows <code>keys</code> growing faster than <code>expires</code>. Root cause: any command that replaces the whole key wipes its TTL to <code>-1</code>. Fix: always choose deliberately between <code>SET … KEEPTTL</code> (keep remaining window), <code>SET … EX 1800</code> (reset sliding window), or <code>EXPIRE key 1800 GT</code> (extend without shortening).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — stopping a <code>SCAN</code> loop when <code>keys.length === 0</code>, or casting the cursor to a JavaScript <code>Number</code>.</strong> Symptom: pattern cleanup exits after 1–3 calls and leaves 90%+ of matching keys behind (or loops forever on huge datasets). Root cause: <code>MATCH</code> filters <em>after</em> Redis fetches a bucket, so empty batches in the middle of a scan are completely normal; and the cursor is an opaque 64-bit unsigned integer that loses precision as a JS float. Fix: always keep <code>cursor</code> as a string, stop <em>only</em> when <code>cursor === '0'</code>, and deduplicate with a <code>Set</code> if duplicates matter.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting keyspace <code>expired</code> notifications for resource release or billing.</strong> Symptom: works locally during testing, then randomly leaks locked lab equipment or unpaid holds in production. Root cause: (1) setting only <code>x</code> without <code>E</code>/<code>K</code> produces silence; (2) <code>expired</code> fires on physical deletion, not logical TTL expiry, so it lags by milliseconds to seconds; (3) Pub/Sub is at-most-once, so a 2-second deploy restart drops every event emitted while offline. Fix: treat notifications as a fast <em>hint</em> backed by a periodic <code>SCAN</code> sweeper, or use Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Lesson 8.2</a>) when missed events are unacceptable.</p></div>
<ul>
  <li><strong>Using <code>redis.dump(key)</code> instead of <code>redis.callBuffer('DUMP', key)</code> in <code>ioredis</code>:</strong> Symptom: <code>RESTORE</code> fails with <code>ERR DUMP payload version or checksum are wrong</code> even without tampering. Root cause: <code>redis.dump()</code> decodes binary RDB bytes into a UTF-8 string, corrupting bytes <code>&gt;= 0x80</code>. Fix: always read binary dumps as a Node <code>Buffer</code> via <code>redis.callBuffer('DUMP', key)</code> (or <code>redis.dumpBuffer(key)</code>).</li>
  <li><strong>Running <code>notify-keyspace-events KEA</code> on production:</strong> Symptom: CPU spikes under heavy writes even when only one listener watches expirations. Root cause: Redis publishes two Pub/Sub messages per write across all command classes whether anyone subscribes or not. Fix: enable only the minimal class you consume (e.g. <code>Ex</code>) and turn it back to <code>""</code> when done debugging.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open hints one layer at a time only if you get stuck:</p>
<details><summary>Hint 1 — Mental model &amp; where to look</summary>
<ul>
  <li><strong>Task 1:</strong> Put disposability and version first (<code>cache:v2:…</code>) and the most specific token (<code>:json</code> vs <code>:meta</code>) last. Use Node's built-in <code>createHash('sha256')</code> from <code>node:crypto</code>.</li>
  <li><strong>Task 2:</strong> In <code>ioredis</code>, Redis 7.0+ flags like <code>EXPIRE key 3600 GT</code> and Redis 7.4 commands like <code>HEXPIRE</code>/<code>HTTL</code>/<code>HPERSIST</code> can be called cleanly with <code>redis.call('HEXPIRE', key, seconds, 'FIELDS', count, fieldName)</code>.</li>
  <li><strong>Task 3:</strong> Ask yourself: does an empty <code>keys</code> batch mean <code>SCAN</code> has finished traversing the hash table, or did <code>MATCH</code> simply filter out all keys in that bucket? What is the only valid termination condition for <code>SCAN</code>? Use a second <code>ioredis</code> client (<code>probe</code>) to send concurrent <code>PING</code>s while <code>DEL</code>/<code>UNLINK</code> runs.</li>
  <li><strong>Task 4:</strong> Always call <code>cmd.duplicate()</code> for Pub/Sub listeners (from Lab 1!). Inside <code>reconcileExpiredHolds</code>, think about why scanning <code>hold:meta:*</code> and checking <code>EXISTS hold:eq:&lt;id&gt;</code> catches any hold whose <code>expired</code> Pub/Sub event was missed, and why you must <code>UNLINK hold:meta:&lt;id&gt;</code> once reconciled.</li>
  <li><strong>Task 5 &amp; 6:</strong> Binary dump requires <code>callBuffer('DUMP', key)</code>. For <code>--bigkeys</code> and <code>--memkeys</code>, call <code>execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' })</code>.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact command signatures &amp; options</summary>
<ul>
  <li><code>await redis.set(key, val, 'KEEPTTL')</code> · <code>await redis.call('EXPIRE', key, 3600, 'GT')</code> · <code>await redis.set(key, val, 'EXAT', unixSec)</code> · <code>await redis.call('EXPIRETIME', key)</code></li>
  <li><code>await redis.call('HEXPIRE', cartKey, 30, 'FIELDS', 1, 'kit:oscilloscope')</code> · <code>await redis.call('HTTL', cartKey, 'FIELDS', 4, f1, f2, f3, f4)</code> · <code>await redis.call('HPERSIST', cartKey, 'FIELDS', 1, f2)</code></li>
  <li><code>await redis.call('HSCAN', hashKey, '0', 'COUNT', 10, 'NOVALUES')</code> · <code>await redis.call('FLUSHDB', 'ASYNC')</code></li>
  <li><code>const buf = await shared.callBuffer('DUMP', key);</code> &rarr; <code>await target.call('RESTORE', key, Math.max(pttl, 1000), buf, 'REPLACE')</code></li>
  <li><code>await redis.call('OBJECT', 'ENCODING', k)</code> · <code>await redis.call('OBJECT', 'REFCOUNT', k)</code> · <code>await redis.call('OBJECT', 'IDLETIME', k)</code> · <code>await redis.call('MEMORY', 'USAGE', k, 'SAMPLES', 0)</code></li>
</ul>
</details>
<details><summary>Hint 3 — Key structural snippets before checking the full solution</summary>
<p><strong>Safe SCAN + UNLINK skeleton:</strong></p>
<ul>
  <li>Initialize <code>let cursor = '0'; const seen = new Set();</code></li>
  <li>Replace <code>while (true) { if (keys.length === 0) break; }</code> with <code>do { const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100); … cursor = next; } while (cursor !== '0');</code> — increment <code>emptyBatches</code> when <code>keys.length === 0</code> instead of breaking!</li>
  <li>Only call <code>redis.unlink(...fresh)</code> when <code>fresh.length &gt; 0</code> — passing zero arguments to <code>UNLINK</code> throws an arity error!</li>
</ul>
<p><strong>Simulating a deploy outage in Task 4:</strong> Calling <code>CLIENT KILL TYPE pubsub</code> lets <code>ioredis</code> auto-reconnect in ~20 ms, which is too fast to miss a 1-second TTL! Call <code>sub.disconnect(false)</code> (disabling auto-reconnect) to simulate a genuine 1.4-second container restart while <code>OSC-02</code> expires.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
  <tbody>
    <tr><td>Task 1: Key schema, <code>WRONGTYPE</code> fix, SHA-256 search key + TTL &amp; 20k overhead benchmark</td><td>1.5</td><td><code>cache:v2:room:A101:json</code> (string + TTL) and <code>room:A101:meta</code> (hash) coexist; search key is 32 bytes with <code>TTL=120</code>; 20k short vs long overhead printed.</td></tr>
    <tr><td>Task 2: Session TTL leak fix (6 TTL modes), active expiration curve &amp; 7.4 <code>HEXPIRE</code></td><td>2</td><td>Buggy script shows <code>expires=2</code>; fixed script keeps <code>keys === expires</code>, <code>EXPIRE GT</code> refuses shortening, 160k burst drains to <code>DBSIZE=0</code> with <code>expired_delta=160000</code>, and <code>HEXPIRE</code> switches encoding to <code>listpackex</code>.</td></tr>
    <tr><td>Task 3: Bug-free <code>SCAN</code> + <code>UNLINK</code>, <code>HSCAN NOVALUES</code>, <code>DEL</code> vs <code>UNLINK</code> &amp; 4 <code>lazyfree-*</code></td><td>2</td><td>Survives <code>emptyBatches &gt;= 1</code> to unlink 120/120 stale keys; <code>UNLINK</code> achieves sharply lower <code>opMs</code> and <code>maxPingMs</code> than <code>DEL</code> (e.g. &le; 1/5); all 4 <code>lazyfree-lazy-*</code> set to <code>yes</code>; <code>FLUSHDB ASYNC</code> runs.</td></tr>
    <tr><td>Task 4: Keyspace notifications (<code>Ex</code>), lag measurement &amp; fallback <code>SCAN</code> sweeper</td><td>1.5</td><td>Buggy script shows 0 events for flag <code>x</code> and outage; fixed script logs both channels, positive lag past 1000 ms, outage miss <code>false</code>, and sweeper recovery <code>[OSC-02]</code>.</td></tr>
    <tr><td>Task 5: <code>SELECT</code> leak fix, TTL-preserving <code>COPY</code>/<code>RENAMENX</code>/<code>RENAME</code> &amp; <code>DUMP</code>/<code>RESTORE</code>/<code>MIGRATE</code></td><td>1.5</td><td><code>SELECT 3</code> leak reproduced then eliminated on <code>db0</code>; TTL preserved across <code>COPY</code>/<code>RENAME</code>/<code>RESTORE</code>; tampered byte rejected by CRC64; <code>MIGRATE -&gt; OK</code> over <code>lab-net</code>.</td></tr>
    <tr><td>Task 6: Safe forensics (<code>DBSIZE</code>, <code>RANDOMKEY</code>, <code>OBJECT</code>, <code>MEMORY USAGE</code>, <code>--bigkeys</code>/<code>--memkeys</code>)</td><td>1.5</td><td>Zero calls to <code>KEYS *</code>; all 5 encodings inspected; <code>OBJECT IDLETIME &gt;= 1</code>; both <code>--bigkeys</code> and <code>--memkeys</code> identify the 50k set and 1.5 MB string.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 9 scripts (3 buggy + 6 fixed) run cleanly and every "Done when" check passes.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code line by line with the verified solutions below. Every output in the task sections above came directly from running these exact scripts on Redis 8.2.2 + Node v26.8.1.</p>

<p><strong>1. Task 1 solution — <code>01-keyspace-audit.mjs</code></strong> (encodes disposability, version, and shape in key names; hashes user input with SHA-256 + mandatory TTL):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 01-keyspace-audit.mjs</span>
import { createHash } from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const CACHE_VERSION = 'v2';

export function roomCacheKey(roomId) {
  return &#96;cache:&#36;{CACHE_VERSION}:room:&#36;{roomId}:json&#96;;
}

export function roomMetaKey(roomId) {
  return &#96;room:&#36;{roomId}:meta&#96;;
}

export function searchCacheKey(rawQuery) {
  const digest = createHash('sha256').update(rawQuery).digest('hex').slice(0, 16);
  return &#96;cache:&#36;{CACHE_VERSION}:search:&#36;{digest}&#96;;
}

async function measureBulkOverhead(redis, prefix, count) {
  await redis.flushdb();
  const baseInfo = await redis.info('memory');
  const baseMem = Number(baseInfo.match(/used_memory:(&#92;d+)/)[1]);

  const BATCH = 2000;
  for (let start = 1; start &lt;= count; start += BATCH) {
    const pipe = redis.pipeline();
    const end = Math.min(start + BATCH - 1, count);
    for (let i = start; i &lt;= end; i++) {
      pipe.set(&#96;&#36;{prefix}&#36;{i}&#96;, '1');
    }
    await pipe.exec();
  }

  const afterInfo = await redis.info('memory');
  const afterMem = Number(afterInfo.match(/used_memory:(&#92;d+)/)[1]);
  const singleUsage = await redis.call('MEMORY', 'USAGE', &#96;&#36;{prefix}1&#96;);
  return {
    baseMem,
    afterMem,
    deltaBytes: afterMem - baseMem,
    bytesPerKey: Number(((afterMem - baseMem) / count).toFixed(1)),
    singleUsage,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===');
    await redis.set('labflow:room:A101', JSON.stringify({ status: 'available', seats: 40 }));
    try {
      await redis.hset('labflow:room:A101', 'building', 'Alpha', 'floor', '2');
    } catch (err) {
      console.log('Collision error:', err.message);
      console.log('TYPE labflow:room:A101:', await redis.type('labflow:room:A101'));
    }

    const cacheK = roomCacheKey('A101');
    const metaK = roomMetaKey('A101');
    await redis.set(cacheK, JSON.stringify({ status: 'available', seats: 40 }), 'EX', 300);
    await redis.hset(metaK, 'building', 'Alpha', 'floor', '2');
    console.log(&#96;Fixed: &#36;{cacheK} (type=&#36;{await redis.type(cacheK)}, ttl=&#36;{await redis.ttl(cacheK)})&#96;);
    console.log(&#96;Fixed: &#36;{metaK} (type=&#36;{await redis.type(metaK)})&#96;);

    console.log('&#92;n=== Part B: Bounded search key vs 400-byte raw key ===');
    const longQuery = 'oscilloscope 100MHz '.repeat(20).trim();
    const badKey = &#96;cache:search:&#36;{longQuery}&#96;;
    await redis.set(badKey, '["OSC-01"]');
    const badUsage = await redis.call('MEMORY', 'USAGE', badKey);

    const goodKey = searchCacheKey(longQuery);
    await redis.set(goodKey, '["OSC-01"]', 'EX', 120);
    const goodUsage = await redis.call('MEMORY', 'USAGE', goodKey);
    const goodTtl = await redis.ttl(goodKey);
    console.log(&#96;Raw key:    len=&#36;{badKey.length} bytes, MEMORY USAGE=&#36;{badUsage} bytes, TTL=&#36;{await redis.ttl(badKey)}&#96;);
    console.log(&#96;Hashed key: &#36;{goodKey} (len=&#36;{goodKey.length} bytes, MEMORY USAGE=&#36;{goodUsage} bytes, TTL=&#36;{goodTtl})&#96;);

    console.log('&#92;n=== Part C: Per-key memory overhead (20,000 keys) ===');
    const shortRes = await measureBulkOverhead(redis, 'u:', 20_000);
    const longRes = await measureBulkOverhead(redis, 'labflow:application:cache:room:profile:data:', 20_000);
    console.log(&#96;Short keys ("u:1"):  delta=&#36;{shortRes.deltaBytes} B (~&#36;{shortRes.bytesPerKey} B/key), MEMORY USAGE u:1=&#36;{shortRes.singleUsage} B&#96;);
    console.log(&#96;Long  keys (44+ ch): delta=&#36;{longRes.deltaBytes} B (~&#36;{longRes.bytesPerKey} B/key), MEMORY USAGE ...:1=&#36;{longRes.singleUsage} B&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>2. Task 2 solution — <code>02-ttl-and-hexpire.mjs</code></strong> (deliberately picks <code>KEEPTTL</code> / <code>EX</code> / <code>EXPIRE GT</code> / <code>EXAT</code>, uses <code>EXAT</code> so all 160,000 keys share one logical expiry second, and demonstrates Redis 7.4 <code>HEXPIRE</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 02-ttl-and-hexpire.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function refreshSessionKeepTtl(redis, studentId) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session), 'KEEPTTL');
}

async function refreshSessionSliding(redis, studentId, windowSec = 1800) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session), 'EX', windowSec);
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Fixing session TTL leak &amp; TTL options ===');
    for (let i = 1; i &lt;= 5; i++) {
      await redis.set(&#96;session:SE1800&#36;{i}&#96;, JSON.stringify({ user: &#96;SE1800&#36;{i}&#96; }), 'EX', 1200);
    }
    await refreshSessionKeepTtl(redis, 'SE18001');
    await refreshSessionSliding(redis, 'SE18002', 1800);

    const extendOk = await redis.call('EXPIRE', 'session:SE18003', 3600, 'GT');
    const shortenBlocked = await redis.call('EXPIRE', 'session:SE18003', 600, 'GT');

    const midnightUnix = Math.floor(Date.now() / 1000) + 86400;
    await redis.set('quota:daily:SE18001', '5', 'EXAT', midnightUnix);
    const expireTime = await redis.call('EXPIRETIME', 'quota:daily:SE18001');

    await redis.set('token:otp:SE18001', '948210', 'PX', 45_000);
    const pttlBefore = await redis.pttl('token:otp:SE18001');
    const persistRes = await redis.persist('token:otp:SE18001');
    const ttlAfterPersist = await redis.ttl('token:otp:SE18001');

    console.log(&#96;SE18001 (KEEPTTL): TTL=&#36;{await redis.ttl('session:SE18001')}s&#96;);
    console.log(&#96;SE18002 (EX 1800): TTL=&#36;{await redis.ttl('session:SE18002')}s&#96;);
    console.log(&#96;SE18003 (EXPIRE GT 3600 -&gt; &#36;{extendOk}, GT 600 -&gt; &#36;{shortenBlocked}): TTL=&#36;{await redis.ttl('session:SE18003')}s&#96;);
    console.log(&#96;EXAT matches EXPIRETIME: &#36;{expireTime === midnightUnix} (diff=&#36;{expireTime - Math.floor(Date.now() / 1000)}s)&#96;);
    console.log(&#96;PX PTTL=&#36;{pttlBefore}ms -&gt; PERSIST=&#36;{persistRes} -&gt; TTL=&#36;{ttlAfterPersist}&#96;);

    await redis.del('token:otp:SE18001');
    const ksLine = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? '';
    console.log('INFO keyspace (all keys have TTL):', ksLine);

    console.log('&#92;n=== Part B: Active expiration drain (160,000 keys expiring at same second) ===');
    await redis.flushdb();
    const TOTAL = 160_000;
    const BATCH = 4000;
    const statsBefore = await redis.info('stats');
    const expStart = Number(statsBefore.match(/expired_keys:(&#92;d+)/)[1]);
    const targetExat = Math.floor(Date.now() / 1000) + 3;

    for (let start = 1; start &lt;= TOTAL; start += BATCH) {
      const pipe = redis.pipeline();
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.set(&#96;burst:&#36;{i}&#96;, '1', 'EXAT', targetExat);
      }
      await pipe.exec();
    }
    const waitMs = Math.max(0, targetExat * 1000 - Date.now() + 50);
    await sleep(waitMs);
    for (let step = 0; step &lt;= 12; step++) {
      const dbsize = await redis.dbsize();
      const stats = await redis.info('stats');
      const expNow = Number(stats.match(/expired_keys:(&#92;d+)/)[1]) - expStart;
      console.log(&#96;+&#36;{(step * 0.25).toFixed(2)}s after EXAT  DBSIZE=&#36;{String(dbsize).padEnd(7)} expired_delta=&#36;{expNow}&#96;);
      if (dbsize === 0) break;
      await sleep(250);
    }

    console.log('&#92;n=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===');
    await redis.flushdb();
    const cartKey = 'cart:student:SE18042';
    await redis.hset(cartKey, 'kit:oscilloscope', '1', 'kit:multimeter', '2', 'note:lab', 'Phong A101');
    const encBefore = await redis.call('OBJECT', 'ENCODING', cartKey);

    const hexp1 = await redis.call('HEXPIRE', cartKey, 30, 'FIELDS', 1, 'kit:oscilloscope');
    const hexp2 = await redis.call('HEXPIRE', cartKey, 60, 'FIELDS', 1, 'kit:multimeter');
    const encAfter = await redis.call('OBJECT', 'ENCODING', cartKey);
    const httl = await redis.call('HTTL', cartKey, 'FIELDS', 4, 'kit:oscilloscope', 'kit:multimeter', 'note:lab', 'missing:field');
    const hpers = await redis.call('HPERSIST', cartKey, 'FIELDS', 1, 'kit:multimeter');
    const httlAfter = await redis.call('HTTL', cartKey, 'FIELDS', 2, 'kit:oscilloscope', 'kit:multimeter');

    console.log(&#96;OBJECT ENCODING: before=&#36;{encBefore} -&gt; after HEXPIRE=&#36;{encAfter}&#96;);
    console.log(&#96;HEXPIRE replies: oscilloscope=&#36;{hexp1}, multimeter=&#36;{hexp2}&#96;);
    console.log(&#96;HTTL [oscilloscope, multimeter, note:lab, missing]: [&#36;{httl.join(', ')}]&#96;);
    console.log(&#96;HPERSIST multimeter=&#36;{hpers} -&gt; HTTL [oscilloscope, multimeter]: [&#36;{httlAfter.join(', ')}]&#96;);

    await redis.hset('hold:temp:SE18042', 'kit:probe', '1');
    await redis.call('HEXPIRE', 'hold:temp:SE18042', 1, 'FIELDS', 1, 'kit:probe');
    await sleep(1250);
    console.log(&#96;Single-field hash after 1.25s: EXISTS=&#36;{await redis.exists('hold:temp:SE18042')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>3. Task 3 solution — <code>03-scan-unlink-fixed.mjs</code></strong> (stops only at <code>cursor === '0'</code>, deduplicates with <code>Set</code>, uses <code>UNLINK</code>, enables all four <code>lazyfree-*</code> flags):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 03-scan-unlink-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  pipe.hset('labflow:room:A101:sensors', 'temp', '24.5', 'humidity', '60', 'power_w', '310', 'door', 'closed');
  await pipe.exec();
}

async function scanAndUnlink(redis, pattern, count = 500) {
  let cursor = '0';
  let calls = 0;
  let emptyBatches = 0;
  const seen = new Set();
  let unlinked = 0;

  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', count);
    calls++;
    if (keys.length === 0) {
      emptyBatches++;
    } else {
      const fresh = keys.filter((k) =&gt; !seen.has(k));
      for (const k of fresh) seen.add(k);
      if (fresh.length) unlinked += await redis.unlink(...fresh);
    }
    cursor = next;
  } while (cursor !== '0');

  return { calls, emptyBatches, uniqueFound: seen.size, unlinked };
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function measureDeleteWithProbe(redis, probe, method, key) {
  let maxPingMs = 0;
  let running = true;
  const pingLoop = (async () =&gt; {
    while (running) {
      const t0 = performance.now();
      await probe.ping();
      const dt = performance.now() - t0;
      if (dt &gt; maxPingMs) maxPingMs = dt;
      await new Promise((r) =&gt; setTimeout(r, 2));
    }
  })();

  await new Promise((r) =&gt; setTimeout(r, 10));
  const t0 = performance.now();
  if (method === 'DEL') await redis.del(key);
  else await redis.unlink(key);
  const opMs = performance.now() - t0;
  running = false;
  await pingLoop;
  return { opMs: Number(opMs.toFixed(1)), maxPingMs: Number(maxPingMs.toFixed(1)) };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===');
    await seedSparseKeyspace(redis);
    const res = await scanAndUnlink(redis, 'cache:v1:*', 100);
    console.log(&#96;Fixed SCAN: calls=&#36;{res.calls}, emptyBatches=&#36;{res.emptyBatches}, uniqueFound=&#36;{res.uniqueFound}, unlinked=&#36;{res.unlinked}&#96;);
    console.log(&#96;Remaining DBSIZE (10,000 sessions + 1 hash): &#36;{await redis.dbsize()}&#96;);

    const hashKeys = [];
    let hc = '0';
    do {
      const [next, keys] = await redis.scan(hc, 'TYPE', 'hash', 'COUNT', 1000);
      hashKeys.push(...keys);
      hc = next;
    } while (hc !== '0');
    console.log(&#96;SCAN TYPE hash found: [&#36;{[...new Set(hashKeys)].join(', ')}]&#96;);

    const [, fieldNames] = await redis.call('HSCAN', 'labflow:room:A101:sensors', '0', 'COUNT', 10, 'NOVALUES');
    console.log(&#96;HSCAN NOVALUES fields: [&#36;{fieldNames.join(', ')}]&#96;);

    console.log('&#92;n=== Part B: DEL vs UNLINK on 500,000-member set ===');
    await redis.flushdb();
    await redis.config('SET', 'lazyfree-lazy-user-del', 'no');
    const bigKey = 'labflow:telemetry:old-readings';

    await seedBigSet(redis, bigKey, 500_000);
    const delStats = await measureDeleteWithProbe(redis, probe, 'DEL', bigKey);

    await seedBigSet(redis, bigKey, 500_000);
    const unlinkStats = await measureDeleteWithProbe(redis, probe, 'UNLINK', bigKey);

    console.log(&#96;DEL    500k set: op=&#36;{delStats.opMs} ms | concurrent PING max stall=&#36;{delStats.maxPingMs} ms&#96;);
    console.log(&#96;UNLINK 500k set: op=&#36;{unlinkStats.opMs} ms | concurrent PING max stall=&#36;{unlinkStats.maxPingMs} ms&#96;);

    console.log('&#92;n=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===');
    const flags = [
      'lazyfree-lazy-user-del',
      'lazyfree-lazy-expire',
      'lazyfree-lazy-eviction',
      'lazyfree-lazy-server-del',
    ];
    for (const f of flags) {
      const before = (await redis.config('GET', f))[1];
      await redis.config('SET', f, 'yes');
      const after = (await redis.config('GET', f))[1];
      console.log(&#96;&#36;{f}: &#36;{before} -&gt; &#36;{after}&#96;);
    }

    await seedBigSet(redis, 'labflow:scratch:dump', 100_000);
    const dbBefore = await redis.dbsize();
    const tFlush = performance.now();
    await redis.call('FLUSHDB', 'ASYNC');
    const flushMs = (performance.now() - tFlush).toFixed(1);
    const dbAfter = await redis.dbsize();
    console.log(&#96;FLUSHDB ASYNC: DBSIZE &#36;{dbBefore} -&gt; &#36;{dbAfter} in &#36;{flushMs} ms (data gone immediately; RAM frees in background)&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>4. Task 4 solution — <code>04-keyspace-notify-fixed.mjs</code></strong> (minimal flag <code>Ex</code> + fast hint + fallback <code>SCAN</code> sweeper that guarantees correctness across deploy restarts):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 04-keyspace-notify-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function reconcileExpiredHolds(cmd, released) {
  let cursor = '0';
  const swept = [];
  do {
    const [next, metaKeys] = await cmd.scan(cursor, 'MATCH', 'hold:meta:*', 'COUNT', 100);
    for (const metaKey of metaKeys) {
      const eqId = metaKey.slice('hold:meta:'.length);
      const stillAlive = await cmd.exists(&#96;hold:eq:&#36;{eqId}&#96;);
      if (!stillAlive) {
        if (!released.has(eqId)) {
          released.add(eqId);
          swept.push(eqId);
        }
        await cmd.unlink(metaKey);
      }
    }
    cursor = next;
  } while (cursor !== '0');
  return swept;
}

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const debugSub = cmd.duplicate();
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    console.log('=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===');
    await cmd.config('SET', 'notify-keyspace-events', 'KEx');
    const seenBoth = [];
    debugSub.on('pmessage', (pattern, channel, message) =&gt; {
      seenBoth.push(&#96;&#36;{channel} =&gt; &#36;{message}&#96;);
    });
    await debugSub.psubscribe('__key*@0__:*');
    await cmd.set('hold:demo:1', 'SE18042', 'EX', 1);
    await sleep(1300);
    await cmd.get('hold:demo:1');
    await sleep(100);
    for (const line of seenBoth) console.log('pmessage:', line);
    await debugSub.punsubscribe();

    console.log('&#92;n=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===');
    await cmd.config('SET', 'notify-keyspace-events', 'Ex');
    console.log('CONFIG GET notify-keyspace-events:', (await cmd.config('GET', 'notify-keyspace-events'))[1]);

    const released = new Set();
    const timings = {};

    sub.on('message', async (channel, key) =&gt; {
      if (key.startsWith('hold:eq:')) {
        const eqId = key.slice('hold:eq:'.length);
        timings[eqId] = Date.now();
        released.add(eqId);
        await cmd.unlink(&#96;hold:meta:&#36;{eqId}&#96;);
      }
    });
    await sub.subscribe('__keyevent@0__:expired');

    const tSet = Date.now();
    await cmd.set('hold:meta:OSC-01', JSON.stringify({ student: 'SE18042', expiresAt: tSet + 1000 }));
    await cmd.set('hold:eq:OSC-01', 'SE18042', 'EX', 1);

    const deadlineWait = Date.now() + 3000;
    while (!timings['OSC-01'] &amp;&amp; Date.now() &lt; deadlineWait) {
      await sleep(25);
    }
    const elapsedMs = timings['OSC-01'] ? timings['OSC-01'] - tSet : -1;
    const lagAfterTtlMs = elapsedMs &gt;= 0 ? elapsedMs - 1000 : -1;
    console.log(&#96;OSC-01 expired event arrived after &#36;{elapsedMs} ms (lag past 1000ms TTL: +&#36;{lagAfterTtlMs} ms)&#96;);
    console.log(&#96;OSC-01 released via fast hint: &#36;{released.has('OSC-01')}&#96;);

    console.log('&#92;n=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===');
    await cmd.set('hold:meta:OSC-02', JSON.stringify({ student: 'SE18099', expiresAt: Date.now() + 1000 }));
    await cmd.set('hold:eq:OSC-02', 'SE18099', 'EX', 1);

    sub.disconnect(false);
    console.log('Simulated deploy restart: subscriber disconnected for 1.4s while OSC-02 expires');
    await sleep(1400);
    await cmd.get('hold:eq:OSC-02');
    await sleep(100);
    console.log(&#96;After outage, OSC-02 released by Pub/Sub? &#36;{released.has('OSC-02')}&#96;);

    const swept = await reconcileExpiredHolds(cmd, released);
    console.log(&#96;Sweeper caught &amp; released: [&#36;{swept.join(', ')}]&#96;);
    console.log(&#96;Final released holds: [&#36;{[...released].sort().join(', ')}]&#96;);
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([debugSub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>5. Task 5 solution — <code>05-db-select-and-migrate.mjs</code></strong> (eliminates <code>SELECT</code> in favor of <code>db0</code> prefixes, verifies TTL on <code>COPY</code>/<code>RENAMENX</code>/<code>RENAME</code>, and validates <code>DUMP</code>/<code>RESTORE</code> CRC64 + <code>MIGRATE</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 05-db-select-and-migrate.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TARGET_PORT = Number(process.env.REDIS_TARGET_PORT ?? 6380);
const MIGRATE_HOST = process.env.MIGRATE_HOST ?? '127.0.0.1';
const MIGRATE_PORT = Number(process.env.MIGRATE_PORT ?? TARGET_PORT);

async function main() {
  const shared = new Redis({ host: '127.0.0.1', port: PORT });
  const freshDb0 = new Redis({ host: '127.0.0.1', port: PORT });
  const target = new Redis({ host: '127.0.0.1', port: TARGET_PORT });

  try {
    await shared.flushall();
    await target.flushall();

    console.log('=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===');
    console.log('CONFIG GET databases:', (await shared.config('GET', 'databases'))[1]);
    await shared.select(3);
    await shared.set('report:daily', 'ok');
    await shared.set('room:B202:status', 'booked');
    console.log('Leak check — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));
    const leakKs = (await freshDb0.info('keyspace')).split('&#92;r&#92;n').filter((l) =&gt; l.startsWith('db'));
    console.log('Keyspace during leak:', leakKs.join(' | '));

    await shared.select(0);
    await shared.flushall();
    await shared.set('report:daily:2026-12-06', 'ok', 'EX', 3600);
    await shared.set('room:B202:status', 'booked', 'EX', 3600);
    console.log('Fixed (db0 prefix) — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));

    console.log('&#92;n=== Part B: COPY, RENAMENX, RENAME preserve TTL ===');
    await shared.set('session:lab:101', '{"student":"SE18042"}', 'EX', 600);
    await shared.set('session:lab:102', '{"student":"SE18099"}', 'EX', 900);

    const copyOk = await shared.call('COPY', 'session:lab:101', 'session:lab:101:bak');
    const renameNxBlocked = await shared.renamenx('session:lab:101', 'session:lab:102');
    const renameOk = await shared.rename('session:lab:101', 'session:lab:101:moved');

    console.log(&#96;COPY -&gt; &#36;{copyOk}, backup TTL=&#36;{await shared.ttl('session:lab:101:bak')}s&#96;);
    console.log(&#96;RENAMENX onto existing key -&gt; &#36;{renameNxBlocked} (refused overwrite)&#96;);
    console.log(&#96;RENAME -&gt; &#36;{renameOk}, moved TTL=&#36;{await shared.ttl('session:lab:101:moved')}s&#96;);

    console.log('&#92;n=== Part C: DUMP / RESTORE across servers &amp; CRC64 check ===');
    const dumpBuf = await shared.callBuffer('DUMP', 'session:lab:101:moved');
    const pttl = await shared.pttl('session:lab:101:moved');
    console.log(&#96;DUMP payload: &#36;{dumpBuf.length} bytes, source PTTL=&#36;{pttl} ms&#96;);

    const restoreOk = await target.call('RESTORE', 'session:lab:101:moved', Math.max(pttl, 1000), dumpBuf, 'REPLACE');
    console.log(&#96;Target RESTORE -&gt; &#36;{restoreOk}, value=&#36;{await target.get('session:lab:101:moved')}, TTL=&#36;{await target.ttl('session:lab:101:moved')}s&#96;);

    const corrupted = Buffer.from(dumpBuf);
    corrupted[corrupted.length - 1] ^= 0xff;
    try {
      await target.call('RESTORE', 'session:lab:corrupted', 60_000, corrupted, 'REPLACE');
    } catch (err) {
      console.log('Corrupted RESTORE rejected:', err.message);
    }

    console.log('&#92;n=== Part D: Atomic MIGRATE COPY REPLACE ===');
    try {
      const migRes = await shared.call('MIGRATE', MIGRATE_HOST, MIGRATE_PORT, 'session:lab:102', 0, 5000, 'COPY', 'REPLACE');
      console.log(&#96;MIGRATE -&gt; &#36;{migRes}, target GET=&#36;{await target.get('session:lab:102')}, target TTL=&#36;{await target.ttl('session:lab:102')}s&#96;);
    } catch (err) {
      throw new Error(&#96;MIGRATE failed (&#36;{err.message}). On Docker, attach both containers to lab-net and run with MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379&#96;);
    }
  } finally {
    await Promise.allSettled([shared.quit(), freshDb0.quit(), target.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>6. Task 6 solution — <code>06-keyspace-forensics.mjs</code></strong> (production-safe O(1) sampling + exact <code>MEMORY USAGE</code> + <code>SCAN</code>-based <code>--bigkeys</code> &amp; <code>--memkeys</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Solution: 06-keyspace-forensics.mjs</span>
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function seedMysteryInstance(redis) {
  await redis.flushdb();
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 500; i++) {
    pipe.set(&#96;cache:v2:room:R&#36;{i}:status&#96;, 'available', 'EX', 600);
  }
  pipe.set('stats:rooms:active', '42');
  pipe.set('stats:requests:total', '100000');
  pipe.set('cache:v2:export:full-semester', 'X'.repeat(1_500_000), 'EX', 3600);
  for (let i = 1; i &lt;= 40; i++) {
    pipe.hset('room:A101:schedule', &#96;slot:&#36;{i}&#96;, &#96;SE180&#36;{i}&#96;);
  }
  await pipe.exec();

  const BATCH = 5000;
  for (let start = 0; start &lt; 50_000; start += BATCH) {
    const members = [];
    for (let i = start; i &lt; start + BATCH; i++) members.push(&#96;SE&#36;{180000 + i}&#96;);
    await redis.sadd('labflow:audit:all-student-ids', ...members);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await seedMysteryInstance(redis);

    console.log('=== Part A: DBSIZE &amp; O(1) RANDOMKEY sampling ===');
    console.log('DBSIZE:', await redis.dbsize());
    for (let i = 1; i &lt;= 5; i++) {
      const k = await redis.randomkey();
      const t = await redis.type(k);
      console.log(&#96;Sample #&#36;{i}: &#36;{k} (type=&#36;{t})&#96;);
    }

    console.log('&#92;n=== Part B: OBJECT introspection &amp; exact MEMORY USAGE ===');
    const inspectKeys = [
      'stats:rooms:active',
      'stats:requests:total',
      'cache:v2:room:R1:status',
      'cache:v2:export:full-semester',
      'room:A101:schedule',
      'labflow:audit:all-student-ids',
    ];
    for (const k of inspectKeys) {
      const type = await redis.type(k);
      const enc = await redis.call('OBJECT', 'ENCODING', k);
      const ref = await redis.call('OBJECT', 'REFCOUNT', k);
      const bytes = await redis.call('MEMORY', 'USAGE', k, 'SAMPLES', 0);
      console.log(&#96;&#36;{k.padEnd(32)} type=&#36;{type.padEnd(6)} encoding=&#36;{String(enc).padEnd(9)} refcount=&#36;{String(ref).padEnd(10)} bytes=&#36;{bytes}&#96;);
    }

    await sleep(1100);
    const idleSec = await redis.call('OBJECT', 'IDLETIME', 'room:A101:schedule');
    console.log(&#96;OBJECT IDLETIME room:A101:schedule after 1.1s: &#36;{idleSec}s&#96;);

    console.log('&#92;n=== Part C: redis-cli --bigkeys (summary) ===');
    const bigRaw = execFileSync('redis-cli', ['-p', String(PORT), '--bigkeys'], { encoding: 'utf8' });
    const bigSummary = bigRaw.slice(bigRaw.indexOf('-------- summary -------')).trim();
    console.log(bigSummary);

    console.log('&#92;n=== Part D: redis-cli --memkeys (summary) ===');
    const memRaw = execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' });
    const memSummary = memRaw.slice(memRaw.indexOf('-------- summary -------')).trim();
    console.log(memSummary);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Prove replica non-expiration deterministically (no timing race):</strong> Start a test primary with debug commands enabled on loopback (<code>docker run -d --name lab-primary --network lab-net -p 127.0.0.1:6381:6379 redis:7.4-alpine redis-server --enable-debug-command local</code>) and attach <code>lab-redis-2</code> (on <code>lab-net</code>) as its replica with <code>REPLICAOF lab-primary 6379</code>. On <code>lab-primary</code>, pause active expiration via <code>docker exec lab-primary redis-cli DEBUG SET-ACTIVE-EXPIRE 0</code> (alternatively, lower <code>CONFIG SET hz 1</code> on a large batch), then write 10 keys <code>test:1..10</code> with <code>EX 2</code> and wait 3 seconds. Now query <code>GET test:1</code>, <code>DBSIZE</code>, and <code>INFO stats | grep expired_keys</code> on the <strong>replica</strong> — no race condition because the primary has not swept them yet! Finally run <code>GET test:1</code> (or <code>DEBUG SET-ACTIVE-EXPIRE 1</code>) on the primary and re-check the replica. <strong>Done when:</strong> after 3 seconds, <code>GET test:1</code> on the replica returns <code>(nil)</code> while the replica's <code>DBSIZE</code> is still <code>10</code> (non-zero) and its <code>expired_keys</code> stays <code>0</code>; only after the primary triggers lazy/active expiration and replicates <code>DEL</code> does the replica's <code>DBSIZE</code> drop (with replica <code>expired_keys</code> still <code>0</code>).</li>
  <li><strong>Zero-downtime cache schema migration:</strong> Extend <code>01-keyspace-audit.mjs</code> so LabFlow bumps <code>CACHE_VERSION</code> from <code>v2</code> to <code>v3</code> (changing the JSON shape from <code>{status, seats}</code> to <code>{status, seats, building}</code>) while old <code>v2</code> keys are still in Redis with TTL. <strong>Done when:</strong> new reads immediately populate <code>cache:v3:…</code> with zero <code>JSON</code> shape clashes, zero manual <code>SCAN</code>/<code>DEL</code> needed, and old <code>v2</code> keys drain naturally via TTL.</li>
  <li><strong>Build a prefix-level RAM report using <code>SCAN</code> + <code>MEMORY USAGE</code>:</strong> Write a small Node script that scans <code>06-keyspace-forensics.mjs</code>'s mystery instance (using <code>SCAN COUNT 200</code> + <code>pipeline()</code> calling <code>MEMORY USAGE</code>), groups total bytes by the first two colon-separated segments (e.g. <code>cache:v2</code>, <code>labflow:audit</code>, <code>room:A101</code>), and prints the top 3 prefixes sorted by bytes. <strong>Done when:</strong> the report runs without <code>KEYS *</code> and ranks <code>labflow:audit</code> (~2.78 MB) #1 and <code>cache:v2</code> (~1.54 MB) #2.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every task in this lab maps directly to real backend engineering tickets during OJT or junior backend roles: designing a Redis keyspace specification doc before launching a new microservice, investigating a "Redis RAM grows 10% every week" memory leak, replacing dangerous <code>KEYS *</code> / <code>DEL</code> admin scripts, deciding whether keyspace notifications are safe for payment/hold expiry, and diagnosing an unexpected RAM spike on a production VPS.</p>
<ul>
  <li><strong>Interview Q1 — "Our Redis memory climbs every day even though every session is created with <code>EX 1800</code>. How do you diagnose and fix it?"</strong><br>
  <em>Model answer:</em> First check <code>INFO keyspace</code> and compare <code>keys</code> against <code>expires</code> — if <code>keys</code> climbs while <code>expires</code> lags, keys are losing their TTL. Next audit every write path for plain <code>SET</code> or <code>GETSET</code> on session refresh (which wipes TTL to <code>-1</code>), and fix them with <code>SET … EX 1800</code> (sliding window), <code>SET … KEEPTTL</code>, or <code>EXPIRE … 1800 GT</code>. Also run <code>redis-cli --memkeys</code> to check for unbounded user-input keys lacking TTL.</li>
  <li><strong>Interview Q2 — "Why can't we use <code>KEYS 'cache:*'</code> piped into <code>DEL</code> to clear a cache namespace, and what are the three better options?"</strong><br>
  <em>Model answer:</em> Both <code>KEYS</code> and <code>DEL</code> (on large collections) are <code>O(N)</code> blocking commands on Redis's single execution thread — running them back to back freezes every other client and healthcheck. Ranked from best to acceptable: (1) put TTLs on cache keys from day one; (2) version your cache prefix (<code>cache:v2:</code> &rarr; <code>cache:v3:</code>) so old keys are ignored instantly and expire naturally; (3) if a one-off purge is unavoidable, use a <code>SCAN</code> loop (stopping only when cursor is <code>"0"</code>, never on empty batches) feeding chunked <code>UNLINK</code>, with all four <code>lazyfree-lazy-*</code> settings enabled.</li>
  <li><strong>Interview Q3 — "Can we trigger inventory release or order cancellation purely from Redis Keyspace Notifications (<code>__keyevent@0__:expired</code>)?"</strong><br>
  <em>Model answer:</em> No — not safely on its own. First, <code>expired</code> fires on physical deletion (lazy + active sampling), so delivery can lag seconds past the logical TTL. Second, keyspace notifications ride on Pub/Sub (at-most-once delivery): if the consumer restarts during a deploy or gets disconnected as a slow subscriber, missed events are lost forever with no replay. Use notifications only as a low-latency <em>hint</em> backed by a periodic <code>SCAN</code>/DB sweeper, or use a sorted set timer (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Chapter 4</a>) or Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chapter 8</a>) when durability matters.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Key-as-schema</span><span class="v">Redis has no tables or migrations; colon-separated prefixes encode ownership, disposability, version, and data shape.</span></div>
  <div class="kv"><span class="k">KEEPTTL / EXPIRE GT</span><span class="v">Options that prevent <code>SET</code> from erasing TTL and let <code>EXPIRE</code> extend a session without ever shortening it.</span></div>
  <div class="kv"><span class="k">Lazy vs Active Expiration</span><span class="v">Expired keys are deleted either on read (lazy) or via probabilistic background sampling 10&times;/sec (active) — never on the exact millisecond.</span></div>
  <div class="kv"><span class="k">HEXPIRE / listpackex</span><span class="v">Redis 7.4+ per-field hash TTL commands and internal encoding, avoiding one-key-per-item memory overhead.</span></div>
  <div class="kv"><span class="k">SCAN cursor</span><span class="v">An opaque 64-bit string position in the hash table; stop only when it returns <code>"0"</code>, never on an empty batch.</span></div>
  <div class="kv"><span class="k">UNLINK &amp; lazyfree-*</span><span class="v">Unlinks a key immediately on the main thread and frees large collection memory on a background thread.</span></div>
  <div class="kv"><span class="k">Keyspace Notifications</span><span class="v">Pub/Sub events (<code>__keyspace@db__</code> / <code>__keyevent@db__</code>) enabled by minimal flags like <code>Ex</code>; at-most-once and late by design.</span></div>
  <div class="kv"><span class="k">DUMP / RESTORE (CRC64)</span><span class="v">RDB-encoded single-key serialization with version and checksum verification for safe cross-server transfer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Encode disposability (<code>cache:</code> vs <code>session:</code>), version (<code>v2</code>), and shape (<code>:json</code> vs <code>:meta</code>) directly in key names; always hash unbounded user input and attach a TTL.</li>
  <li>Plain <code>SET</code> and <code>GETSET</code> wipe TTL (use <code>KEEPTTL</code>, <code>EX</code>, <code>EXPIRE GT</code>, or <code>EXAT</code>); active expiration drains bulk keys over ticks; Redis 7.4 <code>HEXPIRE</code> lets individual hash fields expire cleanly.</li>
  <li>Never stop a <code>SCAN</code> loop on an empty batch — stop only at <code>cursor === '0'</code>; default to <code>UNLINK</code> and enable all four <code>lazyfree-lazy-*</code> flags; protect <code>FLUSHDB ASYNC</code> with ACLs (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Chapter 10</a>).</li>
  <li>Configure minimal <code>notify-keyspace-events</code> (e.g. <code>Ex</code>, never <code>KEA</code>) and always pair Pub/Sub expiry hints with a fallback sweeper.</li>
  <li>Avoid numbered databases (<code>SELECT</code> leaks connection state and fails in Cluster); use <code>db0</code> prefixes, <code>COPY</code>/<code>RENAME</code>/<code>DUMP</code>/<code>RESTORE</code> for safe key movement, and <code>OBJECT</code>/<code>--bigkeys</code>/<code>--memkeys</code> for safe RAM forensics.</li>
  <li>Related Node.js deep dives: <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 — Cache-aside &amp; TTL</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 — RAM cost of key layout</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-5-pubsub-streams">Node.js 12.5 — Pub/Sub vs Streams</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 — Blocking commands in production</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Command Reference</span><span class="lc-sub">Full reference for EXPIRE/HEXPIRE, SCAN/HSCAN, UNLINK, COPY, DUMP/RESTORE, MIGRATE, OBJECT, and MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Redis Keyspace &amp; Data Types Guide</span><span class="lc-sub">Official guidance on colon naming conventions, key limits, expiration semantics, and keyspace notifications.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis Official Documentation</span><span class="lc-sub">Usage patterns for pipeline(), duplicate() subscribers, call() for Redis 7.4+ commands, and callBuffer() for binary DUMP/RESTORE.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:crypto (SHA-256 key hashing), Buffer manipulation, and child_process.execFileSync.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab 2 · Thiết kế khoá, TTL, SCAN/UNLINK, Thông báo không gian khoá &amp; Điều tra RAM</span>
<h2>Thuần hoá không gian khoá Redis đang mất kiểm soát của LabFlow trước khi RAM chạm 100%</h2>
<p class="lead">Hai tuần sau khi LabFlow mở beta, bộ nhớ Redis cứ leo đều mỗi đêm không chịu giảm, ô tìm kiếm sinh ra hàng nghìn khoá khổng lồ sống bất tử, script dọn bộ đệm cũ làm đứng hình API mà vẫn bỏ sót sạch khoá rác, sự kiện hết hạn giữ thiết bị biến mất mỗi lần deploy, và một client dùng chung âm thầm ghi trạng thái phòng vào nhầm cơ sở dữ liệu. Trong bài lab này, bạn tự tay tái hiện từng sự cố trên máy chủ Redis thật rồi xử lý triệt để toàn bộ không gian khoá.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi bạn cứu mô hình thực thi và vòng đời client của LabFlow ở <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, nhóm mở thử nghiệm beta <strong>LabFlow</strong> (nền tảng đặt phòng lab và mượn thiết bị IoT — đồ án SWP391) trên một VPS 6 GB RAM chạy Docker Compose. Mười ngày sau, cảnh báo lúc 2 giờ sáng réo lên với năm triệu chứng dính chặt vào nhau:</p>
<ul>
  <li><strong>Lỗi <code>WRONGTYPE</code> &amp; khoá tìm kiếm không giới hạn:</strong> Hai bạn trong nhóm cùng ghi vào <code>labflow:room:A101</code> (một người lưu chuỗi JSON, một người lưu hash) khiến API văng lỗi <code>WRONGTYPE</code>; cùng lúc đó, một con bot quét <code>GET /api/search?q=…</code> tạo ra hàng nghìn khoá dài hơn 400 byte không có TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Bài 2.1</a>).</li>
  <li><strong>Phiên đăng nhập bất tử:</strong> RAM nhích lên đều mỗi ngày. Trong <code>INFO keyspace</code>, số <code>keys</code> cứ tăng trong khi <code>expires</code> tụt lại phía sau — mỗi lần làm mới phiên, mã nguồn chạy lệnh <code>SET</code> trơn và âm thầm xoá sạch TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>).</li>
  <li><strong>Script dọn cache hỏng &amp; API đứng hình:</strong> Một cron dọn <code>cache:v1:*</code> thoát ngay sau mẻ <code>SCAN</code> rỗng đầu tiên, còn lệnh <code>DEL</code> xoá tập dữ liệu đo đạc 500.000 phần tử làm đông cứng luồng chính khiến healthcheck hết giờ (<a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Bài 2.3</a>).</li>
  <li><strong>Giữ chỗ thiết bị hết hạn nhưng không nhả:</strong> Tính năng giữ thiết bị dùng thông báo không gian khoá (<em>keyspace notifications</em>); lúc đầu chẳng bắn sự kiện nào vì đặt sai cờ <code>x</code>, tới khi sửa xong thì vẫn mất sự kiện mỗi lần khởi động lại container lúc deploy (<a href="/courses/redis/learn?lessonSlug=rd-2-4-thong-bao">Bài 2.4</a>).</li>
  <li><strong>Dữ liệu bay sang DB lạ &amp; thủ phạm ăn RAM bí ẩn:</strong> Một hàm báo cáo gọi <code>SELECT 3</code> trên client dùng chung rồi quên chuyển về <code>db0</code>, khiến dữ liệu đặt phòng bị ghi lạc sang <code>db3</code>; đồng thời chẳng ai biết khoá nào đang ngốn hàng megabyte RAM (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Bài 2.5</a>).</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–105 phút. Lab này luyện trọn vẹn cả năm bài của Chương 2: <a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">2.1 Thiết kế tên khoá</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">2.2 Hết hạn thật sự hoạt động ra sao</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">2.3 Tìm và xoá khoá an toàn</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-4-thong-bao">2.4 Thông báo không gian khoá</a>, và <a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">2.5 Cơ sở dữ liệu đánh số và các lệnh khoá còn lại</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — chiếc tủ lạnh cạnh bếp.</strong> Hãy hình dung Redis như chiếc tủ lạnh nhỏ đặt ngay cạnh bếp: lấy đồ cực nhanh, nhưng sức chứa có hạn và mất điện là trống trơn. <strong>Tiền tố tên khoá</strong> (<em>key prefix</em>) là nhãn dán từng ngăn tủ (<code>cache:</code> = đồ ăn thừa lúc 3 giờ sáng vứt đi không tiếc; <code>session:</code> = hộp cơm đang ăn dở). <strong>TTL</strong> (<em>time to live</em> — thời gian sống) là hạn sử dụng in trên nắp hộp — hộp quá hạn không tự nhảy vào thùng rác đúng 00:00; nó chỉ bị vứt khi có ai mở ra lấy (<em>hết hạn lười — lazy expiration</em>) hoặc khi chủ bếp cứ mỗi giây lại mở tủ 10 lần, mỗi lần bốc ngẫu nhiên 20 hộp kiểm tra (<em>hết hạn chủ động — active expiration</em>). <strong>Thông báo không gian khoá</strong> giống chiếc loa phát thanh trong bếp đọc tên hộp vừa vứt — ai tháo tai nghe lúc khởi động lại container là lỡ luôn bản tin. Còn <strong>cơ sở dữ liệu đánh số</strong> (<code>SELECT 0..15</code>) chỉ là 16 ngăn kéo chung một chiếc tủ lạnh và chung một hạn mức điện/dung lượng — nhét đầy ngăn 3 thì ngăn 0 vẫn bị ép đẩy đồ ra ngoài.</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế với cuongthai.com:</strong> cuongthai.com chạy Cloudflare &rarr; nginx &rarr; Docker Compose trên đúng một VPS 6 GB RAM (Next.js + Express + PostgreSQL + Redis). Trên một VPS 6 GB dùng chung với PostgreSQL, một không gian khoá không đánh phiên bản hay lỗi rò rỉ TTL kho phiên đăng nhập không chỉ làm chậm Redis — nó có thể hút cạn RAM của cả VPS. Và giống bài học thật ngày 10/10/2026 trên cuongthai.com (không bao giờ để dữ liệu dev/test trộn lẫn với production — phải tách hộp cát rõ ràng), dùng <code>SELECT 3</code> trên cùng một máy chủ Redis tạo ảo giác tách biệt trong khi vẫn dùng chung một luồng xử lý, một hạn mức RAM và một tệp AOF.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Quy ước tên khoá</span><span class="lz-v"><code>cache:v2:…</code> (vứt được + có phiên bản), <code>room:&lt;id&gt;:meta</code> (rõ hình dạng), <code>cache:v2:search:&lt;sha256_16&gt;</code> (độ dài cố định + TTL)</span></div>
  <div class="lz-layer"><span class="lz-k">TTL &amp; Vòng đời</span><span class="lz-v"><code>KEEPTTL</code> / <code>EX</code> / <code>EXPIRE GT</code> / <code>EXAT</code> + <code>HEXPIRE</code> Redis 7.4 (<code>listpackex</code>) + hết hạn lười &amp; chủ động</span></div>
  <div class="lz-layer"><span class="lz-k">Thao tác an toàn</span><span class="lz-v">Vòng lặp con trỏ <code>SCAN</code> (chỉ dừng ở <code>"0"</code>) + <code>UNLINK</code> theo mẻ + 4 cờ <code>lazyfree-lazy-*</code> + <code>FLUSHDB ASYNC</code></span></div>
  <div class="lz-layer"><span class="lz-k">Sự kiện &amp; Quét dọn</span><span class="lz-v"><code>notify-keyspace-events Ex</code> làm gợi ý nhanh + vòng quét <code>SCAN</code> dự phòng khi deploy mất tin</span></div>
  <div class="lz-layer"><span class="lz-k">Di chuyển &amp; Điều tra</span><span class="lz-v">Chỉ dùng tiền tố trên <code>db0</code> + <code>COPY</code>/<code>RENAME</code>/<code>DUMP</code>/<code>RESTORE</code> (CRC64) + <code>OBJECT</code>/<code>MEMORY USAGE</code>/<code>--memkeys</code></span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn tự tin nói được:</p>
<ul>
  <li>Tôi thiết kế được quy ước tên khoá cho production (tiền tố thể hiện tính vứt-được, tiền tố phiên bản, băm đầu vào người dùng kèm TTL bắt buộc) để chặn đụng độ <code>WRONGTYPE</code> và lỗ hổng làm đầy RAM bằng ô tìm kiếm.</li>
  <li>Tôi chẩn đoán được lỗi rò rỉ TTL từ <code>INFO keyspace</code> (<code>keys</code> so với <code>expires</code>), chọn đúng lệnh đặt TTL (<code>KEEPTTL</code>, <code>EX</code>, <code>EXPIRE GT</code>, <code>EXAT</code>, và <code>HEXPIRE</code> của Redis 7.4), và giải thích được vì sao hết hạn chủ động xả khoá theo từng nhịp chứ không tức thì.</li>
  <li>Tôi viết được vòng lặp <code>SCAN</code> + <code>UNLINK</code> theo mẻ sống sót qua các mẻ rỗng, dùng được <code>HSCAN … NOVALUES</code>, đo được độ trễ chặn của <code>DEL</code> so với <code>UNLINK</code>, và bật đúng cả bốn cờ <code>lazyfree-lazy-*</code>.</li>
  <li>Tôi cấu hình được cờ tối thiểu cho <code>notify-keyspace-events</code> (<code>Ex</code>), chứng minh được sự kiện <code>expired</code> tới muộn và bị mất khi ngắt kết nối Pub/Sub, rồi ghép vòng quét <code>SCAN</code> dự phòng để hệ thống luôn đúng.</li>
  <li>Tôi chứng minh được lỗi rò trạng thái <code>SELECT</code> trên client dùng chung, chuyển khoá giữa hai máy chủ giữ nguyên TTL bằng <code>DUMP</code>/<code>RESTORE</code> (có kiểm tổng CRC64) và <code>MIGRATE</code>, và truy tìm khoá ăn RAM an toàn bằng <code>OBJECT</code>, <code>MEMORY USAGE</code>, <code>--bigkeys</code>, <code>--memkeys</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab):</strong> Cả ba script tái hiện lỗi (<code>02-ttl-buggy.mjs</code>, <code>03-scan-unlink-buggy.mjs</code>, <code>04-keyspace-notify-buggy.mjs</code>) đều hiện rõ triệu chứng hỏng; cả sáu script lời giải chạy sạch với mã thoát 0 trên Redis cục bộ của bạn; Nhiệm vụ 1 hết <code>WRONGTYPE</code> và thu gọn khoá tìm kiếm 412 byte xuống 32 byte có TTL; Nhiệm vụ 2 giữ <code>keys === expires</code>, xả hết 160.000 khoá về <code>DBSIZE=0</code> với <code>expired_delta=160000</code>, và chuyển mã hoá hash từ <code>listpack</code> sang <code>listpackex</code> bằng <code>HEXPIRE</code>; Nhiệm vụ 3 xoá đủ 120/120 khoá cũ dù gặp <code>emptyBatches &gt;= 1</code> và cho thấy <code>UNLINK</code> có cả <code>opMs</code> lẫn <code>maxPingMs</code> nhỏ hơn rõ rệt so với <code>DEL</code> trên set 500k phần tử (ví dụ &le; 1/5); Nhiệm vụ 4 thu hồi được thiết bị bị lỡ sự kiện Pub/Sub nhờ vòng quét <code>SCAN</code>; Nhiệm vụ 5 chuyển khoá giữ nguyên TTL qua máy chủ thứ hai (bao gồm <code>MIGRATE -&gt; OK</code> qua mạng <code>lab-net</code>) và chứng minh <code>RESTORE</code> từ chối bản đổ bị hỏng CRC64; và Nhiệm vụ 6 chỉ ra đúng hai thủ phạm ăn RAM bằng <code>--bigkeys</code> và <code>--memkeys</code> mà tuyệt đối không gọi <code>KEYS *</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+ (các số đo trong bài chạy thật trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — số byte và số mili giây trên máy bạn và trên Redis 7.4 sẽ khác), <code>redis-cli</code>, và Redis 7.4+ hoặc 8.x (bắt buộc để chạy <code>HEXPIRE</code> và <code>HSCAN NOVALUES</code>).</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bật Redis 7.4+ cục bộ, gắn chặt vào 127.0.0.1</span>
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

<span class="tok-comment"># Kiểm tra phiên bản Redis (&gt;= 7.4) và kết nối</span>
redis-cli INFO server | grep redis_version
redis-cli PING

<span class="tok-comment"># 2. Tạo thư mục làm lab và cài ioredis</span>
mkdir -p lab-redis-ch2 &amp;&amp; cd lab-redis-ch2
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Lưu ý về cổng và output:</em> Mọi script mặc định nối vào <code>127.0.0.1:6379</code> (Nhiệm vụ 5 dùng thêm một máy chủ Redis thứ hai ở cổng <code>6380</code>; lệnh bật nằm ngay trong Nhiệm vụ 5). Mọi khối <code>.out</code> dưới đây đều được chép từ lần chạy thật trên Redis tạm 8.2.2 ở cổng nội bộ của máy soạn; trên máy bạn dùng cổng mặc định <code>6379</code> nên bỏ <code>-p</code> khi gõ <code>redis-cli</code>.</p>

<p><strong>Cây thư mục làm việc:</strong></p>
<pre><code class="language-text">lab-redis-ch2/
├── package.json                  ("type": "module", dependency: "ioredis")
├── 01-keyspace-audit.mjs         (Nhiệm vụ 1 khởi đầu — TODO quy ước tên khoá &amp; đo RAM)
├── 02-ttl-buggy.mjs              (Nhiệm vụ 2 mã lỗi — tái hiện lỗi SET xoá TTL)
├── 02-ttl-and-hexpire.mjs        (Nhiệm vụ 2 khung khởi đầu — TODO KEEPTTL, xả EXAT, HEXPIRE)
├── 03-scan-unlink-buggy.mjs      (Nhiệm vụ 3 mã lỗi — SCAN dừng sớm + DEL gây chặn)
├── 03-scan-unlink-fixed.mjs      (Nhiệm vụ 3 khung khởi đầu — TODO con trỏ SCAN, UNLINK, lazyfree-*)
├── 04-keyspace-notify-buggy.mjs  (Nhiệm vụ 4 mã lỗi — cờ "x" câm lặng + rớt tin khi deploy)
├── 04-keyspace-notify-fixed.mjs  (Nhiệm vụ 4 khung khởi đầu — TODO gợi ý Ex + vòng quét SCAN)
├── 05-db-select-and-migrate.mjs  (Nhiệm vụ 5 khởi đầu — rò SELECT, COPY/RENAME, DUMP/RESTORE)
└── 06-keyspace-forensics.mjs     (Nhiệm vụ 6 khởi đầu — OBJECT, MEMORY USAGE, --bigkeys/--memkeys)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch2/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-2 (9 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch2/ vừa tạo ở trên

cat &gt; 01-keyspace-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/01-keyspace-audit.mjs
// Nhiệm vụ 1 (Khởi đầu): Thiết kế tên khoá, sửa WRONGTYPE, băm đầu vào tìm kiếm, đo chi phí bộ nhớ mỗi khoá.
import { createHash } from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const CACHE_VERSION = 'v2';

export function roomCacheKey(roomId) {
  // TODO 1: trả về tiền tố vứt-được có phiên bản và hình dạng, vd: cache:v2:room:&lt;roomId&gt;:json
  throw new Error('TODO 1: implement roomCacheKey');
}

export function roomMetaKey(roomId) {
  // TODO 2: trả về khoá riêng cho hash metadata của phòng, vd: room:&lt;roomId&gt;:meta
  throw new Error('TODO 2: implement roomMetaKey');
}

export function searchCacheKey(rawQuery) {
  // TODO 3: băm rawQuery bằng SHA-256, cắt 16 ký tự hex, trả về cache:v2:search:&lt;hash16&gt;
  throw new Error('TODO 3: implement searchCacheKey');
}

async function measureBulkOverhead(redis, prefix, count) {
  await redis.flushdb();
  const baseInfo = await redis.info('memory');
  const baseMem = Number(baseInfo.match(/used_memory:(&#92;d+)/)[1]);

  // Nạp theo lô 2.000 lệnh bằng pipeline (Bài 1.4)
  const BATCH = 2000;
  for (let start = 1; start &lt;= count; start += BATCH) {
    const pipe = redis.pipeline();
    const end = Math.min(start + BATCH - 1, count);
    for (let i = start; i &lt;= end; i++) {
      pipe.set(&#96;&#36;{prefix}&#36;{i}&#96;, '1');
    }
    await pipe.exec();
  }

  const afterInfo = await redis.info('memory');
  const afterMem = Number(afterInfo.match(/used_memory:(&#92;d+)/)[1]);
  const singleUsage = await redis.call('MEMORY', 'USAGE', &#96;&#36;{prefix}1&#96;);
  return {
    baseMem,
    afterMem,
    deltaBytes: afterMem - baseMem,
    bytesPerKey: Number(((afterMem - baseMem) / count).toFixed(1)),
    singleUsage,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // Phần A: Tái hiện WRONGTYPE do 2 tính năng dùng chung tên khoá labflow:room:A101
    console.log('=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===');
    await redis.set('labflow:room:A101', JSON.stringify({ status: 'available', seats: 40 }));
    try {
      await redis.hset('labflow:room:A101', 'building', 'Alpha', 'floor', '2');
    } catch (err) {
      console.log('Collision error:', err.message);
      console.log('TYPE labflow:room:A101:', await redis.type('labflow:room:A101'));
    }

    // TODO 4: dùng roomCacheKey('A101') cho JSON (kèm EX 300) và roomMetaKey('A101') cho hash
    const cacheK = roomCacheKey('A101');
    const metaK = roomMetaKey('A101');
    await redis.set(cacheK, JSON.stringify({ status: 'available', seats: 40 }), 'EX', 300);
    await redis.hset(metaK, 'building', 'Alpha', 'floor', '2');
    console.log(&#96;Fixed: &#36;{cacheK} (type=&#36;{await redis.type(cacheK)}, ttl=&#36;{await redis.ttl(cacheK)})&#96;);
    console.log(&#96;Fixed: &#36;{metaK} (type=&#36;{await redis.type(metaK)})&#96;);

    // Phần B: Đầu vào tìm kiếm không giới hạn -&gt; băm cố định 16 hex + bắt buộc TTL
    console.log('&#92;n=== Part B: Bounded search key vs 400-byte raw key ===');
    const longQuery = 'oscilloscope 100MHz '.repeat(20).trim();
    const badKey = &#96;cache:search:&#36;{longQuery}&#96;;
    await redis.set(badKey, '["OSC-01"]');
    const badUsage = await redis.call('MEMORY', 'USAGE', badKey);

    const goodKey = searchCacheKey(longQuery);
    await redis.set(goodKey, '["OSC-01"]', 'EX', 120);
    const goodUsage = await redis.call('MEMORY', 'USAGE', goodKey);
    const goodTtl = await redis.ttl(goodKey);
    console.log(&#96;Raw key:    len=&#36;{badKey.length} bytes, MEMORY USAGE=&#36;{badUsage} bytes, TTL=&#36;{await redis.ttl(badKey)}&#96;);
    console.log(&#96;Hashed key: &#36;{goodKey} (len=&#36;{goodKey.length} bytes, MEMORY USAGE=&#36;{goodUsage} bytes, TTL=&#36;{goodTtl})&#96;);

    // Phần C: Đo chi phí cố định mỗi khoá (20.000 khoá tên ngắn vs tên dài)
    console.log('&#92;n=== Part C: Per-key memory overhead (20,000 keys) ===');
    const shortRes = await measureBulkOverhead(redis, 'u:', 20_000);
    const longRes = await measureBulkOverhead(redis, 'labflow:application:cache:room:profile:data:', 20_000);
    console.log(&#96;Short keys ("u:1"):  delta=&#36;{shortRes.deltaBytes} B (~&#36;{shortRes.bytesPerKey} B/key), MEMORY USAGE u:1=&#36;{shortRes.singleUsage} B&#96;);
    console.log(&#96;Long  keys (44+ ch): delta=&#36;{longRes.deltaBytes} B (~&#36;{longRes.bytesPerKey} B/key), MEMORY USAGE ...:1=&#36;{longRes.singleUsage} B&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-ttl-and-hexpire.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/02-ttl-and-hexpire.mjs
// Nhiệm vụ 2 (Khung khởi đầu): Sửa rò rỉ TTL (KEEPTTL / EX / EXPIRE GT / EXAT / PX / PERSIST),
// quan sát hết hạn chủ động theo thời gian, và dùng HEXPIRE/HTTL/HPERSIST (Redis 7.4+).
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function refreshSessionKeepTtl(redis, studentId) {
  // TODO 1a: đọc session:&lt;studentId&gt;, cập nhật lastSeen, ghi lại bằng SET ... KEEPTTL
  throw new Error('TODO 1a: implement refreshSessionKeepTtl');
}

async function refreshSessionSliding(redis, studentId, windowSec = 1800) {
  // TODO 1b: đọc session:&lt;studentId&gt;, cập nhật lastSeen, ghi lại bằng SET ... EX windowSec
  throw new Error('TODO 1b: implement refreshSessionSliding');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Fixing session TTL leak &amp; TTL options ===');
    // TODO 1c: tạo 5 phiên session:SE18001..5 (EX 1200);
    //   gọi refreshSessionKeepTtl (SE18001), refreshSessionSliding (SE18002, 1800);
    //   thử EXPIRE session:SE18003 3600 GT rồi 600 GT;
    //   thử SET quota:daily:SE18001 '5' EXAT (now + 86400) + kiểm EXPIRETIME;
    //   thử SET token:otp:SE18001 '948210' PX 45000 -&gt; PTTL -&gt; PERSIST -&gt; TTL (rồi DEL trước khi in INFO keyspace).

    console.log('&#92;n=== Part B: Active expiration drain (160,000 keys expiring at same second) ===');
    // TODO 2: FLUSHDB, đọc mốc expired_keys ban đầu từ INFO stats;
    //   đặt targetExat = Math.floor(Date.now() / 1000) + 3;
    //   pipeline nạp 160.000 khoá burst:1..160000 với EXAT targetExat;
    //   sleep tới ngay sau targetExat (+50ms), rồi lặp mỗi 250ms in DBSIZE và expired_delta tới khi DBSIZE === 0.

    console.log('&#92;n=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===');
    // TODO 3: FLUSHDB, tạo hash cart:student:SE18042 với 3 trường:
    //   kit:oscilloscope='1', kit:multimeter='2', note:lab='Phong A101';
    //   đo OBJECT ENCODING trước/sau khi HEXPIRE kit:oscilloscope=30s và kit:multimeter=60s;
    //   đọc HTTL cho 4 trường [kit:oscilloscope, kit:multimeter, note:lab, missing:field];
    //   chạy HPERSIST cho kit:multimeter rồi kiểm HTTL lại;
    //   tạo hash 1 trường hold:temp:SE18042 (kit:probe='1', HEXPIRE 1), sleep 1250ms, kiểm EXISTS.
    throw new Error('TODO 1-3: implement Task 2');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 02-ttl-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/02-ttl-buggy.mjs
// Nhiệm vụ 2 (Mã lỗi sự cố): Tái hiện lỗi rò bộ nhớ kho phiên đăng nhập do lệnh SET trơn xoá mất TTL.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// ❌ LỖI PRODUCTION: nạp phiên, cập nhật lastSeen rồi ghi ngược bằng SET trơn -&gt; xoá sạch TTL!
async function refreshSessionBuggy(redis, studentId) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session)); // &lt;-- KHÔNG có KEEPTTL hay EX!
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // Tạo 5 phiên sinh viên có TTL 1800 giây
    for (let i = 1; i &lt;= 5; i++) {
      await redis.set(&#96;session:SE1800&#36;{i}&#96;, JSON.stringify({ user: &#96;SE1800&#36;{i}&#96;, role: 'student' }), 'EX', 1800);
    }
    const beforeKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('Before refresh:', beforeKeyspace);
    console.log('TTL session:SE18001 before:', await redis.ttl('session:SE18001'));

    // 3 sinh viên hoạt động và làm mới phiên bằng hàm lỗi
    await refreshSessionBuggy(redis, 'SE18001');
    await refreshSessionBuggy(redis, 'SE18002');
    await refreshSessionBuggy(redis, 'SE18003');

    const afterKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('After buggy refresh:', afterKeyspace);
    console.log('TTL session:SE18001 after SET:', await redis.ttl('session:SE18001'));

    // Kiểm thêm lệnh thay thế giá trị (GETSET) so với lệnh sửa tại chỗ (APPEND, INCR)
    await redis.set('labflow:token:demo', 'v1', 'EX', 100);
    await redis.getset('labflow:token:demo', 'v2');
    console.log('TTL after GETSET:', await redis.ttl('labflow:token:demo'));

    await redis.set('labflow:log:demo', 'start', 'EX', 100);
    await redis.append('labflow:log:demo', '|ok');
    console.log('TTL after APPEND:', await redis.ttl('labflow:log:demo'));

    await redis.set('labflow:hits:demo', '10', 'EX', 100);
    await redis.incr('labflow:hits:demo');
    console.log('TTL after INCR:', await redis.ttl('labflow:hits:demo'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-scan-unlink-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/03-scan-unlink-buggy.mjs
// Nhiệm vụ 3 (Mã lỗi sự cố): Tái hiện 2 lỗi thực tế:
//   Bug A: Vòng lặp SCAN dừng khi gặp mẻ rỗng -&gt; bỏ sót phần lớn cache:v1:*
//   Bug B: DEL một set 500.000 phần tử làm đông cứng luồng chính, PING từ client khác bị chặn.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    // BUG A: SCAN dừng sớm khi gặp mẻ rỗng vì MATCH lọc SAU khi lấy về
    console.log('=== Bug A: SCAN stopping on empty batch ===');
    await seedSparseKeyspace(redis);
    let cursor = '0';
    let calls = 0;
    let deleted = 0;
    while (true) {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'cache:v1:*', 'COUNT', 100);
      calls++;
      if (keys.length === 0) {
        console.log(&#96;Stopped early on call #&#36;{calls} because keys.length === 0 (cursor was "&#36;{next}")&#96;);
        break; // ❌ SAI: dừng vì mẻ rỗng thay vì cursor === '0'!
      }
      deleted += await redis.del(...keys);
      cursor = next;
      if (cursor === '0') break;
    }
    // Đếm thật còn bao nhiêu cache:v1:* bị bỏ sót
    let remaining = 0;
    let c = '0';
    do {
      const [n, ks] = await redis.scan(c, 'MATCH', 'cache:v1:*', 'COUNT', 1000);
      remaining += ks.length;
      c = n;
    } while (c !== '0');
    console.log(&#96;Buggy cleanup deleted=&#36;{deleted}, left behind=&#36;{remaining} of 120 stale keys&#96;);

    // BUG B: DEL một set 500.000 phần tử chặn luồng chính
    console.log('&#92;n=== Bug B: Blocking DEL on a 500,000-member set ===');
    await redis.flushdb();
    await redis.config('SET', 'lazyfree-lazy-user-del', 'no');
    const bigKey = 'labflow:telemetry:old-readings';
    await seedBigSet(redis, bigKey, 500_000);
    const card = await redis.scard(bigKey);
    const usage = await redis.call('MEMORY', 'USAGE', bigKey);
    console.log(&#96;Seeded &#36;{bigKey}: SCARD=&#36;{card}, MEMORY USAGE=&#36;{usage} bytes&#96;);

    let maxPingMs = 0;
    let running = true;
    const pingLoop = (async () =&gt; {
      while (running) {
        const t0 = performance.now();
        await probe.ping();
        const dt = performance.now() - t0;
        if (dt &gt; maxPingMs) maxPingMs = dt;
        await new Promise((r) =&gt; setTimeout(r, 2));
      }
    })();

    await new Promise((r) =&gt; setTimeout(r, 10));
    const tDel = performance.now();
    await redis.del(bigKey);
    const delMs = performance.now() - tDel;
    running = false;
    await pingLoop;
    console.log(&#96;DEL took=&#36;{delMs.toFixed(1)} ms | concurrent PING max stall=&#36;{maxPingMs.toFixed(1)} ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 03-scan-unlink-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/03-scan-unlink-fixed.mjs
// Nhiệm vụ 3 (Khung khởi đầu): Vòng lặp SCAN + UNLINK an toàn, TYPE hash, HSCAN NOVALUES,
// so găng DEL vs UNLINK trên set 500.000 phần tử, bật 4 cờ lazyfree-* và thử FLUSHDB ASYNC.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  pipe.hset('labflow:room:A101:sensors', 'temp', '24.5', 'humidity', '60', 'power_w', '310', 'door', 'closed');
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function scanAndUnlink(redis, pattern, count = 100) {
  // TODO 1: duyệt toàn bộ không gian khoá với SCAN (giữ cursor là chuỗi, KHÔNG dừng ở mẻ rỗng),
  //   đếm calls &amp; emptyBatches, khử trùng bằng Set, và chỉ gọi UNLINK khi có khoá mới.
  //   Trả về { calls, emptyBatches, uniqueFound, unlinked }.
  throw new Error('TODO 1: implement scanAndUnlink');
}

async function measureDeleteWithProbe(redis, probe, method, key) {
  // TODO 3: chạy vòng lặp probe.ping() song song (mỗi 2ms) trong lúc gọi DEL hoặc UNLINK trên key,
  //   trả về { opMs, maxPingMs }.
  throw new Error('TODO 3: implement measureDeleteWithProbe');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===');
    await seedSparseKeyspace(redis);
    // TODO 2: gọi scanAndUnlink(redis, 'cache:v1:*', 100), in kết quả &amp; DBSIZE còn lại (10001);
    //   chạy SCAN ... TYPE hash tìm labflow:room:A101:sensors;
    //   chạy HSCAN labflow:room:A101:sensors 0 COUNT 10 NOVALUES (Redis 7.4+).

    console.log('&#92;n=== Part B: DEL vs UNLINK on 500,000-member set ===');
    // TODO 3b: FLUSHDB, đặt lazyfree-lazy-user-del = no, seedBigSet 500_000 phần tử cho
    //   labflow:telemetry:old-readings, đo DEL rồi seed lại và đo UNLINK bằng measureDeleteWithProbe.

    console.log('&#92;n=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===');
    // TODO 4: bật 4 cờ lazyfree-lazy-{user-del,expire,eviction,server-del} -&gt; yes;
    //   nạp set 100_000 phần tử labflow:scratch:dump rồi đo FLUSHDB ASYNC (DBSIZE 1 -&gt; 0).
    throw new Error('TODO 1-4: implement Task 3');
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 04-keyspace-notify-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/04-keyspace-notify-buggy.mjs
// Nhiệm vụ 4 (Mã lỗi sự cố): Tái hiện 2 lỗi khi dùng Keyspace Notifications:
//   Bug A: Đặt notify-keyspace-events = "x" (thiếu E hoặc K) -&gt; không nhận được sự kiện nào!
//   Bug B: Chỉ dựa vào sự kiện expired mà không có vòng quét dự phòng -&gt; mất sự kiện khi subscriber ngắt kết nối.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    // BUG A: Cấu hình thiếu E/K -&gt; im lặng không gửi gì
    console.log('=== Bug A: notify-keyspace-events "x" (missing E or K) ===');
    await cmd.config('SET', 'notify-keyspace-events', 'x');
    console.log('CONFIG GET notify-keyspace-events:', (await cmd.config('GET', 'notify-keyspace-events'))[1]);

    const gotBugA = [];
    sub.on('message', (channel, key) =&gt; gotBugA.push({ channel, key }));
    await sub.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-01', 'SE18042', 'EX', 1);
    await sleep(1600);
    // Đọc kích hoạt hết hạn lười nếu chu kỳ chủ động chưa quét tới
    await cmd.get('hold:eq:OSC-01');
    await sleep(100);
    console.log(&#96;Events received with flag "x": &#36;{gotBugA.length}&#96;);

    // BUG B: Sửa thành "Ex" nhưng subscriber bị ngắt đúng lúc khoá hết hạn (giống lúc deploy!)
    console.log('&#92;n=== Bug B: Subscriber disconnects during deploy -&gt; missed forever ===');
    await cmd.config('SET', 'notify-keyspace-events', 'Ex');
    const gotBugB = [];
    const sub2 = cmd.duplicate();
    sub2.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub2.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-02', 'SE18042', 'EX', 1);
    // Giả lập subscriber bị ngắt khi deploy lại container backend
    sub2.disconnect();
    await sleep(1400);
    await cmd.get('hold:eq:OSC-02'); // hết hạn xảy ra khi sub2 vắng mặt

    // Subscriber mới kết nối lại sau khi deploy xong
    const sub3 = cmd.duplicate();
    sub3.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub3.subscribe('__keyevent@0__:expired');
    await sleep(300);
    console.log(&#96;Events received for OSC-02 after reconnect: &#36;{gotBugB.length} (hold leaked forever!)&#96;);
    await sub3.quit();
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([sub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 04-keyspace-notify-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/04-keyspace-notify-fixed.mjs
// Nhiệm vụ 4 (Khung khởi đầu): Phân biệt __keyspace@0__ vs __keyevent@0__, đặt cờ tối thiểu "Ex",
// đo độ trễ sự kiện expired, và ghép "thông báo làm gợi ý + vòng quét SCAN dự phòng".
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function reconcileExpiredHolds(cmd, released) {
  // TODO 4: quét toàn bộ hold:meta:* bằng SCAN; với mỗi eqId, nếu hold:eq:&lt;eqId&gt; không còn tồn tại
  //   (EXISTS === 0) thì thêm eqId vào released (nếu chưa có), đẩy vào mảng swept, và UNLINK hold:meta:&lt;eqId&gt;.
  //   Trả về mảng swept.
  throw new Error('TODO 4: implement reconcileExpiredHolds');
}

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const debugSub = cmd.duplicate();
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    console.log('=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===');
    // TODO 1: đặt notify-keyspace-events = "KEx", psubscribe('__key*@0__:*') bằng debugSub,
    //   tạo hold:demo:1 (EX 1), chờ 1300ms + GET để đảm bảo xoá vật lý, in cả 2 dòng pmessage rồi punsubscribe.

    console.log('&#92;n=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===');
    // TODO 2: chuyển notify-keyspace-events = "Ex" (in giá trị CONFIG GET trả về),
    //   đăng ký __keyevent@0__:expired trên sub (nhận hold:eq:&lt;id&gt; -&gt; ghi nhận thời điểm, thêm vào released, UNLINK hold:meta:&lt;id&gt;);
    //   tạo cặp khoá cho OSC-01: hold:meta:OSC-01 (không TTL, JSON { student: 'SE18042', expiresAt })
    //   và hold:eq:OSC-01 ('SE18042', EX 1); chờ sự kiện tới (không GET) và in độ trễ sau mốc 1000ms.

    console.log('&#92;n=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===');
    // TODO 3: tạo cặp khoá cho OSC-02 (hold:meta:OSC-02 không TTL + hold:eq:OSC-02 EX 1);
    //   gọi sub.disconnect(false) giả lập container khởi động lại 1,4 giây trong lúc OSC-02 hết hạn;
    //   in released.has('OSC-02') (phải là false), sau đó gọi reconcileExpiredHolds(cmd, released)
    //   và in danh sách sweeper cứu được + Final released holds: [OSC-01, OSC-02].
    throw new Error('TODO 1-4: implement Task 4');
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([debugSub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 05-db-select-and-migrate.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/05-db-select-and-migrate.mjs
// Nhiệm vụ 5 (Khởi đầu): Tái hiện rò rỉ trạng thái SELECT trên client dùng chung,
// thực hành COPY / RENAMENX / RENAME giữ TTL, và DUMP / RESTORE có kiểm tra CRC64 sang Redis thứ hai.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TARGET_PORT = Number(process.env.REDIS_TARGET_PORT ?? 6380);
const MIGRATE_HOST = process.env.MIGRATE_HOST ?? '127.0.0.1';
const MIGRATE_PORT = Number(process.env.MIGRATE_PORT ?? TARGET_PORT);

async function main() {
  const shared = new Redis({ host: '127.0.0.1', port: PORT });
  const freshDb0 = new Redis({ host: '127.0.0.1', port: PORT });
  const target = new Redis({ host: '127.0.0.1', port: TARGET_PORT });

  try {
    await shared.flushall();
    await target.flushall();

    // Phần A: Tái hiện lỗi rò trạng thái SELECT trên client dùng chung
    console.log('=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===');
    console.log('CONFIG GET databases:', (await shared.config('GET', 'databases'))[1]);
    await shared.select(3);
    await shared.set('report:daily', 'ok');
    // Handler khác dùng chung &#96;shared&#96;, tưởng mình đang ở db0!
    await shared.set('room:B202:status', 'booked');
    console.log('Leak check — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));
    const leakKs = (await freshDb0.info('keyspace')).split('&#92;r&#92;n').filter((l) =&gt; l.startsWith('db'));
    console.log('Keyspace during leak:', leakKs.join(' | '));

    // TODO 1 (Part A fix): Đưa shared về db0, flushall, ghi report:daily:2026-12-06 ('ok', EX 3600)
    //   và room:B202:status ('booked', EX 3600) trên db0; xác nhận freshDb0.get('room:B202:status') === 'booked'.
    // TODO 2 (Part B): Tạo session:lab:101 = '{"student":"SE18042"}' (EX 600) và session:lab:102 = '{"student":"SE18099"}' (EX 900);
    //   thử COPY -&gt; session:lab:101:bak, RENAMENX -&gt; session:lab:102 (phải trả 0), và RENAME -&gt; session:lab:101:moved giữ nguyên TTL.
    // TODO 3 (Part C &amp; D): Dùng callBuffer('DUMP', 'session:lab:101:moved') + RESTORE sang target kèm PTTL,
    //   lật 1 byte trong buffer để kiểm lỗi CRC64; sau đó chạy MIGRATE bằng MIGRATE_HOST và MIGRATE_PORT
    //   (MIGRATE &lt;MIGRATE_HOST&gt; &lt;MIGRATE_PORT&gt; session:lab:102 0 5000 COPY REPLACE).
    throw new Error('TODO 1-3: implement Task 5');
  } finally {
    await Promise.allSettled([shared.quit(), freshDb0.quit(), target.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF

cat &gt; 06-keyspace-forensics.mjs &lt;&lt;'EOF'
// chay/rd-lab-2/khoi-dau/06-keyspace-forensics.mjs
// Nhiệm vụ 6 (Khởi đầu): Nạp một không gian khoá "bí ẩn" rồi điều tra an toàn KHÔNG dùng KEYS *.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedMysteryInstance(redis) {
  await redis.flushdb();
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 500; i++) {
    pipe.set(&#96;cache:v2:room:R&#36;{i}:status&#96;, 'available', 'EX', 600);
  }
  pipe.set('stats:rooms:active', '42');
  pipe.set('stats:requests:total', '100000');
  pipe.set('cache:v2:export:full-semester', 'X'.repeat(1_500_000), 'EX', 3600);
  for (let i = 1; i &lt;= 40; i++) {
    pipe.hset('room:A101:schedule', &#96;slot:&#36;{i}&#96;, &#96;SE180&#36;{i}&#96;);
  }
  await pipe.exec();

  // Một set lớn 50.000 thành viên
  const BATCH = 5000;
  for (let start = 0; start &lt; 50_000; start += BATCH) {
    const members = [];
    for (let i = start; i &lt; start + BATCH; i++) members.push(&#96;SE&#36;{180000 + i}&#96;);
    await redis.sadd('labflow:audit:all-student-ids', ...members);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await seedMysteryInstance(redis);

    // TODO 1: In DBSIZE và lấy mẫu 5 khoá bằng RANDOMKEY (kèm TYPE)
    // TODO 2: Kiểm OBJECT ENCODING cho 4 khoá đại diện và OBJECT REFCOUNT cho stats:rooms:active vs stats:requests:total
    // TODO 3: Chờ 1,1 giây rồi kiểm OBJECT IDLETIME và MEMORY USAGE ... SAMPLES 0 cho 2 khoá lớn nhất
    // TODO 4: Chạy redis-cli --bigkeys và redis-cli --memkeys (dùng execFileSync hoặc gõ thẳng trên terminal)
    throw new Error('TODO 1-4: implement safe keyspace forensics');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Tên khoá &amp; RAM</span><span class="lz-d">Sửa <code>WRONGTYPE</code>, băm khoá tìm kiếm + TTL, đo chi phí 20k khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">TTL &amp; HEXPIRE</span><span class="lz-d">Vá lỗi <code>SET</code>, xem 160k khoá xả dần, dùng <code>HEXPIRE</code> 7.4.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">SCAN &amp; UNLINK</span><span class="lz-d">Sửa lỗi thoát ở mẻ rỗng, đo <code>DEL</code> vs <code>UNLINK</code>, bật <code>lazyfree-*</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Thông báo + quét</span><span class="lz-d">Sửa cờ <code>x</code> &rarr; <code>Ex</code>, đo độ trễ, cứu giữ chỗ bị rớt Pub/Sub.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">DB &amp; di chuyển</span><span class="lz-d">Tái hiện rò <code>SELECT</code>, thử <code>COPY</code>/<code>RENAME</code>, <code>DUMP</code>/<code>RESTORE</code> CRC64.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Điều tra RAM</span><span class="lz-d">Soi khoá ăn RAM bằng <code>RANDOMKEY</code>, <code>OBJECT</code>, <code>--bigkeys</code> &amp; <code>--memkeys</code>.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Thiết kế lại không gian khoá LabFlow: chặn <code>WRONGTYPE</code>, giới hạn khoá tìm kiếm &amp; đo chi phí mỗi khoá</h4>
<p><strong>Vì sao làm bước này:</strong> Redis không có bảng (<em>table</em>) và không có <code>ALTER TABLE</code> — tên khoá <em>chính là</em> lược đồ dữ liệu (<em>schema</em>) của bạn (<a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Bài 2.1</a>). Hai tính năng chọn trùng tên khoá sẽ sinh lỗi <code>WRONGTYPE</code> trên production, đưa nguyên chuỗi người dùng gõ vào tên khoá là trao miễn phí cho kẻ tấn công một cách làm cạn RAM, còn hiểu sai chi phí mỗi khoá khiến nhiều lập trình viên lo rút ngắn tên khoá thay vì giảm số lượng khoá (sẽ học kỹ cách gom vào hash ở <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Chương 5</a>).</p>
<p><strong>Việc phải làm:</strong> Lưu tệp khởi đầu <code>01-keyspace-audit.mjs</code> bên dưới và hoàn thành <code>TODO 1–4</code>:</p>
<ol>
  <li>Viết hàm <code>roomCacheKey(roomId)</code> trả về <code>cache:v2:room:&lt;roomId&gt;:json</code> (mã hoá cả tính vứt-được, số phiên bản lẫn hình dạng dữ liệu) và <code>roomMetaKey(roomId)</code> trả về <code>room:&lt;roomId&gt;:meta</code>.</li>
  <li>Viết hàm <code>searchCacheKey(rawQuery)</code> băm <code>rawQuery</code> bằng SHA-256 rồi cắt 16 ký tự thập lục phân (<em>hex</em>) dưới dạng <code>cache:v2:search:&lt;hash16&gt;</code>, và luôn ghi kèm <code>EX 120</code>.</li>
  <li>Chạy <code>node 01-keyspace-audit.mjs</code> để tận mắt thấy đụng độ <code>WRONGTYPE</code> rồi hết lỗi nhờ quy ước đặt tên, so sánh khoá tìm kiếm thô 412 byte với khoá đã băm 32 byte, và đo bộ nhớ của 20.000 khoá tên ngắn (<code>u:1</code>) so với 20.000 khoá tên dài.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 01-keyspace-audit.mjs</span>
import { createHash } from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const CACHE_VERSION = 'v2';

export function roomCacheKey(roomId) {
  <span class="tok-comment">// TODO 1: trả về khoá có tiền tố vứt-được, phiên bản và hình dạng, vd: cache:v2:room:&lt;roomId&gt;:json</span>
  throw new Error('TODO 1: implement roomCacheKey');
}

export function roomMetaKey(roomId) {
  <span class="tok-comment">// TODO 2: trả về khoá riêng cho hash metadata của phòng, vd: room:&lt;roomId&gt;:meta</span>
  throw new Error('TODO 2: implement roomMetaKey');
}

export function searchCacheKey(rawQuery) {
  <span class="tok-comment">// TODO 3: băm rawQuery bằng SHA-256, cắt 16 ký tự hex đầu, trả về cache:v2:search:&lt;hash16&gt;</span>
  throw new Error('TODO 3: implement searchCacheKey');
}

async function measureBulkOverhead(redis, prefix, count) {
  await redis.flushdb();
  const baseInfo = await redis.info('memory');
  const baseMem = Number(baseInfo.match(/used_memory:(&#92;d+)/)[1]);

  const BATCH = 2000;
  for (let start = 1; start &lt;= count; start += BATCH) {
    const pipe = redis.pipeline();
    const end = Math.min(start + BATCH - 1, count);
    for (let i = start; i &lt;= end; i++) {
      pipe.set(&#96;&#36;{prefix}&#36;{i}&#96;, '1');
    }
    await pipe.exec();
  }

  const afterInfo = await redis.info('memory');
  const afterMem = Number(afterInfo.match(/used_memory:(&#92;d+)/)[1]);
  const singleUsage = await redis.call('MEMORY', 'USAGE', &#96;&#36;{prefix}1&#96;);
  return {
    baseMem,
    afterMem,
    deltaBytes: afterMem - baseMem,
    bytesPerKey: Number(((afterMem - baseMem) / count).toFixed(1)),
    singleUsage,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===');
    await redis.set('labflow:room:A101', JSON.stringify({ status: 'available', seats: 40 }));
    try {
      await redis.hset('labflow:room:A101', 'building', 'Alpha', 'floor', '2');
    } catch (err) {
      console.log('Collision error:', err.message);
      console.log('TYPE labflow:room:A101:', await redis.type('labflow:room:A101'));
    }

    <span class="tok-comment">// TODO 4: dùng roomCacheKey('A101') kèm EX 300 và roomMetaKey('A101') cho hash</span>
    const cacheK = roomCacheKey('A101');
    const metaK = roomMetaKey('A101');
    await redis.set(cacheK, JSON.stringify({ status: 'available', seats: 40 }), 'EX', 300);
    await redis.hset(metaK, 'building', 'Alpha', 'floor', '2');
    console.log(&#96;Fixed: &#36;{cacheK} (type=&#36;{await redis.type(cacheK)}, ttl=&#36;{await redis.ttl(cacheK)})&#96;);
    console.log(&#96;Fixed: &#36;{metaK} (type=&#36;{await redis.type(metaK)})&#96;);

    console.log('&#92;n=== Part B: Bounded search key vs 400-byte raw key ===');
    const longQuery = 'oscilloscope 100MHz '.repeat(20).trim();
    const badKey = &#96;cache:search:&#36;{longQuery}&#96;;
    await redis.set(badKey, '["OSC-01"]');
    const badUsage = await redis.call('MEMORY', 'USAGE', badKey);

    const goodKey = searchCacheKey(longQuery);
    await redis.set(goodKey, '["OSC-01"]', 'EX', 120);
    const goodUsage = await redis.call('MEMORY', 'USAGE', goodKey);
    const goodTtl = await redis.ttl(goodKey);
    console.log(&#96;Raw key:    len=&#36;{badKey.length} bytes, MEMORY USAGE=&#36;{badUsage} bytes, TTL=&#36;{await redis.ttl(badKey)}&#96;);
    console.log(&#96;Hashed key: &#36;{goodKey} (len=&#36;{goodKey.length} bytes, MEMORY USAGE=&#36;{goodUsage} bytes, TTL=&#36;{goodTtl})&#96;);

    console.log('&#92;n=== Part C: Per-key memory overhead (20,000 keys) ===');
    const shortRes = await measureBulkOverhead(redis, 'u:', 20_000);
    const longRes = await measureBulkOverhead(redis, 'labflow:application:cache:room:profile:data:', 20_000);
    console.log(&#96;Short keys ("u:1"):  delta=&#36;{shortRes.deltaBytes} B (~&#36;{shortRes.bytesPerKey} B/key), MEMORY USAGE u:1=&#36;{shortRes.singleUsage} B&#96;);
    console.log(&#96;Long  keys (44+ ch): delta=&#36;{longRes.deltaBytes} B (~&#36;{longRes.bytesPerKey} B/key), MEMORY USAGE ...:1=&#36;{longRes.singleUsage} B&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ có số byte hơi khác; lưu ý Redis 7.4 tốn trung bình ~83 B/khoá ngắn còn bảng băm gọn mới của Redis 8.x giảm còn ~57 B/khoá):</p>
<div class="out">=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===
Collision error: WRONGTYPE Operation against a key holding the wrong kind of value
TYPE labflow:room:A101: string
Fixed: cache:v2:room:A101:json (type=string, ttl=300)
Fixed: room:A101:meta (type=hash)

=== Part B: Bounded search key vs 400-byte raw key ===
Raw key:    len=412 bytes, MEMORY USAGE=464 bytes, TTL=-1
Hashed key: cache:v2:search:27d214fd8884f72a (len=32 bytes, MEMORY USAGE=80 bytes, TTL=120)

=== Part C: Per-key memory overhead (20,000 keys) ===
Short keys ("u:1"):  delta=1142400 B (~57.1 B/key), MEMORY USAGE u:1=32 B
Long  keys (44+ ch): delta=2103840 B (~105.2 B/key), MEMORY USAGE ...:1=80 B</div>
<p><em>Góc bảo mật &amp; Cluster:</em> Để nguyên chuỗi tìm kiếm trong tên khoá với <code>TTL=-1</code> đồng nghĩa bất kỳ con bot nào gửi vòng lặp <code>?q=&lt;chuỗi-ngẫu-nhiên-400-byte&gt;</code> đều làm đầy RAM miễn phí (hoặc ép Redis đẩy mất phiên đăng nhập thật). Ngoài ra, nhớ cho <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Chương 11 (Cluster)</a>: khi hai khoá cần nằm cùng một ô băm (<em>hash slot</em>) cho lệnh nhiều khoá, bọc mã chung trong ngoặc nhọn <code>{}</code> như <code>room:{A101}:meta</code> và <code>room:{A101}:slots</code>.</p>
<p><strong>Đạt khi:</strong> <code>cache:v2:room:A101:json</code> có <code>type=string</code> cùng TTL dương, <code>room:A101:meta</code> có <code>type=hash</code> không dính lỗi <code>WRONGTYPE</code>, <code>searchCacheKey</code> trả về khoá cố định 32 byte kèm <code>TTL=120</code>, và Phần C cho thấy ngay cả khoá ngắn 3 ký tự vẫn gánh hàng chục byte chi phí cố định mỗi khoá.</p>

<h4>Nhiệm vụ 2 — Bắt lỗi rò rỉ TTL kho phiên đăng nhập, quan sát hết hạn chủ động &amp; dùng <code>HEXPIRE</code> của Redis 7.4</h4>
<p><strong>Vì sao làm bước này:</strong> Lệnh <code>SET</code> trơn và <code>GETSET</code> âm thầm xoá sạch TTL, tạo ra kiểu rò rỉ bộ nhớ phổ biến nhất của Redis trên production (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>). Đồng thời, cơ chế hết hạn là <em>lười cộng lấy mẫu</em> (không bao giờ đúng từng giây), còn Redis 7.4 bổ sung TTL cho từng trường hash (<code>HEXPIRE</code>) giúp cho từng món trong giỏ hết hạn riêng mà không phải tách thành nhiều khoá rời.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Trước tiên, lưu và chạy tệp sự cố <code>02-ttl-buggy.mjs</code> bên dưới để thấy rõ dấu hiệu <code>INFO keyspace</code> (<code>keys=5,expires=2</code>) và thấy <code>SET</code>, <code>GETSET</code> đưa TTL về <code>-1</code> còn <code>APPEND</code>, <code>INCR</code> vẫn giữ nguyên.</li>
  <li>Sau đó lưu khung khởi đầu <code>02-ttl-and-hexpire.mjs</code> bên dưới và hoàn thành <code>TODO 1–3</code>:
    <ul>
      <li><strong>Phần (a) — Sửa làm mới phiên &amp; 6 kiểu đặt TTL:</strong> Tạo 5 phiên <code>session:SE18001..5</code> với <code>EX 1200</code>; làm mới <code>SE18001</code> bằng <code>SET … KEEPTTL</code> và <code>SE18002</code> theo cửa sổ trượt <code>SET … EX 1800</code>; thử gia hạn có điều kiện <code>EXPIRE session:SE18003 3600 GT</code> (<code>1</code>) rồi <code>600 GT</code> (<code>0</code>); tạo <code>quota:daily:SE18001</code> với mốc tuyệt đối <code>EXAT</code> (+86400 s) kiểm lại bằng <code>EXPIRETIME</code>; thử <code>PX 45000</code> &rarr; <code>PTTL</code> &rarr; <code>PERSIST</code> &rarr; <code>TTL</code> trên <code>token:otp:SE18001</code> (rồi <code>DEL</code> khoá này trước khi kiểm <code>INFO keyspace</code>).</li>
      <li><strong>Phần (b) — Quan sát hết hạn chủ động:</strong> Gọi <code>FLUSHDB</code>, đọc mốc <code>expired_keys</code> ban đầu từ <code>INFO stats</code>, đặt <code>targetExat = Math.floor(Date.now() / 1000) + 3</code> (trước vài giây để pipeline nạp xong trước khi hết hạn), nạp 160.000 khoá <code>burst:1..160000</code> với <code>EXAT targetExat</code>, rồi <code>sleep</code> tới ngay sau mốc <code>targetExat</code> (<code>targetExat * 1000 - Date.now() + 50</code>) và lặp mỗi 250 ms in <code>DBSIZE</code> cùng <code>expired_delta</code> (<code>expired_keys</code> hiện tại trong <code>INFO stats</code> trừ mốc ban đầu) tới khi <code>DBSIZE === 0</code>.</li>
      <li><strong>Phần (c) — TTL từng trường hash (Redis 7.4+):</strong> Gọi <code>FLUSHDB</code>, tạo hash <code>cart:student:SE18042</code> gồm 3 trường: <code>kit:oscilloscope</code> (<code>"1"</code>), <code>kit:multimeter</code> (<code>"2"</code>), và <code>note:lab</code> (<code>"Phong A101"</code>); đo <code>OBJECT ENCODING</code> trước/sau khi đặt <code>HEXPIRE</code> cho <code>kit:oscilloscope</code> = <code>30</code> s và <code>kit:multimeter</code> = <code>60</code> s (để <code>note:lab</code> không có TTL); gọi <code>HTTL</code> cho đủ 4 tên trường <code>[kit:oscilloscope, kit:multimeter, note:lab, missing:field]</code>; chạy <code>HPERSIST</code> cho <code>kit:multimeter</code> rồi đọc lại <code>HTTL</code>; cuối cùng tạo hash 1 trường <code>hold:temp:SE18042</code> (<code>kit:probe</code> = <code>"1"</code>, <code>HEXPIRE 1</code>), chờ 1,25 giây rồi kiểm <code>EXISTS</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã lỗi sự cố: 02-ttl-buggy.mjs — tái hiện rò rỉ bộ nhớ kho phiên đăng nhập do SET trơn</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

<span class="tok-comment">// LỖI: SET trơn thay thế cả khoá và âm thầm xoá sạch TTL!</span>
async function refreshSessionBuggy(redis, studentId) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session));
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    for (let i = 1; i &lt;= 5; i++) {
      await redis.set(&#96;session:SE1800&#36;{i}&#96;, JSON.stringify({ user: &#96;SE1800&#36;{i}&#96;, role: 'student' }), 'EX', 1800);
    }
    const beforeKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('Before refresh:', beforeKeyspace);
    console.log('TTL session:SE18001 before:', await redis.ttl('session:SE18001'));

    await refreshSessionBuggy(redis, 'SE18001');
    await refreshSessionBuggy(redis, 'SE18002');
    await refreshSessionBuggy(redis, 'SE18003');

    const afterKeyspace = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? 'empty';
    console.log('After buggy refresh:', afterKeyspace);
    console.log('TTL session:SE18001 after SET:', await redis.ttl('session:SE18001'));

    await redis.set('labflow:token:demo', 'v1', 'EX', 100);
    await redis.getset('labflow:token:demo', 'v2');
    console.log('TTL after GETSET:', await redis.ttl('labflow:token:demo'));

    await redis.set('labflow:log:demo', 'start', 'EX', 100);
    await redis.append('labflow:log:demo', '|ok');
    console.log('TTL after APPEND:', await redis.ttl('labflow:log:demo'));

    await redis.set('labflow:hits:demo', '10', 'EX', 100);
    await redis.incr('labflow:hits:demo');
    console.log('TTL after INCR:', await redis.ttl('labflow:hits:demo'));
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi của mã lỗi</strong> (<code>node 02-ttl-buggy.mjs</code> — để ý <code>expires</code> tụt từ <code>5</code> xuống <code>2</code> trong khi <code>keys</code> vẫn là <code>5</code>!):</p>
<div class="out">Before refresh: db0:keys=5,expires=5,avg_ttl=0,subexpiry=0
TTL session:SE18001 before: 1800
After buggy refresh: db0:keys=5,expires=2,avg_ttl=0,subexpiry=0
TTL session:SE18001 after SET: -1
TTL after GETSET: -1
TTL after APPEND: 100
TTL after INCR: 100</div>
<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 02-ttl-and-hexpire.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function refreshSessionKeepTtl(redis, studentId) {
  <span class="tok-comment">// TODO 1a: đọc session:&lt;studentId&gt;, cập nhật lastSeen, ghi lại bằng SET ... KEEPTTL</span>
  throw new Error('TODO 1a: implement refreshSessionKeepTtl');
}

async function refreshSessionSliding(redis, studentId, windowSec = 1800) {
  <span class="tok-comment">// TODO 1b: đọc session:&lt;studentId&gt;, cập nhật lastSeen, ghi lại bằng SET ... EX windowSec</span>
  throw new Error('TODO 1b: implement refreshSessionSliding');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Fixing session TTL leak &amp; TTL options ===');
    <span class="tok-comment">// TODO 1c: tạo 5 phiên (EX 1200), kiểm KEEPTTL, EX 1800, EXPIRE GT, EXAT/EXPIRETIME, PX/PTTL/PERSIST</span>

    console.log('&#92;n=== Part B: Active expiration drain (160,000 keys expiring at same second) ===');
    <span class="tok-comment">// TODO 2: đọc mốc expired_keys từ INFO stats, đặt targetExat = now + 3s, pipeline 160k khoá,</span>
    <span class="tok-comment">//   sleep qua targetExat (+50ms), lặp mỗi 250ms in DBSIZE &amp; expired_delta tới khi DBSIZE === 0</span>

    console.log('&#92;n=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===');
    <span class="tok-comment">// TODO 3: tạo cart:student:SE18042 (kit:oscilloscope=30s, kit:multimeter=60s, note:lab không TTL),</span>
    <span class="tok-comment">//   kiểm OBJECT ENCODING, HTTL (gồm cả missing:field), HPERSIST và hash 1 trường tự xoá</span>
    throw new Error('TODO 1-3: implement Task 2');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi của bản đã sửa</strong> (<code>node 02-ttl-and-hexpire.mjs</code>; số khoá còn lại ở từng nhịp — kể cả mốc <code>+0.00s</code> vì lần đọc đầu diễn ra sau <code>EXAT</code> 50 ms — phụ thuộc tốc độ CPU và phiên bản Redis, và Redis 7.4 không hiện trường <code>subexpiry=0</code> trong <code>INFO keyspace</code>):</p>
<div class="out">=== Part A: Fixing session TTL leak &amp; TTL options ===
SE18001 (KEEPTTL): TTL=1200s
SE18002 (EX 1800): TTL=1800s
SE18003 (EXPIRE GT 3600 -&gt; 1, GT 600 -&gt; 0): TTL=3600s
EXAT matches EXPIRETIME: true (diff=86400s)
PX PTTL=45000ms -&gt; PERSIST=1 -&gt; TTL=-1
INFO keyspace (all keys have TTL): db0:keys=6,expires=6,avg_ttl=0,subexpiry=0

=== Part B: Active expiration drain (160,000 keys expiring at same second) ===
+0.00s after EXAT  DBSIZE=160000  expired_delta=0
+0.25s after EXAT  DBSIZE=12746   expired_delta=150495
+0.50s after EXAT  DBSIZE=0       expired_delta=160000

=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===
OBJECT ENCODING: before=listpack -&gt; after HEXPIRE=listpackex
HEXPIRE replies: oscilloscope=1, multimeter=1
HTTL [oscilloscope, multimeter, note:lab, missing]: [30, 60, -1, -2]
HPERSIST multimeter=1 -&gt; HTTL [oscilloscope, multimeter]: [30, -1]
Single-field hash after 1.25s: EXISTS=0</div>
<p><em>Nhắc lại về bản sao (replica — Bài 2.2):</em> Một bản sao Redis <strong>không bao giờ</strong> tự xoá khoá hết hạn — nó chờ máy chính gửi lệnh <code>DEL</code> tường minh để kết quả đọc giữa hai bên không bao giờ mâu thuẫn. Nếu bạn đọc một khoá đã quá hạn lô-gíc trên bản sao, nó trả <code>(nil)</code> nhưng <code>DBSIZE</code> vẫn đếm khoá đó và <code>expired_keys</code> vẫn bằng <code>0</code> (bạn sẽ dựng và đo nhân bản kỹ ở <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Chương 11</a>, hoặc thử ngay ở Thử thách thêm 1).</p>
<p><strong>Đạt khi:</strong> <code>02-ttl-buggy.mjs</code> in <code>keys=5,expires=2</code> và <code>-1</code> sau <code>SET</code>/<code>GETSET</code>; bản sửa giữ <code>keys === expires</code>, chứng minh <code>EXPIRE … GT</code> từ chối rút ngắn TTL (trả <code>0</code>), ở Phần B dòng cuối đạt <code>DBSIZE=0</code> với <code>expired_delta=160000</code> (không đòi con số cụ thể ở từng nhịp, kể cả mốc <code>+0.00s</code> đọc sau <code>EXAT</code> 50 ms, vì tốc độ hết hạn chủ động phụ thuộc CPU và phiên bản Redis), và ở Phần C thấy <code>OBJECT ENCODING</code> đổi từ <code>listpack</code> sang <code>listpackex</code> với <code>HTTL</code> trả <code>[số dương, số dương, -1, -2]</code> cùng <code>EXISTS=0</code> khi trường cuối cùng hết hạn.</p>

<h4>Nhiệm vụ 3 — Sửa vòng lặp <code>SCAN</code> hỏng, so găng <code>DEL</code> với <code>UNLINK</code> &amp; bật <code>lazyfree-*</code></h4>
<p><strong>Vì sao làm bước này:</strong> Liệt kê khoá bằng <code>KEYS *</code> hay xoá tập hợp lớn bằng <code>DEL</code> sẽ khoá cứng luồng xử lý duy nhất của Redis (<a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Bài 2.3</a>). Ngay cả nhiều nhóm đã chuyển sang <code>SCAN</code> vẫn dính một lỗi kinh điển: dừng vòng lặp khi gặp mẻ rỗng, âm thầm bỏ sót gần hết khoá vì <code>MATCH</code> lọc <em>sau khi</em> Redis đọc từng ngăn bảng băm.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy tệp sự cố <code>03-scan-unlink-buggy.mjs</code> bên dưới. Quan sát Lỗi A dừng ngay ở lượt gọi #1 với <code>deleted=0</code> trên 120 khoá cũ, còn Lỗi B dùng <code>DEL</code> làm kẹt lệnh <code>PING</code> chạy song song.</li>
  <li>Lưu khung khởi đầu <code>03-scan-unlink-fixed.mjs</code> bên dưới và hoàn thành <code>TODO 1–4</code>: (a) duyệt trọn không gian khoá bằng <code>SCAN</code>, giữ con trỏ 64 bit mờ ở dạng <em>chuỗi</em> và không dừng ở mẻ rỗng, khử trùng bằng <code>Set</code>, rồi xoá theo mẻ bằng <code>UNLINK</code>; (b) chạy <code>SCAN … TYPE hash</code> tìm <code>labflow:room:A101:sensors</code> và <code>HSCAN … NOVALUES</code> (Redis 7.4+) lấy 4 tên trường (<code>temp</code>, <code>humidity</code>, <code>power_w</code>, <code>door</code>); (c) so sánh <code>DEL</code> với <code>UNLINK</code> trên set 500.000 phần tử kèm một client phụ đo <code>PING</code> song song; (d) bật cả bốn cờ <code>lazyfree-lazy-*</code> từ <code>no</code> sang <code>yes</code>; và (e) thử <code>FLUSHDB ASYNC</code> (nhớ: không gây chặn <em>không có nghĩa</em> là an toàn — dữ liệu vẫn mất ngay lập tức!).</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã lỗi sự cố: 03-scan-unlink-buggy.mjs — tái hiện lỗi SCAN dừng ở mẻ rỗng &amp; DEL gây chặn</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Bug A: SCAN stopping on empty batch ===');
    await seedSparseKeyspace(redis);
    let cursor = '0';
    let calls = 0;
    let deleted = 0;
    while (true) {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'cache:v1:*', 'COUNT', 100);
      calls++;
      if (keys.length === 0) {
        console.log(&#96;Stopped early on call #&#36;{calls} because keys.length === 0 (cursor was "&#36;{next}")&#96;);
        break; <span class="tok-comment">// LỖI: mẻ rỗng KHÔNG có nghĩa là SCAN đã duyệt xong!</span>
      }
      deleted += await redis.del(...keys);
      cursor = next;
      if (cursor === '0') break;
    }
    let remaining = 0;
    let c = '0';
    do {
      const [n, ks] = await redis.scan(c, 'MATCH', 'cache:v1:*', 'COUNT', 1000);
      remaining += ks.length;
      c = n;
    } while (c !== '0');
    console.log(&#96;Buggy cleanup deleted=&#36;{deleted}, left behind=&#36;{remaining} of 120 stale keys&#96;);

    console.log('&#92;n=== Bug B: Blocking DEL on a 500,000-member set ===');
    await redis.flushdb();
    await redis.config('SET', 'lazyfree-lazy-user-del', 'no');
    const bigKey = 'labflow:telemetry:old-readings';
    await seedBigSet(redis, bigKey, 500_000);
    const card = await redis.scard(bigKey);
    const usage = await redis.call('MEMORY', 'USAGE', bigKey);
    console.log(&#96;Seeded &#36;{bigKey}: SCARD=&#36;{card}, MEMORY USAGE=&#36;{usage} bytes&#96;);

    let maxPingMs = 0;
    let running = true;
    const pingLoop = (async () =&gt; {
      while (running) {
        const t0 = performance.now();
        await probe.ping();
        const dt = performance.now() - t0;
        if (dt &gt; maxPingMs) maxPingMs = dt;
        await new Promise((r) =&gt; setTimeout(r, 2));
      }
    })();

    await new Promise((r) =&gt; setTimeout(r, 10));
    const tDel = performance.now();
    await redis.del(bigKey);
    const delMs = performance.now() - tDel;
    running = false;
    await pingLoop;
    console.log(&#96;DEL took=&#36;{delMs.toFixed(1)} ms | concurrent PING max stall=&#36;{maxPingMs.toFixed(1)} ms&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi của mã lỗi</strong> (<code>node 03-scan-unlink-buggy.mjs</code> — đo trên máy soạn; giá trị con trỏ và số ms trên máy bạn sẽ khác):</p>
<div class="out">=== Bug A: SCAN stopping on empty batch ===
Stopped early on call #1 because keys.length === 0 (cursor was "3136")
Buggy cleanup deleted=0, left behind=120 of 120 stale keys

=== Bug B: Blocking DEL on a 500,000-member set ===
Seeded labflow:telemetry:old-readings: SCARD=500000, MEMORY USAGE=24194424 bytes
DEL took=24.1 ms | concurrent PING max stall=24.1 ms</div>
<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 03-scan-unlink-fixed.mjs (dùng lại seedSparseKeyspace &amp; seedBigSet)</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  pipe.hset('labflow:room:A101:sensors', 'temp', '24.5', 'humidity', '60', 'power_w', '310', 'door', 'closed');
  await pipe.exec();
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) chunk.push(&#96;reading:&#36;{i}&#96;);
    await redis.sadd(key, ...chunk);
  }
}

async function scanAndUnlink(redis, pattern, count = 100) {
  <span class="tok-comment">// TODO 1: duyệt trọn không gian khoá (cursor là chuỗi, KHÔNG dừng ở mẻ rỗng),</span>
  <span class="tok-comment">//   đếm calls &amp; emptyBatches, khử trùng bằng Set, UNLINK khi có khoá mới.</span>
  throw new Error('TODO 1: implement scanAndUnlink');
}

async function measureDeleteWithProbe(redis, probe, method, key) {
  <span class="tok-comment">// TODO 3: chạy vòng lặp probe.ping() song song (mỗi 2ms) trong lúc chạy DEL hoặc UNLINK trên key;</span>
  <span class="tok-comment">//   trả về { opMs, maxPingMs }.</span>
  throw new Error('TODO 3: implement measureDeleteWithProbe');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===');
    await seedSparseKeyspace(redis);
    <span class="tok-comment">// TODO 2: gọi scanAndUnlink(redis, 'cache:v1:*', 100), in DBSIZE còn lại (10001),</span>
    <span class="tok-comment">//   SCAN ... TYPE hash, và HSCAN labflow:room:A101:sensors 0 COUNT 10 NOVALUES</span>

    console.log('&#92;n=== Part B: DEL vs UNLINK on 500,000-member set ===');
    <span class="tok-comment">// TODO 3b: FLUSHDB, đặt lazyfree-lazy-user-del=no, seedBigSet 500k, đo DEL rồi UNLINK</span>

    console.log('&#92;n=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===');
    <span class="tok-comment">// TODO 4: bật 4 cờ lazyfree-lazy-* sang yes, nạp set 100k, đo FLUSHDB ASYNC</span>
    throw new Error('TODO 1-4: implement Task 3');
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi của bản đã sửa</strong> (<code>node 03-scan-unlink-fixed.mjs</code> — để ý vòng lặp gặp tới 29 mẻ rỗng nhưng vẫn dọn sạch 120/120 khoá cũ, còn <code>UNLINK</code> nhanh hơn <code>DEL</code> hơn 100 lần):</p>
<div class="out">=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===
Fixed SCAN: calls=101, emptyBatches=29, uniqueFound=120, unlinked=120
Remaining DBSIZE (10,000 sessions + 1 hash): 10001
SCAN TYPE hash found: [labflow:room:A101:sensors]
HSCAN NOVALUES fields: [temp, humidity, power_w, door]

=== Part B: DEL vs UNLINK on 500,000-member set ===
DEL    500k set: op=23.6 ms | concurrent PING max stall=23.5 ms
UNLINK 500k set: op=0.2 ms | concurrent PING max stall=0.2 ms

=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===
lazyfree-lazy-user-del: no -&gt; yes
lazyfree-lazy-expire: no -&gt; yes
lazyfree-lazy-eviction: no -&gt; yes
lazyfree-lazy-server-del: no -&gt; yes
FLUSHDB ASYNC: DBSIZE 1 -&gt; 0 in 0.1 ms (data gone immediately; RAM frees in background)</div>
<p><strong>Đạt khi:</strong> Vòng lặp <code>SCAN</code> bản sửa đi qua <code>emptyBatches &gt;= 1</code> mà vẫn xoá đủ 120/120 khoá <code>cache:v1:*</code> và giữ nguyên 10.000 phiên; <code>HSCAN NOVALUES</code> chỉ trả về 4 tên trường; trên set 500k phần tử, <code>UNLINK</code> có cả <code>opMs</code> và <code>maxPingMs</code> nhỏ hơn rõ rệt so với <code>DEL</code> (ví dụ &le; 1/5); cả 4 cờ <code>lazyfree-lazy-*</code> đổi sang <code>yes</code>; và <code>FLUSHDB ASYNC</code> đưa <code>DBSIZE</code> về <code>0</code> ngay lập tức.</p>

<h4>Nhiệm vụ 4 — Gỡ lỗi thông báo không gian khoá im lặng &amp; ghép gợi ý nhanh với vòng quét <code>SCAN</code></h4>
<p><strong>Vì sao làm bước này:</strong> Thông báo không gian khoá (<em>keyspace notifications</em>) chạy trên Redis Pub/Sub (<a href="/courses/redis/learn?lessonSlug=rd-2-4-thong-bao">Bài 2.4</a>). Nó mặc định tắt, âm thầm không gửi gì nếu thiếu <code>K</code> hoặc <code>E</code>, nổ vào lúc <em>xoá vật lý</em> (tới muộn theo thiết kế), và giao hàng kiểu <em>nhiều-nhất-một-lần</em> (<em>at-most-once</em>) — nên mỗi lượt khởi động lại container lúc deploy đều làm rớt sự kiện vĩnh viễn nếu bạn không có vòng quét dự phòng đứng sau (hoặc chuyển sang Redis Streams lưu lâu dài ở <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chương 8</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy tệp sự cố <code>04-keyspace-notify-buggy.mjs</code> bên dưới để tái hiện cả Lỗi A (<code>notify-keyspace-events "x"</code> = 0 sự kiện) lẫn Lỗi B (ngắt subscriber lúc deploy làm mất vĩnh viễn sự kiện hết hạn của <code>OSC-02</code>).</li>
  <li>Lưu khung khởi đầu <code>04-keyspace-notify-fixed.mjs</code> bên dưới và hoàn thành <code>TODO 1–4</code> theo <strong>quy ước hai khoá đi kèm</strong>: mỗi khi tạo giữ chỗ cho thiết bị <code>&lt;id&gt;</code>, luôn tạo <em>cùng lúc hai khoá</em> — (1) <code>hold:eq:&lt;id&gt;</code> lưu mã sinh viên có <code>EX 1</code> (khoá giữ chỗ sẽ hết hạn để kích hoạt thông báo nhanh) và (2) <code>hold:meta:&lt;id&gt;</code> lưu <code>JSON.stringify({ student, expiresAt })</code> <strong>không có TTL</strong> (bản ghi theo dõi để vòng quét <code>SCAN</code> phát hiện giữ chỗ có khoá <code>hold:eq:&lt;id&gt;</code> đã biến mất trong lúc Pub/Sub mất kết nối). Khi nhả thiết bị (qua Pub/Sub hay qua vòng quét), thêm <code>&lt;id&gt;</code> vào <code>released</code> và gọi <code>UNLINK hold:meta:&lt;id&gt;</code>:
    <ul>
      <li><strong>(a) Quan sát lúc dev:</strong> Bật tạm <code>KEx</code> và <code>PSUBSCRIBE __key*@0__:*</code> để nhìn rõ cả hai kênh <code>__keyspace@0__:hold:demo:1</code> và <code>__keyevent@0__:expired</code>.</li>
      <li><strong>(b) Cờ tối thiểu production &amp; đo độ trễ:</strong> Hạ xuống <code>Ex</code> (tuyệt đối không bật <code>KEA</code> trên production!), tạo cặp <code>hold:meta:OSC-01</code> (không TTL) và <code>hold:eq:OSC-01</code> (<code>SE18042</code>, <code>EX 1</code>), <em>không</em> gọi <code>GET</code>, rồi đo xem sự kiện <code>expired</code> tới muộn hơn mốc 1.000 ms bao nhiêu mili giây.</li>
      <li><strong>(c) Ngắt kết nối lúc deploy &amp; vòng quét dự phòng:</strong> Tạo cặp <code>hold:meta:OSC-02</code> (không TTL) và <code>hold:eq:OSC-02</code> (<code>SE18099</code>, <code>EX 1</code>), ngắt hẳn subscriber bằng <code>sub.disconnect(false)</code> trong 1,4 giây khi <code>OSC-02</code> hết hạn để chứng minh Pub/Sub đánh rơi sự kiện (<code>released.has('OSC-02') === false</code>), rồi chạy <code>reconcileExpiredHolds(cmd, released)</code> quét <code>hold:meta:*</code>, kiểm <code>EXISTS hold:eq:&lt;id&gt;</code>, thu hồi giữ chỗ bị lỡ và <code>UNLINK</code> khoá <code>hold:meta:*</code> cũ.</li>
      <li><strong>(d) Output cần in:</strong> Phần A in cả hai dòng <code>pmessage</code>; Phần B in giá trị <code>CONFIG GET</code> đã chuẩn hoá (<code>xE</code>), thời điểm và độ trễ vượt 1000 ms của <code>OSC-01</code>, và cờ nhả nhanh; Phần C in thông báo ngắt kết nối, <code>After outage, OSC-02 released by Pub/Sub? false</code>, mảng mà <code>reconcileExpiredHolds</code> trả về (<code>Sweeper caught &amp; released: [OSC-02]</code>), và chốt lại bằng <code>Final released holds: [OSC-01, OSC-02]</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Mã lỗi sự cố: 04-keyspace-notify-buggy.mjs — tái hiện cờ "x" câm lặng &amp; mất tin Pub/Sub khi deploy</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    <span class="tok-comment">// LỖI A: Thiếu E hoặc K trong notify-keyspace-events -&gt; KHÔNG bắn sự kiện nào</span>
    console.log('=== Bug A: notify-keyspace-events "x" (missing E or K) ===');
    await cmd.config('SET', 'notify-keyspace-events', 'x');
    console.log('CONFIG GET notify-keyspace-events:', (await cmd.config('GET', 'notify-keyspace-events'))[1]);

    const gotBugA = [];
    sub.on('message', (channel, key) =&gt; gotBugA.push({ channel, key }));
    await sub.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-01', 'SE18042', 'EX', 1);
    await sleep(1600);
    await cmd.get('hold:eq:OSC-01');
    await sleep(100);
    console.log(&#96;Events received with flag "x": &#36;{gotBugA.length}&#96;);

    <span class="tok-comment">// LỖI B: Subscriber ngắt kết nối lúc deploy đúng khi khoá hết hạn -&gt; mất vĩnh viễn</span>
    console.log('&#92;n=== Bug B: Subscriber disconnects during deploy -&gt; missed forever ===');
    await cmd.config('SET', 'notify-keyspace-events', 'Ex');
    const gotBugB = [];
    const sub2 = cmd.duplicate();
    sub2.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub2.subscribe('__keyevent@0__:expired');

    await cmd.set('hold:eq:OSC-02', 'SE18042', 'EX', 1);
    sub2.disconnect();
    await sleep(1400);
    await cmd.get('hold:eq:OSC-02');

    const sub3 = cmd.duplicate();
    sub3.on('message', (channel, key) =&gt; gotBugB.push({ channel, key }));
    await sub3.subscribe('__keyevent@0__:expired');
    await sleep(300);
    console.log(&#96;Events received for OSC-02 after reconnect: &#36;{gotBugB.length} (hold leaked forever!)&#96;);
    await sub3.quit();
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([sub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi của mã lỗi</strong> (<code>node 04-keyspace-notify-buggy.mjs</code>):</p>
<div class="out">=== Bug A: notify-keyspace-events "x" (missing E or K) ===
CONFIG GET notify-keyspace-events: x
Events received with flag "x": 0

=== Bug B: Subscriber disconnects during deploy -&gt; missed forever ===
Events received for OSC-02 after reconnect: 0 (hold leaked forever!)</div>
<pre><code class="language-javascript"><span class="tok-comment">// Khung khởi đầu: 04-keyspace-notify-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function reconcileExpiredHolds(cmd, released) {
  <span class="tok-comment">// TODO 4: quét toàn bộ hold:meta:* bằng SCAN; với mỗi eqId, nếu EXISTS hold:eq:&lt;eqId&gt; === 0,</span>
  <span class="tok-comment">//   thêm eqId vào released (nếu chưa có), đẩy vào swept[], và UNLINK hold:meta:&lt;eqId&gt;. Trả về swept.</span>
  throw new Error('TODO 4: implement reconcileExpiredHolds');
}

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const debugSub = cmd.duplicate();
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    console.log('=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===');
    <span class="tok-comment">// TODO 1: đặt KEx, psubscribe __key*@0__:*, tạo hold:demo:1 (EX 1), in 2 dòng pmessage rồi punsubscribe</span>

    console.log('&#92;n=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===');
    <span class="tok-comment">// TODO 2: đặt Ex, subscribe __keyevent@0__:expired trên sub, tạo hold:meta:OSC-01 (không TTL) + hold:eq:OSC-01 (EX 1),</span>
    <span class="tok-comment">//   chờ sự kiện tới (không GET), in thời gian, độ trễ sau 1000ms và released.has('OSC-01')</span>

    console.log('&#92;n=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===');
    <span class="tok-comment">// TODO 3: tạo hold:meta:OSC-02 (không TTL) + hold:eq:OSC-02 (EX 1), gọi sub.disconnect(false) trong 1,4 giây,</span>
    <span class="tok-comment">//   in released.has('OSC-02') === false, gọi reconcileExpiredHolds(cmd, released) và in kết quả</span>
    throw new Error('TODO 1-4: implement Task 4');
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([debugSub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi của bản đã sửa</strong> (<code>node 04-keyspace-notify-fixed.mjs</code> — lưu ý Redis chuẩn hoá thứ tự cờ <code>Ex</code> thành <code>xE</code> khi đọc lại; số ms độ trễ trên máy bạn sẽ dao động):</p>
<div class="out">=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===
pmessage: __keyspace@0__:hold:demo:1 =&gt; expired
pmessage: __keyevent@0__:expired =&gt; hold:demo:1

=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===
CONFIG GET notify-keyspace-events: xE
OSC-01 expired event arrived after 1023 ms (lag past 1000ms TTL: +23 ms)
OSC-01 released via fast hint: true

=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===
Simulated deploy restart: subscriber disconnected for 1.4s while OSC-02 expires
After outage, OSC-02 released by Pub/Sub? false
Sweeper caught &amp; released: [OSC-02]
Final released holds: [OSC-01, OSC-02]</div>
<p><strong>Đạt khi:</strong> Mã lỗi ghi nhận <code>0</code> sự kiện ở cả Lỗi A và Lỗi B; bản sửa in cả hai dạng kênh ở Phần A, ghi nhận độ trễ dương vượt quá 1000 ms cho <code>OSC-01</code> với cờ tối thiểu <code>Ex</code> (<code>xE</code>), chứng minh Pub/Sub đánh rơi <code>OSC-02</code> khi ngắt kết nối (<code>false</code>), và chốt lại bằng <code>Final released holds: [OSC-01, OSC-02]</code> nhờ vòng quét <code>SCAN</code>.</p>

<h4>Nhiệm vụ 5 — Tái hiện rò rỉ <code>SELECT</code>, chuyển khoá giữ TTL &amp; <code>DUMP</code>/<code>RESTORE</code> giữa hai máy chủ</h4>
<p><strong>Vì sao làm bước này:</strong> 16 cơ sở dữ liệu đánh số của Redis dùng chung một luồng, một hạn mức RAM và một tệp AOF, không chạy được trên Redis Cluster (chỉ có <code>db0</code>), và làm rò rỉ trạng thái kết nối qua client dùng chung (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Bài 2.5</a>). Ngược lại, <code>COPY</code>, <code>RENAME</code> và <code>RENAMENX</code> đều giữ nguyên TTL (khác hẳn <code>SET</code>), còn cặp <code>DUMP</code>/<code>RESTORE</code> (và <code>MIGRATE</code>) chuyển được từng khoá lẻ giữa hai máy chủ kèm kiểm tra phiên bản và tổng kiểm CRC64.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li><strong>Chuẩn bị bắt buộc cho Nhiệm vụ 5 (hai máy chủ Redis + mạng Docker):</strong> Bật container Redis thứ hai tên <code>lab-redis-2</code> ở cổng máy chủ <code>6380</code>, tạo mạng Docker chung <code>lab-net</code>, rồi gắn <strong>cả hai</strong> container <code>lab-redis</code> và <code>lab-redis-2</code> vào mạng đó. Vì sao <code>lab-net</code> là bắt buộc? Vì <code>MIGRATE</code> chạy trực tiếp <em>từ máy chủ Redis 1 sang máy chủ Redis 2</em>, mà bên trong container 1 thì <code>127.0.0.1</code> trỏ về chính container 1! Trên Docker, chạy script với <code>MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379</code> (nếu bạn chạy hai tiến trình <code>redis-server</code> cài thẳng trên máy ở cổng 6379 và 6380 thay vì Docker thì mặc định <code>127.0.0.1</code>/<code>6380</code> chạy trực tiếp).</li>
  <li>Lưu tệp <code>05-db-select-and-migrate.mjs</code> bên dưới và hoàn thành <code>TODO 1–3</code>: (a) đưa <code>shared</code> về <code>db0</code>, gọi <code>flushall</code>, rồi ghi <code>report:daily:2026-12-06</code> và <code>room:B202:status</code> (<code>booked</code>, <code>EX 3600</code>) bằng tiền tố khoá trên <code>db0</code> thay cho <code>SELECT</code>; (b) tạo <code>session:lab:101</code> = <code>{"student":"SE18042"}</code> với <code>EX 600</code> và <code>session:lab:102</code> = <code>{"student":"SE18099"}</code> với <code>EX 900</code>, sau đó thử <code>COPY</code> (sang <code>session:lab:101:bak</code>), <code>RENAMENX</code> (sang <code>session:lab:102</code>, xác nhận trả <code>0</code>) và <code>RENAME</code> (sang <code>session:lab:101:moved</code>), kiểm tra TTL còn nguyên; (c) chuyển <code>session:lab:101:moved</code> sang cổng <code>6380</code> bằng <code>callBuffer('DUMP', …)</code> + <code>RESTORE</code> kèm <code>PTTL</code>, rồi lật 1 byte trong buffer đổ ra để chứng minh <code>RESTORE</code> từ chối gói hỏng qua CRC64; và (d) chạy lệnh nguyên tử <code>MIGRATE</code> dùng biến <code>MIGRATE_HOST</code> và <code>MIGRATE_PORT</code> (<code>MIGRATE &lt;MIGRATE_HOST&gt; &lt;MIGRATE_PORT&gt; session:lab:102 0 5000 COPY REPLACE</code>).</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bật container Redis thứ hai ở cổng máy chủ 6380</span>
docker run -d --name lab-redis-2 -p 127.0.0.1:6380:6379 redis:7.4-alpine

<span class="tok-comment"># 2. Bắt buộc khi chạy MIGRATE trên Docker: nối cả hai container vào chung mạng lab-net</span>
docker network create lab-net
docker network connect lab-net lab-redis
docker network connect lab-net lab-redis-2

<span class="tok-comment"># 3. Chạy Nhiệm vụ 5 truyền tên DNS Docker của container 2 và cổng nội bộ 6379</span>
MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379 node 05-db-select-and-migrate.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 05-db-select-and-migrate.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TARGET_PORT = Number(process.env.REDIS_TARGET_PORT ?? 6380);
const MIGRATE_HOST = process.env.MIGRATE_HOST ?? '127.0.0.1';
const MIGRATE_PORT = Number(process.env.MIGRATE_PORT ?? TARGET_PORT);

async function main() {
  const shared = new Redis({ host: '127.0.0.1', port: PORT });
  const freshDb0 = new Redis({ host: '127.0.0.1', port: PORT });
  const target = new Redis({ host: '127.0.0.1', port: TARGET_PORT });

  try {
    await shared.flushall();
    await target.flushall();

    console.log('=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===');
    console.log('CONFIG GET databases:', (await shared.config('GET', 'databases'))[1]);
    await shared.select(3);
    await shared.set('report:daily', 'ok');
    <span class="tok-comment">// Handler khác dùng chung client này tưởng mình đang ghi vào db0!</span>
    await shared.set('room:B202:status', 'booked');
    console.log('Leak check — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));
    const leakKs = (await freshDb0.info('keyspace')).split('&#92;r&#92;n').filter((l) =&gt; l.startsWith('db'));
    console.log('Keyspace during leak:', leakKs.join(' | '));

    <span class="tok-comment">// TODO 1 (Sửa Phần A): đưa shared về db0, flushall, ghi report:daily:2026-12-06 ('ok', EX 3600)</span>
    <span class="tok-comment">//   và room:B202:status ('booked', EX 3600) trên db0; xác nhận freshDb0.get('room:B202:status') === 'booked'.</span>
    <span class="tok-comment">// TODO 2 (Phần B): tạo session:lab:101 = '{"student":"SE18042"}' (EX 600) và session:lab:102 = '{"student":"SE18099"}' (EX 900);</span>
    <span class="tok-comment">//   thử COPY -&gt; session:lab:101:bak, RENAMENX -&gt; session:lab:102 (trả 0), và RENAME -&gt; session:lab:101:moved giữ TTL.</span>
    <span class="tok-comment">// TODO 3 (Phần C &amp; D): callBuffer('DUMP', 'session:lab:101:moved') + RESTORE sang target kèm PTTL,</span>
    <span class="tok-comment">//   lật 1 byte kiểm lỗi CRC64; sau đó gọi MIGRATE dùng MIGRATE_HOST và MIGRATE_PORT</span>
    <span class="tok-comment">//   (MIGRATE &lt;MIGRATE_HOST&gt; &lt;MIGRATE_PORT&gt; session:lab:102 0 5000 COPY REPLACE).</span>
    throw new Error('TODO 1-3: implement Task 5');
  } finally {
    await Promise.allSettled([shared.quit(), freshDb0.quit(), target.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi</strong> (chạy <code>MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379 node 05-db-select-and-migrate.mjs</code> trên mạng Docker <code>lab-net</code>, hoặc chạy thẳng <code>node 05-db-select-and-migrate.mjs</code> nếu dùng hai tiến trình Redis cài trực tiếp ở cổng 6379/6380):</p>
<div class="out">=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===
CONFIG GET databases: 16
Leak check — freshDb0 GET room:B202:status: null
Keyspace during leak: db3:keys=2,expires=0,avg_ttl=0,subexpiry=0
Fixed (db0 prefix) — freshDb0 GET room:B202:status: booked

=== Part B: COPY, RENAMENX, RENAME preserve TTL ===
COPY -&gt; 1, backup TTL=600s
RENAMENX onto existing key -&gt; 0 (refused overwrite)
RENAME -&gt; OK, moved TTL=600s

=== Part C: DUMP / RESTORE across servers &amp; CRC64 check ===
DUMP payload: 33 bytes, source PTTL=599998 ms
Target RESTORE -&gt; OK, value={"student":"SE18042"}, TTL=600s
Corrupted RESTORE rejected: ERR DUMP payload version or checksum are wrong

=== Part D: Atomic MIGRATE COPY REPLACE ===
MIGRATE -&gt; OK, target GET={"student":"SE18099"}, target TTL=900s</div>
<p><strong>Đạt khi:</strong> Phần A tái hiện được <code>freshDb0 GET</code> trả <code>null</code> khi rò <code>SELECT 3</code> rồi trả <code>booked</code> khi dùng tiền tố trên <code>db0</code>; Phần B giữ TTL dương qua <code>COPY</code> và <code>RENAME</code> cùng giá trị <code>0</code> từ <code>RENAMENX</code>; Phần C phục hồi đúng <code>session:lab:101:moved</code> với giá trị <code>{"student":"SE18042"}</code> lẫn TTL sang máy chủ đích và bắt được lỗi <code>ERR DUMP payload version or checksum are wrong</code> khi sửa 1 byte; và Phần D thành công với <code>MIGRATE -&gt; OK</code>, <code>target GET={"student":"SE18099"}</code> và <code>target TTL</code> dương (chạy qua mạng <code>lab-net</code> với <code>MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379</code> trên Docker).</p>

<h4>Nhiệm vụ 6 — Điều tra không gian khoá bí ẩn an toàn bằng <code>OBJECT</code>, <code>MEMORY USAGE</code>, <code>--bigkeys</code> &amp; <code>--memkeys</code></h4>
<p><strong>Vì sao làm bước này:</strong> Lúc 2 giờ sáng đứng trước một máy chủ production lạ, gõ <code>KEYS *</code> có thể đánh sập cả dịch vụ. Bài 2.5 trang bị bộ công cụ soi dữ liệu an toàn cho production: <code>DBSIZE</code> và lấy mẫu <code>RANDOMKEY</code> độ phức tạp <code>O(1)</code>, lệnh soi chi tiết <code>OBJECT</code> và <code>MEMORY USAGE … SAMPLES 0</code>, cùng cặp <code>redis-cli --bigkeys</code> và <code>--memkeys</code> dựng trên <code>SCAN</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Bài 2.5</a>).</p>
<p><strong>Việc phải làm:</strong> Lưu tệp <code>06-keyspace-forensics.mjs</code> bên dưới và hoàn thành <code>TODO 1–4</code> mà tuyệt đối không gọi <code>KEYS *</code>:</p>
<ol>
  <li>In <code>DBSIZE</code> và lấy mẫu 5 khoá bằng <code>RANDOMKEY</code> kèm <code>TYPE</code>.</li>
  <li>Kiểm tra <code>TYPE</code>, <code>OBJECT ENCODING</code>, <code>OBJECT REFCOUNT</code> và đo chính xác <code>MEMORY USAGE &lt;khoá&gt; SAMPLES 0</code> cho 6 khoá đại diện (<code>stats:rooms:active</code>, <code>stats:requests:total</code>, <code>cache:v2:room:R1:status</code>, <code>cache:v2:export:full-semester</code>, <code>room:A101:schedule</code>, <code>labflow:audit:all-student-ids</code>).</li>
  <li>Chờ 1,1 giây rồi đọc <code>OBJECT IDLETIME room:A101:schedule</code>.</li>
  <li>Chạy <code>redis-cli --bigkeys</code> và <code>redis-cli --memkeys</code> (qua <code>execFileSync</code> trong script hoặc gõ thẳng ngoài terminal; nếu bạn chỉ chạy Redis trong Docker và chưa cài sẵn <code>redis-cli</code> trên máy, dùng <code>docker exec -it lab-redis redis-cli --bigkeys</code> và <code>--memkeys</code>) rồi so sánh khoá nào đứng đầu về số phần tử so với khoá nào ăn nhiều byte bộ nhớ thật nhất!</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 06-keyspace-forensics.mjs</span>
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedMysteryInstance(redis) {
  await redis.flushdb();
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 500; i++) {
    pipe.set(&#96;cache:v2:room:R&#36;{i}:status&#96;, 'available', 'EX', 600);
  }
  pipe.set('stats:rooms:active', '42');
  pipe.set('stats:requests:total', '100000');
  pipe.set('cache:v2:export:full-semester', 'X'.repeat(1_500_000), 'EX', 3600);
  for (let i = 1; i &lt;= 40; i++) {
    pipe.hset('room:A101:schedule', &#96;slot:&#36;{i}&#96;, &#96;SE180&#36;{i}&#96;);
  }
  await pipe.exec();

  const BATCH = 5000;
  for (let start = 0; start &lt; 50_000; start += BATCH) {
    const members = [];
    for (let i = start; i &lt; start + BATCH; i++) members.push(&#96;SE&#36;{180000 + i}&#96;);
    await redis.sadd('labflow:audit:all-student-ids', ...members);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await seedMysteryInstance(redis);

    <span class="tok-comment">// TODO 1: in DBSIZE và lấy mẫu 5 khoá bằng RANDOMKEY kèm TYPE</span>
    <span class="tok-comment">// TODO 2: in TYPE, OBJECT ENCODING, OBJECT REFCOUNT và MEMORY USAGE ... SAMPLES 0</span>
    <span class="tok-comment">// TODO 3: chờ 1100ms rồi đọc OBJECT IDLETIME room:A101:schedule</span>
    <span class="tok-comment">// TODO 4: chạy redis-cli --bigkeys và redis-cli --memkeys, in phần summary</span>
    throw new Error('TODO 1-4: implement safe keyspace forensics');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — các mẫu <code>RANDOMKEY</code> sẽ ngẫu nhiên và số byte có thể chênh nhẹ giữa Redis 7.4 với 8.2.2; lưu ý thêm một khác biệt phiên bản thú vị: trên Redis 7.4 ở chế độ mặc định <code>noeviction</code>, số nguyên nhỏ <code>0–9999</code> như <code>"42"</code> dùng đối tượng dùng chung nên <code>OBJECT REFCOUNT = 2147483647</code>, còn trên Redis 8.2.2 lệnh này trả về <code>1</code> trong khi <code>OBJECT ENCODING</code> vẫn là <code>int</code>):</p>
<div class="out">=== Part A: DBSIZE &amp; O(1) RANDOMKEY sampling ===
DBSIZE: 505
Sample #1: cache:v2:room:R74:status (type=string)
Sample #2: cache:v2:room:R70:status (type=string)
Sample #3: cache:v2:room:R338:status (type=string)
Sample #4: cache:v2:room:R310:status (type=string)
Sample #5: cache:v2:room:R338:status (type=string)

=== Part B: OBJECT introspection &amp; exact MEMORY USAGE ===
stats:rooms:active               type=string encoding=int       refcount=1          bytes=48
stats:requests:total             type=string encoding=int       refcount=1          bytes=48
cache:v2:room:R1:status          type=string encoding=embstr    refcount=1          bytes=64
cache:v2:export:full-semester    type=string encoding=raw       refcount=1          bytes=1507392
room:A101:schedule               type=hash   encoding=listpack  refcount=1          bytes=816
labflow:audit:all-student-ids    type=set    encoding=hashtable refcount=1          bytes=2786536
OBJECT IDLETIME room:A101:schedule after 1.1s: 1s

=== Part C: redis-cli --bigkeys (summary) ===
-------- summary -------

Sampled 505 keys in the keyspace!
Total key length in bytes is 12506 (avg len 24.76)

Biggest   hash found "room:A101:schedule" has 40 fields
Biggest string found "cache:v2:export:full-semester" has 1500000 bytes
Biggest    set found "labflow:audit:all-student-ids" has 50000 members
…
=== Part D: redis-cli --memkeys (summary) ===
-------- summary -------

Sampled 505 keys in the keyspace!
Total key length in bytes is 12506 (avg len 24.76)

Biggest   hash found "room:A101:schedule" has 816 bytes
Biggest string found "cache:v2:export:full-semester" has 1507392 bytes
Biggest    set found "labflow:audit:all-student-ids" has 2786536 bytes</div>
<p>Hãy để ý vì sao <code>--memkeys</code> đắt giá hơn nhiều trong lúc điều tra RAM: <code>--bigkeys</code> chỉ báo <code>labflow:audit:all-student-ids</code> có <code>50000 members</code> còn <code>cache:v2:export:full-semester</code> dài <code>1500000 bytes</code> — bạn không thể so trực tiếp "số phần tử" với "số byte"! <code>--memkeys</code> quy hết về byte thật (~2,78 MB cho set so với ~1,50 MB cho chuỗi) để bạn chỉ đích danh ngay set 50.000 thành viên là thủ phạm số 1. (Khi bạn bật chính sách đẩy khoá LFU ở <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Chương 9</a>, <code>redis-cli --hotkeys</code> sẽ bổ sung góc nhìn thứ ba: khoá nào đang bị đọc nóng nhất.)</p>
<p><strong>Đạt khi:</strong> <code>DBSIZE</code> bằng <code>505</code>, <code>OBJECT ENCODING</code> hiện đủ năm kiểu mã hoá (<code>int</code>, <code>embstr</code>, <code>raw</code>, <code>listpack</code>, <code>hashtable</code>), <code>OBJECT IDLETIME</code> đạt <code>&gt;= 1</code>, và cả <code>--bigkeys</code> lẫn <code>--memkeys</code> đều chỉ ra đúng <code>labflow:audit:all-student-ids</code> và <code>cache:v2:export:full-semester</code> mà không hề gọi <code>KEYS *</code>. Lưu ý: giá trị <code>OBJECT REFCOUNT</code> <em>không</em> được kiểm (Docker <code>redis:7.4</code> in <code>2147483647</code> cho số nguyên dùng chung <code>"42"</code> còn Redis 8.x in <code>1</code>) — chỉ kiểm <code>OBJECT ENCODING</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm mới phiên đăng nhập bằng lệnh <code>SET</code> trơn hoặc <code>GETSET</code>.</strong> Triệu chứng: hôm nay không có lỗi nào, nhưng RAM leo dần suốt nhiều tuần trong khi <code>INFO keyspace</code> cho thấy <code>keys</code> tăng nhanh hơn <code>expires</code>. Nguyên nhân: mọi lệnh thay thế toàn bộ khoá đều xoá TTL về <code>-1</code>. Cách sửa: luôn chọn có chủ đích giữa <code>SET … KEEPTTL</code> (giữ nguyên hạn còn lại), <code>SET … EX 1800</code> (khởi động lại cửa sổ trượt), hoặc <code>EXPIRE key 1800 GT</code> (chỉ kéo dài, không bao giờ rút ngắn).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng vòng lặp <code>SCAN</code> khi <code>keys.length === 0</code>, hoặc ép con trỏ sang kiểu <code>Number</code> của JavaScript.</strong> Triệu chứng: script dọn khoá thoát ngay sau 1–3 lần gọi và bỏ sót hơn 90% khoá cần xoá (hoặc lặp vô tận trên tập dữ liệu lớn). Nguyên nhân: <code>MATCH</code> lọc <em>sau khi</em> Redis đọc từng ngăn bảng băm nên mẻ rỗng ở giữa lượt quét là bình thường; còn con trỏ là số nguyên không dấu 64 bit sẽ mất độ chính xác nếu ép thành số thực JS. Cách sửa: luôn giữ <code>cursor</code> là chuỗi, chỉ dừng khi <code>cursor === '0'</code>, và khử trùng bằng <code>Set</code> nếu trùng lặp ảnh hưởng logic.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt niềm tin tuyệt đối vào sự kiện <code>expired</code> của Keyspace Notifications để nhả thiết bị hay hoàn tồn kho.</strong> Triệu chứng: chạy mượt trên máy cá nhân, lên production thỉnh thoảng thiết bị bị kẹt khoá mãi mãi không rõ lý do. Nguyên nhân: (1) chỉ đặt cờ <code>x</code> mà quên <code>E</code>/<code>K</code> sẽ im bặt; (2) sự kiện <code>expired</code> nổ vào lúc xoá vật lý chứ không phải lúc hết TTL nên có thể muộn nhiều giây; (3) Pub/Sub là giao hàng nhiều-nhất-một-lần, mỗi lượt khởi động lại container lúc deploy đều đánh rơi vĩnh viễn mọi sự kiện phát ra trong lúc vắng. Cách sửa: coi thông báo là một <em>gợi ý nhanh</em> và luôn có vòng quét <code>SCAN</code> định kỳ đứng sau, hoặc dùng Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Bài 8.2</a>) cho sự kiện không được phép mất.</p></div>
<ul>
  <li><strong>Gọi <code>redis.dump(key)</code> thay vì <code>redis.callBuffer('DUMP', key)</code> trong <code>ioredis</code>:</strong> Triệu chứng: lệnh <code>RESTORE</code> báo <code>ERR DUMP payload version or checksum are wrong</code> dù bạn không hề sửa dữ liệu. Nguyên nhân: <code>redis.dump()</code> giải mã byte nhị phân RDB thành chuỗi UTF-8, làm hỏng mọi byte <code>&gt;= 0x80</code>. Cách sửa: luôn lấy bản dump nhị phân dạng Node <code>Buffer</code> qua <code>redis.callBuffer('DUMP', key)</code> (hoặc <code>redis.dumpBuffer(key)</code>).</li>
  <li><strong>Bật <code>notify-keyspace-events KEA</code> trên production:</strong> Triệu chứng: CPU Redis tăng vọt khi lưu lượng ghi cao dù chỉ có một worker nghe sự kiện hết hạn. Nguyên nhân: Redis bắn ra hai tin nhắn Pub/Sub cho mọi lệnh ghi thuộc tất cả các lớp dù có ai đăng ký nghe hay không. Cách sửa: chỉ bật đúng lớp tối thiểu cần dùng (vd <code>Ex</code>) và tắt về <code>""</code> sau khi debug xong.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước từng nhiệm vụ. Chỉ mở gợi ý từng tầng một khi thật sự bị kẹt:</p>
<details><summary>Gợi ý 1 — Hướng nghĩ &amp; chỗ cần chú ý</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Đặt tính vứt-được và số phiên bản lên trước (<code>cache:v2:…</code>) và phần cụ thể nhất (<code>:json</code> hay <code>:meta</code>) ở cuối cùng. Dùng sẵn <code>createHash('sha256')</code> từ mô-đun <code>node:crypto</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Trong <code>ioredis</code>, các tuỳ chọn mới từ Redis 7.0+ (<code>EXPIRE key 3600 GT</code>) và lệnh Redis 7.4 (<code>HEXPIRE</code>, <code>HTTL</code>, <code>HPERSIST</code>) gọi gọn nhất qua <code>redis.call('HEXPIRE', key, seconds, 'FIELDS', count, fieldName)</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Tự hỏi: một mẻ <code>keys</code> rỗng có nghĩa là <code>SCAN</code> đã quét xong bảng băm chưa, hay <code>MATCH</code> chỉ lọc sạch các khoá trong ngăn đó? Điều kiện dừng đúng duy nhất của <code>SCAN</code> là gì? Tạo thêm một client <code>ioredis</code> thứ hai (<code>probe</code>) bắn <code>PING</code> liên tục trong lúc <code>DEL</code>/<code>UNLINK</code> đang chạy.</li>
  <li><strong>Nhiệm vụ 4:</strong> Nhớ dùng <code>cmd.duplicate()</code> cho kết nối Pub/Sub (kiến thức Lab 1!). Trong <code>reconcileExpiredHolds</code>, hãy nghĩ vì sao quét <code>hold:meta:*</code> rồi kiểm <code>EXISTS hold:eq:&lt;id&gt;</code> lại bắt được mọi giữ chỗ bị hụt sự kiện <code>expired</code>, và vì sao cần <code>UNLINK hold:meta:&lt;id&gt;</code> sau khi thu hồi xong.</li>
  <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Đổ nhị phân bắt buộc dùng <code>callBuffer('DUMP', key)</code>. Với <code>--bigkeys</code> và <code>--memkeys</code>, gọi <code>execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' })</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Đúng chữ ký lệnh &amp; tuỳ chọn</summary>
<ul>
  <li><code>await redis.set(key, val, 'KEEPTTL')</code> · <code>await redis.call('EXPIRE', key, 3600, 'GT')</code> · <code>await redis.set(key, val, 'EXAT', unixSec)</code> · <code>await redis.call('EXPIRETIME', key)</code></li>
  <li><code>await redis.call('HEXPIRE', cartKey, 30, 'FIELDS', 1, 'kit:oscilloscope')</code> · <code>await redis.call('HTTL', cartKey, 'FIELDS', 4, f1, f2, f3, f4)</code> · <code>await redis.call('HPERSIST', cartKey, 'FIELDS', 1, f2)</code></li>
  <li><code>await redis.call('HSCAN', hashKey, '0', 'COUNT', 10, 'NOVALUES')</code> · <code>await redis.call('FLUSHDB', 'ASYNC')</code></li>
  <li><code>const buf = await shared.callBuffer('DUMP', key);</code> &rarr; <code>await target.call('RESTORE', key, Math.max(pttl, 1000), buf, 'REPLACE')</code></li>
  <li><code>await redis.call('OBJECT', 'ENCODING', k)</code> · <code>await redis.call('OBJECT', 'REFCOUNT', k)</code> · <code>await redis.call('OBJECT', 'IDLETIME', k)</code> · <code>await redis.call('MEMORY', 'USAGE', k, 'SAMPLES', 0)</code></li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung cấu trúc then chốt trước khi xem lời giải đầy đủ</summary>
<p><strong>Khung vòng lặp <code>SCAN</code> + <code>UNLINK</code> an toàn:</strong></p>
<ul>
  <li>Khởi tạo <code>let cursor = '0'; const seen = new Set();</code></li>
  <li>Thay <code>while (true) { if (keys.length === 0) break; }</code> bằng <code>do { const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100); … cursor = next; } while (cursor !== '0');</code> — tăng biến đếm <code>emptyBatches</code> khi <code>keys.length === 0</code> thay vì <code>break</code>!</li>
  <li>Chỉ gọi <code>redis.unlink(...fresh)</code> khi <code>fresh.length &gt; 0</code> — truyền 0 tham số cho <code>UNLINK</code> sẽ báo lỗi sai số lượng đối số!</li>
</ul>
<p><strong>Giả lập ngắt kết nối lúc deploy ở Nhiệm vụ 4:</strong> Nếu bạn chỉ gọi <code>CLIENT KILL TYPE pubsub</code>, <code>ioredis</code> sẽ tự động kết nối lại trong ~20 ms — quá nhanh nên không kịp bỏ lỡ TTL 1 giây! Hãy gọi <code>sub.disconnect(false)</code> (tắt tự động nối lại) để giả lập đúng 1,4 giây container khởi động lại trong lúc <code>OSC-02</code> hết hạn.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Quy ước tên khoá, sửa <code>WRONGTYPE</code>, băm SHA-256 + TTL &amp; đo chi phí 20k khoá</td><td>1.5</td><td><code>cache:v2:room:A101:json</code> (string + TTL) và <code>room:A101:meta</code> (hash) cùng chạy ổn; khoá tìm kiếm 32 byte có <code>TTL=120</code>; in đủ đo 20k khoá ngắn/dài.</td></tr>
    <tr><td>Nhiệm vụ 2: Vá rò TTL (đủ 6 kiểu đặt TTL), đường cong hết hạn chủ động &amp; <code>HEXPIRE</code> 7.4</td><td>2</td><td>Bản lỗi hiện <code>expires=2</code>; bản sửa giữ <code>keys === expires</code>, <code>EXPIRE GT</code> chặn rút ngắn, 160k khoá xả về <code>DBSIZE=0</code> với <code>expired_delta=160000</code>, <code>HEXPIRE</code> đổi mã hoá sang <code>listpackex</code>.</td></tr>
    <tr><td>Nhiệm vụ 3: <code>SCAN</code> + <code>UNLINK</code> đúng chuẩn, <code>HSCAN NOVALUES</code>, <code>DEL</code> vs <code>UNLINK</code> &amp; 4 cờ <code>lazyfree-*</code></td><td>2</td><td>Đi qua <code>emptyBatches &gt;= 1</code> mà vẫn xoá đủ 120/120 khoá cũ; <code>UNLINK</code> có <code>opMs</code> và <code>maxPingMs</code> nhỏ hơn rõ rệt so với <code>DEL</code> (vd &le; 1/5); bật đủ 4 cờ <code>lazyfree-lazy-*</code>; chạy <code>FLUSHDB ASYNC</code>.</td></tr>
    <tr><td>Nhiệm vụ 4: Thông báo không gian khoá (<code>Ex</code>), đo độ trễ &amp; vòng quét <code>SCAN</code> dự phòng</td><td>1.5</td><td>Bản lỗi ra 0 sự kiện ở cờ <code>x</code> và khi ngắt kết nối; bản sửa in 2 kênh, độ trễ dương quá 1000 ms, Pub/Sub hụt <code>false</code>, vòng quét cứu được <code>[OSC-02]</code>.</td></tr>
    <tr><td>Nhiệm vụ 5: Sửa rò <code>SELECT</code>, giữ TTL trên <code>COPY</code>/<code>RENAMENX</code>/<code>RENAME</code> &amp; <code>DUMP</code>/<code>RESTORE</code>/<code>MIGRATE</code></td><td>1.5</td><td>Tái hiện rò <code>SELECT 3</code> rồi xử lý trên <code>db0</code>; TTL còn nguyên qua <code>COPY</code>/<code>RENAME</code>/<code>RESTORE</code>; bản dump sửa 1 byte bị từ chối bởi CRC64; <code>MIGRATE -&gt; OK</code> qua <code>lab-net</code>.</td></tr>
    <tr><td>Nhiệm vụ 6: Điều tra an toàn (<code>DBSIZE</code>, <code>RANDOMKEY</code>, <code>OBJECT</code>, <code>MEMORY USAGE</code>, <code>--bigkeys</code>/<code>--memkeys</code>)</td><td>1.5</td><td>Không gọi <code>KEYS *</code>; kiểm đủ 5 kiểu mã hoá; <code>OBJECT IDLETIME &gt;= 1</code>; cả <code>--bigkeys</code> và <code>--memkeys</code> chỉ đúng set 50k và chuỗi 1,5 MB.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 9 script (3 bản lỗi + 6 bản sửa) chạy sạch và đạt toàn bộ mục "Đạt khi".</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu từng dòng mã của bạn với bộ lời giải đã chạy kiểm chứng bên dưới. Toàn bộ khối <code>.out</code> ở các nhiệm vụ trên đều được chép nguyên văn từ lần chạy thật các script này trên Redis 8.2.2 + Node v26.8.1.</p>

<p><strong>1. Lời giải Nhiệm vụ 1 — <code>01-keyspace-audit.mjs</code></strong> (mã hoá tính vứt-được, phiên bản và hình dạng trong tên khoá; băm đầu vào người dùng bằng SHA-256 kèm TTL bắt buộc):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 01-keyspace-audit.mjs</span>
import { createHash } from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const CACHE_VERSION = 'v2';

export function roomCacheKey(roomId) {
  return &#96;cache:&#36;{CACHE_VERSION}:room:&#36;{roomId}:json&#96;;
}

export function roomMetaKey(roomId) {
  return &#96;room:&#36;{roomId}:meta&#96;;
}

export function searchCacheKey(rawQuery) {
  const digest = createHash('sha256').update(rawQuery).digest('hex').slice(0, 16);
  return &#96;cache:&#36;{CACHE_VERSION}:search:&#36;{digest}&#96;;
}

async function measureBulkOverhead(redis, prefix, count) {
  await redis.flushdb();
  const baseInfo = await redis.info('memory');
  const baseMem = Number(baseInfo.match(/used_memory:(&#92;d+)/)[1]);

  const BATCH = 2000;
  for (let start = 1; start &lt;= count; start += BATCH) {
    const pipe = redis.pipeline();
    const end = Math.min(start + BATCH - 1, count);
    for (let i = start; i &lt;= end; i++) {
      pipe.set(&#96;&#36;{prefix}&#36;{i}&#96;, '1');
    }
    await pipe.exec();
  }

  const afterInfo = await redis.info('memory');
  const afterMem = Number(afterInfo.match(/used_memory:(&#92;d+)/)[1]);
  const singleUsage = await redis.call('MEMORY', 'USAGE', &#96;&#36;{prefix}1&#96;);
  return {
    baseMem,
    afterMem,
    deltaBytes: afterMem - baseMem,
    bytesPerKey: Number(((afterMem - baseMem) / count).toFixed(1)),
    singleUsage,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: WRONGTYPE collision -&gt; fixed by naming schema ===');
    await redis.set('labflow:room:A101', JSON.stringify({ status: 'available', seats: 40 }));
    try {
      await redis.hset('labflow:room:A101', 'building', 'Alpha', 'floor', '2');
    } catch (err) {
      console.log('Collision error:', err.message);
      console.log('TYPE labflow:room:A101:', await redis.type('labflow:room:A101'));
    }

    const cacheK = roomCacheKey('A101');
    const metaK = roomMetaKey('A101');
    await redis.set(cacheK, JSON.stringify({ status: 'available', seats: 40 }), 'EX', 300);
    await redis.hset(metaK, 'building', 'Alpha', 'floor', '2');
    console.log(&#96;Fixed: &#36;{cacheK} (type=&#36;{await redis.type(cacheK)}, ttl=&#36;{await redis.ttl(cacheK)})&#96;);
    console.log(&#96;Fixed: &#36;{metaK} (type=&#36;{await redis.type(metaK)})&#96;);

    console.log('&#92;n=== Part B: Bounded search key vs 400-byte raw key ===');
    const longQuery = 'oscilloscope 100MHz '.repeat(20).trim();
    const badKey = &#96;cache:search:&#36;{longQuery}&#96;;
    await redis.set(badKey, '["OSC-01"]');
    const badUsage = await redis.call('MEMORY', 'USAGE', badKey);

    const goodKey = searchCacheKey(longQuery);
    await redis.set(goodKey, '["OSC-01"]', 'EX', 120);
    const goodUsage = await redis.call('MEMORY', 'USAGE', goodKey);
    const goodTtl = await redis.ttl(goodKey);
    console.log(&#96;Raw key:    len=&#36;{badKey.length} bytes, MEMORY USAGE=&#36;{badUsage} bytes, TTL=&#36;{await redis.ttl(badKey)}&#96;);
    console.log(&#96;Hashed key: &#36;{goodKey} (len=&#36;{goodKey.length} bytes, MEMORY USAGE=&#36;{goodUsage} bytes, TTL=&#36;{goodTtl})&#96;);

    console.log('&#92;n=== Part C: Per-key memory overhead (20,000 keys) ===');
    const shortRes = await measureBulkOverhead(redis, 'u:', 20_000);
    const longRes = await measureBulkOverhead(redis, 'labflow:application:cache:room:profile:data:', 20_000);
    console.log(&#96;Short keys ("u:1"):  delta=&#36;{shortRes.deltaBytes} B (~&#36;{shortRes.bytesPerKey} B/key), MEMORY USAGE u:1=&#36;{shortRes.singleUsage} B&#96;);
    console.log(&#96;Long  keys (44+ ch): delta=&#36;{longRes.deltaBytes} B (~&#36;{longRes.bytesPerKey} B/key), MEMORY USAGE ...:1=&#36;{longRes.singleUsage} B&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>2. Lời giải Nhiệm vụ 2 — <code>02-ttl-and-hexpire.mjs</code></strong> (chọn rõ <code>KEEPTTL</code> / <code>EX</code> / <code>EXPIRE GT</code> / <code>EXAT</code>, dùng <code>EXAT</code> để 160.000 khoá hết hạn đúng cùng một giây, và kiểm chứng <code>HEXPIRE</code> của Redis 7.4):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 02-ttl-and-hexpire.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function refreshSessionKeepTtl(redis, studentId) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session), 'KEEPTTL');
}

async function refreshSessionSliding(redis, studentId, windowSec = 1800) {
  const key = &#96;session:&#36;{studentId}&#96;;
  const raw = await redis.get(key);
  if (!raw) return;
  const session = JSON.parse(raw);
  session.lastSeen = Date.now();
  await redis.set(key, JSON.stringify(session), 'EX', windowSec);
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Part A: Fixing session TTL leak &amp; TTL options ===');
    for (let i = 1; i &lt;= 5; i++) {
      await redis.set(&#96;session:SE1800&#36;{i}&#96;, JSON.stringify({ user: &#96;SE1800&#36;{i}&#96; }), 'EX', 1200);
    }
    await refreshSessionKeepTtl(redis, 'SE18001');
    await refreshSessionSliding(redis, 'SE18002', 1800);

    const extendOk = await redis.call('EXPIRE', 'session:SE18003', 3600, 'GT');
    const shortenBlocked = await redis.call('EXPIRE', 'session:SE18003', 600, 'GT');

    const midnightUnix = Math.floor(Date.now() / 1000) + 86400;
    await redis.set('quota:daily:SE18001', '5', 'EXAT', midnightUnix);
    const expireTime = await redis.call('EXPIRETIME', 'quota:daily:SE18001');

    await redis.set('token:otp:SE18001', '948210', 'PX', 45_000);
    const pttlBefore = await redis.pttl('token:otp:SE18001');
    const persistRes = await redis.persist('token:otp:SE18001');
    const ttlAfterPersist = await redis.ttl('token:otp:SE18001');

    console.log(&#96;SE18001 (KEEPTTL): TTL=&#36;{await redis.ttl('session:SE18001')}s&#96;);
    console.log(&#96;SE18002 (EX 1800): TTL=&#36;{await redis.ttl('session:SE18002')}s&#96;);
    console.log(&#96;SE18003 (EXPIRE GT 3600 -&gt; &#36;{extendOk}, GT 600 -&gt; &#36;{shortenBlocked}): TTL=&#36;{await redis.ttl('session:SE18003')}s&#96;);
    console.log(&#96;EXAT matches EXPIRETIME: &#36;{expireTime === midnightUnix} (diff=&#36;{expireTime - Math.floor(Date.now() / 1000)}s)&#96;);
    console.log(&#96;PX PTTL=&#36;{pttlBefore}ms -&gt; PERSIST=&#36;{persistRes} -&gt; TTL=&#36;{ttlAfterPersist}&#96;);

    await redis.del('token:otp:SE18001');
    const ksLine = (await redis.info('keyspace')).split('&#92;r&#92;n').find((l) =&gt; l.startsWith('db0:')) ?? '';
    console.log('INFO keyspace (all keys have TTL):', ksLine);

    console.log('&#92;n=== Part B: Active expiration drain (160,000 keys expiring at same second) ===');
    await redis.flushdb();
    const TOTAL = 160_000;
    const BATCH = 4000;
    const statsBefore = await redis.info('stats');
    const expStart = Number(statsBefore.match(/expired_keys:(&#92;d+)/)[1]);
    const targetExat = Math.floor(Date.now() / 1000) + 3;

    for (let start = 1; start &lt;= TOTAL; start += BATCH) {
      const pipe = redis.pipeline();
      for (let i = start; i &lt; start + BATCH; i++) {
        pipe.set(&#96;burst:&#36;{i}&#96;, '1', 'EXAT', targetExat);
      }
      await pipe.exec();
    }
    const waitMs = Math.max(0, targetExat * 1000 - Date.now() + 50);
    await sleep(waitMs);
    for (let step = 0; step &lt;= 12; step++) {
      const dbsize = await redis.dbsize();
      const stats = await redis.info('stats');
      const expNow = Number(stats.match(/expired_keys:(&#92;d+)/)[1]) - expStart;
      console.log(&#96;+&#36;{(step * 0.25).toFixed(2)}s after EXAT  DBSIZE=&#36;{String(dbsize).padEnd(7)} expired_delta=&#36;{expNow}&#96;);
      if (dbsize === 0) break;
      await sleep(250);
    }

    console.log('&#92;n=== Part C: Per-field Hash TTL (Redis 7.4+ HEXPIRE) ===');
    await redis.flushdb();
    const cartKey = 'cart:student:SE18042';
    await redis.hset(cartKey, 'kit:oscilloscope', '1', 'kit:multimeter', '2', 'note:lab', 'Phong A101');
    const encBefore = await redis.call('OBJECT', 'ENCODING', cartKey);

    const hexp1 = await redis.call('HEXPIRE', cartKey, 30, 'FIELDS', 1, 'kit:oscilloscope');
    const hexp2 = await redis.call('HEXPIRE', cartKey, 60, 'FIELDS', 1, 'kit:multimeter');
    const encAfter = await redis.call('OBJECT', 'ENCODING', cartKey);
    const httl = await redis.call('HTTL', cartKey, 'FIELDS', 4, 'kit:oscilloscope', 'kit:multimeter', 'note:lab', 'missing:field');
    const hpers = await redis.call('HPERSIST', cartKey, 'FIELDS', 1, 'kit:multimeter');
    const httlAfter = await redis.call('HTTL', cartKey, 'FIELDS', 2, 'kit:oscilloscope', 'kit:multimeter');

    console.log(&#96;OBJECT ENCODING: before=&#36;{encBefore} -&gt; after HEXPIRE=&#36;{encAfter}&#96;);
    console.log(&#96;HEXPIRE replies: oscilloscope=&#36;{hexp1}, multimeter=&#36;{hexp2}&#96;);
    console.log(&#96;HTTL [oscilloscope, multimeter, note:lab, missing]: [&#36;{httl.join(', ')}]&#96;);
    console.log(&#96;HPERSIST multimeter=&#36;{hpers} -&gt; HTTL [oscilloscope, multimeter]: [&#36;{httlAfter.join(', ')}]&#96;);

    await redis.hset('hold:temp:SE18042', 'kit:probe', '1');
    await redis.call('HEXPIRE', 'hold:temp:SE18042', 1, 'FIELDS', 1, 'kit:probe');
    await sleep(1250);
    console.log(&#96;Single-field hash after 1.25s: EXISTS=&#36;{await redis.exists('hold:temp:SE18042')}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>3. Lời giải Nhiệm vụ 3 — <code>03-scan-unlink-fixed.mjs</code></strong> (chỉ dừng khi <code>cursor === '0'</code>, khử trùng bằng <code>Set</code>, mặc định dùng <code>UNLINK</code>, bật đủ 4 cờ <code>lazyfree-*</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 03-scan-unlink-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function seedSparseKeyspace(redis) {
  await redis.flushdb();
  const BATCH = 2000;
  for (let start = 1; start &lt;= 10_000; start += BATCH) {
    const pipe = redis.pipeline();
    for (let i = start; i &lt; start + BATCH; i++) {
      pipe.set(&#96;session:student:&#36;{i}&#96;, '1', 'EX', 3600);
    }
    await pipe.exec();
  }
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 120; i++) {
    pipe.set(&#96;cache:v1:room:&#36;{i}&#96;, '{"stale":true}');
  }
  pipe.hset('labflow:room:A101:sensors', 'temp', '24.5', 'humidity', '60', 'power_w', '310', 'door', 'closed');
  await pipe.exec();
}

async function scanAndUnlink(redis, pattern, count = 500) {
  let cursor = '0';
  let calls = 0;
  let emptyBatches = 0;
  const seen = new Set();
  let unlinked = 0;

  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', count);
    calls++;
    if (keys.length === 0) {
      emptyBatches++;
    } else {
      const fresh = keys.filter((k) =&gt; !seen.has(k));
      for (const k of fresh) seen.add(k);
      if (fresh.length) unlinked += await redis.unlink(...fresh);
    }
    cursor = next;
  } while (cursor !== '0');

  return { calls, emptyBatches, uniqueFound: seen.size, unlinked };
}

async function seedBigSet(redis, key, members) {
  const BATCH = 5000;
  for (let start = 0; start &lt; members; start += BATCH) {
    const chunk = [];
    for (let i = start; i &lt; Math.min(start + BATCH, members); i++) {
      chunk.push(&#96;reading:&#36;{i}&#96;);
    }
    await redis.sadd(key, ...chunk);
  }
}

async function measureDeleteWithProbe(redis, probe, method, key) {
  let maxPingMs = 0;
  let running = true;
  const pingLoop = (async () =&gt; {
    while (running) {
      const t0 = performance.now();
      await probe.ping();
      const dt = performance.now() - t0;
      if (dt &gt; maxPingMs) maxPingMs = dt;
      await new Promise((r) =&gt; setTimeout(r, 2));
    }
  })();

  await new Promise((r) =&gt; setTimeout(r, 10));
  const t0 = performance.now();
  if (method === 'DEL') await redis.del(key);
  else await redis.unlink(key);
  const opMs = performance.now() - t0;
  running = false;
  await pingLoop;
  return { opMs: Number(opMs.toFixed(1)), maxPingMs: Number(maxPingMs.toFixed(1)) };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const probe = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    console.log('=== Part A: Safe SCAN + UNLINK, TYPE filter &amp; HSCAN NOVALUES ===');
    await seedSparseKeyspace(redis);
    const res = await scanAndUnlink(redis, 'cache:v1:*', 100);
    console.log(&#96;Fixed SCAN: calls=&#36;{res.calls}, emptyBatches=&#36;{res.emptyBatches}, uniqueFound=&#36;{res.uniqueFound}, unlinked=&#36;{res.unlinked}&#96;);
    console.log(&#96;Remaining DBSIZE (10,000 sessions + 1 hash): &#36;{await redis.dbsize()}&#96;);

    const hashKeys = [];
    let hc = '0';
    do {
      const [next, keys] = await redis.scan(hc, 'TYPE', 'hash', 'COUNT', 1000);
      hashKeys.push(...keys);
      hc = next;
    } while (hc !== '0');
    console.log(&#96;SCAN TYPE hash found: [&#36;{[...new Set(hashKeys)].join(', ')}]&#96;);

    const [, fieldNames] = await redis.call('HSCAN', 'labflow:room:A101:sensors', '0', 'COUNT', 10, 'NOVALUES');
    console.log(&#96;HSCAN NOVALUES fields: [&#36;{fieldNames.join(', ')}]&#96;);

    console.log('&#92;n=== Part B: DEL vs UNLINK on 500,000-member set ===');
    await redis.flushdb();
    await redis.config('SET', 'lazyfree-lazy-user-del', 'no');
    const bigKey = 'labflow:telemetry:old-readings';

    await seedBigSet(redis, bigKey, 500_000);
    const delStats = await measureDeleteWithProbe(redis, probe, 'DEL', bigKey);

    await seedBigSet(redis, bigKey, 500_000);
    const unlinkStats = await measureDeleteWithProbe(redis, probe, 'UNLINK', bigKey);

    console.log(&#96;DEL    500k set: op=&#36;{delStats.opMs} ms | concurrent PING max stall=&#36;{delStats.maxPingMs} ms&#96;);
    console.log(&#96;UNLINK 500k set: op=&#36;{unlinkStats.opMs} ms | concurrent PING max stall=&#36;{unlinkStats.maxPingMs} ms&#96;);

    console.log('&#92;n=== Part C: Enable 4 lazyfree-lazy-* settings &amp; FLUSHDB ASYNC ===');
    const flags = [
      'lazyfree-lazy-user-del',
      'lazyfree-lazy-expire',
      'lazyfree-lazy-eviction',
      'lazyfree-lazy-server-del',
    ];
    for (const f of flags) {
      const before = (await redis.config('GET', f))[1];
      await redis.config('SET', f, 'yes');
      const after = (await redis.config('GET', f))[1];
      console.log(&#96;&#36;{f}: &#36;{before} -&gt; &#36;{after}&#96;);
    }

    await seedBigSet(redis, 'labflow:scratch:dump', 100_000);
    const dbBefore = await redis.dbsize();
    const tFlush = performance.now();
    await redis.call('FLUSHDB', 'ASYNC');
    const flushMs = (performance.now() - tFlush).toFixed(1);
    const dbAfter = await redis.dbsize();
    console.log(&#96;FLUSHDB ASYNC: DBSIZE &#36;{dbBefore} -&gt; &#36;{dbAfter} in &#36;{flushMs} ms (data gone immediately; RAM frees in background)&#96;);
  } finally {
    await Promise.allSettled([redis.quit(), probe.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>4. Lời giải Nhiệm vụ 4 — <code>04-keyspace-notify-fixed.mjs</code></strong> (cờ tối thiểu <code>Ex</code> làm gợi ý nhanh + vòng quét <code>SCAN</code> dự phòng đảm bảo đúng cả khi deploy làm rớt Pub/Sub):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 04-keyspace-notify-fixed.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function reconcileExpiredHolds(cmd, released) {
  let cursor = '0';
  const swept = [];
  do {
    const [next, metaKeys] = await cmd.scan(cursor, 'MATCH', 'hold:meta:*', 'COUNT', 100);
    for (const metaKey of metaKeys) {
      const eqId = metaKey.slice('hold:meta:'.length);
      const stillAlive = await cmd.exists(&#96;hold:eq:&#36;{eqId}&#96;);
      if (!stillAlive) {
        if (!released.has(eqId)) {
          released.add(eqId);
          swept.push(eqId);
        }
        await cmd.unlink(metaKey);
      }
    }
    cursor = next;
  } while (cursor !== '0');
  return swept;
}

async function main() {
  const cmd = new Redis({ host: '127.0.0.1', port: PORT });
  const debugSub = cmd.duplicate();
  const sub = cmd.duplicate();
  try {
    await cmd.flushdb();

    console.log('=== Part A: __keyspace@0__ vs __keyevent@0__ (dev inspection) ===');
    await cmd.config('SET', 'notify-keyspace-events', 'KEx');
    const seenBoth = [];
    debugSub.on('pmessage', (pattern, channel, message) =&gt; {
      seenBoth.push(&#96;&#36;{channel} =&gt; &#36;{message}&#96;);
    });
    await debugSub.psubscribe('__key*@0__:*');
    await cmd.set('hold:demo:1', 'SE18042', 'EX', 1);
    await sleep(1300);
    await cmd.get('hold:demo:1');
    await sleep(100);
    for (const line of seenBoth) console.log('pmessage:', line);
    await debugSub.punsubscribe();

    console.log('&#92;n=== Part B: Minimal flag "Ex" &amp; measuring expired lag ===');
    await cmd.config('SET', 'notify-keyspace-events', 'Ex');
    console.log('CONFIG GET notify-keyspace-events:', (await cmd.config('GET', 'notify-keyspace-events'))[1]);

    const released = new Set();
    const timings = {};

    sub.on('message', async (channel, key) =&gt; {
      if (key.startsWith('hold:eq:')) {
        const eqId = key.slice('hold:eq:'.length);
        timings[eqId] = Date.now();
        released.add(eqId);
        await cmd.unlink(&#96;hold:meta:&#36;{eqId}&#96;);
      }
    });
    await sub.subscribe('__keyevent@0__:expired');

    const tSet = Date.now();
    await cmd.set('hold:meta:OSC-01', JSON.stringify({ student: 'SE18042', expiresAt: tSet + 1000 }));
    await cmd.set('hold:eq:OSC-01', 'SE18042', 'EX', 1);

    const deadlineWait = Date.now() + 3000;
    while (!timings['OSC-01'] &amp;&amp; Date.now() &lt; deadlineWait) {
      await sleep(25);
    }
    const elapsedMs = timings['OSC-01'] ? timings['OSC-01'] - tSet : -1;
    const lagAfterTtlMs = elapsedMs &gt;= 0 ? elapsedMs - 1000 : -1;
    console.log(&#96;OSC-01 expired event arrived after &#36;{elapsedMs} ms (lag past 1000ms TTL: +&#36;{lagAfterTtlMs} ms)&#96;);
    console.log(&#96;OSC-01 released via fast hint: &#36;{released.has('OSC-01')}&#96;);

    console.log('&#92;n=== Part C: Pub/Sub outage -&gt; fallback SCAN sweeper guarantees correctness ===');
    await cmd.set('hold:meta:OSC-02', JSON.stringify({ student: 'SE18099', expiresAt: Date.now() + 1000 }));
    await cmd.set('hold:eq:OSC-02', 'SE18099', 'EX', 1);

    sub.disconnect(false);
    console.log('Simulated deploy restart: subscriber disconnected for 1.4s while OSC-02 expires');
    await sleep(1400);
    await cmd.get('hold:eq:OSC-02');
    await sleep(100);
    console.log(&#96;After outage, OSC-02 released by Pub/Sub? &#36;{released.has('OSC-02')}&#96;);

    const swept = await reconcileExpiredHolds(cmd, released);
    console.log(&#96;Sweeper caught &amp; released: [&#36;{swept.join(', ')}]&#96;);
    console.log(&#96;Final released holds: [&#36;{[...released].sort().join(', ')}]&#96;);
  } finally {
    await cmd.config('SET', 'notify-keyspace-events', '');
    await Promise.allSettled([debugSub.quit(), cmd.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>5. Lời giải Nhiệm vụ 5 — <code>05-db-select-and-migrate.mjs</code></strong> (bỏ <code>SELECT</code> sang tiền tố trên <code>db0</code>, giữ TTL qua <code>COPY</code>/<code>RENAMENX</code>/<code>RENAME</code>, và <code>DUMP</code>/<code>RESTORE</code> kèm kiểm tổng CRC64 + <code>MIGRATE</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 05-db-select-and-migrate.mjs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TARGET_PORT = Number(process.env.REDIS_TARGET_PORT ?? 6380);
const MIGRATE_HOST = process.env.MIGRATE_HOST ?? '127.0.0.1';
const MIGRATE_PORT = Number(process.env.MIGRATE_PORT ?? TARGET_PORT);

async function main() {
  const shared = new Redis({ host: '127.0.0.1', port: PORT });
  const freshDb0 = new Redis({ host: '127.0.0.1', port: PORT });
  const target = new Redis({ host: '127.0.0.1', port: TARGET_PORT });

  try {
    await shared.flushall();
    await target.flushall();

    console.log('=== Part A: SELECT connection-state leak -&gt; fixed with db0 prefixes ===');
    console.log('CONFIG GET databases:', (await shared.config('GET', 'databases'))[1]);
    await shared.select(3);
    await shared.set('report:daily', 'ok');
    await shared.set('room:B202:status', 'booked');
    console.log('Leak check — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));
    const leakKs = (await freshDb0.info('keyspace')).split('&#92;r&#92;n').filter((l) =&gt; l.startsWith('db'));
    console.log('Keyspace during leak:', leakKs.join(' | '));

    await shared.select(0);
    await shared.flushall();
    await shared.set('report:daily:2026-12-06', 'ok', 'EX', 3600);
    await shared.set('room:B202:status', 'booked', 'EX', 3600);
    console.log('Fixed (db0 prefix) — freshDb0 GET room:B202:status:', await freshDb0.get('room:B202:status'));

    console.log('&#92;n=== Part B: COPY, RENAMENX, RENAME preserve TTL ===');
    await shared.set('session:lab:101', '{"student":"SE18042"}', 'EX', 600);
    await shared.set('session:lab:102', '{"student":"SE18099"}', 'EX', 900);

    const copyOk = await shared.call('COPY', 'session:lab:101', 'session:lab:101:bak');
    const renameNxBlocked = await shared.renamenx('session:lab:101', 'session:lab:102');
    const renameOk = await shared.rename('session:lab:101', 'session:lab:101:moved');

    console.log(&#96;COPY -&gt; &#36;{copyOk}, backup TTL=&#36;{await shared.ttl('session:lab:101:bak')}s&#96;);
    console.log(&#96;RENAMENX onto existing key -&gt; &#36;{renameNxBlocked} (refused overwrite)&#96;);
    console.log(&#96;RENAME -&gt; &#36;{renameOk}, moved TTL=&#36;{await shared.ttl('session:lab:101:moved')}s&#96;);

    console.log('&#92;n=== Part C: DUMP / RESTORE across servers &amp; CRC64 check ===');
    const dumpBuf = await shared.callBuffer('DUMP', 'session:lab:101:moved');
    const pttl = await shared.pttl('session:lab:101:moved');
    console.log(&#96;DUMP payload: &#36;{dumpBuf.length} bytes, source PTTL=&#36;{pttl} ms&#96;);

    const restoreOk = await target.call('RESTORE', 'session:lab:101:moved', Math.max(pttl, 1000), dumpBuf, 'REPLACE');
    console.log(&#96;Target RESTORE -&gt; &#36;{restoreOk}, value=&#36;{await target.get('session:lab:101:moved')}, TTL=&#36;{await target.ttl('session:lab:101:moved')}s&#96;);

    const corrupted = Buffer.from(dumpBuf);
    corrupted[corrupted.length - 1] ^= 0xff;
    try {
      await target.call('RESTORE', 'session:lab:corrupted', 60_000, corrupted, 'REPLACE');
    } catch (err) {
      console.log('Corrupted RESTORE rejected:', err.message);
    }

    console.log('&#92;n=== Part D: Atomic MIGRATE COPY REPLACE ===');
    try {
      const migRes = await shared.call('MIGRATE', MIGRATE_HOST, MIGRATE_PORT, 'session:lab:102', 0, 5000, 'COPY', 'REPLACE');
      console.log(&#96;MIGRATE -&gt; &#36;{migRes}, target GET=&#36;{await target.get('session:lab:102')}, target TTL=&#36;{await target.ttl('session:lab:102')}s&#96;);
    } catch (err) {
      throw new Error(&#96;MIGRATE failed (&#36;{err.message}). On Docker, attach both containers to lab-net and run with MIGRATE_HOST=lab-redis-2 MIGRATE_PORT=6379&#96;);
    }
  } finally {
    await Promise.allSettled([shared.quit(), freshDb0.quit(), target.quit()]);
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<p><strong>6. Lời giải Nhiệm vụ 6 — <code>06-keyspace-forensics.mjs</code></strong> (lấy mẫu O(1) an toàn cho production + đo chính xác <code>MEMORY USAGE</code> + <code>--bigkeys</code> &amp; <code>--memkeys</code> dựng trên <code>SCAN</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lời giải: 06-keyspace-forensics.mjs</span>
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function seedMysteryInstance(redis) {
  await redis.flushdb();
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= 500; i++) {
    pipe.set(&#96;cache:v2:room:R&#36;{i}:status&#96;, 'available', 'EX', 600);
  }
  pipe.set('stats:rooms:active', '42');
  pipe.set('stats:requests:total', '100000');
  pipe.set('cache:v2:export:full-semester', 'X'.repeat(1_500_000), 'EX', 3600);
  for (let i = 1; i &lt;= 40; i++) {
    pipe.hset('room:A101:schedule', &#96;slot:&#36;{i}&#96;, &#96;SE180&#36;{i}&#96;);
  }
  await pipe.exec();

  const BATCH = 5000;
  for (let start = 0; start &lt; 50_000; start += BATCH) {
    const members = [];
    for (let i = start; i &lt; start + BATCH; i++) members.push(&#96;SE&#36;{180000 + i}&#96;);
    await redis.sadd('labflow:audit:all-student-ids', ...members);
  }
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await seedMysteryInstance(redis);

    console.log('=== Part A: DBSIZE &amp; O(1) RANDOMKEY sampling ===');
    console.log('DBSIZE:', await redis.dbsize());
    for (let i = 1; i &lt;= 5; i++) {
      const k = await redis.randomkey();
      const t = await redis.type(k);
      console.log(&#96;Sample #&#36;{i}: &#36;{k} (type=&#36;{t})&#96;);
    }

    console.log('&#92;n=== Part B: OBJECT introspection &amp; exact MEMORY USAGE ===');
    const inspectKeys = [
      'stats:rooms:active',
      'stats:requests:total',
      'cache:v2:room:R1:status',
      'cache:v2:export:full-semester',
      'room:A101:schedule',
      'labflow:audit:all-student-ids',
    ];
    for (const k of inspectKeys) {
      const type = await redis.type(k);
      const enc = await redis.call('OBJECT', 'ENCODING', k);
      const ref = await redis.call('OBJECT', 'REFCOUNT', k);
      const bytes = await redis.call('MEMORY', 'USAGE', k, 'SAMPLES', 0);
      console.log(&#96;&#36;{k.padEnd(32)} type=&#36;{type.padEnd(6)} encoding=&#36;{String(enc).padEnd(9)} refcount=&#36;{String(ref).padEnd(10)} bytes=&#36;{bytes}&#96;);
    }

    await sleep(1100);
    const idleSec = await redis.call('OBJECT', 'IDLETIME', 'room:A101:schedule');
    console.log(&#96;OBJECT IDLETIME room:A101:schedule after 1.1s: &#36;{idleSec}s&#96;);

    console.log('&#92;n=== Part C: redis-cli --bigkeys (summary) ===');
    const bigRaw = execFileSync('redis-cli', ['-p', String(PORT), '--bigkeys'], { encoding: 'utf8' });
    const bigSummary = bigRaw.slice(bigRaw.indexOf('-------- summary -------')).trim();
    console.log(bigSummary);

    console.log('&#92;n=== Part D: redis-cli --memkeys (summary) ===');
    const memRaw = execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' });
    const memSummary = memRaw.slice(memRaw.indexOf('-------- summary -------')).trim();
    console.log(memSummary);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Chứng minh bản sao không tự làm hết hạn khoá (không phụ thuộc cuộc đua thời gian):</strong> Bật một máy chính thử nghiệm cho phép lệnh debug trên loopback (<code>docker run -d --name lab-primary --network lab-net -p 127.0.0.1:6381:6379 redis:7.4-alpine redis-server --enable-debug-command local</code>) và gắn <code>lab-redis-2</code> (trên mạng <code>lab-net</code>) làm bản sao bằng <code>REPLICAOF lab-primary 6379</code>. Trên <code>lab-primary</code>, tạm dừng hết hạn chủ động bằng <code>docker exec lab-primary redis-cli DEBUG SET-ACTIVE-EXPIRE 0</code> (hoặc hạ <code>CONFIG SET hz 1</code> trên lô khoá lớn), nạp 10 khoá <code>test:1..10</code> với <code>EX 2</code> rồi chờ 3 giây. Lúc này gọi <code>GET test:1</code>, <code>DBSIZE</code> và <code>INFO stats | grep expired_keys</code> trên <strong>bản sao</strong> — không hề có cuộc đua thời gian vì máy chính chưa hề quét xoá! Cuối cùng gọi <code>GET test:1</code> (hoặc bật lại <code>DEBUG SET-ACTIVE-EXPIRE 1</code>) trên máy chính rồi kiểm lại bản sao. <strong>Đạt khi:</strong> sau 3 giây, <code>GET test:1</code> trên bản sao trả <code>(nil)</code> trong khi <code>DBSIZE</code> của bản sao vẫn bằng <code>10</code> (khác 0) và <code>expired_keys</code> bằng <code>0</code>; chỉ sau khi máy chính kích hoạt hết hạn lười/chủ động và nhân bản lệnh <code>DEL</code> xuống thì <code>DBSIZE</code> trên bản sao mới giảm (còn <code>expired_keys</code> của bản sao vẫn giữ <code>0</code>).</li>
  <li><strong>Nâng phiên bản cấu trúc cache không downtime:</strong> Mở rộng <code>01-keyspace-audit.mjs</code> để LabFlow nâng <code>CACHE_VERSION</code> từ <code>v2</code> lên <code>v3</code> (đổi hình dạng JSON từ <code>{status, seats}</code> sang <code>{status, seats, building}</code>) trong khi các khoá <code>v2</code> cũ vẫn đang nằm trong Redis với TTL. <strong>Đạt khi:</strong> lượt đọc mới tự đổ vào <code>cache:v3:…</code> không hề văng lỗi lệch JSON, không cần chạy script <code>SCAN</code>/<code>DEL</code> tay, và khoá <code>v2</code> cũ tự biến mất theo TTL.</li>
  <li><strong>Viết báo cáo RAM theo tiền tố bằng <code>SCAN</code> + <code>MEMORY USAGE</code>:</strong> Viết một script Node quét không gian khoá bí ẩn của <code>06-keyspace-forensics.mjs</code> (dùng <code>SCAN COUNT 200</code> + <code>pipeline()</code> gọi <code>MEMORY USAGE</code>), gom tổng số byte theo hai phân đoạn dấu hai chấm đầu tiên (vd <code>cache:v2</code>, <code>labflow:audit</code>, <code>room:A101</code>), rồi in top 3 tiền tố ngốn RAM nhất. <strong>Đạt khi:</strong> báo cáo chạy hoàn toàn không dùng <code>KEYS *</code> và xếp <code>labflow:audit</code> (~2,78 MB) hạng 1, <code>cache:v2</code> (~1,54 MB) hạng 2.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Từng nhiệm vụ trong lab này tương ứng thẳng với các ticket hằng ngày khi đi thực tập OJT hoặc làm backend junior: viết tài liệu quy ước tên khoá Redis trước khi ra mắt dịch vụ mới, điều tra ticket "RAM Redis tăng 10% mỗi tuần không rõ lý do", thay thế các script admin chạy <code>KEYS *</code> / <code>DEL</code> gây sập dịch vụ, quyết định xem có nên dùng keyspace notifications cho hết hạn đơn hàng/giữ chỗ không, và soi nhanh một VPS đang chạm trần RAM lúc nửa đêm.</p>
<ul>
  <li><strong>Câu hỏi phỏng vấn 1 — "RAM Redis của mình cứ leo dần mỗi ngày dù mọi phiên đăng nhập đều tạo với <code>EX 1800</code>. Bạn kiểm tra và sửa thế nào?"</strong><br>
  <em>Trả lời mẫu:</em> Đầu tiên xem <code>INFO keyspace</code> và so <code>keys</code> với <code>expires</code> — nếu <code>keys</code> tăng mà <code>expires</code> tụt lại nghĩa là khoá đang bị mất TTL. Tiếp theo rà mọi đường ghi xem có lệnh <code>SET</code> trơn hay <code>GETSET</code> khi làm mới phiên không (xoá TTL về <code>-1</code>), rồi sửa thành <code>SET … EX 1800</code> (cửa sổ trượt), <code>SET … KEEPTTL</code>, hoặc <code>EXPIRE … 1800 GT</code>. Sau đó chạy <code>redis-cli --memkeys</code> xem có khoá sinh từ đầu vào người dùng thiếu TTL hay không.</li>
  <li><strong>Câu hỏi phỏng vấn 2 — "Vì sao không được dùng <code>KEYS 'cache:*'</code> nối vào <code>DEL</code> để xoá sạch một nhánh cache, và ba cách tốt hơn là gì?"</strong><br>
  <em>Trả lời mẫu:</em> Cả <code>KEYS</code> lẫn <code>DEL</code> (trên tập hợp lớn) đều là lệnh chặn <code>O(N)</code> chạy ngay trên luồng duy nhất của Redis — nối đuôi nhau sẽ làm đứng hình mọi client và healthcheck hai lần liên tiếp. Xếp từ tốt nhất tới chấp nhận được: (1) đặt TTL ngay từ đường ghi; (2) đánh phiên bản tiền tố (<code>cache:v2:</code> &rarr; <code>cache:v3:</code>) để khoá cũ bị bỏ qua tức thì và tự hết hạn; (3) nếu bắt buộc xoá tay một lần thì dùng vòng lặp <code>SCAN</code> (chỉ dừng ở con trỏ <code>"0"</code>, không dừng ở mẻ rỗng) đẩy sang <code>UNLINK</code> theo mẻ, đồng thời bật cả bốn cờ <code>lazyfree-lazy-*</code>.</li>
  <li><strong>Câu hỏi phỏng vấn 3 — "Có thể nhả tồn kho hoặc huỷ đơn hàng chỉ dựa vào sự kiện <code>__keyevent@0__:expired</code> của Keyspace Notifications không?"</strong><br>
  <em>Trả lời mẫu:</em> Không — đứng một mình thì không an toàn. Thứ nhất, sự kiện <code>expired</code> nổ vào lúc xoá vật lý (lười + lấy mẫu chủ động), nên có thể tới muộn nhiều giây sau mốc TTL. Thứ hai, thông báo đi qua Pub/Sub (nhiều-nhất-một-lần): nếu worker khởi động lại lúc deploy hoặc bị ngắt do đọc chậm, mọi sự kiện phát ra trong lúc đó mất vĩnh viễn không phát lại được. Phải coi thông báo chỉ là <em>gợi ý nhanh</em> đứng trước một vòng quét <code>SCAN</code>/CSDL định kỳ, hoặc dùng sorted set hẹn giờ (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Chương 4</a>) hay Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Chương 8</a>) khi không được phép bỏ lỡ.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Key-as-schema (Tên khoá là lược đồ)</span><span class="v">Redis không có bảng hay migration; tiền tố dấu hai chấm mã hoá chủ sở hữu, tính vứt-được, phiên bản và hình dạng dữ liệu.</span></div>
  <div class="kv"><span class="k">KEEPTTL / EXPIRE GT (Giữ hạn / Gia hạn có điều kiện)</span><span class="v">Tuỳ chọn giúp <code>SET</code> không xoá mất TTL và <code>EXPIRE</code> chỉ kéo dài thêm phiên chứ không bao giờ rút ngắn.</span></div>
  <div class="kv"><span class="k">Lazy vs Active Expiration (Hết hạn lười &amp; chủ động)</span><span class="v">Khoá hết hạn bị xoá khi có người đọc (lười) hoặc qua vòng lấy mẫu xác suất 10 lần/giây (chủ động) — không bao giờ đúng từng mili giây.</span></div>
  <div class="kv"><span class="k">HEXPIRE / listpackex (TTL theo trường hash)</span><span class="v">Lệnh đặt TTL cho từng trường hash từ Redis 7.4 và mã hoá nội bộ đi kèm, tránh tốn chi phí mỗi món một khoá.</span></div>
  <div class="kv"><span class="k">SCAN cursor (Con trỏ quét)</span><span class="v">Vị trí 64 bit mờ trong bảng băm; luôn giữ ở dạng chuỗi và chỉ dừng khi nó trả về <code>"0"</code>, không bao giờ dừng vì mẻ rỗng.</span></div>
  <div class="kv"><span class="k">UNLINK &amp; lazyfree-* (Gỡ liên kết &amp; giải phóng nền)</span><span class="v">Gỡ khoá khỏi bảng băm ngay trên luồng chính rồi giao phần giải phóng bộ nhớ tập hợp lớn cho luồng nền.</span></div>
  <div class="kv"><span class="k">Keyspace Notifications (Thông báo không gian khoá)</span><span class="v">Sự kiện Pub/Sub (<code>__keyspace@db__</code> / <code>__keyevent@db__</code>) bật bằng cờ tối thiểu như <code>Ex</code>; giao nhiều-nhất-một-lần và tới muộn theo thiết kế.</span></div>
  <div class="kv"><span class="k">DUMP / RESTORE (Tuần tự hoá &amp; kiểm tổng CRC64)</span><span class="v">Đóng gói một khoá theo định dạng RDB kèm phiên bản và mã kiểm lỗi CRC64 để chuyển an toàn giữa hai máy chủ Redis.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mã hoá tính vứt-được (<code>cache:</code> so với <code>session:</code>), số phiên bản (<code>v2</code>) và hình dạng (<code>:json</code> so với <code>:meta</code>) ngay trong tên khoá; luôn băm đầu vào người dùng không giới hạn và đặt TTL.</li>
  <li><code>SET</code> trơn và <code>GETSET</code> xoá sạch TTL (dùng <code>KEEPTTL</code>, <code>EX</code>, <code>EXPIRE GT</code> hoặc <code>EXAT</code>); hết hạn chủ động xả khoá theo nhiều nhịp; Redis 7.4 <code>HEXPIRE</code> giúp từng trường hash hết hạn gọn gàng.</li>
  <li>Không bao giờ dừng vòng lặp <code>SCAN</code> ở mẻ rỗng — chỉ dừng khi <code>cursor === '0'</code>; lấy <code>UNLINK</code> làm mặc định, bật đủ cả bốn cờ <code>lazyfree-lazy-*</code>, và khoá <code>FLUSHDB ASYNC</code> bằng ACL (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Chương 10</a>).</li>
  <li>Đặt cờ <code>notify-keyspace-events</code> tối thiểu (vd <code>Ex</code>, tuyệt đối không <code>KEA</code>) và luôn ghép gợi ý Pub/Sub với vòng quét dự phòng.</li>
  <li>Tránh cơ sở dữ liệu đánh số (<code>SELECT</code> làm rò trạng thái kết nối và hỏng trên Cluster); dùng tiền tố trên <code>db0</code>, <code>COPY</code>/<code>RENAME</code>/<code>DUMP</code>/<code>RESTORE</code> để chuyển khoá an toàn, và <code>OBJECT</code>/<code>--bigkeys</code>/<code>--memkeys</code> để điều tra RAM trên production.</li>
  <li>Đọc nối tiếp bên khoá Node.js: <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 — Cache-aside và TTL</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 — Hoá đơn RAM của cách bố trí khoá</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-5-pubsub-streams">Node.js 12.5 — Pub/Sub và Streams</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 — Những lệnh làm đứng hình trên production</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu lệnh chính thức của Redis</span><span class="lc-sub">Tra cứu đầy đủ cú pháp, độ phức tạp và mã trả về của EXPIRE/HEXPIRE, SCAN/HSCAN, UNLINK, COPY, DUMP/RESTORE, MIGRATE, OBJECT và MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn không gian khoá và kiểu dữ liệu Redis</span><span class="lc-sub">Tài liệu gốc về quy ước dấu hai chấm, giới hạn độ dài khoá, cơ chế hết hạn và thông báo không gian khoá.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức của thư viện ioredis</span><span class="lc-sub">Cách dùng pipeline(), duplicate() cho Pub/Sub, call() cho lệnh Redis 7.4+ và callBuffer() cho DUMP/RESTORE nhị phân.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tra cứu node:crypto (băm SHA-256 khoá tìm kiếm), xử lý Buffer và child_process.execFileSync.</span></span>
</a>
</div>
`,
};
