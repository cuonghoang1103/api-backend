/**
 * redis — 🧪 Lab 11 — Scale LabFlow Redis: Replication, Sentinel, Cluster & Capacity / 🧪 Lab 11 — Mở rộng Redis cho LabFlow: Nhân bản, Sentinel, Cluster và tính dung lượng
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-11.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-11/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 11 — Scale LabFlow Redis: Replication, Sentinel, Cluster & Capacity|||🧪 Lab 11 — Mở rộng Redis cho LabFlow: Nhân bản, Sentinel, Cluster và tính dung lượng",
  slug: "rd-lab-11",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán mở rộng Redis Chương 11 trên Redis thật và ioredis cho LabFlow: dựng nhân bản + dây chuyền + tránh FULLRESYNC bằng repl-backlog-size và masterauth, tái hiện mất lượt ghi bất đồng bộ + kiểm giá trị WAIT/WAITAOF + min-replicas-to-write với 2 bản sao + đọc ôi và ghim read-your-own-writes, dựng cụm 3 Sentinel + diễn tập SENTINEL failover + chứng minh quorum vs đa số và client ioredis tự chuyển mạch, dựng Redis Cluster 6 nút thật + xử lý MOVED/CROSSSLOT bằng hash tag hẹp và Sharded Pub/Sub, đo redis-benchmark + thu nhỏ >50% RAM trước khi chia mảnh + tính dung lượng 65% cho fork và chọn kiến trúc 5 mức, rồi kiểm toán vá 5 lỗi mở rộng ẩn.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Hands-on Lab · Replication, Sentinel, Cluster &amp; Capacity Planning</span>
<h2>Scale LabFlow Redis honestly: replication, Sentinel failover, 16,384 Cluster slots, and capacity math</h2>
<p class="lead">Run six hands-on scaling drills on real Redis, Sentinel, Cluster, and ioredis: keep replicas in partial resync with <code>repl-backlog-size</code> and cascading, prove asynchronous write loss and check <code>WAIT</code>/<code>WAITAOF</code>/<code>min-replicas-to-write</code>, drill a live 3-Sentinel <code>SENTINEL failover</code> with a Sentinel-aware client, build a real 6-node Cluster to cure <code>MOVED</code> and <code>CROSSSLOT</code> with entity hash tags, benchmark one node and reclaim over 50% dataset RAM before sharding, and fix five hidden scaling bugs in a pre-peak audit.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> through <a href="/courses/redis/learn?lessonSlug=rd-lab-10">Lab 10</a>, <strong>LabFlow</strong> (your SWP391 campus lab booking, equipment lending, and IoT telemetry platform) has passed its Chapter 10 security review and is running on a single 6 GB RAM VPS behind Cloudflare and nginx via Docker Compose — the same production footprint as <code>cuongthai.com</code>. Next week opens campus-wide lab registration and senior capstone demos. Remember two hard lessons from <code>cuongthai.com</code>'s real operations log: building on the same 6 GB VPS previously triggered out-of-memory kills (<code>Exited 137</code>), and competing deploy runs on 03/07/2026 and 06/07/2026 showed how easily automation scripts overwrite live state if they are not disciplined. Before registration week starts, your tech lead opens six scaling and high-availability tickets:</p>
<ul>
  <li><strong>Backup stalls &amp; constant full resyncs:</strong> Running <code>BGSAVE</code> on the primary causes copy-on-write spikes on the 6 GB VPS (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Lesson 9.3</a>). You need a replica to offload backups and a cascading replica for read-only dashboards — but brief network blips keep triggering expensive <code>FULLRESYNC</code> storms because <code>repl-backlog-size</code> is tiny and one replica forgot <code>masterauth</code> (<a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Lesson 11.1</a>).</li>
  <li><strong>False confidence in plain replication:</strong> A teammate assumes adding one replica makes bookings zero-loss and automatically highly available. You must prove live that acknowledged writes still vanish on async failover, <code>WAIT</code> returns a count instead of throwing, <code>min-replicas-to-write 1</code> with only <em>one</em> replica turns a replica crash into a write outage (<code>NOREPLICAS</code>), and reading from a replica serves stale data while <code>DBSIZE</code> silently diverges (<a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Lesson 11.2</a>).</li>
  <li><strong>3 AM manual failover panic:</strong> Plain replication never promotes a replica or tells your Express API where the new primary lives. You must stand up a real 3-Sentinel ensemble, verify <code>SENTINEL ckquorum</code>, prove the difference between <strong>quorum</strong> and <strong>majority</strong>, drill <code>SENTINEL failover</code> while watching <code>+switch-master</code>, and prove why a hardcoded-IP client fails with <code>READONLY</code> while a Sentinel-aware <code>ioredis</code> client switches automatically (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Lesson 11.3</a>).</li>
  <li><strong>Premature "let's move to Cluster" proposal:</strong> Another developer proposes a 6-node Redis Cluster without testing what breaks. You must spin up a real 6-node Cluster (3 primaries + 3 replicas), trigger <code>MOVED</code>, <code>CROSSSLOT</code>, <code>SELECT 1</code> failure, and an overbroad <code>{labflow}</code> hot-shard tag — then inspect <code>CLUSTER SHARDS</code>, fix multi-key operations with entity-scoped hash tags (<code>{room:a101}</code>), verify balanced shards, and test Redis 7.0+ Sharded Pub/Sub (<code>SSUBSCRIBE</code> / <code>SPUBLISH</code>) (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Lesson 11.4</a>).</li>
  <li><strong>Measure before buying six servers:</strong> Your tech lead asks for numbers, not guesses: benchmark one Redis node (plain vs <code>-P 16</code> pipelined), compare against live <code>instantaneous_ops_per_sec</code> (<code>INFO stats</code>) and <code>used_memory_peak_human</code> (<code>INFO memory</code>), measure real <code>MEMORY USAGE</code>, apply three cheap shrinks (TTL, compact <code>listpack</code> hashes, <code>XTRIM MAXLEN</code>) to reclaim over half the dataset RAM, compute peak host sizing at 60–70% RAM for fork headroom, and choose honestly among the five architectures (<a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">Lesson 11.5</a>).</li>
  <li><strong>Pre-peak scaling audit:</strong> Five subtle Chapter 11 bugs are hiding in LabFlow's scaling script — none fail syntax checks, and all five break under failover or peak load. Diagnose and patch all five from <code>0/5 passed</code> to <code>5/5 passed</code>.</li>
</ul>

<div class="note-ct">
  <p><strong>Everyday mental model for Chapter 11:</strong> Picture LabFlow's Redis as a <strong>campus equipment desk</strong>. <strong>Replication</strong> is an assistant sitting beside the head librarian copying every loan slip into a second binder: the head librarian stamps your slip ("OK!") immediately and hands a carbon copy to the assistant a fraction of a second later — fast, but if the head desk suddenly closes before that carbon copy crosses the table, the loan vanishes. The <strong>replication backlog</strong> is the desk's "recent carbon-copy tray": if the assistant steps out for ten seconds and returns, they only copy the missing slips from the tray (partial resync); if the tray is too small and overflows, they have to photocopy the entire library from page 1 (<code>FULLRESYNC</code>). <strong>Sentinel</strong> is a <strong>three-referee panel</strong> watching the desks: <code>quorum</code> is how many referees must raise a flag that the head desk stopped answering (<code>ODOWN</code>), while <code>majority</code> (2 of 3) is how many referees must vote to appoint the new head desk and announce the new room number over the PA system (<code>+switch-master</code>) — which only works if students actually listen to the PA instead of walking straight to the old closed room! Finally, <strong>Cluster</strong> splits the library into <strong>16,384 numbered lockers</strong> divided across multiple rooms: you can hold far more books, but you can no longer grab two books from different rooms in one single reach (<code>CROSSSLOT</code>) unless you label related items with the same locker tag (<code>{room:a101}</code>).</p>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 · Single Instance</span><span class="lz-v">~100k+ ops/s unpipelined, ~1M ops/s pipelined; zero ops overhead; best default when dataset fits RAM with 60–70% fork headroom and brief restore downtime is acceptable</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 · Primary + Replicas</span><span class="lz-v"><code>REPLICAOF</code> + <code>masterauth</code> + <code>repl-backlog-size 64mb</code> + diskless sync + cascading; offloads <code>BGSAVE</code> forks &amp; read-only queries, but async (check <code>WAIT</code>/<code>WAITAOF</code>) and NO automatic failover</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3 · Sentinel (HA)</span><span class="lz-v">3 Sentinels on 3 hosts + 1 primary + 2 replicas; distinguishes <code>quorum</code> (ODOWN) from <code>majority</code> (leader auth); acts as configuration provider so Sentinel-aware clients follow <code>+switch-master</code></span></div>
  <div class="lz-layer"><span class="lz-k">Level 4 · Redis Cluster</span><span class="lz-v">16,384 CRC16 slots across &ge;3 primaries + 3 replicas; solves datasets larger than one host or writes beyond one core; permanent app cost: <code>MOVED</code>/<code>ASK</code>, <code>CROSSSLOT</code>, entity hash tags <code>{...}</code>, DB 0 only, per-node <code>SCAN</code></span></div>
</div>

<p><strong>Estimated time:</strong> 90–120 minutes. This lab drills all five lessons of Chapter 11: <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">11.1 Replication mechanics</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">11.2 Replication limits, WAIT, and replica reads</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">11.3 Sentinel automatic failover</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">11.4 Cluster: 16,384 slots and their price</a>, and <a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">11.5 Choosing an architecture honestly</a> (see also <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4 shared Redis state across two API instances</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-1-redis-co-ban">Node.js 12.1 Redis latency &amp; pipelining</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 cache-aside &amp; stale reload traps</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 data structures worth 95x RAM</a>; full incident triage and monitoring come next in <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Chapter 12</a>).</p>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li><strong>I can build and tune resilient Redis replication:</strong> attach authenticated replicas (<code>REPLICAOF</code> + <code>masterauth</code>), build a cascading chain (<code>master &rarr; replica1 &rarr; replica2</code>), size <code>repl-backlog-size</code> so brief outages stay partial resyncs (<code>sync_partial_ok</code> up, <code>sync_full</code> unchanged), and promote a replica cleanly with <code>REPLICAOF NO ONE</code>.</li>
  <li><strong>I can handle replication's real limits in application code:</strong> reproduce acknowledged write loss, enforce explicit return-value checks on <code>WAIT</code> (never <code>timeout=0</code>) and <code>WAITAOF</code>, deploy at least two replicas whenever <code>min-replicas-to-write 1</code> is set, toggle <code>replica-serve-stale-data</code>, explain <code>DBSIZE</code> drift on expired keys, and pin read-your-own-writes to the primary.</li>
  <li><strong>I can operate and drill a 3-Sentinel HA setup:</strong> configure three Sentinels with <code>quorum=2</code> and <code>parallel-syncs=1</code>, verify <code>SENTINEL ckquorum</code>, prove mathematically and experimentally why <code>quorum=1</code> still cannot fail over with 1/3 Sentinels alive, drill <code>SENTINEL failover</code> with <code>+switch-master</code>, and verify Sentinel-aware <code>ioredis</code> survives while hardcoded-IP clients fail with <code>READONLY</code>.</li>
  <li><strong>I can build and program safely against a 6-node Redis Cluster:</strong> inspect <code>CLUSTER INFO</code>, <code>CLUSTER SHARDS</code> (Redis 7.0+), and <code>CLUSTER KEYSLOT</code>; connect with multiple seed nodes via <code>Redis.Cluster</code>; fix <code>CROSSSLOT</code> for <code>MSET</code>/<code>MGET</code>/<code>SINTER</code>/Lua with entity-scoped hash tags (<code>{room:a101}</code>) without creating hot-shard tags like <code>{labflow}</code>; audit with <code>redis-cli --cluster check</code>; and use Redis 7.0+ Sharded Pub/Sub.</li>
  <li><strong>I can make evidence-based capacity and architecture decisions:</strong> measure real single-node throughput with <code>redis-benchmark</code> alongside live <code>instantaneous_ops_per_sec</code> (<code>INFO stats</code>) and <code>used_memory_peak_human</code> (<code>INFO memory</code>), reclaim &gt;50% dataset RAM with cheap fixes (TTL, <code>listpack</code> hashes, <code>XTRIM MAXLEN</code>) before sharding, size host RAM at 60–70% peak utilization for fork headroom, and pick the right architecture among the five options (including splitting cache and queue onto two separate instances).</li>
</ul>

<div class="callout ok">
  <p><strong>Done when (whole lab):</strong></p>
  <ul>
    <li>All five buggy scripts reproduce their real Chapter 11 failures (<code>READONLY</code> + <code>sync_full</code> +1 + stuck <code>down</code>; acknowledged write lost + unchecked <code>WAIT</code> + <code>NOREPLICAS</code> outage + stale read &amp; <code>DBSIZE</code> drift; pinned client <code>READONLY</code> + <code>NOQUORUM</code> with <code>quorum=1</code>; <code>MOVED</code> + <code>CROSSSLOT</code> + <code>SELECT 1</code> error + <code>[91, 1, 1]</code> hot shard; bloated <code>expires=0</code> dataset + premature Cluster advice) and starter Task 6 prints <code>AUDIT RESULT: 0/5 passed</code>.</li>
    <li>All six fixed scripts satisfy every invariant (<code>sync_full_delta=0</code> &amp; <code>sync_partial_ok_delta=1</code>; <code>WAIT</code> checked + <code>WAITAOF local=1, replicas=1</code> + 2-replica survival + <code>MASTERDOWN</code>; live Sentinel failover switch + <code>sentinel.conf</code> auto-rewrite + quorum/majority matrix; <code>cluster_state=ok</code> + <code>CLUSTER SHARDS</code> + <code>sameSlot=true</code> + balanced 3-master spread + Sharded Pub/Sub; &gt;50% dataset RAM saved + peak sizing + 4/4 honest architecture choices; and <code>AUDIT RESULT: 5/5 passed</code>).</li>
  </ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22+ (runs <code>.mjs</code> natively; if you run <code>.ts</code> files on Node 22 older than 22.18, pass <code>--experimental-strip-types</code>), <code>ioredis</code> installed, and Redis 7.4+ with <code>redis-server</code>, <code>redis-cli</code>, <code>redis-sentinel</code>, and <code>redis-benchmark</code> on your <code>PATH</code>. All real outputs in this lab were captured on the authoring machine (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — exact benchmark req/s, failover milliseconds, chosen promoted port, and exact byte counts on your machine will differ.</p>
<p><strong>Port &amp; isolation note:</strong> Every script spawns disposable temporary Redis/Sentinel/Cluster processes on <code>127.0.0.1</code> within the dedicated port range <code>19101–19146</code> (including custom Cluster bus ports via <code>--cluster-port</code>) and isolated temporary <code>--dir</code> folders under <code>chay/rd-lab-11/.tmp-*</code> that are stopped and deleted automatically in <code>finally</code> (so replicas never leave stray <code>dump.rdb</code> files in your project root and your default port-<code>6379</code> Redis is untouched). When running standalone <code>redis-cli</code> practice commands against your own local port-<code>6379</code> Redis, simply omit <code>-p &lt;port&gt;</code>.</p>

<pre><code class="language-bash"># 1. Verify all four Redis binaries and Node version before starting
redis-server --version
redis-cli --version
redis-sentinel --version
redis-benchmark --version
node -v

# 2. Initialize a standalone Node ESM workspace and install ioredis
mkdir -p lab-redis-ch11/cong-cu lab-redis-ch11/chay/rd-lab-11/khoi-dau &amp;&amp; cd lab-redis-ch11
npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm install ioredis</code></pre>

<p><strong>Workspace tree</strong> (every starter file is printed in full below — save <code>cong-cu/redis-tam.mjs</code> first, then save each task's files into <code>chay/rd-lab-11/khoi-dau/</code>):</p>
<pre><code class="language-text">lab-redis-ch11/
├── package.json                          # "type": "module", dependency: "ioredis"
├── cong-cu/
│   └── redis-tam.mjs                     # Shared helper: batRedisTam(port, extraArgs) -&gt; { port, tat() }
└── chay/rd-lab-11/khoi-dau/              # Your working folder (buggy demos + TODO starter templates)
    ├── 01-replication-buggy.mjs          # Reproduces READONLY, 16 KB backlog FULLRESYNC, missing masterauth
    ├── 01-replication-fixed.mjs          # TODO: Task 1 backlog 64 MB, diskless, masterauth, cascade, NO ONE
    ├── 02-repl-limits-buggy.mjs          # Reproduces async write loss, unchecked WAIT, NOREPLICAS, stale/DBSIZE
    ├── 02-repl-limits-fixed.mjs          # TODO: Task 2 checked WAIT, WAITAOF, 2 replicas, RYOW pin, stale=no
    ├── 03-sentinel-buggy.mjs             # Reproduces pinned-IP READONLY after failover + quorum=1 NOQUORUM
    ├── 03-sentinel-fixed.mjs             # TODO: Task 3 3-Sentinel cluster, +switch-master, Sentinel-aware ioredis
    ├── 04-cluster-buggy.mjs              # Reproduces MOVED, CROSSSLOT, SELECT 1 error, {labflow} hot shard
    ├── 04-cluster-fixed.mjs              # TODO: Task 4 6-node Cluster, CLUSTER SHARDS, {room:id}, SPUBLISH
    ├── 05-capacity-arch-buggy.mjs        # Reproduces bloated dataset (no TTL/MAXLEN) &amp; premature Cluster choice
    ├── 05-capacity-arch-fixed.mjs        # TODO: Task 5 benchmark, INFO stats/memory, &gt;50% RAM shrink, 5-level picker
    └── 06-scaling-audit.mjs              # TODO: Task 6 pre-peak scaling audit (starts at 0/5 passed)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch11/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-11 starter kit (11 starter files + 1 shared helper)
# Run this inside the lab-redis-ch11/ folder you created above
mkdir -p chay/rd-lab-11/khoi-dau cong-cu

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

cat &gt; chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs
// Tái hiện 3 lỗi nhân bản kinh điển (Bài 11.1):
// (1) Ghi vào bản sao mặc định (replica-read-only yes) -&gt; lỗi READONLY
// (2) repl-backlog-size quá nhỏ (16 KB) -&gt; mất kết nối ngắn làm rơi vào FULLRESYNC
// (3) Bản chính đòi xác thực nhưng bản sao quên masterauth -&gt; master_link_status:down mãi mãi
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/am&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/br&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Proxy TCP nhỏ trên 127.0.0.1 để mô phỏng đứt mạng ngắn giữa replica và master
async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-backlog-size', '16384', '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const authMaster = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/am&#96;, '--requirepass', 'labflow-repl-secret-2026']);
const badReplica = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/br&#96;]);
const proxy = await startTcpProxy(19105, 19101);

const mCli = new Redis({ host: '127.0.0.1', port: 19101, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19102, maxRetriesPerRequest: 2 });
const brCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] WRITE DIRECTLY TO REPLICA ===');
  await rCli.call('REPLICAOF', '127.0.0.1', '19105');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const readVal = await rCli.get('labflow:room:a101:status');
  let writeErr = 'none';
  try {
    await rCli.set('labflow:room:a101:status', 'booked-on-replica');
  } catch (e) {
    writeErr = e.message;
  }
  console.log(&#96;Replica GET labflow:room:a101:status = "&#36;{readVal}"&#96;);
  console.log(&#96;Replica SET error = &#36;{writeErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] TINY BACKLOG (16 KB) -&gt; FULLRESYNC AFTER BRIEF DROP ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  const replBefore = parseInfo(await mCli.info('replication'));
  console.log(&#96;Before drop: repl_backlog_size=&#36;{replBefore.repl_backlog_size} | sync_full=&#36;{statsBefore.sync_full} | sync_partial_ok=&#36;{statsBefore.sync_partial_ok} | sync_partial_err=&#36;{statsBefore.sync_partial_err}&#96;);

  // Cắt mạng tạm thời và ghi ~100 KB vượt quá backlog 16 KB
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();

  // Nối mạng lại -&gt; bản sao gửi PSYNC với offset đã bị ghi đè khỏi vòng đệm
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(rCli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  console.log(&#96;After reconnect: sync_full=&#36;{statsAfter.sync_full} (+&#36;{Number(statsAfter.sync_full) - Number(statsBefore.sync_full)}) | sync_partial_ok=&#36;{statsAfter.sync_partial_ok} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);

  console.log('&#92;n=== [BUGGY 3] REPLICA MISSING masterauth -&gt; STUCK DOWN ===');
  await brCli.call('REPLICAOF', '127.0.0.1', '19103');
  await sleep(600);
  const brInfo = parseInfo(await brCli.info('replication'));
  console.log(&#96;role=&#36;{brInfo.role} | master_link_status=&#36;{brInfo.master_link_status} | master_link_down_since_seconds=&#36;{brInfo.master_link_down_since_seconds}&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect(); brCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat(), authMaster.tat(), badReplica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs
// Khung khởi đầu Nhiệm vụ 1 (Bài 11.1) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const SECRET = 'labflow-repl-secret-2026';
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết hàm tính cỡ repl-backlog-size (MB), tối thiểu 64 MB, từ Math.ceil(writeMBPerSec * maxDisconnectSec * safetyFactor)
function recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2) {
  throw new Error('TODO 1: implement recommendBacklogMB');
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--requirepass', SECRET]);
const replica1 = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r1&#96;, '--requirepass', SECRET]);
const replica2 = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/r2&#96;]);
const proxy = await startTcpProxy(19105, 19101); // Proxy TCP 19105 -&gt; 19101 để mô phỏng đứt mạng ở Bước 4

const mCli = new Redis({ host: '127.0.0.1', port: 19101, password: SECRET, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19102, password: SECRET, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19103, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===');
  // TODO 2: Cấu hình trên master (mCli):
  // - repl-backlog-size = '64mb'
  // - repl-diskless-sync = 'yes'
  // - repl-diskless-sync-delay = '0' (0s cho lab chạy nhanh; production đặt 5s để gom nhiều bản sao vào 1 fork)
  throw new Error('TODO 2: CONFIG SET repl-backlog-size, repl-diskless-sync, repl-diskless-sync-delay');
  const cfg = pairsToObj(await mCli.config('GET', 'repl-backlog-size', 'repl-diskless-sync', 'repl-diskless-load', 'repl-ping-replica-period'));
  console.log(&#96;repl-backlog-size=&#36;{cfg['repl-backlog-size']} | repl-diskless-sync=&#36;{cfg['repl-diskless-sync']} | repl-diskless-load=&#36;{cfg['repl-diskless-load']} | ping-period=&#36;{cfg['repl-ping-replica-period']}s&#96;);
  console.log(&#96;Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend &#36;{recommendBacklogMB(1, 20, 2)} MB&#96;);

  console.log('&#92;n=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===');
  // TODO 3: Đặt masterauth = SECRET trên r1Cli, rồi gắn r1Cli qua CỔNG PROXY 19105 (REPLICAOF 127.0.0.1 19105)
  // Lưu ý: PHẢI trỏ vào cổng proxy 19105 (không trỏ thẳng 19101) để Bước 4 gọi proxy.cut() có tác dụng!
  const r1Info = await waitReplicaOnline(r1Cli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const mInfo = parseInfo(await mCli.info('replication'));
  const r1Info2 = parseInfo(await r1Cli.info('replication'));
  const lagBytes = Number(mInfo.master_repl_offset) - Number(r1Info2.slave_repl_offset);
  console.log(&#96;replica1: role=&#36;{r1Info.role} | master_link_status=&#36;{r1Info.master_link_status} | slave_read_only=&#36;{r1Info.slave_read_only}&#96;);
  console.log(&#96;offset lag: master_offset&gt;=replica_offset | lag_bytes=&#36;{lagBytes} | replica1 GET="&#36;{await r1Cli.get('labflow:room:a101:status')}"&#96;);

  console.log('&#92;n=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===');
  // TODO 4a: Vì replica1 cũng bật --requirepass SECRET, PHẢI đặt masterauth = SECRET trên r2Cli trước,
  // rồi chạy REPLICAOF 127.0.0.1 19102 để nối dây chuyền replica2 bám theo replica1.
  const r2Info = await waitReplicaOnline(r2Cli);
  await mCli.set('labflow:room:b202:status', 'booked');
  await sleep(450);
  const mInfoCascade = parseInfo(await mCli.info('replication'));
  const r1InfoCascade = parseInfo(await r1Cli.info('replication'));
  console.log(&#96;master connected_slaves=&#36;{mInfoCascade.connected_slaves} | replica1 connected_slaves=&#36;{r1InfoCascade.connected_slaves}&#96;);
  console.log(&#96;replica2 role=&#36;{r2Info.role} | master_port=&#36;{r2Info.master_port} | GET b202="&#36;{await r2Cli.get('labflow:room:b202:status')}"&#96;);

  console.log('&#92;n=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(r1Cli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  const fullDelta = Number(statsAfter.sync_full) - Number(statsBefore.sync_full);
  const partialDelta = Number(statsAfter.sync_partial_ok) - Number(statsBefore.sync_partial_ok);
  console.log(&#96;Reconnect result: sync_full_delta=&#36;{fullDelta} | sync_partial_ok_delta=&#36;{partialDelta} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);
  console.log(&#96;replica2 synced burst:49 length=&#36;{(await r2Cli.get('labflow:burst:49'))?.length ?? 0}&#96;);

  console.log('&#92;n=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===');
  // TODO 4b: Thăng cấp r2Cli bằng lệnh REPLICAOF NO ONE
  const promoted = parseInfo(await r2Cli.info('replication'));
  await r2Cli.set('labflow:promoted:check', 'writable-now');
  console.log(&#96;replica2 after promote: role=&#36;{promoted.role} | preserved b202="&#36;{await r2Cli.get('labflow:room:b202:status')}" | new write="&#36;{await r2Cli.get('labflow:promoted:check')}"&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs
// Tái hiện 4 giới hạn và bất ngờ của nhân bản Redis (Bài 11.2):
// (1) Lượt ghi đã trả +OK rồi mất trắng khi bản chính chết trước lúc nhân bản kịp sang bản sao
// (2) Gọi WAIT 2 200 khi chỉ có 1 bản sao -&gt; không báo lỗi, trả về 1 (mã bỏ qua giá trị trả về là vô ích)
// (3) min-replicas-to-write 1 khi chỉ có ĐÚNG 1 bản sao -&gt; mất bản sao làm chết luôn lượt ghi (NOREPLICAS)
// (4) Đọc từ bản sao: replica-serve-stale-data yes trả giá trị cũ khi đứt link; bản sao không tự xoá khoá hết hạn (DBSIZE lệch)
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-02-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let paused = false;
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.on('data', (chunk) =&gt; { if (!paused) upstream.write(chunk); });
    upstream.on('data', (chunk) =&gt; { if (!paused) client.write(chunk); });
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    pause() { paused = true; },
    resume() { paused = false; },
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; paused = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const proxy = await startTcpProxy(19108, 19104);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });

try {
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:profile:sv01', '{"room":"A101"}');
  await sleep(150);

  console.log('=== [BUGGY 1] ACKNOWLEDGED WRITE LOST ON ASYNC FAILOVER ===');
  // Cắt đường truyền sang replica để mô phỏng cửa sổ nhân bản bất đồng bộ trước khi master chết
  proxy.cut();
  const ack = await mCli.set('labflow:booking:9001', 'confirmed');
  console.log(&#96;Master SET labflow:booking:9001 -&gt; &#36;{ack} (user already saw "Booking confirmed!")&#96;);
  // Master chết trước khi byte kịp sang bản sao; bản sao được thăng cấp thủ công
  await rCli.call('REPLICAOF', 'NO', 'ONE');
  const afterFailover = await rCli.get('labflow:booking:9001');
  console.log(&#96;Promoted replica GET labflow:booking:9001 -&gt; &#36;{afterFailover}  &lt;-- ACKNOWLEDGED WRITE LOST!&#96;);

  // Gắn lại bản sao để kiểm tra các hành vi tiếp theo
  proxy.restore();
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);

  console.log('&#92;n=== [BUGGY 2] IGNORING WAIT RETURN VALUE ===');
  await mCli.set('labflow:booking:9002', 'confirmed');
  const waitRes = await mCli.call('WAIT', 2, 200);
  console.log(&#96;WAIT 2 200 with only 1 replica returned: &#36;{waitRes} (NO error thrown! Caller must check)&#96;);

  console.log('&#92;n=== [BUGGY 3] min-replicas-to-write 1 WITH ONLY 1 REPLICA -&gt; WRITE OUTAGE ===');
  await mCli.config('SET', 'min-replicas-to-write', '1');
  await mCli.config('SET', 'min-replicas-max-lag', '1');
  const beforeStop = await mCli.set('labflow:booking:9003', 'ok-while-replica-up');
  console.log(&#96;With 1 healthy replica: SET -&gt; &#36;{beforeStop}&#96;);
  // Tạo 3 khoá OTP sống 1 giây trước khi ngắt bản sao duy nhất
  await mCli.set('labflow:temp:otp:1', '111111', 'EX', 1);
  await mCli.set('labflow:temp:otp:2', '222222', 'EX', 1);
  await mCli.set('labflow:temp:otp:3', '333333', 'EX', 1);
  await sleep(150);
  // Ngắt bản sao duy nhất và chờ quá min-replicas-max-lag (1s) + TTL (1s)
  proxy.cut();
  await sleep(2200);
  let noRepErr = 'none';
  try {
    await mCli.set('labflow:booking:9004', 'blocked');
  } catch (e) {
    noRepErr = e.message;
  }
  const readStillWorks = await mCli.get('labflow:booking:9003');
  console.log(&#96;After losing the ONLY replica: SET error = &#36;{noRepErr}&#96;);
  console.log(&#96;Master GET still works (read/write asymmetry) = "&#36;{readStillWorks}"&#96;);

  console.log('&#92;n=== [BUGGY 4] STALE REPLICA READ &amp; EXPIRED KEY STILL IN REPLICA DBSIZE ===');
  const staleCfg = await rCli.config('GET', 'replica-serve-stale-data');
  await mCli.config('SET', 'min-replicas-to-write', '0');
  await mCli.set('labflow:profile:sv01', '{"room":"B202-NEW"}');
  const staleProfile = await rCli.get('labflow:profile:sv01');
  // Đọc trên master để đảm bảo master đã xoá sạch các OTP hết hạn khỏi DBSIZE (nhưng link đứt nên chưa gửi DEL sang replica)
  await mCli.mget('labflow:temp:otp:1', 'labflow:temp:otp:2', 'labflow:temp:otp:3');
  const otpOnReplica = await rCli.get('labflow:temp:otp:1');
  const rDbSize = await rCli.dbsize();
  const mDbSize = await mCli.dbsize();
  console.log(&#96;replica-serve-stale-data=&#36;{staleCfg[1]} | while link down, replica GET profile=&#36;{staleProfile} (STALE!)&#96;);
  console.log(&#96;Expired OTP on disconnected replica: GET=&#36;{otpOnReplica} | replica DBSIZE=&#36;{rDbSize} &gt; master DBSIZE=&#36;{mDbSize} (replica never expires keys on its own)&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs
// Khung khởi đầu Nhiệm vụ 2 (Bài 11.2) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP_AOF = path.resolve('chay/rd-lab-11/.tmp-aof-02');
fs.rmSync(TMP_AOF, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs)
// - Từ chối nếu timeoutMs &lt;= 0 (WAIT với 0 sẽ treo vô hạn!)
// - Chạy SET rồi gọi WAIT requiredReplicas timeoutMs
// - Trả về { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas }
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  throw new Error('TODO 1: implement safeWriteWithWait');
}

// TODO 2: Viết createPinnedReader(masterCli, replicaCli, pinWindowMs)
// - writeProfile(userId, key, val): ghi vào masterCli và lưu mốc Date.now() của userId
// - readProfile(userId, key): nếu userId vừa ghi trong vòng pinWindowMs -&gt; đọc từ masterCli ({ source: 'master-pinned', value }),
//   ngược lại đọc từ replicaCli ({ source: 'replica', value })
function createPinnedReader(masterCli, replicaCli, pinWindowMs = 3000) {
  throw new Error('TODO 2: implement createPinnedReader');
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP_AOF}/m&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec', '--repl-diskless-sync-delay', '0']);
const replica1 = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP_AOF}/r1&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const replica2 = await batRedisTam(19106, ['--dir', &#96;&#36;{TMP_AOF}/r2&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19106, maxRetriesPerRequest: 2 });

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await Promise.all([waitReplicaOnline(r1Cli), waitReplicaOnline(r2Cli)]);

  console.log('=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===');
  const w2 = await safeWriteWithWait(mCli, 'labflow:booking:9101', 'confirmed', 2, 500);
  const w3 = await safeWriteWithWait(mCli, 'labflow:booking:9102', 'confirmed', 3, 200);
  console.log(&#96;WAIT(req=2, 2 replicas online): ok=&#36;{w2.ok} | acked=&#36;{w2.acked}/&#36;{w2.required}&#96;);
  console.log(&#96;WAIT(req=3, 2 replicas online): ok=&#36;{w3.ok} | acked=&#36;{w3.acked}/&#36;{w3.required} (handled cleanly, not ignored)&#96;);

  console.log('&#92;n=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===');
  await mCli.set('labflow:booking:9103', 'paid-durable');
  // TODO 3a: Gọi WAITAOF 1 1 2500 trên mCli để lấy [localFsync, replicaFsync]
  const [localFsync, replicaFsync] = [0, 0]; // &lt;-- thay dòng này bằng lời gọi WAITAOF
  console.log(&#96;WAITAOF 1 1 2500 -&gt; local=&#36;{localFsync}, replicas=&#36;{replicaFsync}&#96;);

  console.log('&#92;n=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===');
  // TODO 3b: Cấu hình min-replicas-to-write = '1' và min-replicas-max-lag = '2' trên mCli
  throw new Error('TODO 3: implement WAITAOF and min-replicas-to-write config');
  // Tắt replica 2 -&gt; vẫn còn replica 1 nên master tiếp tục nhận ghi
  r2Cli.disconnect();
  await replica2.tat();
  await sleep(2500);
  const writeSurvived = await mCli.set('labflow:booking:9104', 'still-writable-with-1-left');
  const mInfo = parseInfo(await mCli.info('replication'));
  console.log(&#96;After replica2 died: connected_slaves=&#36;{mInfo.connected_slaves} | master SET -&gt; &#36;{writeSurvived}&#96;);

  console.log('&#92;n=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===');
  const reader = createPinnedReader(mCli, r1Cli, 3000);
  await reader.writeProfile('sv01', 'labflow:profile:sv01', '{"room":"C303"}');
  const readOwn = await reader.readProfile('sv01', 'labflow:profile:sv01');
  await sleep(100);
  const readOther = await reader.readProfile('sv02', 'labflow:profile:sv01');
  console.log(&#96;User sv01 right after write: source=&#36;{readOwn.source} | value=&#36;{readOwn.value}&#96;);
  console.log(&#96;User sv02 (no recent write): source=&#36;{readOther.source} | value=&#36;{readOther.value}&#96;);

  console.log('&#92;n=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===');
  // TODO 4: Đặt replica-serve-stale-data = 'no' trên r1Cli, rồi ép r1Cli mất liên kết master
  // Cách dễ nhất không cần TCP proxy: trỏ r1Cli vào cổng trống (REPLICAOF 127.0.0.1 19109) rồi chờ 300ms
  // (hoặc tắt hẳn master bằng await master.tat() vì đây là bước cuối cùng của script).
  let staleErr = 'none';
  try {
    await r1Cli.get('labflow:profile:sv01');
  } catch (e) {
    staleErr = e.message;
  }
  console.log(&#96;replica-serve-stale-data=no while link down -&gt; &#36;{staleErr}&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP_AOF, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs
// Tái hiện 2 lỗi kinh điển khi dùng Sentinel (Bài 11.3):
// (1) Client ứng dụng ghim cứng địa chỉ bản chính cũ (host:port) thay vì hỏi Sentinel
//     -&gt; sau SENTINEL failover, Sentinel thăng cấp bản sao thành công nhưng app dính READONLY!
// (2) Nhầm lẫn Quorum với Đa số (Majority): đặt quorum=1 trên cụm 3 Sentinel nhưng
//     khi chỉ còn 1 Sentinel sống sót thì KHÔNG thể bầu trưởng nhóm để failover (vẫn cần đa số 2/3).
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

function writeSentinelConf(idx, port, masterPort, quorum) {
  const confPath = path.join(TMP, &#96;sentinel-&#36;{idx}.conf&#96;);
  const content = [
    &#96;port &#36;{port}&#96;,
    &#96;bind 127.0.0.1&#96;,
    &#96;protected-mode yes&#96;,
    &#96;dir &#36;{TMP}&#96;,
    &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96;,
    &#96;sentinel down-after-milliseconds labflow-master 2000&#96;,
    &#96;sentinel failover-timeout labflow-master 15000&#96;,
    &#96;sentinel parallel-syncs labflow-master 1&#96;,
    '',
  ].join('&#92;n');
  fs.writeFileSync(confPath, content);
  return confPath;
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let pinnedApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await mCli.set('labflow:status', 'before-failover');
  await sleep(400);

  // Dựng 3 Sentinel với quorum=2
  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  // Chờ 3 Sentinel tự khám phá 2 bản sao và 2 Sentinel còn lại
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [BUGGY 1] HARDCODED MASTER IP/PORT BREAKS ON SENTINEL FAILOVER ===');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);

  // Ứng dụng ghim cứng địa chỉ bản chính cũ 127.0.0.1:19110 (KHÔNG hỏi Sentinel)
  pinnedApp = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
  console.log(&#96;Pinned app before failover: SET -&gt; &#36;{await pinnedApp.set('labflow:booking:1', 'ok')}&#96;);

  // Diễn tập chuyển đổi chủ động
  const foResp = await s1Cli.call('SENTINEL', 'failover', 'labflow-master');
  console.log(&#96;SENTINEL failover -&gt; &#36;{foResp}&#96;);

  // Chờ địa chỉ master mới xuất hiện và master cũ bị giáng cấp
  let newAddr = ['127.0.0.1', '19110'];
  const foEnd = Date.now() + 12000;
  while (Date.now() &lt; foEnd) {
    newAddr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
    const oldInfo = await pinnedApp.info('replication');
    if (newAddr[1] !== '19110' &amp;&amp; oldInfo.includes('role:slave')) break;
    await sleep(250);
  }
  console.log(&#96;Sentinel promoted new master: &#36;{newAddr[0]}:&#36;{newAddr[1]}&#96;);

  let pinnedErr = 'none';
  try {
    await pinnedApp.set('labflow:booking:2', 'should-fail');
  } catch (e) {
    pinnedErr = e.message;
  }
  console.log(&#96;Pinned app write after failover -&gt; ERROR: &#36;{pinnedErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] CONFUSING QUORUM=1 WITH MAJORITY (3 SENTINELS, ONLY 1 ALIVE) ===');
  // Tắt 2 trong 3 Sentinel (mô phỏng mất phân vùng đa số), đặt quorum=1 trên Sentinel còn lại
  await sentinels[1].tat();
  await sentinels[2].tat();
  await s1Cli.call('SENTINEL', 'SET', 'labflow-master', 'quorum', '1');
  // Chờ quá down-after-milliseconds (2000ms) để Sentinel còn lại đánh dấu 2 peer đã chết
  await sleep(2600);
  let ck1 = 'ok';
  try {
    ck1 = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  } catch (e) {
    ck1 = e.message;
  }
  console.log(&#96;With quorum=1 but only 1/3 Sentinels alive -&gt; ckquorum: &#36;{ck1}&#96;);
} finally {
  if (pinnedApp) pinnedApp.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs
// Khung khởi đầu Nhiệm vụ 3 (Bài 11.3) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// TODO 1: Viết hàm analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels)
// Trả về object { totalSentinels, quorum, majority, aliveSentinels, canReachOdown, canAuthorizeFailover, canCompleteFailover }
// trong đó majority = Math.floor(totalSentinels / 2) + 1
function analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels) {
  throw new Error('TODO 1: implement analyzeQuorumAndMajority');
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

// TODO 2: Viết hàm writeSentinelConf(idx, port, masterPort, quorum) tạo tệp &#96;&#36;{TMP}/sentinel-&#36;{idx}.conf&#96; và trả về confPath
// BẮT BUỘC đặt dòng &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96; ĐỨNG TRƯỚC
// &#96;sentinel down-after-milliseconds labflow-master 2000&#96;, &#96;sentinel failover-timeout labflow-master 15000&#96;,
// và &#96;sentinel parallel-syncs labflow-master 1&#96; (viết ngược thứ tự sẽ làm redis-sentinel thoát ngay với lỗi cấu hình!).
// Kèm theo: &#96;port &#36;{port}&#96;, &#96;bind 127.0.0.1&#96;, &#96;protected-mode yes&#96;, &#96;dir &#36;{TMP}&#96;.
function writeSentinelConf(idx, port, masterPort, quorum) {
  throw new Error('TODO 2: implement writeSentinelConf');
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let sSub = null;
let sentinelApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await sleep(400);

  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===');
  const addrBefore = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  const peers = await s1Cli.call('SENTINEL', 'sentinels', 'labflow-master');
  const reps = await s1Cli.call('SENTINEL', 'replicas', 'labflow-master');
  console.log(&#96;master=&#36;{masterState.name} (&#36;{addrBefore[0]}:&#36;{addrBefore[1]}) | flags=&#36;{masterState.flags} | num-slaves=&#36;{masterState['num-slaves']} | num-other-sentinels=&#36;{masterState['num-other-sentinels']} | quorum=&#36;{masterState.quorum}&#96;);
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);
  console.log(&#96;Discovered peer sentinels=&#36;{peers.length} | replicas=&#36;{reps.length}&#96;);

  console.log('&#92;n=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===');
  const switchEvents = [];
  // TODO 3:
  // (a) Tạo sSub nối tới Sentinel 19113, psubscribe('+switch-master') và đăng ký
  //     sSub.on('pmessage', (_pat, ch, msg) =&gt; switchEvents.push(&#96;&#36;{ch}: &#36;{msg}&#96;))
  //     (lưu ý callback 'pmessage' có 3 tham số: _pat, ch, msg — viết (ch, msg) sẽ in sai thành "+switch-master: +switch-master").
  // (b) Tạo sentinelApp = new Redis({ sentinels: [19113, 19114, 19115].map((port) =&gt; ({ host: '127.0.0.1', port })), name: 'labflow-master', maxRetriesPerRequest: 5 })
  //     (lưu ý SentinelConnector của ioredis yêu cầu mảng object { host, port }, không nhận mảng số nguyên).
  throw new Error('TODO 3: subscribe +switch-master and connect Sentinel-aware ioredis');
  await sentinelApp.set('labflow:booking:before', 'ok-on-19110');
  console.log(&#96;Sentinel-aware app before failover: GET="&#36;{await sentinelApp.get('labflow:booking:before')}"&#96;);

  console.log('&#92;n=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===');
  // TODO 4: Chạy &#96;SENTINEL failover labflow-master&#96; trên s1Cli, chờ cổng trả về từ &#96;get-master-addr-by-name&#96; khác addrBefore[1]
  // và switchEvents.length &gt; 0, chờ thêm ~500ms để ioredis nhận sự kiện chuyển mạch, rồi ghi/đọc kiểm chứng qua sentinelApp.
  const t0 = Date.now();
  let addrAfter = addrBefore;
  // ... điền lệnh SENTINEL failover và vòng chờ tại đây ...
  const failoverMs = Date.now() - t0;
  await sleep(500);
  await sentinelApp.set('labflow:booking:after', 'ok-on-new-master');
  const afterVal = await sentinelApp.get('labflow:booking:after');
  const beforeStillThere = await sentinelApp.get('labflow:booking:before');
  console.log(&#96;Failover completed in ~&#36;{failoverMs}ms: &#36;{addrBefore[1]} -&gt; &#36;{addrAfter[1]}&#96;);
  console.log(&#96;Pub/Sub event received -&gt; &#36;{switchEvents[0]}&#96;);
  console.log(&#96;Sentinel-aware app after failover: SET ok | before="&#36;{beforeStillThere}" | after="&#36;{afterVal}"&#96;);

  console.log('&#92;n=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===');
  const rewrittenLine = fs.readFileSync(confs[0], 'utf8').split('&#92;n').find((l) =&gt; l.startsWith('sentinel monitor '));
  console.log(&#96;Rewritten line in sentinel-1.conf -&gt; &#36;{rewrittenLine}&#96;);

  console.log('&#92;n=== [STEP 5] QUORUM VS MAJORITY MATRIX ===');
  for (const [tot, q, alive] of [[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]) {
    const res = analyzeQuorumAndMajority(tot, q, alive);
    console.log(&#96;total=&#36;{res.totalSentinels} quorum=&#36;{res.quorum} majority=&#36;{res.majority} alive=&#36;{res.aliveSentinels} -&gt; ODOWN=&#36;{res.canReachOdown} | failoverAuth=&#36;{res.canAuthorizeFailover} | completes=&#36;{res.canCompleteFailover}&#96;);
  }
} finally {
  if (sentinelApp) sentinelApp.disconnect();
  if (sSub) sSub.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs
// Tái hiện 4 lỗi làm hỏng mã ứng dụng khi chuyển lên Redis Cluster (Bài 11.4):
// (1) Client không hiểu cụm (single Redis) gọi khoá nằm ở nút khác -&gt; lỗi MOVED
// (2) Lệnh nhiều khoá (MSET, SINTER, Lua 2 khoá) không cùng ô -&gt; lỗi CROSSSLOT
// (3) SELECT 1 -&gt; lỗi ERR SELECT is not allowed in cluster mode
// (4) Hash tag quá rộng {labflow} cho toàn bộ khoá -&gt; 100% khoá dồn vào đúng 1 nút, 2 nút kia rỗng!
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

const nodes = [];
let singleCli = null;
let clusterCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  execFileSync('redis-cli', [
    '--cluster', 'create',
    ...DATA_PORTS.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;),
    '--cluster-replicas', '1',
    '--cluster-yes',
  ], { encoding: 'utf8' });

  await sleep(600);
  singleCli = new Redis({ host: '127.0.0.1', port: 19120, maxRetriesPerRequest: 1 });
  clusterCli = new Redis.Cluster(DATA_PORTS.slice(0, 3).map((p) =&gt; ({ host: '127.0.0.1', port: p })));

  console.log('=== [BUGGY 1] NON-CLUSTER CLIENT HITS MOVED ===');
  await clusterCli.set('labflow:room:a101:meta', 'capacity=30');
  await clusterCli.set('labflow:room:b202:meta', 'capacity=45');
  await clusterCli.set('labflow:room:c303:meta', 'capacity=20');
  // Tìm một khoá chắc chắn không nằm trên nút 19120 để thấy MOVED rõ ràng
  let movedMsg = 'none';
  for (const k of ['labflow:room:a101:meta', 'labflow:room:b202:meta', 'labflow:room:c303:meta', 'labflow:room:d404:meta']) {
    try {
      await singleCli.get(k);
    } catch (e) {
      movedMsg = &#96;GET &#36;{k} on :19120 -&gt; &#36;{e.message}&#96;;
      break;
    }
  }
  console.log(movedMsg);

  console.log('&#92;n=== [BUGGY 2] MULTI-KEY COMMANDS FAIL WITH CROSSSLOT ===');
  const slot1 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:meta');
  const slot2 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:bookings');
  console.log(&#96;KEYSLOT(labflow:room:a101:meta)=&#36;{slot1} | KEYSLOT(labflow:room:a101:bookings)=&#36;{slot2}&#96;);

  const tests = [
    ['MSET', () =&gt; clusterCli.mset('labflow:room:a101:meta', '30', 'labflow:room:a101:bookings', '5')],
    ['SINTER', () =&gt; clusterCli.sinter('labflow:tag:iot', 'labflow:tag:ai')],
    ['LUA 2 keys', () =&gt; clusterCli.eval('return {redis.call("GET", KEYS[1]), redis.call("GET", KEYS[2])}', 2, 'labflow:room:a101:meta', 'labflow:room:a101:bookings')],
  ];
  for (const [label, fn] of tests) {
    try {
      await fn();
      console.log(&#96;&#36;{label} -&gt; OK&#96;);
    } catch (e) {
      console.log(&#96;&#36;{label} -&gt; ERROR: &#36;{e.message}&#96;);
    }
  }

  console.log('&#92;n=== [BUGGY 3] SELECT 1 IS FORBIDDEN IN CLUSTER MODE ===');
  let selErr = 'none';
  try {
    await singleCli.call('SELECT', 1);
  } catch (e) {
    selErr = e.message;
  }
  console.log(&#96;SELECT 1 -&gt; ERROR: &#36;{selErr}&#96;);

  console.log('&#92;n=== [BUGGY 4] OVERBROAD HASH TAG {labflow} COLLAPSES ALL KEYS TO 1 SHARD ===');
  const tagSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', '{labflow}:room:r001');
  for (let i = 1; i &lt;= 90; i++) {
    await clusterCli.set(&#96;{labflow}:room:r&#36;{String(i).padStart(3, '0')}&#96;, 'ok');
  }
  const counts = [];
  for (const mNode of clusterCli.nodes('master')) {
    counts.push(await mNode.dbsize());
  }
  counts.sort((a, b) =&gt; b - a);
  console.log(&#96;All 90 {labflow}:* keys hashed to ONE slot (&#36;{tagSlot}) -&gt; master DBSIZE distribution (desc): [&#36;{counts.join(', ')}]&#96;);
} finally {
  if (singleCli) singleCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs
// Khung khởi đầu Nhiệm vụ 4 (Bài 11.4) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Chuyển kết quả CLUSTER SHARDS (Redis 7.0+) thành danh sách { start, end, host, port } của từng bản chính
function parseShards(rawShards) {
  const result = [];
  for (const entry of rawShards) {
    const shard = pairsToObj(entry);
    const shardNodes = (shard.nodes ?? []).map(pairsToObj);
    const master = shardNodes.find((n) =&gt; n.role === 'master');
    if (!master) continue;
    const host = master.endpoint || master.ip;
    const port = Number(master.port);
    for (let i = 0; i &lt; shard.slots.length; i += 2) {
      result.push({ start: Number(shard.slots[i]), end: Number(shard.slots[i + 1]), host, port });
    }
  }
  return result.sort((a, b) =&gt; a.start - b.start);
}

// TODO 1: Viết hàm roomKey(roomId, field) dùng hash tag hẹp theo thực thể &#96;{room:&lt;roomId&gt;}:&lt;field&gt;&#96;
function roomKey(roomId, field) {
  throw new Error('TODO 1: implement entity-scoped roomKey');
}

const nodes = [];
let clusterCli = null;
let sSubCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  // TODO 2:
  // (a) Chạy &#96;redis-cli --cluster create 127.0.0.1:19120 ... 127.0.0.1:19125 --cluster-replicas 1 --cluster-yes&#96;
  // (b) Chờ ~600ms rồi khởi tạo &#96;clusterCli = new Redis.Cluster([...])&#96; với 3 nút mồi (19120, 19121, 19122)
  throw new Error('TODO 2: create 6-node cluster and connect Redis.Cluster with 3 seed nodes');

  // Chờ cụm hội tụ hoàn toàn (cluster_state:ok)
  let cInfo = {};
  const readyEnd = Date.now() + 8000;
  while (Date.now() &lt; readyEnd) {
    cInfo = parseInfo(await clusterCli.call('CLUSTER', 'INFO'));
    if (cInfo.cluster_state === 'ok' &amp;&amp; cInfo.cluster_size === '3') break;
    await sleep(200);
  }

  console.log('=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===');
  console.log(&#96;cluster_state=&#36;{cInfo.cluster_state} | slots_assigned=&#36;{cInfo.cluster_slots_assigned} | known_nodes=&#36;{cInfo.cluster_known_nodes} | size=&#36;{cInfo.cluster_size}&#96;);
  const shards = parseShards(await clusterCli.call('CLUSTER', 'SHARDS'));
  for (const s of shards) {
    console.log(&#96;shard slots [&#36;{s.start}..&#36;{s.end}] -&gt; master &#36;{s.host}:&#36;{s.port} (&#36;{s.end - s.start + 1} slots)&#96;);
  }

  console.log('&#92;n=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===');
  const kMeta = roomKey('a101', 'meta');
  const kSeats = roomKey('a101', 'seats_left');
  const kEquip = roomKey('a101', 'equip');
  const kMaint = roomKey('a101', 'maint');
  const kLastBooker = roomKey('a101', 'last_booker');

  const sMeta = await clusterCli.call('CLUSTER', 'KEYSLOT', kMeta);
  const sSeats = await clusterCli.call('CLUSTER', 'KEYSLOT', kSeats);
  console.log(&#96;KEYSLOT(&#36;{kMeta})=&#36;{sMeta} | KEYSLOT(&#36;{kSeats})=&#36;{sSeats} | sameSlot=&#36;{sMeta === sSeats}&#96;);

  // TODO 3: Trên cùng ô 9530 của phòng a101:
  // - MSET kMeta='Lab AI A101', kSeats='10' rồi MGET [kMeta, kSeats] -&gt; mgetRes
  // - SADD kEquip ('oscilloscope', 'raspi', 'multimeter') và kMaint ('raspi', 'projector') rồi SINTER -&gt; shared
  // - Chạy Lua script 2 khoá (KEYS[1]=kSeats, KEYS[2]=kLastBooker, ARGV[1]='sv_cuong') giảm chỗ trống nếu &gt; 0 -&gt; remaining
  const reserveLua = &#96;
    local left = tonumber(redis.call('GET', KEYS[1]) or '0')
    if left &lt;= 0 then return -1 end
    redis.call('DECR', KEYS[1])
    redis.call('SET', KEYS[2], ARGV[1])
    return left - 1
  &#96;;
  let mgetRes = [];
  let shared = [];
  let remaining = -1;
  // ... điền lệnh MSET/MGET, SADD/SINTER và eval(reserveLua, ...) tại đây ...
  console.log(&#96;MGET=&#36;{JSON.stringify(mgetRes)} | SINTER=&#36;{JSON.stringify(shared)} | Lua reserve remaining=&#36;{remaining}&#96;);

  console.log('&#92;n=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===');
  for (let i = 1; i &lt;= 90; i++) {
    const id = &#96;r&#36;{String(i).padStart(3, '0')}&#96;;
    await clusterCli.set(roomKey(id, 'status'), 'open');
  }
  const perMaster = [];
  for (const mNode of clusterCli.nodes('master')) {
    perMaster.push(await mNode.dbsize());
  }
  const minKeys = Math.min(...perMaster);
  const maxKeys = Math.max(...perMaster);
  const slotCountA101 = await clusterCli.nodes('master')
    .reduce(async (accP, mNode) =&gt; {
      const acc = await accP;
      const c = await mNode.call('CLUSTER', 'COUNTKEYSINSLOT', sMeta);
      return acc + Number(c);
    }, Promise.resolve(0));
  console.log(&#96;3-master DBSIZE distribution: [&#36;{perMaster.join(', ')}] (min=&#36;{minKeys}, max=&#36;{maxKeys}, all&gt;0=&#36;{minKeys &gt; 0})&#96;);
  console.log(&#96;CLUSTER COUNTKEYSINSLOT &#36;{sMeta} ({room:a101}:*) = &#36;{slotCountA101}&#96;);

  console.log('&#92;n=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===');
  const checkOut = execFileSync('redis-cli', ['--cluster', 'check', '127.0.0.1:19120'], { encoding: 'utf8' });
  const checkSummary = checkOut.split('&#92;n').filter((l) =&gt; l.includes('[OK]')).map((l) =&gt; l.trim());
  for (const line of checkSummary) console.log(line);

  console.log('&#92;n=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===');
  const channel = '{room:a101}:events';
  const chSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', channel);
  const owner = shards.find((s) =&gt; chSlot &gt;= s.start &amp;&amp; chSlot &lt;= s.end);
  const received = [];
  // TODO 4: Mở sSubCli = new Redis({ host: owner.host, port: owner.port }) nối ĐÚNG nút giữ ô 9530
  // (nếu nối new Redis() vào :19120 sẽ dính lỗi MOVED 9530 127.0.0.1:19121!),
  // gọi await sSubCli.ssubscribe(channel), lắng nghe sự kiện 'smessage' đẩy &#96;&#36;{ch} =&gt; &#36;{msg}&#96; vào received,
  // rồi phát 'door-unlocked' bằng await clusterCli.call('SPUBLISH', channel, 'door-unlocked') và chờ 150ms.
  console.log(&#96;Sharded Pub/Sub slot=&#36;{chSlot} on :&#36;{owner.port} | received=&#36;{JSON.stringify(received)}&#96;);
} finally {
  if (sSubCli) sSubCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs
// Tái hiện 2 sai lầm phổ biến khi chọn kiến trúc mở rộng (Bài 11.5):
// (1) Chưa đo MEMORY USAGE / chưa dọn dữ liệu rác (khoá không TTL, stream IoT không MAXLEN, JSON phình)
//     nhưng đã kết luận "hết RAM rồi, lên Cluster 6 nút thôi!"
// (2) Hàm chọn kiến trúc ngây thơ cứ thấy "Redis chậm" hoặc "&gt;5.000 ops/s" là đòi lên Redis Cluster
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Hàm quyết định SAI: không kiểm RAM, không kiểm ops/s so với benchmark 1 máy, không tách workload
function naiveRecommend(workload) {
  if (workload.opsPerSec &gt; 5000 || workload.needsHa || workload.peakDataGB &gt; 2) {
    return 'Redis Cluster (6 nodes)';
  }
  return 'Single instance';
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] BLOATED DATASET (NO TTL, UNBOUNDED STREAM, FAT JSON) ===');
  const pipe = cli.pipeline();
  // 1.500 phiên đăng nhập cũ KHÔNG có TTL, nhồi thừa toàn bộ lịch sử trang
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  for (let i = 0; i &lt; 1500; i++) {
    pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession); // quên EX!
  }
  // 4.000 bản ghi cảm biến IoT đẩy vào Stream KHÔNG giới hạn MAXLEN
  for (let i = 0; i &lt; 4000; i++) {
    pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  }
  await pipe.exec();

  const mem = parseInfo(await cli.info('memory'));
  const ks = parseInfo(await cli.info('keyspace'));
  const sessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:stale:0');
  const streamBytes = await cli.call('MEMORY', 'USAGE', 'labflow:iot:temp');
  const streamLen = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Bloated session MEMORY USAGE = &#36;{sessBytes} bytes (NO TTL!)&#96;);
  console.log(&#96;Unbounded IoT stream: XLEN=&#36;{streamLen} | MEMORY USAGE=&#36;{streamBytes} bytes&#96;);
  console.log(&#96;Server used_memory=&#36;{mem.used_memory} (&#36;{mem.used_memory_human}) | keyspace=&#36;{ks.db0}&#96;);

  console.log('&#92;n=== [BUGGY 2] PREMATURE CLUSTER RECOMMENDATIONS ===');
  const workloads = [
    { name: 'LabFlow registration peak', peakDataGB: 3.5, opsPerSec: 18000, needsHa: true },
    { name: 'Cache (LRU) + Queue (noeviction)', peakDataGB: 4.0, opsPerSec: 15000, needsHa: false },
  ];
  for (const w of workloads) {
    console.log(&#96;&#36;{w.name} (&#36;{w.peakDataGB} GB, &#36;{w.opsPerSec} ops/s) -&gt; naive choice: &#36;{naiveRecommend(w)}  &lt;-- OVERKILL!&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs
// Khung khởi đầu Nhiệm vụ 5 (Bài 11.5) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// TODO 1: Viết hàm estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 })
// Trả về { peakDataMB, peakDataGB, requiredMachineRamGB, recommendedTierGB }
// trong đó requiredMachineRamGB = peakDataGB / targetUtilRatio, và recommendedTierGB chọn mức kế tiếp trong [2, 4, 8, 16, 32, 64, 128, 256]
function estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 }) {
  throw new Error('TODO 1: implement estimateCapacity');
}

// TODO 2: Viết hàm recommendArchitecture(w) theo cây quyết định 4 bước &amp; 5 kiến trúc của Bài 11.5
// Đầu vào w có thể chứa: { name, peakDataGB, sustainedWriteOpsPerSec, mixedEvictionPolicies, needsAutoFailover, preferManaged, needsBackupOffload, readHeavy, maxSingleMachineRamGB }
// Trả về object { choice, reason }:
// - mixedEvictionPolicies -&gt; choice: 'Two separate instances (or two Sentinel sets)'
// - peakDataGB &gt; (maxSingleMachineRamGB ?? 64) * 0.65 hoặc sustainedWriteOpsPerSec &gt; 60000 -&gt; choice: '4 · Redis Cluster'
// - needsAutoFailover -&gt; preferManaged ? '5 · Managed Redis (HA)' : '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)'
// - needsBackupOffload || readHeavy -&gt; '2 · Primary + Replica'
// - còn lại -&gt; '1 · Single instance'
function recommendArchitecture(w) {
  throw new Error('TODO 2: implement recommendArchitecture');
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===');
  const cleanBench = (raw) =&gt; raw
    .split(/&#92;r?&#92;n/)
    .map((l) =&gt; l.split('&#92;r').pop().trim())
    .filter((l) =&gt; /^(SET|GET):.*requests per second/.test(l))
    .join('&#92;n');
  // TODO 3: Chạy redis-benchmark trên 127.0.0.1:19132 không pipeline (-t set,get -n 100000 -c 25 -q)
  // và có pipeline (-P 16), rồi đọc instantaneous_ops_per_sec &amp; total_commands_processed từ &#96;await cli.info('stats')&#96;
  throw new Error('TODO 3: run redis-benchmark (plain vs -P 16) and read INFO stats');
  const benchPlain = '';
  const benchPipe = '';
  const liveStats = parseInfo(await cli.info('stats'));
  console.log('-- Without pipeline (-c 25, -n 100000):');
  console.log(benchPlain);
  console.log('-- With pipeline (-P 16):');
  console.log(benchPipe);
  console.log(&#96;Live INFO stats: instantaneous_ops_per_sec=&#36;{liveStats.instantaneous_ops_per_sec} | total_commands_processed=&#36;{liveStats.total_commands_processed}&#96;);

  console.log('&#92;n=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===');
  await cli.flushall();
  // Dữ liệu phình nền (trước tối ưu): 1.500 JSON phiên không TTL + Stream IoT 4.000 mục không trần
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  let pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession);
  for (let i = 0; i &lt; 4000; i++) pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  await pipe.exec();
  const memBefore = parseInfo(await cli.info('memory'));
  const beforeDatasetBytes = Number(memBefore.used_memory_dataset);

  // TODO 4: Áp dụng 3 tối ưu rẻ tiền sau khi gọi await cli.flushall():
  // (1) Nạp 1.500 phiên gọn dạng hash &#96;labflow:sess:&#36;{i}&#96; (uid='sv1042', role='student', room='A101') kèm EXPIRE 3600
  // (2) Nạp 4.000 bản ghi vào stream &#96;labflow:iot:temp&#96; với &#96;MAXLEN ~ 200&#96; (room='A101', temp='26.4')
  // Đo lại &#96;used_memory_dataset&#96;, &#96;used_memory_human&#96;, &#96;used_memory_peak_human&#96; từ &#96;INFO memory&#96; để xác nhận tiết kiệm &gt;50% RAM tập dữ liệu!
  const memAfter = parseInfo(await cli.info('memory'));
  const afterDatasetBytes = Number(memAfter.used_memory_dataset);
  const savedPct = (((beforeDatasetBytes - afterDatasetBytes) / beforeDatasetBytes) * 100).toFixed(1);

  const compactSessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:0');
  const compactEnc = await cli.call('OBJECT', 'ENCODING', 'labflow:sess:0');
  const bytesPerField = await cli.eval("return math.floor(redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1]))", 1, 'labflow:sess:0');
  const ksAfter = parseInfo(await cli.info('keyspace'));
  const xlenAfter = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Compact session hash: encoding=&#36;{compactEnc} | MEMORY USAGE=&#36;{compactSessBytes} bytes | ~&#36;{bytesPerField} bytes/field&#96;);
  console.log(&#96;Trimmed IoT stream XLEN=&#36;{xlenAfter} | keyspace=&#36;{ksAfter.db0}&#96;);
  console.log(&#96;INFO memory: used_memory_human=&#36;{memAfter.used_memory_human} | used_memory_peak_human=&#36;{memAfter.used_memory_peak_human} (peak=&#36;{memAfter.used_memory_peak} bytes)&#96;);
  console.log(&#96;Dataset RAM (used_memory_dataset): before=&#36;{beforeDatasetBytes} bytes -&gt; after=&#36;{afterDatasetBytes} bytes | saved=&#36;{savedPct}% (&gt;50% reclaimed without Cluster!)&#96;);

  console.log('&#92;n=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===');
  const cap1M = estimateCapacity({ bytesPerItem: Number(compactSessBytes), peakItems: 1_000_000, targetUtilRatio: 0.65 });
  const capPeak = estimateCapacity({ bytesPerItem: 312, peakItems: 9_800_000, targetUtilRatio: 0.65 });
  console.log(&#96;1M compact sessions (&#36;{compactSessBytes}B each): peak=&#36;{cap1M.peakDataMB} MB (&#36;{cap1M.peakDataGB} GB) -&gt; host tier=&#36;{cap1M.recommendedTierGB} GB&#96;);
  console.log(&#96;9.8M sessions (312B each): peak=&#36;{capPeak.peakDataGB} GB -&gt; need &#36;{capPeak.requiredMachineRamGB} GB -&gt; host tier=&#36;{capPeak.recommendedTierGB} GB&#96;);

  console.log('&#92;n=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===');
  const cases = [
    { name: '1. LabFlow on 6 GB VPS (normal)', peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true },
    { name: '2. LabFlow campus registration peak', peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true, preferManaged: false },
    { name: '3. Cache (allkeys-lru) + Queue (noeviction)', peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true },
    { name: '4. Multi-campus IoT (post-optimization)', peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 },
  ];
  for (const c of cases) {
    const rec = recommendArchitecture(c);
    console.log(&#96;&#36;{c.name} -&gt; &#36;{rec.choice} | why: &#36;{rec.reason}&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs
// Nhiệm vụ 6 — Chẩn đoán &amp; vá 5 lỗi mở rộng ẩn của LabFlow trước đợt cao điểm (Bản khởi đầu: 0/5 passed)
// Chạy thử để thấy cả 5 mục FAIL, sau đó sửa đúng 5 chỗ TODO 1..5 để đạt AUDIT RESULT: 5/5 passed!
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-audit-06');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// =========================================================================
// CẤU HÌNH &amp; HÀM CẦN KIỂM TOÁN — CHẨN ĐOÁN VÀ SỬA 5 PHẦN TODO BÊN DƯỚI
// (Chạy script trước để đọc triệu chứng [FAIL] của từng Check 1..5)
// =========================================================================

// TODO 1 (Bài 11.1): Chẩn đoán và sửa cấu hình nhân bản cho Check 1
const REPL_CONFIG = {
  backlogSize: '16384',
  disklessSync: 'no',
  masterPassword: 'labflow-audit-pw',
  replicaMasterAuth: 'wrong-pw',
};

// TODO 2 (Bài 11.2): Chẩn đoán và sửa cấu hình an toàn ghi + hàm criticalWrite cho Check 2
const SAFETY_CONFIG = {
  minReplicasToWrite: 1,
  minReplicasMaxLag: 1,
  replicaCount: 1,
};
async function criticalWrite(masterCli, key, val, requiredReplicas) {
  await masterCli.set(key, val);
  await masterCli.call('WAIT', requiredReplicas, 200);
  return { ok: true, acked: requiredReplicas };
}

// TODO 3 (Bài 11.3): Chẩn đoán và sửa cách khởi tạo client ứng dụng cho Check 3
function createAppClientForSentinel(masterPort, sentinelPorts, masterName) {
  return new Redis({ host: '127.0.0.1', port: masterPort, maxRetriesPerRequest: 2 });
}

// TODO 4 (Bài 11.4): Chẩn đoán và sửa hai hàm đặt tên khoá Cluster cho Check 4
function buildRoomPairKeys(roomId) {
  return {
    metaKey: &#96;labflow:room:&#36;{roomId}:meta&#96;,
    seatsKey: &#96;labflow:seats:&#36;{roomId}:left&#96;,
  };
}
function buildSpreadRoomKey(roomId) {
  return &#96;{global}:room:&#36;{roomId}:status&#96;;
}

// TODO 5 (Bài 11.5): Chẩn đoán và sửa hàm tư vấn kiến trúc cho Check 5
function planScalingDecision(w) {
  return '4 · Redis Cluster';
}

// =========================================================================
// BỘ KIỂM TOÁN TỰ ĐỘNG — KHÔNG SỬA PHẦN BÊN DƯỚI
// =========================================================================
function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((c) =&gt; {
    if (blocked) { c.destroy(); return; }
    const u = net.connect(targetPort, '127.0.0.1');
    sockets.add(c); sockets.add(u);
    c.pipe(u); u.pipe(c);
    const clean = () =&gt; { sockets.delete(c); sockets.delete(u); c.destroy(); u.destroy(); };
    c.on('error', clean); u.on('error', clean); c.on('close', clean); u.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitUp(cli, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    const info = parseInfo(await cli.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return true;
    await sleep(100);
  }
  return false;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return { tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}

let passed = 0;
function report(num, title, ok, detail) {
  if (ok) passed++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] Check &#36;{num} — &#36;{title}: &#36;{detail}&#96;);
}

// --- CHECK 1: Replication backlog + masterauth + partial resync ---
{
  const d1 = path.join(TMP, 'c1');
  fs.mkdirSync(&#96;&#36;{d1}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{d1}/r&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d1}/m&#96;, '--requirepass', REPL_CONFIG.masterPassword, '--repl-diskless-sync-delay', '0']);
  const r = await batRedisTam(19135, ['--dir', &#96;&#36;{d1}/r&#96;]);
  const proxy = await startTcpProxy(19146, 19134);
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, password: REPL_CONFIG.masterPassword, maxRetriesPerRequest: 2 });
  const rCli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  try {
    await mCli.config('SET', 'repl-backlog-size', REPL_CONFIG.backlogSize);
    await mCli.config('SET', 'repl-diskless-sync', REPL_CONFIG.disklessSync);
    await rCli.config('SET', 'masterauth', REPL_CONFIG.replicaMasterAuth);
    await rCli.call('REPLICAOF', '127.0.0.1', '19146');
    const up = await waitUp(rCli, 1200);
    let ok = false;
    let detail = 'replica link stuck down (check masterauth)';
    if (up) {
      const sBefore = parseInfo(await mCli.info('stats'));
      proxy.cut();
      await sleep(100);
      const p = mCli.pipeline();
      for (let i = 0; i &lt; 40; i++) p.set(&#96;audit:b:&#36;{i}&#96;, 'y'.repeat(2048));
      await p.exec();
      proxy.restore();
      await sleep(1000);
      await waitUp(rCli, 2000);
      const sAfter = parseInfo(await mCli.info('stats'));
      const fullDelta = Number(sAfter.sync_full) - Number(sBefore.sync_full);
      const partDelta = Number(sAfter.sync_partial_ok) - Number(sBefore.sync_partial_ok);
      const bl = Number((await mCli.config('GET', 'repl-backlog-size'))[1]);
      const dl = (await mCli.config('GET', 'repl-diskless-sync'))[1];
      ok = bl &gt;= 67108864 &amp;&amp; dl === 'yes' &amp;&amp; fullDelta === 0 &amp;&amp; partDelta &gt;= 1;
      detail = &#96;backlog=&#36;{bl} diskless=&#36;{dl} fullDelta=&#36;{fullDelta} partialDelta=&#36;{partDelta}&#96;;
    }
    report(1, 'Replication auth, backlog &amp; partial resync (11.1)', ok, detail);
  } finally {
    mCli.disconnect(); rCli.disconnect();
    await proxy.close();
    await Promise.all([m.tat(), r.tat()]);
  }
}

// --- CHECK 2: min-replicas-to-write + WAIT return value ---
{
  const d2 = path.join(TMP, 'c2');
  fs.mkdirSync(&#96;&#36;{d2}/m&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d2}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const reps = [];
  const rClis = [];
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
  try {
    for (let i = 0; i &lt; SAFETY_CONFIG.replicaCount; i++) {
      const p = 19135 + i;
      fs.mkdirSync(&#96;&#36;{d2}/r&#36;{i}&#96;, { recursive: true });
      reps.push(await batRedisTam(p, ['--dir', &#96;&#36;{d2}/r&#36;{i}&#96;]));
      const c = new Redis({ host: '127.0.0.1', port: p, maxRetriesPerRequest: 2 });
      rClis.push(c);
      await c.call('REPLICAOF', '127.0.0.1', '19134');
      await waitUp(c, 3000);
    }
    await mCli.config('SET', 'min-replicas-to-write', String(SAFETY_CONFIG.minReplicasToWrite));
    await mCli.config('SET', 'min-replicas-max-lag', String(SAFETY_CONFIG.minReplicasMaxLag));
    // Kiểm WAIT khi yêu cầu nhiều hơn số bản sao đang có (5) -&gt; phải trả ok=false!
    const impossibleWait = await criticalWrite(mCli, 'audit:w1', 'v1', 5);
    // Tắt 1 bản sao -&gt; với &gt;=2 bản sao, master vẫn phải ghi được sau khi quá max-lag
    rClis[0].disconnect();
    await reps[0].tat();
    await sleep(1600);
    let writeAfterLoss = 'OK';
    try {
      await mCli.set('audit:w2', 'still-alive');
    } catch (e) {
      writeAfterLoss = e.message;
    }
    const ok = SAFETY_CONFIG.replicaCount &gt;= 2 &amp;&amp; impossibleWait.ok === false &amp;&amp; writeAfterLoss === 'OK';
    report(2, 'min-replicas-to-write resilience &amp; WAIT check (11.2)', ok, &#96;replicas=&#36;{SAFETY_CONFIG.replicaCount} wait(5).ok=&#36;{impossibleWait.ok} writeAfter1Loss="&#36;{writeAfterLoss}"&#96;);
  } finally {
    mCli.disconnect();
    for (const c of rClis) c.disconnect();
    await Promise.all([m.tat(), ...reps.map((x) =&gt; x.tat())]);
  }
}

// --- CHECK 3: Sentinel failover with Sentinel-aware app client ---
{
  const sDir = path.join(TMP, 'sent');
  fs.mkdirSync(&#96;&#36;{sDir}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r1&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r2&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{sDir}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const r1 = await batRedisTam(19135, ['--dir', &#96;&#36;{sDir}/r1&#96;]);
  const r2 = await batRedisTam(19136, ['--dir', &#96;&#36;{sDir}/r2&#96;]);
  const r1Cli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  const r2Cli = new Redis({ host: '127.0.0.1', port: 19136, maxRetriesPerRequest: 2 });
  const sPorts = [19137, 19138, 19139];
  const sProcs = [];
  let s1Cli = null;
  let appCli = null;
  try {
    await r1Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await r2Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await Promise.all([waitUp(r1Cli), waitUp(r2Cli)]);
    for (let i = 0; i &lt; sPorts.length; i++) {
      const cp = path.join(sDir, &#96;s-&#36;{i}.conf&#96;);
      fs.writeFileSync(cp, &#96;port &#36;{sPorts[i]}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{sDir}&#92;nsentinel monitor audit-master 127.0.0.1 19134 2&#92;nsentinel down-after-milliseconds audit-master 2000&#92;nsentinel failover-timeout audit-master 15000&#92;nsentinel parallel-syncs audit-master 1&#92;n&#96;);
      sProcs.push(await startSentinel(sPorts[i], cp));
    }
    s1Cli = new Redis({ host: '127.0.0.1', port: 19137, maxRetriesPerRequest: 2 });
    const end = Date.now() + 7000;
    while (Date.now() &lt; end) {
      const arr = await s1Cli.call('SENTINEL', 'master', 'audit-master');
      const obj = Object.fromEntries(Array.from({ length: arr.length / 2 }, (_, i) =&gt; [arr[i * 2], arr[i * 2 + 1]]));
      if (Number(obj['num-slaves']) &gt;= 2 &amp;&amp; Number(obj['num-other-sentinels']) &gt;= 2) break;
      await sleep(200);
    }
    appCli = createAppClientForSentinel(19134, sPorts, 'audit-master');
    await appCli.set('audit:s:before', 'ok');
    await s1Cli.call('SENTINEL', 'failover', 'audit-master');
    const oldMasterCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
    const foEnd = Date.now() + 12000;
    let newPort = '19134';
    while (Date.now() &lt; foEnd) {
      const addr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'audit-master');
      const oldInfo = await oldMasterCli.info('replication');
      if (addr[1] !== '19134' &amp;&amp; oldInfo.includes('role:slave')) { newPort = addr[1]; break; }
      await sleep(250);
    }
    oldMasterCli.disconnect();
    await sleep(600);
    let afterRes = 'OK';
    try {
      await appCli.set('audit:s:after', 'ok-new-master');
    } catch (e) {
      afterRes = e.message;
    }
    const ok = newPort !== '19134' &amp;&amp; afterRes === 'OK';
    report(3, 'Sentinel-aware client survives failover (11.3)', ok, &#96;newMaster=:&#36;{newPort} appWrite="&#36;{afterRes}"&#96;);
  } finally {
    if (appCli) appCli.disconnect();
    if (s1Cli) s1Cli.disconnect();
    r1Cli.disconnect(); r2Cli.disconnect();
    await Promise.all(sProcs.map((x) =&gt; x.tat()));
    await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  }
}

// --- CHECK 4: Cluster multi-key hash tag + even shard distribution ---
{
  const cDir = path.join(TMP, 'clu');
  fs.mkdirSync(cDir, { recursive: true });
  const cPorts = [19140, 19141, 19142];
  const cBus = [19143, 19144, 19145];
  const cNodes = [];
  let cCli = null;
  try {
    for (let i = 0; i &lt; 3; i++) {
      const d = path.join(cDir, &#96;n-&#36;{cPorts[i]}&#96;);
      fs.mkdirSync(d, { recursive: true });
      cNodes.push(await batRedisTam(cPorts[i], [
        '--dir', d,
        '--cluster-enabled', 'yes',
        '--cluster-port', String(cBus[i]),
        '--cluster-config-file', &#96;nodes-&#36;{cPorts[i]}.conf&#96;,
        '--cluster-node-timeout', '3000',
      ]));
    }
    execFileSync('redis-cli', ['--cluster', 'create', ...cPorts.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;), '--cluster-replicas', '0', '--cluster-yes'], { encoding: 'utf8' });
    await sleep(500);
    cCli = new Redis.Cluster(cPorts.map((p) =&gt; ({ host: '127.0.0.1', port: p })));
    const { metaKey, seatsKey } = buildRoomPairKeys('a101');
    let msetStatus = 'OK';
    try {
      await cCli.mset(metaKey, 'Lab A101', seatsKey, '12');
    } catch (e) {
      msetStatus = e.message;
    }
    for (let i = 1; i &lt;= 60; i++) {
      await cCli.set(buildSpreadRoomKey(&#96;r&#36;{String(i).padStart(3, '0')}&#96;), 'open');
    }
    const sizes = [];
    for (const mn of cCli.nodes('master')) sizes.push(await mn.dbsize());
    const spreadOk = sizes.every((n) =&gt; n &gt;= 10);
    const ok = msetStatus === 'OK' &amp;&amp; spreadOk;
    report(4, 'Cluster entity hash tags &amp; even distribution (11.4)', ok, &#96;MSET="&#36;{msetStatus}" shardSizes=[&#36;{sizes.join(',')}]&#96;);
  } finally {
    if (cCli) cCli.disconnect();
    await Promise.all(cNodes.map((n) =&gt; n.tat()));
  }
}

// --- CHECK 5: Honest scaling architecture decision matrix ---
{
  const suite = [
    { w: { peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true }, expect: '2 · Primary + Replica' },
    { w: { peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true }, expect: '3 · Sentinel' },
    { w: { peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true }, expect: 'Two separate instances' },
    { w: { peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 }, expect: '4 · Redis Cluster' },
  ];
  const hits = suite.filter((t) =&gt; String(planScalingDecision(t.w)).startsWith(t.expect)).length;
  const ok = hits === suite.length;
  report(5, 'Honest capacity &amp; architecture decisions (11.5)', ok, &#96;matched=&#36;{hits}/&#36;{suite.length}&#96;);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/5 passed&#96;);
EOF</code></pre>



<p><strong>Shared helper — save as <code>cong-cu/redis-tam.mjs</code>:</strong></p>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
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
}</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Replication</span><span class="lz-d">masterauth, 64 MB backlog, diskless sync, proxy 19105, cascade chain, partial resync, REPLICAOF NO ONE</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Repl limits</span><span class="lz-d">Async write loss, checked WAIT &amp; WAITAOF, 2-replica min-replicas-to-write, RYOW pin, MASTERDOWN</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Sentinel HA</span><span class="lz-d">3 Sentinels, ckquorum, quorum vs majority, SENTINEL failover drill, Sentinel-aware client</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Cluster 16384</span><span class="lz-d">6-node Cluster, CLUSTER SHARDS, MOVED &amp; CROSSSLOT, {room:id} hash tags, balanced shards, SPUBLISH</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Capacity math</span><span class="lz-d">redis-benchmark, INFO stats/memory, &gt;50% dataset RAM shrink, 65% fork sizing, honest 5-architecture choice</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Scaling audit</span><span class="lz-d">Diagnose &amp; patch 5 hidden Chapter 11 bugs until AUDIT RESULT reaches 5/5 passed</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Build authenticated replication, stop FULLRESYNC storms, and chain a cascading replica</h4>
<p><strong>Why this step:</strong> Attaching a replica takes one command (<code>REPLICAOF</code>), yet the first full sync forks the primary just like <code>BGSAVE</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Lesson 9.3</a>) and buffers every concurrent write in the replica output buffer (<a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Lesson 11.1</a>). If <code>repl-backlog-size</code> stays at its 1 MB default, even a brief network blip overwrites the ring buffer and forces another full fork and transfer. Putting <code>BGSAVE</code> on a replica and chaining read-only replicas via cascading protects the primary on a 6 GB VPS.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs</code> to observe three live failures: writing directly to a replica (<code>READONLY</code>), a tiny 16 KB backlog causing <code>sync_full</code> to increment after a 100 KB burst during a short drop, and a replica missing <code>masterauth</code> stuck at <code>master_link_status:down</code>.</li>
  <li>Save <code>chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs</code> and complete <code>TODO 1–4</code> (the Step 1–5 verification &amp; print scaffolding, including the <code>labflow:room:b202:status = "booked"</code> write and the 100 KB outage simulation, are pre-filled):
    <ul>
      <li><code>TODO 1</code>: Implement <code>recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2)</code> returning at least <code>64</code> MB.</li>
      <li><code>TODO 2</code>: Configure the authenticated primary with <code>repl-backlog-size 64mb</code>, <code>repl-diskless-sync yes</code>, and <code>repl-diskless-sync-delay 0</code> (use <code>5</code> seconds in production to batch multiple connecting replicas into one fork).</li>
      <li><code>TODO 3</code>: Set <code>masterauth</code> to <code>SECRET</code> on <code>replica1</code> and attach it <strong>through the TCP proxy port <code>19105</code></strong> (<code>REPLICAOF 127.0.0.1 19105</code>, which forwards to primary <code>19101</code>) — do <em>not</em> point <code>replica1</code> straight at <code>19101</code> or Step 4's <code>proxy.cut()</code> will have no effect and <code>sync_partial_ok_delta</code> will stay <code>0</code>!</li>
      <li><code>TODO 4</code>: Because <code>replica1</code> also boots with <code>--requirepass SECRET</code>, set <code>masterauth</code> to <code>SECRET</code> on <code>replica2</code> as well before attaching it to <code>replica1</code> (<code>REPLICAOF 127.0.0.1 19102</code>) to form the cascade chain; the scaffold writes <code>labflow:room:b202:status = "booked"</code> and runs the 100 KB proxy outage proving <code>sync_full_delta=0</code> and <code>sync_partial_ok_delta=1</code>; finally promote <code>replica2</code> with <code>REPLICAOF NO ONE</code> so it becomes <code>role=master</code> while preserving <code>b202="booked"</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Starter file 1 — save as <code>chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs
// Tái hiện 3 lỗi nhân bản kinh điển (Bài 11.1):
// (1) Ghi vào bản sao mặc định (replica-read-only yes) -&gt; lỗi READONLY
// (2) repl-backlog-size quá nhỏ (16 KB) -&gt; mất kết nối ngắn làm rơi vào FULLRESYNC
// (3) Bản chính đòi xác thực nhưng bản sao quên masterauth -&gt; master_link_status:down mãi mãi
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/am&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/br&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Proxy TCP nhỏ trên 127.0.0.1 để mô phỏng đứt mạng ngắn giữa replica và master
async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-backlog-size', '16384', '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const authMaster = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/am&#96;, '--requirepass', 'labflow-repl-secret-2026']);
const badReplica = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/br&#96;]);
const proxy = await startTcpProxy(19105, 19101);

const mCli = new Redis({ host: '127.0.0.1', port: 19101, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19102, maxRetriesPerRequest: 2 });
const brCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] WRITE DIRECTLY TO REPLICA ===');
  await rCli.call('REPLICAOF', '127.0.0.1', '19105');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const readVal = await rCli.get('labflow:room:a101:status');
  let writeErr = 'none';
  try {
    await rCli.set('labflow:room:a101:status', 'booked-on-replica');
  } catch (e) {
    writeErr = e.message;
  }
  console.log(&#96;Replica GET labflow:room:a101:status = "&#36;{readVal}"&#96;);
  console.log(&#96;Replica SET error = &#36;{writeErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] TINY BACKLOG (16 KB) -&gt; FULLRESYNC AFTER BRIEF DROP ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  const replBefore = parseInfo(await mCli.info('replication'));
  console.log(&#96;Before drop: repl_backlog_size=&#36;{replBefore.repl_backlog_size} | sync_full=&#36;{statsBefore.sync_full} | sync_partial_ok=&#36;{statsBefore.sync_partial_ok} | sync_partial_err=&#36;{statsBefore.sync_partial_err}&#96;);

  // Cắt mạng tạm thời và ghi ~100 KB vượt quá backlog 16 KB
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();

  // Nối mạng lại -&gt; bản sao gửi PSYNC với offset đã bị ghi đè khỏi vòng đệm
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(rCli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  console.log(&#96;After reconnect: sync_full=&#36;{statsAfter.sync_full} (+&#36;{Number(statsAfter.sync_full) - Number(statsBefore.sync_full)}) | sync_partial_ok=&#36;{statsAfter.sync_partial_ok} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);

  console.log('&#92;n=== [BUGGY 3] REPLICA MISSING masterauth -&gt; STUCK DOWN ===');
  await brCli.call('REPLICAOF', '127.0.0.1', '19103');
  await sleep(600);
  const brInfo = parseInfo(await brCli.info('replication'));
  console.log(&#96;role=&#36;{brInfo.role} | master_link_status=&#36;{brInfo.master_link_status} | master_link_down_since_seconds=&#36;{brInfo.master_link_down_since_seconds}&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect(); brCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat(), authMaster.tat(), badReplica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Starter file 2 — save as <code>chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs
// Khung khởi đầu Nhiệm vụ 1 (Bài 11.1) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const SECRET = 'labflow-repl-secret-2026';
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết hàm tính cỡ repl-backlog-size (MB), tối thiểu 64 MB, từ Math.ceil(writeMBPerSec * maxDisconnectSec * safetyFactor)
function recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2) {
  throw new Error('TODO 1: implement recommendBacklogMB');
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--requirepass', SECRET]);
const replica1 = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r1&#96;, '--requirepass', SECRET]);
const replica2 = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/r2&#96;]);
const proxy = await startTcpProxy(19105, 19101); // Proxy TCP 19105 -&gt; 19101 để mô phỏng đứt mạng ở Bước 4

const mCli = new Redis({ host: '127.0.0.1', port: 19101, password: SECRET, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19102, password: SECRET, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19103, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===');
  // TODO 2: Cấu hình trên master (mCli):
  // - repl-backlog-size = '64mb'
  // - repl-diskless-sync = 'yes'
  // - repl-diskless-sync-delay = '0' (0s cho lab chạy nhanh; production đặt 5s để gom nhiều bản sao vào 1 fork)
  throw new Error('TODO 2: CONFIG SET repl-backlog-size, repl-diskless-sync, repl-diskless-sync-delay');
  const cfg = pairsToObj(await mCli.config('GET', 'repl-backlog-size', 'repl-diskless-sync', 'repl-diskless-load', 'repl-ping-replica-period'));
  console.log(&#96;repl-backlog-size=&#36;{cfg['repl-backlog-size']} | repl-diskless-sync=&#36;{cfg['repl-diskless-sync']} | repl-diskless-load=&#36;{cfg['repl-diskless-load']} | ping-period=&#36;{cfg['repl-ping-replica-period']}s&#96;);
  console.log(&#96;Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend &#36;{recommendBacklogMB(1, 20, 2)} MB&#96;);

  console.log('&#92;n=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===');
  // TODO 3: Đặt masterauth = SECRET trên r1Cli, rồi gắn r1Cli qua CỔNG PROXY 19105 (REPLICAOF 127.0.0.1 19105)
  // Lưu ý: PHẢI trỏ vào cổng proxy 19105 (không trỏ thẳng 19101) để Bước 4 gọi proxy.cut() có tác dụng!
  const r1Info = await waitReplicaOnline(r1Cli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const mInfo = parseInfo(await mCli.info('replication'));
  const r1Info2 = parseInfo(await r1Cli.info('replication'));
  const lagBytes = Number(mInfo.master_repl_offset) - Number(r1Info2.slave_repl_offset);
  console.log(&#96;replica1: role=&#36;{r1Info.role} | master_link_status=&#36;{r1Info.master_link_status} | slave_read_only=&#36;{r1Info.slave_read_only}&#96;);
  console.log(&#96;offset lag: master_offset&gt;=replica_offset | lag_bytes=&#36;{lagBytes} | replica1 GET="&#36;{await r1Cli.get('labflow:room:a101:status')}"&#96;);

  console.log('&#92;n=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===');
  // TODO 4a: Vì replica1 cũng bật --requirepass SECRET, PHẢI đặt masterauth = SECRET trên r2Cli trước,
  // rồi chạy REPLICAOF 127.0.0.1 19102 để nối dây chuyền replica2 bám theo replica1.
  const r2Info = await waitReplicaOnline(r2Cli);
  await mCli.set('labflow:room:b202:status', 'booked');
  await sleep(450);
  const mInfoCascade = parseInfo(await mCli.info('replication'));
  const r1InfoCascade = parseInfo(await r1Cli.info('replication'));
  console.log(&#96;master connected_slaves=&#36;{mInfoCascade.connected_slaves} | replica1 connected_slaves=&#36;{r1InfoCascade.connected_slaves}&#96;);
  console.log(&#96;replica2 role=&#36;{r2Info.role} | master_port=&#36;{r2Info.master_port} | GET b202="&#36;{await r2Cli.get('labflow:room:b202:status')}"&#96;);

  console.log('&#92;n=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(r1Cli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  const fullDelta = Number(statsAfter.sync_full) - Number(statsBefore.sync_full);
  const partialDelta = Number(statsAfter.sync_partial_ok) - Number(statsBefore.sync_partial_ok);
  console.log(&#96;Reconnect result: sync_full_delta=&#36;{fullDelta} | sync_partial_ok_delta=&#36;{partialDelta} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);
  console.log(&#96;replica2 synced burst:49 length=&#36;{(await r2Cli.get('labflow:burst:49'))?.length ?? 0}&#96;);

  console.log('&#92;n=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===');
  // TODO 4b: Thăng cấp r2Cli bằng lệnh REPLICAOF NO ONE
  const promoted = parseInfo(await r2Cli.info('replication'));
  await r2Cli.set('labflow:promoted:check', 'writable-now');
  console.log(&#96;replica2 after promote: role=&#36;{promoted.role} | preserved b202="&#36;{await r2Cli.get('labflow:room:b202:status')}" | new write="&#36;{await r2Cli.get('labflow:promoted:check')}"&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Reproduce READONLY, tiny-backlog FULLRESYNC, and missing masterauth
node chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs

# 2. Direct redis-cli inspection commands (omit -p for default 6379)
redis-cli INFO replication
redis-cli INFO stats | grep -E "sync_full|sync_partial_ok|sync_partial_err"
redis-cli CONFIG GET repl-backlog-size repl-diskless-sync repl-diskless-sync-delay

# 3. Run your completed Task 1 script
node chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs</code></pre>

<p>Expected output from <code>01-replication-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] WRITE DIRECTLY TO REPLICA ===
Replica GET labflow:room:a101:status = "available"
Replica SET error = READONLY You can't write against a read only replica.

=== [BUGGY 2] TINY BACKLOG (16 KB) -&gt; FULLRESYNC AFTER BRIEF DROP ===
Before drop: repl_backlog_size=16384 | sync_full=1 | sync_partial_ok=0 | sync_partial_err=1
After reconnect: sync_full=2 (+1) | sync_partial_ok=0 | sync_partial_err=2

=== [BUGGY 3] REPLICA MISSING masterauth -&gt; STUCK DOWN ===
role=slave | master_link_status=down | master_link_down_since_seconds=-1</div>

<p>Expected output from your completed <code>01-replication-fixed.mjs</code>:</p>
<div class="out">=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===
repl-backlog-size=67108864 | repl-diskless-sync=yes | repl-diskless-load=disabled | ping-period=10s
Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend 64 MB

=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===
replica1: role=slave | master_link_status=up | slave_read_only=1
offset lag: master_offset&gt;=replica_offset | lag_bytes=0 | replica1 GET="available"

=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===
master connected_slaves=1 | replica1 connected_slaves=1
replica2 role=slave | master_port=19102 | GET b202="booked"

=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===
Reconnect result: sync_full_delta=0 | sync_partial_ok_delta=1 | sync_partial_err=1
replica2 synced burst:49 length=2048

=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===
replica2 after promote: role=master | preserved b202="booked" | new write="writable-now"</div>

<p><strong>Done when:</strong> <code>01-replication-fixed.mjs</code> prints <code>master_link_status=up</code>, <code>master connected_slaves=1 | replica1 connected_slaves=1</code>, <code>sync_full_delta=0 | sync_partial_ok_delta=1</code> after the 100 KB outage burst, and <code>replica2</code> becomes <code>role=master</code> keeping <code>b202="booked"</code>.</p>

<h4>Task 2 — Prove replication's limits: async write loss, WAIT/WAITAOF, NOREPLICAS, and stale reads</h4>
<p><strong>Why this step:</strong> Redis replication is asynchronous by design (<a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Lesson 11.2</a>): the primary replies <code>+OK</code> before forwarding bytes to replicas. Treating a single replica as "sync durability" or turning on <code>min-replicas-to-write 1</code> with only one replica causes silent data loss or preventable write outages. Meanwhile, reading from replicas breaks read-your-own-writes (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Lesson 6.4</a>) and surprises engineers when expired keys still appear in a replica's <code>DBSIZE</code> (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs</code> to see all four hazards live: an acknowledged booking (<code>+OK</code>) returning <code>null</code> after failover, <code>WAIT 2 200</code> quietly returning <code>1</code> without throwing, <code>min-replicas-to-write 1</code> with one replica raising <code>NOREPLICAS</code> while <code>GET</code> still succeeds, and a disconnected replica serving stale JSON while holding 3 already-expired OTP keys in its <code>DBSIZE</code>.</li>
  <li>Save <code>chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs</code> and complete <code>TODO 1–4</code> (all Step 1–5 verification calls for <code>sv01</code>, <code>sv02</code>, <code>{"room":"C303"}</code>, and <code>replica2</code> shutdown are pre-filled):
    <ul>
      <li><code>TODO 1</code>: Implement <code>safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs)</code> rejecting <code>timeoutMs &lt;= 0</code> and returning <code>{ ok: acked &gt;= requiredReplicas, acked, required }</code>.</li>
      <li><code>TODO 2</code>: Implement <code>createPinnedReader(masterCli, replicaCli, pinWindowMs)</code> to pin a user's reads to the primary right after their own write (<code>source: 'master-pinned'</code>) while routing other users to the replica (<code>source: 'replica'</code>).</li>
      <li><code>TODO 3</code>: Call <code>WAITAOF 1 1 2500</code> on the AOF-enabled primary (because <code>appendfsync everysec</code> syncs roughly once per second, <code>2500</code> ms avoids false timeouts around the 1 s boundary), then configure <code>min-replicas-to-write 1</code> and <code>min-replicas-max-lag 2</code> so shutting down 1 of 2 replicas keeps writes succeeding.</li>
      <li><code>TODO 4</code>: Set <code>replica-serve-stale-data</code> to <code>no</code> on <code>replica1</code> and force a broken master link — since this script has no TCP proxy, the cleanest way is pointing <code>replica1</code> at an unused port via <code>REPLICAOF 127.0.0.1 19109</code> (and waiting ~300 ms), or stopping the primary with <code>await master.tat()</code> at the end of the script — then confirm <code>GET</code> fails cleanly with <code>MASTERDOWN</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Starter file 1 — save as <code>chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs
// Tái hiện 4 giới hạn và bất ngờ của nhân bản Redis (Bài 11.2):
// (1) Lượt ghi đã trả +OK rồi mất trắng khi bản chính chết trước lúc nhân bản kịp sang bản sao
// (2) Gọi WAIT 2 200 khi chỉ có 1 bản sao -&gt; không báo lỗi, trả về 1 (mã bỏ qua giá trị trả về là vô ích)
// (3) min-replicas-to-write 1 khi chỉ có ĐÚNG 1 bản sao -&gt; mất bản sao làm chết luôn lượt ghi (NOREPLICAS)
// (4) Đọc từ bản sao: replica-serve-stale-data yes trả giá trị cũ khi đứt link; bản sao không tự xoá khoá hết hạn (DBSIZE lệch)
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-02-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let paused = false;
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.on('data', (chunk) =&gt; { if (!paused) upstream.write(chunk); });
    upstream.on('data', (chunk) =&gt; { if (!paused) client.write(chunk); });
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    pause() { paused = true; },
    resume() { paused = false; },
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; paused = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const proxy = await startTcpProxy(19108, 19104);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });

try {
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:profile:sv01', '{"room":"A101"}');
  await sleep(150);

  console.log('=== [BUGGY 1] ACKNOWLEDGED WRITE LOST ON ASYNC FAILOVER ===');
  // Cắt đường truyền sang replica để mô phỏng cửa sổ nhân bản bất đồng bộ trước khi master chết
  proxy.cut();
  const ack = await mCli.set('labflow:booking:9001', 'confirmed');
  console.log(&#96;Master SET labflow:booking:9001 -&gt; &#36;{ack} (user already saw "Booking confirmed!")&#96;);
  // Master chết trước khi byte kịp sang bản sao; bản sao được thăng cấp thủ công
  await rCli.call('REPLICAOF', 'NO', 'ONE');
  const afterFailover = await rCli.get('labflow:booking:9001');
  console.log(&#96;Promoted replica GET labflow:booking:9001 -&gt; &#36;{afterFailover}  &lt;-- ACKNOWLEDGED WRITE LOST!&#96;);

  // Gắn lại bản sao để kiểm tra các hành vi tiếp theo
  proxy.restore();
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);

  console.log('&#92;n=== [BUGGY 2] IGNORING WAIT RETURN VALUE ===');
  await mCli.set('labflow:booking:9002', 'confirmed');
  const waitRes = await mCli.call('WAIT', 2, 200);
  console.log(&#96;WAIT 2 200 with only 1 replica returned: &#36;{waitRes} (NO error thrown! Caller must check)&#96;);

  console.log('&#92;n=== [BUGGY 3] min-replicas-to-write 1 WITH ONLY 1 REPLICA -&gt; WRITE OUTAGE ===');
  await mCli.config('SET', 'min-replicas-to-write', '1');
  await mCli.config('SET', 'min-replicas-max-lag', '1');
  const beforeStop = await mCli.set('labflow:booking:9003', 'ok-while-replica-up');
  console.log(&#96;With 1 healthy replica: SET -&gt; &#36;{beforeStop}&#96;);
  // Tạo 3 khoá OTP sống 1 giây trước khi ngắt bản sao duy nhất
  await mCli.set('labflow:temp:otp:1', '111111', 'EX', 1);
  await mCli.set('labflow:temp:otp:2', '222222', 'EX', 1);
  await mCli.set('labflow:temp:otp:3', '333333', 'EX', 1);
  await sleep(150);
  // Ngắt bản sao duy nhất và chờ quá min-replicas-max-lag (1s) + TTL (1s)
  proxy.cut();
  await sleep(2200);
  let noRepErr = 'none';
  try {
    await mCli.set('labflow:booking:9004', 'blocked');
  } catch (e) {
    noRepErr = e.message;
  }
  const readStillWorks = await mCli.get('labflow:booking:9003');
  console.log(&#96;After losing the ONLY replica: SET error = &#36;{noRepErr}&#96;);
  console.log(&#96;Master GET still works (read/write asymmetry) = "&#36;{readStillWorks}"&#96;);

  console.log('&#92;n=== [BUGGY 4] STALE REPLICA READ &amp; EXPIRED KEY STILL IN REPLICA DBSIZE ===');
  const staleCfg = await rCli.config('GET', 'replica-serve-stale-data');
  await mCli.config('SET', 'min-replicas-to-write', '0');
  await mCli.set('labflow:profile:sv01', '{"room":"B202-NEW"}');
  const staleProfile = await rCli.get('labflow:profile:sv01');
  // Đọc trên master để đảm bảo master đã xoá sạch các OTP hết hạn khỏi DBSIZE (nhưng link đứt nên chưa gửi DEL sang replica)
  await mCli.mget('labflow:temp:otp:1', 'labflow:temp:otp:2', 'labflow:temp:otp:3');
  const otpOnReplica = await rCli.get('labflow:temp:otp:1');
  const rDbSize = await rCli.dbsize();
  const mDbSize = await mCli.dbsize();
  console.log(&#96;replica-serve-stale-data=&#36;{staleCfg[1]} | while link down, replica GET profile=&#36;{staleProfile} (STALE!)&#96;);
  console.log(&#96;Expired OTP on disconnected replica: GET=&#36;{otpOnReplica} | replica DBSIZE=&#36;{rDbSize} &gt; master DBSIZE=&#36;{mDbSize} (replica never expires keys on its own)&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Starter file 2 — save as <code>chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs
// Khung khởi đầu Nhiệm vụ 2 (Bài 11.2) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP_AOF = path.resolve('chay/rd-lab-11/.tmp-aof-02');
fs.rmSync(TMP_AOF, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs)
// - Từ chối nếu timeoutMs &lt;= 0 (WAIT với 0 sẽ treo vô hạn!)
// - Chạy SET rồi gọi WAIT requiredReplicas timeoutMs
// - Trả về { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas }
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  throw new Error('TODO 1: implement safeWriteWithWait');
}

// TODO 2: Viết createPinnedReader(masterCli, replicaCli, pinWindowMs)
// - writeProfile(userId, key, val): ghi vào masterCli và lưu mốc Date.now() của userId
// - readProfile(userId, key): nếu userId vừa ghi trong vòng pinWindowMs -&gt; đọc từ masterCli ({ source: 'master-pinned', value }),
//   ngược lại đọc từ replicaCli ({ source: 'replica', value })
function createPinnedReader(masterCli, replicaCli, pinWindowMs = 3000) {
  throw new Error('TODO 2: implement createPinnedReader');
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP_AOF}/m&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec', '--repl-diskless-sync-delay', '0']);
const replica1 = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP_AOF}/r1&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const replica2 = await batRedisTam(19106, ['--dir', &#96;&#36;{TMP_AOF}/r2&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19106, maxRetriesPerRequest: 2 });

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await Promise.all([waitReplicaOnline(r1Cli), waitReplicaOnline(r2Cli)]);

  console.log('=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===');
  const w2 = await safeWriteWithWait(mCli, 'labflow:booking:9101', 'confirmed', 2, 500);
  const w3 = await safeWriteWithWait(mCli, 'labflow:booking:9102', 'confirmed', 3, 200);
  console.log(&#96;WAIT(req=2, 2 replicas online): ok=&#36;{w2.ok} | acked=&#36;{w2.acked}/&#36;{w2.required}&#96;);
  console.log(&#96;WAIT(req=3, 2 replicas online): ok=&#36;{w3.ok} | acked=&#36;{w3.acked}/&#36;{w3.required} (handled cleanly, not ignored)&#96;);

  console.log('&#92;n=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===');
  await mCli.set('labflow:booking:9103', 'paid-durable');
  // TODO 3a: Gọi WAITAOF 1 1 2500 trên mCli để lấy [localFsync, replicaFsync]
  const [localFsync, replicaFsync] = [0, 0]; // &lt;-- thay dòng này bằng lời gọi WAITAOF
  console.log(&#96;WAITAOF 1 1 2500 -&gt; local=&#36;{localFsync}, replicas=&#36;{replicaFsync}&#96;);

  console.log('&#92;n=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===');
  // TODO 3b: Cấu hình min-replicas-to-write = '1' và min-replicas-max-lag = '2' trên mCli
  throw new Error('TODO 3: implement WAITAOF and min-replicas-to-write config');
  // Tắt replica 2 -&gt; vẫn còn replica 1 nên master tiếp tục nhận ghi
  r2Cli.disconnect();
  await replica2.tat();
  await sleep(2500);
  const writeSurvived = await mCli.set('labflow:booking:9104', 'still-writable-with-1-left');
  const mInfo = parseInfo(await mCli.info('replication'));
  console.log(&#96;After replica2 died: connected_slaves=&#36;{mInfo.connected_slaves} | master SET -&gt; &#36;{writeSurvived}&#96;);

  console.log('&#92;n=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===');
  const reader = createPinnedReader(mCli, r1Cli, 3000);
  await reader.writeProfile('sv01', 'labflow:profile:sv01', '{"room":"C303"}');
  const readOwn = await reader.readProfile('sv01', 'labflow:profile:sv01');
  await sleep(100);
  const readOther = await reader.readProfile('sv02', 'labflow:profile:sv01');
  console.log(&#96;User sv01 right after write: source=&#36;{readOwn.source} | value=&#36;{readOwn.value}&#96;);
  console.log(&#96;User sv02 (no recent write): source=&#36;{readOther.source} | value=&#36;{readOther.value}&#96;);

  console.log('&#92;n=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===');
  // TODO 4: Đặt replica-serve-stale-data = 'no' trên r1Cli, rồi ép r1Cli mất liên kết master
  // Cách dễ nhất không cần TCP proxy: trỏ r1Cli vào cổng trống (REPLICAOF 127.0.0.1 19109) rồi chờ 300ms
  // (hoặc tắt hẳn master bằng await master.tat() vì đây là bước cuối cùng của script).
  let staleErr = 'none';
  try {
    await r1Cli.get('labflow:profile:sv01');
  } catch (e) {
    staleErr = e.message;
  }
  console.log(&#96;replica-serve-stale-data=no while link down -&gt; &#36;{staleErr}&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP_AOF, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Reproduce async write loss, unchecked WAIT, NOREPLICAS outage, and stale/DBSIZE drift
node chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs

# 2. Run your completed Task 2 script
node chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs</code></pre>

<p>Expected output from <code>02-repl-limits-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] ACKNOWLEDGED WRITE LOST ON ASYNC FAILOVER ===
Master SET labflow:booking:9001 -&gt; OK (user already saw "Booking confirmed!")
Promoted replica GET labflow:booking:9001 -&gt; null  &lt;-- ACKNOWLEDGED WRITE LOST!

=== [BUGGY 2] IGNORING WAIT RETURN VALUE ===
WAIT 2 200 with only 1 replica returned: 1 (NO error thrown! Caller must check)

=== [BUGGY 3] min-replicas-to-write 1 WITH ONLY 1 REPLICA -&gt; WRITE OUTAGE ===
With 1 healthy replica: SET -&gt; OK
After losing the ONLY replica: SET error = NOREPLICAS Not enough good replicas to write.
Master GET still works (read/write asymmetry) = "ok-while-replica-up"

=== [BUGGY 4] STALE REPLICA READ &amp; EXPIRED KEY STILL IN REPLICA DBSIZE ===
replica-serve-stale-data=yes | while link down, replica GET profile={"room":"A101"} (STALE!)
Expired OTP on disconnected replica: GET=null | replica DBSIZE=7 &gt; master DBSIZE=4 (replica never expires keys on its own)</div>

<p>Expected output from your completed <code>02-repl-limits-fixed.mjs</code>:</p>
<div class="out">=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===
WAIT(req=2, 2 replicas online): ok=true | acked=2/2
WAIT(req=3, 2 replicas online): ok=false | acked=2/3 (handled cleanly, not ignored)

=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===
WAITAOF 1 1 2500 -&gt; local=1, replicas=1

=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===
After replica2 died: connected_slaves=1 | master SET -&gt; OK

=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===
User sv01 right after write: source=master-pinned | value={"room":"C303"}
User sv02 (no recent write): source=replica | value={"room":"C303"}

=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===
replica-serve-stale-data=no while link down -&gt; MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.</div>

<p><strong>Done when:</strong> <code>WAIT(req=3)</code> reports <code>ok=false</code> rather than silently passing, <code>WAITAOF 1 1 2500</code> returns <code>local=1, replicas=1</code>, the primary still returns <code>OK</code> after losing 1 of 2 replicas, <code>sv01</code> reads from <code>master-pinned</code>, and <code>replica-serve-stale-data=no</code> returns <code>MASTERDOWN</code> when disconnected.</p>

<h4>Task 3 — Stand up 3 Sentinels, drill SENTINEL failover, and prove quorum vs majority</h4>
<p><strong>Why this step:</strong> Sentinel does four jobs — monitoring, notification, automatic failover, and <strong>configuration provider</strong> (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Lesson 11.3</a>). The fourth job is where production incidents happen: teams deploy three Sentinels, leave their Express app pointing at the primary's static IP, and suffer a full outage during a "successful" failover. Meanwhile, confusing <code>quorum</code> (agreeing on <code>ODOWN</code>) with <code>majority</code> (authorizing a leader to fail over) creates dangerous false expectations during network splits.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs</code> to watch two real failures: (a) a hardcoded-IP client fails with <code>READONLY</code> right after Sentinel cleanly promotes a replica, and (b) after 2 of 3 Sentinels go down, setting <code>quorum=1</code> on the lone survivor STILL returns <code>NOQUORUM 1 usable Sentinels. Not enough available Sentinels to reach the majority and authorize a failover</code> once <code>down-after-milliseconds</code> elapses.</li>
  <li>Save <code>chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs</code> and complete <code>TODO 1–4</code> (the Step 1–5 print scaffolding and the four quorum-vs-majority matrix tuples <code>[[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]</code> are pre-filled):
    <ul>
      <li><code>TODO 1</code>: Implement <code>analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels)</code> computing <code>majority</code> and the three booleans (<code>canReachOdown</code>, <code>canAuthorizeFailover</code>, <code>canCompleteFailover</code>).</li>
      <li><code>TODO 2</code>: Write <code>writeSentinelConf(idx, port, masterPort, quorum)</code> creating <code>sentinel-&lt;idx&gt;.conf</code>. <strong>Order matters:</strong> <code>sentinel monitor labflow-master 127.0.0.1 &lt;masterPort&gt; &lt;quorum&gt;</code> MUST appear <em>before</em> <code>sentinel down-after-milliseconds</code>, <code>sentinel failover-timeout</code>, and <code>sentinel parallel-syncs</code> — otherwise <code>redis-sentinel</code> rejects the unknown master name and exits immediately (our <code>startSentinel</code> helper captures <code>stderr</code> and fails fast if the process exits).</li>
      <li><code>TODO 3</code>: Subscribe <code>sSub</code> to <code>+switch-master</code> via <code>psubscribe</code> using the 3-argument <code>sSub.on('pmessage', (_pat, ch, msg) =&gt; ...)</code> signature (dropping <code>_pat</code> logs <code>+switch-master: +switch-master</code>), and connect a Sentinel-aware <code>ioredis</code> client passing <code>sentinels: [19113, 19114, 19115].map((port) =&gt; ({ host: '127.0.0.1', port }))</code> (objects, not bare integers) plus <code>name: 'labflow-master'</code>.</li>
      <li><code>TODO 4</code>: Trigger <code>SENTINEL failover labflow-master</code>, wait until <code>get-master-addr-by-name</code> returns the promoted port and <code>+switch-master</code> fires, verify the app writes cleanly to the promoted primary, and inspect the auto-rewritten <code>sentinel-1.conf</code> line (why deploy templates must never overwrite live <code>sentinel.conf</code>!).</li>
    </ul>
  </li>
</ol>

<p><strong>Starter file 1 — save as <code>chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs
// Tái hiện 2 lỗi kinh điển khi dùng Sentinel (Bài 11.3):
// (1) Client ứng dụng ghim cứng địa chỉ bản chính cũ (host:port) thay vì hỏi Sentinel
//     -&gt; sau SENTINEL failover, Sentinel thăng cấp bản sao thành công nhưng app dính READONLY!
// (2) Nhầm lẫn Quorum với Đa số (Majority): đặt quorum=1 trên cụm 3 Sentinel nhưng
//     khi chỉ còn 1 Sentinel sống sót thì KHÔNG thể bầu trưởng nhóm để failover (vẫn cần đa số 2/3).
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

function writeSentinelConf(idx, port, masterPort, quorum) {
  const confPath = path.join(TMP, &#96;sentinel-&#36;{idx}.conf&#96;);
  const content = [
    &#96;port &#36;{port}&#96;,
    &#96;bind 127.0.0.1&#96;,
    &#96;protected-mode yes&#96;,
    &#96;dir &#36;{TMP}&#96;,
    &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96;,
    &#96;sentinel down-after-milliseconds labflow-master 2000&#96;,
    &#96;sentinel failover-timeout labflow-master 15000&#96;,
    &#96;sentinel parallel-syncs labflow-master 1&#96;,
    '',
  ].join('&#92;n');
  fs.writeFileSync(confPath, content);
  return confPath;
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let pinnedApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await mCli.set('labflow:status', 'before-failover');
  await sleep(400);

  // Dựng 3 Sentinel với quorum=2
  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  // Chờ 3 Sentinel tự khám phá 2 bản sao và 2 Sentinel còn lại
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [BUGGY 1] HARDCODED MASTER IP/PORT BREAKS ON SENTINEL FAILOVER ===');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);

  // Ứng dụng ghim cứng địa chỉ bản chính cũ 127.0.0.1:19110 (KHÔNG hỏi Sentinel)
  pinnedApp = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
  console.log(&#96;Pinned app before failover: SET -&gt; &#36;{await pinnedApp.set('labflow:booking:1', 'ok')}&#96;);

  // Diễn tập chuyển đổi chủ động
  const foResp = await s1Cli.call('SENTINEL', 'failover', 'labflow-master');
  console.log(&#96;SENTINEL failover -&gt; &#36;{foResp}&#96;);

  // Chờ địa chỉ master mới xuất hiện và master cũ bị giáng cấp
  let newAddr = ['127.0.0.1', '19110'];
  const foEnd = Date.now() + 12000;
  while (Date.now() &lt; foEnd) {
    newAddr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
    const oldInfo = await pinnedApp.info('replication');
    if (newAddr[1] !== '19110' &amp;&amp; oldInfo.includes('role:slave')) break;
    await sleep(250);
  }
  console.log(&#96;Sentinel promoted new master: &#36;{newAddr[0]}:&#36;{newAddr[1]}&#96;);

  let pinnedErr = 'none';
  try {
    await pinnedApp.set('labflow:booking:2', 'should-fail');
  } catch (e) {
    pinnedErr = e.message;
  }
  console.log(&#96;Pinned app write after failover -&gt; ERROR: &#36;{pinnedErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] CONFUSING QUORUM=1 WITH MAJORITY (3 SENTINELS, ONLY 1 ALIVE) ===');
  // Tắt 2 trong 3 Sentinel (mô phỏng mất phân vùng đa số), đặt quorum=1 trên Sentinel còn lại
  await sentinels[1].tat();
  await sentinels[2].tat();
  await s1Cli.call('SENTINEL', 'SET', 'labflow-master', 'quorum', '1');
  // Chờ quá down-after-milliseconds (2000ms) để Sentinel còn lại đánh dấu 2 peer đã chết
  await sleep(2600);
  let ck1 = 'ok';
  try {
    ck1 = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  } catch (e) {
    ck1 = e.message;
  }
  console.log(&#96;With quorum=1 but only 1/3 Sentinels alive -&gt; ckquorum: &#36;{ck1}&#96;);
} finally {
  if (pinnedApp) pinnedApp.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Starter file 2 — save as <code>chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs
// Khung khởi đầu Nhiệm vụ 3 (Bài 11.3) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// TODO 1: Viết hàm analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels)
// Trả về object { totalSentinels, quorum, majority, aliveSentinels, canReachOdown, canAuthorizeFailover, canCompleteFailover }
// trong đó majority = Math.floor(totalSentinels / 2) + 1
function analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels) {
  throw new Error('TODO 1: implement analyzeQuorumAndMajority');
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

// TODO 2: Viết hàm writeSentinelConf(idx, port, masterPort, quorum) tạo tệp &#96;&#36;{TMP}/sentinel-&#36;{idx}.conf&#96; và trả về confPath
// BẮT BUỘC đặt dòng &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96; ĐỨNG TRƯỚC
// &#96;sentinel down-after-milliseconds labflow-master 2000&#96;, &#96;sentinel failover-timeout labflow-master 15000&#96;,
// và &#96;sentinel parallel-syncs labflow-master 1&#96; (viết ngược thứ tự sẽ làm redis-sentinel thoát ngay với lỗi cấu hình!).
// Kèm theo: &#96;port &#36;{port}&#96;, &#96;bind 127.0.0.1&#96;, &#96;protected-mode yes&#96;, &#96;dir &#36;{TMP}&#96;.
function writeSentinelConf(idx, port, masterPort, quorum) {
  throw new Error('TODO 2: implement writeSentinelConf');
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let sSub = null;
let sentinelApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await sleep(400);

  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===');
  const addrBefore = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  const peers = await s1Cli.call('SENTINEL', 'sentinels', 'labflow-master');
  const reps = await s1Cli.call('SENTINEL', 'replicas', 'labflow-master');
  console.log(&#96;master=&#36;{masterState.name} (&#36;{addrBefore[0]}:&#36;{addrBefore[1]}) | flags=&#36;{masterState.flags} | num-slaves=&#36;{masterState['num-slaves']} | num-other-sentinels=&#36;{masterState['num-other-sentinels']} | quorum=&#36;{masterState.quorum}&#96;);
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);
  console.log(&#96;Discovered peer sentinels=&#36;{peers.length} | replicas=&#36;{reps.length}&#96;);

  console.log('&#92;n=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===');
  const switchEvents = [];
  // TODO 3:
  // (a) Tạo sSub nối tới Sentinel 19113, psubscribe('+switch-master') và đăng ký
  //     sSub.on('pmessage', (_pat, ch, msg) =&gt; switchEvents.push(&#96;&#36;{ch}: &#36;{msg}&#96;))
  //     (lưu ý callback 'pmessage' có 3 tham số: _pat, ch, msg — viết (ch, msg) sẽ in sai thành "+switch-master: +switch-master").
  // (b) Tạo sentinelApp = new Redis({ sentinels: [19113, 19114, 19115].map((port) =&gt; ({ host: '127.0.0.1', port })), name: 'labflow-master', maxRetriesPerRequest: 5 })
  //     (lưu ý SentinelConnector của ioredis yêu cầu mảng object { host, port }, không nhận mảng số nguyên).
  throw new Error('TODO 3: subscribe +switch-master and connect Sentinel-aware ioredis');
  await sentinelApp.set('labflow:booking:before', 'ok-on-19110');
  console.log(&#96;Sentinel-aware app before failover: GET="&#36;{await sentinelApp.get('labflow:booking:before')}"&#96;);

  console.log('&#92;n=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===');
  // TODO 4: Chạy &#96;SENTINEL failover labflow-master&#96; trên s1Cli, chờ cổng trả về từ &#96;get-master-addr-by-name&#96; khác addrBefore[1]
  // và switchEvents.length &gt; 0, chờ thêm ~500ms để ioredis nhận sự kiện chuyển mạch, rồi ghi/đọc kiểm chứng qua sentinelApp.
  const t0 = Date.now();
  let addrAfter = addrBefore;
  // ... điền lệnh SENTINEL failover và vòng chờ tại đây ...
  const failoverMs = Date.now() - t0;
  await sleep(500);
  await sentinelApp.set('labflow:booking:after', 'ok-on-new-master');
  const afterVal = await sentinelApp.get('labflow:booking:after');
  const beforeStillThere = await sentinelApp.get('labflow:booking:before');
  console.log(&#96;Failover completed in ~&#36;{failoverMs}ms: &#36;{addrBefore[1]} -&gt; &#36;{addrAfter[1]}&#96;);
  console.log(&#96;Pub/Sub event received -&gt; &#36;{switchEvents[0]}&#96;);
  console.log(&#96;Sentinel-aware app after failover: SET ok | before="&#36;{beforeStillThere}" | after="&#36;{afterVal}"&#96;);

  console.log('&#92;n=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===');
  const rewrittenLine = fs.readFileSync(confs[0], 'utf8').split('&#92;n').find((l) =&gt; l.startsWith('sentinel monitor '));
  console.log(&#96;Rewritten line in sentinel-1.conf -&gt; &#36;{rewrittenLine}&#96;);

  console.log('&#92;n=== [STEP 5] QUORUM VS MAJORITY MATRIX ===');
  for (const [tot, q, alive] of [[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]) {
    const res = analyzeQuorumAndMajority(tot, q, alive);
    console.log(&#96;total=&#36;{res.totalSentinels} quorum=&#36;{res.quorum} majority=&#36;{res.majority} alive=&#36;{res.aliveSentinels} -&gt; ODOWN=&#36;{res.canReachOdown} | failoverAuth=&#36;{res.canAuthorizeFailover} | completes=&#36;{res.canCompleteFailover}&#96;);
  }
} finally {
  if (sentinelApp) sentinelApp.disconnect();
  if (sSub) sSub.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Reproduce hardcoded-IP failover failure and quorum=1 vs majority NOQUORUM
node chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs

# 2. Direct Sentinel CLI checks (replace 26379 with your Sentinel port)
redis-cli -p 26379 SENTINEL ckquorum labflow-master
redis-cli -p 26379 SENTINEL get-master-addr-by-name labflow-master
redis-cli -p 26379 SENTINEL failover labflow-master

# 3. Run your completed Task 3 script
node chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs</code></pre>

<p>Expected output from <code>03-sentinel-buggy.mjs</code> (promoted port may be <code>19111</code> or <code>19112</code>):</p>
<div class="out">=== [BUGGY 1] HARDCODED MASTER IP/PORT BREAKS ON SENTINEL FAILOVER ===
SENTINEL ckquorum -&gt; OK 3 usable Sentinels. Quorum and failover authorization can be reached
Pinned app before failover: SET -&gt; OK
SENTINEL failover -&gt; OK
Sentinel promoted new master: 127.0.0.1:19111
Pinned app write after failover -&gt; ERROR: READONLY You can't write against a read only replica.

=== [BUGGY 2] CONFUSING QUORUM=1 WITH MAJORITY (3 SENTINELS, ONLY 1 ALIVE) ===
With quorum=1 but only 1/3 Sentinels alive -&gt; ckquorum: NOQUORUM 1 usable Sentinels. Not enough available Sentinels to reach the majority and authorize a failover</div>

<p>Expected output from your completed <code>03-sentinel-fixed.mjs</code> (failover latency and promoted port will vary on your machine; captured on macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===
master=labflow-master (127.0.0.1:19110) | flags=master | num-slaves=2 | num-other-sentinels=2 | quorum=2
SENTINEL ckquorum -&gt; OK 3 usable Sentinels. Quorum and failover authorization can be reached
Discovered peer sentinels=2 | replicas=2

=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===
Sentinel-aware app before failover: GET="ok-on-19110"

=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===
Failover completed in ~2420ms: 19110 -&gt; 19112
Pub/Sub event received -&gt; +switch-master: labflow-master 127.0.0.1 19110 127.0.0.1 19112
Sentinel-aware app after failover: SET ok | before="ok-on-19110" | after="ok-on-new-master"

=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===
Rewritten line in sentinel-1.conf -&gt; sentinel monitor labflow-master 127.0.0.1 19112 2

=== [STEP 5] QUORUM VS MAJORITY MATRIX ===
total=3 quorum=2 majority=2 alive=2 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=3 quorum=1 majority=2 alive=1 -&gt; ODOWN=true | failoverAuth=false | completes=false
total=5 quorum=2 majority=3 alive=3 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=5 quorum=3 majority=3 alive=2 -&gt; ODOWN=false | failoverAuth=false | completes=false</div>

<p><strong>Done when:</strong> <code>SENTINEL ckquorum</code> reports 3 usable Sentinels, <code>+switch-master</code> fires during failover, the Sentinel-aware <code>ioredis</code> client reads <code>before</code> and writes <code>after</code> without error on the new primary, <code>sentinel-1.conf</code> reflects the new port, and all four rows of the quorum-vs-majority matrix match.</p>

<h4>Task 4 — Build a 6-node Redis Cluster and cure MOVED, CROSSSLOT, and hot-shard tags</h4>
<p><strong>Why this step:</strong> Redis Cluster partitions the keyspace into 16,384 hash slots via <code>CRC16(key) % 16384</code> and handles per-shard failover without Sentinel (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Lesson 11.4</a>). Before proposing Cluster for LabFlow, you must experience its permanent constraints firsthand: non-cluster clients hit <code>MOVED</code>, multi-key commands and Lua scripts spanning slots fail with <code>CROSSSLOT</code>, <code>SELECT 1</code> is banned (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Lesson 2.5</a>), classic Pub/Sub broadcasts across the cluster bus (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Lesson 8.1</a>), and a sloppy hash tag like <code>{labflow}</code> collapses your entire cluster back onto one machine.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs</code> to see all four failures on a real 6-node Cluster (3 primaries + 3 replicas on ports <code>19120–19125</code>, bus ports <code>19126–19131</code>).</li>
  <li>Save <code>chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs</code> and complete <code>TODO 1–4</code> (the <code>parseShards()</code> helper for Redis 7.0+ <code>CLUSTER SHARDS</code>, the sample keys <code>meta</code>/<code>seats_left</code>/<code>equip</code>/<code>maint</code>/<code>last_booker</code>, the 90-room spread loop, and Step 1–5 print scaffolding are pre-filled):
    <ul>
      <li><code>TODO 1</code>: Implement <code>roomKey(roomId, field)</code> returning <code>{room:&lt;roomId&gt;}:&lt;field&gt;</code> — scoped to a single entity so multi-key operations for one room share a slot while different rooms spread across all primaries.</li>
      <li><code>TODO 2</code>: Create the 6-node cluster with <code>redis-cli --cluster create ... --cluster-replicas 1 --cluster-yes</code> and connect via <code>new Redis.Cluster([...])</code> with <strong>three seed nodes</strong> (<code>19120</code>, <code>19121</code>, <code>19122</code>). The scaffold waits for <code>cluster_state=ok</code> and inspects the slot map with Redis 7.0+ <code>CLUSTER SHARDS</code>.</li>
      <li><code>TODO 3</code>: Verify <code>{room:a101}:meta</code> and <code>{room:a101}:seats_left</code> hash to the exact same slot (<code>9530</code>), then execute <code>MSET</code>/<code>MGET</code> (<code>'Lab AI A101'</code>, <code>'10'</code>), <code>SADD</code>/<code>SINTER</code> (<code>equip</code> vs <code>maint</code> intersecting on <code>'raspi'</code>), and the 2-key atomic reservation Lua script without <code>CROSSSLOT</code>.</li>
      <li><code>TODO 4</code>: Test Redis 7.0+ Sharded Pub/Sub on channel <code>{room:a101}:events</code> (slot <code>9530</code>). Because sharded channels are pinned to the shard owning their slot, connect <code>sSubCli</code> directly to the <code>owner</code> primary discovered from <code>CLUSTER SHARDS</code> (port <code>19121</code> — connecting a standalone <code>new Redis()</code> to <code>:19120</code> throws <code>MOVED 9530 127.0.0.1:19121</code>!), call <code>await sSubCli.ssubscribe(channel)</code> (in <code>ioredis</code> 5.11.1, always use <code>.ssubscribe()</code> rather than raw <code>.call('SSUBSCRIBE', ...)</code>), listen for <code>'smessage'</code>, and publish <code>'door-unlocked'</code> via <code>SPUBLISH</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Starter file 1 — save as <code>chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs
// Tái hiện 4 lỗi làm hỏng mã ứng dụng khi chuyển lên Redis Cluster (Bài 11.4):
// (1) Client không hiểu cụm (single Redis) gọi khoá nằm ở nút khác -&gt; lỗi MOVED
// (2) Lệnh nhiều khoá (MSET, SINTER, Lua 2 khoá) không cùng ô -&gt; lỗi CROSSSLOT
// (3) SELECT 1 -&gt; lỗi ERR SELECT is not allowed in cluster mode
// (4) Hash tag quá rộng {labflow} cho toàn bộ khoá -&gt; 100% khoá dồn vào đúng 1 nút, 2 nút kia rỗng!
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

const nodes = [];
let singleCli = null;
let clusterCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  execFileSync('redis-cli', [
    '--cluster', 'create',
    ...DATA_PORTS.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;),
    '--cluster-replicas', '1',
    '--cluster-yes',
  ], { encoding: 'utf8' });

  await sleep(600);
  singleCli = new Redis({ host: '127.0.0.1', port: 19120, maxRetriesPerRequest: 1 });
  clusterCli = new Redis.Cluster(DATA_PORTS.slice(0, 3).map((p) =&gt; ({ host: '127.0.0.1', port: p })));

  console.log('=== [BUGGY 1] NON-CLUSTER CLIENT HITS MOVED ===');
  await clusterCli.set('labflow:room:a101:meta', 'capacity=30');
  await clusterCli.set('labflow:room:b202:meta', 'capacity=45');
  await clusterCli.set('labflow:room:c303:meta', 'capacity=20');
  // Tìm một khoá chắc chắn không nằm trên nút 19120 để thấy MOVED rõ ràng
  let movedMsg = 'none';
  for (const k of ['labflow:room:a101:meta', 'labflow:room:b202:meta', 'labflow:room:c303:meta', 'labflow:room:d404:meta']) {
    try {
      await singleCli.get(k);
    } catch (e) {
      movedMsg = &#96;GET &#36;{k} on :19120 -&gt; &#36;{e.message}&#96;;
      break;
    }
  }
  console.log(movedMsg);

  console.log('&#92;n=== [BUGGY 2] MULTI-KEY COMMANDS FAIL WITH CROSSSLOT ===');
  const slot1 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:meta');
  const slot2 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:bookings');
  console.log(&#96;KEYSLOT(labflow:room:a101:meta)=&#36;{slot1} | KEYSLOT(labflow:room:a101:bookings)=&#36;{slot2}&#96;);

  const tests = [
    ['MSET', () =&gt; clusterCli.mset('labflow:room:a101:meta', '30', 'labflow:room:a101:bookings', '5')],
    ['SINTER', () =&gt; clusterCli.sinter('labflow:tag:iot', 'labflow:tag:ai')],
    ['LUA 2 keys', () =&gt; clusterCli.eval('return {redis.call("GET", KEYS[1]), redis.call("GET", KEYS[2])}', 2, 'labflow:room:a101:meta', 'labflow:room:a101:bookings')],
  ];
  for (const [label, fn] of tests) {
    try {
      await fn();
      console.log(&#96;&#36;{label} -&gt; OK&#96;);
    } catch (e) {
      console.log(&#96;&#36;{label} -&gt; ERROR: &#36;{e.message}&#96;);
    }
  }

  console.log('&#92;n=== [BUGGY 3] SELECT 1 IS FORBIDDEN IN CLUSTER MODE ===');
  let selErr = 'none';
  try {
    await singleCli.call('SELECT', 1);
  } catch (e) {
    selErr = e.message;
  }
  console.log(&#96;SELECT 1 -&gt; ERROR: &#36;{selErr}&#96;);

  console.log('&#92;n=== [BUGGY 4] OVERBROAD HASH TAG {labflow} COLLAPSES ALL KEYS TO 1 SHARD ===');
  const tagSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', '{labflow}:room:r001');
  for (let i = 1; i &lt;= 90; i++) {
    await clusterCli.set(&#96;{labflow}:room:r&#36;{String(i).padStart(3, '0')}&#96;, 'ok');
  }
  const counts = [];
  for (const mNode of clusterCli.nodes('master')) {
    counts.push(await mNode.dbsize());
  }
  counts.sort((a, b) =&gt; b - a);
  console.log(&#96;All 90 {labflow}:* keys hashed to ONE slot (&#36;{tagSlot}) -&gt; master DBSIZE distribution (desc): [&#36;{counts.join(', ')}]&#96;);
} finally {
  if (singleCli) singleCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Starter file 2 — save as <code>chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs
// Khung khởi đầu Nhiệm vụ 4 (Bài 11.4) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Chuyển kết quả CLUSTER SHARDS (Redis 7.0+) thành danh sách { start, end, host, port } của từng bản chính
function parseShards(rawShards) {
  const result = [];
  for (const entry of rawShards) {
    const shard = pairsToObj(entry);
    const shardNodes = (shard.nodes ?? []).map(pairsToObj);
    const master = shardNodes.find((n) =&gt; n.role === 'master');
    if (!master) continue;
    const host = master.endpoint || master.ip;
    const port = Number(master.port);
    for (let i = 0; i &lt; shard.slots.length; i += 2) {
      result.push({ start: Number(shard.slots[i]), end: Number(shard.slots[i + 1]), host, port });
    }
  }
  return result.sort((a, b) =&gt; a.start - b.start);
}

// TODO 1: Viết hàm roomKey(roomId, field) dùng hash tag hẹp theo thực thể &#96;{room:&lt;roomId&gt;}:&lt;field&gt;&#96;
function roomKey(roomId, field) {
  throw new Error('TODO 1: implement entity-scoped roomKey');
}

const nodes = [];
let clusterCli = null;
let sSubCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  // TODO 2:
  // (a) Chạy &#96;redis-cli --cluster create 127.0.0.1:19120 ... 127.0.0.1:19125 --cluster-replicas 1 --cluster-yes&#96;
  // (b) Chờ ~600ms rồi khởi tạo &#96;clusterCli = new Redis.Cluster([...])&#96; với 3 nút mồi (19120, 19121, 19122)
  throw new Error('TODO 2: create 6-node cluster and connect Redis.Cluster with 3 seed nodes');

  // Chờ cụm hội tụ hoàn toàn (cluster_state:ok)
  let cInfo = {};
  const readyEnd = Date.now() + 8000;
  while (Date.now() &lt; readyEnd) {
    cInfo = parseInfo(await clusterCli.call('CLUSTER', 'INFO'));
    if (cInfo.cluster_state === 'ok' &amp;&amp; cInfo.cluster_size === '3') break;
    await sleep(200);
  }

  console.log('=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===');
  console.log(&#96;cluster_state=&#36;{cInfo.cluster_state} | slots_assigned=&#36;{cInfo.cluster_slots_assigned} | known_nodes=&#36;{cInfo.cluster_known_nodes} | size=&#36;{cInfo.cluster_size}&#96;);
  const shards = parseShards(await clusterCli.call('CLUSTER', 'SHARDS'));
  for (const s of shards) {
    console.log(&#96;shard slots [&#36;{s.start}..&#36;{s.end}] -&gt; master &#36;{s.host}:&#36;{s.port} (&#36;{s.end - s.start + 1} slots)&#96;);
  }

  console.log('&#92;n=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===');
  const kMeta = roomKey('a101', 'meta');
  const kSeats = roomKey('a101', 'seats_left');
  const kEquip = roomKey('a101', 'equip');
  const kMaint = roomKey('a101', 'maint');
  const kLastBooker = roomKey('a101', 'last_booker');

  const sMeta = await clusterCli.call('CLUSTER', 'KEYSLOT', kMeta);
  const sSeats = await clusterCli.call('CLUSTER', 'KEYSLOT', kSeats);
  console.log(&#96;KEYSLOT(&#36;{kMeta})=&#36;{sMeta} | KEYSLOT(&#36;{kSeats})=&#36;{sSeats} | sameSlot=&#36;{sMeta === sSeats}&#96;);

  // TODO 3: Trên cùng ô 9530 của phòng a101:
  // - MSET kMeta='Lab AI A101', kSeats='10' rồi MGET [kMeta, kSeats] -&gt; mgetRes
  // - SADD kEquip ('oscilloscope', 'raspi', 'multimeter') và kMaint ('raspi', 'projector') rồi SINTER -&gt; shared
  // - Chạy Lua script 2 khoá (KEYS[1]=kSeats, KEYS[2]=kLastBooker, ARGV[1]='sv_cuong') giảm chỗ trống nếu &gt; 0 -&gt; remaining
  const reserveLua = &#96;
    local left = tonumber(redis.call('GET', KEYS[1]) or '0')
    if left &lt;= 0 then return -1 end
    redis.call('DECR', KEYS[1])
    redis.call('SET', KEYS[2], ARGV[1])
    return left - 1
  &#96;;
  let mgetRes = [];
  let shared = [];
  let remaining = -1;
  // ... điền lệnh MSET/MGET, SADD/SINTER và eval(reserveLua, ...) tại đây ...
  console.log(&#96;MGET=&#36;{JSON.stringify(mgetRes)} | SINTER=&#36;{JSON.stringify(shared)} | Lua reserve remaining=&#36;{remaining}&#96;);

  console.log('&#92;n=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===');
  for (let i = 1; i &lt;= 90; i++) {
    const id = &#96;r&#36;{String(i).padStart(3, '0')}&#96;;
    await clusterCli.set(roomKey(id, 'status'), 'open');
  }
  const perMaster = [];
  for (const mNode of clusterCli.nodes('master')) {
    perMaster.push(await mNode.dbsize());
  }
  const minKeys = Math.min(...perMaster);
  const maxKeys = Math.max(...perMaster);
  const slotCountA101 = await clusterCli.nodes('master')
    .reduce(async (accP, mNode) =&gt; {
      const acc = await accP;
      const c = await mNode.call('CLUSTER', 'COUNTKEYSINSLOT', sMeta);
      return acc + Number(c);
    }, Promise.resolve(0));
  console.log(&#96;3-master DBSIZE distribution: [&#36;{perMaster.join(', ')}] (min=&#36;{minKeys}, max=&#36;{maxKeys}, all&gt;0=&#36;{minKeys &gt; 0})&#96;);
  console.log(&#96;CLUSTER COUNTKEYSINSLOT &#36;{sMeta} ({room:a101}:*) = &#36;{slotCountA101}&#96;);

  console.log('&#92;n=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===');
  const checkOut = execFileSync('redis-cli', ['--cluster', 'check', '127.0.0.1:19120'], { encoding: 'utf8' });
  const checkSummary = checkOut.split('&#92;n').filter((l) =&gt; l.includes('[OK]')).map((l) =&gt; l.trim());
  for (const line of checkSummary) console.log(line);

  console.log('&#92;n=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===');
  const channel = '{room:a101}:events';
  const chSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', channel);
  const owner = shards.find((s) =&gt; chSlot &gt;= s.start &amp;&amp; chSlot &lt;= s.end);
  const received = [];
  // TODO 4: Mở sSubCli = new Redis({ host: owner.host, port: owner.port }) nối ĐÚNG nút giữ ô 9530
  // (nếu nối new Redis() vào :19120 sẽ dính lỗi MOVED 9530 127.0.0.1:19121!),
  // gọi await sSubCli.ssubscribe(channel), lắng nghe sự kiện 'smessage' đẩy &#96;&#36;{ch} =&gt; &#36;{msg}&#96; vào received,
  // rồi phát 'door-unlocked' bằng await clusterCli.call('SPUBLISH', channel, 'door-unlocked') và chờ 150ms.
  console.log(&#96;Sharded Pub/Sub slot=&#36;{chSlot} on :&#36;{owner.port} | received=&#36;{JSON.stringify(received)}&#96;);
} finally {
  if (sSubCli) sSubCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Reproduce MOVED, CROSSSLOT, SELECT 1 error, and {labflow} single-shard collapse
node chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs

# 2. Direct cluster CLI commands to remember (Redis 7.0+ CLUSTER SHARDS)
redis-cli -c -p 19120 CLUSTER SHARDS
redis-cli -c -p 19120 CLUSTER KEYSLOT '{room:a101}:meta'
redis-cli --cluster check 127.0.0.1:19120
redis-cli --cluster call 127.0.0.1:19120 DBSIZE

# 3. Run your completed Task 4 script
node chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs</code></pre>

<p>Expected output from <code>04-cluster-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] NON-CLUSTER CLIENT HITS MOVED ===
GET labflow:room:a101:meta on :19120 -&gt; MOVED 10546 127.0.0.1:19121

=== [BUGGY 2] MULTI-KEY COMMANDS FAIL WITH CROSSSLOT ===
KEYSLOT(labflow:room:a101:meta)=10546 | KEYSLOT(labflow:room:a101:bookings)=8154
MSET -&gt; ERROR: CROSSSLOT Keys in request don't hash to the same slot
SINTER -&gt; ERROR: CROSSSLOT Keys in request don't hash to the same slot
LUA 2 keys -&gt; ERROR: CROSSSLOT Keys in request don't hash to the same slot

=== [BUGGY 3] SELECT 1 IS FORBIDDEN IN CLUSTER MODE ===
SELECT 1 -&gt; ERROR: ERR SELECT is not allowed in cluster mode

=== [BUGGY 4] OVERBROAD HASH TAG {labflow} COLLAPSES ALL KEYS TO 1 SHARD ===
All 90 {labflow}:* keys hashed to ONE slot (9139) -&gt; master DBSIZE distribution (desc): [91, 1, 1]</div>

<p>Expected output from your completed <code>04-cluster-fixed.mjs</code>:</p>
<div class="out">=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===
cluster_state=ok | slots_assigned=16384 | known_nodes=6 | size=3
shard slots [0..5460] -&gt; master 127.0.0.1:19120 (5461 slots)
shard slots [5461..10922] -&gt; master 127.0.0.1:19121 (5462 slots)
shard slots [10923..16383] -&gt; master 127.0.0.1:19122 (5461 slots)

=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===
KEYSLOT({room:a101}:meta)=9530 | KEYSLOT({room:a101}:seats_left)=9530 | sameSlot=true
MGET=["Lab AI A101","10"] | SINTER=["raspi"] | Lua reserve remaining=9

=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===
3-master DBSIZE distribution: [29, 34, 32] (min=29, max=34, all&gt;0=true)
CLUSTER COUNTKEYSINSLOT 9530 ({room:a101}:*) = 6

=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===
[OK] 95 keys in 3 masters.
[OK] All nodes agree about slots configuration.
[OK] All 16384 slots covered.

=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===
Sharded Pub/Sub slot=9530 on :19121 | received=["{room:a101}:events =&gt; door-unlocked"]</div>

<p><strong>Done when:</strong> <code>cluster_state=ok</code> with 16,384 slots across 3 primaries via <code>CLUSTER SHARDS</code>, <code>{room:a101}:meta</code> and <code>{room:a101}:seats_left</code> both map to slot <code>9530</code>, <code>MGET</code>/<code>SINTER</code>/Lua succeed, 90 rooms spread cleanly across all 3 primaries (<code>all&gt;0=true</code>), <code>--cluster check</code> prints all three <code>[OK]</code> lines, and Sharded Pub/Sub delivers <code>door-unlocked</code>.</p>

<h4>Task 5 — Benchmark one host, shrink RAM before sharding, and pick the architecture honestly</h4>
<p><strong>Why this step:</strong> Most teams reach for Cluster out of anxiety rather than measurement (<a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">Lesson 11.5</a>). A single Redis core handles ~100k+ ops/s unpipelined and ~1M ops/s with pipelining, so Step 1–2 of the decision tree always compares your live <code>used_memory_peak_human</code> (<code>INFO memory</code>) and <code>instantaneous_ops_per_sec</code> (<code>INFO stats</code>) against real benchmarks. Before buying six servers, three cheap fixes — setting TTLs (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Lesson 2.2</a>), compact <code>listpack</code> hashes (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Lesson 5.2</a>), and capping Streams with <code>MAXLEN</code> (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Lesson 8.2</a>) — routinely reclaim over 50% (often &gt;90%!) of dataset RAM with zero distributed-systems tax.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs</code> to see LabFlow's bloated dataset (1,500 sessions with <code>expires=0</code>, an unbounded 4,000-entry IoT Stream) and a naive helper blindly recommending a 6-node Cluster for every workload.</li>
  <li>Save <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs</code> and complete <code>TODO 1–4</code> (the bloated baseline loader, the <code>312</code>-byte parameter for <code>9.8M</code> sessions, the 4 input <code>cases</code> objects, and Step 1–4 print scaffolding are pre-filled):
    <ul>
      <li><code>TODO 1</code>: Implement <code>estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 })</code> sizing at peak with 60–70% RAM headroom for <code>fork</code> and selecting the next standard host tier in <code>[2, 4, 8, 16, 32, 64, 128, 256]</code> GB.</li>
      <li><code>TODO 2</code>: Implement <code>recommendArchitecture(w)</code> returning <code>{ choice, reason }</code> following the 4-step decision tree (including the "two separate instances beat one cluster" rule when <code>w.mixedEvictionPolicies</code> is true) across the 4 LabFlow workload cases.</li>
      <li><code>TODO 3</code>: Run <code>redis-benchmark</code> on port <code>19132</code> both plain (<code>-c 25 -n 100000 -q</code>) and pipelined (<code>-P 16</code>), and read live <code>instantaneous_ops_per_sec</code> from <code>INFO stats</code> so you know how to compare production traffic against a single node's ceiling.</li>
      <li><code>TODO 4</code>: After the pre-filled bloated baseline records <code>used_memory_dataset</code>, flush and reload the 1,500 sessions as compact hashes (<code>encoding=listpack</code>, TTL 3600 s) and cap the 4,000-entry IoT stream with <code>MAXLEN ~ 200</code>; read <code>used_memory_human</code>, <code>used_memory_peak_human</code>, and <code>used_memory_dataset</code> from <code>INFO memory</code> to prove &gt;50% dataset RAM reclaimed regardless of OS allocator overhead.</li>
    </ul>
  </li>
</ol>

<p><strong>Starter file 1 — save as <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs
// Tái hiện 2 sai lầm phổ biến khi chọn kiến trúc mở rộng (Bài 11.5):
// (1) Chưa đo MEMORY USAGE / chưa dọn dữ liệu rác (khoá không TTL, stream IoT không MAXLEN, JSON phình)
//     nhưng đã kết luận "hết RAM rồi, lên Cluster 6 nút thôi!"
// (2) Hàm chọn kiến trúc ngây thơ cứ thấy "Redis chậm" hoặc "&gt;5.000 ops/s" là đòi lên Redis Cluster
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Hàm quyết định SAI: không kiểm RAM, không kiểm ops/s so với benchmark 1 máy, không tách workload
function naiveRecommend(workload) {
  if (workload.opsPerSec &gt; 5000 || workload.needsHa || workload.peakDataGB &gt; 2) {
    return 'Redis Cluster (6 nodes)';
  }
  return 'Single instance';
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] BLOATED DATASET (NO TTL, UNBOUNDED STREAM, FAT JSON) ===');
  const pipe = cli.pipeline();
  // 1.500 phiên đăng nhập cũ KHÔNG có TTL, nhồi thừa toàn bộ lịch sử trang
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  for (let i = 0; i &lt; 1500; i++) {
    pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession); // quên EX!
  }
  // 4.000 bản ghi cảm biến IoT đẩy vào Stream KHÔNG giới hạn MAXLEN
  for (let i = 0; i &lt; 4000; i++) {
    pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  }
  await pipe.exec();

  const mem = parseInfo(await cli.info('memory'));
  const ks = parseInfo(await cli.info('keyspace'));
  const sessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:stale:0');
  const streamBytes = await cli.call('MEMORY', 'USAGE', 'labflow:iot:temp');
  const streamLen = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Bloated session MEMORY USAGE = &#36;{sessBytes} bytes (NO TTL!)&#96;);
  console.log(&#96;Unbounded IoT stream: XLEN=&#36;{streamLen} | MEMORY USAGE=&#36;{streamBytes} bytes&#96;);
  console.log(&#96;Server used_memory=&#36;{mem.used_memory} (&#36;{mem.used_memory_human}) | keyspace=&#36;{ks.db0}&#96;);

  console.log('&#92;n=== [BUGGY 2] PREMATURE CLUSTER RECOMMENDATIONS ===');
  const workloads = [
    { name: 'LabFlow registration peak', peakDataGB: 3.5, opsPerSec: 18000, needsHa: true },
    { name: 'Cache (LRU) + Queue (noeviction)', peakDataGB: 4.0, opsPerSec: 15000, needsHa: false },
  ];
  for (const w of workloads) {
    console.log(&#96;&#36;{w.name} (&#36;{w.peakDataGB} GB, &#36;{w.opsPerSec} ops/s) -&gt; naive choice: &#36;{naiveRecommend(w)}  &lt;-- OVERKILL!&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}</code></pre>

<p><strong>Starter file 2 — save as <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs
// Khung khởi đầu Nhiệm vụ 5 (Bài 11.5) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// TODO 1: Viết hàm estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 })
// Trả về { peakDataMB, peakDataGB, requiredMachineRamGB, recommendedTierGB }
// trong đó requiredMachineRamGB = peakDataGB / targetUtilRatio, và recommendedTierGB chọn mức kế tiếp trong [2, 4, 8, 16, 32, 64, 128, 256]
function estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 }) {
  throw new Error('TODO 1: implement estimateCapacity');
}

// TODO 2: Viết hàm recommendArchitecture(w) theo cây quyết định 4 bước &amp; 5 kiến trúc của Bài 11.5
// Đầu vào w có thể chứa: { name, peakDataGB, sustainedWriteOpsPerSec, mixedEvictionPolicies, needsAutoFailover, preferManaged, needsBackupOffload, readHeavy, maxSingleMachineRamGB }
// Trả về object { choice, reason }:
// - mixedEvictionPolicies -&gt; choice: 'Two separate instances (or two Sentinel sets)'
// - peakDataGB &gt; (maxSingleMachineRamGB ?? 64) * 0.65 hoặc sustainedWriteOpsPerSec &gt; 60000 -&gt; choice: '4 · Redis Cluster'
// - needsAutoFailover -&gt; preferManaged ? '5 · Managed Redis (HA)' : '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)'
// - needsBackupOffload || readHeavy -&gt; '2 · Primary + Replica'
// - còn lại -&gt; '1 · Single instance'
function recommendArchitecture(w) {
  throw new Error('TODO 2: implement recommendArchitecture');
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===');
  const cleanBench = (raw) =&gt; raw
    .split(/&#92;r?&#92;n/)
    .map((l) =&gt; l.split('&#92;r').pop().trim())
    .filter((l) =&gt; /^(SET|GET):.*requests per second/.test(l))
    .join('&#92;n');
  // TODO 3: Chạy redis-benchmark trên 127.0.0.1:19132 không pipeline (-t set,get -n 100000 -c 25 -q)
  // và có pipeline (-P 16), rồi đọc instantaneous_ops_per_sec &amp; total_commands_processed từ &#96;await cli.info('stats')&#96;
  throw new Error('TODO 3: run redis-benchmark (plain vs -P 16) and read INFO stats');
  const benchPlain = '';
  const benchPipe = '';
  const liveStats = parseInfo(await cli.info('stats'));
  console.log('-- Without pipeline (-c 25, -n 100000):');
  console.log(benchPlain);
  console.log('-- With pipeline (-P 16):');
  console.log(benchPipe);
  console.log(&#96;Live INFO stats: instantaneous_ops_per_sec=&#36;{liveStats.instantaneous_ops_per_sec} | total_commands_processed=&#36;{liveStats.total_commands_processed}&#96;);

  console.log('&#92;n=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===');
  await cli.flushall();
  // Dữ liệu phình nền (trước tối ưu): 1.500 JSON phiên không TTL + Stream IoT 4.000 mục không trần
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  let pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession);
  for (let i = 0; i &lt; 4000; i++) pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  await pipe.exec();
  const memBefore = parseInfo(await cli.info('memory'));
  const beforeDatasetBytes = Number(memBefore.used_memory_dataset);

  // TODO 4: Áp dụng 3 tối ưu rẻ tiền sau khi gọi await cli.flushall():
  // (1) Nạp 1.500 phiên gọn dạng hash &#96;labflow:sess:&#36;{i}&#96; (uid='sv1042', role='student', room='A101') kèm EXPIRE 3600
  // (2) Nạp 4.000 bản ghi vào stream &#96;labflow:iot:temp&#96; với &#96;MAXLEN ~ 200&#96; (room='A101', temp='26.4')
  // Đo lại &#96;used_memory_dataset&#96;, &#96;used_memory_human&#96;, &#96;used_memory_peak_human&#96; từ &#96;INFO memory&#96; để xác nhận tiết kiệm &gt;50% RAM tập dữ liệu!
  const memAfter = parseInfo(await cli.info('memory'));
  const afterDatasetBytes = Number(memAfter.used_memory_dataset);
  const savedPct = (((beforeDatasetBytes - afterDatasetBytes) / beforeDatasetBytes) * 100).toFixed(1);

  const compactSessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:0');
  const compactEnc = await cli.call('OBJECT', 'ENCODING', 'labflow:sess:0');
  const bytesPerField = await cli.eval("return math.floor(redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1]))", 1, 'labflow:sess:0');
  const ksAfter = parseInfo(await cli.info('keyspace'));
  const xlenAfter = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Compact session hash: encoding=&#36;{compactEnc} | MEMORY USAGE=&#36;{compactSessBytes} bytes | ~&#36;{bytesPerField} bytes/field&#96;);
  console.log(&#96;Trimmed IoT stream XLEN=&#36;{xlenAfter} | keyspace=&#36;{ksAfter.db0}&#96;);
  console.log(&#96;INFO memory: used_memory_human=&#36;{memAfter.used_memory_human} | used_memory_peak_human=&#36;{memAfter.used_memory_peak_human} (peak=&#36;{memAfter.used_memory_peak} bytes)&#96;);
  console.log(&#96;Dataset RAM (used_memory_dataset): before=&#36;{beforeDatasetBytes} bytes -&gt; after=&#36;{afterDatasetBytes} bytes | saved=&#36;{savedPct}% (&gt;50% reclaimed without Cluster!)&#96;);

  console.log('&#92;n=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===');
  const cap1M = estimateCapacity({ bytesPerItem: Number(compactSessBytes), peakItems: 1_000_000, targetUtilRatio: 0.65 });
  const capPeak = estimateCapacity({ bytesPerItem: 312, peakItems: 9_800_000, targetUtilRatio: 0.65 });
  console.log(&#96;1M compact sessions (&#36;{compactSessBytes}B each): peak=&#36;{cap1M.peakDataMB} MB (&#36;{cap1M.peakDataGB} GB) -&gt; host tier=&#36;{cap1M.recommendedTierGB} GB&#96;);
  console.log(&#96;9.8M sessions (312B each): peak=&#36;{capPeak.peakDataGB} GB -&gt; need &#36;{capPeak.requiredMachineRamGB} GB -&gt; host tier=&#36;{capPeak.recommendedTierGB} GB&#96;);

  console.log('&#92;n=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===');
  const cases = [
    { name: '1. LabFlow on 6 GB VPS (normal)', peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true },
    { name: '2. LabFlow campus registration peak', peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true, preferManaged: false },
    { name: '3. Cache (allkeys-lru) + Queue (noeviction)', peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true },
    { name: '4. Multi-campus IoT (post-optimization)', peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 },
  ];
  for (const c of cases) {
    const rec = recommendArchitecture(c);
    console.log(&#96;&#36;{c.name} -&gt; &#36;{rec.choice} | why: &#36;{rec.reason}&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}</code></pre>

<pre><code class="language-bash"># 1. Reproduce bloated dataset and premature Cluster recommendations
node chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs

# 2. Direct redis-cli checks from Lesson 11.5 (Step 1-2 of the decision tree)
redis-cli INFO memory | grep -E "used_memory_human|used_memory_peak_human|used_memory_dataset"
redis-cli INFO stats | grep instantaneous_ops_per_sec

# 3. Run your completed Task 5 benchmark, shrink proof, and capacity planner
node chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs</code></pre>

<p>Expected output from <code>05-capacity-arch-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] BLOATED DATASET (NO TTL, UNBOUNDED STREAM, FAT JSON) ===
Bloated session MEMORY USAGE = 1328 bytes (NO TTL!)
Unbounded IoT stream: XLEN=4000 | MEMORY USAGE=927328 bytes
Server used_memory=3829408 (3.65M) | keyspace=keys=1501,expires=0,avg_ttl=0,subexpiry=0

=== [BUGGY 2] PREMATURE CLUSTER RECOMMENDATIONS ===
LabFlow registration peak (3.5 GB, 18000 ops/s) -&gt; naive choice: Redis Cluster (6 nodes)  &lt;-- OVERKILL!
Cache (LRU) + Queue (noeviction) (4 GB, 15000 ops/s) -&gt; naive choice: Redis Cluster (6 nodes)  &lt;-- OVERKILL!</div>

<p>Expected output from your completed <code>05-capacity-arch-fixed.mjs</code> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your req/s and exact byte counts will differ):</p>
<div class="out">=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===
-- Without pipeline (-c 25, -n 100000):
SET: 86805.56 requests per second, p50=0.151 msec
GET: 93457.94 requests per second, p50=0.151 msec
-- With pipeline (-P 16):
SET: 1098901.12 requests per second, p50=0.327 msec
GET: 990099.00 requests per second, p50=0.239 msec
Live INFO stats: instantaneous_ops_per_sec=172417 | total_commands_processed=400007

=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===
Compact session hash: encoding=listpack | MEMORY USAGE=96 bytes | ~32 bytes/field
Trimmed IoT stream XLEN=200 | keyspace=keys=1501,expires=1500,avg_ttl=0,subexpiry=0
INFO memory: used_memory_human=1.21M | used_memory_peak_human=3.75M (peak=3930448 bytes)
Dataset RAM (used_memory_dataset): before=2929055 bytes -&gt; after=249783 bytes | saved=91.5% (&gt;50% reclaimed without Cluster!)

=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===
1M compact sessions (96B each): peak=91.6 MB (0.09 GB) -&gt; host tier=2 GB
9.8M sessions (312B each): peak=2.85 GB -&gt; need 4.38 GB -&gt; host tier=8 GB

=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===
1. LabFlow on 6 GB VPS (normal) -&gt; 2 · Primary + Replica | why: Offload BGSAVE forks and read-only queries to replica; manual failover acceptable
2. LabFlow campus registration peak -&gt; 3 · Sentinel (1 master + 2 replicas + 3 Sentinels) | why: Fits 1 host and throughput; automatic failover required without human wake-up
3. Cache (allkeys-lru) + Queue (noeviction) -&gt; Two separate instances (or two Sentinel sets) | why: Separate volatile/allkeys cache from noeviction queue — simpler and safer than one Cluster
4. Multi-campus IoT (post-optimization) -&gt; 4 · Redis Cluster | why: Peak data (95 GB) exceeds 65% of single host (41.6 GB)</div>

<p><strong>Done when:</strong> Pipelined benchmark beats plain benchmark by several-fold, live <code>instantaneous_ops_per_sec</code> and <code>used_memory_peak_human</code> are inspected, compact sessions encode as <code>listpack</code> with <code>expires=1500</code>, IoT stream trims to <code>~200</code> entries reclaiming &gt;50% <code>used_memory_dataset</code> RAM, peak sizing reserves fork headroom, and all four workloads receive their honest architecture recommendation.</p>

<h4>Task 6 — Pre-peak incident drill: diagnose and fix 5 hidden scaling bugs</h4>
<p><strong>Why this step:</strong> In real production ops, scaling bugs rarely throw syntax errors on boot — they sit quietly until a network blip, replica crash, or failover hits at 3 AM. <code>chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code> runs five live automated checks across replication, write safety, a real 3-Sentinel failover, a real 3-master Cluster, and the architecture planner. Right now all five fail.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code> and read every <code>[FAIL]</code> symptom carefully — each failure maps to one lesson of Chapter 11 (11.1 through 11.5).</li>
  <li>Diagnose the root cause from the failure output and patch only the five <code>TODO 1–5</code> definitions at the top of the file (do not modify the automated audit harness below):
    <ul>
      <li><code>TODO 1</code> (Lesson 11.1): Investigate why the replica stays stuck down and why a short disconnect triggers a full resync instead of a partial resync in <code>REPL_CONFIG</code>.</li>
      <li><code>TODO 2</code> (Lesson 11.2): Investigate why an impossible <code>WAIT</code> still reports success and why losing a single replica causes the primary to reject writes in <code>SAFETY_CONFIG</code> and <code>criticalWrite()</code>.</li>
      <li><code>TODO 3</code> (Lesson 11.3): Investigate why the app client hits <code>READONLY</code> right after Sentinel successfully promotes a new primary in <code>createAppClientForSentinel()</code>.</li>
      <li><code>TODO 4</code> (Lesson 11.4): Investigate why multi-key <code>MSET</code> fails with <code>CROSSSLOT</code> while the 60 spread room keys all pile onto a single master shard (<code>[0,60,0]</code>) in <code>buildRoomPairKeys()</code> and <code>buildSpreadRoomKey()</code>.</li>
      <li><code>TODO 5</code> (Lesson 11.5): Investigate why <code>planScalingDecision(w)</code> only matches 1 of 4 real LabFlow workloads and apply the honest 4-step decision tree.</li>
    </ul>
  </li>
</ol>

<p><strong>Starter file — save as <code>chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs
// Nhiệm vụ 6 — Chẩn đoán &amp; vá 5 lỗi mở rộng ẩn của LabFlow trước đợt cao điểm (Bản khởi đầu: 0/5 passed)
// Chạy thử để thấy cả 5 mục FAIL, sau đó sửa đúng 5 chỗ TODO 1..5 để đạt AUDIT RESULT: 5/5 passed!
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-audit-06');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// =========================================================================
// CẤU HÌNH &amp; HÀM CẦN KIỂM TOÁN — CHẨN ĐOÁN VÀ SỬA 5 PHẦN TODO BÊN DƯỚI
// (Chạy script trước để đọc triệu chứng [FAIL] của từng Check 1..5)
// =========================================================================

// TODO 1 (Bài 11.1): Chẩn đoán và sửa cấu hình nhân bản cho Check 1
const REPL_CONFIG = {
  backlogSize: '16384',
  disklessSync: 'no',
  masterPassword: 'labflow-audit-pw',
  replicaMasterAuth: 'wrong-pw',
};

// TODO 2 (Bài 11.2): Chẩn đoán và sửa cấu hình an toàn ghi + hàm criticalWrite cho Check 2
const SAFETY_CONFIG = {
  minReplicasToWrite: 1,
  minReplicasMaxLag: 1,
  replicaCount: 1,
};
async function criticalWrite(masterCli, key, val, requiredReplicas) {
  await masterCli.set(key, val);
  await masterCli.call('WAIT', requiredReplicas, 200);
  return { ok: true, acked: requiredReplicas };
}

// TODO 3 (Bài 11.3): Chẩn đoán và sửa cách khởi tạo client ứng dụng cho Check 3
function createAppClientForSentinel(masterPort, sentinelPorts, masterName) {
  return new Redis({ host: '127.0.0.1', port: masterPort, maxRetriesPerRequest: 2 });
}

// TODO 4 (Bài 11.4): Chẩn đoán và sửa hai hàm đặt tên khoá Cluster cho Check 4
function buildRoomPairKeys(roomId) {
  return {
    metaKey: &#96;labflow:room:&#36;{roomId}:meta&#96;,
    seatsKey: &#96;labflow:seats:&#36;{roomId}:left&#96;,
  };
}
function buildSpreadRoomKey(roomId) {
  return &#96;{global}:room:&#36;{roomId}:status&#96;;
}

// TODO 5 (Bài 11.5): Chẩn đoán và sửa hàm tư vấn kiến trúc cho Check 5
function planScalingDecision(w) {
  return '4 · Redis Cluster';
}

// =========================================================================
// BỘ KIỂM TOÁN TỰ ĐỘNG — KHÔNG SỬA PHẦN BÊN DƯỚI
// =========================================================================
function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((c) =&gt; {
    if (blocked) { c.destroy(); return; }
    const u = net.connect(targetPort, '127.0.0.1');
    sockets.add(c); sockets.add(u);
    c.pipe(u); u.pipe(c);
    const clean = () =&gt; { sockets.delete(c); sockets.delete(u); c.destroy(); u.destroy(); };
    c.on('error', clean); u.on('error', clean); c.on('close', clean); u.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitUp(cli, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    const info = parseInfo(await cli.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return true;
    await sleep(100);
  }
  return false;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return { tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}

let passed = 0;
function report(num, title, ok, detail) {
  if (ok) passed++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] Check &#36;{num} — &#36;{title}: &#36;{detail}&#96;);
}

// --- CHECK 1: Replication backlog + masterauth + partial resync ---
{
  const d1 = path.join(TMP, 'c1');
  fs.mkdirSync(&#96;&#36;{d1}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{d1}/r&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d1}/m&#96;, '--requirepass', REPL_CONFIG.masterPassword, '--repl-diskless-sync-delay', '0']);
  const r = await batRedisTam(19135, ['--dir', &#96;&#36;{d1}/r&#96;]);
  const proxy = await startTcpProxy(19146, 19134);
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, password: REPL_CONFIG.masterPassword, maxRetriesPerRequest: 2 });
  const rCli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  try {
    await mCli.config('SET', 'repl-backlog-size', REPL_CONFIG.backlogSize);
    await mCli.config('SET', 'repl-diskless-sync', REPL_CONFIG.disklessSync);
    await rCli.config('SET', 'masterauth', REPL_CONFIG.replicaMasterAuth);
    await rCli.call('REPLICAOF', '127.0.0.1', '19146');
    const up = await waitUp(rCli, 1200);
    let ok = false;
    let detail = 'replica link stuck down (check masterauth)';
    if (up) {
      const sBefore = parseInfo(await mCli.info('stats'));
      proxy.cut();
      await sleep(100);
      const p = mCli.pipeline();
      for (let i = 0; i &lt; 40; i++) p.set(&#96;audit:b:&#36;{i}&#96;, 'y'.repeat(2048));
      await p.exec();
      proxy.restore();
      await sleep(1000);
      await waitUp(rCli, 2000);
      const sAfter = parseInfo(await mCli.info('stats'));
      const fullDelta = Number(sAfter.sync_full) - Number(sBefore.sync_full);
      const partDelta = Number(sAfter.sync_partial_ok) - Number(sBefore.sync_partial_ok);
      const bl = Number((await mCli.config('GET', 'repl-backlog-size'))[1]);
      const dl = (await mCli.config('GET', 'repl-diskless-sync'))[1];
      ok = bl &gt;= 67108864 &amp;&amp; dl === 'yes' &amp;&amp; fullDelta === 0 &amp;&amp; partDelta &gt;= 1;
      detail = &#96;backlog=&#36;{bl} diskless=&#36;{dl} fullDelta=&#36;{fullDelta} partialDelta=&#36;{partDelta}&#96;;
    }
    report(1, 'Replication auth, backlog &amp; partial resync (11.1)', ok, detail);
  } finally {
    mCli.disconnect(); rCli.disconnect();
    await proxy.close();
    await Promise.all([m.tat(), r.tat()]);
  }
}

// --- CHECK 2: min-replicas-to-write + WAIT return value ---
{
  const d2 = path.join(TMP, 'c2');
  fs.mkdirSync(&#96;&#36;{d2}/m&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d2}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const reps = [];
  const rClis = [];
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
  try {
    for (let i = 0; i &lt; SAFETY_CONFIG.replicaCount; i++) {
      const p = 19135 + i;
      fs.mkdirSync(&#96;&#36;{d2}/r&#36;{i}&#96;, { recursive: true });
      reps.push(await batRedisTam(p, ['--dir', &#96;&#36;{d2}/r&#36;{i}&#96;]));
      const c = new Redis({ host: '127.0.0.1', port: p, maxRetriesPerRequest: 2 });
      rClis.push(c);
      await c.call('REPLICAOF', '127.0.0.1', '19134');
      await waitUp(c, 3000);
    }
    await mCli.config('SET', 'min-replicas-to-write', String(SAFETY_CONFIG.minReplicasToWrite));
    await mCli.config('SET', 'min-replicas-max-lag', String(SAFETY_CONFIG.minReplicasMaxLag));
    // Kiểm WAIT khi yêu cầu nhiều hơn số bản sao đang có (5) -&gt; phải trả ok=false!
    const impossibleWait = await criticalWrite(mCli, 'audit:w1', 'v1', 5);
    // Tắt 1 bản sao -&gt; với &gt;=2 bản sao, master vẫn phải ghi được sau khi quá max-lag
    rClis[0].disconnect();
    await reps[0].tat();
    await sleep(1600);
    let writeAfterLoss = 'OK';
    try {
      await mCli.set('audit:w2', 'still-alive');
    } catch (e) {
      writeAfterLoss = e.message;
    }
    const ok = SAFETY_CONFIG.replicaCount &gt;= 2 &amp;&amp; impossibleWait.ok === false &amp;&amp; writeAfterLoss === 'OK';
    report(2, 'min-replicas-to-write resilience &amp; WAIT check (11.2)', ok, &#96;replicas=&#36;{SAFETY_CONFIG.replicaCount} wait(5).ok=&#36;{impossibleWait.ok} writeAfter1Loss="&#36;{writeAfterLoss}"&#96;);
  } finally {
    mCli.disconnect();
    for (const c of rClis) c.disconnect();
    await Promise.all([m.tat(), ...reps.map((x) =&gt; x.tat())]);
  }
}

// --- CHECK 3: Sentinel failover with Sentinel-aware app client ---
{
  const sDir = path.join(TMP, 'sent');
  fs.mkdirSync(&#96;&#36;{sDir}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r1&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r2&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{sDir}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const r1 = await batRedisTam(19135, ['--dir', &#96;&#36;{sDir}/r1&#96;]);
  const r2 = await batRedisTam(19136, ['--dir', &#96;&#36;{sDir}/r2&#96;]);
  const r1Cli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  const r2Cli = new Redis({ host: '127.0.0.1', port: 19136, maxRetriesPerRequest: 2 });
  const sPorts = [19137, 19138, 19139];
  const sProcs = [];
  let s1Cli = null;
  let appCli = null;
  try {
    await r1Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await r2Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await Promise.all([waitUp(r1Cli), waitUp(r2Cli)]);
    for (let i = 0; i &lt; sPorts.length; i++) {
      const cp = path.join(sDir, &#96;s-&#36;{i}.conf&#96;);
      fs.writeFileSync(cp, &#96;port &#36;{sPorts[i]}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{sDir}&#92;nsentinel monitor audit-master 127.0.0.1 19134 2&#92;nsentinel down-after-milliseconds audit-master 2000&#92;nsentinel failover-timeout audit-master 15000&#92;nsentinel parallel-syncs audit-master 1&#92;n&#96;);
      sProcs.push(await startSentinel(sPorts[i], cp));
    }
    s1Cli = new Redis({ host: '127.0.0.1', port: 19137, maxRetriesPerRequest: 2 });
    const end = Date.now() + 7000;
    while (Date.now() &lt; end) {
      const arr = await s1Cli.call('SENTINEL', 'master', 'audit-master');
      const obj = Object.fromEntries(Array.from({ length: arr.length / 2 }, (_, i) =&gt; [arr[i * 2], arr[i * 2 + 1]]));
      if (Number(obj['num-slaves']) &gt;= 2 &amp;&amp; Number(obj['num-other-sentinels']) &gt;= 2) break;
      await sleep(200);
    }
    appCli = createAppClientForSentinel(19134, sPorts, 'audit-master');
    await appCli.set('audit:s:before', 'ok');
    await s1Cli.call('SENTINEL', 'failover', 'audit-master');
    const oldMasterCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
    const foEnd = Date.now() + 12000;
    let newPort = '19134';
    while (Date.now() &lt; foEnd) {
      const addr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'audit-master');
      const oldInfo = await oldMasterCli.info('replication');
      if (addr[1] !== '19134' &amp;&amp; oldInfo.includes('role:slave')) { newPort = addr[1]; break; }
      await sleep(250);
    }
    oldMasterCli.disconnect();
    await sleep(600);
    let afterRes = 'OK';
    try {
      await appCli.set('audit:s:after', 'ok-new-master');
    } catch (e) {
      afterRes = e.message;
    }
    const ok = newPort !== '19134' &amp;&amp; afterRes === 'OK';
    report(3, 'Sentinel-aware client survives failover (11.3)', ok, &#96;newMaster=:&#36;{newPort} appWrite="&#36;{afterRes}"&#96;);
  } finally {
    if (appCli) appCli.disconnect();
    if (s1Cli) s1Cli.disconnect();
    r1Cli.disconnect(); r2Cli.disconnect();
    await Promise.all(sProcs.map((x) =&gt; x.tat()));
    await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  }
}

// --- CHECK 4: Cluster multi-key hash tag + even shard distribution ---
{
  const cDir = path.join(TMP, 'clu');
  fs.mkdirSync(cDir, { recursive: true });
  const cPorts = [19140, 19141, 19142];
  const cBus = [19143, 19144, 19145];
  const cNodes = [];
  let cCli = null;
  try {
    for (let i = 0; i &lt; 3; i++) {
      const d = path.join(cDir, &#96;n-&#36;{cPorts[i]}&#96;);
      fs.mkdirSync(d, { recursive: true });
      cNodes.push(await batRedisTam(cPorts[i], [
        '--dir', d,
        '--cluster-enabled', 'yes',
        '--cluster-port', String(cBus[i]),
        '--cluster-config-file', &#96;nodes-&#36;{cPorts[i]}.conf&#96;,
        '--cluster-node-timeout', '3000',
      ]));
    }
    execFileSync('redis-cli', ['--cluster', 'create', ...cPorts.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;), '--cluster-replicas', '0', '--cluster-yes'], { encoding: 'utf8' });
    await sleep(500);
    cCli = new Redis.Cluster(cPorts.map((p) =&gt; ({ host: '127.0.0.1', port: p })));
    const { metaKey, seatsKey } = buildRoomPairKeys('a101');
    let msetStatus = 'OK';
    try {
      await cCli.mset(metaKey, 'Lab A101', seatsKey, '12');
    } catch (e) {
      msetStatus = e.message;
    }
    for (let i = 1; i &lt;= 60; i++) {
      await cCli.set(buildSpreadRoomKey(&#96;r&#36;{String(i).padStart(3, '0')}&#96;), 'open');
    }
    const sizes = [];
    for (const mn of cCli.nodes('master')) sizes.push(await mn.dbsize());
    const spreadOk = sizes.every((n) =&gt; n &gt;= 10);
    const ok = msetStatus === 'OK' &amp;&amp; spreadOk;
    report(4, 'Cluster entity hash tags &amp; even distribution (11.4)', ok, &#96;MSET="&#36;{msetStatus}" shardSizes=[&#36;{sizes.join(',')}]&#96;);
  } finally {
    if (cCli) cCli.disconnect();
    await Promise.all(cNodes.map((n) =&gt; n.tat()));
  }
}

// --- CHECK 5: Honest scaling architecture decision matrix ---
{
  const suite = [
    { w: { peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true }, expect: '2 · Primary + Replica' },
    { w: { peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true }, expect: '3 · Sentinel' },
    { w: { peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true }, expect: 'Two separate instances' },
    { w: { peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 }, expect: '4 · Redis Cluster' },
  ];
  const hits = suite.filter((t) =&gt; String(planScalingDecision(t.w)).startsWith(t.expect)).length;
  const ok = hits === suite.length;
  report(5, 'Honest capacity &amp; architecture decisions (11.5)', ok, &#96;matched=&#36;{hits}/&#36;{suite.length}&#96;);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/5 passed&#96;);</code></pre>

<pre><code class="language-bash"># 1. Run starter audit (all 5 checks fail)
node chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs

# 2. After diagnosing and fixing TODO 1..5, re-run until you hit 5/5 passed
node chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code></pre>

<p>Expected output BEFORE your fixes (starter <code>06-scaling-audit.mjs</code>):</p>
<div class="out">[FAIL] Check 1 — Replication auth, backlog &amp; partial resync (11.1): replica link stuck down (check masterauth)
[FAIL] Check 2 — min-replicas-to-write resilience &amp; WAIT check (11.2): replicas=1 wait(5).ok=true writeAfter1Loss="NOREPLICAS Not enough good replicas to write."
[FAIL] Check 3 — Sentinel-aware client survives failover (11.3): newMaster=:19135 appWrite="READONLY You can't write against a read only replica."
[FAIL] Check 4 — Cluster entity hash tags &amp; even distribution (11.4): MSET="CROSSSLOT Keys in request don't hash to the same slot" shardSizes=[0,60,0]
[FAIL] Check 5 — Honest capacity &amp; architecture decisions (11.5): matched=1/4

AUDIT RESULT: 0/5 passed</div>

<p>Expected output AFTER your fixes (all 5 checks pass):</p>
<div class="out">[PASS] Check 1 — Replication auth, backlog &amp; partial resync (11.1): backlog=67108864 diskless=yes fullDelta=0 partialDelta=1
[PASS] Check 2 — min-replicas-to-write resilience &amp; WAIT check (11.2): replicas=2 wait(5).ok=false writeAfter1Loss="OK"
[PASS] Check 3 — Sentinel-aware client survives failover (11.3): newMaster=:19136 appWrite="OK"
[PASS] Check 4 — Cluster entity hash tags &amp; even distribution (11.4): MSET="OK" shardSizes=[21,21,20]
[PASS] Check 5 — Honest capacity &amp; architecture decisions (11.5): matched=4/4

AUDIT RESULT: 5/5 passed</div>

<p><strong>Done when:</strong> Every check prints <code>[PASS]</code> and the final line reads <code>AUDIT RESULT: 5/5 passed</code>.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Treating plain replication as high availability and zero-loss durability.</strong> A replica copies bytes asynchronously; it never promotes itself when the primary dies, and it cannot save a write that returned <code>+OK</code> right before a crash. Worse, enabling <code>min-replicas-to-write 1</code> with only <em>one</em> replica doubles your outage surface: losing that single replica halts all writes on a healthy primary with <code>NOREPLICAS</code>. Always pair <code>min-replicas-to-write 1</code> with at least two replicas, check <code>WAIT</code>/<code>WAITAOF</code> return values explicitly, and add Sentinel (or a rehearsed manual runbook) if failover matters.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Deploying Sentinel cleanly while leaving apps hardcoded to the primary IP (or overwriting <code>sentinel.conf</code> on deploy).</strong> Sentinel is a configuration provider: if Express still connects to <code>10.0.1.5:6379</code>, Sentinel promotes a replica, logs a spotless failover, and your app stays down with <code>READONLY</code> or connection errors. Always give clients the Sentinel list (or a Sentinel-aware proxy — never DNS CNAMEs cached forever by resolvers), never overwrite Sentinel's self-rewritten <code>sentinel.conf</code> during deploys, and remember that <code>quorum 1</code> on 3 Sentinels still requires a <strong>majority</strong> (2 of 3) to authorize a failover.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Jumping to Redis Cluster for a slow host or fixing CROSSSLOT with a global hash tag.</strong> Cluster solves one problem well: a working set larger than one machine's RAM (or sustained writes past one core). If Redis is slow at 18,000 ops/s and 4 GB RAM, the culprit is usually an <code>O(N)</code> command or missing TTL — sharding into six nodes gives you six nodes that still stall on <code>KEYS</code>. And when you truly need Cluster, never slap <code>{global}</code> or <code>{labflow}</code> onto every key to silence <code>CROSSSLOT</code>: every key sharing a tag hashes to one slot on one primary, collapsing your 6-node cluster back into a single bottleneck.</p>
</div>

<ul>
  <li><strong>Symptom:</strong> Replicas drop and re-trigger <code>FULLRESYNC</code> every few minutes, spiking primary RAM. <strong>Cause:</strong> Default <code>repl-backlog-size 1mb</code> covers only ~1 second on a busy host, or <code>client-output-buffer-limit replica</code> kills slow syncs. <strong>Fix:</strong> Size <code>repl-backlog-size</code> to <code>64mb</code>+ based on write rate &times; worst outage, attach new replicas off-peak with 60–70% RAM headroom, and monitor <code>sync_full</code> vs <code>sync_partial_ok</code>.</li>
  <li><strong>Symptom:</strong> <code>WAITAOF 1 1 1000</code> intermittently returns <code>replicas=0</code> even though AOF is enabled on replicas. <strong>Cause:</strong> With <code>appendfsync everysec</code>, replica disk sync ticks once per second, so a 1000 ms timeout can expire a few milliseconds early. <strong>Fix:</strong> Allow enough timeout margin (e.g., 2000–2500 ms) or reserve <code>WAITAOF</code> strictly for the few writes that truly justify a disk round-trip.</li>
  <li><strong>Symptom:</strong> Calling <code>client.call('SSUBSCRIBE', channel)</code> throws <code>TypeError</code> inside <code>ioredis</code> 5.11.1, or subscribing on port <code>19120</code> returns <code>MOVED</code>. <strong>Cause:</strong> <code>ioredis</code> tracks sharded subscriptions through its dedicated <code>client.ssubscribe(channel)</code> method, and Sharded Pub/Sub routes each channel to the single primary owning its CRC16 slot. <strong>Fix:</strong> Look up the channel's slot owner from <code>CLUSTER SHARDS</code>, connect <code>sSubCli</code> to that primary, call <code>await sSubCli.ssubscribe(channel)</code>, and listen on the <code>smessage</code> event.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open only one hint level at a time if you get stuck.</p>

<details><summary>Hint 1 — Guiding questions and inspection commands</summary>
<ul>
  <li><strong>Task 1:</strong> Which port sits between <code>replica1</code> and primary <code>19101</code> so <code>proxy.cut()</code> actually interrupts replication? Why does <code>replica2</code> also fail to sync if you only configure <code>masterauth</code> on <code>replica1</code>? Check <code>INFO replication</code> (<code>master_link_status</code>, <code>connected_slaves</code>) and <code>INFO stats</code> (<code>sync_full</code> vs <code>sync_partial_ok</code>).</li>
  <li><strong>Task 2:</strong> What does <code>WAIT</code> return when fewer than <em>N</em> replicas acknowledge within the timeout — an exception or an integer? How can a reader remember which user wrote recently so only that user is pinned to the primary? And without a TCP proxy, what <code>REPLICAOF</code> target forces a replica to lose its master link immediately?</li>
  <li><strong>Task 3:</strong> In <code>sentinel.conf</code>, why must the master be declared before setting its timers? What is the smallest integer strictly greater than half of <em>N</em> Sentinels? And if a client connects straight to port <code>19110</code>, how could it ever learn which port Sentinel promoted?</li>
  <li><strong>Task 4:</strong> Which substring of a key does Cluster hash when braces <code>{...}</code> are present? Run <code>CLUSTER SHARDS</code> and <code>CLUSTER KEYSLOT</code> to verify which primary owns slot <code>9530</code> before subscribing to <code>{room:a101}:events</code>.</li>
  <li><strong>Task 5:</strong> Why should you compare <code>used_memory_dataset</code> (not just total <code>used_memory</code>) before and after shrinking? In the 4-step decision tree, what should you check first when cache (<code>allkeys-lru</code>) and queue (<code>noeviction</code>) are mixed, and how do you convert peak dataset size into host RAM with 60–70% fork headroom?</li>
</ul>
</details>

<details><summary>Hint 2 — Key formulas, function skeletons, and client configurations</summary>
<pre><code class="language-javascript">// Task 1 — backlog sizing &amp; master tuning
const recommendBacklogMB = (mbPerSec, maxSec, factor = 2) =&gt; Math.max(64, Math.ceil(mbPerSec * maxSec * factor));
await mCli.config('SET', 'repl-backlog-size', '64mb');
await mCli.config('SET', 'repl-diskless-sync', 'yes');
// replica1 -&gt; REPLICAOF 127.0.0.1 19105 (via proxy); replica2 -&gt; masterauth SECRET + REPLICAOF 127.0.0.1 19102

// Task 2 — explicit WAIT check &amp; Read-Your-Own-Writes pinning
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  if (timeoutMs &lt;= 0) throw new Error('timeoutMs must be &gt; 0');
  await masterCli.set(key, value);
  const acked = await masterCli.call('WAIT', requiredReplicas, timeoutMs);
  return { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas };
}
// In createPinnedReader: track lastWriteByUser = new Map();
// on write: lastWriteByUser.set(userId, Date.now());
// on read: const useMaster = Date.now() - (lastWriteByUser.get(userId) ?? 0) &lt; pinWindowMs;

// Task 3 — majority math &amp; Sentinel-aware ioredis client
const majority = Math.floor(totalSentinels / 2) + 1;
const sentinelApp = new Redis({
  sentinels: [
    { host: '127.0.0.1', port: 19113 },
    { host: '127.0.0.1', port: 19114 },
    { host: '127.0.0.1', port: 19115 },
  ],
  name: 'labflow-master',
});

// Task 4 — entity-scoped hash tag &amp; Sharded Pub/Sub subscriber on slot owner
const roomKey = (roomId, field) =&gt; &#96;{room:&#36;{roomId}}:&#36;{field}&#96;;
// sSubCli = new Redis({ host: owner.host, port: owner.port }); await sSubCli.ssubscribe(channel);

// Task 5 — peak host sizing at 65% target utilization
const requiredMachineRamGB = peakDataGB / targetUtilRatio;</code></pre>
</details>

<details><summary>Hint 3 — Exact checklist for fixing all 5 checks in Task 6 (06-scaling-audit.mjs)</summary>
<ol>
  <li><code>REPL_CONFIG</code>: set <code>backlogSize: '64mb'</code>, <code>disklessSync: 'yes'</code>, and <code>replicaMasterAuth: 'labflow-audit-pw'</code>.</li>
  <li><code>SAFETY_CONFIG</code> + <code>criticalWrite</code>: set <code>replicaCount: 2</code> and return <code>{ ok: acked &gt;= requiredReplicas, acked }</code> using the real return value of <code>await masterCli.call('WAIT', requiredReplicas, 200)</code>.</li>
  <li><code>createAppClientForSentinel</code>: return <code>new Redis({ sentinels: sentinelPorts.map((port) =&gt; ({ host: '127.0.0.1', port })), name: masterName, maxRetriesPerRequest: 5 })</code>.</li>
  <li><code>buildRoomPairKeys</code> &amp; <code>buildSpreadRoomKey</code>: return <code>{ metaKey: &#96;{room:&#36;{roomId}}:meta&#96;, seatsKey: &#96;{room:&#36;{roomId}}:left&#96; }</code> and <code>&#96;{room:&#36;{roomId}}:status&#96;</code>.</li>
  <li><code>planScalingDecision(w)</code>: check <code>w.mixedEvictionPolicies</code> &rarr; <code>'Two separate instances (cache vs queue)'</code>; then <code>peakDataGB &gt; capGB || sustainedWriteOpsPerSec &gt; 60000</code> &rarr; <code>'4 · Redis Cluster'</code>; then <code>needsAutoFailover</code> &rarr; <code>'3 · Sentinel ...'</code>; then <code>needsBackupOffload || readHeavy</code> &rarr; <code>'2 · Primary + Replica'</code>; else <code>'1 · Single instance'</code>.</li>
</ol>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Authenticated replication, 64 MB backlog, cascading &amp; partial resync (11.1)</td><td>1.5</td><td><code>01-replication-fixed.mjs</code> shows <code>master_link_status=up</code>, cascade <code>connected_slaves=1</code> on replica1, <code>sync_full_delta=0 | sync_partial_ok_delta=1</code>, and clean <code>REPLICAOF NO ONE</code> promotion preserving <code>b202="booked"</code></td></tr>
    <tr><td>Task 2 — WAIT/WAITAOF checks, 2-replica min-replicas-to-write &amp; read pinning (11.2)</td><td>1.5</td><td><code>02-repl-limits-fixed.mjs</code> checks <code>WAIT</code> return (<code>ok=false</code> for req=3), gets <code>WAITAOF local=1, replicas=1</code>, survives 1 replica loss, pins <code>sv01</code>, and triggers <code>MASTERDOWN</code> with <code>stale=no</code></td></tr>
    <tr><td>Task 3 — 3-Sentinel failover drill, Sentinel-aware client &amp; quorum/majority (11.3)</td><td>2</td><td><code>03-sentinel-fixed.mjs</code> passes <code>ckquorum</code>, captures <code>+switch-master</code>, writes cleanly via Sentinel-aware <code>ioredis</code> after failover, proves <code>sentinel.conf</code> auto-rewrite, and outputs all 4 quorum/majority rows</td></tr>
    <tr><td>Task 4 — 6-node Cluster, CLUSTER SHARDS, entity hash tags &amp; Sharded Pub/Sub (11.4)</td><td>2</td><td><code>04-cluster-fixed.mjs</code> reaches <code>cluster_state=ok</code>, inspects <code>CLUSTER SHARDS</code>, runs <code>MGET</code>/<code>SINTER</code>/Lua on slot <code>9530</code> without <code>CROSSSLOT</code>, spreads 90 rooms across all 3 primaries (<code>min&gt;0</code>), passes <code>--cluster check</code>, and delivers <code>SPUBLISH</code></td></tr>
    <tr><td>Task 5 — Single-node benchmark, INFO stats/memory, &gt;50% RAM shrink &amp; capacity math (11.5)</td><td>1.5</td><td><code>05-capacity-arch-fixed.mjs</code> captures plain vs <code>-P 16</code> benchmark + <code>instantaneous_ops_per_sec</code> + <code>used_memory_peak_human</code>, reclaims &gt;50% <code>used_memory_dataset</code> RAM with <code>listpack</code> + TTL + <code>MAXLEN ~ 200</code>, computes 65% peak host tiers, and matches all 4 architecture cases</td></tr>
    <tr><td>Task 6 — Pre-peak scaling audit (all 5 hidden Chapter 11 bugs patched)</td><td>1.5</td><td><code>06-scaling-audit.mjs</code> moves from <code>0/5 passed</code> to <code>AUDIT RESULT: 5/5 passed</code> without modifying the audit harness</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 11 scripts clean up temp processes &amp; folders in <code>finally</code> with zero errors</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the complete, runnable reference solutions and real captured outputs for all six tasks, along with why each engineering decision matters.</p>

<h4>Solution 1 — <code>01-replication-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 01-replication-fixed.mjs
// Lời giải Nhiệm vụ 1 (Bài 11.1):
// - Cấu hình bản chính có xác thực + repl-backlog-size 64mb + diskless sync
// - Gắn bản sao 1 có masterauth (master_link_status:up), đo chênh lệch offset
// - Dựng nhân bản dây chuyền (cascade): master -&gt; replica1 -&gt; replica2
// - Chứng minh đứt mạng ngắn + ghi 100 KB với backlog 64 MB -&gt; đồng bộ một phần (sync_partial_ok tăng, sync_full KHÔNG tăng)
// - Thăng cấp bản sao bằng REPLICAOF NO ONE và giữ nguyên dữ liệu
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const SECRET = 'labflow-repl-secret-2026';
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// Tính cỡ backlog khuyến nghị từ tốc độ ghi (MB/s) và thời gian đứt mạng tệ nhất (giây)
function recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2) {
  return Math.max(64, Math.ceil(writeMBPerSec * maxDisconnectSec * safetyFactor));
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--requirepass', SECRET]);
const replica1 = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r1&#96;, '--requirepass', SECRET]);
const replica2 = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/r2&#96;]);
const proxy = await startTcpProxy(19105, 19101);

const mCli = new Redis({ host: '127.0.0.1', port: 19101, password: SECRET, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19102, password: SECRET, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19103, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===');
  await mCli.config('SET', 'repl-backlog-size', '64mb');
  await mCli.config('SET', 'repl-diskless-sync', 'yes');
  await mCli.config('SET', 'repl-diskless-sync-delay', '0'); // 0s cho demo nhanh; production dùng 5s để gom nhiều bản sao
  const cfg = pairsToObj(await mCli.config('GET', 'repl-backlog-size', 'repl-diskless-sync', 'repl-diskless-load', 'repl-ping-replica-period'));
  console.log(&#96;repl-backlog-size=&#36;{cfg['repl-backlog-size']} | repl-diskless-sync=&#36;{cfg['repl-diskless-sync']} | repl-diskless-load=&#36;{cfg['repl-diskless-load']} | ping-period=&#36;{cfg['repl-ping-replica-period']}s&#96;);
  console.log(&#96;Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend &#36;{recommendBacklogMB(1, 20, 2)} MB&#96;);

  console.log('&#92;n=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===');
  await r1Cli.config('SET', 'masterauth', SECRET);
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19105');
  const r1Info = await waitReplicaOnline(r1Cli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const mInfo = parseInfo(await mCli.info('replication'));
  const r1Info2 = parseInfo(await r1Cli.info('replication'));
  const lagBytes = Number(mInfo.master_repl_offset) - Number(r1Info2.slave_repl_offset);
  console.log(&#96;replica1: role=&#36;{r1Info.role} | master_link_status=&#36;{r1Info.master_link_status} | slave_read_only=&#36;{r1Info.slave_read_only}&#96;);
  console.log(&#96;offset lag: master_offset&gt;=replica_offset | lag_bytes=&#36;{lagBytes} | replica1 GET="&#36;{await r1Cli.get('labflow:room:a101:status')}"&#96;);

  console.log('&#92;n=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===');
  await r2Cli.config('SET', 'masterauth', SECRET);
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19102');
  const r2Info = await waitReplicaOnline(r2Cli);
  await mCli.set('labflow:room:b202:status', 'booked');
  await sleep(450);
  const mInfoCascade = parseInfo(await mCli.info('replication'));
  const r1InfoCascade = parseInfo(await r1Cli.info('replication'));
  console.log(&#96;master connected_slaves=&#36;{mInfoCascade.connected_slaves} | replica1 connected_slaves=&#36;{r1InfoCascade.connected_slaves}&#96;);
  console.log(&#96;replica2 role=&#36;{r2Info.role} | master_port=&#36;{r2Info.master_port} | GET b202="&#36;{await r2Cli.get('labflow:room:b202:status')}"&#96;);

  console.log('&#92;n=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(r1Cli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  const fullDelta = Number(statsAfter.sync_full) - Number(statsBefore.sync_full);
  const partialDelta = Number(statsAfter.sync_partial_ok) - Number(statsBefore.sync_partial_ok);
  console.log(&#96;Reconnect result: sync_full_delta=&#36;{fullDelta} | sync_partial_ok_delta=&#36;{partialDelta} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);
  console.log(&#96;replica2 synced burst:49 length=&#36;{(await r2Cli.get('labflow:burst:49'))?.length ?? 0}&#96;);

  console.log('&#92;n=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===');
  await r2Cli.call('REPLICAOF', 'NO', 'ONE');
  const promoted = parseInfo(await r2Cli.info('replication'));
  await r2Cli.set('labflow:promoted:check', 'writable-now');
  console.log(&#96;replica2 after promote: role=&#36;{promoted.role} | preserved b202="&#36;{await r2Cli.get('labflow:room:b202:status')}" | new write="&#36;{await r2Cli.get('labflow:promoted:check')}"&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>
<p>Captured output:</p>
<div class="out">=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===
repl-backlog-size=67108864 | repl-diskless-sync=yes | repl-diskless-load=disabled | ping-period=10s
Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend 64 MB

=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===
replica1: role=slave | master_link_status=up | slave_read_only=1
offset lag: master_offset&gt;=replica_offset | lag_bytes=0 | replica1 GET="available"

=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===
master connected_slaves=1 | replica1 connected_slaves=1
replica2 role=slave | master_port=19102 | GET b202="booked"

=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===
Reconnect result: sync_full_delta=0 | sync_partial_ok_delta=1 | sync_partial_err=1
replica2 synced burst:49 length=2048

=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===
replica2 after promote: role=master | preserved b202="booked" | new write="writable-now"</div>
<p><strong>Why it works:</strong> Raising <code>repl-backlog-size</code> to <code>64mb</code> keeps the 100 KB write burst during the proxy disconnect inside the primary's ring buffer, so <code>replica1</code> resumes via cheap partial resync (<code>sync_full_delta=0</code>, <code>sync_partial_ok_delta=1</code>) instead of triggering a primary fork. Setting <code>masterauth</code> on both replicas lets the authenticated cascade chain stay online, and <code>REPLICAOF NO ONE</code> promotes <code>replica2</code> cleanly without wiping existing keys.</p>

<h4>Solution 2 — <code>02-repl-limits-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 02-repl-limits-fixed.mjs
// Lời giải Nhiệm vụ 2 (Bài 11.2):
// - Viết hàm safeWriteWithWait() luôn kiểm tra giá trị trả về của WAIT (timeout &gt; 0)
// - Dùng WAITAOF 1 1 2500 trên cụm bật AOF để xác nhận cả fsync tại chỗ và trên bản sao
// - Chạy ít nhất 2 bản sao khi bật min-replicas-to-write 1 -&gt; mất 1 bản sao vẫn ghi bình thường
// - Cấu hình replica-serve-stale-data no cho dữ liệu không được phép đọc ôi khi đứt link
// - Thực hiện read-your-own-writes pinning (ghim lượt đọc vào bản chính ngay sau khi ghi)
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP_AOF = path.resolve('chay/rd-lab-11/.tmp-aof-02');
fs.rmSync(TMP_AOF, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// Ghi kèm WAIT và kiểm tra giá trị trả về (timeoutMs phải &gt; 0, không bao giờ dùng 0)
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  if (timeoutMs &lt;= 0) throw new Error('timeoutMs must be &gt; 0 (WAIT with 0 blocks forever)');
  await masterCli.set(key, value);
  const acked = await masterCli.call('WAIT', requiredReplicas, timeoutMs);
  return { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas };
}

// Bộ đọc tôn trọng read-your-own-writes: ghim user về master trong windowMs sau khi ghi
function createPinnedReader(masterCli, replicaCli, pinWindowMs = 3000) {
  const lastWriteByUser = new Map();
  return {
    async writeProfile(userId, key, val) {
      await masterCli.set(key, val);
      lastWriteByUser.set(userId, Date.now());
    },
    async readProfile(userId, key) {
      const last = lastWriteByUser.get(userId) ?? 0;
      const useMaster = Date.now() - last &lt; pinWindowMs;
      const val = await (useMaster ? masterCli : replicaCli).get(key);
      return { source: useMaster ? 'master-pinned' : 'replica', value: val };
    },
  };
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP_AOF}/m&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec', '--repl-diskless-sync-delay', '0']);
const replica1 = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP_AOF}/r1&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const replica2 = await batRedisTam(19106, ['--dir', &#96;&#36;{TMP_AOF}/r2&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19106, maxRetriesPerRequest: 2 });

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await Promise.all([waitReplicaOnline(r1Cli), waitReplicaOnline(r2Cli)]);

  console.log('=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===');
  const w2 = await safeWriteWithWait(mCli, 'labflow:booking:9101', 'confirmed', 2, 500);
  const w3 = await safeWriteWithWait(mCli, 'labflow:booking:9102', 'confirmed', 3, 200);
  console.log(&#96;WAIT(req=2, 2 replicas online): ok=&#36;{w2.ok} | acked=&#36;{w2.acked}/&#36;{w2.required}&#96;);
  console.log(&#96;WAIT(req=3, 2 replicas online): ok=&#36;{w3.ok} | acked=&#36;{w3.acked}/&#36;{w3.required} (handled cleanly, not ignored)&#96;);

  console.log('&#92;n=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===');
  await mCli.set('labflow:booking:9103', 'paid-durable');
  const [localFsync, replicaFsync] = await mCli.call('WAITAOF', 1, 1, 2500);
  console.log(&#96;WAITAOF 1 1 2500 -&gt; local=&#36;{localFsync}, replicas=&#36;{replicaFsync}&#96;);

  console.log('&#92;n=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===');
  await mCli.config('SET', 'min-replicas-to-write', '1');
  await mCli.config('SET', 'min-replicas-max-lag', '2');
  // Tắt replica 2 -&gt; vẫn còn replica 1 nên master tiếp tục nhận ghi
  r2Cli.disconnect();
  await replica2.tat();
  await sleep(2500);
  const writeSurvived = await mCli.set('labflow:booking:9104', 'still-writable-with-1-left');
  const mInfo = parseInfo(await mCli.info('replication'));
  console.log(&#96;After replica2 died: connected_slaves=&#36;{mInfo.connected_slaves} | master SET -&gt; &#36;{writeSurvived}&#96;);

  console.log('&#92;n=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===');
  const reader = createPinnedReader(mCli, r1Cli, 3000);
  await reader.writeProfile('sv01', 'labflow:profile:sv01', '{"room":"C303"}');
  const readOwn = await reader.readProfile('sv01', 'labflow:profile:sv01');
  await sleep(100);
  const readOther = await reader.readProfile('sv02', 'labflow:profile:sv01');
  console.log(&#96;User sv01 right after write: source=&#36;{readOwn.source} | value=&#36;{readOwn.value}&#96;);
  console.log(&#96;User sv02 (no recent write): source=&#36;{readOther.source} | value=&#36;{readOther.value}&#96;);

  console.log('&#92;n=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===');
  await r1Cli.config('SET', 'replica-serve-stale-data', 'no');
  // Trỏ replica1 vào một cổng không có master để ép mất liên kết
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19109');
  await sleep(300);
  let staleErr = 'none';
  try {
    await r1Cli.get('labflow:profile:sv01');
  } catch (e) {
    staleErr = e.message;
  }
  console.log(&#96;replica-serve-stale-data=no while link down -&gt; &#36;{staleErr}&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP_AOF, { recursive: true, force: true });
}</code></pre>
<p>Captured output:</p>
<div class="out">=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===
WAIT(req=2, 2 replicas online): ok=true | acked=2/2
WAIT(req=3, 2 replicas online): ok=false | acked=2/3 (handled cleanly, not ignored)

=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===
WAITAOF 1 1 2500 -&gt; local=1, replicas=1

=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===
After replica2 died: connected_slaves=1 | master SET -&gt; OK

=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===
User sv01 right after write: source=master-pinned | value={"room":"C303"}
User sv02 (no recent write): source=replica | value={"room":"C303"}

=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===
replica-serve-stale-data=no while link down -&gt; MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.</div>
<p><strong>Why it works:</strong> Explicitly comparing <code>WAIT</code>'s integer return value against <code>requiredReplicas</code> (with <code>timeoutMs &gt; 0</code>) turns a silent shortfall into an explicit <code>ok: false</code> signal; <code>WAITAOF 1 1 2500</code> leaves enough margin for <code>appendfsync everysec</code>; running two replicas ensures <code>min-replicas-to-write 1</code> does not turn a single replica failure into a write outage; per-user pinning preserves read-your-own-writes; and <code>replica-serve-stale-data no</code> refuses stale reads with <code>MASTERDOWN</code> when disconnected.</p>

<h4>Solution 3 — <code>03-sentinel-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 03-sentinel-fixed.mjs
// Lời giải Nhiệm vụ 3 (Bài 11.3):
// - Dựng cụm 1 master + 2 replicas + 3 Sentinel (quorum=2, parallel-syncs=1)
// - Kiểm tra SENTINEL master, SENTINEL replicas, SENTINEL sentinels, SENTINEL ckquorum
// - Kết nối bằng ioredis hiểu Sentinel (truyền danh sách sentinels + name, KHÔNG ghim master IP)
// - Lắng nghe kênh Pub/Sub +switch-master trong lúc diễn tập SENTINEL failover
// - Chứng minh ioredis tự chuyển sang master mới &amp; ghi thành công, và sentinel.conf tự viết lại
// - Hàm analyzeQuorumAndMajority() tính đúng quorum vs đa số cho nhiều kích cỡ cụm Sentinel
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Tính phân biệt Quorum (tuyên ODOWN) và Majority (cho phép trưởng nhóm thực hiện failover)
function analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels) {
  const majority = Math.floor(totalSentinels / 2) + 1;
  return {
    totalSentinels,
    quorum,
    majority,
    aliveSentinels,
    canReachOdown: aliveSentinels &gt;= quorum,
    canAuthorizeFailover: aliveSentinels &gt;= majority,
    canCompleteFailover: aliveSentinels &gt;= quorum &amp;&amp; aliveSentinels &gt;= majority,
  };
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

function writeSentinelConf(idx, port, masterPort, quorum) {
  const confPath = path.join(TMP, &#96;sentinel-&#36;{idx}.conf&#96;);
  const content = [
    &#96;port &#36;{port}&#96;,
    &#96;bind 127.0.0.1&#96;,
    &#96;protected-mode yes&#96;,
    &#96;dir &#36;{TMP}&#96;,
    &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96;,
    &#96;sentinel down-after-milliseconds labflow-master 2000&#96;,
    &#96;sentinel failover-timeout labflow-master 15000&#96;,
    &#96;sentinel parallel-syncs labflow-master 1&#96;,
    '',
  ].join('&#92;n');
  fs.writeFileSync(confPath, content);
  return confPath;
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let sSub = null;
let sentinelApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await sleep(400);

  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===');
  const addrBefore = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  const peers = await s1Cli.call('SENTINEL', 'sentinels', 'labflow-master');
  const reps = await s1Cli.call('SENTINEL', 'replicas', 'labflow-master');
  console.log(&#96;master=&#36;{masterState.name} (&#36;{addrBefore[0]}:&#36;{addrBefore[1]}) | flags=&#36;{masterState.flags} | num-slaves=&#36;{masterState['num-slaves']} | num-other-sentinels=&#36;{masterState['num-other-sentinels']} | quorum=&#36;{masterState.quorum}&#96;);
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);
  console.log(&#96;Discovered peer sentinels=&#36;{peers.length} | replicas=&#36;{reps.length}&#96;);

  console.log('&#92;n=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===');
  const switchEvents = [];
  sSub = new Redis({ host: '127.0.0.1', port: 19113 });
  await sSub.psubscribe('+switch-master');
  sSub.on('pmessage', (_pat, ch, msg) =&gt; switchEvents.push(&#96;&#36;{ch}: &#36;{msg}&#96;));

  sentinelApp = new Redis({
    sentinels: [
      { host: '127.0.0.1', port: 19113 },
      { host: '127.0.0.1', port: 19114 },
      { host: '127.0.0.1', port: 19115 },
    ],
    name: 'labflow-master',
    maxRetriesPerRequest: 5,
  });
  await sentinelApp.set('labflow:booking:before', 'ok-on-19110');
  console.log(&#96;Sentinel-aware app before failover: GET="&#36;{await sentinelApp.get('labflow:booking:before')}"&#96;);

  console.log('&#92;n=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===');
  const t0 = Date.now();
  await s1Cli.call('SENTINEL', 'failover', 'labflow-master');
  let addrAfter = addrBefore;
  const foEnd = Date.now() + 12000;
  while (Date.now() &lt; foEnd) {
    addrAfter = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
    if (addrAfter[1] !== addrBefore[1] &amp;&amp; switchEvents.length &gt; 0) break;
    await sleep(200);
  }
  const failoverMs = Date.now() - t0;
  await sleep(500); // để ioredis nhận +switch-master và chuyển kết nối
  await sentinelApp.set('labflow:booking:after', 'ok-on-new-master');
  const afterVal = await sentinelApp.get('labflow:booking:after');
  const beforeStillThere = await sentinelApp.get('labflow:booking:before');
  console.log(&#96;Failover completed in ~&#36;{failoverMs}ms: &#36;{addrBefore[1]} -&gt; &#36;{addrAfter[1]}&#96;);
  console.log(&#96;Pub/Sub event received -&gt; &#36;{switchEvents[0]}&#96;);
  console.log(&#96;Sentinel-aware app after failover: SET ok | before="&#36;{beforeStillThere}" | after="&#36;{afterVal}"&#96;);

  console.log('&#92;n=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===');
  const rewrittenLine = fs.readFileSync(confs[0], 'utf8').split('&#92;n').find((l) =&gt; l.startsWith('sentinel monitor '));
  console.log(&#96;Rewritten line in sentinel-1.conf -&gt; &#36;{rewrittenLine}&#96;);

  console.log('&#92;n=== [STEP 5] QUORUM VS MAJORITY MATRIX ===');
  for (const [tot, q, alive] of [[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]) {
    const res = analyzeQuorumAndMajority(tot, q, alive);
    console.log(&#96;total=&#36;{res.totalSentinels} quorum=&#36;{res.quorum} majority=&#36;{res.majority} alive=&#36;{res.aliveSentinels} -&gt; ODOWN=&#36;{res.canReachOdown} | failoverAuth=&#36;{res.canAuthorizeFailover} | completes=&#36;{res.canCompleteFailover}&#96;);
  }
} finally {
  if (sentinelApp) sentinelApp.disconnect();
  if (sSub) sSub.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>
<p>Captured output:</p>
<div class="out">=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===
master=labflow-master (127.0.0.1:19110) | flags=master | num-slaves=2 | num-other-sentinels=2 | quorum=2
SENTINEL ckquorum -&gt; OK 3 usable Sentinels. Quorum and failover authorization can be reached
Discovered peer sentinels=2 | replicas=2

=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===
Sentinel-aware app before failover: GET="ok-on-19110"

=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===
Failover completed in ~2420ms: 19110 -&gt; 19112
Pub/Sub event received -&gt; +switch-master: labflow-master 127.0.0.1 19110 127.0.0.1 19112
Sentinel-aware app after failover: SET ok | before="ok-on-19110" | after="ok-on-new-master"

=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===
Rewritten line in sentinel-1.conf -&gt; sentinel monitor labflow-master 127.0.0.1 19112 2

=== [STEP 5] QUORUM VS MAJORITY MATRIX ===
total=3 quorum=2 majority=2 alive=2 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=3 quorum=1 majority=2 alive=1 -&gt; ODOWN=true | failoverAuth=false | completes=false
total=5 quorum=2 majority=3 alive=3 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=5 quorum=3 majority=3 alive=2 -&gt; ODOWN=false | failoverAuth=false | completes=false</div>
<p><strong>Why it works:</strong> Placing <code>sentinel monitor</code> before the timer directives lets all three Sentinels boot cleanly and discover peers; passing the Sentinel list plus <code>name: 'labflow-master'</code> lets <code>ioredis</code> react to <code>+switch-master</code> automatically instead of failing with <code>READONLY</code>; inspecting <code>sentinel-1.conf</code> proves why deploy scripts must never overwrite Sentinel's live config; and the 4-row matrix separates <code>quorum</code> (ODOWN) from <code>majority</code> (failover authorization).</p>

<h4>Solution 4 — <code>04-cluster-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 04-cluster-fixed.mjs
// Lời giải Nhiệm vụ 4 (Bài 11.4):
// - Dựng cụm 6 nút (3 master + 3 replica) trên 127.0.0.1 (cổng 19120–19131)
// - Đọc CLUSTER INFO, CLUSTER SHARDS (Redis 7.0+), CLUSTER KEYSLOT, CLUSTER COUNTKEYSINSLOT
// - Kết nối bằng Redis.Cluster với nhiều nút mồi (seed nodes)
// - Dùng hash tag hẹp theo thực thể {room:a101} để MSET, MGET, SINTER, Lua nhiều khoá chạy gọn trên cùng 1 ô
// - Rải 90 khoá theo từng phòng {room:r001}..{room:r090} -&gt; kiểm tra phân bổ đều qua cả 3 master
// - Kiểm tra sức khoẻ cụm bằng redis-cli --cluster check và thử Sharded Pub/Sub (SPUBLISH / SSUBSCRIBE)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Chuyển kết quả CLUSTER SHARDS (Redis 7.0+) thành danh sách { start, end, host, port } của từng bản chính
function parseShards(rawShards) {
  const result = [];
  for (const entry of rawShards) {
    const shard = pairsToObj(entry);
    const nodes = (shard.nodes ?? []).map(pairsToObj);
    const master = nodes.find((n) =&gt; n.role === 'master');
    if (!master) continue;
    const host = master.endpoint || master.ip;
    const port = Number(master.port);
    for (let i = 0; i &lt; shard.slots.length; i += 2) {
      result.push({ start: Number(shard.slots[i]), end: Number(shard.slots[i + 1]), host, port });
    }
  }
  return result.sort((a, b) =&gt; a.start - b.start);
}

// Tạo khoá gắn nhãn băm theo từng thực thể nhỏ (một phòng / một user), không dùng nhãn toàn cục
function roomKey(roomId, field) {
  return &#96;{room:&#36;{roomId}}:&#36;{field}&#96;;
}

const nodes = [];
let clusterCli = null;
let sSubCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  execFileSync('redis-cli', [
    '--cluster', 'create',
    ...DATA_PORTS.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;),
    '--cluster-replicas', '1',
    '--cluster-yes',
  ], { encoding: 'utf8' });

  await sleep(600);
  // Luôn truyền nhiều nút mồi (seed nodes) để mất 1 nút mồi vẫn khởi động được app
  clusterCli = new Redis.Cluster([
    { host: '127.0.0.1', port: 19120 },
    { host: '127.0.0.1', port: 19121 },
    { host: '127.0.0.1', port: 19122 },
  ]);

  // Chờ cụm hội tụ hoàn toàn (cluster_state:ok)
  let cInfo = {};
  const readyEnd = Date.now() + 8000;
  while (Date.now() &lt; readyEnd) {
    cInfo = parseInfo(await clusterCli.call('CLUSTER', 'INFO'));
    if (cInfo.cluster_state === 'ok' &amp;&amp; cInfo.cluster_size === '3') break;
    await sleep(200);
  }

  console.log('=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===');
  console.log(&#96;cluster_state=&#36;{cInfo.cluster_state} | slots_assigned=&#36;{cInfo.cluster_slots_assigned} | known_nodes=&#36;{cInfo.cluster_known_nodes} | size=&#36;{cInfo.cluster_size}&#96;);

  const shards = parseShards(await clusterCli.call('CLUSTER', 'SHARDS'));
  for (const s of shards) {
    console.log(&#96;shard slots [&#36;{s.start}..&#36;{s.end}] -&gt; master &#36;{s.host}:&#36;{s.port} (&#36;{s.end - s.start + 1} slots)&#96;);
  }

  console.log('&#92;n=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===');
  const kMeta = roomKey('a101', 'meta');
  const kSeats = roomKey('a101', 'seats_left');
  const kEquip = roomKey('a101', 'equip');
  const kMaint = roomKey('a101', 'maint');

  const sMeta = await clusterCli.call('CLUSTER', 'KEYSLOT', kMeta);
  const sSeats = await clusterCli.call('CLUSTER', 'KEYSLOT', kSeats);
  console.log(&#96;KEYSLOT(&#36;{kMeta})=&#36;{sMeta} | KEYSLOT(&#36;{kSeats})=&#36;{sSeats} | sameSlot=&#36;{sMeta === sSeats}&#96;);

  await clusterCli.mset(kMeta, 'Lab AI A101', kSeats, '10');
  const mgetRes = await clusterCli.mget(kMeta, kSeats);
  await clusterCli.sadd(kEquip, 'oscilloscope', 'raspi', 'multimeter');
  await clusterCli.sadd(kMaint, 'raspi', 'projector');
  const shared = await clusterCli.sinter(kEquip, kMaint);

  // Lua 2 khoá nguyên tử trên cùng 1 ô (giảm chỗ trống nếu đủ)
  const reserveLua = &#96;
    local left = tonumber(redis.call('GET', KEYS[1]) or '0')
    if left &lt;= 0 then return -1 end
    redis.call('DECR', KEYS[1])
    redis.call('SET', KEYS[2], ARGV[1])
    return left - 1
  &#96;;
  const kLastBooker = roomKey('a101', 'last_booker');
  const remaining = await clusterCli.eval(reserveLua, 2, kSeats, kLastBooker, 'sv_cuong');
  console.log(&#96;MGET=&#36;{JSON.stringify(mgetRes)} | SINTER=&#36;{JSON.stringify(shared)} | Lua reserve remaining=&#36;{remaining}&#96;);

  console.log('&#92;n=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===');
  for (let i = 1; i &lt;= 90; i++) {
    const id = &#96;r&#36;{String(i).padStart(3, '0')}&#96;;
    await clusterCli.set(roomKey(id, 'status'), 'open');
  }
  const perMaster = [];
  for (const mNode of clusterCli.nodes('master')) {
    const n = await mNode.dbsize();
    perMaster.push(n);
  }
  const minKeys = Math.min(...perMaster);
  const maxKeys = Math.max(...perMaster);
  const slotCountA101 = await clusterCli.nodes('master')
    .reduce(async (accP, mNode) =&gt; {
      const acc = await accP;
      const c = await mNode.call('CLUSTER', 'COUNTKEYSINSLOT', sMeta);
      return acc + Number(c);
    }, Promise.resolve(0));
  console.log(&#96;3-master DBSIZE distribution: [&#36;{perMaster.join(', ')}] (min=&#36;{minKeys}, max=&#36;{maxKeys}, all&gt;0=&#36;{minKeys &gt; 0})&#96;);
  console.log(&#96;CLUSTER COUNTKEYSINSLOT &#36;{sMeta} ({room:a101}:*) = &#36;{slotCountA101}&#96;);

  console.log('&#92;n=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===');
  const checkOut = execFileSync('redis-cli', ['--cluster', 'check', '127.0.0.1:19120'], { encoding: 'utf8' });
  const checkSummary = checkOut.split('&#92;n').filter((l) =&gt; l.includes('[OK]')).map((l) =&gt; l.trim());
  for (const line of checkSummary) console.log(line);

  console.log('&#92;n=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===');
  const channel = '{room:a101}:events';
  const chSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', channel);
  // Nối thẳng vào đúng nút bản chính giữ ô của kênh (nếu nối new Redis() vào :19120 sẽ dính MOVED 9530!)
  const owner = shards.find((s) =&gt; chSlot &gt;= s.start &amp;&amp; chSlot &lt;= s.end);
  sSubCli = new Redis({ host: owner.host, port: owner.port });
  const received = [];
  await sSubCli.ssubscribe(channel);
  sSubCli.on('smessage', (ch, msg) =&gt; received.push(&#96;&#36;{ch} =&gt; &#36;{msg}&#96;));
  await clusterCli.call('SPUBLISH', channel, 'door-unlocked');
  await sleep(150);
  console.log(&#96;Sharded Pub/Sub slot=&#36;{chSlot} on :&#36;{owner.port} | received=&#36;{JSON.stringify(received)}&#96;);
} finally {
  if (sSubCli) sSubCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>
<p>Captured output:</p>
<div class="out">=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===
cluster_state=ok | slots_assigned=16384 | known_nodes=6 | size=3
shard slots [0..5460] -&gt; master 127.0.0.1:19120 (5461 slots)
shard slots [5461..10922] -&gt; master 127.0.0.1:19121 (5462 slots)
shard slots [10923..16383] -&gt; master 127.0.0.1:19122 (5461 slots)

=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===
KEYSLOT({room:a101}:meta)=9530 | KEYSLOT({room:a101}:seats_left)=9530 | sameSlot=true
MGET=["Lab AI A101","10"] | SINTER=["raspi"] | Lua reserve remaining=9

=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===
3-master DBSIZE distribution: [29, 34, 32] (min=29, max=34, all&gt;0=true)
CLUSTER COUNTKEYSINSLOT 9530 ({room:a101}:*) = 6

=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===
[OK] 95 keys in 3 masters.
[OK] All nodes agree about slots configuration.
[OK] All 16384 slots covered.

=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===
Sharded Pub/Sub slot=9530 on :19121 | received=["{room:a101}:events =&gt; door-unlocked"]</div>
<p><strong>Why it works:</strong> Connecting with three seed nodes avoids single-seed startup failures; <code>CLUSTER SHARDS</code> (Redis 7.0+) exposes the live slot-to-primary mapping; entity-scoped <code>{room:&lt;id&gt;}</code> hash tags co-locate one room's keys on slot <code>9530</code> for <code>MSET</code>/<code>SINTER</code>/Lua while spreading 90 rooms evenly across all three masters; and connecting <code>sSubCli</code> directly to the slot-<code>9530</code> shard owner (<code>:19121</code>) lets <code>ssubscribe</code>/<code>SPUBLISH</code> deliver messages without hitting <code>MOVED</code>.</p>

<h4>Solution 5 — <code>05-capacity-arch-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 05-capacity-arch-fixed.mjs
// Lời giải Nhiệm vụ 5 (Bài 11.5):
// - Đo thông lượng thật của 1 máy Redis bằng redis-benchmark (không pipeline vs -P 16)
//   và đọc instantaneous_ops_per_sec (INFO stats) + used_memory_peak_human (INFO memory)
// - Đo MEMORY USAGE từng khoá và bytes/field trên hash bằng Lua
// - Áp dụng 3 cách thu nhỏ rẻ tiền (đặt TTL + thu gọn phiên sang hash listpack + XTRIM MAXLEN ~ 200)
//   và đo thật mức RAM tập dữ liệu (used_memory_dataset) tiết kiệm được (&gt;50%, ổn định mọi HĐH)
// - Viết estimateCapacity() theo luật 60–70% RAM ở mức đỉnh (chừa chỗ cho fork)
// - Viết recommendArchitecture() theo đúng cây quyết định 4 bước / 5 kiến trúc + "2 máy thắng 1 cụm"
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Phép tính dung lượng ở mức đỉnh, chọn cỡ RAM máy sao cho đỉnh chỉ chiếm 60–70% RAM (chừa chỗ cho fork)
function estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 }) {
  const peakDataBytes = bytesPerItem * peakItems;
  const peakDataGB = peakDataBytes / (1024 ** 3);
  const requiredMachineRamGB = peakDataGB / targetUtilRatio;
  // Chọn cỡ máy tiêu chuẩn kế tiếp (2, 4, 8, 16, 32, 64, 128 GB)
  const tiers = [2, 4, 8, 16, 32, 64, 128, 256];
  const recommendedTierGB = tiers.find((t) =&gt; t &gt;= requiredMachineRamGB) ?? Math.ceil(requiredMachineRamGB);
  return {
    peakDataMB: +(peakDataBytes / (1024 ** 2)).toFixed(1),
    peakDataGB: +peakDataGB.toFixed(2),
    requiredMachineRamGB: +requiredMachineRamGB.toFixed(2),
    recommendedTierGB,
  };
}

// Cây quyết định 4 bước thành thật (Bài 11.5) -&gt; trả về { choice, reason }
function recommendArchitecture(w) {
  // Quy tắc: hai khối lượng việc khác chính sách đẩy khoá (cache vs queue) -&gt; tách 2 máy thay vì nhét chung 1 cụm
  if (w.mixedEvictionPolicies) {
    return {
      choice: 'Two separate instances (or two Sentinel sets)',
      reason: 'Separate volatile/allkeys cache from noeviction queue — simpler and safer than one Cluster',
    };
  }
  const singleMachineLimitGB = w.maxSingleMachineRamGB ?? 64;
  const effectiveRamCapGB = singleMachineLimitGB * 0.65; // chừa chỗ cho fork (60–70% RAM)
  // Bước 1 &amp; 2: chỉ lên Cluster khi tập đang làm việc (sau khi đã thu nhỏ) không vừa 1 máy hoặc ghi vượt ~60k ops/s duy trì
  if (w.peakDataGB &gt; effectiveRamCapGB || w.sustainedWriteOpsPerSec &gt; 60000) {
    return {
      choice: '4 · Redis Cluster',
      reason: w.peakDataGB &gt; effectiveRamCapGB
        ? &#96;Peak data (&#36;{w.peakDataGB} GB) exceeds 65% of single host (&#36;{effectiveRamCapGB.toFixed(1)} GB)&#96;
        : &#96;Sustained writes (&#36;{w.sustainedWriteOpsPerSec} ops/s) exceed single-core headroom&#96;,
    };
  }
  // Bước 3: độ sẵn sàng &amp; chuyển đổi
  if (w.needsAutoFailover) {
    if (w.preferManaged) {
      return { choice: '5 · Managed Redis (HA)', reason: 'Fits 1 host; team prefers offloading ops/patching/paging' };
    }
    return { choice: '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)', reason: 'Fits 1 host and throughput; automatic failover required without human wake-up' };
  }
  if (w.needsBackupOffload || w.readHeavy) {
    return { choice: '2 · Primary + Replica', reason: 'Offload BGSAVE forks and read-only queries to replica; manual failover acceptable' };
  }
  return { choice: '1 · Single instance', reason: 'Fits 1 host; brief downtime and rebuild/restore acceptable' };
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===');
  const cleanBench = (raw) =&gt; raw
    .split(/&#92;r?&#92;n/)
    .map((l) =&gt; l.split('&#92;r').pop().trim())
    .filter((l) =&gt; /^(SET|GET):.*requests per second/.test(l))
    .join('&#92;n');
  const benchPlain = cleanBench(execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', '19132', '-t', 'set,get', '-n', '100000', '-c', '25', '-q'], { encoding: 'utf8' }));
  const benchPipe = cleanBench(execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', '19132', '-t', 'set,get', '-n', '100000', '-c', '25', '-P', '16', '-q'], { encoding: 'utf8' }));
  const liveStats = parseInfo(await cli.info('stats'));
  console.log('-- Without pipeline (-c 25, -n 100000):');
  console.log(benchPlain);
  console.log('-- With pipeline (-P 16):');
  console.log(benchPipe);
  console.log(&#96;Live INFO stats: instantaneous_ops_per_sec=&#36;{liveStats.instantaneous_ops_per_sec} | total_commands_processed=&#36;{liveStats.total_commands_processed}&#96;);

  console.log('&#92;n=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===');
  await cli.flushall();
  // Dữ liệu phình (trước tối ưu)
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  let pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession);
  for (let i = 0; i &lt; 4000; i++) pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  await pipe.exec();
  const memBefore = parseInfo(await cli.info('memory'));
  const beforeDatasetBytes = Number(memBefore.used_memory_dataset);

  // Dữ liệu sau 3 tối ưu rẻ tiền:
  // (1) Xoá phiên đã hết hạn + giữ phiên thật nhỏ gọn bằng hash (listpack) kèm TTL 3600s
  // (2) Cắt stream IoT bằng XTRIM MAXLEN ~ 200
  await cli.flushall();
  pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) {
    const k = &#96;labflow:sess:&#36;{i}&#96;;
    pipe.hset(k, 'uid', 'sv1042', 'role', 'student', 'room', 'A101');
    pipe.expire(k, 3600);
  }
  for (let i = 0; i &lt; 4000; i++) {
    pipe.xadd('labflow:iot:temp', 'MAXLEN', '~', '200', '*', 'room', 'A101', 'temp', '26.4');
  }
  await pipe.exec();
  const memAfter = parseInfo(await cli.info('memory'));
  const afterDatasetBytes = Number(memAfter.used_memory_dataset);
  const savedPct = (((beforeDatasetBytes - afterDatasetBytes) / beforeDatasetBytes) * 100).toFixed(1);

  const compactSessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:0');
  const compactEnc = await cli.call('OBJECT', 'ENCODING', 'labflow:sess:0');
  const bytesPerField = await cli.eval("return math.floor(redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1]))", 1, 'labflow:sess:0');
  const ksAfter = parseInfo(await cli.info('keyspace'));
  const xlenAfter = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Compact session hash: encoding=&#36;{compactEnc} | MEMORY USAGE=&#36;{compactSessBytes} bytes | ~&#36;{bytesPerField} bytes/field&#96;);
  console.log(&#96;Trimmed IoT stream XLEN=&#36;{xlenAfter} | keyspace=&#36;{ksAfter.db0}&#96;);
  console.log(&#96;INFO memory: used_memory_human=&#36;{memAfter.used_memory_human} | used_memory_peak_human=&#36;{memAfter.used_memory_peak_human} (peak=&#36;{memAfter.used_memory_peak} bytes)&#96;);
  console.log(&#96;Dataset RAM (used_memory_dataset): before=&#36;{beforeDatasetBytes} bytes -&gt; after=&#36;{afterDatasetBytes} bytes | saved=&#36;{savedPct}% (&gt;50% reclaimed without Cluster!)&#96;);

  console.log('&#92;n=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===');
  const cap1M = estimateCapacity({ bytesPerItem: Number(compactSessBytes), peakItems: 1_000_000, targetUtilRatio: 0.65 });
  const capPeak = estimateCapacity({ bytesPerItem: 312, peakItems: 9_800_000, targetUtilRatio: 0.65 });
  console.log(&#96;1M compact sessions (&#36;{compactSessBytes}B each): peak=&#36;{cap1M.peakDataMB} MB (&#36;{cap1M.peakDataGB} GB) -&gt; host tier=&#36;{cap1M.recommendedTierGB} GB&#96;);
  console.log(&#96;9.8M sessions (312B each): peak=&#36;{capPeak.peakDataGB} GB -&gt; need &#36;{capPeak.requiredMachineRamGB} GB -&gt; host tier=&#36;{capPeak.recommendedTierGB} GB&#96;);

  console.log('&#92;n=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===');
  const cases = [
    { name: '1. LabFlow on 6 GB VPS (normal)', peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true },
    { name: '2. LabFlow campus registration peak', peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true, preferManaged: false },
    { name: '3. Cache (allkeys-lru) + Queue (noeviction)', peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true },
    { name: '4. Multi-campus IoT (post-optimization)', peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 },
  ];
  for (const c of cases) {
    const rec = recommendArchitecture(c);
    console.log(&#96;&#36;{c.name} -&gt; &#36;{rec.choice} | why: &#36;{rec.reason}&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}</code></pre>
<p>Captured output:</p>
<div class="out">=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===
-- Without pipeline (-c 25, -n 100000):
SET: 86805.56 requests per second, p50=0.151 msec
GET: 93457.94 requests per second, p50=0.151 msec
-- With pipeline (-P 16):
SET: 1098901.12 requests per second, p50=0.327 msec
GET: 990099.00 requests per second, p50=0.239 msec
Live INFO stats: instantaneous_ops_per_sec=172417 | total_commands_processed=400007

=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===
Compact session hash: encoding=listpack | MEMORY USAGE=96 bytes | ~32 bytes/field
Trimmed IoT stream XLEN=200 | keyspace=keys=1501,expires=1500,avg_ttl=0,subexpiry=0
INFO memory: used_memory_human=1.21M | used_memory_peak_human=3.75M (peak=3930448 bytes)
Dataset RAM (used_memory_dataset): before=2929055 bytes -&gt; after=249783 bytes | saved=91.5% (&gt;50% reclaimed without Cluster!)

=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===
1M compact sessions (96B each): peak=91.6 MB (0.09 GB) -&gt; host tier=2 GB
9.8M sessions (312B each): peak=2.85 GB -&gt; need 4.38 GB -&gt; host tier=8 GB

=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===
1. LabFlow on 6 GB VPS (normal) -&gt; 2 · Primary + Replica | why: Offload BGSAVE forks and read-only queries to replica; manual failover acceptable
2. LabFlow campus registration peak -&gt; 3 · Sentinel (1 master + 2 replicas + 3 Sentinels) | why: Fits 1 host and throughput; automatic failover required without human wake-up
3. Cache (allkeys-lru) + Queue (noeviction) -&gt; Two separate instances (or two Sentinel sets) | why: Separate volatile/allkeys cache from noeviction queue — simpler and safer than one Cluster
4. Multi-campus IoT (post-optimization) -&gt; 4 · Redis Cluster | why: Peak data (95 GB) exceeds 65% of single host (41.6 GB)</div>
<p><strong>Why it works:</strong> Measuring both plain and pipelined <code>redis-benchmark</code> alongside live <code>instantaneous_ops_per_sec</code> proves one core's real ceiling; measuring <code>used_memory_dataset</code> before and after compact <code>listpack</code> hashes + TTL + <code>XTRIM MAXLEN ~ 200</code> proves a clean &gt;90% dataset reduction independent of OS allocator baseline; sizing peak memory at 65% reserves fork headroom; and the 4-step decision tree separates cache vs queue onto two simple instances instead of jumping prematurely to Cluster.</p>

<h4>Solution 6 — <code>06-scaling-audit.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 06-scaling-audit.mjs
// Lời giải Nhiệm vụ 6 — Đã vá cả 5 lỗi mở rộng của LabFlow (AUDIT RESULT: 5/5 passed)
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-audit-06-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// =========================================================================
// 5 PHẦN ĐÃ VÁ ĐÚNG CHUẨN CHƯƠNG 11
// =========================================================================

// FIX 1 (Bài 11.1): backlog &gt;= 64 MB, bật diskless sync, khớp masterauth
const REPL_CONFIG = {
  backlogSize: '64mb',
  disklessSync: 'yes',
  masterPassword: 'labflow-audit-pw',
  replicaMasterAuth: 'labflow-audit-pw',
};

// FIX 2 (Bài 11.2): chạy &gt;= 2 bản sao khi min-replicas-to-write=1, và LUÔN kiểm tra giá trị trả về của WAIT
const SAFETY_CONFIG = {
  minReplicasToWrite: 1,
  minReplicasMaxLag: 1,
  replicaCount: 2,
};
async function criticalWrite(masterCli, key, val, requiredReplicas) {
  await masterCli.set(key, val);
  const acked = await masterCli.call('WAIT', requiredReplicas, 200);
  return { ok: acked &gt;= requiredReplicas, acked };
}

// FIX 3 (Bài 11.3): truyền danh sách Sentinels + tên master, KHÔNG ghim cứng masterPort
function createAppClientForSentinel(_masterPort, sentinelPorts, masterName) {
  return new Redis({
    sentinels: sentinelPorts.map((port) =&gt; ({ host: '127.0.0.1', port })),
    name: masterName,
    maxRetriesPerRequest: 5,
  });
}

// FIX 4 (Bài 11.4): hash tag hẹp theo từng thực thể {room:id} cho cả cặp khoá lẫn khoá rải phòng
function buildRoomPairKeys(roomId) {
  return {
    metaKey: &#96;{room:&#36;{roomId}}:meta&#96;,
    seatsKey: &#96;{room:&#36;{roomId}}:left&#96;,
  };
}
function buildSpreadRoomKey(roomId) {
  return &#96;{room:&#36;{roomId}}:status&#96;;
}

// FIX 5 (Bài 11.5): cây quyết định 4 bước theo RAM đỉnh (65% cho fork), thông lượng ghi, tách cache/queue, HA
function planScalingDecision(w) {
  if (w.mixedEvictionPolicies) return 'Two separate instances (cache vs queue)';
  const capGB = (w.maxSingleMachineRamGB ?? 64) * 0.65;
  if (w.peakDataGB &gt; capGB || w.sustainedWriteOpsPerSec &gt; 60000) return '4 · Redis Cluster';
  if (w.needsAutoFailover) return '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)';
  if (w.needsBackupOffload || w.readHeavy) return '2 · Primary + Replica';
  return '1 · Single instance';
}

// =========================================================================
// BỘ KIỂM TOÁN TỰ ĐỘNG
// =========================================================================
function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((c) =&gt; {
    if (blocked) { c.destroy(); return; }
    const u = net.connect(targetPort, '127.0.0.1');
    sockets.add(c); sockets.add(u);
    c.pipe(u); u.pipe(c);
    const clean = () =&gt; { sockets.delete(c); sockets.delete(u); c.destroy(); u.destroy(); };
    c.on('error', clean); u.on('error', clean); c.on('close', clean); u.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitUp(cli, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    const info = parseInfo(await cli.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return true;
    await sleep(100);
  }
  return false;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return { tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}

let passed = 0;
function report(num, title, ok, detail) {
  if (ok) passed++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] Check &#36;{num} — &#36;{title}: &#36;{detail}&#96;);
}

// --- CHECK 1 ---
{
  const d1 = path.join(TMP, 'c1');
  fs.mkdirSync(&#96;&#36;{d1}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{d1}/r&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d1}/m&#96;, '--requirepass', REPL_CONFIG.masterPassword, '--repl-diskless-sync-delay', '0']);
  const r = await batRedisTam(19135, ['--dir', &#96;&#36;{d1}/r&#96;]);
  const proxy = await startTcpProxy(19146, 19134);
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, password: REPL_CONFIG.masterPassword, maxRetriesPerRequest: 2 });
  const rCli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  try {
    await mCli.config('SET', 'repl-backlog-size', REPL_CONFIG.backlogSize);
    await mCli.config('SET', 'repl-diskless-sync', REPL_CONFIG.disklessSync);
    await rCli.config('SET', 'masterauth', REPL_CONFIG.replicaMasterAuth);
    await rCli.call('REPLICAOF', '127.0.0.1', '19146');
    const up = await waitUp(rCli, 2000);
    let ok = false;
    let detail = 'replica link stuck down (check masterauth)';
    if (up) {
      const sBefore = parseInfo(await mCli.info('stats'));
      proxy.cut();
      await sleep(100);
      const p = mCli.pipeline();
      for (let i = 0; i &lt; 40; i++) p.set(&#96;audit:b:&#36;{i}&#96;, 'y'.repeat(2048));
      await p.exec();
      proxy.restore();
      await sleep(1000);
      await waitUp(rCli, 2000);
      const sAfter = parseInfo(await mCli.info('stats'));
      const fullDelta = Number(sAfter.sync_full) - Number(sBefore.sync_full);
      const partDelta = Number(sAfter.sync_partial_ok) - Number(sBefore.sync_partial_ok);
      const bl = Number((await mCli.config('GET', 'repl-backlog-size'))[1]);
      const dl = (await mCli.config('GET', 'repl-diskless-sync'))[1];
      ok = bl &gt;= 67108864 &amp;&amp; dl === 'yes' &amp;&amp; fullDelta === 0 &amp;&amp; partDelta &gt;= 1;
      detail = &#96;backlog=&#36;{bl} diskless=&#36;{dl} fullDelta=&#36;{fullDelta} partialDelta=&#36;{partDelta}&#96;;
    }
    report(1, 'Replication auth, backlog &amp; partial resync (11.1)', ok, detail);
  } finally {
    mCli.disconnect(); rCli.disconnect();
    await proxy.close();
    await Promise.all([m.tat(), r.tat()]);
  }
}

// --- CHECK 2 ---
{
  const d2 = path.join(TMP, 'c2');
  fs.mkdirSync(&#96;&#36;{d2}/m&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d2}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const reps = [];
  const rClis = [];
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
  try {
    for (let i = 0; i &lt; SAFETY_CONFIG.replicaCount; i++) {
      const p = 19135 + i;
      fs.mkdirSync(&#96;&#36;{d2}/r&#36;{i}&#96;, { recursive: true });
      reps.push(await batRedisTam(p, ['--dir', &#96;&#36;{d2}/r&#36;{i}&#96;]));
      const c = new Redis({ host: '127.0.0.1', port: p, maxRetriesPerRequest: 2 });
      rClis.push(c);
      await c.call('REPLICAOF', '127.0.0.1', '19134');
      await waitUp(c, 3000);
    }
    await mCli.config('SET', 'min-replicas-to-write', String(SAFETY_CONFIG.minReplicasToWrite));
    await mCli.config('SET', 'min-replicas-max-lag', String(SAFETY_CONFIG.minReplicasMaxLag));
    const impossibleWait = await criticalWrite(mCli, 'audit:w1', 'v1', 5);
    rClis[0].disconnect();
    await reps[0].tat();
    await sleep(1600);
    let writeAfterLoss = 'OK';
    try {
      await mCli.set('audit:w2', 'still-alive');
    } catch (e) {
      writeAfterLoss = e.message;
    }
    const ok = SAFETY_CONFIG.replicaCount &gt;= 2 &amp;&amp; impossibleWait.ok === false &amp;&amp; writeAfterLoss === 'OK';
    report(2, 'min-replicas-to-write resilience &amp; WAIT check (11.2)', ok, &#96;replicas=&#36;{SAFETY_CONFIG.replicaCount} wait(5).ok=&#36;{impossibleWait.ok} writeAfter1Loss="&#36;{writeAfterLoss}"&#96;);
  } finally {
    mCli.disconnect();
    for (const c of rClis) c.disconnect();
    await Promise.all([m.tat(), ...reps.map((x) =&gt; x.tat())]);
  }
}

// --- CHECK 3 ---
{
  const sDir = path.join(TMP, 'sent');
  fs.mkdirSync(&#96;&#36;{sDir}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r1&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r2&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{sDir}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const r1 = await batRedisTam(19135, ['--dir', &#96;&#36;{sDir}/r1&#96;]);
  const r2 = await batRedisTam(19136, ['--dir', &#96;&#36;{sDir}/r2&#96;]);
  const r1Cli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  const r2Cli = new Redis({ host: '127.0.0.1', port: 19136, maxRetriesPerRequest: 2 });
  const sPorts = [19137, 19138, 19139];
  const sProcs = [];
  let s1Cli = null;
  let appCli = null;
  try {
    await r1Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await r2Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await Promise.all([waitUp(r1Cli), waitUp(r2Cli)]);
    for (let i = 0; i &lt; sPorts.length; i++) {
      const cp = path.join(sDir, &#96;s-&#36;{i}.conf&#96;);
      fs.writeFileSync(cp, &#96;port &#36;{sPorts[i]}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{sDir}&#92;nsentinel monitor audit-master 127.0.0.1 19134 2&#92;nsentinel down-after-milliseconds audit-master 2000&#92;nsentinel failover-timeout audit-master 15000&#92;nsentinel parallel-syncs audit-master 1&#92;n&#96;);
      sProcs.push(await startSentinel(sPorts[i], cp));
    }
    s1Cli = new Redis({ host: '127.0.0.1', port: 19137, maxRetriesPerRequest: 2 });
    const end = Date.now() + 7000;
    while (Date.now() &lt; end) {
      const arr = await s1Cli.call('SENTINEL', 'master', 'audit-master');
      const obj = Object.fromEntries(Array.from({ length: arr.length / 2 }, (_, i) =&gt; [arr[i * 2], arr[i * 2 + 1]]));
      if (Number(obj['num-slaves']) &gt;= 2 &amp;&amp; Number(obj['num-other-sentinels']) &gt;= 2) break;
      await sleep(200);
    }
    appCli = createAppClientForSentinel(19134, sPorts, 'audit-master');
    await appCli.set('audit:s:before', 'ok');
    await s1Cli.call('SENTINEL', 'failover', 'audit-master');
    const oldMasterCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
    const foEnd = Date.now() + 12000;
    let newPort = '19134';
    while (Date.now() &lt; foEnd) {
      const addr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'audit-master');
      const oldInfo = await oldMasterCli.info('replication');
      if (addr[1] !== '19134' &amp;&amp; oldInfo.includes('role:slave')) { newPort = addr[1]; break; }
      await sleep(250);
    }
    oldMasterCli.disconnect();
    await sleep(600);
    let afterRes = 'OK';
    try {
      await appCli.set('audit:s:after', 'ok-new-master');
    } catch (e) {
      afterRes = e.message;
    }
    const ok = newPort !== '19134' &amp;&amp; afterRes === 'OK';
    report(3, 'Sentinel-aware client survives failover (11.3)', ok, &#96;newMaster=:&#36;{newPort} appWrite="&#36;{afterRes}"&#96;);
  } finally {
    if (appCli) appCli.disconnect();
    if (s1Cli) s1Cli.disconnect();
    r1Cli.disconnect(); r2Cli.disconnect();
    await Promise.all(sProcs.map((x) =&gt; x.tat()));
    await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  }
}

// --- CHECK 4 ---
{
  const cDir = path.join(TMP, 'clu');
  fs.mkdirSync(cDir, { recursive: true });
  const cPorts = [19140, 19141, 19142];
  const cBus = [19143, 19144, 19145];
  const cNodes = [];
  let cCli = null;
  try {
    for (let i = 0; i &lt; 3; i++) {
      const d = path.join(cDir, &#96;n-&#36;{cPorts[i]}&#96;);
      fs.mkdirSync(d, { recursive: true });
      cNodes.push(await batRedisTam(cPorts[i], [
        '--dir', d,
        '--cluster-enabled', 'yes',
        '--cluster-port', String(cBus[i]),
        '--cluster-config-file', &#96;nodes-&#36;{cPorts[i]}.conf&#96;,
        '--cluster-node-timeout', '3000',
      ]));
    }
    execFileSync('redis-cli', ['--cluster', 'create', ...cPorts.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;), '--cluster-replicas', '0', '--cluster-yes'], { encoding: 'utf8' });
    await sleep(500);
    cCli = new Redis.Cluster(cPorts.map((p) =&gt; ({ host: '127.0.0.1', port: p })));
    const { metaKey, seatsKey } = buildRoomPairKeys('a101');
    let msetStatus = 'OK';
    try {
      await cCli.mset(metaKey, 'Lab A101', seatsKey, '12');
    } catch (e) {
      msetStatus = e.message;
    }
    for (let i = 1; i &lt;= 60; i++) {
      await cCli.set(buildSpreadRoomKey(&#96;r&#36;{String(i).padStart(3, '0')}&#96;), 'open');
    }
    const sizes = [];
    for (const mn of cCli.nodes('master')) sizes.push(await mn.dbsize());
    const spreadOk = sizes.every((n) =&gt; n &gt;= 10);
    const ok = msetStatus === 'OK' &amp;&amp; spreadOk;
    report(4, 'Cluster entity hash tags &amp; even distribution (11.4)', ok, &#96;MSET="&#36;{msetStatus}" shardSizes=[&#36;{sizes.join(',')}]&#96;);
  } finally {
    if (cCli) cCli.disconnect();
    await Promise.all(cNodes.map((n) =&gt; n.tat()));
  }
}

// --- CHECK 5 ---
{
  const suite = [
    { w: { peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true }, expect: '2 · Primary + Replica' },
    { w: { peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true }, expect: '3 · Sentinel' },
    { w: { peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true }, expect: 'Two separate instances' },
    { w: { peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 }, expect: '4 · Redis Cluster' },
  ];
  const hits = suite.filter((t) =&gt; String(planScalingDecision(t.w)).startsWith(t.expect)).length;
  const ok = hits === suite.length;
  report(5, 'Honest capacity &amp; architecture decisions (11.5)', ok, &#96;matched=&#36;{hits}/&#36;{suite.length}&#96;);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/5 passed&#96;);</code></pre>
<p>Captured output:</p>
<div class="out">[PASS] Check 1 — Replication auth, backlog &amp; partial resync (11.1): backlog=67108864 diskless=yes fullDelta=0 partialDelta=1
[PASS] Check 2 — min-replicas-to-write resilience &amp; WAIT check (11.2): replicas=2 wait(5).ok=false writeAfter1Loss="OK"
[PASS] Check 3 — Sentinel-aware client survives failover (11.3): newMaster=:19136 appWrite="OK"
[PASS] Check 4 — Cluster entity hash tags &amp; even distribution (11.4): MSET="OK" shardSizes=[21,21,20]
[PASS] Check 5 — Honest capacity &amp; architecture decisions (11.5): matched=4/4

AUDIT RESULT: 5/5 passed</div>
<p><strong>Why each of the 5 fixes matters:</strong> (1) <code>64mb</code> backlog + diskless sync + matching <code>masterauth</code> keeps replicas authenticated and in partial resync; (2) pairing <code>min-replicas-to-write 1</code> with 2 replicas plus inspecting <code>WAIT</code>'s count avoids both self-inflicted <code>NOREPLICAS</code> outages and silent write-safety lies; (3) passing Sentinel endpoints + master name eliminates post-failover <code>READONLY</code> outages; (4) entity-scoped <code>{room:id}</code> tags cure <code>CROSSSLOT</code> without creating a <code>{global}</code> hot shard; and (5) applying the honest 4-step decision tree reserves Cluster strictly for workloads whose measured RAM or sustained writes exceed one host.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Real primary crash failover (not manual <code>SENTINEL failover</code>):</strong> Extend <code>03-sentinel-fixed.mjs</code> to abruptly kill the primary process (<code>m.tat()</code>) while a loop writes a booking key every 100 ms through <code>sentinelApp</code>. Measure the exact outage window in milliseconds from the first failed write to the first successful write on the promoted primary, and count how many writes were retried vs lost. <strong>Done when:</strong> your script prints total failover downtime, failed/lost write count, and confirms <code>sentinelApp</code> resumes writing automatically once <code>down-after-milliseconds</code> triggers <code>ODOWN</code>.</li>
  <li><strong>Live Cluster shard failover &amp; slot rebalance:</strong> Extend <code>04-cluster-fixed.mjs</code> to kill one of the three primaries (<code>19121</code>), wait for its replica to auto-promote via cluster gossip without Sentinel, and confirm <code>{room:a101}:meta</code> remains readable and writable. Then boot a 7th empty primary and run <code>redis-cli --cluster add-node</code> + <code>--cluster rebalance --cluster-use-empty-masters</code> to watch slots migrate across four primaries. <strong>Done when:</strong> <code>redis-cli --cluster check</code> reports <code>[OK] All 16384 slots covered.</code> across 4 primaries after migration.</li>
  <li><strong>Cluster-compatible single-node coding standard for LabFlow:</strong> Audit every key pattern you designed in Labs 1–10 and write a <code>keySchema.mjs</code> module for LabFlow that uses DB 0 only, applies entity hash tags only where multi-key Lua/<code>MGET</code> is required, and avoids global <code>KEYS</code>/<code>SCAN</code> on hot paths — ready for single-node today and zero-rewrite migration to Cluster years later if a measured trigger (e.g., <code>used_memory_peak &gt; 60%</code> of max host RAM) is crossed. <strong>Done when:</strong> running your LabFlow key helpers against the Task 4 6-node Cluster produces zero <code>CROSSSLOT</code> errors and balanced shard distribution.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>At product and outsourcing companies (including OJT/fresher backend roles at FPT Software), you will rarely build Redis Cluster from scratch on day one — instead, you will be asked to <strong>review a scaling proposal</strong> ("Redis is slow, should we move to Cluster?"), <strong>configure Sentinel clients in Node.js/Spring Boot</strong>, <strong>debug why a replica keeps full-resyncing or serving stale reads</strong>, or <strong>design Cluster-safe keys</strong> for multi-key Lua scripts. These three interview questions show up repeatedly:</p>
<ol>
  <li><strong>"If we add a Redis replica, can an already-acknowledged write still be lost? Does <code>WAIT</code> make replication synchronous?"</strong><br>
  <em>Model answer:</em> Yes — Redis replication is asynchronous, so the primary replies <code>+OK</code> before forwarding to replicas; if the primary crashes in that window and a replica is promoted, that write vanishes silently. <code>WAIT</code> narrows the window by blocking until <em>N</em> replicas acknowledge the offset (or timeout), and <code>WAITAOF</code> waits for AOF fsync too, but neither is true synchronous replication because the write already ran before <code>WAIT</code> and the return count must be checked by application code.</li>
  <li><strong>"Explain the difference between Sentinel <code>quorum</code> and <code>majority</code>. Why did our app go down even though Sentinel logged a successful failover?"</strong><br>
  <em>Model answer:</em> <code>quorum</code> is how many Sentinels must agree the primary is unreachable (<code>ODOWN</code>); <code>majority</code> (e.g., 2 of 3 or 3 of 5) is how many Sentinels must authorize a leader to actually perform the failover — so <code>quorum 1</code> on 3 Sentinels still cannot fail over if only 1 Sentinel is alive. The app went down because clients were configured with the old primary's static IP instead of querying Sentinel as a configuration provider (or going through a Sentinel-aware proxy).</li>
  <li><strong>"Our Redis has 4 GB of data, runs at 15,000 ops/sec, and p99 latency spiked. Should we migrate to a 6-node Redis Cluster?"</strong><br>
  <em>Model answer:</em> No — one Redis core handles ~100k+ ops/sec unpipelined (~1M pipelined) and 4 GB easily fits on an 8 GB host (keeping peak usage within 60–70% RAM for fork headroom). Latency spikes at 15k ops/sec are almost always an <code>O(N)</code> command (like <code>KEYS</code> or huge <code>HGETALL</code>), fork stalls, or missing TTLs — Cluster would give you six nodes that still stall while permanently adding <code>CROSSSLOT</code>, hash tags, DB-0-only, and per-node <code>SCAN</code> complexity. Measure first (<code>SLOWLOG</code>, <code>MEMORY USAGE</code>, <code>redis-benchmark</code>), fix cheap wins, and use Sentinel if you only need automatic failover.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Replication backlog</span><span class="v">Fixed-size ring buffer (<code>repl-backlog-size</code>, default 1 MB) holding recent writes so a reconnecting replica can do a cheap partial resync instead of a full fork + RDB transfer.</span></div>
  <div class="kv"><span class="k">WAIT / WAITAOF</span><span class="v">Commands that block until <em>N</em> replicas confirm the write offset (or AOF fsync); they narrow the async loss window and return an integer count that caller code must inspect.</span></div>
  <div class="kv"><span class="k">min-replicas-to-write</span><span class="v">CAP configuration switch that rejects primary writes with <code>NOREPLICAS</code> when fewer than <em>N</em> replicas pinged within <code>min-replicas-max-lag</code> seconds; requires &ge;2 replicas to avoid self-inflicted outages.</span></div>
  <div class="kv"><span class="k">Quorum vs Majority</span><span class="v">Two distinct Sentinel numbers: <code>quorum</code> declares <code>ODOWN</code>, while <code>majority</code> of all Sentinels must authorize the leader to execute failover (2/3 or 3/5).</span></div>
  <div class="kv"><span class="k">Configuration provider</span><span class="v">Sentinel's crucial fourth job: clients ask Sentinel for the current primary and subscribe to <code>+switch-master</code> instead of pinning a static IP.</span></div>
  <div class="kv"><span class="k">Hash slot &amp; Hash tag</span><span class="v">Cluster maps every key to one of 16,384 slots via <code>CRC16(key) % 16384</code>; placing <code>{entity}</code> in a key forces related keys into the same slot to satisfy multi-key commands without <code>CROSSSLOT</code>.</span></div>
  <div class="kv"><span class="k">MOVED / ASK</span><span class="v">Cluster redirect replies telling clients which node owns a slot (<code>MOVED</code> = permanent map refresh; <code>ASK</code> = one-time redirect during live slot migration).</span></div>
  <div class="kv"><span class="k">Capacity planning (60–70% fork rule)</span><span class="v">Sizing host RAM from measured peak bytes per item &times; peak count so peak usage stays at 60–70% of host RAM, leaving room for <code>fork</code> copy-on-write and replication buffers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Replication is cheap to start (<code>REPLICAOF</code>), but its first full sync forks like <code>BGSAVE</code> — size <code>repl-backlog-size</code> (&ge;64 MB), enable diskless sync, set <code>masterauth</code>, and watch <code>sync_full</code> vs <code>sync_partial_ok</code>.</li>
  <li>Replication is asynchronous and is NOT high availability: always check <code>WAIT</code>/<code>WAITAOF</code> return values, pair <code>min-replicas-to-write 1</code> with &ge;2 replicas, and pin read-your-own-writes to the primary.</li>
  <li>Sentinel requires at least three nodes (for <code>majority = 2</code>), a writable <code>sentinel.conf</code> that deploy scripts never overwrite, Sentinel-aware clients, and rehearsed <code>SENTINEL failover</code> drills.</li>
  <li>Redis Cluster scales RAM and write throughput beyond one host via 16,384 slots (inspected with <code>CLUSTER SHARDS</code>), at the permanent price of <code>CROSSSLOT</code>, entity-scoped hash tags <code>{...}</code>, DB 0 only, Sharded Pub/Sub, and per-node <code>SCAN</code>.</li>
  <li>Always benchmark one host alongside <code>instantaneous_ops_per_sec</code> and <code>used_memory_peak_human</code>, shrink RAM first (TTL, compact <code>listpack</code> hashes, Stream <code>MAXLEN</code>) — and separate cache from queue onto two simple instances instead of forcing them into one Cluster.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Command Reference</span><span class="lc-sub">Reference for REPLICAOF, WAIT, WAITAOF, SENTINEL subcommands, CLUSTER SHARDS, SPUBLISH/SSUBSCRIBE, and MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">ioredis — Sentinel &amp; Cluster Guide for Node.js</span><span class="lc-sub">Official Node.js client docs covering Sentinel auto-discovery, Redis.Cluster seed nodes, and Sharded Pub/Sub support.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types &amp; Memory Efficiency</span><span class="lc-sub">Review compact encodings (listpack hashes, trimmed Streams) to shrink working sets before ever considering Cluster.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Lab thực hành · Nhân bản, Sentinel, Cluster và tính dung lượng</span>
<h2>Mở rộng Redis cho LabFlow một cách thành thật: nhân bản, Sentinel chuyển đổi tự động, 16.384 ô Cluster và phép tính dung lượng</h2>
<p class="lead">Tự tay chạy sáu bài thực chiến mở rộng trên Redis, Sentinel, Cluster và ioredis thật: giữ bản sao luôn đồng bộ một phần bằng <code>repl-backlog-size</code> và nhân bản dây chuyền, tái hiện mất lượt ghi bất đồng bộ cùng kiểm tra <code>WAIT</code>/<code>WAITAOF</code>/<code>min-replicas-to-write</code>, diễn tập <code>SENTINEL failover</code> trên cụm 3 Sentinel thật với client tự chuyển mạch, dựng cụm Redis Cluster 6 nút chữa lỗi <code>MOVED</code>/<code>CROSSSLOT</code> bằng nhãn băm theo thực thể, đo <code>redis-benchmark</code> và thu hồi hơn 50% RAM tập dữ liệu trước khi chia mảnh, rồi vá 5 lỗi mở rộng ẩn trước đợt cao điểm.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> tới <a href="/courses/redis/learn?lessonSlug=rd-lab-10">Lab 10</a>, hệ thống <strong>LabFlow</strong> (đề tài đồ án SWP391 quản lý đặt phòng lab, mượn thiết bị và thu dữ liệu cảm biến IoT) đã vượt qua kỳ kiểm toán bảo mật Chương 10 và đang chạy ổn định trên một VPS 6 GB RAM sau Cloudflare và nginx qua Docker Compose — đúng kiến trúc production thật của <code>cuongthai.com</code>. Tuần tới trường mở đợt đăng ký phòng lab và bảo vệ đồ án cao điểm. Nhớ lại hai bài học xương máu từ nhật ký vận hành thật của <code>cuongthai.com</code>: chạy tác vụ nặng RAM chung trên cùng VPS 6 GB từng bị hệ điều hành giết tiến trình vì hết bộ nhớ (<code>Exited 137</code>), và hai lần deploy đua nhau ngày 03/07/2026 và 06/07/2026 cho thấy kịch bản tự động rất dễ ghi đè trạng thái đang sống nếu không giữ kỷ luật. Trước tuần cao điểm, tech lead giao cho bạn sáu phiếu việc (ticket) về khả năng mở rộng và sẵn sàng cao (high availability):</p>
<ul>
  <li><strong>Backup làm khựng máy chính &amp; bản sao liên tục đồng bộ lại từ đầu:</strong> Chạy <code>BGSAVE</code> ngay trên bản chính (primary) gây vọt bộ nhớ sao-chép-khi-ghi (copy-on-write) trên VPS 6 GB (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Bài 9.3</a>). Đội cần gắn một bản sao (replica) để dời việc sao lưu sang đó và thêm một bản sao dây chuyền (cascading replica) phục vụ dashboard chỉ đọc — nhưng mỗi lần mạng chớp vài giây là bản sao lại rơi vào <code>FULLRESYNC</code> tốn kém vì <code>repl-backlog-size</code> quá nhỏ, còn một bản sao khác quên đặt <code>masterauth</code> (<a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Bài 11.1</a>).</li>
  <li><strong>Ngộ nhận về nhân bản trần (plain replication):</strong> Một đồng nghiệp tin rằng "chỉ cần gắn một bản sao là đơn mượn thiết bị không bao giờ mất và hệ thống đã tự động chuyển đổi (failover) được". Bạn phải chứng minh tận mắt: lượt ghi đã trả <code>+OK</code> vẫn mất trắng khi chuyển đổi bất đồng bộ, <code>WAIT</code> trả về một con số chứ không ném lỗi, đặt <code>min-replicas-to-write 1</code> khi chỉ có <em>đúng một</em> bản sao sẽ biến việc mất bản sao thành mất quyền ghi (<code>NOREPLICAS</code>), và đọc từ bản sao vừa dính dữ liệu ôi (stale data) vừa có <code>DBSIZE</code> lệch khỏi bản chính (<a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Bài 11.2</a>).</li>
  <li><strong>Hoảng loạn chuyển đổi thủ công lúc 3 giờ sáng:</strong> Nhân bản trần không bao giờ tự thăng cấp bản sao hay báo cho Express API biết địa chỉ bản chính mới. Bạn phải dựng cụm 3 tiến trình Sentinel thật, kiểm <code>SENTINEL ckquorum</code>, chứng minh sự khác nhau giữa <strong>quorum (túc số tuyên chết khách quan)</strong> và <strong>majority (đa số cho phép chuyển đổi)</strong>, diễn tập <code>SENTINEL failover</code> kèm bắt sự kiện <code>+switch-master</code>, và chứng minh client ghim cứng IP chết với lỗi <code>READONLY</code> trong khi client <code>ioredis</code> hiểu Sentinel tự chuyển mạch (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Bài 11.3</a>).</li>
  <li><strong>Đề xuất nóng vội "chuyển hết lên Cluster":</strong> Một thành viên khác đề nghị lên Redis Cluster 6 nút mà chưa thử xem mã hiện tại hỏng ở đâu. Bạn phải dựng một cụm Cluster 6 nút thật (3 bản chính + 3 bản sao), tự tay kích hoạt lỗi <code>MOVED</code>, <code>CROSSSLOT</code>, lỗi cấm <code>SELECT 1</code> và thảm hoạ nhãn băm quá rộng <code>{labflow}</code> dồn hết khoá vào một nút — rồi đọc <code>CLUSTER SHARDS</code>, sửa lệnh nhiều khoá bằng nhãn băm theo thực thể (<code>{room:a101}</code>), xác minh khoá rải đều, và thử Sharded Pub/Sub (Pub/Sub chia mảnh) của Redis 7.0+ (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Bài 11.4</a>).</li>
  <li><strong>Đo bằng số trước khi mua sáu máy chủ:</strong> Tech lead yêu cầu con số thật thay vì cảm giác: đo thông lượng một máy Redis bằng <code>redis-benchmark</code> (không pipeline so với <code>-P 16</code> có pipeline), đối chiếu với <code>instantaneous_ops_per_sec</code> (<code>INFO stats</code>) và <code>used_memory_peak_human</code> (<code>INFO memory</code>), đo <code>MEMORY USAGE</code> thật, áp dụng ba cách thu nhỏ rẻ tiền (đặt TTL, nén hash <code>listpack</code>, cắt <code>XTRIM MAXLEN</code> cho stream) để đòi lại hơn nửa RAM tập dữ liệu, tính cỡ máy ở mức đỉnh theo luật 60–70% RAM chừa chỗ cho <code>fork</code>, rồi chọn kiến trúc thành thật trong năm lựa chọn (<a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">Bài 11.5</a>).</li>
  <li><strong>Kiểm toán mở rộng trước đợt cao điểm:</strong> Có năm lỗi ẩn Chương 11 đang nằm trong kịch bản triển khai của LabFlow — không lỗi nào báo sai cú pháp lúc khởi động, nhưng cả năm đều vỡ khi sự cố xảy ra. Chẩn đoán và vá sạch từ <code>0/5 passed</code> lên <code>5/5 passed</code>.</li>
</ul>

<div class="note-ct">
  <p><strong>Liên tưởng đời thường cho Chương 11:</strong> Hãy tưởng tượng Redis của LabFlow là <strong>quầy cho mượn thiết bị phòng lab ở trường</strong>. <strong>Nhân bản (replication)</strong> giống như có một bạn trợ lý ngồi ngay bên cạnh thủ thư chính để chép lại mọi phiếu mượn sang cuốn sổ thứ hai: thủ thư chính đóng dấu "Xong!" (<code>+OK</code>) trả phiếu cho sinh viên ngay lập tức rồi vài phần nghìn giây sau mới đưa tờ giấy than cho trợ lý chép — cực nhanh, nhưng nếu bàn chính đột ngột sập trước khi tờ giấy than kịp sang bàn bên cạnh, phiếu mượn đó biến mất không dấu vết. <strong>Bộ đệm vòng nhân bản (replication backlog)</strong> là cái khay đựng các tờ giấy than mới nhất: trợ lý ra ngoài mười giây quay lại chỉ cần chép nốt mấy tờ trong khay (đồng bộ một phần — partial resync); nếu khay quá bé bị đè mất tờ cũ, trợ lý phải đi photocopy lại cả cuốn sổ từ trang 1 (<code>FULLRESYNC</code>). <strong>Sentinel</strong> là <strong>tổ ba trọng tài</strong> ngồi canh các bàn: <code>quorum</code> là số trọng tài giơ cờ đồng ý bàn chính mất liên lạc (<code>ODOWN</code>), còn <code>majority</code> (đa số 2/3) là số trọng tài phải bỏ phiếu bầu trưởng tổ ra quyết định phong bàn phụ thành bàn chính mới và đọc loa thông báo số phòng mới (<code>+switch-master</code>) — loa phát to mấy cũng vô ích nếu sinh viên không chịu nghe loa mà cứ chạy thẳng về căn phòng cũ đã khoá cửa! Còn <strong>Cluster</strong> chia thư viện thành <strong>16.384 tủ đồ đánh số</strong> đặt rải ra nhiều phòng: chứa được nhiều sách hơn gấp bội, nhưng bạn không thể với một tay lấy cùng lúc hai cuốn ở hai phòng khác nhau (<code>CROSSSLOT</code>), trừ khi dán chung nhãn tủ cho những thứ đi cùng nhau (<code>{room:a101}</code>).</p>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mức 1 · Một máy đơn lẻ</span><span class="lz-v">~100k+ lệnh/giây không pipeline, ~1 triệu lệnh/giây có pipeline; không tốn công vận hành; mặc định tốt nhất khi dữ liệu vừa RAM (chừa 60–70% cho fork) và chịu được vài phút khôi phục</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 2 · Bản chính + Bản sao</span><span class="lz-v"><code>REPLICAOF</code> + <code>masterauth</code> + <code>repl-backlog-size 64mb</code> + đồng bộ không qua đĩa + dây chuyền; dời <code>BGSAVE</code> và việc chỉ đọc khỏi bản chính, nhưng bất đồng bộ (phải kiểm <code>WAIT</code>/<code>WAITAOF</code>) và KHÔNG tự chuyển đổi</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 3 · Sentinel (Sẵn sàng cao)</span><span class="lz-v">3 Sentinel trên 3 máy + 1 bản chính + 2 bản sao; phân biệt rõ <code>quorum</code> (ODOWN) với <code>majority</code> (cho phép chuyển đổi); làm nơi cung cấp cấu hình để client hiểu Sentinel bám theo <code>+switch-master</code></span></div>
  <div class="lz-layer"><span class="lz-k">Mức 4 · Redis Cluster</span><span class="lz-v">16.384 ô CRC16 trải trên &ge;3 bản chính + 3 bản sao; giải bài toán RAM lớn hơn 1 máy hoặc lượt ghi vượt 1 nhân; cái giá vĩnh viễn vào mã: <code>MOVED</code>/<code>ASK</code>, <code>CROSSSLOT</code>, nhãn băm <code>{...}</code>, chỉ DB 0, <code>SCAN</code> từng nút</span></div>
</div>

<p><strong>Thời lượng dự kiến:</strong> 90–120 phút. Lab này luyện trọn vẹn cả năm bài của Chương 11: <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">11.1 Nhân bản: bản sao đuổi kịp và bám theo ra sao</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">11.2 Nhân bản cho bạn cái gì, và không cho cái gì</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">11.3 Sentinel: tự động chuyển đổi</a>, <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">11.4 Cluster: 16384 ô và cái giá của chúng</a>, và <a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">11.5 Chọn kiến trúc, một cách thành thật</a> (xem thêm <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4 hai bản API dùng chung một Redis</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-1-redis-co-ban">Node.js 12.1 thời gian trôi đi đâu và pipeline</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 cache-aside và bẫy nạp lại đồ ôi</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3 chọn đúng cấu trúc dữ liệu đáng giá 254 lần RAM</a>; quy trình chẩn đoán sự cố và giám sát sẽ học ở <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Chương 12</a>).</p>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li><strong>Tôi dựng và tinh chỉnh được nhân bản chịu lỗi tốt:</strong> gắn bản sao có xác thực (<code>REPLICAOF</code> + <code>masterauth</code>), dựng dây chuyền (<code>master &rarr; replica1 &rarr; replica2</code>), chọn cỡ <code>repl-backlog-size</code> để lần đứt mạng ngắn giữ được đồng bộ một phần (<code>sync_partial_ok</code> tăng, <code>sync_full</code> không tăng), và thăng cấp bản sao gọn gàng bằng <code>REPLICAOF NO ONE</code>.</li>
  <li><strong>Tôi xử lý được đúng các giới hạn của nhân bản trong mã ứng dụng:</strong> tái hiện lượt ghi đã <code>+OK</code> rồi mất, kiểm giá trị trả về của <code>WAIT</code> (tuyệt đối không dùng <code>timeout=0</code>) và <code>WAITAOF</code>, luôn chạy ít nhất 2 bản sao khi bật <code>min-replicas-to-write 1</code>, bật/tắt <code>replica-serve-stale-data</code>, giải thích lệch <code>DBSIZE</code> do khoá hết hạn, và ghim lượt đọc-thấy-cái-mình-vừa-ghi (read-your-own-writes) vào bản chính.</li>
  <li><strong>Tôi dựng và diễn tập được cụm 3 Sentinel sẵn sàng cao:</strong> cấu hình 3 Sentinel với <code>quorum=2</code> và <code>parallel-syncs=1</code>, kiểm <code>SENTINEL ckquorum</code>, chứng minh cả toán học lẫn thực nghiệm vì sao <code>quorum=1</code> vẫn không thể chuyển đổi khi chỉ còn 1/3 Sentinel sống, diễn tập <code>SENTINEL failover</code> cùng <code>+switch-master</code>, và kiểm chứng <code>ioredis</code> hiểu Sentinel tự sống sót trong khi client ghim cứng IP dính <code>READONLY</code>.</li>
  <li><strong>Tôi dựng và lập trình an toàn trên Redis Cluster 6 nút:</strong> đọc <code>CLUSTER INFO</code>, <code>CLUSTER SHARDS</code> (Redis 7.0+), và <code>CLUSTER KEYSLOT</code>; kết nối <code>Redis.Cluster</code> với nhiều nút mồi (seed nodes); chữa lỗi <code>CROSSSLOT</code> cho <code>MSET</code>/<code>MGET</code>/<code>SINTER</code>/Lua bằng nhãn băm theo thực thể (<code>{room:a101}</code>) mà không tạo nhãn dồn tải như <code>{labflow}</code>; kiểm cụm bằng <code>redis-cli --cluster check</code>; và dùng Sharded Pub/Sub của Redis 7.0+.</li>
  <li><strong>Tôi tính được dung lượng và chọn kiến trúc dựa trên số đo thật:</strong> đo thông lượng một máy bằng <code>redis-benchmark</code> cùng <code>instantaneous_ops_per_sec</code> (<code>INFO stats</code>) và <code>used_memory_peak_human</code> (<code>INFO memory</code>), thu hồi &gt;50% RAM tập dữ liệu bằng ba cách chữa rẻ (TTL, hash <code>listpack</code>, <code>XTRIM MAXLEN</code>) trước khi chia mảnh, tính cỡ RAM máy ở mức đỉnh theo luật 60–70% chừa chỗ cho <code>fork</code>, và chọn đúng kiến trúc trong 5 lựa chọn (kể cả tách cache và hàng đợi ra 2 máy riêng).</li>
</ul>

<div class="callout ok">
  <p><strong>Đạt khi (cả lab):</strong></p>
  <ul>
    <li>Cả năm script lỗi (<code>*-buggy.mjs</code>) tái hiện đủ các lỗi Chương 11 (<code>READONLY</code> + <code>sync_full</code> +1 + kẹt <code>down</code>; mất lượt ghi đã xác nhận + bỏ qua giá trị <code>WAIT</code> + sập ghi <code>NOREPLICAS</code> + đọc ôi &amp; lệch <code>DBSIZE</code>; client ghim cứng dính <code>READONLY</code> + <code>NOQUORUM</code> dù đặt <code>quorum=1</code>; <code>MOVED</code> + <code>CROSSSLOT</code> + lỗi <code>SELECT 1</code> + dồn mảnh <code>[91, 1, 1]</code>; dữ liệu phình <code>expires=0</code> + đề xuất Cluster sớm) và bản khởi đầu Nhiệm vụ 6 in <code>AUDIT RESULT: 0/5 passed</code>.</li>
    <li>Cả sáu script đã sửa đạt mọi bất biến (<code>sync_full_delta=0</code> &amp; <code>sync_partial_ok_delta=1</code>; kiểm <code>WAIT</code> + <code>WAITAOF local=1, replicas=1</code> + sống sót khi mất 1/2 bản sao + <code>MASTERDOWN</code>; failover Sentinel tự chuyển mạch + <code>sentinel.conf</code> tự viết lại + bảng quorum/đa số; <code>cluster_state=ok</code> + <code>CLUSTER SHARDS</code> + <code>sameSlot=true</code> + rải đều 3 bản chính + Sharded Pub/Sub; tiết kiệm &gt;50% RAM tập dữ liệu + tính cỡ đỉnh + 4/4 quyết định kiến trúc đúng; và <code>AUDIT RESULT: 5/5 passed</code>).</li>
  </ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ (chạy thẳng tệp <code>.mjs</code>; nếu bạn chạy tệp <code>.ts</code> trên bản Node 22 cũ hơn 22.18 thì thêm cờ <code>--experimental-strip-types</code>), đã cài <code>ioredis</code>, và Redis 7.4+ có sẵn <code>redis-server</code>, <code>redis-cli</code>, <code>redis-sentinel</code>, <code>redis-benchmark</code> trên <code>PATH</code>. Mọi output thật trong bài được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — số phép/giây benchmark, mili-giây chuyển đổi, cổng bản sao được bầu và số byte chính xác trên máy bạn sẽ khác.</p>
<p><strong>Lưu ý cổng và cô lập dữ liệu:</strong> Mỗi script tự bật các tiến trình Redis/Sentinel/Cluster tạm trên <code>127.0.0.1</code> trong dải cổng riêng <code>19101–19146</code> (kể cả cổng bus của Cluster qua cờ <code>--cluster-port</code>) cùng thư mục <code>--dir</code> tạm dưới <code>chay/rd-lab-11/.tmp-*</code> và tự tắt + xoá sạch trong khối <code>finally</code> (nên bản sao không để lại tệp <code>dump.rdb</code> rác ở thư mục gốc và không đụng vào Redis cổng <code>6379</code> của bạn). Khi tự luyện gõ lệnh <code>redis-cli</code> trực tiếp vào Redis mặc định cổng <code>6379</code> trên máy bạn, chỉ cần bỏ <code>-p &lt;cổng&gt;</code>.</p>

<pre><code class="language-bash"># 1. Kiểm tra đủ 4 công cụ Redis và phiên bản Node trước khi bắt đầu
redis-server --version
redis-cli --version
redis-sentinel --version
redis-benchmark --version
node -v

# 2. Khởi tạo thư mục làm việc Node ESM độc lập và cài ioredis
mkdir -p lab-redis-ch11/cong-cu lab-redis-ch11/chay/rd-lab-11/khoi-dau &amp;&amp; cd lab-redis-ch11
npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm install ioredis</code></pre>

<p><strong>Cây thư mục làm việc</strong> (toàn bộ 12 tệp khởi đầu được in đầy đủ ngay trong bài — lưu <code>cong-cu/redis-tam.mjs</code> trước, rồi lưu cặp tệp của từng nhiệm vụ vào <code>chay/rd-lab-11/khoi-dau/</code>):</p>
<pre><code class="language-text">lab-redis-ch11/
├── package.json                          # "type": "module", phụ thuộc: "ioredis"
├── cong-cu/
│   └── redis-tam.mjs                     # Tiện ích dùng chung: batRedisTam(port, extraArgs) -&gt; { port, tat() }
└── chay/rd-lab-11/khoi-dau/              # Thư mục bạn làm việc (demo lỗi + khung TODO)
    ├── 01-replication-buggy.mjs          # Tái hiện READONLY, backlog 16 KB gây FULLRESYNC, quên masterauth
    ├── 01-replication-fixed.mjs          # TODO: NV1 backlog 64 MB, diskless, masterauth, dây chuyền, NO ONE
    ├── 02-repl-limits-buggy.mjs          # Tái hiện mất lượt ghi, bỏ qua WAIT, NOREPLICAS, đọc ôi &amp; DBSIZE lệch
    ├── 02-repl-limits-fixed.mjs          # TODO: NV2 kiểm WAIT, WAITAOF, 2 bản sao, ghim RYOW, stale=no
    ├── 03-sentinel-buggy.mjs             # Tái hiện client ghim IP lỗi READONLY + quorum=1 vẫn NOQUORUM
    ├── 03-sentinel-fixed.mjs             # TODO: NV3 cụm 3 Sentinel, +switch-master, ioredis hiểu Sentinel
    ├── 04-cluster-buggy.mjs              # Tái hiện MOVED, CROSSSLOT, cấm SELECT 1, nhãn {labflow} dồn 1 mảnh
    ├── 04-cluster-fixed.mjs              # TODO: NV4 Cluster 6 nút, CLUSTER SHARDS, nhãn {room:id}, SPUBLISH
    ├── 05-capacity-arch-buggy.mjs        # Tái hiện dữ liệu phình (không TTL/MAXLEN) &amp; đòi lên Cluster sớm
    ├── 05-capacity-arch-fixed.mjs        # TODO: NV5 benchmark, INFO stats/memory, giảm &gt;50% RAM, chọn 5 kiến trúc
    └── 06-scaling-audit.mjs              # TODO: NV6 kiểm toán mở rộng trước cao điểm (khởi đầu 0/5 passed)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch11/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-11 (11 tệp khởi đầu + 1 tệp dùng chung)
# Chạy bên trong thư mục lab-redis-ch11/ vừa tạo ở trên
mkdir -p chay/rd-lab-11/khoi-dau cong-cu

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

cat &gt; chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs
// Tái hiện 3 lỗi nhân bản kinh điển (Bài 11.1):
// (1) Ghi vào bản sao mặc định (replica-read-only yes) -&gt; lỗi READONLY
// (2) repl-backlog-size quá nhỏ (16 KB) -&gt; mất kết nối ngắn làm rơi vào FULLRESYNC
// (3) Bản chính đòi xác thực nhưng bản sao quên masterauth -&gt; master_link_status:down mãi mãi
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/am&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/br&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Proxy TCP nhỏ trên 127.0.0.1 để mô phỏng đứt mạng ngắn giữa replica và master
async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-backlog-size', '16384', '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const authMaster = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/am&#96;, '--requirepass', 'labflow-repl-secret-2026']);
const badReplica = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/br&#96;]);
const proxy = await startTcpProxy(19105, 19101);

const mCli = new Redis({ host: '127.0.0.1', port: 19101, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19102, maxRetriesPerRequest: 2 });
const brCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] WRITE DIRECTLY TO REPLICA ===');
  await rCli.call('REPLICAOF', '127.0.0.1', '19105');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const readVal = await rCli.get('labflow:room:a101:status');
  let writeErr = 'none';
  try {
    await rCli.set('labflow:room:a101:status', 'booked-on-replica');
  } catch (e) {
    writeErr = e.message;
  }
  console.log(&#96;Replica GET labflow:room:a101:status = "&#36;{readVal}"&#96;);
  console.log(&#96;Replica SET error = &#36;{writeErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] TINY BACKLOG (16 KB) -&gt; FULLRESYNC AFTER BRIEF DROP ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  const replBefore = parseInfo(await mCli.info('replication'));
  console.log(&#96;Before drop: repl_backlog_size=&#36;{replBefore.repl_backlog_size} | sync_full=&#36;{statsBefore.sync_full} | sync_partial_ok=&#36;{statsBefore.sync_partial_ok} | sync_partial_err=&#36;{statsBefore.sync_partial_err}&#96;);

  // Cắt mạng tạm thời và ghi ~100 KB vượt quá backlog 16 KB
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();

  // Nối mạng lại -&gt; bản sao gửi PSYNC với offset đã bị ghi đè khỏi vòng đệm
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(rCli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  console.log(&#96;After reconnect: sync_full=&#36;{statsAfter.sync_full} (+&#36;{Number(statsAfter.sync_full) - Number(statsBefore.sync_full)}) | sync_partial_ok=&#36;{statsAfter.sync_partial_ok} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);

  console.log('&#92;n=== [BUGGY 3] REPLICA MISSING masterauth -&gt; STUCK DOWN ===');
  await brCli.call('REPLICAOF', '127.0.0.1', '19103');
  await sleep(600);
  const brInfo = parseInfo(await brCli.info('replication'));
  console.log(&#96;role=&#36;{brInfo.role} | master_link_status=&#36;{brInfo.master_link_status} | master_link_down_since_seconds=&#36;{brInfo.master_link_down_since_seconds}&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect(); brCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat(), authMaster.tat(), badReplica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs
// Khung khởi đầu Nhiệm vụ 1 (Bài 11.1) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const SECRET = 'labflow-repl-secret-2026';
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết hàm tính cỡ repl-backlog-size (MB), tối thiểu 64 MB, từ Math.ceil(writeMBPerSec * maxDisconnectSec * safetyFactor)
function recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2) {
  throw new Error('TODO 1: implement recommendBacklogMB');
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--requirepass', SECRET]);
const replica1 = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r1&#96;, '--requirepass', SECRET]);
const replica2 = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/r2&#96;]);
const proxy = await startTcpProxy(19105, 19101); // Proxy TCP 19105 -&gt; 19101 để mô phỏng đứt mạng ở Bước 4

const mCli = new Redis({ host: '127.0.0.1', port: 19101, password: SECRET, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19102, password: SECRET, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19103, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===');
  // TODO 2: Cấu hình trên master (mCli):
  // - repl-backlog-size = '64mb'
  // - repl-diskless-sync = 'yes'
  // - repl-diskless-sync-delay = '0' (0s cho lab chạy nhanh; production đặt 5s để gom nhiều bản sao vào 1 fork)
  throw new Error('TODO 2: CONFIG SET repl-backlog-size, repl-diskless-sync, repl-diskless-sync-delay');
  const cfg = pairsToObj(await mCli.config('GET', 'repl-backlog-size', 'repl-diskless-sync', 'repl-diskless-load', 'repl-ping-replica-period'));
  console.log(&#96;repl-backlog-size=&#36;{cfg['repl-backlog-size']} | repl-diskless-sync=&#36;{cfg['repl-diskless-sync']} | repl-diskless-load=&#36;{cfg['repl-diskless-load']} | ping-period=&#36;{cfg['repl-ping-replica-period']}s&#96;);
  console.log(&#96;Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend &#36;{recommendBacklogMB(1, 20, 2)} MB&#96;);

  console.log('&#92;n=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===');
  // TODO 3: Đặt masterauth = SECRET trên r1Cli, rồi gắn r1Cli qua CỔNG PROXY 19105 (REPLICAOF 127.0.0.1 19105)
  // Lưu ý: PHẢI trỏ vào cổng proxy 19105 (không trỏ thẳng 19101) để Bước 4 gọi proxy.cut() có tác dụng!
  const r1Info = await waitReplicaOnline(r1Cli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const mInfo = parseInfo(await mCli.info('replication'));
  const r1Info2 = parseInfo(await r1Cli.info('replication'));
  const lagBytes = Number(mInfo.master_repl_offset) - Number(r1Info2.slave_repl_offset);
  console.log(&#96;replica1: role=&#36;{r1Info.role} | master_link_status=&#36;{r1Info.master_link_status} | slave_read_only=&#36;{r1Info.slave_read_only}&#96;);
  console.log(&#96;offset lag: master_offset&gt;=replica_offset | lag_bytes=&#36;{lagBytes} | replica1 GET="&#36;{await r1Cli.get('labflow:room:a101:status')}"&#96;);

  console.log('&#92;n=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===');
  // TODO 4a: Vì replica1 cũng bật --requirepass SECRET, PHẢI đặt masterauth = SECRET trên r2Cli trước,
  // rồi chạy REPLICAOF 127.0.0.1 19102 để nối dây chuyền replica2 bám theo replica1.
  const r2Info = await waitReplicaOnline(r2Cli);
  await mCli.set('labflow:room:b202:status', 'booked');
  await sleep(450);
  const mInfoCascade = parseInfo(await mCli.info('replication'));
  const r1InfoCascade = parseInfo(await r1Cli.info('replication'));
  console.log(&#96;master connected_slaves=&#36;{mInfoCascade.connected_slaves} | replica1 connected_slaves=&#36;{r1InfoCascade.connected_slaves}&#96;);
  console.log(&#96;replica2 role=&#36;{r2Info.role} | master_port=&#36;{r2Info.master_port} | GET b202="&#36;{await r2Cli.get('labflow:room:b202:status')}"&#96;);

  console.log('&#92;n=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(r1Cli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  const fullDelta = Number(statsAfter.sync_full) - Number(statsBefore.sync_full);
  const partialDelta = Number(statsAfter.sync_partial_ok) - Number(statsBefore.sync_partial_ok);
  console.log(&#96;Reconnect result: sync_full_delta=&#36;{fullDelta} | sync_partial_ok_delta=&#36;{partialDelta} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);
  console.log(&#96;replica2 synced burst:49 length=&#36;{(await r2Cli.get('labflow:burst:49'))?.length ?? 0}&#96;);

  console.log('&#92;n=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===');
  // TODO 4b: Thăng cấp r2Cli bằng lệnh REPLICAOF NO ONE
  const promoted = parseInfo(await r2Cli.info('replication'));
  await r2Cli.set('labflow:promoted:check', 'writable-now');
  console.log(&#96;replica2 after promote: role=&#36;{promoted.role} | preserved b202="&#36;{await r2Cli.get('labflow:room:b202:status')}" | new write="&#36;{await r2Cli.get('labflow:promoted:check')}"&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs
// Tái hiện 4 giới hạn và bất ngờ của nhân bản Redis (Bài 11.2):
// (1) Lượt ghi đã trả +OK rồi mất trắng khi bản chính chết trước lúc nhân bản kịp sang bản sao
// (2) Gọi WAIT 2 200 khi chỉ có 1 bản sao -&gt; không báo lỗi, trả về 1 (mã bỏ qua giá trị trả về là vô ích)
// (3) min-replicas-to-write 1 khi chỉ có ĐÚNG 1 bản sao -&gt; mất bản sao làm chết luôn lượt ghi (NOREPLICAS)
// (4) Đọc từ bản sao: replica-serve-stale-data yes trả giá trị cũ khi đứt link; bản sao không tự xoá khoá hết hạn (DBSIZE lệch)
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-02-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let paused = false;
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.on('data', (chunk) =&gt; { if (!paused) upstream.write(chunk); });
    upstream.on('data', (chunk) =&gt; { if (!paused) client.write(chunk); });
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    pause() { paused = true; },
    resume() { paused = false; },
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; paused = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const proxy = await startTcpProxy(19108, 19104);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });

try {
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:profile:sv01', '{"room":"A101"}');
  await sleep(150);

  console.log('=== [BUGGY 1] ACKNOWLEDGED WRITE LOST ON ASYNC FAILOVER ===');
  // Cắt đường truyền sang replica để mô phỏng cửa sổ nhân bản bất đồng bộ trước khi master chết
  proxy.cut();
  const ack = await mCli.set('labflow:booking:9001', 'confirmed');
  console.log(&#96;Master SET labflow:booking:9001 -&gt; &#36;{ack} (user already saw "Booking confirmed!")&#96;);
  // Master chết trước khi byte kịp sang bản sao; bản sao được thăng cấp thủ công
  await rCli.call('REPLICAOF', 'NO', 'ONE');
  const afterFailover = await rCli.get('labflow:booking:9001');
  console.log(&#96;Promoted replica GET labflow:booking:9001 -&gt; &#36;{afterFailover}  &lt;-- ACKNOWLEDGED WRITE LOST!&#96;);

  // Gắn lại bản sao để kiểm tra các hành vi tiếp theo
  proxy.restore();
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);

  console.log('&#92;n=== [BUGGY 2] IGNORING WAIT RETURN VALUE ===');
  await mCli.set('labflow:booking:9002', 'confirmed');
  const waitRes = await mCli.call('WAIT', 2, 200);
  console.log(&#96;WAIT 2 200 with only 1 replica returned: &#36;{waitRes} (NO error thrown! Caller must check)&#96;);

  console.log('&#92;n=== [BUGGY 3] min-replicas-to-write 1 WITH ONLY 1 REPLICA -&gt; WRITE OUTAGE ===');
  await mCli.config('SET', 'min-replicas-to-write', '1');
  await mCli.config('SET', 'min-replicas-max-lag', '1');
  const beforeStop = await mCli.set('labflow:booking:9003', 'ok-while-replica-up');
  console.log(&#96;With 1 healthy replica: SET -&gt; &#36;{beforeStop}&#96;);
  // Tạo 3 khoá OTP sống 1 giây trước khi ngắt bản sao duy nhất
  await mCli.set('labflow:temp:otp:1', '111111', 'EX', 1);
  await mCli.set('labflow:temp:otp:2', '222222', 'EX', 1);
  await mCli.set('labflow:temp:otp:3', '333333', 'EX', 1);
  await sleep(150);
  // Ngắt bản sao duy nhất và chờ quá min-replicas-max-lag (1s) + TTL (1s)
  proxy.cut();
  await sleep(2200);
  let noRepErr = 'none';
  try {
    await mCli.set('labflow:booking:9004', 'blocked');
  } catch (e) {
    noRepErr = e.message;
  }
  const readStillWorks = await mCli.get('labflow:booking:9003');
  console.log(&#96;After losing the ONLY replica: SET error = &#36;{noRepErr}&#96;);
  console.log(&#96;Master GET still works (read/write asymmetry) = "&#36;{readStillWorks}"&#96;);

  console.log('&#92;n=== [BUGGY 4] STALE REPLICA READ &amp; EXPIRED KEY STILL IN REPLICA DBSIZE ===');
  const staleCfg = await rCli.config('GET', 'replica-serve-stale-data');
  await mCli.config('SET', 'min-replicas-to-write', '0');
  await mCli.set('labflow:profile:sv01', '{"room":"B202-NEW"}');
  const staleProfile = await rCli.get('labflow:profile:sv01');
  // Đọc trên master để đảm bảo master đã xoá sạch các OTP hết hạn khỏi DBSIZE (nhưng link đứt nên chưa gửi DEL sang replica)
  await mCli.mget('labflow:temp:otp:1', 'labflow:temp:otp:2', 'labflow:temp:otp:3');
  const otpOnReplica = await rCli.get('labflow:temp:otp:1');
  const rDbSize = await rCli.dbsize();
  const mDbSize = await mCli.dbsize();
  console.log(&#96;replica-serve-stale-data=&#36;{staleCfg[1]} | while link down, replica GET profile=&#36;{staleProfile} (STALE!)&#96;);
  console.log(&#96;Expired OTP on disconnected replica: GET=&#36;{otpOnReplica} | replica DBSIZE=&#36;{rDbSize} &gt; master DBSIZE=&#36;{mDbSize} (replica never expires keys on its own)&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs
// Khung khởi đầu Nhiệm vụ 2 (Bài 11.2) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP_AOF = path.resolve('chay/rd-lab-11/.tmp-aof-02');
fs.rmSync(TMP_AOF, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs)
// - Từ chối nếu timeoutMs &lt;= 0 (WAIT với 0 sẽ treo vô hạn!)
// - Chạy SET rồi gọi WAIT requiredReplicas timeoutMs
// - Trả về { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas }
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  throw new Error('TODO 1: implement safeWriteWithWait');
}

// TODO 2: Viết createPinnedReader(masterCli, replicaCli, pinWindowMs)
// - writeProfile(userId, key, val): ghi vào masterCli và lưu mốc Date.now() của userId
// - readProfile(userId, key): nếu userId vừa ghi trong vòng pinWindowMs -&gt; đọc từ masterCli ({ source: 'master-pinned', value }),
//   ngược lại đọc từ replicaCli ({ source: 'replica', value })
function createPinnedReader(masterCli, replicaCli, pinWindowMs = 3000) {
  throw new Error('TODO 2: implement createPinnedReader');
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP_AOF}/m&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec', '--repl-diskless-sync-delay', '0']);
const replica1 = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP_AOF}/r1&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const replica2 = await batRedisTam(19106, ['--dir', &#96;&#36;{TMP_AOF}/r2&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19106, maxRetriesPerRequest: 2 });

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await Promise.all([waitReplicaOnline(r1Cli), waitReplicaOnline(r2Cli)]);

  console.log('=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===');
  const w2 = await safeWriteWithWait(mCli, 'labflow:booking:9101', 'confirmed', 2, 500);
  const w3 = await safeWriteWithWait(mCli, 'labflow:booking:9102', 'confirmed', 3, 200);
  console.log(&#96;WAIT(req=2, 2 replicas online): ok=&#36;{w2.ok} | acked=&#36;{w2.acked}/&#36;{w2.required}&#96;);
  console.log(&#96;WAIT(req=3, 2 replicas online): ok=&#36;{w3.ok} | acked=&#36;{w3.acked}/&#36;{w3.required} (handled cleanly, not ignored)&#96;);

  console.log('&#92;n=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===');
  await mCli.set('labflow:booking:9103', 'paid-durable');
  // TODO 3a: Gọi WAITAOF 1 1 2500 trên mCli để lấy [localFsync, replicaFsync]
  const [localFsync, replicaFsync] = [0, 0]; // &lt;-- thay dòng này bằng lời gọi WAITAOF
  console.log(&#96;WAITAOF 1 1 2500 -&gt; local=&#36;{localFsync}, replicas=&#36;{replicaFsync}&#96;);

  console.log('&#92;n=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===');
  // TODO 3b: Cấu hình min-replicas-to-write = '1' và min-replicas-max-lag = '2' trên mCli
  throw new Error('TODO 3: implement WAITAOF and min-replicas-to-write config');
  // Tắt replica 2 -&gt; vẫn còn replica 1 nên master tiếp tục nhận ghi
  r2Cli.disconnect();
  await replica2.tat();
  await sleep(2500);
  const writeSurvived = await mCli.set('labflow:booking:9104', 'still-writable-with-1-left');
  const mInfo = parseInfo(await mCli.info('replication'));
  console.log(&#96;After replica2 died: connected_slaves=&#36;{mInfo.connected_slaves} | master SET -&gt; &#36;{writeSurvived}&#96;);

  console.log('&#92;n=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===');
  const reader = createPinnedReader(mCli, r1Cli, 3000);
  await reader.writeProfile('sv01', 'labflow:profile:sv01', '{"room":"C303"}');
  const readOwn = await reader.readProfile('sv01', 'labflow:profile:sv01');
  await sleep(100);
  const readOther = await reader.readProfile('sv02', 'labflow:profile:sv01');
  console.log(&#96;User sv01 right after write: source=&#36;{readOwn.source} | value=&#36;{readOwn.value}&#96;);
  console.log(&#96;User sv02 (no recent write): source=&#36;{readOther.source} | value=&#36;{readOther.value}&#96;);

  console.log('&#92;n=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===');
  // TODO 4: Đặt replica-serve-stale-data = 'no' trên r1Cli, rồi ép r1Cli mất liên kết master
  // Cách dễ nhất không cần TCP proxy: trỏ r1Cli vào cổng trống (REPLICAOF 127.0.0.1 19109) rồi chờ 300ms
  // (hoặc tắt hẳn master bằng await master.tat() vì đây là bước cuối cùng của script).
  let staleErr = 'none';
  try {
    await r1Cli.get('labflow:profile:sv01');
  } catch (e) {
    staleErr = e.message;
  }
  console.log(&#96;replica-serve-stale-data=no while link down -&gt; &#36;{staleErr}&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP_AOF, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs
// Tái hiện 2 lỗi kinh điển khi dùng Sentinel (Bài 11.3):
// (1) Client ứng dụng ghim cứng địa chỉ bản chính cũ (host:port) thay vì hỏi Sentinel
//     -&gt; sau SENTINEL failover, Sentinel thăng cấp bản sao thành công nhưng app dính READONLY!
// (2) Nhầm lẫn Quorum với Đa số (Majority): đặt quorum=1 trên cụm 3 Sentinel nhưng
//     khi chỉ còn 1 Sentinel sống sót thì KHÔNG thể bầu trưởng nhóm để failover (vẫn cần đa số 2/3).
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

function writeSentinelConf(idx, port, masterPort, quorum) {
  const confPath = path.join(TMP, &#96;sentinel-&#36;{idx}.conf&#96;);
  const content = [
    &#96;port &#36;{port}&#96;,
    &#96;bind 127.0.0.1&#96;,
    &#96;protected-mode yes&#96;,
    &#96;dir &#36;{TMP}&#96;,
    &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96;,
    &#96;sentinel down-after-milliseconds labflow-master 2000&#96;,
    &#96;sentinel failover-timeout labflow-master 15000&#96;,
    &#96;sentinel parallel-syncs labflow-master 1&#96;,
    '',
  ].join('&#92;n');
  fs.writeFileSync(confPath, content);
  return confPath;
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let pinnedApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await mCli.set('labflow:status', 'before-failover');
  await sleep(400);

  // Dựng 3 Sentinel với quorum=2
  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  // Chờ 3 Sentinel tự khám phá 2 bản sao và 2 Sentinel còn lại
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [BUGGY 1] HARDCODED MASTER IP/PORT BREAKS ON SENTINEL FAILOVER ===');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);

  // Ứng dụng ghim cứng địa chỉ bản chính cũ 127.0.0.1:19110 (KHÔNG hỏi Sentinel)
  pinnedApp = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
  console.log(&#96;Pinned app before failover: SET -&gt; &#36;{await pinnedApp.set('labflow:booking:1', 'ok')}&#96;);

  // Diễn tập chuyển đổi chủ động
  const foResp = await s1Cli.call('SENTINEL', 'failover', 'labflow-master');
  console.log(&#96;SENTINEL failover -&gt; &#36;{foResp}&#96;);

  // Chờ địa chỉ master mới xuất hiện và master cũ bị giáng cấp
  let newAddr = ['127.0.0.1', '19110'];
  const foEnd = Date.now() + 12000;
  while (Date.now() &lt; foEnd) {
    newAddr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
    const oldInfo = await pinnedApp.info('replication');
    if (newAddr[1] !== '19110' &amp;&amp; oldInfo.includes('role:slave')) break;
    await sleep(250);
  }
  console.log(&#96;Sentinel promoted new master: &#36;{newAddr[0]}:&#36;{newAddr[1]}&#96;);

  let pinnedErr = 'none';
  try {
    await pinnedApp.set('labflow:booking:2', 'should-fail');
  } catch (e) {
    pinnedErr = e.message;
  }
  console.log(&#96;Pinned app write after failover -&gt; ERROR: &#36;{pinnedErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] CONFUSING QUORUM=1 WITH MAJORITY (3 SENTINELS, ONLY 1 ALIVE) ===');
  // Tắt 2 trong 3 Sentinel (mô phỏng mất phân vùng đa số), đặt quorum=1 trên Sentinel còn lại
  await sentinels[1].tat();
  await sentinels[2].tat();
  await s1Cli.call('SENTINEL', 'SET', 'labflow-master', 'quorum', '1');
  // Chờ quá down-after-milliseconds (2000ms) để Sentinel còn lại đánh dấu 2 peer đã chết
  await sleep(2600);
  let ck1 = 'ok';
  try {
    ck1 = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  } catch (e) {
    ck1 = e.message;
  }
  console.log(&#96;With quorum=1 but only 1/3 Sentinels alive -&gt; ckquorum: &#36;{ck1}&#96;);
} finally {
  if (pinnedApp) pinnedApp.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs
// Khung khởi đầu Nhiệm vụ 3 (Bài 11.3) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// TODO 1: Viết hàm analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels)
// Trả về object { totalSentinels, quorum, majority, aliveSentinels, canReachOdown, canAuthorizeFailover, canCompleteFailover }
// trong đó majority = Math.floor(totalSentinels / 2) + 1
function analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels) {
  throw new Error('TODO 1: implement analyzeQuorumAndMajority');
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

// TODO 2: Viết hàm writeSentinelConf(idx, port, masterPort, quorum) tạo tệp &#96;&#36;{TMP}/sentinel-&#36;{idx}.conf&#96; và trả về confPath
// BẮT BUỘC đặt dòng &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96; ĐỨNG TRƯỚC
// &#96;sentinel down-after-milliseconds labflow-master 2000&#96;, &#96;sentinel failover-timeout labflow-master 15000&#96;,
// và &#96;sentinel parallel-syncs labflow-master 1&#96; (viết ngược thứ tự sẽ làm redis-sentinel thoát ngay với lỗi cấu hình!).
// Kèm theo: &#96;port &#36;{port}&#96;, &#96;bind 127.0.0.1&#96;, &#96;protected-mode yes&#96;, &#96;dir &#36;{TMP}&#96;.
function writeSentinelConf(idx, port, masterPort, quorum) {
  throw new Error('TODO 2: implement writeSentinelConf');
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let sSub = null;
let sentinelApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await sleep(400);

  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===');
  const addrBefore = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  const peers = await s1Cli.call('SENTINEL', 'sentinels', 'labflow-master');
  const reps = await s1Cli.call('SENTINEL', 'replicas', 'labflow-master');
  console.log(&#96;master=&#36;{masterState.name} (&#36;{addrBefore[0]}:&#36;{addrBefore[1]}) | flags=&#36;{masterState.flags} | num-slaves=&#36;{masterState['num-slaves']} | num-other-sentinels=&#36;{masterState['num-other-sentinels']} | quorum=&#36;{masterState.quorum}&#96;);
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);
  console.log(&#96;Discovered peer sentinels=&#36;{peers.length} | replicas=&#36;{reps.length}&#96;);

  console.log('&#92;n=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===');
  const switchEvents = [];
  // TODO 3:
  // (a) Tạo sSub nối tới Sentinel 19113, psubscribe('+switch-master') và đăng ký
  //     sSub.on('pmessage', (_pat, ch, msg) =&gt; switchEvents.push(&#96;&#36;{ch}: &#36;{msg}&#96;))
  //     (lưu ý callback 'pmessage' có 3 tham số: _pat, ch, msg — viết (ch, msg) sẽ in sai thành "+switch-master: +switch-master").
  // (b) Tạo sentinelApp = new Redis({ sentinels: [19113, 19114, 19115].map((port) =&gt; ({ host: '127.0.0.1', port })), name: 'labflow-master', maxRetriesPerRequest: 5 })
  //     (lưu ý SentinelConnector của ioredis yêu cầu mảng object { host, port }, không nhận mảng số nguyên).
  throw new Error('TODO 3: subscribe +switch-master and connect Sentinel-aware ioredis');
  await sentinelApp.set('labflow:booking:before', 'ok-on-19110');
  console.log(&#96;Sentinel-aware app before failover: GET="&#36;{await sentinelApp.get('labflow:booking:before')}"&#96;);

  console.log('&#92;n=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===');
  // TODO 4: Chạy &#96;SENTINEL failover labflow-master&#96; trên s1Cli, chờ cổng trả về từ &#96;get-master-addr-by-name&#96; khác addrBefore[1]
  // và switchEvents.length &gt; 0, chờ thêm ~500ms để ioredis nhận sự kiện chuyển mạch, rồi ghi/đọc kiểm chứng qua sentinelApp.
  const t0 = Date.now();
  let addrAfter = addrBefore;
  // ... điền lệnh SENTINEL failover và vòng chờ tại đây ...
  const failoverMs = Date.now() - t0;
  await sleep(500);
  await sentinelApp.set('labflow:booking:after', 'ok-on-new-master');
  const afterVal = await sentinelApp.get('labflow:booking:after');
  const beforeStillThere = await sentinelApp.get('labflow:booking:before');
  console.log(&#96;Failover completed in ~&#36;{failoverMs}ms: &#36;{addrBefore[1]} -&gt; &#36;{addrAfter[1]}&#96;);
  console.log(&#96;Pub/Sub event received -&gt; &#36;{switchEvents[0]}&#96;);
  console.log(&#96;Sentinel-aware app after failover: SET ok | before="&#36;{beforeStillThere}" | after="&#36;{afterVal}"&#96;);

  console.log('&#92;n=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===');
  const rewrittenLine = fs.readFileSync(confs[0], 'utf8').split('&#92;n').find((l) =&gt; l.startsWith('sentinel monitor '));
  console.log(&#96;Rewritten line in sentinel-1.conf -&gt; &#36;{rewrittenLine}&#96;);

  console.log('&#92;n=== [STEP 5] QUORUM VS MAJORITY MATRIX ===');
  for (const [tot, q, alive] of [[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]) {
    const res = analyzeQuorumAndMajority(tot, q, alive);
    console.log(&#96;total=&#36;{res.totalSentinels} quorum=&#36;{res.quorum} majority=&#36;{res.majority} alive=&#36;{res.aliveSentinels} -&gt; ODOWN=&#36;{res.canReachOdown} | failoverAuth=&#36;{res.canAuthorizeFailover} | completes=&#36;{res.canCompleteFailover}&#96;);
  }
} finally {
  if (sentinelApp) sentinelApp.disconnect();
  if (sSub) sSub.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs
// Tái hiện 4 lỗi làm hỏng mã ứng dụng khi chuyển lên Redis Cluster (Bài 11.4):
// (1) Client không hiểu cụm (single Redis) gọi khoá nằm ở nút khác -&gt; lỗi MOVED
// (2) Lệnh nhiều khoá (MSET, SINTER, Lua 2 khoá) không cùng ô -&gt; lỗi CROSSSLOT
// (3) SELECT 1 -&gt; lỗi ERR SELECT is not allowed in cluster mode
// (4) Hash tag quá rộng {labflow} cho toàn bộ khoá -&gt; 100% khoá dồn vào đúng 1 nút, 2 nút kia rỗng!
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

const nodes = [];
let singleCli = null;
let clusterCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  execFileSync('redis-cli', [
    '--cluster', 'create',
    ...DATA_PORTS.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;),
    '--cluster-replicas', '1',
    '--cluster-yes',
  ], { encoding: 'utf8' });

  await sleep(600);
  singleCli = new Redis({ host: '127.0.0.1', port: 19120, maxRetriesPerRequest: 1 });
  clusterCli = new Redis.Cluster(DATA_PORTS.slice(0, 3).map((p) =&gt; ({ host: '127.0.0.1', port: p })));

  console.log('=== [BUGGY 1] NON-CLUSTER CLIENT HITS MOVED ===');
  await clusterCli.set('labflow:room:a101:meta', 'capacity=30');
  await clusterCli.set('labflow:room:b202:meta', 'capacity=45');
  await clusterCli.set('labflow:room:c303:meta', 'capacity=20');
  // Tìm một khoá chắc chắn không nằm trên nút 19120 để thấy MOVED rõ ràng
  let movedMsg = 'none';
  for (const k of ['labflow:room:a101:meta', 'labflow:room:b202:meta', 'labflow:room:c303:meta', 'labflow:room:d404:meta']) {
    try {
      await singleCli.get(k);
    } catch (e) {
      movedMsg = &#96;GET &#36;{k} on :19120 -&gt; &#36;{e.message}&#96;;
      break;
    }
  }
  console.log(movedMsg);

  console.log('&#92;n=== [BUGGY 2] MULTI-KEY COMMANDS FAIL WITH CROSSSLOT ===');
  const slot1 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:meta');
  const slot2 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:bookings');
  console.log(&#96;KEYSLOT(labflow:room:a101:meta)=&#36;{slot1} | KEYSLOT(labflow:room:a101:bookings)=&#36;{slot2}&#96;);

  const tests = [
    ['MSET', () =&gt; clusterCli.mset('labflow:room:a101:meta', '30', 'labflow:room:a101:bookings', '5')],
    ['SINTER', () =&gt; clusterCli.sinter('labflow:tag:iot', 'labflow:tag:ai')],
    ['LUA 2 keys', () =&gt; clusterCli.eval('return {redis.call("GET", KEYS[1]), redis.call("GET", KEYS[2])}', 2, 'labflow:room:a101:meta', 'labflow:room:a101:bookings')],
  ];
  for (const [label, fn] of tests) {
    try {
      await fn();
      console.log(&#96;&#36;{label} -&gt; OK&#96;);
    } catch (e) {
      console.log(&#96;&#36;{label} -&gt; ERROR: &#36;{e.message}&#96;);
    }
  }

  console.log('&#92;n=== [BUGGY 3] SELECT 1 IS FORBIDDEN IN CLUSTER MODE ===');
  let selErr = 'none';
  try {
    await singleCli.call('SELECT', 1);
  } catch (e) {
    selErr = e.message;
  }
  console.log(&#96;SELECT 1 -&gt; ERROR: &#36;{selErr}&#96;);

  console.log('&#92;n=== [BUGGY 4] OVERBROAD HASH TAG {labflow} COLLAPSES ALL KEYS TO 1 SHARD ===');
  const tagSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', '{labflow}:room:r001');
  for (let i = 1; i &lt;= 90; i++) {
    await clusterCli.set(&#96;{labflow}:room:r&#36;{String(i).padStart(3, '0')}&#96;, 'ok');
  }
  const counts = [];
  for (const mNode of clusterCli.nodes('master')) {
    counts.push(await mNode.dbsize());
  }
  counts.sort((a, b) =&gt; b - a);
  console.log(&#96;All 90 {labflow}:* keys hashed to ONE slot (&#36;{tagSlot}) -&gt; master DBSIZE distribution (desc): [&#36;{counts.join(', ')}]&#96;);
} finally {
  if (singleCli) singleCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs
// Khung khởi đầu Nhiệm vụ 4 (Bài 11.4) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Chuyển kết quả CLUSTER SHARDS (Redis 7.0+) thành danh sách { start, end, host, port } của từng bản chính
function parseShards(rawShards) {
  const result = [];
  for (const entry of rawShards) {
    const shard = pairsToObj(entry);
    const shardNodes = (shard.nodes ?? []).map(pairsToObj);
    const master = shardNodes.find((n) =&gt; n.role === 'master');
    if (!master) continue;
    const host = master.endpoint || master.ip;
    const port = Number(master.port);
    for (let i = 0; i &lt; shard.slots.length; i += 2) {
      result.push({ start: Number(shard.slots[i]), end: Number(shard.slots[i + 1]), host, port });
    }
  }
  return result.sort((a, b) =&gt; a.start - b.start);
}

// TODO 1: Viết hàm roomKey(roomId, field) dùng hash tag hẹp theo thực thể &#96;{room:&lt;roomId&gt;}:&lt;field&gt;&#96;
function roomKey(roomId, field) {
  throw new Error('TODO 1: implement entity-scoped roomKey');
}

const nodes = [];
let clusterCli = null;
let sSubCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  // TODO 2:
  // (a) Chạy &#96;redis-cli --cluster create 127.0.0.1:19120 ... 127.0.0.1:19125 --cluster-replicas 1 --cluster-yes&#96;
  // (b) Chờ ~600ms rồi khởi tạo &#96;clusterCli = new Redis.Cluster([...])&#96; với 3 nút mồi (19120, 19121, 19122)
  throw new Error('TODO 2: create 6-node cluster and connect Redis.Cluster with 3 seed nodes');

  // Chờ cụm hội tụ hoàn toàn (cluster_state:ok)
  let cInfo = {};
  const readyEnd = Date.now() + 8000;
  while (Date.now() &lt; readyEnd) {
    cInfo = parseInfo(await clusterCli.call('CLUSTER', 'INFO'));
    if (cInfo.cluster_state === 'ok' &amp;&amp; cInfo.cluster_size === '3') break;
    await sleep(200);
  }

  console.log('=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===');
  console.log(&#96;cluster_state=&#36;{cInfo.cluster_state} | slots_assigned=&#36;{cInfo.cluster_slots_assigned} | known_nodes=&#36;{cInfo.cluster_known_nodes} | size=&#36;{cInfo.cluster_size}&#96;);
  const shards = parseShards(await clusterCli.call('CLUSTER', 'SHARDS'));
  for (const s of shards) {
    console.log(&#96;shard slots [&#36;{s.start}..&#36;{s.end}] -&gt; master &#36;{s.host}:&#36;{s.port} (&#36;{s.end - s.start + 1} slots)&#96;);
  }

  console.log('&#92;n=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===');
  const kMeta = roomKey('a101', 'meta');
  const kSeats = roomKey('a101', 'seats_left');
  const kEquip = roomKey('a101', 'equip');
  const kMaint = roomKey('a101', 'maint');
  const kLastBooker = roomKey('a101', 'last_booker');

  const sMeta = await clusterCli.call('CLUSTER', 'KEYSLOT', kMeta);
  const sSeats = await clusterCli.call('CLUSTER', 'KEYSLOT', kSeats);
  console.log(&#96;KEYSLOT(&#36;{kMeta})=&#36;{sMeta} | KEYSLOT(&#36;{kSeats})=&#36;{sSeats} | sameSlot=&#36;{sMeta === sSeats}&#96;);

  // TODO 3: Trên cùng ô 9530 của phòng a101:
  // - MSET kMeta='Lab AI A101', kSeats='10' rồi MGET [kMeta, kSeats] -&gt; mgetRes
  // - SADD kEquip ('oscilloscope', 'raspi', 'multimeter') và kMaint ('raspi', 'projector') rồi SINTER -&gt; shared
  // - Chạy Lua script 2 khoá (KEYS[1]=kSeats, KEYS[2]=kLastBooker, ARGV[1]='sv_cuong') giảm chỗ trống nếu &gt; 0 -&gt; remaining
  const reserveLua = &#96;
    local left = tonumber(redis.call('GET', KEYS[1]) or '0')
    if left &lt;= 0 then return -1 end
    redis.call('DECR', KEYS[1])
    redis.call('SET', KEYS[2], ARGV[1])
    return left - 1
  &#96;;
  let mgetRes = [];
  let shared = [];
  let remaining = -1;
  // ... điền lệnh MSET/MGET, SADD/SINTER và eval(reserveLua, ...) tại đây ...
  console.log(&#96;MGET=&#36;{JSON.stringify(mgetRes)} | SINTER=&#36;{JSON.stringify(shared)} | Lua reserve remaining=&#36;{remaining}&#96;);

  console.log('&#92;n=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===');
  for (let i = 1; i &lt;= 90; i++) {
    const id = &#96;r&#36;{String(i).padStart(3, '0')}&#96;;
    await clusterCli.set(roomKey(id, 'status'), 'open');
  }
  const perMaster = [];
  for (const mNode of clusterCli.nodes('master')) {
    perMaster.push(await mNode.dbsize());
  }
  const minKeys = Math.min(...perMaster);
  const maxKeys = Math.max(...perMaster);
  const slotCountA101 = await clusterCli.nodes('master')
    .reduce(async (accP, mNode) =&gt; {
      const acc = await accP;
      const c = await mNode.call('CLUSTER', 'COUNTKEYSINSLOT', sMeta);
      return acc + Number(c);
    }, Promise.resolve(0));
  console.log(&#96;3-master DBSIZE distribution: [&#36;{perMaster.join(', ')}] (min=&#36;{minKeys}, max=&#36;{maxKeys}, all&gt;0=&#36;{minKeys &gt; 0})&#96;);
  console.log(&#96;CLUSTER COUNTKEYSINSLOT &#36;{sMeta} ({room:a101}:*) = &#36;{slotCountA101}&#96;);

  console.log('&#92;n=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===');
  const checkOut = execFileSync('redis-cli', ['--cluster', 'check', '127.0.0.1:19120'], { encoding: 'utf8' });
  const checkSummary = checkOut.split('&#92;n').filter((l) =&gt; l.includes('[OK]')).map((l) =&gt; l.trim());
  for (const line of checkSummary) console.log(line);

  console.log('&#92;n=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===');
  const channel = '{room:a101}:events';
  const chSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', channel);
  const owner = shards.find((s) =&gt; chSlot &gt;= s.start &amp;&amp; chSlot &lt;= s.end);
  const received = [];
  // TODO 4: Mở sSubCli = new Redis({ host: owner.host, port: owner.port }) nối ĐÚNG nút giữ ô 9530
  // (nếu nối new Redis() vào :19120 sẽ dính lỗi MOVED 9530 127.0.0.1:19121!),
  // gọi await sSubCli.ssubscribe(channel), lắng nghe sự kiện 'smessage' đẩy &#96;&#36;{ch} =&gt; &#36;{msg}&#96; vào received,
  // rồi phát 'door-unlocked' bằng await clusterCli.call('SPUBLISH', channel, 'door-unlocked') và chờ 150ms.
  console.log(&#96;Sharded Pub/Sub slot=&#36;{chSlot} on :&#36;{owner.port} | received=&#36;{JSON.stringify(received)}&#96;);
} finally {
  if (sSubCli) sSubCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs
// Tái hiện 2 sai lầm phổ biến khi chọn kiến trúc mở rộng (Bài 11.5):
// (1) Chưa đo MEMORY USAGE / chưa dọn dữ liệu rác (khoá không TTL, stream IoT không MAXLEN, JSON phình)
//     nhưng đã kết luận "hết RAM rồi, lên Cluster 6 nút thôi!"
// (2) Hàm chọn kiến trúc ngây thơ cứ thấy "Redis chậm" hoặc "&gt;5.000 ops/s" là đòi lên Redis Cluster
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Hàm quyết định SAI: không kiểm RAM, không kiểm ops/s so với benchmark 1 máy, không tách workload
function naiveRecommend(workload) {
  if (workload.opsPerSec &gt; 5000 || workload.needsHa || workload.peakDataGB &gt; 2) {
    return 'Redis Cluster (6 nodes)';
  }
  return 'Single instance';
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] BLOATED DATASET (NO TTL, UNBOUNDED STREAM, FAT JSON) ===');
  const pipe = cli.pipeline();
  // 1.500 phiên đăng nhập cũ KHÔNG có TTL, nhồi thừa toàn bộ lịch sử trang
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  for (let i = 0; i &lt; 1500; i++) {
    pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession); // quên EX!
  }
  // 4.000 bản ghi cảm biến IoT đẩy vào Stream KHÔNG giới hạn MAXLEN
  for (let i = 0; i &lt; 4000; i++) {
    pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  }
  await pipe.exec();

  const mem = parseInfo(await cli.info('memory'));
  const ks = parseInfo(await cli.info('keyspace'));
  const sessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:stale:0');
  const streamBytes = await cli.call('MEMORY', 'USAGE', 'labflow:iot:temp');
  const streamLen = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Bloated session MEMORY USAGE = &#36;{sessBytes} bytes (NO TTL!)&#96;);
  console.log(&#96;Unbounded IoT stream: XLEN=&#36;{streamLen} | MEMORY USAGE=&#36;{streamBytes} bytes&#96;);
  console.log(&#96;Server used_memory=&#36;{mem.used_memory} (&#36;{mem.used_memory_human}) | keyspace=&#36;{ks.db0}&#96;);

  console.log('&#92;n=== [BUGGY 2] PREMATURE CLUSTER RECOMMENDATIONS ===');
  const workloads = [
    { name: 'LabFlow registration peak', peakDataGB: 3.5, opsPerSec: 18000, needsHa: true },
    { name: 'Cache (LRU) + Queue (noeviction)', peakDataGB: 4.0, opsPerSec: 15000, needsHa: false },
  ];
  for (const w of workloads) {
    console.log(&#96;&#36;{w.name} (&#36;{w.peakDataGB} GB, &#36;{w.opsPerSec} ops/s) -&gt; naive choice: &#36;{naiveRecommend(w)}  &lt;-- OVERKILL!&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs
// Khung khởi đầu Nhiệm vụ 5 (Bài 11.5) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// TODO 1: Viết hàm estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 })
// Trả về { peakDataMB, peakDataGB, requiredMachineRamGB, recommendedTierGB }
// trong đó requiredMachineRamGB = peakDataGB / targetUtilRatio, và recommendedTierGB chọn mức kế tiếp trong [2, 4, 8, 16, 32, 64, 128, 256]
function estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 }) {
  throw new Error('TODO 1: implement estimateCapacity');
}

// TODO 2: Viết hàm recommendArchitecture(w) theo cây quyết định 4 bước &amp; 5 kiến trúc của Bài 11.5
// Đầu vào w có thể chứa: { name, peakDataGB, sustainedWriteOpsPerSec, mixedEvictionPolicies, needsAutoFailover, preferManaged, needsBackupOffload, readHeavy, maxSingleMachineRamGB }
// Trả về object { choice, reason }:
// - mixedEvictionPolicies -&gt; choice: 'Two separate instances (or two Sentinel sets)'
// - peakDataGB &gt; (maxSingleMachineRamGB ?? 64) * 0.65 hoặc sustainedWriteOpsPerSec &gt; 60000 -&gt; choice: '4 · Redis Cluster'
// - needsAutoFailover -&gt; preferManaged ? '5 · Managed Redis (HA)' : '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)'
// - needsBackupOffload || readHeavy -&gt; '2 · Primary + Replica'
// - còn lại -&gt; '1 · Single instance'
function recommendArchitecture(w) {
  throw new Error('TODO 2: implement recommendArchitecture');
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===');
  const cleanBench = (raw) =&gt; raw
    .split(/&#92;r?&#92;n/)
    .map((l) =&gt; l.split('&#92;r').pop().trim())
    .filter((l) =&gt; /^(SET|GET):.*requests per second/.test(l))
    .join('&#92;n');
  // TODO 3: Chạy redis-benchmark trên 127.0.0.1:19132 không pipeline (-t set,get -n 100000 -c 25 -q)
  // và có pipeline (-P 16), rồi đọc instantaneous_ops_per_sec &amp; total_commands_processed từ &#96;await cli.info('stats')&#96;
  throw new Error('TODO 3: run redis-benchmark (plain vs -P 16) and read INFO stats');
  const benchPlain = '';
  const benchPipe = '';
  const liveStats = parseInfo(await cli.info('stats'));
  console.log('-- Without pipeline (-c 25, -n 100000):');
  console.log(benchPlain);
  console.log('-- With pipeline (-P 16):');
  console.log(benchPipe);
  console.log(&#96;Live INFO stats: instantaneous_ops_per_sec=&#36;{liveStats.instantaneous_ops_per_sec} | total_commands_processed=&#36;{liveStats.total_commands_processed}&#96;);

  console.log('&#92;n=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===');
  await cli.flushall();
  // Dữ liệu phình nền (trước tối ưu): 1.500 JSON phiên không TTL + Stream IoT 4.000 mục không trần
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  let pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession);
  for (let i = 0; i &lt; 4000; i++) pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  await pipe.exec();
  const memBefore = parseInfo(await cli.info('memory'));
  const beforeDatasetBytes = Number(memBefore.used_memory_dataset);

  // TODO 4: Áp dụng 3 tối ưu rẻ tiền sau khi gọi await cli.flushall():
  // (1) Nạp 1.500 phiên gọn dạng hash &#96;labflow:sess:&#36;{i}&#96; (uid='sv1042', role='student', room='A101') kèm EXPIRE 3600
  // (2) Nạp 4.000 bản ghi vào stream &#96;labflow:iot:temp&#96; với &#96;MAXLEN ~ 200&#96; (room='A101', temp='26.4')
  // Đo lại &#96;used_memory_dataset&#96;, &#96;used_memory_human&#96;, &#96;used_memory_peak_human&#96; từ &#96;INFO memory&#96; để xác nhận tiết kiệm &gt;50% RAM tập dữ liệu!
  const memAfter = parseInfo(await cli.info('memory'));
  const afterDatasetBytes = Number(memAfter.used_memory_dataset);
  const savedPct = (((beforeDatasetBytes - afterDatasetBytes) / beforeDatasetBytes) * 100).toFixed(1);

  const compactSessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:0');
  const compactEnc = await cli.call('OBJECT', 'ENCODING', 'labflow:sess:0');
  const bytesPerField = await cli.eval("return math.floor(redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1]))", 1, 'labflow:sess:0');
  const ksAfter = parseInfo(await cli.info('keyspace'));
  const xlenAfter = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Compact session hash: encoding=&#36;{compactEnc} | MEMORY USAGE=&#36;{compactSessBytes} bytes | ~&#36;{bytesPerField} bytes/field&#96;);
  console.log(&#96;Trimmed IoT stream XLEN=&#36;{xlenAfter} | keyspace=&#36;{ksAfter.db0}&#96;);
  console.log(&#96;INFO memory: used_memory_human=&#36;{memAfter.used_memory_human} | used_memory_peak_human=&#36;{memAfter.used_memory_peak_human} (peak=&#36;{memAfter.used_memory_peak} bytes)&#96;);
  console.log(&#96;Dataset RAM (used_memory_dataset): before=&#36;{beforeDatasetBytes} bytes -&gt; after=&#36;{afterDatasetBytes} bytes | saved=&#36;{savedPct}% (&gt;50% reclaimed without Cluster!)&#96;);

  console.log('&#92;n=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===');
  const cap1M = estimateCapacity({ bytesPerItem: Number(compactSessBytes), peakItems: 1_000_000, targetUtilRatio: 0.65 });
  const capPeak = estimateCapacity({ bytesPerItem: 312, peakItems: 9_800_000, targetUtilRatio: 0.65 });
  console.log(&#96;1M compact sessions (&#36;{compactSessBytes}B each): peak=&#36;{cap1M.peakDataMB} MB (&#36;{cap1M.peakDataGB} GB) -&gt; host tier=&#36;{cap1M.recommendedTierGB} GB&#96;);
  console.log(&#96;9.8M sessions (312B each): peak=&#36;{capPeak.peakDataGB} GB -&gt; need &#36;{capPeak.requiredMachineRamGB} GB -&gt; host tier=&#36;{capPeak.recommendedTierGB} GB&#96;);

  console.log('&#92;n=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===');
  const cases = [
    { name: '1. LabFlow on 6 GB VPS (normal)', peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true },
    { name: '2. LabFlow campus registration peak', peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true, preferManaged: false },
    { name: '3. Cache (allkeys-lru) + Queue (noeviction)', peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true },
    { name: '4. Multi-campus IoT (post-optimization)', peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 },
  ];
  for (const c of cases) {
    const rec = recommendArchitecture(c);
    console.log(&#96;&#36;{c.name} -&gt; &#36;{rec.choice} | why: &#36;{rec.reason}&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}
EOF

cat &gt; chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs
// Nhiệm vụ 6 — Chẩn đoán &amp; vá 5 lỗi mở rộng ẩn của LabFlow trước đợt cao điểm (Bản khởi đầu: 0/5 passed)
// Chạy thử để thấy cả 5 mục FAIL, sau đó sửa đúng 5 chỗ TODO 1..5 để đạt AUDIT RESULT: 5/5 passed!
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-audit-06');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// =========================================================================
// CẤU HÌNH &amp; HÀM CẦN KIỂM TOÁN — CHẨN ĐOÁN VÀ SỬA 5 PHẦN TODO BÊN DƯỚI
// (Chạy script trước để đọc triệu chứng [FAIL] của từng Check 1..5)
// =========================================================================

// TODO 1 (Bài 11.1): Chẩn đoán và sửa cấu hình nhân bản cho Check 1
const REPL_CONFIG = {
  backlogSize: '16384',
  disklessSync: 'no',
  masterPassword: 'labflow-audit-pw',
  replicaMasterAuth: 'wrong-pw',
};

// TODO 2 (Bài 11.2): Chẩn đoán và sửa cấu hình an toàn ghi + hàm criticalWrite cho Check 2
const SAFETY_CONFIG = {
  minReplicasToWrite: 1,
  minReplicasMaxLag: 1,
  replicaCount: 1,
};
async function criticalWrite(masterCli, key, val, requiredReplicas) {
  await masterCli.set(key, val);
  await masterCli.call('WAIT', requiredReplicas, 200);
  return { ok: true, acked: requiredReplicas };
}

// TODO 3 (Bài 11.3): Chẩn đoán và sửa cách khởi tạo client ứng dụng cho Check 3
function createAppClientForSentinel(masterPort, sentinelPorts, masterName) {
  return new Redis({ host: '127.0.0.1', port: masterPort, maxRetriesPerRequest: 2 });
}

// TODO 4 (Bài 11.4): Chẩn đoán và sửa hai hàm đặt tên khoá Cluster cho Check 4
function buildRoomPairKeys(roomId) {
  return {
    metaKey: &#96;labflow:room:&#36;{roomId}:meta&#96;,
    seatsKey: &#96;labflow:seats:&#36;{roomId}:left&#96;,
  };
}
function buildSpreadRoomKey(roomId) {
  return &#96;{global}:room:&#36;{roomId}:status&#96;;
}

// TODO 5 (Bài 11.5): Chẩn đoán và sửa hàm tư vấn kiến trúc cho Check 5
function planScalingDecision(w) {
  return '4 · Redis Cluster';
}

// =========================================================================
// BỘ KIỂM TOÁN TỰ ĐỘNG — KHÔNG SỬA PHẦN BÊN DƯỚI
// =========================================================================
function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((c) =&gt; {
    if (blocked) { c.destroy(); return; }
    const u = net.connect(targetPort, '127.0.0.1');
    sockets.add(c); sockets.add(u);
    c.pipe(u); u.pipe(c);
    const clean = () =&gt; { sockets.delete(c); sockets.delete(u); c.destroy(); u.destroy(); };
    c.on('error', clean); u.on('error', clean); c.on('close', clean); u.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitUp(cli, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    const info = parseInfo(await cli.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return true;
    await sleep(100);
  }
  return false;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return { tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}

let passed = 0;
function report(num, title, ok, detail) {
  if (ok) passed++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] Check &#36;{num} — &#36;{title}: &#36;{detail}&#96;);
}

// --- CHECK 1: Replication backlog + masterauth + partial resync ---
{
  const d1 = path.join(TMP, 'c1');
  fs.mkdirSync(&#96;&#36;{d1}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{d1}/r&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d1}/m&#96;, '--requirepass', REPL_CONFIG.masterPassword, '--repl-diskless-sync-delay', '0']);
  const r = await batRedisTam(19135, ['--dir', &#96;&#36;{d1}/r&#96;]);
  const proxy = await startTcpProxy(19146, 19134);
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, password: REPL_CONFIG.masterPassword, maxRetriesPerRequest: 2 });
  const rCli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  try {
    await mCli.config('SET', 'repl-backlog-size', REPL_CONFIG.backlogSize);
    await mCli.config('SET', 'repl-diskless-sync', REPL_CONFIG.disklessSync);
    await rCli.config('SET', 'masterauth', REPL_CONFIG.replicaMasterAuth);
    await rCli.call('REPLICAOF', '127.0.0.1', '19146');
    const up = await waitUp(rCli, 1200);
    let ok = false;
    let detail = 'replica link stuck down (check masterauth)';
    if (up) {
      const sBefore = parseInfo(await mCli.info('stats'));
      proxy.cut();
      await sleep(100);
      const p = mCli.pipeline();
      for (let i = 0; i &lt; 40; i++) p.set(&#96;audit:b:&#36;{i}&#96;, 'y'.repeat(2048));
      await p.exec();
      proxy.restore();
      await sleep(1000);
      await waitUp(rCli, 2000);
      const sAfter = parseInfo(await mCli.info('stats'));
      const fullDelta = Number(sAfter.sync_full) - Number(sBefore.sync_full);
      const partDelta = Number(sAfter.sync_partial_ok) - Number(sBefore.sync_partial_ok);
      const bl = Number((await mCli.config('GET', 'repl-backlog-size'))[1]);
      const dl = (await mCli.config('GET', 'repl-diskless-sync'))[1];
      ok = bl &gt;= 67108864 &amp;&amp; dl === 'yes' &amp;&amp; fullDelta === 0 &amp;&amp; partDelta &gt;= 1;
      detail = &#96;backlog=&#36;{bl} diskless=&#36;{dl} fullDelta=&#36;{fullDelta} partialDelta=&#36;{partDelta}&#96;;
    }
    report(1, 'Replication auth, backlog &amp; partial resync (11.1)', ok, detail);
  } finally {
    mCli.disconnect(); rCli.disconnect();
    await proxy.close();
    await Promise.all([m.tat(), r.tat()]);
  }
}

// --- CHECK 2: min-replicas-to-write + WAIT return value ---
{
  const d2 = path.join(TMP, 'c2');
  fs.mkdirSync(&#96;&#36;{d2}/m&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d2}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const reps = [];
  const rClis = [];
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
  try {
    for (let i = 0; i &lt; SAFETY_CONFIG.replicaCount; i++) {
      const p = 19135 + i;
      fs.mkdirSync(&#96;&#36;{d2}/r&#36;{i}&#96;, { recursive: true });
      reps.push(await batRedisTam(p, ['--dir', &#96;&#36;{d2}/r&#36;{i}&#96;]));
      const c = new Redis({ host: '127.0.0.1', port: p, maxRetriesPerRequest: 2 });
      rClis.push(c);
      await c.call('REPLICAOF', '127.0.0.1', '19134');
      await waitUp(c, 3000);
    }
    await mCli.config('SET', 'min-replicas-to-write', String(SAFETY_CONFIG.minReplicasToWrite));
    await mCli.config('SET', 'min-replicas-max-lag', String(SAFETY_CONFIG.minReplicasMaxLag));
    // Kiểm WAIT khi yêu cầu nhiều hơn số bản sao đang có (5) -&gt; phải trả ok=false!
    const impossibleWait = await criticalWrite(mCli, 'audit:w1', 'v1', 5);
    // Tắt 1 bản sao -&gt; với &gt;=2 bản sao, master vẫn phải ghi được sau khi quá max-lag
    rClis[0].disconnect();
    await reps[0].tat();
    await sleep(1600);
    let writeAfterLoss = 'OK';
    try {
      await mCli.set('audit:w2', 'still-alive');
    } catch (e) {
      writeAfterLoss = e.message;
    }
    const ok = SAFETY_CONFIG.replicaCount &gt;= 2 &amp;&amp; impossibleWait.ok === false &amp;&amp; writeAfterLoss === 'OK';
    report(2, 'min-replicas-to-write resilience &amp; WAIT check (11.2)', ok, &#96;replicas=&#36;{SAFETY_CONFIG.replicaCount} wait(5).ok=&#36;{impossibleWait.ok} writeAfter1Loss="&#36;{writeAfterLoss}"&#96;);
  } finally {
    mCli.disconnect();
    for (const c of rClis) c.disconnect();
    await Promise.all([m.tat(), ...reps.map((x) =&gt; x.tat())]);
  }
}

// --- CHECK 3: Sentinel failover with Sentinel-aware app client ---
{
  const sDir = path.join(TMP, 'sent');
  fs.mkdirSync(&#96;&#36;{sDir}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r1&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r2&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{sDir}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const r1 = await batRedisTam(19135, ['--dir', &#96;&#36;{sDir}/r1&#96;]);
  const r2 = await batRedisTam(19136, ['--dir', &#96;&#36;{sDir}/r2&#96;]);
  const r1Cli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  const r2Cli = new Redis({ host: '127.0.0.1', port: 19136, maxRetriesPerRequest: 2 });
  const sPorts = [19137, 19138, 19139];
  const sProcs = [];
  let s1Cli = null;
  let appCli = null;
  try {
    await r1Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await r2Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await Promise.all([waitUp(r1Cli), waitUp(r2Cli)]);
    for (let i = 0; i &lt; sPorts.length; i++) {
      const cp = path.join(sDir, &#96;s-&#36;{i}.conf&#96;);
      fs.writeFileSync(cp, &#96;port &#36;{sPorts[i]}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{sDir}&#92;nsentinel monitor audit-master 127.0.0.1 19134 2&#92;nsentinel down-after-milliseconds audit-master 2000&#92;nsentinel failover-timeout audit-master 15000&#92;nsentinel parallel-syncs audit-master 1&#92;n&#96;);
      sProcs.push(await startSentinel(sPorts[i], cp));
    }
    s1Cli = new Redis({ host: '127.0.0.1', port: 19137, maxRetriesPerRequest: 2 });
    const end = Date.now() + 7000;
    while (Date.now() &lt; end) {
      const arr = await s1Cli.call('SENTINEL', 'master', 'audit-master');
      const obj = Object.fromEntries(Array.from({ length: arr.length / 2 }, (_, i) =&gt; [arr[i * 2], arr[i * 2 + 1]]));
      if (Number(obj['num-slaves']) &gt;= 2 &amp;&amp; Number(obj['num-other-sentinels']) &gt;= 2) break;
      await sleep(200);
    }
    appCli = createAppClientForSentinel(19134, sPorts, 'audit-master');
    await appCli.set('audit:s:before', 'ok');
    await s1Cli.call('SENTINEL', 'failover', 'audit-master');
    const oldMasterCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
    const foEnd = Date.now() + 12000;
    let newPort = '19134';
    while (Date.now() &lt; foEnd) {
      const addr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'audit-master');
      const oldInfo = await oldMasterCli.info('replication');
      if (addr[1] !== '19134' &amp;&amp; oldInfo.includes('role:slave')) { newPort = addr[1]; break; }
      await sleep(250);
    }
    oldMasterCli.disconnect();
    await sleep(600);
    let afterRes = 'OK';
    try {
      await appCli.set('audit:s:after', 'ok-new-master');
    } catch (e) {
      afterRes = e.message;
    }
    const ok = newPort !== '19134' &amp;&amp; afterRes === 'OK';
    report(3, 'Sentinel-aware client survives failover (11.3)', ok, &#96;newMaster=:&#36;{newPort} appWrite="&#36;{afterRes}"&#96;);
  } finally {
    if (appCli) appCli.disconnect();
    if (s1Cli) s1Cli.disconnect();
    r1Cli.disconnect(); r2Cli.disconnect();
    await Promise.all(sProcs.map((x) =&gt; x.tat()));
    await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  }
}

// --- CHECK 4: Cluster multi-key hash tag + even shard distribution ---
{
  const cDir = path.join(TMP, 'clu');
  fs.mkdirSync(cDir, { recursive: true });
  const cPorts = [19140, 19141, 19142];
  const cBus = [19143, 19144, 19145];
  const cNodes = [];
  let cCli = null;
  try {
    for (let i = 0; i &lt; 3; i++) {
      const d = path.join(cDir, &#96;n-&#36;{cPorts[i]}&#96;);
      fs.mkdirSync(d, { recursive: true });
      cNodes.push(await batRedisTam(cPorts[i], [
        '--dir', d,
        '--cluster-enabled', 'yes',
        '--cluster-port', String(cBus[i]),
        '--cluster-config-file', &#96;nodes-&#36;{cPorts[i]}.conf&#96;,
        '--cluster-node-timeout', '3000',
      ]));
    }
    execFileSync('redis-cli', ['--cluster', 'create', ...cPorts.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;), '--cluster-replicas', '0', '--cluster-yes'], { encoding: 'utf8' });
    await sleep(500);
    cCli = new Redis.Cluster(cPorts.map((p) =&gt; ({ host: '127.0.0.1', port: p })));
    const { metaKey, seatsKey } = buildRoomPairKeys('a101');
    let msetStatus = 'OK';
    try {
      await cCli.mset(metaKey, 'Lab A101', seatsKey, '12');
    } catch (e) {
      msetStatus = e.message;
    }
    for (let i = 1; i &lt;= 60; i++) {
      await cCli.set(buildSpreadRoomKey(&#96;r&#36;{String(i).padStart(3, '0')}&#96;), 'open');
    }
    const sizes = [];
    for (const mn of cCli.nodes('master')) sizes.push(await mn.dbsize());
    const spreadOk = sizes.every((n) =&gt; n &gt;= 10);
    const ok = msetStatus === 'OK' &amp;&amp; spreadOk;
    report(4, 'Cluster entity hash tags &amp; even distribution (11.4)', ok, &#96;MSET="&#36;{msetStatus}" shardSizes=[&#36;{sizes.join(',')}]&#96;);
  } finally {
    if (cCli) cCli.disconnect();
    await Promise.all(cNodes.map((n) =&gt; n.tat()));
  }
}

// --- CHECK 5: Honest scaling architecture decision matrix ---
{
  const suite = [
    { w: { peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true }, expect: '2 · Primary + Replica' },
    { w: { peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true }, expect: '3 · Sentinel' },
    { w: { peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true }, expect: 'Two separate instances' },
    { w: { peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 }, expect: '4 · Redis Cluster' },
  ];
  const hits = suite.filter((t) =&gt; String(planScalingDecision(t.w)).startsWith(t.expect)).length;
  const ok = hits === suite.length;
  report(5, 'Honest capacity &amp; architecture decisions (11.5)', ok, &#96;matched=&#36;{hits}/&#36;{suite.length}&#96;);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/5 passed&#96;);
EOF</code></pre>



<p><strong>Tiện ích dùng chung — lưu thành <code>cong-cu/redis-tam.mjs</code>:</strong></p>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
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
}</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Nhân bản</span><span class="lz-d">masterauth, backlog 64 MB, diskless, proxy 19105, dây chuyền, đồng bộ một phần, REPLICAOF NO ONE</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Giới hạn</span><span class="lz-d">Mất lượt ghi bất đồng bộ, kiểm WAIT &amp; WAITAOF, 2 bản sao, ghim RYOW, lỗi MASTERDOWN</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Sentinel HA</span><span class="lz-d">3 Sentinel, ckquorum, quorum vs đa số, diễn tập SENTINEL failover, client tự chuyển mạch</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Cluster 16384</span><span class="lz-d">Cluster 6 nút, CLUSTER SHARDS, MOVED &amp; CROSSSLOT, nhãn {room:id}, rải đều mảnh, SPUBLISH</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Tính dung lượng</span><span class="lz-d">redis-benchmark, INFO stats/memory, giảm &gt;50% RAM tập dữ liệu, tính đỉnh 65%, chọn 5 kiến trúc</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán lỗi</span><span class="lz-d">Chẩn đoán và vá 5 lỗi mở rộng ẩn Chương 11 tới khi đạt AUDIT RESULT: 5/5 passed</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Dựng nhân bản có xác thực, chặn bão FULLRESYNC và nối bản sao dây chuyền</h4>
<p><strong>Vì sao làm bước này:</strong> Gắn một bản sao chỉ tốn đúng một lệnh <code>REPLICAOF</code>, nhưng lần đồng bộ đầy đủ (full resync) đầu tiên bắt bản chính <code>fork</code> giống hệt một lệnh <code>BGSAVE</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Bài 9.3</a>) và đệm toàn bộ lượt ghi phát sinh trong bộ đệm đầu ra (<a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Bài 11.1</a>). Nếu để <code>repl-backlog-size</code> ở mặc định 1 MB, chỉ cần đứt mạng chốc lát là vòng đệm bị ghi đè và bản sao phải đồng bộ đầy đủ lại từ đầu. Dời <code>BGSAVE</code> sang bản sao và nối dây chuyền cho bản sao đọc giúp bảo vệ bản chính trên VPS 6 GB.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs</code> để nhìn tận mắt ba lỗi: ghi thẳng vào bản sao bị chặn (<code>READONLY</code>), vòng đệm 16 KB khiến <code>sync_full</code> tăng thêm 1 sau cú đứt mạng ngắn kèm 100 KB lượt ghi, và bản sao thiếu <code>masterauth</code> kẹt mãi ở <code>master_link_status:down</code>.</li>
  <li>Lưu <code>chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code> (khung in kiểm chứng Bước 1–5 gồm lượt ghi <code>labflow:room:b202:status = "booked"</code> và kịch bản cắt proxy 100 KB đã điền sẵn):
    <ul>
      <li><code>TODO 1</code>: Viết hàm <code>recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2)</code> trả về tối thiểu <code>64</code> MB.</li>
      <li><code>TODO 2</code>: Cấu hình bản chính có xác thực với <code>repl-backlog-size 64mb</code>, <code>repl-diskless-sync yes</code> và <code>repl-diskless-sync-delay 0</code> (trên production đặt <code>5</code> giây để gom nhiều bản sao nối cùng lúc vào chung một cú <code>fork</code>).</li>
      <li><code>TODO 3</code>: Đặt <code>masterauth</code> bằng <code>SECRET</code> trên <code>replica1</code> và gắn <code>replica1</code> <strong>qua cổng proxy TCP <code>19105</code></strong> (<code>REPLICAOF 127.0.0.1 19105</code>, chuyển tiếp tới bản chính <code>19101</code>) — <em>không</em> trỏ thẳng vào <code>19101</code>, nếu không lệnh <code>proxy.cut()</code> ở Bước 4 sẽ vô tác dụng và <code>sync_partial_ok_delta</code> luôn bằng <code>0</code>!</li>
      <li><code>TODO 4</code>: Vì <code>replica1</code> cũng bật <code>--requirepass SECRET</code>, phải đặt <code>masterauth</code> bằng <code>SECRET</code> cho cả <code>replica2</code> trước khi gắn <code>replica2</code> bám theo <code>replica1</code> (<code>REPLICAOF 127.0.0.1 19102</code>); khung sẽ tự ghi <code>labflow:room:b202:status = "booked"</code> và mô phỏng đợt đứt mạng 100 KB để chứng minh <code>sync_full_delta=0</code> và <code>sync_partial_ok_delta=1</code>; cuối cùng thăng cấp <code>replica2</code> bằng <code>REPLICAOF NO ONE</code> để lên <code>role=master</code> mà vẫn giữ nguyên <code>b202="booked"</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Tệp khởi đầu 1 — lưu thành <code>chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs
// Tái hiện 3 lỗi nhân bản kinh điển (Bài 11.1):
// (1) Ghi vào bản sao mặc định (replica-read-only yes) -&gt; lỗi READONLY
// (2) repl-backlog-size quá nhỏ (16 KB) -&gt; mất kết nối ngắn làm rơi vào FULLRESYNC
// (3) Bản chính đòi xác thực nhưng bản sao quên masterauth -&gt; master_link_status:down mãi mãi
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/am&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/br&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Proxy TCP nhỏ trên 127.0.0.1 để mô phỏng đứt mạng ngắn giữa replica và master
async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-backlog-size', '16384', '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const authMaster = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/am&#96;, '--requirepass', 'labflow-repl-secret-2026']);
const badReplica = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/br&#96;]);
const proxy = await startTcpProxy(19105, 19101);

const mCli = new Redis({ host: '127.0.0.1', port: 19101, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19102, maxRetriesPerRequest: 2 });
const brCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] WRITE DIRECTLY TO REPLICA ===');
  await rCli.call('REPLICAOF', '127.0.0.1', '19105');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const readVal = await rCli.get('labflow:room:a101:status');
  let writeErr = 'none';
  try {
    await rCli.set('labflow:room:a101:status', 'booked-on-replica');
  } catch (e) {
    writeErr = e.message;
  }
  console.log(&#96;Replica GET labflow:room:a101:status = "&#36;{readVal}"&#96;);
  console.log(&#96;Replica SET error = &#36;{writeErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] TINY BACKLOG (16 KB) -&gt; FULLRESYNC AFTER BRIEF DROP ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  const replBefore = parseInfo(await mCli.info('replication'));
  console.log(&#96;Before drop: repl_backlog_size=&#36;{replBefore.repl_backlog_size} | sync_full=&#36;{statsBefore.sync_full} | sync_partial_ok=&#36;{statsBefore.sync_partial_ok} | sync_partial_err=&#36;{statsBefore.sync_partial_err}&#96;);

  // Cắt mạng tạm thời và ghi ~100 KB vượt quá backlog 16 KB
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();

  // Nối mạng lại -&gt; bản sao gửi PSYNC với offset đã bị ghi đè khỏi vòng đệm
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(rCli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  console.log(&#96;After reconnect: sync_full=&#36;{statsAfter.sync_full} (+&#36;{Number(statsAfter.sync_full) - Number(statsBefore.sync_full)}) | sync_partial_ok=&#36;{statsAfter.sync_partial_ok} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);

  console.log('&#92;n=== [BUGGY 3] REPLICA MISSING masterauth -&gt; STUCK DOWN ===');
  await brCli.call('REPLICAOF', '127.0.0.1', '19103');
  await sleep(600);
  const brInfo = parseInfo(await brCli.info('replication'));
  console.log(&#96;role=&#36;{brInfo.role} | master_link_status=&#36;{brInfo.master_link_status} | master_link_down_since_seconds=&#36;{brInfo.master_link_down_since_seconds}&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect(); brCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat(), authMaster.tat(), badReplica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Tệp khởi đầu 2 — lưu thành <code>chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs
// Khung khởi đầu Nhiệm vụ 1 (Bài 11.1) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const SECRET = 'labflow-repl-secret-2026';
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết hàm tính cỡ repl-backlog-size (MB), tối thiểu 64 MB, từ Math.ceil(writeMBPerSec * maxDisconnectSec * safetyFactor)
function recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2) {
  throw new Error('TODO 1: implement recommendBacklogMB');
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--requirepass', SECRET]);
const replica1 = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r1&#96;, '--requirepass', SECRET]);
const replica2 = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/r2&#96;]);
const proxy = await startTcpProxy(19105, 19101); // Proxy TCP 19105 -&gt; 19101 để mô phỏng đứt mạng ở Bước 4

const mCli = new Redis({ host: '127.0.0.1', port: 19101, password: SECRET, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19102, password: SECRET, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19103, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===');
  // TODO 2: Cấu hình trên master (mCli):
  // - repl-backlog-size = '64mb'
  // - repl-diskless-sync = 'yes'
  // - repl-diskless-sync-delay = '0' (0s cho lab chạy nhanh; production đặt 5s để gom nhiều bản sao vào 1 fork)
  throw new Error('TODO 2: CONFIG SET repl-backlog-size, repl-diskless-sync, repl-diskless-sync-delay');
  const cfg = pairsToObj(await mCli.config('GET', 'repl-backlog-size', 'repl-diskless-sync', 'repl-diskless-load', 'repl-ping-replica-period'));
  console.log(&#96;repl-backlog-size=&#36;{cfg['repl-backlog-size']} | repl-diskless-sync=&#36;{cfg['repl-diskless-sync']} | repl-diskless-load=&#36;{cfg['repl-diskless-load']} | ping-period=&#36;{cfg['repl-ping-replica-period']}s&#96;);
  console.log(&#96;Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend &#36;{recommendBacklogMB(1, 20, 2)} MB&#96;);

  console.log('&#92;n=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===');
  // TODO 3: Đặt masterauth = SECRET trên r1Cli, rồi gắn r1Cli qua CỔNG PROXY 19105 (REPLICAOF 127.0.0.1 19105)
  // Lưu ý: PHẢI trỏ vào cổng proxy 19105 (không trỏ thẳng 19101) để Bước 4 gọi proxy.cut() có tác dụng!
  const r1Info = await waitReplicaOnline(r1Cli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const mInfo = parseInfo(await mCli.info('replication'));
  const r1Info2 = parseInfo(await r1Cli.info('replication'));
  const lagBytes = Number(mInfo.master_repl_offset) - Number(r1Info2.slave_repl_offset);
  console.log(&#96;replica1: role=&#36;{r1Info.role} | master_link_status=&#36;{r1Info.master_link_status} | slave_read_only=&#36;{r1Info.slave_read_only}&#96;);
  console.log(&#96;offset lag: master_offset&gt;=replica_offset | lag_bytes=&#36;{lagBytes} | replica1 GET="&#36;{await r1Cli.get('labflow:room:a101:status')}"&#96;);

  console.log('&#92;n=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===');
  // TODO 4a: Vì replica1 cũng bật --requirepass SECRET, PHẢI đặt masterauth = SECRET trên r2Cli trước,
  // rồi chạy REPLICAOF 127.0.0.1 19102 để nối dây chuyền replica2 bám theo replica1.
  const r2Info = await waitReplicaOnline(r2Cli);
  await mCli.set('labflow:room:b202:status', 'booked');
  await sleep(450);
  const mInfoCascade = parseInfo(await mCli.info('replication'));
  const r1InfoCascade = parseInfo(await r1Cli.info('replication'));
  console.log(&#96;master connected_slaves=&#36;{mInfoCascade.connected_slaves} | replica1 connected_slaves=&#36;{r1InfoCascade.connected_slaves}&#96;);
  console.log(&#96;replica2 role=&#36;{r2Info.role} | master_port=&#36;{r2Info.master_port} | GET b202="&#36;{await r2Cli.get('labflow:room:b202:status')}"&#96;);

  console.log('&#92;n=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(r1Cli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  const fullDelta = Number(statsAfter.sync_full) - Number(statsBefore.sync_full);
  const partialDelta = Number(statsAfter.sync_partial_ok) - Number(statsBefore.sync_partial_ok);
  console.log(&#96;Reconnect result: sync_full_delta=&#36;{fullDelta} | sync_partial_ok_delta=&#36;{partialDelta} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);
  console.log(&#96;replica2 synced burst:49 length=&#36;{(await r2Cli.get('labflow:burst:49'))?.length ?? 0}&#96;);

  console.log('&#92;n=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===');
  // TODO 4b: Thăng cấp r2Cli bằng lệnh REPLICAOF NO ONE
  const promoted = parseInfo(await r2Cli.info('replication'));
  await r2Cli.set('labflow:promoted:check', 'writable-now');
  console.log(&#96;replica2 after promote: role=&#36;{promoted.role} | preserved b202="&#36;{await r2Cli.get('labflow:room:b202:status')}" | new write="&#36;{await r2Cli.get('labflow:promoted:check')}"&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Tái hiện lỗi READONLY, backlog nhỏ gây FULLRESYNC, và quên masterauth
node chay/rd-lab-11/khoi-dau/01-replication-buggy.mjs

# 2. Các lệnh redis-cli kiểm tra nhân bản (trên máy bạn dùng cổng 6379 thì bỏ -p)
redis-cli INFO replication
redis-cli INFO stats | grep -E "sync_full|sync_partial_ok|sync_partial_err"
redis-cli CONFIG GET repl-backlog-size repl-diskless-sync repl-diskless-sync-delay

# 3. Chạy bản đã hoàn thiện Nhiệm vụ 1
node chay/rd-lab-11/khoi-dau/01-replication-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>01-replication-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] WRITE DIRECTLY TO REPLICA ===
Replica GET labflow:room:a101:status = "available"
Replica SET error = READONLY You can't write against a read only replica.

=== [BUGGY 2] TINY BACKLOG (16 KB) -&gt; FULLRESYNC AFTER BRIEF DROP ===
Before drop: repl_backlog_size=16384 | sync_full=1 | sync_partial_ok=0 | sync_partial_err=1
After reconnect: sync_full=2 (+1) | sync_partial_ok=0 | sync_partial_err=2

=== [BUGGY 3] REPLICA MISSING masterauth -&gt; STUCK DOWN ===
role=slave | master_link_status=down | master_link_down_since_seconds=-1</div>

<p>Output mong đợi từ <code>01-replication-fixed.mjs</code> sau khi bạn hoàn thành:</p>
<div class="out">=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===
repl-backlog-size=67108864 | repl-diskless-sync=yes | repl-diskless-load=disabled | ping-period=10s
Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend 64 MB

=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===
replica1: role=slave | master_link_status=up | slave_read_only=1
offset lag: master_offset&gt;=replica_offset | lag_bytes=0 | replica1 GET="available"

=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===
master connected_slaves=1 | replica1 connected_slaves=1
replica2 role=slave | master_port=19102 | GET b202="booked"

=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===
Reconnect result: sync_full_delta=0 | sync_partial_ok_delta=1 | sync_partial_err=1
replica2 synced burst:49 length=2048

=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===
replica2 after promote: role=master | preserved b202="booked" | new write="writable-now"</div>

<p><strong>Đạt khi:</strong> <code>01-replication-fixed.mjs</code> in <code>master_link_status=up</code>, dây chuyền <code>master connected_slaves=1 | replica1 connected_slaves=1</code>, sau đợt ghi 100 KB lúc mất mạng có <code>sync_full_delta=0 | sync_partial_ok_delta=1</code>, và <code>replica2</code> chuyển sang <code>role=master</code> giữ nguyên <code>b202="booked"</code>.</p>

<h4>Nhiệm vụ 2 — Chứng minh giới hạn nhân bản: mất lượt ghi, WAIT/WAITAOF, NOREPLICAS và đọc ôi</h4>
<p><strong>Vì sao làm bước này:</strong> Nhân bản của Redis là bất đồng bộ (asynchronous) do thiết kế (<a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Bài 11.2</a>): bản chính trả <code>+OK</code> trước khi đẩy byte sang bản sao. Tin rằng gắn một bản sao là "bền đồng bộ" hoặc bật <code>min-replicas-to-write 1</code> khi chỉ có một bản sao sẽ dẫn tới mất dữ liệu âm thầm hoặc sập toàn bộ lượt ghi. Đồng thời, đọc từ bản sao làm gãy tính chất đọc-thấy-cái-mình-vừa-ghi (<a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Bài 6.4</a>) và làm nhiều người bất ngờ khi khoá đã hết hạn vẫn nằm trong <code>DBSIZE</code> của bản sao (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs</code> để quan sát cả bốn bẫy chạy thật: đơn đặt phòng đã trả <code>+OK</code> thành <code>null</code> sau chuyển đổi, <code>WAIT 2 200</code> chỉ trả về <code>1</code> mà không ném lỗi, <code>min-replicas-to-write 1</code> với đúng 1 bản sao ném <code>NOREPLICAS</code> khi bản sao mất trong khi <code>GET</code> vẫn chạy, và bản sao mất kết nối trả hồ sơ ôi trong khi vẫn giữ 3 khoá OTP đã hết hạn trong <code>DBSIZE</code>.</li>
  <li>Lưu <code>chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code> (khung gọi kiểm thử Bước 1–5 cho <code>sv01</code>, <code>sv02</code>, <code>{"room":"C303"}</code> và bước tắt <code>replica2</code> đã điền sẵn):
    <ul>
      <li><code>TODO 1</code>: Viết <code>safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs)</code> từ chối <code>timeoutMs &lt;= 0</code> và trả về <code>{ ok: acked &gt;= requiredReplicas, acked, required }</code>.</li>
      <li><code>TODO 2</code>: Viết <code>createPinnedReader(masterCli, replicaCli, pinWindowMs)</code> ghim lượt đọc của chính người vừa ghi về bản chính (<code>source: 'master-pinned'</code>) trong cửa sổ thời gian ngắn trong khi người khác đọc từ bản sao (<code>source: 'replica'</code>).</li>
      <li><code>TODO 3</code>: Gọi <code>WAITAOF 1 1 2500</code> trên cụm bật AOF (vì <code>appendfsync everysec</code> ghi đĩa mỗi ~1 giây nên hạn chờ <code>2500</code> ms tránh bị hết giờ sát mép), rồi cấu hình <code>min-replicas-to-write 1</code> và <code>min-replicas-max-lag 2</code> để khi mất 1 trong 2 bản sao, bản chính vẫn ghi <code>OK</code>.</li>
      <li><code>TODO 4</code>: Chuyển <code>replica-serve-stale-data</code> thành <code>no</code> trên <code>replica1</code> rồi ép mất liên kết với bản chính — vì tệp này không dùng proxy TCP, cách gọn nhất là trỏ <code>replica1</code> sang một cổng trống bằng <code>REPLICAOF 127.0.0.1 19109</code> (và chờ ~300 ms), hoặc tắt thẳng bản chính bằng <code>await master.tat()</code> ở cuối bài — để xác minh lệnh <code>GET</code> trả lỗi sạch <code>MASTERDOWN</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Tệp khởi đầu 1 — lưu thành <code>chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs
// Tái hiện 4 giới hạn và bất ngờ của nhân bản Redis (Bài 11.2):
// (1) Lượt ghi đã trả +OK rồi mất trắng khi bản chính chết trước lúc nhân bản kịp sang bản sao
// (2) Gọi WAIT 2 200 khi chỉ có 1 bản sao -&gt; không báo lỗi, trả về 1 (mã bỏ qua giá trị trả về là vô ích)
// (3) min-replicas-to-write 1 khi chỉ có ĐÚNG 1 bản sao -&gt; mất bản sao làm chết luôn lượt ghi (NOREPLICAS)
// (4) Đọc từ bản sao: replica-serve-stale-data yes trả giá trị cũ khi đứt link; bản sao không tự xoá khoá hết hạn (DBSIZE lệch)
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-02-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let paused = false;
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.on('data', (chunk) =&gt; { if (!paused) upstream.write(chunk); });
    upstream.on('data', (chunk) =&gt; { if (!paused) client.write(chunk); });
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    pause() { paused = true; },
    resume() { paused = false; },
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; paused = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const replica = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP}/r&#96;]);
const proxy = await startTcpProxy(19108, 19104);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const rCli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });

try {
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);
  await mCli.set('labflow:profile:sv01', '{"room":"A101"}');
  await sleep(150);

  console.log('=== [BUGGY 1] ACKNOWLEDGED WRITE LOST ON ASYNC FAILOVER ===');
  // Cắt đường truyền sang replica để mô phỏng cửa sổ nhân bản bất đồng bộ trước khi master chết
  proxy.cut();
  const ack = await mCli.set('labflow:booking:9001', 'confirmed');
  console.log(&#96;Master SET labflow:booking:9001 -&gt; &#36;{ack} (user already saw "Booking confirmed!")&#96;);
  // Master chết trước khi byte kịp sang bản sao; bản sao được thăng cấp thủ công
  await rCli.call('REPLICAOF', 'NO', 'ONE');
  const afterFailover = await rCli.get('labflow:booking:9001');
  console.log(&#96;Promoted replica GET labflow:booking:9001 -&gt; &#36;{afterFailover}  &lt;-- ACKNOWLEDGED WRITE LOST!&#96;);

  // Gắn lại bản sao để kiểm tra các hành vi tiếp theo
  proxy.restore();
  await rCli.call('REPLICAOF', '127.0.0.1', '19108');
  await waitReplicaOnline(rCli);

  console.log('&#92;n=== [BUGGY 2] IGNORING WAIT RETURN VALUE ===');
  await mCli.set('labflow:booking:9002', 'confirmed');
  const waitRes = await mCli.call('WAIT', 2, 200);
  console.log(&#96;WAIT 2 200 with only 1 replica returned: &#36;{waitRes} (NO error thrown! Caller must check)&#96;);

  console.log('&#92;n=== [BUGGY 3] min-replicas-to-write 1 WITH ONLY 1 REPLICA -&gt; WRITE OUTAGE ===');
  await mCli.config('SET', 'min-replicas-to-write', '1');
  await mCli.config('SET', 'min-replicas-max-lag', '1');
  const beforeStop = await mCli.set('labflow:booking:9003', 'ok-while-replica-up');
  console.log(&#96;With 1 healthy replica: SET -&gt; &#36;{beforeStop}&#96;);
  // Tạo 3 khoá OTP sống 1 giây trước khi ngắt bản sao duy nhất
  await mCli.set('labflow:temp:otp:1', '111111', 'EX', 1);
  await mCli.set('labflow:temp:otp:2', '222222', 'EX', 1);
  await mCli.set('labflow:temp:otp:3', '333333', 'EX', 1);
  await sleep(150);
  // Ngắt bản sao duy nhất và chờ quá min-replicas-max-lag (1s) + TTL (1s)
  proxy.cut();
  await sleep(2200);
  let noRepErr = 'none';
  try {
    await mCli.set('labflow:booking:9004', 'blocked');
  } catch (e) {
    noRepErr = e.message;
  }
  const readStillWorks = await mCli.get('labflow:booking:9003');
  console.log(&#96;After losing the ONLY replica: SET error = &#36;{noRepErr}&#96;);
  console.log(&#96;Master GET still works (read/write asymmetry) = "&#36;{readStillWorks}"&#96;);

  console.log('&#92;n=== [BUGGY 4] STALE REPLICA READ &amp; EXPIRED KEY STILL IN REPLICA DBSIZE ===');
  const staleCfg = await rCli.config('GET', 'replica-serve-stale-data');
  await mCli.config('SET', 'min-replicas-to-write', '0');
  await mCli.set('labflow:profile:sv01', '{"room":"B202-NEW"}');
  const staleProfile = await rCli.get('labflow:profile:sv01');
  // Đọc trên master để đảm bảo master đã xoá sạch các OTP hết hạn khỏi DBSIZE (nhưng link đứt nên chưa gửi DEL sang replica)
  await mCli.mget('labflow:temp:otp:1', 'labflow:temp:otp:2', 'labflow:temp:otp:3');
  const otpOnReplica = await rCli.get('labflow:temp:otp:1');
  const rDbSize = await rCli.dbsize();
  const mDbSize = await mCli.dbsize();
  console.log(&#96;replica-serve-stale-data=&#36;{staleCfg[1]} | while link down, replica GET profile=&#36;{staleProfile} (STALE!)&#96;);
  console.log(&#96;Expired OTP on disconnected replica: GET=&#36;{otpOnReplica} | replica DBSIZE=&#36;{rDbSize} &gt; master DBSIZE=&#36;{mDbSize} (replica never expires keys on its own)&#96;);
} finally {
  mCli.disconnect(); rCli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Tệp khởi đầu 2 — lưu thành <code>chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs
// Khung khởi đầu Nhiệm vụ 2 (Bài 11.2) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP_AOF = path.resolve('chay/rd-lab-11/.tmp-aof-02');
fs.rmSync(TMP_AOF, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// TODO 1: Viết safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs)
// - Từ chối nếu timeoutMs &lt;= 0 (WAIT với 0 sẽ treo vô hạn!)
// - Chạy SET rồi gọi WAIT requiredReplicas timeoutMs
// - Trả về { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas }
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  throw new Error('TODO 1: implement safeWriteWithWait');
}

// TODO 2: Viết createPinnedReader(masterCli, replicaCli, pinWindowMs)
// - writeProfile(userId, key, val): ghi vào masterCli và lưu mốc Date.now() của userId
// - readProfile(userId, key): nếu userId vừa ghi trong vòng pinWindowMs -&gt; đọc từ masterCli ({ source: 'master-pinned', value }),
//   ngược lại đọc từ replicaCli ({ source: 'replica', value })
function createPinnedReader(masterCli, replicaCli, pinWindowMs = 3000) {
  throw new Error('TODO 2: implement createPinnedReader');
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP_AOF}/m&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec', '--repl-diskless-sync-delay', '0']);
const replica1 = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP_AOF}/r1&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const replica2 = await batRedisTam(19106, ['--dir', &#96;&#36;{TMP_AOF}/r2&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19106, maxRetriesPerRequest: 2 });

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await Promise.all([waitReplicaOnline(r1Cli), waitReplicaOnline(r2Cli)]);

  console.log('=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===');
  const w2 = await safeWriteWithWait(mCli, 'labflow:booking:9101', 'confirmed', 2, 500);
  const w3 = await safeWriteWithWait(mCli, 'labflow:booking:9102', 'confirmed', 3, 200);
  console.log(&#96;WAIT(req=2, 2 replicas online): ok=&#36;{w2.ok} | acked=&#36;{w2.acked}/&#36;{w2.required}&#96;);
  console.log(&#96;WAIT(req=3, 2 replicas online): ok=&#36;{w3.ok} | acked=&#36;{w3.acked}/&#36;{w3.required} (handled cleanly, not ignored)&#96;);

  console.log('&#92;n=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===');
  await mCli.set('labflow:booking:9103', 'paid-durable');
  // TODO 3a: Gọi WAITAOF 1 1 2500 trên mCli để lấy [localFsync, replicaFsync]
  const [localFsync, replicaFsync] = [0, 0]; // &lt;-- thay dòng này bằng lời gọi WAITAOF
  console.log(&#96;WAITAOF 1 1 2500 -&gt; local=&#36;{localFsync}, replicas=&#36;{replicaFsync}&#96;);

  console.log('&#92;n=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===');
  // TODO 3b: Cấu hình min-replicas-to-write = '1' và min-replicas-max-lag = '2' trên mCli
  throw new Error('TODO 3: implement WAITAOF and min-replicas-to-write config');
  // Tắt replica 2 -&gt; vẫn còn replica 1 nên master tiếp tục nhận ghi
  r2Cli.disconnect();
  await replica2.tat();
  await sleep(2500);
  const writeSurvived = await mCli.set('labflow:booking:9104', 'still-writable-with-1-left');
  const mInfo = parseInfo(await mCli.info('replication'));
  console.log(&#96;After replica2 died: connected_slaves=&#36;{mInfo.connected_slaves} | master SET -&gt; &#36;{writeSurvived}&#96;);

  console.log('&#92;n=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===');
  const reader = createPinnedReader(mCli, r1Cli, 3000);
  await reader.writeProfile('sv01', 'labflow:profile:sv01', '{"room":"C303"}');
  const readOwn = await reader.readProfile('sv01', 'labflow:profile:sv01');
  await sleep(100);
  const readOther = await reader.readProfile('sv02', 'labflow:profile:sv01');
  console.log(&#96;User sv01 right after write: source=&#36;{readOwn.source} | value=&#36;{readOwn.value}&#96;);
  console.log(&#96;User sv02 (no recent write): source=&#36;{readOther.source} | value=&#36;{readOther.value}&#96;);

  console.log('&#92;n=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===');
  // TODO 4: Đặt replica-serve-stale-data = 'no' trên r1Cli, rồi ép r1Cli mất liên kết master
  // Cách dễ nhất không cần TCP proxy: trỏ r1Cli vào cổng trống (REPLICAOF 127.0.0.1 19109) rồi chờ 300ms
  // (hoặc tắt hẳn master bằng await master.tat() vì đây là bước cuối cùng của script).
  let staleErr = 'none';
  try {
    await r1Cli.get('labflow:profile:sv01');
  } catch (e) {
    staleErr = e.message;
  }
  console.log(&#96;replica-serve-stale-data=no while link down -&gt; &#36;{staleErr}&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP_AOF, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Tái hiện mất lượt ghi bất đồng bộ, bỏ qua WAIT, sập ghi NOREPLICAS và đọc ôi/lệch DBSIZE
node chay/rd-lab-11/khoi-dau/02-repl-limits-buggy.mjs

# 2. Chạy bản đã hoàn thiện Nhiệm vụ 2
node chay/rd-lab-11/khoi-dau/02-repl-limits-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>02-repl-limits-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] ACKNOWLEDGED WRITE LOST ON ASYNC FAILOVER ===
Master SET labflow:booking:9001 -&gt; OK (user already saw "Booking confirmed!")
Promoted replica GET labflow:booking:9001 -&gt; null  &lt;-- ACKNOWLEDGED WRITE LOST!

=== [BUGGY 2] IGNORING WAIT RETURN VALUE ===
WAIT 2 200 with only 1 replica returned: 1 (NO error thrown! Caller must check)

=== [BUGGY 3] min-replicas-to-write 1 WITH ONLY 1 REPLICA -&gt; WRITE OUTAGE ===
With 1 healthy replica: SET -&gt; OK
After losing the ONLY replica: SET error = NOREPLICAS Not enough good replicas to write.
Master GET still works (read/write asymmetry) = "ok-while-replica-up"

=== [BUGGY 4] STALE REPLICA READ &amp; EXPIRED KEY STILL IN REPLICA DBSIZE ===
replica-serve-stale-data=yes | while link down, replica GET profile={"room":"A101"} (STALE!)
Expired OTP on disconnected replica: GET=null | replica DBSIZE=7 &gt; master DBSIZE=4 (replica never expires keys on its own)</div>

<p>Output mong đợi từ <code>02-repl-limits-fixed.mjs</code> sau khi bạn hoàn thành:</p>
<div class="out">=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===
WAIT(req=2, 2 replicas online): ok=true | acked=2/2
WAIT(req=3, 2 replicas online): ok=false | acked=2/3 (handled cleanly, not ignored)

=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===
WAITAOF 1 1 2500 -&gt; local=1, replicas=1

=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===
After replica2 died: connected_slaves=1 | master SET -&gt; OK

=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===
User sv01 right after write: source=master-pinned | value={"room":"C303"}
User sv02 (no recent write): source=replica | value={"room":"C303"}

=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===
replica-serve-stale-data=no while link down -&gt; MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.</div>

<p><strong>Đạt khi:</strong> <code>WAIT(req=3)</code> báo <code>ok=false</code> thay vì lờ đi, <code>WAITAOF 1 1 2500</code> trả <code>local=1, replicas=1</code>, bản chính vẫn ghi <code>OK</code> khi mất 1 trong 2 bản sao, <code>sv01</code> đọc từ <code>master-pinned</code>, và <code>replica-serve-stale-data=no</code> trả <code>MASTERDOWN</code> khi đứt liên kết.</p>

<h4>Nhiệm vụ 3 — Dựng cụm 3 Sentinel, diễn tập SENTINEL failover và chứng minh quorum khác đa số</h4>
<p><strong>Vì sao làm bước này:</strong> Sentinel làm bốn việc — giám sát, thông báo, tự động chuyển đổi, và <strong>làm nơi cung cấp cấu hình (configuration provider)</strong> (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Bài 11.3</a>). Việc thứ tư mới là chỗ gây ra sự cố thật nhiều nhất: đội dựng ba Sentinel xong nhưng vẫn để Express nối cứng vào IP của bản chính cũ, nên Sentinel chuyển đổi sạch đẹp mà cả ứng dụng vẫn chết. Đồng thời, nhầm lẫn giữa <code>quorum</code> (tuyên chết khách quan <code>ODOWN</code>) với <code>majority</code> (đa số cho phép bầu trưởng nhóm chuyển đổi) tạo ra ảo tưởng nguy hiểm khi mạng bị chia cắt.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs</code> để chứng kiến hai lỗi thực tế: (a) client ghim cứng IP dính ngay lỗi <code>READONLY</code> sau khi Sentinel thăng cấp bản sao thành công, và (b) sau khi tắt 2 trong 3 Sentinel, dù đặt <code>quorum=1</code> trên Sentinel sống sót duy nhất thì sau khoảng <code>down-after-milliseconds</code>, lệnh <code>SENTINEL ckquorum</code> VẪN trả <code>NOQUORUM 1 usable Sentinels. Not enough available Sentinels to reach the majority and authorize a failover</code>.</li>
  <li>Lưu <code>chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code> (khung in Bước 1–5 cùng đủ 4 bộ tham số ma trận quorum/đa số <code>[[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]</code> đã điền sẵn):
    <ul>
      <li><code>TODO 1</code>: Viết <code>analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels)</code> tính <code>majority</code> và ba cờ <code>canReachOdown</code>, <code>canAuthorizeFailover</code>, <code>canCompleteFailover</code>.</li>
      <li><code>TODO 2</code>: Viết <code>writeSentinelConf(idx, port, masterPort, quorum)</code> tạo tệp <code>sentinel-&lt;idx&gt;.conf</code>. <strong>Lưu ý thứ tự dòng bắt buộc:</strong> dòng <code>sentinel monitor labflow-master 127.0.0.1 &lt;masterPort&gt; &lt;quorum&gt;</code> PHẢI đứng <em>trước</em> <code>sentinel down-after-milliseconds</code>, <code>sentinel failover-timeout</code> và <code>sentinel parallel-syncs</code> — viết ngược thứ tự sẽ làm <code>redis-sentinel</code> báo lỗi không biết tên master và thoát ngay (hàm <code>startSentinel</code> đã gom <code>stderr</code> và kiểm <code>p.exitCode</code> để báo rõ nếu cấu hình sai).</li>
      <li><code>TODO 3</code>: Đăng ký <code>sSub</code> nghe kênh <code>+switch-master</code> bằng <code>psubscribe</code> với đúng chữ ký 3 tham số <code>sSub.on('pmessage', (_pat, ch, msg) =&gt; ...)</code> (thiếu <code>_pat</code> sẽ in sai thành <code>+switch-master: +switch-master</code>), và khởi tạo client <code>ioredis</code> hiểu Sentinel truyền <code>sentinels: [19113, 19114, 19115].map((port) =&gt; ({ host: '127.0.0.1', port }))</code> (mảng object <code>{ host, port }</code>, không phải mảng số nguyên) cùng <code>name: 'labflow-master'</code>.</li>
      <li><code>TODO 4</code>: Gọi <code>SENTINEL failover labflow-master</code>, chờ <code>get-master-addr-by-name</code> đổi cổng và <code>+switch-master</code> phát sự kiện, xác nhận ứng dụng tự ghi thành công sang bản chính mới, và kiểm tra dòng <code>sentinel monitor</code> đã tự viết lại trong <code>sentinel-1.conf</code> (lý do script deploy không bao giờ được ghi đè <code>sentinel.conf</code> đang chạy!).</li>
    </ul>
  </li>
</ol>

<p><strong>Tệp khởi đầu 1 — lưu thành <code>chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs
// Tái hiện 2 lỗi kinh điển khi dùng Sentinel (Bài 11.3):
// (1) Client ứng dụng ghim cứng địa chỉ bản chính cũ (host:port) thay vì hỏi Sentinel
//     -&gt; sau SENTINEL failover, Sentinel thăng cấp bản sao thành công nhưng app dính READONLY!
// (2) Nhầm lẫn Quorum với Đa số (Majority): đặt quorum=1 trên cụm 3 Sentinel nhưng
//     khi chỉ còn 1 Sentinel sống sót thì KHÔNG thể bầu trưởng nhóm để failover (vẫn cần đa số 2/3).
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

function writeSentinelConf(idx, port, masterPort, quorum) {
  const confPath = path.join(TMP, &#96;sentinel-&#36;{idx}.conf&#96;);
  const content = [
    &#96;port &#36;{port}&#96;,
    &#96;bind 127.0.0.1&#96;,
    &#96;protected-mode yes&#96;,
    &#96;dir &#36;{TMP}&#96;,
    &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96;,
    &#96;sentinel down-after-milliseconds labflow-master 2000&#96;,
    &#96;sentinel failover-timeout labflow-master 15000&#96;,
    &#96;sentinel parallel-syncs labflow-master 1&#96;,
    '',
  ].join('&#92;n');
  fs.writeFileSync(confPath, content);
  return confPath;
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let pinnedApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await mCli.set('labflow:status', 'before-failover');
  await sleep(400);

  // Dựng 3 Sentinel với quorum=2
  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  // Chờ 3 Sentinel tự khám phá 2 bản sao và 2 Sentinel còn lại
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [BUGGY 1] HARDCODED MASTER IP/PORT BREAKS ON SENTINEL FAILOVER ===');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);

  // Ứng dụng ghim cứng địa chỉ bản chính cũ 127.0.0.1:19110 (KHÔNG hỏi Sentinel)
  pinnedApp = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
  console.log(&#96;Pinned app before failover: SET -&gt; &#36;{await pinnedApp.set('labflow:booking:1', 'ok')}&#96;);

  // Diễn tập chuyển đổi chủ động
  const foResp = await s1Cli.call('SENTINEL', 'failover', 'labflow-master');
  console.log(&#96;SENTINEL failover -&gt; &#36;{foResp}&#96;);

  // Chờ địa chỉ master mới xuất hiện và master cũ bị giáng cấp
  let newAddr = ['127.0.0.1', '19110'];
  const foEnd = Date.now() + 12000;
  while (Date.now() &lt; foEnd) {
    newAddr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
    const oldInfo = await pinnedApp.info('replication');
    if (newAddr[1] !== '19110' &amp;&amp; oldInfo.includes('role:slave')) break;
    await sleep(250);
  }
  console.log(&#96;Sentinel promoted new master: &#36;{newAddr[0]}:&#36;{newAddr[1]}&#96;);

  let pinnedErr = 'none';
  try {
    await pinnedApp.set('labflow:booking:2', 'should-fail');
  } catch (e) {
    pinnedErr = e.message;
  }
  console.log(&#96;Pinned app write after failover -&gt; ERROR: &#36;{pinnedErr}&#96;);

  console.log('&#92;n=== [BUGGY 2] CONFUSING QUORUM=1 WITH MAJORITY (3 SENTINELS, ONLY 1 ALIVE) ===');
  // Tắt 2 trong 3 Sentinel (mô phỏng mất phân vùng đa số), đặt quorum=1 trên Sentinel còn lại
  await sentinels[1].tat();
  await sentinels[2].tat();
  await s1Cli.call('SENTINEL', 'SET', 'labflow-master', 'quorum', '1');
  // Chờ quá down-after-milliseconds (2000ms) để Sentinel còn lại đánh dấu 2 peer đã chết
  await sleep(2600);
  let ck1 = 'ok';
  try {
    ck1 = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  } catch (e) {
    ck1 = e.message;
  }
  console.log(&#96;With quorum=1 but only 1/3 Sentinels alive -&gt; ckquorum: &#36;{ck1}&#96;);
} finally {
  if (pinnedApp) pinnedApp.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Tệp khởi đầu 2 — lưu thành <code>chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs
// Khung khởi đầu Nhiệm vụ 3 (Bài 11.3) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// TODO 1: Viết hàm analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels)
// Trả về object { totalSentinels, quorum, majority, aliveSentinels, canReachOdown, canAuthorizeFailover, canCompleteFailover }
// trong đó majority = Math.floor(totalSentinels / 2) + 1
function analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels) {
  throw new Error('TODO 1: implement analyzeQuorumAndMajority');
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

// TODO 2: Viết hàm writeSentinelConf(idx, port, masterPort, quorum) tạo tệp &#96;&#36;{TMP}/sentinel-&#36;{idx}.conf&#96; và trả về confPath
// BẮT BUỘC đặt dòng &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96; ĐỨNG TRƯỚC
// &#96;sentinel down-after-milliseconds labflow-master 2000&#96;, &#96;sentinel failover-timeout labflow-master 15000&#96;,
// và &#96;sentinel parallel-syncs labflow-master 1&#96; (viết ngược thứ tự sẽ làm redis-sentinel thoát ngay với lỗi cấu hình!).
// Kèm theo: &#96;port &#36;{port}&#96;, &#96;bind 127.0.0.1&#96;, &#96;protected-mode yes&#96;, &#96;dir &#36;{TMP}&#96;.
function writeSentinelConf(idx, port, masterPort, quorum) {
  throw new Error('TODO 2: implement writeSentinelConf');
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let sSub = null;
let sentinelApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await sleep(400);

  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===');
  const addrBefore = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  const peers = await s1Cli.call('SENTINEL', 'sentinels', 'labflow-master');
  const reps = await s1Cli.call('SENTINEL', 'replicas', 'labflow-master');
  console.log(&#96;master=&#36;{masterState.name} (&#36;{addrBefore[0]}:&#36;{addrBefore[1]}) | flags=&#36;{masterState.flags} | num-slaves=&#36;{masterState['num-slaves']} | num-other-sentinels=&#36;{masterState['num-other-sentinels']} | quorum=&#36;{masterState.quorum}&#96;);
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);
  console.log(&#96;Discovered peer sentinels=&#36;{peers.length} | replicas=&#36;{reps.length}&#96;);

  console.log('&#92;n=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===');
  const switchEvents = [];
  // TODO 3:
  // (a) Tạo sSub nối tới Sentinel 19113, psubscribe('+switch-master') và đăng ký
  //     sSub.on('pmessage', (_pat, ch, msg) =&gt; switchEvents.push(&#96;&#36;{ch}: &#36;{msg}&#96;))
  //     (lưu ý callback 'pmessage' có 3 tham số: _pat, ch, msg — viết (ch, msg) sẽ in sai thành "+switch-master: +switch-master").
  // (b) Tạo sentinelApp = new Redis({ sentinels: [19113, 19114, 19115].map((port) =&gt; ({ host: '127.0.0.1', port })), name: 'labflow-master', maxRetriesPerRequest: 5 })
  //     (lưu ý SentinelConnector của ioredis yêu cầu mảng object { host, port }, không nhận mảng số nguyên).
  throw new Error('TODO 3: subscribe +switch-master and connect Sentinel-aware ioredis');
  await sentinelApp.set('labflow:booking:before', 'ok-on-19110');
  console.log(&#96;Sentinel-aware app before failover: GET="&#36;{await sentinelApp.get('labflow:booking:before')}"&#96;);

  console.log('&#92;n=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===');
  // TODO 4: Chạy &#96;SENTINEL failover labflow-master&#96; trên s1Cli, chờ cổng trả về từ &#96;get-master-addr-by-name&#96; khác addrBefore[1]
  // và switchEvents.length &gt; 0, chờ thêm ~500ms để ioredis nhận sự kiện chuyển mạch, rồi ghi/đọc kiểm chứng qua sentinelApp.
  const t0 = Date.now();
  let addrAfter = addrBefore;
  // ... điền lệnh SENTINEL failover và vòng chờ tại đây ...
  const failoverMs = Date.now() - t0;
  await sleep(500);
  await sentinelApp.set('labflow:booking:after', 'ok-on-new-master');
  const afterVal = await sentinelApp.get('labflow:booking:after');
  const beforeStillThere = await sentinelApp.get('labflow:booking:before');
  console.log(&#96;Failover completed in ~&#36;{failoverMs}ms: &#36;{addrBefore[1]} -&gt; &#36;{addrAfter[1]}&#96;);
  console.log(&#96;Pub/Sub event received -&gt; &#36;{switchEvents[0]}&#96;);
  console.log(&#96;Sentinel-aware app after failover: SET ok | before="&#36;{beforeStillThere}" | after="&#36;{afterVal}"&#96;);

  console.log('&#92;n=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===');
  const rewrittenLine = fs.readFileSync(confs[0], 'utf8').split('&#92;n').find((l) =&gt; l.startsWith('sentinel monitor '));
  console.log(&#96;Rewritten line in sentinel-1.conf -&gt; &#36;{rewrittenLine}&#96;);

  console.log('&#92;n=== [STEP 5] QUORUM VS MAJORITY MATRIX ===');
  for (const [tot, q, alive] of [[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]) {
    const res = analyzeQuorumAndMajority(tot, q, alive);
    console.log(&#96;total=&#36;{res.totalSentinels} quorum=&#36;{res.quorum} majority=&#36;{res.majority} alive=&#36;{res.aliveSentinels} -&gt; ODOWN=&#36;{res.canReachOdown} | failoverAuth=&#36;{res.canAuthorizeFailover} | completes=&#36;{res.canCompleteFailover}&#96;);
  }
} finally {
  if (sentinelApp) sentinelApp.disconnect();
  if (sSub) sSub.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Tái hiện lỗi client ghim IP khi failover và bẫy quorum=1 vs đa số
node chay/rd-lab-11/khoi-dau/03-sentinel-buggy.mjs

# 2. Các lệnh Sentinel CLI thường dùng (thay 26379 bằng cổng Sentinel của bạn)
redis-cli -p 26379 SENTINEL ckquorum labflow-master
redis-cli -p 26379 SENTINEL get-master-addr-by-name labflow-master
redis-cli -p 26379 SENTINEL failover labflow-master

# 3. Chạy bản đã hoàn thiện Nhiệm vụ 3
node chay/rd-lab-11/khoi-dau/03-sentinel-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>03-sentinel-buggy.mjs</code> (cổng bản sao được thăng cấp trên máy bạn có thể là <code>19111</code> hoặc <code>19112</code>):</p>
<div class="out">=== [BUGGY 1] HARDCODED MASTER IP/PORT BREAKS ON SENTINEL FAILOVER ===
SENTINEL ckquorum -&gt; OK 3 usable Sentinels. Quorum and failover authorization can be reached
Pinned app before failover: SET -&gt; OK
SENTINEL failover -&gt; OK
Sentinel promoted new master: 127.0.0.1:19111
Pinned app write after failover -&gt; ERROR: READONLY You can't write against a read only replica.

=== [BUGGY 2] CONFUSING QUORUM=1 WITH MAJORITY (3 SENTINELS, ONLY 1 ALIVE) ===
With quorum=1 but only 1/3 Sentinels alive -&gt; ckquorum: NOQUORUM 1 usable Sentinels. Not enough available Sentinels to reach the majority and authorize a failover</div>

<p>Output mong đợi từ <code>03-sentinel-fixed.mjs</code> (thời gian chuyển đổi và cổng bản chính mới trên máy bạn sẽ khác; đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===
master=labflow-master (127.0.0.1:19110) | flags=master | num-slaves=2 | num-other-sentinels=2 | quorum=2
SENTINEL ckquorum -&gt; OK 3 usable Sentinels. Quorum and failover authorization can be reached
Discovered peer sentinels=2 | replicas=2

=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===
Sentinel-aware app before failover: GET="ok-on-19110"

=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===
Failover completed in ~2420ms: 19110 -&gt; 19112
Pub/Sub event received -&gt; +switch-master: labflow-master 127.0.0.1 19110 127.0.0.1 19112
Sentinel-aware app after failover: SET ok | before="ok-on-19110" | after="ok-on-new-master"

=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===
Rewritten line in sentinel-1.conf -&gt; sentinel monitor labflow-master 127.0.0.1 19112 2

=== [STEP 5] QUORUM VS MAJORITY MATRIX ===
total=3 quorum=2 majority=2 alive=2 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=3 quorum=1 majority=2 alive=1 -&gt; ODOWN=true | failoverAuth=false | completes=false
total=5 quorum=2 majority=3 alive=3 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=5 quorum=3 majority=3 alive=2 -&gt; ODOWN=false | failoverAuth=false | completes=false</div>

<p><strong>Đạt khi:</strong> <code>SENTINEL ckquorum</code> báo đủ 3 Sentinel, sự kiện <code>+switch-master</code> nổ khi diễn tập, client <code>ioredis</code> hiểu Sentinel đọc được <code>before</code> và ghi được <code>after</code> trơn tru trên bản chính mới, tệp <code>sentinel-1.conf</code> tự cập nhật sang cổng mới, và cả 4 dòng ma trận quorum/đa số khớp chính xác.</p>

<h4>Nhiệm vụ 4 — Dựng Redis Cluster 6 nút và chữa lỗi MOVED, CROSSSLOT và nhãn băm dồn mảnh</h4>
<p><strong>Vì sao làm bước này:</strong> Redis Cluster chia không gian khoá thành 16.384 ô băm (hash slots) theo <code>CRC16(khoá) % 16384</code> và tự xử lý chuyển đổi theo từng mảnh mà không cần Sentinel (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Bài 11.4</a>). Trước khi đề xuất Cluster cho LabFlow, bạn phải tự tay nếm đủ các ràng buộc vĩnh viễn của nó: client thường dính chuyển hướng <code>MOVED</code>, lệnh nhiều khoá và Lua nhiều khoá hỏng với <code>CROSSSLOT</code>, <code>SELECT 1</code> bị cấm (<a href="/courses/redis/learn?lessonSlug=rd-2-5-db-lenh-khoa">Bài 2.5</a>), Pub/Sub cổ điển phát lan ra cả cụm (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Bài 8.1</a>), và một nhãn băm ẩu như <code>{labflow}</code> sẽ kéo cả cụm 6 nút quay về làm nút thắt cổ chai trên đúng 1 máy.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs</code> để nhìn cả bốn lỗi nổ thật trên cụm Cluster 6 nút (3 bản chính + 3 bản sao ở cổng <code>19120–19125</code>, cổng bus <code>19126–19131</code>).</li>
  <li>Lưu <code>chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code> (hàm <code>parseShards()</code> đọc <code>CLUSTER SHARDS</code> chuẩn Redis 7.0+, tên các khoá mẫu <code>meta</code>/<code>seats_left</code>/<code>equip</code>/<code>maint</code>/<code>last_booker</code>, vòng lặp rải 90 phòng và khung in Bước 1–5 đã điền sẵn):
    <ul>
      <li><code>TODO 1</code>: Viết <code>roomKey(roomId, field)</code> trả về <code>{room:&lt;roomId&gt;}:&lt;field&gt;</code> — gắn nhãn hẹp theo từng thực thể phòng để các thao tác nhiều khoá của cùng một phòng rơi vào chung một ô, trong khi các phòng khác nhau vẫn rải đều qua cả ba bản chính.</li>
      <li><code>TODO 2</code>: Tạo cụm 6 nút bằng <code>redis-cli --cluster create ... --cluster-replicas 1 --cluster-yes</code> và kết nối <code>new Redis.Cluster([...])</code> với <strong>ba nút mồi</strong> (<code>19120</code>, <code>19121</code>, <code>19122</code>). Khung sẽ chờ <code>cluster_state=ok</code> và in bản đồ mảnh qua lệnh <code>CLUSTER SHARDS</code> (Redis 7.0+).</li>
      <li><code>TODO 3</code>: Kiểm chứng <code>{room:a101}:meta</code> và <code>{room:a101}:seats_left</code> cùng băm về ô <code>9530</code> rồi chạy trơn tru <code>MSET</code>/<code>MGET</code> (<code>'Lab AI A101'</code>, <code>'10'</code>), <code>SADD</code>/<code>SINTER</code> (<code>equip</code> giao <code>maint</code> ra <code>'raspi'</code>), và Lua script giữ chỗ 2 khoá mà không bị <code>CROSSSLOT</code>.</li>
      <li><code>TODO 4</code>: Thử Sharded Pub/Sub của Redis 7.0+ trên kênh <code>{room:a101}:events</code> (ô <code>9530</code>). Vì kênh chia mảnh bám vào đúng bản chính giữ ô đó, bạn phải nối <code>sSubCli</code> trực tiếp vào nút <code>owner</code> tìm được từ <code>CLUSTER SHARDS</code> (cổng <code>19121</code> — nếu mở <code>new Redis()</code> đơn lẻ vào <code>:19120</code> sẽ dính ngay lỗi <code>MOVED 9530 127.0.0.1:19121</code>!), gọi <code>await sSubCli.ssubscribe(channel)</code> (trong <code>ioredis</code> 5.11.1 phải gọi <code>.ssubscribe()</code> chuyên dụng thay vì <code>.call('SSUBSCRIBE', ...)</code>), lắng nghe <code>'smessage'</code> và phát <code>'door-unlocked'</code> bằng <code>SPUBLISH</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Tệp khởi đầu 1 — lưu thành <code>chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs
// Tái hiện 4 lỗi làm hỏng mã ứng dụng khi chuyển lên Redis Cluster (Bài 11.4):
// (1) Client không hiểu cụm (single Redis) gọi khoá nằm ở nút khác -&gt; lỗi MOVED
// (2) Lệnh nhiều khoá (MSET, SINTER, Lua 2 khoá) không cùng ô -&gt; lỗi CROSSSLOT
// (3) SELECT 1 -&gt; lỗi ERR SELECT is not allowed in cluster mode
// (4) Hash tag quá rộng {labflow} cho toàn bộ khoá -&gt; 100% khoá dồn vào đúng 1 nút, 2 nút kia rỗng!
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-buggy');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

const nodes = [];
let singleCli = null;
let clusterCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  execFileSync('redis-cli', [
    '--cluster', 'create',
    ...DATA_PORTS.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;),
    '--cluster-replicas', '1',
    '--cluster-yes',
  ], { encoding: 'utf8' });

  await sleep(600);
  singleCli = new Redis({ host: '127.0.0.1', port: 19120, maxRetriesPerRequest: 1 });
  clusterCli = new Redis.Cluster(DATA_PORTS.slice(0, 3).map((p) =&gt; ({ host: '127.0.0.1', port: p })));

  console.log('=== [BUGGY 1] NON-CLUSTER CLIENT HITS MOVED ===');
  await clusterCli.set('labflow:room:a101:meta', 'capacity=30');
  await clusterCli.set('labflow:room:b202:meta', 'capacity=45');
  await clusterCli.set('labflow:room:c303:meta', 'capacity=20');
  // Tìm một khoá chắc chắn không nằm trên nút 19120 để thấy MOVED rõ ràng
  let movedMsg = 'none';
  for (const k of ['labflow:room:a101:meta', 'labflow:room:b202:meta', 'labflow:room:c303:meta', 'labflow:room:d404:meta']) {
    try {
      await singleCli.get(k);
    } catch (e) {
      movedMsg = &#96;GET &#36;{k} on :19120 -&gt; &#36;{e.message}&#96;;
      break;
    }
  }
  console.log(movedMsg);

  console.log('&#92;n=== [BUGGY 2] MULTI-KEY COMMANDS FAIL WITH CROSSSLOT ===');
  const slot1 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:meta');
  const slot2 = await clusterCli.call('CLUSTER', 'KEYSLOT', 'labflow:room:a101:bookings');
  console.log(&#96;KEYSLOT(labflow:room:a101:meta)=&#36;{slot1} | KEYSLOT(labflow:room:a101:bookings)=&#36;{slot2}&#96;);

  const tests = [
    ['MSET', () =&gt; clusterCli.mset('labflow:room:a101:meta', '30', 'labflow:room:a101:bookings', '5')],
    ['SINTER', () =&gt; clusterCli.sinter('labflow:tag:iot', 'labflow:tag:ai')],
    ['LUA 2 keys', () =&gt; clusterCli.eval('return {redis.call("GET", KEYS[1]), redis.call("GET", KEYS[2])}', 2, 'labflow:room:a101:meta', 'labflow:room:a101:bookings')],
  ];
  for (const [label, fn] of tests) {
    try {
      await fn();
      console.log(&#96;&#36;{label} -&gt; OK&#96;);
    } catch (e) {
      console.log(&#96;&#36;{label} -&gt; ERROR: &#36;{e.message}&#96;);
    }
  }

  console.log('&#92;n=== [BUGGY 3] SELECT 1 IS FORBIDDEN IN CLUSTER MODE ===');
  let selErr = 'none';
  try {
    await singleCli.call('SELECT', 1);
  } catch (e) {
    selErr = e.message;
  }
  console.log(&#96;SELECT 1 -&gt; ERROR: &#36;{selErr}&#96;);

  console.log('&#92;n=== [BUGGY 4] OVERBROAD HASH TAG {labflow} COLLAPSES ALL KEYS TO 1 SHARD ===');
  const tagSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', '{labflow}:room:r001');
  for (let i = 1; i &lt;= 90; i++) {
    await clusterCli.set(&#96;{labflow}:room:r&#36;{String(i).padStart(3, '0')}&#96;, 'ok');
  }
  const counts = [];
  for (const mNode of clusterCli.nodes('master')) {
    counts.push(await mNode.dbsize());
  }
  counts.sort((a, b) =&gt; b - a);
  console.log(&#96;All 90 {labflow}:* keys hashed to ONE slot (&#36;{tagSlot}) -&gt; master DBSIZE distribution (desc): [&#36;{counts.join(', ')}]&#96;);
} finally {
  if (singleCli) singleCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<p><strong>Tệp khởi đầu 2 — lưu thành <code>chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs
// Khung khởi đầu Nhiệm vụ 4 (Bài 11.4) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Chuyển kết quả CLUSTER SHARDS (Redis 7.0+) thành danh sách { start, end, host, port } của từng bản chính
function parseShards(rawShards) {
  const result = [];
  for (const entry of rawShards) {
    const shard = pairsToObj(entry);
    const shardNodes = (shard.nodes ?? []).map(pairsToObj);
    const master = shardNodes.find((n) =&gt; n.role === 'master');
    if (!master) continue;
    const host = master.endpoint || master.ip;
    const port = Number(master.port);
    for (let i = 0; i &lt; shard.slots.length; i += 2) {
      result.push({ start: Number(shard.slots[i]), end: Number(shard.slots[i + 1]), host, port });
    }
  }
  return result.sort((a, b) =&gt; a.start - b.start);
}

// TODO 1: Viết hàm roomKey(roomId, field) dùng hash tag hẹp theo thực thể &#96;{room:&lt;roomId&gt;}:&lt;field&gt;&#96;
function roomKey(roomId, field) {
  throw new Error('TODO 1: implement entity-scoped roomKey');
}

const nodes = [];
let clusterCli = null;
let sSubCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  // TODO 2:
  // (a) Chạy &#96;redis-cli --cluster create 127.0.0.1:19120 ... 127.0.0.1:19125 --cluster-replicas 1 --cluster-yes&#96;
  // (b) Chờ ~600ms rồi khởi tạo &#96;clusterCli = new Redis.Cluster([...])&#96; với 3 nút mồi (19120, 19121, 19122)
  throw new Error('TODO 2: create 6-node cluster and connect Redis.Cluster with 3 seed nodes');

  // Chờ cụm hội tụ hoàn toàn (cluster_state:ok)
  let cInfo = {};
  const readyEnd = Date.now() + 8000;
  while (Date.now() &lt; readyEnd) {
    cInfo = parseInfo(await clusterCli.call('CLUSTER', 'INFO'));
    if (cInfo.cluster_state === 'ok' &amp;&amp; cInfo.cluster_size === '3') break;
    await sleep(200);
  }

  console.log('=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===');
  console.log(&#96;cluster_state=&#36;{cInfo.cluster_state} | slots_assigned=&#36;{cInfo.cluster_slots_assigned} | known_nodes=&#36;{cInfo.cluster_known_nodes} | size=&#36;{cInfo.cluster_size}&#96;);
  const shards = parseShards(await clusterCli.call('CLUSTER', 'SHARDS'));
  for (const s of shards) {
    console.log(&#96;shard slots [&#36;{s.start}..&#36;{s.end}] -&gt; master &#36;{s.host}:&#36;{s.port} (&#36;{s.end - s.start + 1} slots)&#96;);
  }

  console.log('&#92;n=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===');
  const kMeta = roomKey('a101', 'meta');
  const kSeats = roomKey('a101', 'seats_left');
  const kEquip = roomKey('a101', 'equip');
  const kMaint = roomKey('a101', 'maint');
  const kLastBooker = roomKey('a101', 'last_booker');

  const sMeta = await clusterCli.call('CLUSTER', 'KEYSLOT', kMeta);
  const sSeats = await clusterCli.call('CLUSTER', 'KEYSLOT', kSeats);
  console.log(&#96;KEYSLOT(&#36;{kMeta})=&#36;{sMeta} | KEYSLOT(&#36;{kSeats})=&#36;{sSeats} | sameSlot=&#36;{sMeta === sSeats}&#96;);

  // TODO 3: Trên cùng ô 9530 của phòng a101:
  // - MSET kMeta='Lab AI A101', kSeats='10' rồi MGET [kMeta, kSeats] -&gt; mgetRes
  // - SADD kEquip ('oscilloscope', 'raspi', 'multimeter') và kMaint ('raspi', 'projector') rồi SINTER -&gt; shared
  // - Chạy Lua script 2 khoá (KEYS[1]=kSeats, KEYS[2]=kLastBooker, ARGV[1]='sv_cuong') giảm chỗ trống nếu &gt; 0 -&gt; remaining
  const reserveLua = &#96;
    local left = tonumber(redis.call('GET', KEYS[1]) or '0')
    if left &lt;= 0 then return -1 end
    redis.call('DECR', KEYS[1])
    redis.call('SET', KEYS[2], ARGV[1])
    return left - 1
  &#96;;
  let mgetRes = [];
  let shared = [];
  let remaining = -1;
  // ... điền lệnh MSET/MGET, SADD/SINTER và eval(reserveLua, ...) tại đây ...
  console.log(&#96;MGET=&#36;{JSON.stringify(mgetRes)} | SINTER=&#36;{JSON.stringify(shared)} | Lua reserve remaining=&#36;{remaining}&#96;);

  console.log('&#92;n=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===');
  for (let i = 1; i &lt;= 90; i++) {
    const id = &#96;r&#36;{String(i).padStart(3, '0')}&#96;;
    await clusterCli.set(roomKey(id, 'status'), 'open');
  }
  const perMaster = [];
  for (const mNode of clusterCli.nodes('master')) {
    perMaster.push(await mNode.dbsize());
  }
  const minKeys = Math.min(...perMaster);
  const maxKeys = Math.max(...perMaster);
  const slotCountA101 = await clusterCli.nodes('master')
    .reduce(async (accP, mNode) =&gt; {
      const acc = await accP;
      const c = await mNode.call('CLUSTER', 'COUNTKEYSINSLOT', sMeta);
      return acc + Number(c);
    }, Promise.resolve(0));
  console.log(&#96;3-master DBSIZE distribution: [&#36;{perMaster.join(', ')}] (min=&#36;{minKeys}, max=&#36;{maxKeys}, all&gt;0=&#36;{minKeys &gt; 0})&#96;);
  console.log(&#96;CLUSTER COUNTKEYSINSLOT &#36;{sMeta} ({room:a101}:*) = &#36;{slotCountA101}&#96;);

  console.log('&#92;n=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===');
  const checkOut = execFileSync('redis-cli', ['--cluster', 'check', '127.0.0.1:19120'], { encoding: 'utf8' });
  const checkSummary = checkOut.split('&#92;n').filter((l) =&gt; l.includes('[OK]')).map((l) =&gt; l.trim());
  for (const line of checkSummary) console.log(line);

  console.log('&#92;n=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===');
  const channel = '{room:a101}:events';
  const chSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', channel);
  const owner = shards.find((s) =&gt; chSlot &gt;= s.start &amp;&amp; chSlot &lt;= s.end);
  const received = [];
  // TODO 4: Mở sSubCli = new Redis({ host: owner.host, port: owner.port }) nối ĐÚNG nút giữ ô 9530
  // (nếu nối new Redis() vào :19120 sẽ dính lỗi MOVED 9530 127.0.0.1:19121!),
  // gọi await sSubCli.ssubscribe(channel), lắng nghe sự kiện 'smessage' đẩy &#96;&#36;{ch} =&gt; &#36;{msg}&#96; vào received,
  // rồi phát 'door-unlocked' bằng await clusterCli.call('SPUBLISH', channel, 'door-unlocked') và chờ 150ms.
  console.log(&#96;Sharded Pub/Sub slot=&#36;{chSlot} on :&#36;{owner.port} | received=&#36;{JSON.stringify(received)}&#96;);
} finally {
  if (sSubCli) sSubCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash"># 1. Tái hiện MOVED, CROSSSLOT, lỗi SELECT 1 và nhãn {labflow} gom 90 khoá về 1 mảnh
node chay/rd-lab-11/khoi-dau/04-cluster-buggy.mjs

# 2. Các lệnh CLI quan trọng khi làm việc với Cluster (CLUSTER SHARDS của Redis 7.0+)
redis-cli -c -p 19120 CLUSTER SHARDS
redis-cli -c -p 19120 CLUSTER KEYSLOT '{room:a101}:meta'
redis-cli --cluster check 127.0.0.1:19120
redis-cli --cluster call 127.0.0.1:19120 DBSIZE

# 3. Chạy bản đã hoàn thiện Nhiệm vụ 4
node chay/rd-lab-11/khoi-dau/04-cluster-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>04-cluster-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] NON-CLUSTER CLIENT HITS MOVED ===
GET labflow:room:a101:meta on :19120 -&gt; MOVED 10546 127.0.0.1:19121

=== [BUGGY 2] MULTI-KEY COMMANDS FAIL WITH CROSSSLOT ===
KEYSLOT(labflow:room:a101:meta)=10546 | KEYSLOT(labflow:room:a101:bookings)=8154
MSET -&gt; ERROR: CROSSSLOT Keys in request don't hash to the same slot
SINTER -&gt; ERROR: CROSSSLOT Keys in request don't hash to the same slot
LUA 2 keys -&gt; ERROR: CROSSSLOT Keys in request don't hash to the same slot

=== [BUGGY 3] SELECT 1 IS FORBIDDEN IN CLUSTER MODE ===
SELECT 1 -&gt; ERROR: ERR SELECT is not allowed in cluster mode

=== [BUGGY 4] OVERBROAD HASH TAG {labflow} COLLAPSES ALL KEYS TO 1 SHARD ===
All 90 {labflow}:* keys hashed to ONE slot (9139) -&gt; master DBSIZE distribution (desc): [91, 1, 1]</div>

<p>Output mong đợi từ <code>04-cluster-fixed.mjs</code> sau khi bạn hoàn thành:</p>
<div class="out">=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===
cluster_state=ok | slots_assigned=16384 | known_nodes=6 | size=3
shard slots [0..5460] -&gt; master 127.0.0.1:19120 (5461 slots)
shard slots [5461..10922] -&gt; master 127.0.0.1:19121 (5462 slots)
shard slots [10923..16383] -&gt; master 127.0.0.1:19122 (5461 slots)

=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===
KEYSLOT({room:a101}:meta)=9530 | KEYSLOT({room:a101}:seats_left)=9530 | sameSlot=true
MGET=["Lab AI A101","10"] | SINTER=["raspi"] | Lua reserve remaining=9

=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===
3-master DBSIZE distribution: [29, 34, 32] (min=29, max=34, all&gt;0=true)
CLUSTER COUNTKEYSINSLOT 9530 ({room:a101}:*) = 6

=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===
[OK] 95 keys in 3 masters.
[OK] All nodes agree about slots configuration.
[OK] All 16384 slots covered.

=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===
Sharded Pub/Sub slot=9530 on :19121 | received=["{room:a101}:events =&gt; door-unlocked"]</div>

<p><strong>Đạt khi:</strong> <code>cluster_state=ok</code> với đủ 16.384 ô trên 3 bản chính qua <code>CLUSTER SHARDS</code>, <code>{room:a101}:meta</code> và <code>{room:a101}:seats_left</code> đều rơi vào ô <code>9530</code>, <code>MGET</code>/<code>SINTER</code>/Lua chạy thành công, 90 phòng rải đều qua cả 3 bản chính (<code>all&gt;0=true</code>), <code>--cluster check</code> in đủ 3 dòng <code>[OK]</code>, và Sharded Pub/Sub nhận được <code>door-unlocked</code>.</p>

<h4>Nhiệm vụ 5 — Đo năng lực một máy, thu nhỏ RAM trước khi chia mảnh và chọn kiến trúc thành thật</h4>
<p><strong>Vì sao làm bước này:</strong> Phần lớn quyết định lên Cluster xuất phát từ nỗi lo chứ không từ phép đo (<a href="/courses/redis/learn?lessonSlug=rd-11-5-chon-kien-truc">Bài 11.5</a>). Một nhân Redis bình thường xử lý được ~100k+ phép/giây không pipeline và ~1 triệu phép/giây có pipeline, nên Bước 1–2 của cây quyết định luôn đối chiếu trực tiếp hai chỉ số đang sống là <code>used_memory_peak_human</code> (<code>INFO memory</code>) và <code>instantaneous_ops_per_sec</code> (<code>INFO stats</code>) với kết quả benchmark. Trước khi mua 6 máy, ba cách chữa rẻ tiền — đặt TTL (<a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Bài 2.2</a>), nén hash <code>listpack</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Bài 5.2</a>), và cắt trần Stream bằng <code>MAXLEN</code> (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Bài 8.2</a>) — thường xuyên đòi lại hơn 50% (thậm chí &gt;90%!) RAM tập dữ liệu mà chẳng phải gánh bất kỳ chi phí hệ phân tán nào.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs</code> để xem tập dữ liệu phình của LabFlow (1.500 phiên có <code>expires=0</code>, Stream IoT 4.000 mục không trần) và hàm tư vấn ngây thơ cứ gặp bất kỳ khối lượng việc nào cũng đòi dựng Cluster 6 nút.</li>
  <li>Lưu <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code> (đoạn nạp dữ liệu phình nền, tham số <code>312</code> byte cho <code>9.8M</code> phiên, mảng 4 object đầu vào <code>cases</code> và khung in Bước 1–4 đã điền sẵn):
    <ul>
      <li><code>TODO 1</code>: Viết <code>estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 })</code> chọn cỡ RAM máy ở mức đỉnh chừa 60–70% cho cú <code>fork</code>, chọn bậc kế tiếp trong <code>[2, 4, 8, 16, 32, 64, 128, 256]</code> GB.</li>
      <li><code>TODO 2</code>: Viết <code>recommendArchitecture(w)</code> trả về <code>{ choice, reason }</code> theo cây quyết định 4 bước (gồm luật "hai cái máy thắng một cái cụm" khi <code>w.mixedEvictionPolicies</code> đúng) cho 4 kịch bản thực tế của LabFlow.</li>
      <li><code>TODO 3</code>: Chạy <code>redis-benchmark</code> trên cổng <code>19132</code> cả không pipeline (<code>-c 25 -n 100000 -q</code>) lẫn có pipeline (<code>-P 16</code>), và đọc <code>instantaneous_ops_per_sec</code> từ <code>INFO stats</code> để biết cách so lưu lượng thật với trần một máy.</li>
      <li><code>TODO 4</code>: Sau khi khung đo sẵn <code>used_memory_dataset</code> trên tập dữ liệu phình, gọi <code>FLUSHALL</code> rồi nạp lại 1.500 phiên dạng hash gọn (<code>encoding=listpack</code>, TTL 3600 giây) và cắt Stream IoT 4.000 mục bằng <code>MAXLEN ~ 200</code>; đọc <code>used_memory_human</code>, <code>used_memory_peak_human</code> và <code>used_memory_dataset</code> từ <code>INFO memory</code> để chứng minh tiết kiệm &gt;50% RAM tập dữ liệu ổn định trên mọi hệ điều hành.</li>
    </ul>
  </li>
</ol>

<p><strong>Tệp khởi đầu 1 — lưu thành <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs
// Tái hiện 2 sai lầm phổ biến khi chọn kiến trúc mở rộng (Bài 11.5):
// (1) Chưa đo MEMORY USAGE / chưa dọn dữ liệu rác (khoá không TTL, stream IoT không MAXLEN, JSON phình)
//     nhưng đã kết luận "hết RAM rồi, lên Cluster 6 nút thôi!"
// (2) Hàm chọn kiến trúc ngây thơ cứ thấy "Redis chậm" hoặc "&gt;5.000 ops/s" là đòi lên Redis Cluster
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Hàm quyết định SAI: không kiểm RAM, không kiểm ops/s so với benchmark 1 máy, không tách workload
function naiveRecommend(workload) {
  if (workload.opsPerSec &gt; 5000 || workload.needsHa || workload.peakDataGB &gt; 2) {
    return 'Redis Cluster (6 nodes)';
  }
  return 'Single instance';
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [BUGGY 1] BLOATED DATASET (NO TTL, UNBOUNDED STREAM, FAT JSON) ===');
  const pipe = cli.pipeline();
  // 1.500 phiên đăng nhập cũ KHÔNG có TTL, nhồi thừa toàn bộ lịch sử trang
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  for (let i = 0; i &lt; 1500; i++) {
    pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession); // quên EX!
  }
  // 4.000 bản ghi cảm biến IoT đẩy vào Stream KHÔNG giới hạn MAXLEN
  for (let i = 0; i &lt; 4000; i++) {
    pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  }
  await pipe.exec();

  const mem = parseInfo(await cli.info('memory'));
  const ks = parseInfo(await cli.info('keyspace'));
  const sessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:stale:0');
  const streamBytes = await cli.call('MEMORY', 'USAGE', 'labflow:iot:temp');
  const streamLen = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Bloated session MEMORY USAGE = &#36;{sessBytes} bytes (NO TTL!)&#96;);
  console.log(&#96;Unbounded IoT stream: XLEN=&#36;{streamLen} | MEMORY USAGE=&#36;{streamBytes} bytes&#96;);
  console.log(&#96;Server used_memory=&#36;{mem.used_memory} (&#36;{mem.used_memory_human}) | keyspace=&#36;{ks.db0}&#96;);

  console.log('&#92;n=== [BUGGY 2] PREMATURE CLUSTER RECOMMENDATIONS ===');
  const workloads = [
    { name: 'LabFlow registration peak', peakDataGB: 3.5, opsPerSec: 18000, needsHa: true },
    { name: 'Cache (LRU) + Queue (noeviction)', peakDataGB: 4.0, opsPerSec: 15000, needsHa: false },
  ];
  for (const w of workloads) {
    console.log(&#96;&#36;{w.name} (&#36;{w.peakDataGB} GB, &#36;{w.opsPerSec} ops/s) -&gt; naive choice: &#36;{naiveRecommend(w)}  &lt;-- OVERKILL!&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}</code></pre>

<p><strong>Tệp khởi đầu 2 — lưu thành <code>chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs
// Khung khởi đầu Nhiệm vụ 5 (Bài 11.5) — Hoàn thành TODO 1..4 rồi chạy kiểm tra.
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// TODO 1: Viết hàm estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 })
// Trả về { peakDataMB, peakDataGB, requiredMachineRamGB, recommendedTierGB }
// trong đó requiredMachineRamGB = peakDataGB / targetUtilRatio, và recommendedTierGB chọn mức kế tiếp trong [2, 4, 8, 16, 32, 64, 128, 256]
function estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 }) {
  throw new Error('TODO 1: implement estimateCapacity');
}

// TODO 2: Viết hàm recommendArchitecture(w) theo cây quyết định 4 bước &amp; 5 kiến trúc của Bài 11.5
// Đầu vào w có thể chứa: { name, peakDataGB, sustainedWriteOpsPerSec, mixedEvictionPolicies, needsAutoFailover, preferManaged, needsBackupOffload, readHeavy, maxSingleMachineRamGB }
// Trả về object { choice, reason }:
// - mixedEvictionPolicies -&gt; choice: 'Two separate instances (or two Sentinel sets)'
// - peakDataGB &gt; (maxSingleMachineRamGB ?? 64) * 0.65 hoặc sustainedWriteOpsPerSec &gt; 60000 -&gt; choice: '4 · Redis Cluster'
// - needsAutoFailover -&gt; preferManaged ? '5 · Managed Redis (HA)' : '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)'
// - needsBackupOffload || readHeavy -&gt; '2 · Primary + Replica'
// - còn lại -&gt; '1 · Single instance'
function recommendArchitecture(w) {
  throw new Error('TODO 2: implement recommendArchitecture');
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===');
  const cleanBench = (raw) =&gt; raw
    .split(/&#92;r?&#92;n/)
    .map((l) =&gt; l.split('&#92;r').pop().trim())
    .filter((l) =&gt; /^(SET|GET):.*requests per second/.test(l))
    .join('&#92;n');
  // TODO 3: Chạy redis-benchmark trên 127.0.0.1:19132 không pipeline (-t set,get -n 100000 -c 25 -q)
  // và có pipeline (-P 16), rồi đọc instantaneous_ops_per_sec &amp; total_commands_processed từ &#96;await cli.info('stats')&#96;
  throw new Error('TODO 3: run redis-benchmark (plain vs -P 16) and read INFO stats');
  const benchPlain = '';
  const benchPipe = '';
  const liveStats = parseInfo(await cli.info('stats'));
  console.log('-- Without pipeline (-c 25, -n 100000):');
  console.log(benchPlain);
  console.log('-- With pipeline (-P 16):');
  console.log(benchPipe);
  console.log(&#96;Live INFO stats: instantaneous_ops_per_sec=&#36;{liveStats.instantaneous_ops_per_sec} | total_commands_processed=&#36;{liveStats.total_commands_processed}&#96;);

  console.log('&#92;n=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===');
  await cli.flushall();
  // Dữ liệu phình nền (trước tối ưu): 1.500 JSON phiên không TTL + Stream IoT 4.000 mục không trần
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  let pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession);
  for (let i = 0; i &lt; 4000; i++) pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  await pipe.exec();
  const memBefore = parseInfo(await cli.info('memory'));
  const beforeDatasetBytes = Number(memBefore.used_memory_dataset);

  // TODO 4: Áp dụng 3 tối ưu rẻ tiền sau khi gọi await cli.flushall():
  // (1) Nạp 1.500 phiên gọn dạng hash &#96;labflow:sess:&#36;{i}&#96; (uid='sv1042', role='student', room='A101') kèm EXPIRE 3600
  // (2) Nạp 4.000 bản ghi vào stream &#96;labflow:iot:temp&#96; với &#96;MAXLEN ~ 200&#96; (room='A101', temp='26.4')
  // Đo lại &#96;used_memory_dataset&#96;, &#96;used_memory_human&#96;, &#96;used_memory_peak_human&#96; từ &#96;INFO memory&#96; để xác nhận tiết kiệm &gt;50% RAM tập dữ liệu!
  const memAfter = parseInfo(await cli.info('memory'));
  const afterDatasetBytes = Number(memAfter.used_memory_dataset);
  const savedPct = (((beforeDatasetBytes - afterDatasetBytes) / beforeDatasetBytes) * 100).toFixed(1);

  const compactSessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:0');
  const compactEnc = await cli.call('OBJECT', 'ENCODING', 'labflow:sess:0');
  const bytesPerField = await cli.eval("return math.floor(redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1]))", 1, 'labflow:sess:0');
  const ksAfter = parseInfo(await cli.info('keyspace'));
  const xlenAfter = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Compact session hash: encoding=&#36;{compactEnc} | MEMORY USAGE=&#36;{compactSessBytes} bytes | ~&#36;{bytesPerField} bytes/field&#96;);
  console.log(&#96;Trimmed IoT stream XLEN=&#36;{xlenAfter} | keyspace=&#36;{ksAfter.db0}&#96;);
  console.log(&#96;INFO memory: used_memory_human=&#36;{memAfter.used_memory_human} | used_memory_peak_human=&#36;{memAfter.used_memory_peak_human} (peak=&#36;{memAfter.used_memory_peak} bytes)&#96;);
  console.log(&#96;Dataset RAM (used_memory_dataset): before=&#36;{beforeDatasetBytes} bytes -&gt; after=&#36;{afterDatasetBytes} bytes | saved=&#36;{savedPct}% (&gt;50% reclaimed without Cluster!)&#96;);

  console.log('&#92;n=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===');
  const cap1M = estimateCapacity({ bytesPerItem: Number(compactSessBytes), peakItems: 1_000_000, targetUtilRatio: 0.65 });
  const capPeak = estimateCapacity({ bytesPerItem: 312, peakItems: 9_800_000, targetUtilRatio: 0.65 });
  console.log(&#96;1M compact sessions (&#36;{compactSessBytes}B each): peak=&#36;{cap1M.peakDataMB} MB (&#36;{cap1M.peakDataGB} GB) -&gt; host tier=&#36;{cap1M.recommendedTierGB} GB&#96;);
  console.log(&#96;9.8M sessions (312B each): peak=&#36;{capPeak.peakDataGB} GB -&gt; need &#36;{capPeak.requiredMachineRamGB} GB -&gt; host tier=&#36;{capPeak.recommendedTierGB} GB&#96;);

  console.log('&#92;n=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===');
  const cases = [
    { name: '1. LabFlow on 6 GB VPS (normal)', peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true },
    { name: '2. LabFlow campus registration peak', peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true, preferManaged: false },
    { name: '3. Cache (allkeys-lru) + Queue (noeviction)', peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true },
    { name: '4. Multi-campus IoT (post-optimization)', peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 },
  ];
  for (const c of cases) {
    const rec = recommendArchitecture(c);
    console.log(&#96;&#36;{c.name} -&gt; &#36;{rec.choice} | why: &#36;{rec.reason}&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}</code></pre>

<pre><code class="language-bash"># 1. Tái hiện dữ liệu phình và đề xuất Cluster quá sớm
node chay/rd-lab-11/khoi-dau/05-capacity-arch-buggy.mjs

# 2. Lệnh redis-cli mẫu ở Bước 1-2 của cây quyết định (Bài 11.5)
redis-cli INFO memory | grep -E "used_memory_human|used_memory_peak_human|used_memory_dataset"
redis-cli INFO stats | grep instantaneous_ops_per_sec

# 3. Chạy bản đã hoàn thiện benchmark, thu nhỏ RAM và tính dung lượng Nhiệm vụ 5
node chay/rd-lab-11/khoi-dau/05-capacity-arch-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>05-capacity-arch-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] BLOATED DATASET (NO TTL, UNBOUNDED STREAM, FAT JSON) ===
Bloated session MEMORY USAGE = 1328 bytes (NO TTL!)
Unbounded IoT stream: XLEN=4000 | MEMORY USAGE=927328 bytes
Server used_memory=3829408 (3.65M) | keyspace=keys=1501,expires=0,avg_ttl=0,subexpiry=0

=== [BUGGY 2] PREMATURE CLUSTER RECOMMENDATIONS ===
LabFlow registration peak (3.5 GB, 18000 ops/s) -&gt; naive choice: Redis Cluster (6 nodes)  &lt;-- OVERKILL!
Cache (LRU) + Queue (noeviction) (4 GB, 15000 ops/s) -&gt; naive choice: Redis Cluster (6 nodes)  &lt;-- OVERKILL!</div>

<p>Output mong đợi từ <code>05-capacity-arch-fixed.mjs</code> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — số req/s và số byte chính xác trên máy bạn sẽ khác):</p>
<div class="out">=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===
-- Without pipeline (-c 25, -n 100000):
SET: 86805.56 requests per second, p50=0.151 msec
GET: 93457.94 requests per second, p50=0.151 msec
-- With pipeline (-P 16):
SET: 1098901.12 requests per second, p50=0.327 msec
GET: 990099.00 requests per second, p50=0.239 msec
Live INFO stats: instantaneous_ops_per_sec=172417 | total_commands_processed=400007

=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===
Compact session hash: encoding=listpack | MEMORY USAGE=96 bytes | ~32 bytes/field
Trimmed IoT stream XLEN=200 | keyspace=keys=1501,expires=1500,avg_ttl=0,subexpiry=0
INFO memory: used_memory_human=1.21M | used_memory_peak_human=3.75M (peak=3930448 bytes)
Dataset RAM (used_memory_dataset): before=2929055 bytes -&gt; after=249783 bytes | saved=91.5% (&gt;50% reclaimed without Cluster!)

=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===
1M compact sessions (96B each): peak=91.6 MB (0.09 GB) -&gt; host tier=2 GB
9.8M sessions (312B each): peak=2.85 GB -&gt; need 4.38 GB -&gt; host tier=8 GB

=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===
1. LabFlow on 6 GB VPS (normal) -&gt; 2 · Primary + Replica | why: Offload BGSAVE forks and read-only queries to replica; manual failover acceptable
2. LabFlow campus registration peak -&gt; 3 · Sentinel (1 master + 2 replicas + 3 Sentinels) | why: Fits 1 host and throughput; automatic failover required without human wake-up
3. Cache (allkeys-lru) + Queue (noeviction) -&gt; Two separate instances (or two Sentinel sets) | why: Separate volatile/allkeys cache from noeviction queue — simpler and safer than one Cluster
4. Multi-campus IoT (post-optimization) -&gt; 4 · Redis Cluster | why: Peak data (95 GB) exceeds 65% of single host (41.6 GB)</div>

<p><strong>Đạt khi:</strong> Benchmark có pipeline nhanh gấp nhiều lần không pipeline, đã đọc <code>instantaneous_ops_per_sec</code> và <code>used_memory_peak_human</code>, phiên gọn mã hoá <code>listpack</code> với <code>expires=1500</code>, Stream IoT cắt còn <code>~200</code> mục giúp giảm &gt;50% <code>used_memory_dataset</code>, phép tính dung lượng chừa khoảng trống cho <code>fork</code>, và cả 4 khối lượng việc nhận đúng kiến trúc tương ứng.</p>

<h4>Nhiệm vụ 6 — Diễn tập sự cố trước cao điểm: chẩn đoán và vá 5 lỗi mở rộng ẩn</h4>
<p><strong>Vì sao làm bước này:</strong> Ở môi trường production thật, lỗi mở rộng hiếm khi báo sai cú pháp lúc khởi động — chúng nằm im cho tới khi mạng chớp, bản sao tắt, hoặc failover xảy ra lúc 3 giờ sáng. Tệp <code>chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code> chạy năm bài kiểm tự động thật trên nhân bản, an toàn ghi, failover 3 Sentinel thật, Cluster 3 bản chính thật và bộ chọn kiến trúc. Hiện tại cả năm đều FAIL.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code> rồi đọc kỹ từng triệu chứng <code>[FAIL]</code> — mỗi mục ứng với một bài của Chương 11 (từ 11.1 tới 11.5).</li>
  <li>Tự chẩn đoán nguyên nhân gốc từ output lỗi và chỉ sửa năm phần <code>TODO 1–5</code> ở đầu tệp (không sửa bộ kiểm tự động phía dưới):
    <ul>
      <li><code>TODO 1</code> (Bài 11.1): Chẩn đoán vì sao bản sao kẹt ở trạng thái <code>down</code> và vì sao cú đứt mạng ngắn gây đồng bộ đầy đủ thay vì đồng bộ một phần trong <code>REPL_CONFIG</code>.</li>
      <li><code>TODO 2</code> (Bài 11.2): Chẩn đoán vì sao một lệnh <code>WAIT</code> bất khả thi vẫn báo thành công và vì sao mất 1 bản sao khiến bản chính từ chối ghi trong <code>SAFETY_CONFIG</code> và <code>criticalWrite()</code>.</li>
      <li><code>TODO 3</code> (Bài 11.3): Chẩn đoán vì sao client ứng dụng dính lỗi <code>READONLY</code> ngay sau khi Sentinel thăng cấp thành công bản chính mới trong <code>createAppClientForSentinel()</code>.</li>
      <li><code>TODO 4</code> (Bài 11.4): Chẩn đoán vì sao <code>MSET</code> dính <code>CROSSSLOT</code> trong khi 60 khoá phòng rải lại dồn hết vào đúng 1 bản chính (<code>[0,60,0]</code>) trong <code>buildRoomPairKeys()</code> và <code>buildSpreadRoomKey()</code>.</li>
      <li><code>TODO 5</code> (Bài 11.5): Chẩn đoán vì sao <code>planScalingDecision(w)</code> chỉ khớp 1/4 tình huống LabFlow và cài đặt đúng cây quyết định 4 bước thành thật.</li>
    </ul>
  </li>
</ol>

<p><strong>Tệp khởi đầu — lưu thành <code>chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs
// Nhiệm vụ 6 — Chẩn đoán &amp; vá 5 lỗi mở rộng ẩn của LabFlow trước đợt cao điểm (Bản khởi đầu: 0/5 passed)
// Chạy thử để thấy cả 5 mục FAIL, sau đó sửa đúng 5 chỗ TODO 1..5 để đạt AUDIT RESULT: 5/5 passed!
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-audit-06');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// =========================================================================
// CẤU HÌNH &amp; HÀM CẦN KIỂM TOÁN — CHẨN ĐOÁN VÀ SỬA 5 PHẦN TODO BÊN DƯỚI
// (Chạy script trước để đọc triệu chứng [FAIL] của từng Check 1..5)
// =========================================================================

// TODO 1 (Bài 11.1): Chẩn đoán và sửa cấu hình nhân bản cho Check 1
const REPL_CONFIG = {
  backlogSize: '16384',
  disklessSync: 'no',
  masterPassword: 'labflow-audit-pw',
  replicaMasterAuth: 'wrong-pw',
};

// TODO 2 (Bài 11.2): Chẩn đoán và sửa cấu hình an toàn ghi + hàm criticalWrite cho Check 2
const SAFETY_CONFIG = {
  minReplicasToWrite: 1,
  minReplicasMaxLag: 1,
  replicaCount: 1,
};
async function criticalWrite(masterCli, key, val, requiredReplicas) {
  await masterCli.set(key, val);
  await masterCli.call('WAIT', requiredReplicas, 200);
  return { ok: true, acked: requiredReplicas };
}

// TODO 3 (Bài 11.3): Chẩn đoán và sửa cách khởi tạo client ứng dụng cho Check 3
function createAppClientForSentinel(masterPort, sentinelPorts, masterName) {
  return new Redis({ host: '127.0.0.1', port: masterPort, maxRetriesPerRequest: 2 });
}

// TODO 4 (Bài 11.4): Chẩn đoán và sửa hai hàm đặt tên khoá Cluster cho Check 4
function buildRoomPairKeys(roomId) {
  return {
    metaKey: &#96;labflow:room:&#36;{roomId}:meta&#96;,
    seatsKey: &#96;labflow:seats:&#36;{roomId}:left&#96;,
  };
}
function buildSpreadRoomKey(roomId) {
  return &#96;{global}:room:&#36;{roomId}:status&#96;;
}

// TODO 5 (Bài 11.5): Chẩn đoán và sửa hàm tư vấn kiến trúc cho Check 5
function planScalingDecision(w) {
  return '4 · Redis Cluster';
}

// =========================================================================
// BỘ KIỂM TOÁN TỰ ĐỘNG — KHÔNG SỬA PHẦN BÊN DƯỚI
// =========================================================================
function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((c) =&gt; {
    if (blocked) { c.destroy(); return; }
    const u = net.connect(targetPort, '127.0.0.1');
    sockets.add(c); sockets.add(u);
    c.pipe(u); u.pipe(c);
    const clean = () =&gt; { sockets.delete(c); sockets.delete(u); c.destroy(); u.destroy(); };
    c.on('error', clean); u.on('error', clean); c.on('close', clean); u.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitUp(cli, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    const info = parseInfo(await cli.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return true;
    await sleep(100);
  }
  return false;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return { tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}

let passed = 0;
function report(num, title, ok, detail) {
  if (ok) passed++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] Check &#36;{num} — &#36;{title}: &#36;{detail}&#96;);
}

// --- CHECK 1: Replication backlog + masterauth + partial resync ---
{
  const d1 = path.join(TMP, 'c1');
  fs.mkdirSync(&#96;&#36;{d1}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{d1}/r&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d1}/m&#96;, '--requirepass', REPL_CONFIG.masterPassword, '--repl-diskless-sync-delay', '0']);
  const r = await batRedisTam(19135, ['--dir', &#96;&#36;{d1}/r&#96;]);
  const proxy = await startTcpProxy(19146, 19134);
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, password: REPL_CONFIG.masterPassword, maxRetriesPerRequest: 2 });
  const rCli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  try {
    await mCli.config('SET', 'repl-backlog-size', REPL_CONFIG.backlogSize);
    await mCli.config('SET', 'repl-diskless-sync', REPL_CONFIG.disklessSync);
    await rCli.config('SET', 'masterauth', REPL_CONFIG.replicaMasterAuth);
    await rCli.call('REPLICAOF', '127.0.0.1', '19146');
    const up = await waitUp(rCli, 1200);
    let ok = false;
    let detail = 'replica link stuck down (check masterauth)';
    if (up) {
      const sBefore = parseInfo(await mCli.info('stats'));
      proxy.cut();
      await sleep(100);
      const p = mCli.pipeline();
      for (let i = 0; i &lt; 40; i++) p.set(&#96;audit:b:&#36;{i}&#96;, 'y'.repeat(2048));
      await p.exec();
      proxy.restore();
      await sleep(1000);
      await waitUp(rCli, 2000);
      const sAfter = parseInfo(await mCli.info('stats'));
      const fullDelta = Number(sAfter.sync_full) - Number(sBefore.sync_full);
      const partDelta = Number(sAfter.sync_partial_ok) - Number(sBefore.sync_partial_ok);
      const bl = Number((await mCli.config('GET', 'repl-backlog-size'))[1]);
      const dl = (await mCli.config('GET', 'repl-diskless-sync'))[1];
      ok = bl &gt;= 67108864 &amp;&amp; dl === 'yes' &amp;&amp; fullDelta === 0 &amp;&amp; partDelta &gt;= 1;
      detail = &#96;backlog=&#36;{bl} diskless=&#36;{dl} fullDelta=&#36;{fullDelta} partialDelta=&#36;{partDelta}&#96;;
    }
    report(1, 'Replication auth, backlog &amp; partial resync (11.1)', ok, detail);
  } finally {
    mCli.disconnect(); rCli.disconnect();
    await proxy.close();
    await Promise.all([m.tat(), r.tat()]);
  }
}

// --- CHECK 2: min-replicas-to-write + WAIT return value ---
{
  const d2 = path.join(TMP, 'c2');
  fs.mkdirSync(&#96;&#36;{d2}/m&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d2}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const reps = [];
  const rClis = [];
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
  try {
    for (let i = 0; i &lt; SAFETY_CONFIG.replicaCount; i++) {
      const p = 19135 + i;
      fs.mkdirSync(&#96;&#36;{d2}/r&#36;{i}&#96;, { recursive: true });
      reps.push(await batRedisTam(p, ['--dir', &#96;&#36;{d2}/r&#36;{i}&#96;]));
      const c = new Redis({ host: '127.0.0.1', port: p, maxRetriesPerRequest: 2 });
      rClis.push(c);
      await c.call('REPLICAOF', '127.0.0.1', '19134');
      await waitUp(c, 3000);
    }
    await mCli.config('SET', 'min-replicas-to-write', String(SAFETY_CONFIG.minReplicasToWrite));
    await mCli.config('SET', 'min-replicas-max-lag', String(SAFETY_CONFIG.minReplicasMaxLag));
    // Kiểm WAIT khi yêu cầu nhiều hơn số bản sao đang có (5) -&gt; phải trả ok=false!
    const impossibleWait = await criticalWrite(mCli, 'audit:w1', 'v1', 5);
    // Tắt 1 bản sao -&gt; với &gt;=2 bản sao, master vẫn phải ghi được sau khi quá max-lag
    rClis[0].disconnect();
    await reps[0].tat();
    await sleep(1600);
    let writeAfterLoss = 'OK';
    try {
      await mCli.set('audit:w2', 'still-alive');
    } catch (e) {
      writeAfterLoss = e.message;
    }
    const ok = SAFETY_CONFIG.replicaCount &gt;= 2 &amp;&amp; impossibleWait.ok === false &amp;&amp; writeAfterLoss === 'OK';
    report(2, 'min-replicas-to-write resilience &amp; WAIT check (11.2)', ok, &#96;replicas=&#36;{SAFETY_CONFIG.replicaCount} wait(5).ok=&#36;{impossibleWait.ok} writeAfter1Loss="&#36;{writeAfterLoss}"&#96;);
  } finally {
    mCli.disconnect();
    for (const c of rClis) c.disconnect();
    await Promise.all([m.tat(), ...reps.map((x) =&gt; x.tat())]);
  }
}

// --- CHECK 3: Sentinel failover with Sentinel-aware app client ---
{
  const sDir = path.join(TMP, 'sent');
  fs.mkdirSync(&#96;&#36;{sDir}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r1&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r2&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{sDir}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const r1 = await batRedisTam(19135, ['--dir', &#96;&#36;{sDir}/r1&#96;]);
  const r2 = await batRedisTam(19136, ['--dir', &#96;&#36;{sDir}/r2&#96;]);
  const r1Cli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  const r2Cli = new Redis({ host: '127.0.0.1', port: 19136, maxRetriesPerRequest: 2 });
  const sPorts = [19137, 19138, 19139];
  const sProcs = [];
  let s1Cli = null;
  let appCli = null;
  try {
    await r1Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await r2Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await Promise.all([waitUp(r1Cli), waitUp(r2Cli)]);
    for (let i = 0; i &lt; sPorts.length; i++) {
      const cp = path.join(sDir, &#96;s-&#36;{i}.conf&#96;);
      fs.writeFileSync(cp, &#96;port &#36;{sPorts[i]}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{sDir}&#92;nsentinel monitor audit-master 127.0.0.1 19134 2&#92;nsentinel down-after-milliseconds audit-master 2000&#92;nsentinel failover-timeout audit-master 15000&#92;nsentinel parallel-syncs audit-master 1&#92;n&#96;);
      sProcs.push(await startSentinel(sPorts[i], cp));
    }
    s1Cli = new Redis({ host: '127.0.0.1', port: 19137, maxRetriesPerRequest: 2 });
    const end = Date.now() + 7000;
    while (Date.now() &lt; end) {
      const arr = await s1Cli.call('SENTINEL', 'master', 'audit-master');
      const obj = Object.fromEntries(Array.from({ length: arr.length / 2 }, (_, i) =&gt; [arr[i * 2], arr[i * 2 + 1]]));
      if (Number(obj['num-slaves']) &gt;= 2 &amp;&amp; Number(obj['num-other-sentinels']) &gt;= 2) break;
      await sleep(200);
    }
    appCli = createAppClientForSentinel(19134, sPorts, 'audit-master');
    await appCli.set('audit:s:before', 'ok');
    await s1Cli.call('SENTINEL', 'failover', 'audit-master');
    const oldMasterCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
    const foEnd = Date.now() + 12000;
    let newPort = '19134';
    while (Date.now() &lt; foEnd) {
      const addr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'audit-master');
      const oldInfo = await oldMasterCli.info('replication');
      if (addr[1] !== '19134' &amp;&amp; oldInfo.includes('role:slave')) { newPort = addr[1]; break; }
      await sleep(250);
    }
    oldMasterCli.disconnect();
    await sleep(600);
    let afterRes = 'OK';
    try {
      await appCli.set('audit:s:after', 'ok-new-master');
    } catch (e) {
      afterRes = e.message;
    }
    const ok = newPort !== '19134' &amp;&amp; afterRes === 'OK';
    report(3, 'Sentinel-aware client survives failover (11.3)', ok, &#96;newMaster=:&#36;{newPort} appWrite="&#36;{afterRes}"&#96;);
  } finally {
    if (appCli) appCli.disconnect();
    if (s1Cli) s1Cli.disconnect();
    r1Cli.disconnect(); r2Cli.disconnect();
    await Promise.all(sProcs.map((x) =&gt; x.tat()));
    await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  }
}

// --- CHECK 4: Cluster multi-key hash tag + even shard distribution ---
{
  const cDir = path.join(TMP, 'clu');
  fs.mkdirSync(cDir, { recursive: true });
  const cPorts = [19140, 19141, 19142];
  const cBus = [19143, 19144, 19145];
  const cNodes = [];
  let cCli = null;
  try {
    for (let i = 0; i &lt; 3; i++) {
      const d = path.join(cDir, &#96;n-&#36;{cPorts[i]}&#96;);
      fs.mkdirSync(d, { recursive: true });
      cNodes.push(await batRedisTam(cPorts[i], [
        '--dir', d,
        '--cluster-enabled', 'yes',
        '--cluster-port', String(cBus[i]),
        '--cluster-config-file', &#96;nodes-&#36;{cPorts[i]}.conf&#96;,
        '--cluster-node-timeout', '3000',
      ]));
    }
    execFileSync('redis-cli', ['--cluster', 'create', ...cPorts.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;), '--cluster-replicas', '0', '--cluster-yes'], { encoding: 'utf8' });
    await sleep(500);
    cCli = new Redis.Cluster(cPorts.map((p) =&gt; ({ host: '127.0.0.1', port: p })));
    const { metaKey, seatsKey } = buildRoomPairKeys('a101');
    let msetStatus = 'OK';
    try {
      await cCli.mset(metaKey, 'Lab A101', seatsKey, '12');
    } catch (e) {
      msetStatus = e.message;
    }
    for (let i = 1; i &lt;= 60; i++) {
      await cCli.set(buildSpreadRoomKey(&#96;r&#36;{String(i).padStart(3, '0')}&#96;), 'open');
    }
    const sizes = [];
    for (const mn of cCli.nodes('master')) sizes.push(await mn.dbsize());
    const spreadOk = sizes.every((n) =&gt; n &gt;= 10);
    const ok = msetStatus === 'OK' &amp;&amp; spreadOk;
    report(4, 'Cluster entity hash tags &amp; even distribution (11.4)', ok, &#96;MSET="&#36;{msetStatus}" shardSizes=[&#36;{sizes.join(',')}]&#96;);
  } finally {
    if (cCli) cCli.disconnect();
    await Promise.all(cNodes.map((n) =&gt; n.tat()));
  }
}

// --- CHECK 5: Honest scaling architecture decision matrix ---
{
  const suite = [
    { w: { peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true }, expect: '2 · Primary + Replica' },
    { w: { peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true }, expect: '3 · Sentinel' },
    { w: { peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true }, expect: 'Two separate instances' },
    { w: { peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 }, expect: '4 · Redis Cluster' },
  ];
  const hits = suite.filter((t) =&gt; String(planScalingDecision(t.w)).startsWith(t.expect)).length;
  const ok = hits === suite.length;
  report(5, 'Honest capacity &amp; architecture decisions (11.5)', ok, &#96;matched=&#36;{hits}/&#36;{suite.length}&#96;);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/5 passed&#96;);</code></pre>

<pre><code class="language-bash"># 1. Chạy bộ kiểm khởi đầu (cả 5 mục FAIL)
node chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs

# 2. Sau khi chẩn đoán và vá TODO 1..5, chạy lại tới khi đạt 5/5 passed
node chay/rd-lab-11/khoi-dau/06-scaling-audit.mjs</code></pre>

<p>Output mong đợi TRƯỚC khi sửa (bản khởi đầu <code>06-scaling-audit.mjs</code>):</p>
<div class="out">[FAIL] Check 1 — Replication auth, backlog &amp; partial resync (11.1): replica link stuck down (check masterauth)
[FAIL] Check 2 — min-replicas-to-write resilience &amp; WAIT check (11.2): replicas=1 wait(5).ok=true writeAfter1Loss="NOREPLICAS Not enough good replicas to write."
[FAIL] Check 3 — Sentinel-aware client survives failover (11.3): newMaster=:19135 appWrite="READONLY You can't write against a read only replica."
[FAIL] Check 4 — Cluster entity hash tags &amp; even distribution (11.4): MSET="CROSSSLOT Keys in request don't hash to the same slot" shardSizes=[0,60,0]
[FAIL] Check 5 — Honest capacity &amp; architecture decisions (11.5): matched=1/4

AUDIT RESULT: 0/5 passed</div>

<p>Output mong đợi SAU khi sửa (cả 5 mục đều PASS):</p>
<div class="out">[PASS] Check 1 — Replication auth, backlog &amp; partial resync (11.1): backlog=67108864 diskless=yes fullDelta=0 partialDelta=1
[PASS] Check 2 — min-replicas-to-write resilience &amp; WAIT check (11.2): replicas=2 wait(5).ok=false writeAfter1Loss="OK"
[PASS] Check 3 — Sentinel-aware client survives failover (11.3): newMaster=:19136 appWrite="OK"
[PASS] Check 4 — Cluster entity hash tags &amp; even distribution (11.4): MSET="OK" shardSizes=[21,21,20]
[PASS] Check 5 — Honest capacity &amp; architecture decisions (11.5): matched=4/4

AUDIT RESULT: 5/5 passed</div>

<p><strong>Đạt khi:</strong> Cả năm dòng kiểm đều in <code>[PASS]</code> và dòng cuối in <code>AUDIT RESULT: 5/5 passed</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Coi nhân bản trần là sẵn sàng cao và không bao giờ mất dữ liệu.</strong> Bản sao chép dữ liệu một cách bất đồng bộ; nó không bao giờ tự thăng cấp khi bản chính chết, và không cứu được lượt ghi vừa trả <code>+OK</code> ngay trước cú sập. Tệ hơn, bật <code>min-replicas-to-write 1</code> khi chỉ có <em>đúng một</em> bản sao sẽ nhân đôi điểm hỏng: mất bản sao duy nhất là bản chính khoẻ mạnh cũng từ chối mọi lượt ghi với <code>NOREPLICAS</code>. Luôn chạy ít nhất hai bản sao khi đặt <code>min-replicas-to-write 1</code>, luôn kiểm tra giá trị trả về của <code>WAIT</code>/<code>WAITAOF</code>, và dùng Sentinel (hoặc sổ tay diễn tập kỹ) nếu cần chuyển đổi.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Dựng Sentinel rất đẹp nhưng để ứng dụng ghim cứng IP bản chính (hoặc để script deploy ghi đè <code>sentinel.conf</code>).</strong> Sentinel là nơi cung cấp cấu hình: nếu Express vẫn nối thẳng vào <code>10.0.1.5:6379</code>, Sentinel thăng cấp bản sao xong đẹp như mơ còn app của bạn chết cứng với lỗi <code>READONLY</code> hoặc mất kết nối. Luôn truyền danh sách Sentinel cho thư viện khách (hoặc đi qua proxy bám Sentinel — tuyệt đối không dùng DNS CNAME vì bị lưu đệm rất lâu), không bao giờ ghi đè tệp <code>sentinel.conf</code> mà Sentinel tự viết lại, và nhớ rằng <code>quorum 1</code> trên 3 Sentinel vẫn cần <strong>đa số</strong> (2 trên 3) mới được phép chuyển đổi.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Đòi lên Redis Cluster vì máy chậm, hoặc chữa CROSSSLOT bằng một nhãn băm toàn cục.</strong> Cluster chỉ giải tốt đúng một việc: tập dữ liệu vượt RAM một máy (hoặc lượt ghi vượt một nhân). Nếu Redis chậm ở mức 18.000 lệnh/giây và 4 GB RAM, thủ phạm gần như chắc chắn là lệnh <code>O(N)</code> hoặc thiếu TTL — chia thành 6 nút chỉ tạo ra 6 nút mà nút nào cũng khựng vì <code>KEYS</code>. Còn khi thật sự phải dùng Cluster, tuyệt đối đừng dán <code>{global}</code> hay <code>{labflow}</code> lên mọi khoá để né <code>CROSSSLOT</code>: mọi khoá chung nhãn sẽ dồn hết vào một ô trên đúng một bản chính, biến cụm 6 nút trở lại thành một cái máy đơn lẻ.</p>
</div>

<ul>
  <li><strong>Triệu chứng:</strong> Bản sao cứ vài phút lại đứt và kích hoạt <code>FULLRESYNC</code>, làm RAM bản chính vọt lên. <strong>Nguyên nhân:</strong> <code>repl-backlog-size</code> mặc định 1 MB chỉ đủ chứa khoảng 1 giây ghi trên máy bận, hoặc <code>client-output-buffer-limit replica</code> ngắt bản sao truyền chậm. <strong>Cách sửa:</strong> Nâng <code>repl-backlog-size</code> lên <code>64mb</code>+ theo tốc độ ghi &times; thời gian đứt tệ nhất, gắn bản sao lúc vắng với 60–70% khoảng trống RAM, và theo dõi <code>sync_full</code> đối chiếu <code>sync_partial_ok</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>WAITAOF 1 1 1000</code> thỉnh thoảng trả <code>replicas=0</code> dù đã bật AOF trên bản sao. <strong>Nguyên nhân:</strong> Với <code>appendfsync everysec</code>, chu kỳ fsync xuống đĩa diễn ra mỗi ~1 giây nên hạn chờ 1000 ms dễ hết giờ sớm hơn vài mili-giây. <strong>Cách sửa:</strong> Đặt hạn chờ đủ dư (ví dụ 2000–2500 ms) và chỉ dùng <code>WAITAOF</code> cho số ít lượt ghi thật sự đáng tốn một vòng xuống đĩa.</li>
  <li><strong>Triệu chứng:</strong> Gọi <code>client.call('SSUBSCRIBE', channel)</code> ném <code>TypeError</code> trong <code>ioredis</code> 5.11.1, hoặc đăng ký kênh trên cổng <code>19120</code> dính lỗi <code>MOVED</code>. <strong>Nguyên nhân:</strong> <code>ioredis</code> quản lý đăng ký Sharded Pub/Sub qua phương thức riêng <code>client.ssubscribe(channel)</code>, và Sharded Pub/Sub định tuyến mỗi kênh tới đúng bản chính giữ ô CRC16 của kênh đó. <strong>Cách sửa:</strong> Tra nút giữ ô từ <code>CLUSTER SHARDS</code>, nối <code>sSubCli</code> vào đúng bản chính đó, gọi <code>await sSubCli.ssubscribe(channel)</code> và lắng nghe sự kiện <code>smessage</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Khi kẹt mới mở dần từng bậc gợi ý.</p>

<details><summary>Gợi ý 1 — Câu hỏi gợi mở và lệnh kiểm tra cho từng nhiệm vụ</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Cổng trung gian nào đứng giữa <code>replica1</code> và bản chính <code>19101</code> để <code>proxy.cut()</code> thật sự cắt được đường nhân bản? Vì sao <code>replica2</code> cũng không thể đồng bộ nếu bạn chỉ đặt <code>masterauth</code> trên <code>replica1</code>? Hãy đối chiếu <code>INFO replication</code> (<code>master_link_status</code>, <code>connected_slaves</code>) và <code>INFO stats</code> (<code>sync_full</code> vs <code>sync_partial_ok</code>).</li>
  <li><strong>Nhiệm vụ 2:</strong> Lệnh <code>WAIT</code> trả về ngoại lệ hay một số nguyên khi chưa đủ <em>N</em> bản sao xác nhận trong hạn chờ? Bộ đọc cần lưu thông tin gì theo từng người dùng để chỉ ghim người vừa ghi về bản chính? Và khi không có proxy TCP, trỏ <code>REPLICAOF</code> tới đâu để ép bản sao mất liên kết ngay lập tức?</li>
  <li><strong>Nhiệm vụ 3:</strong> Trong <code>sentinel.conf</code>, vì sao phải khai báo bản chính trước khi đặt các mốc thời gian chờ? Số nguyên nhỏ nhất lớn hơn một nửa tổng số Sentinel được tính thế nào? Và nếu client vẫn nối cứng vào cổng <code>19110</code> thì làm sao nó biết Sentinel vừa thăng cấp cổng nào?</li>
  <li><strong>Nhiệm vụ 4:</strong> Khi tên khoá có cặp ngoặc <code>{...}</code>, Cluster đem phần chữ nào đi băm CRC16? Chạy <code>CLUSTER SHARDS</code> và <code>CLUSTER KEYSLOT</code> để xác định nút bản chính nào giữ ô <code>9530</code> trước khi đăng ký nghe <code>{room:a101}:events</code>.</li>
  <li><strong>Nhiệm vụ 5:</strong> Vì sao nên so <code>used_memory_dataset</code> (thay vì chỉ tổng <code>used_memory</code>) trước và sau khi thu gọn? Trong cây quyết định 4 bước, cần kiểm tra điều gì đầu tiên khi cache (<code>allkeys-lru</code>) và hàng đợi (<code>noeviction</code>) bị nhồi chung, và làm sao quy đổi RAM tập dữ liệu ở mức đỉnh sang RAM máy theo luật chừa 60–70% cho <code>fork</code>?</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức, khung hàm và cấu hình client chính xác</summary>
<pre><code class="language-javascript">// Nhiệm vụ 1 — tính cỡ backlog và cấu hình bản chính
const recommendBacklogMB = (mbPerSec, maxSec, factor = 2) =&gt; Math.max(64, Math.ceil(mbPerSec * maxSec * factor));
await mCli.config('SET', 'repl-backlog-size', '64mb');
await mCli.config('SET', 'repl-diskless-sync', 'yes');
// replica1 -&gt; REPLICAOF 127.0.0.1 19105 (qua proxy); replica2 -&gt; masterauth SECRET + REPLICAOF 127.0.0.1 19102

// Nhiệm vụ 2 — kiểm tra giá trị trả về của WAIT &amp; ghim đọc-thấy-cái-mình-vừa-ghi
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  if (timeoutMs &lt;= 0) throw new Error('timeoutMs must be &gt; 0');
  await masterCli.set(key, value);
  const acked = await masterCli.call('WAIT', requiredReplicas, timeoutMs);
  return { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas };
}
// Trong createPinnedReader: lưu lastWriteByUser = new Map();
// khi ghi: lastWriteByUser.set(userId, Date.now());
// khi đọc: const useMaster = Date.now() - (lastWriteByUser.get(userId) ?? 0) &lt; pinWindowMs;

// Nhiệm vụ 3 — công thức đa số &amp; client ioredis hiểu Sentinel
const majority = Math.floor(totalSentinels / 2) + 1;
const sentinelApp = new Redis({
  sentinels: [
    { host: '127.0.0.1', port: 19113 },
    { host: '127.0.0.1', port: 19114 },
    { host: '127.0.0.1', port: 19115 },
  ],
  name: 'labflow-master',
});

// Nhiệm vụ 4 — nhãn băm hẹp theo thực thể &amp; nối subscriber vào nút giữ ô
const roomKey = (roomId, field) =&gt; &#96;{room:&#36;{roomId}}:&#36;{field}&#96;;
// sSubCli = new Redis({ host: owner.host, port: owner.port }); await sSubCli.ssubscribe(channel);

// Nhiệm vụ 5 — tính cỡ RAM máy ở mức đỉnh theo mục tiêu 65%
const requiredMachineRamGB = peakDataGB / targetUtilRatio;</code></pre>
</details>

<details><summary>Gợi ý 3 — Danh sách vá chính xác cả 5 mục trong Nhiệm vụ 6 (06-scaling-audit.mjs)</summary>
<ol>
  <li><code>REPL_CONFIG</code>: đặt <code>backlogSize: '64mb'</code>, <code>disklessSync: 'yes'</code> và <code>replicaMasterAuth: 'labflow-audit-pw'</code>.</li>
  <li><code>SAFETY_CONFIG</code> + <code>criticalWrite</code>: đặt <code>replicaCount: 2</code> và trả về <code>{ ok: acked &gt;= requiredReplicas, acked }</code> từ kết quả thật của <code>await masterCli.call('WAIT', requiredReplicas, 200)</code>.</li>
  <li><code>createAppClientForSentinel</code>: trả về <code>new Redis({ sentinels: sentinelPorts.map((port) =&gt; ({ host: '127.0.0.1', port })), name: masterName, maxRetriesPerRequest: 5 })</code>.</li>
  <li><code>buildRoomPairKeys</code> &amp; <code>buildSpreadRoomKey</code>: trả về <code>{ metaKey: &#96;{room:&#36;{roomId}}:meta&#96;, seatsKey: &#96;{room:&#36;{roomId}}:left&#96; }</code> và <code>&#96;{room:&#36;{roomId}}:status&#96;</code>.</li>
  <li><code>planScalingDecision(w)</code>: kiểm <code>w.mixedEvictionPolicies</code> &rarr; <code>'Two separate instances (cache vs queue)'</code>; rồi <code>peakDataGB &gt; capGB || sustainedWriteOpsPerSec &gt; 60000</code> &rarr; <code>'4 · Redis Cluster'</code>; rồi <code>needsAutoFailover</code> &rarr; <code>'3 · Sentinel ...'</code>; rồi <code>needsBackupOffload || readHeavy</code> &rarr; <code>'2 · Primary + Replica'</code>; còn lại <code>'1 · Single instance'</code>.</li>
</ol>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Nhân bản có xác thực, backlog 64 MB, dây chuyền &amp; đồng bộ một phần (11.1)</td><td>1.5</td><td><code>01-replication-fixed.mjs</code> in <code>master_link_status=up</code>, dây chuyền <code>connected_slaves=1</code> trên replica1, <code>sync_full_delta=0 | sync_partial_ok_delta=1</code>, và thăng cấp <code>REPLICAOF NO ONE</code> giữ nguyên <code>b202="booked"</code></td></tr>
    <tr><td>Nhiệm vụ 2 — Kiểm WAIT/WAITAOF, 2 bản sao cho min-replicas-to-write &amp; ghim đọc (11.2)</td><td>1.5</td><td><code>02-repl-limits-fixed.mjs</code> kiểm giá trị <code>WAIT</code> (<code>ok=false</code> khi req=3), đạt <code>WAITAOF local=1, replicas=1</code>, sống sót khi mất 1/2 bản sao, ghim <code>sv01</code>, và trả <code>MASTERDOWN</code> khi <code>stale=no</code></td></tr>
    <tr><td>Nhiệm vụ 3 — Diễn tập 3 Sentinel, client hiểu Sentinel &amp; bảng quorum/đa số (11.3)</td><td>2</td><td><code>03-sentinel-fixed.mjs</code> đạt <code>ckquorum</code>, bắt <code>+switch-master</code>, ghi tiếp bằng <code>ioredis</code> sau failover, kiểm <code>sentinel.conf</code> tự viết lại, và in đúng 4 dòng bảng quorum/đa số</td></tr>
    <tr><td>Nhiệm vụ 4 — Cluster 6 nút, CLUSTER SHARDS, nhãn băm thực thể &amp; Sharded Pub/Sub (11.4)</td><td>2</td><td><code>04-cluster-fixed.mjs</code> đạt <code>cluster_state=ok</code>, đọc <code>CLUSTER SHARDS</code>, chạy <code>MGET</code>/<code>SINTER</code>/Lua trên ô <code>9530</code> không <code>CROSSSLOT</code>, rải 90 phòng đều trên 3 bản chính (<code>min&gt;0</code>), đạt <code>--cluster check</code> và nhận tin <code>SPUBLISH</code></td></tr>
    <tr><td>Nhiệm vụ 5 — Benchmark 1 máy, INFO stats/memory, giảm &gt;50% RAM &amp; tính dung lượng (11.5)</td><td>1.5</td><td><code>05-capacity-arch-fixed.mjs</code> đo benchmark thường vs <code>-P 16</code> cùng <code>instantaneous_ops_per_sec</code> và <code>used_memory_peak_human</code>, tiết kiệm &gt;50% <code>used_memory_dataset</code> bằng <code>listpack</code> + TTL + <code>MAXLEN ~ 200</code>, tính cỡ máy ở mức đỉnh 65%, và khớp 4/4 bài toán kiến trúc</td></tr>
    <tr><td>Nhiệm vụ 6 — Kiểm toán mở rộng trước cao điểm (vá sạch 5 lỗi ẩn Chương 11)</td><td>1.5</td><td><code>06-scaling-audit.mjs</code> chuyển từ <code>0/5 passed</code> sang <code>AUDIT RESULT: 5/5 passed</code> mà không sửa bộ kiểm tự động</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 11 script tự tắt sạch tiến trình và xoá thư mục tạm trong <code>finally</code> không để lại lỗi</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là trọn vẹn mã lời giải chạy được cùng output chạy thật và giải thích vì sao cho cả sáu nhiệm vụ.</p>

<h4>Lời giải 1 — <code>01-replication-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 01-replication-fixed.mjs
// Lời giải Nhiệm vụ 1 (Bài 11.1):
// - Cấu hình bản chính có xác thực + repl-backlog-size 64mb + diskless sync
// - Gắn bản sao 1 có masterauth (master_link_status:up), đo chênh lệch offset
// - Dựng nhân bản dây chuyền (cascade): master -&gt; replica1 -&gt; replica2
// - Chứng minh đứt mạng ngắn + ghi 100 KB với backlog 64 MB -&gt; đồng bộ một phần (sync_partial_ok tăng, sync_full KHÔNG tăng)
// - Thăng cấp bản sao bằng REPLICAOF NO ONE và giữ nguyên dữ liệu
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const SECRET = 'labflow-repl-secret-2026';
const TMP = path.resolve('chay/rd-lab-11/.tmp-repl-01-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((client) =&gt; {
    if (blocked) { client.destroy(); return; }
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(client); sockets.add(upstream);
    client.pipe(upstream); upstream.pipe(client);
    const clean = () =&gt; { sockets.delete(client); sockets.delete(upstream); client.destroy(); upstream.destroy(); };
    client.on('error', clean); upstream.on('error', clean);
    client.on('close', clean); upstream.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// Tính cỡ backlog khuyến nghị từ tốc độ ghi (MB/s) và thời gian đứt mạng tệ nhất (giây)
function recommendBacklogMB(writeMBPerSec, maxDisconnectSec, safetyFactor = 2) {
  return Math.max(64, Math.ceil(writeMBPerSec * maxDisconnectSec * safetyFactor));
}

const master = await batRedisTam(19101, ['--dir', &#96;&#36;{TMP}/m&#96;, '--requirepass', SECRET]);
const replica1 = await batRedisTam(19102, ['--dir', &#96;&#36;{TMP}/r1&#96;, '--requirepass', SECRET]);
const replica2 = await batRedisTam(19103, ['--dir', &#96;&#36;{TMP}/r2&#96;]);
const proxy = await startTcpProxy(19105, 19101);

const mCli = new Redis({ host: '127.0.0.1', port: 19101, password: SECRET, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19102, password: SECRET, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19103, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===');
  await mCli.config('SET', 'repl-backlog-size', '64mb');
  await mCli.config('SET', 'repl-diskless-sync', 'yes');
  await mCli.config('SET', 'repl-diskless-sync-delay', '0'); // 0s cho demo nhanh; production dùng 5s để gom nhiều bản sao
  const cfg = pairsToObj(await mCli.config('GET', 'repl-backlog-size', 'repl-diskless-sync', 'repl-diskless-load', 'repl-ping-replica-period'));
  console.log(&#96;repl-backlog-size=&#36;{cfg['repl-backlog-size']} | repl-diskless-sync=&#36;{cfg['repl-diskless-sync']} | repl-diskless-load=&#36;{cfg['repl-diskless-load']} | ping-period=&#36;{cfg['repl-ping-replica-period']}s&#96;);
  console.log(&#96;Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend &#36;{recommendBacklogMB(1, 20, 2)} MB&#96;);

  console.log('&#92;n=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===');
  await r1Cli.config('SET', 'masterauth', SECRET);
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19105');
  const r1Info = await waitReplicaOnline(r1Cli);
  await mCli.set('labflow:room:a101:status', 'available');
  await sleep(150);
  const mInfo = parseInfo(await mCli.info('replication'));
  const r1Info2 = parseInfo(await r1Cli.info('replication'));
  const lagBytes = Number(mInfo.master_repl_offset) - Number(r1Info2.slave_repl_offset);
  console.log(&#96;replica1: role=&#36;{r1Info.role} | master_link_status=&#36;{r1Info.master_link_status} | slave_read_only=&#36;{r1Info.slave_read_only}&#96;);
  console.log(&#96;offset lag: master_offset&gt;=replica_offset | lag_bytes=&#36;{lagBytes} | replica1 GET="&#36;{await r1Cli.get('labflow:room:a101:status')}"&#96;);

  console.log('&#92;n=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===');
  await r2Cli.config('SET', 'masterauth', SECRET);
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19102');
  const r2Info = await waitReplicaOnline(r2Cli);
  await mCli.set('labflow:room:b202:status', 'booked');
  await sleep(450);
  const mInfoCascade = parseInfo(await mCli.info('replication'));
  const r1InfoCascade = parseInfo(await r1Cli.info('replication'));
  console.log(&#96;master connected_slaves=&#36;{mInfoCascade.connected_slaves} | replica1 connected_slaves=&#36;{r1InfoCascade.connected_slaves}&#96;);
  console.log(&#96;replica2 role=&#36;{r2Info.role} | master_port=&#36;{r2Info.master_port} | GET b202="&#36;{await r2Cli.get('labflow:room:b202:status')}"&#96;);

  console.log('&#92;n=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===');
  const statsBefore = parseInfo(await mCli.info('stats'));
  proxy.cut();
  await sleep(150);
  const payload = 'x'.repeat(2048);
  const pipe = mCli.pipeline();
  for (let i = 0; i &lt; 50; i++) pipe.set(&#96;labflow:burst:&#36;{i}&#96;, payload);
  await pipe.exec();
  proxy.restore();
  await sleep(1200);
  await waitReplicaOnline(r1Cli);
  const statsAfter = parseInfo(await mCli.info('stats'));
  const fullDelta = Number(statsAfter.sync_full) - Number(statsBefore.sync_full);
  const partialDelta = Number(statsAfter.sync_partial_ok) - Number(statsBefore.sync_partial_ok);
  console.log(&#96;Reconnect result: sync_full_delta=&#36;{fullDelta} | sync_partial_ok_delta=&#36;{partialDelta} | sync_partial_err=&#36;{statsAfter.sync_partial_err}&#96;);
  console.log(&#96;replica2 synced burst:49 length=&#36;{(await r2Cli.get('labflow:burst:49'))?.length ?? 0}&#96;);

  console.log('&#92;n=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===');
  await r2Cli.call('REPLICAOF', 'NO', 'ONE');
  const promoted = parseInfo(await r2Cli.info('replication'));
  await r2Cli.set('labflow:promoted:check', 'writable-now');
  console.log(&#96;replica2 after promote: role=&#36;{promoted.role} | preserved b202="&#36;{await r2Cli.get('labflow:room:b202:status')}" | new write="&#36;{await r2Cli.get('labflow:promoted:check')}"&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await proxy.close();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>
<p>Output chạy thật:</p>
<div class="out">=== [STEP 1] TUNE MASTER BACKLOG &amp; DISKLESS SYNC ===
repl-backlog-size=67108864 | repl-diskless-sync=yes | repl-diskless-load=disabled | ping-period=10s
Sizing rule (1 MB/s write, 20s outage, 2x safety) -&gt; recommend 64 MB

=== [STEP 2] ATTACH REPLICA 1 WITH masterauth &amp; MEASURE OFFSET LAG ===
replica1: role=slave | master_link_status=up | slave_read_only=1
offset lag: master_offset&gt;=replica_offset | lag_bytes=0 | replica1 GET="available"

=== [STEP 3] CASCADE REPLICA (MASTER -&gt; REPLICA 1 -&gt; REPLICA 2) ===
master connected_slaves=1 | replica1 connected_slaves=1
replica2 role=slave | master_port=19102 | GET b202="booked"

=== [STEP 4] BRIEF OUTAGE + 100 KB BURST -&gt; PARTIAL RESYNC (NO FULLRESYNC) ===
Reconnect result: sync_full_delta=0 | sync_partial_ok_delta=1 | sync_partial_err=1
replica2 synced burst:49 length=2048

=== [STEP 5] PROMOTE REPLICA 2 WITH REPLICAOF NO ONE ===
replica2 after promote: role=master | preserved b202="booked" | new write="writable-now"</div>
<p><strong>Vì sao cách này đúng:</strong> Nâng <code>repl-backlog-size</code> lên <code>64mb</code> giữ trọn đợt ghi 100 KB lúc đứt proxy nằm gọn trong vòng đệm của bản chính, nên <code>replica1</code> nối lại bằng đồng bộ một phần giá rẻ (<code>sync_full_delta=0</code>, <code>sync_partial_ok_delta=1</code>) mà không ép bản chính <code>fork</code>. Đặt <code>masterauth</code> trên cả hai bản sao giúp dây chuyền có xác thực luôn lên <code>up</code>, và <code>REPLICAOF NO ONE</code> thăng cấp <code>replica2</code> gọn gàng mà không mất dữ liệu đang giữ.</p>

<h4>Lời giải 2 — <code>02-repl-limits-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 02-repl-limits-fixed.mjs
// Lời giải Nhiệm vụ 2 (Bài 11.2):
// - Viết hàm safeWriteWithWait() luôn kiểm tra giá trị trả về của WAIT (timeout &gt; 0)
// - Dùng WAITAOF 1 1 2500 trên cụm bật AOF để xác nhận cả fsync tại chỗ và trên bản sao
// - Chạy ít nhất 2 bản sao khi bật min-replicas-to-write 1 -&gt; mất 1 bản sao vẫn ghi bình thường
// - Cấu hình replica-serve-stale-data no cho dữ liệu không được phép đọc ôi khi đứt link
// - Thực hiện read-your-own-writes pinning (ghim lượt đọc vào bản chính ngay sau khi ghi)
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP_AOF = path.resolve('chay/rd-lab-11/.tmp-aof-02');
fs.rmSync(TMP_AOF, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP_AOF}/r2&#96;, { recursive: true });

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function waitReplicaOnline(replica, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() &lt; end) {
    const info = parseInfo(await replica.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return info;
    await sleep(100);
  }
  return parseInfo(await replica.info('replication'));
}

// Ghi kèm WAIT và kiểm tra giá trị trả về (timeoutMs phải &gt; 0, không bao giờ dùng 0)
async function safeWriteWithWait(masterCli, key, value, requiredReplicas, timeoutMs) {
  if (timeoutMs &lt;= 0) throw new Error('timeoutMs must be &gt; 0 (WAIT with 0 blocks forever)');
  await masterCli.set(key, value);
  const acked = await masterCli.call('WAIT', requiredReplicas, timeoutMs);
  return { ok: acked &gt;= requiredReplicas, acked, required: requiredReplicas };
}

// Bộ đọc tôn trọng read-your-own-writes: ghim user về master trong windowMs sau khi ghi
function createPinnedReader(masterCli, replicaCli, pinWindowMs = 3000) {
  const lastWriteByUser = new Map();
  return {
    async writeProfile(userId, key, val) {
      await masterCli.set(key, val);
      lastWriteByUser.set(userId, Date.now());
    },
    async readProfile(userId, key) {
      const last = lastWriteByUser.get(userId) ?? 0;
      const useMaster = Date.now() - last &lt; pinWindowMs;
      const val = await (useMaster ? masterCli : replicaCli).get(key);
      return { source: useMaster ? 'master-pinned' : 'replica', value: val };
    },
  };
}

const master = await batRedisTam(19104, ['--dir', &#96;&#36;{TMP_AOF}/m&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec', '--repl-diskless-sync-delay', '0']);
const replica1 = await batRedisTam(19105, ['--dir', &#96;&#36;{TMP_AOF}/r1&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);
const replica2 = await batRedisTam(19106, ['--dir', &#96;&#36;{TMP_AOF}/r2&#96;, '--appendonly', 'yes', '--appendfsync', 'everysec']);

const mCli = new Redis({ host: '127.0.0.1', port: 19104, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19105, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19106, maxRetriesPerRequest: 2 });

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19104');
  await Promise.all([waitReplicaOnline(r1Cli), waitReplicaOnline(r2Cli)]);

  console.log('=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===');
  const w2 = await safeWriteWithWait(mCli, 'labflow:booking:9101', 'confirmed', 2, 500);
  const w3 = await safeWriteWithWait(mCli, 'labflow:booking:9102', 'confirmed', 3, 200);
  console.log(&#96;WAIT(req=2, 2 replicas online): ok=&#36;{w2.ok} | acked=&#36;{w2.acked}/&#36;{w2.required}&#96;);
  console.log(&#96;WAIT(req=3, 2 replicas online): ok=&#36;{w3.ok} | acked=&#36;{w3.acked}/&#36;{w3.required} (handled cleanly, not ignored)&#96;);

  console.log('&#92;n=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===');
  await mCli.set('labflow:booking:9103', 'paid-durable');
  const [localFsync, replicaFsync] = await mCli.call('WAITAOF', 1, 1, 2500);
  console.log(&#96;WAITAOF 1 1 2500 -&gt; local=&#36;{localFsync}, replicas=&#36;{replicaFsync}&#96;);

  console.log('&#92;n=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===');
  await mCli.config('SET', 'min-replicas-to-write', '1');
  await mCli.config('SET', 'min-replicas-max-lag', '2');
  // Tắt replica 2 -&gt; vẫn còn replica 1 nên master tiếp tục nhận ghi
  r2Cli.disconnect();
  await replica2.tat();
  await sleep(2500);
  const writeSurvived = await mCli.set('labflow:booking:9104', 'still-writable-with-1-left');
  const mInfo = parseInfo(await mCli.info('replication'));
  console.log(&#96;After replica2 died: connected_slaves=&#36;{mInfo.connected_slaves} | master SET -&gt; &#36;{writeSurvived}&#96;);

  console.log('&#92;n=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===');
  const reader = createPinnedReader(mCli, r1Cli, 3000);
  await reader.writeProfile('sv01', 'labflow:profile:sv01', '{"room":"C303"}');
  const readOwn = await reader.readProfile('sv01', 'labflow:profile:sv01');
  await sleep(100);
  const readOther = await reader.readProfile('sv02', 'labflow:profile:sv01');
  console.log(&#96;User sv01 right after write: source=&#36;{readOwn.source} | value=&#36;{readOwn.value}&#96;);
  console.log(&#96;User sv02 (no recent write): source=&#36;{readOther.source} | value=&#36;{readOther.value}&#96;);

  console.log('&#92;n=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===');
  await r1Cli.config('SET', 'replica-serve-stale-data', 'no');
  // Trỏ replica1 vào một cổng không có master để ép mất liên kết
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19109');
  await sleep(300);
  let staleErr = 'none';
  try {
    await r1Cli.get('labflow:profile:sv01');
  } catch (e) {
    staleErr = e.message;
  }
  console.log(&#96;replica-serve-stale-data=no while link down -&gt; &#36;{staleErr}&#96;);
} finally {
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all([master.tat(), replica1.tat(), replica2.tat()]);
  fs.rmSync(TMP_AOF, { recursive: true, force: true });
}</code></pre>
<p>Output chạy thật:</p>
<div class="out">=== [STEP 1] WAIT WITH EXPLICIT RETURN-VALUE CHECK ===
WAIT(req=2, 2 replicas online): ok=true | acked=2/2
WAIT(req=3, 2 replicas online): ok=false | acked=2/3 (handled cleanly, not ignored)

=== [STEP 2] WAITAOF (LOCAL AOF + 1 REPLICA AOF FSYNC) ===
WAITAOF 1 1 2500 -&gt; local=1, replicas=1

=== [STEP 3] min-replicas-to-write 1 WITH 2 REPLICAS SURVIVES 1 LOSS ===
After replica2 died: connected_slaves=1 | master SET -&gt; OK

=== [STEP 4] READ-YOUR-OWN-WRITES PINNING ===
User sv01 right after write: source=master-pinned | value={"room":"C303"}
User sv02 (no recent write): source=replica | value={"room":"C303"}

=== [STEP 5] replica-serve-stale-data no REJECTS READS WHEN LINK IS DOWN ===
replica-serve-stale-data=no while link down -&gt; MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.</div>
<p><strong>Vì sao cách này đúng:</strong> Kiểm tra rõ ràng số nguyên <code>WAIT</code> trả về so với <code>requiredReplicas</code> (và cấm <code>timeoutMs &lt;= 0</code>) biến việc thiếu bản sao thành kết quả <code>ok: false</code> tường minh; <code>WAITAOF 1 1 2500</code> đủ dư cho nhịp <code>appendfsync everysec</code>; chạy 2 bản sao giúp <code>min-replicas-to-write 1</code> không tự làm sập ghi khi mất 1 bản sao; ghim theo người dùng giữ tính đọc-thấy-cái-mình-vừa-ghi; và <code>replica-serve-stale-data no</code> từ chối đọc ôi bằng <code>MASTERDOWN</code> khi đứt liên kết.</p>

<h4>Lời giải 3 — <code>03-sentinel-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 03-sentinel-fixed.mjs
// Lời giải Nhiệm vụ 3 (Bài 11.3):
// - Dựng cụm 1 master + 2 replicas + 3 Sentinel (quorum=2, parallel-syncs=1)
// - Kiểm tra SENTINEL master, SENTINEL replicas, SENTINEL sentinels, SENTINEL ckquorum
// - Kết nối bằng ioredis hiểu Sentinel (truyền danh sách sentinels + name, KHÔNG ghim master IP)
// - Lắng nghe kênh Pub/Sub +switch-master trong lúc diễn tập SENTINEL failover
// - Chứng minh ioredis tự chuyển sang master mới &amp; ghi thành công, và sentinel.conf tự viết lại
// - Hàm analyzeQuorumAndMajority() tính đúng quorum vs đa số cho nhiều kích cỡ cụm Sentinel
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-sentinel-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{TMP}/m&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r1&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{TMP}/r2&#96;, { recursive: true });

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Tính phân biệt Quorum (tuyên ODOWN) và Majority (cho phép trưởng nhóm thực hiện failover)
function analyzeQuorumAndMajority(totalSentinels, quorum, aliveSentinels) {
  const majority = Math.floor(totalSentinels / 2) + 1;
  return {
    totalSentinels,
    quorum,
    majority,
    aliveSentinels,
    canReachOdown: aliveSentinels &gt;= quorum,
    canAuthorizeFailover: aliveSentinels &gt;= majority,
    canCompleteFailover: aliveSentinels &gt;= quorum &amp;&amp; aliveSentinels &gt;= majority,
  };
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return {
    port,
    tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }),
  };
}

function writeSentinelConf(idx, port, masterPort, quorum) {
  const confPath = path.join(TMP, &#96;sentinel-&#36;{idx}.conf&#96;);
  const content = [
    &#96;port &#36;{port}&#96;,
    &#96;bind 127.0.0.1&#96;,
    &#96;protected-mode yes&#96;,
    &#96;dir &#36;{TMP}&#96;,
    &#96;sentinel monitor labflow-master 127.0.0.1 &#36;{masterPort} &#36;{quorum}&#96;,
    &#96;sentinel down-after-milliseconds labflow-master 2000&#96;,
    &#96;sentinel failover-timeout labflow-master 15000&#96;,
    &#96;sentinel parallel-syncs labflow-master 1&#96;,
    '',
  ].join('&#92;n');
  fs.writeFileSync(confPath, content);
  return confPath;
}

const m = await batRedisTam(19110, ['--dir', &#96;&#36;{TMP}/m&#96;, '--repl-diskless-sync-delay', '0']);
const r1 = await batRedisTam(19111, ['--dir', &#96;&#36;{TMP}/r1&#96;]);
const r2 = await batRedisTam(19112, ['--dir', &#96;&#36;{TMP}/r2&#96;]);

const mCli = new Redis({ host: '127.0.0.1', port: 19110, maxRetriesPerRequest: 2 });
const r1Cli = new Redis({ host: '127.0.0.1', port: 19111, maxRetriesPerRequest: 2 });
const r2Cli = new Redis({ host: '127.0.0.1', port: 19112, maxRetriesPerRequest: 2 });

let sentinels = [];
let s1Cli = null;
let sSub = null;
let sentinelApp = null;

try {
  await r1Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await r2Cli.call('REPLICAOF', '127.0.0.1', '19110');
  await sleep(400);

  const confs = [19113, 19114, 19115].map((p, i) =&gt; writeSentinelConf(i + 1, p, 19110, 2));
  sentinels = await Promise.all([19113, 19114, 19115].map((p, i) =&gt; startSentinel(p, confs[i])));

  s1Cli = new Redis({ host: '127.0.0.1', port: 19113, maxRetriesPerRequest: 2 });
  const deadline = Date.now() + 8000;
  let masterState = {};
  while (Date.now() &lt; deadline) {
    masterState = pairsToObj(await s1Cli.call('SENTINEL', 'master', 'labflow-master'));
    if (Number(masterState['num-slaves']) &gt;= 2 &amp;&amp; Number(masterState['num-other-sentinels']) &gt;= 2) break;
    await sleep(250);
  }

  console.log('=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===');
  const addrBefore = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
  const ck = await s1Cli.call('SENTINEL', 'ckquorum', 'labflow-master');
  const peers = await s1Cli.call('SENTINEL', 'sentinels', 'labflow-master');
  const reps = await s1Cli.call('SENTINEL', 'replicas', 'labflow-master');
  console.log(&#96;master=&#36;{masterState.name} (&#36;{addrBefore[0]}:&#36;{addrBefore[1]}) | flags=&#36;{masterState.flags} | num-slaves=&#36;{masterState['num-slaves']} | num-other-sentinels=&#36;{masterState['num-other-sentinels']} | quorum=&#36;{masterState.quorum}&#96;);
  console.log(&#96;SENTINEL ckquorum -&gt; &#36;{ck}&#96;);
  console.log(&#96;Discovered peer sentinels=&#36;{peers.length} | replicas=&#36;{reps.length}&#96;);

  console.log('&#92;n=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===');
  const switchEvents = [];
  sSub = new Redis({ host: '127.0.0.1', port: 19113 });
  await sSub.psubscribe('+switch-master');
  sSub.on('pmessage', (_pat, ch, msg) =&gt; switchEvents.push(&#96;&#36;{ch}: &#36;{msg}&#96;));

  sentinelApp = new Redis({
    sentinels: [
      { host: '127.0.0.1', port: 19113 },
      { host: '127.0.0.1', port: 19114 },
      { host: '127.0.0.1', port: 19115 },
    ],
    name: 'labflow-master',
    maxRetriesPerRequest: 5,
  });
  await sentinelApp.set('labflow:booking:before', 'ok-on-19110');
  console.log(&#96;Sentinel-aware app before failover: GET="&#36;{await sentinelApp.get('labflow:booking:before')}"&#96;);

  console.log('&#92;n=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===');
  const t0 = Date.now();
  await s1Cli.call('SENTINEL', 'failover', 'labflow-master');
  let addrAfter = addrBefore;
  const foEnd = Date.now() + 12000;
  while (Date.now() &lt; foEnd) {
    addrAfter = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'labflow-master');
    if (addrAfter[1] !== addrBefore[1] &amp;&amp; switchEvents.length &gt; 0) break;
    await sleep(200);
  }
  const failoverMs = Date.now() - t0;
  await sleep(500); // để ioredis nhận +switch-master và chuyển kết nối
  await sentinelApp.set('labflow:booking:after', 'ok-on-new-master');
  const afterVal = await sentinelApp.get('labflow:booking:after');
  const beforeStillThere = await sentinelApp.get('labflow:booking:before');
  console.log(&#96;Failover completed in ~&#36;{failoverMs}ms: &#36;{addrBefore[1]} -&gt; &#36;{addrAfter[1]}&#96;);
  console.log(&#96;Pub/Sub event received -&gt; &#36;{switchEvents[0]}&#96;);
  console.log(&#96;Sentinel-aware app after failover: SET ok | before="&#36;{beforeStillThere}" | after="&#36;{afterVal}"&#96;);

  console.log('&#92;n=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===');
  const rewrittenLine = fs.readFileSync(confs[0], 'utf8').split('&#92;n').find((l) =&gt; l.startsWith('sentinel monitor '));
  console.log(&#96;Rewritten line in sentinel-1.conf -&gt; &#36;{rewrittenLine}&#96;);

  console.log('&#92;n=== [STEP 5] QUORUM VS MAJORITY MATRIX ===');
  for (const [tot, q, alive] of [[3, 2, 2], [3, 1, 1], [5, 2, 3], [5, 3, 2]]) {
    const res = analyzeQuorumAndMajority(tot, q, alive);
    console.log(&#96;total=&#36;{res.totalSentinels} quorum=&#36;{res.quorum} majority=&#36;{res.majority} alive=&#36;{res.aliveSentinels} -&gt; ODOWN=&#36;{res.canReachOdown} | failoverAuth=&#36;{res.canAuthorizeFailover} | completes=&#36;{res.canCompleteFailover}&#96;);
  }
} finally {
  if (sentinelApp) sentinelApp.disconnect();
  if (sSub) sSub.disconnect();
  if (s1Cli) s1Cli.disconnect();
  mCli.disconnect(); r1Cli.disconnect(); r2Cli.disconnect();
  await Promise.all(sentinels.map((s) =&gt; s.tat()));
  await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>
<p>Output chạy thật:</p>
<div class="out">=== [STEP 1] INSPECT SENTINEL TOPOLOGY &amp; CKQUORUM ===
master=labflow-master (127.0.0.1:19110) | flags=master | num-slaves=2 | num-other-sentinels=2 | quorum=2
SENTINEL ckquorum -&gt; OK 3 usable Sentinels. Quorum and failover authorization can be reached
Discovered peer sentinels=2 | replicas=2

=== [STEP 2] CONNECT SENTINEL-AWARE IOREDIS &amp; SUBSCRIBE +switch-master ===
Sentinel-aware app before failover: GET="ok-on-19110"

=== [STEP 3] DRILL SENTINEL FAILOVER &amp; VERIFY AUTOMATIC CLIENT SWITCH ===
Failover completed in ~2420ms: 19110 -&gt; 19112
Pub/Sub event received -&gt; +switch-master: labflow-master 127.0.0.1 19110 127.0.0.1 19112
Sentinel-aware app after failover: SET ok | before="ok-on-19110" | after="ok-on-new-master"

=== [STEP 4] VERIFY sentinel.conf AUTO-REWRITE (DO NOT OVERWRITE ON DEPLOY) ===
Rewritten line in sentinel-1.conf -&gt; sentinel monitor labflow-master 127.0.0.1 19112 2

=== [STEP 5] QUORUM VS MAJORITY MATRIX ===
total=3 quorum=2 majority=2 alive=2 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=3 quorum=1 majority=2 alive=1 -&gt; ODOWN=true | failoverAuth=false | completes=false
total=5 quorum=2 majority=3 alive=3 -&gt; ODOWN=true | failoverAuth=true | completes=true
total=5 quorum=3 majority=3 alive=2 -&gt; ODOWN=false | failoverAuth=false | completes=false</div>
<p><strong>Vì sao cách này đúng:</strong> Đặt dòng <code>sentinel monitor</code> trước các chỉ thị thời gian giúp cả 3 Sentinel khởi động sạch và tự khám phá nhau; truyền danh sách Sentinel + <code>name: 'labflow-master'</code> giúp <code>ioredis</code> tự bám sự kiện <code>+switch-master</code> thay vì dính lỗi <code>READONLY</code>; kiểm tra <code>sentinel-1.conf</code> chứng minh vì sao script deploy không được ghi đè tệp cấu hình sống; và bảng 4 dòng tách bạch <code>quorum</code> (ODOWN) khỏi <code>majority</code> (cho phép chuyển đổi).</p>

<h4>Lời giải 4 — <code>04-cluster-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 04-cluster-fixed.mjs
// Lời giải Nhiệm vụ 4 (Bài 11.4):
// - Dựng cụm 6 nút (3 master + 3 replica) trên 127.0.0.1 (cổng 19120–19131)
// - Đọc CLUSTER INFO, CLUSTER SHARDS (Redis 7.0+), CLUSTER KEYSLOT, CLUSTER COUNTKEYSINSLOT
// - Kết nối bằng Redis.Cluster với nhiều nút mồi (seed nodes)
// - Dùng hash tag hẹp theo thực thể {room:a101} để MSET, MGET, SINTER, Lua nhiều khoá chạy gọn trên cùng 1 ô
// - Rải 90 khoá theo từng phòng {room:r001}..{room:r090} -&gt; kiểm tra phân bổ đều qua cả 3 master
// - Kiểm tra sức khoẻ cụm bằng redis-cli --cluster check và thử Sharded Pub/Sub (SPUBLISH / SSUBSCRIBE)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-cluster-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const DATA_PORTS = [19120, 19121, 19122, 19123, 19124, 19125];
const BUS_PORTS = [19126, 19127, 19128, 19129, 19130, 19131];

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

function pairsToObj(arr) {
  const out = {};
  for (let i = 0; i &lt; arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

// Chuyển kết quả CLUSTER SHARDS (Redis 7.0+) thành danh sách { start, end, host, port } của từng bản chính
function parseShards(rawShards) {
  const result = [];
  for (const entry of rawShards) {
    const shard = pairsToObj(entry);
    const nodes = (shard.nodes ?? []).map(pairsToObj);
    const master = nodes.find((n) =&gt; n.role === 'master');
    if (!master) continue;
    const host = master.endpoint || master.ip;
    const port = Number(master.port);
    for (let i = 0; i &lt; shard.slots.length; i += 2) {
      result.push({ start: Number(shard.slots[i]), end: Number(shard.slots[i + 1]), host, port });
    }
  }
  return result.sort((a, b) =&gt; a.start - b.start);
}

// Tạo khoá gắn nhãn băm theo từng thực thể nhỏ (một phòng / một user), không dùng nhãn toàn cục
function roomKey(roomId, field) {
  return &#96;{room:&#36;{roomId}}:&#36;{field}&#96;;
}

const nodes = [];
let clusterCli = null;
let sSubCli = null;

try {
  for (let i = 0; i &lt; DATA_PORTS.length; i++) {
    const p = DATA_PORTS[i];
    const dir = path.join(TMP, &#96;n-&#36;{p}&#96;);
    fs.mkdirSync(dir, { recursive: true });
    nodes.push(await batRedisTam(p, [
      '--dir', dir,
      '--cluster-enabled', 'yes',
      '--cluster-port', String(BUS_PORTS[i]),
      '--cluster-config-file', &#96;nodes-&#36;{p}.conf&#96;,
      '--cluster-node-timeout', '3000',
    ]));
  }

  execFileSync('redis-cli', [
    '--cluster', 'create',
    ...DATA_PORTS.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;),
    '--cluster-replicas', '1',
    '--cluster-yes',
  ], { encoding: 'utf8' });

  await sleep(600);
  // Luôn truyền nhiều nút mồi (seed nodes) để mất 1 nút mồi vẫn khởi động được app
  clusterCli = new Redis.Cluster([
    { host: '127.0.0.1', port: 19120 },
    { host: '127.0.0.1', port: 19121 },
    { host: '127.0.0.1', port: 19122 },
  ]);

  // Chờ cụm hội tụ hoàn toàn (cluster_state:ok)
  let cInfo = {};
  const readyEnd = Date.now() + 8000;
  while (Date.now() &lt; readyEnd) {
    cInfo = parseInfo(await clusterCli.call('CLUSTER', 'INFO'));
    if (cInfo.cluster_state === 'ok' &amp;&amp; cInfo.cluster_size === '3') break;
    await sleep(200);
  }

  console.log('=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===');
  console.log(&#96;cluster_state=&#36;{cInfo.cluster_state} | slots_assigned=&#36;{cInfo.cluster_slots_assigned} | known_nodes=&#36;{cInfo.cluster_known_nodes} | size=&#36;{cInfo.cluster_size}&#96;);

  const shards = parseShards(await clusterCli.call('CLUSTER', 'SHARDS'));
  for (const s of shards) {
    console.log(&#96;shard slots [&#36;{s.start}..&#36;{s.end}] -&gt; master &#36;{s.host}:&#36;{s.port} (&#36;{s.end - s.start + 1} slots)&#96;);
  }

  console.log('&#92;n=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===');
  const kMeta = roomKey('a101', 'meta');
  const kSeats = roomKey('a101', 'seats_left');
  const kEquip = roomKey('a101', 'equip');
  const kMaint = roomKey('a101', 'maint');

  const sMeta = await clusterCli.call('CLUSTER', 'KEYSLOT', kMeta);
  const sSeats = await clusterCli.call('CLUSTER', 'KEYSLOT', kSeats);
  console.log(&#96;KEYSLOT(&#36;{kMeta})=&#36;{sMeta} | KEYSLOT(&#36;{kSeats})=&#36;{sSeats} | sameSlot=&#36;{sMeta === sSeats}&#96;);

  await clusterCli.mset(kMeta, 'Lab AI A101', kSeats, '10');
  const mgetRes = await clusterCli.mget(kMeta, kSeats);
  await clusterCli.sadd(kEquip, 'oscilloscope', 'raspi', 'multimeter');
  await clusterCli.sadd(kMaint, 'raspi', 'projector');
  const shared = await clusterCli.sinter(kEquip, kMaint);

  // Lua 2 khoá nguyên tử trên cùng 1 ô (giảm chỗ trống nếu đủ)
  const reserveLua = &#96;
    local left = tonumber(redis.call('GET', KEYS[1]) or '0')
    if left &lt;= 0 then return -1 end
    redis.call('DECR', KEYS[1])
    redis.call('SET', KEYS[2], ARGV[1])
    return left - 1
  &#96;;
  const kLastBooker = roomKey('a101', 'last_booker');
  const remaining = await clusterCli.eval(reserveLua, 2, kSeats, kLastBooker, 'sv_cuong');
  console.log(&#96;MGET=&#36;{JSON.stringify(mgetRes)} | SINTER=&#36;{JSON.stringify(shared)} | Lua reserve remaining=&#36;{remaining}&#96;);

  console.log('&#92;n=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===');
  for (let i = 1; i &lt;= 90; i++) {
    const id = &#96;r&#36;{String(i).padStart(3, '0')}&#96;;
    await clusterCli.set(roomKey(id, 'status'), 'open');
  }
  const perMaster = [];
  for (const mNode of clusterCli.nodes('master')) {
    const n = await mNode.dbsize();
    perMaster.push(n);
  }
  const minKeys = Math.min(...perMaster);
  const maxKeys = Math.max(...perMaster);
  const slotCountA101 = await clusterCli.nodes('master')
    .reduce(async (accP, mNode) =&gt; {
      const acc = await accP;
      const c = await mNode.call('CLUSTER', 'COUNTKEYSINSLOT', sMeta);
      return acc + Number(c);
    }, Promise.resolve(0));
  console.log(&#96;3-master DBSIZE distribution: [&#36;{perMaster.join(', ')}] (min=&#36;{minKeys}, max=&#36;{maxKeys}, all&gt;0=&#36;{minKeys &gt; 0})&#96;);
  console.log(&#96;CLUSTER COUNTKEYSINSLOT &#36;{sMeta} ({room:a101}:*) = &#36;{slotCountA101}&#96;);

  console.log('&#92;n=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===');
  const checkOut = execFileSync('redis-cli', ['--cluster', 'check', '127.0.0.1:19120'], { encoding: 'utf8' });
  const checkSummary = checkOut.split('&#92;n').filter((l) =&gt; l.includes('[OK]')).map((l) =&gt; l.trim());
  for (const line of checkSummary) console.log(line);

  console.log('&#92;n=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===');
  const channel = '{room:a101}:events';
  const chSlot = await clusterCli.call('CLUSTER', 'KEYSLOT', channel);
  // Nối thẳng vào đúng nút bản chính giữ ô của kênh (nếu nối new Redis() vào :19120 sẽ dính MOVED 9530!)
  const owner = shards.find((s) =&gt; chSlot &gt;= s.start &amp;&amp; chSlot &lt;= s.end);
  sSubCli = new Redis({ host: owner.host, port: owner.port });
  const received = [];
  await sSubCli.ssubscribe(channel);
  sSubCli.on('smessage', (ch, msg) =&gt; received.push(&#96;&#36;{ch} =&gt; &#36;{msg}&#96;));
  await clusterCli.call('SPUBLISH', channel, 'door-unlocked');
  await sleep(150);
  console.log(&#96;Sharded Pub/Sub slot=&#36;{chSlot} on :&#36;{owner.port} | received=&#36;{JSON.stringify(received)}&#96;);
} finally {
  if (sSubCli) sSubCli.disconnect();
  if (clusterCli) clusterCli.disconnect();
  await Promise.all(nodes.map((n) =&gt; n.tat()));
  fs.rmSync(TMP, { recursive: true, force: true });
}</code></pre>
<p>Output chạy thật:</p>
<div class="out">=== [STEP 1] CLUSTER INFO &amp; CLUSTER SHARDS ===
cluster_state=ok | slots_assigned=16384 | known_nodes=6 | size=3
shard slots [0..5460] -&gt; master 127.0.0.1:19120 (5461 slots)
shard slots [5461..10922] -&gt; master 127.0.0.1:19121 (5462 slots)
shard slots [10923..16383] -&gt; master 127.0.0.1:19122 (5461 slots)

=== [STEP 2] ENTITY-SCOPED HASH TAG {room:a101} FIXES MULTI-KEY &amp; LUA ===
KEYSLOT({room:a101}:meta)=9530 | KEYSLOT({room:a101}:seats_left)=9530 | sameSlot=true
MGET=["Lab AI A101","10"] | SINTER=["raspi"] | Lua reserve remaining=9

=== [STEP 3] SPREAD 90 ROOMS ACROSS ALL 3 MASTERS (NO HOT-SHARD TAG) ===
3-master DBSIZE distribution: [29, 34, 32] (min=29, max=34, all&gt;0=true)
CLUSTER COUNTKEYSINSLOT 9530 ({room:a101}:*) = 6

=== [STEP 4] REDIS-CLI --CLUSTER CHECK &amp; --CLUSTER CALL DBSIZE ===
[OK] 95 keys in 3 masters.
[OK] All nodes agree about slots configuration.
[OK] All 16384 slots covered.

=== [STEP 5] SHARDED PUB/SUB (SPUBLISH / SSUBSCRIBE — REDIS 7.0+) ===
Sharded Pub/Sub slot=9530 on :19121 | received=["{room:a101}:events =&gt; door-unlocked"]</div>
<p><strong>Vì sao cách này đúng:</strong> Truyền 3 nút mồi tránh điểm hỏng đơn khi khởi động app; <code>CLUSTER SHARDS</code> (Redis 7.0+) cho bản đồ mảnh mới nhất; nhãn băm hẹp <code>{room:&lt;id&gt;}</code> gom khoá của cùng một phòng về ô <code>9530</code> để <code>MSET</code>/<code>SINTER</code>/Lua chạy không <code>CROSSSLOT</code> trong khi 90 phòng vẫn rải đều trên cả 3 bản chính; và nối <code>sSubCli</code> trực tiếp vào nút giữ ô <code>9530</code> (<code>:19121</code>) giúp <code>ssubscribe</code>/<code>SPUBLISH</code> nhận tin mà không dính <code>MOVED</code>.</p>

<h4>Lời giải 5 — <code>05-capacity-arch-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 05-capacity-arch-fixed.mjs
// Lời giải Nhiệm vụ 5 (Bài 11.5):
// - Đo thông lượng thật của 1 máy Redis bằng redis-benchmark (không pipeline vs -P 16)
//   và đọc instantaneous_ops_per_sec (INFO stats) + used_memory_peak_human (INFO memory)
// - Đo MEMORY USAGE từng khoá và bytes/field trên hash bằng Lua
// - Áp dụng 3 cách thu nhỏ rẻ tiền (đặt TTL + thu gọn phiên sang hash listpack + XTRIM MAXLEN ~ 200)
//   và đo thật mức RAM tập dữ liệu (used_memory_dataset) tiết kiệm được (&gt;50%, ổn định mọi HĐH)
// - Viết estimateCapacity() theo luật 60–70% RAM ở mức đỉnh (chừa chỗ cho fork)
// - Viết recommendArchitecture() theo đúng cây quyết định 4 bước / 5 kiến trúc + "2 máy thắng 1 cụm"
import { execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

// Phép tính dung lượng ở mức đỉnh, chọn cỡ RAM máy sao cho đỉnh chỉ chiếm 60–70% RAM (chừa chỗ cho fork)
function estimateCapacity({ bytesPerItem, peakItems, targetUtilRatio = 0.65 }) {
  const peakDataBytes = bytesPerItem * peakItems;
  const peakDataGB = peakDataBytes / (1024 ** 3);
  const requiredMachineRamGB = peakDataGB / targetUtilRatio;
  // Chọn cỡ máy tiêu chuẩn kế tiếp (2, 4, 8, 16, 32, 64, 128 GB)
  const tiers = [2, 4, 8, 16, 32, 64, 128, 256];
  const recommendedTierGB = tiers.find((t) =&gt; t &gt;= requiredMachineRamGB) ?? Math.ceil(requiredMachineRamGB);
  return {
    peakDataMB: +(peakDataBytes / (1024 ** 2)).toFixed(1),
    peakDataGB: +peakDataGB.toFixed(2),
    requiredMachineRamGB: +requiredMachineRamGB.toFixed(2),
    recommendedTierGB,
  };
}

// Cây quyết định 4 bước thành thật (Bài 11.5) -&gt; trả về { choice, reason }
function recommendArchitecture(w) {
  // Quy tắc: hai khối lượng việc khác chính sách đẩy khoá (cache vs queue) -&gt; tách 2 máy thay vì nhét chung 1 cụm
  if (w.mixedEvictionPolicies) {
    return {
      choice: 'Two separate instances (or two Sentinel sets)',
      reason: 'Separate volatile/allkeys cache from noeviction queue — simpler and safer than one Cluster',
    };
  }
  const singleMachineLimitGB = w.maxSingleMachineRamGB ?? 64;
  const effectiveRamCapGB = singleMachineLimitGB * 0.65; // chừa chỗ cho fork (60–70% RAM)
  // Bước 1 &amp; 2: chỉ lên Cluster khi tập đang làm việc (sau khi đã thu nhỏ) không vừa 1 máy hoặc ghi vượt ~60k ops/s duy trì
  if (w.peakDataGB &gt; effectiveRamCapGB || w.sustainedWriteOpsPerSec &gt; 60000) {
    return {
      choice: '4 · Redis Cluster',
      reason: w.peakDataGB &gt; effectiveRamCapGB
        ? &#96;Peak data (&#36;{w.peakDataGB} GB) exceeds 65% of single host (&#36;{effectiveRamCapGB.toFixed(1)} GB)&#96;
        : &#96;Sustained writes (&#36;{w.sustainedWriteOpsPerSec} ops/s) exceed single-core headroom&#96;,
    };
  }
  // Bước 3: độ sẵn sàng &amp; chuyển đổi
  if (w.needsAutoFailover) {
    if (w.preferManaged) {
      return { choice: '5 · Managed Redis (HA)', reason: 'Fits 1 host; team prefers offloading ops/patching/paging' };
    }
    return { choice: '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)', reason: 'Fits 1 host and throughput; automatic failover required without human wake-up' };
  }
  if (w.needsBackupOffload || w.readHeavy) {
    return { choice: '2 · Primary + Replica', reason: 'Offload BGSAVE forks and read-only queries to replica; manual failover acceptable' };
  }
  return { choice: '1 · Single instance', reason: 'Fits 1 host; brief downtime and rebuild/restore acceptable' };
}

const r = await batRedisTam(19132);
const cli = new Redis({ host: '127.0.0.1', port: 19132, maxRetriesPerRequest: 2 });

try {
  console.log('=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===');
  const cleanBench = (raw) =&gt; raw
    .split(/&#92;r?&#92;n/)
    .map((l) =&gt; l.split('&#92;r').pop().trim())
    .filter((l) =&gt; /^(SET|GET):.*requests per second/.test(l))
    .join('&#92;n');
  const benchPlain = cleanBench(execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', '19132', '-t', 'set,get', '-n', '100000', '-c', '25', '-q'], { encoding: 'utf8' }));
  const benchPipe = cleanBench(execFileSync('redis-benchmark', ['-h', '127.0.0.1', '-p', '19132', '-t', 'set,get', '-n', '100000', '-c', '25', '-P', '16', '-q'], { encoding: 'utf8' }));
  const liveStats = parseInfo(await cli.info('stats'));
  console.log('-- Without pipeline (-c 25, -n 100000):');
  console.log(benchPlain);
  console.log('-- With pipeline (-P 16):');
  console.log(benchPipe);
  console.log(&#96;Live INFO stats: instantaneous_ops_per_sec=&#36;{liveStats.instantaneous_ops_per_sec} | total_commands_processed=&#36;{liveStats.total_commands_processed}&#96;);

  console.log('&#92;n=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===');
  await cli.flushall();
  // Dữ liệu phình (trước tối ưu)
  const bloatSession = JSON.stringify({
    userId: 'sv1042',
    role: 'student',
    debugTrace: 'trace-'.repeat(120),
    unusedHistory: Array.from({ length: 15 }, (_, i) =&gt; &#96;page-&#36;{i}-viewed-at-2026-12-01&#96;),
  });
  let pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) pipe.set(&#96;labflow:sess:stale:&#36;{i}&#96;, bloatSession);
  for (let i = 0; i &lt; 4000; i++) pipe.xadd('labflow:iot:temp', '*', 'room', 'A101', 'temp', '26.4', 'raw', 'sensor-payload-'.repeat(12));
  await pipe.exec();
  const memBefore = parseInfo(await cli.info('memory'));
  const beforeDatasetBytes = Number(memBefore.used_memory_dataset);

  // Dữ liệu sau 3 tối ưu rẻ tiền:
  // (1) Xoá phiên đã hết hạn + giữ phiên thật nhỏ gọn bằng hash (listpack) kèm TTL 3600s
  // (2) Cắt stream IoT bằng XTRIM MAXLEN ~ 200
  await cli.flushall();
  pipe = cli.pipeline();
  for (let i = 0; i &lt; 1500; i++) {
    const k = &#96;labflow:sess:&#36;{i}&#96;;
    pipe.hset(k, 'uid', 'sv1042', 'role', 'student', 'room', 'A101');
    pipe.expire(k, 3600);
  }
  for (let i = 0; i &lt; 4000; i++) {
    pipe.xadd('labflow:iot:temp', 'MAXLEN', '~', '200', '*', 'room', 'A101', 'temp', '26.4');
  }
  await pipe.exec();
  const memAfter = parseInfo(await cli.info('memory'));
  const afterDatasetBytes = Number(memAfter.used_memory_dataset);
  const savedPct = (((beforeDatasetBytes - afterDatasetBytes) / beforeDatasetBytes) * 100).toFixed(1);

  const compactSessBytes = await cli.call('MEMORY', 'USAGE', 'labflow:sess:0');
  const compactEnc = await cli.call('OBJECT', 'ENCODING', 'labflow:sess:0');
  const bytesPerField = await cli.eval("return math.floor(redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1]))", 1, 'labflow:sess:0');
  const ksAfter = parseInfo(await cli.info('keyspace'));
  const xlenAfter = await cli.xlen('labflow:iot:temp');
  console.log(&#96;Compact session hash: encoding=&#36;{compactEnc} | MEMORY USAGE=&#36;{compactSessBytes} bytes | ~&#36;{bytesPerField} bytes/field&#96;);
  console.log(&#96;Trimmed IoT stream XLEN=&#36;{xlenAfter} | keyspace=&#36;{ksAfter.db0}&#96;);
  console.log(&#96;INFO memory: used_memory_human=&#36;{memAfter.used_memory_human} | used_memory_peak_human=&#36;{memAfter.used_memory_peak_human} (peak=&#36;{memAfter.used_memory_peak} bytes)&#96;);
  console.log(&#96;Dataset RAM (used_memory_dataset): before=&#36;{beforeDatasetBytes} bytes -&gt; after=&#36;{afterDatasetBytes} bytes | saved=&#36;{savedPct}% (&gt;50% reclaimed without Cluster!)&#96;);

  console.log('&#92;n=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===');
  const cap1M = estimateCapacity({ bytesPerItem: Number(compactSessBytes), peakItems: 1_000_000, targetUtilRatio: 0.65 });
  const capPeak = estimateCapacity({ bytesPerItem: 312, peakItems: 9_800_000, targetUtilRatio: 0.65 });
  console.log(&#96;1M compact sessions (&#36;{compactSessBytes}B each): peak=&#36;{cap1M.peakDataMB} MB (&#36;{cap1M.peakDataGB} GB) -&gt; host tier=&#36;{cap1M.recommendedTierGB} GB&#96;);
  console.log(&#96;9.8M sessions (312B each): peak=&#36;{capPeak.peakDataGB} GB -&gt; need &#36;{capPeak.requiredMachineRamGB} GB -&gt; host tier=&#36;{capPeak.recommendedTierGB} GB&#96;);

  console.log('&#92;n=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===');
  const cases = [
    { name: '1. LabFlow on 6 GB VPS (normal)', peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true },
    { name: '2. LabFlow campus registration peak', peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true, preferManaged: false },
    { name: '3. Cache (allkeys-lru) + Queue (noeviction)', peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true },
    { name: '4. Multi-campus IoT (post-optimization)', peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 },
  ];
  for (const c of cases) {
    const rec = recommendArchitecture(c);
    console.log(&#96;&#36;{c.name} -&gt; &#36;{rec.choice} | why: &#36;{rec.reason}&#96;);
  }
} finally {
  cli.disconnect();
  await r.tat();
}</code></pre>
<p>Output chạy thật:</p>
<div class="out">=== [STEP 1] MEASURE ONE REDIS INSTANCE WITH redis-benchmark &amp; INFO stats ===
-- Without pipeline (-c 25, -n 100000):
SET: 86805.56 requests per second, p50=0.151 msec
GET: 93457.94 requests per second, p50=0.151 msec
-- With pipeline (-P 16):
SET: 1098901.12 requests per second, p50=0.327 msec
GET: 990099.00 requests per second, p50=0.239 msec
Live INFO stats: instantaneous_ops_per_sec=172417 | total_commands_processed=400007

=== [STEP 2] SHRINK BEFORE SHARDING (TTL + COMPACT HASH + XTRIM MAXLEN) ===
Compact session hash: encoding=listpack | MEMORY USAGE=96 bytes | ~32 bytes/field
Trimmed IoT stream XLEN=200 | keyspace=keys=1501,expires=1500,avg_ttl=0,subexpiry=0
INFO memory: used_memory_human=1.21M | used_memory_peak_human=3.75M (peak=3930448 bytes)
Dataset RAM (used_memory_dataset): before=2929055 bytes -&gt; after=249783 bytes | saved=91.5% (&gt;50% reclaimed without Cluster!)

=== [STEP 3] CAPACITY MATH AT PEAK (65% TARGET FOR FORK HEADROOM) ===
1M compact sessions (96B each): peak=91.6 MB (0.09 GB) -&gt; host tier=2 GB
9.8M sessions (312B each): peak=2.85 GB -&gt; need 4.38 GB -&gt; host tier=8 GB

=== [STEP 4] HONEST ARCHITECTURE DECISIONS FOR 4 WORKLOADS ===
1. LabFlow on 6 GB VPS (normal) -&gt; 2 · Primary + Replica | why: Offload BGSAVE forks and read-only queries to replica; manual failover acceptable
2. LabFlow campus registration peak -&gt; 3 · Sentinel (1 master + 2 replicas + 3 Sentinels) | why: Fits 1 host and throughput; automatic failover required without human wake-up
3. Cache (allkeys-lru) + Queue (noeviction) -&gt; Two separate instances (or two Sentinel sets) | why: Separate volatile/allkeys cache from noeviction queue — simpler and safer than one Cluster
4. Multi-campus IoT (post-optimization) -&gt; 4 · Redis Cluster | why: Peak data (95 GB) exceeds 65% of single host (41.6 GB)</div>
<p><strong>Vì sao cách này đúng:</strong> Đo cả <code>redis-benchmark</code> thường lẫn có pipeline cạnh <code>instantaneous_ops_per_sec</code> cho thấy rõ trần của 1 nhân; đo mức giảm trên <code>used_memory_dataset</code> sau khi dùng hash <code>listpack</code> + TTL + <code>XTRIM MAXLEN ~ 200</code> chứng minh tiết kiệm &gt;90% RAM dữ liệu ổn định trên mọi hệ điều hành; tính RAM đỉnh theo mục tiêu 65% chừa chỗ cho cú <code>fork</code>; và cây quyết định 4 bước tách cache/hàng đợi sang 2 máy đơn giản thay vì lao vào Cluster quá sớm.</p>

<h4>Lời giải 6 — <code>06-scaling-audit.mjs</code></h4>
<pre><code class="language-javascript">// Solution: 06-scaling-audit.mjs
// Lời giải Nhiệm vụ 6 — Đã vá cả 5 lỗi mở rộng của LabFlow (AUDIT RESULT: 5/5 passed)
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

setTimeout(() =&gt; { console.error('TIMEOUT 30s'); process.exit(1); }, 30000).unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TMP = path.resolve('chay/rd-lab-11/.tmp-audit-06-fixed');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// =========================================================================
// 5 PHẦN ĐÃ VÁ ĐÚNG CHUẨN CHƯƠNG 11
// =========================================================================

// FIX 1 (Bài 11.1): backlog &gt;= 64 MB, bật diskless sync, khớp masterauth
const REPL_CONFIG = {
  backlogSize: '64mb',
  disklessSync: 'yes',
  masterPassword: 'labflow-audit-pw',
  replicaMasterAuth: 'labflow-audit-pw',
};

// FIX 2 (Bài 11.2): chạy &gt;= 2 bản sao khi min-replicas-to-write=1, và LUÔN kiểm tra giá trị trả về của WAIT
const SAFETY_CONFIG = {
  minReplicasToWrite: 1,
  minReplicasMaxLag: 1,
  replicaCount: 2,
};
async function criticalWrite(masterCli, key, val, requiredReplicas) {
  await masterCli.set(key, val);
  const acked = await masterCli.call('WAIT', requiredReplicas, 200);
  return { ok: acked &gt;= requiredReplicas, acked };
}

// FIX 3 (Bài 11.3): truyền danh sách Sentinels + tên master, KHÔNG ghim cứng masterPort
function createAppClientForSentinel(_masterPort, sentinelPorts, masterName) {
  return new Redis({
    sentinels: sentinelPorts.map((port) =&gt; ({ host: '127.0.0.1', port })),
    name: masterName,
    maxRetriesPerRequest: 5,
  });
}

// FIX 4 (Bài 11.4): hash tag hẹp theo từng thực thể {room:id} cho cả cặp khoá lẫn khoá rải phòng
function buildRoomPairKeys(roomId) {
  return {
    metaKey: &#96;{room:&#36;{roomId}}:meta&#96;,
    seatsKey: &#96;{room:&#36;{roomId}}:left&#96;,
  };
}
function buildSpreadRoomKey(roomId) {
  return &#96;{room:&#36;{roomId}}:status&#96;;
}

// FIX 5 (Bài 11.5): cây quyết định 4 bước theo RAM đỉnh (65% cho fork), thông lượng ghi, tách cache/queue, HA
function planScalingDecision(w) {
  if (w.mixedEvictionPolicies) return 'Two separate instances (cache vs queue)';
  const capGB = (w.maxSingleMachineRamGB ?? 64) * 0.65;
  if (w.peakDataGB &gt; capGB || w.sustainedWriteOpsPerSec &gt; 60000) return '4 · Redis Cluster';
  if (w.needsAutoFailover) return '3 · Sentinel (1 master + 2 replicas + 3 Sentinels)';
  if (w.needsBackupOffload || w.readHeavy) return '2 · Primary + Replica';
  return '1 · Single instance';
}

// =========================================================================
// BỘ KIỂM TOÁN TỰ ĐỘNG
// =========================================================================
function parseInfo(raw) {
  const out = {};
  for (const line of raw.split(/&#92;r?&#92;n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx &gt; 0) out[line.slice(0, idx)] = line.slice(idx + 1).trim();
  }
  return out;
}

async function startTcpProxy(listenPort, targetPort) {
  let blocked = false;
  const sockets = new Set();
  const server = net.createServer((c) =&gt; {
    if (blocked) { c.destroy(); return; }
    const u = net.connect(targetPort, '127.0.0.1');
    sockets.add(c); sockets.add(u);
    c.pipe(u); u.pipe(c);
    const clean = () =&gt; { sockets.delete(c); sockets.delete(u); c.destroy(); u.destroy(); };
    c.on('error', clean); u.on('error', clean); c.on('close', clean); u.on('close', clean);
  });
  await new Promise((res, rej) =&gt; { server.once('error', rej); server.listen(listenPort, '127.0.0.1', res); });
  return {
    cut() { blocked = true; for (const s of sockets) s.destroy(); sockets.clear(); },
    restore() { blocked = false; },
    close() { this.cut(); return new Promise((r) =&gt; server.close(r)); },
  };
}

async function waitUp(cli, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {
    const info = parseInfo(await cli.info('replication'));
    if (info.master_link_status === 'up' &amp;&amp; info.master_sync_in_progress === '0') return true;
    await sleep(100);
  }
  return false;
}

async function startSentinel(port, confPath) {
  const p = spawn('redis-sentinel', [confPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const end = Date.now() + 5000;
  while (Date.now() &lt; end) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null) throw new Error('redis-sentinel exited: ' + log.slice(-300));
    await sleep(50);
  }
  if (Date.now() &gt;= end) { p.kill(); throw new Error('redis-sentinel timeout: ' + log.slice(-300)); }
  return { tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}

let passed = 0;
function report(num, title, ok, detail) {
  if (ok) passed++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] Check &#36;{num} — &#36;{title}: &#36;{detail}&#96;);
}

// --- CHECK 1 ---
{
  const d1 = path.join(TMP, 'c1');
  fs.mkdirSync(&#96;&#36;{d1}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{d1}/r&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d1}/m&#96;, '--requirepass', REPL_CONFIG.masterPassword, '--repl-diskless-sync-delay', '0']);
  const r = await batRedisTam(19135, ['--dir', &#96;&#36;{d1}/r&#96;]);
  const proxy = await startTcpProxy(19146, 19134);
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, password: REPL_CONFIG.masterPassword, maxRetriesPerRequest: 2 });
  const rCli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  try {
    await mCli.config('SET', 'repl-backlog-size', REPL_CONFIG.backlogSize);
    await mCli.config('SET', 'repl-diskless-sync', REPL_CONFIG.disklessSync);
    await rCli.config('SET', 'masterauth', REPL_CONFIG.replicaMasterAuth);
    await rCli.call('REPLICAOF', '127.0.0.1', '19146');
    const up = await waitUp(rCli, 2000);
    let ok = false;
    let detail = 'replica link stuck down (check masterauth)';
    if (up) {
      const sBefore = parseInfo(await mCli.info('stats'));
      proxy.cut();
      await sleep(100);
      const p = mCli.pipeline();
      for (let i = 0; i &lt; 40; i++) p.set(&#96;audit:b:&#36;{i}&#96;, 'y'.repeat(2048));
      await p.exec();
      proxy.restore();
      await sleep(1000);
      await waitUp(rCli, 2000);
      const sAfter = parseInfo(await mCli.info('stats'));
      const fullDelta = Number(sAfter.sync_full) - Number(sBefore.sync_full);
      const partDelta = Number(sAfter.sync_partial_ok) - Number(sBefore.sync_partial_ok);
      const bl = Number((await mCli.config('GET', 'repl-backlog-size'))[1]);
      const dl = (await mCli.config('GET', 'repl-diskless-sync'))[1];
      ok = bl &gt;= 67108864 &amp;&amp; dl === 'yes' &amp;&amp; fullDelta === 0 &amp;&amp; partDelta &gt;= 1;
      detail = &#96;backlog=&#36;{bl} diskless=&#36;{dl} fullDelta=&#36;{fullDelta} partialDelta=&#36;{partDelta}&#96;;
    }
    report(1, 'Replication auth, backlog &amp; partial resync (11.1)', ok, detail);
  } finally {
    mCli.disconnect(); rCli.disconnect();
    await proxy.close();
    await Promise.all([m.tat(), r.tat()]);
  }
}

// --- CHECK 2 ---
{
  const d2 = path.join(TMP, 'c2');
  fs.mkdirSync(&#96;&#36;{d2}/m&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{d2}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const reps = [];
  const rClis = [];
  const mCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
  try {
    for (let i = 0; i &lt; SAFETY_CONFIG.replicaCount; i++) {
      const p = 19135 + i;
      fs.mkdirSync(&#96;&#36;{d2}/r&#36;{i}&#96;, { recursive: true });
      reps.push(await batRedisTam(p, ['--dir', &#96;&#36;{d2}/r&#36;{i}&#96;]));
      const c = new Redis({ host: '127.0.0.1', port: p, maxRetriesPerRequest: 2 });
      rClis.push(c);
      await c.call('REPLICAOF', '127.0.0.1', '19134');
      await waitUp(c, 3000);
    }
    await mCli.config('SET', 'min-replicas-to-write', String(SAFETY_CONFIG.minReplicasToWrite));
    await mCli.config('SET', 'min-replicas-max-lag', String(SAFETY_CONFIG.minReplicasMaxLag));
    const impossibleWait = await criticalWrite(mCli, 'audit:w1', 'v1', 5);
    rClis[0].disconnect();
    await reps[0].tat();
    await sleep(1600);
    let writeAfterLoss = 'OK';
    try {
      await mCli.set('audit:w2', 'still-alive');
    } catch (e) {
      writeAfterLoss = e.message;
    }
    const ok = SAFETY_CONFIG.replicaCount &gt;= 2 &amp;&amp; impossibleWait.ok === false &amp;&amp; writeAfterLoss === 'OK';
    report(2, 'min-replicas-to-write resilience &amp; WAIT check (11.2)', ok, &#96;replicas=&#36;{SAFETY_CONFIG.replicaCount} wait(5).ok=&#36;{impossibleWait.ok} writeAfter1Loss="&#36;{writeAfterLoss}"&#96;);
  } finally {
    mCli.disconnect();
    for (const c of rClis) c.disconnect();
    await Promise.all([m.tat(), ...reps.map((x) =&gt; x.tat())]);
  }
}

// --- CHECK 3 ---
{
  const sDir = path.join(TMP, 'sent');
  fs.mkdirSync(&#96;&#36;{sDir}/m&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r1&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{sDir}/r2&#96;, { recursive: true });
  const m = await batRedisTam(19134, ['--dir', &#96;&#36;{sDir}/m&#96;, '--repl-diskless-sync-delay', '0']);
  const r1 = await batRedisTam(19135, ['--dir', &#96;&#36;{sDir}/r1&#96;]);
  const r2 = await batRedisTam(19136, ['--dir', &#96;&#36;{sDir}/r2&#96;]);
  const r1Cli = new Redis({ host: '127.0.0.1', port: 19135, maxRetriesPerRequest: 2 });
  const r2Cli = new Redis({ host: '127.0.0.1', port: 19136, maxRetriesPerRequest: 2 });
  const sPorts = [19137, 19138, 19139];
  const sProcs = [];
  let s1Cli = null;
  let appCli = null;
  try {
    await r1Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await r2Cli.call('REPLICAOF', '127.0.0.1', '19134');
    await Promise.all([waitUp(r1Cli), waitUp(r2Cli)]);
    for (let i = 0; i &lt; sPorts.length; i++) {
      const cp = path.join(sDir, &#96;s-&#36;{i}.conf&#96;);
      fs.writeFileSync(cp, &#96;port &#36;{sPorts[i]}&#92;nbind 127.0.0.1&#92;nprotected-mode yes&#92;ndir &#36;{sDir}&#92;nsentinel monitor audit-master 127.0.0.1 19134 2&#92;nsentinel down-after-milliseconds audit-master 2000&#92;nsentinel failover-timeout audit-master 15000&#92;nsentinel parallel-syncs audit-master 1&#92;n&#96;);
      sProcs.push(await startSentinel(sPorts[i], cp));
    }
    s1Cli = new Redis({ host: '127.0.0.1', port: 19137, maxRetriesPerRequest: 2 });
    const end = Date.now() + 7000;
    while (Date.now() &lt; end) {
      const arr = await s1Cli.call('SENTINEL', 'master', 'audit-master');
      const obj = Object.fromEntries(Array.from({ length: arr.length / 2 }, (_, i) =&gt; [arr[i * 2], arr[i * 2 + 1]]));
      if (Number(obj['num-slaves']) &gt;= 2 &amp;&amp; Number(obj['num-other-sentinels']) &gt;= 2) break;
      await sleep(200);
    }
    appCli = createAppClientForSentinel(19134, sPorts, 'audit-master');
    await appCli.set('audit:s:before', 'ok');
    await s1Cli.call('SENTINEL', 'failover', 'audit-master');
    const oldMasterCli = new Redis({ host: '127.0.0.1', port: 19134, maxRetriesPerRequest: 2 });
    const foEnd = Date.now() + 12000;
    let newPort = '19134';
    while (Date.now() &lt; foEnd) {
      const addr = await s1Cli.call('SENTINEL', 'get-master-addr-by-name', 'audit-master');
      const oldInfo = await oldMasterCli.info('replication');
      if (addr[1] !== '19134' &amp;&amp; oldInfo.includes('role:slave')) { newPort = addr[1]; break; }
      await sleep(250);
    }
    oldMasterCli.disconnect();
    await sleep(600);
    let afterRes = 'OK';
    try {
      await appCli.set('audit:s:after', 'ok-new-master');
    } catch (e) {
      afterRes = e.message;
    }
    const ok = newPort !== '19134' &amp;&amp; afterRes === 'OK';
    report(3, 'Sentinel-aware client survives failover (11.3)', ok, &#96;newMaster=:&#36;{newPort} appWrite="&#36;{afterRes}"&#96;);
  } finally {
    if (appCli) appCli.disconnect();
    if (s1Cli) s1Cli.disconnect();
    r1Cli.disconnect(); r2Cli.disconnect();
    await Promise.all(sProcs.map((x) =&gt; x.tat()));
    await Promise.all([m.tat(), r1.tat(), r2.tat()]);
  }
}

// --- CHECK 4 ---
{
  const cDir = path.join(TMP, 'clu');
  fs.mkdirSync(cDir, { recursive: true });
  const cPorts = [19140, 19141, 19142];
  const cBus = [19143, 19144, 19145];
  const cNodes = [];
  let cCli = null;
  try {
    for (let i = 0; i &lt; 3; i++) {
      const d = path.join(cDir, &#96;n-&#36;{cPorts[i]}&#96;);
      fs.mkdirSync(d, { recursive: true });
      cNodes.push(await batRedisTam(cPorts[i], [
        '--dir', d,
        '--cluster-enabled', 'yes',
        '--cluster-port', String(cBus[i]),
        '--cluster-config-file', &#96;nodes-&#36;{cPorts[i]}.conf&#96;,
        '--cluster-node-timeout', '3000',
      ]));
    }
    execFileSync('redis-cli', ['--cluster', 'create', ...cPorts.map((p) =&gt; &#96;127.0.0.1:&#36;{p}&#96;), '--cluster-replicas', '0', '--cluster-yes'], { encoding: 'utf8' });
    await sleep(500);
    cCli = new Redis.Cluster(cPorts.map((p) =&gt; ({ host: '127.0.0.1', port: p })));
    const { metaKey, seatsKey } = buildRoomPairKeys('a101');
    let msetStatus = 'OK';
    try {
      await cCli.mset(metaKey, 'Lab A101', seatsKey, '12');
    } catch (e) {
      msetStatus = e.message;
    }
    for (let i = 1; i &lt;= 60; i++) {
      await cCli.set(buildSpreadRoomKey(&#96;r&#36;{String(i).padStart(3, '0')}&#96;), 'open');
    }
    const sizes = [];
    for (const mn of cCli.nodes('master')) sizes.push(await mn.dbsize());
    const spreadOk = sizes.every((n) =&gt; n &gt;= 10);
    const ok = msetStatus === 'OK' &amp;&amp; spreadOk;
    report(4, 'Cluster entity hash tags &amp; even distribution (11.4)', ok, &#96;MSET="&#36;{msetStatus}" shardSizes=[&#36;{sizes.join(',')}]&#96;);
  } finally {
    if (cCli) cCli.disconnect();
    await Promise.all(cNodes.map((n) =&gt; n.tat()));
  }
}

// --- CHECK 5 ---
{
  const suite = [
    { w: { peakDataGB: 0.8, sustainedWriteOpsPerSec: 1500, needsAutoFailover: false, needsBackupOffload: true }, expect: '2 · Primary + Replica' },
    { w: { peakDataGB: 3.5, sustainedWriteOpsPerSec: 18000, needsAutoFailover: true }, expect: '3 · Sentinel' },
    { w: { peakDataGB: 4.0, sustainedWriteOpsPerSec: 15000, mixedEvictionPolicies: true }, expect: 'Two separate instances' },
    { w: { peakDataGB: 95.0, sustainedWriteOpsPerSec: 140000, needsAutoFailover: true, maxSingleMachineRamGB: 64 }, expect: '4 · Redis Cluster' },
  ];
  const hits = suite.filter((t) =&gt; String(planScalingDecision(t.w)).startsWith(t.expect)).length;
  const ok = hits === suite.length;
  report(5, 'Honest capacity &amp; architecture decisions (11.5)', ok, &#96;matched=&#36;{hits}/&#36;{suite.length}&#96;);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(&#96;&#92;nAUDIT RESULT: &#36;{passed}/5 passed&#96;);</code></pre>
<p>Output chạy thật:</p>
<div class="out">[PASS] Check 1 — Replication auth, backlog &amp; partial resync (11.1): backlog=67108864 diskless=yes fullDelta=0 partialDelta=1
[PASS] Check 2 — min-replicas-to-write resilience &amp; WAIT check (11.2): replicas=2 wait(5).ok=false writeAfter1Loss="OK"
[PASS] Check 3 — Sentinel-aware client survives failover (11.3): newMaster=:19136 appWrite="OK"
[PASS] Check 4 — Cluster entity hash tags &amp; even distribution (11.4): MSET="OK" shardSizes=[21,21,20]
[PASS] Check 5 — Honest capacity &amp; architecture decisions (11.5): matched=4/4

AUDIT RESULT: 5/5 passed</div>
<p><strong>Vì sao mỗi bản vá đều sống còn:</strong> (1) Backlog <code>64mb</code> + đồng bộ không qua đĩa + khớp <code>masterauth</code> giữ bản sao xác thực và luôn đồng bộ một phần; (2) ghép <code>min-replicas-to-write 1</code> với 2 bản sao cùng kiểm tra giá trị <code>WAIT</code> tránh cả sập ghi <code>NOREPLICAS</code> lẫn ảo giác bền vững; (3) truyền danh sách Sentinel + tên master loại bỏ lỗi <code>READONLY</code> sau failover; (4) nhãn băm hẹp <code>{room:id}</code> chữa <code>CROSSSLOT</code> mà không tạo mảnh nóng <code>{global}</code>; và (5) cây quyết định 4 bước thành thật chỉ dành Cluster cho tải đo thật vượt quá một máy.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Chuyển đổi khi bản chính chết đột ngột thật (không dùng <code>SENTINEL failover</code> thủ công):</strong> Mở rộng <code>03-sentinel-fixed.mjs</code> để giết thẳng tiến trình bản chính (<code>m.tat()</code>) trong khi một vòng lặp ghi đơn đặt phòng mỗi 100 ms qua <code>sentinelApp</code>. Đo chính xác khoảng thời gian chết (tính bằng mili-giây) từ lượt ghi lỗi đầu tiên tới lượt ghi thành công đầu tiên trên bản chính mới, và đếm xem bao nhiêu lượt ghi được thử lại thành công so với bị mất. <strong>Đạt khi:</strong> script in ra tổng thời gian gián đoạn, số lượt ghi lỗi/mất, và xác nhận <code>sentinelApp</code> tự hồi phục sau khi hết <code>down-after-milliseconds</code> và đạt <code>ODOWN</code>.</li>
  <li><strong>Chuyển đổi mảnh Cluster và cân bằng lại ô (rebalance) trực tiếp:</strong> Mở rộng <code>04-cluster-fixed.mjs</code> để tắt một trong ba bản chính (<code>19121</code>), chờ bản sao của mảnh đó tự thăng cấp qua giao thức đồn thổi (gossip) của Cluster mà không cần Sentinel, và xác minh <code>{room:a101}:meta</code> vẫn đọc/ghi bình thường. Sau đó bật thêm một nút thứ 7 rỗng và chạy <code>redis-cli --cluster add-node</code> + <code>--cluster rebalance --cluster-use-empty-masters</code> để xem ô di trú sang 4 bản chính. <strong>Đạt khi:</strong> <code>redis-cli --cluster check</code> báo <code>[OK] All 16384 slots covered.</code> trên 4 bản chính sau khi di trú.</li>
  <li><strong>Quy ước khoá "tương thích Cluster trên một máy" cho LabFlow:</strong> Rà soát toàn bộ mẫu khoá bạn đã viết từ Lab 1–10 và đóng gói thành một module <code>keySchema.mjs</code> cho LabFlow: chỉ dùng DB 0, chỉ đặt nhãn băm theo thực thể ở các cụm khoá thật sự cần Lua/<code>MGET</code>, và không quét <code>KEYS</code>/<code>SCAN</code> toàn cục trên đường đi nóng — hôm nay chạy gọn trên một máy nhưng nhiều năm sau nếu chạm mốc kích hoạt đã đo (vd <code>used_memory_peak &gt; 60%</code> RAM máy lớn nhất) thì lên Cluster mà không phải viết lại mã. <strong>Đạt khi:</strong> chạy bộ hàm tạo khoá LabFlow vào cụm Cluster 6 nút của Nhiệm vụ 4 không dính lỗi <code>CROSSSLOT</code> nào và phân bổ đều trên cả 3 bản chính.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập (OJT) hay làm backend fresher ở FPT Software và các công ty sản phẩm, hiếm khi ngày đầu bạn phải tự dựng Redis Cluster từ trắng — thay vào đó bạn sẽ thường xuyên <strong>phản biện đề xuất mở rộng</strong> ("Redis đang chậm, lên Cluster nhé?"), <strong>cấu hình client hiểu Sentinel trong Node.js/Spring Boot</strong>, <strong>chẩn đoán vì sao bản sao cứ full-resync hoặc trả dữ liệu ôi</strong>, hoặc <strong>đặt tên khoá an toàn cho Cluster</strong> khi viết script Lua nhiều khoá. Ba câu phỏng vấn dưới đây xuất hiện liên tục:</p>
<ol>
  <li><strong>"Khi đã gắn bản sao Redis, một lượt ghi đã trả <code>+OK</code> có còn bị mất không? Lệnh <code>WAIT</code> có biến nhân bản thành đồng bộ không?"</strong><br>
  <em>Trả lời mẫu:</em> Có — nhân bản Redis là bất đồng bộ nên bản chính trả <code>+OK</code> trước khi đẩy lệnh sang bản sao; nếu bản chính chết đúng cửa sổ đó rồi bản sao được thăng cấp thì lượt ghi mất trắng không báo lỗi. <code>WAIT</code> thu hẹp cửa sổ bằng cách chặn chờ <em>N</em> bản sao xác nhận offset (hoặc hết giờ), còn <code>WAITAOF</code> chờ thêm lần fsync AOF, nhưng cả hai đều không phải nhân bản đồng bộ vì lượt ghi đã chạy xong trước lúc gọi <code>WAIT</code> và mã ứng dụng bắt buộc phải tự kiểm tra con số trả về.</li>
  <li><strong>"Phân biệt <code>quorum</code> và <code>majority</code> trong Redis Sentinel. Vì sao Sentinel báo failover thành công sạch đẹp nhưng ứng dụng vẫn sập?"</strong><br>
  <em>Trả lời mẫu:</em> <code>quorum</code> là số Sentinel đồng ý rằng bản chính đã chết khách quan (<code>ODOWN</code>); còn <code>majority</code> (đa số của toàn bộ tập Sentinel, vd 2/3 hoặc 3/5) là số phiếu cần thiết để bầu trưởng nhóm thật sự thực hiện chuyển đổi — nên đặt <code>quorum 1</code> trên 3 Sentinel vẫn không thể tự failover khi chỉ còn 1 Sentinel sống. Ứng dụng sập vì thư viện khách bị ghim cứng IP bản chính cũ thay vì hỏi Sentinel (nơi cung cấp cấu hình) hoặc đi qua proxy bám theo Sentinel.</li>
  <li><strong>"Redis của mình đang giữ 4 GB dữ liệu, chạy 15.000 lệnh/giây và độ trễ p99 tăng vọt. Có nên chuyển sang Redis Cluster 6 nút không?"</strong><br>
  <em>Trả lời mẫu:</em> Không — một nhân Redis xử lý được ~100k+ lệnh/giây không pipeline (~1 triệu khi có pipeline) và 4 GB dư sức nằm gọn trên máy 8 GB (giữ mức đỉnh trong 60–70% RAM để chừa chỗ cho <code>fork</code>). Chậm ở 15k lệnh/giây gần như chắc chắn do lệnh <code>O(N)</code> (như <code>KEYS</code> hay <code>HGETALL</code> lớn), khựng vì <code>fork</code>, hoặc thiếu TTL — lên Cluster chỉ tạo ra 6 nút vẫn khựng mà còn gánh vĩnh viễn lỗi <code>CROSSSLOT</code>, nhãn băm, chỉ DB 0 và <code>SCAN</code> từng nút. Phải đo trước (<code>SLOWLOG</code>, <code>MEMORY USAGE</code>, <code>redis-benchmark</code>), tối ưu rẻ tiền trước, và chỉ cần Sentinel nếu mục tiêu là chuyển đổi tự động.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Replication backlog (bộ đệm vòng nhân bản)</span><span class="v">Bộ đệm vòng cỡ cố định (<code>repl-backlog-size</code>, mặc định 1 MB) giữ các lượt ghi gần nhất để bản sao nối lại chỉ cần đồng bộ một phần giá rẻ thay vì <code>fork</code> và truyền lại toàn bộ RDB.</span></div>
  <div class="kv"><span class="k">WAIT / WAITAOF (lệnh chờ bản sao xác nhận)</span><span class="v">Chặn tới khi <em>N</em> bản sao xác nhận offset ghi (hoặc fsync AOF); thu hẹp cửa sổ mất dữ liệu bất đồng bộ và trả về số nguyên mà mã ứng dụng bắt buộc phải kiểm tra.</span></div>
  <div class="kv"><span class="k">min-replicas-to-write (ngưỡng bản sao tối thiểu để ghi)</span><span class="v">Thiết lập CAP khiến bản chính từ chối ghi (<code>NOREPLICAS</code>) khi số bản sao vừa ping trong <code>min-replicas-max-lag</code> giây thấp hơn ngưỡng; cần chạy &ge;2 bản sao để không tự làm sập ghi.</span></div>
  <div class="kv"><span class="k">Quorum vs Majority (túc số ODOWN và đa số chuyển đổi)</span><span class="v">Hai con số khác nhau của Sentinel: <code>quorum</code> tuyên bản chính chết khách quan, còn <code>majority</code> của toàn bộ tập Sentinel mới được cho phép trưởng nhóm chuyển đổi (2/3 hoặc 3/5).</span></div>
  <div class="kv"><span class="k">Configuration provider (nơi cung cấp cấu hình)</span><span class="v">Nhiệm vụ thứ tư sống còn của Sentinel: thư viện khách hỏi Sentinel địa chỉ bản chính hiện tại và nghe <code>+switch-master</code> thay vì ghim cứng IP.</span></div>
  <div class="kv"><span class="k">Hash slot &amp; Hash tag (ô băm và nhãn băm)</span><span class="v">Cluster ánh xạ mọi khoá vào 1 trong 16.384 ô qua <code>CRC16(khoá) % 16384</code>; đặt <code>{thực-thể}</code> trong tên khoá ép các khoá liên quan vào chung một ô để chạy lệnh nhiều khoá không bị <code>CROSSSLOT</code>.</span></div>
  <div class="kv"><span class="k">MOVED / ASK (chuyển hướng ô trong Cluster)</span><span class="v">Phản hồi báo ô nằm ở nút khác: <code>MOVED</code> là chuyển vĩnh viễn (client cập nhật lại bản đồ ô); <code>ASK</code> là chuyển tạm một lần khi ô đang di trú dở.</span></div>
  <div class="kv"><span class="k">Capacity planning (tính dung lượng — luật 60–70% RAM)</span><span class="v">Tính cỡ máy từ byte đo thật mỗi mục &times; số mục ở mức đỉnh sao cho đỉnh chỉ chiếm 60–70% RAM máy, chừa khoảng trống cho cú <code>fork</code> sao-chép-khi-ghi và bộ đệm nhân bản.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nhân bản khởi tạo chỉ bằng một lệnh <code>REPLICAOF</code> nhưng lần đồng bộ đầy đủ đầu tiên <code>fork</code> giống <code>BGSAVE</code> — hãy nâng <code>repl-backlog-size</code> (&ge;64 MB), bật đồng bộ không qua đĩa, đặt <code>masterauth</code> và theo dõi <code>sync_full</code> đối chiếu <code>sync_partial_ok</code>.</li>
  <li>Nhân bản là bất đồng bộ và KHÔNG phải sẵn sàng cao: luôn kiểm tra giá trị trả về của <code>WAIT</code>/<code>WAITAOF</code>, ghép <code>min-replicas-to-write 1</code> với &ge;2 bản sao, và ghim lượt đọc-thấy-cái-mình-vừa-ghi vào bản chính.</li>
  <li>Sentinel đòi hỏi tối thiểu 3 nút (để có <code>majority = 2</code>), tệp <code>sentinel.conf</code> ghi được mà script deploy không ghi đè, thư viện khách hiểu Sentinel, và diễn tập thật bằng <code>SENTINEL failover</code>.</li>
  <li>Redis Cluster mở rộng RAM và thông lượng ghi vượt một máy nhờ 16.384 ô (kiểm tra bằng <code>CLUSTER SHARDS</code>), đổi lấy chi phí vĩnh viễn: <code>CROSSSLOT</code>, nhãn băm hẹp theo thực thể <code>{...}</code>, chỉ DB 0, Sharded Pub/Sub và <code>SCAN</code> từng nút.</li>
  <li>Luôn đo <code>redis-benchmark</code> cùng <code>instantaneous_ops_per_sec</code> và <code>used_memory_peak_human</code>, thu nhỏ RAM rẻ tiền trước (TTL, hash <code>listpack</code>, <code>MAXLEN</code> cho Stream) — và tách bộ đệm khỏi hàng đợi ra hai máy đơn giản thay vì nhồi chung vào một Cluster.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu lệnh chính thức Redis</span><span class="lc-sub">Tra cứu chuẩn mực cho REPLICAOF, WAIT, WAITAOF, các lệnh con SENTINEL, CLUSTER SHARDS, SPUBLISH/SSUBSCRIBE và MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">ioredis — Hướng dẫn Sentinel &amp; Cluster cho Node.js</span><span class="lc-sub">Tài liệu chính thức về cấu hình danh sách Sentinel, nút mồi Redis.Cluster và Sharded Pub/Sub trong Node.js.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kiểu dữ liệu Redis &amp; tối ưu bộ nhớ</span><span class="lc-sub">Ôn lại mã hoá gọn (hash listpack, Stream có trần MAXLEN) để thu nhỏ tập dữ liệu trước khi tính tới Cluster.</span></span>
</a>
</div>
`,
};
