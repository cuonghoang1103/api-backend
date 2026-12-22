/**
 * redis — 🎓 Final project — LabFlow Live: production Redis layer (PE & Capstone) / 🎓 Dự án cuối khoá — LabFlow Live: lớp Redis production trọn gói (PE & Đồ án)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-du-an-cuoi-khoa.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-du-an-cuoi-khoa/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🎓 Final project — LabFlow Live: production Redis layer (PE & Capstone)|||🎓 Dự án cuối khoá — LabFlow Live: lớp Redis production trọn gói (PE & Đồ án)",
  slug: "rd-du-an-cuoi-khoa",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Đề dự án cuối khoá kiêm đề thi thực hành PE 3 giờ và bản mở rộng 1–2 tuần phủ trọn 12 chương Redis cho LabFlow: cache vô hiệu hoá chuẩn, rate limit đăng nhập và giữ chỗ chống trùng bằng Lua, bảng xếp hạng Sorted Set, HyperLogLog, HEXPIRE, Stream + Consumer Group + DLQ, cấu hình maxmemory/AOF/ACL và sổ tay chẩn đoán 5 phút.",
  content: `
<div class="ml-en">
<span class="eyebrow">Final Project (PE &amp; Capstone) · Chapters 1–12 · LabFlow Live</span>
<h2>LabFlow Live: design, build, harden, and diagnose a full production Redis layer</h2>
<p class="lead">This capstone combines a timed <strong>3-hour Practical Exam (PE)</strong> track and a <strong>1–2 week Full Capstone</strong> track covering all twelve chapters of the Redis course. You will build the complete Redis layer for <strong>LabFlow</strong> — versioned cache with stampede protection, atomic Lua login rate limiter, TTL room holds with fencing tokens, capped Sorted Set leaderboard, HyperLogLog analytics with <code>HEXPIRE</code>, Streams consumer group with <code>XAUTOCLAIM</code> and DLQ, hardened production config &amp; least-privilege ACLs, and a 5-minute incident triage runbook — all verified by a real automated acceptance test suite against live Redis.</p>

<h3>🎬 Scenario</h3>
<p>You have finished Chapters 1 through 12 and completed <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> through <a href="/courses/redis/learn?lessonSlug=rd-lab-12">Lab 12</a>. Now it is finals week for your SWP391 project <strong>LabFlow</strong> (a university lab-room booking, equipment lending, and IoT monitoring web platform), and you are also preparing for your backend OJT technical assessment at FPT Software. LabFlow runs on the exact single-VPS production topology of <code>cuongthai.com</code>: <strong>Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB RAM VPS</strong> (Next.js frontend, Express + TypeScript backend, PostgreSQL via Prisma, Redis, media on Cloudflare R2).</p>
<p>Next Monday at 08:00, 1,200 students will open LabFlow simultaneously to book IoT and Robotics lab slots for final demos. Last semester's prototype crashed in 90 seconds under four simultaneous failures: PostgreSQL melted from repeated room-list queries and a cache stampede, a credential-stuffing script hammered <code>/api/auth/login</code>, two students booked the exact same Robotics Arena slot because of a check-then-set race, and at 02:00 AM nobody knew why Redis stopped accepting writes before someone hit <code>restart</code> and wiped all evidence.</p>
<p>Remember two real production lessons from <code>cuongthai.com</code>: first, when parallel builds ran on the 6 GB VPS, the OS killed containers with OOM <code>exit 137</code> (the exact same reason Redis <code>maxmemory</code> must leave ~35% RAM free for <code>fork</code> Copy-on-Write); second, an incident (<code>Upstream stream ended without a terminal response event</code>) was nearly misdiagnosed until engineers measured overlapping load first instead of guessing. Your job in <strong>LabFlow Live</strong> is to ship a production-ready Redis layer that passes every automated acceptance test and survives a 10-question defence interview.</p>

<div class="note-ct">
  <p><strong>Everyday mental models uniting the whole course:</strong></p>
  <ul>
    <li><strong>Redis = a small fridge next to the stove:</strong> blazing fast to grab ingredients (RAM), limited shelf space, and if power cuts without persistence, whatever is inside is gone.</li>
    <li><strong>TTL = the expiry date stamped on every box:</strong> keys without a TTL or a written reason are leftovers that rot until the fridge overflows.</li>
    <li><strong>Lua script = one chef cooking the whole dish start-to-finish:</strong> because Redis is single-threaded, nobody can cut into the line mid-recipe — closing every read-then-write race.</li>
    <li><strong>Fencing token = a strictly increasing ticket number at the counter:</strong> even if an old customer wakes up late holding an expired slip, the kitchen rejects any ticket number lower than the latest served.</li>
    <li><strong>Sorted Set = a wall-mounted leaderboard; Stream = a shift handover logbook</strong> (unlike Pub/Sub, which is a loudspeaker — anyone stepping out misses the announcement forever).</li>
    <li><strong>Eviction = clearing fridge shelves when full:</strong> if you mix cache and locks in the same fridge with <code>allkeys-lru</code>, clearing space silently throws away active room holds and pending notifications.</li>
  </ul>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Proxy</span><span class="lz-v">Cloudflare (DNS/proxy, ~100–125s timeout) &rarr; nginx &rarr; Express + Node.js API on a 6 GB RAM VPS.</span></div>
  <div class="lz-layer"><span class="lz-k">PE Core (M1–M3)</span><span class="lz-v">Room-list cache-aside (versioned key + single-flight + null sentinel + fail-open), atomic Lua login rate limiter (email + IP), and Lua TTL room hold with monotonic fencing token.</span></div>
  <div class="lz-layer"><span class="lz-k">Analytics &amp; Async (M4–M5)</span><span class="lz-v">Capped Sorted Set leaderboard, HyperLogLog daily/multi-day unique viewers, Redis 7.4+ Hash <code>HEXPIRE</code>, and Streams consumer group with 2-stage loop, dedup, <code>XAUTOCLAIM</code>, and DLQ.</span></div>
  <div class="lz-layer"><span class="lz-k">Ops &amp; Triage (M6–M8)</span><span class="lz-v">Hardened <code>redis-prod.conf</code> (65% <code>maxmemory</code>, <code>noeviction</code> vs <code>volatile-lfu</code>, AOF <code>everysec</code>), least-privilege ACLs (<code>default off</code>), Chapter 11 capacity advisor, and 5-minute triage runbook.</span></div>
  <div class="lz-layer"><span class="lz-k">Source of Truth</span><span class="lz-v">PostgreSQL (modeled via <code>MockLabDb</code> in tests) — always written BEFORE cache invalidation, and always enforcing fencing tokens on final booking confirmation.</span></div>
</div>

<h3>📋 Requirements</h3>
<p>Every functional and non-functional requirement maps directly to specific chapters so you know exactly which lesson to review if you get stuck:</p>

<table>
  <thead>
    <tr>
      <th>ID &amp; Track</th>
      <th>Requirement</th>
      <th>Course chapters to review</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>F1 (PE Core)</strong></td>
      <td><strong>Room-list &amp; room-detail cache:</strong> implement <code>RoomCacheService</code> using versioned list keys (<code>labflow:rooms:list:v:&lt;ver&gt;:&lt;building&gt;</code>, default version <code>'0'</code>), upward TTL jitter (+0–20%), single-flight lock (<code>SET NX PX</code> + bounded wait + safe Lua unlock) cutting 25 concurrent misses to 1 DB read, negative caching (<code>__NULL__</code>, 30s TTL) against penetration, write-DB-first then pipelined <code>UNLINK</code> + <code>INCR</code> invalidation, and <code>try/catch</code> fail-open fallback when Redis is unreachable.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Ch 1.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Ch 2.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Ch 2.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Ch 6.1–6.5</a></td>
    </tr>
    <tr>
      <td><strong>F2 (PE Core)</strong></td>
      <td><strong>Atomic login rate limiter:</strong> implement <code>LoginRateLimiter</code> using a single atomic Lua Sliding Window Log script (<code>ZREMRANGEBYSCORE</code> &rarr; <code>ZCARD</code> &rarr; <code>ZADD</code> &rarr; <code>PEXPIRE</code>) enforcing both per-email (3/window) and per-IP (5/window) limits with <code>blockedBy</code> and <code>retryAfterMs</code>, leaving zero race leaks under 20 concurrent attempts and zero immortal keys.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Ch 3.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Ch 7.3</a></td>
    </tr>
    <tr>
      <td><strong>F3 (PE Core)</strong></td>
      <td><strong>TTL room hold with Lua &amp; fencing token:</strong> implement <code>RoomHoldService</code> storing each hold in a Hash (<code>labflow:hold:&lt;roomId&gt;:&lt;slot&gt;</code>) created atomically in Lua alongside a monotonic fencing counter (<code>labflow:fence:&lt;roomId&gt;:&lt;slot&gt;</code>) and <code>PEXPIRE</code>. Both <code>extendHold</code> and <code>releaseHold</code> must verify the owner token in Lua (never plain <code>DEL</code>). <code>confirmHold</code> validates the hold and passes <code>fencingToken</code> to PostgreSQL so a paused stale holder is rejected even after TTL expiry.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Ch 2.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Ch 5.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Ch 7.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Ch 7.5</a></td>
    </tr>
    <tr>
      <td><strong>F4 (Extended)</strong></td>
      <td><strong>Capped leaderboard, HyperLogLog &amp; Hash <code>HEXPIRE</code>:</strong> implement <code>LabAnalyticsService</code> with <code>ZINCRBY</code> + immediate <code>ZREMRANGEBYRANK</code> cap on write, <code>ZRANGE ... REV WITHSCORES</code> + <code>ZREVRANK</code>, daily/multi-day unique room viewers via <code>PFADD</code>/<code>PFCOUNT</code>/<code>PFMERGE</code> (with <code>EXPIRE NX</code> + temp key cleanup), and per-field live counters using Redis 7.4+ <code>HEXPIRE</code> guarded by runtime <code>COMMAND INFO hexpire</code>.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Ch 3.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Ch 4.3–4.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Ch 5.4</a></td>
    </tr>
    <tr>
      <td><strong>F5 (Extended)</strong></td>
      <td><strong>Reliable booking notifications via Streams:</strong> implement <code>BookingNotificationStream</code> with write-time capped <code>XADD MAXLEN =</code>, idempotent <code>XGROUP CREATE ... MKSTREAM</code>, 2-stage worker loop (drain own PEL <code>'0'</code> then read new <code>'&gt;'</code>), 2-state idempotency dedup key (<code>processing</code> with short <code>PX</code> lease before handler &rarr; <code>done</code> with <code>EX 3600</code> after success; unlinked on thrown errors and auto-expiring on hard <code>kill -9</code>/OOM crashes so <code>XAUTOCLAIM</code> truly rescues work), <code>XACK</code> only after side-effect success, and an <code>XAUTOCLAIM</code> + <code>XPENDING</code> sweeper that moves poison messages exceeding <code>maxDeliveries</code> to a Dead-Letter Stream (DLQ) and <code>XACK</code>s the original.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Ch 8.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Ch 8.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Ch 8.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Ch 8.4</a></td>
    </tr>
    <tr>
      <td><strong>F6 (Extended)</strong></td>
      <td><strong>Production config, persistence, ACLs &amp; capacity advisor:</strong> implement <code>buildProductionConfig</code> (65% RAM ceiling leaving fork headroom, <code>noeviction</code> + AOF <code>everysec</code> for state vs <code>volatile-lfu</code> for cache, <code>lazyfree-lazy-*</code>, <code>bind 127.0.0.1</code>, <code>protected-mode yes</code>), <code>auditProductionConfig</code>, live <code>applyLeastPrivilegeAcls</code> (3 scoped roles + <code>user default off</code>), and Chapter 11 <code>adviseArchitecture</code> (standalone vs Sentinel vs Cluster based on 65% RAM and ~100k ops/s rule).</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Ch 9.2–9.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Ch 10.2–10.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Ch 11.3–11.5</a></td>
    </tr>
    <tr>
      <td><strong>F7 (Extended)</strong></td>
      <td><strong>5-minute triage runbook &amp; 7 failure shapes:</strong> implement <code>runFiveMinuteTriage</code> (<code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, <code>LATENCY LATEST</code>, <code>CLIENT LIST</code> unnamed-client scan, write-probe error classifier for <code>OOM</code>/<code>MISCONF</code>/<code>NOREPLICAS</code>), zero-leak 2-snapshot <code>diffCommandStats</code> replacing <code>MONITOR</code>, and <code>classifyFailureShapes</code> detecting both Redis faults and "green-Redis" app faults without restarting Redis first.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Ch 1.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Ch 12.1–12.5</a></td>
    </tr>
  </tbody>
</table>

<p><strong>Non-functional constraints:</strong></p>
<ul>
  <li><strong>Zero blocking O(N) commands in application paths:</strong> <code>KEYS *</code>, <code>FLUSHDB</code>, <code>FLUSHALL</code>, unbounded <code>HGETALL</code>/<code>SMEMBERS</code>, and <code>MONITOR</code> are strictly forbidden in app code.</li>
  <li><strong>Key naming &amp; TTL discipline:</strong> every key starts with <code>labflow:</code> (enforced by ACL <code>~labflow:*</code>); every cache, rate-limit, hold, dedup, and daily HLL key has a TTL; every leaderboard and stream is capped at write time.</li>
  <li><strong>Safe local isolation:</strong> all tests spawn isolated temporary local Redis servers on <code>127.0.0.1</code> (ports <code>19121–19124</code>) and shut them down in <code>finally</code>; never point test runs at production credentials or buckets (remember the 10/10/2026 <code>cuongthai.com</code> incident where a local test run polluted production storage).</li>
</ul>

<h3>⏱ Exam format</h3>
<p>This project supports <strong>two official completion tracks</strong>, mirroring a university Practical Exam (PE) plus a full Capstone Defence:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">PE</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Track A — Timed PE (3 hours · Pass: &ge; 6.0 / 10 PE scale = &ge; 2.7 / 4.5 core)</div>
      <div class="lz-nsub">Closed-network practical exam style. Complete <strong>M1 (Cache)</strong>, <strong>M2 (Login Rate Limiter)</strong>, and <strong>M3 (Lua Room Hold + Fencing)</strong> (4.5 core points total, converted to a 10-point PE scale via <code>PE score = (M1 + M2 + M3) / 4.5 &times; 10</code>; passing requires &ge; 6.0/10 PE scale, i.e., &ge; 2.7/4.5 core with zero disqualifiers, and <code>3/3 PASSED</code> earns 10/10 on the PE scale). Verify with <code>node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs --mode=pe</code>. Suggested pacing: 15 min reading starter + 60 min M1 + 45 min M2 + 45 min M3 + 15 min edge-case audit.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">CAP</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Track B — Full Capstone (1–2 weeks · Target: 10 / 10)</div>
      <div class="lz-nsub">Complete all eight milestones <strong>M1–M8</strong> (adding Leaderboard + HyperLogLog + <code>HEXPIRE</code>, Streams + Consumer Group + DLQ, Production Config + Live ACLs + Architecture Advisor, and 5-Minute Triage Runbook). Verify with full <code>node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs</code> showing <code>8/8 PASSED</code>, then answer all 10 defence questions without peeking at notes.</div>
    </div>
  </div>
</div>

<h3>🧰 Starter kit</h3>
<p><strong>Prerequisites:</strong> Node.js 22+ (runs <code>.mjs</code> natively; on Node 22 older than 22.18 pass <code>--experimental-strip-types</code> only if you add <code>.ts</code> files) and <strong>Redis 7.4+</strong> installed locally so both <code>redis-server</code> and <code>redis-cli</code> are on your shell <code>PATH</code> (macOS: <code>brew install redis</code>; Linux: official Redis 7.4+ APT repository; Windows: run everything inside <strong>WSL2 Ubuntu</strong> — do not use native PowerShell/Git Bash because Redis has no native Windows <code>redis-server</code> binary). If you also practice ad-hoc <code>redis-cli</code> commands against your own Docker container on port <code>6379</code> (<code>docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7-alpine</code>), omit <code>-p &lt;port&gt;</code> when talking to port <code>6379</code>.</p>
<p>All outputs in this project were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — exact microsecond timings, random jitter counts, and <code>redis_version</code> on your machine will vary.</p>
<p><strong>Step 1 — Pre-flight check (run BEFORE creating files):</strong> verify Node.js (&ge; 22) and Redis (&ge; 7.4 for <code>HEXPIRE</code> in M4) are installed and on your <code>PATH</code>. If either command prints <code>command not found</code> or an older Redis version, install/upgrade it first:</p>

<pre><code class="language-bash"># Step 1: verify prerequisites before setting up the project
node -v
redis-server --version
redis-cli --version</code></pre>

<p><strong>Step 2 — Initialize an empty directory &amp; verify <code>npm install</code>:</strong> run the commands below inside an <strong>empty parent folder</strong> (make sure no existing <code>labflow-live/</code> folder will be overwritten), install <code>ioredis</code>, and stop to confirm <code>ioredis OK</code> before pasting the starter files:</p>

<pre><code class="language-bash"># Step 2: create a fresh workspace, install ioredis, and verify the install
mkdir -p labflow-live/cong-cu labflow-live/chay/rd-du-an-cuoi-khoa/khoi-dau &amp;&amp; cd labflow-live

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-live-capstone",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "^5.4.0"
  }
}
EOF
npm install &amp;&amp; node -e "import('ioredis').then(() =&gt; console.log('ioredis OK'))"</code></pre>

<p><strong>Step 3 — Write all starter files:</strong> once Step 2 prints <code>ioredis OK</code>, paste this block inside <code>labflow-live/</code> to create <code>cong-cu/redis-tam.mjs</code>, the mock DB, all seven <code>TODO</code> modules, the acceptance test suite, and the optional debugging challenge script:</p>

<pre><code class="language-bash"># Step 3: write temporary Redis helper and all 10 starter files inside labflow-live/
cat &gt; cong-cu/redis-tam.mjs &lt;&lt;'EOF'
// cong-cu/redis-tam.mjs — spawn a temporary local redis-server (127.0.0.1 only, no disk) and shut down cleanly.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server failed to start: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/db-mock.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/db-mock.mjs
// Gia lap PostgreSQL cho LabFlow Live (co do tre 20ms + dem so luot doc/ghi DB + kiem ma hang rao).

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export const INITIAL_ROOMS = [
  { id: 'A101', building: 'A', name: 'IoT Prototyping Lab', seats: 30, status: 'OPEN' },
  { id: 'A102', building: 'A', name: 'Embedded Systems Lab', seats: 24, status: 'OPEN' },
  { id: 'A201', building: 'A', name: 'Robotics Arena', seats: 40, status: 'OPEN' },
  { id: 'B101', building: 'B', name: 'Networking &amp; Cisco Lab', seats: 32, status: 'OPEN' },
  { id: 'B202', building: 'B', name: 'Cloud &amp; DevOps Studio', seats: 36, status: 'OPEN' },
  { id: 'C301', building: 'C', name: 'AI Inference Cluster Room', seats: 20, status: 'MAINTENANCE' },
];

export class MockLabDb {
  constructor(latencyMs = 20) {
    this.latencyMs = latencyMs;
    this.rooms = new Map(INITIAL_ROOMS.map((r) =&gt; [r.id, { ...r }]));
    this.bookings = new Map();        // slotKey -&gt; { userId, fencingToken, confirmedAt }
    this.highestFencing = new Map();  // slotKey -&gt; number
    this.reads = 0;
    this.writes = 0;
  }

  async listRooms(building = 'ALL') {
    this.reads++;
    if (this.latencyMs &gt; 0) await sleep(this.latencyMs);
    const all = [...this.rooms.values()];
    return building === 'ALL'
      ? all.map((r) =&gt; ({ ...r }))
      : all.filter((r) =&gt; r.building === building).map((r) =&gt; ({ ...r }));
  }

  async findRoomById(id) {
    this.reads++;
    if (this.latencyMs &gt; 0) await sleep(this.latencyMs);
    const found = this.rooms.get(id);
    return found ? { ...found } : null;
  }

  async updateRoom(id, patch) {
    this.writes++;
    if (this.latencyMs &gt; 0) await sleep(this.latencyMs);
    const prev = this.rooms.get(id);
    if (!prev) return null;
    const next = { ...prev, ...patch, id: prev.id };
    this.rooms.set(id, next);
    return { ...next };
  }

  // Ghi nhan dat phong chinh thuc voi ma hang rao (fencing token) don dieu tang (Chuong 7.5)
  async confirmBooking(slotKey, userId, fencingToken) {
    this.writes++;
    const seen = this.highestFencing.get(slotKey) ?? 0;
    if (typeof fencingToken !== 'number' || fencingToken &lt;= seen) {
      return { ok: false, reason: 'STALE_FENCING_TOKEN', seen, got: fencingToken };
    }
    this.highestFencing.set(slotKey, fencingToken);
    const rec = { slotKey, userId, fencingToken, confirmedAt: Date.now() };
    this.bookings.set(slotKey, rec);
    return { ok: true, booking: rec };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/01-cache-service.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/01-cache-service.mjs
// [PE - M1] Bo dem danh sach &amp; chi tiet phong LabFlow (Chuong 1, 2, 6).
// TODO:
// 1. Dung khoa co phien ban &#96;labflow:rooms:list:v:&lt;ver&gt;:&lt;building&gt;&#96; de vo hieu hoa O(1) khong can KEYS *.
// 2. Rac nhieu TTL huong len (+0..20%) cho moi khoa cache.
// 3. Chong giam dap (stampede) bang Single-flight lock (&#96;SET lock:... token PX ... NX&#96; + cho co tran + Lua nha khoa an toan).
// 4. Dem dau hieu rong &#96;"__NULL__"&#96; (TTL 30s) cho phong khong ton tai de chan xuyen thung (penetration).
// 5. Ghi DB TRUOC, sau do UNLINK chi tiet + INCR phien ban danh sach (khong DEL truoc khi ghi DB).
// 6. Boc try/catch quanh lenh Redis de suy giam an toan (fail-open) ve DB khi Redis chet.

export const NULL_SENTINEL = '__NULL__';

export class RoomCacheService {
  constructor(redis, db, opts = {}) {
    this.redis = redis;
    this.db = db;
    this.baseTtlSec = opts.baseTtlSec ?? 60;
    this.nullTtlSec = opts.nullTtlSec ?? 30;
    this.metrics = { hits: 0, misses: 0, nullHits: 0, degradedFallbacks: 0 };
  }

  jitterTtl(baseSec = this.baseTtlSec) {
    // TODO: Tra ve baseSec + random [0, 20%] lam tron len so nguyen
    return baseSec;
  }

  async getRoomList(building = 'ALL') {
    // TODO: Thay doan ngây tho ben duoi bang cache-aside dung chuan (fail-open + versioned key + single-flight + jitter)
    this.metrics.misses++;
    return this.db.listRooms(building);
  }

  async getRoomById(id) {
    // TODO: Cache-aside co fail-open + dem NULL_SENTINEL + TTL jitter
    this.metrics.misses++;
    return this.db.findRoomById(id);
  }

  async updateRoom(id, patch) {
    // TODO: Ghi DB truoc, sau do UNLINK labflow:rooms:item:&lt;id&gt; va INCR labflow:rooms:list:ver
    return this.db.updateRoom(id, patch);
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/02-rate-limiter.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/02-rate-limiter.mjs
// [PE - M2] Gioi han tan suat dang nhap nguyen tu bang Lua (Chuong 3, 7).
// TODO:
// 1. Cai thuat toan cua so truot (Sliding Window Log) bang 1 script Lua nguyen tu:
//    ZREMRANGEBYSCORE -&gt; ZCARD -&gt; (neu &gt;= limit thi tra bi chan + retryAfterMs) -&gt; ZADD -&gt; PEXPIRE.
// 2. Kiem dong thoi CA hai chieu cho moi luot dang nhap:
//    - Theo IP: &#96;labflow:rl:login:ip:&lt;ip&gt;&#96; (mac dinh max 5 / 60s)
//    - Theo email: &#96;labflow:rl:login:email:&lt;email.toLowerCase()&gt;&#96; (mac dinh max 3 / 60s)
//    Neu 1 trong 2 vuot nguong -&gt; chan ngay va bao ro &#96;blockedBy&#96; ('email' | 'ip') + &#96;retryAfterMs&#96;.
// 3. Khong duoc de khoa khong co TTL (PEXPIRE bat buoc).

export class LoginRateLimiter {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.windowMs = opts.windowMs ?? 60000;
    this.maxPerEmail = opts.maxPerEmail ?? 3;
    this.maxPerIp = opts.maxPerIp ?? 5;
  }

  async checkLimit(key, limit, windowMs = this.windowMs) {
    // TODO: Thay bang Lua script nguyen tu (chong race 20 request dong thoi)
    return { allowed: true, remaining: limit, retryAfterMs: 0, count: 0 };
  }

  async attemptLogin(ip, email) {
    // TODO: Kiem email + IP bang checkLimit, tra { allowed, blockedBy, retryAfterMs, emailCount, ipCount }
    return { allowed: true, blockedBy: null, retryAfterMs: 0, emailCount: 0, ipCount: 0 };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/03-room-hold.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/03-room-hold.mjs
// [PE - M3] Giu cho phong lab co han (TTL) chong dat trung bang Lua + ma hang rao (Chuong 2, 5, 7).
// TODO:
// 1. acquireHold(roomId, slot, userId, ttlMs):
//    - Khoa: &#96;labflow:hold:&lt;roomId&gt;:&lt;slot&gt;&#96; (Hash luu owner, token, fencingToken)
//    - Khoa bo dem ma hang rao: &#96;labflow:fence:&lt;roomId&gt;:&lt;slot&gt;&#96; (INCR don dieu tang)
//    - Chay bang 1 Lua script nguyen tu: neu khoa hold da ton tai -&gt; tra { acquired: false }.
//      Neu chua -&gt; INCR fence, HSET hold owner/token/fencingToken, PEXPIRE hold ttlMs -&gt; tra { acquired: true, token, fencingToken }.
// 2. extendHold(roomId, slot, token, ttlMs):
//    - Lua kiem HGET token == ARGV[1], dung moi PEXPIRE; sai chu tra false.
// 3. releaseHold(roomId, slot, token):
//    - Lua kiem HGET token == ARGV[1], dung moi UNLINK/DEL; KHONG dung DEL tron.
// 4. confirmHold(roomId, slot, userId, token, fencingToken, db):
//    - Xac minh token van thuoc user truoc khi goi db.confirmBooking(..., fencingToken), sau do nha hold.

export class RoomHoldService {
  constructor(redis) {
    this.redis = redis;
  }

  holdKey(roomId, slot) {
    return &#96;labflow:hold:&#36;{roomId}:&#36;{slot}&#96;;
  }

  fenceKey(roomId, slot) {
    return &#96;labflow:fence:&#36;{roomId}:&#36;{slot}&#96;;
  }

  async acquireHold(roomId, slot, userId, ttlMs = 15000) {
    // TODO: Viet Lua script nguyen tu chong 30 sinh vien giu trung 1 phong
    return { acquired: false, token: null, fencingToken: 0 };
  }

  async extendHold(roomId, slot, token, ttlMs = 15000) {
    // TODO: Gia han chi khi dung token chu so huu
    return false;
  }

  async releaseHold(roomId, slot, token) {
    // TODO: Nha giu cho chi khi dung token chu so huu
    return false;
  }

  async confirmHold(roomId, slot, userId, token, fencingToken, db) {
    // TODO: Kiem hold con hieu luc &amp; dung chu, goi db.confirmBooking, roi releaseHold
    return { ok: false, reason: 'NOT_IMPLEMENTED' };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/04-analytics.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/04-analytics.mjs
// [Mo rong - M4] Bang xep hang phong (Sorted Set co tran) + Khach xem duy nhat (HyperLogLog) + Hash HEXPIRE (Chuong 3, 4, 5).
// TODO:
// 1. recordBooking(roomId, maxLeaderboardSize):
//    - ZINCRBY &#96;labflow:lb:rooms&#96; 1 roomId
//    - Chan tran bang ZREMRANGEBYRANK (giu toi da maxLeaderboardSize phan tu diem cao nhat)
// 2. getTopRooms(n) &amp; getRoomRank(roomId):
//    - ZRANGE ... 0 n-1 REV WITHSCORES va ZREVRANK (tra hang 1-based hoac null)
// 3. trackUniqueViewer(dayKey, visitorId, ttlSec):
//    - PFADD &#96;labflow:uv:&lt;dayKey&gt;&#96; visitorId + EXPIRE (dat TTL khi chua co de khong ro RAM)
// 4. countUniqueViewers(dayKeys):
//    - 1 ngay -&gt; PFCOUNT truc tiep; nhieu ngay -&gt; PFMERGE vao khoa tam co TTL ngan + PFCOUNT + UNLINK
// 5. bumpLiveField(roomId, field, ttlSec):
//    - Dung Hash &#96;labflow:live:room:&lt;roomId&gt;&#96; (HINCRBY + HEXPIRE Redis 7.4+ voi kiem tra COMMAND INFO hexpire)

export class LabAnalyticsService {
  constructor(redis) {
    this.redis = redis;
    this.lbKey = 'labflow:lb:rooms';
  }

  async recordBooking(roomId, maxLeaderboardSize = 50) {
    // TODO: ZINCRBY + ZREMRANGEBYRANK chan tran ngay luc ghi
    return 0;
  }

  async getTopRooms(limit = 5) {
    // TODO: Tra mang [{ roomId, bookings }] theo thu tu giam dan
    return [];
  }

  async getRoomRank(roomId) {
    // TODO: Tra { rank (1-based), bookings } hoac null neu khong co
    return null;
  }

  async trackUniqueViewer(dayKey, visitorId, ttlSec = 14 * 86400) {
    // TODO: PFADD + EXPIRE (NX de khong reset TTL lien tuc)
    return 0;
  }

  async countUniqueViewers(dayKeys) {
    // TODO: PFCOUNT (1 ngay) hoac PFMERGE + PFCOUNT (nhieu ngay)
    return 0;
  }

  async supportsHexpire() {
    // TODO: Kiem COMMAND INFO hexpire de bao dam tuong thich Redis 7.4+ vs Valkey 7.2
    return false;
  }

  async bumpLiveField(roomId, field, fieldTtlSec = 60) {
    // TODO: HINCRBY tren &#96;labflow:live:room:&lt;roomId&gt;&#96; + HEXPIRE cho rieng truong &#96;field&#96;
    return { value: 0, hexpireCode: null };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/05-notify-stream.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/05-notify-stream.mjs
// [Mo rong - M5] Thong bao dat phong bang Redis Streams + Consumer Group + XAUTOCLAIM + DLQ (Chuong 8).
// TODO:
// 1. ensureGroup(): XGROUP CREATE &lt;stream&gt; &lt;group&gt; 0 MKSTREAM (bo qua BUSYGROUP).
// 2. publishEvent(event, maxLen): XADD voi MAXLEN = maxLen (chan tran ngay luc ghi).
// 3. processBatch(consumer, handler, count):
//    - Vong doc 2 tang: vet PEL rieng ('0') truoc, het moi doc tin moi ('&gt;').
//    - Danh dau 2 trang thai cho khoa &#96;labflow:dedup:&lt;eventId&gt;&#96;:
//      (a) Dat &#96;'processing'&#96; voi TTL ngan (&#96;PX this.processingTtlMs NX&#96;) TRUOC handler.
//      (b) Neu handler thanh cong -&gt; chuyen thanh &#96;'done'&#96; (&#96;EX this.doneTtlSec&#96;) roi moi XACK.
//      (c) Neu handler nem loi -&gt; UNLINK khoa de luot thu lai chay ngay va KHONG XACK.
//      (d) Neu worker bi kill -9/OOM giua chung -&gt; khoa &#96;'processing'&#96; tu het han de XAUTOCLAIM cuu duoc;
//          chi coi la trung va XACK bo qua khi trang thai la &#96;'done'&#96;.
// 4. sweepAndRouteDlq(rescuer, minIdleMs, maxDeliveries):
//    - Dung XPENDING + XAUTOCLAIM doi tin treo tu worker chet.
//    - Neu so lan giao &gt; maxDeliveries (tin doc / poison message): ghi sang DLQ stream + XACK tin goc.
//    - Neu chua vuot: tra ve danh sach tin da doi ve de rescuer xu ly tiep.

export class BookingNotificationStream {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.streamKey = opts.streamKey ?? 'labflow:stream:bookings';
    this.dlqKey = opts.dlqKey ?? 'labflow:stream:bookings:dlq';
    this.group = opts.group ?? 'labflow-notifiers';
    this.maxLen = opts.maxLen ?? 100;
    this.processingTtlMs = opts.processingTtlMs ?? 30000;
    this.doneTtlSec = opts.doneTtlSec ?? 3600;
  }

  async ensureGroup() {
    // TODO: XGROUP CREATE ... 0 MKSTREAM (an toan voi BUSYGROUP)
  }

  async publishEvent(event) {
    // TODO: XADD ... MAXLEN = this.maxLen * eventId ... roomId ... userId ... type ...
    return null;
  }

  async processBatch(consumer, handler, count = 10) {
    // TODO: Doc 2 tang ('0' roi '&gt;'), chong trung bang SET NX EX, XACK sau khi handler OK
    return { processed: 0, deduplicated: 0, failed: 0 };
  }

  async sweepAndRouteDlq(rescuer, minIdleMs = 100, maxDeliveries = 2) {
    // TODO: XPENDING + XAUTOCLAIM, day tin vuot maxDeliveries sang dlqKey + XACK
    return { reclaimed: [], movedToDlq: [] };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/06-prod-ops.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/06-prod-ops.mjs
// [Mo rong - M6] Cau hinh Production (maxmemory, persistence, ACL) + Tinh dung luong &amp; kien truc (Chuong 9, 10, 11).
// TODO:
// 1. buildProductionConfig({ totalRedisBudgetMb, role }):
//    - Tinh maxmemory = 65% cua totalRedisBudgetMb (chua 35% cho fork CoW cua RDB/AOF).
//    - role === 'cache' -&gt; maxmemory-policy volatile-lfu; role === 'state' -&gt; noeviction (KHONG allkeys-lru).
//    - Bat appendonly yes, appendfsync everysec, lazyfree-lazy-*, bind 127.0.0.1, protected-mode yes,
//      slowlog-log-slower-than 10000, latency-monitor-threshold 50.
// 2. auditProductionConfig(cfg, totalRedisBudgetMb, role):
//    - Tra { passed: boolean, issues: string[] } bat cac loi: bind 0.0.0.0, protected-mode no,
//      maxmemory &gt; 75% budget, allkeys-* tren instance state, thieu AOF tren instance state.
// 3. applyLeastPrivilegeAcls(adminRedis, creds):
//    - Tao 3 user ACL:
//      labflow_app (~labflow:* +@read +@write +@scripting +command|info -@dangerous -@admin),
//      labflow_worker (~labflow:stream:* ~labflow:dedup:* +@stream +@string +unlink -@dangerous -@admin),
//      labflow_monitor (-@all +ping +info +slowlog|get +slowlog|len +latency|latest +latency|doctor +client|list).
//    - Tat user &#96;default&#96; (user default off) de chan ket noi khong xac thuc.
// 4. adviseArchitecture({ opsPerSec, datasetGb, nodeRamGb, needsHa }):
//    - Ap dung luat Chuong 11: 1 nut ~100k ops/s; RAM an toan = 65% nodeRamGb;
//      chi de xuat Cluster khi datasetGb &gt; nodeRamGb * 0.65 hoac opsPerSec &gt; 80000.

export function buildProductionConfig({ totalRedisBudgetMb = 2048, role = 'state' } = {}) {
  // TODO: Tra object cau hinh chuan production
  return {
    bind: '0.0.0.0',
    'protected-mode': 'no',
    maxmemory: &#96;&#36;{totalRedisBudgetMb}mb&#96;,
    'maxmemory-policy': 'allkeys-lru',
    appendonly: 'no',
  };
}

export function auditProductionConfig(cfg, totalRedisBudgetMb = 2048, role = 'state') {
  // TODO: Kiem toan cau hinh va liet ke moi lo hong
  return { passed: false, issues: ['NOT_IMPLEMENTED'] };
}

export async function applyLeastPrivilegeAcls(adminRedis, creds) {
  // TODO: Cau hinh 3 vai tro ACL it quyen nhat va tat user default
}

export function adviseArchitecture({ opsPerSec, datasetGb, nodeRamGb, needsHa }) {
  // TODO: Tra { architecture, reason, safeRamGb } ('standalone' | 'primary-replica' | 'sentinel' | 'cluster')
  return { architecture: 'cluster', reason: 'NOT_IMPLEMENTED', safeRamGb: 0 };
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/07-triage-runbook.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/07-triage-runbook.mjs
// [Mo rong - M7] So tay chan doan su co 5 phut + 7 hinh dang hong hoc (Chuong 1, 12).
// TODO:
// 1. parseInfo(raw) &amp; parseCommandStats(raw): phan tich output cua INFO.
// 2. diffCommandStats(beforeRaw, afterRaw): tinh delta calls va usec giua 2 moc chup (thay MONITOR, khong lo payload).
// 3. classifyWriteError(errMsg): phan loai OOM / MISCONF / NOREPLICAS / READONLY / NOPERM / OTHER.
// 4. runFiveMinuteTriage(redis): thu thap PING, INFO, SLOWLOG GET 10, LATENCY LATEST, CLIENT LIST (nhom theo ten),
//    va kiem ghi thu (write probe) — TUYET DOI KHONG restart truoc khi thu xong bang chung.
// 5. classifyFailureShapes(triage, appMetrics): nhan dien cac hinh dang hong hoc trong Chuong 12.2
//    (blocking_command, memory_wall, connection_leak, fork_stall, app_stampede, app_stale_cache, app_dead_worker).

export function parseInfo(raw) {
  const out = {};
  for (const line of String(raw).split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

export function classifyWriteError(errMsg) {
  // TODO: Phan loai chuoi loi ghi cua Redis
  return 'UNKNOWN';
}

export function diffCommandStats(beforeRaw, afterRaw) {
  // TODO: Tra danh sach [{ cmd, deltaCalls, deltaUsec }] sap xep giam dan theo deltaUsec
  return [];
}

export async function runFiveMinuteTriage(redis) {
  // TODO: Thu thap bang chung 5 phut (PING, INFO, SLOWLOG, LATENCY, CLIENT LIST, writeProbe)
  return {
    ping: null,
    memory: {},
    clients: {},
    slowlogCount: 0,
    slowlogTop: [],
    latencyEvents: [],
    unnamedClients: 0,
    writeProbe: { ok: true, category: 'OK' },
  };
}

export function classifyFailureShapes(triage, appMetrics = {}) {
  // TODO: Tra mang cac ma hinh dang hong hoc phat hien duoc
  return [];
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs
// Bo kiem thu nghiem thu tu dong cho du an cuoi khoa "LabFlow Live".
// Cach chay:
//   node test-acceptance.mjs --mode=pe   -&gt; Kiem 3 hang muc bat buoc cua the thuc PE 3 gio (M1..M3)
//   node test-acceptance.mjs             -&gt; Kiem toan bo 8 hang muc cua ban mo rong day du (M1..M8)
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { MockLabDb } from './db-mock.mjs';
import { RoomCacheService } from './01-cache-service.mjs';
import { LoginRateLimiter } from './02-rate-limiter.mjs';
import { RoomHoldService } from './03-room-hold.mjs';
import { LabAnalyticsService } from './04-analytics.mjs';
import { BookingNotificationStream } from './05-notify-stream.mjs';
import {
  buildProductionConfig,
  auditProductionConfig,
  applyLeastPrivilegeAcls,
  adviseArchitecture,
} from './06-prod-ops.mjs';
import {
  classifyWriteError,
  diffCommandStats,
  runFiveMinuteTriage,
  classifyFailureShapes,
} from './07-triage-runbook.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const peOnly = process.argv.includes('--mode=pe');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const results = [];

function check(id, label, cond, detail = '') {
  results.push({ id, label, ok: Boolean(cond), detail });
  const tag = cond ? 'PASS' : 'FAIL';
  console.log(&#96;[&#36;{tag}] &#36;{id} &#36;{label}&#36;{detail ? &#96; -- &#36;{detail}&#96; : ''}&#96;);
}

async function runCorePeTests(port) {
  const redis = new Redis({ host: '127.0.0.1', port, connectionName: 'labflow-pe-test' });
  try {
    // === M1: Cache danh sach + chi tiet phong (Ch 1, 2, 6) ===
    const db = new MockLabDb(25);
    const cache = new RoomCacheService(redis, db, { baseTtlSec: 60, nullTtlSec: 30 });

    // 1a. Chong giam dap (stampede): 25 request dong thoi vao cung 1 toa nha -&gt; &lt;= 1 luot doc DB
    const burst = await Promise.all(Array.from({ length: 25 }, () =&gt; cache.getRoomList('A')));
    const readsAfterBurst = db.reads;
    const all3Rooms = burst.every((list) =&gt; Array.isArray(list) &amp;&amp; list.length === 3);

    // 1b. Rac nhieu TTL huong len (khong co dinh 60s)
    const jitters = new Set(Array.from({ length: 10 }, () =&gt; cache.jitterTtl(60)));
    const jitterOk = jitters.size &gt;= 4 &amp;&amp; [...jitters].every((t) =&gt; t &gt;= 60 &amp;&amp; t &lt;= 72);

    // 1c. Chong xuyen thung (null sentinel): doc 5 lan 1 phong khong ton tai -&gt; chi 1 luot doc DB
    const readsBeforeNull = db.reads;
    for (let i = 0; i &lt; 5; i++) await cache.getRoomById('NO-SUCH-ROOM-999');
    const nullDbReads = db.reads - readsBeforeNull;

    // 1d. Vo hieu hoa khi ghi (DB truoc -&gt; UNLINK + INCR version)
    await cache.getRoomById('A101');
    await cache.updateRoom('A101', { seats: 35 });
    const updatedItem = await cache.getRoomById('A101');
    const updatedList = await cache.getRoomList('A');
    const listReflectsUpdate = updatedList.find((r) =&gt; r.id === 'A101')?.seats === 35;

    // 1e. Suy giam an toan (fail-open) khi Redis chet
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: 19149, // cong khong co ai lang nghe
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
      lazyConnect: true,
    });
    deadRedis.on('error', () =&gt; {});
    const failOpenCache = new RoomCacheService(deadRedis, new MockLabDb(1));
    let failOpenOk = false;
    try {
      const rooms = await failOpenCache.getRoomList('B');
      failOpenOk = Array.isArray(rooms) &amp;&amp; rooms.length === 2 &amp;&amp; failOpenCache.metrics.degradedFallbacks &gt;= 1;
    } catch {
      failOpenOk = false;
    }
    deadRedis.disconnect();

    // 1f. Suy giam an toan (fail-open) neu Redis chet dung luc SET ghi cache sau khi doc DB
    let postDbSetFailOpen = false;
    const flakyRedis = {
      get: async () =&gt; null,
      set: async (k) =&gt; {
        if (String(k).startsWith('labflow:lock:')) return 'OK';
        throw new Error('Connection is closed');
      },
      eval: async () =&gt; 1,
    };
    const flakyCache = new RoomCacheService(flakyRedis, new MockLabDb(1));
    try {
      const rooms = await flakyCache.getRoomList('A');
      postDbSetFailOpen = Array.isArray(rooms) &amp;&amp; rooms.length === 3 &amp;&amp; flakyCache.metrics.degradedFallbacks &gt;= 1;
    } catch {
      postDbSetFailOpen = false;
    }

    check(
      'M1',
      'Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open)',
      readsAfterBurst === 1 &amp;&amp; all3Rooms &amp;&amp; jitterOk &amp;&amp; nullDbReads === 1 &amp;&amp; updatedItem?.seats === 35 &amp;&amp; listReflectsUpdate &amp;&amp; failOpenOk &amp;&amp; postDbSetFailOpen,
      &#96;burstDbReads=&#36;{readsAfterBurst}, jitterVariants=&#36;{jitters.size}, nullDbReads=&#36;{nullDbReads}, updatedSeats=&#36;{updatedItem?.seats}, listSynced=&#36;{listReflectsUpdate}, failOpen=&#36;{failOpenOk &amp;&amp; postDbSetFailOpen}&#96;
    );

    // === M2: Gioi han tan suat dang nhap bang Lua (Ch 3, 7) ===
    const limiter = new LoginRateLimiter(redis, { windowMs: 30000, maxPerEmail: 3, maxPerIp: 5 });
    // 20 luot dong thoi cung IP + email -&gt; chi dung 3 luot duoc phep
    const emailBurst = await Promise.all(
      Array.from({ length: 20 }, () =&gt; limiter.attemptLogin('10.0.0.11', 'cuong@fpt.edu.vn'))
    );
    const emailAllowed = emailBurst.filter((r) =&gt; r.allowed).length;
    const blockedByEmail = emailBurst.some((r) =&gt; !r.allowed &amp;&amp; r.blockedBy === 'email' &amp;&amp; r.retryAfterMs &gt; 0);

    // Cung 1 IP thu credential stuffing 10 email khac nhau -&gt; chi dung 5 luot duoc phep
    const ipBurst = await Promise.all(
      Array.from({ length: 10 }, (_, i) =&gt; limiter.attemptLogin('10.0.0.22', &#96;sv&#36;{i}@fpt.edu.vn&#96;))
    );
    const ipAllowed = ipBurst.filter((r) =&gt; r.allowed).length;
    const blockedByIp = ipBurst.some((r) =&gt; !r.allowed &amp;&amp; r.blockedBy === 'ip' &amp;&amp; r.retryAfterMs &gt; 0);
    const rlTtl = await redis.pttl('labflow:rl:login:ip:10.0.0.22');

    check(
      'M2',
      'Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL)',
      emailAllowed === 3 &amp;&amp; blockedByEmail &amp;&amp; ipAllowed === 5 &amp;&amp; blockedByIp &amp;&amp; rlTtl &gt; 0,
      &#96;emailAllowed=&#36;{emailAllowed}/3, ipAllowed=&#36;{ipAllowed}/5, blockedByEmail=&#36;{blockedByEmail}, blockedByIp=&#36;{blockedByIp}, ttlSet=&#36;{rlTtl &gt; 0}&#96;
    );

    // === M3: Giu cho phong co han bang Lua + ma hang rao (Ch 2, 5, 7) ===
    const holds = new RoomHoldService(redis);
    const slot = '2026-12-10-S1';
    const race = await Promise.all(
      Array.from({ length: 25 }, (_, i) =&gt; holds.acquireHold('A201', slot, &#96;student-&#36;{i}&#96;, 300))
    );
    const winners = race.filter((r) =&gt; r.acquired);
    const first = winners[0];

    // Nguoi khac khong duoc gia han hoac nha hold cua chu so huu
    const wrongExtend = first ? await holds.extendHold('A201', slot, 'forged-token', 500) : true;
    const wrongRelease = first ? await holds.releaseHold('A201', slot, 'forged-token') : true;
    const rightExtend = first ? await holds.extendHold('A201', slot, first.token, 250) : false;

    // Cho het han TTL -&gt; nguoi thu 2 giu duoc voi fencingToken lon hon -&gt; nguoi 1 cu (stale) bi DB tu choi
    await sleep(320);
    const second = await holds.acquireHold('A201', slot, 'student-late', 5000);
    const bookingDb = new MockLabDb(0);
    const confirmSecond = second.acquired
      ? await holds.confirmHold('A201', slot, 'student-late', second.token, second.fencingToken, bookingDb)
      : { ok: false };
    const staleWrite = first
      ? await bookingDb.confirmBooking(&#96;A201:&#36;{slot}&#96;, 'student-stale', first.fencingToken)
      : { ok: true };

    check(
      'M3',
      'Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token)',
      winners.length === 1 &amp;&amp; !wrongExtend &amp;&amp; !wrongRelease &amp;&amp; rightExtend &amp;&amp; second.acquired &amp;&amp; second.fencingToken &gt; first.fencingToken &amp;&amp; confirmSecond.ok &amp;&amp; !staleWrite.ok &amp;&amp; staleWrite.reason === 'STALE_FENCING_TOKEN',
      &#96;winners=&#36;{winners.length}, wrongBlocked=&#36;{!wrongExtend &amp;&amp; !wrongRelease}, rightExtend=&#36;{rightExtend}, fence=&#36;{first?.fencingToken}-&gt;&#36;{second.fencingToken}, confirm2=&#36;{confirmSecond.ok}, staleRejected=&#36;{!staleWrite.ok}&#96;
    );
  } finally {
    await redis.quit();
  }
}

async function runExtendedTests(port) {
  const redis = new Redis({ host: '127.0.0.1', port, connectionName: 'labflow-ext-test' });
  try {
    // === M4: Bang xep hang (Sorted Set co tran) + Khach duy nhat (HyperLogLog) + HEXPIRE (Ch 3, 4, 5) ===
    const analytics = new LabAnalyticsService(redis);
    for (let i = 0; i &lt; 8; i++) await analytics.recordBooking('A201', 4);
    for (let i = 0; i &lt; 5; i++) await analytics.recordBooking('B202', 4);
    for (let i = 0; i &lt; 3; i++) await analytics.recordBooking('A101', 4);
    for (let i = 0; i &lt; 2; i++) await analytics.recordBooking('B101', 4);
    await analytics.recordBooking('C301', 4); // phan tu thu 5 -&gt; bi cat tran giu top 4

    const lbSize = await redis.zcard('labflow:lb:rooms');
    const top2 = await analytics.getTopRooms(2);
    const rankB202 = await analytics.getRoomRank('B202');

    // HyperLogLog 2 ngay (500 nguoi dung, trung nhau 100 nguoi -&gt; tong ~400)
    for (let i = 0; i &lt; 250; i++) await analytics.trackUniqueViewer('2026-12-06', &#96;u-&#36;{i}&#96;, 3600);
    for (let i = 150; i &lt; 400; i++) await analytics.trackUniqueViewer('2026-12-07', &#96;u-&#36;{i}&#96;, 3600);
    const uvDay1 = await analytics.countUniqueViewers(['2026-12-06']);
    const uvTwoDays = await analytics.countUniqueViewers(['2026-12-06', '2026-12-07']);
    const hllTtl = await redis.ttl('labflow:uv:2026-12-06');

    // Hash HEXPIRE 7.4+
    const hasHexpire = await analytics.supportsHexpire();
    const liveBump = await analytics.bumpLiveField('A201', 'activeViewers', 120);
    const fieldTtl = hasHexpire
      ? (await redis.call('HTTL', 'labflow:live:room:A201', 'FIELDS', '1', 'activeViewers'))[0]
      : -2;

    check(
      'M4',
      'Bang xep hang co tran (Sorted Set) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE',
      lbSize === 4 &amp;&amp; top2[0]?.roomId === 'A201' &amp;&amp; top2[0]?.bookings === 8 &amp;&amp; rankB202?.rank === 2 &amp;&amp; uvDay1 &gt;= 240 &amp;&amp; uvDay1 &lt;= 260 &amp;&amp; uvTwoDays &gt;= 385 &amp;&amp; uvTwoDays &lt;= 415 &amp;&amp; hllTtl &gt; 0 &amp;&amp; hasHexpire &amp;&amp; liveBump.value === 1 &amp;&amp; fieldTtl &gt; 0,
      &#96;lbSize=&#36;{lbSize}/4, top1=&#36;{top2[0]?.roomId}(&#36;{top2[0]?.bookings}), rankB202=&#36;{rankB202?.rank}, uv1d=&#36;{uvDay1}, uv2d=&#36;{uvTwoDays}, hexpire=&#36;{hasHexpire}, fieldTtl&gt;0=&#36;{fieldTtl &gt; 0}&#96;
    );

    // === M5: Thong bao bang Stream + Consumer Group + XAUTOCLAIM + DLQ (Ch 8) ===
    const notifier = new BookingNotificationStream(redis, { maxLen: 20 });
    await notifier.ensureGroup();
    for (let i = 1; i &lt;= 25; i++) {
      await notifier.publishEvent({ eventId: &#96;evt-cap-&#36;{i}&#96;, roomId: 'A101', userId: &#96;u&#36;{i}&#96;, type: 'BOOKED' });
    }
    const streamLen = await redis.xlen(notifier.streamKey);

    // Reset stream rieng cho kich ban worker chet (ca throw lan kill -9) + idempotency + poison DLQ
    const flowStream = new BookingNotificationStream(redis, {
      streamKey: 'labflow:stream:test-flow',
      dlqKey: 'labflow:stream:test-flow:dlq',
      group: 'cg-test',
      maxLen: 50,
      processingTtlMs: 40,
    });
    await flowStream.ensureGroup();
    await flowStream.publishEvent({ eventId: 'evt-ok-1', roomId: 'A101', userId: 'cuong', type: 'BOOKED' });
    await flowStream.publishEvent({ eventId: 'evt-crash-2', roomId: 'A201', userId: 'an', type: 'BOOKED' });
    await flowStream.publishEvent({ eventId: 'evt-poison-3', roomId: 'B101', userId: 'bot', type: 'POISON' });

    const sideEffects = [];
    // Worker 1 xu ly evt-ok-1 thanh cong, nem loi o evt-crash-2 va evt-poison-3
    const r1 = await flowStream.processBatch('worker-1', async (evt) =&gt; {
      if (evt.eventId === 'evt-ok-1') { sideEffects.push(evt.eventId); return; }
      throw new Error('simulated worker crash');
    }, 10);

    // Mo phong worker bi kill -9 / OOM giua chung: da dat 'processing' nhung KHONG kip unlink hay XACK
    await flowStream.publishEvent({ eventId: 'evt-kill9-4', roomId: 'B202', userId: 'linh', type: 'BOOKED' });
    await redis.xreadgroup('GROUP', flowStream.group, 'worker-dead', 'COUNT', 1, 'STREAMS', flowStream.streamKey, '&gt;').catch(() =&gt; {});
    await redis.set('labflow:dedup:evt-kill9-4', 'processing', 'PX', 40, 'NX');

    // Doi qua nguong idle (50ms) va processingTtlMs (40ms) -&gt; worker-2 quet XAUTOCLAIM lan 1 (delivery #2)
    await sleep(80);
    const sweep1 = await flowStream.sweepAndRouteDlq('worker-2', 50, 2);
    // Worker-2 xu ly tin doi ve: evt-crash-2 va evt-kill9-4 thanh cong, evt-poison-3 tiep tuc loi
    const r2 = await flowStream.processBatch('worker-2', async (evt) =&gt; {
      if (evt.type === 'POISON') throw new Error('bad payload');
      sideEffects.push(evt.eventId);
    }, 10);

    // Doi idle lan nua -&gt; sweep lan 2: evt-poison-3 da vuot maxDeliveries -&gt; chuyen sang DLQ + XACK
    await sleep(80);
    const sweep2 = await flowStream.sweepAndRouteDlq('worker-2', 50, 2);
    // Gui trung eventId 'evt-ok-1' (da 'done') de kiem idempotency
    await flowStream.publishEvent({ eventId: 'evt-ok-1', roomId: 'A101', userId: 'cuong', type: 'BOOKED' });
    const rDup = await flowStream.processBatch('worker-2', async (evt) =&gt; {
      sideEffects.push(evt.eventId);
    }, 10);

    const pendingSummary = await redis.xpending(flowStream.streamKey, flowStream.group).catch(() =&gt; [-1]);
    const dlqLen = await redis.xlen(flowStream.dlqKey);

    check(
      'M5',
      'Stream co tran + Consumer Group 2 tang + chong trung 2 trang thai + XAUTOCLAIM + DLQ',
      streamLen === 20 &amp;&amp; r1.processed === 1 &amp;&amp; r1.failed === 2 &amp;&amp; sweep1.reclaimed.length === 3 &amp;&amp; r2.processed === 2 &amp;&amp; sweep2.movedToDlq.length === 1 &amp;&amp; rDup.deduplicated === 1 &amp;&amp; sideEffects.length === 3 &amp;&amp; sideEffects.includes('evt-kill9-4') &amp;&amp; pendingSummary[0] === 0 &amp;&amp; dlqLen === 1,
      &#96;cappedLen=&#36;{streamLen}/20, sideEffects=&#36;{sideEffects.length}(kill9Rescued=&#36;{sideEffects.includes('evt-kill9-4')}), dedup=&#36;{rDup.deduplicated}, dlq=&#36;{dlqLen}, pending=&#36;{pendingSummary[0]}&#96;
    );
  } finally {
    await redis.quit();
  }

  // === M6 &amp; M7: Cau hinh Production, ACL it quyen nhat tren Redis song &amp; Chon kien truc (Ch 9, 10, 11) ===
  const stateCfg = buildProductionConfig({ totalRedisBudgetMb: 2048, role: 'state' });
  const cacheCfg = buildProductionConfig({ totalRedisBudgetMb: 2048, role: 'cache' });
  const auditGoodState = auditProductionConfig(stateCfg, 2048, 'state');
  const auditGoodCache = auditProductionConfig(cacheCfg, 2048, 'cache');
  const auditBad = auditProductionConfig(
    { bind: '0.0.0.0', 'protected-mode': 'no', maxmemory: '1900mb', 'maxmemory-policy': 'allkeys-lru', appendonly: 'no' },
    2048,
    'state'
  );

  const archSmall = adviseArchitecture({ opsPerSec: 3500, datasetGb: 0.8, nodeRamGb: 6, needsHa: false });
  const archHa = adviseArchitecture({ opsPerSec: 12000, datasetGb: 2.0, nodeRamGb: 6, needsHa: true });
  const archHuge = adviseArchitecture({ opsPerSec: 15000, datasetGb: 30, nodeRamGb: 32, needsHa: true });

  check(
    'M6',
    'Cau hinh Production (maxmemory 65%, AOF, policy) + Kiem toan + Chon kien truc Ch 11',
    auditGoodState.passed &amp;&amp; auditGoodCache.passed &amp;&amp; !auditBad.passed &amp;&amp; auditBad.issues.length &gt;= 4 &amp;&amp; archSmall.architecture === 'standalone' &amp;&amp; archHa.architecture === 'sentinel' &amp;&amp; archHuge.architecture === 'cluster',
    &#96;stateAudit=&#36;{auditGoodState.passed}, cacheAudit=&#36;{auditGoodCache.passed}, badCaught=&#36;{auditBad.issues.length}, arch=&#36;{archSmall.architecture}/&#36;{archHa.architecture}/&#36;{archHuge.architecture}&#96;
  );

  // Kiem ACL song tren 1 redis-server tam rieng (cong 19122)
  const aclServer = await batRedisTam(19122, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
  try {
    const admin = new Redis({ host: '127.0.0.1', port: aclServer.port, connectionName: 'acl-admin' });
    const creds = {
      appPass: 'demo-app-pass-only-local',
      workerPass: 'demo-worker-pass-only-local',
      monitorPass: 'demo-monitor-pass-only-local',
    };
    await applyLeastPrivilegeAcls(admin, creds);

    // 1. User default phai bi tu choi
    let defaultBlocked = false;
    const anon = new Redis({ host: '127.0.0.1', port: aclServer.port, enableReadyCheck: false, maxRetriesPerRequest: 0, retryStrategy: () =&gt; null });
    anon.on('error', () =&gt; {});
    try { await anon.ping(); } catch (e) { defaultBlocked = /NOAUTH|WRONGPASS|invalid username-password/i.test(e.message); }
    anon.disconnect();

    // 2. labflow_app duoc SET labflow:* + COMMAND INFO hexpire (bumpLiveField), nhung bi chan FLUSHALL va key ngoai prefix
    let appSetOk = false;
    let appHexpireOk = false;
    let appFlushBlocked = false;
    let appOtherKeyBlocked = false;
    const appCli = new Redis({
      host: '127.0.0.1', port: aclServer.port, username: 'labflow_app', password: creds.appPass,
      enableReadyCheck: false, maxRetriesPerRequest: 0, retryStrategy: () =&gt; null,
    });
    appCli.on('error', () =&gt; {});
    try {
      appSetOk = (await appCli.set('labflow:acl:probe', 'ok', 'EX', 30)) === 'OK';
      const appAnalytics = new LabAnalyticsService(appCli);
      const bumped = await appAnalytics.bumpLiveField('A101', 'aclViewers', 60);
      appHexpireOk = (await appAnalytics.supportsHexpire()) &amp;&amp; bumped.value === 1;
      try { await appCli.flushall(); } catch (e) { appFlushBlocked = e.message.includes('NOPERM'); }
      try { await appCli.set('other:secret', '1'); } catch (e) { appOtherKeyBlocked = e.message.includes('NOPERM'); }
    } catch {}
    appCli.disconnect();

    // 3. labflow_worker chay tron chuoi lenh that (xgroup, xadd, xreadgroup, set, get, unlink, xpending, xautoclaim, xack) nhung bi chan khoa ngoai pham vi
    let workerFlowOk = false;
    let workerPrefixBlocked = false;
    const workerCli = new Redis({
      host: '127.0.0.1', port: aclServer.port, username: 'labflow_worker', password: creds.workerPass,
      enableReadyCheck: false, maxRetriesPerRequest: 0, retryStrategy: () =&gt; null,
    });
    workerCli.on('error', () =&gt; {});
    try {
      const wStream = 'labflow:stream:acl-test';
      const wDedup = 'labflow:dedup:acl-e1';
      await workerCli.xgroup('CREATE', wStream, 'g-acl', '0', 'MKSTREAM');
      const msgId = await workerCli.xadd(wStream, 'MAXLEN', '=', '10', '*', 'eventId', 'acl-e1');
      await workerCli.xreadgroup('GROUP', 'g-acl', 'w1', 'COUNT', 1, 'STREAMS', wStream, '&gt;');
      await workerCli.set(wDedup, 'processing', 'PX', 5000, 'NX');
      const st = await workerCli.get(wDedup);
      const unlinked = await workerCli.unlink(wDedup);
      await workerCli.xpending(wStream, 'g-acl', '-', '+', 10);
      const [, claimed] = await workerCli.xautoclaim(wStream, 'g-acl', 'w2', 0, '0-0', 'COUNT', 10);
      const acked = await workerCli.xack(wStream, 'g-acl', msgId);
      workerFlowOk = st === 'processing' &amp;&amp; unlinked === 1 &amp;&amp; claimed.length === 1 &amp;&amp; acked === 1;
      try { await workerCli.set('labflow:rooms:item:A101', 'hack'); } catch (e) { workerPrefixBlocked = e.message.includes('NOPERM'); }
    } catch {}
    workerCli.disconnect();

    // 4. labflow_monitor chi doc duoc INFO/SLOWLOG, bi chan SET
    let monInfoOk = false;
    let monWriteBlocked = false;
    const monCli = new Redis({
      host: '127.0.0.1', port: aclServer.port, username: 'labflow_monitor', password: creds.monitorPass,
      maxRetriesPerRequest: 0, retryStrategy: () =&gt; null,
    });
    monCli.on('error', () =&gt; {});
    try {
      monInfoOk = (await monCli.info('server')).includes('redis_version');
      try { await monCli.set('labflow:hack', '1'); } catch (e) { monWriteBlocked = e.message.includes('NOPERM'); }
    } catch {}
    monCli.disconnect();

    const aclLog = await admin.acl('LOG', 10);
    await admin.quit();

    check(
      'M7',
      'ACL it quyen nhat tren Redis song (tat default, 3 vai tro chay lenh that, ghi nhan ACL LOG)',
      defaultBlocked &amp;&amp; appSetOk &amp;&amp; appHexpireOk &amp;&amp; appFlushBlocked &amp;&amp; appOtherKeyBlocked &amp;&amp; workerFlowOk &amp;&amp; workerPrefixBlocked &amp;&amp; monInfoOk &amp;&amp; monWriteBlocked &amp;&amp; aclLog.length &gt;= 4,
      &#96;defaultOff=&#36;{defaultBlocked}, appOk=&#36;{appSetOk &amp;&amp; appHexpireOk}, workerFlow=&#36;{workerFlowOk &amp;&amp; workerPrefixBlocked}, flushDenied=&#36;{appFlushBlocked}, prefixDenied=&#36;{appOtherKeyBlocked}, monReadOnly=&#36;{monInfoOk &amp;&amp; monWriteBlocked}, aclLogEntries=&#36;{aclLog.length}&#96;
    );
  } finally {
    await aclServer.tat();
  }

  // === M8: So tay chan doan su co 5 phut + 7 hinh dang hong hoc (Ch 1, 12) ===
  const diagServer = await batRedisTam(19123, [
    '--maxmemory', '3mb',
    '--maxmemory-policy', 'noeviction',
    '--slowlog-log-slower-than', '5000',
    '--latency-monitor-threshold', '5',
  ]);
  const leakClients = [];
  try {
    const ops = new Redis({ host: '127.0.0.1', port: diagServer.port, connectionName: 'ops-triage' });

    // Tao 4 ket noi khong dat ten (gia lap ro ket noi)
    for (let i = 0; i &lt; 4; i++) {
      const c = new Redis({ host: '127.0.0.1', port: diagServer.port });
      await c.ping();
      leakClients.push(c);
    }

    // Chup commandstats truoc &amp; sau khi chay tai (khong dung MONITOR)
    const beforeStats = await ops.info('commandstats');
    await ops.set('labflow:secret:session', 'TOP_SECRET_TOKEN_XYZ', 'EX', 60);
    for (let i = 0; i &lt; 15; i++) await ops.get('labflow:secret:session');
    const afterStats = await ops.info('commandstats');
    const cmdDiff = diffCommandStats(beforeStats, afterStats);
    const diffHasGet = cmdDiff.some((c) =&gt; c.cmd === 'get' &amp;&amp; c.deltaCalls &gt;= 15);
    const noSecretLeak = !JSON.stringify(cmdDiff).includes('TOP_SECRET_TOKEN_XYZ');

    // Tao 1 lenh chan cham ~25ms bang Lua de kich SLOWLOG + LATENCY
    await ops.eval('local t = tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000); while (tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000)) - t &lt; 25 do end; return 1', 0);

    // Nhoi bo nho toi muc cham tran maxmemory 3MB -&gt; OOM
    const blob = 'X'.repeat(32768);
    for (let i = 0; i &lt; 120; i++) {
      try { await ops.set(&#96;labflow:leak:&#36;{i}&#96;, blob); } catch { break; }
    }

    const triage = await runFiveMinuteTriage(ops);
    const shapes = classifyFailureShapes(triage, { cacheMissRate: 0.92, dbQpsSpike: true, pendingOldSec: 90 });
    const errMapOk =
      classifyWriteError('OOM command not allowed when used memory &gt; maxmemory') === 'OOM' &amp;&amp;
      classifyWriteError('MISCONF Redis is configured to save RDB snapshots') === 'MISCONF' &amp;&amp;
      classifyWriteError('NOREPLICAS Not enough good replicas to write') === 'NOREPLICAS';

    await ops.quit();

    check(
      'M8',
      'So tay chan doan 5 phut + hieu commandstats khong lo bi mat + 7 hinh dang hong hoc',
      triage.ping === 'PONG' &amp;&amp; triage.slowlogCount &gt;= 1 &amp;&amp; triage.latencyEvents.length &gt;= 1 &amp;&amp; triage.unnamedClients &gt;= 4 &amp;&amp; triage.writeProbe.category === 'OOM' &amp;&amp; diffHasGet &amp;&amp; noSecretLeak &amp;&amp; errMapOk &amp;&amp; shapes.includes('blocking_command') &amp;&amp; shapes.includes('memory_wall') &amp;&amp; shapes.includes('connection_leak') &amp;&amp; shapes.includes('app_stampede') &amp;&amp; shapes.includes('app_dead_worker'),
      &#96;slowlog=&#36;{triage.slowlogCount}, latencyEv=&#36;{triage.latencyEvents.length}, unnamed=&#36;{triage.unnamedClients}, writeProbe=&#36;{triage.writeProbe.category}, shapes=[&#36;{shapes.join(',')}]&#96;
    );
  } finally {
    for (const c of leakClients) c.disconnect();
    await diagServer.tat();
  }
}

async function main() {
  console.log(&#96;=== LabFlow Live Acceptance Tests (&#36;{peOnly ? 'PE 3h mode: M1-M3' : 'Full Capstone mode: M1-M8'}) ===&#96;);
  const mainServer = await batRedisTam(19121);
  try {
    await runCorePeTests(mainServer.port);
    if (!peOnly) await runExtendedTests(mainServer.port);
  } finally {
    await mainServer.tat();
  }

  const passed = results.filter((r) =&gt; r.ok).length;
  console.log(&#96;=== SUMMARY: &#36;{passed}/&#36;{results.length} PASSED ===&#96;);
  process.exit(passed === results.length ? 0 : 1);
}

main().catch((e) =&gt; {
  console.error('FATAL:', e.message);
  process.exit(1);
});
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs
// [Tuy chon — Bat loi ma hong] 2 kich ban ma hong co chu y de tu chan doan &amp; sua:
//   Debug-A: Rate limiter dem ZCARD roi ZADD bang 2 lenh Node rieng -&gt; thung gioi han khi co 20 luot dong thoi.
//   Debug-B: Cache phien ban mac dinh &#96;?? '1'&#96; -&gt; va cham ngay voi lan INCR dau tien (0 -&gt; 1) gay du lieu oi.
// Cach chay: node chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs
// Dat khi: ca 2 bai chuyen tu [FAIL] sang [PASS] (SUMMARY: 2/2 PASSED).
import crypto from 'node:crypto';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { MockLabDb } from './db-mock.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 20s'); process.exit(1); }, 20000).unref();

// === DEBUG-A (MA HONG): Kiem ZCARD roi moi ZADD o Node -&gt; mo khe dua! ===
export class BuggyLoginRateLimiter {
  constructor(redis, { windowMs = 30000, limit = 3 } = {}) {
    this.redis = redis;
    this.windowMs = windowMs;
    this.limit = limit;
  }

  async allow(email) {
    const key = &#96;labflow:dbg:rl:&#36;{email}&#96;;
    const now = Date.now();
    // BUG: 3 lenh await tach roi -&gt; 20 request dong thoi deu thay count = 0 truoc khi ai kip ZADD!
    await this.redis.zremrangebyscore(key, '-inf', now - this.windowMs);
    const count = await this.redis.zcard(key);
    if (count &gt;= this.limit) return false;
    await this.redis.zadd(key, now, &#96;&#36;{now}:&#36;{crypto.randomUUID()}&#96;);
    await this.redis.pexpire(key, this.windowMs);
    return true;
  }
}

// === DEBUG-B (MA HONG): Mac dinh phien ban '1' khi khoa ver chua ton tai! ===
export class BuggyVersionedCache {
  constructor(redis, db) {
    this.redis = redis;
    this.db = db;
    this.verKey = 'labflow:dbg:rooms:ver';
  }

  async getRoomList(building) {
    // BUG: khi verKey chua co, GET tra null -&gt; fallback '1' -&gt; luu vao ...:v:1:A
    // Khi updateRoom goi INCR verKey, Redis tao tu 0 -&gt; 1, dung trung khoa ...:v:1:A cu!
    const ver = (await this.redis.get(this.verKey)) ?? '1';
    const key = &#96;labflow:dbg:rooms:v:&#36;{ver}:&#36;{building}&#96;;
    const cached = await this.redis.get(key);
    if (cached !== null) return JSON.parse(cached);
    const rows = await this.db.listRooms(building);
    await this.redis.set(key, JSON.stringify(rows), 'EX', 60);
    return rows;
  }

  async updateRoom(id, patch) {
    const updated = await this.db.updateRoom(id, patch);
    await this.redis.incr(this.verKey);
    return updated;
  }
}

async function main() {
  console.log('=== LabFlow Optional Debugging Challenges ===');
  const srv = await batRedisTam(19125);
  let passed = 0;
  try {
    const redis = new Redis({ host: '127.0.0.1', port: srv.port, connectionName: 'debug-challenges' });
    try {
      // Kiem Debug-A: 20 luot dong thoi voi limit = 3 -&gt; chi duoc phep dung 3 luot
      const rl = new BuggyLoginRateLimiter(redis, { windowMs: 30000, limit: 3 });
      const resA = await Promise.all(Array.from({ length: 20 }, () =&gt; rl.allow('sv@fpt.edu.vn')));
      const allowedA = resA.filter(Boolean).length;
      const okA = allowedA === 3;
      if (okA) passed++;
      console.log(&#96;[&#36;{okA ? 'PASS' : 'FAIL'}] Debug-A Non-atomic ZCARD+ZADD race -- allowed=&#36;{allowedA}/3 (expected 3)&#96;);

      // Kiem Debug-B: Doc danh sach -&gt; update A101 seats=35 -&gt; doc lai phai thay 35
      const cache = new BuggyVersionedCache(redis, new MockLabDb(1));
      await cache.getRoomList('A');
      await cache.updateRoom('A101', { seats: 35 });
      const after = await cache.getRoomList('A');
      const seats = after.find((r) =&gt; r.id === 'A101')?.seats;
      const okB = seats === 35;
      if (okB) passed++;
      console.log(&#96;[&#36;{okB ? 'PASS' : 'FAIL'}] Debug-B Version default '1' stale trap -- seatsAfterUpdate=&#36;{seats} (expected 35)&#96;);
    } finally {
      await redis.quit();
    }
  } finally {
    await srv.tat();
  }
  console.log(&#96;=== SUMMARY: &#36;{passed}/2 PASSED ===&#96;);
  process.exit(passed === 2 ? 0 : 1);
}

main().catch((e) =&gt; { console.error(e); process.exit(1); });
EOF</code></pre>

<p><strong>Step 4 — Verify the starter baseline right away:</strong> run the acceptance test suite before writing any code. Every check should fail cleanly with <code>0/8 PASSED</code> so you see the exact contract each milestone must satisfy:</p>

<pre><code class="language-bash">node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs</code></pre>

<div class="out">=== LabFlow Live Acceptance Tests (Full Capstone mode: M1-M8) ===
[FAIL] M1 Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open) -- burstDbReads=25, jitterVariants=1, nullDbReads=5, updatedSeats=35, listSynced=true, failOpen=false
[FAIL] M2 Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL) -- emailAllowed=20/3, ipAllowed=10/5, blockedByEmail=false, blockedByIp=false, ttlSet=false
[FAIL] M3 Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token) -- winners=0, wrongBlocked=false, rightExtend=false, fence=undefined-&gt;0, confirm2=false, staleRejected=false
[FAIL] M4 Bang xep hang co tran (Sorted Set) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE -- lbSize=0/4, top1=undefined(undefined), rankB202=undefined, uv1d=0, uv2d=0, hexpire=false, fieldTtl&gt;0=false
[FAIL] M5 Stream co tran + Consumer Group 2 tang + chong trung 2 trang thai + XAUTOCLAIM + DLQ -- cappedLen=0/20, sideEffects=0(kill9Rescued=false), dedup=0, dlq=0, pending=-1
[FAIL] M6 Cau hinh Production (maxmemory 65%, AOF, policy) + Kiem toan + Chon kien truc Ch 11 -- stateAudit=false, cacheAudit=false, badCaught=1, arch=cluster/cluster/cluster
[FAIL] M7 ACL it quyen nhat tren Redis song (tat default, 3 vai tro chay lenh that, ghi nhan ACL LOG) -- defaultOff=false, appOk=false, workerFlow=false, flushDenied=false, prefixDenied=false, monReadOnly=false, aclLogEntries=3
[FAIL] M8 So tay chan doan 5 phut + hieu commandstats khong lo bi mat + 7 hinh dang hong hoc -- slowlog=0, latencyEv=0, unnamed=0, writeProbe=OK, shapes=[]
=== SUMMARY: 0/8 PASSED ===</div>
<p><em>Note:</em> your output will match these exact <code>[FAIL]</code> lines and <code>SUMMARY: 0/8 PASSED</code> because the starter stubs are deterministic.</p>

<h3>🗺 Milestones</h3>
<p>Work strictly in order — each milestone unlocks the next test check in <code>test-acceptance.mjs</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">M1 (PE)</span><span class="lz-t">Room cache</span><span class="lz-d">Versioned key (default <code>'0'</code>), +0–20% jitter, single-flight lock, <code>__NULL__</code> sentinel, DB-first then <code>UNLINK</code>+<code>INCR</code>, fail-open.</span></div>
  <div class="lz-step"><span class="lz-k">M2 (PE)</span><span class="lz-t">Login rate limit</span><span class="lz-d">Atomic Lua Sliding Window Log checking both email (3) and IP (5) with <code>PEXPIRE</code> and <code>retryAfterMs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">M3 (PE)</span><span class="lz-t">Lua room hold</span><span class="lz-d">Hash hold + monotonic fencing <code>INCR</code> + Lua owner-checked extend/release + DB fencing rejection.</span></div>
  <div class="lz-step"><span class="lz-k">M4 (Ext)</span><span class="lz-t">Leaderboard &amp; HLL</span><span class="lz-d"><code>ZINCRBY</code>+<code>ZREMRANGEBYRANK</code> cap, <code>PFADD</code>/<code>PFMERGE</code> with TTL, Redis 7.4+ <code>HEXPIRE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">M5 (Ext)</span><span class="lz-t">Streams &amp; DLQ</span><span class="lz-d">Capped <code>XADD</code>, 2-stage <code>'0'</code>/<code>'&gt;'</code> loop, 2-state <code>processing</code>&rarr;<code>done</code> dedup, <code>XAUTOCLAIM</code> + DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">M6–M7 (Ext)</span><span class="lz-t">Prod ops &amp; ACLs</span><span class="lz-d">65% RAM config + auditor, live 3-role ACLs with <code>default off</code>, Chapter 11 architecture advisor.</span></div>
  <div class="lz-step"><span class="lz-k">M8 (Ext)</span><span class="lz-t">5-min triage</span><span class="lz-d"><code>PING</code>/<code>INFO</code>/<code>SLOWLOG</code>/<code>LATENCY</code>/<code>CLIENT LIST</code>/write probe, <code>commandstats</code> diff, 7 failure shapes.</span></div>
</div>

<h4>Milestone 1 (PE) — <code>01-cache-service.mjs</code>: cache-aside without stampedes or stale traps</h4>
<p>Why: naive 5-line cache-aside turns every Redis blip into HTTP 500, melts PostgreSQL when 25 students refresh building A together, and lets bots pierce the cache with nonexistent room IDs (<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Ch 6.1–6.4</a>). Implement upward jitter (+0–20%), single-flight locking with safe Lua unlock, <code>__NULL__</code> caching (30s), write-DB-first followed by pipelined <code>UNLINK</code> + <code>INCR</code> of <code>labflow:rooms:list:ver</code> (defaulting missing version to <code>'0'</code>), and fail-open <code>try/catch</code>.</p>

<h4>Milestone 2 (PE) — <code>02-rate-limiter.mjs</code>: atomic Lua login protection</h4>
<p>Why: checking <code>ZCARD</code> in Node and then calling <code>ZADD</code> lets 20 simultaneous credential-stuffing requests sneak past a 3-attempt limit (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Ch 3.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Ch 7.3</a>). Move <code>ZREMRANGEBYSCORE</code> + <code>ZCARD</code> + <code>ZADD</code> + <code>PEXPIRE</code> into one Lua script and check both <code>email</code> and <code>ip</code> dimensions.</p>

<h4>Milestone 3 (PE) — <code>03-room-hold.mjs</code>: TTL room hold + monotonic fencing token</h4>
<p>Why: a plain <code>SET NX</code> + plain <code>DEL</code> lets a paused worker delete another student's hold after TTL expiry, and TTL alone cannot stop a paused process from writing a stale booking to PostgreSQL (<a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Ch 7.5</a>). Combine an atomic Lua Hash hold, owner-verified <code>extendHold</code>/<code>releaseHold</code>, and a strictly increasing <code>INCR</code> fencing token checked by <code>MockLabDb.confirmBooking</code>.</p>

<h4>Milestone 4 (Extended) — <code>04-analytics.mjs</code>: capped Sorted Set, HyperLogLog &amp; <code>HEXPIRE</code></h4>
<p>Why: unbounded leaderboards leak RAM forever, exact <code>SET</code> unique counters explode at scale while HyperLogLog stays ~12 KB (<a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Ch 3.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Ch 4.4</a>), and per-field live room counters need Redis 7.4+ <code>HEXPIRE</code> with runtime feature probing (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Ch 5.4</a>).</p>

<h4>Milestone 5 (Extended) — <code>05-notify-stream.mjs</code>: Streams consumer group, idempotency &amp; DLQ</h4>
<p>Why: Pub/Sub drops notifications whenever a worker restarts during deploy (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Ch 8.1</a>). Build a bounded Stream (<code>MAXLEN =</code>), 2-stage consumer group loop (<code>'0'</code> then <code>'&gt;'</code>), 2-state idempotent dedup key (<code>processing</code> short lease &rarr; <code>done</code> 3600s), and <code>XPENDING</code> + <code>XAUTOCLAIM</code> sweeper that rescues both thrown-error and hard <code>kill -9</code> crashed-worker messages while routing poison messages to a DLQ (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Ch 8.3–8.4</a>).</p>

<h4>Milestones 6 &amp; 7 (Extended) — <code>06-prod-ops.mjs</code>: config hardening, live ACLs &amp; capacity</h4>
<p>Why: misconfigured <code>maxmemory</code> triggers OOM kills during <code>BGSAVE</code> fork (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Ch 9.3</a>), <code>allkeys-lru</code> on a mixed instance silently evicts locks and streams (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Ch 9.2</a>), and exposed <code>default</code> accounts make Redis the easiest database to hijack (<a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Ch 10.2–10.3</a>). Generate and audit <code>redis-prod.conf</code>, enforce 3 live ACL roles with <code>default off</code>, and advise standalone vs Sentinel vs Cluster honestly (<a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">Ch 11.5</a>).</p>

<h4>Milestone 8 (Extended) — <code>07-triage-runbook.mjs</code>: 5-minute incident triage &amp; 7 shapes</h4>
<p>Why: restarting Redis first destroys <code>SLOWLOG</code> and counters (<a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Ch 12.1</a>), while running <code>MONITOR</code> in production cuts throughput and leaks session secrets (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Ch 12.3</a>). Build the single-pass 5-minute triage collector, 2-snapshot <code>INFO commandstats</code> diff, and 7-shape classifier covering both Redis faults and green-Redis app faults (<a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Ch 12.2</a>).</p>

<h4>Optional Debugging Challenges — <code>debug-challenges.mjs</code>: diagnose &amp; fix two broken implementations</h4>
<p>Instead of only reading about traps on paper, reproduce and repair two realistic bugs already planted in <code>chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs</code>:</p>
<ul>
  <li><strong>Debug-A (Non-atomic <code>ZCARD</code> + <code>ZADD</code> rate limiter):</strong> <code>BuggyLoginRateLimiter.allow()</code> awaits <code>zremrangebyscore</code>, <code>zcard</code>, and <code>zadd</code> as separate Node commands. Under 20 concurrent calls with <code>limit = 3</code>, every request reads <code>count = 0</code> before any <code>ZADD</code> lands, leaking all 20 logins. Replace the check-then-write path with a single atomic Lua script.</li>
  <li><strong>Debug-B (Version default <code>'1'</code> stale-cache trap):</strong> <code>BuggyVersionedCache.getRoomList()</code> defaults a missing version key to <code>'1'</code> instead of <code>'0'</code>. After caching <code>seats=30</code> under <code>...:v:1:A</code>, the first <code>updateRoom</code> runs <code>INCR</code> (initializing <code>0 &rarr; 1</code>) and collides with the exact stale key, returning <code>30</code> instead of <code>35</code>. Fix the fallback so the first <code>INCR</code> cleanly advances <code>0 &rarr; 1</code>.</li>
</ul>

<pre><code class="language-bash"># Reproduce both planted bugs live on temporary Redis
node chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs</code></pre>

<div class="out">=== LabFlow Optional Debugging Challenges ===
[FAIL] Debug-A Non-atomic ZCARD+ZADD race -- allowed=20/3 (expected 3)
[FAIL] Debug-B Version default '1' stale trap -- seatsAfterUpdate=30 (expected 35)
=== SUMMARY: 0/2 PASSED ===</div>
<p><strong>Done when (optional bonus):</strong> both fixes are implemented in <code>debug-challenges.mjs</code> and re-running the script prints <code>[PASS] Debug-A ... allowed=3/3</code>, <code>[PASS] Debug-B ... seatsAfterUpdate=35</code>, and <code>=== SUMMARY: 2/2 PASSED ===</code> (exit code <code>0</code>).</p>

<h3>🧪 Acceptance tests</h3>
<p>Run the acceptance suite in <strong>PE mode</strong> (3-hour track) or <strong>Full Capstone mode</strong> (all 8 milestones) as you finish each file:</p>

<pre><code class="language-bash"># Track A — 3-hour PE acceptance check (M1–M3)
node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs --mode=pe

# Track B — Full Capstone acceptance check (M1–M8)
node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs</code></pre>

<p><strong>Expected output when Track A (PE 3h) passes:</strong></p>
<div class="out">=== LabFlow Live Acceptance Tests (PE 3h mode: M1-M3) ===
[PASS] M1 Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open) -- burstDbReads=1, jitterVariants=7, nullDbReads=1, updatedSeats=35, listSynced=true, failOpen=true
[PASS] M2 Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL) -- emailAllowed=3/3, ipAllowed=5/5, blockedByEmail=true, blockedByIp=true, ttlSet=true
[PASS] M3 Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token) -- winners=1, wrongBlocked=true, rightExtend=true, fence=1-&gt;2, confirm2=true, staleRejected=true
=== SUMMARY: 3/3 PASSED ===</div>

<p><strong>Expected output when Track B (Full Capstone) passes:</strong></p>
<div class="out">=== LabFlow Live Acceptance Tests (Full Capstone mode: M1-M8) ===
[PASS] M1 Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open) -- burstDbReads=1, jitterVariants=5, nullDbReads=1, updatedSeats=35, listSynced=true, failOpen=true
[PASS] M2 Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL) -- emailAllowed=3/3, ipAllowed=5/5, blockedByEmail=true, blockedByIp=true, ttlSet=true
[PASS] M3 Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token) -- winners=1, wrongBlocked=true, rightExtend=true, fence=1-&gt;2, confirm2=true, staleRejected=true
[PASS] M4 Bang xep hang co tran (Sorted Set) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE -- lbSize=4/4, top1=A201(8), rankB202=2, uv1d=250, uv2d=400, hexpire=true, fieldTtl&gt;0=true
[PASS] M5 Stream co tran + Consumer Group 2 tang + chong trung 2 trang thai + XAUTOCLAIM + DLQ -- cappedLen=20/20, sideEffects=3(kill9Rescued=true), dedup=1, dlq=1, pending=0
[PASS] M6 Cau hinh Production (maxmemory 65%, AOF, policy) + Kiem toan + Chon kien truc Ch 11 -- stateAudit=true, cacheAudit=true, badCaught=5, arch=standalone/sentinel/cluster
[PASS] M7 ACL it quyen nhat tren Redis song (tat default, 3 vai tro chay lenh that, ghi nhan ACL LOG) -- defaultOff=true, appOk=true, workerFlow=true, flushDenied=true, prefixDenied=true, monReadOnly=true, aclLogEntries=7
[PASS] M8 So tay chan doan 5 phut + hieu commandstats khong lo bi mat + 7 hinh dang hong hoc -- slowlog=1, latencyEv=1, unnamed=4, writeProbe=OOM, shapes=[blocking_command,memory_wall,connection_leak,app_stampede,app_dead_worker]
=== SUMMARY: 8/8 PASSED ===</div>

<p><em>Output stability note:</em> on your machine, <code>jitterVariants</code> (random in 4..13), <code>uv1d</code>/<code>uv2d</code> (HyperLogLog ±0.81% error), <code>aclLogEntries</code>, and <code>slowlog</code>/<code>latencyEv</code> counts (<code>&gt;= 1</code>) may vary slightly. Every assertion in <code>test-acceptance.mjs</code> checks stable invariants rather than fragile exact timings or byte counts. <strong>Done when:</strong> Track A prints <code>SUMMARY: 3/3 PASSED</code> (exit code <code>0</code>); Track B prints <code>SUMMARY: 8/8 PASSED</code> (exit code <code>0</code>).</p>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade yourself honestly using the automated acceptance suite plus code review:</p>

<table>
  <thead>
    <tr>
      <th>Milestone &amp; Criteria</th>
      <th>Points</th>
      <th>How to verify</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>M1 · Room cache</strong> — versioned list key, +0–20% TTL jitter, single-flight lock + Lua unlock, <code>__NULL__</code> sentinel, DB-first then <code>UNLINK</code>+<code>INCR</code>, fail-open</td>
      <td>1.5</td>
      <td><code>[PASS] M1</code>: <code>burstDbReads=1</code>, <code>nullDbReads=1</code>, <code>updatedSeats=35</code>, <code>listSynced=true</code>, <code>failOpen=true</code></td>
    </tr>
    <tr>
      <td><strong>M2 · Login rate limiter</strong> — single atomic Lua Sliding Window Log for both email &amp; IP with <code>PEXPIRE</code> and <code>retryAfterMs</code></td>
      <td>1.5</td>
      <td><code>[PASS] M2</code>: <code>emailAllowed=3/3</code>, <code>ipAllowed=5/5</code>, <code>ttlSet=true</code> under 20 concurrent calls</td>
    </tr>
    <tr>
      <td><strong>M3 · Lua room hold &amp; fencing</strong> — atomic Hash hold, owner-checked Lua extend/release, monotonic fencing token rejecting stale DB confirmation</td>
      <td>1.5</td>
      <td><code>[PASS] M3</code>: <code>winners=1</code>, <code>wrongBlocked=true</code>, <code>fence=1-&gt;2</code>, <code>staleRejected=true</code></td>
    </tr>
    <tr>
      <td><strong>M4 · Analytics &amp; <code>HEXPIRE</code></strong> — write-time capped Sorted Set, HyperLogLog <code>PFMERGE</code> with TTL, runtime-checked Redis 7.4+ <code>HEXPIRE</code></td>
      <td>1.0</td>
      <td><code>[PASS] M4</code>: <code>lbSize=4/4</code>, <code>rankB202=2</code>, <code>uv2d</code> in [385..415], <code>fieldTtl&gt;0=true</code></td>
    </tr>
    <tr>
      <td><strong>M5 · Streams &amp; DLQ</strong> — capped <code>XADD</code>, 2-stage <code>'0'</code>/<code>'&gt;'</code> loop, 2-state <code>processing</code>&rarr;<code>done</code> dedup, <code>XAUTOCLAIM</code> rescue (incl. <code>kill -9</code>), poison routing to DLQ</td>
      <td>1.5</td>
      <td><code>[PASS] M5</code>: <code>cappedLen=20/20</code>, <code>sideEffects=3(kill9Rescued=true)</code>, <code>dedup=1</code>, <code>dlq=1</code>, <code>pending=0</code></td>
    </tr>
    <tr>
      <td><strong>M6 · Production config &amp; capacity</strong> — 65% RAM ceiling, role-appropriate policy &amp; AOF, auditor catches 4+ flaws, honest Ch 11 architecture advisor</td>
      <td>1.0</td>
      <td><code>[PASS] M6</code>: <code>stateAudit=true</code>, <code>cacheAudit=true</code>, <code>badCaught&gt;=4</code>, <code>standalone/sentinel/cluster</code></td>
    </tr>
    <tr>
      <td><strong>M7 · Least-privilege live ACLs</strong> — <code>default off</code>, 3 scoped users verified running real commands (<code>+command|info</code>, <code>+unlink</code>) on live Redis, denied calls in <code>ACL LOG</code></td>
      <td>1.0</td>
      <td><code>[PASS] M7</code>: <code>defaultOff=true</code>, <code>appOk=true</code>, <code>workerFlow=true</code>, <code>flushDenied=true</code>, <code>monReadOnly=true</code></td>
    </tr>
    <tr>
      <td><strong>M8 · 5-minute triage &amp; 7 shapes</strong> — full triage without restart, zero-leak <code>commandstats</code> diff, write-error classifier, Redis + app failure shapes</td>
      <td>1.0</td>
      <td><code>[PASS] M8</code>: <code>writeProbe=OOM</code>, <code>slowlog&gt;=1</code>, <code>unnamed&gt;=4</code>, all 5 seeded shapes classified</td>
    </tr>
    <tr>
      <td><strong>Total</strong></td>
      <td>10</td>
      <td>PE 3h scale: <code>(M1+M2+M3) / 4.5 &times; 10</code> — pass &ge; 6.0/10 PE scale (&ge; 2.7/4.5 core) with clean review, <code>3/3 PASSED</code> = 10/10 PE scale; Full Capstone: 8/8 passing (10/10)</td>
    </tr>
  </tbody>
</table>

<p><strong>Automatic disqualifiers (0 points for that section even if tests partially pass):</strong></p>
<table>
  <thead>
    <tr>
      <th>Critical failure ("mức liệt")</th>
      <th>Penalty</th>
      <th>Why it fails in production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Using <code>KEYS *</code>, <code>FLUSHDB</code>, or <code>FLUSHALL</code> in app/cache invalidation</td>
      <td>0 pts for M1</td>
      <td>Blocks the single Redis thread or wipes active sessions, rate limits, and holds</td>
    </tr>
    <tr>
      <td>Plain <code>DEL</code> to release a lock/hold without verifying owner token in Lua</td>
      <td>0 pts for M1/M3</td>
      <td>A paused worker deletes a newer owner's lock, causing double booking</td>
    </tr>
    <tr>
      <td>Exposing <code>bind 0.0.0.0</code>, <code>protected-mode no</code>, leaving <code>default</code> open, or hardcoding real production secrets</td>
      <td>0 pts for M6/M7</td>
      <td>Direct remote takeover and credential leak</td>
    </tr>
    <tr>
      <td>Setting <code>allkeys-lru</code> on a state instance holding holds/streams, or setting <code>maxmemory &gt; 75%</code> RAM</td>
      <td>0 pts for M6</td>
      <td>Silent eviction of locks/jobs or OS OOM killer (<code>exit 137</code>) during <code>BGSAVE</code> fork</td>
    </tr>
    <tr>
      <td>Running <code>MONITOR</code> in the triage script or restarting Redis before collecting <code>SLOWLOG</code>/<code>INFO</code></td>
      <td>0 pts for M8</td>
      <td>Leaks user tokens/PII, halves throughput, or wipes forensic evidence</td>
    </tr>
  </tbody>
</table>

<h4>What to submit &amp; automated self-audit checklist</h4>
<p><strong>Submission package ("What to submit"):</strong> submit a clean Git repository or zip archive (excluding <code>node_modules/</code> and never containing real production secrets) with:</p>
<ul>
  <li><strong>Track A (PE 3h):</strong> the 3 completed core modules (<code>01-cache-service.mjs</code>, <code>02-rate-limiter.mjs</code>, <code>03-room-hold.mjs</code>) + saved terminal output of <code>test-acceptance.mjs --mode=pe</code> + static audit check output.</li>
  <li><strong>Track B (Full Capstone):</strong> all 7 completed modules (<code>01-cache-service.mjs</code> through <code>07-triage-runbook.mjs</code>) + saved terminal output of <code>test-acceptance.mjs</code> (<code>8/8 PASSED</code>) + static audit output (+ optional fixed <code>debug-challenges.mjs</code>).</li>
</ul>
<p><strong>Automated static check for text-detectable disqualifiers:</strong> run this command across your 7 modules before submitting — a clean submission returns <strong>zero matches</strong> (grep exit code <code>1</code>):</p>

<pre><code class="language-bash"># Automated static disqualifier scan (0 matches / exit code 1 = clean)
grep -nE 'KEYS &#92;*|FLUSHDB|FLUSHALL|MONITOR|&#92;.del&#92;(' chay/rd-du-an-cuoi-khoa/khoi-dau/0[1-7]-*.mjs</code></pre>

<p><strong>Self-review checklist before grading yourself as "clean":</strong></p>
<ul>
  <li>Static <code>grep</code> above returns zero hits (uses <code>UNLINK</code> and versioned keys instead of <code>DEL</code>/<code>KEYS *</code>, and <code>INFO commandstats</code> diff instead of <code>MONITOR</code>).</li>
  <li>Every Redis key starts with <code>labflow:</code> and every ephemeral key (cache, rate limit, hold, dedup, daily HLL) sets an explicit TTL.</li>
  <li>All Lua scripts pass keys via <code>KEYS[]</code> and values via <code>ARGV[]</code> (zero string interpolation of user input into Lua source).</li>
  <li><code>applyLeastPrivilegeAcls</code> disables <code>user default off</code> and grants only minimal scoped commands/prefixes (no hardcoded real passwords or external endpoints).</li>
</ul>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — defaulting a missing version key to <code>'1'</code> breaks your very first cache invalidation!</strong> When <code>labflow:rooms:list:ver</code> does not exist yet, <code>GET</code> returns <code>null</code>. If your code falls back to <code>v ?? '1'</code>, the initial read caches under <code>...:v:1:A</code>. When <code>updateRoom</code> later runs <code>INCR labflow:rooms:list:ver</code>, Redis initializes a missing key from <code>0</code> to <code>1</code> — colliding with the exact stale key <code>...:v:1:A</code>! Always default missing version keys to <code>'0'</code> so the first <code>INCR</code> advances <code>0 &rarr; 1</code>.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — attacker angle: cache penetration, credential stuffing, and unauthenticated port 6379.</strong> Three real attacks hit student projects the moment they go public: (1) an attacker loops random nonexistent IDs (<code>/rooms/fake-99999</code>) bypassing cache and drowning PostgreSQL — blocked by caching <code>__NULL__</code> with a short TTL; (2) an attacker sprays 1,000 passwords across different emails from one IP or across one email from multiple IPs — which is why M2 checks BOTH per-email and per-IP atomically in Lua; (3) leaving port <code>6379</code> bound to <code>0.0.0.0</code> with <code>default</code> enabled lets bots run <code>FLUSHALL</code> or overwrite configs within minutes — blocked by <code>bind 127.0.0.1</code>, <code>protected-mode yes</code>, and least-privilege ACLs with <code>default off</code>.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — mixing cache and state under <code>allkeys-lru</code> silently destroys locks and streams.</strong> Under memory pressure, Redis eviction does not know which keys are "just cache" and which keys are active room holds or pending notification streams. Using <code>allkeys-lru</code> on a shared instance quietly deletes an active hold so two students book the same room. Separate cache (<code>volatile-lfu</code>) from state (<code>noeviction</code> + strict TTL/cap discipline).</p>
</div>

<ul>
  <li><strong>Symptom:</strong> <code>ioredis</code> logs <code>Skipping the ready check because INFO command fails: NOPERM</code> when connecting as <code>labflow_app</code>. <strong>Cause:</strong> <code>ioredis</code> runs <code>INFO</code> on connect by default, and Redis puts <code>INFO</code> in the <code>@dangerous</code> category — so blocking <code>-@dangerous</code> rejects <code>INFO</code>. <strong>Fix:</strong> pass <code>enableReadyCheck: false</code> on restricted ACL clients.</li>
  <li><strong>Symptom:</strong> <code>XADD MAXLEN ~ 20</code> leaves 25 entries in a tiny test stream. <strong>Cause:</strong> approximate trimming (<code>~</code>) only drops whole listpack macro-nodes (~100 entries by default). <strong>Fix:</strong> use exact <code>MAXLEN = 20</code> for strict small bounds or explain macro-node behavior for high-volume production streams (e.g. <code>MAXLEN ~ 100000</code>).</li>
  <li><strong>Symptom:</strong> Poison message loops forever in PEL, or a message from a hard-crashed (<code>kill -9</code>/OOM) worker is skipped as a duplicate and lost. <strong>Cause:</strong> calling <code>XACK</code> inside <code>finally</code> drops failed jobs; setting a 1-hour single-state dedup key before <code>handler</code> only gets cleaned on thrown exceptions, not on <code>kill -9</code>. <strong>Fix:</strong> use 2-state dedup — set <code>processing</code> with a short <code>PX</code> TTL before <code>handler</code>, promote to <code>done</code> (<code>EX 3600</code>) and <code>XACK</code> ONLY after <code>handler</code> succeeds, <code>UNLINK</code> on exception, and only skip-and-<code>XACK</code> duplicates whose state is <code>done</code>.</li>
  <li><strong>Symptom:</strong> Running <code>SET</code> on an existing rate-limit or hold key without <code>EX</code>/<code>PX</code> leaves an immortal key (<code>TTL = -1</code>). <strong>Cause:</strong> plain <code>SET</code> silently strips existing TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Ch 2.2</a>). <strong>Fix:</strong> always pass <code>EX</code>/<code>PX</code> or <code>PEXPIRE</code> inside the same atomic command/Lua script.</li>
</ul>

<h3>💡 Hints</h3>
<details>
  <summary>Hint 1 — Architectural direction (open only when stuck)</summary>
  <ul>
    <li><strong>M1 (Cache):</strong> draw the timeline of two concurrent updates plus 25 concurrent reads. Remember Chapter 6's golden order: update PostgreSQL FIRST, then pipeline <code>UNLINK</code> (detail) + <code>INCR</code> (list version). Remember default missing version is <code>'0'</code>.</li>
    <li><strong>M2 (Rate limit):</strong> think of a Sorted Set where <code>score = nowMs</code> and <code>member = nowMs:uuid</code>. Any element with score <code>&lt;= nowMs - windowMs</code> is outside the window and can be pruned before counting with <code>ZCARD</code>.</li>
    <li><strong>M3 (Room hold):</strong> why does a single Lua script take 2 keys (<code>KEYS[1]</code> hold Hash, <code>KEYS[2]</code> fencing counter)? Because checking <code>EXISTS</code>, incrementing the fence, writing <code>HSET</code>, and setting <code>PEXPIRE</code> must be one indivisible step.</li>
    <li><strong>M5 (Streams):</strong> read <code>XPENDING</code> BEFORE calling <code>XAUTOCLAIM</code> so you know how many deliveries an entry already had, then add <code>+ 1</code> for the current claim.</li>
    <li><strong>M6 (Config &amp; Architecture):</strong> compute <code>maxmemory = Math.floor(totalRedisBudgetMb * 0.65)</code> (leaving 35% for <code>fork</code> CoW), while <code>auditProductionConfig</code> flags anything <code>&gt; 75%</code>. Switch both policy and persistence by <code>role</code>: <code>cache</code> uses <code>volatile-lfu</code> + <code>appendonly: 'no'</code> (rebuildable from PostgreSQL), whereas <code>state</code> uses <code>noeviction</code> + <code>appendonly: 'yes'</code> (<code>everysec</code>). In <code>adviseArchitecture</code>, pick <code>cluster</code> ONLY when <code>datasetGb &gt; nodeRamGb * 0.65</code> OR <code>opsPerSec &gt; 80000</code>; otherwise <code>sentinel</code> if <code>needsHa</code> is true, else <code>standalone</code>.</li>
  </ul>
</details>

<details>
  <summary>Hint 2 — Exact Redis commands and Lua shapes</summary>
  <ul>
    <li><strong>M1 single-flight:</strong> <code>SET lockKey token PX 3000 NX</code>; losers poll <code>GET key</code> up to 15 times with 20 ms sleep; winner releases lock via Lua checking <code>redis.call("GET", KEYS[1]) == ARGV[1]</code> then <code>UNLINK</code>.</li>
    <li><strong>M2 Lua return value:</strong> return <code>{0, count, retryAfter}</code> when blocked (compute <code>retryAfter</code> from <code>ZRANGE key 0 0 WITHSCORES</code> oldest timestamp + <code>windowMs - now</code>), or <code>{1, count + 1, 0}</code> when allowed. Always call <code>PEXPIRE key windowMs</code> on both branches.</li>
    <li><strong>M4 Analytics:</strong> cap leaderboard immediately with <code>pipe.zincrby(lbKey, 1, roomId); pipe.zremrangebyrank(lbKey, 0, -(maxSize + 1));</code>. For multi-day HyperLogLog, <code>PFMERGE</code> into a temporary key with 60s TTL, call <code>PFCOUNT</code>, then <code>UNLINK</code> in <code>finally</code>. For <code>HEXPIRE</code>, probe <code>COMMAND INFO hexpire</code> first, then call <code>redis.call('HEXPIRE', key, String(sec), 'FIELDS', '1', field)</code>.</li>
    <li><strong>M5 <code>XPENDING</code> tuple &amp; 2-state dedup:</strong> <code>redis.xpending(streamKey, group, '-', '+', 50)</code> returns rows <code>[id, consumer, idleMs, deliveryCount]</code> — map <code>row[0] &rarr; Number(row[3])</code> before calling <code>XAUTOCLAIM</code>. Use <code>SET dedupKey 'processing' PX &lt;processingTtlMs&gt; NX</code> before <code>handler</code> and <code>SET dedupKey 'done' EX 3600</code> after success.</li>
    <li><strong>M7 ACLs:</strong> grant <code>labflow_app</code> <code>~labflow:* +@read +@write +@scripting +command|info -@dangerous -@admin</code> (<code>+command|info</code> lets <code>supportsHexpire()</code> run!) and <code>labflow_worker</code> <code>~labflow:stream:* ~labflow:dedup:* +@stream +@string +unlink -@dangerous -@admin</code> (<code>+unlink</code> lets the worker remove dedup keys on error!), then finish with <code>admin.acl('SETUSER', 'default', 'off')</code>.</li>
    <li><strong>M8 <code>SLOWLOG</code> &amp; <code>LATENCY</code> tuples:</strong> each <code>SLOWLOG GET 10</code> entry is <code>[id, unixTs, durationUsec, cmdArray, clientAddr, clientName]</code> (use <code>e[0]</code>, <code>e[2]</code>, <code>e[3][0]</code>); each <code>LATENCY LATEST</code> entry is <code>[eventName, timestamp, latestMs, maxMs]</code> (use <code>e[0]</code>, <code>Number(e[2])</code>, <code>Number(e[3])</code>).</li>
  </ul>
</details>

<details>
  <summary>Hint 3 — Edge cases that trip the acceptance tests</summary>
  <ul>
    <li><strong>M1 fail-open:</strong> wrap EVERY Redis call (initial <code>GET</code>, lock <code>SET</code>, post-DB <code>SET</code>, and <code>updateRoom</code> pipeline) in <code>try/catch</code> so a dead Redis increments <code>metrics.degradedFallbacks</code> and returns fresh data from <code>db</code> instead of throwing.</li>
    <li><strong>M3 stale confirmation:</strong> in <code>confirmHold</code>, verify <code>HMGET holdKey owner token fencingToken</code> matches before calling <code>db.confirmBooking</code>, and release the hold with <code>releaseHold</code> after confirmation succeeds.</li>
    <li><strong>M5 2-state idempotency on hard crash:</strong> claim <code>labflow:dedup:&lt;eventId&gt;</code> with <code>SET dedupKey 'processing' PX this.processingTtlMs NX</code> BEFORE calling <code>handler</code>. If <code>SET NX</code> returns <code>null</code>, check <code>GET dedupKey</code>: ONLY skip &amp; <code>XACK</code> when the value is <code>'done'</code> (never <code>XACK</code> while <code>'processing'</code>). After <code>handler</code> succeeds, overwrite with <code>SET dedupKey 'done' EX 3600</code> then <code>XACK</code>; on thrown error, <code>UNLINK dedupKey</code> for immediate retry. If the process dies via <code>kill -9</code>/OOM, the short <code>'processing'</code> TTL expires automatically so <code>XAUTOCLAIM</code> can rescue and run the job!</li>
    <li><strong>M8 triage:</strong> parse <code>INFO commandstats</code> lines matching <code>^cmdstat_([^:]+):calls=(&#92;d+),usec=(&#92;d+)</code> and compute <code>after - before</code>. Group <code>CLIENT LIST</code> by checking whether <code>name=</code> is empty.</li>
  </ul>
</details>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish (full code + real run outputs + design rationale)</summary>
  <p>Below is the complete reference implementation matching <code>chay/rd-du-an-cuoi-khoa/giai/</code>, verified to pass <strong>3/3 PE checks</strong> and <strong>8/8 Full Capstone checks</strong> on live Redis 8.2.2 + <code>ioredis</code> 5.11.1.</p>

  <h4>1. <code>01-cache-service.mjs</code> — Cache-aside, single-flight, null sentinel &amp; fail-open</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/01-cache-service.mjs
// [PE - M1] Loi giai: Bo dem danh sach &amp; chi tiet phong LabFlow (Chuong 1, 2, 6).
import crypto from 'node:crypto';

export const NULL_SENTINEL = '__NULL__';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const RELEASE_LOCK_LUA = &#96;
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("UNLINK", KEYS[1])
end
return 0
&#96;;

export class RoomCacheService {
  constructor(redis, db, opts = {}) {
    this.redis = redis;
    this.db = db;
    this.baseTtlSec = opts.baseTtlSec ?? 60;
    this.nullTtlSec = opts.nullTtlSec ?? 30;
    this.verKey = 'labflow:rooms:list:ver';
    this.metrics = { hits: 0, misses: 0, nullHits: 0, degradedFallbacks: 0 };
  }

  // Rac nhieu TTL huong len (+0..20%) de chong het han dong loat (Chuong 6.3)
  jitterTtl(baseSec = this.baseTtlSec) {
    return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2) + 1));
  }

  async _getListVersion() {
    const v = await this.redis.get(this.verKey);
    // Mac dinh '0' (KHONG phai '1') vi INCR tren khoa chua ton tai khoi tao tu 0 -&gt; 1
    return v ?? '0';
  }

  async getRoomList(building = 'ALL') {
    let key;
    try {
      const ver = await this._getListVersion();
      key = &#96;labflow:rooms:list:v:&#36;{ver}:&#36;{building}&#96;;
      const cached = await this.redis.get(key);
      if (cached !== null) {
        this.metrics.hits++;
        return JSON.parse(cached);
      }
    } catch {
      this.metrics.degradedFallbacks++;
      return this.db.listRooms(building);
    }

    // Truot cache -&gt; dung single-flight lock chong giam dap (Chuong 6.3)
    const lockKey = &#96;labflow:lock:&#36;{key}&#96;;
    const token = crypto.randomUUID();
    let locked = false;
    try {
      locked = (await this.redis.set(lockKey, token, 'PX', 3000, 'NX')) === 'OK';
    } catch {
      this.metrics.degradedFallbacks++;
      return this.db.listRooms(building);
    }

    if (locked) {
      try {
        this.metrics.misses++;
        const rows = await this.db.listRooms(building);
        try {
          await this.redis.set(key, JSON.stringify(rows), 'EX', this.jitterTtl(this.baseTtlSec));
        } catch {
          this.metrics.degradedFallbacks++;
        }
        return rows;
      } finally {
        await this.redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).catch(() =&gt; {});
      }
    }

    // Khach den sau: cho co tran (toi da 15 lan x 20ms = 300ms) de doc ket qua tu nguoi giu lock
    for (let i = 0; i &lt; 15; i++) {
      await sleep(20);
      try {
        const retry = await this.redis.get(key);
        if (retry !== null) {
          this.metrics.hits++;
          return JSON.parse(retry);
        }
      } catch {
        break;
      }
    }
    this.metrics.misses++;
    return this.db.listRooms(building);
  }

  async getRoomById(id) {
    const key = &#96;labflow:rooms:item:&#36;{id}&#96;;
    try {
      const cached = await this.redis.get(key);
      if (cached === NULL_SENTINEL) {
        this.metrics.nullHits++;
        return null;
      }
      if (cached !== null) {
        this.metrics.hits++;
        return JSON.parse(cached);
      }
    } catch {
      this.metrics.degradedFallbacks++;
      return this.db.findRoomById(id);
    }

    this.metrics.misses++;
    const room = await this.db.findRoomById(id);
    try {
      if (room === null) {
        await this.redis.set(key, NULL_SENTINEL, 'EX', this.jitterTtl(this.nullTtlSec));
      } else {
        await this.redis.set(key, JSON.stringify(room), 'EX', this.jitterTtl(this.baseTtlSec));
      }
    } catch {
      this.metrics.degradedFallbacks++;
    }
    return room;
  }

  // Ghi DB TRUOC, sau do UNLINK khoa chi tiet + INCR phien ban danh sach (Chuong 6.2 &amp; 6.4)
  async updateRoom(id, patch) {
    const updated = await this.db.updateRoom(id, patch);
    if (!updated) return null;
    try {
      const pipe = this.redis.pipeline();
      pipe.unlink(&#96;labflow:rooms:item:&#36;{id}&#96;);
      pipe.incr(this.verKey);
      await pipe.exec();
    } catch {
      this.metrics.degradedFallbacks++;
    }
    return updated;
  }
}</code></pre>
  <p><strong>Why these decisions:</strong> defaulting missing version to <code>'0'</code> avoids first-write collision with <code>INCR</code>; single-flight collapses 25 concurrent misses into 1 DB query without holding locks after crashes; Lua unlock prevents deleting a newer lock; DB-then-<code>UNLINK</code>+<code>INCR</code> is idempotent and never blocks Redis like <code>KEYS *</code>.</p>

  <h4>2. <code>02-rate-limiter.mjs</code> — Atomic Lua Sliding Window Log</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/02-rate-limiter.mjs
// [PE - M2] Loi giai: Gioi han tan suat dang nhap nguyen tu bang Lua Sliding Window Log (Chuong 3, 7).
import crypto from 'node:crypto';

const SLIDING_WINDOW_LUA = &#96;
local key = KEYS[1]
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call("ZREMRANGEBYSCORE", key, "-inf", now - windowMs)
local count = redis.call("ZCARD", key)

if count &gt;= limit then
  local oldest = redis.call("ZRANGE", key, 0, 0, "WITHSCORES")
  local retryAfter = windowMs
  if oldest[2] then
    retryAfter = math.max(1, math.floor(tonumber(oldest[2]) + windowMs - now))
  end
  redis.call("PEXPIRE", key, windowMs)
  return {0, count, retryAfter}
end

redis.call("ZADD", key, now, member)
redis.call("PEXPIRE", key, windowMs)
return {1, count + 1, 0}
&#96;;

export class LoginRateLimiter {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.windowMs = opts.windowMs ?? 60000;
    this.maxPerEmail = opts.maxPerEmail ?? 3;
    this.maxPerIp = opts.maxPerIp ?? 5;
  }

  async checkLimit(key, limit, windowMs = this.windowMs) {
    const now = Date.now();
    const member = &#96;&#36;{now}:&#36;{crypto.randomUUID()}&#96;;
    const [allowedNum, count, retryAfterMs] = await this.redis.eval(
      SLIDING_WINDOW_LUA,
      1,
      key,
      String(now),
      String(windowMs),
      String(limit),
      member
    );
    const allowed = Number(allowedNum) === 1;
    return {
      allowed,
      count: Number(count),
      remaining: Math.max(0, limit - Number(count)),
      retryAfterMs: Number(retryAfterMs),
    };
  }

  async attemptLogin(ip, email) {
    const emailKey = &#96;labflow:rl:login:email:&#36;{String(email).trim().toLowerCase()}&#96;;
    const ipKey = &#96;labflow:rl:login:ip:&#36;{String(ip).trim()}&#96;;

    const emailRes = await this.checkLimit(emailKey, this.maxPerEmail, this.windowMs);
    if (!emailRes.allowed) {
      return {
        allowed: false,
        blockedBy: 'email',
        retryAfterMs: emailRes.retryAfterMs,
        emailCount: emailRes.count,
        ipCount: 0,
      };
    }

    const ipRes = await this.checkLimit(ipKey, this.maxPerIp, this.windowMs);
    if (!ipRes.allowed) {
      return {
        allowed: false,
        blockedBy: 'ip',
        retryAfterMs: ipRes.retryAfterMs,
        emailCount: emailRes.count,
        ipCount: ipRes.count,
      };
    }

    return {
      allowed: true,
      blockedBy: null,
      retryAfterMs: 0,
      emailCount: emailRes.count,
      ipCount: ipRes.count,
    };
  }
}</code></pre>
  <p><strong>Why these decisions:</strong> checking both email and IP stops both targeted brute force and credential stuffing; running the entire window prune + count + insert + <code>PEXPIRE</code> inside Lua eliminates read-then-write races; unique <code>now:uuid</code> members prevent same-millisecond collisions in the Sorted Set.</p>

  <h4>3. <code>03-room-hold.mjs</code> — Atomic Lua room hold + fencing token</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/03-room-hold.mjs
// [PE - M3] Loi giai: Giu cho phong co han bang Lua nguyen tu + Hash + ma hang rao (Chuong 2, 5, 7).
import crypto from 'node:crypto';

const ACQUIRE_HOLD_LUA = &#96;
if redis.call("EXISTS", KEYS[1]) == 1 then
  return {0, 0}
end
local fence = redis.call("INCR", KEYS[2])
redis.call("HSET", KEYS[1], "owner", ARGV[1], "token", ARGV[2], "fencingToken", tostring(fence))
redis.call("PEXPIRE", KEYS[1], tonumber(ARGV[3]))
return {1, fence}
&#96;;

const EXTEND_HOLD_LUA = &#96;
if redis.call("HGET", KEYS[1], "token") == ARGV[1] then
  return redis.call("PEXPIRE", KEYS[1], tonumber(ARGV[2]))
end
return 0
&#96;;

const RELEASE_HOLD_LUA = &#96;
if redis.call("HGET", KEYS[1], "token") == ARGV[1] then
  return redis.call("UNLINK", KEYS[1])
end
return 0
&#96;;

export class RoomHoldService {
  constructor(redis) {
    this.redis = redis;
  }

  holdKey(roomId, slot) {
    return &#96;labflow:hold:&#36;{roomId}:&#36;{slot}&#96;;
  }

  fenceKey(roomId, slot) {
    return &#96;labflow:fence:&#36;{roomId}:&#36;{slot}&#96;;
  }

  async acquireHold(roomId, slot, userId, ttlMs = 15000) {
    const token = crypto.randomUUID();
    const [ok, fence] = await this.redis.eval(
      ACQUIRE_HOLD_LUA,
      2,
      this.holdKey(roomId, slot),
      this.fenceKey(roomId, slot),
      String(userId),
      token,
      String(ttlMs)
    );
    if (Number(ok) !== 1) return { acquired: false, token: null, fencingToken: 0 };
    return { acquired: true, token, fencingToken: Number(fence) };
  }

  async extendHold(roomId, slot, token, ttlMs = 15000) {
    const res = await this.redis.eval(
      EXTEND_HOLD_LUA,
      1,
      this.holdKey(roomId, slot),
      String(token),
      String(ttlMs)
    );
    return Number(res) === 1;
  }

  async releaseHold(roomId, slot, token) {
    const res = await this.redis.eval(
      RELEASE_HOLD_LUA,
      1,
      this.holdKey(roomId, slot),
      String(token)
    );
    return Number(res) === 1;
  }

  async confirmHold(roomId, slot, userId, token, fencingToken, db) {
    const current = await this.redis.hmget(this.holdKey(roomId, slot), 'owner', 'token', 'fencingToken');
    if (current[0] !== userId || current[1] !== token || Number(current[2]) !== fencingToken) {
      return { ok: false, reason: 'HOLD_EXPIRED_OR_NOT_OWNER' };
    }
    const confirmed = await db.confirmBooking(&#96;&#36;{roomId}:&#36;{slot}&#96;, userId, fencingToken);
    if (confirmed.ok) {
      await this.releaseHold(roomId, slot, token);
    }
    return confirmed;
  }
}</code></pre>
  <p><strong>Why these decisions:</strong> storing hold metadata in a Hash keeps owner, token, and fencing token together under one TTL; checking <code>HGET token</code> inside Lua guarantees nobody can extend or unlock another student's hold; passing the monotonic fencing token into PostgreSQL closes the GC-pause window that TTL locks alone cannot solve.</p>

  <h4>4. <code>04-analytics.mjs</code> — Capped leaderboard, HyperLogLog &amp; <code>HEXPIRE</code></h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/04-analytics.mjs
// [Mo rong - M4] Loi giai: Bang xep hang (Sorted Set co tran) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE (Chuong 3, 4, 5).
import crypto from 'node:crypto';

export class LabAnalyticsService {
  constructor(redis) {
    this.redis = redis;
    this.lbKey = 'labflow:lb:rooms';
  }

  async recordBooking(roomId, maxLeaderboardSize = 50) {
    const pipe = this.redis.pipeline();
    pipe.zincrby(this.lbKey, 1, roomId);
    // Chan tran ngay luc ghi: giu lai toi da maxLeaderboardSize phan tu diem cao nhat (Chuong 4.4)
    pipe.zremrangebyrank(this.lbKey, 0, -(maxLeaderboardSize + 1));
    const [[err, score]] = await pipe.exec();
    if (err) throw err;
    return Number(score);
  }

  async getTopRooms(limit = 5) {
    const raw = await this.redis.zrange(this.lbKey, 0, limit - 1, 'REV', 'WITHSCORES');
    const out = [];
    for (let i = 0; i &lt; raw.length; i += 2) {
      out.push({ roomId: raw[i], bookings: Number(raw[i + 1]) });
    }
    return out;
  }

  async getRoomRank(roomId) {
    const pipe = this.redis.pipeline();
    pipe.zrevrank(this.lbKey, roomId);
    pipe.zscore(this.lbKey, roomId);
    const [[, rank], [, score]] = await pipe.exec();
    if (rank === null || score === null) return null;
    return { rank: Number(rank) + 1, bookings: Number(score) };
  }

  async trackUniqueViewer(dayKey, visitorId, ttlSec = 14 * 86400) {
    const key = &#96;labflow:uv:&#36;{dayKey}&#96;;
    const pipe = this.redis.pipeline();
    pipe.pfadd(key, String(visitorId));
    pipe.expire(key, ttlSec, 'NX');
    const [[, added]] = await pipe.exec();
    return Number(added);
  }

  async countUniqueViewers(dayKeys) {
    if (!dayKeys || dayKeys.length === 0) return 0;
    const keys = dayKeys.map((d) =&gt; &#96;labflow:uv:&#36;{d}&#96;);
    if (keys.length === 1) {
      return Number(await this.redis.pfcount(keys[0]));
    }
    const tmpKey = &#96;labflow:uv:tmp:&#36;{crypto.randomUUID()}&#96;;
    try {
      await this.redis.pfmerge(tmpKey, ...keys);
      await this.redis.expire(tmpKey, 60);
      return Number(await this.redis.pfcount(tmpKey));
    } finally {
      await this.redis.unlink(tmpKey).catch(() =&gt; {});
    }
  }

  async supportsHexpire() {
    if (this._hexpireSupported !== undefined) return this._hexpireSupported;
    const info = await this.redis.call('COMMAND', 'INFO', 'hexpire');
    this._hexpireSupported = Array.isArray(info) &amp;&amp; info[0] !== null;
    return this._hexpireSupported;
  }

  async bumpLiveField(roomId, field, fieldTtlSec = 60) {
    const key = &#96;labflow:live:room:&#36;{roomId}&#96;;
    const value = Number(await this.redis.hincrby(key, field, 1));
    let hexpireCode = null;
    if (await this.supportsHexpire()) {
      const res = await this.redis.call('HEXPIRE', key, String(fieldTtlSec), 'FIELDS', '1', field);
      hexpireCode = Number(res[0]);
    } else {
      await this.redis.expire(key, fieldTtlSec);
    }
    return { value, hexpireCode };
  }
}</code></pre>
  <p><strong>Why these decisions:</strong> pipelining <code>ZINCRBY</code> + <code>ZREMRANGEBYRANK</code> enforces memory bounds at write time (Survival Rule 7); <code>EXPIRE ... NX</code> on daily HyperLogLog keys prevents infinite key accumulation; probing <code>COMMAND INFO hexpire</code> keeps code portable across Redis 7.4+ and Valkey 7.2.</p>

  <h4>5. <code>05-notify-stream.mjs</code> — Streams consumer group, idempotency &amp; DLQ</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/05-notify-stream.mjs
// [Mo rong - M5] Loi giai: Stream co tran + Consumer Group 2 tang + Idempotency + XAUTOCLAIM + DLQ (Chuong 8).

function fieldsToObj(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

export class BookingNotificationStream {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.streamKey = opts.streamKey ?? 'labflow:stream:bookings';
    this.dlqKey = opts.dlqKey ?? 'labflow:stream:bookings:dlq';
    this.group = opts.group ?? 'labflow-notifiers';
    this.maxLen = opts.maxLen ?? 100;
    this.processingTtlMs = opts.processingTtlMs ?? 30000;
    this.doneTtlSec = opts.doneTtlSec ?? 3600;
  }

  async ensureGroup() {
    try {
      await this.redis.xgroup('CREATE', this.streamKey, this.group, '0', 'MKSTREAM');
    } catch (e) {
      if (!String(e.message).includes('BUSYGROUP')) throw e;
    }
  }

  async publishEvent(event) {
    // Dung MAXLEN = de chan tran chinh xac (tranh listpack macro-node giu du phan tu o stream nho)
    return this.redis.xadd(
      this.streamKey,
      'MAXLEN', '=', String(this.maxLen),
      '*',
      'eventId', String(event.eventId),
      'roomId', String(event.roomId),
      'userId', String(event.userId),
      'type', String(event.type)
    );
  }

  async _handleEntries(entries, handler, stats) {
    for (const [id, fields] of entries) {
      const payload = fieldsToObj(fields);
      const dedupKey = &#96;labflow:dedup:&#36;{payload.eventId}&#96;;
      // Danh dau 2 trang thai: 'processing' (TTL ngan) -&gt; 'done' (EX 3600) sau khi handler xong.
      // Neu worker chet han (kill -9 / OOM), khoa 'processing' tu het han de XAUTOCLAIM cuu va chay lai.
      const claimed = (await this.redis.set(dedupKey, 'processing', 'PX', this.processingTtlMs, 'NX')) === 'OK';
      if (!claimed) {
        const state = await this.redis.get(dedupKey);
        if (state === 'done') {
          stats.deduplicated++;
          await this.redis.xack(this.streamKey, this.group, id);
        }
        continue;
      }
      try {
        await handler(payload, id);
        await this.redis.set(dedupKey, 'done', 'EX', this.doneTtlSec);
        await this.redis.xack(this.streamKey, this.group, id);
        stats.processed++;
      } catch {
        // Huy nhanh trang thai 'processing' khi handler nem loi de luot thu lai sau chay ngay
        await this.redis.unlink(dedupKey);
        stats.failed++;
      }
    }
  }

  async processBatch(consumer, handler, count = 10) {
    const stats = { processed: 0, deduplicated: 0, failed: 0 };
    // Tang 1: vet PEL rieng ('0') truoc khi lay tin moi (Chuong 8.3)
    const ownPel = await this.redis.xreadgroup(
      'GROUP', this.group, consumer,
      'COUNT', count,
      'STREAMS', this.streamKey, '0'
    );
    const pelEntries = ownPel?.[0]?.[1] ?? [];
    if (pelEntries.length &gt; 0) {
      await this._handleEntries(pelEntries, handler, stats);
    }

    // Tang 2: doc tin chua giao ("&gt;")
    const fresh = await this.redis.xreadgroup(
      'GROUP', this.group, consumer,
      'COUNT', count,
      'STREAMS', this.streamKey, '&gt;'
    );
    const freshEntries = fresh?.[0]?.[1] ?? [];
    if (freshEntries.length &gt; 0) {
      await this._handleEntries(freshEntries, handler, stats);
    }
    return stats;
  }

  async sweepAndRouteDlq(rescuer, minIdleMs = 100, maxDeliveries = 2) {
    const reclaimed = [];
    const movedToDlq = [];

    // Doc so lan giao tu XPENDING truoc khi XAUTOCLAIM (XAUTOCLAIM se tang delivery count them 1)
    const pendingRows = await this.redis.xpending(this.streamKey, this.group, '-', '+', 50);
    const deliveryMap = new Map(pendingRows.map((row) =&gt; [row[0], Number(row[3])]));

    const [, entries] = await this.redis.xautoclaim(
      this.streamKey, this.group, rescuer,
      minIdleMs, '0-0', 'COUNT', 50
    );

    for (const [id, fields] of entries) {
      const payload = fieldsToObj(fields);
      const deliveriesAfterClaim = (deliveryMap.get(id) ?? 0) + 1;
      if (deliveriesAfterClaim &gt; maxDeliveries) {
        await this.redis.xadd(
          this.dlqKey,
          'MAXLEN', '=', '1000',
          '*',
          'origId', id,
          'eventId', String(payload.eventId ?? ''),
          'roomId', String(payload.roomId ?? ''),
          'type', String(payload.type ?? ''),
          'deliveries', String(deliveriesAfterClaim),
          'reason', 'EXCEEDED_MAX_DELIVERIES'
        );
        await this.redis.xack(this.streamKey, this.group, id);
        movedToDlq.push(id);
      } else {
        reclaimed.push(id);
      }
    }

    return { reclaimed, movedToDlq };
  }
}</code></pre>
  <p><strong>Why these decisions:</strong> draining <code>'0'</code> before <code>'&gt;'</code> prevents abandoned messages after a worker restart; releasing the dedup key on exception lets legitimate retries execute while blocking duplicate deliveries of succeeded events; routing poison messages exceeding <code>maxDeliveries</code> to a DLQ + <code>XACK</code> stops one bad event from clogging the PEL forever.</p>

  <h4>6. <code>06-prod-ops.mjs</code> — Production config, live ACLs &amp; capacity advisor</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/06-prod-ops.mjs
// [Mo rong - M6/M7] Loi giai: Cau hinh Production, ACL it quyen nhat &amp; Chon kien truc (Chuong 9, 10, 11).

export function buildProductionConfig({ totalRedisBudgetMb = 2048, role = 'state' } = {}) {
  const safeMaxMemMb = Math.floor(totalRedisBudgetMb * 0.65);
  return {
    bind: '127.0.0.1 ::1',
    'protected-mode': 'yes',
    maxmemory: &#96;&#36;{safeMaxMemMb}mb&#96;,
    'maxmemory-policy': role === 'cache' ? 'volatile-lfu' : 'noeviction',
    appendonly: role === 'cache' ? 'no' : 'yes',
    appendfsync: 'everysec',
    'auto-aof-rewrite-percentage': '100',
    'auto-aof-rewrite-min-size': '64mb',
    'lazyfree-lazy-eviction': 'yes',
    'lazyfree-lazy-expire': 'yes',
    'lazyfree-lazy-server-del': 'yes',
    'slowlog-log-slower-than': '10000',
    'latency-monitor-threshold': '50',
    maxclients: '1000',
    timeout: '300',
    'tcp-keepalive': '60',
  };
}

function parseMb(val) {
  const m = String(val ?? '').trim().toLowerCase().match(/^(&#92;d+(?:&#92;.&#92;d+)?)&#92;s*(mb|gb)$/);
  if (!m) return null;
  return m[2] === 'gb' ? Number(m[1]) * 1024 : Number(m[1]);
}

export function auditProductionConfig(cfg, totalRedisBudgetMb = 2048, role = 'state') {
  const issues = [];
  if (!cfg.bind || String(cfg.bind).includes('0.0.0.0')) {
    issues.push('NETWORK: khong duoc bind 0.0.0.0 cong khai');
  }
  if (cfg['protected-mode'] !== 'yes') {
    issues.push('SECURITY: protected-mode phai bat yes');
  }
  const maxMb = parseMb(cfg.maxmemory);
  if (maxMb === null || maxMb &gt; totalRedisBudgetMb * 0.75) {
    issues.push('MEMORY: maxmemory vuot 75% ngan sach RAM (khong con du cho cho fork CoW)');
  }
  if (role === 'state' &amp;&amp; String(cfg['maxmemory-policy']).startsWith('allkeys-')) {
    issues.push('EVICTION: cam dung allkeys-* tren instance chua lock/stream (xoa nham trang thai)');
  }
  if (role === 'state' &amp;&amp; cfg.appendonly !== 'yes') {
    issues.push('PERSISTENCE: instance state can appendonly yes (appendfsync everysec)');
  }
  return { passed: issues.length === 0, issues };
}

export async function applyLeastPrivilegeAcls(adminRedis, creds) {
  // 1. Vai tro ung dung chinh: chi cham labflow:*, them +command|info cho supportsHexpire(), chan lenh nguy hiem va admin
  await adminRedis.acl(
    'SETUSER', 'labflow_app', 'on',
    &#96;&gt;&#36;{creds.appPass}&#96;,
    '~labflow:*',
    '+@read', '+@write', '+@scripting', '+command|info',
    '-@dangerous', '-@admin'
  );
  // 2. Vai tro worker stream: chi cham stream + dedup, them +unlink de go khoa dedup khi loi
  await adminRedis.acl(
    'SETUSER', 'labflow_worker', 'on',
    &#96;&gt;&#36;{creds.workerPass}&#96;,
    '~labflow:stream:*', '~labflow:dedup:*',
    '+@stream', '+@string', '+unlink',
    '-@dangerous', '-@admin'
  );
  // 3. Vai tro giam sat chi doc (observability / exporter)
  await adminRedis.acl(
    'SETUSER', 'labflow_monitor', 'on',
    &#96;&gt;&#36;{creds.monitorPass}&#96;,
    '-@all',
    '+ping', '+info', '+slowlog|get', '+slowlog|len',
    '+latency|latest', '+latency|doctor', '+client|list'
  );
  // 4. Tat han user default de chan ket noi an danh
  await adminRedis.acl('SETUSER', 'default', 'off');
}

export function adviseArchitecture({ opsPerSec, datasetGb, nodeRamGb, needsHa }) {
  const safeRamGb = Number((nodeRamGb * 0.65).toFixed(2));
  if (datasetGb &gt; safeRamGb || opsPerSec &gt; 80000) {
    return {
      architecture: 'cluster',
      safeRamGb,
      reason: &#96;Du lieu (&#36;{datasetGb} GB) vuot tran RAM an toan 65% (&#36;{safeRamGb} GB) hoac tai (&#36;{opsPerSec} ops/s) vuot 1 nut&#96;,
    };
  }
  if (needsHa) {
    return {
      architecture: 'sentinel',
      safeRamGb,
      reason: &#96;Du lieu gon trong 1 nut (&#36;{datasetGb}/&#36;{safeRamGb} GB) nhung can chuyen du phong tu dong (Sentinel + 3 nut)&#96;,
    };
  }
  return {
    architecture: 'standalone',
    safeRamGb,
    reason: &#96;1 nut thua suc (&#36;{opsPerSec} ops/s &lt;&lt; 100k, &#36;{datasetGb}/&#36;{safeRamGb} GB); do truoc khi mo rong&#96;,
  };
}</code></pre>
  <p><strong>Why these decisions:</strong> capping <code>maxmemory</code> at 65% of Redis RAM budget leaves headroom for Linux <code>fork</code> Copy-on-Write; separating <code>noeviction</code>+AOF (state) from <code>volatile-lfu</code> (cache) protects locks and streams from eviction; disabling <code>default</code> and scoping 3 ACL roles enforces least privilege; sizing before clustering prevents unnecessary operational complexity.</p>

  <h4>7. <code>07-triage-runbook.mjs</code> &amp; <code>08-ops-report.mjs</code> — 5-minute triage &amp; ops report</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/07-triage-runbook.mjs
// [Mo rong - M8] Loi giai: So tay chan doan su co 5 phut + hieu commandstats + 7 hinh dang hong hoc (Chuong 1, 12).

export function parseInfo(raw) {
  const out = {};
  for (const line of String(raw).split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

export function classifyWriteError(errMsg) {
  const m = String(errMsg ?? '');
  if (/&#92;bOOM&#92;b/i.test(m)) return 'OOM';
  if (/&#92;bMISCONF&#92;b/i.test(m)) return 'MISCONF';
  if (/&#92;bNOREPLICAS&#92;b/i.test(m)) return 'NOREPLICAS';
  if (/&#92;bREADONLY&#92;b/i.test(m)) return 'READONLY';
  if (/&#92;bNOPERM&#92;b/i.test(m)) return 'NOPERM';
  return 'OTHER';
}

function parseCommandStats(raw) {
  const map = new Map();
  for (const line of String(raw).split('&#92;n')) {
    const m = line.trim().match(/^cmdstat_([^:]+):calls=(&#92;d+),usec=(&#92;d+)/);
    if (m) map.set(m[1], { calls: Number(m[2]), usec: Number(m[3]) });
  }
  return map;
}

export function diffCommandStats(beforeRaw, afterRaw) {
  const b = parseCommandStats(beforeRaw);
  const a = parseCommandStats(afterRaw);
  const diff = [];
  for (const [cmd, cur] of a.entries()) {
    const prev = b.get(cmd) ?? { calls: 0, usec: 0 };
    const deltaCalls = cur.calls - prev.calls;
    const deltaUsec = cur.usec - prev.usec;
    if (deltaCalls &gt; 0) diff.push({ cmd, deltaCalls, deltaUsec });
  }
  return diff.sort((x, y) =&gt; y.deltaUsec - x.deltaUsec);
}

export async function runFiveMinuteTriage(redis) {
  const ping = await redis.ping();
  const [memRaw, cliRaw, persRaw, slowlog, latencyEvents, clientListRaw] = await Promise.all([
    redis.info('memory'),
    redis.info('clients'),
    redis.info('persistence'),
    redis.call('SLOWLOG', 'GET', 10),
    redis.call('LATENCY', 'LATEST'),
    redis.call('CLIENT', 'LIST'),
  ]);

  const memory = parseInfo(memRaw);
  const clients = parseInfo(cliRaw);
  const persistence = parseInfo(persRaw);

  let unnamedClients = 0;
  for (const line of String(clientListRaw).split('&#92;n')) {
    if (!line.trim()) continue;
    const nameMatch = line.match(/&#92;bname=(&#92;S*)/);
    if (!nameMatch || nameMatch[1] === '') unnamedClients++;
  }

  let writeProbe = { ok: true, category: 'OK', message: '' };
  try {
    await redis.set('labflow:triage:probe', '1', 'EX', 5);
  } catch (e) {
    writeProbe = { ok: false, category: classifyWriteError(e.message), message: e.message };
  }

  return {
    ping,
    memory: {
      usedBytes: Number(memory.used_memory ?? 0),
      maxBytes: Number(memory.maxmemory ?? 0),
      fragRatio: Number(memory.mem_fragmentation_ratio ?? 1),
      policy: memory.maxmemory_policy ?? 'unknown',
    },
    clients: {
      connected: Number(clients.connected_clients ?? 0),
      blocked: Number(clients.blocked_clients ?? 0),
    },
    persistence: {
      latestForkUsec: Number(persistence.latest_fork_usec ?? 0),
      rdbOk: persistence.rdb_last_bgsave_status === 'ok',
    },
    slowlogCount: Array.isArray(slowlog) ? slowlog.length : 0,
    slowlogTop: (slowlog ?? []).slice(0, 3).map((e) =&gt; ({
      id: e[0],
      durationUsec: e[2],
      cmd: Array.isArray(e[3]) ? e[3][0] : String(e[3]),
    })),
    latencyEvents: (latencyEvents ?? []).map((e) =&gt; ({
      event: e[0],
      latestMs: Number(e[2]),
      maxMs: Number(e[3]),
    })),
    unnamedClients,
    writeProbe,
  };
}

export function classifyFailureShapes(triage, appMetrics = {}) {
  const shapes = [];
  if (triage.slowlogCount &gt; 0 || triage.latencyEvents.length &gt; 0) shapes.push('blocking_command');
  const memPct = triage.memory.maxBytes &gt; 0 ? triage.memory.usedBytes / triage.memory.maxBytes : 0;
  if (triage.writeProbe?.category === 'OOM' || memPct &gt;= 0.9) shapes.push('memory_wall');
  if (triage.unnamedClients &gt;= 3 || triage.clients.connected &gt; 500) shapes.push('connection_leak');
  if ((triage.persistence?.latestForkUsec ?? 0) &gt; 50000) shapes.push('fork_stall');
  // 3 hinh dang "Redis xanh nhung app hong" (Chuong 12.2)
  if ((appMetrics.cacheMissRate ?? 0) &gt; 0.7 &amp;&amp; appMetrics.dbQpsSpike) shapes.push('app_stampede');
  if (appMetrics.staleReadReports &gt; 0) shapes.push('app_stale_cache');
  if ((appMetrics.pendingOldSec ?? 0) &gt; 30) shapes.push('app_dead_worker');
  return shapes;
}</code></pre>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/08-ops-report.mjs
// In bao cao van hanh thuc te: cau hinh redis-prod.conf, kiem chung ACL va so tay chan doan 5 phut.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { buildProductionConfig, adviseArchitecture } from './06-prod-ops.mjs';
import { runFiveMinuteTriage, diffCommandStats, classifyFailureShapes } from './07-triage-runbook.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

async function main() {
  console.log('--- 1. Generated redis-prod.conf (state instance, 2048 MB budget on 6 GB VPS) ---');
  const cfg = buildProductionConfig({ totalRedisBudgetMb: 2048, role: 'state' });
  for (const [k, v] of Object.entries(cfg)) console.log(&#96;&#36;{k} &#36;{v}&#96;);

  console.log('&#92;n--- 2. Capacity &amp; Architecture Advisor (Chapter 11) ---');
  for (const sc of [
    { name: 'LabFlow MVP (1 VPS 6 GB)', opsPerSec: 3500, datasetGb: 0.8, nodeRamGb: 6, needsHa: false },
    { name: 'LabFlow HA (campus-wide)', opsPerSec: 12000, datasetGb: 2.0, nodeRamGb: 6, needsHa: true },
    { name: 'Multi-campus 30 GB dataset', opsPerSec: 15000, datasetGb: 30, nodeRamGb: 32, needsHa: true },
  ]) {
    const rec = adviseArchitecture(sc);
    console.log(&#96;&#36;{sc.name} =&gt; &#36;{rec.architecture} (safeRam=&#36;{rec.safeRamGb} GB)&#96;);
  }

  console.log('&#92;n--- 3. Live 5-Minute Triage &amp; INFO commandstats Diff (Chapter 12) ---');
  const srv = await batRedisTam(19124, [
    '--maxmemory', '3mb',
    '--maxmemory-policy', 'noeviction',
    '--slowlog-log-slower-than', '5000',
    '--latency-monitor-threshold', '5',
  ]);
  try {
    const ops = new Redis({ host: '127.0.0.1', port: srv.port, connectionName: 'ops-runbook' });
    const s1 = await ops.info('commandstats');
    await ops.set('labflow:session:demo', 'PRIVATE_COOKIE_DO_NOT_LOG', 'EX', 60);
    for (let i = 0; i &lt; 10; i++) await ops.get('labflow:session:demo');
    const s2 = await ops.info('commandstats');
    const topCmds = diffCommandStats(s1, s2).slice(0, 3);

    await ops.eval('local t = tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000); while (tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000)) - t &lt; 20 do end; return 1', 0);
    const chunk = 'Z'.repeat(32768);
    for (let i = 0; i &lt; 120; i++) {
      try { await ops.set(&#96;labflow:oom:&#36;{i}&#96;, chunk); } catch { break; }
    }

    const triage = await runFiveMinuteTriage(ops);
    const shapes = classifyFailureShapes(triage, { cacheMissRate: 0.85, dbQpsSpike: true, pendingOldSec: 0 });
    console.log(&#96;PING=&#36;{triage.ping} | writeProbe=&#36;{triage.writeProbe.category} | policy=&#36;{triage.memory.policy}&#96;);
    console.log(&#96;SLOWLOG entries=&#36;{triage.slowlogCount} (top=&#36;{triage.slowlogTop[0]?.cmd ?? 'none'}) | LATENCY events=&#36;{triage.latencyEvents.length}&#96;);
    console.log(&#96;Top commandstats delta: &#36;{topCmds.map((c) =&gt; &#96;&#36;{c.cmd}:&#36;{c.deltaCalls}calls&#96;).join(', ')}&#96;);
    console.log(&#96;Classified shapes: [&#36;{shapes.join(', ')}]&#96;);
    await ops.quit();
  } finally {
    await srv.tat();
  }
}

main().catch((e) =&gt; { console.error(e); process.exit(1); });</code></pre>

  <p><strong>Real output of <code>node chay/rd-du-an-cuoi-khoa/giai/08-ops-report.mjs</code> (measured on macOS arm64, Node v26.8.1, Redis 8.2.2):</strong></p>
  <div class="out">--- 1. Generated redis-prod.conf (state instance, 2048 MB budget on 6 GB VPS) ---
bind 127.0.0.1 ::1
protected-mode yes
maxmemory 1331mb
maxmemory-policy noeviction
appendonly yes
appendfsync everysec
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
lazyfree-lazy-eviction yes
lazyfree-lazy-expire yes
lazyfree-lazy-server-del yes
slowlog-log-slower-than 10000
latency-monitor-threshold 50
maxclients 1000
timeout 300
tcp-keepalive 60

--- 2. Capacity &amp; Architecture Advisor (Chapter 11) ---
LabFlow MVP (1 VPS 6 GB) =&gt; standalone (safeRam=3.9 GB)
LabFlow HA (campus-wide) =&gt; sentinel (safeRam=3.9 GB)
Multi-campus 30 GB dataset =&gt; cluster (safeRam=20.8 GB)

--- 3. Live 5-Minute Triage &amp; INFO commandstats Diff (Chapter 12) ---
PING=PONG | writeProbe=OOM | policy=noeviction
SLOWLOG entries=1 (top=eval) | LATENCY events=1
Top commandstats delta: info:1calls, set:1calls, get:10calls
Classified shapes: [blocking_command, memory_wall, app_stampede]</div>
  <p>Notice that <code>PRIVATE_COOKIE_DO_NOT_LOG</code> never appears in the <code>INFO commandstats</code> diff (unlike <code>MONITOR</code>), while <code>SLOWLOG</code>, <code>LATENCY</code>, <code>writeProbe=OOM</code>, and <code>classifyFailureShapes</code> immediately pinpoint the exact faults without touching restart.</p>

  <h4>8. <code>debug-challenges.mjs</code> — Fixes for Optional Debugging Challenges</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/debug-challenges.mjs
// [Tuy chon — Loi giai bat loi] Da sua ca 2 loi: Lua nguyen tu cho Debug-A va fallback '0' cho Debug-B.
import crypto from 'node:crypto';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { MockLabDb } from './db-mock.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 20s'); process.exit(1); }, 20000).unref();

const ALLOW_LUA = &#96;
redis.call("ZREMRANGEBYSCORE", KEYS[1], "-inf", tonumber(ARGV[1]) - tonumber(ARGV[2]))
if redis.call("ZCARD", KEYS[1]) &gt;= tonumber(ARGV[3]) then return 0 end
redis.call("ZADD", KEYS[1], tonumber(ARGV[1]), ARGV[4])
redis.call("PEXPIRE", KEYS[1], tonumber(ARGV[2]))
return 1
&#96;;

export class FixedLoginRateLimiter {
  constructor(redis, { windowMs = 30000, limit = 3 } = {}) {
    this.redis = redis;
    this.windowMs = windowMs;
    this.limit = limit;
  }

  async allow(email) {
    const now = Date.now();
    const ok = await this.redis.eval(
      ALLOW_LUA, 1, &#96;labflow:dbg:rl:&#36;{email}&#96;,
      String(now), String(this.windowMs), String(this.limit), &#96;&#36;{now}:&#36;{crypto.randomUUID()}&#96;
    );
    return Number(ok) === 1;
  }
}

export class FixedVersionedCache {
  constructor(redis, db) {
    this.redis = redis;
    this.db = db;
    this.verKey = 'labflow:dbg:rooms:ver';
  }

  async getRoomList(building) {
    const ver = (await this.redis.get(this.verKey)) ?? '0';
    const key = &#96;labflow:dbg:rooms:v:&#36;{ver}:&#36;{building}&#96;;
    const cached = await this.redis.get(key);
    if (cached !== null) return JSON.parse(cached);
    const rows = await this.db.listRooms(building);
    await this.redis.set(key, JSON.stringify(rows), 'EX', 60);
    return rows;
  }

  async updateRoom(id, patch) {
    const updated = await this.db.updateRoom(id, patch);
    await this.redis.incr(this.verKey);
    return updated;
  }
}

async function main() {
  console.log('=== LabFlow Optional Debugging Challenges ===');
  const srv = await batRedisTam(19125);
  let passed = 0;
  try {
    const redis = new Redis({ host: '127.0.0.1', port: srv.port, connectionName: 'debug-challenges' });
    try {
      const rl = new FixedLoginRateLimiter(redis, { windowMs: 30000, limit: 3 });
      const resA = await Promise.all(Array.from({ length: 20 }, () =&gt; rl.allow('sv@fpt.edu.vn')));
      const allowedA = resA.filter(Boolean).length;
      const okA = allowedA === 3;
      if (okA) passed++;
      console.log(&#96;[&#36;{okA ? 'PASS' : 'FAIL'}] Debug-A Non-atomic ZCARD+ZADD race -- allowed=&#36;{allowedA}/3 (expected 3)&#96;);

      const cache = new FixedVersionedCache(redis, new MockLabDb(1));
      await cache.getRoomList('A');
      await cache.updateRoom('A101', { seats: 35 });
      const after = await cache.getRoomList('A');
      const seats = after.find((r) =&gt; r.id === 'A101')?.seats;
      const okB = seats === 35;
      if (okB) passed++;
      console.log(&#96;[&#36;{okB ? 'PASS' : 'FAIL'}] Debug-B Version default '1' stale trap -- seatsAfterUpdate=&#36;{seats} (expected 35)&#96;);
    } finally {
      await redis.quit();
    }
  } finally {
    await srv.tat();
  }
  console.log(&#96;=== SUMMARY: &#36;{passed}/2 PASSED ===&#96;);
  process.exit(passed === 2 ? 0 : 1);
}

main().catch((e) =&gt; { console.error(e); process.exit(1); });</code></pre>
  <p><strong>Real output after fixing both bugs (<code>node chay/rd-du-an-cuoi-khoa/giai/debug-challenges.mjs</code>):</strong></p>
  <div class="out">=== LabFlow Optional Debugging Challenges ===
[PASS] Debug-A Non-atomic ZCARD+ZADD race -- allowed=3/3 (expected 3)
[PASS] Debug-B Version default '1' stale trap -- seatsAfterUpdate=35 (expected 35)
=== SUMMARY: 2/2 PASSED ===</div>
</details>

<h3>🎤 Defence questions</h3>
<p>Prepare to answer these 10 committee / OJT interview questions concisely without looking at your code:</p>
<ol>
  <li><strong>Why did we use a versioned key (<code>INCR labflow:rooms:list:ver</code>) instead of <code>SCAN</code> + <code>UNLINK</code> for room-list invalidation?</strong><br><em>Model answer:</em> A building update can invalidate dozens of filter/page cache keys at once. Bumping one integer version key invalidates the entire group in <code>O(1)</code> with zero scan latency, while orphaned old-version keys expire naturally via their TTL.</li>
  <li><strong>Why must <code>updateRoom</code> write to PostgreSQL BEFORE invalidating Redis, rather than deleting Redis first?</strong><br><em>Model answer:</em> Deleting Redis first opens a wide window where a concurrent reader misses Redis, reads the old row from PostgreSQL before the commit finishes, and caches stale data until TTL expires. Writing DB first then deleting Redis is idempotent and shrinks the race window dramatically, with TTL as a safety net.</li>
  <li><strong>Why does TTL jitter alone fail to stop a hot-key cache stampede?</strong><br><em>Model answer:</em> Jitter spreads out expiry times across <em>many</em> keys so they do not expire simultaneously, but a single hot key still expires at one instant. When 25 requests hit that single expired key together, only single-flight locking, XFetch, or stale-while-revalidate prevents all 25 from hitting PostgreSQL.</li>
  <li><strong>What happens if we implement login rate limiting with <code>ZCARD</code> + <code>ZADD</code> in Node.js instead of a Lua script?</strong><br><em>Model answer:</em> Because Node awaits each round trip, 20 concurrent requests can all observe <code>ZCARD = 0</code> before any of them calls <code>ZADD</code>, letting all 20 pass a 3-attempt limit. A Lua script runs atomically on Redis's single thread, making the check-and-record indivisible.</li>
  <li><strong>A student holds a room lock with a 15-second TTL, then their Node worker freezes for 20 seconds (GC pause or network stall). Another student legitimately acquires the hold. How does LabFlow prevent double booking?</strong><br><em>Model answer:</em> A TTL lock is only a lease for efficiency, never a correctness guarantee by itself. LabFlow pairs every hold with a monotonically increasing fencing token (<code>INCR</code>), and PostgreSQL rejects any booking whose fencing token is not strictly greater than the highest token already confirmed for that slot.</li>
  <li><strong>Why did we choose Redis Streams + Consumer Groups over Redis Pub/Sub for booking confirmation notifications?</strong><br><em>Model answer:</em> Pub/Sub is fire-and-forget (at-most-once): if the notification worker restarts during a deploy, every event published during those seconds disappears forever. Streams persist events in a bounded log, track unacknowledged work in the PEL, allow <code>XAUTOCLAIM</code> recovery after worker crashes, and support DLQ routing for poison messages.</li>
  <li><strong>Why is Redis Streams delivery "at-least-once", and what did you change in the worker because of it?</strong><br><em>Model answer:</em> If a worker sends the email and crashes right before calling <code>XACK</code>, another worker reclaims and re-delivers the same entry. Therefore the handler must be idempotent — we use a 2-state dedup key: <code>SET labflow:dedup:&lt;eventId&gt; 'processing' PX &lt;shortTtl&gt; NX</code> before running the handler, promote it to <code>'done'</code> (<code>EX 3600</code>) after success before <code>XACK</code>, and <code>UNLINK</code> on thrown errors. That way a <code>kill -9</code>/OOM crash mid-handler lets the short <code>'processing'</code> lease expire so <code>XAUTOCLAIM</code> rescues and runs the job, while duplicates of <code>'done'</code> events are safely skipped (for the tiny window right between side effect and <code>SET 'done'</code>, make the downstream receiver idempotent too).</li>
  <li><strong>LabFlow runs on a single 6 GB RAM VPS shared with Next.js, Express, and PostgreSQL. You allocate 2 GB to Redis. Why did we set <code>maxmemory 1331mb</code> (~65%) instead of <code>2048mb</code>?</strong><br><em>Model answer:</em> Both RDB snapshots (<code>BGSAVE</code>) and AOF rewrites (<code>BGREWRITEAOF</code>) call OS <code>fork()</code>. While the child writes to disk, any parent write triggers Copy-on-Write page duplication in RAM. Filling 100% of the budget leaves zero CoW headroom, causing the Linux OOM killer to terminate Redis (<code>exit 137</code>).</li>
  <li><strong>Your teammate proposes putting LabFlow on a 6-node Redis Cluster before launch "for scalability". How do you respond using Chapter 11?</strong><br><em>Model answer:</em> Measure before scaling. A single Redis node handles ~100k+ ops/s, and LabFlow's 0.8–2 GB dataset fits easily inside one 6 GB VPS (3.9 GB safe RAM at 65%). Cluster breaks multi-key operations across hash slots (<code>CROSSSLOT</code>) — including Lua scripts touching multiple keys without hash tags — and adds operational overhead. Start standalone (or Sentinel if automatic HA failover is required) and only move to Cluster when RAM or CPU truly exceeds one node.</li>
  <li><strong>At 2:00 AM LabFlow alerts that bookings are failing. A junior teammate says "Let's restart Redis container first." Why do you stop them, and what do you run instead?</strong><br><em>Model answer:</em> Restarting wipes <code>SLOWLOG</code>, <code>LATENCY</code> history, <code>CLIENT LIST</code>, and <code>INFO</code> counters, destroying all forensic evidence while leaving the root cause intact so the outage returns minutes later. Instead, run the 5-minute triage block first (<code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, <code>LATENCY LATEST</code>, <code>CLIENT LIST</code>, write-probe classification, and 2-snapshot <code>INFO commandstats</code> diff — never <code>MONITOR</code>) to classify which of the 7 failure shapes is happening.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Single-flight</span><span class="v">Coordinating concurrent cache misses with a short-lived lock so only one caller queries PostgreSQL while others wait briefly.</span></div>
  <div class="kv"><span class="k">Negative caching</span><span class="v">Caching a sentinel value (<code>__NULL__</code>) with a short TTL for nonexistent IDs to stop cache penetration attacks.</span></div>
  <div class="kv"><span class="k">Fencing token</span><span class="v">A strictly increasing number issued with every lock/hold and validated by the database to reject writes from paused stale holders.</span></div>
  <div class="kv"><span class="k">Sliding Window Log</span><span class="v">An exact rate-limiting algorithm storing request timestamps in a Sorted Set, executed atomically via Lua.</span></div>
  <div class="kv"><span class="k">PEL (Pending Entries List)</span><span class="v">The per-group list of Redis Stream entries delivered to consumers but not yet acknowledged with <code>XACK</code>.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue (DLQ)</span><span class="v">A separate stream where poison messages exceeding retry limits are parked after <code>XACK</code> so they cannot block healthy work.</span></div>
  <div class="kv"><span class="k">Least-privilege ACL</span><span class="v">Redis access rules granting each service only the exact commands and key prefixes it needs, with <code>default</code> disabled.</span></div>
  <div class="kv"><span class="k">Five-minute triage</span><span class="v">Collecting <code>PING</code>, <code>INFO</code>, <code>SLOWLOG</code>, <code>LATENCY</code>, <code>CLIENT LIST</code>, and write-probe evidence before ever touching restart.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>One thread governs everything:</strong> single-threaded execution gives you free command atomicity and Lua critical sections, while making every blocking <code>O(N)</code> command an outage risk.</li>
  <li><strong>Correctness lives in your design:</strong> Redis has no rollbacks, no schemas, and no automatic lock safety — versioned invalidation, DB-first writes, fencing tokens, and idempotent Stream consumers are guardrails you build deliberately.</li>
  <li><strong>Discipline beats firefighting:</strong> prefix every key, put a TTL on ephemeral keys, cap every Sorted Set and Stream at write time, reserve 35% RAM for <code>fork</code> CoW, separate cache eviction from state persistence, and disable <code>default</code> with least-privilege ACLs.</li>
  <li><strong>Measure before scaling, diagnose before restarting:</strong> one node carries far more than most teams guess, and every 2 AM incident leaves a clear signature across <code>INFO</code>, <code>SLOWLOG</code>, <code>LATENCY</code>, and app-side metrics.</li>
  <li><strong>Related courses to continue your stack:</strong> pair this project with <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 Cache-aside</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Redis production operations</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Observability 11.1 First five minutes</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 Stale cache</a>, <a href="/courses/postgresql">PostgreSQL</a>, and <a href="/courses/docker">Docker</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Command Reference</span><span class="lc-sub">Verify exact command syntax, time complexity O(N), ACL categories, and version availability (such as Redis 7.4 HEXPIRE).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types Guide</span><span class="lc-sub">Official reference for Strings, Hashes, Sorted Sets, HyperLogLog, and Streams used across LabFlow Live.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/interact/programmability/eval-intro/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Lua Programmability &amp; Atomicity</span><span class="lc-sub">Best practices for KEYS/ARGV separation, type conversions, and atomic scripts for rate limiting and room holds.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">ioredis — Official Node.js Client</span><span class="lc-sub">Documentation for pipelines, Lua eval, ACL authentication, enableReadyCheck, and fail-fast connection timeouts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Dự án cuối khoá (PE &amp; Đồ án) · Chương 1–12 · LabFlow Live</span>
<h2>LabFlow Live: thiết kế, xây dựng, làm cứng và chẩn đoán trọn lớp Redis production</h2>
<p class="lead">Đề dự án cuối khoá này kết hợp hai thể thức — <strong>đề thi thực hành PE 3 giờ</strong> và <strong>bản mở rộng đồ án 1–2 tuần</strong> — phủ trọn 12 chương khoá Redis. Bạn tự tay xây lớp Redis hoàn chỉnh cho <strong>LabFlow</strong>: bộ đệm danh sách phòng có vô hiệu hoá chuẩn và chống giẫm đạp, giới hạn tần suất đăng nhập nguyên tử bằng Lua, giữ chỗ phòng có TTL kèm mã hàng rào, bảng xếp hạng Sorted Set có trần, phân tích HyperLogLog cùng <code>HEXPIRE</code>, hàng đợi thông báo bằng Stream + consumer group + <code>XAUTOCLAIM</code> + DLQ, cấu hình production + ACL ít quyền nhất, và sổ tay chẩn đoán 5 phút — tất cả kiểm chứng bằng bộ kiểm thử nghiệm thu chạy thật trên Redis.</p>

<h3>🎬 Bối cảnh</h3>
<p>Bạn đã học xong Chương 1 tới Chương 12 và hoàn thành từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> tới <a href="/courses/redis/learn?lessonSlug=rd-lab-12">Lab 12</a>. Giờ là tuần bảo vệ đồ án SWP391 <strong>LabFlow</strong> (nền tảng đặt phòng lab, mượn thiết bị và thu dữ liệu IoT của trường) đồng thời là bài kiểm tra năng lực backend trước kỳ OJT tại FPT Software. LabFlow chạy trên đúng kiến trúc VPS đơn của <code>cuongthai.com</code>: <strong>Cloudflare &rarr; nginx &rarr; Docker Compose trên MỘT VPS 6 GB RAM</strong> (frontend Next.js, backend Express + TypeScript, PostgreSQL qua Prisma, Redis, ảnh/video trên Cloudflare R2).</p>
<p>Thứ Hai tới lúc 08:00, 1.200 sinh viên sẽ mở LabFlow cùng lúc để đặt ca phòng lab IoT và Robotics cho buổi chấm cuối kỳ. Bản thử nghiệm kỳ trước sập chỉ sau 90 giây vì bốn sự cố nổ đồng thời: PostgreSQL quá tải do truy vấn danh sách phòng lặp lại và cú giẫm đạp bộ đệm (cache stampede), một script dò mật khẩu bắn liên tục vào <code>/api/auth/login</code>, hai sinh viên đặt trùng đúng một ca phòng Robotics Arena vì lỗi đua kiểm-rồi-ghi, và tới 2 giờ sáng không ai biết vì sao Redis từ chối lệnh ghi trước khi có người bấm <code>restart</code> làm bay sạch bằng chứng.</p>
<p>Hãy nhớ lại hai bài học sự cố thật từ <code>cuongthai.com</code>: thứ nhất, khi chạy build song song trên VPS 6 GB, hệ điều hành từng giết container vì hết RAM với mã <code>exit 137</code> (đúng lý do <code>maxmemory</code> của Redis phải chừa ~35% RAM cho <code>fork</code> sao-chép-khi-ghi); thứ hai, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho model hỏng trước khi kiểm tra phát hiện có phép đo khác chạy chồng tạo tải. Nhiệm vụ của bạn trong <strong>LabFlow Live</strong> là giao một lớp Redis chuẩn production vượt qua trọn bộ kiểm thử nghiệm thu tự động và trả lời vững 10 câu hỏi bảo vệ.</p>

<div class="note-ct">
  <p><strong>Liên tưởng đời thường kết nối cả 12 chương khoá học:</strong></p>
  <ul>
    <li><strong>Redis = tủ lạnh nhỏ đặt cạnh bếp:</strong> lấy nguyên liệu cực nhanh (RAM), ngăn chứa có hạn, và nếu mất điện mà không lưu đĩa thì đồ bên trong mất sạch.</li>
    <li><strong>TTL (Time To Live — thời gian sống) = hạn sử dụng in trên hộp:</strong> khoá không có TTL hay lý do ghi ra giấy là hộp đồ thừa để mãi tới khi tràn tủ.</li>
    <li><strong>Lua script = một đầu bếp làm trọn món từ đầu tới cuối:</strong> vì Redis chạy một luồng, không ai chen ngang được giữa chừng — đóng kín mọi lỗi đua đọc-rồi-ghi.</li>
    <li><strong>Fencing token (mã hàng rào) = số thứ tự phiếu gọi món in tăng dần:</strong> dù khách cũ ngủ gật cầm phiếu hết hạn quay lại quầy, bếp vẫn từ chối mọi số nhỏ hơn số mới nhất đã phục vụ.</li>
    <li><strong>Sorted Set = bảng xếp hạng dán tường; Stream = sổ giao ca có ghi chép</strong> (khác hẳn Pub/Sub giống loa phát thanh — ai ra ngoài lúc phát thì lỡ tin vĩnh viễn).</li>
    <li><strong>Eviction (đẩy khoá khi đầy) = dọn tủ lạnh khi chật:</strong> nếu để chung cache với khoá giữ chỗ trong cùng tủ rồi bật <code>allkeys-lru</code>, lúc dọn tủ Redis sẽ vứt nhầm phiếu giữ chỗ và hàng đợi thông báo đang chờ.</li>
  </ul>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Biên mạng &amp; Proxy</span><span class="lz-v">Cloudflare (DNS/proxy, cắt request quá ~100–125 giây) &rarr; nginx &rarr; API Express + Node.js trên một VPS 6 GB RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Lõi PE (M1–M3)</span><span class="lz-v">Cache danh sách phòng (khoá có phiên bản + một-lượt-duy-nhất + dấu hiệu rỗng + suy giảm an toàn), rate limit đăng nhập nguyên tử bằng Lua (email + IP), và giữ chỗ phòng TTL bằng Lua kèm mã hàng rào.</span></div>
  <div class="lz-layer"><span class="lz-k">Phân tích &amp; Bất đồng bộ (M4–M5)</span><span class="lz-v">Bảng xếp hạng Sorted Set có trần, đếm khách duy nhất HyperLogLog nhiều ngày, Hash <code>HEXPIRE</code> (Redis 7.4+), và nhóm tiêu thụ Stream hai tầng có chống trùng, <code>XAUTOCLAIM</code> và DLQ.</span></div>
  <div class="lz-layer"><span class="lz-k">Vận hành &amp; Chẩn đoán (M6–M8)</span><span class="lz-v">Cấu hình <code>redis-prod.conf</code> (65% <code>maxmemory</code>, <code>noeviction</code> vs <code>volatile-lfu</code>, AOF <code>everysec</code>), ACL ít quyền nhất (tắt <code>default</code>), tư vấn kiến trúc Chương 11, và sổ tay phân loại 5 phút.</span></div>
  <div class="lz-layer"><span class="lz-k">Nguồn chân lý</span><span class="lz-v">PostgreSQL (mô phỏng bằng <code>MockLabDb</code> trong kiểm thử) — luôn ghi TRƯỚC khi xoá bộ đệm, và luôn kiểm mã hàng rào khi chốt đặt phòng.</span></div>
</div>

<h3>📋 Đặc tả yêu cầu</h3>
<p>Mỗi yêu cầu chức năng đều gắn số chương tương ứng để bạn biết ngay cần ôn lại bài nào khi vướng:</p>

<table>
  <thead>
    <tr>
      <th>Mã &amp; Hạng mục</th>
      <th>Yêu cầu chi tiết</th>
      <th>Chương cần ôn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>F1 (Lõi PE)</strong></td>
      <td><strong>Cache danh sách &amp; chi tiết phòng:</strong> cài <code>RoomCacheService</code> dùng khoá có phiên bản (<code>labflow:rooms:list:v:&lt;ver&gt;:&lt;building&gt;</code>, mặc định phiên bản <code>'0'</code>), rắc nhiễu TTL hướng lên (+0–20%), khoá một-lượt-duy-nhất (single-flight: <code>SET NX PX</code> + chờ có trần + Lua nhả khoá an toàn) kéo 25 lần trượt đồng thời xuống đúng 1 lượt đọc DB, đệm dấu hiệu rỗng (<code>__NULL__</code>, TTL 30 giây) chống xuyên thủng, ghi DB TRƯỚC rồi pipeline <code>UNLINK</code> + <code>INCR</code>, và bọc <code>try/catch</code> suy giảm an toàn (fail-open) về DB khi Redis chết.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Ch 1.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Ch 2.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Ch 2.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Ch 6.1–6.5</a></td>
    </tr>
    <tr>
      <td><strong>F2 (Lõi PE)</strong></td>
      <td><strong>Giới hạn tần suất đăng nhập nguyên tử:</strong> cài <code>LoginRateLimiter</code> bằng đúng 1 script Lua cửa sổ trượt (Sliding Window Log: <code>ZREMRANGEBYSCORE</code> &rarr; <code>ZCARD</code> &rarr; <code>ZADD</code> &rarr; <code>PEXPIRE</code>) chặn đồng thời theo email (tối đa 3/cửa sổ) và theo IP (tối đa 5/cửa sổ), trả rõ <code>blockedBy</code> cùng <code>retryAfterMs</code>, không lọt request dưới 20 lượt song song và không bao giờ để khoá thiếu TTL.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Ch 3.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Ch 7.3</a></td>
    </tr>
    <tr>
      <td><strong>F3 (Lõi PE)</strong></td>
      <td><strong>Giữ chỗ phòng có TTL bằng Lua + mã hàng rào:</strong> cài <code>RoomHoldService</code> lưu phiếu giữ chỗ trong Hash (<code>labflow:hold:&lt;roomId&gt;:&lt;slot&gt;</code>) tạo nguyên tử trong Lua cùng bộ đếm mã hàng rào đơn điệu tăng (<code>labflow:fence:&lt;roomId&gt;:&lt;slot&gt;</code>) và <code>PEXPIRE</code>. Cả <code>extendHold</code> lẫn <code>releaseHold</code> phải kiểm token chủ sở hữu bằng Lua (cấm <code>DEL</code> trơn). <code>confirmHold</code> xác minh phiếu giữ chỗ rồi truyền <code>fencingToken</code> xuống PostgreSQL để chặn người giữ chỗ cũ bị tạm dừng ghi đè sau khi hết TTL.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Ch 2.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Ch 5.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Ch 7.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Ch 7.5</a></td>
    </tr>
    <tr>
      <td><strong>F4 (Mở rộng)</strong></td>
      <td><strong>Bảng xếp hạng có trần, HyperLogLog &amp; Hash <code>HEXPIRE</code>:</strong> cài <code>LabAnalyticsService</code> dùng <code>ZINCRBY</code> + <code>ZREMRANGEBYRANK</code> chặn trần ngay lúc ghi, <code>ZRANGE ... REV WITHSCORES</code> + <code>ZREVRANK</code>, đếm khách xem phòng duy nhất theo ngày/nhiều ngày bằng <code>PFADD</code>/<code>PFCOUNT</code>/<code>PFMERGE</code> (có <code>EXPIRE NX</code> + dọn khoá tạm), và bộ đếm trường trực tiếp bằng <code>HEXPIRE</code> của Redis 7.4+ kèm kiểm tra tương thích lúc chạy <code>COMMAND INFO hexpire</code>.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Ch 3.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Ch 4.3–4.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Ch 5.4</a></td>
    </tr>
    <tr>
      <td><strong>F5 (Mở rộng)</strong></td>
      <td><strong>Thông báo đặt phòng tin cậy bằng Stream:</strong> cài <code>BookingNotificationStream</code> với <code>XADD MAXLEN =</code> chặn trần ngay lúc ghi, <code>XGROUP CREATE ... MKSTREAM</code> an toàn, vòng đọc worker 2 tầng (vét danh sách chờ PEL <code>'0'</code> của chính mình rồi mới đọc tin mới <code>'&gt;'</code>), khoá chống trùng 2 trạng thái (<code>processing</code> với TTL ngắn <code>PX</code> trước handler &rarr; <code>done</code> với <code>EX 3600</code> sau khi xong; gỡ bằng <code>UNLINK</code> khi ném lỗi và tự hết hạn nếu worker bị <code>kill -9</code>/OOM để <code>XAUTOCLAIM</code> thật sự cứu được việc), chỉ <code>XACK</code> sau khi xử lý xong, và bộ quét <code>XAUTOCLAIM</code> + <code>XPENDING</code> đẩy tin độc vượt <code>maxDeliveries</code> sang stream thư chết (DLQ) rồi <code>XACK</code> tin gốc.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Ch 8.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Ch 8.2</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Ch 8.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Ch 8.4</a></td>
    </tr>
    <tr>
      <td><strong>F6 (Mở rộng)</strong></td>
      <td><strong>Cấu hình production, lưu lâu dài, ACL &amp; tính dung lượng:</strong> cài <code>buildProductionConfig</code> (trần 65% RAM chừa chỗ cho <code>fork</code>, <code>noeviction</code> + AOF <code>everysec</code> cho bản state vs <code>volatile-lfu</code> cho bản cache, <code>lazyfree-lazy-*</code>, <code>bind 127.0.0.1</code>, <code>protected-mode yes</code>), hàm kiểm toán <code>auditProductionConfig</code>, áp <code>applyLeastPrivilegeAcls</code> trên Redis sống (3 vai trò hẹp + <code>user default off</code>), và <code>adviseArchitecture</code> Chương 11 (standalone vs Sentinel vs Cluster theo luật 65% RAM và ~100k phép/giây).</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Ch 9.2–9.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Ch 10.2–10.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Ch 11.3–11.5</a></td>
    </tr>
    <tr>
      <td><strong>F7 (Mở rộng)</strong></td>
      <td><strong>Sổ tay chẩn đoán 5 phút &amp; 7 hình dáng hỏng hóc:</strong> cài <code>runFiveMinuteTriage</code> (<code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, <code>LATENCY LATEST</code>, quét kết nối không tên trong <code>CLIENT LIST</code>, phân loại lỗi ghi <code>OOM</code>/<code>MISCONF</code>/<code>NOREPLICAS</code>), <code>diffCommandStats</code> chụp hiệu 2 mốc không lộ bí mật thay cho <code>MONITOR</code>, và <code>classifyFailureShapes</code> phân biệt cả lỗi Redis lẫn 3 lỗi ứng dụng khi Redis xanh mà không bấm restart trước.</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Ch 1.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Ch 12.1–12.5</a></td>
    </tr>
  </tbody>
</table>

<p><strong>Ràng buộc phi chức năng:</strong></p>
<ul>
  <li><strong>Cấm lệnh O(N) chặn luồng trong mã ứng dụng:</strong> tuyệt đối không dùng <code>KEYS *</code>, <code>FLUSHDB</code>, <code>FLUSHALL</code>, <code>HGETALL</code>/<code>SMEMBERS</code> không trần hay <code>MONITOR</code> trong đường dẫn ứng dụng.</li>
  <li><strong>Kỷ luật tên khoá và TTL:</strong> mọi khoá đều bắt đầu bằng <code>labflow:</code> (để khớp luật ACL <code>~labflow:*</code>); mọi khoá cache, rate limit, giữ chỗ, chống trùng và HyperLogLog theo ngày đều có TTL; mọi Sorted Set và Stream đều chặn trần ngay lúc ghi.</li>
  <li><strong>Cô lập môi trường thử nghiệm:</strong> bộ kiểm tự bật các tiến trình Redis tạm cục bộ trên <code>127.0.0.1</code> (cổng <code>19121–19124</code>) và tự tắt trong <code>finally</code>; không bao giờ trỏ script test vào tài khoản hay dữ liệu production (nhớ sự cố 10/10/2026 trên <code>cuongthai.com</code> khi chạy test ở máy cá nhân với khoá R2 thật làm rác lọt lên bucket production).</li>
</ul>

<h3>⏱ Thể thức làm bài</h3>
<p>Đề hỗ trợ <strong>hai thể thức chính thức</strong>, khớp mô hình thi thực hành có giờ (PE) ở FPTU cộng với đồ án cuối khoá hoàn chỉnh:</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">PE</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Thể thức A — Thi thực hành PE có giờ (3 giờ · Đạt: &ge; 6,0 / 10 thang PE = &ge; 2,7 / 4,5 lõi)</div>
      <div class="lz-nsub">Bấm đồng hồ 180 phút, không xem lời giải. Hoàn thành <strong>M1 (Cache phòng)</strong>, <strong>M2 (Rate limit đăng nhập)</strong> và <strong>M3 (Giữ chỗ Lua + mã hàng rào)</strong> (tổng 4,5 điểm lõi, quy đổi sang thang 10 của bài PE theo công thức <code>Điểm PE = (M1 + M2 + M3) / 4,5 &times; 10</code>; đạt khi &ge; 6,0/10 thang PE, tức &ge; 2,7/4,5 điểm lõi và không dính mức liệt; đạt <code>3/3 PASSED</code> là trọn 10/10 thang PE). Kiểm nghiệm bằng <code>node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs --mode=pe</code>. Phân bổ giờ gợi ý: 15 phút đọc khung + 60 phút M1 + 45 phút M2 + 45 phút M3 + 15 phút rà lỗi biên.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">ĐỒ ÁN</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Thể thức B — Bản mở rộng cuối khoá (1–2 tuần · Mục tiêu: 10 / 10)</div>
      <div class="lz-nsub">Hoàn thiện đủ cả tám mốc <strong>M1–M8</strong> (thêm Bảng xếp hạng + HyperLogLog + <code>HEXPIRE</code>, Stream + Consumer Group + DLQ, Cấu hình Production + ACL sống + Tư vấn kiến trúc, và Sổ tay chẩn đoán 5 phút). Chạy <code>node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs</code> ra <code>8/8 PASSED</code> rồi tự trả lời đủ 10 câu hỏi bảo vệ mà không mở ghi chú.</div>
    </div>
  </div>
</div>

<h3>🧰 Bộ khởi đầu</h3>
<p><strong>Yêu cầu máy học:</strong> Node.js 22+ (chạy thẳng tệp <code>.mjs</code>; nếu bạn tự thêm tệp <code>.ts</code> trên bản Node 22 cũ hơn 22.18 thì kèm cờ <code>--experimental-strip-types</code>) và cài sẵn <strong>Redis 7.4+</strong> cục bộ sao cho cả <code>redis-server</code> và <code>redis-cli</code> đều nằm trên <code>PATH</code> cùng shell với Node (macOS: <code>brew install redis</code>; Linux Ubuntu/Debian: cài từ kho APT chính thức của Redis để có <code>HEXPIRE</code> 7.4+; Windows: chạy toàn bộ dự án bên trong <strong>WSL2 Ubuntu</strong> — không dùng PowerShell hay Git Bash trên Windows gốc vì Redis không có bản <code>redis-server</code> Windows). Nếu bạn luyện gõ thêm lệnh <code>redis-cli</code> trên container Docker cổng <code>6379</code> của mình (<code>docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7-alpine</code>), nhớ bỏ <code>-p &lt;cổng&gt;</code> khi gõ trên máy bạn.</p>
<p>Mọi output thật trong đề được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — các con số phụ thuộc thời gian/ngẫu nhiên và <code>redis_version</code> trên máy bạn sẽ khác đôi chút.</p>
<p><strong>Bước 1 — Kiểm tra máy trước khi dán lệnh:</strong> chắc chắn Node.js (&ge; 22) và Redis (&ge; 7.4 để hỗ trợ <code>HEXPIRE</code> ở M4) đã cài và có mặt trên <code>PATH</code>. Nếu máy báo <code>command not found</code> hoặc bản Redis thấp hơn 7.4, hãy cài/nâng cấp trước khi đi tiếp:</p>

<pre><code class="language-bash"># Step 1: verify prerequisites before setting up the project
node -v
redis-server --version
redis-cli --version</code></pre>

<p><strong>Bước 2 — Khởi tạo thư mục trống &amp; kiểm tra sau <code>npm install</code>:</strong> hãy chạy khối lệnh dưới đây trong một <strong>thư mục trống</strong> (đảm bảo chưa có thư mục <code>labflow-live/</code> cũ để tránh ghi đè), cài <code>ioredis</code> và dừng kiểm tra máy in ra <code>ioredis OK</code> trước khi dán bộ tệp khởi đầu:</p>

<pre><code class="language-bash"># Step 2: create a fresh workspace, install ioredis, and verify the install
mkdir -p labflow-live/cong-cu labflow-live/chay/rd-du-an-cuoi-khoa/khoi-dau &amp;&amp; cd labflow-live

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "labflow-live-capstone",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "^5.4.0"
  }
}
EOF
npm install &amp;&amp; node -e "import('ioredis').then(() =&gt; console.log('ioredis OK'))"</code></pre>

<p><strong>Bước 3 — Ghi toàn bộ các tệp khởi đầu:</strong> khi Bước 2 đã in <code>ioredis OK</code>, dán khối dưới đây bên trong <code>labflow-live/</code> để tạo <code>cong-cu/redis-tam.mjs</code>, CSDL giả lập, 7 mô-đun có <code>TODO</code>, bộ kiểm thử nghiệm thu và tệp thử thách bắt lỗi tuỳ chọn:</p>

<pre><code class="language-bash"># Step 3: write temporary Redis helper and all 10 starter files inside labflow-live/
cat &gt; cong-cu/redis-tam.mjs &lt;&lt;'EOF'
// cong-cu/redis-tam.mjs — spawn a temporary local redis-server (127.0.0.1 only, no disk) and shut down cleanly.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server failed to start: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/db-mock.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/db-mock.mjs
// Gia lap PostgreSQL cho LabFlow Live (co do tre 20ms + dem so luot doc/ghi DB + kiem ma hang rao).

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export const INITIAL_ROOMS = [
  { id: 'A101', building: 'A', name: 'IoT Prototyping Lab', seats: 30, status: 'OPEN' },
  { id: 'A102', building: 'A', name: 'Embedded Systems Lab', seats: 24, status: 'OPEN' },
  { id: 'A201', building: 'A', name: 'Robotics Arena', seats: 40, status: 'OPEN' },
  { id: 'B101', building: 'B', name: 'Networking &amp; Cisco Lab', seats: 32, status: 'OPEN' },
  { id: 'B202', building: 'B', name: 'Cloud &amp; DevOps Studio', seats: 36, status: 'OPEN' },
  { id: 'C301', building: 'C', name: 'AI Inference Cluster Room', seats: 20, status: 'MAINTENANCE' },
];

export class MockLabDb {
  constructor(latencyMs = 20) {
    this.latencyMs = latencyMs;
    this.rooms = new Map(INITIAL_ROOMS.map((r) =&gt; [r.id, { ...r }]));
    this.bookings = new Map();        // slotKey -&gt; { userId, fencingToken, confirmedAt }
    this.highestFencing = new Map();  // slotKey -&gt; number
    this.reads = 0;
    this.writes = 0;
  }

  async listRooms(building = 'ALL') {
    this.reads++;
    if (this.latencyMs &gt; 0) await sleep(this.latencyMs);
    const all = [...this.rooms.values()];
    return building === 'ALL'
      ? all.map((r) =&gt; ({ ...r }))
      : all.filter((r) =&gt; r.building === building).map((r) =&gt; ({ ...r }));
  }

  async findRoomById(id) {
    this.reads++;
    if (this.latencyMs &gt; 0) await sleep(this.latencyMs);
    const found = this.rooms.get(id);
    return found ? { ...found } : null;
  }

  async updateRoom(id, patch) {
    this.writes++;
    if (this.latencyMs &gt; 0) await sleep(this.latencyMs);
    const prev = this.rooms.get(id);
    if (!prev) return null;
    const next = { ...prev, ...patch, id: prev.id };
    this.rooms.set(id, next);
    return { ...next };
  }

  // Ghi nhan dat phong chinh thuc voi ma hang rao (fencing token) don dieu tang (Chuong 7.5)
  async confirmBooking(slotKey, userId, fencingToken) {
    this.writes++;
    const seen = this.highestFencing.get(slotKey) ?? 0;
    if (typeof fencingToken !== 'number' || fencingToken &lt;= seen) {
      return { ok: false, reason: 'STALE_FENCING_TOKEN', seen, got: fencingToken };
    }
    this.highestFencing.set(slotKey, fencingToken);
    const rec = { slotKey, userId, fencingToken, confirmedAt: Date.now() };
    this.bookings.set(slotKey, rec);
    return { ok: true, booking: rec };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/01-cache-service.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/01-cache-service.mjs
// [PE - M1] Bo dem danh sach &amp; chi tiet phong LabFlow (Chuong 1, 2, 6).
// TODO:
// 1. Dung khoa co phien ban &#96;labflow:rooms:list:v:&lt;ver&gt;:&lt;building&gt;&#96; de vo hieu hoa O(1) khong can KEYS *.
// 2. Rac nhieu TTL huong len (+0..20%) cho moi khoa cache.
// 3. Chong giam dap (stampede) bang Single-flight lock (&#96;SET lock:... token PX ... NX&#96; + cho co tran + Lua nha khoa an toan).
// 4. Dem dau hieu rong &#96;"__NULL__"&#96; (TTL 30s) cho phong khong ton tai de chan xuyen thung (penetration).
// 5. Ghi DB TRUOC, sau do UNLINK chi tiet + INCR phien ban danh sach (khong DEL truoc khi ghi DB).
// 6. Boc try/catch quanh lenh Redis de suy giam an toan (fail-open) ve DB khi Redis chet.

export const NULL_SENTINEL = '__NULL__';

export class RoomCacheService {
  constructor(redis, db, opts = {}) {
    this.redis = redis;
    this.db = db;
    this.baseTtlSec = opts.baseTtlSec ?? 60;
    this.nullTtlSec = opts.nullTtlSec ?? 30;
    this.metrics = { hits: 0, misses: 0, nullHits: 0, degradedFallbacks: 0 };
  }

  jitterTtl(baseSec = this.baseTtlSec) {
    // TODO: Tra ve baseSec + random [0, 20%] lam tron len so nguyen
    return baseSec;
  }

  async getRoomList(building = 'ALL') {
    // TODO: Thay doan ngây tho ben duoi bang cache-aside dung chuan (fail-open + versioned key + single-flight + jitter)
    this.metrics.misses++;
    return this.db.listRooms(building);
  }

  async getRoomById(id) {
    // TODO: Cache-aside co fail-open + dem NULL_SENTINEL + TTL jitter
    this.metrics.misses++;
    return this.db.findRoomById(id);
  }

  async updateRoom(id, patch) {
    // TODO: Ghi DB truoc, sau do UNLINK labflow:rooms:item:&lt;id&gt; va INCR labflow:rooms:list:ver
    return this.db.updateRoom(id, patch);
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/02-rate-limiter.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/02-rate-limiter.mjs
// [PE - M2] Gioi han tan suat dang nhap nguyen tu bang Lua (Chuong 3, 7).
// TODO:
// 1. Cai thuat toan cua so truot (Sliding Window Log) bang 1 script Lua nguyen tu:
//    ZREMRANGEBYSCORE -&gt; ZCARD -&gt; (neu &gt;= limit thi tra bi chan + retryAfterMs) -&gt; ZADD -&gt; PEXPIRE.
// 2. Kiem dong thoi CA hai chieu cho moi luot dang nhap:
//    - Theo IP: &#96;labflow:rl:login:ip:&lt;ip&gt;&#96; (mac dinh max 5 / 60s)
//    - Theo email: &#96;labflow:rl:login:email:&lt;email.toLowerCase()&gt;&#96; (mac dinh max 3 / 60s)
//    Neu 1 trong 2 vuot nguong -&gt; chan ngay va bao ro &#96;blockedBy&#96; ('email' | 'ip') + &#96;retryAfterMs&#96;.
// 3. Khong duoc de khoa khong co TTL (PEXPIRE bat buoc).

export class LoginRateLimiter {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.windowMs = opts.windowMs ?? 60000;
    this.maxPerEmail = opts.maxPerEmail ?? 3;
    this.maxPerIp = opts.maxPerIp ?? 5;
  }

  async checkLimit(key, limit, windowMs = this.windowMs) {
    // TODO: Thay bang Lua script nguyen tu (chong race 20 request dong thoi)
    return { allowed: true, remaining: limit, retryAfterMs: 0, count: 0 };
  }

  async attemptLogin(ip, email) {
    // TODO: Kiem email + IP bang checkLimit, tra { allowed, blockedBy, retryAfterMs, emailCount, ipCount }
    return { allowed: true, blockedBy: null, retryAfterMs: 0, emailCount: 0, ipCount: 0 };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/03-room-hold.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/03-room-hold.mjs
// [PE - M3] Giu cho phong lab co han (TTL) chong dat trung bang Lua + ma hang rao (Chuong 2, 5, 7).
// TODO:
// 1. acquireHold(roomId, slot, userId, ttlMs):
//    - Khoa: &#96;labflow:hold:&lt;roomId&gt;:&lt;slot&gt;&#96; (Hash luu owner, token, fencingToken)
//    - Khoa bo dem ma hang rao: &#96;labflow:fence:&lt;roomId&gt;:&lt;slot&gt;&#96; (INCR don dieu tang)
//    - Chay bang 1 Lua script nguyen tu: neu khoa hold da ton tai -&gt; tra { acquired: false }.
//      Neu chua -&gt; INCR fence, HSET hold owner/token/fencingToken, PEXPIRE hold ttlMs -&gt; tra { acquired: true, token, fencingToken }.
// 2. extendHold(roomId, slot, token, ttlMs):
//    - Lua kiem HGET token == ARGV[1], dung moi PEXPIRE; sai chu tra false.
// 3. releaseHold(roomId, slot, token):
//    - Lua kiem HGET token == ARGV[1], dung moi UNLINK/DEL; KHONG dung DEL tron.
// 4. confirmHold(roomId, slot, userId, token, fencingToken, db):
//    - Xac minh token van thuoc user truoc khi goi db.confirmBooking(..., fencingToken), sau do nha hold.

export class RoomHoldService {
  constructor(redis) {
    this.redis = redis;
  }

  holdKey(roomId, slot) {
    return &#96;labflow:hold:&#36;{roomId}:&#36;{slot}&#96;;
  }

  fenceKey(roomId, slot) {
    return &#96;labflow:fence:&#36;{roomId}:&#36;{slot}&#96;;
  }

  async acquireHold(roomId, slot, userId, ttlMs = 15000) {
    // TODO: Viet Lua script nguyen tu chong 30 sinh vien giu trung 1 phong
    return { acquired: false, token: null, fencingToken: 0 };
  }

  async extendHold(roomId, slot, token, ttlMs = 15000) {
    // TODO: Gia han chi khi dung token chu so huu
    return false;
  }

  async releaseHold(roomId, slot, token) {
    // TODO: Nha giu cho chi khi dung token chu so huu
    return false;
  }

  async confirmHold(roomId, slot, userId, token, fencingToken, db) {
    // TODO: Kiem hold con hieu luc &amp; dung chu, goi db.confirmBooking, roi releaseHold
    return { ok: false, reason: 'NOT_IMPLEMENTED' };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/04-analytics.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/04-analytics.mjs
// [Mo rong - M4] Bang xep hang phong (Sorted Set co tran) + Khach xem duy nhat (HyperLogLog) + Hash HEXPIRE (Chuong 3, 4, 5).
// TODO:
// 1. recordBooking(roomId, maxLeaderboardSize):
//    - ZINCRBY &#96;labflow:lb:rooms&#96; 1 roomId
//    - Chan tran bang ZREMRANGEBYRANK (giu toi da maxLeaderboardSize phan tu diem cao nhat)
// 2. getTopRooms(n) &amp; getRoomRank(roomId):
//    - ZRANGE ... 0 n-1 REV WITHSCORES va ZREVRANK (tra hang 1-based hoac null)
// 3. trackUniqueViewer(dayKey, visitorId, ttlSec):
//    - PFADD &#96;labflow:uv:&lt;dayKey&gt;&#96; visitorId + EXPIRE (dat TTL khi chua co de khong ro RAM)
// 4. countUniqueViewers(dayKeys):
//    - 1 ngay -&gt; PFCOUNT truc tiep; nhieu ngay -&gt; PFMERGE vao khoa tam co TTL ngan + PFCOUNT + UNLINK
// 5. bumpLiveField(roomId, field, ttlSec):
//    - Dung Hash &#96;labflow:live:room:&lt;roomId&gt;&#96; (HINCRBY + HEXPIRE Redis 7.4+ voi kiem tra COMMAND INFO hexpire)

export class LabAnalyticsService {
  constructor(redis) {
    this.redis = redis;
    this.lbKey = 'labflow:lb:rooms';
  }

  async recordBooking(roomId, maxLeaderboardSize = 50) {
    // TODO: ZINCRBY + ZREMRANGEBYRANK chan tran ngay luc ghi
    return 0;
  }

  async getTopRooms(limit = 5) {
    // TODO: Tra mang [{ roomId, bookings }] theo thu tu giam dan
    return [];
  }

  async getRoomRank(roomId) {
    // TODO: Tra { rank (1-based), bookings } hoac null neu khong co
    return null;
  }

  async trackUniqueViewer(dayKey, visitorId, ttlSec = 14 * 86400) {
    // TODO: PFADD + EXPIRE (NX de khong reset TTL lien tuc)
    return 0;
  }

  async countUniqueViewers(dayKeys) {
    // TODO: PFCOUNT (1 ngay) hoac PFMERGE + PFCOUNT (nhieu ngay)
    return 0;
  }

  async supportsHexpire() {
    // TODO: Kiem COMMAND INFO hexpire de bao dam tuong thich Redis 7.4+ vs Valkey 7.2
    return false;
  }

  async bumpLiveField(roomId, field, fieldTtlSec = 60) {
    // TODO: HINCRBY tren &#96;labflow:live:room:&lt;roomId&gt;&#96; + HEXPIRE cho rieng truong &#96;field&#96;
    return { value: 0, hexpireCode: null };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/05-notify-stream.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/05-notify-stream.mjs
// [Mo rong - M5] Thong bao dat phong bang Redis Streams + Consumer Group + XAUTOCLAIM + DLQ (Chuong 8).
// TODO:
// 1. ensureGroup(): XGROUP CREATE &lt;stream&gt; &lt;group&gt; 0 MKSTREAM (bo qua BUSYGROUP).
// 2. publishEvent(event, maxLen): XADD voi MAXLEN = maxLen (chan tran ngay luc ghi).
// 3. processBatch(consumer, handler, count):
//    - Vong doc 2 tang: vet PEL rieng ('0') truoc, het moi doc tin moi ('&gt;').
//    - Danh dau 2 trang thai cho khoa &#96;labflow:dedup:&lt;eventId&gt;&#96;:
//      (a) Dat &#96;'processing'&#96; voi TTL ngan (&#96;PX this.processingTtlMs NX&#96;) TRUOC handler.
//      (b) Neu handler thanh cong -&gt; chuyen thanh &#96;'done'&#96; (&#96;EX this.doneTtlSec&#96;) roi moi XACK.
//      (c) Neu handler nem loi -&gt; UNLINK khoa de luot thu lai chay ngay va KHONG XACK.
//      (d) Neu worker bi kill -9/OOM giua chung -&gt; khoa &#96;'processing'&#96; tu het han de XAUTOCLAIM cuu duoc;
//          chi coi la trung va XACK bo qua khi trang thai la &#96;'done'&#96;.
// 4. sweepAndRouteDlq(rescuer, minIdleMs, maxDeliveries):
//    - Dung XPENDING + XAUTOCLAIM doi tin treo tu worker chet.
//    - Neu so lan giao &gt; maxDeliveries (tin doc / poison message): ghi sang DLQ stream + XACK tin goc.
//    - Neu chua vuot: tra ve danh sach tin da doi ve de rescuer xu ly tiep.

export class BookingNotificationStream {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.streamKey = opts.streamKey ?? 'labflow:stream:bookings';
    this.dlqKey = opts.dlqKey ?? 'labflow:stream:bookings:dlq';
    this.group = opts.group ?? 'labflow-notifiers';
    this.maxLen = opts.maxLen ?? 100;
    this.processingTtlMs = opts.processingTtlMs ?? 30000;
    this.doneTtlSec = opts.doneTtlSec ?? 3600;
  }

  async ensureGroup() {
    // TODO: XGROUP CREATE ... 0 MKSTREAM (an toan voi BUSYGROUP)
  }

  async publishEvent(event) {
    // TODO: XADD ... MAXLEN = this.maxLen * eventId ... roomId ... userId ... type ...
    return null;
  }

  async processBatch(consumer, handler, count = 10) {
    // TODO: Doc 2 tang ('0' roi '&gt;'), chong trung bang SET NX EX, XACK sau khi handler OK
    return { processed: 0, deduplicated: 0, failed: 0 };
  }

  async sweepAndRouteDlq(rescuer, minIdleMs = 100, maxDeliveries = 2) {
    // TODO: XPENDING + XAUTOCLAIM, day tin vuot maxDeliveries sang dlqKey + XACK
    return { reclaimed: [], movedToDlq: [] };
  }
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/06-prod-ops.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/06-prod-ops.mjs
// [Mo rong - M6] Cau hinh Production (maxmemory, persistence, ACL) + Tinh dung luong &amp; kien truc (Chuong 9, 10, 11).
// TODO:
// 1. buildProductionConfig({ totalRedisBudgetMb, role }):
//    - Tinh maxmemory = 65% cua totalRedisBudgetMb (chua 35% cho fork CoW cua RDB/AOF).
//    - role === 'cache' -&gt; maxmemory-policy volatile-lfu; role === 'state' -&gt; noeviction (KHONG allkeys-lru).
//    - Bat appendonly yes, appendfsync everysec, lazyfree-lazy-*, bind 127.0.0.1, protected-mode yes,
//      slowlog-log-slower-than 10000, latency-monitor-threshold 50.
// 2. auditProductionConfig(cfg, totalRedisBudgetMb, role):
//    - Tra { passed: boolean, issues: string[] } bat cac loi: bind 0.0.0.0, protected-mode no,
//      maxmemory &gt; 75% budget, allkeys-* tren instance state, thieu AOF tren instance state.
// 3. applyLeastPrivilegeAcls(adminRedis, creds):
//    - Tao 3 user ACL:
//      labflow_app (~labflow:* +@read +@write +@scripting +command|info -@dangerous -@admin),
//      labflow_worker (~labflow:stream:* ~labflow:dedup:* +@stream +@string +unlink -@dangerous -@admin),
//      labflow_monitor (-@all +ping +info +slowlog|get +slowlog|len +latency|latest +latency|doctor +client|list).
//    - Tat user &#96;default&#96; (user default off) de chan ket noi khong xac thuc.
// 4. adviseArchitecture({ opsPerSec, datasetGb, nodeRamGb, needsHa }):
//    - Ap dung luat Chuong 11: 1 nut ~100k ops/s; RAM an toan = 65% nodeRamGb;
//      chi de xuat Cluster khi datasetGb &gt; nodeRamGb * 0.65 hoac opsPerSec &gt; 80000.

export function buildProductionConfig({ totalRedisBudgetMb = 2048, role = 'state' } = {}) {
  // TODO: Tra object cau hinh chuan production
  return {
    bind: '0.0.0.0',
    'protected-mode': 'no',
    maxmemory: &#96;&#36;{totalRedisBudgetMb}mb&#96;,
    'maxmemory-policy': 'allkeys-lru',
    appendonly: 'no',
  };
}

export function auditProductionConfig(cfg, totalRedisBudgetMb = 2048, role = 'state') {
  // TODO: Kiem toan cau hinh va liet ke moi lo hong
  return { passed: false, issues: ['NOT_IMPLEMENTED'] };
}

export async function applyLeastPrivilegeAcls(adminRedis, creds) {
  // TODO: Cau hinh 3 vai tro ACL it quyen nhat va tat user default
}

export function adviseArchitecture({ opsPerSec, datasetGb, nodeRamGb, needsHa }) {
  // TODO: Tra { architecture, reason, safeRamGb } ('standalone' | 'primary-replica' | 'sentinel' | 'cluster')
  return { architecture: 'cluster', reason: 'NOT_IMPLEMENTED', safeRamGb: 0 };
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/07-triage-runbook.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/07-triage-runbook.mjs
// [Mo rong - M7] So tay chan doan su co 5 phut + 7 hinh dang hong hoc (Chuong 1, 12).
// TODO:
// 1. parseInfo(raw) &amp; parseCommandStats(raw): phan tich output cua INFO.
// 2. diffCommandStats(beforeRaw, afterRaw): tinh delta calls va usec giua 2 moc chup (thay MONITOR, khong lo payload).
// 3. classifyWriteError(errMsg): phan loai OOM / MISCONF / NOREPLICAS / READONLY / NOPERM / OTHER.
// 4. runFiveMinuteTriage(redis): thu thap PING, INFO, SLOWLOG GET 10, LATENCY LATEST, CLIENT LIST (nhom theo ten),
//    va kiem ghi thu (write probe) — TUYET DOI KHONG restart truoc khi thu xong bang chung.
// 5. classifyFailureShapes(triage, appMetrics): nhan dien cac hinh dang hong hoc trong Chuong 12.2
//    (blocking_command, memory_wall, connection_leak, fork_stall, app_stampede, app_stale_cache, app_dead_worker).

export function parseInfo(raw) {
  const out = {};
  for (const line of String(raw).split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

export function classifyWriteError(errMsg) {
  // TODO: Phan loai chuoi loi ghi cua Redis
  return 'UNKNOWN';
}

export function diffCommandStats(beforeRaw, afterRaw) {
  // TODO: Tra danh sach [{ cmd, deltaCalls, deltaUsec }] sap xep giam dan theo deltaUsec
  return [];
}

export async function runFiveMinuteTriage(redis) {
  // TODO: Thu thap bang chung 5 phut (PING, INFO, SLOWLOG, LATENCY, CLIENT LIST, writeProbe)
  return {
    ping: null,
    memory: {},
    clients: {},
    slowlogCount: 0,
    slowlogTop: [],
    latencyEvents: [],
    unnamedClients: 0,
    writeProbe: { ok: true, category: 'OK' },
  };
}

export function classifyFailureShapes(triage, appMetrics = {}) {
  // TODO: Tra mang cac ma hinh dang hong hoc phat hien duoc
  return [];
}
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs
// Bo kiem thu nghiem thu tu dong cho du an cuoi khoa "LabFlow Live".
// Cach chay:
//   node test-acceptance.mjs --mode=pe   -&gt; Kiem 3 hang muc bat buoc cua the thuc PE 3 gio (M1..M3)
//   node test-acceptance.mjs             -&gt; Kiem toan bo 8 hang muc cua ban mo rong day du (M1..M8)
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { MockLabDb } from './db-mock.mjs';
import { RoomCacheService } from './01-cache-service.mjs';
import { LoginRateLimiter } from './02-rate-limiter.mjs';
import { RoomHoldService } from './03-room-hold.mjs';
import { LabAnalyticsService } from './04-analytics.mjs';
import { BookingNotificationStream } from './05-notify-stream.mjs';
import {
  buildProductionConfig,
  auditProductionConfig,
  applyLeastPrivilegeAcls,
  adviseArchitecture,
} from './06-prod-ops.mjs';
import {
  classifyWriteError,
  diffCommandStats,
  runFiveMinuteTriage,
  classifyFailureShapes,
} from './07-triage-runbook.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const peOnly = process.argv.includes('--mode=pe');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const results = [];

function check(id, label, cond, detail = '') {
  results.push({ id, label, ok: Boolean(cond), detail });
  const tag = cond ? 'PASS' : 'FAIL';
  console.log(&#96;[&#36;{tag}] &#36;{id} &#36;{label}&#36;{detail ? &#96; -- &#36;{detail}&#96; : ''}&#96;);
}

async function runCorePeTests(port) {
  const redis = new Redis({ host: '127.0.0.1', port, connectionName: 'labflow-pe-test' });
  try {
    // === M1: Cache danh sach + chi tiet phong (Ch 1, 2, 6) ===
    const db = new MockLabDb(25);
    const cache = new RoomCacheService(redis, db, { baseTtlSec: 60, nullTtlSec: 30 });

    // 1a. Chong giam dap (stampede): 25 request dong thoi vao cung 1 toa nha -&gt; &lt;= 1 luot doc DB
    const burst = await Promise.all(Array.from({ length: 25 }, () =&gt; cache.getRoomList('A')));
    const readsAfterBurst = db.reads;
    const all3Rooms = burst.every((list) =&gt; Array.isArray(list) &amp;&amp; list.length === 3);

    // 1b. Rac nhieu TTL huong len (khong co dinh 60s)
    const jitters = new Set(Array.from({ length: 10 }, () =&gt; cache.jitterTtl(60)));
    const jitterOk = jitters.size &gt;= 4 &amp;&amp; [...jitters].every((t) =&gt; t &gt;= 60 &amp;&amp; t &lt;= 72);

    // 1c. Chong xuyen thung (null sentinel): doc 5 lan 1 phong khong ton tai -&gt; chi 1 luot doc DB
    const readsBeforeNull = db.reads;
    for (let i = 0; i &lt; 5; i++) await cache.getRoomById('NO-SUCH-ROOM-999');
    const nullDbReads = db.reads - readsBeforeNull;

    // 1d. Vo hieu hoa khi ghi (DB truoc -&gt; UNLINK + INCR version)
    await cache.getRoomById('A101');
    await cache.updateRoom('A101', { seats: 35 });
    const updatedItem = await cache.getRoomById('A101');
    const updatedList = await cache.getRoomList('A');
    const listReflectsUpdate = updatedList.find((r) =&gt; r.id === 'A101')?.seats === 35;

    // 1e. Suy giam an toan (fail-open) khi Redis chet
    const deadRedis = new Redis({
      host: '127.0.0.1',
      port: 19149, // cong khong co ai lang nghe
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () =&gt; null,
      lazyConnect: true,
    });
    deadRedis.on('error', () =&gt; {});
    const failOpenCache = new RoomCacheService(deadRedis, new MockLabDb(1));
    let failOpenOk = false;
    try {
      const rooms = await failOpenCache.getRoomList('B');
      failOpenOk = Array.isArray(rooms) &amp;&amp; rooms.length === 2 &amp;&amp; failOpenCache.metrics.degradedFallbacks &gt;= 1;
    } catch {
      failOpenOk = false;
    }
    deadRedis.disconnect();

    // 1f. Suy giam an toan (fail-open) neu Redis chet dung luc SET ghi cache sau khi doc DB
    let postDbSetFailOpen = false;
    const flakyRedis = {
      get: async () =&gt; null,
      set: async (k) =&gt; {
        if (String(k).startsWith('labflow:lock:')) return 'OK';
        throw new Error('Connection is closed');
      },
      eval: async () =&gt; 1,
    };
    const flakyCache = new RoomCacheService(flakyRedis, new MockLabDb(1));
    try {
      const rooms = await flakyCache.getRoomList('A');
      postDbSetFailOpen = Array.isArray(rooms) &amp;&amp; rooms.length === 3 &amp;&amp; flakyCache.metrics.degradedFallbacks &gt;= 1;
    } catch {
      postDbSetFailOpen = false;
    }

    check(
      'M1',
      'Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open)',
      readsAfterBurst === 1 &amp;&amp; all3Rooms &amp;&amp; jitterOk &amp;&amp; nullDbReads === 1 &amp;&amp; updatedItem?.seats === 35 &amp;&amp; listReflectsUpdate &amp;&amp; failOpenOk &amp;&amp; postDbSetFailOpen,
      &#96;burstDbReads=&#36;{readsAfterBurst}, jitterVariants=&#36;{jitters.size}, nullDbReads=&#36;{nullDbReads}, updatedSeats=&#36;{updatedItem?.seats}, listSynced=&#36;{listReflectsUpdate}, failOpen=&#36;{failOpenOk &amp;&amp; postDbSetFailOpen}&#96;
    );

    // === M2: Gioi han tan suat dang nhap bang Lua (Ch 3, 7) ===
    const limiter = new LoginRateLimiter(redis, { windowMs: 30000, maxPerEmail: 3, maxPerIp: 5 });
    // 20 luot dong thoi cung IP + email -&gt; chi dung 3 luot duoc phep
    const emailBurst = await Promise.all(
      Array.from({ length: 20 }, () =&gt; limiter.attemptLogin('10.0.0.11', 'cuong@fpt.edu.vn'))
    );
    const emailAllowed = emailBurst.filter((r) =&gt; r.allowed).length;
    const blockedByEmail = emailBurst.some((r) =&gt; !r.allowed &amp;&amp; r.blockedBy === 'email' &amp;&amp; r.retryAfterMs &gt; 0);

    // Cung 1 IP thu credential stuffing 10 email khac nhau -&gt; chi dung 5 luot duoc phep
    const ipBurst = await Promise.all(
      Array.from({ length: 10 }, (_, i) =&gt; limiter.attemptLogin('10.0.0.22', &#96;sv&#36;{i}@fpt.edu.vn&#96;))
    );
    const ipAllowed = ipBurst.filter((r) =&gt; r.allowed).length;
    const blockedByIp = ipBurst.some((r) =&gt; !r.allowed &amp;&amp; r.blockedBy === 'ip' &amp;&amp; r.retryAfterMs &gt; 0);
    const rlTtl = await redis.pttl('labflow:rl:login:ip:10.0.0.22');

    check(
      'M2',
      'Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL)',
      emailAllowed === 3 &amp;&amp; blockedByEmail &amp;&amp; ipAllowed === 5 &amp;&amp; blockedByIp &amp;&amp; rlTtl &gt; 0,
      &#96;emailAllowed=&#36;{emailAllowed}/3, ipAllowed=&#36;{ipAllowed}/5, blockedByEmail=&#36;{blockedByEmail}, blockedByIp=&#36;{blockedByIp}, ttlSet=&#36;{rlTtl &gt; 0}&#96;
    );

    // === M3: Giu cho phong co han bang Lua + ma hang rao (Ch 2, 5, 7) ===
    const holds = new RoomHoldService(redis);
    const slot = '2026-12-10-S1';
    const race = await Promise.all(
      Array.from({ length: 25 }, (_, i) =&gt; holds.acquireHold('A201', slot, &#96;student-&#36;{i}&#96;, 300))
    );
    const winners = race.filter((r) =&gt; r.acquired);
    const first = winners[0];

    // Nguoi khac khong duoc gia han hoac nha hold cua chu so huu
    const wrongExtend = first ? await holds.extendHold('A201', slot, 'forged-token', 500) : true;
    const wrongRelease = first ? await holds.releaseHold('A201', slot, 'forged-token') : true;
    const rightExtend = first ? await holds.extendHold('A201', slot, first.token, 250) : false;

    // Cho het han TTL -&gt; nguoi thu 2 giu duoc voi fencingToken lon hon -&gt; nguoi 1 cu (stale) bi DB tu choi
    await sleep(320);
    const second = await holds.acquireHold('A201', slot, 'student-late', 5000);
    const bookingDb = new MockLabDb(0);
    const confirmSecond = second.acquired
      ? await holds.confirmHold('A201', slot, 'student-late', second.token, second.fencingToken, bookingDb)
      : { ok: false };
    const staleWrite = first
      ? await bookingDb.confirmBooking(&#96;A201:&#36;{slot}&#96;, 'student-stale', first.fencingToken)
      : { ok: true };

    check(
      'M3',
      'Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token)',
      winners.length === 1 &amp;&amp; !wrongExtend &amp;&amp; !wrongRelease &amp;&amp; rightExtend &amp;&amp; second.acquired &amp;&amp; second.fencingToken &gt; first.fencingToken &amp;&amp; confirmSecond.ok &amp;&amp; !staleWrite.ok &amp;&amp; staleWrite.reason === 'STALE_FENCING_TOKEN',
      &#96;winners=&#36;{winners.length}, wrongBlocked=&#36;{!wrongExtend &amp;&amp; !wrongRelease}, rightExtend=&#36;{rightExtend}, fence=&#36;{first?.fencingToken}-&gt;&#36;{second.fencingToken}, confirm2=&#36;{confirmSecond.ok}, staleRejected=&#36;{!staleWrite.ok}&#96;
    );
  } finally {
    await redis.quit();
  }
}

async function runExtendedTests(port) {
  const redis = new Redis({ host: '127.0.0.1', port, connectionName: 'labflow-ext-test' });
  try {
    // === M4: Bang xep hang (Sorted Set co tran) + Khach duy nhat (HyperLogLog) + HEXPIRE (Ch 3, 4, 5) ===
    const analytics = new LabAnalyticsService(redis);
    for (let i = 0; i &lt; 8; i++) await analytics.recordBooking('A201', 4);
    for (let i = 0; i &lt; 5; i++) await analytics.recordBooking('B202', 4);
    for (let i = 0; i &lt; 3; i++) await analytics.recordBooking('A101', 4);
    for (let i = 0; i &lt; 2; i++) await analytics.recordBooking('B101', 4);
    await analytics.recordBooking('C301', 4); // phan tu thu 5 -&gt; bi cat tran giu top 4

    const lbSize = await redis.zcard('labflow:lb:rooms');
    const top2 = await analytics.getTopRooms(2);
    const rankB202 = await analytics.getRoomRank('B202');

    // HyperLogLog 2 ngay (500 nguoi dung, trung nhau 100 nguoi -&gt; tong ~400)
    for (let i = 0; i &lt; 250; i++) await analytics.trackUniqueViewer('2026-12-06', &#96;u-&#36;{i}&#96;, 3600);
    for (let i = 150; i &lt; 400; i++) await analytics.trackUniqueViewer('2026-12-07', &#96;u-&#36;{i}&#96;, 3600);
    const uvDay1 = await analytics.countUniqueViewers(['2026-12-06']);
    const uvTwoDays = await analytics.countUniqueViewers(['2026-12-06', '2026-12-07']);
    const hllTtl = await redis.ttl('labflow:uv:2026-12-06');

    // Hash HEXPIRE 7.4+
    const hasHexpire = await analytics.supportsHexpire();
    const liveBump = await analytics.bumpLiveField('A201', 'activeViewers', 120);
    const fieldTtl = hasHexpire
      ? (await redis.call('HTTL', 'labflow:live:room:A201', 'FIELDS', '1', 'activeViewers'))[0]
      : -2;

    check(
      'M4',
      'Bang xep hang co tran (Sorted Set) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE',
      lbSize === 4 &amp;&amp; top2[0]?.roomId === 'A201' &amp;&amp; top2[0]?.bookings === 8 &amp;&amp; rankB202?.rank === 2 &amp;&amp; uvDay1 &gt;= 240 &amp;&amp; uvDay1 &lt;= 260 &amp;&amp; uvTwoDays &gt;= 385 &amp;&amp; uvTwoDays &lt;= 415 &amp;&amp; hllTtl &gt; 0 &amp;&amp; hasHexpire &amp;&amp; liveBump.value === 1 &amp;&amp; fieldTtl &gt; 0,
      &#96;lbSize=&#36;{lbSize}/4, top1=&#36;{top2[0]?.roomId}(&#36;{top2[0]?.bookings}), rankB202=&#36;{rankB202?.rank}, uv1d=&#36;{uvDay1}, uv2d=&#36;{uvTwoDays}, hexpire=&#36;{hasHexpire}, fieldTtl&gt;0=&#36;{fieldTtl &gt; 0}&#96;
    );

    // === M5: Thong bao bang Stream + Consumer Group + XAUTOCLAIM + DLQ (Ch 8) ===
    const notifier = new BookingNotificationStream(redis, { maxLen: 20 });
    await notifier.ensureGroup();
    for (let i = 1; i &lt;= 25; i++) {
      await notifier.publishEvent({ eventId: &#96;evt-cap-&#36;{i}&#96;, roomId: 'A101', userId: &#96;u&#36;{i}&#96;, type: 'BOOKED' });
    }
    const streamLen = await redis.xlen(notifier.streamKey);

    // Reset stream rieng cho kich ban worker chet (ca throw lan kill -9) + idempotency + poison DLQ
    const flowStream = new BookingNotificationStream(redis, {
      streamKey: 'labflow:stream:test-flow',
      dlqKey: 'labflow:stream:test-flow:dlq',
      group: 'cg-test',
      maxLen: 50,
      processingTtlMs: 40,
    });
    await flowStream.ensureGroup();
    await flowStream.publishEvent({ eventId: 'evt-ok-1', roomId: 'A101', userId: 'cuong', type: 'BOOKED' });
    await flowStream.publishEvent({ eventId: 'evt-crash-2', roomId: 'A201', userId: 'an', type: 'BOOKED' });
    await flowStream.publishEvent({ eventId: 'evt-poison-3', roomId: 'B101', userId: 'bot', type: 'POISON' });

    const sideEffects = [];
    // Worker 1 xu ly evt-ok-1 thanh cong, nem loi o evt-crash-2 va evt-poison-3
    const r1 = await flowStream.processBatch('worker-1', async (evt) =&gt; {
      if (evt.eventId === 'evt-ok-1') { sideEffects.push(evt.eventId); return; }
      throw new Error('simulated worker crash');
    }, 10);

    // Mo phong worker bi kill -9 / OOM giua chung: da dat 'processing' nhung KHONG kip unlink hay XACK
    await flowStream.publishEvent({ eventId: 'evt-kill9-4', roomId: 'B202', userId: 'linh', type: 'BOOKED' });
    await redis.xreadgroup('GROUP', flowStream.group, 'worker-dead', 'COUNT', 1, 'STREAMS', flowStream.streamKey, '&gt;').catch(() =&gt; {});
    await redis.set('labflow:dedup:evt-kill9-4', 'processing', 'PX', 40, 'NX');

    // Doi qua nguong idle (50ms) va processingTtlMs (40ms) -&gt; worker-2 quet XAUTOCLAIM lan 1 (delivery #2)
    await sleep(80);
    const sweep1 = await flowStream.sweepAndRouteDlq('worker-2', 50, 2);
    // Worker-2 xu ly tin doi ve: evt-crash-2 va evt-kill9-4 thanh cong, evt-poison-3 tiep tuc loi
    const r2 = await flowStream.processBatch('worker-2', async (evt) =&gt; {
      if (evt.type === 'POISON') throw new Error('bad payload');
      sideEffects.push(evt.eventId);
    }, 10);

    // Doi idle lan nua -&gt; sweep lan 2: evt-poison-3 da vuot maxDeliveries -&gt; chuyen sang DLQ + XACK
    await sleep(80);
    const sweep2 = await flowStream.sweepAndRouteDlq('worker-2', 50, 2);
    // Gui trung eventId 'evt-ok-1' (da 'done') de kiem idempotency
    await flowStream.publishEvent({ eventId: 'evt-ok-1', roomId: 'A101', userId: 'cuong', type: 'BOOKED' });
    const rDup = await flowStream.processBatch('worker-2', async (evt) =&gt; {
      sideEffects.push(evt.eventId);
    }, 10);

    const pendingSummary = await redis.xpending(flowStream.streamKey, flowStream.group).catch(() =&gt; [-1]);
    const dlqLen = await redis.xlen(flowStream.dlqKey);

    check(
      'M5',
      'Stream co tran + Consumer Group 2 tang + chong trung 2 trang thai + XAUTOCLAIM + DLQ',
      streamLen === 20 &amp;&amp; r1.processed === 1 &amp;&amp; r1.failed === 2 &amp;&amp; sweep1.reclaimed.length === 3 &amp;&amp; r2.processed === 2 &amp;&amp; sweep2.movedToDlq.length === 1 &amp;&amp; rDup.deduplicated === 1 &amp;&amp; sideEffects.length === 3 &amp;&amp; sideEffects.includes('evt-kill9-4') &amp;&amp; pendingSummary[0] === 0 &amp;&amp; dlqLen === 1,
      &#96;cappedLen=&#36;{streamLen}/20, sideEffects=&#36;{sideEffects.length}(kill9Rescued=&#36;{sideEffects.includes('evt-kill9-4')}), dedup=&#36;{rDup.deduplicated}, dlq=&#36;{dlqLen}, pending=&#36;{pendingSummary[0]}&#96;
    );
  } finally {
    await redis.quit();
  }

  // === M6 &amp; M7: Cau hinh Production, ACL it quyen nhat tren Redis song &amp; Chon kien truc (Ch 9, 10, 11) ===
  const stateCfg = buildProductionConfig({ totalRedisBudgetMb: 2048, role: 'state' });
  const cacheCfg = buildProductionConfig({ totalRedisBudgetMb: 2048, role: 'cache' });
  const auditGoodState = auditProductionConfig(stateCfg, 2048, 'state');
  const auditGoodCache = auditProductionConfig(cacheCfg, 2048, 'cache');
  const auditBad = auditProductionConfig(
    { bind: '0.0.0.0', 'protected-mode': 'no', maxmemory: '1900mb', 'maxmemory-policy': 'allkeys-lru', appendonly: 'no' },
    2048,
    'state'
  );

  const archSmall = adviseArchitecture({ opsPerSec: 3500, datasetGb: 0.8, nodeRamGb: 6, needsHa: false });
  const archHa = adviseArchitecture({ opsPerSec: 12000, datasetGb: 2.0, nodeRamGb: 6, needsHa: true });
  const archHuge = adviseArchitecture({ opsPerSec: 15000, datasetGb: 30, nodeRamGb: 32, needsHa: true });

  check(
    'M6',
    'Cau hinh Production (maxmemory 65%, AOF, policy) + Kiem toan + Chon kien truc Ch 11',
    auditGoodState.passed &amp;&amp; auditGoodCache.passed &amp;&amp; !auditBad.passed &amp;&amp; auditBad.issues.length &gt;= 4 &amp;&amp; archSmall.architecture === 'standalone' &amp;&amp; archHa.architecture === 'sentinel' &amp;&amp; archHuge.architecture === 'cluster',
    &#96;stateAudit=&#36;{auditGoodState.passed}, cacheAudit=&#36;{auditGoodCache.passed}, badCaught=&#36;{auditBad.issues.length}, arch=&#36;{archSmall.architecture}/&#36;{archHa.architecture}/&#36;{archHuge.architecture}&#96;
  );

  // Kiem ACL song tren 1 redis-server tam rieng (cong 19122)
  const aclServer = await batRedisTam(19122, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
  try {
    const admin = new Redis({ host: '127.0.0.1', port: aclServer.port, connectionName: 'acl-admin' });
    const creds = {
      appPass: 'demo-app-pass-only-local',
      workerPass: 'demo-worker-pass-only-local',
      monitorPass: 'demo-monitor-pass-only-local',
    };
    await applyLeastPrivilegeAcls(admin, creds);

    // 1. User default phai bi tu choi
    let defaultBlocked = false;
    const anon = new Redis({ host: '127.0.0.1', port: aclServer.port, enableReadyCheck: false, maxRetriesPerRequest: 0, retryStrategy: () =&gt; null });
    anon.on('error', () =&gt; {});
    try { await anon.ping(); } catch (e) { defaultBlocked = /NOAUTH|WRONGPASS|invalid username-password/i.test(e.message); }
    anon.disconnect();

    // 2. labflow_app duoc SET labflow:* + COMMAND INFO hexpire (bumpLiveField), nhung bi chan FLUSHALL va key ngoai prefix
    let appSetOk = false;
    let appHexpireOk = false;
    let appFlushBlocked = false;
    let appOtherKeyBlocked = false;
    const appCli = new Redis({
      host: '127.0.0.1', port: aclServer.port, username: 'labflow_app', password: creds.appPass,
      enableReadyCheck: false, maxRetriesPerRequest: 0, retryStrategy: () =&gt; null,
    });
    appCli.on('error', () =&gt; {});
    try {
      appSetOk = (await appCli.set('labflow:acl:probe', 'ok', 'EX', 30)) === 'OK';
      const appAnalytics = new LabAnalyticsService(appCli);
      const bumped = await appAnalytics.bumpLiveField('A101', 'aclViewers', 60);
      appHexpireOk = (await appAnalytics.supportsHexpire()) &amp;&amp; bumped.value === 1;
      try { await appCli.flushall(); } catch (e) { appFlushBlocked = e.message.includes('NOPERM'); }
      try { await appCli.set('other:secret', '1'); } catch (e) { appOtherKeyBlocked = e.message.includes('NOPERM'); }
    } catch {}
    appCli.disconnect();

    // 3. labflow_worker chay tron chuoi lenh that (xgroup, xadd, xreadgroup, set, get, unlink, xpending, xautoclaim, xack) nhung bi chan khoa ngoai pham vi
    let workerFlowOk = false;
    let workerPrefixBlocked = false;
    const workerCli = new Redis({
      host: '127.0.0.1', port: aclServer.port, username: 'labflow_worker', password: creds.workerPass,
      enableReadyCheck: false, maxRetriesPerRequest: 0, retryStrategy: () =&gt; null,
    });
    workerCli.on('error', () =&gt; {});
    try {
      const wStream = 'labflow:stream:acl-test';
      const wDedup = 'labflow:dedup:acl-e1';
      await workerCli.xgroup('CREATE', wStream, 'g-acl', '0', 'MKSTREAM');
      const msgId = await workerCli.xadd(wStream, 'MAXLEN', '=', '10', '*', 'eventId', 'acl-e1');
      await workerCli.xreadgroup('GROUP', 'g-acl', 'w1', 'COUNT', 1, 'STREAMS', wStream, '&gt;');
      await workerCli.set(wDedup, 'processing', 'PX', 5000, 'NX');
      const st = await workerCli.get(wDedup);
      const unlinked = await workerCli.unlink(wDedup);
      await workerCli.xpending(wStream, 'g-acl', '-', '+', 10);
      const [, claimed] = await workerCli.xautoclaim(wStream, 'g-acl', 'w2', 0, '0-0', 'COUNT', 10);
      const acked = await workerCli.xack(wStream, 'g-acl', msgId);
      workerFlowOk = st === 'processing' &amp;&amp; unlinked === 1 &amp;&amp; claimed.length === 1 &amp;&amp; acked === 1;
      try { await workerCli.set('labflow:rooms:item:A101', 'hack'); } catch (e) { workerPrefixBlocked = e.message.includes('NOPERM'); }
    } catch {}
    workerCli.disconnect();

    // 4. labflow_monitor chi doc duoc INFO/SLOWLOG, bi chan SET
    let monInfoOk = false;
    let monWriteBlocked = false;
    const monCli = new Redis({
      host: '127.0.0.1', port: aclServer.port, username: 'labflow_monitor', password: creds.monitorPass,
      maxRetriesPerRequest: 0, retryStrategy: () =&gt; null,
    });
    monCli.on('error', () =&gt; {});
    try {
      monInfoOk = (await monCli.info('server')).includes('redis_version');
      try { await monCli.set('labflow:hack', '1'); } catch (e) { monWriteBlocked = e.message.includes('NOPERM'); }
    } catch {}
    monCli.disconnect();

    const aclLog = await admin.acl('LOG', 10);
    await admin.quit();

    check(
      'M7',
      'ACL it quyen nhat tren Redis song (tat default, 3 vai tro chay lenh that, ghi nhan ACL LOG)',
      defaultBlocked &amp;&amp; appSetOk &amp;&amp; appHexpireOk &amp;&amp; appFlushBlocked &amp;&amp; appOtherKeyBlocked &amp;&amp; workerFlowOk &amp;&amp; workerPrefixBlocked &amp;&amp; monInfoOk &amp;&amp; monWriteBlocked &amp;&amp; aclLog.length &gt;= 4,
      &#96;defaultOff=&#36;{defaultBlocked}, appOk=&#36;{appSetOk &amp;&amp; appHexpireOk}, workerFlow=&#36;{workerFlowOk &amp;&amp; workerPrefixBlocked}, flushDenied=&#36;{appFlushBlocked}, prefixDenied=&#36;{appOtherKeyBlocked}, monReadOnly=&#36;{monInfoOk &amp;&amp; monWriteBlocked}, aclLogEntries=&#36;{aclLog.length}&#96;
    );
  } finally {
    await aclServer.tat();
  }

  // === M8: So tay chan doan su co 5 phut + 7 hinh dang hong hoc (Ch 1, 12) ===
  const diagServer = await batRedisTam(19123, [
    '--maxmemory', '3mb',
    '--maxmemory-policy', 'noeviction',
    '--slowlog-log-slower-than', '5000',
    '--latency-monitor-threshold', '5',
  ]);
  const leakClients = [];
  try {
    const ops = new Redis({ host: '127.0.0.1', port: diagServer.port, connectionName: 'ops-triage' });

    // Tao 4 ket noi khong dat ten (gia lap ro ket noi)
    for (let i = 0; i &lt; 4; i++) {
      const c = new Redis({ host: '127.0.0.1', port: diagServer.port });
      await c.ping();
      leakClients.push(c);
    }

    // Chup commandstats truoc &amp; sau khi chay tai (khong dung MONITOR)
    const beforeStats = await ops.info('commandstats');
    await ops.set('labflow:secret:session', 'TOP_SECRET_TOKEN_XYZ', 'EX', 60);
    for (let i = 0; i &lt; 15; i++) await ops.get('labflow:secret:session');
    const afterStats = await ops.info('commandstats');
    const cmdDiff = diffCommandStats(beforeStats, afterStats);
    const diffHasGet = cmdDiff.some((c) =&gt; c.cmd === 'get' &amp;&amp; c.deltaCalls &gt;= 15);
    const noSecretLeak = !JSON.stringify(cmdDiff).includes('TOP_SECRET_TOKEN_XYZ');

    // Tao 1 lenh chan cham ~25ms bang Lua de kich SLOWLOG + LATENCY
    await ops.eval('local t = tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000); while (tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000)) - t &lt; 25 do end; return 1', 0);

    // Nhoi bo nho toi muc cham tran maxmemory 3MB -&gt; OOM
    const blob = 'X'.repeat(32768);
    for (let i = 0; i &lt; 120; i++) {
      try { await ops.set(&#96;labflow:leak:&#36;{i}&#96;, blob); } catch { break; }
    }

    const triage = await runFiveMinuteTriage(ops);
    const shapes = classifyFailureShapes(triage, { cacheMissRate: 0.92, dbQpsSpike: true, pendingOldSec: 90 });
    const errMapOk =
      classifyWriteError('OOM command not allowed when used memory &gt; maxmemory') === 'OOM' &amp;&amp;
      classifyWriteError('MISCONF Redis is configured to save RDB snapshots') === 'MISCONF' &amp;&amp;
      classifyWriteError('NOREPLICAS Not enough good replicas to write') === 'NOREPLICAS';

    await ops.quit();

    check(
      'M8',
      'So tay chan doan 5 phut + hieu commandstats khong lo bi mat + 7 hinh dang hong hoc',
      triage.ping === 'PONG' &amp;&amp; triage.slowlogCount &gt;= 1 &amp;&amp; triage.latencyEvents.length &gt;= 1 &amp;&amp; triage.unnamedClients &gt;= 4 &amp;&amp; triage.writeProbe.category === 'OOM' &amp;&amp; diffHasGet &amp;&amp; noSecretLeak &amp;&amp; errMapOk &amp;&amp; shapes.includes('blocking_command') &amp;&amp; shapes.includes('memory_wall') &amp;&amp; shapes.includes('connection_leak') &amp;&amp; shapes.includes('app_stampede') &amp;&amp; shapes.includes('app_dead_worker'),
      &#96;slowlog=&#36;{triage.slowlogCount}, latencyEv=&#36;{triage.latencyEvents.length}, unnamed=&#36;{triage.unnamedClients}, writeProbe=&#36;{triage.writeProbe.category}, shapes=[&#36;{shapes.join(',')}]&#96;
    );
  } finally {
    for (const c of leakClients) c.disconnect();
    await diagServer.tat();
  }
}

async function main() {
  console.log(&#96;=== LabFlow Live Acceptance Tests (&#36;{peOnly ? 'PE 3h mode: M1-M3' : 'Full Capstone mode: M1-M8'}) ===&#96;);
  const mainServer = await batRedisTam(19121);
  try {
    await runCorePeTests(mainServer.port);
    if (!peOnly) await runExtendedTests(mainServer.port);
  } finally {
    await mainServer.tat();
  }

  const passed = results.filter((r) =&gt; r.ok).length;
  console.log(&#96;=== SUMMARY: &#36;{passed}/&#36;{results.length} PASSED ===&#96;);
  process.exit(passed === results.length ? 0 : 1);
}

main().catch((e) =&gt; {
  console.error('FATAL:', e.message);
  process.exit(1);
});
EOF

cat &gt; chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs &lt;&lt;'EOF'
// chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs
// [Tuy chon — Bat loi ma hong] 2 kich ban ma hong co chu y de tu chan doan &amp; sua:
//   Debug-A: Rate limiter dem ZCARD roi ZADD bang 2 lenh Node rieng -&gt; thung gioi han khi co 20 luot dong thoi.
//   Debug-B: Cache phien ban mac dinh &#96;?? '1'&#96; -&gt; va cham ngay voi lan INCR dau tien (0 -&gt; 1) gay du lieu oi.
// Cach chay: node chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs
// Dat khi: ca 2 bai chuyen tu [FAIL] sang [PASS] (SUMMARY: 2/2 PASSED).
import crypto from 'node:crypto';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { MockLabDb } from './db-mock.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 20s'); process.exit(1); }, 20000).unref();

// === DEBUG-A (MA HONG): Kiem ZCARD roi moi ZADD o Node -&gt; mo khe dua! ===
export class BuggyLoginRateLimiter {
  constructor(redis, { windowMs = 30000, limit = 3 } = {}) {
    this.redis = redis;
    this.windowMs = windowMs;
    this.limit = limit;
  }

  async allow(email) {
    const key = &#96;labflow:dbg:rl:&#36;{email}&#96;;
    const now = Date.now();
    // BUG: 3 lenh await tach roi -&gt; 20 request dong thoi deu thay count = 0 truoc khi ai kip ZADD!
    await this.redis.zremrangebyscore(key, '-inf', now - this.windowMs);
    const count = await this.redis.zcard(key);
    if (count &gt;= this.limit) return false;
    await this.redis.zadd(key, now, &#96;&#36;{now}:&#36;{crypto.randomUUID()}&#96;);
    await this.redis.pexpire(key, this.windowMs);
    return true;
  }
}

// === DEBUG-B (MA HONG): Mac dinh phien ban '1' khi khoa ver chua ton tai! ===
export class BuggyVersionedCache {
  constructor(redis, db) {
    this.redis = redis;
    this.db = db;
    this.verKey = 'labflow:dbg:rooms:ver';
  }

  async getRoomList(building) {
    // BUG: khi verKey chua co, GET tra null -&gt; fallback '1' -&gt; luu vao ...:v:1:A
    // Khi updateRoom goi INCR verKey, Redis tao tu 0 -&gt; 1, dung trung khoa ...:v:1:A cu!
    const ver = (await this.redis.get(this.verKey)) ?? '1';
    const key = &#96;labflow:dbg:rooms:v:&#36;{ver}:&#36;{building}&#96;;
    const cached = await this.redis.get(key);
    if (cached !== null) return JSON.parse(cached);
    const rows = await this.db.listRooms(building);
    await this.redis.set(key, JSON.stringify(rows), 'EX', 60);
    return rows;
  }

  async updateRoom(id, patch) {
    const updated = await this.db.updateRoom(id, patch);
    await this.redis.incr(this.verKey);
    return updated;
  }
}

async function main() {
  console.log('=== LabFlow Optional Debugging Challenges ===');
  const srv = await batRedisTam(19125);
  let passed = 0;
  try {
    const redis = new Redis({ host: '127.0.0.1', port: srv.port, connectionName: 'debug-challenges' });
    try {
      // Kiem Debug-A: 20 luot dong thoi voi limit = 3 -&gt; chi duoc phep dung 3 luot
      const rl = new BuggyLoginRateLimiter(redis, { windowMs: 30000, limit: 3 });
      const resA = await Promise.all(Array.from({ length: 20 }, () =&gt; rl.allow('sv@fpt.edu.vn')));
      const allowedA = resA.filter(Boolean).length;
      const okA = allowedA === 3;
      if (okA) passed++;
      console.log(&#96;[&#36;{okA ? 'PASS' : 'FAIL'}] Debug-A Non-atomic ZCARD+ZADD race -- allowed=&#36;{allowedA}/3 (expected 3)&#96;);

      // Kiem Debug-B: Doc danh sach -&gt; update A101 seats=35 -&gt; doc lai phai thay 35
      const cache = new BuggyVersionedCache(redis, new MockLabDb(1));
      await cache.getRoomList('A');
      await cache.updateRoom('A101', { seats: 35 });
      const after = await cache.getRoomList('A');
      const seats = after.find((r) =&gt; r.id === 'A101')?.seats;
      const okB = seats === 35;
      if (okB) passed++;
      console.log(&#96;[&#36;{okB ? 'PASS' : 'FAIL'}] Debug-B Version default '1' stale trap -- seatsAfterUpdate=&#36;{seats} (expected 35)&#96;);
    } finally {
      await redis.quit();
    }
  } finally {
    await srv.tat();
  }
  console.log(&#96;=== SUMMARY: &#36;{passed}/2 PASSED ===&#96;);
  process.exit(passed === 2 ? 0 : 1);
}

main().catch((e) =&gt; { console.error(e); process.exit(1); });
EOF</code></pre>

<p><strong>Bước 4 — Chạy kiểm thử nghiệm thu ngay trên khung khởi đầu trước khi sửa:</strong> bước này xác nhận môi trường hoạt động và cho bạn thấy rõ cả 8 hạng mục đang <code>[FAIL]</code> ở đúng tiêu chí nào:</p>

<pre><code class="language-bash">node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs</code></pre>

<div class="out">=== LabFlow Live Acceptance Tests (Full Capstone mode: M1-M8) ===
[FAIL] M1 Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open) -- burstDbReads=25, jitterVariants=1, nullDbReads=5, updatedSeats=35, listSynced=true, failOpen=false
[FAIL] M2 Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL) -- emailAllowed=20/3, ipAllowed=10/5, blockedByEmail=false, blockedByIp=false, ttlSet=false
[FAIL] M3 Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token) -- winners=0, wrongBlocked=false, rightExtend=false, fence=undefined-&gt;0, confirm2=false, staleRejected=false
[FAIL] M4 Bang xep hang co tran (Sorted Set) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE -- lbSize=0/4, top1=undefined(undefined), rankB202=undefined, uv1d=0, uv2d=0, hexpire=false, fieldTtl&gt;0=false
[FAIL] M5 Stream co tran + Consumer Group 2 tang + chong trung 2 trang thai + XAUTOCLAIM + DLQ -- cappedLen=0/20, sideEffects=0(kill9Rescued=false), dedup=0, dlq=0, pending=-1
[FAIL] M6 Cau hinh Production (maxmemory 65%, AOF, policy) + Kiem toan + Chon kien truc Ch 11 -- stateAudit=false, cacheAudit=false, badCaught=1, arch=cluster/cluster/cluster
[FAIL] M7 ACL it quyen nhat tren Redis song (tat default, 3 vai tro chay lenh that, ghi nhan ACL LOG) -- defaultOff=false, appOk=false, workerFlow=false, flushDenied=false, prefixDenied=false, monReadOnly=false, aclLogEntries=3
[FAIL] M8 So tay chan doan 5 phut + hieu commandstats khong lo bi mat + 7 hinh dang hong hoc -- slowlog=0, latencyEv=0, unnamed=0, writeProbe=OK, shapes=[]
=== SUMMARY: 0/8 PASSED ===</div>
<p><em>Lưu ý:</em> kết quả trên máy bạn sẽ khớp đúng 8 dòng <code>[FAIL]</code> và dòng <code>SUMMARY: 0/8 PASSED</code> vì khung khởi đầu chưa cài các phần <code>TODO</code>.</p>

<h3>🗺 Các mốc làm</h3>
<p>Làm lần lượt theo 7 chặng dưới đây — xong mốc nào chạy lại <code>test-acceptance.mjs</code> để thấy mốc đó chuyển sang <code>[PASS]</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">M1 (PE)</span><span class="lz-t">Cache phòng</span><span class="lz-d">Khoá có phiên bản (mặc định <code>'0'</code>), rắc nhiễu +0–20%, single-flight, <code>__NULL__</code>, ghi DB trước rồi <code>UNLINK</code>+<code>INCR</code>, fail-open.</span></div>
  <div class="lz-step"><span class="lz-k">M2 (PE)</span><span class="lz-t">Rate limit đăng nhập</span><span class="lz-d">Lua cửa sổ trượt nguyên tử kiểm đồng thời email (3) và IP (5) có <code>PEXPIRE</code> và <code>retryAfterMs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">M3 (PE)</span><span class="lz-t">Giữ chỗ bằng Lua</span><span class="lz-d">Hash giữ chỗ + bộ đếm hàng rào <code>INCR</code> + Lua kiểm chủ khi gia hạn/nhả + DB chặn phiếu cũ.</span></div>
  <div class="lz-step"><span class="lz-k">M4 (MR)</span><span class="lz-t">Xếp hạng &amp; HLL</span><span class="lz-d"><code>ZINCRBY</code>+<code>ZREMRANGEBYRANK</code> chặn trần, <code>PFADD</code>/<code>PFMERGE</code> có TTL, <code>HEXPIRE</code> Redis 7.4+.</span></div>
  <div class="lz-step"><span class="lz-k">M5 (MR)</span><span class="lz-t">Stream &amp; DLQ</span><span class="lz-d"><code>XADD</code> có trần, vòng 2 tầng <code>'0'</code>/<code>'&gt;'</code>, chống trùng 2 trạng thái <code>processing</code>&rarr;<code>done</code>, <code>XAUTOCLAIM</code> + DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">M6–M7 (MR)</span><span class="lz-t">Vận hành &amp; ACL</span><span class="lz-d">Cấu hình 65% RAM + kiểm toán, 3 vai trò ACL sống (tắt <code>default</code>), tư vấn kiến trúc Chương 11.</span></div>
  <div class="lz-step"><span class="lz-k">M8 (MR)</span><span class="lz-t">Chẩn đoán 5 phút</span><span class="lz-d"><code>PING</code>/<code>INFO</code>/<code>SLOWLOG</code>/<code>LATENCY</code>/<code>CLIENT LIST</code>/thử ghi, hiệu <code>commandstats</code>, 7 hình dáng hỏng hóc.</span></div>
</div>

<h4>Mốc 1 (PE) — <code>01-cache-service.mjs</code>: cache-aside không giẫm đạp, không xuyên thủng, không ôi</h4>
<p>Vì sao làm bước này: đoạn cache-aside 5 dòng quen thuộc biến mọi nhịp chập Redis thành lỗi 500, làm PostgreSQL sập khi 25 sinh viên cùng tải danh sách toà A, và để bot cào ID giả đánh thẳng xuống DB (<a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Ch 6.1–6.4</a>). Hãy cài rắc nhiễu TTL hướng lên (+0–20%), khoá một-lượt-duy-nhất kèm Lua nhả khoá an toàn, đệm dấu hiệu <code>__NULL__</code> (30 giây), ghi DB trước rồi pipeline <code>UNLINK</code> + <code>INCR</code> khoá <code>labflow:rooms:list:ver</code> (nhớ mặc định <code>'0'</code> khi khoá chưa tồn tại), và bọc <code>try/catch</code> suy giảm an toàn.</p>

<h4>Mốc 2 (PE) — <code>02-rate-limiter.mjs</code>: giới hạn tần suất đăng nhập nguyên tử bằng Lua</h4>
<p>Vì sao làm bước này: kiểm <code>ZCARD</code> rồi mới gọi <code>ZADD</code> từ Node mở khe hở đua cho cả 20 request dò mật khẩu lọt qua ngưỡng 3 lần (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Ch 3.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Ch 7.3</a>). Gom <code>ZREMRANGEBYSCORE</code> + <code>ZCARD</code> + <code>ZADD</code> + <code>PEXPIRE</code> vào đúng 1 script Lua và kiểm cả chiều <code>email</code> lẫn chiều <code>ip</code>.</p>

<h4>Mốc 3 (PE) — <code>03-room-hold.mjs</code>: giữ chỗ phòng TTL bằng Lua + mã hàng rào</h4>
<p>Vì sao làm bước này: <code>SET NX</code> + <code>DEL</code> trơn khiến tiến trình bị khựng có thể xoá nhầm phiếu giữ chỗ của sinh viên khác sau khi hết hạn, còn riêng TTL không ngăn được tiến trình tỉnh dậy muộn ghi đè xuống PostgreSQL (<a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Ch 7.5</a>). Kết hợp Hash giữ chỗ tạo nguyên tử trong Lua, gia hạn/nhả có kiểm token chủ sở hữu, và bộ đếm mã hàng rào đơn điệu tăng để <code>MockLabDb.confirmBooking</code> từ chối phiếu cũ.</p>

<h4>Mốc 4 (Mở rộng) — <code>04-analytics.mjs</code>: bảng xếp hạng có trần, HyperLogLog &amp; <code>HEXPIRE</code></h4>
<p>Vì sao làm bước này: bảng xếp hạng không chặn trần sẽ phình RAM vô hạn, đếm khách duy nhất bằng <code>SET</code> ngốn hàng trăm MB trong khi HyperLogLog chỉ ~12 KB (<a href="/courses/redis/learn?lessonSlug=rd-3-4-hyperloglog">Ch 3.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Ch 4.4</a>), còn bộ đếm trực tiếp theo từng trường Hash cần <code>HEXPIRE</code> của Redis 7.4+ có dò tương thích lúc chạy (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Ch 5.4</a>).</p>

<h4>Mốc 5 (Mở rộng) — <code>05-notify-stream.mjs</code>: Stream + nhóm tiêu thụ + chống trùng + DLQ</h4>
<p>Vì sao làm bước này: Pub/Sub mất sạch tin nhắn nếu worker khởi động lại đúng lúc deploy (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Ch 8.1</a>). Dựng Stream chặn trần ngay lúc ghi (<code>MAXLEN =</code>), vòng đọc 2 tầng (vét <code>'0'</code> rồi mới đọc <code>'&gt;'</code>), khoá chống trùng 2 trạng thái (<code>processing</code> TTL ngắn &rarr; <code>done</code> 3600 giây), và bộ quét <code>XPENDING</code> + <code>XAUTOCLAIM</code> cứu việc cả khi handler ném lỗi lẫn khi worker bị <code>kill -9</code>/OOM đồng thời chuyển tin độc sang DLQ (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Ch 8.3–8.4</a>).</p>

<h4>Mốc 6 &amp; 7 (Mở rộng) — <code>06-prod-ops.mjs</code>: cấu hình production, ACL sống &amp; chọn kiến trúc</h4>
<p>Vì sao làm bước này: đặt <code>maxmemory</code> sát 100% RAM khiến Linux giết Redis lúc <code>BGSAVE</code> fork (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Ch 9.3</a>), bật <code>allkeys-lru</code> trên máy chứa giữ chỗ/stream sẽ âm thầm xoá mất trạng thái (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Ch 9.2</a>), còn để trống tài khoản <code>default</code> trên mạng mở là nguyên nhân hàng đầu khiến Redis bị chiếm quyền (<a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Ch 10.2–10.3</a>). Hãy sinh và kiểm toán <code>redis-prod.conf</code>, dựng 3 vai trò ACL ít quyền nhất kèm <code>default off</code> trên Redis thật, và viết bộ tư vấn dung lượng Chương 11 (<a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">Ch 11.5</a>).</p>

<h4>Mốc 8 (Mở rộng) — <code>07-triage-runbook.mjs</code>: sổ tay chẩn đoán 5 phút &amp; 7 hình dáng</h4>
<p>Vì sao làm bước này: bấm restart trước sẽ xoá sạch <code>SLOWLOG</code> và bộ đếm sự cố (<a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Ch 12.1</a>), còn chạy <code>MONITOR</code> trên production vừa tụt thông lượng vừa làm lộ cookie/token người dùng (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Ch 12.3</a>). Xây bộ thu thập bằng chứng 5 phút, hàm chụp hiệu 2 mốc <code>INFO commandstats</code> và bộ phân loại 7 hình dáng hỏng hóc (4 lỗi Redis + 3 lỗi ứng dụng khi Redis vẫn xanh ở <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Ch 12.2</a>).</p>

<h4>Thử thách bắt lỗi tuỳ chọn — <code>debug-challenges.mjs</code>: chẩn đoán &amp; sửa 2 đoạn mã cố tình viết hỏng</h4>
<p>Thay vì chỉ đọc các bẫy trên giấy, bạn có thể tự chạy tái hiện và sửa hai lỗi thực chiến đã cài sẵn trong <code>chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs</code>:</p>
<ul>
  <li><strong>Debug-A (Rate limiter tách rời <code>ZCARD</code> và <code>ZADD</code>):</strong> <code>BuggyLoginRateLimiter.allow()</code> gọi <code>zremrangebyscore</code>, <code>zcard</code> và <code>zadd</code> thành các lệnh <code>await</code> riêng ở Node. Khi 20 luồng chạy đồng thời với <code>limit = 3</code>, tất cả đều đọc thấy <code>count = 0</code> trước khi ai kịp <code>ZADD</code>, làm lọt cả 20 lượt. Hãy gom toàn bộ vào đúng một script Lua nguyên tử.</li>
  <li><strong>Debug-B (Bẫy mặc định phiên bản <code>'1'</code> gây dữ liệu ôi):</strong> <code>BuggyVersionedCache.getRoomList()</code> dùng <code>?? '1'</code> khi khoá phiên bản chưa tồn tại. Lượt đọc đầu lưu <code>seats=30</code> vào <code>...:v:1:A</code>; khi <code>updateRoom</code> gọi <code>INCR</code> (khởi tạo <code>0 &rarr; 1</code>), khoá mới đụng trúng khoá cũ nên vẫn trả về <code>30</code> thay vì <code>35</code>. Hãy sửa giá trị mặc định để lần <code>INCR</code> đầu tiến từ <code>0 &rarr; 1</code>.</li>
</ul>

<pre><code class="language-bash"># Reproduce both planted bugs live on temporary Redis
node chay/rd-du-an-cuoi-khoa/khoi-dau/debug-challenges.mjs</code></pre>

<div class="out">=== LabFlow Optional Debugging Challenges ===
[FAIL] Debug-A Non-atomic ZCARD+ZADD race -- allowed=20/3 (expected 3)
[FAIL] Debug-B Version default '1' stale trap -- seatsAfterUpdate=30 (expected 35)
=== SUMMARY: 0/2 PASSED ===</div>
<p><strong>Đạt khi (luyện thêm tuỳ chọn):</strong> sửa xong cả hai lớp trong <code>debug-challenges.mjs</code> và chạy lại cho kết quả <code>[PASS] Debug-A ... allowed=3/3</code>, <code>[PASS] Debug-B ... seatsAfterUpdate=35</code> và <code>=== SUMMARY: 2/2 PASSED ===</code> (mã thoát <code>0</code>).</p>

<h3>🧪 Kiểm thử nghiệm thu</h3>
<p>Chạy bộ kiểm thử nghiệm thu theo <strong>chế độ PE 3 giờ</strong> hoặc <strong>chế độ Đồ án đầy đủ</strong> để tự chấm từng mốc:</p>

<pre><code class="language-bash"># Thể thức A — Kiểm thử nghiệm thu PE 3 giờ (M1–M3)
node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs --mode=pe

# Thể thức B — Kiểm thử nghiệm thu Đồ án đầy đủ (M1–M8)
node chay/rd-du-an-cuoi-khoa/khoi-dau/test-acceptance.mjs</code></pre>

<p><strong>Output mong đợi khi đạt Thể thức A (PE 3 giờ):</strong></p>
<div class="out">=== LabFlow Live Acceptance Tests (PE 3h mode: M1-M3) ===
[PASS] M1 Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open) -- burstDbReads=1, jitterVariants=7, nullDbReads=1, updatedSeats=35, listSynced=true, failOpen=true
[PASS] M2 Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL) -- emailAllowed=3/3, ipAllowed=5/5, blockedByEmail=true, blockedByIp=true, ttlSet=true
[PASS] M3 Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token) -- winners=1, wrongBlocked=true, rightExtend=true, fence=1-&gt;2, confirm2=true, staleRejected=true
=== SUMMARY: 3/3 PASSED ===</div>

<p><strong>Output mong đợi khi đạt Thể thức B (Đồ án đầy đủ):</strong></p>
<div class="out">=== LabFlow Live Acceptance Tests (Full Capstone mode: M1-M8) ===
[PASS] M1 Cache danh sach &amp; chi tiet phong (stampede, jitter, null sentinel, invalidation, fail-open) -- burstDbReads=1, jitterVariants=5, nullDbReads=1, updatedSeats=35, listSynced=true, failOpen=true
[PASS] M2 Gioi han tan suat dang nhap nguyen tu bang Lua (email + IP + TTL) -- emailAllowed=3/3, ipAllowed=5/5, blockedByEmail=true, blockedByIp=true, ttlSet=true
[PASS] M3 Giu cho phong bang Lua + chong nha nham + ma hang rao (fencing token) -- winners=1, wrongBlocked=true, rightExtend=true, fence=1-&gt;2, confirm2=true, staleRejected=true
[PASS] M4 Bang xep hang co tran (Sorted Set) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE -- lbSize=4/4, top1=A201(8), rankB202=2, uv1d=250, uv2d=400, hexpire=true, fieldTtl&gt;0=true
[PASS] M5 Stream co tran + Consumer Group 2 tang + chong trung 2 trang thai + XAUTOCLAIM + DLQ -- cappedLen=20/20, sideEffects=3(kill9Rescued=true), dedup=1, dlq=1, pending=0
[PASS] M6 Cau hinh Production (maxmemory 65%, AOF, policy) + Kiem toan + Chon kien truc Ch 11 -- stateAudit=true, cacheAudit=true, badCaught=5, arch=standalone/sentinel/cluster
[PASS] M7 ACL it quyen nhat tren Redis song (tat default, 3 vai tro chay lenh that, ghi nhan ACL LOG) -- defaultOff=true, appOk=true, workerFlow=true, flushDenied=true, prefixDenied=true, monReadOnly=true, aclLogEntries=7
[PASS] M8 So tay chan doan 5 phut + hieu commandstats khong lo bi mat + 7 hinh dang hong hoc -- slowlog=1, latencyEv=1, unnamed=4, writeProbe=OOM, shapes=[blocking_command,memory_wall,connection_leak,app_stampede,app_dead_worker]
=== SUMMARY: 8/8 PASSED ===</div>

<p><em>Lưu ý giá trị biến thiên theo máy:</em> trên máy bạn, <code>jitterVariants</code> (ngẫu nhiên trong khoảng 4..13), <code>uv1d</code>/<code>uv2d</code> (sai số HyperLogLog ±0,81%), <code>aclLogEntries</code> và số dòng <code>slowlog</code>/<code>latencyEv</code> (<code>&gt;= 1</code>) có thể chênh nhẹ. Mọi phép kiểm trong <code>test-acceptance.mjs</code> chỉ so các bất biến ổn định. <strong>Đạt khi:</strong> Thể thức A in <code>SUMMARY: 3/3 PASSED</code> (mã thoát <code>0</code>); Thể thức B in <code>SUMMARY: 8/8 PASSED</code> (mã thoát <code>0</code>).</p>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm minh bạch bằng kết quả bộ kiểm thử nghiệm thu kết hợp soát mã nguồn:</p>

<table>
  <thead>
    <tr>
      <th>Mốc &amp; Tiêu chí chấm</th>
      <th>Điểm</th>
      <th>Cách tự kiểm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>M1 · Cache phòng</strong> — khoá có phiên bản, rắc nhiễu +0–20%, single-flight + Lua nhả khoá, dấu hiệu <code>__NULL__</code>, ghi DB trước rồi <code>UNLINK</code>+<code>INCR</code>, fail-open</td>
      <td>1.5</td>
      <td><code>[PASS] M1</code>: <code>burstDbReads=1</code>, <code>nullDbReads=1</code>, <code>updatedSeats=35</code>, <code>listSynced=true</code>, <code>failOpen=true</code></td>
    </tr>
    <tr>
      <td><strong>M2 · Rate limit đăng nhập</strong> — 1 script Lua cửa sổ trượt nguyên tử cho cả email lẫn IP, có <code>PEXPIRE</code> và <code>retryAfterMs</code></td>
      <td>1.5</td>
      <td><code>[PASS] M2</code>: <code>emailAllowed=3/3</code>, <code>ipAllowed=5/5</code>, <code>ttlSet=true</code> dưới 20 luồng đồng thời</td>
    </tr>
    <tr>
      <td><strong>M3 · Giữ chỗ Lua &amp; mã hàng rào</strong> — Hash giữ chỗ nguyên tử, gia hạn/nhả có kiểm chủ trong Lua, mã hàng rào chặn phiếu cũ ở DB</td>
      <td>1.5</td>
      <td><code>[PASS] M3</code>: <code>winners=1</code>, <code>wrongBlocked=true</code>, <code>fence=1-&gt;2</code>, <code>staleRejected=true</code></td>
    </tr>
    <tr>
      <td><strong>M4 · Phân tích &amp; <code>HEXPIRE</code></strong> — Sorted Set chặn trần lúc ghi, HyperLogLog <code>PFMERGE</code> có TTL, <code>HEXPIRE</code> Redis 7.4+ có dò tương thích</td>
      <td>1.0</td>
      <td><code>[PASS] M4</code>: <code>lbSize=4/4</code>, <code>rankB202=2</code>, <code>uv2d</code> trong [385..415], <code>fieldTtl&gt;0=true</code></td>
    </tr>
    <tr>
      <td><strong>M5 · Stream &amp; DLQ</strong> — <code>XADD</code> có trần, vòng đọc 2 tầng <code>'0'</code>/<code>'&gt;'</code>, chống trùng 2 trạng thái <code>processing</code>&rarr;<code>done</code>, <code>XAUTOCLAIM</code> cứu cả <code>kill -9</code>, đẩy tin độc sang DLQ</td>
      <td>1.5</td>
      <td><code>[PASS] M5</code>: <code>cappedLen=20/20</code>, <code>sideEffects=3(kill9Rescued=true)</code>, <code>dedup=1</code>, <code>dlq=1</code>, <code>pending=0</code></td>
    </tr>
    <tr>
      <td><strong>M6 · Cấu hình production &amp; dung lượng</strong> — trần RAM 65%, chọn đúng policy &amp; AOF theo vai trò, kiểm toán bắt &ge; 4 lỗi, tư vấn kiến trúc Chương 11 đúng</td>
      <td>1.0</td>
      <td><code>[PASS] M6</code>: <code>stateAudit=true</code>, <code>cacheAudit=true</code>, <code>badCaught&gt;=4</code>, <code>standalone/sentinel/cluster</code></td>
    </tr>
    <tr>
      <td><strong>M7 · ACL ít quyền nhất trên Redis sống</strong> — tắt <code>default</code>, 3 vai trò chạy trọn lệnh thật (<code>+command|info</code>, <code>+unlink</code>), ghi nhận lệnh bị chặn trong <code>ACL LOG</code></td>
      <td>1.0</td>
      <td><code>[PASS] M7</code>: <code>defaultOff=true</code>, <code>appOk=true</code>, <code>workerFlow=true</code>, <code>flushDenied=true</code>, <code>monReadOnly=true</code></td>
    </tr>
    <tr>
      <td><strong>M8 · Sổ tay chẩn đoán 5 phút &amp; 7 hình dáng</strong> — thu bằng chứng không restart, hiệu <code>commandstats</code> không lộ bí mật, phân loại lỗi ghi &amp; 7 hình dáng</td>
      <td>1.0</td>
      <td><code>[PASS] M8</code>: <code>writeProbe=OOM</code>, <code>slowlog&gt;=1</code>, <code>unnamed&gt;=4</code>, phân loại đúng đủ 5 hình dáng gieo vào</td>
    </tr>
    <tr>
      <td><strong>Tổng</strong></td>
      <td>10</td>
      <td>Thang PE 3 giờ: <code>(M1+M2+M3) / 4,5 &times; 10</code> — đạt &ge; 6,0/10 thang PE (&ge; 2,7/4,5 điểm lõi) kèm mã sạch, <code>3/3 PASSED</code> = 10/10 thang PE; Đồ án đầy đủ: 8/8 PASS (10/10)</td>
    </tr>
  </tbody>
</table>

<p><strong>Mức liệt tự động (0 điểm phần tương ứng dù bài kiểm có thể xanh một phần):</strong></p>
<table>
  <thead>
    <tr>
      <th>Lỗi nghiêm trọng (mức liệt)</th>
      <th>Xử lý điểm</th>
      <th>Vì sao gây sự cố thật ở production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Dùng <code>KEYS *</code>, <code>FLUSHDB</code> hoặc <code>FLUSHALL</code> trong mã ứng dụng/xoá cache</td>
      <td>0 điểm M1</td>
      <td>Làm đứng luồng đơn của Redis hoặc quét sạch phiên đăng nhập, rate limit và phiếu giữ chỗ</td>
    </tr>
    <tr>
      <td>Dùng <code>DEL</code> trơn để nhả khoá/giữ chỗ mà không kiểm token chủ bằng Lua</td>
      <td>0 điểm M1/M3</td>
      <td>Tiến trình chậm có thể xoá nhầm khoá của sinh viên mới, gây đặt trùng phòng</td>
    </tr>
    <tr>
      <td>Cấu hình <code>bind 0.0.0.0</code>, <code>protected-mode no</code>, mở tài khoản <code>default</code> hoặc nhúng mật khẩu thật vào mã</td>
      <td>0 điểm M6/M7</td>
      <td>Bị chiếm quyền từ xa hoặc lộ khoá bí mật production</td>
    </tr>
    <tr>
      <td>Đặt <code>allkeys-lru</code> cho máy chứa giữ chỗ/stream, hoặc đặt <code>maxmemory &gt; 75%</code> RAM</td>
      <td>0 điểm M6</td>
      <td>Âm thầm xoá nhầm khoá/việc đang chạy hoặc bị Linux OOM killer giết (<code>exit 137</code>) lúc <code>fork</code></td>
    </tr>
    <tr>
      <td>Dùng <code>MONITOR</code> trong script chẩn đoán hoặc restart Redis trước khi thu <code>SLOWLOG</code>/<code>INFO</code></td>
      <td>0 điểm M8</td>
      <td>Làm lộ token/dữ liệu người dùng, tụt thông lượng hoặc xoá sạch dấu vết điều tra</td>
    </tr>
  </tbody>
</table>

<h4>Nộp gì &amp; lệnh tự rà soát mức liệt</h4>
<p><strong>Hồ sơ nộp bài ("Nộp gì"):</strong> nộp một kho Git sạch hoặc tệp nén zip (loại trừ <code>node_modules/</code> và tuyệt đối không chứa bí mật production thật) gồm:</p>
<ul>
  <li><strong>Thể thức A (PE 3 giờ):</strong> 3 tệp lõi đã hoàn thiện (<code>01-cache-service.mjs</code>, <code>02-rate-limiter.mjs</code>, <code>03-room-hold.mjs</code>) + output terminal đã lưu của <code>test-acceptance.mjs --mode=pe</code> + kết quả lệnh tự rà tĩnh.</li>
  <li><strong>Thể thức B (Đồ án đầy đủ):</strong> trọn bộ 7 tệp <code>.mjs</code> đã hoàn thiện (<code>01-cache-service.mjs</code> tới <code>07-triage-runbook.mjs</code>) + output terminal của <code>test-acceptance.mjs</code> (<code>8/8 PASSED</code>) + kết quả lệnh tự rà tĩnh (+ tệp <code>debug-challenges.mjs</code> đã sửa nếu làm thêm).</li>
</ul>
<p><strong>Lệnh tự động rà các mức liệt kiểm được bằng chữ:</strong> chạy lệnh dưới đây trên 7 tệp của bạn trước khi nộp — bài sạch phải trả về <strong>0 dòng khớp</strong> (mã thoát của <code>grep</code> là <code>1</code>):</p>

<pre><code class="language-bash"># Automated static disqualifier scan (0 matches / exit code 1 = clean)
grep -nE 'KEYS &#92;*|FLUSHDB|FLUSHALL|MONITOR|&#92;.del&#92;(' chay/rd-du-an-cuoi-khoa/khoi-dau/0[1-7]-*.mjs</code></pre>

<p><strong>Danh sách tự soát mã trước khi chấm đạt "mã sạch":</strong></p>
<ul>
  <li>Lệnh <code>grep</code> phía trên trả 0 dòng (dùng <code>UNLINK</code> và khoá có phiên bản thay <code>DEL</code>/<code>KEYS *</code>, dùng hiệu <code>INFO commandstats</code> thay <code>MONITOR</code>).</li>
  <li>Mọi khoá Redis đều mang tiền tố <code>labflow:</code> và mọi khoá tạm (cache, rate limit, giữ chỗ, dedup, HLL theo ngày) đều đặt TTL rõ ràng.</li>
  <li>Mọi script Lua đều truyền khoá qua <code>KEYS[]</code> và tham số qua <code>ARGV[]</code> (không nội suy chuỗi đầu vào người dùng vào mã Lua).</li>
  <li><code>applyLeastPrivilegeAcls</code> tắt <code>user default off</code> và chỉ cấp đúng quyền/tiền tố tối thiểu (không nhúng mật khẩu thật hay địa chỉ production).</li>
</ul>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — đặt phiên bản mặc định là <code>'1'</code> khi khoá chưa tồn tại làm hỏng ngay lần vô hiệu hoá đầu tiên!</strong> Lúc mới khởi động, <code>GET labflow:rooms:list:ver</code> trả <code>null</code>. Nếu mã viết <code>v ?? '1'</code>, lượt đọc đầu sẽ cache vào khoá <code>...:v:1:A</code>. Sau đó khi <code>updateRoom</code> gọi <code>INCR labflow:rooms:list:ver</code>, Redis khởi tạo khoá chưa có từ <code>0</code> lên <code>1</code> — trùng khít với khoá <code>...:v:1:A</code> cũ đang chứa dữ liệu ôi! Luôn đặt mặc định là <code>'0'</code> để lần <code>INCR</code> đầu tiên đẩy <code>0 &rarr; 1</code>.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — góc kẻ xấu (hacker): xuyên thủng cache, nhồi mật khẩu và chiếm cổng 6379 mở toang.</strong> Ba đòn tấn công hay gặp ngay khi đồ án sinh viên vừa mở ra Internet: (1) bot cào hàng loạt ID phòng không tồn tại (<code>/rooms/fake-99999</code>) xuyên thẳng qua cache làm chết PostgreSQL — chặn bằng đệm <code>__NULL__</code> có TTL ngắn; (2) bot dò mật khẩu thử hàng trăm email từ một IP hoặc một email từ nhiều IP — đó là lý do M2 kiểm nguyên tử CẢ chiều email lẫn chiều IP trong Lua; (3) để lộ cổng <code>6379</code> trên <code>0.0.0.0</code> kèm user <code>default</code> bật sẵn sẽ bị bot tự động quét và chạy <code>FLUSHALL</code> chỉ sau vài phút — chặn bằng <code>bind 127.0.0.1</code>, <code>protected-mode yes</code> và ACL ít quyền nhất tắt <code>default</code>.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — gộp chung cache và trạng thái dưới chính sách <code>allkeys-lru</code> làm bốc hơi khoá giữ chỗ.</strong> Khi RAM chạm trần, bộ đẩy khoá của Redis không phân biệt đâu là mục cache vứt được, đâu là phiếu giữ chỗ phòng hay hàng đợi thông báo. Bật <code>allkeys-lru</code> trên cùng một máy Redis sẽ âm thầm xoá phiếu giữ chỗ của sinh viên đang bấm xác nhận, mở đường cho đặt trùng. Hãy tách riêng vai trò cache (<code>volatile-lfu</code>) với vai trò trạng thái (<code>noeviction</code> + kỷ luật TTL/chặn trần).</p>
</div>

<ul>
  <li><strong>Triệu chứng:</strong> <code>ioredis</code> in cảnh báo <code>Skipping the ready check because INFO command fails: NOPERM</code> khi đăng nhập bằng <code>labflow_app</code>. <strong>Nguyên nhân:</strong> mặc định <code>ioredis</code> tự gọi <code>INFO</code> khi vừa kết nối, mà trong Redis lệnh <code>INFO</code> thuộc nhóm <code>@dangerous</code> nên vai trò chặn <code>-@dangerous</code> sẽ từ chối <code>INFO</code>. <strong>Cách sửa:</strong> truyền <code>enableReadyCheck: false</code> cho các kết nối ACL bị giới hạn.</li>
  <li><strong>Triệu chứng:</strong> <code>XADD MAXLEN ~ 20</code> trên stream nhỏ vẫn còn 25 mục. <strong>Nguyên nhân:</strong> cắt xấp xỉ <code>~</code> chỉ cắt trọn từng nút macro listpack (mặc định ~100 mục). <strong>Cách sửa:</strong> dùng cắt chính xác <code>MAXLEN = 20</code> khi cần trần chặt cho stream nhỏ, còn stream lớn ngoài production (ví dụ <code>100.000</code> mục) dùng <code>MAXLEN ~</code>.</li>
  <li><strong>Triệu chứng:</strong> Tin độc nằm mãi trong PEL, hoặc tin từ worker chết hẳn (<code>kill -9</code>/OOM) bị tưởng là tin trùng rồi <code>XACK</code> mất luôn. <strong>Nguyên nhân:</strong> gọi <code>XACK</code> trong <code>finally</code> làm rơi tin lỗi; đặt khoá chống trùng 1 trạng thái (TTL 1 giờ) trước <code>handler</code> chỉ kịp gỡ khi ném ngoại lệ chứ không gỡ được khi tiến trình chết đột ngột. <strong>Cách sửa:</strong> đánh dấu 2 trạng thái — đặt <code>processing</code> với TTL ngắn <code>PX</code> trước <code>handler</code>, chuyển sang <code>done</code> (<code>EX 3600</code>) rồi mới <code>XACK</code> sau khi <code>handler</code> xong, <code>UNLINK</code> khi ném lỗi, và chỉ coi là tin trùng để <code>XACK</code> bỏ qua khi trạng thái là <code>done</code>.</li>
  <li><strong>Triệu chứng:</strong> Khoá rate limit hoặc giữ chỗ bỗng có <code>TTL = -1</code> (sống vĩnh viễn). <strong>Nguyên nhân:</strong> gọi <code>SET</code> thường đè lên khoá cũ sẽ âm thầm xoá TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Ch 2.2</a>). <strong>Cách sửa:</strong> luôn gắn <code>EX</code>/<code>PX</code> hoặc <code>PEXPIRE</code> trong cùng lệnh/script Lua.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ kiến trúc (chỉ mở khi kẹt)</summary>
  <ul>
    <li><strong>M1 (Cache):</strong> vẽ trục thời gian của 25 lượt đọc đồng thời cộng 1 lượt sửa phòng. Nhớ thứ tự vàng Chương 6: ghi PostgreSQL TRƯỚC, rồi pipeline <code>UNLINK</code> (chi tiết) + <code>INCR</code> (phiên bản danh sách). Nhớ mặc định phiên bản khi khoá chưa có là <code>'0'</code>.</li>
    <li><strong>M2 (Rate limit):</strong> hình dung một Sorted Set lưu <code>score = nowMs</code> và <code>member = nowMs:uuid</code>. Mọi phần tử có điểm <code>&lt;= nowMs - windowMs</code> đã ra ngoài cửa sổ nên xoá trước rồi mới đếm bằng <code>ZCARD</code>.</li>
    <li><strong>M3 (Giữ chỗ):</strong> vì sao 1 script Lua cần 2 khoá (<code>KEYS[1]</code> Hash giữ chỗ, <code>KEYS[2]</code> bộ đếm hàng rào)? Vì kiểm <code>EXISTS</code>, tăng mã hàng rào, ghi <code>HSET</code> và đặt <code>PEXPIRE</code> phải diễn ra như một thao tác không thể tách rời.</li>
    <li><strong>M5 (Stream):</strong> đọc <code>XPENDING</code> TRƯỚC khi gọi <code>XAUTOCLAIM</code> để biết mỗi mục đã được giao bao nhiêu lần, rồi cộng thêm <code>1</code> cho lần đòi việc hiện tại.</li>
    <li><strong>M6 (Cấu hình &amp; Kiến trúc):</strong> tính <code>maxmemory = Math.floor(totalRedisBudgetMb * 0.65)</code> (chừa 35% cho <code>fork</code> CoW), còn <code>auditProductionConfig</code> báo lỗi khi vượt <code>75%</code>. Đổi đồng thời policy và persistence theo <code>role</code>: <code>cache</code> dùng <code>volatile-lfu</code> + <code>appendonly: 'no'</code> (mất thì nạp lại từ PostgreSQL), còn <code>state</code> dùng <code>noeviction</code> + <code>appendonly: 'yes'</code> (<code>everysec</code>). Trong <code>adviseArchitecture</code>, chỉ chọn <code>cluster</code> khi <code>datasetGb &gt; nodeRamGb * 0.65</code> HOẶC <code>opsPerSec &gt; 80000</code>; ngược lại nếu <code>needsHa</code> bật thì chọn <code>sentinel</code>, còn lại chọn <code>standalone</code>.</li>
  </ul>
</details>

<details>
  <summary>Gợi ý 2 — Lệnh Redis và khung Lua cụ thể</summary>
  <ul>
    <li><strong>M1 single-flight:</strong> <code>SET lockKey token PX 3000 NX</code>; bên đến sau thăm dò <code>GET key</code> tối đa 15 lần × 20 ms; bên giữ khoá nhả bằng Lua kiểm <code>redis.call("GET", KEYS[1]) == ARGV[1]</code> rồi <code>UNLINK</code>.</li>
    <li><strong>M2 giá trị trả về của Lua:</strong> trả <code>{0, count, retryAfter}</code> khi bị chặn (tính <code>retryAfter</code> từ mốc cũ nhất lấy bằng <code>ZRANGE key 0 0 WITHSCORES</code> cộng <code>windowMs - now</code>), hoặc <code>{1, count + 1, 0}</code> khi cho qua. Luôn gọi <code>PEXPIRE key windowMs</code> ở cả hai nhánh.</li>
    <li><strong>M4 Phân tích:</strong> chặn trần bảng xếp hạng ngay lúc ghi bằng <code>pipe.zincrby(lbKey, 1, roomId); pipe.zremrangebyrank(lbKey, 0, -(maxSize + 1));</code>. Với HyperLogLog nhiều ngày, <code>PFMERGE</code> vào khoá tạm có TTL 60 giây, gọi <code>PFCOUNT</code> rồi <code>UNLINK</code> trong <code>finally</code>. Với <code>HEXPIRE</code>, kiểm <code>COMMAND INFO hexpire</code> trước rồi gọi <code>redis.call('HEXPIRE', key, String(sec), 'FIELDS', '1', field)</code>.</li>
    <li><strong>M5 cấu trúc <code>XPENDING</code> &amp; dedup 2 trạng thái:</strong> <code>redis.xpending(streamKey, group, '-', '+', 50)</code> trả về mảng các dòng <code>[id, consumer, idleMs, deliveryCount]</code> — lấy <code>row[0] &rarr; Number(row[3])</code> trước khi gọi <code>XAUTOCLAIM</code>. Dùng <code>SET dedupKey 'processing' PX &lt;processingTtlMs&gt; NX</code> trước <code>handler</code> và <code>SET dedupKey 'done' EX 3600</code> sau khi xong.</li>
    <li><strong>M7 ACL:</strong> cấp cho <code>labflow_app</code> <code>~labflow:* +@read +@write +@scripting +command|info -@dangerous -@admin</code> (<code>+command|info</code> giúp <code>supportsHexpire()</code> chạy được!) và <code>labflow_worker</code> <code>~labflow:stream:* ~labflow:dedup:* +@stream +@string +unlink -@dangerous -@admin</code> (<code>+unlink</code> để worker gỡ khoá dedup khi lỗi!), rồi kết bằng <code>admin.acl('SETUSER', 'default', 'off')</code>.</li>
    <li><strong>M8 thứ tự trường <code>SLOWLOG</code> &amp; <code>LATENCY</code>:</strong> mỗi mục <code>SLOWLOG GET 10</code> là <code>[id, unixTs, durationUsec, cmdArray, clientAddr, clientName]</code> (lấy <code>e[0]</code>, <code>e[2]</code>, <code>e[3][0]</code>); mỗi mục <code>LATENCY LATEST</code> là <code>[eventName, timestamp, latestMs, maxMs]</code> (lấy <code>e[0]</code>, <code>Number(e[2])</code>, <code>Number(e[3])</code>).</li>
  </ul>
</details>

<details>
  <summary>Gợi ý 3 — Những góc cạnh hay làm rớt kiểm thử nghiệm thu</summary>
  <ul>
    <li><strong>M1 fail-open:</strong> bọc <code>try/catch</code> quanh MỌI lệnh Redis (<code>GET</code> đầu, <code>SET</code> khoá lock, <code>SET</code> ghi cache sau khi đọc DB, và pipeline trong <code>updateRoom</code>) để khi Redis sập thì tăng <code>metrics.degradedFallbacks</code> và trả dữ liệu từ <code>db</code> thay vì văng lỗi.</li>
    <li><strong>M3 chốt giữ chỗ cũ:</strong> trong <code>confirmHold</code>, kiểm <code>HMGET holdKey owner token fencingToken</code> khớp chủ sở hữu trước khi gọi <code>db.confirmBooking</code>, rồi gọi <code>releaseHold</code> khi chốt thành công.</li>
    <li><strong>M5 chống trùng 2 trạng thái khi worker chết đột ngột:</strong> giữ chỗ <code>labflow:dedup:&lt;eventId&gt;</code> bằng <code>SET dedupKey 'processing' PX this.processingTtlMs NX</code> TRƯỚC khi gọi <code>handler</code>. Nếu <code>SET NX</code> trả <code>null</code>, kiểm <code>GET dedupKey</code>: CHỈ bỏ qua và <code>XACK</code> khi giá trị là <code>'done'</code> (tuyệt đối không <code>XACK</code> khi còn <code>'processing'</code>). Khi <code>handler</code> xong thì ghi đè <code>SET dedupKey 'done' EX 3600</code> rồi mới <code>XACK</code>; khi ném lỗi thì <code>UNLINK dedupKey</code> để thử lại ngay. Nếu tiến trình bị <code>kill -9</code>/OOM, TTL ngắn của <code>'processing'</code> tự hết hạn để <code>XAUTOCLAIM</code> cứu và chạy lại được!</li>
    <li><strong>M8 chẩn đoán:</strong> tách dòng <code>INFO commandstats</code> khớp <code>^cmdstat_([^:]+):calls=(&#92;d+),usec=(&#92;d+)</code> rồi lấy hiệu <code>after - before</code>. Đếm kết nối không tên trong <code>CLIENT LIST</code> bằng cách kiểm <code>name=</code> rỗng.</li>
  </ul>
</details>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong (mã đầy đủ + output chạy thật + giải thích vì sao)</summary>
  <p>Dưới đây là toàn bộ lời giải tham khảo khớp nguyên văn thư mục <code>chay/rd-du-an-cuoi-khoa/giai/</code>, đã chạy thật vượt <strong>3/3 bài PE</strong> và <strong>8/8 bài Đồ án</strong> trên Redis 8.2.2 + <code>ioredis</code> 5.11.1.</p>

  <h4>1. <code>01-cache-service.mjs</code> — Cache-aside, single-flight, dấu hiệu rỗng &amp; fail-open</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/01-cache-service.mjs
// [PE - M1] Loi giai: Bo dem danh sach &amp; chi tiet phong LabFlow (Chuong 1, 2, 6).
import crypto from 'node:crypto';

export const NULL_SENTINEL = '__NULL__';
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const RELEASE_LOCK_LUA = &#96;
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("UNLINK", KEYS[1])
end
return 0
&#96;;

export class RoomCacheService {
  constructor(redis, db, opts = {}) {
    this.redis = redis;
    this.db = db;
    this.baseTtlSec = opts.baseTtlSec ?? 60;
    this.nullTtlSec = opts.nullTtlSec ?? 30;
    this.verKey = 'labflow:rooms:list:ver';
    this.metrics = { hits: 0, misses: 0, nullHits: 0, degradedFallbacks: 0 };
  }

  // Rac nhieu TTL huong len (+0..20%) de chong het han dong loat (Chuong 6.3)
  jitterTtl(baseSec = this.baseTtlSec) {
    return baseSec + Math.floor(Math.random() * Math.max(1, Math.ceil(baseSec * 0.2) + 1));
  }

  async _getListVersion() {
    const v = await this.redis.get(this.verKey);
    // Mac dinh '0' (KHONG phai '1') vi INCR tren khoa chua ton tai khoi tao tu 0 -&gt; 1
    return v ?? '0';
  }

  async getRoomList(building = 'ALL') {
    let key;
    try {
      const ver = await this._getListVersion();
      key = &#96;labflow:rooms:list:v:&#36;{ver}:&#36;{building}&#96;;
      const cached = await this.redis.get(key);
      if (cached !== null) {
        this.metrics.hits++;
        return JSON.parse(cached);
      }
    } catch {
      this.metrics.degradedFallbacks++;
      return this.db.listRooms(building);
    }

    // Truot cache -&gt; dung single-flight lock chong giam dap (Chuong 6.3)
    const lockKey = &#96;labflow:lock:&#36;{key}&#96;;
    const token = crypto.randomUUID();
    let locked = false;
    try {
      locked = (await this.redis.set(lockKey, token, 'PX', 3000, 'NX')) === 'OK';
    } catch {
      this.metrics.degradedFallbacks++;
      return this.db.listRooms(building);
    }

    if (locked) {
      try {
        this.metrics.misses++;
        const rows = await this.db.listRooms(building);
        try {
          await this.redis.set(key, JSON.stringify(rows), 'EX', this.jitterTtl(this.baseTtlSec));
        } catch {
          this.metrics.degradedFallbacks++;
        }
        return rows;
      } finally {
        await this.redis.eval(RELEASE_LOCK_LUA, 1, lockKey, token).catch(() =&gt; {});
      }
    }

    // Khach den sau: cho co tran (toi da 15 lan x 20ms = 300ms) de doc ket qua tu nguoi giu lock
    for (let i = 0; i &lt; 15; i++) {
      await sleep(20);
      try {
        const retry = await this.redis.get(key);
        if (retry !== null) {
          this.metrics.hits++;
          return JSON.parse(retry);
        }
      } catch {
        break;
      }
    }
    this.metrics.misses++;
    return this.db.listRooms(building);
  }

  async getRoomById(id) {
    const key = &#96;labflow:rooms:item:&#36;{id}&#96;;
    try {
      const cached = await this.redis.get(key);
      if (cached === NULL_SENTINEL) {
        this.metrics.nullHits++;
        return null;
      }
      if (cached !== null) {
        this.metrics.hits++;
        return JSON.parse(cached);
      }
    } catch {
      this.metrics.degradedFallbacks++;
      return this.db.findRoomById(id);
    }

    this.metrics.misses++;
    const room = await this.db.findRoomById(id);
    try {
      if (room === null) {
        await this.redis.set(key, NULL_SENTINEL, 'EX', this.jitterTtl(this.nullTtlSec));
      } else {
        await this.redis.set(key, JSON.stringify(room), 'EX', this.jitterTtl(this.baseTtlSec));
      }
    } catch {
      this.metrics.degradedFallbacks++;
    }
    return room;
  }

  // Ghi DB TRUOC, sau do UNLINK khoa chi tiet + INCR phien ban danh sach (Chuong 6.2 &amp; 6.4)
  async updateRoom(id, patch) {
    const updated = await this.db.updateRoom(id, patch);
    if (!updated) return null;
    try {
      const pipe = this.redis.pipeline();
      pipe.unlink(&#96;labflow:rooms:item:&#36;{id}&#96;);
      pipe.incr(this.verKey);
      await pipe.exec();
    } catch {
      this.metrics.degradedFallbacks++;
    }
    return updated;
  }
}</code></pre>
  <p><strong>Vì sao chọn cách này:</strong> mặc định phiên bản <code>'0'</code> tránh đụng phiên bản với <code>INCR</code> ngay lần ghi đầu; single-flight gom 25 lượt trượt đồng thời xuống đúng 1 lượt đọc DB; Lua nhả khoá chống xoá nhầm khoá của người khác; ghi DB trước rồi <code>UNLINK</code>+<code>INCR</code> lặp lại vô hại và không chặn máy chủ như <code>KEYS *</code>.</p>

  <h4>2. <code>02-rate-limiter.mjs</code> — Lua cửa sổ trượt nguyên tử</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/02-rate-limiter.mjs
// [PE - M2] Loi giai: Gioi han tan suat dang nhap nguyen tu bang Lua Sliding Window Log (Chuong 3, 7).
import crypto from 'node:crypto';

const SLIDING_WINDOW_LUA = &#96;
local key = KEYS[1]
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call("ZREMRANGEBYSCORE", key, "-inf", now - windowMs)
local count = redis.call("ZCARD", key)

if count &gt;= limit then
  local oldest = redis.call("ZRANGE", key, 0, 0, "WITHSCORES")
  local retryAfter = windowMs
  if oldest[2] then
    retryAfter = math.max(1, math.floor(tonumber(oldest[2]) + windowMs - now))
  end
  redis.call("PEXPIRE", key, windowMs)
  return {0, count, retryAfter}
end

redis.call("ZADD", key, now, member)
redis.call("PEXPIRE", key, windowMs)
return {1, count + 1, 0}
&#96;;

export class LoginRateLimiter {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.windowMs = opts.windowMs ?? 60000;
    this.maxPerEmail = opts.maxPerEmail ?? 3;
    this.maxPerIp = opts.maxPerIp ?? 5;
  }

  async checkLimit(key, limit, windowMs = this.windowMs) {
    const now = Date.now();
    const member = &#96;&#36;{now}:&#36;{crypto.randomUUID()}&#96;;
    const [allowedNum, count, retryAfterMs] = await this.redis.eval(
      SLIDING_WINDOW_LUA,
      1,
      key,
      String(now),
      String(windowMs),
      String(limit),
      member
    );
    const allowed = Number(allowedNum) === 1;
    return {
      allowed,
      count: Number(count),
      remaining: Math.max(0, limit - Number(count)),
      retryAfterMs: Number(retryAfterMs),
    };
  }

  async attemptLogin(ip, email) {
    const emailKey = &#96;labflow:rl:login:email:&#36;{String(email).trim().toLowerCase()}&#96;;
    const ipKey = &#96;labflow:rl:login:ip:&#36;{String(ip).trim()}&#96;;

    const emailRes = await this.checkLimit(emailKey, this.maxPerEmail, this.windowMs);
    if (!emailRes.allowed) {
      return {
        allowed: false,
        blockedBy: 'email',
        retryAfterMs: emailRes.retryAfterMs,
        emailCount: emailRes.count,
        ipCount: 0,
      };
    }

    const ipRes = await this.checkLimit(ipKey, this.maxPerIp, this.windowMs);
    if (!ipRes.allowed) {
      return {
        allowed: false,
        blockedBy: 'ip',
        retryAfterMs: ipRes.retryAfterMs,
        emailCount: emailRes.count,
        ipCount: ipRes.count,
      };
    }

    return {
      allowed: true,
      blockedBy: null,
      retryAfterMs: 0,
      emailCount: emailRes.count,
      ipCount: ipRes.count,
    };
  }
}</code></pre>
  <p><strong>Vì sao chọn cách này:</strong> kiểm cả email lẫn IP chặn trọn dò mật khẩu tập trung lẫn rải theo IP; gom tỉa-đếm-thêm-gia-hạn vào 1 script Lua triệt tiêu hoàn toàn race đồng thời; gắn <code>now:uuid</code> cho từng phần tử tránh đè nhau khi hai request đến cùng một mili-giây.</p>

  <h4>3. <code>03-room-hold.mjs</code> — Giữ chỗ phòng bằng Lua + mã hàng rào</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/03-room-hold.mjs
// [PE - M3] Loi giai: Giu cho phong co han bang Lua nguyen tu + Hash + ma hang rao (Chuong 2, 5, 7).
import crypto from 'node:crypto';

const ACQUIRE_HOLD_LUA = &#96;
if redis.call("EXISTS", KEYS[1]) == 1 then
  return {0, 0}
end
local fence = redis.call("INCR", KEYS[2])
redis.call("HSET", KEYS[1], "owner", ARGV[1], "token", ARGV[2], "fencingToken", tostring(fence))
redis.call("PEXPIRE", KEYS[1], tonumber(ARGV[3]))
return {1, fence}
&#96;;

const EXTEND_HOLD_LUA = &#96;
if redis.call("HGET", KEYS[1], "token") == ARGV[1] then
  return redis.call("PEXPIRE", KEYS[1], tonumber(ARGV[2]))
end
return 0
&#96;;

const RELEASE_HOLD_LUA = &#96;
if redis.call("HGET", KEYS[1], "token") == ARGV[1] then
  return redis.call("UNLINK", KEYS[1])
end
return 0
&#96;;

export class RoomHoldService {
  constructor(redis) {
    this.redis = redis;
  }

  holdKey(roomId, slot) {
    return &#96;labflow:hold:&#36;{roomId}:&#36;{slot}&#96;;
  }

  fenceKey(roomId, slot) {
    return &#96;labflow:fence:&#36;{roomId}:&#36;{slot}&#96;;
  }

  async acquireHold(roomId, slot, userId, ttlMs = 15000) {
    const token = crypto.randomUUID();
    const [ok, fence] = await this.redis.eval(
      ACQUIRE_HOLD_LUA,
      2,
      this.holdKey(roomId, slot),
      this.fenceKey(roomId, slot),
      String(userId),
      token,
      String(ttlMs)
    );
    if (Number(ok) !== 1) return { acquired: false, token: null, fencingToken: 0 };
    return { acquired: true, token, fencingToken: Number(fence) };
  }

  async extendHold(roomId, slot, token, ttlMs = 15000) {
    const res = await this.redis.eval(
      EXTEND_HOLD_LUA,
      1,
      this.holdKey(roomId, slot),
      String(token),
      String(ttlMs)
    );
    return Number(res) === 1;
  }

  async releaseHold(roomId, slot, token) {
    const res = await this.redis.eval(
      RELEASE_HOLD_LUA,
      1,
      this.holdKey(roomId, slot),
      String(token)
    );
    return Number(res) === 1;
  }

  async confirmHold(roomId, slot, userId, token, fencingToken, db) {
    const current = await this.redis.hmget(this.holdKey(roomId, slot), 'owner', 'token', 'fencingToken');
    if (current[0] !== userId || current[1] !== token || Number(current[2]) !== fencingToken) {
      return { ok: false, reason: 'HOLD_EXPIRED_OR_NOT_OWNER' };
    }
    const confirmed = await db.confirmBooking(&#96;&#36;{roomId}:&#36;{slot}&#96;, userId, fencingToken);
    if (confirmed.ok) {
      await this.releaseHold(roomId, slot, token);
    }
    return confirmed;
  }
}</code></pre>
  <p><strong>Vì sao chọn cách này:</strong> lưu thông tin giữ chỗ trong một Hash giúp gom chủ, token và mã hàng rào dưới cùng một TTL; kiểm <code>HGET token</code> trong Lua bảo đảm không ai gia hạn hay nhả nhầm phiếu của sinh viên khác; truyền mã hàng rào đơn điệu tăng xuống PostgreSQL khoá kín kẽ hở khi tiến trình bị dừng lâu quá TTL.</p>

  <h4>4. <code>04-analytics.mjs</code> — Bảng xếp hạng có trần, HyperLogLog &amp; <code>HEXPIRE</code></h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/04-analytics.mjs
// [Mo rong - M4] Loi giai: Bang xep hang (Sorted Set co tran) + Khach duy nhat (HyperLogLog) + Hash HEXPIRE (Chuong 3, 4, 5).
import crypto from 'node:crypto';

export class LabAnalyticsService {
  constructor(redis) {
    this.redis = redis;
    this.lbKey = 'labflow:lb:rooms';
  }

  async recordBooking(roomId, maxLeaderboardSize = 50) {
    const pipe = this.redis.pipeline();
    pipe.zincrby(this.lbKey, 1, roomId);
    // Chan tran ngay luc ghi: giu lai toi da maxLeaderboardSize phan tu diem cao nhat (Chuong 4.4)
    pipe.zremrangebyrank(this.lbKey, 0, -(maxLeaderboardSize + 1));
    const [[err, score]] = await pipe.exec();
    if (err) throw err;
    return Number(score);
  }

  async getTopRooms(limit = 5) {
    const raw = await this.redis.zrange(this.lbKey, 0, limit - 1, 'REV', 'WITHSCORES');
    const out = [];
    for (let i = 0; i &lt; raw.length; i += 2) {
      out.push({ roomId: raw[i], bookings: Number(raw[i + 1]) });
    }
    return out;
  }

  async getRoomRank(roomId) {
    const pipe = this.redis.pipeline();
    pipe.zrevrank(this.lbKey, roomId);
    pipe.zscore(this.lbKey, roomId);
    const [[, rank], [, score]] = await pipe.exec();
    if (rank === null || score === null) return null;
    return { rank: Number(rank) + 1, bookings: Number(score) };
  }

  async trackUniqueViewer(dayKey, visitorId, ttlSec = 14 * 86400) {
    const key = &#96;labflow:uv:&#36;{dayKey}&#96;;
    const pipe = this.redis.pipeline();
    pipe.pfadd(key, String(visitorId));
    pipe.expire(key, ttlSec, 'NX');
    const [[, added]] = await pipe.exec();
    return Number(added);
  }

  async countUniqueViewers(dayKeys) {
    if (!dayKeys || dayKeys.length === 0) return 0;
    const keys = dayKeys.map((d) =&gt; &#96;labflow:uv:&#36;{d}&#96;);
    if (keys.length === 1) {
      return Number(await this.redis.pfcount(keys[0]));
    }
    const tmpKey = &#96;labflow:uv:tmp:&#36;{crypto.randomUUID()}&#96;;
    try {
      await this.redis.pfmerge(tmpKey, ...keys);
      await this.redis.expire(tmpKey, 60);
      return Number(await this.redis.pfcount(tmpKey));
    } finally {
      await this.redis.unlink(tmpKey).catch(() =&gt; {});
    }
  }

  async supportsHexpire() {
    if (this._hexpireSupported !== undefined) return this._hexpireSupported;
    const info = await this.redis.call('COMMAND', 'INFO', 'hexpire');
    this._hexpireSupported = Array.isArray(info) &amp;&amp; info[0] !== null;
    return this._hexpireSupported;
  }

  async bumpLiveField(roomId, field, fieldTtlSec = 60) {
    const key = &#96;labflow:live:room:&#36;{roomId}&#96;;
    const value = Number(await this.redis.hincrby(key, field, 1));
    let hexpireCode = null;
    if (await this.supportsHexpire()) {
      const res = await this.redis.call('HEXPIRE', key, String(fieldTtlSec), 'FIELDS', '1', field);
      hexpireCode = Number(res[0]);
    } else {
      await this.redis.expire(key, fieldTtlSec);
    }
    return { value, hexpireCode };
  }
}</code></pre>
  <p><strong>Vì sao chọn cách này:</strong> ghép pipeline <code>ZINCRBY</code> + <code>ZREMRANGEBYRANK</code> chặn trần bộ nhớ ngay lúc ghi (Luật sống sót 7); <code>EXPIRE ... NX</code> trên khoá HyperLogLog ngày ngăn tích tụ khoá vô hạn; dò <code>COMMAND INFO hexpire</code> giúp mã chạy an toàn trên cả Redis 7.4+ lẫn Valkey 7.2.</p>

  <h4>5. <code>05-notify-stream.mjs</code> — Stream, nhóm tiêu thụ, chống trùng &amp; DLQ</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/05-notify-stream.mjs
// [Mo rong - M5] Loi giai: Stream co tran + Consumer Group 2 tang + Idempotency + XAUTOCLAIM + DLQ (Chuong 8).

function fieldsToObj(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

export class BookingNotificationStream {
  constructor(redis, opts = {}) {
    this.redis = redis;
    this.streamKey = opts.streamKey ?? 'labflow:stream:bookings';
    this.dlqKey = opts.dlqKey ?? 'labflow:stream:bookings:dlq';
    this.group = opts.group ?? 'labflow-notifiers';
    this.maxLen = opts.maxLen ?? 100;
    this.processingTtlMs = opts.processingTtlMs ?? 30000;
    this.doneTtlSec = opts.doneTtlSec ?? 3600;
  }

  async ensureGroup() {
    try {
      await this.redis.xgroup('CREATE', this.streamKey, this.group, '0', 'MKSTREAM');
    } catch (e) {
      if (!String(e.message).includes('BUSYGROUP')) throw e;
    }
  }

  async publishEvent(event) {
    // Dung MAXLEN = de chan tran chinh xac (tranh listpack macro-node giu du phan tu o stream nho)
    return this.redis.xadd(
      this.streamKey,
      'MAXLEN', '=', String(this.maxLen),
      '*',
      'eventId', String(event.eventId),
      'roomId', String(event.roomId),
      'userId', String(event.userId),
      'type', String(event.type)
    );
  }

  async _handleEntries(entries, handler, stats) {
    for (const [id, fields] of entries) {
      const payload = fieldsToObj(fields);
      const dedupKey = &#96;labflow:dedup:&#36;{payload.eventId}&#96;;
      // Danh dau 2 trang thai: 'processing' (TTL ngan) -&gt; 'done' (EX 3600) sau khi handler xong.
      // Neu worker chet han (kill -9 / OOM), khoa 'processing' tu het han de XAUTOCLAIM cuu va chay lai.
      const claimed = (await this.redis.set(dedupKey, 'processing', 'PX', this.processingTtlMs, 'NX')) === 'OK';
      if (!claimed) {
        const state = await this.redis.get(dedupKey);
        if (state === 'done') {
          stats.deduplicated++;
          await this.redis.xack(this.streamKey, this.group, id);
        }
        continue;
      }
      try {
        await handler(payload, id);
        await this.redis.set(dedupKey, 'done', 'EX', this.doneTtlSec);
        await this.redis.xack(this.streamKey, this.group, id);
        stats.processed++;
      } catch {
        // Huy nhanh trang thai 'processing' khi handler nem loi de luot thu lai sau chay ngay
        await this.redis.unlink(dedupKey);
        stats.failed++;
      }
    }
  }

  async processBatch(consumer, handler, count = 10) {
    const stats = { processed: 0, deduplicated: 0, failed: 0 };
    // Tang 1: vet PEL rieng ('0') truoc khi lay tin moi (Chuong 8.3)
    const ownPel = await this.redis.xreadgroup(
      'GROUP', this.group, consumer,
      'COUNT', count,
      'STREAMS', this.streamKey, '0'
    );
    const pelEntries = ownPel?.[0]?.[1] ?? [];
    if (pelEntries.length &gt; 0) {
      await this._handleEntries(pelEntries, handler, stats);
    }

    // Tang 2: doc tin chua giao ("&gt;")
    const fresh = await this.redis.xreadgroup(
      'GROUP', this.group, consumer,
      'COUNT', count,
      'STREAMS', this.streamKey, '&gt;'
    );
    const freshEntries = fresh?.[0]?.[1] ?? [];
    if (freshEntries.length &gt; 0) {
      await this._handleEntries(freshEntries, handler, stats);
    }
    return stats;
  }

  async sweepAndRouteDlq(rescuer, minIdleMs = 100, maxDeliveries = 2) {
    const reclaimed = [];
    const movedToDlq = [];

    // Doc so lan giao tu XPENDING truoc khi XAUTOCLAIM (XAUTOCLAIM se tang delivery count them 1)
    const pendingRows = await this.redis.xpending(this.streamKey, this.group, '-', '+', 50);
    const deliveryMap = new Map(pendingRows.map((row) =&gt; [row[0], Number(row[3])]));

    const [, entries] = await this.redis.xautoclaim(
      this.streamKey, this.group, rescuer,
      minIdleMs, '0-0', 'COUNT', 50
    );

    for (const [id, fields] of entries) {
      const payload = fieldsToObj(fields);
      const deliveriesAfterClaim = (deliveryMap.get(id) ?? 0) + 1;
      if (deliveriesAfterClaim &gt; maxDeliveries) {
        await this.redis.xadd(
          this.dlqKey,
          'MAXLEN', '=', '1000',
          '*',
          'origId', id,
          'eventId', String(payload.eventId ?? ''),
          'roomId', String(payload.roomId ?? ''),
          'type', String(payload.type ?? ''),
          'deliveries', String(deliveriesAfterClaim),
          'reason', 'EXCEEDED_MAX_DELIVERIES'
        );
        await this.redis.xack(this.streamKey, this.group, id);
        movedToDlq.push(id);
      } else {
        reclaimed.push(id);
      }
    }

    return { reclaimed, movedToDlq };
  }
}</code></pre>
  <p><strong>Vì sao chọn cách này:</strong> vét PEL <code>'0'</code> trước <code>'&gt;'</code> không để sót tin sau khi worker khởi động lại; gỡ khoá chống trùng khi gặp ngoại lệ giúp lượt thử lại chạy được mà vẫn chặn giao trùng tin đã thành công; chuyển tin độc vượt <code>maxDeliveries</code> sang DLQ kèm <code>XACK</code> tránh tắc PEL mãi mãi.</p>

  <h4>6. <code>06-prod-ops.mjs</code> — Cấu hình production, ACL sống &amp; tư vấn kiến trúc</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/06-prod-ops.mjs
// [Mo rong - M6/M7] Loi giai: Cau hinh Production, ACL it quyen nhat &amp; Chon kien truc (Chuong 9, 10, 11).

export function buildProductionConfig({ totalRedisBudgetMb = 2048, role = 'state' } = {}) {
  const safeMaxMemMb = Math.floor(totalRedisBudgetMb * 0.65);
  return {
    bind: '127.0.0.1 ::1',
    'protected-mode': 'yes',
    maxmemory: &#96;&#36;{safeMaxMemMb}mb&#96;,
    'maxmemory-policy': role === 'cache' ? 'volatile-lfu' : 'noeviction',
    appendonly: role === 'cache' ? 'no' : 'yes',
    appendfsync: 'everysec',
    'auto-aof-rewrite-percentage': '100',
    'auto-aof-rewrite-min-size': '64mb',
    'lazyfree-lazy-eviction': 'yes',
    'lazyfree-lazy-expire': 'yes',
    'lazyfree-lazy-server-del': 'yes',
    'slowlog-log-slower-than': '10000',
    'latency-monitor-threshold': '50',
    maxclients: '1000',
    timeout: '300',
    'tcp-keepalive': '60',
  };
}

function parseMb(val) {
  const m = String(val ?? '').trim().toLowerCase().match(/^(&#92;d+(?:&#92;.&#92;d+)?)&#92;s*(mb|gb)$/);
  if (!m) return null;
  return m[2] === 'gb' ? Number(m[1]) * 1024 : Number(m[1]);
}

export function auditProductionConfig(cfg, totalRedisBudgetMb = 2048, role = 'state') {
  const issues = [];
  if (!cfg.bind || String(cfg.bind).includes('0.0.0.0')) {
    issues.push('NETWORK: khong duoc bind 0.0.0.0 cong khai');
  }
  if (cfg['protected-mode'] !== 'yes') {
    issues.push('SECURITY: protected-mode phai bat yes');
  }
  const maxMb = parseMb(cfg.maxmemory);
  if (maxMb === null || maxMb &gt; totalRedisBudgetMb * 0.75) {
    issues.push('MEMORY: maxmemory vuot 75% ngan sach RAM (khong con du cho cho fork CoW)');
  }
  if (role === 'state' &amp;&amp; String(cfg['maxmemory-policy']).startsWith('allkeys-')) {
    issues.push('EVICTION: cam dung allkeys-* tren instance chua lock/stream (xoa nham trang thai)');
  }
  if (role === 'state' &amp;&amp; cfg.appendonly !== 'yes') {
    issues.push('PERSISTENCE: instance state can appendonly yes (appendfsync everysec)');
  }
  return { passed: issues.length === 0, issues };
}

export async function applyLeastPrivilegeAcls(adminRedis, creds) {
  // 1. Vai tro ung dung chinh: chi cham labflow:*, them +command|info cho supportsHexpire(), chan lenh nguy hiem va admin
  await adminRedis.acl(
    'SETUSER', 'labflow_app', 'on',
    &#96;&gt;&#36;{creds.appPass}&#96;,
    '~labflow:*',
    '+@read', '+@write', '+@scripting', '+command|info',
    '-@dangerous', '-@admin'
  );
  // 2. Vai tro worker stream: chi cham stream + dedup, them +unlink de go khoa dedup khi loi
  await adminRedis.acl(
    'SETUSER', 'labflow_worker', 'on',
    &#96;&gt;&#36;{creds.workerPass}&#96;,
    '~labflow:stream:*', '~labflow:dedup:*',
    '+@stream', '+@string', '+unlink',
    '-@dangerous', '-@admin'
  );
  // 3. Vai tro giam sat chi doc (observability / exporter)
  await adminRedis.acl(
    'SETUSER', 'labflow_monitor', 'on',
    &#96;&gt;&#36;{creds.monitorPass}&#96;,
    '-@all',
    '+ping', '+info', '+slowlog|get', '+slowlog|len',
    '+latency|latest', '+latency|doctor', '+client|list'
  );
  // 4. Tat han user default de chan ket noi an danh
  await adminRedis.acl('SETUSER', 'default', 'off');
}

export function adviseArchitecture({ opsPerSec, datasetGb, nodeRamGb, needsHa }) {
  const safeRamGb = Number((nodeRamGb * 0.65).toFixed(2));
  if (datasetGb &gt; safeRamGb || opsPerSec &gt; 80000) {
    return {
      architecture: 'cluster',
      safeRamGb,
      reason: &#96;Du lieu (&#36;{datasetGb} GB) vuot tran RAM an toan 65% (&#36;{safeRamGb} GB) hoac tai (&#36;{opsPerSec} ops/s) vuot 1 nut&#96;,
    };
  }
  if (needsHa) {
    return {
      architecture: 'sentinel',
      safeRamGb,
      reason: &#96;Du lieu gon trong 1 nut (&#36;{datasetGb}/&#36;{safeRamGb} GB) nhung can chuyen du phong tu dong (Sentinel + 3 nut)&#96;,
    };
  }
  return {
    architecture: 'standalone',
    safeRamGb,
    reason: &#96;1 nut thua suc (&#36;{opsPerSec} ops/s &lt;&lt; 100k, &#36;{datasetGb}/&#36;{safeRamGb} GB); do truoc khi mo rong&#96;,
  };
}</code></pre>
  <p><strong>Vì sao chọn cách này:</strong> chặn <code>maxmemory</code> ở 65% ngân sách RAM chừa chỗ cho sao-chép-khi-ghi lúc <code>fork</code>; tách <code>noeviction</code>+AOF (trạng thái) khỏi <code>volatile-lfu</code> (cache) bảo vệ khoá và stream khỏi bị đẩy; tắt <code>default</code> và phân 3 vai trò ACL áp nguyên tắc ít quyền nhất; tính dung lượng trước giúp tránh dựng Cluster quá sớm.</p>

  <h4>7. <code>07-triage-runbook.mjs</code> &amp; <code>08-ops-report.mjs</code> — Sổ tay chẩn đoán 5 phút &amp; báo cáo vận hành</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/07-triage-runbook.mjs
// [Mo rong - M8] Loi giai: So tay chan doan su co 5 phut + hieu commandstats + 7 hinh dang hong hoc (Chuong 1, 12).

export function parseInfo(raw) {
  const out = {};
  for (const line of String(raw).split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

export function classifyWriteError(errMsg) {
  const m = String(errMsg ?? '');
  if (/&#92;bOOM&#92;b/i.test(m)) return 'OOM';
  if (/&#92;bMISCONF&#92;b/i.test(m)) return 'MISCONF';
  if (/&#92;bNOREPLICAS&#92;b/i.test(m)) return 'NOREPLICAS';
  if (/&#92;bREADONLY&#92;b/i.test(m)) return 'READONLY';
  if (/&#92;bNOPERM&#92;b/i.test(m)) return 'NOPERM';
  return 'OTHER';
}

function parseCommandStats(raw) {
  const map = new Map();
  for (const line of String(raw).split('&#92;n')) {
    const m = line.trim().match(/^cmdstat_([^:]+):calls=(&#92;d+),usec=(&#92;d+)/);
    if (m) map.set(m[1], { calls: Number(m[2]), usec: Number(m[3]) });
  }
  return map;
}

export function diffCommandStats(beforeRaw, afterRaw) {
  const b = parseCommandStats(beforeRaw);
  const a = parseCommandStats(afterRaw);
  const diff = [];
  for (const [cmd, cur] of a.entries()) {
    const prev = b.get(cmd) ?? { calls: 0, usec: 0 };
    const deltaCalls = cur.calls - prev.calls;
    const deltaUsec = cur.usec - prev.usec;
    if (deltaCalls &gt; 0) diff.push({ cmd, deltaCalls, deltaUsec });
  }
  return diff.sort((x, y) =&gt; y.deltaUsec - x.deltaUsec);
}

export async function runFiveMinuteTriage(redis) {
  const ping = await redis.ping();
  const [memRaw, cliRaw, persRaw, slowlog, latencyEvents, clientListRaw] = await Promise.all([
    redis.info('memory'),
    redis.info('clients'),
    redis.info('persistence'),
    redis.call('SLOWLOG', 'GET', 10),
    redis.call('LATENCY', 'LATEST'),
    redis.call('CLIENT', 'LIST'),
  ]);

  const memory = parseInfo(memRaw);
  const clients = parseInfo(cliRaw);
  const persistence = parseInfo(persRaw);

  let unnamedClients = 0;
  for (const line of String(clientListRaw).split('&#92;n')) {
    if (!line.trim()) continue;
    const nameMatch = line.match(/&#92;bname=(&#92;S*)/);
    if (!nameMatch || nameMatch[1] === '') unnamedClients++;
  }

  let writeProbe = { ok: true, category: 'OK', message: '' };
  try {
    await redis.set('labflow:triage:probe', '1', 'EX', 5);
  } catch (e) {
    writeProbe = { ok: false, category: classifyWriteError(e.message), message: e.message };
  }

  return {
    ping,
    memory: {
      usedBytes: Number(memory.used_memory ?? 0),
      maxBytes: Number(memory.maxmemory ?? 0),
      fragRatio: Number(memory.mem_fragmentation_ratio ?? 1),
      policy: memory.maxmemory_policy ?? 'unknown',
    },
    clients: {
      connected: Number(clients.connected_clients ?? 0),
      blocked: Number(clients.blocked_clients ?? 0),
    },
    persistence: {
      latestForkUsec: Number(persistence.latest_fork_usec ?? 0),
      rdbOk: persistence.rdb_last_bgsave_status === 'ok',
    },
    slowlogCount: Array.isArray(slowlog) ? slowlog.length : 0,
    slowlogTop: (slowlog ?? []).slice(0, 3).map((e) =&gt; ({
      id: e[0],
      durationUsec: e[2],
      cmd: Array.isArray(e[3]) ? e[3][0] : String(e[3]),
    })),
    latencyEvents: (latencyEvents ?? []).map((e) =&gt; ({
      event: e[0],
      latestMs: Number(e[2]),
      maxMs: Number(e[3]),
    })),
    unnamedClients,
    writeProbe,
  };
}

export function classifyFailureShapes(triage, appMetrics = {}) {
  const shapes = [];
  if (triage.slowlogCount &gt; 0 || triage.latencyEvents.length &gt; 0) shapes.push('blocking_command');
  const memPct = triage.memory.maxBytes &gt; 0 ? triage.memory.usedBytes / triage.memory.maxBytes : 0;
  if (triage.writeProbe?.category === 'OOM' || memPct &gt;= 0.9) shapes.push('memory_wall');
  if (triage.unnamedClients &gt;= 3 || triage.clients.connected &gt; 500) shapes.push('connection_leak');
  if ((triage.persistence?.latestForkUsec ?? 0) &gt; 50000) shapes.push('fork_stall');
  // 3 hinh dang "Redis xanh nhung app hong" (Chuong 12.2)
  if ((appMetrics.cacheMissRate ?? 0) &gt; 0.7 &amp;&amp; appMetrics.dbQpsSpike) shapes.push('app_stampede');
  if (appMetrics.staleReadReports &gt; 0) shapes.push('app_stale_cache');
  if ((appMetrics.pendingOldSec ?? 0) &gt; 30) shapes.push('app_dead_worker');
  return shapes;
}</code></pre>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/08-ops-report.mjs
// In bao cao van hanh thuc te: cau hinh redis-prod.conf, kiem chung ACL va so tay chan doan 5 phut.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { buildProductionConfig, adviseArchitecture } from './06-prod-ops.mjs';
import { runFiveMinuteTriage, diffCommandStats, classifyFailureShapes } from './07-triage-runbook.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

async function main() {
  console.log('--- 1. Generated redis-prod.conf (state instance, 2048 MB budget on 6 GB VPS) ---');
  const cfg = buildProductionConfig({ totalRedisBudgetMb: 2048, role: 'state' });
  for (const [k, v] of Object.entries(cfg)) console.log(&#96;&#36;{k} &#36;{v}&#96;);

  console.log('&#92;n--- 2. Capacity &amp; Architecture Advisor (Chapter 11) ---');
  for (const sc of [
    { name: 'LabFlow MVP (1 VPS 6 GB)', opsPerSec: 3500, datasetGb: 0.8, nodeRamGb: 6, needsHa: false },
    { name: 'LabFlow HA (campus-wide)', opsPerSec: 12000, datasetGb: 2.0, nodeRamGb: 6, needsHa: true },
    { name: 'Multi-campus 30 GB dataset', opsPerSec: 15000, datasetGb: 30, nodeRamGb: 32, needsHa: true },
  ]) {
    const rec = adviseArchitecture(sc);
    console.log(&#96;&#36;{sc.name} =&gt; &#36;{rec.architecture} (safeRam=&#36;{rec.safeRamGb} GB)&#96;);
  }

  console.log('&#92;n--- 3. Live 5-Minute Triage &amp; INFO commandstats Diff (Chapter 12) ---');
  const srv = await batRedisTam(19124, [
    '--maxmemory', '3mb',
    '--maxmemory-policy', 'noeviction',
    '--slowlog-log-slower-than', '5000',
    '--latency-monitor-threshold', '5',
  ]);
  try {
    const ops = new Redis({ host: '127.0.0.1', port: srv.port, connectionName: 'ops-runbook' });
    const s1 = await ops.info('commandstats');
    await ops.set('labflow:session:demo', 'PRIVATE_COOKIE_DO_NOT_LOG', 'EX', 60);
    for (let i = 0; i &lt; 10; i++) await ops.get('labflow:session:demo');
    const s2 = await ops.info('commandstats');
    const topCmds = diffCommandStats(s1, s2).slice(0, 3);

    await ops.eval('local t = tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000); while (tonumber(redis.call("TIME")[1])*1000 + math.floor(tonumber(redis.call("TIME")[2])/1000)) - t &lt; 20 do end; return 1', 0);
    const chunk = 'Z'.repeat(32768);
    for (let i = 0; i &lt; 120; i++) {
      try { await ops.set(&#96;labflow:oom:&#36;{i}&#96;, chunk); } catch { break; }
    }

    const triage = await runFiveMinuteTriage(ops);
    const shapes = classifyFailureShapes(triage, { cacheMissRate: 0.85, dbQpsSpike: true, pendingOldSec: 0 });
    console.log(&#96;PING=&#36;{triage.ping} | writeProbe=&#36;{triage.writeProbe.category} | policy=&#36;{triage.memory.policy}&#96;);
    console.log(&#96;SLOWLOG entries=&#36;{triage.slowlogCount} (top=&#36;{triage.slowlogTop[0]?.cmd ?? 'none'}) | LATENCY events=&#36;{triage.latencyEvents.length}&#96;);
    console.log(&#96;Top commandstats delta: &#36;{topCmds.map((c) =&gt; &#96;&#36;{c.cmd}:&#36;{c.deltaCalls}calls&#96;).join(', ')}&#96;);
    console.log(&#96;Classified shapes: [&#36;{shapes.join(', ')}]&#96;);
    await ops.quit();
  } finally {
    await srv.tat();
  }
}

main().catch((e) =&gt; { console.error(e); process.exit(1); });</code></pre>

  <p><strong>Output chạy thật của <code>node chay/rd-du-an-cuoi-khoa/giai/08-ops-report.mjs</code> (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2):</strong></p>
  <div class="out">--- 1. Generated redis-prod.conf (state instance, 2048 MB budget on 6 GB VPS) ---
bind 127.0.0.1 ::1
protected-mode yes
maxmemory 1331mb
maxmemory-policy noeviction
appendonly yes
appendfsync everysec
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
lazyfree-lazy-eviction yes
lazyfree-lazy-expire yes
lazyfree-lazy-server-del yes
slowlog-log-slower-than 10000
latency-monitor-threshold 50
maxclients 1000
timeout 300
tcp-keepalive 60

--- 2. Capacity &amp; Architecture Advisor (Chapter 11) ---
LabFlow MVP (1 VPS 6 GB) =&gt; standalone (safeRam=3.9 GB)
LabFlow HA (campus-wide) =&gt; sentinel (safeRam=3.9 GB)
Multi-campus 30 GB dataset =&gt; cluster (safeRam=20.8 GB)

--- 3. Live 5-Minute Triage &amp; INFO commandstats Diff (Chapter 12) ---
PING=PONG | writeProbe=OOM | policy=noeviction
SLOWLOG entries=1 (top=eval) | LATENCY events=1
Top commandstats delta: info:1calls, set:1calls, get:10calls
Classified shapes: [blocking_command, memory_wall, app_stampede]</div>
  <p>Quan sát kỹ: chuỗi nhạy cảm <code>PRIVATE_COOKIE_DO_NOT_LOG</code> hoàn toàn không xuất hiện trong hiệu <code>INFO commandstats</code> (khác hẳn <code>MONITOR</code>), trong khi <code>SLOWLOG</code>, <code>LATENCY</code>, <code>writeProbe=OOM</code> và <code>classifyFailureShapes</code> chỉ thẳng đúng nguyên nhân mà không cần chạm vào restart.</p>

  <h4>8. <code>debug-challenges.mjs</code> — Lời giải cho 2 thử thách bắt lỗi tuỳ chọn</h4>
  <pre><code class="language-javascript">// chay/rd-du-an-cuoi-khoa/giai/debug-challenges.mjs
// [Tuy chon — Loi giai bat loi] Da sua ca 2 loi: Lua nguyen tu cho Debug-A va fallback '0' cho Debug-B.
import crypto from 'node:crypto';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import { MockLabDb } from './db-mock.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 20s'); process.exit(1); }, 20000).unref();

const ALLOW_LUA = &#96;
redis.call("ZREMRANGEBYSCORE", KEYS[1], "-inf", tonumber(ARGV[1]) - tonumber(ARGV[2]))
if redis.call("ZCARD", KEYS[1]) &gt;= tonumber(ARGV[3]) then return 0 end
redis.call("ZADD", KEYS[1], tonumber(ARGV[1]), ARGV[4])
redis.call("PEXPIRE", KEYS[1], tonumber(ARGV[2]))
return 1
&#96;;

export class FixedLoginRateLimiter {
  constructor(redis, { windowMs = 30000, limit = 3 } = {}) {
    this.redis = redis;
    this.windowMs = windowMs;
    this.limit = limit;
  }

  async allow(email) {
    const now = Date.now();
    const ok = await this.redis.eval(
      ALLOW_LUA, 1, &#96;labflow:dbg:rl:&#36;{email}&#96;,
      String(now), String(this.windowMs), String(this.limit), &#96;&#36;{now}:&#36;{crypto.randomUUID()}&#96;
    );
    return Number(ok) === 1;
  }
}

export class FixedVersionedCache {
  constructor(redis, db) {
    this.redis = redis;
    this.db = db;
    this.verKey = 'labflow:dbg:rooms:ver';
  }

  async getRoomList(building) {
    const ver = (await this.redis.get(this.verKey)) ?? '0';
    const key = &#96;labflow:dbg:rooms:v:&#36;{ver}:&#36;{building}&#96;;
    const cached = await this.redis.get(key);
    if (cached !== null) return JSON.parse(cached);
    const rows = await this.db.listRooms(building);
    await this.redis.set(key, JSON.stringify(rows), 'EX', 60);
    return rows;
  }

  async updateRoom(id, patch) {
    const updated = await this.db.updateRoom(id, patch);
    await this.redis.incr(this.verKey);
    return updated;
  }
}

async function main() {
  console.log('=== LabFlow Optional Debugging Challenges ===');
  const srv = await batRedisTam(19125);
  let passed = 0;
  try {
    const redis = new Redis({ host: '127.0.0.1', port: srv.port, connectionName: 'debug-challenges' });
    try {
      const rl = new FixedLoginRateLimiter(redis, { windowMs: 30000, limit: 3 });
      const resA = await Promise.all(Array.from({ length: 20 }, () =&gt; rl.allow('sv@fpt.edu.vn')));
      const allowedA = resA.filter(Boolean).length;
      const okA = allowedA === 3;
      if (okA) passed++;
      console.log(&#96;[&#36;{okA ? 'PASS' : 'FAIL'}] Debug-A Non-atomic ZCARD+ZADD race -- allowed=&#36;{allowedA}/3 (expected 3)&#96;);

      const cache = new FixedVersionedCache(redis, new MockLabDb(1));
      await cache.getRoomList('A');
      await cache.updateRoom('A101', { seats: 35 });
      const after = await cache.getRoomList('A');
      const seats = after.find((r) =&gt; r.id === 'A101')?.seats;
      const okB = seats === 35;
      if (okB) passed++;
      console.log(&#96;[&#36;{okB ? 'PASS' : 'FAIL'}] Debug-B Version default '1' stale trap -- seatsAfterUpdate=&#36;{seats} (expected 35)&#96;);
    } finally {
      await redis.quit();
    }
  } finally {
    await srv.tat();
  }
  console.log(&#96;=== SUMMARY: &#36;{passed}/2 PASSED ===&#96;);
  process.exit(passed === 2 ? 0 : 1);
}

main().catch((e) =&gt; { console.error(e); process.exit(1); });</code></pre>
  <p><strong>Output chạy thật sau khi sửa cả hai lỗi (<code>node chay/rd-du-an-cuoi-khoa/giai/debug-challenges.mjs</code>):</strong></p>
  <div class="out">=== LabFlow Optional Debugging Challenges ===
[PASS] Debug-A Non-atomic ZCARD+ZADD race -- allowed=3/3 (expected 3)
[PASS] Debug-B Version default '1' stale trap -- seatsAfterUpdate=35 (expected 35)
=== SUMMARY: 2/2 PASSED ===</div>
</details>

<h3>🎤 Câu hỏi bảo vệ</h3>
<p>Hãy tự luyện trả lời gọn, sắc 10 câu hỏi kiểu hội đồng bảo vệ đồ án / phỏng vấn OJT backend sau đây mà không nhìn tài liệu:</p>
<ol>
  <li><strong>Vì sao bạn dùng khoá có phiên bản (<code>INCR labflow:rooms:list:ver</code>) để vô hiệu hoá danh sách phòng thay vì dùng <code>SCAN</code> + <code>UNLINK</code>?</strong><br><em>Trả lời mẫu:</em> Sửa một phòng có thể ảnh hưởng nhiều khoá lọc/phân trang cùng lúc. Tăng một số nguyên phiên bản vô hiệu hoá cả nhóm trong <code>O(1)</code> không tốn thời gian quét, còn các khoá phiên bản cũ tự hết hạn nhờ TTL.</li>
  <li><strong>Vì sao <code>updateRoom</code> bắt buộc ghi PostgreSQL TRƯỚC rồi mới xoá cache, chứ không xoá cache trước?</strong><br><em>Trả lời mẫu:</em> Xoá cache trước mở ra khe hở rộng khiến một lượt đọc song song trượt cache, đọc dữ liệu cũ từ PostgreSQL khi giao dịch ghi chưa xong rồi nạp ngược dữ liệu ôi vào Redis suốt thời gian TTL. Ghi DB trước rồi xoá cache lặp lại vô hại, thu hẹp hẳn khe đua và có TTL đỡ phía dưới.</li>
  <li><strong>Vì sao rắc nhiễu TTL (jitter) một mình vẫn không chặn được cú giẫm đạp lên một khoá nóng?</strong><br><em>Trả lời mẫu:</em> Rắc nhiễu chỉ làm lệch giờ hết hạn giữa <em>nhiều</em> khoá khác nhau để tránh hết hạn đồng loạt; còn một khoá nóng đơn lẻ vẫn hết hạn tại một thời điểm duy nhất. Khi 25 request cùng ập vào đúng khoá đó, chỉ có single-flight, XFetch hoặc stale-while-revalidate mới chặn chúng tràn xuống PostgreSQL.</li>
  <li><strong>Chuyện gì xảy ra nếu bạn cài rate limit đăng nhập bằng <code>ZCARD</code> rồi <code>ZADD</code> ở Node.js thay vì viết Lua script?</strong><br><em>Trả lời mẫu:</em> Giữa hai vòng mạng <code>await</code>, 20 request song song đều có thể thấy <code>ZCARD = 0</code> rồi đồng loạt gọi <code>ZADD</code>, vượt xa ngưỡng 3 lần. Gói toàn bộ vào một script Lua tận dụng mô hình một luồng của Redis để thao tác kiểm-rồi-ghi trở thành nguyên tử tuyệt đối.</li>
  <li><strong>Một sinh viên giữ chỗ phòng với TTL 15 giây, rồi worker Node bị khựng 20 giây (dọn rác GC hoặc nghẽn mạng). Sinh viên thứ hai giữ được phòng. LabFlow ngăn đặt trùng bằng cách nào?</strong><br><em>Trả lời mẫu:</em> Khoá theo TTL bản chất chỉ là hợp đồng thuê giúp tối ưu hiệu quả, không tự bảo đảm tính đúng đắn. LabFlow gắn thêm mã hàng rào đơn điệu tăng (<code>INCR</code>) cho mỗi lần giữ chỗ, và PostgreSQL từ chối mọi lượt xác nhận có mã hàng rào nhỏ hơn hoặc bằng mã mới nhất đã ghi cho ca phòng đó.</li>
  <li><strong>Vì sao thông báo xác nhận đặt phòng lại dùng Redis Streams + Consumer Group thay vì Redis Pub/Sub?</strong><br><em>Trả lời mẫu:</em> Pub/Sub giao nhiều nhất một lần kiểu bắn-rồi-quên: chỉ cần worker khởi động lại vài giây lúc deploy là mọi thông báo phát trong lúc đó mất trắng. Stream lưu sự kiện thành nhật ký có trần, theo dõi việc chưa xong trong PEL, cho phép cứu việc từ worker chết bằng <code>XAUTOCLAIM</code> và chuyển tin độc sang DLQ.</li>
  <li><strong>Vì sao Redis Streams gọi là giao "ít nhất một lần" (at-least-once), và bạn phải viết thêm gì ở worker vì điều đó?</strong><br><em>Trả lời mẫu:</em> Nếu worker đã gửi email xong rồi chết ngay trước lệnh <code>XACK</code>, worker khác sẽ đòi lại mục đó và xử lý lần hai. Vì vậy handler phải lặp-lại-vô-hại (idempotent) — ta dùng khoá chống trùng 2 trạng thái: đặt <code>SET labflow:dedup:&lt;eventId&gt; 'processing' PX &lt;ttlNgan&gt; NX</code> trước khi chạy handler, chuyển thành <code>'done'</code> (<code>EX 3600</code>) sau khi xong rồi mới <code>XACK</code>, và <code>UNLINK</code> khi ném lỗi. Nhờ vậy nếu worker bị <code>kill -9</code>/OOM giữa chừng, khoá <code>'processing'</code> tự hết hạn để <code>XAUTOCLAIM</code> cứu và chạy lại được, còn tin trùng của sự kiện đã <code>'done'</code> vẫn bị bỏ qua an toàn (với khe cực nhỏ giữa lúc gửi xong và lệnh <code>SET 'done'</code>, đầu nhận phía sau cũng nên hỗ trợ lặp-lại-vô-hại).</li>
  <li><strong>LabFlow chạy chung trên VPS 6 GB RAM cùng Next.js, Express và PostgreSQL; Redis được cấp 2 GB. Vì sao lại đặt <code>maxmemory 1331mb</code> (~65%) thay vì <code>2048mb</code>?</strong><br><em>Trả lời mẫu:</em> Cả chụp ảnh RDB (<code>BGSAVE</code>) lẫn nén AOF (<code>BGREWRITEAOF</code>) đều gọi <code>fork()</code> của hệ điều hành. Khi tiến trình cha nhận lệnh ghi trong lúc con đang ghi đĩa, cơ chế sao-chép-khi-ghi (Copy-on-Write) nhân bản trang RAM. Nhồi sát 100% RAM sẽ không còn chỗ cho CoW và kẻ giết-vì-hết-RAM (OOM killer) sẽ chấm dứt tiến trình Redis với mã <code>exit 137</code>.</li>
  <li><strong>Đồng đội đề xuất dựng sẵn Redis Cluster 6 nút trước khi ra mắt LabFlow "cho dễ mở rộng". Bạn phản biện thế nào theo Chương 11?</strong><br><em>Trả lời mẫu:</em> Hãy đo trước khi mở rộng. Một nút Redis chịu được ~100k+ phép/giây, và tập dữ liệu 0,8–2 GB của LabFlow nằm gọn trong một VPS 6 GB (trần an toàn 3,9 GB ở mức 65%). Cluster làm gãy các lệnh nhiều khoá khác slot (<code>CROSSSLOT</code>) — gồm cả script Lua nhiều khoá nếu thiếu hash tag — và tăng mạnh chi phí vận hành. Hãy bắt đầu bằng một nút (hoặc Sentinel khi cần tự động chuyển dự phòng HA) và chỉ lên Cluster khi RAM hay tải thật sự vượt một máy.</li>
  <li><strong>2 giờ sáng hệ thống báo đặt phòng lỗi. Đồng đội bảo "Khởi động lại container Redis trước cho nhanh". Vì sao bạn cản lại, và bạn gõ gì trước?</strong><br><em>Trả lời mẫu:</em> Khởi động lại sẽ xoá sạch <code>SLOWLOG</code>, lịch sử <code>LATENCY</code>, <code>CLIENT LIST</code> và bộ đếm <code>INFO</code>, làm mất trắng bằng chứng trong khi nguyên nhân gốc còn nguyên khiến sự cố lặp lại sau vài phút. Ta chạy khối phân loại 5 phút trước (<code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, <code>LATENCY LATEST</code>, <code>CLIENT LIST</code>, thử ghi phân loại lỗi, và so hiệu 2 mốc <code>INFO commandstats</code> — tuyệt đối không dùng <code>MONITOR</code>) để khoanh đúng hình dáng hỏng hóc.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Single-flight (một-lượt-duy-nhất)</span><span class="v">Dùng khoá ngắn hạn để khi nhiều yêu cầu cùng trượt một khoá cache, chỉ một bên đọc DB còn các bên khác chờ ngắn.</span></div>
  <div class="kv"><span class="k">Negative caching (đệm kết quả rỗng)</span><span class="v">Lưu dấu hiệu rỗng (<code>__NULL__</code>) kèm TTL ngắn cho ID không tồn tại để chặn tấn công xuyên thủng cache.</span></div>
  <div class="kv"><span class="k">Fencing token (mã hàng rào)</span><span class="v">Số thứ tự đơn điệu tăng cấp kèm mỗi lượt giữ chỗ để CSDL từ chối thao tác ghi đến muộn từ chủ khoá cũ.</span></div>
  <div class="kv"><span class="k">Sliding Window Log (nhật ký cửa sổ trượt)</span><span class="v">Thuật toán giới hạn tần suất chính xác lưu mốc thời gian trong Sorted Set, chạy nguyên tử bằng Lua.</span></div>
  <div class="kv"><span class="k">PEL — Pending Entries List (danh sách chờ xác nhận)</span><span class="v">Danh sách các mục Stream đã giao cho consumer nhưng chưa nhận <code>XACK</code>.</span></div>
  <div class="kv"><span class="k">DLQ — Dead-Letter Queue (hàng đợi thư chết)</span><span class="v">Stream riêng chứa tin độc vượt quá số lần thử lại để tách khỏi PEL mà không làm nghẽn việc lành mạnh.</span></div>
  <div class="kv"><span class="k">Least-privilege ACL (phân quyền ít nhất)</span><span class="v">Cấp cho mỗi dịch vụ đúng tập lệnh và tiền tố khoá tối thiểu nó cần, đồng thời tắt tài khoản <code>default</code>.</span></div>
  <div class="kv"><span class="k">Five-minute triage (phân loại 5 phút)</span><span class="v">Quy trình thu thập <code>PING</code>, <code>INFO</code>, <code>SLOWLOG</code>, <code>LATENCY</code>, <code>CLIENT LIST</code> và lỗi ghi trước khi động vào restart.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Một luồng chi phối mọi thứ:</strong> mô hình một luồng tặng bạn tính nguyên tử miễn phí cho từng lệnh và cho script Lua, nhưng biến mọi lệnh <code>O(N)</code> chậm thành nguy cơ làm đứng cả dịch vụ.</li>
  <li><strong>Tính đúng đắn nằm ở thiết kế của bạn:</strong> Redis không có quay lui, không có ràng buộc lược đồ và không tự bảo vệ khoá — vô hiệu hoá có phiên bản, ghi DB trước, mã hàng rào và worker lặp-lại-vô-hại là những thanh chắn bạn phải tự dựng.</li>
  <li><strong>Kỷ luật vận hành quan trọng hơn chữa cháy:</strong> đặt tiền tố khoá thống nhất, gắn TTL cho mọi khoá tạm, chặn trần mọi Sorted Set và Stream ngay lúc ghi, chừa 35% RAM cho <code>fork</code> CoW, tách cache khỏi state và tắt <code>default</code> bằng ACL ít quyền nhất.</li>
  <li><strong>Đo trước khi mở rộng, chẩn đoán trước khi khởi động lại:</strong> một máy Redis gánh được nhiều hơn bạn nghĩ, và mọi sự cố 2 giờ sáng đều để lại chữ ký rõ ràng trên <code>INFO</code>, <code>SLOWLOG</code>, <code>LATENCY</code> và chỉ số ứng dụng.</li>
  <li><strong>Học tiếp cùng hệ sinh thái trên web:</strong> nối thẳng dự án này với <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 Cache-aside</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Vận hành Redis production</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Observability 11.1 Năm phút đầu</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debug 8.3 Trạng thái cache cũ</a>, <a href="/courses/postgresql">PostgreSQL</a> và <a href="/courses/docker">Docker</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu lệnh chính thức của Redis</span><span class="lc-sub">Tra cứu cú pháp, độ phức tạp O(N), nhóm lệnh ACL và phiên bản hỗ trợ (như HEXPIRE từ Redis 7.4).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn kiểu dữ liệu Redis chính thức</span><span class="lc-sub">Tài liệu gốc về String, Hash, Sorted Set, HyperLogLog và Stream dùng xuyên suốt LabFlow Live.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/interact/programmability/eval-intro/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Lập trình Lua &amp; tính nguyên tử trong Redis</span><span class="lc-sub">Nguyên tắc tách KEYS/ARGV, chuyển đổi kiểu dữ liệu và viết script nguyên tử cho rate limit và giữ chỗ.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">ioredis — Thư viện khách Node.js chính thức</span><span class="lc-sub">Tài liệu về pipeline, chạy Lua eval, xác thực ACL, enableReadyCheck và thời gian chờ fail-fast.</span></span>
</a>
</div>
`,
};
