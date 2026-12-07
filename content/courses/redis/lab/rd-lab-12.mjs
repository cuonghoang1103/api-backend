/**
 * redis — 🧪 Lab 12 — Diagnose LabFlow Redis: Triage, 7 Shapes, Toolkit & 8 Alerts / 🧪 Lab 12 — Chẩn đoán Redis cho LabFlow: phân loại 5 phút, 7 hình dáng & 8 cảnh báo
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-12.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-12/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 12 — Diagnose LabFlow Redis: Triage, 7 Shapes, Toolkit & 8 Alerts|||🧪 Lab 12 — Chẩn đoán Redis cho LabFlow: phân loại 5 phút, 7 hình dáng & 8 cảnh báo",
  slug: "rd-lab-12",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay diễn tập 6 tình huống chẩn đoán và giám sát Redis Chương 12 trên Redis thật cùng ioredis cho LabFlow: khối phân loại 5 phút trước khi restart, 7 hình dáng hỏng hóc + XAUTOCLAIM + chuỗi nhân quả, LATENCY/--memkeys/OBJECT ENCODING/COMMAND GETKEYS + hiệu INFO commandstats thay MONITOR, 12 chỉ số (gồm p99 từ INFO latencystats) + 8 cảnh báo theo delta + xoá 4 nhiễu + chỉ số ứng dụng, 10 luật sống sót + kiểm tra Redis/Valkey, và vá 5 lỗi ẩn 2 giờ sáng kèm ca chẩn đoán sự cố sống bằng redis-cli.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Hands-on Lab · Diagnostics, Monitoring &amp; 10 Survival Rules</span>
<h2>Diagnose a 2 AM LabFlow Redis incident: five-minute triage, seven failure shapes, safe toolkit, and eight actionable alerts</h2>
<p class="lead">Run six hands-on incident-response and observability drills on live Redis and <code>ioredis</code>: execute the complete five-minute triage block before touching restart, classify all seven failure shapes and trace their causal chain, wield <code>LATENCY</code> / <code>--memkeys</code> / <code>OBJECT ENCODING</code> / <code>COMMAND GETKEYS</code> and replace <code>MONITOR</code> with two-snapshot <code>INFO commandstats</code> diffing, build the 12-metric collector + 8 alerts while deleting 4 noisy alarms and adding app-side metrics, audit the 10 survival rules plus Redis 7.4+/Valkey compatibility, and patch five planted bugs in a 2 AM incident drill.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> through <a href="/courses/redis/learn?lessonSlug=rd-lab-11">Lab 11</a>, it is <strong>2:15 AM</strong> the night before the campus showcase for <strong>LabFlow</strong> (your SWP391 lab-room booking, IoT telemetry, background worker, and analytics app running behind Cloudflare &rarr; nginx &rarr; Docker Compose on a single 6 GB RAM VPS, mirroring <code>cuongthai.com</code>). Your pager fires with the classic useless message: <em>"LabFlow is slow and some room bookings are failing!"</em></p>
<p>Remember a real production lesson from <code>cuongthai.com</code>: an error (<code>Upstream stream ended without a terminal response event</code>) was nearly written off as a broken model until someone checked what else was running and discovered an overlapping benchmark creating load. The exact same rule governs Redis incidents: <strong>never guess from the first symptom, and never hit restart before gathering evidence</strong>. Your tech lead hands you six concrete Chapter 12 drills before you touch the production server:</p>
<ul>
  <li><strong>Five-minute triage without destroying evidence:</strong> Run the full triage block (<code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, write-error classification) across a three-fault live incident and prove why restarting first wipes <code>SLOWLOG</code> and <code>INFO</code> counters (<a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Lesson 12.1</a>).</li>
  <li><strong>Seven failure shapes &amp; causal chain:</strong> Group <code>CLIENT LIST</code> to catch unnamed connection leaks, rescue a stalled Stream consumer group with <code>XAUTOCLAIM</code>, distinguish all seven shapes (four Redis faults + three "all-green Redis" app faults), and order a multi-finding chain from root cause to final symptom (<a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Lesson 12.2</a>).</li>
  <li><strong>Safe built-in diagnostic toolkit:</strong> Enable <code>latency-monitor-threshold</code> so <code>LATENCY LATEST</code> and <code>LATENCY DOCTOR</code> actually capture spikes, contrast <code>--bigkeys</code> (element count) vs <code>--memkeys</code> (bytes) with <code>OBJECT ENCODING</code>, inspect <code>movablekeys</code> commands with <code>COMMAND INFO</code> / <code>COMMAND GETKEYS</code>, and replace dangerous <code>MONITOR</code> with zero-leak <code>INFO commandstats</code> diffing (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Lesson 12.3</a>).</li>
  <li><strong>12 metrics, 8 alerts, 4 deleted alarms &amp; app instrumentation:</strong> Collect all 12 core metrics in pairs, evaluate the 8 actionable alerts using rate/increase (<code>delta &gt; 0</code>) and <code>for:</code> windows with runbooks, delete the 4 noisy alerts that train alert fatigue, and add application-side cache/worker metrics that catch green-Redis incidents (<a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Lesson 12.4</a>).</li>
  <li><strong>10 survival rules &amp; Redis/Valkey check:</strong> Harden a mini LabFlow URL shortener (atomic <code>SET NX EX</code> with TTL jitter, HyperLogLog, <code>HEXPIRE</code>, capped Stream &amp; Sorted Set, write-DB-then-DEL), audit it against the 10 survival rules including 60–70% RAM fork headroom, and probe runtime <code>HEXPIRE</code> support for Redis 7.4+ vs Valkey (<a href="/courses/redis/learn?lessonSlug=rd-12-5-ket-khoa">Lesson 12.5</a>).</li>
  <li><strong>2 AM incident drill (0/5 &rarr; 5/5) + live mystery diagnosis:</strong> Diagnose and patch five hidden bugs spanning Lessons 12.1–12.5 inside LabFlow's on-call responder script, then spin up a live unannounced multi-fault Redis server and diagnose it yourself via <code>redis-cli</code>.</li>
</ul>

<div class="note-ct">
  <p><strong>Everyday mental models for Chapter 12:</strong></p>
  <ul>
    <li><strong>Triage block vs restart-first</strong> = an ER nurse checking pulse, blood pressure, and temperature in one sweep before giving medicine. Hitting restart first is like unplugging the heart monitor and shredding the patient chart before the doctor arrives.</li>
    <li><strong><code>--bigkeys</code> vs <code>--memkeys</code></strong> = counting containers in the fridge (<code>--bigkeys</code>: 600 tiny chili-sauce packets) versus weighing what actually fills the shelves (<code>--memkeys</code>: 5 heavy pots).</li>
    <li><strong>Noisy alerts</strong> = a smoke detector that screams every time you fry an egg — within a week everyone pulls out the battery and sleeps right through a real fire.</li>
    <li><strong>Server metrics vs app metrics</strong> = the electric meter outside the house spinning smoothly in green (Redis healthy), while the kitchen stove is boiling over (database stampede, stale cache, dead workers).</li>
  </ul>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">5-min triage</span><span class="lz-d">4 questions, all findings at once, OOM/MISCONF/NOREPLICAS, restart trap</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">7 shapes &amp; chain</span><span class="lz-d">CLIENT LIST group, XAUTOCLAIM rescue, 7 shapes, root-to-symptom order</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Safe toolkit</span><span class="lz-d">LATENCY DOCTOR, --bigkeys vs --memkeys, COMMAND GETKEYS, commandstats diff</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">12 metrics &amp; 8 alerts</span><span class="lz-d">Rate-based alerts + for:, delete 4 noisy alarms, add app-side observer</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">10 rules &amp; Valkey</span><span class="lz-d">Jitter, HLL, HEXPIRE, capped Stream/ZSet, DB-then-DEL, fork RAM audit</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">2 AM bug-hunt &amp; live CLI</span><span class="lz-d">Patch 5 hidden bugs (5/5) + diagnose a live mystery Redis via redis-cli</span></div>
</div>

<p><strong>Estimated time:</strong> 85–115 minutes. This lab practises all five lessons of Chapter 12: <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">12.1 First five minutes of a Redis incident</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">12.2 Seven failure shapes</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">12.3 Diagnostic toolkit</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">12.4 Monitoring: dashboard and eight alerts</a>, and <a href="/courses/redis/learn?lessonSlug=rd-12-5-ket-khoa">12.5 What you know and where to go next</a> (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Redis production operations</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 Cache-aside pitfalls</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 BullMQ workers</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 Alerts as a promise to wake someone</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Observability 11.1 First five minutes</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 Stale cache</a>).</p>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li><strong>I can run a complete 5-minute triage without destroying evidence:</strong> collect <code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, and write-error diagnostics in one pass, extract all independent faults, classify <code>OOM</code> / <code>MISCONF</code> / <code>NOREPLICAS</code>, and explain why restarting first wipes forensics.</li>
  <li><strong>I can distinguish all 7 failure shapes and trace causal chains:</strong> separate the 4 Redis-side shapes from the 3 green-Redis app shapes, group <code>CLIENT LIST</code> by client name, rescue stuck Stream jobs with <code>XAUTOCLAIM</code>, and sort multi-finding incidents from root cause to loud final symptom.</li>
  <li><strong>I can use Redis's safe built-in diagnostics instead of <code>MONITOR</code>:</strong> activate <code>latency-monitor-threshold</code> for <code>LATENCY LATEST</code> / <code>DOCTOR</code>, choose <code>--memkeys</code> + <code>MEMORY USAGE</code> + <code>OBJECT ENCODING</code> over <code>--bigkeys</code> for byte hunts, inspect <code>movablekeys</code> commands via <code>COMMAND GETKEYS</code>, and diff two <code>INFO commandstats</code> snapshots with zero secret leakage.</li>
  <li><strong>I can design noise-free monitoring and app-side visibility:</strong> gather the 12 core metrics, evaluate the 8 actionable alerts on deltas and <code>for:</code> windows with runbooks, remove the 4 noisy alerts, and track per-cache misses and worker heartbeats in application code.</li>
  <li><strong>I can enforce the 10 survival rules and verify Redis/Valkey compatibility:</strong> apply TTL jitter, bounded collections, delete-on-write invalidation, 60–70% RAM <code>maxmemory</code> sizing, and runtime <code>COMMAND INFO hexpire</code> checks.</li>
</ul>

<div class="callout ok">
  <p><strong>Done when (whole lab):</strong></p>
  <ul>
    <li>Running all six unmodified starter scripts reproduces the exact blind spots and bugs (including <code>FINDINGS (0): none</code>, <code>Shapes matched: 0/7</code>, <code>events=0</code> in LATENCY, false alarm on stale <code>evictedKeys=50</code>, missing TTL/jitter/cache-delete, and <code>DRILL RESULT: 0/5 passed</code>).</li>
    <li>Completing the <code>TODO</code> / <code>BUG</code> blocks makes all six scripts pass every stable invariant: <code>FINDINGS (3)</code> + <code>slowlog_len=0</code> after restart, <code>Shapes matched: 7/7</code> + <code>pending=0</code> after <code>XAUTOCLAIM</code>, <code>events=1</code> + <code>True byte culprit=labflow:hash:few-huge</code> + <code>Top cost cmd=hgetall</code> with <code>leakedSecretInDiff=false</code>, <code>p99Ms &gt; 0</code> + <code>firing=0</code> on healthy old counter + <code>firing=8/8</code> on incident + <code>Delete (4)</code> + 2 app incidents caught, <code>Good setup: passed=true</code> + <code>supportsHexpire=true</code>, <code>DRILL RESULT: 5/5 passed</code>, and all 4 failure shapes identified via live <code>redis-cli</code> in Task 6 Part B.</li>
  </ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites (local <code>redis-server</code> required):</strong> Node.js 22+ (runs <code>.mjs</code> natively; if you run <code>.ts</code> files on Node 22 older than 22.18, pass <code>--experimental-strip-types</code>) and <strong>Redis 7.4+ installed locally</strong> with both <code>redis-server</code> and <code>redis-cli</code> on the same shell <code>PATH</code> as Node.js. Every script in this lab spawns an isolated temporary <code>redis-server</code> with custom flags (<code>--maxmemory</code>, <code>--maxclients</code>, <code>--slowlog-log-slower-than</code>, <code>--latency-monitor-threshold</code>), and Task 3 invokes <code>redis-cli --bigkeys</code> / <code>--memkeys</code>, so a standalone Docker container on port <code>6379</code> is only useful for optional CLI practice and cannot replace a local <code>redis-server</code> binary:</p>
<ul>
  <li><strong>macOS:</strong> <code>brew install redis</code> (installs both <code>redis-server</code> and <code>redis-cli</code> 7.4+/8.x).</li>
  <li><strong>Linux (Ubuntu/Debian):</strong> install Redis 7.4+ from the official Redis APT repository (<code>redis-server</code> + <code>redis-tools</code>) so <code>INFO latencystats</code> (Task 4) and <code>HEXPIRE</code> (Task 5) work.</li>
  <li><strong>Windows:</strong> Redis does not ship a native Windows <code>redis-server</code> binary. Run this entire lab <strong>inside WSL2 (Ubuntu)</strong> — install Node.js 22+ and Redis 7.4+ (<code>redis-server</code> + <code>redis-cli</code>) inside WSL2, and run every command in this lab from your WSL2 Ubuntu terminal (do <strong>not</strong> use PowerShell or Git Bash on native Windows).</li>
</ul>
<p>All real outputs in this lab were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — exact microsecond timings, byte totals, and <code>redis_version</code> on your machine will differ.</p>
<p><strong>Port &amp; isolation note:</strong> Every script spawns a temporary <code>redis-server</code> on <code>127.0.0.1</code> using ports <code>19101–19107</code> and shuts it down cleanly in <code>finally</code>, leaving your default port-<code>6379</code> Redis untouched. When running standalone <code>redis-cli</code> commands against your own local port-<code>6379</code> Redis, omit <code>-p &lt;port&gt;</code>.</p>

<pre><code class="language-bash"># Check versions first
redis-server --version
redis-cli --version
node -v</code></pre>

<p><strong>Create the complete starter workspace locally:</strong> Copy and run this single shell block in your macOS/Linux/WSL2 terminal to generate <code>package.json</code>, install <code>ioredis</code>, create the shared helper <code>cong-cu/redis-tam.mjs</code>, and write all seven starter scripts under <code>chay/rd-lab-12/khoi-dau/</code>:</p>

<pre><code class="language-bash"># Dựng trọn bộ khởi đầu Lab 12 trên máy bạn (chạy 1 lần trong terminal macOS/Linux/WSL2)
mkdir -p lab-redis-ch12/cong-cu lab-redis-ch12/chay/rd-lab-12/khoi-dau &amp;&amp; cd lab-redis-ch12

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-redis-ch12",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "^5.4.0"
  }
}
EOF
npm install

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
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/01-triage.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/01-triage.mjs
// Nhiệm vụ 1 (Bài 12.1): Chạy khối phân loại 5 phút TRƯỚC khi đụng vào restart,
// gọi tên đủ mọi phát hiện độc lập, phân loại lỗi ghi (OOM/MISCONF/NOREPLICAS),
// và chứng minh vì sao restart trước sẽ xoá sạch bằng chứng.
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19101;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

// Tạo sự cố 3 lớp giống 2 giờ sáng trên LabFlow
async function seedIncident(port) {
  const seeder = new Redis({ host: '127.0.0.1', port, connectionName: 'seeder' });
  const pipe = seeder.pipeline();
  for (let i = 0; i &lt; 2000; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, 'ok', 'EX', 3600);
  await pipe.exec();

  // Nhồi dữ liệu không TTL tới khi chạm trần maxmemory (3 MB, noeviction)
  const chunk = 'B'.repeat(32768);
  for (let i = 0; i &lt; 120; i++) {
    try { await seeder.set(&#96;labflow:leak:blob:&#36;{i}&#96;, chunk); }
    catch { break; }
  }
  await seeder.quit();

  // Một client mang tên report-cron chạy KEYS O(N) làm dính SLOWLOG
  const rogue = new Redis({ host: '127.0.0.1', port, connectionName: 'report-cron' });
  await rogue.eval('local s=0 for i=1,80000 do s=s+i end return s', 0);
  await rogue.keys('labflow:sess:*');

  // Mở kết nối rò gần sát maxclients=32 và đẩy thêm 4 kết nối bị từ chối
  const leaked = [];
  for (let i = 0; i &lt; 26; i++) {
    const c = new Redis({ host: '127.0.0.1', port, lazyConnect: false, enableReadyCheck: false, maxRetriesPerRequest: 1 });
    c.on('error', () =&gt; {});
    leaked.push(c);
  }
  await sleep(150);

  const rejectedSockets = [];
  for (let i = 0; i &lt; 10; i++) {
    const s = net.connect(port, '127.0.0.1');
    s.on('error', () =&gt; {});
    rejectedSockets.push(s);
  }
  await sleep(150);

  return {
    async cleanup() {
      for (const s of rejectedSockets) s.destroy();
      for (const c of leaked) c.disconnect();
      rogue.disconnect();
    },
  };
}

// TODO 1: Chạy đủ khối phân loại 4 câu hỏi từ Bài 12.1 (KHÔNG chạy KEYS, FLUSHALL hay MONITOR):
// - PING -&gt; alive
// - INFO clients -&gt; connectedClients, blockedClients, maxclients
// - INFO memory -&gt; usedMemory, maxmemory, policy, fragRatio
// - INFO stats -&gt; opsPerSec, rejectedConnections, evictedKeys, keyspaceMisses
// - INFO persistence -&gt; rdbOk, aofOk, loading
// - INFO replication -&gt; role, connectedSlaves
// - SLOWLOG GET 5 -&gt; mảng [{ id, durationUsec, cmd, clientName }]
// - Thử ghi SET triage:probe 1 và bắt lỗi (nếu có) -&gt; writeProbeError
async function runTriageBlock(client) {
  const pong = await client.ping();
  return {
    alive: pong === 'PONG',
    loading: 0,
    connectedClients: 0,
    blockedClients: 0,
    maxclients: 0,
    usedMemory: 0,
    maxmemory: 0,
    policy: 'unknown',
    fragRatio: 0,
    opsPerSec: 0,
    rejectedConnections: 0,
    evictedKeys: 0,
    rdbOk: false,
    aofOk: false,
    role: 'unknown',
    slowlog: [],
    writeProbeError: null,
  };
}

// TODO 2: Phân loại thông báo lỗi khi ghi thất bại (Bài 12.1):
// Trả về 'OOM' | 'MISCONF' | 'NOREPLICAS' | 'OTHER'
function classifyWriteError(errMsg) {
  void errMsg;
  return 'OTHER';
}

// TODO 3: Đọc toàn bộ khối phân loại và trả về TẤT CẢ các phát hiện độc lập (không dừng ở cái đầu tiên!):
// - Nếu slowlog có lệnh chứa 'KEYS' hoặc 'EVAL' -&gt; thêm 'blocking_command'
// - Nếu writeProbeError là OOM hoặc (maxmemory &gt; 0 &amp;&amp; usedMemory / maxmemory &gt;= 0.85) -&gt; thêm 'memory_wall_oom'
// - Nếu rejectedConnections &gt; 0 hoặc (maxclients &gt; 0 &amp;&amp; connectedClients / maxclients &gt;= 0.75) -&gt; thêm 'connection_exhaustion'
function analyzeTriage(t) {
  void t;
  return [];
}

let srv = await batRedisTam(PORT, [
  '--maxmemory', '3mb',
  '--maxmemory-policy', 'noeviction',
  '--maxclients', '32',
  '--slowlog-log-slower-than', '100',
  '--latency-monitor-threshold', '1',
]);

let incident = null;
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'oncall-triage' });
  incident = await seedIncident(PORT);

  const triage = await runTriageBlock(admin);
  const findings = analyzeTriage(triage);
  const readStillWorks = await admin.get('labflow:sess:0');

  console.log('=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===');
  console.log(&#96;Q1 alive=&#36;{triage.alive} | loading=&#36;{triage.loading} | role=&#36;{triage.role}&#96;);
  console.log(&#96;Q2 slowlog_count=&#36;{triage.slowlog.length} | top_cmd=&#36;{triage.slowlog[0]?.cmd ?? 'none'} | top_client=&#36;{triage.slowlog[0]?.clientName ?? 'none'}&#96;);
  console.log(&#96;Q3 mem_ratio=&#36;{triage.maxmemory ? (triage.usedMemory / triage.maxmemory).toFixed(2) : '0.00'} | policy=&#36;{triage.policy} | evicted=&#36;{triage.evictedKeys} | write_err=&#36;{classifyWriteError(triage.writeProbeError ?? '')} | read_sess0=&#36;{readStillWorks}&#96;);
  console.log(&#96;Q4 clients=&#36;{triage.connectedClients}/&#36;{triage.maxclients} | rejected=&#36;{triage.rejectedConnections} | rdbOk=&#36;{triage.rdbOk} | aofOk=&#36;{triage.aofOk}&#96;);
  console.log(&#96;FINDINGS (&#36;{findings.length}): &#36;{findings.join(', ') || 'none'}&#96;);

  console.log('=== [TASK 1] WRITE ERROR CLASSIFIER ===');
  const samples = [
    "OOM command not allowed when used memory &gt; 'maxmemory'.",
    'MISCONF Redis is configured to save RDB snapshots, but it is currently unable to persist to disk.',
    'NOREPLICAS Not enough good replicas to write.',
  ];
  for (const s of samples) console.log(&#96;  &#36;{classifyWriteError(s)} &lt;- &#36;{s.slice(0, 42)}&#96;);

  // Chứng minh bẫy "khởi động lại trước": mất sạch SLOWLOG và bộ đếm INFO
  const slowBefore = (await admin.call('SLOWLOG', 'LEN'));
  const statsBefore = parseInfo(await admin.info('stats'));
  await incident.cleanup();
  incident = null;
  await admin.quit();
  admin = null;

  await srv.tat();
  srv = await batRedisTam(PORT, ['--maxmemory', '3mb', '--maxmemory-policy', 'noeviction', '--maxclients', '32', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '1']);
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'after-restart', enableReadyCheck: false });
  const slowAfter = await admin.call('SLOWLOG', 'LEN');
  const statsAfter = parseInfo(await admin.info('stats'));

  console.log('=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===');
  console.log(&#96;Before restart: slowlog_len=&#36;{slowBefore} | rejected_connections=&#36;{statsBefore.rejected_connections}&#96;);
  console.log(&#96;After  restart: slowlog_len=&#36;{slowAfter} | rejected_connections=&#36;{statsAfter.rejected_connections}  &lt;-- EVIDENCE WIPED!&#96;);
} finally {
  if (incident) await incident.cleanup();
  if (admin) admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs
// Nhiệm vụ 2 (Bài 12.2): Phân biệt 7 hình dáng hỏng hóc trên Redis thật,
// gom nhóm CLIENT LIST tìm chỗ rò, đòi lại việc kẹt bằng XAUTOCLAIM,
// và xếp chuỗi nhân quả từ nguyên nhân gốc tới triệu chứng ồn ào cuối cùng.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19102;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// TODO 1: Gom nhóm đầu ra CLIENT LIST theo tên kết nối (trường name=...).
// Nếu name rỗng thì gán là '(unnamed)'. Trả về mảng [{ name, count }] sắp xếp giảm dần theo count.
function groupClientsByName(clientListRaw) {
  void clientListRaw;
  return [];
}

// TODO 2: Nhận diện đủ 7 hình dáng hỏng hóc (Bài 12.2) từ ảnh chụp chỉ số:
// 'blocking_command' | 'memory_wall' | 'connection_leak' | 'fork_stall' |
// 'cache_stampede' | 'silent_stale_cache' | 'stalled_queue'
// Trả về { shape, isRedisFault, immediateAction, permanentFix }
function classifyFailureShape(snap) {
  void snap;
  return { shape: 'unknown', isRedisFault: true, immediateAction: 'todo', permanentFix: 'todo' };
}

// TODO 3: Sắp xếp danh sách phát hiện hỗn hợp theo đúng chuỗi nhân quả (từ gốc -&gt; ngọn):
// Thứ tự gốc -&gt; ngọn: unbounded_keys -&gt; memory_wall -&gt; eviction_spike -&gt; cache_stampede -&gt; connection_exhaustion
function traceCausalChain(findings) {
  // Lỗi cố ý trong khung khởi đầu: chỉ lấy phát hiện ồn ào cuối cùng!
  return findings.slice(-1);
}

// TODO 4: Khôi phục hàng đợi Stream đang kẹt (Shape 7):
// Dùng XAUTOCLAIM trên streamKey, groupName, consumer mới 'worker-rescue', minIdleMs = 50, start = '0-0'
// rồi XACK từng ID đã đòi lại được. Trả về số mục đã cứu và đã ACK.
async function rescueStalledStream(redis, streamKey, groupName) {
  void redis; void streamKey; void groupName;
  return 0;
}

const srv = await batRedisTam(PORT, ['--maxmemory', '4mb', '--maxmemory-policy', 'noeviction', '--slowlog-log-slower-than', '100']);
const leaked = [];
const named = [];
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'triage-admin' });

  // Hình dáng 3: tạo 6 kết nối rò không tên + 2 kết nối có tên labflow-api
  for (let i = 0; i &lt; 6; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT });
    await c.ping();
    leaked.push(c);
  }
  for (let i = 0; i &lt; 2; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
    await c.ping();
    named.push(c);
  }
  const clientListRaw = await admin.call('CLIENT', 'LIST');
  const groups = groupClientsByName(clientListRaw);

  console.log('=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===');
  for (const g of groups) console.log(&#96;  &#36;{g.name}: &#36;{g.count}&#96;);

  // Hình dáng 7: Stream có consumer chết để lại 2 việc pending + 2 việc lag (Redis INFO vẫn xanh!)
  const STREAM = 'labflow:jobs';
  const GROUP = 'workers';
  await admin.xgroup('CREATE', STREAM, GROUP, '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 4; i++) await admin.xadd(STREAM, '*', 'job', &#96;booking-&#36;{i}&#96;);
  // worker-dead đọc 2 việc rồi "chết" không XACK
  await admin.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 2, 'STREAMS', STREAM, '&gt;');
  await sleep(80);

  const beforeInfo = await admin.xinfo('GROUPS', STREAM);
  const toObj = (arr) =&gt; { const o = {}; for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1]; return o; };
  const gBefore = toObj(beforeInfo[0]);
  const rescued = await rescueStalledStream(admin, STREAM, GROUP);
  const gAfter = toObj((await admin.xinfo('GROUPS', STREAM))[0]);

  console.log('=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===');
  console.log(&#96;Before rescue: pending=&#36;{gBefore.pending} | lag=&#36;{gBefore.lag}&#96;);
  console.log(&#96;After  rescue: rescued=&#36;{rescued} | pending=&#36;{gAfter.pending} | lag=&#36;{gAfter.lag}&#96;);

  // Kiểm tra bộ phân loại đủ 7 hình dáng
  const cases = [
    { name: 'Case 1', latencyMs: 320, opsDrop: true, slowlogHit: true },
    { name: 'Case 2', writeErr: 'OOM', readOk: true, memRatio: 0.99 },
    { name: 'Case 3', clientsRatio: 0.98, rejectedDelta: 120, monotonicGrowth: true },
    { name: 'Case 4', latencyMs: 1800, slowlogHit: false, forkUsec: 1841204, thpEnabled: 'always' },
    { name: 'Case 5', redisGreen: true, dbSpikeOnTtlPeriod: true },
    { name: 'Case 6', redisGreen: true, cacheDiffersFromDb: true },
    { name: 'Case 7', redisGreen: true, streamPendingGrowing: true, blockedClientsZero: true },
  ];
  console.log('=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===');
  let matched = 0;
  const expected = ['blocking_command', 'memory_wall', 'connection_leak', 'fork_stall', 'cache_stampede', 'silent_stale_cache', 'stalled_queue'];
  cases.forEach((c, idx) =&gt; {
    const r = classifyFailureShape(c);
    if (r.shape === expected[idx]) matched++;
    console.log(&#96;  &#36;{c.name}: shape=&#36;{r.shape} | redisFault=&#36;{r.isRedisFault} | now=&#36;{r.immediateAction}&#96;);
  });
  console.log(&#96;Shapes matched: &#36;{matched}/7&#96;);

  const chain = traceCausalChain(['connection_exhaustion', 'eviction_spike', 'unbounded_keys', 'cache_stampede', 'memory_wall']);
  console.log('=== [TASK 2] CAUSAL CHAIN ORDER ===');
  console.log(&#96;Root -&gt; Symptom: &#36;{chain.join(' -&gt; ')}&#96;);
} finally {
  for (const c of leaked) c.disconnect();
  for (const c of named) c.disconnect();
  if (admin) admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/03-toolkit.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/03-toolkit.mjs
// Nhiệm vụ 3 (Bài 12.3): Dùng đúng bộ công cụ chẩn đoán có sẵn trong Redis —
// LATENCY (threshold/LATEST/DOCTOR), --bigkeys vs --memkeys + OBJECT ENCODING,
// COMMAND INFO / GETKEYS, và thay MONITOR bằng so sánh 2 ảnh chụp INFO commandstats.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19103;

// TODO 1: Bật latency-monitor-threshold = 10 ms, tạo một lệnh Lua chậm ~25 ms,
// rồi đọc LATENCY LATEST và LATENCY DOCTOR (dòng đầu). Trả về { eventsCount, eventName, doctorHasCommand }.
async function runLatencyCheck(redis) {
  // Lỗi cố ý: chưa bật latency-monitor-threshold (đang là 0) nên LATENCY LATEST trống rỗng!
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 25 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  return { eventsCount: latest.length, eventName: latest[0]?.[0] ?? 'none', doctorHasCommand: false };
}

// TODO 2: Đo OBJECT ENCODING và MEMORY USAGE &lt;key&gt; SAMPLES 0 cho cả 3 hash,
// trả về mảng [{ key, encoding, bytes }] và chỉ ra khoá ăn nhiều byte nhất.
async function inspectHashes(redis, keys) {
  void redis;
  return keys.map((k) =&gt; ({ key: k, encoding: 'unknown', bytes: 0 }));
}

// TODO 3: Dùng COMMAND INFO georadius để kiểm tra cờ 'denyoom' và 'movablekeys',
// và dùng COMMAND GETKEYS EVAL "return 1" 2 labflow:a labflow:b arg1 để lấy danh sách khoá.
async function inspectUnknownCommands(redis) {
  void redis;
  return { hasDenyOom: false, hasMovableKeys: false, evalKeys: [] };
}

// TODO 4: Thay MONITOR bằng hàm diffCommandStats(beforeRaw, afterRaw):
// Đọc 2 ảnh chụp INFO commandstats, tính hiệu deltaCalls và deltaUsec cho từng lệnh,
// chỉ giữ các lệnh có deltaCalls &gt; 0, trả về mảng [{ cmd, deltaCalls, deltaUsec, avgUsec }] giảm dần theo deltaUsec.
function diffCommandStats(beforeRaw, afterRaw) {
  void beforeRaw; void afterRaw;
  return [];
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'allkeys-lru', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'toolkit-lab' });

  // Nạp 3 hash để đối chiếu --bigkeys (số phần tử) với --memkeys (số byte)
  await redis.hset('labflow:hash:compact', 'room', 'A101', 'status', 'open', 'seats', '30');
  const manyFields = [];
  for (let i = 0; i &lt; 600; i++) manyFields.push(&#96;f&#36;{i}&#96;, '1');
  await redis.hset('labflow:hash:many-small', ...manyFields);
  const bigVal = 'X'.repeat(40000);
  await redis.hset('labflow:hash:few-huge', 'blob1', bigVal, 'blob2', bigVal, 'blob3', bigVal, 'blob4', bigVal, 'blob5', bigVal);

  // Chứng minh OBJECT FREQ báo lỗi trên chính sách LRU (cần LFU)
  let freqErr = 'none';
  try { await redis.call('OBJECT', 'FREQ', 'labflow:hash:compact'); }
  catch (e) { freqErr = e.message; }
  const idle = await redis.call('OBJECT', 'IDLETIME', 'labflow:hash:compact');

  // Chạy thật redis-cli --bigkeys và --memkeys
  const bigOut = execFileSync('redis-cli', ['-p', String(PORT), '--bigkeys'], { encoding: 'utf8' });
  const memOut = execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' });
  const bigHashLine = bigOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';
  const memHashLine = memOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';

  const lat = await runLatencyCheck(redis);
  const hashStats = await inspectHashes(redis, ['labflow:hash:compact', 'labflow:hash:many-small', 'labflow:hash:few-huge']);
  const topByteKey = [...hashStats].sort((a, b) =&gt; b.bytes - a.bytes)[0]?.key ?? 'none';
  const cmdInfo = await inspectUnknownCommands(redis);

  // So sánh 2 ảnh chụp INFO commandstats (an toàn thay cho MONITOR)
  const beforeStats = await redis.info('commandstats');
  await redis.set('labflow:sess:secret', 'jwt-token-do-not-leak-991', 'EX', 60);
  for (let i = 0; i &lt; 15; i++) await redis.get('labflow:sess:secret');
  for (let i = 0; i &lt; 3; i++) await redis.hgetall('labflow:hash:many-small');
  const afterStats = await redis.info('commandstats');
  const diffs = diffCommandStats(beforeStats, afterStats);

  console.log('=== [TASK 3] LATENCY FAMILY ===');
  console.log(&#96;events=&#36;{lat.eventsCount} | event=&#36;{lat.eventName} | doctorHasCommand=&#36;{lat.doctorHasCommand}&#96;);

  console.log('=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===');
  console.log(&#96;--bigkeys: &#36;{bigHashLine}&#96;);
  console.log(&#96;--memkeys: &#36;{memHashLine}&#96;);
  for (const h of hashStats) console.log(&#96;  &#36;{h.key} -&gt; encoding=&#36;{h.encoding} | bytes=&#36;{h.bytes}&#96;);
  console.log(&#96;True byte culprit=&#36;{topByteKey} | OBJECT IDLETIME&gt;=0=&#36;{idle &gt;= 0} | OBJECT FREQ on LRU=&#36;{freqErr.split(',')[0]}&#96;);

  console.log('=== [TASK 3] COMMAND INTROSPECTION ===');
  console.log(&#96;georadius denyoom=&#36;{cmdInfo.hasDenyOom} | movablekeys=&#36;{cmdInfo.hasMovableKeys} | EVAL keys=&#36;{cmdInfo.evalKeys.join(',') || 'none'}&#96;);

  console.log('=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===');
  for (const d of diffs.slice(0, 4)) console.log(&#96;  &#36;{d.cmd}: +&#36;{d.deltaCalls} calls | +&#36;{d.deltaUsec} usec | avg=&#36;{d.avgUsec.toFixed(1)} usec&#96;);
  console.log(&#96;Top cost cmd=&#36;{diffs[0]?.cmd ?? 'none'} | leakedSecretInDiff=&#36;{JSON.stringify(diffs).includes('jwt-token')}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/04-monitoring.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/04-monitoring.mjs
// Nhiệm vụ 4 (Bài 12.4): Thu thập 12 chỉ số cốt lõi từ Redis thật,
// viết 8 luật cảnh báo đáng đánh thức (kèm mệnh đề for: và sổ tay runbook),
// xoá 4 cảnh báo nhiễu, và gắn chỉ số ứng dụng để bắt 2 sự cố "chỉ số Redis xanh".
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19104;

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

// TODO 1: Thu thập đủ 12 chỉ số cốt lõi (Bài 12.4) từ INFO + INFO latencystats + XINFO GROUPS:
// - Đọc INFO memory, clients, stats, persistence, replication, latencystats (có từ Redis 7.0+) và XINFO GROUPS
// - Tính p99LatencyMs bằng cách lấy giá trị p99 lớn nhất (µs) trong các dòng latency_percentiles_usec_* của INFO latencystats rồi chia 1000 để ra ms
//   (ở production, redis_exporter xuất đúng trường này thành redis_latency_percentiles_usec{quantile="0.99"})
// Trả về object chứa: memRatio, clientRatio, p99LatencyMs, opsPerSec, rejectedConnections,
// evictedKeys, keyspaceHits, keyspaceMisses, rdbOk, aofOk, latestForkUsec, rdbLastCowSize,
// masterLinkUp, blockedClients, streamLag, streamPending, fragRatio
async function collectTwelveMetrics(redis, streamKey, groupName) {
  void redis; void streamKey; void groupName;
  return {
    memRatio: 0, clientRatio: 0, p99LatencyMs: -1, opsPerSec: 0,
    rejectedConnections: 0, evictedKeys: 0, keyspaceHits: 0, keyspaceMisses: 0,
    rdbOk: false, aofOk: false, latestForkUsec: 0, rdbLastCowSize: 0,
    masterLinkUp: false, blockedClients: -1, streamLag: -1, streamPending: -1, fragRatio: 0,
  };
}

// TODO 2: Đánh giá 8 cảnh báo (Bài 12.4) theo mức bão hoà (75%/50%), hiệu tăng (delta &gt; 0, KHÔNG dùng tổng cộng dồn),
// cửa sổ for: (durationsMin) và trả về mảng [{ alert, runbook }]:
// - RedisMemoryHigh: curr.memRatio &gt; 0.75 &amp;&amp; dur.memHigh &gt;= 10
// - RedisEvictingKeys: (curr.evictedKeys - prev.evictedKeys) &gt; 0
// - RedisConnectionsHigh: curr.clientRatio &gt; 0.5 &amp;&amp; dur.connHigh &gt;= 15
// - RedisRejectingConnections: (curr.rejectedConnections - prev.rejectedConnections) &gt; 0
// - RedisPersistenceFailing: !curr.rdbOk || !curr.aofOk
// - RedisReplicationBroken: curr.masterLinkUp === false &amp;&amp; dur.replDown &gt;= 1
// - RedisLatencyHigh: curr.p99LatencyMs &gt; 10 &amp;&amp; dur.latHigh &gt;= 5
// - RedisWorkersGone: curr.blockedClients === 0 &amp;&amp; dur.workersZero &gt;= 5
function evaluateEightAlerts(prev, curr, dur) {
  // Lỗi cố ý trong khung khởi đầu: báo động theo tổng cộng dồn cũ evictedKeys &gt; 0!
  void prev; void dur;
  const alerts = [];
  if (curr.evictedKeys &gt; 0) alerts.push({ alert: 'RedisEvictingKeys', runbook: 'none' });
  return alerts;
}

// TODO 3: Kiểm toán danh sách cảnh báo — trong 8 tên đưa vào (4 cảnh báo thật + 4 nhiễu),
// giữ 4 cảnh báo thật trong keep và chuyển 4 cảnh báo nhiễu sau sang remove:
// RedisHitRateLow, RedisFragmentationHigh, RedisHighOps, RedisKeyCountChanged
function auditAlertConfig(alertNames) {
  return { keep: alertNames, remove: [] };
}

// TODO 4: Gắn đo đạc phía ứng dụng (Bài 12.4) để bắt sự cố khi Redis INFO vẫn xanh:
// - recordCache(cacheName, hit, dbMs): đếm hits, misses, maxDbMs theo từng tên cache
// - recordWorkerHeartbeat(ageSec, oldestUnackedSec)
// - detectAppIncidents(): trả về mảng các cảnh báo phía ứng dụng:
//   + 'app_cache_stampede' nếu bất kỳ cache nào có misses &gt;= 20 &amp;&amp; maxDbMs &gt;= 200
//   + 'app_worker_stalled' nếu heartbeatAgeSec &gt;= 60 || oldestUnackedSec &gt;= 60
//   (Lưu ý: các ngưỡng 20 / 200 ms / 60 s là ngưỡng do đội tự đặt cho dữ liệu giả lập trong lab này,
//    không phải hằng số cố định từ Bài 12.4; ở production mỗi đội chọn theo SLO và chu kỳ heartbeat riêng.)
function createAppMetricsObserver() {
  return {
    recordCache(cacheName, hit, dbMs = 0) { void cacheName; void hit; void dbMs; },
    recordWorkerHeartbeat(ageSec, oldestUnackedSec) { void ageSec; void oldestUnackedSec; },
    detectAppIncidents() { return []; },
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '8mb', '--maxmemory-policy', 'allkeys-lru']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'monitor-lab' });
  await redis.set('labflow:room:A101', 'open', 'EX', 300);
  await redis.get('labflow:room:A101');
  await redis.get('labflow:room:MISSING');

  // Dựng Stream có 2 mục pending và 3 mục lag
  await redis.xgroup('CREATE', 'labflow:notify', 'mailers', '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 5; i++) await redis.xadd('labflow:notify', '*', 'msg', &#96;alert-&#36;{i}&#96;);
  await redis.xreadgroup('GROUP', 'mailers', 'mailer-1', 'COUNT', 2, 'STREAMS', 'labflow:notify', '&gt;');

  const live = await collectTwelveMetrics(redis, 'labflow:notify', 'mailers');
  console.log('=== [TASK 4] LIVE 12-METRIC COLLECTOR ===');
  console.log(&#96;memRatio=&#36;{live.memRatio.toFixed(4)} | clientRatio=&#36;{live.clientRatio.toFixed(4)} | p99Ms=&#36;{live.p99LatencyMs.toFixed(3)} | rdbOk=&#36;{live.rdbOk} | aofOk=&#36;{live.aofOk}&#96;);
  console.log(&#96;hits=&#36;{live.keyspaceHits} | misses=&#36;{live.keyspaceMisses} | blocked=&#36;{live.blockedClients} | streamLag=&#36;{live.streamLag} | streamPending=&#36;{live.streamPending}&#96;);

  // Trường hợp A: Máy khoẻ mạnh nhưng từng có evictedKeys=50 từ tuần trước (delta=0!) -&gt; KHÔNG được nổ cảnh báo
  const prevHealthy = { memRatio: 0.42, clientRatio: 0.12, p99LatencyMs: 0.8, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 4 };
  const currHealthy = { ...prevHealthy, evictedKeys: 50 };
  const healthyAlerts = evaluateEightAlerts(prevHealthy, currHealthy, { memHigh: 0, connHigh: 0, replDown: 0, latHigh: 0, workersZero: 0 });

  // Trường hợp B: Sự cố thật (bộ nhớ 82% suốt 12 phút, evicted tăng +5, kết nối 60% suốt 20 phút, worker=0 suốt 6 phút)
  const prevInc = { memRatio: 0.78, clientRatio: 0.55, p99LatencyMs: 18, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 0 };
  const currInc = { memRatio: 0.82, clientRatio: 0.60, p99LatencyMs: 22, rejectedConnections: 3, evictedKeys: 55, rdbOk: false, aofOk: true, masterLinkUp: false, blockedClients: 0 };
  const incAlerts = evaluateEightAlerts(prevInc, currInc, { memHigh: 12, connHigh: 20, replDown: 2, latHigh: 7, workersZero: 6 });

  console.log('=== [TASK 4] EIGHT ACTIONABLE ALERTS ===');
  console.log(&#96;Healthy with old evicted=50 (delta=0): firing=&#36;{healthyAlerts.length}&#96;);
  console.log(&#96;Multi-fault incident: firing=&#36;{incAlerts.length}/8 | hasRunbooks=&#36;{incAlerts.every((a) =&gt; a.runbook &amp;&amp; a.runbook !== 'none')}&#96;);
  console.log(&#96;Fired names: &#36;{incAlerts.map((a) =&gt; a.alert).join(', ')}&#96;);

  const audit = auditAlertConfig([
    'RedisMemoryHigh', 'RedisHitRateLow', 'RedisEvictingKeys', 'RedisFragmentationHigh',
    'RedisConnectionsHigh', 'RedisHighOps', 'RedisKeyCountChanged', 'RedisLatencyHigh',
  ]);
  console.log('=== [TASK 4] DELETE 4 NOISY ALERTS ===');
  console.log(&#96;Keep (&#36;{audit.keep.length}): &#36;{audit.keep.join(', ')}&#96;);
  console.log(&#96;Delete (&#36;{audit.remove.length}): &#36;{audit.remove.join(', ')}&#96;);

  // Giả lập sự cố "chỉ số Redis xanh": stampede trên cache room-list + worker chết im
  const obs = createAppMetricsObserver();
  for (let i = 0; i &lt; 25; i++) obs.recordCache('room-list', false, 280);
  obs.recordWorkerHeartbeat(125, 190);
  const appFindings = obs.detectAppIncidents();
  console.log('=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===');
  console.log(&#96;Redis server alerts: &#36;{healthyAlerts.length} | App incidents caught: &#36;{appFindings.join(', ') || 'none'}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/05-ten-rules.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/05-ten-rules.mjs
// Nhiệm vụ 5 (Bài 12.5): Áp dụng 10 luật sống sót trên dịch vụ rút gọn URL LabFlow
// (TTL + jitter, HyperLogLog, HEXPIRE, Stream/ZSet có trần, ghi DB trước rồi DEL),
// kiểm toán 10 luật và kiểm tra tương thích Redis 7.4+ / Valkey lúc chạy.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19105;
const SECRET = 'LabFlowProdSecret256BitsForChapter12Lab';

// TODO 1 (Luật 1 &amp; 5): Rắc nhiễu TTL (jitter) từ baseTtlSec đến baseTtlSec * (1 + ratio)
// và tạo mã rút gọn nguyên tử bằng SET labflow:url:&lt;code&gt; &lt;targetUrl&gt; NX EX &lt;ttl&gt;.
// Trả về { created: boolean, ttl: number }.
function addJitter(baseTtlSec, ratio = 0.15) {
  void ratio;
  return baseTtlSec; // Lỗi cố ý: chưa rắc nhiễu!
}

async function createShortUrl(redis, code, targetUrl, baseTtlSec = 3600) {
  // Lỗi cố ý: SET không có NX và không có EX -&gt; mất chống trùng và sống vĩnh viễn!
  await redis.set(&#96;labflow:url:&#36;{code}&#96;, targetUrl);
  return { created: true, ttl: await redis.ttl(&#96;labflow:url:&#36;{code}&#96;) };
}

// TODO 2 (Luật 3 &amp; 7): Ghi nhận lượt chuyển hướng dùng đúng cấu trúc và chặn trần ngay lúc ghi:
// - PFADD labflow:uv:&lt;code&gt;:&lt;day&gt; &lt;visitorId&gt; + EXPIRE 86400
// - HINCRBY labflow:stats:&lt;code&gt; clicks 1 + HEXPIRE labflow:stats:&lt;code&gt; 86400 FIELDS 1 clicks
// - XADD labflow:events MAXLEN ~ 100 * code &lt;code&gt; visitor &lt;visitorId&gt;
// - ZINCRBY labflow:top:&lt;day&gt; 1 &lt;code&gt; + ZREMRANGEBYRANK labflow:top:&lt;day&gt; 0 -101
async function recordRedirect(redis, code, visitorId, day) {
  void visitorId; void day;
  await redis.xadd('labflow:events', '*', 'code', code); // Lỗi cố ý: Stream không trần!
}

// TODO 3 (Luật 4): Cập nhật đích của mã rút gọn theo đúng thứ tự:
// Ghi dbMap trước, rồi XOÁ (DEL) khoá cache labflow:url:&lt;code&gt; (KHÔNG ghi đè cache trước DB!).
async function updateTargetUrl(redis, dbMap, code, newUrl) {
  await redis.set(&#96;labflow:url:&#36;{code}&#96;, newUrl); // Lỗi cố ý: ghi cache trước, lại còn xoá mất TTL!
  dbMap.set(code, newUrl);
}

// TODO 4 (Luật 1, 2, 7, 8, 9 &amp; kiểm tra Redis 7.4+/Valkey):
// - auditTenRules({ noTtlKeys, sawKeysCommand, streamLen, streamCap, maxmemoryMB, hostRamMB, hasAuth })
//   Trả về { passed: boolean, violations: string[] }
//   Luật 8: maxmemoryMB / hostRamMB phải nằm trong [0.5, 0.70] (chừa 30-40% RAM cho fork!).
// - checkEngineCompatibility(redis): đọc INFO server (redis_version) và COMMAND INFO hexpire
//   Trả về { version, supportsHexpire }.
function auditTenRules(state) {
  void state;
  return { passed: false, violations: ['audit_not_implemented'] };
}

async function checkEngineCompatibility(redis) {
  void redis;
  return { version: 'unknown', supportsHexpire: false };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'volatile-lru', '--requirepass', SECRET]);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, password: SECRET, connectionName: 'ten-rules-lab' });
  const fakeDb = new Map([['lab12', 'https://cuongthai.com/courses/redis']]);

  const jitters = Array.from({ length: 10 }, () =&gt; addJitter(3600, 0.15));
  const uniqueJitters = new Set(jitters).size;

  const first = await createShortUrl(redis, 'lab12', 'https://cuongthai.com/courses/redis', 3600);
  const dup = await createShortUrl(redis, 'lab12', 'https://evil.example', 3600);

  for (let i = 1; i &lt;= 12; i++) await recordRedirect(redis, 'lab12', &#96;sv-&#36;{i % 8}&#96;, '2026-12-07');
  const uv = await redis.pfcount('labflow:uv:lab12:2026-12-07');
  const clicks = await redis.hget('labflow:stats:lab12', 'clicks');
  const fieldTtl = await redis.call('HTTL', 'labflow:stats:lab12', 'FIELDS', '1', 'clicks');
  const topScore = await redis.zscore('labflow:top:2026-12-07', 'lab12');
  const streamLen = await redis.xlen('labflow:events');

  await updateTargetUrl(redis, fakeDb, 'lab12', 'https://cuongthai.com/courses/redis?v=2');
  const cacheAfterUpdate = await redis.get('labflow:url:lab12');

  const compat = await checkEngineCompatibility(redis);
  const badAudit = auditTenRules({ noTtlKeys: 40, sawKeysCommand: true, streamLen: 500000, streamCap: 1000, maxmemoryMB: 5600, hostRamMB: 6144, hasAuth: false });
  const goodAudit = auditTenRules({ noTtlKeys: 0, sawKeysCommand: false, streamLen: streamLen, streamCap: 1000, maxmemoryMB: 4096, hostRamMB: 6144, hasAuth: true });

  console.log('=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===');
  console.log(&#96;Jitter unique values (of 10): &#36;{uniqueJitters} | first.created=&#36;{first.created} | first.ttl&gt;0=&#36;{first.ttl &gt; 0} | dup.created=&#36;{dup.created}&#96;);
  console.log(&#96;HLL uv=&#36;{uv} | hash clicks=&#36;{clicks} | HEXPIRE HTTL&gt;0=&#36;{Array.isArray(fieldTtl) &amp;&amp; fieldTtl[0] &gt; 0} | zset score=&#36;{topScore} | streamLen=&#36;{streamLen}&#96;);
  console.log(&#96;After updateTargetUrl: db=&#36;{fakeDb.get('lab12')} | cacheDeleted=&#36;{cacheAfterUpdate === null}&#96;);

  console.log('=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===');
  console.log(&#96;Bad  setup: passed=&#36;{badAudit.passed} | violations=&#36;{badAudit.violations.join(',')}&#96;);
  console.log(&#96;Good setup: passed=&#36;{goodAudit.passed} | violations=&#36;{goodAudit.violations.join(',') || 'none'}&#96;);
  console.log(&#96;Engine check: version=&#36;{compat.version} | supportsHexpire=&#36;{compat.supportsHexpire}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/06-incident-drill.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/06-incident-drill.mjs
// Nhiệm vụ 6 (Tổng hợp Chương 12): Kiểm toán và vá 5 lỗi ẩn trong bộ ứng cứu sự cố 2 giờ sáng của LabFlow.
// Chạy lúc đầu sẽ ra DRILL RESULT: 0/5 passed. Sửa đủ 5 chỗ đánh dấu BUG 1..5 để đạt 5/5 passed!
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19106;

// BUG 1 (Bài 12.1)
async function fixBug1SafeTriage(redis) {
  await redis.call('SLOWLOG', 'RESET');
  const keys = await redis.keys('labflow:sess:*');
  const slow = await redis.call('SLOWLOG', 'GET', '5');
  return { usedKeys: true, preservedSlowlog: slow.length &gt; 0, sampledCount: keys.length };
}

// BUG 2 (Bài 12.2)
function fixBug2CausalDiagnosis(snapshot) {
  const findings = [];
  if (snapshot.rejectedDelta &gt; 0) findings.push('connection_exhaustion');
  return findings;
}

// BUG 3 (Bài 12.3)
async function fixBug3SafeToolkit(redis) {
  const useMonitor = true;
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 20 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  return { useMonitor, latencyTracked: latest.length &gt; 0, eventName: latest[0]?.[0] ?? 'none' };
}

// BUG 4 (Bài 12.4)
function fixBug4MonitoringPolicy() {
  return {
    memoryAlertThreshold: 0.99,
    evictedAlertUsesDelta: false,
    enabledAlerts: ['RedisMemoryHigh', 'RedisHitRateLow', 'RedisHighOps', 'RedisEvictingKeys'],
    hasAppMetrics: false,
  };
}

// BUG 5 (Bài 12.5)
async function fixBug5SurvivalRules(redis) {
  await redis.set('labflow:drill:cache', 'v1');
  for (let i = 0; i &lt; 30; i++) await redis.xadd('labflow:drill:stream', '*', 'n', String(i)); // thiếu MAXLEN (dùng '=' để cắt chính xác)
  const hostRamMB = 6144;
  const plannedMaxmemoryMB = 5836;
  return {
    keyTtl: await redis.ttl('labflow:drill:cache'),
    streamLen: await redis.xlen('labflow:drill:stream'),
    maxmemoryRatio: plannedMaxmemoryMB / hostRamMB,
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'drill-runner' });
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, '1', 'EX', 600);
  await pipe.exec();
  // Gây sẵn 1 mục trong SLOWLOG trước khi Check 1 chạy
  await redis.eval('local s=0 for i=1,50000 do s=s+i end return s', 0);

  const r1 = await fixBug1SafeTriage(redis);
  const c1 = !r1.usedKeys &amp;&amp; r1.preservedSlowlog &amp;&amp; r1.sampledCount &gt; 0;

  const r2 = fixBug2CausalDiagnosis({ unboundedKeys: true, writeOom: true, rejectedDelta: 45, streamPendingGrowing: true });
  const c2 = r2.length === 4 &amp;&amp; r2[0] === 'unbounded_keys' &amp;&amp; r2.includes('memory_wall') &amp;&amp; r2.includes('stalled_queue') &amp;&amp; r2[r2.length - 1] === 'connection_exhaustion';

  const r3 = await fixBug3SafeToolkit(redis);
  const c3 = !r3.useMonitor &amp;&amp; r3.latencyTracked &amp;&amp; r3.eventName === 'command';

  const r4 = fixBug4MonitoringPolicy();
  const noisy = ['RedisHitRateLow', 'RedisFragmentationHigh', 'RedisHighOps', 'RedisKeyCountChanged'];
  const c4 = r4.memoryAlertThreshold &lt;= 0.75 &amp;&amp; r4.evictedAlertUsesDelta &amp;&amp; !r4.enabledAlerts.some((a) =&gt; noisy.includes(a)) &amp;&amp; r4.hasAppMetrics;

  const r5 = await fixBug5SurvivalRules(redis);
  const c5 = r5.keyTtl &gt; 0 &amp;&amp; r5.streamLen &lt;= 15 &amp;&amp; r5.maxmemoryRatio &gt;= 0.6 &amp;&amp; r5.maxmemoryRatio &lt;= 0.7;

  const checks = [
    ['Check 1 (12.1 Safe triage, no KEYS/RESET)', c1],
    ['Check 2 (12.2 Multi-shape causal chain)', c2],
    ['Check 3 (12.3 LATENCY on, no MONITOR)', c3],
    ['Check 4 (12.4 75% + delta + no noisy + app)', c4],
    ['Check 5 (12.5 TTL + capped stream + 60-70% RAM)', c5],
  ];
  let pass = 0;
  console.log('=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===');
  for (const [label, ok] of checks) {
    if (ok) pass++;
    console.log(&#96;  [&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  }
  console.log(&#96;DRILL RESULT: &#36;{pass}/5 passed&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/06b-live-mystery.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/06b-live-mystery.mjs
// Nhiệm vụ 6 Phần B (Ca chẩn đoán sống): Dựng một sự cố Redis đang sống trên cổng 19107
// mà KHÔNG báo trước nguyên nhân. Hãy mở terminal thứ 2 và tự chẩn đoán bằng redis-cli -p 19107!
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = 19107;
const HOLD_SEC = Number(process.env.HOLD_SEC ?? 180);

const srv = await batRedisTam(PORT, [
  '--maxmemory', '3mb',
  '--maxmemory-policy', 'noeviction',
  '--maxclients', '32',
  '--slowlog-log-slower-than', '50',
  '--latency-monitor-threshold', '10',
]);

const keptClients = [];
let shuttingDown = false;
async function cleanup() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of keptClients) c.disconnect();
  await srv.tat();
}

process.on('SIGINT', async () =&gt; { await cleanup(); process.exit(0); });
process.on('SIGTERM', async () =&gt; { await cleanup(); process.exit(0); });

try {
  const setup = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'setup-seed' });

  // Nạp dữ liệu bình thường và một hàng đợi Stream
  const pipe = setup.pipeline();
  for (let i = 0; i &lt; 2500; i++) pipe.set(&#96;labflow:order:&#36;{i}&#96;, 'paid', 'EX', 3600);
  await pipe.exec();

  await setup.xgroup('CREATE', 'labflow:emails', 'senders', '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 5; i++) await setup.xadd('labflow:emails', '*', 'job', &#96;mail-&#36;{i}&#96;);
  const deadWorker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'email-worker-1' });
  await deadWorker.xreadgroup('GROUP', 'senders', 'email-worker-1', 'COUNT', 3, 'STREAMS', 'labflow:emails', '&gt;');
  await deadWorker.quit();

  // Mở kết nối nền
  for (let i = 0; i &lt; 2; i++) {
    const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api', enableReadyCheck: false });
    api.on('error', () =&gt; {});
    keptClients.push(api);
  }
  for (let i = 0; i &lt; 12; i++) {
    const leaked = new Redis({ host: '127.0.0.1', port: PORT, enableReadyCheck: false });
    leaked.on('error', () =&gt; {});
    keptClients.push(leaked);
  }

  // Tạo tải nặng gây chậm + chạm trần bộ nhớ
  const batchJob = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'billing-export' });
  await batchJob.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 25 then break end end return 1", 0);
  await batchJob.keys('labflow:order:*');
  await batchJob.quit();

  const blob = 'Z'.repeat(32768);
  for (let i = 0; i &lt; 120; i++) {
    try { await setup.set(&#96;labflow:tmp:dump:&#36;{i}&#96;, blob); }
    catch { break; }
  }
  await setup.quit();

  console.log(&#96;=== [TASK 6B] LIVE MYSTERY INCIDENT ON 127.0.0.1:&#36;{PORT} ===&#96;);
  console.log(&#96;Server is live for &#36;{HOLD_SEC}s (override with HOLD_SEC=300). Press Ctrl+C when done.&#96;);
  console.log(&#96;Open a second terminal and diagnose using redis-cli -p &#36;{PORT}:&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} INFO memory&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} INFO clients&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} SLOWLOG GET 5&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} LATENCY LATEST&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} CLIENT LIST&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} XINFO GROUPS labflow:emails&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} SET triage:probe 1 EX 5&#96;);

  await new Promise((r) =&gt; setTimeout(r, HOLD_SEC * 1000));
} finally {
  await cleanup();
}
EOF</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Triage &amp; Shapes</span><span class="lz-v"><code>01-triage.mjs</code> (4-question sweep + restart trap) &rarr; <code>02-seven-shapes.mjs</code> (CLIENT LIST, XAUTOCLAIM, 7 shapes, causal chain)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Safe Toolkit</span><span class="lz-v"><code>03-toolkit.mjs</code> (LATENCY DOCTOR, --bigkeys vs --memkeys, OBJECT ENCODING, COMMAND GETKEYS, commandstats diff)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Monitoring</span><span class="lz-v"><code>04-monitoring.mjs</code> (12 metrics, 8 rate/window alerts + runbooks, delete 4 noisy alarms, app-side observer)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Rules &amp; Drill</span><span class="lz-v"><code>05-ten-rules.mjs</code> (10 survival rules + Redis/Valkey probe) &rarr; <code>06-incident-drill.mjs</code> (5-bug 2 AM audit) + <code>06b-live-mystery.mjs</code> (live CLI incident)</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Run the 5-minute triage block and prove why restart-first destroys evidence</h4>
<p><strong>Why this step:</strong> Every Redis incident starts with "Redis is slow" (<a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Lesson 12.1</a>). A single triage paste regularly exposes two or three independent faults at once (slow <code>KEYS</code> blocking the single thread from <a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a> and <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Lesson 2.3</a>, <code>noeviction</code> hitting <code>maxmemory</code> from <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Lesson 9.2</a>, and connection exhaustion from <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Lesson 10.5</a>). Panicking and restarting first erases <code>SLOWLOG</code>, <code>LATENCY</code>, and <code>INFO</code> counters, and turns a partial outage into a full <code>-LOADING</code> outage.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-12/khoi-dau/01-triage.mjs</code> first to observe the incomplete starter triage (<code>FINDINGS (0): none</code>) and watch the restart demo wipe <code>slowlog_len</code> and <code>rejected_connections</code> back to <code>0</code>.</li>
  <li>Open <code>chay/rd-lab-12/khoi-dau/01-triage.mjs</code> and complete <code>TODO 1–3</code>:
    <ul>
      <li><code>TODO 1</code>: In <code>runTriageBlock(client)</code>, run <code>PING</code>, <code>INFO clients</code>, <code>INFO memory</code>, <code>INFO stats</code>, <code>INFO persistence</code>, <code>INFO replication</code>, <code>SLOWLOG GET 5</code>, and a non-destructive write probe <code>SET triage:probe 1 EX 5</code> (catching any error message). Never run <code>KEYS</code>, <code>FLUSHALL</code>, or <code>MONITOR</code>.</li>
      <li><code>TODO 2</code>: In <code>classifyWriteError(errMsg)</code>, distinguish <code>OOM</code>, <code>MISCONF</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Lesson 9.3</a>), and <code>NOREPLICAS</code> (<a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Lesson 11.2</a>) straight from the error text.</li>
      <li><code>TODO 3</code>: In <code>analyzeTriage(t)</code>, return <em>all</em> independent findings (<code>blocking_command</code>, <code>memory_wall_oom</code>, <code>connection_exhaustion</code>) instead of stopping at the first one.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Run starter before editing (sees 0 findings + restart wiping evidence)
node chay/rd-lab-12/khoi-dau/01-triage.mjs

# 2. Optional CLI familiarity paste (macOS/Linux/WSL2 bash — uses POSIX grep, not PowerShell)
redis-cli PING
redis-cli INFO clients | grep -E "connected_clients|blocked_clients|maxclients"
redis-cli INFO memory  | grep -E "used_memory_human|maxmemory_human|maxmemory_policy|mem_fragmentation_ratio"
redis-cli INFO stats   | grep -E "instantaneous_ops_per_sec|rejected_connections|evicted_keys"
redis-cli SLOWLOG GET 5</code></pre>

<p><em>Note on the standalone CLI commands above:</em> The expected output blocks below come from running <code>node chay/rd-lab-12/khoi-dau/01-triage.mjs</code> (which injects a live 3-fault incident on temporary port <code>19101</code>). If you paste step 2 against an idle/healthy port-<code>6379</code> Redis on your machine, <code>SLOWLOG</code> will be empty and <code>rejected_connections</code> / <code>evicted_keys</code> will be <code>0</code> — that is normal and just builds muscle memory before you diagnose a live incident with <code>redis-cli -p 19107</code> in Task 6 Part B.</p>

<p>Expected output from starter before edits:</p>
<div class="out">=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===
Q1 alive=true | loading=0 | role=unknown
Q2 slowlog_count=0 | top_cmd=none | top_client=none
Q3 mem_ratio=0.00 | policy=unknown | evicted=0 | write_err=OTHER | read_sess0=ok
Q4 clients=0/0 | rejected=0 | rdbOk=false | aofOk=false
FINDINGS (0): none
=== [TASK 1] WRITE ERROR CLASSIFIER ===
  OTHER &lt;- OOM command not allowed when used memory &gt;
  OTHER &lt;- MISCONF Redis is configured to save RDB sn
  OTHER &lt;- NOREPLICAS Not enough good replicas to wri
=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===
Before restart: slowlog_len=2 | rejected_connections=6
After  restart: slowlog_len=0 | rejected_connections=0  &lt;-- EVIDENCE WIPED!</div>

<p>Expected output after completing <code>TODO 1–3</code> (<code>mem_ratio</code> and exact <code>rejected</code> count may vary slightly on your machine, e.g. <code>mem_ratio &gt;= 0.85</code> and <code>rejected &gt; 0</code>):</p>
<div class="out">=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===
Q1 alive=true | loading=0 | role=master
Q2 slowlog_count=2 | top_cmd=keys labflow:sess:* | top_client=report-cron
Q3 mem_ratio=1.19 | policy=noeviction | evicted=0 | write_err=OOM | read_sess0=ok
Q4 clients=32/32 | rejected=6 | rdbOk=true | aofOk=true
FINDINGS (3): blocking_command, memory_wall_oom, connection_exhaustion
=== [TASK 1] WRITE ERROR CLASSIFIER ===
  OOM &lt;- OOM command not allowed when used memory &gt;
  MISCONF &lt;- MISCONF Redis is configured to save RDB sn
  NOREPLICAS &lt;- NOREPLICAS Not enough good replicas to wri
=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===
Before restart: slowlog_len=2 | rejected_connections=6
After  restart: slowlog_len=0 | rejected_connections=0  &lt;-- EVIDENCE WIPED!</div>

<p><strong>Done when:</strong> <code>Q1 alive=true</code>, <code>top_cmd=keys labflow:sess:*</code> with <code>top_client=report-cron</code>, <code>write_err=OOM</code> while <code>read_sess0=ok</code>, <code>FINDINGS (3)</code> lists all three faults, all three write errors classify cleanly, and <code>After restart</code> proves <code>slowlog_len=0 | rejected_connections=0</code>.</p>

<h4>Task 2 — Distinguish all 7 failure shapes, rescue a stalled queue, and order the causal chain</h4>
<p><strong>Why this step:</strong> Every Redis outage repeats one of seven shapes (<a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Lesson 12.2</a>). Four show up in Redis metrics (blocking command, memory wall, connection leak, fork stall), while three show <strong>all-green Redis metrics</strong> (cache stampede from <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Lesson 6.3</a>, silent stale cache from <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Lesson 6.4</a>, and stalled queue from <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Lesson 8.4</a> / <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Lesson 4.1</a>). Even worse, findings often form a causal chain where the loudest alarm at the end is NOT the root cause.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs</code> to see empty client grouping, stuck <code>pending=2</code> jobs, <code>Shapes matched: 0/7</code>, and a naive causal chain stopping at only one symptom.</li>
  <li>Complete <code>TODO 1–4</code> in <code>chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Parse <code>CLIENT LIST</code> and count sockets per <code>name=</code> (mapping empty names to <code>(unnamed)</code>), sorted descending so the 6 leaked unnamed clients jump to the top.</li>
      <li><code>TODO 2</code>: Implement <code>classifyFailureShape(snap)</code> covering all seven shapes with <code>isRedisFault</code>, <code>immediateAction</code>, and <code>permanentFix</code>.</li>
      <li><code>TODO 3</code>: Implement <code>traceCausalChain(findings)</code> sorting findings from root cause to final loud symptom: <code>unbounded_keys &rarr; memory_wall &rarr; eviction_spike &rarr; cache_stampede &rarr; connection_exhaustion</code>.</li>
      <li><code>TODO 4</code>: Implement <code>rescueStalledStream(redis, streamKey, groupName)</code> using <code>XAUTOCLAIM</code> (min idle 50 ms, start <code>0-0</code>) followed by <code>XACK</code> on every reclaimed ID.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs</code></pre>

<p>Expected output after completing <code>TODO 1–4</code>:</p>
<div class="out">=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===
  (unnamed): 6
  labflow-api: 2
  triage-admin: 1
=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===
Before rescue: pending=2 | lag=2
After  rescue: rescued=2 | pending=0 | lag=2
=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===
  Case 1: shape=blocking_command | redisFault=true | now=CLIENT KILL ADDR offending client or stop offending job
  Case 2: shape=memory_wall | redisFault=true | now=Run --memkeys then UNLINK or EXPIRE culprit keys
  Case 3: shape=connection_leak | redisFault=true | now=Group CLIENT LIST, CLIENT KILL leaked clients, restart leaking service
  Case 4: shape=fork_stall | redisFault=true | now=Check LATENCY LATEST (fork) and pause heavy BGSAVE on primary
  Case 5: shape=cache_stampede | redisFault=false | now=Extend hot-key TTL or enable singleflight lock on hot route
  Case 6: shape=silent_stale_cache | redisFault=false | now=DEL affected cache keys and compare cache vs DB directly
  Case 7: shape=stalled_queue | redisFault=false | now=Restart workers and run XAUTOCLAIM sweeper on pending entries
Shapes matched: 7/7
=== [TASK 2] CAUSAL CHAIN ORDER ===
Root -&gt; Symptom: unbounded_keys -&gt; memory_wall -&gt; eviction_spike -&gt; cache_stampede -&gt; connection_exhaustion</div>

<p><strong>Done when:</strong> <code>CLIENT LIST</code> grouping places <code>(unnamed): 6</code> above <code>labflow-api: 2</code>, <code>rescueStalledStream</code> drops <code>pending</code> from <code>2</code> to <code>0</code> (<code>rescued=2</code>), <code>Shapes matched: 7/7</code> (with Cases 5–7 flagged <code>redisFault=false</code>), and <code>Root -&gt; Symptom</code> prints the exact 5-step causal chain.</p>

<h4>Task 3 — Wield the built-in diagnostic toolkit and replace MONITOR with INFO commandstats diffing</h4>
<p><strong>Why this step:</strong> Almost every diagnostic tool you need ships inside Redis and runs safely on production using <code>SCAN</code> (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Lesson 12.3</a>). Three traps bite engineers regularly: (1) <code>LATENCY</code> records nothing until <code>latency-monitor-threshold</code> is non-zero; (2) <code>--bigkeys</code> counts <em>elements</em> while <code>--memkeys</code> measures <em>bytes</em> (and <code>OBJECT ENCODING</code> reveals <code>listpack</code> vs <code>hashtable</code> from <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Lesson 5.2</a>); (3) reaching for <code>MONITOR</code> slashes throughput (~50% in Redis docs), swells output buffers toward <code>maxmemory</code>, and prints secret session tokens to the terminal — whereas diffing two <code>INFO commandstats</code> snapshots answers "what is this server actually doing?" for free and leaks zero values.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-12/khoi-dau/03-toolkit.mjs</code> first: watch <code>LATENCY</code> miss a 25 ms Lua spike because <code>latency-monitor-threshold</code> is <code>0</code>, and see <code>--bigkeys</code> pick <code>labflow:hash:many-small</code> (600 fields) while <code>--memkeys</code> picks <code>labflow:hash:few-huge</code> (246,160 bytes)!</li>
  <li>Complete <code>TODO 1–4</code> in <code>chay/rd-lab-12/khoi-dau/03-toolkit.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Call <code>CONFIG SET latency-monitor-threshold 10</code> before running the 25 ms Lua script, read <code>LATENCY LATEST</code> and <code>LATENCY DOCTOR</code>, then clean up with <code>LATENCY RESET</code>.</li>
      <li><code>TODO 2</code>: Call <code>OBJECT ENCODING</code> and <code>MEMORY USAGE &lt;key&gt; SAMPLES 0</code> on all three hashes to confirm <code>listpack</code> vs <code>hashtable</code> and actual byte footprint.</li>
      <li><code>TODO 3</code>: Call <code>COMMAND INFO georadius</code> (checking flags <code>denyoom</code> and <code>movablekeys</code>) and <code>COMMAND GETKEYS EVAL "return 1" 2 labflow:a labflow:b arg1</code>.</li>
      <li><code>TODO 4</code>: Implement <code>diffCommandStats(beforeRaw, afterRaw)</code> to compute <code>deltaCalls</code>, <code>deltaUsec</code>, and <code>avgUsec</code> per command, sorted by <code>deltaUsec</code> descending.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/03-toolkit.mjs

# Optional on your own Redis host (run ON the Redis server, not from a remote laptop):
# redis-cli --intrinsic-latency 10</code></pre>

<p>Expected output after completing <code>TODO 1–4</code> (exact byte totals on Redis 7.4 vs 8.2 and microsecond timings on your CPU will differ, but the encoding types, winner keys, and top command stay identical; note that Redis's full error string for <code>OBJECT FREQ</code> on LRU is longer — <code>ERR An LFU maxmemory policy is not selected, access frequency not tracked...</code> — and the script cleanly prints the first clause before the comma):</p>
<div class="out">=== [TASK 3] LATENCY FAMILY ===
events=1 | event=command | doctorHasCommand=true
=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===
--bigkeys: Biggest   hash found "labflow:hash:many-small" has 600 fields
--memkeys: Biggest   hash found "labflow:hash:few-huge" has 246160 bytes
  labflow:hash:compact -&gt; encoding=listpack | bytes=96
  labflow:hash:many-small -&gt; encoding=hashtable | bytes=41896
  labflow:hash:few-huge -&gt; encoding=hashtable | bytes=246160
True byte culprit=labflow:hash:few-huge | OBJECT IDLETIME&gt;=0=true | OBJECT FREQ on LRU=ERR An LFU maxmemory policy is not selected
=== [TASK 3] COMMAND INTROSPECTION ===
georadius denyoom=true | movablekeys=true | EVAL keys=labflow:a,labflow:b
=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===
  hgetall: +3 calls | +115 usec | avg=38.3 usec
  info: +1 calls | +34 usec | avg=34.0 usec
  get: +15 calls | +5 usec | avg=0.3 usec
  set: +1 calls | +4 usec | avg=4.0 usec
Top cost cmd=hgetall | leakedSecretInDiff=false</div>

<p><strong>Done when:</strong> <code>events=1 | event=command | doctorHasCommand=true</code>, <code>compact</code> is <code>listpack</code> while both large hashes are <code>hashtable</code>, <code>True byte culprit=labflow:hash:few-huge</code> (matching <code>--memkeys</code>, NOT <code>--bigkeys</code>), <code>OBJECT FREQ</code> shows the LFU policy error, <code>georadius denyoom=true | movablekeys=true | EVAL keys=labflow:a,labflow:b</code>, and <code>Top cost cmd=hgetall | leakedSecretInDiff=false</code>.</p>

<h4>Task 4 — Collect 12 metrics, configure 8 rate-based alerts, delete 4 noisy alerts, and add app metrics</h4>
<p><strong>Why this step:</strong> A 40-panel dashboard is unreadable during an outage (<a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Lesson 12.4</a>). Twelve paired metrics cover every failure shape, eight alerts deserve to wake someone up (at 75% memory / 50% connections, on counter <code>increase()</code> rather than raw lifetime totals, with <code>for:</code> windows and runbooks), four noisy alerts must be deleted to prevent alert fatigue, and application-side metrics are the only way to catch stampedes, stale caches, and dead workers when Redis itself is 100% green.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-12/khoi-dau/04-monitoring.mjs</code> first: observe how alerting on raw <code>evictedKeys &gt; 0</code> fires a false alarm on a completely healthy server (<code>Healthy with old evicted=50 (delta=0): firing=1</code>) while catching <code>none</code> of the green-Redis app incidents!</li>
  <li>Complete <code>TODO 1–4</code> in <code>chay/rd-lab-12/khoi-dau/04-monitoring.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Implement <code>collectTwelveMetrics(redis, streamKey, groupName)</code> reading <code>INFO memory/clients/stats/persistence/replication</code>, <code>INFO latencystats</code> (available since Redis 7.0 — extract the max <code>p99</code> in microseconds across all <code>latency_percentiles_usec_*</code> lines and divide by <code>1000</code> to get <code>p99LatencyMs</code>; in production <code>redis_exporter</code> exports this exact section as <code>redis_latency_percentiles_usec{quantile="0.99"}</code>), and <code>XINFO GROUPS</code>.</li>
      <li><code>TODO 2</code>: Implement <code>evaluateEightAlerts(prev, curr, dur)</code> for all 8 Lesson 12.4 alerts using deltas for <code>evictedKeys</code> and <code>rejectedConnections</code>, <code>for:</code> durations, and attaching a concrete runbook string to every alert.</li>
      <li><code>TODO 3</code>: Implement <code>auditAlertConfig(alertNames)</code> so that from the 8 input alert names (4 real + 4 noisy), it keeps the 4 real alerts in <code>keep</code> and moves the 4 noisy alerts (<code>RedisHitRateLow</code>, <code>RedisFragmentationHigh</code>, <code>RedisHighOps</code>, <code>RedisKeyCountChanged</code>) into <code>remove</code>.</li>
      <li><code>TODO 4</code>: Implement <code>createAppMetricsObserver()</code> tracking per-cache hits/misses/DB-latency and worker heartbeat/oldest-unacked age so it fires <code>app_cache_stampede</code> and <code>app_worker_stalled</code> even when server alerts equal <code>0</code>. <em>Note:</em> the cutoffs in the starter comments (<code>misses &gt;= 20 &amp;&amp; maxDbMs &gt;= 200 ms</code> and <code>&gt;= 60 s</code>) are team-defined example thresholds chosen for this lab's simulated data, not fixed numbers from Lesson 12.4; in production you pick thresholds matching your own SLO and worker heartbeat interval.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/04-monitoring.mjs</code></pre>

<p>Expected output after completing <code>TODO 1–4</code> (exact <code>memRatio</code>, <code>clientRatio</code>, and <code>p99Ms</code> vary slightly by machine and Redis version, with <code>p99Ms &gt; 0</code>):</p>
<div class="out">=== [TASK 4] LIVE 12-METRIC COLLECTOR ===
memRatio=0.1249 | clientRatio=0.0001 | p99Ms=0.074 | rdbOk=true | aofOk=true
hits=3 | misses=1 | blocked=0 | streamLag=3 | streamPending=2
=== [TASK 4] EIGHT ACTIONABLE ALERTS ===
Healthy with old evicted=50 (delta=0): firing=0
Multi-fault incident: firing=8/8 | hasRunbooks=true
Fired names: RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisRejectingConnections, RedisPersistenceFailing, RedisReplicationBroken, RedisLatencyHigh, RedisWorkersGone
=== [TASK 4] DELETE 4 NOISY ALERTS ===
Keep (4): RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisLatencyHigh
Delete (4): RedisHitRateLow, RedisFragmentationHigh, RedisHighOps, RedisKeyCountChanged
=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===
Redis server alerts: 0 | App incidents caught: app_cache_stampede, app_worker_stalled</div>

<p><strong>Done when:</strong> Live collector reports <code>p99Ms &gt; 0</code> (read live from <code>INFO latencystats</code>), <code>rdbOk=true | aofOk=true</code>, <code>streamLag=3 | streamPending=2</code>; healthy server with stale <code>evicted=50</code> fires <code>0</code> alerts; multi-fault snapshot fires <code>8/8</code> with <code>hasRunbooks=true</code>; audit keeps <code>4</code> real alerts and deletes the exact <code>4</code> noisy alerts; and app observer catches both <code>app_cache_stampede</code> and <code>app_worker_stalled</code> while server alerts stay <code>0</code>.</p>

<h4>Task 5 — Enforce the 10 survival rules and probe Redis 7.4+ / Valkey compatibility</h4>
<p><strong>Why this step:</strong> Ten short rules outlast any command reference (<a href="/courses/redis/learn?lessonSlug=rd-12-5-ket-khoa">Lesson 12.5</a>): TTL on every key, no <code>O(N)</code> commands, pick data structures by the question you ask, write DB before <code>DEL</code> cache, add TTL jitter, treat locks as efficiency and idempotency as correctness, cap collections at write time, set <code>maxmemory</code> to 60–70% of host RAM for <code>fork</code> headroom, never run without auth, and measure before scaling. Because Valkey forked from Redis 7.2, everything you learned transfers — except post-7.2 features like <code>HEXPIRE</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Lesson 5.4</a>), which you must verify at runtime against your managed provider.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-12/khoi-dau/05-ten-rules.mjs</code> first: see zero jitter (<code>unique values: 1</code>), missing TTL (<code>first.ttl&gt;0=false</code>), duplicate overwrite (<code>dup.created=true</code>), stale cache not deleted (<code>cacheDeleted=false</code>), and unimplemented audits.</li>
  <li>Complete <code>TODO 1–4</code> in <code>chay/rd-lab-12/khoi-dau/05-ten-rules.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Implement <code>addJitter(baseTtlSec, ratio)</code> and atomic <code>createShortUrl</code> with <code>SET labflow:url:&lt;code&gt; &lt;target&gt; EX &lt;ttl&gt; NX</code>.</li>
      <li><code>TODO 2</code>: Implement <code>recordRedirect</code> with <code>PFADD</code> + <code>EXPIRE</code>, <code>HINCRBY</code> + <code>HEXPIRE ... FIELDS 1 clicks</code>, capped <code>XADD ... MAXLEN ~ 100</code>, and capped <code>ZINCRBY</code> + <code>ZREMRANGEBYRANK ... 0 -101</code>.</li>
      <li><code>TODO 3</code>: Implement <code>updateTargetUrl</code> obeying Rule 4: write <code>dbMap.set(...)</code> first, then <code>DEL</code> the Redis key.</li>
      <li><code>TODO 4</code>: Implement <code>auditTenRules(state)</code> (checking Rules 1, 2, 7, 8 — <code>maxmemory &lt;= 70%</code> host RAM — and 9) and <code>checkEngineCompatibility(redis)</code> using <code>INFO server</code> + <code>COMMAND INFO hexpire</code>.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/05-ten-rules.mjs</code></pre>

<p>Expected output after completing <code>TODO 1–4</code> (<code>Jitter unique values</code> will be <code>&gt;= 7</code> out of 10 due to randomness, and <code>version</code> reflects your local Redis, e.g. <code>7.4.x</code> or <code>8.2.2</code>):</p>
<div class="out">=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===
Jitter unique values (of 10): 10 | first.created=true | first.ttl&gt;0=true | dup.created=false
HLL uv=8 | hash clicks=12 | HEXPIRE HTTL&gt;0=true | zset score=12 | streamLen=12
After updateTargetUrl: db=https://cuongthai.com/courses/redis?v=2 | cacheDeleted=true
=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===
Bad  setup: passed=false | violations=rule1_missing_ttl,rule2_on_command_keys,rule7_unbounded_collection,rule8_maxmemory_above_70pct_no_fork_headroom,rule9_no_auth
Good setup: passed=true | violations=none
Engine check: version=8.2.2 | supportsHexpire=true</div>

<p><strong>Done when:</strong> <code>Jitter unique values &gt;= 7</code>, <code>first.created=true | first.ttl&gt;0=true | dup.created=false</code>, <code>HLL uv=8 | hash clicks=12 | HEXPIRE HTTL&gt;0=true | zset score=12</code>, <code>cacheDeleted=true</code>, <code>Bad setup: passed=false</code> lists all 5 rule violations, <code>Good setup: passed=true</code>, and <code>supportsHexpire=true</code> on Redis 7.4+.</p>

<h4>Task 6 — Bug-hunt (0/5 &rarr; 5/5) &amp; live mystery incident diagnosis with redis-cli</h4>
<p><strong>Why this step:</strong> Real on-call shifts combine code/config audits with live terminal forensics. This final task has two parts: <strong>Part A</strong> audits five hidden Chapter 12 bugs (one per lesson, with no answer spoilers in the starter comments) inside LabFlow's responder script; <strong>Part B</strong> launches a live unannounced multi-fault Redis server on port <code>19107</code> so you diagnose real symptoms yourself with <code>redis-cli</code> (<code>INFO</code>, <code>SLOWLOG</code>, <code>CLIENT LIST</code>, <code>LATENCY</code>, <code>XINFO GROUPS</code>), name the exact failure shapes, and write the immediate and permanent fixes.</p>

<p><strong>Part A — Patch the 5 hidden bugs in <code>06-incident-drill.mjs</code>:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-12/khoi-dau/06-incident-drill.mjs</code> and confirm it starts at <code>DRILL RESULT: 0/5 passed</code>.</li>
  <li>Read the failing check labels and audit <code>BUG 1</code> through <code>BUG 5</code> using Lessons 12.1–12.5:
    <ul>
      <li><code>BUG 1</code> (12.1): Fix the triage function so it preserves existing <code>SLOWLOG</code> evidence and samples keys without blocking the single thread.</li>
      <li><code>BUG 2</code> (12.2): Return every independent fault present in <code>snapshot</code> ordered from root cause to final loud symptom instead of stopping at one symptom.</li>
      <li><code>BUG 3</code> (12.3): Stop using dangerous production tracing and make sure the Redis latency monitor actually records the slow Lua command.</li>
      <li><code>BUG 4</code> (12.4): Audit the monitoring policy against Lesson 12.4's rules — warn with memory headroom before hitting the wall, alert on eviction deltas rather than lifetime totals, strip out noisy alerts, and cover green-Redis app failures.</li>
      <li><code>BUG 5</code> (12.5): Enforce Rules 1, 7, and 8 — add a TTL to the cache key, cap the Stream strictly using <code>MAXLEN = 10</code>, and size <code>plannedMaxmemoryMB</code> within the 60–70% RAM fork-headroom window for the 6 GB host. <em>Why exact <code>MAXLEN = 10</code> instead of approximate <code>MAXLEN ~ 10</code> here?</em> Approximate trimming (<code>~</code>) only evicts whole listpack macro-nodes for speed; with just 30 tiny entries, all 30 fit inside a single macro-node, so <code>XADD s MAXLEN ~ 10</code> leaves <code>XLEN = 30</code> and fails Check 5 (<code>&lt;= 15</code>). Use <code>MAXLEN ~</code> on high-volume production streams with thousands of entries, and <code>MAXLEN =</code> whenever you need a strict cap on a small stream.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/06-incident-drill.mjs</code></pre>

<p>Starter output before patching:</p>
<div class="out">=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===
  [FAIL] Check 1 (12.1 Safe triage, no KEYS/RESET)
  [FAIL] Check 2 (12.2 Multi-shape causal chain)
  [FAIL] Check 3 (12.3 LATENCY on, no MONITOR)
  [FAIL] Check 4 (12.4 75% + delta + no noisy + app)
  [FAIL] Check 5 (12.5 TTL + capped stream + 60-70% RAM)
DRILL RESULT: 0/5 passed</div>

<p>Expected output after patching all 5 bugs:</p>
<div class="out">=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===
  [PASS] Check 1 (12.1 Safe triage, no KEYS/RESET)
  [PASS] Check 2 (12.2 Multi-shape causal chain)
  [PASS] Check 3 (12.3 LATENCY on, no MONITOR)
  [PASS] Check 4 (12.4 75% + delta + no noisy + app)
  [PASS] Check 5 (12.5 TTL + capped stream + 60-70% RAM)
DRILL RESULT: 5/5 passed</div>

<p><strong>Part B — Live mystery incident diagnosis via <code>redis-cli</code> (do NOT read the source first!):</strong></p>
<ol>
  <li>In <strong>Terminal 1</strong>, start the live mystery incident on port <code>19107</code> without opening <code>06b-live-mystery.mjs</code> first: it stays alive for 180 seconds (override with <code>HOLD_SEC=300</code>) and shuts down cleanly when you press <code>Ctrl+C</code>.</li>
  <li>In <strong>Terminal 2</strong>, run the diagnostic commands below against <code>redis-cli -p 19107</code>. Record every anomaly you observe: which Lesson 12.2 failure shapes are active simultaneously, what exact evidence proves each shape (client name, slow command, latency event, memory policy/error, unnamed client count, Stream pending/lag), what you would do in the next 2 minutes to stop the bleeding, and what permanent fix prevents recurrence.</li>
  <li>When you have written down your diagnosis, open Section <code>6B</code> in the Reference Solution (or run <code>node chay/rd-lab-12/giai/06b-live-diagnosis.mjs</code>) to verify all four shapes against real <code>redis-cli</code> evidence.</li>
</ol>

<pre><code class="language-bash"># Terminal 1: keep the live mystery incident running on 127.0.0.1:19107
node chay/rd-lab-12/khoi-dau/06b-live-mystery.mjs

# Terminal 2: diagnose the live incident yourself with redis-cli
redis-cli -p 19107 INFO memory
redis-cli -p 19107 INFO clients
redis-cli -p 19107 SLOWLOG GET 5
redis-cli -p 19107 LATENCY LATEST
redis-cli -p 19107 CLIENT LIST
redis-cli -p 19107 XINFO GROUPS labflow:emails
redis-cli -p 19107 SET triage:probe 1 EX 5</code></pre>

<p><strong>Done when:</strong> Part A prints <code>[PASS]</code> on all five checks (<code>DRILL RESULT: 5/5 passed</code>), and in Part B you independently uncover all four live failure shapes on port <code>19107</code> (<code>blocking_command</code>, <code>memory_wall</code>, <code>connection_leak</code>, and <code>stalled_queue</code>) using <code>redis-cli</code> and specify an immediate action plus permanent fix for each.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Restarting Redis as your first move during an outage.</strong> Restarting wipes <code>SLOWLOG</code>, <code>LATENCY</code> history, <code>CLIENT LIST</code>, and every <code>INFO</code> counter in one second — so the rogue <code>KEYS</code> job or connection leak comes right back next week with zero trace. Worse, restarting can lose uncommitted writes and force a long <code>-LOADING</code> replay of a big AOF while a thundering herd of clients reconnects. Always run the 20-second triage block first; only restart when you know <em>why</em>.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Running <code>MONITOR</code> on a struggling production Redis.</strong> <code>MONITOR</code> formats and streams every command from every client — cutting server throughput by roughly half in Redis's own benchmarks, growing the client output buffer inside <code>maxmemory</code>, and exposing session tokens or passwords on screen. Use two-snapshot <code>INFO commandstats</code> diffing instead; if you truly must run <code>MONITOR</code> in dev, always wrap it in <code>timeout 10</code> and <code>grep</code>.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Alerting on raw cumulative counters or keeping noisy "vanity" alerts.</strong> Alerting on <code>evicted_keys &gt; 0</code> stays firing forever after one bad afternoon last month — always alert on <code>increase(x[10m]) &gt; 0</code>. Equally dangerous, keeping <code>RedisHitRateLow</code>, <code>RedisHighOps</code>, <code>RedisFragmentationHigh</code>, and <code>RedisKeyCountChanged</code> trains your team to swipe away Redis pages without reading them, so real 75% memory or persistence-failure alerts get ignored too.</p>
</div>
<ul>
  <li><strong>Confusing <code>--bigkeys</code> with <code>--memkeys</code>:</strong> Symptom — you investigate a 600-field hash of tiny flags while memory keeps climbing. Cause — <code>--bigkeys</code> ranks by element count, not bytes. Fix — run <code>redis-cli --memkeys</code> and verify with <code>MEMORY USAGE &lt;key&gt; SAMPLES 0</code> + <code>OBJECT ENCODING</code>.</li>
  <li><strong>Seeing empty <code>LATENCY LATEST</code> during periodic multi-second stalls:</strong> Symptom — app p99 spikes every few minutes, both <code>SLOWLOG</code> and <code>LATENCY LATEST</code> are empty. Cause — <code>latency-monitor-threshold</code> defaults to <code>0</code> (disabled!). Fix — set <code>latency-monitor-threshold 100</code> in <code>redis.conf</code> before trouble starts, and inspect <code>latest_fork_usec</code> / Transparent Huge Pages (<code>never</code>).</li>
  <li><strong>Monitoring only Redis <code>INFO</code> and missing all three "green-Redis" failures:</strong> Symptom — database CPU hits 100% every 5 minutes or jobs stop running, yet every Redis metric is green. Cause — stampedes, stale caches, and dead workers are application-layer failures. Fix — instrument per-cache hit/miss + miss latency and consumer heartbeats + oldest unacked age in your Node.js app.</li>
</ul>

<h3>💡 Hints</h3>
<details>
  <summary>Hint 1 — Direction of thought (Tasks 1–2)</summary>
  <p>In Task 1, gather every piece of triage data in parallel via <code>Promise.all</code> (<code>info('clients')</code>, <code>info('memory')</code>, <code>info('stats')</code>, <code>info('persistence')</code>, <code>info('replication')</code>, <code>call('SLOWLOG', 'GET', '5')</code>) and test writes with <code>try/catch</code> on a short-TTL probe key — then check all three fault conditions independently with separate <code>if</code> statements (not <code>else if</code>!). In Task 2, <code>CLIENT LIST</code> returns newline-separated records containing <code>name=xxx</code>; parse each line's <code>name=</code> token, map empty to <code>'(unnamed)'</code>, and for <code>XAUTOCLAIM</code> remember its reply is <code>[nextId, [[entryId, fields], ...], deletedIds]</code> — loop over <code>res[1]</code> and call <code>redis.xack(streamKey, groupName, entry[0])</code>.</p>
</details>
<details>
  <summary>Hint 2 — Key APIs and parsing details (Tasks 3–4)</summary>
  <p>In Task 3, call <code>await redis.config('SET', 'latency-monitor-threshold', '10')</code> <em>before</em> the slow Lua script, then <code>await redis.call('LATENCY', 'LATEST')</code> and <code>String(await redis.call('LATENCY', 'DOCTOR'))</code>. For <code>diffCommandStats</code>, each <code>INFO commandstats</code> line looks like <code>cmdstat_get:calls=15,usec=5,usec_per_call=0.33</code> — parse <code>calls</code> and <code>usec</code> into a <code>Map</code> for both snapshots, subtract <code>after - before</code>, keep <code>deltaCalls &gt; 0</code>, and sort by <code>deltaUsec</code> descending. In Task 4, read <code>await redis.info('latencystats')</code> and match <code>/p99=([0-9.]+)/</code> on every <code>latency_percentiles_usec_*</code> line, taking the max and dividing by <code>1000</code> for <code>p99LatencyMs</code>; <code>redis.xinfo('GROUPS', streamKey)</code> returns an array of flat <code>[key, val, ...]</code> arrays (convert each group to an object and read <code>o.lag</code> and <code>o.pending</code>). In <code>evaluateEightAlerts</code>, compare <code>curr.evictedKeys - prev.evictedKeys &gt; 0</code> (never <code>curr.evictedKeys &gt; 0</code>!).</p>
</details>
<details>
  <summary>Hint 3 — Near-solution checklist (Tasks 5–6)</summary>
  <p>In Task 5, jitter is <code>baseTtlSec + Math.floor(Math.random() * Math.floor(baseTtlSec * ratio))</code>; atomic create is <code>redis.set(&#96;labflow:url:&#36;{code}&#96;, targetUrl, 'EX', ttl, 'NX')</code> (returns <code>'OK'</code> when created, <code>null</code> on duplicate); field TTL is <code>redis.call('HEXPIRE', statsKey, '86400', 'FIELDS', '1', 'clicks')</code>; Rule 4 update calls <code>dbMap.set(code, newUrl)</code> <em>before</em> <code>await redis.del(...)</code>; and runtime feature probe calls <code>await redis.call('COMMAND', 'INFO', 'hexpire')</code> (non-null first element means supported). In Task 6 Part A, check <code>BUG 1</code> (read <code>SLOWLOG GET</code> before anything else and replace <code>KEYS</code> with <code>SCAN</code>), <code>BUG 3</code> (<code>useMonitor = false</code> + <code>CONFIG SET latency-monitor-threshold 10</code>), <code>BUG 4</code> (<code>0.75</code> RAM threshold, delta <code>true</code>, remove noisy alerts, <code>hasAppMetrics: true</code>), and <code>BUG 5</code> (<code>EX 300</code>, exact <code>redis.xadd('labflow:drill:stream', 'MAXLEN', '=', '10', '*', 'n', String(i))</code>, and <code>3994 / 6144 = 0.65</code>). In Task 6 Part B, run all seven <code>redis-cli -p 19107</code> commands and look for four distinct anomalies: a slow client name in <code>SLOWLOG</code>/<code>LATENCY</code>, OOM under <code>noeviction</code>, unnamed sockets in <code>CLIENT LIST</code>, and <code>blocked_clients:0</code> alongside non-zero <code>pending</code>/<code>lag</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Full 5-minute triage &amp; restart trap</td><td>1.5</td><td><code>01-triage.mjs</code> prints <code>FINDINGS (3)</code>, classifies <code>OOM</code>/<code>MISCONF</code>/<code>NOREPLICAS</code>, and shows <code>slowlog_len=0 | rejected_connections=0</code> after restart.</td></tr>
    <tr><td>Task 2 — 7 failure shapes, XAUTOCLAIM &amp; causal chain</td><td>2</td><td><code>02-seven-shapes.mjs</code> groups <code>(unnamed): 6</code>, rescues <code>pending=0</code>, hits <code>Shapes matched: 7/7</code>, and prints the 5-step <code>Root -&gt; Symptom</code> order.</td></tr>
    <tr><td>Task 3 — Safe toolkit &amp; commandstats diff (no MONITOR)</td><td>1.5</td><td><code>03-toolkit.mjs</code> captures <code>event=command</code> + <code>doctorHasCommand=true</code>, proves <code>--memkeys</code> beats <code>--bigkeys</code>, inspects <code>georadius</code>/<code>EVAL</code>, and ranks <code>hgetall</code> top with <code>leakedSecretInDiff=false</code>.</td></tr>
    <tr><td>Task 4 — 12 metrics (incl. live p99), 8 alerts, delete 4 noisy &amp; app metrics</td><td>1.5</td><td><code>04-monitoring.mjs</code> reads live <code>p99Ms &gt; 0</code> from <code>INFO latencystats</code>, fires <code>0</code> on healthy old counter, <code>8/8</code> with runbooks on incident, deletes <code>4</code> noisy alarms, and catches both app incidents while server alerts equal <code>0</code>.</td></tr>
    <tr><td>Task 5 — 10 survival rules &amp; Redis/Valkey probe</td><td>1.5</td><td><code>05-ten-rules.mjs</code> passes jitter, <code>NX EX</code>, HLL/<code>HEXPIRE</code>/capped Stream &amp; ZSet, DB-then-DEL, 5-violation bad audit vs clean good audit, and <code>supportsHexpire=true</code>.</td></tr>
    <tr><td>Task 6 — 2 AM incident drill (5/5) &amp; live CLI mystery diagnosis</td><td>2</td><td><code>06-incident-drill.mjs</code> prints <code>DRILL RESULT: 5/5 passed</code>, and live <code>redis-cli -p 19107</code> diagnosis against <code>06b-live-mystery.mjs</code> names all 4 active failure shapes with immediate and permanent fixes.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All six scripts exit 0 cleanly with zero leftover temporary Redis processes.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p><strong>1. Task 1 complete solution (<code>chay/rd-lab-12/giai/01-triage.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/01-triage.mjs
// Lời giải Nhiệm vụ 1 (Bài 12.1): Khối phân loại 5 phút, gọi tên mọi phát hiện độc lập,
// phân loại lỗi ghi (OOM/MISCONF/NOREPLICAS), và chứng minh bẫy khởi động lại trước.
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19101;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

async function seedIncident(port) {
  const seeder = new Redis({ host: '127.0.0.1', port, connectionName: 'seeder' });
  const pipe = seeder.pipeline();
  for (let i = 0; i &lt; 2000; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, 'ok', 'EX', 3600);
  await pipe.exec();

  const chunk = 'B'.repeat(32768);
  for (let i = 0; i &lt; 120; i++) {
    try { await seeder.set(&#96;labflow:leak:blob:&#36;{i}&#96;, chunk); }
    catch { break; }
  }
  await seeder.quit();

  const rogue = new Redis({ host: '127.0.0.1', port, connectionName: 'report-cron' });
  await rogue.eval('local s=0 for i=1,80000 do s=s+i end return s', 0);
  await rogue.keys('labflow:sess:*');

  const leaked = [];
  for (let i = 0; i &lt; 26; i++) {
    const c = new Redis({ host: '127.0.0.1', port, lazyConnect: false, enableReadyCheck: false, maxRetriesPerRequest: 1 });
    c.on('error', () =&gt; {});
    leaked.push(c);
  }
  await sleep(150);

  const rejectedSockets = [];
  for (let i = 0; i &lt; 10; i++) {
    const s = net.connect(port, '127.0.0.1');
    s.on('error', () =&gt; {});
    rejectedSockets.push(s);
  }
  await sleep(150);

  return {
    async cleanup() {
      for (const s of rejectedSockets) s.destroy();
      for (const c of leaked) c.disconnect();
      rogue.disconnect();
    },
  };
}

async function runTriageBlock(client) {
  const pong = await client.ping();
  const [cRaw, mRaw, sRaw, pRaw, rRaw, slowRaw] = await Promise.all([
    client.info('clients'),
    client.info('memory'),
    client.info('stats'),
    client.info('persistence'),
    client.info('replication'),
    client.call('SLOWLOG', 'GET', '5'),
  ]);
  const c = parseInfo(cRaw);
  const m = parseInfo(mRaw);
  const s = parseInfo(sRaw);
  const p = parseInfo(pRaw);
  const r = parseInfo(rRaw);

  const slowlog = (slowRaw ?? []).map((entry) =&gt; ({
    id: entry[0],
    durationUsec: entry[2],
    cmd: Array.isArray(entry[3]) ? entry[3].slice(0, 2).join(' ') : String(entry[3] ?? ''),
    clientName: entry[5] || '(unnamed)',
  }));

  let writeProbeError = null;
  try {
    await client.set('triage:probe', '1', 'EX', 5);
  } catch (err) {
    writeProbeError = err.message;
  }

  return {
    alive: pong === 'PONG',
    loading: Number(p.loading ?? 0),
    connectedClients: Number(c.connected_clients ?? 0),
    blockedClients: Number(c.blocked_clients ?? 0),
    maxclients: Number(c.maxclients ?? 0),
    usedMemory: Number(m.used_memory ?? 0),
    maxmemory: Number(m.maxmemory ?? 0),
    policy: m.maxmemory_policy ?? 'unknown',
    fragRatio: Number(m.mem_fragmentation_ratio ?? 0),
    opsPerSec: Number(s.instantaneous_ops_per_sec ?? 0),
    rejectedConnections: Number(s.rejected_connections ?? 0),
    evictedKeys: Number(s.evicted_keys ?? 0),
    rdbOk: p.rdb_last_bgsave_status === 'ok',
    aofOk: p.aof_last_write_status === 'ok',
    role: r.role ?? 'unknown',
    slowlog,
    writeProbeError,
  };
}

function classifyWriteError(errMsg) {
  if (!errMsg) return 'OTHER';
  if (errMsg.includes('OOM')) return 'OOM';
  if (errMsg.includes('MISCONF')) return 'MISCONF';
  if (errMsg.includes('NOREPLICAS')) return 'NOREPLICAS';
  return 'OTHER';
}

function analyzeTriage(t) {
  const findings = [];
  if (t.slowlog.some((e) =&gt; /&#92;b(KEYS|EVAL|SMEMBERS|HGETALL|LRANGE)&#92;b/i.test(e.cmd))) {
    findings.push('blocking_command');
  }
  if (classifyWriteError(t.writeProbeError) === 'OOM' || (t.maxmemory &gt; 0 &amp;&amp; t.usedMemory / t.maxmemory &gt;= 0.85)) {
    findings.push('memory_wall_oom');
  }
  if (t.rejectedConnections &gt; 0 || (t.maxclients &gt; 0 &amp;&amp; t.connectedClients / t.maxclients &gt;= 0.75)) {
    findings.push('connection_exhaustion');
  }
  return findings;
}

let srv = await batRedisTam(PORT, [
  '--maxmemory', '3mb',
  '--maxmemory-policy', 'noeviction',
  '--maxclients', '32',
  '--slowlog-log-slower-than', '100',
  '--latency-monitor-threshold', '1',
]);

let incident = null;
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'oncall-triage' });
  incident = await seedIncident(PORT);

  const triage = await runTriageBlock(admin);
  const findings = analyzeTriage(triage);
  const readStillWorks = await admin.get('labflow:sess:0');

  console.log('=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===');
  console.log(&#96;Q1 alive=&#36;{triage.alive} | loading=&#36;{triage.loading} | role=&#36;{triage.role}&#96;);
  console.log(&#96;Q2 slowlog_count=&#36;{triage.slowlog.length} | top_cmd=&#36;{triage.slowlog[0]?.cmd ?? 'none'} | top_client=&#36;{triage.slowlog[0]?.clientName ?? 'none'}&#96;);
  console.log(&#96;Q3 mem_ratio=&#36;{triage.maxmemory ? (triage.usedMemory / triage.maxmemory).toFixed(2) : '0.00'} | policy=&#36;{triage.policy} | evicted=&#36;{triage.evictedKeys} | write_err=&#36;{classifyWriteError(triage.writeProbeError ?? '')} | read_sess0=&#36;{readStillWorks}&#96;);
  console.log(&#96;Q4 clients=&#36;{triage.connectedClients}/&#36;{triage.maxclients} | rejected=&#36;{triage.rejectedConnections} | rdbOk=&#36;{triage.rdbOk} | aofOk=&#36;{triage.aofOk}&#96;);
  console.log(&#96;FINDINGS (&#36;{findings.length}): &#36;{findings.join(', ') || 'none'}&#96;);

  console.log('=== [TASK 1] WRITE ERROR CLASSIFIER ===');
  const samples = [
    "OOM command not allowed when used memory &gt; 'maxmemory'.",
    'MISCONF Redis is configured to save RDB snapshots, but it is currently unable to persist to disk.',
    'NOREPLICAS Not enough good replicas to write.',
  ];
  for (const s of samples) console.log(&#96;  &#36;{classifyWriteError(s)} &lt;- &#36;{s.slice(0, 42)}&#96;);

  const slowBefore = await admin.call('SLOWLOG', 'LEN');
  const statsBefore = parseInfo(await admin.info('stats'));
  await incident.cleanup();
  incident = null;
  await admin.quit();
  admin = null;

  await srv.tat();
  srv = await batRedisTam(PORT, ['--maxmemory', '3mb', '--maxmemory-policy', 'noeviction', '--maxclients', '32', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '1']);
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'after-restart', enableReadyCheck: false });
  const slowAfter = await admin.call('SLOWLOG', 'LEN');
  const statsAfter = parseInfo(await admin.info('stats'));

  console.log('=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===');
  console.log(&#96;Before restart: slowlog_len=&#36;{slowBefore} | rejected_connections=&#36;{statsBefore.rejected_connections}&#96;);
  console.log(&#96;After  restart: slowlog_len=&#36;{slowAfter} | rejected_connections=&#36;{statsAfter.rejected_connections}  &lt;-- EVIDENCE WIPED!&#96;);
} finally {
  if (incident) await incident.cleanup();
  if (admin) admin.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===
Q1 alive=true | loading=0 | role=master
Q2 slowlog_count=2 | top_cmd=keys labflow:sess:* | top_client=report-cron
Q3 mem_ratio=1.19 | policy=noeviction | evicted=0 | write_err=OOM | read_sess0=ok
Q4 clients=32/32 | rejected=6 | rdbOk=true | aofOk=true
FINDINGS (3): blocking_command, memory_wall_oom, connection_exhaustion
=== [TASK 1] WRITE ERROR CLASSIFIER ===
  OOM &lt;- OOM command not allowed when used memory &gt;
  MISCONF &lt;- MISCONF Redis is configured to save RDB sn
  NOREPLICAS &lt;- NOREPLICAS Not enough good replicas to wri
=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===
Before restart: slowlog_len=2 | rejected_connections=6
After  restart: slowlog_len=0 | rejected_connections=0  &lt;-- EVIDENCE WIPED!</div>

  <p><strong>2. Task 2 complete solution (<code>chay/rd-lab-12/giai/02-seven-shapes.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/02-seven-shapes.mjs
// Lời giải Nhiệm vụ 2 (Bài 12.2): Gom nhóm CLIENT LIST, nhận diện đủ 7 hình dáng hỏng hóc,
// khôi phục hàng đợi Stream kẹt bằng XAUTOCLAIM, và xếp chuỗi nhân quả gốc -&gt; ngọn.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19102;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function groupClientsByName(clientListRaw) {
  const counts = new Map();
  for (const line of String(clientListRaw).split('&#92;n')) {
    const t = line.trim();
    if (!t) continue;
    const m = t.match(/&#92;bname=(&#92;S*)/);
    const name = m &amp;&amp; m[1] ? m[1] : '(unnamed)';
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) =&gt; ({ name, count }))
    .sort((a, b) =&gt; b.count - a.count || a.name.localeCompare(b.name));
}

function classifyFailureShape(snap) {
  if (snap.latencyMs &gt; 50 &amp;&amp; snap.opsDrop &amp;&amp; snap.slowlogHit) {
    return {
      shape: 'blocking_command',
      isRedisFault: true,
      immediateAction: 'CLIENT KILL ADDR offending client or stop offending job',
      permanentFix: 'ACL -@dangerous -@slow, replace KEYS/HGETALL with SCAN/HMGET',
    };
  }
  if (snap.writeErr === 'OOM' || snap.memRatio &gt;= 0.95) {
    return {
      shape: 'memory_wall',
      isRedisFault: true,
      immediateAction: 'Run --memkeys then UNLINK or EXPIRE culprit keys',
      permanentFix: 'Alert at 75% maxmemory and separate cache from data instances',
    };
  }
  if (snap.rejectedDelta &gt; 0 || (snap.clientsRatio &gt;= 0.9 &amp;&amp; snap.monotonicGrowth)) {
    return {
      shape: 'connection_leak',
      isRedisFault: true,
      immediateAction: 'Group CLIENT LIST, CLIENT KILL leaked clients, restart leaking service',
      permanentFix: 'Set connectionName per service, reuse client pool, alert at 50% maxclients',
    };
  }
  if (snap.latencyMs &gt; 500 &amp;&amp; !snap.slowlogHit &amp;&amp; snap.forkUsec &gt; 100000) {
    return {
      shape: 'fork_stall',
      isRedisFault: true,
      immediateAction: 'Check LATENCY LATEST (fork) and pause heavy BGSAVE on primary',
      permanentFix: 'Disable THP (never), vm.overcommit_memory=1, move BGSAVE to replica',
    };
  }
  if (snap.redisGreen &amp;&amp; snap.dbSpikeOnTtlPeriod) {
    return {
      shape: 'cache_stampede',
      isRedisFault: false,
      immediateAction: 'Extend hot-key TTL or enable singleflight lock on hot route',
      permanentFix: 'Add TTL jitter, singleflight lock, or stale-while-revalidate',
    };
  }
  if (snap.redisGreen &amp;&amp; snap.cacheDiffersFromDb) {
    return {
      shape: 'silent_stale_cache',
      isRedisFault: false,
      immediateAction: 'DEL affected cache keys and compare cache vs DB directly',
      permanentFix: 'Write DB first then DEL cache, cap staleness with bounded TTL',
    };
  }
  if (snap.redisGreen &amp;&amp; (snap.streamPendingGrowing || snap.blockedClientsZero)) {
    return {
      shape: 'stalled_queue',
      isRedisFault: false,
      immediateAction: 'Restart workers and run XAUTOCLAIM sweeper on pending entries',
      permanentFix: 'Alert on blocked_clients==0, stream lag/pending, and worker heartbeat',
    };
  }
  return { shape: 'unknown', isRedisFault: true, immediateAction: 'Run triage block', permanentFix: 'Investigate' };
}

function traceCausalChain(findings) {
  const rank = {
    unbounded_keys: 1,
    memory_wall: 2,
    eviction_spike: 3,
    cache_stampede: 4,
    connection_exhaustion: 5,
  };
  return [...findings].sort((a, b) =&gt; (rank[a] ?? 99) - (rank[b] ?? 99));
}

async function rescueStalledStream(redis, streamKey, groupName) {
  const res = await redis.call('XAUTOCLAIM', streamKey, groupName, 'worker-rescue', '50', '0-0', 'COUNT', '10');
  const claimed = Array.isArray(res) &amp;&amp; Array.isArray(res[1]) ? res[1] : [];
  let acked = 0;
  for (const entry of claimed) {
    const id = entry[0];
    await redis.xack(streamKey, groupName, id);
    acked++;
  }
  return acked;
}

const srv = await batRedisTam(PORT, ['--maxmemory', '4mb', '--maxmemory-policy', 'noeviction', '--slowlog-log-slower-than', '100']);
const leaked = [];
const named = [];
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'triage-admin' });

  for (let i = 0; i &lt; 6; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT });
    await c.ping();
    leaked.push(c);
  }
  for (let i = 0; i &lt; 2; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
    await c.ping();
    named.push(c);
  }
  const clientListRaw = await admin.call('CLIENT', 'LIST');
  const groups = groupClientsByName(clientListRaw);

  console.log('=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===');
  for (const g of groups) console.log(&#96;  &#36;{g.name}: &#36;{g.count}&#96;);

  const STREAM = 'labflow:jobs';
  const GROUP = 'workers';
  await admin.xgroup('CREATE', STREAM, GROUP, '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 4; i++) await admin.xadd(STREAM, '*', 'job', &#96;booking-&#36;{i}&#96;);
  await admin.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 2, 'STREAMS', STREAM, '&gt;');
  await sleep(80);

  const beforeInfo = await admin.xinfo('GROUPS', STREAM);
  const toObj = (arr) =&gt; { const o = {}; for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1]; return o; };
  const gBefore = toObj(beforeInfo[0]);
  const rescued = await rescueStalledStream(admin, STREAM, GROUP);
  const gAfter = toObj((await admin.xinfo('GROUPS', STREAM))[0]);

  console.log('=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===');
  console.log(&#96;Before rescue: pending=&#36;{gBefore.pending} | lag=&#36;{gBefore.lag}&#96;);
  console.log(&#96;After  rescue: rescued=&#36;{rescued} | pending=&#36;{gAfter.pending} | lag=&#36;{gAfter.lag}&#96;);

  const cases = [
    { name: 'Case 1', latencyMs: 320, opsDrop: true, slowlogHit: true },
    { name: 'Case 2', writeErr: 'OOM', readOk: true, memRatio: 0.99 },
    { name: 'Case 3', clientsRatio: 0.98, rejectedDelta: 120, monotonicGrowth: true },
    { name: 'Case 4', latencyMs: 1800, slowlogHit: false, forkUsec: 1841204, thpEnabled: 'always' },
    { name: 'Case 5', redisGreen: true, dbSpikeOnTtlPeriod: true },
    { name: 'Case 6', redisGreen: true, cacheDiffersFromDb: true },
    { name: 'Case 7', redisGreen: true, streamPendingGrowing: true, blockedClientsZero: true },
  ];
  console.log('=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===');
  let matched = 0;
  const expected = ['blocking_command', 'memory_wall', 'connection_leak', 'fork_stall', 'cache_stampede', 'silent_stale_cache', 'stalled_queue'];
  cases.forEach((c, idx) =&gt; {
    const r = classifyFailureShape(c);
    if (r.shape === expected[idx]) matched++;
    console.log(&#96;  &#36;{c.name}: shape=&#36;{r.shape} | redisFault=&#36;{r.isRedisFault} | now=&#36;{r.immediateAction}&#96;);
  });
  console.log(&#96;Shapes matched: &#36;{matched}/7&#96;);

  const chain = traceCausalChain(['connection_exhaustion', 'eviction_spike', 'unbounded_keys', 'cache_stampede', 'memory_wall']);
  console.log('=== [TASK 2] CAUSAL CHAIN ORDER ===');
  console.log(&#96;Root -&gt; Symptom: &#36;{chain.join(' -&gt; ')}&#96;);
} finally {
  for (const c of leaked) c.disconnect();
  for (const c of named) c.disconnect();
  if (admin) admin.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===
  (unnamed): 6
  labflow-api: 2
  triage-admin: 1
=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===
Before rescue: pending=2 | lag=2
After  rescue: rescued=2 | pending=0 | lag=2
=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===
  Case 1: shape=blocking_command | redisFault=true | now=CLIENT KILL ADDR offending client or stop offending job
  Case 2: shape=memory_wall | redisFault=true | now=Run --memkeys then UNLINK or EXPIRE culprit keys
  Case 3: shape=connection_leak | redisFault=true | now=Group CLIENT LIST, CLIENT KILL leaked clients, restart leaking service
  Case 4: shape=fork_stall | redisFault=true | now=Check LATENCY LATEST (fork) and pause heavy BGSAVE on primary
  Case 5: shape=cache_stampede | redisFault=false | now=Extend hot-key TTL or enable singleflight lock on hot route
  Case 6: shape=silent_stale_cache | redisFault=false | now=DEL affected cache keys and compare cache vs DB directly
  Case 7: shape=stalled_queue | redisFault=false | now=Restart workers and run XAUTOCLAIM sweeper on pending entries
Shapes matched: 7/7
=== [TASK 2] CAUSAL CHAIN ORDER ===
Root -&gt; Symptom: unbounded_keys -&gt; memory_wall -&gt; eviction_spike -&gt; cache_stampede -&gt; connection_exhaustion</div>

  <p><strong>3. Task 3 complete solution (<code>chay/rd-lab-12/giai/03-toolkit.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/03-toolkit.mjs
// Lời giải Nhiệm vụ 3 (Bài 12.3): Bật LATENCY monitor, phân biệt --bigkeys vs --memkeys + OBJECT ENCODING,
// đọc lệnh lạ bằng COMMAND INFO/GETKEYS, và thay MONITOR bằng so sánh 2 ảnh chụp INFO commandstats.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19103;

async function runLatencyCheck(redis) {
  await redis.config('SET', 'latency-monitor-threshold', '10');
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 25 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  const doctor = String(await redis.call('LATENCY', 'DOCTOR'));
  await redis.call('LATENCY', 'RESET');
  return {
    eventsCount: latest.length,
    eventName: latest[0]?.[0] ?? 'none',
    doctorHasCommand: doctor.includes('command'),
  };
}

async function inspectHashes(redis, keys) {
  const out = [];
  for (const k of keys) {
    const encoding = String(await redis.call('OBJECT', 'ENCODING', k));
    const bytes = Number(await redis.call('MEMORY', 'USAGE', k, 'SAMPLES', '0'));
    out.push({ key: k, encoding, bytes });
  }
  return out;
}

async function inspectUnknownCommands(redis) {
  const info = await redis.call('COMMAND', 'INFO', 'georadius');
  const flags = Array.isArray(info?.[0]?.[2]) ? info[0][2] : [];
  const evalKeys = await redis.call('COMMAND', 'GETKEYS', 'EVAL', 'return 1', '2', 'labflow:a', 'labflow:b', 'arg1');
  return {
    hasDenyOom: flags.includes('denyoom'),
    hasMovableKeys: flags.includes('movablekeys'),
    evalKeys: Array.isArray(evalKeys) ? evalKeys : [],
  };
}

function parseCommandStats(raw) {
  const map = new Map();
  for (const line of String(raw).split('&#92;n')) {
    const t = line.trim();
    if (!t.startsWith('cmdstat_')) continue;
    const colon = t.indexOf(':');
    const cmd = t.slice('cmdstat_'.length, colon);
    const kv = {};
    for (const part of t.slice(colon + 1).split(',')) {
      const [k, v] = part.split('=');
      kv[k] = Number(v);
    }
    map.set(cmd, { calls: kv.calls ?? 0, usec: kv.usec ?? 0 });
  }
  return map;
}

function diffCommandStats(beforeRaw, afterRaw) {
  const b = parseCommandStats(beforeRaw);
  const a = parseCommandStats(afterRaw);
  const rows = [];
  for (const [cmd, cur] of a.entries()) {
    const prev = b.get(cmd) ?? { calls: 0, usec: 0 };
    const deltaCalls = cur.calls - prev.calls;
    const deltaUsec = cur.usec - prev.usec;
    if (deltaCalls &gt; 0) {
      rows.push({ cmd, deltaCalls, deltaUsec, avgUsec: deltaUsec / deltaCalls });
    }
  }
  return rows.sort((x, y) =&gt; y.deltaUsec - x.deltaUsec);
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'allkeys-lru', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'toolkit-lab' });

  await redis.hset('labflow:hash:compact', 'room', 'A101', 'status', 'open', 'seats', '30');
  const manyFields = [];
  for (let i = 0; i &lt; 600; i++) manyFields.push(&#96;f&#36;{i}&#96;, '1');
  await redis.hset('labflow:hash:many-small', ...manyFields);
  const bigVal = 'X'.repeat(40000);
  await redis.hset('labflow:hash:few-huge', 'blob1', bigVal, 'blob2', bigVal, 'blob3', bigVal, 'blob4', bigVal, 'blob5', bigVal);

  let freqErr = 'none';
  try { await redis.call('OBJECT', 'FREQ', 'labflow:hash:compact'); }
  catch (e) { freqErr = e.message; }
  const idle = await redis.call('OBJECT', 'IDLETIME', 'labflow:hash:compact');

  const bigOut = execFileSync('redis-cli', ['-p', String(PORT), '--bigkeys'], { encoding: 'utf8' });
  const memOut = execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' });
  const bigHashLine = bigOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';
  const memHashLine = memOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';

  const lat = await runLatencyCheck(redis);
  const hashStats = await inspectHashes(redis, ['labflow:hash:compact', 'labflow:hash:many-small', 'labflow:hash:few-huge']);
  const topByteKey = [...hashStats].sort((a, b) =&gt; b.bytes - a.bytes)[0]?.key ?? 'none';
  const cmdInfo = await inspectUnknownCommands(redis);

  const beforeStats = await redis.info('commandstats');
  await redis.set('labflow:sess:secret', 'jwt-token-do-not-leak-991', 'EX', 60);
  for (let i = 0; i &lt; 15; i++) await redis.get('labflow:sess:secret');
  for (let i = 0; i &lt; 3; i++) await redis.hgetall('labflow:hash:many-small');
  const afterStats = await redis.info('commandstats');
  const diffs = diffCommandStats(beforeStats, afterStats);

  console.log('=== [TASK 3] LATENCY FAMILY ===');
  console.log(&#96;events=&#36;{lat.eventsCount} | event=&#36;{lat.eventName} | doctorHasCommand=&#36;{lat.doctorHasCommand}&#96;);

  console.log('=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===');
  console.log(&#96;--bigkeys: &#36;{bigHashLine}&#96;);
  console.log(&#96;--memkeys: &#36;{memHashLine}&#96;);
  for (const h of hashStats) console.log(&#96;  &#36;{h.key} -&gt; encoding=&#36;{h.encoding} | bytes=&#36;{h.bytes}&#96;);
  console.log(&#96;True byte culprit=&#36;{topByteKey} | OBJECT IDLETIME&gt;=0=&#36;{idle &gt;= 0} | OBJECT FREQ on LRU=&#36;{freqErr.split(',')[0]}&#96;);

  console.log('=== [TASK 3] COMMAND INTROSPECTION ===');
  console.log(&#96;georadius denyoom=&#36;{cmdInfo.hasDenyOom} | movablekeys=&#36;{cmdInfo.hasMovableKeys} | EVAL keys=&#36;{cmdInfo.evalKeys.join(',') || 'none'}&#96;);

  console.log('=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===');
  for (const d of diffs.slice(0, 4)) console.log(&#96;  &#36;{d.cmd}: +&#36;{d.deltaCalls} calls | +&#36;{d.deltaUsec} usec | avg=&#36;{d.avgUsec.toFixed(1)} usec&#96;);
  console.log(&#96;Top cost cmd=&#36;{diffs[0]?.cmd ?? 'none'} | leakedSecretInDiff=&#36;{JSON.stringify(diffs).includes('jwt-token')}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 3] LATENCY FAMILY ===
events=1 | event=command | doctorHasCommand=true
=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===
--bigkeys: Biggest   hash found "labflow:hash:many-small" has 600 fields
--memkeys: Biggest   hash found "labflow:hash:few-huge" has 246160 bytes
  labflow:hash:compact -&gt; encoding=listpack | bytes=96
  labflow:hash:many-small -&gt; encoding=hashtable | bytes=41896
  labflow:hash:few-huge -&gt; encoding=hashtable | bytes=246160
True byte culprit=labflow:hash:few-huge | OBJECT IDLETIME&gt;=0=true | OBJECT FREQ on LRU=ERR An LFU maxmemory policy is not selected
=== [TASK 3] COMMAND INTROSPECTION ===
georadius denyoom=true | movablekeys=true | EVAL keys=labflow:a,labflow:b
=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===
  hgetall: +3 calls | +115 usec | avg=38.3 usec
  info: +1 calls | +34 usec | avg=34.0 usec
  get: +15 calls | +5 usec | avg=0.3 usec
  set: +1 calls | +4 usec | avg=4.0 usec
Top cost cmd=hgetall | leakedSecretInDiff=false</div>

  <p><strong>4. Task 4 complete solution (<code>chay/rd-lab-12/giai/04-monitoring.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/04-monitoring.mjs
// Lời giải Nhiệm vụ 4 (Bài 12.4): Thu thập 12 chỉ số cốt lõi, 8 cảnh báo theo delta + cửa sổ for:,
// xoá 4 cảnh báo nhiễu, và gắn chỉ số phía ứng dụng để bắt sự cố "chỉ số Redis xanh".
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19104;

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

function parseMaxP99Ms(latRaw) {
  let maxUsec = 0;
  for (const line of String(latRaw).split('&#92;n')) {
    const t = line.trim();
    if (!t.startsWith('latency_percentiles_usec_')) continue;
    const m = t.match(/p99=([0-9.]+)/);
    if (m) {
      const v = Number(m[1]);
      if (v &gt; maxUsec) maxUsec = v;
    }
  }
  return maxUsec / 1000;
}

async function collectTwelveMetrics(redis, streamKey, groupName) {
  const [mRaw, cRaw, sRaw, pRaw, rRaw, latRaw, groupsRaw] = await Promise.all([
    redis.info('memory'),
    redis.info('clients'),
    redis.info('stats'),
    redis.info('persistence'),
    redis.info('replication'),
    redis.info('latencystats'),
    redis.xinfo('GROUPS', streamKey),
  ]);
  const m = parseInfo(mRaw);
  const c = parseInfo(cRaw);
  const s = parseInfo(sRaw);
  const p = parseInfo(pRaw);
  const r = parseInfo(rRaw);

  let streamLag = 0;
  let streamPending = 0;
  for (const g of groupsRaw ?? []) {
    const o = {};
    for (let i = 0; i &lt; g.length; i += 2) o[g[i]] = g[i + 1];
    if (o.name === groupName) {
      streamLag = Number(o.lag ?? 0);
      streamPending = Number(o.pending ?? 0);
    }
  }

  const maxmem = Number(m.maxmemory ?? 0);
  const maxcli = Number(c.maxclients ?? 0);
  const isReplica = r.role === 'slave';

  return {
    memRatio: maxmem &gt; 0 ? Number(m.used_memory ?? 0) / maxmem : 0,
    clientRatio: maxcli &gt; 0 ? Number(c.connected_clients ?? 0) / maxcli : 0,
    p99LatencyMs: parseMaxP99Ms(latRaw),
    opsPerSec: Number(s.instantaneous_ops_per_sec ?? 0),
    rejectedConnections: Number(s.rejected_connections ?? 0),
    evictedKeys: Number(s.evicted_keys ?? 0),
    keyspaceHits: Number(s.keyspace_hits ?? 0),
    keyspaceMisses: Number(s.keyspace_misses ?? 0),
    rdbOk: p.rdb_last_bgsave_status === 'ok',
    aofOk: p.aof_last_write_status === 'ok',
    latestForkUsec: Number(s.latest_fork_usec ?? 0),
    rdbLastCowSize: Number(p.rdb_last_cow_size ?? 0),
    masterLinkUp: isReplica ? r.master_link_status === 'up' : true,
    blockedClients: Number(c.blocked_clients ?? 0),
    streamLag,
    streamPending,
    fragRatio: Number(m.mem_fragmentation_ratio ?? 0),
  };
}

function evaluateEightAlerts(prev, curr, dur) {
  const alerts = [];
  if (curr.memRatio &gt; 0.75 &amp;&amp; dur.memHigh &gt;= 10) {
    alerts.push({ alert: 'RedisMemoryHigh', runbook: 'Run triage block + --memkeys + INFO keyspace; UNLINK or EXPIRE' });
  }
  if ((curr.evictedKeys - prev.evictedKeys) &gt; 0) {
    alerts.push({ alert: 'RedisEvictingKeys', runbook: 'Check maxmemory-policy; separate cache from data instances' });
  }
  if (curr.clientRatio &gt; 0.5 &amp;&amp; dur.connHigh &gt;= 15) {
    alerts.push({ alert: 'RedisConnectionsHigh', runbook: 'Group CLIENT LIST by name/addr to isolate connection leak' });
  }
  if ((curr.rejectedConnections - prev.rejectedConnections) &gt; 0) {
    alerts.push({ alert: 'RedisRejectingConnections', runbook: 'CLIENT KILL leaked clients immediately and restart leaking service' });
  }
  if (!curr.rdbOk || !curr.aofOk) {
    alerts.push({ alert: 'RedisPersistenceFailing', runbook: 'Check disk space, permissions, and BGSAVE/AOF logs before MISCONF' });
  }
  if (curr.masterLinkUp === false &amp;&amp; dur.replDown &gt;= 1) {
    alerts.push({ alert: 'RedisReplicationBroken', runbook: 'Inspect INFO replication, masterauth, network, and repl-backlog-size' });
  }
  if (curr.p99LatencyMs &gt; 10 &amp;&amp; dur.latHigh &gt;= 5) {
    alerts.push({ alert: 'RedisLatencyHigh', runbook: 'Check SLOWLOG GET 10 and LATENCY LATEST (command vs fork)' });
  }
  if (curr.blockedClients === 0 &amp;&amp; dur.workersZero &gt;= 5) {
    alerts.push({ alert: 'RedisWorkersGone', runbook: 'Verify worker processes, XINFO GROUPS lag/pending, and run XAUTOCLAIM' });
  }
  return alerts;
}

function auditAlertConfig(alertNames) {
  const noisy = new Set([
    'RedisHitRateLow',
    'RedisFragmentationHigh',
    'RedisHighOps',
    'RedisKeyCountChanged',
  ]);
  const keep = [];
  const remove = [];
  for (const name of alertNames) {
    if (noisy.has(name)) remove.push(name);
    else keep.push(name);
  }
  return { keep, remove };
}

function createAppMetricsObserver() {
  const caches = new Map();
  let heartbeatAgeSec = 0;
  let oldestUnackedSec = 0;
  return {
    recordCache(cacheName, hit, dbMs = 0) {
      const c = caches.get(cacheName) ?? { hits: 0, misses: 0, maxDbMs: 0 };
      if (hit) c.hits++;
      else {
        c.misses++;
        if (dbMs &gt; c.maxDbMs) c.maxDbMs = dbMs;
      }
      caches.set(cacheName, c);
    },
    recordWorkerHeartbeat(ageSec, oldestSec) {
      heartbeatAgeSec = ageSec;
      oldestUnackedSec = oldestSec;
    },
    detectAppIncidents() {
      const out = [];
      for (const [, c] of caches.entries()) {
        if (c.misses &gt;= 20 &amp;&amp; c.maxDbMs &gt;= 200) {
          out.push('app_cache_stampede');
          break;
        }
      }
      if (heartbeatAgeSec &gt;= 60 || oldestUnackedSec &gt;= 60) {
        out.push('app_worker_stalled');
      }
      return out;
    },
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '8mb', '--maxmemory-policy', 'allkeys-lru']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'monitor-lab' });
  await redis.set('labflow:room:A101', 'open', 'EX', 300);
  await redis.get('labflow:room:A101');
  await redis.get('labflow:room:MISSING');

  await redis.xgroup('CREATE', 'labflow:notify', 'mailers', '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 5; i++) await redis.xadd('labflow:notify', '*', 'msg', &#96;alert-&#36;{i}&#96;);
  await redis.xreadgroup('GROUP', 'mailers', 'mailer-1', 'COUNT', 2, 'STREAMS', 'labflow:notify', '&gt;');

  const live = await collectTwelveMetrics(redis, 'labflow:notify', 'mailers');
  console.log('=== [TASK 4] LIVE 12-METRIC COLLECTOR ===');
  console.log(&#96;memRatio=&#36;{live.memRatio.toFixed(4)} | clientRatio=&#36;{live.clientRatio.toFixed(4)} | p99Ms=&#36;{live.p99LatencyMs.toFixed(3)} | rdbOk=&#36;{live.rdbOk} | aofOk=&#36;{live.aofOk}&#96;);
  console.log(&#96;hits=&#36;{live.keyspaceHits} | misses=&#36;{live.keyspaceMisses} | blocked=&#36;{live.blockedClients} | streamLag=&#36;{live.streamLag} | streamPending=&#36;{live.streamPending}&#96;);

  const prevHealthy = { memRatio: 0.42, clientRatio: 0.12, p99LatencyMs: 0.8, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 4 };
  const currHealthy = { ...prevHealthy, evictedKeys: 50 };
  const healthyAlerts = evaluateEightAlerts(prevHealthy, currHealthy, { memHigh: 0, connHigh: 0, replDown: 0, latHigh: 0, workersZero: 0 });

  const prevInc = { memRatio: 0.78, clientRatio: 0.55, p99LatencyMs: 18, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 0 };
  const currInc = { memRatio: 0.82, clientRatio: 0.60, p99LatencyMs: 22, rejectedConnections: 3, evictedKeys: 55, rdbOk: false, aofOk: true, masterLinkUp: false, blockedClients: 0 };
  const incAlerts = evaluateEightAlerts(prevInc, currInc, { memHigh: 12, connHigh: 20, replDown: 2, latHigh: 7, workersZero: 6 });

  console.log('=== [TASK 4] EIGHT ACTIONABLE ALERTS ===');
  console.log(&#96;Healthy with old evicted=50 (delta=0): firing=&#36;{healthyAlerts.length}&#96;);
  console.log(&#96;Multi-fault incident: firing=&#36;{incAlerts.length}/8 | hasRunbooks=&#36;{incAlerts.every((a) =&gt; a.runbook &amp;&amp; a.runbook !== 'none')}&#96;);
  console.log(&#96;Fired names: &#36;{incAlerts.map((a) =&gt; a.alert).join(', ')}&#96;);

  const audit = auditAlertConfig([
    'RedisMemoryHigh', 'RedisHitRateLow', 'RedisEvictingKeys', 'RedisFragmentationHigh',
    'RedisConnectionsHigh', 'RedisHighOps', 'RedisKeyCountChanged', 'RedisLatencyHigh',
  ]);
  console.log('=== [TASK 4] DELETE 4 NOISY ALERTS ===');
  console.log(&#96;Keep (&#36;{audit.keep.length}): &#36;{audit.keep.join(', ')}&#96;);
  console.log(&#96;Delete (&#36;{audit.remove.length}): &#36;{audit.remove.join(', ')}&#96;);

  const obs = createAppMetricsObserver();
  for (let i = 0; i &lt; 25; i++) obs.recordCache('room-list', false, 280);
  obs.recordWorkerHeartbeat(125, 190);
  const appFindings = obs.detectAppIncidents();
  console.log('=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===');
  console.log(&#96;Redis server alerts: &#36;{healthyAlerts.length} | App incidents caught: &#36;{appFindings.join(', ') || 'none'}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 4] LIVE 12-METRIC COLLECTOR ===
memRatio=0.1249 | clientRatio=0.0001 | p99Ms=0.074 | rdbOk=true | aofOk=true
hits=3 | misses=1 | blocked=0 | streamLag=3 | streamPending=2
=== [TASK 4] EIGHT ACTIONABLE ALERTS ===
Healthy with old evicted=50 (delta=0): firing=0
Multi-fault incident: firing=8/8 | hasRunbooks=true
Fired names: RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisRejectingConnections, RedisPersistenceFailing, RedisReplicationBroken, RedisLatencyHigh, RedisWorkersGone
=== [TASK 4] DELETE 4 NOISY ALERTS ===
Keep (4): RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisLatencyHigh
Delete (4): RedisHitRateLow, RedisFragmentationHigh, RedisHighOps, RedisKeyCountChanged
=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===
Redis server alerts: 0 | App incidents caught: app_cache_stampede, app_worker_stalled</div>

  <p><strong>5. Task 5 complete solution (<code>chay/rd-lab-12/giai/05-ten-rules.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/05-ten-rules.mjs
// Lời giải Nhiệm vụ 5 (Bài 12.5): Dịch vụ rút gọn URL LabFlow tuân thủ 10 luật sống sót,
// bộ kiểm toán 10 luật và kiểm tra tương thích Redis 7.4+ / Valkey lúc chạy.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19105;
const SECRET = 'LabFlowProdSecret256BitsForChapter12Lab';

function addJitter(baseTtlSec, ratio = 0.15) {
  return baseTtlSec + Math.floor(Math.random() * Math.max(1, Math.floor(baseTtlSec * ratio)));
}

async function createShortUrl(redis, code, targetUrl, baseTtlSec = 3600) {
  const ttl = addJitter(baseTtlSec, 0.15);
  const ok = await redis.set(&#96;labflow:url:&#36;{code}&#96;, targetUrl, 'EX', ttl, 'NX');
  return { created: ok === 'OK', ttl: await redis.ttl(&#96;labflow:url:&#36;{code}&#96;) };
}

async function recordRedirect(redis, code, visitorId, day) {
  const uvKey = &#96;labflow:uv:&#36;{code}:&#36;{day}&#96;;
  const statsKey = &#96;labflow:stats:&#36;{code}&#96;;
  const topKey = &#96;labflow:top:&#36;{day}&#96;;
  await redis.pfadd(uvKey, visitorId);
  await redis.expire(uvKey, 86400);
  await redis.hincrby(statsKey, 'clicks', 1);
  await redis.call('HEXPIRE', statsKey, '86400', 'FIELDS', '1', 'clicks');
  await redis.xadd('labflow:events', 'MAXLEN', '~', '100', '*', 'code', code, 'visitor', visitorId);
  await redis.zincrby(topKey, 1, code);
  await redis.zremrangebyrank(topKey, 0, -101);
  await redis.expire(topKey, 86400);
}

async function updateTargetUrl(redis, dbMap, code, newUrl) {
  dbMap.set(code, newUrl);
  await redis.del(&#96;labflow:url:&#36;{code}&#96;);
}

function auditTenRules(state) {
  const violations = [];
  if (state.noTtlKeys &gt; 0) violations.push('rule1_missing_ttl');
  if (state.sawKeysCommand) violations.push('rule2_on_command_keys');
  if (state.streamLen &gt; state.streamCap) violations.push('rule7_unbounded_collection');
  const ratio = state.maxmemoryMB / state.hostRamMB;
  if (ratio &gt; 0.7) violations.push('rule8_maxmemory_above_70pct_no_fork_headroom');
  if (!state.hasAuth) violations.push('rule9_no_auth');
  return { passed: violations.length === 0, violations };
}

async function checkEngineCompatibility(redis) {
  const serverRaw = await redis.info('server');
  let version = 'unknown';
  for (const line of serverRaw.split('&#92;n')) {
    const t = line.trim();
    if (t.startsWith('redis_version:')) version = t.split(':')[1];
  }
  const hexpireInfo = await redis.call('COMMAND', 'INFO', 'hexpire');
  const supportsHexpire = Array.isArray(hexpireInfo) &amp;&amp; hexpireInfo[0] !== null;
  return { version, supportsHexpire };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'volatile-lru', '--requirepass', SECRET]);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, password: SECRET, connectionName: 'ten-rules-lab' });
  const fakeDb = new Map([['lab12', 'https://cuongthai.com/courses/redis']]);

  const jitters = Array.from({ length: 10 }, () =&gt; addJitter(3600, 0.15));
  const uniqueJitters = new Set(jitters).size;

  const first = await createShortUrl(redis, 'lab12', 'https://cuongthai.com/courses/redis', 3600);
  const dup = await createShortUrl(redis, 'lab12', 'https://evil.example', 3600);

  for (let i = 1; i &lt;= 12; i++) await recordRedirect(redis, 'lab12', &#96;sv-&#36;{i % 8}&#96;, '2026-12-07');
  const uv = await redis.pfcount('labflow:uv:lab12:2026-12-07');
  const clicks = await redis.hget('labflow:stats:lab12', 'clicks');
  const fieldTtl = await redis.call('HTTL', 'labflow:stats:lab12', 'FIELDS', '1', 'clicks');
  const topScore = await redis.zscore('labflow:top:2026-12-07', 'lab12');
  const streamLen = await redis.xlen('labflow:events');

  await updateTargetUrl(redis, fakeDb, 'lab12', 'https://cuongthai.com/courses/redis?v=2');
  const cacheAfterUpdate = await redis.get('labflow:url:lab12');

  const compat = await checkEngineCompatibility(redis);
  const badAudit = auditTenRules({ noTtlKeys: 40, sawKeysCommand: true, streamLen: 500000, streamCap: 1000, maxmemoryMB: 5600, hostRamMB: 6144, hasAuth: false });
  const goodAudit = auditTenRules({ noTtlKeys: 0, sawKeysCommand: false, streamLen: streamLen, streamCap: 1000, maxmemoryMB: 4096, hostRamMB: 6144, hasAuth: true });

  console.log('=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===');
  console.log(&#96;Jitter unique values (of 10): &#36;{uniqueJitters} | first.created=&#36;{first.created} | first.ttl&gt;0=&#36;{first.ttl &gt; 0} | dup.created=&#36;{dup.created}&#96;);
  console.log(&#96;HLL uv=&#36;{uv} | hash clicks=&#36;{clicks} | HEXPIRE HTTL&gt;0=&#36;{Array.isArray(fieldTtl) &amp;&amp; fieldTtl[0] &gt; 0} | zset score=&#36;{topScore} | streamLen=&#36;{streamLen}&#96;);
  console.log(&#96;After updateTargetUrl: db=&#36;{fakeDb.get('lab12')} | cacheDeleted=&#36;{cacheAfterUpdate === null}&#96;);

  console.log('=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===');
  console.log(&#96;Bad  setup: passed=&#36;{badAudit.passed} | violations=&#36;{badAudit.violations.join(',')}&#96;);
  console.log(&#96;Good setup: passed=&#36;{goodAudit.passed} | violations=&#36;{goodAudit.violations.join(',') || 'none'}&#96;);
  console.log(&#96;Engine check: version=&#36;{compat.version} | supportsHexpire=&#36;{compat.supportsHexpire}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===
Jitter unique values (of 10): 10 | first.created=true | first.ttl&gt;0=true | dup.created=false
HLL uv=8 | hash clicks=12 | HEXPIRE HTTL&gt;0=true | zset score=12 | streamLen=12
After updateTargetUrl: db=https://cuongthai.com/courses/redis?v=2 | cacheDeleted=true
=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===
Bad  setup: passed=false | violations=rule1_missing_ttl,rule2_on_command_keys,rule7_unbounded_collection,rule8_maxmemory_above_70pct_no_fork_headroom,rule9_no_auth
Good setup: passed=true | violations=none
Engine check: version=8.2.2 | supportsHexpire=true</div>

  <p><strong>6. Task 6 complete solution (<code>chay/rd-lab-12/giai/06-incident-drill.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/06-incident-drill.mjs
// Lời giải Nhiệm vụ 6 (Tổng hợp Chương 12): Đã vá đủ 5 lỗi ẩn -&gt; DRILL RESULT: 5/5 passed.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19106;

async function fixBug1SafeTriage(redis) {
  const slow = await redis.call('SLOWLOG', 'GET', '5');
  const [, batch] = await redis.scan('0', 'MATCH', 'labflow:sess:*', 'COUNT', '100');
  return { usedKeys: false, preservedSlowlog: slow.length &gt; 0, sampledCount: batch.length };
}

function fixBug2CausalDiagnosis(snapshot) {
  const findings = [];
  if (snapshot.unboundedKeys) findings.push('unbounded_keys');
  if (snapshot.writeOom) findings.push('memory_wall');
  if (snapshot.streamPendingGrowing) findings.push('stalled_queue');
  if (snapshot.rejectedDelta &gt; 0) findings.push('connection_exhaustion');
  return findings;
}

async function fixBug3SafeToolkit(redis) {
  const useMonitor = false;
  await redis.config('SET', 'latency-monitor-threshold', '10');
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 20 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  return { useMonitor, latencyTracked: latest.length &gt; 0, eventName: latest[0]?.[0] ?? 'none' };
}

function fixBug4MonitoringPolicy() {
  return {
    memoryAlertThreshold: 0.75,
    evictedAlertUsesDelta: true,
    enabledAlerts: ['RedisMemoryHigh', 'RedisEvictingKeys', 'RedisConnectionsHigh', 'RedisRejectingConnections', 'RedisPersistenceFailing', 'RedisReplicationBroken', 'RedisLatencyHigh', 'RedisWorkersGone'],
    hasAppMetrics: true,
  };
}

async function fixBug5SurvivalRules(redis) {
  await redis.set('labflow:drill:cache', 'v1', 'EX', 300);
  for (let i = 0; i &lt; 30; i++) await redis.xadd('labflow:drill:stream', 'MAXLEN', '=', '10', '*', 'n', String(i));
  const hostRamMB = 6144;
  const plannedMaxmemoryMB = 3994; // ~65% của 6144 MB -&gt; chừa 35% cho fork
  return {
    keyTtl: await redis.ttl('labflow:drill:cache'),
    streamLen: await redis.xlen('labflow:drill:stream'),
    maxmemoryRatio: plannedMaxmemoryMB / hostRamMB,
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'drill-runner' });
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, '1', 'EX', 600);
  await pipe.exec();
  await redis.eval('local s=0 for i=1,50000 do s=s+i end return s', 0);

  const r1 = await fixBug1SafeTriage(redis);
  const c1 = !r1.usedKeys &amp;&amp; r1.preservedSlowlog &amp;&amp; r1.sampledCount &gt; 0;

  const r2 = fixBug2CausalDiagnosis({ unboundedKeys: true, writeOom: true, rejectedDelta: 45, streamPendingGrowing: true });
  const c2 = r2.length === 4 &amp;&amp; r2[0] === 'unbounded_keys' &amp;&amp; r2.includes('memory_wall') &amp;&amp; r2.includes('stalled_queue') &amp;&amp; r2[r2.length - 1] === 'connection_exhaustion';

  const r3 = await fixBug3SafeToolkit(redis);
  const c3 = !r3.useMonitor &amp;&amp; r3.latencyTracked &amp;&amp; r3.eventName === 'command';

  const r4 = fixBug4MonitoringPolicy();
  const noisy = ['RedisHitRateLow', 'RedisFragmentationHigh', 'RedisHighOps', 'RedisKeyCountChanged'];
  const c4 = r4.memoryAlertThreshold &lt;= 0.75 &amp;&amp; r4.evictedAlertUsesDelta &amp;&amp; !r4.enabledAlerts.some((a) =&gt; noisy.includes(a)) &amp;&amp; r4.hasAppMetrics;

  const r5 = await fixBug5SurvivalRules(redis);
  const c5 = r5.keyTtl &gt; 0 &amp;&amp; r5.streamLen &lt;= 15 &amp;&amp; r5.maxmemoryRatio &gt;= 0.6 &amp;&amp; r5.maxmemoryRatio &lt;= 0.7;

  const checks = [
    ['Check 1 (12.1 Safe triage, no KEYS/RESET)', c1],
    ['Check 2 (12.2 Multi-shape causal chain)', c2],
    ['Check 3 (12.3 LATENCY on, no MONITOR)', c3],
    ['Check 4 (12.4 75% + delta + no noisy + app)', c4],
    ['Check 5 (12.5 TTL + capped stream + 60-70% RAM)', c5],
  ];
  let pass = 0;
  console.log('=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===');
  for (const [label, ok] of checks) {
    if (ok) pass++;
    console.log(&#96;  [&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  }
  console.log(&#96;DRILL RESULT: &#36;{pass}/5 passed&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===
  [PASS] Check 1 (12.1 Safe triage, no KEYS/RESET)
  [PASS] Check 2 (12.2 Multi-shape causal chain)
  [PASS] Check 3 (12.3 LATENCY on, no MONITOR)
  [PASS] Check 4 (12.4 75% + delta + no noisy + app)
  [PASS] Check 5 (12.5 TTL + capped stream + 60-70% RAM)
DRILL RESULT: 5/5 passed</div>

  <p><strong>6B. Task 6 Part B live mystery diagnosis solution (<code>chay/rd-lab-12/giai/06b-live-diagnosis.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/06b-live-diagnosis.mjs
// Lời giải Nhiệm vụ 6 Phần B: Chạy thật các lệnh redis-cli -p 19107 vào ca sự cố sống
// 06b-live-mystery.mjs, rút ra 4 hình dáng hỏng hóc + hành động xử lý tức thời &amp; vĩnh viễn.
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = '19107';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mysteryScript = path.resolve(__dirname, '../khoi-dau/06b-live-mystery.mjs');

function cli(...args) {
  return execFileSync('redis-cli', ['-p', PORT, ...args], { encoding: 'utf8' }).trim();
}

const child = spawn(process.execPath, [mysteryScript], {
  env: { ...process.env, HOLD_SEC: '20' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

try {
  // Đợi server sống in banner sẵn sàng
  await new Promise((resolve, reject) =&gt; {
    let out = '';
    child.stdout.on('data', (chunk) =&gt; {
      out += chunk.toString();
      if (out.includes('LIVE MYSTERY INCIDENT')) resolve();
    });
    child.on('exit', (code) =&gt; reject(new Error(&#96;Mystery server exited early (&#36;{code})&#96;)));
  });

  const infoMem = cli('INFO', 'memory').split('&#92;n').filter((l) =&gt; /^(used_memory_human|maxmemory_human|maxmemory_policy):/.test(l.trim())).map((l) =&gt; l.trim());
  const infoCli = cli('INFO', 'clients').split('&#92;n').filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l.trim())).map((l) =&gt; l.trim());
  const slowRaw = cli('SLOWLOG', 'GET', '5');
  const latRaw = cli('LATENCY', 'LATEST');
  const clientListRaw = cli('CLIENT', 'LIST');
  const xinfoRaw = cli('XINFO', 'GROUPS', 'labflow:emails');
  const writeProbe = cli('SET', 'triage:probe', '1', 'EX', '5');

  // Gom nhóm CLIENT LIST theo name=
  const counts = {};
  for (const line of clientListRaw.split('&#92;n')) {
    const m = line.match(/&#92;bname=(&#92;S*)/);
    if (!m) continue;
    const name = m[1] || '(unnamed)';
    counts[name] = (counts[name] ?? 0) + 1;
  }
  const topClients = Object.entries(counts).sort((a, b) =&gt; b[1] - a[1]).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(', ');

  // Trích tên sự kiện đầu tiên từ LATENCY LATEST
  const latLines = latRaw.split('&#92;n').map((l) =&gt; l.trim()).filter(Boolean);
  const latEvent = latLines[0] ?? 'none';

  // Trích pending &amp; lag từ XINFO GROUPS
  const xLines = xinfoRaw.split('&#92;n').map((l) =&gt; l.trim());
  const pendingVal = xLines[xLines.indexOf('pending') + 1] ?? '?';
  const lagVal = xLines[xLines.indexOf('lag') + 1] ?? '?';

  console.log('=== [TASK 6B] LIVE REDIS-CLI DIAGNOSTIC EVIDENCE (PORT 19107) ===');
  console.log(&#96;INFO memory  -&gt; &#36;{infoMem.join(' | ')}&#96;);
  console.log(&#96;INFO clients -&gt; &#36;{infoCli.join(' | ')}&#96;);
  console.log(&#96;Write probe  -&gt; &#36;{writeProbe}&#96;);
  console.log(&#96;SLOWLOG top  -&gt; contains keys=&#36;{slowRaw.includes('keys')} | contains eval=&#36;{slowRaw.includes('eval')} | client=billing-export:&#36;{slowRaw.includes('billing-export')}&#96;);
  console.log(&#96;LATENCY      -&gt; event=&#36;{latEvent}&#96;);
  console.log(&#96;CLIENT LIST  -&gt; &#36;{topClients}&#96;);
  console.log(&#96;XINFO GROUPS -&gt; group=senders | pending=&#36;{pendingVal} | lag=&#36;{lagVal}&#96;);

  console.log('=== [TASK 6B] DIAGNOSED SHAPES &amp; REMEDIATION ===');
  console.log('1. blocking_command  -&gt; Evidence: SLOWLOG (keys + eval by billing-export) &amp; LATENCY (command) | Now: stop/kill billing-export | Permanent: replace KEYS with SCAN and bound Lua');
  console.log('2. memory_wall       -&gt; Evidence: used_memory near maxmemory (3M, noeviction) &amp; SET -&gt; OOM | Now: run --memkeys then UNLINK labflow:tmp:dump:* | Permanent: require EX TTL on every temp key');
  console.log('3. connection_leak   -&gt; Evidence: CLIENT LIST shows 12+ (unnamed) sockets | Now: CLIENT KILL leaked sockets &amp; restart leaking app | Permanent: share singleton ioredis pool + set connectionName');
  console.log('4. stalled_queue     -&gt; Evidence: blocked_clients=0 while labflow:emails has pending=3, lag=2 | Now: restart email-worker &amp; run XAUTOCLAIM + XACK | Permanent: add worker heartbeat/pending alerts');
} finally {
  child.kill('SIGTERM');
  await new Promise((r) =&gt; child.once('exit', r));
}</code></pre>
  <div class="out">=== [TASK 6B] LIVE REDIS-CLI DIAGNOSTIC EVIDENCE (PORT 19107) ===
INFO memory  -&gt; used_memory_human:2.95M | maxmemory_human:3.00M | maxmemory_policy:noeviction
INFO clients -&gt; connected_clients:15 | maxclients:32 | blocked_clients:0
Write probe  -&gt; OOM command not allowed when used memory &gt; 'maxmemory'.
SLOWLOG top  -&gt; contains keys=true | contains eval=true | client=billing-export:true
LATENCY      -&gt; event=command
CLIENT LIST  -&gt; (unnamed)=13, labflow-api=2
XINFO GROUPS -&gt; group=senders | pending=3 | lag=2
=== [TASK 6B] DIAGNOSED SHAPES &amp; REMEDIATION ===
1. blocking_command  -&gt; Evidence: SLOWLOG (keys + eval by billing-export) &amp; LATENCY (command) | Now: stop/kill billing-export | Permanent: replace KEYS with SCAN and bound Lua
2. memory_wall       -&gt; Evidence: used_memory near maxmemory (3M, noeviction) &amp; SET -&gt; OOM | Now: run --memkeys then UNLINK labflow:tmp:dump:* | Permanent: require EX TTL on every temp key
3. connection_leak   -&gt; Evidence: CLIENT LIST shows 12+ (unnamed) sockets | Now: CLIENT KILL leaked sockets &amp; restart leaking app | Permanent: share singleton ioredis pool + set connectionName
4. stalled_queue     -&gt; Evidence: blocked_clients=0 while labflow:emails has pending=3, lag=2 | Now: restart email-worker &amp; run XAUTOCLAIM + XACK | Permanent: add worker heartbeat/pending alerts</div>

  <p><strong>Why each key design decision matters:</strong> (1) Running all triage commands before touching restart preserves <code>SLOWLOG</code>, <code>LATENCY</code>, and <code>rejected_connections</code> so root causes do not recur next week; (2) separating the 4 Redis shapes from the 3 green-Redis app shapes prevents wasting hours tuning Redis when the real bug is stampede, stale cache, or dead workers; (3) two-snapshot <code>INFO commandstats</code> diffing gives exact per-command cost without <code>MONITOR</code>'s ~50% throughput hit or secret leakage; (4) delta-based alerts (<code>increase &gt; 0</code>) with <code>for:</code> windows and runbooks eliminate alert fatigue; and (5) probing <code>COMMAND INFO hexpire</code> at startup catches managed Redis/Valkey version mismatches before production traffic hits.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Build a real CLI triage script for your own VPS (Lesson 12.1 &amp; 12.3):</strong> Write a standalone Node or Bash script <code>triage-redis.mjs</code> that connects to a target Redis URL via <code>REDIS_URL</code>, runs the full triage block plus a 5-second <code>INFO commandstats</code> diff, saves a timestamped JSON forensic bundle to <code>/tmp/redis-triage-&lt;ts&gt;.json</code>, and prints a one-screen incident summary without running any blocking or mutating commands. <strong>Done when:</strong> Running it against a local test Redis produces the JSON report in &lt;6 seconds and zero <code>KEYS</code>/<code>MONITOR</code>/<code>FLUSHALL</code> calls appear in <code>INFO commandstats</code>.</li>
  <li><strong>Simulate a fork-stall &amp; verify <code>--intrinsic-latency</code> on your own machine (Lesson 12.2 &amp; 12.3):</strong> On a local Redis instance loaded with 100 MB of keys, set <code>latency-monitor-threshold 1</code>, trigger <code>BGSAVE</code> while writing continuously, then inspect <code>LATENCY LATEST</code>, <code>INFO stats | grep latest_fork_usec</code>, and <code>INFO persistence | grep rdb_last_cow_size</code>; also run <code>redis-cli --intrinsic-latency 10</code> directly on that host to measure your OS scheduling floor. <strong>Done when:</strong> You record both your host's intrinsic latency floor (microseconds) and the real <code>fork</code> event / <code>rdb_last_cow_size</code> bytes from your machine.</li>
  <li><strong>Wire Prometheus-style alert tests &amp; runbook links (Lesson 12.4):</strong> Extend <code>04-monitoring.mjs</code> to emit valid Prometheus <code>rules.yml</code> for all eight alerts (with <code>for:</code> clauses and <code>annotations.runbook_url</code>) and write a unit test proving that a 3-minute transient memory spike at 80% does <em>not</em> wake on-call while a sustained 11-minute spike at 78% <em>does</em>. <strong>Done when:</strong> Your test suite passes both the transient-suppression case and the sustained-firing case.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this maps on the job:</strong> This entire lab maps straight onto backend on-call rotations, incident post-mortems, Grafana/Prometheus alert reviews, and pre-production readiness audits at software companies (including Node.js/Express and Spring Boot teams on VPS or Kubernetes).</p>
<ol>
  <li><strong>Interview Q1: "Production alerts say 'Redis is slow' at 2 AM. What do you do in the first five minutes — and would you restart Redis right away?"</strong><br><em>Model answer:</em> Never restart first — restarting wipes <code>SLOWLOG</code>, <code>LATENCY</code>, <code>CLIENT LIST</code>, and <code>INFO</code> counters, risks losing data, and triggers a full <code>-LOADING</code> AOF replay outage. Instead, run one read-only triage block answering four questions in order: (1) alive? (<code>PING</code>, <code>INFO persistence</code> <code>loading:</code>); (2) busy? (<code>--latency</code>, <code>SLOWLOG GET</code>, <code>instantaneous_ops_per_sec</code> — high latency + low ops means a single blocking <code>O(N)</code> command); (3) full? (<code>used_memory</code> vs <code>maxmemory</code>, <code>evicted_keys</code>, write error text <code>OOM</code>/<code>MISCONF</code>/<code>NOREPLICAS</code>); (4) connectable? (<code>connected_clients</code> vs <code>maxclients</code>, <code>rejected_connections</code>, <code>blocked_clients</code>). Record every anomaly before acting so you trace the full causal chain.</li>
  <li><strong>Interview Q2: "All Redis metrics look green — sub-millisecond latency, plenty of RAM — yet our PostgreSQL CPU spikes every 5 minutes and background emails stopped sending. Could Redis still be involved?"</strong><br><em>Model answer:</em> Yes — three of the seven classic Redis failure shapes show all-green server metrics because the fault is in how the application uses Redis: a <em>cache stampede</em> (hot key expires every 5 minutes and hundreds of requests hit Postgres at once — fixed with jitter, singleflight lock, or stale-while-revalidate), <em>silent stale cache</em>, or a <em>stalled queue</em> (workers died, so Stream <code>XINFO GROUPS</code> shows rising <code>lag</code>/<code>pending</code> or List queue shows <code>blocked_clients:0</code> — fixed with worker restart + <code>XAUTOCLAIM</code> sweeper). You catch these by instrumenting application-side per-cache miss/DB latency metrics and worker heartbeats.</li>
  <li><strong>Interview Q3: "Why shouldn't you run <code>redis-cli MONITOR</code> on a busy production server, and how do you inspect live command traffic safely instead?"</strong><br><em>Model answer:</em> <code>MONITOR</code> forces Redis's single thread to format and stream every command from every client — cutting throughput by roughly 50%, inflating the client output buffer counted against <code>maxmemory</code>, and printing sensitive keys/values like session tokens in plaintext. The safe alternative is taking two snapshots of <code>INFO commandstats</code> 10 seconds apart and diffing <code>calls</code> and <code>usec</code> per command — virtually zero overhead, zero payload exposure, and exact per-command latency cost.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Triage block</span><span class="v">A single safe paste of <code>PING</code>, <code>--latency</code>, <code>INFO</code> sections, and <code>SLOWLOG GET</code> run before taking any remedial action.</span></div>
  <div class="kv"><span class="k">Causal chain</span><span class="v">The linked sequence from root cause (e.g. unbounded keys) to the loud final symptom (e.g. rejected connections).</span></div>
  <div class="kv"><span class="k">--memkeys vs --bigkeys</span><span class="v"><code>SCAN</code>-based scanners ranking largest keys by actual byte footprint vs element count — two different questions.</span></div>
  <div class="kv"><span class="k">INFO commandstats diff</span><span class="v">Comparing two <code>INFO commandstats</code> snapshots to see exact command calls and microseconds without <code>MONITOR</code>'s cost or secret leaks.</span></div>
  <div class="kv"><span class="k">latency-monitor-threshold</span><span class="v">Millisecond cutoff (default <code>0</code> = off) that must be enabled for <code>LATENCY LATEST</code> and <code>LATENCY DOCTOR</code> to record spikes by event type.</span></div>
  <div class="kv"><span class="k">Alert fatigue</span><span class="v">When noisy non-actionable alerts (like <code>RedisHitRateLow</code> or <code>RedisHighOps</code>) train engineers to ignore real pages.</span></div>
  <div class="kv"><span class="k">Application metrics</span><span class="v">Per-cache hit/miss counts, miss DB latency, and worker heartbeat/oldest-unacked age — the only way to see green-Redis failures.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Always triage before restarting:</strong> one 20-second triage block answers all four questions, exposes multiple independent faults at once, and preserves forensic evidence that a restart destroys.</li>
  <li><strong>Diagnose by numbers, not guesses:</strong> high latency + low ops = blocking command; spikes + empty slowlog = <code>fork</code>; monotonic clients + rejected &gt; 0 = leak; OOM writes + working reads = memory wall; green Redis + burning DB or idle queue = stampede / stale cache / dead workers.</li>
  <li><strong>Use safe built-ins and skip <code>MONITOR</code>:</strong> turn on <code>latency-monitor-threshold</code> today, pair <code>--memkeys</code> with <code>OBJECT ENCODING</code>, use <code>COMMAND GETKEYS</code> on unfamiliar commands, and diff <code>INFO commandstats</code> instead of running <code>MONITOR</code>.</li>
  <li><strong>Alert for action, not noise:</strong> watch 12 paired metrics, page on 8 rate/headroom rules (75% RAM, <code>increase &gt; 0</code>, <code>for:</code> windows + runbooks), delete the 4 noisy alarms, and add application-side metrics.</li>
  <li><strong>Live by the 10 survival rules:</strong> TTL + jitter on every key, cap every collection at write time, keep <code>maxmemory</code> at 60–70% of host RAM for <code>fork</code>, and probe post-7.2 commands like <code>HEXPIRE</code> when choosing between Redis and Valkey.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Redis Commands Reference</span><span class="lc-sub">Full reference for INFO, SLOWLOG, LATENCY, MEMORY USAGE/DOCTOR, OBJECT ENCODING, COMMAND INFO/GETKEYS, and XAUTOCLAIM.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types Guide</span><span class="lc-sub">Review encodings, Streams, HyperLogLog, Sorted Sets, and Hashes behind the 10 survival rules.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">ioredis Documentation</span><span class="lc-sub">Node.js client API for connectionName, enableReadyCheck, pipelines, custom .call() commands, and graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Reference for node:net, child_process.execFileSync, and timers used in diagnostic scripts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Lab thực hành · Chẩn đoán sự cố, Giám sát &amp; 10 luật sống sót</span>
<h2>Chẩn đoán sự cố Redis 2 giờ sáng cho LabFlow: khối phân loại 5 phút, 7 hình dáng hỏng hóc, bộ công cụ an toàn và 8 cảnh báo</h2>
<p class="lead">Tự tay diễn tập sáu tình huống ứng cứu sự cố và giám sát trên Redis thật cùng <code>ioredis</code>: chạy trọn khối phân loại 5 phút trước khi đụng vào khởi động lại, nhận diện đủ bảy hình dáng hỏng hóc và xếp chuỗi nhân quả, làm chủ <code>LATENCY</code> / <code>--memkeys</code> / <code>OBJECT ENCODING</code> / <code>COMMAND GETKEYS</code> đồng thời thay <code>MONITOR</code> bằng so sánh hai ảnh chụp <code>INFO commandstats</code>, thu thập 12 chỉ số + 8 cảnh báo theo hiệu tăng + xoá 4 cảnh báo nhiễu + gắn đo đạc phía ứng dụng, kiểm toán 10 luật sống sót kèm kiểm tra tương thích Redis 7.4+/Valkey, và vá năm lỗi ẩn trong bài diễn tập 2 giờ sáng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> tới <a href="/courses/redis/learn?lessonSlug=rd-lab-11">Lab 11</a>, lúc này là <strong>2 giờ 15 sáng</strong> ngay trước buổi trình diễn <strong>LabFlow</strong> (nền tảng đặt phòng lab, thu dữ liệu IoT, hàng đợi việc nền và phân tích của đồ án SWP391 chạy trên hạ tầng Cloudflare &rarr; nginx &rarr; Docker Compose trên một VPS 6 GB RAM giống hệt <code>cuongthai.com</code>). Hệ thống trực ca (on-call) réo lên với đúng một dòng mơ hồ kinh điển: <em>"LabFlow chậm lắm, vài bạn bấm đặt phòng bị lỗi!"</em></p>
<p>Hãy nhớ một bài học vận hành thật từng xảy ra trên chính <code>cuongthai.com</code>: một lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi nhầm thành "model hỏng" cho tới khi có người kiểm tra xem gì đang chạy chồng và phát hiện một phép đo khác đang tạo tải. Đúng nguyên tắc đó cho mọi sự cố Redis: <strong>đừng phán đoán từ triệu chứng đầu tiên nhìn thấy, và tuyệt đối đừng bấm khởi động lại trước khi thu thập bằng chứng</strong>. Tech lead giao cho bạn sáu bài diễn tập Chương 12 trên Redis thật trước khi chạm vào máy chủ production:</p>
<ul>
  <li><strong>Phân loại 5 phút mà không phá huỷ bằng chứng:</strong> Chạy trọn khối lệnh phân loại (triage block — <code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code>, phép thử ghi phân loại lỗi) trên một sự cố ba lớp đang sống, rồi chứng minh tận mắt vì sao khởi động lại trước sẽ xoá sạch <code>SLOWLOG</code> và các bộ đếm <code>INFO</code> (<a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Bài 12.1</a>).</li>
  <li><strong>Bảy hình dáng hỏng hóc &amp; chuỗi nhân quả (causal chain):</strong> Gom nhóm <code>CLIENT LIST</code> để tóm chỗ rò kết nối vô danh, cứu hàng đợi Stream đang kẹt bằng <code>XAUTOCLAIM</code>, phân biệt đủ bảy hình dáng (bốn lỗi từ Redis + ba lỗi ứng dụng khi mọi chỉ số Redis đều xanh), và sắp xếp một sự cố nhiều phát hiện theo đúng chiều từ nguyên nhân gốc tới triệu chứng ồn ào cuối cùng (<a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Bài 12.2</a>).</li>
  <li><strong>Bộ công cụ chẩn đoán an toàn có sẵn:</strong> Bật <code>latency-monitor-threshold</code> để <code>LATENCY LATEST</code> và <code>LATENCY DOCTOR</code> thực sự ghi nhận đợt vọt, đối chiếu <code>--bigkeys</code> (số phần tử) với <code>--memkeys</code> (số byte) cùng <code>OBJECT ENCODING</code>, đọc lệnh lạ có cờ <code>movablekeys</code> bằng <code>COMMAND INFO</code> / <code>COMMAND GETKEYS</code>, và thay <code>MONITOR</code> nguy hiểm bằng phép so sánh hai ảnh chụp <code>INFO commandstats</code> không lộ bí mật (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Bài 12.3</a>).</li>
  <li><strong>12 chỉ số, 8 cảnh báo, xoá 4 cảnh báo nhiễu &amp; chỉ số ứng dụng:</strong> Thu thập 12 chỉ số cốt lõi theo cặp, đánh giá 8 cảnh báo đáng đánh thức bằng hiệu tăng (<code>delta &gt; 0</code>) và cửa sổ <code>for:</code> kèm sổ tay xử lý (runbook), xoá 4 cảnh báo nhiễu gây mệt mỏi cảnh báo (alert fatigue), và gắn bộ đo phía ứng dụng để tóm những sự cố mà chỉ số Redis hiện màu xanh (<a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Bài 12.4</a>).</li>
  <li><strong>10 luật sống sót &amp; kiểm tra Redis/Valkey:</strong> Gia cố một mô-đun rút gọn URL của LabFlow (<code>SET NX EX</code> có rắc nhiễu TTL — jitter, HyperLogLog, <code>HEXPIRE</code>, Stream &amp; Sorted Set chặn trần ngay lúc ghi, ghi DB trước rồi <code>DEL</code> cache), kiểm toán theo 10 luật gồm khoảng trống RAM 60–70% cho <code>fork</code>, và dò hỗ trợ <code>HEXPIRE</code> lúc chạy để sẵn sàng chọn giữa Redis 7.4+ và Valkey (<a href="/courses/redis/learn?lessonSlug=rd-12-5-ket-khoa">Bài 12.5</a>).</li>
  <li><strong>Diễn tập sự cố 2 giờ sáng (0/5 &rarr; 5/5) + ca chẩn đoán sống:</strong> Soi và vá năm lỗi ẩn phủ trọn Bài 12.1–12.5 trong script ứng cứu sự cố của LabFlow, sau đó tự dựng một máy chủ Redis đang gặp sự cố không báo trước và tự chẩn đoán bằng <code>redis-cli</code>.</li>
</ul>

<div class="note-ct">
  <p><strong>Liên tưởng đời thường cho Chương 12:</strong></p>
  <ul>
    <li><strong>Khối phân loại so với bấm khởi động lại trước</strong> = y tá phòng cấp cứu đo đủ mạch, huyết áp, thân nhiệt trong một lượt trước khi kê thuốc. Bấm khởi động lại ngay lúc đầu chẳng khác nào rút phích màn hình theo dõi nhịp tim rồi xé luôn bệnh án trước khi bác sĩ kịp đọc.</li>
    <li><strong><code>--bigkeys</code> so với <code>--memkeys</code></strong> = đếm số hộp trong tủ lạnh (<code>--bigkeys</code>: 600 gói tương ớt bé xíu) khác hẳn cân nặng thật đang chiếm chỗ (<code>--memkeys</code>: 5 nồi thịt kho nặng cả chục ký).</li>
    <li><strong>Cảnh báo nhiễu</strong> = chuông báo cháy kêu inh ỏi mỗi lần bạn chiên trứng — chỉ một tuần sau cả nhà sẽ tháo pin chuông và ngủ ngon lành đúng lúc cháy thật.</li>
    <li><strong>Chỉ số máy chủ so với chỉ số ứng dụng</strong> = đồng hồ điện ngoài cổng vẫn quay êm đèn xanh (Redis khoẻ), trong khi bếp đang trào nồi vì quá tải (giẫm đạp DB, cache ôi, worker chết).</li>
  </ul>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Phân loại 5 phút</span><span class="lz-d">4 câu hỏi, tóm mọi phát hiện, OOM/MISCONF/NOREPLICAS, bẫy restart</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">7 hình dáng &amp; chuỗi</span><span class="lz-d">Gom CLIENT LIST, cứu bằng XAUTOCLAIM, 7 hình dáng, xếp gốc &rarr; ngọn</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Bộ công cụ an toàn</span><span class="lz-d">LATENCY DOCTOR, --bigkeys vs --memkeys, COMMAND GETKEYS, so commandstats</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">12 chỉ số &amp; 8 cảnh báo</span><span class="lz-d">Cảnh báo theo delta + for:, xoá 4 cảnh báo nhiễu, gắn đo ứng dụng</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">10 luật &amp; Valkey</span><span class="lz-d">Jitter, HLL, HEXPIRE, chặn trần Stream/ZSet, DB rồi DEL, kiểm RAM fork</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Bắt lỗi &amp; CLI sống</span><span class="lz-d">Vá 5 lỗi ẩn (5/5) + tự chẩn đoán Redis sự cố sống bằng redis-cli</span></div>
</div>

<p><strong>Thời lượng dự kiến:</strong> 85–115 phút. Lab này luyện trọn vẹn cả năm bài của Chương 12: <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">12.1 Năm phút đầu của một sự cố Redis</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">12.2 Bảy hình dáng hỏng hóc</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">12.3 Bộ công cụ chẩn đoán</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">12.4 Giám sát: bảng điều khiển và tám cảnh báo</a>, và <a href="/courses/redis/learn?lessonSlug=rd-12-5-ket-khoa">12.5 Bạn đã biết những gì, và đi tiếp về đâu</a> (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Vận hành Redis production</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 Cache-aside phản chủ</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 BullMQ Queue và Worker</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 Một cảnh báo là lời hứa đánh thức ai đó</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Observability 11.1 Năm phút đầu tiên</a>, và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-3-cache">Debugging 8.3 Trạng thái cũ &amp; cache</a>).</p>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li><strong>Tôi chạy được khối phân loại 5 phút mà không xoá mất bằng chứng:</strong> gom <code>PING</code>, <code>INFO</code>, <code>SLOWLOG GET</code> và phép thử ghi trong một lượt, rút ra đủ mọi phát hiện độc lập, phân loại đúng <code>OOM</code> / <code>MISCONF</code> / <code>NOREPLICAS</code>, và giải thích rõ vì sao khởi động lại trước là sai lầm.</li>
  <li><strong>Tôi phân biệt được đủ 7 hình dáng hỏng hóc và lần ra chuỗi nhân quả:</strong> tách 4 lỗi phía Redis khỏi 3 lỗi ứng dụng (chỉ số Redis xanh), gom nhóm <code>CLIENT LIST</code> theo tên kết nối, cứu việc Stream kẹt bằng <code>XAUTOCLAIM</code>, và xếp chuỗi nhân quả từ gốc tới triệu chứng ồn ào cuối cùng.</li>
  <li><strong>Tôi dùng thành thạo bộ công cụ có sẵn thay cho <code>MONITOR</code>:</strong> bật <code>latency-monitor-threshold</code> cho <code>LATENCY LATEST</code> / <code>DOCTOR</code>, chọn <code>--memkeys</code> + <code>MEMORY USAGE</code> + <code>OBJECT ENCODING</code> thay vì tin <code>--bigkeys</code> khi săn RAM, soi lệnh <code>movablekeys</code> bằng <code>COMMAND GETKEYS</code>, và lấy hiệu hai ảnh chụp <code>INFO commandstats</code> mà không rò giá trị bí mật.</li>
  <li><strong>Tôi thiết kế được giám sát ít nhiễu kèm chỉ số phía ứng dụng:</strong> thu thập 12 chỉ số cốt lõi, viết 8 luật cảnh báo theo hiệu tăng và cửa sổ <code>for:</code> có sổ tay xử lý, xoá 4 cảnh báo nhiễu, và gắn bộ đếm trượt cache + nhịp tim worker ngay trong ứng dụng Node.js.</li>
  <li><strong>Tôi áp dụng và kiểm toán được 10 luật sống sót cùng kiểm tra Redis/Valkey:</strong> cài TTL + jitter, chặn trần tập hợp ngay lúc ghi, ghi DB trước rồi <code>DEL</code> cache, tính trần <code>maxmemory</code> 60–70% RAM cho <code>fork</code>, và dò lệnh <code>HEXPIRE</code> lúc chạy bằng <code>COMMAND INFO</code>.</li>
</ul>

<div class="callout ok">
  <p><strong>Đạt khi (cả lab):</strong></p>
  <ul>
    <li>Chạy cả sáu script khởi đầu trước khi sửa đều tái hiện đúng điểm mù và lỗi (gồm <code>FINDINGS (0): none</code>, <code>Shapes matched: 0/7</code>, <code>events=0</code> ở LATENCY, báo giả trên bộ đếm cũ <code>evictedKeys=50</code>, thiếu TTL/jitter/xoá cache, và <code>DRILL RESULT: 0/5 passed</code>).</li>
    <li>Hoàn thiện đủ các mục <code>TODO</code> / <code>BUG</code> giúp cả sáu script đạt trọn các điều kiện ổn định: <code>FINDINGS (3)</code> + <code>slowlog_len=0</code> sau restart, <code>Shapes matched: 7/7</code> + <code>pending=0</code> sau <code>XAUTOCLAIM</code>, <code>events=1</code> + <code>True byte culprit=labflow:hash:few-huge</code> + <code>Top cost cmd=hgetall</code> với <code>leakedSecretInDiff=false</code>, <code>p99Ms &gt; 0</code> + <code>firing=0</code> trên máy khoẻ có bộ đếm cũ + <code>firing=8/8</code> khi sự cố + <code>Delete (4)</code> + bắt đủ 2 lỗi ứng dụng, <code>Good setup: passed=true</code> + <code>supportsHexpire=true</code>, <code>DRILL RESULT: 5/5 passed</code>, và tự gọi đúng cả 4 hình dáng hỏng hóc qua <code>redis-cli</code> ở Nhiệm vụ 6 Phần B.</li>
  </ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu (bắt buộc có <code>redis-server</code> cục bộ):</strong> Node.js 22+ (chạy thẳng <code>.mjs</code>; nếu bạn tự viết thêm tệp <code>.ts</code> trên Node 22 bản cũ hơn 22.18 thì thêm cờ <code>--experimental-strip-types</code>) và <strong>Redis 7.4+ cài trực tiếp trên máy</strong> sao cho cả <code>redis-server</code> lẫn <code>redis-cli</code> đều nằm trên <code>PATH</code> cùng môi trường shell với Node.js. Mọi script trong lab đều tự khởi chạy tiến trình <code>redis-server</code> tạm với các cờ riêng (<code>--maxmemory</code>, <code>--maxclients</code>, <code>--slowlog-log-slower-than</code>, <code>--latency-monitor-threshold</code>), và Nhiệm vụ 3 gọi trực tiếp <code>redis-cli --bigkeys</code> / <code>--memkeys</code>; do đó một container Docker mở cổng <code>6379</code> chỉ dùng để gõ thử các lệnh CLI rời chứ không thay thế được <code>redis-server</code> cục bộ cho các script tự động:</p>
<ul>
  <li><strong>macOS:</strong> <code>brew install redis</code> (cài đủ cả <code>redis-server</code> và <code>redis-cli</code> bản 7.4+/8.x).</li>
  <li><strong>Linux (Ubuntu/Debian):</strong> cài Redis 7.4+ từ kho APT chính thức của Redis (<code>redis-server</code> + <code>redis-tools</code>) để có sẵn <code>INFO latencystats</code> (Nhiệm vụ 4) và <code>HEXPIRE</code> (Nhiệm vụ 5).</li>
  <li><strong>Windows:</strong> Redis không có bản <code>redis-server</code> chạy gốc trên Windows. Hãy chạy trọn bộ lab này <strong>bên trong WSL2 (Ubuntu)</strong> — cài Node.js 22+ và Redis 7.4+ (<code>redis-server</code> + <code>redis-cli</code>) ngay trong WSL2, rồi chạy toàn bộ lệnh của lab trong terminal Ubuntu WSL2 (<strong>không</strong> dùng PowerShell hay Git Bash trên Windows gốc).</li>
</ul>
<p>Mọi output thật trong bài được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — số micro-giây, tổng số byte và <code>redis_version</code> trên máy bạn sẽ khác.</p>
<p><strong>Ghi chú cổng và cách ly:</strong> Mọi script trong lab này tự bật một <code>redis-server</code> tạm riêng trên <code>127.0.0.1</code> ở dải cổng <code>19101–19107</code> và tự tắt sạch trong <code>finally</code>, nên hoàn toàn không đụng tới Redis cổng <code>6379</code> chính của bạn. Khi gõ lệnh <code>redis-cli</code> trực tiếp trên Redis cổng mặc định <code>6379</code> của máy mình, bạn chỉ cần bỏ cờ <code>-p &lt;cổng&gt;</code>.</p>

<pre><code class="language-bash"># Kiểm tra phiên bản Redis và Node trước khi bắt đầu
redis-server --version
redis-cli --version
node -v</code></pre>

<p><strong>Dựng trọn bộ khởi đầu ngay trên máy bạn:</strong> Sao chép và chạy đúng một khối lệnh bên dưới trong terminal macOS/Linux/WSL2 để tạo <code>package.json</code>, cài <code>ioredis</code>, tạo tệp hỗ trợ <code>cong-cu/redis-tam.mjs</code> và ghi đủ bảy tệp khởi đầu vào <code>chay/rd-lab-12/khoi-dau/</code>:</p>

<pre><code class="language-bash"># Dựng trọn bộ khởi đầu Lab 12 trên máy bạn (chạy 1 lần trong terminal macOS/Linux/WSL2)
mkdir -p lab-redis-ch12/cong-cu lab-redis-ch12/chay/rd-lab-12/khoi-dau &amp;&amp; cd lab-redis-ch12

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-redis-ch12",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "^5.4.0"
  }
}
EOF
npm install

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
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/01-triage.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/01-triage.mjs
// Nhiệm vụ 1 (Bài 12.1): Chạy khối phân loại 5 phút TRƯỚC khi đụng vào restart,
// gọi tên đủ mọi phát hiện độc lập, phân loại lỗi ghi (OOM/MISCONF/NOREPLICAS),
// và chứng minh vì sao restart trước sẽ xoá sạch bằng chứng.
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19101;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

// Tạo sự cố 3 lớp giống 2 giờ sáng trên LabFlow
async function seedIncident(port) {
  const seeder = new Redis({ host: '127.0.0.1', port, connectionName: 'seeder' });
  const pipe = seeder.pipeline();
  for (let i = 0; i &lt; 2000; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, 'ok', 'EX', 3600);
  await pipe.exec();

  // Nhồi dữ liệu không TTL tới khi chạm trần maxmemory (3 MB, noeviction)
  const chunk = 'B'.repeat(32768);
  for (let i = 0; i &lt; 120; i++) {
    try { await seeder.set(&#96;labflow:leak:blob:&#36;{i}&#96;, chunk); }
    catch { break; }
  }
  await seeder.quit();

  // Một client mang tên report-cron chạy KEYS O(N) làm dính SLOWLOG
  const rogue = new Redis({ host: '127.0.0.1', port, connectionName: 'report-cron' });
  await rogue.eval('local s=0 for i=1,80000 do s=s+i end return s', 0);
  await rogue.keys('labflow:sess:*');

  // Mở kết nối rò gần sát maxclients=32 và đẩy thêm 4 kết nối bị từ chối
  const leaked = [];
  for (let i = 0; i &lt; 26; i++) {
    const c = new Redis({ host: '127.0.0.1', port, lazyConnect: false, enableReadyCheck: false, maxRetriesPerRequest: 1 });
    c.on('error', () =&gt; {});
    leaked.push(c);
  }
  await sleep(150);

  const rejectedSockets = [];
  for (let i = 0; i &lt; 10; i++) {
    const s = net.connect(port, '127.0.0.1');
    s.on('error', () =&gt; {});
    rejectedSockets.push(s);
  }
  await sleep(150);

  return {
    async cleanup() {
      for (const s of rejectedSockets) s.destroy();
      for (const c of leaked) c.disconnect();
      rogue.disconnect();
    },
  };
}

// TODO 1: Chạy đủ khối phân loại 4 câu hỏi từ Bài 12.1 (KHÔNG chạy KEYS, FLUSHALL hay MONITOR):
// - PING -&gt; alive
// - INFO clients -&gt; connectedClients, blockedClients, maxclients
// - INFO memory -&gt; usedMemory, maxmemory, policy, fragRatio
// - INFO stats -&gt; opsPerSec, rejectedConnections, evictedKeys, keyspaceMisses
// - INFO persistence -&gt; rdbOk, aofOk, loading
// - INFO replication -&gt; role, connectedSlaves
// - SLOWLOG GET 5 -&gt; mảng [{ id, durationUsec, cmd, clientName }]
// - Thử ghi SET triage:probe 1 và bắt lỗi (nếu có) -&gt; writeProbeError
async function runTriageBlock(client) {
  const pong = await client.ping();
  return {
    alive: pong === 'PONG',
    loading: 0,
    connectedClients: 0,
    blockedClients: 0,
    maxclients: 0,
    usedMemory: 0,
    maxmemory: 0,
    policy: 'unknown',
    fragRatio: 0,
    opsPerSec: 0,
    rejectedConnections: 0,
    evictedKeys: 0,
    rdbOk: false,
    aofOk: false,
    role: 'unknown',
    slowlog: [],
    writeProbeError: null,
  };
}

// TODO 2: Phân loại thông báo lỗi khi ghi thất bại (Bài 12.1):
// Trả về 'OOM' | 'MISCONF' | 'NOREPLICAS' | 'OTHER'
function classifyWriteError(errMsg) {
  void errMsg;
  return 'OTHER';
}

// TODO 3: Đọc toàn bộ khối phân loại và trả về TẤT CẢ các phát hiện độc lập (không dừng ở cái đầu tiên!):
// - Nếu slowlog có lệnh chứa 'KEYS' hoặc 'EVAL' -&gt; thêm 'blocking_command'
// - Nếu writeProbeError là OOM hoặc (maxmemory &gt; 0 &amp;&amp; usedMemory / maxmemory &gt;= 0.85) -&gt; thêm 'memory_wall_oom'
// - Nếu rejectedConnections &gt; 0 hoặc (maxclients &gt; 0 &amp;&amp; connectedClients / maxclients &gt;= 0.75) -&gt; thêm 'connection_exhaustion'
function analyzeTriage(t) {
  void t;
  return [];
}

let srv = await batRedisTam(PORT, [
  '--maxmemory', '3mb',
  '--maxmemory-policy', 'noeviction',
  '--maxclients', '32',
  '--slowlog-log-slower-than', '100',
  '--latency-monitor-threshold', '1',
]);

let incident = null;
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'oncall-triage' });
  incident = await seedIncident(PORT);

  const triage = await runTriageBlock(admin);
  const findings = analyzeTriage(triage);
  const readStillWorks = await admin.get('labflow:sess:0');

  console.log('=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===');
  console.log(&#96;Q1 alive=&#36;{triage.alive} | loading=&#36;{triage.loading} | role=&#36;{triage.role}&#96;);
  console.log(&#96;Q2 slowlog_count=&#36;{triage.slowlog.length} | top_cmd=&#36;{triage.slowlog[0]?.cmd ?? 'none'} | top_client=&#36;{triage.slowlog[0]?.clientName ?? 'none'}&#96;);
  console.log(&#96;Q3 mem_ratio=&#36;{triage.maxmemory ? (triage.usedMemory / triage.maxmemory).toFixed(2) : '0.00'} | policy=&#36;{triage.policy} | evicted=&#36;{triage.evictedKeys} | write_err=&#36;{classifyWriteError(triage.writeProbeError ?? '')} | read_sess0=&#36;{readStillWorks}&#96;);
  console.log(&#96;Q4 clients=&#36;{triage.connectedClients}/&#36;{triage.maxclients} | rejected=&#36;{triage.rejectedConnections} | rdbOk=&#36;{triage.rdbOk} | aofOk=&#36;{triage.aofOk}&#96;);
  console.log(&#96;FINDINGS (&#36;{findings.length}): &#36;{findings.join(', ') || 'none'}&#96;);

  console.log('=== [TASK 1] WRITE ERROR CLASSIFIER ===');
  const samples = [
    "OOM command not allowed when used memory &gt; 'maxmemory'.",
    'MISCONF Redis is configured to save RDB snapshots, but it is currently unable to persist to disk.',
    'NOREPLICAS Not enough good replicas to write.',
  ];
  for (const s of samples) console.log(&#96;  &#36;{classifyWriteError(s)} &lt;- &#36;{s.slice(0, 42)}&#96;);

  // Chứng minh bẫy "khởi động lại trước": mất sạch SLOWLOG và bộ đếm INFO
  const slowBefore = (await admin.call('SLOWLOG', 'LEN'));
  const statsBefore = parseInfo(await admin.info('stats'));
  await incident.cleanup();
  incident = null;
  await admin.quit();
  admin = null;

  await srv.tat();
  srv = await batRedisTam(PORT, ['--maxmemory', '3mb', '--maxmemory-policy', 'noeviction', '--maxclients', '32', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '1']);
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'after-restart', enableReadyCheck: false });
  const slowAfter = await admin.call('SLOWLOG', 'LEN');
  const statsAfter = parseInfo(await admin.info('stats'));

  console.log('=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===');
  console.log(&#96;Before restart: slowlog_len=&#36;{slowBefore} | rejected_connections=&#36;{statsBefore.rejected_connections}&#96;);
  console.log(&#96;After  restart: slowlog_len=&#36;{slowAfter} | rejected_connections=&#36;{statsAfter.rejected_connections}  &lt;-- EVIDENCE WIPED!&#96;);
} finally {
  if (incident) await incident.cleanup();
  if (admin) admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs
// Nhiệm vụ 2 (Bài 12.2): Phân biệt 7 hình dáng hỏng hóc trên Redis thật,
// gom nhóm CLIENT LIST tìm chỗ rò, đòi lại việc kẹt bằng XAUTOCLAIM,
// và xếp chuỗi nhân quả từ nguyên nhân gốc tới triệu chứng ồn ào cuối cùng.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19102;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// TODO 1: Gom nhóm đầu ra CLIENT LIST theo tên kết nối (trường name=...).
// Nếu name rỗng thì gán là '(unnamed)'. Trả về mảng [{ name, count }] sắp xếp giảm dần theo count.
function groupClientsByName(clientListRaw) {
  void clientListRaw;
  return [];
}

// TODO 2: Nhận diện đủ 7 hình dáng hỏng hóc (Bài 12.2) từ ảnh chụp chỉ số:
// 'blocking_command' | 'memory_wall' | 'connection_leak' | 'fork_stall' |
// 'cache_stampede' | 'silent_stale_cache' | 'stalled_queue'
// Trả về { shape, isRedisFault, immediateAction, permanentFix }
function classifyFailureShape(snap) {
  void snap;
  return { shape: 'unknown', isRedisFault: true, immediateAction: 'todo', permanentFix: 'todo' };
}

// TODO 3: Sắp xếp danh sách phát hiện hỗn hợp theo đúng chuỗi nhân quả (từ gốc -&gt; ngọn):
// Thứ tự gốc -&gt; ngọn: unbounded_keys -&gt; memory_wall -&gt; eviction_spike -&gt; cache_stampede -&gt; connection_exhaustion
function traceCausalChain(findings) {
  // Lỗi cố ý trong khung khởi đầu: chỉ lấy phát hiện ồn ào cuối cùng!
  return findings.slice(-1);
}

// TODO 4: Khôi phục hàng đợi Stream đang kẹt (Shape 7):
// Dùng XAUTOCLAIM trên streamKey, groupName, consumer mới 'worker-rescue', minIdleMs = 50, start = '0-0'
// rồi XACK từng ID đã đòi lại được. Trả về số mục đã cứu và đã ACK.
async function rescueStalledStream(redis, streamKey, groupName) {
  void redis; void streamKey; void groupName;
  return 0;
}

const srv = await batRedisTam(PORT, ['--maxmemory', '4mb', '--maxmemory-policy', 'noeviction', '--slowlog-log-slower-than', '100']);
const leaked = [];
const named = [];
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'triage-admin' });

  // Hình dáng 3: tạo 6 kết nối rò không tên + 2 kết nối có tên labflow-api
  for (let i = 0; i &lt; 6; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT });
    await c.ping();
    leaked.push(c);
  }
  for (let i = 0; i &lt; 2; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
    await c.ping();
    named.push(c);
  }
  const clientListRaw = await admin.call('CLIENT', 'LIST');
  const groups = groupClientsByName(clientListRaw);

  console.log('=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===');
  for (const g of groups) console.log(&#96;  &#36;{g.name}: &#36;{g.count}&#96;);

  // Hình dáng 7: Stream có consumer chết để lại 2 việc pending + 2 việc lag (Redis INFO vẫn xanh!)
  const STREAM = 'labflow:jobs';
  const GROUP = 'workers';
  await admin.xgroup('CREATE', STREAM, GROUP, '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 4; i++) await admin.xadd(STREAM, '*', 'job', &#96;booking-&#36;{i}&#96;);
  // worker-dead đọc 2 việc rồi "chết" không XACK
  await admin.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 2, 'STREAMS', STREAM, '&gt;');
  await sleep(80);

  const beforeInfo = await admin.xinfo('GROUPS', STREAM);
  const toObj = (arr) =&gt; { const o = {}; for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1]; return o; };
  const gBefore = toObj(beforeInfo[0]);
  const rescued = await rescueStalledStream(admin, STREAM, GROUP);
  const gAfter = toObj((await admin.xinfo('GROUPS', STREAM))[0]);

  console.log('=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===');
  console.log(&#96;Before rescue: pending=&#36;{gBefore.pending} | lag=&#36;{gBefore.lag}&#96;);
  console.log(&#96;After  rescue: rescued=&#36;{rescued} | pending=&#36;{gAfter.pending} | lag=&#36;{gAfter.lag}&#96;);

  // Kiểm tra bộ phân loại đủ 7 hình dáng
  const cases = [
    { name: 'Case 1', latencyMs: 320, opsDrop: true, slowlogHit: true },
    { name: 'Case 2', writeErr: 'OOM', readOk: true, memRatio: 0.99 },
    { name: 'Case 3', clientsRatio: 0.98, rejectedDelta: 120, monotonicGrowth: true },
    { name: 'Case 4', latencyMs: 1800, slowlogHit: false, forkUsec: 1841204, thpEnabled: 'always' },
    { name: 'Case 5', redisGreen: true, dbSpikeOnTtlPeriod: true },
    { name: 'Case 6', redisGreen: true, cacheDiffersFromDb: true },
    { name: 'Case 7', redisGreen: true, streamPendingGrowing: true, blockedClientsZero: true },
  ];
  console.log('=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===');
  let matched = 0;
  const expected = ['blocking_command', 'memory_wall', 'connection_leak', 'fork_stall', 'cache_stampede', 'silent_stale_cache', 'stalled_queue'];
  cases.forEach((c, idx) =&gt; {
    const r = classifyFailureShape(c);
    if (r.shape === expected[idx]) matched++;
    console.log(&#96;  &#36;{c.name}: shape=&#36;{r.shape} | redisFault=&#36;{r.isRedisFault} | now=&#36;{r.immediateAction}&#96;);
  });
  console.log(&#96;Shapes matched: &#36;{matched}/7&#96;);

  const chain = traceCausalChain(['connection_exhaustion', 'eviction_spike', 'unbounded_keys', 'cache_stampede', 'memory_wall']);
  console.log('=== [TASK 2] CAUSAL CHAIN ORDER ===');
  console.log(&#96;Root -&gt; Symptom: &#36;{chain.join(' -&gt; ')}&#96;);
} finally {
  for (const c of leaked) c.disconnect();
  for (const c of named) c.disconnect();
  if (admin) admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/03-toolkit.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/03-toolkit.mjs
// Nhiệm vụ 3 (Bài 12.3): Dùng đúng bộ công cụ chẩn đoán có sẵn trong Redis —
// LATENCY (threshold/LATEST/DOCTOR), --bigkeys vs --memkeys + OBJECT ENCODING,
// COMMAND INFO / GETKEYS, và thay MONITOR bằng so sánh 2 ảnh chụp INFO commandstats.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19103;

// TODO 1: Bật latency-monitor-threshold = 10 ms, tạo một lệnh Lua chậm ~25 ms,
// rồi đọc LATENCY LATEST và LATENCY DOCTOR (dòng đầu). Trả về { eventsCount, eventName, doctorHasCommand }.
async function runLatencyCheck(redis) {
  // Lỗi cố ý: chưa bật latency-monitor-threshold (đang là 0) nên LATENCY LATEST trống rỗng!
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 25 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  return { eventsCount: latest.length, eventName: latest[0]?.[0] ?? 'none', doctorHasCommand: false };
}

// TODO 2: Đo OBJECT ENCODING và MEMORY USAGE &lt;key&gt; SAMPLES 0 cho cả 3 hash,
// trả về mảng [{ key, encoding, bytes }] và chỉ ra khoá ăn nhiều byte nhất.
async function inspectHashes(redis, keys) {
  void redis;
  return keys.map((k) =&gt; ({ key: k, encoding: 'unknown', bytes: 0 }));
}

// TODO 3: Dùng COMMAND INFO georadius để kiểm tra cờ 'denyoom' và 'movablekeys',
// và dùng COMMAND GETKEYS EVAL "return 1" 2 labflow:a labflow:b arg1 để lấy danh sách khoá.
async function inspectUnknownCommands(redis) {
  void redis;
  return { hasDenyOom: false, hasMovableKeys: false, evalKeys: [] };
}

// TODO 4: Thay MONITOR bằng hàm diffCommandStats(beforeRaw, afterRaw):
// Đọc 2 ảnh chụp INFO commandstats, tính hiệu deltaCalls và deltaUsec cho từng lệnh,
// chỉ giữ các lệnh có deltaCalls &gt; 0, trả về mảng [{ cmd, deltaCalls, deltaUsec, avgUsec }] giảm dần theo deltaUsec.
function diffCommandStats(beforeRaw, afterRaw) {
  void beforeRaw; void afterRaw;
  return [];
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'allkeys-lru', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'toolkit-lab' });

  // Nạp 3 hash để đối chiếu --bigkeys (số phần tử) với --memkeys (số byte)
  await redis.hset('labflow:hash:compact', 'room', 'A101', 'status', 'open', 'seats', '30');
  const manyFields = [];
  for (let i = 0; i &lt; 600; i++) manyFields.push(&#96;f&#36;{i}&#96;, '1');
  await redis.hset('labflow:hash:many-small', ...manyFields);
  const bigVal = 'X'.repeat(40000);
  await redis.hset('labflow:hash:few-huge', 'blob1', bigVal, 'blob2', bigVal, 'blob3', bigVal, 'blob4', bigVal, 'blob5', bigVal);

  // Chứng minh OBJECT FREQ báo lỗi trên chính sách LRU (cần LFU)
  let freqErr = 'none';
  try { await redis.call('OBJECT', 'FREQ', 'labflow:hash:compact'); }
  catch (e) { freqErr = e.message; }
  const idle = await redis.call('OBJECT', 'IDLETIME', 'labflow:hash:compact');

  // Chạy thật redis-cli --bigkeys và --memkeys
  const bigOut = execFileSync('redis-cli', ['-p', String(PORT), '--bigkeys'], { encoding: 'utf8' });
  const memOut = execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' });
  const bigHashLine = bigOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';
  const memHashLine = memOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';

  const lat = await runLatencyCheck(redis);
  const hashStats = await inspectHashes(redis, ['labflow:hash:compact', 'labflow:hash:many-small', 'labflow:hash:few-huge']);
  const topByteKey = [...hashStats].sort((a, b) =&gt; b.bytes - a.bytes)[0]?.key ?? 'none';
  const cmdInfo = await inspectUnknownCommands(redis);

  // So sánh 2 ảnh chụp INFO commandstats (an toàn thay cho MONITOR)
  const beforeStats = await redis.info('commandstats');
  await redis.set('labflow:sess:secret', 'jwt-token-do-not-leak-991', 'EX', 60);
  for (let i = 0; i &lt; 15; i++) await redis.get('labflow:sess:secret');
  for (let i = 0; i &lt; 3; i++) await redis.hgetall('labflow:hash:many-small');
  const afterStats = await redis.info('commandstats');
  const diffs = diffCommandStats(beforeStats, afterStats);

  console.log('=== [TASK 3] LATENCY FAMILY ===');
  console.log(&#96;events=&#36;{lat.eventsCount} | event=&#36;{lat.eventName} | doctorHasCommand=&#36;{lat.doctorHasCommand}&#96;);

  console.log('=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===');
  console.log(&#96;--bigkeys: &#36;{bigHashLine}&#96;);
  console.log(&#96;--memkeys: &#36;{memHashLine}&#96;);
  for (const h of hashStats) console.log(&#96;  &#36;{h.key} -&gt; encoding=&#36;{h.encoding} | bytes=&#36;{h.bytes}&#96;);
  console.log(&#96;True byte culprit=&#36;{topByteKey} | OBJECT IDLETIME&gt;=0=&#36;{idle &gt;= 0} | OBJECT FREQ on LRU=&#36;{freqErr.split(',')[0]}&#96;);

  console.log('=== [TASK 3] COMMAND INTROSPECTION ===');
  console.log(&#96;georadius denyoom=&#36;{cmdInfo.hasDenyOom} | movablekeys=&#36;{cmdInfo.hasMovableKeys} | EVAL keys=&#36;{cmdInfo.evalKeys.join(',') || 'none'}&#96;);

  console.log('=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===');
  for (const d of diffs.slice(0, 4)) console.log(&#96;  &#36;{d.cmd}: +&#36;{d.deltaCalls} calls | +&#36;{d.deltaUsec} usec | avg=&#36;{d.avgUsec.toFixed(1)} usec&#96;);
  console.log(&#96;Top cost cmd=&#36;{diffs[0]?.cmd ?? 'none'} | leakedSecretInDiff=&#36;{JSON.stringify(diffs).includes('jwt-token')}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/04-monitoring.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/04-monitoring.mjs
// Nhiệm vụ 4 (Bài 12.4): Thu thập 12 chỉ số cốt lõi từ Redis thật,
// viết 8 luật cảnh báo đáng đánh thức (kèm mệnh đề for: và sổ tay runbook),
// xoá 4 cảnh báo nhiễu, và gắn chỉ số ứng dụng để bắt 2 sự cố "chỉ số Redis xanh".
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19104;

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

// TODO 1: Thu thập đủ 12 chỉ số cốt lõi (Bài 12.4) từ INFO + INFO latencystats + XINFO GROUPS:
// - Đọc INFO memory, clients, stats, persistence, replication, latencystats (có từ Redis 7.0+) và XINFO GROUPS
// - Tính p99LatencyMs bằng cách lấy giá trị p99 lớn nhất (µs) trong các dòng latency_percentiles_usec_* của INFO latencystats rồi chia 1000 để ra ms
//   (ở production, redis_exporter xuất đúng trường này thành redis_latency_percentiles_usec{quantile="0.99"})
// Trả về object chứa: memRatio, clientRatio, p99LatencyMs, opsPerSec, rejectedConnections,
// evictedKeys, keyspaceHits, keyspaceMisses, rdbOk, aofOk, latestForkUsec, rdbLastCowSize,
// masterLinkUp, blockedClients, streamLag, streamPending, fragRatio
async function collectTwelveMetrics(redis, streamKey, groupName) {
  void redis; void streamKey; void groupName;
  return {
    memRatio: 0, clientRatio: 0, p99LatencyMs: -1, opsPerSec: 0,
    rejectedConnections: 0, evictedKeys: 0, keyspaceHits: 0, keyspaceMisses: 0,
    rdbOk: false, aofOk: false, latestForkUsec: 0, rdbLastCowSize: 0,
    masterLinkUp: false, blockedClients: -1, streamLag: -1, streamPending: -1, fragRatio: 0,
  };
}

// TODO 2: Đánh giá 8 cảnh báo (Bài 12.4) theo mức bão hoà (75%/50%), hiệu tăng (delta &gt; 0, KHÔNG dùng tổng cộng dồn),
// cửa sổ for: (durationsMin) và trả về mảng [{ alert, runbook }]:
// - RedisMemoryHigh: curr.memRatio &gt; 0.75 &amp;&amp; dur.memHigh &gt;= 10
// - RedisEvictingKeys: (curr.evictedKeys - prev.evictedKeys) &gt; 0
// - RedisConnectionsHigh: curr.clientRatio &gt; 0.5 &amp;&amp; dur.connHigh &gt;= 15
// - RedisRejectingConnections: (curr.rejectedConnections - prev.rejectedConnections) &gt; 0
// - RedisPersistenceFailing: !curr.rdbOk || !curr.aofOk
// - RedisReplicationBroken: curr.masterLinkUp === false &amp;&amp; dur.replDown &gt;= 1
// - RedisLatencyHigh: curr.p99LatencyMs &gt; 10 &amp;&amp; dur.latHigh &gt;= 5
// - RedisWorkersGone: curr.blockedClients === 0 &amp;&amp; dur.workersZero &gt;= 5
function evaluateEightAlerts(prev, curr, dur) {
  // Lỗi cố ý trong khung khởi đầu: báo động theo tổng cộng dồn cũ evictedKeys &gt; 0!
  void prev; void dur;
  const alerts = [];
  if (curr.evictedKeys &gt; 0) alerts.push({ alert: 'RedisEvictingKeys', runbook: 'none' });
  return alerts;
}

// TODO 3: Kiểm toán danh sách cảnh báo — trong 8 tên đưa vào (4 cảnh báo thật + 4 nhiễu),
// giữ 4 cảnh báo thật trong keep và chuyển 4 cảnh báo nhiễu sau sang remove:
// RedisHitRateLow, RedisFragmentationHigh, RedisHighOps, RedisKeyCountChanged
function auditAlertConfig(alertNames) {
  return { keep: alertNames, remove: [] };
}

// TODO 4: Gắn đo đạc phía ứng dụng (Bài 12.4) để bắt sự cố khi Redis INFO vẫn xanh:
// - recordCache(cacheName, hit, dbMs): đếm hits, misses, maxDbMs theo từng tên cache
// - recordWorkerHeartbeat(ageSec, oldestUnackedSec)
// - detectAppIncidents(): trả về mảng các cảnh báo phía ứng dụng:
//   + 'app_cache_stampede' nếu bất kỳ cache nào có misses &gt;= 20 &amp;&amp; maxDbMs &gt;= 200
//   + 'app_worker_stalled' nếu heartbeatAgeSec &gt;= 60 || oldestUnackedSec &gt;= 60
//   (Lưu ý: các ngưỡng 20 / 200 ms / 60 s là ngưỡng do đội tự đặt cho dữ liệu giả lập trong lab này,
//    không phải hằng số cố định từ Bài 12.4; ở production mỗi đội chọn theo SLO và chu kỳ heartbeat riêng.)
function createAppMetricsObserver() {
  return {
    recordCache(cacheName, hit, dbMs = 0) { void cacheName; void hit; void dbMs; },
    recordWorkerHeartbeat(ageSec, oldestUnackedSec) { void ageSec; void oldestUnackedSec; },
    detectAppIncidents() { return []; },
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '8mb', '--maxmemory-policy', 'allkeys-lru']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'monitor-lab' });
  await redis.set('labflow:room:A101', 'open', 'EX', 300);
  await redis.get('labflow:room:A101');
  await redis.get('labflow:room:MISSING');

  // Dựng Stream có 2 mục pending và 3 mục lag
  await redis.xgroup('CREATE', 'labflow:notify', 'mailers', '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 5; i++) await redis.xadd('labflow:notify', '*', 'msg', &#96;alert-&#36;{i}&#96;);
  await redis.xreadgroup('GROUP', 'mailers', 'mailer-1', 'COUNT', 2, 'STREAMS', 'labflow:notify', '&gt;');

  const live = await collectTwelveMetrics(redis, 'labflow:notify', 'mailers');
  console.log('=== [TASK 4] LIVE 12-METRIC COLLECTOR ===');
  console.log(&#96;memRatio=&#36;{live.memRatio.toFixed(4)} | clientRatio=&#36;{live.clientRatio.toFixed(4)} | p99Ms=&#36;{live.p99LatencyMs.toFixed(3)} | rdbOk=&#36;{live.rdbOk} | aofOk=&#36;{live.aofOk}&#96;);
  console.log(&#96;hits=&#36;{live.keyspaceHits} | misses=&#36;{live.keyspaceMisses} | blocked=&#36;{live.blockedClients} | streamLag=&#36;{live.streamLag} | streamPending=&#36;{live.streamPending}&#96;);

  // Trường hợp A: Máy khoẻ mạnh nhưng từng có evictedKeys=50 từ tuần trước (delta=0!) -&gt; KHÔNG được nổ cảnh báo
  const prevHealthy = { memRatio: 0.42, clientRatio: 0.12, p99LatencyMs: 0.8, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 4 };
  const currHealthy = { ...prevHealthy, evictedKeys: 50 };
  const healthyAlerts = evaluateEightAlerts(prevHealthy, currHealthy, { memHigh: 0, connHigh: 0, replDown: 0, latHigh: 0, workersZero: 0 });

  // Trường hợp B: Sự cố thật (bộ nhớ 82% suốt 12 phút, evicted tăng +5, kết nối 60% suốt 20 phút, worker=0 suốt 6 phút)
  const prevInc = { memRatio: 0.78, clientRatio: 0.55, p99LatencyMs: 18, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 0 };
  const currInc = { memRatio: 0.82, clientRatio: 0.60, p99LatencyMs: 22, rejectedConnections: 3, evictedKeys: 55, rdbOk: false, aofOk: true, masterLinkUp: false, blockedClients: 0 };
  const incAlerts = evaluateEightAlerts(prevInc, currInc, { memHigh: 12, connHigh: 20, replDown: 2, latHigh: 7, workersZero: 6 });

  console.log('=== [TASK 4] EIGHT ACTIONABLE ALERTS ===');
  console.log(&#96;Healthy with old evicted=50 (delta=0): firing=&#36;{healthyAlerts.length}&#96;);
  console.log(&#96;Multi-fault incident: firing=&#36;{incAlerts.length}/8 | hasRunbooks=&#36;{incAlerts.every((a) =&gt; a.runbook &amp;&amp; a.runbook !== 'none')}&#96;);
  console.log(&#96;Fired names: &#36;{incAlerts.map((a) =&gt; a.alert).join(', ')}&#96;);

  const audit = auditAlertConfig([
    'RedisMemoryHigh', 'RedisHitRateLow', 'RedisEvictingKeys', 'RedisFragmentationHigh',
    'RedisConnectionsHigh', 'RedisHighOps', 'RedisKeyCountChanged', 'RedisLatencyHigh',
  ]);
  console.log('=== [TASK 4] DELETE 4 NOISY ALERTS ===');
  console.log(&#96;Keep (&#36;{audit.keep.length}): &#36;{audit.keep.join(', ')}&#96;);
  console.log(&#96;Delete (&#36;{audit.remove.length}): &#36;{audit.remove.join(', ')}&#96;);

  // Giả lập sự cố "chỉ số Redis xanh": stampede trên cache room-list + worker chết im
  const obs = createAppMetricsObserver();
  for (let i = 0; i &lt; 25; i++) obs.recordCache('room-list', false, 280);
  obs.recordWorkerHeartbeat(125, 190);
  const appFindings = obs.detectAppIncidents();
  console.log('=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===');
  console.log(&#96;Redis server alerts: &#36;{healthyAlerts.length} | App incidents caught: &#36;{appFindings.join(', ') || 'none'}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/05-ten-rules.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/05-ten-rules.mjs
// Nhiệm vụ 5 (Bài 12.5): Áp dụng 10 luật sống sót trên dịch vụ rút gọn URL LabFlow
// (TTL + jitter, HyperLogLog, HEXPIRE, Stream/ZSet có trần, ghi DB trước rồi DEL),
// kiểm toán 10 luật và kiểm tra tương thích Redis 7.4+ / Valkey lúc chạy.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19105;
const SECRET = 'LabFlowProdSecret256BitsForChapter12Lab';

// TODO 1 (Luật 1 &amp; 5): Rắc nhiễu TTL (jitter) từ baseTtlSec đến baseTtlSec * (1 + ratio)
// và tạo mã rút gọn nguyên tử bằng SET labflow:url:&lt;code&gt; &lt;targetUrl&gt; NX EX &lt;ttl&gt;.
// Trả về { created: boolean, ttl: number }.
function addJitter(baseTtlSec, ratio = 0.15) {
  void ratio;
  return baseTtlSec; // Lỗi cố ý: chưa rắc nhiễu!
}

async function createShortUrl(redis, code, targetUrl, baseTtlSec = 3600) {
  // Lỗi cố ý: SET không có NX và không có EX -&gt; mất chống trùng và sống vĩnh viễn!
  await redis.set(&#96;labflow:url:&#36;{code}&#96;, targetUrl);
  return { created: true, ttl: await redis.ttl(&#96;labflow:url:&#36;{code}&#96;) };
}

// TODO 2 (Luật 3 &amp; 7): Ghi nhận lượt chuyển hướng dùng đúng cấu trúc và chặn trần ngay lúc ghi:
// - PFADD labflow:uv:&lt;code&gt;:&lt;day&gt; &lt;visitorId&gt; + EXPIRE 86400
// - HINCRBY labflow:stats:&lt;code&gt; clicks 1 + HEXPIRE labflow:stats:&lt;code&gt; 86400 FIELDS 1 clicks
// - XADD labflow:events MAXLEN ~ 100 * code &lt;code&gt; visitor &lt;visitorId&gt;
// - ZINCRBY labflow:top:&lt;day&gt; 1 &lt;code&gt; + ZREMRANGEBYRANK labflow:top:&lt;day&gt; 0 -101
async function recordRedirect(redis, code, visitorId, day) {
  void visitorId; void day;
  await redis.xadd('labflow:events', '*', 'code', code); // Lỗi cố ý: Stream không trần!
}

// TODO 3 (Luật 4): Cập nhật đích của mã rút gọn theo đúng thứ tự:
// Ghi dbMap trước, rồi XOÁ (DEL) khoá cache labflow:url:&lt;code&gt; (KHÔNG ghi đè cache trước DB!).
async function updateTargetUrl(redis, dbMap, code, newUrl) {
  await redis.set(&#96;labflow:url:&#36;{code}&#96;, newUrl); // Lỗi cố ý: ghi cache trước, lại còn xoá mất TTL!
  dbMap.set(code, newUrl);
}

// TODO 4 (Luật 1, 2, 7, 8, 9 &amp; kiểm tra Redis 7.4+/Valkey):
// - auditTenRules({ noTtlKeys, sawKeysCommand, streamLen, streamCap, maxmemoryMB, hostRamMB, hasAuth })
//   Trả về { passed: boolean, violations: string[] }
//   Luật 8: maxmemoryMB / hostRamMB phải nằm trong [0.5, 0.70] (chừa 30-40% RAM cho fork!).
// - checkEngineCompatibility(redis): đọc INFO server (redis_version) và COMMAND INFO hexpire
//   Trả về { version, supportsHexpire }.
function auditTenRules(state) {
  void state;
  return { passed: false, violations: ['audit_not_implemented'] };
}

async function checkEngineCompatibility(redis) {
  void redis;
  return { version: 'unknown', supportsHexpire: false };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'volatile-lru', '--requirepass', SECRET]);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, password: SECRET, connectionName: 'ten-rules-lab' });
  const fakeDb = new Map([['lab12', 'https://cuongthai.com/courses/redis']]);

  const jitters = Array.from({ length: 10 }, () =&gt; addJitter(3600, 0.15));
  const uniqueJitters = new Set(jitters).size;

  const first = await createShortUrl(redis, 'lab12', 'https://cuongthai.com/courses/redis', 3600);
  const dup = await createShortUrl(redis, 'lab12', 'https://evil.example', 3600);

  for (let i = 1; i &lt;= 12; i++) await recordRedirect(redis, 'lab12', &#96;sv-&#36;{i % 8}&#96;, '2026-12-07');
  const uv = await redis.pfcount('labflow:uv:lab12:2026-12-07');
  const clicks = await redis.hget('labflow:stats:lab12', 'clicks');
  const fieldTtl = await redis.call('HTTL', 'labflow:stats:lab12', 'FIELDS', '1', 'clicks');
  const topScore = await redis.zscore('labflow:top:2026-12-07', 'lab12');
  const streamLen = await redis.xlen('labflow:events');

  await updateTargetUrl(redis, fakeDb, 'lab12', 'https://cuongthai.com/courses/redis?v=2');
  const cacheAfterUpdate = await redis.get('labflow:url:lab12');

  const compat = await checkEngineCompatibility(redis);
  const badAudit = auditTenRules({ noTtlKeys: 40, sawKeysCommand: true, streamLen: 500000, streamCap: 1000, maxmemoryMB: 5600, hostRamMB: 6144, hasAuth: false });
  const goodAudit = auditTenRules({ noTtlKeys: 0, sawKeysCommand: false, streamLen: streamLen, streamCap: 1000, maxmemoryMB: 4096, hostRamMB: 6144, hasAuth: true });

  console.log('=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===');
  console.log(&#96;Jitter unique values (of 10): &#36;{uniqueJitters} | first.created=&#36;{first.created} | first.ttl&gt;0=&#36;{first.ttl &gt; 0} | dup.created=&#36;{dup.created}&#96;);
  console.log(&#96;HLL uv=&#36;{uv} | hash clicks=&#36;{clicks} | HEXPIRE HTTL&gt;0=&#36;{Array.isArray(fieldTtl) &amp;&amp; fieldTtl[0] &gt; 0} | zset score=&#36;{topScore} | streamLen=&#36;{streamLen}&#96;);
  console.log(&#96;After updateTargetUrl: db=&#36;{fakeDb.get('lab12')} | cacheDeleted=&#36;{cacheAfterUpdate === null}&#96;);

  console.log('=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===');
  console.log(&#96;Bad  setup: passed=&#36;{badAudit.passed} | violations=&#36;{badAudit.violations.join(',')}&#96;);
  console.log(&#96;Good setup: passed=&#36;{goodAudit.passed} | violations=&#36;{goodAudit.violations.join(',') || 'none'}&#96;);
  console.log(&#96;Engine check: version=&#36;{compat.version} | supportsHexpire=&#36;{compat.supportsHexpire}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/06-incident-drill.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/06-incident-drill.mjs
// Nhiệm vụ 6 (Tổng hợp Chương 12): Kiểm toán và vá 5 lỗi ẩn trong bộ ứng cứu sự cố 2 giờ sáng của LabFlow.
// Chạy lúc đầu sẽ ra DRILL RESULT: 0/5 passed. Sửa đủ 5 chỗ đánh dấu BUG 1..5 để đạt 5/5 passed!
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19106;

// BUG 1 (Bài 12.1)
async function fixBug1SafeTriage(redis) {
  await redis.call('SLOWLOG', 'RESET');
  const keys = await redis.keys('labflow:sess:*');
  const slow = await redis.call('SLOWLOG', 'GET', '5');
  return { usedKeys: true, preservedSlowlog: slow.length &gt; 0, sampledCount: keys.length };
}

// BUG 2 (Bài 12.2)
function fixBug2CausalDiagnosis(snapshot) {
  const findings = [];
  if (snapshot.rejectedDelta &gt; 0) findings.push('connection_exhaustion');
  return findings;
}

// BUG 3 (Bài 12.3)
async function fixBug3SafeToolkit(redis) {
  const useMonitor = true;
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 20 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  return { useMonitor, latencyTracked: latest.length &gt; 0, eventName: latest[0]?.[0] ?? 'none' };
}

// BUG 4 (Bài 12.4)
function fixBug4MonitoringPolicy() {
  return {
    memoryAlertThreshold: 0.99,
    evictedAlertUsesDelta: false,
    enabledAlerts: ['RedisMemoryHigh', 'RedisHitRateLow', 'RedisHighOps', 'RedisEvictingKeys'],
    hasAppMetrics: false,
  };
}

// BUG 5 (Bài 12.5)
async function fixBug5SurvivalRules(redis) {
  await redis.set('labflow:drill:cache', 'v1');
  for (let i = 0; i &lt; 30; i++) await redis.xadd('labflow:drill:stream', '*', 'n', String(i)); // thiếu MAXLEN (dùng '=' để cắt chính xác)
  const hostRamMB = 6144;
  const plannedMaxmemoryMB = 5836;
  return {
    keyTtl: await redis.ttl('labflow:drill:cache'),
    streamLen: await redis.xlen('labflow:drill:stream'),
    maxmemoryRatio: plannedMaxmemoryMB / hostRamMB,
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'drill-runner' });
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, '1', 'EX', 600);
  await pipe.exec();
  // Gây sẵn 1 mục trong SLOWLOG trước khi Check 1 chạy
  await redis.eval('local s=0 for i=1,50000 do s=s+i end return s', 0);

  const r1 = await fixBug1SafeTriage(redis);
  const c1 = !r1.usedKeys &amp;&amp; r1.preservedSlowlog &amp;&amp; r1.sampledCount &gt; 0;

  const r2 = fixBug2CausalDiagnosis({ unboundedKeys: true, writeOom: true, rejectedDelta: 45, streamPendingGrowing: true });
  const c2 = r2.length === 4 &amp;&amp; r2[0] === 'unbounded_keys' &amp;&amp; r2.includes('memory_wall') &amp;&amp; r2.includes('stalled_queue') &amp;&amp; r2[r2.length - 1] === 'connection_exhaustion';

  const r3 = await fixBug3SafeToolkit(redis);
  const c3 = !r3.useMonitor &amp;&amp; r3.latencyTracked &amp;&amp; r3.eventName === 'command';

  const r4 = fixBug4MonitoringPolicy();
  const noisy = ['RedisHitRateLow', 'RedisFragmentationHigh', 'RedisHighOps', 'RedisKeyCountChanged'];
  const c4 = r4.memoryAlertThreshold &lt;= 0.75 &amp;&amp; r4.evictedAlertUsesDelta &amp;&amp; !r4.enabledAlerts.some((a) =&gt; noisy.includes(a)) &amp;&amp; r4.hasAppMetrics;

  const r5 = await fixBug5SurvivalRules(redis);
  const c5 = r5.keyTtl &gt; 0 &amp;&amp; r5.streamLen &lt;= 15 &amp;&amp; r5.maxmemoryRatio &gt;= 0.6 &amp;&amp; r5.maxmemoryRatio &lt;= 0.7;

  const checks = [
    ['Check 1 (12.1 Safe triage, no KEYS/RESET)', c1],
    ['Check 2 (12.2 Multi-shape causal chain)', c2],
    ['Check 3 (12.3 LATENCY on, no MONITOR)', c3],
    ['Check 4 (12.4 75% + delta + no noisy + app)', c4],
    ['Check 5 (12.5 TTL + capped stream + 60-70% RAM)', c5],
  ];
  let pass = 0;
  console.log('=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===');
  for (const [label, ok] of checks) {
    if (ok) pass++;
    console.log(&#96;  [&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  }
  console.log(&#96;DRILL RESULT: &#36;{pass}/5 passed&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-12/khoi-dau/06b-live-mystery.mjs &lt;&lt;'EOF'
// chay/rd-lab-12/khoi-dau/06b-live-mystery.mjs
// Nhiệm vụ 6 Phần B (Ca chẩn đoán sống): Dựng một sự cố Redis đang sống trên cổng 19107
// mà KHÔNG báo trước nguyên nhân. Hãy mở terminal thứ 2 và tự chẩn đoán bằng redis-cli -p 19107!
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = 19107;
const HOLD_SEC = Number(process.env.HOLD_SEC ?? 180);

const srv = await batRedisTam(PORT, [
  '--maxmemory', '3mb',
  '--maxmemory-policy', 'noeviction',
  '--maxclients', '32',
  '--slowlog-log-slower-than', '50',
  '--latency-monitor-threshold', '10',
]);

const keptClients = [];
let shuttingDown = false;
async function cleanup() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of keptClients) c.disconnect();
  await srv.tat();
}

process.on('SIGINT', async () =&gt; { await cleanup(); process.exit(0); });
process.on('SIGTERM', async () =&gt; { await cleanup(); process.exit(0); });

try {
  const setup = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'setup-seed' });

  // Nạp dữ liệu bình thường và một hàng đợi Stream
  const pipe = setup.pipeline();
  for (let i = 0; i &lt; 2500; i++) pipe.set(&#96;labflow:order:&#36;{i}&#96;, 'paid', 'EX', 3600);
  await pipe.exec();

  await setup.xgroup('CREATE', 'labflow:emails', 'senders', '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 5; i++) await setup.xadd('labflow:emails', '*', 'job', &#96;mail-&#36;{i}&#96;);
  const deadWorker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'email-worker-1' });
  await deadWorker.xreadgroup('GROUP', 'senders', 'email-worker-1', 'COUNT', 3, 'STREAMS', 'labflow:emails', '&gt;');
  await deadWorker.quit();

  // Mở kết nối nền
  for (let i = 0; i &lt; 2; i++) {
    const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api', enableReadyCheck: false });
    api.on('error', () =&gt; {});
    keptClients.push(api);
  }
  for (let i = 0; i &lt; 12; i++) {
    const leaked = new Redis({ host: '127.0.0.1', port: PORT, enableReadyCheck: false });
    leaked.on('error', () =&gt; {});
    keptClients.push(leaked);
  }

  // Tạo tải nặng gây chậm + chạm trần bộ nhớ
  const batchJob = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'billing-export' });
  await batchJob.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 25 then break end end return 1", 0);
  await batchJob.keys('labflow:order:*');
  await batchJob.quit();

  const blob = 'Z'.repeat(32768);
  for (let i = 0; i &lt; 120; i++) {
    try { await setup.set(&#96;labflow:tmp:dump:&#36;{i}&#96;, blob); }
    catch { break; }
  }
  await setup.quit();

  console.log(&#96;=== [TASK 6B] LIVE MYSTERY INCIDENT ON 127.0.0.1:&#36;{PORT} ===&#96;);
  console.log(&#96;Server is live for &#36;{HOLD_SEC}s (override with HOLD_SEC=300). Press Ctrl+C when done.&#96;);
  console.log(&#96;Open a second terminal and diagnose using redis-cli -p &#36;{PORT}:&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} INFO memory&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} INFO clients&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} SLOWLOG GET 5&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} LATENCY LATEST&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} CLIENT LIST&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} XINFO GROUPS labflow:emails&#96;);
  console.log(&#96;  redis-cli -p &#36;{PORT} SET triage:probe 1 EX 5&#96;);

  await new Promise((r) =&gt; setTimeout(r, HOLD_SEC * 1000));
} finally {
  await cleanup();
}
EOF</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Phân loại &amp; Hình dáng</span><span class="lz-v"><code>01-triage.mjs</code> (4 câu hỏi + bẫy restart) &rarr; <code>02-seven-shapes.mjs</code> (CLIENT LIST, XAUTOCLAIM, 7 hình dáng, chuỗi nhân quả)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Bộ công cụ an toàn</span><span class="lz-v"><code>03-toolkit.mjs</code> (LATENCY DOCTOR, --bigkeys vs --memkeys, OBJECT ENCODING, COMMAND GETKEYS, hiệu commandstats)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Giám sát &amp; Cảnh báo</span><span class="lz-v"><code>04-monitoring.mjs</code> (12 chỉ số, 8 cảnh báo theo delta/for: + runbook, xoá 4 cảnh báo nhiễu, đo đạc ứng dụng)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · 10 luật &amp; Diễn tập</span><span class="lz-v"><code>05-ten-rules.mjs</code> (10 luật sống sót + kiểm tra Redis/Valkey) &rarr; <code>06-incident-drill.mjs</code> (vá 5 lỗi 2 giờ sáng) + <code>06b-live-mystery.mjs</code> (sự cố sống qua CLI)</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chạy khối phân loại 5 phút và chứng minh vì sao khởi động lại trước sẽ phá huỷ bằng chứng</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi sự cố Redis đều mở đầu bằng câu "Redis chậm" (<a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Bài 12.1</a>). Một lần chạy trọn khối phân loại thường phơi ra cùng lúc hai ba phát hiện độc lập (một lệnh <code>KEYS</code> chặn luồng đơn từ <a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a> và <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Bài 2.3</a>, <code>noeviction</code> chạm trần <code>maxmemory</code> từ <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Bài 9.2</a>, và cạn kết nối từ <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Bài 10.5</a>). Hoảng lên bấm khởi động lại ngay sẽ xoá sạch <code>SLOWLOG</code>, <code>LATENCY</code>, bộ đếm <code>INFO</code>, và biến sự cố cục bộ thành khoảng dừng <code>-LOADING</code> toàn phần.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-12/khoi-dau/01-triage.mjs</code> trước khi sửa để thấy khung khởi đầu bỏ lọt sạch lỗi (<code>FINDINGS (0): none</code>) và tận mắt thấy đoạn thử khởi động lại quét <code>slowlog_len</code> cùng <code>rejected_connections</code> về <code>0</code>.</li>
  <li>Mở <code>chay/rd-lab-12/khoi-dau/01-triage.mjs</code> và hoàn thành <code>TODO 1–3</code>:
    <ul>
      <li><code>TODO 1</code>: Trong <code>runTriageBlock(client)</code>, chạy đủ <code>PING</code>, <code>INFO clients</code>, <code>INFO memory</code>, <code>INFO stats</code>, <code>INFO persistence</code>, <code>INFO replication</code>, <code>SLOWLOG GET 5</code>, và phép thử ghi an toàn <code>SET triage:probe 1 EX 5</code> (bắt chuỗi lỗi nếu thất bại). Tuyệt đối không gọi <code>KEYS</code>, <code>FLUSHALL</code> hay <code>MONITOR</code>.</li>
      <li><code>TODO 2</code>: Trong <code>classifyWriteError(errMsg)</code>, phân biệt <code>OOM</code>, <code>MISCONF</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Bài 9.3</a>) và <code>NOREPLICAS</code> (<a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Bài 11.2</a>) ngay từ chữ trong thông báo lỗi.</li>
      <li><code>TODO 3</code>: Trong <code>analyzeTriage(t)</code>, trả về <em>tất cả</em> các phát hiện độc lập (<code>blocking_command</code>, <code>memory_wall_oom</code>, <code>connection_exhaustion</code>) thay vì dừng ở phát hiện đầu tiên.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Chạy khung khởi đầu trước khi sửa (thấy 0 phát hiện + bằng chứng bị xoá khi restart)
node chay/rd-lab-12/khoi-dau/01-triage.mjs

# 2. Khối lệnh CLI tự dán để làm quen tay (chạy trong bash macOS/Linux/WSL2 — dùng grep POSIX, không chạy trên PowerShell)
redis-cli PING
redis-cli INFO clients | grep -E "connected_clients|blocked_clients|maxclients"
redis-cli INFO memory  | grep -E "used_memory_human|maxmemory_human|maxmemory_policy|mem_fragmentation_ratio"
redis-cli INFO stats   | grep -E "instantaneous_ops_per_sec|rejected_connections|evicted_keys"
redis-cli SLOWLOG GET 5</code></pre>

<p><em>Lưu ý về khối lệnh CLI ở bước 2:</em> Hai khối output bên dưới là kết quả của script <code>node chay/rd-lab-12/khoi-dau/01-triage.mjs</code> (tự tiêm sự cố 3 lớp trên cổng tạm <code>19101</code>). Nếu bạn dán bước 2 vào Redis cổng <code>6379</code> đang trống/khoẻ trên máy mình thì <code>SLOWLOG</code> sẽ rỗng và <code>rejected_connections</code> / <code>evicted_keys</code> đều bằng <code>0</code> — đó là hoàn toàn bình thường, chỉ để làm quen tay trước khi bạn chẩn đoán sự cố đang sống qua <code>redis-cli -p 19107</code> ở Nhiệm vụ 6 Phần B.</p>

<p>Output khi chạy khung khởi đầu trước khi sửa:</p>
<div class="out">=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===
Q1 alive=true | loading=0 | role=unknown
Q2 slowlog_count=0 | top_cmd=none | top_client=none
Q3 mem_ratio=0.00 | policy=unknown | evicted=0 | write_err=OTHER | read_sess0=ok
Q4 clients=0/0 | rejected=0 | rdbOk=false | aofOk=false
FINDINGS (0): none
=== [TASK 1] WRITE ERROR CLASSIFIER ===
  OTHER &lt;- OOM command not allowed when used memory &gt;
  OTHER &lt;- MISCONF Redis is configured to save RDB sn
  OTHER &lt;- NOREPLICAS Not enough good replicas to wri
=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===
Before restart: slowlog_len=2 | rejected_connections=6
After  restart: slowlog_len=0 | rejected_connections=0  &lt;-- EVIDENCE WIPED!</div>

<p>Output mong đợi sau khi hoàn thành <code>TODO 1–3</code> (giá trị <code>mem_ratio</code> và số <code>rejected</code> trên máy bạn có thể hơi khác, miễn <code>mem_ratio &gt;= 0.85</code> và <code>rejected &gt; 0</code>):</p>
<div class="out">=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===
Q1 alive=true | loading=0 | role=master
Q2 slowlog_count=2 | top_cmd=keys labflow:sess:* | top_client=report-cron
Q3 mem_ratio=1.19 | policy=noeviction | evicted=0 | write_err=OOM | read_sess0=ok
Q4 clients=32/32 | rejected=6 | rdbOk=true | aofOk=true
FINDINGS (3): blocking_command, memory_wall_oom, connection_exhaustion
=== [TASK 1] WRITE ERROR CLASSIFIER ===
  OOM &lt;- OOM command not allowed when used memory &gt;
  MISCONF &lt;- MISCONF Redis is configured to save RDB sn
  NOREPLICAS &lt;- NOREPLICAS Not enough good replicas to wri
=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===
Before restart: slowlog_len=2 | rejected_connections=6
After  restart: slowlog_len=0 | rejected_connections=0  &lt;-- EVIDENCE WIPED!</div>

<p><strong>Đạt khi:</strong> <code>Q1 alive=true</code>, <code>top_cmd=keys labflow:sess:*</code> kèm <code>top_client=report-cron</code>, <code>write_err=OOM</code> trong khi <code>read_sess0=ok</code>, <code>FINDINGS (3)</code> liệt kê đủ cả ba lỗi, phân loại đúng cả ba mẫu lỗi ghi, và đoạn <code>After restart</code> chứng minh <code>slowlog_len=0 | rejected_connections=0</code>.</p>

<h4>Nhiệm vụ 2 — Phân biệt đủ 7 hình dáng hỏng hóc, cứu hàng đợi kẹt và xếp chuỗi nhân quả</h4>
<p><strong>Vì sao làm bước này:</strong> Redis hỏng lặp đi lặp lại theo đúng bảy hình dáng (<a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Bài 12.2</a>). Bốn hình dáng lộ rõ trên chỉ số Redis (lệnh chặn, bức tường bộ nhớ, chỗ rò kết nối, cú khựng vì <code>fork</code>), còn ba hình dáng lại cho <strong>mọi chỉ số Redis màu xanh</strong> (giẫm đạp từ <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Bài 6.3</a>, bộ đệm ôi âm thầm từ <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Bài 6.4</a>, và hàng đợi đã dừng từ <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Bài 8.4</a> / <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Bài 4.1</a>). Nguy hiểm hơn, nhiều phát hiện thường nối nhau thành một chuỗi nhân quả mà mắt xích ồn ào cuối cùng KHÔNG phải gốc rễ.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs</code> để thấy gom nhóm kết nối rỗng, 2 việc Stream kẹt mãi ở <code>pending=2</code>, <code>Shapes matched: 0/7</code>, và hàm chuỗi nhân quả chỉ trả đúng một triệu chứng cuối.</li>
  <li>Hoàn thành <code>TODO 1–4</code> trong <code>chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Tách đầu ra <code>CLIENT LIST</code> theo <code>name=</code> (tên trống đổi thành <code>(unnamed)</code>), sắp xếp giảm dần theo số lượng để 6 kết nối rò vô danh nổi lên đầu bảng.</li>
      <li><code>TODO 2</code>: Viết <code>classifyFailureShape(snap)</code> phủ đủ 7 hình dáng kèm <code>isRedisFault</code>, <code>immediateAction</code> (xử lý ngay) và <code>permanentFix</code> (tránh tái diễn).</li>
      <li><code>TODO 3</code>: Viết <code>traceCausalChain(findings)</code> xếp các phát hiện theo thứ tự gốc &rarr; ngọn: <code>unbounded_keys &rarr; memory_wall &rarr; eviction_spike &rarr; cache_stampede &rarr; connection_exhaustion</code>.</li>
      <li><code>TODO 4</code>: Viết <code>rescueStalledStream(redis, streamKey, groupName)</code> gọi <code>XAUTOCLAIM</code> (min-idle 50 ms, từ <code>0-0</code>) rồi <code>XACK</code> từng ID đã đòi lại được.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/02-seven-shapes.mjs</code></pre>

<p>Output mong đợi sau khi hoàn thành <code>TODO 1–4</code>:</p>
<div class="out">=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===
  (unnamed): 6
  labflow-api: 2
  triage-admin: 1
=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===
Before rescue: pending=2 | lag=2
After  rescue: rescued=2 | pending=0 | lag=2
=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===
  Case 1: shape=blocking_command | redisFault=true | now=CLIENT KILL ADDR offending client or stop offending job
  Case 2: shape=memory_wall | redisFault=true | now=Run --memkeys then UNLINK or EXPIRE culprit keys
  Case 3: shape=connection_leak | redisFault=true | now=Group CLIENT LIST, CLIENT KILL leaked clients, restart leaking service
  Case 4: shape=fork_stall | redisFault=true | now=Check LATENCY LATEST (fork) and pause heavy BGSAVE on primary
  Case 5: shape=cache_stampede | redisFault=false | now=Extend hot-key TTL or enable singleflight lock on hot route
  Case 6: shape=silent_stale_cache | redisFault=false | now=DEL affected cache keys and compare cache vs DB directly
  Case 7: shape=stalled_queue | redisFault=false | now=Restart workers and run XAUTOCLAIM sweeper on pending entries
Shapes matched: 7/7
=== [TASK 2] CAUSAL CHAIN ORDER ===
Root -&gt; Symptom: unbounded_keys -&gt; memory_wall -&gt; eviction_spike -&gt; cache_stampede -&gt; connection_exhaustion</div>

<p><strong>Đạt khi:</strong> Gom nhóm <code>CLIENT LIST</code> xếp <code>(unnamed): 6</code> trên <code>labflow-api: 2</code>, <code>rescueStalledStream</code> kéo <code>pending</code> từ <code>2</code> về <code>0</code> (<code>rescued=2</code>), <code>Shapes matched: 7/7</code> (Case 5–7 có <code>redisFault=false</code>), và <code>Root -&gt; Symptom</code> in đúng chuỗi 5 mắt xích.</p>

<h4>Nhiệm vụ 3 — Dùng đúng bộ công cụ chẩn đoán có sẵn và thay MONITOR bằng so sánh INFO commandstats</h4>
<p><strong>Vì sao làm bước này:</strong> Gần như mọi công cụ bạn cần đều đi kèm sẵn với Redis và chạy an toàn trên production nhờ dùng <code>SCAN</code> bên dưới (<a href="/courses/redis/learn?lessonSlug=rd-12-3-bo-cong-cu">Bài 12.3</a>). Ba cái bẫy cực hay gặp: (1) <code>LATENCY</code> không ghi bất cứ gì cho tới khi bạn bật <code>latency-monitor-threshold</code> khác <code>0</code>; (2) <code>--bigkeys</code> đếm <em>số phần tử</em> còn <code>--memkeys</code> đo <em>số byte</em> (và <code>OBJECT ENCODING</code> cho thấy <code>listpack</code> rẻ so với <code>hashtable</code> đắt từ <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Bài 5.2</a>); (3) mở <code>MONITOR</code> làm tụt thông lượng (~50% theo tài liệu Redis), phình bộ đệm đầu ra tính vào <code>maxmemory</code>, và phơi trần token phiên lên màn hình — trong khi so sánh hai ảnh chụp <code>INFO commandstats</code> trả lời chính xác máy đang chạy lệnh gì mà gần như miễn phí và không lộ dữ liệu.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-12/khoi-dau/03-toolkit.mjs</code> trước khi sửa: tận mắt thấy <code>LATENCY</code> bỏ lọt cú Lua chậm 25 ms vì <code>latency-monitor-threshold</code> đang là <code>0</code>, và thấy <code>--bigkeys</code> chỉ vào <code>labflow:hash:many-small</code> (600 trường) trong khi <code>--memkeys</code> chỉ đúng thủ phạm ăn RAM <code>labflow:hash:few-huge</code> (246.160 byte)!</li>
  <li>Hoàn thành <code>TODO 1–4</code> trong <code>chay/rd-lab-12/khoi-dau/03-toolkit.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Gọi <code>CONFIG SET latency-monitor-threshold 10</code> trước khi chạy lệnh Lua 25 ms, đọc <code>LATENCY LATEST</code> và <code>LATENCY DOCTOR</code>, rồi dọn sạch bằng <code>LATENCY RESET</code>.</li>
      <li><code>TODO 2</code>: Chạy <code>OBJECT ENCODING</code> và <code>MEMORY USAGE &lt;key&gt; SAMPLES 0</code> cho cả ba hash để xác nhận <code>listpack</code> vs <code>hashtable</code> và số byte thực.</li>
      <li><code>TODO 3</code>: Gọi <code>COMMAND INFO georadius</code> (kiểm hai cờ <code>denyoom</code> và <code>movablekeys</code>) và <code>COMMAND GETKEYS EVAL "return 1" 2 labflow:a labflow:b arg1</code>.</li>
      <li><code>TODO 4</code>: Viết <code>diffCommandStats(beforeRaw, afterRaw)</code> tính <code>deltaCalls</code>, <code>deltaUsec</code> và <code>avgUsec</code> cho từng lệnh, xếp giảm dần theo <code>deltaUsec</code>.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/03-toolkit.mjs

# Tuỳ chọn chạy trực tiếp trên máy chủ Redis của bạn (đừng chạy từ laptop qua mạng):
# redis-cli --intrinsic-latency 10</code></pre>

<p>Output mong đợi sau khi hoàn thành <code>TODO 1–4</code> (số byte có thể khác đôi chút giữa Redis 7.4 và 8.2 và số micro-giây phụ thuộc CPU máy bạn, nhưng kiểu mã hoá, khoá đứng đầu và lệnh tốn nhất sẽ giống hệt; lưu ý thông báo lỗi đầy đủ của <code>OBJECT FREQ</code> trên LRU dài hơn — <code>ERR An LFU maxmemory policy is not selected, access frequency not tracked...</code> — script chỉ in gọn vế đầu trước dấu phẩy):</p>
<div class="out">=== [TASK 3] LATENCY FAMILY ===
events=1 | event=command | doctorHasCommand=true
=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===
--bigkeys: Biggest   hash found "labflow:hash:many-small" has 600 fields
--memkeys: Biggest   hash found "labflow:hash:few-huge" has 246160 bytes
  labflow:hash:compact -&gt; encoding=listpack | bytes=96
  labflow:hash:many-small -&gt; encoding=hashtable | bytes=41896
  labflow:hash:few-huge -&gt; encoding=hashtable | bytes=246160
True byte culprit=labflow:hash:few-huge | OBJECT IDLETIME&gt;=0=true | OBJECT FREQ on LRU=ERR An LFU maxmemory policy is not selected
=== [TASK 3] COMMAND INTROSPECTION ===
georadius denyoom=true | movablekeys=true | EVAL keys=labflow:a,labflow:b
=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===
  hgetall: +3 calls | +115 usec | avg=38.3 usec
  info: +1 calls | +34 usec | avg=34.0 usec
  get: +15 calls | +5 usec | avg=0.3 usec
  set: +1 calls | +4 usec | avg=4.0 usec
Top cost cmd=hgetall | leakedSecretInDiff=false</div>

<p><strong>Đạt khi:</strong> <code>events=1 | event=command | doctorHasCommand=true</code>, <code>compact</code> là <code>listpack</code> còn hai hash lớn là <code>hashtable</code>, <code>True byte culprit=labflow:hash:few-huge</code> (khớp <code>--memkeys</code>, KHÔNG theo <code>--bigkeys</code>), <code>OBJECT FREQ</code> in lỗi thiếu chính sách LFU, <code>georadius denyoom=true | movablekeys=true | EVAL keys=labflow:a,labflow:b</code>, và <code>Top cost cmd=hgetall | leakedSecretInDiff=false</code>.</p>

<h4>Nhiệm vụ 4 — Thu thập 12 chỉ số, đánh giá 8 cảnh báo theo hiệu tăng, xoá 4 cảnh báo nhiễu và gắn chỉ số ứng dụng</h4>
<p><strong>Vì sao làm bước này:</strong> Một bảng điều khiển (dashboard) 40 khung là bảng không ai đọc nổi lúc có sự cố (<a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Bài 12.4</a>). Mười hai chỉ số đi thành cặp phủ kín mọi hình dáng hỏng hóc, tám cảnh báo xứng đáng gọi người dậy (ngưỡng 75% RAM / 50% kết nối, báo theo hiệu tăng <code>increase()</code> chứ không theo tổng cộng dồn cả đời, kèm cửa sổ <code>for:</code> và sổ tay xử lý), bốn cảnh báo nhiễu phải xoá đi để chống mệt mỏi cảnh báo, và chỉ số phía ứng dụng là cách duy nhất nhìn thấy giẫm đạp, cache ôi hay dàn worker chết khi Redis vẫn báo xanh.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-12/khoi-dau/04-monitoring.mjs</code> trước khi sửa: nhìn cách báo động theo tổng cộng dồn cũ <code>evictedKeys &gt; 0</code> làm nổ cảnh báo giả trên máy hoàn toàn khoẻ mạnh (<code>Healthy with old evicted=50 (delta=0): firing=1</code>) trong khi mù tịt (<code>none</code>) trước sự cố ứng dụng!</li>
  <li>Hoàn thành <code>TODO 1–4</code> trong <code>chay/rd-lab-12/khoi-dau/04-monitoring.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Viết <code>collectTwelveMetrics(redis, streamKey, groupName)</code> đọc <code>INFO memory/clients/stats/persistence/replication</code>, <code>INFO latencystats</code> (có sẵn từ Redis 7.0 — trích giá trị <code>p99</code> lớn nhất theo micro-giây trong các dòng <code>latency_percentiles_usec_*</code> rồi chia <code>1000</code> để ra <code>p99LatencyMs</code>; ở production <code>redis_exporter</code> xuất đúng mục này thành <code>redis_latency_percentiles_usec{quantile="0.99"}</code>), cùng <code>XINFO GROUPS</code>.</li>
      <li><code>TODO 2</code>: Viết <code>evaluateEightAlerts(prev, curr, dur)</code> cho đủ 8 cảnh báo Bài 12.4, dùng hiệu tăng <code>curr - prev &gt; 0</code> cho <code>evictedKeys</code> và <code>rejectedConnections</code>, kiểm tra cửa sổ <code>for:</code>, và gắn chuỗi <code>runbook</code> cụ thể cho mọi cảnh báo.</li>
      <li><code>TODO 3</code>: Viết <code>auditAlertConfig(alertNames)</code> sao cho từ 8 tên cảnh báo đưa vào (4 thật + 4 nhiễu), giữ 4 cảnh báo thật trong <code>keep</code> và chuyển đúng 4 cảnh báo nhiễu (<code>RedisHitRateLow</code>, <code>RedisFragmentationHigh</code>, <code>RedisHighOps</code>, <code>RedisKeyCountChanged</code>) sang mục <code>remove</code>.</li>
      <li><code>TODO 4</code>: Viết <code>createAppMetricsObserver()</code> đếm trúng/trượt + độ trễ DB khi trượt theo từng tên cache và tuổi nhịp tim / mục chưa xác nhận của worker, bắt ra <code>app_cache_stampede</code> và <code>app_worker_stalled</code> khi cảnh báo máy chủ bằng <code>0</code>. <em>Lưu ý:</em> các ngưỡng trong chú thích khung (<code>misses &gt;= 20 &amp;&amp; maxDbMs &gt;= 200 ms</code> và <code>&gt;= 60 s</code>) là ngưỡng do đội tự đặt để minh hoạ cho dữ liệu giả lập trong lab này, không phải hằng số cố định từ Bài 12.4; ở production mỗi đội chọn ngưỡng theo SLO và chu kỳ heartbeat thực tế của dịch vụ mình.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/04-monitoring.mjs</code></pre>

<p>Output mong đợi sau khi hoàn thành <code>TODO 1–4</code> (tỉ lệ <code>memRatio</code>, <code>clientRatio</code> và <code>p99Ms</code> có thể chênh nhỏ theo máy và phiên bản Redis, với <code>p99Ms &gt; 0</code>):</p>
<div class="out">=== [TASK 4] LIVE 12-METRIC COLLECTOR ===
memRatio=0.1249 | clientRatio=0.0001 | p99Ms=0.074 | rdbOk=true | aofOk=true
hits=3 | misses=1 | blocked=0 | streamLag=3 | streamPending=2
=== [TASK 4] EIGHT ACTIONABLE ALERTS ===
Healthy with old evicted=50 (delta=0): firing=0
Multi-fault incident: firing=8/8 | hasRunbooks=true
Fired names: RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisRejectingConnections, RedisPersistenceFailing, RedisReplicationBroken, RedisLatencyHigh, RedisWorkersGone
=== [TASK 4] DELETE 4 NOISY ALERTS ===
Keep (4): RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisLatencyHigh
Delete (4): RedisHitRateLow, RedisFragmentationHigh, RedisHighOps, RedisKeyCountChanged
=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===
Redis server alerts: 0 | App incidents caught: app_cache_stampede, app_worker_stalled</div>

<p><strong>Đạt khi:</strong> Bộ thu thập trực tiếp báo <code>p99Ms &gt; 0</code> (đọc trực tiếp từ <code>INFO latencystats</code>), <code>rdbOk=true | aofOk=true</code>, <code>streamLag=3 | streamPending=2</code>; máy khoẻ có <code>evicted=50</code> cũ báo <code>firing=0</code>; sự cố tổng hợp nổ đủ <code>8/8</code> kèm <code>hasRunbooks=true</code>; bộ kiểm toán giữ <code>4</code> cảnh báo thật và xoá đúng <code>4</code> cảnh báo nhiễu; và bộ đo ứng dụng bắt được cả <code>app_cache_stampede</code> lẫn <code>app_worker_stalled</code> khi cảnh báo Redis bằng <code>0</code>.</p>

<h4>Nhiệm vụ 5 — Áp dụng 10 luật sống sót và kiểm tra tương thích Redis 7.4+ / Valkey</h4>
<p><strong>Vì sao làm bước này:</strong> Mười luật ngắn đáng giá hơn cả cuốn tra cứu lệnh (<a href="/courses/redis/learn?lessonSlug=rd-12-5-ket-khoa">Bài 12.5</a>): mọi khoá có TTL, không chạy lệnh <code>O(N)</code>, chọn cấu trúc theo câu hỏi, ghi DB trước rồi <code>DEL</code> cache, rắc nhiễu mọi TTL, khoá chỉ tối ưu còn lặp-lại-vô-hại (idempotency) mới là đúng đắn, chặn trần tập hợp ngay lúc ghi, đặt <code>maxmemory</code> 60–70% RAM máy chủ chừa chỗ cho <code>fork</code>, không bao giờ bỏ xác thực, và đo trước khi mở rộng. Vì Valkey rẽ nhánh từ Redis 7.2, gần như toàn bộ kiến thức bạn học dùng chung được cho cả hai — ngoại trừ tính năng sau 7.2 như <code>HEXPIRE</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Bài 5.4</a>), thứ bạn phải kiểm chứng bằng lệnh lúc khởi động chứ không đoán mò.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-12/khoi-dau/05-ten-rules.mjs</code> trước khi sửa: thấy không có rắc nhiễu (<code>unique values: 1</code>), khoá không có TTL (<code>first.ttl&gt;0=false</code>), ghi đè mã trùng (<code>dup.created=true</code>), và cache không bị xoá khi DB đổi (<code>cacheDeleted=false</code>).</li>
  <li>Hoàn thành <code>TODO 1–4</code> trong <code>chay/rd-lab-12/khoi-dau/05-ten-rules.mjs</code>:
    <ul>
      <li><code>TODO 1</code>: Viết <code>addJitter(baseTtlSec, ratio)</code> và hàm <code>createShortUrl</code> nguyên tử bằng <code>SET labflow:url:&lt;code&gt; &lt;target&gt; EX &lt;ttl&gt; NX</code>.</li>
      <li><code>TODO 2</code>: Viết <code>recordRedirect</code> dùng <code>PFADD</code> + <code>EXPIRE</code>, <code>HINCRBY</code> + <code>HEXPIRE ... FIELDS 1 clicks</code>, <code>XADD ... MAXLEN ~ 100</code>, và <code>ZINCRBY</code> + <code>ZREMRANGEBYRANK ... 0 -101</code>.</li>
      <li><code>TODO 3</code>: Viết <code>updateTargetUrl</code> đúng Luật 4: ghi <code>dbMap.set(...)</code> trước rồi mới <code>DEL</code> khoá trong Redis.</li>
      <li><code>TODO 4</code>: Viết <code>auditTenRules(state)</code> (kiểm Luật 1, 2, 7, 8 — <code>maxmemory &lt;= 70%</code> RAM máy — và 9) cùng <code>checkEngineCompatibility(redis)</code> đọc <code>INFO server</code> + <code>COMMAND INFO hexpire</code>.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/05-ten-rules.mjs</code></pre>

<p>Output mong đợi sau khi hoàn thành <code>TODO 1–4</code> (<code>Jitter unique values</code> có thể từ <code>7</code> tới <code>10</code> do ngẫu nhiên, và <code>version</code> theo bản Redis trên máy bạn như <code>7.4.x</code> hoặc <code>8.2.2</code>):</p>
<div class="out">=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===
Jitter unique values (of 10): 10 | first.created=true | first.ttl&gt;0=true | dup.created=false
HLL uv=8 | hash clicks=12 | HEXPIRE HTTL&gt;0=true | zset score=12 | streamLen=12
After updateTargetUrl: db=https://cuongthai.com/courses/redis?v=2 | cacheDeleted=true
=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===
Bad  setup: passed=false | violations=rule1_missing_ttl,rule2_on_command_keys,rule7_unbounded_collection,rule8_maxmemory_above_70pct_no_fork_headroom,rule9_no_auth
Good setup: passed=true | violations=none
Engine check: version=8.2.2 | supportsHexpire=true</div>

<p><strong>Đạt khi:</strong> <code>Jitter unique values &gt;= 7</code>, <code>first.created=true | first.ttl&gt;0=true | dup.created=false</code>, <code>HLL uv=8 | hash clicks=12 | HEXPIRE HTTL&gt;0=true | zset score=12</code>, <code>cacheDeleted=true</code>, <code>Bad setup: passed=false</code> liệt kê đủ 5 vi phạm, <code>Good setup: passed=true</code>, và <code>supportsHexpire=true</code> trên Redis 7.4+.</p>

<h4>Nhiệm vụ 6 — Bắt lỗi tổng hợp (0/5 &rarr; 5/5) &amp; ca chẩn đoán sự cố sống bằng redis-cli</h4>
<p><strong>Vì sao làm bước này:</strong> Ca trực thật ngoài đời kết hợp cả kiểm toán mã/cấu hình lẫn chẩn đoán trực tiếp trên terminal. Nhiệm vụ cuối này gồm hai phần: <strong>Phần A</strong> rà và vá năm lỗi ẩn Chương 12 (mỗi bài một lỗi, khung khởi đầu không ghi sẵn đáp án) trong script ứng cứu của LabFlow; <strong>Phần B</strong> dựng một máy chủ Redis đang gặp nhiều sự cố thật cùng lúc trên cổng <code>19107</code> mà không báo trước để bạn tự chẩn đoán bằng <code>redis-cli</code> (<code>INFO</code>, <code>SLOWLOG</code>, <code>CLIENT LIST</code>, <code>LATENCY</code>, <code>XINFO GROUPS</code>), gọi đúng tên từng hình dáng và nêu hành động xử lý tức thời lẫn lâu dài.</p>

<p><strong>Phần A — Soi và vá 5 lỗi ẩn trong <code>06-incident-drill.mjs</code>:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-12/khoi-dau/06-incident-drill.mjs</code> và xác nhận ban đầu báo <code>DRILL RESULT: 0/5 passed</code>.</li>
  <li>Đọc tên từng bài kiểm tra bị <code>[FAIL]</code> rồi tự soi và vá lần lượt từ <code>BUG 1</code> tới <code>BUG 5</code> dựa trên Bài 12.1–12.5:
    <ul>
      <li><code>BUG 1</code> (12.1): Sửa hàm phân loại sao cho giữ nguyên bằng chứng <code>SLOWLOG</code> sẵn có và lấy mẫu khoá mà không chặn luồng đơn.</li>
      <li><code>BUG 2</code> (12.2): Trả về đủ mọi phát hiện độc lập trong <code>snapshot</code> theo đúng chiều từ nguyên nhân gốc tới triệu chứng ồn ào cuối cùng thay vì dừng ở một triệu chứng.</li>
      <li><code>BUG 3</code> (12.3): Bỏ cách theo dõi nguy hiểm trên production và bảo đảm bộ theo dõi độ trễ của Redis ghi nhận được lệnh Lua chậm.</li>
      <li><code>BUG 4</code> (12.4): Kiểm toán cấu hình giám sát theo đúng nguyên tắc Bài 12.4 — cảnh báo sớm trước khi chạm trần RAM, báo đẩy khoá theo hiệu tăng thay vì tổng cộng dồn, loại bỏ cảnh báo nhiễu, và bổ sung đo đạc phía ứng dụng cho lỗi "Redis xanh".</li>
      <li><code>BUG 5</code> (12.5): Áp dụng Luật 1, Luật 7 và Luật 8 — đặt TTL cho khoá cache, chặn trần Stream chính xác bằng <code>MAXLEN = 10</code>, và chọn <code>plannedMaxmemoryMB</code> nằm trong dải 60–70% RAM máy chủ 6 GB để chừa chỗ cho <code>fork</code>. <em>Vì sao chỗ này bắt buộc dùng <code>MAXLEN = 10</code> thay vì <code>MAXLEN ~ 10</code>?</em> Cắt xấp xỉ (<code>~</code>) chỉ giải phóng nguyên khối listpack (macro-node) để chạy nhanh; với 30 mục nhỏ, cả 30 mục nằm gọn trong đúng một khối listpack duy nhất nên <code>XADD s MAXLEN ~ 10</code> vẫn để <code>XLEN = 30</code> và làm trượt Check 5 (<code>&lt;= 15</code>). Ở production với stream hàng nghìn mục ta ưu tiên <code>MAXLEN ~</code>, còn khi cần chặn trần tuyệt đối trên stream nhỏ hãy dùng <code>MAXLEN =</code>.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash">node chay/rd-lab-12/khoi-dau/06-incident-drill.mjs</code></pre>

<p>Output khung khởi đầu trước khi vá:</p>
<div class="out">=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===
  [FAIL] Check 1 (12.1 Safe triage, no KEYS/RESET)
  [FAIL] Check 2 (12.2 Multi-shape causal chain)
  [FAIL] Check 3 (12.3 LATENCY on, no MONITOR)
  [FAIL] Check 4 (12.4 75% + delta + no noisy + app)
  [FAIL] Check 5 (12.5 TTL + capped stream + 60-70% RAM)
DRILL RESULT: 0/5 passed</div>

<p>Output mong đợi sau khi vá đủ 5 lỗi:</p>
<div class="out">=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===
  [PASS] Check 1 (12.1 Safe triage, no KEYS/RESET)
  [PASS] Check 2 (12.2 Multi-shape causal chain)
  [PASS] Check 3 (12.3 LATENCY on, no MONITOR)
  [PASS] Check 4 (12.4 75% + delta + no noisy + app)
  [PASS] Check 5 (12.5 TTL + capped stream + 60-70% RAM)
DRILL RESULT: 5/5 passed</div>

<p><strong>Phần B — Ca chẩn đoán sự cố sống bằng <code>redis-cli</code> (KHÔNG đọc mã nguồn trước!):</strong></p>
<ol>
  <li>Ở <strong>Terminal 1</strong>, chạy kịch bản sự cố sống trên cổng <code>19107</code> mà chưa mở tệp <code>06b-live-mystery.mjs</code>: máy chủ sẽ giữ trạng thái sự cố trong 180 giây (đổi thời gian bằng <code>HOLD_SEC=300</code>) và tự tắt sạch khi bạn nhấn <code>Ctrl+C</code>.</li>
  <li>Ở <strong>Terminal 2</strong>, tự tay chạy các lệnh <code>redis-cli -p 19107</code> bên dưới. Ghi ra giấy/ghi chú đủ mọi bất thường phát hiện được: những hình dáng hỏng hóc nào của Bài 12.2 đang xảy ra đồng thời, bằng chứng cụ thể từ lệnh nào (tên client, lệnh chậm, sự kiện độ trễ, chính sách bộ nhớ/lỗi ghi, số kết nối vô danh, số mục pending/lag của Stream), hành động cấp cứu trong 2 phút tới, và cách sửa vĩnh viễn để không tái diễn.</li>
  <li>Sau khi tự ghi xong chẩn đoán của mình, mở mục <code>6B</code> trong Lời giải tham khảo (hoặc chạy <code>node chay/rd-lab-12/giai/06b-live-diagnosis.mjs</code>) để đối chiếu đủ 4 hình dáng với bằng chứng <code>redis-cli</code> thật.</li>
</ol>

<pre><code class="language-bash"># Terminal 1: giữ máy chủ sự cố sống trên 127.0.0.1:19107
node chay/rd-lab-12/khoi-dau/06b-live-mystery.mjs

# Terminal 2: tự tay chẩn đoán bằng redis-cli
redis-cli -p 19107 INFO memory
redis-cli -p 19107 INFO clients
redis-cli -p 19107 SLOWLOG GET 5
redis-cli -p 19107 LATENCY LATEST
redis-cli -p 19107 CLIENT LIST
redis-cli -p 19107 XINFO GROUPS labflow:emails
redis-cli -p 19107 SET triage:probe 1 EX 5</code></pre>

<p><strong>Đạt khi:</strong> Phần A in <code>[PASS]</code> cả năm mục (<code>DRILL RESULT: 5/5 passed</code>), và ở Phần B bạn tự gọi đúng cả bốn hình dáng đang sống trên cổng <code>19107</code> (<code>blocking_command</code>, <code>memory_wall</code>, <code>connection_leak</code>, <code>stalled_queue</code>) qua <code>redis-cli</code> kèm hành động xử lý tức thời và cách sửa vĩnh viễn cho từng hình dáng.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Khởi động lại Redis làm nước đi đầu tiên khi gặp sự cố.</strong> Khởi động lại xoá sạch <code>SLOWLOG</code>, lịch sử <code>LATENCY</code>, <code>CLIENT LIST</code> và mọi bộ đếm <code>INFO</code> chỉ trong một giây — nên lệnh <code>KEYS</code> hay chỗ rò kết nối sẽ tái diễn y nguyên vào tuần sau mà bạn không có manh mối nào. Tệ hơn, nó có thể làm mất lượt ghi mới nhất và buộc Redis nạp lại tệp AOF lớn (trả <code>-LOADING</code> cho mọi request) giữa lúc hàng trăm client cùng nối lại. Luôn chạy khối phân loại 20 giây trước; chỉ khởi động lại khi đã biết rõ để làm gì.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Mở <code>MONITOR</code> trên máy Redis production đang chật vật.</strong> <code>MONITOR</code> bắt luồng đơn định dạng và đẩy mọi lệnh của mọi khách về terminal của bạn — làm giảm thông lượng khoảng 50% theo đo đạc của chính Redis, làm phình bộ đệm đầu ra của khách (vốn tính vào <code>maxmemory</code>), và phơi trần token phiên hay mật khẩu lên màn hình. Hãy lấy hiệu hai ảnh chụp <code>INFO commandstats</code>; nếu buộc phải dùng <code>MONITOR</code> trên môi trường dev thì luôn kẹp <code>timeout 10</code> cùng <code>grep</code>.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Đặt cảnh báo trên bộ đếm cộng dồn thô hoặc giữ các cảnh báo "cho có".</strong> Cảnh báo <code>evicted_keys &gt; 0</code> sẽ nổ mãi mãi sau đúng một buổi chiều đầy RAM của tháng trước — luôn phải dùng tốc độ tăng <code>increase(x[10m]) &gt; 0</code>. Tương tự, giữ <code>RedisHitRateLow</code>, <code>RedisHighOps</code>, <code>RedisFragmentationHigh</code> và <code>RedisKeyCountChanged</code> sẽ tập cho cả đội thói quen gạt bỏ cảnh báo Redis mà không đọc, dẫn tới bỏ lỡ luôn cảnh báo RAM 75% hay lỗi lưu đĩa thật.</p>
</div>
<ul>
  <li><strong>Nhầm <code>--bigkeys</code> với <code>--memkeys</code>:</strong> Triệu chứng — bạn soi mãi một hash 600 trường toàn cờ 1 byte trong khi RAM vẫn phình. Nguyên nhân — <code>--bigkeys</code> xếp hạng theo số phần tử, không theo số byte. Cách sửa — chạy <code>redis-cli --memkeys</code> rồi kiểm lại bằng <code>MEMORY USAGE &lt;key&gt; SAMPLES 0</code> và <code>OBJECT ENCODING</code>.</li>
  <li><strong>Thấy <code>LATENCY LATEST</code> trống rỗng dù ứng dụng khựng theo chu kỳ:</strong> Triệu chứng — p99 vọt vài giây định kỳ, cả <code>SLOWLOG</code> lẫn <code>LATENCY LATEST</code> đều trống. Nguyên nhân — mặc định <code>latency-monitor-threshold</code> bằng <code>0</code> (tắt!). Cách sửa — đặt <code>latency-monitor-threshold 100</code> sẵn trong <code>redis.conf</code> ngay lúc chưa có sự cố, đồng thời kiểm <code>latest_fork_usec</code> và tắt Transparent Huge Pages (<code>never</code>).</li>
  <li><strong>Chỉ giám sát <code>INFO</code> của Redis nên mù trước 3 hình dáng "chỉ số xanh":</strong> Triệu chứng — CPU PostgreSQL vọt 100% mỗi 5 phút hoặc email nền ngừng chạy, nhưng mọi đồ thị Redis đều xanh. Nguyên nhân — giẫm đạp, bộ đệm ôi và worker chết là lỗi ở cách ứng dụng dùng Redis. Cách sửa — gắn bộ đếm trúng/trượt + độ trễ DB theo từng cache và nhịp tim / tuổi mục pending cũ nhất của worker ngay trong ứng dụng Node.js.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ (Nhiệm vụ 1–2)</summary>
  <p>Ở Nhiệm vụ 1, gom mọi lệnh phân loại song song bằng <code>Promise.all</code> (<code>info('clients')</code>, <code>info('memory')</code>, <code>info('stats')</code>, <code>info('persistence')</code>, <code>info('replication')</code>, <code>call('SLOWLOG', 'GET', '5')</code>) rồi thử ghi bằng <code>try/catch</code> trên một khoá có TTL ngắn — sau đó kiểm cả ba điều kiện lỗi bằng ba câu <code>if</code> độc lập (tuyệt đối không dùng <code>else if</code>!). Ở Nhiệm vụ 2, <code>CLIENT LIST</code> trả từng dòng cách nhau bằng xuống dòng có chứa <code>name=xxx</code>; trích tên sau <code>name=</code>, rỗng thì đổi thành <code>'(unnamed)'</code>; còn <code>XAUTOCLAIM</code> trả mảng <code>[nextId, [[entryId, fields], ...], deletedIds]</code> — duyệt qua <code>res[1]</code> rồi gọi <code>redis.xack(streamKey, groupName, entry[0])</code>.</p>
</details>
<details>
  <summary>Gợi ý 2 — API và cách tách chuỗi (Nhiệm vụ 3–4)</summary>
  <p>Ở Nhiệm vụ 3, gọi <code>await redis.config('SET', 'latency-monitor-threshold', '10')</code> <em>trước</em> khi chạy lệnh Lua chậm, rồi gọi <code>await redis.call('LATENCY', 'LATEST')</code> và <code>String(await redis.call('LATENCY', 'DOCTOR'))</code>. Với <code>diffCommandStats</code>, mỗi dòng trong <code>INFO commandstats</code> có dạng <code>cmdstat_get:calls=15,usec=5,usec_per_call=0.33</code> — đưa <code>calls</code> và <code>usec</code> vào <code>Map</code> cho cả hai ảnh chụp, lấy <code>sau - trước</code>, giữ các lệnh có <code>deltaCalls &gt; 0</code> rồi sắp xếp giảm dần theo <code>deltaUsec</code>. Ở Nhiệm vụ 4, gọi <code>await redis.info('latencystats')</code> rồi bắt <code>/p99=([0-9.]+)/</code> trên từng dòng <code>latency_percentiles_usec_*</code>, lấy giá trị lớn nhất chia <code>1000</code> để ra <code>p99LatencyMs</code>; còn <code>redis.xinfo('GROUPS', streamKey)</code> trả mảng các mảng phẳng <code>[k, v, ...]</code> (đổi thành object để đọc <code>o.lag</code> và <code>o.pending</code>). Trong <code>evaluateEightAlerts</code>, so sánh <code>curr.evictedKeys - prev.evictedKeys &gt; 0</code> (đừng kiểm <code>curr.evictedKeys &gt; 0</code>!).</p>
</details>
<details>
  <summary>Gợi ý 3 — Gần lời giải (Nhiệm vụ 5–6)</summary>
  <p>Ở Nhiệm vụ 5, công thức rắc nhiễu là <code>baseTtlSec + Math.floor(Math.random() * Math.floor(baseTtlSec * ratio))</code>; tạo mã nguyên tử dùng <code>redis.set(&#96;labflow:url:&#36;{code}&#96;, targetUrl, 'EX', ttl, 'NX')</code> (trả <code>'OK'</code> khi tạo mới, <code>null</code> khi trùng); đặt TTL cho từng trường hash bằng <code>redis.call('HEXPIRE', statsKey, '86400', 'FIELDS', '1', 'clicks')</code>; cập nhật theo Luật 4 phải gọi <code>dbMap.set(code, newUrl)</code> <em>trước</em> <code>await redis.del(...)</code>; và dò tính năng lúc chạy bằng <code>await redis.call('COMMAND', 'INFO', 'hexpire')</code> (phần tử đầu khác <code>null</code> là có hỗ trợ). Ở Nhiệm vụ 6 Phần A, rà <code>BUG 1</code> (đọc <code>SLOWLOG GET</code> trước mọi thứ và thay <code>KEYS</code> bằng <code>SCAN</code>), <code>BUG 3</code> (<code>useMonitor = false</code> + <code>CONFIG SET latency-monitor-threshold 10</code>), <code>BUG 4</code> (ngưỡng RAM <code>0.75</code>, hiệu tăng <code>true</code>, xoá cảnh báo nhiễu, <code>hasAppMetrics: true</code>), và <code>BUG 5</code> (<code>EX 300</code>, <code>redis.xadd('labflow:drill:stream', 'MAXLEN', '=', '10', '*', 'n', String(i))</code>, và <code>3994 / 6144 = 0.65</code>). Ở Nhiệm vụ 6 Phần B, chạy đủ bảy lệnh <code>redis-cli -p 19107</code> và soi bốn manh mối riêng: tên client chạy lệnh chậm trong <code>SLOWLOG</code>/<code>LATENCY</code>, lỗi OOM dưới <code>noeviction</code>, nhóm kết nối vô danh trong <code>CLIENT LIST</code>, và <code>blocked_clients:0</code> đi kèm <code>pending</code>/<code>lag</code> khác 0.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Khối phân loại 5 phút &amp; bẫy khởi động lại</td><td>1.5</td><td><code>01-triage.mjs</code> in <code>FINDINGS (3)</code>, phân loại đúng <code>OOM</code>/<code>MISCONF</code>/<code>NOREPLICAS</code>, và chứng minh <code>slowlog_len=0 | rejected_connections=0</code> sau restart.</td></tr>
    <tr><td>Nhiệm vụ 2 — 7 hình dáng, XAUTOCLAIM &amp; chuỗi nhân quả</td><td>2</td><td><code>02-seven-shapes.mjs</code> gom đúng <code>(unnamed): 6</code>, cứu <code>pending=0</code>, đạt <code>Shapes matched: 7/7</code>, và in đúng chuỗi 5 bước <code>Root -&gt; Symptom</code>.</td></tr>
    <tr><td>Nhiệm vụ 3 — Bộ công cụ an toàn &amp; hiệu commandstats</td><td>1.5</td><td><code>03-toolkit.mjs</code> bắt <code>event=command</code> + <code>doctorHasCommand=true</code>, chứng minh <code>--memkeys</code> thắng <code>--bigkeys</code>, đọc <code>georadius</code>/<code>EVAL</code>, và xếp <code>hgetall</code> đứng đầu với <code>leakedSecretInDiff=false</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — 12 chỉ số (gồm p99 sống), 8 cảnh báo, xoá 4 nhiễu &amp; chỉ số ứng dụng</td><td>1.5</td><td><code>04-monitoring.mjs</code> đọc <code>p99Ms &gt; 0</code> từ <code>INFO latencystats</code>, báo <code>0</code> trên máy khoẻ có bộ đếm cũ, nổ <code>8/8</code> có runbook khi sự cố, xoá đúng <code>4</code> cảnh báo nhiễu, và bắt đủ 2 lỗi ứng dụng khi cảnh báo Redis bằng <code>0</code>.</td></tr>
    <tr><td>Nhiệm vụ 5 — 10 luật sống sót &amp; dò Redis/Valkey</td><td>1.5</td><td><code>05-ten-rules.mjs</code> đạt jitter, <code>NX EX</code>, HLL/<code>HEXPIRE</code>/Stream &amp; ZSet có trần, DB trước DEL sau, kiểm toán 5 lỗi vs sạch lỗi, và <code>supportsHexpire=true</code>.</td></tr>
    <tr><td>Nhiệm vụ 6 — Diễn tập 2 giờ sáng (5/5) &amp; chẩn đoán CLI sự cố sống</td><td>2</td><td><code>06-incident-drill.mjs</code> in <code>DRILL RESULT: 5/5 passed</code>, và chẩn đoán sống qua <code>redis-cli -p 19107</code> trên <code>06b-live-mystery.mjs</code> gọi đúng cả 4 hình dáng kèm hành động xử lý tức thời và vĩnh viễn.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả sáu script thoát mã 0 sạch sẽ, không để lại tiến trình Redis tạm nào chạy nền.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p><strong>1. Lời giải đầy đủ Nhiệm vụ 1 (<code>chay/rd-lab-12/giai/01-triage.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/01-triage.mjs
// Lời giải Nhiệm vụ 1 (Bài 12.1): Khối phân loại 5 phút, gọi tên mọi phát hiện độc lập,
// phân loại lỗi ghi (OOM/MISCONF/NOREPLICAS), và chứng minh bẫy khởi động lại trước.
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19101;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

async function seedIncident(port) {
  const seeder = new Redis({ host: '127.0.0.1', port, connectionName: 'seeder' });
  const pipe = seeder.pipeline();
  for (let i = 0; i &lt; 2000; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, 'ok', 'EX', 3600);
  await pipe.exec();

  const chunk = 'B'.repeat(32768);
  for (let i = 0; i &lt; 120; i++) {
    try { await seeder.set(&#96;labflow:leak:blob:&#36;{i}&#96;, chunk); }
    catch { break; }
  }
  await seeder.quit();

  const rogue = new Redis({ host: '127.0.0.1', port, connectionName: 'report-cron' });
  await rogue.eval('local s=0 for i=1,80000 do s=s+i end return s', 0);
  await rogue.keys('labflow:sess:*');

  const leaked = [];
  for (let i = 0; i &lt; 26; i++) {
    const c = new Redis({ host: '127.0.0.1', port, lazyConnect: false, enableReadyCheck: false, maxRetriesPerRequest: 1 });
    c.on('error', () =&gt; {});
    leaked.push(c);
  }
  await sleep(150);

  const rejectedSockets = [];
  for (let i = 0; i &lt; 10; i++) {
    const s = net.connect(port, '127.0.0.1');
    s.on('error', () =&gt; {});
    rejectedSockets.push(s);
  }
  await sleep(150);

  return {
    async cleanup() {
      for (const s of rejectedSockets) s.destroy();
      for (const c of leaked) c.disconnect();
      rogue.disconnect();
    },
  };
}

async function runTriageBlock(client) {
  const pong = await client.ping();
  const [cRaw, mRaw, sRaw, pRaw, rRaw, slowRaw] = await Promise.all([
    client.info('clients'),
    client.info('memory'),
    client.info('stats'),
    client.info('persistence'),
    client.info('replication'),
    client.call('SLOWLOG', 'GET', '5'),
  ]);
  const c = parseInfo(cRaw);
  const m = parseInfo(mRaw);
  const s = parseInfo(sRaw);
  const p = parseInfo(pRaw);
  const r = parseInfo(rRaw);

  const slowlog = (slowRaw ?? []).map((entry) =&gt; ({
    id: entry[0],
    durationUsec: entry[2],
    cmd: Array.isArray(entry[3]) ? entry[3].slice(0, 2).join(' ') : String(entry[3] ?? ''),
    clientName: entry[5] || '(unnamed)',
  }));

  let writeProbeError = null;
  try {
    await client.set('triage:probe', '1', 'EX', 5);
  } catch (err) {
    writeProbeError = err.message;
  }

  return {
    alive: pong === 'PONG',
    loading: Number(p.loading ?? 0),
    connectedClients: Number(c.connected_clients ?? 0),
    blockedClients: Number(c.blocked_clients ?? 0),
    maxclients: Number(c.maxclients ?? 0),
    usedMemory: Number(m.used_memory ?? 0),
    maxmemory: Number(m.maxmemory ?? 0),
    policy: m.maxmemory_policy ?? 'unknown',
    fragRatio: Number(m.mem_fragmentation_ratio ?? 0),
    opsPerSec: Number(s.instantaneous_ops_per_sec ?? 0),
    rejectedConnections: Number(s.rejected_connections ?? 0),
    evictedKeys: Number(s.evicted_keys ?? 0),
    rdbOk: p.rdb_last_bgsave_status === 'ok',
    aofOk: p.aof_last_write_status === 'ok',
    role: r.role ?? 'unknown',
    slowlog,
    writeProbeError,
  };
}

function classifyWriteError(errMsg) {
  if (!errMsg) return 'OTHER';
  if (errMsg.includes('OOM')) return 'OOM';
  if (errMsg.includes('MISCONF')) return 'MISCONF';
  if (errMsg.includes('NOREPLICAS')) return 'NOREPLICAS';
  return 'OTHER';
}

function analyzeTriage(t) {
  const findings = [];
  if (t.slowlog.some((e) =&gt; /&#92;b(KEYS|EVAL|SMEMBERS|HGETALL|LRANGE)&#92;b/i.test(e.cmd))) {
    findings.push('blocking_command');
  }
  if (classifyWriteError(t.writeProbeError) === 'OOM' || (t.maxmemory &gt; 0 &amp;&amp; t.usedMemory / t.maxmemory &gt;= 0.85)) {
    findings.push('memory_wall_oom');
  }
  if (t.rejectedConnections &gt; 0 || (t.maxclients &gt; 0 &amp;&amp; t.connectedClients / t.maxclients &gt;= 0.75)) {
    findings.push('connection_exhaustion');
  }
  return findings;
}

let srv = await batRedisTam(PORT, [
  '--maxmemory', '3mb',
  '--maxmemory-policy', 'noeviction',
  '--maxclients', '32',
  '--slowlog-log-slower-than', '100',
  '--latency-monitor-threshold', '1',
]);

let incident = null;
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'oncall-triage' });
  incident = await seedIncident(PORT);

  const triage = await runTriageBlock(admin);
  const findings = analyzeTriage(triage);
  const readStillWorks = await admin.get('labflow:sess:0');

  console.log('=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===');
  console.log(&#96;Q1 alive=&#36;{triage.alive} | loading=&#36;{triage.loading} | role=&#36;{triage.role}&#96;);
  console.log(&#96;Q2 slowlog_count=&#36;{triage.slowlog.length} | top_cmd=&#36;{triage.slowlog[0]?.cmd ?? 'none'} | top_client=&#36;{triage.slowlog[0]?.clientName ?? 'none'}&#96;);
  console.log(&#96;Q3 mem_ratio=&#36;{triage.maxmemory ? (triage.usedMemory / triage.maxmemory).toFixed(2) : '0.00'} | policy=&#36;{triage.policy} | evicted=&#36;{triage.evictedKeys} | write_err=&#36;{classifyWriteError(triage.writeProbeError ?? '')} | read_sess0=&#36;{readStillWorks}&#96;);
  console.log(&#96;Q4 clients=&#36;{triage.connectedClients}/&#36;{triage.maxclients} | rejected=&#36;{triage.rejectedConnections} | rdbOk=&#36;{triage.rdbOk} | aofOk=&#36;{triage.aofOk}&#96;);
  console.log(&#96;FINDINGS (&#36;{findings.length}): &#36;{findings.join(', ') || 'none'}&#96;);

  console.log('=== [TASK 1] WRITE ERROR CLASSIFIER ===');
  const samples = [
    "OOM command not allowed when used memory &gt; 'maxmemory'.",
    'MISCONF Redis is configured to save RDB snapshots, but it is currently unable to persist to disk.',
    'NOREPLICAS Not enough good replicas to write.',
  ];
  for (const s of samples) console.log(&#96;  &#36;{classifyWriteError(s)} &lt;- &#36;{s.slice(0, 42)}&#96;);

  const slowBefore = await admin.call('SLOWLOG', 'LEN');
  const statsBefore = parseInfo(await admin.info('stats'));
  await incident.cleanup();
  incident = null;
  await admin.quit();
  admin = null;

  await srv.tat();
  srv = await batRedisTam(PORT, ['--maxmemory', '3mb', '--maxmemory-policy', 'noeviction', '--maxclients', '32', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '1']);
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'after-restart', enableReadyCheck: false });
  const slowAfter = await admin.call('SLOWLOG', 'LEN');
  const statsAfter = parseInfo(await admin.info('stats'));

  console.log('=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===');
  console.log(&#96;Before restart: slowlog_len=&#36;{slowBefore} | rejected_connections=&#36;{statsBefore.rejected_connections}&#96;);
  console.log(&#96;After  restart: slowlog_len=&#36;{slowAfter} | rejected_connections=&#36;{statsAfter.rejected_connections}  &lt;-- EVIDENCE WIPED!&#96;);
} finally {
  if (incident) await incident.cleanup();
  if (admin) admin.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 1] FIVE-MINUTE TRIAGE BLOCK ===
Q1 alive=true | loading=0 | role=master
Q2 slowlog_count=2 | top_cmd=keys labflow:sess:* | top_client=report-cron
Q3 mem_ratio=1.19 | policy=noeviction | evicted=0 | write_err=OOM | read_sess0=ok
Q4 clients=32/32 | rejected=6 | rdbOk=true | aofOk=true
FINDINGS (3): blocking_command, memory_wall_oom, connection_exhaustion
=== [TASK 1] WRITE ERROR CLASSIFIER ===
  OOM &lt;- OOM command not allowed when used memory &gt;
  MISCONF &lt;- MISCONF Redis is configured to save RDB sn
  NOREPLICAS &lt;- NOREPLICAS Not enough good replicas to wri
=== [TASK 1] WHY RESTART-FIRST DESTROYS EVIDENCE ===
Before restart: slowlog_len=2 | rejected_connections=6
After  restart: slowlog_len=0 | rejected_connections=0  &lt;-- EVIDENCE WIPED!</div>

  <p><strong>2. Lời giải đầy đủ Nhiệm vụ 2 (<code>chay/rd-lab-12/giai/02-seven-shapes.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/02-seven-shapes.mjs
// Lời giải Nhiệm vụ 2 (Bài 12.2): Gom nhóm CLIENT LIST, nhận diện đủ 7 hình dáng hỏng hóc,
// khôi phục hàng đợi Stream kẹt bằng XAUTOCLAIM, và xếp chuỗi nhân quả gốc -&gt; ngọn.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19102;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function groupClientsByName(clientListRaw) {
  const counts = new Map();
  for (const line of String(clientListRaw).split('&#92;n')) {
    const t = line.trim();
    if (!t) continue;
    const m = t.match(/&#92;bname=(&#92;S*)/);
    const name = m &amp;&amp; m[1] ? m[1] : '(unnamed)';
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) =&gt; ({ name, count }))
    .sort((a, b) =&gt; b.count - a.count || a.name.localeCompare(b.name));
}

function classifyFailureShape(snap) {
  if (snap.latencyMs &gt; 50 &amp;&amp; snap.opsDrop &amp;&amp; snap.slowlogHit) {
    return {
      shape: 'blocking_command',
      isRedisFault: true,
      immediateAction: 'CLIENT KILL ADDR offending client or stop offending job',
      permanentFix: 'ACL -@dangerous -@slow, replace KEYS/HGETALL with SCAN/HMGET',
    };
  }
  if (snap.writeErr === 'OOM' || snap.memRatio &gt;= 0.95) {
    return {
      shape: 'memory_wall',
      isRedisFault: true,
      immediateAction: 'Run --memkeys then UNLINK or EXPIRE culprit keys',
      permanentFix: 'Alert at 75% maxmemory and separate cache from data instances',
    };
  }
  if (snap.rejectedDelta &gt; 0 || (snap.clientsRatio &gt;= 0.9 &amp;&amp; snap.monotonicGrowth)) {
    return {
      shape: 'connection_leak',
      isRedisFault: true,
      immediateAction: 'Group CLIENT LIST, CLIENT KILL leaked clients, restart leaking service',
      permanentFix: 'Set connectionName per service, reuse client pool, alert at 50% maxclients',
    };
  }
  if (snap.latencyMs &gt; 500 &amp;&amp; !snap.slowlogHit &amp;&amp; snap.forkUsec &gt; 100000) {
    return {
      shape: 'fork_stall',
      isRedisFault: true,
      immediateAction: 'Check LATENCY LATEST (fork) and pause heavy BGSAVE on primary',
      permanentFix: 'Disable THP (never), vm.overcommit_memory=1, move BGSAVE to replica',
    };
  }
  if (snap.redisGreen &amp;&amp; snap.dbSpikeOnTtlPeriod) {
    return {
      shape: 'cache_stampede',
      isRedisFault: false,
      immediateAction: 'Extend hot-key TTL or enable singleflight lock on hot route',
      permanentFix: 'Add TTL jitter, singleflight lock, or stale-while-revalidate',
    };
  }
  if (snap.redisGreen &amp;&amp; snap.cacheDiffersFromDb) {
    return {
      shape: 'silent_stale_cache',
      isRedisFault: false,
      immediateAction: 'DEL affected cache keys and compare cache vs DB directly',
      permanentFix: 'Write DB first then DEL cache, cap staleness with bounded TTL',
    };
  }
  if (snap.redisGreen &amp;&amp; (snap.streamPendingGrowing || snap.blockedClientsZero)) {
    return {
      shape: 'stalled_queue',
      isRedisFault: false,
      immediateAction: 'Restart workers and run XAUTOCLAIM sweeper on pending entries',
      permanentFix: 'Alert on blocked_clients==0, stream lag/pending, and worker heartbeat',
    };
  }
  return { shape: 'unknown', isRedisFault: true, immediateAction: 'Run triage block', permanentFix: 'Investigate' };
}

function traceCausalChain(findings) {
  const rank = {
    unbounded_keys: 1,
    memory_wall: 2,
    eviction_spike: 3,
    cache_stampede: 4,
    connection_exhaustion: 5,
  };
  return [...findings].sort((a, b) =&gt; (rank[a] ?? 99) - (rank[b] ?? 99));
}

async function rescueStalledStream(redis, streamKey, groupName) {
  const res = await redis.call('XAUTOCLAIM', streamKey, groupName, 'worker-rescue', '50', '0-0', 'COUNT', '10');
  const claimed = Array.isArray(res) &amp;&amp; Array.isArray(res[1]) ? res[1] : [];
  let acked = 0;
  for (const entry of claimed) {
    const id = entry[0];
    await redis.xack(streamKey, groupName, id);
    acked++;
  }
  return acked;
}

const srv = await batRedisTam(PORT, ['--maxmemory', '4mb', '--maxmemory-policy', 'noeviction', '--slowlog-log-slower-than', '100']);
const leaked = [];
const named = [];
let admin = null;
try {
  admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'triage-admin' });

  for (let i = 0; i &lt; 6; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT });
    await c.ping();
    leaked.push(c);
  }
  for (let i = 0; i &lt; 2; i++) {
    const c = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
    await c.ping();
    named.push(c);
  }
  const clientListRaw = await admin.call('CLIENT', 'LIST');
  const groups = groupClientsByName(clientListRaw);

  console.log('=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===');
  for (const g of groups) console.log(&#96;  &#36;{g.name}: &#36;{g.count}&#96;);

  const STREAM = 'labflow:jobs';
  const GROUP = 'workers';
  await admin.xgroup('CREATE', STREAM, GROUP, '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 4; i++) await admin.xadd(STREAM, '*', 'job', &#96;booking-&#36;{i}&#96;);
  await admin.xreadgroup('GROUP', GROUP, 'worker-dead', 'COUNT', 2, 'STREAMS', STREAM, '&gt;');
  await sleep(80);

  const beforeInfo = await admin.xinfo('GROUPS', STREAM);
  const toObj = (arr) =&gt; { const o = {}; for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1]; return o; };
  const gBefore = toObj(beforeInfo[0]);
  const rescued = await rescueStalledStream(admin, STREAM, GROUP);
  const gAfter = toObj((await admin.xinfo('GROUPS', STREAM))[0]);

  console.log('=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===');
  console.log(&#96;Before rescue: pending=&#36;{gBefore.pending} | lag=&#36;{gBefore.lag}&#96;);
  console.log(&#96;After  rescue: rescued=&#36;{rescued} | pending=&#36;{gAfter.pending} | lag=&#36;{gAfter.lag}&#96;);

  const cases = [
    { name: 'Case 1', latencyMs: 320, opsDrop: true, slowlogHit: true },
    { name: 'Case 2', writeErr: 'OOM', readOk: true, memRatio: 0.99 },
    { name: 'Case 3', clientsRatio: 0.98, rejectedDelta: 120, monotonicGrowth: true },
    { name: 'Case 4', latencyMs: 1800, slowlogHit: false, forkUsec: 1841204, thpEnabled: 'always' },
    { name: 'Case 5', redisGreen: true, dbSpikeOnTtlPeriod: true },
    { name: 'Case 6', redisGreen: true, cacheDiffersFromDb: true },
    { name: 'Case 7', redisGreen: true, streamPendingGrowing: true, blockedClientsZero: true },
  ];
  console.log('=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===');
  let matched = 0;
  const expected = ['blocking_command', 'memory_wall', 'connection_leak', 'fork_stall', 'cache_stampede', 'silent_stale_cache', 'stalled_queue'];
  cases.forEach((c, idx) =&gt; {
    const r = classifyFailureShape(c);
    if (r.shape === expected[idx]) matched++;
    console.log(&#96;  &#36;{c.name}: shape=&#36;{r.shape} | redisFault=&#36;{r.isRedisFault} | now=&#36;{r.immediateAction}&#96;);
  });
  console.log(&#96;Shapes matched: &#36;{matched}/7&#96;);

  const chain = traceCausalChain(['connection_exhaustion', 'eviction_spike', 'unbounded_keys', 'cache_stampede', 'memory_wall']);
  console.log('=== [TASK 2] CAUSAL CHAIN ORDER ===');
  console.log(&#96;Root -&gt; Symptom: &#36;{chain.join(' -&gt; ')}&#96;);
} finally {
  for (const c of leaked) c.disconnect();
  for (const c of named) c.disconnect();
  if (admin) admin.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 2] SHAPE 3: CLIENT LIST GROUPING ===
  (unnamed): 6
  labflow-api: 2
  triage-admin: 1
=== [TASK 2] SHAPE 7: STALLED STREAM RECOVERY ===
Before rescue: pending=2 | lag=2
After  rescue: rescued=2 | pending=0 | lag=2
=== [TASK 2] SEVEN FAILURE SHAPES MATRIX ===
  Case 1: shape=blocking_command | redisFault=true | now=CLIENT KILL ADDR offending client or stop offending job
  Case 2: shape=memory_wall | redisFault=true | now=Run --memkeys then UNLINK or EXPIRE culprit keys
  Case 3: shape=connection_leak | redisFault=true | now=Group CLIENT LIST, CLIENT KILL leaked clients, restart leaking service
  Case 4: shape=fork_stall | redisFault=true | now=Check LATENCY LATEST (fork) and pause heavy BGSAVE on primary
  Case 5: shape=cache_stampede | redisFault=false | now=Extend hot-key TTL or enable singleflight lock on hot route
  Case 6: shape=silent_stale_cache | redisFault=false | now=DEL affected cache keys and compare cache vs DB directly
  Case 7: shape=stalled_queue | redisFault=false | now=Restart workers and run XAUTOCLAIM sweeper on pending entries
Shapes matched: 7/7
=== [TASK 2] CAUSAL CHAIN ORDER ===
Root -&gt; Symptom: unbounded_keys -&gt; memory_wall -&gt; eviction_spike -&gt; cache_stampede -&gt; connection_exhaustion</div>

  <p><strong>3. Lời giải đầy đủ Nhiệm vụ 3 (<code>chay/rd-lab-12/giai/03-toolkit.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/03-toolkit.mjs
// Lời giải Nhiệm vụ 3 (Bài 12.3): Bật LATENCY monitor, phân biệt --bigkeys vs --memkeys + OBJECT ENCODING,
// đọc lệnh lạ bằng COMMAND INFO/GETKEYS, và thay MONITOR bằng so sánh 2 ảnh chụp INFO commandstats.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19103;

async function runLatencyCheck(redis) {
  await redis.config('SET', 'latency-monitor-threshold', '10');
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 25 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  const doctor = String(await redis.call('LATENCY', 'DOCTOR'));
  await redis.call('LATENCY', 'RESET');
  return {
    eventsCount: latest.length,
    eventName: latest[0]?.[0] ?? 'none',
    doctorHasCommand: doctor.includes('command'),
  };
}

async function inspectHashes(redis, keys) {
  const out = [];
  for (const k of keys) {
    const encoding = String(await redis.call('OBJECT', 'ENCODING', k));
    const bytes = Number(await redis.call('MEMORY', 'USAGE', k, 'SAMPLES', '0'));
    out.push({ key: k, encoding, bytes });
  }
  return out;
}

async function inspectUnknownCommands(redis) {
  const info = await redis.call('COMMAND', 'INFO', 'georadius');
  const flags = Array.isArray(info?.[0]?.[2]) ? info[0][2] : [];
  const evalKeys = await redis.call('COMMAND', 'GETKEYS', 'EVAL', 'return 1', '2', 'labflow:a', 'labflow:b', 'arg1');
  return {
    hasDenyOom: flags.includes('denyoom'),
    hasMovableKeys: flags.includes('movablekeys'),
    evalKeys: Array.isArray(evalKeys) ? evalKeys : [],
  };
}

function parseCommandStats(raw) {
  const map = new Map();
  for (const line of String(raw).split('&#92;n')) {
    const t = line.trim();
    if (!t.startsWith('cmdstat_')) continue;
    const colon = t.indexOf(':');
    const cmd = t.slice('cmdstat_'.length, colon);
    const kv = {};
    for (const part of t.slice(colon + 1).split(',')) {
      const [k, v] = part.split('=');
      kv[k] = Number(v);
    }
    map.set(cmd, { calls: kv.calls ?? 0, usec: kv.usec ?? 0 });
  }
  return map;
}

function diffCommandStats(beforeRaw, afterRaw) {
  const b = parseCommandStats(beforeRaw);
  const a = parseCommandStats(afterRaw);
  const rows = [];
  for (const [cmd, cur] of a.entries()) {
    const prev = b.get(cmd) ?? { calls: 0, usec: 0 };
    const deltaCalls = cur.calls - prev.calls;
    const deltaUsec = cur.usec - prev.usec;
    if (deltaCalls &gt; 0) {
      rows.push({ cmd, deltaCalls, deltaUsec, avgUsec: deltaUsec / deltaCalls });
    }
  }
  return rows.sort((x, y) =&gt; y.deltaUsec - x.deltaUsec);
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'allkeys-lru', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'toolkit-lab' });

  await redis.hset('labflow:hash:compact', 'room', 'A101', 'status', 'open', 'seats', '30');
  const manyFields = [];
  for (let i = 0; i &lt; 600; i++) manyFields.push(&#96;f&#36;{i}&#96;, '1');
  await redis.hset('labflow:hash:many-small', ...manyFields);
  const bigVal = 'X'.repeat(40000);
  await redis.hset('labflow:hash:few-huge', 'blob1', bigVal, 'blob2', bigVal, 'blob3', bigVal, 'blob4', bigVal, 'blob5', bigVal);

  let freqErr = 'none';
  try { await redis.call('OBJECT', 'FREQ', 'labflow:hash:compact'); }
  catch (e) { freqErr = e.message; }
  const idle = await redis.call('OBJECT', 'IDLETIME', 'labflow:hash:compact');

  const bigOut = execFileSync('redis-cli', ['-p', String(PORT), '--bigkeys'], { encoding: 'utf8' });
  const memOut = execFileSync('redis-cli', ['-p', String(PORT), '--memkeys'], { encoding: 'utf8' });
  const bigHashLine = bigOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';
  const memHashLine = memOut.split('&#92;n').filter((l) =&gt; l.includes('Biggest') &amp;&amp; l.includes('hash') &amp;&amp; !l.includes('found so far')).pop()?.trim() ?? 'none';

  const lat = await runLatencyCheck(redis);
  const hashStats = await inspectHashes(redis, ['labflow:hash:compact', 'labflow:hash:many-small', 'labflow:hash:few-huge']);
  const topByteKey = [...hashStats].sort((a, b) =&gt; b.bytes - a.bytes)[0]?.key ?? 'none';
  const cmdInfo = await inspectUnknownCommands(redis);

  const beforeStats = await redis.info('commandstats');
  await redis.set('labflow:sess:secret', 'jwt-token-do-not-leak-991', 'EX', 60);
  for (let i = 0; i &lt; 15; i++) await redis.get('labflow:sess:secret');
  for (let i = 0; i &lt; 3; i++) await redis.hgetall('labflow:hash:many-small');
  const afterStats = await redis.info('commandstats');
  const diffs = diffCommandStats(beforeStats, afterStats);

  console.log('=== [TASK 3] LATENCY FAMILY ===');
  console.log(&#96;events=&#36;{lat.eventsCount} | event=&#36;{lat.eventName} | doctorHasCommand=&#36;{lat.doctorHasCommand}&#96;);

  console.log('=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===');
  console.log(&#96;--bigkeys: &#36;{bigHashLine}&#96;);
  console.log(&#96;--memkeys: &#36;{memHashLine}&#96;);
  for (const h of hashStats) console.log(&#96;  &#36;{h.key} -&gt; encoding=&#36;{h.encoding} | bytes=&#36;{h.bytes}&#96;);
  console.log(&#96;True byte culprit=&#36;{topByteKey} | OBJECT IDLETIME&gt;=0=&#36;{idle &gt;= 0} | OBJECT FREQ on LRU=&#36;{freqErr.split(',')[0]}&#96;);

  console.log('=== [TASK 3] COMMAND INTROSPECTION ===');
  console.log(&#96;georadius denyoom=&#36;{cmdInfo.hasDenyOom} | movablekeys=&#36;{cmdInfo.hasMovableKeys} | EVAL keys=&#36;{cmdInfo.evalKeys.join(',') || 'none'}&#96;);

  console.log('=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===');
  for (const d of diffs.slice(0, 4)) console.log(&#96;  &#36;{d.cmd}: +&#36;{d.deltaCalls} calls | +&#36;{d.deltaUsec} usec | avg=&#36;{d.avgUsec.toFixed(1)} usec&#96;);
  console.log(&#96;Top cost cmd=&#36;{diffs[0]?.cmd ?? 'none'} | leakedSecretInDiff=&#36;{JSON.stringify(diffs).includes('jwt-token')}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 3] LATENCY FAMILY ===
events=1 | event=command | doctorHasCommand=true
=== [TASK 3] --bigkeys vs --memkeys &amp; OBJECT ENCODING ===
--bigkeys: Biggest   hash found "labflow:hash:many-small" has 600 fields
--memkeys: Biggest   hash found "labflow:hash:few-huge" has 246160 bytes
  labflow:hash:compact -&gt; encoding=listpack | bytes=96
  labflow:hash:many-small -&gt; encoding=hashtable | bytes=41896
  labflow:hash:few-huge -&gt; encoding=hashtable | bytes=246160
True byte culprit=labflow:hash:few-huge | OBJECT IDLETIME&gt;=0=true | OBJECT FREQ on LRU=ERR An LFU maxmemory policy is not selected
=== [TASK 3] COMMAND INTROSPECTION ===
georadius denyoom=true | movablekeys=true | EVAL keys=labflow:a,labflow:b
=== [TASK 3] SAFE COMMANDSTATS DIFF (NO MONITOR, NO SECRET LEAK) ===
  hgetall: +3 calls | +115 usec | avg=38.3 usec
  info: +1 calls | +34 usec | avg=34.0 usec
  get: +15 calls | +5 usec | avg=0.3 usec
  set: +1 calls | +4 usec | avg=4.0 usec
Top cost cmd=hgetall | leakedSecretInDiff=false</div>

  <p><strong>4. Lời giải đầy đủ Nhiệm vụ 4 (<code>chay/rd-lab-12/giai/04-monitoring.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/04-monitoring.mjs
// Lời giải Nhiệm vụ 4 (Bài 12.4): Thu thập 12 chỉ số cốt lõi, 8 cảnh báo theo delta + cửa sổ for:,
// xoá 4 cảnh báo nhiễu, và gắn chỉ số phía ứng dụng để bắt sự cố "chỉ số Redis xanh".
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19104;

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split('&#92;n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf(':');
    if (i &gt; 0) out[t.slice(0, i)] = t.slice(i + 1);
  }
  return out;
}

function parseMaxP99Ms(latRaw) {
  let maxUsec = 0;
  for (const line of String(latRaw).split('&#92;n')) {
    const t = line.trim();
    if (!t.startsWith('latency_percentiles_usec_')) continue;
    const m = t.match(/p99=([0-9.]+)/);
    if (m) {
      const v = Number(m[1]);
      if (v &gt; maxUsec) maxUsec = v;
    }
  }
  return maxUsec / 1000;
}

async function collectTwelveMetrics(redis, streamKey, groupName) {
  const [mRaw, cRaw, sRaw, pRaw, rRaw, latRaw, groupsRaw] = await Promise.all([
    redis.info('memory'),
    redis.info('clients'),
    redis.info('stats'),
    redis.info('persistence'),
    redis.info('replication'),
    redis.info('latencystats'),
    redis.xinfo('GROUPS', streamKey),
  ]);
  const m = parseInfo(mRaw);
  const c = parseInfo(cRaw);
  const s = parseInfo(sRaw);
  const p = parseInfo(pRaw);
  const r = parseInfo(rRaw);

  let streamLag = 0;
  let streamPending = 0;
  for (const g of groupsRaw ?? []) {
    const o = {};
    for (let i = 0; i &lt; g.length; i += 2) o[g[i]] = g[i + 1];
    if (o.name === groupName) {
      streamLag = Number(o.lag ?? 0);
      streamPending = Number(o.pending ?? 0);
    }
  }

  const maxmem = Number(m.maxmemory ?? 0);
  const maxcli = Number(c.maxclients ?? 0);
  const isReplica = r.role === 'slave';

  return {
    memRatio: maxmem &gt; 0 ? Number(m.used_memory ?? 0) / maxmem : 0,
    clientRatio: maxcli &gt; 0 ? Number(c.connected_clients ?? 0) / maxcli : 0,
    p99LatencyMs: parseMaxP99Ms(latRaw),
    opsPerSec: Number(s.instantaneous_ops_per_sec ?? 0),
    rejectedConnections: Number(s.rejected_connections ?? 0),
    evictedKeys: Number(s.evicted_keys ?? 0),
    keyspaceHits: Number(s.keyspace_hits ?? 0),
    keyspaceMisses: Number(s.keyspace_misses ?? 0),
    rdbOk: p.rdb_last_bgsave_status === 'ok',
    aofOk: p.aof_last_write_status === 'ok',
    latestForkUsec: Number(s.latest_fork_usec ?? 0),
    rdbLastCowSize: Number(p.rdb_last_cow_size ?? 0),
    masterLinkUp: isReplica ? r.master_link_status === 'up' : true,
    blockedClients: Number(c.blocked_clients ?? 0),
    streamLag,
    streamPending,
    fragRatio: Number(m.mem_fragmentation_ratio ?? 0),
  };
}

function evaluateEightAlerts(prev, curr, dur) {
  const alerts = [];
  if (curr.memRatio &gt; 0.75 &amp;&amp; dur.memHigh &gt;= 10) {
    alerts.push({ alert: 'RedisMemoryHigh', runbook: 'Run triage block + --memkeys + INFO keyspace; UNLINK or EXPIRE' });
  }
  if ((curr.evictedKeys - prev.evictedKeys) &gt; 0) {
    alerts.push({ alert: 'RedisEvictingKeys', runbook: 'Check maxmemory-policy; separate cache from data instances' });
  }
  if (curr.clientRatio &gt; 0.5 &amp;&amp; dur.connHigh &gt;= 15) {
    alerts.push({ alert: 'RedisConnectionsHigh', runbook: 'Group CLIENT LIST by name/addr to isolate connection leak' });
  }
  if ((curr.rejectedConnections - prev.rejectedConnections) &gt; 0) {
    alerts.push({ alert: 'RedisRejectingConnections', runbook: 'CLIENT KILL leaked clients immediately and restart leaking service' });
  }
  if (!curr.rdbOk || !curr.aofOk) {
    alerts.push({ alert: 'RedisPersistenceFailing', runbook: 'Check disk space, permissions, and BGSAVE/AOF logs before MISCONF' });
  }
  if (curr.masterLinkUp === false &amp;&amp; dur.replDown &gt;= 1) {
    alerts.push({ alert: 'RedisReplicationBroken', runbook: 'Inspect INFO replication, masterauth, network, and repl-backlog-size' });
  }
  if (curr.p99LatencyMs &gt; 10 &amp;&amp; dur.latHigh &gt;= 5) {
    alerts.push({ alert: 'RedisLatencyHigh', runbook: 'Check SLOWLOG GET 10 and LATENCY LATEST (command vs fork)' });
  }
  if (curr.blockedClients === 0 &amp;&amp; dur.workersZero &gt;= 5) {
    alerts.push({ alert: 'RedisWorkersGone', runbook: 'Verify worker processes, XINFO GROUPS lag/pending, and run XAUTOCLAIM' });
  }
  return alerts;
}

function auditAlertConfig(alertNames) {
  const noisy = new Set([
    'RedisHitRateLow',
    'RedisFragmentationHigh',
    'RedisHighOps',
    'RedisKeyCountChanged',
  ]);
  const keep = [];
  const remove = [];
  for (const name of alertNames) {
    if (noisy.has(name)) remove.push(name);
    else keep.push(name);
  }
  return { keep, remove };
}

function createAppMetricsObserver() {
  const caches = new Map();
  let heartbeatAgeSec = 0;
  let oldestUnackedSec = 0;
  return {
    recordCache(cacheName, hit, dbMs = 0) {
      const c = caches.get(cacheName) ?? { hits: 0, misses: 0, maxDbMs: 0 };
      if (hit) c.hits++;
      else {
        c.misses++;
        if (dbMs &gt; c.maxDbMs) c.maxDbMs = dbMs;
      }
      caches.set(cacheName, c);
    },
    recordWorkerHeartbeat(ageSec, oldestSec) {
      heartbeatAgeSec = ageSec;
      oldestUnackedSec = oldestSec;
    },
    detectAppIncidents() {
      const out = [];
      for (const [, c] of caches.entries()) {
        if (c.misses &gt;= 20 &amp;&amp; c.maxDbMs &gt;= 200) {
          out.push('app_cache_stampede');
          break;
        }
      }
      if (heartbeatAgeSec &gt;= 60 || oldestUnackedSec &gt;= 60) {
        out.push('app_worker_stalled');
      }
      return out;
    },
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '8mb', '--maxmemory-policy', 'allkeys-lru']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'monitor-lab' });
  await redis.set('labflow:room:A101', 'open', 'EX', 300);
  await redis.get('labflow:room:A101');
  await redis.get('labflow:room:MISSING');

  await redis.xgroup('CREATE', 'labflow:notify', 'mailers', '0', 'MKSTREAM');
  for (let i = 1; i &lt;= 5; i++) await redis.xadd('labflow:notify', '*', 'msg', &#96;alert-&#36;{i}&#96;);
  await redis.xreadgroup('GROUP', 'mailers', 'mailer-1', 'COUNT', 2, 'STREAMS', 'labflow:notify', '&gt;');

  const live = await collectTwelveMetrics(redis, 'labflow:notify', 'mailers');
  console.log('=== [TASK 4] LIVE 12-METRIC COLLECTOR ===');
  console.log(&#96;memRatio=&#36;{live.memRatio.toFixed(4)} | clientRatio=&#36;{live.clientRatio.toFixed(4)} | p99Ms=&#36;{live.p99LatencyMs.toFixed(3)} | rdbOk=&#36;{live.rdbOk} | aofOk=&#36;{live.aofOk}&#96;);
  console.log(&#96;hits=&#36;{live.keyspaceHits} | misses=&#36;{live.keyspaceMisses} | blocked=&#36;{live.blockedClients} | streamLag=&#36;{live.streamLag} | streamPending=&#36;{live.streamPending}&#96;);

  const prevHealthy = { memRatio: 0.42, clientRatio: 0.12, p99LatencyMs: 0.8, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 4 };
  const currHealthy = { ...prevHealthy, evictedKeys: 50 };
  const healthyAlerts = evaluateEightAlerts(prevHealthy, currHealthy, { memHigh: 0, connHigh: 0, replDown: 0, latHigh: 0, workersZero: 0 });

  const prevInc = { memRatio: 0.78, clientRatio: 0.55, p99LatencyMs: 18, rejectedConnections: 0, evictedKeys: 50, rdbOk: true, aofOk: true, masterLinkUp: true, blockedClients: 0 };
  const currInc = { memRatio: 0.82, clientRatio: 0.60, p99LatencyMs: 22, rejectedConnections: 3, evictedKeys: 55, rdbOk: false, aofOk: true, masterLinkUp: false, blockedClients: 0 };
  const incAlerts = evaluateEightAlerts(prevInc, currInc, { memHigh: 12, connHigh: 20, replDown: 2, latHigh: 7, workersZero: 6 });

  console.log('=== [TASK 4] EIGHT ACTIONABLE ALERTS ===');
  console.log(&#96;Healthy with old evicted=50 (delta=0): firing=&#36;{healthyAlerts.length}&#96;);
  console.log(&#96;Multi-fault incident: firing=&#36;{incAlerts.length}/8 | hasRunbooks=&#36;{incAlerts.every((a) =&gt; a.runbook &amp;&amp; a.runbook !== 'none')}&#96;);
  console.log(&#96;Fired names: &#36;{incAlerts.map((a) =&gt; a.alert).join(', ')}&#96;);

  const audit = auditAlertConfig([
    'RedisMemoryHigh', 'RedisHitRateLow', 'RedisEvictingKeys', 'RedisFragmentationHigh',
    'RedisConnectionsHigh', 'RedisHighOps', 'RedisKeyCountChanged', 'RedisLatencyHigh',
  ]);
  console.log('=== [TASK 4] DELETE 4 NOISY ALERTS ===');
  console.log(&#96;Keep (&#36;{audit.keep.length}): &#36;{audit.keep.join(', ')}&#96;);
  console.log(&#96;Delete (&#36;{audit.remove.length}): &#36;{audit.remove.join(', ')}&#96;);

  const obs = createAppMetricsObserver();
  for (let i = 0; i &lt; 25; i++) obs.recordCache('room-list', false, 280);
  obs.recordWorkerHeartbeat(125, 190);
  const appFindings = obs.detectAppIncidents();
  console.log('=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===');
  console.log(&#96;Redis server alerts: &#36;{healthyAlerts.length} | App incidents caught: &#36;{appFindings.join(', ') || 'none'}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 4] LIVE 12-METRIC COLLECTOR ===
memRatio=0.1249 | clientRatio=0.0001 | p99Ms=0.074 | rdbOk=true | aofOk=true
hits=3 | misses=1 | blocked=0 | streamLag=3 | streamPending=2
=== [TASK 4] EIGHT ACTIONABLE ALERTS ===
Healthy with old evicted=50 (delta=0): firing=0
Multi-fault incident: firing=8/8 | hasRunbooks=true
Fired names: RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisRejectingConnections, RedisPersistenceFailing, RedisReplicationBroken, RedisLatencyHigh, RedisWorkersGone
=== [TASK 4] DELETE 4 NOISY ALERTS ===
Keep (4): RedisMemoryHigh, RedisEvictingKeys, RedisConnectionsHigh, RedisLatencyHigh
Delete (4): RedisHitRateLow, RedisFragmentationHigh, RedisHighOps, RedisKeyCountChanged
=== [TASK 4] APPLICATION METRICS (CATCHES GREEN-REDIS FAULTS) ===
Redis server alerts: 0 | App incidents caught: app_cache_stampede, app_worker_stalled</div>

  <p><strong>5. Lời giải đầy đủ Nhiệm vụ 5 (<code>chay/rd-lab-12/giai/05-ten-rules.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/05-ten-rules.mjs
// Lời giải Nhiệm vụ 5 (Bài 12.5): Dịch vụ rút gọn URL LabFlow tuân thủ 10 luật sống sót,
// bộ kiểm toán 10 luật và kiểm tra tương thích Redis 7.4+ / Valkey lúc chạy.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19105;
const SECRET = 'LabFlowProdSecret256BitsForChapter12Lab';

function addJitter(baseTtlSec, ratio = 0.15) {
  return baseTtlSec + Math.floor(Math.random() * Math.max(1, Math.floor(baseTtlSec * ratio)));
}

async function createShortUrl(redis, code, targetUrl, baseTtlSec = 3600) {
  const ttl = addJitter(baseTtlSec, 0.15);
  const ok = await redis.set(&#96;labflow:url:&#36;{code}&#96;, targetUrl, 'EX', ttl, 'NX');
  return { created: ok === 'OK', ttl: await redis.ttl(&#96;labflow:url:&#36;{code}&#96;) };
}

async function recordRedirect(redis, code, visitorId, day) {
  const uvKey = &#96;labflow:uv:&#36;{code}:&#36;{day}&#96;;
  const statsKey = &#96;labflow:stats:&#36;{code}&#96;;
  const topKey = &#96;labflow:top:&#36;{day}&#96;;
  await redis.pfadd(uvKey, visitorId);
  await redis.expire(uvKey, 86400);
  await redis.hincrby(statsKey, 'clicks', 1);
  await redis.call('HEXPIRE', statsKey, '86400', 'FIELDS', '1', 'clicks');
  await redis.xadd('labflow:events', 'MAXLEN', '~', '100', '*', 'code', code, 'visitor', visitorId);
  await redis.zincrby(topKey, 1, code);
  await redis.zremrangebyrank(topKey, 0, -101);
  await redis.expire(topKey, 86400);
}

async function updateTargetUrl(redis, dbMap, code, newUrl) {
  dbMap.set(code, newUrl);
  await redis.del(&#96;labflow:url:&#36;{code}&#96;);
}

function auditTenRules(state) {
  const violations = [];
  if (state.noTtlKeys &gt; 0) violations.push('rule1_missing_ttl');
  if (state.sawKeysCommand) violations.push('rule2_on_command_keys');
  if (state.streamLen &gt; state.streamCap) violations.push('rule7_unbounded_collection');
  const ratio = state.maxmemoryMB / state.hostRamMB;
  if (ratio &gt; 0.7) violations.push('rule8_maxmemory_above_70pct_no_fork_headroom');
  if (!state.hasAuth) violations.push('rule9_no_auth');
  return { passed: violations.length === 0, violations };
}

async function checkEngineCompatibility(redis) {
  const serverRaw = await redis.info('server');
  let version = 'unknown';
  for (const line of serverRaw.split('&#92;n')) {
    const t = line.trim();
    if (t.startsWith('redis_version:')) version = t.split(':')[1];
  }
  const hexpireInfo = await redis.call('COMMAND', 'INFO', 'hexpire');
  const supportsHexpire = Array.isArray(hexpireInfo) &amp;&amp; hexpireInfo[0] !== null;
  return { version, supportsHexpire };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'volatile-lru', '--requirepass', SECRET]);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, password: SECRET, connectionName: 'ten-rules-lab' });
  const fakeDb = new Map([['lab12', 'https://cuongthai.com/courses/redis']]);

  const jitters = Array.from({ length: 10 }, () =&gt; addJitter(3600, 0.15));
  const uniqueJitters = new Set(jitters).size;

  const first = await createShortUrl(redis, 'lab12', 'https://cuongthai.com/courses/redis', 3600);
  const dup = await createShortUrl(redis, 'lab12', 'https://evil.example', 3600);

  for (let i = 1; i &lt;= 12; i++) await recordRedirect(redis, 'lab12', &#96;sv-&#36;{i % 8}&#96;, '2026-12-07');
  const uv = await redis.pfcount('labflow:uv:lab12:2026-12-07');
  const clicks = await redis.hget('labflow:stats:lab12', 'clicks');
  const fieldTtl = await redis.call('HTTL', 'labflow:stats:lab12', 'FIELDS', '1', 'clicks');
  const topScore = await redis.zscore('labflow:top:2026-12-07', 'lab12');
  const streamLen = await redis.xlen('labflow:events');

  await updateTargetUrl(redis, fakeDb, 'lab12', 'https://cuongthai.com/courses/redis?v=2');
  const cacheAfterUpdate = await redis.get('labflow:url:lab12');

  const compat = await checkEngineCompatibility(redis);
  const badAudit = auditTenRules({ noTtlKeys: 40, sawKeysCommand: true, streamLen: 500000, streamCap: 1000, maxmemoryMB: 5600, hostRamMB: 6144, hasAuth: false });
  const goodAudit = auditTenRules({ noTtlKeys: 0, sawKeysCommand: false, streamLen: streamLen, streamCap: 1000, maxmemoryMB: 4096, hostRamMB: 6144, hasAuth: true });

  console.log('=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===');
  console.log(&#96;Jitter unique values (of 10): &#36;{uniqueJitters} | first.created=&#36;{first.created} | first.ttl&gt;0=&#36;{first.ttl &gt; 0} | dup.created=&#36;{dup.created}&#96;);
  console.log(&#96;HLL uv=&#36;{uv} | hash clicks=&#36;{clicks} | HEXPIRE HTTL&gt;0=&#36;{Array.isArray(fieldTtl) &amp;&amp; fieldTtl[0] &gt; 0} | zset score=&#36;{topScore} | streamLen=&#36;{streamLen}&#96;);
  console.log(&#96;After updateTargetUrl: db=&#36;{fakeDb.get('lab12')} | cacheDeleted=&#36;{cacheAfterUpdate === null}&#96;);

  console.log('=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===');
  console.log(&#96;Bad  setup: passed=&#36;{badAudit.passed} | violations=&#36;{badAudit.violations.join(',')}&#96;);
  console.log(&#96;Good setup: passed=&#36;{goodAudit.passed} | violations=&#36;{goodAudit.violations.join(',') || 'none'}&#96;);
  console.log(&#96;Engine check: version=&#36;{compat.version} | supportsHexpire=&#36;{compat.supportsHexpire}&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 5] SHORTENER FOLLOWING 10 SURVIVAL RULES ===
Jitter unique values (of 10): 10 | first.created=true | first.ttl&gt;0=true | dup.created=false
HLL uv=8 | hash clicks=12 | HEXPIRE HTTL&gt;0=true | zset score=12 | streamLen=12
After updateTargetUrl: db=https://cuongthai.com/courses/redis?v=2 | cacheDeleted=true
=== [TASK 5] TEN-RULES AUDIT &amp; ENGINE COMPATIBILITY ===
Bad  setup: passed=false | violations=rule1_missing_ttl,rule2_on_command_keys,rule7_unbounded_collection,rule8_maxmemory_above_70pct_no_fork_headroom,rule9_no_auth
Good setup: passed=true | violations=none
Engine check: version=8.2.2 | supportsHexpire=true</div>

  <p><strong>6. Lời giải đầy đủ Nhiệm vụ 6 (<code>chay/rd-lab-12/giai/06-incident-drill.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/06-incident-drill.mjs
// Lời giải Nhiệm vụ 6 (Tổng hợp Chương 12): Đã vá đủ 5 lỗi ẩn -&gt; DRILL RESULT: 5/5 passed.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = 19106;

async function fixBug1SafeTriage(redis) {
  const slow = await redis.call('SLOWLOG', 'GET', '5');
  const [, batch] = await redis.scan('0', 'MATCH', 'labflow:sess:*', 'COUNT', '100');
  return { usedKeys: false, preservedSlowlog: slow.length &gt; 0, sampledCount: batch.length };
}

function fixBug2CausalDiagnosis(snapshot) {
  const findings = [];
  if (snapshot.unboundedKeys) findings.push('unbounded_keys');
  if (snapshot.writeOom) findings.push('memory_wall');
  if (snapshot.streamPendingGrowing) findings.push('stalled_queue');
  if (snapshot.rejectedDelta &gt; 0) findings.push('connection_exhaustion');
  return findings;
}

async function fixBug3SafeToolkit(redis) {
  const useMonitor = false;
  await redis.config('SET', 'latency-monitor-threshold', '10');
  await redis.eval("local t0=redis.call('TIME') local s0=tonumber(t0[1])*1000+tonumber(t0[2])/1000 while true do local t=redis.call('TIME') if (tonumber(t[1])*1000+tonumber(t[2])/1000 - s0) &gt;= 20 then break end end return 1", 0);
  const latest = await redis.call('LATENCY', 'LATEST');
  return { useMonitor, latencyTracked: latest.length &gt; 0, eventName: latest[0]?.[0] ?? 'none' };
}

function fixBug4MonitoringPolicy() {
  return {
    memoryAlertThreshold: 0.75,
    evictedAlertUsesDelta: true,
    enabledAlerts: ['RedisMemoryHigh', 'RedisEvictingKeys', 'RedisConnectionsHigh', 'RedisRejectingConnections', 'RedisPersistenceFailing', 'RedisReplicationBroken', 'RedisLatencyHigh', 'RedisWorkersGone'],
    hasAppMetrics: true,
  };
}

async function fixBug5SurvivalRules(redis) {
  await redis.set('labflow:drill:cache', 'v1', 'EX', 300);
  for (let i = 0; i &lt; 30; i++) await redis.xadd('labflow:drill:stream', 'MAXLEN', '=', '10', '*', 'n', String(i));
  const hostRamMB = 6144;
  const plannedMaxmemoryMB = 3994; // ~65% của 6144 MB -&gt; chừa 35% cho fork
  return {
    keyTtl: await redis.ttl('labflow:drill:cache'),
    streamLen: await redis.xlen('labflow:drill:stream'),
    maxmemoryRatio: plannedMaxmemoryMB / hostRamMB,
  };
}

const srv = await batRedisTam(PORT, ['--maxmemory', '16mb', '--slowlog-log-slower-than', '100', '--latency-monitor-threshold', '0']);
let redis = null;
try {
  redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'drill-runner' });
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.set(&#96;labflow:sess:&#36;{i}&#96;, '1', 'EX', 600);
  await pipe.exec();
  await redis.eval('local s=0 for i=1,50000 do s=s+i end return s', 0);

  const r1 = await fixBug1SafeTriage(redis);
  const c1 = !r1.usedKeys &amp;&amp; r1.preservedSlowlog &amp;&amp; r1.sampledCount &gt; 0;

  const r2 = fixBug2CausalDiagnosis({ unboundedKeys: true, writeOom: true, rejectedDelta: 45, streamPendingGrowing: true });
  const c2 = r2.length === 4 &amp;&amp; r2[0] === 'unbounded_keys' &amp;&amp; r2.includes('memory_wall') &amp;&amp; r2.includes('stalled_queue') &amp;&amp; r2[r2.length - 1] === 'connection_exhaustion';

  const r3 = await fixBug3SafeToolkit(redis);
  const c3 = !r3.useMonitor &amp;&amp; r3.latencyTracked &amp;&amp; r3.eventName === 'command';

  const r4 = fixBug4MonitoringPolicy();
  const noisy = ['RedisHitRateLow', 'RedisFragmentationHigh', 'RedisHighOps', 'RedisKeyCountChanged'];
  const c4 = r4.memoryAlertThreshold &lt;= 0.75 &amp;&amp; r4.evictedAlertUsesDelta &amp;&amp; !r4.enabledAlerts.some((a) =&gt; noisy.includes(a)) &amp;&amp; r4.hasAppMetrics;

  const r5 = await fixBug5SurvivalRules(redis);
  const c5 = r5.keyTtl &gt; 0 &amp;&amp; r5.streamLen &lt;= 15 &amp;&amp; r5.maxmemoryRatio &gt;= 0.6 &amp;&amp; r5.maxmemoryRatio &lt;= 0.7;

  const checks = [
    ['Check 1 (12.1 Safe triage, no KEYS/RESET)', c1],
    ['Check 2 (12.2 Multi-shape causal chain)', c2],
    ['Check 3 (12.3 LATENCY on, no MONITOR)', c3],
    ['Check 4 (12.4 75% + delta + no noisy + app)', c4],
    ['Check 5 (12.5 TTL + capped stream + 60-70% RAM)', c5],
  ];
  let pass = 0;
  console.log('=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===');
  for (const [label, ok] of checks) {
    if (ok) pass++;
    console.log(&#96;  [&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  }
  console.log(&#96;DRILL RESULT: &#36;{pass}/5 passed&#96;);
} finally {
  if (redis) redis.disconnect();
  await srv.tat();
}</code></pre>
  <div class="out">=== [TASK 6] LABFLOW 2AM INCIDENT DRILL ===
  [PASS] Check 1 (12.1 Safe triage, no KEYS/RESET)
  [PASS] Check 2 (12.2 Multi-shape causal chain)
  [PASS] Check 3 (12.3 LATENCY on, no MONITOR)
  [PASS] Check 4 (12.4 75% + delta + no noisy + app)
  [PASS] Check 5 (12.5 TTL + capped stream + 60-70% RAM)
DRILL RESULT: 5/5 passed</div>

  <p><strong>6B. Lời giải Nhiệm vụ 6 Phần B — Ca chẩn đoán sống (<code>chay/rd-lab-12/giai/06b-live-diagnosis.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// chay/rd-lab-12/giai/06b-live-diagnosis.mjs
// Lời giải Nhiệm vụ 6 Phần B: Chạy thật các lệnh redis-cli -p 19107 vào ca sự cố sống
// 06b-live-mystery.mjs, rút ra 4 hình dáng hỏng hóc + hành động xử lý tức thời &amp; vĩnh viễn.
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const PORT = '19107';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mysteryScript = path.resolve(__dirname, '../khoi-dau/06b-live-mystery.mjs');

function cli(...args) {
  return execFileSync('redis-cli', ['-p', PORT, ...args], { encoding: 'utf8' }).trim();
}

const child = spawn(process.execPath, [mysteryScript], {
  env: { ...process.env, HOLD_SEC: '20' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

try {
  // Đợi server sống in banner sẵn sàng
  await new Promise((resolve, reject) =&gt; {
    let out = '';
    child.stdout.on('data', (chunk) =&gt; {
      out += chunk.toString();
      if (out.includes('LIVE MYSTERY INCIDENT')) resolve();
    });
    child.on('exit', (code) =&gt; reject(new Error(&#96;Mystery server exited early (&#36;{code})&#96;)));
  });

  const infoMem = cli('INFO', 'memory').split('&#92;n').filter((l) =&gt; /^(used_memory_human|maxmemory_human|maxmemory_policy):/.test(l.trim())).map((l) =&gt; l.trim());
  const infoCli = cli('INFO', 'clients').split('&#92;n').filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l.trim())).map((l) =&gt; l.trim());
  const slowRaw = cli('SLOWLOG', 'GET', '5');
  const latRaw = cli('LATENCY', 'LATEST');
  const clientListRaw = cli('CLIENT', 'LIST');
  const xinfoRaw = cli('XINFO', 'GROUPS', 'labflow:emails');
  const writeProbe = cli('SET', 'triage:probe', '1', 'EX', '5');

  // Gom nhóm CLIENT LIST theo name=
  const counts = {};
  for (const line of clientListRaw.split('&#92;n')) {
    const m = line.match(/&#92;bname=(&#92;S*)/);
    if (!m) continue;
    const name = m[1] || '(unnamed)';
    counts[name] = (counts[name] ?? 0) + 1;
  }
  const topClients = Object.entries(counts).sort((a, b) =&gt; b[1] - a[1]).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(', ');

  // Trích tên sự kiện đầu tiên từ LATENCY LATEST
  const latLines = latRaw.split('&#92;n').map((l) =&gt; l.trim()).filter(Boolean);
  const latEvent = latLines[0] ?? 'none';

  // Trích pending &amp; lag từ XINFO GROUPS
  const xLines = xinfoRaw.split('&#92;n').map((l) =&gt; l.trim());
  const pendingVal = xLines[xLines.indexOf('pending') + 1] ?? '?';
  const lagVal = xLines[xLines.indexOf('lag') + 1] ?? '?';

  console.log('=== [TASK 6B] LIVE REDIS-CLI DIAGNOSTIC EVIDENCE (PORT 19107) ===');
  console.log(&#96;INFO memory  -&gt; &#36;{infoMem.join(' | ')}&#96;);
  console.log(&#96;INFO clients -&gt; &#36;{infoCli.join(' | ')}&#96;);
  console.log(&#96;Write probe  -&gt; &#36;{writeProbe}&#96;);
  console.log(&#96;SLOWLOG top  -&gt; contains keys=&#36;{slowRaw.includes('keys')} | contains eval=&#36;{slowRaw.includes('eval')} | client=billing-export:&#36;{slowRaw.includes('billing-export')}&#96;);
  console.log(&#96;LATENCY      -&gt; event=&#36;{latEvent}&#96;);
  console.log(&#96;CLIENT LIST  -&gt; &#36;{topClients}&#96;);
  console.log(&#96;XINFO GROUPS -&gt; group=senders | pending=&#36;{pendingVal} | lag=&#36;{lagVal}&#96;);

  console.log('=== [TASK 6B] DIAGNOSED SHAPES &amp; REMEDIATION ===');
  console.log('1. blocking_command  -&gt; Evidence: SLOWLOG (keys + eval by billing-export) &amp; LATENCY (command) | Now: stop/kill billing-export | Permanent: replace KEYS with SCAN and bound Lua');
  console.log('2. memory_wall       -&gt; Evidence: used_memory near maxmemory (3M, noeviction) &amp; SET -&gt; OOM | Now: run --memkeys then UNLINK labflow:tmp:dump:* | Permanent: require EX TTL on every temp key');
  console.log('3. connection_leak   -&gt; Evidence: CLIENT LIST shows 12+ (unnamed) sockets | Now: CLIENT KILL leaked sockets &amp; restart leaking app | Permanent: share singleton ioredis pool + set connectionName');
  console.log('4. stalled_queue     -&gt; Evidence: blocked_clients=0 while labflow:emails has pending=3, lag=2 | Now: restart email-worker &amp; run XAUTOCLAIM + XACK | Permanent: add worker heartbeat/pending alerts');
} finally {
  child.kill('SIGTERM');
  await new Promise((r) =&gt; child.once('exit', r));
}</code></pre>
  <div class="out">=== [TASK 6B] LIVE REDIS-CLI DIAGNOSTIC EVIDENCE (PORT 19107) ===
INFO memory  -&gt; used_memory_human:2.95M | maxmemory_human:3.00M | maxmemory_policy:noeviction
INFO clients -&gt; connected_clients:15 | maxclients:32 | blocked_clients:0
Write probe  -&gt; OOM command not allowed when used memory &gt; 'maxmemory'.
SLOWLOG top  -&gt; contains keys=true | contains eval=true | client=billing-export:true
LATENCY      -&gt; event=command
CLIENT LIST  -&gt; (unnamed)=13, labflow-api=2
XINFO GROUPS -&gt; group=senders | pending=3 | lag=2
=== [TASK 6B] DIAGNOSED SHAPES &amp; REMEDIATION ===
1. blocking_command  -&gt; Evidence: SLOWLOG (keys + eval by billing-export) &amp; LATENCY (command) | Now: stop/kill billing-export | Permanent: replace KEYS with SCAN and bound Lua
2. memory_wall       -&gt; Evidence: used_memory near maxmemory (3M, noeviction) &amp; SET -&gt; OOM | Now: run --memkeys then UNLINK labflow:tmp:dump:* | Permanent: require EX TTL on every temp key
3. connection_leak   -&gt; Evidence: CLIENT LIST shows 12+ (unnamed) sockets | Now: CLIENT KILL leaked sockets &amp; restart leaking app | Permanent: share singleton ioredis pool + set connectionName
4. stalled_queue     -&gt; Evidence: blocked_clients=0 while labflow:emails has pending=3, lag=2 | Now: restart email-worker &amp; run XAUTOCLAIM + XACK | Permanent: add worker heartbeat/pending alerts</div>

  <p><strong>Vì sao từng quyết định trong lời giải lại quan trọng:</strong> (1) Chạy trọn khối phân loại trước khi khởi động lại giữ nguyên bằng chứng <code>SLOWLOG</code>, <code>LATENCY</code> và <code>rejected_connections</code> để sự cố không lặp lại vào tuần sau; (2) tách bốn hình dáng lỗi Redis khỏi ba hình dáng lỗi ứng dụng giúp bạn không tốn cả tiếng tinh chỉnh Redis trong khi gốc bệnh là giẫm đạp, cache ôi hay worker chết; (3) lấy hiệu hai ảnh chụp <code>INFO commandstats</code> cho thấy chi phí từng lệnh mà không chịu mức tụt ~50% thông lượng hay rò token của <code>MONITOR</code>; (4) cảnh báo theo hiệu tăng (<code>increase &gt; 0</code>) kèm cửa sổ <code>for:</code> và runbook xoá sạch tình trạng mệt mỏi cảnh báo; và (5) kiểm tra <code>COMMAND INFO hexpire</code> lúc khởi động bắt sớm độ vênh phiên bản giữa Redis 7.4+ và Valkey trước khi traffic thật chạm tới.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Viết công cụ CLI phân loại sự cố thật cho VPS của bạn (Bài 12.1 &amp; 12.3):</strong> Viết một script độc lập <code>triage-redis.mjs</code> nhận biến môi trường <code>REDIS_URL</code>, chạy trọn khối phân loại cộng thêm phép so sánh <code>INFO commandstats</code> trong 5 giây, lưu gói bằng chứng JSON có dấu thời gian ra <code>/tmp/redis-triage-&lt;ts&gt;.json</code> và in bản tóm tắt gọn một màn hình mà không chạy bất kỳ lệnh chặn hay ghi sửa nào. <strong>Đạt khi:</strong> Chạy trên Redis thử nghiệm hoàn tất dưới 6 giây và <code>INFO commandstats</code> ghi nhận 0 lượt <code>KEYS</code>/<code>MONITOR</code>/<code>FLUSHALL</code>.</li>
  <li><strong>Tự tái hiện cú khựng <code>fork</code> và đo <code>--intrinsic-latency</code> trên máy thật (Bài 12.2 &amp; 12.3):</strong> Trên Redis cục bộ đã nạp khoảng 100 MB khoá, đặt <code>latency-monitor-threshold 1</code>, kích hoạt <code>BGSAVE</code> trong lúc ghi liên tục, rồi đọc <code>LATENCY LATEST</code>, <code>INFO stats | grep latest_fork_usec</code> và <code>INFO persistence | grep rdb_last_cow_size</code>; chạy thêm <code>redis-cli --intrinsic-latency 10</code> ngay trên chính máy đó để biết sàn độ trễ hệ điều hành. <strong>Đạt khi:</strong> Bạn ghi lại được cả sàn độ trễ máy chủ (micro-giây) lẫn sự kiện <code>fork</code> và số byte <code>rdb_last_cow_size</code> thật trên máy mình.</li>
  <li><strong>Sinh tệp luật Prometheus kèm bài kiểm thử cửa sổ <code>for:</code> (Bài 12.4):</strong> Mở rộng <code>04-monitoring.mjs</code> xuất tệp <code>rules.yml</code> hợp lệ cho đủ 8 cảnh báo (có mệnh đề <code>for:</code> và <code>annotations.runbook_url</code>), rồi viết bài test chứng minh một đợt RAM chạm 80% trong 3 phút <em>không</em> gọi trực ca, còn 78% kéo dài 11 phút thì <em>có</em> nổ cảnh báo. <strong>Đạt khi:</strong> Cả hai ca kiểm thử (chặn đợt vọt thoáng qua và nổ khi kéo dài) đều xanh.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Toàn bộ sáu nhiệm vụ ánh xạ thẳng sang công việc trực ca (on-call) backend, viết bản tường trình sự cố (post-mortem), rà soát cảnh báo Prometheus/Grafana, và kiểm toán sẵn sàng production cho đội Node.js/Express hoặc Spring Boot chạy trên VPS hay Kubernetes.</p>
<ol>
  <li><strong>Câu hỏi phỏng vấn 1: "2 giờ sáng cảnh báo báo 'Redis chậm'. Năm phút đầu bạn làm gì — có nên restart Redis ngay cho nhanh hết lỗi không?"</strong><br><em>Trả lời mẫu:</em> Tuyệt đối không restart trước — vì restart xoá sạch <code>SLOWLOG</code>, <code>LATENCY</code>, <code>CLIENT LIST</code> và mọi bộ đếm <code>INFO</code>, có thể làm mất lượt ghi mới nhất, và biến sự cố cục bộ thành thời gian chết toàn phần lúc nạp lại AOF (<code>-LOADING</code>). Thay vào đó, dán trọn khối phân loại an toàn trả lời 4 câu theo thứ tự: (1) còn sống không (<code>PING</code>, <code>loading:</code>); (2) có bận không (<code>--latency</code>, <code>SLOWLOG GET</code>, <code>instantaneous_ops_per_sec</code> — độ trễ cao + ops thấp là lệnh chặn <code>O(N)</code>); (3) có đầy không (<code>used_memory/maxmemory</code>, <code>evicted_keys</code>, chữ lỗi <code>OOM</code>/<code>MISCONF</code>/<code>NOREPLICAS</code>); (4) kết nối được không (<code>connected_clients/maxclients</code>, <code>rejected_connections</code>, <code>blocked_clients</code>). Ghi hết mọi bất thường rồi lần chuỗi nhân quả trước khi xử lý.</li>
  <li><strong>Câu hỏi phỏng vấn 2: "Mọi chỉ số Redis đều xanh — độ trễ dưới 1 ms, RAM dư dả — nhưng CPU PostgreSQL cứ 5 phút lại vọt 100% và email nền không chạy nữa. Liệu có liên quan tới Redis không?"</strong><br><em>Trả lời mẫu:</em> Có — ba trên bảy hình dáng hỏng hóc kinh điển đều cho chỉ số máy chủ Redis màu xanh vì lỗi nằm ở cách ứng dụng dùng Redis: <em>giẫm đạp bộ đệm</em> (khoá nóng hết hạn mỗi 5 phút khiến hàng trăm request đổ thẳng xuống PostgreSQL — chữa bằng jitter, khoá một-lượt-duy-nhất hoặc phục vụ đồ ôi làm mới nền), <em>bộ đệm ôi âm thầm</em>, và <em>hàng đợi đã dừng</em> (worker chết nên <code>XINFO GROUPS</code> có <code>lag</code>/<code>pending</code> leo lên hoặc hàng đợi list có <code>blocked_clients:0</code> — chữa bằng khởi động lại worker + bộ quét <code>XAUTOCLAIM</code>). Cách bắt sớm là gắn chỉ số phía ứng dụng: đếm trúng/trượt + độ trễ DB theo từng cache và nhịp tim worker.</li>
  <li><strong>Câu hỏi phỏng vấn 3: "Vì sao không nên chạy <code>redis-cli MONITOR</code> trên máy production đang bận, và thay bằng cách nào an toàn hơn?"</strong><br><em>Trả lời mẫu:</em> <code>MONITOR</code> bắt luồng đơn Redis định dạng và gửi toàn bộ lệnh của mọi client ra mạng — làm giảm khoảng 50% thông lượng, làm phình bộ đệm đầu ra của khách (tính vào <code>maxmemory</code>), và in thẳng dữ liệu nhạy cảm như token phiên lên màn hình. Cách thay thế an toàn là chụp hai lần <code>INFO commandstats</code> cách nhau 10 giây rồi lấy hiệu <code>calls</code> và <code>usec</code> theo từng lệnh — gần như không tốn tài nguyên, không lộ giá trị, và vẫn chỉ đích danh lệnh nào đang ngốn thời gian nhất.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Triage block (khối lệnh phân loại)</span><span class="v">Một lần dán an toàn gồm <code>PING</code>, <code>--latency</code>, các mục <code>INFO</code> và <code>SLOWLOG GET</code> chạy trước khi hành động.</span></div>
  <div class="kv"><span class="k">Causal chain (chuỗi nhân quả)</span><span class="v">Chuỗi mắt xích nối từ nguyên nhân gốc (vd khoá không TTL) tới triệu chứng ồn ào cuối cùng (vd từ chối kết nối).</span></div>
  <div class="kv"><span class="k">--memkeys vs --bigkeys (quét theo byte / số phần tử)</span><span class="v">Hai cờ dùng <code>SCAN</code> an toàn để tìm khoá lớn nhất theo dung lượng byte thật so với theo số phần tử.</span></div>
  <div class="kv"><span class="k">INFO commandstats diff (so hiệu thống kê lệnh)</span><span class="v">Lấy hiệu hai ảnh chụp <code>INFO commandstats</code> để thấy số lượt gọi và micro-giây từng lệnh mà không cần <code>MONITOR</code>.</span></div>
  <div class="kv"><span class="k">latency-monitor-threshold (ngưỡng theo dõi độ trễ)</span><span class="v">Ngưỡng mili-giây (mặc định <code>0</code> = tắt) phải bật lên thì <code>LATENCY LATEST</code> và <code>LATENCY DOCTOR</code> mới ghi đợt vọt theo sự kiện.</span></div>
  <div class="kv"><span class="k">Alert fatigue (mệt mỏi cảnh báo)</span><span class="v">Trạng thái đội trực ca quen tay gạt bỏ cảnh báo Redis vì có quá nhiều báo động nhiễu không cần xử lý.</span></div>
  <div class="kv"><span class="k">Application metrics (chỉ số phía ứng dụng)</span><span class="v">Trúng/trượt theo từng cache, độ trễ DB khi trượt và nhịp tim/tuổi pending của worker — cách duy nhất thấy 3 lỗi chỉ-số-Redis-xanh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Luôn phân loại trước khi khởi động lại:</strong> một khối phân loại 20 giây trả lời đủ 4 câu hỏi, phơi bày nhiều phát hiện độc lập cùng lúc, và giữ nguyên bằng chứng mà thao tác restart sẽ xoá sạch.</li>
  <li><strong>Chẩn đoán bằng con số, không bằng cảm giác:</strong> độ trễ cao + ops thấp = lệnh chặn; khựng mạnh + slowlog trống = <code>fork</code>; khách tăng đơn điệu + rejected &gt; 0 = chỗ rò; ghi OOM + đọc vẫn chạy = bức tường bộ nhớ; Redis xanh + DB cháy hay hàng đợi im = giẫm đạp / cache ôi / worker chết.</li>
  <li><strong>Dùng công cụ có sẵn và bỏ qua <code>MONITOR</code>:</strong> bật <code>latency-monitor-threshold</code> ngay hôm nay, ghép <code>--memkeys</code> với <code>OBJECT ENCODING</code>, dùng <code>COMMAND GETKEYS</code> cho lệnh lạ, và so hiệu hai lần <code>INFO commandstats</code> thay cho <code>MONITOR</code>.</li>
  <li><strong>Cảnh báo để hành động, không để gây ồn:</strong> theo dõi 12 chỉ số đi cặp, đặt 8 cảnh báo theo khoảng trống và hiệu tăng (75% RAM, <code>increase &gt; 0</code>, cửa sổ <code>for:</code> + sổ tay xử lý), xoá 4 cảnh báo nhiễu, và gắn chỉ số phía ứng dụng.</li>
  <li><strong>Giữ vững 10 luật sống sót:</strong> TTL + jitter cho mọi khoá, chặn trần tập hợp ngay lúc ghi, giữ <code>maxmemory</code> ở 60–70% RAM máy cho <code>fork</code>, và dò lệnh sau bản 7.2 như <code>HEXPIRE</code> khi cân nhắc giữa Redis và Valkey.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu lệnh chính thức của Redis</span><span class="lc-sub">Đầy đủ cú pháp và cờ cho INFO, SLOWLOG, LATENCY, MEMORY USAGE/DOCTOR, OBJECT ENCODING, COMMAND INFO/GETKEYS và XAUTOCLAIM.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn kiểu dữ liệu Redis</span><span class="lc-sub">Ôn lại kiểu mã hoá, Stream, HyperLogLog, Sorted Set và Hash đứng sau 10 luật sống sót.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu ioredis</span><span class="lc-sub">API thư viện Node.js cho connectionName, enableReadyCheck, pipeline, gọi lệnh tuỳ chỉnh .call() và đóng kết nối sạch.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tra cứu node:net, child_process.execFileSync và bộ hẹn giờ dùng trong các script chẩn đoán.</span></span>
</a>
</div>
`,
};
