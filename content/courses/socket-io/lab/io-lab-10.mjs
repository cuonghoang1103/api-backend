/**
 * socket-io — 🧪 Lab 10 — Realtime Diagnosis Cookbook: Q1–Q4 Tree & Cluster Triage (LabFlow) / 🧪 Lab 10 — Sách công thức chẩn đoán: Cây Q1–Q4 & 3 lỗi cụm (LabFlow)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-10.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-10/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 10 — Realtime Diagnosis Cookbook: Q1–Q4 Tree & Cluster Triage (LabFlow)|||🧪 Lab 10 — Sách công thức chẩn đoán: Cây Q1–Q4 & 3 lỗi cụm (LabFlow)",
  slug: "io-lab-10",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xây bộ dò cây quyết định Q1–Q4 trên Socket.IO 4.8.3 thật, rồi chẩn đoán và vá 4 nhóm sự cố Chương 10 cho LabFlow Live Desk: Q1 (auth frame 44, thiếu next(), proxy gỡ Upgrade + tryAllTransports, bẫy hố đen socket.connected, curl handshake), Q2 (đọc khung dây có tiền tố Engine.IO 0/40/42/44/451-, sai hoa thường/namespace, chặn room thread:undefined, chuẩn hoá payload BigInt/Map/Set/circular), Q3–Q4 (race gắn listener sau await, cleanup React StrictMode, silent Promise rejection hoàn trả hàng đợi, reducer bất biến), và 3 lỗi cụm trên Redis thật (adapter 1/N + /health/socket + PSUBSCRIBE, polling HTTP 400 Session ID unknown, presence nhấp nháy SADD/SREM/SCARD).",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Hands-on Lab · Realtime Diagnosis Cookbook: Q1–Q4 Decision Tree &amp; Cluster Triage</span>
<h2>Diagnosing and fixing LabFlow Live Desk incidents with the Q1–Q4 decision tree and cluster triage tools</h2>
<p class="lead">After shipping the IoT Device Gateway in Sprint 9, your team prepares <strong>LabFlow Live Desk (Sprint 10)</strong> for final SWP391 demo and OJT handoff — and five look-alike realtime tickets hit the on-call channel at once. Students report "chat messages never show up", "the app says connected while my messages vanish", "closing one tab flickers me offline", and "after scaling to three workers, two-thirds of the class stop receiving announcements". Instead of scattering 40 random <code>console.log</code> calls and guessing for hours, you will build a real Q1–Q4 decision-tree probe over <code>socket.io</code> 4.8.3 and diagnose then fix four real incident groups covering every branch of Chapter 10: Q1 connection and proxy upgrades, Q2 wire frames and room/payload bugs, Q3–Q4 handler timing and silent async failures, and all three cluster-only bugs against a real local Redis server.</p>

<h3>🎬 Scenario</h3>
<p>Continuing our shared course project from <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> through <a href="/courses/socket-io/learn?lessonSlug=io-lab-9">Lab 9</a>, you are the backend engineer on call for <strong>LabFlow Live Desk (Sprint 10 — On-Call Diagnosis Drill)</strong>. Five urgent tickets landed in Slack right before the demo, and on the surface all five sound like "Socket.IO is broken":</p>
<ul>
<li><strong>Ticket 1 (Build the Q1–Q4 decision-tree probe — Lesson 10.1):</strong> The team keeps turning on <code>DEBUG="socket.io*"</code> and spamming logs whenever chat breaks. Build <code>chan-doan-cay.mjs</code> to walk five planted-bug scenarios (<code>none</code>, <code>q1</code>, <code>q2</code>, <code>q3</code>, <code>q4</code>) in order, stop at the first red question, prove why raw wire debug logs are blind to a listener typo at Q3, and map symptoms to starting questions.</li>
<li><strong>Ticket 2 (Q1: Client connected? — Lesson 10.2):</strong> Valid students hang silently on connect because an auth middleware branch forgot <code>next()</code> while the server logs zero connect/reject events; clients behind a campus proxy that strips the <code>Upgrade</code> header loop <code>websocket error</code> forever instead of falling back to polling (mirroring a real bug in <code>cuongthai.com</code>); and when a laptop enters a TCP blackhole, the UI trusts <code>socket.connected === true</code> and drops messages silently until <code>ping timeout</code>.</li>
<li><strong>Ticket 3 (Q2: Event on wire? — Lesson 10.3):</strong> Wire frames are unreadable to junior teammates; one chat screen receives <code>42/chat,["chat:new-message",...]</code> on the wire yet runs zero handlers because of wrong casing and wrong namespace; another feature emits to <code>thread:undefined</code> (<code>room size = 0</code>) with zero compiler warning; and a rich analytics emit throws on <code>BigInt</code>/circular refs while silently mangling <code>Map</code>, <code>Set</code>, and <code>NaN</code>.</li>
<li><strong>Ticket 4 (Q3 &amp; Q4: Handler and side effect — Lesson 10.4):</strong> A client awaits profile loading before calling <code>socket.on('lab:welcome', ...)</code> and misses every server greeting; React StrictMode leaves two open sockets and fires notices twice because cleanup passes a fresh arrow function to <code>off()</code> and omits <code>disconnect()</code>; a matchmaking handler pops a waiting student from the queue before an unguarded async DB call fails (losing the waiting student and returning a fake <code>ok: true</code>); and the chat reducer mutates the array with <code>push()</code> so React skips re-rendering.</li>
<li><strong>Ticket 5 (Cluster-only bugs — Lesson 10.5):</strong> Locally with one worker everything passes, but on a 3-worker cluster: (1) only 1/3 students receive announcements because workers fell back to the in-memory <code>Adapter</code> and Redis <code>PSUBSCRIBE 'socket.io#*'</code> is silent; (2) polling clients hit <code>HTTP 400 "Session ID unknown"</code> under round-robin (and also under <code>hash &#36;cookie_io</code> because the first handshake has no cookie); and (3) closing Tab A on Worker 0 flashes a user <code>offline</code> even while Tab B stays open on Worker 1.</li>
</ul>
<p><strong>How the 5 tickets map to Tasks 1–6:</strong> Ticket 1 is a standalone decision-tree probe you complete in <strong>Task 2</strong> (<code>chan-doan-cay.mjs</code>). Tickets 2–5 map 1-to-1 to the <strong>4 incident groups</strong> that <code>kiem-thu.mjs diagnose</code> inspects in <strong>Task 1</strong> (<code>0/4 PASS</code>) and that you repair one by one in <strong>Tasks 3–6</strong>.</p>

<div class="note-ct"><strong>Real cuongthai.com incidents mirrored in this lab:</strong> Every single bug in Sprint 10 comes straight from real measurements and git history of <strong>cuongthai.com</strong> documented in Lessons 10.1–10.5: the five historical commits mapped across Q1–Q4 (<code>110097d08</code> offline forever at Q1, <code>0852eb4ed</code> &amp; <code>82084b1e2</code> empty room / late adapter at Q2, <code>8a87e3298</code> duplicate handler at Q3, <code>3981e9a00</code> wrong audience side effect at Q4); the real bug in <code>frontend/src/lib/socket.ts:117</code> setting <code>transports: ['websocket', 'polling']</code> without <code>tryAllTransports: true</code> plus zero logger calls in <code>messaging.socket.ts:372-409</code>; the 21 template-interpolated room emits where <code>tsc --strict</code> reports 0 errors on <code>user:&#36;{order.userId}</code>; the real unguarded <code>await</code> after <code>hang.shift()</code> in <code>src/socket/doiKhang.socket.ts:524</code> (<code>dk:ghep</code>); the real Nginx test proving <code>hash &#36;cookie_io</code> only connects 7/20 polling clients vs. 20/20 on <code>ip_hash</code>; and the real local <code>io.sockets.sockets</code> scan + <code>onlineUserIds</code> Set in <code>src/socket/messaging.socket.ts:610-616</code>.</div>

<p><strong>Everyday mental model:</strong> Think of the <strong>Q1–Q4 decision tree</strong> like testing a dead desk lamp with a voltmeter at four checkpoints instead of replacing random parts: Q1 checks if power reaches the wall outlet (is the client connected?); Q2 checks if current travels through the cord (is frame <code>42[...]</code> on the wire?); Q3 checks if the switch actually clicks (did the handler fire?); and Q4 checks if the bulb itself lights up (did the DB write / room emit / UI state actually change?). Think of the <strong><code>socket.connected</code> trap</strong> like a phone still showing full Wi-Fi bars for 60 seconds after your train enters a tunnel — it is a stale local guess until the heartbeat times out. Think of <strong>Redis <code>PSUBSCRIBE 'socket.io#*'</code></strong> like plugging a headset directly into the company switchboard connecting branch offices: if you hear nothing on the switchboard when Branch 0 broadcasts, the switchboard cable (Redis adapter) is unplugged. Finally, think of <strong><code>hash &#36;cookie_io</code> failing on polling</strong> like a receptionist sorting first-time visitors by the name badge they only receive <em>after</em> entering a room — without a badge on arrival, they get sent randomly and their second step knocks on the wrong door.</p>

<p><strong>Security and operational risk angle:</strong> Poor diagnosis hygiene creates four real production hazards. First, <strong>process-wide DoS via unhandled Promise rejection</strong>: an async Socket.IO handler without <code>try/catch</code> can crash the Node.js process on a single malformed DB constraint, disconnecting every online user at once (or, when masked by a global <code>unhandledRejection</code> listener, leave clients hanging and corrupt in-memory queues). Second, <strong>internal topology leakage on <code>/health/socket</code></strong>: health endpoints exposing PIDs, connected counts, and adapter names must stay internal (never exposed publicly through Nginx without auth). Third, <strong><code>user:undefined</code> room collision</strong>: if a bug interpolates <code>undefined</code> into a room name and any broken client ever joins <code>user:undefined</code>, private notifications leak across users. Fourth, <strong>spoofed presence</strong>: trusting client-side <code>socket.connected</code> or client-reported status lets a frozen or malicious client falsify online presence — server-side Redis state must remain the source of truth.</p>

<p><strong>Chapter 10 lessons practiced in this lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">10.1 Decision tree</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">10.2 Q1: Is the client connected?</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-3-q2">10.3 Q2: Is the event on the wire?</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-4-q34">10.4 Q3 and Q4: Handler and side effect</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">10.5 Cluster-specific bugs</a>. <em>Related lessons:</em> <a href="/courses/socket-io/learn?lessonSlug=io-0-3-tren-day">0.3 Wire packets</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">1.1 Connect races</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2 Disconnect reasons</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4 Auth middleware</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">2.2 pingInterval &amp; pingTimeout</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">2.3 Sticky sessions</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">2.4 curl diagnostics</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">4.3 Multi-tab presence</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1 Redis adapter</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2 Adapter API</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3 Redis failure modes</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging 1.1 Methodical loop</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-3-javascript">Debugging 2.3 Async traces &amp; rejected promises</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-11-4-phuong-phap">Networking 11.4 Layer-by-layer checklist</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 WebSocket frames</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 WebSocket Upgrade</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 Upstream hashing</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, <a href="/courses/react/learn?lessonSlug=rx-2-3-object-array">React 2.3 Immutable updates</a>, <a href="/courses/react/learn?lessonSlug=rx-4-1-use-effect">React 4.1 useEffect &amp; StrictMode</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 Structured logs</a>, <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication 5.5 Refresh races</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2 Multi-instance health checks</a>. (What survived measurement across the whole course is summarized next in <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">Chapter 11 — Lesson 11.1</a>.) <strong>Estimated time:</strong> 75–105 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 4 incident groups</span><span class="lz-d">Run <code>kiem-thu.mjs diagnose</code> on the untouched starter, inspect <code>0/4 PASS</code>, and map every failing symptom to Lessons 10.1–10.5.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Build the Q1–Q4 tree probe</span><span class="lz-d">Finish <code>chan-doan-cay.mjs</code> (port <code>19151</code>): stop at the first red question across 5 cases and prove <code>DEBUG</code> blindness at Q3.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Fix Q1 connect &amp; blackhole</span><span class="lz-d">Unblock valid auth handshakes, add structured server logs and <code>/health/socket</code>, enable polling fallback behind Upgrade proxies, verify delivery over blackholes, and probe with <code>curl</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Fix Q2 wire, rooms &amp; payloads</span><span class="lz-d">Parse Engine.IO-prefixed wire frames (<code>0</code>/<code>40</code>/<code>42</code>/<code>44</code>/<code>451-</code>), fix namespace &amp; casing, reject <code>thread:undefined</code>, and sanitize <code>BigInt</code>/<code>Map</code>/<code>Set</code>/circular payloads.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fix Q3 &amp; Q4 handlers/effects</span><span class="lz-d">Register listeners synchronously, clean up StrictMode sockets, guard async DB writes with queue rollback, and update FE arrays immutably.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Fix 3 real cluster bugs</span><span class="lz-d">Connect 3 workers via Redis adapter + verify <code>PSUBSCRIBE</code>, fix polling HTTP 400 sticky routing, and move multi-worker presence to shared Redis state.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Q4 — Side effect layer</span><span class="lz-v">Database writes (guarded <code>try/catch</code> + queue rollback), room membership (<code>buildRoomName</code> rejects <code>undefined</code>), Redis presence (<code>SADD</code>/<code>SREM</code>/<code>SCARD</code>), and React immutable state (<code>[...prev, msg]</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Q3 — Handler execution layer</span><span class="lz-v">Exact event name &amp; namespace, synchronous registration before <code>await</code>, and clean React StrictMode teardown (<code>socket.off(sameFn)</code> + <code>socket.disconnect()</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Q2 — Wire &amp; cluster fanout layer</span><span class="lz-v">Engine.IO-prefixed wire frames (<code>42[...]</code>, <code>42/chat,[...]</code>, <code>451-[...]</code>), pre-emit room-size logging, safe payload serialization, and Redis Pub/Sub (<code>PSUBSCRIBE 'socket.io#*'</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Q1 — Connection &amp; transport layer</span><span class="lz-v">HTTP handshake (<code>curl</code> 200 OPEN / 101 WS), <code>tryAllTransports: true</code> fallback behind Upgrade-stripping proxies, frame <code>44{"message":...}</code> auth rejections, sticky polling, and heartbeat/ack detection over TCP blackholes.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to:</p>
<ul>
<li>Isolate any realtime bug in minutes using the ordered Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4 decision tree, stopping at the first failing layer instead of scattering blind <code>console.log</code> lines.</li>
<li>Verify Q1 connectivity systematically via <code>curl</code> handshake checks, <code>/health/socket</code>, structured auth/connect logs, frame <code>44</code> rejection analysis, <code>tryAllTransports: true</code> fallback behind Upgrade-stripping proxies, and ack-based checks that avoid the <code>socket.connected</code> blackhole trap.</li>
<li>Decode Engine.IO and Socket.IO wire frames to separate Q2 receive-side bugs (casing/namespace), emit-side bugs (<code>thread:undefined</code> / empty rooms), and serialization bugs (<code>BigInt</code>, circular references, <code>Map</code>/<code>Set</code>, <code>NaN</code>).</li>
<li>Eliminate Q3 and Q4 failures caused by late listener registration, React StrictMode socket leaks, silent async Promise rejections that drop queued users, and in-place array mutations that break React re-rendering.</li>
<li>Reproduce and fix all three cluster-specific bugs locally on one machine with a real Redis server: 1/N missing broadcasts verified via <code>/health/socket</code> + <code>PSUBSCRIBE 'socket.io#*'</code>, polling HTTP 400 <code>"Session ID unknown"</code> sticky routing, and multi-worker presence flickering using Redis <code>SADD</code>/<code>SREM</code>/<code>SCARD</code>.</li>
</ul>
<div class="callout ok"><p><strong>Done when (entire lab):</strong></p>
<ul>
<li>Task 1: running <code>node chay/io-lab-10/khoi-dau/kiem-thu.mjs diagnose</code> on the untouched starter prints <code>0/4 nhiem vu PASS</code>, and you complete the 12-row diagnosis table (<code>[3a]</code>–<code>[6c]</code>: symptom, failing Q layer, root cause) before editing.</li>
<li>Task 2: running your completed <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> matches every line of <code>chay/io-lab-10/giai/task2-chan-doan-cay.txt</code> verbatim (<code>TONG KET CAY: none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</code> and <code>5/5 dung</code>).</li>
<li>Tasks 3–6: running <code>node chay/io-lab-10/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>, and running <code>node chay/io-lab-10/khoi-dau/chay-probe.mjs --self-check</code> confirms HTTP 200 OPEN handshake + JSON <code>/health/socket</code>.</li>
<li>All scripts use only local ports <code>19151–19168</code> (inside <code>19150–19199</code>), require no browser or Docker (only Node 22+ and local <code>redis-server</code> on <code>PATH</code> for Task 6), and exit cleanly leaving zero background processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>System requirements:</strong> <strong>Node.js 22+</strong> (all lab files use native <code>.mjs</code> ES modules, so they run directly on Node 22+ with zero flags) and <code>redis-server</code> on <code>PATH</code> (Task 6 spawns a temporary local Redis on port <code>19160</code> via <code>cong-cu/redis-tam.mjs</code> and shuts it down automatically). No browser or Docker is required. Every expected output below was captured live on the authoring machine (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>ioredis</code> 5.11.1, <code>redis-server</code> 8.2.2) — your machine may differ in execution time and random <code>sid</code>/PID values (which our probe normalizes), while every diagnostic check and summary line is 100% deterministic.</p>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-10/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-10 starter kit (4 starter files + 1 shared helper)
mkdir -p lab-io-10 &amp;&amp; cd lab-io-10
mkdir -p chay/io-lab-10/khoi-dau cong-cu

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

cat &gt; chay/io-lab-10/khoi-dau/chan-doan-cay.mjs &lt;&lt;'EOF'
// chay/io-lab-10/khoi-dau/chan-doan-cay.mjs — KHUNG KHỞI ĐẦU Nhiệm vụ 2 (Bài 10.1: Cây quyết định Q1 -&gt; Q4)
// Nhiệm vụ của bạn: hoàn thành 3 chỗ TODO (checkQ1, runDecisionTree, mapSymptomToStartQuestion)
// để script chạy qua 5 kịch bản (none, q1, q2, q3, q4) và dừng đúng câu hỏi đỏ đầu tiên.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

const PORT = 19151;
const VALID_TOKEN = 'labflow-jwt-valid';

const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: chan-doan-cay.mjs vượt quá 25s');
  process.exit(1);
}, 25_000);
killTimer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const EIO_CODE = { open: '0', close: '1', ping: '2', pong: '3', message: '4', upgrade: '5', noop: '6' };
export function formatWireFrame(pkt) {
  const prefix = EIO_CODE[pkt?.type] ?? '?';
  return prefix + (pkt?.data ?? '');
}

async function startScenarioServer(bugMode) {
  const dbRows = [];
  const rawWireLog = [];
  const server = http.createServer();
  const io = new Server(server, { transports: ['websocket'] });

  io.use((socket, next) =&gt; {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No authentication token provided'));
    if (token !== VALID_TOKEN) return next(new Error('Invalid session'));
    socket.data.user = socket.handshake.auth.user || 'unknown';
    next();
  });

  io.on('connection', (socket) =&gt; {
    socket.join('thread:42');

    socket.on('chat:send', async (payload, ack) =&gt; {
      const insertRow = async () =&gt; {
        await sleep(15);
        if (bugMode === 'q4') {
          throw new Error('DB_CONSTRAINT_FAILED: thread_id foreign key');
        }
        const row = { id: dbRows.length + 1, threadId: payload.threadId, text: payload.text };
        dbRows.push(row);
        return row;
      };

      const targetRoom = bugMode === 'q2'
        ? &#96;thread:&#36;{payload.thread_id}&#96;
        : &#96;thread:&#36;{payload.threadId}&#96;;

      if (bugMode === 'q4') {
        insertRow().catch(() =&gt; {});
        rawWireLog.push(&#96;server-emit room=&#36;{targetRoom} event=chat:new-message&#96;);
        io.to(targetRoom).emit('chat:new-message', { threadId: payload.threadId, text: payload.text });
        if (typeof ack === 'function') ack({ ok: true, id: 99 });
        return;
      }

      const row = await insertRow();
      rawWireLog.push(&#96;server-emit room=&#36;{targetRoom} event=chat:new-message&#96;);
      io.to(targetRoom).emit('chat:new-message', { threadId: row.threadId, text: row.text });
      if (typeof ack === 'function') ack({ ok: true, id: row.id });
    });
  });

  await new Promise((resolve) =&gt; server.listen(PORT, '127.0.0.1', resolve));

  return {
    io,
    dbRows,
    rawWireLog,
    async close() {
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
    },
  };
}

// TODO 1: Hoàn thiện checkQ1(url, token)
// - Tạo client kết nối WebSocket (reconnection: false, timeout: 1500, auth: token ? { token, user: 'Nam' } : { user: 'Nam' }).
// - Gắn bộ nghe engine 'packet' để gom mọi khung dây qua formatWireFrame(pkt) vào mảng wireFrames.
// - Lắng nghe 'connect' (trả { ok: true, transport, socket, wireFrames }) và 'connect_error' (trả { ok: false, error: err.message, socket, wireFrames }).
export async function checkQ1(url, token) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
    timeout: 1500,
    auth: token ? { token, user: 'Nam' } : { user: 'Nam' },
  });
  const wireFrames = [];
  // BUG khởi đầu: không chờ connect/connect_error và không bắt khung trên dây
  await sleep(50);
  return { ok: false, error: 'TODO_CHUA_LAM_Q1', socket, wireFrames };
}

// TODO 2: Hoàn thiện runDecisionTree(bugMode) đi đúng thứ tự Q1 -&gt; Q2 -&gt; Q3 -&gt; Q4 và DỪNG ở câu đỏ đầu tiên
// - Q1 fail =&gt; in &#96;  Q1 FAIL | connect_error="&#36;{namRes.error}" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)&#96; và trả stoppedAt: 'Q1'
// - Q2 fail (không có khung bắt đầu bằng &#96;42["chat:new-message"&#96;) =&gt; in &#96;  Q2 FAIL | ...&#96; và trả stoppedAt: 'Q2'
// - Q3 fail (handlerCount === 0) =&gt; in &#96;  Q3 FAIL | ...&#96; và trả stoppedAt: 'Q3'
// - Q4 fail (srv.dbRows.length === 0) =&gt; in &#96;  Q4 FAIL | ...&#96; và trả stoppedAt: 'Q4'
// - Nếu qua cả 4 câu =&gt; trả stoppedAt: 'NONE'
export async function runDecisionTree(bugMode) {
  const srv = await startScenarioServer(bugMode);
  const url = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
  const lines = [];
  let namRes = null;
  try {
    const namToken = bugMode === 'q1' ? undefined : VALID_TOKEN;
    namRes = await checkQ1(url, namToken);
    if (!namRes.ok) {
      lines.push(&#96;  Q1 FAIL | connect_error="&#36;{namRes.error}" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)&#96;);
      return { bugMode, stoppedAt: 'Q1', lines };
    }
    // BUG khởi đầu: chưa kiểm tra Q2, Q3, Q4
    return { bugMode, stoppedAt: 'TODO', lines };
  } finally {
    if (namRes?.socket) namRes.socket.disconnect();
    await srv.close();
  }
}

// TODO 3: Ánh xạ triệu chứng trong Bảng Bài 10.1 sang điểm bắt đầu ('Q1' | 'Q2' | 'Q3' | 'Q4')
export function mapSymptomToStartQuestion(symptomKey) {
  // BUG khởi đầu: luôn trả Q1 bất kể triệu chứng
  return symptomKey ? 'Q1' : 'UNKNOWN';
}

async function main() {
  console.log('=== [Task 2] CAY QUYET DINH Q1 -&gt; Q4 (BAI 10.1) ===');
  const modes = ['none', 'q1', 'q2', 'q3', 'q4'];
  const summary = [];
  let q3Proof = null;

  for (const mode of modes) {
    const res = await runDecisionTree(mode);
    if (mode === 'q3') q3Proof = res;
    summary.push(&#96;&#36;{mode}-&gt;&#36;{res.stoppedAt}&#96;);
    console.log(&#96;&#92;n-- Kich ban loi gai: &#36;{mode} | dung o: &#36;{res.stoppedAt} --&#96;);
    for (const l of res.lines) console.log(l);
  }

  const typoInWire = q3Proof?.wireFrames?.some((f) =&gt; f.includes(q3Proof.listenEvent)) ?? false;
  console.log('&#92;n-- So sanh phan xa bat DEBUG tren loi Q3 --');
  console.log(&#96;  Ten client dang ky ('chat:new_message') xuat hien trong khung day: &#36;{typoInWire ? 1 : 0} lan&#96;);
  console.log('  Ket luan: DEBUG="socket.io*" chi ghi khung gui/nhan, khong ghi ten listener bi go sai.');

  const checks = [
    ['client-not-receiving', 'Q1'],
    ['some-events-missing', 'Q2'],
    ['handler-not-firing', 'Q3'],
    ['handler-runs-no-effect', 'Q4'],
    ['cluster-1-over-n-missing', 'Q2'],
  ];
  const matched = checks.filter(([k, exp]) =&gt; mapSymptomToStartQuestion(k) === exp).length;
  console.log(&#96;&#92;n-- Bang trieu chung -&gt; diem bat dau: &#36;{matched}/&#36;{checks.length} dung --&#96;);
  console.log(&#96;TONG KET CAY: &#36;{summary.join(' | ')}&#96;);
  clearTimeout(killTimer);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-10/khoi-dau/chay-probe.mjs &lt;&lt;'EOF'
// chay/io-lab-10/giai/chay-probe.mjs — Bật server Q1 + /health/socket trên cổng 19168 để kiểm bằng curl
// Dùng cách 1 (2 terminal): Terminal 1 chạy &#96;node chay/io-lab-10/khoi-dau/chay-probe.mjs&#96;,
//   Terminal 2 chạy &#96;curl -si 'http://127.0.0.1:19168/socket.io/?EIO=4&amp;transport=polling'&#96; và &#96;curl -s http://127.0.0.1:19168/health/socket&#96;.
// Dùng cách 2 (1 lệnh tự chạy + tự tắt): &#96;node chay/io-lab-10/khoi-dau/chay-probe.mjs --self-check&#96;.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createQ1Server } from './labflow-chandoan.mjs';

const execFileAsync = promisify(execFile);
const PORT = 19168;
const srv = await createQ1Server(PORT);

if (process.argv.includes('--self-check')) {
  try {
    const { stdout: h1 } = await execFileAsync('curl', ['--noproxy', '*', '-si', &#96;http://127.0.0.1:&#36;{PORT}/socket.io/?EIO=4&amp;transport=polling&#96;]);
    const { stdout: h2 } = await execFileAsync('curl', ['--noproxy', '*', '-s', &#96;http://127.0.0.1:&#36;{PORT}/health/socket&#96;]);
    const statusLine = h1.split(/&#92;r?&#92;n/)[0];
    const bodyLine = h1.trim().split(/&#92;r?&#92;n/).pop();
    const openObj = JSON.parse(bodyLine.slice(1));
    const healthObj = h2.startsWith('{') ? JSON.parse(h2) : { raw: h2 };

    console.log('=== [Task 3] KIEM TRA HANDSHAKE &amp; HEALTH BANG CURL ===');
    console.log(&#96;GET /socket.io/?EIO=4&amp;transport=polling =&gt; &#36;{statusLine}&#96;);
    console.log(&#96;OPEN frame: upgrades=&#36;{JSON.stringify(openObj.upgrades)} | pingInterval=&#36;{openObj.pingInterval} | pingTimeout=&#36;{openObj.pingTimeout} | sidLen=&#36;{openObj.sid.length}&#96;);
    console.log(&#96;GET /health/socket =&gt; &#36;{JSON.stringify(healthObj.adapter ? { ...healthObj, workerId: '&lt;PID&gt;' } : healthObj)}&#96;);
  } finally {
    await srv.close();
  }
  process.exit(0);
}

console.log(&#96;READY on 127.0.0.1:&#36;{PORT}&#96;);
const shutdown = async () =&gt; {
  await srv.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
setTimeout(shutdown, 15_000).unref();
EOF

cat &gt; chay/io-lab-10/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-lab-10/giai/kiem-thu.mjs — Bộ chẩn đoán &amp; nghiệm thu Lab 10 (KHÔNG SỬA TỆP NÀY)
// Cách chạy:
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs diagnose   (Task 1: chẩn đoán khung khởi đầu)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 3          (Task 3: Q1 — kết nối, proxy, hố đen)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 4          (Task 4: Q2 — khung dây, room, payload)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 5          (Task 5: Q3 &amp; Q4 — handler, async, FE state)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 6          (Task 6: 3 lỗi cụm + Redis tạm)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs all        (Nghiệm thu toàn bộ Tasks 3–6)

import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  VALID_Q1_TOKEN,
  createQ1Server,
  buildResilientClientOptions,
  sendWithDeliveryCheck,
  classifyWireFrame,
  attachChatListener,
  buildRoomName,
  emitToRoomSafe,
  sanitizePayload,
  createSafeWelcomeClient,
  mountNoticeEffect,
  handleMatchRequest,
  appendMessageImmutable,
  attachClusterAdapter,
  chooseStickyStrategy,
  pickProxyWorker,
  createClusterPresence,
} from './labflow-chandoan.mjs';

const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs vượt quá 28s');
  process.exit(1);
}, 28_000);
killTimer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const EIO_CODE = { open: '0', close: '1', ping: '2', pong: '3', message: '4', upgrade: '5', noop: '6' };

function formatWireFrame(pkt) {
  return (EIO_CODE[pkt?.type] ?? '?') + (pkt?.data ?? '');
}

async function httpGetJson(url) {
  const res = await fetch(url);
  if (!res.ok) return { status: res.status, body: null };
  return { status: res.status, body: await res.json() };
}

// ============================================================================
// TASK 3 — Bài 10.2 (Q1: Client có connected không?)
// ============================================================================
async function testTask3() {
  const srv = await createQ1Server(19152);
  let stripProxy = null;
  let blackholeProxy = null;
  const openTcpSockets = new Set();
  const clientsToClose = [];

  try {
    // [3a] Kiểm tra auth 5 nhánh (4 lỗi trả qua frame 44 + 1 hợp lệ không quên next()) + server logs + /health/socket
    const authCases = [
      { label: 'no-token', token: undefined, expectedErr: 'No authentication token provided' },
      { label: 'expired', token: 'expired', expectedErr: 'jwt expired' },
      { label: 'locked', token: 'locked', expectedErr: 'Invalid session' },
      { label: 'revoked', token: 'revoked', expectedErr: 'Session has been invalidated' },
    ];

    let authErrMatched = 0;
    let frame44Count = 0;
    for (const c of authCases) {
      const s = createClient('http://127.0.0.1:19152', {
        transports: ['websocket'],
        reconnection: false,
        timeout: 800,
        auth: c.token ? { token: c.token, user: c.label } : { user: c.label },
      });
      clientsToClose.push(s);
      const frames = [];
      const spy = () =&gt; { s.io?.engine?.on('packet', (p) =&gt; frames.push(formatWireFrame(p))); };
      spy();
      s.io.on('open', spy);

      const err = await new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve({ message: 'timeout' }), 800);
        s.once('connect', () =&gt; { clearTimeout(t); resolve(null); });
        s.once('connect_error', (e) =&gt; { clearTimeout(t); resolve(e); });
      });
      if (err &amp;&amp; err.message === c.expectedErr &amp;&amp; s.active === false) authErrMatched += 1;
      if (frames.some((f) =&gt; f.startsWith('44') &amp;&amp; f.includes(c.expectedErr))) frame44Count += 1;
      s.disconnect();
    }

    // Kiểm client hợp lệ — nếu middleware quên next() sẽ timeout!
    const goodClient = createClient('http://127.0.0.1:19152', {
      transports: ['websocket'],
      reconnection: false,
      timeout: 700,
      auth: { token: VALID_Q1_TOKEN, user: 'Cuong' },
    });
    clientsToClose.push(goodClient);
    const goodConnected = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve(false), 700);
      goodClient.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
      goodClient.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
    });

    const health = await httpGetJson('http://127.0.0.1:19152/health/socket');
    const healthOk = health.status === 200
      &amp;&amp; health.body?.adapter === 'Adapter'
      &amp;&amp; health.body?.connected === 1;

    const rejectLogs = srv.logs.filter((l) =&gt; l.event === 'auth_reject').length;
    const connectLogs = srv.logs.filter((l) =&gt; l.event === 'socket_connected').length;
    goodClient.disconnect();
    await sleep(40);

    const ok3a = authErrMatched === 4 &amp;&amp; frame44Count === 4 &amp;&amp; goodConnected &amp;&amp; rejectLogs &gt;= 4 &amp;&amp; connectLogs &gt;= 1 &amp;&amp; healthOk;

    // [3b] Proxy gỡ header Upgrade (WS trả 400, HTTP polling vẫn đi qua bình thường)
    stripProxy = http.createServer((req, res) =&gt; {
      const proxyReq = http.request(
        {
          hostname: '127.0.0.1',
          port: 19152,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (proxyRes) =&gt; {
          res.writeHead(proxyRes.statusCode, proxyRes.headers);
          proxyRes.pipe(res);
        },
      );
      proxyReq.on('error', () =&gt; {
        if (!res.headersSent) res.writeHead(502);
        res.end();
      });
      req.pipe(proxyReq);
    });
    stripProxy.on('upgrade', (_req, socket) =&gt; {
      socket.write('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
    });
    await new Promise((resolve) =&gt; stripProxy.listen(19153, '127.0.0.1', resolve));

    const opts = buildResilientClientOptions({ token: VALID_Q1_TOKEN, user: 'ProxyUser', timeoutMs: 1200 });
    const proxyClient = createClient('http://127.0.0.1:19153', opts);
    clientsToClose.push(proxyClient);
    let proxyErrCount = 0;
    let firstErrMsg = 'none';
    proxyClient.on('connect_error', (err) =&gt; {
      proxyErrCount += 1;
      if (firstErrMsg === 'none') firstErrMsg = err.message;
    });
    const proxyRes = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve({ connected: false, transport: 'none' }), 900);
      proxyClient.once('connect', () =&gt; {
        clearTimeout(t);
        resolve({ connected: true, transport: proxyClient.io.engine.transport.name });
      });
    });
    proxyClient.disconnect();
    const ok3b = Boolean(opts.tryAllTransports) &amp;&amp; proxyRes.connected &amp;&amp; proxyRes.transport === 'polling';

    // [3c] Hố đen TCP: mạng chết không đóng socket =&gt; socket.connected vẫn true trước pingTimeout
    let blackholeOn = false;
    blackholeProxy = net.createServer((clientSock) =&gt; {
      const upSock = net.connect(19152, '127.0.0.1');
      openTcpSockets.add(clientSock);
      openTcpSockets.add(upSock);
      clientSock.on('data', (chunk) =&gt; { if (!blackholeOn) upSock.write(chunk); });
      upSock.on('data', (chunk) =&gt; { if (!blackholeOn) clientSock.write(chunk); });
      const clean = () =&gt; {
        openTcpSockets.delete(clientSock);
        openTcpSockets.delete(upSock);
        clientSock.destroy();
        upSock.destroy();
      };
      clientSock.on('error', clean);
      upSock.on('error', clean);
      clientSock.on('close', clean);
      upSock.on('close', clean);
    });
    await new Promise((resolve) =&gt; blackholeProxy.listen(19154, '127.0.0.1', resolve));

    srv.resetReceivedCount();
    const bhClient = createClient('http://127.0.0.1:19154', {
      transports: ['websocket'],
      reconnection: false,
      timeout: 1000,
      auth: { token: VALID_Q1_TOKEN, user: 'BlackholeUser' },
    });
    clientsToClose.push(bhClient);

    const bhConnected = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve(false), 700);
      bhClient.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
      bhClient.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
    });

    let flagWhileDead = false;
    let checkRes = { delivered: false, reason: 'not_connected' };
    let disconnectReason = 'none';
    if (bhConnected) {
      const disconnectP = new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve('timeout'), 1500);
        bhClient.once('disconnect', (reason) =&gt; { clearTimeout(t); resolve(reason); });
      });
      // Kích hoạt hố đen mạng
      blackholeOn = true;
      await sleep(60);
      flagWhileDead = bhClient.connected; // Vẫn true vì pingTimeout (300ms) chưa hết!
      checkRes = await sendWithDeliveryCheck(bhClient, 'ping:check', { seq: 1 }, 200);
      disconnectReason = await disconnectP;
    }
    const serverReceivedDuringBlackhole = srv.getReceivedCount();
    const ok3c = bhConnected
      &amp;&amp; flagWhileDead === true
      &amp;&amp; serverReceivedDuringBlackhole === 0
      &amp;&amp; checkRes.delivered === false
      &amp;&amp; disconnectReason === 'ping timeout';

    const pass = ok3a &amp;&amp; ok3b &amp;&amp; ok3c;
    console.log(&#96;--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [3a] Auth &amp; server log: frame44=&#36;{frame44Count}/4 | authMatch=&#36;{authErrMatched}/4 | validConnect=&#36;{goodConnected} | logs(rej=&#36;{rejectLogs},ok=&#36;{connectLogs}) | health=&#36;{healthOk} | ok=&#36;{ok3a}&#96;);
    console.log(&#96;  [3b] Proxy strip Upgrade: tryAllTransports=&#36;{Boolean(opts.tryAllTransports)} | connected=&#36;{proxyRes.connected} | transport=&#36;{proxyRes.transport} | firstErr=&#36;{firstErrMsg} | ok=&#36;{ok3b}&#96;);
    console.log(&#96;  [3c] Blackhole trap: flagWhileDead=&#36;{flagWhileDead} | srvReceived=&#36;{serverReceivedDuringBlackhole} | deliveryCheck=&#36;{checkRes.delivered}(&#36;{checkRes.reason}) | disconnect=&#36;{disconnectReason} | ok=&#36;{ok3c}&#96;);
    return pass;
  } finally {
    for (const c of clientsToClose) c.disconnect();
    for (const s of openTcpSockets) s.destroy();
    if (stripProxy) {
      stripProxy.closeAllConnections?.();
      await new Promise((r) =&gt; stripProxy.close(() =&gt; r()));
    }
    if (blackholeProxy) await new Promise((r) =&gt; blackholeProxy.close(() =&gt; r()));
    await srv.close();
  }
}

// ============================================================================
// TASK 4 — Bài 10.3 (Q2: Event có trên dây không?)
// ============================================================================
async function testTask4() {
  const server = http.createServer();
  const io = new Server(server, { transports: ['websocket'] });
  const chatNsp = io.of('/chat');

  io.on('connection', (socket) =&gt; {
    socket.join('thread:42');
  });
  chatNsp.on('connection', (socket) =&gt; {
    socket.join('thread:42');
  });

  await new Promise((resolve) =&gt; server.listen(19157, '127.0.0.1', resolve));

  const clientsToClose = [];
  try {
    // [4a] Phân loại 6 khung dây thật (có tiền tố Engine.IO) + sửa Kịch bản A (namespace /chat + đúng tên event)
    const sampleFrames = [
      ['0{"sid":"abc"}', 'EIO_OPEN', '/', null],
      ['2', 'EIO_PING', '/', null],
      ['40/chat,{"sid":"xyz"}', 'SIO_CONNECT', '/chat', null],
      ['42/chat,["chat:new-message",{"id":1}]', 'SIO_EVENT', '/chat', 'chat:new-message'],
      ['44{"message":"jwt expired"}', 'SIO_CONNECT_ERROR', '/', null],
      ['451-["file:chunk",{"_placeholder":true,"num":0}]', 'SIO_BINARY_EVENT', '/', 'file:chunk'],
    ];
    let frameMatched = 0;
    for (const [raw, expKind, expNs, expEv] of sampleFrames) {
      const parsed = classifyWireFrame(raw);
      if (parsed.kind === expKind &amp;&amp; parsed.namespace === expNs &amp;&amp; parsed.eventName === expEv) {
        frameMatched += 1;
      }
    }

    const defaultSocket = createClient('http://127.0.0.1:19157/', { transports: ['websocket'], reconnection: false });
    const chatSocket = createClient('http://127.0.0.1:19157/chat', { transports: ['websocket'], reconnection: false });
    clientsToClose.push(defaultSocket, chatSocket);

    const chatWireFrames = [];
    const spyChat = () =&gt; { chatSocket.io?.engine?.on('packet', (p) =&gt; chatWireFrames.push(formatWireFrame(p))); };
    spyChat();
    chatSocket.io.on('open', spyChat);

    await Promise.all([
      new Promise((r) =&gt; defaultSocket.once('connect', r)),
      new Promise((r) =&gt; chatSocket.once('connect', r)),
    ]);

    const receivedA = [];
    const detach = attachChatListener(defaultSocket, chatSocket, (m) =&gt; receivedA.push(m));
    chatNsp.to('thread:42').emit('chat:new-message', { threadId: 42, text: 'hi Nam' });
    await sleep(80);
    if (typeof detach === 'function') detach();

    const frameOnWireA = chatWireFrames.some((f) =&gt; f.includes('42/chat,["chat:new-message"'));
    const ok4a = frameMatched === 6 &amp;&amp; frameOnWireA &amp;&amp; receivedA.length === 1 &amp;&amp; receivedA[0]?.text === 'hi Nam';

    // [4b] Kịch bản B: chặn room thread:undefined + log room &amp; size trước emit
    let rejectedUndefined = false;
    try {
      buildRoomName('thread', undefined);
    } catch {
      rejectedUndefined = true;
    }

    const auditLogs = [];
    const emitOk = emitToRoomSafe(io, 'thread', 42, 'chat:ping', { ok: true }, auditLogs);
    const emitEmpty = emitToRoomSafe(io, 'thread', 999, 'chat:ping', { ok: true }, auditLogs);
    const loggedValid = auditLogs.some((l) =&gt; l.room === 'thread:42' &amp;&amp; l.size === 1);
    const loggedEmpty = auditLogs.some((l) =&gt; l.room === 'thread:999' &amp;&amp; l.size === 0);
    const ok4b = rejectedUndefined
      &amp;&amp; emitOk.emitted === true &amp;&amp; emitOk.size === 1
      &amp;&amp; emitEmpty.emitted === false &amp;&amp; emitEmpty.size === 0
      &amp;&amp; loggedValid &amp;&amp; loggedEmpty;

    // [4c] Kịch bản C: payload có Date, Map, Set, BigInt, NaN, circular, Buffer
    const cyclic = {
      at: new Date('2026-11-14T08:00:00.000Z'),
      tags: new Set(['urgent', 'lab']),
      meta: new Map([['room', '42']]),
      big: 9007199254740993n,
      score: Number.NaN,
      dropped: undefined,
      bin: Buffer.from([1, 2, 3, 4]),
    };
    cyclic.self = cyclic;

    let receivedC = null;
    defaultSocket.once('chat:rich', (p) =&gt; { receivedC = p; });

    let serverThrew = false;
    try {
      const clean = sanitizePayload(cyclic);
      io.to('thread:42').emit('chat:rich', clean);
    } catch {
      serverThrew = true;
    }
    await sleep(80);

    const payloadIntact = !serverThrew
      &amp;&amp; receivedC !== null
      &amp;&amp; receivedC.at === '2026-11-14T08:00:00.000Z'
      &amp;&amp; Array.isArray(receivedC.tags) &amp;&amp; receivedC.tags.length === 2
      &amp;&amp; receivedC.meta?.room === '42'
      &amp;&amp; receivedC.big === '9007199254740993'
      &amp;&amp; receivedC.score === 0
      &amp;&amp; receivedC.self === '[Circular]'
      &amp;&amp; Buffer.isBuffer(receivedC.bin) &amp;&amp; receivedC.bin.length === 4;
    const ok4c = payloadIntact;

    const pass = ok4a &amp;&amp; ok4b &amp;&amp; ok4c;
    console.log(&#96;--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [4a] Wire parser &amp; Scenario A: frames=&#36;{frameMatched}/6 | wireHasFrame=&#36;{frameOnWireA} | received=&#36;{receivedA.length} | ok=&#36;{ok4a}&#96;);
    console.log(&#96;  [4b] Scenario B room guard: rejectUndefined=&#36;{rejectedUndefined} | thread42(emit=&#36;{emitOk.emitted},size=&#36;{emitOk.size}) | thread999(emit=&#36;{emitEmpty.emitted},size=&#36;{emitEmpty.size}) | ok=&#36;{ok4b}&#96;);
    console.log(&#96;  [4c] Scenario C payload: serverThrew=&#36;{serverThrew} | tagsLen=&#36;{Array.isArray(receivedC?.tags) ? receivedC.tags.length : -1} | metaRoom=&#36;{receivedC?.meta?.room ?? 'missing'} | big=&#36;{receivedC?.big ?? 'missing'} | circular=&#36;{receivedC?.self ?? 'missing'} | ok=&#36;{ok4c}&#96;);
    return pass;
  } finally {
    for (const c of clientsToClose) c.disconnect();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    server.closeAllConnections?.();
    if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
  }
}

// ============================================================================
// TASK 5 — Bài 10.4 (Q3 và Q4: Handler và Side Effect)
// ============================================================================
async function testTask5() {
  const server = http.createServer();
  const io = new Server(server, { transports: ['websocket'] });

  io.on('connection', (socket) =&gt; {
    // Phát ngay lúc connection để bắt bẫy đăng ký listener muộn sau await
    socket.emit('lab:welcome', { banner: 'LabFlow Sprint 10' });
  });

  await new Promise((resolve) =&gt; server.listen(19158, '127.0.0.1', resolve));

  const socketsToClose = [];
  try {
    // [5a-1] Q3: đăng ký listener đồng bộ trước await
    let welcomeCount = 0;
    const welcomeSocket = await createSafeWelcomeClient(
      'http://127.0.0.1:19158',
      () =&gt; sleep(120),
      () =&gt; { welcomeCount += 1; },
    );
    socketsToClose.push(welcomeSocket);
    await sleep(60);
    welcomeSocket.disconnect();
    await sleep(40);

    // [5a-2] Q3: giả lập React StrictMode (mount1 -&gt; cleanup1 -&gt; mount2 -&gt; emit 1 lần -&gt; cleanup2)
    let noticeCount = 0;
    const m1 = await mountNoticeEffect('http://127.0.0.1:19158', () =&gt; { noticeCount += 1; });
    socketsToClose.push(m1.socket);
    m1.cleanup();
    await sleep(40);

    const m2 = await mountNoticeEffect('http://127.0.0.1:19158', () =&gt; { noticeCount += 1; });
    socketsToClose.push(m2.socket);
    await sleep(40);
    const activeSocketsDuringStrict = io.sockets.sockets.size;
    io.emit('lab:notice', { text: 'Bao tri 22h' });
    await sleep(80);
    m2.cleanup();
    await sleep(40);

    const ok5a = welcomeCount === 1 &amp;&amp; activeSocketsDuringStrict === 1 &amp;&amp; noticeCount === 1;

    // [5b] Q4: silent Promise rejection &amp; hoàn trả hàng đợi khi DB lỗi (mô phỏng doiKhang.socket.ts:524)
    const queue = [{ userId: 7, socketId: 'sock-opponent' }];
    const emittedEvents = [];
    let ackResult = null;
    await handleMatchRequest({
      queue,
      caller: { userId: 9, socketId: 'sock-caller' },
      persistMatch: async () =&gt; {
        await sleep(15);
        throw new Error('DB_FOREIGN_KEY_FAILED');
      },
      emitToSocket: (sid, ev, data) =&gt; emittedEvents.push({ sid, ev, data }),
      ack: (res) =&gt; { ackResult = res; },
    });
    const opponentRestored = queue.length === 1 &amp;&amp; queue[0].userId === 7;
    const ackErrorOk = ackResult?.ok === false &amp;&amp; ackResult?.error === 'DB_FOREIGN_KEY_FAILED';
    const noFalseMatchEmit = emittedEvents.length === 0;
    const ok5b = opponentRestored &amp;&amp; ackErrorOk &amp;&amp; noFalseMatchEmit;

    // [5c] Q4: React immutable state update (so sánh Object.is)
    const initial = [{ id: 1, text: 'hello' }];
    let current = initial;
    let rerenders = 0;
    for (const msg of [{ id: 2, text: 'tin 2' }, { id: 3, text: 'tin 3' }, { id: 4, text: 'tin 4' }]) {
      const next = appendMessageImmutable(current, msg);
      if (!Object.is(current, next)) rerenders += 1;
      current = next;
    }
    const ok5c = rerenders === 3 &amp;&amp; current.length === 4 &amp;&amp; initial.length === 1;

    const pass = ok5a &amp;&amp; ok5b &amp;&amp; ok5c;
    console.log(&#96;--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [5a] Q3 timing &amp; StrictMode: welcome=&#36;{welcomeCount} | openSockets=&#36;{activeSocketsDuringStrict} | noticeFires=&#36;{noticeCount} | ok=&#36;{ok5a}&#96;);
    console.log(&#96;  [5b] Q4 async rollback: opponentRestored=&#36;{opponentRestored} | ackOk=&#36;{ackResult?.ok} | falseEmit=&#36;{emittedEvents.length} | ok=&#36;{ok5b}&#96;);
    console.log(&#96;  [5c] Q4 FE immutable state: rerenders=&#36;{rerenders}/3 | finalLen=&#36;{current.length} | initialUntouched=&#36;{initial.length === 1} | ok=&#36;{ok5c}&#96;);
    return pass;
  } finally {
    for (const s of socketsToClose) s.disconnect();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    server.closeAllConnections?.();
    if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
  }
}

// ============================================================================
// TASK 6 — Bài 10.5 (Ba lỗi đặc thù cụm: Redis adapter, sticky, presence)
// ============================================================================
async function testTask6() {
  const redisProc = await batRedisTam(19160);
  const workerPorts = [19161, 19162, 19163];
  const workers = [];
  const adapterCleanups = [];
  const clientsToClose = [];
  let psSub = null;
  let presenceRedis = null;
  let proxyServer = null;

  try {
    // Khởi tạo 3 worker thật với /health/socket và gắn adapter qua hàm của người học
    for (let i = 0; i &lt; workerPorts.length; i++) {
      const port = workerPorts[i];
      let io = null;
      const srv = http.createServer((req, res) =&gt; {
        if (req.url === '/health/socket') {
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({
            worker: &#96;W&#36;{i}&#96;,
            adapter: io.of('/').adapter.constructor.name,
            connected: io.sockets.sockets.size,
            rooms: io.sockets.adapter.rooms.size,
          }));
          return;
        }
        res.writeHead(404);
        res.end('not found');
      });
      io = new Server(srv, {
        transports: ['websocket', 'polling'],
        cookie: true,
      });
      io.on('connection', (socket) =&gt; {
        socket.join('thread:42');
      });
      const cleanup = await attachClusterAdapter(io, 19160);
      adapterCleanups.push(cleanup);
      await new Promise((resolve) =&gt; srv.listen(port, '127.0.0.1', resolve));
      workers.push({ idx: i, port, srv, io });
    }

    // [6a] Bug 1: 3 worker, mỗi worker 1 client trong thread:42, kiểm /health/socket + Redis PSUBSCRIBE 'socket.io#*'
    psSub = new Redis({ host: '127.0.0.1', port: 19160 });
    const pmessages = [];
    psSub.on('pmessage', (_pattern, channel) =&gt; {
      pmessages.push(channel);
    });
    await psSub.psubscribe('socket.io#*');
    await sleep(120);

    const clusterClients = [];
    const recvCounts = [0, 0, 0];
    for (let i = 0; i &lt; 3; i++) {
      const c = createClient(&#96;http://127.0.0.1:&#36;{workerPorts[i]}&#96;, {
        transports: ['websocket'],
        reconnection: false,
      });
      clientsToClose.push(c);
      c.on('chat:broadcast', () =&gt; { recvCounts[i] += 1; });
      await new Promise((r) =&gt; c.once('connect', r));
      clusterClients.push(c);
    }

    const healthAdapters = [];
    for (let i = 0; i &lt; 3; i++) {
      const h = await httpGetJson(&#96;http://127.0.0.1:&#36;{workerPorts[i]}/health/socket&#96;);
      healthAdapters.push(h.body?.adapter ?? 'ERR');
    }

    // Worker 0 phát vào thread:42
    workers[0].io.to('thread:42').emit('chat:broadcast', { text: 'thong bao lop' });
    await sleep(150);

    const receivedUsers = recvCounts.filter((n) =&gt; n === 1).length;
    const sawThreadChannel = pmessages.some((ch) =&gt; ch.includes('socket.io#/#thread:42#'));
    const allRedisAdapter = healthAdapters.every((a) =&gt; a === 'RedisAdapter');
    const ok6a = allRedisAdapter &amp;&amp; receivedUsers === 3 &amp;&amp; sawThreadChannel;

    for (const c of clusterClients) c.disconnect();
    await sleep(50);

    // [6b] Bug 2: Polling HTTP 400 "Session ID unknown" qua proxy 2 worker (W0, W1)
    const activeMode = chooseStickyStrategy();
    const rrState = { next: 0 };
    const sidToWorker = new Map();
    let http400UnknownSid = 0;

    proxyServer = http.createServer((req, res) =&gt; {
      const workerIdx = pickProxyWorker(req, {
        mode: activeMode,
        workerCount: 2,
        rrState,
        sidToWorker,
      });
      const targetPort = workerPorts[workerIdx];
      const proxyReq = http.request(
        {
          hostname: '127.0.0.1',
          port: targetPort,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (proxyRes) =&gt; {
          const chunks = [];
          proxyRes.on('data', (c) =&gt; chunks.push(c));
          proxyRes.on('end', () =&gt; {
            const buf = Buffer.concat(chunks);
            const text = buf.toString('utf8');
            // Ghi nhận ánh xạ sid -&gt; workerIdx từ gói engine.io OPEN (0{"sid":...})
            if (proxyRes.statusCode === 200 &amp;&amp; text.startsWith('0{')) {
              try {
                const openObj = JSON.parse(text.slice(1));
                if (openObj.sid) sidToWorker.set(openObj.sid, workerIdx);
              } catch {}
            }
            if (proxyRes.statusCode === 400 &amp;&amp; text.includes('Session ID unknown')) {
              http400UnknownSid += 1;
            }
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            res.end(buf);
          });
        },
      );
      proxyReq.on('error', () =&gt; {
        if (!res.headersSent) res.writeHead(502);
        res.end();
      });
      req.pipe(proxyReq);
    });
    await new Promise((resolve) =&gt; proxyServer.listen(19164, '127.0.0.1', resolve));

    // Chạy tuần tự 6 client chỉ dùng polling (giống sau proxy chặn WebSocket)
    let pollingConnected = 0;
    for (let i = 0; i &lt; 6; i++) {
      const pc = createClient('http://127.0.0.1:19164', {
        transports: ['polling'],
        upgrade: false,
        reconnection: false,
        timeout: 600,
        extraHeaders: { 'x-client-ip': &#96;10.0.0.&#36;{i + 1}&#96; },
      });
      clientsToClose.push(pc);
      const ok = await new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve(false), 600);
        pc.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
        pc.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
      });
      if (ok) pollingConnected += 1;
      pc.disconnect();
      await sleep(25);
    }

    // Kiểm tra thêm bằng chứng 4 lần POST cùng 1 sid qua chế độ round-robin (giống Bài 10.5)
    const rrProbeState = { next: 0 };
    const handshakeRes = await fetch(&#96;http://127.0.0.1:&#36;{workerPorts[0]}/socket.io/?EIO=4&amp;transport=polling&#96;);
    const openRaw = await handshakeRes.text();
    const probeSid = JSON.parse(openRaw.slice(1)).sid;
    const rrStatuses = [];
    for (let k = 0; k &lt; 4; k++) {
      const wIdx = pickProxyWorker(
        { url: &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{probeSid}&#96;, headers: {} },
        { mode: 'round-robin', workerCount: 2, rrState: rrProbeState, sidToWorker: new Map() },
      );
      const r = await fetch(&#96;http://127.0.0.1:&#36;{workerPorts[wIdx]}/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{probeSid}&#96;, {
        method: 'POST',
        body: '6',
      });
      rrStatuses.push(r.status);
    }
    const ok6b = activeMode === 'sticky-sid-ip' &amp;&amp; pollingConnected === 6 &amp;&amp; http400UnknownSid === 0;

    // [6c] Bug 3: Presence flickers ở cụm — User 7 mở tab A trên W0 và tab B trên W1
    presenceRedis = new Redis({ host: '127.0.0.1', port: 19160 });
    await presenceRedis.del('presence:sockets:7');
    const presenceW0 = createClusterPresence({ redis: presenceRedis });
    const presenceW1 = createClusterPresence({ redis: presenceRedis });

    await presenceW0.onConnect(7, 'tab-A-on-W0');
    await presenceW1.onConnect(7, 'tab-B-on-W1');
    const afterCloseTabA = await presenceW0.onDisconnect(7, 'tab-A-on-W0');
    const afterCloseTabB = await presenceW1.onDisconnect(7, 'tab-B-on-W1');
    const remainingMembers = await presenceRedis.smembers('presence:sockets:7');

    const ok6c = afterCloseTabA.status === 'online'
      &amp;&amp; afterCloseTabA.count === 1
      &amp;&amp; afterCloseTabA.shouldEmitOffline === false
      &amp;&amp; afterCloseTabB.status === 'offline'
      &amp;&amp; afterCloseTabB.count === 0
      &amp;&amp; afterCloseTabB.shouldEmitOffline === true
      &amp;&amp; remainingMembers.length === 0;

    const pass = ok6a &amp;&amp; ok6b &amp;&amp; ok6c;
    console.log(&#96;--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=&#36;{healthAdapters.join(',')} | recv=&#36;{receivedUsers}/3 | psubscribeThread42=&#36;{sawThreadChannel} | ok=&#36;{ok6a}&#96;);
    console.log(&#96;  [6b] Bug 2 (Sticky polling): mode=&#36;{activeMode} | pollingConnect=&#36;{pollingConnected}/6 | sawHttp400UnknownSid=&#36;{http400UnknownSid &gt; 0} | rrPostProof=&#36;{rrStatuses.join(',')} | ok=&#36;{ok6b}&#96;);
    console.log(&#96;  [6c] Bug 3 (Presence flap): closeTabA(status=&#36;{afterCloseTabA.status},count=&#36;{afterCloseTabA.count}) | closeTabB(status=&#36;{afterCloseTabB.status},count=&#36;{afterCloseTabB.count}) | redisLeft=&#36;{remainingMembers.length} | ok=&#36;{ok6c}&#96;);
    return pass;
  } finally {
    for (const c of clientsToClose) c.disconnect();
    if (proxyServer) {
      proxyServer.closeAllConnections?.();
      await new Promise((r) =&gt; proxyServer.close(() =&gt; r()));
    }
    if (psSub) await psSub.quit().catch(() =&gt; {});
    if (presenceRedis) await presenceRedis.quit().catch(() =&gt; {});
    for (const w of workers) {
      await new Promise((r) =&gt; w.io.close(() =&gt; r()));
      w.srv.closeAllConnections?.();
      if (w.srv.listening) await new Promise((r) =&gt; w.srv.close(() =&gt; r()));
    }
    for (const clean of adapterCleanups) await clean().catch(() =&gt; {});
    await redisProc.tat();
  }
}

async function main() {
  const arg = process.argv[2] || 'all';

  if (arg === 'diagnose') {
    console.log('=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 10 (CHUONG 10) ===&#92;n');
    const r3 = await testTask3();
    console.log('');
    const r4 = await testTask4();
    console.log('');
    const r5 = await testTask5();
    console.log('');
    const r6 = await testTask6();
    const total = [r3, r4, r5, r6].filter(Boolean).length;
    console.log(&#96;&#92;n=== TONG KET CHAN DOAN: &#36;{total}/4 nhiem vu PASS ===&#96;);
    clearTimeout(killTimer);
    return;
  }

  if (arg === '3') {
    const ok = await testTask3();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }
  if (arg === '4') {
    const ok = await testTask4();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }
  if (arg === '5') {
    const ok = await testTask5();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }
  if (arg === '6') {
    const ok = await testTask6();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }

  console.log('=== NGHIEM THU TOAN BO LAB 10 (TASKS 3-6) ===&#92;n');
  const r3 = await testTask3();
  console.log('');
  const r4 = await testTask4();
  console.log('');
  const r5 = await testTask5();
  console.log('');
  const r6 = await testTask6();
  const total = [r3, r4, r5, r6].filter(Boolean).length;
  console.log(&#96;&#92;n=== TONG KET NGHIEM THU: &#36;{total}/4 nhiem vu PASS ===&#96;);
  clearTimeout(killTimer);
  process.exit(total === 4 ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-10/khoi-dau/labflow-chandoan.mjs &lt;&lt;'EOF'
// chay/io-lab-10/khoi-dau/labflow-chandoan.mjs — KHUNG KHỞI ĐẦU Nhiệm vụ 3–6 (Chương 10: Sách công thức chẩn đoán)
// MỌI HÀM DƯỚI ĐÂY ĐANG CHỨA ĐÚNG CÁC LỖI SPRINT 10 CỦA LABFLOW LIVE DESK.
// Bạn KHÔNG sửa kiem-thu.mjs — chỉ hoàn thành các TODO trong tệp này rồi chạy kiem-thu.mjs để kiểm.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIỆM VỤ 3 (Bài 10.2 — Q1: Client có connected không?)
// ============================================================================

export const VALID_Q1_TOKEN = 'labflow-valid-jwt';

// TODO 3a: Sửa createQ1Server(port):
// 1) Ghi log có cấu trúc vào mảng &#96;logs&#96; cho mọi lần từ chối ({ event: 'auth_reject', reason })
//    và mọi kết nối thành công ({ event: 'socket_connected', user, transport }).
// 2) Bảo đảm client có token hợp lệ kết nối được thay vì bị treo im lặng ở middleware.
// 3) Mở route GET /health/socket trả JSON { workerId, adapter, connected, rooms }.
export async function createQ1Server(port) {
  const logs = [];
  let receivedAfterBlackhole = 0;

  let io = null;
  const server = http.createServer((req, res) =&gt; {
    res.writeHead(404);
    res.end('not found');
  });

  io = new Server(server, {
    transports: ['websocket', 'polling'],
    pingInterval: 250,
    pingTimeout: 300,
  });

  io.use((socket, next) =&gt; {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No authentication token provided'));
    if (token === 'expired') return next(new Error('jwt expired'));
    if (token === 'locked') return next(new Error('Invalid session'));
    if (token === 'revoked') return next(new Error('Session has been invalidated'));
    if (token !== VALID_Q1_TOKEN) return next(new Error('invalid signature'));

    socket.data.user = socket.handshake.auth?.user || 'student';
    // BUG 3a: nhánh hợp lệ bị treo im lặng và chưa ghi log kết nối/từ chối!
  });

  io.on('connection', (socket) =&gt; {
    socket.on('ping:check', (payload, ack) =&gt; {
      receivedAfterBlackhole += 1;
      if (typeof ack === 'function') ack({ ok: true, seq: payload?.seq });
    });
  });

  await new Promise((resolve) =&gt; server.listen(port, '127.0.0.1', resolve));

  return {
    io,
    server,
    logs,
    getReceivedCount: () =&gt; receivedAfterBlackhole,
    resetReceivedCount: () =&gt; { receivedAfterBlackhole = 0; },
    async close() {
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      server.closeAllConnections?.();
      if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
    },
  };
}

// TODO 3b: Sửa cấu hình client — giữ WebSocket làm transport ưu tiên đầu tiên,
// nhưng cấu hình sao cho khi proxy gỡ header Upgrade (HTTP 400) thì client tự lùi về polling
// thay vì lặp lỗi WebSocket mãi mãi (lỗi thật frontend/src/lib/socket.ts:117 của cuongthai.com).
export function buildResilientClientOptions({ token, user = 'An', timeoutMs = 1500 }) {
  return {
    transports: ['websocket', 'polling'],
    // BUG 3b: thiếu tuỳ chọn cho phép thử transport kế tiếp khi WebSocket đầu tiên thất bại
    reconnection: true,
    reconnectionDelay: 100,
    reconnectionDelayMax: 300,
    timeout: timeoutMs,
    auth: token ? { token, user } : { user },
  };
}

// TODO 3c: Sửa sendWithDeliveryCheck — KHÔNG tin mù quáng socket.connected!
// Nếu đã mất kết nối cục bộ trả { delivered: false, reason: 'local_disconnected' };
// ngược lại gửi event kèm chờ xác nhận tối đa timeoutMs để phát hiện hố đen mạng
// và trả { delivered: false, reason: 'ack_timeout_or_blackhole' } khi quá hạn.
export async function sendWithDeliveryCheck(socket, event, payload, timeoutMs = 250) {
  // BUG 3c: tin vào cờ cục bộ socket.connected và emit bắn-rồi-quên không chờ ack
  if (socket.connected) {
    socket.emit(event, payload);
    return { delivered: true, reason: 'trusted_socket_connected_flag' };
  }
  return { delivered: false, reason: 'local_disconnected' };
}

// ============================================================================
// NHIỆM VỤ 4 (Bài 10.3 — Q2: Event có trên dây không?)
// ============================================================================

// TODO 4a-1: Hoàn thiện classifyWireFrame(rawFrame) cho các khung dây THẬT (có tiền tố Engine.IO):
// '0...' -&gt; EIO_OPEN, '2' -&gt; EIO_PING, '3' -&gt; EIO_PONG, '40...' -&gt; SIO_CONNECT,
// '44...' -&gt; SIO_CONNECT_ERROR, '42...' -&gt; SIO_EVENT (tách đúng namespace + eventName),
// '451-...' (dạng chung '45&lt;n&gt;-...', Engine.IO '4' + Socket.IO '5' + số tệp đính kèm + '-')
//   -&gt; SIO_BINARY_EVENT (tách đúng namespace + eventName).
// Lưu ý: mẫu trên dây thật LUÔN có tiền tố Engine.IO '4' ('42[...]', '451-[...]'),
// khác với tầng parser Socket.IO không tiền tố ('2[...]', '51-[...]').
export function classifyWireFrame(rawFrame) {
  // BUG 4a: luôn trả UNKNOWN
  return { kind: 'UNKNOWN', namespace: '/', eventName: null };
}

// TODO 4a-2: Sửa attachChatListener — kiểm khung dây thực tế server phát ra trên namespace chat
// để nhận đủ sự kiện và gỡ sạch listener trong hàm cleanup trả về.
export function attachChatListener(defaultSocket, chatSocket, onMessage) {
  const handler = (msg) =&gt; onMessage(msg);
  // BUG 4a: sai tên sự kiện và sai socket namespace
  defaultSocket.on('Chat:new-message', handler);
  return () =&gt; defaultSocket.off('Chat:new-message', handler);
}

// TODO 4b-1: Sửa buildRoomName(prefix, id) để NÉM Error nếu prefix rỗng hoặc id là undefined/null/''/NaN.
export function buildRoomName(prefix, id) {
  // BUG 4b: nội suy thẳng chuỗi =&gt; tạo ra "thread:undefined"
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

// TODO 4b-2: Sửa emitToRoomSafe — gọi buildRoomName, đo số socket hiện có trong room,
// đẩy { room, event, size } vào auditLogs TRƯỚC khi emit, và bỏ qua emit khi size === 0.
export function emitToRoomSafe(io, prefix, id, event, payload, auditLogs) {
  // BUG 4b: không kiểm tra id, không log room + size, cứ emit vào khoảng không
  const room = buildRoomName(prefix, id);
  io.to(room).emit(event, payload);
  return { emitted: true, room, size: -1 };
}

// TODO 4c: Sửa sanitizePayload(value) để trước khi emit:
// - BigInt -&gt; string, NaN/Infinity -&gt; 0, Date -&gt; ISO string
// - Set -&gt; Array, Map -&gt; plain Object, vòng tham chiếu -&gt; '[Circular]'
// - Giữ nguyên Buffer/Uint8Array, bỏ qua khóa có giá trị undefined.
export function sanitizePayload(value) {
  // BUG 4c: trả thẳng nguyên bản =&gt; BigInt/circular ném lỗi ở server, Map/Set mất sạch thành {}
  return value;
}

// ============================================================================
// NHIỆM VỤ 5 (Bài 10.4 — Q3 và Q4: Handler và Side Effect)
// ============================================================================

// TODO 5a-1: Sửa createSafeWelcomeClient — bảo đảm không bao giờ bỏ lỡ sự kiện 'lab:welcome'
// do server phát ngay lúc connection, kể cả khi loadProfileAsync() chạy chậm.
export async function createSafeWelcomeClient(url, loadProfileAsync, onWelcome) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
  });
  await new Promise((resolve, reject) =&gt; {
    socket.once('connect', resolve);
    socket.once('connect_error', reject);
  });
  // BUG 5a: đợi thao tác async xong mới gắn listener =&gt; khung 'lab:welcome' đã tới và rơi mất!
  await loadProfileAsync();
  socket.on('lab:welcome', onWelcome);
  return socket;
}

// TODO 5a-2: Sửa mountNoticeEffect — chịu được chu kỳ React StrictMode (mount -&gt; cleanup -&gt; mount)
// sao cho chỉ còn đúng 1 socket sống trên server và onNotice chỉ chạy đúng 1 lần cho mỗi emit.
export async function mountNoticeEffect(url, onNotice) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
  });
  socket.on('lab:notice', (payload) =&gt; onNotice(payload));

  await new Promise((resolve, reject) =&gt; {
    socket.once('connect', resolve);
    socket.once('connect_error', reject);
  });

  return {
    socket,
    cleanup() {
      // BUG 5a: cleanup không gỡ được đúng listener và để rò socket đang mở!
      socket.off('lab:notice', (payload) =&gt; onNotice(payload));
    },
  };
}

// TODO 5b: Sửa handleMatchRequest (giống lỗi doiKhang.socket.ts:524):
// - Chờ persistMatch(caller, opponent) thành công rồi mới emit 'lab:matched' và ack({ ok: true, matchId }).
// - Khi DB ném lỗi: giữ nguyên đối thủ ở đầu hàng đợi, KHÔNG emit 'lab:matched',
//   và trả ack({ ok: false, error: err.message }) cùng { status: 'error', error: err.message }.
export async function handleMatchRequest({ queue, caller, persistMatch, emitToSocket, ack }) {
  const opponent = queue.shift();
  if (!opponent) {
    queue.push(caller);
    if (typeof ack === 'function') ack({ ok: true, queued: true });
    return { status: 'queued' };
  }

  // BUG 5b: không chờ kết quả DB (nuốt lỗi), vẫn phát &amp; trả ack({ ok: true }) giả,
  // và đối thủ bị lấy khỏi queue không được hoàn trả!
  persistMatch(caller, opponent).catch(() =&gt; {});
  emitToSocket(opponent.socketId, 'lab:matched', { matchId: 'fake', partner: caller.userId });
  if (typeof ack === 'function') ack({ ok: true, matchId: 'fake' });
  return { status: 'matched', matchId: 'fake' };
}

// TODO 5c: Sửa appendMessageImmutable — trả về mảng mới (Object.is(prev, next) === false)
// chứa các phần tử cũ kèm newMessage mà không làm thay đổi mảng prevMessages gốc.
export function appendMessageImmutable(prevMessages, newMessage) {
  // BUG 5c: mutate trực tiếp trên mảng cũ
  prevMessages.push(newMessage);
  return prevMessages;
}

// ============================================================================
// NHIỆM VỤ 6 (Bài 10.5 — Ba lỗi đặc thù cụm trên máy đơn + Redis thật)
// ============================================================================

// TODO 6a: Sửa attachClusterAdapter(io, redisPort):
// Kết nối worker này tới Redis cục bộ (127.0.0.1:redisPort) để đồng bộ broadcast xuyên cụm
// (/health/socket báo RedisAdapter, 3/3 client nhận tin, PSUBSCRIBE thấy kênh) và trả hàm async đóng kết nối Redis.
export async function attachClusterAdapter(io, redisPort) {
  // BUG 6a: chưa kết nối Redis adapter — giữ nguyên in-memory Adapter mặc định!
  void io;
  void redisPort;
  void createAdapter;
  void Redis;
  return async () =&gt; {};
}

// TODO 6b: Sửa chooseStickyStrategy() và pickProxyWorker():
// - Chọn chiến lược sticky vượt qua 6/6 client polling với 0 lỗi HTTP 400
//   (các giá trị tên chế độ hợp lệ của bài kiểm: 'round-robin' | 'hash-cookie-io' | 'sticky-sid-ip').
// - Trong pickProxyWorker: khi dùng chế độ sticky, đưa các request mang sid đã biết về đúng worker cũ;
//   khi chưa có sid thì ánh xạ ổn định theo địa chỉ IP client trong req.headers['x-client-ip'].
export function chooseStickyStrategy() {
  // BUG 6b: dùng round-robin =&gt; polling dính HTTP 400 "Session ID unknown"
  return 'round-robin';
}

export function pickProxyWorker(req, { mode, workerCount, rrState, sidToWorker }) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const sid = url.searchParams.get('sid');

  if (mode === 'round-robin') {
    const idx = rrState.next % workerCount;
    rrState.next += 1;
    return idx;
  }

  // BUG 6b: chưa cài đặt nhánh định tuyến sticky (đang rơi về round-robin)
  void sid;
  void sidToWorker;
  const idx = rrState.next % workerCount;
  rrState.next += 1;
  return idx;
}

// TODO 6c: Sửa createClusterPresence({ redis }) để lưu tập socket theo userId dùng chung trên Redis
// (dùng khoá &#96;presence:sockets:&#36;{userId}&#96;) thay vì Map trong RAM của từng worker,
// sao cho đóng Tab A trên W0 vẫn giữ trạng thái online (count = 1) khi Tab B còn mở trên W1.
export function createClusterPresence({ redis }) {
  // BUG 6c: dùng Map cục bộ trong tiến trình =&gt; worker 0 không thấy tab của user ở worker 1!
  void redis;
  const localMap = new Map();

  return {
    async onConnect(userId, socketId) {
      if (!localMap.has(userId)) localMap.set(userId, new Set());
      localMap.get(userId).add(socketId);
      const count = localMap.get(userId).size;
      return { status: 'online', count, shouldEmitOnline: count === 1 };
    },
    async onDisconnect(userId, socketId) {
      const set = localMap.get(userId);
      if (set) set.delete(socketId);
      const count = set ? set.size : 0;
      return {
        status: count &gt; 0 ? 'online' : 'offline',
        count,
        shouldEmitOffline: count === 0,
      };
    },
    async getSocketCount(userId) {
      return localMap.get(userId)?.size ?? 0;
    },
    async getMembers(userId) {
      return Array.from(localMap.get(userId) ?? []);
    },
  };
}
EOF</code></pre>

<p><strong>Step 1 — Verify your environment and inspect the starter files:</strong> Run all commands from the <strong>workspace root</strong>. The 📦 block above created that root (<code>lab-io-10/</code>) with every starter file; now install the exact pinned packages below. You will edit only <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> (Task 2) and <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> (Tasks 3–6) — never edit <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash"># 1) If starting in a standalone folder without node_modules:
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3 @socket.io/redis-adapter@8.3.0 ioredis@5.11.1

# 2) Verify Node, redis-server, and starter files from workspace root:
node -v &amp;&amp; redis-server --version
ls -la chay/io-lab-10/khoi-dau

# Workspace layout:
# chay/io-lab-10/khoi-dau/
# ├── chan-doan-cay.mjs     (Task 2 starter with 3 TODOs — port 19151, EDIT IN TASK 2)
# ├── labflow-chandoan.mjs  (broken Sprint 10 diagnosis module — EDIT IN TASKS 3-6)
# ├── chay-probe.mjs        (standalone Q1 + /health/socket curl probe on port 19168)
# └── kiem-thu.mjs          (diagnostic &amp; acceptance harness — ports 19152-19164, do not edit)</code></pre>

<p><strong>Step 2 — Map the starter exports before writing code:</strong> Open <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> and locate each broken export grouped by task:</p>
<pre><code class="language-javascript">// File to edit in Tasks 3-6: chay/io-lab-10/khoi-dau/labflow-chandoan.mjs
//
// Task 3 (Lesson 10.2 — Q1: Client connected?)
//   TODO 3a -&gt; createQ1Server(port)               // auth/connect logs, unblock valid auth, GET /health/socket
//   TODO 3b -&gt; buildResilientClientOptions(...)   // allow polling fallback behind an Upgrade-stripping proxy
//   TODO 3c -&gt; sendWithDeliveryCheck(...)         // confirm real server receipt instead of trusting local flag
//
// Task 4 (Lesson 10.3 — Q2: Event on wire?)
//   TODO 4a -&gt; classifyWireFrame(rawFrame)        // decode wire frames 0 / 2 / 3 / 40 / 42 / 44 / 451-
//           -&gt; attachChatListener(def, chat, cb)  // match actual server event &amp; namespace
//   TODO 4b -&gt; buildRoomName(prefix, id)          // reject undefined/null/empty/NaN
//           -&gt; emitToRoomSafe(io, ...)            // audit room + member count BEFORE emitting
//   TODO 4c -&gt; sanitizePayload(value)             // BigInt, Map, Set, NaN, Date, circular, Buffer
//
// Task 5 (Lesson 10.4 — Q3 &amp; Q4: Handler &amp; side effect)
//   TODO 5a -&gt; createSafeWelcomeClient(...)       // receive immediate greeting even when async setup is slow
//           -&gt; mountNoticeEffect(...)             // survive React StrictMode without leaked sockets/duplicates
//   TODO 5b -&gt; handleMatchRequest(...)            // await DB safely, restore queue &amp; report error on failure
//   TODO 5c -&gt; appendMessageImmutable(...)        // return a new array reference without mutating input
//
// Task 6 (Lesson 10.5 — Cluster-specific bugs)
//   TODO 6a -&gt; attachClusterAdapter(io, port)     // enable cross-worker broadcasts via local Redis
//   TODO 6b -&gt; chooseStickyStrategy() &amp; pickProxyWorker(...)  // eliminate polling HTTP 400 across 2 workers
//   TODO 6c -&gt; createClusterPresence({ redis })   // share multi-tab socket presence in Redis across workers</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Run the baseline diagnosis on the untouched starter</h4>
<p><strong>Why this step matters:</strong> Before editing a single line in an on-call shift, you capture a clean baseline showing every broken behavior across Q1–Q4 and the 3-worker cluster (<a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Lesson 10.1</a>). Notice how the four failing groups in the report correspond directly to Tasks 3–6, while Task 2 tests your standalone Q1–Q4 tree script.</p>
<p><strong>What to do:</strong> Run <code>kiem-thu.mjs diagnose</code> on the untouched starter directory, then copy and complete the 12-row diagnosis worksheet below (for example into <code>chay/io-lab-10/khoi-dau/task1-ghichu.md</code> or your lab notes) mapping each of <code>[3a]</code>–<code>[6c]</code> to its observed symptom, failing Q layer, and 1-sentence root cause before editing any code.</p>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (untouched starter):</strong></p>
<div class="out">=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 10 (CHUONG 10) ===

--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): FAIL ---
  [3a] Auth &amp; server log: frame44=4/4 | authMatch=4/4 | validConnect=false | logs(rej=0,ok=0) | health=false | ok=false
  [3b] Proxy strip Upgrade: tryAllTransports=false | connected=false | transport=none | firstErr=websocket error | ok=false
  [3c] Blackhole trap: flagWhileDead=false | srvReceived=0 | deliveryCheck=false(not_connected) | disconnect=none | ok=false

--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): FAIL ---
  [4a] Wire parser &amp; Scenario A: frames=0/6 | wireHasFrame=true | received=0 | ok=false
  [4b] Scenario B room guard: rejectUndefined=false | thread42(emit=true,size=-1) | thread999(emit=true,size=-1) | ok=false
  [4c] Scenario C payload: serverThrew=true | tagsLen=-1 | metaRoom=missing | big=missing | circular=missing | ok=false

--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): FAIL ---
  [5a] Q3 timing &amp; StrictMode: welcome=0 | openSockets=2 | noticeFires=2 | ok=false
  [5b] Q4 async rollback: opponentRestored=false | ackOk=true | falseEmit=1 | ok=false
  [5c] Q4 FE immutable state: rerenders=0/3 | finalLen=4 | initialUntouched=false | ok=false

--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): FAIL ---
  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=Adapter,Adapter,Adapter | recv=1/3 | psubscribeThread42=false | ok=false
  [6b] Bug 2 (Sticky polling): mode=round-robin | pollingConnect=0/6 | sawHttp400UnknownSid=true | rrPostProof=200,400,200,400 | ok=false
  [6c] Bug 3 (Presence flap): closeTabA(status=offline,count=0) | closeTabB(status=offline,count=0) | redisLeft=0 | ok=false

=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p><strong>Look closely at three telling lines in the starter output:</strong> In <code>[3a]</code>, all 4 rejected auth cases ALREADY arrive as frame <code>44{"message":...}</code> (not HTTP 400/403!), yet <code>validConnect=false</code> because the valid branch hangs silently — and that Q1 failure immediately prevents <code>[3c]</code> from even reaching the blackhole stage. In <code>[4a]</code>, <code>wireHasFrame=true</code> yet <code>received=0</code> — textbook Q2 Scenario A. In <code>[6a]</code>, all three workers report <code>Adapter</code>, only <code>1/3</code> users receive the broadcast, and <code>psubscribeThread42=false</code>.</p>
<p><strong>Task 1 deliverable — Diagnosis recording table (<code>[3a]</code>–<code>[6c]</code>):</strong> Fill in the blank cells for all 12 rows (row <code>[3a]</code> is completed as an example; you can compare your completed table against the Reference Solution after finishing the lab):</p>
<table>
<thead><tr><th>Check</th><th>Observed symptom (from <code>diagnose</code>)</th><th>Failing Q layer (Q1–Q4)</th><th>Root cause (1-sentence note)</th></tr></thead>
<tbody>
<tr><td><code>[3a]</code></td><td><code>frame44=4/4</code>, <code>validConnect=false</code>, <code>logs(0,0)</code>, <code>health=false</code></td><td>Q1</td><td><em>Example:</em> Auth middleware never finishes the valid-token branch, records zero logs, and <code>/health/socket</code> returns 404.</td></tr>
<tr><td><code>[3b]</code></td><td><code>connected=false</code>, <code>transport=none</code>, <code>firstErr=websocket error</code></td><td><em>Fill: Q?</em></td><td><em>Fill: why does the client loop WebSocket errors behind an Upgrade-stripping proxy?</em></td></tr>
<tr><td><code>[3c]</code></td><td><code>flagWhileDead=false</code>, <code>deliveryCheck=false(not_connected)</code></td><td><em>Fill: Q?</em></td><td><em>Fill: why did it fail before blackhole, and why is trusting <code>socket.connected</code> unsafe?</em></td></tr>
<tr><td><code>[4a]</code></td><td><code>frames=0/6</code>, <code>wireHasFrame=true</code>, <code>received=0</code></td><td><em>Fill: Q?</em></td><td><em>Fill: frame is on the wire, so why did the parser return 0/6 and the handler receive 0?</em></td></tr>
<tr><td><code>[4b]</code></td><td><code>rejectUndefined=false</code>, <code>thread999(emit=true,size=-1)</code></td><td><em>Fill: Q?</em></td><td><em>Fill: what lets an undefined ID or empty room emit silently?</em></td></tr>
<tr><td><code>[4c]</code></td><td><code>serverThrew=true</code>, <code>tagsLen=-1</code>, <code>big=missing</code>, <code>circular=missing</code></td><td><em>Fill: Q?</em></td><td><em>Fill: which payload types crash <code>emit()</code> or lose data during serialization?</em></td></tr>
<tr><td><code>[5a]</code></td><td><code>welcome=0</code>, <code>openSockets=2</code>, <code>noticeFires=2</code></td><td><em>Fill: Q?</em></td><td><em>Fill: why was the greeting missed, and why did StrictMode leave 2 sockets firing twice?</em></td></tr>
<tr><td><code>[5b]</code></td><td><code>opponentRestored=false</code>, <code>ackOk=true</code>, <code>falseEmit=1</code></td><td><em>Fill: Q?</em></td><td><em>Fill: what happened when the async DB write failed after popping from <code>queue</code>?</em></td></tr>
<tr><td><code>[5c]</code></td><td><code>rerenders=0/3</code>, <code>finalLen=4</code>, <code>initialUntouched=false</code></td><td><em>Fill: Q?</em></td><td><em>Fill: why did React skip all 3 re-renders even though the array length grew to 4?</em></td></tr>
<tr><td><code>[6a]</code></td><td><code>health=Adapter,Adapter,Adapter</code>, <code>recv=1/3</code>, <code>psubscribeThread42=false</code></td><td><em>Fill: Q?</em></td><td><em>Fill: why did only 1/3 workers deliver and Redis Pub/Sub stay silent?</em></td></tr>
<tr><td><code>[6b]</code></td><td><code>mode=round-robin</code>, <code>pollingConnect=0/6</code>, <code>sawHttp400UnknownSid=true</code></td><td><em>Fill: Q?</em></td><td><em>Fill: why did polling follow-up requests return HTTP 400 <code>"Session ID unknown"</code>?</em></td></tr>
<tr><td><code>[6c]</code></td><td><code>closeTabA(status=offline,count=0)</code> while Tab B stays open on W1</td><td><em>Fill: Q?</em></td><td><em>Fill: why did closing Tab A on Worker 0 falsely flip the user offline?</em></td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> Running <code>diagnose</code> prints <code>0/4 nhiem vu PASS</code> and you have filled in all 12 rows (<code>[3a]</code>–<code>[6c]</code>) of the diagnosis table with the observed symptom, failing Q layer, and 1-sentence root cause before opening an editor.</p>

<h4>Task 2 — Build the automated Q1–Q4 decision-tree probe</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Lesson 10.1</a> shows that an automated 4-question tree isolates each planted bug in ~1 second instead of 15+ minutes of blind logging — and proves that turning on <code>DEBUG="socket.io*"</code> logs wire packets without ever revealing a mistyped client listener name at Q3.</p>
<p><strong>What to do:</strong> First run the untouched starter <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> to see every case stuck at <code>TODO_CHUA_LAM_Q1</code>:</p>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code></pre>
<p><strong>Expected output (untouched starter):</strong></p>
<div class="out">=== [Task 2] CAY QUYET DINH Q1 -&gt; Q4 (BAI 10.1) ===

-- Kich ban loi gai: none | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q1 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q2 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q3 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q4 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- So sanh phan xa bat DEBUG tren loi Q3 --
  Ten client dang ky ('chat:new_message') xuat hien trong khung day: 0 lan
  Ket luan: DEBUG="socket.io*" chi ghi khung gui/nhan, khong ghi ten listener bi go sai.

-- Bang trieu chung -&gt; diem bat dau: 1/5 dung --
TONG KET CAY: none-&gt;Q1 | q1-&gt;Q1 | q2-&gt;Q1 | q3-&gt;Q1 | q4-&gt;Q1</div>
<p>Now edit <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> and finish the 3 <code>TODO</code> functions:</p>
<ol>
<li><code>checkQ1(url, token)</code>: attach an Engine.IO <code>packet</code> spy (<code>socket.io.engine.on('packet', ...)</code> using <code>formatWireFrame(pkt)</code>) and wait for <code>connect</code> (return <code>{ ok: true, transport, socket, wireFrames }</code>) or <code>connect_error</code> (return <code>{ ok: false, error: err.message, socket, wireFrames }</code>).</li>
<li><code>runDecisionTree(bugMode)</code>: check Q1 first and stop immediately if it fails; otherwise register Nam's listener (<code>chat:new_message</code> when <code>bugMode === 'q3'</code>, else <code>chat:new-message</code>), connect Ha and send <code>chat:send</code> via <code>emitWithAck</code>, then check Q2 (frame starting with <code>42["chat:new-message"</code>), Q3 (<code>handlerCount &gt; 0</code>), and Q4 (<code>srv.dbRows.length &gt; 0</code>), stopping at the first failure.</li>
<li><code>mapSymptomToStartQuestion(symptomKey)</code>: map all 5 symptom keys from the Lesson 10.1 table to <code>Q1</code>, <code>Q2</code>, <code>Q3</code>, or <code>Q4</code>.</li>
</ol>
<pre><code class="language-bash"># Run again after finishing TODO 1-3 in chan-doan-cay.mjs:
node chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code></pre>
<p><strong>Expected output (completed Task 2):</strong></p>
<div class="out">=== [Task 2] CAY QUYET DINH Q1 -&gt; Q4 (BAI 10.1) ===

-- Kich ban loi gai: none | dung o: NONE --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 PASS | khung tren day: 42["chat:new-message",{"threadId":42,"text":"xin chao LabFlow"}]
  Q3 PASS | handler 'chat:new-message' chay 1 lan
  Q4 PASS | DB rows=1 (threadId=42)

-- Kich ban loi gai: q1 | dung o: Q1 --
  Q1 FAIL | connect_error="No authentication token provided" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q2 | dung o: Q2 --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 FAIL | 0 khung 42["chat:new-message",...] toi Nam (ack cua Ha={"ok":true,"id":1}) -&gt; DUNG o Q2

-- Kich ban loi gai: q3 | dung o: Q3 --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 PASS | khung tren day: 42["chat:new-message",{"threadId":42,"text":"xin chao LabFlow"}]
  Q3 FAIL | khung 'chat:new-message' da toi, nhung handler 'chat:new_message' chay 0 lan -&gt; DUNG o Q3

-- Kich ban loi gai: q4 | dung o: Q4 --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 PASS | khung tren day: 42["chat:new-message",{"threadId":42,"text":"xin chao LabFlow"}]
  Q3 PASS | handler 'chat:new-message' chay 1 lan
  Q4 FAIL | DB rows=0 (ack cua Ha van {"ok":true,"id":99}) -&gt; DUNG o Q4

-- So sanh phan xa bat DEBUG tren loi Q3 --
  Ten client dang ky ('chat:new_message') xuat hien trong khung day: 0 lan
  Ket luan: DEBUG="socket.io*" chi ghi khung gui/nhan, khong ghi ten listener bi go sai.

-- Bang trieu chung -&gt; diem bat dau: 5/5 dung --
TONG KET CAY: none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</div>
<p><strong>Done when:</strong> <code>TONG KET CAY</code> prints <code>none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</code>, the symptom table scores <code>5/5 dung</code>, and <code>diff -u &lt;(node chay/io-lab-10/khoi-dau/chan-doan-cay.mjs) chay/io-lab-10/giai/task2-chan-doan-cay.txt</code> exits <code>0</code>.</p>

<h4>Task 3 — Fix Q1: auth middleware, Upgrade-stripping proxy fallback, blackhole trap, and curl probe</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">Lesson 10.2</a> proves two non-obvious truths on real Socket.IO 4.8.3: (1) a WebSocket-first client missing the right transport-fallback option (the real bug in <code>cuongthai.com</code>'s <code>frontend/src/lib/socket.ts:117</code>) loops <code>websocket error</code> forever behind a proxy that strips <code>Upgrade</code> instead of falling back to polling; and (2) <code>socket.connected</code> stays <code>true</code> throughout a TCP blackhole until <code>ping timeout</code> fires.</p>
<p><strong>What to do:</strong> Edit <code>TODO 3a</code>, <code>TODO 3b</code>, and <code>TODO 3c</code> in <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> to achieve the following behaviors (if you cannot recall an exact Socket.IO option or method name, check <strong>Hint 2</strong> after trying):</p>
<ol>
<li><code>createQ1Server(port)</code>: record every auth rejection in <code>logs</code> as <code>{ event: 'auth_reject', reason }</code> and every successful connection as <code>{ event: 'socket_connected', user, transport }</code>; let valid tokens complete the middleware handshake instead of hanging silently; and serve <code>GET /health/socket</code> returning HTTP 200 JSON with <code>{ workerId, adapter, connected, rooms }</code> reflecting the current process PID, active Socket.IO adapter class name, live socket count, and room count.</li>
<li><code>buildResilientClientOptions(...)</code>: keep WebSocket as the preferred first transport, while configuring the client so that when a proxy rejects the WebSocket upgrade (HTTP 400), it automatically falls back to HTTP polling and connects cleanly instead of looping WebSocket errors forever.</li>
<li><code>sendWithDeliveryCheck(socket, event, payload, timeoutMs)</code>: stop trusting the local <code>socket.connected</code> flag for fire-and-forget emits; if already locally disconnected return <code>{ delivered: false, reason: 'local_disconnected' }</code>, otherwise emit the event and wait up to <code>timeoutMs</code> for server confirmation so a silent TCP blackhole returns <code>{ delivered: false, reason: 'ack_timeout_or_blackhole' }</code> (and a healthy server returns <code>{ delivered: true, reason: 'acked', ack }</code>).</li>
</ol>
<pre><code class="language-bash"># 1) Verify Task 3 against the harness (ports 19152-19154):
node chay/io-lab-10/khoi-dau/kiem-thu.mjs 3

# 2) Verify terminal curl diagnostics (Lesson 10.2 &amp; 10.5) on port 19168:
node chay/io-lab-10/khoi-dau/chay-probe.mjs --self-check</code></pre>
<p><strong>Expected output (Task 3 harness):</strong></p>
<div class="out">--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): PASS ---
  [3a] Auth &amp; server log: frame44=4/4 | authMatch=4/4 | validConnect=true | logs(rej=4,ok=1) | health=true | ok=true
  [3b] Proxy strip Upgrade: tryAllTransports=true | connected=true | transport=polling | firstErr=none | ok=true
  [3c] Blackhole trap: flagWhileDead=true | srvReceived=0 | deliveryCheck=false(ack_timeout_or_blackhole) | disconnect=ping timeout | ok=true</div>
<p><strong>Expected output (terminal curl handshake &amp; health check):</strong></p>
<div class="out">=== [Task 3] KIEM TRA HANDSHAKE &amp; HEALTH BANG CURL ===
GET /socket.io/?EIO=4&amp;transport=polling =&gt; HTTP/1.1 200 OK
OPEN frame: upgrades=["websocket"] | pingInterval=250 | pingTimeout=300 | sidLen=20
GET /health/socket =&gt; {"workerId":"&lt;PID&gt;","adapter":"Adapter","connected":0,"rooms":0}</div>
<p><em>Note on shortened heartbeat timers:</em> Real production servers use <code>pingInterval: 25000</code> and <code>pingTimeout: 20000</code>–<code>60000</code> ms (so a TCP blackhole keeps <code>socket.connected === true</code> for 45–85 seconds). Task 3 uses <code>250 ms / 300 ms</code> so you observe the exact same <code>flagWhileDead=true</code> &rarr; <code>srvReceived=0</code> &rarr; <code>ping timeout</code> sequence in under one second.</p>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 3</code> prints <code>PASS</code> with all three sub-checks <code>ok=true</code>, and <code>chay-probe.mjs --self-check</code> prints <code>HTTP/1.1 200 OK</code> plus valid JSON from <code>/health/socket</code>.</p>

<h4>Task 4 — Fix Q2: wire frame classification, namespace/casing bug, room guard, and payload sanitizer</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-3-q2">Lesson 10.3</a> splits Q2 into three clean scenarios right from the wire frame list: Scenario A (frame on wire, handler silent), Scenario B (no frame at all because of an empty or <code>:undefined</code> room), and Scenario C (frame mangled or server throws on non-JSON-safe types).</p>
<p><strong>What to do:</strong> Edit <code>TODO 4a</code>, <code>TODO 4b</code>, and <code>TODO 4c</code> in <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> to achieve these behaviors (open <strong>Hint 2</strong> if you need exact API/prefix details):</p>
<ol>
<li><code>classifyWireFrame(rawFrame)</code>: classify real <strong>Engine.IO-prefixed wire frames</strong> (what DevTools WS Messages actually displays): Engine.IO open (<code>0...</code> &rarr; <code>EIO_OPEN</code>), ping/pong (<code>2</code>/<code>3</code> &rarr; <code>EIO_PING</code>/<code>EIO_PONG</code>), Socket.IO connect (<code>40...</code> &rarr; <code>SIO_CONNECT</code>), connect error (<code>44...</code> &rarr; <code>SIO_CONNECT_ERROR</code>), event (<code>42...</code> &rarr; <code>SIO_EVENT</code>), and binary event (<code>451-...</code>, general form <code>45&lt;attachments&gt;-...</code> &rarr; <code>SIO_BINARY_EVENT</code>), returning <code>{ kind, namespace, eventName }</code> with default namespace <code>'/'</code>.</li>
<li><code>attachChatListener(defaultSocket, chatSocket, onMessage)</code>: inspect the actual wire frame emitted by the server in Scenario A and fix the receive-side registration mismatch so every server chat message reaches <code>onMessage</code> and the returned cleanup function detaches it cleanly.</li>
<li><code>buildRoomName(prefix, id)</code> and <code>emitToRoomSafe(...)</code>: throw an <code>Error</code> whenever <code>prefix</code> is empty or <code>id</code> is missing/invalid (<code>undefined</code>, <code>null</code>, blank string, or non-finite number); before emitting to any room, measure how many sockets are currently in that room, append <code>{ room, event, size }</code> to <code>auditLogs</code>, and skip emitting (returning <code>{ emitted: false, room, size: 0 }</code>) whenever the room is empty.</li>
<li><code>sanitizePayload(value)</code>: recursively normalize outgoing payloads before <code>emit()</code> so the server never throws on <code>BigInt</code> (convert to string) or circular references (replace repeated visits with <code>'[Circular]'</code>), preserves <code>Date</code> (ISO string), <code>Map</code> (plain object), <code>Set</code> (array), and binary <code>Buffer</code>/<code>Uint8Array</code>, turns non-finite numbers (<code>NaN</code>/<code>Infinity</code>) into <code>0</code>, and omits object properties whose value is <code>undefined</code>.</li>
</ol>
<div class="callout warn"><p><strong>Engine.IO wire prefix vs. Socket.IO parser layer:</strong> On the actual WebSocket wire (Chrome DevTools WS <strong>Messages</strong> tab), every Socket.IO packet is wrapped inside an Engine.IO <code>MESSAGE</code> packet (leading digit <code>4</code>): <code>40</code> (CONNECT), <code>42[...]</code> (EVENT), <code>44{...}</code> (CONNECT_ERROR), and <code>451-[...]</code> (Engine.IO <code>4</code> + Socket.IO <code>5</code> BINARY_EVENT + <code>1-</code> attachment count). By contrast, when inspecting only the Socket.IO parser layer without Engine.IO wrapping (as in the <code>q2tai.mjs</code> output in Lesson 10.3), those same packets have no leading <code>4</code>: <code>2[...]</code> and <code>51-[...]</code>. Because <code>classifyWireFrame</code> parses raw wire frames alongside <code>0</code>/<code>2</code>/<code>42</code>, binary frames MUST use the wire form <code>451-[...]</code> (never mixing <code>42</code> with unprefixed <code>51-</code>).</p></div>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output (Task 4):</strong></p>
<div class="out">--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): PASS ---
  [4a] Wire parser &amp; Scenario A: frames=6/6 | wireHasFrame=true | received=1 | ok=true
  [4b] Scenario B room guard: rejectUndefined=true | thread42(emit=true,size=1) | thread999(emit=false,size=0) | ok=true
  [4c] Scenario C payload: serverThrew=false | tagsLen=2 | metaRoom=42 | big=9007199254740993 | circular=[Circular] | ok=true</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 4</code> prints <code>PASS</code> with <code>frames=6/6</code>, <code>received=1</code>, <code>rejectUndefined=true</code>, <code>thread999(emit=false,size=0)</code>, and <code>serverThrew=false</code> with intact <code>tagsLen=2</code>, <code>metaRoom=42</code>, <code>big=9007199254740993</code>, and <code>circular=[Circular]</code>.</p>

<h4>Task 5 — Fix Q3 and Q4: registration race, StrictMode cleanup, silent Promise rejection, and immutable FE state</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-4-q34">Lesson 10.4</a> shows why a passing Q2 still produces broken features: Socket.IO never buffers events for listeners attached after an <code>await</code>; React StrictMode duplicates sockets when cleanup uses a new arrow function or forgets <code>disconnect()</code>; an unguarded <code>await</code> inside <code>socket.on(..., async ...)</code> (like real <code>src/socket/doiKhang.socket.ts:524</code>) silently drops queued users; and mutating an array in place makes <code>Object.is(prev, next)</code> return <code>true</code> so React renders 0 new messages.</p>
<p><strong>What to do:</strong> Edit <code>TODO 5a</code>, <code>TODO 5b</code>, and <code>TODO 5c</code> in <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> to satisfy these behavioral requirements (see <strong>Hint 2</strong> if you want exact method/option names):</p>
<ol>
<li><code>createSafeWelcomeClient(url, loadProfileAsync, onWelcome)</code>: ensure the client never misses the immediate <code>'lab:welcome'</code> event emitted on server <code>connection</code> even while <code>loadProfileAsync()</code> takes 120 ms, and resolve only after both connection and profile loading have finished.</li>
<li><code>mountNoticeEffect(url, onNotice)</code>: make the mount &rarr; cleanup &rarr; remount lifecycle (React StrictMode) leave exactly <code>1</code> active socket on the server and invoke <code>onNotice</code> exactly <code>1</code> time per server broadcast.</li>
<li><code>handleMatchRequest(...)</code>: wait for database persistence (<code>persistMatch</code>) to succeed before notifying the opponent or returning a success acknowledgement; if persistence fails, emit zero match events, restore the waiting opponent to the front of <code>queue</code> so they keep their position, return <code>{ status: 'error', error: err.message }</code>, and acknowledge the caller with <code>{ ok: false, error: err.message }</code>.</li>
<li><code>appendMessageImmutable(prevMessages, newMessage)</code>: return a new array reference containing the previous items plus <code>newMessage</code> (so <code>Object.is(prev, next) === false</code> triggers React re-renders) without modifying <code>prevMessages</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output (Task 5):</strong></p>
<div class="out">--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): PASS ---
  [5a] Q3 timing &amp; StrictMode: welcome=1 | openSockets=1 | noticeFires=1 | ok=true
  [5b] Q4 async rollback: opponentRestored=true | ackOk=false | falseEmit=0 | ok=true
  [5c] Q4 FE immutable state: rerenders=3/3 | finalLen=4 | initialUntouched=true | ok=true</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 5</code> prints <code>PASS</code> with <code>welcome=1</code>, <code>openSockets=1</code>, <code>noticeFires=1</code>, <code>opponentRestored=true</code>, <code>ackOk=false</code>, <code>falseEmit=0</code>, and <code>rerenders=3/3</code>.</p>

<h4>Task 6 — Reproduce and fix all 3 cluster-specific bugs on a local 3-worker cluster + Redis</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">Lesson 10.5</a> warns that every cluster bug is completely invisible during single-instance <code>npm run dev</code>. Task 6 launches a real local Redis server (port <code>19160</code>), three independent Socket.IO 4.8.3 workers (ports <code>19161–19163</code>, each exposing <code>/health/socket</code>), a real Redis <code>PSUBSCRIBE 'socket.io#*'</code> monitor, and an HTTP reverse proxy (port <code>19164</code>) so you fix all three cluster bugs with live proof.</p>
<p><strong>What to do:</strong> Edit <code>TODO 6a</code>, <code>TODO 6b</code>, and <code>TODO 6c</code> in <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> to satisfy these cluster behaviors (check <strong>Hint 2</strong> for exact adapter, mode-string, and Redis command names):</p>
<ol>
<li><code>attachClusterAdapter(io, redisPort)</code>: wire each worker's Socket.IO server to the local Redis server on <code>127.0.0.1:redisPort</code> so all 3 workers report <code>RedisAdapter</code> on <code>/health/socket</code>, Redis <code>PSUBSCRIBE 'socket.io#*'</code> observes <code>socket.io#/#thread:42#</code>, <code>3/3</code> connected students receive the broadcast, and the returned async cleanup closes the Redis connections cleanly.</li>
<li><code>chooseStickyStrategy()</code> and <code>pickProxyWorker(...)</code>: switch the proxy from stateless round-robin to a sticky strategy that passes all <code>6/6</code> polling clients with zero <code>HTTP 400 "Session ID unknown"</code> errors — routing follow-up requests carrying a known session ID back to the originating worker and mapping initial requests consistently by client IP (mirroring Nginx IP stickiness rather than cookie-only hashing, which fails because request #1 has no cookie). Check the starter comment (or Hint 2) for the candidate mode strings recognized by the harness.</li>
<li><code>createClusterPresence({ redis })</code>: replace the per-worker in-process <code>Map</code> with shared Redis state under key <code>presence:sockets:&#36;{userId}</code> so closing Tab A on Worker 0 still sees <code>count = 1</code> (<code>status: 'online'</code>, <code>shouldEmitOffline: false</code>) while Tab B stays open on Worker 1, and flips offline only when the last tab closes across the whole cluster.</li>
</ol>
<pre><code class="language-bash"># 1) Verify Task 6 (ports 19160-19164, auto-starts &amp; stops temporary Redis):
node chay/io-lab-10/khoi-dau/kiem-thu.mjs 6

# 2) Run full acceptance across Tasks 3-6:
node chay/io-lab-10/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 6):</strong></p>
<div class="out">--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): PASS ---
  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=RedisAdapter,RedisAdapter,RedisAdapter | recv=3/3 | psubscribeThread42=true | ok=true
  [6b] Bug 2 (Sticky polling): mode=sticky-sid-ip | pollingConnect=6/6 | sawHttp400UnknownSid=false | rrPostProof=200,400,200,400 | ok=true
  [6c] Bug 3 (Presence flap): closeTabA(status=online,count=1) | closeTabB(status=offline,count=0) | redisLeft=0 | ok=true</div>
<p><em>Optional Nginx/Docker check on your own laptop (not run on the authoring machine — requires local Docker + Nginx):</em> In production, mirror Task 6 <code>[6b]</code> in <code>nginx.conf</code> with <code>ip_hash;</code> (not <code>hash &#36;cookie_io;</code>) inside <code>upstream backend</code> and inspect live Redis channels with <code>redis-cli PSUBSCRIBE 'socket.io#*'</code>.</p>
<pre><code class="language-text"># Production Nginx upstream fix for polling sticky sessions (do NOT use hash &#36;cookie_io):
upstream labflow_io {
  ip_hash;
  server backend-1:3000;
  server backend-2:3000;
}

# Live terminal check against your local Redis container:
redis-cli PSUBSCRIBE 'socket.io#*'</code></pre>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 6</code> prints <code>PASS</code> with <code>health=RedisAdapter,RedisAdapter,RedisAdapter</code>, <code>recv=3/3</code>, <code>psubscribeThread42=true</code>, <code>pollingConnect=6/6</code>, <code>sawHttp400UnknownSid=false</code>, and <code>closeTabA(status=online,count=1)</code>; and <code>kiem-thu.mjs all</code> prints <code>4/4 nhiem vu PASS</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Debugging Q2–Q4 before confirming Q1, or trusting <code>socket.connected</code> during a silent network drop.</strong> Every check in Q2–Q4 assumes a live connection exists. When a middleware branch forgets <code>next()</code> or a client lacks <code>tryAllTransports: true</code> behind an Upgrade-stripping proxy, no event can ever arrive. Conversely, during a TCP blackhole (closed laptop lid or subway tunnel), <code>socket.connected</code> stays <code>true</code> for up to <code>pingInterval + pingTimeout</code> (45–85 s in production) while fire-and-forget emits vanish. Always confirm Q1 first via handshake/<code>connect_error</code>/server logs, and confirm delivery via <code>emitWithAck</code> timeout rather than reading <code>socket.connected</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Reaching for <code>hash &#36;cookie_io</code> in Nginx or assuming single-worker dev tests cover cluster mode.</strong> Lesson 10.5 measured real Nginx with 20 polling clients: <code>hash &#36;cookie_io</code> only succeeded for 7/20 clients (and only 2/20 even when the server explicitly enabled <code>cookie: true</code>) because the very first Engine.IO handshake request carries no <code>io</code> cookie yet, causing Nginx to hash an empty key round-robin and split follow-up requests onto a different worker (<code>HTTP 400 "Session ID unknown"</code>). Use <code>ip_hash</code> (20/20), sid-aware sticky routing, or WebSocket-only — and always test at least two local workers with Redis before shipping.</p></div>
<ul>
<li><strong>Mistake 1 — Expecting HTTP 400/403 in DevTools when Socket.IO auth middleware rejects:</strong> <em>Symptom:</em> DevTools shows a green <code>101 Switching Protocols</code> WebSocket upgrade, so you assume auth passed. <em>Cause:</em> In Socket.IO v4, Engine.IO opens the WebSocket first (<code>101</code>), then middleware rejects at the Socket.IO layer via frame <code>44{"message":"..."}</code> with <code>socket.active = false</code>. <em>Fix:</em> Always inspect the WS <strong>Messages</strong> tab for frame <code>44</code> and attach a <code>connect_error</code> handler logging <code>err.message</code> and <code>err.type</code>.</li>
<li><strong>Mistake 2 — Assuming TypeScript <code>--strict</code> prevents <code>thread:undefined</code> rooms:</strong> <em>Symptom:</em> <code>tsc --strict</code> exits 0, server logs "emitted", yet Q2 shows zero frames on the client. <em>Cause:</em> TypeScript allows optional fields inside template strings (<code>&#96;thread:&#36;{payload.thread_id}&#96;</code>), silently emitting to an empty room <code>thread:undefined</code>. <em>Fix:</em> Build every room name through one strict helper (<code>buildRoomName</code>) that throws on <code>undefined</code>/<code>null</code>/empty/<code>NaN</code>, and log <code>rooms.get(room)?.size</code> before emitting.</li>
<li><strong>Mistake 3 — Calling <code>socket.off('ev', () =&gt; ...)</code> with a new arrow function in React cleanup:</strong> <em>Symptom:</em> In React StrictMode dev mode, every realtime notification renders or runs twice. <em>Cause:</em> Passing a newly created arrow function to <code>off()</code> does not match the original listener reference, and omitting <code>socket.disconnect()</code> leaves the first socket open on the server. <em>Fix:</em> Save the handler in a <code>const</code>, pass that exact reference to <code>socket.off</code>, and disconnect cleanly on unmount.</li>
<li><strong>Mistake 4 — Catching nothing (or faking <code>ack({ ok: true })</code>) around an async DB call:</strong> <em>Symptom:</em> Sender gets <code>{ ok: true }</code> or times out, waiting user vanishes from matchmaking, DB has 0 rows. <em>Cause:</em> Socket.IO does not catch rejected Promises returned by <code>async</code> event handlers. <em>Fix:</em> Wrap every async handler body in <code>try/catch</code>, <code>await</code> persistence before emitting/acking, roll back in-memory state on error, and return <code>ack({ ok: false, error })</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only if you get stuck:</p>
<details><summary>Hint 1 — Direction of thought (which checkpoint each failure points to)</summary>
<ul>
<li><strong>Task 2 (Q1–Q4 tree):</strong> Attach the Engine.IO packet listener on BOTH existing <code>socket.io.engine</code> and the <code>socket.io.on('open', ...)</code> event so you never miss early packets. Check Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4 strictly in order and <code>return</code> immediately on the first red check.</li>
<li><strong>Task 3 (Q1):</strong> Compare what fails on <code>[3a]</code> (valid client times out because <code>io.use</code> never calls <code>next()</code>; <code>logs</code> stays empty; <code>/health/socket</code> returns 404), <code>[3b]</code> (one missing client option in Engine.IO 6.6 prevents fallback from WebSocket to polling), and <code>[3c]</code> (an ack timeout catches dead TCP pipes long before <code>socket.connected</code> flips).</li>
<li><strong>Task 4 (Q2):</strong> Socket.IO frames on non-default namespaces always place <code>/&lt;nsp&gt;,</code> right after the type digits (e.g., <code>42/chat,[...]</code>). For <code>sanitizePayload</code>, track visited objects in a <code>WeakSet</code> to break circular references safely before calling <code>emit()</code>.</li>
<li><strong>Task 5 (Q3–Q4) &amp; Task 6 (Cluster):</strong> For <code>[5a]</code>, use <code>autoConnect: false</code> so you can attach <code>socket.on('lab:welcome', ...)</code> before TCP even opens. For <code>[6a]–[6c]</code>, remember that each worker is an isolated Node <code>Server</code> instance — only Redis (adapter pub/sub + <code>SADD</code>/<code>SREM</code>/<code>SCARD</code>) and a sticky proxy bridge them.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact options, APIs, frame prefixes, and data structures to use</summary>
<ul>
<li><strong>Task 2:</strong> In <code>checkQ1</code>, listen with <code>socket.once('connect', ...)</code> and <code>socket.once('connect_error', ...)</code> inside a Promise with a timeout guard. For Q2, filter <code>namRes.wireFrames</code> with <code>f.startsWith('42["chat:new-message"')</code>.</li>
<li><strong>Task 3:</strong> In <code>createQ1Server</code>, call <code>next()</code> on the valid token branch, push <code>{ event: 'auth_reject', reason }</code> / <code>{ event: 'socket_connected', user, transport }</code>, and return <code>{ workerId: process.pid, adapter: io.of('/').adapter.constructor.name, connected: io.sockets.sockets.size, rooms: io.sockets.adapter.rooms.size }</code> on <code>GET /health/socket</code>. In <code>buildResilientClientOptions</code>, keep <code>transports: ['websocket', 'polling']</code> and add <code>tryAllTransports: true</code>. In <code>sendWithDeliveryCheck</code>, run <code>const ack = await socket.timeout(timeoutMs).emitWithAck(event, payload)</code> inside <code>try/catch</code>.</li>
<li><strong>Task 4:</strong> In <code>classifyWireFrame</code>, match wire prefixes <code>'0'</code>, <code>'2'</code>, <code>'3'</code>, <code>'40'</code>, <code>'44'</code>, <code>'42'</code>, and <code>/^45[0-9]+-/</code> (e.g. <code>451-["file:chunk",...]</code> = Engine.IO <code>4</code> + Socket.IO <code>5</code> + attachment count + <code>-</code>; do not mix with unprefixed parser packets like <code>51-</code>); strip the optional <code>/namespace,</code> before <code>JSON.parse(rest)</code> to read <code>arr[0]</code>. In <code>attachChatListener</code>, register lowercase <code>'chat:new-message'</code> on <code>chatSocket</code>. In <code>emitToRoomSafe</code>, read <code>io.sockets.adapter.rooms.get(room)?.size ?? 0</code>. In <code>sanitizePayload</code>, check <code>Buffer.isBuffer(v) || v instanceof Uint8Array</code> BEFORE generic object recursion so binary buffers stay intact.</li>
<li><strong>Task 5:</strong> In <code>createSafeWelcomeClient</code>, set <code>autoConnect: false</code>, call <code>socket.on('lab:welcome', onWelcome)</code> before <code>socket.connect()</code>, then <code>await Promise.all([connected, loadProfileAsync()])</code>. In <code>mountNoticeEffect</code>, save <code>const handler = (payload) =&gt; onNotice(payload)</code> and call both <code>socket.off('lab:notice', handler)</code> and <code>socket.disconnect()</code> in <code>cleanup()</code>. In <code>handleMatchRequest</code>, wrap <code>await persistMatch(...)</code> in <code>try/catch</code>, move <code>emitToSocket</code> + <code>ack({ ok: true, matchId: match.id })</code> after <code>await</code>, and put <code>queue.unshift(opponent)</code> + <code>ack({ ok: false, error: err.message })</code> in <code>catch</code>. In <code>appendMessageImmutable</code>, return <code>[...prevMessages, newMessage]</code>.</li>
<li><strong>Task 6:</strong> In <code>attachClusterAdapter</code>, create <code>const pubClient = new Redis({ host: '127.0.0.1', port: redisPort, lazyConnect: true }); const subClient = pubClient.duplicate(); await Promise.all([pubClient.connect(), subClient.connect()]); io.adapter(createAdapter(pubClient, subClient));</code>. In <code>chooseStickyStrategy</code>, return <code>'sticky-sid-ip'</code>; in <code>pickProxyWorker</code>, check <code>sidToWorker.get(sid)</code> first and fall back to hashing <code>req.headers['x-client-ip']</code>. In <code>createClusterPresence</code>, use key <code>&#96;presence:sockets:&#36;{userId}&#96;</code> with Redis commands <code>redis.sadd</code>, <code>redis.srem</code>, <code>redis.scard</code>, and <code>redis.smembers</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution snippets for the trickiest parts (Task 4 sanitizer &amp; Task 6 sticky proxy)</summary>
<pre><code class="language-javascript">// Hint 3a: Task 4 — safe recursive sanitizer keeping Buffer intact and breaking circular refs
export function sanitizePayload(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'object') return value;
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return value;
  if (value instanceof Date) return value.toISOString();
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  if (value instanceof Set) return Array.from(value, (x) =&gt; sanitizePayload(x, seen));
  if (value instanceof Map) {
    const o = {};
    for (const [k, v] of value.entries()) o[String(k)] = sanitizePayload(v, seen);
    return o;
  }
  if (Array.isArray(value)) return value.map((x) =&gt; sanitizePayload(x, seen));
  const o = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) o[k] = sanitizePayload(v, seen);
  }
  return o;
}

// Hint 3b: Task 6 — sticky-sid-ip branch in pickProxyWorker
if (sid &amp;&amp; sidToWorker.has(sid)) return sidToWorker.get(sid);
const key = String(req.headers['x-client-ip'] || req.socket?.remoteAddress || '127.0.0.1');
let hash = 0;
for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) &gt;&gt;&gt; 0;
return hash % workerCount;</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade your own work objectively by running the scripts and checking each criterion below:</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Baseline diagnosis &amp; 12-row worksheet</td><td>1</td><td>Ran <code>kiem-thu.mjs diagnose</code> on untouched starter (<code>0/4 PASS</code>) and completed all 12 rows (<code>[3a]</code>–<code>[6c]</code>: symptom, Q layer, root cause) before editing.</td></tr>
<tr><td>Task 2 — Automated Q1–Q4 decision tree probe</td><td>1.5</td><td><code>chan-doan-cay.mjs</code> outputs <code>none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</code>, <code>5/5 dung</code>, and 0 typo hits in wire frames.</td></tr>
<tr><td>Task 3 — Q1 auth, Upgrade proxy fallback, blackhole &amp; curl</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>PASS</code> (<code>[3a]–[3c]</code> all <code>ok=true</code>) and <code>chay-probe.mjs --self-check</code> returns HTTP 200 OPEN + <code>/health/socket</code> JSON.</td></tr>
<tr><td>Task 4 — Q2 wire parser, namespace/room guard &amp; sanitizer</td><td>1.5</td><td><code>kiem-thu.mjs 4</code> prints <code>PASS</code> (<code>frames=6/6</code>, <code>rejectUndefined=true</code>, <code>serverThrew=false</code>, intact <code>BigInt</code>/<code>Map</code>/<code>Set</code>/<code>Buffer</code>/<code>[Circular]</code>).</td></tr>
<tr><td>Task 5 — Q3 timing/StrictMode &amp; Q4 async rollback/FE state</td><td>2</td><td><code>kiem-thu.mjs 5</code> prints <code>PASS</code> (<code>welcome=1</code>, <code>openSockets=1</code>, <code>noticeFires=1</code>, <code>opponentRestored=true</code>, <code>rerenders=3/3</code>).</td></tr>
<tr><td>Task 6 — 3 cluster bugs on live local Redis</td><td>2</td><td><code>kiem-thu.mjs 6</code> prints <code>PASS</code> (<code>RedisAdapter</code> &times;3, <code>recv=3/3</code>, <code>psubscribeThread42=true</code>, <code>pollingConnect=6/6</code>, Redis presence no-flap).</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>kiem-thu.mjs all</code> prints <code>4/4 nhiem vu PASS</code> (exit 0) and <code>chan-doan-cay.mjs</code> matches reference verbatim.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>The complete working solution lives in <code>chay/io-lab-10/giai/chan-doan-cay.mjs</code> (Task 2) and <code>chay/io-lab-10/giai/labflow-chandoan.mjs</code> (Tasks 3–6). Below are the Task 1 answer key, key implementations, and full acceptance run output.</p>
<p><strong>0) Task 1 completed diagnosis table (<code>[3a]</code>–<code>[6c]</code>):</strong></p>
<table>
<thead><tr><th>Check</th><th>Layer</th><th>Root cause</th></tr></thead>
<tbody>
<tr><td><code>[3a]</code></td><td>Q1</td><td>Auth middleware omits <code>next()</code> on valid token, logs nothing, and <code>/health/socket</code> returns 404.</td></tr>
<tr><td><code>[3b]</code></td><td>Q1</td><td>Client sets <code>transports: ['websocket', 'polling']</code> without <code>tryAllTransports: true</code>, looping WS 400 forever.</td></tr>
<tr><td><code>[3c]</code></td><td>Q1</td><td>Blocked by <code>[3a]</code> initially; trusting local <code>socket.connected</code> misses silent TCP blackholes until <code>ping timeout</code>.</td></tr>
<tr><td><code>[4a]</code></td><td>Q2 / Q3</td><td><code>classifyWireFrame</code> always returns <code>UNKNOWN</code>; listener uses wrong casing (<code>Chat:new-message</code>) and wrong namespace (<code>/</code> instead of <code>/chat</code>).</td></tr>
<tr><td><code>[4b]</code></td><td>Q2</td><td><code>buildRoomName</code> interpolates <code>undefined</code> into <code>thread:undefined</code> and emits without checking room size.</td></tr>
<tr><td><code>[4c]</code></td><td>Q2</td><td>Unsanitized <code>BigInt</code>/circular ref throws on <code>emit()</code>; <code>Map</code>/<code>Set</code>/<code>NaN</code> degrade silently in JSON.</td></tr>
<tr><td><code>[5a]</code></td><td>Q3</td><td>Listener attached after <code>await</code> misses immediate greeting; StrictMode cleanup passes new arrow to <code>off()</code> and omits <code>disconnect()</code>.</td></tr>
<tr><td><code>[5b]</code></td><td>Q4</td><td>Unguarded async DB write swallows error after <code>queue.shift()</code>, loses opponent, and sends fake <code>ack({ ok: true })</code>.</td></tr>
<tr><td><code>[5c]</code></td><td>Q4</td><td><code>prevMessages.push(...)</code> mutates array in place so <code>Object.is(prev, next) === true</code> and React skips re-renders.</td></tr>
<tr><td><code>[6a]</code></td><td>Q2 (Cluster)</td><td>Redis adapter is never attached; workers stay on in-memory <code>Adapter</code>, delivering only 1/3 and publishing nothing to Redis.</td></tr>
<tr><td><code>[6b]</code></td><td>Q1 (Cluster)</td><td>Stateless <code>round-robin</code> routes follow-up polling requests to another worker, triggering HTTP 400 <code>"Session ID unknown"</code>.</td></tr>
<tr><td><code>[6c]</code></td><td>Q4 (Cluster)</td><td>In-process <code>Map</code> only sees local worker sockets, so closing Tab A on W0 falsely marks user offline while Tab B stays open on W1.</td></tr>
</tbody>
</table>
<p><strong>1) Key solution code — <code>chay/io-lab-10/giai/chan-doan-cay.mjs</code> (Task 2):</strong></p>
<pre><code class="language-javascript">// Key excerpts from chay/io-lab-10/giai/chan-doan-cay.mjs
export async function checkQ1(url, token) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
    timeout: 1500,
    auth: token ? { token, user: 'Nam' } : { user: 'Nam' },
  });
  const wireFrames = [];
  const attachWireSpy = () =&gt; {
    const engine = socket.io?.engine;
    if (engine) engine.on('packet', (pkt) =&gt; wireFrames.push(formatWireFrame(pkt)));
  };
  attachWireSpy();
  socket.io.on('open', attachWireSpy);

  const result = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, error: 'timeout' }), 1500);
    socket.once('connect', () =&gt; {
      clearTimeout(t);
      resolve({ ok: true, transport: socket.io.engine.transport.name });
    });
    socket.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, error: err.message });
    });
  });
  return { ...result, socket, wireFrames };
}

export function mapSymptomToStartQuestion(symptomKey) {
  const table = {
    'client-not-receiving': 'Q1',
    'some-events-missing': 'Q2',
    'handler-not-firing': 'Q3',
    'handler-runs-no-effect': 'Q4',
    'cluster-1-over-n-missing': 'Q2',
  };
  return table[symptomKey] ?? 'UNKNOWN';
}</code></pre>
<p><strong>2) Key solution code — <code>chay/io-lab-10/giai/labflow-chandoan.mjs</code> (Tasks 3–6):</strong></p>
<pre><code class="language-javascript">// Key excerpts from chay/io-lab-10/giai/labflow-chandoan.mjs
// Task 3 — Q1: structured auth/connect logs + next() + tryAllTransports + ack check
export function buildResilientClientOptions({ token, user = 'An', timeoutMs = 1500 }) {
  return {
    transports: ['websocket', 'polling'],
    tryAllTransports: true,
    reconnection: true,
    reconnectionDelay: 100,
    reconnectionDelayMax: 300,
    timeout: timeoutMs,
    auth: token ? { token, user } : { user },
  };
}

export async function sendWithDeliveryCheck(socket, event, payload, timeoutMs = 250) {
  if (!socket.connected) return { delivered: false, reason: 'local_disconnected' };
  try {
    const ack = await socket.timeout(timeoutMs).emitWithAck(event, payload);
    return { delivered: Boolean(ack?.ok), reason: 'acked', ack };
  } catch {
    return { delivered: false, reason: 'ack_timeout_or_blackhole' };
  }
}

// Task 4 — Q2: wire frame classifier (Engine.IO-prefixed, including 451- binary frames) + strict room guard
export function classifyBinaryWireFrame(rawFrame) {
  if (/^45[0-9]+-/.test(rawFrame)) {
    const dash = rawFrame.indexOf('-');
    let rest = rawFrame.slice(dash + 1);
    let namespace = '/';
    if (rest.startsWith('/')) {
      const comma = rest.indexOf(',');
      if (comma &gt; 0) { namespace = rest.slice(0, comma); rest = rest.slice(comma + 1); }
    }
    const arr = JSON.parse(rest);
    return { kind: 'SIO_BINARY_EVENT', namespace, eventName: arr[0] ?? null };
  }
  return null;
}

export function buildRoomName(prefix, id) {
  if (typeof prefix !== 'string' || prefix.trim() === '') throw new Error('Invalid room prefix');
  const badNum = typeof id === 'number' &amp;&amp; !Number.isFinite(id);
  const badStr = typeof id === 'string' &amp;&amp; id.trim() === '';
  if (id === undefined || id === null || badNum || badStr) {
    throw new Error(&#96;Invalid room id for prefix "&#36;{prefix}": &#36;{String(id)}&#96;);
  }
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

export function emitToRoomSafe(io, prefix, id, event, payload, auditLogs) {
  const room = buildRoomName(prefix, id);
  const size = io.sockets.adapter.rooms.get(room)?.size ?? 0;
  auditLogs.push({ room, event, size });
  if (size === 0) return { emitted: false, room, size };
  io.to(room).emit(event, payload);
  return { emitted: true, room, size };
}

// Task 5 — Q3 &amp; Q4: synchronous listener, StrictMode teardown, DB rollback, immutable array
export async function createSafeWelcomeClient(url, loadProfileAsync, onWelcome) {
  const socket = createClient(url, { transports: ['websocket'], reconnection: false, autoConnect: false });
  socket.on('lab:welcome', onWelcome);
  const connected = new Promise((res, rej) =&gt; {
    socket.once('connect', res);
    socket.once('connect_error', rej);
  });
  socket.connect();
  await Promise.all([connected, loadProfileAsync()]);
  return socket;
}

export async function handleMatchRequest({ queue, caller, persistMatch, emitToSocket, ack }) {
  const opponent = queue.shift();
  if (!opponent) {
    queue.push(caller);
    if (typeof ack === 'function') ack({ ok: true, queued: true });
    return { status: 'queued' };
  }
  try {
    const match = await persistMatch(caller, opponent);
    emitToSocket(opponent.socketId, 'lab:matched', { matchId: match.id, partner: caller.userId });
    if (typeof ack === 'function') ack({ ok: true, matchId: match.id });
    return { status: 'matched', matchId: match.id };
  } catch (err) {
    queue.unshift(opponent);
    if (typeof ack === 'function') ack({ ok: false, error: err.message });
    return { status: 'error', error: err.message };
  }
}

export function appendMessageImmutable(prevMessages, newMessage) {
  return [...prevMessages, newMessage];
}

// Task 6 — Cluster: Redis adapter + sticky-sid-ip + Redis SADD/SREM/SCARD presence
export async function attachClusterAdapter(io, redisPort) {
  const pubClient = new Redis({ host: '127.0.0.1', port: redisPort, lazyConnect: true });
  const subClient = pubClient.duplicate();
  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient, subClient));
  return async () =&gt; { await Promise.allSettled([pubClient.quit(), subClient.quit()]); };
}

export function createClusterPresence({ redis }) {
  const keyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;
  return {
    async onConnect(userId, socketId) {
      const key = keyOf(userId);
      await redis.sadd(key, socketId);
      const count = await redis.scard(key);
      return { status: 'online', count, shouldEmitOnline: count === 1 };
    },
    async onDisconnect(userId, socketId) {
      const key = keyOf(userId);
      await redis.srem(key, socketId);
      const count = await redis.scard(key);
      return { status: count &gt; 0 ? 'online' : 'offline', count, shouldEmitOffline: count === 0 };
    },
    async getSocketCount(userId) { return await redis.scard(keyOf(userId)); },
    async getMembers(userId) { return await redis.smembers(keyOf(userId)); },
  };
}</code></pre>
<p><strong>3) Full acceptance run output (<code>node chay/io-lab-10/giai/kiem-thu.mjs all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB 10 (TASKS 3-6) ===

--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): PASS ---
  [3a] Auth &amp; server log: frame44=4/4 | authMatch=4/4 | validConnect=true | logs(rej=4,ok=1) | health=true | ok=true
  [3b] Proxy strip Upgrade: tryAllTransports=true | connected=true | transport=polling | firstErr=none | ok=true
  [3c] Blackhole trap: flagWhileDead=true | srvReceived=0 | deliveryCheck=false(ack_timeout_or_blackhole) | disconnect=ping timeout | ok=true

--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): PASS ---
  [4a] Wire parser &amp; Scenario A: frames=6/6 | wireHasFrame=true | received=1 | ok=true
  [4b] Scenario B room guard: rejectUndefined=true | thread42(emit=true,size=1) | thread999(emit=false,size=0) | ok=true
  [4c] Scenario C payload: serverThrew=false | tagsLen=2 | metaRoom=42 | big=9007199254740993 | circular=[Circular] | ok=true

--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): PASS ---
  [5a] Q3 timing &amp; StrictMode: welcome=1 | openSockets=1 | noticeFires=1 | ok=true
  [5b] Q4 async rollback: opponentRestored=true | ackOk=false | falseEmit=0 | ok=true
  [5c] Q4 FE immutable state: rerenders=3/3 | finalLen=4 | initialUntouched=true | ok=true

--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): PASS ---
  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=RedisAdapter,RedisAdapter,RedisAdapter | recv=3/3 | psubscribeThread42=true | ok=true
  [6b] Bug 2 (Sticky polling): mode=sticky-sid-ip | pollingConnect=6/6 | sawHttp400UnknownSid=false | rrPostProof=200,400,200,400 | ok=true
  [6c] Bug 3 (Presence flap): closeTabA(status=online,count=1) | closeTabB(status=offline,count=0) | redisLeft=0 | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Why each decision matters:</strong> Using <code>tryAllTransports: true</code> preserves fast WebSocket-first connections on healthy networks while giving corporate-proxy users a working polling fallback. Checking room size before emit and rejecting <code>undefined</code> IDs turns silent Q2 disappearances into immediate loud errors. Wrapping async handlers in <code>try/catch</code> with queue rollback guarantees a transient DB failure never corrupts matchmaking or crashes the worker. And combining <code>/health/socket</code>, Redis <code>PSUBSCRIBE</code>, sticky routing, and Redis <code>SADD</code>/<code>SCARD</code> eliminates all three cluster-only blind spots before production.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Challenge 1 — Add a mid-session Redis-island alert (commit <code>82084b1e2</code>):</strong> Extend Task 6 so Worker 2 starts while Redis is temporarily unreachable (falls back to in-memory <code>Adapter</code> instead of crashing), then write a monitor script polling <code>/health/socket</code> across all three workers that flags an alert whenever any worker reports <code>adapter !== "RedisAdapter"</code> in a multi-worker cluster. <em>Done when:</em> your monitor prints the exact island worker port and exits non-zero until all 3 workers report <code>RedisAdapter</code>.</li>
<li><strong>Challenge 2 — Measure <code>hash-cookie-io</code> vs. <code>sticky-sid-ip</code> with a cookie-aware polling client:</strong> Spin up two standalone Socket.IO v4 polling workers with <code>cookie: true</code> explicitly enabled on the server (Socket.IO v4 disables the <code>io</code> cookie by default, so without <code>cookie: true</code> the server never sends <code>Set-Cookie: io=&lt;sid&gt;</code>), put your own mini HTTP proxy in front of them, and add a <code>hash-cookie-io</code> routing mode to that proxy (falling back to round-robin when request #1 has no <code>Cookie: io=...</code> header, then hashing the <code>io</code> cookie value on request #2+). Send 10 polling clients with a real cookie jar through both modes to verify that even when the server enables <code>cookie: true</code> and clients send back <code>Cookie: io=&lt;sid&gt;</code> on request #2, most clients still fail with HTTP 400 (Lesson 10.5 measured only ~2/20 connecting with <code>cookie: true</code>, and 7/20 without it) because request #1 had no cookie yet and often landed on a different worker than the cookie hash. <em>Done when:</em> your script logs a connect rate well below 10/10 with HTTP 400 errors under <code>hash-cookie-io</code> vs. 10/10 with zero HTTP 400 under <code>sticky-sid-ip</code>.</li>
<li><strong>Challenge 3 — Build an ESLint/runtime guard against unguarded async Socket.IO handlers:</strong> Write a wrapper <code>safeOn(socket, event, asyncHandler)</code> that automatically wraps every handler in <code>try/catch</code>, logs structured JSON errors with <code>{ event, socketId, err }</code>, and invokes the trailing callback argument (if it is a function) with <code>{ ok: false, error: 'INTERNAL_ERROR' }</code> so no handler can ever trigger an unhandled rejection. <em>Done when:</em> a handler throwing synchronously or asynchronously returns <code>{ ok: false }</code> to <code>emitWithAck</code> without triggering <code>process.on('unhandledRejection')</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>What this lab maps to at work (FPT Software OJT / backend on-call):</strong> When a production chat, live dashboard, or notification feature breaks, junior engineers scatter logs, redeploy three times, and lose an hour. Senior engineers run the Q1–Q4 tree in five minutes: DevTools WS Messages + <code>curl</code> handshake + <code>/health/socket</code> + <code>redis-cli PSUBSCRIBE</code>. Being able to separate client, proxy, handler, DB, and cluster layers calmly is one of the highest-signal skills in backend interviews.</p>
<ul>
<li><strong>Interview Q1: "Users report chat messages aren't showing up in our Socket.IO app. Walk me through how you debug it."</strong><br /><em>Model answer:</em> I run a 4-step decision tree and stop at the first red check: Q1 confirm connection (DevTools WS 101, transport name, <code>connect_error</code> for frame <code>44</code> auth rejections, server logs); Q2 inspect WS Messages for frame <code>42["event",...]</code> (frame present = receive-side casing/namespace/listener bug; absent = emit-side empty room / <code>:undefined</code> / Redis adapter); Q3 confirm handler entry and watch for late registration or StrictMode duplicate sockets; Q4 verify real side effects (guarded async DB write before ack, room state, and immutable frontend state update).</li>
<li><strong>Interview Q2: "After scaling our Socket.IO backend from 1 to 4 pods, ~75% of users miss broadcasts and polling users randomly see HTTP 400. What happened?"</strong><br /><em>Model answer:</em> Two separate cluster issues. Missing ~3/4 broadcasts means <code>@socket.io/redis-adapter</code> is not attached (or failed at startup on some pods) — confirm with per-worker <code>/health/socket</code> (<code>Adapter</code> vs. <code>RedisAdapter</code>) and <code>redis-cli PSUBSCRIBE 'socket.io#*'</code>. Random polling HTTP 400 (<code>"Session ID unknown"</code>) means missing sticky sessions at the load balancer — fix with <code>ip_hash</code> or sid-based sticky routing (avoiding <code>hash &#36;cookie_io</code> because the first handshake request has no cookie yet).</li>
<li><strong>Interview Q3: "Why shouldn't you rely on <code>socket.connected</code> to show 'Online' or assume an <code>emit()</code> succeeded?"</strong><br /><em>Model answer:</em> <code>socket.connected</code> is only a local client guess. On a silent drop (laptop lid closed, tunnel), TCP sends no FIN/RST, so the flag stays <code>true</code> until <code>pingInterval + pingTimeout</code> expires (tens of seconds) while emits disappear. Use <code>emitWithAck</code> with a timeout for delivery checks, and keep authoritative presence on the server in Redis (<code>SADD</code>/<code>SREM</code>/<code>SCARD</code>) across workers.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Q1–Q4 decision tree</span><span class="v">Four ordered checkpoints (connected &rarr; on wire &rarr; handler ran &rarr; side effect happened) that pinpoint realtime bugs without blind logging.</span></div>
<div class="kv"><span class="k">Frame 44</span><span class="v">Socket.IO <code>CONNECT_ERROR</code> packet sent over an already-open 101 WebSocket when auth middleware rejects with <code>next(new Error(...))</code>.</span></div>
<div class="kv"><span class="k">tryAllTransports</span><span class="v">Engine.IO 6.6 client flag allowing WebSocket-first clients to fall back to polling when a proxy strips the <code>Upgrade</code> header.</span></div>
<div class="kv"><span class="k">TCP blackhole</span><span class="v">Silent network drop where no bytes pass and no TCP close occurs, leaving <code>socket.connected === true</code> until <code>ping timeout</code>.</span></div>
<div class="kv"><span class="k">Silent Promise rejection</span><span class="v">An unguarded <code>await</code> inside an <code>async</code> Socket.IO handler that drops errors or crashes Node without sending an ack.</span></div>
<div class="kv"><span class="k">PSUBSCRIBE 'socket.io#*'</span><span class="v">Redis command subscribing to all Socket.IO adapter channels to prove whether cross-worker emits are published.</span></div>
<div class="kv"><span class="k">/health/socket</span><span class="v">Per-worker internal health endpoint reporting <code>adapter.constructor.name</code> (<code>RedisAdapter</code> vs. <code>Adapter</code>), socket count, and room count.</span></div>
<div class="kv"><span class="k">Sticky session (ip_hash)</span><span class="v">Load-balancer rule routing every polling request of one client to the same worker to avoid HTTP 400 <code>"Session ID unknown"</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use the Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4 decision tree and stop at the first failing layer; never debug Q2–Q4 while Q1 is broken, and skip Q1 if you already see frame <code>42[...]</code> on the wire.</li>
<li>At Q1, verify handshake with <code>curl</code>, inspect frame <code>44</code> via <code>connect_error</code>, log auth/connect events on the server, enable <code>tryAllTransports: true</code> for WebSocket-first clients, and use <code>emitWithAck</code> instead of trusting <code>socket.connected</code>.</li>
<li>At Q2, read Engine.IO-prefixed wire frames (<code>42</code>, <code>42/nsp,</code>, <code>451-</code>; distinguishing them from unprefixed Socket.IO parser packets <code>2</code>/<code>51-</code>) to separate receive bugs from emit bugs, forbid <code>undefined</code> room IDs via one helper, log room sizes before emit, and sanitize non-JSON-safe payloads.</li>
<li>At Q3–Q4, register listeners synchronously before <code>await</code>, clean up React StrictMode with exact function references plus <code>disconnect()</code>, wrap every async handler in <code>try/catch</code> with rollback, and update frontend state immutably.</li>
<li>In clusters, test with multiple local workers + Redis before deploying, and combine <code>/health/socket</code>, <code>PSUBSCRIBE 'socket.io#*'</code>, sticky <code>ip_hash</code>/<code>sid</code> routing, and Redis <code>SADD</code>/<code>SREM</code>/<code>SCARD</code> presence.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Reference for Engine.IO packets, transport fallback, troubleshooting connection issues, and cluster adapters.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Exact reference for <code>io.use()</code> middleware, <code>io.sockets.adapter.rooms</code>, <code>io.of()</code> namespaces, and server-side emit/ack semantics.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Client options including <code>transports</code>, <code>tryAllTransports</code>, <code>autoConnect</code>, <code>connect_error</code>, and <code>emitWithAck</code>.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — The WebSocket API</span><span class="lc-sub">Underlying RFC 6455 HTTP 101 Upgrade handshake, frame lifecycle, and close behavior underneath Socket.IO.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài Lab thực hành · Sách công thức chẩn đoán: Cây Q1–Q4 &amp; Xử lý 3 lỗi cụm</span>
<h2>Chẩn đoán và vá sự cố LabFlow Live Desk bằng cây quyết định Q1–Q4 và bộ công cụ săn lỗi cụm</h2>
<p class="lead">Sau khi hoàn thiện Cổng thiết bị IoT ở Sprint 9, cả nhóm chuẩn bị đưa <strong>LabFlow Live Desk (Sprint 10)</strong> vào buổi bảo vệ SWP391 và bàn giao OJT — đúng lúc năm ticket sự cố realtime (thời gian thực) có triệu chứng na ná nhau nổ liên tiếp trên kênh trực. Sinh viên báo "tin nhắn chat không hiện", "ứng dụng báo đang kết nối mà gửi tin đi mất hút", "đóng một tab là đèn online nháy tắt", và "mở lên ba worker (tiến trình máy chủ) thì hai phần ba lớp mất thông báo". Thay vì rải 40 dòng <code>console.log</code> mù quáng rồi đoán hàng giờ, bạn sẽ tự tay dựng bộ dò cây quyết định Q1–Q4 trên <code>socket.io</code> 4.8.3 thật, rồi chẩn đoán và vá bốn nhóm sự cố bao phủ toàn bộ Chương 10: Q1 kết nối &amp; nâng cấp qua proxy, Q2 đọc khung trên dây &amp; room/payload, Q3–Q4 thứ tự gắn handler &amp; lỗi async thầm lặng, và cả ba lỗi đặc thù cụm trên Redis chạy thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tiếp nối dự án xuyên suốt khoá học từ <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> đến <a href="/courses/socket-io/learn?lessonSlug=io-lab-9">Lab 9</a>, bạn đóng vai kỹ sư backend trực sự cố (on-call — trực xử lý lỗi sản xuất) cho <strong>LabFlow Live Desk (Sprint 10 — Diễn tập trực sự cố realtime)</strong>. Năm ticket khẩn cấp rơi xuống Slack ngay trước giờ demo, và nhìn bề ngoài cả năm đều nghe giống hệt nhau — "Socket.IO bị hỏng":</p>
<ul>
<li><strong>Ticket 1 (Dựng bộ dò cây quyết định Q1–Q4 — Bài 10.1):</strong> Cả nhóm vẫn quen tay bật <code>DEBUG="socket.io*"</code> và rải log mỗi khi chat lỗi. Bạn cần hoàn thiện <code>chan-doan-cay.mjs</code> chạy qua năm ca lỗi gài sẵn (<code>none</code>, <code>q1</code>, <code>q2</code>, <code>q3</code>, <code>q4</code>) theo đúng thứ tự, dừng ngay ở câu hỏi đỏ đầu tiên, chứng minh vì sao log dây thô mù tịt trước lỗi gõ sai tên listener (hàm nghe sự kiện) ở Q3, và ánh xạ triệu chứng sang câu hỏi bắt đầu.</li>
<li><strong>Ticket 2 (Q1: Client có connected không? — Bài 10.2):</strong> Sinh viên có token hợp lệ bị treo im lặng lúc kết nối vì một nhánh middleware (lớp trung gian) xác thực quên gọi <code>next()</code> trong khi server không ghi một dòng log kết nối hay từ chối nào; client đứng sau proxy mạng trường gỡ header <code>Upgrade</code> thì lặp lỗi <code>websocket error</code> mãi mãi thay vì lùi về polling (tái hiện đúng lỗi thật của <code>cuongthai.com</code>); và khi laptop rơi vào hố đen mạng TCP (không truyền byte, không đóng socket), giao diện vẫn tin cờ <code>socket.connected === true</code> khiến tin nhắn bốc hơi cho tới khi nổ <code>ping timeout</code> (hết giờ nhịp tim).</li>
<li><strong>Ticket 3 (Q2: Event có trên dây không? — Bài 10.3):</strong> Đồng đội mới chưa đọc được khung dây (wire frame); một màn hình chat nhận khung <code>42/chat,["chat:new-message",...]</code> trên dây nhưng handler (hàm xử lý) chạy 0 lần do sai chữ hoa/thường và sai namespace (không gian tên); một tính năng khác phát tin vào <code>thread:undefined</code> (<code>room size = 0</code>) mà trình biên dịch không báo lỗi nào; còn lệnh phát payload giàu kiểu dữ liệu lại ném ngoại lệ ngay trên server vì <code>BigInt</code>/vòng tham chiếu và âm thầm làm hỏng <code>Map</code>, <code>Set</code>, <code>NaN</code>.</li>
<li><strong>Ticket 4 (Q3 &amp; Q4: Handler và side effect — Bài 10.4):</strong> Client chờ <code>await</code> tải hồ sơ xong mới gọi <code>socket.on('lab:welcome', ...)</code> nên lỡ sạch lời chào server phát ngay lúc <code>connection</code>; chế độ React StrictMode để rò hai socket và chạy thông báo hai lần vì hàm dọn dẹp truyền hàm mũi tên mới vào <code>off()</code> và quên <code>disconnect()</code>; handler ghép cặp lấy sinh viên đang chờ ra khỏi hàng đợi trước khi gọi DB bất đồng bộ không bọc <code>try/catch</code> (khiến sinh viên đó bốc hơi khỏi hàng đợi còn người gọi nhận <code>ack({ ok: true })</code> giả); và reducer phía giao diện dùng <code>push()</code> sửa mảng tại chỗ khiến React không vẽ lại màn hình.</li>
<li><strong>Ticket 5 (Ba lỗi đặc thù cụm — Bài 10.5):</strong> Chạy một worker trên máy cá nhân mọi thứ đều xanh, nhưng vừa lên cụm 3 worker thì: (1) chỉ 1/3 sinh viên nhận thông báo vì các worker đang chạy <code>Adapter</code> trong RAM và kênh Redis <code>PSUBSCRIBE 'socket.io#*'</code> im bặt; (2) client dùng polling (hỏi vòng HTTP) dính <code>HTTP 400 "Session ID unknown"</code> dưới chế độ chia tải luân phiên (và cả dưới <code>hash &#36;cookie_io</code> vì lượt bắt tay đầu tiên chưa có cookie); và (3) đóng Tab A ở Worker 0 làm bạn bè thấy user nháy thành <code>offline</code> dù Tab B vẫn đang mở trên Worker 1.</li>
</ul>
<p><strong>Năm ticket ánh xạ sang Nhiệm vụ 1–6 thế nào:</strong> Ticket 1 là bài dựng bộ dò cây quyết định độc lập bạn hoàn thiện ở <strong>Nhiệm vụ 2</strong> (<code>chan-doan-cay.mjs</code>). Ticket 2–5 ánh xạ 1-1 sang <strong>4 nhóm sự cố</strong> mà <code>kiem-thu.mjs diagnose</code> kiểm tra ở <strong>Nhiệm vụ 1</strong> (<code>0/4 PASS</code>) và bạn lần lượt vá ở <strong>Nhiệm vụ 3–6</strong>.</p>

<div class="note-ct"><strong>Sự cố thật của cuongthai.com được tái hiện trong bài lab này:</strong> Mọi lỗi ở Sprint 10 đều lấy trực tiếp từ các phép đo và lịch sử git thật của <strong>cuongthai.com</strong> trong Bài 10.1–10.5: năm commit lịch sử trải đúng Q1–Q4 (<code>110097d08</code> ngoại tuyến mãi ở Q1, <code>0852eb4ed</code> &amp; <code>82084b1e2</code> phát vào room rỗng / không gắn Redis adapter muộn ở Q2, <code>8a87e3298</code> handler chạy hai lần ở Q3, <code>3981e9a00</code> lọc audience sai ở Q4); lỗi thật tại <code>frontend/src/lib/socket.ts:117</code> đặt <code>transports: ['websocket', 'polling']</code> nhưng thiếu <code>tryAllTransports: true</code> cùng 0 dòng logger trong <code>messaging.socket.ts:372-409</code>; 21 chỗ dựng tên room từ biến mà <code>tsc --strict</code> báo 0 lỗi cho <code>user:&#36;{order.userId}</code>; lỗi tiềm ẩn thật ở <code>src/socket/doiKhang.socket.ts:524</code> (<code>dk:ghep</code>) khi <code>await</code> không có <code>try/catch</code> sau <code>hang.shift()</code>; phép đo Nginx thật chứng minh <code>hash &#36;cookie_io</code> chỉ nối được 7/20 client polling so với 20/20 ở <code>ip_hash</code>; và đoạn quét <code>io.sockets.sockets</code> + <code>onlineUserIds</code> Set cục bộ ở <code>src/socket/messaging.socket.ts:610-616</code>.</div>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung <strong>cây quyết định Q1–Q4</strong> giống như thợ điện cầm đồng hồ vạn năng đo một chiếc đèn bàn không sáng qua đúng bốn trạm thay vì tháo tung mọi linh kiện: Q1 đo ổ cắm trên tường xem có điện chưa (client có connected không?); Q2 đo dây dẫn xem dòng điện có chạy tới công tắc không (khung <code>42[...]</code> có trên dây không?); Q3 bấm công tắc xem có đóng mạch không (handler có chạy không?); và Q4 soi bóng đèn xem tim đèn có sáng thật không (DB có ghi dòng, room có đúng, state giao diện có đổi không?). Hãy hình dung <strong>bẫy <code>socket.connected</code></strong> giống như cột sóng Wi-Fi trên điện thoại vẫn hiện đủ vạch thêm cả phút sau khi tàu vừa chui vào hầm — đó chỉ là trí nhớ cục bộ cho tới khi nhịp tim hết giờ. Hãy hình dung <strong>Redis <code>PSUBSCRIBE 'socket.io#*'</code></strong> như cắm tai nghe trực tiếp vào tổng đài nối các chi nhánh: nếu Chi nhánh 0 phát thông báo mà tổng đài im phăng phắc, dây nối tổng đài (Redis adapter) chắc chắn chưa cắm. Cuối cùng, hãy hình dung <strong><code>hash &#36;cookie_io</code> gãy với polling</strong> giống lễ tân phân phòng khách mới đến bằng thẻ tên mà phải <em>vào phòng rồi</em> khách mới được phát — lượt gõ cửa đầu chưa có thẻ nên bị đẩy ngẫu nhiên, tới lượt hai quay lại cầm thẻ thì bị điều sang nhầm cửa.</p>

<p><strong>Góc độ bảo mật và rủi ro vận hành:</strong> Thiếu kỷ luật chẩn đoán tạo ra bốn mối nguy thật trên production (môi trường chạy thật). Thứ nhất, <strong>sập toàn tiến trình (DoS) vì Promise bị từ chối không bắt</strong>: một handler <code>async</code> thiếu <code>try/catch</code> có thể làm Node.js thoát mã 1 chỉ vì một ràng buộc DB lỗi, cắt đứt đồng thời hàng nghìn socket đang mở (hoặc nếu bị che bởi <code>process.on('unhandledRejection')</code>, client treo chờ ack còn hàng đợi trong RAM bị hỏng âm thầm). Thứ hai, <strong>lộ cấu trúc nội bộ qua <code>/health/socket</code></strong>: endpoint kiểm sức khoẻ chứa PID, số kết nối và loại adapter chỉ được gọi trong mạng nội bộ, tuyệt đối không mở công khai qua Nginx. Thứ ba, <strong>va chạm phòng <code>user:undefined</code></strong>: nếu một lỗi nội suy chuỗi tạo ra <code>user:undefined</code> và có client nào vô tình join đúng phòng đó, thông báo riêng tư sẽ bị rò chéo người dùng. Thứ tư, <strong>giả mạo trạng thái online</strong>: tin cờ <code>socket.connected</code> hay báo cáo từ phía client giúp máy treo hoặc kẻ xấu làm sai lệch trạng thái hiện diện — nguồn sự thật phải nằm trên server/Redis.</p>

<p><strong>Các bài nền Chương 10 được luyện trong lab này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">10.1 Cây quyết định</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">10.2 Q1: client có connected không?</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-3-q2">10.3 Q2: event có trên dây không?</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-4-q34">10.4 Q3 và Q4: handler và side effect</a> · <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">10.5 Bug đặc thù cluster</a>. <em>Bài liên quan nên ôn thêm:</em> <a href="/courses/socket-io/learn?lessonSlug=io-0-3-tren-day">0.3 Thứ trên dây</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">1.1 Race lúc connect</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2 Bốn lý do disconnect</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4 Auth middleware</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">2.2 pingInterval &amp; pingTimeout</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">2.3 Sticky sessions</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">2.4 Chẩn đoán bằng curl</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">4.3 Presence nhiều tab</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1 Vì sao Redis adapter</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2 Adapter API</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3 Khi Redis chết</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1 Quy trình 6 bước</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-3-javascript">Gỡ lỗi 2.3 Trace bất đồng bộ &amp; Promise bị từ chối</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-11-4-phuong-phap">Networking 11.4 Bảng kiểm theo tầng</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 Khung WebSocket</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 Cú nâng cấp WebSocket</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 Khối upstream &amp; ip_hash</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, <a href="/courses/react/learn?lessonSlug=rx-2-3-object-array">React 2.3 Cập nhật mảng bất biến</a>, <a href="/courses/react/learn?lessonSlug=rx-4-1-use-effect">React 4.1 useEffect &amp; StrictMode</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 Log JSON có cấu trúc</a>, <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication 5.5 Cuộc đua refresh token</a>, và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2 Hai máy sau cân bằng tải</a>. (Bảng tổng kết những gì sống sót qua đo lường của cả khoá sẽ học tiếp ở <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">Chương 11 — Bài 11.1</a>.) <strong>Thời lượng dự kiến:</strong> 75–105 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 4 nhóm sự cố</span><span class="lz-d">Chạy <code>kiem-thu.mjs diagnose</code> trên khung khởi đầu, quan sát <code>0/4 PASS</code> và gán từng triệu chứng về đúng Bài 10.1–10.5.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Dựng bộ dò cây Q1–Q4</span><span class="lz-d">Hoàn thiện <code>chan-doan-cay.mjs</code> (cổng <code>19151</code>): dừng ở câu đỏ đầu tiên trên 5 ca và chứng minh <code>DEBUG</code> mù ở Q3.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Vá Q1 kết nối &amp; hố đen</span><span class="lz-d">Mở thông nhánh xác thực hợp lệ, thêm log server có cấu trúc và <code>/health/socket</code>, bật đường lùi polling qua proxy gỡ Upgrade, kiểm giao tin qua hố đen và đo bằng <code>curl</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Vá Q2 dây, room &amp; payload</span><span class="lz-d">Giải mã khung dây có tiền tố Engine.IO (<code>0</code>/<code>40</code>/<code>42</code>/<code>44</code>/<code>451-</code>), sửa namespace &amp; hoa/thường, chặn <code>thread:undefined</code>, chuẩn hoá <code>BigInt</code>/<code>Map</code>/<code>Set</code>/vòng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vá Q3 &amp; Q4 handler/hiệu ứng</span><span class="lz-d">Gắn listener đồng bộ trước <code>await</code>, dọn StrictMode sạch, bọc <code>try/catch</code> hoàn trả hàng đợi và cập nhật mảng bất biến.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Vá 3 lỗi cụm trên Redis thật</span><span class="lz-d">Nối 3 worker qua Redis adapter + kiểm <code>PSUBSCRIBE</code>, vá polling HTTP 400 bằng định tuyến sticky, và chuyển presence sang trạng thái dùng chung trên Redis.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng Q4 — Tác dụng phụ (Side effect)</span><span class="lz-v">Ghi DB (bọc <code>try/catch</code> + hoàn trả hàng đợi), thành viên room (<code>buildRoomName</code> chặn <code>undefined</code>), presence trên Redis (<code>SADD</code>/<code>SREM</code>/<code>SCARD</code>), và state React bất biến (<code>[...prev, msg]</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng Q3 — Thực thi Handler</span><span class="lz-v">Đúng tên event &amp; namespace, đăng ký đồng bộ trước <code>await</code>, và dọn sạch React StrictMode (<code>socket.off(cùngHàm)</code> + <code>socket.disconnect()</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng Q2 — Khung dây &amp; phát tán cụm</span><span class="lz-v">Khung dây có tiền tố Engine.IO (<code>42[...]</code>, <code>42/chat,[...]</code>, <code>451-[...]</code>), log số socket trong room trước emit, chuẩn hoá payload an toàn, và Redis Pub/Sub (<code>PSUBSCRIBE 'socket.io#*'</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng Q1 — Kết nối &amp; Transport</span><span class="lz-v">Bắt tay HTTP (<code>curl</code> 200 OPEN / 101 WS), cờ <code>tryAllTransports: true</code> qua proxy gỡ Upgrade, khung <code>44{"message":...}</code> khi auth từ chối, sticky polling, và kiểm giao tin bằng ack vượt bẫy hố đen TCP.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn làm được năm kỹ năng cốt lõi:</p>
<ul>
<li>Khoanh vùng mọi lỗi realtime trong vài phút bằng cây quyết định Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4 theo đúng thứ tự, dừng ngay ở tầng hỏng đầu tiên thay vì rải <code>console.log</code> khắp nơi.</li>
<li>Chẩn đoán dứt điểm tầng Q1 bằng <code>curl</code> kiểm bắt tay, endpoint <code>/health/socket</code>, log server có cấu trúc, nhận diện khung từ chối <code>44</code>, bật <code>tryAllTransports: true</code> sau proxy gỡ <code>Upgrade</code>, và dùng <code>emitWithAck</code> thay vì tin cờ <code>socket.connected</code>.</li>
<li>Giải mã khung dây Engine.IO / Socket.IO để tách rõ ba kịch bản Q2: lỗi phía nhận (hoa/thường, namespace), lỗi phía phát (room rỗng / <code>thread:undefined</code>), và lỗi tuần tự hoá (<code>BigInt</code>, vòng tham chiếu, <code>Map</code>/<code>Set</code>, <code>NaN</code>).</li>
<li>Triệt tiêu các lỗi Q3–Q4 kinh điển: gắn listener muộn sau <code>await</code>, rò socket trong React StrictMode, silent Promise rejection (Promise lỗi thầm lặng) làm mất dữ liệu hàng đợi, và sửa mảng tại chỗ khiến giao diện không render lại.</li>
<li>Tái hiện và vá trọn bộ 3 lỗi đặc thù cụm ngay trên một máy với Redis chạy thật: lỗi 1/N mất tin (kiểm bằng <code>/health/socket</code> + <code>PSUBSCRIBE 'socket.io#*'</code>), lỗi polling HTTP 400 <code>"Session ID unknown"</code> do thiếu sticky session, và lỗi presence nhấp nháy bằng Redis <code>SADD</code>/<code>SREM</code>/<code>SCARD</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1: chạy <code>node chay/io-lab-10/khoi-dau/kiem-thu.mjs diagnose</code> trên khung khởi đầu in ra <code>0/4 nhiem vu PASS</code>, và bạn điền đủ bảng chẩn đoán 12 dòng (<code>[3a]</code>–<code>[6c]</code>: triệu chứng, tầng Q hỏng, nguyên nhân gốc) trước khi sửa mã.</li>
<li>Nhiệm vụ 2: chạy tệp <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> sau khi hoàn thành cho kết quả khớp từng dòng với <code>chay/io-lab-10/giai/task2-chan-doan-cay.txt</code> (<code>TONG KET CAY: none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</code> và <code>5/5 dung</code>).</li>
<li>Nhiệm vụ 3–6: chạy <code>node chay/io-lab-10/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> với mã thoát <code>0</code>, và chạy <code>node chay/io-lab-10/khoi-dau/chay-probe.mjs --self-check</code> xác nhận bắt tay HTTP 200 OPEN + JSON từ <code>/health/socket</code>.</li>
<li>Mọi script chỉ dùng cổng cục bộ <code>19151–19168</code> (nằm trong dải <code>19150–19199</code>), không cần trình duyệt hay Docker (chỉ cần Node 22+ và <code>redis-server</code> trên <code>PATH</code> cho Nhiệm vụ 6), tự dọn sạch kết nối và không để lại tiến trình chạy nền.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu hệ thống:</strong> <strong>Node.js 22+</strong> (mọi tệp đều dùng đuôi <code>.mjs</code> chuẩn ES module nên chạy thẳng trên Node 22+ không cần cờ bổ sung) và <code>redis-server</code> có sẵn trên <code>PATH</code> (Nhiệm vụ 6 tự bật Redis tạm ở cổng <code>19160</code> qua <code>cong-cu/redis-tam.mjs</code> rồi tự tắt khi xong). Không cần trình duyệt hay Docker. Mọi output mong đợi bên dưới đều được đo trực tiếp trên máy soạn (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>ioredis</code> 5.11.1, <code>redis-server</code> 8.2.2) — máy bạn sẽ khác ở tốc độ chạy và chuỗi <code>sid</code>/PID ngẫu nhiên (đã được công cụ kiểm chuẩn hoá), còn toàn bộ cờ kiểm tra và dòng tổng kết là ổn định 100%.</p>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-10/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-10 (4 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-io-10 &amp;&amp; cd lab-io-10
mkdir -p chay/io-lab-10/khoi-dau cong-cu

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

cat &gt; chay/io-lab-10/khoi-dau/chan-doan-cay.mjs &lt;&lt;'EOF'
// chay/io-lab-10/khoi-dau/chan-doan-cay.mjs — KHUNG KHỞI ĐẦU Nhiệm vụ 2 (Bài 10.1: Cây quyết định Q1 -&gt; Q4)
// Nhiệm vụ của bạn: hoàn thành 3 chỗ TODO (checkQ1, runDecisionTree, mapSymptomToStartQuestion)
// để script chạy qua 5 kịch bản (none, q1, q2, q3, q4) và dừng đúng câu hỏi đỏ đầu tiên.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';

const PORT = 19151;
const VALID_TOKEN = 'labflow-jwt-valid';

const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: chan-doan-cay.mjs vượt quá 25s');
  process.exit(1);
}, 25_000);
killTimer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const EIO_CODE = { open: '0', close: '1', ping: '2', pong: '3', message: '4', upgrade: '5', noop: '6' };
export function formatWireFrame(pkt) {
  const prefix = EIO_CODE[pkt?.type] ?? '?';
  return prefix + (pkt?.data ?? '');
}

async function startScenarioServer(bugMode) {
  const dbRows = [];
  const rawWireLog = [];
  const server = http.createServer();
  const io = new Server(server, { transports: ['websocket'] });

  io.use((socket, next) =&gt; {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No authentication token provided'));
    if (token !== VALID_TOKEN) return next(new Error('Invalid session'));
    socket.data.user = socket.handshake.auth.user || 'unknown';
    next();
  });

  io.on('connection', (socket) =&gt; {
    socket.join('thread:42');

    socket.on('chat:send', async (payload, ack) =&gt; {
      const insertRow = async () =&gt; {
        await sleep(15);
        if (bugMode === 'q4') {
          throw new Error('DB_CONSTRAINT_FAILED: thread_id foreign key');
        }
        const row = { id: dbRows.length + 1, threadId: payload.threadId, text: payload.text };
        dbRows.push(row);
        return row;
      };

      const targetRoom = bugMode === 'q2'
        ? &#96;thread:&#36;{payload.thread_id}&#96;
        : &#96;thread:&#36;{payload.threadId}&#96;;

      if (bugMode === 'q4') {
        insertRow().catch(() =&gt; {});
        rawWireLog.push(&#96;server-emit room=&#36;{targetRoom} event=chat:new-message&#96;);
        io.to(targetRoom).emit('chat:new-message', { threadId: payload.threadId, text: payload.text });
        if (typeof ack === 'function') ack({ ok: true, id: 99 });
        return;
      }

      const row = await insertRow();
      rawWireLog.push(&#96;server-emit room=&#36;{targetRoom} event=chat:new-message&#96;);
      io.to(targetRoom).emit('chat:new-message', { threadId: row.threadId, text: row.text });
      if (typeof ack === 'function') ack({ ok: true, id: row.id });
    });
  });

  await new Promise((resolve) =&gt; server.listen(PORT, '127.0.0.1', resolve));

  return {
    io,
    dbRows,
    rawWireLog,
    async close() {
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
    },
  };
}

// TODO 1: Hoàn thiện checkQ1(url, token)
// - Tạo client kết nối WebSocket (reconnection: false, timeout: 1500, auth: token ? { token, user: 'Nam' } : { user: 'Nam' }).
// - Gắn bộ nghe engine 'packet' để gom mọi khung dây qua formatWireFrame(pkt) vào mảng wireFrames.
// - Lắng nghe 'connect' (trả { ok: true, transport, socket, wireFrames }) và 'connect_error' (trả { ok: false, error: err.message, socket, wireFrames }).
export async function checkQ1(url, token) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
    timeout: 1500,
    auth: token ? { token, user: 'Nam' } : { user: 'Nam' },
  });
  const wireFrames = [];
  // BUG khởi đầu: không chờ connect/connect_error và không bắt khung trên dây
  await sleep(50);
  return { ok: false, error: 'TODO_CHUA_LAM_Q1', socket, wireFrames };
}

// TODO 2: Hoàn thiện runDecisionTree(bugMode) đi đúng thứ tự Q1 -&gt; Q2 -&gt; Q3 -&gt; Q4 và DỪNG ở câu đỏ đầu tiên
// - Q1 fail =&gt; in &#96;  Q1 FAIL | connect_error="&#36;{namRes.error}" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)&#96; và trả stoppedAt: 'Q1'
// - Q2 fail (không có khung bắt đầu bằng &#96;42["chat:new-message"&#96;) =&gt; in &#96;  Q2 FAIL | ...&#96; và trả stoppedAt: 'Q2'
// - Q3 fail (handlerCount === 0) =&gt; in &#96;  Q3 FAIL | ...&#96; và trả stoppedAt: 'Q3'
// - Q4 fail (srv.dbRows.length === 0) =&gt; in &#96;  Q4 FAIL | ...&#96; và trả stoppedAt: 'Q4'
// - Nếu qua cả 4 câu =&gt; trả stoppedAt: 'NONE'
export async function runDecisionTree(bugMode) {
  const srv = await startScenarioServer(bugMode);
  const url = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
  const lines = [];
  let namRes = null;
  try {
    const namToken = bugMode === 'q1' ? undefined : VALID_TOKEN;
    namRes = await checkQ1(url, namToken);
    if (!namRes.ok) {
      lines.push(&#96;  Q1 FAIL | connect_error="&#36;{namRes.error}" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)&#96;);
      return { bugMode, stoppedAt: 'Q1', lines };
    }
    // BUG khởi đầu: chưa kiểm tra Q2, Q3, Q4
    return { bugMode, stoppedAt: 'TODO', lines };
  } finally {
    if (namRes?.socket) namRes.socket.disconnect();
    await srv.close();
  }
}

// TODO 3: Ánh xạ triệu chứng trong Bảng Bài 10.1 sang điểm bắt đầu ('Q1' | 'Q2' | 'Q3' | 'Q4')
export function mapSymptomToStartQuestion(symptomKey) {
  // BUG khởi đầu: luôn trả Q1 bất kể triệu chứng
  return symptomKey ? 'Q1' : 'UNKNOWN';
}

async function main() {
  console.log('=== [Task 2] CAY QUYET DINH Q1 -&gt; Q4 (BAI 10.1) ===');
  const modes = ['none', 'q1', 'q2', 'q3', 'q4'];
  const summary = [];
  let q3Proof = null;

  for (const mode of modes) {
    const res = await runDecisionTree(mode);
    if (mode === 'q3') q3Proof = res;
    summary.push(&#96;&#36;{mode}-&gt;&#36;{res.stoppedAt}&#96;);
    console.log(&#96;&#92;n-- Kich ban loi gai: &#36;{mode} | dung o: &#36;{res.stoppedAt} --&#96;);
    for (const l of res.lines) console.log(l);
  }

  const typoInWire = q3Proof?.wireFrames?.some((f) =&gt; f.includes(q3Proof.listenEvent)) ?? false;
  console.log('&#92;n-- So sanh phan xa bat DEBUG tren loi Q3 --');
  console.log(&#96;  Ten client dang ky ('chat:new_message') xuat hien trong khung day: &#36;{typoInWire ? 1 : 0} lan&#96;);
  console.log('  Ket luan: DEBUG="socket.io*" chi ghi khung gui/nhan, khong ghi ten listener bi go sai.');

  const checks = [
    ['client-not-receiving', 'Q1'],
    ['some-events-missing', 'Q2'],
    ['handler-not-firing', 'Q3'],
    ['handler-runs-no-effect', 'Q4'],
    ['cluster-1-over-n-missing', 'Q2'],
  ];
  const matched = checks.filter(([k, exp]) =&gt; mapSymptomToStartQuestion(k) === exp).length;
  console.log(&#96;&#92;n-- Bang trieu chung -&gt; diem bat dau: &#36;{matched}/&#36;{checks.length} dung --&#96;);
  console.log(&#96;TONG KET CAY: &#36;{summary.join(' | ')}&#96;);
  clearTimeout(killTimer);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-10/khoi-dau/chay-probe.mjs &lt;&lt;'EOF'
// chay/io-lab-10/giai/chay-probe.mjs — Bật server Q1 + /health/socket trên cổng 19168 để kiểm bằng curl
// Dùng cách 1 (2 terminal): Terminal 1 chạy &#96;node chay/io-lab-10/khoi-dau/chay-probe.mjs&#96;,
//   Terminal 2 chạy &#96;curl -si 'http://127.0.0.1:19168/socket.io/?EIO=4&amp;transport=polling'&#96; và &#96;curl -s http://127.0.0.1:19168/health/socket&#96;.
// Dùng cách 2 (1 lệnh tự chạy + tự tắt): &#96;node chay/io-lab-10/khoi-dau/chay-probe.mjs --self-check&#96;.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createQ1Server } from './labflow-chandoan.mjs';

const execFileAsync = promisify(execFile);
const PORT = 19168;
const srv = await createQ1Server(PORT);

if (process.argv.includes('--self-check')) {
  try {
    const { stdout: h1 } = await execFileAsync('curl', ['--noproxy', '*', '-si', &#96;http://127.0.0.1:&#36;{PORT}/socket.io/?EIO=4&amp;transport=polling&#96;]);
    const { stdout: h2 } = await execFileAsync('curl', ['--noproxy', '*', '-s', &#96;http://127.0.0.1:&#36;{PORT}/health/socket&#96;]);
    const statusLine = h1.split(/&#92;r?&#92;n/)[0];
    const bodyLine = h1.trim().split(/&#92;r?&#92;n/).pop();
    const openObj = JSON.parse(bodyLine.slice(1));
    const healthObj = h2.startsWith('{') ? JSON.parse(h2) : { raw: h2 };

    console.log('=== [Task 3] KIEM TRA HANDSHAKE &amp; HEALTH BANG CURL ===');
    console.log(&#96;GET /socket.io/?EIO=4&amp;transport=polling =&gt; &#36;{statusLine}&#96;);
    console.log(&#96;OPEN frame: upgrades=&#36;{JSON.stringify(openObj.upgrades)} | pingInterval=&#36;{openObj.pingInterval} | pingTimeout=&#36;{openObj.pingTimeout} | sidLen=&#36;{openObj.sid.length}&#96;);
    console.log(&#96;GET /health/socket =&gt; &#36;{JSON.stringify(healthObj.adapter ? { ...healthObj, workerId: '&lt;PID&gt;' } : healthObj)}&#96;);
  } finally {
    await srv.close();
  }
  process.exit(0);
}

console.log(&#96;READY on 127.0.0.1:&#36;{PORT}&#96;);
const shutdown = async () =&gt; {
  await srv.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
setTimeout(shutdown, 15_000).unref();
EOF

cat &gt; chay/io-lab-10/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-lab-10/giai/kiem-thu.mjs — Bộ chẩn đoán &amp; nghiệm thu Lab 10 (KHÔNG SỬA TỆP NÀY)
// Cách chạy:
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs diagnose   (Task 1: chẩn đoán khung khởi đầu)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 3          (Task 3: Q1 — kết nối, proxy, hố đen)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 4          (Task 4: Q2 — khung dây, room, payload)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 5          (Task 5: Q3 &amp; Q4 — handler, async, FE state)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs 6          (Task 6: 3 lỗi cụm + Redis tạm)
//   node chay/io-lab-10/khoi-dau/kiem-thu.mjs all        (Nghiệm thu toàn bộ Tasks 3–6)

import http from 'node:http';
import net from 'node:net';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  VALID_Q1_TOKEN,
  createQ1Server,
  buildResilientClientOptions,
  sendWithDeliveryCheck,
  classifyWireFrame,
  attachChatListener,
  buildRoomName,
  emitToRoomSafe,
  sanitizePayload,
  createSafeWelcomeClient,
  mountNoticeEffect,
  handleMatchRequest,
  appendMessageImmutable,
  attachClusterAdapter,
  chooseStickyStrategy,
  pickProxyWorker,
  createClusterPresence,
} from './labflow-chandoan.mjs';

const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs vượt quá 28s');
  process.exit(1);
}, 28_000);
killTimer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const EIO_CODE = { open: '0', close: '1', ping: '2', pong: '3', message: '4', upgrade: '5', noop: '6' };

function formatWireFrame(pkt) {
  return (EIO_CODE[pkt?.type] ?? '?') + (pkt?.data ?? '');
}

async function httpGetJson(url) {
  const res = await fetch(url);
  if (!res.ok) return { status: res.status, body: null };
  return { status: res.status, body: await res.json() };
}

// ============================================================================
// TASK 3 — Bài 10.2 (Q1: Client có connected không?)
// ============================================================================
async function testTask3() {
  const srv = await createQ1Server(19152);
  let stripProxy = null;
  let blackholeProxy = null;
  const openTcpSockets = new Set();
  const clientsToClose = [];

  try {
    // [3a] Kiểm tra auth 5 nhánh (4 lỗi trả qua frame 44 + 1 hợp lệ không quên next()) + server logs + /health/socket
    const authCases = [
      { label: 'no-token', token: undefined, expectedErr: 'No authentication token provided' },
      { label: 'expired', token: 'expired', expectedErr: 'jwt expired' },
      { label: 'locked', token: 'locked', expectedErr: 'Invalid session' },
      { label: 'revoked', token: 'revoked', expectedErr: 'Session has been invalidated' },
    ];

    let authErrMatched = 0;
    let frame44Count = 0;
    for (const c of authCases) {
      const s = createClient('http://127.0.0.1:19152', {
        transports: ['websocket'],
        reconnection: false,
        timeout: 800,
        auth: c.token ? { token: c.token, user: c.label } : { user: c.label },
      });
      clientsToClose.push(s);
      const frames = [];
      const spy = () =&gt; { s.io?.engine?.on('packet', (p) =&gt; frames.push(formatWireFrame(p))); };
      spy();
      s.io.on('open', spy);

      const err = await new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve({ message: 'timeout' }), 800);
        s.once('connect', () =&gt; { clearTimeout(t); resolve(null); });
        s.once('connect_error', (e) =&gt; { clearTimeout(t); resolve(e); });
      });
      if (err &amp;&amp; err.message === c.expectedErr &amp;&amp; s.active === false) authErrMatched += 1;
      if (frames.some((f) =&gt; f.startsWith('44') &amp;&amp; f.includes(c.expectedErr))) frame44Count += 1;
      s.disconnect();
    }

    // Kiểm client hợp lệ — nếu middleware quên next() sẽ timeout!
    const goodClient = createClient('http://127.0.0.1:19152', {
      transports: ['websocket'],
      reconnection: false,
      timeout: 700,
      auth: { token: VALID_Q1_TOKEN, user: 'Cuong' },
    });
    clientsToClose.push(goodClient);
    const goodConnected = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve(false), 700);
      goodClient.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
      goodClient.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
    });

    const health = await httpGetJson('http://127.0.0.1:19152/health/socket');
    const healthOk = health.status === 200
      &amp;&amp; health.body?.adapter === 'Adapter'
      &amp;&amp; health.body?.connected === 1;

    const rejectLogs = srv.logs.filter((l) =&gt; l.event === 'auth_reject').length;
    const connectLogs = srv.logs.filter((l) =&gt; l.event === 'socket_connected').length;
    goodClient.disconnect();
    await sleep(40);

    const ok3a = authErrMatched === 4 &amp;&amp; frame44Count === 4 &amp;&amp; goodConnected &amp;&amp; rejectLogs &gt;= 4 &amp;&amp; connectLogs &gt;= 1 &amp;&amp; healthOk;

    // [3b] Proxy gỡ header Upgrade (WS trả 400, HTTP polling vẫn đi qua bình thường)
    stripProxy = http.createServer((req, res) =&gt; {
      const proxyReq = http.request(
        {
          hostname: '127.0.0.1',
          port: 19152,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (proxyRes) =&gt; {
          res.writeHead(proxyRes.statusCode, proxyRes.headers);
          proxyRes.pipe(res);
        },
      );
      proxyReq.on('error', () =&gt; {
        if (!res.headersSent) res.writeHead(502);
        res.end();
      });
      req.pipe(proxyReq);
    });
    stripProxy.on('upgrade', (_req, socket) =&gt; {
      socket.write('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
    });
    await new Promise((resolve) =&gt; stripProxy.listen(19153, '127.0.0.1', resolve));

    const opts = buildResilientClientOptions({ token: VALID_Q1_TOKEN, user: 'ProxyUser', timeoutMs: 1200 });
    const proxyClient = createClient('http://127.0.0.1:19153', opts);
    clientsToClose.push(proxyClient);
    let proxyErrCount = 0;
    let firstErrMsg = 'none';
    proxyClient.on('connect_error', (err) =&gt; {
      proxyErrCount += 1;
      if (firstErrMsg === 'none') firstErrMsg = err.message;
    });
    const proxyRes = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve({ connected: false, transport: 'none' }), 900);
      proxyClient.once('connect', () =&gt; {
        clearTimeout(t);
        resolve({ connected: true, transport: proxyClient.io.engine.transport.name });
      });
    });
    proxyClient.disconnect();
    const ok3b = Boolean(opts.tryAllTransports) &amp;&amp; proxyRes.connected &amp;&amp; proxyRes.transport === 'polling';

    // [3c] Hố đen TCP: mạng chết không đóng socket =&gt; socket.connected vẫn true trước pingTimeout
    let blackholeOn = false;
    blackholeProxy = net.createServer((clientSock) =&gt; {
      const upSock = net.connect(19152, '127.0.0.1');
      openTcpSockets.add(clientSock);
      openTcpSockets.add(upSock);
      clientSock.on('data', (chunk) =&gt; { if (!blackholeOn) upSock.write(chunk); });
      upSock.on('data', (chunk) =&gt; { if (!blackholeOn) clientSock.write(chunk); });
      const clean = () =&gt; {
        openTcpSockets.delete(clientSock);
        openTcpSockets.delete(upSock);
        clientSock.destroy();
        upSock.destroy();
      };
      clientSock.on('error', clean);
      upSock.on('error', clean);
      clientSock.on('close', clean);
      upSock.on('close', clean);
    });
    await new Promise((resolve) =&gt; blackholeProxy.listen(19154, '127.0.0.1', resolve));

    srv.resetReceivedCount();
    const bhClient = createClient('http://127.0.0.1:19154', {
      transports: ['websocket'],
      reconnection: false,
      timeout: 1000,
      auth: { token: VALID_Q1_TOKEN, user: 'BlackholeUser' },
    });
    clientsToClose.push(bhClient);

    const bhConnected = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve(false), 700);
      bhClient.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
      bhClient.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
    });

    let flagWhileDead = false;
    let checkRes = { delivered: false, reason: 'not_connected' };
    let disconnectReason = 'none';
    if (bhConnected) {
      const disconnectP = new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve('timeout'), 1500);
        bhClient.once('disconnect', (reason) =&gt; { clearTimeout(t); resolve(reason); });
      });
      // Kích hoạt hố đen mạng
      blackholeOn = true;
      await sleep(60);
      flagWhileDead = bhClient.connected; // Vẫn true vì pingTimeout (300ms) chưa hết!
      checkRes = await sendWithDeliveryCheck(bhClient, 'ping:check', { seq: 1 }, 200);
      disconnectReason = await disconnectP;
    }
    const serverReceivedDuringBlackhole = srv.getReceivedCount();
    const ok3c = bhConnected
      &amp;&amp; flagWhileDead === true
      &amp;&amp; serverReceivedDuringBlackhole === 0
      &amp;&amp; checkRes.delivered === false
      &amp;&amp; disconnectReason === 'ping timeout';

    const pass = ok3a &amp;&amp; ok3b &amp;&amp; ok3c;
    console.log(&#96;--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [3a] Auth &amp; server log: frame44=&#36;{frame44Count}/4 | authMatch=&#36;{authErrMatched}/4 | validConnect=&#36;{goodConnected} | logs(rej=&#36;{rejectLogs},ok=&#36;{connectLogs}) | health=&#36;{healthOk} | ok=&#36;{ok3a}&#96;);
    console.log(&#96;  [3b] Proxy strip Upgrade: tryAllTransports=&#36;{Boolean(opts.tryAllTransports)} | connected=&#36;{proxyRes.connected} | transport=&#36;{proxyRes.transport} | firstErr=&#36;{firstErrMsg} | ok=&#36;{ok3b}&#96;);
    console.log(&#96;  [3c] Blackhole trap: flagWhileDead=&#36;{flagWhileDead} | srvReceived=&#36;{serverReceivedDuringBlackhole} | deliveryCheck=&#36;{checkRes.delivered}(&#36;{checkRes.reason}) | disconnect=&#36;{disconnectReason} | ok=&#36;{ok3c}&#96;);
    return pass;
  } finally {
    for (const c of clientsToClose) c.disconnect();
    for (const s of openTcpSockets) s.destroy();
    if (stripProxy) {
      stripProxy.closeAllConnections?.();
      await new Promise((r) =&gt; stripProxy.close(() =&gt; r()));
    }
    if (blackholeProxy) await new Promise((r) =&gt; blackholeProxy.close(() =&gt; r()));
    await srv.close();
  }
}

// ============================================================================
// TASK 4 — Bài 10.3 (Q2: Event có trên dây không?)
// ============================================================================
async function testTask4() {
  const server = http.createServer();
  const io = new Server(server, { transports: ['websocket'] });
  const chatNsp = io.of('/chat');

  io.on('connection', (socket) =&gt; {
    socket.join('thread:42');
  });
  chatNsp.on('connection', (socket) =&gt; {
    socket.join('thread:42');
  });

  await new Promise((resolve) =&gt; server.listen(19157, '127.0.0.1', resolve));

  const clientsToClose = [];
  try {
    // [4a] Phân loại 6 khung dây thật (có tiền tố Engine.IO) + sửa Kịch bản A (namespace /chat + đúng tên event)
    const sampleFrames = [
      ['0{"sid":"abc"}', 'EIO_OPEN', '/', null],
      ['2', 'EIO_PING', '/', null],
      ['40/chat,{"sid":"xyz"}', 'SIO_CONNECT', '/chat', null],
      ['42/chat,["chat:new-message",{"id":1}]', 'SIO_EVENT', '/chat', 'chat:new-message'],
      ['44{"message":"jwt expired"}', 'SIO_CONNECT_ERROR', '/', null],
      ['451-["file:chunk",{"_placeholder":true,"num":0}]', 'SIO_BINARY_EVENT', '/', 'file:chunk'],
    ];
    let frameMatched = 0;
    for (const [raw, expKind, expNs, expEv] of sampleFrames) {
      const parsed = classifyWireFrame(raw);
      if (parsed.kind === expKind &amp;&amp; parsed.namespace === expNs &amp;&amp; parsed.eventName === expEv) {
        frameMatched += 1;
      }
    }

    const defaultSocket = createClient('http://127.0.0.1:19157/', { transports: ['websocket'], reconnection: false });
    const chatSocket = createClient('http://127.0.0.1:19157/chat', { transports: ['websocket'], reconnection: false });
    clientsToClose.push(defaultSocket, chatSocket);

    const chatWireFrames = [];
    const spyChat = () =&gt; { chatSocket.io?.engine?.on('packet', (p) =&gt; chatWireFrames.push(formatWireFrame(p))); };
    spyChat();
    chatSocket.io.on('open', spyChat);

    await Promise.all([
      new Promise((r) =&gt; defaultSocket.once('connect', r)),
      new Promise((r) =&gt; chatSocket.once('connect', r)),
    ]);

    const receivedA = [];
    const detach = attachChatListener(defaultSocket, chatSocket, (m) =&gt; receivedA.push(m));
    chatNsp.to('thread:42').emit('chat:new-message', { threadId: 42, text: 'hi Nam' });
    await sleep(80);
    if (typeof detach === 'function') detach();

    const frameOnWireA = chatWireFrames.some((f) =&gt; f.includes('42/chat,["chat:new-message"'));
    const ok4a = frameMatched === 6 &amp;&amp; frameOnWireA &amp;&amp; receivedA.length === 1 &amp;&amp; receivedA[0]?.text === 'hi Nam';

    // [4b] Kịch bản B: chặn room thread:undefined + log room &amp; size trước emit
    let rejectedUndefined = false;
    try {
      buildRoomName('thread', undefined);
    } catch {
      rejectedUndefined = true;
    }

    const auditLogs = [];
    const emitOk = emitToRoomSafe(io, 'thread', 42, 'chat:ping', { ok: true }, auditLogs);
    const emitEmpty = emitToRoomSafe(io, 'thread', 999, 'chat:ping', { ok: true }, auditLogs);
    const loggedValid = auditLogs.some((l) =&gt; l.room === 'thread:42' &amp;&amp; l.size === 1);
    const loggedEmpty = auditLogs.some((l) =&gt; l.room === 'thread:999' &amp;&amp; l.size === 0);
    const ok4b = rejectedUndefined
      &amp;&amp; emitOk.emitted === true &amp;&amp; emitOk.size === 1
      &amp;&amp; emitEmpty.emitted === false &amp;&amp; emitEmpty.size === 0
      &amp;&amp; loggedValid &amp;&amp; loggedEmpty;

    // [4c] Kịch bản C: payload có Date, Map, Set, BigInt, NaN, circular, Buffer
    const cyclic = {
      at: new Date('2026-11-14T08:00:00.000Z'),
      tags: new Set(['urgent', 'lab']),
      meta: new Map([['room', '42']]),
      big: 9007199254740993n,
      score: Number.NaN,
      dropped: undefined,
      bin: Buffer.from([1, 2, 3, 4]),
    };
    cyclic.self = cyclic;

    let receivedC = null;
    defaultSocket.once('chat:rich', (p) =&gt; { receivedC = p; });

    let serverThrew = false;
    try {
      const clean = sanitizePayload(cyclic);
      io.to('thread:42').emit('chat:rich', clean);
    } catch {
      serverThrew = true;
    }
    await sleep(80);

    const payloadIntact = !serverThrew
      &amp;&amp; receivedC !== null
      &amp;&amp; receivedC.at === '2026-11-14T08:00:00.000Z'
      &amp;&amp; Array.isArray(receivedC.tags) &amp;&amp; receivedC.tags.length === 2
      &amp;&amp; receivedC.meta?.room === '42'
      &amp;&amp; receivedC.big === '9007199254740993'
      &amp;&amp; receivedC.score === 0
      &amp;&amp; receivedC.self === '[Circular]'
      &amp;&amp; Buffer.isBuffer(receivedC.bin) &amp;&amp; receivedC.bin.length === 4;
    const ok4c = payloadIntact;

    const pass = ok4a &amp;&amp; ok4b &amp;&amp; ok4c;
    console.log(&#96;--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [4a] Wire parser &amp; Scenario A: frames=&#36;{frameMatched}/6 | wireHasFrame=&#36;{frameOnWireA} | received=&#36;{receivedA.length} | ok=&#36;{ok4a}&#96;);
    console.log(&#96;  [4b] Scenario B room guard: rejectUndefined=&#36;{rejectedUndefined} | thread42(emit=&#36;{emitOk.emitted},size=&#36;{emitOk.size}) | thread999(emit=&#36;{emitEmpty.emitted},size=&#36;{emitEmpty.size}) | ok=&#36;{ok4b}&#96;);
    console.log(&#96;  [4c] Scenario C payload: serverThrew=&#36;{serverThrew} | tagsLen=&#36;{Array.isArray(receivedC?.tags) ? receivedC.tags.length : -1} | metaRoom=&#36;{receivedC?.meta?.room ?? 'missing'} | big=&#36;{receivedC?.big ?? 'missing'} | circular=&#36;{receivedC?.self ?? 'missing'} | ok=&#36;{ok4c}&#96;);
    return pass;
  } finally {
    for (const c of clientsToClose) c.disconnect();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    server.closeAllConnections?.();
    if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
  }
}

// ============================================================================
// TASK 5 — Bài 10.4 (Q3 và Q4: Handler và Side Effect)
// ============================================================================
async function testTask5() {
  const server = http.createServer();
  const io = new Server(server, { transports: ['websocket'] });

  io.on('connection', (socket) =&gt; {
    // Phát ngay lúc connection để bắt bẫy đăng ký listener muộn sau await
    socket.emit('lab:welcome', { banner: 'LabFlow Sprint 10' });
  });

  await new Promise((resolve) =&gt; server.listen(19158, '127.0.0.1', resolve));

  const socketsToClose = [];
  try {
    // [5a-1] Q3: đăng ký listener đồng bộ trước await
    let welcomeCount = 0;
    const welcomeSocket = await createSafeWelcomeClient(
      'http://127.0.0.1:19158',
      () =&gt; sleep(120),
      () =&gt; { welcomeCount += 1; },
    );
    socketsToClose.push(welcomeSocket);
    await sleep(60);
    welcomeSocket.disconnect();
    await sleep(40);

    // [5a-2] Q3: giả lập React StrictMode (mount1 -&gt; cleanup1 -&gt; mount2 -&gt; emit 1 lần -&gt; cleanup2)
    let noticeCount = 0;
    const m1 = await mountNoticeEffect('http://127.0.0.1:19158', () =&gt; { noticeCount += 1; });
    socketsToClose.push(m1.socket);
    m1.cleanup();
    await sleep(40);

    const m2 = await mountNoticeEffect('http://127.0.0.1:19158', () =&gt; { noticeCount += 1; });
    socketsToClose.push(m2.socket);
    await sleep(40);
    const activeSocketsDuringStrict = io.sockets.sockets.size;
    io.emit('lab:notice', { text: 'Bao tri 22h' });
    await sleep(80);
    m2.cleanup();
    await sleep(40);

    const ok5a = welcomeCount === 1 &amp;&amp; activeSocketsDuringStrict === 1 &amp;&amp; noticeCount === 1;

    // [5b] Q4: silent Promise rejection &amp; hoàn trả hàng đợi khi DB lỗi (mô phỏng doiKhang.socket.ts:524)
    const queue = [{ userId: 7, socketId: 'sock-opponent' }];
    const emittedEvents = [];
    let ackResult = null;
    await handleMatchRequest({
      queue,
      caller: { userId: 9, socketId: 'sock-caller' },
      persistMatch: async () =&gt; {
        await sleep(15);
        throw new Error('DB_FOREIGN_KEY_FAILED');
      },
      emitToSocket: (sid, ev, data) =&gt; emittedEvents.push({ sid, ev, data }),
      ack: (res) =&gt; { ackResult = res; },
    });
    const opponentRestored = queue.length === 1 &amp;&amp; queue[0].userId === 7;
    const ackErrorOk = ackResult?.ok === false &amp;&amp; ackResult?.error === 'DB_FOREIGN_KEY_FAILED';
    const noFalseMatchEmit = emittedEvents.length === 0;
    const ok5b = opponentRestored &amp;&amp; ackErrorOk &amp;&amp; noFalseMatchEmit;

    // [5c] Q4: React immutable state update (so sánh Object.is)
    const initial = [{ id: 1, text: 'hello' }];
    let current = initial;
    let rerenders = 0;
    for (const msg of [{ id: 2, text: 'tin 2' }, { id: 3, text: 'tin 3' }, { id: 4, text: 'tin 4' }]) {
      const next = appendMessageImmutable(current, msg);
      if (!Object.is(current, next)) rerenders += 1;
      current = next;
    }
    const ok5c = rerenders === 3 &amp;&amp; current.length === 4 &amp;&amp; initial.length === 1;

    const pass = ok5a &amp;&amp; ok5b &amp;&amp; ok5c;
    console.log(&#96;--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [5a] Q3 timing &amp; StrictMode: welcome=&#36;{welcomeCount} | openSockets=&#36;{activeSocketsDuringStrict} | noticeFires=&#36;{noticeCount} | ok=&#36;{ok5a}&#96;);
    console.log(&#96;  [5b] Q4 async rollback: opponentRestored=&#36;{opponentRestored} | ackOk=&#36;{ackResult?.ok} | falseEmit=&#36;{emittedEvents.length} | ok=&#36;{ok5b}&#96;);
    console.log(&#96;  [5c] Q4 FE immutable state: rerenders=&#36;{rerenders}/3 | finalLen=&#36;{current.length} | initialUntouched=&#36;{initial.length === 1} | ok=&#36;{ok5c}&#96;);
    return pass;
  } finally {
    for (const s of socketsToClose) s.disconnect();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    server.closeAllConnections?.();
    if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
  }
}

// ============================================================================
// TASK 6 — Bài 10.5 (Ba lỗi đặc thù cụm: Redis adapter, sticky, presence)
// ============================================================================
async function testTask6() {
  const redisProc = await batRedisTam(19160);
  const workerPorts = [19161, 19162, 19163];
  const workers = [];
  const adapterCleanups = [];
  const clientsToClose = [];
  let psSub = null;
  let presenceRedis = null;
  let proxyServer = null;

  try {
    // Khởi tạo 3 worker thật với /health/socket và gắn adapter qua hàm của người học
    for (let i = 0; i &lt; workerPorts.length; i++) {
      const port = workerPorts[i];
      let io = null;
      const srv = http.createServer((req, res) =&gt; {
        if (req.url === '/health/socket') {
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({
            worker: &#96;W&#36;{i}&#96;,
            adapter: io.of('/').adapter.constructor.name,
            connected: io.sockets.sockets.size,
            rooms: io.sockets.adapter.rooms.size,
          }));
          return;
        }
        res.writeHead(404);
        res.end('not found');
      });
      io = new Server(srv, {
        transports: ['websocket', 'polling'],
        cookie: true,
      });
      io.on('connection', (socket) =&gt; {
        socket.join('thread:42');
      });
      const cleanup = await attachClusterAdapter(io, 19160);
      adapterCleanups.push(cleanup);
      await new Promise((resolve) =&gt; srv.listen(port, '127.0.0.1', resolve));
      workers.push({ idx: i, port, srv, io });
    }

    // [6a] Bug 1: 3 worker, mỗi worker 1 client trong thread:42, kiểm /health/socket + Redis PSUBSCRIBE 'socket.io#*'
    psSub = new Redis({ host: '127.0.0.1', port: 19160 });
    const pmessages = [];
    psSub.on('pmessage', (_pattern, channel) =&gt; {
      pmessages.push(channel);
    });
    await psSub.psubscribe('socket.io#*');
    await sleep(120);

    const clusterClients = [];
    const recvCounts = [0, 0, 0];
    for (let i = 0; i &lt; 3; i++) {
      const c = createClient(&#96;http://127.0.0.1:&#36;{workerPorts[i]}&#96;, {
        transports: ['websocket'],
        reconnection: false,
      });
      clientsToClose.push(c);
      c.on('chat:broadcast', () =&gt; { recvCounts[i] += 1; });
      await new Promise((r) =&gt; c.once('connect', r));
      clusterClients.push(c);
    }

    const healthAdapters = [];
    for (let i = 0; i &lt; 3; i++) {
      const h = await httpGetJson(&#96;http://127.0.0.1:&#36;{workerPorts[i]}/health/socket&#96;);
      healthAdapters.push(h.body?.adapter ?? 'ERR');
    }

    // Worker 0 phát vào thread:42
    workers[0].io.to('thread:42').emit('chat:broadcast', { text: 'thong bao lop' });
    await sleep(150);

    const receivedUsers = recvCounts.filter((n) =&gt; n === 1).length;
    const sawThreadChannel = pmessages.some((ch) =&gt; ch.includes('socket.io#/#thread:42#'));
    const allRedisAdapter = healthAdapters.every((a) =&gt; a === 'RedisAdapter');
    const ok6a = allRedisAdapter &amp;&amp; receivedUsers === 3 &amp;&amp; sawThreadChannel;

    for (const c of clusterClients) c.disconnect();
    await sleep(50);

    // [6b] Bug 2: Polling HTTP 400 "Session ID unknown" qua proxy 2 worker (W0, W1)
    const activeMode = chooseStickyStrategy();
    const rrState = { next: 0 };
    const sidToWorker = new Map();
    let http400UnknownSid = 0;

    proxyServer = http.createServer((req, res) =&gt; {
      const workerIdx = pickProxyWorker(req, {
        mode: activeMode,
        workerCount: 2,
        rrState,
        sidToWorker,
      });
      const targetPort = workerPorts[workerIdx];
      const proxyReq = http.request(
        {
          hostname: '127.0.0.1',
          port: targetPort,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (proxyRes) =&gt; {
          const chunks = [];
          proxyRes.on('data', (c) =&gt; chunks.push(c));
          proxyRes.on('end', () =&gt; {
            const buf = Buffer.concat(chunks);
            const text = buf.toString('utf8');
            // Ghi nhận ánh xạ sid -&gt; workerIdx từ gói engine.io OPEN (0{"sid":...})
            if (proxyRes.statusCode === 200 &amp;&amp; text.startsWith('0{')) {
              try {
                const openObj = JSON.parse(text.slice(1));
                if (openObj.sid) sidToWorker.set(openObj.sid, workerIdx);
              } catch {}
            }
            if (proxyRes.statusCode === 400 &amp;&amp; text.includes('Session ID unknown')) {
              http400UnknownSid += 1;
            }
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            res.end(buf);
          });
        },
      );
      proxyReq.on('error', () =&gt; {
        if (!res.headersSent) res.writeHead(502);
        res.end();
      });
      req.pipe(proxyReq);
    });
    await new Promise((resolve) =&gt; proxyServer.listen(19164, '127.0.0.1', resolve));

    // Chạy tuần tự 6 client chỉ dùng polling (giống sau proxy chặn WebSocket)
    let pollingConnected = 0;
    for (let i = 0; i &lt; 6; i++) {
      const pc = createClient('http://127.0.0.1:19164', {
        transports: ['polling'],
        upgrade: false,
        reconnection: false,
        timeout: 600,
        extraHeaders: { 'x-client-ip': &#96;10.0.0.&#36;{i + 1}&#96; },
      });
      clientsToClose.push(pc);
      const ok = await new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve(false), 600);
        pc.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
        pc.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
      });
      if (ok) pollingConnected += 1;
      pc.disconnect();
      await sleep(25);
    }

    // Kiểm tra thêm bằng chứng 4 lần POST cùng 1 sid qua chế độ round-robin (giống Bài 10.5)
    const rrProbeState = { next: 0 };
    const handshakeRes = await fetch(&#96;http://127.0.0.1:&#36;{workerPorts[0]}/socket.io/?EIO=4&amp;transport=polling&#96;);
    const openRaw = await handshakeRes.text();
    const probeSid = JSON.parse(openRaw.slice(1)).sid;
    const rrStatuses = [];
    for (let k = 0; k &lt; 4; k++) {
      const wIdx = pickProxyWorker(
        { url: &#96;/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{probeSid}&#96;, headers: {} },
        { mode: 'round-robin', workerCount: 2, rrState: rrProbeState, sidToWorker: new Map() },
      );
      const r = await fetch(&#96;http://127.0.0.1:&#36;{workerPorts[wIdx]}/socket.io/?EIO=4&amp;transport=polling&amp;sid=&#36;{probeSid}&#96;, {
        method: 'POST',
        body: '6',
      });
      rrStatuses.push(r.status);
    }
    const ok6b = activeMode === 'sticky-sid-ip' &amp;&amp; pollingConnected === 6 &amp;&amp; http400UnknownSid === 0;

    // [6c] Bug 3: Presence flickers ở cụm — User 7 mở tab A trên W0 và tab B trên W1
    presenceRedis = new Redis({ host: '127.0.0.1', port: 19160 });
    await presenceRedis.del('presence:sockets:7');
    const presenceW0 = createClusterPresence({ redis: presenceRedis });
    const presenceW1 = createClusterPresence({ redis: presenceRedis });

    await presenceW0.onConnect(7, 'tab-A-on-W0');
    await presenceW1.onConnect(7, 'tab-B-on-W1');
    const afterCloseTabA = await presenceW0.onDisconnect(7, 'tab-A-on-W0');
    const afterCloseTabB = await presenceW1.onDisconnect(7, 'tab-B-on-W1');
    const remainingMembers = await presenceRedis.smembers('presence:sockets:7');

    const ok6c = afterCloseTabA.status === 'online'
      &amp;&amp; afterCloseTabA.count === 1
      &amp;&amp; afterCloseTabA.shouldEmitOffline === false
      &amp;&amp; afterCloseTabB.status === 'offline'
      &amp;&amp; afterCloseTabB.count === 0
      &amp;&amp; afterCloseTabB.shouldEmitOffline === true
      &amp;&amp; remainingMembers.length === 0;

    const pass = ok6a &amp;&amp; ok6b &amp;&amp; ok6c;
    console.log(&#96;--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(&#96;  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=&#36;{healthAdapters.join(',')} | recv=&#36;{receivedUsers}/3 | psubscribeThread42=&#36;{sawThreadChannel} | ok=&#36;{ok6a}&#96;);
    console.log(&#96;  [6b] Bug 2 (Sticky polling): mode=&#36;{activeMode} | pollingConnect=&#36;{pollingConnected}/6 | sawHttp400UnknownSid=&#36;{http400UnknownSid &gt; 0} | rrPostProof=&#36;{rrStatuses.join(',')} | ok=&#36;{ok6b}&#96;);
    console.log(&#96;  [6c] Bug 3 (Presence flap): closeTabA(status=&#36;{afterCloseTabA.status},count=&#36;{afterCloseTabA.count}) | closeTabB(status=&#36;{afterCloseTabB.status},count=&#36;{afterCloseTabB.count}) | redisLeft=&#36;{remainingMembers.length} | ok=&#36;{ok6c}&#96;);
    return pass;
  } finally {
    for (const c of clientsToClose) c.disconnect();
    if (proxyServer) {
      proxyServer.closeAllConnections?.();
      await new Promise((r) =&gt; proxyServer.close(() =&gt; r()));
    }
    if (psSub) await psSub.quit().catch(() =&gt; {});
    if (presenceRedis) await presenceRedis.quit().catch(() =&gt; {});
    for (const w of workers) {
      await new Promise((r) =&gt; w.io.close(() =&gt; r()));
      w.srv.closeAllConnections?.();
      if (w.srv.listening) await new Promise((r) =&gt; w.srv.close(() =&gt; r()));
    }
    for (const clean of adapterCleanups) await clean().catch(() =&gt; {});
    await redisProc.tat();
  }
}

async function main() {
  const arg = process.argv[2] || 'all';

  if (arg === 'diagnose') {
    console.log('=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 10 (CHUONG 10) ===&#92;n');
    const r3 = await testTask3();
    console.log('');
    const r4 = await testTask4();
    console.log('');
    const r5 = await testTask5();
    console.log('');
    const r6 = await testTask6();
    const total = [r3, r4, r5, r6].filter(Boolean).length;
    console.log(&#96;&#92;n=== TONG KET CHAN DOAN: &#36;{total}/4 nhiem vu PASS ===&#96;);
    clearTimeout(killTimer);
    return;
  }

  if (arg === '3') {
    const ok = await testTask3();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }
  if (arg === '4') {
    const ok = await testTask4();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }
  if (arg === '5') {
    const ok = await testTask5();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }
  if (arg === '6') {
    const ok = await testTask6();
    clearTimeout(killTimer);
    process.exit(ok ? 0 : 1);
  }

  console.log('=== NGHIEM THU TOAN BO LAB 10 (TASKS 3-6) ===&#92;n');
  const r3 = await testTask3();
  console.log('');
  const r4 = await testTask4();
  console.log('');
  const r5 = await testTask5();
  console.log('');
  const r6 = await testTask6();
  const total = [r3, r4, r5, r6].filter(Boolean).length;
  console.log(&#96;&#92;n=== TONG KET NGHIEM THU: &#36;{total}/4 nhiem vu PASS ===&#96;);
  clearTimeout(killTimer);
  process.exit(total === 4 ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-10/khoi-dau/labflow-chandoan.mjs &lt;&lt;'EOF'
// chay/io-lab-10/khoi-dau/labflow-chandoan.mjs — KHUNG KHỞI ĐẦU Nhiệm vụ 3–6 (Chương 10: Sách công thức chẩn đoán)
// MỌI HÀM DƯỚI ĐÂY ĐANG CHỨA ĐÚNG CÁC LỖI SPRINT 10 CỦA LABFLOW LIVE DESK.
// Bạn KHÔNG sửa kiem-thu.mjs — chỉ hoàn thành các TODO trong tệp này rồi chạy kiem-thu.mjs để kiểm.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as createClient } from 'socket.io-client';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ============================================================================
// NHIỆM VỤ 3 (Bài 10.2 — Q1: Client có connected không?)
// ============================================================================

export const VALID_Q1_TOKEN = 'labflow-valid-jwt';

// TODO 3a: Sửa createQ1Server(port):
// 1) Ghi log có cấu trúc vào mảng &#96;logs&#96; cho mọi lần từ chối ({ event: 'auth_reject', reason })
//    và mọi kết nối thành công ({ event: 'socket_connected', user, transport }).
// 2) Bảo đảm client có token hợp lệ kết nối được thay vì bị treo im lặng ở middleware.
// 3) Mở route GET /health/socket trả JSON { workerId, adapter, connected, rooms }.
export async function createQ1Server(port) {
  const logs = [];
  let receivedAfterBlackhole = 0;

  let io = null;
  const server = http.createServer((req, res) =&gt; {
    res.writeHead(404);
    res.end('not found');
  });

  io = new Server(server, {
    transports: ['websocket', 'polling'],
    pingInterval: 250,
    pingTimeout: 300,
  });

  io.use((socket, next) =&gt; {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No authentication token provided'));
    if (token === 'expired') return next(new Error('jwt expired'));
    if (token === 'locked') return next(new Error('Invalid session'));
    if (token === 'revoked') return next(new Error('Session has been invalidated'));
    if (token !== VALID_Q1_TOKEN) return next(new Error('invalid signature'));

    socket.data.user = socket.handshake.auth?.user || 'student';
    // BUG 3a: nhánh hợp lệ bị treo im lặng và chưa ghi log kết nối/từ chối!
  });

  io.on('connection', (socket) =&gt; {
    socket.on('ping:check', (payload, ack) =&gt; {
      receivedAfterBlackhole += 1;
      if (typeof ack === 'function') ack({ ok: true, seq: payload?.seq });
    });
  });

  await new Promise((resolve) =&gt; server.listen(port, '127.0.0.1', resolve));

  return {
    io,
    server,
    logs,
    getReceivedCount: () =&gt; receivedAfterBlackhole,
    resetReceivedCount: () =&gt; { receivedAfterBlackhole = 0; },
    async close() {
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      server.closeAllConnections?.();
      if (server.listening) await new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
    },
  };
}

// TODO 3b: Sửa cấu hình client — giữ WebSocket làm transport ưu tiên đầu tiên,
// nhưng cấu hình sao cho khi proxy gỡ header Upgrade (HTTP 400) thì client tự lùi về polling
// thay vì lặp lỗi WebSocket mãi mãi (lỗi thật frontend/src/lib/socket.ts:117 của cuongthai.com).
export function buildResilientClientOptions({ token, user = 'An', timeoutMs = 1500 }) {
  return {
    transports: ['websocket', 'polling'],
    // BUG 3b: thiếu tuỳ chọn cho phép thử transport kế tiếp khi WebSocket đầu tiên thất bại
    reconnection: true,
    reconnectionDelay: 100,
    reconnectionDelayMax: 300,
    timeout: timeoutMs,
    auth: token ? { token, user } : { user },
  };
}

// TODO 3c: Sửa sendWithDeliveryCheck — KHÔNG tin mù quáng socket.connected!
// Nếu đã mất kết nối cục bộ trả { delivered: false, reason: 'local_disconnected' };
// ngược lại gửi event kèm chờ xác nhận tối đa timeoutMs để phát hiện hố đen mạng
// và trả { delivered: false, reason: 'ack_timeout_or_blackhole' } khi quá hạn.
export async function sendWithDeliveryCheck(socket, event, payload, timeoutMs = 250) {
  // BUG 3c: tin vào cờ cục bộ socket.connected và emit bắn-rồi-quên không chờ ack
  if (socket.connected) {
    socket.emit(event, payload);
    return { delivered: true, reason: 'trusted_socket_connected_flag' };
  }
  return { delivered: false, reason: 'local_disconnected' };
}

// ============================================================================
// NHIỆM VỤ 4 (Bài 10.3 — Q2: Event có trên dây không?)
// ============================================================================

// TODO 4a-1: Hoàn thiện classifyWireFrame(rawFrame) cho các khung dây THẬT (có tiền tố Engine.IO):
// '0...' -&gt; EIO_OPEN, '2' -&gt; EIO_PING, '3' -&gt; EIO_PONG, '40...' -&gt; SIO_CONNECT,
// '44...' -&gt; SIO_CONNECT_ERROR, '42...' -&gt; SIO_EVENT (tách đúng namespace + eventName),
// '451-...' (dạng chung '45&lt;n&gt;-...', Engine.IO '4' + Socket.IO '5' + số tệp đính kèm + '-')
//   -&gt; SIO_BINARY_EVENT (tách đúng namespace + eventName).
// Lưu ý: mẫu trên dây thật LUÔN có tiền tố Engine.IO '4' ('42[...]', '451-[...]'),
// khác với tầng parser Socket.IO không tiền tố ('2[...]', '51-[...]').
export function classifyWireFrame(rawFrame) {
  // BUG 4a: luôn trả UNKNOWN
  return { kind: 'UNKNOWN', namespace: '/', eventName: null };
}

// TODO 4a-2: Sửa attachChatListener — kiểm khung dây thực tế server phát ra trên namespace chat
// để nhận đủ sự kiện và gỡ sạch listener trong hàm cleanup trả về.
export function attachChatListener(defaultSocket, chatSocket, onMessage) {
  const handler = (msg) =&gt; onMessage(msg);
  // BUG 4a: sai tên sự kiện và sai socket namespace
  defaultSocket.on('Chat:new-message', handler);
  return () =&gt; defaultSocket.off('Chat:new-message', handler);
}

// TODO 4b-1: Sửa buildRoomName(prefix, id) để NÉM Error nếu prefix rỗng hoặc id là undefined/null/''/NaN.
export function buildRoomName(prefix, id) {
  // BUG 4b: nội suy thẳng chuỗi =&gt; tạo ra "thread:undefined"
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

// TODO 4b-2: Sửa emitToRoomSafe — gọi buildRoomName, đo số socket hiện có trong room,
// đẩy { room, event, size } vào auditLogs TRƯỚC khi emit, và bỏ qua emit khi size === 0.
export function emitToRoomSafe(io, prefix, id, event, payload, auditLogs) {
  // BUG 4b: không kiểm tra id, không log room + size, cứ emit vào khoảng không
  const room = buildRoomName(prefix, id);
  io.to(room).emit(event, payload);
  return { emitted: true, room, size: -1 };
}

// TODO 4c: Sửa sanitizePayload(value) để trước khi emit:
// - BigInt -&gt; string, NaN/Infinity -&gt; 0, Date -&gt; ISO string
// - Set -&gt; Array, Map -&gt; plain Object, vòng tham chiếu -&gt; '[Circular]'
// - Giữ nguyên Buffer/Uint8Array, bỏ qua khóa có giá trị undefined.
export function sanitizePayload(value) {
  // BUG 4c: trả thẳng nguyên bản =&gt; BigInt/circular ném lỗi ở server, Map/Set mất sạch thành {}
  return value;
}

// ============================================================================
// NHIỆM VỤ 5 (Bài 10.4 — Q3 và Q4: Handler và Side Effect)
// ============================================================================

// TODO 5a-1: Sửa createSafeWelcomeClient — bảo đảm không bao giờ bỏ lỡ sự kiện 'lab:welcome'
// do server phát ngay lúc connection, kể cả khi loadProfileAsync() chạy chậm.
export async function createSafeWelcomeClient(url, loadProfileAsync, onWelcome) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
  });
  await new Promise((resolve, reject) =&gt; {
    socket.once('connect', resolve);
    socket.once('connect_error', reject);
  });
  // BUG 5a: đợi thao tác async xong mới gắn listener =&gt; khung 'lab:welcome' đã tới và rơi mất!
  await loadProfileAsync();
  socket.on('lab:welcome', onWelcome);
  return socket;
}

// TODO 5a-2: Sửa mountNoticeEffect — chịu được chu kỳ React StrictMode (mount -&gt; cleanup -&gt; mount)
// sao cho chỉ còn đúng 1 socket sống trên server và onNotice chỉ chạy đúng 1 lần cho mỗi emit.
export async function mountNoticeEffect(url, onNotice) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
  });
  socket.on('lab:notice', (payload) =&gt; onNotice(payload));

  await new Promise((resolve, reject) =&gt; {
    socket.once('connect', resolve);
    socket.once('connect_error', reject);
  });

  return {
    socket,
    cleanup() {
      // BUG 5a: cleanup không gỡ được đúng listener và để rò socket đang mở!
      socket.off('lab:notice', (payload) =&gt; onNotice(payload));
    },
  };
}

// TODO 5b: Sửa handleMatchRequest (giống lỗi doiKhang.socket.ts:524):
// - Chờ persistMatch(caller, opponent) thành công rồi mới emit 'lab:matched' và ack({ ok: true, matchId }).
// - Khi DB ném lỗi: giữ nguyên đối thủ ở đầu hàng đợi, KHÔNG emit 'lab:matched',
//   và trả ack({ ok: false, error: err.message }) cùng { status: 'error', error: err.message }.
export async function handleMatchRequest({ queue, caller, persistMatch, emitToSocket, ack }) {
  const opponent = queue.shift();
  if (!opponent) {
    queue.push(caller);
    if (typeof ack === 'function') ack({ ok: true, queued: true });
    return { status: 'queued' };
  }

  // BUG 5b: không chờ kết quả DB (nuốt lỗi), vẫn phát &amp; trả ack({ ok: true }) giả,
  // và đối thủ bị lấy khỏi queue không được hoàn trả!
  persistMatch(caller, opponent).catch(() =&gt; {});
  emitToSocket(opponent.socketId, 'lab:matched', { matchId: 'fake', partner: caller.userId });
  if (typeof ack === 'function') ack({ ok: true, matchId: 'fake' });
  return { status: 'matched', matchId: 'fake' };
}

// TODO 5c: Sửa appendMessageImmutable — trả về mảng mới (Object.is(prev, next) === false)
// chứa các phần tử cũ kèm newMessage mà không làm thay đổi mảng prevMessages gốc.
export function appendMessageImmutable(prevMessages, newMessage) {
  // BUG 5c: mutate trực tiếp trên mảng cũ
  prevMessages.push(newMessage);
  return prevMessages;
}

// ============================================================================
// NHIỆM VỤ 6 (Bài 10.5 — Ba lỗi đặc thù cụm trên máy đơn + Redis thật)
// ============================================================================

// TODO 6a: Sửa attachClusterAdapter(io, redisPort):
// Kết nối worker này tới Redis cục bộ (127.0.0.1:redisPort) để đồng bộ broadcast xuyên cụm
// (/health/socket báo RedisAdapter, 3/3 client nhận tin, PSUBSCRIBE thấy kênh) và trả hàm async đóng kết nối Redis.
export async function attachClusterAdapter(io, redisPort) {
  // BUG 6a: chưa kết nối Redis adapter — giữ nguyên in-memory Adapter mặc định!
  void io;
  void redisPort;
  void createAdapter;
  void Redis;
  return async () =&gt; {};
}

// TODO 6b: Sửa chooseStickyStrategy() và pickProxyWorker():
// - Chọn chiến lược sticky vượt qua 6/6 client polling với 0 lỗi HTTP 400
//   (các giá trị tên chế độ hợp lệ của bài kiểm: 'round-robin' | 'hash-cookie-io' | 'sticky-sid-ip').
// - Trong pickProxyWorker: khi dùng chế độ sticky, đưa các request mang sid đã biết về đúng worker cũ;
//   khi chưa có sid thì ánh xạ ổn định theo địa chỉ IP client trong req.headers['x-client-ip'].
export function chooseStickyStrategy() {
  // BUG 6b: dùng round-robin =&gt; polling dính HTTP 400 "Session ID unknown"
  return 'round-robin';
}

export function pickProxyWorker(req, { mode, workerCount, rrState, sidToWorker }) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const sid = url.searchParams.get('sid');

  if (mode === 'round-robin') {
    const idx = rrState.next % workerCount;
    rrState.next += 1;
    return idx;
  }

  // BUG 6b: chưa cài đặt nhánh định tuyến sticky (đang rơi về round-robin)
  void sid;
  void sidToWorker;
  const idx = rrState.next % workerCount;
  rrState.next += 1;
  return idx;
}

// TODO 6c: Sửa createClusterPresence({ redis }) để lưu tập socket theo userId dùng chung trên Redis
// (dùng khoá &#96;presence:sockets:&#36;{userId}&#96;) thay vì Map trong RAM của từng worker,
// sao cho đóng Tab A trên W0 vẫn giữ trạng thái online (count = 1) khi Tab B còn mở trên W1.
export function createClusterPresence({ redis }) {
  // BUG 6c: dùng Map cục bộ trong tiến trình =&gt; worker 0 không thấy tab của user ở worker 1!
  void redis;
  const localMap = new Map();

  return {
    async onConnect(userId, socketId) {
      if (!localMap.has(userId)) localMap.set(userId, new Set());
      localMap.get(userId).add(socketId);
      const count = localMap.get(userId).size;
      return { status: 'online', count, shouldEmitOnline: count === 1 };
    },
    async onDisconnect(userId, socketId) {
      const set = localMap.get(userId);
      if (set) set.delete(socketId);
      const count = set ? set.size : 0;
      return {
        status: count &gt; 0 ? 'online' : 'offline',
        count,
        shouldEmitOffline: count === 0,
      };
    },
    async getSocketCount(userId) {
      return localMap.get(userId)?.size ?? 0;
    },
    async getMembers(userId) {
      return Array.from(localMap.get(userId) ?? []);
    },
  };
}
EOF</code></pre>

<p><strong>Bước 1 — Kiểm tra môi trường và thư mục khởi đầu:</strong> Chạy mọi lệnh từ <strong>thư mục gốc của workspace</strong>. Khối 📦 ở trên đã tạo thư mục gốc đó (<code>lab-io-10/</code>) cùng mọi tệp khởi đầu; giờ hãy cài đúng các phiên bản gói bên dưới. Bạn chỉ sửa <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> (Nhiệm vụ 3–6) — không sửa <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash"># 1) Nếu làm ở thư mục mới chưa có node_modules:
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3 @socket.io/redis-adapter@8.3.0 ioredis@5.11.1

# 2) Kiểm phiên bản Node, redis-server và tệp khởi đầu từ thư mục gốc:
node -v &amp;&amp; redis-server --version
ls -la chay/io-lab-10/khoi-dau

# Cây thư mục khởi đầu:
# chay/io-lab-10/khoi-dau/
# ├── chan-doan-cay.mjs     (Khung Nhiệm vụ 2 có 3 TODO — cổng 19151, SỬA Ở NHIỆM VỤ 2)
# ├── labflow-chandoan.mjs  (Module Sprint 10 đang hỏng — SỬA Ở NHIỆM VỤ 3-6)
# ├── chay-probe.mjs        (Server Q1 + /health/socket trên cổng 19168 để kiểm bằng curl)
# └── kiem-thu.mjs          (Bộ chẩn đoán &amp; nghiệm thu — cổng 19152-19164, không sửa)</code></pre>

<p><strong>Bước 2 — Xem bản đồ các hàm cần sửa trong khung khởi đầu:</strong> Mở <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> và đối chiếu từng hàm xuất khẩu với Nhiệm vụ 3–6:</p>
<pre><code class="language-javascript">// Tệp sửa ở Nhiệm vụ 3-6: chay/io-lab-10/khoi-dau/labflow-chandoan.mjs
//
// Nhiệm vụ 3 (Bài 10.2 — Q1: Client có connected không?)
//   TODO 3a -&gt; createQ1Server(port)               // log auth/connect, mở thông nhánh hợp lệ, GET /health/socket
//   TODO 3b -&gt; buildResilientClientOptions(...)   // cho phép lùi về polling sau proxy gỡ Upgrade
//   TODO 3c -&gt; sendWithDeliveryCheck(...)         // xác nhận server thật sự nhận thay vì tin cờ cục bộ
//
// Nhiệm vụ 4 (Bài 10.3 — Q2: Event có trên dây không?)
//   TODO 4a -&gt; classifyWireFrame(rawFrame)        // giải mã khung dây 0 / 2 / 3 / 40 / 42 / 44 / 451-
//           -&gt; attachChatListener(def, chat, cb)  // khớp đúng tên sự kiện &amp; namespace server phát
//   TODO 4b -&gt; buildRoomName(prefix, id)          // ném lỗi nếu id là undefined/null/rỗng/NaN
//           -&gt; emitToRoomSafe(io, ...)            // ghi log room + số thành viên TRƯỚC khi emit
//   TODO 4c -&gt; sanitizePayload(value)             // BigInt, Map, Set, NaN, Date, vòng tham chiếu, Buffer
//
// Nhiệm vụ 5 (Bài 10.4 — Q3 &amp; Q4: Handler &amp; side effect)
//   TODO 5a -&gt; createSafeWelcomeClient(...)       // không bỏ lỡ lời chào ngay cả khi bước async chạy chậm
//           -&gt; mountNoticeEffect(...)             // vượt qua React StrictMode không rò socket/nhân đôi
//   TODO 5b -&gt; handleMatchRequest(...)            // chờ DB an toàn, hoàn trả hàng đợi &amp; báo lỗi khi DB hỏng
//   TODO 5c -&gt; appendMessageImmutable(...)        // trả mảng tham chiếu mới, không sửa mảng đầu vào
//
// Nhiệm vụ 6 (Bài 10.5 — Ba lỗi đặc thù cụm)
//   TODO 6a -&gt; attachClusterAdapter(io, port)     // bật phát tán xuyên worker qua Redis cục bộ
//   TODO 6b -&gt; chooseStickyStrategy() &amp; pickProxyWorker(...)  // triệt HTTP 400 polling qua 2 worker
//   TODO 6c -&gt; createClusterPresence({ redis })   // lưu presence nhiều tab dùng chung trên Redis xuyên worker</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán hiện trạng 4 nhóm sự cố trên khung khởi đầu</h4>
<p><strong>Vì sao làm bước này:</strong> Trong một ca trực sự cố thật (hoặc khi nhận ticket OJT), việc đầu tiên luôn là chạy bản tái hiện để có số đo gốc trước khi đụng một dòng mã (<a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Bài 10.1</a>). Bốn nhóm lỗi trong báo cáo bên dưới tương ứng trực tiếp với Nhiệm vụ 3–6, còn Nhiệm vụ 2 luyện bộ dò cây Q1–Q4 độc lập.</p>
<p><strong>Việc phải làm:</strong> Chạy <code>kiem-thu.mjs diagnose</code> khi chưa sửa bất kỳ tệp nào, sau đó chép và điền đầy đủ bảng ghi chẩn đoán 12 dòng bên dưới (ví dụ vào tệp <code>chay/io-lab-10/khoi-dau/task1-ghichu.md</code> hoặc sổ ghi chép của bạn) với triệu chứng, tầng Q hỏng và nguyên nhân gốc cho từng mục <code>[3a]</code>–<code>[6c]</code> trước khi sửa mã.</p>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (khung khởi đầu chưa sửa):</strong></p>
<div class="out">=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 10 (CHUONG 10) ===

--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): FAIL ---
  [3a] Auth &amp; server log: frame44=4/4 | authMatch=4/4 | validConnect=false | logs(rej=0,ok=0) | health=false | ok=false
  [3b] Proxy strip Upgrade: tryAllTransports=false | connected=false | transport=none | firstErr=websocket error | ok=false
  [3c] Blackhole trap: flagWhileDead=false | srvReceived=0 | deliveryCheck=false(not_connected) | disconnect=none | ok=false

--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): FAIL ---
  [4a] Wire parser &amp; Scenario A: frames=0/6 | wireHasFrame=true | received=0 | ok=false
  [4b] Scenario B room guard: rejectUndefined=false | thread42(emit=true,size=-1) | thread999(emit=true,size=-1) | ok=false
  [4c] Scenario C payload: serverThrew=true | tagsLen=-1 | metaRoom=missing | big=missing | circular=missing | ok=false

--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): FAIL ---
  [5a] Q3 timing &amp; StrictMode: welcome=0 | openSockets=2 | noticeFires=2 | ok=false
  [5b] Q4 async rollback: opponentRestored=false | ackOk=true | falseEmit=1 | ok=false
  [5c] Q4 FE immutable state: rerenders=0/3 | finalLen=4 | initialUntouched=false | ok=false

--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): FAIL ---
  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=Adapter,Adapter,Adapter | recv=1/3 | psubscribeThread42=false | ok=false
  [6b] Bug 2 (Sticky polling): mode=round-robin | pollingConnect=0/6 | sawHttp400UnknownSid=true | rrPostProof=200,400,200,400 | ok=false
  [6c] Bug 3 (Presence flap): closeTabA(status=offline,count=0) | closeTabB(status=offline,count=0) | redisLeft=0 | ok=false

=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p><strong>Đọc kỹ ba dấu hiệu đắt giá ngay trong bản chẩn đoán:</strong> Ở <code>[3a]</code>, cả 4 ca bị từ chối xác thực ĐỀU trả về dưới dạng khung <code>44{"message":...}</code> (không phải lỗi HTTP 400/403!), nhưng <code>validConnect=false</code> vì nhánh hợp lệ treo im lặng — và chính cú hỏng Q1 này kéo theo <code>[3c]</code> thậm chí chưa kịp nối để vào hố đen. Ở <code>[4a]</code>, <code>wireHasFrame=true</code> nhưng <code>received=0</code> — đúng sách giáo khoa Q2 Kịch bản A. Ở <code>[6a]</code>, cả ba worker báo <code>Adapter</code>, chỉ <code>1/3</code> người nhận được tin, và <code>psubscribeThread42=false</code>.</p>
<p><strong>Sản phẩm nộp của Nhiệm vụ 1 — Bảng ghi chẩn đoán (<code>[3a]</code>–<code>[6c]</code>):</strong> Hãy điền đủ 12 dòng trước khi mở tệp sửa mã (dòng <code>[3a]</code> được điền sẵn làm mẫu; sau khi làm xong bài lab bạn có thể đối chiếu với bảng đáp án trong mục Lời giải tham khảo):</p>
<table>
<thead><tr><th>Mục</th><th>Triệu chứng đo được (từ <code>diagnose</code>)</th><th>Tầng Q hỏng (Q1–Q4)</th><th>Nguyên nhân gốc (ghi chú 1 câu của bạn)</th></tr></thead>
<tbody>
<tr><td><code>[3a]</code></td><td><code>frame44=4/4</code>, <code>validConnect=false</code>, <code>logs(0,0)</code>, <code>health=false</code></td><td>Q1</td><td><em>Mẫu:</em> Middleware xác thực không kết thúc nhánh token hợp lệ, không ghi log và <code>/health/socket</code> trả 404.</td></tr>
<tr><td><code>[3b]</code></td><td><code>connected=false</code>, <code>transport=none</code>, <code>firstErr=websocket error</code></td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao client lặp lỗi WebSocket mãi sau proxy gỡ header Upgrade?</em></td></tr>
<tr><td><code>[3c]</code></td><td><code>flagWhileDead=false</code>, <code>deliveryCheck=false(not_connected)</code></td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao chưa kịp vào hố đen, và vì sao tin cờ <code>socket.connected</code> là nguy hiểm?</em></td></tr>
<tr><td><code>[4a]</code></td><td><code>frames=0/6</code>, <code>wireHasFrame=true</code>, <code>received=0</code></td><td><em>Điền: Q?</em></td><td><em>Điền: khung đã nằm trên dây, vậy vì sao parser chỉ 0/6 còn handler nhận 0?</em></td></tr>
<tr><td><code>[4b]</code></td><td><code>rejectUndefined=false</code>, <code>thread999(emit=true,size=-1)</code></td><td><em>Điền: Q?</em></td><td><em>Điền: lỗ hổng nào khiến ID undefined hoặc room rỗng vẫn emit im lặng?</em></td></tr>
<tr><td><code>[4c]</code></td><td><code>serverThrew=true</code>, <code>tagsLen=-1</code>, <code>big=missing</code>, <code>circular=missing</code></td><td><em>Điền: Q?</em></td><td><em>Điền: những kiểu payload nào làm <code>emit()</code> ném lỗi hoặc mất dữ liệu khi tuần tự hoá?</em></td></tr>
<tr><td><code>[5a]</code></td><td><code>welcome=0</code>, <code>openSockets=2</code>, <code>noticeFires=2</code></td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao lời chào bị rơi và vì sao StrictMode để rò 2 socket bắn 2 lần?</em></td></tr>
<tr><td><code>[5b]</code></td><td><code>opponentRestored=false</code>, <code>ackOk=true</code>, <code>falseEmit=1</code></td><td><em>Điền: Q?</em></td><td><em>Điền: chuyện gì xảy ra khi lệnh DB bất đồng bộ lỗi sau khi đã lấy người khỏi <code>queue</code>?</em></td></tr>
<tr><td><code>[5c]</code></td><td><code>rerenders=0/3</code>, <code>finalLen=4</code>, <code>initialUntouched=false</code></td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao React bỏ qua cả 3 lần vẽ lại dù độ dài mảng đã tăng lên 4?</em></td></tr>
<tr><td><code>[6a]</code></td><td><code>health=Adapter,Adapter,Adapter</code>, <code>recv=1/3</code>, <code>psubscribeThread42=false</code></td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao chỉ 1/3 worker nhận tin còn Redis Pub/Sub im bặt?</em></td></tr>
<tr><td><code>[6b]</code></td><td><code>mode=round-robin</code>, <code>pollingConnect=0/6</code>, <code>sawHttp400UnknownSid=true</code></td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao các lượt polling kế tiếp bị trả HTTP 400 <code>"Session ID unknown"</code>?</em></td></tr>
<tr><td><code>[6c]</code></td><td><code>closeTabA(status=offline,count=0)</code> dù Tab B vẫn mở ở W1</td><td><em>Điền: Q?</em></td><td><em>Điền: vì sao đóng Tab A trên Worker 0 lại báo sai trạng thái offline?</em></td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> Lệnh <code>diagnose</code> in ra <code>0/4 nhiem vu PASS</code> và bạn điền đủ cả 12 dòng (<code>[3a]</code>–<code>[6c]</code>) trong bảng chẩn đoán gồm triệu chứng, tầng Q hỏng và nguyên nhân gốc 1 câu trước khi bắt đầu sửa mã.</p>

<h4>Nhiệm vụ 2 — Tự tay dựng bộ dò cây quyết định Q1–Q4</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Bài 10.1</a> chứng minh một script đi đúng bốn câu Q1–Q4 khoanh vùng từng lỗi gài sẵn chỉ trong khoảng một giây thay vì rải log 15+ phút — đồng thời cho thấy bật <code>DEBUG="socket.io*"</code> chỉ ghi khung gửi/nhận mà không bao giờ chỉ ra tên listener bị gõ sai ở Q3.</p>
<p><strong>Việc phải làm:</strong> Trước tiên chạy khung khởi đầu <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> để thấy cả năm kịch bản đều kẹt ở <code>TODO_CHUA_LAM_Q1</code>:</p>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code></pre>
<p><strong>Output mong đợi (khung khởi đầu chưa sửa):</strong></p>
<div class="out">=== [Task 2] CAY QUYET DINH Q1 -&gt; Q4 (BAI 10.1) ===

-- Kich ban loi gai: none | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q1 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q2 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q3 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q4 | dung o: Q1 --
  Q1 FAIL | connect_error="TODO_CHUA_LAM_Q1" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- So sanh phan xa bat DEBUG tren loi Q3 --
  Ten client dang ky ('chat:new_message') xuat hien trong khung day: 0 lan
  Ket luan: DEBUG="socket.io*" chi ghi khung gui/nhan, khong ghi ten listener bi go sai.

-- Bang trieu chung -&gt; diem bat dau: 1/5 dung --
TONG KET CAY: none-&gt;Q1 | q1-&gt;Q1 | q2-&gt;Q1 | q3-&gt;Q1 | q4-&gt;Q1</div>
<p>Bây giờ mở <code>chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code> và hoàn thiện 3 hàm <code>TODO</code>:</p>
<ol>
<li><code>checkQ1(url, token)</code>: gắn bộ nghe gói Engine.IO (<code>socket.io.engine.on('packet', ...)</code> qua hàm <code>formatWireFrame(pkt)</code>) vào mảng <code>wireFrames</code>, rồi chờ <code>connect</code> (trả <code>{ ok: true, transport, socket, wireFrames }</code>) hoặc <code>connect_error</code> (trả <code>{ ok: false, error: err.message, socket, wireFrames }</code>).</li>
<li><code>runDecisionTree(bugMode)</code>: kiểm Q1 trước, nếu đỏ thì dừng ngay; nếu xanh thì gắn listener của Nam (<code>chat:new_message</code> khi <code>bugMode === 'q3'</code>, ngược lại <code>chat:new-message</code>), cho Hà kết nối gửi <code>chat:send</code> qua <code>emitWithAck</code>, rồi kiểm lần lượt Q2 (có khung bắt đầu bằng <code>42["chat:new-message"</code>), Q3 (<code>handlerCount &gt; 0</code>) và Q4 (<code>srv.dbRows.length &gt; 0</code>), dừng ngay ở câu hỏi đỏ đầu tiên.</li>
<li><code>mapSymptomToStartQuestion(symptomKey)</code>: ánh xạ đúng cả 5 triệu chứng trong bảng Bài 10.1 sang <code>Q1</code>, <code>Q2</code>, <code>Q3</code> hoặc <code>Q4</code>.</li>
</ol>
<pre><code class="language-bash"># Chạy lại sau khi hoàn thành TODO 1-3 trong chan-doan-cay.mjs:
node chay/io-lab-10/khoi-dau/chan-doan-cay.mjs</code></pre>
<p><strong>Output mong đợi (hoàn thành Nhiệm vụ 2):</strong></p>
<div class="out">=== [Task 2] CAY QUYET DINH Q1 -&gt; Q4 (BAI 10.1) ===

-- Kich ban loi gai: none | dung o: NONE --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 PASS | khung tren day: 42["chat:new-message",{"threadId":42,"text":"xin chao LabFlow"}]
  Q3 PASS | handler 'chat:new-message' chay 1 lan
  Q4 PASS | DB rows=1 (threadId=42)

-- Kich ban loi gai: q1 | dung o: Q1 --
  Q1 FAIL | connect_error="No authentication token provided" -&gt; DUNG o Q1 (khong di tiep Q2-Q4)

-- Kich ban loi gai: q2 | dung o: Q2 --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 FAIL | 0 khung 42["chat:new-message",...] toi Nam (ack cua Ha={"ok":true,"id":1}) -&gt; DUNG o Q2

-- Kich ban loi gai: q3 | dung o: Q3 --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 PASS | khung tren day: 42["chat:new-message",{"threadId":42,"text":"xin chao LabFlow"}]
  Q3 FAIL | khung 'chat:new-message' da toi, nhung handler 'chat:new_message' chay 0 lan -&gt; DUNG o Q3

-- Kich ban loi gai: q4 | dung o: Q4 --
  Q1 PASS | Nam connected (transport=websocket)
  Q2 PASS | khung tren day: 42["chat:new-message",{"threadId":42,"text":"xin chao LabFlow"}]
  Q3 PASS | handler 'chat:new-message' chay 1 lan
  Q4 FAIL | DB rows=0 (ack cua Ha van {"ok":true,"id":99}) -&gt; DUNG o Q4

-- So sanh phan xa bat DEBUG tren loi Q3 --
  Ten client dang ky ('chat:new_message') xuat hien trong khung day: 0 lan
  Ket luan: DEBUG="socket.io*" chi ghi khung gui/nhan, khong ghi ten listener bi go sai.

-- Bang trieu chung -&gt; diem bat dau: 5/5 dung --
TONG KET CAY: none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</div>
<p><strong>Đạt khi:</strong> Dòng <code>TONG KET CAY</code> in đúng <code>none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</code>, bảng triệu chứng đạt <code>5/5 dung</code>, và lệnh <code>diff -u &lt;(node chay/io-lab-10/khoi-dau/chan-doan-cay.mjs) chay/io-lab-10/giai/task2-chan-doan-cay.txt</code> trả mã thoát <code>0</code>.</p>

<h4>Nhiệm vụ 3 — Vá Q1: auth middleware, proxy gỡ Upgrade, bẫy hố đen socket.connected và kiểm curl</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">Bài 10.2</a> chỉ ra hai sự thật dễ gây bất ngờ trên Socket.IO 4.8.3: (1) client mở WebSocket trước nhưng thiếu đúng tuỳ chọn thử transport kế tiếp (lỗi thật ở <code>frontend/src/lib/socket.ts:117</code> của <code>cuongthai.com</code>) sẽ lặp lỗi <code>websocket error</code> mãi mãi sau proxy gỡ header <code>Upgrade</code> thay vì lùi về polling; và (2) cờ <code>socket.connected</code> vẫn giữ <code>true</code> suốt thời gian mạng rơi vào hố đen cho tới khi <code>ping timeout</code> xảy ra.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>TODO 3a</code>, <code>TODO 3b</code> và <code>TODO 3c</code> trong <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> để đạt đúng các hành vi sau (nếu quên tên tuỳ chọn hay phương thức cụ thể, hãy mở <strong>Gợi ý 2</strong> sau khi tự thử):</p>
<ol>
<li><code>createQ1Server(port)</code>: ghi log có cấu trúc vào <code>logs</code> với dạng <code>{ event: 'auth_reject', reason }</code> khi từ chối và <code>{ event: 'socket_connected', user, transport }</code> khi kết nối thành công; bảo đảm nhánh token hợp lệ hoàn tất bắt tay middleware thay vì treo im lặng; và mở route <code>GET /health/socket</code> trả HTTP 200 JSON gồm <code>{ workerId, adapter, connected, rooms }</code> phản ánh PID tiến trình, tên lớp adapter đang dùng, số socket đang mở và số room hiện có.</li>
<li><code>buildResilientClientOptions(...)</code>: giữ WebSocket làm transport ưu tiên đầu tiên, đồng thời cấu hình sao cho khi proxy từ chối nâng cấp WebSocket (HTTP 400), client tự động lùi về HTTP polling và kết nối thành công thay vì lặp lỗi WebSocket mãi mãi.</li>
<li><code>sendWithDeliveryCheck(socket, event, payload, timeoutMs)</code>: bỏ thói quen tin cờ cục bộ <code>socket.connected</code> rồi emit bắn-rồi-quên; nếu đã mất kết nối cục bộ trả <code>{ delivered: false, reason: 'local_disconnected' }</code>, ngược lại phát event và chờ server xác nhận tối đa <code>timeoutMs</code> sao cho hố đen TCP trả ngay <code>{ delivered: false, reason: 'ack_timeout_or_blackhole' }</code> (còn server khoẻ trả <code>{ delivered: true, reason: 'acked', ack }</code>).</li>
</ol>
<pre><code class="language-bash"># 1) Kiểm tra Nhiệm vụ 3 qua harness (cổng 19152-19154):
node chay/io-lab-10/khoi-dau/kiem-thu.mjs 3

# 2) Tự kiểm bắt tay polling và /health/socket bằng curl từ terminal (Bài 10.2 &amp; 10.5, cổng 19168):
node chay/io-lab-10/khoi-dau/chay-probe.mjs --self-check</code></pre>
<p><strong>Output mong đợi (harness Nhiệm vụ 3):</strong></p>
<div class="out">--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): PASS ---
  [3a] Auth &amp; server log: frame44=4/4 | authMatch=4/4 | validConnect=true | logs(rej=4,ok=1) | health=true | ok=true
  [3b] Proxy strip Upgrade: tryAllTransports=true | connected=true | transport=polling | firstErr=none | ok=true
  [3c] Blackhole trap: flagWhileDead=true | srvReceived=0 | deliveryCheck=false(ack_timeout_or_blackhole) | disconnect=ping timeout | ok=true</div>
<p><strong>Output mong đợi (kiểm bắt tay &amp; sức khoẻ bằng curl):</strong></p>
<div class="out">=== [Task 3] KIEM TRA HANDSHAKE &amp; HEALTH BANG CURL ===
GET /socket.io/?EIO=4&amp;transport=polling =&gt; HTTP/1.1 200 OK
OPEN frame: upgrades=["websocket"] | pingInterval=250 | pingTimeout=300 | sidLen=20
GET /health/socket =&gt; {"workerId":"&lt;PID&gt;","adapter":"Adapter","connected":0,"rooms":0}</div>
<p><em>Lưu ý về nhịp tim rút ngắn:</em> Trên máy chủ thật, <code>pingInterval: 25000</code> và <code>pingTimeout: 20000</code>–<code>60000</code> ms khiến cờ <code>socket.connected</code> giữ <code>true</code> suốt 45–85 giây khi rơi vào hố đen. Trong lab, ta rút xuống <code>250 ms / 300 ms</code> để bạn quan sát trọn chuỗi <code>flagWhileDead=true</code> &rarr; <code>srvReceived=0</code> &rarr; <code>ping timeout</code> chỉ trong chưa đầy một giây.</p>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 3</code> in <code>PASS</code> với cả ba mục <code>ok=true</code>, và <code>chay-probe.mjs --self-check</code> in <code>HTTP/1.1 200 OK</code> cùng JSON hợp lệ từ <code>/health/socket</code>.</p>

<h4>Nhiệm vụ 4 — Vá Q2: giải mã khung dây, lỗi hoa/thường &amp; namespace, chốt chặn room và chuẩn hoá payload</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-3-q2">Bài 10.3</a> chia Q2 thành đúng ba kịch bản chỉ cần nhìn khung dây: Kịch bản A (khung có trên dây nhưng handler im lặng), Kịch bản B (không có khung nào do emit vào room rỗng hoặc <code>:undefined</code>), và Kịch bản C (khung sai dữ liệu hoặc server ném ngoại lệ vì kiểu không tương thích JSON).</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>TODO 4a</code>, <code>TODO 4b</code> và <code>TODO 4c</code> trong <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> để đạt đúng các hành vi sau (mở <strong>Gợi ý 2</strong> nếu cần xem tên API/tiền tố chính xác):</p>
<ol>
<li><code>classifyWireFrame(rawFrame)</code>: phân loại các <strong>khung dây thật có tiền tố Engine.IO</strong> (đúng như những gì hiện trên tab DevTools WS Messages): Engine.IO open (<code>0...</code> &rarr; <code>EIO_OPEN</code>), ping/pong (<code>2</code>/<code>3</code> &rarr; <code>EIO_PING</code>/<code>EIO_PONG</code>), Socket.IO connect (<code>40...</code> &rarr; <code>SIO_CONNECT</code>), connect error (<code>44...</code> &rarr; <code>SIO_CONNECT_ERROR</code>), event (<code>42...</code> &rarr; <code>SIO_EVENT</code>) và binary event (<code>451-...</code>, dạng chung <code>45&lt;số tệp đính kèm&gt;-...</code> &rarr; <code>SIO_BINARY_EVENT</code>), trả về <code>{ kind, namespace, eventName }</code> với namespace mặc định là <code>'/'</code>.</li>
<li><code>attachChatListener(defaultSocket, chatSocket, onMessage)</code>: đối chiếu khung dây thật server phát ở Kịch bản A và sửa lỗi lệch phía nhận sao cho mọi tin chat từ server tới được <code>onMessage</code>, đồng thời hàm cleanup trả về gỡ sạch listener.</li>
<li><code>buildRoomName(prefix, id)</code> và <code>emitToRoomSafe(...)</code>: ném <code>Error</code> khi <code>prefix</code> rỗng hoặc <code>id</code> thiếu/không hợp lệ (<code>undefined</code>, <code>null</code>, chuỗi rỗng, số không hữu hạn như <code>NaN</code>); trước mỗi lần phát vào room, đo số socket hiện có trong room đó, ghi <code>{ room, event, size }</code> vào <code>auditLogs</code>, và bỏ qua lệnh emit (trả <code>{ emitted: false, room, size: 0 }</code>) khi room rỗng.</li>
<li><code>sanitizePayload(value)</code>: chuẩn hoá đệ quy dữ liệu gửi đi trước khi gọi <code>emit()</code> để server không ném ngoại lệ với <code>BigInt</code> (đổi sang chuỗi) hay vòng tham chiếu (đổi lượt lặp thành <code>'[Circular]'</code>), giữ được <code>Date</code> (chuỗi ISO), <code>Map</code> (object thường), <code>Set</code> (mảng) và dữ liệu nhị phân <code>Buffer</code>/<code>Uint8Array</code>, đổi số không hữu hạn (<code>NaN</code>/<code>Infinity</code>) thành <code>0</code>, và loại bỏ các khoá object có giá trị <code>undefined</code>.</li>
</ol>
<div class="callout warn"><p><strong>Phân biệt khung dây có tiền tố Engine.IO và gói tầng parser Socket.IO:</strong> Trên dây WebSocket thật (tab Chrome DevTools WS <strong>Messages</strong>), mọi gói Socket.IO đều được bọc trong gói Engine.IO <code>MESSAGE</code> mang chữ số <code>4</code> đứng đầu: <code>40</code> (CONNECT), <code>42[...]</code> (EVENT), <code>44{...}</code> (CONNECT_ERROR) và <code>451-[...]</code> (Engine.IO <code>4</code> + Socket.IO <code>5</code> BINARY_EVENT + <code>1-</code> số tệp đính kèm). Ngược lại, nếu chỉ in ở tầng parser Socket.IO chưa bọc Engine.IO (như kết quả script <code>q2tai.mjs</code> trong Bài 10.3), các gói đó không có số <code>4</code> đầu: <code>2[...]</code> và <code>51-[...]</code>. Vì <code>classifyWireFrame</code> đọc khung trên dây thật cùng với <code>0</code>/<code>2</code>/<code>42</code>, mẫu khung nhị phân PHẢI là <code>451-[...]</code> (không trộn lẫn <code>42</code> có tiền tố với <code>51-</code> không tiền tố).</p></div>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 4):</strong></p>
<div class="out">--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): PASS ---
  [4a] Wire parser &amp; Scenario A: frames=6/6 | wireHasFrame=true | received=1 | ok=true
  [4b] Scenario B room guard: rejectUndefined=true | thread42(emit=true,size=1) | thread999(emit=false,size=0) | ok=true
  [4c] Scenario C payload: serverThrew=false | tagsLen=2 | metaRoom=42 | big=9007199254740993 | circular=[Circular] | ok=true</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 4</code> in <code>PASS</code> với <code>frames=6/6</code>, <code>received=1</code>, <code>rejectUndefined=true</code>, <code>thread999(emit=false,size=0)</code>, và <code>serverThrew=false</code> cùng đủ các trường <code>tagsLen=2</code>, <code>metaRoom=42</code>, <code>big=9007199254740993</code>, <code>circular=[Circular]</code>.</p>

<h4>Nhiệm vụ 5 — Vá Q3 và Q4: race đăng ký listener, dọn React StrictMode, silent Promise rejection và state bất biến</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-4-q34">Bài 10.4</a> phân tích vì sao Q2 đã xanh mà tính năng vẫn hỏng: Socket.IO không đệm sự kiện cho listener gắn sau <code>await</code>; React StrictMode tạo hai socket sống song song nếu cleanup truyền hàm mũi tên mới vào <code>off()</code> và quên <code>disconnect()</code>; một <code>await</code> không bọc <code>try/catch</code> trong <code>socket.on(..., async ...)</code> (giống lỗi thật <code>src/socket/doiKhang.socket.ts:524</code>) làm người chờ bốc hơi khỏi hàng đợi; còn sửa mảng tại chỗ bằng <code>push()</code> làm <code>Object.is(prev, next)</code> trả <code>true</code> khiến React không vẽ lại tin mới.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>TODO 5a</code>, <code>TODO 5b</code> và <code>TODO 5c</code> trong <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> để đạt đúng các hành vi sau (xem <strong>Gợi ý 2</strong> nếu cần tên tuỳ chọn/phương thức cụ thể):</p>
<ol>
<li><code>createSafeWelcomeClient(url, loadProfileAsync, onWelcome)</code>: bảo đảm client không bao giờ bỏ lỡ sự kiện <code>'lab:welcome'</code> do server phát ngay lúc <code>connection</code> dù <code>loadProfileAsync()</code> mất 120 ms, và chỉ trả về sau khi cả kết nối lẫn tải hồ sơ đều hoàn tất.</li>
<li><code>mountNoticeEffect(url, onNotice)</code>: làm cho vòng đời mount &rarr; cleanup &rarr; remount (React StrictMode) chỉ để lại đúng <code>1</code> socket đang mở trên server và gọi <code>onNotice</code> đúng <code>1</code> lần cho mỗi lần server phát tin.</li>
<li><code>handleMatchRequest(...)</code>: chờ bước lưu cơ sở dữ liệu (<code>persistMatch</code>) thành công rồi mới báo cho đối thủ và trả ack thành công; nếu lưu DB thất bại, không phát sự kiện ghép cặp giả, hoàn trả đối thủ đang chờ về lại đầu hàng đợi <code>queue</code> để không mất lượt, trả <code>{ status: 'error', error: err.message }</code> và gửi ack lỗi <code>{ ok: false, error: err.message }</code> cho người gọi.</li>
<li><code>appendMessageImmutable(prevMessages, newMessage)</code>: trả về một mảng có tham chiếu mới gồm các phần tử cũ cộng thêm <code>newMessage</code> (để <code>Object.is(prev, next) === false</code> kích hoạt React vẽ lại) mà không làm biến đổi <code>prevMessages</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-10/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 5):</strong></p>
<div class="out">--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): PASS ---
  [5a] Q3 timing &amp; StrictMode: welcome=1 | openSockets=1 | noticeFires=1 | ok=true
  [5b] Q4 async rollback: opponentRestored=true | ackOk=false | falseEmit=0 | ok=true
  [5c] Q4 FE immutable state: rerenders=3/3 | finalLen=4 | initialUntouched=true | ok=true</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 5</code> in <code>PASS</code> với <code>welcome=1</code>, <code>openSockets=1</code>, <code>noticeFires=1</code>, <code>opponentRestored=true</code>, <code>ackOk=false</code>, <code>falseEmit=0</code> và <code>rerenders=3/3</code>.</p>

<h4>Nhiệm vụ 6 — Tái hiện và vá đủ 3 lỗi đặc thù cụm trên 3 worker cục bộ + Redis thật</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">Bài 10.5</a> nhấn mạnh rằng mọi lỗi cụm đều hoàn toàn vô hình khi chạy <code>npm run dev</code> một tiến trình. Nhiệm vụ 6 tự bật một Redis thật (cổng <code>19160</code>), ba worker Socket.IO 4.8.3 độc lập (cổng <code>19161–19163</code>, mỗi worker có endpoint <code>/health/socket</code>), một bộ nghe thật <code>PSUBSCRIBE 'socket.io#*'</code> trên Redis, và một HTTP reverse proxy (cổng <code>19164</code>) để bạn kiểm chứng từng bản vá bằng số đo thật.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>TODO 6a</code>, <code>TODO 6b</code> và <code>TODO 6c</code> trong <code>chay/io-lab-10/khoi-dau/labflow-chandoan.mjs</code> để đạt đúng các hành vi cụm sau (xem <strong>Gợi ý 2</strong> nếu cần tên hàm adapter, chuỗi chế độ hay lệnh Redis cụ thể):</p>
<ol>
<li><code>attachClusterAdapter(io, redisPort)</code>: nối máy chủ Socket.IO của từng worker tới Redis cục bộ trên <code>127.0.0.1:redisPort</code> sao cho cả 3 worker báo <code>RedisAdapter</code> ở <code>/health/socket</code>, kênh Redis <code>PSUBSCRIBE 'socket.io#*'</code> bắt được <code>socket.io#/#thread:42#</code>, đủ <code>3/3</code> sinh viên nhận tin phát tán, và hàm cleanup bất đồng bộ trả về đóng sạch kết nối Redis.</li>
<li><code>chooseStickyStrategy()</code> và <code>pickProxyWorker(...)</code>: chuyển proxy khỏi chế độ luân phiên không trạng thái sang chiến lược sticky vượt qua đủ <code>6/6</code> client polling với 0 lỗi <code>HTTP 400 "Session ID unknown"</code> — đưa các request nối tiếp có session ID đã biết về đúng worker cũ, và gán nhất quán các request đầu tiên theo địa chỉ IP client (tương đương sticky theo IP của Nginx thay vì băm theo cookie vốn hỏng vì request #1 chưa có cookie). Xem chú thích trong tệp khởi đầu (hoặc Gợi ý 2) cho danh sách chuỗi chế độ mà harness nhận diện.</li>
<li><code>createClusterPresence({ redis })</code>: thay <code>Map</code> trong RAM của từng worker bằng trạng thái dùng chung trên Redis dưới khoá <code>presence:sockets:&#36;{userId}</code> sao cho khi đóng Tab A ở Worker 0, hệ thống vẫn đếm <code>count = 1</code> (<code>status: 'online'</code>, <code>shouldEmitOffline: false</code>) khi Tab B đang mở ở Worker 1, và chỉ báo offline khi tab cuối cùng trên toàn cụm đóng lại.</li>
</ol>
<pre><code class="language-bash"># 1) Kiểm tra Nhiệm vụ 6 (cổng 19160-19164, tự bật và tự tắt Redis tạm):
node chay/io-lab-10/khoi-dau/kiem-thu.mjs 6

# 2) Chạy nghiệm thu toàn bộ Nhiệm vụ 3-6:
node chay/io-lab-10/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 6):</strong></p>
<div class="out">--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): PASS ---
  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=RedisAdapter,RedisAdapter,RedisAdapter | recv=3/3 | psubscribeThread42=true | ok=true
  [6b] Bug 2 (Sticky polling): mode=sticky-sid-ip | pollingConnect=6/6 | sawHttp400UnknownSid=false | rrPostProof=200,400,200,400 | ok=true
  [6c] Bug 3 (Presence flap): closeTabA(status=online,count=1) | closeTabB(status=offline,count=0) | redisLeft=0 | ok=true</div>
<p><em>Bước thực hành thêm với Nginx/Docker trên máy cá nhân (bước này không chạy được trên máy soạn — cần Docker và Nginx cục bộ):</em> Khi đưa lên VPS như <code>cuongthai.com</code>, hãy ánh xạ Nhiệm vụ 6 <code>[6b]</code> vào khối <code>upstream</code> của <code>nginx.conf</code> bằng <code>ip_hash;</code> (tránh <code>hash &#36;cookie_io;</code>) và theo dõi trực tiếp kênh Redis bằng <code>redis-cli PSUBSCRIBE 'socket.io#*'</code>.</p>
<pre><code class="language-text"># Cấu hình Nginx upstream chuẩn cho polling sticky sessions (KHÔNG dùng hash &#36;cookie_io):
upstream labflow_io {
  ip_hash;
  server backend-1:3000;
  server backend-2:3000;
}

# Lệnh nghe trực tiếp kênh pub/sub Socket.IO trên Redis thật:
redis-cli PSUBSCRIBE 'socket.io#*'</code></pre>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 6</code> in <code>PASS</code> với <code>health=RedisAdapter,RedisAdapter,RedisAdapter</code>, <code>recv=3/3</code>, <code>psubscribeThread42=true</code>, <code>pollingConnect=6/6</code>, <code>sawHttp400UnknownSid=false</code> và <code>closeTabA(status=online,count=1)</code>; và <code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chẩn đoán Q2–Q4 khi Q1 chưa xanh, hoặc tin cờ <code>socket.connected</code> lúc mạng rơi vào hố đen.</strong> Mọi bước kiểm tra ở Q2–Q4 đều giả định kết nối đang tồn tại. Khi middleware quên gọi <code>next()</code> hoặc client thiếu <code>tryAllTransports: true</code> sau proxy gỡ header <code>Upgrade</code>, không một sự kiện nào có thể tới nơi. Ngược lại, lúc mạng vào hố đen TCP (đóng nắp laptop, tàu chui hầm), <code>socket.connected</code> vẫn giữ <code>true</code> thêm suốt <code>pingInterval + pingTimeout</code> (45–85 giây trên production) trong khi các lệnh <code>emit</code> bắn-rồi-quên rơi mất sạch. Luôn chốt Q1 trước bằng bắt tay/<code>connect_error</code>/server log, và kiểm giao tin bằng <code>emitWithAck</code> có timeout thay vì đọc <code>socket.connected</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>hash &#36;cookie_io</code> trong Nginx hoặc tưởng chạy dev 1 worker là đã kiểm xong cho cụm.</strong> Bài 10.5 đã đo thật trên Nginx với 20 client polling: <code>hash &#36;cookie_io</code> chỉ nối thành công 7/20 client (và kể cả khi bật rõ <code>cookie: true</code> trên server cũng chỉ được 2/20) vì lượt bắt tay Engine.IO đầu tiên chưa có cookie <code>io</code>, khiến Nginx băm khoá rỗng theo vòng tròn rồi đẩy request sau sang worker khác (<code>HTTP 400 "Session ID unknown"</code>). Hãy dùng <code>ip_hash</code> (20/20), sticky theo <code>sid</code>, hoặc chỉ WebSocket — và luôn dựng tối thiểu 2 worker + Redis ngay trên máy cá nhân trước khi deploy.</p></div>
<ul>
<li><strong>Lỗi 1 — Tìm mã HTTP 400/403 đỏ trong DevTools khi middleware auth của Socket.IO từ chối:</strong> <em>Triệu chứng:</em> Tab Network hiện <code>101 Switching Protocols</code> màu xanh nên bạn tưởng xác thực đã qua. <em>Nguyên nhân:</em> Ở Socket.IO v4, Engine.IO mở WebSocket trước (<code>101</code>), rồi middleware mới từ chối ở tầng Socket.IO bằng khung <code>44{"message":"..."}</code> kèm <code>socket.active = false</code>. <em>Cách sửa:</em> Luôn soi tab WS <strong>Messages</strong> tìm khung <code>44</code> và gắn handler <code>connect_error</code> in <code>err.message</code> cùng <code>err.type</code>.</li>
<li><strong>Lỗi 2 — Tin rằng <code>tsc --strict</code> sẽ chặn được room <code>thread:undefined</code>:</strong> <em>Triệu chứng:</em> Biên dịch TypeScript không báo lỗi, server log "đã phát", nhưng Q2 báo 0 khung tới client. <em>Nguyên nhân:</em> TypeScript cho phép nội suy trường tuỳ chọn vào template string (<code>&#96;thread:&#36;{payload.thread_id}&#96;</code>), âm thầm phát vào room rỗng <code>thread:undefined</code>. <em>Cách sửa:</em> Mọi tên room phải đi qua một hàm duy nhất (<code>buildRoomName</code>) ném lỗi ngay khi <code>id</code> là <code>undefined</code>/<code>null</code>/rỗng/<code>NaN</code>, kèm log <code>rooms.get(room)?.size</code> trước khi emit.</li>
<li><strong>Lỗi 3 — Gọi <code>socket.off('ev', () =&gt; ...)</code> bằng hàm mũi tên mới trong cleanup của React:</strong> <em>Triệu chứng:</em> Bật React StrictMode ở dev thì mỗi thông báo hiện hoặc chạy hai lần. <em>Nguyên nhân:</em> Hàm mũi tên mới tạo có địa chỉ tham chiếu khác hàm đã truyền cho <code>on()</code> nên <code>off()</code> không gỡ được, còn quên <code>socket.disconnect()</code> làm socket đầu vẫn mở trên server. <em>Cách sửa:</em> Lưu handler vào biến <code>const</code>, truyền đúng biến đó vào <code>socket.off</code>, và gọi <code>socket.disconnect()</code> khi unmount.</li>
<li><strong>Lỗi 4 — Không bắt lỗi (hoặc trả <code>ack({ ok: true })</code> trước) quanh lệnh DB <code>async</code>:</strong> <em>Triệu chứng:</em> Người gửi thấy <code>{ ok: true }</code> hoặc treo timeout, đối thủ bốc hơi khỏi hàng chờ, bảng DB có 0 dòng. <em>Nguyên nhân:</em> Socket.IO không tự bắt Promise bị từ chối trong handler <code>async</code>. <em>Cách sửa:</em> Bọc toàn bộ thân handler <code>async</code> trong <code>try/catch</code>, <code>await</code> ghi DB xong mới phát/trả ack, hoàn trả trạng thái bộ nhớ khi lỗi, và trả <code>ack({ ok: false, error })</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt:</p>
<details><summary>Gợi ý 1 — Hướng nghĩ (mỗi dòng lỗi đang chỉ về tầng nào)</summary>
<ul>
<li><strong>Nhiệm vụ 2 (cây Q1–Q4):</strong> Gắn bộ nghe gói Engine.IO trên CẢ <code>socket.io.engine</code> hiện có lẫn sự kiện <code>socket.io.on('open', ...)</code> để không bỏ sót khung đến sớm. Kiểm tra đúng thứ tự Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4 và <code>return</code> ngay tại câu hỏi đỏ đầu tiên.</li>
<li><strong>Nhiệm vụ 3 (Q1):</strong> Soát kỹ ba chỗ hỏng: <code>[3a]</code> client hợp lệ bị timeout vì <code>io.use</code> quên <code>next()</code>, mảng <code>logs</code> trống và <code>/health/socket</code> trả 404; <code>[3b]</code> thiếu đúng một cờ client của Engine.IO 6.6 nên WebSocket hỏng không lùi về polling; <code>[3c]</code> kiểm giao tin bằng ack timeout sẽ phát hiện hố đen TCP sớm hơn rất nhiều so với cờ <code>socket.connected</code>.</li>
<li><strong>Nhiệm vụ 4 (Q2):</strong> Khung Socket.IO ở namespace khác mặc định luôn đặt <code>/&lt;nsp&gt;,</code> ngay sau chữ số mã loại (vd <code>42/chat,[...]</code>). Với <code>sanitizePayload</code>, dùng một <code>WeakSet</code> lưu các object đã đi qua để cắt vòng tham chiếu an toàn trước khi gọi <code>emit()</code>.</li>
<li><strong>Nhiệm vụ 5 (Q3–Q4) &amp; Nhiệm vụ 6 (Cụm):</strong> Ở <code>[5a]</code>, đặt <code>autoConnect: false</code> để gắn <code>socket.on('lab:welcome', ...)</code> trước khi mở kết nối. Ở <code>[6a]–[6c]</code>, nhớ rằng mỗi worker là một tiến trình/instance <code>Server</code> độc lập — chỉ có Redis (adapter pub/sub + <code>SADD</code>/<code>SREM</code>/<code>SCARD</code>) và proxy sticky mới nối được chúng với nhau.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Tên tuỳ chọn, API, tiền tố khung và cấu trúc dữ liệu chính xác</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Trong <code>checkQ1</code>, dùng <code>socket.once('connect', ...)</code> và <code>socket.once('connect_error', ...)</code> trong một Promise có hẹn giờ timeout. Ở Q2, lọc <code>namRes.wireFrames</code> bằng <code>f.startsWith('42["chat:new-message"')</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Trong <code>createQ1Server</code>, gọi <code>next()</code> ở nhánh token hợp lệ, đẩy <code>{ event: 'auth_reject', reason }</code> / <code>{ event: 'socket_connected', user, transport }</code>, và trả <code>{ workerId: process.pid, adapter: io.of('/').adapter.constructor.name, connected: io.sockets.sockets.size, rooms: io.sockets.adapter.rooms.size }</code> ở <code>GET /health/socket</code>. Trong <code>buildResilientClientOptions</code>, giữ <code>transports: ['websocket', 'polling']</code> và bật <code>tryAllTransports: true</code>. Trong <code>sendWithDeliveryCheck</code>, gọi <code>const ack = await socket.timeout(timeoutMs).emitWithAck(event, payload)</code> trong <code>try/catch</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Trong <code>classifyWireFrame</code>, khớp các đầu khung trên dây <code>'0'</code>, <code>'2'</code>, <code>'3'</code>, <code>'40'</code>, <code>'44'</code>, <code>'42'</code> và <code>/^45[0-9]+-/</code> (vd <code>451-["file:chunk",...]</code> = Engine.IO <code>4</code> + Socket.IO <code>5</code> + số tệp đính kèm + <code>-</code>; không trộn với gói parser không tiền tố như <code>51-</code>); tách phần tuỳ chọn <code>/namespace,</code> trước khi <code>JSON.parse(rest)</code> để lấy <code>arr[0]</code>. Trong <code>attachChatListener</code>, lắng nghe chữ thường <code>'chat:new-message'</code> trên <code>chatSocket</code>. Trong <code>emitToRoomSafe</code>, đọc <code>io.sockets.adapter.rooms.get(room)?.size ?? 0</code>. Trong <code>sanitizePayload</code>, kiểm tra <code>Buffer.isBuffer(v) || v instanceof Uint8Array</code> TRƯỚC khi đệ quy object để không phá vỡ dữ liệu nhị phân.</li>
<li><strong>Nhiệm vụ 5:</strong> Trong <code>createSafeWelcomeClient</code>, đặt <code>autoConnect: false</code>, gọi <code>socket.on('lab:welcome', onWelcome)</code> trước <code>socket.connect()</code> rồi <code>await Promise.all([connected, loadProfileAsync()])</code>. Trong <code>mountNoticeEffect</code>, lưu <code>const handler = (payload) =&gt; onNotice(payload)</code> rồi gọi đủ cả <code>socket.off('lab:notice', handler)</code> và <code>socket.disconnect()</code> trong <code>cleanup()</code>. Trong <code>handleMatchRequest</code>, bọc <code>await persistMatch(...)</code> trong <code>try/catch</code>, đưa <code>emitToSocket</code> + <code>ack({ ok: true, matchId: match.id })</code> xuống sau <code>await</code>, và đặt <code>queue.unshift(opponent)</code> + <code>ack({ ok: false, error: err.message })</code> trong khối <code>catch</code>. Trong <code>appendMessageImmutable</code>, trả về <code>[...prevMessages, newMessage]</code>.</li>
<li><strong>Nhiệm vụ 6:</strong> Trong <code>attachClusterAdapter</code>, tạo <code>const pubClient = new Redis({ host: '127.0.0.1', port: redisPort, lazyConnect: true }); const subClient = pubClient.duplicate(); await Promise.all([pubClient.connect(), subClient.connect()]); io.adapter(createAdapter(pubClient, subClient));</code>. Trong <code>chooseStickyStrategy</code>, trả <code>'sticky-sid-ip'</code>; trong <code>pickProxyWorker</code>, ưu tiên tra <code>sidToWorker.get(sid)</code> rồi mới băm theo <code>req.headers['x-client-ip']</code>. Trong <code>createClusterPresence</code>, dùng khoá <code>&#96;presence:sockets:&#36;{userId}&#96;</code> với các lệnh Redis <code>redis.sadd</code>, <code>redis.srem</code>, <code>redis.scard</code> và <code>redis.smembers</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung mã gần lời giải cho hai đoạn dễ vướng nhất (bộ chuẩn hoá Nhiệm vụ 4 &amp; sticky proxy Nhiệm vụ 6)</summary>
<pre><code class="language-javascript">// Gợi ý 3a: Nhiệm vụ 4 — chuẩn hoá payload đệ quy, giữ nguyên Buffer và cắt vòng tham chiếu
export function sanitizePayload(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'object') return value;
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return value;
  if (value instanceof Date) return value.toISOString();
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  if (value instanceof Set) return Array.from(value, (x) =&gt; sanitizePayload(x, seen));
  if (value instanceof Map) {
    const o = {};
    for (const [k, v] of value.entries()) o[String(k)] = sanitizePayload(v, seen);
    return o;
  }
  if (Array.isArray(value)) return value.map((x) =&gt; sanitizePayload(x, seen));
  const o = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) o[k] = sanitizePayload(v, seen);
  }
  return o;
}

// Gợi ý 3b: Nhiệm vụ 6 — nhánh sticky-sid-ip trong pickProxyWorker
if (sid &amp;&amp; sidToWorker.has(sid)) return sidToWorker.get(sid);
const key = String(req.headers['x-client-ip'] || req.socket?.remoteAddress || '127.0.0.1');
let hash = 0;
for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) &gt;&gt;&gt; 0;
return hash % workerCount;</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm điểm khách quan bằng cách chạy script kiểm thử và đối chiếu từng tiêu chí bên dưới:</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán gốc &amp; bảng ghi 12 dòng</td><td>1</td><td>Chạy <code>kiem-thu.mjs diagnose</code> trên khung khởi đầu (<code>0/4 PASS</code>) và điền đủ bảng 12 dòng (<code>[3a]</code>–<code>[6c]</code>: triệu chứng, tầng Q, nguyên nhân gốc) trước khi sửa mã.</td></tr>
<tr><td>Nhiệm vụ 2 — Bộ dò cây quyết định Q1–Q4 tự động</td><td>1.5</td><td><code>chan-doan-cay.mjs</code> in đúng <code>none-&gt;NONE | q1-&gt;Q1 | q2-&gt;Q2 | q3-&gt;Q3 | q4-&gt;Q4</code>, <code>5/5 dung</code>, và 0 lần tên gõ sai trong khung dây.</td></tr>
<tr><td>Nhiệm vụ 3 — Vá Q1 auth, proxy Upgrade, hố đen &amp; curl</td><td>2</td><td><code>kiem-thu.mjs 3</code> in <code>PASS</code> (<code>[3a]–[3c]</code> đều <code>ok=true</code>) và <code>chay-probe.mjs --self-check</code> trả HTTP 200 OPEN + JSON <code>/health/socket</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Vá Q2 đọc khung, chốt room &amp; chuẩn hoá payload</td><td>1.5</td><td><code>kiem-thu.mjs 4</code> in <code>PASS</code> (<code>frames=6/6</code>, <code>rejectUndefined=true</code>, <code>serverThrew=false</code>, bảo toàn <code>BigInt</code>/<code>Map</code>/<code>Set</code>/<code>Buffer</code>/<code>[Circular]</code>).</td></tr>
<tr><td>Nhiệm vụ 5 — Vá Q3 timing/StrictMode &amp; Q4 async rollback/FE</td><td>2</td><td><code>kiem-thu.mjs 5</code> in <code>PASS</code> (<code>welcome=1</code>, <code>openSockets=1</code>, <code>noticeFires=1</code>, <code>opponentRestored=true</code>, <code>rerenders=3/3</code>).</td></tr>
<tr><td>Nhiệm vụ 6 — Vá 3 lỗi cụm trên Redis chạy thật</td><td>2</td><td><code>kiem-thu.mjs 6</code> in <code>PASS</code> (<code>RedisAdapter</code> &times;3, <code>recv=3/3</code>, <code>psubscribeThread42=true</code>, <code>pollingConnect=6/6</code>, presence không nháy).</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code> (mã thoát 0) và <code>chan-doan-cay.mjs</code> khớp từng dòng bản chuẩn.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Toàn bộ lời giải chạy thật nằm ở <code>chay/io-lab-10/giai/chan-doan-cay.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-10/giai/labflow-chandoan.mjs</code> (Nhiệm vụ 3–6). Dưới đây là bảng đáp án Nhiệm vụ 1, các đoạn mã trọng tâm cùng output chạy nghiệm thu thật.</p>
<p><strong>0) Bảng đáp án hoàn chỉnh Nhiệm vụ 1 (<code>[3a]</code>–<code>[6c]</code>):</strong></p>
<table>
<thead><tr><th>Mục</th><th>Tầng Q</th><th>Nguyên nhân gốc</th></tr></thead>
<tbody>
<tr><td><code>[3a]</code></td><td>Q1</td><td>Middleware xác thực quên gọi <code>next()</code> ở nhánh token hợp lệ, không ghi log và <code>/health/socket</code> trả 404.</td></tr>
<tr><td><code>[3b]</code></td><td>Q1</td><td>Client đặt <code>transports: ['websocket', 'polling']</code> nhưng thiếu <code>tryAllTransports: true</code> nên lặp lỗi WS 400 mãi mãi.</td></tr>
<tr><td><code>[3c]</code></td><td>Q1</td><td>Ban đầu bị chặn bởi <code>[3a]</code>; tin cờ cục bộ <code>socket.connected</code> không phát hiện được hố đen TCP trước <code>ping timeout</code>.</td></tr>
<tr><td><code>[4a]</code></td><td>Q2 / Q3</td><td><code>classifyWireFrame</code> luôn trả <code>UNKNOWN</code>; listener sai hoa/thường (<code>Chat:new-message</code>) và sai namespace (<code>/</code> thay vì <code>/chat</code>).</td></tr>
<tr><td><code>[4b]</code></td><td>Q2</td><td><code>buildRoomName</code> nội suy <code>undefined</code> thành <code>thread:undefined</code> và phát mà không kiểm số thành viên trong room.</td></tr>
<tr><td><code>[4c]</code></td><td>Q2</td><td><code>BigInt</code>/vòng tham chiếu chưa chuẩn hoá làm <code>emit()</code> ném lỗi trên server; <code>Map</code>/<code>Set</code>/<code>NaN</code> biến dạng âm thầm trong JSON.</td></tr>
<tr><td><code>[5a]</code></td><td>Q3</td><td>Gắn listener sau <code>await</code> làm rơi lời chào ban đầu; cleanup StrictMode truyền hàm mũi tên mới vào <code>off()</code> và quên <code>disconnect()</code>.</td></tr>
<tr><td><code>[5b]</code></td><td>Q4</td><td>Lệnh DB bất đồng bộ không bọc <code>try/catch</code> nuốt lỗi sau <code>queue.shift()</code>, làm mất đối thủ và trả <code>ack({ ok: true })</code> giả.</td></tr>
<tr><td><code>[5c]</code></td><td>Q4</td><td><code>prevMessages.push(...)</code> sửa mảng tại chỗ làm <code>Object.is(prev, next) === true</code> khiến React bỏ qua mọi lần render lại.</td></tr>
<tr><td><code>[6a]</code></td><td>Q2 (Cụm)</td><td>Chưa gắn Redis adapter; các worker ở lại <code>Adapter</code> trong RAM nên chỉ 1/3 nhận tin và Redis Pub/Sub im bặt.</td></tr>
<tr><td><code>[6b]</code></td><td>Q1 (Cụm)</td><td><code>round-robin</code> không trạng thái đẩy các request polling kế tiếp sang worker khác, gây HTTP 400 <code>"Session ID unknown"</code>.</td></tr>
<tr><td><code>[6c]</code></td><td>Q4 (Cụm)</td><td><code>Map</code> trong RAM chỉ thấy socket của riêng worker đó nên đóng Tab A ở W0 báo nhầm offline dù Tab B còn mở ở W1.</td></tr>
</tbody>
</table>
<p><strong>1) Mã trọng tâm — <code>chay/io-lab-10/giai/chan-doan-cay.mjs</code> (Nhiệm vụ 2):</strong></p>
<pre><code class="language-javascript">// Trích lời giải chay/io-lab-10/giai/chan-doan-cay.mjs
export async function checkQ1(url, token) {
  const socket = createClient(url, {
    transports: ['websocket'],
    reconnection: false,
    timeout: 1500,
    auth: token ? { token, user: 'Nam' } : { user: 'Nam' },
  });
  const wireFrames = [];
  const attachWireSpy = () =&gt; {
    const engine = socket.io?.engine;
    if (engine) engine.on('packet', (pkt) =&gt; wireFrames.push(formatWireFrame(pkt)));
  };
  attachWireSpy();
  socket.io.on('open', attachWireSpy);

  const result = await new Promise((resolve) =&gt; {
    const t = setTimeout(() =&gt; resolve({ ok: false, error: 'timeout' }), 1500);
    socket.once('connect', () =&gt; {
      clearTimeout(t);
      resolve({ ok: true, transport: socket.io.engine.transport.name });
    });
    socket.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      resolve({ ok: false, error: err.message });
    });
  });
  return { ...result, socket, wireFrames };
}

export function mapSymptomToStartQuestion(symptomKey) {
  const table = {
    'client-not-receiving': 'Q1',
    'some-events-missing': 'Q2',
    'handler-not-firing': 'Q3',
    'handler-runs-no-effect': 'Q4',
    'cluster-1-over-n-missing': 'Q2',
  };
  return table[symptomKey] ?? 'UNKNOWN';
}</code></pre>
<p><strong>2) Mã trọng tâm — <code>chay/io-lab-10/giai/labflow-chandoan.mjs</code> (Nhiệm vụ 3–6):</strong></p>
<pre><code class="language-javascript">// Trích lời giải chay/io-lab-10/giai/labflow-chandoan.mjs
// Nhiệm vụ 3 — Q1: log auth/connect có cấu trúc + next() + tryAllTransports + kiểm ack
export function buildResilientClientOptions({ token, user = 'An', timeoutMs = 1500 }) {
  return {
    transports: ['websocket', 'polling'],
    tryAllTransports: true,
    reconnection: true,
    reconnectionDelay: 100,
    reconnectionDelayMax: 300,
    timeout: timeoutMs,
    auth: token ? { token, user } : { user },
  };
}

export async function sendWithDeliveryCheck(socket, event, payload, timeoutMs = 250) {
  if (!socket.connected) return { delivered: false, reason: 'local_disconnected' };
  try {
    const ack = await socket.timeout(timeoutMs).emitWithAck(event, payload);
    return { delivered: Boolean(ack?.ok), reason: 'acked', ack };
  } catch {
    return { delivered: false, reason: 'ack_timeout_or_blackhole' };
  }
}

// Nhiệm vụ 4 — Q2: phân loại khung dây (có tiền tố Engine.IO, gồm khung nhị phân 451-) + chốt chặn tên room
export function classifyBinaryWireFrame(rawFrame) {
  if (/^45[0-9]+-/.test(rawFrame)) {
    const dash = rawFrame.indexOf('-');
    let rest = rawFrame.slice(dash + 1);
    let namespace = '/';
    if (rest.startsWith('/')) {
      const comma = rest.indexOf(',');
      if (comma &gt; 0) { namespace = rest.slice(0, comma); rest = rest.slice(comma + 1); }
    }
    const arr = JSON.parse(rest);
    return { kind: 'SIO_BINARY_EVENT', namespace, eventName: arr[0] ?? null };
  }
  return null;
}

export function buildRoomName(prefix, id) {
  if (typeof prefix !== 'string' || prefix.trim() === '') throw new Error('Invalid room prefix');
  const badNum = typeof id === 'number' &amp;&amp; !Number.isFinite(id);
  const badStr = typeof id === 'string' &amp;&amp; id.trim() === '';
  if (id === undefined || id === null || badNum || badStr) {
    throw new Error(&#96;Invalid room id for prefix "&#36;{prefix}": &#36;{String(id)}&#96;);
  }
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

export function emitToRoomSafe(io, prefix, id, event, payload, auditLogs) {
  const room = buildRoomName(prefix, id);
  const size = io.sockets.adapter.rooms.get(room)?.size ?? 0;
  auditLogs.push({ room, event, size });
  if (size === 0) return { emitted: false, room, size };
  io.to(room).emit(event, payload);
  return { emitted: true, room, size };
}

// Nhiệm vụ 5 — Q3 &amp; Q4: gắn listener đồng bộ, dọn StrictMode, hoàn trả hàng đợi khi DB lỗi, mảng bất biến
export async function createSafeWelcomeClient(url, loadProfileAsync, onWelcome) {
  const socket = createClient(url, { transports: ['websocket'], reconnection: false, autoConnect: false });
  socket.on('lab:welcome', onWelcome);
  const connected = new Promise((res, rej) =&gt; {
    socket.once('connect', res);
    socket.once('connect_error', rej);
  });
  socket.connect();
  await Promise.all([connected, loadProfileAsync()]);
  return socket;
}

export async function handleMatchRequest({ queue, caller, persistMatch, emitToSocket, ack }) {
  const opponent = queue.shift();
  if (!opponent) {
    queue.push(caller);
    if (typeof ack === 'function') ack({ ok: true, queued: true });
    return { status: 'queued' };
  }
  try {
    const match = await persistMatch(caller, opponent);
    emitToSocket(opponent.socketId, 'lab:matched', { matchId: match.id, partner: caller.userId });
    if (typeof ack === 'function') ack({ ok: true, matchId: match.id });
    return { status: 'matched', matchId: match.id };
  } catch (err) {
    queue.unshift(opponent);
    if (typeof ack === 'function') ack({ ok: false, error: err.message });
    return { status: 'error', error: err.message };
  }
}

export function appendMessageImmutable(prevMessages, newMessage) {
  return [...prevMessages, newMessage];
}

// Nhiệm vụ 6 — Cụm: Redis adapter + sticky-sid-ip + presence Redis SADD/SREM/SCARD
export async function attachClusterAdapter(io, redisPort) {
  const pubClient = new Redis({ host: '127.0.0.1', port: redisPort, lazyConnect: true });
  const subClient = pubClient.duplicate();
  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient, subClient));
  return async () =&gt; { await Promise.allSettled([pubClient.quit(), subClient.quit()]); };
}

export function createClusterPresence({ redis }) {
  const keyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;
  return {
    async onConnect(userId, socketId) {
      const key = keyOf(userId);
      await redis.sadd(key, socketId);
      const count = await redis.scard(key);
      return { status: 'online', count, shouldEmitOnline: count === 1 };
    },
    async onDisconnect(userId, socketId) {
      const key = keyOf(userId);
      await redis.srem(key, socketId);
      const count = await redis.scard(key);
      return { status: count &gt; 0 ? 'online' : 'offline', count, shouldEmitOffline: count === 0 };
    },
    async getSocketCount(userId) { return await redis.scard(keyOf(userId)); },
    async getMembers(userId) { return await redis.smembers(keyOf(userId)); },
  };
}</code></pre>
<p><strong>3) Output nghiệm thu đầy đủ (<code>node chay/io-lab-10/giai/kiem-thu.mjs all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB 10 (TASKS 3-6) ===

--- Task 3 (Bai 10.2 — Q1: Auth, Proxy Upgrade &amp; Blackhole Trap): PASS ---
  [3a] Auth &amp; server log: frame44=4/4 | authMatch=4/4 | validConnect=true | logs(rej=4,ok=1) | health=true | ok=true
  [3b] Proxy strip Upgrade: tryAllTransports=true | connected=true | transport=polling | firstErr=none | ok=true
  [3c] Blackhole trap: flagWhileDead=true | srvReceived=0 | deliveryCheck=false(ack_timeout_or_blackhole) | disconnect=ping timeout | ok=true

--- Task 4 (Bai 10.3 — Q2: Wire Frames, Room Guard &amp; Serialization): PASS ---
  [4a] Wire parser &amp; Scenario A: frames=6/6 | wireHasFrame=true | received=1 | ok=true
  [4b] Scenario B room guard: rejectUndefined=true | thread42(emit=true,size=1) | thread999(emit=false,size=0) | ok=true
  [4c] Scenario C payload: serverThrew=false | tagsLen=2 | metaRoom=42 | big=9007199254740993 | circular=[Circular] | ok=true

--- Task 5 (Bai 10.4 — Q3 &amp; Q4: Timing, StrictMode, Async Rollback &amp; FE State): PASS ---
  [5a] Q3 timing &amp; StrictMode: welcome=1 | openSockets=1 | noticeFires=1 | ok=true
  [5b] Q4 async rollback: opponentRestored=true | ackOk=false | falseEmit=0 | ok=true
  [5c] Q4 FE immutable state: rerenders=3/3 | finalLen=4 | initialUntouched=true | ok=true

--- Task 6 (Bai 10.5 — Cluster Bugs: Adapter, Sticky Polling &amp; Redis Presence): PASS ---
  [6a] Bug 1 (1/N &amp; PSUBSCRIBE): health=RedisAdapter,RedisAdapter,RedisAdapter | recv=3/3 | psubscribeThread42=true | ok=true
  [6b] Bug 2 (Sticky polling): mode=sticky-sid-ip | pollingConnect=6/6 | sawHttp400UnknownSid=false | rrPostProof=200,400,200,400 | ok=true
  [6c] Bug 3 (Presence flap): closeTabA(status=online,count=1) | closeTabB(status=offline,count=0) | redisLeft=0 | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Vì sao mỗi quyết định lại quan trọng:</strong> Bật <code>tryAllTransports: true</code> giữ nguyên tốc độ mở thẳng WebSocket ở mạng khoẻ nhưng mở đường lùi polling cho người dùng sau proxy doanh nghiệp/trường học. Kiểm kích thước room trước emit và từ chối ID <code>undefined</code> biến những cú mất tin im lặng ở Q2 thành lỗi rõ ràng ngay lúc phát. Bọc handler <code>async</code> trong <code>try/catch</code> kèm hoàn trả hàng đợi bảo đảm lỗi DB nhất thời không bao giờ làm hỏng ghép cặp hay đánh sập tiến trình. Và kết hợp <code>/health/socket</code>, Redis <code>PSUBSCRIBE</code>, định tuyến sticky cùng Redis <code>SADD</code>/<code>SCARD</code> xoá sạch cả ba điểm mù của môi trường cụm trước khi lên production.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Thử thách 1 — Cảnh báo worker bị cô lập thành "hòn đảo" (commit <code>82084b1e2</code>):</strong> Mở rộng Nhiệm vụ 6 sao cho Worker 2 khởi động khi Redis tạm chưa sẵn sàng (ở lại <code>Adapter</code> trong RAM thay vì crash), rồi viết script giám sát quét <code>/health/socket</code> của cả ba worker và phát cảnh báo ngay khi có worker nào báo <code>adapter !== "RedisAdapter"</code> trong cụm nhiều worker. <em>Đạt khi:</em> script chỉ đích danh cổng worker bị cô lập và thoát mã khác 0 cho tới khi cả 3 worker đều báo <code>RedisAdapter</code>.</li>
<li><strong>Thử thách 2 — Tự đo <code>hash-cookie-io</code> so với <code>sticky-sid-ip</code> bằng client polling biết gửi cookie:</strong> Tự bật hai worker Socket.IO v4 polling độc lập có đặt rõ <code>cookie: true</code> trên server (Socket.IO v4 mặc định tắt cookie <code>io</code>, nên thiếu <code>cookie: true</code> thì server không bao giờ gửi <code>Set-Cookie: io=&lt;sid&gt;</code>), dựng một HTTP proxy nhỏ đứng trước hai worker đó, và tự thêm chế độ định tuyến <code>hash-cookie-io</code> vào proxy (chia luân phiên khi request #1 chưa có header <code>Cookie: io=...</code>, rồi băm giá trị cookie <code>io</code> từ request #2 trở đi). Cho 10 client polling có bộ lưu cookie (cookie jar) chạy qua cả hai chế độ để chứng minh rằng dù server đã bật <code>cookie: true</code> và client gửi lại <code>Cookie: io=&lt;sid&gt;</code> ở request #2, phần lớn client vẫn dính HTTP 400 (Bài 10.5 đo thật với <code>cookie: true</code> cũng chỉ nối được khoảng 2/20, còn không bật thì 7/20) vì request #1 chưa có cookie nên thường rơi vào worker khác với kết quả băm cookie ở request #2. <em>Đạt khi:</em> script in tỷ lệ kết nối thấp hơn hẳn 10/10 kèm lỗi HTTP 400 ở <code>hash-cookie-io</code> so với 10/10 và 0 lỗi HTTP 400 ở <code>sticky-sid-ip</code>.</li>
<li><strong>Thử thách 3 — Viết lớp bọc <code>safeOn</code> chống mọi silent Promise rejection:</strong> Xây hàm <code>safeOn(socket, event, asyncHandler)</code> tự động bọc mọi handler trong <code>try/catch</code>, ghi log JSON có cấu trúc gồm <code>{ event, socketId, err }</code>, và nếu tham số cuối là hàm ack thì tự trả <code>{ ok: false, error: 'INTERNAL_ERROR' }</code> để không một handler nào làm nổ <code>unhandledRejection</code>. <em>Đạt khi:</em> handler ném lỗi đồng bộ hay bất đồng bộ đều trả <code>{ ok: false }</code> về <code>emitWithAck</code> mà không kích hoạt <code>process.on('unhandledRejection')</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Bài lab này ứng với việc gì khi đi làm (OJT FPT Software / trực sản xuất backend):</strong> Khi tính năng chat, bảng theo dõi hay thông báo realtime trên production trục trặc, người mới hay rải log khắp nơi, deploy lại ba bốn lần rồi mất cả tiếng. Kỹ sư có kinh nghiệm chạy đúng cây Q1–Q4 trong năm phút: tab DevTools WS Messages + <code>curl</code> bắt tay + <code>/health/socket</code> + <code>redis-cli PSUBSCRIBE</code>. Khả năng bình tĩnh tách biệt từng tầng client, proxy, handler, DB và cụm là điểm cộng rất lớn khi phỏng vấn vị trí backend Node.js.</p>
<ul>
<li><strong>Câu phỏng vấn 1: "Người dùng báo tin nhắn chat trên app Socket.IO không hiện. Bạn sẽ gỡ lỗi theo trình tự nào?"</strong><br /><em>Trả lời mẫu:</em> Em đi theo cây 4 câu Q1–Q4 và dừng ở câu đỏ đầu tiên: Q1 xác nhận kết nối (tab DevTools WS mã 101, tên transport, handler <code>connect_error</code> bắt khung từ chối <code>44</code>, log server); Q2 xem tab Messages tìm khung <code>42["event",...]</code> (có khung = lỗi phía nhận do hoa/thường, namespace hoặc listener; không có khung = lỗi phía phát do room rỗng, <code>:undefined</code> hoặc Redis adapter); Q3 xác nhận handler có chạy và kiểm lỗi đăng ký muộn hay StrictMode rò socket; Q4 kiểm tác dụng phụ thật (ghi DB có <code>try/catch</code> trước ack, room và cập nhật state bất biến trên giao diện).</li>
<li><strong>Câu phỏng vấn 2: "Vừa scale backend Socket.IO từ 1 lên 4 pod thì ~75% người dùng mất tin broadcast, còn người dùng polling thỉnh thoảng dính HTTP 400. Chuyện gì xảy ra?"</strong><br /><em>Trả lời mẫu:</em> Đây là hai lỗi cụm tách biệt. Mất ~3/4 broadcast chứng tỏ <code>@socket.io/redis-adapter</code> chưa được gắn (hoặc bị rớt lúc khởi động ở một số pod) — em kiểm bằng <code>/health/socket</code> trên từng worker (<code>Adapter</code> vs <code>RedisAdapter</code>) và chạy <code>redis-cli PSUBSCRIBE 'socket.io#*'</code>. Còn HTTP 400 ngắt quãng (<code>"Session ID unknown"</code>) trên polling là do thiếu sticky session ở bộ cân bằng tải — cách sửa là bật <code>ip_hash</code> hoặc sticky theo <code>sid</code> (tránh <code>hash &#36;cookie_io</code> vì request bắt tay đầu tiên chưa có cookie).</li>
<li><strong>Câu phỏng vấn 3: "Vì sao không nên dựa vào <code>socket.connected</code> để hiện trạng thái 'Đang online' hay tin rằng <code>emit()</code> đã gửi thành công?"</strong><br /><em>Trả lời mẫu:</em> <code>socket.connected</code> chỉ là trạng thái cục bộ phía client. Khi rớt mạng im lặng (đóng nắp laptop, vào hầm), TCP không gửi gói đóng kết nối nên cờ này vẫn là <code>true</code> suốt <code>pingInterval + pingTimeout</code> (hàng chục giây) trong khi mọi tin emit đều biến mất. Muốn chắc chắn tin tới server phải dùng <code>emitWithAck</code> có timeout, còn trạng thái online chuẩn phải do server giữ tập trung trên Redis (<code>SADD</code>/<code>SREM</code>/<code>SCARD</code>).</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Q1–Q4 decision tree (Cây quyết định Q1–Q4)</span><span class="v">Bốn trạm kiểm tra có thứ tự (kết nối &rarr; trên dây &rarr; handler chạy &rarr; tác dụng phụ) giúp khoanh lỗi realtime thay vì rải log mù.</span></div>
<div class="kv"><span class="k">Frame 44 (Khung từ chối 44)</span><span class="v">Gói <code>CONNECT_ERROR</code> của Socket.IO gửi qua kết nối WebSocket 101 đã mở khi middleware từ chối bằng <code>next(new Error(...))</code>.</span></div>
<div class="kv"><span class="k">tryAllTransports (Thử mọi transport)</span><span class="v">Tuỳ chọn client Engine.IO 6.6 cho phép client mở WebSocket trước vẫn lùi về polling khi proxy gỡ header <code>Upgrade</code>.</span></div>
<div class="kv"><span class="k">TCP blackhole (Hố đen mạng TCP)</span><span class="v">Tình trạng mạng đứt im lặng không truyền byte và không đóng kết nối, làm <code>socket.connected</code> giữ <code>true</code> tới khi hết giờ ping.</span></div>
<div class="kv"><span class="k">Silent Promise rejection (Promise lỗi thầm lặng)</span><span class="v">Lệnh <code>await</code> không bọc <code>try/catch</code> trong handler <code>async</code> khiến lỗi bị nuốt hoặc làm crash tiến trình Node mà không trả ack.</span></div>
<div class="kv"><span class="k">PSUBSCRIBE 'socket.io#*' (Nghe kênh pub/sub adapter)</span><span class="v">Lệnh Redis theo dõi toàn bộ kênh của Socket.IO adapter để chứng minh worker có đang phát tin xuyên cụm hay không.</span></div>
<div class="kv"><span class="k">/health/socket (Điểm kiểm sức khoẻ socket)</span><span class="v">Endpoint nội bộ trên từng worker báo <code>adapter.constructor.name</code> (<code>RedisAdapter</code> hay <code>Adapter</code>), số socket và số room.</span></div>
<div class="kv"><span class="k">Sticky session (Phiên dính worker)</span><span class="v">Luật cân bằng tải (như <code>ip_hash</code>) đưa mọi request polling của cùng client về một worker để tránh HTTP 400 <code>"Session ID unknown"</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn đi theo cây Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4 và dừng ở câu đỏ đầu tiên; không gỡ Q2–Q4 khi Q1 còn hỏng, và bỏ qua Q1 nếu đã thấy khung <code>42[...]</code> trên dây.</li>
<li>Ở Q1: kiểm bắt tay bằng <code>curl</code>, bắt khung <code>44</code> qua <code>connect_error</code>, ghi log auth/connect trên server, bật <code>tryAllTransports: true</code> cho client mở WebSocket trước, và dùng <code>emitWithAck</code> thay vì tin cờ <code>socket.connected</code>.</li>
<li>Ở Q2: đọc khung dây có tiền tố Engine.IO (<code>42</code>, <code>42/nsp,</code>, <code>451-</code>; phân biệt rõ với gói tầng parser Socket.IO không tiền tố <code>2</code>/<code>51-</code>) để tách lỗi phía nhận với phía phát, cấm ID <code>undefined</code> qua một hàm dựng room duy nhất, log kích thước room trước emit và chuẩn hoá các kiểu payload dễ gây lỗi.</li>
<li>Ở Q3–Q4: gắn listener đồng bộ trước <code>await</code>, dọn sạch React StrictMode bằng đúng tham chiếu hàm cộng <code>disconnect()</code>, bọc mọi handler <code>async</code> trong <code>try/catch</code> có hoàn trả trạng thái, và cập nhật mảng frontend bất biến.</li>
<li>Với cụm nhiều worker: luôn chạy thử tối thiểu 2 worker + Redis ngay trên máy cá nhân, kết hợp <code>/health/socket</code>, <code>PSUBSCRIBE 'socket.io#*'</code>, sticky theo <code>ip_hash</code>/<code>sid</code> và presence bằng Redis <code>SADD</code>/<code>SREM</code>/<code>SCARD</code>.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tham chiếu chính thức về gói Engine.IO, chuyển đổi transport, xử lý sự cố kết nối và adapter cho cụm.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Tài liệu chuẩn cho middleware <code>io.use()</code>, bản đồ <code>io.sockets.adapter.rooms</code>, namespace <code>io.of()</code> và cơ chế emit/ack.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Các tuỳ chọn phía client gồm <code>transports</code>, <code>tryAllTransports</code>, <code>autoConnect</code>, <code>connect_error</code> và <code>emitWithAck</code>.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — The WebSocket API</span><span class="lc-sub">Nền tảng giao thức RFC 6455, bắt tay nâng cấp HTTP 101 và vòng đời kết nối nằm bên dưới Socket.IO.</span></span>
</a>
</div>
`,
};
