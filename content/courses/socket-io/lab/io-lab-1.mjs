/**
 * socket-io — 🧪 Lab 1 — Hardening a Realtime Connection Lifecycle (LabFlow Live Desk) / 🧪 Lab 1 — Gia cố vòng đời kết nối realtime cho LabFlow Live Desk
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Hardening a Realtime Connection Lifecycle (LabFlow Live Desk)|||🧪 Lab 1 — Gia cố vòng đời kết nối realtime cho LabFlow Live Desk",
  slug: "io-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay chẩn đoán và sửa bốn sự cố vòng đời kết nối trên gateway LabFlow Live Desk bằng Socket.IO 4.8.3: xác thực ba nguồn, diệt race condition khi connect, debounce presence hai giây và khôi phục trạng thái qua reconnect.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Hands-on Lab · Connection lifecycle</span>
<h2>Hardening the LabFlow Live Desk realtime gateway</h2>
<p class="lead">Before Sprint 1 demo, QA filed four critical bugs against the LabFlow realtime support desk: early messages silently disappear, a Wi-Fi hiccup logs students out, online dots flicker non-stop, and an unauthorized student can read staff messages after a reconnect. In this lab, you diagnose all four failures on a real Node.js + Socket.IO 4.8.3 server and fix every single one using the lifecycle patterns from Chapter 1.</p>

<h3>🎬 Scenario</h3>
<p>You are building <strong>LabFlow Live Desk</strong> — the realtime support channel for the university lab-booking project where students (like An in <code>lab:302</code>) report broken oscilloscopes and teaching assistants (like Binh) reply live. Yesterday a teammate shipped a prototype gateway in <code>gateway.mjs</code> and a client helper in <code>client-helper.mjs</code>. Within one hour of testing on campus Wi-Fi, four bugs surfaced:</p>
<ul>
<li><strong>Bug 1 (Auth &amp; false logouts):</strong> clients authenticating with an <code>Authorization: Bearer</code> header or cookie are rejected, malformed tokens are not caught with <code>try/catch</code>, and any brief network drop triggers <code>logout()</code> on the frontend.</li>
<li><strong>Bug 2 (Silent message loss on connect):</strong> when a student sends <code>msg:send</code> right after <code>connect</code>, the event vanishes with zero errors and zero logs.</li>
<li><strong>Bug 3 (Presence flickering):</strong> when An walks from Lab 302 into the hallway (Wi-Fi to 4G switch), Binh sees An flash offline and back online within half a second.</li>
<li><strong>Bug 4 (Lost state &amp; data leak on reconnect):</strong> after the brief network drop, An loses the unsent report draft, stops receiving messages in <code>lab:302</code>, and misses every message sent while offline — meanwhile Cuong (who only has access to <code>lab:405</code>) can forge a <code>resume</code> request for <code>lab:staff</code> and steal internal staff messages.</li>
</ul>
<div class="note-ct">These four defects mirror real production issues observed in <code>messaging.socket.ts</code> on cuongthai.com: shared <code>extractToken()</code> across Express and Socket.IO, avoiding <code>await</code> before registering socket listeners, debouncing unexpected disconnects for 2 seconds, and re-checking room permissions on every client-driven resume.</div>
<p><strong>Everyday analogy to hold in mind:</strong> a Socket.IO connection is an open phone call. Switching from Wi-Fi to 4G is like losing signal inside an elevator and redialing a second later — the switchboard assigns you a <em>new extension number</em> (a new <code>socket.id</code>), so it must recognize you by your <em>student ID card</em> (<code>auth.token</code> / <code>userId</code>), not the old extension. Waiting 2 seconds before telling the room you left (presence debounce) stops false alarms during a 1-second elevator drop. And calling <code>resume</code> with <code>lastEventId</code> is like walking back into a meeting and asking: "What did I miss since agenda item #3?"</p>
<p><strong>Chapter 1 lessons practised:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">1.1 Connect lifecycle</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2 Four disconnect reasons</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">1.3 Reconnect reality</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4 Auth middleware</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">1.5 State survival patterns</a>. <strong>Estimated time:</strong> 60–90 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 4 bugs</span><span class="lz-d">Run the starter probe and map each symptom to its exact file, line, and Chapter 1 lesson.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Auth gate &amp; errors</span><span class="lz-d">Build 3-source <code>extractToken()</code>, wrap <code>io.use()</code> in <code>try/catch</code>, and split auth vs network <code>connect_error</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Sync connect order</span><span class="lz-d">Verify polling-to-WebSocket upgrade and register listeners before any <code>await</code> so early events survive.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Disconnect &amp; debounce</span><span class="lz-d">Reproduce 4 disconnect reasons and add a 2-second presence debounce only for unexpected drops.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">3 state patterns</span><span class="lz-d">Combine DB room re-join, userId-keyed draft TTL, server+client <code>resume</code> backfill with permission check, and dynamic token refresh.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Full acceptance</span><span class="lz-d">Run the end-to-end suite across all tasks and verify clean shutdown with zero leaked timers.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you will be able to:</p>
<ul>
<li>Diagnose connection-lifecycle bugs systematically by inspecting transport state, disconnect reasons, and middleware boundaries rather than guessing with random logs.</li>
<li>Write a crash-proof <code>io.use()</code> authentication middleware reading tokens from cookie, <code>Authorization</code> header, and <code>handshake.auth</code>, paired with safe client-side <code>connect_error</code> branching.</li>
<li>Eliminate silent event drops during connection setup by keeping handler registration synchronous and signaling readiness with an explicit <code>ready</code> event.</li>
<li>Distinguish intentional disconnects (<code>active=false</code>) from unexpected network drops (<code>active=true</code>) and apply a 2-second presence debounce without delaying explicit logouts.</li>
<li>Combine all three state-recovery patterns (derive durable rooms, user-keyed ephemeral drafts with TTL, and end-to-end client cursor + server-authorized <code>resume</code> backfill) plus dynamic token refresh across reconnects.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p>
<ul>
<li>Task 1 diagnostic output reproduces all four bugs on the unmodified starter code and you complete the 4-row diagnosis table matching the self-check key.</li>
<li>Running <code>node chay/io-lab-1/khoi-dau/kiem-thu.mjs all</code> from the project root prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with status <code>0</code> within 10 seconds.</li>
<li>No port outside <code>19150–19199</code> is opened, no background process hangs after exit, and intruder Cuong receives <code>{"error":"forbidden"}</code> when attempting to resume <code>lab:staff</code>.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ (macOS, Windows, or Linux; all expected outputs below were measured on the authoring machine: macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3 — your exact timing on a different machine will vary, though all pass/fail assertions are deterministic). No browser and no Docker are needed: everything runs in pure Node with a built-in local TCP proxy (<code>proxy-mang.mjs</code>) that simulates Wi-Fi drops and frozen networks cleanly on every OS.</p>

<p><strong>Step 1 — Create the workspace and install packages:</strong> Create a project root folder (e.g. <code>lab-io-1/</code>), initialize <code>package.json</code>, and install the exact Socket.IO 4.8.3 packages. <strong>Run every <code>node chay/io-lab-1/...</code> command in this lab from that project root</strong> (where <code>package.json</code> and <code>node_modules/</code> live):</p>
<pre><code class="language-bash">node -v
mkdir -p lab-io-1/chay/io-lab-1/khoi-dau
cd lab-io-1
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3

# Target starter tree (run commands from lab-io-1/):
# lab-io-1/
# ├── package.json
# ├── node_modules/
# └── chay/io-lab-1/khoi-dau/
#     ├── du-lieu.mjs        (mock in-memory LabFlow DB &amp; tokens — do not edit)
#     ├── proxy-mang.mjs     (local TCP proxy for cutAll / freezeAll — do not edit)
#     ├── kiem-thu.mjs       (diagnostic &amp; acceptance runner — do not edit)
#     ├── gateway.mjs        (broken server with TODOs — YOU EDIT THIS)
#     └── client-helper.mjs  (broken client factory with TODOs — YOU EDIT THIS)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-io-1/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-1 starter kit (5 starter files)
# Run this inside the lab-io-1/ folder you created above
mkdir -p chay/io-lab-1/khoi-dau

cat &gt; chay/io-lab-1/khoi-dau/client-helper.mjs &lt;&lt;'EOF'
// KHUNG KHỞI ĐẦU — Hàm tạo client kết nối tới LabFlow Live Desk
import { io as createSocket } from 'socket.io-client';

// TODO(Task 2 &amp; Task 5):
// - Task 2: trong 'connect_error', phân biệt lỗi xác thực ('unauthorized' / 'missing token')
//           với lỗi mạng/transport để gọi đúng onLogout hoặc onNetworkError.
// - Task 5:
//   + truyền auth dạng hàm để mỗi lần reconnect lấy token mới nhất từ getToken().
//   + theo dõi con trỏ lastEventId qua sự kiện 'msg:new'; khi nối lại (connect từ lần 2 trở đi)
//     nếu có resumeRoom thì tự gửi emit('resume', { room: resumeRoom, lastEventId }, ack),
//     cập nhật lại lastEventId và gọi onBackfill?.(missed).
export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  const opts = {
    reconnection,
    reconnectionDelay: 250,
    reconnectionDelayMax: 400,
    randomizationFactor: 0,
    extraHeaders,
  };

  if (getToken) {
    opts.auth = { token: getToken() };
  }

  const socket = createSocket(url, opts);

  socket.on('connect_error', (err) =&gt; {
    onLogout?.(err.message);
  });

  return socket;
}
EOF

cat &gt; chay/io-lab-1/khoi-dau/du-lieu.mjs &lt;&lt;'EOF'
// Cơ sở dữ liệu giả lập trong RAM cho LabFlow Live Desk (học viên không cần sửa tệp này)
export function taoDuLieuMau() {
  const tokens = {
    'tok-an-v1': { userId: 101, name: 'An', role: 'student' },
    'tok-an-v2': { userId: 101, name: 'An', role: 'student' },
    'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
    'tok-cuong': { userId: 303, name: 'Cuong', role: 'student' },
  };

  // Thành viên phòng bền (Pattern 1 — suy lại từ DB mỗi lần connect)
  const roomsByUser = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Quyền truy cập phòng (phải kiểm lại trong handler resume — Pattern 3)
  const allowedRooms = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Kho tin nhắn bền theo phòng
  const messages = [
    { id: 1, room: 'lab:staff', from: 'Binh', text: 'Noi bo: khoa tu dien tang 4 luc 18h' },
  ];
  let nextMsgId = 2;

  return {
    verifyToken(token) {
      if (token === 'tok-hong-json') {
        throw new SyntaxError('Malformed JWT payload');
      }
      return tokens[token] ?? null;
    },
    async getRoomsForUser(userId) {
      await new Promise((r) =&gt; setTimeout(r, 40)); // giả lập độ trễ truy vấn PostgreSQL ~40 ms
      return [...(roomsByUser[userId] ?? [])];
    },
    canAccessRoom(userId, room) {
      return (allowedRooms[userId] ?? []).includes(room);
    },
    addMessage(room, from, text) {
      const msg = { id: nextMsgId++, room, from, text };
      messages.push(msg);
      return msg;
    },
    getMessagesSince(room, lastEventId) {
      return messages.filter((m) =&gt; m.room === room &amp;&amp; m.id &gt; lastEventId);
    },
  };
}
EOF

cat &gt; chay/io-lab-1/khoi-dau/gateway.mjs &lt;&lt;'EOF'
// KHUNG KHỞI ĐẦU — LabFlow Live Desk Gateway
// Học viên hoàn thiện các mục đánh dấu TODO theo từng nhiệm vụ 2 -&gt; 5.
import http from 'node:http';
import { Server } from 'socket.io';

export function parseCookieHeader(header = '') {
  if (!header) return {};
  return Object.fromEntries(
    header
      .split(';')
      .map((part) =&gt; part.trim())
      .filter(Boolean)
      .map((part) =&gt; {
        const idx = part.indexOf('=');
        return idx &lt; 0 ? [part, ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
  );
}

// TODO(Task 2): đọc token từ đủ 3 nguồn theo thứ tự ưu tiên:
//   1) cookies.token
//   2) headers.authorization (bỏ tiền tố "Bearer ")
//   3) auth?.token
export function extractToken({ cookies, headers, auth }) {
  return auth?.token ?? null;
}

export async function taoGateway({
  port,
  db,
  debounceMs = 2000,
  draftTtlMs = 60000,
  pingInterval = 25000,
  pingTimeout = 20000,
  onLog = () =&gt; {},
}) {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { pingInterval, pingTimeout });

  const onlineUserIds = new Set();
  // TODO(Task 5): đổi cấu trúc lưu bản nháp sang khoá theo userId kèm TTL và dọn timer trong close()
  const draftsBySocket = new Map();

  // TODO(Task 2): đảm bảo verifyToken() an toàn khi gặp token sai định dạng và mọi nhánh đều kết thúc bằng next()
  io.use((socket, next) =&gt; {
    const token = extractToken({
      cookies: parseCookieHeader(socket.request.headers.cookie),
      headers: socket.request.headers,
      auth: socket.handshake.auth,
    });
    if (!token) return next(new Error('missing token'));
    const user = db.verifyToken(token);
    if (!user) return next(new Error('unauthorized'));
    socket.data.userId = user.userId;
    socket.data.user = user;
    next();
  });

  // TODO(Task 3, Task 4, Task 5):
  // - Task 3: đảm bảo thứ tự khởi tạo trong connection không làm rơi event tới sớm, join phòng bền và phát 'ready'.
  // - Task 4: phân loại reason trong disconnect để debounce presence theo debounceMs cho reason bất ngờ,
  //           còn disconnect chủ động thì báo offline ngay; huỷ hẹn giờ nếu user nối lại kịp.
  // - Task 5: khôi phục đủ 3 pattern (phòng bền từ DB, bản nháp theo userId + TTL, kiểm quyền phòng trong resume/lab:join/msg:send).
  io.on('connection', async (socket) =&gt; {
    const { userId, name } = socket.data.user;
    const initRooms = [...socket.rooms];
    onLog('server:connection', {
      userId,
      name,
      transport: socket.conn.transport.name,
      onlySelfRoom: initRooms.length === 1 &amp;&amp; initRooms[0] === socket.id,
      token: socket.handshake.auth?.token ?? '(header/cookie)',
    });

    socket.conn.on('upgrade', (t) =&gt; {
      onLog('server:upgrade', { userId, name, transport: t.name });
    });

    await db.getRoomsForUser(userId);

    socket.join(&#96;user:&#36;{userId}&#96;);

    onlineUserIds.add(userId);
    io.to('lab:302').emit('presence:update', { userId, name, online: true });

    socket.on('lab:join', (room) =&gt; {
      socket.join(room);
    });

    socket.on('msg:send', ({ room, text }) =&gt; {
      const msg = db.addMessage(room, name, text);
      onLog('server:msg', { id: msg.id, room, from: name, text });
      io.to(room).emit('msg:new', msg);
    });

    socket.on('draft:update', (text) =&gt; {
      draftsBySocket.set(socket.id, text);
    });

    socket.on('resume', ({ room, lastEventId }, ack) =&gt; {
      socket.join(room);
      const missed = db.getMessagesSince(room, lastEventId);
      ack?.({ missed });
    });

    socket.on('disconnect', (reason) =&gt; {
      onLog('server:disconnect', { userId, name, reason });
      onlineUserIds.delete(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: false });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    io,
    httpServer,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}
EOF

cat &gt; chay/io-lab-1/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// Bộ chạy kiểm thử &amp; chẩn đoán cho Lab chương 1 — LabFlow Live Desk
// Cách dùng: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;
import { taoDuLieuMau } from './du-lieu.mjs';
import { taoProxyMang } from './proxy-mang.mjs';
import { taoGateway } from './gateway.mjs';
import { taoClient } from './client-helper.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const waitEvent = (emitter, ev, ms = 4000) =&gt;
  new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;timeout cho su kien &#36;{ev}&#96;)), ms);
    emitter.once(ev, (...args) =&gt; {
      clearTimeout(t);
      resolve(args);
    });
  });

// Hẹn giờ an toàn: không bao giờ treo quá 25 giây
setTimeout(() =&gt; {
  console.error('TIMEOUT: script vuot qua 25 giay');
  process.exit(1);
}, 25000).unref();

async function chayTask1ChanDoan() {
  console.log('=== TASK 1: CHAN DOAN 4 TRIEU CHUNG TREN GATEWAY KHOI DAU ===');
  const db = taoDuLieuMau();
  const logs = [];
  const gw = await taoGateway({
    port: 19151,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; logs.push({ ev, data }),
  });
  const proxy = await taoProxyMang(19151, 19152);

  // 1) Kiểm auth qua header Authorization &amp; lỗi mạng có bị đá logout không
  let headerAuthOk = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19151', {
      extraHeaders: { authorization: 'Bearer tok-an-v1' },
      reconnection: false,
      onLogout: () =&gt; { c.close(); done(); },
    });
    c.on('connect', () =&gt; { headerAuthOk = true; c.close(); done(); });
    setTimeout(() =&gt; { c.close(); done(); }, 800);
  });

  let falseLogoutOnNetErr = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19155', {
      getToken: () =&gt; 'tok-an-v1',
      reconnection: false,
      onLogout: () =&gt; { falseLogoutOnNetErr = true; c.close(); done(); },
      onNetworkError: () =&gt; { c.close(); done(); },
    });
    setTimeout(() =&gt; { c.close(); done(); }, 1000);
  });
  console.log(
    &#96;[Trieu chung 1 - Auth]       header Authorization=&#36;{headerAuthOk ? 'OK' : 'THAT BAI'} · loi mang goi logout=&#36;{falseLogoutOnNetErr ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 2) Kiểm race condition: client emit msg:send NGAY khi connect
  const beforeMsgCount = logs.filter((l) =&gt; l.ev === 'server:msg').length;
  const cRace = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  await new Promise((done) =&gt; {
    cRace.on('connect', () =&gt; {
      cRace.emit('msg:send', { room: 'lab:302', text: 'Tin gui ngay luc connect' });
      setTimeout(done, 200);
    });
  });
  cRace.close();
  const earlyMsgReceived = logs.filter((l) =&gt; l.ev === 'server:msg').length &gt; beforeMsgCount;
  console.log(
    &#96;[Trieu chung 2 - Connect]    tin gui ngay luc connect toi server=&#36;{earlyMsgReceived ? 'CO' : 'KHONG (ROI IM LANG)'}&#96;,
  );

  // 3) Kiểm presence nhấp nháy khi đổi mạng (cắt TCP qua proxy)
  const presenceLog = [];
  const binh = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'connect');
  await sleep(100);
  binh.emit('lab:join', 'lab:302');
  await sleep(100);
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) presenceLog.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19152', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'connect');
  await sleep(120);
  an.emit('lab:join', 'lab:302');
  an.emit('draft:update', 'Ban nhap bao hong may hien song');
  await sleep(100);

  // Giả lập đổi Wi-Fi -&gt; 4G (cắt TCP)
  let draftRestored = false;
  an.on('draft:restore', () =&gt; { draftRestored = true; });
  proxy.cutAll();
  await waitEvent(an, 'connect');
  await sleep(150);

  const flapped = presenceLog.includes('offline');
  console.log(
    &#96;[Trieu chung 3 - Presence]   chuoi trang thai Binh thay=&#36;{JSON.stringify(presenceLog)} · nhap nhay=&#36;{flapped ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 4) Kiểm khôi phục nháp và lỗ hổng bảo mật ở resume
  const cuong = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'connect');
  await sleep(100);
  const leakRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });
  const leaked = Array.isArray(leakRes?.missed) &amp;&amp; leakRes.missed.length &gt; 0;
  console.log(
    &#96;[Trieu chung 4 - State/Auth] ban nhap quay ve=&#36;{draftRestored ? 'CO' : 'KHONG (MAT)'} · Cuong doc trom lab:staff=&#36;{leaked ? 'CO (LO DU LIEU)' : 'BI CHAN'}&#96;,
  );

  an.close();
  binh.close();
  cuong.close();
  await proxy.close();
  await gw.close();
  return true;
}

async function chayTask2Auth() {
  console.log('=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===');
  const db = taoDuLieuMau();
  let lastConnUser = null;
  const gw = await taoGateway({
    port: 19156,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') lastConnUser = data.userId;
    },
  });

  const checks = [];

  async function thu(label, url, opts, expect) {
    lastConnUser = null;
    let connected = false;
    let errMsg = null;
    let activeOnErr = null;
    let logoutCalled = false;
    let netErrCalled = false;

    await new Promise((done) =&gt; {
      const c = taoClient(url, {
        ...opts,
        onLogout: (m) =&gt; { logoutCalled = true; errMsg = m; },
        onNetworkError: (m) =&gt; { netErrCalled = true; errMsg = m; },
      });
      c.on('connect', () =&gt; {
        connected = true;
        c.close();
        setTimeout(done, 40);
      });
      c.on('connect_error', (e) =&gt; {
        errMsg = e.message;
        activeOnErr = c.active;
        c.close();
        setTimeout(done, 40);
      });
      setTimeout(() =&gt; { c.close(); done(); }, 1500);
    });

    const ok = expect({ connected, lastConnUser, errMsg, activeOnErr, logoutCalled, netErrCalled });
    checks.push(ok);
    if (connected) {
      console.log(&#96;&#36;{label} -&gt; connect · server userId=&#36;{lastConnUser} · &#36;{ok ? 'OK' : 'FAIL'}&#96;);
    } else {
      console.log(
        &#96;&#36;{label} -&gt; connect_error "&#36;{errMsg}" · active=&#36;{activeOnErr} · logout=&#36;{logoutCalled} · netErr=&#36;{netErrCalled} · &#36;{ok ? 'OK' : 'FAIL'}&#96;,
      );
    }
  }

  await thu('1) auth: { token }       ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-an-v1', reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('2) Authorization Bearer  ', 'http://127.0.0.1:19156', { extraHeaders: { authorization: 'Bearer tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('3) Cookie token=...      ', 'http://127.0.0.1:19156', { extraHeaders: { cookie: 'theme=dark; token=tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('4) Token sai             ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-gia', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('5) Thieu token           ', 'http://127.0.0.1:19156', { reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'missing token' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('6) Token hong (try/catch)', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-hong-json', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('7) Cong chet (loi mang)  ', 'http://127.0.0.1:19157', { getToken: () =&gt; 'tok-an-v1', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.logoutCalled === false &amp;&amp; r.netErrCalled === true &amp;&amp; r.activeOnErr === true);

  await gw.close();
  const pass = checks.every(Boolean);
  console.log(&#96;KQ Task 2: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{checks.filter(Boolean).length}/&#36;{checks.length})&#96;);
  return pass;
}

async function chayTask3Connect() {
  console.log('=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===');
  const db = taoDuLieuMau();
  let connInfo = null;
  let upgradedTo = null;
  const serverMsgs = [];

  const gw = await taoGateway({
    port: 19158,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') connInfo = data;
      if (ev === 'server:upgrade') upgradedTo = data.transport;
      if (ev === 'server:msg') serverMsgs.push(data);
    },
  });

  const an = taoClient('http://127.0.0.1:19158', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  const idBeforeConnect = an.id;
  let idOnConnect = null;
  let readyRooms = null;

  const readyPromise = waitEvent(an, 'ready', 2000).then(([payload]) =&gt; {
    readyRooms = payload?.rooms ?? [];
  });

  await new Promise((done) =&gt; {
    an.on('connect', () =&gt; {
      idOnConnect = an.id;
      // Gửi ngay lập tức trước khi db.getRoomsForUser (40ms) chạy xong
      an.emit('msg:send', { room: 'lab:302', text: 'Tin som gui ngay luc connect' });
      setTimeout(done, 250);
    });
  });

  await readyPromise.catch(() =&gt; {});
  an.close();
  await gw.close();

  const c1 = idBeforeConnect === undefined &amp;&amp; typeof idOnConnect === 'string';
  const c2 = connInfo?.transport === 'polling' &amp;&amp; connInfo?.onlySelfRoom === true;
  const c3 = upgradedTo === 'websocket';
  const c4 = serverMsgs.some((m) =&gt; m.text === 'Tin som gui ngay luc connect');
  const c5 = Array.isArray(readyRooms) &amp;&amp; readyRooms.includes('user:101') &amp;&amp; readyRooms.includes('lab:302');

  console.log(&#96;client: truoc connect c.id=&#36;{idBeforeConnect} · luc connect c.id=&#36;{idOnConnect ? 'co gia tri' : 'undefined'}&#96;);
  console.log(&#96;server: connection transport=&#36;{connInfo?.transport} · onlySelfRoom=&#36;{connInfo?.onlySelfRoom} · userId=&#36;{connInfo?.userId}&#96;);
  console.log(&#96;server: upgrade -&gt; &#36;{upgradedTo}&#96;);
  console.log(&#96;server: nhan tin som ngay luc connect=&#36;{c4 ? 'CO' : 'KHONG'}&#96;);
  console.log(&#96;client: nhan 'ready' voi rooms=&#36;{JSON.stringify(readyRooms)}&#96;);

  const pass = c1 &amp;&amp; c2 &amp;&amp; c3 &amp;&amp; c4 &amp;&amp; c5;
  console.log(&#96;KQ Task 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask4Disconnect() {
  console.log('=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===');
  const db = taoDuLieuMau();
  let lastServerReason = null;

  const gw = await taoGateway({
    port: 19160,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:disconnect') lastServerReason = data.reason;
    },
  });
  const proxy = await taoProxyMang(19160, 19161);

  // Phần A: 4 kịch bản disconnect
  // 1) Server đá client
  lastServerReason = null;
  let r1Client = null, r1Active = null;
  gw.io.once('connection', (s) =&gt; setTimeout(() =&gt; s.disconnect(true), 80));
  const c1 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await new Promise((done) =&gt; {
    c1.on('disconnect', (r) =&gt; { r1Client = r; r1Active = c1.active; c1.close(); setTimeout(done, 80); });
  });
  console.log(&#96;1) Server kick     -&gt; server="&#36;{lastServerReason}" · client="&#36;{r1Client}" · active=&#36;{r1Active}&#96;);

  // 2) Client chủ động đăng xuất
  lastServerReason = null;
  let r2Client = null, r2Active = null;
  const c2 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c2, 'connect');
  await sleep(60);
  const p2 = new Promise((done) =&gt; {
    c2.on('disconnect', (r) =&gt; { r2Client = r; r2Active = c2.active; setTimeout(done, 80); });
  });
  c2.disconnect();
  await p2;
  console.log(&#96;2) Client logout   -&gt; server="&#36;{lastServerReason}" · client="&#36;{r2Client}" · active=&#36;{r2Active}&#96;);

  // 3) Cắt TCP qua proxy (Wi-Fi -&gt; 4G)
  lastServerReason = null;
  let r3Client = null, r3Active = null;
  const c3 = taoClient('http://127.0.0.1:19161', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c3, 'connect');
  await sleep(80);
  const p3 = new Promise((done) =&gt; {
    c3.on('disconnect', (r) =&gt; { r3Client = r; r3Active = c3.active; c3.close(); setTimeout(done, 80); });
  });
  proxy.cutAll();
  await p3;
  console.log(&#96;3) Cat TCP (proxy) -&gt; server="&#36;{lastServerReason}" · client="&#36;{r3Client}" · active=&#36;{r3Active}&#96;);

  // 4) Đóng băng mạng (ping timeout) với pingInterval=400, pingTimeout=400 để đo trong ~1s
  let r4Server = null, r4Client = null, r4Active = null;
  let upgraded4 = false;
  const gwPing = await taoGateway({
    port: 19162,
    db,
    pingInterval: 400,
    pingTimeout: 400,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:upgrade') upgraded4 = true;
      if (ev === 'server:disconnect') r4Server = data.reason;
    },
  });
  const proxyPing = await taoProxyMang(19162, 19163);
  const c4 = taoClient('http://127.0.0.1:19163', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c4, 'connect');
  // Đợi nâng cấp lên WebSocket rồi đóng băng đường ống TCP
  for (let i = 0; i &lt; 20 &amp;&amp; !upgraded4; i++) await sleep(30);
  const p4 = new Promise((done) =&gt; {
    c4.on('disconnect', (r) =&gt; { r4Client = r; r4Active = c4.active; c4.close(); done(); });
  });
  proxyPing.freezeAll();
  await p4;
  for (let i = 0; i &lt; 20 &amp;&amp; !r4Server; i++) await sleep(50);
  await proxyPing.close();
  await gwPing.close();
  console.log(&#96;4) Mang dong bang  -&gt; server="&#36;{r4Server}" · client="&#36;{r4Client}" · active=&#36;{r4Active}&#96;);

  // Phần B: Debounce presence 2 giây
  let debounceCancelled = false;
  const dbB = taoDuLieuMau();
  const gwB = await taoGateway({
    port: 19166,
    db: dbB,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:debounce-cancelled' &amp;&amp; data.userId === 101) debounceCancelled = true;
    },
  });
  const proxyB = await taoProxyMang(19166, 19167);

  const binh = taoClient('http://127.0.0.1:19166', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'ready');
  const seenByBinh = [];
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) seenByBinh.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19167', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'ready');
  await sleep(100);

  // Rớt Wi-Fi -&gt; 4G (cắt TCP), nối lại trong ~0.3s (&lt; 2s debounce)
  proxyB.cutAll();
  await waitEvent(an, 'ready');
  await sleep(300);
  const afterFlicker = [...seenByBinh];

  // Đăng xuất chủ động -&gt; phải báo offline NGAY (&lt; 300ms, không chờ 2s)
  an.disconnect();
  await sleep(250);
  const afterLogout = [...seenByBinh];

  binh.close();
  await proxyB.close();
  await gwB.close();
  await proxy.close();
  await gw.close();

  console.log(&#96;Presence sau doi mang (debounce 2s): Binh thay=&#36;{JSON.stringify(afterFlicker)} · huy hen gio=&#36;{debounceCancelled}&#96;);
  console.log(&#96;Presence sau dang xuat chu dong:     Binh thay=&#36;{JSON.stringify(afterLogout)}&#96;);

  const okReasons =
    lastServerReason === 'transport close' &amp;&amp;
    r1Client === 'io server disconnect' &amp;&amp; r1Active === false &amp;&amp;
    r2Client === 'io client disconnect' &amp;&amp; r2Active === false &amp;&amp;
    r3Client === 'transport close' &amp;&amp; r3Active === true &amp;&amp;
    r4Server === 'ping timeout' &amp;&amp; r4Client === 'ping timeout' &amp;&amp; r4Active === true;
  const okDebounce =
    debounceCancelled === true &amp;&amp;
    JSON.stringify(afterFlicker) === JSON.stringify(['online']) &amp;&amp;
    JSON.stringify(afterLogout) === JSON.stringify(['online', 'offline']);

  const pass = okReasons &amp;&amp; okDebounce;
  console.log(&#96;KQ Task 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask5State() {
  console.log('=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===');
  const db = taoDuLieuMau();
  const seenTokens = [];
  const gw = await taoGateway({
    port: 19164,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection' &amp;&amp; data.userId === 101) seenTokens.push(data.token);
    },
  });
  const proxy = await taoProxyMang(19164, 19165);

  let currentToken = 'tok-an-v1';
  const receivedIds = new Set();
  let backfilledMissed = null;
  let resolveBackfill;
  const backfillPromise = new Promise((r) =&gt; {
    resolveBackfill = r;
  });

  const an = taoClient('http://127.0.0.1:19165', {
    getToken: () =&gt; currentToken,
    resumeRoom: 'lab:302',
    onBackfill: (missed) =&gt; {
      backfilledMissed = missed;
      for (const m of missed) receivedIds.add(m.id);
      resolveBackfill(missed);
    },
  });

  let firstSid = null;
  let secondSid = null;
  let idAtReconnectEvent = 'CHUA_CHAY';
  let restoredDraft = null;

  an.io.on('reconnect', () =&gt; {
    idAtReconnectEvent = an.id; // phải là undefined vì reconnect chạy TRƯỚC connect
  });
  an.on('msg:new', (m) =&gt; {
    receivedIds.add(m.id);
  });
  an.on('draft:restore', (text) =&gt; {
    restoredDraft = text;
  });

  // Lần connect 1
  const [ready1] = await waitEvent(an, 'ready');
  firstSid = an.id;

  // An gõ bản nháp và nhận 2 tin nhắn trực tiếp (#2, #3)
  an.emit('draft:update', 'May hien song kenh 2 bi nhieu');
  const m2 = db.addMessage('lab:302', 'Binh', 'Phong 302 da mo cua');
  gw.io.to('lab:302').emit('msg:new', m2);
  const m3 = db.addMessage('lab:302', 'Binh', 'Nho kiem tra day nguon');
  gw.io.to('lab:302').emit('msg:new', m3);
  await sleep(120);

  // Làm mới token sang v2 rồi cắt mạng TCP
  currentToken = 'tok-an-v2';
  proxy.cutAll();

  // Trong lúc An vắng mặt, server phát thêm 3 tin (#4, #5, #6)
  for (const text of ['Tin vang 1', 'Tin vang 2', 'Tin vang 3']) {
    const m = db.addMessage('lab:302', 'Binh', text);
    gw.io.to('lab:302').emit('msg:new', m);
  }

  // Đợi An tự nối lại, nhận 'ready' lần 2 và nhận backfill tự động từ client-helper.mjs
  const [ready2] = await waitEvent(an, 'ready', 3000);
  secondSid = an.id;
  await Promise.race([backfillPromise, sleep(1500)]);

  // Kiểm bảo mật: Cuong (không có quyền lab:staff) giả mạo resume lab:staff
  const cuong = taoClient('http://127.0.0.1:19164', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'ready');
  const attackerRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });

  an.close();
  cuong.close();
  await proxy.close();
  await gw.close();

  const sidChanged = Boolean(firstSid &amp;&amp; secondSid &amp;&amp; firstSid !== secondSid);
  const sortedIds = [...receivedIds].sort((a, b) =&gt; a - b);
  const backfilledCount = Array.isArray(backfilledMissed) ? backfilledMissed.length : 0;

  console.log(&#96;Reconnect: c.id luc event 'reconnect'=&#36;{idAtReconnectEvent} · sidChanged=&#36;{sidChanged}&#96;);
  console.log(&#96;Refresh token: cac token server nhan=&#36;{JSON.stringify(seenTokens)}&#96;);
  console.log(&#96;Pattern 1 (durable rooms): lan 1=&#36;{JSON.stringify(ready1.rooms)} · lan 2=&#36;{JSON.stringify(ready2.rooms)}&#96;);
  console.log(&#96;Pattern 2 (draft theo userId): khoi phuc="&#36;{restoredDraft}"&#96;);
  console.log(&#96;Pattern 3 (client auto-resume tu #3): bu &#36;{backfilledCount} tin · tong nhan=&#36;{JSON.stringify(sortedIds)} (mat &#36;{5 - sortedIds.length})&#96;);
  console.log(&#96;Bao mat (Cuong resume lab:staff): phan hoi=&#36;{JSON.stringify(attackerRes)}&#96;);

  const pass =
    idAtReconnectEvent === undefined &amp;&amp;
    sidChanged &amp;&amp;
    JSON.stringify(seenTokens) === JSON.stringify(['tok-an-v1', 'tok-an-v2']) &amp;&amp;
    ready2.rooms.includes('lab:302') &amp;&amp;
    restoredDraft === 'May hien song kenh 2 bi nhieu' &amp;&amp;
    backfilledCount === 3 &amp;&amp;
    JSON.stringify(sortedIds) === JSON.stringify([2, 3, 4, 5, 6]) &amp;&amp;
    attackerRes?.error === 'forbidden';

  console.log(&#96;KQ Task 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

const mode = process.argv[2] ?? 'all';
if (mode === '1') {
  await chayTask1ChanDoan();
} else if (mode === '2') {
  process.exit((await chayTask2Auth()) ? 0 : 1);
} else if (mode === '3') {
  process.exit((await chayTask3Connect()) ? 0 : 1);
} else if (mode === '4') {
  process.exit((await chayTask4Disconnect()) ? 0 : 1);
} else if (mode === '5') {
  process.exit((await chayTask5State()) ? 0 : 1);
} else if (mode === 'all') {
  const results = [
    await chayTask2Auth(),
    await chayTask3Connect(),
    await chayTask4Disconnect(),
    await chayTask5State(),
  ];
  const passed = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(passed === results.length ? 0 : 1);
} else {
  console.log('Dung: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;');
  process.exit(2);
}
process.exit(0);
EOF

cat &gt; chay/io-lab-1/khoi-dau/proxy-mang.mjs &lt;&lt;'EOF'
// Proxy TCP cục bộ giả lập đổi mạng (cắt TCP -&gt; transport close) và mạng chết âm thầm (đóng băng -&gt; ping timeout)
import net from 'node:net';

export function taoProxyMang(targetPort, listenPort) {
  const pairs = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);
    clientSock.pipe(serverSock).pipe(clientSock);
    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        pairs.delete(pair);
        clientSock.destroy();
        serverSock.destroy();
      });
    }
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        // Cắt mọi kết nối TCP ngay lập tức (như chuyển Wi-Fi -&gt; 4G)
        cutAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
        },
        // Ngưng chuyển byte nhưng GIỮ TCP mở (như mất sóng trong hầm -&gt; gây ping timeout)
        freezeAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.unpipe(serverSock);
            serverSock.unpipe(clientSock);
            clientSock.pause();
            serverSock.pause();
          }
        },
        close() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}
EOF</code></pre>



<p><strong>Step 2 — Read the starter files:</strong> The 📦 block above has already written all five files into <code>chay/io-lab-1/khoi-dau/</code>. They are shown again below for reading: the three read-only harness files in the collapsible block, then <code>gateway.mjs</code> and <code>client-helper.mjs</code>, the two files you will edit.</p>

<details><summary>Starter harness files (3 read-only files: <code>du-lieu.mjs</code>, <code>proxy-mang.mjs</code>, <code>kiem-thu.mjs</code>)</summary>
<p>Save as <code>chay/io-lab-1/khoi-dau/du-lieu.mjs</code>:</p>
<pre><code class="language-javascript">// Cơ sở dữ liệu giả lập trong RAM cho LabFlow Live Desk (học viên không cần sửa tệp này)
export function taoDuLieuMau() {
  const tokens = {
    'tok-an-v1': { userId: 101, name: 'An', role: 'student' },
    'tok-an-v2': { userId: 101, name: 'An', role: 'student' },
    'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
    'tok-cuong': { userId: 303, name: 'Cuong', role: 'student' },
  };

  // Thành viên phòng bền (Pattern 1 — suy lại từ DB mỗi lần connect)
  const roomsByUser = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Quyền truy cập phòng (phải kiểm lại trong handler resume — Pattern 3)
  const allowedRooms = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Kho tin nhắn bền theo phòng
  const messages = [
    { id: 1, room: 'lab:staff', from: 'Binh', text: 'Noi bo: khoa tu dien tang 4 luc 18h' },
  ];
  let nextMsgId = 2;

  return {
    verifyToken(token) {
      if (token === 'tok-hong-json') {
        throw new SyntaxError('Malformed JWT payload');
      }
      return tokens[token] ?? null;
    },
    async getRoomsForUser(userId) {
      await new Promise((r) =&gt; setTimeout(r, 40)); // giả lập độ trễ truy vấn PostgreSQL ~40 ms
      return [...(roomsByUser[userId] ?? [])];
    },
    canAccessRoom(userId, room) {
      return (allowedRooms[userId] ?? []).includes(room);
    },
    addMessage(room, from, text) {
      const msg = { id: nextMsgId++, room, from, text };
      messages.push(msg);
      return msg;
    },
    getMessagesSince(room, lastEventId) {
      return messages.filter((m) =&gt; m.room === room &amp;&amp; m.id &gt; lastEventId);
    },
  };
}</code></pre>
<p>Save as <code>chay/io-lab-1/khoi-dau/proxy-mang.mjs</code>:</p>
<pre><code class="language-javascript">// Proxy TCP cục bộ giả lập đổi mạng (cắt TCP -&gt; transport close) và mạng chết âm thầm (đóng băng -&gt; ping timeout)
import net from 'node:net';

export function taoProxyMang(targetPort, listenPort) {
  const pairs = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);
    clientSock.pipe(serverSock).pipe(clientSock);
    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        pairs.delete(pair);
        clientSock.destroy();
        serverSock.destroy();
      });
    }
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        // Cắt mọi kết nối TCP ngay lập tức (như chuyển Wi-Fi -&gt; 4G)
        cutAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
        },
        // Ngưng chuyển byte nhưng GIỮ TCP mở (như mất sóng trong hầm -&gt; gây ping timeout)
        freezeAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.unpipe(serverSock);
            serverSock.unpipe(clientSock);
            clientSock.pause();
            serverSock.pause();
          }
        },
        close() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}</code></pre>
<p>Save as <code>chay/io-lab-1/khoi-dau/kiem-thu.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ chạy kiểm thử &amp; chẩn đoán cho Lab chương 1 — LabFlow Live Desk
// Cách dùng: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;
import { taoDuLieuMau } from './du-lieu.mjs';
import { taoProxyMang } from './proxy-mang.mjs';
import { taoGateway } from './gateway.mjs';
import { taoClient } from './client-helper.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const waitEvent = (emitter, ev, ms = 4000) =&gt;
  new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;timeout cho su kien &#36;{ev}&#96;)), ms);
    emitter.once(ev, (...args) =&gt; {
      clearTimeout(t);
      resolve(args);
    });
  });

// Hẹn giờ an toàn: không bao giờ treo quá 25 giây
setTimeout(() =&gt; {
  console.error('TIMEOUT: script vuot qua 25 giay');
  process.exit(1);
}, 25000).unref();

async function chayTask1ChanDoan() {
  console.log('=== TASK 1: CHAN DOAN 4 TRIEU CHUNG TREN GATEWAY KHOI DAU ===');
  const db = taoDuLieuMau();
  const logs = [];
  const gw = await taoGateway({
    port: 19151,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; logs.push({ ev, data }),
  });
  const proxy = await taoProxyMang(19151, 19152);

  // 1) Kiểm auth qua header Authorization &amp; lỗi mạng có bị đá logout không
  let headerAuthOk = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19151', {
      extraHeaders: { authorization: 'Bearer tok-an-v1' },
      reconnection: false,
      onLogout: () =&gt; { c.close(); done(); },
    });
    c.on('connect', () =&gt; { headerAuthOk = true; c.close(); done(); });
    setTimeout(() =&gt; { c.close(); done(); }, 800);
  });

  let falseLogoutOnNetErr = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19155', {
      getToken: () =&gt; 'tok-an-v1',
      reconnection: false,
      onLogout: () =&gt; { falseLogoutOnNetErr = true; c.close(); done(); },
      onNetworkError: () =&gt; { c.close(); done(); },
    });
    setTimeout(() =&gt; { c.close(); done(); }, 1000);
  });
  console.log(
    &#96;[Trieu chung 1 - Auth]       header Authorization=&#36;{headerAuthOk ? 'OK' : 'THAT BAI'} · loi mang goi logout=&#36;{falseLogoutOnNetErr ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 2) Kiểm race condition: client emit msg:send NGAY khi connect
  const beforeMsgCount = logs.filter((l) =&gt; l.ev === 'server:msg').length;
  const cRace = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  await new Promise((done) =&gt; {
    cRace.on('connect', () =&gt; {
      cRace.emit('msg:send', { room: 'lab:302', text: 'Tin gui ngay luc connect' });
      setTimeout(done, 200);
    });
  });
  cRace.close();
  const earlyMsgReceived = logs.filter((l) =&gt; l.ev === 'server:msg').length &gt; beforeMsgCount;
  console.log(
    &#96;[Trieu chung 2 - Connect]    tin gui ngay luc connect toi server=&#36;{earlyMsgReceived ? 'CO' : 'KHONG (ROI IM LANG)'}&#96;,
  );

  // 3) Kiểm presence nhấp nháy khi đổi mạng (cắt TCP qua proxy)
  const presenceLog = [];
  const binh = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'connect');
  await sleep(100);
  binh.emit('lab:join', 'lab:302');
  await sleep(100);
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) presenceLog.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19152', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'connect');
  await sleep(120);
  an.emit('lab:join', 'lab:302');
  an.emit('draft:update', 'Ban nhap bao hong may hien song');
  await sleep(100);

  // Giả lập đổi Wi-Fi -&gt; 4G (cắt TCP)
  let draftRestored = false;
  an.on('draft:restore', () =&gt; { draftRestored = true; });
  proxy.cutAll();
  await waitEvent(an, 'connect');
  await sleep(150);

  const flapped = presenceLog.includes('offline');
  console.log(
    &#96;[Trieu chung 3 - Presence]   chuoi trang thai Binh thay=&#36;{JSON.stringify(presenceLog)} · nhap nhay=&#36;{flapped ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 4) Kiểm khôi phục nháp và lỗ hổng bảo mật ở resume
  const cuong = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'connect');
  await sleep(100);
  const leakRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });
  const leaked = Array.isArray(leakRes?.missed) &amp;&amp; leakRes.missed.length &gt; 0;
  console.log(
    &#96;[Trieu chung 4 - State/Auth] ban nhap quay ve=&#36;{draftRestored ? 'CO' : 'KHONG (MAT)'} · Cuong doc trom lab:staff=&#36;{leaked ? 'CO (LO DU LIEU)' : 'BI CHAN'}&#96;,
  );

  an.close();
  binh.close();
  cuong.close();
  await proxy.close();
  await gw.close();
  return true;
}

async function chayTask2Auth() {
  console.log('=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===');
  const db = taoDuLieuMau();
  let lastConnUser = null;
  const gw = await taoGateway({
    port: 19156,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') lastConnUser = data.userId;
    },
  });

  const checks = [];

  async function thu(label, url, opts, expect) {
    lastConnUser = null;
    let connected = false;
    let errMsg = null;
    let activeOnErr = null;
    let logoutCalled = false;
    let netErrCalled = false;

    await new Promise((done) =&gt; {
      const c = taoClient(url, {
        ...opts,
        onLogout: (m) =&gt; { logoutCalled = true; errMsg = m; },
        onNetworkError: (m) =&gt; { netErrCalled = true; errMsg = m; },
      });
      c.on('connect', () =&gt; {
        connected = true;
        c.close();
        setTimeout(done, 40);
      });
      c.on('connect_error', (e) =&gt; {
        errMsg = e.message;
        activeOnErr = c.active;
        c.close();
        setTimeout(done, 40);
      });
      setTimeout(() =&gt; { c.close(); done(); }, 1500);
    });

    const ok = expect({ connected, lastConnUser, errMsg, activeOnErr, logoutCalled, netErrCalled });
    checks.push(ok);
    if (connected) {
      console.log(&#96;&#36;{label} -&gt; connect · server userId=&#36;{lastConnUser} · &#36;{ok ? 'OK' : 'FAIL'}&#96;);
    } else {
      console.log(
        &#96;&#36;{label} -&gt; connect_error "&#36;{errMsg}" · active=&#36;{activeOnErr} · logout=&#36;{logoutCalled} · netErr=&#36;{netErrCalled} · &#36;{ok ? 'OK' : 'FAIL'}&#96;,
      );
    }
  }

  await thu('1) auth: { token }       ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-an-v1', reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('2) Authorization Bearer  ', 'http://127.0.0.1:19156', { extraHeaders: { authorization: 'Bearer tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('3) Cookie token=...      ', 'http://127.0.0.1:19156', { extraHeaders: { cookie: 'theme=dark; token=tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('4) Token sai             ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-gia', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('5) Thieu token           ', 'http://127.0.0.1:19156', { reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'missing token' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('6) Token hong (try/catch)', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-hong-json', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('7) Cong chet (loi mang)  ', 'http://127.0.0.1:19157', { getToken: () =&gt; 'tok-an-v1', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.logoutCalled === false &amp;&amp; r.netErrCalled === true &amp;&amp; r.activeOnErr === true);

  await gw.close();
  const pass = checks.every(Boolean);
  console.log(&#96;KQ Task 2: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{checks.filter(Boolean).length}/&#36;{checks.length})&#96;);
  return pass;
}

async function chayTask3Connect() {
  console.log('=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===');
  const db = taoDuLieuMau();
  let connInfo = null;
  let upgradedTo = null;
  const serverMsgs = [];

  const gw = await taoGateway({
    port: 19158,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') connInfo = data;
      if (ev === 'server:upgrade') upgradedTo = data.transport;
      if (ev === 'server:msg') serverMsgs.push(data);
    },
  });

  const an = taoClient('http://127.0.0.1:19158', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  const idBeforeConnect = an.id;
  let idOnConnect = null;
  let readyRooms = null;

  const readyPromise = waitEvent(an, 'ready', 2000).then(([payload]) =&gt; {
    readyRooms = payload?.rooms ?? [];
  });

  await new Promise((done) =&gt; {
    an.on('connect', () =&gt; {
      idOnConnect = an.id;
      // Gửi ngay lập tức trước khi db.getRoomsForUser (40ms) chạy xong
      an.emit('msg:send', { room: 'lab:302', text: 'Tin som gui ngay luc connect' });
      setTimeout(done, 250);
    });
  });

  await readyPromise.catch(() =&gt; {});
  an.close();
  await gw.close();

  const c1 = idBeforeConnect === undefined &amp;&amp; typeof idOnConnect === 'string';
  const c2 = connInfo?.transport === 'polling' &amp;&amp; connInfo?.onlySelfRoom === true;
  const c3 = upgradedTo === 'websocket';
  const c4 = serverMsgs.some((m) =&gt; m.text === 'Tin som gui ngay luc connect');
  const c5 = Array.isArray(readyRooms) &amp;&amp; readyRooms.includes('user:101') &amp;&amp; readyRooms.includes('lab:302');

  console.log(&#96;client: truoc connect c.id=&#36;{idBeforeConnect} · luc connect c.id=&#36;{idOnConnect ? 'co gia tri' : 'undefined'}&#96;);
  console.log(&#96;server: connection transport=&#36;{connInfo?.transport} · onlySelfRoom=&#36;{connInfo?.onlySelfRoom} · userId=&#36;{connInfo?.userId}&#96;);
  console.log(&#96;server: upgrade -&gt; &#36;{upgradedTo}&#96;);
  console.log(&#96;server: nhan tin som ngay luc connect=&#36;{c4 ? 'CO' : 'KHONG'}&#96;);
  console.log(&#96;client: nhan 'ready' voi rooms=&#36;{JSON.stringify(readyRooms)}&#96;);

  const pass = c1 &amp;&amp; c2 &amp;&amp; c3 &amp;&amp; c4 &amp;&amp; c5;
  console.log(&#96;KQ Task 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask4Disconnect() {
  console.log('=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===');
  const db = taoDuLieuMau();
  let lastServerReason = null;

  const gw = await taoGateway({
    port: 19160,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:disconnect') lastServerReason = data.reason;
    },
  });
  const proxy = await taoProxyMang(19160, 19161);

  // Phần A: 4 kịch bản disconnect
  // 1) Server đá client
  lastServerReason = null;
  let r1Client = null, r1Active = null;
  gw.io.once('connection', (s) =&gt; setTimeout(() =&gt; s.disconnect(true), 80));
  const c1 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await new Promise((done) =&gt; {
    c1.on('disconnect', (r) =&gt; { r1Client = r; r1Active = c1.active; c1.close(); setTimeout(done, 80); });
  });
  console.log(&#96;1) Server kick     -&gt; server="&#36;{lastServerReason}" · client="&#36;{r1Client}" · active=&#36;{r1Active}&#96;);

  // 2) Client chủ động đăng xuất
  lastServerReason = null;
  let r2Client = null, r2Active = null;
  const c2 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c2, 'connect');
  await sleep(60);
  const p2 = new Promise((done) =&gt; {
    c2.on('disconnect', (r) =&gt; { r2Client = r; r2Active = c2.active; setTimeout(done, 80); });
  });
  c2.disconnect();
  await p2;
  console.log(&#96;2) Client logout   -&gt; server="&#36;{lastServerReason}" · client="&#36;{r2Client}" · active=&#36;{r2Active}&#96;);

  // 3) Cắt TCP qua proxy (Wi-Fi -&gt; 4G)
  lastServerReason = null;
  let r3Client = null, r3Active = null;
  const c3 = taoClient('http://127.0.0.1:19161', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c3, 'connect');
  await sleep(80);
  const p3 = new Promise((done) =&gt; {
    c3.on('disconnect', (r) =&gt; { r3Client = r; r3Active = c3.active; c3.close(); setTimeout(done, 80); });
  });
  proxy.cutAll();
  await p3;
  console.log(&#96;3) Cat TCP (proxy) -&gt; server="&#36;{lastServerReason}" · client="&#36;{r3Client}" · active=&#36;{r3Active}&#96;);

  // 4) Đóng băng mạng (ping timeout) với pingInterval=400, pingTimeout=400 để đo trong ~1s
  let r4Server = null, r4Client = null, r4Active = null;
  let upgraded4 = false;
  const gwPing = await taoGateway({
    port: 19162,
    db,
    pingInterval: 400,
    pingTimeout: 400,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:upgrade') upgraded4 = true;
      if (ev === 'server:disconnect') r4Server = data.reason;
    },
  });
  const proxyPing = await taoProxyMang(19162, 19163);
  const c4 = taoClient('http://127.0.0.1:19163', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c4, 'connect');
  // Đợi nâng cấp lên WebSocket rồi đóng băng đường ống TCP
  for (let i = 0; i &lt; 20 &amp;&amp; !upgraded4; i++) await sleep(30);
  const p4 = new Promise((done) =&gt; {
    c4.on('disconnect', (r) =&gt; { r4Client = r; r4Active = c4.active; c4.close(); done(); });
  });
  proxyPing.freezeAll();
  await p4;
  for (let i = 0; i &lt; 20 &amp;&amp; !r4Server; i++) await sleep(50);
  await proxyPing.close();
  await gwPing.close();
  console.log(&#96;4) Mang dong bang  -&gt; server="&#36;{r4Server}" · client="&#36;{r4Client}" · active=&#36;{r4Active}&#96;);

  // Phần B: Debounce presence 2 giây
  let debounceCancelled = false;
  const dbB = taoDuLieuMau();
  const gwB = await taoGateway({
    port: 19166,
    db: dbB,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:debounce-cancelled' &amp;&amp; data.userId === 101) debounceCancelled = true;
    },
  });
  const proxyB = await taoProxyMang(19166, 19167);

  const binh = taoClient('http://127.0.0.1:19166', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'ready');
  const seenByBinh = [];
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) seenByBinh.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19167', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'ready');
  await sleep(100);

  // Rớt Wi-Fi -&gt; 4G (cắt TCP), nối lại trong ~0.3s (&lt; 2s debounce)
  proxyB.cutAll();
  await waitEvent(an, 'ready');
  await sleep(300);
  const afterFlicker = [...seenByBinh];

  // Đăng xuất chủ động -&gt; phải báo offline NGAY (&lt; 300ms, không chờ 2s)
  an.disconnect();
  await sleep(250);
  const afterLogout = [...seenByBinh];

  binh.close();
  await proxyB.close();
  await gwB.close();
  await proxy.close();
  await gw.close();

  console.log(&#96;Presence sau doi mang (debounce 2s): Binh thay=&#36;{JSON.stringify(afterFlicker)} · huy hen gio=&#36;{debounceCancelled}&#96;);
  console.log(&#96;Presence sau dang xuat chu dong:     Binh thay=&#36;{JSON.stringify(afterLogout)}&#96;);

  const okReasons =
    lastServerReason === 'transport close' &amp;&amp;
    r1Client === 'io server disconnect' &amp;&amp; r1Active === false &amp;&amp;
    r2Client === 'io client disconnect' &amp;&amp; r2Active === false &amp;&amp;
    r3Client === 'transport close' &amp;&amp; r3Active === true &amp;&amp;
    r4Server === 'ping timeout' &amp;&amp; r4Client === 'ping timeout' &amp;&amp; r4Active === true;
  const okDebounce =
    debounceCancelled === true &amp;&amp;
    JSON.stringify(afterFlicker) === JSON.stringify(['online']) &amp;&amp;
    JSON.stringify(afterLogout) === JSON.stringify(['online', 'offline']);

  const pass = okReasons &amp;&amp; okDebounce;
  console.log(&#96;KQ Task 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask5State() {
  console.log('=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===');
  const db = taoDuLieuMau();
  const seenTokens = [];
  const gw = await taoGateway({
    port: 19164,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection' &amp;&amp; data.userId === 101) seenTokens.push(data.token);
    },
  });
  const proxy = await taoProxyMang(19164, 19165);

  let currentToken = 'tok-an-v1';
  const receivedIds = new Set();
  let backfilledMissed = null;
  let resolveBackfill;
  const backfillPromise = new Promise((r) =&gt; {
    resolveBackfill = r;
  });

  const an = taoClient('http://127.0.0.1:19165', {
    getToken: () =&gt; currentToken,
    resumeRoom: 'lab:302',
    onBackfill: (missed) =&gt; {
      backfilledMissed = missed;
      for (const m of missed) receivedIds.add(m.id);
      resolveBackfill(missed);
    },
  });

  let firstSid = null;
  let secondSid = null;
  let idAtReconnectEvent = 'CHUA_CHAY';
  let restoredDraft = null;

  an.io.on('reconnect', () =&gt; {
    idAtReconnectEvent = an.id; // phải là undefined vì reconnect chạy TRƯỚC connect
  });
  an.on('msg:new', (m) =&gt; {
    receivedIds.add(m.id);
  });
  an.on('draft:restore', (text) =&gt; {
    restoredDraft = text;
  });

  // Lần connect 1
  const [ready1] = await waitEvent(an, 'ready');
  firstSid = an.id;

  // An gõ bản nháp và nhận 2 tin nhắn trực tiếp (#2, #3)
  an.emit('draft:update', 'May hien song kenh 2 bi nhieu');
  const m2 = db.addMessage('lab:302', 'Binh', 'Phong 302 da mo cua');
  gw.io.to('lab:302').emit('msg:new', m2);
  const m3 = db.addMessage('lab:302', 'Binh', 'Nho kiem tra day nguon');
  gw.io.to('lab:302').emit('msg:new', m3);
  await sleep(120);

  // Làm mới token sang v2 rồi cắt mạng TCP
  currentToken = 'tok-an-v2';
  proxy.cutAll();

  // Trong lúc An vắng mặt, server phát thêm 3 tin (#4, #5, #6)
  for (const text of ['Tin vang 1', 'Tin vang 2', 'Tin vang 3']) {
    const m = db.addMessage('lab:302', 'Binh', text);
    gw.io.to('lab:302').emit('msg:new', m);
  }

  // Đợi An tự nối lại, nhận 'ready' lần 2 và nhận backfill tự động từ client-helper.mjs
  const [ready2] = await waitEvent(an, 'ready', 3000);
  secondSid = an.id;
  await Promise.race([backfillPromise, sleep(1500)]);

  // Kiểm bảo mật: Cuong (không có quyền lab:staff) giả mạo resume lab:staff
  const cuong = taoClient('http://127.0.0.1:19164', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'ready');
  const attackerRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });

  an.close();
  cuong.close();
  await proxy.close();
  await gw.close();

  const sidChanged = Boolean(firstSid &amp;&amp; secondSid &amp;&amp; firstSid !== secondSid);
  const sortedIds = [...receivedIds].sort((a, b) =&gt; a - b);
  const backfilledCount = Array.isArray(backfilledMissed) ? backfilledMissed.length : 0;

  console.log(&#96;Reconnect: c.id luc event 'reconnect'=&#36;{idAtReconnectEvent} · sidChanged=&#36;{sidChanged}&#96;);
  console.log(&#96;Refresh token: cac token server nhan=&#36;{JSON.stringify(seenTokens)}&#96;);
  console.log(&#96;Pattern 1 (durable rooms): lan 1=&#36;{JSON.stringify(ready1.rooms)} · lan 2=&#36;{JSON.stringify(ready2.rooms)}&#96;);
  console.log(&#96;Pattern 2 (draft theo userId): khoi phuc="&#36;{restoredDraft}"&#96;);
  console.log(&#96;Pattern 3 (client auto-resume tu #3): bu &#36;{backfilledCount} tin · tong nhan=&#36;{JSON.stringify(sortedIds)} (mat &#36;{5 - sortedIds.length})&#96;);
  console.log(&#96;Bao mat (Cuong resume lab:staff): phan hoi=&#36;{JSON.stringify(attackerRes)}&#96;);

  const pass =
    idAtReconnectEvent === undefined &amp;&amp;
    sidChanged &amp;&amp;
    JSON.stringify(seenTokens) === JSON.stringify(['tok-an-v1', 'tok-an-v2']) &amp;&amp;
    ready2.rooms.includes('lab:302') &amp;&amp;
    restoredDraft === 'May hien song kenh 2 bi nhieu' &amp;&amp;
    backfilledCount === 3 &amp;&amp;
    JSON.stringify(sortedIds) === JSON.stringify([2, 3, 4, 5, 6]) &amp;&amp;
    attackerRes?.error === 'forbidden';

  console.log(&#96;KQ Task 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

const mode = process.argv[2] ?? 'all';
if (mode === '1') {
  await chayTask1ChanDoan();
} else if (mode === '2') {
  process.exit((await chayTask2Auth()) ? 0 : 1);
} else if (mode === '3') {
  process.exit((await chayTask3Connect()) ? 0 : 1);
} else if (mode === '4') {
  process.exit((await chayTask4Disconnect()) ? 0 : 1);
} else if (mode === '5') {
  process.exit((await chayTask5State()) ? 0 : 1);
} else if (mode === 'all') {
  const results = [
    await chayTask2Auth(),
    await chayTask3Connect(),
    await chayTask4Disconnect(),
    await chayTask5State(),
  ];
  const passed = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(passed === results.length ? 0 : 1);
} else {
  console.log('Dung: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;');
  process.exit(2);
}
process.exit(0);</code></pre>
</details>

<p>The architecture of the lab gateway spans four clean responsibilities from handshake to state recovery:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Gate · io.use()</span><span class="lz-v">Runs BEFORE <code>connection</code>. Calls shared <code>extractToken()</code> (cookie → Bearer header → <code>auth.token</code>), verifies inside <code>try/catch</code>, sets <code>socket.data.user</code>, or rejects via <code>next(err)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · connection</span><span class="lz-v">Joins <code>user:&lt;id&gt;</code> and registers <code>lab:join</code>, <code>msg:send</code>, <code>draft:update</code>, <code>resume</code>, and <code>disconnect</code> synchronously BEFORE any <code>await</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Presence · debounce</span><span class="lz-v">Tracks <code>offlineTimers</code> by <code>userId</code>. Delays offline emit by 2 s for unexpected reasons (<code>transport close</code>, <code>ping timeout</code>, <code>transport error</code>); emits offline immediately on logout/kick.</span></div>
<div class="lz-layer"><span class="lz-k">State · 3 patterns</span><span class="lz-v">Pattern 1 re-joins durable DB rooms; Pattern 2 restores <code>draftsByUser</code> (keyed by <code>userId</code> + TTL); Pattern 3 pairs client-side <code>lastEventId</code> auto-resume with server-side <code>db.canAccessRoom()</code> check; finishes with <code>socket.emit('ready')</code>.</span></div>
</div>

<p>Save the starter server as <code>chay/io-lab-1/khoi-dau/gateway.mjs</code> (note: bugs are intentionally unmarked so you diagnose them yourself in Task 1):</p>
<pre><code class="language-javascript">// STARTER — LabFlow Live Desk Gateway
// Complete each TODO across Tasks 2 -&gt; 5.
import http from 'node:http';
import { Server } from 'socket.io';

export function parseCookieHeader(header = '') {
  if (!header) return {};
  return Object.fromEntries(
    header
      .split(';')
      .map((part) =&gt; part.trim())
      .filter(Boolean)
      .map((part) =&gt; {
        const idx = part.indexOf('=');
        return idx &lt; 0 ? [part, ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
  );
}

// TODO(Task 2): read token from all 3 sources in priority order:
//   1) cookies.token
//   2) headers.authorization (strip "Bearer " prefix)
//   3) auth?.token
export function extractToken({ cookies, headers, auth }) {
  return auth?.token ?? null;
}

export async function taoGateway({
  port,
  db,
  debounceMs = 2000,
  draftTtlMs = 60000,
  pingInterval = 25000,
  pingTimeout = 20000,
  onLog = () =&gt; {},
}) {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { pingInterval, pingTimeout });

  const onlineUserIds = new Set();
  // TODO(Task 5): store drafts keyed by userId with TTL and clear timers in close()
  const draftsBySocket = new Map();

  // TODO(Task 2): guard verifyToken() against malformed tokens and finish every branch with next()
  io.use((socket, next) =&gt; {
    const token = extractToken({
      cookies: parseCookieHeader(socket.request.headers.cookie),
      headers: socket.request.headers,
      auth: socket.handshake.auth,
    });
    if (!token) return next(new Error('missing token'));
    const user = db.verifyToken(token);
    if (!user) return next(new Error('unauthorized'));
    socket.data.userId = user.userId;
    socket.data.user = user;
    next();
  });

  // TODO(Task 3, Task 4, Task 5):
  // - Task 3: order connection setup so early events are never dropped, join durable rooms, and emit 'ready'.
  // - Task 4: classify disconnect reasons to debounce presence by debounceMs on unexpected drops,
  //           while intentional disconnects emit offline immediately; cancel the timer on fast reconnect.
  // - Task 5: combine all 3 patterns (DB durable rooms, userId-keyed draft + TTL, permission check in resume/lab:join/msg:send).
  io.on('connection', async (socket) =&gt; {
    const { userId, name } = socket.data.user;
    const initRooms = [...socket.rooms];
    onLog('server:connection', {
      userId,
      name,
      transport: socket.conn.transport.name,
      onlySelfRoom: initRooms.length === 1 &amp;&amp; initRooms[0] === socket.id,
      token: socket.handshake.auth?.token ?? '(header/cookie)',
    });

    socket.conn.on('upgrade', (t) =&gt; {
      onLog('server:upgrade', { userId, name, transport: t.name });
    });

    await db.getRoomsForUser(userId);

    socket.join(&#96;user:&#36;{userId}&#96;);

    onlineUserIds.add(userId);
    io.to('lab:302').emit('presence:update', { userId, name, online: true });

    socket.on('lab:join', (room) =&gt; {
      socket.join(room);
    });

    socket.on('msg:send', ({ room, text }) =&gt; {
      const msg = db.addMessage(room, name, text);
      onLog('server:msg', { id: msg.id, room, from: name, text });
      io.to(room).emit('msg:new', msg);
    });

    socket.on('draft:update', (text) =&gt; {
      draftsBySocket.set(socket.id, text);
    });

    socket.on('resume', ({ room, lastEventId }, ack) =&gt; {
      socket.join(room);
      const missed = db.getMessagesSince(room, lastEventId);
      ack?.({ missed });
    });

    socket.on('disconnect', (reason) =&gt; {
      onLog('server:disconnect', { userId, name, reason });
      onlineUserIds.delete(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: false });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    io,
    httpServer,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>

<p>And save the starter client factory as <code>chay/io-lab-1/khoi-dau/client-helper.mjs</code>:</p>
<pre><code class="language-javascript">// STARTER — Client factory for LabFlow Live Desk
import { io as createSocket } from 'socket.io-client';

// TODO(Task 2 &amp; Task 5):
// - Task 2: in 'connect_error', separate auth errors ('unauthorized' / 'missing token')
//           from network/transport errors to call onLogout or onNetworkError accordingly.
// - Task 5:
//   + pass auth as a callback function so every reconnect reads the latest token from getToken().
//   + track lastEventId on 'msg:new'; on reconnect (connect from the 2nd time onward)
//     if resumeRoom is set, emit('resume', { room: resumeRoom, lastEventId }, ack),
//     advance lastEventId, and call onBackfill?.(missed).
export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  const opts = {
    reconnection,
    reconnectionDelay: 250,
    reconnectionDelayMax: 400,
    randomizationFactor: 0,
    extraHeaders,
  };

  if (getToken) {
    opts.auth = { token: getToken() };
  }

  const socket = createSocket(url, opts);

  socket.on('connect_error', (err) =&gt; {
    onLogout?.(err.message);
  });

  return socket;
}</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all four bugs on the starter gateway (incident triage)</h4>
<p><strong>Why this step matters:</strong> On the job, you rarely write a gateway from scratch — you inherit one that misbehaves in production without inline "BUG HERE" comments. Before changing a single line of code, reproduce every reported symptom and trace it back to the exact file, line range, and Chapter 1 lesson (<a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">1.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">1.3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">1.5</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
<li>From the project root (<code>lab-io-1/</code>), run diagnostic mode (<code>1</code>) on the unmodified starter files:
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 1</code></pre></li>
<li>Inspect <code>gateway.mjs</code> and <code>client-helper.mjs</code> and fill out this 4-row triage table in your notes before opening the self-check key:</li>
</ol>
<table>
<thead><tr><th>Symptom from Task 1 output</th><th>Root cause (<code>file:line</code>)</th><th>Chapter 1 lesson</th></tr></thead>
<tbody>
<tr><td>1. Auth header rejected &amp; network error calls <code>logout</code></td><td><em>Fill in file:line…</em></td><td><em>1.x</em></td></tr>
<tr><td>2. Early message sent on <code>connect</code> silently dropped</td><td><em>Fill in file:line…</em></td><td><em>1.x</em></td></tr>
<tr><td>3. Presence flaps <code>["online","offline","online"]</code></td><td><em>Fill in file:line…</em></td><td><em>1.x</em></td></tr>
<tr><td>4. Draft lost &amp; Cuong reads <code>lab:staff</code></td><td><em>Fill in file:line…</em></td><td><em>1.x</em></td></tr>
</tbody>
</table>
<p>Expected output on the unmodified starter code (reproducing all four defects):</p>
<div class="out">=== TASK 1: CHAN DOAN 4 TRIEU CHUNG TREN GATEWAY KHOI DAU ===
[Trieu chung 1 - Auth]       header Authorization=THAT BAI · loi mang goi logout=CO (LOI)
[Trieu chung 2 - Connect]    tin gui ngay luc connect toi server=KHONG (ROI IM LANG)
[Trieu chung 3 - Presence]   chuoi trang thai Binh thay=["online","offline","online"] · nhap nhay=CO (LOI)
[Trieu chung 4 - State/Auth] ban nhap quay ve=KHONG (MAT) · Cuong doc trom lab:staff=CO (LO DU LIEU)</div>
<p>Notice what just happened: Cuong (<code>userId=303</code>, only authorized for <code>lab:405</code>) just read a confidential staff message from <code>lab:staff</code> without ever being granted access! Keep that threat model in mind for Task 5.</p>
<details><summary>Self-check diagnosis key (open only after filling your 4-row table)</summary>
<table>
<thead><tr><th>Symptom</th><th>Exact culprit (<code>file:line</code> in starter files)</th><th>Chapter 1 lesson</th></tr></thead>
<tbody>
<tr><td>1. Auth header rejected &amp; network error calls <code>logout</code></td><td><code>gateway.mjs:24–26</code> (<code>extractToken</code> ignores cookie &amp; Bearer header), <code>gateway.mjs:52</code> (<code>db.verifyToken</code> not wrapped in <code>try/catch</code>), <code>client-helper.mjs:30–32</code> (calls <code>onLogout</code> on every <code>connect_error</code>).</td><td>Lesson 1.4 (<code>io-1-4-auth</code>)</td></tr>
<tr><td>2. Early message sent on <code>connect</code> silently dropped</td><td><code>gateway.mjs:79</code> (<code>await db.getRoomsForUser(userId)</code> pauses 40 ms <em>before</em> <code>socket.on('msg:send')</code> at lines 90–94).</td><td>Lesson 1.1 (<code>io-1-1-connect</code>)</td></tr>
<tr><td>3. Presence flaps <code>["online","offline","online"]</code></td><td><code>gateway.mjs:106–110</code> (<code>disconnect</code> emits <code>online: false</code> immediately for all reasons without debounce) and <code>gateway.mjs:83–84</code> (re-emits <code>online: true</code> unconditionally on reconnect).</td><td>Lesson 1.2 (<code>io-1-2-disconnect</code>)</td></tr>
<tr><td>4. Draft lost &amp; Cuong reads <code>lab:staff</code></td><td><code>gateway.mjs:42, 96–98</code> (<code>draftsBySocket</code> keyed by <code>socket.id</code> and never restored), <code>gateway.mjs:79–81</code> (durable rooms discarded), <code>gateway.mjs:100–104</code> (<code>resume</code> skips <code>db.canAccessRoom</code>), <code>client-helper.mjs:24–26</code> (static <code>opts.auth</code> &amp; no client auto-resume).</td><td>Lessons 1.3 &amp; 1.5 (<code>io-1-3-reconnect</code>, <code>io-1-5-state</code>)</td></tr>
</tbody>
</table>
</details>
<p><strong>Done when:</strong> You ran <code>kiem-thu.mjs 1</code>, observed the exact four failing lines above, and filled in all four rows of your diagnosis table matching the self-check key.</p>

<h4>Task 2 — Build a 3-source <code>io.use()</code> auth gate and safe <code>connect_error</code> handling</h4>
<p><strong>Why this step matters:</strong> Practises <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">Lesson 1.4</a>. Middleware runs <em>before</em> <code>connection</code> so unauthenticated sockets never enter your business handlers. Sharing one <code>extractToken()</code> function across cookie, <code>Authorization</code> header, and <code>handshake.auth</code> prevents auth drift between Express and Socket.IO, while wrapping verification in <code>try/catch</code> prevents an uncaught exception from crashing Node when a token is malformed. On the client, distinguishing auth failure from network failure stops Wi-Fi hiccups from logging users out.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>khoi-dau/gateway.mjs</code>, implement <code>extractToken({ cookies = {}, headers = {}, auth = {} })</code> to return the first non-empty token in strict priority order: <code>cookies.token</code> → <code>headers.authorization</code> (only when it starts with <code>'Bearer '</code>, stripping the prefix and trimming whitespace) → <code>auth?.token</code> → <code>null</code>.</li>
<li>In <code>io.use((socket, next) =&gt; ...)</code>, wrap the entire middleware body in <code>try/catch</code>. Return <code>next(new Error('missing token'))</code> when no token is found, and <code>next(new Error('unauthorized'))</code> when <code>db.verifyToken(token)</code> returns <code>null</code> or throws (for example on <code>tok-hong-json</code>). Assign <code>socket.data.userId</code> and <code>socket.data.user</code>, and always call <code>next()</code> on success so connections never hang until <code>connectTimeout</code>.</li>
<li>In <code>khoi-dau/client-helper.mjs</code>, update the <code>connect_error</code> listener so <code>onLogout?.(err.message)</code> runs <strong>only</strong> when <code>err.message</code> is <code>'unauthorized'</code> or <code>'missing token'</code>; every other error (such as <code>'xhr poll error'</code> on a dead port) must call <code>onNetworkError?.(err.message)</code> instead.</li>
</ol>
<p>Function contracts to implement (try writing the bodies yourself first; check Hint 3 if stuck) and verification command:</p>
<pre><code class="language-javascript">// Contract in gateway.mjs:
export function extractToken({ cookies = {}, headers = {}, auth = {} }) {
  // Priority: cookies.token -&gt; Bearer header -&gt; auth?.token -&gt; null
}

// Contract in client-helper.mjs:
// connect_error -&gt; 'unauthorized' | 'missing token' =&gt; onLogout(err.message)
//               -&gt; any other error                  =&gt; onNetworkError(err.message)</code></pre>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 2</code></pre>
<p>Expected output after fixing Task 2 (note: on case 7, the exact transport error text may vary slightly by OS/Node version, while <code>active=true · logout=false · netErr=true</code> must match):</p>
<div class="out">=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===
1) auth: { token }        -&gt; connect · server userId=101 · OK
2) Authorization Bearer   -&gt; connect · server userId=101 · OK
3) Cookie token=...       -&gt; connect · server userId=101 · OK
4) Token sai              -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
5) Thieu token            -&gt; connect_error "missing token" · active=false · logout=true · netErr=false · OK
6) Token hong (try/catch) -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
7) Cong chet (loi mang)   -&gt; connect_error "xhr poll error" · active=true · logout=false · netErr=true · OK
KQ Task 2: PASS (7/7)</div>
<p><strong>Done when:</strong> All 7 cases print <code>OK</code> and the final line prints <code>KQ Task 2: PASS (7/7)</code>. Notice that rejected auth middleware sets <code>socket.active=false</code> (client will NOT spam reconnects with a bad token), whereas an unreachable port keeps <code>active=true</code> and does NOT trigger logout.</p>

<h4>Task 3 — Fix the <code>connection</code> lifecycle and kill the <code>await</code> race condition</h4>
<p><strong>Why this step matters:</strong> Practises <a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">Lesson 1.1</a>. Inside <code>io.on('connection', socket =&gt; ...)</code>, the transport is still <code>polling</code> (WebSocket upgrade happens milliseconds later), <code>socket.rooms</code> holds only <code>socket.id</code>, and Socket.IO does <strong>not</strong> buffer incoming events waiting for you to register <code>socket.on(...)</code>. Putting <code>await db.getRoomsForUser(userId)</code> before <code>socket.on('msg:send', ...)</code> opens a 40 ms window where any immediate client emit disappears silently.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>khoi-dau/gateway.mjs</code>, keep the top of <code>io.on('connection', async (socket) =&gt; ...)</code> completely synchronous: log initial connection state, attach <code>socket.conn.on('upgrade', ...)</code>, call <code>socket.join('user:' + userId)</code>, and register <strong>every</strong> listener (<code>lab:join</code>, <code>msg:send</code>, <code>draft:update</code>, <code>resume</code>, <code>disconnect</code>) before the first <code>await</code>.</li>
<li>Only <em>after</em> all listeners are registered, run the async initialization phase:
  <ul>
    <li><code>const durableRooms = await db.getRoomsForUser(userId);</code></li>
    <li>Guard with <code>if (!socket.connected) return;</code> in case the client dropped during the 40 ms query.</li>
    <li>If <code>durableRooms.length &gt; 0</code>, call <code>await socket.join(durableRooms);</code>.</li>
    <li>Emit <code>socket.emit('ready', { rooms: [...socket.rooms].filter((r) =&gt; r !== socket.id) });</code> at the end of setup.</li>
  </ul>
</li>
<li>Run Task 3 verification:</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 3</code></pre>
<p>Expected output:</p>
<div class="out">=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===
client: truoc connect c.id=undefined · luc connect c.id=co gia tri
server: connection transport=polling · onlySelfRoom=true · userId=101
server: upgrade -&gt; websocket
server: nhan tin som ngay luc connect=CO
client: nhan 'ready' voi rooms=["user:101","lab:302"]
KQ Task 3: PASS</div>
<p><strong>Done when:</strong> Server logs <code>transport=polling</code> and <code>onlySelfRoom=true</code> at <code>connection</code>, upgrades to <code>websocket</code>, receives the immediate message emitted inside client <code>connect</code> (<code>CO</code>), delivers <code>ready</code> with <code>["user:101","lab:302"]</code>, and prints <code>KQ Task 3: PASS</code>.</p>

<h4>Task 4 — Classify four <code>disconnect</code> reasons and debounce presence for 2 seconds</h4>
<p><strong>Why this step matters:</strong> Practises <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">Lesson 1.2</a>. Every <code>disconnect</code> handler receives a <code>reason</code> string, not an <code>Error</code>. Intentional disconnects (server kick or client logout) set <code>socket.active=false</code> and must broadcast offline immediately. Unexpected drops (<code>transport close</code>, <code>ping timeout</code>, <code>transport error</code>) auto-reconnect (<code>active=true</code>), so broadcasting offline immediately causes avatar flickering whenever a student switches Wi-Fi to 4G. (Note: to keep the lab fast, Task 4's freeze sub-test temporarily shrinks <code>pingInterval</code>/<code>pingTimeout</code> to 400 ms/400 ms instead of Socket.IO's default 25 s/20 s, which you will tune deeply in <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">Lesson 2.2</a>.)</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>khoi-dau/gateway.mjs</code>, define <code>offlineTimers = new Map()</code> (keyed by <code>userId</code>) and <code>UNEXPECTED_REASONS = new Set(['transport close', 'ping timeout', 'transport error'])</code>.</li>
<li>In <code>socket.on('disconnect', (reason) =&gt; ...)</code> (kept synchronous before <code>await</code>):
  <ul>
    <li>If <code>UNEXPECTED_REASONS.has(reason)</code>: clear any existing timer for <code>userId</code>, schedule a new <code>setTimeout</code> of <code>debounceMs</code> (2000 ms) that deletes <code>userId</code> from <code>offlineTimers</code> and <code>onlineUserIds</code> and emits <code>presence:update { userId, name, online: false }</code> to <code>lab:302</code>, call <code>timer.unref()</code>, and save it in <code>offlineTimers</code>.</li>
    <li>Otherwise (intentional logout or server kick): clear and delete any pending timer in <code>offlineTimers</code>, delete <code>userId</code> from <code>onlineUserIds</code>, and emit <code>presence:update { userId, name, online: false }</code> immediately.</li>
  </ul>
</li>
<li><strong>Exact placement in <code>connection</code>:</strong> Place the presence block <strong>AFTER <code>await socket.join(durableRooms)</code></strong> (and after <code>if (!socket.connected) return;</code>) — do <strong>NOT</strong> leave it at the top of <code>connection</code> before your listeners or before the <code>await</code>. Doing so guarantees a client that disconnects mid-query never emits a ghost <code>online: true</code>. Inside that block:
  <ul>
    <li>If <code>offlineTimers.has(userId)</code>: call <code>clearTimeout(offlineTimers.get(userId))</code>, delete it from <code>offlineTimers</code>, call <code>onLog('server:debounce-cancelled', { userId, name })</code>, and do <strong>not</strong> emit <code>online: true</code> again.</li>
    <li>Else if <code>!onlineUserIds.has(userId)</code>: add <code>userId</code> to <code>onlineUserIds</code> and emit <code>presence:update { userId, name, online: true }</code> to <code>lab:302</code>.</li>
  </ul>
</li>
<li>In <code>close()</code>, loop over <code>offlineTimers.values()</code>, call <code>clearTimeout</code> on each timer, and clear the Map so Node exits cleanly.</li>
<li>Run Task 4 verification:</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 4</code></pre>
<p>Expected output:</p>
<div class="out">=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===
1) Server kick     -&gt; server="server namespace disconnect" · client="io server disconnect" · active=false
2) Client logout   -&gt; server="client namespace disconnect" · client="io client disconnect" · active=false
3) Cat TCP (proxy) -&gt; server="transport close" · client="transport close" · active=true
4) Mang dong bang  -&gt; server="ping timeout" · client="ping timeout" · active=true
Presence sau doi mang (debounce 2s): Binh thay=["online"] · huy hen gio=true
Presence sau dang xuat chu dong:     Binh thay=["online","offline"]
KQ Task 4: PASS</div>
<p><strong>Done when:</strong> All four reason pairs and <code>active</code> flags match, Binh sees only <code>["online"]</code> across the Wi-Fi drop (zero flap, timer cancelled), explicit logout produces <code>["online","offline"]</code> immediately, and the run prints <code>KQ Task 4: PASS</code>. (Multi-tab reference counting and avoiding O(N²) presence broadcasts are covered next in <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Lesson 4.1</a> and <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Lesson 4.3</a>.)</p>

<h4>Task 5 — Survive reconnect: combine all 3 state patterns (server + client), refresh token, and block forged <code>resume</code></h4>
<p><strong>Why this step matters:</strong> Practises <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">Lesson 1.3</a> and <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">Lesson 1.5</a>. After a reconnect, <code>socket.id</code> changes, <code>socket.rooms</code> resets, <code>socket.data</code> starts empty, and every message emitted during the outage is gone forever (because Socket.IO defaults to at-most-once delivery — explored in <a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">Lesson 6.1</a>). Real apps combine all three state patterns at once: server-side recovery, a callback for <code>auth</code> so refreshed tokens take effect on reconnect, client-side cursor tracking + automatic <code>resume</code> on reconnect, and server-side room authorization that never trusts client payloads.</p>
<p><strong>What to do:</strong></p>
<ol>
<li><strong>Dynamic token refresh (<code>client-helper.mjs</code>):</strong> change <code>opts.auth = { token: getToken() }</code> to the callback form <code>opts.auth = (cb) =&gt; cb({ token: getToken() })</code> so every reconnect fetches the freshest token.</li>
<li><strong>Pattern 1 (already wired in Task 3):</strong> verify durable rooms (<code>lab:302</code>) are re-joined from <code>db.getRoomsForUser(userId)</code> on every reconnect.</li>
<li><strong>Pattern 2 (<code>gateway.mjs</code>):</strong> replace <code>draftsBySocket</code> with <code>draftsByUser = new Map()</code> storing <code>{ text, timer }</code> keyed by <code>userId</code>:
  <ul>
    <li>Inside <code>socket.on('draft:update', (text) =&gt; ...)</code>: if an older draft entry exists for <code>userId</code>, call <code>clearTimeout(old.timer)</code> first to reset the TTL; then create a new <code>setTimeout(() =&gt; draftsByUser.delete(userId), draftTtlMs)</code>, <strong>call <code>timer.unref()</code></strong>, and store <code>{ text, timer }</code>.</li>
    <li>Inside <code>close()</code>: iterate <code>draftsByUser.values()</code> and call <code>clearTimeout(entry.timer)</code>, then clear the Map. <strong>Do not skip <code>unref()</code> and <code>clearTimeout</code> in <code>close()</code></strong> — otherwise the 60-second TTL timer keeps Node's event loop alive and causes the test process to hang for up to 60 seconds instead of exiting within 10 seconds.</li>
    <li>In <code>connection</code> (after presence, before emitting <code>'ready'</code>): if <code>draftsByUser.has(userId)</code>, emit <code>socket.emit('draft:restore', savedDraft.text)</code>.</li>
  </ul>
</li>
<li><strong>Pattern 3 — Server half + Security (<code>gateway.mjs</code>):</strong> in <code>socket.on('resume', ({ room, lastEventId = 0 }, ack) =&gt; ...)</code>, check <code>if (!db.canAccessRoom(userId, room)) return ack?.({ error: 'forbidden' });</code> <em>before</em> joining the room or reading messages. Also guard <code>lab:join</code> and <code>msg:send</code> with <code>if (!db.canAccessRoom(userId, room)) return;</code>.</li>
<li><strong>Pattern 3 — Client half (<code>client-helper.mjs</code>):</strong> keep the cursor and auto-resume inside <code>taoClient(url, { ..., resumeRoom, onBackfill })</code>:
  <ul>
    <li>Maintain <code>let lastEventId = 0</code> and <code>let hasConnectedOnce = false</code> inside <code>taoClient</code>.</li>
    <li>Listen to <code>socket.on('msg:new', (msg) =&gt; ...)</code> and advance <code>lastEventId</code> whenever <code>msg?.id &gt; lastEventId</code>.</li>
    <li>Listen to <code>socket.on('connect', () =&gt; ...)</code>: on the first connect, mark <code>hasConnectedOnce = true</code> and return; on any subsequent reconnect when <code>resumeRoom</code> is provided, emit <code>socket.emit('resume', { room: resumeRoom, lastEventId }, (res) =&gt; ...)</code>, advance <code>lastEventId</code> across all returned <code>missed</code> messages, and call <code>onBackfill?.(missed, res)</code>. (Notice this works smoothly right inside <code>connect</code> because Task 3 registered server <code>socket.on('resume')</code> synchronously before <code>await</code>!)</li>
  </ul>
</li>
<li>Run Task 5 verification:</li>
</ol>
<pre><code class="language-javascript">// Contract in client-helper.mjs (Task 5):
export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  // 1) opts.auth callback using getToken()
  // 2) track lastEventId on 'msg:new'
  // 3) on reconnect (connect #2+), emit 'resume' for resumeRoom, advance lastEventId, invoke onBackfill(missed, res)
}</code></pre>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 5</code></pre>
<p>Expected output:</p>
<div class="out">=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===
Reconnect: c.id luc event 'reconnect'=undefined · sidChanged=true
Refresh token: cac token server nhan=["tok-an-v1","tok-an-v2"]
Pattern 1 (durable rooms): lan 1=["user:101","lab:302"] · lan 2=["user:101","lab:302"]
Pattern 2 (draft theo userId): khoi phuc="May hien song kenh 2 bi nhieu"
Pattern 3 (client auto-resume tu #3): bu 3 tin · tong nhan=[2,3,4,5,6] (mat 0)
Bao mat (Cuong resume lab:staff): phan hoi={"error":"forbidden"}
KQ Task 5: PASS</div>
<p><strong>Done when:</strong> <code>c.id</code> is confirmed <code>undefined</code> at the Manager <code>reconnect</code> event and changed at <code>connect</code>, server receives <code>["tok-an-v1","tok-an-v2"]</code>, draft restores intact, <code>client-helper.mjs</code> automatically resumes from <code>#3</code> and backfills all 3 missed messages (0 lost) via <code>onBackfill</code>, Cuong's attack gets <code>{"error":"forbidden"}</code>, and the line prints <code>KQ Task 5: PASS</code>.</p>

<h4>Task 6 — End-to-end acceptance run</h4>
<p><strong>Why this step matters:</strong> Fixing one bug often breaks another (for example, moving handlers before <code>await</code> can break presence ordering if you are not careful). Running all four suites sequentially confirms every invariant holds together and no timers or sockets leak.</p>
<p><strong>What to do:</strong> Run the full suite from the project root:</p>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs all</code></pre>
<p>Expected output:</p>
<div class="out">=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===
1) auth: { token }        -&gt; connect · server userId=101 · OK
2) Authorization Bearer   -&gt; connect · server userId=101 · OK
3) Cookie token=...       -&gt; connect · server userId=101 · OK
4) Token sai              -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
5) Thieu token            -&gt; connect_error "missing token" · active=false · logout=true · netErr=false · OK
6) Token hong (try/catch) -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
7) Cong chet (loi mang)   -&gt; connect_error "xhr poll error" · active=true · logout=false · netErr=true · OK
KQ Task 2: PASS (7/7)
=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===
client: truoc connect c.id=undefined · luc connect c.id=co gia tri
server: connection transport=polling · onlySelfRoom=true · userId=101
server: upgrade -&gt; websocket
server: nhan tin som ngay luc connect=CO
client: nhan 'ready' voi rooms=["user:101","lab:302"]
KQ Task 3: PASS
=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===
1) Server kick     -&gt; server="server namespace disconnect" · client="io server disconnect" · active=false
2) Client logout   -&gt; server="client namespace disconnect" · client="io client disconnect" · active=false
3) Cat TCP (proxy) -&gt; server="transport close" · client="transport close" · active=true
4) Mang dong bang  -&gt; server="ping timeout" · client="ping timeout" · active=true
Presence sau doi mang (debounce 2s): Binh thay=["online"] · huy hen gio=true
Presence sau dang xuat chu dong:     Binh thay=["online","offline"]
KQ Task 4: PASS
=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===
Reconnect: c.id luc event 'reconnect'=undefined · sidChanged=true
Refresh token: cac token server nhan=["tok-an-v1","tok-an-v2"]
Pattern 1 (durable rooms): lan 1=["user:101","lab:302"] · lan 2=["user:101","lab:302"]
Pattern 2 (draft theo userId): khoi phuc="May hien song kenh 2 bi nhieu"
Pattern 3 (client auto-resume tu #3): bu 3 tin · tong nhan=[2,3,4,5,6] (mat 0)
Bao mat (Cuong resume lab:staff): phan hoi={"error":"forbidden"}
KQ Task 5: PASS
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Done when:</strong> All four suites pass back-to-back with <code>4/4 nhiem vu PASS</code> and the terminal prompt returns cleanly on its own within 10 seconds.</p>

<h3>⚠️ Common mistakes</h3>
<ul>
<li><strong>Symptom:</strong> Client gets zero response after calling <code>io()</code> until the server's <code>connectTimeout</code> expires (45 s default), then fires <code>disconnect reason="transport close" · active=true</code> and begins reconnecting — with zero <code>connect_error</code> events.<br><strong>Cause:</strong> An execution path inside <code>io.use()</code> returned early without calling <code>next()</code> or <code>next(err)</code>.<br><strong>Real measurement</strong> (with <code>connectTimeout: 2000</code> ms in <code>chay/io-lab-1/giai/demo-quen-next.mjs</code> to observe the timeout in 2 s instead of waiting 45 s):
<div class="out">[+  18ms] server: io.use() chay nhung QUEN goi next()
[+2019ms] client: disconnect reason="transport close" · active=true
[+2197ms] client: reconnect_attempt #1
[+2201ms] server: io.use() chay nhung QUEN goi next()
Tong connect_error=0 (client khong nhan phan hoi cho toi khi het connectTimeout)</div>
<strong>Fix:</strong> Audit every <code>if</code> branch and wrap middleware logic in <code>try/catch</code> so every path ends in either <code>next()</code> or <code>next(new Error(...))</code>.</li>
<li><strong>Symptom:</strong> Task 3 fails with <code>nhan tin som ngay luc connect=KHONG</code> even though <code>msg:send</code> handler exists in <code>gateway.mjs</code>.<br><strong>Cause:</strong> <code>await db.getRoomsForUser(userId)</code> ran <em>before</em> <code>socket.on('msg:send', ...)</code>. Because Socket.IO does not queue events for unregistered listeners (just like Node's <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">EventEmitter</a>), the early packet was dropped silently.<br><strong>Fix:</strong> Register all <code>socket.on(...)</code> handlers synchronously at the top of <code>connection</code>, then run async DB queries afterward.</li>
<li><strong>Symptom:</strong> Task 5 reports <code>cac token server nhan=["tok-an-v1","tok-an-v1"]</code> instead of picking up <code>tok-an-v2</code> after reconnect.<br><strong>Cause:</strong> Passing a static object <code>auth: { token: getToken() }</code> evaluates <code>getToken()</code> only once when creating the socket.<br><strong>Fix:</strong> Pass a function <code>auth: (cb) =&gt; cb({ token: getToken() })</code> so Socket.IO invokes it fresh on every reconnection attempt.</li>
<li><strong>Symptom:</strong> After a brief network drop, Binh sees <code>["online","online"]</code> instead of <code>["online"]</code>.<br><strong>Cause:</strong> On reconnect inside the 2-second debounce window, you cancelled the offline timer but still unconditionally emitted <code>presence:update { online: true }</code>.<br><strong>Fix:</strong> When cancelling a pending offline timer, skip emitting <code>online: true</code> because the user was never marked offline.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — passing JWTs in the URL query string or trusting client-supplied room IDs in <code>resume</code>.</strong> Putting a token in <code>io('https://api/?token=...')</code> leaks the credential into every nginx and reverse-proxy access log (see <a href="/courses/nginx/learn?lessonSlug=nginx-10-1-log-mac-dinh-bo-sot">Nginx 10.1</a> and <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication 4.5</a>); always send tokens via <code>auth</code> callback or <code>httpOnly</code> cookies. Equally dangerous: Pattern 3 moves the cursor to the client, <em>not</em> authorization trust — any attacker can open DevTools and emit <code>resume</code> with <code>{ room: 'lab:staff', lastEventId: 0 }</code>. Always re-check permissions on the server inside <code>resume</code>, <code>lab:join</code>, and <code>msg:send</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting that an in-process <code>Map</code> breaks once you scale to 2 workers.</strong> In this single-process lab, <code>draftsByUser</code> and <code>offlineTimers</code> live in RAM. The moment you run two Node workers behind nginx, a reconnecting client can land on the other worker and miss its draft or fail to cancel its offline timer. In <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chapter 5</a> and <a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Redis 5.5</a>, you move shared session state to Redis with a TTL.</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Mental model for each of the four fixes</summary><p>Think of the connection as four consecutive checkpoints: (1) <code>io.use()</code> is the security guard at the door — check all three ID pockets (cookie, header, <code>auth</code>) inside <code>try/catch</code>; (2) inside <code>connection</code>, plug in every microphone (<code>socket.on</code>) <em>before</em> walking to the filing cabinet (<code>await db...</code>); (3) when someone hangs up, check <em>why</em> (<code>reason</code>) before announcing they left; (4) when they call back, expect a brand-new phone extension (<code>socket.id</code>), so look up their draft by <code>userId</code>, let the client auto-send its <code>lastEventId</code> cursor on reconnect, and verify their badge before handing over missed meeting notes.</p></details>
<details><summary>Hint 2 — Exact order inside <code>io.on('connection')</code></summary><p>Use this exact order so Tasks 3, 4, and 5 never collide: (1) log initial transport &amp; rooms, attach <code>socket.conn.on('upgrade')</code>; (2) <code>socket.join('user:' + userId)</code>; (3) register <code>lab:join</code>, <code>msg:send</code>, <code>draft:update</code>, <code>resume</code>, and <code>disconnect</code> synchronously; (4) <code>await db.getRoomsForUser(userId)</code> and bail out if <code>!socket.connected</code>; (5) <code>await socket.join(durableRooms)</code>; (6) <strong>after joining durable rooms</strong>, cancel pending offline timer or broadcast <code>online: true</code>; (7) restore draft from <code>draftsByUser.get(userId)</code>; (8) <code>socket.emit('ready', ...)</code>.</p></details>
<details><summary>Hint 3 — Key snippets for Task 2, Task 4, and Task 5</summary>
<p><strong>Task 2 — 3-source <code>extractToken()</code> and client <code>connect_error</code> branching:</strong></p>
<pre><code class="language-javascript">// gateway.mjs
export function extractToken({ cookies = {}, headers = {}, auth = {} }) {
  if (cookies.token) return cookies.token;
  const authz = headers.authorization;
  if (typeof authz === 'string' &amp;&amp; authz.startsWith('Bearer ')) {
    return authz.slice('Bearer '.length).trim() || null;
  }
  return auth?.token ?? null;
}

// client-helper.mjs
const AUTH_ERRORS = new Set(['unauthorized', 'missing token']);
socket.on('connect_error', (err) =&gt; {
  if (AUTH_ERRORS.has(err.message)) onLogout?.(err.message);
  else onNetworkError?.(err.message);
});</code></pre>
<p><strong>Task 4 — Debounce only unexpected disconnect reasons:</strong></p>
<pre><code class="language-javascript">const UNEXPECTED_REASONS = new Set(['transport close', 'ping timeout', 'transport error']);
socket.on('disconnect', (reason) =&gt; {
  onLog('server:disconnect', { userId, name, reason });
  const prev = offlineTimers.get(userId);
  if (prev) clearTimeout(prev);
  if (UNEXPECTED_REASONS.has(reason)) {
    const timer = setTimeout(() =&gt; {
      offlineTimers.delete(userId);
      onlineUserIds.delete(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: false });
    }, debounceMs);
    timer.unref();
    offlineTimers.set(userId, timer);
  } else {
    offlineTimers.delete(userId);
    onlineUserIds.delete(userId);
    io.to('lab:302').emit('presence:update', { userId, name, online: false });
  }
});</code></pre>
<p><strong>Task 5 — Draft TTL timer reset + client auto-<code>resume</code> cursor:</strong></p>
<pre><code class="language-javascript">// gateway.mjs (Pattern 2 + Pattern 3 guard)
socket.on('draft:update', (text) =&gt; {
  const old = draftsByUser.get(userId);
  if (old?.timer) clearTimeout(old.timer);
  const timer = setTimeout(() =&gt; draftsByUser.delete(userId), draftTtlMs);
  timer.unref();
  draftsByUser.set(userId, { text, timer });
});

socket.on('resume', ({ room, lastEventId = 0 }, ack) =&gt; {
  if (!db.canAccessRoom(userId, room)) return ack?.({ error: 'forbidden' });
  socket.join(room);
  ack?.({ missed: db.getMessagesSince(room, lastEventId) });
});

// client-helper.mjs (auto-resume on reconnect)
let lastEventId = 0;
let hasConnectedOnce = false;
socket.on('msg:new', (msg) =&gt; {
  if (typeof msg?.id === 'number' &amp;&amp; msg.id &gt; lastEventId) lastEventId = msg.id;
});
socket.on('connect', () =&gt; {
  if (!hasConnectedOnce) { hasConnectedOnce = true; return; }
  if (!resumeRoom) return;
  socket.emit('resume', { room: resumeRoom, lastEventId }, (res) =&gt; {
    const missed = Array.isArray(res?.missed) ? res.missed : [];
    for (const m of missed) if (typeof m?.id === 'number' &amp;&amp; m.id &gt; lastEventId) lastEventId = m.id;
    onBackfill?.(missed, res);
  });
});</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Reproducing and diagnosing all 4 bugs</td><td>1</td><td>Ran <code>kiem-thu.mjs 1</code> on unmodified starter (reproducing all 4 lines) and completed the 4-row diagnosis table (<code>symptom → file:line → Lesson 1.x</code>) matching the self-check key.</td></tr>
<tr><td>Task 2 — 3-source <code>extractToken()</code>, <code>try/catch</code> in <code>io.use()</code>, and client <code>connect_error</code> branching</td><td>2</td><td><code>kiem-thu.mjs 2</code> prints <code>PASS (7/7)</code>: cookie, Bearer header, and <code>auth</code> pass; malformed token returns <code>unauthorized</code> without crashing; dead port does not call <code>onLogout</code>.</td></tr>
<tr><td>Task 3 — Synchronous handler registration, transport upgrade verification, and <code>ready</code> event</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>PASS</code>: <code>transport=polling</code> at connect, upgrades to <code>websocket</code>, immediate <code>msg:send</code> is received, and <code>ready</code> lists durable rooms.</td></tr>
<tr><td>Task 4 — 4 disconnect reasons and 2-second presence debounce</td><td>2</td><td><code>kiem-thu.mjs 4</code> prints <code>PASS</code>: all 4 reasons + <code>active</code> flags match; TCP drop produces zero offline flap (timer cancelled); logout emits offline immediately.</td></tr>
<tr><td>Task 5 — Reconnect + 3 state patterns (server + client auto-<code>resume</code>) + callback token refresh + <code>resume</code> authorization</td><td>2.5</td><td><code>kiem-thu.mjs 5</code> prints <code>PASS</code>: <code>c.id=undefined</code> at <code>reconnect</code>, <code>sidChanged=true</code>, server sees <code>tok-an-v2</code>, draft restored, <code>client-helper.mjs</code> auto-resumes 3 missed messages via <code>onBackfill</code>, Cuong blocked with <code>forbidden</code>.</td></tr>
<tr><td>Task 6 — Clean end-to-end run and timer cleanup</td><td>0.5</td><td><code>kiem-thu.mjs all</code> prints <code>4/4 nhiem vu PASS</code> and exits cleanly with code <code>0</code> within 10 seconds (no leaked timers or hanging sockets).</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 8/10, with zero security bypass on <code>resume</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete reference implementation of <code>chay/io-lab-1/giai/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// REFERENCE SOLUTION — LabFlow Live Desk Gateway
import http from 'node:http';
import { Server } from 'socket.io';

const UNEXPECTED_REASONS = new Set(['transport close', 'ping timeout', 'transport error']);

export function parseCookieHeader(header = '') {
  if (!header) return {};
  return Object.fromEntries(
    header
      .split(';')
      .map((part) =&gt; part.trim())
      .filter(Boolean)
      .map((part) =&gt; {
        const idx = part.indexOf('=');
        return idx &lt; 0 ? [part, ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
  );
}

// Task 2: shared extractToken() reading 3 sources in priority order
export function extractToken({ cookies = {}, headers = {}, auth = {} }) {
  if (cookies.token) return cookies.token;
  const authz = headers.authorization;
  if (typeof authz === 'string' &amp;&amp; authz.startsWith('Bearer ')) {
    return authz.slice('Bearer '.length).trim() || null;
  }
  return auth?.token ?? null;
}

export async function taoGateway({
  port,
  db,
  debounceMs = 2000,
  draftTtlMs = 60000,
  pingInterval = 25000,
  pingTimeout = 20000,
  onLog = () =&gt; {},
}) {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { pingInterval, pingTimeout });

  const onlineUserIds = new Set();
  const offlineTimers = new Map(); // Task 4: presence debounce timers keyed by userId
  const draftsByUser = new Map();  // Task 5 (Pattern 2): drafts keyed by userId + TTL

  // Task 2: auth middleware runs BEFORE connection, wrapped in try/catch
  io.use((socket, next) =&gt; {
    try {
      const token = extractToken({
        cookies: parseCookieHeader(socket.request.headers.cookie),
        headers: socket.request.headers,
        auth: socket.handshake.auth,
      });
      if (!token) return next(new Error('missing token'));

      const user = db.verifyToken(token);
      if (!user) return next(new Error('unauthorized'));

      socket.data.userId = user.userId;
      socket.data.user = user;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  // Tasks 3, 4, 5: sync listener registration BEFORE await, 3 state patterns, presence debounce
  io.on('connection', async (socket) =&gt; {
    const { userId, name } = socket.data.user;
    const initRooms = [...socket.rooms];
    onLog('server:connection', {
      userId,
      name,
      transport: socket.conn.transport.name,
      onlySelfRoom: initRooms.length === 1 &amp;&amp; initRooms[0] === socket.id,
      token: socket.handshake.auth?.token ?? '(header/cookie)',
    });

    socket.conn.on('upgrade', (t) =&gt; {
      onLog('server:upgrade', { userId, name, transport: t.name });
    });

    // Step 1 (sync): join personal room immediately
    socket.join(&#96;user:&#36;{userId}&#96;);

    // Step 3 (sync BEFORE any await): register all handlers so early events are never dropped
    socket.on('lab:join', (room) =&gt; {
      if (!db.canAccessRoom(userId, room)) return;
      socket.join(room);
    });

    socket.on('msg:send', ({ room, text }) =&gt; {
      if (!db.canAccessRoom(userId, room)) return;
      const msg = db.addMessage(room, name, text);
      onLog('server:msg', { id: msg.id, room, from: name, text });
      io.to(room).emit('msg:new', msg);
    });

    // Pattern 2: store draft keyed by userId with cleanup TTL
    socket.on('draft:update', (text) =&gt; {
      const old = draftsByUser.get(userId);
      if (old?.timer) clearTimeout(old.timer);
      const timer = setTimeout(() =&gt; draftsByUser.delete(userId), draftTtlMs);
      timer.unref();
      draftsByUser.set(userId, { text, timer });
    });

    // Pattern 3: re-check room permission BEFORE joining and returning missed messages
    socket.on('resume', ({ room, lastEventId = 0 }, ack) =&gt; {
      if (!db.canAccessRoom(userId, room)) {
        return ack?.({ error: 'forbidden' });
      }
      socket.join(room);
      const missed = db.getMessagesSince(room, lastEventId);
      ack?.({ missed });
    });

    // Step 4 (sync): disconnect handler with 2 s debounce for unexpected reasons
    socket.on('disconnect', (reason) =&gt; {
      onLog('server:disconnect', { userId, name, reason });
      if (UNEXPECTED_REASONS.has(reason)) {
        const prev = offlineTimers.get(userId);
        if (prev) clearTimeout(prev);
        const timer = setTimeout(() =&gt; {
          offlineTimers.delete(userId);
          onlineUserIds.delete(userId);
          io.to('lab:302').emit('presence:update', { userId, name, online: false });
        }, debounceMs);
        timer.unref();
        offlineTimers.set(userId, timer);
      } else {
        const prev = offlineTimers.get(userId);
        if (prev) {
          clearTimeout(prev);
          offlineTimers.delete(userId);
        }
        onlineUserIds.delete(userId);
        io.to('lab:302').emit('presence:update', { userId, name, online: false });
      }
    });

    // Pattern 1 (async): re-derive durable rooms from database
    const durableRooms = await db.getRoomsForUser(userId);
    if (!socket.connected) return;
    if (durableRooms.length) await socket.join(durableRooms);

    // Step 2: update presence — cancel offline timer on fast reconnect without re-emitting online
    if (offlineTimers.has(userId)) {
      clearTimeout(offlineTimers.get(userId));
      offlineTimers.delete(userId);
      onLog('server:debounce-cancelled', { userId, name });
    } else if (!onlineUserIds.has(userId)) {
      onlineUserIds.add(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: true });
    }

    // Pattern 2: restore unsent draft if present
    const savedDraft = draftsByUser.get(userId);
    if (savedDraft) {
      socket.emit('draft:restore', savedDraft.text);
    }

    // Tell client that room joins and state restoration are complete
    socket.emit('ready', { rooms: [...socket.rooms].filter((r) =&gt; r !== socket.id) });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    io,
    httpServer,
    async close() {
      for (const timer of offlineTimers.values()) clearTimeout(timer);
      offlineTimers.clear();
      for (const entry of draftsByUser.values()) clearTimeout(entry.timer);
      draftsByUser.clear();
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>
<p>Complete reference implementation of <code>chay/io-lab-1/giai/client-helper.mjs</code>:</p>
<pre><code class="language-javascript">// REFERENCE SOLUTION — Client factory for LabFlow Live Desk
import { io as createSocket } from 'socket.io-client';

const AUTH_ERRORS = new Set(['unauthorized', 'missing token']);

export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  const opts = {
    reconnection,
    reconnectionDelay: 250,
    reconnectionDelayMax: 400,
    randomizationFactor: 0,
    extraHeaders,
  };

  // Task 5: callback form runs on EVERY connect / reconnect to pick up refreshed tokens
  if (getToken) {
    opts.auth = (cb) =&gt; cb({ token: getToken() });
  }

  const socket = createSocket(url, opts);

  // Task 2: log out ONLY on auth errors; keep session alive on network/transport errors
  socket.on('connect_error', (err) =&gt; {
    if (AUTH_ERRORS.has(err.message)) {
      onLogout?.(err.message);
    } else {
      onNetworkError?.(err.message);
    }
  });

  // Task 5 (client half of Pattern 3): track lastEventId and auto-emit 'resume' on reconnect
  let lastEventId = 0;
  let hasConnectedOnce = false;

  socket.on('msg:new', (msg) =&gt; {
    if (typeof msg?.id === 'number' &amp;&amp; msg.id &gt; lastEventId) {
      lastEventId = msg.id;
    }
  });

  socket.on('connect', () =&gt; {
    if (!hasConnectedOnce) {
      hasConnectedOnce = true;
      return;
    }
    if (!resumeRoom) return;
    socket.emit('resume', { room: resumeRoom, lastEventId }, (res) =&gt; {
      const missed = Array.isArray(res?.missed) ? res.missed : [];
      for (const m of missed) {
        if (typeof m?.id === 'number' &amp;&amp; m.id &gt; lastEventId) {
          lastEventId = m.id;
        }
      }
      onBackfill?.(missed, res);
    });
  });

  return socket;
}</code></pre>
<p>Real output from running <code>node chay/io-lab-1/giai/kiem-thu.mjs all</code>:</p>
<div class="out">=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===
…
KQ Task 2: PASS (7/7)
=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===
…
KQ Task 3: PASS
=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===
…
KQ Task 4: PASS
=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===
…
KQ Task 5: PASS
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Why each design decision works:</strong> Registering all <code>socket.on(...)</code> handlers before <code>await db.getRoomsForUser()</code> closes the race window where incoming packets drop silently — including immediate client <code>resume</code> emits upon reconnect. Guarding with <code>if (!socket.connected) return;</code> and placing presence updates <em>after</em> <code>await socket.join(durableRooms)</code> prevents ghost presence events if a client drops mid-query. Unref'ing and explicitly clearing <code>offlineTimers</code> and <code>draftsByUser</code> timers in <code>close()</code> prevents memory leaks and hanging test processes. Finally, checking <code>db.canAccessRoom()</code> on every client-triggered event (<code>resume</code>, <code>lab:join</code>, <code>msg:send</code>) enforces authorization even if a compromised client tampers with event payloads.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Multi-tab resilience (bridge to Chapter 4):</strong> Connect <em>two</em> sockets for An (<code>tok-an-v1</code>) at the same time on port <code>19168</code> (two browser tabs), watch <code>presence:update</code> from Binh, then close only Tab 1 with <code>disconnect()</code> (wait 300 ms) and finally close Tab 2 (wait 300 ms). Right now, our <code>onlineUserIds</code> Set marks An offline immediately even though Tab 2 is still open! Replace the Set with a reference-count <code>Map&lt;userId, number&gt;</code>.<br><strong>Done when:</strong> Running your script (e.g. <code>node test-multitab.mjs</code>) prints <code>Sau dong Tab 1: Binh thay=["online"] · tabConLai=1</code> after closing Tab 1, and <code>Sau dong Tab 2: Binh thay=["online","offline"] · tabConLai=0</code> after closing Tab 2.</li>
<li><strong>Reconnect storm backoff measurement:</strong> Spawn 20 clients against a dead port (<code>19169</code>) in two runs — default jitter (<code>reconnectionDelay: 1000, reconnectionDelayMax: 5000, randomizationFactor: 0.5</code>) vs zero jitter (<code>randomizationFactor: 0</code>) — record the elapsed ms of each client's <code>reconnect_attempt</code> #1 and #2, and print <code>min..max</code> and spread (<code>max - min</code>).<br><strong>Done when:</strong> Your script prints two summary lines confirming the spread gap, e.g. <code>jitter=0   -&gt; attempt #1 spread ~0-30ms (tap trung quanh 1000ms)</code> vs <code>jitter=0.5 -&gt; attempt #1 spread ~700-1000ms (rai tu ~500ms den ~1500ms)</code>.</li>
<li><strong>Graceful deploy shutdown (<code>io.close()</code>):</strong> Connect An via the <code>taoClient(..., { resumeRoom: 'lab:302', onBackfill })</code> auto-resume helper you built in Task 5 on port <code>19170</code>, deliver message <code>#2</code>, call <code>await gw1.close()</code> while logging disconnect reasons on both sides, add messages <code>#3</code> and <code>#4</code> into the shared <code>db</code>, then start a fresh <code>gw2 = await taoGateway({ port: 19170, db })</code>.<br><strong>Done when:</strong> Your script prints both <code>Deploy close -&gt; server="server shutting down" · client="transport close" · active=true</code> and <code>Sau bat lai gw2 -&gt; backfilled=[3,4] · tong nhan=[2,3,4] (mat 0)</code> with zero manual reconnect calls.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>At a company or during an OJT backend project (such as Node.js/TypeScript realtime services at FPT Software or your own production VPS like cuongthai.com), connection-lifecycle bugs make up a huge share of support tickets: "chat silently drops the first message", "users get logged out on the elevator", or "green online dots blink constantly". Mastering this lab shows you debug realtime systems by protocol layer instead of sprinkling random <code>setTimeout</code> hacks.</p>
<ul>
<li><strong>Interview Q1:</strong> <em>"In Socket.IO, what actually survives a reconnect and what gets wiped?"</em><br><strong>Sample answer:</strong> Only HTTP-layer handshake inputs survive (cookies and <code>handshake.auth</code>, ideally provided as a callback so refreshed tokens are sent). Everything at the Socket.IO layer resets: new <code>socket.id</code>, empty <code>socket.rooms</code> (except its own id), empty <code>socket.data</code>, and any messages emitted while disconnected are lost. Therefore I key server state by <code>userId</code>, re-derive durable rooms on <code>connection</code>, and have the client track <code>lastEventId</code> and emit <code>resume</code> with server-side permission re-checks to backfill missed messages.</li>
<li><strong>Interview Q2:</strong> <em>"Why shouldn't you log a user out on every <code>connect_error</code> event, and why shouldn't you mark them offline immediately on every <code>disconnect</code>?"</em><br><strong>Sample answer:</strong> <code>connect_error</code> fires for both auth middleware rejection (<code>next(new Error('unauthorized'))</code>, where <code>active=false</code>) and transient network errors (<code>xhr poll error</code>, where <code>active=true</code>); logging out blindly kicks users out on a 2-second Wi-Fi drop. Similarly, <code>disconnect</code> fires for both intentional logouts (mark offline immediately) and unexpected drops like <code>transport close</code> or <code>ping timeout</code> (debounce offline for ~2 seconds and cancel the timer if the user reconnects in time).</li>
<li><strong>Interview Q3:</strong> <em>"Our <code>io.on('connection', async socket =&gt; ...)</code> awaits a database query before calling <code>socket.on('join', ...)</code>. What bug can that cause?"</em><br><strong>Sample answer:</strong> A race condition: Socket.IO does not queue events waiting for unregistered listeners. If the client emits <code>join</code> immediately upon <code>connect</code> while the server is still awaiting the database, the event is silently dropped with no error. The fix is to register all <code>socket.on</code> handlers synchronously first, then run async init and emit a <code>ready</code> signal.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Handshake</span><span class="v">The initial HTTP exchange where engine.io opens a session, passes cookies/headers/auth, and runs <code>io.use()</code> before <code>connection</code>.</span></div>
<div class="kv"><span class="k">Race condition</span><span class="v">A timing bug where a client emits an event before the server finishes an <code>await</code> and registers <code>socket.on()</code>, causing silent loss.</span></div>
<div class="kv"><span class="k">Disconnect reason</span><span class="v">A descriptive string passed to <code>disconnect</code> that separates intentional closes (<code>active=false</code>) from unexpected drops (<code>active=true</code>).</span></div>
<div class="kv"><span class="k">Presence debounce</span><span class="v">Delaying an offline broadcast (e.g., 2 seconds) on unexpected disconnects and cancelling it if the user reconnects in time.</span></div>
<div class="kv"><span class="k">Exponential backoff &amp; jitter</span><span class="v">Increasing reconnect delays (1 s, 2 s, 4 s, capped at 5 s) with random spread (±50%) to avoid reconnect storms.</span></div>
<div class="kv"><span class="k">Cursor / lastEventId</span><span class="v">The last message ID the client received, sent via <code>resume</code> after reconnect so the server can backfill missed events.</span></div>
<div class="kv"><span class="k">TTL (Time To Live)</span><span class="v">An expiration timeout on user-keyed server state (like drafts) so abandoned sessions do not leak memory forever.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Authenticate in <code>io.use()</code> via one shared <code>extractToken()</code> (cookie → Bearer header → <code>auth</code>) wrapped in <code>try/catch</code>, and distinguish auth vs network errors inside client <code>connect_error</code>.</li>
<li>Keep all <code>socket.on(...)</code> registrations synchronous at the top of <code>connection</code> — never put an <code>await</code> in front of them — then join durable rooms, update presence after <code>await socket.join(durableRooms)</code>, and emit <code>ready</code>.</li>
<li>React to <code>disconnect</code> by its <code>reason</code>: mark offline immediately on intentional closes, and debounce ~2 seconds on unexpected drops (<code>transport close</code>, <code>ping timeout</code>, <code>transport error</code>).</li>
<li>Treat every reconnect as a brand-new socket (new <code>socket.id</code>, empty rooms, empty <code>socket.data</code>): combine DB room re-join, <code>userId</code>-keyed drafts with resettable unref'd TTL timers cleared in <code>close()</code>, callback <code>auth</code> for token refresh, and client auto-<code>resume</code> backed by server room authorization.</li>
<li>Related deeper reads: <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-3-xac-thuc-phan-quyen-socket">Node.js 11.3 — Authenticate once, authorize every time</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5 — Keep-alive and timeouts</a>.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Official reference for io.use(), socket.data, socket.rooms, socket.join(), and server-side disconnect reasons.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Official reference for auth callbacks, connect_error, socket.active, Manager reconnect events, and backoff options.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Documentation Home</span><span class="lc-sub">Guides on middlewares, connection lifecycle, and connection state recovery trade-offs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài thực hành Lab · Vòng đời một connection</span>
<h2>Gia cố vòng đời kết nối realtime cho LabFlow Live Desk</h2>
<p class="lead">Ngay trước buổi demo Sprint 1, QA báo bốn lỗi nghiêm trọng trên kênh hỗ trợ phòng lab theo thời gian thực của LabFlow: tin nhắn đầu tiên gửi lúc mới kết nối bị rơi mất im lặng, chớp Wi-Fi một giây khiến sinh viên bị đá ra màn hình đăng nhập, chấm xanh online nhấp nháy liên tục, và một sinh viên không có quyền vẫn đọc trộm được tin nhắn nội bộ của trợ giảng sau khi reconnect. Trong bài lab này, bạn tự tay chẩn đoán cả bốn sự cố trên server Node.js + Socket.IO 4.8.3 chạy thật và vá sạch bằng đúng các kỹ năng cốt lõi của Chương 1.</p>

<h3>🎬 Bối cảnh</h3>
<p>Bạn đang phát triển <strong>LabFlow Live Desk</strong> — kênh hỗ trợ realtime của đồ án đặt phòng lab và mượn thiết bị LabFlow, nơi sinh viên (như An ở phòng <code>lab:302</code>) báo hỏng máy hiện sóng và trợ giảng (như Bình) trả lời trực tiếp. Hôm qua một thành viên trong nhóm đẩy lên bản mẫu gateway trong <code>gateway.mjs</code> và hàm tạo client trong <code>client-helper.mjs</code>. Mới chạy thử một tiếng trên Wi-Fi trường, bốn sự cố lộ ra ngay:</p>
<ul>
<li><strong>Sự cố 1 (Xác thực và đá đăng xuất nhầm):</strong> client gửi token qua header <code>Authorization: Bearer</code> hoặc cookie đều bị từ chối; token sai định dạng chưa được bọc <code>try/catch</code> trong middleware; và cứ rớt Wi-Fi chốc lát là frontend gọi <code>logout()</code> đá người dùng ra ngoài.</li>
<li><strong>Sự cố 2 (Rơi tin nhắn đầu tiên lúc mới connect):</strong> sinh viên vừa kết nối xong liền gửi <code>msg:send</code> thì tin nhắn biến mất hoàn toàn — không báo lỗi, không log.</li>
<li><strong>Sự cố 3 (Presence nhấp nháy):</strong> khi An bước từ phòng Lab 302 ra hành lang (chuyển Wi-Fi sang 4G), Bình thấy chấm trạng thái của An nhảy từ online xuống offline rồi bật lại online trong chưa đầy một giây.</li>
<li><strong>Sự cố 4 (Mất trạng thái và lộ dữ liệu khi reconnect):</strong> sau cú chớp mạng ngắn, An mất luôn bản nháp báo hỏng đang gõ dở, không còn nhận tin nhắn mới trong <code>lab:302</code>, và mất sạch tin nhắn gửi trong lúc vắng mặt — trong khi đó Cường (chỉ có quyền ở phòng <code>lab:405</code>) gửi giả một gói <code>resume</code> vào <code>lab:staff</code> và đọc trọn tin nhắn nội bộ của trợ giảng.</li>
</ul>
<div class="note-ct">Cả bốn lỗi này đều là phiên bản tái hiện sát thực tế của các bài học rút ra từ <code>messaging.socket.ts</code> trên chính cuongthai.com: dùng chung một hàm <code>extractToken()</code> giữa Express và Socket.IO, không đặt <code>await</code> trước khi đăng ký listener, debounce 2 giây cho các disconnect bất ngờ, và luôn kiểm lại quyền phòng khi client gửi <code>resume</code>.</div>
<p><strong>Liên tưởng đời thường để nhớ suốt bài lab:</strong> một kết nối Socket.IO giống như một <em>cuộc gọi điện thoại đang mở</em>. Chuyển từ Wi-Fi sang 4G giống như bạn đi vào thang máy bị rớt sóng rồi gọi lại sau 1 giây — tổng đài cấp cho bạn một <em>số máy nhánh mới</em> (<code>socket.id</code> mới), nên tổng đài phải nhận ra bạn qua <em>thẻ sinh viên</em> (<code>auth.token</code> / <code>userId</code>), không thể nhớ theo số máy nhánh cũ. Việc đợi 2 giây trước khi báo cả phòng rằng bạn đã rời đi (<em>presence debounce</em> — trì hoãn xác nhận offline) tránh báo động giả khi thang máy chỉ rớt sóng 1 giây. Còn sự kiện <code>resume</code> kèm con trỏ <code>lastEventId</code> giống như lúc bạn quay lại phòng họp và hỏi: "Từ mục số 3 tới giờ mọi người đã trao đổi thêm những gì?"</p>
<p><strong>Các bài nền Chương 1 được luyện trong lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">1.1 Connect: năm event trong chín mili giây</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2 Bốn lý do disconnect</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">1.3 Reconnect: cái thật sự xảy ra và cái KHÔNG</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4 Xác thực: middleware chạy TRƯỚC connection</a> · <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">1.5 Trạng thái sống sót qua reconnect: ba pattern</a>. <strong>Thời lượng dự kiến:</strong> 60–90 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 4 lỗi</span><span class="lz-d">Chạy bộ dò trên mã khởi đầu và lập bảng 4 dòng nối triệu chứng về đúng tệp, dòng và bài 1.x.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Cổng auth &amp; lỗi</span><span class="lz-d">Viết <code>extractToken()</code> đọc 3 nguồn, bọc <code>try/catch</code> trong <code>io.use()</code> và tách lỗi auth khỏi lỗi mạng ở <code>connect_error</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Sửa vòng đời connect</span><span class="lz-d">Đo bước nâng cấp polling sang WebSocket và đăng ký mọi handler đồng bộ trước <code>await</code> để không rơi tin sớm.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Disconnect &amp; debounce</span><span class="lz-d">Tái hiện 4 reason ở cả hai phía và gắn debounce presence 2 giây chỉ cho các lý do bất ngờ.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">3 pattern khôi phục</span><span class="lz-d">Kết hợp join lại phòng bền, lưu nháp theo <code>userId</code> kèm TTL, bù tin qua <code>resume</code> ở cả server lẫn client và làm mới token.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Nghiệm thu toàn bộ</span><span class="lz-d">Chạy trọn bộ kiểm thử cho cả 4 nhiệm vụ và xác nhận tiến trình đóng sạch, không rò rỉ hẹn giờ.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn làm được năm việc cốt lõi sau:</p>
<ul>
<li>Tôi tự chẩn đoán được lỗi vòng đời kết nối bằng cách đọc trạng thái transport, chuỗi <code>reason</code> và ranh giới middleware thay vì đoán mò bằng vài dòng log rời rạc.</li>
<li>Tôi viết được middleware xác thực <code>io.use()</code> chống sập bằng <code>try/catch</code>, đọc token từ cả 3 nơi (cookie, header <code>Authorization</code>, <code>handshake.auth</code>), và phân biệt rành mạch lỗi auth với lỗi mạng ở <code>connect_error</code> phía client.</li>
<li>Tôi diệt được <em>race condition</em> (điều kiện đua / tranh chấp thứ tự) lúc mới connect bằng cách đăng ký mọi <code>socket.on(...)</code> đồng bộ trước mọi <code>await</code> và phát tín hiệu <code>ready</code> khi khởi tạo xong.</li>
<li>Tôi phân biệt được disconnect chủ động (<code>active=false</code>) với rớt mạng bất ngờ (<code>active=true</code>) và cài được cơ chế debounce presence 2 giây mà không làm trễ nút Đăng xuất.</li>
<li>Tôi kết hợp được cả ba pattern giữ trạng thái qua reconnect (suy lại phòng bền từ DB, lưu bản nháp theo <code>userId</code> kèm TTL, và ghép trọn hai đầu client giữ con trỏ <code>lastEventId</code> tự phát <code>resume</code> + server kiểm lại quyền phòng) cùng cơ chế làm mới token bằng hàm <code>auth</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả bài lab):</strong></p>
<ul>
<li>Lệnh chẩn đoán ở Nhiệm vụ 1 tái hiện đủ bốn triệu chứng lỗi trên khung khởi đầu gốc và bạn điền xong bảng chẩn đoán 4 dòng khớp đáp án tự đối chiếu.</li>
<li>Sau khi sửa xong <code>gateway.mjs</code> và <code>client-helper.mjs</code> trong <code>chay/io-lab-1/khoi-dau/</code>, chạy <code>node chay/io-lab-1/khoi-dau/kiem-thu.mjs all</code> từ thư mục gốc in ra đúng <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát sạch với mã <code>0</code> trong vòng 10 giây.</li>
<li>Không mở cổng ngoài dải <code>19150–19199</code>, không còn tiến trình nào treo nền sau khi xong, và kẻ giả mạo Cường nhận về đúng <code>{"error":"forbidden"}</code> khi thử đọc trộm <code>lab:staff</code>.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Môi trường cần có:</strong> Node.js 22+ trên macOS, Windows hoặc Linux (mọi output mẫu dưới đây đo trên máy soạn: macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3 — thời gian chạy trên máy bạn sẽ khác nhẹ, nhưng toàn bộ kết quả PASS/FAIL là ổn định tuyệt đối). Bạn không cần trình duyệt và không cần Docker: mọi kịch bản rớt Wi-Fi và mạng đóng băng đều chạy thuần Node nhờ proxy TCP cục bộ dựng sẵn (<code>proxy-mang.mjs</code>).</p>

<p><strong>Bước 1 — Tạo thư mục làm việc và cài gói:</strong> Tạo thư mục gốc cho bài lab (ví dụ <code>lab-io-1/</code>), khởi tạo <code>package.json</code> và cài đúng phiên bản <code>socket.io@4.8.3</code> cùng <code>socket.io-client@4.8.3</code>. <strong>Mọi lệnh <code>node chay/io-lab-1/...</code> trong suốt bài đều chạy từ thư mục gốc <code>lab-io-1/</code> này</strong> (cùng cấp với <code>package.json</code> và <code>node_modules/</code>):</p>
<pre><code class="language-bash">node -v
mkdir -p lab-io-1/chay/io-lab-1/khoi-dau
cd lab-io-1
npm init -y &amp;&amp; npm i socket.io@4.8.3 socket.io-client@4.8.3

# Cây thư mục khởi đầu (chạy lệnh từ thư mục gốc lab-io-1/):
# lab-io-1/
# ├── package.json
# ├── node_modules/
# └── chay/io-lab-1/khoi-dau/
#     ├── du-lieu.mjs        (CSDL và token mẫu trong RAM — không sửa)
#     ├── proxy-mang.mjs     (proxy TCP cục bộ hỗ trợ cutAll / freezeAll — không sửa)
#     ├── kiem-thu.mjs       (bộ chạy chẩn đoán và kiểm thử — không sửa)
#     ├── gateway.mjs        (server có đánh dấu TODO — BẠN SỬA TỆP NÀY)
#     └── client-helper.mjs  (hàm tạo client có TODO — BẠN SỬA TỆP NÀY)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-io-1/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-1 (5 tệp khởi đầu)
# Chạy bên trong thư mục lab-io-1/ vừa tạo ở trên
mkdir -p chay/io-lab-1/khoi-dau

cat &gt; chay/io-lab-1/khoi-dau/client-helper.mjs &lt;&lt;'EOF'
// KHUNG KHỞI ĐẦU — Hàm tạo client kết nối tới LabFlow Live Desk
import { io as createSocket } from 'socket.io-client';

// TODO(Task 2 &amp; Task 5):
// - Task 2: trong 'connect_error', phân biệt lỗi xác thực ('unauthorized' / 'missing token')
//           với lỗi mạng/transport để gọi đúng onLogout hoặc onNetworkError.
// - Task 5:
//   + truyền auth dạng hàm để mỗi lần reconnect lấy token mới nhất từ getToken().
//   + theo dõi con trỏ lastEventId qua sự kiện 'msg:new'; khi nối lại (connect từ lần 2 trở đi)
//     nếu có resumeRoom thì tự gửi emit('resume', { room: resumeRoom, lastEventId }, ack),
//     cập nhật lại lastEventId và gọi onBackfill?.(missed).
export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  const opts = {
    reconnection,
    reconnectionDelay: 250,
    reconnectionDelayMax: 400,
    randomizationFactor: 0,
    extraHeaders,
  };

  if (getToken) {
    opts.auth = { token: getToken() };
  }

  const socket = createSocket(url, opts);

  socket.on('connect_error', (err) =&gt; {
    onLogout?.(err.message);
  });

  return socket;
}
EOF

cat &gt; chay/io-lab-1/khoi-dau/du-lieu.mjs &lt;&lt;'EOF'
// Cơ sở dữ liệu giả lập trong RAM cho LabFlow Live Desk (học viên không cần sửa tệp này)
export function taoDuLieuMau() {
  const tokens = {
    'tok-an-v1': { userId: 101, name: 'An', role: 'student' },
    'tok-an-v2': { userId: 101, name: 'An', role: 'student' },
    'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
    'tok-cuong': { userId: 303, name: 'Cuong', role: 'student' },
  };

  // Thành viên phòng bền (Pattern 1 — suy lại từ DB mỗi lần connect)
  const roomsByUser = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Quyền truy cập phòng (phải kiểm lại trong handler resume — Pattern 3)
  const allowedRooms = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Kho tin nhắn bền theo phòng
  const messages = [
    { id: 1, room: 'lab:staff', from: 'Binh', text: 'Noi bo: khoa tu dien tang 4 luc 18h' },
  ];
  let nextMsgId = 2;

  return {
    verifyToken(token) {
      if (token === 'tok-hong-json') {
        throw new SyntaxError('Malformed JWT payload');
      }
      return tokens[token] ?? null;
    },
    async getRoomsForUser(userId) {
      await new Promise((r) =&gt; setTimeout(r, 40)); // giả lập độ trễ truy vấn PostgreSQL ~40 ms
      return [...(roomsByUser[userId] ?? [])];
    },
    canAccessRoom(userId, room) {
      return (allowedRooms[userId] ?? []).includes(room);
    },
    addMessage(room, from, text) {
      const msg = { id: nextMsgId++, room, from, text };
      messages.push(msg);
      return msg;
    },
    getMessagesSince(room, lastEventId) {
      return messages.filter((m) =&gt; m.room === room &amp;&amp; m.id &gt; lastEventId);
    },
  };
}
EOF

cat &gt; chay/io-lab-1/khoi-dau/gateway.mjs &lt;&lt;'EOF'
// KHUNG KHỞI ĐẦU — LabFlow Live Desk Gateway
// Học viên hoàn thiện các mục đánh dấu TODO theo từng nhiệm vụ 2 -&gt; 5.
import http from 'node:http';
import { Server } from 'socket.io';

export function parseCookieHeader(header = '') {
  if (!header) return {};
  return Object.fromEntries(
    header
      .split(';')
      .map((part) =&gt; part.trim())
      .filter(Boolean)
      .map((part) =&gt; {
        const idx = part.indexOf('=');
        return idx &lt; 0 ? [part, ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
  );
}

// TODO(Task 2): đọc token từ đủ 3 nguồn theo thứ tự ưu tiên:
//   1) cookies.token
//   2) headers.authorization (bỏ tiền tố "Bearer ")
//   3) auth?.token
export function extractToken({ cookies, headers, auth }) {
  return auth?.token ?? null;
}

export async function taoGateway({
  port,
  db,
  debounceMs = 2000,
  draftTtlMs = 60000,
  pingInterval = 25000,
  pingTimeout = 20000,
  onLog = () =&gt; {},
}) {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { pingInterval, pingTimeout });

  const onlineUserIds = new Set();
  // TODO(Task 5): đổi cấu trúc lưu bản nháp sang khoá theo userId kèm TTL và dọn timer trong close()
  const draftsBySocket = new Map();

  // TODO(Task 2): đảm bảo verifyToken() an toàn khi gặp token sai định dạng và mọi nhánh đều kết thúc bằng next()
  io.use((socket, next) =&gt; {
    const token = extractToken({
      cookies: parseCookieHeader(socket.request.headers.cookie),
      headers: socket.request.headers,
      auth: socket.handshake.auth,
    });
    if (!token) return next(new Error('missing token'));
    const user = db.verifyToken(token);
    if (!user) return next(new Error('unauthorized'));
    socket.data.userId = user.userId;
    socket.data.user = user;
    next();
  });

  // TODO(Task 3, Task 4, Task 5):
  // - Task 3: đảm bảo thứ tự khởi tạo trong connection không làm rơi event tới sớm, join phòng bền và phát 'ready'.
  // - Task 4: phân loại reason trong disconnect để debounce presence theo debounceMs cho reason bất ngờ,
  //           còn disconnect chủ động thì báo offline ngay; huỷ hẹn giờ nếu user nối lại kịp.
  // - Task 5: khôi phục đủ 3 pattern (phòng bền từ DB, bản nháp theo userId + TTL, kiểm quyền phòng trong resume/lab:join/msg:send).
  io.on('connection', async (socket) =&gt; {
    const { userId, name } = socket.data.user;
    const initRooms = [...socket.rooms];
    onLog('server:connection', {
      userId,
      name,
      transport: socket.conn.transport.name,
      onlySelfRoom: initRooms.length === 1 &amp;&amp; initRooms[0] === socket.id,
      token: socket.handshake.auth?.token ?? '(header/cookie)',
    });

    socket.conn.on('upgrade', (t) =&gt; {
      onLog('server:upgrade', { userId, name, transport: t.name });
    });

    await db.getRoomsForUser(userId);

    socket.join(&#96;user:&#36;{userId}&#96;);

    onlineUserIds.add(userId);
    io.to('lab:302').emit('presence:update', { userId, name, online: true });

    socket.on('lab:join', (room) =&gt; {
      socket.join(room);
    });

    socket.on('msg:send', ({ room, text }) =&gt; {
      const msg = db.addMessage(room, name, text);
      onLog('server:msg', { id: msg.id, room, from: name, text });
      io.to(room).emit('msg:new', msg);
    });

    socket.on('draft:update', (text) =&gt; {
      draftsBySocket.set(socket.id, text);
    });

    socket.on('resume', ({ room, lastEventId }, ack) =&gt; {
      socket.join(room);
      const missed = db.getMessagesSince(room, lastEventId);
      ack?.({ missed });
    });

    socket.on('disconnect', (reason) =&gt; {
      onLog('server:disconnect', { userId, name, reason });
      onlineUserIds.delete(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: false });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    io,
    httpServer,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}
EOF

cat &gt; chay/io-lab-1/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// Bộ chạy kiểm thử &amp; chẩn đoán cho Lab chương 1 — LabFlow Live Desk
// Cách dùng: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;
import { taoDuLieuMau } from './du-lieu.mjs';
import { taoProxyMang } from './proxy-mang.mjs';
import { taoGateway } from './gateway.mjs';
import { taoClient } from './client-helper.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const waitEvent = (emitter, ev, ms = 4000) =&gt;
  new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;timeout cho su kien &#36;{ev}&#96;)), ms);
    emitter.once(ev, (...args) =&gt; {
      clearTimeout(t);
      resolve(args);
    });
  });

// Hẹn giờ an toàn: không bao giờ treo quá 25 giây
setTimeout(() =&gt; {
  console.error('TIMEOUT: script vuot qua 25 giay');
  process.exit(1);
}, 25000).unref();

async function chayTask1ChanDoan() {
  console.log('=== TASK 1: CHAN DOAN 4 TRIEU CHUNG TREN GATEWAY KHOI DAU ===');
  const db = taoDuLieuMau();
  const logs = [];
  const gw = await taoGateway({
    port: 19151,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; logs.push({ ev, data }),
  });
  const proxy = await taoProxyMang(19151, 19152);

  // 1) Kiểm auth qua header Authorization &amp; lỗi mạng có bị đá logout không
  let headerAuthOk = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19151', {
      extraHeaders: { authorization: 'Bearer tok-an-v1' },
      reconnection: false,
      onLogout: () =&gt; { c.close(); done(); },
    });
    c.on('connect', () =&gt; { headerAuthOk = true; c.close(); done(); });
    setTimeout(() =&gt; { c.close(); done(); }, 800);
  });

  let falseLogoutOnNetErr = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19155', {
      getToken: () =&gt; 'tok-an-v1',
      reconnection: false,
      onLogout: () =&gt; { falseLogoutOnNetErr = true; c.close(); done(); },
      onNetworkError: () =&gt; { c.close(); done(); },
    });
    setTimeout(() =&gt; { c.close(); done(); }, 1000);
  });
  console.log(
    &#96;[Trieu chung 1 - Auth]       header Authorization=&#36;{headerAuthOk ? 'OK' : 'THAT BAI'} · loi mang goi logout=&#36;{falseLogoutOnNetErr ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 2) Kiểm race condition: client emit msg:send NGAY khi connect
  const beforeMsgCount = logs.filter((l) =&gt; l.ev === 'server:msg').length;
  const cRace = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  await new Promise((done) =&gt; {
    cRace.on('connect', () =&gt; {
      cRace.emit('msg:send', { room: 'lab:302', text: 'Tin gui ngay luc connect' });
      setTimeout(done, 200);
    });
  });
  cRace.close();
  const earlyMsgReceived = logs.filter((l) =&gt; l.ev === 'server:msg').length &gt; beforeMsgCount;
  console.log(
    &#96;[Trieu chung 2 - Connect]    tin gui ngay luc connect toi server=&#36;{earlyMsgReceived ? 'CO' : 'KHONG (ROI IM LANG)'}&#96;,
  );

  // 3) Kiểm presence nhấp nháy khi đổi mạng (cắt TCP qua proxy)
  const presenceLog = [];
  const binh = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'connect');
  await sleep(100);
  binh.emit('lab:join', 'lab:302');
  await sleep(100);
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) presenceLog.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19152', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'connect');
  await sleep(120);
  an.emit('lab:join', 'lab:302');
  an.emit('draft:update', 'Ban nhap bao hong may hien song');
  await sleep(100);

  // Giả lập đổi Wi-Fi -&gt; 4G (cắt TCP)
  let draftRestored = false;
  an.on('draft:restore', () =&gt; { draftRestored = true; });
  proxy.cutAll();
  await waitEvent(an, 'connect');
  await sleep(150);

  const flapped = presenceLog.includes('offline');
  console.log(
    &#96;[Trieu chung 3 - Presence]   chuoi trang thai Binh thay=&#36;{JSON.stringify(presenceLog)} · nhap nhay=&#36;{flapped ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 4) Kiểm khôi phục nháp và lỗ hổng bảo mật ở resume
  const cuong = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'connect');
  await sleep(100);
  const leakRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });
  const leaked = Array.isArray(leakRes?.missed) &amp;&amp; leakRes.missed.length &gt; 0;
  console.log(
    &#96;[Trieu chung 4 - State/Auth] ban nhap quay ve=&#36;{draftRestored ? 'CO' : 'KHONG (MAT)'} · Cuong doc trom lab:staff=&#36;{leaked ? 'CO (LO DU LIEU)' : 'BI CHAN'}&#96;,
  );

  an.close();
  binh.close();
  cuong.close();
  await proxy.close();
  await gw.close();
  return true;
}

async function chayTask2Auth() {
  console.log('=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===');
  const db = taoDuLieuMau();
  let lastConnUser = null;
  const gw = await taoGateway({
    port: 19156,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') lastConnUser = data.userId;
    },
  });

  const checks = [];

  async function thu(label, url, opts, expect) {
    lastConnUser = null;
    let connected = false;
    let errMsg = null;
    let activeOnErr = null;
    let logoutCalled = false;
    let netErrCalled = false;

    await new Promise((done) =&gt; {
      const c = taoClient(url, {
        ...opts,
        onLogout: (m) =&gt; { logoutCalled = true; errMsg = m; },
        onNetworkError: (m) =&gt; { netErrCalled = true; errMsg = m; },
      });
      c.on('connect', () =&gt; {
        connected = true;
        c.close();
        setTimeout(done, 40);
      });
      c.on('connect_error', (e) =&gt; {
        errMsg = e.message;
        activeOnErr = c.active;
        c.close();
        setTimeout(done, 40);
      });
      setTimeout(() =&gt; { c.close(); done(); }, 1500);
    });

    const ok = expect({ connected, lastConnUser, errMsg, activeOnErr, logoutCalled, netErrCalled });
    checks.push(ok);
    if (connected) {
      console.log(&#96;&#36;{label} -&gt; connect · server userId=&#36;{lastConnUser} · &#36;{ok ? 'OK' : 'FAIL'}&#96;);
    } else {
      console.log(
        &#96;&#36;{label} -&gt; connect_error "&#36;{errMsg}" · active=&#36;{activeOnErr} · logout=&#36;{logoutCalled} · netErr=&#36;{netErrCalled} · &#36;{ok ? 'OK' : 'FAIL'}&#96;,
      );
    }
  }

  await thu('1) auth: { token }       ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-an-v1', reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('2) Authorization Bearer  ', 'http://127.0.0.1:19156', { extraHeaders: { authorization: 'Bearer tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('3) Cookie token=...      ', 'http://127.0.0.1:19156', { extraHeaders: { cookie: 'theme=dark; token=tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('4) Token sai             ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-gia', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('5) Thieu token           ', 'http://127.0.0.1:19156', { reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'missing token' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('6) Token hong (try/catch)', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-hong-json', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('7) Cong chet (loi mang)  ', 'http://127.0.0.1:19157', { getToken: () =&gt; 'tok-an-v1', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.logoutCalled === false &amp;&amp; r.netErrCalled === true &amp;&amp; r.activeOnErr === true);

  await gw.close();
  const pass = checks.every(Boolean);
  console.log(&#96;KQ Task 2: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{checks.filter(Boolean).length}/&#36;{checks.length})&#96;);
  return pass;
}

async function chayTask3Connect() {
  console.log('=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===');
  const db = taoDuLieuMau();
  let connInfo = null;
  let upgradedTo = null;
  const serverMsgs = [];

  const gw = await taoGateway({
    port: 19158,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') connInfo = data;
      if (ev === 'server:upgrade') upgradedTo = data.transport;
      if (ev === 'server:msg') serverMsgs.push(data);
    },
  });

  const an = taoClient('http://127.0.0.1:19158', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  const idBeforeConnect = an.id;
  let idOnConnect = null;
  let readyRooms = null;

  const readyPromise = waitEvent(an, 'ready', 2000).then(([payload]) =&gt; {
    readyRooms = payload?.rooms ?? [];
  });

  await new Promise((done) =&gt; {
    an.on('connect', () =&gt; {
      idOnConnect = an.id;
      // Gửi ngay lập tức trước khi db.getRoomsForUser (40ms) chạy xong
      an.emit('msg:send', { room: 'lab:302', text: 'Tin som gui ngay luc connect' });
      setTimeout(done, 250);
    });
  });

  await readyPromise.catch(() =&gt; {});
  an.close();
  await gw.close();

  const c1 = idBeforeConnect === undefined &amp;&amp; typeof idOnConnect === 'string';
  const c2 = connInfo?.transport === 'polling' &amp;&amp; connInfo?.onlySelfRoom === true;
  const c3 = upgradedTo === 'websocket';
  const c4 = serverMsgs.some((m) =&gt; m.text === 'Tin som gui ngay luc connect');
  const c5 = Array.isArray(readyRooms) &amp;&amp; readyRooms.includes('user:101') &amp;&amp; readyRooms.includes('lab:302');

  console.log(&#96;client: truoc connect c.id=&#36;{idBeforeConnect} · luc connect c.id=&#36;{idOnConnect ? 'co gia tri' : 'undefined'}&#96;);
  console.log(&#96;server: connection transport=&#36;{connInfo?.transport} · onlySelfRoom=&#36;{connInfo?.onlySelfRoom} · userId=&#36;{connInfo?.userId}&#96;);
  console.log(&#96;server: upgrade -&gt; &#36;{upgradedTo}&#96;);
  console.log(&#96;server: nhan tin som ngay luc connect=&#36;{c4 ? 'CO' : 'KHONG'}&#96;);
  console.log(&#96;client: nhan 'ready' voi rooms=&#36;{JSON.stringify(readyRooms)}&#96;);

  const pass = c1 &amp;&amp; c2 &amp;&amp; c3 &amp;&amp; c4 &amp;&amp; c5;
  console.log(&#96;KQ Task 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask4Disconnect() {
  console.log('=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===');
  const db = taoDuLieuMau();
  let lastServerReason = null;

  const gw = await taoGateway({
    port: 19160,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:disconnect') lastServerReason = data.reason;
    },
  });
  const proxy = await taoProxyMang(19160, 19161);

  // Phần A: 4 kịch bản disconnect
  // 1) Server đá client
  lastServerReason = null;
  let r1Client = null, r1Active = null;
  gw.io.once('connection', (s) =&gt; setTimeout(() =&gt; s.disconnect(true), 80));
  const c1 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await new Promise((done) =&gt; {
    c1.on('disconnect', (r) =&gt; { r1Client = r; r1Active = c1.active; c1.close(); setTimeout(done, 80); });
  });
  console.log(&#96;1) Server kick     -&gt; server="&#36;{lastServerReason}" · client="&#36;{r1Client}" · active=&#36;{r1Active}&#96;);

  // 2) Client chủ động đăng xuất
  lastServerReason = null;
  let r2Client = null, r2Active = null;
  const c2 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c2, 'connect');
  await sleep(60);
  const p2 = new Promise((done) =&gt; {
    c2.on('disconnect', (r) =&gt; { r2Client = r; r2Active = c2.active; setTimeout(done, 80); });
  });
  c2.disconnect();
  await p2;
  console.log(&#96;2) Client logout   -&gt; server="&#36;{lastServerReason}" · client="&#36;{r2Client}" · active=&#36;{r2Active}&#96;);

  // 3) Cắt TCP qua proxy (Wi-Fi -&gt; 4G)
  lastServerReason = null;
  let r3Client = null, r3Active = null;
  const c3 = taoClient('http://127.0.0.1:19161', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c3, 'connect');
  await sleep(80);
  const p3 = new Promise((done) =&gt; {
    c3.on('disconnect', (r) =&gt; { r3Client = r; r3Active = c3.active; c3.close(); setTimeout(done, 80); });
  });
  proxy.cutAll();
  await p3;
  console.log(&#96;3) Cat TCP (proxy) -&gt; server="&#36;{lastServerReason}" · client="&#36;{r3Client}" · active=&#36;{r3Active}&#96;);

  // 4) Đóng băng mạng (ping timeout) với pingInterval=400, pingTimeout=400 để đo trong ~1s
  let r4Server = null, r4Client = null, r4Active = null;
  let upgraded4 = false;
  const gwPing = await taoGateway({
    port: 19162,
    db,
    pingInterval: 400,
    pingTimeout: 400,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:upgrade') upgraded4 = true;
      if (ev === 'server:disconnect') r4Server = data.reason;
    },
  });
  const proxyPing = await taoProxyMang(19162, 19163);
  const c4 = taoClient('http://127.0.0.1:19163', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c4, 'connect');
  // Đợi nâng cấp lên WebSocket rồi đóng băng đường ống TCP
  for (let i = 0; i &lt; 20 &amp;&amp; !upgraded4; i++) await sleep(30);
  const p4 = new Promise((done) =&gt; {
    c4.on('disconnect', (r) =&gt; { r4Client = r; r4Active = c4.active; c4.close(); done(); });
  });
  proxyPing.freezeAll();
  await p4;
  for (let i = 0; i &lt; 20 &amp;&amp; !r4Server; i++) await sleep(50);
  await proxyPing.close();
  await gwPing.close();
  console.log(&#96;4) Mang dong bang  -&gt; server="&#36;{r4Server}" · client="&#36;{r4Client}" · active=&#36;{r4Active}&#96;);

  // Phần B: Debounce presence 2 giây
  let debounceCancelled = false;
  const dbB = taoDuLieuMau();
  const gwB = await taoGateway({
    port: 19166,
    db: dbB,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:debounce-cancelled' &amp;&amp; data.userId === 101) debounceCancelled = true;
    },
  });
  const proxyB = await taoProxyMang(19166, 19167);

  const binh = taoClient('http://127.0.0.1:19166', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'ready');
  const seenByBinh = [];
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) seenByBinh.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19167', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'ready');
  await sleep(100);

  // Rớt Wi-Fi -&gt; 4G (cắt TCP), nối lại trong ~0.3s (&lt; 2s debounce)
  proxyB.cutAll();
  await waitEvent(an, 'ready');
  await sleep(300);
  const afterFlicker = [...seenByBinh];

  // Đăng xuất chủ động -&gt; phải báo offline NGAY (&lt; 300ms, không chờ 2s)
  an.disconnect();
  await sleep(250);
  const afterLogout = [...seenByBinh];

  binh.close();
  await proxyB.close();
  await gwB.close();
  await proxy.close();
  await gw.close();

  console.log(&#96;Presence sau doi mang (debounce 2s): Binh thay=&#36;{JSON.stringify(afterFlicker)} · huy hen gio=&#36;{debounceCancelled}&#96;);
  console.log(&#96;Presence sau dang xuat chu dong:     Binh thay=&#36;{JSON.stringify(afterLogout)}&#96;);

  const okReasons =
    lastServerReason === 'transport close' &amp;&amp;
    r1Client === 'io server disconnect' &amp;&amp; r1Active === false &amp;&amp;
    r2Client === 'io client disconnect' &amp;&amp; r2Active === false &amp;&amp;
    r3Client === 'transport close' &amp;&amp; r3Active === true &amp;&amp;
    r4Server === 'ping timeout' &amp;&amp; r4Client === 'ping timeout' &amp;&amp; r4Active === true;
  const okDebounce =
    debounceCancelled === true &amp;&amp;
    JSON.stringify(afterFlicker) === JSON.stringify(['online']) &amp;&amp;
    JSON.stringify(afterLogout) === JSON.stringify(['online', 'offline']);

  const pass = okReasons &amp;&amp; okDebounce;
  console.log(&#96;KQ Task 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask5State() {
  console.log('=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===');
  const db = taoDuLieuMau();
  const seenTokens = [];
  const gw = await taoGateway({
    port: 19164,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection' &amp;&amp; data.userId === 101) seenTokens.push(data.token);
    },
  });
  const proxy = await taoProxyMang(19164, 19165);

  let currentToken = 'tok-an-v1';
  const receivedIds = new Set();
  let backfilledMissed = null;
  let resolveBackfill;
  const backfillPromise = new Promise((r) =&gt; {
    resolveBackfill = r;
  });

  const an = taoClient('http://127.0.0.1:19165', {
    getToken: () =&gt; currentToken,
    resumeRoom: 'lab:302',
    onBackfill: (missed) =&gt; {
      backfilledMissed = missed;
      for (const m of missed) receivedIds.add(m.id);
      resolveBackfill(missed);
    },
  });

  let firstSid = null;
  let secondSid = null;
  let idAtReconnectEvent = 'CHUA_CHAY';
  let restoredDraft = null;

  an.io.on('reconnect', () =&gt; {
    idAtReconnectEvent = an.id; // phải là undefined vì reconnect chạy TRƯỚC connect
  });
  an.on('msg:new', (m) =&gt; {
    receivedIds.add(m.id);
  });
  an.on('draft:restore', (text) =&gt; {
    restoredDraft = text;
  });

  // Lần connect 1
  const [ready1] = await waitEvent(an, 'ready');
  firstSid = an.id;

  // An gõ bản nháp và nhận 2 tin nhắn trực tiếp (#2, #3)
  an.emit('draft:update', 'May hien song kenh 2 bi nhieu');
  const m2 = db.addMessage('lab:302', 'Binh', 'Phong 302 da mo cua');
  gw.io.to('lab:302').emit('msg:new', m2);
  const m3 = db.addMessage('lab:302', 'Binh', 'Nho kiem tra day nguon');
  gw.io.to('lab:302').emit('msg:new', m3);
  await sleep(120);

  // Làm mới token sang v2 rồi cắt mạng TCP
  currentToken = 'tok-an-v2';
  proxy.cutAll();

  // Trong lúc An vắng mặt, server phát thêm 3 tin (#4, #5, #6)
  for (const text of ['Tin vang 1', 'Tin vang 2', 'Tin vang 3']) {
    const m = db.addMessage('lab:302', 'Binh', text);
    gw.io.to('lab:302').emit('msg:new', m);
  }

  // Đợi An tự nối lại, nhận 'ready' lần 2 và nhận backfill tự động từ client-helper.mjs
  const [ready2] = await waitEvent(an, 'ready', 3000);
  secondSid = an.id;
  await Promise.race([backfillPromise, sleep(1500)]);

  // Kiểm bảo mật: Cuong (không có quyền lab:staff) giả mạo resume lab:staff
  const cuong = taoClient('http://127.0.0.1:19164', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'ready');
  const attackerRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });

  an.close();
  cuong.close();
  await proxy.close();
  await gw.close();

  const sidChanged = Boolean(firstSid &amp;&amp; secondSid &amp;&amp; firstSid !== secondSid);
  const sortedIds = [...receivedIds].sort((a, b) =&gt; a - b);
  const backfilledCount = Array.isArray(backfilledMissed) ? backfilledMissed.length : 0;

  console.log(&#96;Reconnect: c.id luc event 'reconnect'=&#36;{idAtReconnectEvent} · sidChanged=&#36;{sidChanged}&#96;);
  console.log(&#96;Refresh token: cac token server nhan=&#36;{JSON.stringify(seenTokens)}&#96;);
  console.log(&#96;Pattern 1 (durable rooms): lan 1=&#36;{JSON.stringify(ready1.rooms)} · lan 2=&#36;{JSON.stringify(ready2.rooms)}&#96;);
  console.log(&#96;Pattern 2 (draft theo userId): khoi phuc="&#36;{restoredDraft}"&#96;);
  console.log(&#96;Pattern 3 (client auto-resume tu #3): bu &#36;{backfilledCount} tin · tong nhan=&#36;{JSON.stringify(sortedIds)} (mat &#36;{5 - sortedIds.length})&#96;);
  console.log(&#96;Bao mat (Cuong resume lab:staff): phan hoi=&#36;{JSON.stringify(attackerRes)}&#96;);

  const pass =
    idAtReconnectEvent === undefined &amp;&amp;
    sidChanged &amp;&amp;
    JSON.stringify(seenTokens) === JSON.stringify(['tok-an-v1', 'tok-an-v2']) &amp;&amp;
    ready2.rooms.includes('lab:302') &amp;&amp;
    restoredDraft === 'May hien song kenh 2 bi nhieu' &amp;&amp;
    backfilledCount === 3 &amp;&amp;
    JSON.stringify(sortedIds) === JSON.stringify([2, 3, 4, 5, 6]) &amp;&amp;
    attackerRes?.error === 'forbidden';

  console.log(&#96;KQ Task 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

const mode = process.argv[2] ?? 'all';
if (mode === '1') {
  await chayTask1ChanDoan();
} else if (mode === '2') {
  process.exit((await chayTask2Auth()) ? 0 : 1);
} else if (mode === '3') {
  process.exit((await chayTask3Connect()) ? 0 : 1);
} else if (mode === '4') {
  process.exit((await chayTask4Disconnect()) ? 0 : 1);
} else if (mode === '5') {
  process.exit((await chayTask5State()) ? 0 : 1);
} else if (mode === 'all') {
  const results = [
    await chayTask2Auth(),
    await chayTask3Connect(),
    await chayTask4Disconnect(),
    await chayTask5State(),
  ];
  const passed = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(passed === results.length ? 0 : 1);
} else {
  console.log('Dung: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;');
  process.exit(2);
}
process.exit(0);
EOF

cat &gt; chay/io-lab-1/khoi-dau/proxy-mang.mjs &lt;&lt;'EOF'
// Proxy TCP cục bộ giả lập đổi mạng (cắt TCP -&gt; transport close) và mạng chết âm thầm (đóng băng -&gt; ping timeout)
import net from 'node:net';

export function taoProxyMang(targetPort, listenPort) {
  const pairs = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);
    clientSock.pipe(serverSock).pipe(clientSock);
    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        pairs.delete(pair);
        clientSock.destroy();
        serverSock.destroy();
      });
    }
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        // Cắt mọi kết nối TCP ngay lập tức (như chuyển Wi-Fi -&gt; 4G)
        cutAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
        },
        // Ngưng chuyển byte nhưng GIỮ TCP mở (như mất sóng trong hầm -&gt; gây ping timeout)
        freezeAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.unpipe(serverSock);
            serverSock.unpipe(clientSock);
            clientSock.pause();
            serverSock.pause();
          }
        },
        close() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}
EOF</code></pre>



<p><strong>Bước 2 — Đọc các tệp khởi đầu:</strong> Khối 📦 ở trên đã ghi đủ 5 tệp vào <code>chay/io-lab-1/khoi-dau/</code>. Bên dưới in lại để bạn đọc: 3 tệp khung không cần sửa trong khối gập, rồi 2 tệp <code>gateway.mjs</code> và <code>client-helper.mjs</code> — hai tệp bạn sẽ sửa.</p>

<details><summary>Lấy 3 tệp khung không sửa (<code>du-lieu.mjs</code>, <code>proxy-mang.mjs</code>, <code>kiem-thu.mjs</code>)</summary>
<p>Lưu thành <code>chay/io-lab-1/khoi-dau/du-lieu.mjs</code>:</p>
<pre><code class="language-javascript">// Cơ sở dữ liệu giả lập trong RAM cho LabFlow Live Desk (học viên không cần sửa tệp này)
export function taoDuLieuMau() {
  const tokens = {
    'tok-an-v1': { userId: 101, name: 'An', role: 'student' },
    'tok-an-v2': { userId: 101, name: 'An', role: 'student' },
    'tok-binh': { userId: 202, name: 'Binh', role: 'ta' },
    'tok-cuong': { userId: 303, name: 'Cuong', role: 'student' },
  };

  // Thành viên phòng bền (Pattern 1 — suy lại từ DB mỗi lần connect)
  const roomsByUser = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Quyền truy cập phòng (phải kiểm lại trong handler resume — Pattern 3)
  const allowedRooms = {
    101: ['lab:302'],
    202: ['lab:302', 'lab:staff'],
    303: ['lab:405'],
  };

  // Kho tin nhắn bền theo phòng
  const messages = [
    { id: 1, room: 'lab:staff', from: 'Binh', text: 'Noi bo: khoa tu dien tang 4 luc 18h' },
  ];
  let nextMsgId = 2;

  return {
    verifyToken(token) {
      if (token === 'tok-hong-json') {
        throw new SyntaxError('Malformed JWT payload');
      }
      return tokens[token] ?? null;
    },
    async getRoomsForUser(userId) {
      await new Promise((r) =&gt; setTimeout(r, 40)); // giả lập độ trễ truy vấn PostgreSQL ~40 ms
      return [...(roomsByUser[userId] ?? [])];
    },
    canAccessRoom(userId, room) {
      return (allowedRooms[userId] ?? []).includes(room);
    },
    addMessage(room, from, text) {
      const msg = { id: nextMsgId++, room, from, text };
      messages.push(msg);
      return msg;
    },
    getMessagesSince(room, lastEventId) {
      return messages.filter((m) =&gt; m.room === room &amp;&amp; m.id &gt; lastEventId);
    },
  };
}</code></pre>
<p>Lưu thành <code>chay/io-lab-1/khoi-dau/proxy-mang.mjs</code>:</p>
<pre><code class="language-javascript">// Proxy TCP cục bộ giả lập đổi mạng (cắt TCP -&gt; transport close) và mạng chết âm thầm (đóng băng -&gt; ping timeout)
import net from 'node:net';

export function taoProxyMang(targetPort, listenPort) {
  const pairs = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const serverSock = net.connect(targetPort, '127.0.0.1');
    const pair = { clientSock, serverSock };
    pairs.add(pair);
    clientSock.pipe(serverSock).pipe(clientSock);
    for (const s of [clientSock, serverSock]) {
      s.on('error', () =&gt; {});
      s.on('close', () =&gt; {
        pairs.delete(pair);
        clientSock.destroy();
        serverSock.destroy();
      });
    }
  });

  return new Promise((resolve, reject) =&gt; {
    server.on('error', reject);
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        port: listenPort,
        // Cắt mọi kết nối TCP ngay lập tức (như chuyển Wi-Fi -&gt; 4G)
        cutAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
        },
        // Ngưng chuyển byte nhưng GIỮ TCP mở (như mất sóng trong hầm -&gt; gây ping timeout)
        freezeAll() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.unpipe(serverSock);
            serverSock.unpipe(clientSock);
            clientSock.pause();
            serverSock.pause();
          }
        },
        close() {
          for (const { clientSock, serverSock } of pairs) {
            clientSock.destroy();
            serverSock.destroy();
          }
          pairs.clear();
          return new Promise((r) =&gt; server.close(r));
        },
      });
    });
  });
}</code></pre>
<p>Lưu thành <code>chay/io-lab-1/khoi-dau/kiem-thu.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ chạy kiểm thử &amp; chẩn đoán cho Lab chương 1 — LabFlow Live Desk
// Cách dùng: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;
import { taoDuLieuMau } from './du-lieu.mjs';
import { taoProxyMang } from './proxy-mang.mjs';
import { taoGateway } from './gateway.mjs';
import { taoClient } from './client-helper.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const waitEvent = (emitter, ev, ms = 4000) =&gt;
  new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;timeout cho su kien &#36;{ev}&#96;)), ms);
    emitter.once(ev, (...args) =&gt; {
      clearTimeout(t);
      resolve(args);
    });
  });

// Hẹn giờ an toàn: không bao giờ treo quá 25 giây
setTimeout(() =&gt; {
  console.error('TIMEOUT: script vuot qua 25 giay');
  process.exit(1);
}, 25000).unref();

async function chayTask1ChanDoan() {
  console.log('=== TASK 1: CHAN DOAN 4 TRIEU CHUNG TREN GATEWAY KHOI DAU ===');
  const db = taoDuLieuMau();
  const logs = [];
  const gw = await taoGateway({
    port: 19151,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; logs.push({ ev, data }),
  });
  const proxy = await taoProxyMang(19151, 19152);

  // 1) Kiểm auth qua header Authorization &amp; lỗi mạng có bị đá logout không
  let headerAuthOk = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19151', {
      extraHeaders: { authorization: 'Bearer tok-an-v1' },
      reconnection: false,
      onLogout: () =&gt; { c.close(); done(); },
    });
    c.on('connect', () =&gt; { headerAuthOk = true; c.close(); done(); });
    setTimeout(() =&gt; { c.close(); done(); }, 800);
  });

  let falseLogoutOnNetErr = false;
  await new Promise((done) =&gt; {
    const c = taoClient('http://127.0.0.1:19155', {
      getToken: () =&gt; 'tok-an-v1',
      reconnection: false,
      onLogout: () =&gt; { falseLogoutOnNetErr = true; c.close(); done(); },
      onNetworkError: () =&gt; { c.close(); done(); },
    });
    setTimeout(() =&gt; { c.close(); done(); }, 1000);
  });
  console.log(
    &#96;[Trieu chung 1 - Auth]       header Authorization=&#36;{headerAuthOk ? 'OK' : 'THAT BAI'} · loi mang goi logout=&#36;{falseLogoutOnNetErr ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 2) Kiểm race condition: client emit msg:send NGAY khi connect
  const beforeMsgCount = logs.filter((l) =&gt; l.ev === 'server:msg').length;
  const cRace = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  await new Promise((done) =&gt; {
    cRace.on('connect', () =&gt; {
      cRace.emit('msg:send', { room: 'lab:302', text: 'Tin gui ngay luc connect' });
      setTimeout(done, 200);
    });
  });
  cRace.close();
  const earlyMsgReceived = logs.filter((l) =&gt; l.ev === 'server:msg').length &gt; beforeMsgCount;
  console.log(
    &#96;[Trieu chung 2 - Connect]    tin gui ngay luc connect toi server=&#36;{earlyMsgReceived ? 'CO' : 'KHONG (ROI IM LANG)'}&#96;,
  );

  // 3) Kiểm presence nhấp nháy khi đổi mạng (cắt TCP qua proxy)
  const presenceLog = [];
  const binh = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'connect');
  await sleep(100);
  binh.emit('lab:join', 'lab:302');
  await sleep(100);
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) presenceLog.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19152', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'connect');
  await sleep(120);
  an.emit('lab:join', 'lab:302');
  an.emit('draft:update', 'Ban nhap bao hong may hien song');
  await sleep(100);

  // Giả lập đổi Wi-Fi -&gt; 4G (cắt TCP)
  let draftRestored = false;
  an.on('draft:restore', () =&gt; { draftRestored = true; });
  proxy.cutAll();
  await waitEvent(an, 'connect');
  await sleep(150);

  const flapped = presenceLog.includes('offline');
  console.log(
    &#96;[Trieu chung 3 - Presence]   chuoi trang thai Binh thay=&#36;{JSON.stringify(presenceLog)} · nhap nhay=&#36;{flapped ? 'CO (LOI)' : 'KHONG'}&#96;,
  );

  // 4) Kiểm khôi phục nháp và lỗ hổng bảo mật ở resume
  const cuong = taoClient('http://127.0.0.1:19151', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'connect');
  await sleep(100);
  const leakRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });
  const leaked = Array.isArray(leakRes?.missed) &amp;&amp; leakRes.missed.length &gt; 0;
  console.log(
    &#96;[Trieu chung 4 - State/Auth] ban nhap quay ve=&#36;{draftRestored ? 'CO' : 'KHONG (MAT)'} · Cuong doc trom lab:staff=&#36;{leaked ? 'CO (LO DU LIEU)' : 'BI CHAN'}&#96;,
  );

  an.close();
  binh.close();
  cuong.close();
  await proxy.close();
  await gw.close();
  return true;
}

async function chayTask2Auth() {
  console.log('=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===');
  const db = taoDuLieuMau();
  let lastConnUser = null;
  const gw = await taoGateway({
    port: 19156,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') lastConnUser = data.userId;
    },
  });

  const checks = [];

  async function thu(label, url, opts, expect) {
    lastConnUser = null;
    let connected = false;
    let errMsg = null;
    let activeOnErr = null;
    let logoutCalled = false;
    let netErrCalled = false;

    await new Promise((done) =&gt; {
      const c = taoClient(url, {
        ...opts,
        onLogout: (m) =&gt; { logoutCalled = true; errMsg = m; },
        onNetworkError: (m) =&gt; { netErrCalled = true; errMsg = m; },
      });
      c.on('connect', () =&gt; {
        connected = true;
        c.close();
        setTimeout(done, 40);
      });
      c.on('connect_error', (e) =&gt; {
        errMsg = e.message;
        activeOnErr = c.active;
        c.close();
        setTimeout(done, 40);
      });
      setTimeout(() =&gt; { c.close(); done(); }, 1500);
    });

    const ok = expect({ connected, lastConnUser, errMsg, activeOnErr, logoutCalled, netErrCalled });
    checks.push(ok);
    if (connected) {
      console.log(&#96;&#36;{label} -&gt; connect · server userId=&#36;{lastConnUser} · &#36;{ok ? 'OK' : 'FAIL'}&#96;);
    } else {
      console.log(
        &#96;&#36;{label} -&gt; connect_error "&#36;{errMsg}" · active=&#36;{activeOnErr} · logout=&#36;{logoutCalled} · netErr=&#36;{netErrCalled} · &#36;{ok ? 'OK' : 'FAIL'}&#96;,
      );
    }
  }

  await thu('1) auth: { token }       ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-an-v1', reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('2) Authorization Bearer  ', 'http://127.0.0.1:19156', { extraHeaders: { authorization: 'Bearer tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('3) Cookie token=...      ', 'http://127.0.0.1:19156', { extraHeaders: { cookie: 'theme=dark; token=tok-an-v1' }, reconnection: false }, (r) =&gt; r.connected &amp;&amp; r.lastConnUser === 101);
  await thu('4) Token sai             ', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-gia', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('5) Thieu token           ', 'http://127.0.0.1:19156', { reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'missing token' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('6) Token hong (try/catch)', 'http://127.0.0.1:19156', { getToken: () =&gt; 'tok-hong-json', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.errMsg === 'unauthorized' &amp;&amp; r.activeOnErr === false &amp;&amp; r.logoutCalled);
  await thu('7) Cong chet (loi mang)  ', 'http://127.0.0.1:19157', { getToken: () =&gt; 'tok-an-v1', reconnection: true }, (r) =&gt; !r.connected &amp;&amp; r.logoutCalled === false &amp;&amp; r.netErrCalled === true &amp;&amp; r.activeOnErr === true);

  await gw.close();
  const pass = checks.every(Boolean);
  console.log(&#96;KQ Task 2: &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{checks.filter(Boolean).length}/&#36;{checks.length})&#96;);
  return pass;
}

async function chayTask3Connect() {
  console.log('=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===');
  const db = taoDuLieuMau();
  let connInfo = null;
  let upgradedTo = null;
  const serverMsgs = [];

  const gw = await taoGateway({
    port: 19158,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection') connInfo = data;
      if (ev === 'server:upgrade') upgradedTo = data.transport;
      if (ev === 'server:msg') serverMsgs.push(data);
    },
  });

  const an = taoClient('http://127.0.0.1:19158', { getToken: () =&gt; 'tok-an-v1', reconnection: false });
  const idBeforeConnect = an.id;
  let idOnConnect = null;
  let readyRooms = null;

  const readyPromise = waitEvent(an, 'ready', 2000).then(([payload]) =&gt; {
    readyRooms = payload?.rooms ?? [];
  });

  await new Promise((done) =&gt; {
    an.on('connect', () =&gt; {
      idOnConnect = an.id;
      // Gửi ngay lập tức trước khi db.getRoomsForUser (40ms) chạy xong
      an.emit('msg:send', { room: 'lab:302', text: 'Tin som gui ngay luc connect' });
      setTimeout(done, 250);
    });
  });

  await readyPromise.catch(() =&gt; {});
  an.close();
  await gw.close();

  const c1 = idBeforeConnect === undefined &amp;&amp; typeof idOnConnect === 'string';
  const c2 = connInfo?.transport === 'polling' &amp;&amp; connInfo?.onlySelfRoom === true;
  const c3 = upgradedTo === 'websocket';
  const c4 = serverMsgs.some((m) =&gt; m.text === 'Tin som gui ngay luc connect');
  const c5 = Array.isArray(readyRooms) &amp;&amp; readyRooms.includes('user:101') &amp;&amp; readyRooms.includes('lab:302');

  console.log(&#96;client: truoc connect c.id=&#36;{idBeforeConnect} · luc connect c.id=&#36;{idOnConnect ? 'co gia tri' : 'undefined'}&#96;);
  console.log(&#96;server: connection transport=&#36;{connInfo?.transport} · onlySelfRoom=&#36;{connInfo?.onlySelfRoom} · userId=&#36;{connInfo?.userId}&#96;);
  console.log(&#96;server: upgrade -&gt; &#36;{upgradedTo}&#96;);
  console.log(&#96;server: nhan tin som ngay luc connect=&#36;{c4 ? 'CO' : 'KHONG'}&#96;);
  console.log(&#96;client: nhan 'ready' voi rooms=&#36;{JSON.stringify(readyRooms)}&#96;);

  const pass = c1 &amp;&amp; c2 &amp;&amp; c3 &amp;&amp; c4 &amp;&amp; c5;
  console.log(&#96;KQ Task 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask4Disconnect() {
  console.log('=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===');
  const db = taoDuLieuMau();
  let lastServerReason = null;

  const gw = await taoGateway({
    port: 19160,
    db,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:disconnect') lastServerReason = data.reason;
    },
  });
  const proxy = await taoProxyMang(19160, 19161);

  // Phần A: 4 kịch bản disconnect
  // 1) Server đá client
  lastServerReason = null;
  let r1Client = null, r1Active = null;
  gw.io.once('connection', (s) =&gt; setTimeout(() =&gt; s.disconnect(true), 80));
  const c1 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await new Promise((done) =&gt; {
    c1.on('disconnect', (r) =&gt; { r1Client = r; r1Active = c1.active; c1.close(); setTimeout(done, 80); });
  });
  console.log(&#96;1) Server kick     -&gt; server="&#36;{lastServerReason}" · client="&#36;{r1Client}" · active=&#36;{r1Active}&#96;);

  // 2) Client chủ động đăng xuất
  lastServerReason = null;
  let r2Client = null, r2Active = null;
  const c2 = taoClient('http://127.0.0.1:19160', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c2, 'connect');
  await sleep(60);
  const p2 = new Promise((done) =&gt; {
    c2.on('disconnect', (r) =&gt; { r2Client = r; r2Active = c2.active; setTimeout(done, 80); });
  });
  c2.disconnect();
  await p2;
  console.log(&#96;2) Client logout   -&gt; server="&#36;{lastServerReason}" · client="&#36;{r2Client}" · active=&#36;{r2Active}&#96;);

  // 3) Cắt TCP qua proxy (Wi-Fi -&gt; 4G)
  lastServerReason = null;
  let r3Client = null, r3Active = null;
  const c3 = taoClient('http://127.0.0.1:19161', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c3, 'connect');
  await sleep(80);
  const p3 = new Promise((done) =&gt; {
    c3.on('disconnect', (r) =&gt; { r3Client = r; r3Active = c3.active; c3.close(); setTimeout(done, 80); });
  });
  proxy.cutAll();
  await p3;
  console.log(&#96;3) Cat TCP (proxy) -&gt; server="&#36;{lastServerReason}" · client="&#36;{r3Client}" · active=&#36;{r3Active}&#96;);

  // 4) Đóng băng mạng (ping timeout) với pingInterval=400, pingTimeout=400 để đo trong ~1s
  let r4Server = null, r4Client = null, r4Active = null;
  let upgraded4 = false;
  const gwPing = await taoGateway({
    port: 19162,
    db,
    pingInterval: 400,
    pingTimeout: 400,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:upgrade') upgraded4 = true;
      if (ev === 'server:disconnect') r4Server = data.reason;
    },
  });
  const proxyPing = await taoProxyMang(19162, 19163);
  const c4 = taoClient('http://127.0.0.1:19163', { getToken: () =&gt; 'tok-cuong', reconnection: true });
  await waitEvent(c4, 'connect');
  // Đợi nâng cấp lên WebSocket rồi đóng băng đường ống TCP
  for (let i = 0; i &lt; 20 &amp;&amp; !upgraded4; i++) await sleep(30);
  const p4 = new Promise((done) =&gt; {
    c4.on('disconnect', (r) =&gt; { r4Client = r; r4Active = c4.active; c4.close(); done(); });
  });
  proxyPing.freezeAll();
  await p4;
  for (let i = 0; i &lt; 20 &amp;&amp; !r4Server; i++) await sleep(50);
  await proxyPing.close();
  await gwPing.close();
  console.log(&#96;4) Mang dong bang  -&gt; server="&#36;{r4Server}" · client="&#36;{r4Client}" · active=&#36;{r4Active}&#96;);

  // Phần B: Debounce presence 2 giây
  let debounceCancelled = false;
  const dbB = taoDuLieuMau();
  const gwB = await taoGateway({
    port: 19166,
    db: dbB,
    debounceMs: 2000,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:debounce-cancelled' &amp;&amp; data.userId === 101) debounceCancelled = true;
    },
  });
  const proxyB = await taoProxyMang(19166, 19167);

  const binh = taoClient('http://127.0.0.1:19166', { getToken: () =&gt; 'tok-binh' });
  await waitEvent(binh, 'ready');
  const seenByBinh = [];
  binh.on('presence:update', (p) =&gt; {
    if (p.userId === 101) seenByBinh.push(p.online ? 'online' : 'offline');
  });

  const an = taoClient('http://127.0.0.1:19167', { getToken: () =&gt; 'tok-an-v1' });
  await waitEvent(an, 'ready');
  await sleep(100);

  // Rớt Wi-Fi -&gt; 4G (cắt TCP), nối lại trong ~0.3s (&lt; 2s debounce)
  proxyB.cutAll();
  await waitEvent(an, 'ready');
  await sleep(300);
  const afterFlicker = [...seenByBinh];

  // Đăng xuất chủ động -&gt; phải báo offline NGAY (&lt; 300ms, không chờ 2s)
  an.disconnect();
  await sleep(250);
  const afterLogout = [...seenByBinh];

  binh.close();
  await proxyB.close();
  await gwB.close();
  await proxy.close();
  await gw.close();

  console.log(&#96;Presence sau doi mang (debounce 2s): Binh thay=&#36;{JSON.stringify(afterFlicker)} · huy hen gio=&#36;{debounceCancelled}&#96;);
  console.log(&#96;Presence sau dang xuat chu dong:     Binh thay=&#36;{JSON.stringify(afterLogout)}&#96;);

  const okReasons =
    lastServerReason === 'transport close' &amp;&amp;
    r1Client === 'io server disconnect' &amp;&amp; r1Active === false &amp;&amp;
    r2Client === 'io client disconnect' &amp;&amp; r2Active === false &amp;&amp;
    r3Client === 'transport close' &amp;&amp; r3Active === true &amp;&amp;
    r4Server === 'ping timeout' &amp;&amp; r4Client === 'ping timeout' &amp;&amp; r4Active === true;
  const okDebounce =
    debounceCancelled === true &amp;&amp;
    JSON.stringify(afterFlicker) === JSON.stringify(['online']) &amp;&amp;
    JSON.stringify(afterLogout) === JSON.stringify(['online', 'offline']);

  const pass = okReasons &amp;&amp; okDebounce;
  console.log(&#96;KQ Task 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

async function chayTask5State() {
  console.log('=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===');
  const db = taoDuLieuMau();
  const seenTokens = [];
  const gw = await taoGateway({
    port: 19164,
    db,
    onLog: (ev, data) =&gt; {
      if (ev === 'server:connection' &amp;&amp; data.userId === 101) seenTokens.push(data.token);
    },
  });
  const proxy = await taoProxyMang(19164, 19165);

  let currentToken = 'tok-an-v1';
  const receivedIds = new Set();
  let backfilledMissed = null;
  let resolveBackfill;
  const backfillPromise = new Promise((r) =&gt; {
    resolveBackfill = r;
  });

  const an = taoClient('http://127.0.0.1:19165', {
    getToken: () =&gt; currentToken,
    resumeRoom: 'lab:302',
    onBackfill: (missed) =&gt; {
      backfilledMissed = missed;
      for (const m of missed) receivedIds.add(m.id);
      resolveBackfill(missed);
    },
  });

  let firstSid = null;
  let secondSid = null;
  let idAtReconnectEvent = 'CHUA_CHAY';
  let restoredDraft = null;

  an.io.on('reconnect', () =&gt; {
    idAtReconnectEvent = an.id; // phải là undefined vì reconnect chạy TRƯỚC connect
  });
  an.on('msg:new', (m) =&gt; {
    receivedIds.add(m.id);
  });
  an.on('draft:restore', (text) =&gt; {
    restoredDraft = text;
  });

  // Lần connect 1
  const [ready1] = await waitEvent(an, 'ready');
  firstSid = an.id;

  // An gõ bản nháp và nhận 2 tin nhắn trực tiếp (#2, #3)
  an.emit('draft:update', 'May hien song kenh 2 bi nhieu');
  const m2 = db.addMessage('lab:302', 'Binh', 'Phong 302 da mo cua');
  gw.io.to('lab:302').emit('msg:new', m2);
  const m3 = db.addMessage('lab:302', 'Binh', 'Nho kiem tra day nguon');
  gw.io.to('lab:302').emit('msg:new', m3);
  await sleep(120);

  // Làm mới token sang v2 rồi cắt mạng TCP
  currentToken = 'tok-an-v2';
  proxy.cutAll();

  // Trong lúc An vắng mặt, server phát thêm 3 tin (#4, #5, #6)
  for (const text of ['Tin vang 1', 'Tin vang 2', 'Tin vang 3']) {
    const m = db.addMessage('lab:302', 'Binh', text);
    gw.io.to('lab:302').emit('msg:new', m);
  }

  // Đợi An tự nối lại, nhận 'ready' lần 2 và nhận backfill tự động từ client-helper.mjs
  const [ready2] = await waitEvent(an, 'ready', 3000);
  secondSid = an.id;
  await Promise.race([backfillPromise, sleep(1500)]);

  // Kiểm bảo mật: Cuong (không có quyền lab:staff) giả mạo resume lab:staff
  const cuong = taoClient('http://127.0.0.1:19164', { getToken: () =&gt; 'tok-cuong', reconnection: false });
  await waitEvent(cuong, 'ready');
  const attackerRes = await new Promise((resolve) =&gt; {
    cuong.emit('resume', { room: 'lab:staff', lastEventId: 0 }, resolve);
  });

  an.close();
  cuong.close();
  await proxy.close();
  await gw.close();

  const sidChanged = Boolean(firstSid &amp;&amp; secondSid &amp;&amp; firstSid !== secondSid);
  const sortedIds = [...receivedIds].sort((a, b) =&gt; a - b);
  const backfilledCount = Array.isArray(backfilledMissed) ? backfilledMissed.length : 0;

  console.log(&#96;Reconnect: c.id luc event 'reconnect'=&#36;{idAtReconnectEvent} · sidChanged=&#36;{sidChanged}&#96;);
  console.log(&#96;Refresh token: cac token server nhan=&#36;{JSON.stringify(seenTokens)}&#96;);
  console.log(&#96;Pattern 1 (durable rooms): lan 1=&#36;{JSON.stringify(ready1.rooms)} · lan 2=&#36;{JSON.stringify(ready2.rooms)}&#96;);
  console.log(&#96;Pattern 2 (draft theo userId): khoi phuc="&#36;{restoredDraft}"&#96;);
  console.log(&#96;Pattern 3 (client auto-resume tu #3): bu &#36;{backfilledCount} tin · tong nhan=&#36;{JSON.stringify(sortedIds)} (mat &#36;{5 - sortedIds.length})&#96;);
  console.log(&#96;Bao mat (Cuong resume lab:staff): phan hoi=&#36;{JSON.stringify(attackerRes)}&#96;);

  const pass =
    idAtReconnectEvent === undefined &amp;&amp;
    sidChanged &amp;&amp;
    JSON.stringify(seenTokens) === JSON.stringify(['tok-an-v1', 'tok-an-v2']) &amp;&amp;
    ready2.rooms.includes('lab:302') &amp;&amp;
    restoredDraft === 'May hien song kenh 2 bi nhieu' &amp;&amp;
    backfilledCount === 3 &amp;&amp;
    JSON.stringify(sortedIds) === JSON.stringify([2, 3, 4, 5, 6]) &amp;&amp;
    attackerRes?.error === 'forbidden';

  console.log(&#96;KQ Task 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

const mode = process.argv[2] ?? 'all';
if (mode === '1') {
  await chayTask1ChanDoan();
} else if (mode === '2') {
  process.exit((await chayTask2Auth()) ? 0 : 1);
} else if (mode === '3') {
  process.exit((await chayTask3Connect()) ? 0 : 1);
} else if (mode === '4') {
  process.exit((await chayTask4Disconnect()) ? 0 : 1);
} else if (mode === '5') {
  process.exit((await chayTask5State()) ? 0 : 1);
} else if (mode === 'all') {
  const results = [
    await chayTask2Auth(),
    await chayTask3Connect(),
    await chayTask4Disconnect(),
    await chayTask5State(),
  ];
  const passed = results.filter(Boolean).length;
  console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/&#36;{results.length} nhiem vu PASS ===&#96;);
  process.exit(passed === results.length ? 0 : 1);
} else {
  console.log('Dung: node kiem-thu.mjs &lt;1|2|3|4|5|all&gt;');
  process.exit(2);
}
process.exit(0);</code></pre>
</details>

<p>Kiến trúc bốn tầng trách nhiệm của gateway sau khi bạn gia cố xong:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cửa · io.use()</span><span class="lz-v">Chạy TRƯỚC <code>connection</code>. Gọi <code>extractToken()</code> (cookie → header Bearer → <code>auth.token</code>), xác minh trong <code>try/catch</code>, gán <code>socket.data.user</code> hoặc từ chối bằng <code>next(err)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Đồng bộ · connection</span><span class="lz-v">Join <code>user:&lt;id&gt;</code> và đăng ký ngay <code>lab:join</code>, <code>msg:send</code>, <code>draft:update</code>, <code>resume</code>, <code>disconnect</code> TRƯỚC bất kỳ lệnh <code>await</code> nào.</span></div>
<div class="lz-layer"><span class="lz-k">Presence · debounce</span><span class="lz-v">Giữ bảng <code>offlineTimers</code> theo <code>userId</code>. Trì hoãn báo offline 2 giây với reason bất ngờ (<code>transport close</code>, <code>ping timeout</code>, <code>transport error</code>); báo offline ngay khi đăng xuất/bị đá.</span></div>
<div class="lz-layer"><span class="lz-k">Trạng thái · 3 pattern</span><span class="lz-v">Pattern 1 suy lại phòng bền từ DB; Pattern 2 khôi phục <code>draftsByUser</code> (khoá theo <code>userId</code> + TTL); Pattern 3 ghép nửa client giữ <code>lastEventId</code> tự phát <code>resume</code> với nửa server kiểm <code>db.canAccessRoom()</code>; kết bằng <code>socket.emit('ready')</code>.</span></div>
</div>

<p>Lưu mã khởi đầu server thành <code>chay/io-lab-1/khoi-dau/gateway.mjs</code> (các chỗ sai cố tình không gắn nhãn lỗi để bạn tự bắt bệnh ở Nhiệm vụ 1):</p>
<pre><code class="language-javascript">// KHUNG KHỞI ĐẦU — LabFlow Live Desk Gateway
// Học viên hoàn thiện các mục đánh dấu TODO theo từng nhiệm vụ 2 -&gt; 5.
import http from 'node:http';
import { Server } from 'socket.io';

export function parseCookieHeader(header = '') {
  if (!header) return {};
  return Object.fromEntries(
    header
      .split(';')
      .map((part) =&gt; part.trim())
      .filter(Boolean)
      .map((part) =&gt; {
        const idx = part.indexOf('=');
        return idx &lt; 0 ? [part, ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
  );
}

// TODO(Task 2): đọc token từ đủ 3 nguồn theo thứ tự ưu tiên:
//   1) cookies.token
//   2) headers.authorization (bỏ tiền tố "Bearer ")
//   3) auth?.token
export function extractToken({ cookies, headers, auth }) {
  return auth?.token ?? null;
}

export async function taoGateway({
  port,
  db,
  debounceMs = 2000,
  draftTtlMs = 60000,
  pingInterval = 25000,
  pingTimeout = 20000,
  onLog = () =&gt; {},
}) {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { pingInterval, pingTimeout });

  const onlineUserIds = new Set();
  // TODO(Task 5): đổi cấu trúc lưu bản nháp sang khoá theo userId kèm TTL và dọn timer trong close()
  const draftsBySocket = new Map();

  // TODO(Task 2): đảm bảo verifyToken() an toàn khi gặp token sai định dạng và mọi nhánh đều kết thúc bằng next()
  io.use((socket, next) =&gt; {
    const token = extractToken({
      cookies: parseCookieHeader(socket.request.headers.cookie),
      headers: socket.request.headers,
      auth: socket.handshake.auth,
    });
    if (!token) return next(new Error('missing token'));
    const user = db.verifyToken(token);
    if (!user) return next(new Error('unauthorized'));
    socket.data.userId = user.userId;
    socket.data.user = user;
    next();
  });

  // TODO(Task 3, Task 4, Task 5):
  // - Task 3: đảm bảo thứ tự khởi tạo trong connection không làm rơi event tới sớm, join phòng bền và phát 'ready'.
  // - Task 4: phân loại reason trong disconnect để debounce presence theo debounceMs cho reason bất ngờ,
  //           còn disconnect chủ động thì báo offline ngay; huỷ hẹn giờ nếu user nối lại kịp.
  // - Task 5: khôi phục đủ 3 pattern (phòng bền từ DB, bản nháp theo userId + TTL, kiểm quyền phòng trong resume/lab:join/msg:send).
  io.on('connection', async (socket) =&gt; {
    const { userId, name } = socket.data.user;
    const initRooms = [...socket.rooms];
    onLog('server:connection', {
      userId,
      name,
      transport: socket.conn.transport.name,
      onlySelfRoom: initRooms.length === 1 &amp;&amp; initRooms[0] === socket.id,
      token: socket.handshake.auth?.token ?? '(header/cookie)',
    });

    socket.conn.on('upgrade', (t) =&gt; {
      onLog('server:upgrade', { userId, name, transport: t.name });
    });

    await db.getRoomsForUser(userId);

    socket.join(&#96;user:&#36;{userId}&#96;);

    onlineUserIds.add(userId);
    io.to('lab:302').emit('presence:update', { userId, name, online: true });

    socket.on('lab:join', (room) =&gt; {
      socket.join(room);
    });

    socket.on('msg:send', ({ room, text }) =&gt; {
      const msg = db.addMessage(room, name, text);
      onLog('server:msg', { id: msg.id, room, from: name, text });
      io.to(room).emit('msg:new', msg);
    });

    socket.on('draft:update', (text) =&gt; {
      draftsBySocket.set(socket.id, text);
    });

    socket.on('resume', ({ room, lastEventId }, ack) =&gt; {
      socket.join(room);
      const missed = db.getMessagesSince(room, lastEventId);
      ack?.({ missed });
    });

    socket.on('disconnect', (reason) =&gt; {
      onLog('server:disconnect', { userId, name, reason });
      onlineUserIds.delete(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: false });
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    io,
    httpServer,
    async close() {
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>

<p>Và lưu mã khởi đầu client thành <code>chay/io-lab-1/khoi-dau/client-helper.mjs</code>:</p>
<pre><code class="language-javascript">// KHUNG KHỞI ĐẦU — Hàm tạo client kết nối tới LabFlow Live Desk
import { io as createSocket } from 'socket.io-client';

// TODO(Task 2 &amp; Task 5):
// - Task 2: trong 'connect_error', phân biệt lỗi xác thực ('unauthorized' / 'missing token')
//           với lỗi mạng/transport để gọi đúng onLogout hoặc onNetworkError.
// - Task 5:
//   + truyền auth dạng hàm để mỗi lần reconnect lấy token mới nhất từ getToken().
//   + theo dõi con trỏ lastEventId qua sự kiện 'msg:new'; khi nối lại (connect từ lần 2 trở đi)
//     nếu có resumeRoom thì tự gửi emit('resume', { room: resumeRoom, lastEventId }, ack),
//     cập nhật lại lastEventId và gọi onBackfill?.(missed).
export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  const opts = {
    reconnection,
    reconnectionDelay: 250,
    reconnectionDelayMax: 400,
    randomizationFactor: 0,
    extraHeaders,
  };

  if (getToken) {
    opts.auth = { token: getToken() };
  }

  const socket = createSocket(url, opts);

  socket.on('connect_error', (err) =&gt; {
    onLogout?.(err.message);
  });

  return socket;
}</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán bốn lỗi đang ẩn trong gateway khởi đầu (bắt lỗi thực chiến)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thực tế, phần lớn thời gian bạn không viết gateway từ trang giấy trắng mà nhận một ticket báo lỗi trên hệ thống có sẵn — dĩ nhiên không ai gắn sẵn chú thích "LỖI Ở ĐÂY". Trước khi chạm vào dòng mã nào, hãy tự tay tái hiện cả bốn triệu chứng và truy ngược về đúng tệp, khoảng dòng và bài học Chương 1 (<a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">1.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">1.3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4</a>, <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">1.5</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Từ thư mục gốc (<code>lab-io-1/</code>), chạy chế độ chẩn đoán (<code>1</code>) trên khung khởi đầu gốc chưa chỉnh sửa:
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 1</code></pre></li>
<li>Đọc kỹ <code>gateway.mjs</code> và <code>client-helper.mjs</code> rồi tự điền bảng chẩn đoán 4 dòng dưới đây ra sổ tay trước khi mở đáp án tự đối chiếu:</li>
</ol>
<table>
<thead><tr><th>Triệu chứng từ output Nhiệm vụ 1</th><th>Vị trí gây lỗi (<code>tệp:dòng</code>)</th><th>Bài Chương 1</th></tr></thead>
<tbody>
<tr><td>1. Header Authorization thất bại &amp; lỗi mạng gọi <code>logout</code></td><td><em>Tự điền tệp:dòng…</em></td><td><em>1.x</em></td></tr>
<tr><td>2. Tin gửi ngay lúc <code>connect</code> bị rơi im lặng</td><td><em>Tự điền tệp:dòng…</em></td><td><em>1.x</em></td></tr>
<tr><td>3. Presence nhấp nháy <code>["online","offline","online"]</code></td><td><em>Tự điền tệp:dòng…</em></td><td><em>1.x</em></td></tr>
<tr><td>4. Mất bản nháp &amp; Cường đọc trộm <code>lab:staff</code></td><td><em>Tự điền tệp:dòng…</em></td><td><em>1.x</em></td></tr>
</tbody>
</table>
<p>Output mong đợi trên mã khởi đầu chưa sửa (tái hiện đủ cả bốn lỗi):</p>
<div class="out">=== TASK 1: CHAN DOAN 4 TRIEU CHUNG TREN GATEWAY KHOI DAU ===
[Trieu chung 1 - Auth]       header Authorization=THAT BAI · loi mang goi logout=CO (LOI)
[Trieu chung 2 - Connect]    tin gui ngay luc connect toi server=KHONG (ROI IM LANG)
[Trieu chung 3 - Presence]   chuoi trang thai Binh thay=["online","offline","online"] · nhap nhay=CO (LOI)
[Trieu chung 4 - State/Auth] ban nhap quay ve=KHONG (MAT) · Cuong doc trom lab:staff=CO (LO DU LIEU)</div>
<p>Hãy chú ý dòng cuối: Cường (<code>userId=303</code>, chỉ có quyền ở <code>lab:405</code>) vừa đọc trộm thành công tin nhắn nội bộ từ phòng <code>lab:staff</code> dù chưa bao giờ được cấp quyền. Bạn sẽ bịt kín lỗ hổng này ở Nhiệm vụ 5.</p>
<details><summary>Đáp án tự đối chiếu bảng chẩn đoán (chỉ mở sau khi tự điền 4 dòng)</summary>
<table>
<thead><tr><th>Triệu chứng</th><th>Vị trí gây lỗi (<code>tệp:dòng</code> trong khung khởi đầu)</th><th>Bài Chương 1</th></tr></thead>
<tbody>
<tr><td>1. Header Authorization thất bại &amp; lỗi mạng gọi <code>logout</code></td><td><code>gateway.mjs:24–26</code> (<code>extractToken</code> bỏ qua cookie và Bearer header), <code>gateway.mjs:52</code> (<code>db.verifyToken</code> chưa bọc <code>try/catch</code>), <code>client-helper.mjs:30–32</code> (gọi <code>onLogout</code> cho mọi <code>connect_error</code>).</td><td>Bài 1.4 (<code>io-1-4-auth</code>)</td></tr>
<tr><td>2. Tin gửi ngay lúc <code>connect</code> bị rơi im lặng</td><td><code>gateway.mjs:79</code> (<code>await db.getRoomsForUser(userId)</code> dừng 40 ms <em>trước</em> khi đăng ký <code>socket.on('msg:send')</code> ở dòng 90–94).</td><td>Bài 1.1 (<code>io-1-1-connect</code>)</td></tr>
<tr><td>3. Presence nhấp nháy <code>["online","offline","online"]</code></td><td><code>gateway.mjs:106–110</code> (<code>disconnect</code> phát <code>online: false</code> ngay cho mọi reason, không debounce) và <code>gateway.mjs:83–84</code> (phát lại <code>online: true</code> vô điều kiện khi nối lại).</td><td>Bài 1.2 (<code>io-1-2-disconnect</code>)</td></tr>
<tr><td>4. Mất bản nháp &amp; Cường đọc trộm <code>lab:staff</code></td><td><code>gateway.mjs:42, 96–98</code> (<code>draftsBySocket</code> khoá theo <code>socket.id</code> và không khôi phục), <code>gateway.mjs:79–81</code> (bỏ rơi phòng bền từ DB), <code>gateway.mjs:100–104</code> (<code>resume</code> không kiểm <code>db.canAccessRoom</code>), <code>client-helper.mjs:24–26</code> (<code>opts.auth</code> tĩnh và thiếu client auto-resume).</td><td>Bài 1.3 &amp; 1.5 (<code>io-1-3-reconnect</code>, <code>io-1-5-state</code>)</td></tr>
</tbody>
</table>
</details>
<p><strong>Đạt khi:</strong> Bạn chạy xong <code>kiem-thu.mjs 1</code>, thấy đúng bốn dòng triệu chứng ở trên và tự điền xong bảng chẩn đoán 4 dòng (<code>triệu chứng → tệp:dòng → bài 1.x</code>) khớp với đáp án tự đối chiếu.</p>

<h4>Nhiệm vụ 2 — Dựng cổng xác thực <code>io.use()</code> đọc 3 nguồn và phân biệt lỗi ở <code>connect_error</code></h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">Bài 1.4</a>. Middleware (tầng trung gian) <code>io.use()</code> chạy <em>trước</em> sự kiện <code>connection</code> nên kết nối chưa xác thực không bao giờ lọt vào logic nghiệp vụ. Dùng chung một hàm <code>extractToken()</code> đọc đủ ba nguồn (cookie, header <code>Authorization</code>, <code>handshake.auth</code>) giữ cùng một luật xác thực giữa Express và Socket.IO, còn bọc <code>try/catch</code> ngăn lỗi bất ngờ làm sập tiến trình Node khi gặp token hỏng. Phía client, phân biệt lỗi xác thực với lỗi mạng tránh đá người dùng về trang đăng nhập mỗi lần chớp Wi-Fi.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>khoi-dau/gateway.mjs</code>, hoàn thiện <code>extractToken({ cookies = {}, headers = {}, auth = {} })</code> để trả về token đầu tiên tìm thấy theo đúng thứ tự ưu tiên: <code>cookies.token</code> → <code>headers.authorization</code> (chỉ khi bắt đầu bằng <code>'Bearer '</code>, cắt tiền tố và <code>trim()</code>) → <code>auth?.token</code> → <code>null</code>.</li>
<li>Trong <code>io.use((socket, next) =&gt; ...)</code>, bọc toàn bộ thân hàm bằng <code>try/catch</code>. Không có token thì gọi <code>next(new Error('missing token'))</code>; <code>db.verifyToken(token)</code> trả <code>null</code> hoặc ném lỗi (như trường hợp <code>tok-hong-json</code>) thì gọi <code>next(new Error('unauthorized'))</code>. Gán <code>socket.data.userId</code>, <code>socket.data.user</code> và nhớ gọi <code>next()</code> ở nhánh thành công để kết nối không bị treo tới hết <code>connectTimeout</code>.</li>
<li>Trong <code>khoi-dau/client-helper.mjs</code>, sửa handler <code>connect_error</code> để <strong>chỉ</strong> gọi <code>onLogout?.(err.message)</code> khi <code>err.message</code> là <code>'unauthorized'</code> hoặc <code>'missing token'</code>; các lỗi còn lại (lỗi mạng/transport như <code>'xhr poll error'</code>) thì gọi <code>onNetworkError?.(err.message)</code> và giữ nguyên phiên đăng nhập.</li>
</ol>
<p>Chữ ký hàm và hành vi cần tự viết (hãy tự cài trước khi mở Gợi ý 3) cùng lệnh kiểm tra:</p>
<pre><code class="language-javascript">// Chữ ký trong gateway.mjs:
export function extractToken({ cookies = {}, headers = {}, auth = {} }) {
  // Thứ tự ưu tiên: cookies.token -&gt; Bearer header -&gt; auth?.token -&gt; null
}

// Quy ước trong client-helper.mjs:
// connect_error -&gt; 'unauthorized' | 'missing token' =&gt; onLogout(err.message)
//               -&gt; mọi lỗi khác                     =&gt; onNetworkError(err.message)</code></pre>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 2</code></pre>
<p>Output mong đợi sau khi sửa đúng Nhiệm vụ 2 (lưu ý: ở mục 7, chuỗi thông báo lỗi mạng có thể khác đôi chút tuỳ hệ điều hành, nhưng <code>active=true · logout=false · netErr=true</code> phải khớp):</p>
<div class="out">=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===
1) auth: { token }        -&gt; connect · server userId=101 · OK
2) Authorization Bearer   -&gt; connect · server userId=101 · OK
3) Cookie token=...       -&gt; connect · server userId=101 · OK
4) Token sai              -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
5) Thieu token            -&gt; connect_error "missing token" · active=false · logout=true · netErr=false · OK
6) Token hong (try/catch) -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
7) Cong chet (loi mang)   -&gt; connect_error "xhr poll error" · active=true · logout=false · netErr=true · OK
KQ Task 2: PASS (7/7)</div>
<p><strong>Đạt khi:</strong> Cả 7 trường hợp đều in <code>OK</code> và dòng cuối báo <code>KQ Task 2: PASS (7/7)</code>. Để ý sự khác biệt then chốt: bị middleware từ chối thì <code>socket.active=false</code> (client ngừng thử lại), còn lỗi cổng chết/mất mạng thì <code>active=true</code> và <code>logout=false</code>.</p>

<h4>Nhiệm vụ 3 — Sửa vòng đời <code>connection</code>: đo <code>polling</code> → <code>websocket</code> và diệt race condition <code>await</code></h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/socket-io/learn?lessonSlug=io-1-1-connect">Bài 1.1</a>. Tại thời điểm <code>io.on('connection', socket =&gt; ...)</code> chạy, transport vẫn là <code>polling</code> (cú <em>upgrade</em> — nâng cấp sang WebSocket diễn ra sau đó vài mili giây), <code>socket.rooms</code> mới chỉ chứa đúng <code>socket.id</code>, và Socket.IO <strong>không</strong> xếp hàng đợi cho event tới trước khi bạn đăng ký <code>socket.on(...)</code>. Đặt <code>await db.getRoomsForUser(userId)</code> phía trước <code>socket.on('msg:send', ...)</code> mở ra cửa sổ 40 ms làm mọi tin nhắn sớm rơi mất không dấu vết.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>khoi-dau/gateway.mjs</code>, giữ phần đầu của <code>io.on('connection', async (socket) =&gt; ...)</code> hoàn toàn đồng bộ: ghi log trạng thái kết nối, gắn <code>socket.conn.on('upgrade', ...)</code>, gọi <code>socket.join('user:' + userId)</code>, và đăng ký <strong>toàn bộ</strong> các handler (<code>lab:join</code>, <code>msg:send</code>, <code>draft:update</code>, <code>resume</code>, <code>disconnect</code>) trước dòng <code>await</code> đầu tiên.</li>
<li>Chỉ <em>sau khi</em> đăng ký xong mọi handler mới chạy pha bất đồng bộ:
  <ul>
    <li><code>const durableRooms = await db.getRoomsForUser(userId);</code></li>
    <li>Chặn sớm bằng <code>if (!socket.connected) return;</code> phòng trường hợp client đã rớt ngay trong 40 ms truy vấn đó.</li>
    <li>Nếu <code>durableRooms.length &gt; 0</code> thì gọi <code>await socket.join(durableRooms);</code>.</li>
    <li>Cuối pha khởi tạo, phát <code>socket.emit('ready', { rooms: [...socket.rooms].filter((r) =&gt; r !== socket.id) });</code>.</li>
  </ul>
</li>
<li>Chạy kiểm tra Nhiệm vụ 3:</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 3</code></pre>
<p>Output mong đợi:</p>
<div class="out">=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===
client: truoc connect c.id=undefined · luc connect c.id=co gia tri
server: connection transport=polling · onlySelfRoom=true · userId=101
server: upgrade -&gt; websocket
server: nhan tin som ngay luc connect=CO
client: nhan 'ready' voi rooms=["user:101","lab:302"]
KQ Task 3: PASS</div>
<p><strong>Đạt khi:</strong> Server ghi nhận <code>transport=polling</code> và <code>onlySelfRoom=true</code> lúc vào <code>connection</code>, sau đó nâng cấp lên <code>websocket</code>, hứng trọn tin nhắn sớm gửi ngay ở sự kiện <code>connect</code> (<code>CO</code>), gửi về <code>ready</code> kèm <code>["user:101","lab:302"]</code>, và in <code>KQ Task 3: PASS</code>.</p>

<h4>Nhiệm vụ 4 — Phân loại bốn <code>reason</code> của <code>disconnect</code> và cài debounce presence 2 giây</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">Bài 1.2</a>. Handler <code>disconnect</code> nhận vào chuỗi <code>reason</code> (lý do ngắt) chứ không phải đối tượng <code>Error</code>. Nhóm ngắt chủ động (server đá hoặc client đăng xuất) cho <code>socket.active=false</code> và phải báo offline ngay. Nhóm rớt bất ngờ (<code>transport close</code>, <code>ping timeout</code>, <code>transport error</code>) sẽ tự nối lại (<code>active=true</code>), nên cần <em>debounce</em> (trì hoãn xác nhận) 2 giây trước khi báo offline để tránh chấm xanh nhấp nháy khi sinh viên chuyển Wi-Fi sang 4G. (Lưu ý: để bài test chạy nhanh trong ~1 giây thay vì chờ 45 giây mặc định, kịch bản mạng đóng băng tạm rút <code>pingInterval</code>/<code>pingTimeout</code> xuống 400 ms/400 ms — bạn sẽ học sâu cách tinh chỉnh hai số này ở <a href="/courses/socket-io/learn?lessonSlug=io-2-2-ping">Bài 2.2</a>.)</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>khoi-dau/gateway.mjs</code>, tạo <code>offlineTimers = new Map()</code> (khoá theo <code>userId</code>) và tập <code>UNEXPECTED_REASONS = new Set(['transport close', 'ping timeout', 'transport error'])</code>.</li>
<li>Trong <code>socket.on('disconnect', (reason) =&gt; ...)</code> (vẫn giữ đồng bộ trước <code>await</code>):
  <ul>
    <li>Nếu <code>UNEXPECTED_REASONS.has(reason)</code>: xoá timer cũ của <code>userId</code> nếu có, đặt <code>setTimeout</code> đúng <code>debounceMs</code> (2000 ms) để xoá <code>userId</code> khỏi <code>offlineTimers</code> và <code>onlineUserIds</code> rồi mới phát <code>presence:update { userId, name, online: false }</code> vào <code>lab:302</code>, gọi <code>timer.unref()</code> và lưu vào <code>offlineTimers</code>.</li>
    <li>Ngược lại (đăng xuất chủ động hoặc server đá): huỷ và xoá timer cũ nếu có, xoá <code>userId</code> khỏi <code>onlineUserIds</code> và phát <code>presence:update { userId, name, online: false }</code> ngay lập tức.</li>
  </ul>
</li>
<li><strong>Vị trí đặt bắt buộc trong <code>connection</code>:</strong> đặt khối xử lý presence <strong>SAU dòng <code>await socket.join(durableRooms)</code></strong> (và sau dòng <code>if (!socket.connected) return;</code>), <strong>KHÔNG đặt ở đầu handler</strong> trước các <code>socket.on(...)</code> hay trước <code>await</code>. Làm vậy để kết nối rớt ngay trong lúc chờ DB không phát presence ma. Trong khối này:
  <ul>
    <li>Nếu <code>offlineTimers.has(userId)</code>: gọi <code>clearTimeout(offlineTimers.get(userId))</code>, xoá khỏi <code>offlineTimers</code>, gọi <code>onLog('server:debounce-cancelled', { userId, name })</code> và <strong>không</strong> phát lại <code>online: true</code>.</li>
    <li>Ngược lại, nếu <code>!onlineUserIds.has(userId)</code>: thêm <code>userId</code> vào <code>onlineUserIds</code> và phát <code>presence:update { userId, name, online: true }</code> vào <code>lab:302</code>.</li>
  </ul>
</li>
<li>Trong hàm <code>close()</code> của gateway, duyệt <code>offlineTimers.values()</code> để gọi <code>clearTimeout</code> và xoá sạch Map để tiến trình Node thoát ngay.</li>
<li>Chạy kiểm tra Nhiệm vụ 4:</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 4</code></pre>
<p>Output mong đợi:</p>
<div class="out">=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===
1) Server kick     -&gt; server="server namespace disconnect" · client="io server disconnect" · active=false
2) Client logout   -&gt; server="client namespace disconnect" · client="io client disconnect" · active=false
3) Cat TCP (proxy) -&gt; server="transport close" · client="transport close" · active=true
4) Mang dong bang  -&gt; server="ping timeout" · client="ping timeout" · active=true
Presence sau doi mang (debounce 2s): Binh thay=["online"] · huy hen gio=true
Presence sau dang xuat chu dong:     Binh thay=["online","offline"]
KQ Task 4: PASS</div>
<p><strong>Đạt khi:</strong> Bốn cặp <code>reason</code> và cờ <code>active</code> khớp hoàn toàn, Bình chỉ thấy <code>["online"]</code> qua cú cắt TCP (không nhấp nháy, đã huỷ hẹn giờ), còn đăng xuất chủ động chuyển sang <code>["online","offline"]</code> ngay lập tức, và dòng cuối in <code>KQ Task 4: PASS</code>. (Xử lý nhiều tab và tránh phát presence O(N²) sẽ học tiếp ở <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Bài 4.1</a> và <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Bài 4.3</a>.)</p>

<h4>Nhiệm vụ 5 — Sống sót qua reconnect: kết hợp cả 3 pattern trạng thái (server + client), làm mới token và chặn giả mạo <code>resume</code></h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">Bài 1.3</a> và <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">Bài 1.5</a>. Sau mỗi lần reconnect, <code>socket.id</code> đổi mới, <code>socket.rooms</code> rỗng, <code>socket.data</code> rỗng, và mọi tin nhắn gửi lúc client vắng mặt đều biến mất (vì mặc định của Socket.IO là <em>at-most-once</em> — giao tối đa một lần, sẽ phân tích kỹ ở <a href="/courses/socket-io/learn?lessonSlug=io-6-1-at-most-once">Bài 6.1</a>). Ứng dụng thật phải phối hợp cả ba pattern cùng lúc ở cả hai phía: server khôi phục trạng thái, client dùng hàm callback cho <code>auth</code> để gửi token mới sau khi refresh, client tự giữ con trỏ <code>lastEventId</code> để phát <code>resume</code> khi nối lại, và server <em>tuyệt đối không tin</em> tên phòng do client gửi lên.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li><strong>Làm mới token khi reconnect (<code>client-helper.mjs</code>):</strong> đổi <code>opts.auth = { token: getToken() }</code> thành dạng hàm <code>opts.auth = (cb) =&gt; cb({ token: getToken() })</code> để mỗi lần nối lại đều gọi lấy token mới nhất.</li>
<li><strong>Pattern 1 (đã gắn ở Nhiệm vụ 3):</strong> xác nhận các phòng bền (<code>lab:302</code>) tự động được join lại từ <code>db.getRoomsForUser(userId)</code> mỗi lần reconnect.</li>
<li><strong>Pattern 2 (<code>gateway.mjs</code>):</strong> thay <code>draftsBySocket</code> bằng <code>draftsByUser = new Map()</code> khoá theo <code>userId</code>, lưu <code>{ text, timer }</code> kèm <em>TTL — Time To Live</em> (thời gian sống tối đa) bằng <code>draftTtlMs</code>:
  <ul>
    <li>Trong <code>socket.on('draft:update', (text) =&gt; ...)</code>: nếu đã có mục cũ cho <code>userId</code> thì gọi <code>clearTimeout(old.timer)</code> để đặt lại hạn TTL, sau đó tạo <code>setTimeout(() =&gt; draftsByUser.delete(userId), draftTtlMs)</code>, <strong>bắt buộc gọi <code>timer.unref()</code></strong>, rồi lưu <code>{ text, timer }</code>.</li>
    <li>Trong hàm <code>close()</code>: duyệt <code>draftsByUser.values()</code> gọi <code>clearTimeout(entry.timer)</code> rồi xoá Map. <strong>Không được bỏ qua <code>unref()</code> và <code>clearTimeout</code> trong <code>close()</code></strong> — nếu quên, timer TTL 60 giây sẽ giữ vòng lặp sự kiện mở làm tiến trình test treo tới 60 giây thay vì thoát sạch trong 10 giây.</li>
    <li>Trong <code>connection</code> (sau khối presence, trước khi phát <code>'ready'</code>): nếu có bản nháp của <code>userId</code> thì gửi <code>socket.emit('draft:restore', savedDraft.text)</code>.</li>
  </ul>
</li>
<li><strong>Pattern 3 — Nửa server + Bảo mật (<code>gateway.mjs</code>):</strong> trong <code>socket.on('resume', ({ room, lastEventId = 0 }, ack) =&gt; ...)</code>, bắt buộc kiểm tra <code>if (!db.canAccessRoom(userId, room)) return ack?.({ error: 'forbidden' });</code> <em>trước</em> khi join phòng hay trả về tin nhắn đã lỡ (<em>backfill</em> — bù tin thiếu). Đồng thời kiểm <code>if (!db.canAccessRoom(userId, room)) return;</code> ở cả <code>lab:join</code> và <code>msg:send</code>.</li>
<li><strong>Pattern 3 — Nửa client (<code>client-helper.mjs</code>):</strong> tự viết phần theo dõi con trỏ và tự động phát lại ngay trong <code>taoClient(url, { ..., resumeRoom, onBackfill })</code>:
  <ul>
    <li>Giữ biến cục bộ <code>let lastEventId = 0</code> và <code>let hasConnectedOnce = false</code> bên trong <code>taoClient</code>.</li>
    <li>Lắng nghe <code>socket.on('msg:new', (msg) =&gt; ...)</code> và cập nhật <code>lastEventId</code> mỗi khi <code>msg?.id &gt; lastEventId</code>.</li>
    <li>Lắng nghe <code>socket.on('connect', () =&gt; ...)</code>: lần đầu kết nối thì đánh dấu <code>hasConnectedOnce = true</code> rồi dừng; từ lần kết nối thứ 2 trở đi (reconnect), nếu có <code>resumeRoom</code> thì tự gọi <code>socket.emit('resume', { room: resumeRoom, lastEventId }, (res) =&gt; ...)</code>, cập nhật <code>lastEventId</code> qua mọi tin trong <code>res?.missed</code> rồi gọi <code>onBackfill?.(missed, res)</code>. (Nhờ Nhiệm vụ 3 đã đăng ký <code>socket.on('resume')</code> đồng bộ ở server, gói <code>resume</code> phát ngay trong <code>connect</code> sẽ không bị rơi!)</li>
  </ul>
</li>
<li>Chạy kiểm tra Nhiệm vụ 5:</li>
</ol>
<pre><code class="language-javascript">// Chữ ký cần hoàn thiện trong client-helper.mjs (Nhiệm vụ 5):
export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  // 1) opts.auth dạng hàm gọi getToken()
  // 2) theo dõi lastEventId qua 'msg:new'
  // 3) khi connect lại (lần 2+), tự emit 'resume' cho resumeRoom, cập nhật lastEventId và gọi onBackfill(missed, res)
}</code></pre>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs 5</code></pre>
<p>Output mong đợi:</p>
<div class="out">=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===
Reconnect: c.id luc event 'reconnect'=undefined · sidChanged=true
Refresh token: cac token server nhan=["tok-an-v1","tok-an-v2"]
Pattern 1 (durable rooms): lan 1=["user:101","lab:302"] · lan 2=["user:101","lab:302"]
Pattern 2 (draft theo userId): khoi phuc="May hien song kenh 2 bi nhieu"
Pattern 3 (client auto-resume tu #3): bu 3 tin · tong nhan=[2,3,4,5,6] (mat 0)
Bao mat (Cuong resume lab:staff): phan hoi={"error":"forbidden"}
KQ Task 5: PASS</div>
<p><strong>Đạt khi:</strong> Xác nhận được <code>c.id=undefined</code> ở sự kiện <code>reconnect</code> (tầng Manager) và đổi mới ở <code>connect</code> (<code>sidChanged=true</code>), server nhận đủ <code>["tok-an-v1","tok-an-v2"]</code>, bản nháp quay về nguyên vẹn, <code>client-helper.mjs</code> tự phát <code>resume</code> từ <code>#3</code> và bù đủ 3 tin đã lỡ qua <code>onBackfill</code> (mất 0), Cường bị chặn với <code>{"error":"forbidden"}</code>, và dòng cuối in <code>KQ Task 5: PASS</code>.</p>

<h4>Nhiệm vụ 6 — Nghiệm thu toàn bộ LabFlow Live Desk</h4>
<p><strong>Vì sao làm bước này:</strong> Vá lỗi này rất dễ làm vỡ phần khác (chẳng hạn đưa handler lên trên <code>await</code> nhưng lỡ đặt nhầm thứ tự presence). Chạy nối tiếp cả bốn bộ kiểm thử chứng minh mọi cam kết vòng đời chạy khớp với nhau và không rò rỉ tài nguyên.</p>
<p><strong>Việc phải làm:</strong> Chạy lệnh nghiệm thu tổng hợp từ thư mục gốc:</p>
<pre><code class="language-bash">node chay/io-lab-1/khoi-dau/kiem-thu.mjs all</code></pre>
<p>Output mong đợi:</p>
<div class="out">=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===
1) auth: { token }        -&gt; connect · server userId=101 · OK
2) Authorization Bearer   -&gt; connect · server userId=101 · OK
3) Cookie token=...       -&gt; connect · server userId=101 · OK
4) Token sai              -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
5) Thieu token            -&gt; connect_error "missing token" · active=false · logout=true · netErr=false · OK
6) Token hong (try/catch) -&gt; connect_error "unauthorized" · active=false · logout=true · netErr=false · OK
7) Cong chet (loi mang)   -&gt; connect_error "xhr poll error" · active=true · logout=false · netErr=true · OK
KQ Task 2: PASS (7/7)
=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===
client: truoc connect c.id=undefined · luc connect c.id=co gia tri
server: connection transport=polling · onlySelfRoom=true · userId=101
server: upgrade -&gt; websocket
server: nhan tin som ngay luc connect=CO
client: nhan 'ready' voi rooms=["user:101","lab:302"]
KQ Task 3: PASS
=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===
1) Server kick     -&gt; server="server namespace disconnect" · client="io server disconnect" · active=false
2) Client logout   -&gt; server="client namespace disconnect" · client="io client disconnect" · active=false
3) Cat TCP (proxy) -&gt; server="transport close" · client="transport close" · active=true
4) Mang dong bang  -&gt; server="ping timeout" · client="ping timeout" · active=true
Presence sau doi mang (debounce 2s): Binh thay=["online"] · huy hen gio=true
Presence sau dang xuat chu dong:     Binh thay=["online","offline"]
KQ Task 4: PASS
=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===
Reconnect: c.id luc event 'reconnect'=undefined · sidChanged=true
Refresh token: cac token server nhan=["tok-an-v1","tok-an-v2"]
Pattern 1 (durable rooms): lan 1=["user:101","lab:302"] · lan 2=["user:101","lab:302"]
Pattern 2 (draft theo userId): khoi phuc="May hien song kenh 2 bi nhieu"
Pattern 3 (client auto-resume tu #3): bu 3 tin · tong nhan=[2,3,4,5,6] (mat 0)
Bao mat (Cuong resume lab:staff): phan hoi={"error":"forbidden"}
KQ Task 5: PASS
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Đạt khi:</strong> Cả bốn nhiệm vụ chạy liền mạch đạt <code>4/4 nhiem vu PASS</code> và terminal tự trả về dấu nhắc lệnh gọn gàng trong vòng 10 giây.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ul>
<li><strong>Triệu chứng:</strong> Client không nhận được bất kỳ phản hồi nào sau khi gọi <code>io()</code> cho tới khi hết <code>connectTimeout</code> phía server (mặc định 45 giây), lúc đó server đóng kết nối khiến client bắn <code>disconnect reason="transport close" · active=true</code> rồi bắt đầu thử lại — hoàn toàn không có <code>connect_error</code>.<br><strong>Nguyên nhân:</strong> Một nhánh trong middleware <code>io.use()</code> trả về sớm mà quên gọi <code>next()</code> hoặc <code>next(err)</code>.<br><strong>Đo thực tế</strong> (rút ngắn <code>connectTimeout: 2000</code> ms trong <code>chay/io-lab-1/giai/demo-quen-next.mjs</code> để thấy kết quả sau 2 giây thay vì chờ 45 giây):
<div class="out">[+  18ms] server: io.use() chay nhung QUEN goi next()
[+2019ms] client: disconnect reason="transport close" · active=true
[+2197ms] client: reconnect_attempt #1
[+2201ms] server: io.use() chay nhung QUEN goi next()
Tong connect_error=0 (client khong nhan phan hoi cho toi khi het connectTimeout)</div>
<strong>Cách sửa:</strong> Rà mọi nhánh <code>if</code> và bọc toàn bộ thân middleware trong <code>try/catch</code> sao cho đường nào cũng kết thúc bằng <code>next()</code> hoặc <code>next(new Error(...))</code>.</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 3 báo <code>nhan tin som ngay luc connect=KHONG</code> dù trong <code>gateway.mjs</code> đã viết <code>socket.on('msg:send', ...)</code>.<br><strong>Nguyên nhân:</strong> Lệnh <code>await db.getRoomsForUser(userId)</code> vẫn đứng <em>trước</em> <code>socket.on('msg:send', ...)</code>. Cũng giống <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-4-eventemitter">EventEmitter của Node.js</a>, Socket.IO bỏ qua im lặng mọi event tới trước khi có listener đăng ký.<br><strong>Cách sửa:</strong> Đưa toàn bộ <code>socket.on(...)</code> lên đầu handler <code>connection</code> (đồng bộ), rồi mới chạy truy vấn DB bất đồng bộ bên dưới.</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 5 in <code>cac token server nhan=["tok-an-v1","tok-an-v1"]</code>, không thấy <code>tok-an-v2</code> sau khi reconnect.<br><strong>Nguyên nhân:</strong> Truyền object tĩnh <code>auth: { token: getToken() }</code> chỉ gọi <code>getToken()</code> đúng một lần lúc khởi tạo socket.<br><strong>Cách sửa:</strong> Viết thành dạng hàm <code>auth: (cb) =&gt; cb({ token: getToken() })</code> để Socket.IO gọi lại mỗi lần nối lại.</li>
<li><strong>Triệu chứng:</strong> Sau cú đổi mạng, Bình thấy <code>["online","online"]</code> thay vì <code>["online"]</code>.<br><strong>Nguyên nhân:</strong> Khi người dùng quay lại kịp trong cửa sổ debounce 2 giây, bạn đã huỷ timer offline nhưng vẫn tiếp tục phát <code>presence:update { online: true }</code>.<br><strong>Cách sửa:</strong> Nhánh huỷ timer thì dừng luôn, không phát lại <code>online: true</code> vì phía người xem chưa từng thấy họ offline.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt JWT trên query string URL hoặc tin mù quáng tên phòng client gửi trong <code>resume</code>.</strong> Gắn token vào <code>io('https://api/?token=...')</code> làm token nằm nguyên trong mọi dòng access log của nginx và các reverse proxy giữa đường (xem <a href="/courses/nginx/learn?lessonSlug=nginx-10-1-log-mac-dinh-bo-sot">Nginx 10.1</a> và <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication 4.5</a>); hãy luôn gửi token qua hàm <code>auth</code> hoặc cookie <code>httpOnly</code>. Nguy hiểm không kém: Pattern 3 chuyển <em>con trỏ đọc</em> sang client chứ không chuyển <em>quyền tin cậy</em> sang đó — kẻ xấu mở DevTools gửi <code>resume</code> với <code>{ room: 'lab:staff', lastEventId: 0 }</code> là đọc sạch tin nội bộ nếu server quên kiểm lại <code>db.canAccessRoom()</code> ở cả <code>resume</code>, <code>lab:join</code> và <code>msg:send</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên rằng <code>Map</code> trong RAM sẽ gãy khi mở rộng lên 2 worker.</strong> Ở lab một tiến trình này, <code>draftsByUser</code> và <code>offlineTimers</code> đặt trong bộ nhớ RAM. Nhưng ngay khi bạn chạy 2 tiến trình Node sau nginx, lần reconnect có thể rơi sang worker kia nên không tìm thấy bản nháp và không huỷ được timer offline. Tới <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chương 5</a> và <a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Redis 5.5</a>, bạn sẽ đưa các trạng thái dùng chung này sang Redis kèm TTL.</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ cho cả bốn phần cần sửa</summary><p>Hãy chia vòng đời kết nối thành bốn chốt gác nối tiếp: (1) <code>io.use()</code> là bác bảo vệ ở cổng — lục đủ ba túi giấy tờ (cookie, header, <code>auth</code>) trong khối <code>try/catch</code>; (2) vào <code>connection</code> thì cắm đủ mọi micro (<code>socket.on</code>) <em>trước</em> khi đi lấy hồ sơ trong tủ (<code>await db...</code>); (3) khi có người cúp máy, xem <em>lý do</em> (<code>reason</code>) rồi mới quyết định báo cả phòng ngay hay đợi 2 giây; (4) khi họ gọi lại, mặc định họ đã đổi số máy nhánh (<code>socket.id</code> mới), nên tra bản nháp theo <code>userId</code>, để client tự gửi con trỏ <code>lastEventId</code> khi nối lại và kiểm lại thẻ quyền trước khi đọc lại biên bản họ đã lỡ.</p></details>
<details><summary>Gợi ý 2 — Thứ tự từng dòng trong <code>io.on('connection')</code></summary><p>Viết đúng thứ tự tám bước sau để Nhiệm vụ 3, 4 và 5 không đá nhau: (1) log transport và rooms ban đầu, gắn <code>socket.conn.on('upgrade')</code>; (2) <code>socket.join('user:' + userId)</code>; (3) đăng ký đồng bộ <code>lab:join</code>, <code>msg:send</code>, <code>draft:update</code>, <code>resume</code> và <code>disconnect</code>; (4) <code>await db.getRoomsForUser(userId)</code> rồi thoát sớm nếu <code>!socket.connected</code>; (5) <code>await socket.join(durableRooms)</code>; (6) <strong>sau khi join phòng bền</strong>, huỷ timer offline nếu có, ngược lại thì báo <code>online: true</code>; (7) gửi <code>draft:restore</code> nếu <code>draftsByUser.has(userId)</code>; (8) phát <code>socket.emit('ready', ...)</code>.</p></details>
<details><summary>Gợi ý 3 — Đoạn mã then chốt cho Nhiệm vụ 2, 4 và 5</summary>
<p><strong>Nhiệm vụ 2 — <code>extractToken()</code> 3 nguồn và rẽ nhánh <code>connect_error</code> phía client:</strong></p>
<pre><code class="language-javascript">// gateway.mjs
export function extractToken({ cookies = {}, headers = {}, auth = {} }) {
  if (cookies.token) return cookies.token;
  const authz = headers.authorization;
  if (typeof authz === 'string' &amp;&amp; authz.startsWith('Bearer ')) {
    return authz.slice('Bearer '.length).trim() || null;
  }
  return auth?.token ?? null;
}

// client-helper.mjs
const AUTH_ERRORS = new Set(['unauthorized', 'missing token']);
socket.on('connect_error', (err) =&gt; {
  if (AUTH_ERRORS.has(err.message)) onLogout?.(err.message);
  else onNetworkError?.(err.message);
});</code></pre>
<p><strong>Nhiệm vụ 4 — Chỉ debounce các reason bất ngờ trong <code>disconnect</code>:</strong></p>
<pre><code class="language-javascript">const UNEXPECTED_REASONS = new Set(['transport close', 'ping timeout', 'transport error']);
socket.on('disconnect', (reason) =&gt; {
  onLog('server:disconnect', { userId, name, reason });
  const prev = offlineTimers.get(userId);
  if (prev) clearTimeout(prev);
  if (UNEXPECTED_REASONS.has(reason)) {
    const timer = setTimeout(() =&gt; {
      offlineTimers.delete(userId);
      onlineUserIds.delete(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: false });
    }, debounceMs);
    timer.unref();
    offlineTimers.set(userId, timer);
  } else {
    offlineTimers.delete(userId);
    onlineUserIds.delete(userId);
    io.to('lab:302').emit('presence:update', { userId, name, online: false });
  }
});</code></pre>
<p><strong>Nhiệm vụ 5 — Đặt lại timer TTL bản nháp + nửa client tự phát <code>resume</code>:</strong></p>
<pre><code class="language-javascript">// gateway.mjs (Pattern 2 + chặn quyền Pattern 3)
socket.on('draft:update', (text) =&gt; {
  const old = draftsByUser.get(userId);
  if (old?.timer) clearTimeout(old.timer);
  const timer = setTimeout(() =&gt; draftsByUser.delete(userId), draftTtlMs);
  timer.unref();
  draftsByUser.set(userId, { text, timer });
});

socket.on('resume', ({ room, lastEventId = 0 }, ack) =&gt; {
  if (!db.canAccessRoom(userId, room)) return ack?.({ error: 'forbidden' });
  socket.join(room);
  ack?.({ missed: db.getMessagesSince(room, lastEventId) });
});

// client-helper.mjs (tự động resume khi nối lại)
let lastEventId = 0;
let hasConnectedOnce = false;
socket.on('msg:new', (msg) =&gt; {
  if (typeof msg?.id === 'number' &amp;&amp; msg.id &gt; lastEventId) lastEventId = msg.id;
});
socket.on('connect', () =&gt; {
  if (!hasConnectedOnce) { hasConnectedOnce = true; return; }
  if (!resumeRoom) return;
  socket.emit('resume', { room: resumeRoom, lastEventId }, (res) =&gt; {
    const missed = Array.isArray(res?.missed) ? res.missed : [];
    for (const m of missed) if (typeof m?.id === 'number' &amp;&amp; m.id &gt; lastEventId) lastEventId = m.id;
    onBackfill?.(missed, res);
  });
});</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Tái hiện và chẩn đoán đúng cả 4 lỗi</td><td>1</td><td>Chạy <code>kiem-thu.mjs 1</code> trên khung khởi đầu gốc (ra đủ 4 dòng lỗi) và điền xong bảng chẩn đoán 4 dòng (<code>triệu chứng → tệp:dòng → bài 1.x</code>) khớp đáp án tự đối chiếu.</td></tr>
<tr><td>Nhiệm vụ 2 — <code>extractToken()</code> 3 nguồn, <code>try/catch</code> trong <code>io.use()</code> và tách lỗi <code>connect_error</code></td><td>2</td><td><code>kiem-thu.mjs 2</code> đạt <code>PASS (7/7)</code>: cookie, Bearer header, <code>auth</code> đều vào được; token hỏng trả <code>unauthorized</code> không sập server; cổng chết không gọi <code>onLogout</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — Đăng ký handler đồng bộ trước <code>await</code>, xác nhận upgrade và sự kiện <code>ready</code></td><td>2</td><td><code>kiem-thu.mjs 3</code> đạt <code>PASS</code>: <code>transport=polling</code> lúc connect, nâng cấp lên <code>websocket</code>, nhận đủ tin sớm và <code>ready</code> chứa phòng bền.</td></tr>
<tr><td>Nhiệm vụ 4 — Bốn <code>reason</code> của <code>disconnect</code> và debounce presence 2 giây</td><td>2</td><td><code>kiem-thu.mjs 4</code> đạt <code>PASS</code>: khớp cả 4 cặp reason + cờ <code>active</code>; cắt TCP không làm Bình thấy offline; đăng xuất chủ động báo offline ngay.</td></tr>
<tr><td>Nhiệm vụ 5 — Reconnect + 3 pattern trạng thái (server + client auto-<code>resume</code>) + làm mới token bằng hàm + chặn giả mạo <code>resume</code></td><td>2.5</td><td><code>kiem-thu.mjs 5</code> đạt <code>PASS</code>: <code>c.id=undefined</code> lúc <code>reconnect</code>, <code>sidChanged=true</code>, server nhận <code>tok-an-v2</code>, khôi phục bản nháp, <code>client-helper.mjs</code> tự phát <code>resume</code> bù đủ 3 tin qua <code>onBackfill</code>, Cường bị chặn bằng <code>forbidden</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Nghiệm thu toàn bộ và dọn sạch timer khi đóng</td><td>0.5</td><td><code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code> và thoát sạch với mã <code>0</code> trong 10 giây (không rò rỉ timer hay socket).</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: &ge; 8/10, và tuyệt đối không để lọt lỗ hổng đọc trộm phòng ở <code>resume</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Mã lời giải đầy đủ cho <code>chay/io-lab-1/giai/gateway.mjs</code>:</p>
<pre><code class="language-javascript">// LỜI GIẢI THAM KHẢO — LabFlow Live Desk Gateway (hoàn chỉnh cả 4 nhiệm vụ)
import http from 'node:http';
import { Server } from 'socket.io';

const UNEXPECTED_REASONS = new Set(['transport close', 'ping timeout', 'transport error']);

export function parseCookieHeader(header = '') {
  if (!header) return {};
  return Object.fromEntries(
    header
      .split(';')
      .map((part) =&gt; part.trim())
      .filter(Boolean)
      .map((part) =&gt; {
        const idx = part.indexOf('=');
        return idx &lt; 0 ? [part, ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
  );
}

// Task 2: một hàm extractToken() dùng chung đọc 3 nguồn theo đúng thứ tự ưu tiên
export function extractToken({ cookies = {}, headers = {}, auth = {} }) {
  if (cookies.token) return cookies.token;
  const authz = headers.authorization;
  if (typeof authz === 'string' &amp;&amp; authz.startsWith('Bearer ')) {
    return authz.slice('Bearer '.length).trim() || null;
  }
  return auth?.token ?? null;
}

export async function taoGateway({
  port,
  db,
  debounceMs = 2000,
  draftTtlMs = 60000,
  pingInterval = 25000,
  pingTimeout = 20000,
  onLog = () =&gt; {},
}) {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { pingInterval, pingTimeout });

  const onlineUserIds = new Set();
  const offlineTimers = new Map(); // Task 4: hẹn giờ debounce presence theo userId
  const draftsByUser = new Map();  // Task 5 (Pattern 2): bản nháp khoá theo userId + TTL

  // Task 2: middleware chạy TRƯỚC connection, luôn bọc try/catch và kết thúc bằng next()
  io.use((socket, next) =&gt; {
    try {
      const token = extractToken({
        cookies: parseCookieHeader(socket.request.headers.cookie),
        headers: socket.request.headers,
        auth: socket.handshake.auth,
      });
      if (!token) return next(new Error('missing token'));

      const user = db.verifyToken(token);
      if (!user) return next(new Error('unauthorized'));

      socket.data.userId = user.userId;
      socket.data.user = user;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  // Task 3, 4, 5: đăng ký handler đồng bộ TRƯỚC mọi await, khôi phục 3 pattern, debounce presence
  io.on('connection', async (socket) =&gt; {
    const { userId, name } = socket.data.user;
    const initRooms = [...socket.rooms];
    onLog('server:connection', {
      userId,
      name,
      transport: socket.conn.transport.name,
      onlySelfRoom: initRooms.length === 1 &amp;&amp; initRooms[0] === socket.id,
      token: socket.handshake.auth?.token ?? '(header/cookie)',
    });

    socket.conn.on('upgrade', (t) =&gt; {
      onLog('server:upgrade', { userId, name, transport: t.name });
    });

    // Bước 1 (đồng bộ): join phòng cá nhân ngay lập tức
    socket.join(&#96;user:&#36;{userId}&#96;);

    // Bước 3 (đồng bộ TRƯỚC mọi await): đăng ký mọi handler để không rơi event tới sớm
    socket.on('lab:join', (room) =&gt; {
      if (!db.canAccessRoom(userId, room)) return;
      socket.join(room);
    });

    socket.on('msg:send', ({ room, text }) =&gt; {
      if (!db.canAccessRoom(userId, room)) return;
      const msg = db.addMessage(room, name, text);
      onLog('server:msg', { id: msg.id, room, from: name, text });
      io.to(room).emit('msg:new', msg);
    });

    // Pattern 2: lưu bản nháp theo userId kèm TTL dọn dẹp
    socket.on('draft:update', (text) =&gt; {
      const old = draftsByUser.get(userId);
      if (old?.timer) clearTimeout(old.timer);
      const timer = setTimeout(() =&gt; draftsByUser.delete(userId), draftTtlMs);
      timer.unref();
      draftsByUser.set(userId, { text, timer });
    });

    // Pattern 3: kiểm tra lại quyền phòng TRƯỚC khi join và trả về tin nhắn đã bỏ lỡ
    socket.on('resume', ({ room, lastEventId = 0 }, ack) =&gt; {
      if (!db.canAccessRoom(userId, room)) {
        return ack?.({ error: 'forbidden' });
      }
      socket.join(room);
      const missed = db.getMessagesSince(room, lastEventId);
      ack?.({ missed });
    });

    // Bước 4 (đồng bộ): gắn handler disconnect kèm debounce presence 2 s cho reason bất ngờ
    socket.on('disconnect', (reason) =&gt; {
      onLog('server:disconnect', { userId, name, reason });
      if (UNEXPECTED_REASONS.has(reason)) {
        const prev = offlineTimers.get(userId);
        if (prev) clearTimeout(prev);
        const timer = setTimeout(() =&gt; {
          offlineTimers.delete(userId);
          onlineUserIds.delete(userId);
          io.to('lab:302').emit('presence:update', { userId, name, online: false });
        }, debounceMs);
        timer.unref();
        offlineTimers.set(userId, timer);
      } else {
        const prev = offlineTimers.get(userId);
        if (prev) {
          clearTimeout(prev);
          offlineTimers.delete(userId);
        }
        onlineUserIds.delete(userId);
        io.to('lab:302').emit('presence:update', { userId, name, online: false });
      }
    });

    // Pattern 1 (async): suy lại các phòng bền từ cơ sở dữ liệu
    const durableRooms = await db.getRoomsForUser(userId);
    if (!socket.connected) return;
    if (durableRooms.length) await socket.join(durableRooms);

    // Bước 2: cập nhật presence — nếu quay lại kịp trong cửa sổ debounce thì huỷ timer, KHÔNG báo lại
    if (offlineTimers.has(userId)) {
      clearTimeout(offlineTimers.get(userId));
      offlineTimers.delete(userId);
      onLog('server:debounce-cancelled', { userId, name });
    } else if (!onlineUserIds.has(userId)) {
      onlineUserIds.add(userId);
      io.to('lab:302').emit('presence:update', { userId, name, online: true });
    }

    // Pattern 2: khôi phục bản nháp chưa gửi (nếu có)
    const savedDraft = draftsByUser.get(userId);
    if (savedDraft) {
      socket.emit('draft:restore', savedDraft.text);
    }

    // Báo hiệu cho client biết server đã hoàn tất join phòng và khôi phục trạng thái
    socket.emit('ready', { rooms: [...socket.rooms].filter((r) =&gt; r !== socket.id) });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.on('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    io,
    httpServer,
    async close() {
      for (const timer of offlineTimers.values()) clearTimeout(timer);
      offlineTimers.clear();
      for (const entry of draftsByUser.values()) clearTimeout(entry.timer);
      draftsByUser.clear();
      await new Promise((r) =&gt; io.close(r));
    },
  };
}</code></pre>
<p>Mã lời giải đầy đủ cho <code>chay/io-lab-1/giai/client-helper.mjs</code>:</p>
<pre><code class="language-javascript">// LỜI GIẢI THAM KHẢO — Hàm tạo client kết nối tới LabFlow Live Desk
import { io as createSocket } from 'socket.io-client';

const AUTH_ERRORS = new Set(['unauthorized', 'missing token']);

export function taoClient(
  url,
  { getToken, extraHeaders, onLogout, onNetworkError, reconnection = true, resumeRoom, onBackfill } = {},
) {
  const opts = {
    reconnection,
    reconnectionDelay: 250,
    reconnectionDelayMax: 400,
    randomizationFactor: 0,
    extraHeaders,
  };

  // Task 5: truyền auth dạng hàm để mỗi lần reconnect lấy token mới nhất
  if (getToken) {
    opts.auth = (cb) =&gt; cb({ token: getToken() });
  }

  const socket = createSocket(url, opts);

  // Task 2: chỉ đăng xuất khi là lỗi xác thực; lỗi mạng thì giữ phiên và để Socket.IO tự thử lại
  socket.on('connect_error', (err) =&gt; {
    if (AUTH_ERRORS.has(err.message)) {
      onLogout?.(err.message);
    } else {
      onNetworkError?.(err.message);
    }
  });

  // Task 5 (nửa client của Pattern 3): giữ lastEventId và tự động gửi 'resume' mỗi khi nối lại
  let lastEventId = 0;
  let hasConnectedOnce = false;

  socket.on('msg:new', (msg) =&gt; {
    if (typeof msg?.id === 'number' &amp;&amp; msg.id &gt; lastEventId) {
      lastEventId = msg.id;
    }
  });

  socket.on('connect', () =&gt; {
    if (!hasConnectedOnce) {
      hasConnectedOnce = true;
      return;
    }
    if (!resumeRoom) return;
    socket.emit('resume', { room: resumeRoom, lastEventId }, (res) =&gt; {
      const missed = Array.isArray(res?.missed) ? res.missed : [];
      for (const m of missed) {
        if (typeof m?.id === 'number' &amp;&amp; m.id &gt; lastEventId) {
          lastEventId = m.id;
        }
      }
      onBackfill?.(missed, res);
    });
  });

  return socket;
}</code></pre>
<p>Output thật từ lệnh <code>node chay/io-lab-1/giai/kiem-thu.mjs all</code>:</p>
<div class="out">=== TASK 2: XAC THUC io.use() 3 NGUON &amp; PHAN BIET connect_error ===
…
KQ Task 2: PASS (7/7)
=== TASK 3: VONG DOI connection &amp; DIET RACE CONDITION await ===
…
KQ Task 3: PASS
=== TASK 4: BON REASON disconnect &amp; DEBOUNCE PRESENCE 2 GIAY ===
…
KQ Task 4: PASS
=== TASK 5: RECONNECT, 3 PATTERN STATE, REFRESH TOKEN &amp; CHAN GIA MAO ===
…
KQ Task 5: PASS
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Vì sao từng quyết định là đúng:</strong> Đăng ký mọi <code>socket.on(...)</code> trước <code>await db.getRoomsForUser()</code> khép hoàn toàn khe hở đua mạng gây rơi tin sớm — kể cả gói <code>resume</code> do client gửi ngay khi nối lại. Dòng chặn <code>if (!socket.connected) return;</code> kết hợp đặt khối presence <em>sau</em> <code>await socket.join(durableRooms)</code> tránh phát presence ma nếu client vừa đứt ngay trong 40 ms truy vấn DB. Gọi <code>timer.unref()</code> và dọn sạch <code>offlineTimers</code> lẫn <code>draftsByUser</code> trong <code>close()</code> giữ bộ nhớ sạch và không làm treo tiến trình test. Cuối cùng, kiểm <code>db.canAccessRoom()</code> trong cả <code>resume</code>, <code>lab:join</code> và <code>msg:send</code> đảm bảo client có sửa mã ở trình duyệt cũng không đọc trộm được phòng người khác.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Chịu được mở nhiều tab (cầu nối sang Chương 4):</strong> Cho An mở <em>hai</em> kết nối cùng lúc bằng <code>tok-an-v1</code> tới cổng <code>19168</code> (như mở hai tab trình duyệt), cho Bình lắng nghe <code>presence:update</code>, rồi đóng riêng Tab 1 bằng <code>disconnect()</code> (đợi 300 ms) và sau đó mới đóng Tab 2 (đợi 300 ms). Với <code>onlineUserIds</code> dạng <code>Set</code> hiện tại, An sẽ bị báo offline dù Tab 2 vẫn đang mở! Hãy nâng cấp lên bộ đếm tham chiếu <code>Map&lt;userId, number&gt;</code>.<br><strong>Đạt khi:</strong> Chạy script của bạn (ví dụ <code>node test-multitab.mjs</code>) in ra <code>Sau dong Tab 1: Binh thay=["online"] · tabConLai=1</code> sau khi đóng Tab 1, và <code>Sau dong Tab 2: Binh thay=["online","offline"] · tabConLai=0</code> sau khi đóng nốt Tab 2.</li>
<li><strong>Đo cơn bão reconnect khi thiếu jitter:</strong> Bật 20 client cùng nối vào cổng chết <code>19169</code> trong hai lượt — backoff có <em>jitter</em> (độ lệch ngẫu nhiên) mặc định (<code>reconnectionDelay: 1000, reconnectionDelayMax: 5000, randomizationFactor: 0.5</code>) so với tắt jitter (<code>randomizationFactor: 0</code>) — ghi lại mốc mili giây của sự kiện <code>reconnect_attempt</code> #1 và #2 của từng client rồi in <code>min..max</code> và độ trải (<code>max - min</code>).<br><strong>Đạt khi:</strong> Script in hai dòng tổng hợp chứng minh độ trải khác biệt, ví dụ <code>jitter=0   -&gt; attempt #1 spread ~0-30ms (tap trung quanh 1000ms)</code> so với <code>jitter=0.5 -&gt; attempt #1 spread ~700-1000ms (rai tu ~500ms den ~1500ms)</code>.</li>
<li><strong>Mô phỏng deploy đóng êm (<code>io.close()</code>):</strong> Cho An kết nối vào cổng <code>19170</code> bằng chính hàm <code>taoClient(..., { resumeRoom: 'lab:302', onBackfill })</code> có tự động resume bạn vừa viết ở Nhiệm vụ 5, nhận tin nhắn <code>#2</code>, gọi <code>await gw1.close()</code> và in <code>reason</code> ở hai phía, thêm tin <code>#3</code> và <code>#4</code> vào cùng đối tượng <code>db</code>, rồi khởi động <code>gw2 = await taoGateway({ port: 19170, db })</code> trên đúng cổng đó.<br><strong>Đạt khi:</strong> Script in đủ hai dòng <code>Deploy close -&gt; server="server shutting down" · client="transport close" · active=true</code> và <code>Sau bat lai gw2 -&gt; backfilled=[3,4] · tong nhan=[2,3,4] (mat 0)</code> mà không cần gọi reconnect thủ công.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT hoặc làm backend Node.js/TypeScript (tại FPT Software hay khi tự vận hành VPS như cuongthai.com), nhóm lỗi vòng đời kết nối chiếm tỷ lệ rất lớn trong các ticket về tính năng realtime: "nhắn tin đầu tiên bị mất", "đi thang máy là bị văng đăng nhập", hay "đèn online chớp liên tục". Làm trọn bài lab này giúp bạn chẩn đoán theo đúng từng tầng giao thức thay vì chắp vá bằng <code>setTimeout</code>.</p>
<ul>
<li><strong>Câu phỏng vấn 1:</strong> <em>"Trong Socket.IO, khi client reconnect thì thứ gì sống sót và thứ gì bị xoá sạch?"</em><br><strong>Trả lời mẫu:</strong> Chỉ dữ kiện tầng HTTP ở bước handshake sống sót (cookie và <code>handshake.auth</code> — nên viết dạng callback để lấy token mới sau khi refresh). Toàn bộ trạng thái tầng Socket.IO đều làm mới: <code>socket.id</code> mới, <code>socket.rooms</code> rỗng (chỉ còn chính id của nó), <code>socket.data</code> rỗng, và tin nhắn phát trong lúc vắng mặt đã bị mất. Vì vậy cần khoá trạng thái phía server theo <code>userId</code>, suy lại phòng bền từ DB khi <code>connection</code>, và để client tự giữ con trỏ <code>lastEventId</code> phát <code>resume</code> kèm kiểm lại quyền ở server để bù tin đã lỡ.</li>
<li><strong>Câu phỏng vấn 2:</strong> <em>"Vì sao không được gọi <code>logout()</code> ở mọi sự kiện <code>connect_error</code>, và không được báo offline ngay ở mọi <code>disconnect</code>?"</em><br><strong>Trả lời mẫu:</strong> <code>connect_error</code> nổ ra cho cả lỗi xác thực từ middleware (<code>next(new Error('unauthorized'))</code>, <code>active=false</code>) lẫn lỗi mạng tạm thời (<code>xhr poll error</code>, <code>active=true</code>); gọi logout bừa sẽ đá người dùng mỗi khi chớp Wi-Fi. Tương tự, <code>disconnect</code> gồm ngắt chủ động (báo offline ngay) và rớt bất ngờ như <code>transport close</code> hay <code>ping timeout</code> (cần debounce khoảng 2 giây và huỷ hẹn giờ nếu client nối lại kịp).</li>
<li><strong>Câu phỏng vấn 3:</strong> <em>"Handler <code>io.on('connection', async socket =&gt; ...)</code> có một dòng <code>await</code> truy vấn DB trước khi gọi <code>socket.on('join', ...)</code>. Lỗi gì có thể xảy ra?"</em><br><strong>Trả lời mẫu:</strong> Lỗi race condition: Socket.IO không đệm (buffer) các event đến trước khi listener được đăng ký. Nếu client gửi <code>join</code> ngay khi nhận <code>connect</code> trong lúc server đang chờ DB, event đó rơi mất im lặng không báo lỗi. Cách sửa là đăng ký mọi <code>socket.on</code> đồng bộ trước, rồi mới chạy truy vấn DB và phát sự kiện <code>ready</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Handshake (bắt tay kết nối)</span><span class="v">Trao đổi HTTP ban đầu để engine.io mở phiên, gửi cookie/header/auth và chạy <code>io.use()</code> trước <code>connection</code>.</span></div>
<div class="kv"><span class="k">Race condition (điều kiện đua)</span><span class="v">Lỗi tranh chấp thứ tự khi client gửi event trước lúc server chạy xong <code>await</code> để đăng ký <code>socket.on()</code>, làm rơi event im lặng.</span></div>
<div class="kv"><span class="k">Disconnect reason (lý do ngắt)</span><span class="v">Chuỗi mô tả truyền vào handler <code>disconnect</code> giúp phân biệt ngắt chủ động (<code>active=false</code>) với rớt bất ngờ (<code>active=true</code>).</span></div>
<div class="kv"><span class="k">Presence debounce (trì hoãn báo offline)</span><span class="v">Chờ khoảng 2 giây trước khi phát trạng thái offline cho lý do bất ngờ và huỷ hẹn giờ nếu người dùng quay lại kịp.</span></div>
<div class="kv"><span class="k">Exponential backoff &amp; jitter (lùi dần có độ lệch)</span><span class="v">Tăng dần thời gian chờ nối lại (1 s, 2 s, 4 s, trần 5 s) kèm lệch ngẫu nhiên ±50% để tránh bão reconnect.</span></div>
<div class="kv"><span class="k">Cursor / lastEventId (con trỏ đọc)</span><span class="v">Mã tin nhắn cuối cùng client đã nhận, được gửi lên trong sự kiện <code>resume</code> để server bù các tin đã lỡ.</span></div>
<div class="kv"><span class="k">TTL — Time To Live (thời gian sống tối đa)</span><span class="v">Hạn tự xoá cho trạng thái khoá theo <code>userId</code> (như bản nháp) nhằm tránh rò rỉ bộ nhớ khi người dùng rời hẳn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Xác thực ở <code>io.use()</code> qua một hàm <code>extractToken()</code> dùng chung (cookie → header Bearer → <code>auth</code>) bọc trong <code>try/catch</code>, và rẽ nhánh lỗi auth với lỗi mạng ở <code>connect_error</code> phía client.</li>
<li>Đăng ký toàn bộ <code>socket.on(...)</code> đồng bộ ngay đầu handler <code>connection</code> — không đặt <code>await</code> phía trước — rồi mới join phòng bền, cập nhật presence sau <code>await socket.join(durableRooms)</code> và phát <code>ready</code>.</li>
<li>Xử lý <code>disconnect</code> theo <code>reason</code>: ngắt chủ động thì báo offline ngay, rớt bất ngờ (<code>transport close</code>, <code>ping timeout</code>, <code>transport error</code>) thì debounce 2 giây và huỷ hẹn giờ nếu quay lại kịp.</li>
<li>Coi mỗi lần reconnect là một socket mới tinh (<code>socket.id</code> mới, room rỗng, <code>socket.data</code> rỗng): ghép đủ ba pattern khôi phục (gồm timer TTL có <code>unref()</code> và dọn trong <code>close()</code>), dùng hàm callback cho <code>auth</code> để lấy token mới, để client tự gửi <code>resume</code> khi nối lại và luôn kiểm lại quyền phòng ở server.</li>
<li>Đọc sâu thêm ở khoá liên quan: <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-3-xac-thuc-phan-quyen-socket">Node.js 11.3 — Xác thực một lần, phân quyền mọi lần</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5 — Keep-alive và timeout</a>.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Tài liệu gốc cho io.use(), socket.data, socket.rooms, socket.join() và các chuỗi disconnect reason phía server.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Tài liệu gốc cho auth dạng hàm, connect_error, socket.active, sự kiện reconnect của Manager và tuỳ chọn backoff.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Trang chủ tài liệu</span><span class="lc-sub">Hướng dẫn chi tiết về middleware, vòng đời kết nối và đánh đổi của Connection State Recovery.</span></span>
</a>
</div>
`,
};
