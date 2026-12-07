/**
 * socket-io — 🧪 Lab 3 — Rooms, Namespaces, Cleanup & Broadcast Routing (LabFlow Live Desk) / 🧪 Lab 3 — Room, Namespace, dọn phòng tạm và Broadcast (LabFlow Live Desk)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-3.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-3/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 3 — Rooms, Namespaces, Cleanup & Broadcast Routing (LabFlow Live Desk)|||🧪 Lab 3 — Room, Namespace, dọn phòng tạm và Broadcast (LabFlow Live Desk)",
  slug: "io-lab-3",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự viết script đo room thật, chẩn đoán và vá năm nhóm sự cố tầng 3 trên LabFlow Live Desk bằng Socket.IO 4.8.3: 4 pattern room và phép hợp/giao, bức tường cứng /admin và dọn dynamic namespace, vòng đời room + dọn side-state + trần device theo socket, 8 biến thể broadcast/volatile/partial ack và chuẩn tên event <feature>:<verb>.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Hands-on Lab · Rooms and namespaces: routing at layer 3</span>
<h2>Hardening room routing, namespace boundaries, ephemeral cleanup, and broadcast semantics for LabFlow Live Desk</h2>
<p class="lead">In Sprint 3 of LabFlow Live Desk, your team launches teaching-assistant notices, live lab rooms, ephemeral group-study rooms, IoT device streams, a live whiteboard cursor, and an admin audit console. Within minutes on staging, private TA instructions leak to regular students, students see duplicate messages, temporary campus namespaces pile up in RAM, dead study rooms leak memory forever, typing indicators echo back to the sender, chat drops 199 of 200 burst messages, partial exam-alert acks are thrown away by a buggy <code>catch</code> block, and two features crash each other over a generic <code>update</code> event. In this lab, you measure live room internals yourself and diagnose and fix all five Layer 3 routing incidents in Node.js + Socket.IO 4.8.3.</p>

<h3>🎬 Scenario</h3>
<p>In <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> you stabilized the connection lifecycle and in <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> you hardened the transport, heartbeat, sticky sessions, and binary limits of <strong>LabFlow Live Desk</strong>. Now in Sprint 3, the product team ships Layer 3 routing features across one Socket.IO 4.8.3 server — and a rushed staging build trips five real-world incidents:</p>
<ul>
<li><strong>Incident 1 (Room UNION leak, duplicate emit, and auto-sid room oversight):</strong> A private notice meant only for Teaching Assistants currently inside <code>lab:42</code> uses <code>io.to('lab:42').to('role:ta')</code>, leaking TA notes to every regular student in <code>lab:42</code> and every TA in other labs. A dual-delivery helper fires two separate emits (<code>lab:42</code> then <code>user:7</code>), delivering the same message twice to a student viewing the lab. Meanwhile, <code>getCustomRooms()</code> and <code>getCustomAdapterRooms()</code> forget that every socket automatically joins a room named after its own <code>socket.id</code>.</li>
<li><strong>Incident 2 (Unprotected <code>/admin</code> namespace &amp; dynamic namespace leak):</strong> The Admin Audit Console uses a separate auth mechanism (<code>adminKey</code> instead of student auth), which genuinely justifies an <code>/admin</code> namespace hard wall — yet the starter omitted its middleware so any student can walk into <code>/admin</code>! Worse, a partner-campus sandbox uses dynamic namespaces (<code>/^&#92;/campus-&#92;d+$/</code>) with <code>cleanupEmptyChildNamespaces: false</code>: after 200 temporary tenants disconnect, 201 namespaces remain stuck in memory.</li>
<li><strong>Incident 3 (Ephemeral study room side-state leak &amp; per-call device cap bypass):</strong> When a host disconnects from an ephemeral <code>study:&lt;id&gt;</code> room, Socket.IO's adapter automatically deletes the room from <code>adapter.rooms</code>, but the starter never notifies remaining guests (<code>study:closed</code>), never evicts them, and never removes entries from <code>studyState</code> and <code>hostByRoom</code> — leaking 51 dead entries in RAM! Meanwhile, <code>device:subscribe</code> enforces the 5-device limit per call instead of per socket, allowing an attacker to subscribe to 8+ (or 100,000) devices by calling the event repeatedly.</li>
<li><strong>Incident 4 (Broadcast tab loop, <code>volatile</code> on chat, and lost partial acks):</strong> <code>lab:typing</code> uses <code>io.to(room)</code> instead of excluding the sender or user tabs, causing the sender to see their own typing indicator. <code>sendLabMessage()</code> accidentally sets <code>.volatile</code>, dropping 199 of 200 burst messages, while <code>sendBoardCursor()</code> forgets <code>.volatile</code> and queues every stale cursor frame. And in <code>broadcastExamAlertWithPartialAck()</code>, when one tab stays silent and <code>emitWithAck()</code> rejects on timeout, Socket.IO 4.8.3 still attaches the arrived replies to <code>err.responses</code> (<code>broadcast-operator.js:235-243</code>) — but the starter's <code>catch</code> block hardcodes <code>responses: []</code>, discarding the two replies that did arrive.</li>
<li><strong>Incident 5 (Generic event collision, camelCase drift, and reserved event crash):</strong> Both post reactions and presence updates listen to <code>'update'</code>, throwing <code>TypeError</code> whenever the other feature's payload arrives. <code>LAB_JOIN</code> uses camelCase <code>'labJoin'</code> (breaking <code>grep "lab:"</code>), and <code>LAB_CONNECT</code> is set to the reserved event name <code>'connect'</code>, crashing immediately with <code>"connect" is a reserved event name</code>.</li>
</ul>
<div class="note-ct">Every single bug here is grounded in real production code from <strong>cuongthai.com</strong> (8 gateway files, 3,935 non-test lines): zero namespaces (all features share JWT auth and separate cleanly via room prefixes <code>user:</code>, <code>thread:</code>, <code>post:</code>, <code>listen:</code>, <code>maker:device:</code> and 29 emit / 57 listen prefixed event names with 0 Socket.IO collisions); commit <code>8a87e3298</code> (14/10/2026) fixing duplicate message delivery by replacing two emits with one <code>io?.to(rooms).emit(...)</code>; commit <code>e9ed78dc6</code> (01/11/2026) fixing a 500-room cap that counted per call instead of per socket; and manual <code>rooms.delete()</code> cleanup inside <code>listen-together.ts</code> on <code>disconnect</code>.</div>
<p><strong>Everyday analogies to keep in mind:</strong> A <strong>room</strong> is a colored name tag pinned to guests in the same hall (not a separate chat UI — one guest can wear five tags at once, and always wears a hidden tag with their own ID). A <strong>namespace</strong> is a separate locked floor with its own security desk (<code>/admin</code> middleware), even though guests ride the same elevator shaft (one shared Engine.IO WebSocket connection). An <strong>ephemeral room's side-state</strong> is a meeting room whose lights auto-switch off when the last person leaves (adapter deletes the room), while the sticky notes you taped in the hallway (<code>studyState</code> Map) stay there forever unless you peel them off yourself. For <strong>broadcast modifiers</strong>: <code>io.emit</code> is the campus PA loudspeaker; <code>io.to(room)</code> is the classroom speaker; <code>socket.to(room)</code> speaks to the classroom without echoing back into your own ears; <code>except</code> skips people wearing noise-canceling headphones; and <code>volatile</code> is a live LED scoreboard that drops stale frames when the wire is busy — great for cursor dots, catastrophic for chat messages. Finally, <code>&lt;feature&gt;:&lt;verb&gt;</code> event names work like department mail codes so a parcel for Posts never crashes the Presence desk.</p>
<p><strong>Chapter 3 lessons practised:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1 Rooms</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-2-namespace">3.2 Namespaces</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-3-room-lifecycle">3.3 Room lifecycle &amp; cleanup</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">3.4 Broadcast semantics</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">3.5 Event naming convention</a>. <strong>Estimated time:</strong> 85–105 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 5 incidents</span><span class="lz-d">Run the diagnostic harness on unmodified starter code, fill in the blank root-cause table, and answer the diagnostic questions.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure rooms live</span><span class="lz-d">Write your own 2-client script joining <code>lab:7</code>, predict before running, and inspect <code>socket.rooms</code>, <code>adapter.rooms</code>, and <code>fetchSockets()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Rooms, union &amp; dedup</span><span class="lz-d">Filter out auto-sid rooms, compute TA ∩ Lab intersection via <code>fetchSockets()</code>, and dedupe dual delivery into one emit.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Namespaces &amp; cleanup</span><span class="lz-d">Guard <code>/admin</code> with dedicated auth middleware, verify multiplexing, and fix the 200-tenant dynamic leak.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Lifecycle &amp; device cap</span><span class="lz-d">Trace 4 adapter events, clean up <code>studyState</code> on host disconnect, and enforce the 5-device cap per socket.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Broadcast, volatile, ack</span><span class="lz-d">Verify 8 emit variants, fix typing tab loop, move <code>volatile</code> off chat onto cursor, and keep partial acks on timeout.</span></div>
<div class="lz-step"><span class="lz-k">Task 7</span><span class="lz-t">Events &amp; acceptance</span><span class="lz-d">Standardize <code>EVT</code> to <code>&lt;feature&gt;:&lt;verb&gt;</code>, probe the 6 reserved names + Manager reconnect, and pass 5/5 checks.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Event Contract (<code>events.mjs</code>)</span><span class="lz-v">Frozen <code>EVT</code> map enforcing <code>&lt;feature&gt;:&lt;verb&gt;</code> kebab-colon names and avoiding the 6 reserved names.</span></div>
<div class="lz-layer"><span class="lz-k">Namespace Wall (<code>/</code> vs <code>/admin</code> vs <code>/campus-*</code>)</span><span class="lz-v">Multiplexed over one Engine.IO connection; separate auth middleware, separate <code>socket.id</code>, separate room Maps; auto-cleaned dynamic child namespaces.</span></div>
<div class="lz-layer"><span class="lz-k">Room &amp; Adapter Layer (<code>gateway.mjs</code>)</span><span class="lz-v">Four room patterns (<code>user:</code>, <code>lab:</code>, <code>study:</code>, <code>device:</code>), adapter lifecycle hooks, manual ephemeral side-state cleanup, and per-socket caps.</span></div>
<div class="lz-layer"><span class="lz-k">Broadcast &amp; Delivery Modifiers</span><span class="lz-v"><code>io.emit</code>, <code>io.to</code> (union), <code>socket.to</code> (exclude sender), <code>except</code>, <code>volatile</code> (cursor only), and partial acks via <code>err.responses</code> or callback <code>timeout</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you will be able to:</p>
<ul>
<li>Write a standalone Node.js + <code>socket.io-client</code> probe from scratch to measure <code>socket.rooms</code>, <code>adapter.rooms</code>, and <code>fetchSockets()</code> across connect, join, and disconnect phases.</li>
<li>Model all four production room key patterns (<code>user:</code>, <code>lab:</code>, <code>study:</code>, <code>device:</code>), filter out every socket's automatic <code>socket.id</code> room, compute intersections with <code>fetchSockets()</code> instead of misusing union <code>.to(A).to(B)</code>, and eliminate duplicate delivery with one room-array emit.</li>
<li>Decide when a namespace is justified (hard auth wall like <code>/admin</code>) versus when room prefixes on <code>/</code> are enough, verify connection multiplexing (same Engine.IO <code>Manager</code>, different <code>socket.id</code> and room Maps), and prevent dynamic namespace memory leaks via <code>cleanupEmptyChildNamespaces: true</code>.</li>
<li>Trace all four adapter room lifecycle events (<code>create-room</code>, <code>join-room</code>, <code>leave-room</code>, <code>delete-room</code>), clean up custom ephemeral room side-state on host disconnect (knowing <code>socket.rooms</code> is already empty there), and enforce per-socket room quotas against subscription-flooding DoS.</li>
<li>Predict exact recipient sets across all eight broadcast variants, prevent typing tab loops with <code>socket.to</code> and <code>.except('user:&lt;id&gt;')</code>, prove why <code>volatile</code> must never touch chat messages, and retain partial ack replies on timeout using either <code>err.responses</code> with <code>emitWithAck()</code> or the callback form <code>(err, responses)</code>.</li>
<li>Enforce a strict <code>&lt;feature&gt;:&lt;verb&gt;</code> event registry, verify the exact six reserved event names that throw on emit in Socket.IO 4.8.3, and attach reconnect listeners to <code>socket.io.on('reconnect')</code> (Manager) rather than <code>socket.on('reconnect')</code>.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p>
<ul>
<li>Task 1 reproduces all 5 incident groups on unmodified <code>chay/io-lab-3/khoi-dau/</code>, and you complete the blank root-cause table and diagnostic questions before opening the answer key.</li>
<li>Task 2's self-written <code>chay/io-lab-3/khoi-dau/do-room.mjs</code> connects 2 clients to <code>lab:7</code> on port <code>19169</code>, verifies your pre-run predictions on <code>socket.rooms</code>, <code>adapter.rooms</code>, and <code>fetchSockets()</code>, and exits cleanly with code <code>0</code>.</li>
<li>Running <code>node chay/io-lab-3/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code> and exits with code <code>0</code> (typically finishes in a few seconds).</li>
<li>All servers stay strictly within ports <code>19161–19169</code> (inside <code>19150–19199</code>) and close cleanly with zero lingering background processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows. No Docker and no browser are needed — everything runs locally on <code>127.0.0.1</code> across ports <code>19161–19169</code>. All expected outputs below were measured on the authoring machine (macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3). Every count and assertion is deterministic across machines except the exact dropped-frame count on the 200-frame <code>volatile</code> cursor burst (<code>1/200</code> on the authoring machine; your machine may vary depending on OS socket buffering, and the check verifies strictly <code>&lt; 200</code>).</p>
<p><strong>Step 1 — Create the workspace:</strong> Run the commands below, then the 📦 block right after them, which writes the three starter files into <code>chay/io-lab-3/khoi-dau/</code> — edit only <code>events.mjs</code> and <code>gateway.mjs</code>, create <code>do-room.mjs</code> in Task 2, and never modify <code>kiem-thu.mjs</code>:</p>
<pre><code class="language-bash">node -v
mkdir -p lab-io-3/chay/io-lab-3/khoi-dau
cd lab-io-3
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3

# Target starter directory tree (run every command from project root):
# lab-io-3/
# ├── package.json
# ├── node_modules/
# └── chay/io-lab-3/khoi-dau/
#     ├── kiem-thu.mjs   (read-only diagnostic &amp; acceptance runner)
#     ├── do-room.mjs    (YOU CREATE THIS in Task 2 — 2-client room observer)
#     ├── events.mjs     (broken event registry with TODO — YOU EDIT THIS)
#     └── gateway.mjs    (broken Sprint 3 gateway with TODOs — YOU EDIT THIS)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-io-3/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-3 starter kit (3 starter files)
# Run this inside the lab-io-3/ folder you created above
mkdir -p chay/io-lab-3/khoi-dau

cat &gt; chay/io-lab-3/khoi-dau/events.mjs &lt;&lt;'EOF'
// Bang hang so ten event cua LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CO LOI)
// TODO (Nhiem vu 7): Chuan hoa bang EVT theo quy uoc &lt;feature&gt;:&lt;verb&gt;, khong trung ten va khong cham ten reserved

export const EVT = Object.freeze({
  // BUG: camelCase 'labJoin' pha vo quy uoc &lt;feature&gt;:&lt;verb&gt; (grep 'lab:' se bo sot)
  LAB_JOIN: 'labJoin',
  LAB_LEAVE: 'lab:leave',
  LAB_MESSAGE: 'lab:message',
  LAB_TYPING: 'lab:typing',
  LAB_TA_NOTICE: 'lab:ta-notice',

  // BUG: hai tinh nang doc lap dung chung ten chung chung 'update' -&gt; TypeError khi payload lan nhau!
  POST_REACTED: 'update',
  PRESENCE_UPDATE: 'update',

  // Phong hoc nhom tam thoi
  STUDY_CREATE: 'study:create',
  STUDY_JOIN: 'study:join',
  STUDY_CLOSE: 'study:close',
  STUDY_CLOSED: 'study:closed',

  // Thiet bi IoT
  DEVICE_SUBSCRIBE: 'device:subscribe',
  DEVICE_DATA: 'device:data',

  // Con tro bang ve
  BOARD_CURSOR: 'board:cursor',

  // Canh bao phong thi
  EXAM_ALERT: 'exam:alert',

  // BUG: 'connect' la ten reserved trong Socket.IO 4.8.3 -&gt; emit se nem loi ngay!
  LAB_CONNECT: 'connect',
});

// Quy uoc hop le: &lt;feature&gt;:&lt;verb&gt; (chi chu thuong, so, gach ngang; it nhat 2 phan ngan boi ':')
const EVENT_CONVENTION_RE = /^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)+&#36;/;

// Dung 6 ten danh rieng bi nem loi khi emit trong Socket.IO 4.8.3
export const RESERVED_EVENTS = Object.freeze([
  'connect',
  'connect_error',
  'disconnect',
  'disconnecting',
  'newListener',
  'removeListener',
]);

export function validateEventRegistry(registry = EVT) {
  const names = Object.values(registry);
  const unique = new Set(names);
  const invalid = names.filter((n) =&gt; !EVENT_CONVENTION_RE.test(n));
  const reservedHit = names.filter((n) =&gt; RESERVED_EVENTS.includes(n));
  return {
    total: names.length,
    uniqueCount: unique.size,
    hasDuplicate: unique.size !== names.length,
    invalid,
    reservedHit,
    ok: unique.size === names.length &amp;&amp; invalid.length === 0 &amp;&amp; reservedHit.length === 0,
  };
}
EOF

cat &gt; chay/io-lab-3/khoi-dau/gateway.mjs &lt;&lt;'EOF'
// Gateway LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CHUA 5 NHOM SU CO)
// Hoc vien sua cac khoi TODO trong tep nay va tep events.mjs

import { Server } from 'socket.io';
import { EVT } from './events.mjs';

export const ADMIN_KEY = 'labflow-admin-key-2026';
export const MAX_DEVICE_ROOMS = 5;

export const roomKey = Object.freeze({
  user: (userId) =&gt; &#96;user:&#36;{userId}&#96;,
  lab: (labId) =&gt; &#96;lab:&#36;{labId}&#96;,
  study: (studyId) =&gt; &#96;study:&#36;{studyId}&#96;,
  device: (deviceId) =&gt; &#96;device:&#36;{deviceId}&#96;,
  role: (role) =&gt; &#96;role:&#36;{role}&#96;,
});

// TODO (Nhiem vu 3): Tra ve danh sach room tuy bien cua socket (da sap xep), loai bo room tu dong mang socket.id
export function getCustomRooms(socket) {
  return [...socket.rooms].sort();
}

// TODO (Nhiem vu 3): Tra ve danh sach ten room tuy bien trong adapter (da sap xep), bo qua cac room mang socket.id
export function getCustomAdapterRooms(io) {
  return [...io.sockets.adapter.rooms.keys()].sort();
}

// TODO (Nhiem vu 3): Gui tin nhan toi ca room lab va room user trong DUNG MOT luot phat de khong lap tin
export function sendLabMessageWithUserCopy(io, labId, userId, payload) {
  io.to(roomKey.lab(labId)).emit(EVT.LAB_MESSAGE, payload);
  io.to(roomKey.user(userId)).emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 3): Chi gui EVT.LAB_TA_NOTICE toi tro giang (role:ta) DANG O TRONG lab:&lt;labId&gt; (phep GIAO, khong phai phep HOP); tra ve so socket khop
export async function sendToTAsInLab(io, labId, payload) {
  io.to(roomKey.lab(labId)).to(roomKey.role('ta')).emit(EVT.LAB_TA_NOTICE, payload);
  return 0;
}

// TODO (Nhiem vu 6): Bao dam tin nhan chat khong bi vut goi khi transport dang ban ghi
export function sendLabMessage(io, labId, payload) {
  io.to(roomKey.lab(labId)).volatile.emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 6): Con tro bang ve tan so cao, gia tri thap -&gt; bo qua khung cu khi transport dang ban
export function sendBoardCursor(socket, labId, point) {
  socket.to(roomKey.lab(labId)).emit(EVT.BOARD_CURSOR, point);
}

// TODO (Nhiem vu 6): Khi 1 tab im lang gay timeout, giu lai mang phan hoi da toi thay vi tra []
export async function broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400) {
  try {
    const responses = await io.to(room).timeout(timeoutMs).emitWithAck(EVT.EXAM_ALERT, payload);
    return { timedOut: false, errorMessage: null, responses };
  } catch (err) {
    return { timedOut: true, errorMessage: err.message, responses: [] };
  }
}

export function createLabGateway(port) {
  const io = new Server(port, {
    cors: { origin: '*' },
  });

  const studyState = new Map();
  const hostByRoom = new Map();
  let studySeq = 0;

  // TODO (Nhiem vu 5): Gan listener 4 event vong doi adapter ('create-room', 'join-room', 'leave-room', 'delete-room')
  // Ghi vao lifecycleLog voi cac room bat dau bang 'track:' theo dang:
  //   - create-room / delete-room: &#96;&#36;{ev} &#36;{room}&#96;
  //   - join-room / leave-room   : &#96;&#36;{ev} &#36;{room} (&#36;{label})&#96;
  const lifecycleLog = [];

  io.use((socket, next) =&gt; {
    const { userId, role = 'student', label } = socket.handshake.auth || {};
    if (!userId) {
      return next(new Error('student unauthorized'));
    }
    socket.data.userId = Number(userId);
    socket.data.role = role;
    socket.data.label = label || &#96;u&#36;{userId}&#96;;
    return next();
  });

  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data;
    socket.join(roomKey.user(userId));
    if (role === 'ta') {
      socket.join(roomKey.role('ta'));
    }

    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_LEAVE, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.leave(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_MESSAGE, ({ labId, text, seq }, ack) =&gt; {
      sendLabMessage(io, labId, { labId, fromUserId: userId, text, seq });
      if (typeof ack === 'function') ack({ ok: true, seq });
    });

    // TODO (Nhiem vu 6): Sua vong lap tab; ho tro excludeAllMyTabs (false: loai 1 socket gui, true: loai moi tab cua user do)
    socket.on(EVT.LAB_TYPING, ({ labId }) =&gt; {
      io.to(roomKey.lab(labId)).emit(EVT.LAB_TYPING, { labId, userId });
    });

    socket.on(EVT.BOARD_CURSOR, ({ labId, x, y }) =&gt; {
      sendBoardCursor(socket, labId, { userId, x, y });
    });

    socket.on(EVT.STUDY_CREATE, ({ topic }, ack) =&gt; {
      studySeq += 1;
      const studyId = &#96;s&#36;{studySeq}&#96;;
      const room = roomKey.study(studyId);
      socket.join(room);
      hostByRoom.set(room, socket.id);
      studyState.set(studyId, { hostSid: socket.id, hostUserId: userId, topic });
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_JOIN, ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (!studyState.has(studyId)) {
        if (typeof ack === 'function') ack({ ok: false, error: 'study_not_found' });
        return;
      }
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    // TODO (Nhiem vu 5): Gioi han toi da MAX_DEVICE_ROOMS phong 'device:' tinh theo MOI SOCKET (khong tinh theo tung luot goi), bo qua trung lap
    socket.on(EVT.DEVICE_SUBSCRIBE, ({ deviceIds }, ack) =&gt; {
      const ids = Array.isArray(deviceIds) ? deviceIds : [];
      const added = [];
      const rejected = [];
      for (const id of ids) {
        if (added.length &gt;= MAX_DEVICE_ROOMS) {
          rejected.push(id);
          continue;
        }
        socket.join(roomKey.device(id));
        added.push(id);
      }
      if (typeof ack === 'function') {
        ack({
          ok: rejected.length === 0,
          added,
          rejected,
          totalDeviceRooms: added.length,
          limit: MAX_DEVICE_ROOMS,
        });
      }
    });

    // TODO (Nhiem vu 5): Khi host ngat ket noi, dong moi phong 'study:' do socket nay lam host:
    // bao EVT.STUDY_CLOSED ({ studyId, reason: 'host-left' }), ep thanh vien roi phong, va don hostByRoom + studyState
    socket.on('disconnect', () =&gt; {
      // BUG: bo trong -&gt; adapter tu xoa room nhung studyState &amp; hostByRoom ro ri vinh vien!
    });
  });

  // TODO (Nhiem vu 4): Bao ve namespace '/admin' bang middleware rieng kiem tra adminKey
  // (sai hoac thieu -&gt; next(new Error('admin unauthorized')))
  const adminNs = io.of('/admin');
  adminNs.on('connection', (socket) =&gt; {
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, nsp: '/admin', room });
    });
  });

  return {
    io,
    adminNs,
    studyState,
    hostByRoom,
    lifecycleLog,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}

// TODO (Nhiem vu 4): Mac dinh tu don dynamic namespace /campus-* khi socket cuoi roi di
export function createCampusServer(port, { cleanup = false } = {}) {
  const io = new Server(port, {
    cleanupEmptyChildNamespaces: cleanup,
    cors: { origin: '*' },
  });

  const campusParent = io.of(/^&#92;/campus-&#92;d+&#36;/);
  campusParent.on('connection', (socket) =&gt; {
    socket.emit('campus:welcome', { nsp: socket.nsp.name });
  });

  return {
    io,
    getNamespaceCount: () =&gt; io._nsps.size,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}
EOF

cat &gt; chay/io-lab-3/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// Bo kiem thu &amp; chan doan cho Lab chuong 3 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-3/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;
// Cong su dung: 19161-19168 (nam trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import {
  ADMIN_KEY,
  MAX_DEVICE_ROOMS,
  roomKey,
  getCustomRooms,
  getCustomAdapterRooms,
  sendLabMessageWithUserCopy,
  sendToTAsInLab,
  sendLabMessage,
  sendBoardCursor,
  broadcastExamAlertWithPartialAck,
  createLabGateway,
  createCampusServer,
} from './gateway.mjs';
import { EVT, RESERVED_EVENTS, validateEventRegistry } from './events.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: script qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function connectClient(url, auth = {}, extra = {}) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(url, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth,
      ...extra,
    });
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;connect timeout: &#36;{url}&#96;));
    }, 5000);
    c.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(c);
    });
    c.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      c.close();
      reject(err);
    });
  });
}

function emitAck(socket, event, payload) {
  return new Promise((resolve) =&gt; {
    if (payload === undefined) {
      socket.emit(event, (res) =&gt; resolve(res));
    } else {
      socket.emit(event, payload, (res) =&gt; resolve(res));
    }
  });
}

function closeClients(list) {
  for (const c of list) {
    try {
      c.removeAllListeners();
      c.close();
    } catch {}
  }
}

// ======================== NHIEM VU 3: Room patterns, Union vs Intersection, Dedup ========================
async function runTask3({ quiet = false } = {}) {
  const port = 19161;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 4 socket: A1 (student user 7, lab 42), B_TA (TA user 9, lab 42), C_TA (TA user 10, lab 99), D (student user 11, khong lab)
    const cA1 = await connectClient(url, { userId: 7, role: 'student', label: 'A1' });
    const cB = await connectClient(url, { userId: 9, role: 'ta', label: 'B_TA' });
    const cC = await connectClient(url, { userId: 10, role: 'ta', label: 'C_TA' });
    const cD = await connectClient(url, { userId: 11, role: 'student', label: 'D' });
    clients.push(cA1, cB, cC, cD);

    const joinRes = await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);
    await emitAck(cC, EVT.LAB_JOIN, 99);

    const sByLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sD = sByLabel('D');
    const dRawSize = sD.rooms.size;
    const dHasSelfSid = sD.rooms.has(sD.id);
    const dCustom = getCustomRooms(sD);
    const dCustomClean = !dCustom.includes(sD.id) &amp;&amp; dCustom.includes('user:11');

    // Do 1: Union io.to('lab:42').to('role:ta') vs Intersection sendToTAsInLab(io, 42)
    const unionCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const interCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const mapClients = [
      ['A1', cA1],
      ['B_TA', cB],
      ['C_TA', cC],
      ['D', cD],
    ];
    for (const [k, c] of mapClients) {
      c.on('probe:union', () =&gt; {
        unionCount[k] += 1;
      });
      c.on(EVT.LAB_TA_NOTICE, () =&gt; {
        interCount[k] += 1;
      });
    }

    gw.io.to(roomKey.lab(42)).to(roomKey.role('ta')).emit('probe:union', { msg: 'union' });
    await wait(120);

    await sendToTAsInLab(gw.io, 42, { msg: 'chi-ta-trong-lab-42' });
    await wait(120);

    // Do 2: Gui tin nhan lab:42 + ban sao user:7 -&gt; A1 (dang xem lab:42) chi duoc nhan DUNG 1 lan
    let a1CopyCount = 0;
    let bCopyCount = 0;
    cA1.on(EVT.LAB_MESSAGE, () =&gt; {
      a1CopyCount += 1;
    });
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      bCopyCount += 1;
    });
    sendLabMessageWithUserCopy(gw.io, 42, 7, { id: 101, text: 'hello' });
    await wait(120);

    // Do 3: adapter.rooms.get vs fetchSockets() va loc bo room sid
    const syncSize = gw.io.sockets.adapter.rooms.get(roomKey.lab(42))?.size ?? 0;
    const asyncSockets = await gw.io.in(roomKey.lab(42)).fetchSockets();
    const asyncLabels = asyncSockets.map((s) =&gt; s.data.label).sort();
    const customAdapter = getCustomAdapterRooms(gw.io);
    const adapterHasSid = customAdapter.some((name) =&gt; gw.io.sockets.sockets.has(name));

    if (!dHasSelfSid || !dCustomClean) issues.push('getCustomRooms() chua loc bo socket.id hoac thieu user:11');
    if (adapterHasSid) issues.push('getCustomAdapterRooms() chua loc bo room mang socket.id');
    if (unionCount.A1 !== 1 || unionCount.B_TA !== 1 || unionCount.C_TA !== 1 || unionCount.D !== 0) {
      issues.push(&#96;unionCount sai: &#36;{JSON.stringify(unionCount)}&#96;);
    }
    if (interCount.A1 !== 0 || interCount.B_TA !== 1 || interCount.C_TA !== 0 || interCount.D !== 0) {
      issues.push(&#96;sendToTAsInLab ro tin (nham union thanh intersection): &#36;{JSON.stringify(interCount)}&#96;);
    }
    if (a1CopyCount !== 1 || bCopyCount !== 1) {
      issues.push(&#96;sendLabMessageWithUserCopy gui lap tin: A1=&#36;{a1CopyCount}, B_TA=&#36;{bCopyCount} (phai la 1 va 1)&#96;);
    }
    if (!joinRes?.ok || syncSize !== 2 || asyncLabels.join(',') !== 'A1,B_TA') {
      issues.push(&#96;kiem tra room lab:42 sai: syncSize=&#36;{syncSize}, fetchSockets=&#36;{asyncLabels.join(',')}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===');
      console.log(&#96;socket D: raw rooms.size=&#36;{dRawSize} (co sid tu dong=&#36;{dHasSelfSid}) | customRooms=&#36;{JSON.stringify(dCustom)}&#96;);
      console.log(&#96;adapter.rooms.get('lab:42').size = &#36;{syncSize} | fetchSockets('lab:42') = &#36;{JSON.stringify(asyncLabels)}&#96;);
      console.log(&#96;adapter custom rooms (da loc sid) = &#36;{JSON.stringify(customAdapter)}&#96;);
      console.log(&#96;io.to('lab:42').to('role:ta') [UNION]       -&gt; &#36;{JSON.stringify(unionCount)}&#96;);
      console.log(&#96;sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; &#36;{JSON.stringify(interCount)}&#96;);
      console.log(&#96;sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=&#36;{a1CopyCount} B_TA=&#36;{bCopyCount}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 4: Namespace /admin &amp; Dynamic Namespace Cleanup ========================
async function runTask4({ quiet = false } = {}) {
  const portMain = 19162;
  const portLeak = 19163;
  const portClean = 19164;
  const gw = createLabGateway(portMain);
  const clients = [];
  const issues = [];

  try {
    const base = &#96;http://127.0.0.1:&#36;{portMain}&#96;;

    // 1) Dung chung 1 Manager (multiplexing) de chung minh 1 ket noi engine.io cho '/' va '/admin'
    const cRoot = clientIo(base, {
      transports: ['websocket'],
      reconnection: false,
      auth: { userId: 7, role: 'student', label: 'root' },
    });
    const cAdmin = clientIo(&#96;&#36;{base}/admin&#96;, {
      transports: ['websocket'],
      reconnection: false,
      auth: { adminKey: ADMIN_KEY },
    });
    clients.push(cRoot, cAdmin);

    await Promise.all([
      new Promise((res, rej) =&gt; {
        cRoot.once('connect', res);
        cRoot.once('connect_error', rej);
      }),
      new Promise((res, rej) =&gt; {
        cAdmin.once('connect', res);
        cAdmin.once('connect_error', rej);
      }),
    ]);

    const sameManager = cRoot.io === cAdmin.io;
    const sameEngineId = cRoot.io.engine.id === cAdmin.io.engine.id;
    const diffSocketId = cRoot.id !== cAdmin.id;

    // 2) Kiem tra buc tuong cung auth: client khong co adminKey vao '/admin' phai bi tu choi
    let badAdminErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cBad = await connectClient(&#96;&#36;{base}/admin&#96;, { userId: 7, role: 'student' });
      clients.push(cBad);
    } catch (e) {
      badAdminErr = e.message;
    }

    // 3) Kiem tra namespace khong khai bao '/khong-ton-tai'
    let invalidNsErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cInv = await connectClient(&#96;&#36;{base}/khong-ton-tai&#96;, { userId: 7 });
      clients.push(cInv);
    } catch (e) {
      invalidNsErr = e.message;
    }

    // 4) Ca 2 cung join 'lab:42' o namespace cua minh -&gt; emit KHONG vuot tuong
    await emitAck(cRoot, EVT.LAB_JOIN, 42);
    await emitAck(cAdmin, EVT.LAB_JOIN, 42);
    let rootHits = 0;
    let adminHits = 0;
    cRoot.on('audit:ping', () =&gt; {
      rootHits += 1;
    });
    cAdmin.on('audit:ping', () =&gt; {
      adminHits += 1;
    });

    gw.io.to('lab:42').emit('audit:ping', { from: '/' });
    await wait(100);
    const afterRootEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    gw.adminNs.to('lab:42').emit('audit:ping', { from: '/admin' });
    await wait(100);
    const afterAdminEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    const rootRoomSize = gw.io.sockets.adapter.rooms.get('lab:42')?.size ?? 0;
    const adminRoomSize = gw.adminNs.adapter.rooms.get('lab:42')?.size ?? 0;

    // 5) Dynamic namespace: 200 tenant vao roi roi het (tat cleanup vs mac dinh cua createCampusServer)
    async function runCampusChurn(port, opts) {
      const srv = createCampusServer(port, opts);
      try {
        const before = srv.getNamespaceCount();
        for (let batch = 0; batch &lt; 4; batch += 1) {
          const batchClients = [];
          for (let i = 1; i &lt;= 50; i += 1) {
            const id = batch * 50 + i;
            batchClients.push(
              connectClient(&#96;http://127.0.0.1:&#36;{port}/campus-&#36;{id}&#96;, {}, { forceNew: true })
            );
          }
          const connected = await Promise.all(batchClients);
          closeClients(connected);
          await wait(120);
        }
        await wait(150);
        const after = srv.getNamespaceCount();
        return { before, after };
      } finally {
        await srv.close();
      }
    }

    const leakRun = await runCampusChurn(portLeak, { cleanup: false });
    const cleanRun = await runCampusChurn(portClean);

    if (!sameManager || !sameEngineId || !diffSocketId) {
      issues.push(&#96;multiplexing sai: sameManager=&#36;{sameManager} sameEngineId=&#36;{sameEngineId} diffSocketId=&#36;{diffSocketId}&#96;);
    }
    if (badAdminErr !== 'admin unauthorized') {
      issues.push(&#96;/admin khong chan client thieu adminKey (nhan: "&#36;{badAdminErr}")&#96;);
    }
    if (invalidNsErr !== 'Invalid namespace') {
      issues.push(&#96;namespace la khong tra "Invalid namespace" (nhan: "&#36;{invalidNsErr}")&#96;);
    }
    if (afterRootEmit !== 'root=1 admin=0' || afterAdminEmit !== 'root=1 admin=1') {
      issues.push(&#96;emit vuot ranh gioi namespace: &#36;{afterRootEmit} -&gt; &#36;{afterAdminEmit}&#96;);
    }
    if (cleanRun.after !== 1) {
      issues.push(&#96;dynamic namespace van leak khi mac dinh createCampusServer(): con &#36;{cleanRun.after} namespace (phai la 1)&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===');
      console.log(&#96;multiplexing '/' + '/admin': sameManager=&#36;{sameManager} | sameEngineId=&#36;{sameEngineId} | diffSocketId=&#36;{diffSocketId}&#96;);
      console.log(&#96;auth '/admin' sai key      : connect_error "&#36;{badAdminErr}"&#96;);
      console.log(&#96;namespace '/khong-ton-tai' : connect_error "&#36;{invalidNsErr}"&#96;);
      console.log(&#96;room 'lab:42' doc lap      : '/' size=&#36;{rootRoomSize} | '/admin' size=&#36;{adminRoomSize}&#96;);
      console.log(&#96;emit '/' -&gt; &#36;{afterRootEmit} | emit '/admin' -&gt; &#36;{afterAdminEmit}&#96;);
      console.log(&#96;dynamic /campus-* (200 roi): cleanup=false -&gt; &#36;{leakRun.before} -&gt; &#36;{leakRun.after} ns | mac dinh createCampusServer -&gt; &#36;{cleanRun.before} -&gt; &#36;{cleanRun.after} ns&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 5: Room Lifecycle, Side-State Cleanup &amp; Per-Socket Device Cap ========================
async function runTask5({ quiet = false } = {}) {
  const port = 19165;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;

    // 1) Theo doi 4 event vong doi adapter tren room 'track:demo'
    const c1 = await connectClient(url, { userId: 21, label: 'S1' });
    const c2 = await connectClient(url, { userId: 22, label: 'S2' });
    clients.push(c1, c2);
    const s1 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S1');
    const s2 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S2');

    s1.join('track:demo');
    s2.join('track:demo');
    const midCount = gw.io.sockets.adapter.rooms.get('track:demo')?.size ?? 0;
    s1.leave('track:demo');
    s2.leave('track:demo');
    const endExists = gw.io.sockets.adapter.rooms.has('track:demo');

    // 2) Bay emit -&gt; leave (goi da vao I/O queue van den) vs leave -&gt; emit (khong den)
    const leaveRace = [];
    c1.on('race:msg', (m) =&gt; leaveRace.push(m));
    s1.join('race:A');
    gw.io.to('race:A').emit('race:msg', 'A:emit-roi-leave');
    s1.leave('race:A');
    s1.join('race:B');
    s1.leave('race:B');
    gw.io.to('race:B').emit('race:msg', 'B:leave-roi-emit');
    await wait(120);

    // 3) Phong hoc nhom tam thoi (ephemeral room): host tao, guest vao, host disconnect -&gt; guest nhan study:closed, bi leave
    const host = await connectClient(url, { userId: 30, label: 'Host' });
    const guest = await connectClient(url, { userId: 31, label: 'Guest' });
    clients.push(host, guest);

    let guestClosedReason = null;
    guest.on(EVT.STUDY_CLOSED, (p) =&gt; {
      guestClosedReason = p?.reason ?? 'missing';
    });

    const created = await emitAck(host, EVT.STUDY_CREATE, { topic: 'On thi SDN302' });
    await emitAck(guest, EVT.STUDY_JOIN, { studyId: created.studyId });
    host.close();
    await wait(150);

    const guestStillInStudy = gw.io.sockets.adapter.rooms.has(created.room);
    guest.close();
    await wait(80);

    // 4) Churn 50 host tao phong roi disconnect -&gt; adapter tu xoa het room study:, nhung side-state co ro ri khong?
    for (let i = 0; i &lt; 50; i += 1) {
      const h = await connectClient(url, { userId: 100 + i, label: &#96;H&#36;{i}&#96; });
      await emitAck(h, EVT.STUDY_CREATE, { topic: &#96;Session &#36;{i}&#96; });
      h.close();
    }
    await wait(200);
    const studyRoomsLeft = [...gw.io.sockets.adapter.rooms.keys()].filter((r) =&gt;
      r.startsWith('study:')
    ).length;

    // 5) Tran 5 phong device: tinh theo MOI SOCKET (sua loi e9ed78dc6)
    const sub1 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d1', 'd2', 'd3', 'd4'] });
    const sub2 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d5', 'd6', 'd7', 'd8'] });
    const actualDeviceCount = [...s1.rooms].filter((r) =&gt; r.startsWith('device:')).length;

    const expectedLifecycle = [
      'create-room track:demo',
      'join-room track:demo (S1)',
      'join-room track:demo (S2)',
      'leave-room track:demo (S1)',
      'leave-room track:demo (S2)',
      'delete-room track:demo',
    ];
    if (gw.lifecycleLog.join('|') !== expectedLifecycle.join('|')) {
      issues.push(&#96;adapter lifecycle events sai: &#36;{JSON.stringify(gw.lifecycleLog)}&#96;);
    }
    if (midCount !== 2 || endExists) {
      issues.push(&#96;vong doi room track:demo sai: mid=&#36;{midCount} endExists=&#36;{endExists}&#96;);
    }
    if (guestClosedReason !== 'host-left' || guestStillInStudy) {
      issues.push(&#96;host disconnect khong dong phong dung: guestClosedReason=&#36;{guestClosedReason} roomStillExists=&#36;{guestStillInStudy}&#96;);
    }
    if (studyRoomsLeft !== 0 || gw.studyState.size !== 0 || gw.hostByRoom.size !== 0) {
      issues.push(&#96;ro ri side-state: adapterStudy=&#36;{studyRoomsLeft} studyState=&#36;{gw.studyState.size} hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
    }
    if (actualDeviceCount !== MAX_DEVICE_ROOMS || sub2.rejected?.length !== 3) {
      issues.push(&#96;tran device: bi vuot: actualDeviceCount=&#36;{actualDeviceCount} (tran=&#36;{MAX_DEVICE_ROOMS}), sub2=&#36;{JSON.stringify(sub2)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===');
      console.log(&#96;adapter events (track:demo): &#36;{gw.lifecycleLog.join(' -&gt; ')}&#96;);
      console.log(&#96;emit/leave race            : client nhan &#36;{JSON.stringify(leaveRace)}&#96;);
      console.log(&#96;host roi phong tam         : guestClosedReason=&#36;{guestClosedReason} | roomStillExists=&#36;{guestStillInStudy}&#96;);
      console.log(&#96;sau 50 host vao roi roi    : adapter study:=&#36;{studyRoomsLeft} | studyState=&#36;{gw.studyState.size} | hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
      console.log(&#96;device:subscribe (4 + 4)   : luot1 added=&#36;{sub1.added?.length} | luot2 added=&#36;{sub2.added?.length} rejected=&#36;{sub2.rejected?.length} | tong tren socket=&#36;{actualDeviceCount}/&#36;{MAX_DEVICE_ROOMS}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 6: 8 Broadcast Variants, Volatile vs Chat, Ack Timeout ========================
async function runTask6({ quiet = false } = {}) {
  const port = 19166;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // A1 &amp; A2: hai tab cua user 7 trong lab:42; B: user 9 trong lab:42; C: user 11 ngoai lab:42
    const cA1 = await connectClient(url, { userId: 7, label: 'A1' });
    const cA2 = await connectClient(url, { userId: 7, label: 'A2' });
    const cB = await connectClient(url, { userId: 9, label: 'B' });
    const cC = await connectClient(url, { userId: 11, label: 'C' });
    clients.push(cA1, cA2, cB, cC);

    await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cA2, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);

    const byLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sA1 = byLabel('A1');
    const sA2 = byLabel('A2');

    // 1) Bang 8 bien the broadcast
    const names = ['A1', 'A2', 'B', 'C'];
    const cMap = { A1: cA1, A2: cA2, B: cB, C: cC };
    const counts = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on('bc:probe', () =&gt; {
        counts[k] += 1;
      });
    }

    const matrixLines = [];
    async function probe(label, fn, expected) {
      for (const k of names) counts[k] = 0;
      fn();
      await wait(90);
      const line = names.map((k) =&gt; &#96;&#36;{k}:&#36;{counts[k]}&#96;).join(' ');
      matrixLines.push(&#96;&#36;{label.padEnd(36)} &#36;{line}&#96;);
      if (line !== expected) {
        issues.push(&#96;bien the "&#36;{label}" sai: nhan "&#36;{line}", mong "&#36;{expected}"&#96;);
      }
    }

    await probe('1 io.emit', () =&gt; gw.io.emit('bc:probe'), 'A1:1 A2:1 B:1 C:1');
    await probe("2 io.to('lab:42')", () =&gt; gw.io.to('lab:42').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe("3 io.to('lab:42').to('user:7')", () =&gt; gw.io.to('lab:42').to('user:7').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe('4 socket.emit (A1)', () =&gt; sA1.emit('bc:probe'), 'A1:1 A2:0 B:0 C:0');
    await probe("5 socket.to('lab:42') (A1)", () =&gt; sA1.to('lab:42').emit('bc:probe'), 'A1:0 A2:1 B:1 C:0');
    await probe('6 socket.broadcast.emit (A1)', () =&gt; sA1.broadcast.emit('bc:probe'), 'A1:0 A2:1 B:1 C:1');
    await probe("7 io.to('lab:42').except('user:7')", () =&gt; gw.io.to('lab:42').except('user:7').emit('bc:probe'), 'A1:0 A2:0 B:1 C:0');
    await probe("8 io.to('lab:42').except(sid_A2)", () =&gt; gw.io.to('lab:42').except(sA2.id).emit('bc:probe'), 'A1:1 A2:0 B:1 C:0');

    // 2) Kiem tra lab:typing tu handler that cua gateway (khong vong lap tab)
    const typ = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on(EVT.LAB_TYPING, () =&gt; {
        typ[k] += 1;
      });
    }
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: false });
    await wait(90);
    const typSingle = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    for (const k of names) typ[k] = 0;
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: true });
    await wait(90);
    const typAllTabs = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    if (typSingle !== 'A1:0 A2:1 B:1 C:0') {
      issues.push(&#96;lab:typing bi vong lap tab: &#36;{typSingle} (mong A1:0 A2:1 B:1 C:0)&#96;);
    }
    if (typAllTabs !== 'A1:0 A2:0 B:1 C:0') {
      issues.push(&#96;lab:typing excludeAllMyTabs sai: &#36;{typAllTabs} (mong A1:0 A2:0 B:1 C:0)&#96;);
    }

    // 3) Burst 200 tin qua sendLabMessage (KHONG volatile -&gt; phai du 200/200) vs sendBoardCursor (CO volatile -&gt; drop phan lon)
    let chatReceived = 0;
    let cursorReceived = 0;
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      chatReceived += 1;
    });
    cB.on(EVT.BOARD_CURSOR, () =&gt; {
      cursorReceived += 1;
    });

    for (let i = 0; i &lt; 200; i += 1) {
      sendLabMessage(gw.io, 42, { labId: 42, fromUserId: 7, text: &#96;m&#36;{i}&#96;, seq: i });
    }
    await wait(250);

    for (let i = 0; i &lt; 200; i += 1) {
      sendBoardCursor(sA1, 42, { userId: 7, x: i, y: i });
    }
    await wait(200);

    if (chatReceived !== 200) {
      issues.push(&#96;sendLabMessage bi rot tin (con dung volatile?): nhan &#36;{chatReceived}/200&#96;);
    }
    if (cursorReceived &gt;= 200) {
      issues.push(&#96;sendBoardCursor chua bat volatile (xep hang du &#36;{cursorReceived}/200 khung cu)&#96;);
    }

    // 4) Broadcast + ack timeout: 3 tab trong lab:42, A1 &amp; A2 tra loi, B im lang
    cA1.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A1-ok'));
    cA2.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A2-ok'));
    // cB co tinh KHONG goi ack

    let emitWithAckThrew = false;
    let emitWithAckErrResponses = [];
    try {
      await gw.io.to('lab:42').timeout(350).emitWithAck(EVT.EXAM_ALERT, { code: 'STOP' });
    } catch (err) {
      emitWithAckThrew = true;
      emitWithAckErrResponses = Array.isArray(err.responses) ? [...err.responses].sort() : [];
    }

    const partialResult = await broadcastExamAlertWithPartialAck(gw.io, 'lab:42', { code: 'STOP' }, 350);
    const sortedReplies = [...partialResult.responses].sort();

    if (!emitWithAckThrew || emitWithAckErrResponses.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;emitWithAck khong gan err.responses nhu mong doi: &#36;{JSON.stringify(emitWithAckErrResponses)}&#96;);
    }
    if (!partialResult.timedOut || sortedReplies.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;broadcastExamAlertWithPartialAck mat phan hoi cuc bo: &#36;{JSON.stringify(partialResult)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===');
      for (const line of matrixLines) console.log(&#96;  &#36;{line}&#96;);
      console.log(&#96;lab:typing (socket.to)     -&gt; &#36;{typSingle}&#96;);
      console.log(&#96;lab:typing (except user:7) -&gt; &#36;{typAllTabs}&#96;);
      console.log(&#96;burst 200 tin: lab:message=&#36;{chatReceived}/200 (khong volatile) | board:cursor=&#36;{cursorReceived}/200 (volatile, drop khi ban)&#96;);
      console.log(&#96;exam:alert timeout 350ms   : emitWithAck threw=&#36;{emitWithAckThrew} err.responses=&#36;{JSON.stringify(emitWithAckErrResponses)} | helper timedOut=&#36;{partialResult.timedOut} responses=&#36;{JSON.stringify(sortedReplies)}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 7: Event Convention, 6 Reserved Names &amp; Manager Reconnect ========================
async function runTask7({ quiet = false } = {}) {
  const portReserved = 19167;
  const portReconnect = 19168;
  const issues = [];
  let io1 = null;
  let io2 = null;
  const clients = [];

  try {
    // 1) Kiem tra bang hang so EVT
    const reg = validateEventRegistry(EVT);
    if (!reg.ok) {
      issues.push(&#96;bang EVT sai quy uoc: duplicate=&#36;{reg.hasDuplicate} invalid=&#36;{JSON.stringify(reg.invalid)} reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
    }

    // 2) Chung minh 2 feature post:reacted va presence:update KHONG dung nhau (0 TypeError)
    io1 = new Server(portReserved);
    const c1 = await connectClient(&#96;http://127.0.0.1:&#36;{portReserved}&#96;);
    clients.push(c1);
    const s1 = [...io1.sockets.sockets.values()][0];

    const featureLog = [];
    const errors = [];
    c1.on(EVT.POST_REACTED, (p) =&gt; {
      try {
        featureLog.push(&#96;post:&#36;{p.post.id}=&#36;{p.likes}&#96;);
      } catch (e) {
        errors.push(&#96;post:&#36;{e.name}&#96;);
      }
    });
    c1.on(EVT.PRESENCE_UPDATE, (p) =&gt; {
      try {
        featureLog.push(&#96;presence:&#36;{p.user.id}=&#36;{p.status}&#96;);
      } catch (e) {
        errors.push(&#96;presence:&#36;{e.name}&#96;);
      }
    });

    s1.emit(EVT.POST_REACTED, { post: { id: 7 }, likes: 12 });
    s1.emit(EVT.PRESENCE_UPDATE, { user: { id: 9 }, status: 'online' });
    await wait(100);

    if (errors.length &gt; 0 || featureLog.join(',') !== 'post:7=12,presence:9=online') {
      issues.push(&#96;xung dot ten event (&#36;{EVT.POST_REACTED} vs &#36;{EVT.PRESENCE_UPDATE}): errors=&#36;{JSON.stringify(errors)}&#96;);
    }

    // 3) Kiem tra emit EVT.LAB_CONNECT + 11 ten (6 ten reserved bi nem loi vs 5 ten thuong di qua)
    let labConnectStatus = 'OK';
    try {
      s1.emit(EVT.LAB_CONNECT, { ok: true });
    } catch (e) {
      labConnectStatus = &#96;THROW: &#36;{e.message}&#96;;
      issues.push(&#96;EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") nem loi: &#36;{e.message}&#96;);
    }

    const testNames = [
      'connect',
      'connect_error',
      'disconnect',
      'disconnecting',
      'newListener',
      'removeListener',
      'error',
      'ping',
      'pong',
      'reconnect',
      'lab:connect',
    ];
    const thrownNames = [];
    const allowedNames = [];
    for (const name of testNames) {
      try {
        s1.emit(name, { ok: true });
        allowedNames.push(name);
      } catch (e) {
        if (String(e.message).includes('reserved event name')) {
          thrownNames.push(name);
        }
      }
    }

    if (thrownNames.join(',') !== RESERVED_EVENTS.join(',')) {
      issues.push(&#96;danh sach reserved nem loi sai: &#36;{JSON.stringify(thrownNames)}&#96;);
    }

    // 4) Bay socket.on('reconnect') vs socket.io.on('reconnect') khi restart server
    io2 = new Server(portReconnect);
    const c2 = clientIo(&#96;http://127.0.0.1:&#36;{portReconnect}&#96;, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 150,
      reconnectionDelayMax: 200,
      forceNew: true,
    });
    clients.push(c2);

    let socketReconnectHits = 0;
    let managerReconnectHits = 0;
    c2.on('reconnect', () =&gt; {
      socketReconnectHits += 1;
    });
    c2.io.on('reconnect', () =&gt; {
      managerReconnectHits += 1;
    });

    await new Promise((r) =&gt; c2.once('connect', r));
    await new Promise((r) =&gt; io2.close(() =&gt; r()));
    await wait(120);
    io2 = new Server(portReconnect);
    await new Promise((res, rej) =&gt; {
      const t = setTimeout(() =&gt; rej(new Error('reconnect timeout')), 4000);
      c2.once('connect', () =&gt; {
        clearTimeout(t);
        res();
      });
    });
    await wait(80);

    if (socketReconnectHits !== 0 || managerReconnectHits !== 1) {
      issues.push(&#96;reconnect trap sai: socket.on=&#36;{socketReconnectHits}, socket.io.on=&#36;{managerReconnectHits}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===');
      console.log(&#96;EVT registry (&#36;{reg.total} ten): unique=&#36;{reg.uniqueCount} | invalid=&#36;{JSON.stringify(reg.invalid)} | reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
      console.log(&#96;post:reacted + presence:update: log=&#36;{JSON.stringify(featureLog)} | errors=&#36;{JSON.stringify(errors)}&#96;);
      console.log(&#96;emit EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") -&gt; &#36;{labConnectStatus}&#96;);
      console.log(&#96;6 ten reserved NEM LOI        : &#36;{thrownNames.join(', ')}&#96;);
      console.log(&#96;5 ten thuong GUI DUOC         : &#36;{allowedNames.join(', ')}&#96;);
      console.log(&#96;sau restart server cung cong  : socket.on('reconnect')=&#36;{socketReconnectHits} | socket.io.on('reconnect')=&#36;{managerReconnectHits}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 7: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    if (io1) await new Promise((r) =&gt; io1.close(() =&gt; r()));
    if (io2) await new Promise((r) =&gt; io2.close(() =&gt; r()));
  }
}

// ======================== CHAN DOAN NHANH (TASK 1) ========================
async function runDiagnose() {
  console.log('=== CHAN DOAN 5 SU CO LABFLOW SPRINT 3 (TREN MA HIEN TAI) ===');
  const results = [
    ['Su co 1 (Room union/dedup/sid)', await runTask3({ quiet: true })],
    ['Su co 2 (Namespace /admin &amp; leak)', await runTask4({ quiet: true })],
    ['Su co 3 (Study side-state &amp; cap)', await runTask5({ quiet: true })],
    ['Su co 4 (Broadcast/volatile/ack)', await runTask6({ quiet: true })],
    ['Su co 5 (Event name &amp; reserved)', await runTask7({ quiet: true })],
  ];
  let failCount = 0;
  for (const [label, r] of results) {
    if (r.pass) {
      console.log(&#96;  [OK]   &#36;{label}&#96;);
    } else {
      failCount += 1;
      console.log(&#96;  [LOI]  &#36;{label}&#96;);
      for (const iss of r.issues) console.log(&#96;         - &#36;{iss}&#96;);
    }
  }
  console.log(&#96;TONG KET CHAN DOAN: &#36;{failCount}/5 nhom su co dang hong.&#96;);
}

async function main() {
  const mode = process.argv[2] || 'all';
  if (mode === 'diagnose') {
    await runDiagnose();
    process.exit(0);
  }
  if (mode === '3') {
    const r = await runTask3();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '4') {
    const r = await runTask4();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '5') {
    const r = await runTask5();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '6') {
    const r = await runTask6();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '7') {
    const r = await runTask7();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === 'all') {
    const tasks = [runTask3, runTask4, runTask5, runTask6, runTask7];
    let passed = 0;
    for (const fn of tasks) {
      const r = await fn();
      if (r.pass) passed += 1;
      console.log('');
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/5 nhiem vu PASS ===&#96;);
    process.exit(passed === 5 ? 0 : 1);
  }
  console.error('Cach dung: node kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;');
  process.exit(2);
}

main().catch((err) =&gt; {
  console.error('Loi chay kiem-thu:', err);
  process.exit(1);
});
EOF</code></pre>



<p><strong>Step 2 — Read-only test harness (already written by the 📦 block):</strong> Expand the block below to read <code>chay/io-lab-3/khoi-dau/kiem-thu.mjs</code>; keep it verbatim.</p>
<details><summary>Read-only harness file: <code>chay/io-lab-3/khoi-dau/kiem-thu.mjs</code></summary>
<pre><code class="language-javascript">// Bo kiem thu &amp; chan doan cho Lab chuong 3 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-3/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;
// Cong su dung: 19161-19168 (nam trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import {
  ADMIN_KEY,
  MAX_DEVICE_ROOMS,
  roomKey,
  getCustomRooms,
  getCustomAdapterRooms,
  sendLabMessageWithUserCopy,
  sendToTAsInLab,
  sendLabMessage,
  sendBoardCursor,
  broadcastExamAlertWithPartialAck,
  createLabGateway,
  createCampusServer,
} from './gateway.mjs';
import { EVT, RESERVED_EVENTS, validateEventRegistry } from './events.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: script qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function connectClient(url, auth = {}, extra = {}) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(url, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth,
      ...extra,
    });
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;connect timeout: &#36;{url}&#96;));
    }, 5000);
    c.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(c);
    });
    c.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      c.close();
      reject(err);
    });
  });
}

function emitAck(socket, event, payload) {
  return new Promise((resolve) =&gt; {
    if (payload === undefined) {
      socket.emit(event, (res) =&gt; resolve(res));
    } else {
      socket.emit(event, payload, (res) =&gt; resolve(res));
    }
  });
}

function closeClients(list) {
  for (const c of list) {
    try {
      c.removeAllListeners();
      c.close();
    } catch {}
  }
}

// ======================== NHIEM VU 3: Room patterns, Union vs Intersection, Dedup ========================
async function runTask3({ quiet = false } = {}) {
  const port = 19161;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 4 socket: A1 (student user 7, lab 42), B_TA (TA user 9, lab 42), C_TA (TA user 10, lab 99), D (student user 11, khong lab)
    const cA1 = await connectClient(url, { userId: 7, role: 'student', label: 'A1' });
    const cB = await connectClient(url, { userId: 9, role: 'ta', label: 'B_TA' });
    const cC = await connectClient(url, { userId: 10, role: 'ta', label: 'C_TA' });
    const cD = await connectClient(url, { userId: 11, role: 'student', label: 'D' });
    clients.push(cA1, cB, cC, cD);

    const joinRes = await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);
    await emitAck(cC, EVT.LAB_JOIN, 99);

    const sByLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sD = sByLabel('D');
    const dRawSize = sD.rooms.size;
    const dHasSelfSid = sD.rooms.has(sD.id);
    const dCustom = getCustomRooms(sD);
    const dCustomClean = !dCustom.includes(sD.id) &amp;&amp; dCustom.includes('user:11');

    // Do 1: Union io.to('lab:42').to('role:ta') vs Intersection sendToTAsInLab(io, 42)
    const unionCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const interCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const mapClients = [
      ['A1', cA1],
      ['B_TA', cB],
      ['C_TA', cC],
      ['D', cD],
    ];
    for (const [k, c] of mapClients) {
      c.on('probe:union', () =&gt; {
        unionCount[k] += 1;
      });
      c.on(EVT.LAB_TA_NOTICE, () =&gt; {
        interCount[k] += 1;
      });
    }

    gw.io.to(roomKey.lab(42)).to(roomKey.role('ta')).emit('probe:union', { msg: 'union' });
    await wait(120);

    await sendToTAsInLab(gw.io, 42, { msg: 'chi-ta-trong-lab-42' });
    await wait(120);

    // Do 2: Gui tin nhan lab:42 + ban sao user:7 -&gt; A1 (dang xem lab:42) chi duoc nhan DUNG 1 lan
    let a1CopyCount = 0;
    let bCopyCount = 0;
    cA1.on(EVT.LAB_MESSAGE, () =&gt; {
      a1CopyCount += 1;
    });
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      bCopyCount += 1;
    });
    sendLabMessageWithUserCopy(gw.io, 42, 7, { id: 101, text: 'hello' });
    await wait(120);

    // Do 3: adapter.rooms.get vs fetchSockets() va loc bo room sid
    const syncSize = gw.io.sockets.adapter.rooms.get(roomKey.lab(42))?.size ?? 0;
    const asyncSockets = await gw.io.in(roomKey.lab(42)).fetchSockets();
    const asyncLabels = asyncSockets.map((s) =&gt; s.data.label).sort();
    const customAdapter = getCustomAdapterRooms(gw.io);
    const adapterHasSid = customAdapter.some((name) =&gt; gw.io.sockets.sockets.has(name));

    if (!dHasSelfSid || !dCustomClean) issues.push('getCustomRooms() chua loc bo socket.id hoac thieu user:11');
    if (adapterHasSid) issues.push('getCustomAdapterRooms() chua loc bo room mang socket.id');
    if (unionCount.A1 !== 1 || unionCount.B_TA !== 1 || unionCount.C_TA !== 1 || unionCount.D !== 0) {
      issues.push(&#96;unionCount sai: &#36;{JSON.stringify(unionCount)}&#96;);
    }
    if (interCount.A1 !== 0 || interCount.B_TA !== 1 || interCount.C_TA !== 0 || interCount.D !== 0) {
      issues.push(&#96;sendToTAsInLab ro tin (nham union thanh intersection): &#36;{JSON.stringify(interCount)}&#96;);
    }
    if (a1CopyCount !== 1 || bCopyCount !== 1) {
      issues.push(&#96;sendLabMessageWithUserCopy gui lap tin: A1=&#36;{a1CopyCount}, B_TA=&#36;{bCopyCount} (phai la 1 va 1)&#96;);
    }
    if (!joinRes?.ok || syncSize !== 2 || asyncLabels.join(',') !== 'A1,B_TA') {
      issues.push(&#96;kiem tra room lab:42 sai: syncSize=&#36;{syncSize}, fetchSockets=&#36;{asyncLabels.join(',')}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===');
      console.log(&#96;socket D: raw rooms.size=&#36;{dRawSize} (co sid tu dong=&#36;{dHasSelfSid}) | customRooms=&#36;{JSON.stringify(dCustom)}&#96;);
      console.log(&#96;adapter.rooms.get('lab:42').size = &#36;{syncSize} | fetchSockets('lab:42') = &#36;{JSON.stringify(asyncLabels)}&#96;);
      console.log(&#96;adapter custom rooms (da loc sid) = &#36;{JSON.stringify(customAdapter)}&#96;);
      console.log(&#96;io.to('lab:42').to('role:ta') [UNION]       -&gt; &#36;{JSON.stringify(unionCount)}&#96;);
      console.log(&#96;sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; &#36;{JSON.stringify(interCount)}&#96;);
      console.log(&#96;sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=&#36;{a1CopyCount} B_TA=&#36;{bCopyCount}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 4: Namespace /admin &amp; Dynamic Namespace Cleanup ========================
async function runTask4({ quiet = false } = {}) {
  const portMain = 19162;
  const portLeak = 19163;
  const portClean = 19164;
  const gw = createLabGateway(portMain);
  const clients = [];
  const issues = [];

  try {
    const base = &#96;http://127.0.0.1:&#36;{portMain}&#96;;

    // 1) Dung chung 1 Manager (multiplexing) de chung minh 1 ket noi engine.io cho '/' va '/admin'
    const cRoot = clientIo(base, {
      transports: ['websocket'],
      reconnection: false,
      auth: { userId: 7, role: 'student', label: 'root' },
    });
    const cAdmin = clientIo(&#96;&#36;{base}/admin&#96;, {
      transports: ['websocket'],
      reconnection: false,
      auth: { adminKey: ADMIN_KEY },
    });
    clients.push(cRoot, cAdmin);

    await Promise.all([
      new Promise((res, rej) =&gt; {
        cRoot.once('connect', res);
        cRoot.once('connect_error', rej);
      }),
      new Promise((res, rej) =&gt; {
        cAdmin.once('connect', res);
        cAdmin.once('connect_error', rej);
      }),
    ]);

    const sameManager = cRoot.io === cAdmin.io;
    const sameEngineId = cRoot.io.engine.id === cAdmin.io.engine.id;
    const diffSocketId = cRoot.id !== cAdmin.id;

    // 2) Kiem tra buc tuong cung auth: client khong co adminKey vao '/admin' phai bi tu choi
    let badAdminErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cBad = await connectClient(&#96;&#36;{base}/admin&#96;, { userId: 7, role: 'student' });
      clients.push(cBad);
    } catch (e) {
      badAdminErr = e.message;
    }

    // 3) Kiem tra namespace khong khai bao '/khong-ton-tai'
    let invalidNsErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cInv = await connectClient(&#96;&#36;{base}/khong-ton-tai&#96;, { userId: 7 });
      clients.push(cInv);
    } catch (e) {
      invalidNsErr = e.message;
    }

    // 4) Ca 2 cung join 'lab:42' o namespace cua minh -&gt; emit KHONG vuot tuong
    await emitAck(cRoot, EVT.LAB_JOIN, 42);
    await emitAck(cAdmin, EVT.LAB_JOIN, 42);
    let rootHits = 0;
    let adminHits = 0;
    cRoot.on('audit:ping', () =&gt; {
      rootHits += 1;
    });
    cAdmin.on('audit:ping', () =&gt; {
      adminHits += 1;
    });

    gw.io.to('lab:42').emit('audit:ping', { from: '/' });
    await wait(100);
    const afterRootEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    gw.adminNs.to('lab:42').emit('audit:ping', { from: '/admin' });
    await wait(100);
    const afterAdminEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    const rootRoomSize = gw.io.sockets.adapter.rooms.get('lab:42')?.size ?? 0;
    const adminRoomSize = gw.adminNs.adapter.rooms.get('lab:42')?.size ?? 0;

    // 5) Dynamic namespace: 200 tenant vao roi roi het (tat cleanup vs mac dinh cua createCampusServer)
    async function runCampusChurn(port, opts) {
      const srv = createCampusServer(port, opts);
      try {
        const before = srv.getNamespaceCount();
        for (let batch = 0; batch &lt; 4; batch += 1) {
          const batchClients = [];
          for (let i = 1; i &lt;= 50; i += 1) {
            const id = batch * 50 + i;
            batchClients.push(
              connectClient(&#96;http://127.0.0.1:&#36;{port}/campus-&#36;{id}&#96;, {}, { forceNew: true })
            );
          }
          const connected = await Promise.all(batchClients);
          closeClients(connected);
          await wait(120);
        }
        await wait(150);
        const after = srv.getNamespaceCount();
        return { before, after };
      } finally {
        await srv.close();
      }
    }

    const leakRun = await runCampusChurn(portLeak, { cleanup: false });
    const cleanRun = await runCampusChurn(portClean);

    if (!sameManager || !sameEngineId || !diffSocketId) {
      issues.push(&#96;multiplexing sai: sameManager=&#36;{sameManager} sameEngineId=&#36;{sameEngineId} diffSocketId=&#36;{diffSocketId}&#96;);
    }
    if (badAdminErr !== 'admin unauthorized') {
      issues.push(&#96;/admin khong chan client thieu adminKey (nhan: "&#36;{badAdminErr}")&#96;);
    }
    if (invalidNsErr !== 'Invalid namespace') {
      issues.push(&#96;namespace la khong tra "Invalid namespace" (nhan: "&#36;{invalidNsErr}")&#96;);
    }
    if (afterRootEmit !== 'root=1 admin=0' || afterAdminEmit !== 'root=1 admin=1') {
      issues.push(&#96;emit vuot ranh gioi namespace: &#36;{afterRootEmit} -&gt; &#36;{afterAdminEmit}&#96;);
    }
    if (cleanRun.after !== 1) {
      issues.push(&#96;dynamic namespace van leak khi mac dinh createCampusServer(): con &#36;{cleanRun.after} namespace (phai la 1)&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===');
      console.log(&#96;multiplexing '/' + '/admin': sameManager=&#36;{sameManager} | sameEngineId=&#36;{sameEngineId} | diffSocketId=&#36;{diffSocketId}&#96;);
      console.log(&#96;auth '/admin' sai key      : connect_error "&#36;{badAdminErr}"&#96;);
      console.log(&#96;namespace '/khong-ton-tai' : connect_error "&#36;{invalidNsErr}"&#96;);
      console.log(&#96;room 'lab:42' doc lap      : '/' size=&#36;{rootRoomSize} | '/admin' size=&#36;{adminRoomSize}&#96;);
      console.log(&#96;emit '/' -&gt; &#36;{afterRootEmit} | emit '/admin' -&gt; &#36;{afterAdminEmit}&#96;);
      console.log(&#96;dynamic /campus-* (200 roi): cleanup=false -&gt; &#36;{leakRun.before} -&gt; &#36;{leakRun.after} ns | mac dinh createCampusServer -&gt; &#36;{cleanRun.before} -&gt; &#36;{cleanRun.after} ns&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 5: Room Lifecycle, Side-State Cleanup &amp; Per-Socket Device Cap ========================
async function runTask5({ quiet = false } = {}) {
  const port = 19165;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;

    // 1) Theo doi 4 event vong doi adapter tren room 'track:demo'
    const c1 = await connectClient(url, { userId: 21, label: 'S1' });
    const c2 = await connectClient(url, { userId: 22, label: 'S2' });
    clients.push(c1, c2);
    const s1 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S1');
    const s2 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S2');

    s1.join('track:demo');
    s2.join('track:demo');
    const midCount = gw.io.sockets.adapter.rooms.get('track:demo')?.size ?? 0;
    s1.leave('track:demo');
    s2.leave('track:demo');
    const endExists = gw.io.sockets.adapter.rooms.has('track:demo');

    // 2) Bay emit -&gt; leave (goi da vao I/O queue van den) vs leave -&gt; emit (khong den)
    const leaveRace = [];
    c1.on('race:msg', (m) =&gt; leaveRace.push(m));
    s1.join('race:A');
    gw.io.to('race:A').emit('race:msg', 'A:emit-roi-leave');
    s1.leave('race:A');
    s1.join('race:B');
    s1.leave('race:B');
    gw.io.to('race:B').emit('race:msg', 'B:leave-roi-emit');
    await wait(120);

    // 3) Phong hoc nhom tam thoi (ephemeral room): host tao, guest vao, host disconnect -&gt; guest nhan study:closed, bi leave
    const host = await connectClient(url, { userId: 30, label: 'Host' });
    const guest = await connectClient(url, { userId: 31, label: 'Guest' });
    clients.push(host, guest);

    let guestClosedReason = null;
    guest.on(EVT.STUDY_CLOSED, (p) =&gt; {
      guestClosedReason = p?.reason ?? 'missing';
    });

    const created = await emitAck(host, EVT.STUDY_CREATE, { topic: 'On thi SDN302' });
    await emitAck(guest, EVT.STUDY_JOIN, { studyId: created.studyId });
    host.close();
    await wait(150);

    const guestStillInStudy = gw.io.sockets.adapter.rooms.has(created.room);
    guest.close();
    await wait(80);

    // 4) Churn 50 host tao phong roi disconnect -&gt; adapter tu xoa het room study:, nhung side-state co ro ri khong?
    for (let i = 0; i &lt; 50; i += 1) {
      const h = await connectClient(url, { userId: 100 + i, label: &#96;H&#36;{i}&#96; });
      await emitAck(h, EVT.STUDY_CREATE, { topic: &#96;Session &#36;{i}&#96; });
      h.close();
    }
    await wait(200);
    const studyRoomsLeft = [...gw.io.sockets.adapter.rooms.keys()].filter((r) =&gt;
      r.startsWith('study:')
    ).length;

    // 5) Tran 5 phong device: tinh theo MOI SOCKET (sua loi e9ed78dc6)
    const sub1 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d1', 'd2', 'd3', 'd4'] });
    const sub2 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d5', 'd6', 'd7', 'd8'] });
    const actualDeviceCount = [...s1.rooms].filter((r) =&gt; r.startsWith('device:')).length;

    const expectedLifecycle = [
      'create-room track:demo',
      'join-room track:demo (S1)',
      'join-room track:demo (S2)',
      'leave-room track:demo (S1)',
      'leave-room track:demo (S2)',
      'delete-room track:demo',
    ];
    if (gw.lifecycleLog.join('|') !== expectedLifecycle.join('|')) {
      issues.push(&#96;adapter lifecycle events sai: &#36;{JSON.stringify(gw.lifecycleLog)}&#96;);
    }
    if (midCount !== 2 || endExists) {
      issues.push(&#96;vong doi room track:demo sai: mid=&#36;{midCount} endExists=&#36;{endExists}&#96;);
    }
    if (guestClosedReason !== 'host-left' || guestStillInStudy) {
      issues.push(&#96;host disconnect khong dong phong dung: guestClosedReason=&#36;{guestClosedReason} roomStillExists=&#36;{guestStillInStudy}&#96;);
    }
    if (studyRoomsLeft !== 0 || gw.studyState.size !== 0 || gw.hostByRoom.size !== 0) {
      issues.push(&#96;ro ri side-state: adapterStudy=&#36;{studyRoomsLeft} studyState=&#36;{gw.studyState.size} hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
    }
    if (actualDeviceCount !== MAX_DEVICE_ROOMS || sub2.rejected?.length !== 3) {
      issues.push(&#96;tran device: bi vuot: actualDeviceCount=&#36;{actualDeviceCount} (tran=&#36;{MAX_DEVICE_ROOMS}), sub2=&#36;{JSON.stringify(sub2)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===');
      console.log(&#96;adapter events (track:demo): &#36;{gw.lifecycleLog.join(' -&gt; ')}&#96;);
      console.log(&#96;emit/leave race            : client nhan &#36;{JSON.stringify(leaveRace)}&#96;);
      console.log(&#96;host roi phong tam         : guestClosedReason=&#36;{guestClosedReason} | roomStillExists=&#36;{guestStillInStudy}&#96;);
      console.log(&#96;sau 50 host vao roi roi    : adapter study:=&#36;{studyRoomsLeft} | studyState=&#36;{gw.studyState.size} | hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
      console.log(&#96;device:subscribe (4 + 4)   : luot1 added=&#36;{sub1.added?.length} | luot2 added=&#36;{sub2.added?.length} rejected=&#36;{sub2.rejected?.length} | tong tren socket=&#36;{actualDeviceCount}/&#36;{MAX_DEVICE_ROOMS}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 6: 8 Broadcast Variants, Volatile vs Chat, Ack Timeout ========================
async function runTask6({ quiet = false } = {}) {
  const port = 19166;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // A1 &amp; A2: hai tab cua user 7 trong lab:42; B: user 9 trong lab:42; C: user 11 ngoai lab:42
    const cA1 = await connectClient(url, { userId: 7, label: 'A1' });
    const cA2 = await connectClient(url, { userId: 7, label: 'A2' });
    const cB = await connectClient(url, { userId: 9, label: 'B' });
    const cC = await connectClient(url, { userId: 11, label: 'C' });
    clients.push(cA1, cA2, cB, cC);

    await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cA2, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);

    const byLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sA1 = byLabel('A1');
    const sA2 = byLabel('A2');

    // 1) Bang 8 bien the broadcast
    const names = ['A1', 'A2', 'B', 'C'];
    const cMap = { A1: cA1, A2: cA2, B: cB, C: cC };
    const counts = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on('bc:probe', () =&gt; {
        counts[k] += 1;
      });
    }

    const matrixLines = [];
    async function probe(label, fn, expected) {
      for (const k of names) counts[k] = 0;
      fn();
      await wait(90);
      const line = names.map((k) =&gt; &#96;&#36;{k}:&#36;{counts[k]}&#96;).join(' ');
      matrixLines.push(&#96;&#36;{label.padEnd(36)} &#36;{line}&#96;);
      if (line !== expected) {
        issues.push(&#96;bien the "&#36;{label}" sai: nhan "&#36;{line}", mong "&#36;{expected}"&#96;);
      }
    }

    await probe('1 io.emit', () =&gt; gw.io.emit('bc:probe'), 'A1:1 A2:1 B:1 C:1');
    await probe("2 io.to('lab:42')", () =&gt; gw.io.to('lab:42').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe("3 io.to('lab:42').to('user:7')", () =&gt; gw.io.to('lab:42').to('user:7').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe('4 socket.emit (A1)', () =&gt; sA1.emit('bc:probe'), 'A1:1 A2:0 B:0 C:0');
    await probe("5 socket.to('lab:42') (A1)", () =&gt; sA1.to('lab:42').emit('bc:probe'), 'A1:0 A2:1 B:1 C:0');
    await probe('6 socket.broadcast.emit (A1)', () =&gt; sA1.broadcast.emit('bc:probe'), 'A1:0 A2:1 B:1 C:1');
    await probe("7 io.to('lab:42').except('user:7')", () =&gt; gw.io.to('lab:42').except('user:7').emit('bc:probe'), 'A1:0 A2:0 B:1 C:0');
    await probe("8 io.to('lab:42').except(sid_A2)", () =&gt; gw.io.to('lab:42').except(sA2.id).emit('bc:probe'), 'A1:1 A2:0 B:1 C:0');

    // 2) Kiem tra lab:typing tu handler that cua gateway (khong vong lap tab)
    const typ = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on(EVT.LAB_TYPING, () =&gt; {
        typ[k] += 1;
      });
    }
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: false });
    await wait(90);
    const typSingle = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    for (const k of names) typ[k] = 0;
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: true });
    await wait(90);
    const typAllTabs = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    if (typSingle !== 'A1:0 A2:1 B:1 C:0') {
      issues.push(&#96;lab:typing bi vong lap tab: &#36;{typSingle} (mong A1:0 A2:1 B:1 C:0)&#96;);
    }
    if (typAllTabs !== 'A1:0 A2:0 B:1 C:0') {
      issues.push(&#96;lab:typing excludeAllMyTabs sai: &#36;{typAllTabs} (mong A1:0 A2:0 B:1 C:0)&#96;);
    }

    // 3) Burst 200 tin qua sendLabMessage (KHONG volatile -&gt; phai du 200/200) vs sendBoardCursor (CO volatile -&gt; drop phan lon)
    let chatReceived = 0;
    let cursorReceived = 0;
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      chatReceived += 1;
    });
    cB.on(EVT.BOARD_CURSOR, () =&gt; {
      cursorReceived += 1;
    });

    for (let i = 0; i &lt; 200; i += 1) {
      sendLabMessage(gw.io, 42, { labId: 42, fromUserId: 7, text: &#96;m&#36;{i}&#96;, seq: i });
    }
    await wait(250);

    for (let i = 0; i &lt; 200; i += 1) {
      sendBoardCursor(sA1, 42, { userId: 7, x: i, y: i });
    }
    await wait(200);

    if (chatReceived !== 200) {
      issues.push(&#96;sendLabMessage bi rot tin (con dung volatile?): nhan &#36;{chatReceived}/200&#96;);
    }
    if (cursorReceived &gt;= 200) {
      issues.push(&#96;sendBoardCursor chua bat volatile (xep hang du &#36;{cursorReceived}/200 khung cu)&#96;);
    }

    // 4) Broadcast + ack timeout: 3 tab trong lab:42, A1 &amp; A2 tra loi, B im lang
    cA1.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A1-ok'));
    cA2.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A2-ok'));
    // cB co tinh KHONG goi ack

    let emitWithAckThrew = false;
    let emitWithAckErrResponses = [];
    try {
      await gw.io.to('lab:42').timeout(350).emitWithAck(EVT.EXAM_ALERT, { code: 'STOP' });
    } catch (err) {
      emitWithAckThrew = true;
      emitWithAckErrResponses = Array.isArray(err.responses) ? [...err.responses].sort() : [];
    }

    const partialResult = await broadcastExamAlertWithPartialAck(gw.io, 'lab:42', { code: 'STOP' }, 350);
    const sortedReplies = [...partialResult.responses].sort();

    if (!emitWithAckThrew || emitWithAckErrResponses.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;emitWithAck khong gan err.responses nhu mong doi: &#36;{JSON.stringify(emitWithAckErrResponses)}&#96;);
    }
    if (!partialResult.timedOut || sortedReplies.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;broadcastExamAlertWithPartialAck mat phan hoi cuc bo: &#36;{JSON.stringify(partialResult)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===');
      for (const line of matrixLines) console.log(&#96;  &#36;{line}&#96;);
      console.log(&#96;lab:typing (socket.to)     -&gt; &#36;{typSingle}&#96;);
      console.log(&#96;lab:typing (except user:7) -&gt; &#36;{typAllTabs}&#96;);
      console.log(&#96;burst 200 tin: lab:message=&#36;{chatReceived}/200 (khong volatile) | board:cursor=&#36;{cursorReceived}/200 (volatile, drop khi ban)&#96;);
      console.log(&#96;exam:alert timeout 350ms   : emitWithAck threw=&#36;{emitWithAckThrew} err.responses=&#36;{JSON.stringify(emitWithAckErrResponses)} | helper timedOut=&#36;{partialResult.timedOut} responses=&#36;{JSON.stringify(sortedReplies)}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 7: Event Convention, 6 Reserved Names &amp; Manager Reconnect ========================
async function runTask7({ quiet = false } = {}) {
  const portReserved = 19167;
  const portReconnect = 19168;
  const issues = [];
  let io1 = null;
  let io2 = null;
  const clients = [];

  try {
    // 1) Kiem tra bang hang so EVT
    const reg = validateEventRegistry(EVT);
    if (!reg.ok) {
      issues.push(&#96;bang EVT sai quy uoc: duplicate=&#36;{reg.hasDuplicate} invalid=&#36;{JSON.stringify(reg.invalid)} reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
    }

    // 2) Chung minh 2 feature post:reacted va presence:update KHONG dung nhau (0 TypeError)
    io1 = new Server(portReserved);
    const c1 = await connectClient(&#96;http://127.0.0.1:&#36;{portReserved}&#96;);
    clients.push(c1);
    const s1 = [...io1.sockets.sockets.values()][0];

    const featureLog = [];
    const errors = [];
    c1.on(EVT.POST_REACTED, (p) =&gt; {
      try {
        featureLog.push(&#96;post:&#36;{p.post.id}=&#36;{p.likes}&#96;);
      } catch (e) {
        errors.push(&#96;post:&#36;{e.name}&#96;);
      }
    });
    c1.on(EVT.PRESENCE_UPDATE, (p) =&gt; {
      try {
        featureLog.push(&#96;presence:&#36;{p.user.id}=&#36;{p.status}&#96;);
      } catch (e) {
        errors.push(&#96;presence:&#36;{e.name}&#96;);
      }
    });

    s1.emit(EVT.POST_REACTED, { post: { id: 7 }, likes: 12 });
    s1.emit(EVT.PRESENCE_UPDATE, { user: { id: 9 }, status: 'online' });
    await wait(100);

    if (errors.length &gt; 0 || featureLog.join(',') !== 'post:7=12,presence:9=online') {
      issues.push(&#96;xung dot ten event (&#36;{EVT.POST_REACTED} vs &#36;{EVT.PRESENCE_UPDATE}): errors=&#36;{JSON.stringify(errors)}&#96;);
    }

    // 3) Kiem tra emit EVT.LAB_CONNECT + 11 ten (6 ten reserved bi nem loi vs 5 ten thuong di qua)
    let labConnectStatus = 'OK';
    try {
      s1.emit(EVT.LAB_CONNECT, { ok: true });
    } catch (e) {
      labConnectStatus = &#96;THROW: &#36;{e.message}&#96;;
      issues.push(&#96;EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") nem loi: &#36;{e.message}&#96;);
    }

    const testNames = [
      'connect',
      'connect_error',
      'disconnect',
      'disconnecting',
      'newListener',
      'removeListener',
      'error',
      'ping',
      'pong',
      'reconnect',
      'lab:connect',
    ];
    const thrownNames = [];
    const allowedNames = [];
    for (const name of testNames) {
      try {
        s1.emit(name, { ok: true });
        allowedNames.push(name);
      } catch (e) {
        if (String(e.message).includes('reserved event name')) {
          thrownNames.push(name);
        }
      }
    }

    if (thrownNames.join(',') !== RESERVED_EVENTS.join(',')) {
      issues.push(&#96;danh sach reserved nem loi sai: &#36;{JSON.stringify(thrownNames)}&#96;);
    }

    // 4) Bay socket.on('reconnect') vs socket.io.on('reconnect') khi restart server
    io2 = new Server(portReconnect);
    const c2 = clientIo(&#96;http://127.0.0.1:&#36;{portReconnect}&#96;, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 150,
      reconnectionDelayMax: 200,
      forceNew: true,
    });
    clients.push(c2);

    let socketReconnectHits = 0;
    let managerReconnectHits = 0;
    c2.on('reconnect', () =&gt; {
      socketReconnectHits += 1;
    });
    c2.io.on('reconnect', () =&gt; {
      managerReconnectHits += 1;
    });

    await new Promise((r) =&gt; c2.once('connect', r));
    await new Promise((r) =&gt; io2.close(() =&gt; r()));
    await wait(120);
    io2 = new Server(portReconnect);
    await new Promise((res, rej) =&gt; {
      const t = setTimeout(() =&gt; rej(new Error('reconnect timeout')), 4000);
      c2.once('connect', () =&gt; {
        clearTimeout(t);
        res();
      });
    });
    await wait(80);

    if (socketReconnectHits !== 0 || managerReconnectHits !== 1) {
      issues.push(&#96;reconnect trap sai: socket.on=&#36;{socketReconnectHits}, socket.io.on=&#36;{managerReconnectHits}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===');
      console.log(&#96;EVT registry (&#36;{reg.total} ten): unique=&#36;{reg.uniqueCount} | invalid=&#36;{JSON.stringify(reg.invalid)} | reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
      console.log(&#96;post:reacted + presence:update: log=&#36;{JSON.stringify(featureLog)} | errors=&#36;{JSON.stringify(errors)}&#96;);
      console.log(&#96;emit EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") -&gt; &#36;{labConnectStatus}&#96;);
      console.log(&#96;6 ten reserved NEM LOI        : &#36;{thrownNames.join(', ')}&#96;);
      console.log(&#96;5 ten thuong GUI DUOC         : &#36;{allowedNames.join(', ')}&#96;);
      console.log(&#96;sau restart server cung cong  : socket.on('reconnect')=&#36;{socketReconnectHits} | socket.io.on('reconnect')=&#36;{managerReconnectHits}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 7: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    if (io1) await new Promise((r) =&gt; io1.close(() =&gt; r()));
    if (io2) await new Promise((r) =&gt; io2.close(() =&gt; r()));
  }
}

// ======================== CHAN DOAN NHANH (TASK 1) ========================
async function runDiagnose() {
  console.log('=== CHAN DOAN 5 SU CO LABFLOW SPRINT 3 (TREN MA HIEN TAI) ===');
  const results = [
    ['Su co 1 (Room union/dedup/sid)', await runTask3({ quiet: true })],
    ['Su co 2 (Namespace /admin &amp; leak)', await runTask4({ quiet: true })],
    ['Su co 3 (Study side-state &amp; cap)', await runTask5({ quiet: true })],
    ['Su co 4 (Broadcast/volatile/ack)', await runTask6({ quiet: true })],
    ['Su co 5 (Event name &amp; reserved)', await runTask7({ quiet: true })],
  ];
  let failCount = 0;
  for (const [label, r] of results) {
    if (r.pass) {
      console.log(&#96;  [OK]   &#36;{label}&#96;);
    } else {
      failCount += 1;
      console.log(&#96;  [LOI]  &#36;{label}&#96;);
      for (const iss of r.issues) console.log(&#96;         - &#36;{iss}&#96;);
    }
  }
  console.log(&#96;TONG KET CHAN DOAN: &#36;{failCount}/5 nhom su co dang hong.&#96;);
}

async function main() {
  const mode = process.argv[2] || 'all';
  if (mode === 'diagnose') {
    await runDiagnose();
    process.exit(0);
  }
  if (mode === '3') {
    const r = await runTask3();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '4') {
    const r = await runTask4();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '5') {
    const r = await runTask5();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '6') {
    const r = await runTask6();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '7') {
    const r = await runTask7();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === 'all') {
    const tasks = [runTask3, runTask4, runTask5, runTask6, runTask7];
    let passed = 0;
    for (const fn of tasks) {
      const r = await fn();
      if (r.pass) passed += 1;
      console.log('');
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/5 nhiem vu PASS ===&#96;);
    process.exit(passed === 5 ? 0 : 1);
  }
  console.error('Cach dung: node kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;');
  process.exit(2);
}

main().catch((err) =&gt; {
  console.error('Loi chay kiem-thu:', err);
  process.exit(1);
});</code></pre>
</details>

<p><strong>Step 3 — Editable starter files (with <code>TODO</code>s):</strong> The 📦 block already wrote these two files into <code>chay/io-lab-3/khoi-dau/</code>; they are shown here for reading.</p>
<p>Starter file 1 — <code>chay/io-lab-3/khoi-dau/events.mjs</code>:</p>
<pre><code class="language-javascript">// Bang hang so ten event cua LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CO LOI)
// TODO (Nhiem vu 7): Chuan hoa bang EVT theo quy uoc &lt;feature&gt;:&lt;verb&gt;, khong trung ten va khong cham ten reserved

export const EVT = Object.freeze({
  // BUG: camelCase 'labJoin' pha vo quy uoc &lt;feature&gt;:&lt;verb&gt; (grep 'lab:' se bo sot)
  LAB_JOIN: 'labJoin',
  LAB_LEAVE: 'lab:leave',
  LAB_MESSAGE: 'lab:message',
  LAB_TYPING: 'lab:typing',
  LAB_TA_NOTICE: 'lab:ta-notice',

  // BUG: hai tinh nang doc lap dung chung ten chung chung 'update' -&gt; TypeError khi payload lan nhau!
  POST_REACTED: 'update',
  PRESENCE_UPDATE: 'update',

  // Phong hoc nhom tam thoi
  STUDY_CREATE: 'study:create',
  STUDY_JOIN: 'study:join',
  STUDY_CLOSE: 'study:close',
  STUDY_CLOSED: 'study:closed',

  // Thiet bi IoT
  DEVICE_SUBSCRIBE: 'device:subscribe',
  DEVICE_DATA: 'device:data',

  // Con tro bang ve
  BOARD_CURSOR: 'board:cursor',

  // Canh bao phong thi
  EXAM_ALERT: 'exam:alert',

  // BUG: 'connect' la ten reserved trong Socket.IO 4.8.3 -&gt; emit se nem loi ngay!
  LAB_CONNECT: 'connect',
});

// Quy uoc hop le: &lt;feature&gt;:&lt;verb&gt; (chi chu thuong, so, gach ngang; it nhat 2 phan ngan boi ':')
const EVENT_CONVENTION_RE = /^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)+$/;

// Dung 6 ten danh rieng bi nem loi khi emit trong Socket.IO 4.8.3
export const RESERVED_EVENTS = Object.freeze([
  'connect',
  'connect_error',
  'disconnect',
  'disconnecting',
  'newListener',
  'removeListener',
]);

export function validateEventRegistry(registry = EVT) {
  const names = Object.values(registry);
  const unique = new Set(names);
  const invalid = names.filter((n) =&gt; !EVENT_CONVENTION_RE.test(n));
  const reservedHit = names.filter((n) =&gt; RESERVED_EVENTS.includes(n));
  return {
    total: names.length,
    uniqueCount: unique.size,
    hasDuplicate: unique.size !== names.length,
    invalid,
    reservedHit,
    ok: unique.size === names.length &amp;&amp; invalid.length === 0 &amp;&amp; reservedHit.length === 0,
  };
}</code></pre>
<p>Starter file 2 — <code>chay/io-lab-3/khoi-dau/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// Gateway LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CHUA 5 NHOM SU CO)
// Hoc vien sua cac khoi TODO trong tep nay va tep events.mjs

import { Server } from 'socket.io';
import { EVT } from './events.mjs';

export const ADMIN_KEY = 'labflow-admin-key-2026';
export const MAX_DEVICE_ROOMS = 5;

export const roomKey = Object.freeze({
  user: (userId) =&gt; &#96;user:&#36;{userId}&#96;,
  lab: (labId) =&gt; &#96;lab:&#36;{labId}&#96;,
  study: (studyId) =&gt; &#96;study:&#36;{studyId}&#96;,
  device: (deviceId) =&gt; &#96;device:&#36;{deviceId}&#96;,
  role: (role) =&gt; &#96;role:&#36;{role}&#96;,
});

// TODO (Nhiem vu 3): Tra ve danh sach room tuy bien cua socket (da sap xep), loai bo room tu dong mang socket.id
export function getCustomRooms(socket) {
  return [...socket.rooms].sort();
}

// TODO (Nhiem vu 3): Tra ve danh sach ten room tuy bien trong adapter (da sap xep), bo qua cac room mang socket.id
export function getCustomAdapterRooms(io) {
  return [...io.sockets.adapter.rooms.keys()].sort();
}

// TODO (Nhiem vu 3): Gui tin nhan toi ca room lab va room user trong DUNG MOT luot phat de khong lap tin
export function sendLabMessageWithUserCopy(io, labId, userId, payload) {
  io.to(roomKey.lab(labId)).emit(EVT.LAB_MESSAGE, payload);
  io.to(roomKey.user(userId)).emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 3): Chi gui EVT.LAB_TA_NOTICE toi tro giang (role:ta) DANG O TRONG lab:&lt;labId&gt; (phep GIAO, khong phai phep HOP); tra ve so socket khop
export async function sendToTAsInLab(io, labId, payload) {
  io.to(roomKey.lab(labId)).to(roomKey.role('ta')).emit(EVT.LAB_TA_NOTICE, payload);
  return 0;
}

// TODO (Nhiem vu 6): Bao dam tin nhan chat khong bi vut goi khi transport dang ban ghi
export function sendLabMessage(io, labId, payload) {
  io.to(roomKey.lab(labId)).volatile.emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 6): Con tro bang ve tan so cao, gia tri thap -&gt; bo qua khung cu khi transport dang ban
export function sendBoardCursor(socket, labId, point) {
  socket.to(roomKey.lab(labId)).emit(EVT.BOARD_CURSOR, point);
}

// TODO (Nhiem vu 6): Khi 1 tab im lang gay timeout, giu lai mang phan hoi da toi thay vi tra []
export async function broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400) {
  try {
    const responses = await io.to(room).timeout(timeoutMs).emitWithAck(EVT.EXAM_ALERT, payload);
    return { timedOut: false, errorMessage: null, responses };
  } catch (err) {
    return { timedOut: true, errorMessage: err.message, responses: [] };
  }
}

export function createLabGateway(port) {
  const io = new Server(port, {
    cors: { origin: '*' },
  });

  const studyState = new Map();
  const hostByRoom = new Map();
  let studySeq = 0;

  // TODO (Nhiem vu 5): Gan listener 4 event vong doi adapter ('create-room', 'join-room', 'leave-room', 'delete-room')
  // Ghi vao lifecycleLog voi cac room bat dau bang 'track:' theo dang:
  //   - create-room / delete-room: &#96;&#36;{ev} &#36;{room}&#96;
  //   - join-room / leave-room   : &#96;&#36;{ev} &#36;{room} (&#36;{label})&#96;
  const lifecycleLog = [];

  io.use((socket, next) =&gt; {
    const { userId, role = 'student', label } = socket.handshake.auth || {};
    if (!userId) {
      return next(new Error('student unauthorized'));
    }
    socket.data.userId = Number(userId);
    socket.data.role = role;
    socket.data.label = label || &#96;u&#36;{userId}&#96;;
    return next();
  });

  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data;
    socket.join(roomKey.user(userId));
    if (role === 'ta') {
      socket.join(roomKey.role('ta'));
    }

    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_LEAVE, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.leave(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_MESSAGE, ({ labId, text, seq }, ack) =&gt; {
      sendLabMessage(io, labId, { labId, fromUserId: userId, text, seq });
      if (typeof ack === 'function') ack({ ok: true, seq });
    });

    // TODO (Nhiem vu 6): Sua vong lap tab; ho tro excludeAllMyTabs (false: loai 1 socket gui, true: loai moi tab cua user do)
    socket.on(EVT.LAB_TYPING, ({ labId }) =&gt; {
      io.to(roomKey.lab(labId)).emit(EVT.LAB_TYPING, { labId, userId });
    });

    socket.on(EVT.BOARD_CURSOR, ({ labId, x, y }) =&gt; {
      sendBoardCursor(socket, labId, { userId, x, y });
    });

    socket.on(EVT.STUDY_CREATE, ({ topic }, ack) =&gt; {
      studySeq += 1;
      const studyId = &#96;s&#36;{studySeq}&#96;;
      const room = roomKey.study(studyId);
      socket.join(room);
      hostByRoom.set(room, socket.id);
      studyState.set(studyId, { hostSid: socket.id, hostUserId: userId, topic });
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_JOIN, ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (!studyState.has(studyId)) {
        if (typeof ack === 'function') ack({ ok: false, error: 'study_not_found' });
        return;
      }
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    // TODO (Nhiem vu 5): Gioi han toi da MAX_DEVICE_ROOMS phong 'device:' tinh theo MOI SOCKET (khong tinh theo tung luot goi), bo qua trung lap
    socket.on(EVT.DEVICE_SUBSCRIBE, ({ deviceIds }, ack) =&gt; {
      const ids = Array.isArray(deviceIds) ? deviceIds : [];
      const added = [];
      const rejected = [];
      for (const id of ids) {
        if (added.length &gt;= MAX_DEVICE_ROOMS) {
          rejected.push(id);
          continue;
        }
        socket.join(roomKey.device(id));
        added.push(id);
      }
      if (typeof ack === 'function') {
        ack({
          ok: rejected.length === 0,
          added,
          rejected,
          totalDeviceRooms: added.length,
          limit: MAX_DEVICE_ROOMS,
        });
      }
    });

    // TODO (Nhiem vu 5): Khi host ngat ket noi, dong moi phong 'study:' do socket nay lam host:
    // bao EVT.STUDY_CLOSED ({ studyId, reason: 'host-left' }), ep thanh vien roi phong, va don hostByRoom + studyState
    socket.on('disconnect', () =&gt; {
      // BUG: bo trong -&gt; adapter tu xoa room nhung studyState &amp; hostByRoom ro ri vinh vien!
    });
  });

  // TODO (Nhiem vu 4): Bao ve namespace '/admin' bang middleware rieng kiem tra adminKey
  // (sai hoac thieu -&gt; next(new Error('admin unauthorized')))
  const adminNs = io.of('/admin');
  adminNs.on('connection', (socket) =&gt; {
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, nsp: '/admin', room });
    });
  });

  return {
    io,
    adminNs,
    studyState,
    hostByRoom,
    lifecycleLog,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}

// TODO (Nhiem vu 4): Mac dinh tu don dynamic namespace /campus-* khi socket cuoi roi di
export function createCampusServer(port, { cleanup = false } = {}) {
  const io = new Server(port, {
    cleanupEmptyChildNamespaces: cleanup,
    cors: { origin: '*' },
  });

  const campusParent = io.of(/^&#92;/campus-&#92;d+$/);
  campusParent.on('connection', (socket) =&gt; {
    socket.emit('campus:welcome', { nsp: socket.nsp.name });
  });

  return {
    io,
    getNamespaceCount: () =&gt; io._nsps.size,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all 5 Layer 3 incidents on starter code</h4>
<p><strong>Why this step:</strong> On a real team, you never edit code blindly before reproducing the exact failure signals. Running the diagnostic suite first lets you observe every Chapter 3 anti-pattern in action — union leaks, duplicate emits, namespace leaks, side-state leaks, volatile drops, and event collisions — before changing a single line.</p>
<p><strong>What to do:</strong> Run the diagnostic command on the unmodified starter code, inspect every <code>[LOI]</code> line carefully, fill in the blank columns of the 5-row root-cause table in your notes, and answer the three diagnostic questions below BEFORE opening the collapsible answer key.</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (from running the starter code):</strong></p>
<div class="out">=== CHAN DOAN 5 SU CO LABFLOW SPRINT 3 (TREN MA HIEN TAI) ===
  [LOI]  Su co 1 (Room union/dedup/sid)
         - getCustomRooms() chua loc bo socket.id hoac thieu user:11
         - getCustomAdapterRooms() chua loc bo room mang socket.id
         - sendToTAsInLab ro tin (nham union thanh intersection): {"A1":1,"B_TA":1,"C_TA":1,"D":0}
         - sendLabMessageWithUserCopy gui lap tin: A1=2, B_TA=1 (phai la 1 va 1)
  [LOI]  Su co 2 (Namespace /admin &amp; leak)
         - /admin khong chan client thieu adminKey (nhan: "CONNECTED_UNEXPECTEDLY")
         - dynamic namespace van leak khi mac dinh createCampusServer(): con 201 namespace (phai la 1)
  [LOI]  Su co 3 (Study side-state &amp; cap)
         - adapter lifecycle events sai: []
         - host disconnect khong dong phong dung: guestClosedReason=null roomStillExists=true
         - ro ri side-state: adapterStudy=0 studyState=51 hostByRoom=51
         - tran device: bi vuot: actualDeviceCount=8 (tran=5), sub2={"ok":true,"added":["d5","d6","d7","d8"],"rejected":[],"totalDeviceRooms":4,"limit":5}
  [LOI]  Su co 4 (Broadcast/volatile/ack)
         - lab:typing bi vong lap tab: A1:1 A2:1 B:1 C:0 (mong A1:0 A2:1 B:1 C:0)
         - lab:typing excludeAllMyTabs sai: A1:1 A2:1 B:1 C:0 (mong A1:0 A2:0 B:1 C:0)
         - sendLabMessage bi rot tin (con dung volatile?): nhan 1/200
         - sendBoardCursor chua bat volatile (xep hang du 200/200 khung cu)
         - broadcastExamAlertWithPartialAck mat phan hoi cuc bo: {"timedOut":true,"errorMessage":"operation has timed out","responses":[]}
  [LOI]  Su co 5 (Event name &amp; reserved)
         - bang EVT sai quy uoc: duplicate=true invalid=["labJoin","update","update","connect"] reservedHit=["connect"]
         - xung dot ten event (update vs update): errors=["presence:TypeError","post:TypeError"]
         - EVT.LAB_CONNECT ("connect") nem loi: "connect" is a reserved event name
TONG KET CHAN DOAN: 5/5 nhom su co dang hong.</div>
<p><strong>Fill in the three blank columns (Root cause, File &amp; function, Chapter 3 lesson):</strong></p>
<table>
<thead><tr><th>Incident group</th><th>Observed failure</th><th>Root cause (fill in)</th><th>File &amp; function (fill in)</th><th>Chapter 3 lesson (fill in)</th></tr></thead>
<tbody>
<tr><td>1 — Room union / dedup / sid</td><td><code>sendToTAsInLab</code> hits <code>A1</code> &amp; <code>C_TA</code>; <code>sendLabMessageWithUserCopy</code> delivers <code>A1=2</code>; <code>socket.id</code> leaks into custom room lists</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>2 — Namespace wall &amp; leak</td><td><code>/admin</code> accepts client without <code>adminKey</code>; 200 dynamic <code>/campus-*</code> tenants leave <code>201</code> namespaces</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>3 — Ephemeral side-state &amp; cap</td><td>Adapter events not logged; host disconnect leaves <code>studyState=51</code>, <code>hostByRoom=51</code>; <code>device:subscribe</code> allows <code>8/5</code> rooms</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>4 — Broadcast, volatile, ack</td><td><code>lab:typing</code> echoes to <code>A1</code>; <code>sendLabMessage</code> drops 199/200; <code>sendBoardCursor</code> queues 200/200; partial ack returns <code>responses: []</code></td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>5 — Event naming &amp; reserved</td><td><code>labJoin</code> breaks convention; <code>update</code> collision throws <code>TypeError</code>; <code>connect</code> throws reserved-name error</td><td>…</td><td>…</td><td>…</td></tr>
</tbody>
</table>
<p><strong>Diagnostic questions (answer from the output and starter code before opening the key):</strong></p>
<ol>
<li>Which exact line in the diagnostic output proves that Incident 1's TA notice leak is caused by a <strong>UNION</strong> mistake rather than forgetting to filter out <code>socket.id</code>?</li>
<li>In Incident 3, why does the output show <code>adapterStudy=0</code> while <code>studyState=51</code> and <code>hostByRoom=51</code>?</li>
<li>In Incident 4, why did <code>broadcastExamAlertWithPartialAck</code> return <code>responses: []</code> — is that a Socket.IO 4.8.3 API limitation or a bug in the starter code?</li>
</ol>
<details><summary>Check your Task 1 diagnosis (open only after filling the table &amp; answering)</summary>
<table>
<thead><tr><th>Incident group</th><th>Root cause</th><th>File &amp; function to fix</th><th>Chapter 3 lesson</th></tr></thead>
<tbody>
<tr><td>1 — Room union / dedup / sid</td><td><code>.to('lab:42').to('role:ta')</code> is UNION (not intersection); two separate <code>emit</code> calls bypass dedup; <code>socket.rooms</code> and <code>adapter.rooms</code> include auto-sid rooms.</td><td><code>gateway.mjs</code>: <code>getCustomRooms</code>, <code>getCustomAdapterRooms</code>, <code>sendLabMessageWithUserCopy</code>, <code>sendToTAsInLab</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1</a> &amp; <a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">3.4</a></td></tr>
<tr><td>2 — Namespace wall &amp; leak</td><td><code>/admin</code> has no auth middleware; dynamic namespace server defaults to <code>cleanupEmptyChildNamespaces: false</code>.</td><td><code>gateway.mjs</code>: <code>adminNs</code> middleware, <code>createCampusServer()</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-2-namespace">3.2</a></td></tr>
<tr><td>3 — Ephemeral side-state &amp; cap</td><td>No adapter lifecycle listeners; empty <code>disconnect</code> leaves custom Maps intact; <code>device:subscribe</code> counts only <code>added.length</code> per call instead of existing <code>device:</code> rooms on <code>socket.rooms</code>.</td><td><code>gateway.mjs</code>: adapter hooks, <code>disconnect</code> cleanup, <code>EVT.DEVICE_SUBSCRIBE</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-3-room-lifecycle">3.3</a></td></tr>
<tr><td>4 — Broadcast, volatile, ack</td><td><code>lab:typing</code> uses <code>io.to</code> (echoes to sender); <code>.volatile</code> is on chat instead of cursor; <code>catch</code> in <code>broadcastExamAlertWithPartialAck</code> hardcodes <code>responses: []</code> instead of reading <code>err.responses</code> (or using callback form).</td><td><code>gateway.mjs</code>: <code>EVT.LAB_TYPING</code>, <code>sendLabMessage</code>, <code>sendBoardCursor</code>, <code>broadcastExamAlertWithPartialAck</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">3.4</a></td></tr>
<tr><td>5 — Event naming &amp; reserved</td><td><code>labJoin</code> breaks kebab-colon format; two features share <code>'update'</code>; <code>'connect'</code> is one of Socket.IO's 6 reserved event names.</td><td><code>events.mjs</code>: <code>EVT</code> registry</td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">3.5</a></td></tr>
</tbody>
</table>
<ul>
<li><strong>Answer 1:</strong> The line <code>sendToTAsInLab ro tin (nham union thanh intersection): {"A1":1,"B_TA":1,"C_TA":1,"D":0}</code> proves it is a UNION bug: <code>A1</code> (regular student in <code>lab:42</code>) AND <code>C_TA</code> (TA in <code>lab:99</code>) both received the notice, whereas an intersection would only hit <code>B_TA</code>. Filtering <code>socket.id</code> only affects room listing functions, never who receives <code>EVT.LAB_TA_NOTICE</code>.</li>
<li><strong>Answer 2:</strong> Socket.IO's adapter automatically deletes empty rooms from <code>adapter.rooms</code> (hence <code>adapterStudy=0</code>), but it knows nothing about your own application Maps (<code>studyState</code> and <code>hostByRoom</code>), which keep all 51 entries until your <code>disconnect</code> handler deletes them.</li>
<li><strong>Answer 3:</strong> It is a <strong>starter code bug</strong>, not a Socket.IO limitation. In Socket.IO 4.8.3 (<code>broadcast-operator.js:235-243</code>), <code>emitWithAck()</code> sets <code>err.responses = responses</code> right before rejecting — the starter threw them away by hardcoding <code>responses: []</code> in <code>catch</code>.</li>
</ul>
</details>
<p><strong>Done when:</strong> You reproduce <code>TONG KET CHAN DOAN: 5/5 nhom su co dang hong.</code>, fill in all 5 rows of the table on your own, and verify your answers to all 3 diagnostic questions against the key.</p>

<h4>Task 2 — Predict, write, and run your own Room Observer script (<code>socket.rooms</code>, <code>adapter.rooms</code>, <code>fetchSockets()</code>)</h4>
<p><strong>Why this step:</strong> Chapter 3 teaches the discipline of <em>measuring live internals</em> rather than guessing from docs. In Task 1, the harness ran everything for you — you have not written a single line of client or room-inspection code yet. Writing a 40-line script yourself locks in how auto-sid rooms, <code>adapter.rooms</code>, and <code>fetchSockets()</code> behave as clients connect, join, and disconnect.</p>
<p><strong>Step A — Predict BEFORE writing or running code:</strong> Write down your predicted answers to these 4 questions:</p>
<ol>
<li>Client <code>An</code> connects to a fresh Socket.IO server without joining any custom room. What is <code>sAn.rooms.size</code> — <code>0</code> or <code>1</code>?</li>
<li>Both <code>An</code> and <code>Binh</code> join room <code>'lab:7'</code>. How many total keys exist in <code>io.sockets.adapter.rooms</code>?</li>
<li>What do synchronous <code>io.sockets.adapter.rooms.get('lab:7')?.size</code> and asynchronous <code>await io.in('lab:7').fetchSockets()</code> return right after both join?</li>
<li><code>An</code> disconnects first, then <code>Binh</code> disconnects. At which moment does <code>'lab:7'</code> disappear from <code>adapter.rooms</code>?</li>
</ol>
<p><strong>Step B — What to build:</strong> Create a new script <code>chay/io-lab-3/khoi-dau/do-room.mjs</code> that:</p>
<ol>
<li>Starts a minimal Socket.IO server on port <code>19169</code> (listening for a <code>'lab:join'</code> event with ack that joins <code>lab:&lt;id&gt;</code> and stores <code>socket.data.label</code> from <code>handshake.auth.label</code>).</li>
<li>Connects two <code>socket.io-client</code> instances (<code>An</code> and <code>Binh</code>) over WebSocket to <code>http://127.0.0.1:19169</code>.</li>
<li>Prints four snapshots (replacing random socket IDs with readable placeholders like <code>&lt;sid-An&gt;</code> and <code>&lt;sid-Binh&gt;</code> so you can compare easily): (a) <code>An</code>'s <code>socket.rooms</code> before joining <code>lab:7</code>; (b) both sockets' <code>socket.rooms</code>, all keys + custom keys of <code>adapter.rooms</code>, and both <code>adapter.rooms.get('lab:7')?.size</code> and <code>await io.in('lab:7').fetchSockets()</code> after both join <code>lab:7</code>; (c) <code>adapter.rooms</code> and <code>fetchSockets()</code> after <code>An</code> disconnects; (d) <code>adapter.rooms.size</code>, <code>has('lab:7')</code>, and <code>fetchSockets()</code> after <code>Binh</code> disconnects.</li>
<li>Closes the server cleanly inside <code>finally</code> so Node exits with code <code>0</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/do-room.mjs</code></pre>
<p><strong>Expected output (measured with the reference script):</strong></p>
<div class="out">=== NHIEM VU 2: DO THAT socket.rooms, adapter.rooms &amp; fetchSockets() ===
truoc khi join lab:7  -&gt; An socket.rooms.size=1 hasSelfSid=true rooms=["&lt;sid-An&gt;"]
sau khi join lab:7    -&gt; An rooms=["&lt;sid-An&gt;","lab:7"] | Binh rooms=["&lt;sid-Binh&gt;","lab:7"]
adapter.rooms (2 cli) -&gt; totalKeys=3 keys=["&lt;sid-An&gt;","&lt;sid-Binh&gt;","lab:7"] | customKeys=["lab:7"]
lab:7 members         -&gt; adapter.rooms.get('lab:7').size=2 | fetchSockets=["An","Binh"]
sau khi An thoat      -&gt; adapterKeys=["&lt;sid-Binh&gt;","lab:7"] | lab:7 size=1 | fetchSockets=["Binh"]
sau khi Binh thoat    -&gt; adapter.rooms.size=0 | has('lab:7')=false | fetchSockets=[]
KET QUA NHIEM VU 2: PASS</div>
<details><summary>Verify your 4 pre-run predictions</summary>
<ul>
<li><strong>Prediction 1:</strong> <code>1</code> (never <code>0</code> while connected) — every socket automatically joins a private room named after its own <code>socket.id</code> (<code>hasSelfSid=true</code>).</li>
<li><strong>Prediction 2:</strong> <code>3</code> keys in <code>adapter.rooms</code>: <code>&lt;sid-An&gt;</code>, <code>&lt;sid-Binh&gt;</code>, and <code>lab:7</code>. Only <code>1</code> key (<code>lab:7</code>) is a custom room.</li>
<li><strong>Prediction 3:</strong> Both agree on 2 members: <code>adapter.rooms.get('lab:7').size=2</code> (synchronous, local worker only) and <code>fetchSockets</code> returns the 2 sockets labeled <code>["An","Binh"]</code> (asynchronous, works across cluster workers in Chapter 5).</li>
<li><strong>Prediction 4:</strong> When <code>An</code> disconnects, <code>lab:7</code> still exists with size <code>1</code> (<code>Binh</code>). Only when <code>Binh</code> (the last member) disconnects does <code>adapter.rooms</code> automatically delete <code>lab:7</code> (<code>has('lab:7')=false</code>, <code>adapter.rooms.size=0</code>).</li>
</ul>
</details>
<p><strong>Done when:</strong> Your own <code>do-room.mjs</code> runs on port <code>19169</code>, prints all 4 lifecycle snapshots matching the predictions above, and exits cleanly with code <code>0</code>.</p>

<h4>Task 3 — Master the 4 room patterns, fix UNION vs INTERSECTION, and eliminate duplicate emits</h4>
<p><strong>Why this step:</strong> As taught in <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">Lesson 3.1</a> and <a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">Lesson 3.4</a> — and just measured firsthand in Task 2 — a room is a string tag on a socket, every socket always joins its own <code>socket.id</code> room, chaining <code>.to(A).to(B)</code> is a <strong>UNION</strong> (not an intersection), and emitting twice to overlapping rooms delivers duplicate messages (the exact 14/10/2026 <code>8a87e3298</code> bug on cuongthai.com).</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> to achieve four outcomes:</p>
<ol>
<li><code>getCustomRooms(socket)</code>: return a sorted array of only the socket's custom rooms, excluding its automatic personal <code>socket.id</code> room.</li>
<li><code>getCustomAdapterRooms(io)</code>: return a sorted array of only custom room names currently in the adapter, excluding every room key that matches a connected socket's ID.</li>
<li><code>sendLabMessageWithUserCopy(io, labId, userId, payload)</code>: deliver <code>EVT.LAB_MESSAGE</code> to both the lab room and the target user's room in a <strong>single deduplicated emit</strong>, so a student currently viewing <code>lab:42</code> receives the message exactly once instead of twice.</li>
<li><code>sendToTAsInLab(io, labId, payload)</code>: deliver <code>EVT.LAB_TA_NOTICE</code> ONLY to sockets that belong to <strong>both</strong> <code>lab:&lt;labId&gt;</code> AND <code>role:ta</code> (true intersection), using an adapter-safe async socket query (so it also scales across cluster workers in <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">Chapter 5</a>), and return the count of matched TA sockets.</li>
</ol>
<p>Run the Task 3 verification:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===
socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]
adapter.rooms.get('lab:42').size = 2 | fetchSockets('lab:42') = ["A1","B_TA"]
adapter custom rooms (da loc sid) = ["lab:42","lab:99","role:ta","user:10","user:11","user:7","user:9"]
io.to('lab:42').to('role:ta') [UNION]       -&gt; {"A1":1,"B_TA":1,"C_TA":1,"D":0}
sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; {"A1":0,"B_TA":1,"C_TA":0,"D":0}
sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=1 B_TA=1
KET QUA NHIEM VU 3: PASS</div>
<p><strong>Done when:</strong> Output shows <code>socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]</code>, union delivers to <code>{"A1":1,"B_TA":1,"C_TA":1,"D":0}</code> while intersection delivers ONLY to <code>{"A1":0,"B_TA":1,"C_TA":0,"D":0}</code>, <code>sendLabMessageWithUserCopy</code> prints <code>A1=1 B_TA=1</code>, and <code>KET QUA NHIEM VU 3: PASS</code>.</p>

<h4>Task 4 — Build the <code>/admin</code> hard-wall namespace and fix the dynamic namespace memory leak</h4>
<p><strong>Why this step:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-3-2-namespace">Lesson 3.2</a> explains why cuongthai.com uses <strong>0 namespaces</strong> across 3,935 lines: all regular features share one auth check and separate cleanly via room prefixes. You only add a namespace when you need a <strong>hard architectural wall</strong> — such as <code>/admin</code> using a completely different authentication mechanism (<code>adminKey</code>) or multi-tenant isolation (see also <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4 — Multi-tenant boundaries</a>). And if you ever use dynamic namespaces (<code>io.of(/^&#92;/campus-&#92;d+$/)</code>), leaving empty child namespaces uncleaned creates a serious memory leak — and a DoS vector if an attacker probes thousands of random tenant paths!</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> to achieve two outcomes:</p>
<ol>
<li>Protect <code>/admin</code> with namespace-scoped authentication middleware before its connection handler: allow only clients whose handshake auth provides the matching <code>ADMIN_KEY</code> (marking them as admin on <code>socket.data</code>), and reject everyone else with the exact error message <code>'admin unauthorized'</code>.</li>
<li>Make <code>createCampusServer()</code> automatically reclaim empty dynamic child namespaces by default once their last socket disconnects, while still allowing callers to override the option explicitly (so the harness can compare leak vs clean runs side by side).</li>
</ol>
<p>Run the Task 4 verification:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===
multiplexing '/' + '/admin': sameManager=true | sameEngineId=true | diffSocketId=true
auth '/admin' sai key      : connect_error "admin unauthorized"
namespace '/khong-ton-tai' : connect_error "Invalid namespace"
room 'lab:42' doc lap      : '/' size=1 | '/admin' size=1
emit '/' -&gt; root=1 admin=0 | emit '/admin' -&gt; root=1 admin=1
dynamic /campus-* (200 roi): cleanup=false -&gt; 1 -&gt; 201 ns | mac dinh createCampusServer -&gt; 1 -&gt; 1 ns
KET QUA NHIEM VU 4: PASS</div>
<p>Notice three crucial proofs in that real output: (1) <code>sameManager=true | sameEngineId=true | diffSocketId=true</code> — connecting to <code>/</code> and <code>/admin</code> shares ONE WebSocket pipe while keeping independent <code>socket.id</code>s; (2) <code>lab:42</code> in <code>/</code> and <code>lab:42</code> in <code>/admin</code> live in completely separate adapter Maps, so emits never cross the wall; (3) after 200 campus tenants disconnect, <code>cleanup=false</code> leaves <code>201</code> namespaces trapped in memory while automatic cleanup drops cleanly back to <code>1</code> (check <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2</a> to monitor heap growth in production).</p>
<p><strong>Done when:</strong> Unauthorized clients to <code>/admin</code> receive <code>connect_error "admin unauthorized"</code>, undeclared namespaces return <code>"Invalid namespace"</code>, dynamic cleanup returns <code>1 -&gt; 1 ns</code>, and <code>KET QUA NHIEM VU 4: PASS</code>.</p>

<h4>Task 5 — Trace room lifecycle events, clean up ephemeral <code>study:</code> side-state, and fix the per-socket device cap</h4>
<p><strong>Why this step:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-3-3-room-lifecycle">Lesson 3.3</a> proves two subtle facts: rooms are created implicitly on first <code>join</code> and deleted on last <code>leave</code> (firing <code>create-room</code>, <code>join-room</code>, <code>leave-room</code>, <code>delete-room</code> on the adapter), <strong>but the adapter never cleans up your own Maps</strong> (<code>studyState</code>, <code>hostByRoom</code>). In addition, Socket.IO imposes no built-in cap on rooms per socket — a malicious client calling <code>device:subscribe</code> in a loop can join 100,000 rooms (+23.6 MB per socket measured in Lesson 3.3, and the real 01/11/2026 commit <code>e9ed78dc6</code> on cuongthai.com) unless you count existing rooms on <code>socket.rooms</code>.</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> to achieve three outcomes:</p>
<ol>
<li>Subscribe to all four adapter room lifecycle events on the root namespace adapter. Whenever an event fires for a room prefixed with <code>'track:'</code>, append an entry to <code>lifecycleLog</code> formatted as <code>&lt;event&gt; &lt;room&gt;</code> for room-level events (<code>create-room</code>, <code>delete-room</code>) and <code>&lt;event&gt; &lt;room&gt; (&lt;label&gt;)</code> for socket-level events (<code>join-room</code>, <code>leave-room</code>).</li>
<li>When a host disconnects, close every ephemeral <code>study:</code> room hosted by that socket cleanly: first notify remaining room members with <code>EVT.STUDY_CLOSED</code> (<code>{ studyId, reason: 'host-left' }</code>), then evict all remaining members from the room, and finally delete the room's entries from both <code>hostByRoom</code> and <code>studyState</code>. (Optionally also support explicit close via <code>EVT.STUDY_CLOSE</code> for hosts.) <em>Think carefully about how to discover which rooms the disconnecting socket hosted — remember what state <code>socket.rooms</code> is in when <code>disconnect</code> fires!</em></li>
<li>Enforce <code>MAX_DEVICE_ROOMS</code> (5) in <code>EVT.DEVICE_SUBSCRIBE</code> <strong>per socket across all calls</strong> rather than per single request: count how many <code>device:</code> rooms the socket is already in, ignore duplicate subscriptions already present on the socket, reject any new IDs once the socket reaches 5, and return accurate <code>added</code>, <code>rejected</code>, and <code>totalDeviceRooms</code> in the ack.</li>
</ol>
<p>Run the Task 5 verification:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===
adapter events (track:demo): create-room track:demo -&gt; join-room track:demo (S1) -&gt; join-room track:demo (S2) -&gt; leave-room track:demo (S1) -&gt; leave-room track:demo (S2) -&gt; delete-room track:demo
emit/leave race            : client nhan ["A:emit-roi-leave"]
host roi phong tam         : guestClosedReason=host-left | roomStillExists=false
sau 50 host vao roi roi    : adapter study:=0 | studyState=0 | hostByRoom=0
device:subscribe (4 + 4)   : luot1 added=4 | luot2 added=1 rejected=3 | tong tren socket=5/5
KET QUA NHIEM VU 5: PASS</div>
<p>Notice the <code>emit/leave race</code> line too: emitting to <code>race:A</code> and immediately calling synchronous <code>s1.leave('race:A')</code> still delivers <code>"A:emit-roi-leave"</code> because the packet was already enqueued in the I/O buffer before <code>leave()</code> ran, whereas <code>leave()</code> followed by <code>emit()</code> delivers nothing. And after 50 hosts create ephemeral rooms and drop, <code>studyState=0 | hostByRoom=0</code> — zero leak!</p>
<p><strong>Done when:</strong> All 6 adapter lifecycle steps appear in exact order, guest receives <code>host-left</code> and room disappears, 50-host churn ends at <code>studyState=0 | hostByRoom=0</code>, <code>device:subscribe (4 + 4)</code> accepts <code>4 + 1 = 5/5</code> and rejects <code>3</code>, and <code>KET QUA NHIEM VU 5: PASS</code>.</p>

<h4>Task 6 — Master all 8 broadcast variants, fix <code>volatile</code> misuse, and preserve partial acks on timeout</h4>
<p><strong>Why this step:</strong> Choosing the wrong emit modifier is the #1 source of production bugs that look fine on localhost (<a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">Lesson 3.4</a>). <code>io.to</code> echoes back to the sender (tab loop); <code>socket.to</code> skips the sending socket but still notifies the user's second tab (<code>A2</code>); excluding the user's personal room skips every tab of that user; <code>volatile</code> drops packets whenever the transport is busy writing (even on a healthy connection!); and on broadcast ack timeouts in Socket.IO 4.8.3, <code>emitWithAck()</code> rejects while STILL attaching the arrived replies to <code>err.responses</code> (<code>broadcast-operator.js:235-243</code>) — so discarding them in <code>catch</code> is an application bug, not an API limitation.</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> to achieve four outcomes:</p>
<ol>
<li>Fix <code>EVT.LAB_TYPING</code>: support an optional <code>excludeAllMyTabs</code> boolean (default <code>false</code>). When <code>false</code>, broadcast to the lab room excluding only the sending socket (<code>A1</code>); when <code>true</code>, broadcast to the lab room excluding <em>all</em> tabs of the sending user (both <code>A1</code> and <code>A2</code>).</li>
<li>Fix <code>sendLabMessage(io, labId, payload)</code>: ensure chat messages are delivered reliably even under a 200-message synchronous burst (zero dropped messages).</li>
<li>Fix <code>sendBoardCursor(socket, labId, point)</code>: mark high-frequency cursor updates as droppable when the transport is busy writing so stale frames never pile up behind slow clients.</li>
<li>Fix <code>broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400)</code>: when 1 of 3 tabs stays silent and triggers a timeout, return <code>timedOut: true</code> together with the partial replies that did arrive (<code>["A1-ok", "A2-ok"]</code>) instead of an empty array. You may solve this either by reading <code>err.responses</code> inside the <code>catch</code> block of <code>emitWithAck()</code>, OR by using the equivalent callback form <code>(err, responses) =&gt; ...</code> (Chapter 6 — <a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">Lesson 6.2</a> — builds full retry + dedup on top of acks).</li>
</ol>
<p>Run the Task 6 verification:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 6</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===
  1 io.emit                            A1:1 A2:1 B:1 C:1
  2 io.to('lab:42')                    A1:1 A2:1 B:1 C:0
  3 io.to('lab:42').to('user:7')       A1:1 A2:1 B:1 C:0
  4 socket.emit (A1)                   A1:1 A2:0 B:0 C:0
  5 socket.to('lab:42') (A1)           A1:0 A2:1 B:1 C:0
  6 socket.broadcast.emit (A1)         A1:0 A2:1 B:1 C:1
  7 io.to('lab:42').except('user:7')   A1:0 A2:0 B:1 C:0
  8 io.to('lab:42').except(sid_A2)     A1:1 A2:0 B:1 C:0
lab:typing (socket.to)     -&gt; A1:0 A2:1 B:1 C:0
lab:typing (except user:7) -&gt; A1:0 A2:0 B:1 C:0
burst 200 tin: lab:message=200/200 (khong volatile) | board:cursor=1/200 (volatile, drop khi ban)
exam:alert timeout 350ms   : emitWithAck threw=true err.responses=["A1-ok","A2-ok"] | helper timedOut=true responses=["A1-ok","A2-ok"]
KET QUA NHIEM VU 6: PASS</div>
<p><em>Note on machine variance:</em> Measured on the authoring machine (macOS arm64, Node 26.8.1), <code>board:cursor</code> delivers <code>1/200</code> under a synchronous tight burst. On your machine, OS socket buffering may deliver <code>1/200</code> to a few frames — the acceptance check requires strictly <code>&lt; 200</code> for <code>board:cursor</code> and strictly <code>200/200</code> for <code>lab:message</code>. If your machine outputs <code>200/200</code>, re-run the test once or double-check that you added <code>.volatile</code> in <code>sendBoardCursor()</code>.</p>
<p><strong>Done when:</strong> All 8 matrix rows match, <code>lab:typing</code> prints <code>A1:0 A2:1 B:1 C:0</code> (single socket) and <code>A1:0 A2:0 B:1 C:0</code> (all tabs), <code>lab:message=200/200</code> while <code>board:cursor &lt; 200</code>, both <code>emitWithAck</code>'s <code>err.responses</code> and your helper preserve <code>["A1-ok","A2-ok"]</code>, and <code>KET QUA NHIEM VU 6: PASS</code>.</p>

<h4>Task 7 — Enforce <code>&lt;feature&gt;:&lt;verb&gt;</code> event naming, verify reserved names + Manager reconnect, and pass full acceptance</h4>
<p><strong>Why this step:</strong> Socket.IO shares one flat event-name space per namespace with zero runtime schema checks (<a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">Lesson 3.5</a>). Generic names like <code>'update'</code> cause silent cross-feature crashes, camelCase breaks <code>grep</code>, emitting any of the <strong>6 reserved names</strong> throws immediately at runtime, and attaching <code>socket.on('reconnect')</code> is a silent no-op in Socket.IO v3/v4 because reconnect events live on the Manager (<code>socket.io.on('reconnect')</code>). (In TypeScript projects, pair <code>as const</code> with typed <code>Server&lt;ClientToServer, ServerToClient&gt;</code> — see <a href="/courses/typescript/learn?lessonSlug=typescript-2-4-literal-as-const">TypeScript 2.4</a>.)</p>
<p><strong>What to do:</strong> Edit <code>chay/io-lab-3/khoi-dau/events.mjs</code> so every entry in <code>EVT</code> satisfies the <code>&lt;feature&gt;:&lt;verb&gt;</code> convention (lowercase kebab-case segments separated by <code>:</code>), has zero duplicate names across independent features (post reactions vs presence updates), and avoids all 6 reserved event names in <code>RESERVED_EVENTS</code>.</p>
<p>Run Task 7 and then the full 5-incident acceptance suite:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 7
node chay/io-lab-3/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 7):</strong></p>
<div class="out">=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===
EVT registry (16 ten): unique=16 | invalid=[] | reservedHit=[]
post:reacted + presence:update: log=["post:7=12","presence:9=online"] | errors=[]
emit EVT.LAB_CONNECT ("lab:connect") -&gt; OK
6 ten reserved NEM LOI        : connect, connect_error, disconnect, disconnecting, newListener, removeListener
5 ten thuong GUI DUOC         : error, ping, pong, reconnect, lab:connect
sau restart server cung cong  : socket.on('reconnect')=0 | socket.io.on('reconnect')=1
KET QUA NHIEM VU 7: PASS</div>
<p><strong>Expected output (full acceptance suite <code>all</code>):</strong></p>
<div class="out">=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===
socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]
adapter.rooms.get('lab:42').size = 2 | fetchSockets('lab:42') = ["A1","B_TA"]
adapter custom rooms (da loc sid) = ["lab:42","lab:99","role:ta","user:10","user:11","user:7","user:9"]
io.to('lab:42').to('role:ta') [UNION]       -&gt; {"A1":1,"B_TA":1,"C_TA":1,"D":0}
sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; {"A1":0,"B_TA":1,"C_TA":0,"D":0}
sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=1 B_TA=1
KET QUA NHIEM VU 3: PASS

=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===
multiplexing '/' + '/admin': sameManager=true | sameEngineId=true | diffSocketId=true
auth '/admin' sai key      : connect_error "admin unauthorized"
namespace '/khong-ton-tai' : connect_error "Invalid namespace"
room 'lab:42' doc lap      : '/' size=1 | '/admin' size=1
emit '/' -&gt; root=1 admin=0 | emit '/admin' -&gt; root=1 admin=1
dynamic /campus-* (200 roi): cleanup=false -&gt; 1 -&gt; 201 ns | mac dinh createCampusServer -&gt; 1 -&gt; 1 ns
KET QUA NHIEM VU 4: PASS

=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===
adapter events (track:demo): create-room track:demo -&gt; join-room track:demo (S1) -&gt; join-room track:demo (S2) -&gt; leave-room track:demo (S1) -&gt; leave-room track:demo (S2) -&gt; delete-room track:demo
emit/leave race            : client nhan ["A:emit-roi-leave"]
host roi phong tam         : guestClosedReason=host-left | roomStillExists=false
sau 50 host vao roi roi    : adapter study:=0 | studyState=0 | hostByRoom=0
device:subscribe (4 + 4)   : luot1 added=4 | luot2 added=1 rejected=3 | tong tren socket=5/5
KET QUA NHIEM VU 5: PASS

=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===
  1 io.emit                            A1:1 A2:1 B:1 C:1
  2 io.to('lab:42')                    A1:1 A2:1 B:1 C:0
  3 io.to('lab:42').to('user:7')       A1:1 A2:1 B:1 C:0
  4 socket.emit (A1)                   A1:1 A2:0 B:0 C:0
  5 socket.to('lab:42') (A1)           A1:0 A2:1 B:1 C:0
  6 socket.broadcast.emit (A1)         A1:0 A2:1 B:1 C:1
  7 io.to('lab:42').except('user:7')   A1:0 A2:0 B:1 C:0
  8 io.to('lab:42').except(sid_A2)     A1:1 A2:0 B:1 C:0
lab:typing (socket.to)     -&gt; A1:0 A2:1 B:1 C:0
lab:typing (except user:7) -&gt; A1:0 A2:0 B:1 C:0
burst 200 tin: lab:message=200/200 (khong volatile) | board:cursor=1/200 (volatile, drop khi ban)
exam:alert timeout 350ms   : emitWithAck threw=true err.responses=["A1-ok","A2-ok"] | helper timedOut=true responses=["A1-ok","A2-ok"]
KET QUA NHIEM VU 6: PASS

=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===
EVT registry (16 ten): unique=16 | invalid=[] | reservedHit=[]
post:reacted + presence:update: log=["post:7=12","presence:9=online"] | errors=[]
emit EVT.LAB_CONNECT ("lab:connect") -&gt; OK
6 ten reserved NEM LOI        : connect, connect_error, disconnect, disconnecting, newListener, removeListener
5 ten thuong GUI DUOC         : error, ping, pong, reconnect, lab:connect
sau restart server cung cong  : socket.on('reconnect')=0 | socket.io.on('reconnect')=1
KET QUA NHIEM VU 7: PASS

=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
<p><strong>Done when:</strong> Task 7 proves 16/16 unique valid event names, 0 collision errors, exact 6 reserved names throwing vs 5 regular names succeeding, <code>socket.on('reconnect')=0 | socket.io.on('reconnect')=1</code>, and running <code>all</code> prints <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code> with exit code <code>0</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>io.to(A).to(B)</code> means "in A AND in B", or emitting twice to overlapping rooms.</strong> In Socket.IO, chained <code>.to()</code> calls are ALWAYS a <strong>union</strong> (A OR B, deduplicated to one copy per socket). Treating it as an intersection leaks confidential TA/admin messages to everyone in room A. Conversely, trying to notify two overlapping rooms with two separate <code>io.to(A).emit(...)</code> + <code>io.to(B).emit(...)</code> calls bypasses Socket.IO's deduplication and sends duplicate messages to sockets in both rooms (the real 14/10/2026 <code>8a87e3298</code> bug on cuongthai.com). Fix: use one <code>io.to([A, B]).emit(...)</code> for union, and <code>await io.in(A).fetchSockets()</code> + <code>s.rooms.has(B)</code> for intersection.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming Socket.IO cleans up your application state, keeps <code>socket.rooms</code> populated during <code>disconnect</code>, or limits rooms per socket.</strong> When the last socket leaves an ephemeral room, Socket.IO deletes the room from <code>adapter.rooms</code> and fires <code>delete-room</code>, but it has zero knowledge of your <code>studyState</code> or <code>hostByRoom</code> Maps — leaving them to grow until OOM. Worse, by the time <code>socket.on('disconnect')</code> runs, <code>socket.rooms</code> is <strong>already empty</strong> (unlike <code>disconnecting</code>), so iterating <code>socket.rooms</code> inside <code>disconnect</code> finds nothing! Always look up hosted rooms in your own index (<code>hostByRoom</code>) by <code>socket.id</code>. Similarly, a client can call <code>join</code> in a loop into 100,000 rooms if you only validate the incoming array length per call instead of counting existing prefixed rooms on <code>socket.rooms</code> (commit <code>e9ed78dc6</code> on cuongthai.com).</p></div>
<ul>
<li><strong>Checking <code>if (socket.rooms.size === 0)</code> to detect "no rooms":</strong> Symptom: your branch never executes. Root cause: every socket automatically joins a room named after its own <code>socket.id</code>, so <code>size &gt;= 1</code> while connected. Fix: filter out <code>socket.id</code> (or count rooms matching a prefix like <code>r.startsWith('lab:')</code>).</li>
<li><strong>Creating a namespace per chat room (<code>io.of('/lab-42')</code>) or leaving dynamic namespaces uncleaned:</strong> Symptom: RAM grows linearly with room count and tests become 5× harder to wire up. Root cause: namespaces are connection-level walls, and dynamic child namespaces stay in <code>io._nsps</code> forever by default. Fix: use rooms on <code>/</code> for per-resource routing; only add a namespace for distinct auth/tenant walls, and enable <code>cleanupEmptyChildNamespaces: true</code> (4.6+) for dynamic namespaces.</li>
<li><strong>Putting <code>.volatile</code> on chat or notifications:</strong> Symptom: works on a slow single-message dev test, then silently loses messages in production bursts or brief Wi-Fi drops. Root cause: <code>volatile</code> discards packets whenever the underlying transport is busy writing. Fix: reserve <code>.volatile</code> strictly for high-frequency replaceable state (cursor position, live scroll, telemetry ticks).</li>
<li><strong>Hardcoding <code>responses: []</code> when catching <code>emitWithAck()</code> timeout errors:</strong> Symptom: you assume Socket.IO lost every reply that arrived before timeout. Root cause: in Socket.IO 4.8.3, <code>emitWithAck()</code> attaches partial replies to <code>err.responses</code> before rejecting. Fix: read <code>err.responses</code> inside <code>catch</code>, or use the equivalent callback form <code>(err, responses) =&gt; ...</code>.</li>
<li><strong>Listening to <code>socket.on('reconnect')</code> on the client:</strong> Symptom: your reconnect banner or resync hook never fires after a server restart. Root cause: since Socket.IO v3, reconnect events moved to the Manager instance (<code>socket.io</code>), while <code>'reconnect'</code> on <code>socket</code> is just a regular custom event name. Fix: listen on <code>socket.io.on('reconnect', ...)</code> (or re-sync inside <code>socket.on('connect', ...)</code>).</li>
</ul>

<h3>💡 Hints</h3>
<p>Try fixing each task yourself first. Open one hint layer at a time only if you get stuck:</p>
<details><summary>Hint 1 — Mental model &amp; where to look (Tasks 2–7)</summary>
<ul>
<li><strong>Task 2:</strong> In <code>do-room.mjs</code>, grab the server-side socket via <code>io.sockets.sockets.get(client.id)</code> after the client connects. Wait ~80ms after <code>client.close()</code> before inspecting <code>adapter.rooms</code> so the server finishes processing the close frame.</li>
<li><strong>Task 3:</strong> A socket's own ID is <code>socket.id</code>; all connected socket IDs live in the Map <code>io.sockets.sockets</code>. Passing an array of rooms to <code>io.to([...])</code> fires a single deduplicated emit. For intersection, fetch sockets in one room first, then filter their <code>rooms</code> Set for the second room.</li>
<li><strong>Task 4:</strong> Namespace middleware attaches directly to the namespace object returned by <code>io.of('/admin')</code>, NOT to root <code>io.use()</code>. Dynamic namespace cleanup is a single boolean option passed to <code>new Server(port, { ... })</code>.</li>
<li><strong>Task 5:</strong> Adapter events live on <code>io.of('/').adapter</code>. Inside <code>disconnect</code>, <strong><code>socket.rooms</code> is already empty</strong> — look up hosted rooms in <code>hostByRoom</code> by matching <code>socket.id</code>, and extract <code>studyId</code> by slicing off the <code>'study:'</code> prefix. Emit <code>EVT.STUDY_CLOSED</code> BEFORE forcing members to leave, otherwise nobody is left in the room to receive the closing notice!</li>
<li><strong>Task 6:</strong> Compare <code>socket.to(room)</code> (skips 1 socket) vs <code>io.to(room).except('user:' + userId)</code> (skips all sockets carrying that user tag). For partial acks on timeout, <strong>both forms preserve partial responses</strong> in Socket.IO 4.8.3: <code>err.responses</code> inside <code>catch</code> with <code>emitWithAck()</code>, or the second parameter <code>responses</code> with the callback form <code>(err, responses) =&gt; ...</code>.</li>
<li><strong>Task 7:</strong> Check <code>EVENT_CONVENTION_RE</code> in <code>events.mjs</code> — every value in <code>EVT</code> must be lowercase kebab segments separated by <code>:</code>, unique, and not in <code>RESERVED_EVENTS</code>.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact API patterns for the tricky spots</summary>
<ul>
<li><strong>Filtering auto-sid &amp; intersection (Task 3):</strong><br>
<code>[...socket.rooms].filter((r) =&gt; r !== socket.id).sort()</code><br>
<code>[...io.sockets.adapter.rooms.keys()].filter((name) =&gt; !io.sockets.sockets.has(name)).sort()</code><br>
<code>io.to([roomKey.lab(labId), roomKey.user(userId)]).emit(EVT.LAB_MESSAGE, payload)</code><br>
<code>const inLab = await io.in(roomKey.lab(labId)).fetchSockets();</code><br>
<code>const taSockets = inLab.filter((s) =&gt; s.rooms.has(roomKey.role('ta')));</code><br>
<code>if (taSockets.length &gt; 0) io.to(taSockets.map((s) =&gt; s.id)).emit(EVT.LAB_TA_NOTICE, payload);</code></li>
<li><strong>Finding hosted study rooms on <code>disconnect</code> (Task 5):</strong> Because <code>socket.rooms</code> is empty inside <code>disconnect</code>, query <code>hostByRoom</code>:<br>
<code>const hosted = [...hostByRoom.entries()].filter(([, sid]) =&gt; sid === socket.id).map(([room]) =&gt; room);</code><br>
Inside <code>closeStudyRoom(roomName, reason)</code>, get <code>const studyId = roomName.slice('study:'.length);</code>, emit <code>EVT.STUDY_CLOSED</code>, evict members via <code>fetchSockets()</code> + <code>s.leave(roomName)</code>, then delete from <code>hostByRoom</code> and <code>studyState</code>.</li>
<li><strong>Per-socket device cap (Task 5):</strong> Count existing rooms first with <code>for (const r of socket.rooms) if (r.startsWith('device:')) currentCount += 1;</code>, skip any device already in <code>socket.rooms</code>, and check <code>if (currentCount &gt;= MAX_DEVICE_ROOMS)</code> inside the loop.</li>
<li><strong>Partial acks on timeout (Task 6) — two equivalent ways:</strong><br>
<em>Way A (<code>emitWithAck</code> + <code>err.responses</code>):</em> inside <code>catch (err)</code> return <code>{ timedOut: true, errorMessage: err.message, responses: Array.isArray(err.responses) ? err.responses : [] }</code>.<br>
<em>Way B (callback form):</em> wrap <code>io.to(room).timeout(timeoutMs).emit(EVT.EXAM_ALERT, payload, (err, responses) =&gt; resolve({ timedOut: Boolean(err), errorMessage: err ? err.message : null, responses: Array.isArray(responses) ? responses : [] }))</code> inside <code>new Promise((resolve) =&gt; { ... })</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Step-by-step checklist near solution</summary>
<ul>
<li><code>do-room.mjs</code> (Task 2): start <code>new Server(19169)</code>, handle <code>'lab:join'</code> with ack, connect two <code>clientIo</code> clients with <code>auth: { label }</code>, print snapshots before join, after both join (including <code>adapter.rooms.get('lab:7')?.size</code> and <code>await io.in('lab:7').fetchSockets()</code>), after client 1 closes, and after client 2 closes, then <code>io.close()</code> in <code>finally</code>.</li>
<li><code>gateway.mjs</code> Task 3: filter <code>r !== socket.id</code> in <code>getCustomRooms</code>; filter <code>!io.sockets.sockets.has(name)</code> in <code>getCustomAdapterRooms</code>; combine the two emits in <code>sendLabMessageWithUserCopy</code> into <code>io.to([roomKey.lab(labId), roomKey.user(userId)]).emit(...)</code>; filter <code>fetchSockets()</code> in <code>sendToTAsInLab</code> and return <code>taSockets.length</code>.</li>
<li><code>gateway.mjs</code> Task 4: add <code>adminNs.use((socket, next) =&gt; { if (socket.handshake.auth?.adminKey !== ADMIN_KEY) return next(new Error('admin unauthorized')); socket.data.isAdmin = true; return next(); })</code> and set <code>cleanup = true</code> as the default parameter in <code>createCampusServer</code>.</li>
<li><code>gateway.mjs</code> Task 5: listen to <code>['create-room', 'join-room', 'leave-room', 'delete-room']</code> on <code>io.of('/').adapter</code>; implement <code>closeStudyRoom</code> and invoke it in <code>socket.on('disconnect', async () =&gt; ...)</code> using <code>hostByRoom</code> lookup; count existing <code>device:</code> rooms in <code>socket.rooms</code>.</li>
<li><code>gateway.mjs</code> Task 6: remove <code>.volatile</code> from <code>sendLabMessage</code>, add <code>.volatile</code> to <code>sendBoardCursor</code>, switch <code>EVT.LAB_TYPING</code> between <code>socket.to(room)</code> and <code>io.to(room).except(roomKey.user(userId))</code>, and return <code>Array.isArray(err.responses) ? err.responses : []</code> in <code>broadcastExamAlertWithPartialAck</code> (or use the equivalent callback form).</li>
<li><code>events.mjs</code> Task 7: set <code>LAB_JOIN: 'lab:join'</code>, <code>POST_REACTED: 'post:reacted'</code>, <code>PRESENCE_UPDATE: 'presence:update'</code>, <code>LAB_CONNECT: 'lab:connect'</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr></thead>
<tbody>
<tr><td>Task 1 — Reproduce 5 incidents, complete root-cause table &amp; answer diagnostic questions</td><td>1</td><td><code>node chay/io-lab-3/khoi-dau/kiem-thu.mjs diagnose</code> reports 5/5 broken groups; table &amp; 3 questions match the key.</td></tr>
<tr><td>Task 2 — Write &amp; run <code>do-room.mjs</code> (2 clients join <code>lab:7</code>) and verify predictions</td><td>1</td><td><code>node chay/io-lab-3/khoi-dau/do-room.mjs</code> prints all 4 snapshots (<code>socket.rooms</code>, <code>adapter.rooms</code>, <code>fetchSockets()</code>) and exits <code>0</code>.</td></tr>
<tr><td>Task 3 — 4 room patterns, auto-sid filtering, intersection &amp; single-emit dedup</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>PASS</code>: <code>customRooms=["user:11"]</code>, intersection hits only <code>B_TA</code>, <code>A1=1 B_TA=1</code>.</td></tr>
<tr><td>Task 4 — <code>/admin</code> auth wall, multiplexing proof &amp; dynamic namespace cleanup</td><td>1.5</td><td><code>kiem-thu.mjs 4</code> prints <code>PASS</code>: <code>admin unauthorized</code>, <code>sameEngineId=true</code>, dynamic namespaces return <code>1 -&gt; 1 ns</code>.</td></tr>
<tr><td>Task 5 — Adapter lifecycle events, ephemeral <code>study:</code> cleanup &amp; per-socket device cap</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> prints <code>PASS</code>: 6 ordered adapter events, <code>studyState=0 | hostByRoom=0</code> after 50 hosts, <code>device:</code> capped at <code>5/5</code>.</td></tr>
<tr><td>Task 6 — 8 broadcast variants, typing tab loop fix, <code>volatile</code> placement &amp; partial ack (<code>err.responses</code> or callback)</td><td>2</td><td><code>kiem-thu.mjs 6</code> prints <code>PASS</code>: 8/8 matrix rows match, <code>lab:message=200/200</code>, <code>board:cursor &lt; 200</code>, partial replies <code>["A1-ok","A2-ok"]</code> preserved.</td></tr>
<tr><td>Task 7 — <code>&lt;feature&gt;:&lt;verb&gt;</code> event registry, reserved probe, Manager reconnect &amp; 5/5 suite</td><td>1</td><td><code>kiem-thu.mjs 7</code> and <code>kiem-thu.mjs all</code> exit <code>0</code> with <code>5/5 nhiem vu PASS</code> and zero lingering processes.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full acceptance green, ports strictly within <code>19161–19169</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Why each design decision works:</strong></p>
<ul>
<li><strong>Measuring rooms directly with 2 clients (Task 2):</strong> Observing <code>socket.rooms</code> before join, after join, and across two sequential disconnects confirms empirically that auto-sid rooms always exist while connected and that <code>adapter.rooms</code> auto-deletes <code>lab:7</code> only when the last member leaves.</li>
<li><strong>Single room-array emit vs two emits (Task 3):</strong> Socket.IO builds a single deduplicated <code>Set</code> of target sockets inside one <code>io.to([roomA, roomB]).emit(...)</code> call, guaranteeing at-most-once delivery per socket across overlapping rooms. Two separate emits cannot deduplicate across calls.</li>
<li><strong><code>fetchSockets()</code> for intersection (Task 3):</strong> Unlike synchronous <code>adapter.rooms.get()</code> (which only sees sockets on the local Node worker), <code>await io.in(room).fetchSockets()</code> goes through the adapter — meaning the same code keeps working when you scale to multiple workers with Redis adapter in <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chapter 5</a>.</li>
<li><strong>One <code>/admin</code> namespace, zero feature namespaces (Task 4):</strong> Sharing <code>/</code> across student features keeps auth, middleware, and tests unified. Adding <code>/admin</code> isolates a genuinely different auth mechanism (<code>adminKey</code>) behind its own middleware and room Map without paying for a second TCP/WebSocket connection (same Engine.IO <code>Manager</code>).</li>
<li><strong>Cleanup order and <code>hostByRoom</code> lookup in <code>disconnect</code> (Task 5):</strong> Because <code>socket.rooms</code> is already empty inside <code>disconnect</code>, we find hosted rooms by scanning <code>hostByRoom</code> for <code>socket.id</code> and slicing <code>'study:'</code> to get <code>studyId</code>. Emitting <code>EVT.STUDY_CLOSED</code> MUST happen before calling <code>s.leave(roomName)</code> on guests; otherwise the adapter already emptied the room before the closing alert goes out. Deleting both <code>hostByRoom</code> and <code>studyState</code> ensures 0 bytes of side-state leak even when hosts crash abruptly.</li>
<li><strong>Partial acks on timeout — <code>err.responses</code> vs callback (Task 6):</strong> In Socket.IO 4.8.3 (<code>broadcast-operator.js:235-243</code>), <code>emitWithAck()</code> sets <code>err.responses = responses</code> before rejecting, so BOTH styles preserve partial replies: reading <code>err.responses</code> inside <code>catch</code> (shown below), or passing a callback <code>(err, responses) =&gt; ...</code> to <code>.timeout(ms).emit(...)</code> as a concise equivalent without throwing.</li>
</ul>
<p>Reference file 1 — <code>chay/io-lab-3/giai/do-room.mjs</code> (Task 2):</p>
<pre><code class="language-javascript">// Nhiem vu 2 (Loi giai tham khao): Tu viet script do that socket.rooms, adapter.rooms va fetchSockets()
// Chay: node chay/io-lab-3/giai/do-room.mjs
// Cong su dung: 19169 (nam trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';

const PORT = 19169;
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const io = new Server(PORT);

io.on('connection', (socket) =&gt; {
  socket.data.label = socket.handshake.auth?.label || 'unknown';
  socket.on('lab:join', (labId, ack) =&gt; {
    const room = &#96;lab:&#36;{labId}&#96;;
    socket.join(room);
    if (typeof ack === 'function') ack({ ok: true, room });
  });
});

function connect(label) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(&#96;http://127.0.0.1:&#36;{PORT}&#96;, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth: { label },
    });
    c.once('connect', () =&gt; resolve(c));
    c.once('connect_error', reject);
  });
}

function joinLab(client, labId) {
  return new Promise((resolve) =&gt; {
    client.emit('lab:join', labId, (res) =&gt; resolve(res));
  });
}

try {
  const cAn = await connect('An');
  const cBinh = await connect('Binh');

  const sAn = io.sockets.sockets.get(cAn.id);
  const sBinh = io.sockets.sockets.get(cBinh.id);
  const labelSid = (name) =&gt; {
    if (name === sAn.id) return '&lt;sid-An&gt;';
    if (name === sBinh.id) return '&lt;sid-Binh&gt;';
    return name;
  };

  console.log('=== NHIEM VU 2: DO THAT socket.rooms, adapter.rooms &amp; fetchSockets() ===');

  // 1) Truoc khi join bat ky room tuy bien nao
  const beforeAn = [...sAn.rooms].map(labelSid).sort();
  console.log(&#96;truoc khi join lab:7  -&gt; An socket.rooms.size=&#36;{sAn.rooms.size} hasSelfSid=&#36;{sAn.rooms.has(sAn.id)} rooms=&#36;{JSON.stringify(beforeAn)}&#96;);

  // 2) Ca hai client join 'lab:7'
  await joinLab(cAn, 7);
  await joinLab(cBinh, 7);

  const afterAn = [...sAn.rooms].map(labelSid).sort();
  const afterBinh = [...sBinh.rooms].map(labelSid).sort();
  const adapterKeys = [...io.sockets.adapter.rooms.keys()].map(labelSid).sort();
  const customKeys = [...io.sockets.adapter.rooms.keys()].filter((k) =&gt; !io.sockets.sockets.has(k)).sort();
  const syncSize = io.sockets.adapter.rooms.get('lab:7')?.size ?? 0;
  const fetched = (await io.in('lab:7').fetchSockets()).map((s) =&gt; s.data.label).sort();

  console.log(&#96;sau khi join lab:7    -&gt; An rooms=&#36;{JSON.stringify(afterAn)} | Binh rooms=&#36;{JSON.stringify(afterBinh)}&#96;);
  console.log(&#96;adapter.rooms (2 cli) -&gt; totalKeys=&#36;{adapterKeys.length} keys=&#36;{JSON.stringify(adapterKeys)} | customKeys=&#36;{JSON.stringify(customKeys)}&#96;);
  console.log(&#96;lab:7 members         -&gt; adapter.rooms.get('lab:7').size=&#36;{syncSize} | fetchSockets=&#36;{JSON.stringify(fetched)}&#96;);

  // 3) An ngat ket noi -&gt; lab:7 van con Binh
  cAn.close();
  await wait(80);
  const afterAnDropKeys = [...io.sockets.adapter.rooms.keys()].map(labelSid).sort();
  const afterAnDropSize = io.sockets.adapter.rooms.get('lab:7')?.size ?? 0;
  const afterAnDropFetch = (await io.in('lab:7').fetchSockets()).map((s) =&gt; s.data.label).sort();
  console.log(&#96;sau khi An thoat      -&gt; adapterKeys=&#36;{JSON.stringify(afterAnDropKeys)} | lab:7 size=&#36;{afterAnDropSize} | fetchSockets=&#36;{JSON.stringify(afterAnDropFetch)}&#96;);

  // 4) Binh ngat ket noi -&gt; lab:7 tu bien mat khoi adapter.rooms
  cBinh.close();
  await wait(80);
  const endHasLab7 = io.sockets.adapter.rooms.has('lab:7');
  const endAdapterSize = io.sockets.adapter.rooms.size;
  const endFetch = (await io.in('lab:7').fetchSockets()).map((s) =&gt; s.data.label).sort();
  console.log(&#96;sau khi Binh thoat    -&gt; adapter.rooms.size=&#36;{endAdapterSize} | has('lab:7')=&#36;{endHasLab7} | fetchSockets=&#36;{JSON.stringify(endFetch)}&#96;);
  console.log('KET QUA NHIEM VU 2: PASS');
} finally {
  await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
}</code></pre>
<p>Real execution output of <code>node chay/io-lab-3/giai/do-room.mjs</code>:</p>
<div class="out">=== NHIEM VU 2: DO THAT socket.rooms, adapter.rooms &amp; fetchSockets() ===
truoc khi join lab:7  -&gt; An socket.rooms.size=1 hasSelfSid=true rooms=["&lt;sid-An&gt;"]
sau khi join lab:7    -&gt; An rooms=["&lt;sid-An&gt;","lab:7"] | Binh rooms=["&lt;sid-Binh&gt;","lab:7"]
adapter.rooms (2 cli) -&gt; totalKeys=3 keys=["&lt;sid-An&gt;","&lt;sid-Binh&gt;","lab:7"] | customKeys=["lab:7"]
lab:7 members         -&gt; adapter.rooms.get('lab:7').size=2 | fetchSockets=["An","Binh"]
sau khi An thoat      -&gt; adapterKeys=["&lt;sid-Binh&gt;","lab:7"] | lab:7 size=1 | fetchSockets=["Binh"]
sau khi Binh thoat    -&gt; adapter.rooms.size=0 | has('lab:7')=false | fetchSockets=[]
KET QUA NHIEM VU 2: PASS</div>
<p>Reference file 2 — <code>chay/io-lab-3/giai/events.mjs</code>:</p>
<pre><code class="language-javascript">// Bang hang so ten event chuan &lt;feature&gt;:&lt;verb&gt; cho LabFlow Live Desk (Sprint 3)
// Loi giai tham khao — moi ten event dung kebab-case + dau hai cham, khoa cung bang Object.freeze

export const EVT = Object.freeze({
  // Phong lab &amp; chat
  LAB_JOIN: 'lab:join',
  LAB_LEAVE: 'lab:leave',
  LAB_MESSAGE: 'lab:message',
  LAB_TYPING: 'lab:typing',
  LAB_TA_NOTICE: 'lab:ta-notice',

  // Bai dang &amp; trang thai online (tach biet hoan toan, khong dung chung 'update')
  POST_REACTED: 'post:reacted',
  PRESENCE_UPDATE: 'presence:update',

  // Phong hoc nhom tam thoi (ephemeral room — giong listen-together.ts)
  STUDY_CREATE: 'study:create',
  STUDY_JOIN: 'study:join',
  STUDY_CLOSE: 'study:close',
  STUDY_CLOSED: 'study:closed',

  // Thiet bi IoT (o-xi-lo / cam bien)
  DEVICE_SUBSCRIBE: 'device:subscribe',
  DEVICE_DATA: 'device:data',

  // Bang ve con tro (high-frequency, low-value -&gt; dung volatile)
  BOARD_CURSOR: 'board:cursor',

  // Canh bao phong thi can ack
  EXAM_ALERT: 'exam:alert',

  // Kiem tra kenh ket noi hop le theo prefix
  LAB_CONNECT: 'lab:connect',
});

// Quy uoc hop le: &lt;feature&gt;:&lt;verb&gt; (chi chu thuong, so, gach ngang; it nhat 2 phan ngan boi ':')
const EVENT_CONVENTION_RE = /^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)+$/;

// Dung 6 ten danh rieng bi nem loi khi emit trong Socket.IO 4.8.3
export const RESERVED_EVENTS = Object.freeze([
  'connect',
  'connect_error',
  'disconnect',
  'disconnecting',
  'newListener',
  'removeListener',
]);

export function validateEventRegistry(registry = EVT) {
  const names = Object.values(registry);
  const unique = new Set(names);
  const invalid = names.filter((n) =&gt; !EVENT_CONVENTION_RE.test(n));
  const reservedHit = names.filter((n) =&gt; RESERVED_EVENTS.includes(n));
  return {
    total: names.length,
    uniqueCount: unique.size,
    hasDuplicate: unique.size !== names.length,
    invalid,
    reservedHit,
    ok: unique.size === names.length &amp;&amp; invalid.length === 0 &amp;&amp; reservedHit.length === 0,
  };
}</code></pre>
<p>Reference file 3 — <code>chay/io-lab-3/giai/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// Gateway LabFlow Live Desk (Sprint 3) — Loi giai tham khao
// Bao phu tron ven Chuong 3: 4 pattern room, union vs intersection, namespace /admin + dynamic cleanup,
// vong doi room &amp; don side-state + tran device: theo socket, 8 bien the broadcast + volatile + ack timeout, va ten event chuan.

import { Server } from 'socket.io';
import { EVT } from './events.mjs';

export const ADMIN_KEY = 'labflow-admin-key-2026';
export const MAX_DEVICE_ROOMS = 5;

// 4 ham tao khoa room nhat quan (4 pattern cua cuongthai.com: user, resource, feature-instance, device)
export const roomKey = Object.freeze({
  user: (userId) =&gt; &#96;user:&#36;{userId}&#96;,
  lab: (labId) =&gt; &#96;lab:&#36;{labId}&#96;,
  study: (studyId) =&gt; &#96;study:&#36;{studyId}&#96;,
  device: (deviceId) =&gt; &#96;device:&#36;{deviceId}&#96;,
  role: (role) =&gt; &#96;role:&#36;{role}&#96;,
});

// Loc bo room tu dong mang socket.id — KHONG bao gio kiem tra socket.rooms.size === 0
export function getCustomRooms(socket) {
  return [...socket.rooms].filter((r) =&gt; r !== socket.id).sort();
}

// Loc ra chi cac room tuy bien trong adapter (bo moi room mang sid cua socket dang ket noi)
export function getCustomAdapterRooms(io) {
  return [...io.sockets.adapter.rooms.keys()]
    .filter((name) =&gt; !io.sockets.sockets.has(name))
    .sort();
}

// Phat tin nhan lab kem ban sao den user:&lt;id&gt; trong DUNG MOT luot emit voi mang room (tranh gui lap 2 lan)
export function sendLabMessageWithUserCopy(io, labId, userId, payload) {
  io.to([roomKey.lab(labId), roomKey.user(userId)]).emit(EVT.LAB_MESSAGE, payload);
}

// Phep GIAO (intersection): chi gui toi tro giang (role:ta) DANG O TRONG lab:&lt;labId&gt;
// Socket.IO KHONG co toan tu giao — phai loc tu fetchSockets() roi gui dung cac sid khop
export async function sendToTAsInLab(io, labId, payload) {
  const inLab = await io.in(roomKey.lab(labId)).fetchSockets();
  const taSockets = inLab.filter((s) =&gt; s.rooms.has(roomKey.role('ta')));
  if (taSockets.length &gt; 0) {
    io.to(taSockets.map((s) =&gt; s.id)).emit(EVT.LAB_TA_NOTICE, payload);
  }
  return taSockets.length;
}

// Gui tin nhan chat: KHONG bao gio dung .volatile (se rot tin khi transport ban ghi hoac mang chot chap)
export function sendLabMessage(io, labId, payload) {
  io.to(roomKey.lab(labId)).emit(EVT.LAB_MESSAGE, payload);
}

// Gui toa do con tro bang ve: tan so cao, gia tri thap -&gt; DUNG .volatile de bo khung cu khi mang ban
export function sendBoardCursor(socket, labId, point) {
  socket.to(roomKey.lab(labId)).volatile.emit(EVT.BOARD_CURSOR, point);
}

// Broadcast canh bao phong thi co ack + timeout:
// Trong Socket.IO 4.8.3, emitWithAck() reject khi timeout nhung van gan err.responses = responses
// (broadcast-operator.js:235-243). Doc err.responses trong catch (hoac dung dang callback (err, responses) =&gt; ... tuong duong).
export async function broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400) {
  try {
    const responses = await io.to(room).timeout(timeoutMs).emitWithAck(EVT.EXAM_ALERT, payload);
    return { timedOut: false, errorMessage: null, responses };
  } catch (err) {
    return {
      timedOut: true,
      errorMessage: err.message,
      responses: Array.isArray(err.responses) ? err.responses : [],
    };
  }
}

// Gateway chinh cua LabFlow: 1 namespace mac dinh '/' cho moi tinh nang + 1 buc tuong cung '/admin'
export function createLabGateway(port) {
  const io = new Server(port, {
    cors: { origin: '*' },
  });

  // Side-state cua phong hoc nhom tam thoi (ephemeral room — khong co bang DB)
  const studyState = new Map(); // studyId -&gt; { hostSid, hostUserId, topic }
  const hostByRoom = new Map(); // "study:&lt;id&gt;" -&gt; hostSid
  let studySeq = 0;

  // Nhat ky vong doi room tu adapter (dung de kiem chung create-room / join-room / leave-room / delete-room)
  const lifecycleLog = [];
  const adapter = io.of('/').adapter;
  for (const ev of ['create-room', 'join-room', 'leave-room', 'delete-room']) {
    adapter.on(ev, (room, id) =&gt; {
      // Ghi lai rieng cac room tuy bien bat dau bang 'track:' de log on dinh, khong lan sid ngau nhien
      if (room.startsWith('track:')) {
        const label = id ? io.sockets.sockets.get(id)?.data?.label ?? 'unknown' : '';
        lifecycleLog.push(label ? &#96;&#36;{ev} &#36;{room} (&#36;{label})&#96; : &#96;&#36;{ev} &#36;{room}&#96;);
      }
    });
  }

  // Helper dong phong hoc nhom va don sach side-state
  async function closeStudyRoom(roomName, reason) {
    const studyId = roomName.slice('study:'.length);
    if (!hostByRoom.has(roomName) &amp;&amp; !studyState.has(studyId)) return;

    io.to(roomName).emit(EVT.STUDY_CLOSED, { studyId, reason });
    const members = await io.in(roomName).fetchSockets();
    for (const s of members) {
      s.leave(roomName);
    }
    hostByRoom.delete(roomName);
    studyState.delete(studyId);
  }

  // --- Namespace mac dinh '/' (xac thuc kieu sinh vien / tro giang) ---
  io.use((socket, next) =&gt; {
    const { userId, role = 'student', label } = socket.handshake.auth || {};
    if (!userId) {
      return next(new Error('student unauthorized'));
    }
    socket.data.userId = Number(userId);
    socket.data.role = role;
    socket.data.label = label || &#96;u&#36;{userId}&#96;;
    return next();
  });

  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data;
    socket.join(roomKey.user(userId));
    if (role === 'ta') {
      socket.join(roomKey.role('ta'));
    }

    // Tham gia / roi phong lab
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_LEAVE, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.leave(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    // Tin nhan lab: KHONG bao gio dung .volatile
    socket.on(EVT.LAB_MESSAGE, ({ labId, text, seq }, ack) =&gt; {
      sendLabMessage(io, labId, { labId, fromUserId: userId, text, seq });
      if (typeof ack === 'function') ack({ ok: true, seq });
    });

    // Dang go: dung socket.to(room) de LOAI TRU chinh socket gui (tranh vong lap tab)
    // Hoac .except('user:' + userId) neu muon loai tru CA cac tab khac cua cung user
    socket.on(EVT.LAB_TYPING, ({ labId, excludeAllMyTabs = false }) =&gt; {
      const room = roomKey.lab(labId);
      if (excludeAllMyTabs) {
        io.to(room).except(roomKey.user(userId)).emit(EVT.LAB_TYPING, { labId, userId });
      } else {
        socket.to(room).emit(EVT.LAB_TYPING, { labId, userId });
      }
    });

    // Con tro bang ve: dung .volatile
    socket.on(EVT.BOARD_CURSOR, ({ labId, x, y }) =&gt; {
      sendBoardCursor(socket, labId, { userId, x, y });
    });

    // Phong hoc nhom tam thoi (ephemeral room)
    socket.on(EVT.STUDY_CREATE, ({ topic }, ack) =&gt; {
      studySeq += 1;
      const studyId = &#96;s&#36;{studySeq}&#96;;
      const room = roomKey.study(studyId);
      socket.join(room);
      hostByRoom.set(room, socket.id);
      studyState.set(studyId, { hostSid: socket.id, hostUserId: userId, topic });
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_JOIN, ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (!studyState.has(studyId)) {
        if (typeof ack === 'function') ack({ ok: false, error: 'study_not_found' });
        return;
      }
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_CLOSE, async ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (hostByRoom.get(room) !== socket.id) {
        if (typeof ack === 'function') ack({ ok: false, error: 'not_host' });
        return;
      }
      await closeStudyRoom(room, 'host-closed');
      if (typeof ack === 'function') ack({ ok: true });
    });

    // Theo doi thiet bi IoT: dem SO PHONG device: HIEN CO TREN SOCKET (sua loi e9ed78dc6)
    socket.on(EVT.DEVICE_SUBSCRIBE, ({ deviceIds }, ack) =&gt; {
      const ids = Array.isArray(deviceIds) ? deviceIds : [];
      let currentCount = 0;
      for (const r of socket.rooms) {
        if (r.startsWith('device:')) currentCount += 1;
      }

      const added = [];
      const rejected = [];
      for (const id of ids) {
        const room = roomKey.device(id);
        if (socket.rooms.has(room)) continue;
        if (currentCount &gt;= MAX_DEVICE_ROOMS) {
          rejected.push(id);
          continue;
        }
        socket.join(room);
        currentCount += 1;
        added.push(id);
      }

      if (typeof ack === 'function') {
        ack({
          ok: rejected.length === 0,
          added,
          rejected,
          totalDeviceRooms: currentCount,
          limit: MAX_DEVICE_ROOMS,
        });
      }
    });

    // Don sach side-state khi host ngat ket noi dot ngot
    socket.on('disconnect', async () =&gt; {
      const hosted = [...hostByRoom.entries()]
        .filter(([, sid]) =&gt; sid === socket.id)
        .map(([room]) =&gt; room);

      for (const room of hosted) {
        await closeStudyRoom(room, 'host-left');
      }
    });
  });

  // --- Namespace '/admin' — BUC TUONG CUNG duy nhat duoc bien minh (co che auth khac: adminKey) ---
  const adminNs = io.of('/admin');
  adminNs.use((socket, next) =&gt; {
    const key = socket.handshake.auth?.adminKey;
    if (key !== ADMIN_KEY) {
      return next(new Error('admin unauthorized'));
    }
    socket.data.isAdmin = true;
    return next();
  });

  adminNs.on('connection', (socket) =&gt; {
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, nsp: '/admin', room });
    });
  });

  return {
    io,
    adminNs,
    studyState,
    hostByRoom,
    lifecycleLog,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}

// Server dynamic namespace cho cac co so doi tac (/campus-&lt;id&gt;)
// Bat cleanupEmptyChildNamespaces: true (Socket.IO 4.6+) de tranh memory leak khi tenant roi het
export function createCampusServer(port, { cleanup = true } = {}) {
  const io = new Server(port, {
    cleanupEmptyChildNamespaces: cleanup,
    cors: { origin: '*' },
  });

  const campusParent = io.of(/^&#92;/campus-&#92;d+$/);
  campusParent.on('connection', (socket) =&gt; {
    socket.emit('campus:welcome', { nsp: socket.nsp.name });
  });

  return {
    io,
    getNamespaceCount: () =&gt; io._nsps.size,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}</code></pre>
<p>Full real execution output of <code>node chay/io-lab-3/giai/kiem-thu.mjs all</code>:</p>
<div class="out">=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===
socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]
adapter.rooms.get('lab:42').size = 2 | fetchSockets('lab:42') = ["A1","B_TA"]
adapter custom rooms (da loc sid) = ["lab:42","lab:99","role:ta","user:10","user:11","user:7","user:9"]
io.to('lab:42').to('role:ta') [UNION]       -&gt; {"A1":1,"B_TA":1,"C_TA":1,"D":0}
sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; {"A1":0,"B_TA":1,"C_TA":0,"D":0}
sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=1 B_TA=1
KET QUA NHIEM VU 3: PASS

=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===
multiplexing '/' + '/admin': sameManager=true | sameEngineId=true | diffSocketId=true
auth '/admin' sai key      : connect_error "admin unauthorized"
namespace '/khong-ton-tai' : connect_error "Invalid namespace"
room 'lab:42' doc lap      : '/' size=1 | '/admin' size=1
emit '/' -&gt; root=1 admin=0 | emit '/admin' -&gt; root=1 admin=1
dynamic /campus-* (200 roi): cleanup=false -&gt; 1 -&gt; 201 ns | mac dinh createCampusServer -&gt; 1 -&gt; 1 ns
KET QUA NHIEM VU 4: PASS

=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===
adapter events (track:demo): create-room track:demo -&gt; join-room track:demo (S1) -&gt; join-room track:demo (S2) -&gt; leave-room track:demo (S1) -&gt; leave-room track:demo (S2) -&gt; delete-room track:demo
emit/leave race            : client nhan ["A:emit-roi-leave"]
host roi phong tam         : guestClosedReason=host-left | roomStillExists=false
sau 50 host vao roi roi    : adapter study:=0 | studyState=0 | hostByRoom=0
device:subscribe (4 + 4)   : luot1 added=4 | luot2 added=1 rejected=3 | tong tren socket=5/5
KET QUA NHIEM VU 5: PASS

=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===
  1 io.emit                            A1:1 A2:1 B:1 C:1
  2 io.to('lab:42')                    A1:1 A2:1 B:1 C:0
  3 io.to('lab:42').to('user:7')       A1:1 A2:1 B:1 C:0
  4 socket.emit (A1)                   A1:1 A2:0 B:0 C:0
  5 socket.to('lab:42') (A1)           A1:0 A2:1 B:1 C:0
  6 socket.broadcast.emit (A1)         A1:0 A2:1 B:1 C:1
  7 io.to('lab:42').except('user:7')   A1:0 A2:0 B:1 C:0
  8 io.to('lab:42').except(sid_A2)     A1:1 A2:0 B:1 C:0
lab:typing (socket.to)     -&gt; A1:0 A2:1 B:1 C:0
lab:typing (except user:7) -&gt; A1:0 A2:0 B:1 C:0
burst 200 tin: lab:message=200/200 (khong volatile) | board:cursor=1/200 (volatile, drop khi ban)
exam:alert timeout 350ms   : emitWithAck threw=true err.responses=["A1-ok","A2-ok"] | helper timedOut=true responses=["A1-ok","A2-ok"]
KET QUA NHIEM VU 6: PASS

=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===
EVT registry (16 ten): unique=16 | invalid=[] | reservedHit=[]
post:reacted + presence:update: log=["post:7=12","presence:9=online"] | errors=[]
emit EVT.LAB_CONNECT ("lab:connect") -&gt; OK
6 ten reserved NEM LOI        : connect, connect_error, disconnect, disconnecting, newListener, removeListener
5 ten thuong GUI DUOC         : error, ping, pong, reconnect, lab:connect
sau restart server cung cong  : socket.on('reconnect')=0 | socket.io.on('reconnect')=1
KET QUA NHIEM VU 7: PASS

=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want production-grade mastery? Try these three harder extensions (keep ports inside <code>19170–19199</code>):</p>
<ol>
<li><strong>Host-transfer instead of kicking everyone in <code>study:</code> rooms:</strong> When the host disconnects from a <code>study:&lt;id&gt;</code> room that still has guests, promote the earliest remaining guest to the new host (updating <code>hostByRoom</code> + <code>studyState</code> and emitting <code>study:host-changed</code>) instead of closing the room; only delete <code>studyState</code> when the <em>last</em> member leaves (hook <code>adapter.on('delete-room', ...)</code>!). <strong>Done when:</strong> Guest 1 becomes host when Host drops, and <code>studyState.size === 0</code> once Guest 1 also leaves.</li>
<li><strong>Typed event contract in TypeScript:</strong> Create a small <code>chay/io-lab-3/typed-check.ts</code> declaring <code>interface ClientToServerEvents</code> and <code>interface ServerToClientEvents</code> from <code>EVT</code>, instantiate <code>new Server&lt;ClientToServerEvents, ServerToClientEvents&gt;()</code>, and deliberately misspell <code>'lab:jion'</code> or pass a wrong payload field. <strong>Done when:</strong> TypeScript catches the typo at compile time instead of failing silently at runtime (just like <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">Lesson 3.5</a>).</li>
<li><strong>Measure <code>io.emit</code> vs <code>io.to(room)</code> fan-out cost:</strong> Connect 100 local clients on <code>127.0.0.1</code> where only 5 clients are in <code>lab:42</code>. Measure how many total event callbacks fire across clients for 50 messages via <code>io.emit</code> (5,000 deliveries!) versus <code>io.to('lab:42').emit</code> (250 deliveries — 20× less work, previewing the O(N²) presence trap in <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Chapter 4</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-2-ws-vs-socketio-rooms">Node.js 11.2</a>). <strong>Done when:</strong> Your script prints exact delivery counts (<code>5000</code> vs <code>250</code>) and cleanly closes all 100 sockets.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where you do this on the job:</strong> Every realtime backend feature at a product company or outsourcing team (FPT Software, e-commerce order tracking, live classrooms, collaborative dashboards, IoT telemetry) lives at Layer 3. Designing room keys, avoiding cross-tenant leaks, preventing memory leaks in temporary rooms, and enforcing an event-name contract are core backend PR review items — and the exact kind of bugs seniors ask you to debug during OJT and junior Node.js interviews.</p>
<ul>
<li><strong>Interview Q1: "What is the difference between a Socket.IO namespace and a room? When should you create a namespace?"</strong><br>
<em>Sample answer:</em> A namespace is a connection-level boundary with its own middleware, <code>socket.id</code>, and isolated room Map, multiplexed over one Engine.IO connection. A room is a lightweight string tag on sockets inside a namespace for per-event routing. Most apps only need the default <code>/</code> namespace with room prefixes (e.g., <code>user:</code>, <code>thread:</code>, <code>device:</code>); I only add a namespace for a hard architectural wall — such as a different authentication mechanism (<code>/admin</code>), strict multi-tenant isolation, or independent team ownership — and enable <code>cleanupEmptyChildNamespaces: true</code> if dynamic namespaces are ever used.</li>
<li><strong>Interview Q2: "Users report receiving the same chat message twice when viewing an active room, and seeing their own typing indicator. What causes both bugs and how do you fix them?"</strong><br>
<em>Sample answer:</em> Duplicate delivery usually happens when the server emits twice to overlapping rooms (e.g., <code>io.to('lab:42').emit(...)</code> and then <code>io.to('user:7').emit(...)</code>); combining them into a single array emit <code>io.to(['lab:42', 'user:7']).emit(...)</code> lets Socket.IO deduplicate recipients automatically. Seeing your own typing indicator happens when using <code>io.to(room).emit</code> instead of <code>socket.to(room).emit</code> (which excludes the sending socket) — or <code>io.to(room).except('user:' + userId)</code> if you also want to suppress it on the sender's other open tabs.</li>
<li><strong>Interview Q3: "In Socket.IO, rooms auto-delete when the last socket leaves — so why can ephemeral rooms still cause a memory leak in production?"</strong><br>
<em>Sample answer:</em> Socket.IO's adapter only deletes its own internal <code>Set</code> in <code>adapter.rooms</code>; it never touches application-level Maps (like <code>hostByRoom</code> or <code>studyState</code>). Also, by the time <code>disconnect</code> fires, <code>socket.rooms</code> is already empty — so you must index rooms by host <code>socket.id</code> (or hook <code>disconnecting</code> / <code>adapter.on('delete-room', ...)</code>) to evict guests and delete your custom Map entries, otherwise every abandoned room leaks memory indefinitely.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Room</span><span class="v">A server-side string tag attached to sockets for targeted event routing (never transmitted as a wire frame by itself).</span></div>
<div class="kv"><span class="k">Auto-sid room</span><span class="v">The private room named after <code>socket.id</code> that every socket joins automatically, guaranteeing <code>socket.rooms.size &gt;= 1</code>.</span></div>
<div class="kv"><span class="k">Union vs Intersection</span><span class="v"><code>io.to(A).to(B)</code> / <code>io.to([A, B])</code> targets A OR B (deduped); A AND B must be filtered manually via <code>fetchSockets()</code>.</span></div>
<div class="kv"><span class="k">Namespace</span><span class="v">Connection-level isolation with separate middleware, <code>socket.id</code>, and room Maps over one shared Engine.IO connection.</span></div>
<div class="kv"><span class="k">cleanupEmptyChildNamespaces</span><span class="v">Server option (Socket.IO 4.6+) that removes dynamic child namespaces once their last socket leaves to prevent memory leaks.</span></div>
<div class="kv"><span class="k">Ephemeral room side-state</span><span class="v">In-memory Maps keyed by temporary room ID that the Socket.IO adapter never cleans up automatically.</span></div>
<div class="kv"><span class="k">volatile</span><span class="v">Emit flag that drops packets whenever the transport is busy writing — use for cursors/ticks, never for chat.</span></div>
<div class="kv"><span class="k">Reserved event names</span><span class="v">The 6 names (<code>connect</code>, <code>connect_error</code>, <code>disconnect</code>, <code>disconnecting</code>, <code>newListener</code>, <code>removeListener</code>) that throw on emit in 4.8.3.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Rooms are string routing tags (<code>user:</code>, <code>lab:</code>, <code>study:</code>, <code>device:</code>); every socket always belongs to its own <code>socket.id</code> room, <code>.to(A).to(B)</code> is always a deduplicated union, and intersections require <code>fetchSockets()</code> filtering.</li>
<li>Keep regular features on the default <code>/</code> namespace; only create a namespace like <code>/admin</code> for a hard auth or tenant wall, and always turn on <code>cleanupEmptyChildNamespaces: true</code> for dynamic namespaces.</li>
<li>Socket.IO deletes empty rooms from <code>adapter.rooms</code> (emitting <code>delete-room</code>), but YOU must clean up custom side-state on <code>disconnect</code> (looking up rooms via <code>hostByRoom</code> since <code>socket.rooms</code> is already empty) and enforce per-socket room quotas (<code>socket.rooms</code>) against subscribe floods.</li>
<li>Match the broadcast modifier to the intent: <code>socket.to</code> excludes the sender socket, <code>.except('user:&lt;id&gt;')</code> excludes all tabs of a user, <code>.volatile</code> is strictly for droppable high-frequency data, and both <code>emitWithAck()</code> (via <code>err.responses</code>) and the callback form <code>(err, responses)</code> preserve partial acks on timeout.</li>
<li>Keep all event names in a frozen <code>&lt;feature&gt;:&lt;verb&gt;</code> registry, never emit the 6 reserved names, and listen for real reconnects on <code>socket.io.on('reconnect')</code>. Next up: <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Chapter 4 (Presence &amp; the O(N²) trap)</a> and <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chapter 5 (Redis adapter)</a> (also see <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a> and <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Chapter 9 Device gateway</a>).</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Reference guide for rooms, namespaces, adapter lifecycle events, and emit cheatsheet in Socket.IO v4.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Exact signatures for cleanupEmptyChildNamespaces, fetchSockets(), except(), volatile, and timeout() acks.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">How Manager multiplexing works across namespaces and why reconnect events live on socket.io instead of socket.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab thực hành · Room và namespace: routing ở tầng 3</span>
<h2>Làm chủ định tuyến Room, ranh giới Namespace, dọn phòng tạm và ngữ nghĩa Broadcast cho LabFlow Live Desk</h2>
<p class="lead">Bước sang Sprint 3 của LabFlow Live Desk, nhóm bạn tung ra thông báo riêng cho trợ giảng, phòng học nhóm tạm, luồng cảm biến IoT, con trỏ bảng vẽ trực tiếp và màn hình kiểm tra cho quản trị viên. Vừa đẩy lên staging được vài phút, 5 sự cố tầng 3 nổ đồng loạt: tin mật cho trợ giảng rò sang sinh viên thường, sinh viên nhận cùng một tin nhắn hai lần, namespace động rò rỉ trong RAM, phòng học tạm bị đóng bỏ lại rác bộ nhớ, chỉ báo đang gõ dội ngược vào chính tab gửi, chat rớt 199 trên 200 tin khi gửi dồn, khối <code>catch</code> lỗi làm mất các ack cảnh báo đã về và hai tính năng làm sập nhau vì cùng nghe sự kiện <code>update</code>. Trong bài lab này, bạn tự tay viết script đo thật room, rồi chẩn đoán và vá trọn bộ 5 sự cố bằng Node.js + Socket.IO 4.8.3.</p>

<h3>🎬 Bối cảnh</h3>
<p>Ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> bạn đã gia cố vòng đời kết nối, và ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a> bạn đã xử lý tầng transport, nhịp tim, sticky session và giới hạn nhị phân cho <strong>LabFlow Live Desk</strong>. Sang Sprint 3, team bổ sung tầng định tuyến (routing ở tầng 3) cho cùng server Socket.IO 4.8.3 — nhưng bản dựng vội của đồng đội làm bùng ra năm nhóm sự cố thật:</p>
<ul>
<li><strong>Sự cố 1 (Nhầm phép hợp thành phép giao, phát lặp hai lượt và quên room tự động mang <code>socket.id</code>):</strong> Thông báo riêng chỉ dành cho trợ giảng (<code>role:ta</code>) đang ngồi trong <code>lab:42</code> lại viết <code>io.to('lab:42').to('role:ta')</code> — tưởng là phép giao nhưng thực chất là <strong>union</strong> (phép hợp), làm lộ tin mật sang mọi sinh viên thường ở <code>lab:42</code> lẫn trợ giảng ở phòng lab khác. Hàm gửi tin kèm bản sao bắn 2 lượt <code>emit</code> rời nhau (<code>lab:42</code> rồi <code>user:7</code>), khiến sinh viên đang mở <code>lab:42</code> nhận cùng một tin nhắn <strong>hai lần</strong>. Đồng thời, <code>getCustomRooms()</code> và <code>getCustomAdapterRooms()</code> quên lọc bỏ room tự động mang chính <code>socket.id</code>.</li>
<li><strong>Sự cố 2 (Hở cửa <code>/admin</code> và rò rỉ dynamic namespace):</strong> Bảng điều khiển quản trị dùng cơ chế xác thực riêng (<code>adminKey</code> thay vì tài khoản sinh viên) — đây là trường hợp hiếm hoi thật sự cần một <strong>namespace</strong> (không gian tên tách biệt ở cấp kết nối) <code>/admin</code> làm bức tường cứng — nhưng mã khởi đầu lại quên gắn middleware kiểm <code>adminKey</code> khiến sinh viên nào cũng vào được! Chưa hết, cổng thử nghiệm cho các cơ sở đối tác dùng <strong>dynamic namespace</strong> (namespace tạo động <code>/^&#92;/campus-&#92;d+$/</code>) mà tắt <code>cleanupEmptyChildNamespaces</code>: sau 200 cơ sở nối vào rồi thoát hết, vẫn còn 201 namespace nằm chết trong RAM.</li>
<li><strong>Sự cố 3 (Rò rỉ trạng thái phụ của phòng tạm và vượt trần theo dõi thiết bị):</strong> Khi chủ phòng thoát đột ngột khỏi <strong>ephemeral room</strong> (phòng tạm chỉ sống trong RAM) <code>study:&lt;id&gt;</code>, adapter của Socket.IO tự xoá room khỏi <code>adapter.rooms</code> nhưng <strong>side-state</strong> (trạng thái phụ ngoài adapter là hai Map <code>studyState</code> và <code>hostByRoom</code>) không bao giờ được dọn, khách trong phòng cũng không nhận <code>study:closed</code> và không bị rời phòng — để lại 51 mục rác sau khi host rời đi! Còn <code>device:subscribe</code> lại đếm trần 5 thiết bị theo <em>từng lượt gọi</em> thay vì theo <em>mỗi socket</em>, để kẻ xấu gọi lặp 2 lần × 4 thiết bị là chui lọt 8/5 phòng (hoặc 100.000 phòng gây tràn RAM).</li>
<li><strong>Sự cố 4 (Vòng lặp tab, dùng nhầm <code>volatile</code> cho chat và mất ack cục bộ khi timeout):</strong> <code>lab:typing</code> dùng <code>io.to(room)</code> thay vì loại trừ socket/tab người gửi khiến người gõ tự thấy <strong>tab loop</strong> (vòng lặp dội ngược về chính tab gửi). <code>sendLabMessage()</code> lỡ gắn <code>.volatile</code> (phát không xếp hàng — chậm thì bỏ) nên khi bắn dồn 200 tin chat thì rớt tới 199 tin, trong khi <code>sendBoardCursor()</code> lại quên bật <code>.volatile</code> khiến 200 khung con trỏ cũ xếp hàng tắc nghẽn. Và ở <code>broadcastExamAlertWithPartialAck()</code>, khi 1 trong 3 tab im lặng gây timeout, <code>emitWithAck()</code> của Socket.IO 4.8.3 vẫn gán các câu trả lời đã về vào <code>err.responses</code> (<code>broadcast-operator.js:235-243</code>) trước khi reject — nhưng khối <code>catch</code> trong mã khởi đầu lại gán cứng <code>responses: []</code> nên làm mất sạch 2 câu trả lời đã tới.</li>
<li><strong>Sự cố 5 (Đụng tên sự kiện chung chung, lạc quy ước camelCase và sập vì tên dành riêng):</strong> Cả tính năng phản ứng bài đăng lẫn cập nhật trạng thái online đều nghe chung sự kiện <code>'update'</code>, ném <code>TypeError</code> ngay khi payload của bên kia tới. <code>LAB_JOIN</code> đặt kiểu camelCase <code>'labJoin'</code> (làm lệnh <code>grep "lab:"</code> bỏ sót), còn <code>LAB_CONNECT</code> đặt trùng <strong>reserved event name</strong> (tên sự kiện dành riêng) <code>'connect'</code> khiến server ném lỗi <code>"connect" is a reserved event name</code> ngay khi phát.</li>
</ul>
<div class="note-ct">Mọi lỗi trong bài lab này đều bám sát mã chạy thật của <strong>cuongthai.com</strong> (8 tệp gateway, 3.935 dòng không tính test): dùng đúng <strong>0 namespace</strong> (mọi tính năng dùng chung xác thực JWT và tách gọn bằng tiền tố room <code>user:</code>, <code>thread:</code>, <code>post:</code>, <code>listen:</code>, <code>maker:device:</code> cùng 29 tên emit / 57 tên listen có tiền tố, 0 đụng độ Socket.IO); commit thật <code>8a87e3298</code> ngày 14/10/2026 vá lỗi gửi lặp tin bằng cách gộp hai lượt emit thành một <code>io?.to(rooms).emit(...)</code>; commit thật <code>e9ed78dc6</code> ngày 01/11/2026 vá trần 500 phòng <code>post:</code> bị đếm theo lượt gọi thay vì theo mỗi socket; và cơ chế dọn tay Map <code>rooms.delete()</code> trong <code>listen-together.ts</code> khi <code>disconnect</code>.</div>
<p><strong>Liên tưởng đời thường để nắm bản chất ngay:</strong> Hãy coi <strong>room</strong> (phòng) giống như <em>chiếc thẻ màu gắn lên áo</em> khách trong cùng một hội trường — một khách có thể đeo cùng lúc 5 thẻ và lúc nào trên áo cũng có sẵn một chiếc thẻ ẩn ghi mã số cá nhân (<code>socket.id</code>). <strong>Namespace</strong> giống như <em>một tầng riêng có quầy bảo vệ riêng</em> (<code>/admin</code> có middleware riêng), dù khách vẫn đi chung một giếng thang máy (<strong>multiplexing</strong> — ghép kênh trên đúng một kết nối WebSocket của Engine.IO). <strong>Side-state của phòng tạm</strong> giống như phòng họp có cảm biến tự tắt đèn khi người cuối rời đi (adapter tự xoá room), nhưng tờ giấy ghi chú (<code>studyState</code>) bạn dán ngoài hành lang sẽ không bao giờ tự rớt xuống nếu bạn không tự gỡ. Với <strong>các kiểu broadcast</strong> (phát rộng): <code>io.emit</code> là loa phát thanh toàn trường; <code>io.to(room)</code> là loa của một phòng học; <code>socket.to(room)</code> là nói chuyện trong phòng mà không dội lại vào tai chính mình; <code>except</code> là phát cho cả lớp trừ những bạn đang đeo tai nghe chống ồn; còn <code>volatile</code> giống bảng điểm điện tử trực tiếp — mạng bận thì bỏ qua khung cũ để hiện khung mới nhất (rất hợp cho tọa độ con trỏ, nhưng là thảm hoạ nếu dùng để gửi tin nhắn chat). Cuối cùng, quy ước tên <code>&lt;feature&gt;:&lt;verb&gt;</code> giống mã phòng ban trên phong bì để thư của bộ phận Bài đăng không bao giờ bị bóc nhầm ở bộ phận Trạng thái online.</p>
<p><strong>Các bài Chương 3 được luyện:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1 Room</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-2-namespace">3.2 Namespace</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-3-room-lifecycle">3.3 Vòng đời room &amp; dọn dẹp</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">3.4 Ngữ nghĩa broadcast</a> · <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">3.5 Quy ước tên event</a>. <strong>Thời lượng dự kiến:</strong> 85–105 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 5 sự cố</span><span class="lz-d">Chạy bộ chẩn đoán trên mã khởi đầu, tự điền bảng nguyên nhân gốc và trả lời câu hỏi chẩn đoán.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Tự đo thật room</span><span class="lz-d">Tự viết script 2 client join <code>lab:7</code>, dự đoán trước rồi đo <code>socket.rooms</code>, <code>adapter.rooms</code> và <code>fetchSockets()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Room, hợp/giao &amp; chống lặp</span><span class="lz-d">Lọc bỏ room mang <code>socket.id</code>, tính phép giao TA ∩ Lab bằng <code>fetchSockets()</code> và gộp thành 1 lượt emit.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Namespace &amp; diệt leak</span><span class="lz-d">Dựng middleware bảo vệ <code>/admin</code>, chứng minh ghép kênh và vá rò rỉ 200 dynamic namespace.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vòng đời &amp; trần device</span><span class="lz-d">Bắt đủ 4 event adapter, dọn <code>studyState</code> khi host rời và siết trần 5 phòng <code>device:</code> theo socket.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Broadcast, volatile, ack</span><span class="lz-d">Kiểm 8 biến thể emit, vá tab loop, gỡ <code>volatile</code> khỏi chat sang con trỏ và giữ ack cục bộ khi timeout.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 7</span><span class="lz-t">Tên event &amp; nghiệm thu</span><span class="lz-d">Chuẩn hoá <code>EVT</code> theo <code>&lt;feature&gt;:&lt;verb&gt;</code>, đo 6 tên reserved + Manager reconnect và xanh 5/5 bài kiểm.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hợp đồng tên event (<code>events.mjs</code>)</span><span class="lz-v">Bảng <code>EVT</code> khoá cứng bằng <code>Object.freeze</code> theo chuẩn <code>&lt;feature&gt;:&lt;verb&gt;</code>, tránh tuyệt đối 6 tên dành riêng.</span></div>
<div class="lz-layer"><span class="lz-k">Tường cứng Namespace (<code>/</code> · <code>/admin</code> · <code>/campus-*</code>)</span><span class="lz-v">Đi chung 1 đường ống Engine.IO nhưng tách hẳn middleware, <code>socket.id</code> và Map phòng; tự dọn namespace con rỗng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng Room &amp; Adapter (<code>gateway.mjs</code>)</span><span class="lz-v">4 pattern khoá phòng (<code>user:</code>, <code>lab:</code>, <code>study:</code>, <code>device:</code>), hook vòng đời adapter, dọn tay side-state và trần theo socket.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ biến thể Broadcast</span><span class="lz-v"><code>io.emit</code>, <code>io.to</code> (hợp), <code>socket.to</code> (loại người gửi), <code>except</code>, <code>volatile</code> (chỉ cho con trỏ) và ack cục bộ qua <code>err.responses</code> hoặc callback <code>timeout</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi hoàn thành bài lab này, bạn tự tay làm được:</p>
<ul>
<li>Tự viết được một script Node.js + <code>socket.io-client</code> để đo trực tiếp <code>socket.rooms</code>, <code>adapter.rooms</code> và <code>fetchSockets()</code> qua các mốc kết nối, vào phòng và ngắt kết nối.</li>
<li>Thiết kế đủ bốn pattern khoá room ngoài thực tế (<code>user:</code>, <code>lab:</code>, <code>study:</code>, <code>device:</code>), lọc sạch room tự động mang <code>socket.id</code>, tính đúng phép giao bằng <code>fetchSockets()</code> thay vì dùng nhầm phép hợp <code>.to(A).to(B)</code> và triệt tiêu lỗi gửi lặp bằng một lượt emit mảng room.</li>
<li>Quyết định được khi nào thật sự cần namespace (bức tường cứng xác thực như <code>/admin</code>) so với khi nào chỉ cần tiền tố room trên <code>/</code>, tự chứng minh ghép kênh (chung <code>Manager</code> / <code>engine.id</code>, khác <code>socket.id</code> và Map phòng) và chặn rò rỉ bộ nhớ dynamic namespace bằng <code>cleanupEmptyChildNamespaces: true</code>.</li>
<li>Bắt đúng bốn sự kiện vòng đời của adapter (<code>create-room</code>, <code>join-room</code>, <code>leave-room</code>, <code>delete-room</code>), tự viết logic dọn sạch side-state phòng tạm khi chủ phòng rớt mạng (biết rõ <code>socket.rooms</code> đã rỗng ở <code>disconnect</code>) và siết trần số room theo từng socket để chống tấn công tràn RAM.</li>
<li>Dự đoán chính xác ai nhận tin với cả tám biến thể broadcast, triệt vòng lặp tab bằng <code>socket.to</code> và <code>.except('user:&lt;id&gt;')</code>, tự đo để thấy vì sao không bao giờ gắn <code>volatile</code> lên tin nhắn chat và giữ được câu trả lời cục bộ khi broadcast ack gặp timeout bằng <code>err.responses</code> với <code>emitWithAck()</code> hoặc dạng callback <code>(err, responses)</code>.</li>
<li>Chuẩn hoá bảng tên event <code>&lt;feature&gt;:&lt;verb&gt;</code>, kiểm chứng đúng sáu tên reserved bị ném lỗi khi emit trên Socket.IO 4.8.3 và gắn listener nối lại đúng chỗ ở <code>socket.io.on('reconnect')</code> (Manager) thay vì <code>socket.on('reconnect')</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1 tái hiện đủ cả 5 nhóm sự cố trên mã khởi đầu <code>chay/io-lab-3/khoi-dau/</code> chưa sửa, bạn tự điền bảng nguyên nhân gốc và trả lời xong các câu hỏi chẩn đoán trước khi mở đáp án.</li>
<li>Nhiệm vụ 2 tự viết và chạy <code>chay/io-lab-3/khoi-dau/do-room.mjs</code> trên cổng <code>19169</code> (2 client join <code>lab:7</code>), đối chiếu đủ 4 mốc dự đoán trên <code>socket.rooms</code>, <code>adapter.rooms</code> và <code>fetchSockets()</code>, thoát mã <code>0</code>.</li>
<li>Chạy <code>node chay/io-lab-3/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code> và thoát với mã <code>0</code> (thường chạy xong trong vài giây).</li>
<li>Mọi server chạy gọn trong dải cổng <code>19161–19169</code> (thuộc dải <code>19150–19199</code>) và tự đóng sạch, không còn tiến trình chạy nền sau khi thoát.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy học:</strong> Node.js 22+ trên macOS, Linux hoặc Windows. Không cần Docker, không cần mở trình duyệt — mọi thứ chạy thuần Node trên <code>127.0.0.1</code> qua các cổng <code>19161–19169</code>. Toàn bộ output mong đợi bên dưới đều được đo thật trên máy soạn (macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3). Mọi số đếm và kết quả PASS/FAIL đều ổn định giữa các máy, trừ đúng số khung nhận được ở phép bắn dồn 200 khung con trỏ <code>volatile</code> (máy soạn đo được <code>1/200</code> — máy bạn có thể khác tuỳ bộ đệm TCP của hệ điều hành; tiêu chí đạt kiểm <code>&lt; 200</code> chứ không khoá cứng vào số <code>1</code>).</p>
<p><strong>Bước 1 — Dựng thư mục làm việc:</strong> Chạy bộ lệnh dưới đây, rồi chạy tiếp khối 📦 ngay sau đó — khối này ghi ba tệp khởi đầu vào <code>chay/io-lab-3/khoi-dau/</code>; bạn chỉ sửa <code>events.mjs</code> và <code>gateway.mjs</code>, tạo mới <code>do-room.mjs</code> ở Nhiệm vụ 2, và tuyệt đối không sửa <code>kiem-thu.mjs</code>:</p>
<pre><code class="language-bash">node -v
mkdir -p lab-io-3/chay/io-lab-3/khoi-dau
cd lab-io-3
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3

# Cay thu muc khoi dau (chay moi lenh tu thu muc goc du an):
# lab-io-3/
# ├── package.json
# ├── node_modules/
# └── chay/io-lab-3/khoi-dau/
#     ├── kiem-thu.mjs   (bo kiem thu chi doc — KHONG sua)
#     ├── do-room.mjs    (BAN TU TAO o Nhiem vu 2 — script 2 client do room)
#     ├── events.mjs     (bang ten event hong co TODO — BAN SUA TEP NAY)
#     └── gateway.mjs    (gateway Sprint 3 hong co TODO — BAN SUA TEP NAY)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-io-3/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-3 (3 tệp khởi đầu)
# Chạy bên trong thư mục lab-io-3/ vừa tạo ở trên
mkdir -p chay/io-lab-3/khoi-dau

cat &gt; chay/io-lab-3/khoi-dau/events.mjs &lt;&lt;'EOF'
// Bang hang so ten event cua LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CO LOI)
// TODO (Nhiem vu 7): Chuan hoa bang EVT theo quy uoc &lt;feature&gt;:&lt;verb&gt;, khong trung ten va khong cham ten reserved

export const EVT = Object.freeze({
  // BUG: camelCase 'labJoin' pha vo quy uoc &lt;feature&gt;:&lt;verb&gt; (grep 'lab:' se bo sot)
  LAB_JOIN: 'labJoin',
  LAB_LEAVE: 'lab:leave',
  LAB_MESSAGE: 'lab:message',
  LAB_TYPING: 'lab:typing',
  LAB_TA_NOTICE: 'lab:ta-notice',

  // BUG: hai tinh nang doc lap dung chung ten chung chung 'update' -&gt; TypeError khi payload lan nhau!
  POST_REACTED: 'update',
  PRESENCE_UPDATE: 'update',

  // Phong hoc nhom tam thoi
  STUDY_CREATE: 'study:create',
  STUDY_JOIN: 'study:join',
  STUDY_CLOSE: 'study:close',
  STUDY_CLOSED: 'study:closed',

  // Thiet bi IoT
  DEVICE_SUBSCRIBE: 'device:subscribe',
  DEVICE_DATA: 'device:data',

  // Con tro bang ve
  BOARD_CURSOR: 'board:cursor',

  // Canh bao phong thi
  EXAM_ALERT: 'exam:alert',

  // BUG: 'connect' la ten reserved trong Socket.IO 4.8.3 -&gt; emit se nem loi ngay!
  LAB_CONNECT: 'connect',
});

// Quy uoc hop le: &lt;feature&gt;:&lt;verb&gt; (chi chu thuong, so, gach ngang; it nhat 2 phan ngan boi ':')
const EVENT_CONVENTION_RE = /^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)+&#36;/;

// Dung 6 ten danh rieng bi nem loi khi emit trong Socket.IO 4.8.3
export const RESERVED_EVENTS = Object.freeze([
  'connect',
  'connect_error',
  'disconnect',
  'disconnecting',
  'newListener',
  'removeListener',
]);

export function validateEventRegistry(registry = EVT) {
  const names = Object.values(registry);
  const unique = new Set(names);
  const invalid = names.filter((n) =&gt; !EVENT_CONVENTION_RE.test(n));
  const reservedHit = names.filter((n) =&gt; RESERVED_EVENTS.includes(n));
  return {
    total: names.length,
    uniqueCount: unique.size,
    hasDuplicate: unique.size !== names.length,
    invalid,
    reservedHit,
    ok: unique.size === names.length &amp;&amp; invalid.length === 0 &amp;&amp; reservedHit.length === 0,
  };
}
EOF

cat &gt; chay/io-lab-3/khoi-dau/gateway.mjs &lt;&lt;'EOF'
// Gateway LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CHUA 5 NHOM SU CO)
// Hoc vien sua cac khoi TODO trong tep nay va tep events.mjs

import { Server } from 'socket.io';
import { EVT } from './events.mjs';

export const ADMIN_KEY = 'labflow-admin-key-2026';
export const MAX_DEVICE_ROOMS = 5;

export const roomKey = Object.freeze({
  user: (userId) =&gt; &#96;user:&#36;{userId}&#96;,
  lab: (labId) =&gt; &#96;lab:&#36;{labId}&#96;,
  study: (studyId) =&gt; &#96;study:&#36;{studyId}&#96;,
  device: (deviceId) =&gt; &#96;device:&#36;{deviceId}&#96;,
  role: (role) =&gt; &#96;role:&#36;{role}&#96;,
});

// TODO (Nhiem vu 3): Tra ve danh sach room tuy bien cua socket (da sap xep), loai bo room tu dong mang socket.id
export function getCustomRooms(socket) {
  return [...socket.rooms].sort();
}

// TODO (Nhiem vu 3): Tra ve danh sach ten room tuy bien trong adapter (da sap xep), bo qua cac room mang socket.id
export function getCustomAdapterRooms(io) {
  return [...io.sockets.adapter.rooms.keys()].sort();
}

// TODO (Nhiem vu 3): Gui tin nhan toi ca room lab va room user trong DUNG MOT luot phat de khong lap tin
export function sendLabMessageWithUserCopy(io, labId, userId, payload) {
  io.to(roomKey.lab(labId)).emit(EVT.LAB_MESSAGE, payload);
  io.to(roomKey.user(userId)).emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 3): Chi gui EVT.LAB_TA_NOTICE toi tro giang (role:ta) DANG O TRONG lab:&lt;labId&gt; (phep GIAO, khong phai phep HOP); tra ve so socket khop
export async function sendToTAsInLab(io, labId, payload) {
  io.to(roomKey.lab(labId)).to(roomKey.role('ta')).emit(EVT.LAB_TA_NOTICE, payload);
  return 0;
}

// TODO (Nhiem vu 6): Bao dam tin nhan chat khong bi vut goi khi transport dang ban ghi
export function sendLabMessage(io, labId, payload) {
  io.to(roomKey.lab(labId)).volatile.emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 6): Con tro bang ve tan so cao, gia tri thap -&gt; bo qua khung cu khi transport dang ban
export function sendBoardCursor(socket, labId, point) {
  socket.to(roomKey.lab(labId)).emit(EVT.BOARD_CURSOR, point);
}

// TODO (Nhiem vu 6): Khi 1 tab im lang gay timeout, giu lai mang phan hoi da toi thay vi tra []
export async function broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400) {
  try {
    const responses = await io.to(room).timeout(timeoutMs).emitWithAck(EVT.EXAM_ALERT, payload);
    return { timedOut: false, errorMessage: null, responses };
  } catch (err) {
    return { timedOut: true, errorMessage: err.message, responses: [] };
  }
}

export function createLabGateway(port) {
  const io = new Server(port, {
    cors: { origin: '*' },
  });

  const studyState = new Map();
  const hostByRoom = new Map();
  let studySeq = 0;

  // TODO (Nhiem vu 5): Gan listener 4 event vong doi adapter ('create-room', 'join-room', 'leave-room', 'delete-room')
  // Ghi vao lifecycleLog voi cac room bat dau bang 'track:' theo dang:
  //   - create-room / delete-room: &#96;&#36;{ev} &#36;{room}&#96;
  //   - join-room / leave-room   : &#96;&#36;{ev} &#36;{room} (&#36;{label})&#96;
  const lifecycleLog = [];

  io.use((socket, next) =&gt; {
    const { userId, role = 'student', label } = socket.handshake.auth || {};
    if (!userId) {
      return next(new Error('student unauthorized'));
    }
    socket.data.userId = Number(userId);
    socket.data.role = role;
    socket.data.label = label || &#96;u&#36;{userId}&#96;;
    return next();
  });

  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data;
    socket.join(roomKey.user(userId));
    if (role === 'ta') {
      socket.join(roomKey.role('ta'));
    }

    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_LEAVE, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.leave(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_MESSAGE, ({ labId, text, seq }, ack) =&gt; {
      sendLabMessage(io, labId, { labId, fromUserId: userId, text, seq });
      if (typeof ack === 'function') ack({ ok: true, seq });
    });

    // TODO (Nhiem vu 6): Sua vong lap tab; ho tro excludeAllMyTabs (false: loai 1 socket gui, true: loai moi tab cua user do)
    socket.on(EVT.LAB_TYPING, ({ labId }) =&gt; {
      io.to(roomKey.lab(labId)).emit(EVT.LAB_TYPING, { labId, userId });
    });

    socket.on(EVT.BOARD_CURSOR, ({ labId, x, y }) =&gt; {
      sendBoardCursor(socket, labId, { userId, x, y });
    });

    socket.on(EVT.STUDY_CREATE, ({ topic }, ack) =&gt; {
      studySeq += 1;
      const studyId = &#96;s&#36;{studySeq}&#96;;
      const room = roomKey.study(studyId);
      socket.join(room);
      hostByRoom.set(room, socket.id);
      studyState.set(studyId, { hostSid: socket.id, hostUserId: userId, topic });
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_JOIN, ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (!studyState.has(studyId)) {
        if (typeof ack === 'function') ack({ ok: false, error: 'study_not_found' });
        return;
      }
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    // TODO (Nhiem vu 5): Gioi han toi da MAX_DEVICE_ROOMS phong 'device:' tinh theo MOI SOCKET (khong tinh theo tung luot goi), bo qua trung lap
    socket.on(EVT.DEVICE_SUBSCRIBE, ({ deviceIds }, ack) =&gt; {
      const ids = Array.isArray(deviceIds) ? deviceIds : [];
      const added = [];
      const rejected = [];
      for (const id of ids) {
        if (added.length &gt;= MAX_DEVICE_ROOMS) {
          rejected.push(id);
          continue;
        }
        socket.join(roomKey.device(id));
        added.push(id);
      }
      if (typeof ack === 'function') {
        ack({
          ok: rejected.length === 0,
          added,
          rejected,
          totalDeviceRooms: added.length,
          limit: MAX_DEVICE_ROOMS,
        });
      }
    });

    // TODO (Nhiem vu 5): Khi host ngat ket noi, dong moi phong 'study:' do socket nay lam host:
    // bao EVT.STUDY_CLOSED ({ studyId, reason: 'host-left' }), ep thanh vien roi phong, va don hostByRoom + studyState
    socket.on('disconnect', () =&gt; {
      // BUG: bo trong -&gt; adapter tu xoa room nhung studyState &amp; hostByRoom ro ri vinh vien!
    });
  });

  // TODO (Nhiem vu 4): Bao ve namespace '/admin' bang middleware rieng kiem tra adminKey
  // (sai hoac thieu -&gt; next(new Error('admin unauthorized')))
  const adminNs = io.of('/admin');
  adminNs.on('connection', (socket) =&gt; {
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, nsp: '/admin', room });
    });
  });

  return {
    io,
    adminNs,
    studyState,
    hostByRoom,
    lifecycleLog,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}

// TODO (Nhiem vu 4): Mac dinh tu don dynamic namespace /campus-* khi socket cuoi roi di
export function createCampusServer(port, { cleanup = false } = {}) {
  const io = new Server(port, {
    cleanupEmptyChildNamespaces: cleanup,
    cors: { origin: '*' },
  });

  const campusParent = io.of(/^&#92;/campus-&#92;d+&#36;/);
  campusParent.on('connection', (socket) =&gt; {
    socket.emit('campus:welcome', { nsp: socket.nsp.name });
  });

  return {
    io,
    getNamespaceCount: () =&gt; io._nsps.size,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}
EOF

cat &gt; chay/io-lab-3/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// Bo kiem thu &amp; chan doan cho Lab chuong 3 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-3/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;
// Cong su dung: 19161-19168 (nam trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import {
  ADMIN_KEY,
  MAX_DEVICE_ROOMS,
  roomKey,
  getCustomRooms,
  getCustomAdapterRooms,
  sendLabMessageWithUserCopy,
  sendToTAsInLab,
  sendLabMessage,
  sendBoardCursor,
  broadcastExamAlertWithPartialAck,
  createLabGateway,
  createCampusServer,
} from './gateway.mjs';
import { EVT, RESERVED_EVENTS, validateEventRegistry } from './events.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: script qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function connectClient(url, auth = {}, extra = {}) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(url, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth,
      ...extra,
    });
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;connect timeout: &#36;{url}&#96;));
    }, 5000);
    c.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(c);
    });
    c.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      c.close();
      reject(err);
    });
  });
}

function emitAck(socket, event, payload) {
  return new Promise((resolve) =&gt; {
    if (payload === undefined) {
      socket.emit(event, (res) =&gt; resolve(res));
    } else {
      socket.emit(event, payload, (res) =&gt; resolve(res));
    }
  });
}

function closeClients(list) {
  for (const c of list) {
    try {
      c.removeAllListeners();
      c.close();
    } catch {}
  }
}

// ======================== NHIEM VU 3: Room patterns, Union vs Intersection, Dedup ========================
async function runTask3({ quiet = false } = {}) {
  const port = 19161;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 4 socket: A1 (student user 7, lab 42), B_TA (TA user 9, lab 42), C_TA (TA user 10, lab 99), D (student user 11, khong lab)
    const cA1 = await connectClient(url, { userId: 7, role: 'student', label: 'A1' });
    const cB = await connectClient(url, { userId: 9, role: 'ta', label: 'B_TA' });
    const cC = await connectClient(url, { userId: 10, role: 'ta', label: 'C_TA' });
    const cD = await connectClient(url, { userId: 11, role: 'student', label: 'D' });
    clients.push(cA1, cB, cC, cD);

    const joinRes = await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);
    await emitAck(cC, EVT.LAB_JOIN, 99);

    const sByLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sD = sByLabel('D');
    const dRawSize = sD.rooms.size;
    const dHasSelfSid = sD.rooms.has(sD.id);
    const dCustom = getCustomRooms(sD);
    const dCustomClean = !dCustom.includes(sD.id) &amp;&amp; dCustom.includes('user:11');

    // Do 1: Union io.to('lab:42').to('role:ta') vs Intersection sendToTAsInLab(io, 42)
    const unionCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const interCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const mapClients = [
      ['A1', cA1],
      ['B_TA', cB],
      ['C_TA', cC],
      ['D', cD],
    ];
    for (const [k, c] of mapClients) {
      c.on('probe:union', () =&gt; {
        unionCount[k] += 1;
      });
      c.on(EVT.LAB_TA_NOTICE, () =&gt; {
        interCount[k] += 1;
      });
    }

    gw.io.to(roomKey.lab(42)).to(roomKey.role('ta')).emit('probe:union', { msg: 'union' });
    await wait(120);

    await sendToTAsInLab(gw.io, 42, { msg: 'chi-ta-trong-lab-42' });
    await wait(120);

    // Do 2: Gui tin nhan lab:42 + ban sao user:7 -&gt; A1 (dang xem lab:42) chi duoc nhan DUNG 1 lan
    let a1CopyCount = 0;
    let bCopyCount = 0;
    cA1.on(EVT.LAB_MESSAGE, () =&gt; {
      a1CopyCount += 1;
    });
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      bCopyCount += 1;
    });
    sendLabMessageWithUserCopy(gw.io, 42, 7, { id: 101, text: 'hello' });
    await wait(120);

    // Do 3: adapter.rooms.get vs fetchSockets() va loc bo room sid
    const syncSize = gw.io.sockets.adapter.rooms.get(roomKey.lab(42))?.size ?? 0;
    const asyncSockets = await gw.io.in(roomKey.lab(42)).fetchSockets();
    const asyncLabels = asyncSockets.map((s) =&gt; s.data.label).sort();
    const customAdapter = getCustomAdapterRooms(gw.io);
    const adapterHasSid = customAdapter.some((name) =&gt; gw.io.sockets.sockets.has(name));

    if (!dHasSelfSid || !dCustomClean) issues.push('getCustomRooms() chua loc bo socket.id hoac thieu user:11');
    if (adapterHasSid) issues.push('getCustomAdapterRooms() chua loc bo room mang socket.id');
    if (unionCount.A1 !== 1 || unionCount.B_TA !== 1 || unionCount.C_TA !== 1 || unionCount.D !== 0) {
      issues.push(&#96;unionCount sai: &#36;{JSON.stringify(unionCount)}&#96;);
    }
    if (interCount.A1 !== 0 || interCount.B_TA !== 1 || interCount.C_TA !== 0 || interCount.D !== 0) {
      issues.push(&#96;sendToTAsInLab ro tin (nham union thanh intersection): &#36;{JSON.stringify(interCount)}&#96;);
    }
    if (a1CopyCount !== 1 || bCopyCount !== 1) {
      issues.push(&#96;sendLabMessageWithUserCopy gui lap tin: A1=&#36;{a1CopyCount}, B_TA=&#36;{bCopyCount} (phai la 1 va 1)&#96;);
    }
    if (!joinRes?.ok || syncSize !== 2 || asyncLabels.join(',') !== 'A1,B_TA') {
      issues.push(&#96;kiem tra room lab:42 sai: syncSize=&#36;{syncSize}, fetchSockets=&#36;{asyncLabels.join(',')}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===');
      console.log(&#96;socket D: raw rooms.size=&#36;{dRawSize} (co sid tu dong=&#36;{dHasSelfSid}) | customRooms=&#36;{JSON.stringify(dCustom)}&#96;);
      console.log(&#96;adapter.rooms.get('lab:42').size = &#36;{syncSize} | fetchSockets('lab:42') = &#36;{JSON.stringify(asyncLabels)}&#96;);
      console.log(&#96;adapter custom rooms (da loc sid) = &#36;{JSON.stringify(customAdapter)}&#96;);
      console.log(&#96;io.to('lab:42').to('role:ta') [UNION]       -&gt; &#36;{JSON.stringify(unionCount)}&#96;);
      console.log(&#96;sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; &#36;{JSON.stringify(interCount)}&#96;);
      console.log(&#96;sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=&#36;{a1CopyCount} B_TA=&#36;{bCopyCount}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 4: Namespace /admin &amp; Dynamic Namespace Cleanup ========================
async function runTask4({ quiet = false } = {}) {
  const portMain = 19162;
  const portLeak = 19163;
  const portClean = 19164;
  const gw = createLabGateway(portMain);
  const clients = [];
  const issues = [];

  try {
    const base = &#96;http://127.0.0.1:&#36;{portMain}&#96;;

    // 1) Dung chung 1 Manager (multiplexing) de chung minh 1 ket noi engine.io cho '/' va '/admin'
    const cRoot = clientIo(base, {
      transports: ['websocket'],
      reconnection: false,
      auth: { userId: 7, role: 'student', label: 'root' },
    });
    const cAdmin = clientIo(&#96;&#36;{base}/admin&#96;, {
      transports: ['websocket'],
      reconnection: false,
      auth: { adminKey: ADMIN_KEY },
    });
    clients.push(cRoot, cAdmin);

    await Promise.all([
      new Promise((res, rej) =&gt; {
        cRoot.once('connect', res);
        cRoot.once('connect_error', rej);
      }),
      new Promise((res, rej) =&gt; {
        cAdmin.once('connect', res);
        cAdmin.once('connect_error', rej);
      }),
    ]);

    const sameManager = cRoot.io === cAdmin.io;
    const sameEngineId = cRoot.io.engine.id === cAdmin.io.engine.id;
    const diffSocketId = cRoot.id !== cAdmin.id;

    // 2) Kiem tra buc tuong cung auth: client khong co adminKey vao '/admin' phai bi tu choi
    let badAdminErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cBad = await connectClient(&#96;&#36;{base}/admin&#96;, { userId: 7, role: 'student' });
      clients.push(cBad);
    } catch (e) {
      badAdminErr = e.message;
    }

    // 3) Kiem tra namespace khong khai bao '/khong-ton-tai'
    let invalidNsErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cInv = await connectClient(&#96;&#36;{base}/khong-ton-tai&#96;, { userId: 7 });
      clients.push(cInv);
    } catch (e) {
      invalidNsErr = e.message;
    }

    // 4) Ca 2 cung join 'lab:42' o namespace cua minh -&gt; emit KHONG vuot tuong
    await emitAck(cRoot, EVT.LAB_JOIN, 42);
    await emitAck(cAdmin, EVT.LAB_JOIN, 42);
    let rootHits = 0;
    let adminHits = 0;
    cRoot.on('audit:ping', () =&gt; {
      rootHits += 1;
    });
    cAdmin.on('audit:ping', () =&gt; {
      adminHits += 1;
    });

    gw.io.to('lab:42').emit('audit:ping', { from: '/' });
    await wait(100);
    const afterRootEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    gw.adminNs.to('lab:42').emit('audit:ping', { from: '/admin' });
    await wait(100);
    const afterAdminEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    const rootRoomSize = gw.io.sockets.adapter.rooms.get('lab:42')?.size ?? 0;
    const adminRoomSize = gw.adminNs.adapter.rooms.get('lab:42')?.size ?? 0;

    // 5) Dynamic namespace: 200 tenant vao roi roi het (tat cleanup vs mac dinh cua createCampusServer)
    async function runCampusChurn(port, opts) {
      const srv = createCampusServer(port, opts);
      try {
        const before = srv.getNamespaceCount();
        for (let batch = 0; batch &lt; 4; batch += 1) {
          const batchClients = [];
          for (let i = 1; i &lt;= 50; i += 1) {
            const id = batch * 50 + i;
            batchClients.push(
              connectClient(&#96;http://127.0.0.1:&#36;{port}/campus-&#36;{id}&#96;, {}, { forceNew: true })
            );
          }
          const connected = await Promise.all(batchClients);
          closeClients(connected);
          await wait(120);
        }
        await wait(150);
        const after = srv.getNamespaceCount();
        return { before, after };
      } finally {
        await srv.close();
      }
    }

    const leakRun = await runCampusChurn(portLeak, { cleanup: false });
    const cleanRun = await runCampusChurn(portClean);

    if (!sameManager || !sameEngineId || !diffSocketId) {
      issues.push(&#96;multiplexing sai: sameManager=&#36;{sameManager} sameEngineId=&#36;{sameEngineId} diffSocketId=&#36;{diffSocketId}&#96;);
    }
    if (badAdminErr !== 'admin unauthorized') {
      issues.push(&#96;/admin khong chan client thieu adminKey (nhan: "&#36;{badAdminErr}")&#96;);
    }
    if (invalidNsErr !== 'Invalid namespace') {
      issues.push(&#96;namespace la khong tra "Invalid namespace" (nhan: "&#36;{invalidNsErr}")&#96;);
    }
    if (afterRootEmit !== 'root=1 admin=0' || afterAdminEmit !== 'root=1 admin=1') {
      issues.push(&#96;emit vuot ranh gioi namespace: &#36;{afterRootEmit} -&gt; &#36;{afterAdminEmit}&#96;);
    }
    if (cleanRun.after !== 1) {
      issues.push(&#96;dynamic namespace van leak khi mac dinh createCampusServer(): con &#36;{cleanRun.after} namespace (phai la 1)&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===');
      console.log(&#96;multiplexing '/' + '/admin': sameManager=&#36;{sameManager} | sameEngineId=&#36;{sameEngineId} | diffSocketId=&#36;{diffSocketId}&#96;);
      console.log(&#96;auth '/admin' sai key      : connect_error "&#36;{badAdminErr}"&#96;);
      console.log(&#96;namespace '/khong-ton-tai' : connect_error "&#36;{invalidNsErr}"&#96;);
      console.log(&#96;room 'lab:42' doc lap      : '/' size=&#36;{rootRoomSize} | '/admin' size=&#36;{adminRoomSize}&#96;);
      console.log(&#96;emit '/' -&gt; &#36;{afterRootEmit} | emit '/admin' -&gt; &#36;{afterAdminEmit}&#96;);
      console.log(&#96;dynamic /campus-* (200 roi): cleanup=false -&gt; &#36;{leakRun.before} -&gt; &#36;{leakRun.after} ns | mac dinh createCampusServer -&gt; &#36;{cleanRun.before} -&gt; &#36;{cleanRun.after} ns&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 5: Room Lifecycle, Side-State Cleanup &amp; Per-Socket Device Cap ========================
async function runTask5({ quiet = false } = {}) {
  const port = 19165;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;

    // 1) Theo doi 4 event vong doi adapter tren room 'track:demo'
    const c1 = await connectClient(url, { userId: 21, label: 'S1' });
    const c2 = await connectClient(url, { userId: 22, label: 'S2' });
    clients.push(c1, c2);
    const s1 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S1');
    const s2 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S2');

    s1.join('track:demo');
    s2.join('track:demo');
    const midCount = gw.io.sockets.adapter.rooms.get('track:demo')?.size ?? 0;
    s1.leave('track:demo');
    s2.leave('track:demo');
    const endExists = gw.io.sockets.adapter.rooms.has('track:demo');

    // 2) Bay emit -&gt; leave (goi da vao I/O queue van den) vs leave -&gt; emit (khong den)
    const leaveRace = [];
    c1.on('race:msg', (m) =&gt; leaveRace.push(m));
    s1.join('race:A');
    gw.io.to('race:A').emit('race:msg', 'A:emit-roi-leave');
    s1.leave('race:A');
    s1.join('race:B');
    s1.leave('race:B');
    gw.io.to('race:B').emit('race:msg', 'B:leave-roi-emit');
    await wait(120);

    // 3) Phong hoc nhom tam thoi (ephemeral room): host tao, guest vao, host disconnect -&gt; guest nhan study:closed, bi leave
    const host = await connectClient(url, { userId: 30, label: 'Host' });
    const guest = await connectClient(url, { userId: 31, label: 'Guest' });
    clients.push(host, guest);

    let guestClosedReason = null;
    guest.on(EVT.STUDY_CLOSED, (p) =&gt; {
      guestClosedReason = p?.reason ?? 'missing';
    });

    const created = await emitAck(host, EVT.STUDY_CREATE, { topic: 'On thi SDN302' });
    await emitAck(guest, EVT.STUDY_JOIN, { studyId: created.studyId });
    host.close();
    await wait(150);

    const guestStillInStudy = gw.io.sockets.adapter.rooms.has(created.room);
    guest.close();
    await wait(80);

    // 4) Churn 50 host tao phong roi disconnect -&gt; adapter tu xoa het room study:, nhung side-state co ro ri khong?
    for (let i = 0; i &lt; 50; i += 1) {
      const h = await connectClient(url, { userId: 100 + i, label: &#96;H&#36;{i}&#96; });
      await emitAck(h, EVT.STUDY_CREATE, { topic: &#96;Session &#36;{i}&#96; });
      h.close();
    }
    await wait(200);
    const studyRoomsLeft = [...gw.io.sockets.adapter.rooms.keys()].filter((r) =&gt;
      r.startsWith('study:')
    ).length;

    // 5) Tran 5 phong device: tinh theo MOI SOCKET (sua loi e9ed78dc6)
    const sub1 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d1', 'd2', 'd3', 'd4'] });
    const sub2 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d5', 'd6', 'd7', 'd8'] });
    const actualDeviceCount = [...s1.rooms].filter((r) =&gt; r.startsWith('device:')).length;

    const expectedLifecycle = [
      'create-room track:demo',
      'join-room track:demo (S1)',
      'join-room track:demo (S2)',
      'leave-room track:demo (S1)',
      'leave-room track:demo (S2)',
      'delete-room track:demo',
    ];
    if (gw.lifecycleLog.join('|') !== expectedLifecycle.join('|')) {
      issues.push(&#96;adapter lifecycle events sai: &#36;{JSON.stringify(gw.lifecycleLog)}&#96;);
    }
    if (midCount !== 2 || endExists) {
      issues.push(&#96;vong doi room track:demo sai: mid=&#36;{midCount} endExists=&#36;{endExists}&#96;);
    }
    if (guestClosedReason !== 'host-left' || guestStillInStudy) {
      issues.push(&#96;host disconnect khong dong phong dung: guestClosedReason=&#36;{guestClosedReason} roomStillExists=&#36;{guestStillInStudy}&#96;);
    }
    if (studyRoomsLeft !== 0 || gw.studyState.size !== 0 || gw.hostByRoom.size !== 0) {
      issues.push(&#96;ro ri side-state: adapterStudy=&#36;{studyRoomsLeft} studyState=&#36;{gw.studyState.size} hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
    }
    if (actualDeviceCount !== MAX_DEVICE_ROOMS || sub2.rejected?.length !== 3) {
      issues.push(&#96;tran device: bi vuot: actualDeviceCount=&#36;{actualDeviceCount} (tran=&#36;{MAX_DEVICE_ROOMS}), sub2=&#36;{JSON.stringify(sub2)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===');
      console.log(&#96;adapter events (track:demo): &#36;{gw.lifecycleLog.join(' -&gt; ')}&#96;);
      console.log(&#96;emit/leave race            : client nhan &#36;{JSON.stringify(leaveRace)}&#96;);
      console.log(&#96;host roi phong tam         : guestClosedReason=&#36;{guestClosedReason} | roomStillExists=&#36;{guestStillInStudy}&#96;);
      console.log(&#96;sau 50 host vao roi roi    : adapter study:=&#36;{studyRoomsLeft} | studyState=&#36;{gw.studyState.size} | hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
      console.log(&#96;device:subscribe (4 + 4)   : luot1 added=&#36;{sub1.added?.length} | luot2 added=&#36;{sub2.added?.length} rejected=&#36;{sub2.rejected?.length} | tong tren socket=&#36;{actualDeviceCount}/&#36;{MAX_DEVICE_ROOMS}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 6: 8 Broadcast Variants, Volatile vs Chat, Ack Timeout ========================
async function runTask6({ quiet = false } = {}) {
  const port = 19166;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // A1 &amp; A2: hai tab cua user 7 trong lab:42; B: user 9 trong lab:42; C: user 11 ngoai lab:42
    const cA1 = await connectClient(url, { userId: 7, label: 'A1' });
    const cA2 = await connectClient(url, { userId: 7, label: 'A2' });
    const cB = await connectClient(url, { userId: 9, label: 'B' });
    const cC = await connectClient(url, { userId: 11, label: 'C' });
    clients.push(cA1, cA2, cB, cC);

    await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cA2, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);

    const byLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sA1 = byLabel('A1');
    const sA2 = byLabel('A2');

    // 1) Bang 8 bien the broadcast
    const names = ['A1', 'A2', 'B', 'C'];
    const cMap = { A1: cA1, A2: cA2, B: cB, C: cC };
    const counts = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on('bc:probe', () =&gt; {
        counts[k] += 1;
      });
    }

    const matrixLines = [];
    async function probe(label, fn, expected) {
      for (const k of names) counts[k] = 0;
      fn();
      await wait(90);
      const line = names.map((k) =&gt; &#96;&#36;{k}:&#36;{counts[k]}&#96;).join(' ');
      matrixLines.push(&#96;&#36;{label.padEnd(36)} &#36;{line}&#96;);
      if (line !== expected) {
        issues.push(&#96;bien the "&#36;{label}" sai: nhan "&#36;{line}", mong "&#36;{expected}"&#96;);
      }
    }

    await probe('1 io.emit', () =&gt; gw.io.emit('bc:probe'), 'A1:1 A2:1 B:1 C:1');
    await probe("2 io.to('lab:42')", () =&gt; gw.io.to('lab:42').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe("3 io.to('lab:42').to('user:7')", () =&gt; gw.io.to('lab:42').to('user:7').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe('4 socket.emit (A1)', () =&gt; sA1.emit('bc:probe'), 'A1:1 A2:0 B:0 C:0');
    await probe("5 socket.to('lab:42') (A1)", () =&gt; sA1.to('lab:42').emit('bc:probe'), 'A1:0 A2:1 B:1 C:0');
    await probe('6 socket.broadcast.emit (A1)', () =&gt; sA1.broadcast.emit('bc:probe'), 'A1:0 A2:1 B:1 C:1');
    await probe("7 io.to('lab:42').except('user:7')", () =&gt; gw.io.to('lab:42').except('user:7').emit('bc:probe'), 'A1:0 A2:0 B:1 C:0');
    await probe("8 io.to('lab:42').except(sid_A2)", () =&gt; gw.io.to('lab:42').except(sA2.id).emit('bc:probe'), 'A1:1 A2:0 B:1 C:0');

    // 2) Kiem tra lab:typing tu handler that cua gateway (khong vong lap tab)
    const typ = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on(EVT.LAB_TYPING, () =&gt; {
        typ[k] += 1;
      });
    }
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: false });
    await wait(90);
    const typSingle = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    for (const k of names) typ[k] = 0;
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: true });
    await wait(90);
    const typAllTabs = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    if (typSingle !== 'A1:0 A2:1 B:1 C:0') {
      issues.push(&#96;lab:typing bi vong lap tab: &#36;{typSingle} (mong A1:0 A2:1 B:1 C:0)&#96;);
    }
    if (typAllTabs !== 'A1:0 A2:0 B:1 C:0') {
      issues.push(&#96;lab:typing excludeAllMyTabs sai: &#36;{typAllTabs} (mong A1:0 A2:0 B:1 C:0)&#96;);
    }

    // 3) Burst 200 tin qua sendLabMessage (KHONG volatile -&gt; phai du 200/200) vs sendBoardCursor (CO volatile -&gt; drop phan lon)
    let chatReceived = 0;
    let cursorReceived = 0;
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      chatReceived += 1;
    });
    cB.on(EVT.BOARD_CURSOR, () =&gt; {
      cursorReceived += 1;
    });

    for (let i = 0; i &lt; 200; i += 1) {
      sendLabMessage(gw.io, 42, { labId: 42, fromUserId: 7, text: &#96;m&#36;{i}&#96;, seq: i });
    }
    await wait(250);

    for (let i = 0; i &lt; 200; i += 1) {
      sendBoardCursor(sA1, 42, { userId: 7, x: i, y: i });
    }
    await wait(200);

    if (chatReceived !== 200) {
      issues.push(&#96;sendLabMessage bi rot tin (con dung volatile?): nhan &#36;{chatReceived}/200&#96;);
    }
    if (cursorReceived &gt;= 200) {
      issues.push(&#96;sendBoardCursor chua bat volatile (xep hang du &#36;{cursorReceived}/200 khung cu)&#96;);
    }

    // 4) Broadcast + ack timeout: 3 tab trong lab:42, A1 &amp; A2 tra loi, B im lang
    cA1.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A1-ok'));
    cA2.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A2-ok'));
    // cB co tinh KHONG goi ack

    let emitWithAckThrew = false;
    let emitWithAckErrResponses = [];
    try {
      await gw.io.to('lab:42').timeout(350).emitWithAck(EVT.EXAM_ALERT, { code: 'STOP' });
    } catch (err) {
      emitWithAckThrew = true;
      emitWithAckErrResponses = Array.isArray(err.responses) ? [...err.responses].sort() : [];
    }

    const partialResult = await broadcastExamAlertWithPartialAck(gw.io, 'lab:42', { code: 'STOP' }, 350);
    const sortedReplies = [...partialResult.responses].sort();

    if (!emitWithAckThrew || emitWithAckErrResponses.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;emitWithAck khong gan err.responses nhu mong doi: &#36;{JSON.stringify(emitWithAckErrResponses)}&#96;);
    }
    if (!partialResult.timedOut || sortedReplies.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;broadcastExamAlertWithPartialAck mat phan hoi cuc bo: &#36;{JSON.stringify(partialResult)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===');
      for (const line of matrixLines) console.log(&#96;  &#36;{line}&#96;);
      console.log(&#96;lab:typing (socket.to)     -&gt; &#36;{typSingle}&#96;);
      console.log(&#96;lab:typing (except user:7) -&gt; &#36;{typAllTabs}&#96;);
      console.log(&#96;burst 200 tin: lab:message=&#36;{chatReceived}/200 (khong volatile) | board:cursor=&#36;{cursorReceived}/200 (volatile, drop khi ban)&#96;);
      console.log(&#96;exam:alert timeout 350ms   : emitWithAck threw=&#36;{emitWithAckThrew} err.responses=&#36;{JSON.stringify(emitWithAckErrResponses)} | helper timedOut=&#36;{partialResult.timedOut} responses=&#36;{JSON.stringify(sortedReplies)}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 7: Event Convention, 6 Reserved Names &amp; Manager Reconnect ========================
async function runTask7({ quiet = false } = {}) {
  const portReserved = 19167;
  const portReconnect = 19168;
  const issues = [];
  let io1 = null;
  let io2 = null;
  const clients = [];

  try {
    // 1) Kiem tra bang hang so EVT
    const reg = validateEventRegistry(EVT);
    if (!reg.ok) {
      issues.push(&#96;bang EVT sai quy uoc: duplicate=&#36;{reg.hasDuplicate} invalid=&#36;{JSON.stringify(reg.invalid)} reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
    }

    // 2) Chung minh 2 feature post:reacted va presence:update KHONG dung nhau (0 TypeError)
    io1 = new Server(portReserved);
    const c1 = await connectClient(&#96;http://127.0.0.1:&#36;{portReserved}&#96;);
    clients.push(c1);
    const s1 = [...io1.sockets.sockets.values()][0];

    const featureLog = [];
    const errors = [];
    c1.on(EVT.POST_REACTED, (p) =&gt; {
      try {
        featureLog.push(&#96;post:&#36;{p.post.id}=&#36;{p.likes}&#96;);
      } catch (e) {
        errors.push(&#96;post:&#36;{e.name}&#96;);
      }
    });
    c1.on(EVT.PRESENCE_UPDATE, (p) =&gt; {
      try {
        featureLog.push(&#96;presence:&#36;{p.user.id}=&#36;{p.status}&#96;);
      } catch (e) {
        errors.push(&#96;presence:&#36;{e.name}&#96;);
      }
    });

    s1.emit(EVT.POST_REACTED, { post: { id: 7 }, likes: 12 });
    s1.emit(EVT.PRESENCE_UPDATE, { user: { id: 9 }, status: 'online' });
    await wait(100);

    if (errors.length &gt; 0 || featureLog.join(',') !== 'post:7=12,presence:9=online') {
      issues.push(&#96;xung dot ten event (&#36;{EVT.POST_REACTED} vs &#36;{EVT.PRESENCE_UPDATE}): errors=&#36;{JSON.stringify(errors)}&#96;);
    }

    // 3) Kiem tra emit EVT.LAB_CONNECT + 11 ten (6 ten reserved bi nem loi vs 5 ten thuong di qua)
    let labConnectStatus = 'OK';
    try {
      s1.emit(EVT.LAB_CONNECT, { ok: true });
    } catch (e) {
      labConnectStatus = &#96;THROW: &#36;{e.message}&#96;;
      issues.push(&#96;EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") nem loi: &#36;{e.message}&#96;);
    }

    const testNames = [
      'connect',
      'connect_error',
      'disconnect',
      'disconnecting',
      'newListener',
      'removeListener',
      'error',
      'ping',
      'pong',
      'reconnect',
      'lab:connect',
    ];
    const thrownNames = [];
    const allowedNames = [];
    for (const name of testNames) {
      try {
        s1.emit(name, { ok: true });
        allowedNames.push(name);
      } catch (e) {
        if (String(e.message).includes('reserved event name')) {
          thrownNames.push(name);
        }
      }
    }

    if (thrownNames.join(',') !== RESERVED_EVENTS.join(',')) {
      issues.push(&#96;danh sach reserved nem loi sai: &#36;{JSON.stringify(thrownNames)}&#96;);
    }

    // 4) Bay socket.on('reconnect') vs socket.io.on('reconnect') khi restart server
    io2 = new Server(portReconnect);
    const c2 = clientIo(&#96;http://127.0.0.1:&#36;{portReconnect}&#96;, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 150,
      reconnectionDelayMax: 200,
      forceNew: true,
    });
    clients.push(c2);

    let socketReconnectHits = 0;
    let managerReconnectHits = 0;
    c2.on('reconnect', () =&gt; {
      socketReconnectHits += 1;
    });
    c2.io.on('reconnect', () =&gt; {
      managerReconnectHits += 1;
    });

    await new Promise((r) =&gt; c2.once('connect', r));
    await new Promise((r) =&gt; io2.close(() =&gt; r()));
    await wait(120);
    io2 = new Server(portReconnect);
    await new Promise((res, rej) =&gt; {
      const t = setTimeout(() =&gt; rej(new Error('reconnect timeout')), 4000);
      c2.once('connect', () =&gt; {
        clearTimeout(t);
        res();
      });
    });
    await wait(80);

    if (socketReconnectHits !== 0 || managerReconnectHits !== 1) {
      issues.push(&#96;reconnect trap sai: socket.on=&#36;{socketReconnectHits}, socket.io.on=&#36;{managerReconnectHits}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===');
      console.log(&#96;EVT registry (&#36;{reg.total} ten): unique=&#36;{reg.uniqueCount} | invalid=&#36;{JSON.stringify(reg.invalid)} | reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
      console.log(&#96;post:reacted + presence:update: log=&#36;{JSON.stringify(featureLog)} | errors=&#36;{JSON.stringify(errors)}&#96;);
      console.log(&#96;emit EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") -&gt; &#36;{labConnectStatus}&#96;);
      console.log(&#96;6 ten reserved NEM LOI        : &#36;{thrownNames.join(', ')}&#96;);
      console.log(&#96;5 ten thuong GUI DUOC         : &#36;{allowedNames.join(', ')}&#96;);
      console.log(&#96;sau restart server cung cong  : socket.on('reconnect')=&#36;{socketReconnectHits} | socket.io.on('reconnect')=&#36;{managerReconnectHits}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 7: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    if (io1) await new Promise((r) =&gt; io1.close(() =&gt; r()));
    if (io2) await new Promise((r) =&gt; io2.close(() =&gt; r()));
  }
}

// ======================== CHAN DOAN NHANH (TASK 1) ========================
async function runDiagnose() {
  console.log('=== CHAN DOAN 5 SU CO LABFLOW SPRINT 3 (TREN MA HIEN TAI) ===');
  const results = [
    ['Su co 1 (Room union/dedup/sid)', await runTask3({ quiet: true })],
    ['Su co 2 (Namespace /admin &amp; leak)', await runTask4({ quiet: true })],
    ['Su co 3 (Study side-state &amp; cap)', await runTask5({ quiet: true })],
    ['Su co 4 (Broadcast/volatile/ack)', await runTask6({ quiet: true })],
    ['Su co 5 (Event name &amp; reserved)', await runTask7({ quiet: true })],
  ];
  let failCount = 0;
  for (const [label, r] of results) {
    if (r.pass) {
      console.log(&#96;  [OK]   &#36;{label}&#96;);
    } else {
      failCount += 1;
      console.log(&#96;  [LOI]  &#36;{label}&#96;);
      for (const iss of r.issues) console.log(&#96;         - &#36;{iss}&#96;);
    }
  }
  console.log(&#96;TONG KET CHAN DOAN: &#36;{failCount}/5 nhom su co dang hong.&#96;);
}

async function main() {
  const mode = process.argv[2] || 'all';
  if (mode === 'diagnose') {
    await runDiagnose();
    process.exit(0);
  }
  if (mode === '3') {
    const r = await runTask3();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '4') {
    const r = await runTask4();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '5') {
    const r = await runTask5();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '6') {
    const r = await runTask6();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '7') {
    const r = await runTask7();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === 'all') {
    const tasks = [runTask3, runTask4, runTask5, runTask6, runTask7];
    let passed = 0;
    for (const fn of tasks) {
      const r = await fn();
      if (r.pass) passed += 1;
      console.log('');
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/5 nhiem vu PASS ===&#96;);
    process.exit(passed === 5 ? 0 : 1);
  }
  console.error('Cach dung: node kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;');
  process.exit(2);
}

main().catch((err) =&gt; {
  console.error('Loi chay kiem-thu:', err);
  process.exit(1);
});
EOF</code></pre>



<p><strong>Bước 2 — Tệp kiểm thử chỉ đọc (khối 📦 đã ghi sẵn):</strong> Mở khối gập dưới đây để đọc <code>chay/io-lab-3/khoi-dau/kiem-thu.mjs</code>; giữ nguyên văn.</p>
<details><summary>Tệp kiểm thử chỉ đọc: <code>chay/io-lab-3/khoi-dau/kiem-thu.mjs</code></summary>
<pre><code class="language-javascript">// Bo kiem thu &amp; chan doan cho Lab chuong 3 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-3/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;
// Cong su dung: 19161-19168 (nam trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';
import {
  ADMIN_KEY,
  MAX_DEVICE_ROOMS,
  roomKey,
  getCustomRooms,
  getCustomAdapterRooms,
  sendLabMessageWithUserCopy,
  sendToTAsInLab,
  sendLabMessage,
  sendBoardCursor,
  broadcastExamAlertWithPartialAck,
  createLabGateway,
  createCampusServer,
} from './gateway.mjs';
import { EVT, RESERVED_EVENTS, validateEventRegistry } from './events.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: script qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function connectClient(url, auth = {}, extra = {}) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(url, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth,
      ...extra,
    });
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;connect timeout: &#36;{url}&#96;));
    }, 5000);
    c.once('connect', () =&gt; {
      clearTimeout(t);
      resolve(c);
    });
    c.once('connect_error', (err) =&gt; {
      clearTimeout(t);
      c.close();
      reject(err);
    });
  });
}

function emitAck(socket, event, payload) {
  return new Promise((resolve) =&gt; {
    if (payload === undefined) {
      socket.emit(event, (res) =&gt; resolve(res));
    } else {
      socket.emit(event, payload, (res) =&gt; resolve(res));
    }
  });
}

function closeClients(list) {
  for (const c of list) {
    try {
      c.removeAllListeners();
      c.close();
    } catch {}
  }
}

// ======================== NHIEM VU 3: Room patterns, Union vs Intersection, Dedup ========================
async function runTask3({ quiet = false } = {}) {
  const port = 19161;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 4 socket: A1 (student user 7, lab 42), B_TA (TA user 9, lab 42), C_TA (TA user 10, lab 99), D (student user 11, khong lab)
    const cA1 = await connectClient(url, { userId: 7, role: 'student', label: 'A1' });
    const cB = await connectClient(url, { userId: 9, role: 'ta', label: 'B_TA' });
    const cC = await connectClient(url, { userId: 10, role: 'ta', label: 'C_TA' });
    const cD = await connectClient(url, { userId: 11, role: 'student', label: 'D' });
    clients.push(cA1, cB, cC, cD);

    const joinRes = await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);
    await emitAck(cC, EVT.LAB_JOIN, 99);

    const sByLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sD = sByLabel('D');
    const dRawSize = sD.rooms.size;
    const dHasSelfSid = sD.rooms.has(sD.id);
    const dCustom = getCustomRooms(sD);
    const dCustomClean = !dCustom.includes(sD.id) &amp;&amp; dCustom.includes('user:11');

    // Do 1: Union io.to('lab:42').to('role:ta') vs Intersection sendToTAsInLab(io, 42)
    const unionCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const interCount = { A1: 0, B_TA: 0, C_TA: 0, D: 0 };
    const mapClients = [
      ['A1', cA1],
      ['B_TA', cB],
      ['C_TA', cC],
      ['D', cD],
    ];
    for (const [k, c] of mapClients) {
      c.on('probe:union', () =&gt; {
        unionCount[k] += 1;
      });
      c.on(EVT.LAB_TA_NOTICE, () =&gt; {
        interCount[k] += 1;
      });
    }

    gw.io.to(roomKey.lab(42)).to(roomKey.role('ta')).emit('probe:union', { msg: 'union' });
    await wait(120);

    await sendToTAsInLab(gw.io, 42, { msg: 'chi-ta-trong-lab-42' });
    await wait(120);

    // Do 2: Gui tin nhan lab:42 + ban sao user:7 -&gt; A1 (dang xem lab:42) chi duoc nhan DUNG 1 lan
    let a1CopyCount = 0;
    let bCopyCount = 0;
    cA1.on(EVT.LAB_MESSAGE, () =&gt; {
      a1CopyCount += 1;
    });
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      bCopyCount += 1;
    });
    sendLabMessageWithUserCopy(gw.io, 42, 7, { id: 101, text: 'hello' });
    await wait(120);

    // Do 3: adapter.rooms.get vs fetchSockets() va loc bo room sid
    const syncSize = gw.io.sockets.adapter.rooms.get(roomKey.lab(42))?.size ?? 0;
    const asyncSockets = await gw.io.in(roomKey.lab(42)).fetchSockets();
    const asyncLabels = asyncSockets.map((s) =&gt; s.data.label).sort();
    const customAdapter = getCustomAdapterRooms(gw.io);
    const adapterHasSid = customAdapter.some((name) =&gt; gw.io.sockets.sockets.has(name));

    if (!dHasSelfSid || !dCustomClean) issues.push('getCustomRooms() chua loc bo socket.id hoac thieu user:11');
    if (adapterHasSid) issues.push('getCustomAdapterRooms() chua loc bo room mang socket.id');
    if (unionCount.A1 !== 1 || unionCount.B_TA !== 1 || unionCount.C_TA !== 1 || unionCount.D !== 0) {
      issues.push(&#96;unionCount sai: &#36;{JSON.stringify(unionCount)}&#96;);
    }
    if (interCount.A1 !== 0 || interCount.B_TA !== 1 || interCount.C_TA !== 0 || interCount.D !== 0) {
      issues.push(&#96;sendToTAsInLab ro tin (nham union thanh intersection): &#36;{JSON.stringify(interCount)}&#96;);
    }
    if (a1CopyCount !== 1 || bCopyCount !== 1) {
      issues.push(&#96;sendLabMessageWithUserCopy gui lap tin: A1=&#36;{a1CopyCount}, B_TA=&#36;{bCopyCount} (phai la 1 va 1)&#96;);
    }
    if (!joinRes?.ok || syncSize !== 2 || asyncLabels.join(',') !== 'A1,B_TA') {
      issues.push(&#96;kiem tra room lab:42 sai: syncSize=&#36;{syncSize}, fetchSockets=&#36;{asyncLabels.join(',')}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===');
      console.log(&#96;socket D: raw rooms.size=&#36;{dRawSize} (co sid tu dong=&#36;{dHasSelfSid}) | customRooms=&#36;{JSON.stringify(dCustom)}&#96;);
      console.log(&#96;adapter.rooms.get('lab:42').size = &#36;{syncSize} | fetchSockets('lab:42') = &#36;{JSON.stringify(asyncLabels)}&#96;);
      console.log(&#96;adapter custom rooms (da loc sid) = &#36;{JSON.stringify(customAdapter)}&#96;);
      console.log(&#96;io.to('lab:42').to('role:ta') [UNION]       -&gt; &#36;{JSON.stringify(unionCount)}&#96;);
      console.log(&#96;sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; &#36;{JSON.stringify(interCount)}&#96;);
      console.log(&#96;sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=&#36;{a1CopyCount} B_TA=&#36;{bCopyCount}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 4: Namespace /admin &amp; Dynamic Namespace Cleanup ========================
async function runTask4({ quiet = false } = {}) {
  const portMain = 19162;
  const portLeak = 19163;
  const portClean = 19164;
  const gw = createLabGateway(portMain);
  const clients = [];
  const issues = [];

  try {
    const base = &#96;http://127.0.0.1:&#36;{portMain}&#96;;

    // 1) Dung chung 1 Manager (multiplexing) de chung minh 1 ket noi engine.io cho '/' va '/admin'
    const cRoot = clientIo(base, {
      transports: ['websocket'],
      reconnection: false,
      auth: { userId: 7, role: 'student', label: 'root' },
    });
    const cAdmin = clientIo(&#96;&#36;{base}/admin&#96;, {
      transports: ['websocket'],
      reconnection: false,
      auth: { adminKey: ADMIN_KEY },
    });
    clients.push(cRoot, cAdmin);

    await Promise.all([
      new Promise((res, rej) =&gt; {
        cRoot.once('connect', res);
        cRoot.once('connect_error', rej);
      }),
      new Promise((res, rej) =&gt; {
        cAdmin.once('connect', res);
        cAdmin.once('connect_error', rej);
      }),
    ]);

    const sameManager = cRoot.io === cAdmin.io;
    const sameEngineId = cRoot.io.engine.id === cAdmin.io.engine.id;
    const diffSocketId = cRoot.id !== cAdmin.id;

    // 2) Kiem tra buc tuong cung auth: client khong co adminKey vao '/admin' phai bi tu choi
    let badAdminErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cBad = await connectClient(&#96;&#36;{base}/admin&#96;, { userId: 7, role: 'student' });
      clients.push(cBad);
    } catch (e) {
      badAdminErr = e.message;
    }

    // 3) Kiem tra namespace khong khai bao '/khong-ton-tai'
    let invalidNsErr = 'CONNECTED_UNEXPECTEDLY';
    try {
      const cInv = await connectClient(&#96;&#36;{base}/khong-ton-tai&#96;, { userId: 7 });
      clients.push(cInv);
    } catch (e) {
      invalidNsErr = e.message;
    }

    // 4) Ca 2 cung join 'lab:42' o namespace cua minh -&gt; emit KHONG vuot tuong
    await emitAck(cRoot, EVT.LAB_JOIN, 42);
    await emitAck(cAdmin, EVT.LAB_JOIN, 42);
    let rootHits = 0;
    let adminHits = 0;
    cRoot.on('audit:ping', () =&gt; {
      rootHits += 1;
    });
    cAdmin.on('audit:ping', () =&gt; {
      adminHits += 1;
    });

    gw.io.to('lab:42').emit('audit:ping', { from: '/' });
    await wait(100);
    const afterRootEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    gw.adminNs.to('lab:42').emit('audit:ping', { from: '/admin' });
    await wait(100);
    const afterAdminEmit = &#96;root=&#36;{rootHits} admin=&#36;{adminHits}&#96;;

    const rootRoomSize = gw.io.sockets.adapter.rooms.get('lab:42')?.size ?? 0;
    const adminRoomSize = gw.adminNs.adapter.rooms.get('lab:42')?.size ?? 0;

    // 5) Dynamic namespace: 200 tenant vao roi roi het (tat cleanup vs mac dinh cua createCampusServer)
    async function runCampusChurn(port, opts) {
      const srv = createCampusServer(port, opts);
      try {
        const before = srv.getNamespaceCount();
        for (let batch = 0; batch &lt; 4; batch += 1) {
          const batchClients = [];
          for (let i = 1; i &lt;= 50; i += 1) {
            const id = batch * 50 + i;
            batchClients.push(
              connectClient(&#96;http://127.0.0.1:&#36;{port}/campus-&#36;{id}&#96;, {}, { forceNew: true })
            );
          }
          const connected = await Promise.all(batchClients);
          closeClients(connected);
          await wait(120);
        }
        await wait(150);
        const after = srv.getNamespaceCount();
        return { before, after };
      } finally {
        await srv.close();
      }
    }

    const leakRun = await runCampusChurn(portLeak, { cleanup: false });
    const cleanRun = await runCampusChurn(portClean);

    if (!sameManager || !sameEngineId || !diffSocketId) {
      issues.push(&#96;multiplexing sai: sameManager=&#36;{sameManager} sameEngineId=&#36;{sameEngineId} diffSocketId=&#36;{diffSocketId}&#96;);
    }
    if (badAdminErr !== 'admin unauthorized') {
      issues.push(&#96;/admin khong chan client thieu adminKey (nhan: "&#36;{badAdminErr}")&#96;);
    }
    if (invalidNsErr !== 'Invalid namespace') {
      issues.push(&#96;namespace la khong tra "Invalid namespace" (nhan: "&#36;{invalidNsErr}")&#96;);
    }
    if (afterRootEmit !== 'root=1 admin=0' || afterAdminEmit !== 'root=1 admin=1') {
      issues.push(&#96;emit vuot ranh gioi namespace: &#36;{afterRootEmit} -&gt; &#36;{afterAdminEmit}&#96;);
    }
    if (cleanRun.after !== 1) {
      issues.push(&#96;dynamic namespace van leak khi mac dinh createCampusServer(): con &#36;{cleanRun.after} namespace (phai la 1)&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===');
      console.log(&#96;multiplexing '/' + '/admin': sameManager=&#36;{sameManager} | sameEngineId=&#36;{sameEngineId} | diffSocketId=&#36;{diffSocketId}&#96;);
      console.log(&#96;auth '/admin' sai key      : connect_error "&#36;{badAdminErr}"&#96;);
      console.log(&#96;namespace '/khong-ton-tai' : connect_error "&#36;{invalidNsErr}"&#96;);
      console.log(&#96;room 'lab:42' doc lap      : '/' size=&#36;{rootRoomSize} | '/admin' size=&#36;{adminRoomSize}&#96;);
      console.log(&#96;emit '/' -&gt; &#36;{afterRootEmit} | emit '/admin' -&gt; &#36;{afterAdminEmit}&#96;);
      console.log(&#96;dynamic /campus-* (200 roi): cleanup=false -&gt; &#36;{leakRun.before} -&gt; &#36;{leakRun.after} ns | mac dinh createCampusServer -&gt; &#36;{cleanRun.before} -&gt; &#36;{cleanRun.after} ns&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 5: Room Lifecycle, Side-State Cleanup &amp; Per-Socket Device Cap ========================
async function runTask5({ quiet = false } = {}) {
  const port = 19165;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;

    // 1) Theo doi 4 event vong doi adapter tren room 'track:demo'
    const c1 = await connectClient(url, { userId: 21, label: 'S1' });
    const c2 = await connectClient(url, { userId: 22, label: 'S2' });
    clients.push(c1, c2);
    const s1 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S1');
    const s2 = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === 'S2');

    s1.join('track:demo');
    s2.join('track:demo');
    const midCount = gw.io.sockets.adapter.rooms.get('track:demo')?.size ?? 0;
    s1.leave('track:demo');
    s2.leave('track:demo');
    const endExists = gw.io.sockets.adapter.rooms.has('track:demo');

    // 2) Bay emit -&gt; leave (goi da vao I/O queue van den) vs leave -&gt; emit (khong den)
    const leaveRace = [];
    c1.on('race:msg', (m) =&gt; leaveRace.push(m));
    s1.join('race:A');
    gw.io.to('race:A').emit('race:msg', 'A:emit-roi-leave');
    s1.leave('race:A');
    s1.join('race:B');
    s1.leave('race:B');
    gw.io.to('race:B').emit('race:msg', 'B:leave-roi-emit');
    await wait(120);

    // 3) Phong hoc nhom tam thoi (ephemeral room): host tao, guest vao, host disconnect -&gt; guest nhan study:closed, bi leave
    const host = await connectClient(url, { userId: 30, label: 'Host' });
    const guest = await connectClient(url, { userId: 31, label: 'Guest' });
    clients.push(host, guest);

    let guestClosedReason = null;
    guest.on(EVT.STUDY_CLOSED, (p) =&gt; {
      guestClosedReason = p?.reason ?? 'missing';
    });

    const created = await emitAck(host, EVT.STUDY_CREATE, { topic: 'On thi SDN302' });
    await emitAck(guest, EVT.STUDY_JOIN, { studyId: created.studyId });
    host.close();
    await wait(150);

    const guestStillInStudy = gw.io.sockets.adapter.rooms.has(created.room);
    guest.close();
    await wait(80);

    // 4) Churn 50 host tao phong roi disconnect -&gt; adapter tu xoa het room study:, nhung side-state co ro ri khong?
    for (let i = 0; i &lt; 50; i += 1) {
      const h = await connectClient(url, { userId: 100 + i, label: &#96;H&#36;{i}&#96; });
      await emitAck(h, EVT.STUDY_CREATE, { topic: &#96;Session &#36;{i}&#96; });
      h.close();
    }
    await wait(200);
    const studyRoomsLeft = [...gw.io.sockets.adapter.rooms.keys()].filter((r) =&gt;
      r.startsWith('study:')
    ).length;

    // 5) Tran 5 phong device: tinh theo MOI SOCKET (sua loi e9ed78dc6)
    const sub1 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d1', 'd2', 'd3', 'd4'] });
    const sub2 = await emitAck(c1, EVT.DEVICE_SUBSCRIBE, { deviceIds: ['d5', 'd6', 'd7', 'd8'] });
    const actualDeviceCount = [...s1.rooms].filter((r) =&gt; r.startsWith('device:')).length;

    const expectedLifecycle = [
      'create-room track:demo',
      'join-room track:demo (S1)',
      'join-room track:demo (S2)',
      'leave-room track:demo (S1)',
      'leave-room track:demo (S2)',
      'delete-room track:demo',
    ];
    if (gw.lifecycleLog.join('|') !== expectedLifecycle.join('|')) {
      issues.push(&#96;adapter lifecycle events sai: &#36;{JSON.stringify(gw.lifecycleLog)}&#96;);
    }
    if (midCount !== 2 || endExists) {
      issues.push(&#96;vong doi room track:demo sai: mid=&#36;{midCount} endExists=&#36;{endExists}&#96;);
    }
    if (guestClosedReason !== 'host-left' || guestStillInStudy) {
      issues.push(&#96;host disconnect khong dong phong dung: guestClosedReason=&#36;{guestClosedReason} roomStillExists=&#36;{guestStillInStudy}&#96;);
    }
    if (studyRoomsLeft !== 0 || gw.studyState.size !== 0 || gw.hostByRoom.size !== 0) {
      issues.push(&#96;ro ri side-state: adapterStudy=&#36;{studyRoomsLeft} studyState=&#36;{gw.studyState.size} hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
    }
    if (actualDeviceCount !== MAX_DEVICE_ROOMS || sub2.rejected?.length !== 3) {
      issues.push(&#96;tran device: bi vuot: actualDeviceCount=&#36;{actualDeviceCount} (tran=&#36;{MAX_DEVICE_ROOMS}), sub2=&#36;{JSON.stringify(sub2)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===');
      console.log(&#96;adapter events (track:demo): &#36;{gw.lifecycleLog.join(' -&gt; ')}&#96;);
      console.log(&#96;emit/leave race            : client nhan &#36;{JSON.stringify(leaveRace)}&#96;);
      console.log(&#96;host roi phong tam         : guestClosedReason=&#36;{guestClosedReason} | roomStillExists=&#36;{guestStillInStudy}&#96;);
      console.log(&#96;sau 50 host vao roi roi    : adapter study:=&#36;{studyRoomsLeft} | studyState=&#36;{gw.studyState.size} | hostByRoom=&#36;{gw.hostByRoom.size}&#96;);
      console.log(&#96;device:subscribe (4 + 4)   : luot1 added=&#36;{sub1.added?.length} | luot2 added=&#36;{sub2.added?.length} rejected=&#36;{sub2.rejected?.length} | tong tren socket=&#36;{actualDeviceCount}/&#36;{MAX_DEVICE_ROOMS}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 6: 8 Broadcast Variants, Volatile vs Chat, Ack Timeout ========================
async function runTask6({ quiet = false } = {}) {
  const port = 19166;
  const gw = createLabGateway(port);
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // A1 &amp; A2: hai tab cua user 7 trong lab:42; B: user 9 trong lab:42; C: user 11 ngoai lab:42
    const cA1 = await connectClient(url, { userId: 7, label: 'A1' });
    const cA2 = await connectClient(url, { userId: 7, label: 'A2' });
    const cB = await connectClient(url, { userId: 9, label: 'B' });
    const cC = await connectClient(url, { userId: 11, label: 'C' });
    clients.push(cA1, cA2, cB, cC);

    await emitAck(cA1, EVT.LAB_JOIN, 42);
    await emitAck(cA2, EVT.LAB_JOIN, 42);
    await emitAck(cB, EVT.LAB_JOIN, 42);

    const byLabel = (lbl) =&gt;
      [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.label === lbl);
    const sA1 = byLabel('A1');
    const sA2 = byLabel('A2');

    // 1) Bang 8 bien the broadcast
    const names = ['A1', 'A2', 'B', 'C'];
    const cMap = { A1: cA1, A2: cA2, B: cB, C: cC };
    const counts = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on('bc:probe', () =&gt; {
        counts[k] += 1;
      });
    }

    const matrixLines = [];
    async function probe(label, fn, expected) {
      for (const k of names) counts[k] = 0;
      fn();
      await wait(90);
      const line = names.map((k) =&gt; &#96;&#36;{k}:&#36;{counts[k]}&#96;).join(' ');
      matrixLines.push(&#96;&#36;{label.padEnd(36)} &#36;{line}&#96;);
      if (line !== expected) {
        issues.push(&#96;bien the "&#36;{label}" sai: nhan "&#36;{line}", mong "&#36;{expected}"&#96;);
      }
    }

    await probe('1 io.emit', () =&gt; gw.io.emit('bc:probe'), 'A1:1 A2:1 B:1 C:1');
    await probe("2 io.to('lab:42')", () =&gt; gw.io.to('lab:42').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe("3 io.to('lab:42').to('user:7')", () =&gt; gw.io.to('lab:42').to('user:7').emit('bc:probe'), 'A1:1 A2:1 B:1 C:0');
    await probe('4 socket.emit (A1)', () =&gt; sA1.emit('bc:probe'), 'A1:1 A2:0 B:0 C:0');
    await probe("5 socket.to('lab:42') (A1)", () =&gt; sA1.to('lab:42').emit('bc:probe'), 'A1:0 A2:1 B:1 C:0');
    await probe('6 socket.broadcast.emit (A1)', () =&gt; sA1.broadcast.emit('bc:probe'), 'A1:0 A2:1 B:1 C:1');
    await probe("7 io.to('lab:42').except('user:7')", () =&gt; gw.io.to('lab:42').except('user:7').emit('bc:probe'), 'A1:0 A2:0 B:1 C:0');
    await probe("8 io.to('lab:42').except(sid_A2)", () =&gt; gw.io.to('lab:42').except(sA2.id).emit('bc:probe'), 'A1:1 A2:0 B:1 C:0');

    // 2) Kiem tra lab:typing tu handler that cua gateway (khong vong lap tab)
    const typ = { A1: 0, A2: 0, B: 0, C: 0 };
    for (const k of names) {
      cMap[k].on(EVT.LAB_TYPING, () =&gt; {
        typ[k] += 1;
      });
    }
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: false });
    await wait(90);
    const typSingle = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    for (const k of names) typ[k] = 0;
    cA1.emit(EVT.LAB_TYPING, { labId: 42, excludeAllMyTabs: true });
    await wait(90);
    const typAllTabs = &#96;A1:&#36;{typ.A1} A2:&#36;{typ.A2} B:&#36;{typ.B} C:&#36;{typ.C}&#96;;

    if (typSingle !== 'A1:0 A2:1 B:1 C:0') {
      issues.push(&#96;lab:typing bi vong lap tab: &#36;{typSingle} (mong A1:0 A2:1 B:1 C:0)&#96;);
    }
    if (typAllTabs !== 'A1:0 A2:0 B:1 C:0') {
      issues.push(&#96;lab:typing excludeAllMyTabs sai: &#36;{typAllTabs} (mong A1:0 A2:0 B:1 C:0)&#96;);
    }

    // 3) Burst 200 tin qua sendLabMessage (KHONG volatile -&gt; phai du 200/200) vs sendBoardCursor (CO volatile -&gt; drop phan lon)
    let chatReceived = 0;
    let cursorReceived = 0;
    cB.on(EVT.LAB_MESSAGE, () =&gt; {
      chatReceived += 1;
    });
    cB.on(EVT.BOARD_CURSOR, () =&gt; {
      cursorReceived += 1;
    });

    for (let i = 0; i &lt; 200; i += 1) {
      sendLabMessage(gw.io, 42, { labId: 42, fromUserId: 7, text: &#96;m&#36;{i}&#96;, seq: i });
    }
    await wait(250);

    for (let i = 0; i &lt; 200; i += 1) {
      sendBoardCursor(sA1, 42, { userId: 7, x: i, y: i });
    }
    await wait(200);

    if (chatReceived !== 200) {
      issues.push(&#96;sendLabMessage bi rot tin (con dung volatile?): nhan &#36;{chatReceived}/200&#96;);
    }
    if (cursorReceived &gt;= 200) {
      issues.push(&#96;sendBoardCursor chua bat volatile (xep hang du &#36;{cursorReceived}/200 khung cu)&#96;);
    }

    // 4) Broadcast + ack timeout: 3 tab trong lab:42, A1 &amp; A2 tra loi, B im lang
    cA1.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A1-ok'));
    cA2.on(EVT.EXAM_ALERT, (_p, ack) =&gt; ack('A2-ok'));
    // cB co tinh KHONG goi ack

    let emitWithAckThrew = false;
    let emitWithAckErrResponses = [];
    try {
      await gw.io.to('lab:42').timeout(350).emitWithAck(EVT.EXAM_ALERT, { code: 'STOP' });
    } catch (err) {
      emitWithAckThrew = true;
      emitWithAckErrResponses = Array.isArray(err.responses) ? [...err.responses].sort() : [];
    }

    const partialResult = await broadcastExamAlertWithPartialAck(gw.io, 'lab:42', { code: 'STOP' }, 350);
    const sortedReplies = [...partialResult.responses].sort();

    if (!emitWithAckThrew || emitWithAckErrResponses.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;emitWithAck khong gan err.responses nhu mong doi: &#36;{JSON.stringify(emitWithAckErrResponses)}&#96;);
    }
    if (!partialResult.timedOut || sortedReplies.join(',') !== 'A1-ok,A2-ok') {
      issues.push(&#96;broadcastExamAlertWithPartialAck mat phan hoi cuc bo: &#36;{JSON.stringify(partialResult)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===');
      for (const line of matrixLines) console.log(&#96;  &#36;{line}&#96;);
      console.log(&#96;lab:typing (socket.to)     -&gt; &#36;{typSingle}&#96;);
      console.log(&#96;lab:typing (except user:7) -&gt; &#36;{typAllTabs}&#96;);
      console.log(&#96;burst 200 tin: lab:message=&#36;{chatReceived}/200 (khong volatile) | board:cursor=&#36;{cursorReceived}/200 (volatile, drop khi ban)&#96;);
      console.log(&#96;exam:alert timeout 350ms   : emitWithAck threw=&#36;{emitWithAckThrew} err.responses=&#36;{JSON.stringify(emitWithAckErrResponses)} | helper timedOut=&#36;{partialResult.timedOut} responses=&#36;{JSON.stringify(sortedReplies)}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 7: Event Convention, 6 Reserved Names &amp; Manager Reconnect ========================
async function runTask7({ quiet = false } = {}) {
  const portReserved = 19167;
  const portReconnect = 19168;
  const issues = [];
  let io1 = null;
  let io2 = null;
  const clients = [];

  try {
    // 1) Kiem tra bang hang so EVT
    const reg = validateEventRegistry(EVT);
    if (!reg.ok) {
      issues.push(&#96;bang EVT sai quy uoc: duplicate=&#36;{reg.hasDuplicate} invalid=&#36;{JSON.stringify(reg.invalid)} reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
    }

    // 2) Chung minh 2 feature post:reacted va presence:update KHONG dung nhau (0 TypeError)
    io1 = new Server(portReserved);
    const c1 = await connectClient(&#96;http://127.0.0.1:&#36;{portReserved}&#96;);
    clients.push(c1);
    const s1 = [...io1.sockets.sockets.values()][0];

    const featureLog = [];
    const errors = [];
    c1.on(EVT.POST_REACTED, (p) =&gt; {
      try {
        featureLog.push(&#96;post:&#36;{p.post.id}=&#36;{p.likes}&#96;);
      } catch (e) {
        errors.push(&#96;post:&#36;{e.name}&#96;);
      }
    });
    c1.on(EVT.PRESENCE_UPDATE, (p) =&gt; {
      try {
        featureLog.push(&#96;presence:&#36;{p.user.id}=&#36;{p.status}&#96;);
      } catch (e) {
        errors.push(&#96;presence:&#36;{e.name}&#96;);
      }
    });

    s1.emit(EVT.POST_REACTED, { post: { id: 7 }, likes: 12 });
    s1.emit(EVT.PRESENCE_UPDATE, { user: { id: 9 }, status: 'online' });
    await wait(100);

    if (errors.length &gt; 0 || featureLog.join(',') !== 'post:7=12,presence:9=online') {
      issues.push(&#96;xung dot ten event (&#36;{EVT.POST_REACTED} vs &#36;{EVT.PRESENCE_UPDATE}): errors=&#36;{JSON.stringify(errors)}&#96;);
    }

    // 3) Kiem tra emit EVT.LAB_CONNECT + 11 ten (6 ten reserved bi nem loi vs 5 ten thuong di qua)
    let labConnectStatus = 'OK';
    try {
      s1.emit(EVT.LAB_CONNECT, { ok: true });
    } catch (e) {
      labConnectStatus = &#96;THROW: &#36;{e.message}&#96;;
      issues.push(&#96;EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") nem loi: &#36;{e.message}&#96;);
    }

    const testNames = [
      'connect',
      'connect_error',
      'disconnect',
      'disconnecting',
      'newListener',
      'removeListener',
      'error',
      'ping',
      'pong',
      'reconnect',
      'lab:connect',
    ];
    const thrownNames = [];
    const allowedNames = [];
    for (const name of testNames) {
      try {
        s1.emit(name, { ok: true });
        allowedNames.push(name);
      } catch (e) {
        if (String(e.message).includes('reserved event name')) {
          thrownNames.push(name);
        }
      }
    }

    if (thrownNames.join(',') !== RESERVED_EVENTS.join(',')) {
      issues.push(&#96;danh sach reserved nem loi sai: &#36;{JSON.stringify(thrownNames)}&#96;);
    }

    // 4) Bay socket.on('reconnect') vs socket.io.on('reconnect') khi restart server
    io2 = new Server(portReconnect);
    const c2 = clientIo(&#96;http://127.0.0.1:&#36;{portReconnect}&#96;, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 150,
      reconnectionDelayMax: 200,
      forceNew: true,
    });
    clients.push(c2);

    let socketReconnectHits = 0;
    let managerReconnectHits = 0;
    c2.on('reconnect', () =&gt; {
      socketReconnectHits += 1;
    });
    c2.io.on('reconnect', () =&gt; {
      managerReconnectHits += 1;
    });

    await new Promise((r) =&gt; c2.once('connect', r));
    await new Promise((r) =&gt; io2.close(() =&gt; r()));
    await wait(120);
    io2 = new Server(portReconnect);
    await new Promise((res, rej) =&gt; {
      const t = setTimeout(() =&gt; rej(new Error('reconnect timeout')), 4000);
      c2.once('connect', () =&gt; {
        clearTimeout(t);
        res();
      });
    });
    await wait(80);

    if (socketReconnectHits !== 0 || managerReconnectHits !== 1) {
      issues.push(&#96;reconnect trap sai: socket.on=&#36;{socketReconnectHits}, socket.io.on=&#36;{managerReconnectHits}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===');
      console.log(&#96;EVT registry (&#36;{reg.total} ten): unique=&#36;{reg.uniqueCount} | invalid=&#36;{JSON.stringify(reg.invalid)} | reservedHit=&#36;{JSON.stringify(reg.reservedHit)}&#96;);
      console.log(&#96;post:reacted + presence:update: log=&#36;{JSON.stringify(featureLog)} | errors=&#36;{JSON.stringify(errors)}&#96;);
      console.log(&#96;emit EVT.LAB_CONNECT ("&#36;{EVT.LAB_CONNECT}") -&gt; &#36;{labConnectStatus}&#96;);
      console.log(&#96;6 ten reserved NEM LOI        : &#36;{thrownNames.join(', ')}&#96;);
      console.log(&#96;5 ten thuong GUI DUOC         : &#36;{allowedNames.join(', ')}&#96;);
      console.log(&#96;sau restart server cung cong  : socket.on('reconnect')=&#36;{socketReconnectHits} | socket.io.on('reconnect')=&#36;{managerReconnectHits}&#96;);
      if (!pass) for (const x of issues) console.log(&#96;  [FAIL] &#36;{x}&#96;);
      console.log(&#96;KET QUA NHIEM VU 7: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    if (io1) await new Promise((r) =&gt; io1.close(() =&gt; r()));
    if (io2) await new Promise((r) =&gt; io2.close(() =&gt; r()));
  }
}

// ======================== CHAN DOAN NHANH (TASK 1) ========================
async function runDiagnose() {
  console.log('=== CHAN DOAN 5 SU CO LABFLOW SPRINT 3 (TREN MA HIEN TAI) ===');
  const results = [
    ['Su co 1 (Room union/dedup/sid)', await runTask3({ quiet: true })],
    ['Su co 2 (Namespace /admin &amp; leak)', await runTask4({ quiet: true })],
    ['Su co 3 (Study side-state &amp; cap)', await runTask5({ quiet: true })],
    ['Su co 4 (Broadcast/volatile/ack)', await runTask6({ quiet: true })],
    ['Su co 5 (Event name &amp; reserved)', await runTask7({ quiet: true })],
  ];
  let failCount = 0;
  for (const [label, r] of results) {
    if (r.pass) {
      console.log(&#96;  [OK]   &#36;{label}&#96;);
    } else {
      failCount += 1;
      console.log(&#96;  [LOI]  &#36;{label}&#96;);
      for (const iss of r.issues) console.log(&#96;         - &#36;{iss}&#96;);
    }
  }
  console.log(&#96;TONG KET CHAN DOAN: &#36;{failCount}/5 nhom su co dang hong.&#96;);
}

async function main() {
  const mode = process.argv[2] || 'all';
  if (mode === 'diagnose') {
    await runDiagnose();
    process.exit(0);
  }
  if (mode === '3') {
    const r = await runTask3();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '4') {
    const r = await runTask4();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '5') {
    const r = await runTask5();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '6') {
    const r = await runTask6();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === '7') {
    const r = await runTask7();
    process.exit(r.pass ? 0 : 1);
  }
  if (mode === 'all') {
    const tasks = [runTask3, runTask4, runTask5, runTask6, runTask7];
    let passed = 0;
    for (const fn of tasks) {
      const r = await fn();
      if (r.pass) passed += 1;
      console.log('');
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/5 nhiem vu PASS ===&#96;);
    process.exit(passed === 5 ? 0 : 1);
  }
  console.error('Cach dung: node kiem-thu.mjs &lt;diagnose|3|4|5|6|7|all&gt;');
  process.exit(2);
}

main().catch((err) =&gt; {
  console.error('Loi chay kiem-thu:', err);
  process.exit(1);
});</code></pre>
</details>

<p><strong>Bước 3 — Hai tệp khởi đầu cần sửa (có <code>TODO</code>):</strong> Khối 📦 đã ghi hai tệp này vào <code>chay/io-lab-3/khoi-dau/</code>; in lại ở đây để bạn đọc.</p>
<p>Tệp khởi đầu 1 — <code>chay/io-lab-3/khoi-dau/events.mjs</code>:</p>
<pre><code class="language-javascript">// Bang hang so ten event cua LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CO LOI)
// TODO (Nhiem vu 7): Chuan hoa bang EVT theo quy uoc &lt;feature&gt;:&lt;verb&gt;, khong trung ten va khong cham ten reserved

export const EVT = Object.freeze({
  // BUG: camelCase 'labJoin' pha vo quy uoc &lt;feature&gt;:&lt;verb&gt; (grep 'lab:' se bo sot)
  LAB_JOIN: 'labJoin',
  LAB_LEAVE: 'lab:leave',
  LAB_MESSAGE: 'lab:message',
  LAB_TYPING: 'lab:typing',
  LAB_TA_NOTICE: 'lab:ta-notice',

  // BUG: hai tinh nang doc lap dung chung ten chung chung 'update' -&gt; TypeError khi payload lan nhau!
  POST_REACTED: 'update',
  PRESENCE_UPDATE: 'update',

  // Phong hoc nhom tam thoi
  STUDY_CREATE: 'study:create',
  STUDY_JOIN: 'study:join',
  STUDY_CLOSE: 'study:close',
  STUDY_CLOSED: 'study:closed',

  // Thiet bi IoT
  DEVICE_SUBSCRIBE: 'device:subscribe',
  DEVICE_DATA: 'device:data',

  // Con tro bang ve
  BOARD_CURSOR: 'board:cursor',

  // Canh bao phong thi
  EXAM_ALERT: 'exam:alert',

  // BUG: 'connect' la ten reserved trong Socket.IO 4.8.3 -&gt; emit se nem loi ngay!
  LAB_CONNECT: 'connect',
});

// Quy uoc hop le: &lt;feature&gt;:&lt;verb&gt; (chi chu thuong, so, gach ngang; it nhat 2 phan ngan boi ':')
const EVENT_CONVENTION_RE = /^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)+$/;

// Dung 6 ten danh rieng bi nem loi khi emit trong Socket.IO 4.8.3
export const RESERVED_EVENTS = Object.freeze([
  'connect',
  'connect_error',
  'disconnect',
  'disconnecting',
  'newListener',
  'removeListener',
]);

export function validateEventRegistry(registry = EVT) {
  const names = Object.values(registry);
  const unique = new Set(names);
  const invalid = names.filter((n) =&gt; !EVENT_CONVENTION_RE.test(n));
  const reservedHit = names.filter((n) =&gt; RESERVED_EVENTS.includes(n));
  return {
    total: names.length,
    uniqueCount: unique.size,
    hasDuplicate: unique.size !== names.length,
    invalid,
    reservedHit,
    ok: unique.size === names.length &amp;&amp; invalid.length === 0 &amp;&amp; reservedHit.length === 0,
  };
}</code></pre>
<p>Tệp khởi đầu 2 — <code>chay/io-lab-3/khoi-dau/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// Gateway LabFlow Live Desk (Sprint 3) — MA KHOI DAU (CHUA 5 NHOM SU CO)
// Hoc vien sua cac khoi TODO trong tep nay va tep events.mjs

import { Server } from 'socket.io';
import { EVT } from './events.mjs';

export const ADMIN_KEY = 'labflow-admin-key-2026';
export const MAX_DEVICE_ROOMS = 5;

export const roomKey = Object.freeze({
  user: (userId) =&gt; &#96;user:&#36;{userId}&#96;,
  lab: (labId) =&gt; &#96;lab:&#36;{labId}&#96;,
  study: (studyId) =&gt; &#96;study:&#36;{studyId}&#96;,
  device: (deviceId) =&gt; &#96;device:&#36;{deviceId}&#96;,
  role: (role) =&gt; &#96;role:&#36;{role}&#96;,
});

// TODO (Nhiem vu 3): Tra ve danh sach room tuy bien cua socket (da sap xep), loai bo room tu dong mang socket.id
export function getCustomRooms(socket) {
  return [...socket.rooms].sort();
}

// TODO (Nhiem vu 3): Tra ve danh sach ten room tuy bien trong adapter (da sap xep), bo qua cac room mang socket.id
export function getCustomAdapterRooms(io) {
  return [...io.sockets.adapter.rooms.keys()].sort();
}

// TODO (Nhiem vu 3): Gui tin nhan toi ca room lab va room user trong DUNG MOT luot phat de khong lap tin
export function sendLabMessageWithUserCopy(io, labId, userId, payload) {
  io.to(roomKey.lab(labId)).emit(EVT.LAB_MESSAGE, payload);
  io.to(roomKey.user(userId)).emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 3): Chi gui EVT.LAB_TA_NOTICE toi tro giang (role:ta) DANG O TRONG lab:&lt;labId&gt; (phep GIAO, khong phai phep HOP); tra ve so socket khop
export async function sendToTAsInLab(io, labId, payload) {
  io.to(roomKey.lab(labId)).to(roomKey.role('ta')).emit(EVT.LAB_TA_NOTICE, payload);
  return 0;
}

// TODO (Nhiem vu 6): Bao dam tin nhan chat khong bi vut goi khi transport dang ban ghi
export function sendLabMessage(io, labId, payload) {
  io.to(roomKey.lab(labId)).volatile.emit(EVT.LAB_MESSAGE, payload);
}

// TODO (Nhiem vu 6): Con tro bang ve tan so cao, gia tri thap -&gt; bo qua khung cu khi transport dang ban
export function sendBoardCursor(socket, labId, point) {
  socket.to(roomKey.lab(labId)).emit(EVT.BOARD_CURSOR, point);
}

// TODO (Nhiem vu 6): Khi 1 tab im lang gay timeout, giu lai mang phan hoi da toi thay vi tra []
export async function broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400) {
  try {
    const responses = await io.to(room).timeout(timeoutMs).emitWithAck(EVT.EXAM_ALERT, payload);
    return { timedOut: false, errorMessage: null, responses };
  } catch (err) {
    return { timedOut: true, errorMessage: err.message, responses: [] };
  }
}

export function createLabGateway(port) {
  const io = new Server(port, {
    cors: { origin: '*' },
  });

  const studyState = new Map();
  const hostByRoom = new Map();
  let studySeq = 0;

  // TODO (Nhiem vu 5): Gan listener 4 event vong doi adapter ('create-room', 'join-room', 'leave-room', 'delete-room')
  // Ghi vao lifecycleLog voi cac room bat dau bang 'track:' theo dang:
  //   - create-room / delete-room: &#96;&#36;{ev} &#36;{room}&#96;
  //   - join-room / leave-room   : &#96;&#36;{ev} &#36;{room} (&#36;{label})&#96;
  const lifecycleLog = [];

  io.use((socket, next) =&gt; {
    const { userId, role = 'student', label } = socket.handshake.auth || {};
    if (!userId) {
      return next(new Error('student unauthorized'));
    }
    socket.data.userId = Number(userId);
    socket.data.role = role;
    socket.data.label = label || &#96;u&#36;{userId}&#96;;
    return next();
  });

  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data;
    socket.join(roomKey.user(userId));
    if (role === 'ta') {
      socket.join(roomKey.role('ta'));
    }

    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_LEAVE, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.leave(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_MESSAGE, ({ labId, text, seq }, ack) =&gt; {
      sendLabMessage(io, labId, { labId, fromUserId: userId, text, seq });
      if (typeof ack === 'function') ack({ ok: true, seq });
    });

    // TODO (Nhiem vu 6): Sua vong lap tab; ho tro excludeAllMyTabs (false: loai 1 socket gui, true: loai moi tab cua user do)
    socket.on(EVT.LAB_TYPING, ({ labId }) =&gt; {
      io.to(roomKey.lab(labId)).emit(EVT.LAB_TYPING, { labId, userId });
    });

    socket.on(EVT.BOARD_CURSOR, ({ labId, x, y }) =&gt; {
      sendBoardCursor(socket, labId, { userId, x, y });
    });

    socket.on(EVT.STUDY_CREATE, ({ topic }, ack) =&gt; {
      studySeq += 1;
      const studyId = &#96;s&#36;{studySeq}&#96;;
      const room = roomKey.study(studyId);
      socket.join(room);
      hostByRoom.set(room, socket.id);
      studyState.set(studyId, { hostSid: socket.id, hostUserId: userId, topic });
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_JOIN, ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (!studyState.has(studyId)) {
        if (typeof ack === 'function') ack({ ok: false, error: 'study_not_found' });
        return;
      }
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    // TODO (Nhiem vu 5): Gioi han toi da MAX_DEVICE_ROOMS phong 'device:' tinh theo MOI SOCKET (khong tinh theo tung luot goi), bo qua trung lap
    socket.on(EVT.DEVICE_SUBSCRIBE, ({ deviceIds }, ack) =&gt; {
      const ids = Array.isArray(deviceIds) ? deviceIds : [];
      const added = [];
      const rejected = [];
      for (const id of ids) {
        if (added.length &gt;= MAX_DEVICE_ROOMS) {
          rejected.push(id);
          continue;
        }
        socket.join(roomKey.device(id));
        added.push(id);
      }
      if (typeof ack === 'function') {
        ack({
          ok: rejected.length === 0,
          added,
          rejected,
          totalDeviceRooms: added.length,
          limit: MAX_DEVICE_ROOMS,
        });
      }
    });

    // TODO (Nhiem vu 5): Khi host ngat ket noi, dong moi phong 'study:' do socket nay lam host:
    // bao EVT.STUDY_CLOSED ({ studyId, reason: 'host-left' }), ep thanh vien roi phong, va don hostByRoom + studyState
    socket.on('disconnect', () =&gt; {
      // BUG: bo trong -&gt; adapter tu xoa room nhung studyState &amp; hostByRoom ro ri vinh vien!
    });
  });

  // TODO (Nhiem vu 4): Bao ve namespace '/admin' bang middleware rieng kiem tra adminKey
  // (sai hoac thieu -&gt; next(new Error('admin unauthorized')))
  const adminNs = io.of('/admin');
  adminNs.on('connection', (socket) =&gt; {
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, nsp: '/admin', room });
    });
  });

  return {
    io,
    adminNs,
    studyState,
    hostByRoom,
    lifecycleLog,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}

// TODO (Nhiem vu 4): Mac dinh tu don dynamic namespace /campus-* khi socket cuoi roi di
export function createCampusServer(port, { cleanup = false } = {}) {
  const io = new Server(port, {
    cleanupEmptyChildNamespaces: cleanup,
    cors: { origin: '*' },
  });

  const campusParent = io.of(/^&#92;/campus-&#92;d+$/);
  campusParent.on('connection', (socket) =&gt; {
    socket.emit('campus:welcome', { nsp: socket.nsp.name });
  });

  return {
    io,
    getNamespaceCount: () =&gt; io._nsps.size,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán 5 sự cố tầng 3 trên mã khởi đầu</h4>
<p><strong>Vì sao làm bước này:</strong> Khi nhận một ticket sự cố ở công ty, quy tắc đầu tiên là tái hiện lỗi và đọc đúng triệu chứng trước khi đụng vào mã. Chạy bộ chẩn đoán ngay lúc đầu giúp bạn nhìn tận mắt hậu quả của cả 5 sai lầm kinh điển ở Chương 3 trước khi tự tay vá từng cái.</p>
<p><strong>Việc phải làm:</strong> Chạy lệnh chẩn đoán trên mã khởi đầu chưa chỉnh sửa, đọc kỹ từng dòng <code>[LOI]</code>, tự điền ba cột trống trong bảng 5 dòng nguyên nhân gốc và trả lời ba câu hỏi chẩn đoán bên dưới TRƯỚC khi mở khối đáp án.</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (chạy thật trên mã khởi đầu):</strong></p>
<div class="out">=== CHAN DOAN 5 SU CO LABFLOW SPRINT 3 (TREN MA HIEN TAI) ===
  [LOI]  Su co 1 (Room union/dedup/sid)
         - getCustomRooms() chua loc bo socket.id hoac thieu user:11
         - getCustomAdapterRooms() chua loc bo room mang socket.id
         - sendToTAsInLab ro tin (nham union thanh intersection): {"A1":1,"B_TA":1,"C_TA":1,"D":0}
         - sendLabMessageWithUserCopy gui lap tin: A1=2, B_TA=1 (phai la 1 va 1)
  [LOI]  Su co 2 (Namespace /admin &amp; leak)
         - /admin khong chan client thieu adminKey (nhan: "CONNECTED_UNEXPECTEDLY")
         - dynamic namespace van leak khi mac dinh createCampusServer(): con 201 namespace (phai la 1)
  [LOI]  Su co 3 (Study side-state &amp; cap)
         - adapter lifecycle events sai: []
         - host disconnect khong dong phong dung: guestClosedReason=null roomStillExists=true
         - ro ri side-state: adapterStudy=0 studyState=51 hostByRoom=51
         - tran device: bi vuot: actualDeviceCount=8 (tran=5), sub2={"ok":true,"added":["d5","d6","d7","d8"],"rejected":[],"totalDeviceRooms":4,"limit":5}
  [LOI]  Su co 4 (Broadcast/volatile/ack)
         - lab:typing bi vong lap tab: A1:1 A2:1 B:1 C:0 (mong A1:0 A2:1 B:1 C:0)
         - lab:typing excludeAllMyTabs sai: A1:1 A2:1 B:1 C:0 (mong A1:0 A2:0 B:1 C:0)
         - sendLabMessage bi rot tin (con dung volatile?): nhan 1/200
         - sendBoardCursor chua bat volatile (xep hang du 200/200 khung cu)
         - broadcastExamAlertWithPartialAck mat phan hoi cuc bo: {"timedOut":true,"errorMessage":"operation has timed out","responses":[]}
  [LOI]  Su co 5 (Event name &amp; reserved)
         - bang EVT sai quy uoc: duplicate=true invalid=["labJoin","update","update","connect"] reservedHit=["connect"]
         - xung dot ten event (update vs update): errors=["presence:TypeError","post:TypeError"]
         - EVT.LAB_CONNECT ("connect") nem loi: "connect" is a reserved event name
TONG KET CHAN DOAN: 5/5 nhom su co dang hong.</div>
<p><strong>Tự điền ba cột trống (Nguyên nhân gốc, Tệp &amp; hàm cần sửa, Bài Chương 3):</strong></p>
<table>
<thead><tr><th>Nhóm sự cố</th><th>Triệu chứng đo được</th><th>Nguyên nhân gốc (tự điền)</th><th>Tệp &amp; hàm cần sửa (tự điền)</th><th>Bài Chương 3 (tự điền)</th></tr></thead>
<tbody>
<tr><td>1 — Room hợp/giao, lặp tin &amp; sid</td><td><code>sendToTAsInLab</code> rò sang <code>A1</code> &amp; <code>C_TA</code>; <code>sendLabMessageWithUserCopy</code> gửi <code>A1=2</code>; <code>socket.id</code> lọt vào danh sách room tuỳ biến</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>2 — Tường <code>/admin</code> &amp; rò namespace</td><td><code>/admin</code> cho qua client thiếu <code>adminKey</code>; 200 tenant động <code>/campus-*</code> rời hết vẫn còn <code>201</code> namespace</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>3 — Phòng tạm &amp; trần thiết bị</td><td>Chưa ghi 4 event adapter; host rời để lại <code>studyState=51</code>, <code>hostByRoom=51</code>; <code>device:subscribe</code> chui lọt <code>8/5</code> phòng</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>4 — Broadcast, volatile &amp; ack</td><td><code>lab:typing</code> dội lại <code>A1</code>; <code>sendLabMessage</code> rớt 199/200 tin; <code>sendBoardCursor</code> xếp đủ 200/200; ack cục bộ trả <code>responses: []</code></td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>5 — Tên event &amp; tên reserved</td><td><code>labJoin</code> phá quy ước; đụng tên <code>update</code> ném <code>TypeError</code>; <code>connect</code> ném lỗi reserved</td><td>…</td><td>…</td><td>…</td></tr>
</tbody>
</table>
<p><strong>Câu hỏi chẩn đoán (tự trả lời từ output và mã khởi đầu trước khi mở đáp án):</strong></p>
<ol>
<li>Dòng nào trong output chẩn đoán chứng tỏ lỗi rò tin ở Sự cố 1 nằm ở <strong>phép hợp (UNION)</strong> chứ không phải ở việc quên lọc <code>socket.id</code>?</li>
<li>Ở Sự cố 3, vì sao kết quả in <code>adapterStudy=0</code> trong khi <code>studyState=51</code> và <code>hostByRoom=51</code>?</li>
<li>Ở Sự cố 4, vì sao <code>broadcastExamAlertWithPartialAck</code> trả <code>responses: []</code> — đó là giới hạn của API Socket.IO 4.8.3 hay lỗi do mã khởi đầu?</li>
</ol>
<details><summary>Đối chiếu đáp án Nhiệm vụ 1 (chỉ mở sau khi đã tự điền bảng &amp; trả lời)</summary>
<table>
<thead><tr><th>Nhóm sự cố</th><th>Nguyên nhân gốc</th><th>Tệp &amp; hàm cần sửa</th><th>Bài Chương 3</th></tr></thead>
<tbody>
<tr><td>1 — Room hợp/giao, lặp tin &amp; sid</td><td><code>.to('lab:42').to('role:ta')</code> là phép HỢP (không phải phép giao); bắn 2 lượt <code>emit</code> rời làm mất khử trùng; <code>socket.rooms</code> và <code>adapter.rooms</code> chứa sẵn room tự động mang <code>socket.id</code>.</td><td><code>gateway.mjs</code>: <code>getCustomRooms</code>, <code>getCustomAdapterRooms</code>, <code>sendLabMessageWithUserCopy</code>, <code>sendToTAsInLab</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1</a> &amp; <a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">3.4</a></td></tr>
<tr><td>2 — Tường <code>/admin</code> &amp; rò namespace</td><td><code>/admin</code> thiếu middleware xác thực; server dynamic namespace để mặc định <code>cleanupEmptyChildNamespaces: false</code>.</td><td><code>gateway.mjs</code>: middleware <code>adminNs</code>, <code>createCampusServer()</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-2-namespace">3.2</a></td></tr>
<tr><td>3 — Phòng tạm &amp; trần thiết bị</td><td>Chưa gắn 4 listener adapter; <code>disconnect</code> để trống khiến các Map phụ không bị xoá; <code>device:subscribe</code> chỉ đếm <code>added.length</code> theo từng lượt gọi thay vì đếm phòng <code>device:</code> đang có trên <code>socket.rooms</code>.</td><td><code>gateway.mjs</code>: hook adapter, dọn ở <code>disconnect</code>, <code>EVT.DEVICE_SUBSCRIBE</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-3-room-lifecycle">3.3</a></td></tr>
<tr><td>4 — Broadcast, volatile &amp; ack</td><td><code>lab:typing</code> dùng <code>io.to</code> (dội ngược người gửi); <code>.volatile</code> đặt nhầm lên chat thay vì con trỏ; khối <code>catch</code> trong <code>broadcastExamAlertWithPartialAck</code> gán cứng <code>responses: []</code> thay vì đọc <code>err.responses</code> (hoặc dùng dạng callback).</td><td><code>gateway.mjs</code>: <code>EVT.LAB_TYPING</code>, <code>sendLabMessage</code>, <code>sendBoardCursor</code>, <code>broadcastExamAlertWithPartialAck</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">3.4</a></td></tr>
<tr><td>5 — Tên event &amp; tên reserved</td><td><code>labJoin</code> phá chuẩn kebab-colon; hai tính năng dùng chung <code>'update'</code>; <code>'connect'</code> nằm trong 6 tên dành riêng của Socket.IO.</td><td><code>events.mjs</code>: bảng hằng <code>EVT</code></td><td><a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">3.5</a></td></tr>
</tbody>
</table>
<ul>
<li><strong>Trả lời 1:</strong> Dòng <code>sendToTAsInLab ro tin (nham union thanh intersection): {"A1":1,"B_TA":1,"C_TA":1,"D":0}</code> chứng tỏ lỗi nằm ở phép HỢP: cả <code>A1</code> (sinh viên thường trong <code>lab:42</code>) lẫn <code>C_TA</code> (trợ giảng ở <code>lab:99</code>) đều nhận tin, còn phép giao đúng chỉ được trúng <code>B_TA</code>. Việc lọc <code>socket.id</code> chỉ ảnh hưởng hàm liệt kê room, không làm đổi tập người nhận <code>EVT.LAB_TA_NOTICE</code>.</li>
<li><strong>Trả lời 2:</strong> Adapter của Socket.IO tự xoá room rỗng khỏi <code>adapter.rooms</code> (nên <code>adapterStudy=0</code>), nhưng hoàn toàn không đụng tới hai Map tự khai báo của ứng dụng (<code>studyState</code> và <code>hostByRoom</code>) — 51 mục rác chỉ biến mất khi bạn tự dọn trong <code>disconnect</code>.</li>
<li><strong>Trả lời 3:</strong> Đây là <strong>lỗi của mã khởi đầu</strong>, không phải giới hạn của Socket.IO. Ở Socket.IO 4.8.3 (<code>broadcast-operator.js:235-243</code>), <code>emitWithAck()</code> gán <code>err.responses = responses</code> trước khi reject — mã khởi đầu làm mất phản hồi chỉ vì <code>catch</code> gán cứng <code>responses: []</code>.</li>
</ul>
</details>
<p><strong>Đạt khi:</strong> Terminal in đúng <code>TONG KET CHAN DOAN: 5/5 nhom su co dang hong.</code>, bạn tự điền xong đủ 5 dòng bảng nguyên nhân gốc và tự trả lời đúng 3 câu hỏi chẩn đoán trước khi đối chiếu đáp án.</p>

<h4>Nhiệm vụ 2 — Tự viết script "Dự đoán → Chạy → Quan sát" để đo <code>socket.rooms</code>, <code>adapter.rooms</code> và <code>fetchSockets()</code></h4>
<p><strong>Vì sao làm bước này:</strong> Chương 3 nhấn mạnh kỹ năng <em>đo thật bằng mã</em> thay vì đoán mò. Ở Nhiệm vụ 1 mọi phép đo nằm sẵn trong tệp <code>kiem-thu.mjs</code> chỉ-đọc, bạn chưa tự gõ dòng mã client nào. Tự tay viết một script nhỏ khoảng 40 dòng sẽ giúp bạn nhìn tận mắt vòng đời tự nhiên của room tự động (<code>socket.id</code>), <code>adapter.rooms</code> và <code>fetchSockets()</code> khi hai client nối vào, tham gia phòng rồi lần lượt thoát ra.</p>
<p><strong>Bước A — Dự đoán TRƯỚC khi viết và chạy:</strong> Hãy ghi ra giấy câu trả lời dự đoán của bạn cho 4 câu hỏi sau:</p>
<ol>
<li>Client <code>An</code> vừa nối tới một server Socket.IO mới và chưa gọi <code>join</code> phòng nào. Giá trị <code>sAn.rooms.size</code> là <code>0</code> hay <code>1</code>?</li>
<li>Cả <code>An</code> và <code>Binh</code> cùng tham gia room <code>'lab:7'</code>. Khi đó <code>io.sockets.adapter.rooms</code> có tổng cộng bao nhiêu khoá?</li>
<li>Phép đo đồng bộ <code>io.sockets.adapter.rooms.get('lab:7')?.size</code> và phép đo bất đồng bộ <code>await io.in('lab:7').fetchSockets()</code> trả về gì ngay sau khi cả hai cùng vào phòng?</li>
<li><code>An</code> ngắt kết nối trước, rồi <code>Binh</code> ngắt kết nối sau. Đúng lúc nào thì <code>'lab:7'</code> mới biến mất khỏi <code>adapter.rooms</code>?</li>
</ol>
<p><strong>Bước B — Việc phải làm:</strong> Tạo mới tệp <code>chay/io-lab-3/khoi-dau/do-room.mjs</code> thực hiện đúng 4 yêu cầu sau:</p>
<ol>
<li>Khởi tạo một server Socket.IO gọn trên cổng <code>19169</code> (lưu <code>socket.data.label</code> từ <code>handshake.auth.label</code> và lắng nghe event <code>'lab:join'</code> kèm ack để đưa socket vào <code>lab:&lt;id&gt;</code>).</li>
<li>Tự kết nối hai client <code>socket.io-client</code> (<code>An</code> và <code>Binh</code>) qua WebSocket tới <code>http://127.0.0.1:19169</code>.</li>
<li>In ra bốn mốc quan sát (thay mã <code>socket.id</code> ngẫu nhiên bằng nhãn dễ đọc như <code>&lt;sid-An&gt;</code>, <code>&lt;sid-Binh&gt;</code> để tiện đối chiếu): (a) <code>socket.rooms</code> của <code>An</code> trước khi vào <code>lab:7</code>; (b) <code>socket.rooms</code> của cả hai, toàn bộ khoá + các khoá tuỳ biến của <code>adapter.rooms</code>, và đối chiếu <code>adapter.rooms.get('lab:7')?.size</code> với <code>await io.in('lab:7').fetchSockets()</code> sau khi cả hai vào <code>lab:7</code>; (c) <code>adapter.rooms</code> và <code>fetchSockets()</code> sau khi <code>An</code> thoát; (d) <code>adapter.rooms.size</code>, <code>has('lab:7')</code> và <code>fetchSockets()</code> sau khi <code>Binh</code> thoát.</li>
<li>Đóng sạch server trong khối <code>finally</code> để Node tự thoát với mã <code>0</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/do-room.mjs</code></pre>
<p><strong>Output mong đợi (đo thật bằng script lời giải):</strong></p>
<div class="out">=== NHIEM VU 2: DO THAT socket.rooms, adapter.rooms &amp; fetchSockets() ===
truoc khi join lab:7  -&gt; An socket.rooms.size=1 hasSelfSid=true rooms=["&lt;sid-An&gt;"]
sau khi join lab:7    -&gt; An rooms=["&lt;sid-An&gt;","lab:7"] | Binh rooms=["&lt;sid-Binh&gt;","lab:7"]
adapter.rooms (2 cli) -&gt; totalKeys=3 keys=["&lt;sid-An&gt;","&lt;sid-Binh&gt;","lab:7"] | customKeys=["lab:7"]
lab:7 members         -&gt; adapter.rooms.get('lab:7').size=2 | fetchSockets=["An","Binh"]
sau khi An thoat      -&gt; adapterKeys=["&lt;sid-Binh&gt;","lab:7"] | lab:7 size=1 | fetchSockets=["Binh"]
sau khi Binh thoat    -&gt; adapter.rooms.size=0 | has('lab:7')=false | fetchSockets=[]
KET QUA NHIEM VU 2: PASS</div>
<details><summary>Đối chiếu 4 dự đoán trước khi chạy</summary>
<ul>
<li><strong>Dự đoán 1:</strong> <code>1</code> (không bao giờ là <code>0</code> lúc đang kết nối) — mọi socket tự động vào một room riêng mang chính <code>socket.id</code> của nó (<code>hasSelfSid=true</code>).</li>
<li><strong>Dự đoán 2:</strong> <code>3</code> khoá trong <code>adapter.rooms</code>: <code>&lt;sid-An&gt;</code>, <code>&lt;sid-Binh&gt;</code> và <code>lab:7</code>. Chỉ có đúng <code>1</code> khoá (<code>lab:7</code>) là room tuỳ biến.</li>
<li><strong>Dự đoán 3:</strong> Cả hai cùng ra 2 thành viên: <code>adapter.rooms.get('lab:7').size=2</code> (đồng bộ, chỉ thấy trên worker hiện tại) và <code>fetchSockets</code> trả về 2 socket có nhãn <code>["An","Binh"]</code> (bất đồng bộ, chạy xuyên nhiều worker ở Chương 5).</li>
<li><strong>Dự đoán 4:</strong> Khi <code>An</code> thoát, <code>lab:7</code> vẫn tồn tại với kích thước <code>1</code> (còn <code>Binh</code>). Chỉ tới khi <code>Binh</code> (thành viên cuối cùng) thoát thì <code>adapter.rooms</code> mới tự xoá <code>lab:7</code> (<code>has('lab:7')=false</code>, <code>adapter.rooms.size=0</code>).</li>
</ul>
</details>
<p><strong>Đạt khi:</strong> Tệp <code>do-room.mjs</code> do bạn tự viết chạy trên cổng <code>19169</code>, in đủ 4 mốc đo khớp với các dự đoán trên và thoát sạch với mã <code>0</code>.</p>

<h4>Nhiệm vụ 3 — Làm chủ 4 pattern room, sửa nhầm UNION thành INTERSECTION và diệt gửi lặp tin</h4>
<p><strong>Vì sao làm bước này:</strong> Như <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">Bài 3.1</a> và <a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">Bài 3.4</a> đã chứng minh — và bạn vừa tự đo ở Nhiệm vụ 2 — room chỉ là thẻ chuỗi trên socket, mọi socket đều tự join room mang <code>socket.id</code> của chính nó, nối <code>.to(A).to(B)</code> luôn là <strong>phép hợp (union)</strong> chứ không phải phép giao (intersection), và phát 2 lượt emit vào 2 room chồng nhau sẽ gửi trùng tin (đúng sự cố commit <code>8a87e3298</code> ngày 14/10/2026 trên cuongthai.com).</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> và sửa bốn hàm đạt đúng kết quả sau:</p>
<ol>
<li><code>getCustomRooms(socket)</code>: trả về mảng đã sắp xếp chỉ gồm các room tuỳ biến của socket đó, loại bỏ room tự động mang chính <code>socket.id</code>.</li>
<li><code>getCustomAdapterRooms(io)</code>: trả về mảng đã sắp xếp chỉ gồm các tên room tuỳ biến trong adapter, bỏ qua mọi khoá đang trùng với ID của các socket đang kết nối.</li>
<li><code>sendLabMessageWithUserCopy(io, labId, userId, payload)</code>: gửi <code>EVT.LAB_MESSAGE</code> tới cả phòng lab lẫn phòng cá nhân của user trong <strong>đúng một lượt emit có khử trùng</strong>, sao cho sinh viên đang mở <code>lab:42</code> chỉ nhận đúng 1 bản thay vì 2 bản.</li>
<li><code>sendToTAsInLab(io, labId, payload)</code>: chỉ gửi <code>EVT.LAB_TA_NOTICE</code> tới những socket vừa ở trong <code>lab:&lt;labId&gt;</code> VÀ vừa có thẻ <code>role:ta</code> (phép giao thật sự), dùng truy vấn bất đồng bộ đi qua adapter (để chạy xuyên nhiều worker khi sang <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">Chương 5</a>), rồi trả về số lượng trợ giảng khớp.</li>
</ol>
<p>Chạy kiểm thử Nhiệm vụ 3:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===
socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]
adapter.rooms.get('lab:42').size = 2 | fetchSockets('lab:42') = ["A1","B_TA"]
adapter custom rooms (da loc sid) = ["lab:42","lab:99","role:ta","user:10","user:11","user:7","user:9"]
io.to('lab:42').to('role:ta') [UNION]       -&gt; {"A1":1,"B_TA":1,"C_TA":1,"D":0}
sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; {"A1":0,"B_TA":1,"C_TA":0,"D":0}
sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=1 B_TA=1
KET QUA NHIEM VU 3: PASS</div>
<p><strong>Đạt khi:</strong> In ra <code>socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]</code>, phép hợp trả <code>{"A1":1,"B_TA":1,"C_TA":1,"D":0}</code> còn phép giao chỉ gửi đúng trợ giảng trong phòng <code>{"A1":0,"B_TA":1,"C_TA":0,"D":0}</code>, <code>sendLabMessageWithUserCopy</code> đạt <code>A1=1 B_TA=1</code>, và kết thúc bằng <code>KET QUA NHIEM VU 3: PASS</code>.</p>

<h4>Nhiệm vụ 4 — Dựng bức tường cứng <code>/admin</code> và vá rò rỉ dynamic namespace</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-3-2-namespace">Bài 3.2</a> chỉ ra vì sao kho cuongthai.com (3.935 dòng, 8 tệp) dùng <strong>0 namespace</strong>: mọi tính năng người dùng dùng chung xác thực JWT nên tách bằng tiền tố room là đủ rẻ và gọn. Bạn chỉ tạo namespace khi cần <strong>bức tường cứng kiến trúc</strong> — như <code>/admin</code> dùng cơ chế xác thực hoàn toàn khác (<code>adminKey</code>), hoặc cô lập dữ liệu nhiều khách hàng (xem thêm <a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication 9.4 — Nhiều tenant</a>). Còn nếu dùng dynamic namespace (<code>io.of(/^&#92;/campus-&#92;d+$/)</code>) mà không dọn namespace con rỗng, kẻ xấu chỉ cần mở rồi đóng hàng chục nghìn đường dẫn <code>/campus-1</code>, <code>/campus-2</code>… là đủ đánh sập RAM server!</p>
<p><strong>Việc phải làm:</strong> Sửa <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> để đạt hai kết quả sau:</p>
<ol>
<li>Bảo vệ namespace <code>/admin</code> bằng middleware xác thực riêng trước handler <code>connection</code>: chỉ cho qua client gửi đúng <code>ADMIN_KEY</code> trong <code>handshake.auth</code> (và đánh dấu quyền quản trị lên <code>socket.data</code>); từ chối mọi client thiếu hoặc sai khoá với đúng thông điệp lỗi <code>'admin unauthorized'</code>.</li>
<li>Chỉnh <code>createCampusServer()</code> sao cho mặc định tự dọn các dynamic namespace con ngay khi socket cuối rời đi, trong khi vẫn cho phép caller ghi đè tuỳ chọn khi cần (để bộ kiểm thử đối chiếu trực tiếp hai chế độ có dọn và không dọn).</li>
</ol>
<p>Chạy kiểm thử Nhiệm vụ 4:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===
multiplexing '/' + '/admin': sameManager=true | sameEngineId=true | diffSocketId=true
auth '/admin' sai key      : connect_error "admin unauthorized"
namespace '/khong-ton-tai' : connect_error "Invalid namespace"
room 'lab:42' doc lap      : '/' size=1 | '/admin' size=1
emit '/' -&gt; root=1 admin=0 | emit '/admin' -&gt; root=1 admin=1
dynamic /campus-* (200 roi): cleanup=false -&gt; 1 -&gt; 201 ns | mac dinh createCampusServer -&gt; 1 -&gt; 1 ns
KET QUA NHIEM VU 4: PASS</div>
<p>Hãy đọc kỹ ba bằng chứng thật vừa đo được: (1) <code>sameManager=true | sameEngineId=true | diffSocketId=true</code> — nối cùng lúc tới <code>/</code> và <code>/admin</code> dùng chung ĐÚNG MỘT đường ống WebSocket của Engine.IO nhưng tách riêng <code>socket.id</code>; (2) room <code>lab:42</code> ở <code>/</code> và <code>lab:42</code> ở <code>/admin</code> nằm ở hai Map hoàn toàn độc lập, emit không bao giờ vượt tường; (3) sau khi 200 cơ sở rời hết, tắt dọn để lại <code>201</code> namespace kẹt trong RAM còn bật cơ chế tự dọn hạ sạch về <code>1</code> (khi vận hành thật, bạn theo dõi rò rỉ bộ nhớ bằng chỉ số heap/RSS ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2</a>).</p>
<p><strong>Đạt khi:</strong> Client không có <code>adminKey</code> bị chặn bằng <code>connect_error "admin unauthorized"</code>, namespace chưa khai báo trả <code>"Invalid namespace"</code>, dynamic namespace sau 200 lượt vào-ra quay về <code>1 -&gt; 1 ns</code>, và in <code>KET QUA NHIEM VU 4: PASS</code>.</p>

<h4>Nhiệm vụ 5 — Bắt vòng đời room của adapter, dọn side-state phòng tạm và vá trần <code>device:</code> theo socket</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-3-3-room-lifecycle">Bài 3.3</a> làm rõ hai quy luật sống còn: room tự tạo ở lần <code>join</code> đầu và tự biến mất ở lần <code>leave</code> cuối (adapter phát đủ 4 event <code>create-room</code>, <code>join-room</code>, <code>leave-room</code>, <code>delete-room</code>), <strong>nhưng adapter không bao giờ dọn các Map trạng thái phụ của app bạn</strong> (<code>studyState</code>, <code>hostByRoom</code>). Ngoài ra, Socket.IO mặc định KHÔNG giới hạn số room một socket được vào — nếu bạn chỉ kiểm độ dài mảng trong từng lượt gọi <code>device:subscribe</code> (giống lỗi thật <code>e9ed78dc6</code> ngày 01/11/2026 trên cuongthai.com), một kẻ xấu có thể gọi lặp để nhồi 100.000 room vào một socket (+23,6 MB bộ nhớ đo ở Bài 3.3).</p>
<p><strong>Việc phải làm:</strong> Sửa <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> để đạt ba kết quả sau:</p>
<ol>
<li>Lắng nghe đủ bốn sự kiện vòng đời room trên adapter của namespace gốc <code>/</code>. Với mọi room có tiền tố <code>'track:'</code>, ghi nhận vào mảng <code>lifecycleLog</code> theo mẫu <code>&lt;event&gt; &lt;room&gt;</code> cho sự kiện cấp phòng (<code>create-room</code>, <code>delete-room</code>) và <code>&lt;event&gt; &lt;room&gt; (&lt;label&gt;)</code> cho sự kiện cấp socket (<code>join-room</code>, <code>leave-room</code>).</li>
<li>Khi một chủ phòng ngắt kết nối, đóng sạch mọi phòng <code>study:</code> do socket đó làm host theo đúng thứ tự: báo trước cho các khách còn lại bằng <code>EVT.STUDY_CLOSED</code> (<code>{ studyId, reason: 'host-left' }</code>), ép tất cả thành viên còn lại rời khỏi phòng, rồi xoá mục tương ứng khỏi cả <code>hostByRoom</code> lẫn <code>studyState</code>. (Có thể thêm handler <code>EVT.STUDY_CLOSE</code> khi host chủ động đóng.) <em>Hãy suy nghĩ kỹ cách tìm các phòng do socket vừa ngắt kết nối làm host — nhớ kiểm tra trạng thái của <code>socket.rooms</code> lúc <code>disconnect</code> chạy!</em></li>
<li>Siết trần <code>MAX_DEVICE_ROOMS</code> (5) trong <code>EVT.DEVICE_SUBSCRIBE</code> tính theo <strong>tổng số phòng <code>device:</code> trên mỗi socket qua mọi lượt gọi</strong> thay vì theo từng lượt gọi riêng lẻ: đếm số phòng <code>device:</code> socket đang tham gia sẵn, bỏ qua thiết bị đã đăng ký rồi, từ chối mọi ID mới khi đã chạm trần 5 và trả đúng <code>added</code>, <code>rejected</code>, <code>totalDeviceRooms</code> qua ack.</li>
</ol>
<p>Chạy kiểm thử Nhiệm vụ 5:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===
adapter events (track:demo): create-room track:demo -&gt; join-room track:demo (S1) -&gt; join-room track:demo (S2) -&gt; leave-room track:demo (S1) -&gt; leave-room track:demo (S2) -&gt; delete-room track:demo
emit/leave race            : client nhan ["A:emit-roi-leave"]
host roi phong tam         : guestClosedReason=host-left | roomStillExists=false
sau 50 host vao roi roi    : adapter study:=0 | studyState=0 | hostByRoom=0
device:subscribe (4 + 4)   : luot1 added=4 | luot2 added=1 rejected=3 | tong tren socket=5/5
KET QUA NHIEM VU 5: PASS</div>
<p>Để ý thêm dòng <code>emit/leave race</code>: khi server vừa <code>emit</code> tới <code>race:A</code> rồi gọi ngay <code>s1.leave('race:A')</code> đồng bộ, client vẫn nhận <code>"A:emit-roi-leave"</code> vì gói tin đã được xếp vào hàng đợi I/O trước khi <code>leave()</code> chạy; chỉ khi <code>leave()</code> trước rồi mới <code>emit</code> thì gói mới không tới. Và sau 50 lượt host tạo phòng tạm rồi rớt mạng, <code>studyState=0 | hostByRoom=0</code> — không rò một mục nào!</p>
<p><strong>Đạt khi:</strong> 6 bước sự kiện adapter khớp đúng thứ tự, khách nhận <code>host-left</code> và phòng biến mất, 50 host vào-ra kết thúc với <code>studyState=0 | hostByRoom=0</code>, <code>device:subscribe (4 + 4)</code> chỉ nhận <code>4 + 1 = 5/5</code> và từ chối <code>3</code>, cùng dòng <code>KET QUA NHIEM VU 5: PASS</code>.</p>

<h4>Nhiệm vụ 6 — Làm chủ 8 biến thể broadcast, đặt đúng chỗ <code>volatile</code> và giữ ack cục bộ khi timeout</h4>
<p><strong>Vì sao làm bước này:</strong> Chọn nhầm một modifier trong bốn loại <code>to</code>, <code>in</code>, <code>except</code>, <code>volatile</code> là nguồn sinh ra những lỗi khó chịu nhất vì chạy thử một mình ở máy dev thì thấy bình thường, lên production mới vỡ (<a href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast">Bài 3.4</a>). <code>io.to</code> dội ngược lại người gửi; <code>socket.to</code> chỉ bỏ qua 1 socket gửi chứ vẫn tới tab thứ 2 của cùng user (<code>A2</code>); muốn bỏ mọi tab của user phải loại trừ room cá nhân của user đó; <code>volatile</code> vứt gói ngay khi transport đang bận ghi (kể cả mạng khoẻ!); và khi broadcast ack bị timeout trên Socket.IO 4.8.3, <code>emitWithAck()</code> tuy reject nhưng VẪN gắn các phản hồi đã kịp về vào <code>err.responses</code> (<code>broadcast-operator.js:235-243</code>) — nên việc mất phản hồi ở mã khởi đầu là lỗi xử lý <code>catch</code> của ứng dụng chứ không phải giới hạn của Socket.IO.</p>
<p><strong>Việc phải làm:</strong> Sửa <code>chay/io-lab-3/khoi-dau/gateway.mjs</code> để đạt bốn kết quả sau:</p>
<ol>
<li>Sửa <code>EVT.LAB_TYPING</code>: hỗ trợ thêm cờ tuỳ chọn <code>excludeAllMyTabs</code> (mặc định <code>false</code>). Khi <code>false</code>, phát tới phòng lab nhưng loại trừ chính socket đang gửi (<code>A1</code>); khi <code>true</code>, phát tới phòng lab nhưng loại trừ <em>tất cả</em> các tab của user đang gửi (cả <code>A1</code> lẫn <code>A2</code>).</li>
<li>Sửa <code>sendLabMessage(io, labId, payload)</code>: bảo đảm tin nhắn chat được giao đủ khi bắn dồn 200 tin liên tiếp (không rớt tin nào).</li>
<li>Sửa <code>sendBoardCursor(socket, labId, point)</code>: đánh dấu khung toạ độ con trỏ tần số cao là loại có thể bỏ qua khi đường truyền đang bận ghi để không dồn ứ khung cũ.</li>
<li>Sửa <code>broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400)</code>: khi 1 trong 3 tab im lặng gây timeout, trả về <code>timedOut: true</code> kèm đúng mảng phản hồi đã kịp về (<code>["A1-ok", "A2-ok"]</code>) thay vì mảng rỗng. Bạn có thể làm bằng cách đọc <code>err.responses</code> ngay trong khối <code>catch</code> của <code>emitWithAck()</code>, HOẶC dùng dạng callback <code>(err, responses) =&gt; ...</code> như một cách tương đương gọn hơn (Chương 6 — <a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">Bài 6.2</a> — sẽ đi sâu vào ack + thử lại).</li>
</ol>
<p>Chạy kiểm thử Nhiệm vụ 6:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 6</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===
  1 io.emit                            A1:1 A2:1 B:1 C:1
  2 io.to('lab:42')                    A1:1 A2:1 B:1 C:0
  3 io.to('lab:42').to('user:7')       A1:1 A2:1 B:1 C:0
  4 socket.emit (A1)                   A1:1 A2:0 B:0 C:0
  5 socket.to('lab:42') (A1)           A1:0 A2:1 B:1 C:0
  6 socket.broadcast.emit (A1)         A1:0 A2:1 B:1 C:1
  7 io.to('lab:42').except('user:7')   A1:0 A2:0 B:1 C:0
  8 io.to('lab:42').except(sid_A2)     A1:1 A2:0 B:1 C:0
lab:typing (socket.to)     -&gt; A1:0 A2:1 B:1 C:0
lab:typing (except user:7) -&gt; A1:0 A2:0 B:1 C:0
burst 200 tin: lab:message=200/200 (khong volatile) | board:cursor=1/200 (volatile, drop khi ban)
exam:alert timeout 350ms   : emitWithAck threw=true err.responses=["A1-ok","A2-ok"] | helper timedOut=true responses=["A1-ok","A2-ok"]
KET QUA NHIEM VU 6: PASS</div>
<p><em>Lưu ý sai khác theo máy:</em> Đo trên máy soạn (macOS arm64, Node 26.8.1), <code>board:cursor</code> nhận <code>1/200</code> khi bắn dồn 200 khung <code>volatile</code> liên tiếp. Máy bạn có thể khác ở con số <code>board:cursor</code> (ví dụ <code>1/200</code> tới vài khung tuỳ tốc độ bộ đệm TCP), nhưng luôn nhỏ hơn 200; điều kiện đạt chỉ yêu cầu <code>lab:message=200/200</code> và <code>board:cursor &lt; 200</code>. Nếu máy bạn ra <code>200/200</code> thì chạy lại một lần, hoặc xem lại bước thêm <code>.volatile</code> trong <code>sendBoardCursor()</code>.</p>
<p><strong>Đạt khi:</strong> Đủ 8 dòng ma trận khớp chính xác, <code>lab:typing</code> trả <code>A1:0 A2:1 B:1 C:0</code> (loại 1 socket) và <code>A1:0 A2:0 B:1 C:0</code> (loại mọi tab), <code>lab:message=200/200</code> còn <code>board:cursor &lt; 200</code>, cả <code>err.responses</code> của <code>emitWithAck</code> lẫn hàm của bạn giữ đủ <code>["A1-ok","A2-ok"]</code>, và in <code>KET QUA NHIEM VU 6: PASS</code>.</p>

<h4>Nhiệm vụ 7 — Chuẩn hoá tên event <code>&lt;feature&gt;:&lt;verb&gt;</code>, đo 6 tên reserved + Manager reconnect và nghiệm thu tổng</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi tên event trong một namespace dùng chung một không gian chuỗi phẳng và Socket.IO không kiểm kiểu lúc chạy (<a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">Bài 3.5</a>). Đặt tên chung chung kiểu <code>'update'</code> sẽ làm các tính năng đụng payload và văng <code>TypeError</code>; đặt camelCase làm gãy quy ước <code>grep</code>; phát một trong <strong>6 tên reserved</strong> sẽ ném lỗi ngay lập tức; và nghe <code>socket.on('reconnect')</code> phía client sẽ không bao giờ chạy khi nối lại thật vì từ v3/v4 sự kiện đó nằm trên Manager (<code>socket.io.on('reconnect')</code>). (Khi viết TypeScript thật, bạn kết hợp <code>as const</code> với kiểu <code>Server&lt;ClientToServer, ServerToClient&gt;</code> — xem <a href="/courses/typescript/learn?lessonSlug=typescript-2-4-literal-as-const">TypeScript 2.4</a>.)</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-3/khoi-dau/events.mjs</code> và chuẩn hoá toàn bộ bảng <code>EVT</code> sao cho mọi giá trị đều tuân thủ quy ước <code>&lt;feature&gt;:&lt;verb&gt;</code> (chữ thường, gạch ngang, phân tách bằng <code>:</code>), không có hai tính năng độc lập nào trùng tên nhau (phản ứng bài đăng vs cập nhật trạng thái online) và không tên nào chạm vào 6 tên dành riêng trong <code>RESERVED_EVENTS</code>.</p>
<p>Chạy kiểm thử Nhiệm vụ 7 rồi chạy nghiệm thu toàn bài:</p>
<pre><code class="language-bash">node chay/io-lab-3/khoi-dau/kiem-thu.mjs 7
node chay/io-lab-3/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 7):</strong></p>
<div class="out">=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===
EVT registry (16 ten): unique=16 | invalid=[] | reservedHit=[]
post:reacted + presence:update: log=["post:7=12","presence:9=online"] | errors=[]
emit EVT.LAB_CONNECT ("lab:connect") -&gt; OK
6 ten reserved NEM LOI        : connect, connect_error, disconnect, disconnecting, newListener, removeListener
5 ten thuong GUI DUOC         : error, ping, pong, reconnect, lab:connect
sau restart server cung cong  : socket.on('reconnect')=0 | socket.io.on('reconnect')=1
KET QUA NHIEM VU 7: PASS</div>
<p><strong>Output mong đợi (Nghiệm thu toàn bài <code>all</code>):</strong></p>
<div class="out">=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===
socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]
adapter.rooms.get('lab:42').size = 2 | fetchSockets('lab:42') = ["A1","B_TA"]
adapter custom rooms (da loc sid) = ["lab:42","lab:99","role:ta","user:10","user:11","user:7","user:9"]
io.to('lab:42').to('role:ta') [UNION]       -&gt; {"A1":1,"B_TA":1,"C_TA":1,"D":0}
sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; {"A1":0,"B_TA":1,"C_TA":0,"D":0}
sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=1 B_TA=1
KET QUA NHIEM VU 3: PASS

=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===
multiplexing '/' + '/admin': sameManager=true | sameEngineId=true | diffSocketId=true
auth '/admin' sai key      : connect_error "admin unauthorized"
namespace '/khong-ton-tai' : connect_error "Invalid namespace"
room 'lab:42' doc lap      : '/' size=1 | '/admin' size=1
emit '/' -&gt; root=1 admin=0 | emit '/admin' -&gt; root=1 admin=1
dynamic /campus-* (200 roi): cleanup=false -&gt; 1 -&gt; 201 ns | mac dinh createCampusServer -&gt; 1 -&gt; 1 ns
KET QUA NHIEM VU 4: PASS

=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===
adapter events (track:demo): create-room track:demo -&gt; join-room track:demo (S1) -&gt; join-room track:demo (S2) -&gt; leave-room track:demo (S1) -&gt; leave-room track:demo (S2) -&gt; delete-room track:demo
emit/leave race            : client nhan ["A:emit-roi-leave"]
host roi phong tam         : guestClosedReason=host-left | roomStillExists=false
sau 50 host vao roi roi    : adapter study:=0 | studyState=0 | hostByRoom=0
device:subscribe (4 + 4)   : luot1 added=4 | luot2 added=1 rejected=3 | tong tren socket=5/5
KET QUA NHIEM VU 5: PASS

=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===
  1 io.emit                            A1:1 A2:1 B:1 C:1
  2 io.to('lab:42')                    A1:1 A2:1 B:1 C:0
  3 io.to('lab:42').to('user:7')       A1:1 A2:1 B:1 C:0
  4 socket.emit (A1)                   A1:1 A2:0 B:0 C:0
  5 socket.to('lab:42') (A1)           A1:0 A2:1 B:1 C:0
  6 socket.broadcast.emit (A1)         A1:0 A2:1 B:1 C:1
  7 io.to('lab:42').except('user:7')   A1:0 A2:0 B:1 C:0
  8 io.to('lab:42').except(sid_A2)     A1:1 A2:0 B:1 C:0
lab:typing (socket.to)     -&gt; A1:0 A2:1 B:1 C:0
lab:typing (except user:7) -&gt; A1:0 A2:0 B:1 C:0
burst 200 tin: lab:message=200/200 (khong volatile) | board:cursor=1/200 (volatile, drop khi ban)
exam:alert timeout 350ms   : emitWithAck threw=true err.responses=["A1-ok","A2-ok"] | helper timedOut=true responses=["A1-ok","A2-ok"]
KET QUA NHIEM VU 6: PASS

=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===
EVT registry (16 ten): unique=16 | invalid=[] | reservedHit=[]
post:reacted + presence:update: log=["post:7=12","presence:9=online"] | errors=[]
emit EVT.LAB_CONNECT ("lab:connect") -&gt; OK
6 ten reserved NEM LOI        : connect, connect_error, disconnect, disconnecting, newListener, removeListener
5 ten thuong GUI DUOC         : error, ping, pong, reconnect, lab:connect
sau restart server cung cong  : socket.on('reconnect')=0 | socket.io.on('reconnect')=1
KET QUA NHIEM VU 7: PASS

=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
<p><strong>Đạt khi:</strong> Nhiệm vụ 7 xác nhận đủ 16/16 tên hợp lệ không trùng, 0 lỗi đụng payload, đúng 6 tên reserved ném lỗi vs 5 tên thường gửi được, <code>socket.on('reconnect')=0 | socket.io.on('reconnect')=1</code>, và chạy <code>all</code> in <code>=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</code> với mã thoát <code>0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>io.to(A).to(B)</code> là "ở A VÀ ở B", hoặc bắn hai lệnh emit rời cho hai room chồng nhau.</strong> Trong Socket.IO, nối nhiều <code>.to()</code> LUÔN là <strong>phép hợp (union)</strong> — ai ở A HOẶC B đều nhận đúng một lần. Tưởng đó là phép giao sẽ làm lộ tin mật của trợ giảng/admin sang toàn bộ phòng học. Ngược lại, tách thành hai lệnh <code>io.to(A).emit(...)</code> rồi <code>io.to(B).emit(...)</code> lại làm mất cơ chế khử trùng của Socket.IO, khiến người nằm ở cả hai room nhận tin nhắn HAI LẦN (đúng sự cố 14/10/2026 commit <code>8a87e3298</code> trên cuongthai.com). Cách tránh: dùng một lệnh mảng <code>io.to([A, B]).emit(...)</code> cho phép hợp, và dùng <code>await io.in(A).fetchSockets()</code> + lọc <code>s.rooms.has(B)</code> cho phép giao.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng Socket.IO tự dọn trạng thái app, giữ nguyên <code>socket.rooms</code> trong <code>disconnect</code>, hoặc tự giới hạn số room mỗi socket.</strong> Khi socket cuối rời khỏi phòng tạm, adapter chỉ xoá tên phòng trong <code>adapter.rooms</code> và phát <code>delete-room</code> — nó không biết gì về các Map <code>studyState</code> hay <code>hostByRoom</code> của bạn nên bộ nhớ cứ phình dần tới lúc sập OOM. Nguy hiểm hơn, vào lúc <code>socket.on('disconnect')</code> chạy thì <code>socket.rooms</code> <strong>đã rỗng</strong> (khác với <code>disconnecting</code>), nên duyệt <code>socket.rooms</code> trong <code>disconnect</code> sẽ không thấy phòng nào! Hãy luôn tra phòng do host giữ qua Map chỉ mục riêng (<code>hostByRoom</code>) theo <code>socket.id</code>. Tương tự, nếu chỉ kiểm độ dài mảng trong từng lượt gọi <code>subscribe</code> mà không đếm tổng room có tiền tố đó trong <code>socket.rooms</code> (lỗi commit <code>e9ed78dc6</code> trên cuongthai.com), kẻ xấu chỉ cần gọi lặp để nhồi 100.000 room vào một kết nối.</p></div>
<ul>
<li><strong>Kiểm tra <code>if (socket.rooms.size === 0)</code> để xem socket đã rời hết phòng chưa:</strong> Triệu chứng: nhánh <code>if</code> không bao giờ chạy. Nguyên nhân: mọi socket đều tự động ở trong room mang chính <code>socket.id</code> của nó nên <code>size &gt;= 1</code> suốt lúc đang kết nối. Cách sửa: luôn lọc bỏ <code>socket.id</code> hoặc đếm theo tiền tố (<code>r.startsWith('lab:')</code>).</li>
<li><strong>Tạo một namespace cho mỗi phòng chat (<code>io.of('/lab-42')</code>) hoặc quên bật dọn dynamic namespace:</strong> Triệu chứng: RAM tăng tuyến tính theo số phòng đã từng tạo và hạ tầng test phình gấp nhiều lần. Nguyên nhân: namespace là bức tường cấp kết nối và mặc định namespace con tạo động không bao giờ tự xoá khỏi <code>io._nsps</code>. Cách sửa: dùng room trên <code>/</code> để chia theo tài nguyên; chỉ tạo namespace khi khác cơ chế auth hoặc tách tenant cứng, và nhớ bật <code>cleanupEmptyChildNamespaces: true</code> (4.6+) cho dynamic namespace.</li>
<li><strong>Gắn <code>.volatile</code> cho tin nhắn chat hoặc thông báo quan trọng:</strong> Triệu chứng: test chậm từng tin một ở máy cá nhân không thấy lỗi, nhưng chạy thật lúc đông người hoặc mạng chập chờn thì mất tin không báo lỗi. Nguyên nhân: <code>volatile</code> vứt gói ngay lập tức bất cứ khi nào transport đang bận ghi. Cách sửa: chỉ dùng <code>.volatile</code> cho dữ liệu tần số cao, khung mới thay khung cũ (con trỏ chuột, thanh cuộn, nhịp telemetry).</li>
<li><strong>Gán cứng <code>responses: []</code> trong khối <code>catch</code> khi <code>emitWithAck()</code> bị timeout:</strong> Triệu chứng: tưởng nhầm Socket.IO vứt hết các phản hồi đã kịp về trước mốc timeout. Nguyên nhân: ở Socket.IO 4.8.3, <code>emitWithAck()</code> đã gán sẵn mảng phản hồi vào <code>err.responses</code> trước khi reject. Cách sửa: đọc <code>err.responses</code> trong <code>catch</code>, hoặc dùng dạng callback <code>(err, responses) =&gt; ...</code> tương đương.</li>
<li><strong>Viết <code>socket.on('reconnect', ...)</code> ở client:</strong> Triệu chứng: hàm đồng bộ lại dữ liệu sau khi server khởi động lại không bao giờ được gọi. Nguyên nhân: từ Socket.IO v3 trở đi, sự kiện <code>reconnect</code> chuyển sang Manager (<code>socket.io</code>), còn <code>'reconnect'</code> trên <code>socket</code> chỉ là một tên event tự đặt bình thường. Cách sửa: nghe <code>socket.io.on('reconnect', ...)</code> (hoặc đồng bộ lại ngay trong <code>socket.on('connect', ...)</code>).</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự suy nghĩ và sửa trước. Chỉ mở từng tầng gợi ý một khi thật sự kẹt:</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 2–7</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Trong <code>do-room.mjs</code>, lấy socket phía server qua <code>io.sockets.sockets.get(client.id)</code> ngay sau khi client nối xong. Sau mỗi lần gọi <code>client.close()</code>, chờ khoảng 80ms trước khi đọc <code>adapter.rooms</code> để server xử lý xong khung đóng.</li>
<li><strong>Nhiệm vụ 3:</strong> Mã phòng tự động của một socket chính là <code>socket.id</code>; tập mọi socket đang nối của server nằm trong Map <code>io.sockets.sockets</code>. Truyền mảng tên room vào <code>io.to([...])</code> sẽ phát một lượt duy nhất có khử trùng. Để lấy phép giao hai room, hãy lấy danh sách socket của room thứ nhất trước rồi lọc những socket có mặt ở room thứ hai.</li>
<li><strong>Nhiệm vụ 4:</strong> Middleware của namespace gắn trực tiếp lên đối tượng trả về từ <code>io.of('/admin')</code>, KHÔNG gắn lên <code>io.use()</code>. Cơ chế tự dọn dynamic namespace chỉ là một tuỳ chọn boolean trong <code>new Server(port, { ... })</code>.</li>
<li><strong>Nhiệm vụ 5:</strong> Các sự kiện vòng đời room nằm trên <code>io.of('/').adapter</code>. Ở <code>disconnect</code>, <strong><code>socket.rooms</code> đã rỗng</strong> — hãy tra <code>hostByRoom</code> theo <code>socket.id</code>, rồi tách <code>studyId</code> bằng cách cắt bỏ tiền tố <code>'study:'</code>. Khi đóng phòng tạm, PHẢI phát <code>EVT.STUDY_CLOSED</code> TRƯỚC khi ép khách rời phòng — nếu đuổi khách ra trước rồi mới emit thì không ai nhận được thông báo đóng phòng!</li>
<li><strong>Nhiệm vụ 6:</strong> Phân biệt <code>socket.to(room)</code> (bỏ qua 1 socket gửi) với <code>io.to(room).except('user:' + userId)</code> (bỏ qua mọi tab của user đó). Với ack có timeout trên Socket.IO 4.8.3, <strong>cả hai dạng đều giữ được phản hồi một phần</strong>: <code>err.responses</code> trong <code>catch</code> với <code>emitWithAck()</code>, hoặc tham số thứ hai <code>responses</code> với dạng callback <code>(err, responses) =&gt; ...</code>.</li>
<li><strong>Nhiệm vụ 7:</strong> Đọc biểu thức <code>EVENT_CONVENTION_RE</code> trong <code>events.mjs</code> — mọi giá trị trong <code>EVT</code> phải là chữ thường gạch ngang ngăn bởi dấu <code>:</code>, không trùng nhau và không rơi vào <code>RESERVED_EVENTS</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Khung API chuẩn cho các đoạn dễ vướng</summary>
<ul>
<li><strong>Lọc <code>socket.id</code>, gộp emit và tính phép giao (Nhiệm vụ 3):</strong><br>
<code>[...socket.rooms].filter((r) =&gt; r !== socket.id).sort()</code><br>
<code>[...io.sockets.adapter.rooms.keys()].filter((name) =&gt; !io.sockets.sockets.has(name)).sort()</code><br>
<code>io.to([roomKey.lab(labId), roomKey.user(userId)]).emit(EVT.LAB_MESSAGE, payload)</code><br>
<code>const inLab = await io.in(roomKey.lab(labId)).fetchSockets();</code><br>
<code>const taSockets = inLab.filter((s) =&gt; s.rooms.has(roomKey.role('ta')));</code><br>
<code>if (taSockets.length &gt; 0) io.to(taSockets.map((s) =&gt; s.id)).emit(EVT.LAB_TA_NOTICE, payload);</code></li>
<li><strong>Tìm phòng do host tạo trong <code>disconnect</code> (Nhiệm vụ 5):</strong> Vì <code>socket.rooms</code> đã rỗng khi <code>disconnect</code> chạy, hãy tra từ <code>hostByRoom</code>:<br>
<code>const hosted = [...hostByRoom.entries()].filter(([, sid]) =&gt; sid === socket.id).map(([room]) =&gt; room);</code><br>
Bên trong <code>closeStudyRoom(roomName, reason)</code>, suy ra <code>const studyId = roomName.slice('study:'.length);</code>, phát <code>EVT.STUDY_CLOSED</code>, ép khách rời bằng <code>fetchSockets()</code> + <code>s.leave(roomName)</code>, rồi xoá khỏi <code>hostByRoom</code> và <code>studyState</code>.</li>
<li><strong>Trần phòng <code>device:</code> theo socket (Nhiệm vụ 5):</strong> Đếm trước bằng <code>for (const r of socket.rooms) if (r.startsWith('device:')) currentCount += 1;</code>, bỏ qua thiết bị đã có sẵn trong <code>socket.rooms</code>, rồi kiểm tra <code>if (currentCount &gt;= MAX_DEVICE_ROOMS)</code> bên trong vòng lặp.</li>
<li><strong>Giữ phản hồi một phần khi ack timeout (Nhiệm vụ 6) — hai cách tương đương:</strong><br>
<em>Cách A (<code>emitWithAck</code> + <code>err.responses</code>):</em> trong khối <code>catch (err)</code> trả về <code>{ timedOut: true, errorMessage: err.message, responses: Array.isArray(err.responses) ? err.responses : [] }</code>.<br>
<em>Cách B (dạng callback):</em> bọc <code>io.to(room).timeout(timeoutMs).emit(EVT.EXAM_ALERT, payload, (err, responses) =&gt; resolve({ timedOut: Boolean(err), errorMessage: err ? err.message : null, responses: Array.isArray(responses) ? responses : [] }))</code> trong <code>new Promise((resolve) =&gt; { ... })</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Danh sách sửa cụ thể gần lời giải</summary>
<ul>
<li><code>do-room.mjs</code> (Nhiệm vụ 2): mở <code>new Server(19169)</code>, xử lý <code>'lab:join'</code> có ack, nối hai client <code>clientIo</code> kèm <code>auth: { label }</code>, in 4 mốc đo (trước join, sau khi cả hai join kèm <code>adapter.rooms.get('lab:7')?.size</code> và <code>await io.in('lab:7').fetchSockets()</code>, sau khi client 1 thoát, sau khi client 2 thoát), rồi <code>io.close()</code> trong <code>finally</code>.</li>
<li><code>gateway.mjs</code> Nhiệm vụ 3: lọc <code>r !== socket.id</code> trong <code>getCustomRooms</code>; lọc <code>!io.sockets.sockets.has(name)</code> trong <code>getCustomAdapterRooms</code>; gộp 2 lệnh emit trong <code>sendLabMessageWithUserCopy</code> thành <code>io.to([roomKey.lab(labId), roomKey.user(userId)]).emit(...)</code>; lọc <code>fetchSockets()</code> trong <code>sendToTAsInLab</code> và trả về <code>taSockets.length</code>.</li>
<li><code>gateway.mjs</code> Nhiệm vụ 4: thêm <code>adminNs.use((socket, next) =&gt; { if (socket.handshake.auth?.adminKey !== ADMIN_KEY) return next(new Error('admin unauthorized')); socket.data.isAdmin = true; return next(); })</code> và đổi mặc định <code>cleanup = true</code> trong <code>createCampusServer</code>.</li>
<li><code>gateway.mjs</code> Nhiệm vụ 5: nghe <code>['create-room', 'join-room', 'leave-room', 'delete-room']</code> trên <code>io.of('/').adapter</code>; viết <code>closeStudyRoom</code> và gọi trong <code>socket.on('disconnect', async () =&gt; ...)</code> bằng cách tra <code>hostByRoom</code>; đếm các room <code>device:</code> hiện có trên <code>socket.rooms</code>.</li>
<li><code>gateway.mjs</code> Nhiệm vụ 6: gỡ <code>.volatile</code> ở <code>sendLabMessage</code>, thêm <code>.volatile</code> ở <code>sendBoardCursor</code>, tách nhánh <code>socket.to(room)</code> và <code>io.to(room).except(roomKey.user(userId))</code> trong <code>EVT.LAB_TYPING</code>, và trả về <code>Array.isArray(err.responses) ? err.responses : []</code> trong <code>broadcastExamAlertWithPartialAck</code> (hoặc dùng dạng callback tương đương).</li>
<li><code>events.mjs</code> Nhiệm vụ 7: đổi <code>LAB_JOIN: 'lab:join'</code>, <code>POST_REACTED: 'post:reacted'</code>, <code>PRESENCE_UPDATE: 'presence:update'</code>, <code>LAB_CONNECT: 'lab:connect'</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Tái hiện 5 sự cố, điền bảng nguyên nhân gốc &amp; trả lời câu hỏi chẩn đoán</td><td>1</td><td><code>node chay/io-lab-3/khoi-dau/kiem-thu.mjs diagnose</code> báo 5/5 nhóm hỏng; bảng &amp; 3 câu hỏi khớp đáp án.</td></tr>
<tr><td>Nhiệm vụ 2 — Tự viết &amp; chạy <code>do-room.mjs</code> (2 client join <code>lab:7</code>) và kiểm chứng dự đoán</td><td>1</td><td><code>node chay/io-lab-3/khoi-dau/do-room.mjs</code> in đủ 4 mốc (<code>socket.rooms</code>, <code>adapter.rooms</code>, <code>fetchSockets()</code>) và thoát mã <code>0</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — 4 pattern room, lọc <code>socket.id</code>, phép giao &amp; gộp 1 lượt emit</td><td>2</td><td><code>kiem-thu.mjs 3</code> in <code>PASS</code>: <code>customRooms=["user:11"]</code>, phép giao chỉ trúng <code>B_TA</code>, <code>A1=1 B_TA=1</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Tường cứng <code>/admin</code>, chứng minh ghép kênh &amp; dọn dynamic namespace</td><td>1.5</td><td><code>kiem-thu.mjs 4</code> in <code>PASS</code>: chặn bằng <code>admin unauthorized</code>, <code>sameEngineId=true</code>, dynamic namespace về <code>1 -&gt; 1 ns</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — 4 event vòng đời adapter, dọn <code>studyState</code> &amp; trần <code>device:</code> theo socket</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> in <code>PASS</code>: đủ 6 bước adapter, <code>studyState=0 | hostByRoom=0</code> sau 50 host, <code>device:</code> chặn đúng <code>5/5</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — 8 biến thể broadcast, vá tab loop, đặt đúng <code>volatile</code> &amp; ack cục bộ (<code>err.responses</code> hoặc callback)</td><td>2</td><td><code>kiem-thu.mjs 6</code> in <code>PASS</code>: khớp 8/8 dòng ma trận, <code>lab:message=200/200</code>, <code>board:cursor &lt; 200</code>, giữ đủ phản hồi <code>["A1-ok","A2-ok"]</code>.</td></tr>
<tr><td>Nhiệm vụ 7 — Chuẩn <code>&lt;feature&gt;:&lt;verb&gt;</code>, đo 6 tên reserved, Manager reconnect &amp; xanh 5/5</td><td>1</td><td><code>kiem-thu.mjs 7</code> và <code>kiem-thu.mjs all</code> thoát mã <code>0</code>, in <code>5/5 nhiem vu PASS</code>, không còn tiến trình treo.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Nghiệm thu tổng xanh 100%, mọi cổng nằm gọn trong <code>19161–19169</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Giải thích vì sao từng quyết định là đúng:</strong></p>
<ul>
<li><strong>Tự đo room bằng 2 client (Nhiệm vụ 2):</strong> Quan sát trực tiếp <code>socket.rooms</code> trước khi join, sau khi join và qua hai lần ngắt kết nối nối tiếp chứng minh bằng số liệu thật rằng room tự động mang <code>socket.id</code> luôn tồn tại khi đang kết nối và <code>adapter.rooms</code> chỉ tự xoá <code>lab:7</code> khi người cuối cùng thoát ra.</li>
<li><strong>Một lượt emit mảng room thay vì hai lượt rời (Nhiệm vụ 3):</strong> Trong cùng một lệnh <code>io.to([roomA, roomB]).emit(...)</code>, Socket.IO gom mọi socket đích vào một tập khử trùng duy nhất nên socket thuộc cả hai room chỉ nhận đúng một bản tin. Hai lệnh emit rời không thể khử trùng chéo nhau.</li>
<li><strong>Dùng <code>fetchSockets()</code> để tính phép giao (Nhiệm vụ 3):</strong> Khác với <code>adapter.rooms.get()</code> đồng bộ (chỉ nhìn thấy socket của tiến trình Node hiện tại), <code>await io.in(room).fetchSockets()</code> đi xuyên qua adapter — nhờ đó cùng một đoạn mã vẫn chạy đúng khi bạn nhân rộng lên nhiều worker với Redis adapter ở <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chương 5</a>.</li>
<li><strong>Một namespace <code>/admin</code>, không tạo namespace theo tính năng (Nhiệm vụ 4):</strong> Giữ mọi tính năng sinh viên trên <code>/</code> giúp gom chung middleware, auth và bộ test. Tách riêng <code>/admin</code> tạo bức tường cứng cho cơ chế xác thực khác hẳn (<code>adminKey</code>) mà client vẫn đi chung một kết nối WebSocket gốc (chung Engine.IO <code>Manager</code>).</li>
<li><strong>Thứ tự dọn và tra <code>hostByRoom</code> trong <code>disconnect</code> (Nhiệm vụ 5):</strong> Vì <code>socket.rooms</code> đã rỗng khi <code>disconnect</code> chạy, ta tìm phòng do host nắm bằng cách lọc <code>hostByRoom</code> theo <code>socket.id</code> và cắt tiền tố <code>'study:'</code> để lấy <code>studyId</code>. Phải phát <code>EVT.STUDY_CLOSED</code> TRƯỚC khi ép khách <code>s.leave(roomName)</code> để khách còn ở trong phòng nhận được lý do đóng phòng. Xoá cả <code>hostByRoom</code> lẫn <code>studyState</code> bảo đảm không rò một byte trạng thái phụ nào ngay cả khi host rớt mạng đột ngột.</li>
<li><strong>Giữ ack cục bộ khi timeout — <code>err.responses</code> và dạng callback (Nhiệm vụ 6):</strong> Ở Socket.IO 4.8.3 (<code>broadcast-operator.js:235-243</code>), <code>emitWithAck()</code> gán <code>err.responses = responses</code> trước khi reject nên CẢ HAI cách đều giữ đủ phản hồi một phần: đọc <code>err.responses</code> trong <code>catch</code> (như mã lời giải bên dưới), hoặc dùng dạng callback <code>.timeout(ms).emit(..., (err, responses) =&gt; ...)</code> như một cách tương đương gọn hơn không cần <code>try/catch</code>.</li>
</ul>
<p>Tệp lời giải 1 — <code>chay/io-lab-3/giai/do-room.mjs</code> (Nhiệm vụ 2):</p>
<pre><code class="language-javascript">// Nhiem vu 2 (Loi giai tham khao): Tu viet script do that socket.rooms, adapter.rooms va fetchSockets()
// Chay: node chay/io-lab-3/giai/do-room.mjs
// Cong su dung: 19169 (nam trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';

const PORT = 19169;
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const io = new Server(PORT);

io.on('connection', (socket) =&gt; {
  socket.data.label = socket.handshake.auth?.label || 'unknown';
  socket.on('lab:join', (labId, ack) =&gt; {
    const room = &#96;lab:&#36;{labId}&#96;;
    socket.join(room);
    if (typeof ack === 'function') ack({ ok: true, room });
  });
});

function connect(label) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(&#96;http://127.0.0.1:&#36;{PORT}&#96;, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth: { label },
    });
    c.once('connect', () =&gt; resolve(c));
    c.once('connect_error', reject);
  });
}

function joinLab(client, labId) {
  return new Promise((resolve) =&gt; {
    client.emit('lab:join', labId, (res) =&gt; resolve(res));
  });
}

try {
  const cAn = await connect('An');
  const cBinh = await connect('Binh');

  const sAn = io.sockets.sockets.get(cAn.id);
  const sBinh = io.sockets.sockets.get(cBinh.id);
  const labelSid = (name) =&gt; {
    if (name === sAn.id) return '&lt;sid-An&gt;';
    if (name === sBinh.id) return '&lt;sid-Binh&gt;';
    return name;
  };

  console.log('=== NHIEM VU 2: DO THAT socket.rooms, adapter.rooms &amp; fetchSockets() ===');

  // 1) Truoc khi join bat ky room tuy bien nao
  const beforeAn = [...sAn.rooms].map(labelSid).sort();
  console.log(&#96;truoc khi join lab:7  -&gt; An socket.rooms.size=&#36;{sAn.rooms.size} hasSelfSid=&#36;{sAn.rooms.has(sAn.id)} rooms=&#36;{JSON.stringify(beforeAn)}&#96;);

  // 2) Ca hai client join 'lab:7'
  await joinLab(cAn, 7);
  await joinLab(cBinh, 7);

  const afterAn = [...sAn.rooms].map(labelSid).sort();
  const afterBinh = [...sBinh.rooms].map(labelSid).sort();
  const adapterKeys = [...io.sockets.adapter.rooms.keys()].map(labelSid).sort();
  const customKeys = [...io.sockets.adapter.rooms.keys()].filter((k) =&gt; !io.sockets.sockets.has(k)).sort();
  const syncSize = io.sockets.adapter.rooms.get('lab:7')?.size ?? 0;
  const fetched = (await io.in('lab:7').fetchSockets()).map((s) =&gt; s.data.label).sort();

  console.log(&#96;sau khi join lab:7    -&gt; An rooms=&#36;{JSON.stringify(afterAn)} | Binh rooms=&#36;{JSON.stringify(afterBinh)}&#96;);
  console.log(&#96;adapter.rooms (2 cli) -&gt; totalKeys=&#36;{adapterKeys.length} keys=&#36;{JSON.stringify(adapterKeys)} | customKeys=&#36;{JSON.stringify(customKeys)}&#96;);
  console.log(&#96;lab:7 members         -&gt; adapter.rooms.get('lab:7').size=&#36;{syncSize} | fetchSockets=&#36;{JSON.stringify(fetched)}&#96;);

  // 3) An ngat ket noi -&gt; lab:7 van con Binh
  cAn.close();
  await wait(80);
  const afterAnDropKeys = [...io.sockets.adapter.rooms.keys()].map(labelSid).sort();
  const afterAnDropSize = io.sockets.adapter.rooms.get('lab:7')?.size ?? 0;
  const afterAnDropFetch = (await io.in('lab:7').fetchSockets()).map((s) =&gt; s.data.label).sort();
  console.log(&#96;sau khi An thoat      -&gt; adapterKeys=&#36;{JSON.stringify(afterAnDropKeys)} | lab:7 size=&#36;{afterAnDropSize} | fetchSockets=&#36;{JSON.stringify(afterAnDropFetch)}&#96;);

  // 4) Binh ngat ket noi -&gt; lab:7 tu bien mat khoi adapter.rooms
  cBinh.close();
  await wait(80);
  const endHasLab7 = io.sockets.adapter.rooms.has('lab:7');
  const endAdapterSize = io.sockets.adapter.rooms.size;
  const endFetch = (await io.in('lab:7').fetchSockets()).map((s) =&gt; s.data.label).sort();
  console.log(&#96;sau khi Binh thoat    -&gt; adapter.rooms.size=&#36;{endAdapterSize} | has('lab:7')=&#36;{endHasLab7} | fetchSockets=&#36;{JSON.stringify(endFetch)}&#96;);
  console.log('KET QUA NHIEM VU 2: PASS');
} finally {
  await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
}</code></pre>
<p>Output chạy thật của <code>node chay/io-lab-3/giai/do-room.mjs</code>:</p>
<div class="out">=== NHIEM VU 2: DO THAT socket.rooms, adapter.rooms &amp; fetchSockets() ===
truoc khi join lab:7  -&gt; An socket.rooms.size=1 hasSelfSid=true rooms=["&lt;sid-An&gt;"]
sau khi join lab:7    -&gt; An rooms=["&lt;sid-An&gt;","lab:7"] | Binh rooms=["&lt;sid-Binh&gt;","lab:7"]
adapter.rooms (2 cli) -&gt; totalKeys=3 keys=["&lt;sid-An&gt;","&lt;sid-Binh&gt;","lab:7"] | customKeys=["lab:7"]
lab:7 members         -&gt; adapter.rooms.get('lab:7').size=2 | fetchSockets=["An","Binh"]
sau khi An thoat      -&gt; adapterKeys=["&lt;sid-Binh&gt;","lab:7"] | lab:7 size=1 | fetchSockets=["Binh"]
sau khi Binh thoat    -&gt; adapter.rooms.size=0 | has('lab:7')=false | fetchSockets=[]
KET QUA NHIEM VU 2: PASS</div>
<p>Tệp lời giải 2 — <code>chay/io-lab-3/giai/events.mjs</code>:</p>
<pre><code class="language-javascript">// Bang hang so ten event chuan &lt;feature&gt;:&lt;verb&gt; cho LabFlow Live Desk (Sprint 3)
// Loi giai tham khao — moi ten event dung kebab-case + dau hai cham, khoa cung bang Object.freeze

export const EVT = Object.freeze({
  // Phong lab &amp; chat
  LAB_JOIN: 'lab:join',
  LAB_LEAVE: 'lab:leave',
  LAB_MESSAGE: 'lab:message',
  LAB_TYPING: 'lab:typing',
  LAB_TA_NOTICE: 'lab:ta-notice',

  // Bai dang &amp; trang thai online (tach biet hoan toan, khong dung chung 'update')
  POST_REACTED: 'post:reacted',
  PRESENCE_UPDATE: 'presence:update',

  // Phong hoc nhom tam thoi (ephemeral room — giong listen-together.ts)
  STUDY_CREATE: 'study:create',
  STUDY_JOIN: 'study:join',
  STUDY_CLOSE: 'study:close',
  STUDY_CLOSED: 'study:closed',

  // Thiet bi IoT (o-xi-lo / cam bien)
  DEVICE_SUBSCRIBE: 'device:subscribe',
  DEVICE_DATA: 'device:data',

  // Bang ve con tro (high-frequency, low-value -&gt; dung volatile)
  BOARD_CURSOR: 'board:cursor',

  // Canh bao phong thi can ack
  EXAM_ALERT: 'exam:alert',

  // Kiem tra kenh ket noi hop le theo prefix
  LAB_CONNECT: 'lab:connect',
});

// Quy uoc hop le: &lt;feature&gt;:&lt;verb&gt; (chi chu thuong, so, gach ngang; it nhat 2 phan ngan boi ':')
const EVENT_CONVENTION_RE = /^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)+$/;

// Dung 6 ten danh rieng bi nem loi khi emit trong Socket.IO 4.8.3
export const RESERVED_EVENTS = Object.freeze([
  'connect',
  'connect_error',
  'disconnect',
  'disconnecting',
  'newListener',
  'removeListener',
]);

export function validateEventRegistry(registry = EVT) {
  const names = Object.values(registry);
  const unique = new Set(names);
  const invalid = names.filter((n) =&gt; !EVENT_CONVENTION_RE.test(n));
  const reservedHit = names.filter((n) =&gt; RESERVED_EVENTS.includes(n));
  return {
    total: names.length,
    uniqueCount: unique.size,
    hasDuplicate: unique.size !== names.length,
    invalid,
    reservedHit,
    ok: unique.size === names.length &amp;&amp; invalid.length === 0 &amp;&amp; reservedHit.length === 0,
  };
}</code></pre>
<p>Tệp lời giải 3 — <code>chay/io-lab-3/giai/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// Gateway LabFlow Live Desk (Sprint 3) — Loi giai tham khao
// Bao phu tron ven Chuong 3: 4 pattern room, union vs intersection, namespace /admin + dynamic cleanup,
// vong doi room &amp; don side-state + tran device: theo socket, 8 bien the broadcast + volatile + ack timeout, va ten event chuan.

import { Server } from 'socket.io';
import { EVT } from './events.mjs';

export const ADMIN_KEY = 'labflow-admin-key-2026';
export const MAX_DEVICE_ROOMS = 5;

// 4 ham tao khoa room nhat quan (4 pattern cua cuongthai.com: user, resource, feature-instance, device)
export const roomKey = Object.freeze({
  user: (userId) =&gt; &#96;user:&#36;{userId}&#96;,
  lab: (labId) =&gt; &#96;lab:&#36;{labId}&#96;,
  study: (studyId) =&gt; &#96;study:&#36;{studyId}&#96;,
  device: (deviceId) =&gt; &#96;device:&#36;{deviceId}&#96;,
  role: (role) =&gt; &#96;role:&#36;{role}&#96;,
});

// Loc bo room tu dong mang socket.id — KHONG bao gio kiem tra socket.rooms.size === 0
export function getCustomRooms(socket) {
  return [...socket.rooms].filter((r) =&gt; r !== socket.id).sort();
}

// Loc ra chi cac room tuy bien trong adapter (bo moi room mang sid cua socket dang ket noi)
export function getCustomAdapterRooms(io) {
  return [...io.sockets.adapter.rooms.keys()]
    .filter((name) =&gt; !io.sockets.sockets.has(name))
    .sort();
}

// Phat tin nhan lab kem ban sao den user:&lt;id&gt; trong DUNG MOT luot emit voi mang room (tranh gui lap 2 lan)
export function sendLabMessageWithUserCopy(io, labId, userId, payload) {
  io.to([roomKey.lab(labId), roomKey.user(userId)]).emit(EVT.LAB_MESSAGE, payload);
}

// Phep GIAO (intersection): chi gui toi tro giang (role:ta) DANG O TRONG lab:&lt;labId&gt;
// Socket.IO KHONG co toan tu giao — phai loc tu fetchSockets() roi gui dung cac sid khop
export async function sendToTAsInLab(io, labId, payload) {
  const inLab = await io.in(roomKey.lab(labId)).fetchSockets();
  const taSockets = inLab.filter((s) =&gt; s.rooms.has(roomKey.role('ta')));
  if (taSockets.length &gt; 0) {
    io.to(taSockets.map((s) =&gt; s.id)).emit(EVT.LAB_TA_NOTICE, payload);
  }
  return taSockets.length;
}

// Gui tin nhan chat: KHONG bao gio dung .volatile (se rot tin khi transport ban ghi hoac mang chot chap)
export function sendLabMessage(io, labId, payload) {
  io.to(roomKey.lab(labId)).emit(EVT.LAB_MESSAGE, payload);
}

// Gui toa do con tro bang ve: tan so cao, gia tri thap -&gt; DUNG .volatile de bo khung cu khi mang ban
export function sendBoardCursor(socket, labId, point) {
  socket.to(roomKey.lab(labId)).volatile.emit(EVT.BOARD_CURSOR, point);
}

// Broadcast canh bao phong thi co ack + timeout:
// Trong Socket.IO 4.8.3, emitWithAck() reject khi timeout nhung van gan err.responses = responses
// (broadcast-operator.js:235-243). Doc err.responses trong catch (hoac dung dang callback (err, responses) =&gt; ... tuong duong).
export async function broadcastExamAlertWithPartialAck(io, room, payload, timeoutMs = 400) {
  try {
    const responses = await io.to(room).timeout(timeoutMs).emitWithAck(EVT.EXAM_ALERT, payload);
    return { timedOut: false, errorMessage: null, responses };
  } catch (err) {
    return {
      timedOut: true,
      errorMessage: err.message,
      responses: Array.isArray(err.responses) ? err.responses : [],
    };
  }
}

// Gateway chinh cua LabFlow: 1 namespace mac dinh '/' cho moi tinh nang + 1 buc tuong cung '/admin'
export function createLabGateway(port) {
  const io = new Server(port, {
    cors: { origin: '*' },
  });

  // Side-state cua phong hoc nhom tam thoi (ephemeral room — khong co bang DB)
  const studyState = new Map(); // studyId -&gt; { hostSid, hostUserId, topic }
  const hostByRoom = new Map(); // "study:&lt;id&gt;" -&gt; hostSid
  let studySeq = 0;

  // Nhat ky vong doi room tu adapter (dung de kiem chung create-room / join-room / leave-room / delete-room)
  const lifecycleLog = [];
  const adapter = io.of('/').adapter;
  for (const ev of ['create-room', 'join-room', 'leave-room', 'delete-room']) {
    adapter.on(ev, (room, id) =&gt; {
      // Ghi lai rieng cac room tuy bien bat dau bang 'track:' de log on dinh, khong lan sid ngau nhien
      if (room.startsWith('track:')) {
        const label = id ? io.sockets.sockets.get(id)?.data?.label ?? 'unknown' : '';
        lifecycleLog.push(label ? &#96;&#36;{ev} &#36;{room} (&#36;{label})&#96; : &#96;&#36;{ev} &#36;{room}&#96;);
      }
    });
  }

  // Helper dong phong hoc nhom va don sach side-state
  async function closeStudyRoom(roomName, reason) {
    const studyId = roomName.slice('study:'.length);
    if (!hostByRoom.has(roomName) &amp;&amp; !studyState.has(studyId)) return;

    io.to(roomName).emit(EVT.STUDY_CLOSED, { studyId, reason });
    const members = await io.in(roomName).fetchSockets();
    for (const s of members) {
      s.leave(roomName);
    }
    hostByRoom.delete(roomName);
    studyState.delete(studyId);
  }

  // --- Namespace mac dinh '/' (xac thuc kieu sinh vien / tro giang) ---
  io.use((socket, next) =&gt; {
    const { userId, role = 'student', label } = socket.handshake.auth || {};
    if (!userId) {
      return next(new Error('student unauthorized'));
    }
    socket.data.userId = Number(userId);
    socket.data.role = role;
    socket.data.label = label || &#96;u&#36;{userId}&#96;;
    return next();
  });

  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data;
    socket.join(roomKey.user(userId));
    if (role === 'ta') {
      socket.join(roomKey.role('ta'));
    }

    // Tham gia / roi phong lab
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    socket.on(EVT.LAB_LEAVE, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.leave(room);
      if (typeof ack === 'function') ack({ ok: true, room, customRooms: getCustomRooms(socket) });
    });

    // Tin nhan lab: KHONG bao gio dung .volatile
    socket.on(EVT.LAB_MESSAGE, ({ labId, text, seq }, ack) =&gt; {
      sendLabMessage(io, labId, { labId, fromUserId: userId, text, seq });
      if (typeof ack === 'function') ack({ ok: true, seq });
    });

    // Dang go: dung socket.to(room) de LOAI TRU chinh socket gui (tranh vong lap tab)
    // Hoac .except('user:' + userId) neu muon loai tru CA cac tab khac cua cung user
    socket.on(EVT.LAB_TYPING, ({ labId, excludeAllMyTabs = false }) =&gt; {
      const room = roomKey.lab(labId);
      if (excludeAllMyTabs) {
        io.to(room).except(roomKey.user(userId)).emit(EVT.LAB_TYPING, { labId, userId });
      } else {
        socket.to(room).emit(EVT.LAB_TYPING, { labId, userId });
      }
    });

    // Con tro bang ve: dung .volatile
    socket.on(EVT.BOARD_CURSOR, ({ labId, x, y }) =&gt; {
      sendBoardCursor(socket, labId, { userId, x, y });
    });

    // Phong hoc nhom tam thoi (ephemeral room)
    socket.on(EVT.STUDY_CREATE, ({ topic }, ack) =&gt; {
      studySeq += 1;
      const studyId = &#96;s&#36;{studySeq}&#96;;
      const room = roomKey.study(studyId);
      socket.join(room);
      hostByRoom.set(room, socket.id);
      studyState.set(studyId, { hostSid: socket.id, hostUserId: userId, topic });
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_JOIN, ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (!studyState.has(studyId)) {
        if (typeof ack === 'function') ack({ ok: false, error: 'study_not_found' });
        return;
      }
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, studyId, room });
    });

    socket.on(EVT.STUDY_CLOSE, async ({ studyId }, ack) =&gt; {
      const room = roomKey.study(studyId);
      if (hostByRoom.get(room) !== socket.id) {
        if (typeof ack === 'function') ack({ ok: false, error: 'not_host' });
        return;
      }
      await closeStudyRoom(room, 'host-closed');
      if (typeof ack === 'function') ack({ ok: true });
    });

    // Theo doi thiet bi IoT: dem SO PHONG device: HIEN CO TREN SOCKET (sua loi e9ed78dc6)
    socket.on(EVT.DEVICE_SUBSCRIBE, ({ deviceIds }, ack) =&gt; {
      const ids = Array.isArray(deviceIds) ? deviceIds : [];
      let currentCount = 0;
      for (const r of socket.rooms) {
        if (r.startsWith('device:')) currentCount += 1;
      }

      const added = [];
      const rejected = [];
      for (const id of ids) {
        const room = roomKey.device(id);
        if (socket.rooms.has(room)) continue;
        if (currentCount &gt;= MAX_DEVICE_ROOMS) {
          rejected.push(id);
          continue;
        }
        socket.join(room);
        currentCount += 1;
        added.push(id);
      }

      if (typeof ack === 'function') {
        ack({
          ok: rejected.length === 0,
          added,
          rejected,
          totalDeviceRooms: currentCount,
          limit: MAX_DEVICE_ROOMS,
        });
      }
    });

    // Don sach side-state khi host ngat ket noi dot ngot
    socket.on('disconnect', async () =&gt; {
      const hosted = [...hostByRoom.entries()]
        .filter(([, sid]) =&gt; sid === socket.id)
        .map(([room]) =&gt; room);

      for (const room of hosted) {
        await closeStudyRoom(room, 'host-left');
      }
    });
  });

  // --- Namespace '/admin' — BUC TUONG CUNG duy nhat duoc bien minh (co che auth khac: adminKey) ---
  const adminNs = io.of('/admin');
  adminNs.use((socket, next) =&gt; {
    const key = socket.handshake.auth?.adminKey;
    if (key !== ADMIN_KEY) {
      return next(new Error('admin unauthorized'));
    }
    socket.data.isAdmin = true;
    return next();
  });

  adminNs.on('connection', (socket) =&gt; {
    socket.on(EVT.LAB_JOIN, (labId, ack) =&gt; {
      const room = roomKey.lab(labId);
      socket.join(room);
      if (typeof ack === 'function') ack({ ok: true, nsp: '/admin', room });
    });
  });

  return {
    io,
    adminNs,
    studyState,
    hostByRoom,
    lifecycleLog,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}

// Server dynamic namespace cho cac co so doi tac (/campus-&lt;id&gt;)
// Bat cleanupEmptyChildNamespaces: true (Socket.IO 4.6+) de tranh memory leak khi tenant roi het
export function createCampusServer(port, { cleanup = true } = {}) {
  const io = new Server(port, {
    cleanupEmptyChildNamespaces: cleanup,
    cors: { origin: '*' },
  });

  const campusParent = io.of(/^&#92;/campus-&#92;d+$/);
  campusParent.on('connection', (socket) =&gt; {
    socket.emit('campus:welcome', { nsp: socket.nsp.name });
  });

  return {
    io,
    getNamespaceCount: () =&gt; io._nsps.size,
    close: () =&gt;
      new Promise((resolve) =&gt; {
        io.close(() =&gt; resolve());
      }),
  };
}</code></pre>
<p>Output chạy thật toàn bộ <code>node chay/io-lab-3/giai/kiem-thu.mjs all</code>:</p>
<div class="out">=== NHIEM VU 3: 4 PATTERN ROOM, UNION VS INTERSECTION &amp; CHONG LAP TIN ===
socket D: raw rooms.size=2 (co sid tu dong=true) | customRooms=["user:11"]
adapter.rooms.get('lab:42').size = 2 | fetchSockets('lab:42') = ["A1","B_TA"]
adapter custom rooms (da loc sid) = ["lab:42","lab:99","role:ta","user:10","user:11","user:7","user:9"]
io.to('lab:42').to('role:ta') [UNION]       -&gt; {"A1":1,"B_TA":1,"C_TA":1,"D":0}
sendToTAsInLab(io, 42)        [INTERSECTION]-&gt; {"A1":0,"B_TA":1,"C_TA":0,"D":0}
sendLabMessageWithUserCopy(42, user:7)      -&gt; A1=1 B_TA=1
KET QUA NHIEM VU 3: PASS

=== NHIEM VU 4: NAMESPACE /admin &amp; DYNAMIC NAMESPACE CLEANUP ===
multiplexing '/' + '/admin': sameManager=true | sameEngineId=true | diffSocketId=true
auth '/admin' sai key      : connect_error "admin unauthorized"
namespace '/khong-ton-tai' : connect_error "Invalid namespace"
room 'lab:42' doc lap      : '/' size=1 | '/admin' size=1
emit '/' -&gt; root=1 admin=0 | emit '/admin' -&gt; root=1 admin=1
dynamic /campus-* (200 roi): cleanup=false -&gt; 1 -&gt; 201 ns | mac dinh createCampusServer -&gt; 1 -&gt; 1 ns
KET QUA NHIEM VU 4: PASS

=== NHIEM VU 5: VONG DOI ROOM, SIDE-STATE CLEANUP &amp; TRAN DEVICE ===
adapter events (track:demo): create-room track:demo -&gt; join-room track:demo (S1) -&gt; join-room track:demo (S2) -&gt; leave-room track:demo (S1) -&gt; leave-room track:demo (S2) -&gt; delete-room track:demo
emit/leave race            : client nhan ["A:emit-roi-leave"]
host roi phong tam         : guestClosedReason=host-left | roomStillExists=false
sau 50 host vao roi roi    : adapter study:=0 | studyState=0 | hostByRoom=0
device:subscribe (4 + 4)   : luot1 added=4 | luot2 added=1 rejected=3 | tong tren socket=5/5
KET QUA NHIEM VU 5: PASS

=== NHIEM VU 6: 8 BIEN THE BROADCAST, VOLATILE &amp; ACK TIMEOUT ===
  1 io.emit                            A1:1 A2:1 B:1 C:1
  2 io.to('lab:42')                    A1:1 A2:1 B:1 C:0
  3 io.to('lab:42').to('user:7')       A1:1 A2:1 B:1 C:0
  4 socket.emit (A1)                   A1:1 A2:0 B:0 C:0
  5 socket.to('lab:42') (A1)           A1:0 A2:1 B:1 C:0
  6 socket.broadcast.emit (A1)         A1:0 A2:1 B:1 C:1
  7 io.to('lab:42').except('user:7')   A1:0 A2:0 B:1 C:0
  8 io.to('lab:42').except(sid_A2)     A1:1 A2:0 B:1 C:0
lab:typing (socket.to)     -&gt; A1:0 A2:1 B:1 C:0
lab:typing (except user:7) -&gt; A1:0 A2:0 B:1 C:0
burst 200 tin: lab:message=200/200 (khong volatile) | board:cursor=1/200 (volatile, drop khi ban)
exam:alert timeout 350ms   : emitWithAck threw=true err.responses=["A1-ok","A2-ok"] | helper timedOut=true responses=["A1-ok","A2-ok"]
KET QUA NHIEM VU 6: PASS

=== NHIEM VU 7: TEN EVENT &lt;feature&gt;:&lt;verb&gt;, RESERVED NAMES &amp; RECONNECT ===
EVT registry (16 ten): unique=16 | invalid=[] | reservedHit=[]
post:reacted + presence:update: log=["post:7=12","presence:9=online"] | errors=[]
emit EVT.LAB_CONNECT ("lab:connect") -&gt; OK
6 ten reserved NEM LOI        : connect, connect_error, disconnect, disconnecting, newListener, removeListener
5 ten thuong GUI DUOC         : error, ping, pong, reconnect, lab:connect
sau restart server cung cong  : socket.on('reconnect')=0 | socket.io.on('reconnect')=1
KET QUA NHIEM VU 7: PASS

=== TONG KET NGHIEM THU: 5/5 nhiem vu PASS ===</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn nâng tay nghề lên mức production? Hãy thử ba bài khó hơn dưới đây (giữ cổng trong dải <code>19170–19199</code>):</p>
<ol>
<li><strong>Chuyển quyền chủ phòng thay vì đóng phòng <code>study:</code>:</strong> Khi host rớt mạng mà trong phòng <code>study:&lt;id&gt;</code> vẫn còn khách, hãy chọn vị khách vào sớm nhất lên làm host mới (cập nhật <code>hostByRoom</code> + <code>studyState</code> và phát <code>study:host-changed</code>) thay vì đóng phòng; chỉ xoá <code>studyState</code> khi thành viên <em>cuối cùng</em> rời đi (bằng cách nghe <code>adapter.on('delete-room', ...)</code>!). <strong>Đạt khi:</strong> Khách 1 lên làm host khi Host rớt mạng, và <code>studyState.size === 0</code> ngay khi Khách 1 cũng ngắt kết nối.</li>
<li><strong>Hợp đồng event có kiểu trong TypeScript:</strong> Tạo tệp nhỏ <code>chay/io-lab-3/typed-check.ts</code> khai báo <code>interface ClientToServerEvents</code> và <code>interface ServerToClientEvents</code> từ <code>EVT</code>, khởi tạo <code>new Server&lt;ClientToServerEvents, ServerToClientEvents&gt;()</code> và cố tình gõ sai <code>'lab:jion'</code> hoặc sai tên trường payload. <strong>Đạt khi:</strong> Trình kiểm tra kiểu báo lỗi ngay lúc biên dịch thay vì im lặng lỗi lúc chạy (như <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">Bài 3.5</a>).</li>
<li><strong>Đo chi phí phát tán <code>io.emit</code> vs <code>io.to(room)</code>:</strong> Mở 100 client nội bộ tới <code>127.0.0.1</code> trong đó chỉ có 5 client tham gia <code>lab:42</code>. Đếm tổng số lượt callback nhận được trên tất cả client khi gửi 50 tin bằng <code>io.emit</code> (5.000 lượt nhận!) so với <code>io.to('lab:42').emit</code> (250 lượt nhận — giảm 20× khối lượng việc, bước đệm trực tiếp cho bẫy O(N²) ở <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Chương 4</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-2-ws-vs-socketio-rooms">Node.js 11.2</a>). <strong>Đạt khi:</strong> Script in đúng hai con số <code>5000</code> vs <code>250</code> và đóng sạch cả 100 socket.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này tương ứng việc gì ở công ty:</strong> Mọi tính năng realtime backend ở công ty sản phẩm hay outsourcing (FPT Software, theo dõi đơn hàng, lớp học trực tuyến, dashboard IoT, chat nội bộ) đều đứng trên tầng 3 này. Thiết kế khoá room, chặn rò dữ liệu giữa các tenant, diệt rò rỉ bộ nhớ ở phòng tạm và giữ kỷ luật tên event là những hạng mục xuất hiện liên tục khi review PR và khi phỏng vấn thực tập OJT / Junior Node.js.</p>
<ul>
<li><strong>Câu phỏng vấn 1: "Namespace khác gì Room trong Socket.IO? Khi nào mới nên tạo Namespace?"</strong><br>
<em>Trả lời mẫu:</em> Namespace là ranh giới cô lập ở cấp kết nối — có middleware, <code>socket.id</code> và Map room riêng dù dùng chung một kết nối Engine.IO. Room chỉ là thẻ chuỗi nhẹ gắn lên socket bên trong một namespace để định tuyến theo từng event. Đa số ứng dụng chỉ cần namespace mặc định <code>/</code> kèm tiền tố room (<code>user:</code>, <code>thread:</code>, <code>device:</code>); em chỉ tạo namespace khi cần bức tường cứng thật sự như cơ chế xác thực khác hẳn (<code>/admin</code>), tách biệt multi-tenant nghiêm ngặt hoặc chia hẳn mã theo team — và luôn bật <code>cleanupEmptyChildNamespaces: true</code> nếu dùng dynamic namespace.</li>
<li><strong>Câu phỏng vấn 2: "Người dùng báo nhận cùng một tin nhắn chat hai lần khi đang mở phòng và tự thấy biểu tượng đang gõ của chính mình. Nguyên nhân và cách sửa?"</strong><br>
<em>Trả lời mẫu:</em> Nhận lặp tin thường do server gọi hai lệnh emit rời vào hai room chồng nhau (ví dụ <code>io.to('lab:42').emit(...)</code> rồi <code>io.to('user:7').emit(...)</code>); cách sửa là gộp vào một lệnh mảng <code>io.to(['lab:42', 'user:7']).emit(...)</code> để Socket.IO tự khử trùng. Tự thấy biểu tượng đang gõ là do dùng <code>io.to(room).emit</code> thay vì <code>socket.to(room).emit</code> (loại chính socket gửi) — hoặc dùng <code>io.to(room).except('user:' + userId)</code> nếu muốn ẩn luôn trên các tab khác của cùng người dùng.</li>
<li><strong>Câu phỏng vấn 3: "Socket.IO tự xoá room khi người cuối rời đi, vậy tại sao phòng tạm (ephemeral room) vẫn có thể gây rò rỉ bộ nhớ trên production?"</strong><br>
<em>Trả lời mẫu:</em> Adapter của Socket.IO chỉ tự xoá tập <code>Set</code> bên trong <code>adapter.rooms</code>, chứ hoàn toàn không biết tới các Map dữ liệu phụ của ứng dụng (như <code>hostByRoom</code> hay <code>studyState</code>). Thêm nữa, lúc sự kiện <code>disconnect</code> chạy thì <code>socket.rooms</code> đã rỗng, nên em phải lưu chỉ mục theo <code>socket.id</code> của chủ phòng (như <code>hostByRoom</code>, hoặc nghe <code>disconnecting</code> / <code>adapter.on('delete-room', ...)</code>) để đuổi các thành viên còn lại và xoá sạch các Map phụ, nếu không mỗi phòng bị bỏ lại sẽ rò bộ nhớ mãi mãi.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Room (Phòng / thẻ định tuyến)</span><span class="v">Thẻ chuỗi gắn lên socket ở phía server để phát event tới đúng nhóm đích (không tự tạo khung tin nào trên dây mạng).</span></div>
<div class="kv"><span class="k">Auto-sid room (Phòng sid tự động)</span><span class="v">Room mang chính tên <code>socket.id</code> mà mọi socket tự tham gia lúc kết nối, khiến <code>socket.rooms.size &gt;= 1</code>.</span></div>
<div class="kv"><span class="k">Union vs Intersection (Hợp vs Giao)</span><span class="v"><code>io.to(A).to(B)</code> / <code>io.to([A, B])</code> là phép hợp A HOẶC B có khử trùng; phép giao A VÀ B phải tự lọc qua <code>fetchSockets()</code>.</span></div>
<div class="kv"><span class="k">Namespace (Không gian tên)</span><span class="v">Ranh giới tách biệt cấp kết nối có middleware, <code>socket.id</code> và Map phòng riêng trên cùng một đường ống Engine.IO.</span></div>
<div class="kv"><span class="k">cleanupEmptyChildNamespaces (Tự dọn namespace con)</span><span class="v">Tuỳ chọn server (Socket.IO 4.6+) tự xoá dynamic namespace khi socket cuối rời đi để chặn rò rỉ RAM.</span></div>
<div class="kv"><span class="k">Side-state (Trạng thái phụ)</span><span class="v">Các Map trong bộ nhớ ứng dụng (như <code>studyState</code>) gắn với phòng tạm mà adapter không bao giờ tự dọn.</span></div>
<div class="kv"><span class="k">volatile (Phát bỏ qua khi bận)</span><span class="v">Cờ emit vứt gói ngay nếu transport đang bận ghi — chỉ dùng cho con trỏ/telemetry, tuyệt đối không dùng cho chat.</span></div>
<div class="kv"><span class="k">Reserved event names (Tên sự kiện dành riêng)</span><span class="v">Đúng 6 tên (<code>connect</code>, <code>connect_error</code>, <code>disconnect</code>, <code>disconnecting</code>, <code>newListener</code>, <code>removeListener</code>) bị ném lỗi khi emit trên 4.8.3.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Room là thẻ chuỗi định tuyến (<code>user:</code>, <code>lab:</code>, <code>study:</code>, <code>device:</code>); mọi socket luôn nằm trong room mang <code>socket.id</code> của chính nó, nối <code>.to()</code> luôn là phép hợp có khử trùng, còn phép giao phải lọc bằng <code>fetchSockets()</code>.</li>
<li>Giữ mọi tính năng thường trên namespace mặc định <code>/</code>; chỉ dựng thêm namespace như <code>/admin</code> khi cần bức tường cứng xác thực hoặc multi-tenant, và luôn bật <code>cleanupEmptyChildNamespaces: true</code> cho dynamic namespace.</li>
<li>Adapter tự xoá room rỗng (phát <code>delete-room</code>) nhưng BẠN phải tự dọn side-state trong <code>disconnect</code> (tra qua <code>hostByRoom</code> vì <code>socket.rooms</code> lúc này đã rỗng) và luôn siết trần số phòng theo từng socket (<code>socket.rooms</code>) chống spam nhồi phòng.</li>
<li>Chọn đúng biến thể broadcast: <code>socket.to</code> loại socket gửi, <code>.except('user:&lt;id&gt;')</code> loại mọi tab của user, <code>.volatile</code> chỉ dành cho dữ liệu bỏ được khi bận, và cả <code>emitWithAck()</code> (qua <code>err.responses</code>) lẫn dạng callback <code>(err, responses)</code> đều giữ nguyên các ack cục bộ đã về khi timeout.</li>
<li>Khoá toàn bộ tên event theo chuẩn <code>&lt;feature&gt;:&lt;verb&gt;</code>, không emit 6 tên reserved và nghe nối lại thật ở <code>socket.io.on('reconnect')</code>. Chặng tiếp theo: <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Chương 4 (Presence &amp; bẫy O(N²))</a> và <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chương 5 (Redis adapter)</a> (đọc thêm <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 Pub/Sub</a> và <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Chương 9 Device gateway</a>).</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tài liệu gốc về rooms, namespaces, vòng đời adapter và bảng tra nhanh các kiểu emit trong Socket.IO v4.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Chữ ký chính xác của cleanupEmptyChildNamespaces, fetchSockets(), except(), volatile và timeout() ack.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Cách Manager ghép kênh nhiều namespace trên một kết nối và lý do sự kiện reconnect nằm ở socket.io.</span></span>
</a>
</div>
`,
};
