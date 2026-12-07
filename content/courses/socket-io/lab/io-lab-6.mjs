/**
 * socket-io — 🧪 Lab 6 — Acks, Dedupe, Ordering & Hybrid HTTP/SSE (LabFlow Live Desk) / 🧪 Lab 6 — Ack, khử trùng, thứ tự & Hybrid HTTP/SSE (LabFlow Live Desk)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-6.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-6/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — Acks, Dedupe, Ordering & Hybrid HTTP/SSE (LabFlow Live Desk)|||🧪 Lab 6 — Ack, khử trùng, thứ tự & Hybrid HTTP/SSE (LabFlow Live Desk)",
  slug: "io-lab-6",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay đo mất tin at-most-once và giới hạn connectionStateRecovery trên Redis adapter, chẩn đoán và vá 5 nhóm sự cố Chương 6 cho LabFlow Live Desk bằng Socket.IO 4.8.3 + SQLite + Redis: emitWithAck + timeout + retry + server-to-client ack, so 4 kho dedupe trên 2 worker + thanh toán an toàn khi sập, giữ thứ tự trong handler async + cụm 2 worker + reorder buffer có gap refetch, mẫu Hybrid HTTP POST + Idempotency-Key + chuông Socket.IO, SSE Last-Event-ID và ma trận chọn transport.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Hands-on Lab · Delivery Guarantees, Acks, Ordering &amp; Hybrid HTTP</span>
<h2>Hardening LabFlow Live Desk with ack + retry, crash-safe deduplication, cluster ordering, and hybrid HTTP/SSE</h2>
<p class="lead">LabFlow Live Desk now runs across multiple workers after Sprint 5, and your team launches two critical Sprint 6 features: realtime equipment-support chat and lab-deposit checkout plus a live queue feed. During staging rehearsal on flaky campus Wi-Fi, five painful failures erupt at once: server alerts vanish silently with zero errors even when <code>connectionStateRecovery</code> is enabled on Redis adapter, urgent chat messages hang forever because a handler forgot <code>ack()</code> while retries duplicate rows, a server crash right before DB <code>COMMIT</code> double-charges a student 200,000 VND, async handlers and 2-worker Redis pub/sub scramble message order between two students, and retrying a hybrid HTTP post rings the Socket.IO doorbell twice. In this lab, you measure every failure live in Node.js + Socket.IO 4.8.3 + SQLite + Redis and fix all five Chapter 6 incidents end to end.</p>

<h3>🎬 Scenario</h3>
<p>Building on <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> (connection lifecycle), <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> (transports &amp; sticky sessions), <a href="/courses/socket-io/learn?lessonSlug=io-lab-3">Lab 3</a> (rooms &amp; broadcasting), <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a> (presence &amp; receipts), and <a href="/courses/socket-io/learn?lessonSlug=io-lab-5">Lab 5</a> (Redis adapter &amp; clustering), your team enters <strong>LabFlow Live Desk (Sprint 6)</strong>. The cluster now routes packets across workers, yet QA discovers that "packets cross workers" does <em>not</em> mean "messages arrive once and in order." Five urgent bug tickets land on your desk before the FPTU lab-checkout demo:</p>
<ul>
<li><strong>Incident 1 (Silent at-most-once loss &amp; the Redis recovery trap — Lesson 6.1):</strong> The server fires <code>io.to('user:1').emit('lab:alert', ...)</code> and logs <code>emit() === true</code> for 30/30 alerts with 0 server errors, yet students walking through a Wi-Fi dead zone lose 8–10 alerts silently. A teammate turns on <code>connectionStateRecovery</code> assuming it fixes everything — it works on a single in-memory worker (<code>30/30</code>), then silently drops back to <code>recovered=false</code> and loses 8 alerts again as soon as <code>@socket.io/redis-adapter</code> is attached.</li>
<li><strong>Incident 2 (Missing <code>ack()</code>, broken retry IDs &amp; fire-and-forget notifications — Lesson 6.2):</strong> On <code>chat:send</code>, the <code>urgent: true</code> branch saves the message and forgets to call <code>ack(...)</code>, timing out the client. Meanwhile, <code>sendChatWithRetry()</code> mints a brand-new UUID inside the retry path instead of once before retrying, and does not run a bounded backoff loop. Going the opposite direction, <code>notifyUserWithAck()</code> still uses fire-and-forget <code>io.to(...).emit()</code> instead of awaiting client acks and falling back to offline storage when a tab freezes or the user is offline.</li>
<li><strong>Incident 3 (Broken dedupe layer &amp; 200,000 VND double charge on crash — Lesson 6.3):</strong> Under concurrent retries across 2 workers, both check-then-insert and per-worker <code>Map</code> produce 20/20 duplicate orders; the starter Redis <code>setnx</code> mode forgot <code>{ NX: true, EX: 3600 }</code>; and the starter <code>unique</code> mode falls back to SELECT-then-INSERT on a non-unique table. Worse, <code>processPaymentSafe()</code> calls an external payment provider inside a DB transaction without forwarding <code>messageId</code> as <code>Idempotency-Key</code>: when the process crashes after charging and before <code>COMMIT</code>, the DB rolls back while the provider keeps the charge, so the retry charges 100,000 VND a second time (200,000 VND total).</li>
<li><strong>Incident 4 (Scrambled order inside an async handler &amp; across 2 workers — Lesson 6.4):</strong> Even on a single WebSocket where TCP preserves wire order, <code>attachOrderedIngress()</code> runs async DB writes concurrently so 12 logs persist backwards (<code>12,11,...,1</code> — 11 inversions). Across 2 workers using Redis adapter, An on Worker 1 and Binh on Worker 2 see different orders at 20/20 positions because each worker delivers locally before Redis relays the other worker's message, and the client has no reorder buffer or gap refetch.</li>
<li><strong>Incident 5 (Duplicate hybrid POSTs, missing SSE resume &amp; "Socket.IO for everything" — Lesson 6.5):</strong> <code>POST /api/messages</code> ignores <code>Idempotency-Key</code>, inserting duplicate rows and ringing <code>message:new</code> again on retry; the client appends blindly instead of merging by <code>id</code> when the socket event beats HTTP <code>201</code>; <code>GET /api/queue-stream</code> returns <code>501</code> instead of SSE with <code>Last-Event-ID</code>; and the team keeps reaching for Socket.IO even for CRUD and file uploads.</li>
</ul>

<div class="note-ct">Every scenario here mirrors real measurements taken on <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + Redis + Postgres): <code>src/socket/messaging.socket.ts:356</code> runs with <code>pingTimeout: 60000</code> and <code>0</code> uses of <code>connectionStateRecovery</code> (a silent black hole can hide up to 85 s), so chat writes go through HTTP <code>POST /threads/:id/messages</code> (<code>src/routes/messages.routes.ts:169</code>) and reconnects catch up via <code>batKip()</code> (<code>frontend/src/store/messagingStore.ts:1228,1785</code>) — <em>the socket is the doorbell, the database is the mailbox</em>. Across the whole codebase, <code>emitWithAck</code> appears <code>0</code> times (<code>frontend/src/lib/doiKhang/client.ts:160,171</code> uses <code>s.timeout(6000).emit(...)</code> without retry); backend has <code>2,606</code> HTTP routes, <code>58</code> <code>socket.on()</code> handlers, and <code>12</code> SSE endpoints (<code>text/event-stream</code>). On checkout, <code>frontend/src/lib/api.ts:3595</code> created a fresh <code>idempotencyKey</code> inside each click while <code>src/routes/payment.routes.ts:412</code> checked pending orders with <code>findFirst</code>, letting two tabs create two <code>PENDING</code> orders until guarded by a partial <code>UNIQUE</code> index.</div>

<p><strong>Everyday mental model:</strong> Default <strong>at-most-once</strong> emit is a campus loudspeaker announcement — if a student has headphones on for 5 seconds, the message is gone and nobody throws an error. An <strong>ack</strong> is a signed delivery slip, and a <strong>missing ack does not mean "not delivered"</strong> — the courier may have left the parcel at the door while the confirmation text got dropped in an elevator. A <strong>dedupe key (<code>messageId</code> / <code>Idempotency-Key</code>)</strong> is a unique invoice number printed by the customer before paying so the cashier's scanner refuses to bill the same basket twice. A <strong>sequence number (<code>seq</code>)</strong> is the ticket number at a clinic counter — even if patients walk in through two doors (two workers), calling 1, 2, 3 puts everyone back in exact order. Finally, the <strong>hybrid pattern</strong> stores official letters in the post-office safe (HTTP POST + DB <code>UNIQUE</code>) and uses Socket.IO solely as the doorbell telling nearby tabs to look inside.</p>

<p><strong>Security &amp; attacker angle:</strong> Without server-side deduplication and unpredictable UUID v4 keys, either an impatient user double-clicking across two tabs or an attacker replaying a captured request with <code>curl</code> can trigger duplicate lab-kit bookings or double-spend/double-credit bugs. Worse, if a client uses <code>Date.now()</code> or a per-client counter (<code>1, 2, 3</code>) as <code>messageId</code>, two concurrent clients collide (measured in Lesson 6.3: 399,981 collisions in 400,000 IDs for <code>Date.now()</code>) — one user's booking can be silently swallowed as a "duplicate" of another user's! Always require a client-generated UUID v4, enforce <code>UNIQUE</code> in the database (scoped by user when appropriate), and forward that same key to every external provider.</p>

<p><strong>Chapter 6 lessons practiced in this lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">6.1 Default is at-most-once</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">6.2 At-least-once with ack + retry</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">6.3 Exactly-once with a dedupe layer</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">6.4 Ordering guarantees</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5 When to use HTTP instead of Socket.IO</a>. <em>Cross-course reading:</em> <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 Retries, backoff &amp; idempotency</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-5-hop-dong-api">Node.js 6.5 API contracts &amp; idempotency</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-1-insert">PostgreSQL 4.1 INSERT &amp; UPSERT</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3 Partial indexes</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 Streams</a>, and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5 Keep-alive &amp; timeouts</a>. <strong>Estimated time:</strong> 90–120 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 5 Sprint 6 bugs</span><span class="lz-d">Run <code>kiem-thu.mjs diagnose</code> on untouched starter code, map all 5 failures to root causes, and answer 3 diagnostic questions.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure at-most-once &amp; CSR</span><span class="lz-d">Finish <code>do-mat-tin.mjs</code> with a TCP proxy: prove silent loss on cut/blackhole and contrast <code>SessionAwareAdapter</code> vs <code>RedisAdapter</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Build ack + retry + multi-tab</span><span class="lz-d">Fix <code>sendChatWithRetry</code>, always call <code>ack()</code> with atomic DB dedupe, and wire server-to-client <code>emitWithAck</code> with offline fallback.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Compare 4 dedupe stores &amp; pay</span><span class="lz-d">Fix Redis <code>SET NX EX</code> and DB <code>UNIQUE</code> across 2 workers, observe why SETNX crashes drop payment to 0, and pass <code>Idempotency-Key</code> to the provider.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fix async &amp; 2-worker ordering</span><span class="lz-d">Serialize per-socket async DB writes, assign monotonic Redis <code>seq</code> across 2 workers, and build a reorder buffer with gap refetch.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Hybrid HTTP, SSE &amp; selector</span><span class="lz-d">Implement idempotent <code>POST /api/messages</code> + Socket.IO doorbell, client merge by <code>id</code>, SSE <code>Last-Event-ID</code>, and transport decision helpers.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Clients (<code>socket.io-client</code> 4.8.3 + <code>fetch</code>)</span><span class="lz-v">Generates UUID v4 <code>messageId</code> / <code>Idempotency-Key</code> once, runs bounded <code>timeout().emitWithAck()</code> retries, buffers out-of-order <code>seq</code>, and merges HTTP + socket items by <code>id</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Fault-Injection Proxy &amp; HTTP/SSE Edge (<code>node:net</code>, <code>node:http</code>)</span><span class="lz-v">Simulates hard TCP cuts and silent black holes on port <code>19162</code>; exposes <code>POST /api/messages</code> and <code>GET /api/queue-stream</code> (SSE) on port <code>19168</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Socket.IO Workers (<code>reliability-gateway.mjs</code>, ports <code>19166–19167</code>)</span><span class="lz-v">Two workers bridged by <code>@socket.io/redis-adapter</code> 8.3.0 with per-socket Promise ingress queues, always-called acks, and cluster-wide sequence publishing.</span></div>
<div class="lz-layer"><span class="lz-k">State &amp; Side-Effect Stores (<code>node:sqlite</code> + Redis 8.2.2 + Provider)</span><span class="lz-v">SQLite <code>UNIQUE</code> tables &amp; ACID transactions, temp local Redis on <code>19160</code>/<code>19165</code> (<code>SET NX EX</code>, <code>INCR</code>, pub/sub), and an idempotent external payment provider.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to:</p>
<ul>
<li>Prove experimentally that default Socket.IO <code>emit()</code> is at-most-once fire-and-forget on both TCP cuts and silent black holes, and demonstrate why <code>connectionStateRecovery</code> recovers <code>30/30</code> on in-memory <code>SessionAwareAdapter</code> yet fails (<code>recovered=false</code>) on classic <code>@socket.io/redis-adapter</code>.</li>
<li>Implement reliable at-least-once delivery in both directions: client-to-server <code>socket.timeout().emitWithAck()</code> with one client-generated UUID v4 + bounded backoff retry + atomic server dedupe, and server-to-client <code>io.to(...).timeout().emitWithAck()</code> with offline fallback.</li>
<li>Benchmark four deduplication layers side by side across 2 concurrent workers (check-then-insert, per-worker <code>Map</code>, Redis <code>SET NX EX</code>, DB <code>UNIQUE</code>) and explain why payment safety requires forwarding <code>messageId</code> as <code>Idempotency-Key</code> to every external side-effect boundary.</li>
<li>Preserve message ordering across three layers: inside an async server handler (per-socket Promise queue), across 2 workers using Redis adapter (monotonic cluster <code>seq</code>), and across reconnect gaps (client reorder buffer with duplicate drop + gap refetch).</li>
<li>Build the production hybrid pattern (<code>POST /api/messages</code> with <code>Idempotency-Key</code> + Socket.IO doorbell + client merge by <code>id</code>), serve resumable SSE via <code>Last-Event-ID</code>, and apply Lesson 6.1 and 6.5 decision rules accurately.</li>
</ul>
<div class="callout ok"><p><strong>Done when (entire lab):</strong></p>
<ul>
<li>Task 1: running <code>node chay/io-lab-6/khoi-dau/kiem-thu.mjs diagnose</code> on untouched starter code prints <code>0/4 nhiem vu PASS</code>, and you fill out the 5-row root-cause table plus 3 diagnostic answers before editing code.</li>
<li>Task 2: running your completed <code>chay/io-lab-6/khoi-dau/do-mat-tin.mjs</code> matches <code>chay/io-lab-6/giai/task2-do-mat-tin.txt</code> line-for-line (<code>diff -u</code> exits <code>0</code>).</li>
<li>Tasks 3–6: running <code>node chay/io-lab-6/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>.</li>
<li>Every server and temporary Redis instance uses only ports <code>19160–19168</code> (inside <code>19150–19199</code>) and shuts down cleanly without Docker or stray background processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>System requirements:</strong> Node.js 22+ (22.13+ has <code>node:sqlite</code> enabled by default; on older Node 22.5–22.12 pass <code>--experimental-sqlite</code> before the script path) and local <code>redis-server</code> on your PATH (no Docker or Postgres server needed — SQLite runs in-memory via <code>node:sqlite</code> and Redis launches ephemerally via <code>cong-cu/redis-tam.mjs</code>):</p>
<ul>
<li><strong>macOS:</strong> <code>brew install redis</code>.</li>
<li><strong>Ubuntu / Debian Linux:</strong> <code>sudo apt install redis-server</code>.</li>
<li><strong>Windows:</strong> install Redis inside <strong>WSL2 (Ubuntu)</strong> with <code>sudo apt install redis-server</code> and run the lab inside WSL2 (or set <code>REDIS_URL=redis://127.0.0.1:6379</code> to reuse an existing local Redis).</li>
</ul>
<p>No browser is required. All expected outputs below were captured live on the authoring machine (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, <code>redis-server</code> 8.2.2). Every count, status code, and PASS/FAIL line is deterministic by design (note: in Task 1's untouched starter <code>5b</code>, <code>diffPositions</code> may vary slightly around <code>16–20</code> on slower CPUs, while Task 5's fixed run must always be <code>0</code>).</p>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-6/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-6 starter kit (3 starter files + 1 shared helper)
mkdir -p lab-io-6 &amp;&amp; cd lab-io-6
mkdir -p chay/io-lab-6/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-6",
  "private": true,
  "type": "module",
  "dependencies": {
    "@socket.io/redis-adapter": "8.3.0",
    "redis": "4.7.1",
    "socket.io": "4.8.3",
    "socket.io-client": "4.8.3"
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

cat &gt; chay/io-lab-6/khoi-dau/do-mat-tin.mjs &lt;&lt;'EOF'
// do-mat-tin.mjs — Khung KHOI DAU cho Nhiem vu 2 (Bai 6.1: At-most-once &amp; connectionStateRecovery)
// Chay tu thu muc goc: node chay/io-lab-6/khoi-dau/do-mat-tin.mjs
// Chi dung cong 19160 (Redis tam), 19161 (Socket.IO server), 19162 (TCP proxy).

import net from 'node:net';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19160;
const SERVER_PORT = 19161;
const PROXY_PORT = 19162;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Watchdog an toan &lt;= 25 giay de tranh treo tien trinh
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-mat-tin.mjs vuot qua 25 giay');
  process.exit(1);
}, 25000);
watchdog.unref();

// Proxy TCP giua client (19162) va server (19161):
// - mode = 'pass': chuyen tiep moi byte
// - mode = 'blackhole': nuot im moi byte, KHONG dong ket noi (gia lap Wi-Fi chet / NAT quen)
// - cutAll(): huy moi ket noi TCP dang mo (gia lap mang dut dot ngot)
function createTcpProxy(listenPort, targetPort) {
  let mode = 'pass';
  const pairs = new Set();

  const proxy = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = [clientSock, serverSock];
    pairs.add(pair);

    clientSock.on('data', (chunk) =&gt; {
      if (mode === 'pass' &amp;&amp; !serverSock.destroyed) serverSock.write(chunk);
    });
    serverSock.on('data', (chunk) =&gt; {
      if (mode === 'pass' &amp;&amp; !clientSock.destroyed) clientSock.write(chunk);
    });

    const cleanup = () =&gt; {
      pairs.delete(pair);
      if (!clientSock.destroyed) clientSock.destroy();
      if (!serverSock.destroyed) serverSock.destroy();
    };
    clientSock.on('error', cleanup);
    serverSock.on('error', cleanup);
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });

  return {
    start: () =&gt; new Promise((res, rej) =&gt; {
      proxy.once('error', rej);
      proxy.listen(listenPort, '127.0.0.1', () =&gt; res());
    }),
    setMode: (nextMode) =&gt; { mode = nextMode; },
    cutAll: () =&gt; {
      for (const [a, b] of pairs) {
        a.destroy();
        b.destroy();
      }
      pairs.clear();
    },
    close: () =&gt; new Promise((res) =&gt; {
      for (const [a, b] of pairs) {
        a.destroy();
        b.destroy();
      }
      pairs.clear();
      proxy.close(() =&gt; res());
    }),
  };
}

function formatMissingRange(total, receivedIds) {
  const seen = new Set(receivedIds);
  const missing = [];
  for (let i = 1; i &lt;= total; i++) {
    if (!seen.has(i)) missing.push(i);
  }
  if (!missing.length) return 'none';
  if (missing.length &gt; 2 &amp;&amp; missing[missing.length - 1] - missing[0] === missing.length - 1) {
    return &#96;&#36;{missing[0]}..&#36;{missing[missing.length - 1]}&#96;;
  }
  return missing.join(',');
}

// TODO (Nhiem vu 2a &amp; 2b):
// Ham tro giup co san trong tep nay: sleep(ms), createTcpProxy() (voi start, setMode, cutAll, close),
// va formatMissingRange(total, receivedIds). Ban can viet them waitForCount(arr, target, timeoutMs = 4000)
// de cho mang received dat du so tin ky vong thay vi sleep mu.
//
// Hoan thien ham runScenario(name, opts) cho 4 kich ban:
// 1) 'cut'        : khong CSR, khong Redis adapter -&gt; sau khi nhan 10 tin, dat proxy.setMode('blackhole')
//                   roi goi proxy.cutAll() de dong ngay cac ket noi TCP va chan noi lai som, phat 11..18,
//                   mo lai proxy ('pass'), noi lai roi phat 19..30 (cho tong 22 tin).
// 2) 'blackhole'  : khong CSR, khong Redis adapter -&gt; sau khi nhan 10 tin, dat proxy.setMode('blackhole'),
//                   phat 11..20 (cach nhau 25ms) trong ho den, cho client disconnect ('ping timeout'),
//                   mo lai proxy ('pass') + cutAll(), noi lai roi phat 21..30 (cho tong 20 tin).
// 3) 'csr-memory' : bat connectionStateRecovery: { maxDisconnectionDuration: 60000 } voi in-memory adapter
//                   -&gt; giong 'cut', kiem tra recovered=true va cho nhan du 30/30 tin.
// 4) 'csr-redis'  : bat connectionStateRecovery + @socket.io/redis-adapter (Redis :19160)
//                   -&gt; giong 'cut', chung minh recovered=false va van mat 8 tin 11..18 (cho tong 22 tin).
async function runScenario(name, opts) {
  console.log(&#96;=== KICH BAN: &#36;{name} ===&#96;);
  console.log('TODO: chua cai dat runScenario() cho', opts);
}

async function main() {
  const redisProc = process.env.REDIS_URL
    ? { port: null, url: process.env.REDIS_URL, tat: async () =&gt; {} }
    : await batRedisTam(REDIS_PORT);
  const redisUrl = redisProc.url ?? &#96;redis://127.0.0.1:&#36;{redisProc.port}&#96;;

  try {
    await runScenario('cut', { fault: 'cut', csr: false, useRedis: false, redisUrl });
    await runScenario('blackhole', { fault: 'blackhole', csr: false, useRedis: false, redisUrl });
    await runScenario('csr-memory', { fault: 'cut', csr: true, useRedis: false, redisUrl });
    await runScenario('csr-redis', { fault: 'cut', csr: true, useRedis: true, redisUrl });
  } finally {
    await redisProc.tat();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-6/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Bo chan doan &amp; nghiem thu cho Lab 6 (LabFlow Live Desk — Sprint 6)
// Chay tu thu muc goc:
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs diagnose   (Nhiem vu 1)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 3          (Nhiem vu 3)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 4          (Nhiem vu 4)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 5          (Nhiem vu 5)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 6          (Nhiem vu 6)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs all        (Nghiem thu toan bo)
// KHONG sua tep nay.

import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  sendChatWithRetry,
  registerChatSendHandler,
  notifyUserWithAck,
  createOrderDedupeHandler,
  processPaymentSafe,
  attachOrderedIngress,
  publishOrderedMessage,
  createReorderBuffer,
  createHybridServer,
  mergeRealtimeAndHttpMessage,
  classifyAtMostOnce,
  chooseTransport,
} from './reliability-gateway.mjs';

const REDIS_PORT = 19165;
const PORT_A = 19166;
const PORT_B = 19167;
const PORT_HYBRID = 19168;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs vuot qua 25 giay');
  process.exit(1);
}, 25000);
watchdog.unref();

function createLabDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE chat_messages_naive (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT,
      text TEXT
    );
    CREATE TABLE chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT UNIQUE NOT NULL,
      text TEXT NOT NULL
    );
    CREATE TABLE orders_naive (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mode TEXT NOT NULL,
      message_id TEXT NOT NULL,
      amount INTEGER NOT NULL
    );
    CREATE TABLE orders_unique (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT UNIQUE NOT NULL,
      amount INTEGER NOT NULL
    );
    CREATE TABLE payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT UNIQUE NOT NULL,
      amount INTEGER NOT NULL,
      charge_id TEXT NOT NULL
    );
    CREATE TABLE hybrid_messages_naive (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idem_key TEXT,
      text TEXT NOT NULL
    );
    CREATE TABLE hybrid_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idem_key TEXT UNIQUE NOT NULL,
      text TEXT NOT NULL
    );
  &#96;);
  return db;
}

function createFakePaymentProvider() {
  let chargeCount = 0;
  let totalCharged = 0;
  const byIdemKey = new Map();

  return {
    async charge({ idempotencyKey, amount }) {
      if (idempotencyKey &amp;&amp; byIdemKey.has(idempotencyKey)) {
        return { ...byIdemKey.get(idempotencyKey), replayed: true };
      }
      chargeCount++;
      totalCharged += amount;
      const rec = { chargeId: &#96;chg_&#36;{chargeCount}&#96;, amount, replayed: false };
      if (idempotencyKey) byIdemKey.set(idempotencyKey, rec);
      return rec;
    },
    stats() {
      return { chargeCount, totalCharged };
    },
  };
}

async function connectWs(port) {
  const client = connectClient(&#96;http://127.0.0.1:&#36;{port}&#96;, {
    transports: ['websocket'],
    forceNew: true,
    reconnection: false,
  });
  await new Promise((res, rej) =&gt; {
    client.once('connect', res);
    client.once('connect_error', rej);
  });
  return client;
}

// ============================================================================
// SUITE 3 (Bai 6.2): Ack + timeout + retry + dedupe + server-to-client ack
// ============================================================================
async function testTask3() {
  console.log('=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===');
  const db = createLabDb();
  const io = new Server(PORT_A);
  const issues = [];

  io.on('connection', (sk) =&gt; {
    const role = sk.handshake.auth?.role;
    if (role === 'sender-urgent') {
      registerChatSendHandler(sk, db, { dropFirstAck: false });
    } else if (role === 'sender-drop-ack') {
      registerChatSendHandler(sk, db, { dropFirstAck: true });
    } else if (role === 'sender-dead') {
      sk.on('chat:send', () =&gt; {
        // co tinh khong ack de kiem thu gioi han retry + backoff
      });
    } else if (role === 'tab-online') {
      sk.join('user:42');
    } else if (role === 'tab-silent') {
      sk.join('user:99');
    }
  });

  const cUrgent = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'sender-urgent' },
  });
  const cDrop = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'sender-drop-ack' },
  });
  const cDead = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'sender-dead' },
  });
  const tab1 = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'tab-online' },
  });
  const tab2 = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'tab-online' },
  });
  const tabSilent = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'tab-silent' },
  });

  tab1.on('notification:new', (_p, ack) =&gt; { if (typeof ack === 'function') ack({ tab: 'A', ok: true }); });
  tab2.on('notification:new', (_p, ack) =&gt; { if (typeof ack === 'function') ack({ tab: 'B', ok: true }); });
  tabSilent.on('notification:new', () =&gt; { /* khong ack de mo phong tab treo */ });

  await Promise.all([cUrgent, cDrop, cDead, tab1, tab2, tabSilent].map(
    (c) =&gt; new Promise((res) =&gt; c.once('connect', res)),
  ));
  await sleep(40);

  // 3a: tin khan (urgent: true) PHAI duoc server ack, khong timeout
  let urgentOk = false;
  let urgentErr = 'none';
  try {
    const res = await sendChatWithRetry(cUrgent, { text: 'May do oscilloscope bi dut day', urgent: true }, {
      timeoutMs: 250, maxAttempts: 2, baseDelayMs: 40,
    });
    urgentOk = res?.ok === true &amp;&amp; typeof res.id === 'number';
  } catch (err) {
    urgentErr = err.message;
  }
  console.log(&#96;3a urgent-ack: ok=&#36;{urgentOk} | err=&#36;{urgentErr}&#96;);
  if (!urgentOk) issues.push('3a: server quen ack() cho tin urgent');

  // 3b: ack lan 1 bi mat -&gt; client retry dung CUNG messageId -&gt; DB chi 1 dong, lan 2 duplicate=true
  const attemptIds = [];
  let retryRes = null;
  let retryErr = 'none';
  try {
    retryRes = await sendChatWithRetry(cDrop, { text: 'Xin muon kit ESP32-S3' }, {
      timeoutMs: 200,
      maxAttempts: 3,
      baseDelayMs: 50,
      onAttempt: (_n, id) =&gt; attemptIds.push(id),
    });
  } catch (err) {
    retryErr = err.message;
  }
  const sameIdAcrossRetries = attemptIds.length &gt;= 2 &amp;&amp; new Set(attemptIds).size === 1;
  const rowsFixed = db.prepare('SELECT count(*) AS n FROM chat_messages WHERE text = ?').get('Xin muon kit ESP32-S3').n;
  const rowsNaive = db.prepare('SELECT count(*) AS n FROM chat_messages_naive WHERE text = ?').get('Xin muon kit ESP32-S3').n;
  const totalRows = rowsFixed + rowsNaive;
  console.log(
    &#96;3b retry-dedupe: attempts=&#36;{attemptIds.length} | sameMessageId=&#36;{sameIdAcrossRetries} | duplicate=&#36;{retryRes?.duplicate ?? 'err'} | dbRows=&#36;{totalRows} | err=&#36;{retryErr}&#96;,
  );
  if (!sameIdAcrossRetries || retryRes?.duplicate !== true || rowsFixed !== 1 || rowsNaive !== 0) {
    issues.push('3b: retry khong giu cung messageId hoac DB ghi trung / chua dung bang UNIQUE');
  }

  // 3c: server chet im lang -&gt; vong retry dung dung 3 lan va nem loi (khong lap vo han)
  const deadAttempts = [];
  let deadThrew = false;
  try {
    await sendChatWithRetry(cDead, { text: 'Ping server chet' }, {
      timeoutMs: 120,
      maxAttempts: 3,
      baseDelayMs: 30,
      onAttempt: (n) =&gt; deadAttempts.push(n),
    });
  } catch {
    deadThrew = true;
  }
  console.log(&#96;3c bounded-retry: attempts=&#36;{deadAttempts.join(',')} | threw=&#36;{deadThrew}&#96;);
  if (deadAttempts.length !== 3 || !deadThrew) {
    issues.push('3c: vong retry khong chay dung 3 lan hoac khong bao loi khi het luot');
  }

  // 3d: server-to-client ack cho 2 tab (user:42), 1 tab treo (user:99), va user offline (user:404)
  const savedOffline = [];
  const onUndelivered = async (uid, p) =&gt; { savedOffline.push(&#96;&#36;{uid}:&#36;{p.id}&#96;); };
  const rOnline = await notifyUserWithAck(io, '42', { id: 'n1', text: 'Den luot nhan thiet bi' }, { timeoutMs: 200, onUndelivered });
  const rSilent = await notifyUserWithAck(io, '99', { id: 'n2', text: 'Nhac tra oscilloscope' }, { timeoutMs: 180, onUndelivered });
  const rOffline = await notifyUserWithAck(io, '404', { id: 'n3', text: 'Xac nhan dat phong' }, { timeoutMs: 180, onUndelivered });

  console.log(
    &#96;3d server-to-client-ack: online(delivered=&#36;{rOnline.delivered},acks=&#36;{rOnline.ackCount}) | silent(delivered=&#36;{rSilent.delivered},fallback=&#36;{rSilent.fallbackSaved}) | offline(delivered=&#36;{rOffline.delivered},fallback=&#36;{rOffline.fallbackSaved}) | saved=[&#36;{savedOffline.join(',')}]&#96;,
  );
  if (!rOnline.delivered || rOnline.ackCount !== 2 || rSilent.delivered || !rSilent.fallbackSaved || rOffline.delivered || !rOffline.fallbackSaved || savedOffline.length !== 2) {
    issues.push('3d: server-to-client ack chua doi du 2 tab hoac khong goi onUndelivered khi timeout/offline');
  }

  for (const c of [cUrgent, cDrop, cDead, tab1, tab2, tabSilent]) c.disconnect();
  await new Promise((res) =&gt; io.close(() =&gt; res()));
  db.close();

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 3: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

// ============================================================================
// SUITE 4 (Bai 6.3): So 4 kho dedupe tren 2 worker &amp; Payment an toan khi sap
// ============================================================================
async function testTask4(redisUrl) {
  console.log('=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===');
  const db = createLabDb();
  const redis = createClient({ url: redisUrl });
  redis.on('error', () =&gt; {});
  await redis.connect();
  const issues = [];

  const ORDER_COUNT = 20;
  const results = {};

  for (const mode of ['check-then-insert', 'map', 'setnx', 'unique']) {
    const w1 = new Server(PORT_A);
    const w2 = new Server(PORT_B);
    const h1 = createOrderDedupeHandler(mode, { db, redis, ioDelayMs: 20 });
    const h2 = createOrderDedupeHandler(mode, { db, redis, ioDelayMs: 20 });
    w1.on('connection', (sk) =&gt; sk.on('order:create', async (d, ack) =&gt; ack(await h1(d))));
    w2.on('connection', (sk) =&gt; sk.on('order:create', async (d, ack) =&gt; ack(await h2(d))));

    const [c1, c2] = await Promise.all([connectWs(PORT_A), connectWs(PORT_B)]);

    // Gui 20 don, moi don gui CUNG LUC 2 ban giong messageId toi Worker 1 va Worker 2
    await Promise.all(
      Array.from({ length: ORDER_COUNT }, async (_, i) =&gt; {
        const d = { messageId: randomUUID(), amount: 50000 + i * 1000 };
        await Promise.all([
          c1.timeout(2000).emitWithAck('order:create', d),
          c2.timeout(2000).emitWithAck('order:create', d),
        ]);
      }),
    );

    const rowStats = mode === 'unique'
      ? (() =&gt; {
          const u = db.prepare('SELECT count(*) AS n, count(DISTINCT message_id) AS k FROM orders_unique').get();
          const n = db.prepare('SELECT count(*) AS n, count(DISTINCT message_id) AS k FROM orders_naive WHERE mode = ?').get('unique');
          return { rows: u.n + n.n, uniqueIds: u.k + n.k, fromUniqueTable: u.n };
        })()
      : (() =&gt; {
          const r = db.prepare('SELECT count(*) AS n, count(DISTINCT message_id) AS k FROM orders_naive WHERE mode = ?').get(mode);
          return { rows: r.n, uniqueIds: r.k, fromUniqueTable: 0 };
        })();

    const dupCount = rowStats.rows - rowStats.uniqueIds;
    results[mode] = { ...rowStats, dupCount };
    console.log(
      &#96;4a dedupe[&#36;{mode.padEnd(17)}]: &#36;{ORDER_COUNT} don x 2 worker dong thoi =&gt; &#36;{rowStats.rows} dong | trung=&#36;{dupCount}&#96;,
    );

    c1.disconnect();
    c2.disconnect();
    await Promise.all([
      new Promise((res) =&gt; w1.close(() =&gt; res())),
      new Promise((res) =&gt; w2.close(() =&gt; res())),
    ]);
  }

  if (results.setnx.rows !== ORDER_COUNT || results.setnx.dupCount !== 0) {
    issues.push(&#96;4a: setnx phai con &#36;{ORDER_COUNT} dong va 0 trung (dang &#36;{results.setnx.rows} dong, &#36;{results.setnx.dupCount} trung)&#96;);
  }
  if (results.unique.fromUniqueTable !== ORDER_COUNT || results.unique.rows !== ORDER_COUNT || results.unique.dupCount !== 0) {
    issues.push(&#96;4a: unique phai ghi vao bang orders_unique (&#36;{ORDER_COUNT} dong, 0 trung)&#96;);
  }

  // 4b: doi chung vi sao Redis SET NX truoc khi tru tien mat thanh toan khi sap (Bai 6.3)
  const setnxProvider = createFakePaymentProvider();
  const setnxMsgId = randomUUID();
  const runNaiveSetnxPay = async (crashAfterSetnx) =&gt; {
    const acquired = await redis.set(&#96;pay-setnx:&#36;{setnxMsgId}&#96;, '1', { NX: true, EX: 3600 });
    if (!acquired) return { ok: true, duplicate: true };
    if (crashAfterSetnx) throw new Error('CRASH_AFTER_SETNX');
    return setnxProvider.charge({ idempotencyKey: setnxMsgId, amount: 100000 });
  };
  await runNaiveSetnxPay(true).catch(() =&gt; {});
  const setnxRetry = await runNaiveSetnxPay(false);
  const setnxStats = setnxProvider.stats();
  console.log(
    &#96;4b setnx-crash-demo: retryDuplicate=&#36;{setnxRetry.duplicate} | providerCharges=&#36;{setnxStats.chargeCount} | totalCharged=&#36;{setnxStats.totalCharged}&#96;,
  );

  // 4c: mo phong server sap sau tru tien, truoc COMMIT -&gt; phai chuyen messageId lam Idempotency-Key
  const provider = createFakePaymentProvider();
  const payMsgId = randomUUID();
  let crashCaught = false;
  try {
    await processPaymentSafe({ messageId: payMsgId, amount: 100000 }, {
      db, provider, crashBeforeCommit: true,
    });
  } catch (err) {
    crashCaught = err.message === 'CRASH_BEFORE_COMMIT';
  }
  // Client thu lai cung messageId sau khi server len lai
  const retryPay = await processPaymentSafe({ messageId: payMsgId, amount: 100000 }, {
    db, provider, crashBeforeCommit: false,
  });
  // Client thu lai them lan 3 (da commit roi -&gt; phai tra duplicate: true)
  const thirdPay = await processPaymentSafe({ messageId: payMsgId, amount: 100000 }, {
    db, provider, crashBeforeCommit: false,
  });

  const payRows = db.prepare('SELECT count(*) AS n FROM payments WHERE message_id = ?').get(payMsgId).n;
  const provStats = provider.stats();
  console.log(
    &#96;4c payment-crash-safe: crashCaught=&#36;{crashCaught} | dbRows=&#36;{payRows} | providerCharges=&#36;{provStats.chargeCount} | totalCharged=&#36;{provStats.totalCharged} | thirdDuplicate=&#36;{thirdPay.duplicate}&#96;,
  );
  if (!crashCaught || payRows !== 1 || provStats.chargeCount !== 1 || provStats.totalCharged !== 100000 || retryPay.ok !== true || thirdPay.duplicate !== true) {
    issues.push('4c: thanh toan sau sap truoc COMMIT khong dat dung 1 dong DB + 1 lan tru tien (100000 d)');
  }

  await redis.quit();
  db.close();

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 4: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

// ============================================================================
// SUITE 5 (Bai 6.4): Thu tu handler async, 2 worker Redis adapter &amp; gap refetch
// ============================================================================
async function testTask5(redisUrl) {
  console.log('=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===');
  const issues = [];

  // 5a: 1 socket, 12 tin gui lien tiep vao handler async co do tre nguoc (tin dau cham, tin sau nhanh)
  const ioSingle = new Server(PORT_A);
  const persistedOrder = [];
  ioSingle.on('connection', (sk) =&gt; {
    attachOrderedIngress(sk, async (item) =&gt; {
      // Do tre co dinh theo clientSeq (tin 1 cham 36ms, tin 12 nhanh 3ms) -&gt; luon dao neu khong xep hang!
      const delay = (13 - item.clientSeq) * 3;
      await sleep(delay);
      persistedOrder.push(item.clientSeq);
    });
  });

  const cSingle = await connectWs(PORT_A);
  const ackPromises = [];
  for (let i = 1; i &lt;= 12; i++) {
    ackPromises.push(cSingle.timeout(2000).emitWithAck('log:append', { clientSeq: i }));
  }
  await Promise.all(ackPromises);
  let inversions = 0;
  for (let i = 1; i &lt; persistedOrder.length; i++) {
    if (persistedOrder[i] &lt; persistedOrder[i - 1]) inversions++;
  }
  console.log(&#96;5a async-handler-order: persisted=[&#36;{persistedOrder.join(',')}] | inversions=&#36;{inversions}&#96;);
  if (persistedOrder.length !== 12 || inversions !== 0) {
    issues.push(&#96;5a: handler async dao thu tu (&#36;{inversions} lan dao) — can xep hang Promise theo socket&#96;);
  }
  cSingle.disconnect();
  await new Promise((res) =&gt; ioSingle.close(() =&gt; res()));

  // 5b: 2 worker + Redis adapter -&gt; An (W1) va Binh (W2) phai hien DUNG CUNG thu tu 1..20
  const openClusterWorker = async (port) =&gt; {
    const pub = createClient({ url: redisUrl });
    const sub = pub.duplicate();
    pub.on('error', () =&gt; {});
    sub.on('error', () =&gt; {});
    await Promise.all([pub.connect(), sub.connect()]);
    const io = new Server(port, { adapter: createAdapter(pub, sub) });
    io.on('connection', (sk) =&gt; sk.join('lab:A201'));
    return { io, pub, sub };
  };

  const seqRedis = createClient({ url: redisUrl });
  seqRedis.on('error', () =&gt; {});
  await seqRedis.connect();
  await seqRedis.del('seq:lab:A201');
  const history = new Map();
  const seqStore = {
    async nextSeq(room) {
      return Number(await seqRedis.incr(&#96;seq:&#36;{room}&#96;));
    },
    async save(room, msg) {
      if (!history.has(room)) history.set(room, []);
      history.get(room).push(msg);
    },
    getRange(room, fromSeq, toSeq) {
      return (history.get(room) ?? []).filter((m) =&gt; m.seq &gt;= fromSeq &amp;&amp; m.seq &lt;= toSeq);
    },
  };

  const w1 = await openClusterWorker(PORT_A);
  const w2 = await openClusterWorker(PORT_B);
  const [an, binh] = await Promise.all([connectWs(PORT_A), connectWs(PORT_B)]);
  await sleep(80);

  const anView = [];
  const binhView = [];
  const anBuf = createReorderBuffer({ onDeliver: (m) =&gt; anView.push(m.label) });
  const binhBuf = createReorderBuffer({ onDeliver: (m) =&gt; binhView.push(m.label) });
  an.on('room:msg', (m) =&gt; anBuf.push(m));
  binh.on('room:msg', (m) =&gt; binhBuf.push(m));

  // 10 luot: moi luot W1 phat Ak va W2 phat Bk CUNG LUC
  for (let k = 1; k &lt;= 10; k++) {
    await Promise.all([
      publishOrderedMessage(w1.io, 'lab:A201', &#96;A&#36;{k}&#96;, seqStore),
      publishOrderedMessage(w2.io, 'lab:A201', &#96;B&#36;{k}&#96;, seqStore),
    ]);
  }
  const deadline = Date.now() + 2000;
  while ((anView.length &lt; 20 || binhView.length &lt; 20) &amp;&amp; Date.now() &lt; deadline) {
    await sleep(20);
  }

  let diffPositions = 0;
  for (let i = 0; i &lt; 20; i++) {
    if (anView[i] !== binhView[i]) diffPositions++;
  }
  const anStats = anBuf.stats();
  const binhStats = binhBuf.stats();
  console.log(
    &#96;5b two-worker-order: anCount=&#36;{anView.length} | binhCount=&#36;{binhView.length} | diffPositions=&#36;{diffPositions} | lastSeq=&#36;{anStats.lastSeenSeq}/&#36;{binhStats.lastSeenSeq}&#96;,
  );
  if (anView.length !== 20 || binhView.length !== 20 || diffPositions !== 0 || anStats.lastSeenSeq !== 20 || binhStats.lastSeenSeq !== 20) {
    issues.push(&#96;5b: An va Binh thay thu tu khac nhau (&#36;{diffPositions} vi tri lech) hoac thieu seq&#96;);
  }

  an.disconnect();
  binh.disconnect();
  await Promise.all([
    new Promise((res) =&gt; w1.io.close(() =&gt; res())),
    new Promise((res) =&gt; w2.io.close(() =&gt; res())),
  ]);
  await Promise.all([w1.sub.quit(), w1.pub.quit(), w2.sub.quit(), w2.pub.quit(), seqRedis.quit()]);

  // 5c: Reorder buffer + bo tin trung + gap detection &gt; maxGap -&gt; trigger refetch
  const delivered = [];
  const gapStore = Array.from({ length: 12 }, (_, i) =&gt; ({ seq: i + 1, label: &#96;M&#36;{i + 1}&#96; }));
  const buf = createReorderBuffer({
    maxGap: 3,
    onDeliver: (m) =&gt; delivered.push(m.seq),
    onGapRefetch: async (fromSeq, toSeq) =&gt; gapStore.filter((m) =&gt; m.seq &gt;= fromSeq &amp;&amp; m.seq &lt;= toSeq),
  });

  // Den 1, 2, trung 2, den som 4 roi 3 (khong can refetch), nhay vot len 9 (gap 9-4=5 &gt; maxGap=3 -&gt; refetch 5..8), roi 10
  buf.push({ seq: 1, label: 'M1' });
  buf.push({ seq: 2, label: 'M2' });
  buf.push({ seq: 2, label: 'M2-dup' });
  buf.push({ seq: 4, label: 'M4' });
  buf.push({ seq: 3, label: 'M3' });
  buf.push({ seq: 9, label: 'M9' });
  await sleep(40);
  buf.push({ seq: 10, label: 'M10' });

  const bStats = buf.stats();
  const expected = '1,2,3,4,5,6,7,8,9,10';
  console.log(
    &#96;5c reorder-gap-refetch: delivered=[&#36;{delivered.join(',')}] | refetchCalls=&#36;{bStats.refetchCalls} | pending=&#36;{bStats.pendingBufferSize}&#96;,
  );
  if (delivered.join(',') !== expected || bStats.refetchCalls !== 1 || bStats.pendingBufferSize !== 0) {
    issues.push(&#96;5c: reorder buffer / gap refetch sai (delivered=[&#36;{delivered.join(',')}], refetchCalls=&#36;{bStats.refetchCalls})&#96;);
  }

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 5: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

// ============================================================================
// SUITE 6 (Bai 6.5 &amp; 6.1): Hybrid HTTP + Socket.IO, SSE &amp; Bo chon transport
// ============================================================================
async function testTask6() {
  console.log('=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===');
  const db = createLabDb();
  const { httpServer, io } = createHybridServer(db);
  const issues = [];

  await new Promise((res) =&gt; httpServer.listen(PORT_HYBRID, '127.0.0.1', res));
  const listener = await connectWs(PORT_HYBRID);
  const bellEvents = [];
  listener.on('message:new', (msg) =&gt; bellEvents.push(msg));
  await sleep(40);

  // 6a: POST /api/messages thieu Idempotency-Key -&gt; 400; gui 2 lan cung khoa -&gt; 201 roi 200 duplicate=true, chuong chi reo 1 lan
  const resNoKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/messages&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Khong co khoa' }),
  });

  const idemKey = randomUUID();
  const res1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/messages&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'Idempotency-Key': idemKey },
    body: JSON.stringify({ text: 'Da ban giao kit STM32' }),
  });
  const body1 = await res1.json();

  const res2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/messages&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'Idempotency-Key': idemKey },
    body: JSON.stringify({ text: 'Da ban giao kit STM32' }),
  });
  const body2 = await res2.json();
  await sleep(60);

  const dbCount = db.prepare('SELECT count(*) AS n FROM hybrid_messages').get().n;
  console.log(
    &#96;6a hybrid-post: noKeyStatus=&#36;{resNoKey.status} | first=&#36;{res1.status}(id=&#36;{body1.id}) | retry=&#36;{res2.status}(id=&#36;{body2.id},dup=&#36;{body2.duplicate ?? false}) | bellEvents=&#36;{bellEvents.length} | dbRows=&#36;{dbCount}&#96;,
  );
  if (resNoKey.status !== 400 || res1.status !== 201 || res2.status !== 200 || body2.duplicate !== true || body1.id !== body2.id || bellEvents.length !== 1 || dbCount !== 1) {
    issues.push('6a: POST /api/messages chua bat buoc Idempotency-Key hoac retry ghi trung / rung chuong 2 lan');
  }

  // 6b: Client gop tin khi socket 'message:new' toi truoc HTTP 201
  let uiList = [{ id: 1, text: 'Tin cu' }];
  uiList = mergeRealtimeAndHttpMessage(uiList, { id: 3, text: 'Tin 3 den truoc qua socket' });
  uiList = mergeRealtimeAndHttpMessage(uiList, { id: 2, text: 'Tin 2 tu HTTP' });
  uiList = mergeRealtimeAndHttpMessage(uiList, { id: 3, text: 'Tin 3 tu HTTP 201' });
  const mergedIds = uiList.map((m) =&gt; m.id).join(',');
  console.log(&#96;6b client-merge: ids=[&#36;{mergedIds}] | count=&#36;{uiList.length}&#96;);
  if (mergedIds !== '1,2,3' || uiList.length !== 3) {
    issues.push(&#96;6b: mergeRealtimeAndHttpMessage con trung hoac chua sap theo id (ids=[&#36;{mergedIds}])&#96;);
  }

  // 6c: SSE GET /api/queue-stream + noi lai voi Last-Event-ID: 3
  const sseFull = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/queue-stream&#96;);
  const sseFullText = await sseFull.text();
  const sseResume = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/queue-stream&#96;, {
    headers: { 'Last-Event-ID': '3' },
  });
  const sseResumeText = await sseResume.text();
  const fullIds = [...sseFullText.matchAll(/^id:&#92;s*(&#92;d+)/gm)].map((m) =&gt; m[1]).join(',');
  const resumeIds = [...sseResumeText.matchAll(/^id:&#92;s*(&#92;d+)/gm)].map((m) =&gt; m[1]).join(',');
  const isEventStream = (sseFull.headers.get('content-type') ?? '').includes('text/event-stream');
  console.log(
    &#96;6c sse-resume: status=&#36;{sseFull.status} | eventStream=&#36;{isEventStream} | fullIds=[&#36;{fullIds}] | resumeAfter3=[&#36;{resumeIds}]&#96;,
  );
  if (sseFull.status !== 200 || !isEventStream || fullIds !== '1,2,3,4,5' || resumeIds !== '4,5') {
    issues.push('6c: SSE /api/queue-stream sai content-type hoac khong tiep tuc tu Last-Event-ID + 1');
  }

  // 6d: Phan loai at-most-once (Bai 6.1) + Bo chon transport 3 tieu chi (Bai 6.5)
  const amoCases = [
    ['presence', 'at-most-once-ok'],
    ['typing', 'at-most-once-ok'],
    ['chart-tick', 'at-most-once-ok'],
    ['chat', 'need-strong-delivery'],
    ['payment', 'need-strong-delivery'],
    ['order-status', 'need-strong-delivery'],
  ];
  const amoPass = amoCases.filter(([f, exp]) =&gt; classifyAtMostOnce(f) === exp).length;

  const transportCases = [
    [{ needsServerPush: false, needsLowLatency: true, needsStrongDelivery: false }, 'http'], // search / profile update
    [{ needsServerPush: false, needsLowLatency: true, needsStrongDelivery: true }, 'http'], // payment checkout
    [{ isFileUpload: true, needsServerPush: false, needsLowLatency: false, needsStrongDelivery: true }, 'http'], // file upload
    [{ needsServerPush: true, needsLowLatency: true, needsStrongDelivery: false }, 'socket-no-ack'], // typing
    [{ needsServerPush: true, needsLowLatency: false, needsStrongDelivery: false, oneWayOnly: true }, 'sse'], // queue feed 1 chieu
    [{ needsServerPush: true, needsLowLatency: false, needsStrongDelivery: true }, 'hybrid'], // order status update
    [{ needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true, preferHttpReliability: true }, 'hybrid'], // chat kieu cuongthai.com
    [{ needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true }, 'socket-with-ack'], // chat qua socket + ack
  ];
  const transportPass = transportCases.filter(([spec, exp]) =&gt; chooseTransport(spec) === exp).length;
  console.log(&#96;6d decision-matrix: atMostOnce=&#36;{amoPass}/&#36;{amoCases.length} | chooseTransport=&#36;{transportPass}/&#36;{transportCases.length}&#96;);
  if (amoPass !== amoCases.length || transportPass !== transportCases.length) {
    issues.push(&#96;6d: phan loai at-most-once (&#36;{amoPass}/&#36;{amoCases.length}) hoac chooseTransport (&#36;{transportPass}/&#36;{transportCases.length}) chua du&#96;);
  }

  listener.disconnect();
  await new Promise((res) =&gt; io.close(() =&gt; res()));
  await new Promise((res) =&gt; httpServer.close(() =&gt; res()));
  db.close();

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 6: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

async function main() {
  const arg = process.argv[2] ?? 'all';
  const needsRedis = ['diagnose', 'all', '4', '5'].includes(arg);
  let redisProc = null;
  let redisUrl = process.env.REDIS_URL ?? '';

  if (needsRedis &amp;&amp; !redisUrl) {
    redisProc = await batRedisTam(REDIS_PORT);
    redisUrl = &#96;redis://127.0.0.1:&#36;{redisProc.port}&#96;;
  }

  try {
    if (arg === '3') {
      const ok = await testTask3();
      process.exit(ok ? 0 : 1);
    }
    if (arg === '4') {
      const ok = await testTask4(redisUrl);
      process.exit(ok ? 0 : 1);
    }
    if (arg === '5') {
      const ok = await testTask5(redisUrl);
      process.exit(ok ? 0 : 1);
    }
    if (arg === '6') {
      const ok = await testTask6();
      process.exit(ok ? 0 : 1);
    }

    const r3 = await testTask3();
    const r4 = await testTask4(redisUrl);
    const r5 = await testTask5(redisUrl);
    const r6 = await testTask6();
    const passed = [r3, r4, r5, r6].filter(Boolean).length;
    const label = arg === 'diagnose' ? 'TONG KET CHAN DOAN' : 'TONG KET NGHIEM THU';
    console.log(&#96;=== &#36;{label}: &#36;{passed}/4 nhiem vu PASS ===&#96;);
    if (arg === 'diagnose') {
      process.exit(0);
    }
    process.exit(passed === 4 ? 0 : 1);
  } finally {
    if (redisProc) await redisProc.tat();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-6/khoi-dau/reliability-gateway.mjs &lt;&lt;'EOF'
// reliability-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 6)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIEM VU 3 (Bai 6.2): At-least-once bang ack + timeout + retry + nguoc chieu
// ============================================================================

export async function sendChatWithRetry(socket, payload, opts = {}) {
  const {
    timeoutMs = 300,
    maxAttempts = 3,
    baseDelayMs = 80,
    onAttempt = () =&gt; {},
  } = opts;

  // TODO (Nhiem vu 3a):
  // Ma khoi dau mac 3 loi kinh dien cua Bai 6.2:
  // 1) Sinh messageId moi BEN TRONG vong thu lai -&gt; moi lan retry tao mot tin trung moi!
  // 2) Khong gan .timeout(timeoutMs) truoc emitWithAck -&gt; neu server quen ack(), client treo vo han.
  //    (De tranh treo kiem-thu.mjs, ma hong tam chan o 1 lan thu khong retry.)
  // 3) Khong co vong thu lai co gioi han (maxAttempts) + backoff (attempt * baseDelayMs).
  //
  // Can sua:
  // - Tao const messageId = payload.messageId ?? randomUUID() MOT LAN truoc vong for
  //   (giu lai payload.messageId neu ben goi da truyen san khi thu lai o tang tren, chi sinh UUID moi neu chua co).
  // - Lap attempt = 1..maxAttempts: goi onAttempt(attempt, messageId),
  //   roi await socket.timeout(timeoutMs).emitWithAck('chat:send', { ...payload, messageId }).
  // - Neu thanh cong -&gt; tra { ...res, messageId, attempts: attempt }.
  // - Neu loi va attempt &lt; maxAttempts -&gt; await sleep(attempt * baseDelayMs) roi thu lai.
  // - Het maxAttempts -&gt; nem Error ro rang.
  const messageId = randomUUID();
  onAttempt(1, messageId);
  const res = await socket.timeout(timeoutMs).emitWithAck('chat:send', {
    ...payload,
    messageId,
  });
  return { ...res, messageId, attempts: 1 };
}

export function registerChatSendHandler(socket, db, opts = {}) {
  const {
    dbDelayMs = 0,
    dropFirstAck = false,
  } = opts;
  let handledCount = 0;

  // TODO (Nhiem vu 3b):
  // Ma khoi dau mac 2 loi:
  // 1) Neu data.urgent === true, handler ghi DB xong nhung QUEN goi ack(...) -&gt; client dinh timeout!
  // 2) Khi client retry vi ack cham/mat, handler ghi thang vao bang chat_messages ma KHONG
  //    khu trung theo message_id (hoac chi SELECT-roi-INSERT), gay trung tin.
  //
  // Can sua:
  // - Xu ly atomic voi bang chat_messages(message_id TEXT UNIQUE):
  //   INSERT INTO chat_messages (message_id, text) VALUES (?, ?) ON CONFLICT(message_id) DO NOTHING
  //   Neu changes === 0 -&gt; lay dong cu va tra ack({ ok: true, id: existing.id, duplicate: true }).
  //   Neu changes &gt; 0 -&gt; lay id moi va tra ack({ ok: true, id: insertedId, duplicate: false }).
  // - Truong hop dropFirstAck === true chi dung cho kiem thu mo phong ack bi mat tren mang o lan 1:
  //   van ghi DB thanh cong nhung co tinh khong goi ack o lan dau (handledCount === 1),
  //   de lan 2 client retry chung minh dedupe tra duplicate: true va DB chi co 1 dong.
  // - Moi nhanh hop le khac (ke ca data.urgent === true) BAT BUOC phai goi ack(...).
  socket.on('chat:send', async (data, ack) =&gt; {
    handledCount++;
    if (dbDelayMs &gt; 0) await sleep(dbDelayMs);

    const stmt = db.prepare('INSERT INTO chat_messages_naive (message_id, text) VALUES (?, ?)');
    const info = stmt.run(data.messageId, data.text);

    if (dropFirstAck &amp;&amp; handledCount === 1) {
      return; // mo phong ack mat tren duong ve (giu nguyen de kiem thu retry)
    }
    if (data.urgent) {
      return; // BUG: quen goi ack() cho tin khan!
    }
    if (typeof ack === 'function') {
      ack({ ok: true, id: Number(info.lastInsertRowid), duplicate: false });
    }
  });
}

export async function notifyUserWithAck(io, userId, payload, opts = {}) {
  const {
    timeoutMs = 250,
    onUndelivered = async () =&gt; {},
  } = opts;

  // TODO (Nhiem vu 3c):
  // Ma khoi dau dung fire-and-forget io.to(...).emit(...), khong doi client ack,
  // khong biet co bao nhieu tab da nhan va khong goi onUndelivered khi timeout / user offline.
  //
  // Can sua:
  // - Dung: const responses = await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload);
  // - Neu responses.length &gt; 0 -&gt; tra { delivered: true, ackCount: responses.length, responses, fallbackSaved: false }.
  // - Neu responses.length === 0 (khong co tab nao online) hoac emitWithAck nem loi timeout:
  //   goi await onUndelivered(userId, payload) va tra { delivered: false, ackCount: 0, responses: [], fallbackSaved: true }.
  io.to(&#96;user:&#36;{userId}&#96;).emit('notification:new', payload);
  return { delivered: true, ackCount: 0, responses: [], fallbackSaved: false };
}

// ============================================================================
// NHIEM VU 4 (Bai 6.3): Exactly-once voi Dedupe Layer &amp; Payment an toan khi sap
// ============================================================================

export function createOrderDedupeHandler(mode, deps) {
  const { db, redis, ioDelayMs = 15 } = deps;
  const localSeen = new Map(); // rieng cho tung worker!

  return async function handleOrder(data) {
    const { messageId, amount } = data;

    // Giu nguyen 'check-then-insert' va 'map' de so sanh 4 kho trong kiem-thu.mjs:
    if (mode === 'check-then-insert') {
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('check-then-insert', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('check-then-insert', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'map') {
      if (localSeen.has(messageId)) {
        return { ok: true, orderId: localSeen.get(messageId), duplicate: true };
      }
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('map', messageId, amount);
      const id = Number(info.lastInsertRowid);
      localSeen.set(messageId, id);
      return { ok: true, orderId: id, duplicate: false };
    }

    // TODO (Nhiem vu 4a):
    // Sua mode 'setnx' va mode 'unique':
    // - 'setnx': dung await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 }).
    //   Neu ket qua la null (da co khoa) -&gt; tra { ok: true, duplicate: true }.
    //   Neu ket qua la 'OK' -&gt; ghi vao bang orders_naive(mode='setnx', ...) va tra duplicate: false.
    // - 'unique': ghi truc tiep vao bang orders_unique(message_id UNIQUE, amount) bang
    //   INSERT INTO orders_unique (message_id, amount) VALUES (?, ?) (khong SELECT truoc).
    //   Neu SQLite bao loi UNIQUE constraint (hoac dung ON CONFLICT(message_id) DO NOTHING):
    //   doc lai dong cu va tra { ok: true, orderId: existing.id, duplicate: true }.
    if (mode === 'setnx') {
      // BUG: thieu { NX: true, EX: 3600 } nen luon tra 'OK', khong bao gio chan trung!
      await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1');
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('setnx', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'unique') {
      // BUG: SELECT-roi-INSERT vao bang khong co UNIQUE nen van trung khi 2 worker dua nhau!
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('unique', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('unique', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    throw new Error(&#96;Che do khong ho tro: &#36;{mode}&#96;);
  };
}

export async function processPaymentSafe(payload, deps) {
  const { db, provider, crashBeforeCommit = false } = deps;
  const { messageId, amount } = payload;

  // TODO (Nhiem vu 4b):
  // Ma khoi dau mac dung loi Bai 6.3 da do:
  // Goi provider.charge({ amount }) MA KHONG TRUYEN idempotencyKey: messageId!
  // Khi server sap o buoc "sau tru tien, truoc COMMIT", DB ROLLBACK nen dong payment mat,
  // nhung nha cung cap da tru 100.000 d. Client retry -&gt; tru them 100.000 d = 200.000 d!
  //
  // Can sua:
  // 1) Kiem tra bang payments(message_id UNIQUE): neu da ton tai -&gt; tra { ok: true, paymentId: existing.id, chargeId: existing.charge_id, duplicate: true }.
  // 2) Goi const charge = await provider.charge({ idempotencyKey: messageId, amount });
  //    (chuyen chinh messageId lam Idempotency-Key sang nha cung cap ben ngoai).
  // 3) Mo giao dich BEGIN -&gt; INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?) ON CONFLICT(message_id) DO NOTHING
  //    -&gt; neu crashBeforeCommit === true thi ROLLBACK va nem Error('CRASH_BEFORE_COMMIT')
  //    -&gt; COMMIT va tra { ok: true, paymentId, chargeId: charge.chargeId, duplicate: false }.
  db.exec('BEGIN');
  try {
    const existing = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
    if (existing) {
      db.exec('COMMIT');
      return { ok: true, paymentId: existing.id, chargeId: existing.charge_id, duplicate: true };
    }
    // BUG: khong gui idempotencyKey sang nha cung cap ben ngoai!
    const charge = await provider.charge({ amount });
    const info = db
      .prepare('INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?)')
      .run(messageId, amount, charge.chargeId);
    if (crashBeforeCommit) {
      throw new Error('CRASH_BEFORE_COMMIT');
    }
    db.exec('COMMIT');
    return { ok: true, paymentId: Number(info.lastInsertRowid), chargeId: charge.chargeId, duplicate: false };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 6.4): Thu tu trong handler async, 2 worker &amp; Reorder Buffer
// ============================================================================

export function attachOrderedIngress(socket, persistFn) {
  // TODO (Nhiem vu 5a):
  // Ma khoi dau chay persistFn(item) song song ngay khi event den -&gt;
  // khi DB co do tre khac nhau giua cac tin, thu tu ghi trong DB bi dao lon!
  //
  // Can sua:
  // Tao hang doi Promise cho rieng socket nay (let queue = Promise.resolve();).
  // Moi event 'log:append' noi vao queue = queue.then(async () =&gt; { ... })
  // (dung .catch(() =&gt; {}) hoac try/catch trong nhanh de mot loi khong lam kẹt hang doi).
  socket.on('log:append', async (item, ack) =&gt; {
    await persistFn(item);
    if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq });
  });
}

export async function publishOrderedMessage(io, room, label, seqStore) {
  // TODO (Nhiem vu 5b):
  // Ma khoi dau phat thang { label, ts: Date.now() } khong co so thu tu seq don dieu.
  // Tren cum 2 worker qua Redis adapter, An (Worker 1) va Binh (Worker 2) thay thu tu khac nhau!
  //
  // Can sua:
  // 1) Xin so thu tu don dieu toan cum: const seq = await seqStore.nextSeq(room);
  // 2) Luu lich su { seq, label } vao seqStore.save(room, { seq, label }) de phuc vu gap refetch.
  // 3) Phat io.to(room).emit('room:msg', { seq, label }) va tra ve { seq, label }.
  const msg = { label, ts: Date.now() };
  io.to(room).emit('room:msg', msg);
  return msg;
}

export function createReorderBuffer(opts = {}) {
  const {
    onDeliver = () =&gt; {},
    onGapRefetch = null,
    maxGap = 5,
  } = opts;

  let lastSeenSeq = 0;
  let bufferedEvents = 0;
  let maxBufferSize = 0;
  let refetchCalls = 0;

  // TODO (Nhiem vu 5c):
  // Ma khoi dau khong kiem tra msg.seq: tin nao den truoc hien truoc,
  // khong dem tin den som, khong bo tin trung, khong goi onGapRefetch khi gap &gt; maxGap.
  //
  // Can sua theo dung thuat toan Bai 6.4:
  // - Dung const buffered = new Map();
  // - push(msg):
  //   * Neu typeof msg.seq !== 'number': onDeliver(msg); return;
  //   * Neu msg.seq &lt;= lastSeenSeq: bo qua (tin trung/cu).
  //   * Neu msg.seq === lastSeenSeq + 1:
  //     goi onDeliver(msg); lastSeenSeq++;
  //     vong while (buffered.has(lastSeenSeq + 1)): lay ra, xoa khoi buffered, tang lastSeenSeq, goi onDeliver.
  //   * Neu msg.seq &gt; lastSeenSeq + 1:
  //     neu chua co trong buffered: buffered.set(msg.seq, msg); bufferedEvents++; cap nhat maxBufferSize.
  //     neu (msg.seq - lastSeenSeq &gt; maxGap) va onGapRefetch la ham va chua dang fetch:
  //       refetchCalls++; goi Promise.resolve(onGapRefetch(lastSeenSeq + 1, msg.seq - 1))
  //       roi day cac tin lay ve vao push(m) (bat loi de khong unhandledRejection).
  return {
    push(msg) {
      onDeliver(msg);
    },
    stats() {
      return {
        lastSeenSeq,
        bufferedEvents,
        maxBufferSize,
        pendingBufferSize: 0,
        refetchCalls,
      };
    },
  };
}

// ============================================================================
// NHIEM VU 6 (Bai 6.5 &amp; 6.1): Hybrid HTTP + Socket.IO, SSE &amp; Bo chon transport
// ============================================================================

export function createHybridServer(db) {
  let io = null;

  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/messages') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');

      // TODO (Nhiem vu 6a):
      // Ma khoi dau bo qua header 'idempotency-key' -&gt;
      // - Khong tra 400 khi thieu Idempotency-Key
      // - Retry cung khoa van INSERT them dong moi va emit 'message:new' them lan nua!
      //
      // Can sua:
      // 1) Doc const idemKey = req.headers['idempotency-key']; neu thieu -&gt; tra 400 {"error":"missing Idempotency-Key"}.
      // 2) INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING.
      // 3) Neu info.changes &gt; 0 (tin moi):
      //    const msg = { id: Number(info.lastInsertRowid), text: parsed.text };
      //    io.to('lab:A201').emit('message:new', msg);  // socket chi la chuong cua
      //    tra 201 voi JSON.stringify(msg).
      // 4) Neu info.changes === 0 (trung khoa):
      //    doc dong cu tu DB, KHONG emit them su kien socket,
      //    tra 200 voi JSON.stringify({ id: row.id, text: row.text, duplicate: true }).
      const info = db
        .prepare('INSERT INTO hybrid_messages_naive (idem_key, text) VALUES (?, ?)')
        .run(req.headers['idempotency-key'] ?? null, parsed.text ?? '');
      const msg = { id: Number(info.lastInsertRowid), text: parsed.text ?? '' };
      io.to('lab:A201').emit('message:new', msg);
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify(msg));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/queue-stream') {
      // TODO (Nhiem vu 6b):
      // Cai dat Server-Sent Events (SSE) ho tro noi lai qua header 'last-event-id':
      // - Doc const fromId = Number(req.headers['last-event-id'] ?? 0) || 0;
      // - Tra 200 voi { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' }.
      // - Phat cac su kien id = fromId + 1 .. 5 theo dung dinh dang SSE:
      //   &#96;id: &#36;{n}&#92;ndata: &#36;{JSON.stringify({ slot: n, waiting: 10 - n })}&#92;n&#92;n&#96;
      //   roi res.end().
      res.writeHead(501, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'SSE not implemented' }));
      return;
    }

    if (!url.pathname.startsWith('/socket.io')) {
      res.writeHead(404);
      res.end();
    }
  });

  io = new Server(httpServer);
  io.on('connection', (sk) =&gt; {
    sk.join('lab:A201');
  });

  return { httpServer, io };
}

export function mergeRealtimeAndHttpMessage(existingList, incomingMsg) {
  // TODO (Nhiem vu 6c):
  // Khi socket 'message:new' toi TRUOC phan hoi HTTP 201, noi thang vao mang se bi trung tin!
  // Can gop theo incomingMsg.id (khong trung lap) va sap xep tang dan theo id.
  return [...existingList, incomingMsg];
}

export function classifyAtMostOnce(feature) {
  // TODO (Nhiem vu 6d — Bai 6.1):
  // Tra ve 'at-most-once-ok' cho: 'presence', 'typing', 'cursor', 'chart-tick', 'live-scoreboard'
  // Tra ve 'need-strong-delivery' cho: 'chat', 'payment', 'order-status', 'equipment-booking'
  void feature;
  return 'at-most-once-ok';
}

export function chooseTransport(spec) {
  // TODO (Nhiem vu 6e — Bai 6.5):
  // Ba tieu chi Q1 (needsServerPush), Q2 (needsLowLatency), Q3 (needsStrongDelivery),
  // cong them isFileUpload va oneWayOnly:
  // 1) Neu isFileUpload === true -&gt; 'http'
  // 2) Neu !needsServerPush -&gt; 'http' (search, profile update, payment checkout)
  // 3) Neu needsServerPush &amp;&amp; oneWayOnly &amp;&amp; !needsLowLatency &amp;&amp; !needsStrongDelivery -&gt; 'sse'
  // 4) Neu needsServerPush &amp;&amp; !needsStrongDelivery -&gt; 'socket-no-ack' (typing, presence, cursor)
  // 5) Neu needsServerPush &amp;&amp; needsStrongDelivery:
  //    - Neu !needsLowLatency || preferHttpReliability -&gt; 'hybrid' (HTTP POST + Idempotency-Key + socket doorbell)
  //    - Nguoc lai (ca 3 = YES va chon di thang qua socket) -&gt; 'socket-with-ack'
  void spec;
  return 'socket-no-ack';
}
EOF

npm install</code></pre>

<p><strong>Step 1 — Check versions and inspect the starter directory:</strong> Always run commands from the <strong>workspace root</strong> so Node resolves <code>node_modules/</code> and <code>cong-cu/redis-tam.mjs</code>. You only edit <code>chay/io-lab-6/khoi-dau/do-mat-tin.mjs</code> (Task 2) and <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code> (Tasks 3–6) — never edit <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
redis-server --version
ls -la chay/io-lab-6/khoi-dau

# Starter layout (always run commands from workspace root):
# cong-cu/redis-tam.mjs              (temp Redis helper — do not edit)
# chay/io-lab-6/khoi-dau/
# ├── kiem-thu.mjs                   (diagnostic &amp; grading harness — ports 19165-19168, do not edit)
# ├── do-mat-tin.mjs                 (Task 2 starter with TODOs — EDIT IN TASK 2)
# └── reliability-gateway.mjs        (broken Sprint 6 gateway with TODOs — EDIT IN TASKS 3-6)</code></pre>

<p><strong>Step 2 — Read the full starter file <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code></strong> before touching anything so you see every planted bug clearly:</p>
<pre><code class="language-javascript">// reliability-gateway.mjs — Broken STARTER code for LabFlow Live Desk (Sprint 6)
// Edit only the TODO blocks in this file to pass Tasks 3, 4, 5, and 6.

import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// TASK 3 (Lesson 6.2): At-least-once via ack + timeout + retry + reverse ack
// ============================================================================

export async function sendChatWithRetry(socket, payload, opts = {}) {
  const {
    timeoutMs = 300,
    maxAttempts = 3,
    baseDelayMs = 80,
    onAttempt = () =&gt; {},
  } = opts;

  // TODO (Task 3a): set messageId = payload.messageId ?? randomUUID() ONCE before the loop
  // (reusing an existing caller key across repeated calls), retry up to maxAttempts
  // with backoff (attempt * baseDelayMs), and throw a clear Error when exhausted.
  const messageId = randomUUID();
  onAttempt(1, messageId);
  const res = await socket.timeout(timeoutMs).emitWithAck('chat:send', {
    ...payload,
    messageId,
  });
  return { ...res, messageId, attempts: 1 };
}

export function registerChatSendHandler(socket, db, opts = {}) {
  const {
    dbDelayMs = 0,
    dropFirstAck = false,
  } = opts;
  let handledCount = 0;

  // TODO (Task 3b): use chat_messages(message_id UNIQUE) with ON CONFLICT DO NOTHING,
  // keep dropFirstAck for attempt 1 test simulation, and ALWAYS call ack(...) (including urgent).
  socket.on('chat:send', async (data, ack) =&gt; {
    handledCount++;
    if (dbDelayMs &gt; 0) await sleep(dbDelayMs);

    const stmt = db.prepare('INSERT INTO chat_messages_naive (message_id, text) VALUES (?, ?)');
    const info = stmt.run(data.messageId, data.text);

    if (dropFirstAck &amp;&amp; handledCount === 1) {
      return; // simulates network-dropped ack on attempt 1 (keep for retry test)
    }
    if (data.urgent) {
      return; // BUG: forgot to call ack() for urgent messages!
    }
    if (typeof ack === 'function') {
      ack({ ok: true, id: Number(info.lastInsertRowid), duplicate: false });
    }
  });
}

export async function notifyUserWithAck(io, userId, payload, opts = {}) {
  const {
    timeoutMs = 250,
    onUndelivered = async () =&gt; {},
  } = opts;

  // TODO (Task 3c): await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload)
  // and call await onUndelivered(userId, payload) on timeout or empty responses.
  io.to(&#96;user:&#36;{userId}&#96;).emit('notification:new', payload);
  return { delivered: true, ackCount: 0, responses: [], fallbackSaved: false };
}

// ============================================================================
// TASK 4 (Lesson 6.3): Exactly-once Dedupe Layer &amp; Crash-Safe Payment
// ============================================================================

export function createOrderDedupeHandler(mode, deps) {
  const { db, redis, ioDelayMs = 15 } = deps;
  const localSeen = new Map();

  return async function handleOrder(data) {
    const { messageId, amount } = data;

    if (mode === 'check-then-insert') {
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('check-then-insert', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('check-then-insert', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'map') {
      if (localSeen.has(messageId)) {
        return { ok: true, orderId: localSeen.get(messageId), duplicate: true };
      }
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('map', messageId, amount);
      const id = Number(info.lastInsertRowid);
      localSeen.set(messageId, id);
      return { ok: true, orderId: id, duplicate: false };
    }

    // TODO (Task 4a): fix 'setnx' ({ NX: true, EX: 3600 }) and 'unique' (atomic INSERT into orders_unique)
    if (mode === 'setnx') {
      await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1'); // BUG: missing NX &amp; EX
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('setnx', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'unique') {
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('unique', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('unique', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    throw new Error(&#96;Unsupported mode: &#36;{mode}&#96;);
  };
}

export async function processPaymentSafe(payload, deps) {
  const { db, provider, crashBeforeCommit = false } = deps;
  const { messageId, amount } = payload;

  // TODO (Task 4b): forward idempotencyKey: messageId to provider.charge(...)
  // and persist with UNIQUE(message_id) so a crash before COMMIT never double-charges.
  db.exec('BEGIN');
  try {
    const existing = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
    if (existing) {
      db.exec('COMMIT');
      return { ok: true, paymentId: existing.id, chargeId: existing.charge_id, duplicate: true };
    }
    const charge = await provider.charge({ amount }); // BUG: missing idempotencyKey!
    const info = db
      .prepare('INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?)')
      .run(messageId, amount, charge.chargeId);
    if (crashBeforeCommit) {
      throw new Error('CRASH_BEFORE_COMMIT');
    }
    db.exec('COMMIT');
    return { ok: true, paymentId: Number(info.lastInsertRowid), chargeId: charge.chargeId, duplicate: false };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// ============================================================================
// TASK 5 (Lesson 6.4): Async handler ordering, 2-worker seq &amp; Reorder Buffer
// ============================================================================

export function attachOrderedIngress(socket, persistFn) {
  // TODO (Task 5a): serialize async writes per socket using a Promise queue
  socket.on('log:append', async (item, ack) =&gt; {
    await persistFn(item);
    if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq });
  });
}

export async function publishOrderedMessage(io, room, label, seqStore) {
  // TODO (Task 5b): allocate monotonic seq via seqStore.nextSeq(room), save, and emit { seq, label }
  const msg = { label, ts: Date.now() };
  io.to(room).emit('room:msg', msg);
  return msg;
}

export function createReorderBuffer(opts = {}) {
  const { onDeliver = () =&gt; {}, onGapRefetch = null, maxGap = 5 } = opts;
  let lastSeenSeq = 0;
  let bufferedEvents = 0;
  let maxBufferSize = 0;
  let refetchCalls = 0;

  // TODO (Task 5c): track lastSeenSeq + Map buffer, drop duplicates, drain consecutive seq,
  // and trigger onGapRefetch when msg.seq - lastSeenSeq &gt; maxGap.
  return {
    push(msg) { onDeliver(msg); },
    stats() {
      return { lastSeenSeq, bufferedEvents, maxBufferSize, pendingBufferSize: 0, refetchCalls };
    },
  };
}

// ============================================================================
// TASK 6 (Lessons 6.5 &amp; 6.1): Hybrid HTTP + Socket.IO, SSE &amp; Transport Selector
// ============================================================================

export function createHybridServer(db) {
  let io = null;

  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/messages') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');

      // TODO (Task 6a): require Idempotency-Key (400 if missing), ON CONFLICT DO NOTHING,
      // emit message:new + return 201 only on first insert, return 200 duplicate:true on retry.
      const info = db
        .prepare('INSERT INTO hybrid_messages_naive (idem_key, text) VALUES (?, ?)')
        .run(req.headers['idempotency-key'] ?? null, parsed.text ?? '');
      const msg = { id: Number(info.lastInsertRowid), text: parsed.text ?? '' };
      io.to('lab:A201').emit('message:new', msg);
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify(msg));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/queue-stream') {
      // TODO (Task 6b): stream SSE text/event-stream from (Last-Event-ID + 1) to 5
      res.writeHead(501, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'SSE not implemented' }));
      return;
    }

    if (!url.pathname.startsWith('/socket.io')) {
      res.writeHead(404);
      res.end();
    }
  });

  io = new Server(httpServer);
  io.on('connection', (sk) =&gt; { sk.join('lab:A201'); });
  return { httpServer, io };
}

export function mergeRealtimeAndHttpMessage(existingList, incomingMsg) {
  // TODO (Task 6c): deduplicate by id and sort ascending by id
  return [...existingList, incomingMsg];
}

export function classifyAtMostOnce(feature) {
  // TODO (Task 6d): 'at-most-once-ok' vs 'need-strong-delivery'
  void feature;
  return 'at-most-once-ok';
}

export function chooseTransport(spec) {
  // TODO (Task 6e): Lesson 6.5 3-criteria decision rule + file upload + one-way SSE
  void spec;
  return 'socket-no-ack';
}</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all 5 Sprint 6 incidents before changing any code</h4>
<p><strong>Why this step:</strong> Real backend engineers reproduce and classify failures before editing code — guessing hides silent races such as check-then-insert or cross-worker ordering drift (<a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">6.2</a>–<a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5</a>).</p>
<p><strong>What to do:</strong> Run the diagnostic harness on the unmodified starter gateway and inspect every failing metric:</p>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (unmodified starter code):</strong></p>
<div class="out">=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===
3a urgent-ack: ok=false | err=operation has timed out
3b retry-dedupe: attempts=1 | sameMessageId=false | duplicate=err | dbRows=1 | err=operation has timed out
3c bounded-retry: attempts=1 | threw=true
3d server-to-client-ack: online(delivered=true,acks=0) | silent(delivered=true,fallback=false) | offline(delivered=true,fallback=false) | saved=[]
KQ Nhiem vu 3: FAIL (4 van de)
  - 3a: server quen ack() cho tin urgent
  - 3b: retry khong giu cung messageId hoac DB ghi trung / chua dung bang UNIQUE
  - 3c: vong retry khong chay dung 3 lan hoac khong bao loi khi het luot
  - 3d: server-to-client ack chua doi du 2 tab hoac khong goi onUndelivered khi timeout/offline
=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===
4a dedupe[check-then-insert]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[map              ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[setnx            ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[unique           ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4b setnx-crash-demo: retryDuplicate=true | providerCharges=0 | totalCharged=0
4c payment-crash-safe: crashCaught=true | dbRows=1 | providerCharges=2 | totalCharged=200000 | thirdDuplicate=true
KQ Nhiem vu 4: FAIL (3 van de)
  - 4a: setnx phai con 20 dong va 0 trung (dang 40 dong, 20 trung)
  - 4a: unique phai ghi vao bang orders_unique (20 dong, 0 trung)
  - 4c: thanh toan sau sap truoc COMMIT khong dat dung 1 dong DB + 1 lan tru tien (100000 d)
=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===
5a async-handler-order: persisted=[12,11,10,9,8,7,6,5,4,3,2,1] | inversions=11
5b two-worker-order: anCount=20 | binhCount=20 | diffPositions=20 | lastSeq=0/0
5c reorder-gap-refetch: delivered=[1,2,2,4,3,9,10] | refetchCalls=0 | pending=0
KQ Nhiem vu 5: FAIL (3 van de)
  - 5a: handler async dao thu tu (11 lan dao) — can xep hang Promise theo socket
  - 5b: An va Binh thay thu tu khac nhau (20 vi tri lech) hoac thieu seq
  - 5c: reorder buffer / gap refetch sai (delivered=[1,2,2,4,3,9,10], refetchCalls=0)
=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===
6a hybrid-post: noKeyStatus=201 | first=201(id=2) | retry=201(id=3,dup=false) | bellEvents=3 | dbRows=0
6b client-merge: ids=[1,3,2,3] | count=4
6c sse-resume: status=501 | eventStream=false | fullIds=[] | resumeAfter3=[]
6d decision-matrix: atMostOnce=3/6 | chooseTransport=1/8
KQ Nhiem vu 6: FAIL (4 van de)
  - 6a: POST /api/messages chua bat buoc Idempotency-Key hoac retry ghi trung / rung chuong 2 lan
  - 6b: mergeRealtimeAndHttpMessage con trung hoac chua sap theo id (ids=[1,3,2,3])
  - 6c: SSE /api/queue-stream sai content-type hoac khong tiep tuc tu Last-Event-ID + 1
  - 6d: phan loai at-most-once (3/6) hoac chooseTransport (1/8) chua du
=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p>Before writing any fix, fill out this 5-row diagnostic table in your notes and answer the 3 questions below:</p>
<table>
<thead><tr><th>Incident</th><th>Symptom in <code>diagnose</code></th><th>Root cause in <code>reliability-gateway.mjs</code></th><th>Chapter 6 lesson</th></tr></thead>
<tbody>
<tr><td>1. Ack &amp; retry</td><td><code>3a–3d</code> fail (<code>urgent</code> timed out, <code>acks=0</code>)</td><td><em>Fill in exact lines / missing calls</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">6.2</a></td></tr>
<tr><td>2. Dedupe 4 stores</td><td>All 4 modes insert <code>40</code> rows (<code>trung=20</code>)</td><td><em>Explain why each of the 4 failed</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">6.3</a></td></tr>
<tr><td>3. Payment crash</td><td><code>4b</code> charges <code>0</code>, <code>4c</code> charges <code>200000</code></td><td><em>Contrast SETNX crash vs pre-COMMIT crash</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">6.3</a></td></tr>
<tr><td>4. Ordering</td><td><code>inversions=11</code>, <code>diffPositions=20</code>, <code>[1,2,2,4,3,9,10]</code></td><td><em>Explain single-socket async vs 2-worker pub/sub</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">6.4</a></td></tr>
<tr><td>5. Hybrid &amp; SSE</td><td><code>bellEvents=3</code>, <code>ids=[1,3,2,3]</code>, <code>status=501</code></td><td><em>Explain missing key, merge bug &amp; SSE</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5</a></td></tr>
</tbody>
</table>
<ol>
<li>Look at line <code>3b</code>: <code>err=operation has timed out</code>, yet <code>dbRows=1</code>! What does that single line prove about "missing ack"?</li>
<li>Look at <code>4b setnx-crash-demo</code> vs <code>4c payment-crash-safe</code>: one ended at <code>0</code> VND charged and the other at <code>200000</code> VND charged. Why did wrapping <code>provider.charge()</code> inside <code>BEGIN ... ROLLBACK</code> still double-charge?</li>
<li>Look at <code>5a</code>: all 12 messages went over ONE WebSocket (TCP guarantees byte order). Why did the database still persist <code>[12,11,10,...,1]</code>?</li>
</ol>
<p><strong>Done when:</strong> <code>diagnose</code> prints <code>0/4 nhiem vu PASS</code> (with <code>diffPositions &gt; 0</code> in <code>5b</code>), and you have answered all 3 questions plus completed the 5-row root-cause table (you can self-check against the model answers in Reference solution after finishing).</p>

<h4>Task 2 — Prove silent at-most-once loss &amp; the Redis <code>connectionStateRecovery</code> trap (Lesson 6.1)</h4>
<p><strong>Why this step:</strong> Seeing <code>emit()</code> return <code>true 30/30</code> with <code>0</code> server errors while the student silently loses 8–10 alerts burns <a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">Lesson 6.1</a> into muscle memory — and proves why turning on <code>connectionStateRecovery</code> without checking your adapter silently breaks in cluster mode.</p>
<p><strong>What to do:</strong> Open <code>chay/io-lab-6/khoi-dau/do-mat-tin.mjs</code>. The starter file already provides these helpers: <code>sleep(ms)</code>, <code>createTcpProxy(listenPort, targetPort)</code> on port <code>19162</code> → <code>19161</code> (with methods <code>start()</code>, <code>setMode('pass' | 'blackhole')</code>, <code>cutAll()</code>, and <code>close()</code>), <code>formatMissingRange(total, receivedIds)</code>, and temporary Redis startup on port <code>19160</code>. Add a small helper <code>waitForCount(arr, target, timeoutMs = 4000)</code> that polls <code>arr.length &lt; target</code> until a deadline, then implement <code>runScenario(name, { fault, csr, useRedis, redisUrl })</code> for all four scenarios:</p>
<ol>
<li><code>cut</code> (<code>csr: false, useRedis: false</code>): emit alerts <code>1..10</code> → wait until <code>received</code> reaches 10 → call <code>proxy.setMode('blackhole')</code> (to block premature reconnects while <code>11..18</code> are being emitted) and then <code>proxy.cutAll()</code> to close all open TCP connections immediately → wait for client <code>disconnect</code> (<code>transport close</code>) → emit <code>11..18</code> while disconnected → restore proxy with <code>proxy.setMode('pass')</code> → wait for reconnect → emit <code>19..30</code> → wait for <strong>22</strong> total messages (10 before cut + 12 after reconnect; <code>11..18</code> are lost).</li>
<li><code>blackhole</code> (<code>csr: false, useRedis: false</code>): emit <code>1..10</code> → flip proxy to <code>proxy.setMode('blackhole')</code> (swallow bytes WITHOUT closing TCP) → emit <code>11..20</code> at 25 ms intervals → wait for client <code>disconnect</code> (<code>ping timeout</code> with <code>pingInterval: 400, pingTimeout: 600</code>) → restore proxy (<code>proxy.setMode('pass')</code> + <code>proxy.cutAll()</code>) → wait for reconnect → emit <code>21..30</code> → wait for <strong>20</strong> total messages (10 before blackhole + 10 after reconnect; <code>11..20</code> are swallowed).</li>
<li><code>csr-memory</code> (<code>csr: true, useRedis: false</code>): same cut sequence as scenario 1, with <code>connectionStateRecovery: { maxDisconnectionDuration: 60000 }</code> on the default in-memory adapter (Socket.IO upgrades it to <code>SessionAwareAdapter</code>). Only call <code>sk.join('user:1')</code> when <code>!sk.recovered</code>. At the end, wait for <strong>30</strong> total messages (10 before cut + 8 replayed on recovery + 12 after reconnect).</li>
<li><code>csr-redis</code> (<code>csr: true, useRedis: true</code>): attach <code>createAdapter(pub, sub)</code> from <code>@socket.io/redis-adapter</code> alongside <code>connectionStateRecovery</code> and repeat the exact same cut sequence. Because classic <code>RedisAdapter</code> does not replay missed packets (<code>recovered=false</code>), wait for <strong>22</strong> total messages just like <code>cut</code>.</li>
</ol>
<p><strong>Summary of final target counts for <code>waitForCount(received, target)</code>:</strong> wait for <code>30</code> when <code>csr &amp;&amp; !useRedis</code> (<code>csr-memory</code>), <code>22</code> for <code>cut</code> and <code>csr-redis</code>, and <code>20</code> for <code>blackhole</code>.</p>
<pre><code class="language-bash"># Run your completed Task 2 benchmark and compare with the reference output:
node chay/io-lab-6/khoi-dau/do-mat-tin.mjs &gt; /tmp/lab6-t2.txt
diff -u chay/io-lab-6/giai/task2-do-mat-tin.txt /tmp/lab6-t2.txt</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== KICH BAN: cut ===
adapter=Adapter | csr=false | disconnect=transport close
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=false | client.recovered=undefined
client: nhan 22/30 | mat 8 (11..18)
=== KICH BAN: blackhole ===
adapter=Adapter | csr=false | disconnect=ping timeout
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=false | client.recovered=undefined
client: nhan 20/30 | mat 10 (11..20)
=== KICH BAN: csr-memory ===
adapter=SessionAwareAdapter | csr=true | disconnect=transport close
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=true | client.recovered=true
client: nhan 30/30 | mat 0 (none)
=== KICH BAN: csr-redis ===
adapter=RedisAdapter | csr=true | disconnect=transport close
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=false | client.recovered=false
client: nhan 22/30 | mat 8 (11..18)</div>
<p><strong>Troubleshooting on slower machines:</strong> If <code>diff -u</code> differs by 1–2 messages on a <code>client:</code> line because heavy CPU load shifted the 25 ms timer, simply re-run the command; if port <code>19160</code> reports busy from an interrupted previous run, run <code>pkill redis-server</code> (or stop the stray temporary Redis process) and try again.</p>
<p><strong>Done when:</strong> <code>diff -u</code> returns exit code <code>0</code> (zero differences) — confirming <code>30/30</code> received on <code>SessionAwareAdapter</code> and <code>22/30</code> (<code>recovered=false</code>) on classic <code>RedisAdapter</code>.</p>

<h4>Task 3 — Build at-least-once with <code>emitWithAck</code>, bounded retry &amp; server-to-client ack (Lesson 6.2)</h4>
<p><strong>Why this step:</strong> Socket.IO's built-in ack has <em>no default timeout</em>, and retrying after a lost ack guarantees duplicates unless the client keeps one stable <code>messageId</code> and the server deduplicates atomically (<a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">Lesson 6.2</a>).</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code> to fix three functions:</p>
<ol>
<li><code>sendChatWithRetry(socket, payload, opts)</code>: compute <code>const messageId = payload.messageId ?? randomUUID()</code> <strong>once before the <code>for</code> loop</strong> — unlike the starter's bare <code>randomUUID()</code>, reading <code>payload.messageId</code> first reuses an existing idempotency key when callers invoke <code>sendChatWithRetry</code> multiple times for the same logical message and generates a new UUID only when none was passed. Then loop <code>attempt = 1 .. maxAttempts</code>; call <code>onAttempt(attempt, messageId)</code>; await <code>socket.timeout(timeoutMs).emitWithAck('chat:send', { ...payload, messageId })</code>; wait <code>attempt * baseDelayMs</code> between failed attempts; throw a clear error when attempts exhaust.</li>
<li><code>registerChatSendHandler(socket, db, opts)</code>: insert into <code>chat_messages(message_id UNIQUE, text)</code> using <code>ON CONFLICT(message_id) DO NOTHING</code>. Keep the test hook <code>if (dropFirstAck &amp;&amp; handledCount === 1) return;</code> (simulating a dropped ack packet on attempt 1). Remove the bug that skipped <code>ack()</code> on <code>data.urgent</code> — <strong>every valid and error path must call <code>ack(...)</code></strong>. When <code>info.changes === 0</code>, query the existing row and ack <code>{ ok: true, id: existing.id, duplicate: true }</code>.</li>
<li><code>notifyUserWithAck(io, userId, payload, opts)</code>: await <code>io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload)</code>. If <code>responses.length &gt; 0</code>, return <code>{ delivered: true, ackCount: responses.length, responses, fallbackSaved: false }</code>. If empty (user offline) or timeout throws (any tab froze without acking), call <code>await onUndelivered(userId, payload)</code> and return <code>{ delivered: false, ackCount: 0, responses: [], fallbackSaved: true }</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===
3a urgent-ack: ok=true | err=none
3b retry-dedupe: attempts=2 | sameMessageId=true | duplicate=true | dbRows=1 | err=none
3c bounded-retry: attempts=1,2,3 | threw=true
3d server-to-client-ack: online(delivered=true,acks=2) | silent(delivered=false,fallback=true) | offline(delivered=false,fallback=true) | saved=[99:n2,404:n3]
KQ Nhiem vu 3: PASS (0 van de)</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 3</code> prints <code>KQ Nhiem vu 3: PASS (0 van de)</code> with <code>attempts=2</code>, <code>sameMessageId=true</code>, <code>duplicate=true</code>, <code>dbRows=1</code>, and <code>saved=[99:n2,404:n3]</code>.</p>

<h4>Task 4 — Exactly-once via Dedupe Layer &amp; crash-safe payment (Lesson 6.3)</h4>
<p><strong>Why this step:</strong> Exactly-once is a property of your entire system, not Socket.IO alone (<a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">Lesson 6.3</a>). You will watch 2 concurrent workers tear apart check-then-insert and per-worker <code>Map</code>, then protect both order creation and external payment charging across crashes.</p>
<p><strong>What to do:</strong> Edit <code>createOrderDedupeHandler</code> and <code>processPaymentSafe</code> in <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code>:</p>
<ol>
<li>In <code>createOrderDedupeHandler</code>, leave <code>'check-then-insert'</code> and <code>'map'</code> intact (so the benchmark proves they both produce <code>40</code> rows / <code>trung=20</code> across 2 concurrent workers) and fix:
  <ul>
  <li><code>'setnx'</code>: call <code>const acquired = await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 });</code> — if <code>!acquired</code>, return <code>{ ok: true, orderId: null, duplicate: true }</code> without inserting.</li>
  <li><code>'unique'</code>: insert directly into <code>orders_unique(message_id UNIQUE, amount)</code> inside <code>try/catch</code> (no pre-<code>SELECT</code>!); on <code>/UNIQUE constraint failed/i</code>, read the existing row and return <code>{ ok: true, orderId: existing.id, duplicate: true }</code>.</li>
  </ul>
</li>
<li>In <code>processPaymentSafe(payload, deps)</code>: first check if <code>payments</code> already committed <code>message_id</code>; next call <code>await provider.charge({ idempotencyKey: messageId, amount })</code> forwarding the client's UUID to the external payment provider; then open a SQLite transaction (<code>BEGIN</code> → <code>INSERT ... ON CONFLICT(message_id) DO NOTHING</code> → honour <code>crashBeforeCommit</code> test hook → <code>COMMIT</code> / <code>ROLLBACK</code>).</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===
4a dedupe[check-then-insert]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[map              ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[setnx            ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4a dedupe[unique           ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4b setnx-crash-demo: retryDuplicate=true | providerCharges=0 | totalCharged=0
4c payment-crash-safe: crashCaught=true | dbRows=1 | providerCharges=1 | totalCharged=100000 | thirdDuplicate=true
KQ Nhiem vu 4: PASS (0 van de)</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 4</code> prints <code>KQ Nhiem vu 4: PASS (0 van de)</code> with <code>trung=0</code> for both <code>setnx</code> and <code>unique</code>, and <code>providerCharges=1 | totalCharged=100000</code> after the simulated pre-COMMIT crash.</p>

<h4>Task 5 — Preserve ordering inside async handlers, across 2 workers &amp; across reconnect gaps (Lesson 6.4)</h4>
<p><strong>Why this step:</strong> TCP only orders bytes inside one connection — it does <em>not</em> serialize your async server handler and does <em>not</em> synchronize two workers fanning out through Redis pub/sub (<a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">Lesson 6.4</a>).</p>
<p><strong>What to do:</strong> Fix three functions in <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code>:</p>
<ol>
<li><code>attachOrderedIngress(socket, persistFn)</code>: attach a per-socket Promise chain (<code>let queue = Promise.resolve();</code>) so each <code>log:append</code> waits for the previous <code>persistFn</code> before starting — eliminating all 11 inversions even when message 1 is 12× slower than message 12. Catch errors inside the chain so one failed item never jams later events.</li>
<li><code>publishOrderedMessage(io, room, label, seqStore)</code>: allocate a cluster-wide monotonic sequence number via <code>const seq = await seqStore.nextSeq(room)</code> (backed by Redis <code>INCR</code>), save <code>{ seq, label }</code> via <code>await seqStore.save(room, msg)</code> for gap recovery, and emit <code>io.to(room).emit('room:msg', msg)</code>.</li>
<li><code>createReorderBuffer({ onDeliver, onGapRefetch, maxGap })</code>: implement Lesson 6.4's exact algorithm using <code>lastSeenSeq</code> and a <code>buffered = new Map()</code>: drop <code>msg.seq &lt;= lastSeenSeq</code>, deliver <code>msg.seq === lastSeenSeq + 1</code> and flush consecutive buffered items in a <code>while</code> loop, buffer <code>msg.seq &gt; lastSeenSeq + 1</code>, and invoke <code>onGapRefetch(lastSeenSeq + 1, msg.seq - 1)</code> once (guarded by <code>fetchingGap</code>) when <code>msg.seq - lastSeenSeq &gt; maxGap</code>, feeding the fetched range back into <code>push()</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===
5a async-handler-order: persisted=[1,2,3,4,5,6,7,8,9,10,11,12] | inversions=0
5b two-worker-order: anCount=20 | binhCount=20 | diffPositions=0 | lastSeq=20/20
5c reorder-gap-refetch: delivered=[1,2,3,4,5,6,7,8,9,10] | refetchCalls=1 | pending=0
KQ Nhiem vu 5: PASS (0 van de)</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 5</code> prints <code>KQ Nhiem vu 5: PASS (0 van de)</code> with <code>inversions=0</code>, <code>diffPositions=0</code>, <code>delivered=[1,2,3,4,5,6,7,8,9,10]</code>, and <code>refetchCalls=1</code>.</p>

<h4>Task 6 — Implement Hybrid HTTP + Socket.IO, SSE <code>Last-Event-ID</code> &amp; transport selector (Lessons 6.5 &amp; 6.1)</h4>
<p><strong>Why this step:</strong> Knowing when <em>not</em> to use Socket.IO — and combining HTTP's mature reliability with Socket.IO's instant push — is what separates a production backend like cuongthai.com from a fragile toy (<a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">Lesson 6.5</a>).</p>
<p><strong>What to do:</strong> Complete the final four functions in <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code>:</p>
<ol>
<li><code>createHybridServer(db)</code>:
  <ul>
  <li><code>POST /api/messages</code>: read <code>req.headers['idempotency-key']</code>; return <code>400</code> JSON if missing/blank; run <code>INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING</code>. If <code>info.changes &gt; 0</code>, emit <code>io.to('lab:A201').emit('message:new', msg)</code> once and reply <code>201</code>; otherwise fetch the existing row, do <strong>not</strong> emit again, and reply <code>200</code> with <code>{ id, text, duplicate: true }</code>.</li>
  <li><code>GET /api/queue-stream</code>: read <code>fromId = Number(req.headers['last-event-id'] ?? 0) || 0</code>, reply <code>200</code> with <code>content-type: text/event-stream; charset=utf-8</code> and <code>cache-control: no-cache</code>, write SSE frames <code>id: N&#92;ndata: {...}&#92;n&#92;n</code> for <code>N = fromId + 1 .. 5</code>, then end.</li>
  </ul>
</li>
<li><code>mergeRealtimeAndHttpMessage(existingList, incomingMsg)</code>: deduplicate by <code>id</code> using a <code>Map</code> and sort ascending by <code>id</code> so a Socket.IO event arriving ahead of HTTP <code>201</code> never creates duplicate UI items.</li>
<li><code>classifyAtMostOnce(feature)</code> (<a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">6.1</a>) and <code>chooseTransport(spec)</code> (<a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5</a>): implement the exact 6-feature classification and 8-combination transport decision rules below so <code>6d</code> scores <code>6/6</code> and <code>8/8</code> without needing to inspect <code>kiem-thu.mjs</code>.</li>
</ol>
<p><strong>Specification for <code>classifyAtMostOnce(feature)</code> (6 tested features; ephemeral signals like <code>cursor</code> and <code>live-scoreboard</code> also return <code>'at-most-once-ok'</code>):</strong></p>
<table>
<thead><tr><th>Feature (<code>feature</code>)</th><th>Expected return value</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>presence</code></td><td><code>'at-most-once-ok'</code></td><td>Ephemeral online/offline state; refreshed on the next heartbeat or reconnect.</td></tr>
<tr><td><code>typing</code></td><td><code>'at-most-once-ok'</code></td><td>Short-lived UI indicator; dropping one event causes zero data loss.</td></tr>
<tr><td><code>chart-tick</code></td><td><code>'at-most-once-ok'</code></td><td>High-frequency live metric sample superseded immediately by the next tick.</td></tr>
<tr><td><code>chat</code></td><td><code>'need-strong-delivery'</code></td><td>User-authored message that must persist and never vanish silently.</td></tr>
<tr><td><code>payment</code></td><td><code>'need-strong-delivery'</code></td><td>Financial side effect requiring idempotency and durable confirmation.</td></tr>
<tr><td><code>order-status</code></td><td><code>'need-strong-delivery'</code></td><td>Business-state transition that users and workflows cannot miss.</td></tr>
</tbody>
</table>
<p><strong>Decision priority order for <code>chooseTransport(spec)</code>:</strong> evaluate top-to-bottom (missing boolean fields default to <code>false</code>):</p>
<ol>
<li>If <code>isFileUpload</code> is <code>true</code> → <code>'http'</code> (multipart streaming, CDN/proxy support).</li>
<li>If <code>!needsServerPush</code> → <code>'http'</code> (standard request/response such as search, profile updates, payment checkout).</li>
<li>If <code>oneWayOnly &amp;&amp; !needsLowLatency &amp;&amp; !needsStrongDelivery</code> → <code>'sse'</code> (one-way server stream with built-in <code>Last-Event-ID</code>).</li>
<li>If <code>!needsStrongDelivery</code> → <code>'socket-no-ack'</code> (low-latency ephemeral push such as typing/presence).</li>
<li>If <code>!needsLowLatency || preferHttpReliability</code> (strong delivery required) → <code>'hybrid'</code> (HTTP POST + <code>Idempotency-Key</code> + Socket.IO doorbell).</li>
<li>Otherwise (all 3 criteria true and choosing direct socket delivery) → <code>'socket-with-ack'</code>.</li>
</ol>
<table>
<thead><tr><th>#</th><th><code>spec</code> input flags</th><th>Expected return</th><th>Example feature</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>needsServerPush: false, needsLowLatency: true, needsStrongDelivery: false</code></td><td><code>'http'</code></td><td>Search / profile update</td></tr>
<tr><td>2</td><td><code>needsServerPush: false, needsLowLatency: true, needsStrongDelivery: true</code></td><td><code>'http'</code></td><td>Payment checkout</td></tr>
<tr><td>3</td><td><code>isFileUpload: true, needsServerPush: false, needsLowLatency: false, needsStrongDelivery: true</code></td><td><code>'http'</code></td><td>File / attachment upload</td></tr>
<tr><td>4</td><td><code>needsServerPush: true, needsLowLatency: true, needsStrongDelivery: false</code></td><td><code>'socket-no-ack'</code></td><td>Typing indicator / presence</td></tr>
<tr><td>5</td><td><code>needsServerPush: true, needsLowLatency: false, needsStrongDelivery: false, oneWayOnly: true</code></td><td><code>'sse'</code></td><td>One-way live queue feed</td></tr>
<tr><td>6</td><td><code>needsServerPush: true, needsLowLatency: false, needsStrongDelivery: true</code></td><td><code>'hybrid'</code></td><td>Order status update</td></tr>
<tr><td>7</td><td><code>needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true, preferHttpReliability: true</code></td><td><code>'hybrid'</code></td><td>cuongthai.com-style chat</td></tr>
<tr><td>8</td><td><code>needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true</code></td><td><code>'socket-with-ack'</code></td><td>Direct Socket.IO chat with ack</td></tr>
</tbody>
</table>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-6/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 6):</strong></p>
<div class="out">=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===
6a hybrid-post: noKeyStatus=400 | first=201(id=1) | retry=200(id=1,dup=true) | bellEvents=1 | dbRows=1
6b client-merge: ids=[1,2,3] | count=3
6c sse-resume: status=200 | eventStream=true | fullIds=[1,2,3,4,5] | resumeAfter3=[4,5]
6d decision-matrix: atMostOnce=6/6 | chooseTransport=8/8
KQ Nhiem vu 6: PASS (0 van de)</div>
<p><strong>Expected output (full acceptance suite <code>all</code>):</strong></p>
<div class="out">=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===
3a urgent-ack: ok=true | err=none
3b retry-dedupe: attempts=2 | sameMessageId=true | duplicate=true | dbRows=1 | err=none
3c bounded-retry: attempts=1,2,3 | threw=true
3d server-to-client-ack: online(delivered=true,acks=2) | silent(delivered=false,fallback=true) | offline(delivered=false,fallback=true) | saved=[99:n2,404:n3]
KQ Nhiem vu 3: PASS (0 van de)
=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===
4a dedupe[check-then-insert]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[map              ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[setnx            ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4a dedupe[unique           ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4b setnx-crash-demo: retryDuplicate=true | providerCharges=0 | totalCharged=0
4c payment-crash-safe: crashCaught=true | dbRows=1 | providerCharges=1 | totalCharged=100000 | thirdDuplicate=true
KQ Nhiem vu 4: PASS (0 van de)
=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===
5a async-handler-order: persisted=[1,2,3,4,5,6,7,8,9,10,11,12] | inversions=0
5b two-worker-order: anCount=20 | binhCount=20 | diffPositions=0 | lastSeq=20/20
5c reorder-gap-refetch: delivered=[1,2,3,4,5,6,7,8,9,10] | refetchCalls=1 | pending=0
KQ Nhiem vu 5: PASS (0 van de)
=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===
6a hybrid-post: noKeyStatus=400 | first=201(id=1) | retry=200(id=1,dup=true) | bellEvents=1 | dbRows=1
6b client-merge: ids=[1,2,3] | count=3
6c sse-resume: status=200 | eventStream=true | fullIds=[1,2,3,4,5] | resumeAfter3=[4,5]
6d decision-matrix: atMostOnce=6/6 | chooseTransport=8/8
KQ Nhiem vu 6: PASS (0 van de)
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>socket.emitWithAck(...)</code> without <code>.timeout()</code> or forgetting <code>ack()</code> in one branch.</strong> Socket.IO has <em>no</em> default ack timeout: a missing <code>ack()</code> on a single error/early-return branch leaves the client Promise hanging until the socket disconnects (or triggers pointless retries that duplicate data). Always chain <code>.timeout(ms)</code> on the sender and wrap the server handler in <code>try/catch</code> so every branch calls <code>ack(...)</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming a DB transaction rolls back an external payment charge, or relying on Redis <code>SET NX</code> before charging.</strong> Putting <code>provider.charge()</code> inside <code>BEGIN ... COMMIT</code> does <em>not</em> make the external HTTP call roll back if your Node process crashes before <code>COMMIT</code> — the retry charges twice (200,000 VND). Conversely, setting a Redis <code>SET NX</code> lock before charging causes a crash right after <code>SET NX</code> to treat the retry as a duplicate and charge 0 VND. Deduplication must span every side-effect boundary: pass the client's <code>messageId</code> as <code>Idempotency-Key</code> to the external provider <em>and</em> enforce <code>UNIQUE(message_id)</code> in your database.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>connectionStateRecovery</code> works with classic <code>@socket.io/redis-adapter</code>.</strong> As Task 2 just proved live, enabling <code>connectionStateRecovery</code> silently switches single-node Socket.IO to <code>SessionAwareAdapter</code> (30/30 recovered), but attaching <code>@socket.io/redis-adapter</code> replaces it with <code>RedisAdapter</code> where <code>socket.recovered</code> is always <code>false</code> and 8/30 alerts still disappear without throwing an error. For multi-worker recovery, either use <code>@socket.io/redis-streams-adapter</code> or follow cuongthai.com's hybrid pattern (HTTP + DB + catch-up fetch on reconnect).</p></div>

<ul>
<li><strong>Symptom:</strong> Task 3 <code>3b</code> passes <code>attempts=2</code>, yet <code>sameMessageId=false</code> and <code>dbRows=2</code>.<br /><strong>Cause:</strong> <code>const messageId = randomUUID()</code> was placed <em>inside</em> the <code>for</code> loop instead of before it.<br /><strong>Fix:</strong> Compute <code>const messageId = payload.messageId ?? randomUUID()</code> once before entering the retry loop (so caller-supplied keys are also reused across repeated calls).</li>
<li><strong>Symptom:</strong> Task 3 <code>3d</code> marks <code>user:404</code> (offline) as <code>delivered=true</code> with <code>acks=0</code>.<br /><strong>Cause:</strong> <code>io.to('user:404').timeout(ms).emitWithAck(...)</code> resolves to an empty array <code>[]</code> when zero sockets are in the room — it does <em>not</em> throw.<br /><strong>Fix:</strong> Check <code>responses.length &gt; 0</code> explicitly; treat empty arrays the same as timeout and invoke <code>onUndelivered</code>.</li>
<li><strong>Symptom:</strong> Task 5 <code>5a</code> hangs after one simulated error in <code>attachOrderedIngress</code>.<br /><strong>Cause:</strong> A rejected Promise in <code>queue = queue.then(...)</code> poisons the entire chain if uncaught.<br /><strong>Fix:</strong> Attach <code>.catch(...)</code> on every chained step so subsequent events keep flowing cleanly.</li>
<li><strong>Symptom:</strong> Task 6 <code>6c</code> SSE resume returns <code>[1,2,3,4,5]</code> instead of <code>[4,5]</code>.<br /><strong>Cause:</strong> Node lowercases all HTTP header keys in <code>req.headers</code>; reading <code>req.headers['Last-Event-ID']</code> returns <code>undefined</code>.<br /><strong>Fix:</strong> Read <code>req.headers['last-event-id']</code> in lowercase.</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Direction of thinking (read when stuck)</summary>
<ul>
<li><strong>Task 2:</strong> In <code>do-mat-tin.mjs</code>, drive the fault by waiting until <code>received.length === 10</code> instead of blind timers so every run loses the exact same IDs (<code>11..18</code> on cut, <code>11..20</code> on blackhole).</li>
<li><strong>Task 3:</strong> Remember the two halves of at-least-once: sender creates ONE UUID before retrying with <code>.timeout()</code>; receiver turns duplicate UUIDs into idempotent reads via SQLite <code>UNIQUE</code>.</li>
<li><strong>Task 4:</strong> Look at why <code>check-then-insert</code> fails when two workers hit the DB at the exact same millisecond: both run <code>SELECT</code> before either runs <code>INSERT</code>. Only an atomic lock (<code>SET NX</code>) or DB constraint (<code>UNIQUE</code>) closes that window.</li>
<li><strong>Task 5:</strong> Per-socket ordering needs one <code>let queue = Promise.resolve()</code> closure per socket. Cross-worker ordering needs one shared monotonic counter (<code>seqStore.nextSeq</code>) plus a <code>Map</code> buffer at the client.</li>
<li><strong>Task 6:</strong> In Hybrid mode, the database <code>ON CONFLICT(idem_key) DO NOTHING</code> tells you via <code>info.changes &gt; 0</code> whether this request is new (ring the Socket.IO doorbell + <code>201</code>) or a retry (stay silent + <code>200</code>).</li>
</ul>
</details>

<details><summary>Hint 2 — Exact API signatures and SQLite / Redis calls</summary>
<ul>
<li><strong>Task 3c (reverse ack):</strong> <code>const responses = await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload);</code> — wrap in <code>try/catch</code> and treat both <code>responses.length === 0</code> and thrown timeout errors as undelivered.</li>
<li><strong>Task 4a (Redis SETNX):</strong> In <code>redis</code> v4.7.1, the atomic command is <code>await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 })</code> — it resolves to <code>'OK'</code> on the first caller and <code>null</code> on every concurrent or later retry.</li>
<li><strong>Task 4b (Payment):</strong> Call <code>await provider.charge({ idempotencyKey: messageId, amount })</code> <em>before</em> opening <code>BEGIN ... COMMIT</code> (or inside with <code>idempotencyKey</code> forwarded), and use <code>INSERT INTO payments ... ON CONFLICT(message_id) DO NOTHING</code>.</li>
<li><strong>Task 5c (Gap refetch):</strong> Guard refetch with a boolean <code>fetchingGap</code> so two consecutive high-seq packets do not fire duplicate HTTP/store refetches; once <code>onGapRefetch(fromSeq, toSeq)</code> resolves, sort by <code>seq</code> and feed each item back into <code>push(m)</code> so the <code>while</code> loop drains everything cleanly.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution snippets for the two trickiest functions</summary>
<p><strong>Per-socket Promise queue (Task 5a):</strong></p>
<p>Keep <code>let queue = Promise.resolve();</code> inside <code>attachOrderedIngress(socket, persistFn)</code>. Inside <code>socket.on('log:append', (item, ack) =&gt; { ... })</code>, reassign <code>queue = queue.then(async () =&gt; { await persistFn(item); if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq }); }).catch((err) =&gt; { if (typeof ack === 'function') ack({ ok: false, error: err.message }); });</code>.</p>
<p><strong>Hybrid <code>POST /api/messages</code> (Task 6a):</strong></p>
<p>Validate <code>req.headers['idempotency-key']</code> first (return <code>400</code> if empty). Run <code>INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING</code>. If <code>info.changes &gt; 0</code>, build <code>msg = { id: Number(info.lastInsertRowid), text }</code>, call <code>io.to('lab:A201').emit('message:new', msg)</code>, and return <code>201</code>. Otherwise <code>SELECT id, text FROM hybrid_messages WHERE idem_key = ?</code> and return <code>200</code> with <code>duplicate: true</code> without emitting.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Accurate diagnosis of all 5 Sprint 6 incidents</td><td>1</td><td>Ran <code>kiem-thu.mjs diagnose</code> on starter code (<code>0/4 PASS</code>), completed 5-row root-cause table, answered all 3 questions accurately.</td></tr>
<tr><td>Task 2 — At-most-once &amp; <code>connectionStateRecovery</code> benchmark</td><td>1.5</td><td><code>do-mat-tin.mjs</code> matches <code>giai/task2-do-mat-tin.txt</code> with zero diff across all 4 modes (<code>cut</code>, <code>blackhole</code>, <code>csr-memory</code>, <code>csr-redis</code>).</td></tr>
<tr><td>Task 3 — At-least-once ack + retry + server-to-client ack</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>PASS (0 van de)</code>: urgent acks, retry preserves UUID with 1 DB row, the retry loop stops at attempt 3 and throws (<code>threw=true</code>), multi-tab ack &amp; offline fallback work.</td></tr>
<tr><td>Task 4 — 4-store dedupe comparison &amp; crash-safe payment</td><td>2</td><td><code>kiem-thu.mjs 4</code> prints <code>PASS (0 van de)</code>: <code>setnx</code> and <code>unique</code> have <code>0</code> duplicates across 2 concurrent workers; payment stays at <code>1</code> charge / <code>100000</code> after pre-COMMIT crash.</td></tr>
<tr><td>Task 5 — Per-socket async queue, 2-worker <code>seq</code> &amp; gap refetch</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> prints <code>PASS (0 van de)</code>: <code>inversions=0</code>, <code>diffPositions=0</code>, reorder buffer delivers <code>1..10</code> with <code>refetchCalls=1</code> and <code>pending=0</code>.</td></tr>
<tr><td>Task 6 — Hybrid HTTP + Socket.IO, SSE resume &amp; decision helpers</td><td>2</td><td><code>kiem-thu.mjs 6</code> &amp; <code>all</code> print <code>4/4 nhiem vu PASS</code>: idempotent <code>201/200</code> with 1 bell, merge by <code>id</code>, SSE <code>Last-Event-ID</code> resumes <code>4,5</code>, decision matrices score <code>6/6</code> &amp; <code>8/8</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 8/10 with zero stray background processes and ports strictly inside <code>19160–19168</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Model answers for Task 1 — 5-row root-cause table &amp; 3 diagnostic answers:</strong></p>
<table>
<thead><tr><th>Incident</th><th>Symptom in <code>diagnose</code></th><th>Model root cause in <code>reliability-gateway.mjs</code></th><th>Lesson</th></tr></thead>
<tbody>
<tr><td>1. Ack &amp; retry</td><td><code>3a–3d</code> fail (<code>urgent</code> timed out, <code>acks=0</code>)</td><td><code>registerChatSendHandler</code> returns early without calling <code>ack()</code> when <code>data.urgent</code> is true and writes to non-unique <code>chat_messages_naive</code>; <code>sendChatWithRetry</code> runs only 1 attempt with no bounded retry/backoff loop and ignores <code>payload.messageId</code>; <code>notifyUserWithAck</code> uses fire-and-forget <code>emit()</code> instead of <code>.timeout().emitWithAck()</code> and never calls <code>onUndelivered</code>.</td><td>6.2</td></tr>
<tr><td>2. Dedupe 4 stores</td><td>All 4 modes insert <code>40</code> rows (<code>trung=20</code>)</td><td><code>check-then-insert</code> has a race window between <code>SELECT</code> and <code>INSERT</code> across 2 workers; <code>map</code> stores keys in per-worker RAM so Worker 2 misses Worker 1's writes; starter <code>setnx</code> omits <code>{ NX: true, EX: 3600 }</code> so <code>redis.set</code> always succeeds; starter <code>unique</code> does SELECT-then-INSERT on <code>orders_naive</code> instead of atomic <code>INSERT</code> into <code>orders_unique</code>.</td><td>6.3</td></tr>
<tr><td>3. Payment crash</td><td><code>4b</code> charges <code>0</code>, <code>4c</code> charges <code>200000</code></td><td>In <code>4b</code>, acquiring Redis <code>SET NX</code> before charging causes a crash right after <code>SET NX</code> to treat the retry as a duplicate (0 VND charged). In <code>4c</code>, <code>processPaymentSafe</code> calls <code>provider.charge({ amount })</code> without <code>idempotencyKey: messageId</code>, so crashing before <code>COMMIT</code> rolls back SQLite while the external provider keeps the first charge and bills a second 100,000 VND on retry.</td><td>6.3</td></tr>
<tr><td>4. Ordering</td><td><code>inversions=11</code>, <code>diffPositions=20</code>, <code>[1,2,2,4,3,9,10]</code></td><td>In <code>5a</code>, <code>attachOrderedIngress</code> runs async DB writes concurrently without a per-socket Promise queue, so faster later messages persist before slower earlier ones. In <code>5b</code>, <code>publishOrderedMessage</code> omits a cluster-wide monotonic <code>seq</code>, so each worker delivers locally before Redis relays the other worker's events. In <code>5c</code>, <code>createReorderBuffer</code> delivers immediately without deduping, buffering, or refetching gaps.</td><td>6.4</td></tr>
<tr><td>5. Hybrid &amp; SSE</td><td><code>bellEvents=3</code>, <code>ids=[1,3,2,3]</code>, <code>status=501</code></td><td>In <code>6a</code>, <code>POST /api/messages</code> skips <code>Idempotency-Key</code> validation, writes to <code>hybrid_messages_naive</code>, and re-emits <code>message:new</code> on retries; in <code>6b</code>, <code>mergeRealtimeAndHttpMessage</code> appends without deduping/sorting by <code>id</code>; in <code>6c</code>, <code>/api/queue-stream</code> returns <code>501</code> instead of SSE with <code>Last-Event-ID</code>; in <code>6d</code>, both selectors return hardcoded stubs.</td><td>6.5</td></tr>
</tbody>
</table>
<ol>
<li><strong>Answer 1 (<code>3b</code>: timeout yet <code>dbRows=1</code>):</strong> The server already saved the message to the database, and only the ack packet was lost on the return path. This proves that <strong>not receiving an ack does NOT mean the request was not processed</strong> — the client cannot tell whether the write failed or succeeded, so every retry must reuse the exact same <code>messageId</code> and the server must deduplicate atomically (<code>UNIQUE</code> + <code>ON CONFLICT DO NOTHING</code>).</li>
<li><strong>Answer 2 (<code>4b</code> vs <code>4c</code>: why <code>BEGIN ... ROLLBACK</code> still double-charged):</strong> A DB transaction rolls back only database rows, never an external HTTP call to a payment provider. Crashing after <code>provider.charge()</code> and before <code>COMMIT</code> erases the local row via <code>ROLLBACK</code> while the provider keeps the 100,000 VND charge, so a retry without <code>Idempotency-Key</code> bills another 100,000 VND (200,000 VND total). Conversely, locking in Redis <code>SET NX</code> before charging drops the payment to 0 VND on crash. You must forward <code>messageId</code> as <code>Idempotency-Key</code> to the provider <em>and</em> enforce <code>UNIQUE(message_id)</code> in the DB.</li>
<li><strong>Answer 3 (<code>5a</code>: single WebSocket/TCP connection yet DB stored <code>[12..1]</code>):</strong> TCP preserves arrival order on the wire, so Socket.IO invokes the <code>log:append</code> handler in order <code>1..12</code>. However, Socket.IO does not wait for an <code>async</code> handler to finish before starting the next event — all 12 <code>await</code> calls execute concurrently, and because message 1 takes 36 ms while message 12 takes 3 ms, they finish and persist in reverse order unless serialized with a per-socket Promise queue.</li>
</ol>
<p><strong>2. Complete Task 2 benchmark — <code>chay/io-lab-6/giai/do-mat-tin.mjs</code>:</strong></p>
<pre><code class="language-javascript">// do-mat-tin.mjs — SOLUTION for Task 2 (Lesson 6.1: At-most-once &amp; connectionStateRecovery)
import net from 'node:net';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19160;
const SERVER_PORT = 19161;
const PROXY_PORT = 19162;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-mat-tin.mjs exceeded 25 seconds');
  process.exit(1);
}, 25000);
watchdog.unref();

function createTcpProxy(listenPort, targetPort) {
  let mode = 'pass';
  const pairs = new Set();
  const proxy = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = [clientSock, serverSock];
    pairs.add(pair);
    clientSock.on('data', (chunk) =&gt; { if (mode === 'pass' &amp;&amp; !serverSock.destroyed) serverSock.write(chunk); });
    serverSock.on('data', (chunk) =&gt; { if (mode === 'pass' &amp;&amp; !clientSock.destroyed) clientSock.write(chunk); });
    const cleanup = () =&gt; {
      pairs.delete(pair);
      if (!clientSock.destroyed) clientSock.destroy();
      if (!serverSock.destroyed) serverSock.destroy();
    };
    clientSock.on('error', cleanup);
    serverSock.on('error', cleanup);
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });
  return {
    start: () =&gt; new Promise((res, rej) =&gt; { proxy.once('error', rej); proxy.listen(listenPort, '127.0.0.1', () =&gt; res()); }),
    setMode: (nextMode) =&gt; { mode = nextMode; },
    cutAll: () =&gt; { for (const [a, b] of pairs) { a.destroy(); b.destroy(); } pairs.clear(); },
    close: () =&gt; new Promise((res) =&gt; { for (const [a, b] of pairs) { a.destroy(); b.destroy(); } pairs.clear(); proxy.close(() =&gt; res()); }),
  };
}

function formatMissingRange(total, receivedIds) {
  const seen = new Set(receivedIds);
  const missing = [];
  for (let i = 1; i &lt;= total; i++) if (!seen.has(i)) missing.push(i);
  if (!missing.length) return 'none';
  if (missing.length &gt; 2 &amp;&amp; missing[missing.length - 1] - missing[0] === missing.length - 1) {
    return &#96;&#36;{missing[0]}..&#36;{missing[missing.length - 1]}&#96;;
  }
  return missing.join(',');
}

async function waitForCount(arr, target, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (arr.length &lt; target &amp;&amp; Date.now() &lt; deadline) await sleep(15);
}

async function runScenario(name, { fault, csr, useRedis, redisUrl }) {
  const proxy = createTcpProxy(PROXY_PORT, SERVER_PORT);
  await proxy.start();

  let pub = null;
  let sub = null;
  const serverOpts = {
    pingInterval: 400,
    pingTimeout: 600,
    ...(csr ? { connectionStateRecovery: { maxDisconnectionDuration: 60000 } } : {}),
  };

  if (useRedis) {
    pub = createClient({ url: redisUrl });
    sub = pub.duplicate();
    pub.on('error', () =&gt; {});
    sub.on('error', () =&gt; {});
    await Promise.all([pub.connect(), sub.connect()]);
    serverOpts.adapter = createAdapter(pub, sub);
  }

  const io = new Server(SERVER_PORT, serverOpts);
  let serverErrors = 0;
  let serverReconnectRecovered = null;
  let connectionCount = 0;

  io.on('connection', (sk) =&gt; {
    connectionCount++;
    if (!sk.recovered) sk.join('user:1');
    if (connectionCount === 2) serverReconnectRecovered = sk.recovered;
    sk.on('error', () =&gt; { serverErrors++; });
  });

  const client = connectClient(&#96;http://127.0.0.1:&#36;{PROXY_PORT}&#96;, {
    transports: ['websocket'],
    reconnectionDelay: 150,
    reconnectionDelayMax: 150,
    randomizationFactor: 0,
  });

  const received = [];
  let disconnectReason = null;
  let clientReconnectRecovered = null;
  let connectEvents = 0;
  client.on('lab:alert', (msg) =&gt; received.push(msg.id));
  client.on('disconnect', (reason) =&gt; { if (!disconnectReason) disconnectReason = reason; });

  const firstConnect = new Promise((res) =&gt; client.once('connect', res));
  let resolveReconnect;
  const secondConnect = new Promise((res) =&gt; { resolveReconnect = res; });
  client.on('connect', () =&gt; {
    connectEvents++;
    if (connectEvents === 2) { clientReconnectRecovered = client.recovered; resolveReconnect(); }
  });

  await firstConnect;
  await sleep(60);

  let emitTrueCount = 0;
  const emitAlert = (id) =&gt; { if (io.to('user:1').emit('lab:alert', { id })) emitTrueCount++; };

  for (let id = 1; id &lt;= 10; id++) emitAlert(id);
  await waitForCount(received, 10);

  if (fault === 'cut') {
    const waitDisconnect = new Promise((res) =&gt; client.once('disconnect', res));
    proxy.setMode('blackhole');
    proxy.cutAll();
    await waitDisconnect;
    await sleep(40);
    for (let id = 11; id &lt;= 18; id++) emitAlert(id);
    await sleep(40);
    proxy.setMode('pass');
    await secondConnect;
    await sleep(60);
    for (let id = 19; id &lt;= 30; id++) emitAlert(id);
    await waitForCount(received, csr &amp;&amp; !useRedis ? 30 : 22);
  } else {
    const waitPingTimeout = new Promise((res) =&gt; client.once('disconnect', res));
    proxy.setMode('blackhole');
    for (let id = 11; id &lt;= 20; id++) { emitAlert(id); await sleep(25); }
    await waitPingTimeout;
    proxy.setMode('pass');
    proxy.cutAll();
    await secondConnect;
    await sleep(60);
    for (let id = 21; id &lt;= 30; id++) emitAlert(id);
    await waitForCount(received, 20);
  }

  await sleep(100);
  const uniqueSorted = [...new Set(received)].sort((a, b) =&gt; a - b);
  const missingCount = 30 - uniqueSorted.length;
  const missingRange = formatMissingRange(30, uniqueSorted);
  const adapterName = io.of('/').adapter.constructor.name;

  console.log(&#96;=== KICH BAN: &#36;{name} ===&#96;);
  console.log(&#96;adapter=&#36;{adapterName} | csr=&#36;{csr} | disconnect=&#36;{disconnectReason}&#96;);
  console.log(&#96;server: phat 30 | emit() tra true &#36;{emitTrueCount}/30 | loi server=&#36;{serverErrors}&#96;);
  console.log(&#96;reconnect: server.recovered=&#36;{serverReconnectRecovered} | client.recovered=&#36;{clientReconnectRecovered}&#96;);
  console.log(&#96;client: nhan &#36;{uniqueSorted.length}/30 | mat &#36;{missingCount} (&#36;{missingRange})&#96;);

  client.disconnect();
  await new Promise((res) =&gt; io.close(() =&gt; res()));
  if (sub) await sub.quit().catch(() =&gt; {});
  if (pub) await pub.quit().catch(() =&gt; {});
  await proxy.close();
}

async function main() {
  const redisProc = process.env.REDIS_URL
    ? { port: null, url: process.env.REDIS_URL, tat: async () =&gt; {} }
    : await batRedisTam(REDIS_PORT);
  const redisUrl = redisProc.url ?? &#96;redis://127.0.0.1:&#36;{redisProc.port}&#96;;
  try {
    await runScenario('cut', { fault: 'cut', csr: false, useRedis: false, redisUrl });
    await runScenario('blackhole', { fault: 'blackhole', csr: false, useRedis: false, redisUrl });
    await runScenario('csr-memory', { fault: 'cut', csr: true, useRedis: false, redisUrl });
    await runScenario('csr-redis', { fault: 'cut', csr: true, useRedis: true, redisUrl });
  } finally {
    await redisProc.tat();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>3. Complete Tasks 3–6 solution — <code>chay/io-lab-6/giai/reliability-gateway.mjs</code>:</strong></p>
<pre><code class="language-javascript">// reliability-gateway.mjs — COMPLETE SOLUTION for LabFlow Live Desk (Sprint 6)
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export async function sendChatWithRetry(socket, payload, opts = {}) {
  const { timeoutMs = 300, maxAttempts = 3, baseDelayMs = 80, onAttempt = () =&gt; {} } = opts;
  const messageId = payload.messageId ?? randomUUID();
  let lastErr = null;

  for (let attempt = 1; attempt &lt;= maxAttempts; attempt++) {
    onAttempt(attempt, messageId);
    try {
      const res = await socket.timeout(timeoutMs).emitWithAck('chat:send', { ...payload, messageId });
      return { ...res, messageId, attempts: attempt };
    } catch (err) {
      lastErr = err;
      if (attempt &lt; maxAttempts) await sleep(attempt * baseDelayMs);
    }
  }
  throw new Error(&#96;sendChatWithRetry exhausted after &#36;{maxAttempts} attempts: &#36;{lastErr?.message ?? 'unknown'}&#96;);
}

export function registerChatSendHandler(socket, db, opts = {}) {
  const { dbDelayMs = 0, dropFirstAck = false } = opts;
  let handledCount = 0;

  socket.on('chat:send', async (data, ack) =&gt; {
    handledCount++;
    try {
      if (!data?.messageId || typeof data.text !== 'string') {
        if (typeof ack === 'function') ack({ ok: false, error: 'invalid payload' });
        return;
      }
      if (dbDelayMs &gt; 0) await sleep(dbDelayMs);

      const info = db
        .prepare('INSERT INTO chat_messages (message_id, text) VALUES (?, ?) ON CONFLICT(message_id) DO NOTHING')
        .run(data.messageId, data.text);

      if (dropFirstAck &amp;&amp; handledCount === 1) return;

      if (info.changes &gt; 0) {
        if (typeof ack === 'function') ack({ ok: true, id: Number(info.lastInsertRowid), duplicate: false });
        return;
      }
      const existing = db.prepare('SELECT id FROM chat_messages WHERE message_id = ?').get(data.messageId);
      if (typeof ack === 'function') ack({ ok: true, id: existing.id, duplicate: true });
    } catch (err) {
      if (typeof ack === 'function') ack({ ok: false, error: err.message });
    }
  });
}

export async function notifyUserWithAck(io, userId, payload, opts = {}) {
  const { timeoutMs = 250, onUndelivered = async () =&gt; {} } = opts;
  try {
    const responses = await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload);
    if (Array.isArray(responses) &amp;&amp; responses.length &gt; 0) {
      return { delivered: true, ackCount: responses.length, responses, fallbackSaved: false };
    }
    await onUndelivered(userId, payload);
    return { delivered: false, ackCount: 0, responses: [], fallbackSaved: true };
  } catch {
    await onUndelivered(userId, payload);
    return { delivered: false, ackCount: 0, responses: [], fallbackSaved: true };
  }
}

export function createOrderDedupeHandler(mode, deps) {
  const { db, redis, ioDelayMs = 15 } = deps;
  const localSeen = new Map();

  return async function handleOrder(data) {
    const { messageId, amount } = data;

    if (mode === 'check-then-insert') {
      const existing = db.prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?').get('check-then-insert', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db.prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)').run('check-then-insert', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'map') {
      if (localSeen.has(messageId)) return { ok: true, orderId: localSeen.get(messageId), duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db.prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)').run('map', messageId, amount);
      const id = Number(info.lastInsertRowid);
      localSeen.set(messageId, id);
      return { ok: true, orderId: id, duplicate: false };
    }

    if (mode === 'setnx') {
      const acquired = await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 });
      if (!acquired) return { ok: true, orderId: null, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db.prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)').run('setnx', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'unique') {
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      try {
        const info = db.prepare('INSERT INTO orders_unique (message_id, amount) VALUES (?, ?)').run(messageId, amount);
        return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
      } catch (err) {
        if (/UNIQUE constraint failed/i.test(err.message)) {
          const existing = db.prepare('SELECT id FROM orders_unique WHERE message_id = ?').get(messageId);
          return { ok: true, orderId: existing.id, duplicate: true };
        }
        throw err;
      }
    }

    throw new Error(&#96;Unsupported mode: &#36;{mode}&#96;);
  };
}

export async function processPaymentSafe(payload, deps) {
  const { db, provider, crashBeforeCommit = false } = deps;
  const { messageId, amount } = payload;

  const already = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
  if (already) return { ok: true, paymentId: already.id, chargeId: already.charge_id, duplicate: true };

  // Forward messageId as Idempotency-Key across the external side-effect boundary
  const charge = await provider.charge({ idempotencyKey: messageId, amount });

  db.exec('BEGIN');
  try {
    const info = db
      .prepare('INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?) ON CONFLICT(message_id) DO NOTHING')
      .run(messageId, amount, charge.chargeId);
    if (crashBeforeCommit) throw new Error('CRASH_BEFORE_COMMIT');
    db.exec('COMMIT');

    if (info.changes &gt; 0) {
      return { ok: true, paymentId: Number(info.lastInsertRowid), chargeId: charge.chargeId, duplicate: false };
    }
    const row = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
    return { ok: true, paymentId: row.id, chargeId: row.charge_id, duplicate: true };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function attachOrderedIngress(socket, persistFn) {
  let queue = Promise.resolve();
  socket.on('log:append', (item, ack) =&gt; {
    queue = queue
      .then(async () =&gt; {
        await persistFn(item);
        if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq });
      })
      .catch((err) =&gt; {
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      });
  });
}

export async function publishOrderedMessage(io, room, label, seqStore) {
  const seq = await seqStore.nextSeq(room);
  const msg = { seq, label };
  await seqStore.save(room, msg);
  io.to(room).emit('room:msg', msg);
  return msg;
}

export function createReorderBuffer(opts = {}) {
  const { onDeliver = () =&gt; {}, onGapRefetch = null, maxGap = 5 } = opts;
  let lastSeenSeq = 0;
  let bufferedEvents = 0;
  let maxBufferSize = 0;
  let refetchCalls = 0;
  let fetchingGap = false;
  const buffered = new Map();

  function push(msg) {
    if (typeof msg?.seq !== 'number') { onDeliver(msg); return; }
    if (msg.seq &lt;= lastSeenSeq) return;

    if (msg.seq === lastSeenSeq + 1) {
      onDeliver(msg);
      lastSeenSeq++;
      while (buffered.has(lastSeenSeq + 1)) {
        lastSeenSeq++;
        const nextMsg = buffered.get(lastSeenSeq);
        buffered.delete(lastSeenSeq);
        onDeliver(nextMsg);
      }
      return;
    }

    if (!buffered.has(msg.seq)) {
      buffered.set(msg.seq, msg);
      bufferedEvents++;
      if (buffered.size &gt; maxBufferSize) maxBufferSize = buffered.size;
    }

    if (msg.seq - lastSeenSeq &gt; maxGap &amp;&amp; typeof onGapRefetch === 'function' &amp;&amp; !fetchingGap) {
      fetchingGap = true;
      refetchCalls++;
      const fromSeq = lastSeenSeq + 1;
      const toSeq = msg.seq - 1;
      Promise.resolve(onGapRefetch(fromSeq, toSeq))
        .then((missed) =&gt; {
          fetchingGap = false;
          if (Array.isArray(missed)) {
            for (const m of [...missed].sort((a, b) =&gt; a.seq - b.seq)) push(m);
          }
        })
        .catch(() =&gt; { fetchingGap = false; });
    }
  }

  return {
    push,
    stats() {
      return { lastSeenSeq, bufferedEvents, maxBufferSize, pendingBufferSize: buffered.size, refetchCalls };
    },
  };
}

export function createHybridServer(db) {
  let io = null;
  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/messages') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');
      const idemKey = req.headers['idempotency-key'];

      if (!idemKey || typeof idemKey !== 'string' || !idemKey.trim()) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'missing Idempotency-Key' }));
        return;
      }

      const info = db
        .prepare('INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING')
        .run(idemKey.trim(), parsed.text ?? '');

      if (info.changes &gt; 0) {
        const msg = { id: Number(info.lastInsertRowid), text: parsed.text ?? '' };
        io.to('lab:A201').emit('message:new', msg);
        res.writeHead(201, { 'content-type': 'application/json' });
        res.end(JSON.stringify(msg));
        return;
      }

      const existing = db.prepare('SELECT id, text FROM hybrid_messages WHERE idem_key = ?').get(idemKey.trim());
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: existing.id, text: existing.text, duplicate: true }));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/queue-stream') {
      const fromId = Number(req.headers['last-event-id'] ?? 0) || 0;
      res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' });
      for (let n = fromId + 1; n &lt;= 5; n++) {
        res.write(&#96;id: &#36;{n}&#92;ndata: &#36;{JSON.stringify({ slot: n, waiting: 10 - n })}&#92;n&#92;n&#96;);
      }
      res.end();
      return;
    }

    if (!url.pathname.startsWith('/socket.io')) { res.writeHead(404); res.end(); }
  });

  io = new Server(httpServer);
  io.on('connection', (sk) =&gt; { sk.join('lab:A201'); });
  return { httpServer, io };
}

export function mergeRealtimeAndHttpMessage(existingList, incomingMsg) {
  const byId = new Map();
  for (const m of existingList) byId.set(m.id, m);
  byId.set(incomingMsg.id, incomingMsg);
  return [...byId.values()].sort((a, b) =&gt; a.id - b.id);
}

const AT_MOST_ONCE_OK = new Set(['presence', 'typing', 'cursor', 'chart-tick', 'live-scoreboard']);
export function classifyAtMostOnce(feature) {
  return AT_MOST_ONCE_OK.has(feature) ? 'at-most-once-ok' : 'need-strong-delivery';
}

export function chooseTransport(spec) {
  const {
    needsServerPush = false, needsLowLatency = false, needsStrongDelivery = false,
    isFileUpload = false, oneWayOnly = false, preferHttpReliability = false,
  } = spec;
  if (isFileUpload) return 'http';
  if (!needsServerPush) return 'http';
  if (oneWayOnly &amp;&amp; !needsLowLatency &amp;&amp; !needsStrongDelivery) return 'sse';
  if (!needsStrongDelivery) return 'socket-no-ack';
  if (!needsLowLatency || preferHttpReliability) return 'hybrid';
  return 'socket-with-ack';
}</code></pre>
<p><strong>Verified acceptance output (from <code>chay/io-lab-6/giai/task-all-nghiem-thu.txt</code>):</strong></p>
<div class="out">=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Why each design decision matters:</strong> (1) Generating <code>messageId</code> once on the client before retrying turns retries into safe idempotent repeats instead of new records; (2) using SQLite <code>UNIQUE</code> + <code>ON CONFLICT DO NOTHING</code> closes the check-then-insert race atomically across workers; (3) forwarding <code>messageId</code> as <code>Idempotency-Key</code> to the external payment provider prevents double charges when a crash hits right before DB <code>COMMIT</code>; (4) chaining a per-socket Promise queue prevents async handlers from inverting TCP's wire order, while a cluster-wide Redis <code>INCR</code> sequence + client reorder buffer reconciles multi-worker pub/sub delivery; (5) the Hybrid pattern lets HTTP carry retries, status codes, and idempotency while Socket.IO stays a lightweight doorbell.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Measure Socket.IO's built-in client <code>{ retries: 3, ackTimeout: 500 }</code> queue cost:</strong> Write a short script through a 50 ms TCP proxy sending 20 messages in parallel with <code>Promise.all</code> — compare manual <code>emitWithAck</code> (parallel, ~1 round trip) against Socket.IO's built-in client <code>retries</code> option (which serializes messages one-by-one to preserve order, taking ~20 round trips). <strong>Done when:</strong> you log total elapsed ms for both modes and explain the throughput vs ordering trade-off.</li>
<li><strong>Fix cuongthai.com's 2-tab <code>PENDING</code> order race with a partial <code>UNIQUE</code> index:</strong> Add a table <code>course_orders(id, user_id, course_id, status, idem_key)</code> with <code>CREATE UNIQUE INDEX uk_one_pending ON course_orders(user_id, course_id) WHERE status = 'PENDING'</code> in <code>node:sqlite</code>, simulate two browser tabs clicking "Buy" simultaneously with two <em>different</em> <code>idem_key</code> values, and prove only 1 <code>PENDING</code> order is created while a completed <code>PAID</code> order still permits a future purchase of another course. <strong>Done when:</strong> two concurrent requests produce 1 row and both receive the same order ID.</li>
<li><strong>Measure keep-alive HTTP vs cold HTTP vs Socket.IO <code>emitWithAck</code> through a 50 ms proxy:</strong> Reuse <code>createTcpProxy</code> with a 50 ms delay per direction (100 ms RTT) to reproduce Lesson 6.5's finding that warm HTTP keep-alive and Socket.IO <code>emitWithAck</code> cost the exact same 1 RTT (~100 ms) — the real difference is who can speak first (server push), not raw latency. <strong>Done when:</strong> your median latency table confirms warm HTTP &approx; Socket.IO ack &lt; cold HTTP.</li>
<li><strong>Fault-inject a second consecutive crash in <code>processPaymentSafe</code> (keep <code>crashBeforeCommit: true</code>):</strong> Write a short script calling <code>processPaymentSafe</code> three times with the same <code>messageId</code> — keep <code>crashBeforeCommit: true</code> on both attempt 1 and attempt 2, set <code>crashBeforeCommit: false</code> on attempt 3, and print <code>provider.stats()</code> plus the row count in <code>payments</code>. Compare runs with and without forwarding <code>idempotencyKey: messageId</code> to observe how <code>providerCharges</code> behaves across back-to-back crashes. <strong>Done when:</strong> even after two consecutive pre-<code>COMMIT</code> crashes, attempt 3 finishes with <code>providerCharges=1</code> (<code>totalCharged=100000</code>) and exactly <code>1</code> row in <code>payments</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In production Node.js / Express / Socket.IO backends (outsourcing projects at FPT Software, e-commerce order trackers, or cuongthai.com's own messaging &amp; payment services), Chapter 6 mistakes account for the nastiest bug reports: "I sent a chat message on 4G and it disappeared," "the customer got charged twice when the pod restarted," or "two tabs show messages in different orders." Interviewers love probing delivery guarantees because they reveal whether you understand distributed systems beyond calling <code>socket.emit()</code>.</p>
<ul>
<li><strong>Q1: "Socket.IO runs on WebSocket over TCP, which guarantees ordered, reliable delivery. Why can messages still be lost or reordered?"</strong><br /><em>Model answer:</em> TCP guarantees ordered byte delivery only <em>within one live connection</em>. If the connection breaks mid-flight, packets sitting in send buffers disappear on disconnect with zero error (at-most-once). Ordering also breaks inside concurrent <code>async</code> server handlers, across multiple browser tabs, across multiple cluster workers via Redis pub/sub, and across reconnect gaps.</li>
<li><strong>Q2: "How do you prevent double charges if the server crashes right after calling Stripe/payment API and before committing the database transaction?"</strong><br /><em>Model answer:</em> A DB transaction only rolls back DB rows, not an external HTTP call. You must generate a client UUID v4 once, forward it as <code>Idempotency-Key</code> to the payment provider so retries return the original charge instead of charging again, and enforce a <code>UNIQUE(message_id)</code> constraint in the database so the local record is also created at most once.</li>
<li><strong>Q3: "Why does cuongthai.com send chat messages over HTTP POST instead of <code>socket.emitWithAck('chat:send')</code>?"</strong><br /><em>Model answer:</em> That is the Hybrid pattern: HTTP POST already gives mature status codes, middleware, <code>Idempotency-Key</code> retries, curl/Network-tab debugging, and warm keep-alive latency equal to one RTT — the same as Socket.IO ack. After persisting to Postgres, the server emits a Socket.IO event as a lightweight doorbell to push the message in realtime to other sockets in the room.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">At-most-once delivery</span><span class="v">Socket.IO's default fire-and-forget mode: a message arrives zero or one time, never retried, with no error when lost on disconnect.</span></div>
<div class="kv"><span class="k">At-least-once delivery</span><span class="v">Built via <code>timeout().emitWithAck()</code> + bounded backoff retries; ensures arrival after transient faults, which guarantees duplicates can occur.</span></div>
<div class="kv"><span class="k">Exactly-once (dedupe layer)</span><span class="v">At-least-once paired with an atomic deduplication store (DB <code>UNIQUE</code>, Redis <code>SET NX EX</code>) and external <code>Idempotency-Key</code> across every side effect.</span></div>
<div class="kv"><span class="k">Idempotency-Key / <code>messageId</code></span><span class="v">A client-generated UUID v4 created once before retrying so servers and payment providers recognize repeats of the same action.</span></div>
<div class="kv"><span class="k"><code>connectionStateRecovery</code></span><span class="v">Socket.IO &ge; 4.6 server-to-client replay buffer; works on <code>SessionAwareAdapter</code> (in-memory) and Redis Streams, not classic <code>@socket.io/redis-adapter</code>.</span></div>
<div class="kv"><span class="k">Sequence number &amp; reorder buffer</span><span class="v">A monotonic per-room counter (DB autoincrement or Redis <code>INCR</code>) plus a client <code>Map</code> that sorts out-of-order packets and refetches large gaps.</span></div>
<div class="kv"><span class="k">Hybrid pattern</span><span class="v">HTTP POST + <code>Idempotency-Key</code> for durable writes and Socket.IO purely as a realtime doorbell; client merges both by <code>id</code>.</span></div>
<div class="kv"><span class="k">Server-Sent Events (SSE)</span><span class="v">Standard HTTP one-way push (<code>text/event-stream</code>) with built-in reconnection resume via the <code>Last-Event-ID</code> header.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Default Socket.IO <code>emit()</code> is at-most-once fire-and-forget: TCP cuts and silent black holes lose packets while <code>emit()</code> still returns <code>true</code>, and <code>connectionStateRecovery</code> silently fails (<code>recovered=false</code>) under classic <code>@socket.io/redis-adapter</code>.</li>
<li>At-least-once requires <code>.timeout(ms).emitWithAck()</code>, one client-generated UUID v4 reused across bounded backoff retries, and handlers that always call <code>ack()</code> on every branch.</li>
<li>Exactly-once lives in your application layer: DB <code>UNIQUE</code> constraints beat check-then-insert and per-worker <code>Map</code> under multi-worker concurrency, and external payment calls require forwarding <code>messageId</code> as <code>Idempotency-Key</code>.</li>
<li>Ordering holds only inside one live TCP connection — never inside unqueued <code>async</code> handlers or across 2 workers via Redis pub/sub; fix with per-socket Promise queues, monotonic cluster <code>seq</code>, and a client reorder buffer with gap refetch.</li>
<li>Use HTTP for CRUD/uploads/payments, SSE (<code>Last-Event-ID</code>) for one-way streams, Socket.IO without ack for ephemeral UI (presence/typing), and the Hybrid pattern (HTTP write + Socket.IO doorbell) for durable realtime features.</li>
</ul>

<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Reference guide covering delivery guarantees, connection state recovery, acknowledgements, and adapter compatibility.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Exact signatures for <code>io.to().timeout().emitWithAck()</code>, <code>connectionStateRecovery</code>, and server-side socket handlers.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Client-side <code>socket.timeout().emitWithAck()</code>, <code>socket.recovered</code>, and built-in <code>retries</code> / <code>ackTimeout</code> options.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài thực hành Lab · Bảo đảm giao tin, Ack, Thứ tự &amp; Mẫu Hybrid HTTP</span>
<h2>Gia cố LabFlow Live Desk bằng ack + retry, lớp khử trùng an toàn khi sập, giữ thứ tự cụm và mẫu Hybrid HTTP/SSE</h2>
<p class="lead">Sau Sprint 5, LabFlow Live Desk đã chạy được trên nhiều worker, và nhóm của bạn vừa mở hai tính năng quan trọng cho Sprint 6: chat hỗ trợ mượn thiết bị phòng lab kèm thông báo realtime, và cổng đặt cọc dụng cụ kèm bảng xếp hàng trực tiếp. Ngay buổi diễn tập staging trên Wi-Fi trường chập chờn, năm sự cố đau đầu bùng ra cùng lúc: cảnh báo từ server biến mất âm thầm với 0 lỗi kể cả khi đã bật <code>connectionStateRecovery</code> trên Redis adapter, tin nhắn khẩn treo vĩnh viễn vì handler quên gọi <code>ack()</code> còn vòng thử lại tạo ra bản sao trong DB, một cú sập server ngay trước <code>COMMIT</code> trừ tiền sinh viên hai lần thành 200.000 đ, handler bất đồng bộ cùng Redis pub/sub 2 worker đảo lộn thứ tự tin giữa hai sinh viên, và thử lại một HTTP POST mẫu lai làm chuông Socket.IO rung hai lần. Trong lab này, bạn tự tay đo từng lỗi chạy thật trên Node.js + Socket.IO 4.8.3 + SQLite + Redis rồi vá dứt điểm cả năm sự cố của Chương 6.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> (vòng đời kết nối), <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> (transport &amp; sticky session), <a href="/courses/socket-io/learn?lessonSlug=io-lab-3">Lab 3</a> (room &amp; broadcast), <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a> (presence &amp; trạng thái đọc) và <a href="/courses/socket-io/learn?lessonSlug=io-lab-5">Lab 5</a> (Redis adapter &amp; cụm worker), nhóm đồ án bước vào <strong>LabFlow Live Desk (Sprint 6)</strong>. Gói tin giờ đã đi xuyên worker, nhưng QA nhanh chóng phát hiện "đi xuyên worker" <em>không</em> đồng nghĩa với "đến đúng một lần và đúng thứ tự". Năm ticket đỏ khẩn cấp vừa được giao trước buổi demo ở FPTU:</p>
<ul>
<li><strong>Sự cố 1 (Mất tin âm thầm ở at-most-once &amp; bẫy <code>connectionStateRecovery</code> trên Redis — Bài 6.1):</strong> Server bắn <code>io.to('user:1').emit('lab:alert', ...)</code> và log <code>emit() === true</code> cho đủ 30/30 cảnh báo với 0 lỗi, nhưng sinh viên đi qua vùng sóng Wi-Fi yếu vẫn mất trắng 8–10 tin. Đồng đội bật <code>connectionStateRecovery</code> vì nghĩ nó sẽ phát lại hết — chạy một máy in-memory thì đủ <code>30/30</code>, nhưng hễ gắn <code>@socket.io/redis-adapter</code> là âm thầm rơi về <code>recovered=false</code> và mất lại 8 tin mà không ném lỗi nào.</li>
<li><strong>Sự cố 2 (Quên gọi <code>ack()</code>, sai khoá thử lại &amp; thông báo bắn-rồi-quên — Bài 6.2):</strong> Ở sự kiện <code>chat:send</code>, nhánh <code>urgent: true</code> ghi DB xong nhưng quên gọi <code>ack(...)</code> làm client dính timeout. Trong khi đó <code>sendChatWithRetry()</code> lại sinh UUID mới ngay trong vòng thử lại thay vì giữ một <code>messageId</code> cố định, và chưa có vòng lặp giới hạn số lần kèm giãn cách (backoff). Ở chiều ngược lại, <code>notifyUserWithAck()</code> vẫn dùng <code>io.to(...).emit()</code> bắn-rồi-quên, không đợi client xác nhận và không lưu dự phòng khi tab bị treo hay user đang offline.</li>
<li><strong>Sự cố 3 (Hỏng lớp khử trùng &amp; trừ tiền 2 lần thành 200.000 đ khi sập — Bài 6.3):</strong> Khi 2 worker cùng nhận đồng thời bản thử lại, cả kiểm-rồi-ghi lẫn <code>Map</code> cục bộ từng worker đều sinh 20/20 đơn trùng; chế độ <code>setnx</code> trong mã khởi đầu quên truyền <code>{ NX: true, EX: 3600 }</code>; chế độ <code>unique</code> lại rơi về SELECT-rồi-INSERT trên bảng không có ràng buộc. Nặng nhất là <code>processPaymentSafe()</code>: gọi cổng thanh toán bên ngoài trong transaction DB nhưng không chuyển <code>messageId</code> làm <code>Idempotency-Key</code> — tiến trình sập ngay sau khi trừ tiền và trước <code>COMMIT</code> làm DB hoàn tác (<code>ROLLBACK</code>), còn bên thanh toán đã trừ rồi, nên lần thử lại trừ thêm 100.000 đ nữa (tổng 200.000 đ).</li>
<li><strong>Sự cố 4 (Đảo thứ tự ngay trong handler <code>async</code> &amp; lệch thứ tự giữa 2 worker — Bài 6.4):</strong> Ngay trên MỘT kết nối WebSocket (TCP bảo đảm thứ tự byte trên dây), <code>attachOrderedIngress()</code> chạy các lệnh ghi DB bất đồng bộ song song khiến 12 dòng nhật ký lưu ngược <code>[12,11,...,1]</code> (11 lần đảo). Trên cụm 2 worker qua Redis adapter, An ở Worker 1 và Bình ở Worker 2 thấy thứ tự khác nhau ở 20/20 vị trí vì mỗi worker giao tin cục bộ trước khi Redis chuyển tin của worker kia sang, còn client chưa có bộ đệm sắp lại (reorder buffer) hay tự tải bù khoảng trống (gap refetch).</li>
<li><strong>Sự cố 5 (Trùng tin ở mẫu Hybrid, thiếu SSE nối lại &amp; lạm dụng Socket.IO — Bài 6.5):</strong> Tuyến <code>POST /api/messages</code> bỏ qua header <code>Idempotency-Key</code> nên lần thử lại ghi thêm dòng mới và rung chuông <code>message:new</code> thêm lần nữa; client nối thẳng vào mảng thay vì gộp theo <code>id</code> khi sự kiện socket tới trước phản hồi HTTP <code>201</code>; tuyến <code>GET /api/queue-stream</code> trả <code>501</code> thay vì SSE hỗ trợ <code>Last-Event-ID</code>; và nhóm vẫn có thói quen lôi Socket.IO ra cho cả CRUD lẫn upload tệp.</li>
</ul>

<div class="note-ct">Mọi tình huống trong lab này bám sát số đo thật trên chính <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + Redis + Postgres): <code>src/socket/messaging.socket.ts:356</code> đặt <code>pingTimeout: 60000</code> và có <code>0</code> chỗ dùng <code>connectionStateRecovery</code> (hố đen mạng có thể giấu mình tới 85 giây), nên tin chat được gửi bằng HTTP <code>POST /threads/:id/messages</code> (<code>src/routes/messages.routes.ts:169</code>) rồi đọc bù qua REST bằng <code>batKip()</code> mỗi lần nối lại (<code>frontend/src/store/messagingStore.ts:1228,1785</code>) — <em>socket chỉ là chuông cửa, cơ sở dữ liệu mới là hộp thư</em>. Cả kho có <code>0</code> lời gọi <code>emitWithAck</code> (<code>frontend/src/lib/doiKhang/client.ts:160,171</code> dùng <code>s.timeout(6000).emit(...)</code> không tự thử lại); backend có <code>2.606</code> tuyến HTTP, <code>58</code> handler <code>socket.on()</code> và <code>12</code> điểm phát SSE (<code>text/event-stream</code>). Ở trang thanh toán, <code>frontend/src/lib/api.ts:3595</code> tạo <code>idempotencyKey</code> mới ngay trong mỗi lần bấm còn <code>src/routes/payment.routes.ts:412</code> kiểm đơn chờ bằng <code>findFirst</code>, khiến 2 tab bấm "Mua" cùng lúc tạo ra 2 đơn <code>PENDING</code> cho tới khi chặn bằng chỉ mục <code>UNIQUE</code> một phần (partial unique index).</div>

<p><strong>Liên tưởng đời thường để nhớ bản chất:</strong> Chế độ mặc định <strong>at-most-once</strong> (tối đa một lần) giống loa phát thanh hành lang trường — sinh viên đeo tai nghe 5 giây thì câu thông báo bay mất, loa không báo lỗi. <strong>Ack</strong> (xác nhận đã nhận) giống giấy biên nhận giao hàng, và <strong>không thấy giấy biên nhận KHÔNG có nghĩa hàng chưa tới</strong> — shipper có thể đã để hộp thiết bị trước cửa nhưng tin nhắn báo đã giao bị rớt sóng trong thang máy. <strong>Khoá khử trùng (<code>messageId</code> / <code>Idempotency-Key</code>)</strong> giống mã hoá đơn duy nhất in sẵn từ đầu để máy quét thu ngân không bao giờ tính tiền một giỏ hàng hai lần. <strong>Số thứ tự (<code>seq</code>)</strong> giống số phiếu xếp hàng ở phòng khám — dù bệnh nhân đi vào từ hai cửa (hai worker), cứ gọi theo phiếu 1, 2, 3 là ai cũng thấy đúng thứ tự. Còn <strong>mẫu Hybrid (lai)</strong> là gửi thư bảo đảm vào két sắt bưu điện (HTTP POST + <code>UNIQUE</code> ở DB), còn Socket.IO chỉ bấm chuông cửa báo các tab đang mở quay ra lấy.</p>

<p><strong>Góc kẻ xấu / lỗi người dùng bấm đúp:</strong> Nếu server không có lớp khử trùng nguyên tử và khoá UUID v4 khó đoán, chỉ cần sinh viên mất kiên nhẫn bấm "Đặt cọc" trên hai tab cùng lúc, hoặc kẻ xấu bắt lại gói tin rồi bắn lặp bằng <code>curl</code> (replay attack — tấn công phát lại), hệ thống có thể cấp đúp suất mượn thiết bị cuối cùng hoặc trừ/cộng tiền hai lần. Nguy hiểm không kém: nếu client lấy <code>Date.now()</code> hay bộ đếm <code>1, 2, 3</code> làm <code>messageId</code>, hai người gửi cùng mili-giây sẽ đụng khoá (Bài 6.3 đã đo thật: 399.981 vụ đụng trong 400.000 ID của <code>Date.now()</code>) — đơn của sinh viên B bị nhận nhầm là "bản trùng" của sinh viên A và biến mất! Luôn bắt buộc UUID v4 sinh phía client, chốt <code>UNIQUE</code> trong DB (gắn kèm <code>userId</code> khi cần), và chuyển tiếp đúng khoá đó sang mọi dịch vụ thanh toán bên ngoài.</p>

<p><strong>Các bài Chương 6 luyện trực tiếp trong lab này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">6.1 Mặc định là at-most-once</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">6.2 At-least-once bằng ack + retry</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">6.3 Exactly-once: chỉ có với dedupe layer</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">6.4 Thứ tự: socket.io hứa và KHÔNG hứa gì</a> · <a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5 Khi nào dùng HTTP thay vì socket.io</a>. <em>Đọc sâu thêm ở khoá khác:</em> <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 Thử lại, backoff &amp; idempotency</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-5-hop-dong-api">Node.js 6.5 Hợp đồng API &amp; idempotency</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-1-insert">PostgreSQL 4.1 INSERT &amp; UPSERT</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL 9.3 Partial index</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 Streams</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5 Keep-alive &amp; timeout</a>. <strong>Thời lượng dự kiến:</strong> 90–120 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 5 sự cố Sprint 6</span><span class="lz-d">Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên bản, điền bảng nguyên nhân 5 dòng và trả lời 3 câu chẩn đoán.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo at-most-once &amp; CSR</span><span class="lz-d">Hoàn thiện <code>do-mat-tin.mjs</code> qua proxy TCP: chứng minh mất tin khi đứt/hố đen và đối chiếu <code>SessionAwareAdapter</code> vs <code>RedisAdapter</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Dựng ack + retry + đa tab</span><span class="lz-d">Sửa <code>sendChatWithRetry</code>, luôn gọi <code>ack()</code> kèm khử trùng nguyên tử trong DB, và cài chiều ngược server → client có lưu dự phòng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">So 4 kho dedupe &amp; thanh toán</span><span class="lz-d">Sửa Redis <code>SET NX EX</code> và DB <code>UNIQUE</code> trên 2 worker, thấy vì sao SETNX sập ra 0 đ, và truyền <code>Idempotency-Key</code> sang cổng thanh toán.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Giữ thứ tự async &amp; cụm 2 worker</span><span class="lz-d">Xếp hàng Promise theo từng socket, cấp <code>seq</code> đơn điệu bằng Redis trên 2 worker và cài bộ đệm sắp lại có tự tải bù gap.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Hybrid HTTP, SSE &amp; bộ chọn</span><span class="lz-d">Cài <code>POST /api/messages</code> có <code>Idempotency-Key</code> + chuông Socket.IO, gộp tin theo <code>id</code>, SSE <code>Last-Event-ID</code> và ma trận chọn transport.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (<code>socket.io-client</code> 4.8.3 + <code>fetch</code>)</span><span class="lz-v">Sinh UUID v4 <code>messageId</code> / <code>Idempotency-Key</code> đúng 1 lần, chạy <code>timeout().emitWithAck()</code> có giới hạn thử lại, đệm tin lệch <code>seq</code> và gộp HTTP + socket theo <code>id</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Proxy gây lỗi &amp; Cửa HTTP/SSE (<code>node:net</code>, <code>node:http</code>)</span><span class="lz-v">Giả lập đứt TCP và hố đen im lặng trên cổng <code>19162</code>; phục vụ <code>POST /api/messages</code> và <code>GET /api/queue-stream</code> (SSE) trên cổng <code>19168</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Các Worker Socket.IO (<code>reliability-gateway.mjs</code>, cổng <code>19166–19167</code>)</span><span class="lz-v">Hai worker nối qua <code>@socket.io/redis-adapter</code> 8.3.0 có hàng đợi Promise theo socket, handler luôn gọi <code>ack()</code> và phát tin kèm <code>seq</code> toàn cụm.</span></div>
<div class="lz-layer"><span class="lz-k">Kho lưu &amp; Tác dụng phụ (<code>node:sqlite</code> + Redis 8.2.2 + Provider)</span><span class="lz-v">Bảng SQLite có <code>UNIQUE</code> &amp; giao dịch ACID, Redis tạm ở <code>19160</code>/<code>19165</code> (<code>SET NX EX</code>, <code>INCR</code>, pub/sub), và cổng thanh toán giả lập hỗ trợ <code>Idempotency-Key</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Học xong và làm trọn lab này, bạn làm được năm việc cốt lõi sau:</p>
<ul>
<li>Chứng minh bằng phép đo thật rằng <code>emit()</code> mặc định của Socket.IO là at-most-once bắn-rồi-quên cả khi đứt TCP lẫn hố đen mạng, và tự tay thấy vì sao <code>connectionStateRecovery</code> cứu được <code>30/30</code> tin trên <code>SessionAwareAdapter</code> (in-memory) nhưng thất bại (<code>recovered=false</code>) khi gắn <code>@socket.io/redis-adapter</code> cổ điển.</li>
<li>Cài đặt giao tin at-least-once chuẩn ở cả hai chiều: client → server bằng <code>socket.timeout().emitWithAck()</code> giữ 1 UUID v4 + retry có chặn &amp; backoff + khử trùng nguyên tử trên DB, và server → client bằng <code>io.to(...).timeout().emitWithAck()</code> kèm rơi về hàng đợi dự phòng khi tab treo hay user offline.</li>
<li>Đo song song bốn kho khử trùng trên cụm 2 worker chạy đồng thời (kiểm-rồi-ghi, <code>Map</code> từng worker, Redis <code>SET NX EX</code>, DB <code>UNIQUE</code>) và giải thích được vì sao thanh toán an toàn bắt buộc phải chuyển tiếp <code>messageId</code> làm <code>Idempotency-Key</code> qua mọi biên giới gây tác dụng phụ.</li>
<li>Giữ đúng thứ tự ở ba tầng: bên trong handler <code>async</code> trên 1 socket (hàng đợi Promise theo socket), giữa 2 worker qua Redis adapter (số thứ tự <code>seq</code> đơn điệu toàn cụm) và sau khoảng trống mất kết nối (reorder buffer ở client biết bỏ tin trùng và gọi refetch bù gap).</li>
<li>Xây dựng mẫu Hybrid chuẩn production (<code>POST /api/messages</code> kèm <code>Idempotency-Key</code> + chuông Socket.IO + gộp tin theo <code>id</code> ở client), phát SSE nối lại bằng <code>Last-Event-ID</code>, và chọn đúng transport theo quy tắc của Bài 6.1 và Bài 6.5.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ lab):</strong></p>
<ul>
<li>Nhiệm vụ 1: chạy <code>node chay/io-lab-6/khoi-dau/kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên bản in ra <code>0/4 nhiem vu PASS</code>, và bạn điền xong bảng 5 nguyên nhân + trả lời đúng 3 câu hỏi trước khi sửa mã.</li>
<li>Nhiệm vụ 2: chạy <code>chay/io-lab-6/khoi-dau/do-mat-tin.mjs</code> bạn hoàn thiện khớp từng dòng với <code>chay/io-lab-6/giai/task2-do-mat-tin.txt</code> (<code>diff -u</code> trả mã thoát <code>0</code>).</li>
<li>Nhiệm vụ 3–6: chạy <code>node chay/io-lab-6/khoi-dau/kiem-thu.mjs all</code> in đúng <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát mã <code>0</code>.</li>
<li>Toàn bộ server và Redis tạm chỉ mở cổng trong <code>19160–19168</code> (thuộc dải <code>19150–19199</code>), không cần Docker và tự đóng sạch khi kết thúc.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy học:</strong> Node.js 22+ (bản 22.13+ tích hợp sẵn <code>node:sqlite</code> không cần cờ; nếu máy bạn dùng bản 22.5–22.12 hãy thêm <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>) và <code>redis-server</code> cài sẵn trên PATH (không cần Docker hay cài PostgreSQL — SQLite chạy trong RAM qua <code>node:sqlite</code> còn Redis tự bật/tắt bằng <code>cong-cu/redis-tam.mjs</code>):</p>
<ul>
<li><strong>macOS:</strong> <code>brew install redis</code>.</li>
<li><strong>Ubuntu / Debian Linux:</strong> <code>sudo apt install redis-server</code>.</li>
<li><strong>Windows:</strong> cài Redis trong <strong>WSL2 (Ubuntu)</strong> bằng <code>sudo apt install redis-server</code> rồi chạy lab trong cửa sổ WSL2 (hoặc đặt biến <code>REDIS_URL=redis://127.0.0.1:6379</code> để nối vào Redis đang có sẵn).</li>
</ul>
<p>Không cần mở trình duyệt. Mọi output mong đợi bên dưới đều được đo thật trên máy soạn (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, <code>redis-server</code> 8.2.2). Mọi số đếm, mã HTTP và dòng PASS/FAIL đã được thiết kế xác định (lưu ý duy nhất: ở bước chẩn đoán mã khởi đầu mục <code>5b</code>, con số <code>diffPositions</code> có thể dao động quanh <code>16–20</code> tuỳ CPU, nhưng luôn <code>&gt; 0</code>; còn sau khi sửa ở Nhiệm vụ 5 thì bắt buộc phải là <code>0</code>).</p>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-6/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-6 (3 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-io-6 &amp;&amp; cd lab-io-6
mkdir -p chay/io-lab-6/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-6",
  "private": true,
  "type": "module",
  "dependencies": {
    "@socket.io/redis-adapter": "8.3.0",
    "redis": "4.7.1",
    "socket.io": "4.8.3",
    "socket.io-client": "4.8.3"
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

cat &gt; chay/io-lab-6/khoi-dau/do-mat-tin.mjs &lt;&lt;'EOF'
// do-mat-tin.mjs — Khung KHOI DAU cho Nhiem vu 2 (Bai 6.1: At-most-once &amp; connectionStateRecovery)
// Chay tu thu muc goc: node chay/io-lab-6/khoi-dau/do-mat-tin.mjs
// Chi dung cong 19160 (Redis tam), 19161 (Socket.IO server), 19162 (TCP proxy).

import net from 'node:net';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19160;
const SERVER_PORT = 19161;
const PROXY_PORT = 19162;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Watchdog an toan &lt;= 25 giay de tranh treo tien trinh
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-mat-tin.mjs vuot qua 25 giay');
  process.exit(1);
}, 25000);
watchdog.unref();

// Proxy TCP giua client (19162) va server (19161):
// - mode = 'pass': chuyen tiep moi byte
// - mode = 'blackhole': nuot im moi byte, KHONG dong ket noi (gia lap Wi-Fi chet / NAT quen)
// - cutAll(): huy moi ket noi TCP dang mo (gia lap mang dut dot ngot)
function createTcpProxy(listenPort, targetPort) {
  let mode = 'pass';
  const pairs = new Set();

  const proxy = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = [clientSock, serverSock];
    pairs.add(pair);

    clientSock.on('data', (chunk) =&gt; {
      if (mode === 'pass' &amp;&amp; !serverSock.destroyed) serverSock.write(chunk);
    });
    serverSock.on('data', (chunk) =&gt; {
      if (mode === 'pass' &amp;&amp; !clientSock.destroyed) clientSock.write(chunk);
    });

    const cleanup = () =&gt; {
      pairs.delete(pair);
      if (!clientSock.destroyed) clientSock.destroy();
      if (!serverSock.destroyed) serverSock.destroy();
    };
    clientSock.on('error', cleanup);
    serverSock.on('error', cleanup);
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });

  return {
    start: () =&gt; new Promise((res, rej) =&gt; {
      proxy.once('error', rej);
      proxy.listen(listenPort, '127.0.0.1', () =&gt; res());
    }),
    setMode: (nextMode) =&gt; { mode = nextMode; },
    cutAll: () =&gt; {
      for (const [a, b] of pairs) {
        a.destroy();
        b.destroy();
      }
      pairs.clear();
    },
    close: () =&gt; new Promise((res) =&gt; {
      for (const [a, b] of pairs) {
        a.destroy();
        b.destroy();
      }
      pairs.clear();
      proxy.close(() =&gt; res());
    }),
  };
}

function formatMissingRange(total, receivedIds) {
  const seen = new Set(receivedIds);
  const missing = [];
  for (let i = 1; i &lt;= total; i++) {
    if (!seen.has(i)) missing.push(i);
  }
  if (!missing.length) return 'none';
  if (missing.length &gt; 2 &amp;&amp; missing[missing.length - 1] - missing[0] === missing.length - 1) {
    return &#96;&#36;{missing[0]}..&#36;{missing[missing.length - 1]}&#96;;
  }
  return missing.join(',');
}

// TODO (Nhiem vu 2a &amp; 2b):
// Ham tro giup co san trong tep nay: sleep(ms), createTcpProxy() (voi start, setMode, cutAll, close),
// va formatMissingRange(total, receivedIds). Ban can viet them waitForCount(arr, target, timeoutMs = 4000)
// de cho mang received dat du so tin ky vong thay vi sleep mu.
//
// Hoan thien ham runScenario(name, opts) cho 4 kich ban:
// 1) 'cut'        : khong CSR, khong Redis adapter -&gt; sau khi nhan 10 tin, dat proxy.setMode('blackhole')
//                   roi goi proxy.cutAll() de dong ngay cac ket noi TCP va chan noi lai som, phat 11..18,
//                   mo lai proxy ('pass'), noi lai roi phat 19..30 (cho tong 22 tin).
// 2) 'blackhole'  : khong CSR, khong Redis adapter -&gt; sau khi nhan 10 tin, dat proxy.setMode('blackhole'),
//                   phat 11..20 (cach nhau 25ms) trong ho den, cho client disconnect ('ping timeout'),
//                   mo lai proxy ('pass') + cutAll(), noi lai roi phat 21..30 (cho tong 20 tin).
// 3) 'csr-memory' : bat connectionStateRecovery: { maxDisconnectionDuration: 60000 } voi in-memory adapter
//                   -&gt; giong 'cut', kiem tra recovered=true va cho nhan du 30/30 tin.
// 4) 'csr-redis'  : bat connectionStateRecovery + @socket.io/redis-adapter (Redis :19160)
//                   -&gt; giong 'cut', chung minh recovered=false va van mat 8 tin 11..18 (cho tong 22 tin).
async function runScenario(name, opts) {
  console.log(&#96;=== KICH BAN: &#36;{name} ===&#96;);
  console.log('TODO: chua cai dat runScenario() cho', opts);
}

async function main() {
  const redisProc = process.env.REDIS_URL
    ? { port: null, url: process.env.REDIS_URL, tat: async () =&gt; {} }
    : await batRedisTam(REDIS_PORT);
  const redisUrl = redisProc.url ?? &#96;redis://127.0.0.1:&#36;{redisProc.port}&#96;;

  try {
    await runScenario('cut', { fault: 'cut', csr: false, useRedis: false, redisUrl });
    await runScenario('blackhole', { fault: 'blackhole', csr: false, useRedis: false, redisUrl });
    await runScenario('csr-memory', { fault: 'cut', csr: true, useRedis: false, redisUrl });
    await runScenario('csr-redis', { fault: 'cut', csr: true, useRedis: true, redisUrl });
  } finally {
    await redisProc.tat();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-6/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Bo chan doan &amp; nghiem thu cho Lab 6 (LabFlow Live Desk — Sprint 6)
// Chay tu thu muc goc:
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs diagnose   (Nhiem vu 1)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 3          (Nhiem vu 3)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 4          (Nhiem vu 4)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 5          (Nhiem vu 5)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs 6          (Nhiem vu 6)
//   node chay/io-lab-6/khoi-dau/kiem-thu.mjs all        (Nghiem thu toan bo)
// KHONG sua tep nay.

import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  sendChatWithRetry,
  registerChatSendHandler,
  notifyUserWithAck,
  createOrderDedupeHandler,
  processPaymentSafe,
  attachOrderedIngress,
  publishOrderedMessage,
  createReorderBuffer,
  createHybridServer,
  mergeRealtimeAndHttpMessage,
  classifyAtMostOnce,
  chooseTransport,
} from './reliability-gateway.mjs';

const REDIS_PORT = 19165;
const PORT_A = 19166;
const PORT_B = 19167;
const PORT_HYBRID = 19168;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs vuot qua 25 giay');
  process.exit(1);
}, 25000);
watchdog.unref();

function createLabDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE chat_messages_naive (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT,
      text TEXT
    );
    CREATE TABLE chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT UNIQUE NOT NULL,
      text TEXT NOT NULL
    );
    CREATE TABLE orders_naive (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mode TEXT NOT NULL,
      message_id TEXT NOT NULL,
      amount INTEGER NOT NULL
    );
    CREATE TABLE orders_unique (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT UNIQUE NOT NULL,
      amount INTEGER NOT NULL
    );
    CREATE TABLE payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT UNIQUE NOT NULL,
      amount INTEGER NOT NULL,
      charge_id TEXT NOT NULL
    );
    CREATE TABLE hybrid_messages_naive (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idem_key TEXT,
      text TEXT NOT NULL
    );
    CREATE TABLE hybrid_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idem_key TEXT UNIQUE NOT NULL,
      text TEXT NOT NULL
    );
  &#96;);
  return db;
}

function createFakePaymentProvider() {
  let chargeCount = 0;
  let totalCharged = 0;
  const byIdemKey = new Map();

  return {
    async charge({ idempotencyKey, amount }) {
      if (idempotencyKey &amp;&amp; byIdemKey.has(idempotencyKey)) {
        return { ...byIdemKey.get(idempotencyKey), replayed: true };
      }
      chargeCount++;
      totalCharged += amount;
      const rec = { chargeId: &#96;chg_&#36;{chargeCount}&#96;, amount, replayed: false };
      if (idempotencyKey) byIdemKey.set(idempotencyKey, rec);
      return rec;
    },
    stats() {
      return { chargeCount, totalCharged };
    },
  };
}

async function connectWs(port) {
  const client = connectClient(&#96;http://127.0.0.1:&#36;{port}&#96;, {
    transports: ['websocket'],
    forceNew: true,
    reconnection: false,
  });
  await new Promise((res, rej) =&gt; {
    client.once('connect', res);
    client.once('connect_error', rej);
  });
  return client;
}

// ============================================================================
// SUITE 3 (Bai 6.2): Ack + timeout + retry + dedupe + server-to-client ack
// ============================================================================
async function testTask3() {
  console.log('=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===');
  const db = createLabDb();
  const io = new Server(PORT_A);
  const issues = [];

  io.on('connection', (sk) =&gt; {
    const role = sk.handshake.auth?.role;
    if (role === 'sender-urgent') {
      registerChatSendHandler(sk, db, { dropFirstAck: false });
    } else if (role === 'sender-drop-ack') {
      registerChatSendHandler(sk, db, { dropFirstAck: true });
    } else if (role === 'sender-dead') {
      sk.on('chat:send', () =&gt; {
        // co tinh khong ack de kiem thu gioi han retry + backoff
      });
    } else if (role === 'tab-online') {
      sk.join('user:42');
    } else if (role === 'tab-silent') {
      sk.join('user:99');
    }
  });

  const cUrgent = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'sender-urgent' },
  });
  const cDrop = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'sender-drop-ack' },
  });
  const cDead = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'sender-dead' },
  });
  const tab1 = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'tab-online' },
  });
  const tab2 = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'tab-online' },
  });
  const tabSilent = connectClient(&#96;http://127.0.0.1:&#36;{PORT_A}&#96;, {
    transports: ['websocket'], forceNew: true, reconnection: false, auth: { role: 'tab-silent' },
  });

  tab1.on('notification:new', (_p, ack) =&gt; { if (typeof ack === 'function') ack({ tab: 'A', ok: true }); });
  tab2.on('notification:new', (_p, ack) =&gt; { if (typeof ack === 'function') ack({ tab: 'B', ok: true }); });
  tabSilent.on('notification:new', () =&gt; { /* khong ack de mo phong tab treo */ });

  await Promise.all([cUrgent, cDrop, cDead, tab1, tab2, tabSilent].map(
    (c) =&gt; new Promise((res) =&gt; c.once('connect', res)),
  ));
  await sleep(40);

  // 3a: tin khan (urgent: true) PHAI duoc server ack, khong timeout
  let urgentOk = false;
  let urgentErr = 'none';
  try {
    const res = await sendChatWithRetry(cUrgent, { text: 'May do oscilloscope bi dut day', urgent: true }, {
      timeoutMs: 250, maxAttempts: 2, baseDelayMs: 40,
    });
    urgentOk = res?.ok === true &amp;&amp; typeof res.id === 'number';
  } catch (err) {
    urgentErr = err.message;
  }
  console.log(&#96;3a urgent-ack: ok=&#36;{urgentOk} | err=&#36;{urgentErr}&#96;);
  if (!urgentOk) issues.push('3a: server quen ack() cho tin urgent');

  // 3b: ack lan 1 bi mat -&gt; client retry dung CUNG messageId -&gt; DB chi 1 dong, lan 2 duplicate=true
  const attemptIds = [];
  let retryRes = null;
  let retryErr = 'none';
  try {
    retryRes = await sendChatWithRetry(cDrop, { text: 'Xin muon kit ESP32-S3' }, {
      timeoutMs: 200,
      maxAttempts: 3,
      baseDelayMs: 50,
      onAttempt: (_n, id) =&gt; attemptIds.push(id),
    });
  } catch (err) {
    retryErr = err.message;
  }
  const sameIdAcrossRetries = attemptIds.length &gt;= 2 &amp;&amp; new Set(attemptIds).size === 1;
  const rowsFixed = db.prepare('SELECT count(*) AS n FROM chat_messages WHERE text = ?').get('Xin muon kit ESP32-S3').n;
  const rowsNaive = db.prepare('SELECT count(*) AS n FROM chat_messages_naive WHERE text = ?').get('Xin muon kit ESP32-S3').n;
  const totalRows = rowsFixed + rowsNaive;
  console.log(
    &#96;3b retry-dedupe: attempts=&#36;{attemptIds.length} | sameMessageId=&#36;{sameIdAcrossRetries} | duplicate=&#36;{retryRes?.duplicate ?? 'err'} | dbRows=&#36;{totalRows} | err=&#36;{retryErr}&#96;,
  );
  if (!sameIdAcrossRetries || retryRes?.duplicate !== true || rowsFixed !== 1 || rowsNaive !== 0) {
    issues.push('3b: retry khong giu cung messageId hoac DB ghi trung / chua dung bang UNIQUE');
  }

  // 3c: server chet im lang -&gt; vong retry dung dung 3 lan va nem loi (khong lap vo han)
  const deadAttempts = [];
  let deadThrew = false;
  try {
    await sendChatWithRetry(cDead, { text: 'Ping server chet' }, {
      timeoutMs: 120,
      maxAttempts: 3,
      baseDelayMs: 30,
      onAttempt: (n) =&gt; deadAttempts.push(n),
    });
  } catch {
    deadThrew = true;
  }
  console.log(&#96;3c bounded-retry: attempts=&#36;{deadAttempts.join(',')} | threw=&#36;{deadThrew}&#96;);
  if (deadAttempts.length !== 3 || !deadThrew) {
    issues.push('3c: vong retry khong chay dung 3 lan hoac khong bao loi khi het luot');
  }

  // 3d: server-to-client ack cho 2 tab (user:42), 1 tab treo (user:99), va user offline (user:404)
  const savedOffline = [];
  const onUndelivered = async (uid, p) =&gt; { savedOffline.push(&#96;&#36;{uid}:&#36;{p.id}&#96;); };
  const rOnline = await notifyUserWithAck(io, '42', { id: 'n1', text: 'Den luot nhan thiet bi' }, { timeoutMs: 200, onUndelivered });
  const rSilent = await notifyUserWithAck(io, '99', { id: 'n2', text: 'Nhac tra oscilloscope' }, { timeoutMs: 180, onUndelivered });
  const rOffline = await notifyUserWithAck(io, '404', { id: 'n3', text: 'Xac nhan dat phong' }, { timeoutMs: 180, onUndelivered });

  console.log(
    &#96;3d server-to-client-ack: online(delivered=&#36;{rOnline.delivered},acks=&#36;{rOnline.ackCount}) | silent(delivered=&#36;{rSilent.delivered},fallback=&#36;{rSilent.fallbackSaved}) | offline(delivered=&#36;{rOffline.delivered},fallback=&#36;{rOffline.fallbackSaved}) | saved=[&#36;{savedOffline.join(',')}]&#96;,
  );
  if (!rOnline.delivered || rOnline.ackCount !== 2 || rSilent.delivered || !rSilent.fallbackSaved || rOffline.delivered || !rOffline.fallbackSaved || savedOffline.length !== 2) {
    issues.push('3d: server-to-client ack chua doi du 2 tab hoac khong goi onUndelivered khi timeout/offline');
  }

  for (const c of [cUrgent, cDrop, cDead, tab1, tab2, tabSilent]) c.disconnect();
  await new Promise((res) =&gt; io.close(() =&gt; res()));
  db.close();

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 3: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

// ============================================================================
// SUITE 4 (Bai 6.3): So 4 kho dedupe tren 2 worker &amp; Payment an toan khi sap
// ============================================================================
async function testTask4(redisUrl) {
  console.log('=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===');
  const db = createLabDb();
  const redis = createClient({ url: redisUrl });
  redis.on('error', () =&gt; {});
  await redis.connect();
  const issues = [];

  const ORDER_COUNT = 20;
  const results = {};

  for (const mode of ['check-then-insert', 'map', 'setnx', 'unique']) {
    const w1 = new Server(PORT_A);
    const w2 = new Server(PORT_B);
    const h1 = createOrderDedupeHandler(mode, { db, redis, ioDelayMs: 20 });
    const h2 = createOrderDedupeHandler(mode, { db, redis, ioDelayMs: 20 });
    w1.on('connection', (sk) =&gt; sk.on('order:create', async (d, ack) =&gt; ack(await h1(d))));
    w2.on('connection', (sk) =&gt; sk.on('order:create', async (d, ack) =&gt; ack(await h2(d))));

    const [c1, c2] = await Promise.all([connectWs(PORT_A), connectWs(PORT_B)]);

    // Gui 20 don, moi don gui CUNG LUC 2 ban giong messageId toi Worker 1 va Worker 2
    await Promise.all(
      Array.from({ length: ORDER_COUNT }, async (_, i) =&gt; {
        const d = { messageId: randomUUID(), amount: 50000 + i * 1000 };
        await Promise.all([
          c1.timeout(2000).emitWithAck('order:create', d),
          c2.timeout(2000).emitWithAck('order:create', d),
        ]);
      }),
    );

    const rowStats = mode === 'unique'
      ? (() =&gt; {
          const u = db.prepare('SELECT count(*) AS n, count(DISTINCT message_id) AS k FROM orders_unique').get();
          const n = db.prepare('SELECT count(*) AS n, count(DISTINCT message_id) AS k FROM orders_naive WHERE mode = ?').get('unique');
          return { rows: u.n + n.n, uniqueIds: u.k + n.k, fromUniqueTable: u.n };
        })()
      : (() =&gt; {
          const r = db.prepare('SELECT count(*) AS n, count(DISTINCT message_id) AS k FROM orders_naive WHERE mode = ?').get(mode);
          return { rows: r.n, uniqueIds: r.k, fromUniqueTable: 0 };
        })();

    const dupCount = rowStats.rows - rowStats.uniqueIds;
    results[mode] = { ...rowStats, dupCount };
    console.log(
      &#96;4a dedupe[&#36;{mode.padEnd(17)}]: &#36;{ORDER_COUNT} don x 2 worker dong thoi =&gt; &#36;{rowStats.rows} dong | trung=&#36;{dupCount}&#96;,
    );

    c1.disconnect();
    c2.disconnect();
    await Promise.all([
      new Promise((res) =&gt; w1.close(() =&gt; res())),
      new Promise((res) =&gt; w2.close(() =&gt; res())),
    ]);
  }

  if (results.setnx.rows !== ORDER_COUNT || results.setnx.dupCount !== 0) {
    issues.push(&#96;4a: setnx phai con &#36;{ORDER_COUNT} dong va 0 trung (dang &#36;{results.setnx.rows} dong, &#36;{results.setnx.dupCount} trung)&#96;);
  }
  if (results.unique.fromUniqueTable !== ORDER_COUNT || results.unique.rows !== ORDER_COUNT || results.unique.dupCount !== 0) {
    issues.push(&#96;4a: unique phai ghi vao bang orders_unique (&#36;{ORDER_COUNT} dong, 0 trung)&#96;);
  }

  // 4b: doi chung vi sao Redis SET NX truoc khi tru tien mat thanh toan khi sap (Bai 6.3)
  const setnxProvider = createFakePaymentProvider();
  const setnxMsgId = randomUUID();
  const runNaiveSetnxPay = async (crashAfterSetnx) =&gt; {
    const acquired = await redis.set(&#96;pay-setnx:&#36;{setnxMsgId}&#96;, '1', { NX: true, EX: 3600 });
    if (!acquired) return { ok: true, duplicate: true };
    if (crashAfterSetnx) throw new Error('CRASH_AFTER_SETNX');
    return setnxProvider.charge({ idempotencyKey: setnxMsgId, amount: 100000 });
  };
  await runNaiveSetnxPay(true).catch(() =&gt; {});
  const setnxRetry = await runNaiveSetnxPay(false);
  const setnxStats = setnxProvider.stats();
  console.log(
    &#96;4b setnx-crash-demo: retryDuplicate=&#36;{setnxRetry.duplicate} | providerCharges=&#36;{setnxStats.chargeCount} | totalCharged=&#36;{setnxStats.totalCharged}&#96;,
  );

  // 4c: mo phong server sap sau tru tien, truoc COMMIT -&gt; phai chuyen messageId lam Idempotency-Key
  const provider = createFakePaymentProvider();
  const payMsgId = randomUUID();
  let crashCaught = false;
  try {
    await processPaymentSafe({ messageId: payMsgId, amount: 100000 }, {
      db, provider, crashBeforeCommit: true,
    });
  } catch (err) {
    crashCaught = err.message === 'CRASH_BEFORE_COMMIT';
  }
  // Client thu lai cung messageId sau khi server len lai
  const retryPay = await processPaymentSafe({ messageId: payMsgId, amount: 100000 }, {
    db, provider, crashBeforeCommit: false,
  });
  // Client thu lai them lan 3 (da commit roi -&gt; phai tra duplicate: true)
  const thirdPay = await processPaymentSafe({ messageId: payMsgId, amount: 100000 }, {
    db, provider, crashBeforeCommit: false,
  });

  const payRows = db.prepare('SELECT count(*) AS n FROM payments WHERE message_id = ?').get(payMsgId).n;
  const provStats = provider.stats();
  console.log(
    &#96;4c payment-crash-safe: crashCaught=&#36;{crashCaught} | dbRows=&#36;{payRows} | providerCharges=&#36;{provStats.chargeCount} | totalCharged=&#36;{provStats.totalCharged} | thirdDuplicate=&#36;{thirdPay.duplicate}&#96;,
  );
  if (!crashCaught || payRows !== 1 || provStats.chargeCount !== 1 || provStats.totalCharged !== 100000 || retryPay.ok !== true || thirdPay.duplicate !== true) {
    issues.push('4c: thanh toan sau sap truoc COMMIT khong dat dung 1 dong DB + 1 lan tru tien (100000 d)');
  }

  await redis.quit();
  db.close();

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 4: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

// ============================================================================
// SUITE 5 (Bai 6.4): Thu tu handler async, 2 worker Redis adapter &amp; gap refetch
// ============================================================================
async function testTask5(redisUrl) {
  console.log('=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===');
  const issues = [];

  // 5a: 1 socket, 12 tin gui lien tiep vao handler async co do tre nguoc (tin dau cham, tin sau nhanh)
  const ioSingle = new Server(PORT_A);
  const persistedOrder = [];
  ioSingle.on('connection', (sk) =&gt; {
    attachOrderedIngress(sk, async (item) =&gt; {
      // Do tre co dinh theo clientSeq (tin 1 cham 36ms, tin 12 nhanh 3ms) -&gt; luon dao neu khong xep hang!
      const delay = (13 - item.clientSeq) * 3;
      await sleep(delay);
      persistedOrder.push(item.clientSeq);
    });
  });

  const cSingle = await connectWs(PORT_A);
  const ackPromises = [];
  for (let i = 1; i &lt;= 12; i++) {
    ackPromises.push(cSingle.timeout(2000).emitWithAck('log:append', { clientSeq: i }));
  }
  await Promise.all(ackPromises);
  let inversions = 0;
  for (let i = 1; i &lt; persistedOrder.length; i++) {
    if (persistedOrder[i] &lt; persistedOrder[i - 1]) inversions++;
  }
  console.log(&#96;5a async-handler-order: persisted=[&#36;{persistedOrder.join(',')}] | inversions=&#36;{inversions}&#96;);
  if (persistedOrder.length !== 12 || inversions !== 0) {
    issues.push(&#96;5a: handler async dao thu tu (&#36;{inversions} lan dao) — can xep hang Promise theo socket&#96;);
  }
  cSingle.disconnect();
  await new Promise((res) =&gt; ioSingle.close(() =&gt; res()));

  // 5b: 2 worker + Redis adapter -&gt; An (W1) va Binh (W2) phai hien DUNG CUNG thu tu 1..20
  const openClusterWorker = async (port) =&gt; {
    const pub = createClient({ url: redisUrl });
    const sub = pub.duplicate();
    pub.on('error', () =&gt; {});
    sub.on('error', () =&gt; {});
    await Promise.all([pub.connect(), sub.connect()]);
    const io = new Server(port, { adapter: createAdapter(pub, sub) });
    io.on('connection', (sk) =&gt; sk.join('lab:A201'));
    return { io, pub, sub };
  };

  const seqRedis = createClient({ url: redisUrl });
  seqRedis.on('error', () =&gt; {});
  await seqRedis.connect();
  await seqRedis.del('seq:lab:A201');
  const history = new Map();
  const seqStore = {
    async nextSeq(room) {
      return Number(await seqRedis.incr(&#96;seq:&#36;{room}&#96;));
    },
    async save(room, msg) {
      if (!history.has(room)) history.set(room, []);
      history.get(room).push(msg);
    },
    getRange(room, fromSeq, toSeq) {
      return (history.get(room) ?? []).filter((m) =&gt; m.seq &gt;= fromSeq &amp;&amp; m.seq &lt;= toSeq);
    },
  };

  const w1 = await openClusterWorker(PORT_A);
  const w2 = await openClusterWorker(PORT_B);
  const [an, binh] = await Promise.all([connectWs(PORT_A), connectWs(PORT_B)]);
  await sleep(80);

  const anView = [];
  const binhView = [];
  const anBuf = createReorderBuffer({ onDeliver: (m) =&gt; anView.push(m.label) });
  const binhBuf = createReorderBuffer({ onDeliver: (m) =&gt; binhView.push(m.label) });
  an.on('room:msg', (m) =&gt; anBuf.push(m));
  binh.on('room:msg', (m) =&gt; binhBuf.push(m));

  // 10 luot: moi luot W1 phat Ak va W2 phat Bk CUNG LUC
  for (let k = 1; k &lt;= 10; k++) {
    await Promise.all([
      publishOrderedMessage(w1.io, 'lab:A201', &#96;A&#36;{k}&#96;, seqStore),
      publishOrderedMessage(w2.io, 'lab:A201', &#96;B&#36;{k}&#96;, seqStore),
    ]);
  }
  const deadline = Date.now() + 2000;
  while ((anView.length &lt; 20 || binhView.length &lt; 20) &amp;&amp; Date.now() &lt; deadline) {
    await sleep(20);
  }

  let diffPositions = 0;
  for (let i = 0; i &lt; 20; i++) {
    if (anView[i] !== binhView[i]) diffPositions++;
  }
  const anStats = anBuf.stats();
  const binhStats = binhBuf.stats();
  console.log(
    &#96;5b two-worker-order: anCount=&#36;{anView.length} | binhCount=&#36;{binhView.length} | diffPositions=&#36;{diffPositions} | lastSeq=&#36;{anStats.lastSeenSeq}/&#36;{binhStats.lastSeenSeq}&#96;,
  );
  if (anView.length !== 20 || binhView.length !== 20 || diffPositions !== 0 || anStats.lastSeenSeq !== 20 || binhStats.lastSeenSeq !== 20) {
    issues.push(&#96;5b: An va Binh thay thu tu khac nhau (&#36;{diffPositions} vi tri lech) hoac thieu seq&#96;);
  }

  an.disconnect();
  binh.disconnect();
  await Promise.all([
    new Promise((res) =&gt; w1.io.close(() =&gt; res())),
    new Promise((res) =&gt; w2.io.close(() =&gt; res())),
  ]);
  await Promise.all([w1.sub.quit(), w1.pub.quit(), w2.sub.quit(), w2.pub.quit(), seqRedis.quit()]);

  // 5c: Reorder buffer + bo tin trung + gap detection &gt; maxGap -&gt; trigger refetch
  const delivered = [];
  const gapStore = Array.from({ length: 12 }, (_, i) =&gt; ({ seq: i + 1, label: &#96;M&#36;{i + 1}&#96; }));
  const buf = createReorderBuffer({
    maxGap: 3,
    onDeliver: (m) =&gt; delivered.push(m.seq),
    onGapRefetch: async (fromSeq, toSeq) =&gt; gapStore.filter((m) =&gt; m.seq &gt;= fromSeq &amp;&amp; m.seq &lt;= toSeq),
  });

  // Den 1, 2, trung 2, den som 4 roi 3 (khong can refetch), nhay vot len 9 (gap 9-4=5 &gt; maxGap=3 -&gt; refetch 5..8), roi 10
  buf.push({ seq: 1, label: 'M1' });
  buf.push({ seq: 2, label: 'M2' });
  buf.push({ seq: 2, label: 'M2-dup' });
  buf.push({ seq: 4, label: 'M4' });
  buf.push({ seq: 3, label: 'M3' });
  buf.push({ seq: 9, label: 'M9' });
  await sleep(40);
  buf.push({ seq: 10, label: 'M10' });

  const bStats = buf.stats();
  const expected = '1,2,3,4,5,6,7,8,9,10';
  console.log(
    &#96;5c reorder-gap-refetch: delivered=[&#36;{delivered.join(',')}] | refetchCalls=&#36;{bStats.refetchCalls} | pending=&#36;{bStats.pendingBufferSize}&#96;,
  );
  if (delivered.join(',') !== expected || bStats.refetchCalls !== 1 || bStats.pendingBufferSize !== 0) {
    issues.push(&#96;5c: reorder buffer / gap refetch sai (delivered=[&#36;{delivered.join(',')}], refetchCalls=&#36;{bStats.refetchCalls})&#96;);
  }

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 5: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

// ============================================================================
// SUITE 6 (Bai 6.5 &amp; 6.1): Hybrid HTTP + Socket.IO, SSE &amp; Bo chon transport
// ============================================================================
async function testTask6() {
  console.log('=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===');
  const db = createLabDb();
  const { httpServer, io } = createHybridServer(db);
  const issues = [];

  await new Promise((res) =&gt; httpServer.listen(PORT_HYBRID, '127.0.0.1', res));
  const listener = await connectWs(PORT_HYBRID);
  const bellEvents = [];
  listener.on('message:new', (msg) =&gt; bellEvents.push(msg));
  await sleep(40);

  // 6a: POST /api/messages thieu Idempotency-Key -&gt; 400; gui 2 lan cung khoa -&gt; 201 roi 200 duplicate=true, chuong chi reo 1 lan
  const resNoKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/messages&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Khong co khoa' }),
  });

  const idemKey = randomUUID();
  const res1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/messages&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'Idempotency-Key': idemKey },
    body: JSON.stringify({ text: 'Da ban giao kit STM32' }),
  });
  const body1 = await res1.json();

  const res2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/messages&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'Idempotency-Key': idemKey },
    body: JSON.stringify({ text: 'Da ban giao kit STM32' }),
  });
  const body2 = await res2.json();
  await sleep(60);

  const dbCount = db.prepare('SELECT count(*) AS n FROM hybrid_messages').get().n;
  console.log(
    &#96;6a hybrid-post: noKeyStatus=&#36;{resNoKey.status} | first=&#36;{res1.status}(id=&#36;{body1.id}) | retry=&#36;{res2.status}(id=&#36;{body2.id},dup=&#36;{body2.duplicate ?? false}) | bellEvents=&#36;{bellEvents.length} | dbRows=&#36;{dbCount}&#96;,
  );
  if (resNoKey.status !== 400 || res1.status !== 201 || res2.status !== 200 || body2.duplicate !== true || body1.id !== body2.id || bellEvents.length !== 1 || dbCount !== 1) {
    issues.push('6a: POST /api/messages chua bat buoc Idempotency-Key hoac retry ghi trung / rung chuong 2 lan');
  }

  // 6b: Client gop tin khi socket 'message:new' toi truoc HTTP 201
  let uiList = [{ id: 1, text: 'Tin cu' }];
  uiList = mergeRealtimeAndHttpMessage(uiList, { id: 3, text: 'Tin 3 den truoc qua socket' });
  uiList = mergeRealtimeAndHttpMessage(uiList, { id: 2, text: 'Tin 2 tu HTTP' });
  uiList = mergeRealtimeAndHttpMessage(uiList, { id: 3, text: 'Tin 3 tu HTTP 201' });
  const mergedIds = uiList.map((m) =&gt; m.id).join(',');
  console.log(&#96;6b client-merge: ids=[&#36;{mergedIds}] | count=&#36;{uiList.length}&#96;);
  if (mergedIds !== '1,2,3' || uiList.length !== 3) {
    issues.push(&#96;6b: mergeRealtimeAndHttpMessage con trung hoac chua sap theo id (ids=[&#36;{mergedIds}])&#96;);
  }

  // 6c: SSE GET /api/queue-stream + noi lai voi Last-Event-ID: 3
  const sseFull = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/queue-stream&#96;);
  const sseFullText = await sseFull.text();
  const sseResume = await fetch(&#96;http://127.0.0.1:&#36;{PORT_HYBRID}/api/queue-stream&#96;, {
    headers: { 'Last-Event-ID': '3' },
  });
  const sseResumeText = await sseResume.text();
  const fullIds = [...sseFullText.matchAll(/^id:&#92;s*(&#92;d+)/gm)].map((m) =&gt; m[1]).join(',');
  const resumeIds = [...sseResumeText.matchAll(/^id:&#92;s*(&#92;d+)/gm)].map((m) =&gt; m[1]).join(',');
  const isEventStream = (sseFull.headers.get('content-type') ?? '').includes('text/event-stream');
  console.log(
    &#96;6c sse-resume: status=&#36;{sseFull.status} | eventStream=&#36;{isEventStream} | fullIds=[&#36;{fullIds}] | resumeAfter3=[&#36;{resumeIds}]&#96;,
  );
  if (sseFull.status !== 200 || !isEventStream || fullIds !== '1,2,3,4,5' || resumeIds !== '4,5') {
    issues.push('6c: SSE /api/queue-stream sai content-type hoac khong tiep tuc tu Last-Event-ID + 1');
  }

  // 6d: Phan loai at-most-once (Bai 6.1) + Bo chon transport 3 tieu chi (Bai 6.5)
  const amoCases = [
    ['presence', 'at-most-once-ok'],
    ['typing', 'at-most-once-ok'],
    ['chart-tick', 'at-most-once-ok'],
    ['chat', 'need-strong-delivery'],
    ['payment', 'need-strong-delivery'],
    ['order-status', 'need-strong-delivery'],
  ];
  const amoPass = amoCases.filter(([f, exp]) =&gt; classifyAtMostOnce(f) === exp).length;

  const transportCases = [
    [{ needsServerPush: false, needsLowLatency: true, needsStrongDelivery: false }, 'http'], // search / profile update
    [{ needsServerPush: false, needsLowLatency: true, needsStrongDelivery: true }, 'http'], // payment checkout
    [{ isFileUpload: true, needsServerPush: false, needsLowLatency: false, needsStrongDelivery: true }, 'http'], // file upload
    [{ needsServerPush: true, needsLowLatency: true, needsStrongDelivery: false }, 'socket-no-ack'], // typing
    [{ needsServerPush: true, needsLowLatency: false, needsStrongDelivery: false, oneWayOnly: true }, 'sse'], // queue feed 1 chieu
    [{ needsServerPush: true, needsLowLatency: false, needsStrongDelivery: true }, 'hybrid'], // order status update
    [{ needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true, preferHttpReliability: true }, 'hybrid'], // chat kieu cuongthai.com
    [{ needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true }, 'socket-with-ack'], // chat qua socket + ack
  ];
  const transportPass = transportCases.filter(([spec, exp]) =&gt; chooseTransport(spec) === exp).length;
  console.log(&#96;6d decision-matrix: atMostOnce=&#36;{amoPass}/&#36;{amoCases.length} | chooseTransport=&#36;{transportPass}/&#36;{transportCases.length}&#96;);
  if (amoPass !== amoCases.length || transportPass !== transportCases.length) {
    issues.push(&#96;6d: phan loai at-most-once (&#36;{amoPass}/&#36;{amoCases.length}) hoac chooseTransport (&#36;{transportPass}/&#36;{transportCases.length}) chua du&#96;);
  }

  listener.disconnect();
  await new Promise((res) =&gt; io.close(() =&gt; res()));
  await new Promise((res) =&gt; httpServer.close(() =&gt; res()));
  db.close();

  const pass = issues.length === 0;
  console.log(&#96;KQ Nhiem vu 6: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{issues.length} van de)&#96;);
  for (const i of issues) console.log(&#96;  - &#36;{i}&#96;);
  return pass;
}

async function main() {
  const arg = process.argv[2] ?? 'all';
  const needsRedis = ['diagnose', 'all', '4', '5'].includes(arg);
  let redisProc = null;
  let redisUrl = process.env.REDIS_URL ?? '';

  if (needsRedis &amp;&amp; !redisUrl) {
    redisProc = await batRedisTam(REDIS_PORT);
    redisUrl = &#96;redis://127.0.0.1:&#36;{redisProc.port}&#96;;
  }

  try {
    if (arg === '3') {
      const ok = await testTask3();
      process.exit(ok ? 0 : 1);
    }
    if (arg === '4') {
      const ok = await testTask4(redisUrl);
      process.exit(ok ? 0 : 1);
    }
    if (arg === '5') {
      const ok = await testTask5(redisUrl);
      process.exit(ok ? 0 : 1);
    }
    if (arg === '6') {
      const ok = await testTask6();
      process.exit(ok ? 0 : 1);
    }

    const r3 = await testTask3();
    const r4 = await testTask4(redisUrl);
    const r5 = await testTask5(redisUrl);
    const r6 = await testTask6();
    const passed = [r3, r4, r5, r6].filter(Boolean).length;
    const label = arg === 'diagnose' ? 'TONG KET CHAN DOAN' : 'TONG KET NGHIEM THU';
    console.log(&#96;=== &#36;{label}: &#36;{passed}/4 nhiem vu PASS ===&#96;);
    if (arg === 'diagnose') {
      process.exit(0);
    }
    process.exit(passed === 4 ? 0 : 1);
  } finally {
    if (redisProc) await redisProc.tat();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-6/khoi-dau/reliability-gateway.mjs &lt;&lt;'EOF'
// reliability-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 6)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIEM VU 3 (Bai 6.2): At-least-once bang ack + timeout + retry + nguoc chieu
// ============================================================================

export async function sendChatWithRetry(socket, payload, opts = {}) {
  const {
    timeoutMs = 300,
    maxAttempts = 3,
    baseDelayMs = 80,
    onAttempt = () =&gt; {},
  } = opts;

  // TODO (Nhiem vu 3a):
  // Ma khoi dau mac 3 loi kinh dien cua Bai 6.2:
  // 1) Sinh messageId moi BEN TRONG vong thu lai -&gt; moi lan retry tao mot tin trung moi!
  // 2) Khong gan .timeout(timeoutMs) truoc emitWithAck -&gt; neu server quen ack(), client treo vo han.
  //    (De tranh treo kiem-thu.mjs, ma hong tam chan o 1 lan thu khong retry.)
  // 3) Khong co vong thu lai co gioi han (maxAttempts) + backoff (attempt * baseDelayMs).
  //
  // Can sua:
  // - Tao const messageId = payload.messageId ?? randomUUID() MOT LAN truoc vong for
  //   (giu lai payload.messageId neu ben goi da truyen san khi thu lai o tang tren, chi sinh UUID moi neu chua co).
  // - Lap attempt = 1..maxAttempts: goi onAttempt(attempt, messageId),
  //   roi await socket.timeout(timeoutMs).emitWithAck('chat:send', { ...payload, messageId }).
  // - Neu thanh cong -&gt; tra { ...res, messageId, attempts: attempt }.
  // - Neu loi va attempt &lt; maxAttempts -&gt; await sleep(attempt * baseDelayMs) roi thu lai.
  // - Het maxAttempts -&gt; nem Error ro rang.
  const messageId = randomUUID();
  onAttempt(1, messageId);
  const res = await socket.timeout(timeoutMs).emitWithAck('chat:send', {
    ...payload,
    messageId,
  });
  return { ...res, messageId, attempts: 1 };
}

export function registerChatSendHandler(socket, db, opts = {}) {
  const {
    dbDelayMs = 0,
    dropFirstAck = false,
  } = opts;
  let handledCount = 0;

  // TODO (Nhiem vu 3b):
  // Ma khoi dau mac 2 loi:
  // 1) Neu data.urgent === true, handler ghi DB xong nhung QUEN goi ack(...) -&gt; client dinh timeout!
  // 2) Khi client retry vi ack cham/mat, handler ghi thang vao bang chat_messages ma KHONG
  //    khu trung theo message_id (hoac chi SELECT-roi-INSERT), gay trung tin.
  //
  // Can sua:
  // - Xu ly atomic voi bang chat_messages(message_id TEXT UNIQUE):
  //   INSERT INTO chat_messages (message_id, text) VALUES (?, ?) ON CONFLICT(message_id) DO NOTHING
  //   Neu changes === 0 -&gt; lay dong cu va tra ack({ ok: true, id: existing.id, duplicate: true }).
  //   Neu changes &gt; 0 -&gt; lay id moi va tra ack({ ok: true, id: insertedId, duplicate: false }).
  // - Truong hop dropFirstAck === true chi dung cho kiem thu mo phong ack bi mat tren mang o lan 1:
  //   van ghi DB thanh cong nhung co tinh khong goi ack o lan dau (handledCount === 1),
  //   de lan 2 client retry chung minh dedupe tra duplicate: true va DB chi co 1 dong.
  // - Moi nhanh hop le khac (ke ca data.urgent === true) BAT BUOC phai goi ack(...).
  socket.on('chat:send', async (data, ack) =&gt; {
    handledCount++;
    if (dbDelayMs &gt; 0) await sleep(dbDelayMs);

    const stmt = db.prepare('INSERT INTO chat_messages_naive (message_id, text) VALUES (?, ?)');
    const info = stmt.run(data.messageId, data.text);

    if (dropFirstAck &amp;&amp; handledCount === 1) {
      return; // mo phong ack mat tren duong ve (giu nguyen de kiem thu retry)
    }
    if (data.urgent) {
      return; // BUG: quen goi ack() cho tin khan!
    }
    if (typeof ack === 'function') {
      ack({ ok: true, id: Number(info.lastInsertRowid), duplicate: false });
    }
  });
}

export async function notifyUserWithAck(io, userId, payload, opts = {}) {
  const {
    timeoutMs = 250,
    onUndelivered = async () =&gt; {},
  } = opts;

  // TODO (Nhiem vu 3c):
  // Ma khoi dau dung fire-and-forget io.to(...).emit(...), khong doi client ack,
  // khong biet co bao nhieu tab da nhan va khong goi onUndelivered khi timeout / user offline.
  //
  // Can sua:
  // - Dung: const responses = await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload);
  // - Neu responses.length &gt; 0 -&gt; tra { delivered: true, ackCount: responses.length, responses, fallbackSaved: false }.
  // - Neu responses.length === 0 (khong co tab nao online) hoac emitWithAck nem loi timeout:
  //   goi await onUndelivered(userId, payload) va tra { delivered: false, ackCount: 0, responses: [], fallbackSaved: true }.
  io.to(&#96;user:&#36;{userId}&#96;).emit('notification:new', payload);
  return { delivered: true, ackCount: 0, responses: [], fallbackSaved: false };
}

// ============================================================================
// NHIEM VU 4 (Bai 6.3): Exactly-once voi Dedupe Layer &amp; Payment an toan khi sap
// ============================================================================

export function createOrderDedupeHandler(mode, deps) {
  const { db, redis, ioDelayMs = 15 } = deps;
  const localSeen = new Map(); // rieng cho tung worker!

  return async function handleOrder(data) {
    const { messageId, amount } = data;

    // Giu nguyen 'check-then-insert' va 'map' de so sanh 4 kho trong kiem-thu.mjs:
    if (mode === 'check-then-insert') {
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('check-then-insert', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('check-then-insert', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'map') {
      if (localSeen.has(messageId)) {
        return { ok: true, orderId: localSeen.get(messageId), duplicate: true };
      }
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('map', messageId, amount);
      const id = Number(info.lastInsertRowid);
      localSeen.set(messageId, id);
      return { ok: true, orderId: id, duplicate: false };
    }

    // TODO (Nhiem vu 4a):
    // Sua mode 'setnx' va mode 'unique':
    // - 'setnx': dung await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 }).
    //   Neu ket qua la null (da co khoa) -&gt; tra { ok: true, duplicate: true }.
    //   Neu ket qua la 'OK' -&gt; ghi vao bang orders_naive(mode='setnx', ...) va tra duplicate: false.
    // - 'unique': ghi truc tiep vao bang orders_unique(message_id UNIQUE, amount) bang
    //   INSERT INTO orders_unique (message_id, amount) VALUES (?, ?) (khong SELECT truoc).
    //   Neu SQLite bao loi UNIQUE constraint (hoac dung ON CONFLICT(message_id) DO NOTHING):
    //   doc lai dong cu va tra { ok: true, orderId: existing.id, duplicate: true }.
    if (mode === 'setnx') {
      // BUG: thieu { NX: true, EX: 3600 } nen luon tra 'OK', khong bao gio chan trung!
      await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1');
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('setnx', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'unique') {
      // BUG: SELECT-roi-INSERT vao bang khong co UNIQUE nen van trung khi 2 worker dua nhau!
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('unique', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('unique', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    throw new Error(&#96;Che do khong ho tro: &#36;{mode}&#96;);
  };
}

export async function processPaymentSafe(payload, deps) {
  const { db, provider, crashBeforeCommit = false } = deps;
  const { messageId, amount } = payload;

  // TODO (Nhiem vu 4b):
  // Ma khoi dau mac dung loi Bai 6.3 da do:
  // Goi provider.charge({ amount }) MA KHONG TRUYEN idempotencyKey: messageId!
  // Khi server sap o buoc "sau tru tien, truoc COMMIT", DB ROLLBACK nen dong payment mat,
  // nhung nha cung cap da tru 100.000 d. Client retry -&gt; tru them 100.000 d = 200.000 d!
  //
  // Can sua:
  // 1) Kiem tra bang payments(message_id UNIQUE): neu da ton tai -&gt; tra { ok: true, paymentId: existing.id, chargeId: existing.charge_id, duplicate: true }.
  // 2) Goi const charge = await provider.charge({ idempotencyKey: messageId, amount });
  //    (chuyen chinh messageId lam Idempotency-Key sang nha cung cap ben ngoai).
  // 3) Mo giao dich BEGIN -&gt; INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?) ON CONFLICT(message_id) DO NOTHING
  //    -&gt; neu crashBeforeCommit === true thi ROLLBACK va nem Error('CRASH_BEFORE_COMMIT')
  //    -&gt; COMMIT va tra { ok: true, paymentId, chargeId: charge.chargeId, duplicate: false }.
  db.exec('BEGIN');
  try {
    const existing = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
    if (existing) {
      db.exec('COMMIT');
      return { ok: true, paymentId: existing.id, chargeId: existing.charge_id, duplicate: true };
    }
    // BUG: khong gui idempotencyKey sang nha cung cap ben ngoai!
    const charge = await provider.charge({ amount });
    const info = db
      .prepare('INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?)')
      .run(messageId, amount, charge.chargeId);
    if (crashBeforeCommit) {
      throw new Error('CRASH_BEFORE_COMMIT');
    }
    db.exec('COMMIT');
    return { ok: true, paymentId: Number(info.lastInsertRowid), chargeId: charge.chargeId, duplicate: false };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 6.4): Thu tu trong handler async, 2 worker &amp; Reorder Buffer
// ============================================================================

export function attachOrderedIngress(socket, persistFn) {
  // TODO (Nhiem vu 5a):
  // Ma khoi dau chay persistFn(item) song song ngay khi event den -&gt;
  // khi DB co do tre khac nhau giua cac tin, thu tu ghi trong DB bi dao lon!
  //
  // Can sua:
  // Tao hang doi Promise cho rieng socket nay (let queue = Promise.resolve();).
  // Moi event 'log:append' noi vao queue = queue.then(async () =&gt; { ... })
  // (dung .catch(() =&gt; {}) hoac try/catch trong nhanh de mot loi khong lam kẹt hang doi).
  socket.on('log:append', async (item, ack) =&gt; {
    await persistFn(item);
    if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq });
  });
}

export async function publishOrderedMessage(io, room, label, seqStore) {
  // TODO (Nhiem vu 5b):
  // Ma khoi dau phat thang { label, ts: Date.now() } khong co so thu tu seq don dieu.
  // Tren cum 2 worker qua Redis adapter, An (Worker 1) va Binh (Worker 2) thay thu tu khac nhau!
  //
  // Can sua:
  // 1) Xin so thu tu don dieu toan cum: const seq = await seqStore.nextSeq(room);
  // 2) Luu lich su { seq, label } vao seqStore.save(room, { seq, label }) de phuc vu gap refetch.
  // 3) Phat io.to(room).emit('room:msg', { seq, label }) va tra ve { seq, label }.
  const msg = { label, ts: Date.now() };
  io.to(room).emit('room:msg', msg);
  return msg;
}

export function createReorderBuffer(opts = {}) {
  const {
    onDeliver = () =&gt; {},
    onGapRefetch = null,
    maxGap = 5,
  } = opts;

  let lastSeenSeq = 0;
  let bufferedEvents = 0;
  let maxBufferSize = 0;
  let refetchCalls = 0;

  // TODO (Nhiem vu 5c):
  // Ma khoi dau khong kiem tra msg.seq: tin nao den truoc hien truoc,
  // khong dem tin den som, khong bo tin trung, khong goi onGapRefetch khi gap &gt; maxGap.
  //
  // Can sua theo dung thuat toan Bai 6.4:
  // - Dung const buffered = new Map();
  // - push(msg):
  //   * Neu typeof msg.seq !== 'number': onDeliver(msg); return;
  //   * Neu msg.seq &lt;= lastSeenSeq: bo qua (tin trung/cu).
  //   * Neu msg.seq === lastSeenSeq + 1:
  //     goi onDeliver(msg); lastSeenSeq++;
  //     vong while (buffered.has(lastSeenSeq + 1)): lay ra, xoa khoi buffered, tang lastSeenSeq, goi onDeliver.
  //   * Neu msg.seq &gt; lastSeenSeq + 1:
  //     neu chua co trong buffered: buffered.set(msg.seq, msg); bufferedEvents++; cap nhat maxBufferSize.
  //     neu (msg.seq - lastSeenSeq &gt; maxGap) va onGapRefetch la ham va chua dang fetch:
  //       refetchCalls++; goi Promise.resolve(onGapRefetch(lastSeenSeq + 1, msg.seq - 1))
  //       roi day cac tin lay ve vao push(m) (bat loi de khong unhandledRejection).
  return {
    push(msg) {
      onDeliver(msg);
    },
    stats() {
      return {
        lastSeenSeq,
        bufferedEvents,
        maxBufferSize,
        pendingBufferSize: 0,
        refetchCalls,
      };
    },
  };
}

// ============================================================================
// NHIEM VU 6 (Bai 6.5 &amp; 6.1): Hybrid HTTP + Socket.IO, SSE &amp; Bo chon transport
// ============================================================================

export function createHybridServer(db) {
  let io = null;

  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/messages') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');

      // TODO (Nhiem vu 6a):
      // Ma khoi dau bo qua header 'idempotency-key' -&gt;
      // - Khong tra 400 khi thieu Idempotency-Key
      // - Retry cung khoa van INSERT them dong moi va emit 'message:new' them lan nua!
      //
      // Can sua:
      // 1) Doc const idemKey = req.headers['idempotency-key']; neu thieu -&gt; tra 400 {"error":"missing Idempotency-Key"}.
      // 2) INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING.
      // 3) Neu info.changes &gt; 0 (tin moi):
      //    const msg = { id: Number(info.lastInsertRowid), text: parsed.text };
      //    io.to('lab:A201').emit('message:new', msg);  // socket chi la chuong cua
      //    tra 201 voi JSON.stringify(msg).
      // 4) Neu info.changes === 0 (trung khoa):
      //    doc dong cu tu DB, KHONG emit them su kien socket,
      //    tra 200 voi JSON.stringify({ id: row.id, text: row.text, duplicate: true }).
      const info = db
        .prepare('INSERT INTO hybrid_messages_naive (idem_key, text) VALUES (?, ?)')
        .run(req.headers['idempotency-key'] ?? null, parsed.text ?? '');
      const msg = { id: Number(info.lastInsertRowid), text: parsed.text ?? '' };
      io.to('lab:A201').emit('message:new', msg);
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify(msg));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/queue-stream') {
      // TODO (Nhiem vu 6b):
      // Cai dat Server-Sent Events (SSE) ho tro noi lai qua header 'last-event-id':
      // - Doc const fromId = Number(req.headers['last-event-id'] ?? 0) || 0;
      // - Tra 200 voi { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' }.
      // - Phat cac su kien id = fromId + 1 .. 5 theo dung dinh dang SSE:
      //   &#96;id: &#36;{n}&#92;ndata: &#36;{JSON.stringify({ slot: n, waiting: 10 - n })}&#92;n&#92;n&#96;
      //   roi res.end().
      res.writeHead(501, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'SSE not implemented' }));
      return;
    }

    if (!url.pathname.startsWith('/socket.io')) {
      res.writeHead(404);
      res.end();
    }
  });

  io = new Server(httpServer);
  io.on('connection', (sk) =&gt; {
    sk.join('lab:A201');
  });

  return { httpServer, io };
}

export function mergeRealtimeAndHttpMessage(existingList, incomingMsg) {
  // TODO (Nhiem vu 6c):
  // Khi socket 'message:new' toi TRUOC phan hoi HTTP 201, noi thang vao mang se bi trung tin!
  // Can gop theo incomingMsg.id (khong trung lap) va sap xep tang dan theo id.
  return [...existingList, incomingMsg];
}

export function classifyAtMostOnce(feature) {
  // TODO (Nhiem vu 6d — Bai 6.1):
  // Tra ve 'at-most-once-ok' cho: 'presence', 'typing', 'cursor', 'chart-tick', 'live-scoreboard'
  // Tra ve 'need-strong-delivery' cho: 'chat', 'payment', 'order-status', 'equipment-booking'
  void feature;
  return 'at-most-once-ok';
}

export function chooseTransport(spec) {
  // TODO (Nhiem vu 6e — Bai 6.5):
  // Ba tieu chi Q1 (needsServerPush), Q2 (needsLowLatency), Q3 (needsStrongDelivery),
  // cong them isFileUpload va oneWayOnly:
  // 1) Neu isFileUpload === true -&gt; 'http'
  // 2) Neu !needsServerPush -&gt; 'http' (search, profile update, payment checkout)
  // 3) Neu needsServerPush &amp;&amp; oneWayOnly &amp;&amp; !needsLowLatency &amp;&amp; !needsStrongDelivery -&gt; 'sse'
  // 4) Neu needsServerPush &amp;&amp; !needsStrongDelivery -&gt; 'socket-no-ack' (typing, presence, cursor)
  // 5) Neu needsServerPush &amp;&amp; needsStrongDelivery:
  //    - Neu !needsLowLatency || preferHttpReliability -&gt; 'hybrid' (HTTP POST + Idempotency-Key + socket doorbell)
  //    - Nguoc lai (ca 3 = YES va chon di thang qua socket) -&gt; 'socket-with-ack'
  void spec;
  return 'socket-no-ack';
}
EOF

npm install</code></pre>

<p><strong>Bước 1 — Kiểm tra phiên bản và cấu trúc thư mục khởi đầu:</strong> Luôn chạy lệnh từ <strong>thư mục gốc của workspace</strong> để Node tìm thấy <code>node_modules/</code> và <code>cong-cu/redis-tam.mjs</code>. Bạn chỉ sửa <code>chay/io-lab-6/khoi-dau/do-mat-tin.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code> (Nhiệm vụ 3–6) — tuyệt đối không sửa <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
redis-server --version
ls -la chay/io-lab-6/khoi-dau

# Cay thu muc khoi dau (luon chay lenh tu thu muc goc workspace):
# cong-cu/redis-tam.mjs              (tien ich bat/tat Redis tam — khong sua)
# chay/io-lab-6/khoi-dau/
# ├── kiem-thu.mjs                   (bo chan doan &amp; cham diem — cong 19165-19168, khong sua)
# ├── do-mat-tin.mjs                 (khung Nhiem vu 2 co TODO — SUA O NHIEM VU 2)
# └── reliability-gateway.mjs        (gateway Sprint 6 dang hong co TODO — SUA O NHIEM VU 3-6)</code></pre>

<p><strong>Bước 2 — Đọc kỹ tệp khởi đầu <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code></strong> trước khi sửa bất cứ dòng nào để nhận mặt từng lỗi đã gài sẵn:</p>
<pre><code class="language-javascript">// reliability-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 6)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIEM VU 3 (Bai 6.2): At-least-once bang ack + timeout + retry + nguoc chieu
// ============================================================================

export async function sendChatWithRetry(socket, payload, opts = {}) {
  const {
    timeoutMs = 300,
    maxAttempts = 3,
    baseDelayMs = 80,
    onAttempt = () =&gt; {},
  } = opts;

  // TODO (Nhiem vu 3a): dat messageId = payload.messageId ?? randomUUID() MOT LAN truoc vong for
  // (dung lai khoa ben goi da truyen neu goi nhieu lan), thu lai toi da maxAttempts
  // kem backoff (attempt * baseDelayMs), het luot thi nem Error ro rang.
  const messageId = randomUUID();
  onAttempt(1, messageId);
  const res = await socket.timeout(timeoutMs).emitWithAck('chat:send', {
    ...payload,
    messageId,
  });
  return { ...res, messageId, attempts: 1 };
}

export function registerChatSendHandler(socket, db, opts = {}) {
  const {
    dbDelayMs = 0,
    dropFirstAck = false,
  } = opts;
  let handledCount = 0;

  // TODO (Nhiem vu 3b): dung bang chat_messages(message_id UNIQUE) voi ON CONFLICT DO NOTHING,
  // giu nhanh dropFirstAck cho lan 1 de test retry, va LUON goi ack(...) (ke ca tin urgent).
  socket.on('chat:send', async (data, ack) =&gt; {
    handledCount++;
    if (dbDelayMs &gt; 0) await sleep(dbDelayMs);

    const stmt = db.prepare('INSERT INTO chat_messages_naive (message_id, text) VALUES (?, ?)');
    const info = stmt.run(data.messageId, data.text);

    if (dropFirstAck &amp;&amp; handledCount === 1) {
      return; // mo phong ack bi mat tren duong ve o lan 1 (giu nguyen de test retry)
    }
    if (data.urgent) {
      return; // BUG: quen goi ack() cho tin khan!
    }
    if (typeof ack === 'function') {
      ack({ ok: true, id: Number(info.lastInsertRowid), duplicate: false });
    }
  });
}

export async function notifyUserWithAck(io, userId, payload, opts = {}) {
  const {
    timeoutMs = 250,
    onUndelivered = async () =&gt; {},
  } = opts;

  // TODO (Nhiem vu 3c): await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload)
  // va goi await onUndelivered(userId, payload) khi timeout hoac responses rong.
  io.to(&#96;user:&#36;{userId}&#96;).emit('notification:new', payload);
  return { delivered: true, ackCount: 0, responses: [], fallbackSaved: false };
}

// ============================================================================
// NHIEM VU 4 (Bai 6.3): Exactly-once voi Dedupe Layer &amp; Payment an toan khi sap
// ============================================================================

export function createOrderDedupeHandler(mode, deps) {
  const { db, redis, ioDelayMs = 15 } = deps;
  const localSeen = new Map();

  return async function handleOrder(data) {
    const { messageId, amount } = data;

    if (mode === 'check-then-insert') {
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('check-then-insert', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('check-then-insert', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'map') {
      if (localSeen.has(messageId)) {
        return { ok: true, orderId: localSeen.get(messageId), duplicate: true };
      }
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('map', messageId, amount);
      const id = Number(info.lastInsertRowid);
      localSeen.set(messageId, id);
      return { ok: true, orderId: id, duplicate: false };
    }

    // TODO (Nhiem vu 4a): sua 'setnx' ({ NX: true, EX: 3600 }) va 'unique' (INSERT nguyen tu vao orders_unique)
    if (mode === 'setnx') {
      await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1'); // BUG: thieu NX va EX
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('setnx', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'unique') {
      const existing = db
        .prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?')
        .get('unique', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db
        .prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)')
        .run('unique', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    throw new Error(&#96;Che do khong ho tro: &#36;{mode}&#96;);
  };
}

export async function processPaymentSafe(payload, deps) {
  const { db, provider, crashBeforeCommit = false } = deps;
  const { messageId, amount } = payload;

  // TODO (Nhiem vu 4b): truyen idempotencyKey: messageId sang provider.charge(...)
  // va luu voi UNIQUE(message_id) de sap truoc COMMIT khong tru tien 2 lan.
  db.exec('BEGIN');
  try {
    const existing = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
    if (existing) {
      db.exec('COMMIT');
      return { ok: true, paymentId: existing.id, chargeId: existing.charge_id, duplicate: true };
    }
    const charge = await provider.charge({ amount }); // BUG: thieu idempotencyKey!
    const info = db
      .prepare('INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?)')
      .run(messageId, amount, charge.chargeId);
    if (crashBeforeCommit) {
      throw new Error('CRASH_BEFORE_COMMIT');
    }
    db.exec('COMMIT');
    return { ok: true, paymentId: Number(info.lastInsertRowid), chargeId: charge.chargeId, duplicate: false };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 6.4): Thu tu handler async, cum 2 worker &amp; Reorder Buffer
// ============================================================================

export function attachOrderedIngress(socket, persistFn) {
  // TODO (Nhiem vu 5a): xep hang ghi DB bat dong bo theo tung socket bang chuoi Promise
  socket.on('log:append', async (item, ack) =&gt; {
    await persistFn(item);
    if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq });
  });
}

export async function publishOrderedMessage(io, room, label, seqStore) {
  // TODO (Nhiem vu 5b): xin seq don dieu qua seqStore.nextSeq(room), luu lai va phat { seq, label }
  const msg = { label, ts: Date.now() };
  io.to(room).emit('room:msg', msg);
  return msg;
}

export function createReorderBuffer(opts = {}) {
  const { onDeliver = () =&gt; {}, onGapRefetch = null, maxGap = 5 } = opts;
  let lastSeenSeq = 0;
  let bufferedEvents = 0;
  let maxBufferSize = 0;
  let refetchCalls = 0;

  // TODO (Nhiem vu 5c): giu lastSeenSeq + Map dem, bo tin trung, xa tin lien tiep,
  // va goi onGapRefetch khi msg.seq - lastSeenSeq &gt; maxGap.
  return {
    push(msg) { onDeliver(msg); },
    stats() {
      return { lastSeenSeq, bufferedEvents, maxBufferSize, pendingBufferSize: 0, refetchCalls };
    },
  };
}

// ============================================================================
// NHIEM VU 6 (Bai 6.5 &amp; 6.1): Hybrid HTTP + Socket.IO, SSE &amp; Bo chon transport
// ============================================================================

export function createHybridServer(db) {
  let io = null;

  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/messages') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');

      // TODO (Nhiem vu 6a): bat buoc Idempotency-Key (thieu tra 400), ON CONFLICT DO NOTHING,
      // chi emit message:new + tra 201 o lan dau, thu lai tra 200 duplicate:true khong rung chuong.
      const info = db
        .prepare('INSERT INTO hybrid_messages_naive (idem_key, text) VALUES (?, ?)')
        .run(req.headers['idempotency-key'] ?? null, parsed.text ?? '');
      const msg = { id: Number(info.lastInsertRowid), text: parsed.text ?? '' };
      io.to('lab:A201').emit('message:new', msg);
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify(msg));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/queue-stream') {
      // TODO (Nhiem vu 6b): phat SSE text/event-stream tu (Last-Event-ID + 1) den 5
      res.writeHead(501, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'SSE not implemented' }));
      return;
    }

    if (!url.pathname.startsWith('/socket.io')) {
      res.writeHead(404);
      res.end();
    }
  });

  io = new Server(httpServer);
  io.on('connection', (sk) =&gt; { sk.join('lab:A201'); });
  return { httpServer, io };
}

export function mergeRealtimeAndHttpMessage(existingList, incomingMsg) {
  // TODO (Nhiem vu 6c): khu trung theo id va sap xep tang dan theo id
  return [...existingList, incomingMsg];
}

export function classifyAtMostOnce(feature) {
  // TODO (Nhiem vu 6d): 'at-most-once-ok' hay 'need-strong-delivery'
  void feature;
  return 'at-most-once-ok';
}

export function chooseTransport(spec) {
  // TODO (Nhiem vu 6e): 3 tieu chi Bai 6.5 + upload tep + SSE mot chieu
  void spec;
  return 'socket-no-ack';
}</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán cả 5 sự cố Sprint 6 trước khi sửa bất kỳ dòng mã nào</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật không ai sửa mù khi chưa tái hiện và định vị nguyên nhân — đặc biệt với các lỗi tranh chấp (race condition) như kiểm-rồi-ghi hay lệch thứ tự giữa 2 worker (<a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">6.2</a>–<a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5</a>).</p>
<p><strong>Việc phải làm:</strong> Chạy bộ chẩn đoán trên mã khởi đầu nguyên bản và đọc kỹ từng dòng chỉ số đang hỏng:</p>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (mã khởi đầu nguyên bản):</strong></p>
<div class="out">=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===
3a urgent-ack: ok=false | err=operation has timed out
3b retry-dedupe: attempts=1 | sameMessageId=false | duplicate=err | dbRows=1 | err=operation has timed out
3c bounded-retry: attempts=1 | threw=true
3d server-to-client-ack: online(delivered=true,acks=0) | silent(delivered=true,fallback=false) | offline(delivered=true,fallback=false) | saved=[]
KQ Nhiem vu 3: FAIL (4 van de)
  - 3a: server quen ack() cho tin urgent
  - 3b: retry khong giu cung messageId hoac DB ghi trung / chua dung bang UNIQUE
  - 3c: vong retry khong chay dung 3 lan hoac khong bao loi khi het luot
  - 3d: server-to-client ack chua doi du 2 tab hoac khong goi onUndelivered khi timeout/offline
=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===
4a dedupe[check-then-insert]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[map              ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[setnx            ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[unique           ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4b setnx-crash-demo: retryDuplicate=true | providerCharges=0 | totalCharged=0
4c payment-crash-safe: crashCaught=true | dbRows=1 | providerCharges=2 | totalCharged=200000 | thirdDuplicate=true
KQ Nhiem vu 4: FAIL (3 van de)
  - 4a: setnx phai con 20 dong va 0 trung (dang 40 dong, 20 trung)
  - 4a: unique phai ghi vao bang orders_unique (20 dong, 0 trung)
  - 4c: thanh toan sau sap truoc COMMIT khong dat dung 1 dong DB + 1 lan tru tien (100000 d)
=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===
5a async-handler-order: persisted=[12,11,10,9,8,7,6,5,4,3,2,1] | inversions=11
5b two-worker-order: anCount=20 | binhCount=20 | diffPositions=20 | lastSeq=0/0
5c reorder-gap-refetch: delivered=[1,2,2,4,3,9,10] | refetchCalls=0 | pending=0
KQ Nhiem vu 5: FAIL (3 van de)
  - 5a: handler async dao thu tu (11 lan dao) — can xep hang Promise theo socket
  - 5b: An va Binh thay thu tu khac nhau (20 vi tri lech) hoac thieu seq
  - 5c: reorder buffer / gap refetch sai (delivered=[1,2,2,4,3,9,10], refetchCalls=0)
=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===
6a hybrid-post: noKeyStatus=201 | first=201(id=2) | retry=201(id=3,dup=false) | bellEvents=3 | dbRows=0
6b client-merge: ids=[1,3,2,3] | count=4
6c sse-resume: status=501 | eventStream=false | fullIds=[] | resumeAfter3=[]
6d decision-matrix: atMostOnce=3/6 | chooseTransport=1/8
KQ Nhiem vu 6: FAIL (4 van de)
  - 6a: POST /api/messages chua bat buoc Idempotency-Key hoac retry ghi trung / rung chuong 2 lan
  - 6b: mergeRealtimeAndHttpMessage con trung hoac chua sap theo id (ids=[1,3,2,3])
  - 6c: SSE /api/queue-stream sai content-type hoac khong tiep tuc tu Last-Event-ID + 1
  - 6d: phan loai at-most-once (3/6) hoac chooseTransport (1/8) chua du
=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p>Trước khi viết bất kỳ dòng sửa nào, hãy điền bảng chẩn đoán 5 dòng vào ghi chú và trả lời 3 câu hỏi bên dưới:</p>
<table>
<thead><tr><th>Sự cố</th><th>Triệu chứng trong <code>diagnose</code></th><th>Nguyên nhân gốc trong <code>reliability-gateway.mjs</code></th><th>Bài Chương 6</th></tr></thead>
<tbody>
<tr><td>1. Ack &amp; retry</td><td><code>3a–3d</code> fail (<code>urgent</code> timeout, <code>acks=0</code>)</td><td><em>Điền đúng dòng/lệnh thiếu</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">6.2</a></td></tr>
<tr><td>2. 4 kho dedupe</td><td>Cả 4 chế độ ghi <code>40</code> dòng (<code>trung=20</code>)</td><td><em>Giải thích vì sao từng kho trong 4 kho bị trùng</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">6.3</a></td></tr>
<tr><td>3. Sập thanh toán</td><td><code>4b</code> trừ <code>0</code>, <code>4c</code> trừ <code>200000</code></td><td><em>Đối chiếu sập sau SETNX với sập trước COMMIT</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">6.3</a></td></tr>
<tr><td>4. Thứ tự</td><td><code>inversions=11</code>, <code>diffPositions=20</code>, <code>[1,2,2,4,3,9,10]</code></td><td><em>Phân biệt handler async 1 socket với pub/sub 2 worker</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">6.4</a></td></tr>
<tr><td>5. Hybrid &amp; SSE</td><td><code>bellEvents=3</code>, <code>ids=[1,3,2,3]</code>, <code>status=501</code></td><td><em>Chỉ rõ lỗi thiếu khoá, gộp mảng và SSE</em></td><td><a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5</a></td></tr>
</tbody>
</table>
<ol>
<li>Nhìn dòng <code>3b</code>: client nhận <code>err=operation has timed out</code> nhưng <code>dbRows=1</code>! Một dòng đó chứng minh điều gì về việc "không nhận được ack"?</li>
<li>Nhìn <code>4b setnx-crash-demo</code> so với <code>4c payment-crash-safe</code>: một bên ra <code>0 đ</code>, bên kia ra <code>200000 đ</code>. Vì sao bọc <code>provider.charge()</code> trong <code>BEGIN ... ROLLBACK</code> vẫn làm trừ tiền hai lần?</li>
<li>Nhìn dòng <code>5a</code>: cả 12 tin đi trên MỘT kết nối WebSocket (TCP bảo đảm thứ tự byte). Vì sao DB vẫn lưu ngược <code>[12,11,10,...,1]</code>?</li>
</ol>
<p><strong>Đạt khi:</strong> <code>diagnose</code> in <code>0/4 nhiem vu PASS</code> (với <code>diffPositions &gt; 0</code> ở <code>5b</code>), và bạn hoàn thành đủ bảng 5 dòng cùng 3 câu trả lời chẩn đoán (sau khi làm xong có thể tự đối chiếu với đáp án mẫu ở mục Lời giải tham khảo).</p>

<h4>Nhiệm vụ 2 — Tự đo mất tin at-most-once &amp; bẫy <code>connectionStateRecovery</code> trên Redis (Bài 6.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Tận mắt thấy <code>emit()</code> trả <code>true 30/30</code> với <code>0</code> lỗi phía server trong khi sinh viên mất trắng 8–10 tin sẽ khắc sâu <a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">Bài 6.1</a> vào phản xạ nghề — và cho thấy vì sao bật <code>connectionStateRecovery</code> mà không kiểm adapter sẽ hỏng âm thầm trên cụm Redis.</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-6/khoi-dau/do-mat-tin.mjs</code>. Khung khởi đầu đã có sẵn các hàm trợ giúp: <code>sleep(ms)</code>, <code>createTcpProxy(listenPort, targetPort)</code> ở cổng <code>19162</code> → <code>19161</code> (gồm các phương thức <code>start()</code>, <code>setMode('pass' | 'blackhole')</code>, <code>cutAll()</code> và <code>close()</code>), <code>formatMissingRange(total, receivedIds)</code> và bước bật Redis tạm ở cổng <code>19160</code>. Bạn viết thêm hàm trợ giúp nhỏ <code>waitForCount(arr, target, timeoutMs = 4000)</code> (đợi đến khi <code>arr.length &gt;= target</code> hoặc quá hạn), rồi hoàn thiện hàm <code>runScenario(name, { fault, csr, useRedis, redisUrl })</code> cho đủ 4 kịch bản:</p>
<ol>
<li><code>cut</code> (<code>csr: false, useRedis: false</code>): phát <code>1..10</code> → đợi <code>received</code> nhận đủ 10 tin → đặt <code>proxy.setMode('blackhole')</code> (chặn client tự nối lại quá sớm trong lúc đang phát <code>11..18</code>) rồi gọi <code>proxy.cutAll()</code> để đóng ngay các kết nối TCP đang mở → đợi client nhận <code>disconnect</code> (<code>transport close</code>) → phát <code>11..18</code> lúc đang đứt → mở lại proxy bằng <code>proxy.setMode('pass')</code> → đợi nối lại → phát <code>19..30</code> → đợi đủ <strong>22</strong> tin (10 tin trước khi cắt + 12 tin sau khi nối lại; 8 tin <code>11..18</code> đã mất).</li>
<li><code>blackhole</code> (<code>csr: false, useRedis: false</code>): phát <code>1..10</code> → đặt <code>proxy.setMode('blackhole')</code> (nuốt byte im lặng, KHÔNG đóng TCP) → phát <code>11..20</code> cách nhau 25 ms → đợi client nhận <code>disconnect</code> (<code>ping timeout</code> với <code>pingInterval: 400, pingTimeout: 600</code>) → mở lại proxy (<code>proxy.setMode('pass')</code> + <code>proxy.cutAll()</code>) → đợi nối lại → phát <code>21..30</code> → đợi đủ <strong>20</strong> tin (10 tin trước hố đen + 10 tin sau khi nối lại; 10 tin <code>11..20</code> bị nuốt).</li>
<li><code>csr-memory</code> (<code>csr: true, useRedis: false</code>): giống kịch bản 1 nhưng bật <code>connectionStateRecovery: { maxDisconnectionDuration: 60000 }</code> trên adapter mặc định trong RAM (Socket.IO tự đổi thành <code>SessionAwareAdapter</code>). Chỉ gọi <code>sk.join('user:1')</code> khi <code>!sk.recovered</code>. Cuối kịch bản đợi đủ <strong>30</strong> tin (10 tin đầu + 8 tin được phát lại khi hồi phục + 12 tin sau khi nối lại).</li>
<li><code>csr-redis</code> (<code>csr: true, useRedis: true</code>): gắn thêm <code>createAdapter(pub, sub)</code> từ <code>@socket.io/redis-adapter</code> cùng <code>connectionStateRecovery</code> và chạy lại y hệt kịch bản cắt mạng. Vì <code>RedisAdapter</code> cổ điển không phát lại tin (<code>recovered=false</code>), cuối kịch bản chỉ đợi <strong>22</strong> tin như <code>cut</code>.</li>
</ol>
<p><strong>Tóm tắt số tin cần chờ ở cuối mỗi kịch bản trong <code>waitForCount(received, target)</code>:</strong> chờ <code>30</code> nếu <code>csr</code> bật và không dùng Redis (<code>csr-memory</code>), chờ <code>22</code> với <code>cut</code> và <code>csr-redis</code>, và chờ <code>20</code> với <code>blackhole</code>.</p>
<pre><code class="language-bash"># Chay kich ban do ban vua hoan thien va doi chieu tung dong voi ket qua chuan:
node chay/io-lab-6/khoi-dau/do-mat-tin.mjs &gt; /tmp/lab6-t2.txt
diff -u chay/io-lab-6/giai/task2-do-mat-tin.txt /tmp/lab6-t2.txt</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== KICH BAN: cut ===
adapter=Adapter | csr=false | disconnect=transport close
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=false | client.recovered=undefined
client: nhan 22/30 | mat 8 (11..18)
=== KICH BAN: blackhole ===
adapter=Adapter | csr=false | disconnect=ping timeout
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=false | client.recovered=undefined
client: nhan 20/30 | mat 10 (11..20)
=== KICH BAN: csr-memory ===
adapter=SessionAwareAdapter | csr=true | disconnect=transport close
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=true | client.recovered=true
client: nhan 30/30 | mat 0 (none)
=== KICH BAN: csr-redis ===
adapter=RedisAdapter | csr=true | disconnect=transport close
server: phat 30 | emit() tra true 30/30 | loi server=0
reconnect: server.recovered=false | client.recovered=false
client: nhan 22/30 | mat 8 (11..18)</div>
<p><strong>Xử lý sự cố trên máy chậm:</strong> Nếu <code>diff -u</code> lệch 1–2 tin ở dòng <code>client:</code> do máy tải nặng làm trễ bộ hẹn giờ 25 ms, hãy chạy lại lệnh một lần nữa; nếu báo cổng <code>19160</code> đang bận vì tiến trình cũ bị ngắt ngang, chạy <code>pkill redis-server</code> (hoặc tắt tiến trình Redis tạm còn sót) rồi chạy lại.</p>
<p><strong>Đạt khi:</strong> lệnh <code>diff -u</code> trả mã thoát <code>0</code> (không lệch dòng nào) — xác nhận <code>30/30</code> tin trên <code>SessionAwareAdapter</code> và <code>22/30</code> (<code>recovered=false</code>) trên <code>RedisAdapter</code> cổ điển.</p>

<h4>Nhiệm vụ 3 — Cài at-least-once bằng <code>emitWithAck</code>, vòng thử lại có chặn &amp; ack ngược chiều (Bài 6.2)</h4>
<p><strong>Vì sao làm bước này:</strong> Cơ chế ack sẵn có của Socket.IO <em>không có hạn chờ mặc định</em>, và việc thử lại sau khi mất ack chắc chắn tạo bản sao trừ khi client giữ đúng một <code>messageId</code> còn server khử trùng nguyên tử (<a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">Bài 6.2</a>).</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code> và sửa ba hàm sau:</p>
<ol>
<li><code>sendChatWithRetry(socket, payload, opts)</code>: tính <code>const messageId = payload.messageId ?? randomUUID()</code> <strong>một lần duy nhất trước vòng <code>for</code></strong> — khác với <code>randomUUID()</code> thuần trong mã khởi đầu, việc ưu tiên <code>payload.messageId</code> giúp dùng lại khoá đã có khi bên gọi gọi lại hàm nhiều lần cho cùng một tin nhắn và chỉ sinh UUID mới khi chưa được truyền vào. Sau đó lặp <code>attempt = 1 .. maxAttempts</code>; gọi <code>onAttempt(attempt, messageId)</code>; gọi <code>await socket.timeout(timeoutMs).emitWithAck('chat:send', { ...payload, messageId })</code>; chờ <code>attempt * baseDelayMs</code> giữa các lần lỗi; hết số lần thì ném <code>Error</code> rõ ràng.</li>
<li><code>registerChatSendHandler(socket, db, opts)</code>: ghi vào bảng <code>chat_messages(message_id UNIQUE, text)</code> bằng <code>ON CONFLICT(message_id) DO NOTHING</code>. Giữ nguyên móc kiểm thử <code>if (dropFirstAck &amp;&amp; handledCount === 1) return;</code> (mô phỏng ack bị rớt trên mạng ở lần 1). Xoá lỗi bỏ quên <code>ack()</code> ở nhánh <code>data.urgent</code> — <strong>mọi nhánh thành công lẫn lỗi đều bắt buộc gọi <code>ack(...)</code></strong>. Khi <code>info.changes === 0</code>, đọc lại dòng cũ và gọi <code>ack({ ok: true, id: existing.id, duplicate: true })</code>.</li>
<li><code>notifyUserWithAck(io, userId, payload, opts)</code>: gọi <code>await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload)</code>. Nếu <code>responses.length &gt; 0</code>, trả <code>{ delivered: true, ackCount: responses.length, responses, fallbackSaved: false }</code>. Nếu mảng rỗng (user offline) hoặc hết giờ ném lỗi (có tab bị treo không ack), gọi <code>await onUndelivered(userId, payload)</code> và trả <code>{ delivered: false, ackCount: 0, responses: [], fallbackSaved: true }</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===
3a urgent-ack: ok=true | err=none
3b retry-dedupe: attempts=2 | sameMessageId=true | duplicate=true | dbRows=1 | err=none
3c bounded-retry: attempts=1,2,3 | threw=true
3d server-to-client-ack: online(delivered=true,acks=2) | silent(delivered=false,fallback=true) | offline(delivered=false,fallback=true) | saved=[99:n2,404:n3]
KQ Nhiem vu 3: PASS (0 van de)</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 3</code> in <code>KQ Nhiem vu 3: PASS (0 van de)</code> với <code>attempts=2</code>, <code>sameMessageId=true</code>, <code>duplicate=true</code>, <code>dbRows=1</code> và <code>saved=[99:n2,404:n3]</code>.</p>

<h4>Nhiệm vụ 4 — Exactly-once qua Lớp khử trùng (4 kho trên 2 worker) &amp; Thanh toán an toàn khi sập (Bài 6.3)</h4>
<p><strong>Vì sao làm bước này:</strong> Exactly-once (đúng một lần) là thuộc tính của toàn hệ thống, không phải việc riêng của Socket.IO (<a href="/courses/socket-io/learn?lessonSlug=io-6-3-exactly-once">Bài 6.3</a>). Bạn sẽ tận mắt thấy 2 worker chạy song song đánh sập kiểm-rồi-ghi và <code>Map</code> cục bộ, rồi bảo vệ cả đơn hàng lẫn cổng trừ tiền trước các cú sập tiến trình.</p>
<p><strong>Việc phải làm:</strong> Sửa <code>createOrderDedupeHandler</code> và <code>processPaymentSafe</code> trong <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code>:</p>
<ol>
<li>Trong <code>createOrderDedupeHandler</code>, giữ nguyên <code>'check-then-insert'</code> và <code>'map'</code> (để phép đo cho thấy cả hai đều sinh <code>40</code> dòng / <code>trung=20</code> khi 2 worker nhận đồng thời) và sửa:
  <ul>
  <li><code>'setnx'</code>: gọi <code>const acquired = await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 });</code> — nếu <code>!acquired</code> thì trả ngay <code>{ ok: true, orderId: null, duplicate: true }</code> không ghi DB.</li>
  <li><code>'unique'</code>: ghi thẳng vào <code>orders_unique(message_id UNIQUE, amount)</code> trong <code>try/catch</code> (KHÔNG <code>SELECT</code> trước!); khi SQLite ném <code>/UNIQUE constraint failed/i</code>, đọc lại dòng cũ và trả <code>{ ok: true, orderId: existing.id, duplicate: true }</code>.</li>
  </ul>
</li>
<li>Trong <code>processPaymentSafe(payload, deps)</code>: kiểm nhanh xem bảng <code>payments</code> đã có <code>message_id</code> chưa; tiếp theo gọi <code>await provider.charge({ idempotencyKey: messageId, amount })</code> để chuyển tiếp chính UUID của client sang nhà cung cấp thanh toán bên ngoài; sau đó mở giao dịch SQLite (<code>BEGIN</code> → <code>INSERT ... ON CONFLICT(message_id) DO NOTHING</code> → giữ móc <code>crashBeforeCommit</code> → <code>COMMIT</code> / <code>ROLLBACK</code>).</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===
4a dedupe[check-then-insert]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[map              ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[setnx            ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4a dedupe[unique           ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4b setnx-crash-demo: retryDuplicate=true | providerCharges=0 | totalCharged=0
4c payment-crash-safe: crashCaught=true | dbRows=1 | providerCharges=1 | totalCharged=100000 | thirdDuplicate=true
KQ Nhiem vu 4: PASS (0 van de)</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 4</code> in <code>KQ Nhiem vu 4: PASS (0 van de)</code> với <code>trung=0</code> cho cả <code>setnx</code> và <code>unique</code>, và <code>providerCharges=1 | totalCharged=100000</code> sau cú sập giả lập trước <code>COMMIT</code>.</p>

<h4>Nhiệm vụ 5 — Giữ thứ tự trong handler <code>async</code>, giữa 2 worker &amp; vá gap khi nối lại (Bài 6.4)</h4>
<p><strong>Vì sao làm bước này:</strong> TCP chỉ giữ thứ tự byte trong một kết nối duy nhất — nó <em>không</em> xếp hàng cho handler <code>async</code> phía server và <em>không</em> đồng bộ hai worker cùng phát qua Redis pub/sub (<a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">Bài 6.4</a>).</p>
<p><strong>Việc phải làm:</strong> Sửa ba hàm trong <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code>:</p>
<ol>
<li><code>attachOrderedIngress(socket, persistFn)</code>: tạo chuỗi Promise riêng cho từng socket (<code>let queue = Promise.resolve();</code>) để mỗi sự kiện <code>log:append</code> đợi <code>persistFn</code> trước đó ghi xong mới chạy tiếp — triệt tiêu sạch 11 lần đảo dù tin 1 chậm gấp 12 lần tin 12. Nhớ bắt lỗi bằng <code>.catch(...)</code> trong chuỗi để một tin lỗi không làm tắc cả hàng đợi phía sau.</li>
<li><code>publishOrderedMessage(io, room, label, seqStore)</code>: xin số thứ tự đơn điệu toàn cụm bằng <code>const seq = await seqStore.nextSeq(room)</code> (chạy bằng Redis <code>INCR</code>), lưu <code>{ seq, label }</code> qua <code>await seqStore.save(room, msg)</code> để phục vụ tải bù gap, rồi phát <code>io.to(room).emit('room:msg', msg)</code>.</li>
<li><code>createReorderBuffer({ onDeliver, onGapRefetch, maxGap })</code>: cài đúng thuật toán của Bài 6.4 với <code>lastSeenSeq</code> và <code>buffered = new Map()</code>: bỏ qua tin trùng/cũ <code>msg.seq &lt;= lastSeenSeq</code>; giao ngay khi <code>msg.seq === lastSeenSeq + 1</code> và xả tiếp các tin liên tiếp trong <code>buffered</code> bằng vòng <code>while</code>; đệm lại khi <code>msg.seq &gt; lastSeenSeq + 1</code>; và gọi <code>onGapRefetch(lastSeenSeq + 1, msg.seq - 1)</code> đúng một lần (chặn gọi chồng bằng cờ <code>fetchingGap</code>) khi <code>msg.seq - lastSeenSeq &gt; maxGap</code>, rồi đẩy danh sách lấy về ngược vào <code>push()</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===
5a async-handler-order: persisted=[1,2,3,4,5,6,7,8,9,10,11,12] | inversions=0
5b two-worker-order: anCount=20 | binhCount=20 | diffPositions=0 | lastSeq=20/20
5c reorder-gap-refetch: delivered=[1,2,3,4,5,6,7,8,9,10] | refetchCalls=1 | pending=0
KQ Nhiem vu 5: PASS (0 van de)</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 5</code> in <code>KQ Nhiem vu 5: PASS (0 van de)</code> với <code>inversions=0</code>, <code>diffPositions=0</code>, <code>delivered=[1,2,3,4,5,6,7,8,9,10]</code> và <code>refetchCalls=1</code>.</p>

<h4>Nhiệm vụ 6 — Dựng mẫu Hybrid HTTP + Socket.IO, SSE <code>Last-Event-ID</code> &amp; bộ chọn transport (Bài 6.5 &amp; 6.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Biết khi nào <em>không</em> dùng Socket.IO — và ghép sự chắc chắn của HTTP với chuông báo tức thì của Socket.IO — là điểm khác biệt giữa backend chạy thật như cuongthai.com với bản demo dễ vỡ (<a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">Bài 6.5</a>).</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện bốn hàm cuối trong <code>chay/io-lab-6/khoi-dau/reliability-gateway.mjs</code>:</p>
<ol>
<li><code>createHybridServer(db)</code>:
  <ul>
  <li><code>POST /api/messages</code>: đọc <code>req.headers['idempotency-key']</code>; nếu thiếu/rỗng trả JSON <code>400</code>; chạy <code>INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING</code>. Nếu <code>info.changes &gt; 0</code>, phát <code>io.to('lab:A201').emit('message:new', msg)</code> đúng 1 lần và trả <code>201</code>; ngược lại đọc dòng cũ, <strong>không</strong> emit thêm, và trả <code>200</code> kèm <code>{ id, text, duplicate: true }</code>.</li>
  <li><code>GET /api/queue-stream</code>: đọc <code>fromId = Number(req.headers['last-event-id'] ?? 0) || 0</code>, trả mã <code>200</code> với <code>content-type: text/event-stream; charset=utf-8</code> và <code>cache-control: no-cache</code>, ghi các khung SSE <code>id: N&#92;ndata: {...}&#92;n&#92;n</code> cho <code>N = fromId + 1 .. 5</code>, rồi kết thúc phản hồi.</li>
  </ul>
</li>
<li><code>mergeRealtimeAndHttpMessage(existingList, incomingMsg)</code>: gộp theo <code>id</code> bằng <code>Map</code> và sắp tăng dần theo <code>id</code> để dù sự kiện <code>message:new</code> qua socket tới trước phản hồi HTTP <code>201</code>, danh sách hiển thị vẫn không bị lặp tin.</li>
<li><code>classifyAtMostOnce(feature)</code> (<a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">6.1</a>) và <code>chooseTransport(spec)</code> (<a href="/courses/socket-io/learn?lessonSlug=io-6-5-vs-http">6.5</a>): cài đúng bảng phân loại 6 tính năng và bảng quyết định 8 tổ hợp bên dưới để mục <code>6d</code> đạt đủ <code>6/6</code> và <code>8/8</code> mà không cần tự đọc <code>kiem-thu.mjs</code>.</li>
</ol>
<p><strong>Đặc tả cho <code>classifyAtMostOnce(feature)</code> (6 tính năng được kiểm; các tín hiệu tạm thời như <code>cursor</code>, <code>live-scoreboard</code> cũng thuộc <code>'at-most-once-ok'</code>):</strong></p>
<table>
<thead><tr><th>Tính năng (<code>feature</code>)</th><th>Giá trị trả về mong đợi</th><th>Lý do</th></tr></thead>
<tbody>
<tr><td><code>presence</code></td><td><code>'at-most-once-ok'</code></td><td>Trạng thái online/offline tạm thời, sẽ tự cập nhật lại ở nhịp sau hoặc khi nối lại.</td></tr>
<tr><td><code>typing</code></td><td><code>'at-most-once-ok'</code></td><td>Tín hiệu "đang gõ" ngắn hạn, rớt 1 gói không mất dữ liệu nào.</td></tr>
<tr><td><code>chart-tick</code></td><td><code>'at-most-once-ok'</code></td><td>Điểm biểu đồ tần suất cao, gói tiếp theo ngay sau đó đã thay thế giá trị cũ.</td></tr>
<tr><td><code>chat</code></td><td><code>'need-strong-delivery'</code></td><td>Tin nhắn người dùng viết, bắt buộc lưu bền vững và không được biến mất âm thầm.</td></tr>
<tr><td><code>payment</code></td><td><code>'need-strong-delivery'</code></td><td>Tác dụng phụ tài chính, đòi hỏi idempotency và xác nhận chắc chắn.</td></tr>
<tr><td><code>order-status</code></td><td><code>'need-strong-delivery'</code></td><td>Chuyển trạng thái nghiệp vụ mà người dùng và hệ thống không được phép bỏ lỡ.</td></tr>
</tbody>
</table>
<p><strong>Thứ tự ưu tiên quyết định cho <code>chooseTransport(spec)</code></strong> (xét từ trên xuống; cờ boolean nào không truyền mặc định là <code>false</code>):</p>
<ol>
<li>Nếu <code>isFileUpload</code> là <code>true</code> → <code>'http'</code> (upload multipart/stream, hỗ trợ CDN/proxy).</li>
<li>Nếu <code>!needsServerPush</code> → <code>'http'</code> (request/response chuẩn như tìm kiếm, sửa hồ sơ, thanh toán).</li>
<li>Nếu <code>oneWayOnly &amp;&amp; !needsLowLatency &amp;&amp; !needsStrongDelivery</code> → <code>'sse'</code> (đẩy một chiều từ server, có sẵn <code>Last-Event-ID</code>).</li>
<li>Nếu <code>!needsStrongDelivery</code> → <code>'socket-no-ack'</code> (đẩy tức thời nhưng chấp nhận rớt gói như typing/presence).</li>
<li>Nếu <code>!needsLowLatency || preferHttpReliability</code> (khi cần giao mạnh) → <code>'hybrid'</code> (HTTP POST + <code>Idempotency-Key</code> + chuông Socket.IO).</li>
<li>Còn lại (cần cả 3 tiêu chí và chọn gửi thẳng qua socket) → <code>'socket-with-ack'</code>.</li>
</ol>
<table>
<thead><tr><th>#</th><th>Tổ hợp cờ đầu vào (<code>spec</code>)</th><th>Kết quả mong đợi</th><th>Ví dụ tính năng</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>needsServerPush: false, needsLowLatency: true, needsStrongDelivery: false</code></td><td><code>'http'</code></td><td>Tìm kiếm / cập nhật hồ sơ</td></tr>
<tr><td>2</td><td><code>needsServerPush: false, needsLowLatency: true, needsStrongDelivery: true</code></td><td><code>'http'</code></td><td>Thanh toán đơn hàng</td></tr>
<tr><td>3</td><td><code>isFileUpload: true, needsServerPush: false, needsLowLatency: false, needsStrongDelivery: true</code></td><td><code>'http'</code></td><td>Tải tệp / ảnh đính kèm</td></tr>
<tr><td>4</td><td><code>needsServerPush: true, needsLowLatency: true, needsStrongDelivery: false</code></td><td><code>'socket-no-ack'</code></td><td>Đang gõ (typing) / presence</td></tr>
<tr><td>5</td><td><code>needsServerPush: true, needsLowLatency: false, needsStrongDelivery: false, oneWayOnly: true</code></td><td><code>'sse'</code></td><td>Bảng hàng chờ đẩy 1 chiều</td></tr>
<tr><td>6</td><td><code>needsServerPush: true, needsLowLatency: false, needsStrongDelivery: true</code></td><td><code>'hybrid'</code></td><td>Cập nhật trạng thái đơn</td></tr>
<tr><td>7</td><td><code>needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true, preferHttpReliability: true</code></td><td><code>'hybrid'</code></td><td>Chat kiểu cuongthai.com</td></tr>
<tr><td>8</td><td><code>needsServerPush: true, needsLowLatency: true, needsStrongDelivery: true</code></td><td><code>'socket-with-ack'</code></td><td>Chat đi thẳng qua Socket.IO + ack</td></tr>
</tbody>
</table>
<pre><code class="language-bash">node chay/io-lab-6/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-6/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 6):</strong></p>
<div class="out">=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===
6a hybrid-post: noKeyStatus=400 | first=201(id=1) | retry=200(id=1,dup=true) | bellEvents=1 | dbRows=1
6b client-merge: ids=[1,2,3] | count=3
6c sse-resume: status=200 | eventStream=true | fullIds=[1,2,3,4,5] | resumeAfter3=[4,5]
6d decision-matrix: atMostOnce=6/6 | chooseTransport=8/8
KQ Nhiem vu 6: PASS (0 van de)</div>
<p><strong>Output mong đợi (nghiệm thu toàn bộ <code>all</code>):</strong></p>
<div class="out">=== NHIEM VU 3: At-least-once bang ack + retry + nguoc chieu (Bai 6.2) ===
3a urgent-ack: ok=true | err=none
3b retry-dedupe: attempts=2 | sameMessageId=true | duplicate=true | dbRows=1 | err=none
3c bounded-retry: attempts=1,2,3 | threw=true
3d server-to-client-ack: online(delivered=true,acks=2) | silent(delivered=false,fallback=true) | offline(delivered=false,fallback=true) | saved=[99:n2,404:n3]
KQ Nhiem vu 3: PASS (0 van de)
=== NHIEM VU 4: Dedupe Layer (4 kho, 2 worker) &amp; Payment an toan (Bai 6.3) ===
4a dedupe[check-then-insert]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[map              ]: 20 don x 2 worker dong thoi =&gt; 40 dong | trung=20
4a dedupe[setnx            ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4a dedupe[unique           ]: 20 don x 2 worker dong thoi =&gt; 20 dong | trung=0
4b setnx-crash-demo: retryDuplicate=true | providerCharges=0 | totalCharged=0
4c payment-crash-safe: crashCaught=true | dbRows=1 | providerCharges=1 | totalCharged=100000 | thirdDuplicate=true
KQ Nhiem vu 4: PASS (0 van de)
=== NHIEM VU 5: Thu tu handler async, cum 2 worker &amp; gap refetch (Bai 6.4) ===
5a async-handler-order: persisted=[1,2,3,4,5,6,7,8,9,10,11,12] | inversions=0
5b two-worker-order: anCount=20 | binhCount=20 | diffPositions=0 | lastSeq=20/20
5c reorder-gap-refetch: delivered=[1,2,3,4,5,6,7,8,9,10] | refetchCalls=1 | pending=0
KQ Nhiem vu 5: PASS (0 van de)
=== NHIEM VU 6: Mau Hybrid HTTP + Socket.IO, SSE &amp; Quyet dinh transport (Bai 6.5) ===
6a hybrid-post: noKeyStatus=400 | first=201(id=1) | retry=200(id=1,dup=true) | bellEvents=1 | dbRows=1
6b client-merge: ids=[1,2,3] | count=3
6c sse-resume: status=200 | eventStream=true | fullIds=[1,2,3,4,5] | resumeAfter3=[4,5]
6d decision-matrix: atMostOnce=6/6 | chooseTransport=8/8
KQ Nhiem vu 6: PASS (0 van de)
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs all</code> in đúng <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát mã <code>0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>socket.emitWithAck(...)</code> mà thiếu <code>.timeout()</code> hoặc quên gọi <code>ack()</code> ở một nhánh.</strong> Socket.IO <em>không</em> đặt hạn chờ ack mặc định: chỉ cần một nhánh kiểm lỗi hay <code>return</code> sớm quên gọi <code>ack()</code> là Promise phía client treo tới tận lúc đứt kết nối (hoặc kích hoạt retry vô ích gây trùng tin). Luôn nối <code>.timeout(ms)</code> ở bên gửi và bọc handler bên nhận trong <code>try/catch</code> để mọi nhánh đều gọi <code>ack(...)</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng giao dịch DB sẽ hoàn tác được lệnh trừ tiền ngoài, hoặc trông cậy vào Redis <code>SET NX</code> trước khi trừ tiền.</strong> Đặt <code>provider.charge()</code> bên trong <code>BEGIN ... COMMIT</code> <em>không</em> hoàn tác được cuộc gọi HTTP ra cổng thanh toán khi tiến trình Node sập trước <code>COMMIT</code> — lần thử lại trừ tiền lần 2 thành 200.000 đ. Ngược lại, ghi khoá Redis <code>SET NX</code> trước khi trừ tiền khiến cú sập ngay sau <code>SET NX</code> làm lần thử lại bị coi là "trùng" và trừ 0 đ. Khử trùng bắt buộc phủ mọi biên giới gây tác dụng phụ: truyền <code>messageId</code> làm <code>Idempotency-Key</code> sang cổng thanh toán <em>và</em> đặt <code>UNIQUE(message_id)</code> trong DB.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng bật <code>connectionStateRecovery</code> là chạy được với <code>@socket.io/redis-adapter</code> cổ điển.</strong> Như Nhiệm vụ 2 vừa chứng minh thật, bật <code>connectionStateRecovery</code> trên 1 tiến trình sẽ tự chuyển sang <code>SessionAwareAdapter</code> (cứu đủ 30/30 tin), nhưng hễ gắn <code>@socket.io/redis-adapter</code> là đổi về <code>RedisAdapter</code> với <code>socket.recovered</code> luôn là <code>false</code> và mất lại 8/30 tin mà không ném lỗi nào. Muốn hồi phục trên cụm nhiều worker, hãy dùng <code>@socket.io/redis-streams-adapter</code> hoặc chọn mẫu Hybrid của cuongthai.com (HTTP + DB + đọc bù khi nối lại).</p></div>

<ul>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 3 mục <code>3b</code> có <code>attempts=2</code> nhưng <code>sameMessageId=false</code> và <code>dbRows=2</code>.<br /><strong>Nguyên nhân:</strong> Đặt <code>const messageId = randomUUID()</code> <em>bên trong</em> vòng <code>for</code> thay vì trước vòng lặp.<br /><strong>Cách sửa:</strong> Tính <code>const messageId = payload.messageId ?? randomUUID()</code> đúng một lần trước khi vào vòng thử lại (đồng thời giữ lại khoá có sẵn nếu bên gọi truyền vào khi gọi nhiều lần).</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 3 mục <code>3d</code> báo <code>user:404</code> (đang offline) là <code>delivered=true</code> dù <code>acks=0</code>.<br /><strong>Nguyên nhân:</strong> <code>io.to('user:404').timeout(ms).emitWithAck(...)</code> trả về mảng rỗng <code>[]</code> khi phòng có 0 socket — nó <em>không</em> ném lỗi.<br /><strong>Cách sửa:</strong> Kiểm rõ <code>responses.length &gt; 0</code>; coi mảng rỗng giống hệt timeout và gọi <code>onUndelivered</code>.</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 5 mục <code>5a</code> bị kẹt hẳn sau khi có một lệnh ghi lỗi trong <code>attachOrderedIngress</code>.<br /><strong>Nguyên nhân:</strong> Một Promise bị reject trong chuỗi <code>queue = queue.then(...)</code> nếu không có <code>.catch()</code> sẽ làm hỏng toàn bộ phần sau của chuỗi.<br /><strong>Cách sửa:</strong> Gắn <code>.catch(...)</code> ở mỗi mắt xích để các sự kiện tiếp theo vẫn chạy thông suốt.</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 6 mục <code>6c</code> nối lại SSE trả đủ <code>[1,2,3,4,5]</code> thay vì <code>[4,5]</code>.<br /><strong>Nguyên nhân:</strong> Node tự chuyển mọi tên header HTTP trong <code>req.headers</code> về chữ thường; đọc <code>req.headers['Last-Event-ID']</code> ra <code>undefined</code>.<br /><strong>Cách sửa:</strong> Đọc đúng chữ thường <code>req.headers['last-event-id']</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ tổng quát (mở khi thấy bí)</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Trong <code>do-mat-tin.mjs</code>, hãy chờ tới khi <code>received.length === 10</code> rồi mới kích hoạt cắt mạng/hố đen thay vì đặt hẹn giờ mù, nhờ vậy lần chạy nào cũng mất đúng dải ID cố định (<code>11..18</code> khi cắt TCP, <code>11..20</code> khi hố đen).</li>
<li><strong>Nhiệm vụ 3:</strong> Nhớ hai nửa của at-least-once: bên gửi giữ MỘT UUID cố định xuyên suốt các lần thử lại kèm <code>.timeout()</code>; bên nhận biến bản trùng thành đọc lại kết quả cũ nhờ <code>UNIQUE</code> của SQLite.</li>
<li><strong>Nhiệm vụ 4:</strong> Lý do <code>check-then-insert</code> vỡ khi 2 worker chạy đồng thời là cả hai cùng chạy <code>SELECT</code> trước khi ai kịp <code>INSERT</code>. Chỉ khoá nguyên tử (<code>SET NX</code>) hoặc ràng buộc DB (<code>UNIQUE</code>) mới đóng được khe hở đó.</li>
<li><strong>Nhiệm vụ 5:</strong> Thứ tự trong 1 socket cần một biến closure <code>let queue = Promise.resolve()</code> riêng cho socket đó. Thứ tự giữa 2 worker cần một bộ đếm đơn điệu dùng chung (<code>seqStore.nextSeq</code>) cộng một <code>Map</code> đệm ở client.</li>
<li><strong>Nhiệm vụ 6:</strong> Trong mẫu Hybrid, câu lệnh <code>ON CONFLICT(idem_key) DO NOTHING</code> trả về <code>info.changes &gt; 0</code> cho bạn biết ngay đây là tin mới (rung chuông Socket.IO + <code>201</code>) hay bản thử lại (im lặng + <code>200</code>).</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Chữ ký API chính xác cho Socket.IO, SQLite và Redis</summary>
<ul>
<li><strong>Nhiệm vụ 3c (ack ngược chiều):</strong> <code>const responses = await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload);</code> — bọc trong <code>try/catch</code> và xử lý cả <code>responses.length === 0</code> lẫn lỗi timeout như nhau.</li>
<li><strong>Nhiệm vụ 4a (Redis SETNX):</strong> Ở gói <code>redis</code> v4.7.1, lệnh nguyên tử là <code>await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 })</code> — người tới đầu nhận <code>'OK'</code>, mọi bản đến cùng lúc hoặc thử lại sau đều nhận <code>null</code>.</li>
<li><strong>Nhiệm vụ 4b (Thanh toán):</strong> Gọi <code>await provider.charge({ idempotencyKey: messageId, amount })</code> với chính <code>messageId</code> trước (hoặc trong) giao dịch, và lưu bằng <code>INSERT INTO payments ... ON CONFLICT(message_id) DO NOTHING</code>.</li>
<li><strong>Nhiệm vụ 5c (Tải bù gap):</strong> Dùng cờ <code>fetchingGap</code> tránh gọi trùng <code>onGapRefetch(fromSeq, toSeq)</code> khi hai gói vượt số đến liên tiếp; khi mảng tin thiếu trả về, sắp tăng theo <code>seq</code> rồi gọi lại chính hàm <code>push(m)</code> để vòng <code>while</code> tự xả mượt cả hàng đợi.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung gần lời giải cho hai hàm dễ vấp nhất</summary>
<p><strong>Hàng đợi Promise theo socket (Nhiệm vụ 5a):</strong></p>
<p>Khai báo <code>let queue = Promise.resolve();</code> bên trong <code>attachOrderedIngress(socket, persistFn)</code>. Trong <code>socket.on('log:append', (item, ack) =&gt; { ... })</code>, gán lại <code>queue = queue.then(async () =&gt; { await persistFn(item); if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq }); }).catch((err) =&gt; { if (typeof ack === 'function') ack({ ok: false, error: err.message }); });</code>.</p>
<p><strong>Tuyến Hybrid <code>POST /api/messages</code> (Nhiệm vụ 6a):</strong></p>
<p>Kiểm tra <code>req.headers['idempotency-key']</code> trước tiên (rỗng thì trả <code>400</code>). Chạy <code>INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING</code>. Nếu <code>info.changes &gt; 0</code>, tạo <code>msg = { id: Number(info.lastInsertRowid), text }</code>, gọi <code>io.to('lab:A201').emit('message:new', msg)</code> và trả <code>201</code>. Ngược lại <code>SELECT id, text FROM hybrid_messages WHERE idem_key = ?</code> rồi trả <code>200</code> kèm <code>duplicate: true</code> và không emit.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán đúng cả 5 sự cố Sprint 6</td><td>1</td><td>Chạy <code>kiem-thu.mjs diagnose</code> trên mã gốc (<code>0/4 PASS</code>), điền đủ bảng nguyên nhân 5 dòng và trả lời chính xác 3 câu hỏi.</td></tr>
<tr><td>Nhiệm vụ 2 — Đo thật at-most-once &amp; <code>connectionStateRecovery</code></td><td>1.5</td><td><code>do-mat-tin.mjs</code> khớp hoàn toàn với <code>giai/task2-do-mat-tin.txt</code> (0 dòng lệch qua <code>diff -u</code>) cho đủ 4 chế độ (<code>cut</code>, <code>blackhole</code>, <code>csr-memory</code>, <code>csr-redis</code>).</td></tr>
<tr><td>Nhiệm vụ 3 — At-least-once ack + retry + ack ngược chiều</td><td>2</td><td><code>kiem-thu.mjs 3</code> in <code>PASS (0 van de)</code>: tin <code>urgent</code> có ack, retry giữ đúng UUID với 1 dòng DB, vòng retry dừng ở lần thứ 3 và ném lỗi (<code>threw=true</code>), ack đa tab và lưu offline đều đúng.</td></tr>
<tr><td>Nhiệm vụ 4 — So 4 kho dedupe &amp; thanh toán an toàn khi sập</td><td>2</td><td><code>kiem-thu.mjs 4</code> in <code>PASS (0 van de)</code>: <code>setnx</code> và <code>unique</code> đạt <code>0</code> trùng trên 2 worker song song; sau cú sập trước <code>COMMIT</code> vẫn chỉ trừ <code>1</code> lần (<code>100000</code>).</td></tr>
<tr><td>Nhiệm vụ 5 — Hàng đợi async, <code>seq</code> 2 worker &amp; tải bù gap</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> in <code>PASS (0 van de)</code>: <code>inversions=0</code>, <code>diffPositions=0</code>, reorder buffer giao đủ <code>1..10</code> với <code>refetchCalls=1</code> và <code>pending=0</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Hybrid HTTP + Socket.IO, SSE nối lại &amp; bộ chọn</td><td>2</td><td><code>kiem-thu.mjs 6</code> và <code>all</code> in <code>4/4 nhiem vu PASS</code>: <code>201/200</code> rung chuông đúng 1 lần, gộp theo <code>id</code>, SSE <code>Last-Event-ID</code> nối từ <code>4,5</code>, ma trận quyết định đạt <code>6/6</code> và <code>8/8</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: &ge; 8/10, không để tiến trình chạy nền thừa và chỉ dùng cổng trong <code>19160–19168</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Đáp án mẫu Nhiệm vụ 1 — Bảng 5 nguyên nhân gốc &amp; 3 câu trả lời chẩn đoán:</strong></p>
<table>
<thead><tr><th>Sự cố</th><th>Triệu chứng trong <code>diagnose</code></th><th>Nguyên nhân gốc mẫu trong <code>reliability-gateway.mjs</code></th><th>Bài</th></tr></thead>
<tbody>
<tr><td>1. Ack &amp; retry</td><td><code>3a–3d</code> fail (<code>urgent</code> timeout, <code>acks=0</code>)</td><td><code>registerChatSendHandler</code> thoát sớm không gọi <code>ack()</code> khi <code>data.urgent</code> là <code>true</code> và ghi vào bảng <code>chat_messages_naive</code> không có <code>UNIQUE</code>; <code>sendChatWithRetry</code> chỉ gửi đúng 1 lần không có vòng lặp retry/backoff và không đọc <code>payload.messageId</code>; <code>notifyUserWithAck</code> dùng <code>emit()</code> bắn-rồi-quên thay vì <code>.timeout().emitWithAck()</code> và không gọi <code>onUndelivered</code>.</td><td>6.2</td></tr>
<tr><td>2. 4 kho dedupe</td><td>Cả 4 chế độ ghi <code>40</code> dòng (<code>trung=20</code>)</td><td><code>check-then-insert</code> để hở cửa sổ đua giữa <code>SELECT</code> và <code>INSERT</code> trên 2 worker; <code>map</code> giữ bộ nhớ riêng từng worker nên Worker 2 không thấy khoá của Worker 1; nhánh <code>setnx</code> khởi đầu thiếu <code>{ NX: true, EX: 3600 }</code> nên <code>redis.set</code> luôn thành công; nhánh <code>unique</code> khởi đầu lại SELECT-rồi-INSERT vào <code>orders_naive</code> thay vì <code>INSERT</code> nguyên tử vào <code>orders_unique</code>.</td><td>6.3</td></tr>
<tr><td>3. Sập thanh toán</td><td><code>4b</code> trừ <code>0</code>, <code>4c</code> trừ <code>200000</code></td><td>Ở <code>4b</code>, khoá Redis <code>SET NX</code> trước khi trừ tiền làm cú sập ngay sau <code>SET NX</code> khiến lần thử lại bị coi là trùng (trừ 0 đ). Ở <code>4c</code>, <code>processPaymentSafe</code> gọi <code>provider.charge({ amount })</code> thiếu <code>idempotencyKey: messageId</code>, nên khi sập trước <code>COMMIT</code>, SQLite <code>ROLLBACK</code> dòng cục bộ còn bên thanh toán giữ nguyên lần trừ 1 và trừ thêm 100.000 đ ở lần thử lại.</td><td>6.3</td></tr>
<tr><td>4. Thứ tự</td><td><code>inversions=11</code>, <code>diffPositions=20</code>, <code>[1,2,2,4,3,9,10]</code></td><td>Ở <code>5a</code>, <code>attachOrderedIngress</code> chạy các lệnh ghi DB <code>async</code> song song không có hàng đợi Promise theo socket, nên tin sau nhanh hơn hoàn tất trước tin đầu. Ở <code>5b</code>, <code>publishOrderedMessage</code> không gắn số <code>seq</code> đơn điệu toàn cụm nên mỗi worker giao tin cục bộ trước khi Redis chuyển tin worker kia sang. Ở <code>5c</code>, <code>createReorderBuffer</code> giao thẳng mọi gói, không bỏ trùng, không đệm và không gọi <code>onGapRefetch</code>.</td><td>6.4</td></tr>
<tr><td>5. Hybrid &amp; SSE</td><td><code>bellEvents=3</code>, <code>ids=[1,3,2,3]</code>, <code>status=501</code></td><td>Ở <code>6a</code>, <code>POST /api/messages</code> bỏ qua <code>Idempotency-Key</code>, ghi vào <code>hybrid_messages_naive</code> và rung chuông <code>message:new</code> lặp lại khi retry; ở <code>6b</code>, <code>mergeRealtimeAndHttpMessage</code> nối thẳng vào mảng không khử trùng/sắp theo <code>id</code>; ở <code>6c</code>, <code>/api/queue-stream</code> trả <code>501</code> thay vì SSE đọc <code>Last-Event-ID</code>; ở <code>6d</code>, hai hàm chọn trả giá trị cố định.</td><td>6.5</td></tr>
</tbody>
</table>
<ol>
<li><strong>Đáp án câu 1 (<code>3b</code>: timeout nhưng <code>dbRows=1</code>):</strong> Server đã ghi xong tin nhắn vào DB, chỉ gói ack bị mất trên đường trả về khiến client bị timeout. Điều này chứng tỏ <strong>không nhận được ack KHÔNG có nghĩa là server chưa xử lý</strong> — client không biết thao tác đã thành công hay chưa, nên mọi lần retry bắt buộc phải giữ đúng cùng một <code>messageId</code> và server phải khử trùng nguyên tử (<code>UNIQUE</code> + <code>ON CONFLICT DO NOTHING</code>).</li>
<li><strong>Đáp án câu 2 (<code>4b</code> so với <code>4c</code>: vì sao bọc <code>BEGIN ... ROLLBACK</code> vẫn trừ tiền hai lần):</strong> Giao dịch DB chỉ hoàn tác các dòng bên trong SQLite/Postgres, không thể hoàn tác cuộc gọi HTTP đã hoàn tất tới cổng thanh toán bên ngoài. Khi tiến trình sập sau <code>provider.charge()</code> và trước <code>COMMIT</code>, DB <code>ROLLBACK</code> làm mất dòng cục bộ trong khi cổng thanh toán đã trừ 100.000 đ; lần thử lại không gửi kèm <code>Idempotency-Key</code> nên bị trừ tiếp 100.000 đ nữa (tổng 200.000 đ). Ngược lại, đặt Redis <code>SET NX</code> trước khi trừ tiền (<code>4b</code>) lại làm mất luôn giao dịch (0 đ) nếu sập sau <code>SET NX</code>. Cách đúng là chuyển tiếp <code>messageId</code> làm <code>Idempotency-Key</code> sang nhà cung cấp <em>và</em> đặt <code>UNIQUE(message_id)</code> trong DB.</li>
<li><strong>Đáp án câu 3 (<code>5a</code>: 1 kết nối WebSocket/TCP nhưng DB lưu ngược <code>[12..1]</code>):</strong> TCP bảo đảm gói tin đến server đúng thứ tự <code>1..12</code> nên Socket.IO gọi listener <code>log:append</code> theo đúng thứ tự <code>1..12</code>. Tuy nhiên Socket.IO không <code>await</code> handler <code>async</code> xong rồi mới giao sự kiện tiếp theo — cả 12 lệnh <code>await</code> chạy đồng thời trên event loop. Vì tin 1 trễ 36 ms còn tin 12 chỉ trễ 3 ms, các lệnh ghi DB hoàn tất ngược thứ tự trừ khi ta xếp chúng tuần tự bằng hàng đợi Promise theo từng socket.</li>
</ol>
<p><strong>2. Lời giải đầy đủ Nhiệm vụ 2 — <code>chay/io-lab-6/giai/do-mat-tin.mjs</code>:</strong></p>
<pre><code class="language-javascript">// do-mat-tin.mjs — LOI GIAI cho Nhiem vu 2 (Bai 6.1: At-most-once &amp; connectionStateRecovery)
import net from 'node:net';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19160;
const SERVER_PORT = 19161;
const PROXY_PORT = 19162;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-mat-tin.mjs vuot qua 25 giay');
  process.exit(1);
}, 25000);
watchdog.unref();

function createTcpProxy(listenPort, targetPort) {
  let mode = 'pass';
  const pairs = new Set();
  const proxy = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = [clientSock, serverSock];
    pairs.add(pair);
    clientSock.on('data', (chunk) =&gt; { if (mode === 'pass' &amp;&amp; !serverSock.destroyed) serverSock.write(chunk); });
    serverSock.on('data', (chunk) =&gt; { if (mode === 'pass' &amp;&amp; !clientSock.destroyed) clientSock.write(chunk); });
    const cleanup = () =&gt; {
      pairs.delete(pair);
      if (!clientSock.destroyed) clientSock.destroy();
      if (!serverSock.destroyed) serverSock.destroy();
    };
    clientSock.on('error', cleanup);
    serverSock.on('error', cleanup);
    clientSock.on('close', cleanup);
    serverSock.on('close', cleanup);
  });
  return {
    start: () =&gt; new Promise((res, rej) =&gt; { proxy.once('error', rej); proxy.listen(listenPort, '127.0.0.1', () =&gt; res()); }),
    setMode: (nextMode) =&gt; { mode = nextMode; },
    cutAll: () =&gt; { for (const [a, b] of pairs) { a.destroy(); b.destroy(); } pairs.clear(); },
    close: () =&gt; new Promise((res) =&gt; { for (const [a, b] of pairs) { a.destroy(); b.destroy(); } pairs.clear(); proxy.close(() =&gt; res()); }),
  };
}

function formatMissingRange(total, receivedIds) {
  const seen = new Set(receivedIds);
  const missing = [];
  for (let i = 1; i &lt;= total; i++) if (!seen.has(i)) missing.push(i);
  if (!missing.length) return 'none';
  if (missing.length &gt; 2 &amp;&amp; missing[missing.length - 1] - missing[0] === missing.length - 1) {
    return &#96;&#36;{missing[0]}..&#36;{missing[missing.length - 1]}&#96;;
  }
  return missing.join(',');
}

async function waitForCount(arr, target, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (arr.length &lt; target &amp;&amp; Date.now() &lt; deadline) await sleep(15);
}

async function runScenario(name, { fault, csr, useRedis, redisUrl }) {
  const proxy = createTcpProxy(PROXY_PORT, SERVER_PORT);
  await proxy.start();

  let pub = null;
  let sub = null;
  const serverOpts = {
    pingInterval: 400,
    pingTimeout: 600,
    ...(csr ? { connectionStateRecovery: { maxDisconnectionDuration: 60000 } } : {}),
  };

  if (useRedis) {
    pub = createClient({ url: redisUrl });
    sub = pub.duplicate();
    pub.on('error', () =&gt; {});
    sub.on('error', () =&gt; {});
    await Promise.all([pub.connect(), sub.connect()]);
    serverOpts.adapter = createAdapter(pub, sub);
  }

  const io = new Server(SERVER_PORT, serverOpts);
  let serverErrors = 0;
  let serverReconnectRecovered = null;
  let connectionCount = 0;

  io.on('connection', (sk) =&gt; {
    connectionCount++;
    if (!sk.recovered) sk.join('user:1');
    if (connectionCount === 2) serverReconnectRecovered = sk.recovered;
    sk.on('error', () =&gt; { serverErrors++; });
  });

  const client = connectClient(&#96;http://127.0.0.1:&#36;{PROXY_PORT}&#96;, {
    transports: ['websocket'],
    reconnectionDelay: 150,
    reconnectionDelayMax: 150,
    randomizationFactor: 0,
  });

  const received = [];
  let disconnectReason = null;
  let clientReconnectRecovered = null;
  let connectEvents = 0;
  client.on('lab:alert', (msg) =&gt; received.push(msg.id));
  client.on('disconnect', (reason) =&gt; { if (!disconnectReason) disconnectReason = reason; });

  const firstConnect = new Promise((res) =&gt; client.once('connect', res));
  let resolveReconnect;
  const secondConnect = new Promise((res) =&gt; { resolveReconnect = res; });
  client.on('connect', () =&gt; {
    connectEvents++;
    if (connectEvents === 2) { clientReconnectRecovered = client.recovered; resolveReconnect(); }
  });

  await firstConnect;
  await sleep(60);

  let emitTrueCount = 0;
  const emitAlert = (id) =&gt; { if (io.to('user:1').emit('lab:alert', { id })) emitTrueCount++; };

  for (let id = 1; id &lt;= 10; id++) emitAlert(id);
  await waitForCount(received, 10);

  if (fault === 'cut') {
    const waitDisconnect = new Promise((res) =&gt; client.once('disconnect', res));
    proxy.setMode('blackhole');
    proxy.cutAll();
    await waitDisconnect;
    await sleep(40);
    for (let id = 11; id &lt;= 18; id++) emitAlert(id);
    await sleep(40);
    proxy.setMode('pass');
    await secondConnect;
    await sleep(60);
    for (let id = 19; id &lt;= 30; id++) emitAlert(id);
    await waitForCount(received, csr &amp;&amp; !useRedis ? 30 : 22);
  } else {
    const waitPingTimeout = new Promise((res) =&gt; client.once('disconnect', res));
    proxy.setMode('blackhole');
    for (let id = 11; id &lt;= 20; id++) { emitAlert(id); await sleep(25); }
    await waitPingTimeout;
    proxy.setMode('pass');
    proxy.cutAll();
    await secondConnect;
    await sleep(60);
    for (let id = 21; id &lt;= 30; id++) emitAlert(id);
    await waitForCount(received, 20);
  }

  await sleep(100);
  const uniqueSorted = [...new Set(received)].sort((a, b) =&gt; a - b);
  const missingCount = 30 - uniqueSorted.length;
  const missingRange = formatMissingRange(30, uniqueSorted);
  const adapterName = io.of('/').adapter.constructor.name;

  console.log(&#96;=== KICH BAN: &#36;{name} ===&#96;);
  console.log(&#96;adapter=&#36;{adapterName} | csr=&#36;{csr} | disconnect=&#36;{disconnectReason}&#96;);
  console.log(&#96;server: phat 30 | emit() tra true &#36;{emitTrueCount}/30 | loi server=&#36;{serverErrors}&#96;);
  console.log(&#96;reconnect: server.recovered=&#36;{serverReconnectRecovered} | client.recovered=&#36;{clientReconnectRecovered}&#96;);
  console.log(&#96;client: nhan &#36;{uniqueSorted.length}/30 | mat &#36;{missingCount} (&#36;{missingRange})&#96;);

  client.disconnect();
  await new Promise((res) =&gt; io.close(() =&gt; res()));
  if (sub) await sub.quit().catch(() =&gt; {});
  if (pub) await pub.quit().catch(() =&gt; {});
  await proxy.close();
}

async function main() {
  const redisProc = process.env.REDIS_URL
    ? { port: null, url: process.env.REDIS_URL, tat: async () =&gt; {} }
    : await batRedisTam(REDIS_PORT);
  const redisUrl = redisProc.url ?? &#96;redis://127.0.0.1:&#36;{redisProc.port}&#96;;
  try {
    await runScenario('cut', { fault: 'cut', csr: false, useRedis: false, redisUrl });
    await runScenario('blackhole', { fault: 'blackhole', csr: false, useRedis: false, redisUrl });
    await runScenario('csr-memory', { fault: 'cut', csr: true, useRedis: false, redisUrl });
    await runScenario('csr-redis', { fault: 'cut', csr: true, useRedis: true, redisUrl });
  } finally {
    await redisProc.tat();
  }
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>

<p><strong>3. Lời giải đầy đủ Nhiệm vụ 3–6 — <code>chay/io-lab-6/giai/reliability-gateway.mjs</code>:</strong></p>
<pre><code class="language-javascript">// reliability-gateway.mjs — LOI GIAI DAY DU cho LabFlow Live Desk (Sprint 6)
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

export async function sendChatWithRetry(socket, payload, opts = {}) {
  const { timeoutMs = 300, maxAttempts = 3, baseDelayMs = 80, onAttempt = () =&gt; {} } = opts;
  const messageId = payload.messageId ?? randomUUID();
  let lastErr = null;

  for (let attempt = 1; attempt &lt;= maxAttempts; attempt++) {
    onAttempt(attempt, messageId);
    try {
      const res = await socket.timeout(timeoutMs).emitWithAck('chat:send', { ...payload, messageId });
      return { ...res, messageId, attempts: attempt };
    } catch (err) {
      lastErr = err;
      if (attempt &lt; maxAttempts) await sleep(attempt * baseDelayMs);
    }
  }
  throw new Error(&#96;sendChatWithRetry exhausted after &#36;{maxAttempts} attempts: &#36;{lastErr?.message ?? 'unknown'}&#96;);
}

export function registerChatSendHandler(socket, db, opts = {}) {
  const { dbDelayMs = 0, dropFirstAck = false } = opts;
  let handledCount = 0;

  socket.on('chat:send', async (data, ack) =&gt; {
    handledCount++;
    try {
      if (!data?.messageId || typeof data.text !== 'string') {
        if (typeof ack === 'function') ack({ ok: false, error: 'invalid payload' });
        return;
      }
      if (dbDelayMs &gt; 0) await sleep(dbDelayMs);

      const info = db
        .prepare('INSERT INTO chat_messages (message_id, text) VALUES (?, ?) ON CONFLICT(message_id) DO NOTHING')
        .run(data.messageId, data.text);

      if (dropFirstAck &amp;&amp; handledCount === 1) return;

      if (info.changes &gt; 0) {
        if (typeof ack === 'function') ack({ ok: true, id: Number(info.lastInsertRowid), duplicate: false });
        return;
      }
      const existing = db.prepare('SELECT id FROM chat_messages WHERE message_id = ?').get(data.messageId);
      if (typeof ack === 'function') ack({ ok: true, id: existing.id, duplicate: true });
    } catch (err) {
      if (typeof ack === 'function') ack({ ok: false, error: err.message });
    }
  });
}

export async function notifyUserWithAck(io, userId, payload, opts = {}) {
  const { timeoutMs = 250, onUndelivered = async () =&gt; {} } = opts;
  try {
    const responses = await io.to(&#96;user:&#36;{userId}&#96;).timeout(timeoutMs).emitWithAck('notification:new', payload);
    if (Array.isArray(responses) &amp;&amp; responses.length &gt; 0) {
      return { delivered: true, ackCount: responses.length, responses, fallbackSaved: false };
    }
    await onUndelivered(userId, payload);
    return { delivered: false, ackCount: 0, responses: [], fallbackSaved: true };
  } catch {
    await onUndelivered(userId, payload);
    return { delivered: false, ackCount: 0, responses: [], fallbackSaved: true };
  }
}

export function createOrderDedupeHandler(mode, deps) {
  const { db, redis, ioDelayMs = 15 } = deps;
  const localSeen = new Map();

  return async function handleOrder(data) {
    const { messageId, amount } = data;

    if (mode === 'check-then-insert') {
      const existing = db.prepare('SELECT id FROM orders_naive WHERE mode = ? AND message_id = ?').get('check-then-insert', messageId);
      if (existing) return { ok: true, orderId: existing.id, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db.prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)').run('check-then-insert', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'map') {
      if (localSeen.has(messageId)) return { ok: true, orderId: localSeen.get(messageId), duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db.prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)').run('map', messageId, amount);
      const id = Number(info.lastInsertRowid);
      localSeen.set(messageId, id);
      return { ok: true, orderId: id, duplicate: false };
    }

    if (mode === 'setnx') {
      const acquired = await redis.set(&#96;dedupe:&#36;{messageId}&#96;, '1', { NX: true, EX: 3600 });
      if (!acquired) return { ok: true, orderId: null, duplicate: true };
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      const info = db.prepare('INSERT INTO orders_naive (mode, message_id, amount) VALUES (?, ?, ?)').run('setnx', messageId, amount);
      return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
    }

    if (mode === 'unique') {
      if (ioDelayMs &gt; 0) await sleep(ioDelayMs);
      try {
        const info = db.prepare('INSERT INTO orders_unique (message_id, amount) VALUES (?, ?)').run(messageId, amount);
        return { ok: true, orderId: Number(info.lastInsertRowid), duplicate: false };
      } catch (err) {
        if (/UNIQUE constraint failed/i.test(err.message)) {
          const existing = db.prepare('SELECT id FROM orders_unique WHERE message_id = ?').get(messageId);
          return { ok: true, orderId: existing.id, duplicate: true };
        }
        throw err;
      }
    }

    throw new Error(&#96;Che do khong ho tro: &#36;{mode}&#96;);
  };
}

export async function processPaymentSafe(payload, deps) {
  const { db, provider, crashBeforeCommit = false } = deps;
  const { messageId, amount } = payload;

  const already = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
  if (already) return { ok: true, paymentId: already.id, chargeId: already.charge_id, duplicate: true };

  // Chuyen chinh messageId lam Idempotency-Key qua bien gioi nha cung cap ben ngoai
  const charge = await provider.charge({ idempotencyKey: messageId, amount });

  db.exec('BEGIN');
  try {
    const info = db
      .prepare('INSERT INTO payments (message_id, amount, charge_id) VALUES (?, ?, ?) ON CONFLICT(message_id) DO NOTHING')
      .run(messageId, amount, charge.chargeId);
    if (crashBeforeCommit) throw new Error('CRASH_BEFORE_COMMIT');
    db.exec('COMMIT');

    if (info.changes &gt; 0) {
      return { ok: true, paymentId: Number(info.lastInsertRowid), chargeId: charge.chargeId, duplicate: false };
    }
    const row = db.prepare('SELECT id, charge_id FROM payments WHERE message_id = ?').get(messageId);
    return { ok: true, paymentId: row.id, chargeId: row.charge_id, duplicate: true };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function attachOrderedIngress(socket, persistFn) {
  let queue = Promise.resolve();
  socket.on('log:append', (item, ack) =&gt; {
    queue = queue
      .then(async () =&gt; {
        await persistFn(item);
        if (typeof ack === 'function') ack({ ok: true, seq: item.clientSeq });
      })
      .catch((err) =&gt; {
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      });
  });
}

export async function publishOrderedMessage(io, room, label, seqStore) {
  const seq = await seqStore.nextSeq(room);
  const msg = { seq, label };
  await seqStore.save(room, msg);
  io.to(room).emit('room:msg', msg);
  return msg;
}

export function createReorderBuffer(opts = {}) {
  const { onDeliver = () =&gt; {}, onGapRefetch = null, maxGap = 5 } = opts;
  let lastSeenSeq = 0;
  let bufferedEvents = 0;
  let maxBufferSize = 0;
  let refetchCalls = 0;
  let fetchingGap = false;
  const buffered = new Map();

  function push(msg) {
    if (typeof msg?.seq !== 'number') { onDeliver(msg); return; }
    if (msg.seq &lt;= lastSeenSeq) return;

    if (msg.seq === lastSeenSeq + 1) {
      onDeliver(msg);
      lastSeenSeq++;
      while (buffered.has(lastSeenSeq + 1)) {
        lastSeenSeq++;
        const nextMsg = buffered.get(lastSeenSeq);
        buffered.delete(lastSeenSeq);
        onDeliver(nextMsg);
      }
      return;
    }

    if (!buffered.has(msg.seq)) {
      buffered.set(msg.seq, msg);
      bufferedEvents++;
      if (buffered.size &gt; maxBufferSize) maxBufferSize = buffered.size;
    }

    if (msg.seq - lastSeenSeq &gt; maxGap &amp;&amp; typeof onGapRefetch === 'function' &amp;&amp; !fetchingGap) {
      fetchingGap = true;
      refetchCalls++;
      const fromSeq = lastSeenSeq + 1;
      const toSeq = msg.seq - 1;
      Promise.resolve(onGapRefetch(fromSeq, toSeq))
        .then((missed) =&gt; {
          fetchingGap = false;
          if (Array.isArray(missed)) {
            for (const m of [...missed].sort((a, b) =&gt; a.seq - b.seq)) push(m);
          }
        })
        .catch(() =&gt; { fetchingGap = false; });
    }
  }

  return {
    push,
    stats() {
      return { lastSeenSeq, bufferedEvents, maxBufferSize, pendingBufferSize: buffered.size, refetchCalls };
    },
  };
}

export function createHybridServer(db) {
  let io = null;
  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'POST' &amp;&amp; url.pathname === '/api/messages') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');
      const idemKey = req.headers['idempotency-key'];

      if (!idemKey || typeof idemKey !== 'string' || !idemKey.trim()) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'missing Idempotency-Key' }));
        return;
      }

      const info = db
        .prepare('INSERT INTO hybrid_messages (idem_key, text) VALUES (?, ?) ON CONFLICT(idem_key) DO NOTHING')
        .run(idemKey.trim(), parsed.text ?? '');

      if (info.changes &gt; 0) {
        const msg = { id: Number(info.lastInsertRowid), text: parsed.text ?? '' };
        io.to('lab:A201').emit('message:new', msg);
        res.writeHead(201, { 'content-type': 'application/json' });
        res.end(JSON.stringify(msg));
        return;
      }

      const existing = db.prepare('SELECT id, text FROM hybrid_messages WHERE idem_key = ?').get(idemKey.trim());
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: existing.id, text: existing.text, duplicate: true }));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/queue-stream') {
      const fromId = Number(req.headers['last-event-id'] ?? 0) || 0;
      res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' });
      for (let n = fromId + 1; n &lt;= 5; n++) {
        res.write(&#96;id: &#36;{n}&#92;ndata: &#36;{JSON.stringify({ slot: n, waiting: 10 - n })}&#92;n&#92;n&#96;);
      }
      res.end();
      return;
    }

    if (!url.pathname.startsWith('/socket.io')) { res.writeHead(404); res.end(); }
  });

  io = new Server(httpServer);
  io.on('connection', (sk) =&gt; { sk.join('lab:A201'); });
  return { httpServer, io };
}

export function mergeRealtimeAndHttpMessage(existingList, incomingMsg) {
  const byId = new Map();
  for (const m of existingList) byId.set(m.id, m);
  byId.set(incomingMsg.id, incomingMsg);
  return [...byId.values()].sort((a, b) =&gt; a.id - b.id);
}

const AT_MOST_ONCE_OK = new Set(['presence', 'typing', 'cursor', 'chart-tick', 'live-scoreboard']);
export function classifyAtMostOnce(feature) {
  return AT_MOST_ONCE_OK.has(feature) ? 'at-most-once-ok' : 'need-strong-delivery';
}

export function chooseTransport(spec) {
  const {
    needsServerPush = false, needsLowLatency = false, needsStrongDelivery = false,
    isFileUpload = false, oneWayOnly = false, preferHttpReliability = false,
  } = spec;
  if (isFileUpload) return 'http';
  if (!needsServerPush) return 'http';
  if (oneWayOnly &amp;&amp; !needsLowLatency &amp;&amp; !needsStrongDelivery) return 'sse';
  if (!needsStrongDelivery) return 'socket-no-ack';
  if (!needsLowLatency || preferHttpReliability) return 'hybrid';
  return 'socket-with-ack';
}</code></pre>
<p><strong>Kết quả nghiệm thu đã chạy thật (trích từ <code>chay/io-lab-6/giai/task-all-nghiem-thu.txt</code>):</strong></p>
<div class="out">=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Vì sao mỗi quyết định thiết kế đều cần thiết:</strong> (1) Sinh <code>messageId</code> một lần phía client trước vòng thử lại biến mọi lần retry thành thao tác lặp-lại-vô-hại (idempotent) thay vì tạo bản ghi mới; (2) dùng <code>UNIQUE</code> của SQLite kèm <code>ON CONFLICT DO NOTHING</code> đóng hẳn cửa sổ đua giữa hai worker mà kiểm-rồi-ghi để hở; (3) chuyển tiếp <code>messageId</code> làm <code>Idempotency-Key</code> sang cổng thanh toán bên ngoài ngăn trừ tiền hai lần khi tiến trình sập ngay trước <code>COMMIT</code>; (4) xếp hàng chuỗi Promise theo từng socket giữ nguyên thứ tự dây của TCP xuyên qua handler <code>async</code>, còn bộ đếm Redis <code>INCR</code> + reorder buffer đồng bộ lại thứ tự giữa hai worker; (5) mẫu Hybrid để HTTP gánh phần bền vững, mã trạng thái và idempotency, còn Socket.IO gọn nhẹ đúng vai chuông cửa.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Đo cái giá xếp hàng của tuỳ chọn client <code>{ retries: 3, ackTimeout: 500 }</code>:</strong> Viết một script nhỏ gửi 20 tin song song bằng <code>Promise.all</code> qua proxy TCP trễ 50 ms mỗi chiều — so sánh <code>emitWithAck</code> tự viết (chạy song song ~1 vòng đi-về) với tuỳ chọn <code>retries</code> có sẵn của client Socket.IO (xếp hàng tuần tự từng tin để giữ thứ tự, mất ~20 vòng đi-về). <strong>Đạt khi:</strong> bạn in ra tổng mili-giây của hai chế độ và giải thích đánh đổi giữa thông lượng và thứ tự.</li>
<li><strong>Vá lỗi 2 tab tạo 2 đơn <code>PENDING</code> của cuongthai.com bằng chỉ mục <code>UNIQUE</code> một phần:</strong> Tạo bảng <code>course_orders(id, user_id, course_id, status, idem_key)</code> kèm <code>CREATE UNIQUE INDEX uk_one_pending ON course_orders(user_id, course_id) WHERE status = 'PENDING'</code> trong <code>node:sqlite</code>, giả lập 2 tab bấm "Mua" cùng lúc với 2 <code>idem_key</code> <em>khác nhau</em>, và chứng minh chỉ có đúng 1 đơn <code>PENDING</code> được tạo trong khi một đơn đã <code>PAID</code> vẫn cho mua tiếp khoá khác bình thường. <strong>Đạt khi:</strong> hai yêu cầu đồng thời chỉ sinh 1 dòng và cả hai tab nhận lại cùng mã đơn.</li>
<li><strong>Đo trung vị độ trễ HTTP keep-alive vs HTTP kết nối mới vs Socket.IO <code>emitWithAck</code> qua proxy 50 ms:</strong> Tận dụng lại <code>createTcpProxy</code> thêm trễ 50 ms mỗi chiều (RTT 100 ms) để tái hiện phát hiện của Bài 6.5: HTTP POST giữ kết nối (keep-alive) tốn đúng 1 RTT (~100 ms) ngang bằng <code>emitWithAck</code> — khác biệt thật là ai được quyền nói trước (server push), không phải tốc độ thô. <strong>Đạt khi:</strong> bảng trung vị của bạn xác nhận HTTP ấm &approx; Socket.IO ack &lt; HTTP kết nối mới.</li>
<li><strong>Thử sập liên tiếp ở lần gọi thứ hai của <code>processPaymentSafe</code> (giữ <code>crashBeforeCommit: true</code>):</strong> Viết một script nhỏ gọi <code>processPaymentSafe</code> ba lần với cùng <code>messageId</code> — giữ <code>crashBeforeCommit: true</code> ở cả lần 1 và lần 2, chỉ tắt <code>crashBeforeCommit: false</code> ở lần 3, rồi in ra <code>provider.stats()</code> và số dòng trong bảng <code>payments</code>. Đối chiếu khi có và khi bỏ <code>idempotencyKey: messageId</code> để quan sát hành vi của <code>providerCharges</code> qua hai cú sập nối tiếp. <strong>Đạt khi:</strong> dù sập hai lần liên tiếp trước <code>COMMIT</code>, kết thúc lần 3 vẫn chỉ có <code>providerCharges=1</code> (<code>totalCharged=100000</code>) và đúng <code>1</code> dòng trong <code>payments</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Trong các dự án Node.js / Express / Socket.IO đi làm thật (dự án outsourcing ở FPT Software, hệ thống theo dõi đơn hàng, hay chính dịch vụ chat &amp; thanh toán của cuongthai.com), lỗi Chương 6 tạo ra những ticket nặng nề nhất: "nhắn tin trên 4G bị mất trắng", "khách bị trừ tiền hai lần đúng lúc deploy", hay "hai tab hiện thứ tự tin khác nhau". Người phỏng vấn backend rất thích hỏi về bảo đảm giao tin vì nó phân biệt ngay người chỉ biết gọi <code>socket.emit()</code> với kỹ sư hiểu hệ phân tán.</p>
<ul>
<li><strong>Câu 1: "Socket.IO chạy trên WebSocket/TCP vốn bảo đảm thứ tự và độ tin cậy, sao tin nhắn vẫn có thể mất hoặc đảo thứ tự?"</strong><br /><em>Gợi ý trả lời:</em> TCP chỉ bảo đảm thứ tự byte <em>trong một kết nối đang sống</em>. Khi kết nối đứt giữa chừng, gói tin nằm trong send buffer biến mất không lỗi (at-most-once). Thứ tự còn vỡ ở handler <code>async</code> ghi DB song song, giữa nhiều tab trình duyệt, giữa nhiều worker qua Redis pub/sub và sau khoảng trống reconnect.</li>
<li><strong>Câu 2: "Làm sao chống trừ tiền hai lần nếu server sập đúng lúc vừa gọi xong API Stripe/thanh toán nhưng chưa kịp <code>COMMIT</code> vào DB?"</strong><br /><em>Gợi ý trả lời:</em> Transaction của DB chỉ hoàn tác dòng trong DB, không hoàn tác được HTTP call ra bên ngoài. Client phải tạo một UUID v4 duy nhất trước khi gửi, backend chuyển tiếp khoá đó làm <code>Idempotency-Key</code> sang cổng thanh toán để lần thử lại nhận kết quả cũ thay vì trừ mới, đồng thời đặt ràng buộc <code>UNIQUE(message_id)</code> trong DB để ghi nhận đúng một lần.</li>
<li><strong>Câu 3: "Tại sao cuongthai.com chọn gửi tin chat bằng HTTP POST thay vì <code>socket.emitWithAck('chat:send')</code>?"</strong><br /><em>Gợi ý trả lời:</em> Đó là mẫu Hybrid: HTTP POST có sẵn mã trạng thái chuẩn, middleware, <code>Idempotency-Key</code> retry, debug dễ bằng curl/Network tab, và khi bật keep-alive độ trễ cũng chỉ 1 RTT ngang ack của Socket.IO. Sau khi lưu xong vào Postgres, server mới phát một sự kiện Socket.IO như chiếc chuông cửa để đẩy tin tức thì tới các socket khác trong phòng.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">At-most-once (giao tối đa một lần)</span><span class="v">Mặc định bắn-rồi-quên của Socket.IO: tin đến 0 hoặc 1 lần, không thử lại, không báo lỗi khi mất lúc đứt kết nối.</span></div>
<div class="kv"><span class="k">At-least-once (giao ít nhất một lần)</span><span class="v">Dựng bằng <code>timeout().emitWithAck()</code> + vòng thử lại có backoff; bảo đảm tới nơi sau lỗi mạng tạm nhưng chắc chắn có thể phát sinh bản trùng.</span></div>
<div class="kv"><span class="k">Exactly-once (đúng một lần qua lớp khử trùng)</span><span class="v">At-least-once kết hợp kho khử trùng nguyên tử (DB <code>UNIQUE</code>, Redis <code>SET NX EX</code>) và <code>Idempotency-Key</code> tại mọi điểm gây tác dụng phụ.</span></div>
<div class="kv"><span class="k">Idempotency-Key / <code>messageId</code> (khoá lặp-lại-vô-hại)</span><span class="v">UUID v4 sinh một lần phía client trước vòng thử lại để server và cổng thanh toán nhận ra các bản lặp của cùng một thao tác.</span></div>
<div class="kv"><span class="k"><code>connectionStateRecovery</code> (hồi phục trạng thái kết nối)</span><span class="v">Bộ đệm phát lại chiều server → client từ Socket.IO &ge; 4.6; chạy trên <code>SessionAwareAdapter</code> và Redis Streams, KHÔNG hỗ trợ <code>@socket.io/redis-adapter</code> cổ điển.</span></div>
<div class="kv"><span class="k">Sequence number &amp; reorder buffer (số thứ tự &amp; bộ đệm sắp lại)</span><span class="v">Bộ đếm tăng đơn điệu theo phòng (DB tự tăng hoặc Redis <code>INCR</code>) kết hợp <code>Map</code> phía client để sắp lại tin đến sớm và tải bù khi gap lớn.</span></div>
<div class="kv"><span class="k">Hybrid pattern (mẫu lai HTTP + Socket.IO)</span><span class="v">HTTP POST kèm <code>Idempotency-Key</code> để ghi bền vững vào DB, còn Socket.IO chỉ bấm chuông realtime; client gộp hai nguồn theo <code>id</code>.</span></div>
<div class="kv"><span class="k">Server-Sent Events — SSE (sự kiện đẩy từ server qua HTTP)</span><span class="v">Chuẩn HTTP đẩy một chiều (<code>text/event-stream</code>) tích hợp sẵn nối lại từ mốc cũ bằng header <code>Last-Event-ID</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>emit()</code> mặc định của Socket.IO là at-most-once bắn-rồi-quên: cắt TCP hay hố đen mạng đều làm mất tin dù <code>emit()</code> vẫn trả <code>true</code>, còn <code>connectionStateRecovery</code> tự rơi về <code>recovered=false</code> khi gắn <code>@socket.io/redis-adapter</code> cổ điển.</li>
<li>At-least-once cần <code>.timeout(ms).emitWithAck()</code>, một UUID v4 sinh phía client giữ nguyên qua các lần retry có chặn + backoff, và handler server luôn gọi <code>ack()</code> ở mọi nhánh.</li>
<li>Exactly-once nằm ở tầng ứng dụng: ràng buộc <code>UNIQUE</code> của DB vượt trội kiểm-rồi-ghi và <code>Map</code> cục bộ trên cụm nhiều worker, còn thanh toán bắt buộc chuyển tiếp <code>messageId</code> làm <code>Idempotency-Key</code> sang nhà cung cấp bên ngoài.</li>
<li>Thứ tự chỉ giữ được trong một kết nối TCP đang sống — vỡ ngay ở handler <code>async</code> không xếp hàng và giữa 2 worker qua Redis pub/sub; vá bằng hàng đợi Promise theo socket, <code>seq</code> đơn điệu toàn cụm và reorder buffer có tải bù gap.</li>
<li>Dùng HTTP cho CRUD/upload/thanh toán, SSE (<code>Last-Event-ID</code>) cho luồng đẩy một chiều, Socket.IO không ack cho giao diện tạm thời (presence/typing), và mẫu Hybrid (ghi qua HTTP + chuông Socket.IO) cho tính năng realtime không được phép mất dữ liệu.</li>
</ul>

<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tài liệu gốc về bảo đảm giao tin (delivery guarantees), hồi phục trạng thái kết nối, ack và tính tương thích của từng adapter.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Chữ ký đầy đủ cho <code>io.to().timeout().emitWithAck()</code>, cấu hình <code>connectionStateRecovery</code> và handler phía server.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">API phía client cho <code>socket.timeout().emitWithAck()</code>, thuộc tính <code>socket.recovered</code> và tuỳ chọn <code>retries</code> / <code>ackTimeout</code>.</span></span>
</a>
</div>
`,
};
