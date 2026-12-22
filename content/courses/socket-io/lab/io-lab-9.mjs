/**
 * socket-io — 🧪 Lab 9 — Raw WS Device Gateway, Backoff+Jitter & Socket.IO Bridge (LabFlow) / 🧪 Lab 9 — Cổng thiết bị Raw WS, Backoff+Jitter & Cầu Socket.IO (LabFlow)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-9.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-9/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 9 — Raw WS Device Gateway, Backoff+Jitter & Socket.IO Bridge (LabFlow)|||🧪 Lab 9 — Cổng thiết bị Raw WS, Backoff+Jitter & Cầu Socket.IO (LabFlow)",
  slug: "io-lab-9",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay đo byte/khung trên proxy TCP giữa raw WebSocket và Socket.IO 4.8.3 (telemetry JSON, 1 giây PCM 32 KB, bẫy EIO=3 và client EIO=4 viết tay), rồi chẩn đoán và vá 4 nhóm sự cố Chương 9 cho LabFlow IoT Device Gateway: xác thực SHA-256 hằng thời gian + dual heartbeat + phát hiện bo flapping, reconnect thủ công exponential backoff ±20% jitter + luật stable-reset, đóng gói telemetry nhị phân 18 byte + chốt chống khung hỏng/tràn bộ nhớ, và cầu nối hai chiều sang Socket.IO chặn rò phòng, khử lệnh PENDING giao trùng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Hands-on Lab · Raw WebSocket Device Gateway, Jitter Backoff, Binary Framing &amp; Socket.IO Bridge</span>
<h2>Building and debugging LabFlow IoT Device Gateway: raw ws, backoff+jitter, 18-byte binary framing, and Socket.IO bridge</h2>
<p class="lead">After shipping collaborative Live Notes in Sprint 8, LabFlow enters <strong>Sprint 9: LabFlow IoT Device Gateway</strong> to monitor ESP32 temperature, humidity, and voice-assistant boards across the FPTU hardware lab. Right before demo day, one protocol debate and four production-grade bug groups surface together: a teammate wants to rip Socket.IO out of the browser to "save 15 KB gzip" while another claims Socket.IO bloats JSON telemetry by 60%; anyone can spoof a board by passing <code>?deviceId=1</code> with zero secret check while frozen boards stay <code>ONLINE</code> forever; firmware retries on a fixed interval without exponential backoff or jitter and resets its counter on instant drops (setting up a reconnect storm); telemetry frames stay bloated JSON while a single malformed frame kills the link and oversized/audio frames have no memory cap; and the Socket.IO dashboard bridge leaks another student's board telemetry, lets strangers send commands, and delivers queued <code>PENDING</code> commands <strong>twice</strong> on reconnect. In this lab, you measure real wire bytes and frame counts through a local TCP proxy, reproduce the <code>EIO=3</code> trap and hand-write an <code>EIO=4</code> Socket.IO client over raw <code>ws</code>, and fix all four Sprint 9 incident groups in pure Node.js using <code>ws</code> 8.21.2 and <code>socket.io</code> 4.8.3 — no hardware board, browser, Redis, or Docker required for the core lab.</p>

<h3>🎬 Scenario</h3>
<p>Continuing our shared course project from <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> through <a href="/courses/socket-io/learn?lessonSlug=io-lab-8">Lab 8</a>, your team builds <strong>LabFlow IoT Device Gateway (Sprint 9)</strong>. LabFlow's backend already runs Socket.IO on <code>/socket.io/</code> for browser Live Consoles and now mounts a raw WebSocket endpoint <code>/device-ws</code> for ESP32 sensor boards (sharing the exact same HTTP server via <code>noServer: true</code>, as you practiced in Lab 8). Your tech lead hands you five urgent tickets before the hardware lab rollout:</p>
<ul>
<li><strong>Ticket 1 (Wire proof before choosing raw WS — Lessons 9.1, 9.3, 9.5):</strong> Two teammates are arguing in Slack. One claims "Socket.IO adds 60% overhead to every JSON telemetry message"; another insists "we should drop Socket.IO on the web dashboard too to save ~15 KB gzip". Before touching the gateway, run a live TCP byte-counting proxy measuring raw <code>ws</code> vs. <code>socket.io</code> 4.8.3 on 10 JSON telemetry frames and 1 second of 16 kHz PCM audio (16 &times; 2 KB chunks), measure JSON vs. an 18-byte custom binary struct, measure the real <code>socket.io.min.js</code> bundle, reproduce the <code>EIO=3</code> trap, and speak <code>EIO=4</code> by hand over raw <code>ws</code>.</li>
<li><strong>Ticket 2 (Device auth, single-socket invariant, dual heartbeat &amp; visibility — Lessons 9.1 &amp; 9.2):</strong> The starter gateway trusts <code>?deviceId=1</code> with no header secret check, leaves stale sockets alive when a board reconnects, has no heartbeat to cut frozen boards, and records zero reconnect-gap visibility to flag flapping boards.</li>
<li><strong>Ticket 3 (Manual reconnect backoff, jitter &amp; stable-reset — Lesson 9.2):</strong> The simulated ESP32 client retries at a fixed constant interval with zero jitter (all 20 rebooting boards slam the server in the same 50 ms slot) and resets <code>attempt = 0</code> immediately on TCP <code>open</code> even when a flaky server kicks it 15 ms later.</li>
<li><strong>Ticket 4 (18-byte binary telemetry &amp; gateway guardrails — Lesson 9.3):</strong> High-frequency telemetry still ships verbose JSON text; a single malformed text frame causes <code>ws.close(1002)</code> instead of being ignored; and missing <code>maxPayload</code> / <code>maxAudioBytes</code> caps leave the server exposed to memory exhaustion.</li>
<li><strong>Ticket 5 (Two-way bridge auth, atomic command flush &amp; transport audit — Lessons 9.4 &amp; 9.5):</strong> Unauthorized dashboards sniff other students' boards and send commands; queued <code>PENDING</code> commands get delivered <strong>twice</strong> on reconnect (<code>#501x2 #502x2 #503x2</code>) because both <code>connection</code> and <code>hello</code> run a non-atomic check-then-update; and the platform recommendation helper gives bad advice for browsers and 5-minute water meters.</li>
</ul>
<p><strong>How the 5 tickets map to Tasks 1–6:</strong> Ticket 1 is a hands-on wire measurement exercise completed in <strong>Task 2</strong> (<code>do-giao-thuc.mjs</code>), so it is not checked by <code>kiem-thu.mjs diagnose</code>. Tickets 2–5 map 1-to-1 to the <strong>4 incident test groups</strong> that <code>diagnose</code> checks in Task 1 and that you fix in <strong>Tasks 3–6</strong> (which is why Task 1 reports <code>0/4 PASS</code> and labels the four failing groups <code>Task 3</code>–<code>Task 6</code>).</p>

<div class="note-ct"><strong>Real cuongthai.com architecture mirrored in this lab:</strong> Every bug and measurement in this lab comes straight from <strong>cuongthai.com</strong>'s real 1,113-line <code>src/socket/device.gateway.ts</code> (668 code + 356 comments + 89 blank; 391 lines for audio/TTS streaming, only 12 lines for the <code>emitToConsole</code> bridge, and ~90 lines / ~8% protocol plumbing) and its ESP32 firmware <code>firmware/mini-me-robot/src/main.cpp</code> (Lessons 9.1–9.5). Specifically: authenticating 24-byte random device secrets with <strong>SHA-256 + <code>crypto.timingSafeEqual</code></strong> instead of <code>bcrypt</code> (whose 75 ms CPU cost stalled the event loop 17.7 s during a 300-board reconnect storm in Lesson 9.2); dual heartbeat (both JSON <code>{"t":"ping"}</code> and WebSocket native <code>ping</code> frame); ignoring malformed JSON without killing the link (<code>device.gateway.ts:774</code>); <code>maxPayload</code> closing with RFC 6455 code <code>1009</code> and audio cap emitting <code>{"t":"error","scope":"audio","msg":"turn too long, buffer reset"}</code>; the real duplicate-command flush race (<code>device.gateway.ts:613-621,1072</code> + <code>main.cpp:862</code>); and the real <code>Links2004/arduinoWebSockets</code> default <code>/socket.io/?EIO=3</code> trap (Lesson 9.5). Because learners run this lab on a laptop without a physical ESP32 board, Node.js <code>ws</code> clients simulate boards (using <code>autoPong: false</code> to simulate a frozen MCU cleanly across macOS, Windows, and Linux).</div>

<p><strong>Everyday mental model:</strong> Think of the <strong>Raw WS &harr; Socket.IO Bridge</strong> like an airport interpreter desk: ESP32 boards speak ultra-simple walkie-talkie frames on one side (RFC 6455 raw WebSocket), browser dashboards hold full conference calls with rooms and acks on the other side (Socket.IO), and only the 12-line bridge translates between them — so you can upgrade the board's encoding from JSON to 18-byte binary without changing a single line of browser code. Think of <strong>Exponential Backoff + Jitter</strong> like evacuating a stadium after a power cut: if 1,000 people all run for the same exit door at the exact same second (constant retry), everyone jams at the doorway (reconnect storm); adding random jitter spreads arrivals smoothly across the corridor so everyone gets through. Think of <strong>Dual Heartbeat</strong> like checking if a teammate in a noisy lab is still awake by both calling their name (JSON <code>{"t":"ping"}</code>) and tapping their shoulder (WS native <code>ping</code>) — if a middlebox strips one signal, the other still gets through. Finally, think of <strong>Atomic <code>PENDING</code> Command Claim</strong> like tearing a numbered ticket off a hook instead of two clerks reading the same clipboard before either crosses the order off.</p>

<p><strong>Security &amp; attacker angle:</strong> IoT device gateways attract four severe attacks. First, <strong>device spoofing</strong>: if <code>/device-ws</code> trusts a query parameter like <code>?deviceId=1</code> without verifying a secret header with constant-time comparison, anyone who guesses an integer ID can inject fake sensor alarms into a student's dashboard. Second, <strong>CPU-starvation DoS via reconnect storm</strong>: hashing high-entropy random device secrets with slow password hashes (<code>bcrypt</code>) lets a modest wave of reconnects freeze the Node.js event loop and take down Socket.IO chat and REST APIs for all users — high-entropy 24-byte random keys should use SHA-256 + <code>timingSafeEqual</code>. Third, <strong>cross-tenant bridge snooping &amp; unauthorized actuation</strong>: forgetting ownership checks on <code>maker:device:join</code> or <code>maker:device:command</code> lets a stranger spy on lab telemetry or remotely reboot another team's hardware. Fourth, <strong>memory-exhaustion frames</strong>: without <code>maxPayload</code> and a per-turn audio buffer cap, one rogue board can stream megabytes of binary garbage until a 6 GB VPS crashes with OOM.</p>

<p><strong>Chapter 9 lessons practiced in this lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">9.1 Why device.gateway.ts is 1,113 lines</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-2-reconnect">9.2 Manual reconnect logic</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-3-framing">9.3 Message framing: JSON is not free</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-4-bridge">9.4 Bridge to socket.io: dashboard tier</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">9.5 When socket.io is enough anyway</a>. <em>Related lessons:</em> <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">1.3 Reconnect</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">2.5 Binary payloads</a>, <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1 Rooms</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2 Adapter API across workers</a>, <a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1 Multiple WebSocket servers</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 Event loop blocking</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 Buffer</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-1-mat-khau-va-bam">Node.js 8.1 Password hashing vs. random keys</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-1-websocket-co-ban">Node.js 11.1 WebSocket basics</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-2-ws-vs-socketio-rooms">Node.js 11.2 ws vs. Socket.IO</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 Retry, backoff &amp; idempotency</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 WebSocket frames &amp; heartbeat</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 Choosing Pub/Sub, Streams or a broker</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 Structured JSON logs</a>. (Systematic realtime bug triage using a decision tree will be covered next in <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Chapter 10 — Lesson 10.1</a>.) <strong>Estimated time:</strong> 75–105 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 4 Sprint 9 bugs</span><span class="lz-d">Run <code>kiem-thu.mjs diagnose</code> on the broken starter, observe <code>0/4 PASS</code>, and map every failure to Lessons 9.1–9.5.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure protocols on wire</span><span class="lz-d">Finish <code>do-giao-thuc.mjs</code> (ports <code>19195–19198</code>): TCP proxy bytes, PCM frame counts, 18 B binary, <code>EIO=3</code> trap, and hand-written <code>EIO=4</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Auth, heartbeat &amp; visibility</span><span class="lz-d">Verify SHA-256 secrets with <code>timingSafeEqual</code>, kick stale sockets (<code>4001</code>), add dual heartbeat, and flag flapping boards.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Manual backoff + jitter</span><span class="lz-d">Implement exponential backoff (1 s &rarr; 30 s) &plusmn;20% jitter, disperse a 20-board storm, and enforce the <code>stableResetMs</code> rule.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">18 B framing &amp; guardrails</span><span class="lz-d">Encode/decode 18-byte binary telemetry, ignore malformed JSON safely, cap audio turns, and enforce <code>maxPayload</code> (<code>1009</code>).</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Bridge auth, flush &amp; audit</span><span class="lz-d">Lock down two-way Socket.IO bridge permissions, fix duplicate <code>PENDING</code> command flush (<code>#501x1</code>), and audit 5 target platforms.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 — Device Tier (ESP32 / Raw WS Client)</span><span class="lz-v">Speaks RFC 6455 raw WebSocket to <code>/device-ws</code> with <code>X-Device-Key</code> + <code>X-Device-Secret</code> headers, manual exponential backoff + &plusmn;20% jitter, <code>stableResetMs</code>, JSON or 18-byte binary telemetry, 2 KB binary PCM chunks, and <code>seenCommandIds</code> dedupe.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 — Device Gateway (<code>device-gateway.mjs</code>)</span><span class="lz-v">Shares one HTTP server with Socket.IO via <code>noServer: true</code>; validates SHA-256 secrets in constant time; enforces 1-board-1-socket (<code>4001</code>), dual heartbeat, flapping visibility, malformed-JSON ignore, <code>maxPayload</code> (<code>1009</code>), audio cap, and atomic <code>claimPendingCommands</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 — Bridge &amp; Dashboard Tier (Socket.IO 4.8.3)</span><span class="lz-v">Relays device status, JSON/binary telemetry, and command updates via <code>io.to(&#96;maker:device:&#36;{id}&#96;).emit(...)</code>; checks <code>canAccessDevice</code> on join and <code>canControlDevice</code> on commands so browsers keep full Socket.IO ergonomics with loose coupling.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to:</p>
<ul>
<li>Prove with live TCP proxy measurements when raw WebSocket beats Socket.IO (1-frame vs. 2-frame binary audio streaming and MCU footprint, NOT JSON telemetry size) and demonstrate the <code>EIO=3</code> compatibility trap plus a hand-written <code>EIO=4</code> client.</li>
<li>Secure a raw WebSocket device gateway with upgrade-time SHA-256 + <code>crypto.timingSafeEqual</code> authentication, single-socket replacement (<code>4001</code>), dual WS/JSON heartbeat, and server-side reconnect-gap flapping detection.</li>
<li>Implement production-grade manual reconnect logic with exponential backoff, max cap, &plusmn;20% jitter to break synchronized reconnect storms, and stable-connection backoff reset.</li>
<li>Encode and decode a compact 18-byte Little-Endian binary telemetry frame (4.83&times; smaller than JSON) while protecting the gateway with malformed-JSON ignore, <code>maxPayload</code> (<code>1009</code>), and per-turn audio buffer caps.</li>
<li>Build a loose-coupled bidirectional raw-WS &harr; Socket.IO bridge with two-way authorization, atomic <code>PENDING</code> command flushing (zero duplicate executions), and sound transport selection across Web, Node/RPi, Mobile, ESP32, and low-frequency sensors.</li>
</ul>
<div class="callout ok"><p><strong>Done when (entire lab):</strong></p>
<ul>
<li>Task 1: running <code>node chay/io-lab-9/khoi-dau/kiem-thu.mjs diagnose</code> on the untouched starter prints <code>0/4 nhiem vu PASS</code>, and you map every failure to its root cause before editing.</li>
<li>Task 2: running your completed <code>chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code> matches every line of <code>chay/io-lab-9/giai/task2-do-giao-thuc.txt</code> except the <code>bundle 4.8.3 ... gzip=</code> line — verify with <code>diff -u &lt;(node chay/io-lab-9/khoi-dau/do-giao-thuc.mjs | grep -v 'gzip=') &lt;(grep -v 'gzip=' chay/io-lab-9/giai/task2-do-giao-thuc.txt)</code> exiting <code>0</code> on macOS/Linux/WSL (or filter <code>gzip=</code> with <code>findstr /v "gzip="</code> before <code>fc</code> on Windows), and confirm <code>socket.io.min.js=46822B</code> matches exactly (a few-byte variance on <code>gzip=</code> across OS zlib builds is expected and is <strong>not</strong> a failure).</li>
<li>Tasks 3–6: running <code>node chay/io-lab-9/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>, and your manual <code>curl -i</code> proof in Task 3 returns <code>401</code> on spoof/bad secret vs. <code>101</code> on valid device headers.</li>
<li>All core lab scripts (Tasks 1–6) use only local ports <code>19191–19198</code> (inside <code>19150–19199</code>), need no browser, Redis, or Docker (only optional Extra Challenge #1 uses Redis), and exit cleanly leaving zero background processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>System requirements:</strong> <strong>Node.js 22+</strong> (pure Node — no browser, Redis, or Docker required for Tasks 1–6; only optional Extra Challenge #1 needs Redis). All expected outputs below were captured live on the authoring machine (macOS arm64, Node v26.8.1, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3) — every byte count, frame count, close code, and status check below is deterministic and reproducible on your machine (only <code>zlib.gzipSync</code> on <code>socket.io.min.js</code> in Task 2 may vary by a few bytes across OS zlib versions, so Task 2 compares all other lines strictly and excludes <code>gzip=</code>).</p>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-9/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-9 starter kit (4 starter files)
mkdir -p lab-io-9 &amp;&amp; cd lab-io-9
mkdir -p chay/io-lab-9/khoi-dau

cat &gt; chay/io-lab-9/khoi-dau/chay-gateway.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/chay-gateway.mjs (ban giong het trong giai/)
// Chay gateway tach roi tren cong 19191 de tu kiem thu bang curl -i / client ws ngoai harness kiem-thu.mjs
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { sha256Hex, createCommandStore, createDeviceGateway } from './device-gateway.mjs';

const PORT = Number(process.env.PORT) || 19191;
const SECRET_1 = 'sec_labflow_esp32_board1_24bytes';
const SECRET_2 = 'sec_labflow_esp32_board2_24bytes';
const DEVICES = [
  { deviceId: 1, deviceKey: 'mk_lab_1', secretHash: sha256Hex(SECRET_1), ownerUserId: 1 },
  { deviceId: 2, deviceKey: 'mk_lab_2', secretHash: sha256Hex(SECRET_2), ownerUserId: 2 },
];

const httpServer = http.createServer((_req, res) =&gt; {
  res.writeHead(404);
  res.end();
});
const io = new SocketIOServer(httpServer, {
  destroyUpgrade: false,
  transports: ['websocket', 'polling'],
});
const gateway = createDeviceGateway({
  httpServer,
  io,
  devices: DEVICES,
  commandStore: createCommandStore({ dbDelayMs: 0 }),
  heartbeatMs: 30_000,
  canAccessDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
  canControlDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
});

httpServer.listen(PORT, '127.0.0.1', () =&gt; {
  console.log(&#96;LabFlow Device Gateway listening on ws://127.0.0.1:&#36;{PORT}/device-ws (Ctrl+C to stop)&#96;);
});

async function shutdown() {
  await gateway.close();
  await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  await new Promise((resolve) =&gt; httpServer.close(() =&gt; resolve()));
  process.exit(0);
}

process.on('SIGINT', () =&gt; { void shutdown(); });
process.on('SIGTERM', () =&gt; { void shutdown(); });
EOF

cat &gt; chay/io-lab-9/khoi-dau/device-gateway.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/device-gateway.mjs
// Ma khoi dau HONG cho Sprint 9: LabFlow IoT Device Gateway (chua 4 nhom loi Chuong 9).
// Nhiem vu 1: chay kiem-thu.mjs diagnose de quan sat 0/4 PASS truoc khi sua.
// Nhiem vu 3-6: sua lan luot tung TODO trong tep nay (KHONG sua kiem-thu.mjs).
import crypto from 'node:crypto';
import WebSocket, { WebSocketServer } from 'ws';

export const BIN_MAGIC_TELEMETRY = 0x01;
export const BIN_MAGIC_AUDIO = 0x02;
export const BIN_TELEMETRY_VERSION = 1;
export const BIN_TELEMETRY_BYTES = 18;

export function sha256Hex(raw) {
  return crypto.createHash('sha256').update(String(raw), 'utf8').digest('hex');
}

export function createCommandStore({ dbDelayMs = 15, initialCommands = [] } = {}) {
  let nextId = 600;
  const commands = initialCommands.map((c) =&gt; ({ ...c }));

  function enqueue(deviceId, type, payload = {}, status = 'PENDING') {
    const cmd = { id: nextId++, deviceId, type, payload, status };
    commands.push(cmd);
    return { ...cmd };
  }

  async function findPendingAsync(deviceId) {
    if (dbDelayMs &gt; 0) await new Promise((r) =&gt; setTimeout(r, dbDelayMs));
    return commands.filter((c) =&gt; c.deviceId === deviceId &amp;&amp; c.status === 'PENDING').map((c) =&gt; ({ ...c }));
  }

  async function markSentAsync(id) {
    if (dbDelayMs &gt; 0) await new Promise((r) =&gt; setTimeout(r, dbDelayMs));
    const found = commands.find((c) =&gt; c.id === id);
    if (found) found.status = 'SENT';
  }

  async function claimPendingCommands(deviceId) {
    const claimed = [];
    for (const c of commands) {
      if (c.deviceId === deviceId &amp;&amp; c.status === 'PENDING') {
        c.status = 'SENT';
        claimed.push({ ...c });
      }
    }
    if (dbDelayMs &gt; 0) await new Promise((r) =&gt; setTimeout(r, dbDelayMs));
    return claimed;
  }

  return {
    enqueue,
    findPendingAsync,
    markSentAsync,
    claimPendingCommands,
    all: () =&gt; commands.map((c) =&gt; ({ ...c })),
  };
}

// ─── TODO 3a: Xac thuc bi mat thiet bi bang SHA-256 + crypto.timingSafeEqual ─
export function verifyDeviceSecret(providedSecret, expectedSha256Hex) {
  // BUG (Task 3a): hien tai bo qua kiem tra bi mat, chi can chuoi khong rong la cho qua!
  return typeof providedSecret === 'string' &amp;&amp; providedSecret.length &gt; 0 &amp;&amp; typeof expectedSha256Hex === 'string';
}

// ─── TODO 4a: Exponential backoff + cap + jitter ±20% ────────────────────────
export function computeBackoffDelay(
  attempt,
  { baseMs = 1000, maxMs = 30000, jitterRatio = 0.2, rng = Math.random } = {},
) {
  // BUG (Task 4a): tra ve hang so co dinh (nhu firmware cuongthai.com setReconnectInterval(3000)),
  // khong tang theo ham mu, khong tran maxMs, khong jitter ±20%!
  void attempt;
  void maxMs;
  void jitterRatio;
  void rng;
  return baseMs;
}

// ─── TODO 4b &amp; 4c: Manual raw-ws client (backoff + jitter + stableReset + dedupe)
export function createRawDeviceClient({
  url,
  headers = {},
  baseMs = 50,
  maxMs = 400,
  jitterRatio = 0.2,
  stableResetMs = 80,
  initialDelayMs = 0,
  rng = Math.random,
  autoPong = true,
  ignorePing = false,
  sendHelloOnOpen = true,
  onOpen = null,
  onWelcome = null,
  onCommand = null,
  onMessage = null,
  onClose = null,
  onScheduleReconnect = null,
}) {
  let ws = null;
  let stopped = false;
  let attempt = 0;
  let reconnectTimer = null;
  let connectCount = 0;
  let duplicateCommandsIgnored = 0;
  const receivedCommands = [];
  const scheduledDelays = [];

  function scheduleNext() {
    if (stopped) return;
    attempt += 1;
    const delay = computeBackoffDelay(attempt, { baseMs, maxMs, jitterRatio, rng });
    scheduledDelays.push({ attempt, delay });
    if (typeof onScheduleReconnect === 'function') onScheduleReconnect({ attempt, delay });
    reconnectTimer = setTimeout(() =&gt; {
      reconnectTimer = null;
      connectOnce();
    }, delay);
  }

  function connectOnce() {
    if (stopped) return;
    const sock = new WebSocket(url, {
      headers,
      autoPong: autoPong &amp;&amp; !ignorePing,
    });
    ws = sock;
    let closedHandled = false;

    const handleClosed = (code, reason) =&gt; {
      if (closedHandled) return;
      closedHandled = true;
      if (typeof onClose === 'function') onClose(code, reason);
      if (!stopped) scheduleNext();
    };

    sock.on('open', () =&gt; {
      connectCount += 1;
      // BUG (Task 4c — vi pham Luat 4 Bai 9.2): reset attempt = 0 NGAY LUC open,
      // nen neu server da ket noi sau 10 ms thi client van thu lai o muc 1 mai mai!
      attempt = 0;
      void stableResetMs;

      if (typeof onOpen === 'function') onOpen(sock);
      if (sendHelloOnOpen &amp;&amp; sock.readyState === WebSocket.OPEN) {
        sock.send(JSON.stringify({ t: 'hello', firmware: '1.2.0' }));
      }
    });

    sock.on('message', (raw, isBinary) =&gt; {
      if (isBinary) return;
      let msg;
      try {
        msg = JSON.parse(raw.toString('utf8'));
      } catch {
        return;
      }
      // BUG (Task 3b/4c): khong tra loi application-level {"t":"ping"} bang {"t":"pong"}
      if (msg.t === 'welcome' &amp;&amp; typeof onWelcome === 'function') {
        onWelcome(msg);
      }
      if (msg.t === 'command') {
        // BUG (Task 6b): khong khu trung theo msg.id (giong main.cpp:862)
        receivedCommands.push(msg);
        if (typeof onCommand === 'function') onCommand(msg);
      }
      if (typeof onMessage === 'function') onMessage(msg);
    });

    sock.on('close', (code, reasonBuf) =&gt; {
      handleClosed(code, reasonBuf ? reasonBuf.toString('utf8') : '');
    });

    sock.on('error', () =&gt; {
      if (sock.readyState === WebSocket.CLOSED) handleClosed(1006, 'error');
    });
  }

  function start() {
    stopped = false;
    if (initialDelayMs &gt; 0) {
      reconnectTimer = setTimeout(() =&gt; {
        reconnectTimer = null;
        connectOnce();
      }, initialDelayMs);
    } else {
      connectOnce();
    }
  }

  function stop() {
    stopped = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (ws &amp;&amp; (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      try {
        ws.terminate();
      } catch {}
    }
    ws = null;
  }

  function sendJson(obj) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(obj));
    return true;
  }

  function sendBinary(buf) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(buf, { binary: true });
    return true;
  }

  return {
    start,
    stop,
    sendJson,
    sendBinary,
    getSocket: () =&gt; ws,
    getStats: () =&gt; ({
      attempt,
      connectCount,
      scheduledDelays: [...scheduledDelays],
      receivedCommands: [...receivedCommands],
      duplicateCommandsIgnored,
    }),
  };
}

// ─── TODO 5a: Ma hoa / giai ma telemetry nhi phan 18 byte ────────────────────
export function encodeBinaryTelemetry({ temp, hum, rssi, battery, uptime, seq }) {
  // BUG (Task 5a): dang goi thanh chuoi JSON trong Buffer thay vi struct 18 byte!
  return Buffer.from(JSON.stringify({ temp, hum, rssi, battery, uptime, seq }), 'utf8');
}

export function decodeBinaryTelemetry(raw) {
  // BUG (Task 5a): dang parse JSON thay vi doc header 0x01/v1 + FloatLE/Int8/UInt8/UInt32LE/UInt16LE
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  return JSON.parse(buf.toString('utf8'));
}

// ─── TODO 3, 5, 6: Raw WS Device Gateway + Socket.IO Bridge ──────────────────
export function createDeviceGateway({
  httpServer,
  io,
  devices,
  commandStore,
  heartbeatMs = 150,
  maxPayloadBytes = 64 * 1024,
  maxAudioBytes = 8 * 1024,
  flappingThreshold = 3,
  flappingGapMs = 1500,
  canAccessDevice,
  canControlDevice,
}) {
  const devicesByKey = new Map();
  const devicesById = new Map();
  for (const d of devices) {
    devicesByKey.set(d.deviceKey, d);
    devicesById.set(d.deviceId, d);
  }

  const connections = new Map();
  const visibility = new Map();
  let malformedFramesIgnored = 0;
  let heartbeatDrops = 0;
  let audioResets = 0;

  // BUG (Task 5c): quen truyen maxPayload: maxPayloadBytes -&gt; khung qua lon khong bi chan ma 1009!
  void maxPayloadBytes;
  void heartbeatMs;
  void maxAudioBytes;
  void flappingThreshold;
  void flappingGapMs;
  const wss = new WebSocketServer({ noServer: true });

  function sendJson(conn, obj) {
    if (conn.ws.readyState === WebSocket.OPEN) {
      conn.ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  function emitToConsole(deviceId, event, payload) {
    io.to(&#96;maker:device:&#36;{deviceId}&#96;).emit(event, payload);
  }

  function pushCommandToConn(conn, cmd) {
    const sent = sendJson(conn, {
      t: 'command',
      id: cmd.id,
      type: cmd.type,
      payload: cmd.payload,
    });
    if (sent) {
      emitToConsole(conn.deviceId, 'maker:command:update', {
        deviceId: conn.deviceId,
        commandId: cmd.id,
        status: 'SENT',
      });
    }
    return sent;
  }

  // BUG (Task 6b — dung loi that cua device.gateway.ts:613-621,1072):
  // Doc findPendingAsync -&gt; gui -&gt; moi markSentAsync; lai duoc goi CA luc connection LAN luc hello!
  async function flushPendingBroken(conn) {
    if (!commandStore) return;
    const pending = await commandStore.findPendingAsync(conn.deviceId);
    for (const cmd of pending) {
      pushCommandToConn(conn, cmd);
      void commandStore.markSentAsync(cmd.id);
    }
  }

  const onUpgrade = (req, socket, head) =&gt; {
    const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
    if (parsedUrl.pathname !== '/device-ws') return;

    // BUG (Task 3a — bay Bai 9.4): tin ngay ?deviceId=... ma KHONG kiem tra X-Device-Key / X-Device-Secret!
    const key = typeof req.headers['x-device-key'] === 'string' ? req.headers['x-device-key'] : '';
    const queryId = Number(parsedUrl.searchParams.get('deviceId'));
    const device = devicesByKey.get(key) || devicesById.get(queryId);
    if (!device) {
      socket.write('HTTP/1.1 401 Unauthorized&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) =&gt; {
      wss.emit('connection', ws, req, device);
    });
  };
  httpServer.on('upgrade', onUpgrade);

  wss.on('connection', (ws, _req, device) =&gt; {
    // BUG (Task 3a): khong da socket cu khi cung 1 bo noi lai!
    // BUG (Task 3c): khong ghi nhan visibility (connectCount, reconnectCount, lastGapMs, flapping)!
    const conn = {
      deviceId: device.deviceId,
      deviceKey: device.deviceKey,
      ws,
      alive: true,
      audioBytes: 0,
      connectedAt: Date.now(),
    };
    connections.set(device.deviceId, conn);

    sendJson(conn, { t: 'welcome', deviceId: device.deviceId, serverTime: Date.now() });
    emitToConsole(device.deviceId, 'maker:device:status', {
      deviceId: device.deviceId,
      status: 'ONLINE',
    });

    // BUG (Task 6b): tu goi flushPendingBroken ngay trong connection (dua voi hello cua bo!)
    void flushPendingBroken(conn);

    ws.on('message', (data, isBinary) =&gt; {
      if (isBinary) {
        // BUG (Task 5a &amp; 5c): bo qua moi khung nhi phan (khong decode 0x01, khong chan tran 0x02 audio!)
        return;
      }

      // BUG (Task 5b): khung JSON hong -&gt; dong luon ket noi bang 1002 thay vi bo qua!
      let msg;
      try {
        msg = JSON.parse(data.toString('utf8'));
      } catch {
        ws.close(1002, 'invalid JSON');
        return;
      }
      if (!msg || typeof msg !== 'object') return;

      switch (msg.t) {
        case 'hello':
          void flushPendingBroken(conn);
          break;
        case 'telemetry': {
          const { t: _ignore, ...payload } = msg;
          emitToConsole(conn.deviceId, 'maker:device:telemetry', {
            deviceId: conn.deviceId,
            format: 'json',
            payload,
          });
          break;
        }
        default:
          break;
      }
    });

    ws.on('close', () =&gt; {
      // BUG (Task 3a): xoa thang deviceId ma khong kiem tra connections.get(id) === conn -&gt; xoa nham socket moi!
      connections.delete(device.deviceId);
      emitToConsole(device.deviceId, 'maker:device:status', {
        deviceId: device.deviceId,
        status: 'OFFLINE',
      });
    });

    ws.on('error', () =&gt; {});
  });

  // BUG (Task 3b): thieu hoan toan vong lap heartbeat ping/pong de cat bo bi treo!

  const onIoConnection = (socket) =&gt; {
    socket.on('maker:device:join', async (deviceId, ack) =&gt; {
      // BUG (Task 6a): khong goi canAccessDevice -&gt; ai cung join trom room bo cua nguoi khac!
      void canAccessDevice;
      await socket.join(&#96;maker:device:&#36;{deviceId}&#96;);
      if (typeof ack === 'function') {
        ack({ ok: true, room: &#96;maker:device:&#36;{deviceId}&#96;, online: connections.has(deviceId) });
      }
    });

    socket.on('maker:device:leave', async (deviceId) =&gt; {
      await socket.leave(&#96;maker:device:&#36;{deviceId}&#96;);
    });

    socket.on('maker:device:command', async (req, ack) =&gt; {
      // BUG (Task 6b): khong goi canControlDevice -&gt; nguoi la ra lenh duoc cho bo cua nguoi khac!
      void canControlDevice;
      const { deviceId, type, payload = {} } = req || {};
      const conn = connections.get(deviceId);
      if (conn &amp;&amp; conn.ws.readyState === WebSocket.OPEN) {
        const cmd = commandStore ? commandStore.enqueue(deviceId, type, payload, 'SENT') : { id: Date.now(), deviceId, type, payload, status: 'SENT' };
        pushCommandToConn(conn, cmd);
        if (typeof ack === 'function') ack({ ok: true, id: cmd.id, status: 'SENT' });
        return;
      }
      const cmd = commandStore ? commandStore.enqueue(deviceId, type, payload, 'PENDING') : { id: Date.now(), deviceId, type, payload, status: 'PENDING' };
      if (typeof ack === 'function') ack({ ok: true, id: cmd.id, status: 'PENDING' });
    });
  };
  io.on('connection', onIoConnection);

  async function close() {
    httpServer.off('upgrade', onUpgrade);
    io.off('connection', onIoConnection);
    for (const conn of connections.values()) {
      try {
        conn.ws.terminate();
      } catch {}
    }
    connections.clear();
    await new Promise((resolve) =&gt; wss.close(() =&gt; resolve()));
  }

  return {
    isDeviceOnline: (deviceId) =&gt; connections.has(deviceId),
    getVisibility: (deviceId) =&gt; visibility.get(deviceId) || null,
    getStats: () =&gt; ({
      activeCount: connections.size,
      malformedFramesIgnored,
      heartbeatDrops,
      audioResets,
    }),
    close,
  };
}

// ─── TODO 6c (Bai 9.5): Quyet dinh transport cho tung dang thiet bi ──────────
export function recommendClientTransport(target) {
  // BUG (Task 6c): chon raw-ws cho trinh duyet "de tiet kiem 15 KB gzip" va chon socket.io cho dong ho nuoc 5 phut/lan!
  if (target.platform === 'browser') {
    return { transport: 'raw-ws-bridge', reason: 'Save ~15 KB gzip bundle' };
  }
  return { transport: 'socket.io', reason: 'Always use socket.io' };
}
EOF

cat &gt; chay/io-lab-9/khoi-dau/do-giao-thuc.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/do-giao-thuc.mjs
// Khung khoi dau Nhiệm vụ 2 (Bai 9.1, 9.3, 9.5) — hoan thanh 3 cho TODO 2a, 2b, 2c
// Cong su dung: 19195-19198 (trong dai 19150-19199)
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { Server as SocketIOServer } from 'socket.io';
import { io as ioClient } from 'socket.io-client';
import WebSocket, { WebSocketServer } from 'ws';

const require = createRequire(import.meta.url);

// Watchdog 25s
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-giao-thuc.mjs vuot qua 25 giay');
  process.exit(1);
}, 25_000);
watchdog.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Dem so khung WebSocket RFC 6455 tu luong byte client -&gt; server sau khi nang cap HTTP 101
function countClientWsFrames(buffer) {
  let offset = 0;
  let frames = 0;
  while (offset + 2 &lt;= buffer.length) {
    const b1 = buffer[offset + 1];
    const masked = (b1 &amp; 0x80) !== 0;
    let payloadLen = b1 &amp; 0x7f;
    let headerLen = 2;
    if (payloadLen === 126) {
      if (offset + 4 &gt; buffer.length) break;
      payloadLen = buffer.readUInt16BE(offset + 2);
      headerLen = 4;
    } else if (payloadLen === 127) {
      if (offset + 10 &gt; buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(offset + 2));
      headerLen = 10;
    }
    const maskLen = masked ? 4 : 0;
    const total = headerLen + maskLen + payloadLen;
    if (offset + total &gt; buffer.length) break;
    frames += 1;
    offset += total;
  }
  return frames;
}

async function createTcpProxy(listenPort, targetPort) {
  let txBytes = 0;
  let rxBytes = 0;
  let txChunks = [];
  const sockets = new Set();

  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(clientSock);
    sockets.add(upstream);

    clientSock.on('data', (chunk) =&gt; {
      txBytes += chunk.length;
      txChunks.push(chunk);
      upstream.write(chunk);
    });
    upstream.on('data', (chunk) =&gt; {
      rxBytes += chunk.length;
      clientSock.write(chunk);
    });

    const cleanup = () =&gt; {
      clientSock.destroy();
      upstream.destroy();
      sockets.delete(clientSock);
      sockets.delete(upstream);
    };
    clientSock.on('error', cleanup);
    upstream.on('error', cleanup);
    clientSock.on('close', cleanup);
    upstream.on('close', cleanup);
  });

  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));

  return {
    reset: () =&gt; {
      txBytes = 0;
      rxBytes = 0;
      txChunks = [];
    },
    snapshot: () =&gt; ({
      txBytes,
      rxBytes,
      txFrames: countClientWsFrames(Buffer.concat(txChunks)),
    }),
    close: async () =&gt; {
      for (const s of sockets) s.destroy();
      await new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// ─── TODO 2a: Dong goi &amp; giai ma telemetry nhi phan 18 byte (Bai 9.3) ────────
// Layout: [0] UInt8 magic=0x01, [1] UInt8 version=1, [2..5] FloatLE temp,
// [6..9] FloatLE hum, [10] Int8 rssi, [11] UInt8 battery, [12..15] UInt32LE uptime, [16..17] UInt16LE seq
function encodeTelemetry18(sample) {
  // TODO 2a: thay Buffer JSON ben duoi bang Buffer.alloc(18) va ghi 8 truong theo dung layout tren
  return Buffer.from(JSON.stringify(sample), 'utf8');
}

function decodeTelemetry18(buf) {
  // TODO 2a: doc nguoc 6 truong tu Buffer 18 byte (readFloatLE + toFixed(2), readInt8, readUInt8, readUInt32LE, readUInt16LE)
  void buf;
  return { temp: 0, hum: 0, rssi: 0, battery: 0, uptime: 0, seq: 0 };
}

// ─── TODO 2b: Kiem bay EIO=3 (mac dinh Links2004/arduinoWebSockets) ──────────
async function probeEio3Trap(port) {
  // TODO 2b: goi fetch(&#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=3&amp;transport=polling&#96;) va tra ve { status, body }
  void port;
  return { status: 0, body: 'TODO_2b' };
}

// ─── TODO 2c: Noi giao thuc Socket.IO EIO=4 bang tay qua raw ws ──────────────
function runHandwrittenEio4Client(port) {
  // TODO 2c: mo WebSocket toi ws://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket
  // - nhan goi bat dau bang '0{' -&gt; push 'RX 0{OPEN}', gui '40{"userId":1}', push 'TX 40{"userId":1}'
  // - nhan goi bat dau bang '40{' -&gt; push 'RX 40{CONNECTED}', gui '42["maker:device:join",1]', push 'TX 42["maker:device:join",1]'
  // - nhan '2' -&gt; gui '3'
  // - nhan goi bat dau bang '42["maker:device:telemetry"' -&gt; push &#96;RX &#36;{text}&#96;, dong ws va resolve(trace)
  void port;
  return Promise.resolve(['TODO_2c']);
}

async function main() {
  const RAW_PORT = 19195;
  const RAW_PROXY_PORT = 19196;
  const SIO_PORT = 19197;
  const SIO_PROXY_PORT = 19198;

  const rawWss = new WebSocketServer({ port: RAW_PORT, host: '127.0.0.1' });
  let rawCount = 0;
  let rawWaiter = null;
  rawWss.on('connection', (ws) =&gt; {
    ws.on('message', () =&gt; {
      rawCount += 1;
      if (rawWaiter) rawWaiter();
    });
  });

  const sioHttp = http.createServer((_req, res) =&gt; {
    res.writeHead(404);
    res.end();
  });
  const io = new SocketIOServer(sioHttp, {
    transports: ['websocket', 'polling'],
    pingInterval: 25000,
    pingTimeout: 20000,
  });
  io.use((socket, next) =&gt; {
    const uid = Number(socket.handshake.auth?.userId);
    if (!Number.isInteger(uid) || uid &lt;= 0) return next(new Error('unauthorized'));
    socket.data.userId = uid;
    next();
  });

  let sioCount = 0;
  let sioWaiter = null;
  io.on('connection', (socket) =&gt; {
    socket.on('telemetry', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio_start', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio_b64', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio_end', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('maker:device:join', async (deviceId) =&gt; {
      if (socket.data.userId === 1 &amp;&amp; deviceId === 1) {
        await socket.join('maker:device:1');
        io.to('maker:device:1').emit('maker:device:telemetry', { deviceId: 1, temp: 25.3, rssi: -58 });
      }
    });
  });
  await new Promise((r) =&gt; sioHttp.listen(SIO_PORT, '127.0.0.1', r));

  const rawProxy = await createTcpProxy(RAW_PROXY_PORT, RAW_PORT);
  const sioProxy = await createTcpProxy(SIO_PROXY_PORT, SIO_PORT);

  const waitRaw = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (rawCount &gt;= target) return resolve();
      rawWaiter = () =&gt; {
        if (rawCount &gt;= target) {
          rawWaiter = null;
          resolve();
        }
      };
    });

  const waitSio = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (sioCount &gt;= target) return resolve();
      sioWaiter = () =&gt; {
        if (sioCount &gt;= target) {
          sioWaiter = null;
          resolve();
        }
      };
    });

  try {
    console.log('=== [Task 2] DO THUC TE GIAO THUC CHUONG 9 (Bai 9.1, 9.3, 9.5) ===');
    console.log('');

    rawProxy.reset();
    const wsClient = new WebSocket(&#96;ws://127.0.0.1:&#36;{RAW_PROXY_PORT}&#96;);
    await new Promise((r) =&gt; wsClient.once('open', r));
    await sleep(30);
    const rawHs = rawProxy.snapshot();
    rawProxy.reset();
    rawCount = 0;
    for (let i = 10; i &lt; 20; i++) {
      wsClient.send(JSON.stringify({ t: 'telemetry', temp: 25.3, rssi: -58, uptime: i }));
    }
    await waitRaw(10);
    await sleep(30);
    const rawTele = rawProxy.snapshot();

    sioProxy.reset();
    const sioSock = ioClient(&#96;http://127.0.0.1:&#36;{SIO_PROXY_PORT}&#96;, {
      transports: ['websocket'],
      auth: { userId: 1 },
      reconnection: false,
    });
    await new Promise((r) =&gt; sioSock.once('connect', r));
    await sleep(30);
    const sioHs = sioProxy.snapshot();
    sioProxy.reset();
    sioCount = 0;
    for (let i = 10; i &lt; 20; i++) {
      sioSock.emit('telemetry', { temp: 25.3, rssi: -58, uptime: i });
    }
    await waitSio(10);
    await sleep(30);
    const sioTele = sioProxy.snapshot();

    console.log('--- Thi nghiem A1 (Bai 9.1): 10 tin telemetry JSON tren proxy TCP ---');
    console.log(
      &#96;  raw ws    | bat tay TX=&#36;{rawHs.txBytes}B RX=&#36;{rawHs.rxBytes}B | 10 telemetry TX=&#36;{rawTele.txBytes}B (&#36;{rawTele.txBytes / 10} B/tin, &#36;{rawTele.txFrames} khung)&#96;,
    );
    console.log(
      &#96;  socket.io | bat tay TX=&#36;{sioHs.txBytes}B RX=&#36;{sioHs.rxBytes}B | 10 telemetry TX=&#36;{sioTele.txBytes}B (&#36;{sioTele.txBytes / 10} B/tin, &#36;{sioTele.txFrames} khung)&#96;,
    );
    console.log(
      &#96;  ket luan  | cung_co_tin_telemetry=&#36;{rawTele.txBytes === sioTele.txBytes} (chenh_bat_tay_RX=+&#36;{sioHs.rxBytes - rawHs.rxBytes}B 1 lan duy nhat)&#96;,
    );
    console.log('');

    const PCM_CHUNKS = 16;
    const CHUNK_SIZE = 2048;
    const PCM_TOTAL = PCM_CHUNKS * CHUNK_SIZE;
    const pcmChunk = Buffer.alloc(CHUNK_SIZE, 0x5a);

    rawProxy.reset();
    rawCount = 0;
    wsClient.send(JSON.stringify({ t: 'audio_start' }));
    for (let i = 0; i &lt; PCM_CHUNKS; i++) wsClient.send(pcmChunk, { binary: true });
    wsClient.send(JSON.stringify({ t: 'audio_end' }));
    await waitRaw(PCM_CHUNKS + 2);
    await sleep(30);
    const rawAudio = rawProxy.snapshot();

    sioProxy.reset();
    sioCount = 0;
    sioSock.emit('audio_start', {});
    for (let i = 0; i &lt; PCM_CHUNKS; i++) sioSock.emit('audio', pcmChunk);
    sioSock.emit('audio_end', {});
    await waitSio(PCM_CHUNKS + 2);
    await sleep(30);
    const sioBinAudio = sioProxy.snapshot();

    sioProxy.reset();
    sioCount = 0;
    const b64Chunk = pcmChunk.toString('base64');
    sioSock.emit('audio_start', {});
    for (let i = 0; i &lt; PCM_CHUNKS; i++) sioSock.emit('audio_b64', b64Chunk);
    sioSock.emit('audio_end', {});
    await waitSio(PCM_CHUNKS + 2);
    await sleep(30);
    const sioB64Audio = sioProxy.snapshot();

    wsClient.terminate();
    sioSock.disconnect();

    const pct = (bytes) =&gt; (((bytes - PCM_TOTAL) / PCM_TOTAL) * 100).toFixed(1);
    console.log(&#96;--- Thi nghiem A2 (Bai 9.1 &amp; 9.3): 1 giay PCM (&#36;{PCM_CHUNKS} khoi x &#36;{CHUNK_SIZE}B = &#36;{PCM_TOTAL}B) ---&#96;);
    console.log(&#96;  raw ws sendBIN         | TX=&#36;{rawAudio.txBytes}B | frames=&#36;{rawAudio.txFrames} | overhead=+&#36;{pct(rawAudio.txBytes)}%&#96;);
    console.log(&#96;  socket.io Buffer       | TX=&#36;{sioBinAudio.txBytes}B | frames=&#36;{sioBinAudio.txFrames} | overhead=+&#36;{pct(sioBinAudio.txBytes)}%&#96;);
    console.log(&#96;  socket.io JSON base64  | TX=&#36;{sioB64Audio.txBytes}B | frames=&#36;{sioB64Audio.txFrames} | overhead=+&#36;{pct(sioB64Audio.txBytes)}%&#96;);
    console.log('');

    const sample = { temp: 25.3, hum: 60.5, rssi: -58, battery: 87, uptime: 3600, seq: 42 };
    const jsonPayload = JSON.stringify({ t: 'telemetry', ...sample });
    const jsonLen = Buffer.byteLength(jsonPayload, 'utf8');
    const binBuf = encodeTelemetry18(sample);
    const decoded = decodeTelemetry18(binBuf);
    const roundTripOk =
      decoded.temp === sample.temp &amp;&amp;
      decoded.hum === sample.hum &amp;&amp;
      decoded.rssi === sample.rssi &amp;&amp;
      decoded.battery === sample.battery &amp;&amp;
      decoded.uptime === sample.uptime &amp;&amp;
      decoded.seq === sample.seq;

    const mbPerDay = (payloadBytes, hz) =&gt; (((payloadBytes + 6) * hz * 86400) / (1024 * 1024)).toFixed(2);
    console.log('--- Thi nghiem B (Bai 9.3): JSON vs Custom Binary 18 B (6 truong cam bien) ---');
    console.log(
      &#96;  JSON text      | payload=&#36;{jsonLen}B (+6B WS mask=&#36;{jsonLen + 6}B) | 1Hz=&#36;{mbPerDay(jsonLen, 1)} MB/ngay | 20Hz=&#36;{mbPerDay(jsonLen, 20)} MB/ngay&#96;,
    );
    console.log(
      &#96;  Binary 18B     | payload=&#36;{binBuf.byteLength}B (+6B WS mask=&#36;{binBuf.byteLength + 6}B) | 1Hz=&#36;{mbPerDay(binBuf.byteLength, 1)} MB/ngay | 20Hz=&#36;{mbPerDay(binBuf.byteLength, 20)} MB/ngay&#96;,
    );
    console.log(
      &#96;  ti le &amp; kiem   | ratio=&#36;{(jsonLen / binBuf.byteLength).toFixed(2)}x nho hon | roundTripOk=&#36;{roundTripOk} | hex=&#36;{binBuf.toString('hex')}&#96;,
    );
    console.log('');

    const sioPkgDir = path.dirname(require.resolve('socket.io-client/package.json'));
    const minPath = path.join(sioPkgDir, 'dist', 'socket.io.min.js');
    const minBuf = fs.readFileSync(minPath);
    const gzipLen = zlib.gzipSync(minBuf).byteLength;
    const eio3 = await probeEio3Trap(SIO_PORT);
    const eio4Trace = await runHandwrittenEio4Client(SIO_PORT);

    console.log('--- Thi nghiem C (Bai 9.5): Co goi socket.io-client, bay EIO=3 &amp; EIO=4 viet tay ---');
    console.log(&#96;  bundle 4.8.3   | socket.io.min.js=&#36;{minBuf.byteLength}B | gzip=&#36;{gzipLen}B&#96;);
    console.log(&#96;  bay EIO=3      | HTTP=&#36;{eio3.status} | body=&#36;{eio3.body}&#96;);
    console.log(&#96;  EIO=4 raw ws   | &#36;{eio4Trace.join(' -&gt; ')}&#96;);
    console.log('');
    console.log('=== HOAN TAT DO THUC TE TASK 2 ===');
  } finally {
    await rawProxy.close();
    await sioProxy.close();
    await new Promise((r) =&gt; rawWss.close(() =&gt; r()));
    await new Promise((r) =&gt; io.close(() =&gt; r()));
    await new Promise((r) =&gt; sioHttp.close(() =&gt; r()));
  }
}

main().catch((err) =&gt; {
  console.error('LOI TASK 2:', err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-9/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/kiem-thu.mjs (ban giong het trong giai/)
// Bo chan doan &amp; nghiem thu tu dong cho Lab Chuong 9 (Tasks 1, 3, 4, 5, 6)
// Cong su dung: 19191 (Task 3), 19192 (Task 4), 19193 (Task 5), 19194 (Task 6) — trong dai 19150-19199
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { io as ioClient } from 'socket.io-client';
import WebSocket, { WebSocketServer } from 'ws';
import {
  BIN_MAGIC_AUDIO,
  BIN_MAGIC_TELEMETRY,
  BIN_TELEMETRY_BYTES,
  BIN_TELEMETRY_VERSION,
  sha256Hex,
  createCommandStore,
  verifyDeviceSecret,
  computeBackoffDelay,
  createRawDeviceClient,
  encodeBinaryTelemetry,
  decodeBinaryTelemetry,
  createDeviceGateway,
  recommendClientTransport,
} from './device-gateway.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Watchdog 25s: tuyet doi khong de tien trinh treo
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs vuot qua 25 giay');
  process.exit(1);
}, 25_000);
watchdog.unref();

const SECRET_1 = 'sec_labflow_esp32_board1_24bytes';
const SECRET_2 = 'sec_labflow_esp32_board2_24bytes';
const DEVICES = [
  { deviceId: 1, deviceKey: 'mk_lab_1', secretHash: sha256Hex(SECRET_1), ownerUserId: 1 },
  { deviceId: 2, deviceKey: 'mk_lab_2', secretHash: sha256Hex(SECRET_2), ownerUserId: 2 },
];

function createLcg(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 0x100000000;
  };
}

async function startStack(port, gatewayOpts = {}) {
  const httpServer = http.createServer((_req, res) =&gt; {
    res.writeHead(404);
    res.end();
  });
  const io = new SocketIOServer(httpServer, {
    destroyUpgrade: false,
    transports: ['websocket', 'polling'],
  });
  io.use((socket, next) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    if (!Number.isInteger(userId) || userId &lt;= 0) return next(new Error('unauthorized'));
    socket.data.userId = userId;
    return next();
  });

  const commandStore = gatewayOpts.commandStore || createCommandStore({ dbDelayMs: 0 });
  const gateway = createDeviceGateway({
    httpServer,
    io,
    devices: DEVICES,
    commandStore,
    canAccessDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
    canControlDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
    ...gatewayOpts,
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  async function stop() {
    await gateway.close();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    await new Promise((resolve) =&gt; httpServer.close(() =&gt; resolve()));
  }

  return { httpServer, io, gateway, commandStore, stop };
}

function attemptRawWsStatus(url, headers = {}) {
  return new Promise((resolve) =&gt; {
    const ws = new WebSocket(url, { headers });
    let settled = false;
    const finish = (res) =&gt; {
      if (settled) return;
      settled = true;
      try {
        ws.terminate();
      } catch {}
      resolve(res);
    };
    ws.once('open', () =&gt; finish({ status: 101 }));
    ws.once('unexpected-response', (_req, res) =&gt; finish({ status: res.statusCode }));
    ws.once('error', () =&gt; finish({ status: 0 }));
  });
}

function connectDashboard(port, userId) {
  return new Promise((resolve, reject) =&gt; {
    const sock = ioClient(&#96;http://127.0.0.1:&#36;{port}&#96;, {
      transports: ['websocket'],
      auth: { userId },
      reconnection: false,
    });
    sock.once('connect', () =&gt; resolve(sock));
    sock.once('connect_error', (err) =&gt; reject(err));
  });
}

// ─── Task 3 (Bai 9.1 &amp; 9.2): Auth on upgrade, single-socket, heartbeat, visibility
async function runTask3() {
  const port = 19191;
  const stack = await startStack(port, {
    heartbeatMs: 120,
    flappingThreshold: 3,
    flappingGapMs: 2000,
  });

  try {
    // [3a] Auth on upgrade &amp; single-socket invariant
    const secretValidOk = verifyDeviceSecret(SECRET_1, DEVICES[0].secretHash) === true;
    const secretWrongRejected = verifyDeviceSecret('wrong_secret_value', DEVICES[0].secretHash) === false;
    const spoofRes = await attemptRawWsStatus(&#96;ws://127.0.0.1:&#36;{port}/device-ws?deviceId=1&#96;);
    const badSecRes = await attemptRawWsStatus(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      'x-device-key': 'mk_lab_1',
      'x-device-secret': 'wrong_secret_value',
    });

    const ws1 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    });
    await new Promise((r) =&gt; ws1.once('open', r));
    await sleep(30);

    let staleCloseCode = 0;
    const ws1Closed = new Promise((r) =&gt; {
      ws1.once('close', (code) =&gt; {
        staleCloseCode = code;
        r();
      });
    });

    const ws2 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    });
    await new Promise((r) =&gt; ws2.once('open', r));
    await Promise.race([ws1Closed, sleep(200)]);
    await sleep(40);

    const onlineAfterReplace = stack.gateway.isDeviceOnline(1);
    const activeAfterReplace = stack.gateway.getStats().activeCount;
    const staleClose = staleCloseCode;
    ws1.terminate();
    ws2.terminate();
    await sleep(40);

    const ok3a =
      secretValidOk &amp;&amp;
      secretWrongRejected &amp;&amp;
      spoofRes.status === 401 &amp;&amp;
      badSecRes.status === 401 &amp;&amp;
      staleClose === 4001 &amp;&amp;
      onlineAfterReplace &amp;&amp;
      activeAfterReplace === 1;

    // [3b] Dual heartbeat (WS ping + JSON ping) &amp; frozen board termination
    let sawWsPing = false;
    let sawJsonPing = false;
    const healthyWs = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
      autoPong: true,
    });
    healthyWs.on('ping', () =&gt; {
      sawWsPing = true;
    });
    healthyWs.on('message', (raw) =&gt; {
      try {
        const m = JSON.parse(raw.toString('utf8'));
        if (m.t === 'ping') {
          sawJsonPing = true;
          healthyWs.send(JSON.stringify({ t: 'pong' }));
        }
      } catch {}
    });

    const frozenWs = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_2', 'x-device-secret': SECRET_2 },
      autoPong: false, // gia lap bo bi treo: khong tra WS pong, khong tra JSON pong
    });
    let frozenDropped = false;
    frozenWs.once('close', () =&gt; {
      frozenDropped = true;
    });

    await Promise.all([
      new Promise((r) =&gt; healthyWs.once('open', r)),
      new Promise((r) =&gt; frozenWs.once('open', r)),
    ]);

    await sleep(450);
    const healthyAlive = healthyWs.readyState === WebSocket.OPEN &amp;&amp; stack.gateway.isDeviceOnline(1);
    const frozenDroppedByHb = frozenDropped;
    const frozenOffline = !stack.gateway.isDeviceOnline(2);
    const hbDrops = stack.gateway.getStats().heartbeatDrops;

    healthyWs.terminate();
    frozenWs.terminate();
    await sleep(40);

    const ok3b = sawWsPing &amp;&amp; sawJsonPing &amp;&amp; healthyAlive &amp;&amp; frozenDroppedByHb &amp;&amp; frozenOffline &amp;&amp; hbDrops &gt;= 1;

    // [3c] Server-side reconnect visibility &amp; flapping detection
    for (let i = 0; i &lt; 3; i++) {
      const s = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
        headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
      });
      await new Promise((r) =&gt; s.once('open', r));
      await sleep(25);
      s.close();
      await sleep(25);
    }
    const vis = stack.gateway.getVisibility(1);
    const ok3c =
      Boolean(vis) &amp;&amp;
      vis.connectCount &gt;= 4 &amp;&amp;
      vis.reconnectCount &gt;= 3 &amp;&amp;
      typeof vis.lastGapMs === 'number' &amp;&amp;
      vis.flapping === true;

    const pass = ok3a &amp;&amp; ok3b &amp;&amp; ok3c;
    console.log(&#96;--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(
      &#96;  [3a] Auth &amp; single-socket: secretCheck=&#36;{secretValidOk &amp;&amp; secretWrongRejected} | spoof=&#36;{spoofRes.status} | badSecret=&#36;{badSecRes.status} | staleClose=&#36;{staleClose} | onlineAfterReplace=&#36;{onlineAfterReplace} | ok=&#36;{ok3a}&#96;,
    );
    console.log(
      &#96;  [3b] Dual heartbeat: wsPing=&#36;{sawWsPing} | jsonPing=&#36;{sawJsonPing} | healthyAlive=&#36;{healthyAlive} | frozenDropped=&#36;{frozenDroppedByHb} | hbDrops&gt;=1=&#36;{hbDrops &gt;= 1} | ok=&#36;{ok3b}&#96;,
    );
    console.log(
      &#96;  [3c] Reconnect visibility: tracked=&#36;{Boolean(vis)} | reconnects&gt;=3=&#36;{Boolean(vis &amp;&amp; vis.reconnectCount &gt;= 3)} | hasGapMs=&#36;{Boolean(vis &amp;&amp; typeof vis.lastGapMs === 'number')} | flapping=&#36;{Boolean(vis &amp;&amp; vis.flapping)} | ok=&#36;{ok3c}&#96;,
    );
    return pass;
  } finally {
    await stack.stop();
  }
}

// ─── Task 4 (Bai 9.2): Exponential backoff, jitter, storm dispersion &amp; stable-reset
async function runTask4() {
  const port = 19192;

  // [4a] Deterministic backoff schedule + cap + ±20% jitter
  const midSeq = [1, 2, 3, 4, 5, 6, 7].map((a) =&gt;
    computeBackoffDelay(a, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: () =&gt; 0.5 }),
  );
  const expectedMid = [1000, 2000, 4000, 8000, 16000, 30000, 30000];
  const seqOk = JSON.stringify(midSeq) === JSON.stringify(expectedMid);
  const minAt3 = computeBackoffDelay(3, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: () =&gt; 0 });
  const maxAt3 = computeBackoffDelay(3, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: () =&gt; 1 });
  const jitterOk = minAt3 === 3200 &amp;&amp; maxAt3 === 4800;
  const ok4a = seqOk &amp;&amp; jitterOk;

  // [4b] Reconnect storm dispersion (20 boards simultaneously rebooting, 50 ms buckets)
  const bucketCounts = new Map();
  for (let i = 1; i &lt;= 20; i++) {
    const d = computeBackoffDelay(1, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: createLcg(1000 + i * 7919) });
    const bucket = Math.floor(d / 50);
    bucketCounts.set(bucket, (bucketCounts.get(bucket) || 0) + 1);
  }
  const uniqueBuckets = bucketCounts.size;
  const maxPerBucket = Math.max(...bucketCounts.values());
  const ok4b = uniqueBuckets &gt;= 5 &amp;&amp; maxPerBucket &lt;= 5;

  // [4c] Live stable-reset test: 2 instant drops must grow backoff (40 -&gt; 80), 1 healthy stay must reset to 40
  const wss = new WebSocketServer({ port, host: '127.0.0.1' });
  let serverConnNum = 0;
  wss.on('connection', (ws) =&gt; {
    serverConnNum += 1;
    ws.send(JSON.stringify({ t: 'welcome', deviceId: 1, conn: serverConnNum }));
    if (serverConnNum &lt;= 2) {
      // Da ket noi sau 15 ms (&lt; stableResetMs 100 ms) -&gt; backoff PHAI tiep tuc tang!
      setTimeout(() =&gt; {
        try {
          ws.close(1011, 'flaky');
        } catch {}
      }, 15);
    } else if (serverConnNum === 3) {
      // Giu song 160 ms (&gt; stableResetMs 100 ms) -&gt; backoff reset ve attempt 1, roi thu ngat 1 lan
      setTimeout(() =&gt; {
        try {
          ws.close(1012, 'restart');
        } catch {}
      }, 160);
    }
  });

  const schedules = [];
  let reachedConn4 = false;
  const client = createRawDeviceClient({
    url: &#96;ws://127.0.0.1:&#36;{port}&#96;,
    baseMs: 40,
    maxMs: 320,
    jitterRatio: 0,
    stableResetMs: 100,
    sendHelloOnOpen: false,
    onScheduleReconnect: (ev) =&gt; schedules.push(ev),
    onWelcome: (msg) =&gt; {
      if (msg.conn &gt;= 4) reachedConn4 = true;
    },
  });

  try {
    client.start();
    const deadline = Date.now() + 1800;
    while (!reachedConn4 &amp;&amp; Date.now() &lt; deadline) {
      await sleep(25);
    }
  } finally {
    client.stop();
    await new Promise((r) =&gt; wss.close(() =&gt; r()));
  }

  const delays = schedules.slice(0, 3).map((x) =&gt; x.delay);
  const grewOnInstantDrop = delays.length &gt;= 2 &amp;&amp; delays[0] === 40 &amp;&amp; delays[1] === 80;
  const resetAfterStable = delays.length &gt;= 3 &amp;&amp; delays[2] === 40;
  const ok4c = grewOnInstantDrop &amp;&amp; resetAfterStable &amp;&amp; reachedConn4;

  const pass = ok4a &amp;&amp; ok4b &amp;&amp; ok4c;
  console.log(&#96;--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
  console.log(
    &#96;  [4a] Backoff + cap + jitter: mid=&#36;{midSeq.join(',')} | at3=[&#36;{minAt3}..&#36;{maxAt3}] (expected 3200..4800) | ok=&#36;{ok4a}&#96;,
  );
  console.log(
    &#96;  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=&#36;{uniqueBuckets} (&gt;=5) | maxPerBucket=&#36;{maxPerBucket} (&lt;=5) | ok=&#36;{ok4b}&#96;,
  );
  console.log(
    &#96;  [4c] Stable-reset (2 instant drops then 1 stable): delays=&#36;{delays.join('-&gt;')} (expected 40-&gt;80-&gt;40) | reconnected=&#36;{reachedConn4} | ok=&#36;{ok4c}&#96;,
  );
  return pass;
}

// ─── Task 5 (Bai 9.3): 18-Byte Binary Telemetry &amp; Gateway Guardrails ─────────
async function runTask5() {
  const port = 19193;
  const stack = await startStack(port, {
    heartbeatMs: 5000,
    maxPayloadBytes: 4096,
    maxAudioBytes: 4096,
  });

  const dashboard = await connectDashboard(port, 1);
  const receivedTele = [];
  dashboard.on('maker:device:telemetry', (ev) =&gt; receivedTele.push(ev));

  try {
    await new Promise((r) =&gt; dashboard.emit('maker:device:join', 1, r));

    // [5a] 18-byte binary telemetry round-trip + bridge
    const sample = { temp: 25.3, hum: 60.5, rssi: -58, battery: 87, uptime: 3600, seq: 42 };
    const jsonBytes = Buffer.byteLength(JSON.stringify({ t: 'telemetry', ...sample }), 'utf8');
    const binBuf = encodeBinaryTelemetry(sample);
    const headerOk = binBuf.byteLength === BIN_TELEMETRY_BYTES &amp;&amp; binBuf[0] === BIN_MAGIC_TELEMETRY &amp;&amp; binBuf[1] === BIN_TELEMETRY_VERSION;
    let decoded = null;
    try {
      decoded = decodeBinaryTelemetry(binBuf);
    } catch {}
    const roundTripOk =
      Boolean(decoded) &amp;&amp;
      decoded.temp === 25.3 &amp;&amp;
      decoded.hum === 60.5 &amp;&amp;
      decoded.rssi === -58 &amp;&amp;
      decoded.battery === 87 &amp;&amp;
      decoded.uptime === 3600 &amp;&amp;
      decoded.seq === 42;

    const ws1 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    });
    const ws1Errors = [];
    ws1.on('message', (raw, isBin) =&gt; {
      if (isBin) return;
      try {
        const m = JSON.parse(raw.toString('utf8'));
        if (m.t === 'error') ws1Errors.push(m);
      } catch {}
    });
    await new Promise((r) =&gt; ws1.once('open', r));
    await sleep(30);

    ws1.send(binBuf, { binary: true });
    await sleep(80);
    const binBridgeEv = receivedTele.find((e) =&gt; e.format === 'binary' &amp;&amp; e.deviceId === 1);
    const binBridgedOk = Boolean(binBridgeEv &amp;&amp; binBridgeEv.payload?.temp === 25.3 &amp;&amp; binBridgeEv.payload?.seq === 42);
    const ok5a = headerOk &amp;&amp; roundTripOk &amp;&amp; binBridgedOk;

    // [5b] Malformed JSON must be ignored without closing the link
    ws1.send('{not-valid-json');
    await sleep(50);
    const linkOpenAfterMalformed = ws1.readyState === WebSocket.OPEN;
    if (linkOpenAfterMalformed) {
      ws1.send(JSON.stringify({ t: 'telemetry', temp: 26.1, rssi: -55, uptime: 3601 }));
    }
    await sleep(80);
    const validAfterMalformed = receivedTele.some((e) =&gt; e.format === 'json' &amp;&amp; e.payload?.temp === 26.1);
    const malformedCount = stack.gateway.getStats().malformedFramesIgnored;
    const ok5b = linkOpenAfterMalformed &amp;&amp; validAfterMalformed &amp;&amp; malformedCount &gt;= 1;

    // [5c] Audio cap (4096 B) -&gt; JSON error + keep open; maxPayload (4096 B) -&gt; close 1009
    if (ws1.readyState === WebSocket.OPEN) {
      const audioChunk = Buffer.concat([Buffer.from([BIN_MAGIC_AUDIO]), Buffer.alloc(2048, 0x11)]);
      ws1.send(audioChunk, { binary: true });
      ws1.send(audioChunk, { binary: true });
      ws1.send(audioChunk, { binary: true }); // 6144 B &gt; 4096 B -&gt; trigger reset
      await sleep(80);
    }
    const audioErr = ws1Errors.find((e) =&gt; e.scope === 'audio' &amp;&amp; e.msg === 'turn too long, buffer reset');
    const audioLinkOpen = ws1.readyState === WebSocket.OPEN;
    const audioResets = stack.gateway.getStats().audioResets;

    const ws2 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_2', 'x-device-secret': SECRET_2 },
    });
    await new Promise((r) =&gt; ws2.once('open', r));
    let oversizedCode = 0;
    const ws2Closed = new Promise((r) =&gt; {
      ws2.once('close', (code) =&gt; {
        oversizedCode = code;
        r();
      });
    });
    ws2.send(Buffer.alloc(6000, 0x22), { binary: true });
    await Promise.race([ws2Closed, sleep(200)]);
    const oversizedClose = oversizedCode;

    ws1.terminate();
    ws2.terminate();
    await sleep(30);

    const ok5c = Boolean(audioErr) &amp;&amp; audioLinkOpen &amp;&amp; audioResets &gt;= 1 &amp;&amp; oversizedClose === 1009;
    const pass = ok5a &amp;&amp; ok5b &amp;&amp; ok5c;
    console.log(&#96;--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(
      &#96;  [5a] Binary telemetry: binBytes=&#36;{binBuf.byteLength}B (expected 18B, vs JSON &#36;{jsonBytes}B) | headerOk=&#36;{headerOk} | roundTripOk=&#36;{roundTripOk} | bridgedOk=&#36;{binBridgedOk} | ok=&#36;{ok5a}&#96;,
    );
    console.log(
      &#96;  [5b] Malformed JSON guardrail: linkKeptOpen=&#36;{linkOpenAfterMalformed} | malformedIgnored=&#36;{malformedCount} | validAfter=&#36;{validAfterMalformed} | ok=&#36;{ok5b}&#96;,
    );
    console.log(
      &#96;  [5c] Size caps: audioResetErr=&#36;{Boolean(audioErr)} | audioLinkOpen=&#36;{audioLinkOpen} | oversizedClose=&#36;{oversizedClose} (expected 1009) | ok=&#36;{ok5c}&#96;,
    );
    return pass;
  } finally {
    dashboard.disconnect();
    await stack.stop();
  }
}

// ─── Task 6 (Bai 9.4 &amp; 9.5): Bridge Auth, Atomic Command Flush &amp; Transport Audit
async function runTask6() {
  const port = 19194;
  const commandStore = createCommandStore({
    dbDelayMs: 25,
    initialCommands: [
      { id: 501, deviceId: 1, type: 'move', payload: { step: 1 }, status: 'PENDING' },
      { id: 502, deviceId: 1, type: 'move', payload: { step: 2 }, status: 'PENDING' },
      { id: 503, deviceId: 1, type: 'led', payload: { on: true }, status: 'PENDING' },
    ],
  });
  const stack = await startStack(port, { heartbeatMs: 5000, commandStore });

  const anSock = await connectDashboard(port, 1);
  const binhSock = await connectDashboard(port, 2);
  const strangerSock = await connectDashboard(port, 3);

  const anEvents = [];
  const binhEvents = [];
  const strangerEvents = [];
  anSock.on('maker:device:telemetry', (e) =&gt; anEvents.push(e));
  binhSock.on('maker:device:telemetry', (e) =&gt; binhEvents.push(e));
  strangerSock.on('maker:device:telemetry', (e) =&gt; strangerEvents.push(e));

  const dev1Client = createRawDeviceClient({
    url: &#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;,
    headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    sendHelloOnOpen: true,
    baseMs: 50,
    maxMs: 200,
  });
  let dev2Ws = null;

  try {
    // Ca 3 user cung xin join ca thiet bi 1 va 2
    await Promise.all([
      new Promise((r) =&gt; anSock.emit('maker:device:join', 1, r)),
      new Promise((r) =&gt; anSock.emit('maker:device:join', 2, r)),
      new Promise((r) =&gt; binhSock.emit('maker:device:join', 1, r)),
      new Promise((r) =&gt; binhSock.emit('maker:device:join', 2, r)),
      new Promise((r) =&gt; strangerSock.emit('maker:device:join', 1, r)),
      new Promise((r) =&gt; strangerSock.emit('maker:device:join', 2, r)),
    ]);

    // [6b] Kiem nguoi la gui command truoc khi bo 1 len
    const strangerCmdAck = await new Promise((r) =&gt;
      strangerSock.emit('maker:device:command', { deviceId: 1, type: 'reboot', payload: {} }, r),
    );
    const strangerCmdBlocked = strangerCmdAck?.ok === false &amp;&amp; strangerCmdAck?.error === 'forbidden';

    // Bo 1 va bo 2 noi len (bo 1 tu dong gui hello -&gt; kich hoat flush 3 lenh PENDING #501..#503!)
    const dev1Opened = new Promise((r) =&gt; {
      const check = setInterval(() =&gt; {
        if (dev1Client.getSocket()?.readyState === WebSocket.OPEN) {
          clearInterval(check);
          r();
        }
      }, 15);
    });
    dev1Client.start();
    dev2Ws = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_2', 'x-device-secret': SECRET_2 },
    });
    const dev2Opened = new Promise((r) =&gt; {
      if (dev2Ws.readyState === WebSocket.OPEN) r();
      else dev2Ws.once('open', r);
    });
    await Promise.all([dev1Opened, dev2Opened]);
    await sleep(160);

    // [6a] Bo 1 gui 1 JSON telemetry + 1 binary telemetry; Bo 2 gui 1 JSON telemetry
    dev1Client.sendJson({ t: 'telemetry', temp: 24.5, hum: 55, rssi: -60, battery: 90, uptime: 100, seq: 1 });
    const binFrame = encodeBinaryTelemetry({ temp: 24.8, hum: 56, rssi: -59, battery: 90, uptime: 101, seq: 2 });
    if (binFrame.byteLength === BIN_TELEMETRY_BYTES) {
      dev1Client.sendBinary(binFrame);
    }
    dev2Ws.send(JSON.stringify({ t: 'telemetry', temp: 28.0, hum: 62, rssi: -64, battery: 75, uptime: 200, seq: 1 }));
    await sleep(120);

    const anOnlyDev1 = anEvents.length === 2 &amp;&amp; anEvents.every((e) =&gt; e.deviceId === 1);
    const formatsSeen = [...new Set(anEvents.map((e) =&gt; e.format))].sort().join('+');
    const binhOnlyDev2 = binhEvents.length === 1 &amp;&amp; binhEvents.every((e) =&gt; e.deviceId === 2);
    const strangerLeak = strangerEvents.length;
    const ok6a = anOnlyDev1 &amp;&amp; formatsSeen === 'binary+json' &amp;&amp; binhOnlyDev2 &amp;&amp; strangerLeak === 0;

    // Kiem so luong lenh #501, #502, #503 bo 1 da nhan
    const cmds = dev1Client.getStats().receivedCommands;
    const counts = new Map();
    for (const c of cmds) counts.set(c.id, (counts.get(c.id) || 0) + 1);
    const summary = [501, 502, 503].map((id) =&gt; &#96;#&#36;{id}x&#36;{counts.get(id) || 0}&#96;).join(' ');
    const exactOnce = cmds.length === 3 &amp;&amp; counts.get(501) === 1 &amp;&amp; counts.get(502) === 1 &amp;&amp; counts.get(503) === 1;
    const ok6b = strangerCmdBlocked &amp;&amp; exactOnce;

    // [6c] Platform transport decision audit (Bai 9.5)
    const cases = [
      {
        input: { id: 'web-dashboard', platform: 'browser', hasOfficialSocketIoClient: true, needsRealtime: true, streamsRawBinaryAudio: false, constrainedMcu: false },
        expected: 'socket.io',
      },
      {
        input: { id: 'raspberry-pi-kiosk', platform: 'node-rpi', hasOfficialSocketIoClient: true, needsRealtime: true, streamsRawBinaryAudio: false, constrainedMcu: false },
        expected: 'socket.io',
      },
      {
        input: { id: 'mobile-app-ios-android', platform: 'mobile', hasOfficialSocketIoClient: true, needsRealtime: true, streamsRawBinaryAudio: false, constrainedMcu: false },
        expected: 'socket.io',
      },
      {
        input: { id: 'esp32-voice-sensor', platform: 'esp32', hasOfficialSocketIoClient: false, needsRealtime: true, streamsRawBinaryAudio: true, constrainedMcu: true },
        expected: 'raw-ws-bridge',
      },
      {
        input: { id: 'water-meter-5min', platform: 'esp32', hasOfficialSocketIoClient: false, needsRealtime: false, streamsRawBinaryAudio: false, constrainedMcu: true, intervalSec: 300 },
        expected: 'http-polling',
      },
    ];
    let auditCorrect = 0;
    const wrongIds = [];
    for (const c of cases) {
      const res = recommendClientTransport(c.input);
      if (res?.transport === c.expected) auditCorrect += 1;
      else wrongIds.push(&#96;&#36;{c.input.id}-&gt;&#36;{res?.transport}&#96;);
    }
    const ok6c = auditCorrect === cases.length;

    const pass = ok6a &amp;&amp; ok6b &amp;&amp; ok6c;
    console.log(&#96;--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(
      &#96;  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=&#36;{anOnlyDev1} | formats=&#36;{formatsSeen || 'none'} | binhOnlyDev2=&#36;{binhOnlyDev2} | strangerLeak=&#36;{strangerLeak} | ok=&#36;{ok6a}&#96;,
    );
    console.log(
      &#96;  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=&#36;{strangerCmdBlocked} | delivered=&#36;{summary} (total=&#36;{cmds.length}, expected=3) | ok=&#36;{ok6b}&#96;,
    );
    console.log(
      &#96;  [6c] Transport audit (Bai 9.5): matched=&#36;{auditCorrect}/5&#36;{wrongIds.length ? &#96; (sai: &#36;{wrongIds.join(', ')})&#96; : ''} | ok=&#36;{ok6c}&#96;,
    );
    return pass;
  } finally {
    dev1Client.stop();
    if (dev2Ws) dev2Ws.terminate();
    anSock.disconnect();
    binhSock.disconnect();
    strangerSock.disconnect();
    await stack.stop();
  }
}

async function main() {
  const mode = process.argv[2] || 'all';
  if (mode === '3') {
    const ok = await runTask3();
    process.exit(ok ? 0 : 1);
  }
  if (mode === '4') {
    const ok = await runTask4();
    process.exit(ok ? 0 : 1);
  }
  if (mode === '5') {
    const ok = await runTask5();
    process.exit(ok ? 0 : 1);
  }
  if (mode === '6') {
    const ok = await runTask6();
    process.exit(ok ? 0 : 1);
  }

  const header =
    mode === 'diagnose'
      ? '=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 9 (CHUONG 9) ==='
      : '=== NGHIEM THU TOAN BO LAB CHUONG 9 (Tasks 3-6) ===';
  console.log(header);
  console.log('');

  let passed = 0;
  if (await runTask3()) passed += 1;
  console.log('');
  if (await runTask4()) passed += 1;
  console.log('');
  if (await runTask5()) passed += 1;
  console.log('');
  if (await runTask6()) passed += 1;
  console.log('');

  const footer =
    mode === 'diagnose'
      ? &#96;=== KET QUA CHAN DOAN: &#36;{passed}/4 nhiem vu PASS (can sua cac muc FAIL o Tasks 3-6) ===&#96;
      : &#96;=== TONG KET NGHIEM THU: &#36;{passed}/4 nhiem vu PASS ===&#96;;
  console.log(footer);
  process.exit(mode === 'diagnose' ? 0 : passed === 4 ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error('LOI KHONG MONG DOI:', err);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Step 1 — Prepare your workspace and verify starter files:</strong> Run all commands from the <strong>workspace root</strong>. The 📦 block above created that root (<code>lab-io-9/</code>) with every starter file; now install the exact pinned versions below. You will edit only <code>chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code> (Task 2) and <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code> (Tasks 3–6) — never edit <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash"># 1) If starting in a fresh directory without node_modules:
npm init -y &amp;&amp; npm i ws@8.21.2 socket.io@4.8.3 socket.io-client@4.8.3

# 2) Verify Node version and starter files from workspace root:
node -v
ls -la chay/io-lab-9/khoi-dau

# Workspace layout:
# chay/io-lab-9/khoi-dau/
# ├── do-giao-thuc.mjs     (Task 2 starter with 3 TODOs — ports 19195-19198, EDIT IN TASK 2)
# ├── device-gateway.mjs   (broken Sprint 9 gateway &amp; client — EDIT IN TASKS 3-6)
# ├── chay-gateway.mjs     (standalone gateway on port 19191 for manual curl proof in Task 3)
# └── kiem-thu.mjs         (diagnostic &amp; acceptance harness — ports 19191-19194, do not edit)</code></pre>

<p><strong>Step 2 — Inspect the exported functions in the starter module before editing:</strong> Open <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code> and locate each exported entry point mapped to Tasks 3–6:</p>
<pre><code class="language-javascript">// File to inspect &amp; edit in Tasks 3-6: chay/io-lab-9/khoi-dau/device-gateway.mjs
// Shared constants &amp; helpers (already implemented):
//   BIN_MAGIC_TELEMETRY = 0x01, BIN_MAGIC_AUDIO = 0x02,
//   BIN_TELEMETRY_VERSION = 1,  BIN_TELEMETRY_BYTES = 18,
//   sha256Hex(raw), createCommandStore({ dbDelayMs, initialCommands })
//
// Exported functions by task:
//   Task 3 -&gt; verifyDeviceSecret(providedSecret, expectedSha256Hex)
//          -&gt; createDeviceGateway(...) [upgrade auth, single-socket 4001, dual heartbeat, visibility]
//   Task 4 -&gt; computeBackoffDelay(attempt, { baseMs, maxMs, jitterRatio, rng })
//          -&gt; createRawDeviceClient(...) [backoff + jitter + stableResetMs + pong + command dedupe]
//   Task 5 -&gt; encodeBinaryTelemetry(data) / decodeBinaryTelemetry(raw)
//          -&gt; createDeviceGateway(...) [0x01 binary decode, ignore bad JSON, maxPayload 1009, 0x02 audio cap]
//   Task 6 -&gt; createDeviceGateway(...) [two-way canAccessDevice/canControlDevice, atomic claimPendingCommands]
//          -&gt; recommendClientTransport(target)</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all 4 Sprint 9 incident groups on the untouched starter</h4>
<p><strong>Why this step matters:</strong> In production and during your FPT Software OJT, reproducing every symptom first prevents blind guesswork. Running the diagnostic harness reveals exact security holes, storm bottlenecks, framing failures, and command-duplication races mapped to <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Lessons 9.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">9.5</a>.</p>
<p><strong>What to do:</strong> Run <code>kiem-thu.mjs diagnose</code> before changing any code, and note which broken lines in <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code> cause each <code>FAIL</code>. Note why the report below shows <code>0/4 PASS</code> with labels <code>Task 3</code>–<code>Task 6</code> even though you are in Task 1: the 5 tickets split into Ticket 1 = measurement (<strong>Task 2</strong>, outside <code>diagnose</code>) and Tickets 2–5 = the <strong>4 incident groups</strong> that you will fix one by one in <strong>Tasks 3–6</strong>.</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (untouched starter):</strong></p>
<div class="out">=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 9 (CHUONG 9) ===

--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): FAIL ---
  [3a] Auth &amp; single-socket: secretCheck=false | spoof=101 | badSecret=101 | staleClose=0 | onlineAfterReplace=true | ok=false
  [3b] Dual heartbeat: wsPing=false | jsonPing=false | healthyAlive=true | frozenDropped=false | hbDrops&gt;=1=false | ok=false
  [3c] Reconnect visibility: tracked=false | reconnects&gt;=3=false | hasGapMs=false | flapping=false | ok=false

--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): FAIL ---
  [4a] Backoff + cap + jitter: mid=1000,1000,1000,1000,1000,1000,1000 | at3=[1000..1000] (expected 3200..4800) | ok=false
  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=1 (&gt;=5) | maxPerBucket=20 (&lt;=5) | ok=false
  [4c] Stable-reset (2 instant drops then 1 stable): delays=40-&gt;40-&gt;40 (expected 40-&gt;80-&gt;40) | reconnected=true | ok=false

--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): FAIL ---
  [5a] Binary telemetry: binBytes=71B (expected 18B, vs JSON 87B) | headerOk=false | roundTripOk=true | bridgedOk=false | ok=false
  [5b] Malformed JSON guardrail: linkKeptOpen=false | malformedIgnored=0 | validAfter=false | ok=false
  [5c] Size caps: audioResetErr=false | audioLinkOpen=false | oversizedClose=0 (expected 1009) | ok=false

--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): FAIL ---
  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=false | formats=json | binhOnlyDev2=false | strangerLeak=2 | ok=false
  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=false | delivered=#501x2 #502x2 #503x2 (total=8, expected=3) | ok=false
  [6c] Transport audit (Bai 9.5): matched=2/5 (sai: web-dashboard-&gt;raw-ws-bridge, esp32-voice-sensor-&gt;socket.io, water-meter-5min-&gt;socket.io) | ok=false

=== KET QUA CHAN DOAN: 0/4 nhiem vu PASS (can sua cac muc FAIL o Tasks 3-6) ===</div>
<p>Notice two especially dramatic production bugs right in that output: in <code>[3a]</code>, spoofing <code>?deviceId=1</code> returns <code>101</code> (upgrade succeeded with zero secret!); and in <code>[6b]</code>, <code>delivered=#501x2 #502x2 #503x2 (total=8, expected=3)</code> shows BOTH the unauthorized stranger's <code>reboot</code> command slipping in AND every queued command executing <strong>twice</strong> because <code>connection</code> and <code>hello</code> race over <code>findPendingAsync</code>!</p>
<p><strong>Done when:</strong> You see <code>0/4 nhiem vu PASS</code> matching the lines above and have mapped every sub-check (<code>3a–3c</code>, <code>4a–4c</code>, <code>5a–5c</code>, <code>6a–6c</code>) to its <code>TODO</code> in <code>device-gateway.mjs</code>.</p>

<h4>Task 2 — Measure wire bytes, binary framing, the <code>EIO=3</code> trap, and hand-written <code>EIO=4</code></h4>
<p><strong>Why this step matters:</strong> Never debate protocol overhead by gut feeling. <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Lesson 9.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-9-3-framing">9.3</a>, and <a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">9.5</a> debunked the common myth that Socket.IO bloats JSON telemetry by 60%: the real difference is binary streaming (double frames) and MCU ergonomics, plus the notorious <code>EIO=3</code> default in <code>Links2004/arduinoWebSockets</code>.</p>
<p><strong>What to do:</strong> Open <code>chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code> and complete the three marked spots (<code>TODO 2a</code>, <code>TODO 2b</code>, <code>TODO 2c</code>):
<ol>
<li><strong><code>TODO 2a</code> — <code>encodeTelemetry18</code> &amp; <code>decodeTelemetry18</code>:</strong> Pack <code>{ temp, hum, rssi, battery, uptime, seq }</code> into an 18-byte Little-Endian <code>Buffer</code> (<code>[0]</code> magic <code>0x01</code>, <code>[1]</code> version <code>1</code>, <code>[2..5]</code> <code>FloatLE</code> temp, <code>[6..9]</code> <code>FloatLE</code> hum, <code>[10]</code> <code>Int8</code> rssi, <code>[11]</code> <code>UInt8</code> battery, <code>[12..15]</code> <code>UInt32LE</code> uptime, <code>[16..17]</code> <code>UInt16LE</code> seq) and decode it back cleanly.</li>
<li><strong><code>TODO 2b</code> — <code>probeEio3Trap(port)</code>:</strong> Call <code>fetch(&#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=3&amp;transport=polling&#96;)</code> and return <code>{ status, body }</code> to reproduce what happens when Arduino's <code>SocketIOclient.begin()</code> hits a Socket.IO v4 server.</li>
<li><strong><code>TODO 2c</code> — <code>runHandwrittenEio4Client(port)</code>:</strong> Open a raw <code>ws</code> client to <code>ws://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket</code>, respond to Engine.IO <code>0{...}</code> with <code>40{"userId":1}</code>, respond to Socket.IO <code>40{...}</code> with <code>42["maker:device:join",1]</code>, answer ping <code>2</code> with <code>3</code>, and record the received <code>42["maker:device:telemetry",...]</code> frame.</li>
</ol>
Run the script and inspect all four measurements:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code></pre>
<p><strong>Expected output (after completing <code>TODO 2a–2c</code>):</strong></p>
<div class="out">=== [Task 2] DO THUC TE GIAO THUC CHUONG 9 (Bai 9.1, 9.3, 9.5) ===

--- Thi nghiem A1 (Bai 9.1): 10 tin telemetry JSON tren proxy TCP ---
  raw ws    | bat tay TX=224B RX=129B | 10 telemetry TX=580B (58 B/tin, 10 khung)
  socket.io | bat tay TX=280B RX=272B | 10 telemetry TX=580B (58 B/tin, 10 khung)
  ket luan  | cung_co_tin_telemetry=true (chenh_bat_tay_RX=+143B 1 lan duy nhat)

--- Thi nghiem A2 (Bai 9.1 &amp; 9.3): 1 giay PCM (16 khoi x 2048B = 32768B) ---
  raw ws sendBIN         | TX=32944B | frames=18 | overhead=+0.5%
  socket.io Buffer       | TX=33730B | frames=34 | overhead=+2.9%
  socket.io JSON base64  | TX=44178B | frames=18 | overhead=+34.8%

--- Thi nghiem B (Bai 9.3): JSON vs Custom Binary 18 B (6 truong cam bien) ---
  JSON text      | payload=87B (+6B WS mask=93B) | 1Hz=7.66 MB/ngay | 20Hz=153.26 MB/ngay
  Binary 18B     | payload=18B (+6B WS mask=24B) | 1Hz=1.98 MB/ngay | 20Hz=39.55 MB/ngay
  ti le &amp; kiem   | ratio=4.83x nho hon | roundTripOk=true | hex=01016666ca4100007242c657100e00002a00

--- Thi nghiem C (Bai 9.5): Co goi socket.io-client, bay EIO=3 &amp; EIO=4 viet tay ---
  bundle 4.8.3   | socket.io.min.js=46822B | gzip=14705B
  bay EIO=3      | HTTP=400 | body={"code":5,"message":"Unsupported protocol version"}
  EIO=4 raw ws   | RX 0{OPEN} -&gt; TX 40{"userId":1} -&gt; RX 40{CONNECTED} -&gt; TX 42["maker:device:join",1] -&gt; RX 42["maker:device:telemetry",{"deviceId":1,"temp":25.3,"rssi":-58}]

=== HOAN TAT DO THUC TE TASK 2 ===</div>
<p>Look at what those numbers settle immediately: (1) JSON telemetry is <strong>58 B/message identically</strong> on raw <code>ws</code> and Socket.IO (<code>cung_co_tin_telemetry=true</code>) — only the one-time handshake differs by +143 B; (2) binary PCM streaming is where raw <code>ws</code> shines (<code>18</code> frames / <code>+0.5%</code> vs. Socket.IO's <code>34</code> double frames / <code>+2.9%</code> vs. base64's <code>+34.8%</code>); (3) 18-byte binary cuts telemetry bandwidth <strong>4.83&times;</strong> (meaningful at 20 Hz: 153.26 MB &rarr; 39.55 MB/day, optional at 1 Hz: 7.66 MB/day); and (4) <code>socket.io.min.js</code> is only ~14.7 KB gzipped, while <code>EIO=3</code> fails immediately with HTTP 400 code 5.</p>
<p><strong>Done when:</strong> Comparing every line except <code>bundle 4.8.3 ... gzip=</code> via <code>diff -u &lt;(node chay/io-lab-9/khoi-dau/do-giao-thuc.mjs | grep -v 'gzip=') &lt;(grep -v 'gzip=' chay/io-lab-9/giai/task2-do-giao-thuc.txt)</code> exits with code <code>0</code> (on Windows, filter out <code>gzip=</code> with <code>findstr /v "gzip="</code> then run <code>fc</code>), confirming <code>58 B/tin</code>, <code>18</code> vs. <code>34</code> PCM frames, <code>4.83x</code> binary savings with <code>roundTripOk=true</code>, <code>HTTP=400</code> on <code>EIO=3</code>, and the full 5-step <code>EIO=4</code> trace. On the <code>bundle 4.8.3</code> line, verify <code>socket.io.min.js=46822B</code> matches exactly; a few-byte difference on <code>gzip=</code> (around <code>14705B</code>) across OS zlib builds is normal and is <strong>not</strong> an error.</p>

<h4>Task 3 — Fix upgrade auth, single-socket replacement, dual heartbeat &amp; flapping visibility</h4>
<p><strong>Why this step matters:</strong> Because raw <code>ws</code> gives you zero built-in authentication, heartbeat, or connection lifecycle tracking (<a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Lesson 9.1</a> &amp; <a href="/courses/socket-io/learn?lessonSlug=io-9-2-reconnect">9.2</a>), you must build the four server-side safety nets yourself.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>, fix three areas:
<ol>
<li><strong><code>verifyDeviceSecret(providedSecret, expectedSha256Hex)</code>:</strong> Validate non-empty string and 64-hex-char hash, hash <code>providedSecret</code> with <code>crypto.createHash('sha256')</code>, and compare bytes with <code>crypto.timingSafeEqual</code>.</li>
<li><strong>Upgrade auth &amp; single-socket invariant inside <code>createDeviceGateway</code>:</strong> In <code>onUpgrade</code>, require BOTH <code>x-device-key</code> and <code>x-device-secret</code> headers (remove the insecure <code>?deviceId=</code> fallback!) and reject invalid credentials with <code>HTTP/1.1 401 Unauthorized</code> + <code>socket.destroy()</code>. When a board reconnects while an old socket is still in <code>connections</code>, delete the old entry first, close the stale socket with code <code>4001</code>, and in <code>ws.on('close')</code> only delete/emit <code>OFFLINE</code> if <code>connections.get(device.deviceId) === conn</code>.</li>
<li><strong>Dual heartbeat &amp; visibility:</strong> Every <code>heartbeatMs</code>, check each connection: if <code>!conn.alive</code>, increment <code>heartbeatDrops</code> and call <code>conn.ws.terminate()</code>; otherwise set <code>conn.alive = false</code>, send JSON <code>{"t":"ping"}</code> AND call <code>conn.ws.ping()</code>. Mark <code>conn.alive = true</code> on <code>ws.on('pong')</code> and on every incoming message. Track <code>{ connectCount, reconnectCount, lastConnectAt, lastGapMs, flapping }</code> in <code>visibility</code> (set <code>flapping = reconnectCount &gt;= flappingThreshold &amp;&amp; gapMs !== null &amp;&amp; gapMs &lt;= flappingGapMs</code>).</li>
</ol>
Verify Task 3 in isolation:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): PASS ---
  [3a] Auth &amp; single-socket: secretCheck=true | spoof=401 | badSecret=401 | staleClose=4001 | onlineAfterReplace=true | ok=true
  [3b] Dual heartbeat: wsPing=true | jsonPing=true | healthyAlive=true | frozenDropped=true | hbDrops&gt;=1=true | ok=true
  [3c] Reconnect visibility: tracked=true | reconnects&gt;=3=true | hasGapMs=true | flapping=true | ok=true</div>
<p><strong>Mini-step — Prove upgrade auth by hand outside <code>kiem-thu.mjs</code>:</strong> Don't rely blindly on an automated test harness. Start the standalone gateway in Terminal 1, then send three raw RFC 6455 HTTP upgrade requests with <code>curl -i</code> in Terminal 2 (tip: try Case 1 once <em>before</em> your fix to watch the broken starter dangerously answer <code>HTTP/1.1 101 Switching Protocols</code> with zero secret, then run all three cases <em>after</em> your fix; stop Terminal 1 with <code>Ctrl+C</code> when done):</p>
<pre><code class="language-bash"># Terminal 1: start standalone gateway on 127.0.0.1:19191
node chay/io-lab-9/khoi-dau/chay-gateway.mjs

# Terminal 2 — Case 1: spoof ?deviceId=1 with NO secret headers (must return 401 after fix)
curl --noproxy 127.0.0.1 -i -s --max-time 1 --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" "http://127.0.0.1:19191/device-ws?deviceId=1"

# Terminal 2 — Case 2: valid X-Device-Key but wrong X-Device-Secret (must return 401)
curl --noproxy 127.0.0.1 -i -s --max-time 1 --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" -H "X-Device-Key: mk_lab_1" -H "X-Device-Secret: sai-mat-khau" "http://127.0.0.1:19191/device-ws"

# Terminal 2 — Case 3: valid X-Device-Key + X-Device-Secret (must return 101 Switching Protocols)
curl --noproxy 127.0.0.1 -i -s --max-time 1 --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" -H "X-Device-Key: mk_lab_1" -H "X-Device-Secret: sec_labflow_esp32_board1_24bytes" "http://127.0.0.1:19191/device-ws"</code></pre>
<p><strong>Expected output (after Task 3 fix — note <code>--max-time 1</code> exits once upgrade stays open on Case 3):</strong></p>
<div class="out">=== 1) Spoof ?deviceId=1 (khong co header bi mat) ===
HTTP/1.1 401 Unauthorized
Connection: close

=== 2) Sai X-Device-Secret ===
HTTP/1.1 401 Unauthorized
Connection: close

=== 3) Dung X-Device-Key + X-Device-Secret ===
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=</div>
<p><strong>Done when:</strong> Task 3 prints <code>PASS</code> with <code>spoof=401</code>, <code>badSecret=401</code>, <code>staleClose=4001</code>, <code>wsPing=true</code>, <code>jsonPing=true</code>, <code>frozenDropped=true</code>, and <code>flapping=true</code>, AND your manual <code>curl -i</code> probes against <code>chay-gateway.mjs</code> record <code>HTTP/1.1 401 Unauthorized</code> for Cases 1–2 and <code>HTTP/1.1 101 Switching Protocols</code> for Case 3.</p>

<h4>Task 4 — Build manual exponential backoff + &plusmn;20% jitter + stable-reset client</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-2-reconnect">Lesson 9.2</a> showed how cuongthai.com's real firmware called <code>ws.setReconnectInterval(3000)</code> (fixed 3 s, zero jitter), causing 300 rebooting boards to lock up the server indefinitely. On raw WebSocket, a disciplined reconnect loop is mandatory.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>, fix two functions:
<ol>
<li><strong><code>computeBackoffDelay(attempt, { baseMs, maxMs, jitterRatio, rng })</code>:</strong> Compute <code>exp = Math.min(baseMs * Math.pow(2, Math.max(0, attempt - 1)), maxMs)</code>, apply symmetric jitter <code>1 + (rng() * 2 - 1) * jitterRatio</code>, and return <code>Math.max(1, Math.round(exp * factor))</code>.</li>
<li><strong><code>createRawDeviceClient</code>:</strong>
  <ul>
    <li>Follow <strong>Rule 4 of Lesson 9.2</strong>: do NOT reset <code>attempt = 0</code> immediately in <code>sock.on('open')</code>! Instead, start a <code>stableTimer = setTimeout(() =&gt; { attempt = 0; }, stableResetMs)</code>, and clear <code>stableTimer</code> on <code>close</code>/<code>stop</code> so instant drops keep growing the backoff delay.</li>
    <li>Answer application-level <code>{"t":"ping"}</code> with <code>{"t":"pong"}</code> when <code>autoPong &amp;&amp; !ignorePing</code>.</li>
    <li>(Also add <code>seenCommandIds = new Set()</code> to deduplicate repeated command IDs — you will rely on this defense-in-depth in Task 6!)</li>
  </ul>
</li>
</ol>
Verify Task 4:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): PASS ---
  [4a] Backoff + cap + jitter: mid=1000,2000,4000,8000,16000,30000,30000 | at3=[3200..4800] (expected 3200..4800) | ok=true
  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=8 (&gt;=5) | maxPerBucket=4 (&lt;=5) | ok=true
  [4c] Stable-reset (2 instant drops then 1 stable): delays=40-&gt;80-&gt;40 (expected 40-&gt;80-&gt;40) | reconnected=true | ok=true</div>
<p><strong>Done when:</strong> Task 4 prints <code>PASS</code> with backoff capped at <code>30000</code>, storm spread across <code>8</code> buckets (<code>maxPerBucket=4</code>, down from <code>20</code>), and live delays <code>40-&gt;80-&gt;40</code> proving instant drops grow backoff while healthy connections reset it.</p>

<h4>Task 5 — Implement 18-byte binary telemetry framing and gateway guardrails</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-3-framing">Lesson 9.3</a> explains both sides of framing: when frequency exceeds ~10 msg/s (or when streaming PCM audio), binary framing saves ~5&times; bandwidth; and on the server side, a production gateway must survive corrupted frames and cap frame/audio memory without crashing.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>:
<ol>
<li><strong><code>encodeBinaryTelemetry</code> &amp; <code>decodeBinaryTelemetry</code>:</strong> Implement the exact 18-byte Little-Endian binary layout (<code>0x01</code>, version <code>1</code>, <code>FloatLE</code> temp/hum, <code>Int8</code> rssi, <code>UInt8</code> battery, <code>UInt32LE</code> uptime, <code>UInt16LE</code> seq) and validate byte length + magic/version on decode.</li>
<li><strong>Binary routing in <code>createDeviceGateway</code>:</strong> In <code>ws.on('message', (data, isBinary) =&gt; ...)</code>:
  <ul>
    <li>When <code>isBinary</code> and <code>buf[0] === BIN_MAGIC_TELEMETRY</code>: decode with <code>decodeBinaryTelemetry(buf)</code> inside <code>try/catch</code> and bridge via <code>emitToConsole(conn.deviceId, 'maker:device:telemetry', { deviceId: conn.deviceId, format: 'binary', payload })</code>.</li>
    <li>When <code>isBinary</code> and <code>buf[0] === BIN_MAGIC_AUDIO</code>: track <code>conn.audioBytes += buf.byteLength - 1</code>; if adding the chunk exceeds <code>maxAudioBytes</code>, reset <code>conn.audioBytes = 0</code>, increment <code>audioResets</code>, send <code>{"t":"error","scope":"audio","msg":"turn too long, buffer reset"}</code>, and keep the connection <strong>OPEN</strong>.</li>
  </ul>
</li>
<li><strong>Malformed JSON &amp; <code>maxPayload</code> guardrails:</strong> Pass <code>maxPayload: maxPayloadBytes</code> into <code>new WebSocketServer({ noServer: true, maxPayload: maxPayloadBytes })</code> so oversized frames automatically close with RFC 6455 code <code>1009</code>. In the text-frame <code>catch</code> block, remove <code>ws.close(1002)</code> — simply increment <code>malformedFramesIgnored</code> and <code>return</code>.</li>
</ol>
Verify Task 5:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): PASS ---
  [5a] Binary telemetry: binBytes=18B (expected 18B, vs JSON 87B) | headerOk=true | roundTripOk=true | bridgedOk=true | ok=true
  [5b] Malformed JSON guardrail: linkKeptOpen=true | malformedIgnored=1 | validAfter=true | ok=true
  [5c] Size caps: audioResetErr=true | audioLinkOpen=true | oversizedClose=1009 (expected 1009) | ok=true</div>
<p><strong>Done when:</strong> Task 5 prints <code>PASS</code> with <code>binBytes=18B</code>, <code>linkKeptOpen=true</code> after malformed JSON, <code>audioResetErr=true</code> while keeping the link open, and <code>oversizedClose=1009</code>.</p>

<h4>Task 6 — Lock down the Socket.IO bridge, fix duplicate PENDING commands &amp; audit transport choices</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-4-bridge">Lesson 9.4</a> revealed a subtle production race inside cuongthai.com's real gateway (<code>device.gateway.ts:613-621,1072</code>) where queued <code>PENDING</code> commands arrived <strong>twice</strong> on every reconnect whenever Postgres took 2–5 ms — and <a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">Lesson 9.5</a> established the decision rule for when Socket.IO is still the better tool.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>:
<ol>
<li><strong>Two-way dashboard authorization:</strong> In <code>maker:device:join</code>, validate integer <code>deviceId</code> and call <code>await canAccessDevice(socket.data.userId, deviceId)</code>; if forbidden, return <code>ack?.({ ok: false, error: 'forbidden' })</code> WITHOUT calling <code>socket.join(...)</code>. In <code>maker:device:command</code>, call <code>await canControlDevice(socket.data.userId, deviceId)</code>; if forbidden, return <code>ack?.({ ok: false, error: 'forbidden' })</code> WITHOUT enqueuing or pushing the command.</li>
<li><strong>Fix the duplicate <code>PENDING</code> command flush bug:</strong> Remove the premature <code>flushPendingBroken(conn)</code> call inside <code>wss.on('connection')</code>! Flush queued commands <strong>only once</strong> inside <code>case 'hello':</code> using the atomic <code>await commandStore.claimPendingCommands(conn.deviceId)</code> (equivalent to SQL <code>UPDATE ... SET status='SENT' WHERE status='PENDING' RETURNING *</code>), AND keep <code>seenCommandIds</code> deduplication in <code>createRawDeviceClient</code> as defense-in-depth.</li>
<li><strong>Fix <code>recommendClientTransport(target)</code>:</strong> Return <code>http-polling</code> when <code>!target.needsRealtime || target.intervalSec &gt;= 60</code>; return <code>raw-ws-bridge</code> when <code>target.constrainedMcu || target.streamsRawBinaryAudio || !target.hasOfficialSocketIoClient</code>; otherwise return <code>socket.io</code> (browsers, Node.js/Raspberry Pi, and iOS/Android mobile apps all keep Socket.IO!).</li>
</ol>
Verify Task 6, then run the full Lab 9 acceptance suite:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-9/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 6):</strong></p>
<div class="out">--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): PASS ---
  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=true | formats=binary+json | binhOnlyDev2=true | strangerLeak=0 | ok=true
  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=true | delivered=#501x1 #502x1 #503x1 (total=3, expected=3) | ok=true
  [6c] Transport audit (Bai 9.5): matched=5/5 | ok=true</div>
<p><strong>Done when:</strong> Task 6 prints <code>PASS</code> (<code>strangerLeak=0</code>, <code>formats=binary+json</code>, <code>delivered=#501x1 #502x1 #503x1</code>, <code>matched=5/5</code>) and <code>kiem-thu.mjs all</code> prints <code>4/4 nhiem vu PASS</code> with exit code <code>0</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Using <code>bcrypt</code> for high-entropy device secrets or trusting <code>?deviceId=</code> without a secret.</strong> Two opposite mistakes break IoT gateways in production. Trusting <code>?deviceId=1</code> lets anyone hijack a board's telemetry stream in one line. On the other hand, hashing a 24-byte random device secret with <code>bcrypt</code> (cost 10, ~75 ms CPU per check) turns a 300-board power-recovery wave into a self-inflicted DoS that freezes the Node.js event loop for over 17 seconds (Lesson 9.2). Random 24-byte machine keys have 192 bits of entropy — hash them with SHA-256 and compare with <code>crypto.timingSafeEqual</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Resetting backoff inside <code>ws.on('open')</code> instead of after a stable stay.</strong> If a misbehaving proxy or overloaded backend accepts TCP/WS upgrade and drops the connection 15 ms later, resetting <code>attempt = 0</code> inside <code>open</code> keeps every board hammering the server at <code>baseMs</code> forever. Always reset <code>attempt = 0</code> inside a <code>stableResetMs</code> timer (and cancel that timer on <code>close</code>).</p></div>

<ul>
<li><strong>Symptom:</strong> After a board reconnects quickly, <code>isDeviceOnline(1)</code> suddenly flips to <code>false</code> even though the new socket is open.<br><strong>Cause:</strong> The old socket's <code>close</code> event fires asynchronously <em>after</em> the new socket is stored in <code>connections.set(1, newConn)</code>, and an unconditional <code>connections.delete(1)</code> wipes out the new socket.<br><strong>Fix:</strong> Delete the old connection before closing it with code <code>4001</code>, AND guard the <code>close</code> handler with <code>if (connections.get(deviceId) === conn)</code>.</li>
<li><strong>Symptom:</strong> Running <code>do-giao-thuc.mjs</code> throws <code>ERR_PACKAGE_PATH_NOT_EXPORTED</code> when resolving <code>socket.io-client/dist/socket.io.min.js</code>.<br><strong>Cause:</strong> Socket.IO 4's <code>package.json</code> <code>exports</code> field does not expose <code>./dist/socket.io.min.js</code> directly.<br><strong>Fix:</strong> Resolve <code>socket.io-client/package.json</code> first and join <code>dist/socket.io.min.js</code> via <code>path.join(path.dirname(...), 'dist', 'socket.io.min.js')</code>.</li>
<li><strong>Symptom:</strong> Queued <code>PENDING</code> commands run twice on every reconnect even when the database has only 15–25 ms latency.<br><strong>Cause:</strong> Doing <code>SELECT ... WHERE status='PENDING'</code> &rarr; <code>await</code> &rarr; <code>UPDATE status='SENT'</code> across two overlapping triggers (<code>connection</code> + <code>hello</code>) lets both reads see the same <code>PENDING</code> rows.<br><strong>Fix:</strong> Flush only on <code>hello</code> using an atomic claim (<code>UPDATE ... WHERE status='PENDING' RETURNING *</code>), and deduplicate by <code>cmd.id</code> on the device side.</li>
<li><strong>Symptom:</strong> An Arduino/ESP32 board using <code>Links2004/arduinoWebSockets</code>'s <code>SocketIOclient</code> fails against Socket.IO v4 with HTTP 400 <code>Unsupported protocol version</code>.<br><strong>Cause:</strong> That library defaults to <code>/socket.io/?EIO=3</code>, while Socket.IO v4 requires <code>EIO=4</code> (and enabling <code>allowEIO3: true</code> still breaks v4 <code>CONNECT</code> auth payloads).<br><strong>Fix:</strong> Either pass <code>/socket.io/?EIO=4</code> explicitly if you truly want Socket.IO, or stick with RFC 6455 raw WS + bridge when streaming binary audio.</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Direction of thought (Task 2, 3, 4)</summary>
<p>For <strong>Task 2</strong>, remember that a Little-Endian <code>Buffer</code> is just fixed byte offsets: <code>0</code> (1 B), <code>1</code> (1 B), <code>2</code> (4 B float), <code>6</code> (4 B float), <code>10</code> (1 B signed int), <code>11</code> (1 B unsigned int), <code>12</code> (4 B uint32), <code>16</code> (2 B uint16) &rarr; total <code>18</code> bytes. For <strong>Task 3</strong>, compare two equal-length <code>Buffer</code>s with <code>crypto.timingSafeEqual</code> (never compare raw strings with <code>===</code>), and remember that in <code>ws</code>, <code>ws.on('pong')</code> fires for native RFC 6455 pong frames while JSON <code>{"t":"pong"}</code> arrives inside <code>ws.on('message')</code>. For <strong>Task 4</strong>, symmetric jitter around <code>1.0</code> uses <code>(rng() * 2 - 1) * jitterRatio</code> so <code>rng() = 0</code> gives <code>0.8</code>, <code>0.5</code> gives <code>1.0</code>, and <code>1</code> gives <code>1.2</code>.</p>
</details>

<details><summary>Hint 2 — Key structures (Task 5 &amp; Task 6)</summary>
<p>In <strong>Task 5</strong>, the second argument of <code>ws.on('message', (data, isBinary) =&gt; ...)</code> tells you cleanly whether the incoming RFC 6455 frame is binary (<code>opcode 0x2</code>) or text (<code>opcode 0x1</code>) — inspect <code>buf[0]</code> on binary frames to distinguish telemetry (<code>0x01</code>) from PCM audio chunks (<code>0x02</code>), and set <code>maxPayload: maxPayloadBytes</code> right in <code>new WebSocketServer({ noServer: true, maxPayload: maxPayloadBytes })</code>. In <strong>Task 6</strong>, notice that <code>createCommandStore</code> already gives you <code>claimPendingCommands(deviceId)</code> — it marks <code>PENDING</code> &rarr; <code>SENT</code> synchronously before the simulated DB delay, eliminating the read-then-write race completely.</p>
</details>

<details><summary>Hint 3 — Near-solution snippets for the trickiest spots</summary>
<pre><code class="language-javascript">// 1) Constant-time SHA-256 verification (Task 3a)
const actualBuf = crypto.createHash('sha256').update(providedSecret, 'utf8').digest();
const expectedBuf = Buffer.from(expectedSha256Hex, 'hex');
return actualBuf.length === expectedBuf.length &amp;&amp; crypto.timingSafeEqual(actualBuf, expectedBuf);

// 2) Dual heartbeat loop (Task 3b)
const heartbeatTimer = setInterval(() =&gt; {
  for (const conn of connections.values()) {
    if (!conn.alive) { heartbeatDrops += 1; conn.ws.terminate(); continue; }
    conn.alive = false;
    sendJson(conn, { t: 'ping' });
    try { conn.ws.ping(); } catch {}
  }
}, heartbeatMs);

// 3) Stable-reset timer in createRawDeviceClient (Task 4c)
sock.on('open', () =&gt; {
  stableTimer = setTimeout(() =&gt; { stableTimer = null; attempt = 0; }, stableResetMs);
  if (sendHelloOnOpen) sock.send(JSON.stringify({ t: 'hello', firmware: '1.2.0' }));
});
// On close: if (stableTimer) { clearTimeout(stableTimer); stableTimer = null; }</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead>
<tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
</thead>
<tbody>
<tr><td>Task 1: Complete diagnosis of all 4 Sprint 9 failure groups</td><td>1</td><td><code>kiem-thu.mjs diagnose</code> on untouched starter shows <code>0/4 PASS</code>; every FAIL line mapped to Lessons 9.1–9.5</td></tr>
<tr><td>Task 2: Live TCP proxy, 18 B binary, <code>EIO=3</code> trap &amp; hand-written <code>EIO=4</code></td><td>2</td><td><code>do-giao-thuc.mjs</code> shows <code>58 B/tin</code> match, <code>18 vs 34</code> PCM frames, <code>4.83x</code> binary savings, HTTP 400 on <code>EIO=3</code>, and 5-step <code>EIO=4</code> trace</td></tr>
<tr><td>Task 3: SHA-256 <code>timingSafeEqual</code> auth, <code>4001</code> replace, dual heartbeat &amp; visibility</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>PASS</code> (<code>spoof=401</code>, <code>staleClose=4001</code>, <code>wsPing=true</code>, <code>jsonPing=true</code>, <code>frozenDropped=true</code>, <code>flapping=true</code>)</td></tr>
<tr><td>Task 4: Exponential backoff + &plusmn;20% jitter + storm dispersion + <code>stableResetMs</code></td><td>1.5</td><td><code>kiem-thu.mjs 4</code> prints <code>PASS</code> (cap <code>30000</code>, <code>uniqueBuckets&gt;=5</code>, <code>maxPerBucket&lt;=5</code>, live <code>40-&gt;80-&gt;40</code>)</td></tr>
<tr><td>Task 5: 18-byte binary telemetry + malformed JSON ignore + <code>1009</code> &amp; audio caps</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> prints <code>PASS</code> (<code>18B</code> round-trip bridged, malformed JSON ignored keeping link open, audio reset error, <code>oversizedClose=1009</code>)</td></tr>
<tr><td>Task 6: Two-way bridge auth, atomic <code>PENDING</code> flush (<code>#501x1</code>) &amp; 5/5 transport audit</td><td>2</td><td><code>kiem-thu.mjs 6</code> and <code>all</code> print <code>4/4 nhiem vu PASS</code> (<code>strangerLeak=0</code>, <code>formats=binary+json</code>, 3 exact deliveries, <code>matched=5/5</code>)</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All scripts exit cleanly with code <code>0</code> using only ports <code>19191–19198</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Reference Task 2 solutions (<code>chay/io-lab-9/giai/do-giao-thuc.mjs</code> — <code>TODO 2a–2c</code>):</strong></p>
<pre><code class="language-javascript">// TODO 2a: 18-byte Little-Endian binary telemetry encode &amp; decode
function encodeTelemetry18(sample) {
  const buf = Buffer.alloc(18);
  buf.writeUInt8(0x01, 0);
  buf.writeUInt8(1, 1);
  buf.writeFloatLE(sample.temp, 2);
  buf.writeFloatLE(sample.hum, 6);
  buf.writeInt8(sample.rssi, 10);
  buf.writeUInt8(sample.battery, 11);
  buf.writeUInt32LE(sample.uptime, 12);
  buf.writeUInt16LE(sample.seq, 16);
  return buf;
}

function decodeTelemetry18(buf) {
  return {
    temp: Number(buf.readFloatLE(2).toFixed(2)),
    hum: Number(buf.readFloatLE(6).toFixed(2)),
    rssi: buf.readInt8(10),
    battery: buf.readUInt8(11),
    uptime: buf.readUInt32LE(12),
    seq: buf.readUInt16LE(16),
  };
}

// TODO 2b: Reproduce Links2004/arduinoWebSockets default EIO=3 trap
async function probeEio3Trap(port) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=3&amp;transport=polling&#96;);
  const body = await res.text();
  return { status: res.status, body };
}

// TODO 2c: Hand-written Socket.IO EIO=4 client over raw ws
function runHandwrittenEio4Client(port) {
  return new Promise((resolve, reject) =&gt; {
    const ws = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket&#96;);
    const trace = [];
    let settled = false;
    const finish = (err) =&gt; {
      if (settled) return;
      settled = true;
      try { ws.close(); } catch {}
      if (err) reject(err); else resolve(trace);
    };
    ws.on('message', (raw) =&gt; {
      const text = raw.toString('utf8');
      if (text.startsWith('0{')) {
        trace.push('RX 0{OPEN}');
        ws.send('40{"userId":1}');
        trace.push('TX 40{"userId":1}');
        return;
      }
      if (text.startsWith('40{')) {
        trace.push('RX 40{CONNECTED}');
        ws.send('42["maker:device:join",1]');
        trace.push('TX 42["maker:device:join",1]');
        return;
      }
      if (text === '2') { ws.send('3'); return; }
      if (text.startsWith('42["maker:device:telemetry"')) {
        trace.push(&#96;RX &#36;{text}&#96;);
        finish();
      }
    });
    ws.on('error', (err) =&gt; finish(err));
    setTimeout(() =&gt; finish(new Error('Handwritten EIO=4 timeout')), 3000).unref();
  });
}</code></pre>

<p><strong>Reference Tasks 3–6 solution (<code>chay/io-lab-9/giai/device-gateway.mjs</code>):</strong></p>
<pre><code class="language-javascript">// chay/io-lab-9/giai/device-gateway.mjs (core fixed functions for Tasks 3-6)
import crypto from 'node:crypto';
import WebSocket, { WebSocketServer } from 'ws';

export const BIN_MAGIC_TELEMETRY = 0x01;
export const BIN_MAGIC_AUDIO = 0x02;
export const BIN_TELEMETRY_VERSION = 1;
export const BIN_TELEMETRY_BYTES = 18;

// Task 3a: Constant-time SHA-256 verification (avoids bcrypt CPU storm on random keys)
export function verifyDeviceSecret(providedSecret, expectedSha256Hex) {
  if (typeof providedSecret !== 'string' || !providedSecret) return false;
  if (typeof expectedSha256Hex !== 'string' || !/^[0-9a-f]{64}&#36;/i.test(expectedSha256Hex)) return false;
  const actualBuf = crypto.createHash('sha256').update(providedSecret, 'utf8').digest();
  const expectedBuf = Buffer.from(expectedSha256Hex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

// Task 4a: Exponential backoff + max cap + symmetric jitter
export function computeBackoffDelay(
  attempt,
  { baseMs = 1000, maxMs = 30000, jitterRatio = 0.2, rng = Math.random } = {},
) {
  const step = Math.max(1, Number(attempt) || 1);
  const exp = Math.min(baseMs * Math.pow(2, step - 1), maxMs);
  const offset = (rng() * 2 - 1) * jitterRatio;
  return Math.max(1, Math.round(exp * (1 + offset)));
}

// Task 5a: Compact 18-byte Little-Endian binary telemetry
export function encodeBinaryTelemetry({ temp, hum, rssi, battery, uptime, seq }) {
  const buf = Buffer.alloc(BIN_TELEMETRY_BYTES);
  buf.writeUInt8(BIN_MAGIC_TELEMETRY, 0);
  buf.writeUInt8(BIN_TELEMETRY_VERSION, 1);
  buf.writeFloatLE(Number(temp), 2);
  buf.writeFloatLE(Number(hum), 6);
  buf.writeInt8(Math.max(-128, Math.min(127, Math.round(Number(rssi)))), 10);
  buf.writeUInt8(Math.max(0, Math.min(100, Math.round(Number(battery)))), 11);
  buf.writeUInt32LE(Math.max(0, Math.round(Number(uptime))) &gt;&gt;&gt; 0, 12);
  buf.writeUInt16LE(Math.max(0, Math.round(Number(seq))) &amp; 0xffff, 16);
  return buf;
}

export function decodeBinaryTelemetry(raw) {
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  if (buf.byteLength !== BIN_TELEMETRY_BYTES) throw new Error(&#96;INVALID_BINARY_LENGTH:&#36;{buf.byteLength}&#96;);
  if (buf.readUInt8(0) !== BIN_MAGIC_TELEMETRY || buf.readUInt8(1) !== BIN_TELEMETRY_VERSION) {
    throw new Error('INVALID_BINARY_HEADER');
  }
  return {
    temp: Number(buf.readFloatLE(2).toFixed(2)),
    hum: Number(buf.readFloatLE(6).toFixed(2)),
    rssi: buf.readInt8(10),
    battery: buf.readUInt8(11),
    uptime: buf.readUInt32LE(12),
    seq: buf.readUInt16LE(16),
  };
}

// Task 3, 5, 6: Key fixes inside createDeviceGateway
// - new WebSocketServer({ noServer: true, maxPayload: maxPayloadBytes })
// - onUpgrade: verify x-device-key + verifyDeviceSecret(x-device-secret, secretHash); 401 on fail
// - connection: replace stale socket with close(4001), update visibility { reconnectCount, lastGapMs, flapping }
// - heartbeat: every heartbeatMs terminate !conn.alive, else conn.alive = false + send {"t":"ping"} + ws.ping()
// - message: binary 0x01 -&gt; decodeBinaryTelemetry + bridge; binary 0x02 -&gt; enforce maxAudioBytes + JSON error;
//            text -&gt; try/catch JSON.parse (ignore malformed, DO NOT close); case 'hello' -&gt; claimPendingCommands ONCE
// - close: delete &amp; emit OFFLINE only if connections.get(deviceId) === conn
// - Socket.IO handlers: check canAccessDevice before socket.join; check canControlDevice before command enqueue/push

// Task 6c: Platform transport decision audit (Lesson 9.5)
export function recommendClientTransport(target) {
  if (!target.needsRealtime || (typeof target.intervalSec === 'number' &amp;&amp; target.intervalSec &gt;= 60)) {
    return { transport: 'http-polling', reason: 'Low-frequency non-realtime polling avoids persistent sockets on battery devices' };
  }
  if (target.constrainedMcu || target.streamsRawBinaryAudio || !target.hasOfficialSocketIoClient) {
    return { transport: 'raw-ws-bridge', reason: 'Constrained MCU or raw binary audio stream needs RFC 6455 raw WS bridged to Socket.IO' };
  }
  return { transport: 'socket.io', reason: 'Official socket.io-client gives built-in reconnect, rooms, ack, and debugging' };
}</code></pre>

<p><strong>Verified full acceptance output (<code>node chay/io-lab-9/giai/kiem-thu.mjs all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 9 (Tasks 3-6) ===

--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): PASS ---
  [3a] Auth &amp; single-socket: secretCheck=true | spoof=401 | badSecret=401 | staleClose=4001 | onlineAfterReplace=true | ok=true
  [3b] Dual heartbeat: wsPing=true | jsonPing=true | healthyAlive=true | frozenDropped=true | hbDrops&gt;=1=true | ok=true
  [3c] Reconnect visibility: tracked=true | reconnects&gt;=3=true | hasGapMs=true | flapping=true | ok=true

--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): PASS ---
  [4a] Backoff + cap + jitter: mid=1000,2000,4000,8000,16000,30000,30000 | at3=[3200..4800] (expected 3200..4800) | ok=true
  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=8 (&gt;=5) | maxPerBucket=4 (&lt;=5) | ok=true
  [4c] Stable-reset (2 instant drops then 1 stable): delays=40-&gt;80-&gt;40 (expected 40-&gt;80-&gt;40) | reconnected=true | ok=true

--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): PASS ---
  [5a] Binary telemetry: binBytes=18B (expected 18B, vs JSON 87B) | headerOk=true | roundTripOk=true | bridgedOk=true | ok=true
  [5b] Malformed JSON guardrail: linkKeptOpen=true | malformedIgnored=1 | validAfter=true | ok=true
  [5c] Size caps: audioResetErr=true | audioLinkOpen=true | oversizedClose=1009 (expected 1009) | ok=true

--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): PASS ---
  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=true | formats=binary+json | binhOnlyDev2=true | strangerLeak=0 | ok=true
  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=true | delivered=#501x1 #502x1 #503x1 (total=3, expected=3) | ok=true
  [6c] Transport audit (Bai 9.5): matched=5/5 | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Why each decision matters:</strong> Switching device secrets from <code>bcrypt</code> to SHA-256 + <code>timingSafeEqual</code> keeps upgrade auth constant-time and sub-millisecond even during a mass reboot; dual WS+JSON heartbeat catches silent frozen boards even through quirky proxies; exponential backoff with &plusmn;20% jitter plus <code>stableResetMs</code> turns a synchronized 20-board spike into 8 smooth buckets without resetting on flapping drops; 18-byte binary framing cuts high-frequency telemetry 4.83&times; while <code>maxPayload</code> (<code>1009</code>) and audio caps protect VPS RAM; and bridging through <code>maker:device:&lt;id&gt;</code> with two-way permission checks plus atomic <code>claimPendingCommands</code> guarantees loose coupling and zero duplicate command executions. (The complete runnable solution files live in <code>chay/io-lab-9/giai/device-gateway.mjs</code> and <code>chay/io-lab-9/giai/do-giao-thuc.mjs</code>.)</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Multi-worker reverse command routing via Redis Pub/Sub (Lessons 5.2 &amp; 9.4):</strong> As Lesson 9.4 warned, <code>connections</code> is a process-local <code>Map</code>: if Worker A holds ESP32 board #1's raw WebSocket and a dashboard's command lands on Worker B, Worker B sees <code>connections.get(1) === undefined</code>! Unlike the core lab (Tasks 1–6), this optional challenge requires Redis: either start a local Redis instance (<code>redis-server --port 19199</code> or <code>docker run --rm -p 127.0.0.1:19199:6379 redis:7-alpine</code>), or — if <code>redis-server</code> is installed — copy <code>cong-cu/redis-tam.mjs</code> from your Lab 8 workspace (the 📦 block of Lab 8 writes it) to <code>lab-io-9/cong-cu/redis-tam.mjs</code> and import that temporary Redis helper (from <code>chay/io-lab-9/khoi-dau/</code>, write <code>import { batRedisTam } from '../../../cong-cu/redis-tam.mjs'; const r = await batRedisTam(19199);</code> and always call <code>await r.tat()</code> in <code>finally</code>). Connect two gateway workers using <code>ioredis</code> subscribed to channel <code>labflow:device-cmd</code> so Worker B publishes the command and Worker A forwards it to board #1's socket. <em>Done when:</em> sending 5 sequential <code>maker:device:command</code> requests through Worker B delivers all 5 commands to board #1 on Worker A — right board, zero duplicates, zero dropped commands (and board #2 on Worker B receives none of them).</li>
<li><strong>Reproduce the <code>allowEIO3: true</code> auth trap (Lesson 9.5):</strong> Spin up a second Socket.IO 4.8.3 server with <code>allowEIO3: true</code> and an auth middleware requiring <code>socket.handshake.auth.userId</code>, then connect using a raw <code>ws</code> client speaking <code>EIO=3</code> (<code>/socket.io/?EIO=3&amp;transport=websocket</code>). Observe that even though the HTTP upgrade succeeds, sending <code>40{"userId":1}</code> fails with <code>44"unauthorized"</code> because EIO v3 did not support auth payloads inside <code>CONNECT</code>. <em>Done when:</em> you capture both the <code>44"unauthorized"</code> frame on <code>EIO=3</code> and a clean <code>40{"sid":...}</code> on <code>EIO=4</code>.</li>
<li><strong>End-to-end latency profiler with simulated WAN delay (Lesson 9.4):</strong> Because <code>do-giao-thuc.mjs</code> only proxies standalone raw WS and Socket.IO servers without a bridge chain, write a small standalone script (e.g. <code>do-do-tre-e2e.mjs</code>) that spins up <code>createDeviceGateway</code> (from your completed <code>device-gateway.mjs</code> or <code>chay/io-lab-9/giai/device-gateway.mjs</code>), connects an ESP32 raw <code>ws</code> client and a Socket.IO dashboard client (<code>socket.io-client</code>), and places two TCP forwarding proxies (reusing the <code>createTcpProxy</code> pattern from <code>do-giao-thuc.mjs</code> with a configurable <code>setTimeout(..., delayMs)</code> on each forwarded chunk) across both hops: <code>device &rarr; proxy1 (+25 ms) &rarr; gateway &rarr; proxy2 (+25 ms) &rarr; dashboard</code>. Send 20 telemetry frames stamped with <code>sentAt = performance.now()</code> and compute p50 / min / max end-to-end latency at <code>delayMs = 0</code> vs. <code>delayMs = 25</code>. <em>Done when:</em> p50 is under <code>10 ms</code> on loopback with <code>0 ms</code> injected delay and falls within <code>50–70 ms</code> when <code>25 ms</code> one-way delay is added to each hop (50 ms total artificial delay plus gateway and loopback overhead).</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where you do this at work:</strong> Any company building IoT platforms, POS terminals, smart-factory sensors, robot fleets, or edge hardware dashboards (FPT Software's automotive/IoT units, smart-home startups, or cuongthai.com's MakerLab robot gateway) runs this exact three-tier bridge architecture: lightweight RFC 6455 raw WebSocket (or MQTT) at the device edge, a hardened Node.js/Go/Java gateway in the middle, and Socket.IO or SSE for web/mobile operator dashboards.</p>
<ul>
<li><strong>Interview Q1: "Why use raw WebSocket for ESP32 devices instead of Socket.IO, and why bridge to Socket.IO for the dashboard?"</strong><br><em>Sample answer:</em> "Raw RFC 6455 WebSocket keeps firmware small and streams binary chunks (like 16 kHz PCM audio) in 1 frame per chunk instead of Socket.IO's 2-frame placeholder+attachment overhead, without needing HTTP long-polling fallback. Bridging telemetry into per-device Socket.IO rooms (<code>maker:device:&lt;id&gt;</code>) gives browsers built-in reconnect, rooms, acks, and debugging while decoupling both sides — we can switch the board from JSON to compact binary without touching frontend code."</li>
<li><strong>Interview Q2: "After a regional power outage, 1,000 IoT devices reboot at the same second and knock your gateway offline. How do you fix both client and server?"</strong><br><em>Sample answer:</em> "On the device client, replace constant-interval retries with exponential backoff (e.g., 1 s &rarr; 30 s cap) plus random &plusmn;20% jitter and staggered initial boot delay, and reset the backoff counter only after the connection stays healthy past a stability threshold. On the server, never run CPU-heavy password hashes like <code>bcrypt</code> during WebSocket upgrade for random high-entropy device secrets — use SHA-256 + <code>timingSafeEqual</code> so 1,000 handshakes don't starve the event loop."</li>
<li><strong>Interview Q3: "How do you prevent queued offline commands from executing twice when an IoT device reconnects?"</strong><br><em>Sample answer:</em> "Use two layers: on the server, trigger the flush from one canonical lifecycle event (after <code>hello</code>) and claim rows atomically in the database (<code>UPDATE ... SET status='SENT' WHERE status='PENDING' RETURNING *</code>) instead of a separate <code>SELECT</code> followed by <code>UPDATE</code>; on the device, keep a bounded set of recently executed command IDs so any duplicate delivery is idempotently ignored."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Raw WebSocket (RFC 6455)</span><span class="v">Plain WebSocket frames without Engine.IO/Socket.IO framing, rooms, or built-in reconnect — ideal for constrained MCUs and binary streams.</span></div>
<div class="kv"><span class="k">Protocol Bridge Pattern</span><span class="v">Server layer that terminates raw WS on the device side and fans events out into Socket.IO rooms on the dashboard side for loose coupling.</span></div>
<div class="kv"><span class="k">Reconnect Storm (Thundering Herd)</span><span class="v">Hundreds or thousands of devices reconnecting in the same millisecond after an outage, overwhelming CPU/auth on a recovering server.</span></div>
<div class="kv"><span class="k">Exponential Backoff + Jitter</span><span class="v">Doubling retry intervals up to a cap while randomizing each wait by &plusmn;20% so clients desynchronize naturally.</span></div>
<div class="kv"><span class="k">Dual Heartbeat</span><span class="v">Sending both WebSocket native <code>ping</code> frames and application-level JSON <code>{"t":"ping"}</code> to detect frozen half-open devices reliably.</span></div>
<div class="kv"><span class="k">Binary Framing (Struct Buffer)</span><span class="v">Packing fixed-width fields with <code>writeFloatLE</code>/<code>writeUInt32LE</code> to cut wire size ~5&times; when frequency exceeds ~10 msg/s.</span></div>
<div class="kv"><span class="k">Atomic Command Claim</span><span class="v">Transitioning <code>PENDING</code> &rarr; <code>SENT</code> in one atomic step so overlapping reconnect handlers never deliver a command twice.</span></div>
<div class="kv"><span class="k">EIO=3 vs. EIO=4</span><span class="v">Engine.IO protocol versions; legacy Arduino libraries default to <code>EIO=3</code>, which Socket.IO v4 rejects with HTTP 400 code 5.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Raw WebSocket vs. Socket.IO is an engineering trade-off measured on the wire: JSON telemetry costs the exact same <code>58 B/msg</code> on both, while binary audio streaming is 1 frame/chunk (<code>+0.5%</code>) on raw WS vs. 2 frames/chunk (<code>+2.9%</code>) on Socket.IO Buffer and <code>+34.8%</code> on JSON base64.</li>
<li>On raw WS, you own the operational plumbing: SHA-256 + <code>timingSafeEqual</code> upgrade auth, single-socket replacement (<code>4001</code>), dual heartbeat to drop frozen boards, and reconnect-gap visibility to catch flapping hardware.</li>
<li>Manual reconnect logic requires exponential backoff + cap + &plusmn;20% jitter + resetting only after a stable connection — never a fixed interval and never resetting immediately inside <code>open</code>.</li>
<li>Keep JSON for low-frequency telemetry (&lt;1 msg/s) for debuggability; switch to compact binary structs (18 B = 4.83&times; smaller) above ~10 msg/s; and protect the gateway by ignoring malformed JSON, setting <code>maxPayload</code> (<code>1009</code>), and capping audio buffers.</li>
<li>Bridge raw WS to per-device Socket.IO rooms with two-way authorization and atomic <code>PENDING</code> command flushing — and keep <code>socket.io-client</code> for browsers, Node/Raspberry Pi, and mobile apps instead of reinventing raw WS to save ~15 KB gzip.</li>
</ul>

<a class="link-card" href="https://github.com/websockets/ws" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ws — Official Node.js WebSocket library</span><span class="lc-sub">Reference for noServer: true upgrade handling, maxPayload (close code 1009), ping/pong heartbeat, and binary frames.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Documentation</span><span class="lc-sub">Official guide to rooms, Engine.IO v4 protocol compatibility (EIO=4 vs. allowEIO3), and official client ecosystems.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Explore built-in reconnection backoff, jitter (randomizationFactor), and auth options you would otherwise code by hand on raw ws.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — The WebSockets API</span><span class="lc-sub">RFC 6455 framing, binary vs. text opcodes, and standard/custom WebSocket close status codes (1009, 4000–4999).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài thực hành · Cổng thiết bị Raw WebSocket, Backoff+Jitter, Khung nhị phân &amp; Cầu Socket.IO</span>
<h2>Dựng và gỡ lỗi LabFlow IoT Device Gateway: raw ws, backoff+jitter, khung nhị phân 18 byte và cầu Socket.IO</h2>
<p class="lead">Sau khi bàn giao tính năng soạn thảo cộng tác Live Notes ở Sprint 8, dự án LabFlow bước sang <strong>Sprint 9: LabFlow IoT Device Gateway</strong> để theo dõi các bo mạch ESP32 đo nhiệt độ, độ ẩm và thu âm trong phòng thực hành phần cứng FPTU. Ngay trước buổi demo, một cuộc tranh cãi về giao thức cùng bốn nhóm sự cố chuẩn production nổ ra cùng lúc: một bạn trong nhóm đòi bỏ Socket.IO khỏi trình duyệt để "tiết kiệm 15 KB gzip" còn bạn khác khẳng định Socket.IO đội thêm 60% dung lượng tin telemetry JSON; bất kỳ ai cũng giả mạo được bo mạch chỉ bằng <code>?deviceId=1</code> mà không cần bí mật, còn bo bị treo vẫn báo <code>ONLINE</code> mãi mãi; firmware (phần mềm nhúng trên bo) thử nối lại theo chu kỳ cố định không có exponential backoff (lùi dần theo hàm mũ) hay jitter (nhiễu ngẫu nhiên) và reset bộ đếm ngay khi rớt tức thì (tạo mầm bão nối lại); dữ liệu telemetry (số đo cảm biến) gửi dạng JSON cồng kềnh trong khi chỉ một khung lỗi cú pháp làm sập kết nối còn khung quá lớn / luồng âm thanh không có trần bộ nhớ; và cây cầu Socket.IO sang bảng điều khiển làm rò dữ liệu bo của sinh viên khác, cho người lạ gửi lệnh điều khiển và giao <strong>hai lần</strong> các lệnh <code>PENDING</code> (đang chờ) mỗi khi bo nối lại. Trong bài lab này, bạn tự tay đo byte và số khung thật qua proxy TCP nội bộ, tái hiện bẫy <code>EIO=3</code> rồi tự viết tay client Socket.IO <code>EIO=4</code> trên raw <code>ws</code>, và vá cả bốn nhóm sự cố Chương 9 bằng Node.js thuần với <code>ws</code> 8.21.2 và <code>socket.io</code> 4.8.3 — phần lab chính không cần bo mạch thật, trình duyệt, Redis hay Docker.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp dự án xuyên khoá từ <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> đến <a href="/courses/socket-io/learn?lessonSlug=io-lab-8">Lab 8</a>, nhóm bạn xây dựng <strong>LabFlow IoT Device Gateway (Sprint 9)</strong>. Backend LabFlow vốn đã chạy Socket.IO ở <code>/socket.io/</code> cho bảng điều khiển Live Console trên trình duyệt, nay gắn thêm điểm cuối raw WebSocket (WebSocket trần) <code>/device-ws</code> cho các bo ESP32 (dùng chung đúng một HTTP server qua <code>noServer: true</code> như bạn vừa luyện ở Lab 8). Tech lead giao năm ticket khẩn trước khi triển khai ra phòng lab phần cứng:</p>
<ul>
<li><strong>Ticket 1 (Đo trên dây trước khi chọn raw WS — Bài 9.1, 9.3, 9.5):</strong> Hai bạn trong nhóm tranh cãi trên Slack. Một người nói "Socket.IO cộng thêm 60% overhead (chi phí phụ trội) cho mỗi tin telemetry JSON"; người kia đòi "bỏ luôn Socket.IO trên web dashboard để tiết kiệm ~15 KB gzip". Trước khi sửa cổng thiết bị, bạn phải chạy proxy TCP đếm byte thật so sánh raw <code>ws</code> với <code>socket.io</code> 4.8.3 trên 10 tin telemetry JSON và 1 giây tiếng PCM 16 kHz (16 khối &times; 2 KB), đo JSON so với gói nhị phân 18 byte tự thiết kế, đo cỡ gói thật của <code>socket.io.min.js</code>, tái hiện bẫy <code>EIO=3</code> và nói chuyện <code>EIO=4</code> bằng tay trên raw <code>ws</code>.</li>
<li><strong>Ticket 2 (Xác thực thiết bị, 1 bo = 1 socket, dual heartbeat &amp; theo dõi trạng thái — Bài 9.1 &amp; 9.2):</strong> Gateway khởi đầu tin luôn <code>?deviceId=1</code> mà không kiểm header bí mật, bỏ mặc socket cũ còn sống khi bo nối lại, thiếu heartbeat (nhịp tim kiểm tra kết nối sống) để cắt bo bị treo, và không ghi nhận khoảng cách giữa các lần nối lại để phát hiện bo chập chờn (flapping).</li>
<li><strong>Ticket 3 (Logic nối lại thủ công có backoff, jitter &amp; luật stable-reset — Bài 9.2):</strong> Client ESP32 giả lập thử nối lại theo chu kỳ cố định không có jitter (cả 20 bo khởi động lại cùng đập vào server trong cùng một khung 50 ms) và đặt lại <code>attempt = 0</code> ngay khi TCP <code>open</code> dù server vừa đá nó sau 15 ms.</li>
<li><strong>Ticket 4 (Đóng gói telemetry nhị phân 18 byte &amp; chốt bảo vệ gateway — Bài 9.3):</strong> Telemetry tần suất cao vẫn gửi JSON dài dòng; một khung chữ hỏng làm server gọi <code>ws.close(1002)</code> thay vì bỏ qua; và thiếu trần <code>maxPayload</code> / <code>maxAudioBytes</code> khiến server dễ hết RAM.</li>
<li><strong>Ticket 5 (Phân quyền cầu nối hai chiều, xả lệnh nguyên tử &amp; chọn transport — Bài 9.4 &amp; 9.5):</strong> Bảng điều khiển không có quyền vẫn nghe lén được bo của sinh viên khác và gửi lệnh điều khiển; các lệnh <code>PENDING</code> xếp hàng bị giao <strong>hai lần</strong> khi bo nối lại (<code>#501x2 #502x2 #503x2</code>) vì cả <code>connection</code> lẫn <code>hello</code> đều chạy vòng đọc-rồi-cập-nhật không nguyên tử; và hàm tư vấn nền tảng đưa ra khuyến nghị sai cho trình duyệt và đồng hồ nước 5 phút/lần.</li>
</ul>
<p><strong>Cách 5 ticket ánh xạ sang Nhiệm vụ 1–6:</strong> Ticket 1 là phần tự đo thực tế trên dây ở <strong>Nhiệm vụ 2</strong> (<code>do-giao-thuc.mjs</code>), nên không nằm trong lệnh <code>kiem-thu.mjs diagnose</code>. Bốn ticket còn lại (Ticket 2–5) ánh xạ 1-1 vào <strong>4 nhóm kiểm thử sự cố</strong> mà <code>diagnose</code> kiểm ở Nhiệm vụ 1 và bạn sẽ vá lần lượt ở <strong>Nhiệm vụ 3–6</strong> (đó là lý do Nhiệm vụ 1 báo <code>0/4 PASS</code> và gắn sẵn nhãn <code>Task 3</code>–<code>Task 6</code> cho từng nhóm lỗi).</p>

<div class="note-ct"><strong>Kiến trúc thật của cuongthai.com được mô phỏng trong lab này:</strong> Mọi lỗi và phép đo trong bài lab đều bắt nguồn trực tiếp từ tệp <code>src/socket/device.gateway.ts</code> thật dài 1.113 dòng của <strong>cuongthai.com</strong> (668 dòng mã + 356 chú thích + 89 dòng trống; 391 dòng cho luồng âm thanh/TTS, chỉ 12 dòng cho cây cầu <code>emitToConsole</code>, và ~90 dòng / ~8% ống nước giao thức) cùng firmware ESP32 <code>firmware/mini-me-robot/src/main.cpp</code> (Bài 9.1–9.5). Cụ thể: xác thực bí mật ngẫu nhiên 24 byte bằng <strong>SHA-256 + <code>crypto.timingSafeEqual</code></strong> thay cho <code>bcrypt</code> (từng tốn ~75 ms CPU/lần làm event loop đứng 17,7 giây trong cơn bão 300 bo ở Bài 9.2); dual heartbeat (gửi cả JSON <code>{"t":"ping"}</code> lẫn khung <code>ping</code> chuẩn WebSocket); bỏ qua JSON hỏng mà không cắt kết nối (<code>device.gateway.ts:774</code>); <code>maxPayload</code> đóng mã RFC 6455 <code>1009</code> và trần âm thanh trả <code>{"t":"error","scope":"audio","msg":"turn too long, buffer reset"}</code>; lỗi đua giao trùng lệnh <code>PENDING</code> thật (<code>device.gateway.ts:613-621,1072</code> + <code>main.cpp:862</code>); và bẫy mặc định <code>/socket.io/?EIO=3</code> của thư viện <code>Links2004/arduinoWebSockets</code> (Bài 9.5). Vì người học làm trên laptop không có bo ESP32 vật lý, client <code>ws</code> trên Node.js sẽ đóng vai bo mạch (dùng <code>autoPong: false</code> để giả lập bo bị treo hoạt động giống hệt nhau trên macOS, Windows và Linux).</div>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung <strong>cây cầu Raw WS &harr; Socket.IO (Bridge pattern)</strong> như quầy phiên dịch ở sân bay: bên trái là các bo ESP32 nói bộ đàm cực gọn (raw WebSocket theo chuẩn RFC 6455), bên phải là trình duyệt dashboard gọi tổng đài có phòng họp và báo "đã nhận" (Socket.IO), còn ở giữa chỉ có đúng 12 dòng cầu nối đứng dịch qua lại — nhờ vậy bạn có thể nâng cấp bo từ JSON sang nhị phân 18 byte mà không phải sửa một dòng mã trình duyệt nào. Hình dung <strong>Exponential Backoff + Jitter (lùi dần theo hàm mũ kèm nhiễu ngẫu nhiên)</strong> như lối thoát hiểm sân vận động sau khi cúp điện: nếu 1.000 người cùng lao vào một cánh cửa ở đúng cùng một giây (thử lại cố định), cửa sẽ kẹt cứng (cơn bão nối lại); thêm nhiễu ngẫu nhiên sẽ rải đều dòng người qua hành lang để ai cũng đi qua trót lọt. Hình dung <strong>Dual Heartbeat (nhịp tim kép)</strong> như kiểm tra đồng đội trong phòng lab ồn xem còn tỉnh không bằng cách vừa gọi tên (JSON <code>{"t":"ping"}</code>) vừa vỗ vai (khung <code>ping</code> WebSocket) — nếu proxy dọc đường nuốt mất một tín hiệu thì tín hiệu kia vẫn tới. Cuối cùng, <strong>nhận lệnh <code>PENDING</code> nguyên tử (atomic claim)</strong> giống xé hẳn phiếu số thứ tự khỏi móc thay vì hai nhân viên cùng liếc bảng kẹp giấy trước khi ai kịp gạch tên đơn hàng.</p>

<p><strong>Góc kẻ xấu / bảo mật:</strong> Cổng thiết bị IoT thường dính bốn kiểu tấn công rất nặng. Thứ nhất là <strong>giả mạo thiết bị (device spoofing)</strong>: nếu <code>/device-ws</code> tin ngay tham số <code>?deviceId=1</code> mà không kiểm header bí mật bằng so sánh hằng thời gian, kẻ xấu chỉ việc đoán số thứ tự là bơm được cảnh báo cảm biến giả lên màn hình sinh viên khác. Thứ hai là <strong>tấn công vắt kiệt CPU qua cơn bão nối lại (CPU-starvation DoS)</strong>: dùng hàm băm mật khẩu chậm như <code>bcrypt</code> để kiểm bí mật thiết bị ngẫu nhiên 24 byte khiến chỉ vài trăm bo nối lại cùng lúc là đủ làm đơ event loop Node.js, kéo sập luôn chat Socket.IO và REST API — khoá máy ngẫu nhiên 192 bit entropy (độ ngẫu nhiên) phải băm bằng SHA-256 + <code>timingSafeEqual</code>. Thứ ba là <strong>nghe lén chéo người dùng và ra lệnh trái phép trên cầu nối</strong>: quên kiểm quyền sở hữu ở <code>maker:device:join</code> hoặc <code>maker:device:command</code> giúp người lạ xem trộm dữ liệu phòng lab hoặc khởi động lại bo của nhóm khác. Thứ tư là <strong>bơm khung làm tràn RAM (OOM)</strong>: thiếu <code>maxPayload</code> và trần đệm âm thanh mỗi lượt khiến một bo lỗi hoặc bị chiếm quyền gửi hàng chục megabyte rác làm sập VPS 6 GB.</p>

<p><strong>Các bài Chương 9 được luyện trong lab này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">9.1 Vì sao device.gateway.ts là 1.113 dòng</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-2-reconnect">9.2 Logic reconnect thủ công</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-3-framing">9.3 Message framing: JSON không miễn phí</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-4-bridge">9.4 Bridge sang socket.io: dashboard tier</a> · <a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">9.5 Khi socket.io là đủ dù sao đi nữa</a>. <em>Bài liên quan ở các chương/khoá khác:</em> <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">1.3 Reconnect</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">2.5 Binary payload</a>, <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1 Room</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2 Adapter API xuyên worker</a>, <a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1 Hai WebSocket server trong một kho</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 Chặn event loop</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 Buffer</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-1-mat-khau-va-bam">Node.js 8.1 Lưu mật khẩu &amp; hàm băm</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-1-websocket-co-ban">Node.js 11.1 WebSocket cơ bản</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-2-ws-vs-socketio-rooms">Node.js 11.2 ws hay Socket.IO</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 Thử lại, backoff &amp; idempotent</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 WebSocket nâng cấp, frame &amp; nhịp tim</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 Chọn Pub/Sub, Stream hay broker thật</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 Log JSON có cấu trúc</a>. (Quy trình chẩn đoán sự cố realtime bằng cây quyết định bạn sẽ học tiếp ở <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Chương 10 — Bài 10.1</a>.) <strong>Thời lượng dự kiến:</strong> 75–105 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 4 nhóm lỗi Sprint 9</span><span class="lz-d">Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu hỏng, thấy <code>0/4 PASS</code> và ánh xạ từng lỗi về Bài 9.1–9.5.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo giao thức thật trên dây</span><span class="lz-d">Hoàn thành <code>do-giao-thuc.mjs</code> (cổng <code>19195–19198</code>): proxy TCP đếm byte, số khung PCM, nhị phân 18 B, bẫy <code>EIO=3</code> và <code>EIO=4</code> viết tay.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Xác thực, nhịp tim &amp; giám sát</span><span class="lz-d">Kiểm bí mật SHA-256 bằng <code>timingSafeEqual</code>, đá socket cũ (<code>4001</code>), gắn dual heartbeat và gắn cờ bo flapping.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Backoff + jitter thủ công</span><span class="lz-d">Cài đặt exponential backoff (1 s &rarr; 30 s) &plusmn;20% jitter, phân tán bão 20 bo và ép luật <code>stableResetMs</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Khung 18 B &amp; chốt bảo vệ</span><span class="lz-d">Mã hoá/giải mã telemetry nhị phân 18 byte, bỏ qua JSON hỏng an toàn, đặt trần luồng âm thanh và <code>maxPayload</code> (<code>1009</code>).</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Phân quyền cầu, xả lệnh &amp; chọn tầng</span><span class="lz-d">Khoá quyền cầu Socket.IO hai chiều, vá lỗi giao trùng lệnh <code>PENDING</code> (<code>#501x1</code>) và kiểm 5 dạng nền tảng thiết bị.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 — Tầng thiết bị (ESP32 / Raw WS Client)</span><span class="lz-v">Nói WebSocket trần RFC 6455 tới <code>/device-ws</code> kèm header <code>X-Device-Key</code> + <code>X-Device-Secret</code>, vòng nối lại exponential backoff &plusmn;20% jitter, <code>stableResetMs</code>, telemetry JSON hoặc nhị phân 18 B, khối âm thanh PCM 2 KB và khử trùng <code>seenCommandIds</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — Cổng thiết bị (<code>device-gateway.mjs</code>)</span><span class="lz-v">Dùng chung HTTP server với Socket.IO bằng <code>noServer: true</code>; kiểm bí mật SHA-256 hằng thời gian; giữ bất biến 1 bo = 1 socket (<code>4001</code>), dual heartbeat, theo dõi flapping, bỏ qua JSON hỏng, <code>maxPayload</code> (<code>1009</code>), trần âm thanh và <code>claimPendingCommands</code> nguyên tử.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — Cầu nối &amp; Dashboard (Socket.IO 4.8.3)</span><span class="lz-v">Chuyển tiếp trạng thái, telemetry JSON/nhị phân và cập nhật lệnh vào <code>io.to(&#96;maker:device:&#36;{id}&#96;).emit(...)</code>; kiểm <code>canAccessDevice</code> lúc vào phòng và <code>canControlDevice</code> lúc gửi lệnh để trình duyệt hưởng trọn tiện ích Socket.IO mà vẫn ghép lỏng.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, tôi làm được:</p>
<ul>
<li>Chứng minh bằng số đo chạy thật trên proxy TCP khi nào raw WebSocket thắng Socket.IO (luồng âm thanh nhị phân 1 khung thay vì 2 khung và độ gọn firmware, KHÔNG phải vì giảm cỡ tin telemetry JSON), đồng thời tái hiện bẫy <code>EIO=3</code> và tự viết client <code>EIO=4</code> bằng tay.</li>
<li>Bảo vệ cổng raw WebSocket thiết bị với xác thực SHA-256 + <code>crypto.timingSafeEqual</code> ngay lúc nâng cấp HTTP, thay thế socket cũ mã <code>4001</code>, dual heartbeat cắt bo treo, và theo dõi khoảng cách nối lại để bắt bo chập chờn.</li>
<li>Tự viết vòng reconnect (kết nối lại) thủ công có exponential backoff, giá trị trần, nhiễu &plusmn;20% jitter để phá cơn bão nối lại đồng bộ, và luật chỉ reset sau khi kết nối sống ổn định.</li>
<li>Đóng gói và giải mã khung telemetry nhị phân 18 byte dạng Little-Endian (nhỏ hơn 4,83&times; so với JSON) đồng thời dựng đủ 3 chốt bảo vệ gateway: bỏ qua JSON hỏng, <code>maxPayload</code> (<code>1009</code>) và trần đệm âm thanh.</li>
<li>Dựng cây cầu hai chiều raw WS &harr; Socket.IO ghép lỏng có phân quyền cả hai chiều, xả lệnh <code>PENDING</code> nguyên tử (không trùng lệnh), và chọn đúng công nghệ truyền tải cho Web, Node/Raspberry Pi, Mobile, ESP32 và cảm biến chu kỳ dài.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1: chạy <code>node chay/io-lab-9/khoi-dau/kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên trạng in ra <code>0/4 nhiem vu PASS</code>, và bạn đã chỉ ra nguyên nhân gốc của từng nhóm lỗi trước khi sửa mã.</li>
<li>Nhiệm vụ 2: chạy <code>chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code> sau khi điền đủ <code>TODO 2a–2c</code> cho output khớp từng ký tự mọi dòng của <code>chay/io-lab-9/giai/task2-do-giao-thuc.txt</code> TRỪ dòng <code>bundle 4.8.3 ... gzip=</code> — kiểm bằng lệnh <code>diff -u &lt;(node chay/io-lab-9/khoi-dau/do-giao-thuc.mjs | grep -v 'gzip=') &lt;(grep -v 'gzip=' chay/io-lab-9/giai/task2-do-giao-thuc.txt)</code> trả mã thoát <code>0</code> trên macOS/Linux/WSL (hoặc lọc bỏ dòng <code>gzip=</code> bằng <code>findstr /v "gzip="</code> trước khi chạy <code>fc</code> trên Windows), đồng thời kiểm tra <code>socket.io.min.js=46822B</code> khớp chính xác (cột <code>gzip=</code> lệch vài byte giữa các bản thư viện zlib hệ điều hành là bình thường, <strong>không</strong> tính là lỗi).</li>
<li>Nhiệm vụ 3–6: chạy <code>node chay/io-lab-9/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát với mã <code>0</code>, đồng thời bước kiểm tay bằng <code>curl -i</code> ở Nhiệm vụ 3 trả <code>401</code> khi giả mạo/sai bí mật và <code>101</code> khi đúng header thiết bị.</li>
<li>Mọi script phần lab chính (Nhiệm vụ 1–6) chỉ dùng cổng cục bộ <code>19191–19198</code> (trong dải <code>19150–19199</code>), không cần trình duyệt, Redis hay Docker (chỉ Thử thách thêm #1 mới cần Redis), và thoát gọn không để tiến trình chạy nền.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu hệ thống:</strong> <strong>Node.js 22+</strong> (chạy thuần Node — phần lab chính Nhiệm vụ 1–6 không cần trình duyệt, Redis hay Docker; chỉ Thử thách thêm #1 mới dùng Redis). Mọi output mong đợi bên dưới đều được đo và chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3) — máy bạn sẽ cho khớp 100% từng số byte, số khung, mã đóng và trạng thái (riêng giá trị <code>gzip=</code> từ <code>zlib.gzipSync</code> trên <code>socket.io.min.js</code> ở Nhiệm vụ 2 có thể lệch vài byte tuỳ phiên bản zlib hệ điều hành, nên lệnh <code>diff</code> ở Nhiệm vụ 2 so chặt mọi dòng còn lại và lọc bỏ riêng dòng <code>gzip=</code>).</p>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-9/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-9 (4 tệp khởi đầu)
mkdir -p lab-io-9 &amp;&amp; cd lab-io-9
mkdir -p chay/io-lab-9/khoi-dau

cat &gt; chay/io-lab-9/khoi-dau/chay-gateway.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/chay-gateway.mjs (ban giong het trong giai/)
// Chay gateway tach roi tren cong 19191 de tu kiem thu bang curl -i / client ws ngoai harness kiem-thu.mjs
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { sha256Hex, createCommandStore, createDeviceGateway } from './device-gateway.mjs';

const PORT = Number(process.env.PORT) || 19191;
const SECRET_1 = 'sec_labflow_esp32_board1_24bytes';
const SECRET_2 = 'sec_labflow_esp32_board2_24bytes';
const DEVICES = [
  { deviceId: 1, deviceKey: 'mk_lab_1', secretHash: sha256Hex(SECRET_1), ownerUserId: 1 },
  { deviceId: 2, deviceKey: 'mk_lab_2', secretHash: sha256Hex(SECRET_2), ownerUserId: 2 },
];

const httpServer = http.createServer((_req, res) =&gt; {
  res.writeHead(404);
  res.end();
});
const io = new SocketIOServer(httpServer, {
  destroyUpgrade: false,
  transports: ['websocket', 'polling'],
});
const gateway = createDeviceGateway({
  httpServer,
  io,
  devices: DEVICES,
  commandStore: createCommandStore({ dbDelayMs: 0 }),
  heartbeatMs: 30_000,
  canAccessDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
  canControlDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
});

httpServer.listen(PORT, '127.0.0.1', () =&gt; {
  console.log(&#96;LabFlow Device Gateway listening on ws://127.0.0.1:&#36;{PORT}/device-ws (Ctrl+C to stop)&#96;);
});

async function shutdown() {
  await gateway.close();
  await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  await new Promise((resolve) =&gt; httpServer.close(() =&gt; resolve()));
  process.exit(0);
}

process.on('SIGINT', () =&gt; { void shutdown(); });
process.on('SIGTERM', () =&gt; { void shutdown(); });
EOF

cat &gt; chay/io-lab-9/khoi-dau/device-gateway.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/device-gateway.mjs
// Ma khoi dau HONG cho Sprint 9: LabFlow IoT Device Gateway (chua 4 nhom loi Chuong 9).
// Nhiem vu 1: chay kiem-thu.mjs diagnose de quan sat 0/4 PASS truoc khi sua.
// Nhiem vu 3-6: sua lan luot tung TODO trong tep nay (KHONG sua kiem-thu.mjs).
import crypto from 'node:crypto';
import WebSocket, { WebSocketServer } from 'ws';

export const BIN_MAGIC_TELEMETRY = 0x01;
export const BIN_MAGIC_AUDIO = 0x02;
export const BIN_TELEMETRY_VERSION = 1;
export const BIN_TELEMETRY_BYTES = 18;

export function sha256Hex(raw) {
  return crypto.createHash('sha256').update(String(raw), 'utf8').digest('hex');
}

export function createCommandStore({ dbDelayMs = 15, initialCommands = [] } = {}) {
  let nextId = 600;
  const commands = initialCommands.map((c) =&gt; ({ ...c }));

  function enqueue(deviceId, type, payload = {}, status = 'PENDING') {
    const cmd = { id: nextId++, deviceId, type, payload, status };
    commands.push(cmd);
    return { ...cmd };
  }

  async function findPendingAsync(deviceId) {
    if (dbDelayMs &gt; 0) await new Promise((r) =&gt; setTimeout(r, dbDelayMs));
    return commands.filter((c) =&gt; c.deviceId === deviceId &amp;&amp; c.status === 'PENDING').map((c) =&gt; ({ ...c }));
  }

  async function markSentAsync(id) {
    if (dbDelayMs &gt; 0) await new Promise((r) =&gt; setTimeout(r, dbDelayMs));
    const found = commands.find((c) =&gt; c.id === id);
    if (found) found.status = 'SENT';
  }

  async function claimPendingCommands(deviceId) {
    const claimed = [];
    for (const c of commands) {
      if (c.deviceId === deviceId &amp;&amp; c.status === 'PENDING') {
        c.status = 'SENT';
        claimed.push({ ...c });
      }
    }
    if (dbDelayMs &gt; 0) await new Promise((r) =&gt; setTimeout(r, dbDelayMs));
    return claimed;
  }

  return {
    enqueue,
    findPendingAsync,
    markSentAsync,
    claimPendingCommands,
    all: () =&gt; commands.map((c) =&gt; ({ ...c })),
  };
}

// ─── TODO 3a: Xac thuc bi mat thiet bi bang SHA-256 + crypto.timingSafeEqual ─
export function verifyDeviceSecret(providedSecret, expectedSha256Hex) {
  // BUG (Task 3a): hien tai bo qua kiem tra bi mat, chi can chuoi khong rong la cho qua!
  return typeof providedSecret === 'string' &amp;&amp; providedSecret.length &gt; 0 &amp;&amp; typeof expectedSha256Hex === 'string';
}

// ─── TODO 4a: Exponential backoff + cap + jitter ±20% ────────────────────────
export function computeBackoffDelay(
  attempt,
  { baseMs = 1000, maxMs = 30000, jitterRatio = 0.2, rng = Math.random } = {},
) {
  // BUG (Task 4a): tra ve hang so co dinh (nhu firmware cuongthai.com setReconnectInterval(3000)),
  // khong tang theo ham mu, khong tran maxMs, khong jitter ±20%!
  void attempt;
  void maxMs;
  void jitterRatio;
  void rng;
  return baseMs;
}

// ─── TODO 4b &amp; 4c: Manual raw-ws client (backoff + jitter + stableReset + dedupe)
export function createRawDeviceClient({
  url,
  headers = {},
  baseMs = 50,
  maxMs = 400,
  jitterRatio = 0.2,
  stableResetMs = 80,
  initialDelayMs = 0,
  rng = Math.random,
  autoPong = true,
  ignorePing = false,
  sendHelloOnOpen = true,
  onOpen = null,
  onWelcome = null,
  onCommand = null,
  onMessage = null,
  onClose = null,
  onScheduleReconnect = null,
}) {
  let ws = null;
  let stopped = false;
  let attempt = 0;
  let reconnectTimer = null;
  let connectCount = 0;
  let duplicateCommandsIgnored = 0;
  const receivedCommands = [];
  const scheduledDelays = [];

  function scheduleNext() {
    if (stopped) return;
    attempt += 1;
    const delay = computeBackoffDelay(attempt, { baseMs, maxMs, jitterRatio, rng });
    scheduledDelays.push({ attempt, delay });
    if (typeof onScheduleReconnect === 'function') onScheduleReconnect({ attempt, delay });
    reconnectTimer = setTimeout(() =&gt; {
      reconnectTimer = null;
      connectOnce();
    }, delay);
  }

  function connectOnce() {
    if (stopped) return;
    const sock = new WebSocket(url, {
      headers,
      autoPong: autoPong &amp;&amp; !ignorePing,
    });
    ws = sock;
    let closedHandled = false;

    const handleClosed = (code, reason) =&gt; {
      if (closedHandled) return;
      closedHandled = true;
      if (typeof onClose === 'function') onClose(code, reason);
      if (!stopped) scheduleNext();
    };

    sock.on('open', () =&gt; {
      connectCount += 1;
      // BUG (Task 4c — vi pham Luat 4 Bai 9.2): reset attempt = 0 NGAY LUC open,
      // nen neu server da ket noi sau 10 ms thi client van thu lai o muc 1 mai mai!
      attempt = 0;
      void stableResetMs;

      if (typeof onOpen === 'function') onOpen(sock);
      if (sendHelloOnOpen &amp;&amp; sock.readyState === WebSocket.OPEN) {
        sock.send(JSON.stringify({ t: 'hello', firmware: '1.2.0' }));
      }
    });

    sock.on('message', (raw, isBinary) =&gt; {
      if (isBinary) return;
      let msg;
      try {
        msg = JSON.parse(raw.toString('utf8'));
      } catch {
        return;
      }
      // BUG (Task 3b/4c): khong tra loi application-level {"t":"ping"} bang {"t":"pong"}
      if (msg.t === 'welcome' &amp;&amp; typeof onWelcome === 'function') {
        onWelcome(msg);
      }
      if (msg.t === 'command') {
        // BUG (Task 6b): khong khu trung theo msg.id (giong main.cpp:862)
        receivedCommands.push(msg);
        if (typeof onCommand === 'function') onCommand(msg);
      }
      if (typeof onMessage === 'function') onMessage(msg);
    });

    sock.on('close', (code, reasonBuf) =&gt; {
      handleClosed(code, reasonBuf ? reasonBuf.toString('utf8') : '');
    });

    sock.on('error', () =&gt; {
      if (sock.readyState === WebSocket.CLOSED) handleClosed(1006, 'error');
    });
  }

  function start() {
    stopped = false;
    if (initialDelayMs &gt; 0) {
      reconnectTimer = setTimeout(() =&gt; {
        reconnectTimer = null;
        connectOnce();
      }, initialDelayMs);
    } else {
      connectOnce();
    }
  }

  function stop() {
    stopped = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (ws &amp;&amp; (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      try {
        ws.terminate();
      } catch {}
    }
    ws = null;
  }

  function sendJson(obj) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(obj));
    return true;
  }

  function sendBinary(buf) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(buf, { binary: true });
    return true;
  }

  return {
    start,
    stop,
    sendJson,
    sendBinary,
    getSocket: () =&gt; ws,
    getStats: () =&gt; ({
      attempt,
      connectCount,
      scheduledDelays: [...scheduledDelays],
      receivedCommands: [...receivedCommands],
      duplicateCommandsIgnored,
    }),
  };
}

// ─── TODO 5a: Ma hoa / giai ma telemetry nhi phan 18 byte ────────────────────
export function encodeBinaryTelemetry({ temp, hum, rssi, battery, uptime, seq }) {
  // BUG (Task 5a): dang goi thanh chuoi JSON trong Buffer thay vi struct 18 byte!
  return Buffer.from(JSON.stringify({ temp, hum, rssi, battery, uptime, seq }), 'utf8');
}

export function decodeBinaryTelemetry(raw) {
  // BUG (Task 5a): dang parse JSON thay vi doc header 0x01/v1 + FloatLE/Int8/UInt8/UInt32LE/UInt16LE
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  return JSON.parse(buf.toString('utf8'));
}

// ─── TODO 3, 5, 6: Raw WS Device Gateway + Socket.IO Bridge ──────────────────
export function createDeviceGateway({
  httpServer,
  io,
  devices,
  commandStore,
  heartbeatMs = 150,
  maxPayloadBytes = 64 * 1024,
  maxAudioBytes = 8 * 1024,
  flappingThreshold = 3,
  flappingGapMs = 1500,
  canAccessDevice,
  canControlDevice,
}) {
  const devicesByKey = new Map();
  const devicesById = new Map();
  for (const d of devices) {
    devicesByKey.set(d.deviceKey, d);
    devicesById.set(d.deviceId, d);
  }

  const connections = new Map();
  const visibility = new Map();
  let malformedFramesIgnored = 0;
  let heartbeatDrops = 0;
  let audioResets = 0;

  // BUG (Task 5c): quen truyen maxPayload: maxPayloadBytes -&gt; khung qua lon khong bi chan ma 1009!
  void maxPayloadBytes;
  void heartbeatMs;
  void maxAudioBytes;
  void flappingThreshold;
  void flappingGapMs;
  const wss = new WebSocketServer({ noServer: true });

  function sendJson(conn, obj) {
    if (conn.ws.readyState === WebSocket.OPEN) {
      conn.ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  function emitToConsole(deviceId, event, payload) {
    io.to(&#96;maker:device:&#36;{deviceId}&#96;).emit(event, payload);
  }

  function pushCommandToConn(conn, cmd) {
    const sent = sendJson(conn, {
      t: 'command',
      id: cmd.id,
      type: cmd.type,
      payload: cmd.payload,
    });
    if (sent) {
      emitToConsole(conn.deviceId, 'maker:command:update', {
        deviceId: conn.deviceId,
        commandId: cmd.id,
        status: 'SENT',
      });
    }
    return sent;
  }

  // BUG (Task 6b — dung loi that cua device.gateway.ts:613-621,1072):
  // Doc findPendingAsync -&gt; gui -&gt; moi markSentAsync; lai duoc goi CA luc connection LAN luc hello!
  async function flushPendingBroken(conn) {
    if (!commandStore) return;
    const pending = await commandStore.findPendingAsync(conn.deviceId);
    for (const cmd of pending) {
      pushCommandToConn(conn, cmd);
      void commandStore.markSentAsync(cmd.id);
    }
  }

  const onUpgrade = (req, socket, head) =&gt; {
    const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
    if (parsedUrl.pathname !== '/device-ws') return;

    // BUG (Task 3a — bay Bai 9.4): tin ngay ?deviceId=... ma KHONG kiem tra X-Device-Key / X-Device-Secret!
    const key = typeof req.headers['x-device-key'] === 'string' ? req.headers['x-device-key'] : '';
    const queryId = Number(parsedUrl.searchParams.get('deviceId'));
    const device = devicesByKey.get(key) || devicesById.get(queryId);
    if (!device) {
      socket.write('HTTP/1.1 401 Unauthorized&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) =&gt; {
      wss.emit('connection', ws, req, device);
    });
  };
  httpServer.on('upgrade', onUpgrade);

  wss.on('connection', (ws, _req, device) =&gt; {
    // BUG (Task 3a): khong da socket cu khi cung 1 bo noi lai!
    // BUG (Task 3c): khong ghi nhan visibility (connectCount, reconnectCount, lastGapMs, flapping)!
    const conn = {
      deviceId: device.deviceId,
      deviceKey: device.deviceKey,
      ws,
      alive: true,
      audioBytes: 0,
      connectedAt: Date.now(),
    };
    connections.set(device.deviceId, conn);

    sendJson(conn, { t: 'welcome', deviceId: device.deviceId, serverTime: Date.now() });
    emitToConsole(device.deviceId, 'maker:device:status', {
      deviceId: device.deviceId,
      status: 'ONLINE',
    });

    // BUG (Task 6b): tu goi flushPendingBroken ngay trong connection (dua voi hello cua bo!)
    void flushPendingBroken(conn);

    ws.on('message', (data, isBinary) =&gt; {
      if (isBinary) {
        // BUG (Task 5a &amp; 5c): bo qua moi khung nhi phan (khong decode 0x01, khong chan tran 0x02 audio!)
        return;
      }

      // BUG (Task 5b): khung JSON hong -&gt; dong luon ket noi bang 1002 thay vi bo qua!
      let msg;
      try {
        msg = JSON.parse(data.toString('utf8'));
      } catch {
        ws.close(1002, 'invalid JSON');
        return;
      }
      if (!msg || typeof msg !== 'object') return;

      switch (msg.t) {
        case 'hello':
          void flushPendingBroken(conn);
          break;
        case 'telemetry': {
          const { t: _ignore, ...payload } = msg;
          emitToConsole(conn.deviceId, 'maker:device:telemetry', {
            deviceId: conn.deviceId,
            format: 'json',
            payload,
          });
          break;
        }
        default:
          break;
      }
    });

    ws.on('close', () =&gt; {
      // BUG (Task 3a): xoa thang deviceId ma khong kiem tra connections.get(id) === conn -&gt; xoa nham socket moi!
      connections.delete(device.deviceId);
      emitToConsole(device.deviceId, 'maker:device:status', {
        deviceId: device.deviceId,
        status: 'OFFLINE',
      });
    });

    ws.on('error', () =&gt; {});
  });

  // BUG (Task 3b): thieu hoan toan vong lap heartbeat ping/pong de cat bo bi treo!

  const onIoConnection = (socket) =&gt; {
    socket.on('maker:device:join', async (deviceId, ack) =&gt; {
      // BUG (Task 6a): khong goi canAccessDevice -&gt; ai cung join trom room bo cua nguoi khac!
      void canAccessDevice;
      await socket.join(&#96;maker:device:&#36;{deviceId}&#96;);
      if (typeof ack === 'function') {
        ack({ ok: true, room: &#96;maker:device:&#36;{deviceId}&#96;, online: connections.has(deviceId) });
      }
    });

    socket.on('maker:device:leave', async (deviceId) =&gt; {
      await socket.leave(&#96;maker:device:&#36;{deviceId}&#96;);
    });

    socket.on('maker:device:command', async (req, ack) =&gt; {
      // BUG (Task 6b): khong goi canControlDevice -&gt; nguoi la ra lenh duoc cho bo cua nguoi khac!
      void canControlDevice;
      const { deviceId, type, payload = {} } = req || {};
      const conn = connections.get(deviceId);
      if (conn &amp;&amp; conn.ws.readyState === WebSocket.OPEN) {
        const cmd = commandStore ? commandStore.enqueue(deviceId, type, payload, 'SENT') : { id: Date.now(), deviceId, type, payload, status: 'SENT' };
        pushCommandToConn(conn, cmd);
        if (typeof ack === 'function') ack({ ok: true, id: cmd.id, status: 'SENT' });
        return;
      }
      const cmd = commandStore ? commandStore.enqueue(deviceId, type, payload, 'PENDING') : { id: Date.now(), deviceId, type, payload, status: 'PENDING' };
      if (typeof ack === 'function') ack({ ok: true, id: cmd.id, status: 'PENDING' });
    });
  };
  io.on('connection', onIoConnection);

  async function close() {
    httpServer.off('upgrade', onUpgrade);
    io.off('connection', onIoConnection);
    for (const conn of connections.values()) {
      try {
        conn.ws.terminate();
      } catch {}
    }
    connections.clear();
    await new Promise((resolve) =&gt; wss.close(() =&gt; resolve()));
  }

  return {
    isDeviceOnline: (deviceId) =&gt; connections.has(deviceId),
    getVisibility: (deviceId) =&gt; visibility.get(deviceId) || null,
    getStats: () =&gt; ({
      activeCount: connections.size,
      malformedFramesIgnored,
      heartbeatDrops,
      audioResets,
    }),
    close,
  };
}

// ─── TODO 6c (Bai 9.5): Quyet dinh transport cho tung dang thiet bi ──────────
export function recommendClientTransport(target) {
  // BUG (Task 6c): chon raw-ws cho trinh duyet "de tiet kiem 15 KB gzip" va chon socket.io cho dong ho nuoc 5 phut/lan!
  if (target.platform === 'browser') {
    return { transport: 'raw-ws-bridge', reason: 'Save ~15 KB gzip bundle' };
  }
  return { transport: 'socket.io', reason: 'Always use socket.io' };
}
EOF

cat &gt; chay/io-lab-9/khoi-dau/do-giao-thuc.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/do-giao-thuc.mjs
// Khung khoi dau Nhiệm vụ 2 (Bai 9.1, 9.3, 9.5) — hoan thanh 3 cho TODO 2a, 2b, 2c
// Cong su dung: 19195-19198 (trong dai 19150-19199)
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { Server as SocketIOServer } from 'socket.io';
import { io as ioClient } from 'socket.io-client';
import WebSocket, { WebSocketServer } from 'ws';

const require = createRequire(import.meta.url);

// Watchdog 25s
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: do-giao-thuc.mjs vuot qua 25 giay');
  process.exit(1);
}, 25_000);
watchdog.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Dem so khung WebSocket RFC 6455 tu luong byte client -&gt; server sau khi nang cap HTTP 101
function countClientWsFrames(buffer) {
  let offset = 0;
  let frames = 0;
  while (offset + 2 &lt;= buffer.length) {
    const b1 = buffer[offset + 1];
    const masked = (b1 &amp; 0x80) !== 0;
    let payloadLen = b1 &amp; 0x7f;
    let headerLen = 2;
    if (payloadLen === 126) {
      if (offset + 4 &gt; buffer.length) break;
      payloadLen = buffer.readUInt16BE(offset + 2);
      headerLen = 4;
    } else if (payloadLen === 127) {
      if (offset + 10 &gt; buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(offset + 2));
      headerLen = 10;
    }
    const maskLen = masked ? 4 : 0;
    const total = headerLen + maskLen + payloadLen;
    if (offset + total &gt; buffer.length) break;
    frames += 1;
    offset += total;
  }
  return frames;
}

async function createTcpProxy(listenPort, targetPort) {
  let txBytes = 0;
  let rxBytes = 0;
  let txChunks = [];
  const sockets = new Set();

  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(clientSock);
    sockets.add(upstream);

    clientSock.on('data', (chunk) =&gt; {
      txBytes += chunk.length;
      txChunks.push(chunk);
      upstream.write(chunk);
    });
    upstream.on('data', (chunk) =&gt; {
      rxBytes += chunk.length;
      clientSock.write(chunk);
    });

    const cleanup = () =&gt; {
      clientSock.destroy();
      upstream.destroy();
      sockets.delete(clientSock);
      sockets.delete(upstream);
    };
    clientSock.on('error', cleanup);
    upstream.on('error', cleanup);
    clientSock.on('close', cleanup);
    upstream.on('close', cleanup);
  });

  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));

  return {
    reset: () =&gt; {
      txBytes = 0;
      rxBytes = 0;
      txChunks = [];
    },
    snapshot: () =&gt; ({
      txBytes,
      rxBytes,
      txFrames: countClientWsFrames(Buffer.concat(txChunks)),
    }),
    close: async () =&gt; {
      for (const s of sockets) s.destroy();
      await new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// ─── TODO 2a: Dong goi &amp; giai ma telemetry nhi phan 18 byte (Bai 9.3) ────────
// Layout: [0] UInt8 magic=0x01, [1] UInt8 version=1, [2..5] FloatLE temp,
// [6..9] FloatLE hum, [10] Int8 rssi, [11] UInt8 battery, [12..15] UInt32LE uptime, [16..17] UInt16LE seq
function encodeTelemetry18(sample) {
  // TODO 2a: thay Buffer JSON ben duoi bang Buffer.alloc(18) va ghi 8 truong theo dung layout tren
  return Buffer.from(JSON.stringify(sample), 'utf8');
}

function decodeTelemetry18(buf) {
  // TODO 2a: doc nguoc 6 truong tu Buffer 18 byte (readFloatLE + toFixed(2), readInt8, readUInt8, readUInt32LE, readUInt16LE)
  void buf;
  return { temp: 0, hum: 0, rssi: 0, battery: 0, uptime: 0, seq: 0 };
}

// ─── TODO 2b: Kiem bay EIO=3 (mac dinh Links2004/arduinoWebSockets) ──────────
async function probeEio3Trap(port) {
  // TODO 2b: goi fetch(&#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=3&amp;transport=polling&#96;) va tra ve { status, body }
  void port;
  return { status: 0, body: 'TODO_2b' };
}

// ─── TODO 2c: Noi giao thuc Socket.IO EIO=4 bang tay qua raw ws ──────────────
function runHandwrittenEio4Client(port) {
  // TODO 2c: mo WebSocket toi ws://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket
  // - nhan goi bat dau bang '0{' -&gt; push 'RX 0{OPEN}', gui '40{"userId":1}', push 'TX 40{"userId":1}'
  // - nhan goi bat dau bang '40{' -&gt; push 'RX 40{CONNECTED}', gui '42["maker:device:join",1]', push 'TX 42["maker:device:join",1]'
  // - nhan '2' -&gt; gui '3'
  // - nhan goi bat dau bang '42["maker:device:telemetry"' -&gt; push &#96;RX &#36;{text}&#96;, dong ws va resolve(trace)
  void port;
  return Promise.resolve(['TODO_2c']);
}

async function main() {
  const RAW_PORT = 19195;
  const RAW_PROXY_PORT = 19196;
  const SIO_PORT = 19197;
  const SIO_PROXY_PORT = 19198;

  const rawWss = new WebSocketServer({ port: RAW_PORT, host: '127.0.0.1' });
  let rawCount = 0;
  let rawWaiter = null;
  rawWss.on('connection', (ws) =&gt; {
    ws.on('message', () =&gt; {
      rawCount += 1;
      if (rawWaiter) rawWaiter();
    });
  });

  const sioHttp = http.createServer((_req, res) =&gt; {
    res.writeHead(404);
    res.end();
  });
  const io = new SocketIOServer(sioHttp, {
    transports: ['websocket', 'polling'],
    pingInterval: 25000,
    pingTimeout: 20000,
  });
  io.use((socket, next) =&gt; {
    const uid = Number(socket.handshake.auth?.userId);
    if (!Number.isInteger(uid) || uid &lt;= 0) return next(new Error('unauthorized'));
    socket.data.userId = uid;
    next();
  });

  let sioCount = 0;
  let sioWaiter = null;
  io.on('connection', (socket) =&gt; {
    socket.on('telemetry', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio_start', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio_b64', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('audio_end', () =&gt; {
      sioCount += 1;
      if (sioWaiter) sioWaiter();
    });
    socket.on('maker:device:join', async (deviceId) =&gt; {
      if (socket.data.userId === 1 &amp;&amp; deviceId === 1) {
        await socket.join('maker:device:1');
        io.to('maker:device:1').emit('maker:device:telemetry', { deviceId: 1, temp: 25.3, rssi: -58 });
      }
    });
  });
  await new Promise((r) =&gt; sioHttp.listen(SIO_PORT, '127.0.0.1', r));

  const rawProxy = await createTcpProxy(RAW_PROXY_PORT, RAW_PORT);
  const sioProxy = await createTcpProxy(SIO_PROXY_PORT, SIO_PORT);

  const waitRaw = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (rawCount &gt;= target) return resolve();
      rawWaiter = () =&gt; {
        if (rawCount &gt;= target) {
          rawWaiter = null;
          resolve();
        }
      };
    });

  const waitSio = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (sioCount &gt;= target) return resolve();
      sioWaiter = () =&gt; {
        if (sioCount &gt;= target) {
          sioWaiter = null;
          resolve();
        }
      };
    });

  try {
    console.log('=== [Task 2] DO THUC TE GIAO THUC CHUONG 9 (Bai 9.1, 9.3, 9.5) ===');
    console.log('');

    rawProxy.reset();
    const wsClient = new WebSocket(&#96;ws://127.0.0.1:&#36;{RAW_PROXY_PORT}&#96;);
    await new Promise((r) =&gt; wsClient.once('open', r));
    await sleep(30);
    const rawHs = rawProxy.snapshot();
    rawProxy.reset();
    rawCount = 0;
    for (let i = 10; i &lt; 20; i++) {
      wsClient.send(JSON.stringify({ t: 'telemetry', temp: 25.3, rssi: -58, uptime: i }));
    }
    await waitRaw(10);
    await sleep(30);
    const rawTele = rawProxy.snapshot();

    sioProxy.reset();
    const sioSock = ioClient(&#96;http://127.0.0.1:&#36;{SIO_PROXY_PORT}&#96;, {
      transports: ['websocket'],
      auth: { userId: 1 },
      reconnection: false,
    });
    await new Promise((r) =&gt; sioSock.once('connect', r));
    await sleep(30);
    const sioHs = sioProxy.snapshot();
    sioProxy.reset();
    sioCount = 0;
    for (let i = 10; i &lt; 20; i++) {
      sioSock.emit('telemetry', { temp: 25.3, rssi: -58, uptime: i });
    }
    await waitSio(10);
    await sleep(30);
    const sioTele = sioProxy.snapshot();

    console.log('--- Thi nghiem A1 (Bai 9.1): 10 tin telemetry JSON tren proxy TCP ---');
    console.log(
      &#96;  raw ws    | bat tay TX=&#36;{rawHs.txBytes}B RX=&#36;{rawHs.rxBytes}B | 10 telemetry TX=&#36;{rawTele.txBytes}B (&#36;{rawTele.txBytes / 10} B/tin, &#36;{rawTele.txFrames} khung)&#96;,
    );
    console.log(
      &#96;  socket.io | bat tay TX=&#36;{sioHs.txBytes}B RX=&#36;{sioHs.rxBytes}B | 10 telemetry TX=&#36;{sioTele.txBytes}B (&#36;{sioTele.txBytes / 10} B/tin, &#36;{sioTele.txFrames} khung)&#96;,
    );
    console.log(
      &#96;  ket luan  | cung_co_tin_telemetry=&#36;{rawTele.txBytes === sioTele.txBytes} (chenh_bat_tay_RX=+&#36;{sioHs.rxBytes - rawHs.rxBytes}B 1 lan duy nhat)&#96;,
    );
    console.log('');

    const PCM_CHUNKS = 16;
    const CHUNK_SIZE = 2048;
    const PCM_TOTAL = PCM_CHUNKS * CHUNK_SIZE;
    const pcmChunk = Buffer.alloc(CHUNK_SIZE, 0x5a);

    rawProxy.reset();
    rawCount = 0;
    wsClient.send(JSON.stringify({ t: 'audio_start' }));
    for (let i = 0; i &lt; PCM_CHUNKS; i++) wsClient.send(pcmChunk, { binary: true });
    wsClient.send(JSON.stringify({ t: 'audio_end' }));
    await waitRaw(PCM_CHUNKS + 2);
    await sleep(30);
    const rawAudio = rawProxy.snapshot();

    sioProxy.reset();
    sioCount = 0;
    sioSock.emit('audio_start', {});
    for (let i = 0; i &lt; PCM_CHUNKS; i++) sioSock.emit('audio', pcmChunk);
    sioSock.emit('audio_end', {});
    await waitSio(PCM_CHUNKS + 2);
    await sleep(30);
    const sioBinAudio = sioProxy.snapshot();

    sioProxy.reset();
    sioCount = 0;
    const b64Chunk = pcmChunk.toString('base64');
    sioSock.emit('audio_start', {});
    for (let i = 0; i &lt; PCM_CHUNKS; i++) sioSock.emit('audio_b64', b64Chunk);
    sioSock.emit('audio_end', {});
    await waitSio(PCM_CHUNKS + 2);
    await sleep(30);
    const sioB64Audio = sioProxy.snapshot();

    wsClient.terminate();
    sioSock.disconnect();

    const pct = (bytes) =&gt; (((bytes - PCM_TOTAL) / PCM_TOTAL) * 100).toFixed(1);
    console.log(&#96;--- Thi nghiem A2 (Bai 9.1 &amp; 9.3): 1 giay PCM (&#36;{PCM_CHUNKS} khoi x &#36;{CHUNK_SIZE}B = &#36;{PCM_TOTAL}B) ---&#96;);
    console.log(&#96;  raw ws sendBIN         | TX=&#36;{rawAudio.txBytes}B | frames=&#36;{rawAudio.txFrames} | overhead=+&#36;{pct(rawAudio.txBytes)}%&#96;);
    console.log(&#96;  socket.io Buffer       | TX=&#36;{sioBinAudio.txBytes}B | frames=&#36;{sioBinAudio.txFrames} | overhead=+&#36;{pct(sioBinAudio.txBytes)}%&#96;);
    console.log(&#96;  socket.io JSON base64  | TX=&#36;{sioB64Audio.txBytes}B | frames=&#36;{sioB64Audio.txFrames} | overhead=+&#36;{pct(sioB64Audio.txBytes)}%&#96;);
    console.log('');

    const sample = { temp: 25.3, hum: 60.5, rssi: -58, battery: 87, uptime: 3600, seq: 42 };
    const jsonPayload = JSON.stringify({ t: 'telemetry', ...sample });
    const jsonLen = Buffer.byteLength(jsonPayload, 'utf8');
    const binBuf = encodeTelemetry18(sample);
    const decoded = decodeTelemetry18(binBuf);
    const roundTripOk =
      decoded.temp === sample.temp &amp;&amp;
      decoded.hum === sample.hum &amp;&amp;
      decoded.rssi === sample.rssi &amp;&amp;
      decoded.battery === sample.battery &amp;&amp;
      decoded.uptime === sample.uptime &amp;&amp;
      decoded.seq === sample.seq;

    const mbPerDay = (payloadBytes, hz) =&gt; (((payloadBytes + 6) * hz * 86400) / (1024 * 1024)).toFixed(2);
    console.log('--- Thi nghiem B (Bai 9.3): JSON vs Custom Binary 18 B (6 truong cam bien) ---');
    console.log(
      &#96;  JSON text      | payload=&#36;{jsonLen}B (+6B WS mask=&#36;{jsonLen + 6}B) | 1Hz=&#36;{mbPerDay(jsonLen, 1)} MB/ngay | 20Hz=&#36;{mbPerDay(jsonLen, 20)} MB/ngay&#96;,
    );
    console.log(
      &#96;  Binary 18B     | payload=&#36;{binBuf.byteLength}B (+6B WS mask=&#36;{binBuf.byteLength + 6}B) | 1Hz=&#36;{mbPerDay(binBuf.byteLength, 1)} MB/ngay | 20Hz=&#36;{mbPerDay(binBuf.byteLength, 20)} MB/ngay&#96;,
    );
    console.log(
      &#96;  ti le &amp; kiem   | ratio=&#36;{(jsonLen / binBuf.byteLength).toFixed(2)}x nho hon | roundTripOk=&#36;{roundTripOk} | hex=&#36;{binBuf.toString('hex')}&#96;,
    );
    console.log('');

    const sioPkgDir = path.dirname(require.resolve('socket.io-client/package.json'));
    const minPath = path.join(sioPkgDir, 'dist', 'socket.io.min.js');
    const minBuf = fs.readFileSync(minPath);
    const gzipLen = zlib.gzipSync(minBuf).byteLength;
    const eio3 = await probeEio3Trap(SIO_PORT);
    const eio4Trace = await runHandwrittenEio4Client(SIO_PORT);

    console.log('--- Thi nghiem C (Bai 9.5): Co goi socket.io-client, bay EIO=3 &amp; EIO=4 viet tay ---');
    console.log(&#96;  bundle 4.8.3   | socket.io.min.js=&#36;{minBuf.byteLength}B | gzip=&#36;{gzipLen}B&#96;);
    console.log(&#96;  bay EIO=3      | HTTP=&#36;{eio3.status} | body=&#36;{eio3.body}&#96;);
    console.log(&#96;  EIO=4 raw ws   | &#36;{eio4Trace.join(' -&gt; ')}&#96;);
    console.log('');
    console.log('=== HOAN TAT DO THUC TE TASK 2 ===');
  } finally {
    await rawProxy.close();
    await sioProxy.close();
    await new Promise((r) =&gt; rawWss.close(() =&gt; r()));
    await new Promise((r) =&gt; io.close(() =&gt; r()));
    await new Promise((r) =&gt; sioHttp.close(() =&gt; r()));
  }
}

main().catch((err) =&gt; {
  console.error('LOI TASK 2:', err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-9/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-lab-9/khoi-dau/kiem-thu.mjs (ban giong het trong giai/)
// Bo chan doan &amp; nghiem thu tu dong cho Lab Chuong 9 (Tasks 1, 3, 4, 5, 6)
// Cong su dung: 19191 (Task 3), 19192 (Task 4), 19193 (Task 5), 19194 (Task 6) — trong dai 19150-19199
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { io as ioClient } from 'socket.io-client';
import WebSocket, { WebSocketServer } from 'ws';
import {
  BIN_MAGIC_AUDIO,
  BIN_MAGIC_TELEMETRY,
  BIN_TELEMETRY_BYTES,
  BIN_TELEMETRY_VERSION,
  sha256Hex,
  createCommandStore,
  verifyDeviceSecret,
  computeBackoffDelay,
  createRawDeviceClient,
  encodeBinaryTelemetry,
  decodeBinaryTelemetry,
  createDeviceGateway,
  recommendClientTransport,
} from './device-gateway.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Watchdog 25s: tuyet doi khong de tien trinh treo
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs vuot qua 25 giay');
  process.exit(1);
}, 25_000);
watchdog.unref();

const SECRET_1 = 'sec_labflow_esp32_board1_24bytes';
const SECRET_2 = 'sec_labflow_esp32_board2_24bytes';
const DEVICES = [
  { deviceId: 1, deviceKey: 'mk_lab_1', secretHash: sha256Hex(SECRET_1), ownerUserId: 1 },
  { deviceId: 2, deviceKey: 'mk_lab_2', secretHash: sha256Hex(SECRET_2), ownerUserId: 2 },
];

function createLcg(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 0x100000000;
  };
}

async function startStack(port, gatewayOpts = {}) {
  const httpServer = http.createServer((_req, res) =&gt; {
    res.writeHead(404);
    res.end();
  });
  const io = new SocketIOServer(httpServer, {
    destroyUpgrade: false,
    transports: ['websocket', 'polling'],
  });
  io.use((socket, next) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    if (!Number.isInteger(userId) || userId &lt;= 0) return next(new Error('unauthorized'));
    socket.data.userId = userId;
    return next();
  });

  const commandStore = gatewayOpts.commandStore || createCommandStore({ dbDelayMs: 0 });
  const gateway = createDeviceGateway({
    httpServer,
    io,
    devices: DEVICES,
    commandStore,
    canAccessDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
    canControlDevice: (userId, deviceId) =&gt; DEVICES.some((d) =&gt; d.deviceId === deviceId &amp;&amp; d.ownerUserId === userId),
    ...gatewayOpts,
  });

  await new Promise((resolve) =&gt; httpServer.listen(port, '127.0.0.1', resolve));

  async function stop() {
    await gateway.close();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    await new Promise((resolve) =&gt; httpServer.close(() =&gt; resolve()));
  }

  return { httpServer, io, gateway, commandStore, stop };
}

function attemptRawWsStatus(url, headers = {}) {
  return new Promise((resolve) =&gt; {
    const ws = new WebSocket(url, { headers });
    let settled = false;
    const finish = (res) =&gt; {
      if (settled) return;
      settled = true;
      try {
        ws.terminate();
      } catch {}
      resolve(res);
    };
    ws.once('open', () =&gt; finish({ status: 101 }));
    ws.once('unexpected-response', (_req, res) =&gt; finish({ status: res.statusCode }));
    ws.once('error', () =&gt; finish({ status: 0 }));
  });
}

function connectDashboard(port, userId) {
  return new Promise((resolve, reject) =&gt; {
    const sock = ioClient(&#96;http://127.0.0.1:&#36;{port}&#96;, {
      transports: ['websocket'],
      auth: { userId },
      reconnection: false,
    });
    sock.once('connect', () =&gt; resolve(sock));
    sock.once('connect_error', (err) =&gt; reject(err));
  });
}

// ─── Task 3 (Bai 9.1 &amp; 9.2): Auth on upgrade, single-socket, heartbeat, visibility
async function runTask3() {
  const port = 19191;
  const stack = await startStack(port, {
    heartbeatMs: 120,
    flappingThreshold: 3,
    flappingGapMs: 2000,
  });

  try {
    // [3a] Auth on upgrade &amp; single-socket invariant
    const secretValidOk = verifyDeviceSecret(SECRET_1, DEVICES[0].secretHash) === true;
    const secretWrongRejected = verifyDeviceSecret('wrong_secret_value', DEVICES[0].secretHash) === false;
    const spoofRes = await attemptRawWsStatus(&#96;ws://127.0.0.1:&#36;{port}/device-ws?deviceId=1&#96;);
    const badSecRes = await attemptRawWsStatus(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      'x-device-key': 'mk_lab_1',
      'x-device-secret': 'wrong_secret_value',
    });

    const ws1 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    });
    await new Promise((r) =&gt; ws1.once('open', r));
    await sleep(30);

    let staleCloseCode = 0;
    const ws1Closed = new Promise((r) =&gt; {
      ws1.once('close', (code) =&gt; {
        staleCloseCode = code;
        r();
      });
    });

    const ws2 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    });
    await new Promise((r) =&gt; ws2.once('open', r));
    await Promise.race([ws1Closed, sleep(200)]);
    await sleep(40);

    const onlineAfterReplace = stack.gateway.isDeviceOnline(1);
    const activeAfterReplace = stack.gateway.getStats().activeCount;
    const staleClose = staleCloseCode;
    ws1.terminate();
    ws2.terminate();
    await sleep(40);

    const ok3a =
      secretValidOk &amp;&amp;
      secretWrongRejected &amp;&amp;
      spoofRes.status === 401 &amp;&amp;
      badSecRes.status === 401 &amp;&amp;
      staleClose === 4001 &amp;&amp;
      onlineAfterReplace &amp;&amp;
      activeAfterReplace === 1;

    // [3b] Dual heartbeat (WS ping + JSON ping) &amp; frozen board termination
    let sawWsPing = false;
    let sawJsonPing = false;
    const healthyWs = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
      autoPong: true,
    });
    healthyWs.on('ping', () =&gt; {
      sawWsPing = true;
    });
    healthyWs.on('message', (raw) =&gt; {
      try {
        const m = JSON.parse(raw.toString('utf8'));
        if (m.t === 'ping') {
          sawJsonPing = true;
          healthyWs.send(JSON.stringify({ t: 'pong' }));
        }
      } catch {}
    });

    const frozenWs = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_2', 'x-device-secret': SECRET_2 },
      autoPong: false, // gia lap bo bi treo: khong tra WS pong, khong tra JSON pong
    });
    let frozenDropped = false;
    frozenWs.once('close', () =&gt; {
      frozenDropped = true;
    });

    await Promise.all([
      new Promise((r) =&gt; healthyWs.once('open', r)),
      new Promise((r) =&gt; frozenWs.once('open', r)),
    ]);

    await sleep(450);
    const healthyAlive = healthyWs.readyState === WebSocket.OPEN &amp;&amp; stack.gateway.isDeviceOnline(1);
    const frozenDroppedByHb = frozenDropped;
    const frozenOffline = !stack.gateway.isDeviceOnline(2);
    const hbDrops = stack.gateway.getStats().heartbeatDrops;

    healthyWs.terminate();
    frozenWs.terminate();
    await sleep(40);

    const ok3b = sawWsPing &amp;&amp; sawJsonPing &amp;&amp; healthyAlive &amp;&amp; frozenDroppedByHb &amp;&amp; frozenOffline &amp;&amp; hbDrops &gt;= 1;

    // [3c] Server-side reconnect visibility &amp; flapping detection
    for (let i = 0; i &lt; 3; i++) {
      const s = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
        headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
      });
      await new Promise((r) =&gt; s.once('open', r));
      await sleep(25);
      s.close();
      await sleep(25);
    }
    const vis = stack.gateway.getVisibility(1);
    const ok3c =
      Boolean(vis) &amp;&amp;
      vis.connectCount &gt;= 4 &amp;&amp;
      vis.reconnectCount &gt;= 3 &amp;&amp;
      typeof vis.lastGapMs === 'number' &amp;&amp;
      vis.flapping === true;

    const pass = ok3a &amp;&amp; ok3b &amp;&amp; ok3c;
    console.log(&#96;--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(
      &#96;  [3a] Auth &amp; single-socket: secretCheck=&#36;{secretValidOk &amp;&amp; secretWrongRejected} | spoof=&#36;{spoofRes.status} | badSecret=&#36;{badSecRes.status} | staleClose=&#36;{staleClose} | onlineAfterReplace=&#36;{onlineAfterReplace} | ok=&#36;{ok3a}&#96;,
    );
    console.log(
      &#96;  [3b] Dual heartbeat: wsPing=&#36;{sawWsPing} | jsonPing=&#36;{sawJsonPing} | healthyAlive=&#36;{healthyAlive} | frozenDropped=&#36;{frozenDroppedByHb} | hbDrops&gt;=1=&#36;{hbDrops &gt;= 1} | ok=&#36;{ok3b}&#96;,
    );
    console.log(
      &#96;  [3c] Reconnect visibility: tracked=&#36;{Boolean(vis)} | reconnects&gt;=3=&#36;{Boolean(vis &amp;&amp; vis.reconnectCount &gt;= 3)} | hasGapMs=&#36;{Boolean(vis &amp;&amp; typeof vis.lastGapMs === 'number')} | flapping=&#36;{Boolean(vis &amp;&amp; vis.flapping)} | ok=&#36;{ok3c}&#96;,
    );
    return pass;
  } finally {
    await stack.stop();
  }
}

// ─── Task 4 (Bai 9.2): Exponential backoff, jitter, storm dispersion &amp; stable-reset
async function runTask4() {
  const port = 19192;

  // [4a] Deterministic backoff schedule + cap + ±20% jitter
  const midSeq = [1, 2, 3, 4, 5, 6, 7].map((a) =&gt;
    computeBackoffDelay(a, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: () =&gt; 0.5 }),
  );
  const expectedMid = [1000, 2000, 4000, 8000, 16000, 30000, 30000];
  const seqOk = JSON.stringify(midSeq) === JSON.stringify(expectedMid);
  const minAt3 = computeBackoffDelay(3, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: () =&gt; 0 });
  const maxAt3 = computeBackoffDelay(3, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: () =&gt; 1 });
  const jitterOk = minAt3 === 3200 &amp;&amp; maxAt3 === 4800;
  const ok4a = seqOk &amp;&amp; jitterOk;

  // [4b] Reconnect storm dispersion (20 boards simultaneously rebooting, 50 ms buckets)
  const bucketCounts = new Map();
  for (let i = 1; i &lt;= 20; i++) {
    const d = computeBackoffDelay(1, { baseMs: 1000, maxMs: 30000, jitterRatio: 0.2, rng: createLcg(1000 + i * 7919) });
    const bucket = Math.floor(d / 50);
    bucketCounts.set(bucket, (bucketCounts.get(bucket) || 0) + 1);
  }
  const uniqueBuckets = bucketCounts.size;
  const maxPerBucket = Math.max(...bucketCounts.values());
  const ok4b = uniqueBuckets &gt;= 5 &amp;&amp; maxPerBucket &lt;= 5;

  // [4c] Live stable-reset test: 2 instant drops must grow backoff (40 -&gt; 80), 1 healthy stay must reset to 40
  const wss = new WebSocketServer({ port, host: '127.0.0.1' });
  let serverConnNum = 0;
  wss.on('connection', (ws) =&gt; {
    serverConnNum += 1;
    ws.send(JSON.stringify({ t: 'welcome', deviceId: 1, conn: serverConnNum }));
    if (serverConnNum &lt;= 2) {
      // Da ket noi sau 15 ms (&lt; stableResetMs 100 ms) -&gt; backoff PHAI tiep tuc tang!
      setTimeout(() =&gt; {
        try {
          ws.close(1011, 'flaky');
        } catch {}
      }, 15);
    } else if (serverConnNum === 3) {
      // Giu song 160 ms (&gt; stableResetMs 100 ms) -&gt; backoff reset ve attempt 1, roi thu ngat 1 lan
      setTimeout(() =&gt; {
        try {
          ws.close(1012, 'restart');
        } catch {}
      }, 160);
    }
  });

  const schedules = [];
  let reachedConn4 = false;
  const client = createRawDeviceClient({
    url: &#96;ws://127.0.0.1:&#36;{port}&#96;,
    baseMs: 40,
    maxMs: 320,
    jitterRatio: 0,
    stableResetMs: 100,
    sendHelloOnOpen: false,
    onScheduleReconnect: (ev) =&gt; schedules.push(ev),
    onWelcome: (msg) =&gt; {
      if (msg.conn &gt;= 4) reachedConn4 = true;
    },
  });

  try {
    client.start();
    const deadline = Date.now() + 1800;
    while (!reachedConn4 &amp;&amp; Date.now() &lt; deadline) {
      await sleep(25);
    }
  } finally {
    client.stop();
    await new Promise((r) =&gt; wss.close(() =&gt; r()));
  }

  const delays = schedules.slice(0, 3).map((x) =&gt; x.delay);
  const grewOnInstantDrop = delays.length &gt;= 2 &amp;&amp; delays[0] === 40 &amp;&amp; delays[1] === 80;
  const resetAfterStable = delays.length &gt;= 3 &amp;&amp; delays[2] === 40;
  const ok4c = grewOnInstantDrop &amp;&amp; resetAfterStable &amp;&amp; reachedConn4;

  const pass = ok4a &amp;&amp; ok4b &amp;&amp; ok4c;
  console.log(&#96;--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
  console.log(
    &#96;  [4a] Backoff + cap + jitter: mid=&#36;{midSeq.join(',')} | at3=[&#36;{minAt3}..&#36;{maxAt3}] (expected 3200..4800) | ok=&#36;{ok4a}&#96;,
  );
  console.log(
    &#96;  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=&#36;{uniqueBuckets} (&gt;=5) | maxPerBucket=&#36;{maxPerBucket} (&lt;=5) | ok=&#36;{ok4b}&#96;,
  );
  console.log(
    &#96;  [4c] Stable-reset (2 instant drops then 1 stable): delays=&#36;{delays.join('-&gt;')} (expected 40-&gt;80-&gt;40) | reconnected=&#36;{reachedConn4} | ok=&#36;{ok4c}&#96;,
  );
  return pass;
}

// ─── Task 5 (Bai 9.3): 18-Byte Binary Telemetry &amp; Gateway Guardrails ─────────
async function runTask5() {
  const port = 19193;
  const stack = await startStack(port, {
    heartbeatMs: 5000,
    maxPayloadBytes: 4096,
    maxAudioBytes: 4096,
  });

  const dashboard = await connectDashboard(port, 1);
  const receivedTele = [];
  dashboard.on('maker:device:telemetry', (ev) =&gt; receivedTele.push(ev));

  try {
    await new Promise((r) =&gt; dashboard.emit('maker:device:join', 1, r));

    // [5a] 18-byte binary telemetry round-trip + bridge
    const sample = { temp: 25.3, hum: 60.5, rssi: -58, battery: 87, uptime: 3600, seq: 42 };
    const jsonBytes = Buffer.byteLength(JSON.stringify({ t: 'telemetry', ...sample }), 'utf8');
    const binBuf = encodeBinaryTelemetry(sample);
    const headerOk = binBuf.byteLength === BIN_TELEMETRY_BYTES &amp;&amp; binBuf[0] === BIN_MAGIC_TELEMETRY &amp;&amp; binBuf[1] === BIN_TELEMETRY_VERSION;
    let decoded = null;
    try {
      decoded = decodeBinaryTelemetry(binBuf);
    } catch {}
    const roundTripOk =
      Boolean(decoded) &amp;&amp;
      decoded.temp === 25.3 &amp;&amp;
      decoded.hum === 60.5 &amp;&amp;
      decoded.rssi === -58 &amp;&amp;
      decoded.battery === 87 &amp;&amp;
      decoded.uptime === 3600 &amp;&amp;
      decoded.seq === 42;

    const ws1 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    });
    const ws1Errors = [];
    ws1.on('message', (raw, isBin) =&gt; {
      if (isBin) return;
      try {
        const m = JSON.parse(raw.toString('utf8'));
        if (m.t === 'error') ws1Errors.push(m);
      } catch {}
    });
    await new Promise((r) =&gt; ws1.once('open', r));
    await sleep(30);

    ws1.send(binBuf, { binary: true });
    await sleep(80);
    const binBridgeEv = receivedTele.find((e) =&gt; e.format === 'binary' &amp;&amp; e.deviceId === 1);
    const binBridgedOk = Boolean(binBridgeEv &amp;&amp; binBridgeEv.payload?.temp === 25.3 &amp;&amp; binBridgeEv.payload?.seq === 42);
    const ok5a = headerOk &amp;&amp; roundTripOk &amp;&amp; binBridgedOk;

    // [5b] Malformed JSON must be ignored without closing the link
    ws1.send('{not-valid-json');
    await sleep(50);
    const linkOpenAfterMalformed = ws1.readyState === WebSocket.OPEN;
    if (linkOpenAfterMalformed) {
      ws1.send(JSON.stringify({ t: 'telemetry', temp: 26.1, rssi: -55, uptime: 3601 }));
    }
    await sleep(80);
    const validAfterMalformed = receivedTele.some((e) =&gt; e.format === 'json' &amp;&amp; e.payload?.temp === 26.1);
    const malformedCount = stack.gateway.getStats().malformedFramesIgnored;
    const ok5b = linkOpenAfterMalformed &amp;&amp; validAfterMalformed &amp;&amp; malformedCount &gt;= 1;

    // [5c] Audio cap (4096 B) -&gt; JSON error + keep open; maxPayload (4096 B) -&gt; close 1009
    if (ws1.readyState === WebSocket.OPEN) {
      const audioChunk = Buffer.concat([Buffer.from([BIN_MAGIC_AUDIO]), Buffer.alloc(2048, 0x11)]);
      ws1.send(audioChunk, { binary: true });
      ws1.send(audioChunk, { binary: true });
      ws1.send(audioChunk, { binary: true }); // 6144 B &gt; 4096 B -&gt; trigger reset
      await sleep(80);
    }
    const audioErr = ws1Errors.find((e) =&gt; e.scope === 'audio' &amp;&amp; e.msg === 'turn too long, buffer reset');
    const audioLinkOpen = ws1.readyState === WebSocket.OPEN;
    const audioResets = stack.gateway.getStats().audioResets;

    const ws2 = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_2', 'x-device-secret': SECRET_2 },
    });
    await new Promise((r) =&gt; ws2.once('open', r));
    let oversizedCode = 0;
    const ws2Closed = new Promise((r) =&gt; {
      ws2.once('close', (code) =&gt; {
        oversizedCode = code;
        r();
      });
    });
    ws2.send(Buffer.alloc(6000, 0x22), { binary: true });
    await Promise.race([ws2Closed, sleep(200)]);
    const oversizedClose = oversizedCode;

    ws1.terminate();
    ws2.terminate();
    await sleep(30);

    const ok5c = Boolean(audioErr) &amp;&amp; audioLinkOpen &amp;&amp; audioResets &gt;= 1 &amp;&amp; oversizedClose === 1009;
    const pass = ok5a &amp;&amp; ok5b &amp;&amp; ok5c;
    console.log(&#96;--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(
      &#96;  [5a] Binary telemetry: binBytes=&#36;{binBuf.byteLength}B (expected 18B, vs JSON &#36;{jsonBytes}B) | headerOk=&#36;{headerOk} | roundTripOk=&#36;{roundTripOk} | bridgedOk=&#36;{binBridgedOk} | ok=&#36;{ok5a}&#96;,
    );
    console.log(
      &#96;  [5b] Malformed JSON guardrail: linkKeptOpen=&#36;{linkOpenAfterMalformed} | malformedIgnored=&#36;{malformedCount} | validAfter=&#36;{validAfterMalformed} | ok=&#36;{ok5b}&#96;,
    );
    console.log(
      &#96;  [5c] Size caps: audioResetErr=&#36;{Boolean(audioErr)} | audioLinkOpen=&#36;{audioLinkOpen} | oversizedClose=&#36;{oversizedClose} (expected 1009) | ok=&#36;{ok5c}&#96;,
    );
    return pass;
  } finally {
    dashboard.disconnect();
    await stack.stop();
  }
}

// ─── Task 6 (Bai 9.4 &amp; 9.5): Bridge Auth, Atomic Command Flush &amp; Transport Audit
async function runTask6() {
  const port = 19194;
  const commandStore = createCommandStore({
    dbDelayMs: 25,
    initialCommands: [
      { id: 501, deviceId: 1, type: 'move', payload: { step: 1 }, status: 'PENDING' },
      { id: 502, deviceId: 1, type: 'move', payload: { step: 2 }, status: 'PENDING' },
      { id: 503, deviceId: 1, type: 'led', payload: { on: true }, status: 'PENDING' },
    ],
  });
  const stack = await startStack(port, { heartbeatMs: 5000, commandStore });

  const anSock = await connectDashboard(port, 1);
  const binhSock = await connectDashboard(port, 2);
  const strangerSock = await connectDashboard(port, 3);

  const anEvents = [];
  const binhEvents = [];
  const strangerEvents = [];
  anSock.on('maker:device:telemetry', (e) =&gt; anEvents.push(e));
  binhSock.on('maker:device:telemetry', (e) =&gt; binhEvents.push(e));
  strangerSock.on('maker:device:telemetry', (e) =&gt; strangerEvents.push(e));

  const dev1Client = createRawDeviceClient({
    url: &#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;,
    headers: { 'x-device-key': 'mk_lab_1', 'x-device-secret': SECRET_1 },
    sendHelloOnOpen: true,
    baseMs: 50,
    maxMs: 200,
  });
  let dev2Ws = null;

  try {
    // Ca 3 user cung xin join ca thiet bi 1 va 2
    await Promise.all([
      new Promise((r) =&gt; anSock.emit('maker:device:join', 1, r)),
      new Promise((r) =&gt; anSock.emit('maker:device:join', 2, r)),
      new Promise((r) =&gt; binhSock.emit('maker:device:join', 1, r)),
      new Promise((r) =&gt; binhSock.emit('maker:device:join', 2, r)),
      new Promise((r) =&gt; strangerSock.emit('maker:device:join', 1, r)),
      new Promise((r) =&gt; strangerSock.emit('maker:device:join', 2, r)),
    ]);

    // [6b] Kiem nguoi la gui command truoc khi bo 1 len
    const strangerCmdAck = await new Promise((r) =&gt;
      strangerSock.emit('maker:device:command', { deviceId: 1, type: 'reboot', payload: {} }, r),
    );
    const strangerCmdBlocked = strangerCmdAck?.ok === false &amp;&amp; strangerCmdAck?.error === 'forbidden';

    // Bo 1 va bo 2 noi len (bo 1 tu dong gui hello -&gt; kich hoat flush 3 lenh PENDING #501..#503!)
    const dev1Opened = new Promise((r) =&gt; {
      const check = setInterval(() =&gt; {
        if (dev1Client.getSocket()?.readyState === WebSocket.OPEN) {
          clearInterval(check);
          r();
        }
      }, 15);
    });
    dev1Client.start();
    dev2Ws = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/device-ws&#96;, {
      headers: { 'x-device-key': 'mk_lab_2', 'x-device-secret': SECRET_2 },
    });
    const dev2Opened = new Promise((r) =&gt; {
      if (dev2Ws.readyState === WebSocket.OPEN) r();
      else dev2Ws.once('open', r);
    });
    await Promise.all([dev1Opened, dev2Opened]);
    await sleep(160);

    // [6a] Bo 1 gui 1 JSON telemetry + 1 binary telemetry; Bo 2 gui 1 JSON telemetry
    dev1Client.sendJson({ t: 'telemetry', temp: 24.5, hum: 55, rssi: -60, battery: 90, uptime: 100, seq: 1 });
    const binFrame = encodeBinaryTelemetry({ temp: 24.8, hum: 56, rssi: -59, battery: 90, uptime: 101, seq: 2 });
    if (binFrame.byteLength === BIN_TELEMETRY_BYTES) {
      dev1Client.sendBinary(binFrame);
    }
    dev2Ws.send(JSON.stringify({ t: 'telemetry', temp: 28.0, hum: 62, rssi: -64, battery: 75, uptime: 200, seq: 1 }));
    await sleep(120);

    const anOnlyDev1 = anEvents.length === 2 &amp;&amp; anEvents.every((e) =&gt; e.deviceId === 1);
    const formatsSeen = [...new Set(anEvents.map((e) =&gt; e.format))].sort().join('+');
    const binhOnlyDev2 = binhEvents.length === 1 &amp;&amp; binhEvents.every((e) =&gt; e.deviceId === 2);
    const strangerLeak = strangerEvents.length;
    const ok6a = anOnlyDev1 &amp;&amp; formatsSeen === 'binary+json' &amp;&amp; binhOnlyDev2 &amp;&amp; strangerLeak === 0;

    // Kiem so luong lenh #501, #502, #503 bo 1 da nhan
    const cmds = dev1Client.getStats().receivedCommands;
    const counts = new Map();
    for (const c of cmds) counts.set(c.id, (counts.get(c.id) || 0) + 1);
    const summary = [501, 502, 503].map((id) =&gt; &#96;#&#36;{id}x&#36;{counts.get(id) || 0}&#96;).join(' ');
    const exactOnce = cmds.length === 3 &amp;&amp; counts.get(501) === 1 &amp;&amp; counts.get(502) === 1 &amp;&amp; counts.get(503) === 1;
    const ok6b = strangerCmdBlocked &amp;&amp; exactOnce;

    // [6c] Platform transport decision audit (Bai 9.5)
    const cases = [
      {
        input: { id: 'web-dashboard', platform: 'browser', hasOfficialSocketIoClient: true, needsRealtime: true, streamsRawBinaryAudio: false, constrainedMcu: false },
        expected: 'socket.io',
      },
      {
        input: { id: 'raspberry-pi-kiosk', platform: 'node-rpi', hasOfficialSocketIoClient: true, needsRealtime: true, streamsRawBinaryAudio: false, constrainedMcu: false },
        expected: 'socket.io',
      },
      {
        input: { id: 'mobile-app-ios-android', platform: 'mobile', hasOfficialSocketIoClient: true, needsRealtime: true, streamsRawBinaryAudio: false, constrainedMcu: false },
        expected: 'socket.io',
      },
      {
        input: { id: 'esp32-voice-sensor', platform: 'esp32', hasOfficialSocketIoClient: false, needsRealtime: true, streamsRawBinaryAudio: true, constrainedMcu: true },
        expected: 'raw-ws-bridge',
      },
      {
        input: { id: 'water-meter-5min', platform: 'esp32', hasOfficialSocketIoClient: false, needsRealtime: false, streamsRawBinaryAudio: false, constrainedMcu: true, intervalSec: 300 },
        expected: 'http-polling',
      },
    ];
    let auditCorrect = 0;
    const wrongIds = [];
    for (const c of cases) {
      const res = recommendClientTransport(c.input);
      if (res?.transport === c.expected) auditCorrect += 1;
      else wrongIds.push(&#96;&#36;{c.input.id}-&gt;&#36;{res?.transport}&#96;);
    }
    const ok6c = auditCorrect === cases.length;

    const pass = ok6a &amp;&amp; ok6b &amp;&amp; ok6c;
    console.log(&#96;--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): &#36;{pass ? 'PASS' : 'FAIL'} ---&#96;);
    console.log(
      &#96;  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=&#36;{anOnlyDev1} | formats=&#36;{formatsSeen || 'none'} | binhOnlyDev2=&#36;{binhOnlyDev2} | strangerLeak=&#36;{strangerLeak} | ok=&#36;{ok6a}&#96;,
    );
    console.log(
      &#96;  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=&#36;{strangerCmdBlocked} | delivered=&#36;{summary} (total=&#36;{cmds.length}, expected=3) | ok=&#36;{ok6b}&#96;,
    );
    console.log(
      &#96;  [6c] Transport audit (Bai 9.5): matched=&#36;{auditCorrect}/5&#36;{wrongIds.length ? &#96; (sai: &#36;{wrongIds.join(', ')})&#96; : ''} | ok=&#36;{ok6c}&#96;,
    );
    return pass;
  } finally {
    dev1Client.stop();
    if (dev2Ws) dev2Ws.terminate();
    anSock.disconnect();
    binhSock.disconnect();
    strangerSock.disconnect();
    await stack.stop();
  }
}

async function main() {
  const mode = process.argv[2] || 'all';
  if (mode === '3') {
    const ok = await runTask3();
    process.exit(ok ? 0 : 1);
  }
  if (mode === '4') {
    const ok = await runTask4();
    process.exit(ok ? 0 : 1);
  }
  if (mode === '5') {
    const ok = await runTask5();
    process.exit(ok ? 0 : 1);
  }
  if (mode === '6') {
    const ok = await runTask6();
    process.exit(ok ? 0 : 1);
  }

  const header =
    mode === 'diagnose'
      ? '=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 9 (CHUONG 9) ==='
      : '=== NGHIEM THU TOAN BO LAB CHUONG 9 (Tasks 3-6) ===';
  console.log(header);
  console.log('');

  let passed = 0;
  if (await runTask3()) passed += 1;
  console.log('');
  if (await runTask4()) passed += 1;
  console.log('');
  if (await runTask5()) passed += 1;
  console.log('');
  if (await runTask6()) passed += 1;
  console.log('');

  const footer =
    mode === 'diagnose'
      ? &#96;=== KET QUA CHAN DOAN: &#36;{passed}/4 nhiem vu PASS (can sua cac muc FAIL o Tasks 3-6) ===&#96;
      : &#96;=== TONG KET NGHIEM THU: &#36;{passed}/4 nhiem vu PASS ===&#96;;
  console.log(footer);
  process.exit(mode === 'diagnose' ? 0 : passed === 4 ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error('LOI KHONG MONG DOI:', err);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Bước 1 — Kiểm tra môi trường và cây thư mục khởi đầu:</strong> Luôn chạy lệnh từ <strong>thư mục gốc của workspace</strong>. Khối 📦 ở trên đã tạo thư mục gốc đó (<code>lab-io-9/</code>) cùng mọi tệp khởi đầu; giờ hãy cài đúng phiên bản các gói npm bên dưới. Bạn chỉ sửa hai tệp <code>chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code> (Nhiệm vụ 3–6) — tuyệt đối không sửa <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash"># 1) Neu dung thu muc moi chua co node_modules:
npm init -y &amp;&amp; npm i ws@8.21.2 socket.io@4.8.3 socket.io-client@4.8.3

# 2) Kiem tra phien ban Node va cac tep khoi dau tu thu muc goc:
node -v
ls -la chay/io-lab-9/khoi-dau

# Cay thu muc lam viec:
# chay/io-lab-9/khoi-dau/
# ├── do-giao-thuc.mjs     (Khung Nhiệm vụ 2 co 3 cho TODO — cong 19195-19198, SUA O NHIEM VU 2)
# ├── device-gateway.mjs   (Gateway &amp; client Sprint 9 bi hong — SUA O NHIEM VU 3-6)
# ├── chay-gateway.mjs     (Chay gateway tach roi tren cong 19191 de tu kiem bang curl o Nhiem vu 3)
# └── kiem-thu.mjs         (Bo chan doan &amp; nghiem thu — cong 19191-19194, KHONG SUA)</code></pre>

<p><strong>Bước 2 — Xem bản đồ các hàm xuất ra trước khi chẩn đoán:</strong> Mở <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code> trong trình soạn thảo để nắm hàm nào ứng với nhiệm vụ nào (chưa sửa gì vội):</p>
<pre><code class="language-javascript">// Tep can doc &amp; sua o Nhiem vu 3-6: chay/io-lab-9/khoi-dau/device-gateway.mjs
// Hang so &amp; tien ich dung chung (da viet san):
//   BIN_MAGIC_TELEMETRY = 0x01, BIN_MAGIC_AUDIO = 0x02,
//   BIN_TELEMETRY_VERSION = 1,  BIN_TELEMETRY_BYTES = 18,
//   sha256Hex(raw), createCommandStore({ dbDelayMs, initialCommands })
//
// Cac ham xuat ra theo tung nhiem vu:
//   Nhiem vu 3 -&gt; verifyDeviceSecret(providedSecret, expectedSha256Hex)
//              -&gt; createDeviceGateway(...) [xac thuc upgrade, 1 bo 1 socket 4001, dual heartbeat, visibility]
//   Nhiem vu 4 -&gt; computeBackoffDelay(attempt, { baseMs, maxMs, jitterRatio, rng })
//              -&gt; createRawDeviceClient(...) [backoff + jitter + stableResetMs + pong + khu trung lenh]
//   Nhiem vu 5 -&gt; encodeBinaryTelemetry(data) / decodeBinaryTelemetry(raw)
//              -&gt; createDeviceGateway(...) [giai ma 0x01, bo qua JSON hong, maxPayload 1009, tran audio 0x02]
//   Nhiem vu 6 -&gt; createDeviceGateway(...) [kiem quyen 2 chieu canAccessDevice/canControlDevice, claimPendingCommands]
//              -&gt; recommendClientTransport(target)</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán đủ 4 nhóm sự cố Sprint 9 trên mã khởi đầu nguyên trạng</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật (và kỳ thực tập OJT tại FPT Software), nguyên tắc vàng là tái hiện đủ triệu chứng trước khi đụng vào dòng mã nào. Chạy bộ chẩn đoán sẽ phơi bày rõ từng lỗ hổng bảo mật, nguy cơ bão nối lại, lỗi khung dữ liệu và lỗi đua giao trùng lệnh bám sát <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Bài 9.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">9.5</a>.</p>
<p><strong>Việc phải làm:</strong> Chạy <code>kiem-thu.mjs diagnose</code> khi chưa sửa bất kỳ dòng nào, rồi đối chiếu từng dòng <code>FAIL</code> với các đoạn <code>BUG</code> trong <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>. Lưu ý vì sao đang ở Nhiệm vụ 1 nhưng bảng kết quả bên dưới báo <code>0/4 PASS</code> và dán nhãn <code>Task 3</code>–<code>Task 6</code>: trong 5 ticket ban đầu, Ticket 1 là phần tự đo giao thức (<strong>Nhiệm vụ 2</strong>, nằm ngoài <code>diagnose</code>), còn Ticket 2–5 tương ứng đúng <strong>4 nhóm kiểm thử sự cố</strong> mà bạn sẽ lần lượt vá ở <strong>Nhiệm vụ 3–6</strong>.</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (mã khởi đầu nguyên trạng):</strong></p>
<div class="out">=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 9 (CHUONG 9) ===

--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): FAIL ---
  [3a] Auth &amp; single-socket: secretCheck=false | spoof=101 | badSecret=101 | staleClose=0 | onlineAfterReplace=true | ok=false
  [3b] Dual heartbeat: wsPing=false | jsonPing=false | healthyAlive=true | frozenDropped=false | hbDrops&gt;=1=false | ok=false
  [3c] Reconnect visibility: tracked=false | reconnects&gt;=3=false | hasGapMs=false | flapping=false | ok=false

--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): FAIL ---
  [4a] Backoff + cap + jitter: mid=1000,1000,1000,1000,1000,1000,1000 | at3=[1000..1000] (expected 3200..4800) | ok=false
  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=1 (&gt;=5) | maxPerBucket=20 (&lt;=5) | ok=false
  [4c] Stable-reset (2 instant drops then 1 stable): delays=40-&gt;40-&gt;40 (expected 40-&gt;80-&gt;40) | reconnected=true | ok=false

--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): FAIL ---
  [5a] Binary telemetry: binBytes=71B (expected 18B, vs JSON 87B) | headerOk=false | roundTripOk=true | bridgedOk=false | ok=false
  [5b] Malformed JSON guardrail: linkKeptOpen=false | malformedIgnored=0 | validAfter=false | ok=false
  [5c] Size caps: audioResetErr=false | audioLinkOpen=false | oversizedClose=0 (expected 1009) | ok=false

--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): FAIL ---
  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=false | formats=json | binhOnlyDev2=false | strangerLeak=2 | ok=false
  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=false | delivered=#501x2 #502x2 #503x2 (total=8, expected=3) | ok=false
  [6c] Transport audit (Bai 9.5): matched=2/5 (sai: web-dashboard-&gt;raw-ws-bridge, esp32-voice-sensor-&gt;socket.io, water-meter-5min-&gt;socket.io) | ok=false

=== KET QUA CHAN DOAN: 0/4 nhiem vu PASS (can sua cac muc FAIL o Tasks 3-6) ===</div>
<p>Hãy để ý hai lỗi cực "đau" hiện ngay trên màn hình: ở <code>[3a]</code>, kẻ giả mạo gửi <code>?deviceId=1</code> không hề có mật khẩu vẫn nhận <code>101</code> (nâng cấp WebSocket thành công!); còn ở <code>[6b]</code>, dòng <code>delivered=#501x2 #502x2 #503x2 (total=8, expected=3)</code> phơi bày CẢ lệnh <code>reboot</code> trái phép của người lạ lọt vào LẪN việc mỗi lệnh xếp hàng bị giao <strong>hai lần</strong> do <code>connection</code> và <code>hello</code> cùng đọc <code>findPendingAsync</code>!</p>
<p><strong>Đạt khi:</strong> Bạn thấy <code>0/4 nhiem vu PASS</code> khớp bảng trên và đã ghi chú nguyên nhân gốc của đủ 12 mục kiểm (<code>3a–3c</code>, <code>4a–4c</code>, <code>5a–5c</code>, <code>6a–6c</code>) ứng với từng <code>TODO</code> trong <code>device-gateway.mjs</code>.</p>

<h4>Nhiệm vụ 2 — Tự tay đo byte trên dây, khung nhị phân 18 B, bẫy <code>EIO=3</code> và <code>EIO=4</code> viết tay</h4>
<p><strong>Vì sao làm bước này:</strong> Đừng tranh cãi hiệu năng giao thức bằng cảm tính. <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Bài 9.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-9-3-framing">9.3</a> và <a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">9.5</a> đã phá vỡ lầm tưởng "Socket.IO làm tin telemetry JSON nặng thêm 60%": sự khác biệt thật nằm ở luồng nhị phân (gấp đôi số khung) và độ gọn trên vi điều khiển, cộng thêm cái bẫy <code>EIO=3</code> nổi tiếng của thư viện <code>Links2004/arduinoWebSockets</code>.</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code> và hoàn thành đúng 3 chỗ đánh dấu (<code>TODO 2a</code>, <code>TODO 2b</code>, <code>TODO 2c</code>):
<ol>
<li><strong><code>TODO 2a</code> — <code>encodeTelemetry18</code> &amp; <code>decodeTelemetry18</code>:</strong> Đóng gói <code>{ temp, hum, rssi, battery, uptime, seq }</code> vào một <code>Buffer</code> 18 byte chuẩn Little-Endian (<code>[0]</code> magic <code>0x01</code>, <code>[1]</code> version <code>1</code>, <code>[2..5]</code> <code>FloatLE</code> temp, <code>[6..9]</code> <code>FloatLE</code> hum, <code>[10]</code> <code>Int8</code> rssi, <code>[11]</code> <code>UInt8</code> battery, <code>[12..15]</code> <code>UInt32LE</code> uptime, <code>[16..17]</code> <code>UInt16LE</code> seq) rồi giải mã ngược lại cho khớp hoàn toàn.</li>
<li><strong><code>TODO 2b</code> — <code>probeEio3Trap(port)</code>:</strong> Gọi <code>fetch(&#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=3&amp;transport=polling&#96;)</code> và trả về <code>{ status, body }</code> để tái hiện chính xác chuyện xảy ra khi hàm <code>SocketIOclient.begin()</code> của Arduino gọi vào server Socket.IO v4.</li>
<li><strong><code>TODO 2c</code> — <code>runHandwrittenEio4Client(port)</code>:</strong> Mở client raw <code>ws</code> tới <code>ws://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket</code>, nhận <code>0{...}</code> (OPEN) thì gửi <code>40{"userId":1}</code> (CONNECT kèm xác thực), nhận <code>40{...}</code> thì gửi <code>42["maker:device:join",1]</code>, gặp ping <code>2</code> thì trả <code>3</code>, và ghi lại gói <code>42["maker:device:telemetry",...]</code> nhận được.</li>
</ol>
Chạy lệnh đo và đọc kỹ bốn nhóm kết quả:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/do-giao-thuc.mjs</code></pre>
<p><strong>Output mong đợi (sau khi hoàn thành <code>TODO 2a–2c</code>):</strong></p>
<div class="out">=== [Task 2] DO THUC TE GIAO THUC CHUONG 9 (Bai 9.1, 9.3, 9.5) ===

--- Thi nghiem A1 (Bai 9.1): 10 tin telemetry JSON tren proxy TCP ---
  raw ws    | bat tay TX=224B RX=129B | 10 telemetry TX=580B (58 B/tin, 10 khung)
  socket.io | bat tay TX=280B RX=272B | 10 telemetry TX=580B (58 B/tin, 10 khung)
  ket luan  | cung_co_tin_telemetry=true (chenh_bat_tay_RX=+143B 1 lan duy nhat)

--- Thi nghiem A2 (Bai 9.1 &amp; 9.3): 1 giay PCM (16 khoi x 2048B = 32768B) ---
  raw ws sendBIN         | TX=32944B | frames=18 | overhead=+0.5%
  socket.io Buffer       | TX=33730B | frames=34 | overhead=+2.9%
  socket.io JSON base64  | TX=44178B | frames=18 | overhead=+34.8%

--- Thi nghiem B (Bai 9.3): JSON vs Custom Binary 18 B (6 truong cam bien) ---
  JSON text      | payload=87B (+6B WS mask=93B) | 1Hz=7.66 MB/ngay | 20Hz=153.26 MB/ngay
  Binary 18B     | payload=18B (+6B WS mask=24B) | 1Hz=1.98 MB/ngay | 20Hz=39.55 MB/ngay
  ti le &amp; kiem   | ratio=4.83x nho hon | roundTripOk=true | hex=01016666ca4100007242c657100e00002a00

--- Thi nghiem C (Bai 9.5): Co goi socket.io-client, bay EIO=3 &amp; EIO=4 viet tay ---
  bundle 4.8.3   | socket.io.min.js=46822B | gzip=14705B
  bay EIO=3      | HTTP=400 | body={"code":5,"message":"Unsupported protocol version"}
  EIO=4 raw ws   | RX 0{OPEN} -&gt; TX 40{"userId":1} -&gt; RX 40{CONNECTED} -&gt; TX 42["maker:device:join",1] -&gt; RX 42["maker:device:telemetry",{"deviceId":1,"temp":25.3,"rssi":-58}]

=== HOAN TAT DO THUC TE TASK 2 ===</div>
<p>Các con số chạy thật lập tức giải quyết trọn vẹn tranh cãi: (1) telemetry JSON nặng <strong>đúng 58 B/tin y hệt nhau</strong> trên cả raw <code>ws</code> lẫn Socket.IO (<code>cung_co_tin_telemetry=true</code>) — chỉ khác cú bắt tay ban đầu <code>+143 B</code> một lần duy nhất; (2) luồng âm thanh PCM nhị phân mới là chỗ raw <code>ws</code> thắng đậm (<code>18</code> khung / <code>+0.5%</code> so với Socket.IO tách đôi thành <code>34</code> khung / <code>+2.9%</code> và JSON base64 phình <code>+34.8%</code>); (3) nhị phân 18 byte giảm cỡ telemetry <strong>4,83 lần</strong> (rất đáng ở 20 Hz: 153,26 MB &rarr; 39,55 MB/ngày, còn ở 1 Hz chỉ 7,66 MB/ngày thì JSON vẫn quá nhẹ và dễ đọc); và (4) gói trình duyệt <code>socket.io.min.js</code> chỉ ~14,7 KB sau gzip, trong khi <code>EIO=3</code> bị từ chối ngay lập tức bằng HTTP 400 mã lỗi 5.</p>
<p><strong>Đạt khi:</strong> Lệnh so khớp mọi dòng trừ dòng <code>bundle 4.8.3 ... gzip=</code> là <code>diff -u &lt;(node chay/io-lab-9/khoi-dau/do-giao-thuc.mjs | grep -v 'gzip=') &lt;(grep -v 'gzip=' chay/io-lab-9/giai/task2-do-giao-thuc.txt)</code> trả mã thoát <code>0</code> (trên Windows lọc <code>gzip=</code> bằng <code>findstr /v "gzip="</code> rồi so bằng <code>fc</code>), xác nhận khớp <code>58 B/tin</code>, <code>18</code> so với <code>34</code> khung PCM, nhị phân nhỏ hơn <code>4.83x</code> với <code>roundTripOk=true</code>, <code>bay EIO=3</code> ra <code>HTTP=400</code> và đủ chuỗi 5 bước <code>EIO=4</code>. Riêng dòng <code>bundle 4.8.3</code>, kiểm <code>socket.io.min.js=46822B</code> khớp chính xác; giá trị <code>gzip=</code> (quanh <code>14705B</code>) lệch vài byte giữa các bản zlib hệ điều hành là bình thường và <strong>không</strong> tính là lỗi.</p>

<h4>Nhiệm vụ 3 — Vá xác thực lúc upgrade, thay thế socket cũ, dual heartbeat &amp; phát hiện bo flapping</h4>
<p><strong>Vì sao làm bước này:</strong> Dùng raw <code>ws</code> đồng nghĩa bạn không còn lớp bảo vệ miễn phí của Socket.IO (<a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Bài 9.1</a> &amp; <a href="/courses/socket-io/learn?lessonSlug=io-9-2-reconnect">9.2</a>) — tự bạn phải dựng bốn chốt an toàn cốt lõi ở phía server.</p>
<p><strong>Việc phải làm:</strong> Trong <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>, sửa ba chỗ:
<ol>
<li><strong><code>verifyDeviceSecret(providedSecret, expectedSha256Hex)</code>:</strong> Kiểm đầu vào khác rỗng và chuỗi băm đúng 64 ký tự hex, băm <code>providedSecret</code> bằng <code>crypto.createHash('sha256')</code>, rồi so sánh hai <code>Buffer</code> bằng <code>crypto.timingSafeEqual</code> (hằng thời gian, tránh timing attack và tránh nghẽn CPU như <code>bcrypt</code>).</li>
<li><strong>Xác thực upgrade &amp; bất biến 1 bo = 1 socket trong <code>createDeviceGateway</code>:</strong> Ở <code>onUpgrade</code>, bắt buộc có đủ header <code>x-device-key</code> và <code>x-device-secret</code> (xoá bỏ đường tắt <code>?deviceId=</code> cực nguy hiểm!) và trả <code>HTTP/1.1 401 Unauthorized</code> + <code>socket.destroy()</code> nếu sai. Khi cùng một bo nối lại lúc socket cũ còn trong <code>connections</code>, xoá mục cũ trước rồi đóng socket cũ bằng mã <code>4001</code>, và trong <code>ws.on('close')</code> chỉ xoá / phát <code>OFFLINE</code> nếu <code>connections.get(device.deviceId) === conn</code>.</li>
<li><strong>Dual heartbeat &amp; giám sát nối lại (server-side visibility):</strong> Mỗi <code>heartbeatMs</code>, duyệt <code>connections</code>: nếu <code>!conn.alive</code> thì tăng <code>heartbeatDrops</code> và gọi <code>conn.ws.terminate()</code>; ngược lại đặt <code>conn.alive = false</code>, gửi JSON <code>{"t":"ping"}</code> ĐỒNG THỜI gọi <code>conn.ws.ping()</code>. Đặt <code>conn.alive = true</code> khi nhận sự kiện <code>ws.on('pong')</code> hoặc bất kỳ <code>message</code> nào. Cập nhật <code>visibility</code> gồm <code>{ connectCount, reconnectCount, lastConnectAt, lastGapMs, flapping }</code> (bật <code>flapping</code> khi <code>reconnectCount &gt;= flappingThreshold &amp;&amp; gapMs !== null &amp;&amp; gapMs &lt;= flappingGapMs</code>).</li>
</ol>
Kiểm riêng Nhiệm vụ 3:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): PASS ---
  [3a] Auth &amp; single-socket: secretCheck=true | spoof=401 | badSecret=401 | staleClose=4001 | onlineAfterReplace=true | ok=true
  [3b] Dual heartbeat: wsPing=true | jsonPing=true | healthyAlive=true | frozenDropped=true | hbDrops&gt;=1=true | ok=true
  [3c] Reconnect visibility: tracked=true | reconnects&gt;=3=true | hasGapMs=true | flapping=true | ok=true</div>
<p><strong>Bước nhỏ — Tự chứng minh xác thực upgrade bằng tay ngoài <code>kiem-thu.mjs</code>:</strong> Đừng chỉ dựa hoàn toàn vào bộ kiểm tự động. Hãy bật gateway tách rời ở Terminal 1 rồi dùng <code>curl -i</code> bắn thẳng 3 yêu cầu nâng cấp WebSocket chuẩn RFC 6455 từ Terminal 2 để tự mắt thấy mã HTTP <code>401</code> so với <code>101</code> trên dây (mẹo: thử Trường hợp 1 một lần <em>trước</em> khi sửa mã để tận mắt thấy gateway khởi đầu trả <code>HTTP/1.1 101 Switching Protocols</code> dù không hề có bí mật, rồi chạy đủ 3 trường hợp <em>sau</em> khi sửa; xong thì nhấn <code>Ctrl+C</code> ở Terminal 1 để tắt gateway):</p>
<pre><code class="language-bash"># Terminal 1: bat gateway tach roi tren 127.0.0.1:19191
node chay/io-lab-9/khoi-dau/chay-gateway.mjs

# Terminal 2 — Truong hop 1: gia mao ?deviceId=1 KHONG co header bi mat (phai tra 401 sau khi sua)
curl --noproxy 127.0.0.1 -i -s --max-time 1 --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" "http://127.0.0.1:19191/device-ws?deviceId=1"

# Terminal 2 — Truong hop 2: dung X-Device-Key nhung sai X-Device-Secret (phai tra 401)
curl --noproxy 127.0.0.1 -i -s --max-time 1 --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" -H "X-Device-Key: mk_lab_1" -H "X-Device-Secret: sai-mat-khau" "http://127.0.0.1:19191/device-ws"

# Terminal 2 — Truong hop 3: dung X-Device-Key + X-Device-Secret (phai tra 101 Switching Protocols)
curl --noproxy 127.0.0.1 -i -s --max-time 1 --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" -H "X-Device-Key: mk_lab_1" -H "X-Device-Secret: sec_labflow_esp32_board1_24bytes" "http://127.0.0.1:19191/device-ws"</code></pre>
<p><strong>Output mong đợi (sau khi vá Nhiệm vụ 3 — cờ <code>--max-time 1</code> giúp <code>curl</code> tự thoát sau 1 giây ở Trường hợp 3 khi kết nối đã nâng cấp giữ mở):</strong></p>
<div class="out">=== 1) Spoof ?deviceId=1 (khong co header bi mat) ===
HTTP/1.1 401 Unauthorized
Connection: close

=== 2) Sai X-Device-Secret ===
HTTP/1.1 401 Unauthorized
Connection: close

=== 3) Dung X-Device-Key + X-Device-Secret ===
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=</div>
<p><strong>Đạt khi:</strong> Nhiệm vụ 3 in <code>PASS</code> với <code>spoof=401</code>, <code>badSecret=401</code>, <code>staleClose=4001</code>, <code>wsPing=true</code>, <code>jsonPing=true</code>, <code>frozenDropped=true</code> và <code>flapping=true</code>, ĐỒNG THỜI các lệnh <code>curl -i</code> kiểm tay vào <code>chay-gateway.mjs</code> ghi nhận <code>HTTP/1.1 401 Unauthorized</code> cho Trường hợp 1–2 và <code>HTTP/1.1 101 Switching Protocols</code> cho Trường hợp 3.</p>

<h4>Nhiệm vụ 4 — Tự viết vòng nối lại exponential backoff + &plusmn;20% jitter + luật stable-reset</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-2-reconnect">Bài 9.2</a> đã đo tận mắt firmware thật của cuongthai.com gọi <code>ws.setReconnectInterval(3000)</code> (cố định 3 giây, không jitter) làm 300 bo khởi động cùng lúc kéo server kẹt cứng mãi không hội tụ. Khi dùng raw WebSocket, tự viết đúng vòng backoff có kỷ luật là bắt buộc.</p>
<p><strong>Việc phải làm:</strong> Trong <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>, sửa hai hàm:
<ol>
<li><strong><code>computeBackoffDelay(attempt, { baseMs, maxMs, jitterRatio, rng })</code>:</strong> Tính <code>exp = Math.min(baseMs * Math.pow(2, Math.max(0, attempt - 1)), maxMs)</code>, nhân thêm nhiễu đối xứng <code>1 + (rng() * 2 - 1) * jitterRatio</code>, và trả về <code>Math.max(1, Math.round(exp * factor))</code>.</li>
<li><strong><code>createRawDeviceClient</code>:</strong>
  <ul>
    <li>Tuân thủ <strong>Luật #4 của Bài 9.2</strong>: KHÔNG đặt <code>attempt = 0</code> ngay trong <code>sock.on('open')</code>! Hãy hẹn <code>stableTimer = setTimeout(() =&gt; { attempt = 0; }, stableResetMs)</code>, và huỷ <code>stableTimer</code> khi <code>close</code>/<code>stop</code> để các cú rớt tức thì vẫn tiếp tục tăng độ trễ lùi dần.</li>
    <li>Trả lời <code>{"t":"pong"}</code> khi nhận application-level <code>{"t":"ping"}</code> (nếu <code>autoPong &amp;&amp; !ignorePing</code>).</li>
    <li>(Thêm luôn <code>seenCommandIds = new Set()</code> để bỏ qua lệnh trùng <code>msg.id</code> — lớp phòng thủ thứ hai bạn sẽ dùng ở Nhiệm vụ 6!)</li>
  </ul>
</li>
</ol>
Kiểm riêng Nhiệm vụ 4:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): PASS ---
  [4a] Backoff + cap + jitter: mid=1000,2000,4000,8000,16000,30000,30000 | at3=[3200..4800] (expected 3200..4800) | ok=true
  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=8 (&gt;=5) | maxPerBucket=4 (&lt;=5) | ok=true
  [4c] Stable-reset (2 instant drops then 1 stable): delays=40-&gt;80-&gt;40 (expected 40-&gt;80-&gt;40) | reconnected=true | ok=true</div>
<p><strong>Đạt khi:</strong> Nhiệm vụ 4 in <code>PASS</code> với trần <code>30000</code>, cơn bão 20 bo rải ra <code>8</code> khung thời gian (<code>maxPerBucket=4</code>, giảm mạnh từ <code>20</code>), và chuỗi thực tế <code>40-&gt;80-&gt;40</code> chứng minh rớt tức thì vẫn tăng backoff còn sống ổn định thì reset về 40 ms.</p>

<h4>Nhiệm vụ 5 — Cài đặt khung telemetry nhị phân 18 byte và 3 chốt bảo vệ gateway</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-3-framing">Bài 9.3</a> chỉ ra hai vế của framing (đóng khung dữ liệu): khi tần suất vượt ~10 tin/giây (hoặc truyền âm thanh PCM), nhị phân tiết kiệm ~5&times; băng thông; còn phía server, gateway chuẩn production phải sống sót trước khung hỏng và chặn đứng nguy cơ tràn bộ nhớ.</p>
<p><strong>Việc phải làm:</strong> Trong <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>:
<ol>
<li><strong><code>encodeBinaryTelemetry</code> &amp; <code>decodeBinaryTelemetry</code>:</strong> Cài đúng cấu trúc nhị phân 18 byte Little-Endian (<code>0x01</code>, version <code>1</code>, <code>FloatLE</code> temp/hum, <code>Int8</code> rssi, <code>UInt8</code> battery, <code>UInt32LE</code> uptime, <code>UInt16LE</code> seq) và kiểm chặt chiều dài + magic/version khi giải mã.</li>
<li><strong>Định tuyến khung nhị phân trong <code>createDeviceGateway</code>:</strong> Ở <code>ws.on('message', (data, isBinary) =&gt; ...)</code>:
  <ul>
    <li>Khi <code>isBinary</code> và <code>buf[0] === BIN_MAGIC_TELEMETRY</code>: gọi <code>decodeBinaryTelemetry(buf)</code> trong <code>try/catch</code> rồi chuyển tiếp qua <code>emitToConsole(conn.deviceId, 'maker:device:telemetry', { deviceId: conn.deviceId, format: 'binary', payload })</code>.</li>
    <li>Khi <code>isBinary</code> và <code>buf[0] === BIN_MAGIC_AUDIO</code>: cộng dồn <code>conn.audioBytes += buf.byteLength - 1</code>; nếu vượt <code>maxAudioBytes</code> thì đặt lại <code>conn.audioBytes = 0</code>, tăng <code>audioResets</code>, gửi <code>{"t":"error","scope":"audio","msg":"turn too long, buffer reset"}</code> và giữ kết nối <strong>VẪN MỞ</strong>.</li>
  </ul>
</li>
<li><strong>Chốt bỏ qua JSON hỏng &amp; trần <code>maxPayload</code>:</strong> Truyền <code>maxPayload: maxPayloadBytes</code> vào <code>new WebSocketServer({ noServer: true, maxPayload: maxPayloadBytes })</code> để khung quá cỡ tự động đóng bằng mã RFC 6455 <code>1009</code>. Trong nhánh <code>catch</code> của khung text, xoá <code>ws.close(1002)</code> — chỉ tăng <code>malformedFramesIgnored</code> rồi <code>return</code>.</li>
</ol>
Kiểm riêng Nhiệm vụ 5:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): PASS ---
  [5a] Binary telemetry: binBytes=18B (expected 18B, vs JSON 87B) | headerOk=true | roundTripOk=true | bridgedOk=true | ok=true
  [5b] Malformed JSON guardrail: linkKeptOpen=true | malformedIgnored=1 | validAfter=true | ok=true
  [5c] Size caps: audioResetErr=true | audioLinkOpen=true | oversizedClose=1009 (expected 1009) | ok=true</div>
<p><strong>Đạt khi:</strong> Nhiệm vụ 5 in <code>PASS</code> với <code>binBytes=18B</code>, <code>linkKeptOpen=true</code> sau khung JSON hỏng, <code>audioResetErr=true</code> mà kết nối vẫn mở, và <code>oversizedClose=1009</code>.</p>

<h4>Nhiệm vụ 6 — Khoá quyền cầu Socket.IO hai chiều, vá xả lệnh PENDING trùng &amp; kiểm duyệt chọn transport</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-9-4-bridge">Bài 9.4</a> phát hiện một lỗi đua cực tinh vi ngay trong gateway thật của cuongthai.com (<code>device.gateway.ts:613-621,1072</code>) khiến mọi lệnh <code>PENDING</code> giao <strong>hai lần</strong> mỗi khi bo nối lại với độ trễ Postgres 2–5 ms — còn <a href="/courses/socket-io/learn?lessonSlug=io-9-5-lai-du">Bài 9.5</a> chốt luật chọn công nghệ để không tự bắn vào chân bằng raw WS ở nơi Socket.IO đã quá tốt.</p>
<p><strong>Việc phải làm:</strong> Trong <code>chay/io-lab-9/khoi-dau/device-gateway.mjs</code>:
<ol>
<li><strong>Phân quyền hai chiều phía dashboard:</strong> Trong <code>maker:device:join</code>, kiểm <code>deviceId</code> là số nguyên dương và gọi <code>await canAccessDevice(socket.data.userId, deviceId)</code>; nếu không có quyền thì trả <code>ack?.({ ok: false, error: 'forbidden' })</code> và KHÔNG gọi <code>socket.join(...)</code>. Trong <code>maker:device:command</code>, gọi <code>await canControlDevice(socket.data.userId, deviceId)</code>; nếu bị từ chối thì trả <code>ack?.({ ok: false, error: 'forbidden' })</code> và KHÔNG xếp hàng hay đẩy lệnh.</li>
<li><strong>Vá dứt điểm lỗi giao trùng lệnh <code>PENDING</code>:</strong> Xoá lời gọi <code>flushPendingBroken(conn)</code> chạy sớm trong <code>wss.on('connection')</code>! Chỉ xả lệnh xếp hàng <strong>đúng một lần</strong> ở <code>case 'hello':</code> bằng hàm nguyên tử <code>await commandStore.claimPendingCommands(conn.deviceId)</code> (tương đương SQL <code>UPDATE ... SET status='SENT' WHERE status='PENDING' RETURNING *</code>), ĐỒNG THỜI giữ <code>seenCommandIds</code> trong <code>createRawDeviceClient</code> làm chốt phòng thủ lớp hai.</li>
<li><strong>Sửa <code>recommendClientTransport(target)</code>:</strong> Trả <code>http-polling</code> khi <code>!target.needsRealtime || target.intervalSec &gt;= 60</code>; trả <code>raw-ws-bridge</code> khi <code>target.constrainedMcu || target.streamsRawBinaryAudio || !target.hasOfficialSocketIoClient</code>; các trường hợp còn lại trả <code>socket.io</code> (trình duyệt, Node.js/Raspberry Pi và app mobile iOS/Android đều dùng Socket.IO!).</li>
</ol>
Kiểm riêng Nhiệm vụ 6 rồi chạy nghiệm thu toàn bộ Lab 9:</p>
<pre><code class="language-bash">node chay/io-lab-9/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-9/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 6):</strong></p>
<div class="out">--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): PASS ---
  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=true | formats=binary+json | binhOnlyDev2=true | strangerLeak=0 | ok=true
  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=true | delivered=#501x1 #502x1 #503x1 (total=3, expected=3) | ok=true
  [6c] Transport audit (Bai 9.5): matched=5/5 | ok=true</div>
<p><strong>Đạt khi:</strong> Nhiệm vụ 6 in <code>PASS</code> (<code>strangerLeak=0</code>, <code>formats=binary+json</code>, <code>delivered=#501x1 #502x1 #503x1</code>, <code>matched=5/5</code>) và <code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code> với mã thoát <code>0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>bcrypt</code> cho bí mật thiết bị ngẫu nhiên hoặc tin <code>?deviceId=</code> mà không kiểm bí mật.</strong> Hai sai lầm đối cực đều phá hỏng cổng IoT trên production. Tin <code>?deviceId=1</code> giúp bất kỳ ai chiếm luồng telemetry của bo chỉ bằng một dòng lệnh. Ngược lại, băm bí mật thiết bị ngẫu nhiên 24 byte bằng <code>bcrypt</code> (cost 10, ~75 ms CPU/lần) biến đợt 300 bo khởi động lại sau mất điện thành cuộc tấn công tự DoS làm đứng event loop Node.js hơn 17 giây (Bài 9.2). Khoá máy ngẫu nhiên 24 byte có tới 192 bit độ ngẫu nhiên — hãy băm bằng SHA-256 và so bằng <code>crypto.timingSafeEqual</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt lại bộ đếm backoff ngay trong <code>ws.on('open')</code> thay vì đợi kết nối ổn định.</strong> Nếu proxy lỗi hoặc backend quá tải vừa chấp nhận nâng cấp TCP/WS xong đã đá kết nối sau 15 ms, việc reset <code>attempt = 0</code> ngay trong <code>open</code> sẽ làm cả đàn bo giã liên tục ở mức <code>baseMs</code> mãi mãi. Luôn reset <code>attempt = 0</code> trong bộ hẹn giờ <code>stableResetMs</code> (và huỷ bộ hẹn giờ đó khi <code>close</code>).</p></div>

<ul>
<li><strong>Triệu chứng:</strong> Sau khi bo nối lại nhanh, <code>isDeviceOnline(1)</code> bỗng lật thành <code>false</code> dù socket mới vẫn đang mở.<br><strong>Nguyên nhân:</strong> Sự kiện <code>close</code> của socket cũ chạy bất đồng bộ <em>sau</em> khi socket mới đã ghi vào <code>connections.set(1, newConn)</code>, nên lệnh <code>connections.delete(1)</code> không điều kiện đã xoá nhầm socket mới.<br><strong>Cách sửa:</strong> Xoá mục cũ trước khi đóng nó với mã <code>4001</code>, ĐỒNG THỜI bọc handler <code>close</code> bằng chốt <code>if (connections.get(deviceId) === conn)</code>.</li>
<li><strong>Triệu chứng:</strong> Chạy <code>do-giao-thuc.mjs</code> báo lỗi <code>ERR_PACKAGE_PATH_NOT_EXPORTED</code> khi gọi <code>require.resolve('socket.io-client/dist/socket.io.min.js')</code>.<br><strong>Nguyên nhân:</strong> Trường <code>exports</code> trong <code>package.json</code> của <code>socket.io-client</code> 4.8.3 không khai báo trực tiếp đường dẫn phụ <code>./dist/socket.io.min.js</code>.<br><strong>Cách sửa:</strong> Resolve <code>socket.io-client/package.json</code> trước rồi nối <code>path.join(path.dirname(...), 'dist', 'socket.io.min.js')</code>.</li>
<li><strong>Triệu chứng:</strong> Lệnh <code>PENDING</code> xếp hàng chạy hai lần mỗi khi bo nối lại dù cơ sở dữ liệu chỉ trễ 15–25 ms.<br><strong>Nguyên nhân:</strong> Tách <code>SELECT ... WHERE status='PENDING'</code> &rarr; <code>await</code> &rarr; <code>UPDATE status='SENT'</code> trên hai nhánh chạy chồng nhau (<code>connection</code> + <code>hello</code>) khiến cả hai nhánh đọc trùng các dòng <code>PENDING</code>.<br><strong>Cách sửa:</strong> Chỉ xả lệnh ở một điểm duy nhất là <code>hello</code> bằng thao tác nhận nguyên tử (<code>UPDATE ... WHERE status='PENDING' RETURNING *</code>), kết hợp khử trùng theo <code>cmd.id</code> phía thiết bị.</li>
<li><strong>Triệu chứng:</strong> Bo Arduino/ESP32 dùng <code>SocketIOclient</code> trong <code>Links2004/arduinoWebSockets</code> gọi vào server Socket.IO v4 nhận HTTP 400 <code>Unsupported protocol version</code>.<br><strong>Nguyên nhân:</strong> Thư viện đó mặc định đường dẫn <code>/socket.io/?EIO=3</code>, còn Socket.IO v4 yêu cầu <code>EIO=4</code> (kể cả bật <code>allowEIO3: true</code> cũng không gửi được payload <code>auth</code> trong gói <code>CONNECT</code>).<br><strong>Cách sửa:</strong> Hoặc truyền tường minh <code>/socket.io/?EIO=4</code> nếu thật sự cần Socket.IO, hoặc giữ raw WS RFC 6455 + cầu nối khi truyền luồng âm thanh nhị phân.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (Nhiệm vụ 2, 3, 4)</summary>
<p>Ở <strong>Nhiệm vụ 2</strong>, hãy hình dung <code>Buffer</code> Little-Endian như các ô byte cố định: <code>0</code> (1 B), <code>1</code> (1 B), <code>2</code> (4 B float), <code>6</code> (4 B float), <code>10</code> (1 B int có dấu), <code>11</code> (1 B uint), <code>12</code> (4 B uint32), <code>16</code> (2 B uint16) &rarr; tổng đúng <code>18</code> byte. Ở <strong>Nhiệm vụ 3</strong>, so sánh hai <code>Buffer</code> bằng chiều dài bằng <code>crypto.timingSafeEqual</code> (không so chuỗi bằng <code>===</code>), và nhớ trong <code>ws</code>: <code>ws.on('pong')</code> bắt khung pong chuẩn RFC 6455 còn JSON <code>{"t":"pong"}</code> đi qua <code>ws.on('message')</code>. Ở <strong>Nhiệm vụ 4</strong>, nhiễu đối xứng quanh <code>1.0</code> viết là <code>(rng() * 2 - 1) * jitterRatio</code> để <code>rng() = 0</code> cho <code>0.8</code>, <code>0.5</code> cho <code>1.0</code> và <code>1</code> cho <code>1.2</code>.</p>
</details>

<details><summary>Gợi ý 2 — Cấu trúc then chốt (Nhiệm vụ 5 &amp; Nhiệm vụ 6)</summary>
<p>Ở <strong>Nhiệm vụ 5</strong>, tham số thứ hai của <code>ws.on('message', (data, isBinary) =&gt; ...)</code> cho biết chính xác khung RFC 6455 là nhị phân (<code>opcode 0x2</code>) hay chữ (<code>opcode 0x1</code>) — đọc <code>buf[0]</code> trên khung nhị phân để phân biệt telemetry (<code>0x01</code>) với khối âm thanh PCM (<code>0x02</code>), và đặt <code>maxPayload: maxPayloadBytes</code> ngay trong <code>new WebSocketServer({ noServer: true, maxPayload: maxPayloadBytes })</code>. Ở <strong>Nhiệm vụ 6</strong>, để ý <code>createCommandStore</code> đã có sẵn hàm <code>claimPendingCommands(deviceId)</code> — hàm này đổi trạng thái <code>PENDING</code> &rarr; <code>SENT</code> đồng bộ trước độ trễ mô phỏng DB nên triệt tiêu hoàn toàn lỗi đua đọc-rồi-ghi.</p>
</details>

<details><summary>Gợi ý 3 — Khung mã gần lời giải cho các chỗ khó nhất</summary>
<pre><code class="language-javascript">// 1) So sanh SHA-256 hang thoi gian (Nhiem vu 3a)
const actualBuf = crypto.createHash('sha256').update(providedSecret, 'utf8').digest();
const expectedBuf = Buffer.from(expectedSha256Hex, 'hex');
return actualBuf.length === expectedBuf.length &amp;&amp; crypto.timingSafeEqual(actualBuf, expectedBuf);

// 2) Vong lap dual heartbeat (Nhiem vu 3b)
const heartbeatTimer = setInterval(() =&gt; {
  for (const conn of connections.values()) {
    if (!conn.alive) { heartbeatDrops += 1; conn.ws.terminate(); continue; }
    conn.alive = false;
    sendJson(conn, { t: 'ping' });
    try { conn.ws.ping(); } catch {}
  }
}, heartbeatMs);

// 3) Bo hen gio stable-reset trong createRawDeviceClient (Nhiem vu 4c)
sock.on('open', () =&gt; {
  stableTimer = setTimeout(() =&gt; { stableTimer = null; attempt = 0; }, stableResetMs);
  if (sendHelloOnOpen) sock.send(JSON.stringify({ t: 'hello', firmware: '1.2.0' }));
});
// Khi close: if (stableTimer) { clearTimeout(stableTimer); stableTimer = null; }</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead>
<tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
</thead>
<tbody>
<tr><td>Nhiệm vụ 1: Chẩn đoán đủ 4 nhóm sự cố Sprint 9</td><td>1</td><td><code>kiem-thu.mjs diagnose</code> trên mã khởi đầu hiện <code>0/4 PASS</code>; ánh xạ đủ từng dòng FAIL về Bài 9.1–9.5</td></tr>
<tr><td>Nhiệm vụ 2: Proxy TCP đo byte, nhị phân 18 B, bẫy <code>EIO=3</code> &amp; <code>EIO=4</code> viết tay</td><td>2</td><td><code>do-giao-thuc.mjs</code> ra khớp <code>58 B/tin</code>, <code>18 vs 34</code> khung PCM, <code>4.83x</code> nhị phân, HTTP 400 cho <code>EIO=3</code> và chuỗi 5 bước <code>EIO=4</code></td></tr>
<tr><td>Nhiệm vụ 3: Xác thực SHA-256 <code>timingSafeEqual</code>, đá cũ <code>4001</code>, dual heartbeat &amp; visibility</td><td>2</td><td><code>kiem-thu.mjs 3</code> in <code>PASS</code> (<code>spoof=401</code>, <code>staleClose=4001</code>, <code>wsPing=true</code>, <code>jsonPing=true</code>, <code>frozenDropped=true</code>, <code>flapping=true</code>)</td></tr>
<tr><td>Nhiệm vụ 4: Exponential backoff + &plusmn;20% jitter + phân tán bão + <code>stableResetMs</code></td><td>1.5</td><td><code>kiem-thu.mjs 4</code> in <code>PASS</code> (trần <code>30000</code>, <code>uniqueBuckets&gt;=5</code>, <code>maxPerBucket&lt;=5</code>, thực tế <code>40-&gt;80-&gt;40</code>)</td></tr>
<tr><td>Nhiệm vụ 5: Telemetry nhị phân 18 B + bỏ qua JSON hỏng + trần <code>1009</code> &amp; audio</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> in <code>PASS</code> (<code>18B</code> nối cầu xong, JSON hỏng giữ kết nối mở, lỗi reset audio, <code>oversizedClose=1009</code>)</td></tr>
<tr><td>Nhiệm vụ 6: Phân quyền cầu 2 chiều, xả <code>PENDING</code> nguyên tử (<code>#501x1</code>) &amp; chọn transport 5/5</td><td>2</td><td><code>kiem-thu.mjs 6</code> và <code>all</code> in <code>4/4 nhiem vu PASS</code> (<code>strangerLeak=0</code>, <code>formats=binary+json</code>, đủ đúng 3 lệnh, <code>matched=5/5</code>)</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mọi script thoát gọn mã <code>0</code>, chỉ mở cổng trong <code>19191–19198</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Lời giải Nhiệm vụ 2 (<code>chay/io-lab-9/giai/do-giao-thuc.mjs</code> — <code>TODO 2a–2c</code>):</strong></p>
<pre><code class="language-javascript">// TODO 2a: Dong goi &amp; giai ma telemetry nhi phan 18 byte Little-Endian
function encodeTelemetry18(sample) {
  const buf = Buffer.alloc(18);
  buf.writeUInt8(0x01, 0);
  buf.writeUInt8(1, 1);
  buf.writeFloatLE(sample.temp, 2);
  buf.writeFloatLE(sample.hum, 6);
  buf.writeInt8(sample.rssi, 10);
  buf.writeUInt8(sample.battery, 11);
  buf.writeUInt32LE(sample.uptime, 12);
  buf.writeUInt16LE(sample.seq, 16);
  return buf;
}

function decodeTelemetry18(buf) {
  return {
    temp: Number(buf.readFloatLE(2).toFixed(2)),
    hum: Number(buf.readFloatLE(6).toFixed(2)),
    rssi: buf.readInt8(10),
    battery: buf.readUInt8(11),
    uptime: buf.readUInt32LE(12),
    seq: buf.readUInt16LE(16),
  };
}

// TODO 2b: Tai hien bay EIO=3 mac dinh cua Links2004/arduinoWebSockets
async function probeEio3Trap(port) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{port}/socket.io/?EIO=3&amp;transport=polling&#96;);
  const body = await res.text();
  return { status: res.status, body };
}

// TODO 2c: Client Socket.IO EIO=4 viet tay tren raw ws
function runHandwrittenEio4Client(port) {
  return new Promise((resolve, reject) =&gt; {
    const ws = new WebSocket(&#96;ws://127.0.0.1:&#36;{port}/socket.io/?EIO=4&amp;transport=websocket&#96;);
    const trace = [];
    let settled = false;
    const finish = (err) =&gt; {
      if (settled) return;
      settled = true;
      try { ws.close(); } catch {}
      if (err) reject(err); else resolve(trace);
    };
    ws.on('message', (raw) =&gt; {
      const text = raw.toString('utf8');
      if (text.startsWith('0{')) {
        trace.push('RX 0{OPEN}');
        ws.send('40{"userId":1}');
        trace.push('TX 40{"userId":1}');
        return;
      }
      if (text.startsWith('40{')) {
        trace.push('RX 40{CONNECTED}');
        ws.send('42["maker:device:join",1]');
        trace.push('TX 42["maker:device:join",1]');
        return;
      }
      if (text === '2') { ws.send('3'); return; }
      if (text.startsWith('42["maker:device:telemetry"')) {
        trace.push(&#96;RX &#36;{text}&#96;);
        finish();
      }
    });
    ws.on('error', (err) =&gt; finish(err));
    setTimeout(() =&gt; finish(new Error('Handwritten EIO=4 timeout')), 3000).unref();
  });
}</code></pre>

<p><strong>Lời giải Nhiệm vụ 3–6 (<code>chay/io-lab-9/giai/device-gateway.mjs</code>):</strong></p>
<pre><code class="language-javascript">// chay/io-lab-9/giai/device-gateway.mjs (cac ham cot loi da sua cho Nhiem vu 3-6)
import crypto from 'node:crypto';
import WebSocket, { WebSocketServer } from 'ws';

export const BIN_MAGIC_TELEMETRY = 0x01;
export const BIN_MAGIC_AUDIO = 0x02;
export const BIN_TELEMETRY_VERSION = 1;
export const BIN_TELEMETRY_BYTES = 18;

// Nhiem vu 3a: Kiem bi mat SHA-256 hang thoi gian (tranh bao CPU bcrypt cho khoa ngau nhien)
export function verifyDeviceSecret(providedSecret, expectedSha256Hex) {
  if (typeof providedSecret !== 'string' || !providedSecret) return false;
  if (typeof expectedSha256Hex !== 'string' || !/^[0-9a-f]{64}&#36;/i.test(expectedSha256Hex)) return false;
  const actualBuf = crypto.createHash('sha256').update(providedSecret, 'utf8').digest();
  const expectedBuf = Buffer.from(expectedSha256Hex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

// Nhiem vu 4a: Exponential backoff + tran maxMs + jitter doi xung
export function computeBackoffDelay(
  attempt,
  { baseMs = 1000, maxMs = 30000, jitterRatio = 0.2, rng = Math.random } = {},
) {
  const step = Math.max(1, Number(attempt) || 1);
  const exp = Math.min(baseMs * Math.pow(2, step - 1), maxMs);
  const offset = (rng() * 2 - 1) * jitterRatio;
  return Math.max(1, Math.round(exp * (1 + offset)));
}

// Nhiem vu 5a: Khung telemetry nhi phan 18 byte Little-Endian
export function encodeBinaryTelemetry({ temp, hum, rssi, battery, uptime, seq }) {
  const buf = Buffer.alloc(BIN_TELEMETRY_BYTES);
  buf.writeUInt8(BIN_MAGIC_TELEMETRY, 0);
  buf.writeUInt8(BIN_TELEMETRY_VERSION, 1);
  buf.writeFloatLE(Number(temp), 2);
  buf.writeFloatLE(Number(hum), 6);
  buf.writeInt8(Math.max(-128, Math.min(127, Math.round(Number(rssi)))), 10);
  buf.writeUInt8(Math.max(0, Math.min(100, Math.round(Number(battery)))), 11);
  buf.writeUInt32LE(Math.max(0, Math.round(Number(uptime))) &gt;&gt;&gt; 0, 12);
  buf.writeUInt16LE(Math.max(0, Math.round(Number(seq))) &amp; 0xffff, 16);
  return buf;
}

export function decodeBinaryTelemetry(raw) {
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  if (buf.byteLength !== BIN_TELEMETRY_BYTES) throw new Error(&#96;INVALID_BINARY_LENGTH:&#36;{buf.byteLength}&#96;);
  if (buf.readUInt8(0) !== BIN_MAGIC_TELEMETRY || buf.readUInt8(1) !== BIN_TELEMETRY_VERSION) {
    throw new Error('INVALID_BINARY_HEADER');
  }
  return {
    temp: Number(buf.readFloatLE(2).toFixed(2)),
    hum: Number(buf.readFloatLE(6).toFixed(2)),
    rssi: buf.readInt8(10),
    battery: buf.readUInt8(11),
    uptime: buf.readUInt32LE(12),
    seq: buf.readUInt16LE(16),
  };
}

// Nhiem vu 3, 5, 6: Cac diem sua chinh trong createDeviceGateway
// - new WebSocketServer({ noServer: true, maxPayload: maxPayloadBytes })
// - onUpgrade: kiem x-device-key + verifyDeviceSecret(x-device-secret, secretHash); sai tra 401
// - connection: da socket cu bang close(4001), cap nhat visibility { reconnectCount, lastGapMs, flapping }
// - heartbeat: moi heartbeatMs goi terminate() neu !conn.alive, nguoc lai dat false + gui {"t":"ping"} + ws.ping()
// - message: binary 0x01 -&gt; decodeBinaryTelemetry + bridge; binary 0x02 -&gt; chan maxAudioBytes + JSON error;
//            text -&gt; try/catch JSON.parse (bo qua khung hong, KHONG dong link); case 'hello' -&gt; claimPendingCommands 1 lan
// - close: chi xoa &amp; emit OFFLINE neu connections.get(deviceId) === conn
// - Socket.IO handlers: kiem canAccessDevice truoc socket.join; kiem canControlDevice truoc khi xep/gui lenh

// Nhiem vu 6c: Kiem duyet chon transport theo nen tang (Bai 9.5)
export function recommendClientTransport(target) {
  if (!target.needsRealtime || (typeof target.intervalSec === 'number' &amp;&amp; target.intervalSec &gt;= 60)) {
    return { transport: 'http-polling', reason: 'Low-frequency non-realtime polling avoids persistent sockets on battery devices' };
  }
  if (target.constrainedMcu || target.streamsRawBinaryAudio || !target.hasOfficialSocketIoClient) {
    return { transport: 'raw-ws-bridge', reason: 'Constrained MCU or raw binary audio stream needs RFC 6455 raw WS bridged to Socket.IO' };
  }
  return { transport: 'socket.io', reason: 'Official socket.io-client gives built-in reconnect, rooms, ack, and debugging' };
}</code></pre>

<p><strong>Output chạy thật toàn bộ nghiệm thu (<code>node chay/io-lab-9/giai/kiem-thu.mjs all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 9 (Tasks 3-6) ===

--- Task 3 (Bai 9.1 &amp; 9.2 — Auth, Single-Socket, Heartbeat &amp; Visibility): PASS ---
  [3a] Auth &amp; single-socket: secretCheck=true | spoof=401 | badSecret=401 | staleClose=4001 | onlineAfterReplace=true | ok=true
  [3b] Dual heartbeat: wsPing=true | jsonPing=true | healthyAlive=true | frozenDropped=true | hbDrops&gt;=1=true | ok=true
  [3c] Reconnect visibility: tracked=true | reconnects&gt;=3=true | hasGapMs=true | flapping=true | ok=true

--- Task 4 (Bai 9.2 — Exponential Backoff, Jitter &amp; Stable-Reset): PASS ---
  [4a] Backoff + cap + jitter: mid=1000,2000,4000,8000,16000,30000,30000 | at3=[3200..4800] (expected 3200..4800) | ok=true
  [4b] Storm dispersion (20 boards, 50ms slots): uniqueBuckets=8 (&gt;=5) | maxPerBucket=4 (&lt;=5) | ok=true
  [4c] Stable-reset (2 instant drops then 1 stable): delays=40-&gt;80-&gt;40 (expected 40-&gt;80-&gt;40) | reconnected=true | ok=true

--- Task 5 (Bai 9.3 — Binary Telemetry Framing &amp; Guardrails): PASS ---
  [5a] Binary telemetry: binBytes=18B (expected 18B, vs JSON 87B) | headerOk=true | roundTripOk=true | bridgedOk=true | ok=true
  [5b] Malformed JSON guardrail: linkKeptOpen=true | malformedIgnored=1 | validAfter=true | ok=true
  [5c] Size caps: audioResetErr=true | audioLinkOpen=true | oversizedClose=1009 (expected 1009) | ok=true

--- Task 6 (Bai 9.4 &amp; 9.5 — Bridge Auth, Atomic Flush &amp; Transport Audit): PASS ---
  [6a] Bridge isolation &amp; loose coupling: anOnlyDev1=true | formats=binary+json | binhOnlyDev2=true | strangerLeak=0 | ok=true
  [6b] Reverse cmd &amp; atomic flush: strangerCmdBlocked=true | delivered=#501x1 #502x1 #503x1 (total=3, expected=3) | ok=true
  [6c] Transport audit (Bai 9.5): matched=5/5 | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Vì sao từng quyết định đều đáng giá:</strong> Đổi xác thực bí mật thiết bị từ <code>bcrypt</code> sang SHA-256 + <code>timingSafeEqual</code> giữ thời gian kiểm dưới 1 mili-giây kể cả khi hàng trăm bo cùng khởi động lại; dual heartbeat bắt được bo bị treo kể cả khi proxy dọc đường lọc mất một loại ping; exponential backoff &plusmn;20% jitter kèm <code>stableResetMs</code> biến cơn bão 20 bo cùng một khung thành 8 khung rải đều mà không reset khi gặp kết nối chập chờn; gói nhị phân 18 byte cắt 4,83&times; băng thông telemetry tần suất cao trong khi <code>maxPayload</code> (<code>1009</code>) và trần âm thanh bảo vệ RAM của VPS; và cây cầu vào room <code>maker:device:&lt;id&gt;</code> kèm kiểm quyền hai chiều + <code>claimPendingCommands</code> nguyên tử giữ ghép lỏng hoàn hảo và không bao giờ giao trùng lệnh. (Toàn bộ tệp lời giải chạy thẳng nằm ở <code>chay/io-lab-9/giai/device-gateway.mjs</code> và <code>chay/io-lab-9/giai/do-giao-thuc.mjs</code>.)</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Định tuyến lệnh ngược xuyên worker bằng Redis Pub/Sub (Bài 5.2 &amp; 9.4):</strong> Như Bài 9.4 đã cảnh báo, <code>connections</code> là một <code>Map</code> nằm trong RAM của từng tiến trình: nếu Worker A đang giữ raw WebSocket của bo #1 mà lệnh từ dashboard rơi vào Worker B, Worker B sẽ thấy <code>connections.get(1) === undefined</code>! Khác với phần lab chính (Nhiệm vụ 1–6), thử thách mở rộng này cần Redis: bạn có thể bật Redis thật (<code>redis-server --port 19199</code> hoặc Docker <code>docker run --rm -p 127.0.0.1:19199:6379 redis:7-alpine</code>), hoặc nếu máy đã cài <code>redis-server</code> thì chép <code>cong-cu/redis-tam.mjs</code> từ thư mục Lab 8 (khối 📦 của Lab 8 có ghi tệp này) sang <code>lab-io-9/cong-cu/redis-tam.mjs</code> rồi import helper dựng Redis tạm đó (từ <code>chay/io-lab-9/khoi-dau/</code>, viết <code>import { batRedisTam } from '../../../cong-cu/redis-tam.mjs'; const r = await batRedisTam(19199);</code> và luôn gọi <code>await r.tat()</code> trong <code>finally</code>). Nối 2 worker gateway qua <code>ioredis</code> đăng ký kênh <code>labflow:device-cmd</code> để Worker B phát lệnh sang đúng worker đang giữ bo #1. <em>Đạt khi:</em> gửi 5 lệnh <code>maker:device:command</code> liên tiếp qua Worker B thì cả 5 lệnh tới đúng bo #1 đang nối vào Worker A — đúng bo, không nhân đôi, không mất lệnh (và bo #2 trên Worker B không nhận nhầm lệnh nào).</li>
<li><strong>Tái hiện cái bẫy xác thực của <code>allowEIO3: true</code> (Bài 9.5):</strong> Dựng thêm một server Socket.IO 4.8.3 bật <code>allowEIO3: true</code> kèm middleware yêu cầu <code>socket.handshake.auth.userId</code>, rồi nối vào bằng client raw <code>ws</code> nói <code>EIO=3</code> (<code>/socket.io/?EIO=3&amp;transport=websocket</code>). Quan sát rằng dù nâng cấp HTTP thành công, khi gửi <code>40{"userId":1}</code> server vẫn trả <code>44"unauthorized"</code> vì giao thức EIO đời 3 không hỗ trợ gói auth trong <code>CONNECT</code>. <em>Đạt khi:</em> bạn bắt được cả khung <code>44"unauthorized"</code> trên <code>EIO=3</code> lẫn <code>40{"sid":...}</code> thành công trên <code>EIO=4</code>.</li>
<li><strong>Đo độ trễ đầu-cuối khi có trễ mạng WAN giả lập (Bài 9.4):</strong> Vì <code>do-giao-thuc.mjs</code> chỉ có hai proxy độc lập cho raw WS và Socket.IO chứ không có chuỗi cầu nối <code>bo &rarr; gateway &rarr; dashboard</code>, hãy tự viết một script nhỏ tách rời (vd <code>do-do-tre-e2e.mjs</code>) dựng <code>createDeviceGateway</code> (import từ <code>device-gateway.mjs</code> bạn vừa sửa hoặc <code>chay/io-lab-9/giai/device-gateway.mjs</code>), nối một client raw <code>ws</code> giả lập bo ESP32 cùng một client Socket.IO dashboard (<code>socket.io-client</code>), rồi chèn hai proxy TCP (tái dùng mẫu <code>createTcpProxy</code> từ <code>do-giao-thuc.mjs</code> kèm <code>setTimeout(..., delayMs)</code> trên từng gói chuyển tiếp) vào hai chặng: <code>bo &rarr; proxy1 (+25 ms) &rarr; gateway &rarr; proxy2 (+25 ms) &rarr; dashboard</code>. Gửi 20 tin telemetry gắn dấu <code>sentAt = performance.now()</code> và tính p50 / nhỏ nhất / lớn nhất ở mức <code>delayMs = 0</code> so với <code>delayMs = 25</code>. <em>Đạt khi:</em> p50 dưới <code>10 ms</code> trên loopback khi chưa chèn trễ và nằm trong dải <code>50–70 ms</code> khi chèn <code>25 ms</code> trễ một chiều vào mỗi chặng (50 ms trễ nhân tạo trên 2 chặng cộng chi phí cầu nối và loopback).</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì ở công ty:</strong> Bất kỳ công ty nào làm nền tảng IoT, máy POS bán hàng, cảm biến nhà máy thông minh, đội robot hay bảng điều khiển phần cứng (các đơn vị Automotive/IoT tại FPT Software, startup nhà thông minh, hoặc cổng robot MakerLab của chính cuongthai.com) đều chạy đúng kiến trúc cầu nối 3 tầng này: raw WebSocket RFC 6455 (hoặc MQTT) gọn nhẹ ở tầng thiết bị, một gateway Node.js/Go/Java gia cố chặt ở giữa, và Socket.IO hoặc SSE cho bảng điều khiển web/mobile.</p>
<ul>
<li><strong>Câu phỏng vấn 1: "Vì sao dùng raw WebSocket cho thiết bị ESP32 thay vì Socket.IO, và vì sao lại bắc cầu sang Socket.IO cho dashboard?"</strong><br><em>Trả lời mẫu:</em> "Raw WebSocket RFC 6455 giữ firmware gọn nhẹ và truyền luồng nhị phân (như tiếng PCM 16 kHz) bằng đúng 1 khung mỗi khối thay vì 2 khung như Socket.IO, lại không cần cơ chế HTTP long-polling fallback. Bắc cầu dữ liệu sang các room Socket.IO theo từng thiết bị (<code>maker:device:&lt;id&gt;</code>) giúp trình duyệt có sẵn reconnect, room, ack và công cụ gỡ lỗi, đồng thời tách rời hai đầu — mình có thể đổi bo từ JSON sang nhị phân mà không đụng một dòng mã frontend."</li>
<li><strong>Câu phỏng vấn 2: "Sau khi khu vực mất điện rồi có lại, 1.000 thiết bị IoT khởi động cùng một giây và làm sập gateway. Bạn xử lý cả phía client lẫn server thế nào?"</strong><br><em>Trả lời mẫu:</em> "Phía thiết bị, thay chu kỳ thử lại cố định bằng exponential backoff (vd 1 s &rarr; trần 30 s) cộng nhiễu ngẫu nhiên &plusmn;20% jitter và độ trễ khởi động rải đều, đồng thời chỉ reset bộ đếm backoff sau khi kết nối sống ổn định qua ngưỡng nhất định. Phía server, tuyệt đối không dùng hàm băm mật khẩu nặng CPU như <code>bcrypt</code> lúc nâng cấp WebSocket cho khoá thiết bị ngẫu nhiên nhiều entropy — hãy dùng SHA-256 + <code>timingSafeEqual</code> để 1.000 cú bắt tay không làm đơ event loop."</li>
<li><strong>Câu phỏng vấn 3: "Làm sao chặn việc lệnh xếp hàng lúc thiết bị offline bị chạy hai lần khi thiết bị nối lại?"</strong><br><em>Trả lời mẫu:</em> "Kết hợp hai lớp: phía server chỉ xả lệnh tại một mốc vòng đời duy nhất (sau gói <code>hello</code>) và nhận các dòng <code>PENDING</code> một cách nguyên tử trong cơ sở dữ liệu (<code>UPDATE ... SET status='SENT' WHERE status='PENDING' RETURNING *</code>) thay vì tách <code>SELECT</code> rồi mới <code>UPDATE</code>; phía thiết bị lưu tập các mã <code>commandId</code> đã chạy gần đây để bỏ qua mọi gói trùng một cách lũy đẳng (idempotent)."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Raw WebSocket (WebSocket trần — RFC 6455)</span><span class="v">Khung WebSocket nguyên bản không bọc Engine.IO/Socket.IO, không có room hay reconnect sẵn — phù hợp vi điều khiển và luồng nhị phân.</span></div>
<div class="kv"><span class="k">Protocol Bridge Pattern (Mẫu cầu nối giao thức)</span><span class="v">Tầng server nhận raw WS ở phía thiết bị rồi phát tán vào room Socket.IO cho dashboard để hai phía ghép lỏng.</span></div>
<div class="kv"><span class="k">Reconnect Storm (Cơn bão nối lại)</span><span class="v">Hàng trăm/nghìn thiết bị cùng thử kết nối lại trong đúng một mili-giây sau sự cố, làm quá tải CPU/xác thực khi server vừa hồi phục.</span></div>
<div class="kv"><span class="k">Exponential Backoff + Jitter (Lùi dần hàm mũ + nhiễu ngẫu nhiên)</span><span class="v">Nhân đôi thời gian chờ tới giá trị trần và cộng trừ ngẫu nhiên &plusmn;20% để các client tự lệch pha nhau.</span></div>
<div class="kv"><span class="k">Dual Heartbeat (Nhịp tim kép)</span><span class="v">Gửi đồng thời khung <code>ping</code> WebSocket gốc và gói JSON <code>{"t":"ping"}</code> để phát hiện chắc chắn bo bị treo.</span></div>
<div class="kv"><span class="k">Binary Framing (Đóng khung nhị phân kiểu struct)</span><span class="v">Gói các trường có độ rộng cố định bằng <code>writeFloatLE</code>/<code>writeUInt32LE</code> giúp giảm ~5&times; cỡ gói khi tần suất vượt ~10 tin/giây.</span></div>
<div class="kv"><span class="k">Atomic Command Claim (Nhận lệnh nguyên tử)</span><span class="v">Chuyển trạng thái <code>PENDING</code> &rarr; <code>SENT</code> trong một bước không thể xen ngang để các handler nối lại không giao trùng lệnh.</span></div>
<div class="kv"><span class="k">EIO=3 vs. EIO=4 (Phiên bản giao thức Engine.IO)</span><span class="v">Thư viện Arduino đời cũ mặc định gửi <code>EIO=3</code> nên bị Socket.IO v4 từ chối bằng HTTP 400 mã lỗi 5.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Raw WebSocket so với Socket.IO là đánh đổi đo được trên dây: telemetry JSON tốn đúng <code>58 B/tin</code> giống hệt nhau trên cả hai, còn luồng tiếng PCM nhị phân tốn 1 khung/khối (<code>+0.5%</code>) trên raw WS so với 2 khung/khối (<code>+2.9%</code>) trên Socket.IO Buffer và <code>+34.8%</code> trên JSON base64.</li>
<li>Chọn raw WS nghĩa là bạn tự chịu trách nhiệm phần ống nước vận hành: xác thực SHA-256 + <code>timingSafeEqual</code> lúc upgrade, thay thế socket cũ mã <code>4001</code>, dual heartbeat cắt bo treo, và theo dõi khoảng cách nối lại để phát hiện bo flapping.</li>
<li>Logic reconnect thủ công bắt buộc có exponential backoff + trần + nhiễu &plusmn;20% jitter + chỉ reset sau khi kết nối sống ổn định — không bao giờ dùng chu kỳ cố định hay reset ngay trong <code>open</code>.</li>
<li>Giữ JSON cho telemetry tần suất thấp (&lt;1 tin/s) để dễ gỡ lỗi; chuyển sang struct nhị phân (18 B = nhỏ hơn 4,83&times;) khi vượt ~10 tin/s; và bảo vệ gateway bằng cách bỏ qua JSON hỏng, đặt <code>maxPayload</code> (<code>1009</code>) và giới hạn đệm âm thanh.</li>
<li>Bắc cầu raw WS sang room Socket.IO theo thiết bị kèm phân quyền hai chiều và xả lệnh <code>PENDING</code> nguyên tử — và giữ <code>socket.io-client</code> cho trình duyệt, Node/Raspberry Pi và app mobile thay vì tự viết raw WS chỉ để tiết kiệm ~15 KB gzip.</li>
</ul>

<a class="link-card" href="https://github.com/websockets/ws" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ws — Thư viện WebSocket chính thức cho Node.js</span><span class="lc-sub">Tài liệu gốc về noServer: true khi ghép chung HTTP server, maxPayload (mã đóng 1009), ping/pong và khung nhị phân.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tham khảo về room, tương thích giao thức Engine.IO v4 (EIO=4 so với allowEIO3) và hệ sinh thái client đa nền tảng.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Xem cơ chế reconnection backoff, jitter (randomizationFactor) và auth tích hợp sẵn mà bạn phải tự viết khi dùng raw ws.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — The WebSockets API</span><span class="lc-sub">Chuẩn RFC 6455 về nâng cấp kết nối, khung chữ vs. nhị phân và các mã đóng kết nối (1009, dải 4000–4999 cho ứng dụng).</span></span>
</a>
</div>
`,
};
