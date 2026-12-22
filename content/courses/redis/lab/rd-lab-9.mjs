/**
 * redis — 🧪 Lab 9 — LabFlow Redis memory, eviction, RDB/AOF & disaster restore / 🧪 Lab 9 — Bộ nhớ, đẩy khoá, RDB/AOF và khôi phục Redis cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-9.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-9/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 9 — LabFlow Redis memory, eviction, RDB/AOF & disaster restore|||🧪 Lab 9 — Bộ nhớ, đẩy khoá, RDB/AOF và khôi phục Redis cho LabFlow",
  slug: "rd-lab-9",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán bộ nhớ và lưu lâu dài Chương 9 trên Redis thật và ioredis cho LabFlow trên VPS 6 GB: soi 4 chỉ số bộ nhớ cùng chi phí phụ và bắt thủ phạm theo byte bằng --memkeys, tái hiện 3 bẫy đẩy khoá (OOM bất đối xứng, volatile-* thoái hoá, allkeys-lru xoá nhầm lock/queue) và bảo vệ bằng volatile-lfu + kỷ luật TTL, đo BGSAVE fork/CoW và cứu MISCONF đúng quy trình, mổ xẻ AOF nhiều phần (EXPIRE thành PEXPIREAT) cùng benchmark appendfsync, nén BGREWRITEAOF và sửa AOF bằng redis-check-aof --fix trên bản sao, diễn tập sao lưu LASTSAVE + redis-check-rdb và khôi phục 5 bước sau FLUSHALL, rồi kiểm toán 4 lỗi ẩn trong một sự cố 2 giờ sáng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Hands-on Lab · Memory, Eviction &amp; Persistence</span>
<h2>Keep LabFlow Redis alive on a 6 GB VPS: memory forensics, eviction discipline, RDB/AOF, and disaster restore</h2>
<p class="lead">Run six hands-on production drills on real Redis and ioredis: diagnose where RAM really goes, prevent silent eviction of locks and queues, measure BGSAVE fork/CoW and fix MISCONF properly, dissect and compact multi-part AOF logs, execute a verified backup and 5-step disaster restore after FLUSHALL, and pass a 2 AM incident audit.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-6">Lab 6</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-7">Lab 7</a>, and <a href="/courses/redis/learn?lessonSlug=rd-lab-8">Lab 8</a>, your team runs <strong>LabFlow</strong> (the SWP391 campus lab booking, IoT lending, and job-queue backend) on a single 6 GB RAM VPS behind Cloudflare and nginx via Docker Compose — sharing RAM and disk with Next.js, Express, and PostgreSQL, just like <code>cuongthai.com</code>. That exact VPS architecture has already seen two real production scares: containers killed by the Linux OOM killer (<code>Exited (137)</code>) when RAM spiked, and the VPS disk dropping to 1.8 GB during a Next.js build, causing a deploy to fail with <code>no space left on device</code> (18/08/2026). Now Ops opens six urgent tickets on your Redis instance (budgeted 1,024 MB of the 6 GB VPS):</p>
<ul>
  <li><strong>Mystery RAM growth &amp; wrong culprit:</strong> Monitoring only plots <code>used_memory</code> and set <code>maxmemory</code> to 95% of budget; someone ran <code>--bigkeys</code> and blamed a harmless 600-field counter hash while missing a 200+ KB report hash (<a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">Lesson 9.1</a>).</li>
  <li><strong>Half-broken site &amp; vanishing locks/queues:</strong> Under load, writes throw <code>OOM</code> while reads keep working; switching to <code>volatile-lru</code> still threw <code>OOM</code> because no keys had TTLs; switching to <code>allkeys-lru</code> stopped the errors but silently deleted active room locks and email queues (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Lesson 9.2</a>).</li>
  <li><strong>MISCONF at 3 AM &amp; dangerous band-aid:</strong> A deploy left the Redis data directory read-only; <code>BGSAVE</code> failed, writes threw <code>MISCONF</code>, and an on-call dev ran <code>CONFIG SET stop-writes-on-bgsave-error no</code> to quiet the alert — leaving Redis taking writes with zero backups on disk (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Lesson 9.3</a>).</li>
  <li><strong>Slow writes &amp; bloated AOF:</strong> Someone enabled <code>appendfsync always</code> (crushing throughput by more than 10&times;) and disabled automatic AOF rewrite, letting 5,000 <code>INCR</code> commands bloat disk for a single integer (<a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Lesson 9.4</a>).</li>
  <li><strong>Vanishing config &amp; empty restore:</strong> Someone turned on AOF via <code>CONFIG SET</code> without <code>CONFIG REWRITE</code> (reverted on reboot); then after an accidental <code>FLUSHALL</code>, copying <code>dump.rdb</code> back into place still booted with <code>DBSIZE = 0</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">Lesson 9.5</a>).</li>
  <li><strong>2 AM incident PR audit:</strong> Four subtle memory and persistence bugs are hiding inside the VPS Redis rollout script — none of them throw errors at boot, and all four only bite under load or crash.</li>
</ul>

<div class="note-ct">
  <p><strong>Everyday mental model for Chapter 9:</strong> Think of Redis as a <strong>kitchen fridge next to the stove</strong> — super fast to grab from, small capacity, and everything spoils if power fails. <strong>Eviction</strong> is cleaning the fridge when full: <code>noeviction</code> locks the door against putting new dishes in while still letting you take food out; <code>volatile-*</code> only throws away boxes that have an expiry sticker (TTL); <code>allkeys-lru</code> on a shared fridge throws away your medicine box sitting quietly in the corner! <strong>RDB</strong> is taking a photo of the whole fridge every few minutes, where <strong>fork + Copy-on-Write</strong> photocopies only the shelves you rearrange during the photo shoot. <strong>AOF</strong> is a ledger writing down every single item put in or taken out, and <strong>BGREWRITEAOF</strong> rewrites that fat ledger into a clean one-page inventory.</p>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">6 GB VPS Host</span><span class="lz-v">Linux kernel (vm.overcommit_memory=1, THP=never) + disk space + Docker Compose sharing RAM across Next.js, Express, PostgreSQL, and Redis</span></div>
  <div class="lz-layer"><span class="lz-k">Redis RAM Budget (1,024 MB)</span><span class="lz-v">maxmemory set at 60–70% (~665 MB) + 30–40% fork/CoW headroom so BGSAVE or BGREWRITEAOF never triggers Linux OOM killer (exit 137)</span></div>
  <div class="lz-layer"><span class="lz-k">Eviction &amp; TTL Gate</span><span class="lz-v">Separate cache vs data instances, OR volatile-lfu with strict TTL discipline (TTL only on labflow:cache:*, never on labflow:lock:* or labflow:queue:*)</span></div>
  <div class="lz-layer"><span class="lz-k">Persistence Posture 4</span><span class="lz-v">AOF (appendfsync everysec, RPO &le; 1s) + RDB snapshots (fast verified backups via LASTSAVE poll + redis-check-rdb) persisted with CONFIG REWRITE</span></div>
</div>

<p><strong>Estimated time:</strong> 85–115 minutes. This lab drills all five lessons of Chapter 9: <a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">9.1 Where memory really goes</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">9.2 maxmemory and eight eviction policies</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">9.3 RDB snapshots, fork and CoW</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">9.4 AOF write log</a>, and <a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">9.5 Persistence postures and restore</a> (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 memory structures</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Redis ops</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-7-3-page-fault">OS 7.3 fork &amp; CoW</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-2-swap">OS 8.2 swap &amp; thrashing</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS 8.4 exit 137 OOM kill</a>, and <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 volumes</a>; hardening and ACLs come in <a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Chapter 10</a>, replication in <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Chapter 11</a>, and full incident triage in <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Chapter 12</a>).</p>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li><strong>I can audit Redis memory without guessing:</strong> distinguish <code>used_memory</code>, <code>used_memory_rss</code>, <code>used_memory_dataset</code>, and <code>used_memory_peak</code>; read overhead in <code>MEMORY STATS</code>; catch byte-heavy culprits with <code>--memkeys</code> instead of <code>--bigkeys</code>; classify fragmentation (especially <code>&lt; 1.0</code> swap emergency); and size <code>maxmemory</code> at 60–70% of RAM budget for fork/CoW headroom.</li>
  <li><strong>I can choose and enforce safe eviction policies:</strong> reproduce <code>noeviction</code> write/read asymmetry, <code>volatile-*</code> silent degradation, and <code>allkeys-lru</code> blind deletion; inspect <code>OBJECT IDLETIME</code> and logarithmic <code>OBJECT FREQ</code>; protect hot cache against bot scans with LFU; and audit TTL discipline with <code>SCAN</code>.</li>
  <li><strong>I can diagnose RDB fork/CoW and fix MISCONF cleanly:</strong> measure <code>BGSAVE</code> fork time and RSS behavior, explain why <code>vm.overcommit_memory=1</code> and <code>THP=never</code> belong on the Linux host, and recover from <code>MISCONF</code> by fixing root disk/permission causes instead of disabling <code>stop-writes-on-bgsave-error</code>.</li>
  <li><strong>I can operate and repair multi-part AOF logs:</strong> read raw RESP in <code>appendonlydir/*.incr.aof</code> (verifying <code>EXPIRE</code> &rarr; <code>PEXPIREAT</code>), benchmark <code>appendfsync</code> modes (<code>everysec</code> vs <code>always</code> vs <code>no</code>), compact bloated logs with <code>BGREWRITEAOF</code>, and safely repair a truncated AOF copy with <code>redis-check-aof --fix</code>.</li>
  <li><strong>I can back up, verify, and restore Redis after a disaster:</strong> persist runtime changes with <code>CONFIG REWRITE</code>, poll <code>LASTSAVE</code> + verify backups with <code>redis-check-rdb</code>, and execute the full 5-step RDB restore procedure that avoids AOF overriding your backup.</li>
</ul>

<div class="callout ok">
  <p><strong>Done when (whole lab):</strong></p>
  <ul>
    <li>All six buggy scripts reproduce their real failures (<code>--bigkeys</code> wrong hash, OOM + blind lock deletion, <code>MISCONF</code> + broken band-aid, <code>always</code> slowdown + bloated AOF, <code>DBSIZE=0</code> broken restore, and <code>AUDIT RESULT: 0/4 passed</code>).</li>
    <li>All six fixed scripts pass every invariant (<code>--memkeys</code> catches <code>labflow:heavy_report</code>, <code>lockAlive=1</code> / <code>queueAlive=1</code> / <code>hotCacheAlive=1</code>, <code>MISCONF</code> recovered with <code>stop-writes-on-bgsave-error=yes</code>, <code>PEXPIREAT</code> verified + <code>BGREWRITEAOF</code> compaction + valid <code>redis-check-aof --fix</code>, <code>DBSIZE=20</code> surviving full 5-step restore + reboot, and <code>AUDIT RESULT: 4/4 passed</code>).</li>
  </ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22+ (runs <code>.mjs</code> natively), <code>ioredis</code> installed, and Redis 7.4+ (<code>redis-server</code>, <code>redis-cli</code>, <code>redis-benchmark</code>, <code>redis-check-rdb</code>, <code>redis-check-aof</code>). All outputs in this lab were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — absolute byte counts, millisecond timings, and req/s on your machine will differ.</p>
<p><strong>Port &amp; temp-server helper note:</strong> Tasks 1 and 2 connect to an external Redis via <code>REDIS_PORT</code> (default <code>6379</code>; we strongly recommend port <code>6391</code> on a disposable instance). Tasks 3 and 4 (plus <code>05-restore-buggy.mjs</code>) import <code>batRedisTam(port, extraArgs)</code> from the shared helper <code>cong-cu/redis-tam.mjs</code> (written by the 📦 block below): it spawns an isolated temporary <code>redis-server</code> on <code>127.0.0.1:&lt;port&gt;</code> with any extra flags (for example <code>['--dir', WORK, '--appendonly', 'yes']</code>) and returns <code>{ port, tat }</code> so you can call <code>await srv.tat()</code> in <code>finally</code> to stop it cleanly. Tasks 5 (<code>05-restore-fixed.mjs</code>) and 6 (<code>06-incident-audit.mjs</code>) include built-in <code>startWithConf</code>/<code>stopProc</code> helpers so they can boot and restart against a temporary <code>redis.conf</code> file without ever touching your main Redis.</p>

<div class="callout danger">
  <p><strong>WARNING — Use a disposable Redis for Tasks 1 &amp; 2 ONLY!</strong> All four Task 1–2 scripts (<code>01-*</code>, <code>02-*</code>) call <code>FLUSHDB</code> at startup and in <code>finally</code>, and Task 2 also changes <code>maxmemory</code> (<code>3mb</code> &rarr; <code>0</code>) and <code>maxmemory-policy</code> (<code>noeviction</code>). <strong>Never point them at a Redis server that holds data or config from Labs 1–8 or any real project.</strong> Always spin up a throwaway instance on a dedicated port (for example <code>redis-server --port 6391 --save "" --appendonly no</code> or a fresh <code>lab9-redis</code> Docker container on port <code>6391</code>) and pass <code>REDIS_PORT=6391</code>.</p>
</div>

<pre><code class="language-bash"># Option A — Disposable Debian Docker container for Tasks 1 &amp; 2 (redis:7 uses jemalloc; redis:7-alpine uses libc!)
docker run -d --name lab9-redis -p 127.0.0.1:6391:6379 redis:7

# Option B — Disposable native Redis (also required for Tasks 3–6 which spawn local temp redis-server + redis-check-*)
# macOS: brew install redis   |   Ubuntu/WSL: sudo apt install redis-server redis-tools
redis-server --port 6391 --save "" --appendonly no --daemonize yes
redis-cli -p 6391 PING
redis-server --version
node -v</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-redis-ch9/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-9 starter kit (11 starter files + 1 shared helper)
mkdir -p lab-redis-ch9 &amp;&amp; cd lab-redis-ch9
mkdir -p chay/rd-lab-9/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-redis-ch9",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "5.11.1"
  }
}
EOF

cat &gt; cong-cu/redis-tam.mjs &lt;&lt;'EOF'
// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(18610);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === 'EPERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (EPERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs
// Tinh huong hong: chi nhin used_memory, dung --bigkeys de tim "ke an RAM",
// va dat maxmemory = 95% RAM may chu (bo qua chi phi phu, dinh used_memory_peak va fork/CoW).
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const map = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#') || !line.includes(':')) continue;
    const idx = line.indexOf(':');
    map[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return map;
}

const redis = new Redis({ host: HOST, port: PORT });

try {
  await redis.flushdb();

  // 1) Tao 3.000 khoa chuoi ti hon (chi 8 byte gia tri) -&gt; chi phi phu dict + header rat lon
  const p1 = redis.pipeline();
  for (let i = 0; i &lt; 3000; i++) {
    p1.set(&#96;labflow:ping:&#36;{i}&#96;, '12345678');
  }
  await p1.exec();

  // 2) Tao 2 hash tuong phan:
  //    - labflow:tiny_fields: 600 truong, moi truong la so nguyen nho (nhieu phan tu, it byte)
  //    - labflow:heavy_report: chi 40 truong, nhung moi truong 4 KB (~160 KB tong, it phan tu, nhieu byte!)
  const p2 = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) p2.hset('labflow:tiny_fields', &#96;f&#36;{i}&#96;, String(i));
  const chunk4k = 'X'.repeat(4096);
  for (let i = 0; i &lt; 40; i++) p2.hset('labflow:heavy_report', &#96;sec_&#36;{i}&#96;, chunk4k);
  await p2.exec();

  // 3) Kiem tra ngay tho: chi doc used_memory + chay --bigkeys
  const info = parseInfo(await redis.info('memory'));
  console.log('=== [BUGGY] NAIVE MEMORY CHECK ===');
  console.log(&#96;used_memory_human: &#36;{info.used_memory_human}&#96;);
  console.log(&#96;Naive maxmemory plan (95% of 1024 MB budget): &#36;{Math.round(1024 * 0.95)} MB  &lt;-- NO FORK/CoW HEADROOM!&#96;);

  const bigkeysRaw = execFileSync('redis-cli', ['-h', HOST, '-p', String(PORT), '--bigkeys'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const biggestHashLine = bigkeysRaw.split('&#92;n').find((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash found '));
  console.log(&#96;--bigkeys winner (hash): &#36;{biggestHashLine ? biggestHashLine.trim() : 'none'}&#96;);

  const tinyBytes = await redis.call('MEMORY', 'USAGE', 'labflow:tiny_fields', 'SAMPLES', '0');
  const heavyBytes = await redis.call('MEMORY', 'USAGE', 'labflow:heavy_report', 'SAMPLES', '0');
  console.log(&#96;Actual bytes -&gt; tiny_fields=&#36;{tinyBytes} B vs heavy_report=&#36;{heavyBytes} B&#96;);
  console.log('BUG: --bigkeys ranked by FIELD COUNT (600 &gt; 40) and missed the 160+ KB heavy_report hash!');
} finally {
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs
// Khung khoi dau cho Nhiệm vụ 1 — Dien cac cho TODO de phan tich bo nho chuan production.
// CANH BAO: Script goi flushdb() -&gt; CHI chay tren Redis dung mot lan (vi du REDIS_PORT=6391)!
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const map = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#') || !line.includes(':')) continue;
    const idx = line.indexOf(':');
    map[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return map;
}

function parseMemoryStats(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

// TODO 1: Viet ham classifyFragmentation(ratio, isColdOrJustFlushed)
// - Neu isColdOrJustFlushed === true -&gt; tra 'IGNORE_COLD'
// - Neu ratio &lt; 1.0 -&gt; tra 'SWAP_EMERGENCY'
// - Neu ratio &gt; 1.5 -&gt; tra 'HIGH_FRAGMENTATION'
// - Nguoc lai -&gt; tra 'HEALTHY'
function classifyFragmentation(ratio, isColdOrJustFlushed = false) {
  // TODO: implement
  return 'UNKNOWN';
}

// TODO 2: Viet ham planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 })
// - Tinh maxmemoryMb = Math.floor(hostRedisBudgetMb * maxmemoryRatio)
// - Tinh forkHeadroomMb = Math.ceil(peakMb * 0.5) (du phong CoW 50% cua dinh)
// - Tinh requiredMb = peakMb + forkHeadroomMb
// - safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb
// - Tra ve { maxmemoryMb, forkHeadroomMb, requiredMb, safe }
function planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 }) {
  // TODO: implement
  return { maxmemoryMb: 0, forkHeadroomMb: 0, requiredMb: 0, safe: false };
}

const redis = new Redis({ host: HOST, port: PORT });

try {
  await redis.flushdb();

  // Tao lai cung tap du lieu voi ban buggy
  const p1 = redis.pipeline();
  for (let i = 0; i &lt; 3000; i++) p1.set(&#96;labflow:ping:&#36;{i}&#96;, '12345678');
  await p1.exec();

  const p2 = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) p2.hset('labflow:tiny_fields', &#96;f&#36;{i}&#96;, String(i));
  const chunk4k = 'X'.repeat(4096);
  for (let i = 0; i &lt; 40; i++) p2.hset('labflow:heavy_report', &#96;sec_&#36;{i}&#96;, chunk4k);
  await p2.exec();

  // TODO 3: Doc 4 con so tu INFO memory + chi phi phu tu MEMORY STATS + MEMORY DOCTOR
  // Goi y: const mem = parseInfo(await redis.info('memory'));
  //        const stats = parseMemoryStats(await redis.call('MEMORY', 'STATS'));
  console.log('=== [FIXED] 4 MEMORY NUMBERS (INFO memory) ===');
  console.log('TODO 3: in used_memory, used_memory_rss, used_memory_dataset, used_memory_peak, mem_fragmentation_ratio, mem_allocator');

  console.log('=== OVERHEAD BREAKDOWN (MEMORY STATS) ===');
  console.log('TODO 3: in keys.count, keys.bytes-per-key, overhead.total, dataset.bytes, dataset.percentage, clients.normal, replication.backlog, aof.buffer');

  // TODO 4: Chay redis-cli --memkeys --memkeys-samples 0 bang execFileSync de tim thu pham theo BYTE (heavy_report)
  console.log('=== BYTE-RANKED CULPRIT (--memkeys) ===');
  console.log('TODO 4: in dong "Biggest ... hash found ..." tu --memkeys');

  // TODO 5: Goi MEMORY DOCTOR + redis.config('GET', 'activedefrag', 'active-defrag-ignore-bytes', 'active-defrag-threshold-lower'),
  //         kiem thu classifyFragmentation tren 4 tinh huong (0.85, 1.08, 1.72, 9.0 cold)
  //         va goi planMemorySizing cho VPS 6 GB (ngan sach Redis 1024 MB, dinh 420 MB, ti le 0.65)
  console.log('=== FRAGMENTATION &amp; ACTIVE DEFRAG ===');
  console.log(&#96;classify(0.85)=&#36;{classifyFragmentation(0.85)} | classify(1.08)=&#36;{classifyFragmentation(1.08)} | classify(1.72)=&#36;{classifyFragmentation(1.72)} | classify(9.0, cold)=&#36;{classifyFragmentation(9.0, true)}&#96;);

  const plan = planMemorySizing({ hostRedisBudgetMb: 1024, peakMb: 420, maxmemoryRatio: 0.65 });
  console.log('=== SIZING PLAN (VPS 6 GB -&gt; Redis budget 1024 MB, peak 420 MB) ===');
  console.log(&#96;maxmemory=&#36;{plan.maxmemoryMb} MB (65%) | forkHeadroom=&#36;{plan.forkHeadroomMb} MB | required=&#36;{plan.requiredMb} MB | safe=&#36;{plan.safe}&#96;);
} finally {
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs
// Tinh huong hong: cham tran maxmemory voi 3 cau hinh sai pho bien:
// (1) noeviction: ghi loi OOM nhung doc GET van chay -&gt; web hong nua voi;
// (2) volatile-lru khi KHONG khoa nao co TTL -&gt; thoai hoa am tham thanh noeviction;
// (3) allkeys-lru tren may dung chung -&gt; xoa mat khoa lock va hang doi khong mot loi bao!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

const redis = new Redis({ host: HOST, port: PORT });

async function fillUntilOom(prefix, payload, ttlSec = 0) {
  let written = 0;
  let firstErr = null;
  for (let i = 0; i &lt; 600; i++) {
    try {
      if (ttlSec &gt; 0) await redis.set(&#96;&#36;{prefix}:&#36;{i}&#96;, payload, 'EX', ttlSec);
      else await redis.set(&#96;&#36;{prefix}:&#36;{i}&#96;, payload);
      written++;
    } catch (err) {
      firstErr = err.message;
      break;
    }
  }
  return { written, firstErr };
}

try {
  await redis.flushdb();
  await redis.config('SET', 'maxmemory', '3mb');
  await redis.config('SET', 'maxmemory-policy', 'noeviction');

  // 1) noeviction: ghi cham tran -&gt; OOM, nhung doc GET van OK
  await redis.set('labflow:lock:room-301', 'holder-A');
  await redis.rpush('labflow:queue:emails', '{"to":"sv@fpt.edu.vn","type":"booking"}');
  const pad8k = 'D'.repeat(8192);
  const res1 = await fillUntilOom('labflow:cache:page', pad8k, 0);
  const readDuringOom = await redis.get('labflow:lock:room-301');
  console.log('=== [BUGGY 1] noeviction AT CEILING ===');
  console.log(&#96;written=&#36;{res1.written} | writeError=&#36;{res1.firstErr}&#96;);
  console.log(&#96;GET labflow:lock:room-301 during OOM =&gt; "&#36;{readDuringOom}" (reads succeed while writes fail!)&#96;);

  // 2) volatile-lru khi 0 khoa co TTL -&gt; van OOM y het noeviction!
  await redis.config('SET', 'maxmemory-policy', 'volatile-lru');
  let volatileErr = 'none';
  try {
    await redis.set('labflow:cache:extra', pad8k);
  } catch (err) {
    volatileErr = err.message;
  }
  console.log('=== [BUGGY 2] volatile-lru WITH ZERO TTL KEYS ===');
  console.log(&#96;SET labflow:cache:extra =&gt; ERROR: &#36;{volatileErr}&#96;);

  // 3) allkeys-lru tren may dung chung -&gt; day mat khoa lock &amp; queue quan trong!
  await redis.config('SET', 'maxmemory-policy', 'allkeys-lru');
  // Ghi them nhieu khoa cache moi de ep eviction quet qua cac khoa cu dang nam im (lock &amp; queue)
  for (let i = 0; i &lt; 500; i++) {
    await redis.set(&#96;labflow:cache:flood:&#36;{i}&#96;, pad8k);
  }
  const lockAlive = await redis.exists('labflow:lock:room-301');
  const queueAlive = await redis.exists('labflow:queue:emails');
  const statsRaw = await redis.info('stats');
  const evictedLine = statsRaw.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('evicted_keys:'));
  console.log('=== [BUGGY 3] allkeys-lru ON SHARED INSTANCE ===');
  console.log(&#96;&#36;{evictedLine} | lockAlive=&#36;{lockAlive} | queueAlive=&#36;{queueAlive}&#96;);
  console.log('BUG: Blind eviction deleted idle lock/queue keys without any error or warning!');
} finally {
  await redis.config('SET', 'maxmemory', '0').catch(() =&gt; {});
  await redis.config('SET', 'maxmemory-policy', 'noeviction').catch(() =&gt; {});
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs
// Khung khoi dau Nhiệm vụ 2 — Dien TODO de:
// (1) Soi OBJECT IDLETIME (LRU) va OBJECT FREQ (LFU: khoi diem 5, 200 luot doc -&gt; logarit);
// (2) Chung minh LFU bao ve khoa nong khoi dot quet bot (scan resistance) duoi maxmemory;
// (3) Ep ky luat TTL (chi cache:* co TTL; lock:* &amp; queue:* KHONG co TTL) + volatile-lfu,
//     va viet ham auditTtlDiscipline() phat hien vi pham.
// CANH BAO: Script goi flushdb() va doi maxmemory -&gt; CHI chay tren Redis dung mot lan (vi du REDIS_PORT=6391)!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

// TODO 1: Viet ham auditTtlDiscipline(redis)
// - Dung SCAN (KHONG dung KEYS *) duyet het cac khoa tien to labflow:*
// - Neu khoa bat dau bang 'labflow:cache:' ma TTL === -1 -&gt; ghi vao cacheMissingTtl
// - Neu khoa bat dau bang 'labflow:lock:' hoac 'labflow:queue:' ma TTL &gt;= 0 -&gt; ghi vao protectedHasTtl
// - Tra ve { cacheMissingTtl, protectedHasTtl, ok: cacheMissingTtl.length === 0 &amp;&amp; protectedHasTtl.length === 0 }
async function auditTtlDiscipline(redis) {
  // TODO: implement
  return { cacheMissingTtl: [], protectedHasTtl: [], ok: false };
}

const redis = new Redis({ host: HOST, port: PORT });

try {
  await redis.flushdb();

  // TODO 2: Thu OBJECT IDLETIME duoi allkeys-lru (kiem chung doc IDLETIME khong reset, GET moi reset ve 0)
  console.log('=== [FIXED 1] APPROXIMATE LRU (OBJECT IDLETIME) ===');
  console.log('TODO 2: in maxmemory-samples, idleBeforeGet, idleCheckAgain, idleAfterGet');

  // TODO 3: Thu OBJECT FREQ duoi allkeys-lfu (tao khoa 'hot' doc 200 lan vs 'cold' moi tao = 5)
  console.log('=== [FIXED 2] LOGARITHMIC LFU (OBJECT FREQ) ===');
  console.log('TODO 3: in lfu-log-factor, lfu-decay-time, freq(hot after 200 GETs), freq(new cold)');

  // TODO 4: Dat maxmemory=3mb, maxmemory-policy=volatile-lfu:
  //         - Tao khoa bao ve labflow:lock:room-301 &amp; labflow:queue:emails KHONG co TTL
  //         - Tao khoa nong labflow:cache:hot:rooms co TTL 3600 va doc 200 lan -&gt; ghi nhan hotFreqBeforeFlood
  //         - Do du khoa de vuot tran 3 MB (vi du 380 khoa bot scan 8 KB, co TTL 600) ep eviction
  //         - Doi chieu hotFreqBeforeFlood (&gt; 5) voi freq(new cold) (= 5)
  //         - Kiem chung: lock &amp; queue song 100%, hot key song sot nho LFU, evicted_keys &gt; 0,
  //           va auditTtlDiscipline(redis).ok === true
  console.log('=== [FIXED 3] volatile-lfu + TTL DISCIPLINE UNDER BOT SCAN ===');
  const audit = await auditTtlDiscipline(redis);
  console.log(&#96;TODO 4: audit.ok=&#36;{audit.ok} (hoan thien TODO 1 &amp; TODO 4 de dat lockAlive=1, queueAlive=1, hotCacheAlive=1, evicted_keys &gt; 0)&#96;);
} finally {
  await redis.config('SET', 'maxmemory', '0').catch(() =&gt; {});
  await redis.config('SET', 'maxmemory-policy', 'noeviction').catch(() =&gt; {});
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs
// Tinh huong hong: thu muc du lieu Redis bi chi-doc (chmod 500) -&gt; BGSAVE that bai -&gt; MISCONF,
// va phan xa SAI luc 3 gio sang: tat stop-writes-on-bgsave-error = no de "sua loi nhanh"!
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19123);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t3-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const srv = await batRedisTam(PORT, ['--dir', WORK, '--save', '3600 1 300 100 60 10000']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  await redis.set('labflow:booking:101', 'room-A201');
  // Gia lap su co quyen so huu sau deploy: thu muc dir thanh chi-doc (0500)
  fs.chmodSync(WORK, 0o500);
  await redis.bgsave();
  // Cho bgsave con ket thuc voi loi
  for (let i = 0; i &lt; 40; i++) {
    const p = parseInfo(await redis.info('persistence'));
    if (p.rdb_bgsave_in_progress === '0' &amp;&amp; p.rdb_last_bgsave_status === 'err') break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  const pErr = parseInfo(await redis.info('persistence'));
  let misconfMsg = 'none';
  try {
    await redis.set('labflow:booking:102', 'room-B102');
  } catch (err) {
    misconfMsg = err.message;
  }

  console.log('=== [BUGGY] MISCONF TRIGGERED BY READ-ONLY DIR ===');
  console.log(&#96;rdb_last_bgsave_status=&#36;{pErr.rdb_last_bgsave_status}&#96;);
  console.log(&#96;SET labflow:booking:102 =&gt; &#36;{misconfMsg.slice(0, 140)}...&#96;);

  // Phan xa SAI luc 3 gio sang: tat canh bao thay vi sua quyen thu muc!
  await redis.config('SET', 'stop-writes-on-bgsave-error', 'no');
  const writeAfterBandaid = await redis.set('labflow:booking:102', 'room-B102');
  const pAfter = parseInfo(await redis.info('persistence'));
  const rdbExists = fs.existsSync(path.join(WORK, 'dump.rdb'));
  console.log('=== [BUGGY] 3 AM BAND-AID (stop-writes-on-bgsave-error no) ===');
  console.log(&#96;SET after band-aid =&gt; &#36;{writeAfterBandaid} | rdb_last_bgsave_status=&#36;{pAfter.rdb_last_bgsave_status} | dump.rdb exists=&#36;{rdbExists}&#96;);
  console.log('BUG: Writes look fine, but Redis is STILL failing to persist to disk silently!');
} finally {
  fs.chmodSync(WORK, 0o755);
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs
// Khung khoi dau Nhiệm vụ 3 — Dien TODO de:
// (1) Doc cau hinh RDB (save, dir, dbfilename, rdbcompression, rdbchecksum, stop-writes-on-bgsave-error);
// (2) Do BGSAVE khi ranh vs khi ghi de nang (so sanh used_memory, RSS, latest_fork_usec, rdb_last_cow_size);
// (3) Sua su co MISCONF DUNG CACH: giu stop-writes-on-bgsave-error=yes, sua quyen thu muc (0755),
//     chay BGSAVE thu cong, xac nhan rdb_last_bgsave_status=ok va ghi tu phuc hoi.
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19123);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t3-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// TODO 1: Viet ham waitBgsaveDone(redis) hoi vong INFO persistence toi khi rdb_bgsave_in_progress === '0'
async function waitBgsaveDone(redis) {
  // TODO: implement
  return parseInfo(await redis.info('persistence'));
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

// Ham batRedisTam(port, extraArgs) tu cong-cu/redis-tam.mjs bat redis-server tam va tra ve { port, tat() }
const srv = await batRedisTam(PORT, ['--dir', WORK, '--save', '3600 1 300 100 60 10000']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // TODO 2a: Doc cau hinh RDB bang redis.config('GET', 'save', 'dbfilename', 'rdbcompression', 'rdbchecksum', 'stop-writes-on-bgsave-error')
  console.log('=== [FIXED 1] RDB CONFIG ===');
  console.log('TODO 2a: in cac dong key=value cua cau hinh RDB');

  // TODO 2b: Nap 4.000 khoa x 4 KB, chay BGSAVE luc ranh roi BGSAVE khi dang ghi de 3.000 khoa;
  //          in used_memory, used_memory_rss, latest_fork_usec, rdb_last_cow_size va kich thuoc dump.rdb
  console.log('=== [FIXED 2] BGSAVE IDLE vs WRITE-HEAVY (FORK &amp; CoW) ===');
  console.log('TODO 2b: do Idle BGSAVE vs Write BGSAVE va kich thuoc dump.rdb');

  // TODO 3: Tai hien MISCONF (fs.chmodSync(WORK, 0o500) + BGSAVE), giu nguyen stop-writes-on-bgsave-error=yes,
  //         sua quyen lai 0755, chay BGSAVE, kiem rdb_last_bgsave_status=ok va SET lai thanh cong!
  console.log('=== [FIXED 3] PROPER MISCONF RECOVERY (NO BAND-AID) ===');
  console.log('TODO 3: xac nhan Blocked during error (MISCONF)=true, stop-writes-on-bgsave-error=yes, sau chmod 0755 + BGSAVE -&gt; ok &amp; SET OK');
} finally {
  fs.chmodSync(WORK, 0o755);
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs
// Tinh huong hong:
// (1) Dat appendfsync=always cho he thong web thong thuong -&gt; thong luong sut manh;
// (2) Ghi 5.000 lenh INCR len CUNG 1 bo dem ma khong BGREWRITEAOF -&gt; tep AOF phinh lon chi de luu 1 so nguyen!
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19124);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t4-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const srv = await batRedisTam(PORT, ['--dir', WORK, '--appendonly', 'yes', '--appendfsync', 'always', '--auto-aof-rewrite-percentage', '0']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // 1) Do thong luong khi dat appendfsync always (chi 2.000 lenh SET de chay nhanh trong lab)
  const benchAlways = execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', String(PORT), '-t', 'set', '-n', '2000', '-q'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).split(/&#92;r|&#92;n/).map((s) =&gt; s.trim()).filter(Boolean).pop();

  await redis.flushdb();
  // 2) Chay 5.000 lenh INCR len DUNG 1 khoa bo dem (khong ghi lai AOF)
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 5000; i++) pipe.incr('labflow:views:home');
  await pipe.exec();
  await new Promise((r) =&gt; setTimeout(r, 150));

  const val = await redis.get('labflow:views:home');
  const pers = parseInfo(await redis.info('persistence'));
  const aofDir = path.join(WORK, 'appendonlydir');
  const incrFile = fs.readdirSync(aofDir).find((f) =&gt; f.endsWith('.incr.aof'));
  const incrSize = fs.statSync(path.join(aofDir, incrFile)).size;

  console.log('=== [BUGGY] appendfsync=always &amp; UNBOUNDED AOF BLOAT ===');
  console.log(&#96;Benchmark (always, n=2000): &#36;{benchAlways}&#96;);
  console.log(&#96;Counter labflow:views:home=&#36;{val} (just ONE integer!), yet &#36;{incrFile}=&#36;{incrSize} bytes&#96;);
  console.log(&#96;aof_current_size=&#36;{pers.aof_current_size} | aof_base_size=&#36;{pers.aof_base_size} | auto-aof-rewrite-percentage=0&#96;);
  console.log('BUG: Without BGREWRITEAOF, 5,000 INCRs leave 5,000 RESP commands on disk forever.');
} finally {
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/04-aof-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/04-aof-fixed.mjs
// Khung khoi dau Nhiệm vụ 4 — Chia 3 phan (4a / 4b / 4c):
// - 4a: Bat AOF (appendfsync everysec), soi appendonlydir/ + manifest + RESP tho (EXPIRE -&gt; PEXPIREAT),
//       va do benchmark 3 che do appendfsync (everysec, always, no) + kiem aof_delayed_fsync;
// - 4b: Ghi 5.000 INCR, chay BGREWRITEAOF, do muc co lai cua aof_current_size va tang seq manifest;
// - 4c: Chep ban sao thu muc appendonlydir, gia lap tep .incr.aof bi cat cut, sua bang redis-check-aof --fix.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19124);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t4-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// Helper co san: chay redis-benchmark cho lenh SET va loc bo ky tu tien trinh &#92;r
function runSetBenchmark(port, count = 2000) {
  return execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', String(port), '-t', 'set', '-n', String(count), '-q'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).split(/&#92;r|&#92;n/).map((s) =&gt; s.trim()).filter(Boolean).pop();
}

// TODO 1: Viet ham waitAofRewriteDone(redis) hoi vong INFO persistence toi khi aof_rewrite_in_progress === '0'
async function waitAofRewriteDone(redis) {
  // TODO: implement
  return parseInfo(await redis.info('persistence'));
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

// Ham batRedisTam(port, extraArgs) tu cong-cu/redis-tam.mjs bat san Redis tam co AOF va tat gon trong finally
const srv = await batRedisTam(PORT, ['--dir', WORK, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // TODO 4a: Doc cau hinh AOF, chay SET + INCR + EXPIRE 60, doc file manifest va .incr.aof de thay PEXPIREAT;
  //          sau do goi runSetBenchmark(PORT) lan luot duoi appendfsync=everysec, always, no va doc aof_delayed_fsync
  console.log('=== [FIXED 1] MULTI-PART AOF &amp; DETERMINISTIC RESP ===');
  console.log('TODO 4a: in config, files, manifest, raw RESP, Contains PEXPIREAT');
  console.log('=== [FIXED 2] appendfsync BENCHMARK (n=2000 SET) ===');
  console.log('TODO 4a: in ket qua everysec, always, no va aof_delayed_fsync');

  // TODO 4b: Chay 5.000 INCR len labflow:views:home -&gt; do aof_current_size truoc va sau BGREWRITEAOF -&gt; xem seq manifest tang
  console.log('=== [FIXED 3] BGREWRITEAOF COMPACTION ===');
  console.log('TODO 4b: in Before/After rewrite, Counter preserved=5000, files &amp; manifest sau rewrite');

  // TODO 4c: Chep appendonlydir sang thu muc ban sao (fs.cpSync), noi them lenh RESP cat cut vao ban sao,
  //          kiem bang redis-check-aof va sua bang redis-check-aof --fix (truyen { input: 'y&#92;n' }), roi kiem lai thay "is valid"
  console.log('=== [FIXED 4] SAFE AOF TRUNCATION REPAIR ON BACKUP COPY ===');
  console.log('TODO 4c: in ket qua Before --fix, During --fix, After --fix');
} finally {
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs
// Tinh huong hong:
// (1) CONFIG REWRITE that bai khi Redis khoi dong khong co tep redis.conf;
// (2) CONFIG SET appendonly yes nhung quen CONFIG REWRITE -&gt; mat sach sau khi khoi dong lai;
// (3) Khoi phuc tu dump.rdb khi AOF dang bat ma quen doi appendonlydir / quen tat appendonly luc nap
//     -&gt; Redis phat lai lenh FLUSHALL tu AOF (hoac tao AOF rong) va khoi dong voi DBSIZE=0!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19125);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t5-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

async function startWithConf(confPath, extra = []) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT), ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

async function waitAofReady(redis) {
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    const hasManifest = fs.existsSync(path.join(WORK, 'appendonlydir', 'appendonly.aof.manifest'));
    if (p.aof_enabled === '1' &amp;&amp; p.aof_rewrite_in_progress === '0' &amp;&amp; p.aof_rewrite_scheduled === '0' &amp;&amp; hasManifest) return;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('AOF ready timeout');
}

async function safeBgsave(redis) {
  const before = await redis.lastsave();
  if (Math.floor(Date.now() / 1000) &lt;= before) await new Promise((r) =&gt; setTimeout(r, 1100));
  await redis.bgsave();
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    const nowSave = await redis.lastsave();
    if (p.rdb_bgsave_in_progress === '0') {
      if (p.rdb_last_bgsave_status !== 'ok') throw new Error('BGSAVE failed');
      if (nowSave &gt; before) return;
    }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('BGSAVE timeout');
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

// 1) Chung minh CONFIG REWRITE that bai khi khong co tep redis.conf
const noConfSrv = await batRedisTam(PORT);
const c0 = new Redis({ host: '127.0.0.1', port: PORT });
let rewriteNoConfErr = 'none';
try {
  await c0.config('REWRITE');
} catch (err) {
  rewriteNoConfErr = err.message;
} finally {
  c0.disconnect();
  await noConfSrv.tat();
}
console.log('=== [BUGGY 1] CONFIG REWRITE WITHOUT redis.conf ===');
console.log(&#96;CONFIG REWRITE =&gt; ERROR: &#36;{rewriteNoConfErr}&#96;);

// 2) Chung minh CONFIG SET khong co CONFIG REWRITE bi mat khi khoi dong lai
const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(
  confPath,
  &#96;port &#36;{PORT}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{WORK}&#92;ndbfilename dump.rdb&#92;nappendonly no&#92;nsave 3600 1&#92;n&#96;,
  'utf8',
);

let proc = null;
let client = null;
try {
  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  await client.config('SET', 'appendonly', 'yes');
  await waitAofReady(client);
  const beforeRestart = parseInfo(await client.info('persistence')).aof_enabled;
  client.disconnect();
  await stopProc(proc);

  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  const afterRestart = parseInfo(await client.info('persistence')).aof_enabled;
  console.log('=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===');
  console.log(&#96;Before restart: aof_enabled=&#36;{beforeRestart} | After restart (forgot CONFIG REWRITE): aof_enabled=&#36;{afterRestart}&#96;);

  // 3) Bat AOF + CONFIG REWRITE, tao 20 khoa, sao luu dump.rdb, gay su co FLUSHALL, roi khoi phuc SAI
  await client.config('SET', 'appendonly', 'yes');
  await client.config('REWRITE');
  await waitAofReady(client);
  for (let i = 1; i &lt;= 20; i++) await client.set(&#96;labflow:booking:&#36;{i}&#96;, &#96;room-&#36;{i}&#96;);
  await safeBgsave(client);
  fs.copyFileSync(path.join(WORK, 'dump.rdb'), path.join(WORK, 'dump-backup.rdb'));

  // Su co: ai do lo tay chay FLUSHALL!
  await client.flushall();
  await new Promise((r) =&gt; setTimeout(r, 150));
  const afterDisaster = await client.dbsize();
  client.disconnect();
  await stopProc(proc);

  // Khoi phuc SAI (cach A): chep dump-backup.rdb vao ma GIU NGUYEN appendonlydir/
  fs.copyFileSync(path.join(WORK, 'dump-backup.rdb'), path.join(WORK, 'dump.rdb'));
  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  const dbAfterBuggyA = await client.dbsize();
  client.disconnect();
  await stopProc(proc);

  // Khoi phuc SAI (cach B): doi appendonlydir sang ben NHUNG redis.conf VAN de appendonly yes!
  fs.copyFileSync(path.join(WORK, 'dump-backup.rdb'), path.join(WORK, 'dump.rdb'));
  fs.renameSync(path.join(WORK, 'appendonlydir'), path.join(WORK, 'appendonlydir.old'));
  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  const dbAfterBuggyB = await client.dbsize();

  console.log('=== [BUGGY 3] FAILED RDB RESTORE WHILE AOF WINS STARTUP ===');
  console.log(&#96;After accidental FLUSHALL: DBSIZE=&#36;{afterDisaster}&#96;);
  console.log(&#96;Buggy restore A (copied dump.rdb, kept appendonlydir):            DBSIZE=&#36;{dbAfterBuggyA} (AOF replayed FLUSHALL!)&#96;);
  console.log(&#96;Buggy restore B (moved appendonlydir, conf still appendonly=yes): DBSIZE=&#36;{dbAfterBuggyB} (ignored dump.rdb!)&#96;);
} finally {
  if (client) client.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/05-restore-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/05-restore-fixed.mjs
// Khung khoi dau Nhiệm vụ 5 — Chia 3 phan (5a / 5b / 5c):
// - 5a: Ap Tu the 4 (AOF everysec + RDB save + stop-writes-on-bgsave-error yes + noeviction) + CONFIG REWRITE,
//       xac nhan song sot qua restart, va hoan thien bang chon tu the choosePersistencePosture();
// - 5b: Viet ham backupAndVerifyRdb() hoi vong LASTSAVE + rdb_bgsave_in_progress va kiem bang redis-check-rdb;
// - 5c: Dien tap quy trinh khoi phuc 5 buoc sau FLUSHALL + buoc xac minh khoi dong lai binh thuong bang redis.conf.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19125);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t5-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// Helper co san (giong 06-incident-audit.mjs): khoi dong / dung redis-server voi tep redis.conf
async function startWithConf(confPath, extra = []) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT), ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

async function waitAofReady(redis) {
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    const hasManifest = fs.existsSync(path.join(WORK, 'appendonlydir', 'appendonly.aof.manifest'));
    if (p.aof_enabled === '1' &amp;&amp; p.aof_rewrite_in_progress === '0' &amp;&amp; p.aof_rewrite_scheduled === '0' &amp;&amp; hasManifest) return;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('AOF ready timeout');
}

// TODO 5a-1: Viet ham choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup })
// - rebuildable === true &amp;&amp; maxLossSeconds === Infinity -&gt; 'POSTURE_1_NONE'
// - maxLossSeconds &gt;= 60 -&gt; 'POSTURE_2_RDB_ONLY'
// - maxLossSeconds &lt;= 1 &amp;&amp; !needsFastBackup -&gt; 'POSTURE_3_AOF_ONLY'
// - nguoc lai -&gt; 'POSTURE_4_RDB_AND_AOF'
function choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup }) {
  // TODO: implement
  return 'UNKNOWN';
}

// TODO 5b: Viet ham backupAndVerifyRdb(redis, rdbSrc, rdbDst)
// - Ghi nhan LASTSAVE (cho qua giay moi neu Math.floor(Date.now() / 1000) &lt;= before)
// - Goi BGSAVE, hoi vong toi khi rdb_bgsave_in_progress === '0' va nowSave &gt; before
// - Kiem rdb_last_bgsave_status === 'ok'
// - Chep rdbSrc -&gt; rdbDst va chay redis-check-rdb xac nhan '&#92;o/ RDB looks OK! &#92;o/'
async function backupAndVerifyRdb(redis, rdbSrc, rdbDst) {
  // TODO: implement
  return { ok: false, okLine: '' };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(
  confPath,
  &#96;port &#36;{PORT}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{WORK}&#92;ndbfilename dump.rdb&#92;nappendonly no&#92;nsave ""&#92;n&#96;,
  'utf8',
);

let proc = null;
let client = null;
try {
  // TODO 5a-2: Dung startWithConf(confPath) bat server, dat Tu the 4 + CONFIG REWRITE,
  //            waitAofReady(client), dung server bang stopProc(proc), bat lai va xac nhan aof_enabled=1
  console.log('=== [FIXED 1] POSTURE 4 + CONFIG REWRITE SURVIVED RESTART ===');
  console.log('TODO 5a: aof_enabled=1 | aof_last_write_status=ok | maxmemory-policy=noeviction');

  // TODO 5b-2: Nap 20 khoa labflow:booking:1..20, goi backupAndVerifyRdb(...) -&gt; in backupVerified &amp; checkLine
  console.log('=== [FIXED 2] VERIFIED BACKUP (LASTSAVE POLL + redis-check-rdb) ===');
  console.log('TODO 5b: backupVerified=true | checkLine=... RDB looks OK! ...');

  // TODO 5c: Gia lap FLUSHALL -&gt; thuc hien dung 5 buoc khoi phuc thong nhat + buoc xac minh:
  //   Buoc 1: Dung Redis (client.disconnect() + await stopProc(proc))
  //   Buoc 2: Chep dump-backup.rdb -&gt; dump.rdb
  //   Buoc 3: Doi appendonlydir -&gt; appendonlydir.old
  //   Buoc 4: Bat Redis voi ['--appendonly', 'no'] de nap dump.rdb, xac nhan DBSIZE=20 &amp; labflow:booking:1=room-1
  //   Buoc 5: Bat lai AOF (CONFIG SET appendonly yes + CONFIG REWRITE + waitAofReady)
  //   Xac minh: Khoi dong lai binh thuong bang startWithConf(confPath) (khong co --appendonly no) -&gt; DBSIZE=20 &amp; aof_enabled=1
  console.log('=== [FIXED 3] 5-STEP DISASTER RESTORE (AFTER FLUSHALL) ===');
  console.log('TODO 5c: in DBSIZE sau FLUSHALL, sau Buoc 4 (--appendonly no), va sau buoc Xac minh');

  // Kiem tra 3 ca chon tu the ben vung (tham so chuan da ghi san)
  console.log('=== [FIXED 4] PERSISTENCE POSTURE MATRIX ===');
  console.log(&#96;Pure room-list cache:    &#36;{choosePersistencePosture({ rebuildable: true, maxLossSeconds: Infinity, needsFastBackup: false })}&#96;);
  console.log(&#96;Analytics view counters: &#36;{choosePersistencePosture({ rebuildable: false, maxLossSeconds: 60, needsFastBackup: true })}&#96;);
  console.log(&#96;Booking queue &amp; ledger:  &#36;{choosePersistencePosture({ rebuildable: false, maxLossSeconds: 1, needsFastBackup: true })}&#96;);
} finally {
  if (client) client.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/06-incident-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/06-incident-audit.mjs
// Nhiệm vụ 6 — Kiem toan su co 2 gio sang tren VPS 6 GB cua LabFlow (4 loi an tu Bai 9.1–9.5).
// Ban khoi dau nay co y chua 4 cau hinh sai -&gt; chay se FAIL 0/4.
// Nguoi hoc sua 4 cho TODO ben duoi (hoac doi chieu voi giai/06-incident-audit-fixed.mjs) de dat 4/4!
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19126);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t6-buggy');
const REDIS_RAM_BUDGET_MB = 1024; // Phan RAM danh rieng cho Redis tren VPS 6 GB (chung voi Next.js, Express, Postgres)
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

async function startWithConf(confPath) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server failed to start');
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  const t = setTimeout(() =&gt; { try { p.kill('SIGKILL'); } catch {} res(); }, 3000);
  t.unref();
  p.once('exit', () =&gt; { clearTimeout(t); res(); });
  p.kill('SIGTERM');
});

async function waitAofReady(redis) {
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    if (p.aof_enabled === '1' &amp;&amp; p.aof_rewrite_in_progress === '0' &amp;&amp; p.aof_rewrite_scheduled === '0') return;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');

// Muc tieu kiem toan: chay script truoc, doc 4 dong [FAIL] va tu tim ra 4 loi cau hinh/van hanh ben duoi.
fs.writeFileSync(
  confPath,
  [
    &#96;port &#36;{PORT}&#96;,
    'bind 127.0.0.1',
    'protected-mode yes',
    &#96;dir &#36;{WORK}&#96;,
    'dbfilename dump.rdb',
    'maxmemory 960mb',
    'maxmemory-policy allkeys-lru',
    'save 900 1 300 100 60 10000',
    'stop-writes-on-bgsave-error no',
    'appendonly no',
    'appendfsync everysec',
  ].join('&#92;n') + '&#92;n',
  'utf8',
);

const proc = await startWithConf(confPath);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // Nap du lieu mau cho LabFlow
  await redis.set('labflow:cache:rooms:all', '["A201","B102"]');
  await redis.set('labflow:lock:room-A201', 'worker-1', 'EX', 60);
  await redis.rpush('labflow:queue:emails', '{"id":1}');

  // Bat AOF luc dang chay
  await redis.config('SET', 'appendonly', 'yes');
  await waitAofReady(redis);

  // --- 4 CONG KIEM TOAN ---
  let passed = 0;

  // Check 1: Sizing &amp; Fork Headroom (60-70% of REDIS_RAM_BUDGET_MB)
  const maxmemBytes = Number((await redis.config('GET', 'maxmemory'))[1]);
  const maxmemRatio = maxmemBytes / (REDIS_RAM_BUDGET_MB * 1024 * 1024);
  const c1 = maxmemRatio &gt;= 0.6 &amp;&amp; maxmemRatio &lt;= 0.7;
  if (c1) passed++;
  console.log(&#96;[&#36;{c1 ? 'PASS' : 'FAIL'}] Check 1 (9.1 Sizing): maxmemory=&#36;{Math.round(maxmemBytes / 1048576)}MB (&#36;{(maxmemRatio * 100).toFixed(1)}% of &#36;{REDIS_RAM_BUDGET_MB}MB budget; must be 60%-70%)&#96;);

  // Check 2: Eviction Policy &amp; TTL Discipline
  const policy = (await redis.config('GET', 'maxmemory-policy'))[1];
  const cacheTtl = await redis.ttl('labflow:cache:rooms:all');
  const lockTtl = await redis.ttl('labflow:lock:room-A201');
  const queueTtl = await redis.ttl('labflow:queue:emails');
  const c2 = (policy === 'volatile-lfu' || policy === 'volatile-lru') &amp;&amp; cacheTtl &gt; 0 &amp;&amp; lockTtl === -1 &amp;&amp; queueTtl === -1;
  if (c2) passed++;
  console.log(&#96;[&#36;{c2 ? 'PASS' : 'FAIL'}] Check 2 (9.2 Eviction &amp; TTL): policy=&#36;{policy}, cacheTTL=&#36;{cacheTtl}, lockTTL=&#36;{lockTtl}, queueTTL=&#36;{queueTtl}&#96;);

  // Check 3: RDB Integrity (stop-writes-on-bgsave-error=yes + BGSAVE ok)
  const stopOnErr = (await redis.config('GET', 'stop-writes-on-bgsave-error'))[1];
  await redis.bgsave();
  for (let i = 0; i &lt; 60; i++) {
    const p = parseInfo(await redis.info('persistence'));
    if (p.rdb_bgsave_in_progress === '0') break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  const pers = parseInfo(await redis.info('persistence'));
  const c3 = stopOnErr === 'yes' &amp;&amp; pers.rdb_last_bgsave_status === 'ok';
  if (c3) passed++;
  console.log(&#96;[&#36;{c3 ? 'PASS' : 'FAIL'}] Check 3 (9.3 RDB &amp; MISCONF): stop-writes-on-bgsave-error=&#36;{stopOnErr}, rdb_last_bgsave_status=&#36;{pers.rdb_last_bgsave_status}&#96;);

  // Check 4: Posture 4 + CONFIG REWRITE persisted to redis.conf + redis-check-rdb OK
  const confDisk = fs.readFileSync(confPath, 'utf8');
  const confHasAof = /^appendonly&#92;s+yes&#36;/m.test(confDisk);
  const fsyncMode = (await redis.config('GET', 'appendfsync'))[1];
  const rdbFile = path.join(WORK, 'dump.rdb');
  let rdbCheckOk = false;
  if (fs.existsSync(rdbFile)) {
    const chk = execFileSync('redis-check-rdb', [rdbFile], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    rdbCheckOk = chk.includes('RDB looks OK');
  }
  const c4 = pers.aof_enabled === '1' &amp;&amp; fsyncMode === 'everysec' &amp;&amp; confHasAof &amp;&amp; rdbCheckOk;
  if (c4) passed++;
  console.log(&#96;[&#36;{c4 ? 'PASS' : 'FAIL'}] Check 4 (9.4-9.5 Posture &amp; REWRITE): aof_enabled=&#36;{pers.aof_enabled}, appendfsync=&#36;{fsyncMode}, confHasAof=&#36;{confHasAof}, rdbCheckOk=&#36;{rdbCheckOk}&#96;);

  console.log(&#96;AUDIT RESULT: &#36;{passed}/4 passed&#96;);
} finally {
  redis.disconnect();
  await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

npm install</code></pre>



<p><strong>Workspace &amp; helper tree</strong> (workspace root <code>lab-redis-ch9/</code>, containing <code>cong-cu/</code> and <code>chay/rd-lab-9/</code>):</p>
<pre><code class="language-text">.
├── cong-cu/
│   └── redis-tam.mjs              # Shared helper: batRedisTam(port, extraArgs) -&gt; { port, tat() } (used by Tasks 3–4 &amp; 05-buggy)
└── chay/rd-lab-9/
    ├── khoi-dau/                  # Your working folder (buggy demos + TODO templates)
    │   ├── 01-memory-buggy.mjs    # Reproduces naive sizing + --bigkeys trap
    │   ├── 01-memory-fixed.mjs    # TODO: Task 1 memory forensics, sizing &amp; print scaffold
    │   ├── 02-eviction-buggy.mjs  # Reproduces noeviction OOM, volatile degradation, allkeys deletion
    │   ├── 02-eviction-fixed.mjs  # TODO: Task 2 LRU/LFU inspection, 380-key flood &amp; TTL discipline
    │   ├── 03-rdb-cow-buggy.mjs   # Reproduces MISCONF + bad 3 AM band-aid
    │   ├── 03-rdb-cow-fixed.mjs   # TODO: Task 3 BGSAVE CoW &amp; proper MISCONF recovery (uses batRedisTam)
    │   ├── 04-aof-buggy.mjs       # Reproduces appendfsync=always penalty + AOF bloat
    │   ├── 04-aof-fixed.mjs       # TODO: Task 4a/4b/4c RESP, benchmark, BGREWRITEAOF, repair (uses batRedisTam)
    │   ├── 05-restore-buggy.mjs   # Reproduces lost CONFIG SET + DBSIZE=0 broken RDB restore
    │   ├── 05-restore-fixed.mjs   # TODO: Task 5a/5b/5c Posture 4, LASTSAVE backup, 5-step restore (has startWithConf/stopProc)
    │   └── 06-incident-audit.mjs  # TODO: Task 6 audit &amp; fix 4 silent bugs (starts at 0/4)
    └── giai/                      # Reference solutions + real captured .txt logs</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Memory forensics</span><span class="lz-d">4 INFO numbers, MEMORY STATS overhead, --memkeys vs --bigkeys, 60–70% sizing</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Eviction &amp; TTL</span><span class="lz-d">Reproduce 3 eviction traps, verify LRU/LFU, enforce volatile-lfu + SCAN audit</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">RDB &amp; MISCONF</span><span class="lz-d">Measure BGSAVE fork/CoW, Linux overcommit/THP, recover MISCONF properly</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">AOF &amp; rewrite</span><span class="lz-d">Inspect PEXPIREAT RESP, benchmark appendfsync, compact via BGREWRITEAOF, fix copy</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Backup &amp; restore</span><span class="lz-d">CONFIG REWRITE, LASTSAVE + redis-check-rdb, 5-step disaster restore after FLUSHALL</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">2 AM PR Audit</span><span class="lz-d">Fix 4 silent production bugs on the 6 GB VPS until audit hits 4/4</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Memory forensics: four numbers, overhead, --memkeys vs --bigkeys, and fork-safe sizing</h4>
<p><strong>Why this step:</strong> Saying "Redis uses 1.35 MB" hides four completely different numbers (<a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">Lesson 9.1</a>; see also <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Lesson 5.2 hash memory encodings</a>). <code>used_memory</code> drives eviction; <code>used_memory_rss</code> is what the OS sees (and if <code>mem_fragmentation_ratio &lt; 1.0</code>, the kernel is swapping single-threaded Redis to disk — an instant latency emergency); <code>used_memory_dataset</code> separates your data from keyspace/buffer overhead; and <code>used_memory_peak</code> is what you must size hardware from. Worse, <code>--bigkeys</code> ranks collections by <em>element count</em>, so it misses a small-count hash carrying huge megabyte payloads — only <code>--memkeys</code> ranks by actual bytes.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs</code> against your disposable port-<code>6391</code> Redis and observe how <code>--bigkeys</code> picks <code>labflow:tiny_fields</code> (600 tiny fields, ~41 KB) while ignoring <code>labflow:heavy_report</code> (40 fields, ~207 KB).</li>
  <li>Open <code>chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs</code> (all five <code>=== … ===</code> print sections are already scaffolded for you) and implement:
    <ul>
      <li><code>classifyFragmentation(ratio, isColdOrJustFlushed)</code> returning <code>IGNORE_COLD</code>, <code>SWAP_EMERGENCY</code>, <code>HIGH_FRAGMENTATION</code>, or <code>HEALTHY</code>;</li>
      <li><code>planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 })</code> returning <code>{ maxmemoryMb, forkHeadroomMb, requiredMb, safe }</code>, where <code>requiredMb = peakMb + forkHeadroomMb</code> and <code>safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb</code>;</li>
      <li>Full 4-number <code>INFO memory</code> + <code>MEMORY STATS</code> + <code>MEMORY DOCTOR</code> + <code>redis-cli --memkeys --memkeys-samples 0</code> reporting into the pre-labelled output sections.</li>
    </ul>
  </li>
  <li>Also run the equivalent CLI inspection directly on your disposable Redis to build muscle memory.</li>
</ol>

<pre><code class="language-bash"># 1. Reproduce the buggy diagnosis on your disposable port-6391 Redis
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs

# 2. Direct redis-cli inspection (check mem_allocator before touching activedefrag!)
redis-cli -p 6391 INFO memory | grep -E "^used_memory:|^used_memory_human|^used_memory_rss_human|^used_memory_peak_human|^used_memory_dataset|^mem_fragmentation_ratio|^mem_allocator"
redis-cli -p 6391 --memkeys --memkeys-samples 0

# 3. Run your fixed Task 1 script
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs</code></pre>

<p>Starter snippet to complete in <code>khoi-dau/01-memory-fixed.mjs</code> (the <code>=== … ===</code> section headers are already wired below it in the file):</p>
<pre><code class="language-javascript">// TODO 1: 3-zone fragmentation classifier + cold-start guard
function classifyFragmentation(ratio, isColdOrJustFlushed = false) {
  // IGNORE_COLD | SWAP_EMERGENCY (&lt; 1.0) | HIGH_FRAGMENTATION (&gt; 1.5) | HEALTHY
}

// TODO 2: Size maxmemory from used_memory_peak + 50% fork/CoW headroom (60-70% of RAM budget)
// requiredMb = peakMb + forkHeadroomMb
// safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb
function planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 }) {
  // Return { maxmemoryMb, forkHeadroomMb, requiredMb, safe }
}</code></pre>

<p><strong>Expected output (buggy run — measured on authoring machine macOS arm64, Node v26.8.1, Redis 8.2.2; your byte counts will vary slightly):</strong></p>
<div class="out">=== [BUGGY] NAIVE MEMORY CHECK ===
used_memory_human: 1.35M
Naive maxmemory plan (95% of 1024 MB budget): 973 MB  &lt;-- NO FORK/CoW HEADROOM!
--bigkeys winner (hash): Biggest   hash found "labflow:tiny_fields" has 600 fields
Actual bytes -&gt; tiny_fields=41896 B vs heavy_report=207272 B
BUG: --bigkeys ranked by FIELD COUNT (600 &gt; 40) and missed the 160+ KB heavy_report hash!</div>

<p><strong>Expected output (fixed run — measured on authoring machine):</strong></p>
<div class="out">=== [FIXED] 4 MEMORY NUMBERS (INFO memory) ===
used_memory=1413392 (1.35M)
used_memory_rss=7225344 (6.89M)
used_memory_dataset=412312 (67.50%)
used_memory_peak=1418416 (1.35M)
mem_fragmentation_ratio=8.78 | mem_allocator=libc
=== OVERHEAD BREAKDOWN (MEMORY STATS) ===
keys.count=3002 | keys.bytes-per-key=137
overhead.total=1001080 B | dataset.bytes=412152 B | dataset.percentage=67.49%
clients.normal=0 B | replication.backlog=0 B | aof.buffer=0 B
=== BYTE-RANKED CULPRIT (--memkeys) ===
Biggest   hash found "labflow:heavy_report" has 207272 bytes
=== FRAGMENTATION &amp; ACTIVE DEFRAG ===
MEMORY DOCTOR: Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these conditions. Please, leave for your mission on Earth and fill it with some data. The new Sam and I will be back to our programming as soon as I finished rebooting.
defrag config: active-defrag-ignore-bytes 104857600 activedefrag no active-defrag-threshold-lower 10
classify(0.85)=SWAP_EMERGENCY | classify(1.08)=HEALTHY | classify(1.72)=HIGH_FRAGMENTATION | classify(9.0, cold)=IGNORE_COLD
=== SIZING PLAN (VPS 6 GB -&gt; Redis budget 1024 MB, peak 420 MB) ===
maxmemory=665 MB (65%) | forkHeadroom=210 MB | required=630 MB | safe=true</div>

<div class="callout warn">
  <p><strong>Honest macOS vs Linux &amp; Docker allocator note:</strong> Look at <code>mem_fragmentation_ratio=8.78 | mem_allocator=libc</code> above! Two real things happened here: (1) on a tiny freshly-started 1.35 MB instance, base process RSS (~6.9 MB) makes the ratio artificially huge — exactly why Lesson 9.1 warns the ratio is meaningless on a cold/tiny server; (2) <strong>Debian/Ubuntu builds (the official Docker <code>redis:7</code> image and <code>apt</code>) compile with <code>jemalloc</code>, whereas both <code>redis:7-alpine</code> (musl) and Homebrew Redis on macOS compile with <code>libc</code></strong>. Because <code>activedefrag</code> requires Jemalloc, running <code>CONFIG SET activedefrag yes</code> fails on both Alpine containers and Homebrew macOS! Always check <code>redis-cli -p 6391 INFO memory | grep mem_allocator</code> before enabling <code>activedefrag</code>. Also notice <code>dataset.percentage=67.49%</code> (below 70%) because 3,000 tiny 8-byte keys pay massive dictionary and object-header overhead!</p>
</div>

<p><strong>Done when:</strong> <code>--bigkeys</code> picks <code>labflow:tiny_fields</code> while <code>--memkeys</code> catches <code>labflow:heavy_report</code>, <code>classifyFragmentation</code> returns all four exact labels (<code>SWAP_EMERGENCY</code>, <code>HEALTHY</code>, <code>HIGH_FRAGMENTATION</code>, <code>IGNORE_COLD</code>), and <code>planMemorySizing</code> outputs <code>maxmemory=665 MB</code> and <code>safe=true</code>.</p>

<h4>Task 2 — maxmemory and eviction: three real failures, LRU vs LFU, and TTL discipline</h4>
<p><strong>Why this step:</strong> Every Redis eventually hits <code>maxmemory</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Lesson 9.2</a>; see also <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Lesson 7.5 distributed locks</a> and <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Lesson 8.5 queues on cache Redis</a>). Under default <code>noeviction</code>, writes crash with <code>OOM</code> while <code>GET</code> keeps succeeding (the site looks half-alive). Under <code>volatile-lru</code>, forgetting TTL on cache keys silently degrades it back into <code>noeviction</code>. And under <code>allkeys-lru</code> on a shared instance, eviction is blind to key purpose: it quietly deletes idle distributed locks and pending queues with zero error logs! Worse, an attacker or scraper bot crawling thousands of cold URLs can flush your hot cache under LRU — whereas LFU tracks logarithmic access frequency and resists one-time scans.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs</code> against your disposable Redis to witness all three failures live under a <code>3mb</code> ceiling.</li>
  <li>Complete <code>chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs</code>:
    <ul>
      <li>Check <code>maxmemory-samples</code> and verify <code>OBJECT IDLETIME</code> under <code>allkeys-lru</code> (proving reading <code>IDLETIME</code> does not reset the clock, while <code>GET</code> resets it to <code>0</code>).</li>
      <li>Switch to <code>allkeys-lfu</code>, inspect <code>lfu-log-factor</code> and <code>lfu-decay-time</code>, and compare <code>OBJECT FREQ</code> of a newly created key (<code>5</code>, grace period) against a key hit 200 times (logarithmic counter, typically <code>8–14</code>).</li>
      <li>Switch to <code>volatile-lfu</code> under <code>maxmemory 3mb</code>, create protected keys (<code>labflow:lock:room-301</code>, <code>labflow:queue:emails</code>) with <strong>no TTL</strong>, warm a hot cache key (<code>labflow:cache:hot:rooms</code>, <code>EX 3600</code>) with 200 reads, record <code>hotFreqBeforeFlood</code> and compare it directly against <code>freq(new cold) = 5</code>, then flood 380 cold 8 KB bot-scan keys (<code>EX 600</code> — enough to exceed 3 MB and force eviction), and verify that lock, queue, and hot cache all survive while cold bot keys get evicted!</li>
      <li>Implement <code>auditTtlDiscipline(redis)</code> using <code>SCAN</code> (never <code>KEYS *</code>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Lesson 2.3</a>) to confirm zero cache keys lack TTL and zero lock/queue keys carry TTL.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Reproduce all three eviction failures (use your disposable port-6391 Redis!)
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs

# 2. Run your fixed LRU/LFU + TTL-discipline script
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs</code></pre>

<p>Starter snippet to complete in <code>khoi-dau/02-eviction-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// TODO 1: Audit TTL discipline across labflow:* using SCAN (never KEYS *)
async function auditTtlDiscipline(redis) {
  // Flag labflow:cache:* with TTL === -1  -&gt; cacheMissingTtl
  // Flag labflow:lock:* or labflow:queue:* with TTL &gt;= 0 -&gt; protectedHasTtl
  // Return { cacheMissingTtl, protectedHasTtl, ok }
}</code></pre>

<p><strong>Expected output (buggy run — your exact written/evicted counts may vary slightly with Redis version):</strong></p>
<div class="out">=== [BUGGY 1] noeviction AT CEILING ===
written=208 | writeError=OOM command not allowed when used memory &gt; 'maxmemory'.
GET labflow:lock:room-301 during OOM =&gt; "holder-A" (reads succeed while writes fail!)
=== [BUGGY 2] volatile-lru WITH ZERO TTL KEYS ===
SET labflow:cache:extra =&gt; ERROR: OOM command not allowed when used memory &gt; 'maxmemory'.
=== [BUGGY 3] allkeys-lru ON SHARED INSTANCE ===
evicted_keys:506 | lockAlive=0 | queueAlive=0
BUG: Blind eviction deleted idle lock/queue keys without any error or warning!</div>

<p><strong>Expected output (fixed run — <code>OBJECT FREQ</code> is probabilistic, typically 8–14 after 200 reads):</strong></p>
<div class="out">=== [FIXED 1] APPROXIMATE LRU (OBJECT IDLETIME) ===
maxmemory-samples=5 | idleBeforeGet=1s | idleCheckAgain=1s | idleAfterGet=0s
=== [FIXED 2] LOGARITHMIC LFU (OBJECT FREQ) ===
lfu-log-factor 10 lfu-decay-time 1 | freq(hot after 200 GETs)=13 | freq(new cold)=5
=== [FIXED 3] volatile-lfu + TTL DISCIPLINE UNDER BOT SCAN ===
hotFreqBeforeFlood=9 | evicted_keys:183
lockAlive=1 | queueAlive=1 | hotCacheAlive=1
TTL discipline audit: ok=true (cacheMissingTtl=0, protectedHasTtl=0)</div>

<p><strong>Done when:</strong> In the buggy run you see <code>OOM</code> on both <code>noeviction</code> and <code>volatile-lru</code> (0 TTLs) plus <code>lockAlive=0 | queueAlive=0</code> under <code>allkeys-lru</code> (with heavy eviction, e.g. <code>evicted_keys:506</code> across the 500-key flood); in the fixed run <code>idleAfterGet=0s</code>, you explicitly compare <code>hotFreqBeforeFlood &gt; freq(new cold)</code> (here <code>9 &gt; 5</code>, proving why cold bot-scan keys lose to the warmed hot key), <code>evicted_keys &gt; 0</code> (here <code>183</code> across the 380-key flood — proving eviction actually triggered under 3 MB), <code>lockAlive=1 | queueAlive=1 | hotCacheAlive=1</code>, and <code>TTL discipline audit: ok=true</code>.</p>

<div class="callout ok">
  <p><strong>Self-check question — Split two instances vs <code>volatile-lfu</code> on one Redis:</strong> Since <code>volatile-lfu</code> + TTL discipline just kept <code>labflow:lock:room-301</code> and <code>labflow:queue:emails</code> alive under the bot flood, why is splitting into <strong>two separate Redis instances</strong> still the cleanest production architecture, and when is <code>volatile-lfu</code> acceptable? <em>Answer to verify your reasoning:</em> Splitting isolates blast radius completely — one developer forgetting <code>EX</code> on a cache key or accidentally adding <code>EX</code> to a lock/queue key can never corrupt the other workload. It also lets each instance use the right eviction policy (<code>allkeys-lfu</code> for cache vs <code>noeviction</code> for locks/queues) and the right persistence posture (Posture 1 no-disk for cache vs Posture 4 AOF+RDB for queues — so cache churn never bloats AOF or wastes CoW RAM during fork). <code>volatile-lfu</code> on a shared instance is strictly a pragmatic fallback when cost or VPS constraints force a single instance, and only safe when backed by automated <code>SCAN</code> TTL audits.</p>
</div>

<h4>Task 3 — RDB snapshots, fork/Copy-on-Write, host kernel rules, and proper MISCONF recovery</h4>
<p><strong>Why this step:</strong> <code>BGSAVE</code> forks the Redis process (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Lesson 9.3</a>; see also <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-7-3-page-fault">OS 7.3 fork &amp; CoW</a>). Initially parent and child share memory pages, so fork itself is fast (~1 ms/GB, measured in <code>latest_fork_usec</code>). Every write during the save triggers <strong>Copy-on-Write (CoW)</strong>, duplicating modified 4 KB pages and pushing RSS up temporarily by 30–50% on write-heavy servers. When a shared VPS disk fills up — for instance, on 18/08/2026 the <code>cuongthai.com</code> VPS disk dropped to 1.8 GB during a Next.js build, causing a deploy to fail with <code>no space left on device</code>, and the exact same out-of-space mechanism will break <code>BGSAVE</code> — or when deploy permissions break <code>dir</code>, <code>BGSAVE</code> fails and Redis refuses writes with <code>MISCONF</code> so it stops pretending data is safe. Disabling <code>stop-writes-on-bgsave-error</code> hides the alarm while your backups stay broken!</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs</code>: it uses <code>batRedisTam</code> from <code>cong-cu/redis-tam.mjs</code>, makes a temporary Redis data dir read-only (<code>0500</code>), triggers <code>MISCONF</code>, and demonstrates why the 3 AM band-aid (<code>stop-writes-on-bgsave-error no</code>) leaves <code>rdb_last_bgsave_status=err</code> and <code>dump.rdb exists=false</code>.</li>
  <li>Complete <code>chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs</code> (<code>batRedisTam</code> startup/teardown and <code>parseInfo</code> are already wired for you): inspect RDB config, load 4,000 &times; 4 KB keys, run an idle <code>BGSAVE</code> vs a write-heavy <code>BGSAVE</code> (overwriting 3,000 keys during the save), record <code>latest_fork_usec</code>, RSS, and <code>rdb_last_cow_size</code>, then reproduce <code>MISCONF</code> and fix it cleanly by restoring permissions (<code>0755</code>) + running manual <code>BGSAVE</code> while keeping <code>stop-writes-on-bgsave-error=yes</code>!</li>
  <li>Review the two mandatory Linux VPS host kernel commands below (for Ubuntu/Debian production hosts running Redis directly or via Docker — do not run these on macOS, as <code>/proc</code> and <code>/sys</code> are Linux-only).</li>
</ol>

<pre><code class="language-bash"># 1. Reproduce MISCONF and the bad 3 AM band-aid
node chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs

# 2. Run your fixed BGSAVE CoW + proper MISCONF recovery script
node chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs</code></pre>

<p>Mandatory Linux VPS host settings (illustrative — cannot be run on macOS authoring machine; run on your Linux VPS host, NOT inside a Docker container):</p>
<pre><code class="language-bash"># On your Linux VPS host (persisted via /etc/sysctl.conf and systemd/rc.local):
sudo sysctl vm.overcommit_memory=1
echo never | sudo tee /sys/kernel/mm/transparent_hugepage/enabled
# Verify both before starting production Redis / Docker Compose:
cat /proc/sys/vm/overcommit_memory
cat /sys/kernel/mm/transparent_hugepage/enabled</code></pre>

<p><strong>Expected output (buggy run):</strong></p>
<div class="out">=== [BUGGY] MISCONF TRIGGERED BY READ-ONLY DIR ===
rdb_last_bgsave_status=err
SET labflow:booking:102 =&gt; MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are d...
=== [BUGGY] 3 AM BAND-AID (stop-writes-on-bgsave-error no) ===
SET after band-aid =&gt; OK | rdb_last_bgsave_status=err | dump.rdb exists=false
BUG: Writes look fine, but Redis is STILL failing to persist to disk silently!</div>

<p><strong>Expected output (fixed run — measured on macOS arm64):</strong></p>
<div class="out">=== [FIXED 1] RDB CONFIG ===
rdbchecksum=yes
dbfilename=dump.rdb
rdbcompression=yes
save=3600 1 300 100 60 10000
stop-writes-on-bgsave-error=yes
=== [FIXED 2] BGSAVE IDLE vs WRITE-HEAVY (FORK &amp; CoW) ===
Idle BGSAVE:  used=20.67M -&gt; 20.68M | rss=6.88M -&gt; 27.66M | latest_fork_usec=1726 | status=ok
Write BGSAVE: used=20.68M -&gt; 20.68M | rss=27.66M -&gt; 27.66M | latest_fork_usec=1058 | rdb_last_cow_size=0
dump.rdb written: 313881 bytes | rdb_changes_since_last_save=3000
=== [FIXED 3] PROPER MISCONF RECOVERY (NO BAND-AID) ===
Blocked during error (MISCONF)=true | stop-writes-on-bgsave-error=yes
After chmod 0755 + BGSAVE: rdb_last_bgsave_status=ok | SET resumed=OK</div>

<div class="callout warn">
  <p><strong>Why <code>rss=6.88M</code> looks smaller than <code>used=20.67M</code> and <code>rdb_last_cow_size=0</code> on macOS:</strong> Look closely at <code>Idle BGSAVE: used=20.67M ... rss=6.88M -&gt; 27.66M</code> — a naive ratio of ~0.33 would look like a Task 1 swap emergency! On native macOS, RSS updates lag behind rapid pipeline allocations (and macOS has no Linux <code>/proc/&lt;pid&gt;/smaps</code>, so <code>rdb_last_cow_size</code> always prints <code>0</code>). Because macOS RSS lags, <strong>do not use native macOS RSS to diagnose swap or Copy-on-Write spikes</strong>. To observe live <code>rdb_last_cow_size &gt; 0</code> and true CoW RSS growth during <code>BGSAVE</code>, run Task 3 on Linux or inside a Debian Docker container (<code>redis:7</code>).</p>
</div>

<p><strong>Done when:</strong> <code>Blocked during error (MISCONF)=true</code>, <code>stop-writes-on-bgsave-error=yes</code> stays untouched, and after <code>chmod 0755</code> + manual <code>BGSAVE</code> you get <code>rdb_last_bgsave_status=ok</code> and <code>SET resumed=OK</code>.</p>

<h4>Task 4 — AOF internals: deterministic RESP, appendfsync benchmark, BGREWRITEAOF, and safe repair</h4>
<p><strong>Why this step:</strong> AOF records every write command in plain RESP (<a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Lesson 9.4</a>; see also <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Lesson 1.3 RESP protocol</a>), rewriting non-deterministic commands like <code>EXPIRE 60</code> into absolute <code>PEXPIREAT &lt;unix-ms&gt;</code> so replay tomorrow yields identical state. Because AOF logs commands rather than state, 5,000 <code>INCR</code>s on one counter write 5,000 commands to disk until <code>BGREWRITEAOF</code> compacts them into a fresh base RDB. Meanwhile, choosing <code>appendfsync always</code> over <code>everysec</code> fsyncs on every write and crushes throughput by roughly an order of magnitude.</p>
<p><strong>What to do (broken into 4a / 4b / 4c — starter <code>khoi-dau/04-aof-fixed.mjs</code> already wires up <code>batRedisTam</code>, <code>parseInfo</code>, and a <code>runSetBenchmark(port)</code> helper so you never get stuck on server lifecycle or <code>redis-benchmark</code> output parsing):</strong></p>
<ol>
  <li>First run <code>node chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs</code> to see <code>appendfsync always</code> throughput and how 5,000 <code>INCR</code>s swell <code>.incr.aof</code> to ~285 KB for a single integer.</li>
  <li><strong>Part 4a — Multi-part AOF inspection &amp; <code>appendfsync</code> benchmark:</strong> Inside <code>khoi-dau/04-aof-fixed.mjs</code>, read AOF config, run <code>SET</code>, <code>INCR</code>, and <code>EXPIRE 60</code>, print <code>appendonlydir/</code>, <code>appendonly.aof.manifest</code>, and raw RESP from <code>.incr.aof</code>. Then call the provided <code>runSetBenchmark(PORT)</code> across <code>everysec</code>, <code>always</code>, and <code>no</code> and read <code>aof_delayed_fsync</code>. <em>Done when (4a):</em> <code>Contains PEXPIREAT: true</code> and <code>everysec</code> beats <code>always</code> by roughly an order of magnitude (here ~11&times; req/s and ~12&times; lower p50).</li>
  <li><strong>Part 4b — 5,000 <code>INCR</code>s &amp; <code>BGREWRITEAOF</code> compaction:</strong> Implement <code>waitAofRewriteDone(redis)</code>, write 5,000 <code>INCR</code>s to <code>labflow:views:home</code>, measure <code>aof_current_size</code> before and after <code>BGREWRITEAOF</code>, and inspect the new manifest. <em>Done when (4b):</em> <code>aof_current_size</code> shrinks by &gt;1,000&times;, <code>status=ok</code>, manifest <code>seq</code> increases, and <code>labflow:views:home=5000</code>.</li>
  <li><strong>Part 4c — Copy-first safe AOF truncation repair:</strong> Copy <code>appendonlydir/</code> to a backup folder FIRST via <code>fs.cpSync</code> (never run <code>--fix</code> on the live folder!), append a truncated RESP command to the copy's <code>.incr.aof</code>, verify <code>redis-check-aof</code> fails, repair with <code>redis-check-aof --fix</code> (passing <code>{ input: 'y&#92;n' }</code>), and re-check. <em>Done when (4c):</em> <code>redis-check-aof</code> catches the byte diff before <code>--fix</code> and reports <code>is valid</code> after <code>--fix</code> on the backup copy.</li>
</ol>

<pre><code class="language-bash"># 1. Reproduce appendfsync=always slowdown &amp; AOF bloat
node chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs

# 2. Run your fixed AOF inspection, benchmark, BGREWRITEAOF &amp; safe repair script
node chay/rd-lab-9/khoi-dau/04-aof-fixed.mjs</code></pre>

<p><strong>Expected output (buggy run — measured on authoring machine):</strong></p>
<div class="out">=== [BUGGY] appendfsync=always &amp; UNBOUNDED AOF BLOAT ===
Benchmark (always, n=2000): SET: 5376.34 requests per second, p50=8.631 msec
Counter labflow:views:home=5000 (just ONE integer!), yet appendonly.aof.1.incr.aof=285040 bytes
aof_current_size=285040 | aof_base_size=0 | auto-aof-rewrite-percentage=0
BUG: Without BGREWRITEAOF, 5,000 INCRs leave 5,000 RESP commands on disk forever.</div>

<p><strong>Expected output (fixed run — measured on authoring machine; your req/s and p50 ms will vary by CPU/SSD):</strong></p>
<div class="out">=== [FIXED 1] MULTI-PART AOF &amp; DETERMINISTIC RESP ===
config: auto-aof-rewrite-min-size 67108864 auto-aof-rewrite-percentage 100 appenddirname appendonlydir appendfsync everysec
files: appendonly.aof.1.base.rdb, appendonly.aof.1.incr.aof, appendonly.aof.manifest
manifest:
file appendonly.aof.1.base.rdb seq 1 type b
file appendonly.aof.1.incr.aof seq 1 type i startoffset 0
raw RESP in appendonly.aof.1.incr.aof:
*2 | $6 | SELECT | $1 | 0 | *3 | $3 | set | $14 | labflow:user:1 | $5 | cuong | *2 | $4 | incr | $18 | labflow:views:home | *3 | $9 | PEXPIREAT | $14 | labflow:user:1 | $13 | 1796566923743 |
Contains PEXPIREAT (deterministic rewrite of EXPIRE): true
=== [FIXED 2] appendfsync BENCHMARK (n=2000 SET) ===
everysec: SET: 60606.06 requests per second, p50=0.751 msec
always:   SET: 5509.64 requests per second, p50=9.015 msec
no:       SET: 64516.13 requests per second, p50=0.743 msec
aof_delayed_fsync=0
=== [FIXED 3] BGREWRITEAOF COMPACTION ===
Before rewrite: aof_current_size=195111 B | aof_base_size=88 B
After rewrite:  aof_current_size=116 B | aof_base_size=116 B | status=ok
Counter preserved: labflow:views:home=5000
files after rewrite: appendonly.aof.3.base.rdb, appendonly.aof.3.incr.aof, appendonly.aof.manifest
manifest after rewrite:
file appendonly.aof.3.base.rdb seq 3 type b
file appendonly.aof.3.incr.aof seq 3 type i startoffset 11004
=== [FIXED 4] SAFE AOF TRUNCATION REPAIR ON BACKUP COPY ===
Before --fix: AOF analyzed: filename=chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof, size=105, ok_up_to=74, ok_up_to_line=19, diff=31 | AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof is not valid. Use the --fix option to try fixing it.
During --fix: This will shrink the AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof from 105 bytes, with 31 bytes, to 74 bytes | Continue? [y/N]: Successfully truncated AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof
After --fix:  AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof is valid</div>

<p><strong>Done when:</strong> <code>Contains PEXPIREAT: true</code>, <code>everysec</code> is dramatically faster than <code>always</code> (here ~11&times; higher req/s and ~12&times; lower p50), <code>BGREWRITEAOF</code> shrinks <code>aof_current_size</code> by &gt;1,000&times; while keeping <code>labflow:views:home=5000</code>, and <code>redis-check-aof</code> reports <code>is valid</code> after <code>--fix</code> on the copy.</p>

<h4>Task 5 — Persistence postures, CONFIG REWRITE, LASTSAVE backup, and 5-step disaster restore</h4>
<p><strong>Why this step:</strong> Persistence is an RPO/RTO budget (<a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">Lesson 9.5</a>). For non-rebuildable data, <strong>Posture 4 (AOF everysec + RDB snapshots)</strong> gives RPO &le; 1s plus fast verified RDB backups — but three operational traps wreck real restores: (1) <code>CONFIG SET</code> without <code>CONFIG REWRITE</code> disappears on reboot (and <code>CONFIG REWRITE</code> fails if Redis started without a <code>redis.conf</code>); (2) polling <code>LASTSAVE</code> must handle 1-second Unix granularity and verify the copied RDB with <code>redis-check-rdb</code>; (3) when restoring <code>dump.rdb</code> onto a Posture-4 server after an accidental <code>FLUSHALL</code>, leaving <code>appendonlydir/</code> in place replays <code>FLUSHALL</code> (<code>DBSIZE=0</code>) — and even moving <code>appendonlydir/</code> aside while <code>redis.conf</code> still says <code>appendonly yes</code> causes Redis 7/8 to ignore <code>dump.rdb</code> and boot with <code>DBSIZE=0</code>!</p>
<p><strong>What to do (broken into 5a / 5b / 5c — starter <code>khoi-dau/05-restore-fixed.mjs</code> already provides <code>startWithConf</code>, <code>stopProc</code>, <code>waitAofReady</code>, and <code>parseInfo</code> so you can focus on persistence logic):</strong></p>
<ol>
  <li>First run <code>node chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs</code> to see all three traps live — including BOTH broken restore variants ending in <code>DBSIZE=0</code>!</li>
  <li><strong>Part 5a — Posture 4 + <code>CONFIG REWRITE</code> &amp; posture matrix:</strong> Use <code>startWithConf(confPath)</code> to apply Posture 4 (<code>appendonly yes</code>, <code>appendfsync everysec</code>, <code>save "900 1 300 100 60 10000"</code>, <code>stop-writes-on-bgsave-error yes</code>, <code>maxmemory-policy noeviction</code>) + <code>CONFIG REWRITE</code>, restart via <code>stopProc</code> + <code>startWithConf</code>, and verify <code>aof_enabled=1</code> survives. Also implement <code>choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup })</code> returning exact labels <code>POSTURE_1_NONE</code>, <code>POSTURE_2_RDB_ONLY</code>, <code>POSTURE_3_AOF_ONLY</code>, or <code>POSTURE_4_RDB_AND_AOF</code> for the three pre-filled workloads shown below. <em>Done when (5a):</em> <code>aof_enabled=1 | aof_last_write_status=ok | maxmemory-policy=noeviction</code> after restart, and the three workloads print <code>POSTURE_1_NONE</code>, <code>POSTURE_2_RDB_ONLY</code>, and <code>POSTURE_4_RDB_AND_AOF</code>.</li>
  <li><strong>Part 5b — Verified RDB backup (<code>backupAndVerifyRdb</code>):</strong> Load 20 LabFlow booking keys (<code>labflow:booking:1..20</code>), implement <code>backupAndVerifyRdb(redis, rdbSrc, rdbDst)</code> polling <code>LASTSAVE</code> + <code>rdb_bgsave_in_progress === '0'</code> + <code>rdb_last_bgsave_status === 'ok'</code>, copy to <code>dump-backup.rdb</code>, and verify with <code>redis-check-rdb</code>. <em>Done when (5b):</em> <code>backupVerified=true</code> with <code>RDB looks OK!</code>.</li>
  <li><strong>Part 5c — Unified 5-step disaster restore after <code>FLUSHALL</code> + Verification:</strong> Trigger <code>FLUSHALL</code> (<code>DBSIZE=0</code>), then execute the exact 5 steps + final Verification restart below:
    <ol>
      <li><strong>Step 1:</strong> Stop Redis cleanly (<code>stopProc</code>).</li>
      <li><strong>Step 2:</strong> Copy verified <code>dump-backup.rdb</code> into <code>dump.rdb</code>.</li>
      <li><strong>Step 3:</strong> Move old <code>appendonlydir</code> aside (<code>appendonlydir.old</code>) so AOF cannot replay <code>FLUSHALL</code>.</li>
      <li><strong>Step 4:</strong> Start Redis with AOF temporarily disabled (<code>startWithConf(confPath, ['--appendonly', 'no'])</code>) so Redis actually loads <code>dump.rdb</code>, then verify <code>DBSIZE=20</code> and <code>labflow:booking:1=room-1</code>.</li>
      <li><strong>Step 5:</strong> Re-enable AOF from the restored dataset (<code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code> + <code>waitAofReady</code>).</li>
    </ol>
    <strong>Verification (final check, not Step 6):</strong> Stop and restart Redis normally using <code>redis.conf</code> (without <code>--appendonly no</code>) and confirm <code>DBSIZE=20</code> and <code>aof_enabled=1</code> survive! <em>Done when (5c):</em> <code>Step 4 (boot --appendonly no): DBSIZE=20</code> and <code>Verify (normal restart with redis.conf after Step 5): DBSIZE=20 | aof_enabled=1</code>.
  </li>
</ol>

<pre><code class="language-bash"># 1. Reproduce all three persistence &amp; restore traps
node chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs

# 2. Run your fixed Posture-4 backup &amp; 5-step disaster restore drill
node chay/rd-lab-9/khoi-dau/05-restore-fixed.mjs</code></pre>

<p>Starter posture function &amp; pre-filled test cases in <code>khoi-dau/05-restore-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Return exact labels: 'POSTURE_1_NONE' | 'POSTURE_2_RDB_ONLY' | 'POSTURE_3_AOF_ONLY' | 'POSTURE_4_RDB_AND_AOF'
function choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup }) {
  // TODO 5a-1: implement decision rules
}

// Pre-filled test calls in khoi-dau/05-restore-fixed.mjs:
choosePersistencePosture({ rebuildable: true,  maxLossSeconds: Infinity, needsFastBackup: false }); // -&gt; POSTURE_1_NONE
choosePersistencePosture({ rebuildable: false, maxLossSeconds: 60,       needsFastBackup: true  }); // -&gt; POSTURE_2_RDB_ONLY
choosePersistencePosture({ rebuildable: false, maxLossSeconds: 1,        needsFastBackup: true  }); // -&gt; POSTURE_4_RDB_AND_AOF</code></pre>

<p>Production Linux 5-step restore runbook (same exact 5 steps + Verification as Part 5c and the solution):</p>
<pre><code class="language-bash"># Step 1: Stop Redis cleanly so it does not overwrite your backup file
sudo systemctl stop redis-server
# Step 2: Copy verified backup into dir/dbfilename with redis ownership
sudo cp /backup/dump-verified.rdb /var/lib/redis/dump.rdb
sudo chown redis:redis /var/lib/redis/dump.rdb
# Step 3: Move old appendonlydir aside so AOF cannot replay FLUSHALL
sudo mv /var/lib/redis/appendonlydir /var/lib/redis/appendonlydir.old
# Step 4: Boot with AOF temporarily disabled so Redis loads dump.rdb, then verify DBSIZE
sudo sed -i 's/^appendonly yes/appendonly no/' /etc/redis/redis.conf
sudo systemctl start redis-server
redis-cli DBSIZE
# Step 5: Re-enable AOF from restored data and persist back to redis.conf
redis-cli CONFIG SET appendonly yes
redis-cli CONFIG REWRITE
# Verification: Normal restart using redis.conf to confirm data &amp; AOF survive
sudo systemctl restart redis-server
redis-cli DBSIZE &amp;&amp; redis-cli INFO persistence | grep aof_enabled</code></pre>

<p><strong>Expected output (buggy run):</strong></p>
<div class="out">=== [BUGGY 1] CONFIG REWRITE WITHOUT redis.conf ===
CONFIG REWRITE =&gt; ERROR: ERR The server is running without a config file
=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===
Before restart: aof_enabled=1 | After restart (forgot CONFIG REWRITE): aof_enabled=0
=== [BUGGY 3] FAILED RDB RESTORE WHILE AOF WINS STARTUP ===
After accidental FLUSHALL: DBSIZE=0
Buggy restore A (copied dump.rdb, kept appendonlydir):            DBSIZE=0 (AOF replayed FLUSHALL!)
Buggy restore B (moved appendonlydir, conf still appendonly=yes): DBSIZE=0 (ignored dump.rdb!)</div>

<p><strong>Expected output (fixed run):</strong></p>
<div class="out">=== [FIXED 1] POSTURE 4 + CONFIG REWRITE SURVIVED RESTART ===
aof_enabled=1 | aof_last_write_status=ok | maxmemory-policy=noeviction
=== [FIXED 2] VERIFIED BACKUP (LASTSAVE POLL + redis-check-rdb) ===
backupVerified=true | checkLine=[offset 635] &#92;o/ RDB looks OK! &#92;o/
=== [FIXED 3] 5-STEP DISASTER RESTORE (AFTER FLUSHALL) ===
After FLUSHALL: DBSIZE=0
Step 4 (boot --appendonly no): DBSIZE=20 | labflow:booking:1=room-1 | rdb_last_load_keys_loaded=20
Verify (normal restart with redis.conf after Step 5): DBSIZE=20 | aof_enabled=1
=== [FIXED 4] PERSISTENCE POSTURE MATRIX ===
Pure room-list cache:    POSTURE_1_NONE
Analytics view counters: POSTURE_2_RDB_ONLY
Booking queue &amp; ledger:  POSTURE_4_RDB_AND_AOF</div>

<p><strong>Done when:</strong> All three parts (5a, 5b, 5c) pass: <code>backupVerified=true</code> with <code>RDB looks OK!</code>, <code>Step 4 (boot --appendonly no): DBSIZE=20</code>, <code>Verify (normal restart with redis.conf after Step 5): DBSIZE=20 | aof_enabled=1</code>, and all three posture labels match.</p>

<h4>Task 6 — 2 AM incident audit: fix four silent production bugs on LabFlow's 6 GB VPS</h4>
<p><strong>Why this step:</strong> In real work, outages rarely arrive as textbook single-topic drills — they combine sizing, eviction, RDB safety, and config persistence all at once. <code>chay/rd-lab-9/khoi-dau/06-incident-audit.mjs</code> simulates a pull request configuring Redis for LabFlow on a 6 GB VPS (1,024 MB Redis budget) with <strong>four silent bugs</strong> spanning Lessons 9.1–9.5.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-9/khoi-dau/06-incident-audit.mjs</code> and read the four <code>[FAIL]</code> lines carefully — they are your audit clues.</li>
  <li>Inspect the configuration and sample key writes in <code>khoi-dau/06-incident-audit.mjs</code>, diagnose all four silent production bugs spanning Lessons 9.1–9.5 yourself, and fix them directly in the script (open Hint 2 or Hint 3 only if you get stuck).</li>
  <li>Re-run until every gate shows <code>[PASS]</code> and the final line outputs <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>

<pre><code class="language-bash"># Run before fixing (fails 0/4), inspect the 4 [FAIL] clues, then fix and re-run until 4/4
node chay/rd-lab-9/khoi-dau/06-incident-audit.mjs</code></pre>

<p><strong>Expected output (before fixing — use these four <code>[FAIL]</code> lines as your audit clues):</strong></p>
<div class="out">[FAIL] Check 1 (9.1 Sizing): maxmemory=960MB (93.8% of 1024MB budget; must be 60%-70%)
[FAIL] Check 2 (9.2 Eviction &amp; TTL): policy=allkeys-lru, cacheTTL=-1, lockTTL=60, queueTTL=-1
[FAIL] Check 3 (9.3 RDB &amp; MISCONF): stop-writes-on-bgsave-error=no, rdb_last_bgsave_status=ok
[FAIL] Check 4 (9.4-9.5 Posture &amp; REWRITE): aof_enabled=1, appendfsync=everysec, confHasAof=false, rdbCheckOk=true
AUDIT RESULT: 0/4 passed</div>

<p><strong>Done when:</strong> All four gates print <code>[PASS]</code> and the final line reads <code>AUDIT RESULT: 4/4 passed</code> (see Reference Solution below only after you pass).</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Sizing maxmemory at 90–95% of RAM from current used_memory.</strong> <em>Symptom:</em> Everything looks calm at 2 PM, then at midnight a scheduled <code>BGSAVE</code> or <code>BGREWRITEAOF</code> triggers Linux OOM killer (<code>Exited (137)</code>) — and the kernel kills the largest process (the Redis parent, not the child!). <em>Root cause:</em> <code>used_memory</code> excludes Copy-on-Write page duplication during fork (30–50% RSS spike on write-heavy workloads), peak spikes (<code>used_memory_peak</code>), and OS swap danger (<code>mem_fragmentation_ratio &lt; 1.0</code>). <em>Fix:</em> Size from <code>used_memory_peak</code> + fork headroom, cap <code>maxmemory</code> at 60–70% of the Redis RAM budget, and treat <code>mem_fragmentation_ratio &lt; 1.0</code> as an immediate swap emergency.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Running cache, locks, and queues on one Redis with allkeys-lru (or volatile-lru with missing TTLs).</strong> <em>Symptom:</em> Under traffic spikes or a scraper bot scan, active distributed locks or queued jobs vanish silently with zero Redis error logs; OR a "safe" <code>volatile-lru</code> server suddenly starts throwing <code>OOM</code> on writes. <em>Root cause:</em> Eviction has zero knowledge of business meaning, and <code>volatile-*</code> silently degrades to <code>noeviction</code> when no key has a TTL. <em>Fix:</em> Split cache Redis (<code>allkeys-lfu</code>, Posture 1) from durable data Redis (<code>noeviction</code>, Posture 4). If you must share one VPS instance, enforce strict TTL discipline (TTL only on cache keys) + <code>volatile-lfu</code> + automated <code>SCAN</code> TTL audits.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Silencing MISCONF with stop-writes-on-bgsave-error no, or restoring dump.rdb while appendonly yes is active.</strong> <em>Symptom:</em> Writes resume after a 3 AM band-aid, then a crash loses hours of data because <code>dump.rdb</code> was never written; OR after copying a verified <code>dump.rdb</code> back into place, Redis restarts with <code>DBSIZE = 0</code>. <em>Root cause:</em> Disabling <code>stop-writes-on-bgsave-error</code> hides broken disk/permissions/overcommit instead of fixing them; and whenever <code>appendonly yes</code> is configured, Redis prioritizes AOF (replaying your <code>FLUSHALL</code> or booting empty) and completely ignores <code>dump.rdb</code>. <em>Fix:</em> Always fix the root cause behind <code>MISCONF</code> and confirm <code>rdb_last_bgsave_status:ok</code>; for RDB restore, move <code>appendonlydir</code> aside AND boot with <code>appendonly no</code>, verify <code>DBSIZE</code>, then run <code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code>.</p>
</div>

<ul>
  <li><strong>Using <code>sleep 5</code> instead of polling <code>LASTSAVE</code> in backup scripts:</strong> <em>Symptom:</em> Works on a 10 MB dev DB, silently copies a half-written or stale snapshot on a 2 GB DB. <em>Fix:</em> Poll <code>rdb_bgsave_in_progress === '0'</code> and <code>LASTSAVE &gt; before</code> (accounting for 1-second Unix resolution), verify <code>rdb_last_bgsave_status === 'ok'</code>, and run <code>redis-check-rdb</code> automatically on every backup.</li>
  <li><strong>Running <code>redis-check-aof --fix</code> directly on the live <code>appendonlydir/</code>:</strong> <em>Symptom:</em> Permanent loss of every command after the corrupted byte offset. <em>Fix:</em> Always copy the entire <code>appendonlydir/</code> first, inspect the diff reported by <code>redis-check-aof</code>, and only then run <code>--fix</code>.</li>
  <li><strong>Trusting a managed cloud Redis to have Posture 4 by default:</strong> <em>Symptom:</em> Architecture diagram says durable, but a node failover wipes all data. <em>Fix:</em> Run <code>CONFIG GET appendonly save maxmemory-policy</code> against the real endpoint and test a real restore to a staging node.</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Thinking direction (all 6 tasks — no spoilers)</summary>
  <ul>
    <li><strong>Task 1:</strong> What are the three threshold zones of <code>mem_fragmentation_ratio</code>, and why must the cold-start flag be checked before any numeric threshold? Which <code>redis-cli</code> flag ranks keys by real byte usage instead of element count?</li>
    <li><strong>Task 2:</strong> Which non-blocking command iterates keys in batches without stalling single-threaded Redis, and how do you avoid N sequential round trips when checking TTLs? Why does LFU beat LRU when cold keys arrive once?</li>
    <li><strong>Task 3:</strong> During <code>MISCONF</code> recovery, which safety flag must stay untouched, and what underlying OS cause actually stopped <code>BGSAVE</code> from writing <code>dump.rdb</code>?</li>
    <li><strong>Task 4:</strong> Why must background AOF rewrite finish before reading <code>aof_current_size</code>, and what safety step must happen before running any repair tool on <code>appendonlydir/</code>?</li>
    <li><strong>Task 5:</strong> What is the time resolution of <code>LASTSAVE</code>, and when Redis starts with both <code>dump.rdb</code> and AOF enabled in <code>redis.conf</code>, which file wins?</li>
    <li><strong>Task 6:</strong> Map each <code>[FAIL]</code> line back to its lesson: 9.1 fork-safe sizing band, 9.2 eviction policy &amp; TTL discipline, 9.3 RDB error gate, and 9.4–9.5 persisting runtime config to disk.</li>
  </ul>
</details>
<details><summary>Hint 2 — Concrete checkpoints &amp; pitfalls (Tasks 1–6)</summary>
  <ul>
    <li><strong>Task 1:</strong> Check <code>isColdOrJustFlushed</code> first, then swap emergency (<code>&lt; 1.0</code>) and high fragmentation (<code>&gt; 1.5</code>). For <code>--memkeys</code>, pass <code>--memkeys-samples 0</code> so hashes are measured without sampling bias. For <code>planMemorySizing</code>, check both that <code>maxmemoryRatio</code> is within <code>0.6–0.7</code> and that <code>peakMb + forkHeadroomMb &lt;= hostRedisBudgetMb</code>.</li>
    <li><strong>Task 2:</strong> Loop <code>redis.scan</code> with <code>MATCH labflow:*</code> until the cursor returns <code>'0'</code>, and pipeline <code>TTL</code> calls for each batch (<code>TTL === -1</code> means no expiry; <code>TTL &gt;= 0</code> means an expiry is set).</li>
    <li><strong>Task 3:</strong> Restore folder permissions to <code>0755</code>, trigger a manual <code>BGSAVE</code>, poll <code>INFO persistence</code> until <code>rdb_bgsave_in_progress === '0'</code>, and confirm <code>rdb_last_bgsave_status === 'ok'</code> — writes unblock automatically.</li>
    <li><strong>Task 4:</strong> Poll <code>aof_rewrite_in_progress === '0'</code> after <code>BGREWRITEAOF</code>, use the provided <code>runSetBenchmark(PORT)</code> helper, copy <code>appendonlydir/</code> with <code>fs.cpSync</code> first, and feed <code>'y&#92;n'</code> via <code>execFileSync</code>'s <code>input</code> option for <code>redis-check-aof --fix</code>.</li>
    <li><strong>Task 5:</strong> Handle <code>LASTSAVE</code>'s 1-second Unix resolution so <code>nowSave &gt; before</code> strictly advances; during Step 4 of restore, moving <code>appendonlydir</code> aside is not enough if <code>redis.conf</code> still has <code>appendonly yes</code>.</li>
    <li><strong>Task 6:</strong> Audit four exact spots in <code>06-incident-audit.mjs</code>: (1) <code>maxmemory</code> inside <code>redis.conf</code> vs 60–70% of 1,024 MB; (2) <code>maxmemory-policy</code> plus which key prefixes should vs should not have TTL; (3) <code>stop-writes-on-bgsave-error</code>; (4) persisting <code>CONFIG SET appendonly yes</code> back to <code>redis.conf</code>.</li>
  </ul>
</details>
<details><summary>Hint 3 — Near-solution walkthrough (Tasks 1–6)</summary>
  <ul>
    <li><strong>Tasks 1 &amp; 2:</strong> In <code>classifyFragmentation</code>: <code>if (isColdOrJustFlushed) return 'IGNORE_COLD'; if (ratio &lt; 1.0) return 'SWAP_EMERGENCY'; if (ratio &gt; 1.5) return 'HIGH_FRAGMENTATION'; return 'HEALTHY';</code>. In <code>auditTtlDiscipline</code>: <code>const [next, keys] = await redis.scan(cursor, 'MATCH', 'labflow:*', 'COUNT', 200)</code>, pipeline <code>p.ttl(k)</code>, flag <code>labflow:cache:*</code> with <code>ttl === -1</code> and <code>labflow:lock:*</code> / <code>labflow:queue:*</code> with <code>ttl &gt;= 0</code>.</li>
    <li><strong>Tasks 3 &amp; 4:</strong> Task 3 calls <code>fs.chmodSync(WORK, 0o755)</code> + <code>await redis.bgsave()</code> + <code>await waitBgsaveDone(redis)</code> without touching <code>stop-writes-on-bgsave-error</code>. Task 4 copies <code>aofDir</code> with <code>fs.cpSync(aofDir, copyDir, { recursive: true })</code>, appends a broken RESP snippet to the copy, and runs <code>execFileSync('redis-check-aof', ['--fix', copyIncrRel], { input: 'y&#92;n', encoding: 'utf8' })</code>.</li>
    <li><strong>Task 5:</strong> Before <code>bgsave()</code>, if <code>Math.floor(Date.now() / 1000) &lt;= before</code>, wait <code>1100 ms</code> so <code>LASTSAVE</code> strictly increments. For Step 4 of the 5-step restore, start with <code>startWithConf(confPath, ['--appendonly', 'no'])</code>, verify <code>DBSIZE === 20</code>, then in Step 5 run <code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code> + <code>waitAofReady</code>, and finally run the Verification restart via <code>startWithConf(confPath)</code>.</li>
    <li><strong>Task 6 (exact 4 fixes):</strong> (1) Change <code>maxmemory 960mb</code> &rarr; <code>maxmemory 665mb</code> (64.9% of 1,024 MB); (2) Change <code>maxmemory-policy allkeys-lru</code> &rarr; <code>volatile-lfu</code> (or <code>volatile-lru</code>), add <code>'EX', 300</code> to <code>labflow:cache:rooms:all</code>, and remove <code>'EX', 60</code> from <code>labflow:lock:room-A201</code>; (3) Change <code>stop-writes-on-bgsave-error no</code> &rarr; <code>yes</code>; (4) Add <code>await redis.config('REWRITE')</code> right after <code>await redis.config('SET', 'appendonly', 'yes')</code> and keep <code>await waitAofReady(redis)</code> before <code>BGSAVE</code>.</li>
  </ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Memory forensics, <code>--memkeys</code> &amp; 60–70% sizing</td><td>1.5</td><td><code>--memkeys</code> catches <code>labflow:heavy_report</code>; all 4 fragmentation states match; <code>planMemorySizing</code> gives 665 MB and <code>safe=true</code></td></tr>
    <tr><td>Task 2 — Eviction traps, LRU/LFU &amp; TTL discipline</td><td>1.5</td><td>Reproduces all 3 failures; <code>OBJECT IDLETIME</code> resets only on <code>GET</code>; <code>OBJECT FREQ</code> hot &gt; 5; <code>volatile-lfu</code> keeps lock, queue, and hot cache alive with <code>audit.ok=true</code></td></tr>
    <tr><td>Task 3 — RDB fork/CoW &amp; proper <code>MISCONF</code> fix</td><td>1.5</td><td>Measures <code>BGSAVE</code> + <code>latest_fork_usec</code>; reproduces <code>MISCONF</code>; recovers with <code>stop-writes-on-bgsave-error=yes</code> intact</td></tr>
    <tr><td>Task 4 — Multi-part AOF, <code>appendfsync</code>, rewrite &amp; repair</td><td>1.5</td><td>Shows <code>PEXPIREAT</code> in raw RESP; benchmarks all 3 <code>appendfsync</code> modes; <code>BGREWRITEAOF</code> shrinks log &gt;1,000&times;; <code>redis-check-aof --fix</code> succeeds on copy</td></tr>
    <tr><td>Task 5 — Posture 4, <code>CONFIG REWRITE</code>, backup &amp; 5-step restore</td><td>2</td><td>Proves <code>CONFIG SET</code> loss without <code>REWRITE</code>; verifies backup with <code>redis-check-rdb</code>; restores <code>DBSIZE=20</code> after <code>FLUSHALL</code> and survives normal restart</td></tr>
    <tr><td>Task 6 — 2 AM VPS incident audit</td><td>2</td><td>All four checks print <code>[PASS]</code> and final summary outputs <code>AUDIT RESULT: 4/4 passed</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 buggy + 6 fixed scripts run cleanly with exit code 0 and zero leftover processes</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
  <p>Full runnable solution files live in <code>chay/rd-lab-9/giai/</code> (run all 12 scripts end-to-end with <code>node chay/rd-lab-9/giai/run-all.mjs</code>). Key logic and why each design decision matters:</p>

  <p><strong>1. Task 1 — Memory forensics, fragmentation classifier &amp; fork-safe sizing (<code>giai/01-memory-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">function classifyFragmentation(ratio, isColdOrJustFlushed = false) {
  if (isColdOrJustFlushed) return 'IGNORE_COLD';
  if (ratio &lt; 1.0) return 'SWAP_EMERGENCY';
  if (ratio &gt; 1.5) return 'HIGH_FRAGMENTATION';
  return 'HEALTHY';
}

function planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 }) {
  const maxmemoryMb = Math.floor(hostRedisBudgetMb * maxmemoryRatio);
  const forkHeadroomMb = Math.ceil(peakMb * 0.5);
  const requiredMb = peakMb + forkHeadroomMb;
  const safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb;
  return { maxmemoryMb, forkHeadroomMb, requiredMb, safe };
}
// Why: size from used_memory_peak (not average) + 50% fork/CoW buffer, keeping maxmemory at 60-70% of RAM budget.</code></pre>

  <p><strong>2. Task 2 — Non-blocking SCAN TTL audit &amp; volatile-lfu shield (<code>giai/02-eviction-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">async function auditTtlDiscipline(redis) {
  const cacheMissingTtl = [];
  const protectedHasTtl = [];
  let cursor = '0';
  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', 'labflow:*', 'COUNT', 200);
    cursor = next;
    if (keys.length === 0) continue;
    const p = redis.pipeline();
    for (const k of keys) p.ttl(k);
    const ttls = await p.exec();
    for (let i = 0; i &lt; keys.length; i++) {
      const key = keys[i], ttl = ttls[i][1];
      if (key.startsWith('labflow:cache:') &amp;&amp; ttl === -1) cacheMissingTtl.push(key);
      if ((key.startsWith('labflow:lock:') || key.startsWith('labflow:queue:')) &amp;&amp; ttl &gt;= 0) {
        protectedHasTtl.push(key);
      }
    }
  } while (cursor !== '0');
  return { cacheMissingTtl, protectedHasTtl, ok: cacheMissingTtl.length === 0 &amp;&amp; protectedHasTtl.length === 0 };
}
// Why: volatile-lfu only evicts keys with TTL and preserves high-frequency hot cache against cold bot scans,
// while lock/queue keys without TTL remain untouchable.</code></pre>

  <p><strong>3. Task 3 — Proper MISCONF recovery without disabling safety gate (<code>giai/03-rdb-cow-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Fix root cause (directory permission 0755) while keeping stop-writes-on-bgsave-error=yes
fs.chmodSync(WORK, 0o755);
await redis.bgsave();
const persRecovered = await waitBgsaveDone(redis);
const writeRecovered = await redis.set('labflow:booking:after_fix', 'persisted');
// Why: as soon as BGSAVE succeeds (rdb_last_bgsave_status=ok), Redis automatically re-enables writes.</code></pre>

  <p><strong>4. Task 4 — Safe AOF compaction &amp; copy-first truncation repair (<code>giai/04-aof-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Compact 5,000 INCRs into one compact base RDB + bump manifest seq
await redis.bgrewriteaof();
const pAfterRewrite = await waitAofRewriteDone(redis);

// ALWAYS copy appendonlydir before running redis-check-aof --fix
const copyDir = path.join(WORK, 'appendonlydir-copy-for-fix');
fs.cpSync(aofDir, copyDir, { recursive: true });
execFileSync('redis-check-aof', ['--fix', copyIncrRel], { input: 'y&#92;n', encoding: 'utf8' });
// Why: --fix truncates everything after the first corrupt offset; copying first lets you inspect what gets dropped.</code></pre>

  <p><strong>5. Task 5 — LASTSAVE-polling verified backup &amp; 5-step RDB restore (<code>giai/05-restore-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Safe backup: handle 1-second LASTSAVE granularity + poll rdb_bgsave_in_progress + redis-check-rdb
const before = await redis.lastsave();
if (Math.floor(Date.now() / 1000) &lt;= before) await new Promise((r) =&gt; setTimeout(r, 1100));
await redis.bgsave();
// ... wait until rdb_bgsave_in_progress === '0' &amp;&amp; nowSave &gt; before &amp;&amp; rdb_last_bgsave_status === 'ok'
fs.copyFileSync(rdbSrc, rdbDst);
execFileSync('redis-check-rdb', [path.relative(process.cwd(), rdbDst)], { encoding: 'utf8' });

// Unified 5-step restore after FLUSHALL + Verification:
// Step 1: Stop Redis -&gt; Step 2: Copy dump-backup.rdb to dump.rdb -&gt; Step 3: Rename appendonlydir -&gt; appendonlydir.old
// Step 4: Start with ['--appendonly', 'no'] so Redis loads dump.rdb and verify DBSIZE=20
// Step 5: Re-enable AOF via CONFIG SET appendonly yes + CONFIG REWRITE (triggers fresh base rewrite from restored data)
// Verification: Restart normally with redis.conf (no --appendonly no) and confirm DBSIZE=20 &amp; aof_enabled=1</code></pre>

  <p><strong>6. Task 6 — Fixed 2 AM VPS audit configuration (<code>giai/06-incident-audit-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Fixed redis.conf + live CONFIG REWRITE:
// maxmemory 665mb (64.9% of 1024 MB budget), maxmemory-policy volatile-lfu,
// stop-writes-on-bgsave-error yes, appendfsync everysec,
// labflow:cache:rooms:all with EX 300, lock &amp; queue with no TTL,
// plus CONFIG SET appendonly yes + CONFIG REWRITE (wait for AOF rewrite before BGSAVE).</code></pre>

  <p><strong>Verified output from running the fixed Task 6 audit:</strong></p>
  <div class="out">[PASS] Check 1 (9.1 Sizing): maxmemory=665MB (64.9% of 1024MB budget; must be 60%-70%)
[PASS] Check 2 (9.2 Eviction &amp; TTL): policy=volatile-lfu, cacheTTL=300, lockTTL=-1, queueTTL=-1
[PASS] Check 3 (9.3 RDB &amp; MISCONF): stop-writes-on-bgsave-error=yes, rdb_last_bgsave_status=ok
[PASS] Check 4 (9.4-9.5 Posture &amp; REWRITE): aof_enabled=1, appendfsync=everysec, confHasAof=true, rdbCheckOk=true
AUDIT RESULT: 4/4 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Startup RTO benchmark (before vs after BGREWRITEAOF):</strong> Write 50,000 <code>INCR</code> commands into an AOF-enabled temp Redis with <code>auto-aof-rewrite-percentage 0</code>, stop and restart it while timing milliseconds until <code>PING</code> succeeds (remember Redis returns <code>-LOADING</code> during replay!). Then run <code>BGREWRITEAOF</code>, restart again, and measure the startup speedup. <em>Done when:</em> you log both restart durations and see the compacted restart beat the bloated replay cleanly.</li>
  <li><strong>Eviction defense against cache-busting DoS:</strong> Simulate a scraper sending 1,000 random one-off URL cache misses (<code>labflow:cache:url:&lt;uuid&gt;</code>) while 10 real hot keys are read continuously under <code>maxmemory 3mb</code>. Compare hot-key survival rate between <code>volatile-lru</code> (<code>maxmemory-samples 5</code> vs <code>10</code>) and <code>volatile-lfu</code>. <em>Done when:</em> your script prints survival counts for both policies and proves LFU retains significantly more hot keys.</li>
  <li><strong>Off-host backup verification cron:</strong> Extend Task 5's <code>backupAndVerifyRdb()</code> to timestamp filenames (<code>dump-YYYY-MM-DD-HHMM.rdb</code>), compute a SHA-256 checksum, retain only the latest 7 backups (so unrotated backup files never exhaust the shared VPS disk via the same out-of-space failure as <code>cuongthai.com</code> on 18/08/2026, when the VPS disk dropped to 1.8 GB during a Next.js build and broke deploy with <code>no space left on device</code>), and run an automated restore smoke test on a secondary temp port checking <code>DBSIZE</code>. <em>Done when:</em> your script outputs checksum, rotated file count &le; 7, and verified restored <code>DBSIZE</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where you do this at work:</strong> Every backend team running Redis in Docker Compose or on a cloud VM owns four recurring jobs from this lab: capacity planning (preventing OOM kills during background saves), separating cache vs durable instances (or enforcing eviction/TTL policies), fixing <code>MISCONF</code> / latency alerts at 2 AM without breaking durability, and running periodic restore drills so backups are proven rather than hoped for.</p>
<ul>
  <li><strong>Interview Q1: "Redis reports <code>used_memory</code> = 4 GB on an 8 GB box, why did the Linux OOM killer still kill it during backup — and what does <code>mem_fragmentation_ratio = 0.85</code> mean?"</strong><br>
  <em>Model answer:</em> During <code>BGSAVE</code> or <code>BGREWRITEAOF</code>, Redis forks and Copy-on-Write duplicates every modified 4 KB page (or 2 MB if Transparent Huge Pages is left enabled!), spiking RSS by 30–50% on write-heavy servers; when the box runs out of RAM, the kernel OOM killer kills the largest process (the Redis parent). Therefore <code>maxmemory</code> should sit around 60–70% of RAM based on <code>used_memory_peak</code>, with Linux host <code>vm.overcommit_memory=1</code> and <code>THP=never</code>. A ratio of <code>0.85</code> means RSS is smaller than <code>used_memory</code> — the OS has swapped Redis memory to disk, turning single-threaded operations into multi-millisecond stalls; fix by adding RAM or shrinking the dataset.</li>
  <li><strong>Interview Q2: "Our Redis runs cache, sessions, and BullMQ/Stream queues on one server. What happens if we use <code>noeviction</code>, <code>allkeys-lru</code>, or <code>volatile-lru</code>?"</strong><br>
  <em>Model answer:</em> With <code>noeviction</code>, hitting <code>maxmemory</code> fails all writes with <code>OOM</code> while reads still succeed (half-broken app). With <code>allkeys-lru</code>, eviction is blind to key roles and silently deletes idle queues, locks, or sessions with no error. With <code>volatile-lru</code>, forgetting TTL on cache keys silently degrades it into <code>noeviction</code>. The clean production answer is two Redis instances: cache with <code>allkeys-lfu</code>/<code>allkeys-lru</code> (no persistence) and data/queues with <code>noeviction</code> + Posture 4 (AOF everysec + RDB).</li>
  <li><strong>Interview Q3: "How do you choose between RDB and AOF, and why does copying <code>dump.rdb</code> back into place sometimes restore zero keys?"</strong><br>
  <em>Model answer:</em> Treat persistence as an RPO/RTO budget: pure cache uses none; RDB-only risks losing up to the <code>save</code> window (e.g., 60s) but restarts fast; AOF <code>everysec</code> loses at most ~1 second with minimal throughput cost (~10&times;+ faster than <code>always</code>) and needs <code>BGREWRITEAOF</code> so startup replay stays short; Posture 4 (both RDB + AOF) is the default for non-rebuildable data. When restoring from <code>dump.rdb</code> on an AOF-enabled server, Redis prioritizes AOF on startup and ignores <code>dump.rdb</code> — you must stop Redis, move <code>appendonlydir/</code> aside, boot with <code>appendonly no</code> to load <code>dump.rdb</code>, verify <code>DBSIZE</code>, then re-enable AOF via <code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">used_memory vs used_memory_rss</span><span class="v">Allocator total compared against maxmemory vs OS resident memory; ratio &lt; 1.0 signals a swap emergency.</span></div>
  <div class="kv"><span class="k">--memkeys vs --bigkeys</span><span class="v">SCAN-based CLI tools: --memkeys ranks keys by real byte size, whereas --bigkeys ranks by element/field count.</span></div>
  <div class="kv"><span class="k">maxmemory-policy</span><span class="v">One of 8 rules deciding whether writes fail (noeviction) or which keys get evicted (allkeys-* vs volatile-*, LRU/LFU/random/TTL).</span></div>
  <div class="kv"><span class="k">Copy-on-Write (CoW)</span><span class="v">Pages shared after fork() are copied only when modified by the parent during BGSAVE or BGREWRITEAOF; THP makes each copy 512&times; larger.</span></div>
  <div class="kv"><span class="k">MISCONF</span><span class="v">Redis refusing writes because RDB persistence failed (stop-writes-on-bgsave-error yes) — fix disk/permissions/overcommit instead of muting it.</span></div>
  <div class="kv"><span class="k">appendfsync everysec</span><span class="v">Default AOF sync mode: background fsync once per second (RPO &le; 1s) at near-zero throughput cost compared to always.</span></div>
  <div class="kv"><span class="k">BGREWRITEAOF</span><span class="v">Forks a child to compact a bloated command log into a fresh multi-part base RDB + new manifest sequence.</span></div>
  <div class="kv"><span class="k">CONFIG REWRITE</span><span class="v">Persists live CONFIG SET changes back into redis.conf so they survive the next server restart.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Read all four memory numbers (<code>used_memory</code>, <code>_rss</code>, <code>_dataset</code>, <code>_peak</code>), find heavy keys by byte with <code>--memkeys</code>, treat <code>mem_fragmentation_ratio &lt; 1.0</code> as a swap emergency, and cap <code>maxmemory</code> at 60–70% of RAM budget for fork/CoW headroom.</li>
  <li>Never run cache and durable locks/queues under <code>allkeys-*</code> eviction; split instances by role, or enforce strict TTL discipline (audited via <code>SCAN</code>) with <code>volatile-lfu</code> to survive both memory pressure and bot scans.</li>
  <li>Keep <code>vm.overcommit_memory=1</code> and <code>THP=never</code> on the Linux host, and fix <code>MISCONF</code> at its root cause (disk space, permissions, overcommit) instead of disabling <code>stop-writes-on-bgsave-error</code>.</li>
  <li>Use <code>appendfsync everysec</code> + periodic <code>BGREWRITEAOF</code> for AOF, and always back up <code>appendonlydir/</code> before running <code>redis-check-aof --fix</code>.</li>
  <li>For non-rebuildable data, run Posture 4 (AOF + RDB) persisted with <code>CONFIG REWRITE</code>, verify every backup via <code>LASTSAVE</code> polling + <code>redis-check-rdb</code>, and remember that RDB restore requires moving <code>appendonlydir/</code> aside AND booting with <code>appendonly no</code> before re-enabling AOF.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Official Redis Command Reference</span><span class="lc-sub">Exact specifications for INFO, MEMORY STATS, MEMORY USAGE, MEMORY DOCTOR, OBJECT IDLETIME/FREQ, BGSAVE, LASTSAVE, BGREWRITEAOF, and CONFIG REWRITE.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis — Redis Client for Node.js</span><span class="lc-sub">Official documentation for executing Redis admin commands (info, config, bgsave, bgrewriteaof, scan, call) and pipelining from Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Reference for node:child_process, node:fs, and node:net used to automate Redis backups, verification tools, and disaster-restore drills.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Lab thực hành · Bộ nhớ, đẩy khoá và lưu lâu dài</span>
<h2>Giữ Redis của LabFlow sống khoẻ trên VPS 6 GB: soi bộ nhớ, kỷ luật đẩy khoá, RDB/AOF và khôi phục thảm hoạ</h2>
<p class="lead">Tự tay chạy sáu bài diễn tập production (vận hành thật) trên Redis thật và ioredis: chẩn đoán RAM thật sự đi đâu, ngăn đẩy nhầm khoá giữ chỗ và hàng đợi, đo fork/sao-chép-khi-ghi khi BGSAVE và cứu lỗi MISCONF đúng cách, mổ xẻ và nén nhật ký AOF nhiều phần, diễn tập sao lưu có kiểm chứng cùng khôi phục 5 bước sau FLUSHALL, rồi vượt qua bài kiểm toán sự cố lúc 2 giờ sáng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-5">Lab 5</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-6">Lab 6</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-7">Lab 7</a> và <a href="/courses/redis/learn?lessonSlug=rd-lab-8">Lab 8</a>, nhóm của bạn đang vận hành <strong>LabFlow</strong> (nền tảng đặt phòng lab, mượn thiết bị IoT và hàng đợi việc nền của đồ án SWP391) trên một VPS (máy chủ ảo riêng) 6 GB RAM chạy sau Cloudflare và nginx qua Docker Compose — dùng chung RAM và đĩa với Next.js, Express và PostgreSQL, y hệt kiến trúc thật của <code>cuongthai.com</code>. Chính kiến trúc VPS 6 GB đó từng dính hai pha thót tim thật: container bị nhân Linux giết vì hết RAM (<code>Exited (137)</code>) khi bộ nhớ tăng vọt, và đĩa VPS còn 1,8 GB khi build Next.js làm một lần deploy chết vì <code>no space left on device</code> (ngày 18/08/2026). Nay đội vận hành mở sáu ticket khẩn trên máy Redis của bạn (được cấp ngân sách 1.024 MB trong tổng 6 GB RAM):</p>
<ul>
  <li><strong>RAM tăng bí ẩn và đổ lỗi nhầm thủ phạm:</strong> Bảng giám sát chỉ vẽ <code>used_memory</code> và đặt <code>maxmemory</code> tới 95% ngân sách; có người chạy <code>--bigkeys</code> rồi đổ tội cho một hash bộ đếm 600 trường vô hại trong khi bỏ lọt một hash báo cáo nặng hơn 200 KB (<a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">Bài 9.1</a>).</li>
  <li><strong>Web hỏng nửa vời và khoá/hàng đợi tự bốc hơi:</strong> Lúc tải cao, mọi lệnh ghi nổ <code>OOM</code> (hết bộ nhớ) trong khi lệnh đọc vẫn chạy bình thường; đổi sang <code>volatile-lru</code> vẫn nổ <code>OOM</code> vì không khoá nào có TTL (thời hạn sống); chuyển sang <code>allkeys-lru</code> thì hết báo lỗi nhưng lại âm thầm xoá sạch khoá giữ phòng và hàng đợi email (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Bài 9.2</a>).</li>
  <li><strong>Lỗi MISCONF lúc 3 giờ sáng và cách vá nguy hiểm:</strong> Sau một lần deploy (triển khai), thư mục dữ liệu Redis bị chuyển thành chỉ-đọc; <code>BGSAVE</code> thất bại, lệnh ghi báo <code>MISCONF</code>, và một bạn trực đêm vội gõ <code>CONFIG SET stop-writes-on-bgsave-error no</code> cho im cảnh báo — khiến Redis vẫn nhận ghi mà hoàn toàn không có bản lưu nào trên đĩa (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Bài 9.3</a>).</li>
  <li><strong>Ghi chậm rì và nhật ký AOF phình to:</strong> Ai đó bật <code>appendfsync always</code> (làm thông lượng tụt hơn 10 lần) và tắt tự động ghi lại AOF, để 5.000 lệnh <code>INCR</code> chiếm cả trăm kilobyte đĩa chỉ để lưu đúng một con số nguyên (<a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Bài 9.4</a>).</li>
  <li><strong>Cấu hình tự mất và khôi phục ra rỗng:</strong> Bật AOF bằng <code>CONFIG SET</code> mà quên <code>CONFIG REWRITE</code> (khởi động lại là quay về tắt); rồi sau một pha lỡ tay <code>FLUSHALL</code>, chép bản sao lưu <code>dump.rdb</code> vào chỗ cũ xong bật máy lên vẫn thấy <code>DBSIZE = 0</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">Bài 9.5</a>).</li>
  <li><strong>Kiểm toán PR sự cố 2 giờ sáng:</strong> Bốn lỗi bộ nhớ và lưu lâu dài đang ẩn trong script cấu hình Redis cho VPS — không cái nào báo lỗi lúc mới bật, nhưng cả bốn đều chực chờ phát nổ khi có tải hoặc sập máy.</li>
</ul>

<div class="note-ct">
  <p><strong>Liên tưởng đời thường cho Chương 9:</strong> Hãy coi Redis như <strong>chiếc tủ lạnh đặt ngay cạnh bếp</strong> — lấy đồ cực nhanh, chứa được ít, mất điện là hỏng hết đồ tươi. <strong>Eviction (đẩy khoá)</strong> là chuyện dọn tủ khi chật cứng: <code>noeviction</code> là đóng sập cửa không cho cất thêm hộp mới nhưng vẫn cho mở lấy hộp cũ; <code>volatile-*</code> là chỉ dọn những hộp có dán tem hạn sử dụng (TTL); còn <code>allkeys-lru</code> trên chiếc tủ dùng chung sẽ vứt luôn hộp thuốc quan trọng đang nằm yên trong góc! <strong>RDB</strong> là chụp một tấm ảnh toàn bộ tủ vài phút một lần, nơi <strong>fork + Copy-on-Write (sao-chép-khi-ghi)</strong> chỉ photo lại đúng ngăn nào bạn vừa xáo trộn trong lúc đang chụp ảnh. <strong>AOF</strong> là cuốn sổ ghi chép từng món bỏ vào/lấy ra theo thứ tự, còn <strong>BGREWRITEAOF</strong> là chép lại cuốn sổ dày cộp ấy thành một tờ kiểm kê một trang sạch gọn.</p>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Máy chủ VPS 6 GB</span><span class="lz-v">Nhân Linux (vm.overcommit_memory=1, THP=never) + dung lượng đĩa + Docker Compose chia RAM cho Next.js, Express, PostgreSQL và Redis</span></div>
  <div class="lz-layer"><span class="lz-k">Ngân sách RAM Redis (1.024 MB)</span><span class="lz-v">Đặt maxmemory ở 60–70% (~665 MB) + chừa 30–40% khoảng trống cho fork/CoW để BGSAVE hay BGREWRITEAOF không gọi OOM killer (exit 137)</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa kiểm đẩy khoá &amp; TTL</span><span class="lz-v">Tách riêng máy cache với máy dữ liệu, HOẶC dùng volatile-lfu kèm kỷ luật TTL chặt (chỉ labflow:cache:* có TTL, tuyệt đối không đặt TTL cho labflow:lock:* hay labflow:queue:*)</span></div>
  <div class="lz-layer"><span class="lz-k">Tư thế bền vững số 4</span><span class="lz-v">AOF (appendfsync everysec, RPO &le; 1 giây) + ảnh chụp RDB (sao lưu kiểm chứng bằng hỏi vòng LASTSAVE + redis-check-rdb), ghi bền xuống đĩa qua CONFIG REWRITE</span></div>
</div>

<p><strong>Thời lượng dự kiến:</strong> 85–115 phút. Lab này luyện trọn vẹn cả năm bài của Chương 9: <a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">9.1 Bộ nhớ thật sự đi đâu</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">9.2 maxmemory và tám chính sách đẩy khoá</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">9.3 RDB: ảnh chụp, fork và sao-chép-khi-ghi</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">9.4 AOF: cuốn nhật ký mọi lượt ghi</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">9.5 Chọn tư thế bền vững, và khôi phục</a> (xem thêm góc thực chiến ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 cấu trúc dữ liệu tiết kiệm RAM</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 vận hành Redis</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-7-3-page-fault">OS 7.3 fork &amp; sao-chép-khi-ghi</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-2-swap">OS 8.2 swap &amp; thrashing</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS 8.4 sự cố exit 137</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 volume</a>; phần cấu hình cứng và ACL sẽ học ở <a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Chương 10</a>, nhân bản ở <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Chương 11</a> và chẩn đoán tổng hợp ở <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Chương 12</a>).</p>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li><strong>Tôi tự kiểm toán được bộ nhớ Redis mà không đoán mò:</strong> phân biệt <code>used_memory</code>, <code>used_memory_rss</code>, <code>used_memory_dataset</code> và <code>used_memory_peak</code>; bóc chi phí phụ trong <code>MEMORY STATS</code>; bắt thủ phạm nặng byte bằng <code>--memkeys</code> thay vì <code>--bigkeys</code>; phân loại phân mảnh (đặc biệt vùng khẩn cấp <code>&lt; 1,0</code> bị tráo ra đĩa); và chọn trần <code>maxmemory</code> 60–70% ngân sách RAM để chừa chỗ cho fork/CoW.</li>
  <li><strong>Tôi chọn và ép được chính sách đẩy khoá an toàn:</strong> tái hiện bất đối xứng đọc/ghi của <code>noeviction</code>, bẫy thoái hoá của <code>volatile-*</code> và xoá mù của <code>allkeys-lru</code>; soi <code>OBJECT IDLETIME</code> và <code>OBJECT FREQ</code> logarit; bảo vệ khoá nóng trước bot quét bằng LFU; và kiểm toán kỷ luật TTL bằng <code>SCAN</code>.</li>
  <li><strong>Tôi đo được fork/CoW của RDB và cứu lỗi MISCONF đúng quy trình:</strong> đo thời gian fork và diễn biến RSS khi <code>BGSAVE</code>, giải thích vì sao <code>vm.overcommit_memory=1</code> và <code>THP=never</code> phải đặt trên máy chủ Linux, và gỡ <code>MISCONF</code> bằng cách sửa lỗi gốc thay vì tắt <code>stop-writes-on-bgsave-error</code>.</li>
  <li><strong>Tôi vận hành và sửa chữa được nhật ký AOF nhiều phần:</strong> đọc RESP thô trong <code>appendonlydir/*.incr.aof</code> (thấy <code>EXPIRE</code> biến thành <code>PEXPIREAT</code>), đo tốc độ 3 chế độ <code>appendfsync</code> (<code>everysec</code>, <code>always</code>, <code>no</code>), nén AOF phình bằng <code>BGREWRITEAOF</code>, và sửa tệp AOF bị cắt cụt an toàn trên bản sao bằng <code>redis-check-aof --fix</code>.</li>
  <li><strong>Tôi sao lưu có kiểm chứng và khôi phục trọn vẹn sau thảm hoạ:</strong> giữ thay đổi qua khởi động lại bằng <code>CONFIG REWRITE</code>, hỏi vòng <code>LASTSAVE</code> + kiểm bản sao bằng <code>redis-check-rdb</code>, và chạy đúng quy trình khôi phục RDB 5 bước mà không bị AOF đè mất dữ liệu.</li>
</ul>

<div class="callout ok">
  <p><strong>Đạt khi (toàn bộ lab):</strong></p>
  <ul>
    <li>Cả sáu script lỗi tái hiện đúng triệu chứng thật (<code>--bigkeys</code> chọn nhầm hash, OOM + xoá mù lock/queue, <code>MISCONF</code> + vá sai, <code>always</code> chậm + AOF phình, khôi phục sai ra <code>DBSIZE=0</code> và <code>AUDIT RESULT: 0/4 passed</code>).</li>
    <li>Cả sáu script lời giải vượt qua toàn bộ bất biến (<code>--memkeys</code> tóm đúng <code>labflow:heavy_report</code>, <code>lockAlive=1</code> / <code>queueAlive=1</code> / <code>hotCacheAlive=1</code>, cứu <code>MISCONF</code> mà vẫn giữ <code>stop-writes-on-bgsave-error=yes</code>, thấy <code>PEXPIREAT</code> + nén <code>BGREWRITEAOF</code> + sửa bản sao AOF hợp lệ, khôi phục <code>DBSIZE=20</code> sống sót qua khởi động lại, và <code>AUDIT RESULT: 4/4 passed</code>).</li>
  </ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ (chạy thẳng <code>.mjs</code>), gói <code>ioredis</code> có sẵn và Redis 7.4+ (<code>redis-server</code>, <code>redis-cli</code>, <code>redis-benchmark</code>, <code>redis-check-rdb</code>, <code>redis-check-aof</code>). Mọi output đo trong bài được chạy thật trên máy soạn (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — số byte tuyệt đối, mili giây và số phép/giây trên máy bạn sẽ khác.</p>
<p><strong>Lưu ý cổng kết nối và hàm dựng Redis tạm:</strong> Nhiệm vụ 1 và 2 nối vào một máy Redis bên ngoài qua biến <code>REDIS_PORT</code> (mặc định <code>6379</code>; rất nên dùng cổng <code>6391</code> trên máy Redis dùng một lần). Nhiệm vụ 3 và 4 (cùng <code>05-restore-buggy.mjs</code>) nhập hàm <code>batRedisTam(port, extraArgs)</code> từ tệp dùng chung <code>cong-cu/redis-tam.mjs</code> ở thư mục gốc <code>lab-redis-ch9/</code> (khối 📦 bên dưới ghi tệp này): hàm này tự bật một <code>redis-server</code> tạm biệt lập trên <code>127.0.0.1:&lt;port&gt;</code> kèm các cờ cấu hình tuỳ chọn (ví dụ <code>['--dir', WORK, '--appendonly', 'yes']</code>) và trả về đối tượng <code>{ port, tat }</code> để bạn gọi <code>await srv.tat()</code> trong khối <code>finally</code> tắt sạch khi xong. Nhiệm vụ 5 (<code>05-restore-fixed.mjs</code>) và 6 (<code>06-incident-audit.mjs</code>) có sẵn hai hàm <code>startWithConf</code>/<code>stopProc</code> ngay trong khung để bật/tắt với tệp <code>redis.conf</code> tạm mà không bao giờ đụng tới Redis chính của bạn.</p>

<div class="callout danger">
  <p><strong>CẢNH BÁO — CHỈ chạy Nhiệm vụ 1 &amp; 2 trên Redis dùng một lần!</strong> Cả bốn script của Nhiệm vụ 1–2 (<code>01-*</code>, <code>02-*</code>) đều gọi <code>FLUSHDB</code> ở đầu và trong <code>finally</code>; Nhiệm vụ 2 còn sửa <code>maxmemory</code> (<code>3mb</code> &rarr; <code>0</code>) và <code>maxmemory-policy</code> (<code>noeviction</code>). <strong>Tuyệt đối đừng chỉ vào máy Redis đang chứa dữ liệu của Lab 1–8 hay bất kỳ dự án thật nào.</strong> Hãy bật một máy Redis dùng một lần ở cổng riêng (ví dụ <code>redis-server --port 6391 --save "" --appendonly no</code> hoặc một container Docker <code>lab9-redis</code> mới ở cổng <code>6391</code>) rồi truyền <code>REDIS_PORT=6391</code>.</p>
</div>

<pre><code class="language-bash"># Cách A — Container Docker Debian dùng một lần cho Nhiệm vụ 1 &amp; 2 (redis:7 dùng jemalloc; redis:7-alpine dùng libc!)
docker run -d --name lab9-redis -p 127.0.0.1:6391:6379 redis:7

# Cách B — Redis cài trực tiếp dùng một lần (cũng cần cho Nhiệm vụ 3–6 vì script tự bật redis-server tạm &amp; gọi redis-check-*)
# macOS: brew install redis   |   Ubuntu/WSL: sudo apt install redis-server redis-tools
redis-server --port 6391 --save "" --appendonly no --daemonize yes
redis-cli -p 6391 PING
redis-server --version
node -v</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-redis-ch9/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-9 (11 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-redis-ch9 &amp;&amp; cd lab-redis-ch9
mkdir -p chay/rd-lab-9/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-redis-ch9",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "5.11.1"
  }
}
EOF

cat &gt; cong-cu/redis-tam.mjs &lt;&lt;'EOF'
// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(18610);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === 'EPERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (EPERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs
// Tinh huong hong: chi nhin used_memory, dung --bigkeys de tim "ke an RAM",
// va dat maxmemory = 95% RAM may chu (bo qua chi phi phu, dinh used_memory_peak va fork/CoW).
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const map = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#') || !line.includes(':')) continue;
    const idx = line.indexOf(':');
    map[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return map;
}

const redis = new Redis({ host: HOST, port: PORT });

try {
  await redis.flushdb();

  // 1) Tao 3.000 khoa chuoi ti hon (chi 8 byte gia tri) -&gt; chi phi phu dict + header rat lon
  const p1 = redis.pipeline();
  for (let i = 0; i &lt; 3000; i++) {
    p1.set(&#96;labflow:ping:&#36;{i}&#96;, '12345678');
  }
  await p1.exec();

  // 2) Tao 2 hash tuong phan:
  //    - labflow:tiny_fields: 600 truong, moi truong la so nguyen nho (nhieu phan tu, it byte)
  //    - labflow:heavy_report: chi 40 truong, nhung moi truong 4 KB (~160 KB tong, it phan tu, nhieu byte!)
  const p2 = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) p2.hset('labflow:tiny_fields', &#96;f&#36;{i}&#96;, String(i));
  const chunk4k = 'X'.repeat(4096);
  for (let i = 0; i &lt; 40; i++) p2.hset('labflow:heavy_report', &#96;sec_&#36;{i}&#96;, chunk4k);
  await p2.exec();

  // 3) Kiem tra ngay tho: chi doc used_memory + chay --bigkeys
  const info = parseInfo(await redis.info('memory'));
  console.log('=== [BUGGY] NAIVE MEMORY CHECK ===');
  console.log(&#96;used_memory_human: &#36;{info.used_memory_human}&#96;);
  console.log(&#96;Naive maxmemory plan (95% of 1024 MB budget): &#36;{Math.round(1024 * 0.95)} MB  &lt;-- NO FORK/CoW HEADROOM!&#96;);

  const bigkeysRaw = execFileSync('redis-cli', ['-h', HOST, '-p', String(PORT), '--bigkeys'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const biggestHashLine = bigkeysRaw.split('&#92;n').find((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash found '));
  console.log(&#96;--bigkeys winner (hash): &#36;{biggestHashLine ? biggestHashLine.trim() : 'none'}&#96;);

  const tinyBytes = await redis.call('MEMORY', 'USAGE', 'labflow:tiny_fields', 'SAMPLES', '0');
  const heavyBytes = await redis.call('MEMORY', 'USAGE', 'labflow:heavy_report', 'SAMPLES', '0');
  console.log(&#96;Actual bytes -&gt; tiny_fields=&#36;{tinyBytes} B vs heavy_report=&#36;{heavyBytes} B&#96;);
  console.log('BUG: --bigkeys ranked by FIELD COUNT (600 &gt; 40) and missed the 160+ KB heavy_report hash!');
} finally {
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs
// Khung khoi dau cho Nhiệm vụ 1 — Dien cac cho TODO de phan tich bo nho chuan production.
// CANH BAO: Script goi flushdb() -&gt; CHI chay tren Redis dung mot lan (vi du REDIS_PORT=6391)!
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const map = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#') || !line.includes(':')) continue;
    const idx = line.indexOf(':');
    map[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return map;
}

function parseMemoryStats(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

// TODO 1: Viet ham classifyFragmentation(ratio, isColdOrJustFlushed)
// - Neu isColdOrJustFlushed === true -&gt; tra 'IGNORE_COLD'
// - Neu ratio &lt; 1.0 -&gt; tra 'SWAP_EMERGENCY'
// - Neu ratio &gt; 1.5 -&gt; tra 'HIGH_FRAGMENTATION'
// - Nguoc lai -&gt; tra 'HEALTHY'
function classifyFragmentation(ratio, isColdOrJustFlushed = false) {
  // TODO: implement
  return 'UNKNOWN';
}

// TODO 2: Viet ham planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 })
// - Tinh maxmemoryMb = Math.floor(hostRedisBudgetMb * maxmemoryRatio)
// - Tinh forkHeadroomMb = Math.ceil(peakMb * 0.5) (du phong CoW 50% cua dinh)
// - Tinh requiredMb = peakMb + forkHeadroomMb
// - safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb
// - Tra ve { maxmemoryMb, forkHeadroomMb, requiredMb, safe }
function planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 }) {
  // TODO: implement
  return { maxmemoryMb: 0, forkHeadroomMb: 0, requiredMb: 0, safe: false };
}

const redis = new Redis({ host: HOST, port: PORT });

try {
  await redis.flushdb();

  // Tao lai cung tap du lieu voi ban buggy
  const p1 = redis.pipeline();
  for (let i = 0; i &lt; 3000; i++) p1.set(&#96;labflow:ping:&#36;{i}&#96;, '12345678');
  await p1.exec();

  const p2 = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) p2.hset('labflow:tiny_fields', &#96;f&#36;{i}&#96;, String(i));
  const chunk4k = 'X'.repeat(4096);
  for (let i = 0; i &lt; 40; i++) p2.hset('labflow:heavy_report', &#96;sec_&#36;{i}&#96;, chunk4k);
  await p2.exec();

  // TODO 3: Doc 4 con so tu INFO memory + chi phi phu tu MEMORY STATS + MEMORY DOCTOR
  // Goi y: const mem = parseInfo(await redis.info('memory'));
  //        const stats = parseMemoryStats(await redis.call('MEMORY', 'STATS'));
  console.log('=== [FIXED] 4 MEMORY NUMBERS (INFO memory) ===');
  console.log('TODO 3: in used_memory, used_memory_rss, used_memory_dataset, used_memory_peak, mem_fragmentation_ratio, mem_allocator');

  console.log('=== OVERHEAD BREAKDOWN (MEMORY STATS) ===');
  console.log('TODO 3: in keys.count, keys.bytes-per-key, overhead.total, dataset.bytes, dataset.percentage, clients.normal, replication.backlog, aof.buffer');

  // TODO 4: Chay redis-cli --memkeys --memkeys-samples 0 bang execFileSync de tim thu pham theo BYTE (heavy_report)
  console.log('=== BYTE-RANKED CULPRIT (--memkeys) ===');
  console.log('TODO 4: in dong "Biggest ... hash found ..." tu --memkeys');

  // TODO 5: Goi MEMORY DOCTOR + redis.config('GET', 'activedefrag', 'active-defrag-ignore-bytes', 'active-defrag-threshold-lower'),
  //         kiem thu classifyFragmentation tren 4 tinh huong (0.85, 1.08, 1.72, 9.0 cold)
  //         va goi planMemorySizing cho VPS 6 GB (ngan sach Redis 1024 MB, dinh 420 MB, ti le 0.65)
  console.log('=== FRAGMENTATION &amp; ACTIVE DEFRAG ===');
  console.log(&#96;classify(0.85)=&#36;{classifyFragmentation(0.85)} | classify(1.08)=&#36;{classifyFragmentation(1.08)} | classify(1.72)=&#36;{classifyFragmentation(1.72)} | classify(9.0, cold)=&#36;{classifyFragmentation(9.0, true)}&#96;);

  const plan = planMemorySizing({ hostRedisBudgetMb: 1024, peakMb: 420, maxmemoryRatio: 0.65 });
  console.log('=== SIZING PLAN (VPS 6 GB -&gt; Redis budget 1024 MB, peak 420 MB) ===');
  console.log(&#96;maxmemory=&#36;{plan.maxmemoryMb} MB (65%) | forkHeadroom=&#36;{plan.forkHeadroomMb} MB | required=&#36;{plan.requiredMb} MB | safe=&#36;{plan.safe}&#96;);
} finally {
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs
// Tinh huong hong: cham tran maxmemory voi 3 cau hinh sai pho bien:
// (1) noeviction: ghi loi OOM nhung doc GET van chay -&gt; web hong nua voi;
// (2) volatile-lru khi KHONG khoa nao co TTL -&gt; thoai hoa am tham thanh noeviction;
// (3) allkeys-lru tren may dung chung -&gt; xoa mat khoa lock va hang doi khong mot loi bao!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

const redis = new Redis({ host: HOST, port: PORT });

async function fillUntilOom(prefix, payload, ttlSec = 0) {
  let written = 0;
  let firstErr = null;
  for (let i = 0; i &lt; 600; i++) {
    try {
      if (ttlSec &gt; 0) await redis.set(&#96;&#36;{prefix}:&#36;{i}&#96;, payload, 'EX', ttlSec);
      else await redis.set(&#96;&#36;{prefix}:&#36;{i}&#96;, payload);
      written++;
    } catch (err) {
      firstErr = err.message;
      break;
    }
  }
  return { written, firstErr };
}

try {
  await redis.flushdb();
  await redis.config('SET', 'maxmemory', '3mb');
  await redis.config('SET', 'maxmemory-policy', 'noeviction');

  // 1) noeviction: ghi cham tran -&gt; OOM, nhung doc GET van OK
  await redis.set('labflow:lock:room-301', 'holder-A');
  await redis.rpush('labflow:queue:emails', '{"to":"sv@fpt.edu.vn","type":"booking"}');
  const pad8k = 'D'.repeat(8192);
  const res1 = await fillUntilOom('labflow:cache:page', pad8k, 0);
  const readDuringOom = await redis.get('labflow:lock:room-301');
  console.log('=== [BUGGY 1] noeviction AT CEILING ===');
  console.log(&#96;written=&#36;{res1.written} | writeError=&#36;{res1.firstErr}&#96;);
  console.log(&#96;GET labflow:lock:room-301 during OOM =&gt; "&#36;{readDuringOom}" (reads succeed while writes fail!)&#96;);

  // 2) volatile-lru khi 0 khoa co TTL -&gt; van OOM y het noeviction!
  await redis.config('SET', 'maxmemory-policy', 'volatile-lru');
  let volatileErr = 'none';
  try {
    await redis.set('labflow:cache:extra', pad8k);
  } catch (err) {
    volatileErr = err.message;
  }
  console.log('=== [BUGGY 2] volatile-lru WITH ZERO TTL KEYS ===');
  console.log(&#96;SET labflow:cache:extra =&gt; ERROR: &#36;{volatileErr}&#96;);

  // 3) allkeys-lru tren may dung chung -&gt; day mat khoa lock &amp; queue quan trong!
  await redis.config('SET', 'maxmemory-policy', 'allkeys-lru');
  // Ghi them nhieu khoa cache moi de ep eviction quet qua cac khoa cu dang nam im (lock &amp; queue)
  for (let i = 0; i &lt; 500; i++) {
    await redis.set(&#96;labflow:cache:flood:&#36;{i}&#96;, pad8k);
  }
  const lockAlive = await redis.exists('labflow:lock:room-301');
  const queueAlive = await redis.exists('labflow:queue:emails');
  const statsRaw = await redis.info('stats');
  const evictedLine = statsRaw.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('evicted_keys:'));
  console.log('=== [BUGGY 3] allkeys-lru ON SHARED INSTANCE ===');
  console.log(&#96;&#36;{evictedLine} | lockAlive=&#36;{lockAlive} | queueAlive=&#36;{queueAlive}&#96;);
  console.log('BUG: Blind eviction deleted idle lock/queue keys without any error or warning!');
} finally {
  await redis.config('SET', 'maxmemory', '0').catch(() =&gt; {});
  await redis.config('SET', 'maxmemory-policy', 'noeviction').catch(() =&gt; {});
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs
// Khung khoi dau Nhiệm vụ 2 — Dien TODO de:
// (1) Soi OBJECT IDLETIME (LRU) va OBJECT FREQ (LFU: khoi diem 5, 200 luot doc -&gt; logarit);
// (2) Chung minh LFU bao ve khoa nong khoi dot quet bot (scan resistance) duoi maxmemory;
// (3) Ep ky luat TTL (chi cache:* co TTL; lock:* &amp; queue:* KHONG co TTL) + volatile-lfu,
//     va viet ham auditTtlDiscipline() phat hien vi pham.
// CANH BAO: Script goi flushdb() va doi maxmemory -&gt; CHI chay tren Redis dung mot lan (vi du REDIS_PORT=6391)!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 6379);
const HOST = process.env.REDIS_HOST || '127.0.0.1';
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

// TODO 1: Viet ham auditTtlDiscipline(redis)
// - Dung SCAN (KHONG dung KEYS *) duyet het cac khoa tien to labflow:*
// - Neu khoa bat dau bang 'labflow:cache:' ma TTL === -1 -&gt; ghi vao cacheMissingTtl
// - Neu khoa bat dau bang 'labflow:lock:' hoac 'labflow:queue:' ma TTL &gt;= 0 -&gt; ghi vao protectedHasTtl
// - Tra ve { cacheMissingTtl, protectedHasTtl, ok: cacheMissingTtl.length === 0 &amp;&amp; protectedHasTtl.length === 0 }
async function auditTtlDiscipline(redis) {
  // TODO: implement
  return { cacheMissingTtl: [], protectedHasTtl: [], ok: false };
}

const redis = new Redis({ host: HOST, port: PORT });

try {
  await redis.flushdb();

  // TODO 2: Thu OBJECT IDLETIME duoi allkeys-lru (kiem chung doc IDLETIME khong reset, GET moi reset ve 0)
  console.log('=== [FIXED 1] APPROXIMATE LRU (OBJECT IDLETIME) ===');
  console.log('TODO 2: in maxmemory-samples, idleBeforeGet, idleCheckAgain, idleAfterGet');

  // TODO 3: Thu OBJECT FREQ duoi allkeys-lfu (tao khoa 'hot' doc 200 lan vs 'cold' moi tao = 5)
  console.log('=== [FIXED 2] LOGARITHMIC LFU (OBJECT FREQ) ===');
  console.log('TODO 3: in lfu-log-factor, lfu-decay-time, freq(hot after 200 GETs), freq(new cold)');

  // TODO 4: Dat maxmemory=3mb, maxmemory-policy=volatile-lfu:
  //         - Tao khoa bao ve labflow:lock:room-301 &amp; labflow:queue:emails KHONG co TTL
  //         - Tao khoa nong labflow:cache:hot:rooms co TTL 3600 va doc 200 lan -&gt; ghi nhan hotFreqBeforeFlood
  //         - Do du khoa de vuot tran 3 MB (vi du 380 khoa bot scan 8 KB, co TTL 600) ep eviction
  //         - Doi chieu hotFreqBeforeFlood (&gt; 5) voi freq(new cold) (= 5)
  //         - Kiem chung: lock &amp; queue song 100%, hot key song sot nho LFU, evicted_keys &gt; 0,
  //           va auditTtlDiscipline(redis).ok === true
  console.log('=== [FIXED 3] volatile-lfu + TTL DISCIPLINE UNDER BOT SCAN ===');
  const audit = await auditTtlDiscipline(redis);
  console.log(&#96;TODO 4: audit.ok=&#36;{audit.ok} (hoan thien TODO 1 &amp; TODO 4 de dat lockAlive=1, queueAlive=1, hotCacheAlive=1, evicted_keys &gt; 0)&#96;);
} finally {
  await redis.config('SET', 'maxmemory', '0').catch(() =&gt; {});
  await redis.config('SET', 'maxmemory-policy', 'noeviction').catch(() =&gt; {});
  await redis.flushdb().catch(() =&gt; {});
  redis.disconnect();
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs
// Tinh huong hong: thu muc du lieu Redis bi chi-doc (chmod 500) -&gt; BGSAVE that bai -&gt; MISCONF,
// va phan xa SAI luc 3 gio sang: tat stop-writes-on-bgsave-error = no de "sua loi nhanh"!
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19123);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t3-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const srv = await batRedisTam(PORT, ['--dir', WORK, '--save', '3600 1 300 100 60 10000']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  await redis.set('labflow:booking:101', 'room-A201');
  // Gia lap su co quyen so huu sau deploy: thu muc dir thanh chi-doc (0500)
  fs.chmodSync(WORK, 0o500);
  await redis.bgsave();
  // Cho bgsave con ket thuc voi loi
  for (let i = 0; i &lt; 40; i++) {
    const p = parseInfo(await redis.info('persistence'));
    if (p.rdb_bgsave_in_progress === '0' &amp;&amp; p.rdb_last_bgsave_status === 'err') break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  const pErr = parseInfo(await redis.info('persistence'));
  let misconfMsg = 'none';
  try {
    await redis.set('labflow:booking:102', 'room-B102');
  } catch (err) {
    misconfMsg = err.message;
  }

  console.log('=== [BUGGY] MISCONF TRIGGERED BY READ-ONLY DIR ===');
  console.log(&#96;rdb_last_bgsave_status=&#36;{pErr.rdb_last_bgsave_status}&#96;);
  console.log(&#96;SET labflow:booking:102 =&gt; &#36;{misconfMsg.slice(0, 140)}...&#96;);

  // Phan xa SAI luc 3 gio sang: tat canh bao thay vi sua quyen thu muc!
  await redis.config('SET', 'stop-writes-on-bgsave-error', 'no');
  const writeAfterBandaid = await redis.set('labflow:booking:102', 'room-B102');
  const pAfter = parseInfo(await redis.info('persistence'));
  const rdbExists = fs.existsSync(path.join(WORK, 'dump.rdb'));
  console.log('=== [BUGGY] 3 AM BAND-AID (stop-writes-on-bgsave-error no) ===');
  console.log(&#96;SET after band-aid =&gt; &#36;{writeAfterBandaid} | rdb_last_bgsave_status=&#36;{pAfter.rdb_last_bgsave_status} | dump.rdb exists=&#36;{rdbExists}&#96;);
  console.log('BUG: Writes look fine, but Redis is STILL failing to persist to disk silently!');
} finally {
  fs.chmodSync(WORK, 0o755);
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs
// Khung khoi dau Nhiệm vụ 3 — Dien TODO de:
// (1) Doc cau hinh RDB (save, dir, dbfilename, rdbcompression, rdbchecksum, stop-writes-on-bgsave-error);
// (2) Do BGSAVE khi ranh vs khi ghi de nang (so sanh used_memory, RSS, latest_fork_usec, rdb_last_cow_size);
// (3) Sua su co MISCONF DUNG CACH: giu stop-writes-on-bgsave-error=yes, sua quyen thu muc (0755),
//     chay BGSAVE thu cong, xac nhan rdb_last_bgsave_status=ok va ghi tu phuc hoi.
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19123);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t3-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// TODO 1: Viet ham waitBgsaveDone(redis) hoi vong INFO persistence toi khi rdb_bgsave_in_progress === '0'
async function waitBgsaveDone(redis) {
  // TODO: implement
  return parseInfo(await redis.info('persistence'));
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

// Ham batRedisTam(port, extraArgs) tu cong-cu/redis-tam.mjs bat redis-server tam va tra ve { port, tat() }
const srv = await batRedisTam(PORT, ['--dir', WORK, '--save', '3600 1 300 100 60 10000']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // TODO 2a: Doc cau hinh RDB bang redis.config('GET', 'save', 'dbfilename', 'rdbcompression', 'rdbchecksum', 'stop-writes-on-bgsave-error')
  console.log('=== [FIXED 1] RDB CONFIG ===');
  console.log('TODO 2a: in cac dong key=value cua cau hinh RDB');

  // TODO 2b: Nap 4.000 khoa x 4 KB, chay BGSAVE luc ranh roi BGSAVE khi dang ghi de 3.000 khoa;
  //          in used_memory, used_memory_rss, latest_fork_usec, rdb_last_cow_size va kich thuoc dump.rdb
  console.log('=== [FIXED 2] BGSAVE IDLE vs WRITE-HEAVY (FORK &amp; CoW) ===');
  console.log('TODO 2b: do Idle BGSAVE vs Write BGSAVE va kich thuoc dump.rdb');

  // TODO 3: Tai hien MISCONF (fs.chmodSync(WORK, 0o500) + BGSAVE), giu nguyen stop-writes-on-bgsave-error=yes,
  //         sua quyen lai 0755, chay BGSAVE, kiem rdb_last_bgsave_status=ok va SET lai thanh cong!
  console.log('=== [FIXED 3] PROPER MISCONF RECOVERY (NO BAND-AID) ===');
  console.log('TODO 3: xac nhan Blocked during error (MISCONF)=true, stop-writes-on-bgsave-error=yes, sau chmod 0755 + BGSAVE -&gt; ok &amp; SET OK');
} finally {
  fs.chmodSync(WORK, 0o755);
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs
// Tinh huong hong:
// (1) Dat appendfsync=always cho he thong web thong thuong -&gt; thong luong sut manh;
// (2) Ghi 5.000 lenh INCR len CUNG 1 bo dem ma khong BGREWRITEAOF -&gt; tep AOF phinh lon chi de luu 1 so nguyen!
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19124);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t4-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const srv = await batRedisTam(PORT, ['--dir', WORK, '--appendonly', 'yes', '--appendfsync', 'always', '--auto-aof-rewrite-percentage', '0']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // 1) Do thong luong khi dat appendfsync always (chi 2.000 lenh SET de chay nhanh trong lab)
  const benchAlways = execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', String(PORT), '-t', 'set', '-n', '2000', '-q'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).split(/&#92;r|&#92;n/).map((s) =&gt; s.trim()).filter(Boolean).pop();

  await redis.flushdb();
  // 2) Chay 5.000 lenh INCR len DUNG 1 khoa bo dem (khong ghi lai AOF)
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 5000; i++) pipe.incr('labflow:views:home');
  await pipe.exec();
  await new Promise((r) =&gt; setTimeout(r, 150));

  const val = await redis.get('labflow:views:home');
  const pers = parseInfo(await redis.info('persistence'));
  const aofDir = path.join(WORK, 'appendonlydir');
  const incrFile = fs.readdirSync(aofDir).find((f) =&gt; f.endsWith('.incr.aof'));
  const incrSize = fs.statSync(path.join(aofDir, incrFile)).size;

  console.log('=== [BUGGY] appendfsync=always &amp; UNBOUNDED AOF BLOAT ===');
  console.log(&#96;Benchmark (always, n=2000): &#36;{benchAlways}&#96;);
  console.log(&#96;Counter labflow:views:home=&#36;{val} (just ONE integer!), yet &#36;{incrFile}=&#36;{incrSize} bytes&#96;);
  console.log(&#96;aof_current_size=&#36;{pers.aof_current_size} | aof_base_size=&#36;{pers.aof_base_size} | auto-aof-rewrite-percentage=0&#96;);
  console.log('BUG: Without BGREWRITEAOF, 5,000 INCRs leave 5,000 RESP commands on disk forever.');
} finally {
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/04-aof-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/04-aof-fixed.mjs
// Khung khoi dau Nhiệm vụ 4 — Chia 3 phan (4a / 4b / 4c):
// - 4a: Bat AOF (appendfsync everysec), soi appendonlydir/ + manifest + RESP tho (EXPIRE -&gt; PEXPIREAT),
//       va do benchmark 3 che do appendfsync (everysec, always, no) + kiem aof_delayed_fsync;
// - 4b: Ghi 5.000 INCR, chay BGREWRITEAOF, do muc co lai cua aof_current_size va tang seq manifest;
// - 4c: Chep ban sao thu muc appendonlydir, gia lap tep .incr.aof bi cat cut, sua bang redis-check-aof --fix.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19124);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t4-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// Helper co san: chay redis-benchmark cho lenh SET va loc bo ky tu tien trinh &#92;r
function runSetBenchmark(port, count = 2000) {
  return execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', String(port), '-t', 'set', '-n', String(count), '-q'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).split(/&#92;r|&#92;n/).map((s) =&gt; s.trim()).filter(Boolean).pop();
}

// TODO 1: Viet ham waitAofRewriteDone(redis) hoi vong INFO persistence toi khi aof_rewrite_in_progress === '0'
async function waitAofRewriteDone(redis) {
  // TODO: implement
  return parseInfo(await redis.info('persistence'));
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

// Ham batRedisTam(port, extraArgs) tu cong-cu/redis-tam.mjs bat san Redis tam co AOF va tat gon trong finally
const srv = await batRedisTam(PORT, ['--dir', WORK, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // TODO 4a: Doc cau hinh AOF, chay SET + INCR + EXPIRE 60, doc file manifest va .incr.aof de thay PEXPIREAT;
  //          sau do goi runSetBenchmark(PORT) lan luot duoi appendfsync=everysec, always, no va doc aof_delayed_fsync
  console.log('=== [FIXED 1] MULTI-PART AOF &amp; DETERMINISTIC RESP ===');
  console.log('TODO 4a: in config, files, manifest, raw RESP, Contains PEXPIREAT');
  console.log('=== [FIXED 2] appendfsync BENCHMARK (n=2000 SET) ===');
  console.log('TODO 4a: in ket qua everysec, always, no va aof_delayed_fsync');

  // TODO 4b: Chay 5.000 INCR len labflow:views:home -&gt; do aof_current_size truoc va sau BGREWRITEAOF -&gt; xem seq manifest tang
  console.log('=== [FIXED 3] BGREWRITEAOF COMPACTION ===');
  console.log('TODO 4b: in Before/After rewrite, Counter preserved=5000, files &amp; manifest sau rewrite');

  // TODO 4c: Chep appendonlydir sang thu muc ban sao (fs.cpSync), noi them lenh RESP cat cut vao ban sao,
  //          kiem bang redis-check-aof va sua bang redis-check-aof --fix (truyen { input: 'y&#92;n' }), roi kiem lai thay "is valid"
  console.log('=== [FIXED 4] SAFE AOF TRUNCATION REPAIR ON BACKUP COPY ===');
  console.log('TODO 4c: in ket qua Before --fix, During --fix, After --fix');
} finally {
  redis.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs
// Tinh huong hong:
// (1) CONFIG REWRITE that bai khi Redis khoi dong khong co tep redis.conf;
// (2) CONFIG SET appendonly yes nhung quen CONFIG REWRITE -&gt; mat sach sau khi khoi dong lai;
// (3) Khoi phuc tu dump.rdb khi AOF dang bat ma quen doi appendonlydir / quen tat appendonly luc nap
//     -&gt; Redis phat lai lenh FLUSHALL tu AOF (hoac tao AOF rong) va khoi dong voi DBSIZE=0!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19125);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t5-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 20000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

async function startWithConf(confPath, extra = []) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT), ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

async function waitAofReady(redis) {
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    const hasManifest = fs.existsSync(path.join(WORK, 'appendonlydir', 'appendonly.aof.manifest'));
    if (p.aof_enabled === '1' &amp;&amp; p.aof_rewrite_in_progress === '0' &amp;&amp; p.aof_rewrite_scheduled === '0' &amp;&amp; hasManifest) return;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('AOF ready timeout');
}

async function safeBgsave(redis) {
  const before = await redis.lastsave();
  if (Math.floor(Date.now() / 1000) &lt;= before) await new Promise((r) =&gt; setTimeout(r, 1100));
  await redis.bgsave();
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    const nowSave = await redis.lastsave();
    if (p.rdb_bgsave_in_progress === '0') {
      if (p.rdb_last_bgsave_status !== 'ok') throw new Error('BGSAVE failed');
      if (nowSave &gt; before) return;
    }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('BGSAVE timeout');
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

// 1) Chung minh CONFIG REWRITE that bai khi khong co tep redis.conf
const noConfSrv = await batRedisTam(PORT);
const c0 = new Redis({ host: '127.0.0.1', port: PORT });
let rewriteNoConfErr = 'none';
try {
  await c0.config('REWRITE');
} catch (err) {
  rewriteNoConfErr = err.message;
} finally {
  c0.disconnect();
  await noConfSrv.tat();
}
console.log('=== [BUGGY 1] CONFIG REWRITE WITHOUT redis.conf ===');
console.log(&#96;CONFIG REWRITE =&gt; ERROR: &#36;{rewriteNoConfErr}&#96;);

// 2) Chung minh CONFIG SET khong co CONFIG REWRITE bi mat khi khoi dong lai
const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(
  confPath,
  &#96;port &#36;{PORT}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{WORK}&#92;ndbfilename dump.rdb&#92;nappendonly no&#92;nsave 3600 1&#92;n&#96;,
  'utf8',
);

let proc = null;
let client = null;
try {
  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  await client.config('SET', 'appendonly', 'yes');
  await waitAofReady(client);
  const beforeRestart = parseInfo(await client.info('persistence')).aof_enabled;
  client.disconnect();
  await stopProc(proc);

  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  const afterRestart = parseInfo(await client.info('persistence')).aof_enabled;
  console.log('=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===');
  console.log(&#96;Before restart: aof_enabled=&#36;{beforeRestart} | After restart (forgot CONFIG REWRITE): aof_enabled=&#36;{afterRestart}&#96;);

  // 3) Bat AOF + CONFIG REWRITE, tao 20 khoa, sao luu dump.rdb, gay su co FLUSHALL, roi khoi phuc SAI
  await client.config('SET', 'appendonly', 'yes');
  await client.config('REWRITE');
  await waitAofReady(client);
  for (let i = 1; i &lt;= 20; i++) await client.set(&#96;labflow:booking:&#36;{i}&#96;, &#96;room-&#36;{i}&#96;);
  await safeBgsave(client);
  fs.copyFileSync(path.join(WORK, 'dump.rdb'), path.join(WORK, 'dump-backup.rdb'));

  // Su co: ai do lo tay chay FLUSHALL!
  await client.flushall();
  await new Promise((r) =&gt; setTimeout(r, 150));
  const afterDisaster = await client.dbsize();
  client.disconnect();
  await stopProc(proc);

  // Khoi phuc SAI (cach A): chep dump-backup.rdb vao ma GIU NGUYEN appendonlydir/
  fs.copyFileSync(path.join(WORK, 'dump-backup.rdb'), path.join(WORK, 'dump.rdb'));
  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  const dbAfterBuggyA = await client.dbsize();
  client.disconnect();
  await stopProc(proc);

  // Khoi phuc SAI (cach B): doi appendonlydir sang ben NHUNG redis.conf VAN de appendonly yes!
  fs.copyFileSync(path.join(WORK, 'dump-backup.rdb'), path.join(WORK, 'dump.rdb'));
  fs.renameSync(path.join(WORK, 'appendonlydir'), path.join(WORK, 'appendonlydir.old'));
  proc = await startWithConf(confPath);
  client = new Redis({ host: '127.0.0.1', port: PORT });
  const dbAfterBuggyB = await client.dbsize();

  console.log('=== [BUGGY 3] FAILED RDB RESTORE WHILE AOF WINS STARTUP ===');
  console.log(&#96;After accidental FLUSHALL: DBSIZE=&#36;{afterDisaster}&#96;);
  console.log(&#96;Buggy restore A (copied dump.rdb, kept appendonlydir):            DBSIZE=&#36;{dbAfterBuggyA} (AOF replayed FLUSHALL!)&#96;);
  console.log(&#96;Buggy restore B (moved appendonlydir, conf still appendonly=yes): DBSIZE=&#36;{dbAfterBuggyB} (ignored dump.rdb!)&#96;);
} finally {
  if (client) client.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/05-restore-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/05-restore-fixed.mjs
// Khung khoi dau Nhiệm vụ 5 — Chia 3 phan (5a / 5b / 5c):
// - 5a: Ap Tu the 4 (AOF everysec + RDB save + stop-writes-on-bgsave-error yes + noeviction) + CONFIG REWRITE,
//       xac nhan song sot qua restart, va hoan thien bang chon tu the choosePersistencePosture();
// - 5b: Viet ham backupAndVerifyRdb() hoi vong LASTSAVE + rdb_bgsave_in_progress va kiem bang redis-check-rdb;
// - 5c: Dien tap quy trinh khoi phuc 5 buoc sau FLUSHALL + buoc xac minh khoi dong lai binh thuong bang redis.conf.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19125);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t5-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// Helper co san (giong 06-incident-audit.mjs): khoi dong / dung redis-server voi tep redis.conf
async function startWithConf(confPath, extra = []) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT), ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

async function waitAofReady(redis) {
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    const hasManifest = fs.existsSync(path.join(WORK, 'appendonlydir', 'appendonly.aof.manifest'));
    if (p.aof_enabled === '1' &amp;&amp; p.aof_rewrite_in_progress === '0' &amp;&amp; p.aof_rewrite_scheduled === '0' &amp;&amp; hasManifest) return;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  throw new Error('AOF ready timeout');
}

// TODO 5a-1: Viet ham choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup })
// - rebuildable === true &amp;&amp; maxLossSeconds === Infinity -&gt; 'POSTURE_1_NONE'
// - maxLossSeconds &gt;= 60 -&gt; 'POSTURE_2_RDB_ONLY'
// - maxLossSeconds &lt;= 1 &amp;&amp; !needsFastBackup -&gt; 'POSTURE_3_AOF_ONLY'
// - nguoc lai -&gt; 'POSTURE_4_RDB_AND_AOF'
function choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup }) {
  // TODO: implement
  return 'UNKNOWN';
}

// TODO 5b: Viet ham backupAndVerifyRdb(redis, rdbSrc, rdbDst)
// - Ghi nhan LASTSAVE (cho qua giay moi neu Math.floor(Date.now() / 1000) &lt;= before)
// - Goi BGSAVE, hoi vong toi khi rdb_bgsave_in_progress === '0' va nowSave &gt; before
// - Kiem rdb_last_bgsave_status === 'ok'
// - Chep rdbSrc -&gt; rdbDst va chay redis-check-rdb xac nhan '&#92;o/ RDB looks OK! &#92;o/'
async function backupAndVerifyRdb(redis, rdbSrc, rdbDst) {
  // TODO: implement
  return { ok: false, okLine: '' };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(
  confPath,
  &#96;port &#36;{PORT}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{WORK}&#92;ndbfilename dump.rdb&#92;nappendonly no&#92;nsave ""&#92;n&#96;,
  'utf8',
);

let proc = null;
let client = null;
try {
  // TODO 5a-2: Dung startWithConf(confPath) bat server, dat Tu the 4 + CONFIG REWRITE,
  //            waitAofReady(client), dung server bang stopProc(proc), bat lai va xac nhan aof_enabled=1
  console.log('=== [FIXED 1] POSTURE 4 + CONFIG REWRITE SURVIVED RESTART ===');
  console.log('TODO 5a: aof_enabled=1 | aof_last_write_status=ok | maxmemory-policy=noeviction');

  // TODO 5b-2: Nap 20 khoa labflow:booking:1..20, goi backupAndVerifyRdb(...) -&gt; in backupVerified &amp; checkLine
  console.log('=== [FIXED 2] VERIFIED BACKUP (LASTSAVE POLL + redis-check-rdb) ===');
  console.log('TODO 5b: backupVerified=true | checkLine=... RDB looks OK! ...');

  // TODO 5c: Gia lap FLUSHALL -&gt; thuc hien dung 5 buoc khoi phuc thong nhat + buoc xac minh:
  //   Buoc 1: Dung Redis (client.disconnect() + await stopProc(proc))
  //   Buoc 2: Chep dump-backup.rdb -&gt; dump.rdb
  //   Buoc 3: Doi appendonlydir -&gt; appendonlydir.old
  //   Buoc 4: Bat Redis voi ['--appendonly', 'no'] de nap dump.rdb, xac nhan DBSIZE=20 &amp; labflow:booking:1=room-1
  //   Buoc 5: Bat lai AOF (CONFIG SET appendonly yes + CONFIG REWRITE + waitAofReady)
  //   Xac minh: Khoi dong lai binh thuong bang startWithConf(confPath) (khong co --appendonly no) -&gt; DBSIZE=20 &amp; aof_enabled=1
  console.log('=== [FIXED 3] 5-STEP DISASTER RESTORE (AFTER FLUSHALL) ===');
  console.log('TODO 5c: in DBSIZE sau FLUSHALL, sau Buoc 4 (--appendonly no), va sau buoc Xac minh');

  // Kiem tra 3 ca chon tu the ben vung (tham so chuan da ghi san)
  console.log('=== [FIXED 4] PERSISTENCE POSTURE MATRIX ===');
  console.log(&#96;Pure room-list cache:    &#36;{choosePersistencePosture({ rebuildable: true, maxLossSeconds: Infinity, needsFastBackup: false })}&#96;);
  console.log(&#96;Analytics view counters: &#36;{choosePersistencePosture({ rebuildable: false, maxLossSeconds: 60, needsFastBackup: true })}&#96;);
  console.log(&#96;Booking queue &amp; ledger:  &#36;{choosePersistencePosture({ rebuildable: false, maxLossSeconds: 1, needsFastBackup: true })}&#96;);
} finally {
  if (client) client.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-9/khoi-dau/06-incident-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-9/khoi-dau/06-incident-audit.mjs
// Nhiệm vụ 6 — Kiem toan su co 2 gio sang tren VPS 6 GB cua LabFlow (4 loi an tu Bai 9.1–9.5).
// Ban khoi dau nay co y chua 4 cau hinh sai -&gt; chay se FAIL 0/4.
// Nguoi hoc sua 4 cho TODO ben duoi (hoac doi chieu voi giai/06-incident-audit-fixed.mjs) de dat 4/4!
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19126);
const WORK = path.resolve('chay/rd-lab-9/.tmp-t6-buggy');
const REDIS_RAM_BUDGET_MB = 1024; // Phan RAM danh rieng cho Redis tren VPS 6 GB (chung voi Next.js, Express, Postgres)
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

async function startWithConf(confPath) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server failed to start');
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  const t = setTimeout(() =&gt; { try { p.kill('SIGKILL'); } catch {} res(); }, 3000);
  t.unref();
  p.once('exit', () =&gt; { clearTimeout(t); res(); });
  p.kill('SIGTERM');
});

async function waitAofReady(redis) {
  for (let i = 0; i &lt; 80; i++) {
    const p = parseInfo(await redis.info('persistence'));
    if (p.aof_enabled === '1' &amp;&amp; p.aof_rewrite_in_progress === '0' &amp;&amp; p.aof_rewrite_scheduled === '0') return;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');

// Muc tieu kiem toan: chay script truoc, doc 4 dong [FAIL] va tu tim ra 4 loi cau hinh/van hanh ben duoi.
fs.writeFileSync(
  confPath,
  [
    &#96;port &#36;{PORT}&#96;,
    'bind 127.0.0.1',
    'protected-mode yes',
    &#96;dir &#36;{WORK}&#96;,
    'dbfilename dump.rdb',
    'maxmemory 960mb',
    'maxmemory-policy allkeys-lru',
    'save 900 1 300 100 60 10000',
    'stop-writes-on-bgsave-error no',
    'appendonly no',
    'appendfsync everysec',
  ].join('&#92;n') + '&#92;n',
  'utf8',
);

const proc = await startWithConf(confPath);
const redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  // Nap du lieu mau cho LabFlow
  await redis.set('labflow:cache:rooms:all', '["A201","B102"]');
  await redis.set('labflow:lock:room-A201', 'worker-1', 'EX', 60);
  await redis.rpush('labflow:queue:emails', '{"id":1}');

  // Bat AOF luc dang chay
  await redis.config('SET', 'appendonly', 'yes');
  await waitAofReady(redis);

  // --- 4 CONG KIEM TOAN ---
  let passed = 0;

  // Check 1: Sizing &amp; Fork Headroom (60-70% of REDIS_RAM_BUDGET_MB)
  const maxmemBytes = Number((await redis.config('GET', 'maxmemory'))[1]);
  const maxmemRatio = maxmemBytes / (REDIS_RAM_BUDGET_MB * 1024 * 1024);
  const c1 = maxmemRatio &gt;= 0.6 &amp;&amp; maxmemRatio &lt;= 0.7;
  if (c1) passed++;
  console.log(&#96;[&#36;{c1 ? 'PASS' : 'FAIL'}] Check 1 (9.1 Sizing): maxmemory=&#36;{Math.round(maxmemBytes / 1048576)}MB (&#36;{(maxmemRatio * 100).toFixed(1)}% of &#36;{REDIS_RAM_BUDGET_MB}MB budget; must be 60%-70%)&#96;);

  // Check 2: Eviction Policy &amp; TTL Discipline
  const policy = (await redis.config('GET', 'maxmemory-policy'))[1];
  const cacheTtl = await redis.ttl('labflow:cache:rooms:all');
  const lockTtl = await redis.ttl('labflow:lock:room-A201');
  const queueTtl = await redis.ttl('labflow:queue:emails');
  const c2 = (policy === 'volatile-lfu' || policy === 'volatile-lru') &amp;&amp; cacheTtl &gt; 0 &amp;&amp; lockTtl === -1 &amp;&amp; queueTtl === -1;
  if (c2) passed++;
  console.log(&#96;[&#36;{c2 ? 'PASS' : 'FAIL'}] Check 2 (9.2 Eviction &amp; TTL): policy=&#36;{policy}, cacheTTL=&#36;{cacheTtl}, lockTTL=&#36;{lockTtl}, queueTTL=&#36;{queueTtl}&#96;);

  // Check 3: RDB Integrity (stop-writes-on-bgsave-error=yes + BGSAVE ok)
  const stopOnErr = (await redis.config('GET', 'stop-writes-on-bgsave-error'))[1];
  await redis.bgsave();
  for (let i = 0; i &lt; 60; i++) {
    const p = parseInfo(await redis.info('persistence'));
    if (p.rdb_bgsave_in_progress === '0') break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  const pers = parseInfo(await redis.info('persistence'));
  const c3 = stopOnErr === 'yes' &amp;&amp; pers.rdb_last_bgsave_status === 'ok';
  if (c3) passed++;
  console.log(&#96;[&#36;{c3 ? 'PASS' : 'FAIL'}] Check 3 (9.3 RDB &amp; MISCONF): stop-writes-on-bgsave-error=&#36;{stopOnErr}, rdb_last_bgsave_status=&#36;{pers.rdb_last_bgsave_status}&#96;);

  // Check 4: Posture 4 + CONFIG REWRITE persisted to redis.conf + redis-check-rdb OK
  const confDisk = fs.readFileSync(confPath, 'utf8');
  const confHasAof = /^appendonly&#92;s+yes&#36;/m.test(confDisk);
  const fsyncMode = (await redis.config('GET', 'appendfsync'))[1];
  const rdbFile = path.join(WORK, 'dump.rdb');
  let rdbCheckOk = false;
  if (fs.existsSync(rdbFile)) {
    const chk = execFileSync('redis-check-rdb', [rdbFile], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    rdbCheckOk = chk.includes('RDB looks OK');
  }
  const c4 = pers.aof_enabled === '1' &amp;&amp; fsyncMode === 'everysec' &amp;&amp; confHasAof &amp;&amp; rdbCheckOk;
  if (c4) passed++;
  console.log(&#96;[&#36;{c4 ? 'PASS' : 'FAIL'}] Check 4 (9.4-9.5 Posture &amp; REWRITE): aof_enabled=&#36;{pers.aof_enabled}, appendfsync=&#36;{fsyncMode}, confHasAof=&#36;{confHasAof}, rdbCheckOk=&#36;{rdbCheckOk}&#96;);

  console.log(&#96;AUDIT RESULT: &#36;{passed}/4 passed&#96;);
} finally {
  redis.disconnect();
  await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

npm install</code></pre>



<p><strong>Cây thư mục làm việc và công cụ dùng chung</strong> (thư mục gốc <code>lab-redis-ch9/</code>, chứa <code>cong-cu/</code> và <code>chay/rd-lab-9/</code>):</p>
<pre><code class="language-text">.
├── cong-cu/
│   └── redis-tam.mjs              # Công cụ dùng chung: batRedisTam(port, extraArgs) -&gt; { port, tat() } (dùng ở Nhiệm vụ 3–4 &amp; 05-buggy)
└── chay/rd-lab-9/
    ├── khoi-dau/                  # Thư mục làm bài của bạn (bản lỗi + khung TODO)
    │   ├── 01-memory-buggy.mjs    # Tái hiện chọn cỡ 95% + bẫy --bigkeys
    │   ├── 01-memory-fixed.mjs    # TODO: Nhiệm vụ 1 soi bộ nhớ, chọn cỡ máy &amp; khung in sẵn
    │   ├── 02-eviction-buggy.mjs  # Tái hiện OOM noeviction, thoái hoá volatile, xoá mù allkeys
    │   ├── 02-eviction-fixed.mjs  # TODO: Nhiệm vụ 2 soi LRU/LFU, xả 380 khoá &amp; kỷ luật TTL
    │   ├── 03-rdb-cow-buggy.mjs   # Tái hiện MISCONF + phản xạ vá sai lúc 3 giờ sáng
    │   ├── 03-rdb-cow-fixed.mjs   # TODO: Nhiệm vụ 3 đo BGSAVE CoW &amp; cứu MISCONF (dùng sẵn batRedisTam)
    │   ├── 04-aof-buggy.mjs       # Tái hiện appendfsync=always chậm + AOF phình
    │   ├── 04-aof-fixed.mjs       # TODO: Nhiệm vụ 4a/4b/4c RESP, benchmark, BGREWRITEAOF, sửa AOF (dùng sẵn batRedisTam)
    │   ├── 05-restore-buggy.mjs   # Tái hiện mất CONFIG SET + khôi phục RDB ra DBSIZE=0
    │   ├── 05-restore-fixed.mjs   # TODO: Nhiệm vụ 5a/5b/5c Tư thế 4, sao lưu LASTSAVE, khôi phục 5 bước (có sẵn startWithConf/stopProc)
    │   └── 06-incident-audit.mjs  # TODO: Nhiệm vụ 6 kiểm toán &amp; sửa 4 lỗi ẩn (bắt đầu từ 0/4)
    └── giai/                      # Lời giải tham khảo + tệp .txt output chạy thật</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Soi bộ nhớ</span><span class="lz-d">4 số INFO memory, chi phí phụ MEMORY STATS, --memkeys vs --bigkeys, chọn cỡ 60–70%</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đẩy khoá &amp; TTL</span><span class="lz-d">Tái hiện 3 bẫy đẩy khoá, kiểm LRU/LFU, ép volatile-lfu + kiểm toán SCAN</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">RDB &amp; MISCONF</span><span class="lz-d">Đo BGSAVE fork/CoW, thiết lập Linux overcommit/THP, cứu MISCONF đúng gốc</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">AOF &amp; ghi lại</span><span class="lz-d">Đọc RESP PEXPIREAT, đo 3 chế độ appendfsync, nén BGREWRITEAOF, sửa trên bản sao</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Sao lưu &amp; khôi phục</span><span class="lz-d">CONFIG REWRITE, hỏi vòng LASTSAVE + redis-check-rdb, khôi phục 5 bước sau FLUSHALL</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán 2 giờ sáng</span><span class="lz-d">Sửa 4 lỗi ẩn trên VPS 6 GB cho tới khi đạt 4/4 cổng kiểm</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Soi bộ nhớ: bốn con số, chi phí phụ, --memkeys so với --bigkeys và chọn cỡ chừa chỗ fork</h4>
<p><strong>Vì sao làm bước này:</strong> Câu "Redis đang dùng 1,35 MB" che giấu bốn con số mang bốn nghĩa khác hẳn nhau (<a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">Bài 9.1</a>; xem lại <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Bài 5.2 mã hoá bộ nhớ của hash</a>). <code>used_memory</code> là con số kích hoạt đẩy khoá; <code>used_memory_rss</code> (Resident Set Size — kích thước thường trú trong RAM vật lý) là thứ hệ điều hành thấy — nếu <code>mem_fragmentation_ratio &lt; 1,0</code> nghĩa là nhân đã tráo Redis ra đĩa, biến máy chủ đơn luồng thành thảm hoạ độ trễ (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>); <code>used_memory_dataset</code> tách dữ liệu thật khỏi chi phí phụ (overhead); còn <code>used_memory_peak</code> mới là mốc dùng để chọn cỡ máy. Tệ hơn, <code>--bigkeys</code> xếp hạng theo <em>số phần tử</em>, nên nó bỏ lọt một hash ít trường nhưng mỗi trường chứa dữ liệu nặng cỡ kilobyte/megabyte — chỉ <code>--memkeys</code> mới xếp hạng theo số byte thật.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs</code> trên máy Redis dùng một lần cổng <code>6391</code> để tận mắt thấy <code>--bigkeys</code> chọn nhầm <code>labflow:tiny_fields</code> (600 trường nhỏ, ~41 KB) và bỏ sót <code>labflow:heavy_report</code> (40 trường, ~207 KB).</li>
  <li>Mở <code>chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs</code> (cả năm tiêu đề in <code>=== … ===</code> đã dựng sẵn trong khung) và hoàn thiện:
    <ul>
      <li><code>classifyFragmentation(ratio, isColdOrJustFlushed)</code> trả về <code>IGNORE_COLD</code>, <code>SWAP_EMERGENCY</code>, <code>HIGH_FRAGMENTATION</code> hoặc <code>HEALTHY</code>;</li>
      <li><code>planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 })</code> trả về đúng đối tượng <code>{ maxmemoryMb, forkHeadroomMb, requiredMb, safe }</code>, trong đó <code>requiredMb = peakMb + forkHeadroomMb</code> và <code>safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb</code>;</li>
      <li>Đọc đủ 4 con số từ <code>INFO memory</code> + <code>MEMORY STATS</code> + <code>MEMORY DOCTOR</code> + <code>redis-cli --memkeys --memkeys-samples 0</code> rồi điền vào các khối in đã gắn nhãn sẵn.</li>
    </ul>
  </li>
  <li>Tự gõ lại hai lệnh <code>redis-cli</code> tương ứng trên máy Redis cổng <code>6391</code> để quen tay đọc đồng hồ đo.</li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện chẩn đoán sai của bản buggy trên Redis dùng một lần cổng 6391
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/01-memory-buggy.mjs

# 2. Tự soi bằng redis-cli (nhớ kiểm mem_allocator trước khi thử bật activedefrag!)
redis-cli -p 6391 INFO memory | grep -E "^used_memory:|^used_memory_human|^used_memory_rss_human|^used_memory_peak_human|^used_memory_dataset|^mem_fragmentation_ratio|^mem_allocator"
redis-cli -p 6391 --memkeys --memkeys-samples 0

# 3. Chạy bản đã sửa của Nhiệm vụ 1
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/01-memory-fixed.mjs</code></pre>

<p>Khung hàm cần điền trong <code>khoi-dau/01-memory-fixed.mjs</code> (các nhãn in <code>=== … ===</code> đã được đặt sẵn ngay bên dưới trong tệp):</p>
<pre><code class="language-javascript">// TODO 1: Phân loại tỉ lệ phân mảnh theo 3 vùng + chốt bỏ qua khi máy mới bật/vừa FLUSH
function classifyFragmentation(ratio, isColdOrJustFlushed = false) {
  // IGNORE_COLD | SWAP_EMERGENCY (&lt; 1.0) | HIGH_FRAGMENTATION (&gt; 1.5) | HEALTHY
}

// TODO 2: Tính maxmemory từ used_memory_peak + 50% dự phòng fork/CoW (giữ 60-70% ngân sách RAM)
// requiredMb = peakMb + forkHeadroomMb
// safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb
function planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 }) {
  // Trả về { maxmemoryMb, forkHeadroomMb, requiredMb, safe }
}</code></pre>

<p><strong>Output mong đợi (bản lỗi — đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2; số byte trên máy bạn sẽ chênh nhẹ):</strong></p>
<div class="out">=== [BUGGY] NAIVE MEMORY CHECK ===
used_memory_human: 1.35M
Naive maxmemory plan (95% of 1024 MB budget): 973 MB  &lt;-- NO FORK/CoW HEADROOM!
--bigkeys winner (hash): Biggest   hash found "labflow:tiny_fields" has 600 fields
Actual bytes -&gt; tiny_fields=41896 B vs heavy_report=207272 B
BUG: --bigkeys ranked by FIELD COUNT (600 &gt; 40) and missed the 160+ KB heavy_report hash!</div>

<p><strong>Output mong đợi (bản đã sửa — đo trên máy soạn):</strong></p>
<div class="out">=== [FIXED] 4 MEMORY NUMBERS (INFO memory) ===
used_memory=1413392 (1.35M)
used_memory_rss=7225344 (6.89M)
used_memory_dataset=412312 (67.50%)
used_memory_peak=1418416 (1.35M)
mem_fragmentation_ratio=8.78 | mem_allocator=libc
=== OVERHEAD BREAKDOWN (MEMORY STATS) ===
keys.count=3002 | keys.bytes-per-key=137
overhead.total=1001080 B | dataset.bytes=412152 B | dataset.percentage=67.49%
clients.normal=0 B | replication.backlog=0 B | aof.buffer=0 B
=== BYTE-RANKED CULPRIT (--memkeys) ===
Biggest   hash found "labflow:heavy_report" has 207272 bytes
=== FRAGMENTATION &amp; ACTIVE DEFRAG ===
MEMORY DOCTOR: Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these conditions. Please, leave for your mission on Earth and fill it with some data. The new Sam and I will be back to our programming as soon as I finished rebooting.
defrag config: active-defrag-ignore-bytes 104857600 activedefrag no active-defrag-threshold-lower 10
classify(0.85)=SWAP_EMERGENCY | classify(1.08)=HEALTHY | classify(1.72)=HIGH_FRAGMENTATION | classify(9.0, cold)=IGNORE_COLD
=== SIZING PLAN (VPS 6 GB -&gt; Redis budget 1024 MB, peak 420 MB) ===
maxmemory=665 MB (65%) | forkHeadroom=210 MB | required=630 MB | safe=true</div>

<div class="callout warn">
  <p><strong>Ghi chú trung thực về bộ cấp phát giữa macOS, Alpine và Debian/Ubuntu:</strong> Hãy nhìn dòng <code>mem_fragmentation_ratio=8.78 | mem_allocator=libc</code> ở trên! Có hai sự thật rất đáng biết ở đây: (1) trên một máy vừa bật chỉ chứa 1,35 MB, phần RSS nền của tiến trình (~6,9 MB) kéo tỉ lệ vọt lên 8,78 — minh chứng sống cho lời nhắc ở Bài 9.1 rằng tỉ lệ phân mảnh là vô nghĩa khi máy còn nguội/tí hon; (2) <strong>Debian/Ubuntu (ảnh Docker chính thức <code>redis:7</code>, gói <code>apt</code>) biên dịch với <code>jemalloc</code>, còn cả <code>redis:7-alpine</code> (musl) lẫn Homebrew trên macOS đều biên dịch với <code>libc</code></strong>. Vì <code>activedefrag</code> đòi hỏi Jemalloc nên lệnh <code>CONFIG SET activedefrag yes</code> sẽ báo lỗi trên cả container Alpine lẫn Homebrew macOS! Hãy luôn tự kiểm bằng <code>redis-cli -p 6391 INFO memory | grep mem_allocator</code> trước khi bật <code>activedefrag</code>. Đồng thời để ý <code>dataset.percentage=67.49%</code> (dưới 70%): 3.000 khoá nhỏ 8 byte đã tốn phần lớn bộ nhớ cho chi phí phụ từ điển và phần đầu đối tượng!</p>
</div>

<p><strong>Đạt khi:</strong> <code>--bigkeys</code> chọn <code>labflow:tiny_fields</code> trong khi <code>--memkeys</code> bắt đúng <code>labflow:heavy_report</code>, <code>classifyFragmentation</code> trả đủ bốn nhãn chuẩn (<code>SWAP_EMERGENCY</code>, <code>HEALTHY</code>, <code>HIGH_FRAGMENTATION</code>, <code>IGNORE_COLD</code>), và <code>planMemorySizing</code> ra <code>maxmemory=665 MB</code> cùng <code>safe=true</code>.</p>

<h4>Nhiệm vụ 2 — maxmemory và đẩy khoá: ba cái bẫy thật, LRU so với LFU và kỷ luật TTL</h4>
<p><strong>Vì sao làm bước này:</strong> Sớm muộn Redis cũng chạm trần <code>maxmemory</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Bài 9.2</a>; liên hệ <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Bài 7.5 khoá phân tán</a> và <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Bài 8.5 hàng đợi chạy trên Redis cache</a>). Dưới mặc định <code>noeviction</code>, lệnh ghi nổ <code>OOM</code> trong khi <code>GET</code> vẫn trả dữ liệu (web sống dở chết dở). Dưới <code>volatile-lru</code>, chỉ cần quên đặt TTL cho các khoá cache là nó âm thầm thoái hoá thành <code>noeviction</code>. Còn dưới <code>allkeys-lru</code> trên máy dùng chung, bộ đẩy khoá không phân biệt mục đích khoá: nó xoá phăng khoá giữ chỗ và hàng đợi đang nằm im mà không để lại một dòng lỗi nào! Ngoài ra, kẻ xấu hoặc bot thu thập dữ liệu quét hàng loạt URL lạnh một lần có thể đẩy văng toàn bộ khoá nóng dưới LRU — còn LFU (Least Frequently Used — ít dùng thường xuyên nhất) chống lại được kiểu quét một lượt đó.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs</code> trên máy Redis dùng một lần để tận mắt thấy cả ba kiểu hỏng dưới trần <code>3mb</code>.</li>
  <li>Hoàn thiện <code>chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs</code>:
    <ul>
      <li>Kiểm <code>maxmemory-samples</code> và đo <code>OBJECT IDLETIME</code> dưới <code>allkeys-lru</code> (chứng minh đọc <code>IDLETIME</code> không làm đồng hồ về 0, chỉ khi <code>GET</code> thật đồng hồ mới reset về <code>0</code>).</li>
      <li>Chuyển sang <code>allkeys-lfu</code>, đọc <code>lfu-log-factor</code> và <code>lfu-decay-time</code>, rồi so <code>OBJECT FREQ</code> của khoá mới tạo (<code>5</code> — khoảng ân hạn) với khoá được đọc 200 lượt (bộ đếm logarit, thường quanh <code>8–14</code>).</li>
      <li>Đặt <code>maxmemory 3mb</code> và <code>volatile-lfu</code>, tạo hai khoá quan trọng (<code>labflow:lock:room-301</code>, <code>labflow:queue:emails</code>) <strong>không có TTL</strong>, làm ấm khoá cache nóng (<code>labflow:cache:hot:rooms</code>, <code>EX 3600</code>) bằng 200 lượt đọc, ghi nhận <code>hotFreqBeforeFlood</code> để tự đối chiếu với <code>freq(new cold) = 5</code>, rồi xả đủ vượt 3 MB (380 khoá bot quét 8 KB, <code>EX 600</code>) ép đẩy khoá — xác nhận cả khoá giữ chỗ, hàng đợi lẫn cache nóng đều sống sót!</li>
      <li>Viết hàm <code>auditTtlDiscipline(redis)</code> dùng <code>SCAN</code> (tuyệt đối không dùng <code>KEYS *</code>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Bài 2.3</a>) kiểm bảo đảm không khoá cache nào thiếu TTL và không khoá bảo vệ nào lỡ dính TTL.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện cả ba lỗi đẩy khoá (nhớ chạy trên Redis dùng một lần cổng 6391!)
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/02-eviction-buggy.mjs

# 2. Chạy bản đã sửa (LRU/LFU + bảo vệ khoá nóng + kiểm toán kỷ luật TTL)
REDIS_PORT=6391 node chay/rd-lab-9/khoi-dau/02-eviction-fixed.mjs</code></pre>

<p>Khung hàm cần điền trong <code>khoi-dau/02-eviction-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// TODO 1: Kiểm toán kỷ luật TTL trên toàn bộ labflow:* bằng SCAN (không dùng KEYS *)
async function auditTtlDiscipline(redis) {
  // Bắt labflow:cache:* có TTL === -1  -&gt; cacheMissingTtl
  // Bắt labflow:lock:* hoặc labflow:queue:* có TTL &gt;= 0 -&gt; protectedHasTtl
  // Trả về { cacheMissingTtl, protectedHasTtl, ok }
}</code></pre>

<p><strong>Output mong đợi (bản lỗi — số lượng <code>written</code>/<code>evicted_keys</code> có thể chênh nhẹ tuỳ phiên bản Redis):</strong></p>
<div class="out">=== [BUGGY 1] noeviction AT CEILING ===
written=208 | writeError=OOM command not allowed when used memory &gt; 'maxmemory'.
GET labflow:lock:room-301 during OOM =&gt; "holder-A" (reads succeed while writes fail!)
=== [BUGGY 2] volatile-lru WITH ZERO TTL KEYS ===
SET labflow:cache:extra =&gt; ERROR: OOM command not allowed when used memory &gt; 'maxmemory'.
=== [BUGGY 3] allkeys-lru ON SHARED INSTANCE ===
evicted_keys:506 | lockAlive=0 | queueAlive=0
BUG: Blind eviction deleted idle lock/queue keys without any error or warning!</div>

<p><strong>Output mong đợi (bản đã sửa — <code>OBJECT FREQ</code> tăng theo xác suất logarit, thường rơi vào khoảng 8–14 sau 200 lượt đọc):</strong></p>
<div class="out">=== [FIXED 1] APPROXIMATE LRU (OBJECT IDLETIME) ===
maxmemory-samples=5 | idleBeforeGet=1s | idleCheckAgain=1s | idleAfterGet=0s
=== [FIXED 2] LOGARITHMIC LFU (OBJECT FREQ) ===
lfu-log-factor 10 lfu-decay-time 1 | freq(hot after 200 GETs)=13 | freq(new cold)=5
=== [FIXED 3] volatile-lfu + TTL DISCIPLINE UNDER BOT SCAN ===
hotFreqBeforeFlood=9 | evicted_keys:183
lockAlive=1 | queueAlive=1 | hotCacheAlive=1
TTL discipline audit: ok=true (cacheMissingTtl=0, protectedHasTtl=0)</div>

<p><strong>Đạt khi:</strong> Bản lỗi hiện rõ <code>OOM</code> ở cả <code>noeviction</code> lẫn <code>volatile-lru</code> (0 TTL) và <code>lockAlive=0 | queueAlive=0</code> ở <code>allkeys-lru</code> (với lượng khoá bị đẩy lớn, ví dụ <code>evicted_keys:506</code> trong đợt xả 500 khoá); bản sửa cho thấy <code>idleAfterGet=0s</code>, bạn tự đối chiếu được <code>hotFreqBeforeFlood &gt; freq(new cold)</code> (ở đây <code>9 &gt; 5</code>, giải thích trực tiếp vì sao khoá bot lạnh mới vào bị đẩy trước khoá nóng), <code>evicted_keys &gt; 0</code> (ở đây <code>183</code> trong đợt xả 380 khoá — chứng minh đẩy khoá thật sự đã chạy dưới trần 3 MB), <code>lockAlive=1 | queueAlive=1 | hotCacheAlive=1</code>, và <code>TTL discipline audit: ok=true</code>.</p>

<div class="callout ok">
  <p><strong>Câu hỏi tự kiểm — Tách hai máy Redis so với dùng <code>volatile-lfu</code> trên một máy chung:</strong> Nếu <code>volatile-lfu</code> + kỷ luật TTL vừa giữ sống được <code>labflow:lock:room-301</code> và <code>labflow:queue:emails</code> trước đợt bot quét, vì sao <strong>tách riêng hai instance Redis</strong> vẫn là đáp án sạch nhất ở production, và khi nào mới dùng <code>volatile-lfu</code>? <em>Tự đối chiếu câu trả lời:</em> Tách hai máy cách ly hoàn toàn bán kính sự cố — một lập trình viên lỡ quên <code>EX</code> trên khoá cache hay lỡ gắn <code>EX</code> vào khoá lock/queue sẽ không bao giờ làm hỏng mảng việc còn lại. Ngoài ra mỗi máy được đặt đúng chính sách đẩy khoá (<code>allkeys-lfu</code> cho cache so với <code>noeviction</code> cho lock/queue) và đúng tư thế lưu đĩa (Tư thế 1 không lưu đĩa cho cache so với Tư thế 4 AOF+RDB cho hàng đợi — tránh để lượt ghi cache làm phình AOF hay tốn RAM CoW khi fork). <code>volatile-lfu</code> trên máy dùng chung chỉ là phương án tình thế khi bị bó chi phí/VPS bắt buộc chung máy, và chỉ an toàn khi đi kèm kiểm toán TTL tự động bằng <code>SCAN</code>.</p>
</div>

<h4>Nhiệm vụ 3 — Ảnh chụp RDB, fork/sao-chép-khi-ghi, luật nhân máy chủ và cứu MISCONF đúng cách</h4>
<p><strong>Vì sao làm bước này:</strong> Lệnh <code>BGSAVE</code> gọi <code>fork()</code> nhân đôi tiến trình Redis (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Bài 9.3</a>; xem sâu ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-7-3-page-fault">OS 7.3 fork &amp; CoW</a>). Lúc mới fork, cha và con dùng chung toàn bộ trang RAM nên cú fork rất nhanh (~1 ms mỗi GB, đọc qua <code>latest_fork_usec</code>). Nhưng mỗi lượt ghi ập vào tiến trình cha trong lúc tiến trình con đang lưu sẽ kích hoạt <strong>Copy-on-Write (CoW — sao-chép-khi-ghi)</strong>, nhân đôi từng trang 4 KB bị sửa và đẩy RSS tăng tạm 30–50% trên máy nặng ghi. Khi đĩa VPS dùng chung bị đầy — ví dụ trên <code>cuongthai.com</code> ngày 18/08/2026, đĩa VPS còn 1,8 GB khi build Next.js làm deploy chết vì <code>no space left on device</code>; cùng cơ chế hết dung lượng đĩa đó sẽ làm <code>BGSAVE</code> hỏng — hoặc khi thư mục dữ liệu sai quyền sau deploy, <code>BGSAVE</code> thất bại và Redis chặn mọi lệnh ghi bằng <code>MISCONF</code> để khỏi giả vờ là đang lưu an toàn. Tắt <code>stop-writes-on-bgsave-error</code> chỉ che đi tiếng còi báo cháy trong khi dữ liệu không hề được ghi xuống đĩa!</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs</code>: script dùng <code>batRedisTam</code> từ <code>cong-cu/redis-tam.mjs</code>, đổi thư mục dữ liệu tạm thành chỉ-đọc (<code>0500</code>), kích hoạt lỗi <code>MISCONF</code> thật, rồi chứng minh cách vá ẩu 3 giờ sáng (<code>stop-writes-on-bgsave-error no</code>) vẫn để <code>rdb_last_bgsave_status=err</code> và <code>dump.rdb exists=false</code>.</li>
  <li>Hoàn thiện <code>chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs</code> (khung đã lắp sẵn <code>batRedisTam</code> bật/tắt server cùng <code>parseInfo</code>): đọc đủ cấu hình RDB, nạp 4.000 khoá &times; 4 KB, đo <code>BGSAVE</code> khi rảnh so với khi ghi đè mạnh 3.000 khoá (ghi nhận <code>latest_fork_usec</code>, RSS và <code>rdb_last_cow_size</code>), sau đó tái hiện <code>MISCONF</code> rồi sửa đúng gốc bằng cách trả quyền <code>0755</code> + chạy <code>BGSAVE</code> thủ công trong khi vẫn giữ <code>stop-writes-on-bgsave-error=yes</code>!</li>
  <li>Ghi nhớ hai lệnh thiết lập nhân bắt buộc trên máy chủ Linux VPS bên dưới (áp dụng cho VPS Ubuntu/Debian chạy Redis trực tiếp hoặc qua Docker — không chạy trên macOS vì <code>/proc</code> và <code>/sys</code> chỉ có trên Linux).</li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện MISCONF và hậu quả của phản xạ tắt stop-writes-on-bgsave-error
node chay/rd-lab-9/khoi-dau/03-rdb-cow-buggy.mjs

# 2. Chạy bản đã sửa: đo BGSAVE CoW và cứu MISCONF đúng quy trình
node chay/rd-lab-9/khoi-dau/03-rdb-cow-fixed.mjs</code></pre>

<p>Hai thiết lập bắt buộc của máy chủ Linux VPS (bước minh hoạ — không chạy được trên máy soạn macOS vì cần nhân Linux; khi dùng Docker phải đặt trên máy chủ vật lý chứ không đặt trong container):</p>
<pre><code class="language-bash"># Chạy trên máy chủ Linux VPS (lưu bền vào /etc/sysctl.conf và systemd/rc.local):
sudo sysctl vm.overcommit_memory=1
echo never | sudo tee /sys/kernel/mm/transparent_hugepage/enabled
# Kiểm lại cả hai trước khi chạy Redis production / Docker Compose:
cat /proc/sys/vm/overcommit_memory
cat /sys/kernel/mm/transparent_hugepage/enabled</code></pre>

<p><strong>Output mong đợi (bản lỗi):</strong></p>
<div class="out">=== [BUGGY] MISCONF TRIGGERED BY READ-ONLY DIR ===
rdb_last_bgsave_status=err
SET labflow:booking:102 =&gt; MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are d...
=== [BUGGY] 3 AM BAND-AID (stop-writes-on-bgsave-error no) ===
SET after band-aid =&gt; OK | rdb_last_bgsave_status=err | dump.rdb exists=false
BUG: Writes look fine, but Redis is STILL failing to persist to disk silently!</div>

<p><strong>Output mong đợi (bản đã sửa — đo trên máy soạn macOS arm64):</strong></p>
<div class="out">=== [FIXED 1] RDB CONFIG ===
rdbchecksum=yes
dbfilename=dump.rdb
rdbcompression=yes
save=3600 1 300 100 60 10000
stop-writes-on-bgsave-error=yes
=== [FIXED 2] BGSAVE IDLE vs WRITE-HEAVY (FORK &amp; CoW) ===
Idle BGSAVE:  used=20.67M -&gt; 20.68M | rss=6.88M -&gt; 27.66M | latest_fork_usec=1726 | status=ok
Write BGSAVE: used=20.68M -&gt; 20.68M | rss=27.66M -&gt; 27.66M | latest_fork_usec=1058 | rdb_last_cow_size=0
dump.rdb written: 313881 bytes | rdb_changes_since_last_save=3000
=== [FIXED 3] PROPER MISCONF RECOVERY (NO BAND-AID) ===
Blocked during error (MISCONF)=true | stop-writes-on-bgsave-error=yes
After chmod 0755 + BGSAVE: rdb_last_bgsave_status=ok | SET resumed=OK</div>

<div class="callout warn">
  <p><strong>Vì sao trên macOS thấy <code>rss=6.88M</code> nhỏ hơn <code>used=20.67M</code> và <code>rdb_last_cow_size=0</code>:</strong> Để ý dòng <code>Idle BGSAVE: used=20.67M ... rss=6.88M -&gt; 27.66M</code> — nếu chia thô sẽ ra tỉ lệ ~0,33 trông như khẩn cấp tráo đĩa của Nhiệm vụ 1! Thực tế trên macOS native, chỉ số RSS được cập nhật trễ so với loạt ghi pipeline dồn dập (và macOS không có <code>/proc/&lt;pid&gt;/smaps</code> như Linux nên <code>rdb_last_cow_size</code> luôn báo <code>0</code>). Vì RSS trên macOS đo trễ nên <strong>không dùng RSS trên macOS để chẩn đoán tráo đĩa hay đỉnh CoW</strong>. Nếu muốn tận mắt thấy <code>rdb_last_cow_size &gt; 0</code> và bước nhảy RSS CoW thật khi <code>BGSAVE</code>, hãy chạy Nhiệm vụ 3 trên Linux hoặc trong container Docker Debian (<code>redis:7</code>).</p>
</div>

<p><strong>Đạt khi:</strong> <code>Blocked during error (MISCONF)=true</code>, <code>stop-writes-on-bgsave-error=yes</code> giữ nguyên, và sau khi <code>chmod 0755</code> + gọi <code>BGSAVE</code> thì <code>rdb_last_bgsave_status=ok</code> cùng <code>SET resumed=OK</code>.</p>

<h4>Nhiệm vụ 4 — Bên trong AOF: RESP tất định, đo appendfsync, nén BGREWRITEAOF và sửa AOF an toàn</h4>
<p><strong>Vì sao làm bước này:</strong> AOF (Append-Only File — tệp chỉ ghi thêm) lưu từng lệnh làm thay đổi dữ liệu bằng chính giao thức RESP (<a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Bài 9.4</a>; xem lại <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Bài 1.3 giao thức RESP</a>), tự động viết lại lệnh phụ thuộc thời gian tương đối như <code>EXPIRE 60</code> thành <code>PEXPIREAT &lt;unix-ms&gt;</code> để phát lại ngày mai vẫn ra đúng kết quả. Vì ghi <em>lệnh</em> chứ không ghi <em>trạng thái</em>, 5.000 lần <code>INCR</code> lên một bộ đếm sẽ tạo 5.000 dòng lệnh cho tới khi <code>BGREWRITEAOF</code> nén gọn chúng thành một tệp gốc RDB mới. Đồng thời, bật <code>appendfsync always</code> thay cho <code>everysec</code> bắt đĩa fsync sau từng lệnh và đánh sập thông lượng cỡ mười lần.</p>
<p><strong>Việc phải làm (chia thành 4a / 4b / 4c — khung <code>khoi-dau/04-aof-fixed.mjs</code> đã lắp sẵn <code>batRedisTam</code>, <code>parseInfo</code> và hàm <code>runSetBenchmark(port)</code> để bạn không bị kẹt ở phần bật/tắt server hay lọc output của <code>redis-benchmark</code>):</strong></p>
<ol>
  <li>Trước tiên chạy <code>node chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs</code> để đo mức sụt tốc độ của <code>appendfsync always</code> và thấy 5.000 lệnh <code>INCR</code> phình <code>.incr.aof</code> lên ~285 KB chỉ cho một con số nguyên.</li>
  <li><strong>Phần 4a — Mổ xẻ AOF nhiều phần &amp; đo <code>appendfsync</code>:</strong> Trong <code>khoi-dau/04-aof-fixed.mjs</code>, đọc cấu hình AOF, chạy <code>SET</code>, <code>INCR</code>, <code>EXPIRE 60</code>, in danh sách tệp <code>appendonlydir/</code>, tệp kê khai <code>appendonly.aof.manifest</code> và chuỗi RESP thô trong <code>.incr.aof</code>. Sau đó gọi hàm <code>runSetBenchmark(PORT)</code> có sẵn cho 3 chế độ <code>everysec</code>, <code>always</code>, <code>no</code> và đọc <code>aof_delayed_fsync</code>. <em>Đạt khi (4a):</em> <code>Contains PEXPIREAT: true</code> và <code>everysec</code> nhanh hơn <code>always</code> cỡ chục lần (ở đây ~11 lần req/s và p50 thấp hơn ~12 lần).</li>
  <li><strong>Phần 4b — 5.000 lệnh <code>INCR</code> &amp; nén <code>BGREWRITEAOF</code>:</strong> Cài hàm <code>waitAofRewriteDone(redis)</code>, chạy 5.000 lệnh <code>INCR</code> lên <code>labflow:views:home</code>, đo <code>aof_current_size</code> trước và sau <code>BGREWRITEAOF</code>, rồi xem manifest mới. <em>Đạt khi (4b):</em> <code>aof_current_size</code> co lại hơn 1.000 lần, <code>status=ok</code>, số thứ tự <code>seq</code> trong manifest tăng lên, và <code>labflow:views:home=5000</code>.</li>
  <li><strong>Phần 4c — Sao chép trước khi sửa tệp AOF bị cắt cụt:</strong> Chép cả thư mục <code>appendonlydir/</code> sang thư mục bản sao TRƯỚC bằng <code>fs.cpSync</code> (tuyệt đối không chạy <code>--fix</code> trực tiếp trên thư mục sống!), nối thêm một lệnh RESP dở dang vào tệp <code>.incr.aof</code> của bản sao, kiểm bằng <code>redis-check-aof</code> thấy báo lỗi, sửa bằng <code>redis-check-aof --fix</code> (truyền <code>{ input: 'y&#92;n' }</code>), rồi kiểm lại. <em>Đạt khi (4c):</em> <code>redis-check-aof</code> bắt được phần byte lệch trước khi <code>--fix</code> và báo <code>is valid</code> sau khi <code>--fix</code> trên bản sao.</li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện appendfsync=always chậm và tệp AOF phình to
node chay/rd-lab-9/khoi-dau/04-aof-buggy.mjs

# 2. Chạy bản sửa: đọc RESP, benchmark 3 chế độ, nén BGREWRITEAOF và sửa bản sao AOF
node chay/rd-lab-9/khoi-dau/04-aof-fixed.mjs</code></pre>

<p><strong>Output mong đợi (bản lỗi — đo trên máy soạn):</strong></p>
<div class="out">=== [BUGGY] appendfsync=always &amp; UNBOUNDED AOF BLOAT ===
Benchmark (always, n=2000): SET: 5376.34 requests per second, p50=8.631 msec
Counter labflow:views:home=5000 (just ONE integer!), yet appendonly.aof.1.incr.aof=285040 bytes
aof_current_size=285040 | aof_base_size=0 | auto-aof-rewrite-percentage=0
BUG: Without BGREWRITEAOF, 5,000 INCRs leave 5,000 RESP commands on disk forever.</div>

<p><strong>Output mong đợi (bản đã sửa — đo trên máy soạn; tốc độ req/s và độ trễ p50 sẽ khác tuỳ CPU/SSD của bạn):</strong></p>
<div class="out">=== [FIXED 1] MULTI-PART AOF &amp; DETERMINISTIC RESP ===
config: auto-aof-rewrite-min-size 67108864 auto-aof-rewrite-percentage 100 appenddirname appendonlydir appendfsync everysec
files: appendonly.aof.1.base.rdb, appendonly.aof.1.incr.aof, appendonly.aof.manifest
manifest:
file appendonly.aof.1.base.rdb seq 1 type b
file appendonly.aof.1.incr.aof seq 1 type i startoffset 0
raw RESP in appendonly.aof.1.incr.aof:
*2 | $6 | SELECT | $1 | 0 | *3 | $3 | set | $14 | labflow:user:1 | $5 | cuong | *2 | $4 | incr | $18 | labflow:views:home | *3 | $9 | PEXPIREAT | $14 | labflow:user:1 | $13 | 1796566923743 |
Contains PEXPIREAT (deterministic rewrite of EXPIRE): true
=== [FIXED 2] appendfsync BENCHMARK (n=2000 SET) ===
everysec: SET: 60606.06 requests per second, p50=0.751 msec
always:   SET: 5509.64 requests per second, p50=9.015 msec
no:       SET: 64516.13 requests per second, p50=0.743 msec
aof_delayed_fsync=0
=== [FIXED 3] BGREWRITEAOF COMPACTION ===
Before rewrite: aof_current_size=195111 B | aof_base_size=88 B
After rewrite:  aof_current_size=116 B | aof_base_size=116 B | status=ok
Counter preserved: labflow:views:home=5000
files after rewrite: appendonly.aof.3.base.rdb, appendonly.aof.3.incr.aof, appendonly.aof.manifest
manifest after rewrite:
file appendonly.aof.3.base.rdb seq 3 type b
file appendonly.aof.3.incr.aof seq 3 type i startoffset 11004
=== [FIXED 4] SAFE AOF TRUNCATION REPAIR ON BACKUP COPY ===
Before --fix: AOF analyzed: filename=chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof, size=105, ok_up_to=74, ok_up_to_line=19, diff=31 | AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof is not valid. Use the --fix option to try fixing it.
During --fix: This will shrink the AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof from 105 bytes, with 31 bytes, to 74 bytes | Continue? [y/N]: Successfully truncated AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof
After --fix:  AOF chay/rd-lab-9/.tmp-t4-fixed/appendonlydir-copy-for-fix/appendonly.aof.3.incr.aof is valid</div>

<p><strong>Đạt khi:</strong> <code>Contains PEXPIREAT: true</code>, <code>everysec</code> nhanh hơn vượt trội so với <code>always</code> (ở đây ~11 lần req/s và p50 thấp hơn ~12 lần), <code>BGREWRITEAOF</code> thu gọn <code>aof_current_size</code> hơn 1.000 lần trong khi vẫn giữ <code>labflow:views:home=5000</code>, và <code>redis-check-aof</code> báo <code>is valid</code> sau khi chạy <code>--fix</code> trên bản sao.</p>

<h4>Nhiệm vụ 5 — Tư thế bền vững, CONFIG REWRITE, sao lưu LASTSAVE và khôi phục thảm hoạ 5 bước</h4>
<p><strong>Vì sao làm bước này:</strong> Lưu lâu dài là một bài toán ngân sách RPO (Recovery Point Objective — mức mất dữ liệu tối đa chịu được) và RTO (Recovery Time Objective — thời gian khôi phục tối đa cho phép) (<a href="/courses/redis/learn?lessonSlug=rd-9-5-tu-the-ben">Bài 9.5</a>). Với dữ liệu không thể dựng lại, <strong>Tư thế 4 (AOF everysec + ảnh chụp RDB)</strong> là mặc định chuẩn — nhưng có ba cái bẫy vận hành làm hỏng hàng loạt ca khôi phục thật: (1) gọi <code>CONFIG SET</code> mà quên <code>CONFIG REWRITE</code> thì khởi động lại là mất sạch (và <code>CONFIG REWRITE</code> sẽ lỗi nếu Redis không được bật kèm tệp <code>redis.conf</code>); (2) vòng hỏi <code>LASTSAVE</code> phải xử lý độ phân giải 1 giây Unix và luôn kiểm bản sao bằng <code>redis-check-rdb</code>; (3) khi khôi phục <code>dump.rdb</code> sau một cú <code>FLUSHALL</code> lỡ tay trên máy đang bật Tư thế 4, để nguyên <code>appendonlydir/</code> sẽ làm Redis phát lại đúng lệnh <code>FLUSHALL</code> (<code>DBSIZE=0</code>) — và thậm chí dời <code>appendonlydir/</code> sang bên mà <code>redis.conf</code> vẫn giữ <code>appendonly yes</code> cũng khiến Redis 7/8 bỏ qua <code>dump.rdb</code> và khởi động với <code>DBSIZE=0</code>!</p>
<p><strong>Việc phải làm (chia thành 5a / 5b / 5c — khung <code>khoi-dau/05-restore-fixed.mjs</code> đã cho sẵn <code>startWithConf</code>, <code>stopProc</code>, <code>waitAofReady</code> và <code>parseInfo</code> để bạn tập trung hoàn toàn vào logic bền vững):</strong></p>
<ol>
  <li>Trước tiên chạy <code>node chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs</code> để tận mắt chứng kiến cả ba cái bẫy — gồm cả HAI kiểu khôi phục sai đều trả về <code>DBSIZE=0</code>!</li>
  <li><strong>Phần 5a — Tư thế 4 + <code>CONFIG REWRITE</code> &amp; bảng chọn tư thế:</strong> Dùng <code>startWithConf(confPath)</code> áp Tư thế 4 (<code>appendonly yes</code>, <code>appendfsync everysec</code>, <code>save "900 1 300 100 60 10000"</code>, <code>stop-writes-on-bgsave-error yes</code>, <code>maxmemory-policy noeviction</code>) + <code>CONFIG REWRITE</code>, khởi động lại bằng <code>stopProc</code> + <code>startWithConf</code> và xác nhận <code>aof_enabled=1</code> sống sót. Đồng thời cài hàm <code>choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup })</code> trả về đúng nhãn <code>POSTURE_1_NONE</code>, <code>POSTURE_2_RDB_ONLY</code>, <code>POSTURE_3_AOF_ONLY</code> hoặc <code>POSTURE_4_RDB_AND_AOF</code> cho ba ca đã ghi sẵn tham số bên dưới. <em>Đạt khi (5a):</em> <code>aof_enabled=1 | aof_last_write_status=ok | maxmemory-policy=noeviction</code> sau restart, và ba ca in đúng <code>POSTURE_1_NONE</code>, <code>POSTURE_2_RDB_ONLY</code>, <code>POSTURE_4_RDB_AND_AOF</code>.</li>
  <li><strong>Phần 5b — Sao lưu RDB có kiểm chứng (<code>backupAndVerifyRdb</code>):</strong> Nạp 20 khoá đặt phòng LabFlow (<code>labflow:booking:1..20</code>), cài hàm <code>backupAndVerifyRdb(redis, rdbSrc, rdbDst)</code> hỏi vòng <code>LASTSAVE</code> + <code>rdb_bgsave_in_progress === '0'</code> + <code>rdb_last_bgsave_status === 'ok'</code>, chép sang <code>dump-backup.rdb</code> và kiểm bằng <code>redis-check-rdb</code>. <em>Đạt khi (5b):</em> <code>backupVerified=true</code> kèm dòng <code>RDB looks OK!</code>.</li>
  <li><strong>Phần 5c — Quy trình khôi phục 5 bước thống nhất sau <code>FLUSHALL</code> + Bước xác minh:</strong> Giả lập <code>FLUSHALL</code> (<code>DBSIZE=0</code>), rồi thực hiện đúng 5 bước + bước Xác minh sau đây:
    <ol>
      <li><strong>Bước 1:</strong> Dừng Redis gọn gàng (<code>stopProc</code>).</li>
      <li><strong>Bước 2:</strong> Chép bản sao lưu đã kiểm <code>dump-backup.rdb</code> vào vị trí <code>dump.rdb</code>.</li>
      <li><strong>Bước 3:</strong> Dời <code>appendonlydir</code> cũ sang bên (<code>appendonlydir.old</code>) để AOF không thể phát lại <code>FLUSHALL</code>.</li>
      <li><strong>Bước 4:</strong> Khởi động Redis với AOF tạm tắt (<code>startWithConf(confPath, ['--appendonly', 'no'])</code>) để Redis thật sự nạp <code>dump.rdb</code>, rồi kiểm tra <code>DBSIZE=20</code> và <code>labflow:booking:1=room-1</code>.</li>
      <li><strong>Bước 5:</strong> Bật lại AOF từ dữ liệu vừa phục hồi (<code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code> + <code>waitAofReady</code>).</li>
    </ol>
    <strong>Xác minh (lượt kiểm cuối, không phải Bước 6):</strong> Dừng rồi khởi động lại Redis bình thường bằng <code>redis.conf</code> (không có cờ <code>--appendonly no</code>) và xác nhận <code>DBSIZE=20</code> cùng <code>aof_enabled=1</code> sống sót! <em>Đạt khi (5c):</em> <code>Step 4 (boot --appendonly no): DBSIZE=20</code> và <code>Verify (normal restart with redis.conf after Step 5): DBSIZE=20 | aof_enabled=1</code>.
  </li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện cả ba cái bẫy cấu hình và khôi phục ra DBSIZE=0
node chay/rd-lab-9/khoi-dau/05-restore-buggy.mjs

# 2. Chạy bản đã sửa: Tư thế 4 + sao lưu kiểm chứng + khôi phục 5 bước sau FLUSHALL
node chay/rd-lab-9/khoi-dau/05-restore-fixed.mjs</code></pre>

<p>Khung hàm chọn tư thế và 3 lời gọi có sẵn tham số trong <code>khoi-dau/05-restore-fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Trả đúng nhãn: 'POSTURE_1_NONE' | 'POSTURE_2_RDB_ONLY' | 'POSTURE_3_AOF_ONLY' | 'POSTURE_4_RDB_AND_AOF'
function choosePersistencePosture({ rebuildable, maxLossSeconds, needsFastBackup }) {
  // TODO 5a-1: cài quy tắc chọn 4 tư thế
}

// Ba lời gọi ghi sẵn trong khoi-dau/05-restore-fixed.mjs:
choosePersistencePosture({ rebuildable: true,  maxLossSeconds: Infinity, needsFastBackup: false }); // -&gt; POSTURE_1_NONE
choosePersistencePosture({ rebuildable: false, maxLossSeconds: 60,       needsFastBackup: true  }); // -&gt; POSTURE_2_RDB_ONLY
choosePersistencePosture({ rebuildable: false, maxLossSeconds: 1,        needsFastBackup: true  }); // -&gt; POSTURE_4_RDB_AND_AOF</code></pre>

<p>Sổ tay khôi phục 5 bước trên máy chủ Linux VPS (dùng chung đúng một dãy 5 bước + Xác minh như Phần 5c và lời giải):</p>
<pre><code class="language-bash"># Bước 1: Dừng Redis gọn gàng để máy đang chạy không ghi đè tệp sao lưu của bạn
sudo systemctl stop redis-server
# Bước 2: Chép tệp dump đã kiểm bằng redis-check-rdb vào dir/dbfilename với đúng quyền sở hữu
sudo cp /backup/dump-verified.rdb /var/lib/redis/dump.rdb
sudo chown redis:redis /var/lib/redis/dump.rdb
# Bước 3: Dời appendonlydir cũ sang bên để AOF không thể phát lại FLUSHALL
sudo mv /var/lib/redis/appendonlydir /var/lib/redis/appendonlydir.old
# Bước 4: Khởi động với AOF tạm tắt để Redis nạp dump.rdb, rồi kiểm DBSIZE
sudo sed -i 's/^appendonly yes/appendonly no/' /etc/redis/redis.conf
sudo systemctl start redis-server
redis-cli DBSIZE
# Bước 5: Bật lại AOF từ dữ liệu vừa khôi phục và ghi bền xuống redis.conf
redis-cli CONFIG SET appendonly yes
redis-cli CONFIG REWRITE
# Xác minh: Khởi động lại lần cuối với redis.conf để chắc chắn dữ liệu và AOF sống sót
sudo systemctl restart redis-server
redis-cli DBSIZE &amp;&amp; redis-cli INFO persistence | grep aof_enabled</code></pre>

<p><strong>Output mong đợi (bản lỗi):</strong></p>
<div class="out">=== [BUGGY 1] CONFIG REWRITE WITHOUT redis.conf ===
CONFIG REWRITE =&gt; ERROR: ERR The server is running without a config file
=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===
Before restart: aof_enabled=1 | After restart (forgot CONFIG REWRITE): aof_enabled=0
=== [BUGGY 3] FAILED RDB RESTORE WHILE AOF WINS STARTUP ===
After accidental FLUSHALL: DBSIZE=0
Buggy restore A (copied dump.rdb, kept appendonlydir):            DBSIZE=0 (AOF replayed FLUSHALL!)
Buggy restore B (moved appendonlydir, conf still appendonly=yes): DBSIZE=0 (ignored dump.rdb!)</div>

<p><strong>Output mong đợi (bản đã sửa):</strong></p>
<div class="out">=== [FIXED 1] POSTURE 4 + CONFIG REWRITE SURVIVED RESTART ===
aof_enabled=1 | aof_last_write_status=ok | maxmemory-policy=noeviction
=== [FIXED 2] VERIFIED BACKUP (LASTSAVE POLL + redis-check-rdb) ===
backupVerified=true | checkLine=[offset 635] &#92;o/ RDB looks OK! &#92;o/
=== [FIXED 3] 5-STEP DISASTER RESTORE (AFTER FLUSHALL) ===
After FLUSHALL: DBSIZE=0
Step 4 (boot --appendonly no): DBSIZE=20 | labflow:booking:1=room-1 | rdb_last_load_keys_loaded=20
Verify (normal restart with redis.conf after Step 5): DBSIZE=20 | aof_enabled=1
=== [FIXED 4] PERSISTENCE POSTURE MATRIX ===
Pure room-list cache:    POSTURE_1_NONE
Analytics view counters: POSTURE_2_RDB_ONLY
Booking queue &amp; ledger:  POSTURE_4_RDB_AND_AOF</div>

<p><strong>Đạt khi:</strong> Đạt cả ba phần (5a, 5b, 5c): <code>backupVerified=true</code> kèm <code>RDB looks OK!</code>, <code>Step 4 (boot --appendonly no): DBSIZE=20</code>, <code>Verify (normal restart with redis.conf after Step 5): DBSIZE=20 | aof_enabled=1</code>, và ba nhãn tư thế khớp hoàn toàn.</p>

<h4>Nhiệm vụ 6 — Kiểm toán sự cố lúc 2 giờ sáng: sửa bốn lỗi ẩn trên VPS 6 GB của LabFlow</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật hiếm khi sự cố chỉ nằm gọn trong một bài học đơn lẻ — nó thường là tổ hợp sai cùng lúc ở cỡ RAM, chính sách đẩy khoá, độ an toàn RDB và lưu cấu hình. Tệp <code>chay/rd-lab-9/khoi-dau/06-incident-audit.mjs</code> mô phỏng một pull request (PR) cấu hình Redis cho LabFlow trên VPS 6 GB (ngân sách Redis 1.024 MB) đang gài sẵn <strong>bốn lỗi âm thầm</strong> trải đều từ Bài 9.1 tới Bài 9.5.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-9/khoi-dau/06-incident-audit.mjs</code> và đọc kỹ bốn dòng <code>[FAIL]</code> — đó là manh mối kiểm toán duy nhất của bạn.</li>
  <li>Tự rà phần cấu hình và các lệnh ghi khoá mẫu trong <code>khoi-dau/06-incident-audit.mjs</code>, chẩn đoán cả bốn lỗi âm thầm trải đều từ Bài 9.1 tới Bài 9.5 rồi sửa trực tiếp trong tệp (chỉ mở Gợi ý 2 hoặc Gợi ý 3 khi thật sự bí).</li>
  <li>Chạy lại cho tới khi cả bốn cổng đều hiện <code>[PASS]</code> và dòng cuối in <code>AUDIT RESULT: 4/4 passed</code>.</li>
</ol>

<pre><code class="language-bash"># Chạy trước khi sửa (trượt 0/4), soi 4 manh mối [FAIL], tự sửa rồi chạy lại tới khi đạt 4/4
node chay/rd-lab-9/khoi-dau/06-incident-audit.mjs</code></pre>

<p><strong>Output mong đợi (trước khi sửa — dùng 4 dòng <code>[FAIL]</code> này làm manh mối kiểm toán):</strong></p>
<div class="out">[FAIL] Check 1 (9.1 Sizing): maxmemory=960MB (93.8% of 1024MB budget; must be 60%-70%)
[FAIL] Check 2 (9.2 Eviction &amp; TTL): policy=allkeys-lru, cacheTTL=-1, lockTTL=60, queueTTL=-1
[FAIL] Check 3 (9.3 RDB &amp; MISCONF): stop-writes-on-bgsave-error=no, rdb_last_bgsave_status=ok
[FAIL] Check 4 (9.4-9.5 Posture &amp; REWRITE): aof_enabled=1, appendfsync=everysec, confHasAof=false, rdbCheckOk=true
AUDIT RESULT: 0/4 passed</div>

<p><strong>Đạt khi:</strong> Cả bốn cổng kiểm đều in <code>[PASS]</code> và dòng tổng kết là <code>AUDIT RESULT: 4/4 passed</code> (chỉ đối chiếu Lời giải tham khảo bên dưới sau khi tự qua).</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Đặt maxmemory ở 90–95% RAM dựa theo con số used_memory lúc vắng.</strong> <em>Triệu chứng:</em> Ban ngày mọi thứ êm ru, tới nửa đêm một lượt <code>BGSAVE</code> hay <code>BGREWRITEAOF</code> kích hoạt OOM killer của Linux (<code>Exited (137)</code>) — và nhân luôn giết tiến trình lớn nhất (tiến trình cha của Redis, chứ không phải tiến trình con!). <em>Nguyên nhân:</em> <code>used_memory</code> bỏ qua phần RSS nhân đôi do sao-chép-khi-ghi khi fork (tăng tạm 30–50% khi nặng ghi), đỉnh tải (<code>used_memory_peak</code>), và nguy cơ bị tráo ra đĩa (<code>mem_fragmentation_ratio &lt; 1,0</code>). <em>Cách sửa:</em> Chọn cỡ từ <code>used_memory_peak</code> cộng chỗ trống cho fork, giữ <code>maxmemory</code> trong khoảng 60–70% ngân sách RAM cho Redis, và coi tỉ lệ phân mảnh <code>&lt; 1,0</code> là sự cố khẩn cấp cần thêm RAM hoặc giảm dữ liệu ngay.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Chạy chung cache, khoá phân tán và hàng đợi trên một máy Redis với allkeys-lru (hoặc volatile-lru mà quên đặt TTL).</strong> <em>Triệu chứng:</em> Lúc cao điểm hoặc bị bot quét URL lạnh, khoá giữ chỗ hay việc trong hàng đợi tự biến mất không một dòng log lỗi; HOẶC máy đặt <code>volatile-lru</code> "nghe rất an toàn" bỗng nổ <code>OOM</code> chặn toàn bộ lệnh ghi. <em>Nguyên nhân:</em> Đẩy khoá không hiểu nghiệp vụ của từng khoá, còn mọi chính sách <code>volatile-*</code> âm thầm thoái hoá thành <code>noeviction</code> nếu không khoá nào có TTL. <em>Cách sửa:</em> Tách hai máy Redis riêng: máy cache (<code>allkeys-lfu</code>, Tư thế 1) và máy dữ liệu bền vững (<code>noeviction</code>, Tư thế 4). Nếu bắt buộc dùng chung trên một VPS, hãy áp kỷ luật TTL chặt (chỉ khoá cache mang TTL) + <code>volatile-lfu</code> + script kiểm toán TTL định kỳ bằng <code>SCAN</code>.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Gặp MISCONF liền tắt stop-writes-on-bgsave-error no, hoặc khôi phục dump.rdb khi appendonly yes vẫn đang bật.</strong> <em>Triệu chứng:</em> Sau cú vá ẩu lúc 3 giờ sáng, web chạy lại nhưng vài tiếng sau mất điện là mất sạch dữ liệu vì <code>dump.rdb</code> chưa bao giờ được ghi; HOẶC chép bản sao lưu <code>dump.rdb</code> hợp lệ vào đúng chỗ xong bật Redis lên vẫn ra <code>DBSIZE = 0</code>. <em>Nguyên nhân:</em> Tắt <code>stop-writes-on-bgsave-error</code> chỉ che giấu lỗi đĩa đầy/sai quyền/overcommit thay vì sửa nó; còn hễ <code>appendonly yes</code> đang bật thì Redis luôn ưu tiên nạp AOF (phát lại lệnh <code>FLUSHALL</code> hoặc khởi động rỗng) và bỏ qua hoàn toàn <code>dump.rdb</code>. <em>Cách sửa:</em> Luôn sửa nguyên nhân gốc của <code>MISCONF</code> rồi xác nhận <code>rdb_last_bgsave_status:ok</code>; khi khôi phục RDB, phải vừa dời <code>appendonlydir</code> sang bên VỪA khởi động lượt nạp với <code>appendonly no</code>, kiểm <code>DBSIZE</code> xong mới bật lại bằng <code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code>.</p>
</div>

<ul>
  <li><strong>Dùng <code>sleep 5</code> thay vì hỏi vòng <code>LASTSAVE</code> trong script sao lưu:</strong> <em>Triệu chứng:</em> Chạy ngon trên máy dev 10 MB, nhưng lên production 2 GB thì âm thầm chép trúng tệp cũ hoặc chưa kịp đổi tên. <em>Cách sửa:</em> Hỏi vòng <code>rdb_bgsave_in_progress === '0'</code> kết hợp <code>LASTSAVE &gt; before</code> (xử lý độ phân giải 1 giây Unix), kiểm <code>rdb_last_bgsave_status === 'ok'</code>, rồi chạy <code>redis-check-rdb</code> tự động trên mọi bản sao lưu.</li>
  <li><strong>Chạy <code>redis-check-aof --fix</code> thẳng lên thư mục <code>appendonlydir/</code> đang sống:</strong> <em>Triệu chứng:</em> Mất vĩnh viễn toàn bộ lệnh nằm sau vị trí hỏng mà không còn đường đối chiếu. <em>Cách sửa:</em> Luôn chép trọn thư mục <code>appendonlydir/</code> ra bản sao trước, đọc kỹ phần chênh lệch rồi mới chạy <code>--fix</code>.</li>
  <li><strong>Mặc định rằng Redis thuê ngoài (managed Redis) tự có Tư thế 4:</strong> <em>Triệu chứng:</em> Sơ đồ ghi có lưu lâu dài, nhưng khi nút hỏng thì mất trắng dữ liệu. <em>Cách sửa:</em> Chạy <code>CONFIG GET appendonly save maxmemory-policy</code> lên đúng đầu nối thật và diễn tập khôi phục thử vào một máy nháp.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (cả 6 nhiệm vụ — không lộ đáp án)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Ba vùng ngưỡng của <code>mem_fragmentation_ratio</code> là gì, và vì sao cờ máy nguội/vừa FLUSH phải được kiểm trước mọi ngưỡng số? Cờ <code>redis-cli</code> nào xếp hạng khoá theo số byte thật thay vì số phần tử?</li>
    <li><strong>Nhiệm vụ 2:</strong> Lệnh nào duyệt khoá từng mẻ mà không chặn luồng đơn của Redis, và làm sao gom các lệnh kiểm TTL để tránh N vòng mạng? Vì sao LFU thắng LRU trước đợt khoá lạnh chỉ ghé một lần?</li>
    <li><strong>Nhiệm vụ 3:</strong> Khi cứu <code>MISCONF</code>, cờ an toàn nào tuyệt đối phải giữ nguyên, và nguyên nhân hệ điều hành gốc nào đang chặn <code>BGSAVE</code> ghi <code>dump.rdb</code>?</li>
    <li><strong>Nhiệm vụ 4:</strong> Vì sao phải chờ quá trình viết lại AOF nền kết thúc trước khi đo <code>aof_current_size</code>, và bước bảo hiểm nào bắt buộc làm trước khi chạy công cụ sửa trên <code>appendonlydir/</code>?</li>
    <li><strong>Nhiệm vụ 5:</strong> Độ phân giải thời gian của <code>LASTSAVE</code> là bao nhiêu, và khi Redis khởi động có cả <code>dump.rdb</code> lẫn cấu hình AOF trong <code>redis.conf</code> thì bên nào được ưu tiên?</li>
    <li><strong>Nhiệm vụ 6:</strong> Ánh xạ từng dòng <code>[FAIL]</code> về đúng bài học: 9.1 vùng trần chừa chỗ fork, 9.2 chính sách đẩy khoá &amp; kỷ luật TTL, 9.3 chốt an toàn RDB, và 9.4–9.5 ghi bền cấu hình xuống đĩa.</li>
  </ul>
</details>
<details><summary>Gợi ý 2 — Điểm kiểm tra cụ thể &amp; chỗ dễ vấp (Nhiệm vụ 1–6)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Kiểm <code>isColdOrJustFlushed</code> trước, rồi mới xét vùng tráo đĩa (<code>&lt; 1,0</code>) và phân mảnh cao (<code>&gt; 1,5</code>). Với <code>--memkeys</code>, nhớ truyền <code>--memkeys-samples 0</code> để đo đủ mọi trường trong hash. Trong <code>planMemorySizing</code>, kiểm cả hai điều kiện: <code>maxmemoryRatio</code> nằm trong <code>0,6–0,7</code> VÀ <code>peakMb + forkHeadroomMb &lt;= hostRedisBudgetMb</code>.</li>
    <li><strong>Nhiệm vụ 2:</strong> Lặp <code>redis.scan</code> với <code>MATCH labflow:*</code> cho tới khi con trỏ về <code>'0'</code>, dùng <code>pipeline()</code> gom lệnh <code>TTL</code> theo từng mẻ (<code>TTL === -1</code> là không có hạn; <code>TTL &gt;= 0</code> là có hạn).</li>
    <li><strong>Nhiệm vụ 3:</strong> Khôi phục quyền thư mục về <code>0755</code>, gọi <code>BGSAVE</code> thủ công, hỏi vòng <code>INFO persistence</code> tới khi <code>rdb_bgsave_in_progress === '0'</code> và kiểm <code>rdb_last_bgsave_status === 'ok'</code> — lệnh ghi sẽ tự mở lại.</li>
    <li><strong>Nhiệm vụ 4:</strong> Hỏi vòng <code>aof_rewrite_in_progress === '0'</code> sau <code>BGREWRITEAOF</code>, dùng hàm <code>runSetBenchmark(PORT)</code> đã cấp sẵn, chép <code>appendonlydir/</code> bằng <code>fs.cpSync</code> trước, rồi truyền <code>'y&#92;n'</code> qua tuỳ chọn <code>input</code> của <code>execFileSync</code> khi gọi <code>redis-check-aof --fix</code>.</li>
    <li><strong>Nhiệm vụ 5:</strong> Xử lý độ phân giải 1 giây Unix của <code>LASTSAVE</code> để <code>nowSave &gt; before</code> chắc chắn nhích lên; ở Bước 4 của quy trình khôi phục, chỉ dời <code>appendonlydir</code> sang bên là chưa đủ nếu <code>redis.conf</code> vẫn ghi <code>appendonly yes</code>.</li>
    <li><strong>Nhiệm vụ 6:</strong> Kiểm toán đúng bốn chỗ trong <code>06-incident-audit.mjs</code>: (1) <code>maxmemory</code> trong <code>redis.conf</code> so với vùng 60–70% của 1.024 MB; (2) <code>maxmemory-policy</code> cùng tiền tố khoá nào phải/không được có TTL; (3) <code>stop-writes-on-bgsave-error</code>; (4) lưu bền lệnh <code>CONFIG SET appendonly yes</code> xuống tệp <code>redis.conf</code>.</li>
  </ul>
</details>
<details><summary>Gợi ý 3 — Gần lời giải chi tiết (Nhiệm vụ 1–6)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1 &amp; 2:</strong> Trong <code>classifyFragmentation</code>: <code>if (isColdOrJustFlushed) return 'IGNORE_COLD'; if (ratio &lt; 1.0) return 'SWAP_EMERGENCY'; if (ratio &gt; 1.5) return 'HIGH_FRAGMENTATION'; return 'HEALTHY';</code>. Trong <code>auditTtlDiscipline</code>: <code>const [next, keys] = await redis.scan(cursor, 'MATCH', 'labflow:*', 'COUNT', 200)</code>, gom <code>p.ttl(k)</code> bằng pipeline, bắt <code>labflow:cache:*</code> có <code>ttl === -1</code> và <code>labflow:lock:*</code> / <code>labflow:queue:*</code> có <code>ttl &gt;= 0</code>.</li>
    <li><strong>Nhiệm vụ 3 &amp; 4:</strong> Nhiệm vụ 3 gọi <code>fs.chmodSync(WORK, 0o755)</code> + <code>await redis.bgsave()</code> + <code>await waitBgsaveDone(redis)</code> mà không đụng tới <code>stop-writes-on-bgsave-error</code>. Nhiệm vụ 4 chép <code>aofDir</code> bằng <code>fs.cpSync(aofDir, copyDir, { recursive: true })</code>, nối thêm chuỗi RESP cắt cụt vào bản sao và chạy <code>execFileSync('redis-check-aof', ['--fix', copyIncrRel], { input: 'y&#92;n', encoding: 'utf8' })</code>.</li>
    <li><strong>Nhiệm vụ 5:</strong> Trước <code>bgsave()</code>, nếu <code>Math.floor(Date.now() / 1000) &lt;= before</code> thì đợi <code>1100 ms</code> để <code>LASTSAVE</code> chắc chắn tăng. Ở Bước 4 của quy trình khôi phục 5 bước, bật bằng <code>startWithConf(confPath, ['--appendonly', 'no'])</code>, kiểm <code>DBSIZE === 20</code>, rồi ở Bước 5 chạy <code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code> + <code>waitAofReady</code>, cuối cùng chạy bước Xác minh bằng <code>startWithConf(confPath)</code>.</li>
    <li><strong>Nhiệm vụ 6 (đủ 4 chỗ sửa):</strong> (1) Đổi <code>maxmemory 960mb</code> &rarr; <code>maxmemory 665mb</code> (64,9% của 1.024 MB); (2) Đổi <code>maxmemory-policy allkeys-lru</code> &rarr; <code>volatile-lfu</code> (hoặc <code>volatile-lru</code>), thêm <code>'EX', 300</code> cho <code>labflow:cache:rooms:all</code> và bỏ <code>'EX', 60</code> khỏi <code>labflow:lock:room-A201</code>; (3) Đổi <code>stop-writes-on-bgsave-error no</code> &rarr; <code>yes</code>; (4) Thêm <code>await redis.config('REWRITE')</code> ngay sau <code>await redis.config('SET', 'appendonly', 'yes')</code> và giữ <code>await waitAofReady(redis)</code> trước khi gọi <code>BGSAVE</code>.</li>
  </ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Soi bộ nhớ, <code>--memkeys</code> &amp; chọn cỡ 60–70%</td><td>1.5</td><td><code>--memkeys</code> tóm đúng <code>labflow:heavy_report</code>; đủ 4 nhãn phân mảnh; <code>planMemorySizing</code> ra 665 MB và <code>safe=true</code></td></tr>
    <tr><td>Nhiệm vụ 2 — Bẫy đẩy khoá, LRU/LFU &amp; kỷ luật TTL</td><td>1.5</td><td>Tái hiện đủ 3 lỗi; <code>OBJECT IDLETIME</code> chỉ về 0 sau <code>GET</code>; <code>OBJECT FREQ</code> khoá nóng &gt; 5; <code>volatile-lfu</code> giữ sống lock, queue, cache nóng kèm <code>audit.ok=true</code></td></tr>
    <tr><td>Nhiệm vụ 3 — RDB fork/CoW &amp; cứu <code>MISCONF</code> đúng gốc</td><td>1.5</td><td>Đo được <code>BGSAVE</code> + <code>latest_fork_usec</code>; tái hiện <code>MISCONF</code>; khôi phục xong vẫn giữ <code>stop-writes-on-bgsave-error=yes</code></td></tr>
    <tr><td>Nhiệm vụ 4 — AOF nhiều phần, <code>appendfsync</code>, nén &amp; sửa</td><td>1.5</td><td>Thấy <code>PEXPIREAT</code> trong RESP thô; đo đủ 3 chế độ <code>appendfsync</code>; <code>BGREWRITEAOF</code> nén &gt;1.000 lần; <code>redis-check-aof --fix</code> hợp lệ trên bản sao</td></tr>
    <tr><td>Nhiệm vụ 5 — Tư thế 4, <code>CONFIG REWRITE</code>, sao lưu &amp; khôi phục 5 bước</td><td>2</td><td>Chứng minh mất <code>CONFIG SET</code> khi thiếu <code>REWRITE</code>; kiểm bản sao bằng <code>redis-check-rdb</code>; khôi phục <code>DBSIZE=20</code> sau <code>FLUSHALL</code> và sống sót qua lần restart thường</td></tr>
    <tr><td>Nhiệm vụ 6 — Kiểm toán sự cố 2 giờ sáng trên VPS</td><td>2</td><td>Cả bốn cổng kiểm đều in <code>[PASS]</code> và dòng kết luận là <code>AUDIT RESULT: 4/4 passed</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đủ 6 bản lỗi + 6 bản sửa chạy mã thoát 0, không để sót tiến trình nền</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
  <p>Toàn bộ tệp lời giải chạy thật nằm trong <code>chay/rd-lab-9/giai/</code> (chạy trọn gói cả 12 script bằng <code>node chay/rd-lab-9/giai/run-all.mjs</code>). Dưới đây là phần lõi và lý do cho từng quyết định thiết kế:</p>

  <p><strong>1. Nhiệm vụ 1 — Phân loại phân mảnh &amp; chọn cỡ RAM chừa chỗ fork/CoW (<code>giai/01-memory-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">function classifyFragmentation(ratio, isColdOrJustFlushed = false) {
  if (isColdOrJustFlushed) return 'IGNORE_COLD';
  if (ratio &lt; 1.0) return 'SWAP_EMERGENCY';
  if (ratio &gt; 1.5) return 'HIGH_FRAGMENTATION';
  return 'HEALTHY';
}

function planMemorySizing({ hostRedisBudgetMb, peakMb, maxmemoryRatio = 0.65 }) {
  const maxmemoryMb = Math.floor(hostRedisBudgetMb * maxmemoryRatio);
  const forkHeadroomMb = Math.ceil(peakMb * 0.5);
  const requiredMb = peakMb + forkHeadroomMb;
  const safe = maxmemoryRatio &gt;= 0.6 &amp;&amp; maxmemoryRatio &lt;= 0.7 &amp;&amp; requiredMb &lt;= hostRedisBudgetMb;
  return { maxmemoryMb, forkHeadroomMb, requiredMb, safe };
}
// Vì sao: luôn tính từ đỉnh used_memory_peak + 50% dự phòng CoW khi fork, giữ maxmemory trong 60-70% ngân sách RAM.</code></pre>

  <p><strong>2. Nhiệm vụ 2 — Kiểm toán kỷ luật TTL không chặn bằng SCAN &amp; khiên volatile-lfu (<code>giai/02-eviction-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">async function auditTtlDiscipline(redis) {
  const cacheMissingTtl = [];
  const protectedHasTtl = [];
  let cursor = '0';
  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', 'labflow:*', 'COUNT', 200);
    cursor = next;
    if (keys.length === 0) continue;
    const p = redis.pipeline();
    for (const k of keys) p.ttl(k);
    const ttls = await p.exec();
    for (let i = 0; i &lt; keys.length; i++) {
      const key = keys[i], ttl = ttls[i][1];
      if (key.startsWith('labflow:cache:') &amp;&amp; ttl === -1) cacheMissingTtl.push(key);
      if ((key.startsWith('labflow:lock:') || key.startsWith('labflow:queue:')) &amp;&amp; ttl &gt;= 0) {
        protectedHasTtl.push(key);
      }
    }
  } while (cursor !== '0');
  return { cacheMissingTtl, protectedHasTtl, ok: cacheMissingTtl.length === 0 &amp;&amp; protectedHasTtl.length === 0 };
}
// Vì sao: volatile-lfu chỉ đẩy khoá có TTL và giữ lại khoá cache nóng trước đợt bot quét,
// trong khi khoá lock/queue không đặt TTL được bảo vệ tuyệt đối.</code></pre>

  <p><strong>3. Nhiệm vụ 3 — Cứu lỗi MISCONF đúng quy trình mà không tắt chốt an toàn (<code>giai/03-rdb-cow-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Sửa nguyên nhân gốc (trả quyền thư mục 0755) trong khi giữ nguyên stop-writes-on-bgsave-error=yes
fs.chmodSync(WORK, 0o755);
await redis.bgsave();
const persRecovered = await waitBgsaveDone(redis);
const writeRecovered = await redis.set('labflow:booking:after_fix', 'persisted');
// Vì sao: ngay khi BGSAVE thành công (rdb_last_bgsave_status=ok), Redis tự động mở lại lệnh ghi.</code></pre>

  <p><strong>4. Nhiệm vụ 4 — Nén AOF bằng BGREWRITEAOF &amp; chép bản sao trước khi sửa cắt cụt (<code>giai/04-aof-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Nén 5.000 lệnh INCR thành một tệp base RDB gọn nhẹ + tăng số thứ tự seq trong manifest
await redis.bgrewriteaof();
const pAfterRewrite = await waitAofRewriteDone(redis);

// LUÔN sao chép cả thư mục appendonlydir trước khi chạy redis-check-aof --fix
const copyDir = path.join(WORK, 'appendonlydir-copy-for-fix');
fs.cpSync(aofDir, copyDir, { recursive: true });
execFileSync('redis-check-aof', ['--fix', copyIncrRel], { input: 'y&#92;n', encoding: 'utf8' });
// Vì sao: --fix cắt bỏ mọi byte phía sau chỗ hỏng; sao chép trước giúp bạn soi rõ dữ liệu bị cắt.</code></pre>

  <p><strong>5. Nhiệm vụ 5 — Sao lưu hỏi vòng LASTSAVE có kiểm chứng &amp; khôi phục RDB 5 bước (<code>giai/05-restore-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Sao lưu an toàn: xử lý độ phân giải 1 giây của LASTSAVE + hỏi vòng rdb_bgsave_in_progress + redis-check-rdb
const before = await redis.lastsave();
if (Math.floor(Date.now() / 1000) &lt;= before) await new Promise((r) =&gt; setTimeout(r, 1100));
await redis.bgsave();
// ... chờ tới khi rdb_bgsave_in_progress === '0' &amp;&amp; nowSave &gt; before &amp;&amp; rdb_last_bgsave_status === 'ok'
fs.copyFileSync(rdbSrc, rdbDst);
execFileSync('redis-check-rdb', [path.relative(process.cwd(), rdbDst)], { encoding: 'utf8' });

// Khôi phục 5 bước thống nhất sau FLUSHALL + Bước xác minh:
// Bước 1: Dừng Redis -&gt; Bước 2: Chép dump-backup.rdb vào dump.rdb -&gt; Bước 3: Đổi tên appendonlydir -&gt; appendonlydir.old
// Bước 4: Bật với ['--appendonly', 'no'] để Redis thật sự nạp dump.rdb và kiểm DBSIZE=20
// Bước 5: Bật lại AOF bằng CONFIG SET appendonly yes + CONFIG REWRITE (kích hoạt ghi lại tệp base mới từ dữ liệu đã phục hồi)
// Xác minh: Khởi động lại lần cuối với redis.conf (không có --appendonly no) để xác nhận DBSIZE=20 &amp; aof_enabled=1</code></pre>

  <p><strong>6. Nhiệm vụ 6 — Cấu hình VPS đã sửa cho kiểm toán 2 giờ sáng (<code>giai/06-incident-audit-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// redis.conf đã sửa + CONFIG REWRITE khi đang chạy:
// maxmemory 665mb (64,9% ngân sách 1024 MB), maxmemory-policy volatile-lfu,
// stop-writes-on-bgsave-error yes, appendfsync everysec,
// labflow:cache:rooms:all có EX 300, lock &amp; queue không có TTL,
// kèm CONFIG SET appendonly yes + CONFIG REWRITE (chờ lượt ghi lại AOF xong trước khi gọi BGSAVE).</code></pre>

  <p><strong>Output thật đã kiểm chứng từ lời giải Nhiệm vụ 6:</strong></p>
  <div class="out">[PASS] Check 1 (9.1 Sizing): maxmemory=665MB (64.9% of 1024MB budget; must be 60%-70%)
[PASS] Check 2 (9.2 Eviction &amp; TTL): policy=volatile-lfu, cacheTTL=300, lockTTL=-1, queueTTL=-1
[PASS] Check 3 (9.3 RDB &amp; MISCONF): stop-writes-on-bgsave-error=yes, rdb_last_bgsave_status=ok
[PASS] Check 4 (9.4-9.5 Posture &amp; REWRITE): aof_enabled=1, appendfsync=everysec, confHasAof=true, rdbCheckOk=true
AUDIT RESULT: 4/4 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Đo thời gian khởi động RTO (trước so với sau BGREWRITEAOF):</strong> Ghi 50.000 lệnh <code>INCR</code> vào một Redis tạm bật AOF với <code>auto-aof-rewrite-percentage 0</code>, tắt rồi khởi động lại và bấm giờ theo mili giây tới khi <code>PING</code> trả <code>PONG</code> (nhớ rằng lúc đang nạp lại, Redis trả lỗi <code>-LOADING</code>!). Sau đó chạy <code>BGREWRITEAOF</code>, khởi động lại lần nữa rồi so sánh tốc độ nạp. <em>Đạt khi:</em> bạn in được cả hai mốc thời gian khởi động và thấy bản sau khi nén khởi động nhanh hơn rõ rệt.</li>
  <li><strong>Phòng thủ đẩy khoá trước tấn công phá cache (cache-busting DoS):</strong> Giả lập bot gửi 1.000 URL ngẫu nhiên dùng một lần (<code>labflow:cache:url:&lt;uuid&gt;</code>) trong khi 10 khoá nóng thật được đọc liên tục dưới trần <code>maxmemory 3mb</code>. So sánh số khoá nóng sống sót giữa <code>volatile-lru</code> (<code>maxmemory-samples 5</code> vs <code>10</code>) với <code>volatile-lfu</code>. <em>Đạt khi:</em> script in ra số khoá nóng sống sót của cả hai chính sách và chứng minh LFU bảo vệ được nhiều khoá nóng hơn hẳn.</li>
  <li><strong>Cron sao lưu có xoay vòng và tự diễn tập khôi phục:</strong> Mở rộng hàm <code>backupAndVerifyRdb()</code> của Nhiệm vụ 5 để đặt tên theo ngày giờ (<code>dump-YYYY-MM-DD-HHMM.rdb</code>), tính mã băm SHA-256, chỉ giữ tối đa 7 bản mới nhất (tránh để tệp sao lưu phình làm đầy đĩa VPS dùng chung theo cùng cơ chế sự cố ngày 18/08/2026 trên <code>cuongthai.com</code>, khi đĩa VPS còn 1,8 GB lúc build Next.js làm deploy chết vì <code>no space left on device</code>), rồi tự động bật một Redis nháp ở cổng phụ nạp thử bản sao lưu và đối chiếu <code>DBSIZE</code>. <em>Đạt khi:</em> script in ra SHA-256, số tệp giữ lại &le; 7 và <code>DBSIZE</code> khôi phục khớp 100%.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Ứng với việc gì khi đi làm:</strong> Mọi nhóm backend chạy Redis bằng Docker Compose hay trên máy chủ ảo đều đụng bốn việc thường nhật của lab này: tính dung lượng RAM để tránh chết OOM khi sao lưu nền, tách riêng máy cache với máy dữ liệu (hoặc giữ kỷ luật đẩy khoá/TTL), xử lý sự cố <code>MISCONF</code> hay vọt độ trễ lúc 2 giờ sáng mà không phá hỏng độ bền dữ liệu, và diễn tập khôi phục định kỳ để bản sao lưu là thật chứ không phải niềm tin.</p>
<ul>
  <li><strong>Câu hỏi phỏng vấn 1: "Redis báo <code>used_memory</code> = 4 GB trên máy 8 GB, vì sao nhân Linux vẫn giết nó bằng OOM killer lúc đang sao lưu — và <code>mem_fragmentation_ratio = 0,85</code> nghĩa là gì?"</strong><br>
  <em>Trả lời mẫu:</em> Khi <code>BGSAVE</code> hoặc <code>BGREWRITEAOF</code> chạy, Redis fork tiến trình con và cơ chế sao-chép-khi-ghi (CoW) nhân đôi mọi trang 4 KB bị sửa (hoặc 2 MB nếu quên tắt Transparent Huge Pages!), làm RSS vọt tạm 30–50% trên máy nặng ghi; khi cạn RAM, OOM killer chọn giết tiến trình lớn nhất là tiến trình cha của Redis. Do đó cần đặt <code>maxmemory</code> quanh 60–70% RAM tính từ <code>used_memory_peak</code>, kèm <code>vm.overcommit_memory=1</code> và <code>THP=never</code> trên máy chủ Linux. Tỉ lệ <code>0,85</code> nghĩa là RSS nhỏ hơn <code>used_memory</code> — nhân đã tráo bộ nhớ Redis ra đĩa, khiến máy chủ đơn luồng khựng hàng mili giây; phải chữa bằng cách thêm RAM hoặc giảm dữ liệu.</li>
  <li><strong>Câu hỏi phỏng vấn 2: "Redis bên mình chạy chung cache, phiên đăng nhập và hàng đợi BullMQ/Stream trên một máy. Chuyện gì xảy ra với <code>noeviction</code>, <code>allkeys-lru</code> và <code>volatile-lru</code>?"</strong><br>
  <em>Trả lời mẫu:</em> Với <code>noeviction</code>, chạm trần sẽ làm hỏng mọi lệnh ghi bằng lỗi <code>OOM</code> trong khi lệnh đọc vẫn chạy (web hỏng nửa vời). Với <code>allkeys-lru</code>, bộ đẩy khoá không phân biệt vai trò và sẽ âm thầm xoá hàng đợi, khoá giữ chỗ hoặc phiên đang nằm im mà không báo lỗi. Với <code>volatile-lru</code>, quên đặt TTL cho khoá cache sẽ khiến nó âm thầm biến thành <code>noeviction</code>. Giải pháp chuẩn ở production là tách hai máy Redis: máy cache dùng <code>allkeys-lfu</code>/<code>allkeys-lru</code> (không lưu đĩa) và máy dữ liệu/hàng đợi dùng <code>noeviction</code> + Tư thế 4 (AOF everysec + RDB).</li>
  <li><strong>Câu hỏi phỏng vấn 3: "Bạn chọn giữa RDB và AOF thế nào, và vì sao chép bản sao lưu <code>dump.rdb</code> vào lại thư mục Redis đôi khi khởi động lên vẫn thấy 0 khoá?"</strong><br>
  <em>Trả lời mẫu:</em> Lưu lâu dài là bài toán ngân sách RPO/RTO: cache thuần chọn không lưu; chỉ RDB chấp nhận mất tối đa một cửa sổ <code>save</code> (ví dụ 60 giây) nhưng khởi động nhanh; AOF <code>everysec</code> mất tối đa ~1 giây với chi phí thông lượng gần như bằng 0 (nhanh hơn <code>always</code> cỡ mười lần trở lên) và cần <code>BGREWRITEAOF</code> giữ tệp gọn; Tư thế 4 (cả RDB + AOF) là mặc định cho dữ liệu không dựng lại được. Khi khôi phục <code>dump.rdb</code> trên máy đang bật AOF, Redis ưu tiên nạp AOF và phớt lờ <code>dump.rdb</code> — phải dừng Redis, dời <code>appendonlydir/</code> sang bên, khởi động lượt nạp với <code>appendonly no</code>, xác nhận <code>DBSIZE</code>, rồi mới bật lại bằng <code>CONFIG SET appendonly yes</code> + <code>CONFIG REWRITE</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">used_memory vs used_memory_rss (bộ nhớ cấp phát so với RAM thường trú)</span><span class="v">Số Redis đem so với maxmemory so với số hệ điều hành thấy; tỉ lệ &lt; 1,0 báo hiệu khẩn cấp tráo đĩa.</span></div>
  <div class="kv"><span class="k">--memkeys vs --bigkeys (soi khoá nặng theo byte so với số phần tử)</span><span class="v">Công cụ dùng SCAN an toàn: --memkeys xếp theo byte thật, còn --bigkeys chỉ đếm số phần tử/trường.</span></div>
  <div class="kv"><span class="k">maxmemory-policy (chính sách đẩy khoá)</span><span class="v">Một trong tám luật quyết định từ chối ghi (noeviction) hay đẩy khoá nào (allkeys-* so với volatile-*, LRU/LFU/random/TTL).</span></div>
  <div class="kv"><span class="k">Copy-on-Write / CoW (sao-chép-khi-ghi)</span><span class="v">Trang nhớ dùng chung sau fork() chỉ bị nhân đôi khi tiến trình cha sửa trong lúc BGSAVE hoặc BGREWRITEAOF; THP làm mỗi lần chép nặng gấp 512 lần.</span></div>
  <div class="kv"><span class="k">MISCONF (lỗi chặn ghi do hỏng lưu RDB)</span><span class="v">Redis từ chối lệnh ghi khi lưu RDB thất bại (stop-writes-on-bgsave-error yes) — phải sửa đĩa/quyền/overcommit chứ không tắt cảnh báo.</span></div>
  <div class="kv"><span class="k">appendfsync everysec (đồng bộ đĩa mỗi giây)</span><span class="v">Chế độ AOF mặc định: fsync ở luồng nền mỗi giây (RPO &le; 1 giây) mà gần như không mất thông lượng so với always.</span></div>
  <div class="kv"><span class="k">BGREWRITEAOF (ghi lại nén nhật ký AOF)</span><span class="v">Fork tiến trình con để nén cuốn nhật ký lệnh phình to thành tệp base RDB mới gọn nhẹ kèm số thứ tự manifest mới.</span></div>
  <div class="kv"><span class="k">CONFIG REWRITE (ghi bền cấu hình xuống tệp)</span><span class="v">Lưu các thay đổi CONFIG SET đang chạy xuống tệp redis.conf để sống sót qua lần khởi động lại kế tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đọc đủ bốn con số bộ nhớ (<code>used_memory</code>, <code>_rss</code>, <code>_dataset</code>, <code>_peak</code>), tìm thủ phạm theo byte bằng <code>--memkeys</code>, coi <code>mem_fragmentation_ratio &lt; 1,0</code> là khẩn cấp tráo đĩa, và giữ trần <code>maxmemory</code> ở 60–70% ngân sách RAM để chừa chỗ cho fork/CoW.</li>
  <li>Không bao giờ chạy chung cache với khoá giữ chỗ/hàng đợi dưới chính sách <code>allkeys-*</code>; hãy tách máy theo vai trò, hoặc ép kỷ luật TTL chặt (kiểm toán bằng <code>SCAN</code>) kèm <code>volatile-lfu</code> để chống cả đầy RAM lẫn bot quét.</li>
  <li>Đặt <code>vm.overcommit_memory=1</code> và <code>THP=never</code> trên máy chủ Linux, và luôn sửa nguyên nhân gốc của <code>MISCONF</code> (đĩa, quyền thư mục, overcommit) thay vì tắt <code>stop-writes-on-bgsave-error</code>.</li>
  <li>Dùng <code>appendfsync everysec</code> kết hợp <code>BGREWRITEAOF</code> cho AOF, và luôn sao chép cả thư mục <code>appendonlydir/</code> trước khi chạy <code>redis-check-aof --fix</code>.</li>
  <li>Với dữ liệu không dựng lại được, dùng Tư thế 4 (AOF + RDB) lưu bền bằng <code>CONFIG REWRITE</code>, kiểm chứng mọi bản sao lưu bằng hỏi vòng <code>LASTSAVE</code> + <code>redis-check-rdb</code>, và nhớ khi khôi phục RDB phải vừa dời <code>appendonlydir/</code> vừa bật lượt nạp với <code>appendonly no</code> trước khi bật lại AOF.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Bảng tra cứu lệnh Redis chính thức</span><span class="lc-sub">Đặc tả đầy đủ của INFO, MEMORY STATS, MEMORY USAGE, MEMORY DOCTOR, OBJECT IDLETIME/FREQ, BGSAVE, LASTSAVE, BGREWRITEAOF và CONFIG REWRITE.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">ioredis — Thư viện khách Redis cho Node.js</span><span class="lc-sub">Tài liệu chính thức cho các lệnh quản trị Redis (info, config, bgsave, bgrewriteaof, scan, call) và pipeline từ Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tra cứu node:child_process, node:fs và node:net dùng để tự động hoá sao lưu, kiểm chứng và diễn tập khôi phục Redis.</span></span>
</a>
</div>
`,
};
