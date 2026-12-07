/**
 * socket-io — 🧪 Lab 5 — Redis Adapter, Cluster API & Scale Checklist (LabFlow Live Desk) / 🧪 Lab 5 — Redis Adapter, API cụm và checklist scale (LabFlow Live Desk)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-5.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-5/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 5 — Redis Adapter, Cluster API & Scale Checklist (LabFlow Live Desk)|||🧪 Lab 5 — Redis Adapter, API cụm và checklist scale (LabFlow Live Desk)",
  slug: "io-lab-5",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay dựng cụm 3 worker Socket.IO 4.8.3 + Redis, soi kênh pub/sub thật, chẩn đoán và vá 5 nhóm sự cố Chương 5: broadcast 1/N, 4 method Adapter API xuyên worker, 3 failure mode Redis + bẫy gắn muộn mất room, graceful shutdown SIGTERM + metrics cân bằng tải và chọn đúng adapter theo 3 câu hỏi.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Hands-on Lab · Redis Adapter &amp; Cluster</span>
<h2>Scaling LabFlow Live Desk to 3 workers with Redis adapter, cross-worker Adapter API, failure resilience, and graceful shutdown</h2>
<p class="lead">Exam week at FPTU is approaching and your team scales LabFlow Live Desk from 1 Node.js process to 3 workers behind a load balancer. On the very first staging rehearsal, a broadcast from Worker 2 reaches only 2/6 students in room <code>lab:A201</code>, the admin online counter reports 1/3 of reality, banning a hijacked account leaves 2/3 browser tabs alive and receiving private messages, attaching the Redis adapter late wipes existing rooms, a brief Redis restart floods 28 missing-error-handler warnings while health checks still report "ok", and every rolling deploy hangs on <code>SIGTERM</code> until <code>SIGKILL</code> kills the worker. In this lab, you build and inspect a real 3-worker cluster, observe live Redis pub/sub channels, and diagnose and fix all five Chapter 5 incidents in Node.js + Socket.IO 4.8.3 + Redis.</p>

<h3>🎬 Scenario</h3>
<p>After hardening connection lifecycles in <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a>, transport and sticky sessions in <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a>, rooms/namespaces and broadcasting in <a href="/courses/socket-io/learn?lessonSlug=io-lab-3">Lab 3</a>, and presence/typing/read receipts in <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a>, your team moves into <strong>LabFlow Live Desk (Sprint 5)</strong> in multi-process cluster mode. Recall from <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Lesson 2.3</a>: sticky sessions pin a client's HTTP long-polling handshake and WebSocket upgrade to one worker so Engine.IO does not reject requests with HTTP 400 (<code>"Session ID unknown"</code>) — sticky sessions do <em>not</em> relay broadcasts across workers. During the 3-worker staging rehearsal, QA and Ops open five urgent tickets:</p>
<ul>
<li><strong>Incident 1 (Silent 1/N broadcast loss &amp; opaque pub/sub channels — Lesson 5.1):</strong> <code>createLabWorker()</code> skips calling <code>await attachRedisAdapter(io, ...)</code> unless a test-only flag is passed. All three workers silently run the default in-memory <code>Adapter</code> with zero errors thrown, so <code>io.to('lab:A201').emit(...)</code> from Worker 2 reaches only the 2/6 students connected to Worker 2.</li>
<li><strong>Incident 2 (Four worker-local APIs lying silently — Lesson 5.2):</strong> Four cluster features still use single-process APIs: the online counter reads local <code>io.of('/').sockets.size</code> (reporting 2 instead of 6), online lookup reads local <code>adapter.rooms.get('user:102')</code> (returning <code>false</code> when the student sits on Worker 2), adding user 42's three tabs to <code>vip:mentor</code> loops only local sockets, force-logout disconnects only Worker 1's tab while tabs on Workers 2 and 3 keep receiving private messages, and <code>collectClusterStats()</code> forgets the calling worker's own stats and swallows timeouts as <code>{ complete: true, totalSockets: 0 }</code>.</li>
<li><strong>Incident 3 (Redis failure modes, late-attach room wipe &amp; blind health check — Lesson 5.3):</strong> <code>attachRedisAdapter()</code> copies a fire-and-forget <code>void (async () =&gt; ...)()</code> loop with unbounded retries and no <code>'error'</code> listeners on duplicated <code>pub</code>/<code>sub</code> clients. When Redis is down at boot and starts 400 ms later, the late <code>io.adapter(createAdapter(...))</code> swaps in an empty adapter and <strong>wipes</strong> live room <code>user:7</code>. During a Redis restart, 28 <code>missing 'error' handler</code> warnings fire while <code>getAdapterHealth()</code> keeps reporting <code>healthy: true</code>.</li>
<li><strong>Incident 4 (Broken scale checklist: SIGTERM hang &amp; missing per-worker KPIs — Lesson 5.4):</strong> On <code>SIGTERM</code> (as during <code>docker stop</code> in a rolling deploy), the worker calls <code>httpServer.close()</code> without closing Socket.IO first. Open WebSocket connections pin the HTTP server open until the grace period expires and <code>SIGKILL</code> terminates it. Meanwhile, per-worker metrics return zeros and <code>computeClusterBalance()</code> fails to flag sticky imbalance (<code>[150, 0, 150]</code>) after a worker restart.</li>
<li><strong>Incident 5 (Reflexive "always Redis" &amp; silent config drift — Lesson 5.5):</strong> When <code>REDIS_URL</code> points to a dead port, startup logs still claim <code>degraded: false</code> even though the server fell back to in-memory <code>Adapter</code>. And <code>recommendAdapter()</code> unconditionally returns Redis even for a single process, a single-machine <code>node:cluster</code> deployment, or a modest-traffic multi-machine app already running Postgres.</li>
</ul>

<div class="note-ct">Every bug in this lab comes straight from real measurements on <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + <code>@socket.io/redis-adapter</code> 8.3.0 + <code>redis</code> 4.7.1): <code>src/socket/messaging.socket.ts:263-276</code> calls <code>void attachRedisAdapter(io)</code> with an unbounded <code>reconnectStrategy</code> (wiping joined rooms when Redis boots after the backend, while <code>base.duplicate()</code> omits <code>'error'</code> listeners); <code>src/socket/call.socket.ts:161</code> reads local <code>io.sockets.adapter.rooms.get(...)</code> instead of <code>fetchSockets()</code>; <code>kiemDuyetAdmin.service.ts:120</code> and <code>dataRights.service.ts:137</code> call <code>disconnectSockets(true)</code> on ban/deletion whereas <code>changePassword</code> in <code>auth.service.ts</code> has zero calls; and <code>src/index.ts:822</code> calls <code>server.close(...)</code> without <code>io.close()</code>, hanging every container stop for 10 seconds until Docker sends <code>SIGKILL</code>.</div>

<p><strong>Everyday mental model:</strong> A <strong>Redis adapter</strong> is a switchboard linking three campus buildings — without it, an intercom announcement in Building 2 is heard only inside Building 2. Reading local <code>io.of('/').sockets.size</code> is asking the guard at Gate A "how many students are on campus?" — they can count only Gate A — whereas asking across the adapter radios all three gates and sums the result. A <strong>RemoteSocket</strong> handle has no <code>.on()</code> because you can radio a <em>command</em> ("move user 42 into VIP") across processes, but you cannot serialize a JavaScript closure over Redis to sit inside another worker's event loop. <strong>Revoking tokens in the DB</strong> disables the front-desk keycard for future entries, while <strong>cross-worker disconnect</strong> escorts an already-seated intruder out of every building immediately. <strong>Attaching an adapter late</strong> swaps the live attendance sheet for a blank notebook while everyone is still sitting in their seats. Finally, <strong>graceful shutdown</strong> closes WebSockets first so clients reconnect cleanly to healthy workers before the process drains DB work and exits <code>0</code>.</p>

<p><strong>Chapter 5 lessons practiced in this lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1 Why Redis adapter</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2 Adapter API: four cross-worker methods</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3 Failure mode: Redis down</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">5.4 Scale checklist: five items before adding a worker</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">5.5 Alternatives to Redis adapter</a>. <em>Cross-course reading:</em> <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-4-scale-adapter-backpressure">Node.js 11.4 Multi-process &amp; adapter</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2 Graceful shutdown</a>, and <a href="/courses/authentication/learn?lessonSlug=auth-5-4-danh-sach-thiet-bi">Authentication 5.4 Device revocation</a>. <strong>Estimated time:</strong> 90–110 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 5 cluster incidents</span><span class="lz-d">Run <code>kiem-thu.mjs diagnose</code> on untouched starter code, fill in the 5-row root-cause table, and answer 3 diagnostic questions.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Benchmark 3 workers &amp; pub/sub</span><span class="lz-d">Complete starter <code>do-cum-redis.mjs</code> in two steps (2a: <code>2/6</code> vs <code>6/6</code>; 2b: channel inspection &amp; 200-sample latency) on ports <code>19188–19191</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Attach adapter &amp; 4 cluster APIs</span><span class="lz-d">Wire Redis adapter before <code>listen()</code> and replace four local lies with cross-worker Adapter API behavior.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Survive 3 Redis failure modes</span><span class="lz-d">Prevent late-attach room wipes with bounded startup connect, silence missing <code>'error'</code> warnings, observe <code>CLIENT PAUSE</code> vs restart, and build <code>getAdapterHealth()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Graceful SIGTERM &amp; KPIs</span><span class="lz-d">Practice Steps 4–5 of the 5.4 checklist: clean socket shutdown before exit, pending-op drain, per-worker counters, and <code>max/min</code> balance detection.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Swap &amp; select the right adapter</span><span class="lz-d">Log <code>{ configured, actual, degraded }</code> across <code>memory</code>/<code>redis</code>, implement Lesson 5.5's exact 3-question selector, and pass 4/4 suites.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Clients (<code>socket.io-client</code> 4.8.3)</span><span class="lz-v">6 students split across 3 workers (room <code>lab:A201</code>) + 3 tabs for user 42 (<code>user:42</code>) + 6 WebSocket clients testing auto-reconnect on <code>SIGTERM</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3 Worker Processes (<code>cluster-gateway.mjs</code>)</span><span class="lz-v">3 isolated <code>fork()</code> Node processes on ports <code>19181–19183</code>, each keeping local <code>rooms</code>, its own metrics counters, and a <code>SIGTERM</code> handler.</span></div>
<div class="lz-layer"><span class="lz-k">Adapter &amp; Health Layer (<code>@socket.io/redis-adapter</code> 8.3.0)</span><span class="lz-v">Dedicated <code>pubClient</code> + <code>subClient</code> (both with <code>'error'</code> listeners), MessagePack pub/sub channels (<code>socket.io#/#room#</code>), bounded startup attach, and <code>getAdapterHealth()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Temp Local Redis (<code>redis-server</code> 8.2.2)</span><span class="lz-v">Isolated <code>127.0.0.1</code> instances on ports <code>19180</code> (main cluster), <code>19186</code> (fault injection: late start, <code>CLIENT PAUSE</code>, restart), and <code>19188</code> (Task 2 benchmark).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to:</p>
<ul>
<li>Run a real multi-process 3-worker Socket.IO cluster, reproduce silent 1/N broadcast loss without an adapter, inspect live MessagePack pub/sub channels (<code>socket.io#/#lab:A201#</code> vs <code>socket.io#/#</code>) and <code>PUBSUB NUMSUB</code>, and measure Redis pub/sub latency overhead.</li>
<li>Replace all four silently misleading local APIs with cross-worker Adapter API behavior (cluster-wide online count, cross-worker user lookup with <code>RemoteSocket</code> snapshot semantics, cross-worker room updates, cluster-wide force-logout, and inter-worker RPC with partial timeout handling).</li>
<li>Prevent late-attach room wipes with a bounded startup connection timeout, eliminate missing <code>'error'</code> listener warnings on <code>pub</code>/<code>sub</code>, distinguish Redis <code>CLIENT PAUSE</code> from Redis restart, and expose truthful health signals via <code>getAdapterHealth()</code>.</li>
<li>Practice <strong>Steps 2, 4, and 5</strong> of the 5-step scale checklist from <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">Lesson 5.4</a> hands-on — Redis adapter attached (Tasks 2–4), per-worker metrics &amp; <code>max/min</code> balance tracking (Task 5), and graceful <code>SIGTERM</code> shutdown avoiding <code>SIGKILL</code> (Task 5) — while building on <strong>Step 3</strong> (<code>user:&#36;{userId}</code> rooms already wired in <code>createLabWorker</code>, full Redis presence in <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a>) and keeping <strong>Step 1</strong> (sticky sessions preventing HTTP 400 on polling handshake, practiced in <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> / <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Lesson 2.3</a>; this lab connects directly to worker ports via WebSocket-only transport to isolate Steps 2, 4, and 5).</li>
<li>Swap adapters via one config flag with <code>{ configured, actual, degraded }</code> mismatch logging and choose accurately among in-memory, cluster-adapter, Redis adapter, and Postgres adapter using Lesson 5.5's exact three decision questions.</li>
</ul>
<div class="callout ok"><p><strong>Done when (entire lab):</strong></p>
<ul>
<li>Task 1: running <code>kiem-thu.mjs diagnose</code> on unmodified starter code prints <code>0/4 nhiem vu PASS</code>, and you complete the 5-row root-cause table plus all 3 diagnostic questions before editing code.</li>
<li>Task 2: running your completed <code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code> and diffing its non-<code>p50=</code> lines against <code>chay/io-lab-5/giai/task2-do-cum.txt</code> produces zero diff (exit code <code>0</code>), and both <code>p50=</code> lines confirm <code>nhan 200/200</code>.</li>
<li>Tasks 3–6: running <code>node chay/io-lab-5/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>.</li>
<li>All servers and temporary Redis instances use only ports <code>19180–19191</code> (within <code>19150–19199</code>) and exit cleanly with no stray background processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>System requirements:</strong> Node.js 22+ and local <code>redis-server</code> on your PATH (so the test harness can start, stop, and restart temporary Redis instances on ports <code>19180</code>, <code>19186</code>, and <code>19188</code> — no Docker needed):</p>
<ul>
<li><strong>macOS:</strong> <code>brew install redis</code> (adds <code>redis-server</code> to PATH).</li>
<li><strong>Ubuntu / Debian Linux:</strong> <code>sudo apt install redis-server</code>.</li>
<li><strong>Windows:</strong> install Redis inside <strong>WSL2 (Ubuntu)</strong> with <code>sudo apt install redis-server</code> and run the lab inside the WSL2 terminal. (Task 4 — and therefore <code>diagnose</code> and <code>all</code> — stops and restarts temporary Redis on port <code>19186</code>, so local <code>redis-server</code> is required for the full suite; Tasks 2, 3, and 6 read <code>REDIS_URL=redis://127.0.0.1:6379</code> if you point them at an existing Redis, and Task 5 needs no Redis at all.)</li>
</ul>
<p>No browser is needed. All expected outputs below were captured live on the authoring machine (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, <code>redis-server</code> 8.2.2) — your machine's <code>p50</code> millisecond numbers in Task 2 will vary slightly, while every packet count, channel name, health reason, exit code, and PASS/FAIL line is deterministic.</p>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-5/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-5 starter kit (3 starter files + 1 shared helper)
mkdir -p lab-io-5 &amp;&amp; cd lab-io-5
mkdir -p chay/io-lab-5/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-5",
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

cat &gt; chay/io-lab-5/khoi-dau/cluster-gateway.mjs &lt;&lt;'EOF'
// cluster-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 5)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export const DEFAULT_CONNECT_TIMEOUT_MS = 1200;
export const DEFAULT_REQUESTS_TIMEOUT_MS = 700;

// ============================================================================
// NHIEM VU 3, 4 &amp; 6 (Bai 5.1, 5.3, 5.5): Gan Redis adapter an toan, tranh gan muon
// ============================================================================
export async function attachRedisAdapter(io, opts = {}) {
  const {
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    logger = () =&gt; {},
  } = opts;

  const readyState = { pubReady: false, subReady: false, errorCount: 0 };

  if (adapter === 'memory') {
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'memory', actual, degraded: false });
    return {
      configured: 'memory',
      actual,
      degraded: false,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }

  // TODO (Nhiem vu 3, 4 &amp; 6):
  // Ma khoi dau chep dung 3 loi that da do o Bai 5.1 &amp; 5.3:
  // 1) Dung &#96;void (async () =&gt; ...)&#96; khong await -&gt; server mo cong truoc khi adapter gan xong,
  //    va neu Redis tat luc khoi dong roi len muon 400ms sau, adapter gan muon se XOA SACH room dang co!
  // 2) &#96;pub = base.duplicate()&#96;, &#96;sub = base.duplicate()&#96; KHONG co listener 'error' rieng -&gt;
  //    phat canh bao "missing 'error' handler on this Redis client" khi Redis ngat!
  // 3) Khong xu ly &#96;fallback: 'fail-fast'&#96; va luon bao &#96;degraded: false&#96; du thuc te dang chay 'Adapter'!
  //
  // Cach sua:
  // - Tao pubClient + subClient, gan listener 'error', 'ready', 'reconnecting', 'end' cho CA HAI.
  // - Dung co startupPhase / startupAborted + Promise.race voi connectTimeoutMs de cho ket noi
  //   TRUOC khi tra ve; neu het gio thi ngat bo pub/sub ngay de KHONG BAO GIO gan muon.
  // - Neu that bai: &#96;fallback === 'fail-fast'&#96; thi throw; &#96;fallback === 'memory'&#96; thi log
  //   &#96;{ msg: '[socket] adapter', configured: 'redis', actual, degraded: true, error }&#96; va tra ve degraded: true.
  // - Neu thanh cong: goi &#96;io.adapter(createAdapter(pubClient, subClient, { requestsTimeout }))&#96;
  //   va tra ve &#96;{ configured: 'redis', actual, degraded: false, pubClient, subClient, readyState, close }&#96;.
  let base = null;
  let pub = null;
  let sub = null;
  const handle = {
    configured: 'redis',
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState,
    close: async () =&gt; {
      for (const c of [pub, sub, base]) {
        if (!c) continue;
        try {
          if (c.isOpen) await c.disconnect();
        } catch {}
      }
    },
  };

  void (async () =&gt; {
    try {
      base = createClient({
        url: redisUrl,
        socket: { reconnectStrategy: (retries) =&gt; Math.min(retries * 40, 200) },
      });
      base.on('error', () =&gt; {
        readyState.errorCount++;
      });
      await base.connect();
      pub = base.duplicate();
      sub = base.duplicate();
      await Promise.all([pub.connect(), sub.connect()]);
      io.adapter(createAdapter(pub, sub, { requestsTimeout }));
      handle.pubClient = pub;
      handle.subClient = sub;
      handle.actual = io.of('/').adapter.constructor.name;
    } catch {}
  })();

  logger({ msg: '[socket] adapter', configured: 'redis', actual: handle.actual, degraded: false });
  return handle;
}

// ============================================================================
// NHIEM VU 4 (Bai 5.3): Tin hieu suc khoe adapter cho monitoring / /health
// ============================================================================
export function getAdapterHealth(io, adapterHandle) {
  // TODO (Nhiem vu 4):
  // Ma hong: luon tra ve healthy: true, degraded: false — Ops mu tit khi Redis chet hoac roi ve in-memory.
  // Cach sua:
  // - Doc nguon su that &#96;actual = io.of('/').adapter.constructor.name&#96;.
  // - Neu configured === 'memory': healthy: true, degraded: false, reason: 'single-instance-memory'.
  // - Neu configured === 'redis': kiem &#96;actual === 'RedisAdapter'&#96;, &#96;pubReady = Boolean(pubClient?.isReady)&#96;,
  //   &#96;subReady = Boolean(subClient?.isReady)&#96;.
  //   healthy = attached &amp;&amp; pubReady &amp;&amp; subReady; degraded = !healthy;
  //   reason = healthy ? 'ok' : (!attached ? 'fallback-in-memory' : 'redis-disconnected').
  return {
    configured: adapterHandle?.configured ?? 'memory',
    actual: io.of('/').adapter.constructor.name,
    healthy: true,
    degraded: false,
    pubReady: false,
    subReady: false,
    reason: 'ok',
  };
}

// ============================================================================
// NHIEM VU 3 (Bai 5.2): Bon method Adapter API noi that xuyen worker
// ============================================================================
export async function getClusterOnlineCount(io) {
  // TODO (Nhiem vu 3):
  // Ma hong: doc Map cuc bo &#96;io.of('/').sockets.size&#96; -&gt; trong cum 3 worker chi dem ~1/3!
  // Cach sua: dung &#96;await io.fetchSockets()&#96; va tra ve &#96;.length&#96;.
  return io.of('/').sockets.size;
}

export async function isUserOnlineCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong (giong loi that call.socket.ts:161): doc &#96;adapter.rooms.get('user:' + userId)&#96; cuc bo -&gt;
  // goi hut khi nguoi nhan nam o worker khac!
  // Cach sua: dung &#96;await io.in('user:' + userId).fetchSockets()&#96; va kiem &#96;.length &gt; 0&#96;.
  const localRoom = io.of('/').adapter.rooms.get(&#96;user:&#36;{userId}&#96;);
  return Boolean(localRoom &amp;&amp; localRoom.size &gt; 0);
}

export async function setUserRoleRoom(io, userId, room, join = true) {
  // TODO (Nhiem vu 3):
  // Ma hong: lap socket cuc bo -&gt; 2/3 tab cua user o worker khac khong duoc vao/roi room!
  // Cach sua: dung &#96;io.in('user:' + userId).socketsJoin(room)&#96; / &#96;.socketsLeave(room)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      if (join) s.join(room);
      else s.leave(room);
    }
  }
}

export async function forceLogoutUserCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong: chi ngat socket cuc bo -&gt; tab o worker 2 va 3 van song va nhan tin rieng sau lenh cam!
  // Cach sua: dung &#96;io.in('user:' + userId).disconnectSockets(true)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      s.disconnect(true);
    }
  }
}

export async function collectClusterStats(io, localStats) {
  // TODO (Nhiem vu 3):
  // Ma hong:
  // 1) Goi serverSideEmitWithAck('worker:stats') nhung QUEN cong localStats (serverSideEmit chi hoi worker KHAC).
  // 2) Khi mot worker cham qua timeout, nuot loi va tra ve &#96;{ complete: true, totalSockets: 0 }&#96;!
  // Cach sua:
  // - Khi thanh cong: gop &#96;[localStats, ...remote]&#96;, sap xep theo workerId, tinh &#96;totalSockets&#96;,
  //   tra ve &#96;{ complete: true, respondingWorkers: workers.length, totalSockets, workers }&#96;.
  // - Khi catch (err): lay ket qua tung phan tu &#96;Array.isArray(err?.responses) ? err.responses : []&#96;,
  //   gop voi &#96;localStats&#96;, dat &#96;complete: false&#96; va giu &#96;error: err?.message ?? 'timeout'&#96;.
  try {
    const remote = await io.serverSideEmitWithAck('worker:stats');
    const workers = [...remote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return { complete: true, respondingWorkers: workers.length, totalSockets, workers };
  } catch {
    return { complete: true, respondingWorkers: 0, totalSockets: 0, workers: [] };
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 5.4): Per-worker metrics, balance ratio &amp; Graceful shutdown
// ============================================================================
export function createWorkerMetrics(io, workerId) {
  // TODO (Nhiem vu 5):
  // Ma hong: khong dem events_in, events_out va tra ve 0 cho connected.
  // Cach sua:
  // - Nghe &#96;io.on('connection', (socket) =&gt; socket.onAny(() =&gt; { eventsIn++; }))&#96;.
  // - trackEventOut(n = 1) cong vao eventsOut.
  // - snapshot() tra &#96;{ workerId, socket_io_connected: io.engine.clientsCount, socket_io_events_in: eventsIn, socket_io_events_out: eventsOut }&#96;.
  return {
    trackEventOut: () =&gt; {},
    snapshot: () =&gt; ({
      workerId,
      socket_io_connected: 0,
      socket_io_events_in: 0,
      socket_io_events_out: 0,
    }),
  };
}

export function computeClusterBalance(counts) {
  // TODO (Nhiem vu 5):
  // Ma hong: luon tra ratio: 1, imbalanced: false — khong phat hien worker moi deploy bi 0 ket noi (sticky lech).
  // Cach sua:
  // - Tinh min, max, total tu mang &#96;counts&#96;.
  // - ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2)).
  // - imbalanced = ratio &gt; 2.
  return { min: 0, max: 0, total: 0, ratio: 1, imbalanced: false };
}

export function installGracefulShutdown({
  io,
  httpServer,
  adapterHandle,
  pendingOps = [],
  timeoutMs = 2000,
  onExit = (code) =&gt; process.exit(code),
}) {
  // TODO (Nhiem vu 5):
  // Ma hong (chep dung loi that src/index.ts cua cuongthai.com o Bai 5.4):
  // Goi &#96;httpServer.close(...)&#96; ma KHONG goi &#96;io.close()&#96; -&gt; WebSocket dang mo khong tu dong,
  // tien trinh treo cho toi khi het han va bi SIGKILL!
  // Cach sua:
  // - Chan goi lap bang co &#96;shuttingDown&#96;.
  // - Buoc 1: goi &#96;await new Promise((resolve) =&gt; io.close(() =&gt; resolve()))&#96; TRUOC.
  // - Buoc 2: cho &#96;pendingOps&#96; voi &#96;Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)])&#96;.
  // - Buoc 3: dong &#96;adapterHandle?.close()&#96;.
  // - Buoc 4: goi &#96;onExit(0)&#96;.
  const handler = () =&gt; {
    httpServer.close(() =&gt; {
      onExit(0);
    });
  };
  process.on('SIGTERM', handler);
  return () =&gt; process.off('SIGTERM', handler);
}

// ============================================================================
// NHIEM VU 6 (Bai 5.5): Chon dung adapter theo 3 cau hoi quyet dinh
// ============================================================================
export function recommendAdapter(profile) {
  // TODO (Nhiem vu 6):
  // Ma hong: phan xa "luon chon redis" ngay ca voi 1 tien trinh hay 1 may node:cluster!
  // Cach sua (dung 3 cau hoi Bai 5.5 — KHONG them nhanh payload &gt; 8000 -&gt; redis):
  // 1) !multiWorker &amp;&amp; !multiMachine -&gt; 'memory' (single-process)
  // 2) multiWorker &amp;&amp; !multiMachine  -&gt; 'cluster' (single-machine-multi-worker, nho serialization: 'advanced')
  // 3) multiMachine &amp;&amp; hasRedis      -&gt; 'redis' (multi-machine-existing-redis)
  // 4) multiMachine &amp;&amp; !hasRedis &amp;&amp; modestTraffic &amp;&amp; hasPostgres -&gt; 'postgres'
  //    (luu y: payload &gt; 8000B van chay duoc tren Postgres khi da CREATE TABLE socket_io_attachments)
  // 5) Con lai (nhieu may, khong Redis, tai cao hoac khong co Postgres) -&gt; 'redis'
  void profile;
  return {
    adapter: 'redis',
    reason: 'always-redis',
    notes: [],
  };
}

// ============================================================================
// HAM DUNG WORKER CHO LABFLOW LIVE DESK (dung boi bo kiem thu)
// ============================================================================
export async function createLabWorker(port, config = {}) {
  const {
    workerId = 1,
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    autoJoinRoom = null,
    statsDelayMs = 0,
    enableGracefulShutdown = false,
    pendingOps = [],
    logger = () =&gt; {},
  } = config;

  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const metrics = createWorkerMetrics(io, workerId);

  // TODO (Nhiem vu 3):
  // Ma hong: khi &#96;config.wireAdapter !== false&#96;, code khoi dau QUEN goi &#96;await attachRedisAdapter(io, ...)&#96;
  // neu &#96;adapter === 'redis'&#96; -&gt; 3 worker chay in-memory rieng re, broadcast chi toi 1/3 nguoi dung!
  // Cach sua: goi &#96;const adapterHandle = await attachRedisAdapter(io, { adapter, redisUrl, connectTimeoutMs, requestsTimeout, fallback, logger })&#96;
  // TRUOC khi &#96;httpServer.listen(port)&#96;.
  let adapterHandle = {
    configured: adapter,
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState: { pubReady: false, subReady: false, errorCount: 0 },
    close: async () =&gt; {},
  };
  if (config.forceCallAttach) {
    adapterHandle = await attachRedisAdapter(io, {
      adapter,
      redisUrl,
      connectTimeoutMs,
      requestsTimeout,
      fallback,
      logger,
    });
  }

  io.use((socket, next) =&gt; {
    socket.data.userId = Number(socket.handshake.auth?.userId ?? 0);
    socket.data.name = String(socket.handshake.auth?.name ?? 'anon');
    socket.data.workerId = workerId;
    next();
  });

  io.on('connection', (socket) =&gt; {
    if (socket.data.userId) {
      socket.join(&#96;user:&#36;{socket.data.userId}&#96;);
    }
    if (autoJoinRoom) {
      socket.join(autoJoinRoom);
    }
    socket.on('lab:ping', (cb) =&gt; {
      metrics.trackEventOut(1);
      if (typeof cb === 'function') cb('pong');
    });
  });

  io.on('worker:stats', (cb) =&gt; {
    const reply = () =&gt; {
      cb({ workerId, connected: io.of('/').sockets.size });
    };
    if (statsDelayMs &gt; 0) setTimeout(reply, statsDelayMs);
    else reply();
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  let removeShutdown = () =&gt; {};
  if (enableGracefulShutdown) {
    removeShutdown = installGracefulShutdown({
      io,
      httpServer,
      adapterHandle,
      pendingOps,
    });
  }

  return {
    io,
    httpServer,
    adapterHandle,
    metrics,
    close: async () =&gt; {
      removeShutdown();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      await adapterHandle.close();
    },
  };
}
EOF

cat &gt; chay/io-lab-5/khoi-dau/do-cum-redis.mjs &lt;&lt;'EOF'
// do-cum-redis.mjs — Khung khoi dau Nhiem vu 2 (Bai 5.1): Do cum 3 worker, kenh pub/sub va do tre Redis adapter
// Chay tu thu muc goc: node chay/io-lab-5/khoi-dau/do-cum-redis.mjs
// Cong su dung: 19188 (Redis tam), 19189-19191 (3 tien trinh worker) — thuoc dai 19150-19199

import { fork, spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const REDIS_PORT = 19188;
const BASE_WORKER_PORT = 19188; // worker 1 -&gt; 19189, worker 2 -&gt; 19190, worker 3 -&gt; 19191
const ROOM = 'lab:A201';
const STUDENTS = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (fork) ========================
if (process.argv[2] === 'worker') {
  const workerId = Number(process.argv[3]);
  const mode = process.argv[4];
  const redisUrl = process.argv[5];
  const port = BASE_WORKER_PORT + workerId;

  const opts = {};
  let pub = null;
  let sub = null;
  if (mode === 'redis') {
    // TODO (Nhiem vu 2a — Chang B):
    // Tao 2 ket noi Redis rieng (pub + sub = pub.duplicate()), gan listener 'error' cho ca hai,
    // await Promise.all([pub.connect(), sub.connect()]), roi gan opts.adapter = createAdapter(pub, sub).
    void redisUrl;
    void createAdapter;
    void createClient;
  }

  const io = new Server(port, opts);
  io.on('connection', (socket) =&gt; {
    socket.join(ROOM);
    socket.on('bench:send', (seq) =&gt; {
      io.to(ROOM).emit('bench:msg', seq);
    });
  });

  process.on('message', async (msg) =&gt; {
    if (msg.cmd === 'broadcast') {
      io.to(ROOM).emit('lab:notice', { fromWorker: workerId, text: 'Mo phong A201' });
      const all = await io.in(ROOM).fetchSockets();
      process.send({
        cmd: 'broadcast:done',
        adapter: io.of('/').adapter.constructor.name,
        localSize: io.of('/').adapter.rooms.get(ROOM)?.size ?? 0,
        clusterSize: all.length,
      });
    } else if (msg.cmd === 'emit-single') {
      io.to(ROOM).emit('lab:notice', { id: 1, text: 'Thong bao phong A201' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-global') {
      io.emit('lab:system', { id: 2, text: 'Bao tri he thong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-multi') {
      io.to([ROOM, 'lab:B102']).emit('lab:notice', { id: 3, text: 'Hai phong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'shutdown') {
      await new Promise((r) =&gt; io.close(() =&gt; r()));
      if (pub?.isOpen) await pub.quit().catch(() =&gt; {});
      if (sub?.isOpen) await sub.quit().catch(() =&gt; {});
      process.exit(0);
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO TIEN TRINH CHA ========================
const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-cum-redis.mjs qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

// Goi batRedisTam(port) tu cong-cu/redis-tam.mjs va LUON goi r.tat() trong finally!
async function startTempRedis(port) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok &amp;&amp; ok !== 'ECONNREFUSED') {
        p.kill();
        throw new Error(&#96;Ket noi 127.0.0.1 bi chan (&#36;{ok}).&#96;);
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

async function spawnWorkers(mode, redisUrl) {
  const workers = [1, 2, 3].map((id) =&gt; fork(SELF_PATH, ['worker', String(id), mode, redisUrl]));
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          const onMsg = (m) =&gt; {
            if (m.cmd === 'ready') {
              w.off('message', onMsg);
              resolve();
            }
          };
          w.on('message', onMsg);
        }),
    ),
  );
  return workers;
}

async function stopWorkers(workers) {
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.exitCode !== null) return resolve();
          const t = setTimeout(() =&gt; {
            w.kill('SIGKILL');
            resolve();
          }, 1500);
          w.once('exit', () =&gt; {
            clearTimeout(t);
            resolve();
          });
          try {
            w.send({ cmd: 'shutdown' });
          } catch {
            w.kill('SIGKILL');
          }
        }),
    ),
  );
}

function askWorker(worker, cmd, expectedDone) {
  return new Promise((resolve) =&gt; {
    const onMsg = (m) =&gt; {
      if (m.cmd === expectedDone) {
        worker.off('message', onMsg);
        resolve(m);
      }
    };
    worker.on('message', onMsg);
    worker.send({ cmd });
  });
}

let redisSrv = null;
try {
  redisSrv = await startTempRedis(REDIS_PORT);
  console.log('=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===');

  for (const mode of ['memory', 'redis']) {
    const workers = await spawnWorkers(mode, redisSrv.url);
    const received = new Set();

    // TODO (Nhiem vu 2a — Chang A &amp; B):
    // 1) Noi 6 sinh vien (STUDENTS) chia vong tron vao 3 worker: workerId = (i % 3) + 1, cong BASE_WORKER_PORT + workerId
    //    (transports: ['websocket'], forceNew: true, reconnection: false). Nghe 'lab:notice' -&gt; received.add(name).
    // 2) Cho ca 6 client 'connect', doi 200ms, roi goi &#96;await askWorker(workers[1], 'broadcast', 'broadcast:done')&#96; va doi 250ms.
    // 3) In dung 4 dong ket qua theo mau trong de bai (ten che do, adapter/localSize/clusterSize, tung sinh vien OK/MISS, tong x/6).
    const clients = [];
    void clientIo;
    void received;
    void askWorker;

    if (mode === 'redis') {
      // TODO (Nhiem vu 2b — Chang C: Soi kenh Redis pub/sub that):
      // 1) Mo inspectClient + subClient = inspectClient.duplicate(), await connect().
      // 2) Goi &#96;PUBSUB NUMSUB socket.io-request#/#&#96; va in so worker dang nghe (phai = 3).
      // 3) Goi &#96;subClient.pSubscribe('socket.io#*', cb, true)&#96; (tham so thu 3 = true de nhan Buffer tho do byte).
      // 4) Lan luot gui 'emit-single', 'emit-global', 'emit-multi' cho workers[0], in channel &amp; msgpackBytes,
      //    roi so msgpackBytes cua single-room voi JSON tuong duong (127B).
      // 5) pUnsubscribe va quit() ca hai client.

      // TODO (Nhiem vu 2b — Chang D: Do do tre 200 luot broadcast):
      // 1) Lay sender = clients[0] (An o W1), localPeer = clients[3] (Dung o W1), remotePeer = clients[1] (Binh o W2).
      // 2) Lap 200 luot: do performance.now() truoc khi sender.emit('bench:send', i), doi ca localPeer va remotePeer nhan 'bench:msg'.
      // 3) Sap xep mang do tre, lay p50 local vs remote, in dung 3 dong theo mau trong de bai.
    }

    clients.forEach(({ socket }) =&gt; socket.close());
    await stopWorkers(workers);
    await wait(150);
  }

  console.log('&#92;n=== KET THUC DO CUM (PASS) ===');
} finally {
  if (redisSrv) await redisSrv.close();
}
process.exit(0);
EOF

cat &gt; chay/io-lab-5/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Bo kiem thu &amp; chan doan cho Lab chuong 5 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-5/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|all&gt;
// Cong su dung: 19180 (Redis chinh), 19181-19183 (cum 3 worker), 19184-19186 (test Redis loi), 19187 (test SIGTERM)

import net from 'node:net';
import http from 'node:http';
import { fork, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createClient } from 'redis';
import {
  attachRedisAdapter,
  getAdapterHealth,
  getClusterOnlineCount,
  isUserOnlineCluster,
  setUserRoleRoom,
  forceLogoutUserCluster,
  collectClusterStats,
  createWorkerMetrics,
  computeClusterBalance,
  createLabWorker,
  recommendAdapter,
} from './cluster-gateway.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

let unhandledCount = 0;
process.on('unhandledRejection', () =&gt; {
  unhandledCount++;
});

// ======================== CHE DO WORKER CON (Task 3: 3-worker cluster) ========================
if (process.env.LAB5_CLUSTER_WORKER === '1') {
  const workerId = Number(process.env.LAB5_WORKER_ID);
  const port = Number(process.env.LAB5_PORT);
  const redisUrl = process.env.LAB5_REDIS_URL;
  const statsDelayMs = Number(process.env.LAB5_STATS_DELAY_MS ?? 0);

  const worker = await createLabWorker(port, {
    workerId,
    adapter: 'redis',
    redisUrl,
    requestsTimeout: 650,
    autoJoinRoom: 'lab:A201',
    statsDelayMs,
  });

  process.on('message', async (msg) =&gt; {
    try {
      if (msg.cmd === 'broadcast-room') {
        worker.io.to(msg.room).emit(msg.event, msg.payload);
        process.send({
          id: msg.id,
          ok: true,
          data: {
            adapter: worker.io.of('/').adapter.constructor.name,
            localRoomSize: worker.io.of('/').adapter.rooms.get(msg.room)?.size ?? 0,
          },
        });
      } else if (msg.cmd === 'online-count') {
        const count = await getClusterOnlineCount(worker.io);
        process.send({
          id: msg.id,
          ok: true,
          data: { count, localSize: worker.io.of('/').sockets.size },
        });
      } else if (msg.cmd === 'is-online') {
        const online = await isUserOnlineCluster(worker.io, msg.userId);
        const sockets = await worker.io.in(&#96;user:&#36;{msg.userId}&#96;).fetchSockets();
        const remote = sockets[0];
        let remoteOnType = 'none';
        let snapshotMutated = null;
        if (remote) {
          remoteOnType = typeof remote.on;
          remote.data.mutatedProbe = true;
          const again = await worker.io.in(&#96;user:&#36;{msg.userId}&#96;).fetchSockets();
          snapshotMutated = Boolean(again[0]?.data?.mutatedProbe);
        }
        process.send({
          id: msg.id,
          ok: true,
          data: { online, remoteOnType, snapshotMutated },
        });
      } else if (msg.cmd === 'set-role-room') {
        await setUserRoleRoom(worker.io, msg.userId, msg.room, msg.join);
        process.send({ id: msg.id, ok: true, data: true });
      } else if (msg.cmd === 'force-logout') {
        await forceLogoutUserCluster(worker.io, msg.userId);
        process.send({ id: msg.id, ok: true, data: true });
      } else if (msg.cmd === 'collect-stats') {
        const localStats = { workerId, connected: worker.io.of('/').sockets.size };
        const res = await Promise.race([
          collectClusterStats(worker.io, localStats),
          wait(1400).then(() =&gt; ({
            complete: false,
            respondingWorkers: 0,
            totalSockets: 0,
            workers: [],
            error: 'serverSideEmit hung (in-memory Adapter unsupported)',
          })),
        ]);
        process.send({ id: msg.id, ok: true, data: res });
      } else if (msg.cmd === 'shutdown') {
        await worker.close();
        process.send({ id: msg.id, ok: true });
        process.exit(0);
      }
    } catch (err) {
      process.send({ id: msg.id, ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO WORKER CON (Task 5: Graceful shutdown + metrics) ========================
if (process.env.LAB5_SHUTDOWN_WORKER === '1') {
  const port = Number(process.env.LAB5_PORT);
  let pendingDone = false;
  let resolvePending = null;
  const pendingOp = new Promise((resolve) =&gt; {
    resolvePending = () =&gt; {
      pendingDone = true;
      resolve();
    };
  });

  const worker = await createLabWorker(port, {
    workerId: 1,
    adapter: 'memory',
    enableGracefulShutdown: true,
    pendingOps: [pendingOp],
  });

  process.on('message', (msg) =&gt; {
    if (msg.cmd === 'get-metrics') {
      process.send({ cmd: 'metrics', data: worker.metrics.snapshot() });
    } else if (msg.cmd === 'arm-pending') {
      setTimeout(() =&gt; {
        resolvePending?.();
        process.send?.({ cmd: 'pending-done', pendingDone });
      }, 150);
    }
  });

  process.send({ cmd: 'ready' });
  await new Promise(() =&gt; {});
}

// ======================== TIEN ICH REDIS TAM ========================
async function startTempRedis(port) {
  if (process.env.REDIS_URL &amp;&amp; port === 19180) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {}, isExternal: true };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat(), isExternal: false };
  } catch (err) {
    if (err?.message?.includes('EPERM')) throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok === 'EPERM') {
        p.kill();
        throw new Error('Ket noi 127.0.0.1 bi chan (EPERM).');
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      isExternal: false,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

function connectClient(port, auth = {}, extra = {}) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(&#96;http://127.0.0.1:&#36;{port}&#96;, {
      auth,
      transports: ['websocket'],
      forceNew: true,
      reconnection: false,
      ...extra,
    });
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;Connect timeout port &#36;{port}&#96;));
    }, 3000);
    c.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(c);
    });
    c.once('connect_error', (e) =&gt; {
      clearTimeout(t);
      c.close();
      reject(e);
    });
  });
}

async function spawnCluster(redisUrl, delays = {}) {
  const workers = [];
  for (const id of [1, 2, 3]) {
    const w = fork(SELF_PATH, [], {
      env: {
        ...process.env,
        LAB5_CLUSTER_WORKER: '1',
        LAB5_WORKER_ID: String(id),
        LAB5_PORT: String(19180 + id),
        LAB5_REDIS_URL: redisUrl,
        LAB5_STATS_DELAY_MS: String(delays[id] ?? 0),
      },
    });
    await new Promise((resolve, reject) =&gt; {
      const t = setTimeout(() =&gt; reject(new Error(&#96;Worker &#36;{id} start timeout&#96;)), 4000);
      w.once('message', (m) =&gt; {
        clearTimeout(t);
        if (m.cmd === 'ready') resolve();
      });
    });
    workers.push(w);
  }

  let seq = 0;
  const call = (workerIndex, cmd, extra = {}) =&gt;
    new Promise((resolve, reject) =&gt; {
      const id = ++seq;
      const w = workers[workerIndex];
      const onMsg = (m) =&gt; {
        if (m.id === id) {
          w.off('message', onMsg);
          if (m.ok) resolve(m.data);
          else reject(new Error(m.error));
        }
      };
      w.on('message', onMsg);
      w.send({ id, cmd, ...extra });
    });

  const close = async () =&gt; {
    await Promise.all(
      workers.map(
        (w, idx) =&gt;
          new Promise((resolve) =&gt; {
            if (w.exitCode !== null) return resolve();
            const t = setTimeout(() =&gt; {
              w.kill('SIGKILL');
              resolve();
            }, 1500);
            w.once('exit', () =&gt; {
              clearTimeout(t);
              resolve();
            });
            call(idx, 'shutdown').catch(() =&gt; {
              w.kill('SIGKILL');
            });
          }),
      ),
    );
  };

  return { workers, call, close };
}

// ======================== NHIEM VU 3 (Bai 5.1 &amp; 5.2) ========================
async function runTask3(redisUrl) {
  console.log('&#92;n[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)');
  const cluster = await spawnCluster(redisUrl);
  const clients = [];
  const tabs42 = [];
  let slowCluster = null;

  try {
    // 6 sinh vien chia deu vao 3 worker (2/worker)
    const names = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
    const received = new Set();
    for (let i = 0; i &lt; names.length; i++) {
      const wId = (i % 3) + 1;
      const c = await connectClient(19180 + wId, { userId: 101 + i, name: names[i] });
      c.on('lab:notice', () =&gt; received.add(names[i]));
      clients.push({ name: names[i], wId, userId: 101 + i, c });
    }
    await wait(150);

    // 3a: Broadcast tu Worker 2 -&gt; 6/6 sinh vien
    const bc = await cluster.call(1, 'broadcast-room', {
      room: 'lab:A201',
      event: 'lab:notice',
      payload: { text: 'Lich truc lab' },
    });
    await wait(200);
    const ok3a = bc.adapter === 'RedisAdapter' &amp;&amp; bc.localRoomSize === 2 &amp;&amp; received.size === 6;
    console.log(
      &#96;  3a Broadcast W2-&gt;lab:A201: adapter=&#36;{bc.adapter} localRoom=&#36;{bc.localRoomSize} received=&#36;{received.size}/6 -&gt; &#36;{ok3a ? 'OK' : 'FAIL'}&#96;,
    );

    // 3b: fetchSockets() + isUserOnlineCluster (user 102 o W2, hoi tu W1) + RemoteSocket snapshot
    const cnt = await cluster.call(0, 'online-count');
    const peer = await cluster.call(0, 'is-online', { userId: 102 });
    const ok3b =
      cnt.localSize === 2 &amp;&amp;
      cnt.count === 6 &amp;&amp;
      peer.online === true &amp;&amp;
      peer.remoteOnType === 'undefined' &amp;&amp;
      peer.snapshotMutated === false;
    console.log(
      &#96;  3b fetchSockets &amp; RemoteSocket: local=&#36;{cnt.localSize} cluster=&#36;{cnt.count} peerW2Online=&#36;{peer.online} remote.on=&#36;{peer.remoteOnType} dataMutated=&#36;{peer.snapshotMutated} -&gt; &#36;{ok3b ? 'OK' : 'FAIL'}&#96;,
    );

    // 3c: socketsJoin / socketsLeave cho user 42 co 3 tab o 3 worker
    let vipHits = 0;
    for (const wId of [1, 2, 3]) {
      const c = await connectClient(19180 + wId, { userId: 42, name: &#96;U42-T&#36;{wId}&#96; }, {
        reconnection: true,
        reconnectionDelay: 100,
        reconnectionDelayMax: 150,
      });
      const st = { wId, reason: 'none', reconnectAttempts: 0, leakedPrivate: 0 };
      c.on('vip:alert', () =&gt; vipHits++);
      c.on('private:dm', () =&gt; st.leakedPrivate++);
      c.on('disconnect', (r) =&gt; {
        st.reason = r;
      });
      c.io.on('reconnect_attempt', () =&gt; {
        st.reconnectAttempts++;
      });
      tabs42.push({ c, st });
    }
    await wait(150);

    await cluster.call(0, 'set-role-room', { userId: 42, room: 'vip:mentor', join: true });
    await wait(180);
    await cluster.call(1, 'broadcast-room', {
      room: 'vip:mentor',
      event: 'vip:alert',
      payload: { msg: 'Chao mentor' },
    });
    await wait(180);
    const hitsAfterJoin = vipHits;

    vipHits = 0;
    await cluster.call(0, 'set-role-room', { userId: 42, room: 'vip:mentor', join: false });
    await wait(180);
    await cluster.call(1, 'broadcast-room', {
      room: 'vip:mentor',
      event: 'vip:alert',
      payload: { msg: 'Sau khi roi vip' },
    });
    await wait(180);
    const hitsAfterLeave = vipHits;
    const ok3c = hitsAfterJoin === 3 &amp;&amp; hitsAfterLeave === 0;
    console.log(
      &#96;  3c socketsJoin/Leave (3 tab): afterJoin=&#36;{hitsAfterJoin}/3 afterLeave=&#36;{hitsAfterLeave}/3 -&gt; &#36;{ok3c ? 'OK' : 'FAIL'}&#96;,
    );

    // 3d: disconnectSockets(true) — Dang xuat moi noi cho user 42
    await cluster.call(0, 'force-logout', { userId: 42 });
    await wait(200);
    await cluster.call(1, 'broadcast-room', {
      room: 'user:42',
      event: 'private:dm',
      payload: { text: 'Tin rieng sau lenh cam' },
    });
    await wait(500);
    const disconnectedTabs = tabs42.filter((t) =&gt; !t.c.connected).length;
    const serverReasonTabs = tabs42.filter((t) =&gt; t.st.reason === 'io server disconnect').length;
    const inactiveTabs = tabs42.filter((t) =&gt; t.c.active === false).length;
    const totalReconnects = tabs42.reduce((s, t) =&gt; s + t.st.reconnectAttempts, 0);
    const totalLeaked = tabs42.reduce((s, t) =&gt; s + t.st.leakedPrivate, 0);
    const ok3d =
      disconnectedTabs === 3 &amp;&amp;
      serverReasonTabs === 3 &amp;&amp;
      inactiveTabs === 3 &amp;&amp;
      totalReconnects === 0 &amp;&amp;
      totalLeaked === 0;
    console.log(
      &#96;  3d disconnectSockets(true): disconnected=&#36;{disconnectedTabs}/3 serverReason=&#36;{serverReasonTabs}/3 activeFalse=&#36;{inactiveTabs}/3 reconnects=&#36;{totalReconnects} leakedMsgs=&#36;{totalLeaked} -&gt; &#36;{ok3d ? 'OK' : 'FAIL'}&#96;,
    );

    // 3e: serverSideEmitWithAck (cum khoe + W3 cham qua timeout)
    const statsHealthy = await cluster.call(0, 'collect-stats');
    await cluster.close();

    // Dung cum thu 2 voi Worker 3 tra loi cham 1800ms (&gt; requestsTimeout 650ms)
    slowCluster = await spawnCluster(redisUrl, { 3: 1800 });
    const statsTimeout = await slowCluster.call(0, 'collect-stats');

    const ok3eHealthy =
      statsHealthy.complete === true &amp;&amp;
      statsHealthy.respondingWorkers === 3 &amp;&amp;
      statsHealthy.totalSockets === 6;
    const ok3eTimeout =
      statsTimeout.complete === false &amp;&amp;
      statsTimeout.respondingWorkers === 2;
    const ok3e = ok3eHealthy &amp;&amp; ok3eTimeout;
    console.log(
      &#96;  3e serverSideEmitWithAck: healthy(complete=&#36;{statsHealthy.complete}, workers=&#36;{statsHealthy.respondingWorkers}, total=&#36;{statsHealthy.totalSockets}) slowW3(complete=&#36;{statsTimeout.complete}, partialWorkers=&#36;{statsTimeout.respondingWorkers}) -&gt; &#36;{ok3e ? 'OK' : 'FAIL'}&#96;,
    );

    const pass = ok3a &amp;&amp; ok3b &amp;&amp; ok3c &amp;&amp; ok3d &amp;&amp; ok3e;
    console.log(&#96;  =&gt; Ket qua Nhiem vu 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return pass;
  } finally {
    clients.forEach(({ c }) =&gt; c.close());
    tabs42.forEach(({ c }) =&gt; c.close());
    await cluster.close().catch(() =&gt; {});
    if (slowCluster) await slowCluster.close().catch(() =&gt; {});
  }
}

// ======================== NHIEM VU 4 (Bai 5.3: 3 failure mode Redis + late-attach) ========================
async function runTask4() {
  console.log('&#92;n[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)');
  const FAULT_REDIS_PORT = 19186;
  const FAULT_REDIS_URL = &#96;redis://127.0.0.1:&#36;{FAULT_REDIS_PORT}&#96;;

  // Chup canh bao "missing 'error' handler on this Redis client"
  let missingErrWarn = 0;
  const origWarn = console.warn;
  console.warn = (...args) =&gt; {
    if (String(args[0] ?? '').includes("missing 'error' handler")) {
      missingErrWarn++;
    } else {
      origWarn(...args);
    }
  };

  let faultRedis = null;
  let wLate = null;
  let cLate = null;
  let w1 = null;
  let w2 = null;
  let cA = null;
  let cB = null;
  let admin = null;

  try {
    // 4a: Redis TAT luc khoi dong -&gt; tranh bug gan muon xoa room + health check + fail-fast
    wLate = await createLabWorker(19184, {
      workerId: 1,
      adapter: 'redis',
      redisUrl: FAULT_REDIS_URL,
      connectTimeoutMs: 350,
      fallback: 'memory',
      forceCallAttach: true,
    });
    cLate = await connectClient(19184, { userId: 7, name: 'An' });
    let lateReceived = 0;
    cLate.on('lab:dm', () =&gt; lateReceived++);
    await wait(80);
    wLate.io.to('user:7').emit('lab:dm', { step: 1 });
    await wait(100);
    const beforeRedisUp = lateReceived;
    const healthDegraded = getAdapterHealth(wLate.io, wLate.adapterHandle);

    // Bat Redis len sau khi client da join room user:7
    faultRedis = await startTempRedis(FAULT_REDIS_PORT);
    await wait(550);
    wLate.io.to('user:7').emit('lab:dm', { step: 2 });
    await wait(120);
    const afterRedisUp = lateReceived - beforeRedisUp;
    const roomSizeAfter = wLate.io.of('/').adapter.rooms.get('user:7')?.size ?? 0;

    // Kiem che do fail-fast khi Redis chet o cong 19198
    const tmpSrv = http.createServer();
    const tmpIo = new Server(tmpSrv);
    let failFastRejected = false;
    try {
      await attachRedisAdapter(tmpIo, {
        adapter: 'redis',
        redisUrl: 'redis://127.0.0.1:19198',
        connectTimeoutMs: 250,
        fallback: 'fail-fast',
      });
    } catch {
      failFastRejected = true;
    } finally {
      await new Promise((r) =&gt; tmpIo.close(() =&gt; r()));
    }

    const ok4a =
      beforeRedisUp === 1 &amp;&amp;
      afterRedisUp === 1 &amp;&amp;
      roomSizeAfter === 1 &amp;&amp;
      healthDegraded.healthy === false &amp;&amp;
      healthDegraded.degraded === true &amp;&amp;
      healthDegraded.reason === 'fallback-in-memory' &amp;&amp;
      failFastRejected === true;
    console.log(
      &#96;  4a Chong gan muon &amp; fallback: before=&#36;{beforeRedisUp}/1 afterLateStart=&#36;{afterRedisUp}/1 roomSize=&#36;{roomSizeAfter} health=&#36;{healthDegraded.reason}(degraded=&#36;{healthDegraded.degraded}) failFast=&#36;{failFastRejected} -&gt; &#36;{ok4a ? 'OK' : 'FAIL'}&#96;,
    );

    cLate.close();
    cLate = null;
    await wLate.close();
    wLate = null;

    // 4b: Redis treo (CLIENT PAUSE 500 ALL) -&gt; 0 tin mat, chi tre
    w1 = await createLabWorker(19184, {
      workerId: 1,
      adapter: 'redis',
      redisUrl: FAULT_REDIS_URL,
      autoJoinRoom: 'lab:fault',
      forceCallAttach: true,
    });
    w2 = await createLabWorker(19185, {
      workerId: 2,
      adapter: 'redis',
      redisUrl: FAULT_REDIS_URL,
      autoJoinRoom: 'lab:fault',
      forceCallAttach: true,
    });
    await wait(250);
    cA = await connectClient(19184, { userId: 201, name: 'A' });
    cB = await connectClient(19185, { userId: 202, name: 'B' });
    await wait(120);

    const gotA = new Set();
    const gotB = new Set();
    cA.on('fault:msg', (k) =&gt; gotA.add(k));
    cB.on('fault:msg', (k) =&gt; gotB.add(k));

    admin = createClient({ url: FAULT_REDIS_URL });
    admin.on('error', () =&gt; {});
    await admin.connect();

    const PAUSE_TOTAL = 20;
    for (let k = 0; k &lt; PAUSE_TOTAL; k++) {
      if (k === 5) {
        admin.sendCommand(['CLIENT', 'PAUSE', '450', 'ALL']).catch(() =&gt; {});
      }
      w1.io.to('lab:fault').emit('fault:msg', k);
      await wait(35);
    }
    await wait(700);
    const ok4b = gotA.size === PAUSE_TOTAL &amp;&amp; gotB.size === PAUSE_TOTAL;
    console.log(
      &#96;  4b Redis CLIENT PAUSE 450ms: A(local)=&#36;{gotA.size}/&#36;{PAUSE_TOTAL} B(viaRedis)=&#36;{gotB.size}/&#36;{PAUSE_TOTAL} lost=&#36;{PAUSE_TOTAL - gotB.size} -&gt; &#36;{ok4b ? 'OK' : 'FAIL'}&#96;,
    );
    await admin.quit().catch(() =&gt; {});
    admin = null;

    // 4c: Redis restart nhanh -&gt; health phat hien mat ket noi, local van song, sau restart hoi phuc 10/10, 0 canh bao thieu error handler
    gotA.clear();
    gotB.clear();
    for (let k = 0; k &lt; 5; k++) {
      w1.io.to('lab:fault').emit('fault:msg', &#96;pre-&#36;{k}&#96;);
      await wait(20);
    }
    await wait(150);
    const preB = gotB.size;

    // Tat Redis 19186
    await faultRedis.close();
    faultRedis = null;
    await wait(220);
    const healthDuringDown = getAdapterHealth(w1.io, w1.adapterHandle);

    let localDuringDown = 0;
    gotA.clear();
    for (let k = 0; k &lt; 5; k++) {
      w1.io.to('lab:fault').emit('fault:msg', &#96;down-&#36;{k}&#96;);
      await wait(20);
    }
    await wait(100);
    localDuringDown = gotA.size;

    // Bat lai Redis tren dung cong 19186 va cho pub/sub noi lai
    faultRedis = await startTempRedis(FAULT_REDIS_PORT);
    const deadline = Date.now() + 3500;
    while (Date.now() &lt; deadline) {
      const h1 = getAdapterHealth(w1.io, w1.adapterHandle);
      const h2 = getAdapterHealth(w2.io, w2.adapterHandle);
      if (h1.healthy &amp;&amp; h2.healthy) break;
      await wait(60);
    }
    await wait(300);
    const healthAfterUp = getAdapterHealth(w1.io, w1.adapterHandle);

    gotB.clear();
    for (let k = 0; k &lt; 10; k++) {
      w1.io.to('lab:fault').emit('fault:msg', &#96;post-&#36;{k}&#96;);
      await wait(25);
    }
    await wait(250);
    const postB = gotB.size;

    const ok4c =
      preB === 5 &amp;&amp;
      localDuringDown === 5 &amp;&amp;
      healthDuringDown.healthy === false &amp;&amp;
      healthDuringDown.reason === 'redis-disconnected' &amp;&amp;
      healthAfterUp.healthy === true &amp;&amp;
      postB === 10 &amp;&amp;
      missingErrWarn === 0;
    console.log(
      &#96;  4c Redis restart: preB=&#36;{preB}/5 localDuringDown=&#36;{localDuringDown}/5 downHealth=&#36;{healthDuringDown.reason} upHealth=&#36;{healthAfterUp.reason} postB=&#36;{postB}/10 missingErrWarn=&#36;{missingErrWarn} -&gt; &#36;{ok4c ? 'OK' : 'FAIL'}&#96;,
    );

    const pass = ok4a &amp;&amp; ok4b &amp;&amp; ok4c;
    console.log(&#96;  =&gt; Ket qua Nhiem vu 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return pass;
  } finally {
    console.warn = origWarn;
    cLate?.close();
    cA?.close();
    cB?.close();
    if (admin?.isOpen) await admin.disconnect().catch(() =&gt; {});
    if (wLate) await wLate.close().catch(() =&gt; {});
    if (w1) await w1.close().catch(() =&gt; {});
    if (w2) await w2.close().catch(() =&gt; {});
    if (faultRedis) await faultRedis.close().catch(() =&gt; {});
  }
}

// ======================== NHIEM VU 5 (Bai 5.4: Graceful shutdown &amp; Per-worker metrics) ========================
async function runTask5() {
  console.log('&#92;n[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)');
  const child = fork(SELF_PATH, [], {
    env: {
      ...process.env,
      LAB5_SHUTDOWN_WORKER: '1',
      LAB5_PORT: '19187',
    },
  });

  const clients = [];
  try {
    await new Promise((resolve, reject) =&gt; {
      const t = setTimeout(() =&gt; reject(new Error('Shutdown worker start timeout')), 3000);
      child.once('message', (m) =&gt; {
        clearTimeout(t);
        if (m.cmd === 'ready') resolve();
      });
    });

    const reasons = new Map();
    for (let i = 0; i &lt; 6; i++) {
      const c = await connectClient(
        19187,
        { userId: 300 + i, name: &#96;S&#36;{i}&#96; },
        { reconnection: true, reconnectionDelay: 500, reconnectionDelayMax: 1000 },
      );
      c.on('disconnect', (r) =&gt; reasons.set(r, (reasons.get(r) ?? 0) + 1));
      clients.push(c);
    }

    // Moi client gui 2 event lab:ping de do metrics
    for (const c of clients) {
      await c.timeout(1000).emitWithAck('lab:ping');
      await c.timeout(1000).emitWithAck('lab:ping');
    }

    const metrics = await new Promise((resolve) =&gt; {
      const onMsg = (m) =&gt; {
        if (m.cmd === 'metrics') {
          child.off('message', onMsg);
          resolve(m.data);
        }
      };
      child.on('message', onMsg);
      child.send({ cmd: 'get-metrics' });
    });

    let pendingDone = false;
    child.on('message', (m) =&gt; {
      if (m.cmd === 'pending-done') pendingDone = Boolean(m.pendingDone);
    });

    // Kich hoat pending op 150ms roi gui SIGTERM, ep SIGKILL neu treo qua 2000ms
    child.send({ cmd: 'arm-pending' });
    const tSig = Date.now();
    const exitInfo = await new Promise((resolve) =&gt; {
      const killTimer = setTimeout(() =&gt; {
        if (child.exitCode === null) child.kill('SIGKILL');
      }, 2000);
      child.once('exit', (code, signal) =&gt; {
        clearTimeout(killTimer);
        resolve({ code, signal, elapsedMs: Date.now() - tSig });
      });
      child.kill('SIGTERM');
    });
    await wait(120);

    const transportCloseCount = reasons.get('transport close') ?? 0;
    const autoReconnecting = clients.filter((c) =&gt; c.active === true).length;
    const ok5a =
      exitInfo.code === 0 &amp;&amp;
      exitInfo.signal === null &amp;&amp;
      pendingDone === true &amp;&amp;
      transportCloseCount === 6 &amp;&amp;
      autoReconnecting === 6;
    console.log(
      &#96;  5a Graceful SIGTERM: exitCode=&#36;{exitInfo.code} signal=&#36;{exitInfo.signal} pendingOpDone=&#36;{pendingDone} transportClose=&#36;{transportCloseCount}/6 autoReconnecting=&#36;{autoReconnecting}/6 -&gt; &#36;{ok5a ? 'OK' : 'FAIL'}&#96;,
    );

    const balOk = computeClusterBalance([100, 100, 100]);
    const balRestart = computeClusterBalance([150, 0, 150]);
    const balSkew = computeClusterBalance([120, 40, 80]);
    const ok5b =
      metrics.socket_io_connected === 6 &amp;&amp;
      metrics.socket_io_events_in === 12 &amp;&amp;
      metrics.socket_io_events_out === 12 &amp;&amp;
      balOk.ratio === 1 &amp;&amp;
      balOk.imbalanced === false &amp;&amp;
      balRestart.ratio === Infinity &amp;&amp;
      balRestart.imbalanced === true &amp;&amp;
      balSkew.ratio === 3 &amp;&amp;
      balSkew.imbalanced === true;
    console.log(
      &#96;  5b Per-worker metrics &amp; balance: connected=&#36;{metrics.socket_io_connected} in=&#36;{metrics.socket_io_events_in} out=&#36;{metrics.socket_io_events_out} balance([100,100,100])=&#36;{balOk.ratio} balance([150,0,150])=&#36;{balRestart.ratio} balance([120,40,80])=&#36;{balSkew.ratio} -&gt; &#36;{ok5b ? 'OK' : 'FAIL'}&#96;,
    );

    const pass = ok5a &amp;&amp; ok5b;
    console.log(&#96;  =&gt; Ket qua Nhiem vu 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return pass;
  } finally {
    clients.forEach((c) =&gt; c.close());
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ======================== NHIEM VU 6 (Bai 5.5: Trao adapter 1 dong &amp; chon dung adapter) ========================
async function runTask6(redisUrl) {
  console.log('&#92;n[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)');
  const logs = [];
  const runMode = async (opts) =&gt; {
    const srv = http.createServer();
    const io = new Server(srv);
    const h = await attachRedisAdapter(io, {
      ...opts,
      connectTimeoutMs: 300,
      logger: (entry) =&gt; logs.push(entry),
    });
    const out = { configured: h.configured, actual: h.actual, degraded: h.degraded };
    await new Promise((r) =&gt; io.close(() =&gt; r()));
    await h.close();
    return out;
  };

  const m1 = await runMode({ adapter: 'memory' });
  const m2 = await runMode({ adapter: 'redis', redisUrl });
  const m3 = await runMode({ adapter: 'redis', redisUrl: 'redis://127.0.0.1:19198', fallback: 'memory' });

  const ok6a =
    m1.configured === 'memory' &amp;&amp;
    m1.actual === 'Adapter' &amp;&amp;
    m1.degraded === false &amp;&amp;
    m2.configured === 'redis' &amp;&amp;
    m2.actual === 'RedisAdapter' &amp;&amp;
    m2.degraded === false &amp;&amp;
    m3.configured === 'redis' &amp;&amp;
    m3.actual === 'Adapter' &amp;&amp;
    m3.degraded === true;
  console.log(
    &#96;  6a Config swap log: memory=&#36;{m1.actual}(deg=&#36;{m1.degraded}) redisLive=&#36;{m2.actual}(deg=&#36;{m2.degraded}) redisDead=&#36;{m3.actual}(deg=&#36;{m3.degraded}) -&gt; &#36;{ok6a ? 'OK' : 'FAIL'}&#96;,
  );

  const r1 = recommendAdapter({ multiWorker: false, multiMachine: false, hasRedis: false, hasPostgres: true, modestTraffic: true });
  const r2 = recommendAdapter({ multiWorker: true, multiMachine: false, hasRedis: false, hasPostgres: true, modestTraffic: true });
  const r3 = recommendAdapter({ multiWorker: true, multiMachine: true, hasRedis: true, hasPostgres: true, modestTraffic: true });
  const r4 = recommendAdapter({
    multiWorker: true,
    multiMachine: true,
    hasRedis: false,
    hasPostgres: true,
    modestTraffic: true,
  });
  const r5 = recommendAdapter({
    multiWorker: true,
    multiMachine: true,
    hasRedis: false,
    hasPostgres: true,
    modestTraffic: true,
    maxPayloadBytes: 10000,
    hasAttachmentsTable: true,
  });
  const r6 = recommendAdapter({
    multiWorker: true,
    multiMachine: true,
    hasRedis: false,
    hasPostgres: true,
    modestTraffic: false,
  });

  const ok6b =
    r1.adapter === 'memory' &amp;&amp;
    r2.adapter === 'cluster' &amp;&amp;
    r3.adapter === 'redis' &amp;&amp;
    r4.adapter === 'postgres' &amp;&amp;
    r5.adapter === 'postgres' &amp;&amp;
    r6.adapter === 'redis';
  console.log(
    &#96;  6b Decision engine: single=&#36;{r1.adapter} oneBoxCluster=&#36;{r2.adapter} multiWithRedis=&#36;{r3.adapter} multiPgModest=&#36;{r4.adapter} multiPg10KBTable=&#36;{r5.adapter} multiPgHeavy=&#36;{r6.adapter} -&gt; &#36;{ok6b ? 'OK' : 'FAIL'}&#96;,
  );

  const pass = ok6a &amp;&amp; ok6b;
  console.log(&#96;  =&gt; Ket qua Nhiem vu 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ======================== DIEU PHOI CHINH ========================
const arg = process.argv[2] ?? 'all';
const valid = new Set(['diagnose', '3', '4', '5', '6', 'all']);
if (!valid.has(arg)) {
  console.error('Cach dung: node chay/io-lab-5/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|all&gt;');
  process.exit(2);
}

let mainRedis = null;
try {
  const needsMainRedis = arg === 'diagnose' || arg === 'all' || arg === '3' || arg === '6';
  if (needsMainRedis) {
    mainRedis = await startTempRedis(19180);
  }

  if (arg === 'diagnose') {
    console.log('=== CHAN DOAN SU CO LABFLOW LIVE DESK SPRINT 5 (MA KHOI DAU) ===');
  } else if (arg === 'all') {
    console.log('=== NGHIEM THU TOAN BO LAB CHUONG 5 ===');
  }

  const results = [];
  if (arg === 'diagnose' || arg === 'all' || arg === '3') results.push(await runTask3(mainRedis.url));
  if (arg === 'diagnose' || arg === 'all' || arg === '4') results.push(await runTask4());
  if (arg === 'diagnose' || arg === 'all' || arg === '5') results.push(await runTask5());
  if (arg === 'diagnose' || arg === 'all' || arg === '6') results.push(await runTask6(mainRedis.url));

  const passed = results.filter(Boolean).length;
  if (arg === 'diagnose' || arg === 'all') {
    console.log(&#96;&#92;n=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{results.length} nhiem vu PASS ===&#96;);
  }
  if (mainRedis) await mainRedis.close();
  process.exit(passed === results.length ? 0 : 1);
} catch (err) {
  console.error('LOI CHAY KIEM THU:', err instanceof Error ? err.message : err);
  if (mainRedis) await mainRedis.close().catch(() =&gt; {});
  process.exit(1);
}
EOF

npm install</code></pre>

<p><strong>Step 1 — Inspect the starter directory:</strong> Always run <strong>every command from the workspace root <code>lab-io-5/</code></strong> (created by the 📦 block above) so Node resolves <code>node_modules/</code> and <code>cong-cu/redis-tam.mjs</code>. You only edit <code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code> (Task 2) and <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code> (Tasks 3–6) — never edit <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
redis-server --version
npm install   # run once at workspace root if node_modules/ is missing
ls -la chay/io-lab-5/khoi-dau

# Starter directory layout (always run commands from workspace root):
# cong-cu/redis-tam.mjs            (temp Redis launcher/stopper — do not edit)
# chay/io-lab-5/khoi-dau/
# ├── kiem-thu.mjs                 (diagnostic &amp; grading harness — ports 19180-19187, do not edit)
# ├── do-cum-redis.mjs             (Task 2 starter scaffold with TODOs — EDIT IN TASK 2)
# └── cluster-gateway.mjs          (broken Sprint 5 cluster gateway with TODOs — EDIT IN TASKS 3-6)</code></pre>

<p><strong>Step 2 — Read the full starter file <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code>:</strong> Pay special attention to <code>createLabWorker()</code> at the bottom — notice the dummy <code>let adapterHandle = { ... }</code> and the <code>if (config.forceCallAttach)</code> guard. That guard exists only so Task 4 can exercise <code>attachRedisAdapter()</code> during <code>diagnose</code> before you fix Task 3; in Task 3 you will delete that guard and always wire <code>attachRedisAdapter()</code> before <code>listen()</code>.</p>
<pre><code class="language-javascript">// cluster-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 5)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export const DEFAULT_CONNECT_TIMEOUT_MS = 1200;
export const DEFAULT_REQUESTS_TIMEOUT_MS = 700;

// ============================================================================
// NHIEM VU 3, 4 &amp; 6 (Bai 5.1, 5.3, 5.5): Gan Redis adapter an toan, tranh gan muon
// ============================================================================
export async function attachRedisAdapter(io, opts = {}) {
  const {
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    logger = () =&gt; {},
  } = opts;

  const readyState = { pubReady: false, subReady: false, errorCount: 0 };

  if (adapter === 'memory') {
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'memory', actual, degraded: false });
    return {
      configured: 'memory',
      actual,
      degraded: false,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }

  // TODO (Nhiem vu 3, 4 &amp; 6):
  // Ma khoi dau chep dung 3 loi that da do o Bai 5.1 &amp; 5.3:
  // 1) Dung &#96;void (async () =&gt; ...)&#96; khong await -&gt; server mo cong truoc khi adapter gan xong,
  //    va neu Redis tat luc khoi dong roi len muon 400ms sau, adapter gan muon se XOA SACH room dang co!
  // 2) &#96;pub = base.duplicate()&#96;, &#96;sub = base.duplicate()&#96; KHONG co listener 'error' rieng -&gt;
  //    phat canh bao "missing 'error' handler on this Redis client" khi Redis ngat!
  // 3) Khong xu ly &#96;fallback: 'fail-fast'&#96; va luon bao &#96;degraded: false&#96; du thuc te dang chay 'Adapter'!
  //
  // Cach sua:
  // - Tao pubClient + subClient, gan listener 'error', 'ready', 'reconnecting', 'end' cho CA HAI.
  // - Dung co startupPhase / startupAborted + Promise.race voi connectTimeoutMs de cho ket noi
  //   TRUOC khi tra ve; neu het gio thi ngat bo pub/sub ngay de KHONG BAO GIO gan muon.
  // - Neu that bai: &#96;fallback === 'fail-fast'&#96; thi throw; &#96;fallback === 'memory'&#96; thi log
  //   &#96;{ msg: '[socket] adapter', configured: 'redis', actual, degraded: true, error }&#96; va tra ve degraded: true.
  // - Neu thanh cong: goi &#96;io.adapter(createAdapter(pubClient, subClient, { requestsTimeout }))&#96;
  //   va tra ve &#96;{ configured: 'redis', actual, degraded: false, pubClient, subClient, readyState, close }&#96;.
  let base = null;
  let pub = null;
  let sub = null;
  const handle = {
    configured: 'redis',
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState,
    close: async () =&gt; {
      for (const c of [pub, sub, base]) {
        if (!c) continue;
        try {
          if (c.isOpen) await c.disconnect();
        } catch {}
      }
    },
  };

  void (async () =&gt; {
    try {
      base = createClient({
        url: redisUrl,
        socket: { reconnectStrategy: (retries) =&gt; Math.min(retries * 40, 200) },
      });
      base.on('error', () =&gt; {
        readyState.errorCount++;
      });
      await base.connect();
      pub = base.duplicate();
      sub = base.duplicate();
      await Promise.all([pub.connect(), sub.connect()]);
      io.adapter(createAdapter(pub, sub, { requestsTimeout }));
      handle.pubClient = pub;
      handle.subClient = sub;
      handle.actual = io.of('/').adapter.constructor.name;
    } catch {}
  })();

  logger({ msg: '[socket] adapter', configured: 'redis', actual: handle.actual, degraded: false });
  return handle;
}

// ============================================================================
// NHIEM VU 4 (Bai 5.3): Tin hieu suc khoe adapter cho monitoring / /health
// ============================================================================
export function getAdapterHealth(io, adapterHandle) {
  // TODO (Nhiem vu 4):
  // Ma hong: luon tra ve healthy: true, degraded: false — Ops mu tit khi Redis chet hoac roi ve in-memory.
  // Cach sua:
  // - Doc nguon su that &#96;actual = io.of('/').adapter.constructor.name&#96;.
  // - Neu configured === 'memory': healthy: true, degraded: false, reason: 'single-instance-memory'.
  // - Neu configured === 'redis': kiem &#96;actual === 'RedisAdapter'&#96;, &#96;pubReady = Boolean(pubClient?.isReady)&#96;,
  //   &#96;subReady = Boolean(subClient?.isReady)&#96;.
  //   healthy = attached &amp;&amp; pubReady &amp;&amp; subReady; degraded = !healthy;
  //   reason = healthy ? 'ok' : (!attached ? 'fallback-in-memory' : 'redis-disconnected').
  return {
    configured: adapterHandle?.configured ?? 'memory',
    actual: io.of('/').adapter.constructor.name,
    healthy: true,
    degraded: false,
    pubReady: false,
    subReady: false,
    reason: 'ok',
  };
}

// ============================================================================
// NHIEM VU 3 (Bai 5.2): Bon method Adapter API noi that xuyen worker
// ============================================================================
export async function getClusterOnlineCount(io) {
  // TODO (Nhiem vu 3):
  // Ma hong: doc Map cuc bo &#96;io.of('/').sockets.size&#96; -&gt; trong cum 3 worker chi dem ~1/3!
  // Cach sua: dung &#96;await io.fetchSockets()&#96; va tra ve &#96;.length&#96;.
  return io.of('/').sockets.size;
}

export async function isUserOnlineCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong (giong loi that call.socket.ts:161): doc &#96;adapter.rooms.get('user:' + userId)&#96; cuc bo -&gt;
  // goi hut khi nguoi nhan nam o worker khac!
  // Cach sua: dung &#96;await io.in('user:' + userId).fetchSockets()&#96; va kiem &#96;.length &gt; 0&#96;.
  const localRoom = io.of('/').adapter.rooms.get(&#96;user:&#36;{userId}&#96;);
  return Boolean(localRoom &amp;&amp; localRoom.size &gt; 0);
}

export async function setUserRoleRoom(io, userId, room, join = true) {
  // TODO (Nhiem vu 3):
  // Ma hong: lap socket cuc bo -&gt; 2/3 tab cua user o worker khac khong duoc vao/roi room!
  // Cach sua: dung &#96;io.in('user:' + userId).socketsJoin(room)&#96; / &#96;.socketsLeave(room)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      if (join) s.join(room);
      else s.leave(room);
    }
  }
}

export async function forceLogoutUserCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong: chi ngat socket cuc bo -&gt; tab o worker 2 va 3 van song va nhan tin rieng sau lenh cam!
  // Cach sua: dung &#96;io.in('user:' + userId).disconnectSockets(true)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      s.disconnect(true);
    }
  }
}

export async function collectClusterStats(io, localStats) {
  // TODO (Nhiem vu 3):
  // Ma hong:
  // 1) Goi serverSideEmitWithAck('worker:stats') nhung QUEN cong localStats (serverSideEmit chi hoi worker KHAC).
  // 2) Khi mot worker cham qua timeout, nuot loi va tra ve &#96;{ complete: true, totalSockets: 0 }&#96;!
  // Cach sua:
  // - Khi thanh cong: gop &#96;[localStats, ...remote]&#96;, sap xep theo workerId, tinh &#96;totalSockets&#96;,
  //   tra ve &#96;{ complete: true, respondingWorkers: workers.length, totalSockets, workers }&#96;.
  // - Khi catch (err): lay ket qua tung phan tu &#96;Array.isArray(err?.responses) ? err.responses : []&#96;,
  //   gop voi &#96;localStats&#96;, dat &#96;complete: false&#96; va giu &#96;error: err?.message ?? 'timeout'&#96;.
  try {
    const remote = await io.serverSideEmitWithAck('worker:stats');
    const workers = [...remote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return { complete: true, respondingWorkers: workers.length, totalSockets, workers };
  } catch {
    return { complete: true, respondingWorkers: 0, totalSockets: 0, workers: [] };
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 5.4): Per-worker metrics, balance ratio &amp; Graceful shutdown
// ============================================================================
export function createWorkerMetrics(io, workerId) {
  // TODO (Nhiem vu 5):
  // Ma hong: khong dem events_in, events_out va tra ve 0 cho connected.
  // Cach sua:
  // - Nghe &#96;io.on('connection', (socket) =&gt; socket.onAny(() =&gt; { eventsIn++; }))&#96;.
  // - trackEventOut(n = 1) cong vao eventsOut.
  // - snapshot() tra &#96;{ workerId, socket_io_connected: io.engine.clientsCount, socket_io_events_in: eventsIn, socket_io_events_out: eventsOut }&#96;.
  return {
    trackEventOut: () =&gt; {},
    snapshot: () =&gt; ({
      workerId,
      socket_io_connected: 0,
      socket_io_events_in: 0,
      socket_io_events_out: 0,
    }),
  };
}

export function computeClusterBalance(counts) {
  // TODO (Nhiem vu 5):
  // Ma hong: luon tra ratio: 1, imbalanced: false — khong phat hien worker moi deploy bi 0 ket noi (sticky lech).
  // Cach sua:
  // - Tinh min, max, total tu mang &#96;counts&#96;.
  // - ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2)).
  // - imbalanced = ratio &gt; 2.
  return { min: 0, max: 0, total: 0, ratio: 1, imbalanced: false };
}

export function installGracefulShutdown({
  io,
  httpServer,
  adapterHandle,
  pendingOps = [],
  timeoutMs = 2000,
  onExit = (code) =&gt; process.exit(code),
}) {
  // TODO (Nhiem vu 5):
  // Ma hong (chep dung loi that src/index.ts cua cuongthai.com o Bai 5.4):
  // Goi &#96;httpServer.close(...)&#96; ma KHONG goi &#96;io.close()&#96; -&gt; WebSocket dang mo khong tu dong,
  // tien trinh treo cho toi khi het han va bi SIGKILL!
  // Cach sua:
  // - Chan goi lap bang co &#96;shuttingDown&#96;.
  // - Buoc 1: goi &#96;await new Promise((resolve) =&gt; io.close(() =&gt; resolve()))&#96; TRUOC.
  // - Buoc 2: cho &#96;pendingOps&#96; voi &#96;Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)])&#96;.
  // - Buoc 3: dong &#96;adapterHandle?.close()&#96;.
  // - Buoc 4: goi &#96;onExit(0)&#96;.
  const handler = () =&gt; {
    httpServer.close(() =&gt; {
      onExit(0);
    });
  };
  process.on('SIGTERM', handler);
  return () =&gt; process.off('SIGTERM', handler);
}

// ============================================================================
// NHIEM VU 6 (Bai 5.5): Chon dung adapter theo 3 cau hoi quyet dinh
// ============================================================================
export function recommendAdapter(profile) {
  // TODO (Nhiem vu 6):
  // Ma hong: phan xa "luon chon redis" ngay ca voi 1 tien trinh hay 1 may node:cluster!
  // Cach sua (dung 3 cau hoi Bai 5.5 — KHONG them nhanh payload &gt; 8000 -&gt; redis):
  // 1) !multiWorker &amp;&amp; !multiMachine -&gt; 'memory' (single-process)
  // 2) multiWorker &amp;&amp; !multiMachine  -&gt; 'cluster' (single-machine-multi-worker, nho serialization: 'advanced')
  // 3) multiMachine &amp;&amp; hasRedis      -&gt; 'redis' (multi-machine-existing-redis)
  // 4) multiMachine &amp;&amp; !hasRedis &amp;&amp; modestTraffic &amp;&amp; hasPostgres -&gt; 'postgres'
  //    (luu y: payload &gt; 8000B van chay duoc tren Postgres khi da CREATE TABLE socket_io_attachments)
  // 5) Con lai (nhieu may, khong Redis, tai cao hoac khong co Postgres) -&gt; 'redis'
  void profile;
  return {
    adapter: 'redis',
    reason: 'always-redis',
    notes: [],
  };
}

// ============================================================================
// HAM DUNG WORKER CHO LABFLOW LIVE DESK (dung boi bo kiem thu)
// ============================================================================
export async function createLabWorker(port, config = {}) {
  const {
    workerId = 1,
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    autoJoinRoom = null,
    statsDelayMs = 0,
    enableGracefulShutdown = false,
    pendingOps = [],
    logger = () =&gt; {},
  } = config;

  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const metrics = createWorkerMetrics(io, workerId);

  // TODO (Nhiem vu 3):
  // Ma hong: khi &#96;config.wireAdapter !== false&#96;, code khoi dau QUEN goi &#96;await attachRedisAdapter(io, ...)&#96;
  // neu &#96;adapter === 'redis'&#96; -&gt; 3 worker chay in-memory rieng re, broadcast chi toi 1/3 nguoi dung!
  // Cach sua: goi &#96;const adapterHandle = await attachRedisAdapter(io, { adapter, redisUrl, connectTimeoutMs, requestsTimeout, fallback, logger })&#96;
  // TRUOC khi &#96;httpServer.listen(port)&#96;.
  let adapterHandle = {
    configured: adapter,
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState: { pubReady: false, subReady: false, errorCount: 0 },
    close: async () =&gt; {},
  };
  if (config.forceCallAttach) {
    adapterHandle = await attachRedisAdapter(io, {
      adapter,
      redisUrl,
      connectTimeoutMs,
      requestsTimeout,
      fallback,
      logger,
    });
  }

  io.use((socket, next) =&gt; {
    socket.data.userId = Number(socket.handshake.auth?.userId ?? 0);
    socket.data.name = String(socket.handshake.auth?.name ?? 'anon');
    socket.data.workerId = workerId;
    next();
  });

  io.on('connection', (socket) =&gt; {
    if (socket.data.userId) {
      socket.join(&#96;user:&#36;{socket.data.userId}&#96;);
    }
    if (autoJoinRoom) {
      socket.join(autoJoinRoom);
    }
    socket.on('lab:ping', (cb) =&gt; {
      metrics.trackEventOut(1);
      if (typeof cb === 'function') cb('pong');
    });
  });

  io.on('worker:stats', (cb) =&gt; {
    const reply = () =&gt; {
      cb({ workerId, connected: io.of('/').sockets.size });
    };
    if (statsDelayMs &gt; 0) setTimeout(reply, statsDelayMs);
    else reply();
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  let removeShutdown = () =&gt; {};
  if (enableGracefulShutdown) {
    removeShutdown = installGracefulShutdown({
      io,
      httpServer,
      adapterHandle,
      pendingOps,
    });
  }

  return {
    io,
    httpServer,
    adapterHandle,
    metrics,
    close: async () =&gt; {
      removeShutdown();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      await adapterHandle.close();
    },
  };
}</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all five Sprint 5 cluster incidents before writing any fix</h4>
<p><strong>Why this matters:</strong> Cluster bugs in production rarely throw loud exceptions — they fail silently for 2/3 of users. Like an on-call engineer reading staging logs before opening an IDE, reproduce all symptoms across <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">5.5</a> first.</p>
<p><strong>What to do:</strong> Run the diagnostic harness against the untouched starter code:</p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (untouched starter code):</strong></p>
<div class="out">=== CHAN DOAN SU CO LABFLOW LIVE DESK SPRINT 5 (MA KHOI DAU) ===

[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)
  3a Broadcast W2-&gt;lab:A201: adapter=Adapter localRoom=2 received=2/6 -&gt; FAIL
  3b fetchSockets &amp; RemoteSocket: local=2 cluster=2 peerW2Online=false remote.on=none dataMutated=null -&gt; FAIL
  3c socketsJoin/Leave (3 tab): afterJoin=0/3 afterLeave=0/3 -&gt; FAIL
  3d disconnectSockets(true): disconnected=1/3 serverReason=1/3 activeFalse=1/3 reconnects=0 leakedMsgs=1 -&gt; FAIL
this adapter does not support the serverSideEmit() functionality
this adapter does not support the serverSideEmit() functionality
  3e serverSideEmitWithAck: healthy(complete=false, workers=0, total=0) slowW3(complete=false, partialWorkers=0) -&gt; FAIL
  =&gt; Ket qua Nhiem vu 3: FAIL

[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)
  4a Chong gan muon &amp; fallback: before=1/1 afterLateStart=0/1 roomSize=0 health=ok(degraded=false) failFast=false -&gt; FAIL
  4b Redis CLIENT PAUSE 450ms: A(local)=20/20 B(viaRedis)=20/20 lost=0 -&gt; OK
  4c Redis restart: preB=5/5 localDuringDown=5/5 downHealth=ok upHealth=ok postB=10/10 missingErrWarn=28 -&gt; FAIL
  =&gt; Ket qua Nhiem vu 4: FAIL

[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)
  5a Graceful SIGTERM: exitCode=null signal=SIGKILL pendingOpDone=true transportClose=6/6 autoReconnecting=6/6 -&gt; FAIL
  5b Per-worker metrics &amp; balance: connected=0 in=0 out=0 balance([100,100,100])=1 balance([150,0,150])=1 balance([120,40,80])=1 -&gt; FAIL
  =&gt; Ket qua Nhiem vu 5: FAIL

[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)
  6a Config swap log: memory=Adapter(deg=false) redisLive=Adapter(deg=false) redisDead=Adapter(deg=false) -&gt; FAIL
  6b Decision engine: single=redis oneBoxCluster=redis multiWithRedis=redis multiPgModest=redis multiPg10KBTable=redis multiPgHeavy=redis -&gt; FAIL
  =&gt; Ket qua Nhiem vu 6: FAIL

=== TONG KET NGHIEM THU: 0/4 nhiem vu PASS ===</div>
<p><em>Note:</em> On line <code>4c</code>, the exact <code>missingErrWarn</code> count (28 on the authoring machine) varies slightly with CPU speed during the 220 ms Redis-down window; the key signal is that starter code always emits <code>&gt; 0</code> warnings and your fix must bring it to exactly <code>0</code>.</p>
<p>Before editing any file, fill in this <strong>5-row root-cause table</strong> in your notes:</p>
<table>
<thead><tr><th>Incident / Log symptom</th><th>Root cause (fill in)</th><th>Chapter 5 lesson (fill in)</th></tr></thead>
<tbody>
<tr><td>1. <code>3a</code>: <code>adapter=Adapter</code>, <code>received=2/6</code></td><td><em>…your diagnosis…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>2. <code>3b–3e</code>: <code>cluster=2</code>, <code>peerW2Online=false</code>, <code>afterJoin=0/3</code>, <code>leakedMsgs=1</code>, <code>serverSideEmit</code> error</td><td><em>…your diagnosis…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>3. <code>4a/4c</code>: <code>afterLateStart=0/1</code>, <code>roomSize=0</code>, <code>missingErrWarn=28</code>, <code>downHealth=ok</code></td><td><em>…your diagnosis…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>4. <code>5a/5b</code>: <code>signal=SIGKILL</code>, <code>connected=0 in=0 out=0</code>, balance ratios all <code>1</code></td><td><em>…your diagnosis…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>5. <code>6a/6b</code>: <code>redisDead=Adapter(deg=false)</code>, every scenario returns <code>redis</code></td><td><em>…your diagnosis…</em></td><td><em>…5.x…</em></td></tr>
</tbody>
</table>
<p>Then answer these <strong>3 diagnostic questions</strong> (sample answers for both the table and the 3 questions are in the Reference solution):</p>
<ol>
<li>Why does <code>3a</code> deliver to only <code>2/6</code> students with <strong>no error thrown</strong>, while <code>3e</code> prints <code>this adapter does not support the serverSideEmit() functionality</code>?</li>
<li>In <code>4a</code>, client <code>user:7</code> receives message 1 (<code>before=1/1</code>) and stays connected, yet after Redis starts 400 ms later message 2 drops (<code>afterLateStart=0/1</code>, <code>roomSize=0</code>). What wiped <code>adapter.rooms</code>?</li>
<li>In <code>5a</code>, why is the worker killed by <code>SIGKILL</code> after 2 seconds instead of exiting <code>0</code> even though <code>httpServer.close()</code> was called?</li>
</ol>
<p><strong>Done when:</strong> Running <code>diagnose</code> prints <code>0/4 nhiem vu PASS</code> on unmodified starter code, and you have filled in all 5 rows of the table plus answered all 3 diagnostic questions (verify your answers against the Reference solution after finishing).</p>

<h4>Task 2 — Complete the 3-worker benchmark &amp; pub/sub inspector (<code>do-cum-redis.mjs</code>)</h4>
<p><strong>Why this matters:</strong> Before patching the gateway, observe how Redis adapter actually works under the hood (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Lesson 5.1</a>): why local <code>rooms.get('lab:A201').size</code> on Worker 2 stays <code>2</code> even <em>with</em> Redis adapter while cluster-wide <code>fetchSockets()</code> returns <code>6</code>, how Redis channel names differ across 1 room / global / 2 rooms, why binary MessagePack beats JSON in size, and how many milliseconds Redis pub/sub adds.</p>
<p><strong>Starter scaffold (<code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code>):</strong> Worker/parent IPC boilerplate and temporary Redis lifecycle via <code>batRedisTam(19188)</code> + <code>await r.tat()</code> inside <code>try / finally</code> are already wired for you. Read the scaffold and fill in the four <code>TODO</code> blocks in two stages (<strong>2a</strong> then <strong>2b</strong>):</p>
<pre><code class="language-javascript">// do-cum-redis.mjs — Khung khoi dau Nhiem vu 2 (Bai 5.1): Do cum 3 worker, kenh pub/sub va do tre Redis adapter
// Chay tu thu muc goc: node chay/io-lab-5/khoi-dau/do-cum-redis.mjs
// Cong su dung: 19188 (Redis tam), 19189-19191 (3 tien trinh worker) — thuoc dai 19150-19199

import { fork, spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const REDIS_PORT = 19188;
const BASE_WORKER_PORT = 19188; // worker 1 -&gt; 19189, worker 2 -&gt; 19190, worker 3 -&gt; 19191
const ROOM = 'lab:A201';
const STUDENTS = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (fork) ========================
if (process.argv[2] === 'worker') {
  const workerId = Number(process.argv[3]);
  const mode = process.argv[4];
  const redisUrl = process.argv[5];
  const port = BASE_WORKER_PORT + workerId;

  const opts = {};
  let pub = null;
  let sub = null;
  if (mode === 'redis') {
    // TODO (Nhiem vu 2a — Chang B):
    // Tao 2 ket noi Redis rieng (pub + sub = pub.duplicate()), gan listener 'error' cho ca hai,
    // await Promise.all([pub.connect(), sub.connect()]), roi gan opts.adapter = createAdapter(pub, sub).
    void redisUrl;
    void createAdapter;
    void createClient;
  }

  const io = new Server(port, opts);
  io.on('connection', (socket) =&gt; {
    socket.join(ROOM);
    socket.on('bench:send', (seq) =&gt; {
      io.to(ROOM).emit('bench:msg', seq);
    });
  });

  process.on('message', async (msg) =&gt; {
    if (msg.cmd === 'broadcast') {
      io.to(ROOM).emit('lab:notice', { fromWorker: workerId, text: 'Mo phong A201' });
      const all = await io.in(ROOM).fetchSockets();
      process.send({
        cmd: 'broadcast:done',
        adapter: io.of('/').adapter.constructor.name,
        localSize: io.of('/').adapter.rooms.get(ROOM)?.size ?? 0,
        clusterSize: all.length,
      });
    } else if (msg.cmd === 'emit-single') {
      io.to(ROOM).emit('lab:notice', { id: 1, text: 'Thong bao phong A201' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-global') {
      io.emit('lab:system', { id: 2, text: 'Bao tri he thong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-multi') {
      io.to([ROOM, 'lab:B102']).emit('lab:notice', { id: 3, text: 'Hai phong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'shutdown') {
      await new Promise((r) =&gt; io.close(() =&gt; r()));
      if (pub?.isOpen) await pub.quit().catch(() =&gt; {});
      if (sub?.isOpen) await sub.quit().catch(() =&gt; {});
      process.exit(0);
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO TIEN TRINH CHA ========================
const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-cum-redis.mjs qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

// Goi batRedisTam(port) tu cong-cu/redis-tam.mjs va LUON goi r.tat() trong finally!
async function startTempRedis(port) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok &amp;&amp; ok !== 'ECONNREFUSED') {
        p.kill();
        throw new Error(&#96;Ket noi 127.0.0.1 bi chan (&#36;{ok}).&#96;);
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

async function spawnWorkers(mode, redisUrl) {
  const workers = [1, 2, 3].map((id) =&gt; fork(SELF_PATH, ['worker', String(id), mode, redisUrl]));
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          const onMsg = (m) =&gt; {
            if (m.cmd === 'ready') {
              w.off('message', onMsg);
              resolve();
            }
          };
          w.on('message', onMsg);
        }),
    ),
  );
  return workers;
}

async function stopWorkers(workers) {
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.exitCode !== null) return resolve();
          const t = setTimeout(() =&gt; {
            w.kill('SIGKILL');
            resolve();
          }, 1500);
          w.once('exit', () =&gt; {
            clearTimeout(t);
            resolve();
          });
          try {
            w.send({ cmd: 'shutdown' });
          } catch {
            w.kill('SIGKILL');
          }
        }),
    ),
  );
}

function askWorker(worker, cmd, expectedDone) {
  return new Promise((resolve) =&gt; {
    const onMsg = (m) =&gt; {
      if (m.cmd === expectedDone) {
        worker.off('message', onMsg);
        resolve(m);
      }
    };
    worker.on('message', onMsg);
    worker.send({ cmd });
  });
}

let redisSrv = null;
try {
  redisSrv = await startTempRedis(REDIS_PORT);
  console.log('=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===');

  for (const mode of ['memory', 'redis']) {
    const workers = await spawnWorkers(mode, redisSrv.url);
    const received = new Set();

    // TODO (Nhiem vu 2a — Chang A &amp; B):
    // 1) Noi 6 sinh vien (STUDENTS) chia vong tron vao 3 worker: workerId = (i % 3) + 1, cong BASE_WORKER_PORT + workerId
    //    (transports: ['websocket'], forceNew: true, reconnection: false). Nghe 'lab:notice' -&gt; received.add(name).
    // 2) Cho ca 6 client 'connect', doi 200ms, roi goi &#96;await askWorker(workers[1], 'broadcast', 'broadcast:done')&#96; va doi 250ms.
    // 3) In dung 4 dong ket qua theo mau trong de bai (ten che do, adapter/localSize/clusterSize, tung sinh vien OK/MISS, tong x/6).
    const clients = [];
    void clientIo;
    void received;
    void askWorker;

    if (mode === 'redis') {
      // TODO (Nhiem vu 2b — Chang C: Soi kenh Redis pub/sub that):
      // 1) Mo inspectClient + subClient = inspectClient.duplicate(), await connect().
      // 2) Goi &#96;PUBSUB NUMSUB socket.io-request#/#&#96; va in so worker dang nghe (phai = 3).
      // 3) Goi &#96;subClient.pSubscribe('socket.io#*', cb, true)&#96; (tham so thu 3 = true de nhan Buffer tho do byte).
      // 4) Lan luot gui 'emit-single', 'emit-global', 'emit-multi' cho workers[0], in channel &amp; msgpackBytes,
      //    roi so msgpackBytes cua single-room voi JSON tuong duong (127B).
      // 5) pUnsubscribe va quit() ca hai client.

      // TODO (Nhiem vu 2b — Chang D: Do do tre 200 luot broadcast):
      // 1) Lay sender = clients[0] (An o W1), localPeer = clients[3] (Dung o W1), remotePeer = clients[1] (Binh o W2).
      // 2) Lap 200 luot: do performance.now() truoc khi sender.emit('bench:send', i), doi ca localPeer va remotePeer nhan 'bench:msg'.
      // 3) Sap xep mang do tre, lay p50 local vs remote, in dung 3 dong theo mau trong de bai.
    }

    clients.forEach(({ socket }) =&gt; socket.close());
    await stopWorkers(workers);
    await wait(150);
  }

  console.log('&#92;n=== KET THUC DO CUM (PASS) ===');
} finally {
  if (redisSrv) await redisSrv.close();
}
process.exit(0);</code></pre>
<p><strong>What to do — Part 2a (Stages A &amp; B: 3-worker broadcast comparison):</strong></p>
<ol>
<li><strong>Worker Redis attach (Stage B):</strong> In worker mode when <code>mode === 'redis'</code>, create two dedicated Redis clients (<code>pub</code> and <code>sub = pub.duplicate()</code>), attach <code>'error'</code> listeners to both, connect both in parallel, and pass <code>opts.adapter = createAdapter(pub, sub)</code> into <code>new Server(port, opts)</code>.</li>
<li><strong>Parent comparison loop (Stages A &amp; B):</strong> Connect all 6 students (<code>STUDENTS</code>) round-robin across workers <code>1, 2, 3</code> on ports <code>19189–19191</code> (<code>workerId = (i % 3) + 1</code>), wait for all 6 to connect plus 200 ms, ask Worker 2 (<code>workers[1]</code>) to run <code>'broadcast'</code>, wait 250 ms, and print the 4 lines matching the exact format in the expected output below (mode header, adapter + local size + cluster size, per-student <code>OK/MISS</code>, and <code>x/6</code> summary).</li>
</ol>
<p><strong>What to do — Part 2b (Stages C &amp; D: live Redis pub/sub inspection &amp; 200-sample latency):</strong></p>
<ol>
<li><strong>Stage C (Channel &amp; payload inspection inside <code>if (mode === 'redis')</code>):</strong> Connect a separate <code>inspectClient</code> and <code>subClient = inspectClient.duplicate()</code>. Run <code>PUBSUB NUMSUB socket.io-request#/#</code> to verify all <code>3</code> workers are listening, subscribe with <code>subClient.pSubscribe('socket.io#*', cb, true)</code> (passing <code>true</code> as the 3rd argument in <code>redis</code> 4.7.1 so <code>message</code> is a raw <code>Buffer</code> for exact byte measurement), trigger <code>'emit-single'</code>, <code>'emit-global'</code>, and <code>'emit-multi'</code> on Worker 1 (<code>workers[0]</code>), print each channel and <code>msgpackBytes</code>, compare single-room MessagePack bytes against the equivalent JSON payload (<code>127B</code>), then unsubscribe and quit both clients.</li>
<li><strong>Stage D (200-sample latency benchmark):</strong> Using <code>An</code> (<code>clients[0]</code> on W1) as sender, <code>Dung</code> (<code>clients[3]</code> on W1) as local peer, and <code>Binh</code> (<code>clients[1]</code> on W2) as remote peer, emit 200 sequential <code>bench:send</code> messages, time both arrivals on the same process clock (<code>performance.now()</code>), sort latencies, and print the <code>p50</code> lines in the exact format below.</li>
</ol>
<p><strong>Run and verify deterministically against the reference output:</strong> Because the two <code>p50=</code> lines vary slightly across CPUs, strip only <code>p50=</code> lines and <code>diff</code> every remaining line verbatim against <code>chay/io-lab-5/giai/task2-do-cum.txt</code>:</p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/do-cum-redis.mjs | grep -v 'p50=' &gt; /tmp/task2-me.txt
grep -v 'p50=' chay/io-lab-5/giai/task2-do-cum.txt &gt; /tmp/task2-ref.txt
diff -u /tmp/task2-ref.txt /tmp/task2-me.txt</code></pre>
<p><strong>Expected output (captured on authoring machine — your two <code>p50=</code> values will vary slightly, while all other 19 non-empty lines must match verbatim):</strong></p>
<div class="out">=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===

-- KHONG adapter (in-memory) | Worker 2 goi io.to('lab:A201').emit(...) --
  adapter = Adapter | local rooms.get('lab:A201').size = 2 | fetchSockets() = 2
  An(W1):MISS  Binh(W2):OK  Chi(W3):MISS  Dung(W1):MISS  Ha(W2):OK  Khoa(W3):MISS
  =&gt; ket qua: 2/6 sinh vien nhan duoc

-- CO Redis adapter | Worker 2 goi io.to('lab:A201').emit(...) --
  adapter = RedisAdapter | local rooms.get('lab:A201').size = 2 | fetchSockets() = 6
  An(W1):OK  Binh(W2):OK  Chi(W3):OK  Dung(W1):OK  Ha(W2):OK  Khoa(W3):OK
  =&gt; ket qua: 6/6 sinh vien nhan duoc

-- Soi kenh Redis pub/sub that (PSUBSCRIBE socket.io#*) --
  PUBSUB NUMSUB socket.io-request#/# = 3 (dung 3 worker dang nghe)
  1 room  (io.to("lab:A201").emit)               -&gt; channel=socket.io#/#lab:A201# | msgpackBytes=101
  global  (io.emit)                              -&gt; channel=socket.io#/# | msgpackBytes=88
  2 rooms (io.to(["lab:A201","lab:B102"]).emit)  -&gt; channel=socket.io#/# | msgpackBytes=99
  So sanh kich thuoc 1 goi single-room: msgpack=101B &lt; jsonTuongDuong=127B

-- Do do tre 200 luot broadcast (cung 1 dong ho) --
  cung Worker 1 (local)  : nhan 200/200 | p50=0.19 ms
  sang Worker 2 (Redis)  : nhan 200/200 | p50=0.30 ms (them ~0.11 ms qua Redis pub/sub)

=== KET THUC DO CUM (PASS) ===</div>
<p><strong>Done when:</strong> <code>do-cum-redis.mjs</code> exits with code <code>0</code>, the <code>diff -u</code> command above prints nothing (exit code <code>0</code> — confirming <code>2/6</code> vs <code>6/6</code>, local room size <code>2</code> vs <code>fetchSockets() = 6</code>, <code>PUBSUB NUMSUB = 3</code>, exact channel names <code>socket.io#/#lab:A201#</code> and <code>socket.io#/#</code>, and <code>msgpack=101B &lt; jsonTuongDuong=127B</code>), and both <code>p50=</code> lines show <code>nhan 200/200</code>.</p>

<h4>Task 3 — Attach Redis adapter before listening and fix four cluster-wide operations</h4>
<p><strong>Why this matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Lesson 5.1</a> and <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">Lesson 5.2</a> show the biggest trap of multi-worker Socket.IO: local APIs never throw — they silently operate on only 1/N of users. For security actions like banning a hijacked account, disconnecting only the local worker leaves tabs on other workers open and receiving private events even after database tokens are revoked.</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code> to achieve the following cluster behaviors (check Hints 2–3 if you need the exact Socket.IO API names):</p>
<ol>
<li><strong>Wire adapter unconditionally before listening:</strong> In <code>createLabWorker()</code>, <strong>delete</strong> the dummy <code>let adapterHandle = { ... }</code> object and the <code>if (config.forceCallAttach) { ... }</code> branch, and replace them with a single <code>const adapterHandle = await attachRedisAdapter(io, { adapter, redisUrl, connectTimeoutMs, requestsTimeout, fallback, logger });</code> placed <strong>before</strong> <code>httpServer.listen(port, '127.0.0.1', resolve)</code>.</li>
<li><strong>Attach synchronously before returning:</strong> In <code>attachRedisAdapter()</code>, remove the fire-and-forget <code>void (async () =&gt; ...)()</code> block; connect both dedicated Redis clients (with <code>'error'</code> listeners on both) and attach the Redis adapter before returning so the server never opens its port with an unwired adapter.</li>
<li><strong><code>getClusterOnlineCount(io)</code>:</strong> Count all connected users across all 3 workers (6 total), not just the calling worker's local map (2).</li>
<li><strong><code>isUserOnlineCluster(io, userId)</code>:</strong> Detect whether a user is online even when their socket lives on a different worker (fixing the <code>call.socket.ts:161</code> bug). Note that the test also checks <code>RemoteSocket</code> properties: remote handles cannot register event listeners (<code>remote.on === undefined</code>) and mutating <code>remote.data</code> does not change the owning worker's state because <code>data</code> is a snapshot.</li>
<li><strong><code>setUserRoleRoom(io, userId, room, join)</code>:</strong> Add or remove all 3 tabs of user 42 (spread across Workers 1, 2, and 3) into/from <code>room</code> in one cluster-wide operation.</li>
<li><strong><code>forceLogoutUserCluster(io, userId)</code>:</strong> Immediately disconnect all 3 tabs of user 42 across every worker so clients receive <code>"io server disconnect"</code>, stop auto-reconnecting (<code>active === false</code>), and receive <code>0</code> leaked private messages afterward.</li>
<li><strong><code>collectClusterStats(io, localStats)</code>:</strong> Gather connection counts from every worker across the cluster <em>including</em> the calling worker itself, sorted by <code>workerId</code>, returning <code>{ complete: true, respondingWorkers, totalSockets, workers }</code> when healthy. When a slow worker misses the timeout, do not swallow the failure as complete or zero — return the partial data received so far combined with <code>localStats</code> and mark <code>complete: false</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)
  3a Broadcast W2-&gt;lab:A201: adapter=RedisAdapter localRoom=2 received=6/6 -&gt; OK
  3b fetchSockets &amp; RemoteSocket: local=2 cluster=6 peerW2Online=true remote.on=undefined dataMutated=false -&gt; OK
  3c socketsJoin/Leave (3 tab): afterJoin=3/3 afterLeave=0/3 -&gt; OK
  3d disconnectSockets(true): disconnected=3/3 serverReason=3/3 activeFalse=3/3 reconnects=0 leakedMsgs=0 -&gt; OK
  3e serverSideEmitWithAck: healthy(complete=true, workers=3, total=6) slowW3(complete=false, partialWorkers=2) -&gt; OK
  =&gt; Ket qua Nhiem vu 3: PASS</div>
<p><strong>Done when:</strong> All five checks <code>3a–3e</code> report <code>OK</code> and Task 3 prints <code>=&gt; Ket qua Nhiem vu 3: PASS</code>.</p>

<h4>Task 4 — Harden against Redis failure modes, prevent late-attach room wipes, and expose adapter health</h4>
<p><strong>Why this matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">Lesson 5.3</a> proved three production hazards on real Redis: (1) attaching <code>io.adapter(...)</code> <em>late</em> after clients have joined rooms swaps in an empty adapter and wipes all room memberships while clients still appear connected; (2) <code>CLIENT PAUSE</code> stalls delivery without dropping messages, whereas a Redis restart breaks the TCP link, drops in-flight pub/sub traffic while down, and triggers client errors; (3) omitting <code>'error'</code> listeners on duplicated <code>pub</code>/<code>sub</code> clients floods warnings or crashes Node, and without a real health check Ops is blind to silent in-memory fallback.</p>
<p><strong>What to do:</strong> Harden <code>attachRedisAdapter()</code> and implement <code>getAdapterHealth()</code> in <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code>:</p>
<ol>
<li><strong>Bound startup connection &amp; never attach late:</strong> During startup, enforce <code>connectTimeoutMs</code> and cap startup retries so that if Redis is unreachable at boot, both Redis clients are aborted and disconnected cleanly inside <code>catch</code> and can <strong>never</strong> attach later after sockets have joined rooms. When startup fails, throw the error if <code>fallback === 'fail-fast'</code>, or log and return a degraded in-memory handle (<code>degraded: true</code>) if <code>fallback === 'memory'</code>.</li>
<li><strong>Recover automatically after mid-run Redis restarts:</strong> Once initial startup succeeds, allow fast reconnection so that if Redis restarts later during live traffic, both <code>pubClient</code> and <code>subClient</code> reconnect and resume cross-worker delivery automatically.</li>
<li><strong>Eliminate missing-error-handler warnings:</strong> Attach error and connection lifecycle listeners to <strong>both</strong> <code>pubClient</code> and <code>subClient</code> so a Redis restart produces <code>0</code> missing-error-handler warnings.</li>
<li><strong>Implement truthful <code>getAdapterHealth(io, adapterHandle)</code>:</strong> Inspect the live adapter class name on <code>io</code> alongside the configured mode and both Redis clients' readiness state. Return <code>{ configured, actual, healthy, degraded, pubReady, subReady, reason }</code> where <code>reason</code> distinguishes single-instance memory mode (<code>'single-instance-memory'</code>), healthy Redis (<code>'ok'</code>), degraded startup fallback (<code>'fallback-in-memory'</code>), and live Redis disconnect (<code>'redis-disconnected'</code>).</li>
</ol>
<p><strong>Diagnostic check for <code>4b</code> (Redis freeze vs restart):</strong> You may have noticed in Task 1 (<code>diagnose</code>) that line <code>4b</code> (<code>CLIENT PAUSE 450ms</code>) already printed <code>OK</code> even on the broken starter code (because <code>kiem-thu.mjs</code> passes <code>forceCallAttach: true</code> in Task 4). Before moving on, answer this question in your notes (sample answer in Reference solution): <em>Why did <code>4b</code> (<code>CLIENT PAUSE 450ms</code>) already pass before any fix, while <code>4c</code> (Redis restart) failed?</em></p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)
  4a Chong gan muon &amp; fallback: before=1/1 afterLateStart=1/1 roomSize=1 health=fallback-in-memory(degraded=true) failFast=true -&gt; OK
  4b Redis CLIENT PAUSE 450ms: A(local)=20/20 B(viaRedis)=20/20 lost=0 -&gt; OK
  4c Redis restart: preB=5/5 localDuringDown=5/5 downHealth=redis-disconnected upHealth=ok postB=10/10 missingErrWarn=0 -&gt; OK
  =&gt; Ket qua Nhiem vu 4: PASS</div>
<p><strong>Done when:</strong> <code>4a</code> preserves <code>afterLateStart=1/1</code> and <code>roomSize=1</code> when Redis boots late (and rejects boot under <code>fail-fast</code>), <code>4b</code> passes <code>CLIENT PAUSE 450ms</code> with <code>lost=0</code>, and <code>4c</code> transitions health <code>redis-disconnected -&gt; ok</code> across a real Redis restart with <code>postB=10/10</code> and <code>missingErrWarn=0</code>.</p>

<h4>Task 5 — Practice Steps 4 &amp; 5 of the scale checklist: graceful SIGTERM shutdown and per-worker balance metrics</h4>
<p><strong>Why this matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">Lesson 5.4</a> lays out five prerequisites in order before adding a second worker: (1) sticky sessions (practiced in <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> / <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Lesson 2.3</a> — without sticky, HTTP long-polling fails with HTTP 400 before upgrading), (2) Redis adapter attached (Tasks 2–4), (3) state keyed by <code>userId</code> (wired as <code>user:&#36;{userId}</code> in <code>createLabWorker</code> and extended with Redis presence in <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a>), (4) per-worker metrics, and (5) graceful shutdown. On <code>cuongthai.com</code>, missing Step 5 hung every deploy for 10 seconds until <code>SIGKILL</code>, and missing Step 4 hid rolling-restart load imbalance (<code>[150, 0, 150]</code>).</p>
<p><strong>What to do:</strong> Implement Steps 4 and 5 in three functions inside <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code>:</p>
<ol>
<li><strong><code>installGracefulShutdown(...)</code>:</strong> Guard against duplicate <code>SIGTERM</code> signals, then execute shutdown in strict order: (1) close Socket.IO first so open WebSockets disconnect cleanly with <code>"transport close"</code> (allowing clients to auto-reconnect immediately to healthy workers) and do not pin the HTTP server open; (2) wait for any <code>pendingOps</code> to settle up to <code>timeoutMs</code>; (3) close the Redis adapter handle; (4) exit cleanly via <code>onExit(0)</code>.</li>
<li><strong><code>createWorkerMetrics(io, workerId)</code>:</strong> Track live connected clients on this worker, count every incoming event across connected sockets, increment outgoing event counts via <code>trackEventOut(count)</code>, and expose <code>{ workerId, socket_io_connected, socket_io_events_in, socket_io_events_out }</code> from <code>snapshot()</code>.</li>
<li><strong><code>computeClusterBalance(counts)</code>:</strong> Given per-worker socket counts, compute <code>{ min, max, total, ratio, imbalanced }</code> where <code>ratio</code> is <code>max / min</code> (rounded to 2 decimals, handling <code>min === 0</code> cleanly so <code>[150, 0, 150]</code> yields <code>Infinity</code> rather than <code>NaN</code> or <code>1</code>) and flag <code>imbalanced: true</code> whenever <code>ratio &gt; 2</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)
  5a Graceful SIGTERM: exitCode=0 signal=null pendingOpDone=true transportClose=6/6 autoReconnecting=6/6 -&gt; OK
  5b Per-worker metrics &amp; balance: connected=6 in=12 out=12 balance([100,100,100])=1 balance([150,0,150])=Infinity balance([120,40,80])=3 -&gt; OK
  =&gt; Ket qua Nhiem vu 5: PASS</div>
<p><strong>Done when:</strong> The worker exits cleanly with <code>exitCode=0</code> and <code>signal=null</code> (no <code>SIGKILL</code>), completes <code>pendingOpDone=true</code>, disconnects all 6 clients with <code>"transport close"</code> and <code>autoReconnecting=6/6</code>, and reports accurate per-worker metrics plus balance ratios <code>1 / Infinity / 3</code>.</p>

<h4>Task 6 — One-line adapter swap, mismatch logging, and Lesson 5.5's 3-question adapter selector</h4>
<p><strong>Why this matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">Lesson 5.5</a> emphasizes that Redis is not automatically the right answer: adding Redis to a single-process VPS or a single-machine <code>node:cluster</code> box adds latency and an extra service to operate, while choosing Postgres adapter for modest multi-machine traffic works well — even for 10 KB payloads once you create the <code>socket_io_attachments</code> table. Because swapping adapters is a one-line config change, the real question is always "what fits today's deployment?" paired with startup logs that compare <code>configured</code> vs <code>actual</code>.</p>
<p><strong>What to do:</strong> Verify that <code>attachRedisAdapter()</code> logs and returns truthful <code>{ configured, actual, degraded }</code> across all three modes (<code>memory</code>, healthy <code>redis</code>, dead <code>redis</code>), then implement <code>recommendAdapter(profile)</code> in <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code> following <strong>strictly</strong> the three decision questions of Lesson 5.5 (do <em>not</em> add extra payload-size branches that reject Postgres):</p>
<ol>
<li><strong>Question 1 — Multiple machines?</strong> Single process (<code>!multiWorker &amp;&amp; !multiMachine</code>) → <code>'memory'</code>. Multiple workers on one machine (<code>multiWorker &amp;&amp; !multiMachine</code>) → <code>'cluster'</code> (remind operators of <code>@socket.io/sticky</code> and <code>cluster.setupPrimary({ serialization: 'advanced' })</code>).</li>
<li><strong>Question 2 — Already running Redis?</strong> Multi-machine with Redis already in place → <code>'redis'</code>.</li>
<li><strong>Question 3 — Modest realtime traffic and already running Postgres?</strong> Multi-machine without Redis, where traffic is modest (<code>modestTraffic === true</code>) and Postgres is already running → <code>'postgres'</code> (note that <code>LISTEN/NOTIFY</code> has an 8,000-byte limit and payloads above 8 KB still work on Postgres once <code>socket_io_attachments</code> is created). Otherwise (heavy realtime traffic or no Postgres) → <code>'redis'</code>.</li>
</ol>
<p><strong>Conceptual check (Postgres 10 KB attachments trap):</strong> Answer in your notes (sample answer in Reference solution): <em>In Lesson 5.5's real Postgres measurement, why did a 10 KB broadcast drop silently with zero logs before <code>CREATE TABLE socket_io_attachments ...</code>, yet succeed (10,000 chars received, 1 row stored) right after creating that table?</em></p>
<p><em>Note on optional packages:</em> <code>@socket.io/cluster-adapter</code> and <code>@socket.io/postgres-adapter</code> are not pre-installed in this lab's <code>node_modules/</code>, so Task 6 tests live config swapping between <code>memory</code> and <code>redis</code> plus the pure 3-question decision function <code>recommendAdapter()</code>.</p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-5/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 6):</strong></p>
<div class="out">[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)
  6a Config swap log: memory=Adapter(deg=false) redisLive=RedisAdapter(deg=false) redisDead=Adapter(deg=true) -&gt; OK
  6b Decision engine: single=memory oneBoxCluster=cluster multiWithRedis=redis multiPgModest=postgres multiPg10KBTable=postgres multiPgHeavy=redis -&gt; OK
  =&gt; Ket qua Nhiem vu 6: PASS</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 6</code> passes all 6 decision scenarios (including <code>multiPg10KBTable=postgres</code> and <code>multiPgHeavy=redis</code>) and running <code>node chay/io-lab-5/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> with exit code <code>0</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming attaching Redis adapter synchronizes local room tables across workers.</strong> It does NOT. The adapter relays outbound broadcasts and cluster RPC requests over Redis pub/sub. <code>io.of('/').adapter.rooms.get('lab:A201')</code> on Worker 2 still holds only Worker 2's own sockets (2 out of 6 in Task 2!). Reading <code>io.of('/').sockets.size</code> or <code>adapter.rooms.get(...)</code> in a cluster never throws — it silently reports ~1/N of reality. Always use <code>await io.fetchSockets()</code> (for low-frequency admin endpoints) or Redis Set presence (for hot paths from <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Lesson 4.3</a>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>void attachRedisAdapter(io)</code> without awaiting before <code>listen()</code>.</strong> If Redis is temporarily down at startup and <code>node-redis</code> retries in the background, clients connect and join rooms on the default in-memory <code>Adapter</code>. Seconds later when Redis recovers, <code>io.adapter(createAdapter(pub, sub))</code> swaps in a brand-new empty <code>RedisAdapter</code> — silently wiping every connected socket's room memberships while <code>client.connected</code> still says <code>true</code>. Always bound startup connection with a timeout before <code>listen()</code> and disconnect aborted clients cleanly.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>httpServer.close()</code> on <code>SIGTERM</code> without calling <code>io.close()</code> first.</strong> Node's <code>http.Server.close()</code> only stops accepting new connections and waits for all open TCP connections to finish. WebSocket connections stay open indefinitely, so the callback never fires and the worker hangs until Docker/Kubernetes sends <code>SIGKILL</code> after the grace period (10 s default in Docker). Call <code>io.close()</code> first so clients receive <code>"transport close"</code> and reconnect immediately to healthy workers.</p></div>
<ul>
<li><strong>Forgetting <code>'error'</code> listeners on <code>pubClient</code> and <code>subClient</code>:</strong> Calling <code>base.duplicate()</code> in <code>node-redis</code> 4 does <em>not</em> copy event listeners from <code>base</code>. During a Redis restart, missing <code>'error'</code> listeners trigger dozens of warnings (28 in Task 1) or crash Node. Attach <code>'error'</code> listeners to both clients, and register <code>process.on('unhandledRejection', ...)</code> because in-flight <code>PUBLISH</code> calls reject when the socket drops.</li>
<li><strong>Assuming <code>await io.in('user:42').socketsJoin('vip')</code> waits for the cluster to finish:</strong> With <code>@socket.io/redis-adapter</code>, <code>socketsJoin()</code>, <code>socketsLeave()</code>, and <code>disconnectSockets()</code> only publish the request to Redis and return <code>undefined</code> (so <code>await</code> does not wait). <strong>Even local sockets</strong> on the calling worker join or leave only after the Redis pub/sub round-trip returns (measured in <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">Lesson 5.2</a>: <code>0</code> sockets right after the call, <code>3/3</code> after 50 ms). Always wait (e.g. 50–150 ms or poll <code>await io.in(room).fetchSockets()</code>) before asserting room membership or emitting to the newly joined room.</li>
<li><strong>Sharing one Redis connection for both pub and sub:</strong> Once a Redis client executes <code>SUBSCRIBE</code> / <code>PSUBSCRIBE</code>, Redis puts that connection into subscriber mode and rejects regular commands like <code>PUBLISH</code> or <code>GET</code>. Always pass two distinct connected clients (<code>pubClient</code> and <code>subClient</code>).</li>
<li><strong>Using <code>@socket.io/cluster-adapter</code> without <code>cluster.setupPrimary({ serialization: 'advanced' })</code>:</strong> Omitting that single line corrupts binary Buffers over IPC, leaving clients stuck on <code>xhr poll error</code> forever (measured in <a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">Lesson 5.5</a>).</li>
</ul>

<h3>💡 Hints</h3>
<p>Attempt each task yourself first. Open hints one level at a time only if you get stuck.</p>
<details><summary>Hint 1 — Thinking direction for Tasks 2–6</summary>
<ul>
<li><strong>Task 2:</strong> Start with <code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code> — the worker/parent IPC plumbing and <code>batRedisTam(19188)</code>/<code>r.tat()</code> inside <code>try / finally</code> are already written. Finish 2a (attach Redis adapter in worker mode + connect 6 students round-robin) and run it before starting 2b (inspect channels with a separate Redis client + measure 200 sequential sends on one process clock).</li>
<li><strong>Task 3:</strong> Think in pairs: every single-process call that reads local memory (<code>sockets.size</code>, <code>adapter.rooms.get</code>, looping local sockets) must be replaced by a cluster-wide operation that broadcasts a request through the adapter. For worker stats RPC, remember a worker's inter-worker broadcast only asks the <em>other</em> workers, never itself.</li>
<li><strong>Task 4:</strong> Separate <em>boot-time</em> failure from <em>runtime</em> failure. If Redis is down at boot, you must abort and close both Redis clients before opening the HTTP port so they can never reconnect later and replace the adapter. Once boot succeeds, you want fast retries so a mid-run Redis restart self-heals.</li>
<li><strong>Task 5:</strong> Ask what keeps <code>httpServer.close()</code> from firing its callback (long-lived WebSockets), and make sure your shutdown sequence closes Socket.IO first, drains pending DB promises with a timeout cap, closes Redis, then exits <code>0</code>. For load balance, think carefully about dividing by zero when a restarted worker has <code>0</code> sockets.</li>
<li><strong>Task 6:</strong> Re-read the three questions in Lesson 5.5 in exact order: (1) single vs multi-machine, (2) already have Redis?, (3) modest traffic + already have Postgres?. Do not invent a payload-size cutoff that overrides Postgres.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact APIs and core code patterns</summary>
<ul>
<li><strong>Task 2 APIs:</strong> Use <code>inspectClient.sendCommand(['PUBSUB', 'NUMSUB', 'socket.io-request#/#'])</code> (count is at index <code>1</code>) and <code>await subClient.pSubscribe('socket.io#*', (message, channel) =&gt; { ... }, true)</code> (3rd argument <code>true</code> returns raw <code>Buffer</code> for <code>Buffer.byteLength(message)</code>).</li>
<li><strong>Task 3 APIs:</strong> Local-to-cluster mapping: <code>sockets.size</code> → <code>await io.fetchSockets()</code>; <code>adapter.rooms.get('user:' + id)</code> → <code>await io.in('user:' + id).fetchSockets()</code>; local join/leave loop → <code>io.in('user:' + id).socketsJoin(room)</code> / <code>.socketsLeave(room)</code>; local disconnect loop → <code>io.in('user:' + id).disconnectSockets(true)</code>; inter-worker stats → <code>await io.serverSideEmitWithAck('worker:stats')</code>.</li>
</ul>
<p><strong>Task 4 pattern — bounded startup attach without late room wipe:</strong></p>
<pre><code class="language-javascript">let startupPhase = true;
let startupAborted = false;

const makeRedisClient = (role) =&gt; {
  const client = createClient({
    url: redisUrl,
    socket: {
      connectTimeout: connectTimeoutMs,
      reconnectStrategy: (retries) =&gt; {
        if (startupAborted) return new Error('startup connect aborted');
        if (startupPhase &amp;&amp; retries &gt;= 2) return new Error('startup redis unreachable');
        return Math.min(retries * 40, 250);
      },
    },
  });
  client.on('error', () =&gt; { /* update readyState[role] = false &amp; errorCount++ */ });
  client.on('ready', () =&gt; { /* update readyState[role] = true */ });
  return client;
};</code></pre>
<p><strong>Task 3 pattern — partial responses on <code>serverSideEmitWithAck</code> timeout:</strong></p>
<pre><code class="language-javascript">try {
  const remote = await io.serverSideEmitWithAck('worker:stats');
  const workers = [localStats, ...remote].sort((a, b) =&gt; a.workerId - b.workerId);
  return {
    complete: true,
    respondingWorkers: workers.length,
    totalSockets: workers.reduce((s, w) =&gt; s + w.connected, 0),
    workers,
  };
} catch (err) {
  const partialRemote = Array.isArray(err?.responses) ? err.responses : [];
  const workers = [localStats, ...partialRemote].sort((a, b) =&gt; a.workerId - b.workerId);
  return {
    complete: false,
    error: err?.message,
    respondingWorkers: workers.length,
    totalSockets: workers.reduce((s, w) =&gt; s + w.connected, 0),
    workers,
  };
}</code></pre>
</details>
<details><summary>Hint 3 — Near-solution details for health check, shutdown, balance, and selector</summary>
<ul>
<li><strong><code>getAdapterHealth(io, adapterHandle)</code>:</strong> Read <code>actual = io.of('/').adapter.constructor.name</code>. If <code>configured === 'memory'</code> return <code>healthy: true, degraded: false, reason: 'single-instance-memory'</code>. When <code>configured === 'redis'</code>, check <code>attached = actual === 'RedisAdapter'</code>, <code>pubReady = Boolean(adapterHandle?.pubClient?.isReady)</code>, <code>subReady = Boolean(adapterHandle?.subClient?.isReady)</code>; set <code>healthy = attached &amp;&amp; pubReady &amp;&amp; subReady</code>, <code>degraded = !healthy</code>, and <code>reason = healthy ? 'ok' : (!attached ? 'fallback-in-memory' : 'redis-disconnected')</code>.</li>
<li><strong><code>installGracefulShutdown(...)</code>:</strong> Guard with <code>let shuttingDown = false</code>; wrap <code>io.close</code> in <code>await new Promise((resolve) =&gt; io.close(() =&gt; resolve()))</code>; then <code>if (pendingOps.length &gt; 0) await Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)])</code>; then <code>if (adapterHandle?.close) await adapterHandle.close()</code>; finally call <code>onExit(0)</code>.</li>
<li><strong><code>createWorkerMetrics(io, workerId)</code>:</strong> Increment <code>eventsIn</code> inside <code>io.on('connection', (socket) =&gt; socket.onAny(() =&gt; { eventsIn++; }))</code>, add <code>count</code> in <code>trackEventOut(count = 1)</code>, and read <code>socket_io_connected: io.engine.clientsCount</code> in <code>snapshot()</code>.</li>
<li><strong><code>computeClusterBalance(counts)</code>:</strong> Compute <code>min = Math.min(...counts)</code>, <code>max = Math.max(...counts)</code>, <code>total</code>, <code>ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2))</code>, and <code>imbalanced = ratio &gt; 2</code>.</li>
<li><strong><code>recommendAdapter(profile)</code>:</strong> Check in order: (1) <code>!multiWorker &amp;&amp; !multiMachine</code> → <code>'memory'</code>; (2) <code>multiWorker &amp;&amp; !multiMachine</code> → <code>'cluster'</code>; (3) <code>hasRedis</code> → <code>'redis'</code>; (4) <code>modestTraffic &amp;&amp; hasPostgres</code> → <code>'postgres'</code>; (5) fallback → <code>'redis'</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Accurate diagnosis of all 5 Sprint 5 incidents</td><td>1</td><td>Run <code>kiem-thu.mjs diagnose</code> on untouched starter code (<code>0/4 PASS</code>), fill all 5 table rows, and verify your 3 answers against the Reference solution.</td></tr>
<tr><td>Task 2 — Complete 3-worker benchmark &amp; pub/sub inspector (<code>do-cum-redis.mjs</code>)</td><td>2</td><td>Run <code>diff -u</code> comparing non-<code>p50=</code> output against <code>giai/task2-do-cum.txt</code> (empty diff, exit <code>0</code>) and confirm <code>nhan 200/200</code> on both <code>p50=</code> lines.</td></tr>
<tr><td>Task 3 — Attach Redis adapter &amp; 4 Adapter APIs (<code>kiem-thu.mjs 3</code>)</td><td>2.5</td><td><code>3a–3e</code> all <code>OK</code>: <code>6/6</code> broadcast, <code>fetchSockets()=6</code>, <code>peerW2Online=true</code>, <code>RemoteSocket</code> snapshot check, <code>3/3</code> join/leave, <code>3/3</code> force-logout with <code>0</code> leaks, and healthy + partial-timeout <code>serverSideEmitWithAck</code>.</td></tr>
<tr><td>Task 4 — Redis failure modes, no late-attach room wipe &amp; health (<code>kiem-thu.mjs 4</code>)</td><td>2</td><td><code>4a–4c</code> all <code>OK</code>: <code>afterLateStart=1/1</code>, <code>failFast=true</code>, <code>CLIENT PAUSE</code> <code>lost=0</code>, restart recovery <code>10/10</code> with <code>missingErrWarn=0</code>, accurate <code>getAdapterHealth()</code>, and explain <code>4b</code> vs <code>4c</code>.</td></tr>
<tr><td>Task 5 — Graceful <code>SIGTERM</code> shutdown &amp; worker balance metrics (<code>kiem-thu.mjs 5</code>)</td><td>1.5</td><td><code>5a–5b</code> all <code>OK</code>: clean <code>exitCode=0</code> (no <code>SIGKILL</code>), <code>pendingOpDone=true</code>, <code>6/6</code> <code>transport close</code> auto-reconnecting, accurate <code>connected/in/out</code> and balance ratios <code>1 / Infinity / 3</code>.</td></tr>
<tr><td>Task 6 — Config swap log &amp; 3-question adapter selector (<code>kiem-thu.mjs 6</code>)</td><td>1</td><td><code>6a–6b</code> all <code>OK</code>: accurate <code>degraded</code> flag across 3 modes and 6/6 scenarios correct (including <code>multiPg10KBTable=postgres</code>); <code>kiem-thu.mjs all</code> prints <code>4/4 nhiem vu PASS</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full credit when <code>4/4 nhiem vu PASS</code> (exit <code>0</code>), Task 2 diff is empty, and no stray processes remain.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the sample diagnostic answers plus the <strong>exact verbatim</strong> source files from <code>chay/io-lab-5/giai/</code> tested on Node v26.8.1, Socket.IO 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, and <code>redis-server</code> 8.2.2.</p>

<p><strong>0. Sample answers — Task 1 diagnostic table, 3 questions, plus Task 4 (<code>4b</code>) and Task 6 (Postgres 10 KB):</strong></p>
<table>
<thead><tr><th>Incident / Log symptom</th><th>Sample root cause</th><th>Chapter 5 lesson</th></tr></thead>
<tbody>
<tr><td>1. <code>3a</code>: <code>adapter=Adapter</code>, <code>received=2/6</code></td><td><code>createLabWorker()</code> skipped calling <code>await attachRedisAdapter()</code>; all 3 workers silently ran default in-memory <code>Adapter</code>, so Worker 2 broadcast only to its own 2 sockets.</td><td>5.1</td></tr>
<tr><td>2. <code>3b–3e</code>: <code>cluster=2</code>, <code>peerW2Online=false</code>, <code>afterJoin=0/3</code>, <code>leakedMsgs=1</code>, <code>serverSideEmit</code> error</td><td>Four functions read local Maps / looped local sockets instead of calling cross-worker Adapter APIs; <code>collectClusterStats()</code> also omitted <code>localStats</code> and swallowed timeout errors; default <code>Adapter</code> does not support <code>serverSideEmit()</code>.</td><td>5.2</td></tr>
<tr><td>3. <code>4a/4c</code>: <code>afterLateStart=0/1</code>, <code>roomSize=0</code>, <code>missingErrWarn=28</code>, <code>downHealth=ok</code></td><td><code>void attachRedisAdapter()</code> retried in the background and attached a brand-new empty <code>RedisAdapter</code> after <code>user:7</code> had already joined, wiping rooms; <code>pub</code>/<code>sub</code> created via <code>duplicate()</code> lacked <code>'error'</code> listeners; <code>getAdapterHealth()</code> hardcoded <code>healthy: true</code>.</td><td>5.3</td></tr>
<tr><td>4. <code>5a/5b</code>: <code>signal=SIGKILL</code>, <code>connected=0 in=0 out=0</code>, balance ratios all <code>1</code></td><td><code>SIGTERM</code> handler called <code>httpServer.close()</code> without <code>io.close()</code>, so open WebSockets hung the server until <code>SIGKILL</code>; metrics and balance functions were unimplemented stubs.</td><td>5.4</td></tr>
<tr><td>5. <code>6a/6b</code>: <code>redisDead=Adapter(deg=false)</code>, all cases return <code>redis</code></td><td><code>attachRedisAdapter()</code> logged <code>degraded: false</code> even when falling back to in-memory <code>Adapter</code>; <code>recommendAdapter()</code> hardcoded <code>'redis'</code> instead of applying the 3 decision questions.</td><td>5.5</td></tr>
</tbody>
</table>
<ul>
<li><strong>Task 1, Q1 (<code>3a</code> &amp; <code>3e</code>):</strong> <code>3a</code> throws no error because the default in-memory <code>Adapter</code> is completely valid for a single process — Socket.IO cannot tell that two other Node processes exist, so Worker 2 happily emits to its 2 local sockets in <code>lab:A201</code>. By contrast, <code>3e</code> prints <code>"this adapter does not support the serverSideEmit() functionality"</code> because the base in-memory <code>Adapter</code> explicitly does not implement cross-process RPC.</li>
<li><strong>Task 1, Q2 (<code>4a</code> room wipe):</strong> Because starter code launched Redis connection with <code>void (async () =&gt; ...)()</code> and kept retrying, Redis came up 400 ms later and ran <code>io.adapter(createAdapter(pub, sub))</code> on a live server. Replacing <code>io.adapter(...)</code> instantiates a fresh empty <code>RedisAdapter</code> whose <code>rooms</code> Map has zero entries — silently wiping <code>user:7</code> while the socket stays connected.</li>
<li><strong>Task 1, Q3 (<code>5a</code> <code>SIGKILL</code>):</strong> <code>httpServer.close()</code> only stops accepting new TCP connections and waits for existing connections to close on their own. Open WebSockets never close on their own, so without calling <code>io.close()</code> first, the callback never fires and the harness sends <code>SIGKILL</code> after 2 seconds (just like Docker at 10 s).</li>
<li><strong>Task 4 question (Why <code>4b</code> passed before fixing while <code>4c</code> failed):</strong> <code>CLIENT PAUSE 450 ALL</code> freezes Redis command processing briefly without tearing down the TCP sockets, so commands buffer and flush with <code>0</code> lost messages and <code>0</code> <code>'error'</code> events — only adding latency. A Redis restart in <code>4c</code> closes the TCP sockets, triggering repeated <code>'error'</code> events on <code>pub</code>/<code>sub</code> (exposing the 28 missing-error-handler warnings) and requiring <code>getAdapterHealth()</code> to detect <code>redis-disconnected</code> while down and return to <code>ok</code> once reconnected.</li>
<li><strong>Task 6 question (Postgres 10 KB payload):</strong> PostgreSQL <code>NOTIFY</code> has an 8,000-byte payload limit. When a Socket.IO message exceeds 8,000 bytes, <code>@socket.io/postgres-adapter</code> spills the binary payload into the <code>socket_io_attachments</code> table and sends only the row ID via <code>NOTIFY</code>. The adapter does <em>not</em> auto-create that table, so before <code>CREATE TABLE socket_io_attachments ...</code> the insert fails and the 10 KB broadcast disappears silently; once created, 10 KB payloads succeed (stored as 1 row in <code>socket_io_attachments</code>).</li>
</ul>

<p><strong>1. Verbatim Task 2 script — <code>chay/io-lab-5/giai/do-cum-redis.mjs</code>:</strong></p>
<pre><code class="language-javascript">// do-cum-redis.mjs — Nhiem vu 2 (Bai 5.1): Do cum 3 worker, kenh pub/sub va do tre Redis adapter
// Chay tu thu muc goc: node chay/io-lab-5/giai/do-cum-redis.mjs
// Cong su dung: 19188 (Redis tam), 19189-19191 (3 tien trinh worker) — thuoc dai 19150-19199

import { fork, spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const REDIS_PORT = 19188;
const BASE_WORKER_PORT = 19188; // worker 1 -&gt; 19189, worker 2 -&gt; 19190, worker 3 -&gt; 19191
const ROOM = 'lab:A201';
const STUDENTS = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (fork) ========================
if (process.argv[2] === 'worker') {
  const workerId = Number(process.argv[3]);
  const mode = process.argv[4];
  const redisUrl = process.argv[5];
  const port = BASE_WORKER_PORT + workerId;

  const opts = {};
  let pub = null;
  let sub = null;
  if (mode === 'redis') {
    pub = createClient({ url: redisUrl });
    sub = pub.duplicate();
    pub.on('error', () =&gt; {});
    sub.on('error', () =&gt; {});
    await Promise.all([pub.connect(), sub.connect()]);
    opts.adapter = createAdapter(pub, sub);
  }

  const io = new Server(port, opts);
  io.on('connection', (socket) =&gt; {
    socket.join(ROOM);
    socket.on('bench:send', (seq) =&gt; {
      io.to(ROOM).emit('bench:msg', seq);
    });
  });

  process.on('message', async (msg) =&gt; {
    if (msg.cmd === 'broadcast') {
      io.to(ROOM).emit('lab:notice', { fromWorker: workerId, text: 'Mo phong A201' });
      const all = await io.in(ROOM).fetchSockets();
      process.send({
        cmd: 'broadcast:done',
        adapter: io.of('/').adapter.constructor.name,
        localSize: io.of('/').adapter.rooms.get(ROOM)?.size ?? 0,
        clusterSize: all.length,
      });
    } else if (msg.cmd === 'emit-single') {
      io.to(ROOM).emit('lab:notice', { id: 1, text: 'Thong bao phong A201' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-global') {
      io.emit('lab:system', { id: 2, text: 'Bao tri he thong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-multi') {
      io.to([ROOM, 'lab:B102']).emit('lab:notice', { id: 3, text: 'Hai phong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'shutdown') {
      await new Promise((r) =&gt; io.close(() =&gt; r()));
      if (pub?.isOpen) await pub.quit().catch(() =&gt; {});
      if (sub?.isOpen) await sub.quit().catch(() =&gt; {});
      process.exit(0);
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO TIEN TRINH CHA ========================
const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-cum-redis.mjs qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

async function startTempRedis(port) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok &amp;&amp; ok !== 'ECONNREFUSED') {
        p.kill();
        throw new Error(&#96;Ket noi 127.0.0.1 bi chan (&#36;{ok}).&#96;);
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

async function spawnWorkers(mode, redisUrl) {
  const workers = [1, 2, 3].map((id) =&gt; fork(SELF_PATH, ['worker', String(id), mode, redisUrl]));
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          const onMsg = (m) =&gt; {
            if (m.cmd === 'ready') {
              w.off('message', onMsg);
              resolve();
            }
          };
          w.on('message', onMsg);
        }),
    ),
  );
  return workers;
}

async function stopWorkers(workers) {
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.exitCode !== null) return resolve();
          const t = setTimeout(() =&gt; {
            w.kill('SIGKILL');
            resolve();
          }, 1500);
          w.once('exit', () =&gt; {
            clearTimeout(t);
            resolve();
          });
          try {
            w.send({ cmd: 'shutdown' });
          } catch {
            w.kill('SIGKILL');
          }
        }),
    ),
  );
}

function askWorker(worker, cmd, expectedDone) {
  return new Promise((resolve) =&gt; {
    const onMsg = (m) =&gt; {
      if (m.cmd === expectedDone) {
        worker.off('message', onMsg);
        resolve(m);
      }
    };
    worker.on('message', onMsg);
    worker.send({ cmd });
  });
}

let redisSrv = null;
try {
  redisSrv = await startTempRedis(REDIS_PORT);
  console.log('=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===');

  // Phan A &amp; B: So sanh broadcast KHONG adapter vs CO Redis adapter
  for (const mode of ['memory', 'redis']) {
    const workers = await spawnWorkers(mode, redisSrv.url);
    const received = new Set();
    const clients = STUDENTS.map((name, i) =&gt; {
      const workerId = (i % 3) + 1;
      const socket = clientIo(&#96;http://127.0.0.1:&#36;{BASE_WORKER_PORT + workerId}&#96;, {
        transports: ['websocket'],
        forceNew: true,
        reconnection: false,
      });
      socket.on('lab:notice', () =&gt; received.add(name));
      return { name, workerId, socket };
    });

    await Promise.all(clients.map(({ socket }) =&gt; new Promise((ok) =&gt; socket.once('connect', ok))));
    await wait(200);

    const res = await askWorker(workers[1], 'broadcast', 'broadcast:done');
    await wait(250);

    const label = mode === 'memory' ? 'KHONG adapter (in-memory)' : 'CO Redis adapter';
    console.log(&#96;&#92;n-- &#36;{label} | Worker 2 goi io.to('&#36;{ROOM}').emit(...) --&#96;);
    console.log(&#96;  adapter = &#36;{res.adapter} | local rooms.get('&#36;{ROOM}').size = &#36;{res.localSize} | fetchSockets() = &#36;{res.clusterSize}&#96;);
    console.log('  ' + clients.map(({ name, workerId }) =&gt; &#96;&#36;{name}(W&#36;{workerId}):&#36;{received.has(name) ? 'OK' : 'MISS'}&#96;).join('  '));
    console.log(&#96;  =&gt; ket qua: &#36;{received.size}/&#36;{STUDENTS.length} sinh vien nhan duoc&#96;);

    if (mode === 'redis') {
      // Phan C: Soi kenh pub/sub that tren Redis
      console.log('&#92;n-- Soi kenh Redis pub/sub that (PSUBSCRIBE socket.io#*) --');
      const inspectClient = createClient({ url: redisSrv.url });
      const subClient = inspectClient.duplicate();
      await Promise.all([inspectClient.connect(), subClient.connect()]);

      const numsubRaw = await inspectClient.sendCommand(['PUBSUB', 'NUMSUB', 'socket.io-request#/#']);
      const numsubCount = Number(numsubRaw[1] ?? 0);
      console.log(&#96;  PUBSUB NUMSUB socket.io-request#/# = &#36;{numsubCount} (dung 3 worker dang nghe)&#96;);

      const captured = [];
      await subClient.pSubscribe(
        'socket.io#*',
        (message, channel) =&gt; {
          captured.push({ channel, bytes: Buffer.byteLength(message) });
        },
        true,
      );
      await wait(100);

      for (const [desc, cmd] of [
        ['1 room  (io.to("lab:A201").emit)', 'emit-single'],
        ['global  (io.emit)', 'emit-global'],
        ['2 rooms (io.to(["lab:A201","lab:B102"]).emit)', 'emit-multi'],
      ]) {
        const before = captured.length;
        await askWorker(workers[0], cmd, 'emit:done');
        await wait(120);
        const item = captured[before];
        console.log(&#96;  &#36;{desc.padEnd(46)} -&gt; channel=&#36;{item?.channel ?? 'NONE'} | msgpackBytes=&#36;{item?.bytes ?? 0}&#96;);
      }

      const singleBytes = captured[0]?.bytes ?? 0;
      const sampleJsonBytes = Buffer.byteLength(
        JSON.stringify(['uid123', { type: 2, data: ['lab:notice', { id: 1, text: 'Thong bao phong A201' }], nsp: '/' }, { rooms: [ROOM], except: [] }]),
      );
      console.log(&#96;  So sanh kich thuoc 1 goi single-room: msgpack=&#36;{singleBytes}B &lt; jsonTuongDuong=&#36;{sampleJsonBytes}B&#96;);

      await subClient.pUnsubscribe('socket.io#*');
      await Promise.all([subClient.quit(), inspectClient.quit()]);

      // Phan D: Do do tre local (cung Worker 1) vs xuyen worker (Worker 1 -&gt; Worker 2 qua Redis)
      const SAMPLES = 200;
      const sender = clients[0].socket; // An o W1
      const localPeer = clients[3].socket; // Dung o W1
      const remotePeer = clients[1].socket; // Binh o W2
      const localLat = [];
      const remoteLat = [];
      for (let i = 0; i &lt; SAMPLES; i++) {
        const t0 = performance.now();
        let tLocal = 0;
        let tRemote = 0;
        const pLocal = new Promise((ok) =&gt;
          localPeer.once('bench:msg', () =&gt; {
            tLocal = performance.now() - t0;
            ok();
          }),
        );
        const pRemote = new Promise((ok) =&gt;
          remotePeer.once('bench:msg', () =&gt; {
            tRemote = performance.now() - t0;
            ok();
          }),
        );
        sender.emit('bench:send', i);
        await Promise.all([pLocal, pRemote]);
        localLat.push(tLocal);
        remoteLat.push(tRemote);
      }
      localLat.sort((a, b) =&gt; a - b);
      remoteLat.sort((a, b) =&gt; a - b);
      const p50Local = localLat[Math.floor(SAMPLES / 2)].toFixed(2);
      const p50Remote = remoteLat[Math.floor(SAMPLES / 2)].toFixed(2);
      const delta = (Number(p50Remote) - Number(p50Local)).toFixed(2);
      console.log('&#92;n-- Do do tre 200 luot broadcast (cung 1 dong ho) --');
      console.log(&#96;  cung Worker 1 (local)  : nhan &#36;{localLat.length}/&#36;{SAMPLES} | p50=&#36;{p50Local} ms&#96;);
      console.log(&#96;  sang Worker 2 (Redis)  : nhan &#36;{remoteLat.length}/&#36;{SAMPLES} | p50=&#36;{p50Remote} ms (them ~&#36;{delta} ms qua Redis pub/sub)&#96;);
    }

    clients.forEach(({ socket }) =&gt; socket.close());
    await stopWorkers(workers);
    await wait(150);
  }

  console.log('&#92;n=== KET THUC DO CUM (PASS) ===');
} finally {
  if (redisSrv) await redisSrv.close();
}
process.exit(0);</code></pre>

<p><strong>2. Verbatim fixed gateway — <code>chay/io-lab-5/giai/cluster-gateway.mjs</code>:</strong></p>
<pre><code class="language-javascript">// cluster-gateway.mjs — Loi giai tham khao cho LabFlow Live Desk (Sprint 5)
// Phu du Chuong 5: 5.1 Redis adapter, 5.2 Adapter API, 5.3 Failure mode, 5.4 Checklist &amp; Shutdown, 5.5 Chon adapter.

import http from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export const DEFAULT_CONNECT_TIMEOUT_MS = 1200;
export const DEFAULT_REQUESTS_TIMEOUT_MS = 700;

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIEM VU 3, 4 &amp; 6 (Bai 5.1, 5.3, 5.5): Gan Redis adapter an toan, tranh gan muon
// ============================================================================
export async function attachRedisAdapter(io, opts = {}) {
  const {
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    logger = () =&gt; {},
  } = opts;

  const readyState = { pubReady: false, subReady: false, errorCount: 0 };

  if (adapter === 'memory') {
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'memory', actual, degraded: false });
    return {
      configured: 'memory',
      actual,
      degraded: false,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }

  let startupPhase = true;
  let startupAborted = false;

  const makeRedisClient = (role) =&gt; {
    const client = createClient({
      url: redisUrl,
      socket: {
        connectTimeout: connectTimeoutMs,
        reconnectStrategy: (retries) =&gt; {
          if (startupAborted) return new Error('startup connect aborted');
          if (startupPhase &amp;&amp; retries &gt;= 2) return new Error('startup redis unreachable');
          return Math.min(retries * 40, 250);
        },
      },
    });
    // Bat 'error' tren CA pubClient va subClient de khong bao loi "missing 'error' handler" va khong crash Node
    client.on('error', () =&gt; {
      readyState.errorCount++;
      if (role === 'pub') readyState.pubReady = false;
      else readyState.subReady = false;
    });
    client.on('ready', () =&gt; {
      if (role === 'pub') readyState.pubReady = true;
      else readyState.subReady = true;
    });
    client.on('reconnecting', () =&gt; {
      if (role === 'pub') readyState.pubReady = false;
      else readyState.subReady = false;
    });
    client.on('end', () =&gt; {
      if (role === 'pub') readyState.pubReady = false;
      else readyState.subReady = false;
    });
    return client;
  };

  const pubClient = makeRedisClient('pub');
  const subClient = makeRedisClient('sub');

  const safeDisconnect = async (c) =&gt; {
    if (!c) return;
    try {
      if (c.isReady) await c.quit();
      else if (c.isOpen) await c.disconnect();
    } catch {
      try {
        await c.disconnect();
      } catch {}
    }
  };

  let timer = null;
  try {
    const connectPromise = Promise.all([pubClient.connect(), subClient.connect()]);
    const timeoutPromise = new Promise((_, reject) =&gt; {
      timer = setTimeout(() =&gt; {
        startupAborted = true;
        reject(new Error(&#96;Redis startup timeout after &#36;{connectTimeoutMs}ms&#96;));
      }, connectTimeoutMs);
    });
    await Promise.race([connectPromise, timeoutPromise]);
    clearTimeout(timer);

    if (startupAborted) {
      throw new Error('Redis startup aborted');
    }

    startupPhase = false;
    readyState.pubReady = pubClient.isReady;
    readyState.subReady = subClient.isReady;

    io.adapter(createAdapter(pubClient, subClient, { requestsTimeout }));
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'redis', actual, degraded: false });

    return {
      configured: 'redis',
      actual,
      degraded: false,
      pubClient,
      subClient,
      readyState,
      close: async () =&gt; {
        startupAborted = true;
        await Promise.all([safeDisconnect(pubClient), safeDisconnect(subClient)]);
      },
    };
  } catch (err) {
    clearTimeout(timer);
    startupAborted = true;
    await Promise.all([safeDisconnect(pubClient), safeDisconnect(subClient)]);

    const actual = io.of('/').adapter.constructor.name;
    logger({
      msg: '[socket] adapter',
      configured: 'redis',
      actual,
      degraded: true,
      error: err instanceof Error ? err.message : String(err),
    });

    if (fallback === 'fail-fast') {
      throw err;
    }

    return {
      configured: 'redis',
      actual,
      degraded: true,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }
}

// ============================================================================
// NHIEM VU 4 (Bai 5.3): Tin hieu suc khoe adapter cho monitoring / /health
// ============================================================================
export function getAdapterHealth(io, adapterHandle) {
  const configured = adapterHandle?.configured ?? 'memory';
  const actual = io.of('/').adapter.constructor.name;

  if (configured === 'memory') {
    return {
      configured: 'memory',
      actual,
      healthy: true,
      degraded: false,
      pubReady: false,
      subReady: false,
      reason: 'single-instance-memory',
    };
  }

  const attached = actual === 'RedisAdapter';
  const pubReady = Boolean(adapterHandle?.pubClient?.isReady);
  const subReady = Boolean(adapterHandle?.subClient?.isReady);
  const healthy = attached &amp;&amp; pubReady &amp;&amp; subReady;
  const reason = healthy ? 'ok' : !attached ? 'fallback-in-memory' : 'redis-disconnected';

  return {
    configured: 'redis',
    actual,
    healthy,
    degraded: !healthy,
    pubReady,
    subReady,
    reason,
  };
}

// ============================================================================
// NHIEM VU 3 (Bai 5.2): Bon method Adapter API noi that xuyen worker
// ============================================================================
export async function getClusterOnlineCount(io) {
  const sockets = await io.fetchSockets();
  return sockets.length;
}

export async function isUserOnlineCluster(io, userId) {
  const sockets = await io.in(&#96;user:&#36;{userId}&#96;).fetchSockets();
  return sockets.length &gt; 0;
}

export async function setUserRoleRoom(io, userId, room, join = true) {
  if (join) {
    io.in(&#96;user:&#36;{userId}&#96;).socketsJoin(room);
  } else {
    io.in(&#96;user:&#36;{userId}&#96;).socketsLeave(room);
  }
}

export async function forceLogoutUserCluster(io, userId) {
  io.in(&#96;user:&#36;{userId}&#96;).disconnectSockets(true);
}

export async function collectClusterStats(io, localStats) {
  try {
    const remote = await io.serverSideEmitWithAck('worker:stats');
    const workers = [localStats, ...remote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return {
      complete: true,
      respondingWorkers: workers.length,
      totalSockets,
      workers,
    };
  } catch (err) {
    const partialRemote = Array.isArray(err?.responses) ? err.responses : [];
    const workers = [localStats, ...partialRemote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return {
      complete: false,
      error: err instanceof Error ? err.message : String(err),
      respondingWorkers: workers.length,
      totalSockets,
      workers,
    };
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 5.4): Per-worker metrics, balance ratio &amp; Graceful shutdown
// ============================================================================
export function createWorkerMetrics(io, workerId) {
  let eventsIn = 0;
  let eventsOut = 0;

  io.on('connection', (socket) =&gt; {
    socket.onAny(() =&gt; {
      eventsIn++;
    });
  });

  return {
    trackEventOut: (count = 1) =&gt; {
      eventsOut += count;
    },
    snapshot: () =&gt; ({
      workerId,
      socket_io_connected: io.engine.clientsCount,
      socket_io_events_in: eventsIn,
      socket_io_events_out: eventsOut,
    }),
  };
}

export function computeClusterBalance(counts) {
  if (!Array.isArray(counts) || counts.length === 0) {
    return { min: 0, max: 0, total: 0, ratio: 1, imbalanced: false };
  }
  const min = Math.min(...counts);
  const max = Math.max(...counts);
  const total = counts.reduce((sum, n) =&gt; sum + n, 0);
  const ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2));
  return {
    min,
    max,
    total,
    ratio,
    imbalanced: ratio &gt; 2,
  };
}

export function installGracefulShutdown({
  io,
  httpServer,
  adapterHandle,
  pendingOps = [],
  timeoutMs = 2000,
  onExit = (code) =&gt; process.exit(code),
}) {
  let shuttingDown = false;
  void httpServer;

  const handler = async () =&gt; {
    if (shuttingDown) return;
    shuttingDown = true;

    // 1. Dong Socket.IO TRUOC (ngat WebSocket sach -&gt; client thay "transport close" va tu noi lai)
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));

    // 2. Cho cac thao tac dang do dang (co tran timeout)
    if (pendingOps.length &gt; 0) {
      await Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)]);
    }

    // 3. Dong ket noi Redis adapter
    if (adapterHandle?.close) {
      await adapterHandle.close();
    }

    // 4. Thoat sach voi ma 0
    onExit(0);
  };

  process.on('SIGTERM', handler);
  return () =&gt; process.off('SIGTERM', handler);
}

// ============================================================================
// NHIEM VU 6 (Bai 5.5): Chon dung adapter theo 3 cau hoi quyet dinh
// ============================================================================
export function recommendAdapter(profile) {
  const {
    multiWorker = false,
    multiMachine = false,
    hasRedis = false,
    hasPostgres = false,
    modestTraffic = false,
  } = profile ?? {};

  if (!multiWorker &amp;&amp; !multiMachine) {
    return {
      adapter: 'memory',
      reason: 'single-process',
      notes: ['In-memory Adapter mac dinh; khong them ha tang; nho log adapter thuc te luc khoi dong'],
    };
  }

  if (multiWorker &amp;&amp; !multiMachine) {
    return {
      adapter: 'cluster',
      reason: 'single-machine-multi-worker',
      notes: [
        '@socket.io/cluster-adapter + @socket.io/sticky + cluster.setupPrimary({ serialization: "advanced" })',
      ],
    };
  }

  if (hasRedis) {
    return {
      adapter: 'redis',
      reason: 'multi-machine-existing-redis',
      notes: [
        '@socket.io/redis-adapter; dung createShardedAdapter voi Redis Cluster 7+ hoac redis-streams-adapter neu can replay',
      ],
    };
  }

  if (modestTraffic &amp;&amp; hasPostgres) {
    return {
      adapter: 'postgres',
      reason: 'multi-machine-modest-traffic-existing-postgres',
      notes: [
        '@socket.io/postgres-adapter (LISTEN/NOTIFY tran 8000 byte; tao bang socket_io_attachments de cho tin &gt;8KB)',
      ],
    };
  }

  return {
    adapter: 'redis',
    reason: 'multi-machine-default-redis',
    notes: ['Dung Redis rieng cho pub/sub xuyen may khi tai realtime cao hoac chua co Postgres'],
  };
}

// ============================================================================
// HAM DUNG WORKER CHO LABFLOW LIVE DESK (dung boi bo kiem thu)
// ============================================================================
export async function createLabWorker(port, config = {}) {
  const {
    workerId = 1,
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    autoJoinRoom = null,
    statsDelayMs = 0,
    enableGracefulShutdown = false,
    pendingOps = [],
    logger = () =&gt; {},
  } = config;

  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const metrics = createWorkerMetrics(io, workerId);

  // Gan adapter TRUOC khi httpServer.listen() de khong bao gio dinh bug gan muon xoa room
  const adapterHandle = await attachRedisAdapter(io, {
    adapter,
    redisUrl,
    connectTimeoutMs,
    requestsTimeout,
    fallback,
    logger,
  });

  io.use((socket, next) =&gt; {
    socket.data.userId = Number(socket.handshake.auth?.userId ?? 0);
    socket.data.name = String(socket.handshake.auth?.name ?? 'anon');
    socket.data.workerId = workerId;
    next();
  });

  io.on('connection', (socket) =&gt; {
    if (socket.data.userId) {
      socket.join(&#96;user:&#36;{socket.data.userId}&#96;);
    }
    if (autoJoinRoom) {
      socket.join(autoJoinRoom);
    }
    socket.on('lab:ping', (cb) =&gt; {
      metrics.trackEventOut(1);
      if (typeof cb === 'function') cb('pong');
    });
  });

  io.on('worker:stats', (cb) =&gt; {
    const reply = () =&gt; {
      cb({ workerId, connected: io.of('/').sockets.size });
    };
    if (statsDelayMs &gt; 0) setTimeout(reply, statsDelayMs);
    else reply();
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  let removeShutdown = () =&gt; {};
  if (enableGracefulShutdown) {
    removeShutdown = installGracefulShutdown({
      io,
      httpServer,
      adapterHandle,
      pendingOps,
    });
  }

  return {
    io,
    httpServer,
    adapterHandle,
    metrics,
    close: async () =&gt; {
      removeShutdown();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      await adapterHandle.close();
    },
  };
}</code></pre>

<p><strong>3. Full acceptance run output (<code>node chay/io-lab-5/giai/kiem-thu.mjs all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 5 ===

[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)
  3a Broadcast W2-&gt;lab:A201: adapter=RedisAdapter localRoom=2 received=6/6 -&gt; OK
  3b fetchSockets &amp; RemoteSocket: local=2 cluster=6 peerW2Online=true remote.on=undefined dataMutated=false -&gt; OK
  3c socketsJoin/Leave (3 tab): afterJoin=3/3 afterLeave=0/3 -&gt; OK
  3d disconnectSockets(true): disconnected=3/3 serverReason=3/3 activeFalse=3/3 reconnects=0 leakedMsgs=0 -&gt; OK
  3e serverSideEmitWithAck: healthy(complete=true, workers=3, total=6) slowW3(complete=false, partialWorkers=2) -&gt; OK
  =&gt; Ket qua Nhiem vu 3: PASS

[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)
  4a Chong gan muon &amp; fallback: before=1/1 afterLateStart=1/1 roomSize=1 health=fallback-in-memory(degraded=true) failFast=true -&gt; OK
  4b Redis CLIENT PAUSE 450ms: A(local)=20/20 B(viaRedis)=20/20 lost=0 -&gt; OK
  4c Redis restart: preB=5/5 localDuringDown=5/5 downHealth=redis-disconnected upHealth=ok postB=10/10 missingErrWarn=0 -&gt; OK
  =&gt; Ket qua Nhiem vu 4: PASS

[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)
  5a Graceful SIGTERM: exitCode=0 signal=null pendingOpDone=true transportClose=6/6 autoReconnecting=6/6 -&gt; OK
  5b Per-worker metrics &amp; balance: connected=6 in=12 out=12 balance([100,100,100])=1 balance([150,0,150])=Infinity balance([120,40,80])=3 -&gt; OK
  =&gt; Ket qua Nhiem vu 5: PASS

[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)
  6a Config swap log: memory=Adapter(deg=false) redisLive=RedisAdapter(deg=false) redisDead=Adapter(deg=true) -&gt; OK
  6b Decision engine: single=memory oneBoxCluster=cluster multiWithRedis=redis multiPgModest=postgres multiPg10KBTable=postgres multiPgHeavy=redis -&gt; OK
  =&gt; Ket qua Nhiem vu 6: PASS

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Why each design choice matters:</strong></p>
<ul>
<li><strong>Awaiting a timeout-bounded Redis attach before <code>listen()</code></strong> eliminates the race where sockets join rooms on in-memory <code>Adapter</code> and get wiped by a late <code>io.adapter(...)</code>; splitting <code>startupPhase</code> from runtime reconnect lets workers self-heal quickly on mid-run Redis restarts.</li>
<li><strong>Dedicated <code>pubClient</code> and <code>subClient</code> with independent <code>'error'</code> listeners</strong> avoids subscriber-mode command errors and eliminates the <code>missing 'error' handler</code> warning storm observed in Task 1.</li>
<li><strong>Returning <code>complete: false</code> with <code>err.responses</code> in <code>collectClusterStats()</code></strong> matches real <code>@socket.io/redis-adapter</code> 8.3.0 behavior (measured in Lesson 5.2), ensuring dashboards know counts are partial rather than falsely displaying 0 or treating a partial sum as complete.</li>
<li><strong>Calling <code>io.close()</code> before draining <code>pendingOps</code> and closing Redis</strong> immediately disconnects WebSockets with <code>"transport close"</code> so clients reconnect to healthy workers while the draining worker finishes DB writes and exits <code>0</code> before <code>SIGKILL</code>.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished the standard lab? Try these three harder extensions on top of your solution:</p>
<ol>
<li><strong>Simulate rolling-deploy sticky imbalance (Open-ended design — Lessons 5.4 &amp; 2.3):</strong> Extend <code>do-cum-redis.mjs</code> with 30 clients evenly distributed across 3 workers (10/worker). Pick one of two routing approaches you design yourself: (a) a small Node HTTP reverse proxy that routes each client by hashing <code>?userId=...</code> from the query string (or a sticky cookie) to a healthy worker, or (b) a simpler direct-port simulation where the test harness assigns each client to a target worker port and fails over to the remaining healthy workers on <code>disconnect</code>. Send <code>SIGTERM</code> to Worker 2 so its 10 clients move to Workers 1 and 3 (<code>[15, 0, 15]</code>), restart Worker 2, measure <code>computeClusterBalance()</code> 5 seconds later, and then add a gentle jittered rebalance strategy that avoids a reconnect storm. <em>Done when:</em> your script reproduces <code>ratio = Infinity</code> right after Worker 2 restarts and brings <code>ratio &lt;= 1.5</code> after rebalancing.</li>
<li><strong>HTTP <code>/livez</code> vs <code>/readyz</code> health endpoints (Lessons 5.3 &amp; 5.4):</strong> Add two HTTP routes on each worker: <code>/livez</code> returns <code>200</code> while the process is alive, whereas <code>/readyz</code> returns <code>503</code> whenever <code>getAdapterHealth().degraded === true</code> in strict cluster mode. Test across a Redis pause and restart on port <code>19186</code>. <em>Done when:</em> <code>/readyz</code> flips <code>200 -&gt; 503 -&gt; 200</code> across the restart while <code>/livez</code> stays <code>200</code>.</li>
<li><strong>Sharded pub/sub &amp; Redis Streams replay deep dive (Lessons 5.3 &amp; 5.5):</strong> Read <code>createShardedAdapter</code> in <code>node_modules/@socket.io/redis-adapter/dist/sharded-adapter.d.ts</code> and compare Redis 7 <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> against classic <code>PUBLISH</code>/<code>PSUBSCRIBE</code> (where every worker receives and filters every packet). Write a short engineering note explaining when to upgrade to <code>createShardedAdapter</code> (Redis Cluster) or <code>@socket.io/redis-streams-adapter</code> (replay across brief Redis outages — see <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 Streams</a>). <em>Done when:</em> your note contrasts filtering CPU cost, Redis Cluster compatibility, and replay guarantees.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>On Node.js backend teams using Socket.IO (both outsourcing and product interviews for OJT/Junior engineers), scaling from 1 process to multiple replicas behind Nginx or Kubernetes is a favorite deep-dive topic because almost every cluster bug is invisible on <code>localhost</code>. This lab mirrors three of the most common real production tickets: fixing "50–75% of chat users miss messages after scaling up pods", building cluster-wide "Log out everywhere", and fixing "rolling deploys on Kubernetes hang for 10–30 seconds and get <code>SIGKILL</code>ed".</p>
<ul>
<li><strong>Question 1: "We already enabled sticky sessions in Nginx for our 4 Socket.IO pods — why do two users in the same chat room still miss each other's messages?"</strong><br><em>Sample answer:</em> Sticky sessions only pin one client's HTTP long-polling handshake and WebSocket upgrade to a single worker so Engine.IO does not return HTTP 400. They do <em>not</em> forward broadcasts across workers. Without an adapter such as <code>@socket.io/redis-adapter</code>, <code>io.to(room).emit()</code> reaches only sockets in the current worker's RAM (~1/4 of the room). A cluster needs <strong>both</strong> sticky sessions and an adapter, plus a startup log of <code>io.of('/').adapter.constructor.name</code> to catch silent fallback.</li>
<li><strong>Question 2: "When a user changes their password or gets banned, we revoke refresh tokens in the DB and blacklist the JWT in Redis. Is that enough for Socket.IO?"</strong><br><em>Sample answer:</em> No. Token revocation only blocks the <em>next</em> handshake — an already-authenticated WebSocket stays open for hours and keeps receiving room events. You need both halves: revoke tokens at the auth layer <strong>and</strong> call <code>io.in('user:' + userId).disconnectSockets(true)</code> cluster-wide so every worker immediately drops all tabs with reason <code>"io server disconnect"</code> (setting <code>socket.active = false</code> so the client does not auto-reconnect).</li>
<li><strong>Question 3: "How do you diagnose and fix a Socket.IO worker that hangs for 10–30 seconds on every deploy until <code>SIGKILL</code>?"</strong><br><em>Sample answer:</em> The most common cause is calling <code>httpServer.close()</code> without calling <code>io.close()</code> first — the HTTP server waits for open WebSockets to close on their own, which never happens. In the <code>SIGTERM</code> handler, call <code>io.close()</code> first (clients receive <code>"transport close"</code> and reconnect immediately to healthy pods), drain in-flight DB operations with a timeout cap, close Redis/DB, and call <code>process.exit(0)</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Redis adapter</span><span class="v">Cross-worker broadcast and RPC bridge over Redis pub/sub using dedicated <code>pubClient</code>/<code>subClient</code> connections and MessagePack encoding.</span></div>
<div class="kv"><span class="k">Worker-local lie</span><span class="v">Single-process APIs like <code>io.of('/').sockets.size</code> or <code>adapter.rooms.get()</code> that silently report ~1/N of cluster state without throwing.</span></div>
<div class="kv"><span class="k">RemoteSocket</span><span class="v">Handle returned by <code>await io.fetchSockets()</code>: supports commands (<code>emit/join/leave/disconnect</code>) and a <code>data</code> snapshot, with no <code>.on()</code>.</span></div>
<div class="kv"><span class="k">serverSideEmitWithAck</span><span class="v">Inter-worker RPC sent to all <em>other</em> workers (excluding the caller); on timeout it rejects with partial replies attached at <code>err.responses</code>.</span></div>
<div class="kv"><span class="k">disconnectSockets(true)</span><span class="v">The realtime half of "log out everywhere": severs every tab across all workers with <code>"io server disconnect"</code> and sets <code>socket.active = false</code>.</span></div>
<div class="kv"><span class="k">Late-attach room wipe</span><span class="v">Calling <code>io.adapter(...)</code> after clients have already joined rooms swaps in an empty adapter, silently clearing all room memberships.</span></div>
<div class="kv"><span class="k">Graceful shutdown</span><span class="v">Ordered <code>SIGTERM</code> handling: <code>io.close()</code> first → drain pending ops with timeout → close Redis/DB → exit <code>0</code> before <code>SIGKILL</code>.</span></div>
<div class="kv"><span class="k">worker_socket_balance</span><span class="v"><code>max / min</code> socket count ratio across workers; exceeding <code>2</code> (or <code>Infinity</code> after a sticky worker restart) flags load imbalance.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Sticky sessions and Redis adapter solve two distinct halves of clustering: sticky keeps one client's handshake on one worker (preventing HTTP 400), while Redis adapter relays broadcasts and cluster commands across workers via MessagePack pub/sub channels (<code>socket.io#/#room#</code>, <code>socket.io#/#</code>).</li>
<li>In multi-worker mode, never trust local <code>io.of('/').sockets.size</code>, local <code>adapter.rooms.get()</code>, or local socket loops — use <code>fetchSockets()</code>, <code>socketsJoin()</code>/<code>socketsLeave()</code>, <code>disconnectSockets(true)</code>, and <code>serverSideEmitWithAck()</code> (always adding the calling worker and handling partial <code>err.responses</code> on timeout).</li>
<li>Always bound startup Redis connection with a timeout <em>before</em> <code>listen()</code> (preventing late-attach room wipes), attach <code>'error'</code> listeners on both <code>pubClient</code> and <code>subClient</code>, distinguish <code>CLIENT PAUSE</code> from restart, and expose truthful <code>getAdapterHealth()</code>.</li>
<li>Apply the 5-step scale checklist in order before adding Worker 2 — practicing Redis adapter attach (Step 2), per-worker balance metrics (Step 4), and <code>io.close()</code>-first <code>SIGTERM</code> shutdown (Step 5) on top of sticky sessions (Step 1, Lab 2) and <code>userId</code>-keyed state (Step 3, Lab 4).</li>
<li>Choose the simplest adapter matching today's deployment using Lesson 5.5's three questions (<code>memory</code> → <code>cluster</code> → <code>redis</code> or <code>postgres</code>, remembering <code>socket_io_attachments</code> for Postgres payloads &gt; 8 KB), and always log <code>{ configured, actual, degraded }</code> at boot.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Reference guide for multi-node scaling, Redis/Cluster/Postgres adapters, sticky sessions, and graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Signatures and caveats for fetchSockets, RemoteSocket, socketsJoin/Leave, disconnectSockets, serverSideEmit, and io.close().</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Disconnect reasons ("io server disconnect" vs "transport close") and how socket.active governs auto-reconnection during rolling deploys.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab thực hành · Redis adapter và cluster</span>
<h2>Mở rộng LabFlow Live Desk lên 3 worker với Redis adapter, Adapter API xuyên worker, chịu lỗi Redis và tắt tử tế</h2>
<p class="lead">Tuần thi ở FPTU tới gần và nhóm bạn mở rộng LabFlow Live Desk từ 1 tiến trình Node.js lên 3 worker sau bộ cân bằng tải. Ngay buổi diễn tập staging đầu tiên, tin nhắn từ Worker 2 chỉ tới 2/6 sinh viên trong phòng <code>lab:A201</code>, bộ đếm online của admin chỉ báo 1/3 sự thật, lệnh khoá tài khoản bị chiếm quyền vẫn để 2/3 tab trình duyệt sống nhăn và tiếp tục nhận tin riêng, gắn Redis adapter muộn làm xoá sạch room đang sống, một cú restart Redis ngắn xả ra 28 cảnh báo thiếu error handler trong khi health check vẫn báo "ok", còn mỗi lần deploy cuốn chiếu thì worker treo cứng ở <code>SIGTERM</code> tới lúc bị <code>SIGKILL</code> giết. Trong bài lab này, bạn hoàn thiện script đo cụm 3 worker thật, soi kênh Redis pub/sub thật, rồi chẩn đoán và vá trọn năm sự cố Chương 5 bằng Node.js + Socket.IO 4.8.3 + Redis.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi gia cố vòng đời kết nối ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a>, transport và sticky session ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a>, room/namespace và broadcast ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-3">Lab 3</a>, cùng presence/typing/read receipt ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a>, nhóm bạn bước sang <strong>LabFlow Live Desk (Sprint 5)</strong> để chạy chế độ đa tiến trình (cluster mode — nhiều worker Node chạy song song sau proxy). Hãy nhớ từ <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Bài 2.3</a>: sticky sessions (phiên dính) chỉ ghim quá trình bắt tay HTTP long-polling và nâng cấp WebSocket của một client vào đúng một worker để Engine.IO không báo lỗi HTTP 400 (<code>"Session ID unknown"</code>) — nó <em>không</em> chuyển broadcast sang các worker khác. Khi diễn tập 3 worker trên staging, QA và Ops mở ngay năm ticket khẩn:</p>
<ul>
<li><strong>Sự cố 1 (Rớt broadcast 1/N âm thầm &amp; mù kênh pub/sub — Bài 5.1):</strong> <code>createLabWorker()</code> bỏ qua lời gọi <code>await attachRedisAdapter(io, ...)</code> nếu không có cờ test. Cả ba worker âm thầm chạy <code>Adapter</code> mặc định trong bộ nhớ (in-memory) mà không ném một lỗi nào, khiến <code>io.to('lab:A201').emit(...)</code> từ Worker 2 chỉ tới đúng 2/6 sinh viên đang nối vào Worker 2.</li>
<li><strong>Sự cố 2 (Bốn hàm cục bộ nói dối xuyên worker — Bài 5.2):</strong> Bốn tính năng cụm vẫn viết theo API một tiến trình: số người online đọc <code>io.of('/').sockets.size</code> (báo 2 thay vì 6), kiểm tra bạn đang online đọc bảng room cục bộ <code>adapter.rooms.get('user:102')</code> (báo <code>false</code> khi sinh viên nằm ở Worker 2), nâng quyền 3 tab của user 42 vào phòng <code>vip:mentor</code> chỉ lặp socket cục bộ, lệnh cấm tài khoản chỉ ngắt tab ở Worker 1 còn tab ở Worker 2 và 3 vẫn nhận tin nhắn riêng, và <code>collectClusterStats()</code> quên cộng chính worker đang gọi đồng thời nuốt lỗi quá giờ thành <code>{ complete: true, totalSockets: 0 }</code>.</li>
<li><strong>Sự cố 3 (Ba chế độ lỗi Redis, bẫy gắn muộn xoá room &amp; health check mù — Bài 5.3):</strong> <code>attachRedisAdapter()</code> chép kiểu gọi bỏ mặc <code>void (async () =&gt; ...)()</code> có retry vô hạn và không gắn listener <code>'error'</code> cho <code>pub</code>/<code>sub</code>. Khi Redis tắt lúc khởi động rồi bật lại 400 ms sau, lệnh <code>io.adapter(createAdapter(...))</code> gắn muộn tráo vào một adapter rỗng mới tinh và <strong>xoá sạch</strong> room <code>user:7</code> đang sống! Lúc Redis restart nhanh, 28 cảnh báo <code>missing 'error' handler</code> bắn ra mà <code>getAdapterHealth()</code> vẫn báo <code>healthy: true</code>.</li>
<li><strong>Sự cố 4 (Checklist scale hỏng: treo SIGTERM &amp; thiếu chỉ số từng worker — Bài 5.4):</strong> Khi nhận tín hiệu <code>SIGTERM</code> (như <code>docker stop</code> lúc deploy cuốn chiếu), worker gọi <code>httpServer.close()</code> mà không đóng Socket.IO trước. Các kết nối WebSocket đang mở ghim chặt HTTP server cho tới khi hết thời gian ân hạn và bị <code>SIGKILL</code> giết ngang. Đồng thời, bộ đếm metrics từng worker trả về 0 và <code>computeClusterBalance()</code> không phát hiện được lệch tải do sticky (<code>[150, 0, 150]</code>) sau khi khởi động lại một worker.</li>
<li><strong>Sự cố 5 (Phản xạ "cái gì cũng Redis" &amp; cấu hình lệch âm thầm — Bài 5.5):</strong> Khi <code>REDIS_URL</code> trỏ nhầm cổng chết, log khởi động vẫn ghi <code>degraded: false</code> dù thực tế đang chạy <code>Adapter</code> trong bộ nhớ. Và hàm tư vấn kiến trúc <code>recommendAdapter()</code> lúc nào cũng phán Redis kể cả khi chỉ chạy 1 tiến trình, chạy <code>node:cluster</code> trên 1 máy, hay chạy nhiều máy tải khiêm tốn đã có Postgres.</li>
</ul>

<div class="note-ct">Mọi lỗi trong bài lab này đều bước ra từ số đo thật trên chính <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + <code>@socket.io/redis-adapter</code> 8.3.0 + <code>redis</code> 4.7.1): <code>src/socket/messaging.socket.ts:263-276</code> gọi <code>void attachRedisAdapter(io)</code> kèm <code>reconnectStrategy</code> (gây lỗi gắn muộn xoá sạch room của socket đã nối khi Redis lên sau backend, đồng thời <code>pub</code>/<code>sub</code> nhân bản từ <code>base.duplicate()</code> không có listener <code>'error'</code>); <code>src/socket/call.socket.ts:161</code> đọc bảng room cục bộ <code>io.sockets.adapter.rooms.get(...)</code> thay vì <code>fetchSockets()</code>; <code>kiemDuyetAdmin.service.ts:120</code> và <code>dataRights.service.ts:137</code> đã gọi <code>disconnectSockets(true)</code> khi khoá/xoá tài khoản nhưng <code>changePassword</code> trong <code>auth.service.ts</code> thì chưa; và <code>src/index.ts:822</code> gọi <code>server.close(...)</code> mà thiếu <code>io.close()</code> nên mỗi lần tắt container đều treo tới giây 10 để Docker bắn <code>SIGKILL</code>.</div>

<p><strong>Liên tưởng đời thường để nắm chắc bản chất:</strong> <strong>Redis adapter</strong> (bộ chuyển tiếp Redis) giống tổng đài điện thoại nối ba chi nhánh: thiếu tổng đài, phát loa ở chi nhánh 2 thì chỉ người ngồi ở chi nhánh 2 nghe, chi nhánh 1 và 3 im bặt. Đọc <code>io.of('/').sockets.size</code> cục bộ giống hỏi bác bảo vệ cổng A "cả trường có bao nhiêu sinh viên?" — bác chỉ đếm được người qua cổng A — còn hỏi qua adapter là cầm bộ đàm hỏi cả ba cổng rồi cộng lại. <code>RemoteSocket</code> (tay cầm socket ở xa) không có <code>.on()</code> vì bạn gửi được <em>mệnh lệnh</em> qua bộ đàm ("đưa bạn mã 42 vào phòng VIP"), nhưng không thể nhét cả một hàm JavaScript (closure) chui qua dây bộ đàm sang tiến trình khác ngồi canh sự kiện giúp bạn. <strong>Thu hồi token trong CSDL</strong> giống khoá thẻ từ ở quầy lễ tân (chặn kẻ xấu bước vào lần tới), còn <strong>ngắt kết nối toàn cụm</strong> là gọi bảo vệ đi từng toà nhà mời kẻ đã ngồi sẵn bên trong ra khỏi cửa ngay lập tức. <strong>Gắn adapter muộn</strong> sau khi khách đã vào phòng giống việc đổi cuốn sổ điểm danh đang ghi tên khách bằng một cuốn sổ trắng tinh — khách vẫn ngồi đó nhưng hệ thống quên sạch ai ở phòng nào. Cuối cùng, <strong>graceful shutdown (tắt tử tế)</strong> đóng WebSocket trước giống nhà hàng sắp bảo trì phải mời khách đang ngồi sang chi nhánh bên cạnh trước rồi mới khoá cổng, thay vì đứng đợi khách tự ăn xong tới khi chủ nhà cúp cầu dao (<code>SIGKILL</code>).</p>

<p><strong>Các bài Chương 5 được luyện trong lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1 Vì sao Redis adapter</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2 Adapter API: bốn method đi xuyên worker</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3 Failure mode: Redis chết</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">5.4 Checklist scale: năm việc trước khi thêm worker</a> · <a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">5.5 Những lựa chọn thay cho Redis adapter</a>. <em>Đọc thêm liên khoá:</em> <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-4-scale-adapter-backpressure">Node.js 11.4 Nhiều tiến trình &amp; adapter</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2 Tắt tử tế</a>, và <a href="/courses/authentication/learn?lessonSlug=auth-5-4-danh-sach-thiet-bi">Authentication 5.4 Thu hồi thiết bị</a>. <strong>Thời lượng dự kiến:</strong> 90–110 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 5 sự cố cụm</span><span class="lz-d">Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên bản, điền bảng nguyên nhân 5 dòng và trả lời 3 câu chẩn đoán.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo 3 worker &amp; kênh pub/sub</span><span class="lz-d">Hoàn thiện khung <code>do-cum-redis.mjs</code> theo 2 bước (2a: <code>2/6</code> vs <code>6/6</code>; 2b: soi kênh &amp; đo độ trễ 200 lượt) trên cổng <code>19188–19191</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Gắn adapter &amp; 4 API cụm</span><span class="lz-d">Gắn Redis adapter trước <code>listen()</code> và thay hành vi 4 hàm cục bộ bằng thao tác xuyên cụm qua Adapter API.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Chịu 3 chế độ lỗi Redis</span><span class="lz-d">Chặn lỗi gắn muộn xoá room bằng timeout khởi động, diệt cảnh báo thiếu <code>'error'</code>, đối chiếu <code>CLIENT PAUSE</code> vs restart và viết <code>getAdapterHealth()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Tắt tử tế SIGTERM &amp; KPI</span><span class="lz-d">Luyện bước 4–5 của checklist 5.4: ngắt socket sạch trước khi thoát, xả việc dở dang, đếm sự kiện từng worker và tính cân bằng <code>max/min</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Tráo &amp; chọn đúng adapter</span><span class="lz-d">Log rõ <code>{ configured, actual, degraded }</code> giữa <code>memory</code>/<code>redis</code>, viết bộ chọn đúng 3 câu hỏi Bài 5.5 và đạt 4/4 nhóm kiểm thử.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client (<code>socket.io-client</code> 4.8.3)</span><span class="lz-v">6 sinh viên chia đều 3 worker (phòng <code>lab:A201</code>) + 3 tab của user 42 (<code>user:42</code>) + 6 client WebSocket kiểm tự nối lại sau <code>SIGTERM</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3 tiến trình Worker (<code>cluster-gateway.mjs</code>)</span><span class="lz-v">3 tiến trình Node <code>fork()</code> tách biệt ở cổng <code>19181–19183</code>, mỗi worker giữ bảng <code>rooms</code> cục bộ, bộ đếm metrics riêng và handler <code>SIGTERM</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng Adapter &amp; Sức khoẻ (<code>@socket.io/redis-adapter</code> 8.3.0)</span><span class="lz-v">Tách riêng <code>pubClient</code> + <code>subClient</code> (cả hai có listener <code>'error'</code>), kênh pub/sub MessagePack (<code>socket.io#/#room#</code>), gắn có timeout khởi động và <code>getAdapterHealth()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Redis tạm cục bộ (<code>redis-server</code> 8.2.2)</span><span class="lz-v">Các phiên bản <code>127.0.0.1</code> cô lập ở cổng <code>19180</code> (cụm chính), <code>19186</code> (bơm sự cố: bật muộn, <code>CLIENT PAUSE</code>, restart nhanh) và <code>19188</code> (bài đo Nhiệm vụ 2).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn sẽ tự tay làm được:</p>
<ul>
<li>Dựng cụm 3 worker Socket.IO chạy nhiều tiến trình thật bằng Node.js, chứng minh lỗi rớt tin 1/N âm thầm khi thiếu adapter, soi trực tiếp kênh pub/sub MessagePack thật (<code>socket.io#/#lab:A201#</code> vs <code>socket.io#/#</code>), <code>PUBSUB NUMSUB</code>, và đo độ trễ Redis thêm vào.</li>
<li>Thay sạch bốn hàm cục bộ nói dối bằng hành vi Adapter API toàn cụm (đếm online cả cụm, kiểm tra user online ở worker khác kèm bản chụp <code>RemoteSocket</code>, đổi room hàng loạt xuyên worker, đăng xuất mọi nơi, và RPC giữa các worker có xử lý kết quả thiếu khi quá giờ).</li>
<li>Chặn đứng bẫy gắn muộn xoá room bằng timeout khởi động có huỷ kết nối, triệt tiêu cảnh báo thiếu <code>'error'</code> handler trên <code>pub</code>/<code>sub</code>, phân biệt <code>CLIENT PAUSE</code> với Redis restart, đồng thời xuất tín hiệu sức khoẻ thật qua <code>getAdapterHealth()</code>.</li>
<li>Luyện thực hành trực tiếp <strong>bước 2, 4 và 5</strong> trong checklist 5 bước của <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">Bài 5.4</a> — gắn Redis adapter (Nhiệm vụ 2–4), metrics từng worker &amp; độ lệch tải <code>max/min</code> (Nhiệm vụ 5), và tắt tử tế trên <code>SIGTERM</code> tránh ăn <code>SIGKILL</code> (Nhiệm vụ 5) — đồng thời kế thừa <strong>bước 3</strong> (phòng <code>user:&#36;{userId}</code> đã gắn sẵn trong <code>createLabWorker</code>, presence Redis đầy đủ đã luyện ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a>) và ghi nhớ <strong>bước 1</strong> (sticky sessions tránh HTTP 400 lúc bắt tay polling, đã học ở <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Bài 2.3</a> và luyện ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a>; lab này nối thẳng WebSocket vào cổng từng worker để cô lập bước 2, 4 và 5).</li>
<li>Tráo adapter chỉ bằng một cờ cấu hình có log đối chiếu <code>{ configured, actual, degraded }</code> và chọn đúng giữa in-memory, cluster-adapter, Redis adapter và Postgres adapter theo đúng ba câu hỏi quyết định của Bài 5.5.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1: chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu chưa sửa in <code>0/4 nhiem vu PASS</code>, bạn điền đủ bảng nguyên nhân 5 dòng và trả lời đúng 3 câu chẩn đoán trước khi sửa mã.</li>
<li>Nhiệm vụ 2: chạy tệp <code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code> bạn hoàn thiện và đối chiếu <code>diff</code> (bỏ hai dòng <code>p50=</code>) với <code>chay/io-lab-5/giai/task2-do-cum.txt</code> không ra dòng lệch nào (mã thoát <code>0</code>), đồng thời hai dòng <code>p50=</code> đều có <code>nhan 200/200</code>.</li>
<li>Nhiệm vụ 3–6: chạy <code>node chay/io-lab-5/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát với mã <code>0</code>.</li>
<li>Mọi server và Redis tạm chỉ mở cổng trong <code>19180–19191</code> (thuộc dải <code>19150–19199</code>) và tự đóng sạch, không còn tiến trình chạy nền sót lại.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy tính:</strong> Node.js 22+ và lệnh <code>redis-server</code> cục bộ trên PATH (để bộ kiểm thử tự bật, dừng và khởi động lại các tiến trình Redis tạm trên cổng <code>19180</code>, <code>19186</code> và <code>19188</code> — không cần Docker):</p>
<ul>
<li><strong>macOS:</strong> <code>brew install redis</code> (cài <code>redis-server</code> vào PATH).</li>
<li><strong>Ubuntu / Debian Linux:</strong> <code>sudo apt install redis-server</code>.</li>
<li><strong>Windows:</strong> cài Redis trong <strong>WSL2 (Ubuntu)</strong> bằng <code>sudo apt install redis-server</code> và chạy lab ngay trong terminal WSL2. (Nhiệm vụ 4 — kéo theo <code>diagnose</code> và <code>all</code> — tự tắt và bật lại Redis tạm ở cổng <code>19186</code> nên cần <code>redis-server</code> cục bộ để kiểm đủ; riêng Nhiệm vụ 2, 3 và 6 đều đọc biến <code>REDIS_URL=redis://127.0.0.1:6379</code> nếu bạn trỏ tới Redis có sẵn, còn Nhiệm vụ 5 không cần Redis.)</li>
</ul>
<p>Không cần trình duyệt. Toàn bộ output mong đợi dưới đây được đo thật trên máy soạn (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, <code>redis-server</code> 8.2.2) — máy bạn sẽ có con số mili giây <code>p50</code> khác đôi chút ở Nhiệm vụ 2, còn toàn bộ số gói nhận, tên kênh, trạng thái health, mã thoát và kết quả PASS/FAIL đều cố định.</p>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-5/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-5 (3 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-io-5 &amp;&amp; cd lab-io-5
mkdir -p chay/io-lab-5/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-5",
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

cat &gt; chay/io-lab-5/khoi-dau/cluster-gateway.mjs &lt;&lt;'EOF'
// cluster-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 5)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export const DEFAULT_CONNECT_TIMEOUT_MS = 1200;
export const DEFAULT_REQUESTS_TIMEOUT_MS = 700;

// ============================================================================
// NHIEM VU 3, 4 &amp; 6 (Bai 5.1, 5.3, 5.5): Gan Redis adapter an toan, tranh gan muon
// ============================================================================
export async function attachRedisAdapter(io, opts = {}) {
  const {
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    logger = () =&gt; {},
  } = opts;

  const readyState = { pubReady: false, subReady: false, errorCount: 0 };

  if (adapter === 'memory') {
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'memory', actual, degraded: false });
    return {
      configured: 'memory',
      actual,
      degraded: false,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }

  // TODO (Nhiem vu 3, 4 &amp; 6):
  // Ma khoi dau chep dung 3 loi that da do o Bai 5.1 &amp; 5.3:
  // 1) Dung &#96;void (async () =&gt; ...)&#96; khong await -&gt; server mo cong truoc khi adapter gan xong,
  //    va neu Redis tat luc khoi dong roi len muon 400ms sau, adapter gan muon se XOA SACH room dang co!
  // 2) &#96;pub = base.duplicate()&#96;, &#96;sub = base.duplicate()&#96; KHONG co listener 'error' rieng -&gt;
  //    phat canh bao "missing 'error' handler on this Redis client" khi Redis ngat!
  // 3) Khong xu ly &#96;fallback: 'fail-fast'&#96; va luon bao &#96;degraded: false&#96; du thuc te dang chay 'Adapter'!
  //
  // Cach sua:
  // - Tao pubClient + subClient, gan listener 'error', 'ready', 'reconnecting', 'end' cho CA HAI.
  // - Dung co startupPhase / startupAborted + Promise.race voi connectTimeoutMs de cho ket noi
  //   TRUOC khi tra ve; neu het gio thi ngat bo pub/sub ngay de KHONG BAO GIO gan muon.
  // - Neu that bai: &#96;fallback === 'fail-fast'&#96; thi throw; &#96;fallback === 'memory'&#96; thi log
  //   &#96;{ msg: '[socket] adapter', configured: 'redis', actual, degraded: true, error }&#96; va tra ve degraded: true.
  // - Neu thanh cong: goi &#96;io.adapter(createAdapter(pubClient, subClient, { requestsTimeout }))&#96;
  //   va tra ve &#96;{ configured: 'redis', actual, degraded: false, pubClient, subClient, readyState, close }&#96;.
  let base = null;
  let pub = null;
  let sub = null;
  const handle = {
    configured: 'redis',
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState,
    close: async () =&gt; {
      for (const c of [pub, sub, base]) {
        if (!c) continue;
        try {
          if (c.isOpen) await c.disconnect();
        } catch {}
      }
    },
  };

  void (async () =&gt; {
    try {
      base = createClient({
        url: redisUrl,
        socket: { reconnectStrategy: (retries) =&gt; Math.min(retries * 40, 200) },
      });
      base.on('error', () =&gt; {
        readyState.errorCount++;
      });
      await base.connect();
      pub = base.duplicate();
      sub = base.duplicate();
      await Promise.all([pub.connect(), sub.connect()]);
      io.adapter(createAdapter(pub, sub, { requestsTimeout }));
      handle.pubClient = pub;
      handle.subClient = sub;
      handle.actual = io.of('/').adapter.constructor.name;
    } catch {}
  })();

  logger({ msg: '[socket] adapter', configured: 'redis', actual: handle.actual, degraded: false });
  return handle;
}

// ============================================================================
// NHIEM VU 4 (Bai 5.3): Tin hieu suc khoe adapter cho monitoring / /health
// ============================================================================
export function getAdapterHealth(io, adapterHandle) {
  // TODO (Nhiem vu 4):
  // Ma hong: luon tra ve healthy: true, degraded: false — Ops mu tit khi Redis chet hoac roi ve in-memory.
  // Cach sua:
  // - Doc nguon su that &#96;actual = io.of('/').adapter.constructor.name&#96;.
  // - Neu configured === 'memory': healthy: true, degraded: false, reason: 'single-instance-memory'.
  // - Neu configured === 'redis': kiem &#96;actual === 'RedisAdapter'&#96;, &#96;pubReady = Boolean(pubClient?.isReady)&#96;,
  //   &#96;subReady = Boolean(subClient?.isReady)&#96;.
  //   healthy = attached &amp;&amp; pubReady &amp;&amp; subReady; degraded = !healthy;
  //   reason = healthy ? 'ok' : (!attached ? 'fallback-in-memory' : 'redis-disconnected').
  return {
    configured: adapterHandle?.configured ?? 'memory',
    actual: io.of('/').adapter.constructor.name,
    healthy: true,
    degraded: false,
    pubReady: false,
    subReady: false,
    reason: 'ok',
  };
}

// ============================================================================
// NHIEM VU 3 (Bai 5.2): Bon method Adapter API noi that xuyen worker
// ============================================================================
export async function getClusterOnlineCount(io) {
  // TODO (Nhiem vu 3):
  // Ma hong: doc Map cuc bo &#96;io.of('/').sockets.size&#96; -&gt; trong cum 3 worker chi dem ~1/3!
  // Cach sua: dung &#96;await io.fetchSockets()&#96; va tra ve &#96;.length&#96;.
  return io.of('/').sockets.size;
}

export async function isUserOnlineCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong (giong loi that call.socket.ts:161): doc &#96;adapter.rooms.get('user:' + userId)&#96; cuc bo -&gt;
  // goi hut khi nguoi nhan nam o worker khac!
  // Cach sua: dung &#96;await io.in('user:' + userId).fetchSockets()&#96; va kiem &#96;.length &gt; 0&#96;.
  const localRoom = io.of('/').adapter.rooms.get(&#96;user:&#36;{userId}&#96;);
  return Boolean(localRoom &amp;&amp; localRoom.size &gt; 0);
}

export async function setUserRoleRoom(io, userId, room, join = true) {
  // TODO (Nhiem vu 3):
  // Ma hong: lap socket cuc bo -&gt; 2/3 tab cua user o worker khac khong duoc vao/roi room!
  // Cach sua: dung &#96;io.in('user:' + userId).socketsJoin(room)&#96; / &#96;.socketsLeave(room)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      if (join) s.join(room);
      else s.leave(room);
    }
  }
}

export async function forceLogoutUserCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong: chi ngat socket cuc bo -&gt; tab o worker 2 va 3 van song va nhan tin rieng sau lenh cam!
  // Cach sua: dung &#96;io.in('user:' + userId).disconnectSockets(true)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      s.disconnect(true);
    }
  }
}

export async function collectClusterStats(io, localStats) {
  // TODO (Nhiem vu 3):
  // Ma hong:
  // 1) Goi serverSideEmitWithAck('worker:stats') nhung QUEN cong localStats (serverSideEmit chi hoi worker KHAC).
  // 2) Khi mot worker cham qua timeout, nuot loi va tra ve &#96;{ complete: true, totalSockets: 0 }&#96;!
  // Cach sua:
  // - Khi thanh cong: gop &#96;[localStats, ...remote]&#96;, sap xep theo workerId, tinh &#96;totalSockets&#96;,
  //   tra ve &#96;{ complete: true, respondingWorkers: workers.length, totalSockets, workers }&#96;.
  // - Khi catch (err): lay ket qua tung phan tu &#96;Array.isArray(err?.responses) ? err.responses : []&#96;,
  //   gop voi &#96;localStats&#96;, dat &#96;complete: false&#96; va giu &#96;error: err?.message ?? 'timeout'&#96;.
  try {
    const remote = await io.serverSideEmitWithAck('worker:stats');
    const workers = [...remote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return { complete: true, respondingWorkers: workers.length, totalSockets, workers };
  } catch {
    return { complete: true, respondingWorkers: 0, totalSockets: 0, workers: [] };
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 5.4): Per-worker metrics, balance ratio &amp; Graceful shutdown
// ============================================================================
export function createWorkerMetrics(io, workerId) {
  // TODO (Nhiem vu 5):
  // Ma hong: khong dem events_in, events_out va tra ve 0 cho connected.
  // Cach sua:
  // - Nghe &#96;io.on('connection', (socket) =&gt; socket.onAny(() =&gt; { eventsIn++; }))&#96;.
  // - trackEventOut(n = 1) cong vao eventsOut.
  // - snapshot() tra &#96;{ workerId, socket_io_connected: io.engine.clientsCount, socket_io_events_in: eventsIn, socket_io_events_out: eventsOut }&#96;.
  return {
    trackEventOut: () =&gt; {},
    snapshot: () =&gt; ({
      workerId,
      socket_io_connected: 0,
      socket_io_events_in: 0,
      socket_io_events_out: 0,
    }),
  };
}

export function computeClusterBalance(counts) {
  // TODO (Nhiem vu 5):
  // Ma hong: luon tra ratio: 1, imbalanced: false — khong phat hien worker moi deploy bi 0 ket noi (sticky lech).
  // Cach sua:
  // - Tinh min, max, total tu mang &#96;counts&#96;.
  // - ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2)).
  // - imbalanced = ratio &gt; 2.
  return { min: 0, max: 0, total: 0, ratio: 1, imbalanced: false };
}

export function installGracefulShutdown({
  io,
  httpServer,
  adapterHandle,
  pendingOps = [],
  timeoutMs = 2000,
  onExit = (code) =&gt; process.exit(code),
}) {
  // TODO (Nhiem vu 5):
  // Ma hong (chep dung loi that src/index.ts cua cuongthai.com o Bai 5.4):
  // Goi &#96;httpServer.close(...)&#96; ma KHONG goi &#96;io.close()&#96; -&gt; WebSocket dang mo khong tu dong,
  // tien trinh treo cho toi khi het han va bi SIGKILL!
  // Cach sua:
  // - Chan goi lap bang co &#96;shuttingDown&#96;.
  // - Buoc 1: goi &#96;await new Promise((resolve) =&gt; io.close(() =&gt; resolve()))&#96; TRUOC.
  // - Buoc 2: cho &#96;pendingOps&#96; voi &#96;Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)])&#96;.
  // - Buoc 3: dong &#96;adapterHandle?.close()&#96;.
  // - Buoc 4: goi &#96;onExit(0)&#96;.
  const handler = () =&gt; {
    httpServer.close(() =&gt; {
      onExit(0);
    });
  };
  process.on('SIGTERM', handler);
  return () =&gt; process.off('SIGTERM', handler);
}

// ============================================================================
// NHIEM VU 6 (Bai 5.5): Chon dung adapter theo 3 cau hoi quyet dinh
// ============================================================================
export function recommendAdapter(profile) {
  // TODO (Nhiem vu 6):
  // Ma hong: phan xa "luon chon redis" ngay ca voi 1 tien trinh hay 1 may node:cluster!
  // Cach sua (dung 3 cau hoi Bai 5.5 — KHONG them nhanh payload &gt; 8000 -&gt; redis):
  // 1) !multiWorker &amp;&amp; !multiMachine -&gt; 'memory' (single-process)
  // 2) multiWorker &amp;&amp; !multiMachine  -&gt; 'cluster' (single-machine-multi-worker, nho serialization: 'advanced')
  // 3) multiMachine &amp;&amp; hasRedis      -&gt; 'redis' (multi-machine-existing-redis)
  // 4) multiMachine &amp;&amp; !hasRedis &amp;&amp; modestTraffic &amp;&amp; hasPostgres -&gt; 'postgres'
  //    (luu y: payload &gt; 8000B van chay duoc tren Postgres khi da CREATE TABLE socket_io_attachments)
  // 5) Con lai (nhieu may, khong Redis, tai cao hoac khong co Postgres) -&gt; 'redis'
  void profile;
  return {
    adapter: 'redis',
    reason: 'always-redis',
    notes: [],
  };
}

// ============================================================================
// HAM DUNG WORKER CHO LABFLOW LIVE DESK (dung boi bo kiem thu)
// ============================================================================
export async function createLabWorker(port, config = {}) {
  const {
    workerId = 1,
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    autoJoinRoom = null,
    statsDelayMs = 0,
    enableGracefulShutdown = false,
    pendingOps = [],
    logger = () =&gt; {},
  } = config;

  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const metrics = createWorkerMetrics(io, workerId);

  // TODO (Nhiem vu 3):
  // Ma hong: khi &#96;config.wireAdapter !== false&#96;, code khoi dau QUEN goi &#96;await attachRedisAdapter(io, ...)&#96;
  // neu &#96;adapter === 'redis'&#96; -&gt; 3 worker chay in-memory rieng re, broadcast chi toi 1/3 nguoi dung!
  // Cach sua: goi &#96;const adapterHandle = await attachRedisAdapter(io, { adapter, redisUrl, connectTimeoutMs, requestsTimeout, fallback, logger })&#96;
  // TRUOC khi &#96;httpServer.listen(port)&#96;.
  let adapterHandle = {
    configured: adapter,
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState: { pubReady: false, subReady: false, errorCount: 0 },
    close: async () =&gt; {},
  };
  if (config.forceCallAttach) {
    adapterHandle = await attachRedisAdapter(io, {
      adapter,
      redisUrl,
      connectTimeoutMs,
      requestsTimeout,
      fallback,
      logger,
    });
  }

  io.use((socket, next) =&gt; {
    socket.data.userId = Number(socket.handshake.auth?.userId ?? 0);
    socket.data.name = String(socket.handshake.auth?.name ?? 'anon');
    socket.data.workerId = workerId;
    next();
  });

  io.on('connection', (socket) =&gt; {
    if (socket.data.userId) {
      socket.join(&#96;user:&#36;{socket.data.userId}&#96;);
    }
    if (autoJoinRoom) {
      socket.join(autoJoinRoom);
    }
    socket.on('lab:ping', (cb) =&gt; {
      metrics.trackEventOut(1);
      if (typeof cb === 'function') cb('pong');
    });
  });

  io.on('worker:stats', (cb) =&gt; {
    const reply = () =&gt; {
      cb({ workerId, connected: io.of('/').sockets.size });
    };
    if (statsDelayMs &gt; 0) setTimeout(reply, statsDelayMs);
    else reply();
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  let removeShutdown = () =&gt; {};
  if (enableGracefulShutdown) {
    removeShutdown = installGracefulShutdown({
      io,
      httpServer,
      adapterHandle,
      pendingOps,
    });
  }

  return {
    io,
    httpServer,
    adapterHandle,
    metrics,
    close: async () =&gt; {
      removeShutdown();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      await adapterHandle.close();
    },
  };
}
EOF

cat &gt; chay/io-lab-5/khoi-dau/do-cum-redis.mjs &lt;&lt;'EOF'
// do-cum-redis.mjs — Khung khoi dau Nhiem vu 2 (Bai 5.1): Do cum 3 worker, kenh pub/sub va do tre Redis adapter
// Chay tu thu muc goc: node chay/io-lab-5/khoi-dau/do-cum-redis.mjs
// Cong su dung: 19188 (Redis tam), 19189-19191 (3 tien trinh worker) — thuoc dai 19150-19199

import { fork, spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const REDIS_PORT = 19188;
const BASE_WORKER_PORT = 19188; // worker 1 -&gt; 19189, worker 2 -&gt; 19190, worker 3 -&gt; 19191
const ROOM = 'lab:A201';
const STUDENTS = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (fork) ========================
if (process.argv[2] === 'worker') {
  const workerId = Number(process.argv[3]);
  const mode = process.argv[4];
  const redisUrl = process.argv[5];
  const port = BASE_WORKER_PORT + workerId;

  const opts = {};
  let pub = null;
  let sub = null;
  if (mode === 'redis') {
    // TODO (Nhiem vu 2a — Chang B):
    // Tao 2 ket noi Redis rieng (pub + sub = pub.duplicate()), gan listener 'error' cho ca hai,
    // await Promise.all([pub.connect(), sub.connect()]), roi gan opts.adapter = createAdapter(pub, sub).
    void redisUrl;
    void createAdapter;
    void createClient;
  }

  const io = new Server(port, opts);
  io.on('connection', (socket) =&gt; {
    socket.join(ROOM);
    socket.on('bench:send', (seq) =&gt; {
      io.to(ROOM).emit('bench:msg', seq);
    });
  });

  process.on('message', async (msg) =&gt; {
    if (msg.cmd === 'broadcast') {
      io.to(ROOM).emit('lab:notice', { fromWorker: workerId, text: 'Mo phong A201' });
      const all = await io.in(ROOM).fetchSockets();
      process.send({
        cmd: 'broadcast:done',
        adapter: io.of('/').adapter.constructor.name,
        localSize: io.of('/').adapter.rooms.get(ROOM)?.size ?? 0,
        clusterSize: all.length,
      });
    } else if (msg.cmd === 'emit-single') {
      io.to(ROOM).emit('lab:notice', { id: 1, text: 'Thong bao phong A201' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-global') {
      io.emit('lab:system', { id: 2, text: 'Bao tri he thong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-multi') {
      io.to([ROOM, 'lab:B102']).emit('lab:notice', { id: 3, text: 'Hai phong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'shutdown') {
      await new Promise((r) =&gt; io.close(() =&gt; r()));
      if (pub?.isOpen) await pub.quit().catch(() =&gt; {});
      if (sub?.isOpen) await sub.quit().catch(() =&gt; {});
      process.exit(0);
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO TIEN TRINH CHA ========================
const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-cum-redis.mjs qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

// Goi batRedisTam(port) tu cong-cu/redis-tam.mjs va LUON goi r.tat() trong finally!
async function startTempRedis(port) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok &amp;&amp; ok !== 'ECONNREFUSED') {
        p.kill();
        throw new Error(&#96;Ket noi 127.0.0.1 bi chan (&#36;{ok}).&#96;);
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

async function spawnWorkers(mode, redisUrl) {
  const workers = [1, 2, 3].map((id) =&gt; fork(SELF_PATH, ['worker', String(id), mode, redisUrl]));
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          const onMsg = (m) =&gt; {
            if (m.cmd === 'ready') {
              w.off('message', onMsg);
              resolve();
            }
          };
          w.on('message', onMsg);
        }),
    ),
  );
  return workers;
}

async function stopWorkers(workers) {
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.exitCode !== null) return resolve();
          const t = setTimeout(() =&gt; {
            w.kill('SIGKILL');
            resolve();
          }, 1500);
          w.once('exit', () =&gt; {
            clearTimeout(t);
            resolve();
          });
          try {
            w.send({ cmd: 'shutdown' });
          } catch {
            w.kill('SIGKILL');
          }
        }),
    ),
  );
}

function askWorker(worker, cmd, expectedDone) {
  return new Promise((resolve) =&gt; {
    const onMsg = (m) =&gt; {
      if (m.cmd === expectedDone) {
        worker.off('message', onMsg);
        resolve(m);
      }
    };
    worker.on('message', onMsg);
    worker.send({ cmd });
  });
}

let redisSrv = null;
try {
  redisSrv = await startTempRedis(REDIS_PORT);
  console.log('=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===');

  for (const mode of ['memory', 'redis']) {
    const workers = await spawnWorkers(mode, redisSrv.url);
    const received = new Set();

    // TODO (Nhiem vu 2a — Chang A &amp; B):
    // 1) Noi 6 sinh vien (STUDENTS) chia vong tron vao 3 worker: workerId = (i % 3) + 1, cong BASE_WORKER_PORT + workerId
    //    (transports: ['websocket'], forceNew: true, reconnection: false). Nghe 'lab:notice' -&gt; received.add(name).
    // 2) Cho ca 6 client 'connect', doi 200ms, roi goi &#96;await askWorker(workers[1], 'broadcast', 'broadcast:done')&#96; va doi 250ms.
    // 3) In dung 4 dong ket qua theo mau trong de bai (ten che do, adapter/localSize/clusterSize, tung sinh vien OK/MISS, tong x/6).
    const clients = [];
    void clientIo;
    void received;
    void askWorker;

    if (mode === 'redis') {
      // TODO (Nhiem vu 2b — Chang C: Soi kenh Redis pub/sub that):
      // 1) Mo inspectClient + subClient = inspectClient.duplicate(), await connect().
      // 2) Goi &#96;PUBSUB NUMSUB socket.io-request#/#&#96; va in so worker dang nghe (phai = 3).
      // 3) Goi &#96;subClient.pSubscribe('socket.io#*', cb, true)&#96; (tham so thu 3 = true de nhan Buffer tho do byte).
      // 4) Lan luot gui 'emit-single', 'emit-global', 'emit-multi' cho workers[0], in channel &amp; msgpackBytes,
      //    roi so msgpackBytes cua single-room voi JSON tuong duong (127B).
      // 5) pUnsubscribe va quit() ca hai client.

      // TODO (Nhiem vu 2b — Chang D: Do do tre 200 luot broadcast):
      // 1) Lay sender = clients[0] (An o W1), localPeer = clients[3] (Dung o W1), remotePeer = clients[1] (Binh o W2).
      // 2) Lap 200 luot: do performance.now() truoc khi sender.emit('bench:send', i), doi ca localPeer va remotePeer nhan 'bench:msg'.
      // 3) Sap xep mang do tre, lay p50 local vs remote, in dung 3 dong theo mau trong de bai.
    }

    clients.forEach(({ socket }) =&gt; socket.close());
    await stopWorkers(workers);
    await wait(150);
  }

  console.log('&#92;n=== KET THUC DO CUM (PASS) ===');
} finally {
  if (redisSrv) await redisSrv.close();
}
process.exit(0);
EOF

cat &gt; chay/io-lab-5/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Bo kiem thu &amp; chan doan cho Lab chuong 5 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-5/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|all&gt;
// Cong su dung: 19180 (Redis chinh), 19181-19183 (cum 3 worker), 19184-19186 (test Redis loi), 19187 (test SIGTERM)

import net from 'node:net';
import http from 'node:http';
import { fork, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createClient } from 'redis';
import {
  attachRedisAdapter,
  getAdapterHealth,
  getClusterOnlineCount,
  isUserOnlineCluster,
  setUserRoleRoom,
  forceLogoutUserCluster,
  collectClusterStats,
  createWorkerMetrics,
  computeClusterBalance,
  createLabWorker,
  recommendAdapter,
} from './cluster-gateway.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

let unhandledCount = 0;
process.on('unhandledRejection', () =&gt; {
  unhandledCount++;
});

// ======================== CHE DO WORKER CON (Task 3: 3-worker cluster) ========================
if (process.env.LAB5_CLUSTER_WORKER === '1') {
  const workerId = Number(process.env.LAB5_WORKER_ID);
  const port = Number(process.env.LAB5_PORT);
  const redisUrl = process.env.LAB5_REDIS_URL;
  const statsDelayMs = Number(process.env.LAB5_STATS_DELAY_MS ?? 0);

  const worker = await createLabWorker(port, {
    workerId,
    adapter: 'redis',
    redisUrl,
    requestsTimeout: 650,
    autoJoinRoom: 'lab:A201',
    statsDelayMs,
  });

  process.on('message', async (msg) =&gt; {
    try {
      if (msg.cmd === 'broadcast-room') {
        worker.io.to(msg.room).emit(msg.event, msg.payload);
        process.send({
          id: msg.id,
          ok: true,
          data: {
            adapter: worker.io.of('/').adapter.constructor.name,
            localRoomSize: worker.io.of('/').adapter.rooms.get(msg.room)?.size ?? 0,
          },
        });
      } else if (msg.cmd === 'online-count') {
        const count = await getClusterOnlineCount(worker.io);
        process.send({
          id: msg.id,
          ok: true,
          data: { count, localSize: worker.io.of('/').sockets.size },
        });
      } else if (msg.cmd === 'is-online') {
        const online = await isUserOnlineCluster(worker.io, msg.userId);
        const sockets = await worker.io.in(&#96;user:&#36;{msg.userId}&#96;).fetchSockets();
        const remote = sockets[0];
        let remoteOnType = 'none';
        let snapshotMutated = null;
        if (remote) {
          remoteOnType = typeof remote.on;
          remote.data.mutatedProbe = true;
          const again = await worker.io.in(&#96;user:&#36;{msg.userId}&#96;).fetchSockets();
          snapshotMutated = Boolean(again[0]?.data?.mutatedProbe);
        }
        process.send({
          id: msg.id,
          ok: true,
          data: { online, remoteOnType, snapshotMutated },
        });
      } else if (msg.cmd === 'set-role-room') {
        await setUserRoleRoom(worker.io, msg.userId, msg.room, msg.join);
        process.send({ id: msg.id, ok: true, data: true });
      } else if (msg.cmd === 'force-logout') {
        await forceLogoutUserCluster(worker.io, msg.userId);
        process.send({ id: msg.id, ok: true, data: true });
      } else if (msg.cmd === 'collect-stats') {
        const localStats = { workerId, connected: worker.io.of('/').sockets.size };
        const res = await Promise.race([
          collectClusterStats(worker.io, localStats),
          wait(1400).then(() =&gt; ({
            complete: false,
            respondingWorkers: 0,
            totalSockets: 0,
            workers: [],
            error: 'serverSideEmit hung (in-memory Adapter unsupported)',
          })),
        ]);
        process.send({ id: msg.id, ok: true, data: res });
      } else if (msg.cmd === 'shutdown') {
        await worker.close();
        process.send({ id: msg.id, ok: true });
        process.exit(0);
      }
    } catch (err) {
      process.send({ id: msg.id, ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO WORKER CON (Task 5: Graceful shutdown + metrics) ========================
if (process.env.LAB5_SHUTDOWN_WORKER === '1') {
  const port = Number(process.env.LAB5_PORT);
  let pendingDone = false;
  let resolvePending = null;
  const pendingOp = new Promise((resolve) =&gt; {
    resolvePending = () =&gt; {
      pendingDone = true;
      resolve();
    };
  });

  const worker = await createLabWorker(port, {
    workerId: 1,
    adapter: 'memory',
    enableGracefulShutdown: true,
    pendingOps: [pendingOp],
  });

  process.on('message', (msg) =&gt; {
    if (msg.cmd === 'get-metrics') {
      process.send({ cmd: 'metrics', data: worker.metrics.snapshot() });
    } else if (msg.cmd === 'arm-pending') {
      setTimeout(() =&gt; {
        resolvePending?.();
        process.send?.({ cmd: 'pending-done', pendingDone });
      }, 150);
    }
  });

  process.send({ cmd: 'ready' });
  await new Promise(() =&gt; {});
}

// ======================== TIEN ICH REDIS TAM ========================
async function startTempRedis(port) {
  if (process.env.REDIS_URL &amp;&amp; port === 19180) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {}, isExternal: true };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat(), isExternal: false };
  } catch (err) {
    if (err?.message?.includes('EPERM')) throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok === 'EPERM') {
        p.kill();
        throw new Error('Ket noi 127.0.0.1 bi chan (EPERM).');
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      isExternal: false,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

function connectClient(port, auth = {}, extra = {}) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(&#96;http://127.0.0.1:&#36;{port}&#96;, {
      auth,
      transports: ['websocket'],
      forceNew: true,
      reconnection: false,
      ...extra,
    });
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;Connect timeout port &#36;{port}&#96;));
    }, 3000);
    c.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(c);
    });
    c.once('connect_error', (e) =&gt; {
      clearTimeout(t);
      c.close();
      reject(e);
    });
  });
}

async function spawnCluster(redisUrl, delays = {}) {
  const workers = [];
  for (const id of [1, 2, 3]) {
    const w = fork(SELF_PATH, [], {
      env: {
        ...process.env,
        LAB5_CLUSTER_WORKER: '1',
        LAB5_WORKER_ID: String(id),
        LAB5_PORT: String(19180 + id),
        LAB5_REDIS_URL: redisUrl,
        LAB5_STATS_DELAY_MS: String(delays[id] ?? 0),
      },
    });
    await new Promise((resolve, reject) =&gt; {
      const t = setTimeout(() =&gt; reject(new Error(&#96;Worker &#36;{id} start timeout&#96;)), 4000);
      w.once('message', (m) =&gt; {
        clearTimeout(t);
        if (m.cmd === 'ready') resolve();
      });
    });
    workers.push(w);
  }

  let seq = 0;
  const call = (workerIndex, cmd, extra = {}) =&gt;
    new Promise((resolve, reject) =&gt; {
      const id = ++seq;
      const w = workers[workerIndex];
      const onMsg = (m) =&gt; {
        if (m.id === id) {
          w.off('message', onMsg);
          if (m.ok) resolve(m.data);
          else reject(new Error(m.error));
        }
      };
      w.on('message', onMsg);
      w.send({ id, cmd, ...extra });
    });

  const close = async () =&gt; {
    await Promise.all(
      workers.map(
        (w, idx) =&gt;
          new Promise((resolve) =&gt; {
            if (w.exitCode !== null) return resolve();
            const t = setTimeout(() =&gt; {
              w.kill('SIGKILL');
              resolve();
            }, 1500);
            w.once('exit', () =&gt; {
              clearTimeout(t);
              resolve();
            });
            call(idx, 'shutdown').catch(() =&gt; {
              w.kill('SIGKILL');
            });
          }),
      ),
    );
  };

  return { workers, call, close };
}

// ======================== NHIEM VU 3 (Bai 5.1 &amp; 5.2) ========================
async function runTask3(redisUrl) {
  console.log('&#92;n[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)');
  const cluster = await spawnCluster(redisUrl);
  const clients = [];
  const tabs42 = [];
  let slowCluster = null;

  try {
    // 6 sinh vien chia deu vao 3 worker (2/worker)
    const names = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
    const received = new Set();
    for (let i = 0; i &lt; names.length; i++) {
      const wId = (i % 3) + 1;
      const c = await connectClient(19180 + wId, { userId: 101 + i, name: names[i] });
      c.on('lab:notice', () =&gt; received.add(names[i]));
      clients.push({ name: names[i], wId, userId: 101 + i, c });
    }
    await wait(150);

    // 3a: Broadcast tu Worker 2 -&gt; 6/6 sinh vien
    const bc = await cluster.call(1, 'broadcast-room', {
      room: 'lab:A201',
      event: 'lab:notice',
      payload: { text: 'Lich truc lab' },
    });
    await wait(200);
    const ok3a = bc.adapter === 'RedisAdapter' &amp;&amp; bc.localRoomSize === 2 &amp;&amp; received.size === 6;
    console.log(
      &#96;  3a Broadcast W2-&gt;lab:A201: adapter=&#36;{bc.adapter} localRoom=&#36;{bc.localRoomSize} received=&#36;{received.size}/6 -&gt; &#36;{ok3a ? 'OK' : 'FAIL'}&#96;,
    );

    // 3b: fetchSockets() + isUserOnlineCluster (user 102 o W2, hoi tu W1) + RemoteSocket snapshot
    const cnt = await cluster.call(0, 'online-count');
    const peer = await cluster.call(0, 'is-online', { userId: 102 });
    const ok3b =
      cnt.localSize === 2 &amp;&amp;
      cnt.count === 6 &amp;&amp;
      peer.online === true &amp;&amp;
      peer.remoteOnType === 'undefined' &amp;&amp;
      peer.snapshotMutated === false;
    console.log(
      &#96;  3b fetchSockets &amp; RemoteSocket: local=&#36;{cnt.localSize} cluster=&#36;{cnt.count} peerW2Online=&#36;{peer.online} remote.on=&#36;{peer.remoteOnType} dataMutated=&#36;{peer.snapshotMutated} -&gt; &#36;{ok3b ? 'OK' : 'FAIL'}&#96;,
    );

    // 3c: socketsJoin / socketsLeave cho user 42 co 3 tab o 3 worker
    let vipHits = 0;
    for (const wId of [1, 2, 3]) {
      const c = await connectClient(19180 + wId, { userId: 42, name: &#96;U42-T&#36;{wId}&#96; }, {
        reconnection: true,
        reconnectionDelay: 100,
        reconnectionDelayMax: 150,
      });
      const st = { wId, reason: 'none', reconnectAttempts: 0, leakedPrivate: 0 };
      c.on('vip:alert', () =&gt; vipHits++);
      c.on('private:dm', () =&gt; st.leakedPrivate++);
      c.on('disconnect', (r) =&gt; {
        st.reason = r;
      });
      c.io.on('reconnect_attempt', () =&gt; {
        st.reconnectAttempts++;
      });
      tabs42.push({ c, st });
    }
    await wait(150);

    await cluster.call(0, 'set-role-room', { userId: 42, room: 'vip:mentor', join: true });
    await wait(180);
    await cluster.call(1, 'broadcast-room', {
      room: 'vip:mentor',
      event: 'vip:alert',
      payload: { msg: 'Chao mentor' },
    });
    await wait(180);
    const hitsAfterJoin = vipHits;

    vipHits = 0;
    await cluster.call(0, 'set-role-room', { userId: 42, room: 'vip:mentor', join: false });
    await wait(180);
    await cluster.call(1, 'broadcast-room', {
      room: 'vip:mentor',
      event: 'vip:alert',
      payload: { msg: 'Sau khi roi vip' },
    });
    await wait(180);
    const hitsAfterLeave = vipHits;
    const ok3c = hitsAfterJoin === 3 &amp;&amp; hitsAfterLeave === 0;
    console.log(
      &#96;  3c socketsJoin/Leave (3 tab): afterJoin=&#36;{hitsAfterJoin}/3 afterLeave=&#36;{hitsAfterLeave}/3 -&gt; &#36;{ok3c ? 'OK' : 'FAIL'}&#96;,
    );

    // 3d: disconnectSockets(true) — Dang xuat moi noi cho user 42
    await cluster.call(0, 'force-logout', { userId: 42 });
    await wait(200);
    await cluster.call(1, 'broadcast-room', {
      room: 'user:42',
      event: 'private:dm',
      payload: { text: 'Tin rieng sau lenh cam' },
    });
    await wait(500);
    const disconnectedTabs = tabs42.filter((t) =&gt; !t.c.connected).length;
    const serverReasonTabs = tabs42.filter((t) =&gt; t.st.reason === 'io server disconnect').length;
    const inactiveTabs = tabs42.filter((t) =&gt; t.c.active === false).length;
    const totalReconnects = tabs42.reduce((s, t) =&gt; s + t.st.reconnectAttempts, 0);
    const totalLeaked = tabs42.reduce((s, t) =&gt; s + t.st.leakedPrivate, 0);
    const ok3d =
      disconnectedTabs === 3 &amp;&amp;
      serverReasonTabs === 3 &amp;&amp;
      inactiveTabs === 3 &amp;&amp;
      totalReconnects === 0 &amp;&amp;
      totalLeaked === 0;
    console.log(
      &#96;  3d disconnectSockets(true): disconnected=&#36;{disconnectedTabs}/3 serverReason=&#36;{serverReasonTabs}/3 activeFalse=&#36;{inactiveTabs}/3 reconnects=&#36;{totalReconnects} leakedMsgs=&#36;{totalLeaked} -&gt; &#36;{ok3d ? 'OK' : 'FAIL'}&#96;,
    );

    // 3e: serverSideEmitWithAck (cum khoe + W3 cham qua timeout)
    const statsHealthy = await cluster.call(0, 'collect-stats');
    await cluster.close();

    // Dung cum thu 2 voi Worker 3 tra loi cham 1800ms (&gt; requestsTimeout 650ms)
    slowCluster = await spawnCluster(redisUrl, { 3: 1800 });
    const statsTimeout = await slowCluster.call(0, 'collect-stats');

    const ok3eHealthy =
      statsHealthy.complete === true &amp;&amp;
      statsHealthy.respondingWorkers === 3 &amp;&amp;
      statsHealthy.totalSockets === 6;
    const ok3eTimeout =
      statsTimeout.complete === false &amp;&amp;
      statsTimeout.respondingWorkers === 2;
    const ok3e = ok3eHealthy &amp;&amp; ok3eTimeout;
    console.log(
      &#96;  3e serverSideEmitWithAck: healthy(complete=&#36;{statsHealthy.complete}, workers=&#36;{statsHealthy.respondingWorkers}, total=&#36;{statsHealthy.totalSockets}) slowW3(complete=&#36;{statsTimeout.complete}, partialWorkers=&#36;{statsTimeout.respondingWorkers}) -&gt; &#36;{ok3e ? 'OK' : 'FAIL'}&#96;,
    );

    const pass = ok3a &amp;&amp; ok3b &amp;&amp; ok3c &amp;&amp; ok3d &amp;&amp; ok3e;
    console.log(&#96;  =&gt; Ket qua Nhiem vu 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return pass;
  } finally {
    clients.forEach(({ c }) =&gt; c.close());
    tabs42.forEach(({ c }) =&gt; c.close());
    await cluster.close().catch(() =&gt; {});
    if (slowCluster) await slowCluster.close().catch(() =&gt; {});
  }
}

// ======================== NHIEM VU 4 (Bai 5.3: 3 failure mode Redis + late-attach) ========================
async function runTask4() {
  console.log('&#92;n[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)');
  const FAULT_REDIS_PORT = 19186;
  const FAULT_REDIS_URL = &#96;redis://127.0.0.1:&#36;{FAULT_REDIS_PORT}&#96;;

  // Chup canh bao "missing 'error' handler on this Redis client"
  let missingErrWarn = 0;
  const origWarn = console.warn;
  console.warn = (...args) =&gt; {
    if (String(args[0] ?? '').includes("missing 'error' handler")) {
      missingErrWarn++;
    } else {
      origWarn(...args);
    }
  };

  let faultRedis = null;
  let wLate = null;
  let cLate = null;
  let w1 = null;
  let w2 = null;
  let cA = null;
  let cB = null;
  let admin = null;

  try {
    // 4a: Redis TAT luc khoi dong -&gt; tranh bug gan muon xoa room + health check + fail-fast
    wLate = await createLabWorker(19184, {
      workerId: 1,
      adapter: 'redis',
      redisUrl: FAULT_REDIS_URL,
      connectTimeoutMs: 350,
      fallback: 'memory',
      forceCallAttach: true,
    });
    cLate = await connectClient(19184, { userId: 7, name: 'An' });
    let lateReceived = 0;
    cLate.on('lab:dm', () =&gt; lateReceived++);
    await wait(80);
    wLate.io.to('user:7').emit('lab:dm', { step: 1 });
    await wait(100);
    const beforeRedisUp = lateReceived;
    const healthDegraded = getAdapterHealth(wLate.io, wLate.adapterHandle);

    // Bat Redis len sau khi client da join room user:7
    faultRedis = await startTempRedis(FAULT_REDIS_PORT);
    await wait(550);
    wLate.io.to('user:7').emit('lab:dm', { step: 2 });
    await wait(120);
    const afterRedisUp = lateReceived - beforeRedisUp;
    const roomSizeAfter = wLate.io.of('/').adapter.rooms.get('user:7')?.size ?? 0;

    // Kiem che do fail-fast khi Redis chet o cong 19198
    const tmpSrv = http.createServer();
    const tmpIo = new Server(tmpSrv);
    let failFastRejected = false;
    try {
      await attachRedisAdapter(tmpIo, {
        adapter: 'redis',
        redisUrl: 'redis://127.0.0.1:19198',
        connectTimeoutMs: 250,
        fallback: 'fail-fast',
      });
    } catch {
      failFastRejected = true;
    } finally {
      await new Promise((r) =&gt; tmpIo.close(() =&gt; r()));
    }

    const ok4a =
      beforeRedisUp === 1 &amp;&amp;
      afterRedisUp === 1 &amp;&amp;
      roomSizeAfter === 1 &amp;&amp;
      healthDegraded.healthy === false &amp;&amp;
      healthDegraded.degraded === true &amp;&amp;
      healthDegraded.reason === 'fallback-in-memory' &amp;&amp;
      failFastRejected === true;
    console.log(
      &#96;  4a Chong gan muon &amp; fallback: before=&#36;{beforeRedisUp}/1 afterLateStart=&#36;{afterRedisUp}/1 roomSize=&#36;{roomSizeAfter} health=&#36;{healthDegraded.reason}(degraded=&#36;{healthDegraded.degraded}) failFast=&#36;{failFastRejected} -&gt; &#36;{ok4a ? 'OK' : 'FAIL'}&#96;,
    );

    cLate.close();
    cLate = null;
    await wLate.close();
    wLate = null;

    // 4b: Redis treo (CLIENT PAUSE 500 ALL) -&gt; 0 tin mat, chi tre
    w1 = await createLabWorker(19184, {
      workerId: 1,
      adapter: 'redis',
      redisUrl: FAULT_REDIS_URL,
      autoJoinRoom: 'lab:fault',
      forceCallAttach: true,
    });
    w2 = await createLabWorker(19185, {
      workerId: 2,
      adapter: 'redis',
      redisUrl: FAULT_REDIS_URL,
      autoJoinRoom: 'lab:fault',
      forceCallAttach: true,
    });
    await wait(250);
    cA = await connectClient(19184, { userId: 201, name: 'A' });
    cB = await connectClient(19185, { userId: 202, name: 'B' });
    await wait(120);

    const gotA = new Set();
    const gotB = new Set();
    cA.on('fault:msg', (k) =&gt; gotA.add(k));
    cB.on('fault:msg', (k) =&gt; gotB.add(k));

    admin = createClient({ url: FAULT_REDIS_URL });
    admin.on('error', () =&gt; {});
    await admin.connect();

    const PAUSE_TOTAL = 20;
    for (let k = 0; k &lt; PAUSE_TOTAL; k++) {
      if (k === 5) {
        admin.sendCommand(['CLIENT', 'PAUSE', '450', 'ALL']).catch(() =&gt; {});
      }
      w1.io.to('lab:fault').emit('fault:msg', k);
      await wait(35);
    }
    await wait(700);
    const ok4b = gotA.size === PAUSE_TOTAL &amp;&amp; gotB.size === PAUSE_TOTAL;
    console.log(
      &#96;  4b Redis CLIENT PAUSE 450ms: A(local)=&#36;{gotA.size}/&#36;{PAUSE_TOTAL} B(viaRedis)=&#36;{gotB.size}/&#36;{PAUSE_TOTAL} lost=&#36;{PAUSE_TOTAL - gotB.size} -&gt; &#36;{ok4b ? 'OK' : 'FAIL'}&#96;,
    );
    await admin.quit().catch(() =&gt; {});
    admin = null;

    // 4c: Redis restart nhanh -&gt; health phat hien mat ket noi, local van song, sau restart hoi phuc 10/10, 0 canh bao thieu error handler
    gotA.clear();
    gotB.clear();
    for (let k = 0; k &lt; 5; k++) {
      w1.io.to('lab:fault').emit('fault:msg', &#96;pre-&#36;{k}&#96;);
      await wait(20);
    }
    await wait(150);
    const preB = gotB.size;

    // Tat Redis 19186
    await faultRedis.close();
    faultRedis = null;
    await wait(220);
    const healthDuringDown = getAdapterHealth(w1.io, w1.adapterHandle);

    let localDuringDown = 0;
    gotA.clear();
    for (let k = 0; k &lt; 5; k++) {
      w1.io.to('lab:fault').emit('fault:msg', &#96;down-&#36;{k}&#96;);
      await wait(20);
    }
    await wait(100);
    localDuringDown = gotA.size;

    // Bat lai Redis tren dung cong 19186 va cho pub/sub noi lai
    faultRedis = await startTempRedis(FAULT_REDIS_PORT);
    const deadline = Date.now() + 3500;
    while (Date.now() &lt; deadline) {
      const h1 = getAdapterHealth(w1.io, w1.adapterHandle);
      const h2 = getAdapterHealth(w2.io, w2.adapterHandle);
      if (h1.healthy &amp;&amp; h2.healthy) break;
      await wait(60);
    }
    await wait(300);
    const healthAfterUp = getAdapterHealth(w1.io, w1.adapterHandle);

    gotB.clear();
    for (let k = 0; k &lt; 10; k++) {
      w1.io.to('lab:fault').emit('fault:msg', &#96;post-&#36;{k}&#96;);
      await wait(25);
    }
    await wait(250);
    const postB = gotB.size;

    const ok4c =
      preB === 5 &amp;&amp;
      localDuringDown === 5 &amp;&amp;
      healthDuringDown.healthy === false &amp;&amp;
      healthDuringDown.reason === 'redis-disconnected' &amp;&amp;
      healthAfterUp.healthy === true &amp;&amp;
      postB === 10 &amp;&amp;
      missingErrWarn === 0;
    console.log(
      &#96;  4c Redis restart: preB=&#36;{preB}/5 localDuringDown=&#36;{localDuringDown}/5 downHealth=&#36;{healthDuringDown.reason} upHealth=&#36;{healthAfterUp.reason} postB=&#36;{postB}/10 missingErrWarn=&#36;{missingErrWarn} -&gt; &#36;{ok4c ? 'OK' : 'FAIL'}&#96;,
    );

    const pass = ok4a &amp;&amp; ok4b &amp;&amp; ok4c;
    console.log(&#96;  =&gt; Ket qua Nhiem vu 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return pass;
  } finally {
    console.warn = origWarn;
    cLate?.close();
    cA?.close();
    cB?.close();
    if (admin?.isOpen) await admin.disconnect().catch(() =&gt; {});
    if (wLate) await wLate.close().catch(() =&gt; {});
    if (w1) await w1.close().catch(() =&gt; {});
    if (w2) await w2.close().catch(() =&gt; {});
    if (faultRedis) await faultRedis.close().catch(() =&gt; {});
  }
}

// ======================== NHIEM VU 5 (Bai 5.4: Graceful shutdown &amp; Per-worker metrics) ========================
async function runTask5() {
  console.log('&#92;n[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)');
  const child = fork(SELF_PATH, [], {
    env: {
      ...process.env,
      LAB5_SHUTDOWN_WORKER: '1',
      LAB5_PORT: '19187',
    },
  });

  const clients = [];
  try {
    await new Promise((resolve, reject) =&gt; {
      const t = setTimeout(() =&gt; reject(new Error('Shutdown worker start timeout')), 3000);
      child.once('message', (m) =&gt; {
        clearTimeout(t);
        if (m.cmd === 'ready') resolve();
      });
    });

    const reasons = new Map();
    for (let i = 0; i &lt; 6; i++) {
      const c = await connectClient(
        19187,
        { userId: 300 + i, name: &#96;S&#36;{i}&#96; },
        { reconnection: true, reconnectionDelay: 500, reconnectionDelayMax: 1000 },
      );
      c.on('disconnect', (r) =&gt; reasons.set(r, (reasons.get(r) ?? 0) + 1));
      clients.push(c);
    }

    // Moi client gui 2 event lab:ping de do metrics
    for (const c of clients) {
      await c.timeout(1000).emitWithAck('lab:ping');
      await c.timeout(1000).emitWithAck('lab:ping');
    }

    const metrics = await new Promise((resolve) =&gt; {
      const onMsg = (m) =&gt; {
        if (m.cmd === 'metrics') {
          child.off('message', onMsg);
          resolve(m.data);
        }
      };
      child.on('message', onMsg);
      child.send({ cmd: 'get-metrics' });
    });

    let pendingDone = false;
    child.on('message', (m) =&gt; {
      if (m.cmd === 'pending-done') pendingDone = Boolean(m.pendingDone);
    });

    // Kich hoat pending op 150ms roi gui SIGTERM, ep SIGKILL neu treo qua 2000ms
    child.send({ cmd: 'arm-pending' });
    const tSig = Date.now();
    const exitInfo = await new Promise((resolve) =&gt; {
      const killTimer = setTimeout(() =&gt; {
        if (child.exitCode === null) child.kill('SIGKILL');
      }, 2000);
      child.once('exit', (code, signal) =&gt; {
        clearTimeout(killTimer);
        resolve({ code, signal, elapsedMs: Date.now() - tSig });
      });
      child.kill('SIGTERM');
    });
    await wait(120);

    const transportCloseCount = reasons.get('transport close') ?? 0;
    const autoReconnecting = clients.filter((c) =&gt; c.active === true).length;
    const ok5a =
      exitInfo.code === 0 &amp;&amp;
      exitInfo.signal === null &amp;&amp;
      pendingDone === true &amp;&amp;
      transportCloseCount === 6 &amp;&amp;
      autoReconnecting === 6;
    console.log(
      &#96;  5a Graceful SIGTERM: exitCode=&#36;{exitInfo.code} signal=&#36;{exitInfo.signal} pendingOpDone=&#36;{pendingDone} transportClose=&#36;{transportCloseCount}/6 autoReconnecting=&#36;{autoReconnecting}/6 -&gt; &#36;{ok5a ? 'OK' : 'FAIL'}&#96;,
    );

    const balOk = computeClusterBalance([100, 100, 100]);
    const balRestart = computeClusterBalance([150, 0, 150]);
    const balSkew = computeClusterBalance([120, 40, 80]);
    const ok5b =
      metrics.socket_io_connected === 6 &amp;&amp;
      metrics.socket_io_events_in === 12 &amp;&amp;
      metrics.socket_io_events_out === 12 &amp;&amp;
      balOk.ratio === 1 &amp;&amp;
      balOk.imbalanced === false &amp;&amp;
      balRestart.ratio === Infinity &amp;&amp;
      balRestart.imbalanced === true &amp;&amp;
      balSkew.ratio === 3 &amp;&amp;
      balSkew.imbalanced === true;
    console.log(
      &#96;  5b Per-worker metrics &amp; balance: connected=&#36;{metrics.socket_io_connected} in=&#36;{metrics.socket_io_events_in} out=&#36;{metrics.socket_io_events_out} balance([100,100,100])=&#36;{balOk.ratio} balance([150,0,150])=&#36;{balRestart.ratio} balance([120,40,80])=&#36;{balSkew.ratio} -&gt; &#36;{ok5b ? 'OK' : 'FAIL'}&#96;,
    );

    const pass = ok5a &amp;&amp; ok5b;
    console.log(&#96;  =&gt; Ket qua Nhiem vu 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    return pass;
  } finally {
    clients.forEach((c) =&gt; c.close());
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ======================== NHIEM VU 6 (Bai 5.5: Trao adapter 1 dong &amp; chon dung adapter) ========================
async function runTask6(redisUrl) {
  console.log('&#92;n[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)');
  const logs = [];
  const runMode = async (opts) =&gt; {
    const srv = http.createServer();
    const io = new Server(srv);
    const h = await attachRedisAdapter(io, {
      ...opts,
      connectTimeoutMs: 300,
      logger: (entry) =&gt; logs.push(entry),
    });
    const out = { configured: h.configured, actual: h.actual, degraded: h.degraded };
    await new Promise((r) =&gt; io.close(() =&gt; r()));
    await h.close();
    return out;
  };

  const m1 = await runMode({ adapter: 'memory' });
  const m2 = await runMode({ adapter: 'redis', redisUrl });
  const m3 = await runMode({ adapter: 'redis', redisUrl: 'redis://127.0.0.1:19198', fallback: 'memory' });

  const ok6a =
    m1.configured === 'memory' &amp;&amp;
    m1.actual === 'Adapter' &amp;&amp;
    m1.degraded === false &amp;&amp;
    m2.configured === 'redis' &amp;&amp;
    m2.actual === 'RedisAdapter' &amp;&amp;
    m2.degraded === false &amp;&amp;
    m3.configured === 'redis' &amp;&amp;
    m3.actual === 'Adapter' &amp;&amp;
    m3.degraded === true;
  console.log(
    &#96;  6a Config swap log: memory=&#36;{m1.actual}(deg=&#36;{m1.degraded}) redisLive=&#36;{m2.actual}(deg=&#36;{m2.degraded}) redisDead=&#36;{m3.actual}(deg=&#36;{m3.degraded}) -&gt; &#36;{ok6a ? 'OK' : 'FAIL'}&#96;,
  );

  const r1 = recommendAdapter({ multiWorker: false, multiMachine: false, hasRedis: false, hasPostgres: true, modestTraffic: true });
  const r2 = recommendAdapter({ multiWorker: true, multiMachine: false, hasRedis: false, hasPostgres: true, modestTraffic: true });
  const r3 = recommendAdapter({ multiWorker: true, multiMachine: true, hasRedis: true, hasPostgres: true, modestTraffic: true });
  const r4 = recommendAdapter({
    multiWorker: true,
    multiMachine: true,
    hasRedis: false,
    hasPostgres: true,
    modestTraffic: true,
  });
  const r5 = recommendAdapter({
    multiWorker: true,
    multiMachine: true,
    hasRedis: false,
    hasPostgres: true,
    modestTraffic: true,
    maxPayloadBytes: 10000,
    hasAttachmentsTable: true,
  });
  const r6 = recommendAdapter({
    multiWorker: true,
    multiMachine: true,
    hasRedis: false,
    hasPostgres: true,
    modestTraffic: false,
  });

  const ok6b =
    r1.adapter === 'memory' &amp;&amp;
    r2.adapter === 'cluster' &amp;&amp;
    r3.adapter === 'redis' &amp;&amp;
    r4.adapter === 'postgres' &amp;&amp;
    r5.adapter === 'postgres' &amp;&amp;
    r6.adapter === 'redis';
  console.log(
    &#96;  6b Decision engine: single=&#36;{r1.adapter} oneBoxCluster=&#36;{r2.adapter} multiWithRedis=&#36;{r3.adapter} multiPgModest=&#36;{r4.adapter} multiPg10KBTable=&#36;{r5.adapter} multiPgHeavy=&#36;{r6.adapter} -&gt; &#36;{ok6b ? 'OK' : 'FAIL'}&#96;,
  );

  const pass = ok6a &amp;&amp; ok6b;
  console.log(&#96;  =&gt; Ket qua Nhiem vu 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ======================== DIEU PHOI CHINH ========================
const arg = process.argv[2] ?? 'all';
const valid = new Set(['diagnose', '3', '4', '5', '6', 'all']);
if (!valid.has(arg)) {
  console.error('Cach dung: node chay/io-lab-5/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|all&gt;');
  process.exit(2);
}

let mainRedis = null;
try {
  const needsMainRedis = arg === 'diagnose' || arg === 'all' || arg === '3' || arg === '6';
  if (needsMainRedis) {
    mainRedis = await startTempRedis(19180);
  }

  if (arg === 'diagnose') {
    console.log('=== CHAN DOAN SU CO LABFLOW LIVE DESK SPRINT 5 (MA KHOI DAU) ===');
  } else if (arg === 'all') {
    console.log('=== NGHIEM THU TOAN BO LAB CHUONG 5 ===');
  }

  const results = [];
  if (arg === 'diagnose' || arg === 'all' || arg === '3') results.push(await runTask3(mainRedis.url));
  if (arg === 'diagnose' || arg === 'all' || arg === '4') results.push(await runTask4());
  if (arg === 'diagnose' || arg === 'all' || arg === '5') results.push(await runTask5());
  if (arg === 'diagnose' || arg === 'all' || arg === '6') results.push(await runTask6(mainRedis.url));

  const passed = results.filter(Boolean).length;
  if (arg === 'diagnose' || arg === 'all') {
    console.log(&#96;&#92;n=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{results.length} nhiem vu PASS ===&#96;);
  }
  if (mainRedis) await mainRedis.close();
  process.exit(passed === results.length ? 0 : 1);
} catch (err) {
  console.error('LOI CHAY KIEM THU:', err instanceof Error ? err.message : err);
  if (mainRedis) await mainRedis.close().catch(() =&gt; {});
  process.exit(1);
}
EOF

npm install</code></pre>

<p><strong>Bước 1 — Kiểm tra thư mục khởi đầu:</strong> Luôn chạy <strong>mọi lệnh từ thư mục gốc <code>lab-io-5/</code></strong> (khối 📦 ở trên vừa tạo) để Node nạp đúng <code>node_modules/</code> và công cụ <code>cong-cu/redis-tam.mjs</code>. Bạn chỉ sửa <code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code> (Nhiệm vụ 3–6) — tuyệt đối không sửa <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
redis-server --version
npm install   # chạy một lần ở thư mục gốc nếu chưa có node_modules/
ls -la chay/io-lab-5/khoi-dau

# Cấu trúc thư mục khởi đầu (luôn chạy lệnh từ thư mục gốc):
# cong-cu/redis-tam.mjs            (công cụ bật/tắt Redis tạm — không sửa)
# chay/io-lab-5/khoi-dau/
# ├── kiem-thu.mjs                 (bộ kiểm thử &amp; chẩn đoán — cổng 19180-19187, không sửa)
# ├── do-cum-redis.mjs             (khung khởi đầu Nhiệm vụ 2 có TODO — SỬA Ở NHIỆM VỤ 2)
# └── cluster-gateway.mjs          (gateway cụm Sprint 5 bị hỏng có TODO — SỬA Ở NHIỆM VỤ 3-6)</code></pre>

<p><strong>Bước 2 — Đọc trọn tệp mã khởi đầu <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code>:</strong> Chú ý kỹ hàm <code>createLabWorker()</code> ở cuối tệp — có một đối tượng <code>let adapterHandle = { ... }</code> giả và nhánh <code>if (config.forceCallAttach)</code>. Cờ <code>forceCallAttach</code> chỉ tồn tại trong mã khởi đầu để Nhiệm vụ 4 gọi được <code>attachRedisAdapter()</code> lúc chạy <code>diagnose</code> ngay cả khi bạn chưa sửa Nhiệm vụ 3; sang Nhiệm vụ 3 bạn sẽ xoá nhánh đó và luôn gọi <code>await attachRedisAdapter(...)</code> trước <code>listen()</code>.</p>
<pre><code class="language-javascript">// cluster-gateway.mjs — Ma KHOI DAU bi hong cho LabFlow Live Desk (Sprint 5)
// Ban chi can sua cac khoi TODO trong tep nay de qua Nhiem vu 3, 4, 5 va 6.

import http from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export const DEFAULT_CONNECT_TIMEOUT_MS = 1200;
export const DEFAULT_REQUESTS_TIMEOUT_MS = 700;

// ============================================================================
// NHIEM VU 3, 4 &amp; 6 (Bai 5.1, 5.3, 5.5): Gan Redis adapter an toan, tranh gan muon
// ============================================================================
export async function attachRedisAdapter(io, opts = {}) {
  const {
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    logger = () =&gt; {},
  } = opts;

  const readyState = { pubReady: false, subReady: false, errorCount: 0 };

  if (adapter === 'memory') {
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'memory', actual, degraded: false });
    return {
      configured: 'memory',
      actual,
      degraded: false,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }

  // TODO (Nhiem vu 3, 4 &amp; 6):
  // Ma khoi dau chep dung 3 loi that da do o Bai 5.1 &amp; 5.3:
  // 1) Dung &#96;void (async () =&gt; ...)&#96; khong await -&gt; server mo cong truoc khi adapter gan xong,
  //    va neu Redis tat luc khoi dong roi len muon 400ms sau, adapter gan muon se XOA SACH room dang co!
  // 2) &#96;pub = base.duplicate()&#96;, &#96;sub = base.duplicate()&#96; KHONG co listener 'error' rieng -&gt;
  //    phat canh bao "missing 'error' handler on this Redis client" khi Redis ngat!
  // 3) Khong xu ly &#96;fallback: 'fail-fast'&#96; va luon bao &#96;degraded: false&#96; du thuc te dang chay 'Adapter'!
  //
  // Cach sua:
  // - Tao pubClient + subClient, gan listener 'error', 'ready', 'reconnecting', 'end' cho CA HAI.
  // - Dung co startupPhase / startupAborted + Promise.race voi connectTimeoutMs de cho ket noi
  //   TRUOC khi tra ve; neu het gio thi ngat bo pub/sub ngay de KHONG BAO GIO gan muon.
  // - Neu that bai: &#96;fallback === 'fail-fast'&#96; thi throw; &#96;fallback === 'memory'&#96; thi log
  //   &#96;{ msg: '[socket] adapter', configured: 'redis', actual, degraded: true, error }&#96; va tra ve degraded: true.
  // - Neu thanh cong: goi &#96;io.adapter(createAdapter(pubClient, subClient, { requestsTimeout }))&#96;
  //   va tra ve &#96;{ configured: 'redis', actual, degraded: false, pubClient, subClient, readyState, close }&#96;.
  let base = null;
  let pub = null;
  let sub = null;
  const handle = {
    configured: 'redis',
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState,
    close: async () =&gt; {
      for (const c of [pub, sub, base]) {
        if (!c) continue;
        try {
          if (c.isOpen) await c.disconnect();
        } catch {}
      }
    },
  };

  void (async () =&gt; {
    try {
      base = createClient({
        url: redisUrl,
        socket: { reconnectStrategy: (retries) =&gt; Math.min(retries * 40, 200) },
      });
      base.on('error', () =&gt; {
        readyState.errorCount++;
      });
      await base.connect();
      pub = base.duplicate();
      sub = base.duplicate();
      await Promise.all([pub.connect(), sub.connect()]);
      io.adapter(createAdapter(pub, sub, { requestsTimeout }));
      handle.pubClient = pub;
      handle.subClient = sub;
      handle.actual = io.of('/').adapter.constructor.name;
    } catch {}
  })();

  logger({ msg: '[socket] adapter', configured: 'redis', actual: handle.actual, degraded: false });
  return handle;
}

// ============================================================================
// NHIEM VU 4 (Bai 5.3): Tin hieu suc khoe adapter cho monitoring / /health
// ============================================================================
export function getAdapterHealth(io, adapterHandle) {
  // TODO (Nhiem vu 4):
  // Ma hong: luon tra ve healthy: true, degraded: false — Ops mu tit khi Redis chet hoac roi ve in-memory.
  // Cach sua:
  // - Doc nguon su that &#96;actual = io.of('/').adapter.constructor.name&#96;.
  // - Neu configured === 'memory': healthy: true, degraded: false, reason: 'single-instance-memory'.
  // - Neu configured === 'redis': kiem &#96;actual === 'RedisAdapter'&#96;, &#96;pubReady = Boolean(pubClient?.isReady)&#96;,
  //   &#96;subReady = Boolean(subClient?.isReady)&#96;.
  //   healthy = attached &amp;&amp; pubReady &amp;&amp; subReady; degraded = !healthy;
  //   reason = healthy ? 'ok' : (!attached ? 'fallback-in-memory' : 'redis-disconnected').
  return {
    configured: adapterHandle?.configured ?? 'memory',
    actual: io.of('/').adapter.constructor.name,
    healthy: true,
    degraded: false,
    pubReady: false,
    subReady: false,
    reason: 'ok',
  };
}

// ============================================================================
// NHIEM VU 3 (Bai 5.2): Bon method Adapter API noi that xuyen worker
// ============================================================================
export async function getClusterOnlineCount(io) {
  // TODO (Nhiem vu 3):
  // Ma hong: doc Map cuc bo &#96;io.of('/').sockets.size&#96; -&gt; trong cum 3 worker chi dem ~1/3!
  // Cach sua: dung &#96;await io.fetchSockets()&#96; va tra ve &#96;.length&#96;.
  return io.of('/').sockets.size;
}

export async function isUserOnlineCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong (giong loi that call.socket.ts:161): doc &#96;adapter.rooms.get('user:' + userId)&#96; cuc bo -&gt;
  // goi hut khi nguoi nhan nam o worker khac!
  // Cach sua: dung &#96;await io.in('user:' + userId).fetchSockets()&#96; va kiem &#96;.length &gt; 0&#96;.
  const localRoom = io.of('/').adapter.rooms.get(&#96;user:&#36;{userId}&#96;);
  return Boolean(localRoom &amp;&amp; localRoom.size &gt; 0);
}

export async function setUserRoleRoom(io, userId, room, join = true) {
  // TODO (Nhiem vu 3):
  // Ma hong: lap socket cuc bo -&gt; 2/3 tab cua user o worker khac khong duoc vao/roi room!
  // Cach sua: dung &#96;io.in('user:' + userId).socketsJoin(room)&#96; / &#96;.socketsLeave(room)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      if (join) s.join(room);
      else s.leave(room);
    }
  }
}

export async function forceLogoutUserCluster(io, userId) {
  // TODO (Nhiem vu 3):
  // Ma hong: chi ngat socket cuc bo -&gt; tab o worker 2 va 3 van song va nhan tin rieng sau lenh cam!
  // Cach sua: dung &#96;io.in('user:' + userId).disconnectSockets(true)&#96;.
  for (const s of io.of('/').sockets.values()) {
    if (s.data.userId === userId) {
      s.disconnect(true);
    }
  }
}

export async function collectClusterStats(io, localStats) {
  // TODO (Nhiem vu 3):
  // Ma hong:
  // 1) Goi serverSideEmitWithAck('worker:stats') nhung QUEN cong localStats (serverSideEmit chi hoi worker KHAC).
  // 2) Khi mot worker cham qua timeout, nuot loi va tra ve &#96;{ complete: true, totalSockets: 0 }&#96;!
  // Cach sua:
  // - Khi thanh cong: gop &#96;[localStats, ...remote]&#96;, sap xep theo workerId, tinh &#96;totalSockets&#96;,
  //   tra ve &#96;{ complete: true, respondingWorkers: workers.length, totalSockets, workers }&#96;.
  // - Khi catch (err): lay ket qua tung phan tu &#96;Array.isArray(err?.responses) ? err.responses : []&#96;,
  //   gop voi &#96;localStats&#96;, dat &#96;complete: false&#96; va giu &#96;error: err?.message ?? 'timeout'&#96;.
  try {
    const remote = await io.serverSideEmitWithAck('worker:stats');
    const workers = [...remote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return { complete: true, respondingWorkers: workers.length, totalSockets, workers };
  } catch {
    return { complete: true, respondingWorkers: 0, totalSockets: 0, workers: [] };
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 5.4): Per-worker metrics, balance ratio &amp; Graceful shutdown
// ============================================================================
export function createWorkerMetrics(io, workerId) {
  // TODO (Nhiem vu 5):
  // Ma hong: khong dem events_in, events_out va tra ve 0 cho connected.
  // Cach sua:
  // - Nghe &#96;io.on('connection', (socket) =&gt; socket.onAny(() =&gt; { eventsIn++; }))&#96;.
  // - trackEventOut(n = 1) cong vao eventsOut.
  // - snapshot() tra &#96;{ workerId, socket_io_connected: io.engine.clientsCount, socket_io_events_in: eventsIn, socket_io_events_out: eventsOut }&#96;.
  return {
    trackEventOut: () =&gt; {},
    snapshot: () =&gt; ({
      workerId,
      socket_io_connected: 0,
      socket_io_events_in: 0,
      socket_io_events_out: 0,
    }),
  };
}

export function computeClusterBalance(counts) {
  // TODO (Nhiem vu 5):
  // Ma hong: luon tra ratio: 1, imbalanced: false — khong phat hien worker moi deploy bi 0 ket noi (sticky lech).
  // Cach sua:
  // - Tinh min, max, total tu mang &#96;counts&#96;.
  // - ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2)).
  // - imbalanced = ratio &gt; 2.
  return { min: 0, max: 0, total: 0, ratio: 1, imbalanced: false };
}

export function installGracefulShutdown({
  io,
  httpServer,
  adapterHandle,
  pendingOps = [],
  timeoutMs = 2000,
  onExit = (code) =&gt; process.exit(code),
}) {
  // TODO (Nhiem vu 5):
  // Ma hong (chep dung loi that src/index.ts cua cuongthai.com o Bai 5.4):
  // Goi &#96;httpServer.close(...)&#96; ma KHONG goi &#96;io.close()&#96; -&gt; WebSocket dang mo khong tu dong,
  // tien trinh treo cho toi khi het han va bi SIGKILL!
  // Cach sua:
  // - Chan goi lap bang co &#96;shuttingDown&#96;.
  // - Buoc 1: goi &#96;await new Promise((resolve) =&gt; io.close(() =&gt; resolve()))&#96; TRUOC.
  // - Buoc 2: cho &#96;pendingOps&#96; voi &#96;Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)])&#96;.
  // - Buoc 3: dong &#96;adapterHandle?.close()&#96;.
  // - Buoc 4: goi &#96;onExit(0)&#96;.
  const handler = () =&gt; {
    httpServer.close(() =&gt; {
      onExit(0);
    });
  };
  process.on('SIGTERM', handler);
  return () =&gt; process.off('SIGTERM', handler);
}

// ============================================================================
// NHIEM VU 6 (Bai 5.5): Chon dung adapter theo 3 cau hoi quyet dinh
// ============================================================================
export function recommendAdapter(profile) {
  // TODO (Nhiem vu 6):
  // Ma hong: phan xa "luon chon redis" ngay ca voi 1 tien trinh hay 1 may node:cluster!
  // Cach sua (dung 3 cau hoi Bai 5.5 — KHONG them nhanh payload &gt; 8000 -&gt; redis):
  // 1) !multiWorker &amp;&amp; !multiMachine -&gt; 'memory' (single-process)
  // 2) multiWorker &amp;&amp; !multiMachine  -&gt; 'cluster' (single-machine-multi-worker, nho serialization: 'advanced')
  // 3) multiMachine &amp;&amp; hasRedis      -&gt; 'redis' (multi-machine-existing-redis)
  // 4) multiMachine &amp;&amp; !hasRedis &amp;&amp; modestTraffic &amp;&amp; hasPostgres -&gt; 'postgres'
  //    (luu y: payload &gt; 8000B van chay duoc tren Postgres khi da CREATE TABLE socket_io_attachments)
  // 5) Con lai (nhieu may, khong Redis, tai cao hoac khong co Postgres) -&gt; 'redis'
  void profile;
  return {
    adapter: 'redis',
    reason: 'always-redis',
    notes: [],
  };
}

// ============================================================================
// HAM DUNG WORKER CHO LABFLOW LIVE DESK (dung boi bo kiem thu)
// ============================================================================
export async function createLabWorker(port, config = {}) {
  const {
    workerId = 1,
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    autoJoinRoom = null,
    statsDelayMs = 0,
    enableGracefulShutdown = false,
    pendingOps = [],
    logger = () =&gt; {},
  } = config;

  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const metrics = createWorkerMetrics(io, workerId);

  // TODO (Nhiem vu 3):
  // Ma hong: khi &#96;config.wireAdapter !== false&#96;, code khoi dau QUEN goi &#96;await attachRedisAdapter(io, ...)&#96;
  // neu &#96;adapter === 'redis'&#96; -&gt; 3 worker chay in-memory rieng re, broadcast chi toi 1/3 nguoi dung!
  // Cach sua: goi &#96;const adapterHandle = await attachRedisAdapter(io, { adapter, redisUrl, connectTimeoutMs, requestsTimeout, fallback, logger })&#96;
  // TRUOC khi &#96;httpServer.listen(port)&#96;.
  let adapterHandle = {
    configured: adapter,
    actual: io.of('/').adapter.constructor.name,
    degraded: false,
    pubClient: null,
    subClient: null,
    readyState: { pubReady: false, subReady: false, errorCount: 0 },
    close: async () =&gt; {},
  };
  if (config.forceCallAttach) {
    adapterHandle = await attachRedisAdapter(io, {
      adapter,
      redisUrl,
      connectTimeoutMs,
      requestsTimeout,
      fallback,
      logger,
    });
  }

  io.use((socket, next) =&gt; {
    socket.data.userId = Number(socket.handshake.auth?.userId ?? 0);
    socket.data.name = String(socket.handshake.auth?.name ?? 'anon');
    socket.data.workerId = workerId;
    next();
  });

  io.on('connection', (socket) =&gt; {
    if (socket.data.userId) {
      socket.join(&#96;user:&#36;{socket.data.userId}&#96;);
    }
    if (autoJoinRoom) {
      socket.join(autoJoinRoom);
    }
    socket.on('lab:ping', (cb) =&gt; {
      metrics.trackEventOut(1);
      if (typeof cb === 'function') cb('pong');
    });
  });

  io.on('worker:stats', (cb) =&gt; {
    const reply = () =&gt; {
      cb({ workerId, connected: io.of('/').sockets.size });
    };
    if (statsDelayMs &gt; 0) setTimeout(reply, statsDelayMs);
    else reply();
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  let removeShutdown = () =&gt; {};
  if (enableGracefulShutdown) {
    removeShutdown = installGracefulShutdown({
      io,
      httpServer,
      adapterHandle,
      pendingOps,
    });
  }

  return {
    io,
    httpServer,
    adapterHandle,
    metrics,
    close: async () =&gt; {
      removeShutdown();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      await adapterHandle.close();
    },
  };
}</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán toàn bộ năm sự cố cụm Sprint 5 trước khi sửa mã</h4>
<p><strong>Vì sao làm bước này:</strong> Lỗi cụm ngoài đời thật hiếm khi ném exception ồn ào — chúng hỏng âm thầm trên 2/3 người dùng. Giống kỹ sư trực sự cố đọc log staging trước khi mở IDE, bạn cần tái hiện đủ các triệu chứng của <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">5.5</a> rồi mới sửa.</p>
<p><strong>Việc phải làm:</strong> Chạy bộ chẩn đoán trên mã khởi đầu chưa chỉnh sửa:</p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (mã khởi đầu nguyên bản):</strong></p>
<div class="out">=== CHAN DOAN SU CO LABFLOW LIVE DESK SPRINT 5 (MA KHOI DAU) ===

[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)
  3a Broadcast W2-&gt;lab:A201: adapter=Adapter localRoom=2 received=2/6 -&gt; FAIL
  3b fetchSockets &amp; RemoteSocket: local=2 cluster=2 peerW2Online=false remote.on=none dataMutated=null -&gt; FAIL
  3c socketsJoin/Leave (3 tab): afterJoin=0/3 afterLeave=0/3 -&gt; FAIL
  3d disconnectSockets(true): disconnected=1/3 serverReason=1/3 activeFalse=1/3 reconnects=0 leakedMsgs=1 -&gt; FAIL
this adapter does not support the serverSideEmit() functionality
this adapter does not support the serverSideEmit() functionality
  3e serverSideEmitWithAck: healthy(complete=false, workers=0, total=0) slowW3(complete=false, partialWorkers=0) -&gt; FAIL
  =&gt; Ket qua Nhiem vu 3: FAIL

[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)
  4a Chong gan muon &amp; fallback: before=1/1 afterLateStart=0/1 roomSize=0 health=ok(degraded=false) failFast=false -&gt; FAIL
  4b Redis CLIENT PAUSE 450ms: A(local)=20/20 B(viaRedis)=20/20 lost=0 -&gt; OK
  4c Redis restart: preB=5/5 localDuringDown=5/5 downHealth=ok upHealth=ok postB=10/10 missingErrWarn=28 -&gt; FAIL
  =&gt; Ket qua Nhiem vu 4: FAIL

[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)
  5a Graceful SIGTERM: exitCode=null signal=SIGKILL pendingOpDone=true transportClose=6/6 autoReconnecting=6/6 -&gt; FAIL
  5b Per-worker metrics &amp; balance: connected=0 in=0 out=0 balance([100,100,100])=1 balance([150,0,150])=1 balance([120,40,80])=1 -&gt; FAIL
  =&gt; Ket qua Nhiem vu 5: FAIL

[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)
  6a Config swap log: memory=Adapter(deg=false) redisLive=Adapter(deg=false) redisDead=Adapter(deg=false) -&gt; FAIL
  6b Decision engine: single=redis oneBoxCluster=redis multiWithRedis=redis multiPgModest=redis multiPg10KBTable=redis multiPgHeavy=redis -&gt; FAIL
  =&gt; Ket qua Nhiem vu 6: FAIL

=== TONG KET NGHIEM THU: 0/4 nhiem vu PASS ===</div>
<p><em>Lưu ý:</em> Ở dòng <code>4c</code>, số lần <code>missingErrWarn</code> (28 trên máy soạn) sẽ dao động nhẹ tuỳ tốc độ CPU trong khoảng 220 ms Redis tắt; điểm cốt lõi là mã khởi đầu luôn <code>&gt; 0</code> còn sau khi vá phải bằng đúng <code>0</code>.</p>
<p>Trước khi sửa dòng mã nào, hãy điền <strong>bảng nguyên nhân 5 dòng</strong> sau vào sổ tay của bạn:</p>
<table>
<thead><tr><th>Sự cố / Triệu chứng trong log</th><th>Nguyên nhân gốc (bạn tự điền)</th><th>Bài Chương 5 liên quan (bạn tự điền)</th></tr></thead>
<tbody>
<tr><td>1. <code>3a</code>: <code>adapter=Adapter</code>, <code>received=2/6</code></td><td><em>…bạn chẩn đoán…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>2. <code>3b–3e</code>: <code>cluster=2</code>, <code>peerW2Online=false</code>, <code>afterJoin=0/3</code>, <code>leakedMsgs=1</code>, lỗi <code>serverSideEmit</code></td><td><em>…bạn chẩn đoán…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>3. <code>4a/4c</code>: <code>afterLateStart=0/1</code>, <code>roomSize=0</code>, <code>missingErrWarn=28</code>, <code>downHealth=ok</code></td><td><em>…bạn chẩn đoán…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>4. <code>5a/5b</code>: <code>signal=SIGKILL</code>, <code>connected=0 in=0 out=0</code>, tỉ lệ cân bằng đều bằng <code>1</code></td><td><em>…bạn chẩn đoán…</em></td><td><em>…5.x…</em></td></tr>
<tr><td>5. <code>6a/6b</code>: <code>redisDead=Adapter(deg=false)</code>, mọi kịch bản đều trả <code>redis</code></td><td><em>…bạn chẩn đoán…</em></td><td><em>…5.x…</em></td></tr>
</tbody>
</table>
<p>Sau đó tự trả lời <strong>ba câu hỏi chẩn đoán</strong> sau (đáp án mẫu cho cả bảng 5 dòng lẫn 3 câu hỏi nằm trong mục Lời giải tham khảo):</p>
<ol>
<li>Vì sao mục <code>3a</code> chỉ gửi tới <code>2/6</code> sinh viên mà <strong>không hề báo lỗi</strong>, còn mục <code>3e</code> lại in dòng <code>this adapter does not support the serverSideEmit() functionality</code>?</li>
<li>Ở mục <code>4a</code>, client <code>user:7</code> vừa nhận ngon lành tin số 1 (<code>before=1/1</code>), vẫn đang kết nối, nhưng ngay sau khi Redis bật lên 400 ms sau thì tin số 2 rớt trắng (<code>afterLateStart=0/1</code>, <code>roomSize=0</code>). Thứ gì đã xoá bảng <code>adapter.rooms</code>?</li>
<li>Ở mục <code>5a</code>, vì sao tiến trình worker bị bắn <code>SIGKILL</code> sau 2 giây thay vì thoát sạch với mã <code>0</code> dù đã gọi <code>httpServer.close()</code>?</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy ra <code>0/4 nhiem vu PASS</code> trên mã khởi đầu, điền đủ 5 dòng bảng nguyên nhân và trả lời xong 3 câu chẩn đoán (đối chiếu với đáp án mẫu trong Lời giải tham khảo sau khi làm xong).</p>

<h4>Nhiệm vụ 2 — Hoàn thiện script đo cụm 3 worker, soi kênh pub/sub thật và đo độ trễ (<code>do-cum-redis.mjs</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi sửa gateway, bạn cần tận mắt nhìn cơ chế bên trong của Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Bài 5.1</a>): vì sao <code>rooms.get('lab:A201').size</code> trên Worker 2 vẫn là <code>2</code> ngay cả khi <em>đã gắn</em> Redis adapter trong khi <code>fetchSockets()</code> lên <code>6</code>, kênh Redis thay đổi ra sao giữa 1 room / global / 2 room, vì sao payload là MessagePack nhị phân gọn hơn JSON, và pub/sub thêm bao nhiêu mili giây.</p>
<p><strong>Khung khởi đầu có sẵn (<code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code>):</strong> Phần IPC giữa tiến trình cha và 3 worker con cùng cách bật/tắt Redis tạm bằng <code>batRedisTam(19188)</code> và <code>await r.tat()</code> trong <code>try / finally</code> đã được dựng sẵn. Bạn chỉ cần điền bốn khối <code>TODO</code> theo hai chặng nhỏ (<strong>2a</strong> rồi <strong>2b</strong>):</p>
<pre><code class="language-javascript">// do-cum-redis.mjs — Khung khoi dau Nhiem vu 2 (Bai 5.1): Do cum 3 worker, kenh pub/sub va do tre Redis adapter
// Chay tu thu muc goc: node chay/io-lab-5/khoi-dau/do-cum-redis.mjs
// Cong su dung: 19188 (Redis tam), 19189-19191 (3 tien trinh worker) — thuoc dai 19150-19199

import { fork, spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const REDIS_PORT = 19188;
const BASE_WORKER_PORT = 19188; // worker 1 -&gt; 19189, worker 2 -&gt; 19190, worker 3 -&gt; 19191
const ROOM = 'lab:A201';
const STUDENTS = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (fork) ========================
if (process.argv[2] === 'worker') {
  const workerId = Number(process.argv[3]);
  const mode = process.argv[4];
  const redisUrl = process.argv[5];
  const port = BASE_WORKER_PORT + workerId;

  const opts = {};
  let pub = null;
  let sub = null;
  if (mode === 'redis') {
    // TODO (Nhiem vu 2a — Chang B):
    // Tao 2 ket noi Redis rieng (pub + sub = pub.duplicate()), gan listener 'error' cho ca hai,
    // await Promise.all([pub.connect(), sub.connect()]), roi gan opts.adapter = createAdapter(pub, sub).
    void redisUrl;
    void createAdapter;
    void createClient;
  }

  const io = new Server(port, opts);
  io.on('connection', (socket) =&gt; {
    socket.join(ROOM);
    socket.on('bench:send', (seq) =&gt; {
      io.to(ROOM).emit('bench:msg', seq);
    });
  });

  process.on('message', async (msg) =&gt; {
    if (msg.cmd === 'broadcast') {
      io.to(ROOM).emit('lab:notice', { fromWorker: workerId, text: 'Mo phong A201' });
      const all = await io.in(ROOM).fetchSockets();
      process.send({
        cmd: 'broadcast:done',
        adapter: io.of('/').adapter.constructor.name,
        localSize: io.of('/').adapter.rooms.get(ROOM)?.size ?? 0,
        clusterSize: all.length,
      });
    } else if (msg.cmd === 'emit-single') {
      io.to(ROOM).emit('lab:notice', { id: 1, text: 'Thong bao phong A201' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-global') {
      io.emit('lab:system', { id: 2, text: 'Bao tri he thong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-multi') {
      io.to([ROOM, 'lab:B102']).emit('lab:notice', { id: 3, text: 'Hai phong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'shutdown') {
      await new Promise((r) =&gt; io.close(() =&gt; r()));
      if (pub?.isOpen) await pub.quit().catch(() =&gt; {});
      if (sub?.isOpen) await sub.quit().catch(() =&gt; {});
      process.exit(0);
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO TIEN TRINH CHA ========================
const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-cum-redis.mjs qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

// Goi batRedisTam(port) tu cong-cu/redis-tam.mjs va LUON goi r.tat() trong finally!
async function startTempRedis(port) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok &amp;&amp; ok !== 'ECONNREFUSED') {
        p.kill();
        throw new Error(&#96;Ket noi 127.0.0.1 bi chan (&#36;{ok}).&#96;);
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

async function spawnWorkers(mode, redisUrl) {
  const workers = [1, 2, 3].map((id) =&gt; fork(SELF_PATH, ['worker', String(id), mode, redisUrl]));
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          const onMsg = (m) =&gt; {
            if (m.cmd === 'ready') {
              w.off('message', onMsg);
              resolve();
            }
          };
          w.on('message', onMsg);
        }),
    ),
  );
  return workers;
}

async function stopWorkers(workers) {
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.exitCode !== null) return resolve();
          const t = setTimeout(() =&gt; {
            w.kill('SIGKILL');
            resolve();
          }, 1500);
          w.once('exit', () =&gt; {
            clearTimeout(t);
            resolve();
          });
          try {
            w.send({ cmd: 'shutdown' });
          } catch {
            w.kill('SIGKILL');
          }
        }),
    ),
  );
}

function askWorker(worker, cmd, expectedDone) {
  return new Promise((resolve) =&gt; {
    const onMsg = (m) =&gt; {
      if (m.cmd === expectedDone) {
        worker.off('message', onMsg);
        resolve(m);
      }
    };
    worker.on('message', onMsg);
    worker.send({ cmd });
  });
}

let redisSrv = null;
try {
  redisSrv = await startTempRedis(REDIS_PORT);
  console.log('=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===');

  for (const mode of ['memory', 'redis']) {
    const workers = await spawnWorkers(mode, redisSrv.url);
    const received = new Set();

    // TODO (Nhiem vu 2a — Chang A &amp; B):
    // 1) Noi 6 sinh vien (STUDENTS) chia vong tron vao 3 worker: workerId = (i % 3) + 1, cong BASE_WORKER_PORT + workerId
    //    (transports: ['websocket'], forceNew: true, reconnection: false). Nghe 'lab:notice' -&gt; received.add(name).
    // 2) Cho ca 6 client 'connect', doi 200ms, roi goi &#96;await askWorker(workers[1], 'broadcast', 'broadcast:done')&#96; va doi 250ms.
    // 3) In dung 4 dong ket qua theo mau trong de bai (ten che do, adapter/localSize/clusterSize, tung sinh vien OK/MISS, tong x/6).
    const clients = [];
    void clientIo;
    void received;
    void askWorker;

    if (mode === 'redis') {
      // TODO (Nhiem vu 2b — Chang C: Soi kenh Redis pub/sub that):
      // 1) Mo inspectClient + subClient = inspectClient.duplicate(), await connect().
      // 2) Goi &#96;PUBSUB NUMSUB socket.io-request#/#&#96; va in so worker dang nghe (phai = 3).
      // 3) Goi &#96;subClient.pSubscribe('socket.io#*', cb, true)&#96; (tham so thu 3 = true de nhan Buffer tho do byte).
      // 4) Lan luot gui 'emit-single', 'emit-global', 'emit-multi' cho workers[0], in channel &amp; msgpackBytes,
      //    roi so msgpackBytes cua single-room voi JSON tuong duong (127B).
      // 5) pUnsubscribe va quit() ca hai client.

      // TODO (Nhiem vu 2b — Chang D: Do do tre 200 luot broadcast):
      // 1) Lay sender = clients[0] (An o W1), localPeer = clients[3] (Dung o W1), remotePeer = clients[1] (Binh o W2).
      // 2) Lap 200 luot: do performance.now() truoc khi sender.emit('bench:send', i), doi ca localPeer va remotePeer nhan 'bench:msg'.
      // 3) Sap xep mang do tre, lay p50 local vs remote, in dung 3 dong theo mau trong de bai.
    }

    clients.forEach(({ socket }) =&gt; socket.close());
    await stopWorkers(workers);
    await wait(150);
  }

  console.log('&#92;n=== KET THUC DO CUM (PASS) ===');
} finally {
  if (redisSrv) await redisSrv.close();
}
process.exit(0);</code></pre>
<p><strong>Việc phải làm — Nhiệm vụ 2a (Chặng A–B: so sánh broadcast không adapter vs có Redis adapter):</strong></p>
<ol>
<li><strong>Gắn Redis adapter ở worker con (Chặng B):</strong> Trong nhánh <code>mode === 'redis'</code>, tạo hai kết nối Redis tách biệt (<code>pub</code> và <code>sub = pub.duplicate()</code>), gắn listener <code>'error'</code> lên cả hai, chờ cả hai kết nối xong rồi gán <code>opts.adapter = createAdapter(pub, sub)</code> trước khi dựng <code>new Server(port, opts)</code>.</li>
<li><strong>Vòng so sánh ở tiến trình cha (Chặng A &amp; B):</strong> Nối 6 sinh viên (<code>STUDENTS</code>) chia vòng tròn vào 3 worker ở cổng <code>19189–19191</code> (<code>workerId = (i % 3) + 1</code>), chờ cả 6 <code>connect</code> rồi đợi 200 ms, nhờ Worker 2 (<code>workers[1]</code>) phát <code>'broadcast'</code>, đợi 250 ms, và in đúng 4 dòng kết quả theo thứ tự và định dạng trong output mong đợi bên dưới (dòng tiêu đề chế độ, dòng <code>adapter / local / fetchSockets</code>, dòng từng sinh viên <code>OK/MISS</code>, dòng tổng <code>x/6</code>).</li>
</ol>
<p><strong>Việc phải làm — Nhiệm vụ 2b (Chặng C–D: soi kênh Redis pub/sub thật và đo độ trễ 200 lượt):</strong></p>
<ol>
<li><strong>Chặng C (Soi kênh thật bên trong <code>if (mode === 'redis')</code>):</strong> Mở cặp <code>inspectClient</code> và <code>subClient = inspectClient.duplicate()</code>. Kiểm tra số worker đang lắng nghe trên kênh <code>socket.io-request#/#</code> (phải bằng <code>3</code>), đăng ký lắng nghe mẫu kênh <code>socket.io#*</code> ở chế độ nhận <code>Buffer</code> thô (để đo chính xác số byte MessagePack), lần lượt phát 3 kiểu từ Worker 1 (<code>workers[0]</code>): 1 room (<code>'emit-single'</code>), toàn cục (<code>'emit-global'</code>), và 2 room (<code>'emit-multi'</code>), in tên kênh và <code>msgpackBytes</code>, so gói 1 room với chuỗi JSON tương đương (<code>127B</code>), rồi huỷ đăng ký và đóng cả hai client.</li>
<li><strong>Chặng D (Đo độ trễ 200 lượt):</strong> Cho <code>An</code> (<code>clients[0]</code> ở W1) gửi 200 lượt <code>bench:send</code> nối tiếp, đo trên cùng một đồng hồ tiến trình (<code>performance.now()</code>) thời điểm bạn cùng worker (<code>Dung</code>, <code>clients[3]</code> ở W1) và bạn khác worker (<code>Binh</code>, <code>clients[1]</code> ở W2) nhận <code>bench:msg</code>, sắp xếp lấy trung vị <code>p50</code> và in đúng 3 dòng theo mẫu.</li>
</ol>
<p><strong>Chạy và tự chấm bằng lệnh <code>diff</code>:</strong> Vì hai dòng <code>p50=</code> dao động nhẹ theo CPU từng máy, bạn lọc bỏ hai dòng <code>p50=</code> rồi so từng ký tự phần còn lại với <code>chay/io-lab-5/giai/task2-do-cum.txt</code>:</p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/do-cum-redis.mjs | grep -v 'p50=' &gt; /tmp/task2-me.txt
grep -v 'p50=' chay/io-lab-5/giai/task2-do-cum.txt &gt; /tmp/task2-ref.txt
diff -u /tmp/task2-ref.txt /tmp/task2-me.txt</code></pre>
<p><strong>Output mong đợi (đo trên máy soạn — hai con số <code>p50=</code> ở máy bạn sẽ khác đôi chút, còn 19 dòng không rỗng còn lại phải khớp nguyên văn):</strong></p>
<div class="out">=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===

-- KHONG adapter (in-memory) | Worker 2 goi io.to('lab:A201').emit(...) --
  adapter = Adapter | local rooms.get('lab:A201').size = 2 | fetchSockets() = 2
  An(W1):MISS  Binh(W2):OK  Chi(W3):MISS  Dung(W1):MISS  Ha(W2):OK  Khoa(W3):MISS
  =&gt; ket qua: 2/6 sinh vien nhan duoc

-- CO Redis adapter | Worker 2 goi io.to('lab:A201').emit(...) --
  adapter = RedisAdapter | local rooms.get('lab:A201').size = 2 | fetchSockets() = 6
  An(W1):OK  Binh(W2):OK  Chi(W3):OK  Dung(W1):OK  Ha(W2):OK  Khoa(W3):OK
  =&gt; ket qua: 6/6 sinh vien nhan duoc

-- Soi kenh Redis pub/sub that (PSUBSCRIBE socket.io#*) --
  PUBSUB NUMSUB socket.io-request#/# = 3 (dung 3 worker dang nghe)
  1 room  (io.to("lab:A201").emit)               -&gt; channel=socket.io#/#lab:A201# | msgpackBytes=101
  global  (io.emit)                              -&gt; channel=socket.io#/# | msgpackBytes=88
  2 rooms (io.to(["lab:A201","lab:B102"]).emit)  -&gt; channel=socket.io#/# | msgpackBytes=99
  So sanh kich thuoc 1 goi single-room: msgpack=101B &lt; jsonTuongDuong=127B

-- Do do tre 200 luot broadcast (cung 1 dong ho) --
  cung Worker 1 (local)  : nhan 200/200 | p50=0.19 ms
  sang Worker 2 (Redis)  : nhan 200/200 | p50=0.30 ms (them ~0.11 ms qua Redis pub/sub)

=== KET THUC DO CUM (PASS) ===</div>
<p><strong>Đạt khi:</strong> Script thoát mã <code>0</code>, lệnh <code>diff -u</code> ở trên không in dòng sai khác nào (mã thoát <code>0</code> — xác nhận <code>2/6</code> vs <code>6/6</code>, bảng room cục bộ vẫn <code>2</code> trong khi <code>fetchSockets() = 6</code>, <code>PUBSUB NUMSUB = 3</code>, đúng hai kênh <code>socket.io#/#lab:A201#</code> và <code>socket.io#/#</code>, cùng <code>msgpack=101B &lt; jsonTuongDuong=127B</code>), và cả hai dòng <code>p50=</code> đều ghi <code>nhan 200/200</code>.</p>

<h4>Nhiệm vụ 3 — Gắn Redis adapter trước khi mở cổng và sửa bốn thao tác toàn cụm</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Bài 5.1</a> và <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">Bài 5.2</a> chỉ ra cái bẫy lớn nhất khi chạy đa worker: các hàm cục bộ không bao giờ báo lỗi — chúng chỉ âm thầm làm việc trên 1/N người dùng. Đặc biệt với bảo mật (cấm tài khoản hoặc đăng xuất mọi nơi), chỉ ngắt socket ở worker hiện tại sẽ để kẻ chiếm tài khoản tiếp tục nhận tin nhắn riêng trên các worker còn lại dù token trong CSDL đã bị xoá.</p>
<p><strong>Việc phải làm:</strong> Sửa tệp <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code> để đạt đúng các hành vi xuyên cụm sau (nếu cần tên hàm Socket.IO cụ thể, mở Gợi ý 2):</p>
<ol>
<li><strong>Luôn gắn adapter trước khi mở cổng:</strong> Trong <code>createLabWorker()</code>, hãy <strong>xoá</strong> đối tượng <code>let adapterHandle = { ... }</code> giả và nhánh <code>if (config.forceCallAttach) { ... }</code>, thay bằng đúng một lời gọi <code>const adapterHandle = await attachRedisAdapter(io, { adapter, redisUrl, connectTimeoutMs, requestsTimeout, fallback, logger });</code> đặt ngay <strong>trước</strong> <code>httpServer.listen(port, '127.0.0.1', resolve)</code>.</li>
<li><strong>Chờ kết nối xong trước khi trả về:</strong> Trong <code>attachRedisAdapter()</code>, bỏ khối <code>void (async () =&gt; ...)()</code> chạy ngầm; kết nối đủ hai client Redis riêng (có listener <code>'error'</code> ở cả hai) và gắn Redis adapter xong xuôi trước khi hàm trả về.</li>
<li><strong><code>getClusterOnlineCount(io)</code>:</strong> Đếm đủ toàn bộ 6 sinh viên đang nối trên cả 3 worker, không chỉ 2 người nằm ở worker hiện tại.</li>
<li><strong><code>isUserOnlineCluster(io, userId)</code>:</strong> Trả về đúng trạng thái online của một user ngay cả khi socket của họ nằm ở worker khác (vá lỗi <code>call.socket.ts:161</code>). Lưu ý bộ kiểm thử cũng kiểm chứng bản chất <code>RemoteSocket</code>: tay cầm ở xa không có hàm đăng ký sự kiện (<code>remote.on === undefined</code>) và sửa <code>remote.data</code> không làm đổi dữ liệu trên worker sở hữu vì <code>data</code> chỉ là bản chụp (snapshot).</li>
<li><strong><code>setUserRoleRoom(io, userId, room, join)</code>:</strong> Đưa cả 3 tab của user 42 (nằm rải ở Worker 1, 2 và 3) vào hoặc rời khỏi <code>room</code> chỉ bằng một thao tác xuyên cụm.</li>
<li><strong><code>forceLogoutUserCluster(io, userId)</code>:</strong> Ngắt lập tức cả 3 tab của user 42 trên mọi worker để phía client nhận lý do <code>"io server disconnect"</code>, ngừng tự nối lại (<code>active === false</code>), và không còn <code>1</code> tin nhắn riêng nào lọt qua sau lệnh cấm.</li>
<li><strong><code>collectClusterStats(io, localStats)</code>:</strong> Gom số kết nối từ mọi worker trong cụm — <em>bao gồm cả chính worker đang gọi</em> — sắp theo <code>workerId</code>, trả <code>{ complete: true, respondingWorkers, totalSockets, workers }</code> khi cụm khoẻ. Khi một worker phản hồi quá giờ timeout, không được nuốt lỗi thành kết quả đủ hay số 0: hãy giữ lại các phản hồi đã kịp về gộp với <code>localStats</code> và đặt cờ <code>complete: false</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)
  3a Broadcast W2-&gt;lab:A201: adapter=RedisAdapter localRoom=2 received=6/6 -&gt; OK
  3b fetchSockets &amp; RemoteSocket: local=2 cluster=6 peerW2Online=true remote.on=undefined dataMutated=false -&gt; OK
  3c socketsJoin/Leave (3 tab): afterJoin=3/3 afterLeave=0/3 -&gt; OK
  3d disconnectSockets(true): disconnected=3/3 serverReason=3/3 activeFalse=3/3 reconnects=0 leakedMsgs=0 -&gt; OK
  3e serverSideEmitWithAck: healthy(complete=true, workers=3, total=6) slowW3(complete=false, partialWorkers=2) -&gt; OK
  =&gt; Ket qua Nhiem vu 3: PASS</div>
<p><strong>Đạt khi:</strong> Cả năm dòng <code>3a–3e</code> đều <code>OK</code> và Nhiệm vụ 3 in <code>=&gt; Ket qua Nhiem vu 3: PASS</code>.</p>

<h4>Nhiệm vụ 4 — Chống ba chế độ lỗi Redis, diệt bẫy gắn muộn xoá room và tạo tín hiệu sức khoẻ</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">Bài 5.3</a> đo được ba sự thật dễ làm sập production trên Redis thật: (1) gắn <code>io.adapter(...)</code> <em>muộn</em> sau khi client đã vào room sẽ tráo một adapter trống mới tinh, xoá sạch thành viên room dù client vẫn báo đang nối; (2) <code>CLIENT PAUSE</code> làm trễ tin chứ không rớt, còn restart Redis làm đứt kết nối TCP, rớt tin trong lúc tắt và phát lỗi trên client; (3) bỏ quên listener <code>'error'</code> trên <code>pub</code>/<code>sub</code> gây bão cảnh báo hoặc sập Node, còn thiếu health check làm Ops mù tịt khi cụm rơi về in-memory.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>attachRedisAdapter()</code> và viết <code>getAdapterHealth()</code> trong <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code>:</p>
<ol>
<li><strong>Chặn thời gian kết nối khởi động &amp; cấm gắn muộn:</strong> Trong pha khởi động, áp trần <code>connectTimeoutMs</code> và giới hạn số lần thử lại để nếu Redis tắt lúc khởi động thì ngắt bỏ dứt điểm cả hai client Redis trong khối <code>catch</code> — tuyệt đối không để chúng âm thầm nối lại rồi gắn adapter muộn sau khi có socket vào room. Khi khởi động thất bại, ném lỗi ra ngoài nếu <code>fallback === 'fail-fast'</code>, hoặc ghi log và trả handle suy giảm (<code>degraded: true</code>) chạy in-memory nếu <code>fallback === 'memory'</code>.</li>
<li><strong>Tự hồi phục khi Redis restart giữa chừng:</strong> Sau khi pha khởi động đã thành công, cho phép kết nối lại nhanh để nếu Redis bị restart giữa lúc chạy thật thì cả <code>pubClient</code> lẫn <code>subClient</code> tự nối lại và khôi phục broadcast xuyên worker.</li>
<li><strong>Triệt tiêu bão cảnh báo thiếu error handler:</strong> Gắn đủ listener theo dõi lỗi và trạng thái kết nối lên <strong>cả</strong> <code>pubClient</code> và <code>subClient</code> để cú restart Redis không phát ra bất kỳ cảnh báo <code>missing 'error' handler</code> nào (<code>missingErrWarn=0</code>).</li>
<li><strong>Xuất sức khoẻ thật qua <code>getAdapterHealth(io, adapterHandle)</code>:</strong> Kiểm tra lớp adapter thực tế đang chạy trên <code>io</code> kết hợp với chế độ cấu hình và trạng thái sẵn sàng của cả hai client Redis. Trả về <code>{ configured, actual, healthy, degraded, pubReady, subReady, reason }</code> phân biệt đủ bốn trạng thái: chạy đơn in-memory (<code>'single-instance-memory'</code>), cụm Redis khoẻ (<code>'ok'</code>), rơi về in-memory do lỗi khởi động (<code>'fallback-in-memory'</code>), và mất kết nối Redis lúc đang chạy (<code>'redis-disconnected'</code>).</li>
</ol>
<p><strong>Câu hỏi đối chiếu mục <code>4b</code> (Redis bị treo vs Redis restart):</strong> Có thể bạn đã để ý ngay từ Nhiệm vụ 1 (<code>diagnose</code>) rằng dòng <code>4b</code> (<code>CLIENT PAUSE 450ms</code>) đã báo <code>OK</code> sẵn trước khi bạn sửa bất kỳ dòng mã nào (vì <code>kiem-thu.mjs</code> truyền cờ <code>forceCallAttach: true</code> ở Nhiệm vụ 4). Trước khi sang Nhiệm vụ 5, hãy trả lời câu hỏi sau vào sổ tay (đáp án mẫu ở Lời giải tham khảo): <em>Vì sao <code>4b</code> (<code>CLIENT PAUSE 450ms</code>) đã <code>OK</code> ngay trên mã khởi đầu trước khi sửa, trong khi <code>4c</code> (Redis restart) lại <code>FAIL</code>?</em></p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)
  4a Chong gan muon &amp; fallback: before=1/1 afterLateStart=1/1 roomSize=1 health=fallback-in-memory(degraded=true) failFast=true -&gt; OK
  4b Redis CLIENT PAUSE 450ms: A(local)=20/20 B(viaRedis)=20/20 lost=0 -&gt; OK
  4c Redis restart: preB=5/5 localDuringDown=5/5 downHealth=redis-disconnected upHealth=ok postB=10/10 missingErrWarn=0 -&gt; OK
  =&gt; Ket qua Nhiem vu 4: PASS</div>
<p><strong>Đạt khi:</strong> Mục <code>4a</code> giữ nguyên <code>afterLateStart=1/1</code> và <code>roomSize=1</code> khi Redis bật muộn (và từ chối khởi động ở chế độ <code>fail-fast</code>), mục <code>4b</code> qua <code>CLIENT PAUSE 450ms</code> với <code>lost=0</code>, và mục <code>4c</code> chuyển trạng thái sức khoẻ <code>redis-disconnected -&gt; ok</code> qua cú restart Redis thật với <code>postB=10/10</code> cùng <code>missingErrWarn=0</code>.</p>

<h4>Nhiệm vụ 5 — Luyện bước 4 &amp; 5 của checklist scale: tắt tử tế SIGTERM và metrics cân bằng worker</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">Bài 5.4</a> nêu năm việc phải xong theo thứ tự trước khi thêm worker thứ hai: (1) sticky sessions (đã luyện ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> / <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Bài 2.3</a> — thiếu sticky khiến bắt tay HTTP long-polling bị HTTP 400 trước khi nâng cấp WebSocket), (2) Redis adapter đã gắn (Nhiệm vụ 2–4), (3) state theo <code>userId</code> (đã nối sẵn phòng <code>user:&#36;{userId}</code> trong <code>createLabWorker</code> và luyện presence Redis ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-4">Lab 4</a>), (4) metrics từng worker, và (5) graceful shutdown. Trên <code>cuongthai.com</code>, thiếu bước 5 làm container treo 10 giây tới lúc ăn <code>SIGKILL</code> mỗi lần deploy, còn thiếu bước 4 làm lệch tải sau deploy cuốn chiếu (<code>[150, 0, 150]</code>) bị che khuất hoàn toàn.</p>
<p><strong>Việc phải làm:</strong> Cài đặt bước 4 và bước 5 trong ba hàm của <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code>:</p>
<ol>
<li><strong><code>installGracefulShutdown(...)</code>:</strong> Chặn gọi lặp tín hiệu <code>SIGTERM</code>, rồi chạy đúng thứ tự: (1) đóng Socket.IO trước để mọi WebSocket ngắt sạch bằng lý do <code>"transport close"</code> (client lập tức tự nối sang worker khác) mà không ghim chặt HTTP server; (2) chờ các tác vụ đang dở dang (<code>pendingOps</code>) hoàn tất trong giới hạn <code>timeoutMs</code>; (3) đóng kết nối Redis adapter; (4) thoát sạch qua <code>onExit(0)</code>.</li>
<li><strong><code>createWorkerMetrics(io, workerId)</code>:</strong> Theo dõi số client đang nối trên worker này, đếm mọi sự kiện đi vào từ các socket, cộng số sự kiện đi ra qua <code>trackEventOut(count)</code>, và trả <code>{ workerId, socket_io_connected, socket_io_events_in, socket_io_events_out }</code> từ <code>snapshot()</code>.</li>
<li><strong><code>computeClusterBalance(counts)</code>:</strong> Từ mảng số kết nối của các worker, tính <code>{ min, max, total, ratio, imbalanced }</code> với <code>ratio</code> là tỉ số <code>max / min</code> (làm tròn 2 chữ số thập phân; xử lý riêng trường hợp có worker giữ <code>0</code> kết nối để <code>[150, 0, 150]</code> trả <code>Infinity</code> thay vì <code>NaN</code> hay <code>1</code>) và bật <code>imbalanced: true</code> khi <code>ratio &gt; 2</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)
  5a Graceful SIGTERM: exitCode=0 signal=null pendingOpDone=true transportClose=6/6 autoReconnecting=6/6 -&gt; OK
  5b Per-worker metrics &amp; balance: connected=6 in=12 out=12 balance([100,100,100])=1 balance([150,0,150])=Infinity balance([120,40,80])=3 -&gt; OK
  =&gt; Ket qua Nhiem vu 5: PASS</div>
<p><strong>Đạt khi:</strong> Worker thoát sạch với <code>exitCode=0</code>, <code>signal=null</code> (không ăn <code>SIGKILL</code>), hoàn tất <code>pendingOpDone=true</code>, ngắt cả 6 client bằng <code>"transport close"</code> với <code>autoReconnecting=6/6</code>, và tính đúng số liệu từng worker lẫn tỉ lệ cân bằng <code>1 / Infinity / 3</code>.</p>

<h4>Nhiệm vụ 6 — Tráo adapter bằng một dòng cấu hình và chọn đúng adapter theo ba câu hỏi Bài 5.5</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">Bài 5.5</a> nhấn mạnh Redis không phải lúc nào cũng là đáp án đúng: gắn Redis cho một VPS chạy 1 tiến trình hay một máy chạy <code>node:cluster</code> chỉ thêm độ trễ và một dịch vụ phải canh, còn Postgres adapter vẫn dùng tốt cho nhiều máy tải khiêm tốn đã có sẵn Postgres — kể cả với gói tin 10 KB khi đã tạo bảng <code>socket_io_attachments</code>. Vì tráo adapter chỉ là một dòng cấu hình, câu hỏi đúng luôn là "hôm nay điều gì đang đúng" — đi kèm dòng log đối chiếu <code>configured</code> với <code>actual</code> lúc khởi động.</p>
<p><strong>Việc phải làm:</strong> Kiểm lại <code>attachRedisAdapter()</code> đã log và trả đúng <code>{ configured, actual, degraded }</code> cho cả ba trường hợp (<code>memory</code>, <code>redis</code> sống, <code>redis</code> chết), rồi viết <code>recommendAdapter(profile)</code> trong <code>chay/io-lab-5/khoi-dau/cluster-gateway.mjs</code> theo <strong>đúng</strong> ba câu hỏi quyết định của Bài 5.5 (không tự thêm nhánh ép payload &gt; 8.000 byte sang Redis):</p>
<ol>
<li><strong>Câu hỏi 1 — Có chạy nhiều hơn một máy không?</strong> Một tiến trình duy nhất (<code>!multiWorker &amp;&amp; !multiMachine</code>) → <code>'memory'</code>. Nhiều worker trên cùng một máy (<code>multiWorker &amp;&amp; !multiMachine</code>) → <code>'cluster'</code> (kèm nhắc <code>@socket.io/sticky</code> và <code>cluster.setupPrimary({ serialization: 'advanced' })</code>).</li>
<li><strong>Câu hỏi 2 — Đã chạy sẵn Redis chưa?</strong> Nhiều máy và đã có sẵn Redis → <code>'redis'</code>.</li>
<li><strong>Câu hỏi 3 — Traffic realtime có khiêm tốn và đã có sẵn Postgres chưa?</strong> Nhiều máy, chưa có Redis, tải realtime khiêm tốn (<code>modestTraffic === true</code>) và đã có Postgres → <code>'postgres'</code> (kèm ghi chú trần 8.000 byte của <code>LISTEN/NOTIFY</code> và cần tạo bảng <code>socket_io_attachments</code> nếu gửi tin &gt; 8 KB). Ngược lại (tải realtime cao hoặc chưa có Postgres) → <code>'redis'</code>.</li>
</ol>
<p><strong>Câu hỏi khái niệm (bẫy quên tạo bảng attachments ở Postgres):</strong> Ghi ngắn vào sổ tay (đáp án mẫu ở Lời giải tham khảo): <em>Trong phép đo thật ở Bài 5.5, vì sao phát tin 10 KB qua Postgres adapter trước khi chạy <code>CREATE TABLE socket_io_attachments ...</code> lại mất trắng mà không có dòng log lỗi nào, còn sau khi tạo bảng thì Worker 2 nhận đủ 10.000 ký tự?</em></p>
<p><em>Lưu ý về gói minh hoạ:</em> <code>@socket.io/cluster-adapter</code> và <code>@socket.io/postgres-adapter</code> không cài sẵn trong <code>node_modules/</code> của bài lab này, nên Nhiệm vụ 6 kiểm thử trực tiếp việc tráo cấu hình giữa <code>memory</code> và <code>redis</code> cùng hàm quyết định thuần 3 câu hỏi <code>recommendAdapter()</code>.</p>
<pre><code class="language-bash">node chay/io-lab-5/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-5/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 6):</strong></p>
<div class="out">[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)
  6a Config swap log: memory=Adapter(deg=false) redisLive=RedisAdapter(deg=false) redisDead=Adapter(deg=true) -&gt; OK
  6b Decision engine: single=memory oneBoxCluster=cluster multiWithRedis=redis multiPgModest=postgres multiPg10KBTable=postgres multiPgHeavy=redis -&gt; OK
  =&gt; Ket qua Nhiem vu 6: PASS</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 6</code> đạt <code>PASS</code> đủ 6 kịch bản (gồm cả <code>multiPg10KBTable=postgres</code> và <code>multiPgHeavy=redis</code>) và chạy tổng <code>node chay/io-lab-5/khoi-dau/kiem-thu.mjs all</code> in <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> với mã thoát <code>0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng gắn Redis adapter xong là bảng room tự đồng bộ giữa các worker.</strong> KHÔNG hề. Adapter chỉ chuyển tiếp gói tin broadcast đi ra và các yêu cầu RPC cụm qua Redis pub/sub. <code>io.of('/').adapter.rooms.get('lab:A201')</code> ở Worker 2 vẫn chỉ chứa đúng các socket của riêng Worker 2 (2 trên 6 người ở Nhiệm vụ 2!). Đọc <code>io.of('/').sockets.size</code> hay <code>adapter.rooms.get(...)</code> trong cụm không bao giờ ném lỗi — nó chỉ âm thầm báo sai khoảng 1/N sự thật. Luôn dùng <code>await io.fetchSockets()</code> (cho endpoint admin/ít gọi) hoặc Redis Set presence (cho đường nóng ở <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Bài 4.3</a>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>void attachRedisAdapter(io)</code> mà không chờ trước khi <code>listen()</code>.</strong> Nếu Redis tạm tắt lúc backend khởi động và <code>node-redis</code> cứ âm thầm retry trong nền, client nối vào và join room trên <code>Adapter</code> in-memory mặc định. Vài giây sau Redis sống lại, lệnh <code>io.adapter(createAdapter(pub, sub))</code> tráo vào một <code>RedisAdapter</code> mới tinh rỗng tuếch — âm thầm xoá sạch room của mọi socket đang nối trong khi <code>client.connected</code> vẫn báo <code>true</code>! Luôn chặn thời gian chờ kết nối khởi động trước <code>listen()</code> và huỷ kết nối đang dở nếu rơi về fallback.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>httpServer.close()</code> lúc nhận <code>SIGTERM</code> mà quên gọi <code>io.close()</code> trước.</strong> Hàm <code>http.Server.close()</code> của Node chỉ ngừng nhận kết nối mới và đứng chờ mọi kết nối TCP đang mở tự đóng. Kết nối WebSocket thì không tự đóng bao giờ! Callback không bao giờ chạy, worker treo cứng cho tới khi Docker/Kubernetes bắn <code>SIGKILL</code> khi hết thời gian ân hạn (mặc định 10 giây ở Docker). Hãy gọi <code>io.close()</code> trước để client nhận <code>"transport close"</code> và tự nối sang worker khoẻ ngay lập tức.</p></div>
<ul>
<li><strong>Quên gắn listener <code>'error'</code> cho <code>pubClient</code> và <code>subClient</code>:</strong> Gọi <code>base.duplicate()</code> trong <code>node-redis</code> 4 <em>không</em> chép các listener sự kiện từ <code>base</code>! Khi Redis restart, thiếu listener <code>'error'</code> sẽ xả hàng chục cảnh báo (28 lần ở Nhiệm vụ 1) hoặc làm sập Node. Hãy gắn <code>'error'</code> cho cả hai client, đồng thời đăng ký <code>process.on('unhandledRejection', ...)</code> ghi log vì lệnh <code>PUBLISH</code> đang bay lúc đứt dây sẽ reject mà adapter không tự catch.</li>
<li><strong>Tưởng <code>await io.in('user:42').socketsJoin('vip')</code> chờ xong toàn cụm mới chạy dòng tiếp theo:</strong> Với <code>@socket.io/redis-adapter</code>, <code>socketsJoin()</code>, <code>socketsLeave()</code> và <code>disconnectSockets()</code> chỉ publish yêu cầu lên Redis rồi trả về <code>undefined</code> (nên <code>await</code> không chờ gì cả). <strong>Kể cả socket cục bộ</strong> trên chính worker gọi cũng chỉ vào/rời room sau khi vòng đi-về Redis pub/sub quay lại (đo thật ở <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">Bài 5.2</a>: ngay sau lệnh là <code>0</code> socket, 50 ms sau mới đủ <code>3/3</code>). Hãy đợi (vd 50–150 ms hoặc poll <code>await io.in(room).fetchSockets()</code>) trước khi kiểm tra thành viên hoặc phát tin vào room mới.</li>
<li><strong>Dùng chung một kết nối Redis cho cả pub và sub:</strong> Một khi client đã chạy <code>SUBSCRIBE</code> / <code>PSUBSCRIBE</code>, Redis chuyển kết nối đó sang chế độ lắng nghe và từ chối mọi lệnh thường như <code>PUBLISH</code> hay <code>GET</code>. Luôn truyền hai kết nối riêng đã <code>connect()</code> (<code>pubClient</code> và <code>subClient</code>).</li>
<li><strong>Dùng <code>@socket.io/cluster-adapter</code> mà quên <code>cluster.setupPrimary({ serialization: 'advanced' })</code>:</strong> Thiếu đúng một dòng này làm hỏng Buffer nhị phân đi qua IPC khiến client dính <code>xhr poll error</code> mãi không nối được (đã đo ở <a href="/courses/socket-io/learn?lessonSlug=io-5-5-alt">Bài 5.5</a>).</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Chỉ mở từng bậc gợi ý một khi thật sự kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 2–6</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Mở sẵn khung <code>chay/io-lab-5/khoi-dau/do-cum-redis.mjs</code> — phần IPC cha/con và bật/tắt Redis tạm bằng <code>batRedisTam(19188)</code>/<code>r.tat()</code> trong <code>try / finally</code> đã viết sẵn. Làm xong 2a (gắn Redis adapter ở worker + nối 6 sinh viên chia vòng tròn) chạy thử thấy <code>2/6</code> vs <code>6/6</code> trước, rồi mới làm tiếp 2b (soi kênh bằng client Redis riêng và đo 200 lượt trên cùng một đồng hồ).</li>
<li><strong>Nhiệm vụ 3:</strong> Nghĩ theo cặp đối xứng: mọi chỗ đang đọc RAM cục bộ (<code>sockets.size</code>, <code>adapter.rooms.get</code>, vòng lặp socket cục bộ) đều phải thay bằng thao tác đi xuyên adapter toàn cụm. Riêng hàm gom thống kê RPC giữa các worker, hãy nhớ worker gọi chỉ hỏi các worker <em>khác</em> chứ không hỏi chính mình.</li>
<li><strong>Nhiệm vụ 4:</strong> Tách rạch ròi lỗi <em>lúc khởi động</em> với lỗi <em>lúc đang chạy</em>. Nếu Redis chết lúc khởi động thì phải bỏ cuộc và ngắt hẳn hai client Redis trước khi mở cổng HTTP để chúng không bao giờ nối lại muộn làm xoá room. Khi đã khởi động xong xuôi mới giữ cơ chế retry nhanh để tự hồi phục lúc Redis restart giữa chừng.</li>
<li><strong>Nhiệm vụ 5:</strong> Tự hỏi thứ gì đang giữ chân <code>httpServer.close()</code> không cho chạy callback (các WebSocket dài hạn), rồi sắp thứ tự tắt sạch: đóng Socket.IO trước → xả <code>pendingOps</code> có trần timeout → đóng Redis → thoát <code>0</code>. Với tỉ lệ cân bằng, xử lý riêng ca chia cho 0 khi worker vừa khởi động lại đang có <code>0</code> kết nối.</li>
<li><strong>Nhiệm vụ 6:</strong> Đọc lại đúng 3 câu hỏi ở Bài 5.5 theo thứ tự: (1) một máy hay nhiều máy, (2) đã có Redis chưa, (3) traffic khiêm tốn và đã có Postgres chưa. Không thêm nhánh trần byte để loại Postgres.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Tên hàm API và hai khung mã cốt lõi</summary>
<ul>
<li><strong>API Nhiệm vụ 2:</strong> Dùng <code>inspectClient.sendCommand(['PUBSUB', 'NUMSUB', 'socket.io-request#/#'])</code> (số worker ở phần tử chỉ số <code>1</code>) và <code>await subClient.pSubscribe('socket.io#*', (message, channel) =&gt; { ... }, true)</code> (tham số thứ 3 là <code>true</code> trong <code>redis</code> 4.7.1 để nhận <code>Buffer</code> thô đo bằng <code>Buffer.byteLength(message)</code>).</li>
<li><strong>API Nhiệm vụ 3:</strong> Cặp cục bộ ↔ toàn cụm: <code>sockets.size</code> → <code>await io.fetchSockets()</code>; <code>adapter.rooms.get('user:' + id)</code> → <code>await io.in('user:' + id).fetchSockets()</code>; lặp <code>s.join/leave</code> → <code>io.in('user:' + id).socketsJoin(room)</code> / <code>.socketsLeave(room)</code>; lặp <code>s.disconnect(true)</code> → <code>io.in('user:' + id).disconnectSockets(true)</code>; gom thống kê cụm → <code>await io.serverSideEmitWithAck('worker:stats')</code>.</li>
</ul>
<p><strong>Khung Nhiệm vụ 4 — chặn gắn muộn bằng hai cờ <code>startupPhase</code> / <code>startupAborted</code>:</strong></p>
<pre><code class="language-javascript">let startupPhase = true;
let startupAborted = false;

const makeRedisClient = (role) =&gt; {
  const client = createClient({
    url: redisUrl,
    socket: {
      connectTimeout: connectTimeoutMs,
      reconnectStrategy: (retries) =&gt; {
        if (startupAborted) return new Error('startup connect aborted');
        if (startupPhase &amp;&amp; retries &gt;= 2) return new Error('startup redis unreachable');
        return Math.min(retries * 40, 250);
      },
    },
  });
  client.on('error', () =&gt; { /* update readyState[role] = false &amp; errorCount++ */ });
  client.on('ready', () =&gt; { /* update readyState[role] = true */ });
  return client;
};</code></pre>
<p><strong>Khung Nhiệm vụ 3 — xử lý kết quả từng phần khi một worker quá giờ trong <code>serverSideEmitWithAck</code>:</strong></p>
<pre><code class="language-javascript">try {
  const remote = await io.serverSideEmitWithAck('worker:stats');
  const workers = [localStats, ...remote].sort((a, b) =&gt; a.workerId - b.workerId);
  return {
    complete: true,
    respondingWorkers: workers.length,
    totalSockets: workers.reduce((s, w) =&gt; s + w.connected, 0),
    workers,
  };
} catch (err) {
  const partialRemote = Array.isArray(err?.responses) ? err.responses : [];
  const workers = [localStats, ...partialRemote].sort((a, b) =&gt; a.workerId - b.workerId);
  return {
    complete: false,
    error: err?.message,
    respondingWorkers: workers.length,
    totalSockets: workers.reduce((s, w) =&gt; s + w.connected, 0),
    workers,
  };
}</code></pre>
</details>
<details><summary>Gợi ý 3 — Chi tiết gần lời giải cho health check, shutdown, cân bằng và bộ chọn adapter</summary>
<ul>
<li><strong><code>getAdapterHealth(io, adapterHandle)</code>:</strong> Đọc <code>actual = io.of('/').adapter.constructor.name</code>. Nếu <code>configured === 'memory'</code> trả <code>healthy: true, degraded: false, reason: 'single-instance-memory'</code>. Khi <code>configured === 'redis'</code>, kiểm <code>attached = actual === 'RedisAdapter'</code>, <code>pubReady = Boolean(adapterHandle?.pubClient?.isReady)</code>, <code>subReady = Boolean(adapterHandle?.subClient?.isReady)</code>; tính <code>healthy = attached &amp;&amp; pubReady &amp;&amp; subReady</code>, <code>degraded = !healthy</code>, và <code>reason = healthy ? 'ok' : (!attached ? 'fallback-in-memory' : 'redis-disconnected')</code>.</li>
<li><strong><code>installGracefulShutdown(...)</code>:</strong> Chặn lặp bằng <code>let shuttingDown = false</code>; bọc <code>io.close</code> thành <code>await new Promise((resolve) =&gt; io.close(() =&gt; resolve()))</code>; tiếp theo <code>if (pendingOps.length &gt; 0) await Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)])</code>; rồi <code>if (adapterHandle?.close) await adapterHandle.close()</code>; cuối cùng gọi <code>onExit(0)</code>.</li>
<li><strong><code>createWorkerMetrics(io, workerId)</code>:</strong> Tăng <code>eventsIn</code> trong <code>io.on('connection', (socket) =&gt; socket.onAny(() =&gt; { eventsIn++; }))</code>, cộng <code>count</code> ở <code>trackEventOut(count = 1)</code>, và đọc <code>socket_io_connected: io.engine.clientsCount</code> trong <code>snapshot()</code>.</li>
<li><strong><code>computeClusterBalance(counts)</code>:</strong> Tính <code>min = Math.min(...counts)</code>, <code>max = Math.max(...counts)</code>, <code>total</code>, <code>ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2))</code>, và <code>imbalanced = ratio &gt; 2</code>.</li>
<li><strong><code>recommendAdapter(profile)</code>:</strong> Kiểm theo thứ tự: (1) <code>!multiWorker &amp;&amp; !multiMachine</code> → <code>'memory'</code>; (2) <code>multiWorker &amp;&amp; !multiMachine</code> → <code>'cluster'</code>; (3) <code>hasRedis</code> → <code>'redis'</code>; (4) <code>modestTraffic &amp;&amp; hasPostgres</code> → <code>'postgres'</code>; (5) còn lại → <code>'redis'</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán chính xác cả 5 sự cố Sprint 5</td><td>1</td><td>Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu chưa sửa (<code>0/4 PASS</code>), điền đủ bảng 5 dòng và đối chiếu 3 câu trả lời với Lời giải tham khảo.</td></tr>
<tr><td>Nhiệm vụ 2 — Hoàn thiện script đo cụm 3 worker &amp; soi kênh pub/sub (<code>do-cum-redis.mjs</code>)</td><td>2</td><td>Chạy lệnh <code>diff -u</code> (bỏ hai dòng <code>p50=</code>) so với <code>giai/task2-do-cum.txt</code> không lệch dòng nào (mã thoát <code>0</code>) và cả hai dòng <code>p50=</code> đều có <code>nhan 200/200</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — Gắn Redis adapter &amp; 4 method Adapter API (<code>kiem-thu.mjs 3</code>)</td><td>2.5</td><td><code>3a–3e</code> đều <code>OK</code>: broadcast <code>6/6</code>, <code>fetchSockets()=6</code>, <code>peerW2Online=true</code>, kiểm snapshot <code>RemoteSocket</code>, <code>3/3</code> join/leave, <code>3/3</code> đăng xuất mọi nơi với <code>0</code> tin rò, và <code>serverSideEmitWithAck</code> cả lúc khoẻ lẫn lúc W3 chậm.</td></tr>
<tr><td>Nhiệm vụ 4 — Chịu lỗi Redis, diệt gắn muộn xoá room &amp; health check (<code>kiem-thu.mjs 4</code>)</td><td>2</td><td><code>4a–4c</code> đều <code>OK</code>: <code>afterLateStart=1/1</code>, <code>failFast=true</code>, <code>CLIENT PAUSE</code> rớt <code>0</code>, restart hồi phục <code>10/10</code> với <code>missingErrWarn=0</code>, <code>getAdapterHealth()</code> chuẩn và giải thích đúng <code>4b</code> vs <code>4c</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Tắt tử tế <code>SIGTERM</code> &amp; metrics cân bằng worker (<code>kiem-thu.mjs 5</code>)</td><td>1.5</td><td><code>5a–5b</code> đều <code>OK</code>: thoát sạch <code>exitCode=0</code> (không <code>SIGKILL</code>), <code>pendingOpDone=true</code>, <code>6/6</code> <code>transport close</code> tự nối lại, đếm đúng <code>connected/in/out</code> và tỉ lệ cân bằng <code>1 / Infinity / 3</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Log tráo cấu hình &amp; bộ chọn adapter 3 câu hỏi (<code>kiem-thu.mjs 6</code>)</td><td>1</td><td><code>6a–6b</code> đều <code>OK</code>: cờ <code>degraded</code> đúng ở 3 chế độ và gợi ý đúng 6/6 kịch bản (gồm <code>multiPg10KBTable=postgres</code>); chạy <code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đạt trọn khi <code>4/4 nhiem vu PASS</code> (mã thoát <code>0</code>), lệnh <code>diff</code> Nhiệm vụ 2 trống và không để sót tiến trình nền.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là đáp án mẫu cho phần chẩn đoán cùng <strong>nguyên văn hai tệp lời giải</strong> trong <code>chay/io-lab-5/giai/</code> đã chạy kiểm thật trên Node v26.8.1, Socket.IO 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1 và <code>redis-server</code> 8.2.2.</p>

<p><strong>0. Đáp án mẫu — Bảng 5 dòng &amp; 3 câu Nhiệm vụ 1, kèm câu hỏi Nhiệm vụ 4 (<code>4b</code>) và Nhiệm vụ 6 (Postgres 10 KB):</strong></p>
<table>
<thead><tr><th>Sự cố / Triệu chứng trong log</th><th>Nguyên nhân gốc (đáp án mẫu)</th><th>Bài Chương 5</th></tr></thead>
<tbody>
<tr><td>1. <code>3a</code>: <code>adapter=Adapter</code>, <code>received=2/6</code></td><td><code>createLabWorker()</code> bỏ qua lời gọi <code>await attachRedisAdapter()</code>; cả 3 worker âm thầm chạy <code>Adapter</code> in-memory mặc định nên Worker 2 chỉ phát cho 2 socket trong RAM của riêng nó.</td><td>5.1</td></tr>
<tr><td>2. <code>3b–3e</code>: <code>cluster=2</code>, <code>peerW2Online=false</code>, <code>afterJoin=0/3</code>, <code>leakedMsgs=1</code>, lỗi <code>serverSideEmit</code></td><td>Bốn hàm đọc Map cục bộ / lặp socket cục bộ thay vì dùng Adapter API xuyên cụm; <code>collectClusterStats()</code> quên cộng <code>localStats</code> và nuốt timeout; <code>Adapter</code> mặc định không cài <code>serverSideEmit()</code>.</td><td>5.2</td></tr>
<tr><td>3. <code>4a/4c</code>: <code>afterLateStart=0/1</code>, <code>roomSize=0</code>, <code>missingErrWarn=28</code>, <code>downHealth=ok</code></td><td><code>void attachRedisAdapter()</code> retry trong nền rồi gắn muộn một <code>RedisAdapter</code> rỗng mới tinh sau khi <code>user:7</code> đã join, làm xoá sạch room; <code>pub</code>/<code>sub</code> nhân bản thiếu listener <code>'error'</code>; <code>getAdapterHealth()</code> luôn trả <code>healthy: true</code>.</td><td>5.3</td></tr>
<tr><td>4. <code>5a/5b</code>: <code>signal=SIGKILL</code>, <code>connected=0 in=0 out=0</code>, tỉ lệ cân bằng đều bằng <code>1</code></td><td>Handler <code>SIGTERM</code> gọi <code>httpServer.close()</code> mà thiếu <code>io.close()</code> nên WebSocket đang mở ghim server treo tới lúc ăn <code>SIGKILL</code>; hàm metrics và balance đang là stub trả giá trị cố định.</td><td>5.4</td></tr>
<tr><td>5. <code>6a/6b</code>: <code>redisDead=Adapter(deg=false)</code>, mọi kịch bản đều trả <code>redis</code></td><td><code>attachRedisAdapter()</code> vẫn log <code>degraded: false</code> khi rơi về in-memory <code>Adapter</code>; <code>recommendAdapter()</code> luôn trả <code>'redis'</code> thay vì áp đúng 3 câu hỏi quyết định.</td><td>5.5</td></tr>
</tbody>
</table>
<ul>
<li><strong>Nhiệm vụ 1, Câu 1 (<code>3a</code> &amp; <code>3e</code>):</strong> <code>3a</code> không ném lỗi vì <code>Adapter</code> in-memory mặc định hoàn toàn hợp lệ cho 1 tiến trình — Socket.IO không hề biết có 2 tiến trình Node khác đang chạy, nên Worker 2 cứ phát bình thường cho 2 socket cục bộ. Còn <code>3e</code> in <code>"this adapter does not support the serverSideEmit() functionality"</code> vì <code>Adapter</code> mặc định không có cơ chế RPC xuyên tiến trình.</li>
<li><strong>Nhiệm vụ 1, Câu 2 (<code>4a</code> mất room):</strong> Vì mã khởi đầu gọi <code>void (async () =&gt; ...)()</code> và tiếp tục retry trong nền, khi Redis bật lên 400 ms sau thì <code>io.adapter(createAdapter(pub, sub))</code> chạy trên server đang sống, tráo vào một <code>RedisAdapter</code> mới tinh rỗng bảng <code>rooms</code> — xoá sạch <code>user:7</code> trong khi socket vẫn đang nối.</li>
<li><strong>Nhiệm vụ 1, Câu 3 (<code>5a</code> ăn <code>SIGKILL</code>):</strong> <code>httpServer.close()</code> chỉ ngừng nhận kết nối mới và đứng đợi các kết nối TCP đang mở tự đóng. Kết nối WebSocket không tự đóng bao giờ nên thiếu <code>io.close()</code> trước thì callback không bao giờ chạy, khiến bộ kiểm thử phải bắn <code>SIGKILL</code> sau 2 giây (giống Docker ở giây 10).</li>
<li><strong>Câu hỏi Nhiệm vụ 4 (Vì sao <code>4b</code> đã <code>OK</code> trước khi sửa còn <code>4c</code> lại <code>FAIL</code>):</strong> <code>CLIENT PAUSE 450 ALL</code> chỉ đóng băng xử lý lệnh trên Redis trong 450 ms mà <em>giữ nguyên kết nối TCP</em>, nên gói tin nằm chờ trong buffer rồi xả tiếp với <code>0</code> tin mất và <code>0</code> sự kiện <code>'error'</code> (chỉ tăng độ trễ). Ngược lại, Redis restart ở <code>4c</code> làm đứt hẳn kết nối TCP, kích hoạt hàng loạt sự kiện <code>'error'</code> trên <code>pub</code>/<code>sub</code> (lộ ngay 28 cảnh báo thiếu <code>'error'</code> handler) và đòi hỏi <code>getAdapterHealth()</code> phải báo <code>redis-disconnected</code> lúc tắt rồi hồi về <code>ok</code> khi nối lại.</li>
<li><strong>Câu hỏi Nhiệm vụ 6 (Postgres 10 KB &amp; bảng <code>socket_io_attachments</code>):</strong> Lệnh <code>NOTIFY</code> của PostgreSQL có trần 8.000 byte. Khi gói Socket.IO vượt quá 8.000 byte, <code>@socket.io/postgres-adapter</code> ghi phần payload nhị phân sang bảng <code>socket_io_attachments</code> rồi chỉ gửi ID dòng qua <code>NOTIFY</code>. Adapter <em>không</em> tự tạo bảng này, nên trước khi chạy <code>CREATE TABLE socket_io_attachments ...</code> thì câu ghi bảng thất bại khiến tin 10 KB mất trắng không log; tạo bảng xong thì tin 10 KB đi xuyên worker bình thường (lưu 1 dòng trong <code>socket_io_attachments</code>).</li>
</ul>

<p><strong>1. Nguyên văn script Nhiệm vụ 2 — <code>chay/io-lab-5/giai/do-cum-redis.mjs</code>:</strong></p>
<pre><code class="language-javascript">// do-cum-redis.mjs — Nhiem vu 2 (Bai 5.1): Do cum 3 worker, kenh pub/sub va do tre Redis adapter
// Chay tu thu muc goc: node chay/io-lab-5/giai/do-cum-redis.mjs
// Cong su dung: 19188 (Redis tam), 19189-19191 (3 tien trinh worker) — thuoc dai 19150-19199

import { fork, spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const REDIS_PORT = 19188;
const BASE_WORKER_PORT = 19188; // worker 1 -&gt; 19189, worker 2 -&gt; 19190, worker 3 -&gt; 19191
const ROOM = 'lab:A201';
const STUDENTS = ['An', 'Binh', 'Chi', 'Dung', 'Ha', 'Khoa'];
const SELF_PATH = fileURLToPath(import.meta.url);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (fork) ========================
if (process.argv[2] === 'worker') {
  const workerId = Number(process.argv[3]);
  const mode = process.argv[4];
  const redisUrl = process.argv[5];
  const port = BASE_WORKER_PORT + workerId;

  const opts = {};
  let pub = null;
  let sub = null;
  if (mode === 'redis') {
    pub = createClient({ url: redisUrl });
    sub = pub.duplicate();
    pub.on('error', () =&gt; {});
    sub.on('error', () =&gt; {});
    await Promise.all([pub.connect(), sub.connect()]);
    opts.adapter = createAdapter(pub, sub);
  }

  const io = new Server(port, opts);
  io.on('connection', (socket) =&gt; {
    socket.join(ROOM);
    socket.on('bench:send', (seq) =&gt; {
      io.to(ROOM).emit('bench:msg', seq);
    });
  });

  process.on('message', async (msg) =&gt; {
    if (msg.cmd === 'broadcast') {
      io.to(ROOM).emit('lab:notice', { fromWorker: workerId, text: 'Mo phong A201' });
      const all = await io.in(ROOM).fetchSockets();
      process.send({
        cmd: 'broadcast:done',
        adapter: io.of('/').adapter.constructor.name,
        localSize: io.of('/').adapter.rooms.get(ROOM)?.size ?? 0,
        clusterSize: all.length,
      });
    } else if (msg.cmd === 'emit-single') {
      io.to(ROOM).emit('lab:notice', { id: 1, text: 'Thong bao phong A201' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-global') {
      io.emit('lab:system', { id: 2, text: 'Bao tri he thong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'emit-multi') {
      io.to([ROOM, 'lab:B102']).emit('lab:notice', { id: 3, text: 'Hai phong' });
      process.send({ cmd: 'emit:done' });
    } else if (msg.cmd === 'shutdown') {
      await new Promise((r) =&gt; io.close(() =&gt; r()));
      if (pub?.isOpen) await pub.quit().catch(() =&gt; {});
      if (sub?.isOpen) await sub.quit().catch(() =&gt; {});
      process.exit(0);
    }
  });

  process.send({ cmd: 'ready', workerId });
  await new Promise(() =&gt; {});
}

// ======================== CHE DO TIEN TRINH CHA ========================
const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-cum-redis.mjs qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

async function startTempRedis(port) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    const p = spawn(
      'redis-server',
      ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const deadline = Date.now() + 5000;
    for (;;) {
      const ok = await new Promise((res) =&gt; {
        const c = net.connect(port, '127.0.0.1', () =&gt; {
          c.destroy();
          res(true);
        });
        c.on('error', (e) =&gt; res(e.code));
      });
      if (ok === true) break;
      if (ok &amp;&amp; ok !== 'ECONNREFUSED') {
        p.kill();
        throw new Error(&#96;Ket noi 127.0.0.1 bi chan (&#36;{ok}).&#96;);
      }
      if (p.exitCode !== null || Date.now() &gt; deadline) {
        p.kill();
        throw new Error('Khong khoi dong duoc redis-server tam.');
      }
      await wait(50);
    }
    return {
      url: &#96;redis://127.0.0.1:&#36;{port}&#96;,
      close: () =&gt;
        new Promise((res) =&gt; {
          if (p.exitCode !== null) return res();
          p.once('exit', () =&gt; res());
          p.kill('SIGTERM');
        }),
    };
  }
}

async function spawnWorkers(mode, redisUrl) {
  const workers = [1, 2, 3].map((id) =&gt; fork(SELF_PATH, ['worker', String(id), mode, redisUrl]));
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          const onMsg = (m) =&gt; {
            if (m.cmd === 'ready') {
              w.off('message', onMsg);
              resolve();
            }
          };
          w.on('message', onMsg);
        }),
    ),
  );
  return workers;
}

async function stopWorkers(workers) {
  await Promise.all(
    workers.map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.exitCode !== null) return resolve();
          const t = setTimeout(() =&gt; {
            w.kill('SIGKILL');
            resolve();
          }, 1500);
          w.once('exit', () =&gt; {
            clearTimeout(t);
            resolve();
          });
          try {
            w.send({ cmd: 'shutdown' });
          } catch {
            w.kill('SIGKILL');
          }
        }),
    ),
  );
}

function askWorker(worker, cmd, expectedDone) {
  return new Promise((resolve) =&gt; {
    const onMsg = (m) =&gt; {
      if (m.cmd === expectedDone) {
        worker.off('message', onMsg);
        resolve(m);
      }
    };
    worker.on('message', onMsg);
    worker.send({ cmd });
  });
}

let redisSrv = null;
try {
  redisSrv = await startTempRedis(REDIS_PORT);
  console.log('=== DO CUM 3 WORKER LABFLOW (socket.io 4.8.3 + @socket.io/redis-adapter 8.3.0) ===');

  // Phan A &amp; B: So sanh broadcast KHONG adapter vs CO Redis adapter
  for (const mode of ['memory', 'redis']) {
    const workers = await spawnWorkers(mode, redisSrv.url);
    const received = new Set();
    const clients = STUDENTS.map((name, i) =&gt; {
      const workerId = (i % 3) + 1;
      const socket = clientIo(&#96;http://127.0.0.1:&#36;{BASE_WORKER_PORT + workerId}&#96;, {
        transports: ['websocket'],
        forceNew: true,
        reconnection: false,
      });
      socket.on('lab:notice', () =&gt; received.add(name));
      return { name, workerId, socket };
    });

    await Promise.all(clients.map(({ socket }) =&gt; new Promise((ok) =&gt; socket.once('connect', ok))));
    await wait(200);

    const res = await askWorker(workers[1], 'broadcast', 'broadcast:done');
    await wait(250);

    const label = mode === 'memory' ? 'KHONG adapter (in-memory)' : 'CO Redis adapter';
    console.log(&#96;&#92;n-- &#36;{label} | Worker 2 goi io.to('&#36;{ROOM}').emit(...) --&#96;);
    console.log(&#96;  adapter = &#36;{res.adapter} | local rooms.get('&#36;{ROOM}').size = &#36;{res.localSize} | fetchSockets() = &#36;{res.clusterSize}&#96;);
    console.log('  ' + clients.map(({ name, workerId }) =&gt; &#96;&#36;{name}(W&#36;{workerId}):&#36;{received.has(name) ? 'OK' : 'MISS'}&#96;).join('  '));
    console.log(&#96;  =&gt; ket qua: &#36;{received.size}/&#36;{STUDENTS.length} sinh vien nhan duoc&#96;);

    if (mode === 'redis') {
      // Phan C: Soi kenh pub/sub that tren Redis
      console.log('&#92;n-- Soi kenh Redis pub/sub that (PSUBSCRIBE socket.io#*) --');
      const inspectClient = createClient({ url: redisSrv.url });
      const subClient = inspectClient.duplicate();
      await Promise.all([inspectClient.connect(), subClient.connect()]);

      const numsubRaw = await inspectClient.sendCommand(['PUBSUB', 'NUMSUB', 'socket.io-request#/#']);
      const numsubCount = Number(numsubRaw[1] ?? 0);
      console.log(&#96;  PUBSUB NUMSUB socket.io-request#/# = &#36;{numsubCount} (dung 3 worker dang nghe)&#96;);

      const captured = [];
      await subClient.pSubscribe(
        'socket.io#*',
        (message, channel) =&gt; {
          captured.push({ channel, bytes: Buffer.byteLength(message) });
        },
        true,
      );
      await wait(100);

      for (const [desc, cmd] of [
        ['1 room  (io.to("lab:A201").emit)', 'emit-single'],
        ['global  (io.emit)', 'emit-global'],
        ['2 rooms (io.to(["lab:A201","lab:B102"]).emit)', 'emit-multi'],
      ]) {
        const before = captured.length;
        await askWorker(workers[0], cmd, 'emit:done');
        await wait(120);
        const item = captured[before];
        console.log(&#96;  &#36;{desc.padEnd(46)} -&gt; channel=&#36;{item?.channel ?? 'NONE'} | msgpackBytes=&#36;{item?.bytes ?? 0}&#96;);
      }

      const singleBytes = captured[0]?.bytes ?? 0;
      const sampleJsonBytes = Buffer.byteLength(
        JSON.stringify(['uid123', { type: 2, data: ['lab:notice', { id: 1, text: 'Thong bao phong A201' }], nsp: '/' }, { rooms: [ROOM], except: [] }]),
      );
      console.log(&#96;  So sanh kich thuoc 1 goi single-room: msgpack=&#36;{singleBytes}B &lt; jsonTuongDuong=&#36;{sampleJsonBytes}B&#96;);

      await subClient.pUnsubscribe('socket.io#*');
      await Promise.all([subClient.quit(), inspectClient.quit()]);

      // Phan D: Do do tre local (cung Worker 1) vs xuyen worker (Worker 1 -&gt; Worker 2 qua Redis)
      const SAMPLES = 200;
      const sender = clients[0].socket; // An o W1
      const localPeer = clients[3].socket; // Dung o W1
      const remotePeer = clients[1].socket; // Binh o W2
      const localLat = [];
      const remoteLat = [];
      for (let i = 0; i &lt; SAMPLES; i++) {
        const t0 = performance.now();
        let tLocal = 0;
        let tRemote = 0;
        const pLocal = new Promise((ok) =&gt;
          localPeer.once('bench:msg', () =&gt; {
            tLocal = performance.now() - t0;
            ok();
          }),
        );
        const pRemote = new Promise((ok) =&gt;
          remotePeer.once('bench:msg', () =&gt; {
            tRemote = performance.now() - t0;
            ok();
          }),
        );
        sender.emit('bench:send', i);
        await Promise.all([pLocal, pRemote]);
        localLat.push(tLocal);
        remoteLat.push(tRemote);
      }
      localLat.sort((a, b) =&gt; a - b);
      remoteLat.sort((a, b) =&gt; a - b);
      const p50Local = localLat[Math.floor(SAMPLES / 2)].toFixed(2);
      const p50Remote = remoteLat[Math.floor(SAMPLES / 2)].toFixed(2);
      const delta = (Number(p50Remote) - Number(p50Local)).toFixed(2);
      console.log('&#92;n-- Do do tre 200 luot broadcast (cung 1 dong ho) --');
      console.log(&#96;  cung Worker 1 (local)  : nhan &#36;{localLat.length}/&#36;{SAMPLES} | p50=&#36;{p50Local} ms&#96;);
      console.log(&#96;  sang Worker 2 (Redis)  : nhan &#36;{remoteLat.length}/&#36;{SAMPLES} | p50=&#36;{p50Remote} ms (them ~&#36;{delta} ms qua Redis pub/sub)&#96;);
    }

    clients.forEach(({ socket }) =&gt; socket.close());
    await stopWorkers(workers);
    await wait(150);
  }

  console.log('&#92;n=== KET THUC DO CUM (PASS) ===');
} finally {
  if (redisSrv) await redisSrv.close();
}
process.exit(0);</code></pre>

<p><strong>2. Nguyên văn gateway đã sửa hoàn chỉnh — <code>chay/io-lab-5/giai/cluster-gateway.mjs</code>:</strong></p>
<pre><code class="language-javascript">// cluster-gateway.mjs — Loi giai tham khao cho LabFlow Live Desk (Sprint 5)
// Phu du Chuong 5: 5.1 Redis adapter, 5.2 Adapter API, 5.3 Failure mode, 5.4 Checklist &amp; Shutdown, 5.5 Chon adapter.

import http from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export const DEFAULT_CONNECT_TIMEOUT_MS = 1200;
export const DEFAULT_REQUESTS_TIMEOUT_MS = 700;

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIEM VU 3, 4 &amp; 6 (Bai 5.1, 5.3, 5.5): Gan Redis adapter an toan, tranh gan muon
// ============================================================================
export async function attachRedisAdapter(io, opts = {}) {
  const {
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    logger = () =&gt; {},
  } = opts;

  const readyState = { pubReady: false, subReady: false, errorCount: 0 };

  if (adapter === 'memory') {
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'memory', actual, degraded: false });
    return {
      configured: 'memory',
      actual,
      degraded: false,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }

  let startupPhase = true;
  let startupAborted = false;

  const makeRedisClient = (role) =&gt; {
    const client = createClient({
      url: redisUrl,
      socket: {
        connectTimeout: connectTimeoutMs,
        reconnectStrategy: (retries) =&gt; {
          if (startupAborted) return new Error('startup connect aborted');
          if (startupPhase &amp;&amp; retries &gt;= 2) return new Error('startup redis unreachable');
          return Math.min(retries * 40, 250);
        },
      },
    });
    // Bat 'error' tren CA pubClient va subClient de khong bao loi "missing 'error' handler" va khong crash Node
    client.on('error', () =&gt; {
      readyState.errorCount++;
      if (role === 'pub') readyState.pubReady = false;
      else readyState.subReady = false;
    });
    client.on('ready', () =&gt; {
      if (role === 'pub') readyState.pubReady = true;
      else readyState.subReady = true;
    });
    client.on('reconnecting', () =&gt; {
      if (role === 'pub') readyState.pubReady = false;
      else readyState.subReady = false;
    });
    client.on('end', () =&gt; {
      if (role === 'pub') readyState.pubReady = false;
      else readyState.subReady = false;
    });
    return client;
  };

  const pubClient = makeRedisClient('pub');
  const subClient = makeRedisClient('sub');

  const safeDisconnect = async (c) =&gt; {
    if (!c) return;
    try {
      if (c.isReady) await c.quit();
      else if (c.isOpen) await c.disconnect();
    } catch {
      try {
        await c.disconnect();
      } catch {}
    }
  };

  let timer = null;
  try {
    const connectPromise = Promise.all([pubClient.connect(), subClient.connect()]);
    const timeoutPromise = new Promise((_, reject) =&gt; {
      timer = setTimeout(() =&gt; {
        startupAborted = true;
        reject(new Error(&#96;Redis startup timeout after &#36;{connectTimeoutMs}ms&#96;));
      }, connectTimeoutMs);
    });
    await Promise.race([connectPromise, timeoutPromise]);
    clearTimeout(timer);

    if (startupAborted) {
      throw new Error('Redis startup aborted');
    }

    startupPhase = false;
    readyState.pubReady = pubClient.isReady;
    readyState.subReady = subClient.isReady;

    io.adapter(createAdapter(pubClient, subClient, { requestsTimeout }));
    const actual = io.of('/').adapter.constructor.name;
    logger({ msg: '[socket] adapter', configured: 'redis', actual, degraded: false });

    return {
      configured: 'redis',
      actual,
      degraded: false,
      pubClient,
      subClient,
      readyState,
      close: async () =&gt; {
        startupAborted = true;
        await Promise.all([safeDisconnect(pubClient), safeDisconnect(subClient)]);
      },
    };
  } catch (err) {
    clearTimeout(timer);
    startupAborted = true;
    await Promise.all([safeDisconnect(pubClient), safeDisconnect(subClient)]);

    const actual = io.of('/').adapter.constructor.name;
    logger({
      msg: '[socket] adapter',
      configured: 'redis',
      actual,
      degraded: true,
      error: err instanceof Error ? err.message : String(err),
    });

    if (fallback === 'fail-fast') {
      throw err;
    }

    return {
      configured: 'redis',
      actual,
      degraded: true,
      pubClient: null,
      subClient: null,
      readyState,
      close: async () =&gt; {},
    };
  }
}

// ============================================================================
// NHIEM VU 4 (Bai 5.3): Tin hieu suc khoe adapter cho monitoring / /health
// ============================================================================
export function getAdapterHealth(io, adapterHandle) {
  const configured = adapterHandle?.configured ?? 'memory';
  const actual = io.of('/').adapter.constructor.name;

  if (configured === 'memory') {
    return {
      configured: 'memory',
      actual,
      healthy: true,
      degraded: false,
      pubReady: false,
      subReady: false,
      reason: 'single-instance-memory',
    };
  }

  const attached = actual === 'RedisAdapter';
  const pubReady = Boolean(adapterHandle?.pubClient?.isReady);
  const subReady = Boolean(adapterHandle?.subClient?.isReady);
  const healthy = attached &amp;&amp; pubReady &amp;&amp; subReady;
  const reason = healthy ? 'ok' : !attached ? 'fallback-in-memory' : 'redis-disconnected';

  return {
    configured: 'redis',
    actual,
    healthy,
    degraded: !healthy,
    pubReady,
    subReady,
    reason,
  };
}

// ============================================================================
// NHIEM VU 3 (Bai 5.2): Bon method Adapter API noi that xuyen worker
// ============================================================================
export async function getClusterOnlineCount(io) {
  const sockets = await io.fetchSockets();
  return sockets.length;
}

export async function isUserOnlineCluster(io, userId) {
  const sockets = await io.in(&#96;user:&#36;{userId}&#96;).fetchSockets();
  return sockets.length &gt; 0;
}

export async function setUserRoleRoom(io, userId, room, join = true) {
  if (join) {
    io.in(&#96;user:&#36;{userId}&#96;).socketsJoin(room);
  } else {
    io.in(&#96;user:&#36;{userId}&#96;).socketsLeave(room);
  }
}

export async function forceLogoutUserCluster(io, userId) {
  io.in(&#96;user:&#36;{userId}&#96;).disconnectSockets(true);
}

export async function collectClusterStats(io, localStats) {
  try {
    const remote = await io.serverSideEmitWithAck('worker:stats');
    const workers = [localStats, ...remote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return {
      complete: true,
      respondingWorkers: workers.length,
      totalSockets,
      workers,
    };
  } catch (err) {
    const partialRemote = Array.isArray(err?.responses) ? err.responses : [];
    const workers = [localStats, ...partialRemote].sort((a, b) =&gt; a.workerId - b.workerId);
    const totalSockets = workers.reduce((sum, w) =&gt; sum + w.connected, 0);
    return {
      complete: false,
      error: err instanceof Error ? err.message : String(err),
      respondingWorkers: workers.length,
      totalSockets,
      workers,
    };
  }
}

// ============================================================================
// NHIEM VU 5 (Bai 5.4): Per-worker metrics, balance ratio &amp; Graceful shutdown
// ============================================================================
export function createWorkerMetrics(io, workerId) {
  let eventsIn = 0;
  let eventsOut = 0;

  io.on('connection', (socket) =&gt; {
    socket.onAny(() =&gt; {
      eventsIn++;
    });
  });

  return {
    trackEventOut: (count = 1) =&gt; {
      eventsOut += count;
    },
    snapshot: () =&gt; ({
      workerId,
      socket_io_connected: io.engine.clientsCount,
      socket_io_events_in: eventsIn,
      socket_io_events_out: eventsOut,
    }),
  };
}

export function computeClusterBalance(counts) {
  if (!Array.isArray(counts) || counts.length === 0) {
    return { min: 0, max: 0, total: 0, ratio: 1, imbalanced: false };
  }
  const min = Math.min(...counts);
  const max = Math.max(...counts);
  const total = counts.reduce((sum, n) =&gt; sum + n, 0);
  const ratio = min === 0 ? (max === 0 ? 1 : Infinity) : Number((max / min).toFixed(2));
  return {
    min,
    max,
    total,
    ratio,
    imbalanced: ratio &gt; 2,
  };
}

export function installGracefulShutdown({
  io,
  httpServer,
  adapterHandle,
  pendingOps = [],
  timeoutMs = 2000,
  onExit = (code) =&gt; process.exit(code),
}) {
  let shuttingDown = false;
  void httpServer;

  const handler = async () =&gt; {
    if (shuttingDown) return;
    shuttingDown = true;

    // 1. Dong Socket.IO TRUOC (ngat WebSocket sach -&gt; client thay "transport close" va tu noi lai)
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));

    // 2. Cho cac thao tac dang do dang (co tran timeout)
    if (pendingOps.length &gt; 0) {
      await Promise.race([Promise.allSettled(pendingOps), delay(timeoutMs)]);
    }

    // 3. Dong ket noi Redis adapter
    if (adapterHandle?.close) {
      await adapterHandle.close();
    }

    // 4. Thoat sach voi ma 0
    onExit(0);
  };

  process.on('SIGTERM', handler);
  return () =&gt; process.off('SIGTERM', handler);
}

// ============================================================================
// NHIEM VU 6 (Bai 5.5): Chon dung adapter theo 3 cau hoi quyet dinh
// ============================================================================
export function recommendAdapter(profile) {
  const {
    multiWorker = false,
    multiMachine = false,
    hasRedis = false,
    hasPostgres = false,
    modestTraffic = false,
  } = profile ?? {};

  if (!multiWorker &amp;&amp; !multiMachine) {
    return {
      adapter: 'memory',
      reason: 'single-process',
      notes: ['In-memory Adapter mac dinh; khong them ha tang; nho log adapter thuc te luc khoi dong'],
    };
  }

  if (multiWorker &amp;&amp; !multiMachine) {
    return {
      adapter: 'cluster',
      reason: 'single-machine-multi-worker',
      notes: [
        '@socket.io/cluster-adapter + @socket.io/sticky + cluster.setupPrimary({ serialization: "advanced" })',
      ],
    };
  }

  if (hasRedis) {
    return {
      adapter: 'redis',
      reason: 'multi-machine-existing-redis',
      notes: [
        '@socket.io/redis-adapter; dung createShardedAdapter voi Redis Cluster 7+ hoac redis-streams-adapter neu can replay',
      ],
    };
  }

  if (modestTraffic &amp;&amp; hasPostgres) {
    return {
      adapter: 'postgres',
      reason: 'multi-machine-modest-traffic-existing-postgres',
      notes: [
        '@socket.io/postgres-adapter (LISTEN/NOTIFY tran 8000 byte; tao bang socket_io_attachments de cho tin &gt;8KB)',
      ],
    };
  }

  return {
    adapter: 'redis',
    reason: 'multi-machine-default-redis',
    notes: ['Dung Redis rieng cho pub/sub xuyen may khi tai realtime cao hoac chua co Postgres'],
  };
}

// ============================================================================
// HAM DUNG WORKER CHO LABFLOW LIVE DESK (dung boi bo kiem thu)
// ============================================================================
export async function createLabWorker(port, config = {}) {
  const {
    workerId = 1,
    adapter = 'redis',
    redisUrl = '',
    connectTimeoutMs = DEFAULT_CONNECT_TIMEOUT_MS,
    requestsTimeout = DEFAULT_REQUESTS_TIMEOUT_MS,
    fallback = 'memory',
    autoJoinRoom = null,
    statsDelayMs = 0,
    enableGracefulShutdown = false,
    pendingOps = [],
    logger = () =&gt; {},
  } = config;

  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const metrics = createWorkerMetrics(io, workerId);

  // Gan adapter TRUOC khi httpServer.listen() de khong bao gio dinh bug gan muon xoa room
  const adapterHandle = await attachRedisAdapter(io, {
    adapter,
    redisUrl,
    connectTimeoutMs,
    requestsTimeout,
    fallback,
    logger,
  });

  io.use((socket, next) =&gt; {
    socket.data.userId = Number(socket.handshake.auth?.userId ?? 0);
    socket.data.name = String(socket.handshake.auth?.name ?? 'anon');
    socket.data.workerId = workerId;
    next();
  });

  io.on('connection', (socket) =&gt; {
    if (socket.data.userId) {
      socket.join(&#96;user:&#36;{socket.data.userId}&#96;);
    }
    if (autoJoinRoom) {
      socket.join(autoJoinRoom);
    }
    socket.on('lab:ping', (cb) =&gt; {
      metrics.trackEventOut(1);
      if (typeof cb === 'function') cb('pong');
    });
  });

  io.on('worker:stats', (cb) =&gt; {
    const reply = () =&gt; {
      cb({ workerId, connected: io.of('/').sockets.size });
    };
    if (statsDelayMs &gt; 0) setTimeout(reply, statsDelayMs);
    else reply();
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  let removeShutdown = () =&gt; {};
  if (enableGracefulShutdown) {
    removeShutdown = installGracefulShutdown({
      io,
      httpServer,
      adapterHandle,
      pendingOps,
    });
  }

  return {
    io,
    httpServer,
    adapterHandle,
    metrics,
    close: async () =&gt; {
      removeShutdown();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      await adapterHandle.close();
    },
  };
}</code></pre>

<p><strong>3. Kết quả chạy nghiệm thu toàn bộ (<code>node chay/io-lab-5/giai/kiem-thu.mjs all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 5 ===

[Nhiem vu 3] Redis adapter &amp; 4 method Adapter API xuyen 3 worker (Bai 5.1, 5.2)
  3a Broadcast W2-&gt;lab:A201: adapter=RedisAdapter localRoom=2 received=6/6 -&gt; OK
  3b fetchSockets &amp; RemoteSocket: local=2 cluster=6 peerW2Online=true remote.on=undefined dataMutated=false -&gt; OK
  3c socketsJoin/Leave (3 tab): afterJoin=3/3 afterLeave=0/3 -&gt; OK
  3d disconnectSockets(true): disconnected=3/3 serverReason=3/3 activeFalse=3/3 reconnects=0 leakedMsgs=0 -&gt; OK
  3e serverSideEmitWithAck: healthy(complete=true, workers=3, total=6) slowW3(complete=false, partialWorkers=2) -&gt; OK
  =&gt; Ket qua Nhiem vu 3: PASS

[Nhiem vu 4] Failure mode Redis, tranh gan muon mat room &amp; health check (Bai 5.3)
  4a Chong gan muon &amp; fallback: before=1/1 afterLateStart=1/1 roomSize=1 health=fallback-in-memory(degraded=true) failFast=true -&gt; OK
  4b Redis CLIENT PAUSE 450ms: A(local)=20/20 B(viaRedis)=20/20 lost=0 -&gt; OK
  4c Redis restart: preB=5/5 localDuringDown=5/5 downHealth=redis-disconnected upHealth=ok postB=10/10 missingErrWarn=0 -&gt; OK
  =&gt; Ket qua Nhiem vu 4: PASS

[Nhiem vu 5] Graceful shutdown (SIGTERM) &amp; per-worker metrics (Bai 5.4)
  5a Graceful SIGTERM: exitCode=0 signal=null pendingOpDone=true transportClose=6/6 autoReconnecting=6/6 -&gt; OK
  5b Per-worker metrics &amp; balance: connected=6 in=12 out=12 balance([100,100,100])=1 balance([150,0,150])=Infinity balance([120,40,80])=3 -&gt; OK
  =&gt; Ket qua Nhiem vu 5: PASS

[Nhiem vu 6] Trao adapter bang 1 dong cau hinh &amp; 3 cau hoi chon adapter (Bai 5.5)
  6a Config swap log: memory=Adapter(deg=false) redisLive=RedisAdapter(deg=false) redisDead=Adapter(deg=true) -&gt; OK
  6b Decision engine: single=memory oneBoxCluster=cluster multiWithRedis=redis multiPgModest=postgres multiPg10KBTable=postgres multiPgHeavy=redis -&gt; OK
  =&gt; Ket qua Nhiem vu 6: PASS

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Vì sao mỗi quyết định thiết kế đều quan trọng:</strong></p>
<ul>
<li><strong>Chờ kết nối Redis có timeout trước <code>listen()</code></strong> loại bỏ tận gốc lỗi tranh chấp khi socket đã vào room trên adapter in-memory rồi bị <code>io.adapter(...)</code> gắn muộn xoá trắng; tách cờ <code>startupPhase</code> khỏi retry lúc chạy thật giúp worker tự hồi phục nhanh khi Redis restart sau khi đã lên ổn định.</li>
<li><strong>Tách <code>pubClient</code> và <code>subClient</code> kèm listener <code>'error'</code> độc lập</strong> tránh lỗi lệnh ở chế độ subscriber và diệt sạch cơn bão cảnh báo <code>missing 'error' handler</code> đo thấy ở Nhiệm vụ 1.</li>
<li><strong>Trả <code>complete: false</code> cùng mảng <code>err.responses</code> ở <code>collectClusterStats()</code></strong> khớp đúng hành vi thật của <code>@socket.io/redis-adapter</code> 8.3.0 (đo ở Bài 5.2), giúp dashboard giám sát biết số liệu đang thiếu thay vì hiện số 0 giả hoặc tưởng tổng thiếu là tổng đủ.</li>
<li><strong>Gọi <code>io.close()</code> trước khi xả <code>pendingOps</code> và đóng Redis</strong> lập tức cắt kết nối WebSocket bằng lý do <code>"transport close"</code> để client tự nối sang worker khoẻ còn worker cũ hoàn tất ghi DB dở dang rồi thoát mã <code>0</code> gọn gàng trước hạn <code>SIGKILL</code> của Docker/Kubernetes.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đã xong bài chuẩn? Thử ba mở rộng khó hơn ngay trên mã lời giải của bạn:</p>
<ol>
<li><strong>Mô phỏng lệch tải sau deploy cuốn chiếu (Thử thách tự thiết kế — Bài 5.4 &amp; 2.3):</strong> Mở rộng <code>do-cum-redis.mjs</code> với 30 client chia đều sang 3 worker (10/worker). Thử thách này cần bạn tự thiết kế cách định tuyến dính theo một trong hai hướng: (a) viết một HTTP reverse proxy nhỏ bằng Node định tuyến theo hàm băm <code>?userId=...</code> trên query string (hoặc cookie sticky) về một worker khoẻ, hoặc (b) mô phỏng đơn giản hơn bằng cách để chính script kiểm thử nối thẳng từng client vào cổng worker được phân bổ và chuyển sang các worker còn sống khi gặp sự kiện <code>disconnect</code>. Gửi <code>SIGTERM</code> cho Worker 2 để 10 client dồn sang Worker 1 và 3 (<code>[15, 0, 15]</code>), bật lại Worker 2, đo <code>computeClusterBalance()</code> sau 5 giây, rồi thêm cơ chế tái cân bằng có jitter tránh bão reconnect. <em>Đạt khi:</em> script tái hiện được <code>ratio = Infinity</code> ngay khi Worker 2 lên lại và kéo <code>ratio &lt;= 1.5</code> sau bước tái cân bằng.</li>
<li><strong>Cặp cổng kiểm sức khoẻ HTTP <code>/livez</code> vs <code>/readyz</code> (Bài 5.3 &amp; 5.4):</strong> Gắn thêm hai route HTTP: <code>/livez</code> trả <code>200</code> chừng nào tiến trình còn sống, còn <code>/readyz</code> trả <code>503</code> ngay khi <code>getAdapterHealth().degraded === true</code> ở chế độ cụm nghiêm ngặt. Thử vừa pause vừa restart Redis ở cổng <code>19186</code>. <em>Đạt khi:</em> <code>/readyz</code> tự lật <code>200 -&gt; 503 -&gt; 200</code> xuyên qua cú restart Redis trong khi <code>/livez</code> giữ nguyên <code>200</code>.</li>
<li><strong>Đào sâu sharded pub/sub &amp; Redis Streams đọc bù (Bài 5.3 &amp; 5.5):</strong> Đọc định nghĩa <code>createShardedAdapter</code> trong <code>node_modules/@socket.io/redis-adapter/dist/sharded-adapter.d.ts</code> và so sánh mô hình <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> của Redis 7 với <code>PUBLISH</code>/<code>PSUBSCRIBE</code> cổ điển (nơi mọi worker nhận mọi gói rồi tự lọc). Viết một ghi chú kỹ thuật phân tích khi nào nên nâng cấp lên <code>createShardedAdapter</code> (Redis Cluster) hoặc <code>@socket.io/redis-streams-adapter</code> (đọc bù khi Redis gián đoạn ngắn — liên hệ <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 Stream</a>). <em>Đạt khi:</em> ghi chú nêu rõ đánh đổi về CPU lọc tin, tương thích Redis Cluster và khả năng replay.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở các nhóm backend Node.js dùng Socket.IO (kể cả phỏng vấn OJT/Junior tại công ty outsourcing lẫn product), mở rộng từ 1 tiến trình lên nhiều bản sao sau Nginx hoặc Kubernetes là chủ đề hỏi rất gắt vì hầu hết lỗi cụm đều tàng hình trên <code>localhost</code>. Bài lab này bám sát ba ticket thật đi làm hay gặp nhất: vá lỗi "50–75% người dùng bị mất tin nhắn chat sau khi scale lên nhiều pod", xây tính năng bảo mật "Đăng xuất khỏi mọi thiết bị" xuyên cụm, và xử lý lỗi "deploy cuốn chiếu trên Kubernetes cứ treo 10–30 giây rồi ăn <code>SIGKILL</code>".</p>
<ul>
<li><strong>Câu hỏi 1: "Bên mình đã bật sticky sessions trên Nginx cho 4 pod Socket.IO rồi, tại sao hai người trong cùng phòng chat vẫn có lúc người này gửi người kia không nhận?"</strong><br><em>Trả lời mẫu:</em> Sticky sessions chỉ giữ quá trình bắt tay HTTP long-polling và nâng cấp WebSocket của một client nằm cố định trên một worker để Engine.IO không báo HTTP 400. Nó <em>không</em> chuyển tiếp broadcast giữa các worker. Không có adapter như <code>@socket.io/redis-adapter</code>, <code>io.to(room).emit()</code> chỉ phát tới các socket nằm trong RAM của worker hiện tại (~1/4 phòng). Chạy cụm bắt buộc cần <strong>cả hai</strong> (sticky sessions + adapter), và nên log <code>io.of('/').adapter.constructor.name</code> lúc khởi động để bắt cấu hình sai âm thầm.</li>
<li><strong>Câu hỏi 2: "Khi người dùng đổi mật khẩu hoặc bị admin khoá tài khoản, mình đã thu hồi refresh token trong DB và đưa JWT vào blacklist trên Redis. Như vậy đã đủ an toàn cho Socket.IO chưa?"</strong><br><em>Trả lời mẫu:</em> Chưa đủ. Thu hồi token chỉ chặn lần bắt tay <em>tiếp theo</em>, còn một kết nối WebSocket đã xác thực từ trước vẫn mở hàng giờ và tiếp tục nhận sự kiện từ các phòng nó đã join. Phải làm đủ hai nửa: thu hồi token ở tầng auth <strong>và</strong> gọi <code>io.in('user:' + userId).disconnectSockets(true)</code> xuyên cụm để mọi worker cắt ngay tất cả tab của user đó với lý do <code>"io server disconnect"</code> (đồng thời đặt <code>socket.active = false</code> để client không tự nối lại).</li>
<li><strong>Câu hỏi 3: "Làm sao chẩn đoán và sửa một worker Socket.IO cứ bị treo 10–30 giây mỗi lần deploy rồi bị <code>SIGKILL</code>?"</strong><br><em>Trả lời mẫu:</em> Thủ phạm phổ biến nhất là gọi <code>httpServer.close()</code> mà chưa gọi <code>io.close()</code> — HTTP server đứng chờ các kết nối WebSocket dài hạn tự đóng, mà chúng không tự đóng nên callback không bao giờ chạy. Trong handler <code>SIGTERM</code>, phải gọi <code>io.close()</code> trước (client nhận <code>"transport close"</code> và tự nối ngay sang pod còn sống), chờ các tác vụ DB đang chạy dở với một giới hạn timeout, đóng Redis/DB rồi <code>process.exit(0)</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Redis adapter (bộ chuyển tiếp Redis)</span><span class="v">Cầu nối broadcast và RPC giữa nhiều worker qua Redis pub/sub (dùng hai kết nối <code>pubClient</code>/<code>subClient</code> tách biệt, đóng gói MessagePack).</span></div>
<div class="kv"><span class="k">Worker-local lie (hàm cục bộ nói dối)</span><span class="v">Các API chỉ đọc RAM một tiến trình như <code>io.of('/').sockets.size</code> hay <code>adapter.rooms.get()</code> trả về ~1/N sự thật trong cụm mà không báo lỗi.</span></div>
<div class="kv"><span class="k">RemoteSocket (tay cầm socket ở xa)</span><span class="v">Đối tượng trả về từ <code>await io.fetchSockets()</code>: chỉ gửi được mệnh lệnh (<code>emit/join/leave/disconnect</code>) và đọc bản chụp <code>data</code>, không có <code>.on()</code>.</span></div>
<div class="kv"><span class="k">serverSideEmitWithAck (RPC giữa các worker)</span><span class="v">Hỏi mọi worker <em>khác</em> (không gồm người gửi); khi có worker quá giờ sẽ ném lỗi kèm kết quả đã về nằm trong <code>err.responses</code>.</span></div>
<div class="kv"><span class="k">disconnectSockets(true) (ngắt toàn cụm)</span><span class="v">Nửa còn lại của "đăng xuất mọi nơi": cắt mọi tab trên mọi worker với lý do <code>"io server disconnect"</code> và đặt <code>socket.active = false</code>.</span></div>
<div class="kv"><span class="k">Late-attach room wipe (gắn muộn xoá room)</span><span class="v">Gọi <code>io.adapter(...)</code> sau khi client đã nối vào room làm tráo một adapter rỗng mới tinh, âm thầm xoá sạch thành viên room.</span></div>
<div class="kv"><span class="k">Graceful shutdown (tắt tử tế)</span><span class="v">Xử lý <code>SIGTERM</code> theo thứ tự: <code>io.close()</code> trước → xả việc dở dang có timeout → đóng Redis/DB → thoát mã <code>0</code> trước hạn <code>SIGKILL</code>.</span></div>
<div class="kv"><span class="k">worker_socket_balance (độ cân bằng socket)</span><span class="v">Tỉ lệ <code>max / min</code> số kết nối giữa các worker; vượt quá <code>2</code> (hoặc <code>Infinity</code> sau khi restart một worker sticky) là dấu hiệu lệch tải.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sticky sessions và Redis adapter giải hai nửa khác nhau của cluster: sticky giữ cú bắt tay của một client trên một worker (tránh HTTP 400), còn Redis adapter chở broadcast và lệnh cụm đi xuyên worker qua kênh pub/sub MessagePack (<code>socket.io#/#room#</code>, <code>socket.io#/#</code>).</li>
<li>Trong chế độ nhiều worker, đừng tin <code>io.of('/').sockets.size</code>, <code>adapter.rooms.get()</code> cục bộ hay vòng lặp socket cục bộ — hãy dùng <code>fetchSockets()</code>, <code>socketsJoin()</code>/<code>socketsLeave()</code>, <code>disconnectSockets(true)</code> và <code>serverSideEmitWithAck()</code> (luôn cộng thêm worker hiện tại và xử lý <code>err.responses</code> khi quá giờ).</li>
<li>Luôn chờ kết nối Redis khởi động có timeout <em>trước</em> khi <code>listen()</code> (chặn lỗi gắn muộn xoá room), gắn listener <code>'error'</code> lên cả <code>pubClient</code> lẫn <code>subClient</code>, phân biệt <code>CLIENT PAUSE</code> với restart, và xuất <code>getAdapterHealth()</code> để không bao giờ suy giảm âm thầm.</li>
<li>Áp đúng checklist 5 bước trước khi bật Worker 2 — luyện trực tiếp gắn Redis adapter (bước 2), metrics cân bằng từng worker (bước 4) và tắt tử tế gọi <code>io.close()</code> trước trên <code>SIGTERM</code> (bước 5) trên nền sticky sessions (bước 1, Lab 2) và state theo <code>userId</code> (bước 3, Lab 4).</li>
<li>Chọn adapter đơn giản nhất đúng với hạ tầng hôm nay theo 3 câu hỏi Bài 5.5 (<code>memory</code> → <code>cluster</code> → <code>redis</code> hoặc <code>postgres</code>, nhớ bảng <code>socket_io_attachments</code> nếu gửi tin &gt; 8 KB trên Postgres), và luôn log <code>{ configured, actual, degraded }</code> lúc khởi động.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tài liệu gốc về kiến trúc nhiều node, Redis/Cluster/Postgres adapter, sticky sessions và graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Chi tiết chữ ký hàm và lưu ý cho fetchSockets, RemoteSocket, socketsJoin/Leave, disconnectSockets, serverSideEmit và io.close().</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Các lý do ngắt kết nối ("io server disconnect" vs "transport close") và cách socket.active quyết định tự nối lại khi deploy cuốn chiếu.</span></span>
</a>
</div>
`,
};
