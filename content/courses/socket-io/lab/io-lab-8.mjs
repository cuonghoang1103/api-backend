/**
 * socket-io — 🧪 Lab 8 — Yjs CRDT, Multi-WS Routing, Persistence & Per-Doc Auth (LabFlow) / 🧪 Lab 8 — Yjs CRDT, định tuyến nhiều WS, lưu trữ & phân quyền (LabFlow)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-8.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-8/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 8 — Yjs CRDT, Multi-WS Routing, Persistence & Per-Doc Auth (LabFlow)|||🧪 Lab 8 — Yjs CRDT, định tuyến nhiều WS, lưu trữ & phân quyền (LabFlow)",
  slug: "io-lab-8",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay đo Event-based vs Yjs CRDT trên Node.js + yjs 13.6.32 + ws 8.21.2 + Redis thật, chẩn đoán và vá 4 nhóm sự cố Chương 8 cho tính năng LabFlow Live Notes: định tuyến 4 WebSocket endpoint trên 1 HTTP server (tránh HTTP 400 của ws và bẫy destroyUpgrade 1000 ms của engine.io), giao thức đồng bộ nhị phân Yjs (SyncStep1/SyncStep2/Update/Awareness), persistence debounce + maxDebounce + snapshot tìm kiếm + Redis Pub/Sub 2 worker, và xác thực hai tầng kèm thu hồi quyền đóng kết nối 4205.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Hands-on Lab · Collaborative Editing with Yjs CRDT, Multi-WS, Persistence &amp; Per-Doc Auth</span>
<h2>Building and debugging LabFlow Live Notes: Yjs CRDT, multi-WS routing, Redis sync, and per-document auth</h2>
<p class="lead">After shipping live video calls in Sprint 7, LabFlow adds <strong>LabFlow Live Notes</strong> so students and lab TAs can co-edit hardware test logs and lab checklists in real time. During Sprint 8 staging rehearsal, five painful bugs hit together: naive Socket.IO position-based edit events diverge on concurrent typing, attaching a raw device WebSocket server with <code>{ server, path }</code> breaks Socket.IO WebSocket upgrades and returns <code>HTTP 400</code> while engine.io's hidden 1000 ms <code>destroyUpgrade</code> kills slow device auth, the Yjs sync handler dumps the entire document on every reconnect and leaks Awareness cursors into <code>Y.Doc</code>, persistence writes JSON-stringified broken bytes to the DB on every keystroke with zero multi-worker Redis sync, and revoking a collaborator leaves them typing into the live document. In this lab, you measure and fix all five Chapter 8 incidents in pure Node.js using real <code>yjs</code> 13.6.32, <code>y-protocols</code> 1.0.7, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, <code>ioredis</code> 5.11.1, and a temporary local <code>redis-server</code> — no browser or Docker required.</p>

<h3>🎬 Scenario</h3>
<p>Continuing our shared course project from <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> through <a href="/courses/socket-io/learn?lessonSlug=io-lab-7">Lab 7</a>, your team enters <strong>LabFlow Live Notes (Sprint 8)</strong>. LabFlow already runs Socket.IO chat/calls on <code>/socket.io/</code> and a raw WebSocket gateway for ESP32 lab sensors on <code>/device-ws</code>. Now you must add two collaborative document endpoints (<code>/notes-collaboration</code> for lab notes and <code>/notes-collaboration/work-docs</code> for project specs) on the <strong>exact same HTTP server and port</strong>. Your tech lead drops five urgent tickets right before the sprint review:</p>
<ul>
<li><strong>Ticket 1 (Why not Socket.IO for co-editing — Lesson 8.2):</strong> A teammate built a quick Socket.IO prototype emitting <code>{ pos, ch }</code> on every keystroke. Two students typing at the same position immediately end up with different texts. Before switching the team to Yjs, you must run a live measurement proving event-based divergence vs. Yjs CRDT convergence, tombstone overhead, the <code>JSON.stringify(Uint8Array)</code> storage trap, and per-keystroke wire overhead against Socket.IO.</li>
<li><strong>Ticket 2 (One HTTP server, four WebSocket paths — Lesson 8.1):</strong> After mounting <code>/device-ws</code>, <code>/notes-collaboration</code>, and <code>/notes-collaboration/work-docs</code> alongside <code>/socket.io/</code> on the same HTTP server, Socket.IO stays stuck on <code>polling</code>, <code>/notes-collaboration</code> fails with <code>HTTP 400</code>, <code>/notes-collaboration/work-docs</code> hits the wrong handler, and slow device authentication (1,150 ms, simulating a busy Prisma connection pool) gets dropped around 1,000 ms.</li>
<li><strong>Ticket 3 (Yjs binary sync protocol &amp; Awareness isolation — Lesson 8.3):</strong> Reconnecting clients re-download the entire ~4 KB document instead of only missing changes, peers never receive live edits or sync confirmations, and moving a cursor permanently bloats <code>Y.Doc</code>!</li>
<li><strong>Ticket 4 (Persistence, search snapshot, graceful shutdown &amp; 2-worker Redis sync — Lesson 8.4):</strong> Every keystroke triggers an immediate DB write whose stored payload fails to restore as a valid <code>Y.Doc</code> while search snapshots stay <code>null</code>; closing the last tab drops unsaved edits; server shutdown does not close collaboration connections first; and two workers behind a load balancer never see each other's updates.</li>
<li><strong>Ticket 5 (Two-stage auth, read-only enforcement, TTL cache &amp; instant revoke — Lesson 8.5):</strong> A token minted for <code>note:1</code> opens <code>note:2</code>, a <code>viewer</code> can overwrite the document, and revoking an editor's access still lets the ex-editor leak 3 more edits into the live document.</li>
</ul>

<div class="note-ct"><strong>Real cuongthai.com architecture vs. pure-Node mini-Hocuspocus lab:</strong> Every failure mode in this lab mirrors real production code and measurements from <strong>cuongthai.com</strong> (Lessons 8.1–8.5): four WebSocket endpoints on one HTTP server in <code>src/index.ts:751-764</code> (<code>/socket.io/</code>, <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, <code>/device-ws</code> — 2,491 lines total), the real <code>engine.io</code> 1,000 ms <code>destroyUpgradeTimeout</code> trap that cut off <code>device.gateway.ts</code>'s 8 s auth timeout, real <code>notes-collaboration.gateway.ts</code> settings (<code>debounce: 1500</code>, <code>maxDebounce: 10000</code>, <code>LIVE_PERMISSION_TTL_MS = 5_000</code>, <code>Buffer.from(Y.encodeStateAsUpdate(document))</code> into Prisma <code>Bytes</code> / PostgreSQL <code>BYTEA</code>, <code>closeConnections('note:' + noteId)</code> closing with code <code>4205</code>), and the real 14/11/2026 graceful-shutdown fix (commit <code>ce69e2c7f</code>). Because this workspace ships <code>yjs</code> 13.6.32, <code>y-protocols</code> 1.0.7, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, and <code>ioredis</code> 5.11.1 (without installing <code>@hocuspocus/server</code> or running Docker PostgreSQL), you build a <strong>pure-Node mini-Hocuspocus</strong> that implements the exact same binary sync, persistence, Redis Pub/Sub, and two-stage auth mechanics from first principles.</div>

<p><strong>Everyday mental model:</strong> Think of <strong>Event-based vs. CRDT</strong> like two people calling a secretary on delayed phone lines to say "insert <code>!</code> after letter 11" — the slight network delay makes both copies diverge forever. By contrast, a <strong>CRDT (Yjs)</strong> tags every character with a unique global ID <code>(clientID, clock)</code> anchored to the character on its left — like numbered seat tags in a lecture hall: no matter what order two people arrive, everyone ends up sitting in the exact same deterministic order. Think of <strong>4 WebSocket servers on 1 HTTP server</strong> like one building entrance (port 3000) with four reception desks behind it: if the <code>/device-ws</code> receptionist stands in the lobby and sends HTTP 400 to anyone heading to another desk (<code>new WebSocketServer({ server, path })</code>), the whole building jams; and if the <code>/socket.io/</code> guard locks the front door after 1 second (<code>destroyUpgrade: true</code>), slow guests checking in at <code>/device-ws</code> get slammed out. Finally, <strong>Revoking permission</strong> is like revoking a lab keycard: erasing the name in the ledger (DB) without telling the guard (invalidating cache) and escorting the person already inside out of the room (<code>closeConnections</code>) lets them keep editing until the cache expires.</p>

<p><strong>Security &amp; attacker angle:</strong> Collaborative editing has three high-impact security flaws attackers actively probe. First, <strong>cross-document token replay (IDOR)</strong>: if <code>verifyCollabToken</code> checks the HMAC/JWT signature and expiry but forgets <code>payload.noteId === expectedNoteId</code>, a user with legitimate access to <code>note:1</code> can reuse that token to open private <code>note:2</code>. Second, <strong>client-only read-only enforcement</strong>: hiding the editor toolbar in React means nothing if the WebSocket server accepts binary <code>MSG_UPDATE</code> frames from a <code>viewer</code> — an attacker simply opens a raw WebSocket client and injects arbitrary Yjs updates. Third, <strong>stale permission cache after revocation</strong>: if an owner removes a malicious collaborator and the server neither invalidates its TTL cache nor calls <code>closeConnections</code>, the attacker can wipe the document during the remaining cache window (or indefinitely if TTL is broken).</p>

<p><strong>Chapter 8 lessons practiced in this lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1 Two WebSocket servers in one repo: why</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-2-crdt">8.2 CRDT vs. event: why merges happen automatically</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3 Yjs binary sync protocol</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4 Persistence: when to save Y.Doc</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5 Auth and permission per document</a>. <em>Related lessons:</em> <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4 Auth middleware</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1 Presence</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1 Why Redis adapter</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 Buffer</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">Node.js 3.4 EventEmitter</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js 8.2 JWT &amp; token rotation</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 WebSocket upgrade &amp; frames</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 WebSocket proxy</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, and <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 JWT verifier</a>. (Raw device firmware protocol details on <code>/device-ws</code> will be covered next in <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Chapter 9 — Lesson 9.1</a>.) <strong>Estimated time:</strong> 90–120 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 4 Sprint 8 bugs</span><span class="lz-d">Run <code>kiem-thu.mjs diagnose</code> on the untouched starter, observe <code>0/4 PASS</code>, and map every failure to Lessons 8.1–8.5.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure Event vs Yjs CRDT</span><span class="lz-d">Finish <code>do-crdt-vs-event.mjs</code> (ports <code>19187–19188</code>): prove CRDT commutation, tombstone cost, JSON trap, and raw WS vs Socket.IO wire size.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Fix 4-path HTTP upgrade</span><span class="lz-d">Make all four WebSocket endpoints coexist on one HTTP server, support slow device auth, and reject unknown paths with <code>HTTP 404</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Build binary Yjs sync</span><span class="lz-d">Cut reconnect downloads from full dumps to missing diffs, relay live deltas with sync status, and keep Awareness outside <code>Y.Doc</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Add persistence &amp; Redis</span><span class="lz-d">Build 3 milestones: 5.1 debounced binary + search snapshots, 5.2 disconnect/shutdown flush, and 5.3 echo-free 2-worker Redis Pub/Sub.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Enforce auth &amp; revoke</span><span class="lz-d">Enforce per-document tokens, server-side read-only checks, TTL permission caching, and instant revocation (close code <code>4205</code>).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Edge Multiplexer — 1 HTTP Server (<code>'upgrade'</code>)</span><span class="lz-v">Routes <code>/socket.io/</code> (<code>destroyUpgrade: false</code>), <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, and <code>/device-ws</code> (<code>noServer: true</code>) by exact pathname; rejects unknown paths with <code>HTTP 404</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Security Gate — Two-Stage Auth &amp; Live TTL Cache</span><span class="lz-v">Stage 1 verifies HMAC-SHA256 token signature, expiry, and <code>noteId</code> binding; Stage 2 checks <code>canRead</code>/<code>canEdit</code>; live edits use a TTL cache; revocation deletes cache and kicks clients with code <code>4205</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Sync Engine — Yjs 13.6.32 + Binary Frame Protocol</span><span class="lz-v">Exchanges <code>MSG_SYNC_STEP1</code> (state vector), <code>MSG_SYNC_STEP2</code> (missing diff), <code>MSG_UPDATE</code> (delta), and <code>MSG_AWARENESS</code> (ephemeral cursors via <code>y-protocols/awareness</code>, never inside <code>Y.Doc</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Durability &amp; Cluster — Async Queue + Redis Pub/Sub</span><span class="lz-v">Debounced + maxDebounced async saves write binary <code>Buffer</code> (<code>BYTEA</code>) plus <code>htmlSnapshot</code>/<code>contentText</code>; <code>flushNow</code>/<code>shutdown</code> guard last edits; <code>ioredis</code> Pub/Sub syncs Worker A &amp; Worker B on a local <code>redis-server</code> (port <code>19185</code>).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to:</p>
<ul>
<li>Prove experimentally why position-based Socket.IO events diverge on concurrent edits while <code>Y.Doc</code> CRDT updates commute deterministically regardless of arrival order or duplicate delivery, and quantify tombstone overhead and the <code>JSON.stringify(Uint8Array)</code> trap.</li>
<li>Host four WebSocket endpoints (Socket.IO, two Yjs collaboration paths, and raw device WS) safely on a single Node.js HTTP server without <code>ws</code> HTTP 400 collisions, prefix hijacking, or engine.io's 1,000 ms <code>destroyUpgrade</code> cutoffs.</li>
<li>Implement the four core Yjs binary sync messages (<code>SyncStep1</code>, <code>SyncStep2</code> delta diff, <code>Update</code> relay, and ephemeral <code>Awareness</code>) while keeping Awareness strictly out of <code>Y.Doc</code>.</li>
<li>Build production-grade Yjs persistence combining <code>debounceMs</code> + <code>maxDebounceMs</code>, binary <code>Buffer</code> encoding with separate HTML/text search snapshots, save-on-disconnect, graceful <code>closeConnections()</code> shutdown, and echo-free multi-worker sync over real Redis Pub/Sub.</li>
<li>Enforce two-stage per-document authentication (note-bound tokens, read-only write blocking, TTL permission caching) and instant revocation via cache invalidation plus active socket termination (<code>4205 Reset Connection</code>).</li>
</ul>
<div class="callout ok"><p><strong>Done when (entire lab):</strong></p>
<ul>
<li>Task 1: running <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose</code> on the untouched starter outputs <code>0/4 nhiem vu PASS</code>, and you document all 4 groups of root causes before editing code.</li>
<li>Task 2: running your completed <code>chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> matches <code>chay/io-lab-8/giai/task2-do-crdt-vs-event.txt</code> byte-for-byte (<code>diff -u</code> exits <code>0</code> on macOS/Linux/WSL, or <code>fc</code> reports no differences on Windows).</li>
<li>Tasks 3–6: running <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code> (note: <code>dbWrites</code> in <code>[5a]</code> accepts <code>2</code> or <code>3</code> depending on CPU timer scheduling).</li>
<li>All scripts use only ports <code>19181–19188</code> (inside <code>19150–19199</code>), clean up their temporary Redis process automatically, require no browser or Docker, and leave zero background processes behind.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>System requirements:</strong> <strong>Node.js 22+</strong> and <code>redis-server</code> on your <code>PATH</code> (Task 5 automatically spawns and shuts down a temporary in-memory Redis on port <code>19185</code> via <code>cong-cu/redis-tam.mjs</code>; no Docker or browser needed). All expected outputs below were captured live on the authoring machine (macOS arm64, Node v26.8.1, <code>yjs</code> 13.6.32, <code>y-protocols</code> 1.0.7, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, <code>ioredis</code> 5.11.1, <code>redis-server</code> 8.2.2) — your machine's timing may vary slightly, while every deterministic counter, byte size, and status line below will match identically (<strong>except <code>dbWrites</code> in <code>[5a]</code>, which accepts <code>2</code> or <code>3</code> depending on CPU timer scheduling</strong>). Note: on Node 26, importing <code>yjs</code> prints an <code>ExperimentalWarning: localStorage</code> line to <code>stderr</code> (absent on Node 22 LTS); it does not affect test logic or <code>stdout</code>.</p>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-8/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-8 starter kit (3 starter files + 1 shared helper)
mkdir -p lab-io-8 &amp;&amp; cd lab-io-8
mkdir -p chay/io-lab-8/khoi-dau cong-cu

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

cat &gt; chay/io-lab-8/khoi-dau/collab-gateway.mjs &lt;&lt;'EOF'
// chay/io-lab-8/khoi-dau/collab-gateway.mjs
// KHUNG KHỞI ĐẦU CÓ LỖI CÀI SẴN — Nhiệm vụ 3, 4, 5, 6 (Chương 8: LabFlow Live Notes)
// Chạy chẩn đoán trước khi sửa:
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose
// Sau mỗi nhiệm vụ, chạy kiểm thử từng phần:
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3   (hoặc 4, 5.1, 5.2, 5.3, 5, 6, all)

import crypto from 'node:crypto';
import { Server as SocketIOServer } from 'socket.io';
import { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';

// ============================================================================
// HẰNG SỐ GIAO THỨC NHỊ PHÂN (TASK 4 &amp; 6)
// ============================================================================
export const MSG_SYNC_STEP1 = 0; // State vector
export const MSG_SYNC_STEP2 = 1; // Missing updates
export const MSG_UPDATE = 2; // Delta stream mỗi lần gõ
export const MSG_AWARENESS = 3; // Con trỏ + trạng thái tạm (ngoài Y.Doc)
export const MSG_AUTH = 4; // Trạng thái quyền
export const MSG_SYNC_STATUS = 5; // 1 = accepted, 0 = rejected

export function encodeFrame(type, payload = new Uint8Array(0)) {
  const body = payload instanceof Uint8Array ? payload : Uint8Array.from(payload);
  const out = Buffer.allocUnsafe(1 + body.byteLength);
  out[0] = type;
  out.set(body, 1);
  return out;
}

export function decodeFrame(raw) {
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  if (buf.byteLength &lt; 1) {
    throw new Error('Empty binary frame');
  }
  return {
    type: buf[0],
    payload: new Uint8Array(buf.buffer, buf.byteOffset + 1, buf.byteLength - 1),
  };
}

// ============================================================================
// TASK 3 (BÀI 8.1) — MULTI-WS SERVER TRÊN CÙNG MỘT HTTP SERVER
// ============================================================================
export function attachMultiWsGateways(httpServer, options = {}) {
  const {
    authenticateDevice = async () =&gt; true,
  } = options;

  // TODO (Task 3 — kiểm tra bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3)
  // Chẩn đoán các dòng FAIL [3a], [3b], [3c] từ bước &#96;diagnose&#96; và sửa lại phần khởi tạo
  // cùng nhánh định tuyến 'upgrade' bên dưới cho cả 4 đường dẫn + đường dẫn lạ.
  const io = new SocketIOServer(httpServer, {
    path: '/socket.io/',
  });
  io.on('connection', (socket) =&gt; {
    socket.on('ping:chat', (msg, ack) =&gt; {
      ack?.({ ok: true, channel: 'socket.io', echo: msg });
    });
  });

  const notesWss = new WebSocketServer({ noServer: true });
  const workDocsWss = new WebSocketServer({ noServer: true });
  const deviceWss = new WebSocketServer({ server: httpServer, path: '/device-ws' });
  void authenticateDevice;

  notesWss.on('connection', (ws) =&gt; {
    ws.send(JSON.stringify({ service: 'notes-collaboration', ready: true }));
    ws.on('message', (msg) =&gt; {
      ws.send(JSON.stringify({ service: 'notes-collaboration', echo: msg.toString() }));
    });
  });

  workDocsWss.on('connection', (ws) =&gt; {
    ws.send(JSON.stringify({ service: 'work-docs', ready: true }));
    ws.on('message', (msg) =&gt; {
      ws.send(JSON.stringify({ service: 'work-docs', echo: msg.toString() }));
    });
  });

  deviceWss.on('connection', (ws) =&gt; {
    ws.send(JSON.stringify({ service: 'device-ws', ready: true }));
    ws.on('message', (msg) =&gt; {
      ws.send(JSON.stringify({ service: 'device-ws', echo: msg.toString() }));
    });
  });

  httpServer.on('upgrade', (req, socket, head) =&gt; {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;

    if (pathname === '/socket.io/' || pathname === '/socket.io') {
      return;
    }

    if (pathname.startsWith('/notes-collaboration')) {
      notesWss.handleUpgrade(req, socket, head, (ws) =&gt; {
        notesWss.emit('connection', ws, req);
      });
      return;
    }
  });

  async function closeAll() {
    for (const wss of [notesWss, workDocsWss, deviceWss]) {
      for (const client of wss.clients) {
        try { client.terminate(); } catch {}
      }
      await new Promise((resolve) =&gt; wss.close(() =&gt; resolve()));
    }
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }

  return { io, notesWss, workDocsWss, deviceWss, closeAll };
}

// ============================================================================
// TASK 4 (BÀI 8.3) — YJS BINARY SYNC PROTOCOL &amp; AWARENESS
// ============================================================================
export function createYjsCollabRoom(docName, initialDoc = null) {
  const doc = initialDoc ?? new Y.Doc();
  const awareness = new awarenessProtocol.Awareness(doc);
  const clients = new Set();
  const stats = {
    syncStep1Count: 0,
    syncStep2BytesSent: [],
    updateCount: 0,
    awarenessCount: 0,
  };

  function broadcastToOthers(senderWs, frameBuf) {
    for (const peer of clients) {
      if (peer !== senderWs &amp;&amp; peer.readyState === 1) {
        peer.send(frameBuf);
      }
    }
  }

  function broadcastToAll(frameBuf) {
    for (const peer of clients) {
      if (peer.readyState === 1) {
        peer.send(frameBuf);
      }
    }
  }

  function handleConnection(ws, options = {}) {
    const {
      beforeUpdate = null,
      onRoomEmpty = null,
    } = options;

    clients.add(ws);

    ws.on('message', async (raw) =&gt; {
      let frame;
      try {
        frame = decodeFrame(raw);
      } catch {
        return;
      }

      if (frame.type === MSG_SYNC_STEP1) {
        stats.syncStep1Count++;
        // TODO (Task 4 — kiểm tra [4a] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4)
        const fullDump = Y.encodeStateAsUpdate(doc);
        const step2Frame = encodeFrame(MSG_SYNC_STEP2, fullDump);
        stats.syncStep2BytesSent.push(step2Frame.byteLength);
        ws.send(step2Frame);
        return;
      }

      if (frame.type === MSG_SYNC_STEP2 || frame.type === MSG_UPDATE) {
        // TODO (Task 4 — kiểm tra [4b] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4)
        void beforeUpdate;
        if (frame.type === MSG_UPDATE) {
          stats.updateCount++;
        }
        Y.applyUpdate(doc, frame.payload, ws);
        return;
      }

      if (frame.type === MSG_AWARENESS) {
        stats.awarenessCount++;
        // TODO (Task 4 — kiểm tra [4c] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4)
        doc.getMap('leaked_awareness').set(&#96;frame_&#36;{stats.awarenessCount}&#96;, frame.payload.byteLength);
      }
    });

    ws.on('close', () =&gt; {
      clients.delete(ws);
      if (clients.size === 0 &amp;&amp; typeof onRoomEmpty === 'function') {
        void onRoomEmpty();
      }
    });
  }

  function closeConnections(code = 4205, reason = 'Reset Connection') {
    for (const ws of [...clients]) {
      try {
        ws.close(code, reason);
      } catch {}
    }
  }

  function destroy() {
    closeConnections(1001, 'Server Shutdown');
    awareness.destroy();
  }

  return {
    docName,
    doc,
    awareness,
    clients,
    stats,
    handleConnection,
    broadcastToAll,
    closeConnections,
    destroy,
  };
}

// ============================================================================
// TASK 5 (BÀI 8.4) — PERSISTENCE + HTML SNAPSHOT + ASYNC QUEUE + REDIS PUB/SUB
// ============================================================================
export function createNotePersistenceManager({
  docName,
  doc,
  store,
  debounceMs = 120,
  maxDebounceMs = 350,
}) {
  void debounceMs;
  void maxDebounceMs;
  let saveCount = 0;

  // TODO (Task 5.1 — kiểm tra [5a] &amp; [5b] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1)
  // Chẩn đoán lý do 10 phím gõ gây 10 lượt ghi DB, vì sao bản ghi không khôi phục được Y.Doc
  // và vì sao snapshot tìm kiếm đang bị null.
  const onUpdate = (_update, origin) =&gt; {
    if (origin === 'load-from-db' || origin === 'redis') return;
    saveCount++;
    const brokenJson = JSON.stringify(Y.encodeStateAsUpdate(doc));
    void store.save(docName, {
      state: brokenJson,
      htmlSnapshot: null,
      contentText: null,
      reason: 'every-keystroke',
    });
  };

  doc.on('update', onUpdate);

  // TODO (Task 5.2 — kiểm tra [5c] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2)
  // Bảo toàn thay đổi chưa kịp lưu khi người cuối rời phòng và khi tắt server tử tế.
  async function flushNow(reason = 'disconnect') {
    void reason;
  }

  async function shutdown(closeConnectionsFn) {
    void closeConnectionsFn;
    doc.off('update', onUpdate);
  }

  return {
    flushNow,
    shutdown,
    getStats: () =&gt; ({ saveCount, dirty: false }),
  };
}

export async function attachRedisCollabBridge({
  workerId,
  docName,
  doc,
  pubClient,
  subClient,
  onRemoteUpdate = null,
  prefix = 'labflow:notes-collab',
}) {
  const channel = &#96;&#36;{prefix}:&#36;{docName}&#96;;
  void workerId;
  void doc;
  void pubClient;
  void subClient;
  void onRemoteUpdate;

  // TODO (Task 5.3 — kiểm tra [5d] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3 và &#96;5&#96;)
  // Đồng bộ thay đổi Y.Doc giữa 2 worker qua kênh Redis Pub/Sub mà không gây vòng lặp echo.

  async function close() {}

  return {
    channel,
    close,
    getStats: () =&gt; ({ publishedCount: 0, appliedFromRedisCount: 0 }),
  };
}

// ============================================================================
// TASK 6 (BÀI 8.5) — TWO-STAGE AUTH, PER-DOC PERMISSION, TTL CACHE &amp; REVOKE
// ============================================================================
export function signCollabToken(payload, secret, ttlSec = 300, nowSec = Math.floor(Date.now() / 1000)) {
  const fullPayload = {
    kind: 'note-collaboration',
    userId: payload.userId,
    noteId: payload.noteId,
    exp: nowSec + ttlSec,
  };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

export function verifyCollabToken(token, { secret, expectedNoteId, nowSec = Math.floor(Date.now() / 1000) }) {
  if (!token || typeof token !== 'string') {
    throw new Error('MISSING_TOKEN');
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new Error('MALFORMED_TOKEN');
  }
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (sig !== expectedSig) {
    throw new Error('INVALID_SIGNATURE');
  }

  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (typeof payload.exp !== 'number' || payload.exp &lt;= nowSec) {
    throw new Error('TOKEN_EXPIRED');
  }

  // TODO (Task 6 — kiểm tra [6a] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6)
  void expectedNoteId;
  return payload;
}

export function createCollabAuthService({
  secret,
  resolveNoteAccess,
  ttlMs = 200,
  closeConnections,
}) {
  const permCache = new Map();
  let dbQueryCount = 0;

  async function fetchPermissionFresh(noteId, userId) {
    dbQueryCount++;
    const access = await resolveNoteAccess(noteId, userId);
    permCache.set(&#96;&#36;{noteId}:&#36;{userId}&#96;, {
      ...access,
      expiresAt: Date.now() + ttlMs,
    });
    return access;
  }

  async function authenticateConnection({ token, docName, nowSec }) {
    const match = /^note:(&#92;d+)&#36;/.exec(docName);
    if (!match) {
      throw new Error('INVALID_DOC_NAME');
    }
    const noteId = Number(match[1]);
    const payload = verifyCollabToken(token, { secret, expectedNoteId: noteId, nowSec });
    const access = await fetchPermissionFresh(noteId, payload.userId);
    if (!access.canRead) {
      throw new Error('FORBIDDEN');
    }
    return {
      userId: payload.userId,
      noteId,
      docName,
      permission: access.permission,
      // TODO (Task 6 — kiểm tra [6b] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6)
      readOnly: false,
    };
  }

  async function checkCanEditLive(context) {
    const key = &#96;&#36;{context.noteId}:&#36;{context.userId}&#96;;
    let cached = permCache.get(key);
    if (!cached || Date.now() &gt;= cached.expiresAt) {
      cached = await fetchPermissionFresh(context.noteId, context.userId);
    }
    // TODO (Task 6 — kiểm tra [6b] &amp; [6c])
    void cached;
    return true;
  }

  function revokePermission({ noteId, userId }) {
    // TODO (Task 6 — kiểm tra [6c] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6)
    void noteId;
    void userId;
    void closeConnections;
  }

  return {
    authenticateConnection,
    checkCanEditLive,
    revokePermission,
    getStats: () =&gt; ({ dbQueryCount, cacheSize: permCache.size }),
  };
}
EOF

cat &gt; chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs &lt;&lt;'EOF'
// chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs
// KHUNG KHỞI ĐẦU — Nhiệm vụ 2 (Bài 8.2 &amp; 8.3)
// Hoàn thành 3 vị trí TODO (2a, 2b, 2c) rồi chạy:
//   node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs
// Cổng sử dụng: 19187-19188 (nằm trong dải 19150-19199).

import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { io as createIoClient } from 'socket.io-client';
import { WebSocketServer, WebSocket } from 'ws';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';

const PORT_EVENT = 19187;
const PORT_WIRE = 19188;

function createSeededRandom(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (s + 0x6d2b79f5) &gt;&gt;&gt; 0;
    let t = Math.imul(s ^ (s &gt;&gt;&gt; 15), 1 | s);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

function waitEvent(emitter, event, timeoutMs = 4000) {
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;Timeout waiting for &#36;{event}&#96;)), timeoutMs);
    emitter.once(event, (...args) =&gt; {
      clearTimeout(t);
      resolve(args.length &lt;= 1 ? args[0] : args);
    });
  });
}

function insertAt(str, pos, ch) {
  const safePos = Math.max(0, Math.min(pos, str.length));
  return str.slice(0, safePos) + ch + str.slice(safePos);
}

// Kịch bản A: Event-based ngây thơ qua Socket.IO (đã viết sẵn để tái hiện sự cố phân kỳ)
async function runNaiveEventExperiment() {
  const httpServer = http.createServer();
  const io = new SocketIOServer(httpServer, { transports: ['websocket'] });

  io.on('connection', (socket) =&gt; {
    socket.join('note:1');
    socket.on('doc:insert', (op) =&gt; {
      setTimeout(() =&gt; {
        socket.to('note:1').emit('doc:insert', op);
      }, 30);
    });
  });

  await new Promise((resolve) =&gt; httpServer.listen(PORT_EVENT, '127.0.0.1', resolve));

  const clientAn = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_EVENT}&#96;, { transports: ['websocket'] });
  const clientBinh = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_EVENT}&#96;, { transports: ['websocket'] });
  await Promise.all([waitEvent(clientAn, 'connect'), waitEvent(clientBinh, 'connect')]);

  try {
    let textAn = 'Hello world';
    let textBinh = 'Hello world';

    const anGotPeer = new Promise((resolve) =&gt; {
      clientAn.once('doc:insert', ({ pos, ch }) =&gt; {
        textAn = insertAt(textAn, pos, ch);
        resolve();
      });
    });
    const binhGotPeer = new Promise((resolve) =&gt; {
      clientBinh.once('doc:insert', ({ pos, ch }) =&gt; {
        textBinh = insertAt(textBinh, pos, ch);
        resolve();
      });
    });

    textAn = insertAt(textAn, 11, '!');
    clientAn.emit('doc:insert', { pos: 11, ch: '!' });

    textBinh = insertAt(textBinh, 11, '?');
    clientBinh.emit('doc:insert', { pos: 11, ch: '?' });

    await Promise.all([anGotPeer, binhGotPeer]);

    let longAn = 'LabFlow';
    let longBinh = 'LabFlow';
    let recvAn = 0;
    let recvBinh = 0;
    const totalPerPeer = 20;

    const doneLong = new Promise((resolve) =&gt; {
      const check = () =&gt; {
        if (recvAn === totalPerPeer &amp;&amp; recvBinh === totalPerPeer) resolve();
      };
      clientAn.on('doc:insert', ({ pos, ch }) =&gt; {
        longAn = insertAt(longAn, pos, ch);
        recvAn++;
        check();
      });
      clientBinh.on('doc:insert', ({ pos, ch }) =&gt; {
        longBinh = insertAt(longBinh, pos, ch);
        recvBinh++;
        check();
      });
    });

    for (let i = 0; i &lt; totalPerPeer; i++) {
      const pos = 3;
      longAn = insertAt(longAn, pos, 'A');
      clientAn.emit('doc:insert', { pos, ch: 'A' });
      longBinh = insertAt(longBinh, pos, 'B');
      clientBinh.emit('doc:insert', { pos, ch: 'B' });
    }
    await doneLong;

    let diffPositions = 0;
    const maxLen = Math.max(longAn.length, longBinh.length);
    for (let i = 0; i &lt; maxLen; i++) {
      if (longAn[i] !== longBinh[i]) diffPositions++;
    }

    return {
      singleAn: textAn,
      singleBinh: textBinh,
      singleConverged: textAn === textBinh,
      batchLenAn: longAn.length,
      batchLenBinh: longBinh.length,
      batchDiffPositions: diffPositions,
      batchConverged: longAn === longBinh,
    };
  } finally {
    clientAn.disconnect();
    clientBinh.disconnect();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }
}

// Kịch bản B: Y.Doc CRDT — chứng minh commute + idempotent
function runYjsCommuteCase(clientIdAn, clientIdBinh, applyOrder) {
  const seedDoc = new Y.Doc();
  seedDoc.clientID = 1;
  seedDoc.getText('content').insert(0, 'Hello world');
  const initialUpdate = Y.encodeStateAsUpdate(seedDoc);

  const docAn = new Y.Doc();
  docAn.clientID = clientIdAn;
  Y.applyUpdate(docAn, initialUpdate);

  const docBinh = new Y.Doc();
  docBinh.clientID = clientIdBinh;
  Y.applyUpdate(docBinh, initialUpdate);

  let updateAn = null;
  let updateBinh = null;
  docAn.once('update', (u) =&gt; { updateAn = u; });
  docBinh.once('update', (u) =&gt; { updateBinh = u; });

  docAn.getText('content').insert(11, '!');
  docBinh.getText('content').insert(11, '?');

  const docServer = new Y.Doc();
  docServer.clientID = 99;
  Y.applyUpdate(docServer, initialUpdate);

  // TODO (Task 2a): Áp updateAn và updateBinh vào docServer theo đúng applyOrder ('An-first' hoặc 'Binh-first'),
  // đồng thời áp updateBinh vào docAn, updateAn vào docBinh,
  // rồi áp lặp fullState = Y.encodeStateAsUpdate(docServer) 2 lần vào docAn để kiểm tra idempotent.
  // Hiện tại khung khởi đầu CHƯA áp update nào nên 3 bản đang lệch nhau!
  void applyOrder;
  void updateBinh;

  const textAn = docAn.getText('content').toString();
  const textBinh = docBinh.getText('content').toString();
  const textServer = docServer.getText('content').toString();

  return {
    textAn,
    textBinh,
    textServer,
    converged: textAn === textBinh &amp;&amp; textBinh === textServer,
    updateAnBytes: updateAn.byteLength,
  };
}

// Kịch bản C: Tombstones, bẫy JSON.stringify(Uint8Array), và Awareness ngoài Y.Doc
function runCostAndTrapExperiment() {
  const CHARS = 2048;

  const docPaste = new Y.Doc();
  docPaste.clientID = 10;
  docPaste.getText('content').insert(0, 'x'.repeat(CHARS));
  const pasteBytes = Y.encodeStateAsUpdate(docPaste).byteLength;

  const rng = createSeededRandom(20260808);
  const docScatter = new Y.Doc({ gc: true });
  docScatter.clientID = 11;
  const txtScatter = docScatter.getText('content');
  for (let i = 0; i &lt; CHARS; i++) {
    const pos = Math.floor(rng() * (txtScatter.length + 1));
    txtScatter.insert(pos, 'a');
  }
  const scatterBytes = Y.encodeStateAsUpdate(docScatter).byteLength;

  // TODO (Task 2b):
  // 1) Tạo docDelGcOn (gc: true, clientID=12) và docDelGcOff (gc: false, clientID=13),
  //    áp trạng thái từ docScatter rồi xoá CHARS - 204 ký tự đầu (chỉ giữ 204 ký tự).
  // 2) Thử "nén sai cách" bằng freshDoc (clientID=20) dựng từ text thuần, cho docDelGcOn chèn 'Z' ở vị trí 0,
  //    áp update đó vào freshDoc và kiểm tra freshDoc có bắt đầu bằng 'Z' hay không.
  // Hiện tại khung khởi đầu trả 0 để bạn tự đo.
  const delGcOnBytes = 0;
  const delGcOffBytes = 0;
  const freshBytes = 0;
  const lateMergedIntoFresh = true;

  const docTrap = new Y.Doc();
  docTrap.clientID = 30;
  docTrap.getText('content').insert(0, 'Bien ban phong lab A102');
  const rawState = Y.encodeStateAsUpdate(docTrap);
  const jsonString = JSON.stringify(rawState);
  let jsonRestoreError = 'none';
  try {
    const brokenDoc = new Y.Doc();
    Y.applyUpdate(brokenDoc, Buffer.from(jsonString, 'utf8'));
  } catch (err) {
    jsonRestoreError = err.message;
  }

  // TODO (Task 2c): Khôi phục đúng vào okDoc từ Buffer.from(rawState) bằng Y.applyUpdate
  const okDoc = new Y.Doc();
  const binaryRestoredText = okDoc.getText('content').toString();

  const awareness = new awarenessProtocol.Awareness(docTrap);
  const beforeDocBytes = Y.encodeStateAsUpdate(docTrap).byteLength;
  awareness.setLocalState({ user: { name: 'An', color: '#2563eb' }, cursor: { pos: 12 } });
  const awarenessBytes = awarenessProtocol.encodeAwarenessUpdate(awareness, [docTrap.clientID]).byteLength;
  const afterDocBytes = Y.encodeStateAsUpdate(docTrap).byteLength;
  awareness.setLocalState(null);
  awareness.destroy();

  return {
    chars: CHARS,
    pasteBytes,
    scatterBytes,
    remainChars: 204,
    delGcOnBytes,
    delGcOffBytes,
    freshBytes,
    lateMergedIntoFresh,
    rawStateBytes: rawState.byteLength,
    jsonBytes: Buffer.byteLength(jsonString, 'utf8'),
    jsonRestoreError,
    binaryRestoredText,
    awarenessBytes,
    docUnchangedByAwareness: beforeDocBytes === afterDocBytes,
  };
}

// Kịch bản D: So sánh byte trên dây của 1 phím gõ Yjs (raw WS binary vs Socket.IO emit)
async function runWireSizeComparison() {
  const doc = new Y.Doc();
  doc.clientID = 50;
  let singleKeyUpdate = null;
  doc.once('update', (u) =&gt; { singleKeyUpdate = u; });
  doc.getText('content').insert(0, 'A');

  const httpServer = http.createServer();
  const io = new SocketIOServer(httpServer, { transports: ['websocket'], destroyUpgrade: false });
  const wsServer = new WebSocketServer({ noServer: true });

  let rawWsWireBytes = 0;
  wsServer.on('connection', (ws) =&gt; {
    ws.on('message', (data) =&gt; {
      rawWsWireBytes = Buffer.isBuffer(data) ? data.byteLength : Buffer.from(data).byteLength;
      ws.send('ok');
    });
  });

  httpServer.on('upgrade', (req, socket, head) =&gt; {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (pathname === '/raw-yjs') {
      wsServer.handleUpgrade(req, socket, head, (ws) =&gt; wsServer.emit('connection', ws, req));
    }
  });

  const ioFrames = [];
  io.engine.on('connection', (rawSocket) =&gt; {
    rawSocket.on('packet', (packet) =&gt; {
      if (packet.type === 'message') {
        if (typeof packet.data === 'string') {
          ioFrames.push({ kind: 'text', bytes: Buffer.byteLength(packet.data, 'utf8') });
        } else if (Buffer.isBuffer(packet.data) || packet.data instanceof Uint8Array) {
          ioFrames.push({ kind: 'binary', bytes: packet.data.byteLength });
        }
      }
    });
  });
  io.on('connection', (socket) =&gt; {
    socket.on('doc:update', (_buf, ack) =&gt; ack?.('ok'));
  });

  await new Promise((resolve) =&gt; httpServer.listen(PORT_WIRE, '127.0.0.1', resolve));

  try {
    const wsClient = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_WIRE}/raw-yjs&#96;);
    await waitEvent(wsClient, 'open');
    const frame = Buffer.concat([Buffer.from([2]), Buffer.from(singleKeyUpdate)]);
    const gotWsAck = waitEvent(wsClient, 'message');
    wsClient.send(frame);
    await gotWsAck;
    wsClient.close();

    const ioClient = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_WIRE}&#96;, { transports: ['websocket'] });
    await waitEvent(ioClient, 'connect');
    ioFrames.length = 0;
    await new Promise((resolve) =&gt; {
      ioClient.emit('doc:update', Buffer.from(singleKeyUpdate), () =&gt; resolve());
    });
    ioClient.disconnect();

    const ioTotalBytes = ioFrames.reduce((sum, f) =&gt; sum + f.bytes, 0);
    return {
      updateBytes: singleKeyUpdate.byteLength,
      rawWsFrameBytes: rawWsWireBytes,
      ioFrameCount: ioFrames.length,
      ioTotalBytes,
      overheadBytes: ioTotalBytes - rawWsWireBytes,
    };
  } finally {
    await new Promise((resolve) =&gt; wsServer.close(() =&gt; resolve()));
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }
}

async function main() {
  const guard = setTimeout(() =&gt; {
    console.error('Qua han 25s, tu thoat.');
    process.exit(1);
  }, 25_000);
  guard.unref();

  console.log('=== [Task 2] DO THUC NGHIEM: EVENT-BASED VS YJS CRDT ===');

  const ev = await runNaiveEventExperiment();
  console.log(
    &#96;[A] Event-based (Socket.IO, 1 phim/ben): An="&#36;{ev.singleAn}" | Binh="&#36;{ev.singleBinh}" | converged=&#36;{ev.singleConverged}&#96;,
  );
  console.log(
    &#96;[A] Event-based (20 phim/ben tai pos=3): lenAn=&#36;{ev.batchLenAn} lenBinh=&#36;{ev.batchLenBinh} | diffPositions=&#36;{ev.batchDiffPositions} | converged=&#36;{ev.batchConverged}&#96;,
  );

  const c1 = runYjsCommuteCase(7, 9, 'An-first');
  const c2 = runYjsCommuteCase(7, 9, 'Binh-first');
  const c3 = runYjsCommuteCase(9, 7, 'An-first');
  const c4 = runYjsCommuteCase(9, 7, 'Binh-first');
  console.log(
    &#96;[B] Y.Doc (An=7,Binh=9, An-first):   text="&#36;{c1.textServer}" | converged=&#36;{c1.converged} | deltaAn=&#36;{c1.updateAnBytes}B&#96;,
  );
  console.log(
    &#96;[B] Y.Doc (An=7,Binh=9, Binh-first): text="&#36;{c2.textServer}" | converged=&#36;{c2.converged} | matchOrder=&#36;{c1.textServer === c2.textServer}&#96;,
  );
  console.log(
    &#96;[B] Y.Doc (An=9,Binh=7, An-first):   text="&#36;{c3.textServer}" | converged=&#36;{c3.converged}&#96;,
  );
  console.log(
    &#96;[B] Y.Doc (An=9,Binh=7, Binh-first): text="&#36;{c4.textServer}" | converged=&#36;{c4.converged} | matchOrder=&#36;{c3.textServer === c4.textServer}&#96;,
  );

  const cost = runCostAndTrapExperiment();
  console.log(
    &#96;[C] CRDT size (&#36;{cost.chars} chars): paste=&#36;{cost.pasteBytes}B | scatter=&#36;{cost.scatterBytes}B | afterDel90%(gc=true)=&#36;{cost.delGcOnBytes}B | afterDel90%(gc=false)=&#36;{cost.delGcOffBytes}B&#96;,
  );
  console.log(
    &#96;[C] Fresh-doc trap: freshBytes=&#36;{cost.freshBytes}B | oldClientLateEditMerged=&#36;{cost.lateMergedIntoFresh}&#96;,
  );
  console.log(
    &#96;[C] JSON trap: rawUint8=&#36;{cost.rawStateBytes}B | jsonString=&#36;{cost.jsonBytes}B | jsonRestoreErr="&#36;{cost.jsonRestoreError}" | binaryRestored="&#36;{cost.binaryRestoredText}"&#96;,
  );
  console.log(
    &#96;[C] Awareness: payload=&#36;{cost.awarenessBytes}B | yDocUnchanged=&#36;{cost.docUnchangedByAwareness}&#96;,
  );

  const wire = await runWireSizeComparison();
  console.log(
    &#96;[D] Wire size (1 keystroke, delta=&#36;{wire.updateBytes}B): rawWsFrame=&#36;{wire.rawWsFrameBytes}B (1 frame) | socketIo=&#36;{wire.ioTotalBytes}B (&#36;{wire.ioFrameCount} frames) | extraOverhead=+&#36;{wire.overheadBytes}B&#96;,
  );
  console.log('=== [Task 2] HOAN TAT ===');
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-8/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-lab-8/giai/kiem-thu.mjs
// Bộ chẩn đoán và kiểm thử nghiệm thu Chương 8 (Tasks 3-6) — KHÔNG SỬA TỆP NÀY.
// Cách chạy từ thư mục gốc workspace:
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose   (Task 1: chẩn đoán lỗi khởi đầu)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3          (Kiểm tra Task 3 — Bài 8.1)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4          (Kiểm tra Task 4 — Bài 8.3)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1        (Kiểm tra Task 5.1 — Debounce + Binary BYTEA + Snapshot)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2        (Kiểm tra Task 5.2 — Save on disconnect + Graceful shutdown)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3        (Kiểm tra Task 5.3 — Redis Pub/Sub 2 worker)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5          (Kiểm tra toàn bộ Task 5 — Bài 8.4)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6          (Kiểm tra Task 6 — Bài 8.5)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs all        (Nghiệm thu toàn bộ Tasks 3-6)

import http from 'node:http';
import { io as createIoClient } from 'socket.io-client';
import { WebSocketServer, WebSocket } from 'ws';
import Redis from 'ioredis';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  MSG_SYNC_STEP1,
  MSG_SYNC_STEP2,
  MSG_UPDATE,
  MSG_AWARENESS,
  MSG_AUTH,
  MSG_SYNC_STATUS,
  encodeFrame,
  decodeFrame,
  attachMultiWsGateways,
  createYjsCollabRoom,
  createNotePersistenceManager,
  attachRedisCollabBridge,
  signCollabToken,
  verifyCollabToken,
  createCollabAuthService,
} from './collab-gateway.mjs';

const PORT_TASK3 = 19181;
const PORT_TASK4 = 19182;
const PORT_TASK5_WA = 19183;
const PORT_TASK5_WB = 19184;
const PORT_TASK5_REDIS = 19185;
const PORT_TASK6 = 19186;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function waitUntil(condFn, timeoutMs = 3000, stepMs = 15) {
  return new Promise((resolve) =&gt; {
    const deadline = Date.now() + timeoutMs;
    const tick = () =&gt; {
      if (condFn()) return resolve(true);
      if (Date.now() &gt;= deadline) return resolve(false);
      setTimeout(tick, stepMs);
    };
    tick();
  });
}

function openWsAndFirstMsg(url, timeoutMs = 2000) {
  return new Promise((resolve) =&gt; {
    const ws = new WebSocket(url);
    let settled = false;
    const done = (res) =&gt; {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.terminate(); } catch {}
      resolve(res);
    };
    const timer = setTimeout(() =&gt; done({ ok: false, status: 'timeout', msg: null }), timeoutMs);

    ws.once('unexpected-response', (_req, res) =&gt; {
      done({ ok: false, status: &#96;HTTP_&#36;{res.statusCode}&#96;, msg: null });
    });
    ws.once('error', (err) =&gt; {
      done({ ok: false, status: &#96;ERR:&#36;{err.message}&#96;, msg: null });
    });
    ws.once('message', (data) =&gt; {
      let parsed = null;
      try { parsed = JSON.parse(data.toString()); } catch { parsed = data.toString(); }
      done({ ok: true, status: '101', msg: parsed });
    });
  });
}

// ============================================================================
// TASK 3 (BÀI 8.1) — MULTI-WS SERVER TRÊN MỘT HTTP SERVER
// ============================================================================
async function testTask3() {
  const details = [];

  // Pha A: auth nhanh 0 ms — kiểm 4 endpoint + nâng cấp Socket.IO + exact match /work-docs + 404 đường lạ
  const serverA = http.createServer((_req, res) =&gt; {
    res.writeHead(200);
    res.end('ok');
  });
  const gwA = attachMultiWsGateways(serverA, {
    authenticateDevice: async () =&gt; true,
  });
  await new Promise((r) =&gt; serverA.listen(PORT_TASK3, '127.0.0.1', r));

  let ioUpgradedToWs = false;
  let ioFinalTransport = 'none';
  let ioAckOk = false;
  let notesService = 'none';
  let workDocsService = 'none';
  let deviceService = 'none';
  let unknownStatus = 'none';

  try {
    // 1. Socket.IO mặc định (polling -&gt; upgrade websocket)
    const sock = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_TASK3}&#96;, {
      path: '/socket.io/',
      reconnection: false,
      timeout: 2000,
    });
    const connected = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve(false), 2000);
      sock.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
      sock.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
    });
    if (connected) {
      await waitUntil(() =&gt; sock.io?.engine?.transport?.name === 'websocket', 800);
      ioFinalTransport = sock.io?.engine?.transport?.name || 'unknown';
      ioUpgradedToWs = ioFinalTransport === 'websocket';
      ioAckOk = await new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve(false), 800);
        sock.emit('ping:chat', 'xin-chao', (res) =&gt; {
          clearTimeout(t);
          resolve(res?.ok === true &amp;&amp; res?.echo === 'xin-chao');
        });
      });
    }
    sock.disconnect();

    // 2. Ba kênh WS phụ + 1 đường dẫn lạ
    const rNotes = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/notes-collaboration&#96;, 1500);
    notesService = rNotes.ok ? (rNotes.msg?.service ?? 'unknown') : rNotes.status;

    const rWork = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/notes-collaboration/work-docs&#96;, 1500);
    workDocsService = rWork.ok ? (rWork.msg?.service ?? 'unknown') : rWork.status;

    const rDev = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/device-ws&#96;, 1500);
    deviceService = rDev.ok ? (rDev.msg?.service ?? 'unknown') : rDev.status;

    const rUnknown = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/khong-ai-nhan&#96;, 1500);
    unknownStatus = rUnknown.status;
  } finally {
    await gwA.closeAll();
    await new Promise((r) =&gt; serverA.close(() =&gt; r()));
  }

  // Pha B: /device-ws auth chậm 1150 ms (&gt; 1000 ms destroyUpgradeTimeout mặc định của engine.io)
  const serverB = http.createServer((_req, res) =&gt; {
    res.writeHead(200);
    res.end('ok');
  });
  const gwB = attachMultiWsGateways(serverB, {
    authenticateDevice: async () =&gt; {
      await sleep(1150);
      return true;
    },
  });
  await new Promise((r) =&gt; serverB.listen(PORT_TASK3, '127.0.0.1', r));

  let slowDeviceAuthOk = false;
  let slowDeviceStatus = 'none';
  try {
    const rSlow = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/device-ws&#96;, 2200);
    slowDeviceAuthOk = rSlow.ok &amp;&amp; rSlow.msg?.service === 'device-ws';
    slowDeviceStatus = rSlow.ok ? '101' : rSlow.status;
  } finally {
    await gwB.closeAll();
    await new Promise((r) =&gt; serverB.close(() =&gt; r()));
  }

  const pass3a = ioUpgradedToWs &amp;&amp; ioAckOk &amp;&amp; notesService === 'notes-collaboration' &amp;&amp; deviceService === 'device-ws';
  const pass3b = workDocsService === 'work-docs';
  const pass3c = slowDeviceAuthOk &amp;&amp; unknownStatus === 'HTTP_404';
  const pass = pass3a &amp;&amp; pass3b &amp;&amp; pass3c;

  details.push(
    &#96;[3a] Socket.IO transport=&#36;{ioFinalTransport} ack=&#36;{ioAckOk} | /notes-collaboration -&gt; &#36;{notesService} | /device-ws -&gt; &#36;{deviceService} | ok=&#36;{pass3a}&#96;,
  );
  details.push(
    &#96;[3b] Exact path match: /notes-collaboration/work-docs -&gt; &#36;{workDocsService} (expected: work-docs) | ok=&#36;{pass3b}&#96;,
  );
  details.push(
    &#96;[3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=&#36;{slowDeviceStatus} | /khong-ai-nhan -&gt; &#36;{unknownStatus} (expected: HTTP_404) | ok=&#36;{pass3c}&#96;,
  );

  return { id: 3, name: 'Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server)', pass, details };
}

// ============================================================================
// TASK 4 (BÀI 8.3) — YJS BINARY SYNC PROTOCOL &amp; AWARENESS
// ============================================================================
async function testTask4() {
  const details = [];

  // Dựng tài liệu ban đầu trên server có sẵn 4096 ký tự
  const seedDoc = new Y.Doc();
  seedDoc.clientID = 1;
  seedDoc.getText('content').insert(0, 'L'.repeat(4096));

  const room = createYjsCollabRoom('note:10', seedDoc);
  const server = http.createServer();
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) =&gt; room.handleConnection(ws));
  server.on('upgrade', (req, socket, head) =&gt; {
    wss.handleUpgrade(req, socket, head, (ws) =&gt; wss.emit('connection', ws, req));
  });
  await new Promise((r) =&gt; server.listen(PORT_TASK4, '127.0.0.1', r));

  // Helper tạo client Yjs nói chuyện bằng binary protocol
  async function connectYjsClient(clientId, preloadedState = null) {
    const doc = new Y.Doc();
    doc.clientID = clientId;
    if (preloadedState) Y.applyUpdate(doc, preloadedState, 'preload');
    const awareness = new awarenessProtocol.Awareness(doc);

    const ws = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_TASK4}/notes-collaboration&#96;);
    await new Promise((resolve, reject) =&gt; {
      ws.once('open', resolve);
      ws.once('error', reject);
    });

    let step2BytesReceived = 0;
    let synced = false;
    let syncStatusAccepted = 0;
    let receivedAwarenessFrames = 0;

    ws.on('message', (raw) =&gt; {
      const frame = decodeFrame(raw);
      if (frame.type === MSG_SYNC_STEP2) {
        step2BytesReceived = raw.byteLength;
        Y.applyUpdate(doc, frame.payload, 'remote');
        synced = true;
      } else if (frame.type === MSG_SYNC_STEP1) {
        const diff = Y.encodeStateAsUpdate(doc, frame.payload);
        if (diff.byteLength &gt; 2) {
          ws.send(encodeFrame(MSG_SYNC_STEP2, diff));
        }
      } else if (frame.type === MSG_UPDATE) {
        Y.applyUpdate(doc, frame.payload, 'remote');
      } else if (frame.type === MSG_AWARENESS) {
        receivedAwarenessFrames++;
        awarenessProtocol.applyAwarenessUpdate(awareness, frame.payload, 'remote');
      } else if (frame.type === MSG_SYNC_STATUS) {
        if (frame.payload[0] === 1) syncStatusAccepted++;
      }
    });

    // Chụp local update gửi lên server
    doc.on('update', (u, origin) =&gt; {
      if (origin === 'remote' || origin === 'preload') return;
      if (ws.readyState === 1) {
        ws.send(encodeFrame(MSG_UPDATE, u));
      }
    });

    // Bắt đầu handshake bằng SyncStep1 (gửi state vector hiện có)
    const sv = Y.encodeStateVector(doc);
    ws.send(encodeFrame(MSG_SYNC_STEP1, sv));
    await waitUntil(() =&gt; synced, 1500);

    return {
      doc,
      awareness,
      ws,
      getStats: () =&gt; ({ step2BytesReceived, synced, syncStatusAccepted, receivedAwarenessFrames }),
      sendAwareness(stateObj) {
        awareness.setLocalState(stateObj);
        const upd = awarenessProtocol.encodeAwarenessUpdate(awareness, [doc.clientID]);
        ws.send(encodeFrame(MSG_AWARENESS, upd));
      },
      close() {
        awareness.destroy();
        ws.close();
      },
    };
  }

  let freshStep2Bytes = 0;
  let reconnectStep2Bytes = 0;
  let binhGotEdit = false;
  let anGotSyncAck = false;
  let binhSawCursor = false;
  let docCleanFromAwareness = false;
  let cursorClearedOnDisconnect = false;

  try {
    // 1. An mở doc lần đầu (state vector rỗng) -&gt; nhận ~4 KB SyncStep2
    const an = await connectYjsClient(70);
    freshStep2Bytes = an.getStats().step2BytesReceived;

    // 2. Bình mở doc đã có bản cache sẵn (chỉ thiếu 0 byte hoặc cực nhỏ) -&gt; SyncStep2 phải nhỏ hơn 100 B!
    const snapshotForBinh = Y.encodeStateAsUpdate(an.doc);
    const binh = await connectYjsClient(80, snapshotForBinh);
    reconnectStep2Bytes = binh.getStats().step2BytesReceived;

    // 3. An gõ thêm "!OK" -&gt; server áp + trả SyncStatus=1 cho An + broadcast binary cho Bình
    an.doc.getText('content').insert(4096, '!OK');
    binhGotEdit = await waitUntil(() =&gt; binh.doc.getText('content').toString().endsWith('!OK'), 1000);
    anGotSyncAck = await waitUntil(() =&gt; an.getStats().syncStatusAccepted &gt;= 1, 500);

    // 4. An gửi Awareness (con trỏ pos=4099) -&gt; Bình thấy qua awareness, Y.Doc KHÔNG bị phình/bẩn!
    const docBytesBeforeAw = Y.encodeStateAsUpdate(room.doc).byteLength;
    an.sendAwareness({ user: { name: 'An' }, cursor: { pos: 4099 } });
    binhSawCursor = await waitUntil(() =&gt; binh.awareness.getStates().get(70)?.cursor?.pos === 4099, 1000);
    const docBytesAfterAw = Y.encodeStateAsUpdate(room.doc).byteLength;
    docCleanFromAwareness =
      docBytesBeforeAw === docBytesAfterAw &amp;&amp; room.doc.getMap('leaked_awareness').size === 0;

    // 5. An đóng kết nối -&gt; awareness của An được dọn khỏi phòng &amp; báo cho Bình
    an.close();
    cursorClearedOnDisconnect = await waitUntil(() =&gt; !binh.awareness.getStates().has(70), 1000);

    binh.close();
  } finally {
    room.destroy();
    await new Promise((r) =&gt; wss.close(() =&gt; r()));
    await new Promise((r) =&gt; server.close(() =&gt; r()));
  }

  const pass4a = freshStep2Bytes &gt; 4000 &amp;&amp; reconnectStep2Bytes &gt; 0 &amp;&amp; reconnectStep2Bytes &lt; 100;
  const pass4b = binhGotEdit &amp;&amp; anGotSyncAck;
  const pass4c = binhSawCursor &amp;&amp; docCleanFromAwareness &amp;&amp; cursorClearedOnDisconnect;
  const pass = pass4a &amp;&amp; pass4b &amp;&amp; pass4c;

  details.push(
    &#96;[4a] SyncStep2 delta: freshClient=&#36;{freshStep2Bytes}B (&gt;4000B) | cachedReconnect=&#36;{reconnectStep2Bytes}B (&lt;100B) | ok=&#36;{pass4a}&#96;,
  );
  details.push(
    &#96;[4b] Update relay: binhReceivedEdit=&#36;{binhGotEdit} | anReceivedSyncStatusAck=&#36;{anGotSyncAck} | ok=&#36;{pass4b}&#96;,
  );
  details.push(
    &#96;[4c] Awareness isolation: binhSawCursor=&#36;{binhSawCursor} | yDocUnpolluted=&#36;{docCleanFromAwareness} | clearedOnClose=&#36;{cursorClearedOnDisconnect} | ok=&#36;{pass4c}&#96;,
  );

  return { id: 4, name: 'Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness)', pass, details };
}

// ============================================================================
// TASK 5 (BÀI 8.4) — PERSISTENCE, SEARCH SNAPSHOT, SHUTDOWN &amp; REDIS MULTI-WORKER
// ============================================================================
async function testTask5(subStep = 'all') {
  const details = [];
  const runPersist = subStep === 'all' || subStep === '5.1' || subStep === '5.2';
  const runDisconnectShutdown = subStep === 'all' || subStep === '5.2';
  const runRedis = subStep === 'all' || subStep === '5.3';

  let savesAfterContinuousTyping = 0;
  let binaryRestoreOk = false;
  let searchSnapshotOk = false;
  let saveOnDisconnectOk = false;
  let shutdownOk = false;

  if (runPersist) {
    // Pha A: Kiểm debounce + maxDebounce + định dạng binary + HTML/text snapshot + non-blocking + disconnect + shutdown
    const savedRecords = [];
    const fakeStore = {
      async save(docName, record) {
        // Giả lập DB write tốn 40 ms
        await sleep(40);
        savedRecords.push({ docName, ...record });
      },
    };

    const docPersist = new Y.Doc();
    docPersist.clientID = 101;
    const roomPersist = createYjsCollabRoom('note:42', docPersist);
    const persistMgr = createNotePersistenceManager({
      docName: 'note:42',
      doc: docPersist,
      store: fakeStore,
      debounceMs: 120,
      maxDebounceMs: 320,
    });

    try {
      // 1) Gõ liên tục 10 phím (cách nhau 50 ms, tổng 500 ms &gt; maxDebounceMs 320 ms)
      // Với debounce=120 / maxDebounce=320: sẽ KHÔNG lưu 10 lần, mà lưu 1 lần ở maxDebounce + 1 lần ở debounce sau khi ngừng!
      const textP = docPersist.getText('content');
      for (let i = 0; i &lt; 10; i++) {
        textP.insert(textP.length, String(i));
        await sleep(50);
      }
      await sleep(220); // Chờ debounce cuối chạy xong + ghi DB 40 ms
      savesAfterContinuousTyping = savedRecords.length;
      const lastAfterContinuous = savedRecords[savedRecords.length - 1] || null;

      // Kiểm khôi phục nhị phân và search snapshot
      if (lastAfterContinuous &amp;&amp; Buffer.isBuffer(lastAfterContinuous.state)) {
        try {
          const restored = new Y.Doc();
          Y.applyUpdate(restored, lastAfterContinuous.state);
          binaryRestoreOk = restored.getText('content').toString() === '0123456789';
        } catch {
          binaryRestoreOk = false;
        }
        searchSnapshotOk =
          lastAfterContinuous.contentText === '0123456789' &amp;&amp;
          lastAfterContinuous.htmlSnapshot === '&lt;p&gt;0123456789&lt;/p&gt;';
      }

      if (runDisconnectShutdown) {
        // 2) Gõ thêm "-END" rồi lập tức đóng kết nối cuối (Save on disconnect trước hạn debounce)
        const savesBeforeDisconnect = savedRecords.length;
        textP.insert(textP.length, '-END');
        await persistMgr.flushNow('disconnect');
        const lastAfterDisconnect = savedRecords[savedRecords.length - 1] || null;
        saveOnDisconnectOk =
          savedRecords.length &gt; savesBeforeDisconnect &amp;&amp;
          lastAfterDisconnect?.contentText === '0123456789-END';

        // 3) Graceful shutdown: closeConnectionsFn phải được gọi TRƯỚC khi tắt
        let closeConnectionsCalled = false;
        textP.insert(textP.length, '!');
        await persistMgr.shutdown(() =&gt; {
          closeConnectionsCalled = true;
          roomPersist.closeConnections(1001, 'Shutdown');
        });
        const lastAfterShutdown = savedRecords[savedRecords.length - 1] || null;
        shutdownOk =
          closeConnectionsCalled &amp;&amp; lastAfterShutdown?.contentText === '0123456789-END!';
      } else {
        await persistMgr.shutdown?.();
      }
    } finally {
      roomPersist.destroy();
    }
  }

  let crossWorkerConverged = false;
  let noEchoLoop = false;
  let workerAText = '';
  let workerBText = '';

  if (runRedis) {
    // Pha B: Multi-worker Redis Pub/Sub thật với 2 worker (19183 &amp; 19184) + Redis tạm (19185)
    const redisProc = await batRedisTam(PORT_TASK5_REDIS);
    const pubA = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });
    const subA = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });
    const pubB = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });
    const subB = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });

    const docWA = new Y.Doc();
    docWA.clientID = 201;
    const docWB = new Y.Doc();
    docWB.clientID = 202;

    const roomWA = createYjsCollabRoom('note:88', docWA);
    const roomWB = createYjsCollabRoom('note:88', docWB);

    const serverWA = http.createServer();
    const wssWA = new WebSocketServer({ noServer: true });
    wssWA.on('connection', (ws) =&gt; roomWA.handleConnection(ws));
    serverWA.on('upgrade', (req, s, h) =&gt; wssWA.handleUpgrade(req, s, h, (ws) =&gt; wssWA.emit('connection', ws, req)));

    const serverWB = http.createServer();
    const wssWB = new WebSocketServer({ noServer: true });
    wssWB.on('connection', (ws) =&gt; roomWB.handleConnection(ws));
    serverWB.on('upgrade', (req, s, h) =&gt; wssWB.handleUpgrade(req, s, h, (ws) =&gt; wssWB.emit('connection', ws, req)));

    try {
      await new Promise((r) =&gt; serverWA.listen(PORT_TASK5_WA, '127.0.0.1', r));
      await new Promise((r) =&gt; serverWB.listen(PORT_TASK5_WB, '127.0.0.1', r));

      const bridgeA = await attachRedisCollabBridge({
        workerId: 'worker-A',
        docName: 'note:88',
        doc: docWA,
        pubClient: pubA,
        subClient: subA,
        onRemoteUpdate: (u) =&gt; roomWA.broadcastToAll(encodeFrame(MSG_UPDATE, u)),
      });
      const bridgeB = await attachRedisCollabBridge({
        workerId: 'worker-B',
        docName: 'note:88',
        doc: docWB,
        pubClient: pubB,
        subClient: subB,
        onRemoteUpdate: (u) =&gt; roomWB.broadcastToAll(encodeFrame(MSG_UPDATE, u)),
      });

      // Nối An vào Worker A, Bình vào Worker B
      const wsAn = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_TASK5_WA}/notes-collaboration&#96;);
      const wsBinh = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_TASK5_WB}/notes-collaboration&#96;);
      await Promise.all([
        new Promise((r) =&gt; wsAn.once('open', r)),
        new Promise((r) =&gt; wsBinh.once('open', r)),
      ]);

      const clientDocAn = new Y.Doc();
      clientDocAn.clientID = 301;
      const clientDocBinh = new Y.Doc();
      clientDocBinh.clientID = 302;

      wsAn.on('message', (raw) =&gt; {
        const f = decodeFrame(raw);
        if (f.type === MSG_SYNC_STEP2 || f.type === MSG_UPDATE) Y.applyUpdate(clientDocAn, f.payload, 'remote');
      });
      wsBinh.on('message', (raw) =&gt; {
        const f = decodeFrame(raw);
        if (f.type === MSG_SYNC_STEP2 || f.type === MSG_UPDATE) Y.applyUpdate(clientDocBinh, f.payload, 'remote');
      });

      clientDocAn.on('update', (u, o) =&gt; {
        if (o !== 'remote') wsAn.send(encodeFrame(MSG_UPDATE, u));
      });
      clientDocBinh.on('update', (u, o) =&gt; {
        if (o !== 'remote') wsBinh.send(encodeFrame(MSG_UPDATE, u));
      });

      // An gõ ở Worker A, Bình gõ ở Worker B
      clientDocAn.getText('content').insert(0, 'An@wA ');
      await waitUntil(() =&gt; clientDocBinh.getText('content').toString().includes('An@wA '), 1200);
      clientDocBinh.getText('content').insert(clientDocBinh.getText('content').length, '+ Binh@wB');

      crossWorkerConverged = await waitUntil(
        () =&gt;
          clientDocAn.getText('content').toString() === 'An@wA + Binh@wB' &amp;&amp;
          clientDocBinh.getText('content').toString() === 'An@wA + Binh@wB',
        1200,
      );
      await sleep(100);
      workerAText = clientDocAn.getText('content').toString();
      workerBText = clientDocBinh.getText('content').toString();

      const sA = bridgeA.getStats();
      const sB = bridgeB.getStats();
      // Nếu không có echo loop: mỗi worker chỉ publish đúng 1 lần và nhận từ Redis đúng 1 lần
      noEchoLoop =
        sA.publishedCount === 1 &amp;&amp;
        sA.appliedFromRedisCount === 1 &amp;&amp;
        sB.publishedCount === 1 &amp;&amp;
        sB.appliedFromRedisCount === 1;

      wsAn.close();
      wsBinh.close();
      await bridgeA.close();
      await bridgeB.close();
    } finally {
      roomWA.destroy();
      roomWB.destroy();
      await new Promise((r) =&gt; wssWA.close(() =&gt; r()));
      await new Promise((r) =&gt; wssWB.close(() =&gt; r()));
      await new Promise((r) =&gt; serverWA.close(() =&gt; r()));
      await new Promise((r) =&gt; serverWB.close(() =&gt; r()));
      pubA.disconnect();
      subA.disconnect();
      pubB.disconnect();
      subB.disconnect();
      await redisProc.tat();
    }
  }

  const pass5a = savesAfterContinuousTyping &gt;= 2 &amp;&amp; savesAfterContinuousTyping &lt;= 3;
  const pass5b = binaryRestoreOk &amp;&amp; searchSnapshotOk;
  const pass5c = saveOnDisconnectOk &amp;&amp; shutdownOk;
  const pass5d = crossWorkerConverged &amp;&amp; noEchoLoop;

  if (runPersist) {
    details.push(
      &#96;[5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=&#36;{savesAfterContinuousTyping} (expected: 2..3, khong phai 10) | ok=&#36;{pass5a}&#96;,
    );
    details.push(
      &#96;[5b] Binary BYTEA + Search snapshot: binaryRestoreOk=&#36;{binaryRestoreOk} | htmlAndTextSnapshotOk=&#36;{searchSnapshotOk} | ok=&#36;{pass5b}&#96;,
    );
  }
  if (runDisconnectShutdown) {
    details.push(
      &#96;[5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=&#36;{saveOnDisconnectOk} | closeBeforeShutdown=&#36;{shutdownOk} | ok=&#36;{pass5c}&#96;,
    );
  }
  if (runRedis) {
    details.push(
      &#96;[5d] Redis Pub/Sub 2 workers: An@wA="&#36;{workerAText}" | Binh@wB="&#36;{workerBText}" | converged=&#36;{crossWorkerConverged} | noEchoLoop=&#36;{noEchoLoop} | ok=&#36;{pass5d}&#96;,
    );
  }

  if (subStep === '5.1') {
    return { id: '5.1', name: 'Task 5.1 (Bai 8.4 — Debounce, Binary BYTEA &amp; Search snapshot)', pass: pass5a &amp;&amp; pass5b, details };
  }
  if (subStep === '5.2') {
    return { id: '5.2', name: 'Task 5.2 (Bai 8.4 — Save on disconnect &amp; Graceful shutdown)', pass: pass5a &amp;&amp; pass5b &amp;&amp; pass5c, details };
  }
  if (subStep === '5.3') {
    return { id: '5.3', name: 'Task 5.3 (Bai 8.4 — Redis Pub/Sub 2 workers)', pass: pass5d, details };
  }

  const pass = pass5a &amp;&amp; pass5b &amp;&amp; pass5c &amp;&amp; pass5d;
  return { id: 5, name: 'Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker)', pass, details };
}

// ============================================================================
// TASK 6 (BÀI 8.5) — TWO-STAGE AUTH, READ/WRITE, TTL CACHE &amp; REVOKE
// ============================================================================
async function testTask6() {
  const details = [];
  const SECRET = 'labflow-sprint8-test-secret';

  // Bảng quyền trong RAM (giả lập Prisma Note + NoteShare)
  const shareTable = new Map([
    ['1:7', { canRead: true, canEdit: true, permission: 'owner' }], // An (owner note:1)
    ['1:9', { canRead: true, canEdit: false, permission: 'viewer' }], // Chi (viewer note:1)
    ['1:10', { canRead: true, canEdit: true, permission: 'editor' }], // Binh (editor note:1 -&gt; sẽ bị revoke)
  ]);

  const room = createYjsCollabRoom('note:1');
  const authService = createCollabAuthService({
    secret: SECRET,
    ttlMs: 400, // Cache 400 ms (tương đương 5000 ms ở production)
    resolveNoteAccess: async (noteId, userId) =&gt; {
      return shareTable.get(&#96;&#36;{noteId}:&#36;{userId}&#96;) ?? { canRead: false, canEdit: false, permission: 'none' };
    },
    closeConnections: (docName, code, reason) =&gt; {
      if (docName === room.docName) room.closeConnections(code, reason);
    },
  });

  // 1) Kiểm verifyCollabToken: token của note:1 KHÔNG ĐƯỢC mở note:2
  const anTokenNote1 = signCollabToken({ userId: 7, noteId: 1 }, SECRET, 300);
  let wrongNoteBlocked = false;
  try {
    verifyCollabToken(anTokenNote1, { secret: SECRET, expectedNoteId: 2 });
  } catch (err) {
    wrongNoteBlocked = err.message === 'TOKEN_NOTE_MISMATCH';
  }

  let expiredBlocked = false;
  const expiredToken = signCollabToken({ userId: 7, noteId: 1 }, SECRET, -10);
  try {
    verifyCollabToken(expiredToken, { secret: SECRET, expectedNoteId: 1 });
  } catch (err) {
    expiredBlocked = err.message === 'TOKEN_EXPIRED';
  }

  // Dựng server WS có two-stage auth
  const server = http.createServer();
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', async (req, socket, head) =&gt; {
    const url = new URL(req.url || '/', 'http://localhost');
    const docName = url.searchParams.get('doc') || '';
    const token = url.searchParams.get('token') || '';
    try {
      const ctx = await authService.authenticateConnection({ token, docName });
      wss.handleUpgrade(req, socket, head, (ws) =&gt; {
        ws.collabCtx = ctx;
        wss.emit('connection', ws, req);
      });
    } catch {
      socket.write('HTTP/1.1 403 Forbidden&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
    }
  });

  wss.on('connection', (ws) =&gt; {
    const ctx = ws.collabCtx;
    const modeBuf = Buffer.from(ctx.readOnly ? 'readonly' : 'read-write', 'utf8');
    ws.send(encodeFrame(MSG_AUTH, modeBuf));

    room.handleConnection(ws, {
      beforeUpdate: async () =&gt; authService.checkCanEditLive(ctx),
    });
  });

  await new Promise((r) =&gt; server.listen(PORT_TASK6, '127.0.0.1', r));

  function openAuthClient(userId, docName) {
    return new Promise((resolve) =&gt; {
      const tok = signCollabToken({ userId, noteId: 1 }, SECRET, 300);
      const ws = new WebSocket(
        &#96;ws://127.0.0.1:&#36;{PORT_TASK6}/notes-collaboration?doc=&#36;{encodeURIComponent(docName)}&amp;token=&#36;{encodeURIComponent(tok)}&#96;,
      );
      const doc = new Y.Doc();
      doc.clientID = userId;
      let authMode = null;
      let rejectedCount = 0;
      let acceptedCount = 0;
      let closeCode = null;

      ws.once('unexpected-response', (_req, res) =&gt; {
        resolve({ ok: false, httpStatus: res.statusCode });
      });
      ws.on('close', (code) =&gt; {
        closeCode = code;
      });
      ws.on('message', (raw) =&gt; {
        const f = decodeFrame(raw);
        if (f.type === MSG_AUTH) {
          authMode = Buffer.from(f.payload).toString('utf8');
        } else if (f.type === MSG_SYNC_STATUS) {
          if (f.payload[0] === 1) acceptedCount++;
          else rejectedCount++;
        } else if (f.type === MSG_UPDATE || f.type === MSG_SYNC_STEP2) {
          Y.applyUpdate(doc, f.payload, 'remote');
        }
      });
      ws.once('open', async () =&gt; {
        await waitUntil(() =&gt; authMode !== null, 800);
        resolve({
          ok: true,
          ws,
          doc,
          sendEdit(ch) {
            let delta = null;
            doc.once('update', (u) =&gt; { delta = u; });
            doc.getText('content').insert(doc.getText('content').length, ch);
            if (ws.readyState === 1 &amp;&amp; delta) {
              ws.send(encodeFrame(MSG_UPDATE, delta));
            }
          },
          getStats: () =&gt; ({ authMode, rejectedCount, acceptedCount, closeCode }),
          close: () =&gt; { try { ws.close(); } catch {} },
        });
      });
    });
  }

  let strangerRejected = false;
  let viewerMode = 'none';
  let viewerEditRejected = false;
  let serverHasViewerChar = true;
  let dbHitsForFiveEdits = 999;
  let binhCloseCode = null;
  let anCloseCode = null;
  let leakedAfterRevoke = 999;
  let binhReconnectRejected = false;

  try {
    // 2) Người lạ (userId 99 không có share) bị chặn 403
    const stranger = await openAuthClient(99, 'note:1');
    strangerRejected = !stranger.ok &amp;&amp; stranger.httpStatus === 403;

    // 3) An (owner) &amp; Chi (viewer) mở note:1
    const an = await openAuthClient(7, 'note:1');
    const chi = await openAuthClient(9, 'note:1');
    viewerMode = chi.ok ? chi.getStats().authMode : 'err';

    // Chi (viewer) cố gõ "V" -&gt; server phải từ chối SyncStatus=0 và KHÔNG áp "V" vào server doc
    chi.sendEdit('V');
    await sleep(80);
    viewerEditRejected = chi.getStats().rejectedCount &gt;= 1;
    serverHasViewerChar = room.doc.getText('content').toString().includes('V');

    // 4) Bình (editor) nối vào và gõ 5 phím liên tiếp trong &lt; 400 ms -&gt; TTL cache giúp KHÔNG tăng dbQueryCount thêm 5 lần!
    const binh = await openAuthClient(10, 'note:1');
    const dbBeforeFive = authService.getStats().dbQueryCount;
    for (const ch of ['H', 'E', 'L', 'L', 'O']) {
      binh.sendEdit(ch);
      await sleep(15);
    }
    await waitUntil(() =&gt; room.doc.getText('content').toString().includes('HELLO'), 800);
    dbHitsForFiveEdits = authService.getStats().dbQueryCount - dbBeforeFive;

    // 5) Thu hồi quyền Bình (xoá khỏi shareTable + revokePermission) -&gt; phải đóng kết nối mã 4205 ngay lập tức
    shareTable.delete('1:10');
    authService.revokePermission({ noteId: 1, userId: 10 });

    await waitUntil(() =&gt; binh.getStats().closeCode !== null &amp;&amp; an.getStats().closeCode !== null, 800);
    binhCloseCode = binh.getStats().closeCode;
    anCloseCode = an.getStats().closeCode;

    // Bình cố gửi thêm 3 ký tự sau thu hồi -&gt; 0 ký tự lọt vào server doc
    const textBeforeLeak = room.doc.getText('content').toString();
    for (const ch of ['X', 'Y', 'Z']) {
      binh.sendEdit(ch);
    }
    await sleep(80);
    const textAfterLeak = room.doc.getText('content').toString();
    leakedAfterRevoke = textAfterLeak.length - textBeforeLeak.length;

    // Bình thử nối lại sau khi bị gỡ share -&gt; bị từ chối HTTP 403
    const binhRetry = await openAuthClient(10, 'note:1');
    binhReconnectRejected = !binhRetry.ok &amp;&amp; binhRetry.httpStatus === 403;

    an.close();
    chi.close();
    binh.close();
  } finally {
    room.destroy();
    await new Promise((r) =&gt; wss.close(() =&gt; r()));
    await new Promise((r) =&gt; server.close(() =&gt; r()));
  }

  const pass6a = wrongNoteBlocked &amp;&amp; expiredBlocked &amp;&amp; strangerRejected;
  const pass6b = viewerMode === 'readonly' &amp;&amp; viewerEditRejected &amp;&amp; !serverHasViewerChar;
  const pass6c =
    dbHitsForFiveEdits === 0 &amp;&amp;
    binhCloseCode === 4205 &amp;&amp;
    anCloseCode === 4205 &amp;&amp;
    leakedAfterRevoke === 0 &amp;&amp;
    binhReconnectRejected;
  const pass = pass6a &amp;&amp; pass6b &amp;&amp; pass6c;

  details.push(
    &#96;[6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=&#36;{wrongNoteBlocked} | expiredBlocked=&#36;{expiredBlocked} | stranger403=&#36;{strangerRejected} | ok=&#36;{pass6a}&#96;,
  );
  details.push(
    &#96;[6b] Read vs Write: viewerMode=&#36;{viewerMode} | viewerEditRejected=&#36;{viewerEditRejected} | serverDocHasViewerChar=&#36;{serverHasViewerChar} | ok=&#36;{pass6b}&#96;,
  );
  details.push(
    &#96;[6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=&#36;{dbHitsForFiveEdits} (cached=0) | closeCodes(An=&#36;{anCloseCode},Binh=&#36;{binhCloseCode},expected=4205) | leakedAfterRevoke=&#36;{leakedAfterRevoke} | reconnect403=&#36;{binhReconnectRejected} | ok=&#36;{pass6c}&#96;,
  );

  return { id: 6, name: 'Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke)', pass, details };
}

// ============================================================================
// ĐIỀU PHỐI CHẠY
// ============================================================================
async function main() {
  const guard = setTimeout(() =&gt; {
    console.error('Qua han 25s, tu thoat.');
    process.exit(1);
  }, 25_000);
  guard.unref();

  const arg = (process.argv[2] || 'all').toLowerCase();
  const runners = {
    '3': testTask3,
    '4': testTask4,
    '5': () =&gt; testTask5('all'),
    '5.1': () =&gt; testTask5('5.1'),
    '5.2': () =&gt; testTask5('5.2'),
    '5.3': () =&gt; testTask5('5.3'),
    '6': testTask6,
  };

  let targets = [];
  if (arg === 'all' || arg === 'diagnose') {
    targets = ['3', '4', '5', '6'];
  } else if (runners[arg]) {
    targets = [arg];
  } else {
    console.log('Cach dung: node kiem-thu.mjs [diagnose | 3 | 4 | 5 | 5.1 | 5.2 | 5.3 | 6 | all]');
    process.exit(2);
  }

  if (arg === 'diagnose') {
    console.log('=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 8 (CHUONG 8) ===');
  } else if (arg === 'all') {
    console.log('=== NGHIEM THU TOAN BO LAB CHUONG 8 (Tasks 3-6) ===');
  }

  let passed = 0;
  for (const key of targets) {
    const res = await runners[key]();
    console.log(&#96;&#92;n--- &#36;{res.name}: &#36;{res.pass ? 'PASS' : 'FAIL'} ---&#96;);
    for (const line of res.details) {
      console.log(&#96;  &#36;{line}&#96;);
    }
    if (res.pass) passed++;
  }

  if (arg === 'diagnose') {
    console.log(&#96;&#92;n=== TONG KET CHAN DOAN: &#36;{passed}/&#36;{targets.length} nhiem vu PASS ===&#96;);
    process.exit(0);
  }

  if (arg === 'all') {
    console.log(&#96;&#92;n=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{targets.length} nhiem vu PASS ===&#96;);
  }
  process.exit(passed === targets.length ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Step 1 — Get the starter files, install <code>redis-server</code>, and install npm packages:</strong> The 📦 block above already created the workspace root <code>lab-io-8/</code> with <code>chay/io-lab-8/khoi-dau/</code> and the shared helper <code>cong-cu/redis-tam.mjs</code> (<code>kiem-thu.mjs</code> imports <code>../../../cong-cu/redis-tam.mjs</code> relative to <code>khoi-dau/</code>). Now install <code>redis-server</code> and the exact pinned npm packages below, then always run commands from the <strong>workspace root</strong>. You only edit <code>chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> (Task 2) and <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> (Tasks 3–6) — never edit <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash"># 1) Install redis-server (skip if 'redis-server --version' already works):
#    - macOS:          brew install redis
#    - Ubuntu/Debian:  sudo apt update &amp;&amp; sudo apt install -y redis-server
#    - Windows:        install WSL2 (Ubuntu), then run 'sudo apt install -y redis-server' and run this lab inside WSL

# 2) From the workspace root, install dependencies (or run 'npm install' if package.json is already present):
npm init -y &amp;&amp; npm i yjs@13.6.32 y-protocols@1.0.7 ws@8.21.2 socket.io@4.8.3 socket.io-client@4.8.3 ioredis@5.11.1

# 3) Verify Node, Redis, and the starter files:
node -v
redis-server --version
ls -la chay/io-lab-8/khoi-dau cong-cu/redis-tam.mjs

# Workspace layout (run all commands from workspace root):
# ./
# ├── cong-cu/redis-tam.mjs        (helper that spawns &amp; stops temporary local Redis on port 19185)
# └── chay/io-lab-8/khoi-dau/
#     ├── do-crdt-vs-event.mjs     (Task 2 starter with 3 TODOs — ports 19187-19188, EDIT IN TASK 2)
#     ├── collab-gateway.mjs       (broken Sprint 8 gateway — EDIT IN TASKS 3-6)
#     └── kiem-thu.mjs             (diagnostic &amp; acceptance harness — ports 19181-19186, do not edit)</code></pre>

<p><strong>Step 2 — Locate the module entry points before running Task 1 diagnosis:</strong> Open <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> in your editor and note which exported functions map to each task — do <em>not</em> edit anything yet so Task 1 lets you diagnose the bugs from live failure output:</p>
<pre><code class="language-javascript">// File to inspect &amp; edit in Tasks 3-6: chay/io-lab-8/khoi-dau/collab-gateway.mjs
// Shared binary frame constants (already implemented):
//   MSG_SYNC_STEP1 = 0, MSG_SYNC_STEP2 = 1, MSG_UPDATE = 2,
//   MSG_AWARENESS  = 3, MSG_AUTH       = 4, MSG_SYNC_STATUS = 5
//   encodeFrame(type, payload) / decodeFrame(raw)
//
// Exported functions by task:
//   Task 3 -&gt; attachMultiWsGateways(httpServer, options)
//   Task 4 -&gt; createYjsCollabRoom(docName, initialDoc)
//   Task 5 -&gt; createNotePersistenceManager({ docName, doc, store, debounceMs, maxDebounceMs })  // 5.1 &amp; 5.2
//          -&gt; attachRedisCollabBridge({ workerId, docName, doc, pubClient, subClient, onRemoteUpdate, prefix })  // 5.3
//   Task 6 -&gt; verifyCollabToken(token, { secret, expectedNoteId, nowSec })
//          -&gt; createCollabAuthService({ secret, resolveNoteAccess, ttlMs, closeConnections })</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all 4 Sprint 8 incident groups before writing a single fix</h4>
<p><strong>Why this step matters:</strong> On a real production team (and during OJT), you never edit code blindly — you reproduce every symptom first and tie each failure line to the underlying protocol rule from <a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">Lessons 8.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a>.</p>
<p><strong>What to do:</strong> Run the diagnostic harness against the untouched starter file and map each <code>FAIL</code> line (<code>3a–3c</code>, <code>4a–4c</code>, <code>5a–5d</code>, <code>6a–6c</code>) to the exact broken lines in <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code>.</p>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (untouched starter):</strong></p>
<div class="out">=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 8 (CHUONG 8) ===

--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): FAIL ---
  [3a] Socket.IO transport=polling ack=true | /notes-collaboration -&gt; HTTP_400 | /device-ws -&gt; device-ws | ok=false
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; HTTP_400 (expected: work-docs) | ok=false
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_400 (expected: HTTP_404) | ok=false

--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): FAIL ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=4114B (&lt;100B) | ok=false
  [4b] Update relay: binhReceivedEdit=false | anReceivedSyncStatusAck=false | ok=false
  [4c] Awareness isolation: binhSawCursor=false | yDocUnpolluted=false | clearedOnClose=true | ok=false

--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): FAIL ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=10 (expected: 2..3, khong phai 10) | ok=false
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=false | htmlAndTextSnapshotOk=false | ok=false
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=false | closeBeforeShutdown=false | ok=false
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA " | Binh@wB="+ Binh@wB" | converged=false | noEchoLoop=false | ok=false

--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): FAIL ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=false | expiredBlocked=true | stranger403=true | ok=false
  [6b] Read vs Write: viewerMode=read-write | viewerEditRejected=false | serverDocHasViewerChar=true | ok=false
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=null,Binh=null,expected=4205) | leakedAfterRevoke=3 | reconnect403=true | ok=false

=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p><strong>Look closely at <code>[3a]</code> and <code>[3c]</code>:</strong> Why does <code>/device-ws</code> currently report <code>device-ws</code> and <code>status=101</code> while both <code>/notes-collaboration</code> and <code>/khong-ai-nhan</code> return <code>HTTP_400</code> and Socket.IO stays on <code>polling</code>? Record your root-cause hypothesis for every single line from <code>[3a]</code> through <code>[6c]</code> before making edits — you can check your diagnosis against the reference answer table inside <em>Reference solution</em> once you finish.</p>
<p><strong>Done when:</strong> You see <code>0/4 nhiem vu PASS</code> and can point to the exact bug behind every single failed check from <code>3a</code> through <code>6c</code>.</p>

<h4>Task 2 — Measure Event-based Socket.IO vs. Yjs CRDT, tombstones, JSON trap &amp; wire overhead</h4>
<p><strong>Why this step matters:</strong> Before choosing a separate protocol stack over Socket.IO, engineers measure the failure mode and trade-offs firsthand (<a href="/courses/socket-io/learn?lessonSlug=io-8-2-crdt">Lesson 8.2</a> &amp; <a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">Lesson 8.3</a>).</p>
<p><strong>What to do:</strong> First run the untouched starter <code>chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> to see what is missing, then complete the three marked <code>TODO</code>s (<code>2a</code>, <code>2b</code>, <code>2c</code>):</p>
<ol>
<li><code>TODO (Task 2a)</code> in <code>runYjsCommuteCase</code>: apply <code>updateAn</code> and <code>updateBinh</code> into <code>docServer</code> in the order specified by <code>applyOrder</code> (<code>'An-first'</code> vs. <code>'Binh-first'</code>), cross-apply <code>updateBinh</code> into <code>docAn</code> and <code>updateAn</code> into <code>docBinh</code>, then apply <code>Y.encodeStateAsUpdate(docServer)</code> twice to <code>docAn</code> to prove idempotence.</li>
<li><code>TODO (Task 2b)</code> in <code>runCostAndTrapExperiment</code>: create <code>docDelGcOn</code> (<code>{ gc: true }</code>, <code>clientID = 12</code>) and <code>docDelGcOff</code> (<code>{ gc: false }</code>, <code>clientID = 13</code>), apply <code>Y.encodeStateAsUpdate(docScatter)</code>, delete <code>CHARS - 204</code> characters from index <code>0</code>, and measure <code>Y.encodeStateAsUpdate(...).byteLength</code> for both. Then build a naive "compacted" <code>freshDoc</code> (<code>clientID = 20</code>) from the plain text, insert <code>'Z'</code> at index <code>0</code> on <code>docDelGcOn</code>, capture that late delta, apply it to <code>freshDoc</code>, and verify whether <code>freshDoc</code> starts with <code>'Z'</code>.</li>
<li><code>TODO (Task 2c)</code> in <code>runCostAndTrapExperiment</code>: restore <code>okDoc</code> correctly using <code>Y.applyUpdate(okDoc, Buffer.from(rawState))</code>.</li>
</ol>
<pre><code class="language-bash"># 1) Run the untouched starter first to observe missing measurements:
node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs

# 2) After completing TODOs 2a, 2b, 2c, compare byte-for-byte with the target file (macOS / Linux / WSL):
node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs 2&gt;/dev/null | diff -u - chay/io-lab-8/giai/task2-do-crdt-vs-event.txt; echo $?

# 3) On Windows CMD (without diff or 2&gt;/dev/null — or run command #2 inside WSL):
#    node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs &gt; task2-out.txt 2&gt;nul
#    fc task2-out.txt chay&#92;io-lab-8&#92;giai&#92;task2-do-crdt-vs-event.txt</code></pre>
<p><strong>Baseline output from untouched starter (before your edits — NOT the target to match; notice <code>converged=false</code>, <code>0B</code>, and empty <code>binaryRestored=""</code>):</strong></p>
<div class="out">=== [Task 2] DO THUC NGHIEM: EVENT-BASED VS YJS CRDT ===
[A] Event-based (Socket.IO, 1 phim/ben): An="Hello world?!" | Binh="Hello world!?" | converged=false
[A] Event-based (20 phim/ben tai pos=3): lenAn=47 lenBinh=47 | diffPositions=40 | converged=false
[B] Y.Doc (An=7,Binh=9, An-first):   text="Hello world" | converged=false | deltaAn=10B
[B] Y.Doc (An=7,Binh=9, Binh-first): text="Hello world" | converged=false | matchOrder=true
[B] Y.Doc (An=9,Binh=7, An-first):   text="Hello world" | converged=false
[B] Y.Doc (An=9,Binh=7, Binh-first): text="Hello world" | converged=false | matchOrder=true
[C] CRDT size (2048 chars): paste=2065B | scatter=17451B | afterDel90%(gc=true)=0B | afterDel90%(gc=false)=0B
[C] Fresh-doc trap: freshBytes=0B | oldClientLateEditMerged=true
[C] JSON trap: rawUint8=39B | jsonString=312B | jsonRestoreErr="contentRefs[(info &amp; binary.BITS5)] is not a function" | binaryRestored=""
[C] Awareness: payload=64B | yDocUnchanged=true
[D] Wire size (1 keystroke, delta=17B): rawWsFrame=18B (1 frame) | socketIo=65B (2 frames) | extraOverhead=+47B
=== [Task 2] HOAN TAT ===</div>
<p><strong>Target expected output (contents of <code>chay/io-lab-8/giai/task2-do-crdt-vs-event.txt</code> — your completed script must match THIS block byte-for-byte):</strong></p>
<div class="out">=== [Task 2] DO THUC NGHIEM: EVENT-BASED VS YJS CRDT ===
[A] Event-based (Socket.IO, 1 phim/ben): An="Hello world?!" | Binh="Hello world!?" | converged=false
[A] Event-based (20 phim/ben tai pos=3): lenAn=47 lenBinh=47 | diffPositions=40 | converged=false
[B] Y.Doc (An=7,Binh=9, An-first):   text="Hello world!?" | converged=true | deltaAn=10B
[B] Y.Doc (An=7,Binh=9, Binh-first): text="Hello world!?" | converged=true | matchOrder=true
[B] Y.Doc (An=9,Binh=7, An-first):   text="Hello world?!" | converged=true
[B] Y.Doc (An=9,Binh=7, Binh-first): text="Hello world?!" | converged=true | matchOrder=true
[C] CRDT size (2048 chars): paste=2065B | scatter=17451B | afterDel90%(gc=true)=16147B | afterDel90%(gc=false)=17991B
[C] Fresh-doc trap: freshBytes=221B | oldClientLateEditMerged=false
[C] JSON trap: rawUint8=39B | jsonString=312B | jsonRestoreErr="contentRefs[(info &amp; binary.BITS5)] is not a function" | binaryRestored="Bien ban phong lab A102"
[C] Awareness: payload=64B | yDocUnchanged=true
[D] Wire size (1 keystroke, delta=17B): rawWsFrame=18B (1 frame) | socketIo=65B (2 frames) | extraOverhead=+47B
=== [Task 2] HOAN TAT ===</div>
<p><strong>What the numbers prove:</strong> One concurrent keystroke per user already splits Socket.IO events (<code>"Hello world?!"</code> vs. <code>"Hello world!?"</code>), and 20 edits diverge at 40/47 positions. With Yjs, both arrival orders always converge (lower <code>clientID</code> wins ties at the same left origin). Yet CRDT is not free: 2,048 scattered characters grow to <code>17451B</code>, deleting 90% still leaves <code>16147B</code> of tombstones (even with <code>gc=true</code>), rebuilding a fresh doc from plain text silently drops offline edits from old clients (<code>oldClientLateEditMerged=false</code>), <code>JSON.stringify(Uint8Array)</code> inflates <code>39B</code> to <code>312B</code> and crashes on restore, and wrapping one 17 B delta in Socket.IO costs <code>65B</code> across 2 frames instead of <code>18B</code> in 1 raw WS frame.</p>
<p><strong>Done when:</strong> Comparing your Task 2 output against <code>chay/io-lab-8/giai/task2-do-crdt-vs-event.txt</code> prints no diff and exits <code>0</code> with <code>diff -u</code> on macOS/Linux/WSL (or reports no differences with <code>fc</code> on Windows), matching the target block above (<code>converged=true</code> on all 4 Yjs rows, <code>afterDel90%(gc=true)=16147B</code>, <code>oldClientLateEditMerged=false</code>, <code>binaryRestored="Bien ban phong lab A102"</code>).</p>

<h4>Task 3 — Fix multi-WS routing on one HTTP server (Lesson 8.1)</h4>
<p><strong>Why this step matters:</strong> Production Node.js apps like cuongthai.com expose a single port behind Nginx and multiplex Socket.IO, Yjs collaboration, and raw device WebSockets via Node's <code>httpServer.on('upgrade')</code> (<a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">Lesson 8.1</a>).</p>
<p><strong>What to do:</strong> Inspect <code>attachMultiWsGateways</code> in <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code>, diagnose why the three checks below fail, and fix the multi-WS routing until all three lines flip from <code>FAIL</code> to <code>PASS</code>:</p>
<ol>
<li><strong>Make <code>[3a]</code> pass:</strong> Currently Socket.IO stays stuck on <code>transport=polling</code> and <code>/notes-collaboration</code> fails with <code>HTTP_400</code>. Fix the shared HTTP server setup so Socket.IO upgrades to <code>websocket</code> (with <code>ack=true</code>), and both <code>/notes-collaboration</code> and <code>/device-ws</code> connect cleanly.</li>
<li><strong>Make <code>[3b]</code> pass:</strong> Currently <code>/notes-collaboration/work-docs</code> fails with <code>HTTP_400</code> (or gets routed to the wrong service once <code>[3a]</code> is fixed). Ensure it reaches <code>work-docs</code> while <code>/notes-collaboration</code> stays on <code>notes-collaboration</code>.</li>
<li><strong>Make <code>[3c]</code> pass:</strong> Run <code>authenticateDevice(req)</code> on <code>/device-ws</code> upgrades (returning <code>HTTP 401</code> if unauthorized). Notice what happens when device auth takes <code>1,150 ms</code> (&gt; 1,000 ms): keep it succeeding with <code>status=101</code>, and ensure unrecognized paths like <code>/khong-ai-nhan</code> return <code>HTTP_404</code> cleanly without leaking sockets.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): PASS ---
  [3a] Socket.IO transport=websocket ack=true | /notes-collaboration -&gt; notes-collaboration | /device-ws -&gt; device-ws | ok=true
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; work-docs (expected: work-docs) | ok=true
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_404 (expected: HTTP_404) | ok=true</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 3</code> exits <code>0</code> with <code>PASS</code> on <code>[3a]</code>, <code>[3b]</code>, and <code>[3c]</code> (Socket.IO upgrades to <code>websocket</code>, <code>/work-docs</code> hits <code>work-docs</code>, 1,150 ms device auth succeeds with <code>101</code>, and <code>/khong-ai-nhan</code> returns <code>HTTP_404</code>).</p>

<h4>Task 4 — Implement the Yjs binary sync protocol &amp; ephemeral Awareness (Lesson 8.3)</h4>
<p><strong>Why this step matters:</strong> Understanding the four binary message types (<code>SyncStep1</code>, <code>SyncStep2</code>, <code>Update</code>, <code>Awareness</code>) lets you debug bandwidth spikes, reconnect storms, and cursor bloat in any Yjs/Hocuspocus server (<a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">Lesson 8.3</a>).</p>
<p><strong>What to do:</strong> Inspect <code>createYjsCollabRoom</code> in <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> and fix the three failing behaviors until <code>[4a]</code>, <code>[4b]</code>, and <code>[4c]</code> all pass:</p>
<ol>
<li><strong>Make <code>[4a]</code> pass:</strong> Currently a reconnecting client with cached state receives <code>cachedReconnect=4114B</code> (the entire document) instead of a tiny diff. Fix <code>MSG_SYNC_STEP1</code> handling so a fresh client still receives the full state (<code>&gt;4000B</code>), a cached reconnect receives only missing bytes (<code>&lt;100B</code>), and the server also exchanges its own state vector back to the client.</li>
<li><strong>Make <code>[4b]</code> pass:</strong> Currently <code>binhReceivedEdit=false</code> and <code>anReceivedSyncStatusAck=false</code>. Fix <code>MSG_UPDATE</code> / <code>MSG_SYNC_STEP2</code> handling so incoming updates respect the optional <code>beforeUpdate(ws)</code> hook (rejecting unauthorized edits with <code>MSG_SYNC_STATUS</code> <code>[0]</code> without mutating <code>doc</code>, or closing with code <code>4403</code> if <code>err.code === 'ACCESS_REVOKED'</code>), acknowledge accepted updates with <code>MSG_SYNC_STATUS</code> <code>[1]</code>, and broadcast deltas to other peers in the room.</li>
<li><strong>Make <code>[4c]</code> pass:</strong> Currently <code>binhSawCursor=false</code> and <code>yDocUnpolluted=false</code>. Keep temporary cursor/presence updates (<code>MSG_AWARENESS</code>) completely outside <code>Y.Doc</code>, relay them to other peers, and clear a client's cursor state from the room when its socket closes (<code>clearedOnClose=true</code>).</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): PASS ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=3B (&lt;100B) | ok=true
  [4b] Update relay: binhReceivedEdit=true | anReceivedSyncStatusAck=true | ok=true
  [4c] Awareness isolation: binhSawCursor=true | yDocUnpolluted=true | clearedOnClose=true | ok=true</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 4</code> exits <code>0</code> with <code>cachedReconnect=3B</code> (a 1,370&times; bandwidth drop vs. full dump!), <code>binhReceivedEdit=true</code>, <code>yDocUnpolluted=true</code>, and <code>clearedOnClose=true</code>.</p>

<h4>Task 5 — Build debounced binary persistence, search snapshot, graceful shutdown &amp; 2-worker Redis sync (Lesson 8.4)</h4>
<p><strong>Why this step matters:</strong> <code>Y.Doc</code> lives in RAM. Saving every keystroke kills PostgreSQL, saving JSON corrupts binary state, forgetting <code>closeConnections()</code> hangs every deploy for 8 seconds (like cuongthai.com before commit <code>ce69e2c7f</code>), and running 2 workers without Redis Pub/Sub splits users into isolated silos (<a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">Lesson 8.4</a>).</p>
<p><strong>What to do (split into 3 incremental milestones — run each sub-test right after finishing it):</strong> Inspect <code>createNotePersistenceManager</code> and <code>attachRedisCollabBridge</code> in <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> and turn <code>[5a]–[5d]</code> green step by step:</p>
<ol>
<li><strong>Milestone 5.1 — Debounced binary persistence &amp; search snapshots (make <code>[5a]</code> &amp; <code>[5b]</code> pass):</strong> Currently typing 10 keys over <code>500 ms</code> triggers <code>dbWrites=10</code>, and the saved payload fails both <code>binaryRestoreOk=false</code> and <code>htmlAndTextSnapshotOk=false</code>. In <code>createNotePersistenceManager</code>, batch rapid local edits using both <code>debounceMs</code> and <code>maxDebounceMs</code> onto a non-blocking sequential save queue (<code>2..3</code> writes instead of <code>10</code>), store raw binary Yjs state that restores cleanly into a fresh <code>Y.Doc</code>, and save both plain <code>contentText</code> and escaped <code>htmlSnapshot</code> (<code>&lt;p&gt;...&lt;/p&gt;</code>). Verify immediately with <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1</code> until <code>[5a]</code> and <code>[5b]</code> turn <code>PASS</code>.</li>
<li><strong>Milestone 5.2 — Save on disconnect &amp; graceful shutdown (make <code>[5c]</code> pass):</strong> Currently <code>saveOnDisconnect=false</code> and <code>closeBeforeShutdown=false</code>. Complete <code>flushNow(reason)</code> and <code>shutdown(closeConnectionsFn)</code> so edits made right before the last user leaves are persisted immediately, and server shutdown closes active collaboration sockets <em>before</em> flushing pending edits and detaching listeners. Verify with <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2</code> until <code>[5a]</code>, <code>[5b]</code>, and <code>[5c]</code> all pass.</li>
<li><strong>Milestone 5.3 — Two-worker Redis Pub/Sub bridge (make <code>[5d]</code> pass):</strong> Currently Worker A (<code>19183</code>) and Worker B (<code>19184</code>) remain isolated (<code>converged=false</code>, <code>noEchoLoop=false</code>). Complete <code>attachRedisCollabBridge</code> so local updates fan out across Redis Pub/Sub (temporary Redis on port <code>19185</code>) as raw binary without causing an echo loop, and clean up listeners/subscriptions in <code>close()</code>. Keep in mind that Redis Pub/Sub is <strong>at-most-once</strong>: it delivers live fanout between connected workers, while durability and post-outage catch-up still rely on DB persistence and Yjs <code>SyncStep1</code>/<code>SyncStep2</code> re-sync. Verify with <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3</code>, then run <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5</code> to verify all four checks <code>[5a]–[5d]</code> together.</li>
</ol>
<pre><code class="language-bash"># Run step-by-step as you finish each milestone:
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1   # turns [5a] and [5b] green (no Redis needed yet)
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2   # turns [5c] green while keeping [5a]-[5b] green
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3   # turns [5d] green (spawns temporary Redis on 19185)
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5     # full Task 5 check ([5a]-[5d] together)</code></pre>
<p><strong>Expected output (<code>kiem-thu.mjs 5</code>):</strong></p>
<div class="out">--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): PASS ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=2 (expected: 2..3, khong phai 10) | ok=true
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=true | htmlAndTextSnapshotOk=true | ok=true
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=true | closeBeforeShutdown=true | ok=true
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA + Binh@wB" | Binh@wB="An@wA + Binh@wB" | converged=true | noEchoLoop=true | ok=true</div>
<p><strong>Note on machine variance:</strong> Depending on timer scheduling on your laptop, <code>dbWrites</code> in <code>[5a]</code> may be <code>2</code> or <code>3</code> — both pass (the test checks <code>2..3</code>, never <code>10</code>).</p>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 5</code> exits <code>0</code> with <code>PASS</code> on <code>[5a]–[5d]</code> (with <code>dbWrites</code> in <code>[5a]</code> equal to <code>2</code> or <code>3</code>, never <code>10</code>), including real 2-worker convergence across temporary Redis on port <code>19185</code> with <code>noEchoLoop=true</code>.</p>

<h4>Task 6 — Enforce two-stage per-document auth, read-only blocking, TTL cache &amp; instant revoke (Lesson 8.5)</h4>
<p><strong>Why this step matters:</strong> Unlike Socket.IO's single connection-level JWT, a collaborative document server must authorize <em>every document</em> and distinguish <code>viewer</code> vs. <code>editor</code> in real time without melting the database (<a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">Lesson 8.5</a>).</p>
<p><strong>What to do:</strong> Inspect <code>verifyCollabToken</code> and <code>createCollabAuthService</code> in <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code>, fix all three failing security checks, then run Task 6 and the full acceptance suite:</p>
<ol>
<li><strong>Make <code>[6a]</code> pass:</strong> Currently <code>wrongNoteBlocked=false</code> — a valid token issued for <code>note:1</code> can open <code>note:2</code>. Harden token verification (constant-time signature check, token kind, expiry, and binding the token strictly to <code>expectedNoteId</code> with error <code>'TOKEN_NOTE_MISMATCH'</code>) while rejecting expired tokens and unauthorized users with <code>HTTP 403</code>.</li>
<li><strong>Make <code>[6b]</code> pass:</strong> Currently <code>viewerMode=read-write</code>, <code>viewerEditRejected=false</code>, and <code>serverDocHasViewerChar=true</code>. Ensure a read-only user connects in <code>readonly</code> mode and their edit attempts are rejected on the server without modifying <code>Y.Doc</code>.</li>
<li><strong>Make <code>[6c]</code> pass:</strong> Currently <code>closeCodes(An=null,Binh=null,expected=4205)</code> and <code>leakedAfterRevoke=3</code>. Keep live permission checks served from the TTL cache (<code>dbHitsFor5Edits=0</code>), and make revocation kick open connections immediately with close code <code>4205</code> so zero characters leak after revocation (<code>leakedAfterRevoke=0</code>) and reconnecting returns <code>HTTP 403</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-8/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 6):</strong></p>
<div class="out">--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): PASS ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=true | expiredBlocked=true | stranger403=true | ok=true
  [6b] Read vs Write: viewerMode=readonly | viewerEditRejected=true | serverDocHasViewerChar=false | ok=true
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=4205,Binh=4205,expected=4205) | leakedAfterRevoke=0 | reconnect403=true | ok=true</div>
<p><strong>Expected output (full acceptance suite — <code>all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 8 (Tasks 3-6) ===

--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): PASS ---
  [3a] Socket.IO transport=websocket ack=true | /notes-collaboration -&gt; notes-collaboration | /device-ws -&gt; device-ws | ok=true
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; work-docs (expected: work-docs) | ok=true
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_404 (expected: HTTP_404) | ok=true

--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): PASS ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=3B (&lt;100B) | ok=true
  [4b] Update relay: binhReceivedEdit=true | anReceivedSyncStatusAck=true | ok=true
  [4c] Awareness isolation: binhSawCursor=true | yDocUnpolluted=true | clearedOnClose=true | ok=true

--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): PASS ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=2 (expected: 2..3, khong phai 10) | ok=true
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=true | htmlAndTextSnapshotOk=true | ok=true
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=true | closeBeforeShutdown=true | ok=true
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA + Binh@wB" | Binh@wB="An@wA + Binh@wB" | converged=true | noEchoLoop=true | ok=true

--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): PASS ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=true | expiredBlocked=true | stranger403=true | ok=true
  [6b] Read vs Write: viewerMode=readonly | viewerEditRejected=true | serverDocHasViewerChar=false | ok=true
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=4205,Binh=4205,expected=4205) | leakedAfterRevoke=0 | reconnect403=true | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing <code>{ server, path }</code> to <code>new WebSocketServer</code> alongside Socket.IO.</strong> Symptom: <code>/device-ws</code> works, but Socket.IO silently degrades to HTTP long-polling forever and <code>/notes-collaboration</code> fails with <code>HTTP 400</code>. Cause: <code>ws</code> attaches its own <code>'upgrade'</code> listener that writes <code>400 Bad Request</code> to every URL that does not match its <code>path</code>, destroying the socket before engine.io or Hocuspocus can upgrade it. Fix: create every secondary WebSocket server with <code>{ noServer: true }</code> and dispatch via exact pathname inside a single <code>httpServer.on('upgrade')</code> handler.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting engine.io's hidden 1,000 ms <code>destroyUpgrade</code> timeout.</strong> Symptom: slow async auth on <code>/device-ws</code> (e.g., 1.15 s during a Prisma pool spike) dies with <code>socket hang up</code> at ~1,005 ms even though your device gateway configured an 8-second timeout. Cause: Socket.IO's underlying <code>engine.io</code> defaults to <code>destroyUpgrade: true, destroyUpgradeTimeout: 1000</code> and destroys any unhandled upgrade socket after 1 s. Fix: pass <code>destroyUpgrade: false</code> to Socket.IO <em>and</em> explicitly send <code>HTTP 404</code> + <code>socket.destroy()</code> for unrecognized paths so stray upgrades do not leak.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Infinite Redis Pub/Sub echo storm AND assuming Pub/Sub never drops messages.</strong> Symptom 1 (echo storm): typing one character on Worker A causes both workers to publish back and forth endlessly, spiking CPU and Redis traffic because applying a remote update triggers <code>doc.on('update')</code> on Worker B. Fix: tag remote applies with <code>Y.applyUpdate(doc, bytes, 'redis')</code>, skip <code>origin === 'redis'</code> before publishing, and drop messages whose <code>senderId === workerId</code>. Symptom 2 (silent divergence during Redis blips): Redis Pub/Sub is strictly <strong>at-most-once</strong> (fire-and-forget) — it keeps no backlog. If Worker B's <code>subClient</code> momentarily disconnects from Redis, every update published by Worker A during the gap is permanently missed by Worker B; the documents only converge again once clients reconnect with <code>SyncStep1</code>/<code>SyncStep2</code> (or the worker reloads persisted state from the DB).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Missing per-path <code>location</code> blocks or <code>Upgrade</code> / <code>Connection</code> headers in Nginx (Lesson 8.1).</strong> Symptom: your Node.js gateway passes Task 3 cleanly on localhost, yet behind Nginx <code>/notes-collaboration</code> and <code>/device-ws</code> fail with <code>HTTP 400</code> while Socket.IO gets stuck on HTTP <code>polling</code> forever. Cause: <code>Upgrade</code> and <code>Connection</code> are HTTP/1.1 hop-by-hop headers that Nginx strips by default unless explicitly forwarded. Fix: just like <code>nginx/nginx.conf</code> in Lesson 8.1, configure a dedicated <code>location</code> block for each WebSocket path (<code>/socket.io/</code>, <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, <code>/device-ws</code>) with <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Upgrade $http_upgrade;</code>, and <code>proxy_set_header Connection "upgrade";</code> (see <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 WebSocket proxy</a>).</p></div>

<ul>
<li><strong>Saving <code>JSON.stringify(Y.encodeStateAsUpdate(doc))</code> into SQL:</strong> Symptom: database size balloons ~8&times; (<code>39B</code> &rarr; <code>312B</code>) and <code>Y.applyUpdate</code> throws an error on reload. Fix: always persist raw binary <code>Buffer.from(Y.encodeStateAsUpdate(doc))</code> into a <code>BYTEA</code>/<code>Bytes</code> column and keep <code>htmlSnapshot</code>/<code>contentText</code> in separate columns for search.</li>
<li><strong>Revoking a user in the DB without kicking their open WebSocket:</strong> Symptom: the ex-editor keeps inserting text for several seconds (or forever if cache TTL is missing). Fix: revocation MUST do both steps — delete the permission cache entry AND call <code>closeConnections('note:' + noteId, 4205, 'Reset Connection')</code> (remembering that in a multi-worker cluster, other workers also rely on the short 5 s live TTL check or a Redis revoke broadcast).</li>
</ul>

<h3>💡 Hints</h3>
<p>Try fixing each task on your own first. Open Hint 1 only when stuck, then Hint 2, then Hint 3.</p>

<details><summary>Hint 1 — Guiding questions for Tasks 2–6</summary>
<ul>
<li><strong>Task 2:</strong> Which mathematical properties of CRDT updates guarantee the same text whether two updates arrive in opposite orders or are delivered twice? And why does rebuilding a brand-new <code>Y.Doc</code> from plain text break offline edits coming from older clients?</li>
<li><strong>Task 3:</strong> When a WebSocket server attaches directly to an HTTP server instead of sharing one upgrade dispatcher, what happens to upgrade requests headed for sibling paths? Why can a prefix check misroute nested URLs, and which hidden 1-second timeout inside Socket.IO's engine layer might sever a slow sibling handshake?</li>
<li><strong>Task 4:</strong> What is the second parameter of <code>encodeStateAsUpdate</code> for? Why should temporary cursor updates live outside <code>Y.Doc</code>, and what must happen to a client's cursor state when its WebSocket closes?</li>
<li><strong>Task 5:</strong> How can two timers cooperate so bursts of keystrokes batch into one DB write while nonstop typing still persists periodically? Why does JSON-encoding a <code>Uint8Array</code> corrupt binary Yjs state? And when two workers share a Redis Pub/Sub channel, how do you stop a remote update from bouncing back to its sender?</li>
<li><strong>Task 6:</strong> Which claim inside a signed collaboration token ties it to one specific document rather than any document? After deleting a user's permission row in the database, what two in-memory server states still allow their open tab to keep editing?</li>
</ul>
</details>

<details><summary>Hint 2 — Exact API signatures, options, and edge cases to watch</summary>
<ul>
<li><strong>Task 3 (<code>attachMultiWsGateways</code>):</strong> Use <code>new WebSocketServer({ noServer: true })</code> for all three non-Socket.IO gateways, match exact <code>pathname === ...</code> in one <code>httpServer.on('upgrade')</code> listener, and pass <code>destroyUpgrade: false</code> to <code>SocketIOServer</code>. After <code>await authenticateDevice(req)</code>, check <code>if (socket.destroyed) return;</code> before calling <code>deviceWss.handleUpgrade</code>. For unknown paths, write <code>'HTTP/1.1 404 Not Found&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n'</code> and call <code>socket.destroy()</code>.</li>
<li><strong>Task 4 (<code>createYjsCollabRoom</code>):</strong> In <code>MSG_SYNC_STEP1</code>, call <code>Y.encodeStateAsUpdate(doc, frame.payload)</code> to compute only the missing diff, then reply with <code>MSG_SYNC_STEP1</code> carrying <code>Y.encodeStateVector(doc)</code>. For Awareness, track which awareness IDs a socket controls by diffing <code>awareness.getStates().keys()</code> before and after <code>awarenessProtocol.applyAwarenessUpdate(awareness, frame.payload, ws)</code>; on <code>ws.on('close')</code>, call <code>awarenessProtocol.removeAwarenessStates(awareness, [...ids], ws)</code> and broadcast <code>awarenessProtocol.encodeAwarenessUpdate(awareness, [...ids])</code>.</li>
<li><strong>Task 5 (<code>createNotePersistenceManager</code> &amp; <code>attachRedisCollabBridge</code>):</strong> Use two timers (<code>debounceTimer</code> resets on each keystroke; <code>maxTimer</code> does not reset until flush) feeding a promise chain <code>saveQueue</code>, and store <code>Buffer.from(Y.encodeStateAsUpdate(doc))</code>. With <code>ioredis</code>, listen to <code>subClient.on('messageBuffer', (chBuf, msgBuf) =&gt; ...)</code> so Node delivers raw binary <code>Buffer</code> payloads without UTF-8 corruption (calling <code>'message'</code> string event corrupts Yjs binary bytes!), tag remote applies with origin <code>'redis'</code>, and prefix each published payload with <code>workerId</code> to drop self-echoes.</li>
<li><strong>Task 6 (<code>verifyCollabToken</code> &amp; <code>createCollabAuthService</code>):</strong> Check <code>payload.kind === 'note-collaboration'</code> and <code>payload.noteId !== expectedNoteId</code> (throw <code>'TOKEN_NOTE_MISMATCH'</code>) with <code>crypto.timingSafeEqual</code>. Set <code>readOnly: !access.canEdit</code> in <code>authenticateConnection</code>; when <code>checkCanEditLive</code> sees <code>!access.canRead</code>, attach <code>err.code = 'ACCESS_REVOKED'</code> before throwing so Task 4's <code>MSG_UPDATE</code> handler closes the socket with code <code>4403</code> instead of sending <code>SyncStatus=0</code>. In <code>revokePermission</code>, run both <code>permCache.delete(&#96;&#36;{noteId}:&#36;{userId}&#96;)</code> and <code>closeConnections(&#96;note:&#36;{noteId}&#96;, 4205, 'Reset Connection')</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Key code patterns (almost the full fix)</summary>
<pre><code class="language-javascript">// Pattern for Task 4a (delta SyncStep2):
const missingDiff = Y.encodeStateAsUpdate(doc, frame.payload);
ws.send(encodeFrame(MSG_SYNC_STEP2, missingDiff));
ws.send(encodeFrame(MSG_SYNC_STEP1, Y.encodeStateVector(doc)));

// Pattern for Task 5a/5b (debounce + maxDebounce + async queue):
const onUpdate = (_u, origin) =&gt; {
  if (origin === 'load-from-db' || origin === 'redis') return;
  dirty = true;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() =&gt; void enqueuePersist('debounce'), debounceMs);
  if (!maxTimer) maxTimer = setTimeout(() =&gt; void enqueuePersist('maxDebounce'), maxDebounceMs);
};

// Pattern for Task 5d (binary Redis envelope without echo):
const envelope = Buffer.concat([Buffer.from([workerIdBuf.byteLength]), workerIdBuf, Buffer.from(update)]);
void pubClient.publish(channel, envelope);
// In subClient.on('messageBuffer', (chBuf, msgBuf) =&gt; ...):
const idLen = msgBuf[0];
const senderId = msgBuf.subarray(1, 1 + idLen).toString('utf8');
if (senderId === workerId) return;
const updateBytes = new Uint8Array(msgBuf.subarray(1 + idLen));
Y.applyUpdate(doc, updateBytes, 'redis');
onRemoteUpdate?.(updateBytes);</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Accurate root-cause diagnosis of all 4 Sprint 8 bug groups</td><td>1</td><td>Ran <code>kiem-thu.mjs diagnose</code> on untouched starter (<code>0/4 PASS</code>) and mapped <code>3a–6c</code> to Lessons 8.1–8.5.</td></tr>
<tr><td>Task 2 — Event-based vs. Yjs CRDT, tombstones, JSON trap &amp; wire measurement</td><td>1.5</td><td><code>node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> matches <code>giai/task2-do-crdt-vs-event.txt</code> line-for-line.</td></tr>
<tr><td>Task 3 — Multi-WS routing on 1 HTTP server (<code>noServer</code>, exact path, <code>destroyUpgrade: false</code>)</td><td>1.5</td><td><code>kiem-thu.mjs 3</code> exits <code>0</code> with <code>PASS</code> on <code>[3a]</code>, <code>[3b]</code>, and <code>[3c]</code>.</td></tr>
<tr><td>Task 4 — Yjs binary sync protocol (delta <code>SyncStep2</code>, <code>Update</code> relay, isolated <code>Awareness</code>)</td><td>2</td><td><code>kiem-thu.mjs 4</code> exits <code>0</code> with <code>cachedReconnect=3B</code>, <code>yDocUnpolluted=true</code>, <code>clearedOnClose=true</code>.</td></tr>
<tr><td>Task 5 — Persistence (debounce/maxDebounce, binary BYTEA + search snapshot, shutdown) &amp; Redis 2-worker sync</td><td>2</td><td><code>kiem-thu.mjs 5</code> exits <code>0</code> with <code>dbWrites=2..3</code>, <code>binaryRestoreOk=true</code>, <code>converged=true</code>, <code>noEchoLoop=true</code>.</td></tr>
<tr><td>Task 6 — Two-stage auth, note-bound token, read-only enforcement, TTL cache &amp; revoke (<code>4205</code>)</td><td>2</td><td><code>kiem-thu.mjs 6</code> and <code>kiem-thu.mjs all</code> exit <code>0</code> with <code>4/4 nhiem vu PASS</code> and <code>leakedAfterRevoke=0</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All scripts use ports <code>19181–19188</code> only and exit cleanly with zero stray processes.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete runnable files are saved in <code>chay/io-lab-8/giai/do-crdt-vs-event.mjs</code> and <code>chay/io-lab-8/giai/collab-gateway.mjs</code>. Review the Task 1 diagnosis table and key design decisions below to self-check your work.</p>

<p><strong>1. Task 1 reference answer — Symptom &rarr; Root cause &rarr; Foundation lesson (<code>3a–6c</code>):</strong></p>
<table>
<thead><tr><th>Check</th><th>Observed symptom (<code>diagnose</code>)</th><th>Root cause in starter</th><th>Foundation lesson</th></tr></thead>
<tbody>
<tr><td><code>[3a]</code></td><td>Socket.IO stuck on <code>polling</code>; <code>/notes-collaboration</code> returns <code>HTTP_400</code></td><td><code>deviceWss</code> created with <code>{ server: httpServer, path: '/device-ws' }</code> attaches a greedy <code>'upgrade'</code> listener that writes <code>400</code> to every non-matching path.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a></td></tr>
<tr><td><code>[3b]</code></td><td><code>/notes-collaboration/work-docs</code> fails with <code>HTTP_400</code> (or hits <code>notes-collaboration</code>)</td><td>Upgrade handler uses <code>pathname.startsWith('/notes-collaboration')</code> instead of exact match, and omits a branch for <code>/notes-collaboration/work-docs</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a></td></tr>
<tr><td><code>[3c]</code></td><td><code>/khong-ai-nhan</code> returns <code>HTTP_400</code> (and once <code>3a</code> is fixed, 1,150 ms device auth dies at 1,000 ms)</td><td><code>SocketIOServer</code> omits <code>destroyUpgrade: false</code> (engine.io kills unhandled upgrades after 1,000 ms) and the upgrade handler does not send <code>HTTP 404</code> for unknown paths.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a></td></tr>
<tr><td><code>[4a]</code></td><td><code>cachedReconnect=4114B</code> (full doc re-downloaded)</td><td><code>MSG_SYNC_STEP1</code> ignores <code>frame.payload</code> (client state vector) and calls <code>Y.encodeStateAsUpdate(doc)</code> without a diff vector, and never sends server's <code>MSG_SYNC_STEP1</code> back.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3</a></td></tr>
<tr><td><code>[4b]</code></td><td><code>binhReceivedEdit=false</code>, <code>anReceivedSyncStatusAck=false</code></td><td><code>MSG_UPDATE</code> skips <code>beforeUpdate</code>, never sends <code>MSG_SYNC_STATUS</code>, and never broadcasts the binary delta to other room peers.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3</a></td></tr>
<tr><td><code>[4c]</code></td><td><code>binhSawCursor=false</code>, <code>yDocUnpolluted=false</code></td><td><code>MSG_AWARENESS</code> writes into <code>doc.getMap('leaked_awareness')</code> inside <code>Y.Doc</code> instead of applying/broadcasting via <code>y-protocols/awareness</code> and removing states on close.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3</a></td></tr>
<tr><td><code>[5a]</code></td><td><code>dbWrites=10</code> for 10 keys over 500 ms</td><td><code>onUpdate</code> calls <code>store.save</code> immediately on every keystroke with no <code>debounceMs</code> / <code>maxDebounceMs</code> timers or sequential <code>saveQueue</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[5b]</code></td><td><code>binaryRestoreOk=false</code>, <code>htmlAndTextSnapshotOk=false</code></td><td>Starter persists <code>JSON.stringify(Y.encodeStateAsUpdate(doc))</code> instead of binary <code>Buffer.from(...)</code>, and passes <code>null</code> for <code>htmlSnapshot</code> / <code>contentText</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[5c]</code></td><td><code>saveOnDisconnect=false</code>, <code>closeBeforeShutdown=false</code></td><td><code>flushNow()</code> is empty and <code>shutdown()</code> neither calls <code>closeConnectionsFn()</code> first nor flushes pending dirty state.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[5d]</code></td><td><code>converged=false</code>, <code>noEchoLoop=false</code></td><td><code>attachRedisCollabBridge</code> neither publishes local updates with a <code>workerId</code> envelope nor subscribes via <code>messageBuffer</code> with origin <code>'redis'</code> guard.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[6a]</code></td><td><code>wrongNoteBlocked=false</code></td><td><code>verifyCollabToken</code> uses non-constant-time comparison and ignores <code>payload.kind</code> and <code>payload.noteId !== expectedNoteId</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a></td></tr>
<tr><td><code>[6b]</code></td><td><code>viewerMode=read-write</code>, <code>viewerEditRejected=false</code>, <code>serverDocHasViewerChar=true</code></td><td><code>authenticateConnection</code> hardcodes <code>readOnly: false</code> and <code>checkCanEditLive</code> ignores cached <code>canRead</code>/<code>canEdit</code> and always returns <code>true</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a></td></tr>
<tr><td><code>[6c]</code></td><td><code>closeCodes=null</code>, <code>leakedAfterRevoke=3</code></td><td><code>revokePermission</code> forgets both <code>permCache.delete(...)</code> and <code>closeConnections(..., 4205, 'Reset Connection')</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a></td></tr>
</tbody>
</table>

<p><strong>2. Task 2 completed snippets (<code>chay/io-lab-8/giai/do-crdt-vs-event.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 2a — Deterministic CRDT merge regardless of order + idempotence check
if (applyOrder === 'An-first') {
  Y.applyUpdate(docServer, updateAn);
  Y.applyUpdate(docServer, updateBinh);
} else {
  Y.applyUpdate(docServer, updateBinh);
  Y.applyUpdate(docServer, updateAn);
}
Y.applyUpdate(docAn, updateBinh);
Y.applyUpdate(docBinh, updateAn);
const fullState = Y.encodeStateAsUpdate(docServer);
Y.applyUpdate(docAn, fullState);
Y.applyUpdate(docAn, fullState);

// Task 2b &amp; 2c — Tombstones (gc on vs off), fresh-doc incompatibility, and binary Buffer restore
const docDelGcOn = new Y.Doc({ gc: true });
docDelGcOn.clientID = 12;
Y.applyUpdate(docDelGcOn, Y.encodeStateAsUpdate(docScatter));
docDelGcOn.getText('content').delete(0, CHARS - 204);
const delGcOnBytes = Y.encodeStateAsUpdate(docDelGcOn).byteLength;

const docDelGcOff = new Y.Doc({ gc: false });
docDelGcOff.clientID = 13;
Y.applyUpdate(docDelGcOff, Y.encodeStateAsUpdate(docScatter));
docDelGcOff.getText('content').delete(0, CHARS - 204);
const delGcOffBytes = Y.encodeStateAsUpdate(docDelGcOff).byteLength;

const freshDoc = new Y.Doc();
freshDoc.clientID = 20;
freshDoc.getText('content').insert(0, docDelGcOn.getText('content').toString());
const freshBytes = Y.encodeStateAsUpdate(freshDoc).byteLength;

let lateUpdateFromOldClient = null;
docDelGcOn.once('update', (u) =&gt; { lateUpdateFromOldClient = u; });
docDelGcOn.getText('content').insert(0, 'Z');
Y.applyUpdate(freshDoc, lateUpdateFromOldClient);
const lateMergedIntoFresh = freshDoc.getText('content').toString().startsWith('Z');

const okDoc = new Y.Doc();
Y.applyUpdate(okDoc, Buffer.from(rawState));
const binaryRestoredText = okDoc.getText('content').toString();</code></pre>

<p><strong>3. Full reference gateway for Tasks 3–6 (<code>chay/io-lab-8/giai/collab-gateway.mjs</code>):</strong></p>
<pre><code class="language-javascript">import crypto from 'node:crypto';
import { Server as SocketIOServer } from 'socket.io';
import { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';

export const MSG_SYNC_STEP1 = 0;
export const MSG_SYNC_STEP2 = 1;
export const MSG_UPDATE = 2;
export const MSG_AWARENESS = 3;
export const MSG_AUTH = 4;
export const MSG_SYNC_STATUS = 5;

export function encodeFrame(type, payload = new Uint8Array(0)) {
  const body = payload instanceof Uint8Array ? payload : Uint8Array.from(payload);
  const out = Buffer.allocUnsafe(1 + body.byteLength);
  out[0] = type;
  out.set(body, 1);
  return out;
}

export function decodeFrame(raw) {
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  if (buf.byteLength &lt; 1) throw new Error('Empty binary frame');
  return {
    type: buf[0],
    payload: new Uint8Array(buf.buffer, buf.byteOffset + 1, buf.byteLength - 1),
  };
}

// Task 3: 4 WebSocket endpoints sharing 1 HTTP server safely
export function attachMultiWsGateways(httpServer, options = {}) {
  const { authenticateDevice = async () =&gt; true } = options;

  const io = new SocketIOServer(httpServer, {
    path: '/socket.io/',
    destroyUpgrade: false,
  });
  io.on('connection', (socket) =&gt; {
    socket.on('ping:chat', (msg, ack) =&gt; ack?.({ ok: true, channel: 'socket.io', echo: msg }));
  });

  const notesWss = new WebSocketServer({ noServer: true });
  const workDocsWss = new WebSocketServer({ noServer: true });
  const deviceWss = new WebSocketServer({ noServer: true });

  for (const [wss, service] of [
    [notesWss, 'notes-collaboration'],
    [workDocsWss, 'work-docs'],
    [deviceWss, 'device-ws'],
  ]) {
    wss.on('connection', (ws) =&gt; {
      ws.send(JSON.stringify({ service, ready: true }));
      ws.on('message', (msg) =&gt; ws.send(JSON.stringify({ service, echo: msg.toString() })));
    });
  }

  httpServer.on('upgrade', async (req, socket, head) =&gt; {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (pathname === '/socket.io/' || pathname === '/socket.io') return;

    if (pathname === '/notes-collaboration') {
      notesWss.handleUpgrade(req, socket, head, (ws) =&gt; notesWss.emit('connection', ws, req));
      return;
    }
    if (pathname === '/notes-collaboration/work-docs') {
      workDocsWss.handleUpgrade(req, socket, head, (ws) =&gt; workDocsWss.emit('connection', ws, req));
      return;
    }
    if (pathname === '/device-ws') {
      try {
        const ok = await authenticateDevice(req);
        if (!ok) {
          if (!socket.destroyed) {
            socket.write('HTTP/1.1 401 Unauthorized&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
            socket.destroy();
          }
          return;
        }
        if (socket.destroyed) return;
        deviceWss.handleUpgrade(req, socket, head, (ws) =&gt; deviceWss.emit('connection', ws, req));
      } catch {
        if (!socket.destroyed) {
          socket.write('HTTP/1.1 500 Internal Server Error&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
          socket.destroy();
        }
      }
      return;
    }
    if (!socket.destroyed) {
      socket.write('HTTP/1.1 404 Not Found&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
    }
  });

  async function closeAll() {
    for (const wss of [notesWss, workDocsWss, deviceWss]) {
      for (const client of wss.clients) { try { client.terminate(); } catch {} }
      await new Promise((resolve) =&gt; wss.close(() =&gt; resolve()));
    }
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }
  return { io, notesWss, workDocsWss, deviceWss, closeAll };
}

// Task 4: Yjs binary sync room &amp; isolated Awareness
export function createYjsCollabRoom(docName, initialDoc = null) {
  const doc = initialDoc ?? new Y.Doc();
  const awareness = new awarenessProtocol.Awareness(doc);
  const clients = new Set();
  const stats = { syncStep1Count: 0, syncStep2BytesSent: [], updateCount: 0, awarenessCount: 0 };

  const broadcastToOthers = (senderWs, frameBuf) =&gt; {
    for (const peer of clients) {
      if (peer !== senderWs &amp;&amp; peer.readyState === 1) peer.send(frameBuf);
    }
  };
  const broadcastToAll = (frameBuf) =&gt; {
    for (const peer of clients) {
      if (peer.readyState === 1) peer.send(frameBuf);
    }
  };

  function handleConnection(ws, options = {}) {
    const { beforeUpdate = null, onRoomEmpty = null } = options;
    clients.add(ws);
    const controlledAwarenessIds = new Set();

    ws.on('message', async (raw) =&gt; {
      let frame;
      try { frame = decodeFrame(raw); } catch { return; }

      if (frame.type === MSG_SYNC_STEP1) {
        stats.syncStep1Count++;
        const missingDiff = Y.encodeStateAsUpdate(doc, frame.payload);
        const step2Frame = encodeFrame(MSG_SYNC_STEP2, missingDiff);
        stats.syncStep2BytesSent.push(step2Frame.byteLength);
        ws.send(step2Frame);
        ws.send(encodeFrame(MSG_SYNC_STEP1, Y.encodeStateVector(doc)));
        return;
      }

      if (frame.type === MSG_SYNC_STEP2 || frame.type === MSG_UPDATE) {
        if (beforeUpdate) {
          try {
            const allowed = await beforeUpdate(ws);
            if (!allowed) {
              ws.send(encodeFrame(MSG_SYNC_STATUS, new Uint8Array([0])));
              return;
            }
          } catch (err) {
            if (err?.code === 'ACCESS_REVOKED') { ws.close(4403, 'Forbidden'); return; }
            ws.send(encodeFrame(MSG_SYNC_STATUS, new Uint8Array([0])));
            return;
          }
        }
        if (frame.type === MSG_UPDATE) stats.updateCount++;
        Y.applyUpdate(doc, frame.payload, ws);
        ws.send(encodeFrame(MSG_SYNC_STATUS, new Uint8Array([1])));
        if (frame.payload.byteLength &gt; 2) {
          broadcastToOthers(ws, encodeFrame(MSG_UPDATE, frame.payload));
        }
        return;
      }

      if (frame.type === MSG_AWARENESS) {
        stats.awarenessCount++;
        const beforeIds = new Set(awareness.getStates().keys());
        awarenessProtocol.applyAwarenessUpdate(awareness, frame.payload, ws);
        for (const id of awareness.getStates().keys()) {
          if (!beforeIds.has(id)) controlledAwarenessIds.add(id);
        }
        broadcastToOthers(ws, encodeFrame(MSG_AWARENESS, frame.payload));
      }
    });

    ws.on('close', () =&gt; {
      clients.delete(ws);
      if (controlledAwarenessIds.size &gt; 0) {
        awarenessProtocol.removeAwarenessStates(awareness, [...controlledAwarenessIds], ws);
        const removalUpdate = awarenessProtocol.encodeAwarenessUpdate(awareness, [...controlledAwarenessIds]);
        broadcastToOthers(ws, encodeFrame(MSG_AWARENESS, removalUpdate));
      }
      if (clients.size === 0 &amp;&amp; typeof onRoomEmpty === 'function') void onRoomEmpty();
    });
  }

  function closeConnections(code = 4205, reason = 'Reset Connection') {
    for (const ws of [...clients]) { try { ws.close(code, reason); } catch {} }
  }
  function destroy() {
    closeConnections(1001, 'Server Shutdown');
    awareness.destroy();
  }
  return { docName, doc, awareness, clients, stats, handleConnection, broadcastToAll, closeConnections, destroy };
}

// Task 5: Persistence manager + Redis multi-worker bridge
function escapeHtml(str) {
  return str.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');
}

export function createNotePersistenceManager({ docName, doc, store, debounceMs = 120, maxDebounceMs = 350 }) {
  let debounceTimer = null, maxTimer = null, dirty = false, saveQueue = Promise.resolve(), saveCount = 0;

  const clearTimers = () =&gt; {
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
  };

  function enqueuePersist(reason) {
    if (!dirty) return saveQueue;
    dirty = false;
    clearTimers();
    const state = Buffer.from(Y.encodeStateAsUpdate(doc));
    const contentText = doc.getText('content').toString();
    const htmlSnapshot = &#96;&lt;p&gt;&#36;{escapeHtml(contentText)}&lt;/p&gt;&#96;;
    saveQueue = saveQueue.then(async () =&gt; {
      saveCount++;
      await store.save(docName, { state, htmlSnapshot, contentText, reason });
    });
    return saveQueue;
  }

  const onUpdate = (_u, origin) =&gt; {
    if (origin === 'load-from-db' || origin === 'redis') return;
    dirty = true;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() =&gt; void enqueuePersist('debounce'), debounceMs);
    if (!maxTimer) maxTimer = setTimeout(() =&gt; void enqueuePersist('maxDebounce'), maxDebounceMs);
  };
  doc.on('update', onUpdate);

  async function flushNow(reason = 'disconnect') { await enqueuePersist(reason); }
  async function shutdown(closeConnectionsFn) {
    if (typeof closeConnectionsFn === 'function') closeConnectionsFn(1001, 'Server Shutdown');
    await flushNow('shutdown');
    doc.off('update', onUpdate);
  }
  return { flushNow, shutdown, getStats: () =&gt; ({ saveCount, dirty }) };
}

export async function attachRedisCollabBridge({
  workerId, docName, doc, pubClient, subClient, onRemoteUpdate = null, prefix = 'labflow:notes-collab',
}) {
  const channel = &#96;&#36;{prefix}:&#36;{docName}&#96;;
  const workerIdBuf = Buffer.from(workerId, 'utf8');
  let publishedCount = 0, appliedFromRedisCount = 0;

  const onDocUpdate = (update, origin) =&gt; {
    if (origin === 'redis' || origin === 'load-from-db') return;
    const envelope = Buffer.concat([Buffer.from([workerIdBuf.byteLength]), workerIdBuf, Buffer.from(update)]);
    publishedCount++;
    void pubClient.publish(channel, envelope);
  };
  doc.on('update', onDocUpdate);

  const onMessageBuffer = (chBuf, msgBuf) =&gt; {
    if (chBuf.toString('utf8') !== channel || !msgBuf || msgBuf.byteLength &lt; 2) return;
    const idLen = msgBuf[0];
    if (msgBuf.byteLength &lt; 1 + idLen) return;
    const senderId = msgBuf.subarray(1, 1 + idLen).toString('utf8');
    if (senderId === workerId) return;
    const updateBytes = new Uint8Array(msgBuf.subarray(1 + idLen));
    appliedFromRedisCount++;
    Y.applyUpdate(doc, updateBytes, 'redis');
    if (typeof onRemoteUpdate === 'function') onRemoteUpdate(updateBytes);
  };
  subClient.on('messageBuffer', onMessageBuffer);
  await subClient.subscribe(channel);

  async function close() {
    doc.off('update', onDocUpdate);
    subClient.off('messageBuffer', onMessageBuffer);
    try { await subClient.unsubscribe(channel); } catch {}
  }
  return { channel, close, getStats: () =&gt; ({ publishedCount, appliedFromRedisCount }) };
}

// Task 6: Two-stage Auth, TTL cache &amp; instant Revoke
export function signCollabToken(payload, secret, ttlSec = 300, nowSec = Math.floor(Date.now() / 1000)) {
  const fullPayload = { kind: 'note-collaboration', userId: payload.userId, noteId: payload.noteId, exp: nowSec + ttlSec };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

export function verifyCollabToken(token, { secret, expectedNoteId, nowSec = Math.floor(Date.now() / 1000) }) {
  if (!token || typeof token !== 'string') throw new Error('MISSING_TOKEN');
  const parts = token.split('.');
  if (parts.length !== 2) throw new Error('MALFORMED_TOKEN');
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8'), expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) throw new Error('INVALID_SIGNATURE');
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (payload.kind !== 'note-collaboration') throw new Error('INVALID_TOKEN_KIND');
  if (typeof payload.exp !== 'number' || payload.exp &lt;= nowSec) throw new Error('TOKEN_EXPIRED');
  if (payload.noteId !== expectedNoteId) throw new Error('TOKEN_NOTE_MISMATCH');
  return payload;
}

export function createCollabAuthService({ secret, resolveNoteAccess, ttlMs = 200, closeConnections }) {
  const permCache = new Map();
  let dbQueryCount = 0;

  async function fetchPermissionFresh(noteId, userId) {
    dbQueryCount++;
    const access = await resolveNoteAccess(noteId, userId);
    permCache.set(&#96;&#36;{noteId}:&#36;{userId}&#96;, { ...access, expiresAt: Date.now() + ttlMs });
    return access;
  }

  async function getPermissionCached(noteId, userId) {
    const cached = permCache.get(&#96;&#36;{noteId}:&#36;{userId}&#96;);
    if (cached &amp;&amp; Date.now() &lt; cached.expiresAt) return cached;
    return fetchPermissionFresh(noteId, userId);
  }

  async function authenticateConnection({ token, docName, nowSec }) {
    const match = /^note:(&#92;d+)&#36;/.exec(docName);
    if (!match) throw new Error('INVALID_DOC_NAME');
    const noteId = Number(match[1]);
    const payload = verifyCollabToken(token, { secret, expectedNoteId: noteId, nowSec });
    const access = await fetchPermissionFresh(noteId, payload.userId);
    if (!access.canRead) throw new Error('FORBIDDEN');
    return { userId: payload.userId, noteId, docName, permission: access.permission, readOnly: !access.canEdit };
  }

  async function checkCanEditLive(context) {
    const access = await getPermissionCached(context.noteId, context.userId);
    if (!access.canRead) {
      const err = new Error('ACCESS_REVOKED');
      err.code = 'ACCESS_REVOKED';
      throw err;
    }
    context.readOnly = !access.canEdit;
    context.permission = access.permission;
    return access.canEdit;
  }

  function revokePermission({ noteId, userId }) {
    permCache.delete(&#96;&#36;{noteId}:&#36;{userId}&#96;);
    if (typeof closeConnections === 'function') closeConnections(&#96;note:&#36;{noteId}&#96;, 4205, 'Reset Connection');
  }
  return { authenticateConnection, checkCanEditLive, revokePermission, getStats: () =&gt; ({ dbQueryCount, cacheSize: permCache.size }) };
}</code></pre>

<p><strong>Verified reference run output:</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 8 (Tasks 3-6) ===

--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): PASS ---
  [3a] Socket.IO transport=websocket ack=true | /notes-collaboration -&gt; notes-collaboration | /device-ws -&gt; device-ws | ok=true
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; work-docs (expected: work-docs) | ok=true
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_404 (expected: HTTP_404) | ok=true

--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): PASS ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=3B (&lt;100B) | ok=true
  [4b] Update relay: binhReceivedEdit=true | anReceivedSyncStatusAck=true | ok=true
  [4c] Awareness isolation: binhSawCursor=true | yDocUnpolluted=true | clearedOnClose=true | ok=true

--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): PASS ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=2 (expected: 2..3, khong phai 10) | ok=true
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=true | htmlAndTextSnapshotOk=true | ok=true
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=true | closeBeforeShutdown=true | ok=true
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA + Binh@wB" | Binh@wB="An@wA + Binh@wB" | converged=true | noEchoLoop=true | ok=true

--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): PASS ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=true | expiredBlocked=true | stranger403=true | ok=true
  [6b] Read vs Write: viewerMode=readonly | viewerEditRejected=true | serverDocHasViewerChar=false | ok=true
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=4205,Binh=4205,expected=4205) | leakedAfterRevoke=0 | reconnect403=true | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Why each decision matters:</strong> Using <code>noServer: true</code> with exact pathname matching guarantees four independent WebSocket protocols coexist cleanly on port 3000; <code>destroyUpgrade: false</code> plus explicit <code>HTTP 404</code> eliminates the hidden 1-second cutoff while preventing leaked sockets; passing the client's state vector into <code>Y.encodeStateAsUpdate(doc, stateVector)</code> slashes reconnect traffic from <code>4114B</code> to <code>3B</code>; isolating Awareness outside <code>Y.Doc</code> prevents permanent tombstone growth from cursor movements; chaining binary saves behind <code>debounceMs</code> + <code>maxDebounceMs</code> keeps PostgreSQL healthy while guaranteeing durability during continuous typing and deploys; using Redis <code>messageBuffer</code> with a <code>workerId</code> guard syncs clusters without UTF-8 corruption or echo loops; and pairing cache deletion with <code>closeConnections(..., 4205)</code> turns a 5-second revocation leak into zero leaked edits.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Cross-worker instant revocation via Redis Pub/Sub:</strong> In Task 6, <code>revokePermission</code> closes connections only on the local Node process. Extend <code>attachRedisCollabBridge</code> to subscribe to a control channel <code>labflow:notes-revoke</code> so revoking Binh on Worker A immediately invalidates Worker B's permission cache and kicks Binh's WebSocket on Worker B with code <code>4205</code> (zero wait for the 5 s TTL). <em>Done when:</em> revoking on Worker A closes Binh's socket on Worker B in under 100 ms with <code>leakedAfterRevoke=0</code>.</li>
<li><strong>Redis Pub/Sub <code>at-most-once</code> drop &amp; bidirectional <code>SyncStep1</code>/<code>SyncStep2</code> convergence:</strong> In Task 5.3, temporarily disconnect Worker B's <code>subClient</code> (or unsubscribe it), type <code>"[MISSED]"</code> on Worker A while Client B types <code>"[LOCAL]"</code> on Worker B, reconnect <code>subClient</code>, and observe that Worker B still misses <code>"[MISSED]"</code> because Redis Pub/Sub does not replay dropped messages. Then trigger a bidirectional <code>SyncStep1</code> / <code>SyncStep2</code> handshake (e.g., client reconnect) and observe automatic convergence. <em>Done when:</em> you demonstrate the missed update during the Pub/Sub outage and prove both documents converge identically after <code>SyncStep1</code>/<code>SyncStep2</code> with under 100 B transferred each way.</li>
<li><strong>Nginx reverse proxy in front of all 4 WebSocket endpoints (Lesson 8.1):</strong> Put a local Nginx instance in front of your Task 3 server with four separate <code>location</code> blocks (<code>/socket.io/</code>, <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, <code>/device-ws</code>). First omit <code>proxy_set_header Upgrade $http_upgrade;</code> to observe <code>HTTP 400</code> on raw WS paths and Socket.IO stuck on <code>polling</code> even though your Node code is correct; then restore <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Upgrade $http_upgrade;</code>, and <code>proxy_set_header Connection "upgrade";</code>. <em>Done when:</em> all four endpoints pass through Nginx with <code>101 Switching Protocols</code> and Socket.IO upgrades to <code>websocket</code>.</li>
<li><strong>Document size cap (<code>MAX_DOCUMENT_BYTES = 4 * 1024 * 1024</code>):</strong> Mirror cuongthai.com's <code>notes-collaboration.gateway.ts:23</code> by rejecting any incoming <code>MSG_UPDATE</code> frame that would push <code>Y.encodeStateAsUpdate(doc).byteLength</code> over a configurable cap (e.g., 8 KB in test) with a custom error close code instead of letting a malicious client OOM your 6 GB VPS. <em>Done when:</em> a normal edit succeeds while an oversized paste is rejected without crashing the room or corrupting existing peers.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where you do this at work:</strong> Whenever a SaaS product (Notion, Linear, Google Docs, Figma, or cuongthai.com's Notes &amp; CT Work Docs) adds multiplayer editing alongside existing chat/notification features, backend engineers face the exact architectural boundary of Chapter 8: multiplexing multiple WebSocket stacks behind one Nginx/Node port, storing binary CRDT state safely in PostgreSQL alongside searchable text snapshots, scaling stateful Yjs rooms horizontally with Redis Pub/Sub, and designing airtight per-document authorization.</p>
<ul>
<li><strong>Interview Q1: "We already have Socket.IO in production. Why not emit text-edit events over Socket.IO to build collaborative notes?"</strong><br><em>Sample answer:</em> "Position-based events over Socket.IO are order-dependent: when two users edit concurrently under network latency, clients diverge unless you add complex locking or Operational Transformation. A CRDT like Yjs assigns globally ordered IDs so updates commute and merge deterministically even offline, and its binary state-vector sync avoids Socket.IO's JSON/event framing overhead. We keep Socket.IO for chat/rooms and mount a dedicated Yjs/Hocuspocus endpoint on another path of the same HTTP server."</li>
<li><strong>Interview Q2: "How do you persist Y.Doc to PostgreSQL without hammering the database on every keystroke, and how do users search inside notes?"</strong><br><em>Sample answer:</em> "We combine debounced saving (e.g., 1.5 s idle) with a max-debounce cap (e.g., 10 s for nonstop typing), plus an immediate flush when the last user disconnects or on graceful shutdown (calling <code>closeConnections()</code> first). We store raw binary <code>Buffer.from(Y.encodeStateAsUpdate(doc))</code> in a <code>BYTEA</code> column — never <code>JSON.stringify</code> — and render a separate <code>htmlSnapshot</code>/<code>contentText</code> column asynchronously for SQL full-text search, accepting a small snapshot lag equal to the debounce window."</li>
<li><strong>Interview Q3: "An owner revokes a collaborator's edit permission while their tab is still open. Why isn't deleting the database row enough?"</strong><br><em>Sample answer:</em> "WebSocket connections stay open after the DB row changes, and live permission checks normally use a short TTL cache (e.g., 5 s) to avoid hitting Postgres on every keystroke. Revocation must invalidate the cache AND actively close the document's WebSocket connections (e.g., <code>closeConnections</code> with code <code>4205</code>) — or broadcast a revoke event via Redis across workers — forcing clients to re-authenticate immediately."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CRDT (Conflict-free Replicated Data Type)</span><span class="v">A data structure whose updates commute mathematically so concurrent edits converge automatically without locks.</span></div>
<div class="kv"><span class="k">Tombstone</span><span class="v">A deletion marker retained inside a CRDT so concurrent edits can still merge deterministically — causing binary size to stay large after deletes.</span></div>
<div class="kv"><span class="k">State vector (SyncStep1)</span><span class="v">A compact summary of the latest clock seen per <code>clientID</code>, letting the peer compute and send only missing updates in <code>SyncStep2</code>.</span></div>
<div class="kv"><span class="k">Awareness</span><span class="v">Ephemeral presence state (cursors, names, colors) broadcast alongside Yjs but never persisted inside <code>Y.Doc</code>.</span></div>
<div class="kv"><span class="k">noServer: true + upgrade</span><span class="v">The <code>ws</code> pattern for sharing one Node.js HTTP server across multiple WebSocket endpoints without HTTP 400 collisions.</span></div>
<div class="kv"><span class="k">destroyUpgrade</span><span class="v">An <code>engine.io</code> option (default <code>true</code>, 1,000 ms) that silently kills unhandled upgrade sockets — dangerous when sibling gateways run slow async auth.</span></div>
<div class="kv"><span class="k">Debounce + maxDebounce</span><span class="v">Dual persistence timers that batch rapid keystrokes after idle pauses while guaranteeing periodic saves during continuous typing.</span></div>
<div class="kv"><span class="k">Two-stage auth &amp; 4205 kick</span><span class="v">Verifying a note-bound token at connect, checking live permissions via TTL cache, and revoking via cache delete plus <code>closeConnections(4205)</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use the right WebSocket protocol per workload: share one HTTP server via <code>noServer: true</code>, exact pathname routing, and <code>destroyUpgrade: false</code> (plus explicit 404 cleanup) so Socket.IO, Yjs, and raw device WS never collide.</li>
<li>Yjs CRDT updates commute and are idempotent, solving concurrent edits cleanly — at the cost of metadata/tombstones, binary storage (<code>BYTEA</code>, never <code>JSON.stringify</code>), and keeping Awareness strictly outside <code>Y.Doc</code>.</li>
<li>State-vector sync (<code>SyncStep1</code> &rarr; <code>SyncStep2</code> diff) cuts reconnect bandwidth dramatically (from <code>4114B</code> down to <code>3B</code> in our lab), while binary delta frames save +47 B per keystroke over Socket.IO framing.</li>
<li>Production Yjs persistence combines <code>debounce</code> + <code>maxDebounce</code> + save-on-disconnect + graceful <code>closeConnections()</code> shutdown + async binary/HTML snapshot writes + echo-free Redis Pub/Sub across workers.</li>
<li>Per-document security requires note-bound tokens, server-side <code>readOnly</code> enforcement, TTL-cached live checks, and instant revocation via cache invalidation plus active socket termination (<code>4205</code>).</li>
</ul>

<a class="link-card" href="https://docs.yjs.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Yjs Official Documentation</span><span class="lc-sub">Read the CRDT model, Y.Doc update encoding, state vectors, and Awareness guides.</span></span>
</a>
<a class="link-card" href="https://github.com/websockets/ws" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ws — Node.js WebSocket library</span><span class="lc-sub">Official reference for multiple servers sharing a single HTTP/S server via noServer: true and handleUpgrade.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Documentation</span><span class="lc-sub">Reference for Engine.IO upgrade handling (destroyUpgrade), transports, and when Socket.IO is the right tool.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — The WebSockets API</span><span class="lc-sub">Standard WebSocket handshake, binary frames, and close codes (including custom 4xxx application codes).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài thực hành · Soạn thảo cộng tác Yjs CRDT, nhiều WS, lưu trữ &amp; phân quyền theo tài liệu</span>
<h2>Dựng và gỡ lỗi LabFlow Live Notes: Yjs CRDT, định tuyến nhiều WS, đồng bộ Redis và phân quyền từng tài liệu</h2>
<p class="lead">Sau khi ra mắt tính năng gọi video ở Sprint 7, dự án LabFlow bổ sung <strong>LabFlow Live Notes</strong> để sinh viên và trợ giảng cùng soạn biên bản kiểm thử bo mạch và danh sách kiểm tra phòng lab theo thời gian thực. Trong buổi chạy thử Sprint 8 trên staging, năm lỗi nghiêm trọng nổ cùng lúc: bản nháp dùng sự kiện vị trí trên Socket.IO bị lệch chữ ngay khi hai người gõ song song; gắn WebSocket server thiết bị bằng <code>{ server, path }</code> làm Socket.IO kẹt ở long-polling và trả <code>HTTP 400</code> còn bộ hẹn giờ ẩn 1.000 ms <code>destroyUpgrade</code> của engine.io tự ý cắt ngang quá trình xác thực thiết bị chậm; phòng đồng bộ Yjs gửi lại toàn bộ tài liệu mỗi lần nối lại và làm rò rỉ con trỏ Awareness (trạng thái hiện diện tạm) vào bên trong <code>Y.Doc</code>; lớp persistence (lưu trữ bền vững) ghi chuỗi <code>JSON.stringify</code> hỏng lên cơ sở dữ liệu sau MỌI phím gõ mà không có đồng bộ Redis giữa nhiều worker; và khi chủ ghi chú thu hồi quyền thì người bị đuổi vẫn gõ lọt chữ vào tài liệu đang mở. Trong bài lab này, bạn tự tay đo và vá cả năm sự cố Chương 8 bằng Node.js thuần với <code>yjs</code> 13.6.32, <code>y-protocols</code> 1.0.7, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, <code>ioredis</code> 5.11.1 và một <code>redis-server</code> tạm chạy tại chỗ — không cần trình duyệt hay Docker.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp dự án xuyên khoá từ <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> đến <a href="/courses/socket-io/learn?lessonSlug=io-lab-7">Lab 7</a>, nhóm bạn bước vào <strong>LabFlow Live Notes (Sprint 8)</strong>. Hệ thống LabFlow hiện đã chạy Socket.IO cho chat/gọi video ở đường dẫn <code>/socket.io/</code> và một cổng raw WebSocket (WebSocket trần) cho cảm biến ESP32 phòng lab ở <code>/device-ws</code>. Giờ nhóm cần gắn thêm hai kênh soạn thảo cộng tác (<code>/notes-collaboration</code> cho ghi chú phòng lab và <code>/notes-collaboration/work-docs</code> cho tài liệu đặc tả dự án) lên <strong>cùng một HTTP server và cùng một cổng</strong>. Tech lead giao cho bạn năm ticket gấp ngay trước buổi review sprint:</p>
<ul>
<li><strong>Ticket 1 (Vì sao KHÔNG dùng Socket.IO cho soạn thảo cộng tác — Bài 8.2):</strong> Một bạn trong nhóm thử làm nhanh bản nháp Socket.IO bắn event <code>{ pos, ch }</code> mỗi khi gõ phím. Hai sinh viên gõ cùng vị trí lập tức thấy hai văn bản khác hẳn nhau. Trước khi chốt chuyển sang Yjs, bạn phải chạy phép đo thực tế chứng minh sự phân kỳ của event-based (dựa trên sự kiện) so với tính hội tụ của Yjs CRDT (Conflict-free Replicated Data Type — kiểu dữ liệu nhân bản không xung đột), đo chi phí tombstone (bia mộ — dấu xoá vẫn nằm lại), cái bẫy lưu <code>JSON.stringify(Uint8Array)</code>, và độ phình byte trên dây khi bọc qua Socket.IO.</li>
<li><strong>Ticket 2 (Một HTTP server, bốn đường dẫn WebSocket — Bài 8.1):</strong> Sau khi gắn thêm <code>/device-ws</code>, <code>/notes-collaboration</code> và <code>/notes-collaboration/work-docs</code> cùng <code>/socket.io/</code> trên một HTTP server, Socket.IO kẹt cứng ở <code>polling</code>, <code>/notes-collaboration</code> nổ lỗi <code>HTTP 400</code>, <code>/notes-collaboration/work-docs</code> đi nhầm handler, còn khi xác thực thiết bị chậm 1.150 ms (giống lúc pool Prisma đang bận) thì kết nối bị cắt ngang quanh mốc 1.000 ms.</li>
<li><strong>Ticket 3 (Giao thức nhị phân Yjs &amp; tách biệt Awareness — Bài 8.3):</strong> Client nối lại phải tải toàn bộ tài liệu ~4 KB thay vì chỉ tải phần thiếu, các peer khác không nhận được phím gõ hay xác nhận đồng bộ, và cứ di chuyển con trỏ là <code>Y.Doc</code> phình rác vĩnh viễn!</li>
<li><strong>Ticket 4 (Lưu trữ bền vững, snapshot tìm kiếm, tắt máy tử tế &amp; đồng bộ Redis 2 worker — Bài 8.4):</strong> Mỗi phím gõ đập thẳng xuống cơ sở dữ liệu bằng dữ liệu không thể khôi phục thành <code>Y.Doc</code> hợp lệ và để cột tìm kiếm <code>null</code>; đóng tab cuối làm mất đoạn vừa gõ; tắt server không đóng kết nối cộng tác trước; và hai worker sau bộ cân bằng tải hoàn toàn không thấy thay đổi của nhau.</li>
<li><strong>Ticket 5 (Xác thực hai tầng, chặn quyền chỉ-xem, bộ đệm TTL &amp; thu hồi tức thì — Bài 8.5):</strong> Token cấp cho <code>note:1</code> lại mở trộm được <code>note:2</code>; tài khoản <code>viewer</code> (chỉ xem) vẫn ghi đè được tài liệu; và khi chủ ghi chú thu hồi quyền của một <code>editor</code> (người sửa), họ vẫn gõ lọt thêm 3 lần sửa vào tài liệu đang mở.</li>
</ul>

<div class="note-ct"><strong>Kiến trúc thật của cuongthai.com so với mini-Hocuspocus thuần Node trong lab:</strong> Mọi lỗi trong bài lab này đều bám sát mã nguồn và phép đo thật trên <strong>cuongthai.com</strong> (Bài 8.1–8.5): bốn điểm cuối WebSocket trên cùng một HTTP server ở <code>src/index.ts:751-764</code> (<code>/socket.io/</code>, <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, <code>/device-ws</code> — tổng 2.491 dòng), cái bẫy <code>destroyUpgradeTimeout = 1000</code> ms thật của <code>engine.io</code> từng cắt ngang hạn xác thực 8 s của <code>device.gateway.ts</code>, cấu hình thật của <code>notes-collaboration.gateway.ts</code> (<code>debounce: 1500</code>, <code>maxDebounce: 10000</code>, <code>LIVE_PERMISSION_TTL_MS = 5_000</code>, lưu <code>Buffer.from(Y.encodeStateAsUpdate(document))</code> vào cột <code>Bytes</code> Prisma / <code>BYTEA</code> PostgreSQL, gọi <code>closeConnections('note:' + noteId)</code> đóng kết nối bằng mã <code>4205</code>), và bản vá graceful shutdown (tắt máy tử tế) thật ngày 14/11/2026 (commit <code>ce69e2c7f</code>). Vì môi trường thực hành này cài sẵn <code>yjs</code> 13.6.32, <code>y-protocols</code> 1.0.7, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3 và <code>ioredis</code> 5.11.1 (không cài thêm <code>@hocuspocus/server</code> hay bật Docker PostgreSQL), bạn sẽ tự tay dựng một <strong>mini-Hocuspocus thuần Node</strong> chạy đúng các cơ chế đồng bộ nhị phân, lưu trữ, Redis Pub/Sub và xác thực hai tầng ngay từ gốc.</div>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung <strong>Event-based vs. CRDT</strong> như hai người cùng gọi điện cho thư ký trên đường dây có độ trễ để đọc lệnh "chèn dấu <code>!</code> sau chữ thứ 11" — chỉ cần lệch nhau nửa giây là hai tờ giấy biến thành hai văn bản khác nhau mãi mãi. Ngược lại, <strong>CRDT (Yjs)</strong> gắn cho từng ký tự một thẻ căn cước toàn cục duy nhất <code>(clientID, clock)</code> móc neo vào ký tự đứng bên trái nó — giống như đánh số ghế cố định trong hội trường: dù ai bước vào trước hay sau, cuối cùng mọi người đều ngồi đúng một thứ tự duy nhất trên mọi máy. Hình dung <strong>4 WebSocket server trên 1 HTTP server</strong> giống một toà nhà chung 1 cổng chính (port 3000) nhưng có 4 quầy lễ tân khác biển hiệu: nếu nhân viên quầy <code>/device-ws</code> ra đứng chắn ngay cửa chính và đuổi HTTP 400 mọi khách muốn tới quầy khác (<code>new WebSocketServer({ server, path })</code>), cả toà nhà tắc nghẽn; còn nếu bảo vệ quầy <code>/socket.io/</code> tự đặt đồng hồ bấm giờ 1 giây rồi khoá cửa (<code>destroyUpgrade: true</code>), khách sang quầy <code>/device-ws</code> đang xuất trình thẻ mất 1,15 giây sẽ bị sập cửa ngay trước mặt. Cuối cùng, <strong>thu hồi quyền (revoke permission)</strong> giống thu hồi thẻ từ phòng lab: chỉ gạch tên trên sổ lễ tân (xoá dòng DB) mà quên báo bảo vệ bên trong (xoá cache) và không mời người đang ngồi sẵn trong phòng ra ngoài (<code>closeConnections</code>), họ vẫn ngồi sửa tiếp tài liệu tới khi hết hạn đệm.</p>

<p><strong>Góc kẻ xấu / bảo mật:</strong> Soạn thảo cộng tác có ba lỗ hổng chí mạng mà kẻ tấn công hay dò nhất. Thứ nhất là <strong>dùng lại token sang tài liệu khác (IDOR — truy cập chéo đối tượng)</strong>: nếu <code>verifyCollabToken</code> chỉ kiểm chữ ký HMAC/JWT và hạn dùng mà quên so <code>payload.noteId === expectedNoteId</code>, người có quyền mở <code>note:1</code> có thể cầm đúng token đó mở trộm <code>note:2</code> bí mật. Thứ hai là <strong>chỉ chặn quyền chỉnh sửa ở frontend</strong>: ẩn thanh công cụ trên React vô nghĩa nếu server WebSocket vẫn chấp nhận khung nhị phân <code>MSG_UPDATE</code> từ một <code>viewer</code> — kẻ xấu chỉ việc mở một WebSocket client trần và bơm trực tiếp gói update Yjs lên phá tài liệu. Thứ ba là <strong>cache quyền cũ sau khi thu hồi</strong>: nếu chủ ghi chú gỡ quyền cộng tác viên mà server không vừa xoá TTL cache vừa gọi <code>closeConnections</code>, đối phương vẫn kịp xoá sạch nội dung trong khoảng thời gian cache còn sống (hoặc vĩnh viễn nếu quên đặt hạn TTL).</p>

<p><strong>Các bài Chương 8 được luyện trong lab này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1 Hai WebSocket server trong một kho: vì sao</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-2-crdt">8.2 CRDT vs event: vì sao merge tự động</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3 Yjs binary sync protocol</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4 Persistence: khi nào save Y.Doc</a> · <a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5 Auth và permission per document</a>. <em>Bài liên quan ở các chương/khoá khác:</em> <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4 Xác thực ở middleware</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1 Presence</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">5.1 Vì sao Redis adapter</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 Buffer</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">Node.js 3.4 EventEmitter</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-8-2-jwt-access-refresh">Node.js 8.2 JWT &amp; xoay vòng token</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2 WebSocket nâng cấp &amp; frame</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 Proxy WebSocket</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a>, và <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 Bộ xác minh JWT</a>. (Chi tiết giao thức firmware thiết bị trên <code>/device-ws</code> bạn sẽ học kỹ ở <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Chương 9 — Bài 9.1</a>.) <strong>Thời lượng dự kiến:</strong> 90–120 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 4 nhóm lỗi Sprint 8</span><span class="lz-d">Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên trạng, thấy <code>0/4 PASS</code> và ánh xạ từng lỗi về Bài 8.1–8.5.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo Event-based vs Yjs CRDT</span><span class="lz-d">Hoàn thành <code>do-crdt-vs-event.mjs</code> (cổng <code>19187–19188</code>): chứng minh tính giao hoán CRDT, chi phí tombstone, bẫy JSON và byte trên dây.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Vá định tuyến 4 đường upgrade</span><span class="lz-d">Cho cả 4 điểm cuối WebSocket sống chung trên 1 HTTP server, giữ kết nối khi xác thực thiết bị chậm và trả <code>HTTP 404</code> cho đường lạ.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Dựng giao thức nhị phân Yjs</span><span class="lz-d">Cắt băng thông lúc nối lại từ tải trọn tài liệu xuống phần diff còn thiếu, chuyển tiếp delta kèm xác nhận và tách Awareness khỏi <code>Y.Doc</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Lưu trữ bền vững &amp; Redis 2 worker</span><span class="lz-d">Đi qua 3 chặng: 5.1 debounce + nhị phân + snapshot tìm kiếm, 5.2 lưu khi thoát/tắt máy, và 5.3 Redis Pub/Sub 2 worker không lặp echo.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Xác thực 2 tầng &amp; thu hồi 4205</span><span class="lz-d">Ép token đúng tài liệu, chặn quyền chỉ-xem phía server, cache quyền sống theo TTL và thu hồi tức thì (mã đóng <code>4205</code>).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng ghép kênh — 1 HTTP Server (<code>'upgrade'</code>)</span><span class="lz-v">Phân tuyến <code>/socket.io/</code> (<code>destroyUpgrade: false</code>), <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code> và <code>/device-ws</code> (<code>noServer: true</code>) theo đúng <code>pathname</code>; đường lạ trả <code>HTTP 404</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng bảo mật — Xác thực 2 tầng &amp; TTL Cache</span><span class="lz-v">Tầng 1 kiểm chữ ký HMAC-SHA256, hạn dùng và khớp <code>noteId</code>; Tầng 2 kiểm <code>canRead</code>/<code>canEdit</code>; mỗi update dùng cache TTL; thu hồi = xoá cache + đá kết nối mã <code>4205</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng đồng bộ — Yjs 13.6.32 + Khung nhị phân</span><span class="lz-v">Trao đổi <code>MSG_SYNC_STEP1</code> (state vector), <code>MSG_SYNC_STEP2</code> (diff còn thiếu), <code>MSG_UPDATE</code> (delta) và <code>MSG_AWARENESS</code> (con trỏ tạm qua <code>y-protocols/awareness</code>, không nằm trong <code>Y.Doc</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng lưu trữ &amp; Cụm — Hàng đợi Async + Redis Pub/Sub</span><span class="lz-v">Lưu bất đồng bộ theo debounce + maxDebounce ra <code>Buffer</code> nhị phân (<code>BYTEA</code>) kèm <code>htmlSnapshot</code>/<code>contentText</code>; <code>flushNow</code>/<code>shutdown</code> bảo toàn chữ cuối; <code>ioredis</code> Pub/Sub đồng bộ Worker A &amp; B qua <code>redis-server</code> tạm (cổng <code>19185</code>).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, tôi làm được:</p>
<ul>
<li>Chứng minh bằng số đo chạy thật vì sao sự kiện vị trí trên Socket.IO phân kỳ khi hai người gõ đồng thời, trong khi <code>Y.Doc</code> CRDT giao hoán (commute) và lũy đẳng (idempotent) ở mọi thứ tự; đo được chi phí tombstone và cái bẫy <code>JSON.stringify(Uint8Array)</code>.</li>
<li>Chạy an toàn bốn điểm cuối WebSocket (Socket.IO, hai kênh Yjs, và raw WS thiết bị) trên cùng một HTTP server Node.js mà không bị lỗi <code>HTTP 400</code> của <code>ws</code>, lỗi cướp tiền tố đường dẫn, hay lỗi cắt kết nối 1.000 ms do <code>destroyUpgrade</code> của engine.io.</li>
<li>Tự cài đặt bốn loại thông điệp nhị phân cốt lõi của giao thức đồng bộ Yjs (<code>SyncStep1</code>, diff <code>SyncStep2</code>, chuyển tiếp <code>Update</code> và <code>Awareness</code> tạm thời tách khỏi <code>Y.Doc</code>).</li>
<li>Xây dựng lớp persistence chuẩn production cho Yjs: <code>debounceMs</code> + <code>maxDebounceMs</code>, lưu <code>Buffer</code> nhị phân kèm snapshot HTML/văn bản để tìm kiếm, lưu khi người cuối ngắt kết nối, tắt máy tử tế gọi <code>closeConnections()</code> trước, và đồng bộ 2 worker không lặp echo qua Redis Pub/Sub thật.</li>
<li>Áp dụng xác thực hai tầng theo từng tài liệu (token gắn đúng <code>noteId</code>, chặn sửa từ <code>viewer</code> ở phía server, cache quyền theo TTL) và thu hồi quyền tức thì bằng cách kết hợp xoá cache + đóng kết nối mã <code>4205 Reset Connection</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1: chạy <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên trạng in ra <code>0/4 nhiem vu PASS</code>, và bạn ghi rõ nguyên nhân gốc của cả 4 nhóm lỗi trước khi sửa mã.</li>
<li>Nhiệm vụ 2: chạy <code>chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> sau khi điền đủ 3 chỗ <code>TODO</code> cho output khớp từng byte với <code>chay/io-lab-8/giai/task2-do-crdt-vs-event.txt</code> (<code>diff -u</code> trả mã <code>0</code> trên macOS/Linux/WSL, hoặc <code>fc</code> báo không có khác biệt trên Windows).</li>
<li>Nhiệm vụ 3–6: chạy <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát với mã <code>0</code> (lưu ý: <code>dbWrites</code> ở <code>[5a]</code> chấp nhận <code>2</code> hoặc <code>3</code> tuỳ lịch hẹn giờ CPU).</li>
<li>Mọi script chỉ dùng các cổng <code>19181–19188</code> (nằm trong dải <code>19150–19199</code>), tự bật và tự tắt Redis tạm sạch sẽ, không cần trình duyệt hay Docker, và không để sót tiến trình nền nào.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> <strong>Node.js 22+</strong> và lệnh <code>redis-server</code> có trên <code>PATH</code> (Nhiệm vụ 5 tự động bật rồi tắt một Redis chạy trong RAM tại cổng <code>19185</code> qua công cụ <code>cong-cu/redis-tam.mjs</code>; không cần Docker hay trình duyệt). Mọi output mong đợi bên dưới đều được chạy thật và thu trực tiếp trên máy soạn (macOS arm64, Node v26.8.1, <code>yjs</code> 13.6.32, <code>y-protocols</code> 1.0.7, <code>ws</code> 8.21.2, <code>socket.io</code> 4.8.3, <code>ioredis</code> 5.11.1, <code>redis-server</code> 8.2.2) — thời gian thực thi trên máy bạn có thể nhanh/chậm hơn đôi chút, nhưng mọi bộ đếm, kích thước byte và trạng thái tất định bên dưới sẽ khớp hệt nhau (<strong>trừ <code>dbWrites</code> ở <code>[5a]</code>, chấp nhận <code>2</code> hoặc <code>3</code> tuỳ lịch hẹn giờ CPU</strong>). Lưu ý: trên Node 26, việc import <code>yjs</code> có thể in một dòng cảnh báo <code>ExperimentalWarning: localStorage</code> ra <code>stderr</code> (trên Node 22 LTS không có); cảnh báo này không ảnh hưởng tới kết quả hay <code>stdout</code>.</p>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-8/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-8 (3 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-io-8 &amp;&amp; cd lab-io-8
mkdir -p chay/io-lab-8/khoi-dau cong-cu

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

cat &gt; chay/io-lab-8/khoi-dau/collab-gateway.mjs &lt;&lt;'EOF'
// chay/io-lab-8/khoi-dau/collab-gateway.mjs
// KHUNG KHỞI ĐẦU CÓ LỖI CÀI SẴN — Nhiệm vụ 3, 4, 5, 6 (Chương 8: LabFlow Live Notes)
// Chạy chẩn đoán trước khi sửa:
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose
// Sau mỗi nhiệm vụ, chạy kiểm thử từng phần:
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3   (hoặc 4, 5.1, 5.2, 5.3, 5, 6, all)

import crypto from 'node:crypto';
import { Server as SocketIOServer } from 'socket.io';
import { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';

// ============================================================================
// HẰNG SỐ GIAO THỨC NHỊ PHÂN (TASK 4 &amp; 6)
// ============================================================================
export const MSG_SYNC_STEP1 = 0; // State vector
export const MSG_SYNC_STEP2 = 1; // Missing updates
export const MSG_UPDATE = 2; // Delta stream mỗi lần gõ
export const MSG_AWARENESS = 3; // Con trỏ + trạng thái tạm (ngoài Y.Doc)
export const MSG_AUTH = 4; // Trạng thái quyền
export const MSG_SYNC_STATUS = 5; // 1 = accepted, 0 = rejected

export function encodeFrame(type, payload = new Uint8Array(0)) {
  const body = payload instanceof Uint8Array ? payload : Uint8Array.from(payload);
  const out = Buffer.allocUnsafe(1 + body.byteLength);
  out[0] = type;
  out.set(body, 1);
  return out;
}

export function decodeFrame(raw) {
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  if (buf.byteLength &lt; 1) {
    throw new Error('Empty binary frame');
  }
  return {
    type: buf[0],
    payload: new Uint8Array(buf.buffer, buf.byteOffset + 1, buf.byteLength - 1),
  };
}

// ============================================================================
// TASK 3 (BÀI 8.1) — MULTI-WS SERVER TRÊN CÙNG MỘT HTTP SERVER
// ============================================================================
export function attachMultiWsGateways(httpServer, options = {}) {
  const {
    authenticateDevice = async () =&gt; true,
  } = options;

  // TODO (Task 3 — kiểm tra bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3)
  // Chẩn đoán các dòng FAIL [3a], [3b], [3c] từ bước &#96;diagnose&#96; và sửa lại phần khởi tạo
  // cùng nhánh định tuyến 'upgrade' bên dưới cho cả 4 đường dẫn + đường dẫn lạ.
  const io = new SocketIOServer(httpServer, {
    path: '/socket.io/',
  });
  io.on('connection', (socket) =&gt; {
    socket.on('ping:chat', (msg, ack) =&gt; {
      ack?.({ ok: true, channel: 'socket.io', echo: msg });
    });
  });

  const notesWss = new WebSocketServer({ noServer: true });
  const workDocsWss = new WebSocketServer({ noServer: true });
  const deviceWss = new WebSocketServer({ server: httpServer, path: '/device-ws' });
  void authenticateDevice;

  notesWss.on('connection', (ws) =&gt; {
    ws.send(JSON.stringify({ service: 'notes-collaboration', ready: true }));
    ws.on('message', (msg) =&gt; {
      ws.send(JSON.stringify({ service: 'notes-collaboration', echo: msg.toString() }));
    });
  });

  workDocsWss.on('connection', (ws) =&gt; {
    ws.send(JSON.stringify({ service: 'work-docs', ready: true }));
    ws.on('message', (msg) =&gt; {
      ws.send(JSON.stringify({ service: 'work-docs', echo: msg.toString() }));
    });
  });

  deviceWss.on('connection', (ws) =&gt; {
    ws.send(JSON.stringify({ service: 'device-ws', ready: true }));
    ws.on('message', (msg) =&gt; {
      ws.send(JSON.stringify({ service: 'device-ws', echo: msg.toString() }));
    });
  });

  httpServer.on('upgrade', (req, socket, head) =&gt; {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;

    if (pathname === '/socket.io/' || pathname === '/socket.io') {
      return;
    }

    if (pathname.startsWith('/notes-collaboration')) {
      notesWss.handleUpgrade(req, socket, head, (ws) =&gt; {
        notesWss.emit('connection', ws, req);
      });
      return;
    }
  });

  async function closeAll() {
    for (const wss of [notesWss, workDocsWss, deviceWss]) {
      for (const client of wss.clients) {
        try { client.terminate(); } catch {}
      }
      await new Promise((resolve) =&gt; wss.close(() =&gt; resolve()));
    }
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }

  return { io, notesWss, workDocsWss, deviceWss, closeAll };
}

// ============================================================================
// TASK 4 (BÀI 8.3) — YJS BINARY SYNC PROTOCOL &amp; AWARENESS
// ============================================================================
export function createYjsCollabRoom(docName, initialDoc = null) {
  const doc = initialDoc ?? new Y.Doc();
  const awareness = new awarenessProtocol.Awareness(doc);
  const clients = new Set();
  const stats = {
    syncStep1Count: 0,
    syncStep2BytesSent: [],
    updateCount: 0,
    awarenessCount: 0,
  };

  function broadcastToOthers(senderWs, frameBuf) {
    for (const peer of clients) {
      if (peer !== senderWs &amp;&amp; peer.readyState === 1) {
        peer.send(frameBuf);
      }
    }
  }

  function broadcastToAll(frameBuf) {
    for (const peer of clients) {
      if (peer.readyState === 1) {
        peer.send(frameBuf);
      }
    }
  }

  function handleConnection(ws, options = {}) {
    const {
      beforeUpdate = null,
      onRoomEmpty = null,
    } = options;

    clients.add(ws);

    ws.on('message', async (raw) =&gt; {
      let frame;
      try {
        frame = decodeFrame(raw);
      } catch {
        return;
      }

      if (frame.type === MSG_SYNC_STEP1) {
        stats.syncStep1Count++;
        // TODO (Task 4 — kiểm tra [4a] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4)
        const fullDump = Y.encodeStateAsUpdate(doc);
        const step2Frame = encodeFrame(MSG_SYNC_STEP2, fullDump);
        stats.syncStep2BytesSent.push(step2Frame.byteLength);
        ws.send(step2Frame);
        return;
      }

      if (frame.type === MSG_SYNC_STEP2 || frame.type === MSG_UPDATE) {
        // TODO (Task 4 — kiểm tra [4b] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4)
        void beforeUpdate;
        if (frame.type === MSG_UPDATE) {
          stats.updateCount++;
        }
        Y.applyUpdate(doc, frame.payload, ws);
        return;
      }

      if (frame.type === MSG_AWARENESS) {
        stats.awarenessCount++;
        // TODO (Task 4 — kiểm tra [4c] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4)
        doc.getMap('leaked_awareness').set(&#96;frame_&#36;{stats.awarenessCount}&#96;, frame.payload.byteLength);
      }
    });

    ws.on('close', () =&gt; {
      clients.delete(ws);
      if (clients.size === 0 &amp;&amp; typeof onRoomEmpty === 'function') {
        void onRoomEmpty();
      }
    });
  }

  function closeConnections(code = 4205, reason = 'Reset Connection') {
    for (const ws of [...clients]) {
      try {
        ws.close(code, reason);
      } catch {}
    }
  }

  function destroy() {
    closeConnections(1001, 'Server Shutdown');
    awareness.destroy();
  }

  return {
    docName,
    doc,
    awareness,
    clients,
    stats,
    handleConnection,
    broadcastToAll,
    closeConnections,
    destroy,
  };
}

// ============================================================================
// TASK 5 (BÀI 8.4) — PERSISTENCE + HTML SNAPSHOT + ASYNC QUEUE + REDIS PUB/SUB
// ============================================================================
export function createNotePersistenceManager({
  docName,
  doc,
  store,
  debounceMs = 120,
  maxDebounceMs = 350,
}) {
  void debounceMs;
  void maxDebounceMs;
  let saveCount = 0;

  // TODO (Task 5.1 — kiểm tra [5a] &amp; [5b] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1)
  // Chẩn đoán lý do 10 phím gõ gây 10 lượt ghi DB, vì sao bản ghi không khôi phục được Y.Doc
  // và vì sao snapshot tìm kiếm đang bị null.
  const onUpdate = (_update, origin) =&gt; {
    if (origin === 'load-from-db' || origin === 'redis') return;
    saveCount++;
    const brokenJson = JSON.stringify(Y.encodeStateAsUpdate(doc));
    void store.save(docName, {
      state: brokenJson,
      htmlSnapshot: null,
      contentText: null,
      reason: 'every-keystroke',
    });
  };

  doc.on('update', onUpdate);

  // TODO (Task 5.2 — kiểm tra [5c] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2)
  // Bảo toàn thay đổi chưa kịp lưu khi người cuối rời phòng và khi tắt server tử tế.
  async function flushNow(reason = 'disconnect') {
    void reason;
  }

  async function shutdown(closeConnectionsFn) {
    void closeConnectionsFn;
    doc.off('update', onUpdate);
  }

  return {
    flushNow,
    shutdown,
    getStats: () =&gt; ({ saveCount, dirty: false }),
  };
}

export async function attachRedisCollabBridge({
  workerId,
  docName,
  doc,
  pubClient,
  subClient,
  onRemoteUpdate = null,
  prefix = 'labflow:notes-collab',
}) {
  const channel = &#96;&#36;{prefix}:&#36;{docName}&#96;;
  void workerId;
  void doc;
  void pubClient;
  void subClient;
  void onRemoteUpdate;

  // TODO (Task 5.3 — kiểm tra [5d] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3 và &#96;5&#96;)
  // Đồng bộ thay đổi Y.Doc giữa 2 worker qua kênh Redis Pub/Sub mà không gây vòng lặp echo.

  async function close() {}

  return {
    channel,
    close,
    getStats: () =&gt; ({ publishedCount: 0, appliedFromRedisCount: 0 }),
  };
}

// ============================================================================
// TASK 6 (BÀI 8.5) — TWO-STAGE AUTH, PER-DOC PERMISSION, TTL CACHE &amp; REVOKE
// ============================================================================
export function signCollabToken(payload, secret, ttlSec = 300, nowSec = Math.floor(Date.now() / 1000)) {
  const fullPayload = {
    kind: 'note-collaboration',
    userId: payload.userId,
    noteId: payload.noteId,
    exp: nowSec + ttlSec,
  };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

export function verifyCollabToken(token, { secret, expectedNoteId, nowSec = Math.floor(Date.now() / 1000) }) {
  if (!token || typeof token !== 'string') {
    throw new Error('MISSING_TOKEN');
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new Error('MALFORMED_TOKEN');
  }
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (sig !== expectedSig) {
    throw new Error('INVALID_SIGNATURE');
  }

  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (typeof payload.exp !== 'number' || payload.exp &lt;= nowSec) {
    throw new Error('TOKEN_EXPIRED');
  }

  // TODO (Task 6 — kiểm tra [6a] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6)
  void expectedNoteId;
  return payload;
}

export function createCollabAuthService({
  secret,
  resolveNoteAccess,
  ttlMs = 200,
  closeConnections,
}) {
  const permCache = new Map();
  let dbQueryCount = 0;

  async function fetchPermissionFresh(noteId, userId) {
    dbQueryCount++;
    const access = await resolveNoteAccess(noteId, userId);
    permCache.set(&#96;&#36;{noteId}:&#36;{userId}&#96;, {
      ...access,
      expiresAt: Date.now() + ttlMs,
    });
    return access;
  }

  async function authenticateConnection({ token, docName, nowSec }) {
    const match = /^note:(&#92;d+)&#36;/.exec(docName);
    if (!match) {
      throw new Error('INVALID_DOC_NAME');
    }
    const noteId = Number(match[1]);
    const payload = verifyCollabToken(token, { secret, expectedNoteId: noteId, nowSec });
    const access = await fetchPermissionFresh(noteId, payload.userId);
    if (!access.canRead) {
      throw new Error('FORBIDDEN');
    }
    return {
      userId: payload.userId,
      noteId,
      docName,
      permission: access.permission,
      // TODO (Task 6 — kiểm tra [6b] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6)
      readOnly: false,
    };
  }

  async function checkCanEditLive(context) {
    const key = &#96;&#36;{context.noteId}:&#36;{context.userId}&#96;;
    let cached = permCache.get(key);
    if (!cached || Date.now() &gt;= cached.expiresAt) {
      cached = await fetchPermissionFresh(context.noteId, context.userId);
    }
    // TODO (Task 6 — kiểm tra [6b] &amp; [6c])
    void cached;
    return true;
  }

  function revokePermission({ noteId, userId }) {
    // TODO (Task 6 — kiểm tra [6c] bằng: node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6)
    void noteId;
    void userId;
    void closeConnections;
  }

  return {
    authenticateConnection,
    checkCanEditLive,
    revokePermission,
    getStats: () =&gt; ({ dbQueryCount, cacheSize: permCache.size }),
  };
}
EOF

cat &gt; chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs &lt;&lt;'EOF'
// chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs
// KHUNG KHỞI ĐẦU — Nhiệm vụ 2 (Bài 8.2 &amp; 8.3)
// Hoàn thành 3 vị trí TODO (2a, 2b, 2c) rồi chạy:
//   node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs
// Cổng sử dụng: 19187-19188 (nằm trong dải 19150-19199).

import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { io as createIoClient } from 'socket.io-client';
import { WebSocketServer, WebSocket } from 'ws';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';

const PORT_EVENT = 19187;
const PORT_WIRE = 19188;

function createSeededRandom(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (s + 0x6d2b79f5) &gt;&gt;&gt; 0;
    let t = Math.imul(s ^ (s &gt;&gt;&gt; 15), 1 | s);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

function waitEvent(emitter, event, timeoutMs = 4000) {
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;Timeout waiting for &#36;{event}&#96;)), timeoutMs);
    emitter.once(event, (...args) =&gt; {
      clearTimeout(t);
      resolve(args.length &lt;= 1 ? args[0] : args);
    });
  });
}

function insertAt(str, pos, ch) {
  const safePos = Math.max(0, Math.min(pos, str.length));
  return str.slice(0, safePos) + ch + str.slice(safePos);
}

// Kịch bản A: Event-based ngây thơ qua Socket.IO (đã viết sẵn để tái hiện sự cố phân kỳ)
async function runNaiveEventExperiment() {
  const httpServer = http.createServer();
  const io = new SocketIOServer(httpServer, { transports: ['websocket'] });

  io.on('connection', (socket) =&gt; {
    socket.join('note:1');
    socket.on('doc:insert', (op) =&gt; {
      setTimeout(() =&gt; {
        socket.to('note:1').emit('doc:insert', op);
      }, 30);
    });
  });

  await new Promise((resolve) =&gt; httpServer.listen(PORT_EVENT, '127.0.0.1', resolve));

  const clientAn = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_EVENT}&#96;, { transports: ['websocket'] });
  const clientBinh = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_EVENT}&#96;, { transports: ['websocket'] });
  await Promise.all([waitEvent(clientAn, 'connect'), waitEvent(clientBinh, 'connect')]);

  try {
    let textAn = 'Hello world';
    let textBinh = 'Hello world';

    const anGotPeer = new Promise((resolve) =&gt; {
      clientAn.once('doc:insert', ({ pos, ch }) =&gt; {
        textAn = insertAt(textAn, pos, ch);
        resolve();
      });
    });
    const binhGotPeer = new Promise((resolve) =&gt; {
      clientBinh.once('doc:insert', ({ pos, ch }) =&gt; {
        textBinh = insertAt(textBinh, pos, ch);
        resolve();
      });
    });

    textAn = insertAt(textAn, 11, '!');
    clientAn.emit('doc:insert', { pos: 11, ch: '!' });

    textBinh = insertAt(textBinh, 11, '?');
    clientBinh.emit('doc:insert', { pos: 11, ch: '?' });

    await Promise.all([anGotPeer, binhGotPeer]);

    let longAn = 'LabFlow';
    let longBinh = 'LabFlow';
    let recvAn = 0;
    let recvBinh = 0;
    const totalPerPeer = 20;

    const doneLong = new Promise((resolve) =&gt; {
      const check = () =&gt; {
        if (recvAn === totalPerPeer &amp;&amp; recvBinh === totalPerPeer) resolve();
      };
      clientAn.on('doc:insert', ({ pos, ch }) =&gt; {
        longAn = insertAt(longAn, pos, ch);
        recvAn++;
        check();
      });
      clientBinh.on('doc:insert', ({ pos, ch }) =&gt; {
        longBinh = insertAt(longBinh, pos, ch);
        recvBinh++;
        check();
      });
    });

    for (let i = 0; i &lt; totalPerPeer; i++) {
      const pos = 3;
      longAn = insertAt(longAn, pos, 'A');
      clientAn.emit('doc:insert', { pos, ch: 'A' });
      longBinh = insertAt(longBinh, pos, 'B');
      clientBinh.emit('doc:insert', { pos, ch: 'B' });
    }
    await doneLong;

    let diffPositions = 0;
    const maxLen = Math.max(longAn.length, longBinh.length);
    for (let i = 0; i &lt; maxLen; i++) {
      if (longAn[i] !== longBinh[i]) diffPositions++;
    }

    return {
      singleAn: textAn,
      singleBinh: textBinh,
      singleConverged: textAn === textBinh,
      batchLenAn: longAn.length,
      batchLenBinh: longBinh.length,
      batchDiffPositions: diffPositions,
      batchConverged: longAn === longBinh,
    };
  } finally {
    clientAn.disconnect();
    clientBinh.disconnect();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }
}

// Kịch bản B: Y.Doc CRDT — chứng minh commute + idempotent
function runYjsCommuteCase(clientIdAn, clientIdBinh, applyOrder) {
  const seedDoc = new Y.Doc();
  seedDoc.clientID = 1;
  seedDoc.getText('content').insert(0, 'Hello world');
  const initialUpdate = Y.encodeStateAsUpdate(seedDoc);

  const docAn = new Y.Doc();
  docAn.clientID = clientIdAn;
  Y.applyUpdate(docAn, initialUpdate);

  const docBinh = new Y.Doc();
  docBinh.clientID = clientIdBinh;
  Y.applyUpdate(docBinh, initialUpdate);

  let updateAn = null;
  let updateBinh = null;
  docAn.once('update', (u) =&gt; { updateAn = u; });
  docBinh.once('update', (u) =&gt; { updateBinh = u; });

  docAn.getText('content').insert(11, '!');
  docBinh.getText('content').insert(11, '?');

  const docServer = new Y.Doc();
  docServer.clientID = 99;
  Y.applyUpdate(docServer, initialUpdate);

  // TODO (Task 2a): Áp updateAn và updateBinh vào docServer theo đúng applyOrder ('An-first' hoặc 'Binh-first'),
  // đồng thời áp updateBinh vào docAn, updateAn vào docBinh,
  // rồi áp lặp fullState = Y.encodeStateAsUpdate(docServer) 2 lần vào docAn để kiểm tra idempotent.
  // Hiện tại khung khởi đầu CHƯA áp update nào nên 3 bản đang lệch nhau!
  void applyOrder;
  void updateBinh;

  const textAn = docAn.getText('content').toString();
  const textBinh = docBinh.getText('content').toString();
  const textServer = docServer.getText('content').toString();

  return {
    textAn,
    textBinh,
    textServer,
    converged: textAn === textBinh &amp;&amp; textBinh === textServer,
    updateAnBytes: updateAn.byteLength,
  };
}

// Kịch bản C: Tombstones, bẫy JSON.stringify(Uint8Array), và Awareness ngoài Y.Doc
function runCostAndTrapExperiment() {
  const CHARS = 2048;

  const docPaste = new Y.Doc();
  docPaste.clientID = 10;
  docPaste.getText('content').insert(0, 'x'.repeat(CHARS));
  const pasteBytes = Y.encodeStateAsUpdate(docPaste).byteLength;

  const rng = createSeededRandom(20260808);
  const docScatter = new Y.Doc({ gc: true });
  docScatter.clientID = 11;
  const txtScatter = docScatter.getText('content');
  for (let i = 0; i &lt; CHARS; i++) {
    const pos = Math.floor(rng() * (txtScatter.length + 1));
    txtScatter.insert(pos, 'a');
  }
  const scatterBytes = Y.encodeStateAsUpdate(docScatter).byteLength;

  // TODO (Task 2b):
  // 1) Tạo docDelGcOn (gc: true, clientID=12) và docDelGcOff (gc: false, clientID=13),
  //    áp trạng thái từ docScatter rồi xoá CHARS - 204 ký tự đầu (chỉ giữ 204 ký tự).
  // 2) Thử "nén sai cách" bằng freshDoc (clientID=20) dựng từ text thuần, cho docDelGcOn chèn 'Z' ở vị trí 0,
  //    áp update đó vào freshDoc và kiểm tra freshDoc có bắt đầu bằng 'Z' hay không.
  // Hiện tại khung khởi đầu trả 0 để bạn tự đo.
  const delGcOnBytes = 0;
  const delGcOffBytes = 0;
  const freshBytes = 0;
  const lateMergedIntoFresh = true;

  const docTrap = new Y.Doc();
  docTrap.clientID = 30;
  docTrap.getText('content').insert(0, 'Bien ban phong lab A102');
  const rawState = Y.encodeStateAsUpdate(docTrap);
  const jsonString = JSON.stringify(rawState);
  let jsonRestoreError = 'none';
  try {
    const brokenDoc = new Y.Doc();
    Y.applyUpdate(brokenDoc, Buffer.from(jsonString, 'utf8'));
  } catch (err) {
    jsonRestoreError = err.message;
  }

  // TODO (Task 2c): Khôi phục đúng vào okDoc từ Buffer.from(rawState) bằng Y.applyUpdate
  const okDoc = new Y.Doc();
  const binaryRestoredText = okDoc.getText('content').toString();

  const awareness = new awarenessProtocol.Awareness(docTrap);
  const beforeDocBytes = Y.encodeStateAsUpdate(docTrap).byteLength;
  awareness.setLocalState({ user: { name: 'An', color: '#2563eb' }, cursor: { pos: 12 } });
  const awarenessBytes = awarenessProtocol.encodeAwarenessUpdate(awareness, [docTrap.clientID]).byteLength;
  const afterDocBytes = Y.encodeStateAsUpdate(docTrap).byteLength;
  awareness.setLocalState(null);
  awareness.destroy();

  return {
    chars: CHARS,
    pasteBytes,
    scatterBytes,
    remainChars: 204,
    delGcOnBytes,
    delGcOffBytes,
    freshBytes,
    lateMergedIntoFresh,
    rawStateBytes: rawState.byteLength,
    jsonBytes: Buffer.byteLength(jsonString, 'utf8'),
    jsonRestoreError,
    binaryRestoredText,
    awarenessBytes,
    docUnchangedByAwareness: beforeDocBytes === afterDocBytes,
  };
}

// Kịch bản D: So sánh byte trên dây của 1 phím gõ Yjs (raw WS binary vs Socket.IO emit)
async function runWireSizeComparison() {
  const doc = new Y.Doc();
  doc.clientID = 50;
  let singleKeyUpdate = null;
  doc.once('update', (u) =&gt; { singleKeyUpdate = u; });
  doc.getText('content').insert(0, 'A');

  const httpServer = http.createServer();
  const io = new SocketIOServer(httpServer, { transports: ['websocket'], destroyUpgrade: false });
  const wsServer = new WebSocketServer({ noServer: true });

  let rawWsWireBytes = 0;
  wsServer.on('connection', (ws) =&gt; {
    ws.on('message', (data) =&gt; {
      rawWsWireBytes = Buffer.isBuffer(data) ? data.byteLength : Buffer.from(data).byteLength;
      ws.send('ok');
    });
  });

  httpServer.on('upgrade', (req, socket, head) =&gt; {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (pathname === '/raw-yjs') {
      wsServer.handleUpgrade(req, socket, head, (ws) =&gt; wsServer.emit('connection', ws, req));
    }
  });

  const ioFrames = [];
  io.engine.on('connection', (rawSocket) =&gt; {
    rawSocket.on('packet', (packet) =&gt; {
      if (packet.type === 'message') {
        if (typeof packet.data === 'string') {
          ioFrames.push({ kind: 'text', bytes: Buffer.byteLength(packet.data, 'utf8') });
        } else if (Buffer.isBuffer(packet.data) || packet.data instanceof Uint8Array) {
          ioFrames.push({ kind: 'binary', bytes: packet.data.byteLength });
        }
      }
    });
  });
  io.on('connection', (socket) =&gt; {
    socket.on('doc:update', (_buf, ack) =&gt; ack?.('ok'));
  });

  await new Promise((resolve) =&gt; httpServer.listen(PORT_WIRE, '127.0.0.1', resolve));

  try {
    const wsClient = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_WIRE}/raw-yjs&#96;);
    await waitEvent(wsClient, 'open');
    const frame = Buffer.concat([Buffer.from([2]), Buffer.from(singleKeyUpdate)]);
    const gotWsAck = waitEvent(wsClient, 'message');
    wsClient.send(frame);
    await gotWsAck;
    wsClient.close();

    const ioClient = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_WIRE}&#96;, { transports: ['websocket'] });
    await waitEvent(ioClient, 'connect');
    ioFrames.length = 0;
    await new Promise((resolve) =&gt; {
      ioClient.emit('doc:update', Buffer.from(singleKeyUpdate), () =&gt; resolve());
    });
    ioClient.disconnect();

    const ioTotalBytes = ioFrames.reduce((sum, f) =&gt; sum + f.bytes, 0);
    return {
      updateBytes: singleKeyUpdate.byteLength,
      rawWsFrameBytes: rawWsWireBytes,
      ioFrameCount: ioFrames.length,
      ioTotalBytes,
      overheadBytes: ioTotalBytes - rawWsWireBytes,
    };
  } finally {
    await new Promise((resolve) =&gt; wsServer.close(() =&gt; resolve()));
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }
}

async function main() {
  const guard = setTimeout(() =&gt; {
    console.error('Qua han 25s, tu thoat.');
    process.exit(1);
  }, 25_000);
  guard.unref();

  console.log('=== [Task 2] DO THUC NGHIEM: EVENT-BASED VS YJS CRDT ===');

  const ev = await runNaiveEventExperiment();
  console.log(
    &#96;[A] Event-based (Socket.IO, 1 phim/ben): An="&#36;{ev.singleAn}" | Binh="&#36;{ev.singleBinh}" | converged=&#36;{ev.singleConverged}&#96;,
  );
  console.log(
    &#96;[A] Event-based (20 phim/ben tai pos=3): lenAn=&#36;{ev.batchLenAn} lenBinh=&#36;{ev.batchLenBinh} | diffPositions=&#36;{ev.batchDiffPositions} | converged=&#36;{ev.batchConverged}&#96;,
  );

  const c1 = runYjsCommuteCase(7, 9, 'An-first');
  const c2 = runYjsCommuteCase(7, 9, 'Binh-first');
  const c3 = runYjsCommuteCase(9, 7, 'An-first');
  const c4 = runYjsCommuteCase(9, 7, 'Binh-first');
  console.log(
    &#96;[B] Y.Doc (An=7,Binh=9, An-first):   text="&#36;{c1.textServer}" | converged=&#36;{c1.converged} | deltaAn=&#36;{c1.updateAnBytes}B&#96;,
  );
  console.log(
    &#96;[B] Y.Doc (An=7,Binh=9, Binh-first): text="&#36;{c2.textServer}" | converged=&#36;{c2.converged} | matchOrder=&#36;{c1.textServer === c2.textServer}&#96;,
  );
  console.log(
    &#96;[B] Y.Doc (An=9,Binh=7, An-first):   text="&#36;{c3.textServer}" | converged=&#36;{c3.converged}&#96;,
  );
  console.log(
    &#96;[B] Y.Doc (An=9,Binh=7, Binh-first): text="&#36;{c4.textServer}" | converged=&#36;{c4.converged} | matchOrder=&#36;{c3.textServer === c4.textServer}&#96;,
  );

  const cost = runCostAndTrapExperiment();
  console.log(
    &#96;[C] CRDT size (&#36;{cost.chars} chars): paste=&#36;{cost.pasteBytes}B | scatter=&#36;{cost.scatterBytes}B | afterDel90%(gc=true)=&#36;{cost.delGcOnBytes}B | afterDel90%(gc=false)=&#36;{cost.delGcOffBytes}B&#96;,
  );
  console.log(
    &#96;[C] Fresh-doc trap: freshBytes=&#36;{cost.freshBytes}B | oldClientLateEditMerged=&#36;{cost.lateMergedIntoFresh}&#96;,
  );
  console.log(
    &#96;[C] JSON trap: rawUint8=&#36;{cost.rawStateBytes}B | jsonString=&#36;{cost.jsonBytes}B | jsonRestoreErr="&#36;{cost.jsonRestoreError}" | binaryRestored="&#36;{cost.binaryRestoredText}"&#96;,
  );
  console.log(
    &#96;[C] Awareness: payload=&#36;{cost.awarenessBytes}B | yDocUnchanged=&#36;{cost.docUnchangedByAwareness}&#96;,
  );

  const wire = await runWireSizeComparison();
  console.log(
    &#96;[D] Wire size (1 keystroke, delta=&#36;{wire.updateBytes}B): rawWsFrame=&#36;{wire.rawWsFrameBytes}B (1 frame) | socketIo=&#36;{wire.ioTotalBytes}B (&#36;{wire.ioFrameCount} frames) | extraOverhead=+&#36;{wire.overheadBytes}B&#96;,
  );
  console.log('=== [Task 2] HOAN TAT ===');
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-8/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-lab-8/giai/kiem-thu.mjs
// Bộ chẩn đoán và kiểm thử nghiệm thu Chương 8 (Tasks 3-6) — KHÔNG SỬA TỆP NÀY.
// Cách chạy từ thư mục gốc workspace:
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose   (Task 1: chẩn đoán lỗi khởi đầu)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3          (Kiểm tra Task 3 — Bài 8.1)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4          (Kiểm tra Task 4 — Bài 8.3)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1        (Kiểm tra Task 5.1 — Debounce + Binary BYTEA + Snapshot)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2        (Kiểm tra Task 5.2 — Save on disconnect + Graceful shutdown)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3        (Kiểm tra Task 5.3 — Redis Pub/Sub 2 worker)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5          (Kiểm tra toàn bộ Task 5 — Bài 8.4)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6          (Kiểm tra Task 6 — Bài 8.5)
//   node chay/io-lab-8/khoi-dau/kiem-thu.mjs all        (Nghiệm thu toàn bộ Tasks 3-6)

import http from 'node:http';
import { io as createIoClient } from 'socket.io-client';
import { WebSocketServer, WebSocket } from 'ws';
import Redis from 'ioredis';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  MSG_SYNC_STEP1,
  MSG_SYNC_STEP2,
  MSG_UPDATE,
  MSG_AWARENESS,
  MSG_AUTH,
  MSG_SYNC_STATUS,
  encodeFrame,
  decodeFrame,
  attachMultiWsGateways,
  createYjsCollabRoom,
  createNotePersistenceManager,
  attachRedisCollabBridge,
  signCollabToken,
  verifyCollabToken,
  createCollabAuthService,
} from './collab-gateway.mjs';

const PORT_TASK3 = 19181;
const PORT_TASK4 = 19182;
const PORT_TASK5_WA = 19183;
const PORT_TASK5_WB = 19184;
const PORT_TASK5_REDIS = 19185;
const PORT_TASK6 = 19186;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function waitUntil(condFn, timeoutMs = 3000, stepMs = 15) {
  return new Promise((resolve) =&gt; {
    const deadline = Date.now() + timeoutMs;
    const tick = () =&gt; {
      if (condFn()) return resolve(true);
      if (Date.now() &gt;= deadline) return resolve(false);
      setTimeout(tick, stepMs);
    };
    tick();
  });
}

function openWsAndFirstMsg(url, timeoutMs = 2000) {
  return new Promise((resolve) =&gt; {
    const ws = new WebSocket(url);
    let settled = false;
    const done = (res) =&gt; {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.terminate(); } catch {}
      resolve(res);
    };
    const timer = setTimeout(() =&gt; done({ ok: false, status: 'timeout', msg: null }), timeoutMs);

    ws.once('unexpected-response', (_req, res) =&gt; {
      done({ ok: false, status: &#96;HTTP_&#36;{res.statusCode}&#96;, msg: null });
    });
    ws.once('error', (err) =&gt; {
      done({ ok: false, status: &#96;ERR:&#36;{err.message}&#96;, msg: null });
    });
    ws.once('message', (data) =&gt; {
      let parsed = null;
      try { parsed = JSON.parse(data.toString()); } catch { parsed = data.toString(); }
      done({ ok: true, status: '101', msg: parsed });
    });
  });
}

// ============================================================================
// TASK 3 (BÀI 8.1) — MULTI-WS SERVER TRÊN MỘT HTTP SERVER
// ============================================================================
async function testTask3() {
  const details = [];

  // Pha A: auth nhanh 0 ms — kiểm 4 endpoint + nâng cấp Socket.IO + exact match /work-docs + 404 đường lạ
  const serverA = http.createServer((_req, res) =&gt; {
    res.writeHead(200);
    res.end('ok');
  });
  const gwA = attachMultiWsGateways(serverA, {
    authenticateDevice: async () =&gt; true,
  });
  await new Promise((r) =&gt; serverA.listen(PORT_TASK3, '127.0.0.1', r));

  let ioUpgradedToWs = false;
  let ioFinalTransport = 'none';
  let ioAckOk = false;
  let notesService = 'none';
  let workDocsService = 'none';
  let deviceService = 'none';
  let unknownStatus = 'none';

  try {
    // 1. Socket.IO mặc định (polling -&gt; upgrade websocket)
    const sock = createIoClient(&#96;http://127.0.0.1:&#36;{PORT_TASK3}&#96;, {
      path: '/socket.io/',
      reconnection: false,
      timeout: 2000,
    });
    const connected = await new Promise((resolve) =&gt; {
      const t = setTimeout(() =&gt; resolve(false), 2000);
      sock.once('connect', () =&gt; { clearTimeout(t); resolve(true); });
      sock.once('connect_error', () =&gt; { clearTimeout(t); resolve(false); });
    });
    if (connected) {
      await waitUntil(() =&gt; sock.io?.engine?.transport?.name === 'websocket', 800);
      ioFinalTransport = sock.io?.engine?.transport?.name || 'unknown';
      ioUpgradedToWs = ioFinalTransport === 'websocket';
      ioAckOk = await new Promise((resolve) =&gt; {
        const t = setTimeout(() =&gt; resolve(false), 800);
        sock.emit('ping:chat', 'xin-chao', (res) =&gt; {
          clearTimeout(t);
          resolve(res?.ok === true &amp;&amp; res?.echo === 'xin-chao');
        });
      });
    }
    sock.disconnect();

    // 2. Ba kênh WS phụ + 1 đường dẫn lạ
    const rNotes = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/notes-collaboration&#96;, 1500);
    notesService = rNotes.ok ? (rNotes.msg?.service ?? 'unknown') : rNotes.status;

    const rWork = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/notes-collaboration/work-docs&#96;, 1500);
    workDocsService = rWork.ok ? (rWork.msg?.service ?? 'unknown') : rWork.status;

    const rDev = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/device-ws&#96;, 1500);
    deviceService = rDev.ok ? (rDev.msg?.service ?? 'unknown') : rDev.status;

    const rUnknown = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/khong-ai-nhan&#96;, 1500);
    unknownStatus = rUnknown.status;
  } finally {
    await gwA.closeAll();
    await new Promise((r) =&gt; serverA.close(() =&gt; r()));
  }

  // Pha B: /device-ws auth chậm 1150 ms (&gt; 1000 ms destroyUpgradeTimeout mặc định của engine.io)
  const serverB = http.createServer((_req, res) =&gt; {
    res.writeHead(200);
    res.end('ok');
  });
  const gwB = attachMultiWsGateways(serverB, {
    authenticateDevice: async () =&gt; {
      await sleep(1150);
      return true;
    },
  });
  await new Promise((r) =&gt; serverB.listen(PORT_TASK3, '127.0.0.1', r));

  let slowDeviceAuthOk = false;
  let slowDeviceStatus = 'none';
  try {
    const rSlow = await openWsAndFirstMsg(&#96;ws://127.0.0.1:&#36;{PORT_TASK3}/device-ws&#96;, 2200);
    slowDeviceAuthOk = rSlow.ok &amp;&amp; rSlow.msg?.service === 'device-ws';
    slowDeviceStatus = rSlow.ok ? '101' : rSlow.status;
  } finally {
    await gwB.closeAll();
    await new Promise((r) =&gt; serverB.close(() =&gt; r()));
  }

  const pass3a = ioUpgradedToWs &amp;&amp; ioAckOk &amp;&amp; notesService === 'notes-collaboration' &amp;&amp; deviceService === 'device-ws';
  const pass3b = workDocsService === 'work-docs';
  const pass3c = slowDeviceAuthOk &amp;&amp; unknownStatus === 'HTTP_404';
  const pass = pass3a &amp;&amp; pass3b &amp;&amp; pass3c;

  details.push(
    &#96;[3a] Socket.IO transport=&#36;{ioFinalTransport} ack=&#36;{ioAckOk} | /notes-collaboration -&gt; &#36;{notesService} | /device-ws -&gt; &#36;{deviceService} | ok=&#36;{pass3a}&#96;,
  );
  details.push(
    &#96;[3b] Exact path match: /notes-collaboration/work-docs -&gt; &#36;{workDocsService} (expected: work-docs) | ok=&#36;{pass3b}&#96;,
  );
  details.push(
    &#96;[3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=&#36;{slowDeviceStatus} | /khong-ai-nhan -&gt; &#36;{unknownStatus} (expected: HTTP_404) | ok=&#36;{pass3c}&#96;,
  );

  return { id: 3, name: 'Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server)', pass, details };
}

// ============================================================================
// TASK 4 (BÀI 8.3) — YJS BINARY SYNC PROTOCOL &amp; AWARENESS
// ============================================================================
async function testTask4() {
  const details = [];

  // Dựng tài liệu ban đầu trên server có sẵn 4096 ký tự
  const seedDoc = new Y.Doc();
  seedDoc.clientID = 1;
  seedDoc.getText('content').insert(0, 'L'.repeat(4096));

  const room = createYjsCollabRoom('note:10', seedDoc);
  const server = http.createServer();
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) =&gt; room.handleConnection(ws));
  server.on('upgrade', (req, socket, head) =&gt; {
    wss.handleUpgrade(req, socket, head, (ws) =&gt; wss.emit('connection', ws, req));
  });
  await new Promise((r) =&gt; server.listen(PORT_TASK4, '127.0.0.1', r));

  // Helper tạo client Yjs nói chuyện bằng binary protocol
  async function connectYjsClient(clientId, preloadedState = null) {
    const doc = new Y.Doc();
    doc.clientID = clientId;
    if (preloadedState) Y.applyUpdate(doc, preloadedState, 'preload');
    const awareness = new awarenessProtocol.Awareness(doc);

    const ws = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_TASK4}/notes-collaboration&#96;);
    await new Promise((resolve, reject) =&gt; {
      ws.once('open', resolve);
      ws.once('error', reject);
    });

    let step2BytesReceived = 0;
    let synced = false;
    let syncStatusAccepted = 0;
    let receivedAwarenessFrames = 0;

    ws.on('message', (raw) =&gt; {
      const frame = decodeFrame(raw);
      if (frame.type === MSG_SYNC_STEP2) {
        step2BytesReceived = raw.byteLength;
        Y.applyUpdate(doc, frame.payload, 'remote');
        synced = true;
      } else if (frame.type === MSG_SYNC_STEP1) {
        const diff = Y.encodeStateAsUpdate(doc, frame.payload);
        if (diff.byteLength &gt; 2) {
          ws.send(encodeFrame(MSG_SYNC_STEP2, diff));
        }
      } else if (frame.type === MSG_UPDATE) {
        Y.applyUpdate(doc, frame.payload, 'remote');
      } else if (frame.type === MSG_AWARENESS) {
        receivedAwarenessFrames++;
        awarenessProtocol.applyAwarenessUpdate(awareness, frame.payload, 'remote');
      } else if (frame.type === MSG_SYNC_STATUS) {
        if (frame.payload[0] === 1) syncStatusAccepted++;
      }
    });

    // Chụp local update gửi lên server
    doc.on('update', (u, origin) =&gt; {
      if (origin === 'remote' || origin === 'preload') return;
      if (ws.readyState === 1) {
        ws.send(encodeFrame(MSG_UPDATE, u));
      }
    });

    // Bắt đầu handshake bằng SyncStep1 (gửi state vector hiện có)
    const sv = Y.encodeStateVector(doc);
    ws.send(encodeFrame(MSG_SYNC_STEP1, sv));
    await waitUntil(() =&gt; synced, 1500);

    return {
      doc,
      awareness,
      ws,
      getStats: () =&gt; ({ step2BytesReceived, synced, syncStatusAccepted, receivedAwarenessFrames }),
      sendAwareness(stateObj) {
        awareness.setLocalState(stateObj);
        const upd = awarenessProtocol.encodeAwarenessUpdate(awareness, [doc.clientID]);
        ws.send(encodeFrame(MSG_AWARENESS, upd));
      },
      close() {
        awareness.destroy();
        ws.close();
      },
    };
  }

  let freshStep2Bytes = 0;
  let reconnectStep2Bytes = 0;
  let binhGotEdit = false;
  let anGotSyncAck = false;
  let binhSawCursor = false;
  let docCleanFromAwareness = false;
  let cursorClearedOnDisconnect = false;

  try {
    // 1. An mở doc lần đầu (state vector rỗng) -&gt; nhận ~4 KB SyncStep2
    const an = await connectYjsClient(70);
    freshStep2Bytes = an.getStats().step2BytesReceived;

    // 2. Bình mở doc đã có bản cache sẵn (chỉ thiếu 0 byte hoặc cực nhỏ) -&gt; SyncStep2 phải nhỏ hơn 100 B!
    const snapshotForBinh = Y.encodeStateAsUpdate(an.doc);
    const binh = await connectYjsClient(80, snapshotForBinh);
    reconnectStep2Bytes = binh.getStats().step2BytesReceived;

    // 3. An gõ thêm "!OK" -&gt; server áp + trả SyncStatus=1 cho An + broadcast binary cho Bình
    an.doc.getText('content').insert(4096, '!OK');
    binhGotEdit = await waitUntil(() =&gt; binh.doc.getText('content').toString().endsWith('!OK'), 1000);
    anGotSyncAck = await waitUntil(() =&gt; an.getStats().syncStatusAccepted &gt;= 1, 500);

    // 4. An gửi Awareness (con trỏ pos=4099) -&gt; Bình thấy qua awareness, Y.Doc KHÔNG bị phình/bẩn!
    const docBytesBeforeAw = Y.encodeStateAsUpdate(room.doc).byteLength;
    an.sendAwareness({ user: { name: 'An' }, cursor: { pos: 4099 } });
    binhSawCursor = await waitUntil(() =&gt; binh.awareness.getStates().get(70)?.cursor?.pos === 4099, 1000);
    const docBytesAfterAw = Y.encodeStateAsUpdate(room.doc).byteLength;
    docCleanFromAwareness =
      docBytesBeforeAw === docBytesAfterAw &amp;&amp; room.doc.getMap('leaked_awareness').size === 0;

    // 5. An đóng kết nối -&gt; awareness của An được dọn khỏi phòng &amp; báo cho Bình
    an.close();
    cursorClearedOnDisconnect = await waitUntil(() =&gt; !binh.awareness.getStates().has(70), 1000);

    binh.close();
  } finally {
    room.destroy();
    await new Promise((r) =&gt; wss.close(() =&gt; r()));
    await new Promise((r) =&gt; server.close(() =&gt; r()));
  }

  const pass4a = freshStep2Bytes &gt; 4000 &amp;&amp; reconnectStep2Bytes &gt; 0 &amp;&amp; reconnectStep2Bytes &lt; 100;
  const pass4b = binhGotEdit &amp;&amp; anGotSyncAck;
  const pass4c = binhSawCursor &amp;&amp; docCleanFromAwareness &amp;&amp; cursorClearedOnDisconnect;
  const pass = pass4a &amp;&amp; pass4b &amp;&amp; pass4c;

  details.push(
    &#96;[4a] SyncStep2 delta: freshClient=&#36;{freshStep2Bytes}B (&gt;4000B) | cachedReconnect=&#36;{reconnectStep2Bytes}B (&lt;100B) | ok=&#36;{pass4a}&#96;,
  );
  details.push(
    &#96;[4b] Update relay: binhReceivedEdit=&#36;{binhGotEdit} | anReceivedSyncStatusAck=&#36;{anGotSyncAck} | ok=&#36;{pass4b}&#96;,
  );
  details.push(
    &#96;[4c] Awareness isolation: binhSawCursor=&#36;{binhSawCursor} | yDocUnpolluted=&#36;{docCleanFromAwareness} | clearedOnClose=&#36;{cursorClearedOnDisconnect} | ok=&#36;{pass4c}&#96;,
  );

  return { id: 4, name: 'Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness)', pass, details };
}

// ============================================================================
// TASK 5 (BÀI 8.4) — PERSISTENCE, SEARCH SNAPSHOT, SHUTDOWN &amp; REDIS MULTI-WORKER
// ============================================================================
async function testTask5(subStep = 'all') {
  const details = [];
  const runPersist = subStep === 'all' || subStep === '5.1' || subStep === '5.2';
  const runDisconnectShutdown = subStep === 'all' || subStep === '5.2';
  const runRedis = subStep === 'all' || subStep === '5.3';

  let savesAfterContinuousTyping = 0;
  let binaryRestoreOk = false;
  let searchSnapshotOk = false;
  let saveOnDisconnectOk = false;
  let shutdownOk = false;

  if (runPersist) {
    // Pha A: Kiểm debounce + maxDebounce + định dạng binary + HTML/text snapshot + non-blocking + disconnect + shutdown
    const savedRecords = [];
    const fakeStore = {
      async save(docName, record) {
        // Giả lập DB write tốn 40 ms
        await sleep(40);
        savedRecords.push({ docName, ...record });
      },
    };

    const docPersist = new Y.Doc();
    docPersist.clientID = 101;
    const roomPersist = createYjsCollabRoom('note:42', docPersist);
    const persistMgr = createNotePersistenceManager({
      docName: 'note:42',
      doc: docPersist,
      store: fakeStore,
      debounceMs: 120,
      maxDebounceMs: 320,
    });

    try {
      // 1) Gõ liên tục 10 phím (cách nhau 50 ms, tổng 500 ms &gt; maxDebounceMs 320 ms)
      // Với debounce=120 / maxDebounce=320: sẽ KHÔNG lưu 10 lần, mà lưu 1 lần ở maxDebounce + 1 lần ở debounce sau khi ngừng!
      const textP = docPersist.getText('content');
      for (let i = 0; i &lt; 10; i++) {
        textP.insert(textP.length, String(i));
        await sleep(50);
      }
      await sleep(220); // Chờ debounce cuối chạy xong + ghi DB 40 ms
      savesAfterContinuousTyping = savedRecords.length;
      const lastAfterContinuous = savedRecords[savedRecords.length - 1] || null;

      // Kiểm khôi phục nhị phân và search snapshot
      if (lastAfterContinuous &amp;&amp; Buffer.isBuffer(lastAfterContinuous.state)) {
        try {
          const restored = new Y.Doc();
          Y.applyUpdate(restored, lastAfterContinuous.state);
          binaryRestoreOk = restored.getText('content').toString() === '0123456789';
        } catch {
          binaryRestoreOk = false;
        }
        searchSnapshotOk =
          lastAfterContinuous.contentText === '0123456789' &amp;&amp;
          lastAfterContinuous.htmlSnapshot === '&lt;p&gt;0123456789&lt;/p&gt;';
      }

      if (runDisconnectShutdown) {
        // 2) Gõ thêm "-END" rồi lập tức đóng kết nối cuối (Save on disconnect trước hạn debounce)
        const savesBeforeDisconnect = savedRecords.length;
        textP.insert(textP.length, '-END');
        await persistMgr.flushNow('disconnect');
        const lastAfterDisconnect = savedRecords[savedRecords.length - 1] || null;
        saveOnDisconnectOk =
          savedRecords.length &gt; savesBeforeDisconnect &amp;&amp;
          lastAfterDisconnect?.contentText === '0123456789-END';

        // 3) Graceful shutdown: closeConnectionsFn phải được gọi TRƯỚC khi tắt
        let closeConnectionsCalled = false;
        textP.insert(textP.length, '!');
        await persistMgr.shutdown(() =&gt; {
          closeConnectionsCalled = true;
          roomPersist.closeConnections(1001, 'Shutdown');
        });
        const lastAfterShutdown = savedRecords[savedRecords.length - 1] || null;
        shutdownOk =
          closeConnectionsCalled &amp;&amp; lastAfterShutdown?.contentText === '0123456789-END!';
      } else {
        await persistMgr.shutdown?.();
      }
    } finally {
      roomPersist.destroy();
    }
  }

  let crossWorkerConverged = false;
  let noEchoLoop = false;
  let workerAText = '';
  let workerBText = '';

  if (runRedis) {
    // Pha B: Multi-worker Redis Pub/Sub thật với 2 worker (19183 &amp; 19184) + Redis tạm (19185)
    const redisProc = await batRedisTam(PORT_TASK5_REDIS);
    const pubA = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });
    const subA = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });
    const pubB = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });
    const subB = new Redis({ host: '127.0.0.1', port: PORT_TASK5_REDIS });

    const docWA = new Y.Doc();
    docWA.clientID = 201;
    const docWB = new Y.Doc();
    docWB.clientID = 202;

    const roomWA = createYjsCollabRoom('note:88', docWA);
    const roomWB = createYjsCollabRoom('note:88', docWB);

    const serverWA = http.createServer();
    const wssWA = new WebSocketServer({ noServer: true });
    wssWA.on('connection', (ws) =&gt; roomWA.handleConnection(ws));
    serverWA.on('upgrade', (req, s, h) =&gt; wssWA.handleUpgrade(req, s, h, (ws) =&gt; wssWA.emit('connection', ws, req)));

    const serverWB = http.createServer();
    const wssWB = new WebSocketServer({ noServer: true });
    wssWB.on('connection', (ws) =&gt; roomWB.handleConnection(ws));
    serverWB.on('upgrade', (req, s, h) =&gt; wssWB.handleUpgrade(req, s, h, (ws) =&gt; wssWB.emit('connection', ws, req)));

    try {
      await new Promise((r) =&gt; serverWA.listen(PORT_TASK5_WA, '127.0.0.1', r));
      await new Promise((r) =&gt; serverWB.listen(PORT_TASK5_WB, '127.0.0.1', r));

      const bridgeA = await attachRedisCollabBridge({
        workerId: 'worker-A',
        docName: 'note:88',
        doc: docWA,
        pubClient: pubA,
        subClient: subA,
        onRemoteUpdate: (u) =&gt; roomWA.broadcastToAll(encodeFrame(MSG_UPDATE, u)),
      });
      const bridgeB = await attachRedisCollabBridge({
        workerId: 'worker-B',
        docName: 'note:88',
        doc: docWB,
        pubClient: pubB,
        subClient: subB,
        onRemoteUpdate: (u) =&gt; roomWB.broadcastToAll(encodeFrame(MSG_UPDATE, u)),
      });

      // Nối An vào Worker A, Bình vào Worker B
      const wsAn = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_TASK5_WA}/notes-collaboration&#96;);
      const wsBinh = new WebSocket(&#96;ws://127.0.0.1:&#36;{PORT_TASK5_WB}/notes-collaboration&#96;);
      await Promise.all([
        new Promise((r) =&gt; wsAn.once('open', r)),
        new Promise((r) =&gt; wsBinh.once('open', r)),
      ]);

      const clientDocAn = new Y.Doc();
      clientDocAn.clientID = 301;
      const clientDocBinh = new Y.Doc();
      clientDocBinh.clientID = 302;

      wsAn.on('message', (raw) =&gt; {
        const f = decodeFrame(raw);
        if (f.type === MSG_SYNC_STEP2 || f.type === MSG_UPDATE) Y.applyUpdate(clientDocAn, f.payload, 'remote');
      });
      wsBinh.on('message', (raw) =&gt; {
        const f = decodeFrame(raw);
        if (f.type === MSG_SYNC_STEP2 || f.type === MSG_UPDATE) Y.applyUpdate(clientDocBinh, f.payload, 'remote');
      });

      clientDocAn.on('update', (u, o) =&gt; {
        if (o !== 'remote') wsAn.send(encodeFrame(MSG_UPDATE, u));
      });
      clientDocBinh.on('update', (u, o) =&gt; {
        if (o !== 'remote') wsBinh.send(encodeFrame(MSG_UPDATE, u));
      });

      // An gõ ở Worker A, Bình gõ ở Worker B
      clientDocAn.getText('content').insert(0, 'An@wA ');
      await waitUntil(() =&gt; clientDocBinh.getText('content').toString().includes('An@wA '), 1200);
      clientDocBinh.getText('content').insert(clientDocBinh.getText('content').length, '+ Binh@wB');

      crossWorkerConverged = await waitUntil(
        () =&gt;
          clientDocAn.getText('content').toString() === 'An@wA + Binh@wB' &amp;&amp;
          clientDocBinh.getText('content').toString() === 'An@wA + Binh@wB',
        1200,
      );
      await sleep(100);
      workerAText = clientDocAn.getText('content').toString();
      workerBText = clientDocBinh.getText('content').toString();

      const sA = bridgeA.getStats();
      const sB = bridgeB.getStats();
      // Nếu không có echo loop: mỗi worker chỉ publish đúng 1 lần và nhận từ Redis đúng 1 lần
      noEchoLoop =
        sA.publishedCount === 1 &amp;&amp;
        sA.appliedFromRedisCount === 1 &amp;&amp;
        sB.publishedCount === 1 &amp;&amp;
        sB.appliedFromRedisCount === 1;

      wsAn.close();
      wsBinh.close();
      await bridgeA.close();
      await bridgeB.close();
    } finally {
      roomWA.destroy();
      roomWB.destroy();
      await new Promise((r) =&gt; wssWA.close(() =&gt; r()));
      await new Promise((r) =&gt; wssWB.close(() =&gt; r()));
      await new Promise((r) =&gt; serverWA.close(() =&gt; r()));
      await new Promise((r) =&gt; serverWB.close(() =&gt; r()));
      pubA.disconnect();
      subA.disconnect();
      pubB.disconnect();
      subB.disconnect();
      await redisProc.tat();
    }
  }

  const pass5a = savesAfterContinuousTyping &gt;= 2 &amp;&amp; savesAfterContinuousTyping &lt;= 3;
  const pass5b = binaryRestoreOk &amp;&amp; searchSnapshotOk;
  const pass5c = saveOnDisconnectOk &amp;&amp; shutdownOk;
  const pass5d = crossWorkerConverged &amp;&amp; noEchoLoop;

  if (runPersist) {
    details.push(
      &#96;[5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=&#36;{savesAfterContinuousTyping} (expected: 2..3, khong phai 10) | ok=&#36;{pass5a}&#96;,
    );
    details.push(
      &#96;[5b] Binary BYTEA + Search snapshot: binaryRestoreOk=&#36;{binaryRestoreOk} | htmlAndTextSnapshotOk=&#36;{searchSnapshotOk} | ok=&#36;{pass5b}&#96;,
    );
  }
  if (runDisconnectShutdown) {
    details.push(
      &#96;[5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=&#36;{saveOnDisconnectOk} | closeBeforeShutdown=&#36;{shutdownOk} | ok=&#36;{pass5c}&#96;,
    );
  }
  if (runRedis) {
    details.push(
      &#96;[5d] Redis Pub/Sub 2 workers: An@wA="&#36;{workerAText}" | Binh@wB="&#36;{workerBText}" | converged=&#36;{crossWorkerConverged} | noEchoLoop=&#36;{noEchoLoop} | ok=&#36;{pass5d}&#96;,
    );
  }

  if (subStep === '5.1') {
    return { id: '5.1', name: 'Task 5.1 (Bai 8.4 — Debounce, Binary BYTEA &amp; Search snapshot)', pass: pass5a &amp;&amp; pass5b, details };
  }
  if (subStep === '5.2') {
    return { id: '5.2', name: 'Task 5.2 (Bai 8.4 — Save on disconnect &amp; Graceful shutdown)', pass: pass5a &amp;&amp; pass5b &amp;&amp; pass5c, details };
  }
  if (subStep === '5.3') {
    return { id: '5.3', name: 'Task 5.3 (Bai 8.4 — Redis Pub/Sub 2 workers)', pass: pass5d, details };
  }

  const pass = pass5a &amp;&amp; pass5b &amp;&amp; pass5c &amp;&amp; pass5d;
  return { id: 5, name: 'Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker)', pass, details };
}

// ============================================================================
// TASK 6 (BÀI 8.5) — TWO-STAGE AUTH, READ/WRITE, TTL CACHE &amp; REVOKE
// ============================================================================
async function testTask6() {
  const details = [];
  const SECRET = 'labflow-sprint8-test-secret';

  // Bảng quyền trong RAM (giả lập Prisma Note + NoteShare)
  const shareTable = new Map([
    ['1:7', { canRead: true, canEdit: true, permission: 'owner' }], // An (owner note:1)
    ['1:9', { canRead: true, canEdit: false, permission: 'viewer' }], // Chi (viewer note:1)
    ['1:10', { canRead: true, canEdit: true, permission: 'editor' }], // Binh (editor note:1 -&gt; sẽ bị revoke)
  ]);

  const room = createYjsCollabRoom('note:1');
  const authService = createCollabAuthService({
    secret: SECRET,
    ttlMs: 400, // Cache 400 ms (tương đương 5000 ms ở production)
    resolveNoteAccess: async (noteId, userId) =&gt; {
      return shareTable.get(&#96;&#36;{noteId}:&#36;{userId}&#96;) ?? { canRead: false, canEdit: false, permission: 'none' };
    },
    closeConnections: (docName, code, reason) =&gt; {
      if (docName === room.docName) room.closeConnections(code, reason);
    },
  });

  // 1) Kiểm verifyCollabToken: token của note:1 KHÔNG ĐƯỢC mở note:2
  const anTokenNote1 = signCollabToken({ userId: 7, noteId: 1 }, SECRET, 300);
  let wrongNoteBlocked = false;
  try {
    verifyCollabToken(anTokenNote1, { secret: SECRET, expectedNoteId: 2 });
  } catch (err) {
    wrongNoteBlocked = err.message === 'TOKEN_NOTE_MISMATCH';
  }

  let expiredBlocked = false;
  const expiredToken = signCollabToken({ userId: 7, noteId: 1 }, SECRET, -10);
  try {
    verifyCollabToken(expiredToken, { secret: SECRET, expectedNoteId: 1 });
  } catch (err) {
    expiredBlocked = err.message === 'TOKEN_EXPIRED';
  }

  // Dựng server WS có two-stage auth
  const server = http.createServer();
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', async (req, socket, head) =&gt; {
    const url = new URL(req.url || '/', 'http://localhost');
    const docName = url.searchParams.get('doc') || '';
    const token = url.searchParams.get('token') || '';
    try {
      const ctx = await authService.authenticateConnection({ token, docName });
      wss.handleUpgrade(req, socket, head, (ws) =&gt; {
        ws.collabCtx = ctx;
        wss.emit('connection', ws, req);
      });
    } catch {
      socket.write('HTTP/1.1 403 Forbidden&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
    }
  });

  wss.on('connection', (ws) =&gt; {
    const ctx = ws.collabCtx;
    const modeBuf = Buffer.from(ctx.readOnly ? 'readonly' : 'read-write', 'utf8');
    ws.send(encodeFrame(MSG_AUTH, modeBuf));

    room.handleConnection(ws, {
      beforeUpdate: async () =&gt; authService.checkCanEditLive(ctx),
    });
  });

  await new Promise((r) =&gt; server.listen(PORT_TASK6, '127.0.0.1', r));

  function openAuthClient(userId, docName) {
    return new Promise((resolve) =&gt; {
      const tok = signCollabToken({ userId, noteId: 1 }, SECRET, 300);
      const ws = new WebSocket(
        &#96;ws://127.0.0.1:&#36;{PORT_TASK6}/notes-collaboration?doc=&#36;{encodeURIComponent(docName)}&amp;token=&#36;{encodeURIComponent(tok)}&#96;,
      );
      const doc = new Y.Doc();
      doc.clientID = userId;
      let authMode = null;
      let rejectedCount = 0;
      let acceptedCount = 0;
      let closeCode = null;

      ws.once('unexpected-response', (_req, res) =&gt; {
        resolve({ ok: false, httpStatus: res.statusCode });
      });
      ws.on('close', (code) =&gt; {
        closeCode = code;
      });
      ws.on('message', (raw) =&gt; {
        const f = decodeFrame(raw);
        if (f.type === MSG_AUTH) {
          authMode = Buffer.from(f.payload).toString('utf8');
        } else if (f.type === MSG_SYNC_STATUS) {
          if (f.payload[0] === 1) acceptedCount++;
          else rejectedCount++;
        } else if (f.type === MSG_UPDATE || f.type === MSG_SYNC_STEP2) {
          Y.applyUpdate(doc, f.payload, 'remote');
        }
      });
      ws.once('open', async () =&gt; {
        await waitUntil(() =&gt; authMode !== null, 800);
        resolve({
          ok: true,
          ws,
          doc,
          sendEdit(ch) {
            let delta = null;
            doc.once('update', (u) =&gt; { delta = u; });
            doc.getText('content').insert(doc.getText('content').length, ch);
            if (ws.readyState === 1 &amp;&amp; delta) {
              ws.send(encodeFrame(MSG_UPDATE, delta));
            }
          },
          getStats: () =&gt; ({ authMode, rejectedCount, acceptedCount, closeCode }),
          close: () =&gt; { try { ws.close(); } catch {} },
        });
      });
    });
  }

  let strangerRejected = false;
  let viewerMode = 'none';
  let viewerEditRejected = false;
  let serverHasViewerChar = true;
  let dbHitsForFiveEdits = 999;
  let binhCloseCode = null;
  let anCloseCode = null;
  let leakedAfterRevoke = 999;
  let binhReconnectRejected = false;

  try {
    // 2) Người lạ (userId 99 không có share) bị chặn 403
    const stranger = await openAuthClient(99, 'note:1');
    strangerRejected = !stranger.ok &amp;&amp; stranger.httpStatus === 403;

    // 3) An (owner) &amp; Chi (viewer) mở note:1
    const an = await openAuthClient(7, 'note:1');
    const chi = await openAuthClient(9, 'note:1');
    viewerMode = chi.ok ? chi.getStats().authMode : 'err';

    // Chi (viewer) cố gõ "V" -&gt; server phải từ chối SyncStatus=0 và KHÔNG áp "V" vào server doc
    chi.sendEdit('V');
    await sleep(80);
    viewerEditRejected = chi.getStats().rejectedCount &gt;= 1;
    serverHasViewerChar = room.doc.getText('content').toString().includes('V');

    // 4) Bình (editor) nối vào và gõ 5 phím liên tiếp trong &lt; 400 ms -&gt; TTL cache giúp KHÔNG tăng dbQueryCount thêm 5 lần!
    const binh = await openAuthClient(10, 'note:1');
    const dbBeforeFive = authService.getStats().dbQueryCount;
    for (const ch of ['H', 'E', 'L', 'L', 'O']) {
      binh.sendEdit(ch);
      await sleep(15);
    }
    await waitUntil(() =&gt; room.doc.getText('content').toString().includes('HELLO'), 800);
    dbHitsForFiveEdits = authService.getStats().dbQueryCount - dbBeforeFive;

    // 5) Thu hồi quyền Bình (xoá khỏi shareTable + revokePermission) -&gt; phải đóng kết nối mã 4205 ngay lập tức
    shareTable.delete('1:10');
    authService.revokePermission({ noteId: 1, userId: 10 });

    await waitUntil(() =&gt; binh.getStats().closeCode !== null &amp;&amp; an.getStats().closeCode !== null, 800);
    binhCloseCode = binh.getStats().closeCode;
    anCloseCode = an.getStats().closeCode;

    // Bình cố gửi thêm 3 ký tự sau thu hồi -&gt; 0 ký tự lọt vào server doc
    const textBeforeLeak = room.doc.getText('content').toString();
    for (const ch of ['X', 'Y', 'Z']) {
      binh.sendEdit(ch);
    }
    await sleep(80);
    const textAfterLeak = room.doc.getText('content').toString();
    leakedAfterRevoke = textAfterLeak.length - textBeforeLeak.length;

    // Bình thử nối lại sau khi bị gỡ share -&gt; bị từ chối HTTP 403
    const binhRetry = await openAuthClient(10, 'note:1');
    binhReconnectRejected = !binhRetry.ok &amp;&amp; binhRetry.httpStatus === 403;

    an.close();
    chi.close();
    binh.close();
  } finally {
    room.destroy();
    await new Promise((r) =&gt; wss.close(() =&gt; r()));
    await new Promise((r) =&gt; server.close(() =&gt; r()));
  }

  const pass6a = wrongNoteBlocked &amp;&amp; expiredBlocked &amp;&amp; strangerRejected;
  const pass6b = viewerMode === 'readonly' &amp;&amp; viewerEditRejected &amp;&amp; !serverHasViewerChar;
  const pass6c =
    dbHitsForFiveEdits === 0 &amp;&amp;
    binhCloseCode === 4205 &amp;&amp;
    anCloseCode === 4205 &amp;&amp;
    leakedAfterRevoke === 0 &amp;&amp;
    binhReconnectRejected;
  const pass = pass6a &amp;&amp; pass6b &amp;&amp; pass6c;

  details.push(
    &#96;[6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=&#36;{wrongNoteBlocked} | expiredBlocked=&#36;{expiredBlocked} | stranger403=&#36;{strangerRejected} | ok=&#36;{pass6a}&#96;,
  );
  details.push(
    &#96;[6b] Read vs Write: viewerMode=&#36;{viewerMode} | viewerEditRejected=&#36;{viewerEditRejected} | serverDocHasViewerChar=&#36;{serverHasViewerChar} | ok=&#36;{pass6b}&#96;,
  );
  details.push(
    &#96;[6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=&#36;{dbHitsForFiveEdits} (cached=0) | closeCodes(An=&#36;{anCloseCode},Binh=&#36;{binhCloseCode},expected=4205) | leakedAfterRevoke=&#36;{leakedAfterRevoke} | reconnect403=&#36;{binhReconnectRejected} | ok=&#36;{pass6c}&#96;,
  );

  return { id: 6, name: 'Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke)', pass, details };
}

// ============================================================================
// ĐIỀU PHỐI CHẠY
// ============================================================================
async function main() {
  const guard = setTimeout(() =&gt; {
    console.error('Qua han 25s, tu thoat.');
    process.exit(1);
  }, 25_000);
  guard.unref();

  const arg = (process.argv[2] || 'all').toLowerCase();
  const runners = {
    '3': testTask3,
    '4': testTask4,
    '5': () =&gt; testTask5('all'),
    '5.1': () =&gt; testTask5('5.1'),
    '5.2': () =&gt; testTask5('5.2'),
    '5.3': () =&gt; testTask5('5.3'),
    '6': testTask6,
  };

  let targets = [];
  if (arg === 'all' || arg === 'diagnose') {
    targets = ['3', '4', '5', '6'];
  } else if (runners[arg]) {
    targets = [arg];
  } else {
    console.log('Cach dung: node kiem-thu.mjs [diagnose | 3 | 4 | 5 | 5.1 | 5.2 | 5.3 | 6 | all]');
    process.exit(2);
  }

  if (arg === 'diagnose') {
    console.log('=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 8 (CHUONG 8) ===');
  } else if (arg === 'all') {
    console.log('=== NGHIEM THU TOAN BO LAB CHUONG 8 (Tasks 3-6) ===');
  }

  let passed = 0;
  for (const key of targets) {
    const res = await runners[key]();
    console.log(&#96;&#92;n--- &#36;{res.name}: &#36;{res.pass ? 'PASS' : 'FAIL'} ---&#96;);
    for (const line of res.details) {
      console.log(&#96;  &#36;{line}&#96;);
    }
    if (res.pass) passed++;
  }

  if (arg === 'diagnose') {
    console.log(&#96;&#92;n=== TONG KET CHAN DOAN: &#36;{passed}/&#36;{targets.length} nhiem vu PASS ===&#96;);
    process.exit(0);
  }

  if (arg === 'all') {
    console.log(&#96;&#92;n=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{targets.length} nhiem vu PASS ===&#96;);
  }
  process.exit(passed === targets.length ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>

<p><strong>Bước 1 — Lấy bộ khởi đầu, cài <code>redis-server</code> và cài các gói npm:</strong> Khối 📦 ở trên đã tạo thư mục gốc <code>lab-io-8/</code> với <code>chay/io-lab-8/khoi-dau/</code> và tệp trợ giúp dùng chung <code>cong-cu/redis-tam.mjs</code> đúng cấu trúc (<code>kiem-thu.mjs</code> import đường dẫn tương đối <code>../../../cong-cu/redis-tam.mjs</code>). Giờ hãy cài <code>redis-server</code> và cài đúng các phiên bản thư viện dưới đây, sau đó luôn chạy mọi lệnh từ <strong>thư mục gốc workspace</strong>. Bạn chỉ sửa <code>chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> (Nhiệm vụ 3–6) — tuyệt đối không sửa <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash"># 1) Cài redis-server (bỏ qua nếu 'redis-server --version' đã chạy được):
#    - macOS:          brew install redis
#    - Ubuntu/Debian:  sudo apt update &amp;&amp; sudo apt install -y redis-server
#    - Windows:        cài WSL2 (Ubuntu), chạy 'sudo apt install -y redis-server' và làm bài lab này trong WSL

# 2) Tại thư mục gốc workspace, cài các gói đúng phiên bản (hoặc chạy 'npm install' nếu đã có package.json):
npm init -y &amp;&amp; npm i yjs@13.6.32 y-protocols@1.0.7 ws@8.21.2 socket.io@4.8.3 socket.io-client@4.8.3 ioredis@5.11.1

# 3) Kiểm tra phiên bản Node, Redis và các tệp khởi đầu:
node -v
redis-server --version
ls -la chay/io-lab-8/khoi-dau cong-cu/redis-tam.mjs

# Cây thư mục workspace (luôn chạy từ thư mục gốc workspace):
# ./
# ├── cong-cu/redis-tam.mjs        (tệp bật/tắt redis-server tạm tại chỗ ở cổng 19185)
# └── chay/io-lab-8/khoi-dau/
#     ├── do-crdt-vs-event.mjs     (Khung Nhiệm vụ 2 có 3 chỗ TODO — cổng 19187-19188, SỬA Ở NHIỆM VỤ 2)
#     ├── collab-gateway.mjs       (Gateway Sprint 8 có lỗi cài sẵn — SỬA Ở NHIỆM VỤ 3-6)
#     └── kiem-thu.mjs             (Bộ chẩn đoán &amp; nghiệm thu — cổng 19181-19186, không sửa)</code></pre>

<p><strong>Bước 2 — Xác định vị trí các hàm cần chẩn đoán trước khi chạy Nhiệm vụ 1:</strong> Mở tệp <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> trong trình soạn thảo và ghi nhớ hàm nào ứng với nhiệm vụ nào — <em>chưa</em> sửa dòng nào vội để Nhiệm vụ 1 giúp bạn tự chẩn đoán nguyên nhân từ output lỗi thật:</p>
<pre><code class="language-javascript">// Tệp cần đọc &amp; sửa ở Nhiệm vụ 3-6: chay/io-lab-8/khoi-dau/collab-gateway.mjs
// Hằng số khung nhị phân dùng chung (đã viết sẵn):
//   MSG_SYNC_STEP1 = 0, MSG_SYNC_STEP2 = 1, MSG_UPDATE = 2,
//   MSG_AWARENESS  = 3, MSG_AUTH       = 4, MSG_SYNC_STATUS = 5
//   encodeFrame(type, payload) / decodeFrame(raw)
//
// Các hàm export theo từng nhiệm vụ:
//   Nhiệm vụ 3 -&gt; attachMultiWsGateways(httpServer, options)
//   Nhiệm vụ 4 -&gt; createYjsCollabRoom(docName, initialDoc)
//   Nhiệm vụ 5 -&gt; createNotePersistenceManager({ docName, doc, store, debounceMs, maxDebounceMs })  // 5.1 &amp; 5.2
//              -&gt; attachRedisCollabBridge({ workerId, docName, doc, pubClient, subClient, onRemoteUpdate, prefix })  // 5.3
//   Nhiệm vụ 6 -&gt; verifyCollabToken(token, { secret, expectedNoteId, nowSec })
//              -&gt; createCollabAuthService({ secret, resolveNoteAccess, ttlMs, closeConnections })</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán toàn bộ 4 nhóm sự cố Sprint 8 trước khi sửa một dòng mã nào</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm (và lúc OJT), bạn không bao giờ lao vào sửa mã theo cảm tính — bạn phải tái hiện được triệu chứng trước và gắn từng dòng <code>FAIL</code> với đúng nguyên lý giao thức đã học ở <a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">Bài 8.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">Bài 8.5</a>.</p>
<p><strong>Việc phải làm:</strong> Chạy bộ chẩn đoán trên tệp khởi đầu nguyên trạng, rồi ghi chú lại từng dòng thất bại (<code>3a–3c</code>, <code>4a–4c</code>, <code>5a–5d</code>, <code>6a–6c</code>) ứng với dòng lỗi nào trong <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code>.</p>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (mã khởi đầu nguyên trạng):</strong></p>
<div class="out">=== [Task 1] CHAN DOAN 4 NHOM SU CO SPRINT 8 (CHUONG 8) ===

--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): FAIL ---
  [3a] Socket.IO transport=polling ack=true | /notes-collaboration -&gt; HTTP_400 | /device-ws -&gt; device-ws | ok=false
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; HTTP_400 (expected: work-docs) | ok=false
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_400 (expected: HTTP_404) | ok=false

--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): FAIL ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=4114B (&lt;100B) | ok=false
  [4b] Update relay: binhReceivedEdit=false | anReceivedSyncStatusAck=false | ok=false
  [4c] Awareness isolation: binhSawCursor=false | yDocUnpolluted=false | clearedOnClose=true | ok=false

--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): FAIL ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=10 (expected: 2..3, khong phai 10) | ok=false
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=false | htmlAndTextSnapshotOk=false | ok=false
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=false | closeBeforeShutdown=false | ok=false
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA " | Binh@wB="+ Binh@wB" | converged=false | noEchoLoop=false | ok=false

--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): FAIL ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=false | expiredBlocked=true | stranger403=true | ok=false
  [6b] Read vs Write: viewerMode=read-write | viewerEditRejected=false | serverDocHasViewerChar=true | ok=false
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=null,Binh=null,expected=4205) | leakedAfterRevoke=3 | reconnect403=true | ok=false

=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p><strong>Hãy quan sát kỹ <code>[3a]</code> và <code>[3c]</code>:</strong> Vì sao <code>/device-ws</code> hiện báo <code>device-ws</code> và <code>status=101</code> trong khi cả <code>/notes-collaboration</code> lẫn <code>/khong-ai-nhan</code> đều nhận <code>HTTP_400</code> còn Socket.IO kẹt ở <code>polling</code>? Ghi lại giả thuyết nguyên nhân gốc cho từng dòng từ <code>[3a]</code> tới <code>[6c]</code> trước khi sửa mã — làm xong bạn có thể tự đối chiếu với bảng đáp án trong mục <em>Lời giải tham khảo</em>.</p>
<p><strong>Đạt khi:</strong> Bạn thấy đúng <code>0/4 nhiem vu PASS</code> và giải thích được nguyên nhân gốc cho từng mục từ <code>3a</code> tới <code>6c</code>.</p>

<h4>Nhiệm vụ 2 — Đo thực nghiệm Event-based Socket.IO vs. Yjs CRDT, tombstones, bẫy JSON và chi phí byte trên dây</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi đề xuất dựng thêm một giao thức riêng song song với Socket.IO, kỹ sư phải tự tay đo thấy giới hạn của cách cũ và cái giá phải trả của cách mới (<a href="/courses/socket-io/learn?lessonSlug=io-8-2-crdt">Bài 8.2</a> &amp; <a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">Bài 8.3</a>).</p>
<p><strong>Việc phải làm:</strong> Chạy thử tệp khởi đầu <code>chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> trước để xem chỗ nào đang thiếu số đo, rồi hoàn thành 3 chỗ <code>TODO</code> (<code>2a</code>, <code>2b</code>, <code>2c</code>):</p>
<ol>
<li><code>TODO (Task 2a)</code> trong <code>runYjsCommuteCase</code>: áp <code>updateAn</code> và <code>updateBinh</code> vào <code>docServer</code> theo đúng thứ tự <code>applyOrder</code> (<code>'An-first'</code> hoặc <code>'Binh-first'</code>), áp chéo <code>updateBinh</code> vào <code>docAn</code> và <code>updateAn</code> vào <code>docBinh</code>, rồi áp lặp <code>Y.encodeStateAsUpdate(docServer)</code> thêm 2 lần vào <code>docAn</code> để kiểm chứng tính lũy đẳng (idempotent — áp lại không đổi kết quả).</li>
<li><code>TODO (Task 2b)</code> trong <code>runCostAndTrapExperiment</code>: dựng <code>docDelGcOn</code> (<code>{ gc: true }</code>, <code>clientID = 12</code>) và <code>docDelGcOff</code> (<code>{ gc: false }</code>, <code>clientID = 13</code>), áp trạng thái từ <code>docScatter</code>, xoá <code>CHARS - 204</code> ký tự từ vị trí <code>0</code> và đo kích thước <code>Y.encodeStateAsUpdate(...).byteLength</code> của cả hai. Sau đó thử "nén sai cách" bằng cách dựng <code>freshDoc</code> (<code>clientID = 20</code>) từ chuỗi text thuần, cho <code>docDelGcOn</code> chèn thêm <code>'Z'</code> ở vị trí <code>0</code>, áp update đó vào <code>freshDoc</code> và kiểm tra xem <code>freshDoc</code> có nhận được <code>'Z'</code> hay không.</li>
<li><code>TODO (Task 2c)</code> trong <code>runCostAndTrapExperiment</code>: khôi phục đúng vào <code>okDoc</code> từ nhị phân bằng <code>Y.applyUpdate(okDoc, Buffer.from(rawState))</code>.</li>
</ol>
<pre><code class="language-bash"># 1) Chạy bản khởi đầu trước để thấy những số đo chưa hoàn thiện:
node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs

# 2) Sau khi điền xong TODO 2a, 2b, 2c, so khớp từng byte với tệp chuẩn (macOS / Linux / WSL):
node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs 2&gt;/dev/null | diff -u - chay/io-lab-8/giai/task2-do-crdt-vs-event.txt; echo $?

# 3) Trên Windows CMD (không có diff và 2&gt;/dev/null — hoặc chạy lệnh #2 bên trong WSL):
#    node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs &gt; task2-out.txt 2&gt;nul
#    fc task2-out.txt chay&#92;io-lab-8&#92;giai&#92;task2-do-crdt-vs-event.txt</code></pre>
<p><strong>Output bản khởi đầu nguyên trạng (trước khi bạn sửa — KHÔNG phải bản đích để so khớp; để ý <code>converged=false</code>, <code>0B</code> và <code>binaryRestored=""</code>):</strong></p>
<div class="out">=== [Task 2] DO THUC NGHIEM: EVENT-BASED VS YJS CRDT ===
[A] Event-based (Socket.IO, 1 phim/ben): An="Hello world?!" | Binh="Hello world!?" | converged=false
[A] Event-based (20 phim/ben tai pos=3): lenAn=47 lenBinh=47 | diffPositions=40 | converged=false
[B] Y.Doc (An=7,Binh=9, An-first):   text="Hello world" | converged=false | deltaAn=10B
[B] Y.Doc (An=7,Binh=9, Binh-first): text="Hello world" | converged=false | matchOrder=true
[B] Y.Doc (An=9,Binh=7, An-first):   text="Hello world" | converged=false
[B] Y.Doc (An=9,Binh=7, Binh-first): text="Hello world" | converged=false | matchOrder=true
[C] CRDT size (2048 chars): paste=2065B | scatter=17451B | afterDel90%(gc=true)=0B | afterDel90%(gc=false)=0B
[C] Fresh-doc trap: freshBytes=0B | oldClientLateEditMerged=true
[C] JSON trap: rawUint8=39B | jsonString=312B | jsonRestoreErr="contentRefs[(info &amp; binary.BITS5)] is not a function" | binaryRestored=""
[C] Awareness: payload=64B | yDocUnchanged=true
[D] Wire size (1 keystroke, delta=17B): rawWsFrame=18B (1 frame) | socketIo=65B (2 frames) | extraOverhead=+47B
=== [Task 2] HOAN TAT ===</div>
<p><strong>Output đích cần đạt (nội dung tệp chuẩn <code>chay/io-lab-8/giai/task2-do-crdt-vs-event.txt</code> — script sau khi sửa phải khớp từng byte với khối NÀY):</strong></p>
<div class="out">=== [Task 2] DO THUC NGHIEM: EVENT-BASED VS YJS CRDT ===
[A] Event-based (Socket.IO, 1 phim/ben): An="Hello world?!" | Binh="Hello world!?" | converged=false
[A] Event-based (20 phim/ben tai pos=3): lenAn=47 lenBinh=47 | diffPositions=40 | converged=false
[B] Y.Doc (An=7,Binh=9, An-first):   text="Hello world!?" | converged=true | deltaAn=10B
[B] Y.Doc (An=7,Binh=9, Binh-first): text="Hello world!?" | converged=true | matchOrder=true
[B] Y.Doc (An=9,Binh=7, An-first):   text="Hello world?!" | converged=true
[B] Y.Doc (An=9,Binh=7, Binh-first): text="Hello world?!" | converged=true | matchOrder=true
[C] CRDT size (2048 chars): paste=2065B | scatter=17451B | afterDel90%(gc=true)=16147B | afterDel90%(gc=false)=17991B
[C] Fresh-doc trap: freshBytes=221B | oldClientLateEditMerged=false
[C] JSON trap: rawUint8=39B | jsonString=312B | jsonRestoreErr="contentRefs[(info &amp; binary.BITS5)] is not a function" | binaryRestored="Bien ban phong lab A102"
[C] Awareness: payload=64B | yDocUnchanged=true
[D] Wire size (1 keystroke, delta=17B): rawWsFrame=18B (1 frame) | socketIo=65B (2 frames) | extraOverhead=+47B
=== [Task 2] HOAN TAT ===</div>
<p><strong>Những con số này chứng minh điều gì:</strong> Chỉ cần 1 phím gõ đồng thời mỗi bên, cách event-based trên Socket.IO đã rẽ đôi (<code>"Hello world?!"</code> vs. <code>"Hello world!?"</code>), còn 20 phím gõ lệch nhau tới 40/47 vị trí. Với Yjs, cả hai thứ tự áp đều hội tụ hệt nhau (khi hai ký tự có cùng gốc trái, <code>clientID</code> nhỏ hơn đứng trước). Nhưng CRDT không miễn phí: 2.048 ký tự gõ rải rác nặng tới <code>17451B</code>, xoá 90% chỉ còn 204 ký tự vẫn nặng <code>16147B</code> do tombstone (ngay cả khi bật <code>gc=true</code>); nếu "nén ẩu" bằng cách dựng <code>Y.Doc</code> mới từ chữ thuần thì client giữ bản cũ gõ tiếp sẽ bị rơi ngoài (<code>oldClientLateEditMerged=false</code>); <code>JSON.stringify(Uint8Array)</code> làm phình <code>39B</code> lên <code>312B</code> và nổ lỗi lúc đọc lại; còn bọc một delta 17 B qua Socket.IO tốn <code>65B</code> trên 2 khung thay vì <code>18B</code> trên 1 khung raw WS.</p>
<p><strong>Đạt khi:</strong> So sánh output Nhiệm vụ 2 của bạn với <code>chay/io-lab-8/giai/task2-do-crdt-vs-event.txt</code> không có dòng lệch nào và <code>diff -u</code> trả mã <code>0</code> trên macOS/Linux/WSL (hoặc <code>fc</code> báo không có khác biệt trên Windows), khớp đúng khối đích phía trên (<code>converged=true</code> ở cả 4 lượt Yjs, <code>afterDel90%(gc=true)=16147B</code>, <code>oldClientLateEditMerged=false</code>, <code>binaryRestored="Bien ban phong lab A102"</code>).</p>

<h4>Nhiệm vụ 3 — Vá định tuyến 4 WebSocket server trên cùng một HTTP server (Bài 8.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Các ứng dụng Node.js production như cuongthai.com chỉ mở một cổng duy nhất sau Nginx và chia luồng cho Socket.IO, Yjs cộng tác và raw WS thiết bị thông qua sự kiện <code>httpServer.on('upgrade')</code> (<a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">Bài 8.1</a>).</p>
<p><strong>Việc phải làm:</strong> Mở hàm <code>attachMultiWsGateways</code> trong <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code>, chẩn đoán nguyên nhân ba dòng lỗi bên dưới và sửa cách định tuyến nhiều WebSocket cho tới khi cả ba dòng chuyển từ <code>FAIL</code> sang <code>PASS</code>:</p>
<ol>
<li><strong>Làm xanh <code>[3a]</code>:</strong> Hiện tại Socket.IO kẹt ở <code>transport=polling</code> còn <code>/notes-collaboration</code> trả <code>HTTP_400</code>. Sửa cách gắn chung trên HTTP server để Socket.IO nâng lên <code>websocket</code> (kèm <code>ack=true</code>) và cả <code>/notes-collaboration</code> lẫn <code>/device-ws</code> đều nối sạch sẽ.</li>
<li><strong>Làm xanh <code>[3b]</code>:</strong> Hiện tại <code>/notes-collaboration/work-docs</code> trả <code>HTTP_400</code> (hoặc đi nhầm sang <code>notes-collaboration</code> sau khi sửa <code>[3a]</code>). Đảm bảo đường này vào đúng <code>work-docs</code> còn <code>/notes-collaboration</code> vẫn vào <code>notes-collaboration</code>.</li>
<li><strong>Làm xanh <code>[3c]</code>:</strong> Gọi <code>authenticateDevice(req)</code> khi nâng cấp <code>/device-ws</code> (nếu không hợp lệ trả <code>HTTP 401</code>). Để ý điều xảy ra khi xác thực thiết bị chậm <code>1.150 ms</code> (&gt; 1.000 ms): giữ cho nó vẫn mở được với <code>status=101</code>, đồng thời trả <code>HTTP_404</code> sạch sẽ cho đường dẫn lạ <code>/khong-ai-nhan</code> mà không làm rò socket.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): PASS ---
  [3a] Socket.IO transport=websocket ack=true | /notes-collaboration -&gt; notes-collaboration | /device-ws -&gt; device-ws | ok=true
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; work-docs (expected: work-docs) | ok=true
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_404 (expected: HTTP_404) | ok=true</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 3</code> thoát mã <code>0</code> và <code>PASS</code> cả <code>[3a]</code>, <code>[3b]</code>, <code>[3c]</code> (Socket.IO nâng lên <code>websocket</code>, <code>/work-docs</code> tới đúng <code>work-docs</code>, xác thực thiết bị chậm 1.150 ms mở thành công <code>101</code>, và <code>/khong-ai-nhan</code> trả <code>HTTP_404</code>).</p>

<h4>Nhiệm vụ 4 — Cài đặt giao thức đồng bộ nhị phân Yjs &amp; tách biệt Awareness (Bài 8.3)</h4>
<p><strong>Vì sao làm bước này:</strong> Hiểu rõ bốn loại khung nhị phân (<code>SyncStep1</code>, <code>SyncStep2</code>, <code>Update</code>, <code>Awareness</code>) giúp bạn tự chẩn đoán bão băng thông lúc nối lại và lỗi phình tài liệu trên mọi server Yjs/Hocuspocus (<a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">Bài 8.3</a>).</p>
<p><strong>Việc phải làm:</strong> Mở hàm <code>createYjsCollabRoom</code> trong <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> và sửa ba triệu chứng lỗi cho tới khi <code>[4a]</code>, <code>[4b]</code> và <code>[4c]</code> cùng xanh:</p>
<ol>
<li><strong>Làm xanh <code>[4a]</code>:</strong> Hiện tại client nối lại dù đã có bản cache vẫn bị gửi lại toàn bộ <code>cachedReconnect=4114B</code> thay vì chỉ nhận phần thiếu. Sửa nhánh <code>MSG_SYNC_STEP1</code> để client mới vẫn nhận đủ tài liệu (<code>&gt;4000B</code>), client nối lại có cache chỉ nhận phần thiếu (<code>&lt;100B</code>), và server cũng gửi ngược state vector của mình cho client.</li>
<li><strong>Làm xanh <code>[4b]</code>:</strong> Hiện tại <code>binhReceivedEdit=false</code> và <code>anReceivedSyncStatusAck=false</code>. Sửa nhánh <code>MSG_UPDATE</code> / <code>MSG_SYNC_STEP2</code> để tôn trọng hook tuỳ chọn <code>beforeUpdate(ws)</code> (từ chối sửa trái phép bằng <code>MSG_SYNC_STATUS</code> <code>[0]</code> mà không đụng vào <code>doc</code>, hoặc đóng mã <code>4403</code> khi gặp lỗi <code>err.code === 'ACCESS_REVOKED'</code>), trả <code>MSG_SYNC_STATUS</code> <code>[1]</code> cho update hợp lệ và chuyển tiếp delta cho các peer khác trong phòng.</li>
<li><strong>Làm xanh <code>[4c]</code>:</strong> Hiện tại <code>binhSawCursor=false</code> và <code>yDocUnpolluted=false</code>. Giữ trạng thái con trỏ/hiện diện tạm (<code>MSG_AWARENESS</code>) hoàn toàn bên ngoài <code>Y.Doc</code>, phát tới các peer khác, và dọn sạch trạng thái của client đó khi socket đóng lại (<code>clearedOnClose=true</code>).</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): PASS ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=3B (&lt;100B) | ok=true
  [4b] Update relay: binhReceivedEdit=true | anReceivedSyncStatusAck=true | ok=true
  [4c] Awareness isolation: binhSawCursor=true | yDocUnpolluted=true | clearedOnClose=true | ok=true</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 4</code> thoát mã <code>0</code> với <code>cachedReconnect=3B</code> (giảm hơn 1.370 lần băng thông so với gửi lại cả tài liệu!), <code>binhReceivedEdit=true</code>, <code>yDocUnpolluted=true</code> và <code>clearedOnClose=true</code>.</p>

<h4>Nhiệm vụ 5 — Xây lớp lưu trữ debounce + maxDebounce, snapshot tìm kiếm, tắt máy tử tế &amp; Redis Pub/Sub 2 worker (Bài 8.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <code>Y.Doc</code> nằm trong RAM. Lưu mỗi phím gõ sẽ giết PostgreSQL, lưu JSON sẽ phá hỏng định dạng nhị phân, quên <code>closeConnections()</code> làm mỗi lần deploy treo 8 giây rồi ép thoát mã 1 (như cuongthai.com trước commit <code>ce69e2c7f</code>), còn chạy 2 worker thiếu Redis Pub/Sub sẽ chia người dùng thành hai ốc đảo tách biệt (<a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">Bài 8.4</a>).</p>
<p><strong>Việc phải làm (chia thành 3 chặng nhỏ — xong chặng nào chạy kiểm ngay chặng đó):</strong> Mở <code>createNotePersistenceManager</code> và <code>attachRedisCollabBridge</code> trong <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code> rồi làm xanh dần <code>[5a]–[5d]</code> theo ba bước:</p>
<ol>
<li><strong>Chặng 5.1 — Gom lưu debounce + nhị phân BYTEA &amp; snapshot tìm kiếm (làm xanh <code>[5a]</code> &amp; <code>[5b]</code>):</strong> Hiện tại gõ 10 phím trong <code>500 ms</code> gây ra <code>dbWrites=10</code>, còn dữ liệu lưu xuống làm hỏng cả <code>binaryRestoreOk=false</code> lẫn <code>htmlAndTextSnapshotOk=false</code>. Trong <code>createNotePersistenceManager</code>, gom các lượt sửa cục bộ liên tiếp bằng cả <code>debounceMs</code> lẫn <code>maxDebounceMs</code> trên một hàng đợi lưu bất đồng bộ tuần tự (chỉ còn <code>2..3</code> lần ghi thay vì <code>10</code>), lưu trạng thái nhị phân khôi phục nguyên vẹn sang <code>Y.Doc</code> mới, và xuất đủ <code>contentText</code> cùng <code>htmlSnapshot</code> (<code>&lt;p&gt;...&lt;/p&gt;</code> đã escape HTML). Kiểm tra ngay bằng <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1</code> tới khi <code>[5a]</code> và <code>[5b]</code> cùng <code>PASS</code>.</li>
<li><strong>Chặng 5.2 — Lưu khi người cuối ngắt kết nối &amp; tắt máy tử tế (làm xanh <code>[5c]</code>):</strong> Hiện tại <code>saveOnDisconnect=false</code> và <code>closeBeforeShutdown=false</code>. Hoàn thiện <code>flushNow(reason)</code> và <code>shutdown(closeConnectionsFn)</code> để đoạn gõ ngay trước lúc người cuối rời phòng được ghi xuống lập tức, còn lúc tắt server phải đóng các kết nối cộng tác đang mở <em>trước</em> khi xả nốt bản ghi cuối và gỡ listener. Kiểm tra bằng <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2</code> tới khi <code>[5a]</code>, <code>[5b]</code> và <code>[5c]</code> cùng xanh.</li>
<li><strong>Chặng 5.3 — Cầu nối Redis Pub/Sub 2 worker (làm xanh <code>[5d]</code>):</strong> Hiện tại Worker A (<code>19183</code>) và Worker B (<code>19184</code>) tách biệt hoàn toàn (<code>converged=false</code>, <code>noEchoLoop=false</code>). Hoàn thiện <code>attachRedisCollabBridge</code> để thay đổi cục bộ đồng bộ qua Redis Pub/Sub (Redis tạm ở cổng <code>19185</code>) bằng dữ liệu nhị phân nguyên vẹn mà không gây vòng lặp echo, đồng thời dọn sạch trong <code>close()</code>. Lưu ý rằng Redis Pub/Sub là giao nhận <strong>at-most-once</strong> (tối đa một lần): nó chỉ phát sóng trực tiếp giữa các worker đang kết nối tốt, còn độ bền và việc bắt kịp sau sự cố rớt mạng Redis vẫn phải dựa vào lớp DB và bắt tay <code>SyncStep1</code>/<code>SyncStep2</code> của Yjs. Kiểm tra bằng <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3</code>, rồi chạy <code>node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5</code> để nghiệm thu chung cả <code>[5a]–[5d]</code>.</li>
</ol>
<pre><code class="language-bash"># Chạy riêng từng chặng ngay khi làm xong:
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.1   # làm xanh [5a] và [5b] trước (chưa cần bật Redis)
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.2   # làm xanh [5c] đồng thời giữ xanh [5a]-[5b]
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5.3   # làm xanh [5d] (tự bật Redis tạm ở cổng 19185)
node chay/io-lab-8/khoi-dau/kiem-thu.mjs 5     # kiểm tra trọn bộ Nhiệm vụ 5 ([5a]-[5d])</code></pre>
<p><strong>Output mong đợi (<code>kiem-thu.mjs 5</code>):</strong></p>
<div class="out">--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): PASS ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=2 (expected: 2..3, khong phai 10) | ok=true
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=true | htmlAndTextSnapshotOk=true | ok=true
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=true | closeBeforeShutdown=true | ok=true
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA + Binh@wB" | Binh@wB="An@wA + Binh@wB" | converged=true | noEchoLoop=true | ok=true</div>
<p><strong>Lưu ý dao động giữa các máy:</strong> Tuỳ lịch hẹn giờ CPU trên máy bạn, <code>dbWrites</code> ở <code>[5a]</code> có thể là <code>2</code> hoặc <code>3</code> — cả hai đều đạt (bộ kiểm chấp nhận <code>2..3</code>, miễn không phải <code>10</code>).</p>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 5</code> thoát mã <code>0</code> và <code>PASS</code> cả <code>[5a]–[5d]</code> (với <code>dbWrites</code> ở <code>[5a]</code> bằng <code>2</code> hoặc <code>3</code>, không phải <code>10</code>), kể cả đồng bộ 2 worker thật qua Redis tạm ở cổng <code>19185</code> với <code>noEchoLoop=true</code>.</p>

<h4>Nhiệm vụ 6 — Áp xác thực hai tầng, phân quyền đọc/ghi, bộ đệm TTL &amp; thu hồi quyền tức thì (Bài 8.5)</h4>
<p><strong>Vì sao làm bước này:</strong> Khác với JWT kiểm một lần lúc connect ở Socket.IO, server soạn thảo cộng tác phải phân quyền cho <em>từng tài liệu</em> và phân biệt rõ <code>viewer</code> với <code>editor</code> theo thời gian thực mà không làm cạn pool cơ sở dữ liệu (<a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">Bài 8.5</a>).</p>
<p><strong>Việc phải làm:</strong> Mở <code>verifyCollabToken</code> và <code>createCollabAuthService</code> trong <code>chay/io-lab-8/khoi-dau/collab-gateway.mjs</code>, vá cả ba dòng lỗi bảo mật bên dưới rồi chạy kiểm thử Nhiệm vụ 6 và bộ nghiệm thu toàn bài:</p>
<ol>
<li><strong>Làm xanh <code>[6a]</code>:</strong> Hiện tại <code>wrongNoteBlocked=false</code> — token hợp lệ cấp cho <code>note:1</code> vẫn mở được <code>note:2</code>. Siết chặt xác minh token (so sánh chữ ký hằng thời gian, kiểm loại token, hạn dùng và ràng buộc chặt với <code>expectedNoteId</code> bằng lỗi <code>'TOKEN_NOTE_MISMATCH'</code>) đồng thời chặn token hết hạn và người lạ bằng <code>HTTP 403</code>.</li>
<li><strong>Làm xanh <code>[6b]</code>:</strong> Hiện tại <code>viewerMode=read-write</code>, <code>viewerEditRejected=false</code> và <code>serverDocHasViewerChar=true</code>. Đảm bảo người dùng chỉ-xem mở kết nối ở chế độ <code>readonly</code> và mọi lệnh sửa từ họ bị từ chối ở phía server mà không đụng vào <code>Y.Doc</code>.</li>
<li><strong>Làm xanh <code>[6c]</code>:</strong> Hiện tại <code>closeCodes(An=null,Binh=null,expected=4205)</code> và <code>leakedAfterRevoke=3</code>. Giữ các lượt kiểm quyền sống đọc từ cache TTL (<code>dbHitsFor5Edits=0</code>), và làm cho thao tác thu hồi quyền lập tức đóng các kết nối đang mở bằng mã <code>4205</code> sao cho 0 ký tự lọt sau thu hồi (<code>leakedAfterRevoke=0</code>) và lần nối lại nhận <code>HTTP 403</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-8/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-8/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 6):</strong></p>
<div class="out">--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): PASS ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=true | expiredBlocked=true | stranger403=true | ok=true
  [6b] Read vs Write: viewerMode=readonly | viewerEditRejected=true | serverDocHasViewerChar=false | ok=true
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=4205,Binh=4205,expected=4205) | leakedAfterRevoke=0 | reconnect403=true | ok=true</div>
<p><strong>Output mong đợi (nghiệm thu toàn bộ — <code>all</code>):</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 8 (Tasks 3-6) ===

--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): PASS ---
  [3a] Socket.IO transport=websocket ack=true | /notes-collaboration -&gt; notes-collaboration | /device-ws -&gt; device-ws | ok=true
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; work-docs (expected: work-docs) | ok=true
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_404 (expected: HTTP_404) | ok=true

--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): PASS ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=3B (&lt;100B) | ok=true
  [4b] Update relay: binhReceivedEdit=true | anReceivedSyncStatusAck=true | ok=true
  [4c] Awareness isolation: binhSawCursor=true | yDocUnpolluted=true | clearedOnClose=true | ok=true

--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): PASS ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=2 (expected: 2..3, khong phai 10) | ok=true
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=true | htmlAndTextSnapshotOk=true | ok=true
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=true | closeBeforeShutdown=true | ok=true
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA + Binh@wB" | Binh@wB="An@wA + Binh@wB" | converged=true | noEchoLoop=true | ok=true

--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): PASS ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=true | expiredBlocked=true | stranger403=true | ok=true
  [6b] Read vs Write: viewerMode=readonly | viewerEditRejected=true | serverDocHasViewerChar=false | ok=true
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=4205,Binh=4205,expected=4205) | leakedAfterRevoke=0 | reconnect403=true | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Đạt khi:</strong> Lệnh <code>kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát với mã <code>0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Truyền <code>{ server, path }</code> vào <code>new WebSocketServer</code> khi chạy chung HTTP server với Socket.IO.</strong> Triệu chứng: <code>/device-ws</code> vẫn chạy bình thường, nhưng Socket.IO âm thầm tụt về HTTP long-polling mãi mãi còn <code>/notes-collaboration</code> nổ <code>HTTP 400</code>. Nguyên nhân: thư viện <code>ws</code> tự gắn một listener <code>'upgrade'</code> ghi <code>400 Bad Request</code> và đóng socket cho mọi URL không khớp <code>path</code> của nó trước khi engine.io hay Hocuspocus kịp nâng cấp. Cách sửa: mọi WebSocketServer phụ đều phải khởi tạo bằng <code>{ noServer: true }</code> và điều phối bằng so khớp đúng <code>pathname</code> trong một listener <code>httpServer.on('upgrade')</code> chung.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên hạn chót ẩn 1.000 ms <code>destroyUpgrade</code> của engine.io.</strong> Triệu chứng: xác thực bất đồng bộ trên <code>/device-ws</code> chậm 1,15 giây (vd lúc pool Prisma bận) bị rớt đột ngột với <code>socket hang up</code> ở mốc ~1.005 ms dù code thiết bị đã đặt timeout 8 giây. Nguyên nhân: tầng <code>engine.io</code> bên dưới Socket.IO mặc định bật <code>destroyUpgrade: true, destroyUpgradeTimeout: 1000</code> và tự ý huỷ mọi socket upgrade chưa được ghi gì sau 1 giây. Cách sửa: đặt <code>destroyUpgrade: false</code> cho Socket.IO <em>và</em> tự viết nhánh trả <code>HTTP 404</code> + <code>socket.destroy()</code> cho các đường dẫn lạ để không bị rò rỉ kết nối treo.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bão lặp vô hạn (echo storm) trên Redis Pub/Sub VÀ hiểu nhầm Pub/Sub không bao giờ mất gói.</strong> Triệu chứng 1 (echo storm): gõ một ký tự trên Worker A làm hai worker bắn qua bắn lại không dừng, CPU và băng thông Redis tăng vọt vì áp update từ Redis lại kích hoạt <code>doc.on('update')</code> trên Worker B. Cách sửa: gắn nhãn <code>Y.applyUpdate(doc, bytes, 'redis')</code>, bỏ qua <code>origin === 'redis'</code> trước khi publish, và loại bỏ ngay gói mang đúng <code>workerId</code> của mình. Triệu chứng 2 (lệch tài liệu âm thầm khi chớp mạng Redis): Redis Pub/Sub vốn là giao nhận <strong>at-most-once</strong> (bắn-và-quên, không lưu lại lịch sử). Nếu <code>subClient</code> trên Worker B tạm mất kết nối tới Redis, mọi update Worker A phát trong lúc đó sẽ bị Worker B bỏ lỡ vĩnh viễn; tài liệu chỉ tự hội tụ lại khi client nối lại và bắt tay <code>SyncStep1</code>/<code>SyncStep2</code> (hoặc worker nạp lại trạng thái đã lưu từ DB).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên tách khối <code>location</code> riêng hoặc quên header <code>Upgrade</code> / <code>Connection</code> trên Nginx (Bài 8.1).</strong> Triệu chứng: mã Node.js qua sạch Nhiệm vụ 3 ở máy local, nhưng khi đưa ra sau Nginx thì <code>/notes-collaboration</code> và <code>/device-ws</code> trả <code>HTTP 400</code> còn Socket.IO kẹt mãi ở <code>polling</code>. Nguyên nhân: <code>Upgrade</code> và <code>Connection</code> là các header theo từng chặng (hop-by-hop) của HTTP/1.1 nên mặc định Nginx cắt bỏ nếu không chuyển tiếp tường minh. Cách sửa: giống <code>nginx/nginx.conf</code> ở Bài 8.1, cấu hình một khối <code>location</code> riêng cho từng đường dẫn WebSocket (<code>/socket.io/</code>, <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, <code>/device-ws</code>) kèm <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Upgrade $http_upgrade;</code> và <code>proxy_set_header Connection "upgrade";</code> (xem thêm <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5 Proxy WebSocket</a>).</p></div>

<ul>
<li><strong>Lưu <code>JSON.stringify(Y.encodeStateAsUpdate(doc))</code> vào SQL:</strong> Triệu chứng: kích thước bản ghi phình gấp ~8 lần (<code>39B</code> &rarr; <code>312B</code>) và <code>Y.applyUpdate</code> nổ lỗi lúc nạp lại. Cách sửa: luôn lưu nhị phân thuần <code>Buffer.from(Y.encodeStateAsUpdate(doc))</code> vào cột <code>BYTEA</code>/<code>Bytes</code>, còn <code>htmlSnapshot</code>/<code>contentText</code> lưu ở cột riêng cho tìm kiếm.</li>
<li><strong>Thu hồi quyền trong DB nhưng quên đá kết nối WebSocket đang mở:</strong> Triệu chứng: người vừa bị gỡ quyền vẫn gõ lọt thêm chữ trong nhiều giây (thậm chí mãi mãi nếu cache thiếu TTL). Cách sửa: thu hồi quyền BẮT BUỘC làm đủ hai bước — xoá mục cache quyền VÀ chủ động gọi <code>closeConnections('note:' + noteId, 4205, 'Reset Connection')</code> (lưu ý ở cụm nhiều worker, các worker khác dựa vào vòng kiểm TTL 5 s hoặc một kênh Redis revoke chung).</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự sửa từng nhiệm vụ trước. Chỉ mở Gợi ý 1 khi kẹt, rồi mới tới Gợi ý 2 và Gợi ý 3.</p>

<details><summary>Gợi ý 1 — Câu hỏi dẫn dắt cho Nhiệm vụ 2–6</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Những tính chất toán học nào của update CRDT bảo đảm hai tài liệu luôn ra cùng một chuỗi dù update tới ngược thứ tự hay bị áp lặp hai lần? Và vì sao việc dựng một <code>Y.Doc</code> hoàn toàn mới từ chuỗi văn bản thuần lại khiến bản sửa offline từ client cũ không gộp được?</li>
<li><strong>Nhiệm vụ 3:</strong> Khi một WebSocket server phụ gắn thẳng vào HTTP server thay vì dùng chung một bộ điều phối upgrade, điều gì xảy ra với các yêu cầu nâng cấp dành cho đường dẫn khác? Vì sao kiểm tra tiền tố đường dẫn lại định tuyến nhầm đường con, và hạn giờ ẩn 1 giây nào bên trong tầng engine của Socket.IO có thể cắt ngang quá trình xác thực chậm?</li>
<li><strong>Nhiệm vụ 4:</strong> <code>encodeStateAsUpdate</code> nhận tham số thứ hai để làm gì? Vì sao các khung vị trí con trỏ tạm thời không nên nằm bên trong <code>Y.Doc</code>, và điều gì cần làm với trạng thái con trỏ của một client khi kết nối của họ đóng lại?</li>
<li><strong>Nhiệm vụ 5:</strong> Hai bộ hẹn giờ phối hợp với nhau thế nào để vừa gom các đợt gõ nhanh thành một lần ghi DB, vừa ép lưu định kỳ khi người dùng gõ liên tục? Vì sao biến <code>Uint8Array</code> thành JSON lại làm hỏng dữ liệu nhị phân Yjs? Và khi hai worker dùng chung một kênh Redis Pub/Sub, làm sao tránh việc một worker phát ngược trở lại đúng bản cập nhật nó vừa nhận?</li>
<li><strong>Nhiệm vụ 6:</strong> Trường thông tin nào trong token cộng tác ràng buộc token đó với đúng một tài liệu duy nhất thay vì mở được tài liệu khác? Sau khi xoá quyền người dùng trong cơ sở dữ liệu, hai thứ gì đang nằm trong RAM server vẫn cho phép tab đang mở của họ tiếp tục gửi phím gõ?</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Tên API chính xác, tuỳ chọn và các bẫy biên cần tránh</summary>
<ul>
<li><strong>Nhiệm vụ 3 (<code>attachMultiWsGateways</code>):</strong> Dùng <code>new WebSocketServer({ noServer: true })</code> cho cả 3 gateway ngoài Socket.IO, so khớp chính xác <code>pathname === ...</code> trong một listener <code>httpServer.on('upgrade')</code> chung, và truyền <code>destroyUpgrade: false</code> vào <code>SocketIOServer</code>. Sau <code>await authenticateDevice(req)</code>, nhớ kiểm <code>if (socket.destroyed) return;</code> trước khi gọi <code>deviceWss.handleUpgrade</code>. Với đường lạ, ghi <code>'HTTP/1.1 404 Not Found&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n'</code> rồi <code>socket.destroy()</code>.</li>
<li><strong>Nhiệm vụ 4 (<code>createYjsCollabRoom</code>):</strong> Trong <code>MSG_SYNC_STEP1</code>, gọi <code>Y.encodeStateAsUpdate(doc, frame.payload)</code> để chỉ tính phần diff còn thiếu, rồi gửi ngược <code>MSG_SYNC_STEP1</code> mang <code>Y.encodeStateVector(doc)</code>. Với Awareness, theo dõi các ID thuộc về một <code>ws</code> bằng cách so tập <code>awareness.getStates().keys()</code> trước và sau <code>awarenessProtocol.applyAwarenessUpdate(awareness, frame.payload, ws)</code>; lúc <code>ws.on('close')</code>, gọi <code>awarenessProtocol.removeAwarenessStates(awareness, [...ids], ws)</code> rồi phát <code>awarenessProtocol.encodeAwarenessUpdate(awareness, [...ids])</code>.</li>
<li><strong>Nhiệm vụ 5 (<code>createNotePersistenceManager</code> &amp; <code>attachRedisCollabBridge</code>):</strong> Dùng hai hẹn giờ (<code>debounceTimer</code> reset mỗi phím; <code>maxTimer</code> không reset cho tới khi flush) đẩy vào chuỗi promise <code>saveQueue</code>, và lưu <code>Buffer.from(Y.encodeStateAsUpdate(doc))</code>. Với <code>ioredis</code>, BẮT BUỘC lắng nghe sự kiện <code>subClient.on('messageBuffer', (chBuf, msgBuf) =&gt; ...)</code> để nhận <code>Buffer</code> nhị phân nguyên vẹn (dùng sự kiện chuỗi <code>'message'</code> sẽ làm hỏng byte Yjs do ép UTF-8!), gắn origin <code>'redis'</code> khi áp từ xa và gắn tiền tố <code>workerId</code> vào gói publish để lọc echo.</li>
<li><strong>Nhiệm vụ 6 (<code>verifyCollabToken</code> &amp; <code>createCollabAuthService</code>):</strong> Kiểm <code>payload.kind === 'note-collaboration'</code> và <code>payload.noteId !== expectedNoteId</code> (ném <code>'TOKEN_NOTE_MISMATCH'</code>) cùng <code>crypto.timingSafeEqual</code>. Đặt <code>readOnly: !access.canEdit</code> trong <code>authenticateConnection</code>; khi <code>checkCanEditLive</code> thấy <code>!access.canRead</code>, gắn <code>err.code = 'ACCESS_REVOKED'</code> trước khi <code>throw</code> để nhánh <code>MSG_UPDATE</code> ở Nhiệm vụ 4 đóng socket bằng mã <code>4403</code> thay vì chỉ trả <code>SyncStatus=0</code>. Trong <code>revokePermission</code>, thực hiện cả <code>permCache.delete(&#96;&#36;{noteId}:&#36;{userId}&#96;)</code> lẫn <code>closeConnections(&#96;note:&#36;{noteId}&#96;, 4205, 'Reset Connection')</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung mã cốt lõi (gần lời giải)</summary>
<pre><code class="language-javascript">// Khuôn cho Nhiệm vụ 4a (diff SyncStep2 theo state vector):
const missingDiff = Y.encodeStateAsUpdate(doc, frame.payload);
ws.send(encodeFrame(MSG_SYNC_STEP2, missingDiff));
ws.send(encodeFrame(MSG_SYNC_STEP1, Y.encodeStateVector(doc)));

// Khuôn cho Nhiệm vụ 5a/5b (debounce + maxDebounce + hàng đợi bất đồng bộ):
const onUpdate = (_u, origin) =&gt; {
  if (origin === 'load-from-db' || origin === 'redis') return;
  dirty = true;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() =&gt; void enqueuePersist('debounce'), debounceMs);
  if (!maxTimer) maxTimer = setTimeout(() =&gt; void enqueuePersist('maxDebounce'), maxDebounceMs);
};

// Khuôn cho Nhiệm vụ 5d (gói nhị phân Redis chống echo loop):
const envelope = Buffer.concat([Buffer.from([workerIdBuf.byteLength]), workerIdBuf, Buffer.from(update)]);
void pubClient.publish(channel, envelope);
// Trong subClient.on('messageBuffer', (chBuf, msgBuf) =&gt; ...):
const idLen = msgBuf[0];
const senderId = msgBuf.subarray(1, 1 + idLen).toString('utf8');
if (senderId === workerId) return;
const updateBytes = new Uint8Array(msgBuf.subarray(1 + idLen));
Y.applyUpdate(doc, updateBytes, 'redis');
onRemoteUpdate?.(updateBytes);</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán đúng nguyên nhân gốc cả 4 nhóm sự cố Sprint 8</td><td>1</td><td>Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu (<code>0/4 PASS</code>) và nối được <code>3a–6c</code> với Bài 8.1–8.5.</td></tr>
<tr><td>Nhiệm vụ 2 — Đo Event-based vs. Yjs CRDT, tombstones, bẫy JSON &amp; byte trên dây</td><td>1.5</td><td><code>node chay/io-lab-8/khoi-dau/do-crdt-vs-event.mjs</code> khớp từng dòng với <code>giai/task2-do-crdt-vs-event.txt</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — Định tuyến 4 WS trên 1 HTTP server (<code>noServer</code>, exact path, <code>destroyUpgrade: false</code>)</td><td>1.5</td><td><code>kiem-thu.mjs 3</code> thoát mã <code>0</code> và <code>PASS</code> cả <code>[3a]</code>, <code>[3b]</code>, <code>[3c]</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Giao thức nhị phân Yjs (diff <code>SyncStep2</code>, relay <code>Update</code>, tách <code>Awareness</code>)</td><td>2</td><td><code>kiem-thu.mjs 4</code> thoát mã <code>0</code> với <code>cachedReconnect=3B</code>, <code>yDocUnpolluted=true</code>, <code>clearedOnClose=true</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Persistence (debounce/maxDebounce, BYTEA + search snapshot, shutdown) &amp; Redis 2 worker</td><td>2</td><td><code>kiem-thu.mjs 5</code> thoát mã <code>0</code> với <code>dbWrites=2..3</code>, <code>binaryRestoreOk=true</code>, <code>converged=true</code>, <code>noEchoLoop=true</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Xác thực 2 tầng, token gắn note, chặn viewer, TTL cache &amp; thu hồi (<code>4205</code>)</td><td>2</td><td><code>kiem-thu.mjs 6</code> và <code>kiem-thu.mjs all</code> thoát mã <code>0</code> với <code>4/4 nhiem vu PASS</code> và <code>leakedAfterRevoke=0</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mọi script chỉ dùng cổng <code>19181–19188</code> và thoát sạch, không để sót tiến trình nền.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Tệp chạy hoàn chỉnh được lưu tại <code>chay/io-lab-8/giai/do-crdt-vs-event.mjs</code> và <code>chay/io-lab-8/giai/collab-gateway.mjs</code>. Hãy đối chiếu bảng đáp án Nhiệm vụ 1 và các quyết định thiết kế dưới đây với cách làm của bạn.</p>

<p><strong>1. Đáp án mẫu Nhiệm vụ 1 — Triệu chứng &rarr; Nguyên nhân gốc &rarr; Bài nền (<code>3a–6c</code>):</strong></p>
<table>
<thead><tr><th>Mục</th><th>Triệu chứng đo được (<code>diagnose</code>)</th><th>Nguyên nhân gốc trong mã khởi đầu</th><th>Bài nền</th></tr></thead>
<tbody>
<tr><td><code>[3a]</code></td><td>Socket.IO kẹt ở <code>polling</code>; <code>/notes-collaboration</code> trả <code>HTTP_400</code></td><td><code>deviceWss</code> khởi tạo bằng <code>{ server: httpServer, path: '/device-ws' }</code> tự gắn listener <code>'upgrade'</code> bắn <code>400</code> cho mọi đường không khớp.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a></td></tr>
<tr><td><code>[3b]</code></td><td><code>/notes-collaboration/work-docs</code> trả <code>HTTP_400</code> (hoặc rơi vào <code>notes-collaboration</code>)</td><td>Nhánh upgrade dùng <code>pathname.startsWith('/notes-collaboration')</code> thay vì so khớp chính xác, và thiếu nhánh riêng cho <code>/notes-collaboration/work-docs</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a></td></tr>
<tr><td><code>[3c]</code></td><td><code>/khong-ai-nhan</code> trả <code>HTTP_400</code> (và sau khi vá <code>3a</code>, auth chậm 1.150 ms bị cắt ở 1.000 ms)</td><td><code>SocketIOServer</code> thiếu <code>destroyUpgrade: false</code> (engine.io huỷ socket upgrade sau 1.000 ms) và thiếu nhánh tự trả <code>HTTP 404</code> cho đường lạ.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a></td></tr>
<tr><td><code>[4a]</code></td><td><code>cachedReconnect=4114B</code> (tải lại trọn tài liệu)</td><td><code>MSG_SYNC_STEP1</code> bỏ qua <code>frame.payload</code> (state vector client), gọi <code>Y.encodeStateAsUpdate(doc)</code> không tham số diff, và không gửi ngược <code>MSG_SYNC_STEP1</code> từ server.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3</a></td></tr>
<tr><td><code>[4b]</code></td><td><code>binhReceivedEdit=false</code>, <code>anReceivedSyncStatusAck=false</code></td><td><code>MSG_UPDATE</code> bỏ qua <code>beforeUpdate</code>, quên trả <code>MSG_SYNC_STATUS</code> và quên broadcast delta nhị phân tới các peer khác trong phòng.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3</a></td></tr>
<tr><td><code>[4c]</code></td><td><code>binhSawCursor=false</code>, <code>yDocUnpolluted=false</code></td><td><code>MSG_AWARENESS</code> ghi vào <code>doc.getMap('leaked_awareness')</code> bên trong <code>Y.Doc</code> thay vì dùng <code>y-protocols/awareness</code> và dọn trạng thái khi socket đóng.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-3-protocol">8.3</a></td></tr>
<tr><td><code>[5a]</code></td><td><code>dbWrites=10</code> khi gõ 10 phím trong 500 ms</td><td><code>onUpdate</code> gọi <code>store.save</code> ngay sau từng phím gõ, không có bộ đôi <code>debounceMs</code> / <code>maxDebounceMs</code> và hàng đợi <code>saveQueue</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[5b]</code></td><td><code>binaryRestoreOk=false</code>, <code>htmlAndTextSnapshotOk=false</code></td><td>Mã khởi đầu lưu <code>JSON.stringify(Y.encodeStateAsUpdate(doc))</code> thay vì nhị phân <code>Buffer.from(...)</code>, và truyền <code>null</code> cho <code>htmlSnapshot</code> / <code>contentText</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[5c]</code></td><td><code>saveOnDisconnect=false</code>, <code>closeBeforeShutdown=false</code></td><td><code>flushNow()</code> bỏ trống còn <code>shutdown()</code> không gọi <code>closeConnectionsFn()</code> trước và không xả nốt thay đổi <code>dirty</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[5d]</code></td><td><code>converged=false</code>, <code>noEchoLoop=false</code></td><td><code>attachRedisCollabBridge</code> chưa publish gói nhị phân gắn <code>workerId</code> và chưa subscribe bằng <code>messageBuffer</code> kèm chốt origin <code>'redis'</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-4-persist">8.4</a></td></tr>
<tr><td><code>[6a]</code></td><td><code>wrongNoteBlocked=false</code></td><td><code>verifyCollabToken</code> không so sánh chữ ký hằng thời gian và bỏ qua kiểm <code>payload.kind</code> cùng <code>payload.noteId !== expectedNoteId</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a></td></tr>
<tr><td><code>[6b]</code></td><td><code>viewerMode=read-write</code>, <code>viewerEditRejected=false</code>, <code>serverDocHasViewerChar=true</code></td><td><code>authenticateConnection</code> ép cứng <code>readOnly: false</code> và <code>checkCanEditLive</code> bỏ qua <code>canRead</code>/<code>canEdit</code> trong cache, luôn trả <code>true</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a></td></tr>
<tr><td><code>[6c]</code></td><td><code>closeCodes=null</code>, <code>leakedAfterRevoke=3</code></td><td><code>revokePermission</code> quên cả hai bước: xoá <code>permCache.delete(...)</code> và gọi <code>closeConnections(..., 4205, 'Reset Connection')</code>.</td><td><a href="/courses/socket-io/learn?lessonSlug=io-8-5-auth">8.5</a></td></tr>
</tbody>
</table>

<p><strong>2. Phần điền hoàn chỉnh Nhiệm vụ 2 (<code>chay/io-lab-8/giai/do-crdt-vs-event.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Nhiệm vụ 2a — Gộp CRDT tất định bất kể thứ tự + kiểm chứng tính lũy đẳng
if (applyOrder === 'An-first') {
  Y.applyUpdate(docServer, updateAn);
  Y.applyUpdate(docServer, updateBinh);
} else {
  Y.applyUpdate(docServer, updateBinh);
  Y.applyUpdate(docServer, updateAn);
}
Y.applyUpdate(docAn, updateBinh);
Y.applyUpdate(docBinh, updateAn);
const fullState = Y.encodeStateAsUpdate(docServer);
Y.applyUpdate(docAn, fullState);
Y.applyUpdate(docAn, fullState);

// Nhiệm vụ 2b &amp; 2c — Tombstones (gc bật vs tắt), bẫy dựng doc mới, và khôi phục Buffer nhị phân
const docDelGcOn = new Y.Doc({ gc: true });
docDelGcOn.clientID = 12;
Y.applyUpdate(docDelGcOn, Y.encodeStateAsUpdate(docScatter));
docDelGcOn.getText('content').delete(0, CHARS - 204);
const delGcOnBytes = Y.encodeStateAsUpdate(docDelGcOn).byteLength;

const docDelGcOff = new Y.Doc({ gc: false });
docDelGcOff.clientID = 13;
Y.applyUpdate(docDelGcOff, Y.encodeStateAsUpdate(docScatter));
docDelGcOff.getText('content').delete(0, CHARS - 204);
const delGcOffBytes = Y.encodeStateAsUpdate(docDelGcOff).byteLength;

const freshDoc = new Y.Doc();
freshDoc.clientID = 20;
freshDoc.getText('content').insert(0, docDelGcOn.getText('content').toString());
const freshBytes = Y.encodeStateAsUpdate(freshDoc).byteLength;

let lateUpdateFromOldClient = null;
docDelGcOn.once('update', (u) =&gt; { lateUpdateFromOldClient = u; });
docDelGcOn.getText('content').insert(0, 'Z');
Y.applyUpdate(freshDoc, lateUpdateFromOldClient);
const lateMergedIntoFresh = freshDoc.getText('content').toString().startsWith('Z');

const okDoc = new Y.Doc();
Y.applyUpdate(okDoc, Buffer.from(rawState));
const binaryRestoredText = okDoc.getText('content').toString();</code></pre>

<p><strong>3. Lời giải đầy đủ cho Nhiệm vụ 3–6 (<code>chay/io-lab-8/giai/collab-gateway.mjs</code>):</strong></p>
<pre><code class="language-javascript">import crypto from 'node:crypto';
import { Server as SocketIOServer } from 'socket.io';
import { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import * as awarenessProtocol from 'y-protocols/awareness';

export const MSG_SYNC_STEP1 = 0;
export const MSG_SYNC_STEP2 = 1;
export const MSG_UPDATE = 2;
export const MSG_AWARENESS = 3;
export const MSG_AUTH = 4;
export const MSG_SYNC_STATUS = 5;

export function encodeFrame(type, payload = new Uint8Array(0)) {
  const body = payload instanceof Uint8Array ? payload : Uint8Array.from(payload);
  const out = Buffer.allocUnsafe(1 + body.byteLength);
  out[0] = type;
  out.set(body, 1);
  return out;
}

export function decodeFrame(raw) {
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  if (buf.byteLength &lt; 1) throw new Error('Empty binary frame');
  return {
    type: buf[0],
    payload: new Uint8Array(buf.buffer, buf.byteOffset + 1, buf.byteLength - 1),
  };
}

// Nhiệm vụ 3: 4 điểm cuối WebSocket dùng chung 1 HTTP server an toàn
export function attachMultiWsGateways(httpServer, options = {}) {
  const { authenticateDevice = async () =&gt; true } = options;

  const io = new SocketIOServer(httpServer, {
    path: '/socket.io/',
    destroyUpgrade: false,
  });
  io.on('connection', (socket) =&gt; {
    socket.on('ping:chat', (msg, ack) =&gt; ack?.({ ok: true, channel: 'socket.io', echo: msg }));
  });

  const notesWss = new WebSocketServer({ noServer: true });
  const workDocsWss = new WebSocketServer({ noServer: true });
  const deviceWss = new WebSocketServer({ noServer: true });

  for (const [wss, service] of [
    [notesWss, 'notes-collaboration'],
    [workDocsWss, 'work-docs'],
    [deviceWss, 'device-ws'],
  ]) {
    wss.on('connection', (ws) =&gt; {
      ws.send(JSON.stringify({ service, ready: true }));
      ws.on('message', (msg) =&gt; ws.send(JSON.stringify({ service, echo: msg.toString() })));
    });
  }

  httpServer.on('upgrade', async (req, socket, head) =&gt; {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (pathname === '/socket.io/' || pathname === '/socket.io') return;

    if (pathname === '/notes-collaboration') {
      notesWss.handleUpgrade(req, socket, head, (ws) =&gt; notesWss.emit('connection', ws, req));
      return;
    }
    if (pathname === '/notes-collaboration/work-docs') {
      workDocsWss.handleUpgrade(req, socket, head, (ws) =&gt; workDocsWss.emit('connection', ws, req));
      return;
    }
    if (pathname === '/device-ws') {
      try {
        const ok = await authenticateDevice(req);
        if (!ok) {
          if (!socket.destroyed) {
            socket.write('HTTP/1.1 401 Unauthorized&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
            socket.destroy();
          }
          return;
        }
        if (socket.destroyed) return;
        deviceWss.handleUpgrade(req, socket, head, (ws) =&gt; deviceWss.emit('connection', ws, req));
      } catch {
        if (!socket.destroyed) {
          socket.write('HTTP/1.1 500 Internal Server Error&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
          socket.destroy();
        }
      }
      return;
    }
    if (!socket.destroyed) {
      socket.write('HTTP/1.1 404 Not Found&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
      socket.destroy();
    }
  });

  async function closeAll() {
    for (const wss of [notesWss, workDocsWss, deviceWss]) {
      for (const client of wss.clients) { try { client.terminate(); } catch {} }
      await new Promise((resolve) =&gt; wss.close(() =&gt; resolve()));
    }
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
  }
  return { io, notesWss, workDocsWss, deviceWss, closeAll };
}

// Nhiệm vụ 4: Phòng đồng bộ nhị phân Yjs &amp; tách biệt Awareness
export function createYjsCollabRoom(docName, initialDoc = null) {
  const doc = initialDoc ?? new Y.Doc();
  const awareness = new awarenessProtocol.Awareness(doc);
  const clients = new Set();
  const stats = { syncStep1Count: 0, syncStep2BytesSent: [], updateCount: 0, awarenessCount: 0 };

  const broadcastToOthers = (senderWs, frameBuf) =&gt; {
    for (const peer of clients) {
      if (peer !== senderWs &amp;&amp; peer.readyState === 1) peer.send(frameBuf);
    }
  };
  const broadcastToAll = (frameBuf) =&gt; {
    for (const peer of clients) {
      if (peer.readyState === 1) peer.send(frameBuf);
    }
  };

  function handleConnection(ws, options = {}) {
    const { beforeUpdate = null, onRoomEmpty = null } = options;
    clients.add(ws);
    const controlledAwarenessIds = new Set();

    ws.on('message', async (raw) =&gt; {
      let frame;
      try { frame = decodeFrame(raw); } catch { return; }

      if (frame.type === MSG_SYNC_STEP1) {
        stats.syncStep1Count++;
        const missingDiff = Y.encodeStateAsUpdate(doc, frame.payload);
        const step2Frame = encodeFrame(MSG_SYNC_STEP2, missingDiff);
        stats.syncStep2BytesSent.push(step2Frame.byteLength);
        ws.send(step2Frame);
        ws.send(encodeFrame(MSG_SYNC_STEP1, Y.encodeStateVector(doc)));
        return;
      }

      if (frame.type === MSG_SYNC_STEP2 || frame.type === MSG_UPDATE) {
        if (beforeUpdate) {
          try {
            const allowed = await beforeUpdate(ws);
            if (!allowed) {
              ws.send(encodeFrame(MSG_SYNC_STATUS, new Uint8Array([0])));
              return;
            }
          } catch (err) {
            if (err?.code === 'ACCESS_REVOKED') { ws.close(4403, 'Forbidden'); return; }
            ws.send(encodeFrame(MSG_SYNC_STATUS, new Uint8Array([0])));
            return;
          }
        }
        if (frame.type === MSG_UPDATE) stats.updateCount++;
        Y.applyUpdate(doc, frame.payload, ws);
        ws.send(encodeFrame(MSG_SYNC_STATUS, new Uint8Array([1])));
        if (frame.payload.byteLength &gt; 2) {
          broadcastToOthers(ws, encodeFrame(MSG_UPDATE, frame.payload));
        }
        return;
      }

      if (frame.type === MSG_AWARENESS) {
        stats.awarenessCount++;
        const beforeIds = new Set(awareness.getStates().keys());
        awarenessProtocol.applyAwarenessUpdate(awareness, frame.payload, ws);
        for (const id of awareness.getStates().keys()) {
          if (!beforeIds.has(id)) controlledAwarenessIds.add(id);
        }
        broadcastToOthers(ws, encodeFrame(MSG_AWARENESS, frame.payload));
      }
    });

    ws.on('close', () =&gt; {
      clients.delete(ws);
      if (controlledAwarenessIds.size &gt; 0) {
        awarenessProtocol.removeAwarenessStates(awareness, [...controlledAwarenessIds], ws);
        const removalUpdate = awarenessProtocol.encodeAwarenessUpdate(awareness, [...controlledAwarenessIds]);
        broadcastToOthers(ws, encodeFrame(MSG_AWARENESS, removalUpdate));
      }
      if (clients.size === 0 &amp;&amp; typeof onRoomEmpty === 'function') void onRoomEmpty();
    });
  }

  function closeConnections(code = 4205, reason = 'Reset Connection') {
    for (const ws of [...clients]) { try { ws.close(code, reason); } catch {} }
  }
  function destroy() {
    closeConnections(1001, 'Server Shutdown');
    awareness.destroy();
  }
  return { docName, doc, awareness, clients, stats, handleConnection, broadcastToAll, closeConnections, destroy };
}

// Nhiệm vụ 5: Bộ quản lý lưu trữ + Cầu nối Redis Pub/Sub đa worker
function escapeHtml(str) {
  return str.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');
}

export function createNotePersistenceManager({ docName, doc, store, debounceMs = 120, maxDebounceMs = 350 }) {
  let debounceTimer = null, maxTimer = null, dirty = false, saveQueue = Promise.resolve(), saveCount = 0;

  const clearTimers = () =&gt; {
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
  };

  function enqueuePersist(reason) {
    if (!dirty) return saveQueue;
    dirty = false;
    clearTimers();
    const state = Buffer.from(Y.encodeStateAsUpdate(doc));
    const contentText = doc.getText('content').toString();
    const htmlSnapshot = &#96;&lt;p&gt;&#36;{escapeHtml(contentText)}&lt;/p&gt;&#96;;
    saveQueue = saveQueue.then(async () =&gt; {
      saveCount++;
      await store.save(docName, { state, htmlSnapshot, contentText, reason });
    });
    return saveQueue;
  }

  const onUpdate = (_u, origin) =&gt; {
    if (origin === 'load-from-db' || origin === 'redis') return;
    dirty = true;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() =&gt; void enqueuePersist('debounce'), debounceMs);
    if (!maxTimer) maxTimer = setTimeout(() =&gt; void enqueuePersist('maxDebounce'), maxDebounceMs);
  };
  doc.on('update', onUpdate);

  async function flushNow(reason = 'disconnect') { await enqueuePersist(reason); }
  async function shutdown(closeConnectionsFn) {
    if (typeof closeConnectionsFn === 'function') closeConnectionsFn(1001, 'Server Shutdown');
    await flushNow('shutdown');
    doc.off('update', onUpdate);
  }
  return { flushNow, shutdown, getStats: () =&gt; ({ saveCount, dirty }) };
}

export async function attachRedisCollabBridge({
  workerId, docName, doc, pubClient, subClient, onRemoteUpdate = null, prefix = 'labflow:notes-collab',
}) {
  const channel = &#96;&#36;{prefix}:&#36;{docName}&#96;;
  const workerIdBuf = Buffer.from(workerId, 'utf8');
  let publishedCount = 0, appliedFromRedisCount = 0;

  const onDocUpdate = (update, origin) =&gt; {
    if (origin === 'redis' || origin === 'load-from-db') return;
    const envelope = Buffer.concat([Buffer.from([workerIdBuf.byteLength]), workerIdBuf, Buffer.from(update)]);
    publishedCount++;
    void pubClient.publish(channel, envelope);
  };
  doc.on('update', onDocUpdate);

  const onMessageBuffer = (chBuf, msgBuf) =&gt; {
    if (chBuf.toString('utf8') !== channel || !msgBuf || msgBuf.byteLength &lt; 2) return;
    const idLen = msgBuf[0];
    if (msgBuf.byteLength &lt; 1 + idLen) return;
    const senderId = msgBuf.subarray(1, 1 + idLen).toString('utf8');
    if (senderId === workerId) return;
    const updateBytes = new Uint8Array(msgBuf.subarray(1 + idLen));
    appliedFromRedisCount++;
    Y.applyUpdate(doc, updateBytes, 'redis');
    if (typeof onRemoteUpdate === 'function') onRemoteUpdate(updateBytes);
  };
  subClient.on('messageBuffer', onMessageBuffer);
  await subClient.subscribe(channel);

  async function close() {
    doc.off('update', onDocUpdate);
    subClient.off('messageBuffer', onMessageBuffer);
    try { await subClient.unsubscribe(channel); } catch {}
  }
  return { channel, close, getStats: () =&gt; ({ publishedCount, appliedFromRedisCount }) };
}

// Nhiệm vụ 6: Xác thực 2 tầng, TTL cache &amp; Thu hồi quyền tức thì
export function signCollabToken(payload, secret, ttlSec = 300, nowSec = Math.floor(Date.now() / 1000)) {
  const fullPayload = { kind: 'note-collaboration', userId: payload.userId, noteId: payload.noteId, exp: nowSec + ttlSec };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

export function verifyCollabToken(token, { secret, expectedNoteId, nowSec = Math.floor(Date.now() / 1000) }) {
  if (!token || typeof token !== 'string') throw new Error('MISSING_TOKEN');
  const parts = token.split('.');
  if (parts.length !== 2) throw new Error('MALFORMED_TOKEN');
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8'), expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) throw new Error('INVALID_SIGNATURE');
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (payload.kind !== 'note-collaboration') throw new Error('INVALID_TOKEN_KIND');
  if (typeof payload.exp !== 'number' || payload.exp &lt;= nowSec) throw new Error('TOKEN_EXPIRED');
  if (payload.noteId !== expectedNoteId) throw new Error('TOKEN_NOTE_MISMATCH');
  return payload;
}

export function createCollabAuthService({ secret, resolveNoteAccess, ttlMs = 200, closeConnections }) {
  const permCache = new Map();
  let dbQueryCount = 0;

  async function fetchPermissionFresh(noteId, userId) {
    dbQueryCount++;
    const access = await resolveNoteAccess(noteId, userId);
    permCache.set(&#96;&#36;{noteId}:&#36;{userId}&#96;, { ...access, expiresAt: Date.now() + ttlMs });
    return access;
  }

  async function getPermissionCached(noteId, userId) {
    const cached = permCache.get(&#96;&#36;{noteId}:&#36;{userId}&#96;);
    if (cached &amp;&amp; Date.now() &lt; cached.expiresAt) return cached;
    return fetchPermissionFresh(noteId, userId);
  }

  async function authenticateConnection({ token, docName, nowSec }) {
    const match = /^note:(&#92;d+)&#36;/.exec(docName);
    if (!match) throw new Error('INVALID_DOC_NAME');
    const noteId = Number(match[1]);
    const payload = verifyCollabToken(token, { secret, expectedNoteId: noteId, nowSec });
    const access = await fetchPermissionFresh(noteId, payload.userId);
    if (!access.canRead) throw new Error('FORBIDDEN');
    return { userId: payload.userId, noteId, docName, permission: access.permission, readOnly: !access.canEdit };
  }

  async function checkCanEditLive(context) {
    const access = await getPermissionCached(context.noteId, context.userId);
    if (!access.canRead) {
      const err = new Error('ACCESS_REVOKED');
      err.code = 'ACCESS_REVOKED';
      throw err;
    }
    context.readOnly = !access.canEdit;
    context.permission = access.permission;
    return access.canEdit;
  }

  function revokePermission({ noteId, userId }) {
    permCache.delete(&#96;&#36;{noteId}:&#36;{userId}&#96;);
    if (typeof closeConnections === 'function') closeConnections(&#96;note:&#36;{noteId}&#96;, 4205, 'Reset Connection');
  }
  return { authenticateConnection, checkCanEditLive, revokePermission, getStats: () =&gt; ({ dbQueryCount, cacheSize: permCache.size }) };
}</code></pre>

<p><strong>Output lần chạy thật của lời giải tham khảo:</strong></p>
<div class="out">=== NGHIEM THU TOAN BO LAB CHUONG 8 (Tasks 3-6) ===

--- Task 3 (Bai 8.1 — Multi-WS tren 1 HTTP server): PASS ---
  [3a] Socket.IO transport=websocket ack=true | /notes-collaboration -&gt; notes-collaboration | /device-ws -&gt; device-ws | ok=true
  [3b] Exact path match: /notes-collaboration/work-docs -&gt; work-docs (expected: work-docs) | ok=true
  [3c] Slow device auth (1150ms &gt; 1000ms engine.io destroyUpgrade): status=101 | /khong-ai-nhan -&gt; HTTP_404 (expected: HTTP_404) | ok=true

--- Task 4 (Bai 8.3 — Yjs binary sync protocol &amp; Awareness): PASS ---
  [4a] SyncStep2 delta: freshClient=4114B (&gt;4000B) | cachedReconnect=3B (&lt;100B) | ok=true
  [4b] Update relay: binhReceivedEdit=true | anReceivedSyncStatusAck=true | ok=true
  [4c] Awareness isolation: binhSawCursor=true | yDocUnpolluted=true | clearedOnClose=true | ok=true

--- Task 5 (Bai 8.4 — Persistence, Snapshot &amp; Redis Multi-worker): PASS ---
  [5a] Debounce + maxDebounce (10 phim trong 500ms): dbWrites=2 (expected: 2..3, khong phai 10) | ok=true
  [5b] Binary BYTEA + Search snapshot: binaryRestoreOk=true | htmlAndTextSnapshotOk=true | ok=true
  [5c] Save on disconnect + Graceful shutdown: saveOnDisconnect=true | closeBeforeShutdown=true | ok=true
  [5d] Redis Pub/Sub 2 workers: An@wA="An@wA + Binh@wB" | Binh@wB="An@wA + Binh@wB" | converged=true | noEchoLoop=true | ok=true

--- Task 6 (Bai 8.5 — Two-stage Auth, Read/Write, Cache &amp; Revoke): PASS ---
  [6a] Token binding &amp; Stage-1/2 auth: wrongNoteBlocked=true | expiredBlocked=true | stranger403=true | ok=true
  [6b] Read vs Write: viewerMode=readonly | viewerEditRejected=true | serverDocHasViewerChar=false | ok=true
  [6c] TTL Cache &amp; Revoke: dbHitsFor5Edits=0 (cached=0) | closeCodes(An=4205,Binh=4205,expected=4205) | leakedAfterRevoke=0 | reconnect403=true | ok=true

=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Vì sao từng quyết định là bắt buộc:</strong> Dùng <code>noServer: true</code> kèm so khớp đúng <code>pathname</code> giúp bốn giao thức WebSocket sống chung sạch sẽ trên cổng 3000; đặt <code>destroyUpgrade: false</code> cộng nhánh trả <code>HTTP 404</code> tháo gỡ hạn chót ẩn 1 giây mà không làm rò kết nối lạ; truyền state vector vào <code>Y.encodeStateAsUpdate(doc, stateVector)</code> cắt băng thông lúc nối lại từ <code>4114B</code> xuống chỉ còn <code>3B</code>; tách Awareness ra ngoài <code>Y.Doc</code> ngăn việc di chuột làm phình tombstone vĩnh viễn; xếp hàng ghi nhị phân sau bộ đôi <code>debounceMs</code> + <code>maxDebounceMs</code> giữ PostgreSQL khoẻ mạnh mà vẫn đảm bảo bền dữ liệu khi gõ liên tục hoặc deploy; dùng <code>messageBuffer</code> của Redis kèm chốt <code>workerId</code> giúp cụm nhiều worker đồng bộ mà không lỗi UTF-8 hay bão lặp echo; và gộp xoá cache với <code>closeConnections(..., 4205)</code> biến lỗ hổng 5 giây sau thu hồi thành 0 ký tự lọt.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Thu hồi quyền tức thì xuyên worker qua Redis Pub/Sub:</strong> Ở Nhiệm vụ 6, <code>revokePermission</code> mới đóng kết nối trên tiến trình Node hiện tại. Hãy mở rộng <code>attachRedisCollabBridge</code> lắng nghe thêm kênh điều khiển <code>labflow:notes-revoke</code> để khi thu hồi quyền của Bình trên Worker A, Worker B lập tức xoá cache quyền và đá kết nối của Bình trên Worker B bằng mã <code>4205</code> (không phải chờ hết TTL 5 s). <em>Đạt khi:</em> thu hồi ở Worker A làm socket Bình trên Worker B đóng mã <code>4205</code> trong dưới 100 ms với <code>leakedAfterRevoke=0</code>.</li>
<li><strong>Quan sát rớt gói <code>at-most-once</code> của Redis Pub/Sub &amp; hội tụ hai chiều bằng <code>SyncStep1</code>/<code>SyncStep2</code>:</strong> Ở Nhiệm vụ 5.3, thử tạm ngắt <code>subClient</code> của Worker B (hoặc <code>unsubscribe</code>), gõ <code>"[MISSED]"</code> trên Worker A trong lúc Client B gõ <code>"[LOCAL]"</code> trên Worker B, rồi nối lại <code>subClient</code> và quan sát Worker B vẫn bị thiếu <code>"[MISSED]"</code> vì Redis Pub/Sub không phát lại tin cũ. Sau đó kích hoạt bắt tay hai chiều <code>SyncStep1</code> / <code>SyncStep2</code> (vd khi client nối lại) để quan sát hai bên tự hội tụ. <em>Đạt khi:</em> tái hiện được đoạn bị hụt trong lúc rớt Pub/Sub và chứng minh cả hai tài liệu hội tụ giống hệt nhau sau <code>SyncStep1</code>/<code>SyncStep2</code> với dưới 100 B truyền mỗi chiều.</li>
<li><strong>Đặt Nginx làm reverse proxy trước cả 4 điểm cuối WebSocket (Bài 8.1):</strong> Dựng một Nginx cục bộ đứng trước server Nhiệm vụ 3 với 4 khối <code>location</code> riêng (<code>/socket.io/</code>, <code>/notes-collaboration</code>, <code>/notes-collaboration/work-docs</code>, <code>/device-ws</code>). Thử bỏ <code>proxy_set_header Upgrade $http_upgrade;</code> trước để tái hiện lỗi <code>HTTP 400</code> trên các đường WS trần và Socket.IO kẹt <code>polling</code> dù mã Node đã đúng; sau đó thêm lại <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Upgrade $http_upgrade;</code> và <code>proxy_set_header Connection "upgrade";</code>. <em>Đạt khi:</em> cả 4 đường đi qua Nginx đều nâng cấp thành công <code>101 Switching Protocols</code> và Socket.IO lên được <code>websocket</code>.</li>
<li><strong>Trần kích thước tài liệu (<code>MAX_DOCUMENT_BYTES = 4 * 1024 * 1024</code>):</strong> Chép đúng cơ chế bảo vệ ở <code>notes-collaboration.gateway.ts:23</code> của cuongthai.com: từ chối mọi khung <code>MSG_UPDATE</code> khiến <code>Y.encodeStateAsUpdate(doc).byteLength</code> vượt trần cấu hình (vd 8 KB trong bài test) bằng một mã đóng lỗi riêng thay vì để kẻ xấu dán rác làm tràn RAM VPS 6 GB. <em>Đạt khi:</em> thao tác sửa bình thường vẫn thành công còn gói dán vượt trần bị chặn mà không làm sập phòng hay hỏng dữ liệu của các peer khác.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này tương ứng việc gì ở công ty:</strong> Bất cứ khi nào một sản phẩm SaaS (Notion, Linear, Google Docs, Figma, hay tính năng Ghi chú &amp; CT Work Docs của cuongthai.com) bổ sung soạn thảo cộng tác bên cạnh hệ thống chat/thông báo có sẵn, kỹ sư backend đều phải xử lý trọn vẹn năm bài toán Chương 8: ghép nhiều WebSocket stack sau một cổng Nginx/Node, lưu trạng thái nhị phân CRDT an toàn vào PostgreSQL kèm bản snapshot tìm kiếm, mở rộng phòng Yjs theo chiều ngang bằng Redis Pub/Sub, và thiết kế phân quyền chặt theo từng tài liệu.</p>
<ul>
<li><strong>Câu hỏi PV 1: "Hệ thống mình đang chạy sẵn Socket.IO rồi, sao không bắn event gõ chữ qua Socket.IO làm tính năng ghi chú cộng tác cho nhanh?"</strong><br><em>Trả lời mẫu:</em> "Sự kiện theo vị trí qua Socket.IO phụ thuộc thứ tự tới: khi hai người gõ song song qua mạng có độ trễ, hai màn hình sẽ phân kỳ ngay trừ khi tự viết cơ chế khoá phức tạp hoặc Operational Transformation. CRDT như Yjs gắn ID toàn cục nên các update giao hoán (commute), tự hội tụ kể cả khi sửa offline, và giao thức nhị phân theo state vector nhẹ hơn nhiều so với khung JSON/event của Socket.IO. Ta giữ Socket.IO cho chat/room và gắn thêm một kênh Yjs/Hocuspocus riêng trên một đường dẫn khác của cùng HTTP server."</li>
<li><strong>Câu hỏi PV 2: "Làm sao lưu Y.Doc xuống PostgreSQL mà không làm quá tải DB mỗi phím gõ, và làm sao tìm kiếm chữ bên trong ghi chú?"</strong><br><em>Trả lời mẫu:</em> "Ta kết hợp lưu trì hoãn khi ngừng gõ (<code>debounce</code>, vd 1,5 s) với trần tối đa khi gõ liên tục (<code>maxDebounce</code>, vd 10 s), cộng lưu ngay khi người cuối rời phòng và khi tắt server tử tế (gọi <code>closeConnections()</code> trước). Dữ liệu Yjs được lưu dạng nhị phân thuần <code>Buffer.from(Y.encodeStateAsUpdate(doc))</code> vào cột <code>BYTEA</code> — không bao giờ <code>JSON.stringify</code> — đồng thời xuất bất đồng bộ ra cột <code>htmlSnapshot</code>/<code>contentText</code> riêng để đánh chỉ mục tìm kiếm SQL, chấp nhận độ trễ tìm kiếm bằng đúng khoảng debounce."</li>
<li><strong>Câu hỏi PV 3: "Chủ ghi chú vừa gỡ quyền sửa của cộng tác viên khi tab của họ vẫn đang mở. Vì sao xoá dòng trong DB là chưa đủ?"</strong><br><em>Trả lời mẫu:</em> "Kết nối WebSocket đã mở sẵn vẫn sống sau khi DB đổi, và kiểm tra quyền sống thường dùng cache TTL ngắn (vd 5 s) để tránh đập DB mỗi phím gõ. Muốn thu hồi có hiệu lực ngay, backend phải vừa xoá cache quyền VÀ chủ động đóng các kết nối WebSocket của tài liệu đó (vd <code>closeConnections</code> mã <code>4205</code>) — hoặc phát lệnh thu hồi qua Redis tới các worker khác — buộc client xác thực lại ngay lập tức."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CRDT (kiểu dữ liệu nhân bản không xung đột)</span><span class="v">Cấu trúc dữ liệu có các phép cập nhật giao hoán về mặt toán học nên sửa đồng thời tự hội tụ mà không cần khoá.</span></div>
<div class="kv"><span class="k">Tombstone (bia mộ / dấu xoá)</span><span class="v">Dấu đánh dấu ký tự đã xoá vẫn giữ lại ID để việc gộp đồng thời luôn đúng thứ tự — khiến kích thước nhị phân không tự co nhỏ sau khi xoá.</span></div>
<div class="kv"><span class="k">State vector (véc-tơ trạng thái — SyncStep1)</span><span class="v">Bản tóm tắt gọn đồng hồ mới nhất của từng <code>clientID</code> đang có, giúp đầu kia tính và chỉ gửi phần còn thiếu trong <code>SyncStep2</code>.</span></div>
<div class="kv"><span class="k">Awareness (trạng thái hiện diện tạm)</span><span class="v">Dữ liệu tạm thời như vị trí con trỏ, tên, màu sắc được phát kèm Yjs nhưng tuyệt đối không lưu vào <code>Y.Doc</code>.</span></div>
<div class="kv"><span class="k">noServer: true + upgrade (ghép kênh WS)</span><span class="v">Mẫu của thư viện <code>ws</code> để nhiều WebSocket server dùng chung một HTTP server Node.js mà không bắn <code>HTTP 400</code> giẫm chân nhau.</span></div>
<div class="kv"><span class="k">destroyUpgrade (cắt nâng cấp mặc định)</span><span class="v">Tuỳ chọn mặc định <code>true</code> (1.000 ms) của <code>engine.io</code> tự cắt các socket upgrade chưa phản hồi — dễ cắt nhầm gateway dùng chung nếu xác thực chậm.</span></div>
<div class="kv"><span class="k">Debounce + maxDebounce (gom lưu có trần)</span><span class="v">Cặp hẹn giờ giúp gom các phím gõ nhanh lúc ngừng tay nhưng vẫn ép lưu định kỳ nếu người dùng gõ liên tục không nghỉ.</span></div>
<div class="kv"><span class="k">Two-stage auth &amp; đá 4205 (xác thực 2 tầng)</span><span class="v">Xác minh token gắn tài liệu khi mở kết nối, kiểm quyền sống qua TTL cache, và thu hồi bằng xoá cache cộng <code>closeConnections(4205)</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chọn đúng giao thức WebSocket cho từng việc: dùng chung một HTTP server bằng <code>noServer: true</code>, so khớp chính xác <code>pathname</code>, và đặt <code>destroyUpgrade: false</code> (kèm tự trả <code>HTTP 404</code> cho đường lạ) để Socket.IO, Yjs và raw WS thiết bị không xung đột.</li>
<li>Các update của Yjs CRDT giao hoán và lũy đẳng, giải quyết triệt để sửa đồng thời — đổi lại là chi phí metadata/tombstone, bắt buộc lưu nhị phân (<code>BYTEA</code>, không <code>JSON.stringify</code>), và luôn giữ Awareness ngoài <code>Y.Doc</code>.</li>
<li>Đồng bộ theo state vector (<code>SyncStep1</code> &rarr; diff <code>SyncStep2</code>) cắt mạnh băng thông khi nối lại (trong lab giảm từ <code>4114B</code> xuống <code>3B</code>), còn khung nhị phân delta tiết kiệm +47 B mỗi phím gõ so với bọc qua Socket.IO.</li>
<li>Lưu trữ Yjs chuẩn production là tổ hợp <code>debounce</code> + <code>maxDebounce</code> + lưu khi người cuối ngắt kết nối + tắt máy gọi <code>closeConnections()</code> trước + ghi nhị phân/snapshot HTML bất đồng bộ + Redis Pub/Sub đa worker chống vòng lặp echo.</li>
<li>Bảo mật theo từng tài liệu đòi hỏi token gắn chặt <code>noteId</code>, chặn ghi từ <code>viewer</code> ngay ở server, cache quyền sống có TTL, và thu hồi tức thì bằng xoá cache cộng đóng kết nối mã <code>4205</code>.</li>
</ul>

<a class="link-card" href="https://docs.yjs.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Yjs</span><span class="lc-sub">Đọc nền tảng CRDT, mã hoá update Y.Doc, state vector và hướng dẫn Awareness.</span></span>
</a>
<a class="link-card" href="https://github.com/websockets/ws" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ws — Thư viện WebSocket cho Node.js</span><span class="lc-sub">Tài liệu chính thức về mẫu multiple servers sharing a single HTTP/S server dùng noServer: true và handleUpgrade.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Socket.IO v4</span><span class="lc-sub">Tra cứu cấu hình upgrade của Engine.IO (destroyUpgrade), transport và phạm vi phù hợp của Socket.IO.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — WebSockets API</span><span class="lc-sub">Chuẩn bắt tay WebSocket, khung nhị phân và các mã đóng kết nối (gồm dải 4xxx cho ứng dụng).</span></span>
</a>
</div>
`,
};
