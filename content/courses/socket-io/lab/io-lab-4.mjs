/**
 * socket-io — 🧪 Lab 4 — Presence, Audience Cache, Multi-Tab, Typing & Read Receipts / 🧪 Lab 4 — Presence, Audience Cache, nhiều tab, Typing và Read Receipt
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-4.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-4/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 4 — Presence, Audience Cache, Multi-Tab, Typing & Read Receipts|||🧪 Lab 4 — Presence, Audience Cache, nhiều tab, Typing và Read Receipt",
  slug: "io-lab-4",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay đo cơn bão presence O(N²), chẩn đoán và vá năm nhóm sự cố tầng presence/chat cho LabFlow Live Desk bằng Socket.IO 4.8.3 + Redis: emitPresenceTo theo audience, cache-aside Redis + lọc chặn giữa phiên, đếm tham chiếu nhiều tab + debounce + cụm 2 worker, typing throttle/auto-clear/rate limit và read receipt 3 mức kèm chốt tab ẩn và mốc watermark.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Hands-on Lab · Presence and the O(N²) trap</span>
<h2>Taming presence storms, Redis audience caching, multi-tab sync, typing indicators, and read receipts for LabFlow Live Desk</h2>
<p class="lead">In Sprint 4 of LabFlow Live Desk, your team launches online presence dots, multi-tab status sync, live typing indicators, and Sent/Delivered/Read ticks for student and TA chats. During the first staging deploy rehearsal, a global <code>io.emit</code> triggers an O(N²) reconnect storm, uncached audience queries hammer the database, a blocked user still receives disconnect presence updates, closing one of two browser tabs flickers a student offline, a 60-character message generates 549 typing packets, a rogue script floods 900 typing packets in one burst, and hidden background tabs falsely mark messages as Read. In this lab, you measure the storm yourself and diagnose and fix all five Chapter 4 incidents in Node.js + Socket.IO 4.8.3 + Redis.</p>

<h3>🎬 Scenario</h3>
<p>After stabilizing connection lifecycles in <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a>, transports and sticky sessions in <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a>, and Layer 3 room/namespace routing in <a href="/courses/socket-io/learn?lessonSlug=io-lab-3">Lab 3</a>, your team rolls out Sprint 4 of <strong>LabFlow Live Desk</strong>: presence and chat signals. Before merging to <code>main</code>, QA runs a deploy-restart and multi-client staging test and files five high-priority tickets:</p>
<ul>
<li><strong>Incident 1 (O(N²) global presence storm &amp; stranger leak):</strong> Every connect and disconnect calls <code>io.emit('presence:update', ...)</code>. Every user broadcasts to every other user — including complete strangers and echoing back to themselves. During a deploy reconnect with N clients, packets explode as N(N+1)/2 (O(N²)).</li>
<li><strong>Incident 2 (Uncached audience queries &amp; mid-session block leak):</strong> <code>getAudienceCached()</code> skips Redis and hits the database on every connect, ignores privacy flags (<code>showActiveStatus: false</code>, <code>enabled: false</code>, bidirectional blocks), never invalidates Redis when friendships/threads/blocks change, and freezes <code>socket.data.presenceAudience</code> at connect time — so when Binh blocks An mid-session, Binh still receives An's <code>{ online: false }</code> event!</li>
<li><strong>Incident 3 (Multi-tab presence flicker, missing debounce &amp; 2-worker split-brain):</strong> Storing only a <code>Set&lt;userId&gt;</code> causes opening 2 tabs to emit <code>online: true</code> twice and closing 1 of 2 tabs to mark the user offline immediately. Transient network blips (<code>transport close</code>) flicker offline with no debounce. Across two Socket.IO workers behind a Redis adapter, per-process counting breaks when Tab A is on Worker 1 and Tab B is on Worker 2.</li>
<li><strong>Incident 4 (Keystroke typing flood, stuck indicator &amp; typing DoS):</strong> The sender emits <code>thread:typing</code> (<code>isTyping: true</code>) on every single keystroke — 60 characters in a 10-person thread produce 61 server events and 549 broadcast packets! The receiver has no auto-clear timer, so if a typer's tab dies without sending <code>isTyping: false</code>, the indicator stays stuck forever. And the server has no rate limit: a malicious client firing 100 typing events in one burst amplifies into 900 relayed packets.</li>
<li><strong>Incident 5 (Fake Read on hidden tabs, 50-message scroll storm &amp; broken opt-out):</strong> The client calls <code>chat:mark-read</code> as soon as <code>chat:new-message</code> arrives without checking <code>visibilityState === 'visible'</code>, so senders see a blue "Read" tick while the recipient's tab is hidden. Scrolling through 50 messages fires 50 separate events and 50 DB writes instead of batching or using a single thread watermark. And disabling <code>readReceiptsEnabled</code> still writes and broadcasts <code>chat:read</code>.</li>
</ul>
<div class="note-ct">Every bug in this lab comes straight from real production lessons measured on <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + Redis + PostgreSQL): commit <code>331745e72</code> (10/07/2026, P2-1a) replacing global presence broadcast with <code>emitPresenceTo(audience)</code> to stop O(N²) deploy reconnect storms and commit <code>39eb43755</code> (22/10/2026) removing the last global fallbacks and adding privacy filtering (blocks, <code>showActiveStatus</code>, <code>enabled</code>); the mid-session block leak when <code>socket.data.presenceAudience</code> is frozen at connect time; <code>MessageInput.tsx</code> emitting <code>isTyping: true</code> on every keystroke while <code>messaging.socket.ts</code> had 0 rate-limit checks; <code>messagingStore.ts:1336</code> marking open threads as read without checking <code>document.visibilityState</code>; and <code>prisma/schema.prisma:3392</code> storing one <code>MessageRead(threadId, userId, lastReadAt)</code> watermark per thread instead of one row per message.</div>
<p><strong>Everyday analogies to keep in mind:</strong> Broadcast presence with <code>io.emit</code> is shouting into a campus megaphone every time you step inside a building — with 10,000 students arriving at 7:30 AM, nobody can hear anything; <code>emitPresenceTo(audience)</code> is tapping only the 30 friends and teammates who actually care. A <strong>Redis audience cache</strong> is keeping your close-contacts card in your pocket instead of walking to the registrar's office on every login — and <strong>invalidation on block</strong> is tearing up that card the instant you block someone. <strong>Multi-tab reference counting</strong> is a house with two light switches wired to one hallway indicator: the "someone is home" lamp turns off only when the <em>last</em> switch flips down, and <strong>disconnect debounce</strong> is waiting two seconds when someone steps into an elevator before declaring they left the building. A <strong>typing indicator</strong> needs three separate guards: a <em>throttle</em> on the sender (report "I am typing" once every few seconds, not once per letter), a <em>kitchen timer</em> on the receiver (auto-clear if the sender vanishes), and a <em>bouncer</em> on the server (rate limit 5/sec so a spammer cannot flood the room). Finally, <strong>read receipts</strong> work like registered mail: <strong>SENT</strong> is the post-office receipt, <strong>DELIVERED</strong> is the parcel landing in the recipient's mailbox, and <strong>READ</strong> is the recipient opening the envelope with their eyes on the letter.</p>
<p><strong>Chapter 4 lessons practised:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1 Naive presence &amp; O(N²)</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-2-audience">4.2 Audience &amp; Redis cache</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">4.3 Multi-tab &amp; cluster presence</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-4-typing">4.4 Typing indicator</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-5-read-receipt">4.5 Read receipts</a>. <em>Note:</em> Task 4b runs two workers over a local Redis adapter to practise the multi-instance presence check from Lesson 4.3; you will study Redis adapter internals and failure modes in depth in <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chapter 5 (5.1)</a> and <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2</a>. <strong>Estimated time:</strong> 90–110 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 5 incidents</span><span class="lz-d">Run the diagnostic harness on unmodified starter code, complete the 5-row root-cause table, and answer the 3 diagnostic questions.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure O(N²) live</span><span class="lz-d">Write <code>do-bao-presence.mjs</code> from scratch on port <code>19178</code> to compare <code>io.emit</code>, looped <code>io.to</code>, and single-call <code>io.to([rooms])</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Audience &amp; Redis cache</span><span class="lz-d">Scope presence to <code>friends ∪ threadPeers</code> minus privacy filters, cache in Redis (TTL 300s), invalidate both sides, and block mid-session leaks.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Multi-tab &amp; 2 workers</span><span class="lz-d">Add socket reference counting, <code>lastSeen</code>, <code>transport close</code> debounce, Redis <code>SADD/SREM/SCARD</code>, and observe crash orphans vs <code>fetchSockets()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Typing defenses</span><span class="lz-d">Throttle sender keystrokes + debounce stop, add receiver auto-clear timers for abrupt disconnects, and enforce a 5/s server rate limit.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Read receipts &amp; pass all</span><span class="lz-d">Separate SENT/DELIVERED/READ, guard hidden tabs, compare single/batch/watermark over 50 messages, enforce opt-out, and pass 4/4 checks.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client Guards (Sender &amp; Receiver)</span><span class="lz-v">Typing throttle + stop debounce; receiver auto-clear timeout; read-receipt <code>visibilityState</code> guard + batch/watermark flushing.</span></div>
<div class="lz-layer"><span class="lz-k">Socket.IO Gateway (<code>presence-gateway.mjs</code>)</span><span class="lz-v">Single-call <code>io.to(rooms).emit</code>, multi-tab reference counting, <code>transport close</code> debounce, stateless typing with 5/s per-socket rate limit, and 3-level read-receipt handlers.</span></div>
<div class="lz-layer"><span class="lz-k">Redis Cache &amp; Cluster Layer</span><span class="lz-v"><code>presence:audience:&lt;uid&gt;</code> (TTL 300s, invalidated on friend/thread/block), <code>presence:sockets:&lt;uid&gt;</code> (<code>SADD/SREM/SCARD</code> + TTL 3600s), and <code>@socket.io/redis-adapter</code> for cross-worker <code>fetchSockets()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Data Store (<code>store.mjs</code>)</span><span class="lz-v">Simulated PostgreSQL/Prisma tables (<code>users</code>, <code>friendships</code>, <code>threads</code>, <code>blocks</code>, <code>messages</code>, <code>messageDeliveries</code>, <code>messageSeen</code>, <code>messageReads</code>) with exact query/write counters.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you will be able to:</p>
<ul>
<li>Write a standalone Node.js + <code>socket.io-client</code> benchmark that reproduces the exact N(N+1)/2 O(N²) deploy reconnect storm and proves why single-call <code>io.to(rooms).emit()</code> cuts both packet fan-out and <code>JSON.stringify</code> calls.</li>
<li>Compute a privacy-safe audience (<code>friends ∪ threadPeers</code> minus self, bidirectional blocks, disabled accounts, and users with <code>showActiveStatus: false</code>), cache it in Redis with TTL 300s, invalidate all affected keys on changes, and prevent mid-session block leaks on disconnect.</li>
<li>Implement multi-tab reference counting (<code>Map&lt;userId, Set&lt;socketId&gt;&gt;</code>) combined with <code>lastSeen</code> and <code>transport close</code>/<code>ping timeout</code> debounce, then extend it across two workers with Redis <code>SADD/SREM/SCARD</code> + <code>EXPIRE 3600</code> and explain why <code>fetchSockets()</code> self-heals on <code>kill -9</code> while Redis Sets leave orphan keys until TTL expires.</li>
<li>Protect typing indicators at all three layers — sender throttle + stop debounce, receiver auto-clear timeout, and stateless server 5/s per-socket rate limiting with cleanup on <code>disconnect</code>.</li>
<li>Implement all three read-receipt levels (SENT, DELIVERED, READ), eliminate false hidden-tab reads via <code>visibilityState</code>, quantify the cost difference between per-message, batched, and thread-watermark read tracking over 50 messages, and enforce user opt-out (<code>readReceiptsEnabled</code>).</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p>
<ul>
<li>Task 1 runs <code>kiem-thu.mjs diagnose</code> on unmodified starter code, showing <code>0/4 nhiem vu PASS</code>, and you complete the 5-row diagnostic table and 3 diagnostic questions before writing fixes.</li>
<li>Task 2's self-written <code>chay/io-lab-4/khoi-dau/do-bao-presence.mjs</code> runs on port <code>19178</code> and matches the exact formulas <code>210 / 40</code> (N=20) and <code>820 / 80</code> (N=40) plus <code>JSON.stringify</code> counts <code>20/80/20</code> and <code>40/160/40</code>.</li>
<li>Running <code>node chay/io-lab-4/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>.</li>
<li>All servers and temporary Redis stay strictly within ports <code>19171–19179</code> (inside <code>19150–19199</code>) and shut down cleanly with zero lingering processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ and a local Redis server:</p>
<ul>
<li><strong>macOS:</strong> <code>brew install redis</code> (adds <code>redis-server</code> to PATH).</li>
<li><strong>Ubuntu / Debian Linux:</strong> <code>sudo apt install redis-server</code>.</li>
<li><strong>Windows:</strong> install Redis inside <strong>WSL2 (Ubuntu)</strong> with <code>sudo apt install redis-server</code> and run the lab from your WSL2 terminal, OR set <code>REDIS_URL=redis://127.0.0.1:6379</code> (PowerShell: <code>&#36;env:REDIS_URL="redis://127.0.0.1:6379"</code>) pointing to an already-running Redis instance — neither option requires Docker.</li>
</ul>
<p>No browser is needed. All expected outputs below were measured on the authoring machine (macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, <code>redis-server</code> 8.2.2) — your machine may run slightly faster or slower, while every packet count, query count, and PASS/FAIL assertion is deterministic.</p>


<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-4/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-4 starter kit (3 starter files + 1 shared helper)
mkdir -p lab-io-4 &amp;&amp; cd lab-io-4
mkdir -p chay/io-lab-4/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-4",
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

cat &gt; chay/io-lab-4/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Bo kiem thu &amp; chan doan cho Lab chuong 4 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-4/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|all&gt;
// Cong su dung: 19171-19177 (Socket.IO / TCP relay) + 19179 (Redis tam) — thuoc dai 19150-19199

import net from 'node:net';
import { fork, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { io as clientIo } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { createLabDb } from './store.mjs';
import {
  AUDIENCE_TTL_SEC,
  emitPresenceTo,
  createPresenceGateway,
  createTypingSender,
  createTypingReceiver,
  createReadReceiptClient,
} from './presence-gateway.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: script qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (cho bai test kill -9 o Nhiem vu 4b) ========================
if (process.env.LAB4_CRASH_WORKER === '1') {
  const port = Number(process.env.LAB4_WORKER_PORT);
  const redisUrl = process.env.LAB4_REDIS_URL;
  const db = createLabDb();
  const r = createClient({ url: redisUrl });
  const pub = r.duplicate();
  const sub = r.duplicate();
  await Promise.all([r.connect(), pub.connect(), sub.connect()]);
  createPresenceGateway(port, {
    db,
    redis: r,
    adapter: createAdapter(pub, sub),
    offlineDebounceMs: 0,
    useRedisPresence: true,
  });
  process.send?.('ready');
  // Cho den khi tien trinh cha gui SIGKILL (mo phong worker crash dot ngot)
  await new Promise(() =&gt; {});
}

// ======================== TIEN ICH REDIS TAM ========================
async function startTempRedis(port = 19179) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.message?.includes('EPERM')) throw err;
    // Fallback neu hoc vien chay trong thu muc doc lap ngoai repo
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
        throw new Error('Khong bat duoc redis-server cuc bo. Hay cai redis-server hoac truyen REDIS_URL.');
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

function connectClient(url, auth = {}, extra = {}, onBeforeConnect = null) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(url, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth,
      ...extra,
    });
    if (typeof onBeforeConnect === 'function') onBeforeConnect(c);
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;connect timeout: &#36;{url}&#96;));
    }, 5000);
    c.once('gateway:ready', () =&gt; {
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
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;ack timeout: &#36;{event}&#96;)), 4000);
    socket.emit(event, payload, (res) =&gt; {
      clearTimeout(t);
      resolve(res);
    });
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

// Tao mot TCP relay nho de gay dung loi "transport close" khi muon test debounce (Bai 1.2 + 4.3)
function createTcpRelay(listenPort, targetPort) {
  const activeSockets = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    activeSockets.add(clientSock);
    activeSockets.add(upstream);
    clientSock.pipe(upstream);
    upstream.pipe(clientSock);
    const cleanup = () =&gt; {
      activeSockets.delete(clientSock);
      activeSockets.delete(upstream);
      clientSock.destroy();
      upstream.destroy();
    };
    clientSock.on('error', cleanup);
    upstream.on('error', cleanup);
    clientSock.on('close', cleanup);
    upstream.on('close', cleanup);
  });
  return new Promise((resolve) =&gt; {
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        dropAll() {
          for (const s of [...activeSockets]) s.destroy();
          activeSockets.clear();
        },
        close() {
          for (const s of [...activeSockets]) s.destroy();
          activeSockets.clear();
          return new Promise((r) =&gt; server.close(() =&gt; r()));
        },
      });
    });
  });
}

// ======================== NHIEM VU 3: Presence Audience, Redis Cache &amp; Mid-session Block ========================
async function runTask3(redis, { quiet = false } = {}) {
  const port = 19171;
  const db = createLabDb();
  await redis.flushDb();
  const gw = createPresenceGateway(port, { db, redis, offlineDebounceMs: 0 });
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 3a: Moi nguoi dung lien quan ket noi truoc: Binh(9), Cuong(10), Chi(11 - tat status), Dung(12 - thread 42), Em(14 - nguoi la)
    const cBinh = await connectClient(url, { userId: 9, threads: [42] });
    const cCuong = await connectClient(url, { userId: 10 });
    const cChi = await connectClient(url, { userId: 11 });
    const cDung = await connectClient(url, { userId: 12, threads: [42] });
    const cEm = await connectClient(url, { userId: 14 });
    clients.push(cBinh, cCuong, cChi, cDung, cEm);
    await wait(80);

    const onlineHits = { An: 0, Binh: 0, Cuong: 0, Chi: 0, Dung: 0, Em: 0 };
    const offlineHits = { Binh: 0, Cuong: 0, Dung: 0, Em: 0 };
    const watch = (c, name, trackOffline = false) =&gt; {
      c.on('presence:update', (p) =&gt; {
        if (p.userId !== 7) return;
        if (p.online) onlineHits[name] += 1;
        else if (trackOffline) offlineHits[name] += 1;
      });
    };
    watch(cBinh, 'Binh', true);
    watch(cCuong, 'Cuong', true);
    watch(cChi, 'Chi');
    watch(cDung, 'Dung', true);
    watch(cEm, 'Em', true);

    // An(7) ket noi -&gt; chi Binh(9), Cuong(10), Dung(12) duoc nhan online:true (gan listener TRUOC khi connect de bat ca self-echo!)
    const cAn = await connectClient(url, { userId: 7, threads: [42] }, {}, (c) =&gt; watch(c, 'An'));
    clients.push(cAn);
    await wait(120);

    // Do so lan JSON.stringify cho 1 luot emitPresenceTo toi 3 nguoi
    const origStringify = JSON.stringify;
    let stringifyCalls = 0;
    JSON.stringify = (...args) =&gt; {
      stringifyCalls += 1;
      return origStringify(...args);
    };
    emitPresenceTo(gw.io, [9, 10, 12], { userId: 999, online: true, lastSeen: 1 });
    JSON.stringify = origStringify;

    // 3b: Do cache-aside Redis + TTL + invalidation
    await redis.del('presence:audience:7');
    await redis.del('presence:audience:14');
    db.resetStats();
    const audMiss = await gw.audienceService.getAudienceCached(7);
    const queriesAfterMiss = db.stats.audienceQueries;
    const ttlAfterMiss = await redis.ttl('presence:audience:7');

    const audHit = await gw.audienceService.getAudienceCached(7);
    const queriesAfterHit = db.stats.audienceQueries;

    // Ket ban An(7) &lt;-&gt; Em(14): chua invalidate -&gt; cache cu; sau invalidate -&gt; ca hai deu thay nhau
    db.addFriendship(7, 14);
    const audStale = await gw.audienceService.getAudienceCached(7);
    await gw.audienceService.invalidateFriendship(7, 14);
    const audAfterInv7 = await gw.audienceService.getAudienceCached(7);
    const audAfterInv14 = await gw.audienceService.getAudienceCached(14);
    // Don dep quan he thu
    db.removeFriendship(7, 14);
    await gw.audienceService.invalidateFriendship(7, 14);

    // 3c: Binh(9) chan An(7) GIUA PHIEN -&gt; An ngat ket noi -&gt; Binh KHONG duoc nhan offline
    db.blockUser(9, 7);
    await gw.audienceService.invalidateBlock(9, 7);
    cAn.disconnect();
    await wait(150);

    if (onlineHits.Binh !== 1 || onlineHits.Cuong !== 1 || onlineHits.Dung !== 1) {
      issues.push(&#96;thieu nguoi trong audience nhan online: &#36;{JSON.stringify(onlineHits)}&#96;);
    }
    if (onlineHits.Chi !== 0 || onlineHits.Em !== 0 || onlineHits.An !== 0) {
      issues.push(&#96;ro presence cho nguoi ngoai audience / tat status / chinh minh: &#36;{JSON.stringify(onlineHits)}&#96;);
    }
    if (stringifyCalls !== 1) {
      issues.push(&#96;emitPresenceTo goi JSON.stringify &#36;{stringifyCalls} lan (phai la 1 voi io.to(rooms).emit)&#96;);
    }
    if (JSON.stringify(audMiss) !== '[9,10,12]' || queriesAfterMiss !== 4) {
      issues.push(&#96;computeAudienceFromDb sai: aud=&#36;{JSON.stringify(audMiss)}, dbQueries=&#36;{queriesAfterMiss}&#96;);
    }
    if (ttlAfterMiss &lt; AUDIENCE_TTL_SEC - 10 || ttlAfterMiss &gt; AUDIENCE_TTL_SEC) {
      issues.push(&#96;Redis cache TTL sai: ttl=&#36;{ttlAfterMiss} (can ~&#36;{AUDIENCE_TTL_SEC})&#96;);
    }
    if (JSON.stringify(audHit) !== '[9,10,12]' || queriesAfterHit !== 4) {
      issues.push(&#96;Redis cache HIT van cham DB: queriesAfterHit=&#36;{queriesAfterHit} (phai giu nguyen 4)&#96;);
    }
    if (audStale.includes(14)) {
      issues.push('cache khong phuc vu ban cu truoc khi invalidate');
    }
    if (!audAfterInv7.includes(14) || !audAfterInv14.includes(7)) {
      issues.push(&#96;invalidateFriendship chua xoa cache ca hai phia: aud7=&#36;{JSON.stringify(audAfterInv7)}, aud14=&#36;{JSON.stringify(audAfterInv14)}&#96;);
    }
    if (offlineHits.Binh !== 0 || offlineHits.Cuong !== 1 || offlineHits.Dung !== 1 || offlineHits.Em !== 0) {
      issues.push(&#96;chan giua phien bi ro offline hoac thieu nguoi nhan: &#36;{JSON.stringify(offlineHits)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 3: PRESENCE AUDIENCE, REDIS CACHE &amp; CHAN GIUA PHIEN ===');
      console.log(&#96;An(7) connect -&gt; online hits: Binh=&#36;{onlineHits.Binh} Cuong=&#36;{onlineHits.Cuong} Dung=&#36;{onlineHits.Dung} | Chi(off)=&#36;{onlineHits.Chi} Em(stranger)=&#36;{onlineHits.Em} An(self)=&#36;{onlineHits.An}&#96;);
      console.log(&#96;emitPresenceTo([9,10,12]) JSON.stringify calls = &#36;{stringifyCalls}&#96;);
      console.log(&#96;Cache MISS -&gt; aud=&#36;{JSON.stringify(audMiss)} dbQueries=&#36;{queriesAfterMiss} ttl=&#36;{ttlAfterMiss &gt; 0 ? '290..300s' : String(ttlAfterMiss)}&#96;);
      console.log(&#96;Cache HIT  -&gt; aud=&#36;{JSON.stringify(audHit)} dbQueries=&#36;{queriesAfterHit} (tang &#36;{queriesAfterHit - queriesAfterMiss} truy van)&#96;);
      console.log(&#96;Invalidate ket ban (7,14): truoc=&#36;{audStale.includes(14)} | sau: aud7_co_14=&#36;{audAfterInv7.includes(14)} aud14_co_7=&#36;{audAfterInv14.includes(7)}&#96;);
      console.log(&#96;Binh(9) chan An(7) giua phien -&gt; An disconnect -&gt; offline hits: Binh=&#36;{offlineHits.Binh} Cuong=&#36;{offlineHits.Cuong} Dung=&#36;{offlineHits.Dung} Em=&#36;{offlineHits.Em}&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 4: Multi-tab Ref Counting, Debounce &amp; 2-Worker Redis Presence ========================
async function runTask4(redis, { quiet = false } = {}) {
  const portSingle = 19172;
  const portRelay = 19177;
  const portW1 = 19173;
  const portW2 = 19174;
  const db = createLabDb();
  await redis.flushDb();

  const gwSingle = createPresenceGateway(portSingle, {
    db,
    redis,
    offlineDebounceMs: 450,
    useRedisPresence: false,
  });
  const relay = await createTcpRelay(portRelay, portSingle);

  const clients = [];
  const issues = [];
  let gwW1 = null;
  let pub1 = null;
  let sub1 = null;
  let childW2 = null;

  try {
    // --- 4a: Single worker — 2 tab + lastSeen + disconnect debounce ---
    const urlSingle = &#96;http://127.0.0.1:&#36;{portSingle}&#96;;
    const urlRelay = &#96;http://127.0.0.1:&#36;{portRelay}&#96;;

    const cBinh = await connectClient(urlSingle, { userId: 9, threads: [42] });
    clients.push(cBinh);
    const events4a = [];
    cBinh.on('presence:update', (p) =&gt; {
      if (p.userId === 7) events4a.push(p);
    });

    // Mo 2 tab cua An(7) -&gt; chi phat online:true DUNG 1 lan
    const tab1 = await connectClient(urlSingle, { userId: 7, threads: [42] });
    const tab2 = await connectClient(urlSingle, { userId: 7, threads: [42] });
    clients.push(tab1, tab2);
    await wait(100);
    const onlineAfterTwoTabs = events4a.filter((e) =&gt; e.online).length;

    // Dong tab 2 khi tab 1 van mo -&gt; KHONG duoc phat offline
    tab2.disconnect();
    await wait(120);
    const offlineAfterCloseOneTab = events4a.filter((e) =&gt; !e.online).length;

    // Dong tab 1 (client namespace disconnect) -&gt; phat offline NGAY + co lastSeen
    tab1.disconnect();
    await wait(120);
    const offlineEventsAfterLastTab = events4a.filter((e) =&gt; !e.online);
    const offlineAfterLastTab = offlineEventsAfterLastTab.length;
    const hasLastSeen =
      offlineEventsAfterLastTab.length &gt; 0 &amp;&amp;
      typeof offlineEventsAfterLastTab[0].lastSeen === 'number' &amp;&amp;
      offlineEventsAfterLastTab[0].lastSeen &gt; 0 &amp;&amp;
      typeof db.getUser(7)?.lastActiveAt === 'number';

    // Test debounce: An ket noi qua TCP relay -&gt; rot mang (transport close) -&gt; noi lai sau 150 ms (&lt; 450 ms)
    events4a.length = 0;
    const tabBlip = await connectClient(urlRelay, { userId: 7, threads: [42] }, { reconnection: true, reconnectionDelay: 120, reconnectionDelayMax: 150 });
    clients.push(tabBlip);
    await wait(80);
    events4a.length = 0; // bo qua online lan dau

    const reconnected = new Promise((r) =&gt; {
      tabBlip.once('disconnect', () =&gt; {
        tabBlip.once('gateway:ready', r);
      });
      setTimeout(r, 1500);
    });
    relay.dropAll(); // gay transport close that!
    await reconnected;
    await wait(550); // cho qua cua so debounce 450 ms de chac khong nhay offline
    const blipOffline = events4a.filter((e) =&gt; !e.online).length;
    const blipDupOnline = events4a.filter((e) =&gt; e.online).length;

    // Rot mang han (khong reconnect) -&gt; sau cua so debounce phai phat dung 1 offline
    tabBlip.io.reconnection(false);
    events4a.length = 0;
    relay.dropAll();
    await wait(180);
    const offlineBeforeDebounce = events4a.filter((e) =&gt; !e.online).length;
    await wait(450);
    const offlineAfterDebounce = events4a.filter((e) =&gt; !e.online).length;
    tabBlip.close();

    // --- 4b: 2 worker (Redis adapter) + Redis SADD/SREM/SCARD + Worker 2 kill -9 orphan vs fetchSockets ---
    await redis.del('presence:sockets:7');
    pub1 = redis.duplicate();
    sub1 = redis.duplicate();
    await Promise.all([pub1.connect(), sub1.connect()]);
    gwW1 = createPresenceGateway(portW1, {
      db,
      redis,
      adapter: createAdapter(pub1, sub1),
      offlineDebounceMs: 0,
      useRedisPresence: true,
    });

    const selfPath = fileURLToPath(import.meta.url);
    childW2 = fork(selfPath, [], {
      env: {
        ...process.env,
        LAB4_CRASH_WORKER: '1',
        LAB4_WORKER_PORT: String(portW2),
        LAB4_REDIS_URL: redis.options?.url ?? 'redis://127.0.0.1:19179',
      },
      stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
    });
    await new Promise((resolve, reject) =&gt; {
      const t = setTimeout(() =&gt; reject(new Error('worker 2 timeout')), 5000);
      childW2.once('message', (m) =&gt; {
        if (m === 'ready') {
          clearTimeout(t);
          resolve();
        }
      });
      childW2.once('exit', (code) =&gt; {
        clearTimeout(t);
        reject(new Error(&#96;worker 2 exited early: &#36;{code}&#96;));
      });
    });

    const cWatcherW1 = await connectClient(&#96;http://127.0.0.1:&#36;{portW1}&#96;, { userId: 9, threads: [42] });
    clients.push(cWatcherW1);
    const clusterEvents = [];
    cWatcherW1.on('presence:update', (p) =&gt; {
      if (p.userId === 7) clusterEvents.push(p);
    });

    const tabW1 = await connectClient(&#96;http://127.0.0.1:&#36;{portW1}&#96;, { userId: 7, threads: [42] });
    const tabW2 = await connectClient(&#96;http://127.0.0.1:&#36;{portW2}&#96;, { userId: 7, threads: [42] });
    clients.push(tabW1, tabW2);
    await wait(120);

    const clusterOnlineCount = clusterEvents.filter((e) =&gt; e.online).length;
    const scardBothOpen = await redis.sCard('presence:sockets:7');
    const ttlSocketsKey = await redis.ttl('presence:sockets:7');

    // Dong tab A tren worker 1 (tab B van mo o worker 2)
    tabW1.disconnect();
    await wait(150);
    const clusterOfflineAfterCloseW1 = clusterEvents.filter((e) =&gt; !e.online).length;
    const scardAfterCloseW1 = await redis.sCard('presence:sockets:7');
    const fetchAfterCloseW1 = (await gwW1.io.in('user:7').fetchSockets()).length;

    // Giet worker 2 bang SIGKILL (crash that!) -&gt; quan sat SCARD mo coi vs fetchSockets = 0
    childW2.kill('SIGKILL');
    await new Promise((r) =&gt; childW2.once('exit', r));
    childW2 = null;
    await wait(200);
    const scardAfterCrash = await redis.sCard('presence:sockets:7');
    const fetchAfterCrash = (await gwW1.io.in('user:7').fetchSockets()).length;

    if (onlineAfterTwoTabs !== 1) issues.push(&#96;mo 2 tab phat online &#36;{onlineAfterTwoTabs} lan (phai la 1)&#96;);
    if (offlineAfterCloseOneTab !== 0) issues.push(&#96;dong 1/2 tab van phat offline (&#36;{offlineAfterCloseOneTab})&#96;);
    if (offlineAfterLastTab !== 1 || !hasLastSeen) issues.push(&#96;dong tab cuoi sai: offline=&#36;{offlineAfterLastTab}, hasLastSeen=&#36;{hasLastSeen}&#96;);
    if (blipOffline !== 0 || blipDupOnline !== 0) issues.push(&#96;chop mang 150ms van nhay presence: offline=&#36;{blipOffline}, dupOnline=&#36;{blipDupOnline}&#96;);
    if (offlineBeforeDebounce !== 0 || offlineAfterDebounce !== 1) {
      issues.push(&#96;debounce transport close sai: truoc=&#36;{offlineBeforeDebounce} (phai 0), sau=&#36;{offlineAfterDebounce} (phai 1)&#96;);
    }
    if (clusterOnlineCount !== 1 || scardBothOpen !== 2 || ttlSocketsKey &lt;= 0) {
      issues.push(&#96;2-worker Redis SADD/SCARD/EXPIRE sai: online=&#36;{clusterOnlineCount}, scard=&#36;{scardBothOpen}, ttl=&#36;{ttlSocketsKey}&#96;);
    }
    if (clusterOfflineAfterCloseW1 !== 0 || scardAfterCloseW1 !== 1 || fetchAfterCloseW1 !== 1) {
      issues.push(&#96;dong tab W1 (W2 con mo) sai: offline=&#36;{clusterOfflineAfterCloseW1}, scard=&#36;{scardAfterCloseW1}, fetchSockets=&#36;{fetchAfterCloseW1}&#96;);
    }
    if (scardAfterCrash !== 1 || fetchAfterCrash !== 0) {
      issues.push(&#96;sau kill -9 W2: scard=&#36;{scardAfterCrash} (ky vong 1 mo coi), fetchSockets=&#36;{fetchAfterCrash} (ky vong 0)&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 4: NHIEU TAB, DEBOUNCE &amp; CUM 2 WORKER REDIS ===');
      console.log(&#96;4a Single worker: mo 2 tab -&gt; online=&#36;{onlineAfterTwoTabs} | dong tab 2 -&gt; offline=&#36;{offlineAfterCloseOneTab} | dong tab 1 -&gt; offline=&#36;{offlineAfterLastTab} (hasLastSeen=&#36;{hasLastSeen})&#96;);
      console.log(&#96;4a Debounce transport close: chop 150ms -&gt; offline=&#36;{blipOffline} dupOnline=&#36;{blipDupOnline} | rot han -&gt; truocDebounce=&#36;{offlineBeforeDebounce} sauDebounce=&#36;{offlineAfterDebounce}&#96;);
      console.log(&#96;4b 2 worker (Redis): mo W1+W2 -&gt; online=&#36;{clusterOnlineCount} SCARD=&#36;{scardBothOpen} TTL_set=&#36;{ttlSocketsKey &gt; 0} | dong tab W1 -&gt; offline=&#36;{clusterOfflineAfterCloseW1} SCARD=&#36;{scardAfterCloseW1} fetchSockets=&#36;{fetchAfterCloseW1}&#96;);
      console.log(&#96;4b Worker 2 kill -9: SCARD=&#36;{scardAfterCrash} (mo coi cho TTL) vs W1 fetchSockets=&#36;{fetchAfterCrash} (tu lanh)&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    if (childW2) {
      try {
        childW2.kill('SIGKILL');
      } catch {}
    }
    await relay.close();
    await gwSingle.close();
    if (gwW1) await gwW1.close();
    await wait(30);
    if (pub1) await pub1.quit().catch(() =&gt; {});
    if (sub1) await sub1.quit().catch(() =&gt; {});
  }
}

// ======================== NHIEM VU 5: Typing Indicator (Throttle, Auto-clear, Rate Limit) ========================
async function runTask5({ quiet = false } = {}) {
  const port = 19175;
  const db = createLabDb();
  const gw = createPresenceGateway(port, { db, offlineDebounceMs: 0, typingRateLimit: 5 });
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 10 thanh vien trong thread:99 (User 20 go, Users 21..29 nhan)
    const members = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =&gt; connectClient(url, { userId: 20 + idx, threads: [99] })),
    );
    clients.push(...members);
    const typer = members[0];
    const receivers = members.slice(1);

    let rxPackets60 = 0;
    let serverIn60 = 0;
    const countServer = () =&gt; {
      serverIn60 += 1;
    };
    const typerServerSock = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.userId === 20);
    typerServerSock.on('thread:typing', countServer);
    const countRx60 = () =&gt; {
      rxPackets60 += 1;
    };
    for (const r of receivers) {
      r.on('thread:typing', countRx60);
    }

    // 5a: Tin nhan 60 ky tu (nen thoi gian 6x so voi prod 3s: throttleMs=500, stopDebounceMs=350, 20ms/phim = 1200ms)
    const sender = createTypingSender(typer, 99, { throttleMs: 500, stopDebounceMs: 350 });
    const MESSAGE_60 = 'Mai 7h30 hop nhom LabFlow o thu vien nhe, nho mang laptop!!'; // 59 -&gt; pad thanh 60
    const text60 = MESSAGE_60.padEnd(60, '!');
    for (let i = 0; i &lt; text60.length; i++) {
      sender.onKeystroke();
      await wait(20);
    }
    await wait(450);
    sender.destroy();
    typerServerSock.off('thread:typing', countServer);
    for (const r of receivers) {
      r.off('thread:typing', countRx60);
    }

    // 5b: Tab nguoi go bi dong dot ngot (khong co isTyping:false) -&gt; receiver phai auto-clear sau 400ms
    const rxWatcher = createTypingReceiver(receivers[0], { autoClearMs: 400 });
    const crashTyper = await connectClient(url, { userId: 30, threads: [99] });
    clients.push(crashTyper);
    crashTyper.emit('thread:typing', { threadId: 99, isTyping: true });
    await wait(80);
    const typingWhileActive = rxWatcher.getTypingUsers();
    crashTyper.close(); // chet dot ngot, khong gui isTyping:false!
    await wait(550);
    const typingAfterTimeout = rxWatcher.getTypingUsers();
    rxWatcher.destroy();

    // 5c: Client doc hai / bug ban 100 event typing lien tuc trong 1 burst -&gt; server rate limit 5/s
    let spamPacketsTo9 = 0;
    const onSpam = () =&gt; {
      spamPacketsTo9 += 1;
    };
    for (const r of receivers) r.on('thread:typing', onSpam);

    const attacker = await connectClient(url, { userId: 31, threads: [99] });
    clients.push(attacker);
    for (let i = 0; i &lt; 100; i++) {
      attacker.emit('thread:typing', { threadId: 99, isTyping: true });
    }
    await wait(180);
    const rateLimiterSizeBeforeDisconnect = gw.rateLimiters.size;
    attacker.disconnect();
    await wait(100);
    const rateLimiterSizeAfterDisconnect = gw.rateLimiters.size;
    for (const r of receivers) r.off('thread:typing', onSpam);

    // Kiem dieu kien PASS
    if (serverIn60 &gt; 5 || rxPackets60 &gt; 45 || serverIn60 &lt; 2) {
      issues.push(&#96;60 phim van ban qua nhieu goi: serverIn=&#36;{serverIn60} (ky vong &lt;=5), rx9=&#36;{rxPackets60} (ky vong &lt;=45)&#96;);
    }
    if (JSON.stringify(typingWhileActive) !== '[30]' || typingAfterTimeout.length !== 0) {
      issues.push(&#96;auto-clear hong: lucDangGo=&#36;{JSON.stringify(typingWhileActive)}, sau400ms=&#36;{JSON.stringify(typingAfterTimeout)} (phai [])&#96;);
    }
    if (spamPacketsTo9 !== 45) {
      issues.push(&#96;rate limit 5/s sai: 100 burst phat toi 9 nguoi = &#36;{spamPacketsTo9} goi (phai la 5*9 = 45)&#96;);
    }
    if (rateLimiterSizeBeforeDisconnect === 0 || rateLimiterSizeAfterDisconnect &gt;= rateLimiterSizeBeforeDisconnect) {
      issues.push(&#96;rateLimiters chua don khi disconnect: truoc=&#36;{rateLimiterSizeBeforeDisconnect}, sau=&#36;{rateLimiterSizeAfterDisconnect}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 5: TYPING INDICATOR (THROTTLE, AUTO-CLEAR, RATE LIMIT) ===');
      console.log(&#96;5a 60 phim (thread 10 nguoi): server nhan=&#36;{serverIn60} | goi toi 9 nguoi=&#36;{rxPackets60}&#96;);
      console.log(&#96;5b Mat goi stop (tab chet dot ngot): dang go=&#36;{JSON.stringify(typingWhileActive)} -&gt; sau 400ms=&#36;{JSON.stringify(typingAfterTimeout)}&#96;);
      console.log(&#96;5c Burst 100 su kien typing -&gt; goi toi 9 nguoi=&#36;{spamPacketsTo9} (gioi han 5/s = 45) | rateLimiters: truoc=&#36;{rateLimiterSizeBeforeDisconnect} -&gt; sau=&#36;{rateLimiterSizeAfterDisconnect}&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 6: Read Receipt (3 muc, Visibility Guard, Watermark &amp; Opt-out) ========================
async function runTask6({ quiet = false } = {}) {
  const port = 19176;
  const db = createLabDb();
  const gw = createPresenceGateway(port, { db, offlineDebounceMs: 0 });
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    const cNam = await connectClient(url, { userId: 16, threads: [50] });
    const cHa = await connectClient(url, { userId: 15, threads: [50] });
    clients.push(cNam, cHa);

    const deliveredLog = [];
    const readLog = [];
    const readBatchLog = [];
    cNam.on('chat:delivered', (d) =&gt; deliveredLog.push(d));
    cNam.on('chat:read', (r) =&gt; readLog.push(r));
    cNam.on('chat:read-batch', (rb) =&gt; readBatchLog.push(rb));

    // 6a: Tab cua Ha(15) dang AN -&gt; Nam(16) gui tin #1 -&gt; SENT + DELIVERED, CHUA READ!
    let haVisibility = 'hidden';
    const haClient = createReadReceiptClient(cHa, {
      threadId: 50,
      getVisibilityState: () =&gt; haVisibility,
      mode: 'watermark',
      batchIntervalMs: 80,
    });

    const sentAck1 = await emitAck(cNam, 'chat:send', { threadId: 50, text: 'Mai 7h30 hop nhom nhe' });
    await wait(140);
    const deliveredWhileHidden = deliveredLog.length;
    const readWhileHidden = readLog.length;

    // Ha mo tab len ('visible') -&gt; luc nay moi duoc phat READ!
    haVisibility = 'visible';
    haClient.onVisibilityChange('visible');
    haClient.flush();
    await wait(140);
    const readAfterVisible = readLog.length;
    const lastReadIdAfterVisible = readLog[readLog.length - 1]?.lastReadMessageId ?? readLog[readLog.length - 1]?.messageId ?? null;
    haClient.destroy();

    // 6b: Cuon qua 50 tin nhan — so sanh 3 che do: single vs batch (5 lo x 10) vs watermark (1 moc)
    async function measureMode(mode) {
      db.resetStats();
      let senderEvents = 0;
      const inc = () =&gt; {
        senderEvents += 1;
      };
      cNam.on('chat:read', inc);
      cNam.on('chat:read-batch', inc);

      let clientEventsUp = 0;
      const origEmit = cHa.emit.bind(cHa);
      cHa.emit = (ev, ...args) =&gt; {
        if (ev.startsWith('chat:mark-read')) clientEventsUp += 1;
        return origEmit(ev, ...args);
      };

      const cli = createReadReceiptClient(cHa, {
        threadId: 50,
        getVisibilityState: () =&gt; 'visible',
        mode,
        batchIntervalMs: 10000, // xa chu dong theo tung lo 10 tin de xac dinh 100%
      });
      for (let i = 1; i &lt;= 50; i++) {
        cli.onMessageInView(100 + i);
        if (mode === 'batch' &amp;&amp; i % 10 === 0) cli.flush();
      }
      if (mode === 'watermark') cli.flush();
      await wait(150);
      cli.destroy();
      cHa.emit = origEmit;
      cNam.off('chat:read', inc);
      cNam.off('chat:read-batch', inc);
      return { eventsUp: clientEventsUp, dbWrites: db.stats.readWrites, eventsToSender: senderEvents };
    }

    const costSingle = await measureMode('single');
    const costBatch = await measureMode('batch');
    const costWatermark = await measureMode('watermark');

    // 6c: Ha(15) tat readReceiptsEnabled -&gt; van SENT + DELIVERED, nhung 0 READ va 0 dbReadWrites
    db.setReadReceiptsEnabled(15, false);
    db.resetStats();
    const prevDelivered = deliveredLog.length;
    const prevRead = readLog.length;
    const haOptOut = createReadReceiptClient(cHa, {
      threadId: 50,
      getVisibilityState: () =&gt; 'visible',
      mode: 'watermark',
      batchIntervalMs: 10000,
    });
    const sentAck2 = await emitAck(cNam, 'chat:send', { threadId: 50, text: 'Tin nhan khi tat read receipt' });
    await wait(100);
    haOptOut.onMessageInView(sentAck2.messageId);
    haOptOut.flush();
    await wait(120);
    const optOutDeliveredDelta = deliveredLog.length - prevDelivered;
    const optOutReadDelta = readLog.length - prevRead;
    const optOutReadWrites = db.stats.readWrites;
    haOptOut.destroy();

    if (!sentAck1?.ok || deliveredWhileHidden !== 1) {
      issues.push(&#96;muc SENT/DELIVERED sai: ack=&#36;{JSON.stringify(sentAck1)}, delivered=&#36;{deliveredWhileHidden}&#96;);
    }
    if (readWhileHidden !== 0) {
      issues.push(&#96;BUG TAB AN: tab dang hidden nhung van phat READ (&#36;{readWhileHidden})&#96;);
    }
    if (readAfterVisible !== 1 || lastReadIdAfterVisible !== sentAck1.messageId) {
      issues.push(&#96;khi tab chuyen sang visible khong phat READ dung: count=&#36;{readAfterVisible}, id=&#36;{lastReadIdAfterVisible}&#96;);
    }
    if (costSingle.eventsUp !== 50 || costSingle.dbWrites !== 50 || costSingle.eventsToSender !== 50) {
      issues.push(&#96;che do single (50 tin) sai: &#36;{JSON.stringify(costSingle)}&#96;);
    }
    if (costBatch.eventsUp !== 5 || costBatch.dbWrites !== 50 || costBatch.eventsToSender !== 5) {
      issues.push(&#96;che do batch (5 lo x 10) sai: &#36;{JSON.stringify(costBatch)} (ky vong 5/50/5)&#96;);
    }
    if (costWatermark.eventsUp !== 1 || costWatermark.dbWrites !== 1 || costWatermark.eventsToSender !== 1) {
      issues.push(&#96;che do watermark (50 tin) sai: &#36;{JSON.stringify(costWatermark)} (ky vong 1/1/1)&#96;);
    }
    if (!sentAck2?.ok || optOutDeliveredDelta !== 1 || optOutReadDelta !== 0 || optOutReadWrites !== 0) {
      issues.push(&#96;tat readReceiptsEnabled van ro READ: deliv=&#36;{optOutDeliveredDelta}, read=&#36;{optOutReadDelta}, dbWrites=&#36;{optOutReadWrites}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 6: READ RECEIPT 3 MUC, TAB AN, WATERMARK &amp; OPT-OUT ===');
      console.log(&#96;6a Tin #&#36;{sentAck1.messageId} khi tab Ha AN: SENT=&#36;{sentAck1.ok} DELIVERED=&#36;{deliveredWhileHidden} READ=&#36;{readWhileHidden} -&gt; mo tab visible: READ=&#36;{readAfterVisible} (id=&#36;{lastReadIdAfterVisible})&#96;);
      console.log(&#96;6b 50 tin | single:    up=&#36;{costSingle.eventsUp} db=&#36;{costSingle.dbWrites} down=&#36;{costSingle.eventsToSender}&#96;);
      console.log(&#96;6b 50 tin | batch 5x10: up=&#36;{costBatch.eventsUp} db=&#36;{costBatch.dbWrites} down=&#36;{costBatch.eventsToSender}&#96;);
      console.log(&#96;6b 50 tin | watermark: up=&#36;{costWatermark.eventsUp} db=&#36;{costWatermark.dbWrites} down=&#36;{costWatermark.eventsToSender}&#96;);
      console.log(&#96;6c Tat readReceiptsEnabled: SENT=&#36;{sentAck2.ok} DELIVERED=&#36;{optOutDeliveredDelta} READ=&#36;{optOutReadDelta} dbReadWrites=&#36;{optOutReadWrites}&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== DIEU PHOI CHINH ========================
const cmd = process.argv[2] ?? 'all';
const needsRedis = ['diagnose', '3', '4', 'all'].includes(cmd);
let tempRedis = null;
let redisClient = null;
let exitCode = 0;

try {
  if (needsRedis) {
    tempRedis = await startTempRedis(19179);
    redisClient = createClient({ url: tempRedis.url });
    await redisClient.connect();
  }

  if (cmd === 'diagnose') {
    console.log('=== CHAN DOAN 5 SU CO SPRINT 4 TREN MA KHOI DAU ===');
    const r3 = await runTask3(redisClient, { quiet: false });
    console.log('');
    const r4 = await runTask4(redisClient, { quiet: false });
    console.log('');
    const r5 = await runTask5({ quiet: false });
    console.log('');
    const r6 = await runTask6({ quiet: false });
    const passed = [r3, r4, r5, r6].filter((r) =&gt; r.pass).length;
    console.log('');
    console.log(&#96;=== TONG KET CHAN DOAN: &#36;{passed}/4 nhiem vu PASS (&#36;{4 - passed} nhiem vu DANG HONG) ===&#96;);
    exitCode = 0;
  } else if (cmd === '3') {
    const r = await runTask3(redisClient);
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === '4') {
    const r = await runTask4(redisClient);
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === '5') {
    const r = await runTask5();
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === '6') {
    const r = await runTask6();
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === 'all') {
    const results = [
      ['Nhiem vu 3 (Presence Audience &amp; Redis Cache)', await runTask3(redisClient, { quiet: true })],
      ['Nhiem vu 4 (Multi-tab, Debounce &amp; 2-Worker Redis)', await runTask4(redisClient, { quiet: true })],
      ['Nhiem vu 5 (Typing Throttle, Auto-clear &amp; Rate Limit)', await runTask5({ quiet: true })],
      ['Nhiem vu 6 (Read Receipt 3 muc, Watermark &amp; Opt-out)', await runTask6({ quiet: true })],
    ];
    let okCount = 0;
    for (const [label, r] of results) {
      if (r.pass) okCount += 1;
      console.log(&#96;&#36;{r.pass ? '[PASS]' : '[FAIL]'} &#36;{label}&#96;);
      if (!r.pass) {
        for (const msg of r.issues) console.log(&#96;       -&gt; &#36;{msg}&#96;);
      }
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{okCount}/&#36;{results.length} nhiem vu PASS ===&#96;);
    exitCode = okCount === results.length ? 0 : 1;
  } else {
    console.error(&#96;Tham so khong hop le: &#36;{cmd}. Dung: diagnose | 3 | 4 | 5 | 6 | all&#96;);
    exitCode = 2;
  }
} finally {
  if (redisClient) await redisClient.quit().catch(() =&gt; {});
  if (tempRedis) await tempRedis.close().catch(() =&gt; {});
}
process.exit(exitCode);
EOF

cat &gt; chay/io-lab-4/khoi-dau/presence-gateway.mjs &lt;&lt;'EOF'
// presence-gateway.mjs — Ma KHOI DAU HONG cua LabFlow Live Desk (Sprint 4)
// Hoc vien sua cac khoi TODO trong tep nay de qua 4 nhiem vu (3, 4, 5, 6).

import { Server } from 'socket.io';

export const AUDIENCE_TTL_SEC = 300; // 5 phut (Bai 4.2)
export const PRESENCE_SOCKET_TTL_SEC = 3600; // 1 gio backup TTL cho Redis Set (Bai 4.3)
export const TYPING_RATE_LIMIT_PER_SEC = 5; // toi da 5 su kien typing/giay/socket (Bai 4.4)

// ============================================================================
// NHIEM VU 3 (Bai 4.1): Phat presence theo dung audience, KHONG io.emit
// ============================================================================
export function emitPresenceTo(io, audience, payload) {
  // TODO (Nhiem vu 3):
  // Ma hong: io.emit phat toi TAT CA socket -&gt; bao O(N^2) khi deploy va ro cho nguoi la.
  // Sua: neu audience rong thi return; gom thanh mang room ['user:9', ...] va goi
  // MỘT luot io.to(rooms).emit('presence:update', payload) (chi JSON.stringify 1 lan).
  io.emit('presence:update', payload);
}

// ============================================================================
// NHIEM VU 3 (Bai 4.2): Tinh audience co loc rieng tu + Cache-aside Redis + Invalidate
// ============================================================================
export function createAudienceService(db, redis) {
  const keyOf = (userId) =&gt; &#96;presence:audience:&#36;{userId}&#96;;

  async function computeAudienceFromDb(userId) {
    // TODO (Nhiem vu 3):
    // Ma hong: chi gop ban be + thread peers, QUEN loai chinh userId,
    // QUEN loc nguoi chan / bi chan (findBlockedBetween),
    // va QUEN loc tai khoan bi khoa hoac tat showActiveStatus (findVisibleEnabledUsers).
    const [friendIds, threadPeerIds] = await Promise.all([
      db.findFriendIds(userId),
      db.findThreadPeerIds(userId),
    ]);
    return [...new Set([...friendIds, ...threadPeerIds])].sort((a, b) =&gt; a - b);
  }

  async function getAudienceCached(userId) {
    // TODO (Nhiem vu 3):
    // Ma hong: khong doc/ghi Redis -&gt; moi lan connect/disconnect deu danh thang xuong DB.
    // Sua: doc redis.get(keyOf(userId)); neu co tra JSON.parse; neu miss thi goi
    // computeAudienceFromDb(userId) va luu redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh)).
    return computeAudienceFromDb(userId);
  }

  async function invalidateUsers(userIds) {
    // TODO (Nhiem vu 3):
    // Xoa cac key presence:audience:&lt;id&gt; trong Redis bang redis.del(keys).
    void userIds;
    void redis;
    void keyOf;
  }

  return {
    keyOf,
    computeAudienceFromDb,
    getAudienceCached,
    invalidateFriendship: (userA, userB) =&gt; invalidateUsers([userA, userB]),
    invalidateThread: (participantIds) =&gt; invalidateUsers(participantIds),
    invalidateBlock: (blockerId, blockedId) =&gt; invalidateUsers([blockerId, blockedId]),
  };
}

// ============================================================================
// NHIEM VU 3, 4, 5, 6: Gateway Socket.IO cho Presence, Multi-tab, Typing &amp; Read Receipt
// ============================================================================
export function createPresenceGateway(
  port,
  {
    db,
    redis = null,
    adapter = null,
    offlineDebounceMs = 2000,
    useRedisPresence = false,
    typingRateLimit = TYPING_RATE_LIMIT_PER_SEC,
  } = {},
) {
  const io = new Server(port, adapter ? { adapter } : undefined);
  const audienceService = createAudienceService(db, redis);
  let closed = false;

  // Cau truc cho Nhiem vu 4 &amp; 5
  const onlineUserIds = new Set(); // Ma hong: chi giu Set&lt;userId&gt;, khong dem so socket
  const socketsByUser = new Map(); // Map&lt;userId, Set&lt;socketId&gt;&gt;
  const pendingOfflineTimers = new Map(); // Map&lt;userId, Timeout&gt;
  const rateLimiters = new Map(); // Map&lt;socketId, { count, reset }&gt;

  const socketKeyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;

  io.on('connection', async (socket) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    const initialThreads = Array.isArray(socket.handshake.auth?.threads)
      ? socket.handshake.auth.threads
      : [];

    socket.data.userId = userId;
    socket.join(&#96;user:&#36;{userId}&#96;);
    for (const tid of initialThreads) {
      socket.join(&#96;thread:&#36;{tid}&#96;);
    }

    // --- TODO (Nhiem vu 3 &amp; 4): Presence connect ---
    // Ma hong 1 (Bai 4.2): chot audience luc connect vao socket.data roi dung lai luc disconnect
    // -&gt; neu bi chan giua phien, nguoi chan van nhan offline!
    // Ma hong 2 (Bai 4.3): khong dem so socket (reference counting) -&gt; mo 2 tab phat online 2 lan,
    // dong 1 tab da bao offline; khong huy debounce; khong dung Redis SADD/SCARD khi useRedisPresence=true.
    socket.data.presenceAudience = await audienceService.getAudienceCached(userId);
    onlineUserIds.add(userId);
    emitPresenceTo(io, socket.data.presenceAudience, {
      userId,
      online: true,
      lastSeen: Date.now(),
    });

    // --- TODO (Nhiem vu 5 - Bai 4.4): Typing indicator + Server rate limit ---
    // Ma hong: KHONG co rate limit -&gt; client doc hai/loi ban 100 event/giay lam tran bang thong!
    // Sua: gioi han toi da typingRateLimit (mac dinh 5) su kien / 1000 ms moi socket;
    // vuot nguong thi im lang bo qua; nho xoa rateLimiters.delete(socket.id) khi disconnect.
    socket.on('thread:typing', ({ threadId, isTyping }) =&gt; {
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('thread:typing', {
        threadId,
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    // --- NHIEM VU 6 (Bai 4.5): Read Receipt 3 muc (SENT / DELIVERED / READ) ---
    socket.on('chat:send', async ({ threadId, text }, ack) =&gt; {
      const msg = await db.insertMessage({ threadId, senderId: userId, text });
      if (typeof ack === 'function') {
        ack({ ok: true, messageId: msg.id }); // Muc 1: SENT
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:new-message', msg);
    });

    socket.on('chat:new-message-ack', async ({ messageId }) =&gt; {
      const msg = db.getMessage(messageId);
      if (!msg) return;
      await db.upsertDelivery(messageId, userId); // Muc 2: DELIVERED
      io.to(&#96;user:&#36;{msg.senderId}&#96;).emit('chat:delivered', {
        messageId,
        userId,
      });
    });

    // TODO (Nhiem vu 6): Kiem tra readReceiptsEnabled truoc khi ghi/phat READ o ca 3 handler duoi day!
    socket.on('chat:mark-read', async ({ threadId, messageId }) =&gt; {
      await db.insertMessageSeen(messageId, userId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        messageId,
      });
    });

    socket.on('chat:mark-read-batch', async ({ threadId, messageIds }) =&gt; {
      for (const messageId of messageIds ?? []) {
        await db.insertMessageSeen(messageId, userId);
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read-batch', {
        threadId,
        userId,
        messageIds: messageIds ?? [],
      });
    });

    socket.on('chat:mark-read-watermark', async ({ threadId, lastReadMessageId }) =&gt; {
      await db.upsertThreadReadWatermark(threadId, userId, lastReadMessageId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        lastReadMessageId,
      });
    });

    // --- TODO (Nhiem vu 3 &amp; 4): Presence disconnect ---
    socket.on('disconnect', async (reason) =&gt; {
      if (closed) return;
      void reason;
      void offlineDebounceMs;
      void useRedisPresence;
      void socketKeyOf;
      void typingRateLimit;
      onlineUserIds.delete(userId);
      const lastSeen = Date.now();
      db.updateLastActiveAt(userId, lastSeen);
      emitPresenceTo(io, socket.data.presenceAudience ?? [], {
        userId,
        online: false,
        lastSeen,
      });
    });

    socket.emit('gateway:ready', { userId });
  });

  return {
    io,
    port,
    audienceService,
    socketsByUser,
    rateLimiters,
    async close() {
      closed = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    },
  };
}

// ============================================================================
// NHIEM VU 5 (Bai 4.4): Client helper cho Typing Sender (throttle + stop debounce)
// ============================================================================
export function createTypingSender(
  socket,
  threadId,
  { throttleMs = 3000, stopDebounceMs = 3000 } = {},
) {
  let stopTimer = null;

  return {
    onKeystroke() {
      // TODO (Nhiem vu 5):
      // Ma hong: phat isTyping:true o MOI phim go (giong bug MessageInput.tsx) -&gt; 60 phim = 60 event!
      // Sua: chan nhip (throttle) toi da 1 lan isTyping:true moi throttleMs;
      // dat/reset debounce timer de gui isTyping:false sau stopDebounceMs ngung go.
      void throttleMs;
      socket.emit('thread:typing', { threadId, isTyping: true });
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() =&gt; {
        socket.emit('thread:typing', { threadId, isTyping: false });
      }, stopDebounceMs);
    },
    onSendOrClear() {
      clearTimeout(stopTimer);
      stopTimer = null;
      socket.emit('thread:typing', { threadId, isTyping: false });
    },
    destroy() {
      clearTimeout(stopTimer);
      stopTimer = null;
    },
  };
}

// ============================================================================
// NHIEM VU 5 (Bai 4.4): Client helper cho Typing Receiver (auto-clear timeout)
// ============================================================================
export function createTypingReceiver(socket, { autoClearMs = 3500 } = {}) {
  const typingUsers = new Set();

  const onTyping = ({ userId, isTyping }) =&gt; {
    // TODO (Nhiem vu 5):
    // Ma hong: chi xoa userId khi nhan isTyping:false -&gt; neu tab nguoi go chet dot ngot,
    // chi bao "dang go..." bi ket sang mai mai!
    // Sua: giu Map&lt;userId, Timeout&gt; de tu dong xoa sau autoClearMs neu khong co goi moi.
    void autoClearMs;
    if (isTyping) {
      typingUsers.add(userId);
    } else {
      typingUsers.delete(userId);
    }
  };

  socket.on('thread:typing', onTyping);

  return {
    getTypingUsers() {
      return [...typingUsers].sort((a, b) =&gt; a - b);
    },
    destroy() {
      socket.off('thread:typing', onTyping);
      typingUsers.clear();
    },
  };
}

// ============================================================================
// NHIEM VU 6 (Bai 4.5): Client helper cho Read Receipt (visibility guard + batch/watermark)
// ============================================================================
export function createReadReceiptClient(
  socket,
  {
    threadId,
    getVisibilityState = () =&gt; 'visible',
    mode = 'watermark', // 'single' | 'batch' | 'watermark'
    batchIntervalMs = 100,
  } = {},
) {
  const pendingUnread = new Set();

  const onNewMessage = (msg) =&gt; {
    if (msg.threadId !== threadId) return;
    // Muc 2: DELIVERED — may da nhan goi tin thi luon ack ngay (ke ca khi tab an)
    socket.emit('chat:new-message-ack', { messageId: msg.id });

    // TODO (Nhiem vu 6):
    // Ma hong (giong bug messagingStore.ts:1336 cua cuongthai.com):
    // danh dau READ ngay khi nhan tin ma KHONG kiem getVisibilityState() === 'visible',
    // va luon phat tung tin rieng le thay vi gom batch/watermark!
    void getVisibilityState;
    void mode;
    void batchIntervalMs;
    void pendingUnread;
    socket.emit('chat:mark-read', { threadId, messageId: msg.id });
  };

  socket.on('chat:new-message', onNewMessage);

  return {
    onMessageInView(messageId) {
      // TODO (Nhiem vu 6):
      // Ma hong: phat tung su kien chat:mark-read cho MOI tin ma khong kiem tab visible,
      // khong gom batch va khong dung moc watermark!
      socket.emit('chat:mark-read', { threadId, messageId });
    },
    onVisibilityChange(nextState) {
      // TODO (Nhiem vu 6): khi chuyen sang 'visible' thi xa cac pendingUnread theo mode
      void nextState;
    },
    flush() {
      // TODO (Nhiem vu 6): xa ngay cac tin da xem theo mode ('single' | 'batch' | 'watermark')
    },
    destroy() {
      socket.off('chat:new-message', onNewMessage);
      pendingUnread.clear();
    },
  };
}
EOF

cat &gt; chay/io-lab-4/khoi-dau/store.mjs &lt;&lt;'EOF'
// store.mjs — CSDL gia lap (mo phong PostgreSQL + Prisma cua LabFlow Live Desk)
// Hoc vien KHONG sua tep nay.

export function createLabDb() {
  const users = new Map();
  const friendships = new Set(); // "min:max"
  const threads = new Map(); // threadId -&gt; Set&lt;userId&gt;
  const blocks = new Set(); // "blocker:blocked"

  let nextMessageId = 1;
  const messages = new Map(); // messageId -&gt; { id, threadId, senderId, text }
  const messageDeliveries = new Map(); // "messageId:userId" -&gt; { messageId, userId, deliveredAt }
  const messageSeen = new Map(); // "messageId:userId" -&gt; { messageId, userId, seenAt }
  const messageReads = new Map(); // "threadId:userId" -&gt; { threadId, userId, lastReadMessageId, lastReadAt }

  const stats = {
    audienceQueries: 0,
    messageWrites: 0,
    deliveryWrites: 0,
    readWrites: 0,
  };

  function pairKey(a, b) {
    return a &lt; b ? &#96;&#36;{a}:&#36;{b}&#96; : &#96;&#36;{b}:&#36;{a}&#96;;
  }

  function seedUser(id, opts = {}) {
    users.set(id, {
      id,
      name: opts.name ?? &#96;User&#36;{id}&#96;,
      enabled: opts.enabled ?? true,
      showActiveStatus: opts.showActiveStatus ?? true,
      readReceiptsEnabled: opts.readReceiptsEnabled ?? true,
      lastActiveAt: null,
    });
  }

  // Khoi tao tap nguoi dung mau cho LabFlow Live Desk (Sprint 4)
  seedUser(7, { name: 'An' });
  seedUser(9, { name: 'Binh' });
  seedUser(10, { name: 'Cuong' });
  seedUser(11, { name: 'Chi', showActiveStatus: false }); // tat trang thai hoat dong
  seedUser(12, { name: 'Dung' }); // chung thread 42 nhung khong phai ban be
  seedUser(13, { name: 'Khoa', enabled: false }); // tai khoan bi khoa
  seedUser(14, { name: 'Em' }); // nguoi la (khong ban, khong chung thread)
  seedUser(15, { name: 'Ha' }); // nguoi nhan Read Receipt (thread 50)
  seedUser(16, { name: 'Nam' }); // nguoi gui Read Receipt (thread 50)
  for (let id = 20; id &lt;= 35; id++) {
    seedUser(id, { name: &#96;SV&#36;{id}&#96; });
  }

  // Ban be mac dinh cua An (7): Binh (9), Cuong (10), Chi (11 - tat status), Khoa (13 - bi khoa)
  friendships.add(pairKey(7, 9));
  friendships.add(pairKey(7, 10));
  friendships.add(pairKey(7, 11));
  friendships.add(pairKey(7, 13));
  friendships.add(pairKey(9, 10));

  // Thread 42: An (7), Binh (9), Dung (12) -&gt; Dung la threadPeer cua An
  threads.set(42, new Set([7, 9, 12]));
  // Thread 50: Nam (16), Ha (15) -&gt; dung cho Read Receipt (tach biet khoi audience cua An)
  threads.set(50, new Set([16, 15]));
  // Thread 99: 10 thanh vien (20..29) -&gt; dung cho Typing Indicator
  threads.set(99, new Set([20, 21, 22, 23, 24, 25, 26, 27, 28, 29]));

  return {
    stats,
    resetStats() {
      stats.audienceQueries = 0;
      stats.messageWrites = 0;
      stats.deliveryWrites = 0;
      stats.readWrites = 0;
    },
    getUser(userId) {
      return users.get(userId) ?? null;
    },
    setShowActiveStatus(userId, showActiveStatus) {
      const u = users.get(userId);
      if (u) u.showActiveStatus = Boolean(showActiveStatus);
    },
    setReadReceiptsEnabled(userId, enabled) {
      const u = users.get(userId);
      if (u) u.readReceiptsEnabled = Boolean(enabled);
    },
    updateLastActiveAt(userId, ts) {
      const u = users.get(userId);
      if (u) u.lastActiveAt = ts;
    },
    addFriendship(a, b) {
      friendships.add(pairKey(a, b));
    },
    removeFriendship(a, b) {
      friendships.delete(pairKey(a, b));
    },
    addThreadParticipant(threadId, userId) {
      let set = threads.get(threadId);
      if (!set) {
        set = new Set();
        threads.set(threadId, set);
      }
      set.add(userId);
    },
    getThreadParticipants(threadId) {
      return [...(threads.get(threadId) ?? [])].sort((a, b) =&gt; a - b);
    },
    blockUser(blockerId, blockedId) {
      blocks.add(&#96;&#36;{blockerId}:&#36;{blockedId}&#96;);
    },
    unblockUser(blockerId, blockedId) {
      blocks.delete(&#96;&#36;{blockerId}:&#36;{blockedId}&#96;);
    },

    // --- 4 truy van mo phong dung 2 vong song song cua cuongthai.com (Bai 4.2) ---
    async findFriendIds(userId) {
      stats.audienceQueries += 1;
      const out = [];
      for (const key of friendships) {
        const [a, b] = key.split(':').map(Number);
        if (a === userId) out.push(b);
        else if (b === userId) out.push(a);
      }
      return out;
    },
    async findThreadPeerIds(userId) {
      stats.audienceQueries += 1;
      const out = new Set();
      for (const members of threads.values()) {
        if (!members.has(userId)) continue;
        for (const m of members) {
          if (m !== userId) out.add(m);
        }
      }
      return [...out];
    },
    async findBlockedBetween(userId, candidateIds) {
      stats.audienceQueries += 1;
      const blocked = new Set();
      for (const cid of candidateIds) {
        if (blocks.has(&#96;&#36;{userId}:&#36;{cid}&#96;) || blocks.has(&#96;&#36;{cid}:&#36;{userId}&#96;)) {
          blocked.add(cid);
        }
      }
      return blocked;
    },
    async findVisibleEnabledUsers(candidateIds) {
      stats.audienceQueries += 1;
      const ok = new Set();
      for (const cid of candidateIds) {
        const u = users.get(cid);
        if (u &amp;&amp; u.enabled &amp;&amp; u.showActiveStatus) {
          ok.add(cid);
        }
      }
      return ok;
    },

    // --- Cac bang tin nhan &amp; read receipt (Bai 4.5) ---
    async insertMessage({ threadId, senderId, text }) {
      stats.messageWrites += 1;
      const msg = {
        id: nextMessageId++,
        threadId,
        senderId,
        text,
      };
      messages.set(msg.id, msg);
      return msg;
    },
    getMessage(messageId) {
      return messages.get(messageId) ?? null;
    },
    async upsertDelivery(messageId, userId) {
      stats.deliveryWrites += 1;
      const key = &#96;&#36;{messageId}:&#36;{userId}&#96;;
      if (!messageDeliveries.has(key)) {
        messageDeliveries.set(key, { messageId, userId, deliveredAt: Date.now() });
      }
      return messageDeliveries.get(key);
    },
    async insertMessageSeen(messageId, userId) {
      stats.readWrites += 1;
      const key = &#96;&#36;{messageId}:&#36;{userId}&#96;;
      if (!messageSeen.has(key)) {
        messageSeen.set(key, { messageId, userId, seenAt: Date.now() });
      }
      return messageSeen.get(key);
    },
    async upsertThreadReadWatermark(threadId, userId, lastReadMessageId) {
      stats.readWrites += 1;
      const key = &#96;&#36;{threadId}:&#36;{userId}&#96;;
      const existing = messageReads.get(key);
      const nextId = existing
        ? Math.max(existing.lastReadMessageId, lastReadMessageId)
        : lastReadMessageId;
      const row = { threadId, userId, lastReadMessageId: nextId, lastReadAt: Date.now() };
      messageReads.set(key, row);
      return row;
    },
    getTableCounts() {
      return {
        messages: messages.size,
        messageDeliveries: messageDeliveries.size,
        messageSeen: messageSeen.size,
        messageReads: messageReads.size,
      };
    },
  };
}
EOF

npm install</code></pre>

<p><strong>Step 1 — Inspect the starter directory:</strong> Run <strong>every command from the workspace root <code>lab-io-4/</code></strong> that the 📦 block above created (the harness <code>kiem-thu.mjs</code>, simulated store <code>store.mjs</code>, and temporary-Redis helper <code>cong-cu/redis-tam.mjs</code> resolve relative to it). The 📦 block already ran <code>npm install</code>; run it again only if <code>node_modules/</code> is missing. You only edit <code>presence-gateway.mjs</code> and create <code>do-bao-presence.mjs</code> in Task 2 — never edit <code>store.mjs</code> or <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
redis-server --version
npm install   # only if node_modules/ is missing (the 📦 block already ran it)
ls -la chay/io-lab-4/khoi-dau

# Starter layout (always run every command from the workspace root lab-io-4/):
# cong-cu/redis-tam.mjs         (temporary local Redis helper used by kiem-thu.mjs on port 19179)
# chay/io-lab-4/khoi-dau/
# ├── kiem-thu.mjs              (read-only diagnostic &amp; acceptance harness — ports 19171-19177, Redis 19179)
# ├── store.mjs                 (read-only simulated PostgreSQL/Prisma tables with query/write counters)
# ├── do-bao-presence.mjs       (YOU CREATE THIS in Task 2 — standalone O(N^2) benchmark on port 19178)
# └── presence-gateway.mjs      (broken Sprint 4 gateway + client helpers with TODOs — YOU EDIT THIS)</code></pre>

<p><strong>Step 2 — Starter file with <code>TODO</code> markers (<code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>):</strong> Review the broken starter code below before running Task 1 so you recognize every bug when the diagnostic output prints.</p>
<pre><code class="language-javascript">// presence-gateway.mjs — Broken STARTER code for LabFlow Live Desk (Sprint 4)
// Edit the TODO blocks in this file to pass Tasks 3, 4, 5, and 6.

import { Server } from 'socket.io';

export const AUDIENCE_TTL_SEC = 300; // 5 minutes (Lesson 4.2)
export const PRESENCE_SOCKET_TTL_SEC = 3600; // 1 hour backup TTL for Redis Set (Lesson 4.3)
export const TYPING_RATE_LIMIT_PER_SEC = 5; // max 5 typing events/sec/socket (Lesson 4.4)

// ============================================================================
// TASK 3 (Lesson 4.1): Emit presence only to audience, NOT io.emit
// ============================================================================
export function emitPresenceTo(io, audience, payload) {
  // TODO (Task 3):
  // Broken: io.emit broadcasts to EVERY socket -&gt; O(N^2) deploy storm and leaks to strangers.
  // Fix: if audience is empty, return; map to ['user:9', ...] and call
  // ONE io.to(rooms).emit('presence:update', payload) (only 1 JSON.stringify).
  io.emit('presence:update', payload);
}

// ============================================================================
// TASK 3 (Lesson 4.2): Privacy-filtered audience + Redis cache-aside + invalidate
// ============================================================================
export function createAudienceService(db, redis) {
  const keyOf = (userId) =&gt; &#96;presence:audience:&#36;{userId}&#96;;

  async function computeAudienceFromDb(userId) {
    // TODO (Task 3):
    // Broken: merges friends + thread peers only; FORGETS to exclude userId,
    // FORGETS bidirectional blocks (findBlockedBetween),
    // and FORGETS disabled / showActiveStatus=false users (findVisibleEnabledUsers).
    const [friendIds, threadPeerIds] = await Promise.all([
      db.findFriendIds(userId),
      db.findThreadPeerIds(userId),
    ]);
    return [...new Set([...friendIds, ...threadPeerIds])].sort((a, b) =&gt; a - b);
  }

  async function getAudienceCached(userId) {
    // TODO (Task 3):
    // Broken: never reads/writes Redis -&gt; every connect/disconnect hits the DB.
    // Fix: read redis.get(keyOf(userId)); return JSON.parse on hit; on miss call
    // computeAudienceFromDb(userId) and save with redis.setEx(key, AUDIENCE_TTL_SEC, ...).
    return computeAudienceFromDb(userId);
  }

  async function invalidateUsers(userIds) {
    // TODO (Task 3):
    // Delete presence:audience:&lt;id&gt; keys in Redis via redis.del(keys).
    void userIds;
    void redis;
    void keyOf;
  }

  return {
    keyOf,
    computeAudienceFromDb,
    getAudienceCached,
    invalidateFriendship: (userA, userB) =&gt; invalidateUsers([userA, userB]),
    invalidateThread: (participantIds) =&gt; invalidateUsers(participantIds),
    invalidateBlock: (blockerId, blockedId) =&gt; invalidateUsers([blockerId, blockedId]),
  };
}

// ============================================================================
// TASKS 3, 4, 5, 6: Socket.IO Gateway for Presence, Multi-tab, Typing &amp; Read Receipts
// ============================================================================
export function createPresenceGateway(
  port,
  {
    db,
    redis = null,
    adapter = null,
    offlineDebounceMs = 2000,
    useRedisPresence = false,
    typingRateLimit = TYPING_RATE_LIMIT_PER_SEC,
  } = {},
) {
  const io = new Server(port, adapter ? { adapter } : undefined);
  const audienceService = createAudienceService(db, redis);
  let closed = false;

  // Data structures for Tasks 4 &amp; 5
  const onlineUserIds = new Set(); // Broken: stores Set&lt;userId&gt;, no socket ref counting
  const socketsByUser = new Map(); // Map&lt;userId, Set&lt;socketId&gt;&gt;
  const pendingOfflineTimers = new Map(); // Map&lt;userId, Timeout&gt;
  const rateLimiters = new Map(); // Map&lt;socketId, { count, reset }&gt;

  const socketKeyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;

  io.on('connection', async (socket) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    const initialThreads = Array.isArray(socket.handshake.auth?.threads)
      ? socket.handshake.auth.threads
      : [];

    socket.data.userId = userId;
    socket.join(&#96;user:&#36;{userId}&#96;);
    for (const tid of initialThreads) {
      socket.join(&#96;thread:&#36;{tid}&#96;);
    }

    // --- TODO (Tasks 3 &amp; 4): Presence connect ---
    // Bug 1 (Lesson 4.2): freezes audience at connect in socket.data and reuses it on disconnect
    // -&gt; if blocked mid-session, the blocker still receives offline!
    // Bug 2 (Lesson 4.3): no socket reference counting -&gt; 2 tabs emit online twice,
    // closing 1 tab marks offline; no debounce cancel; no Redis SADD/SCARD when useRedisPresence=true.
    socket.data.presenceAudience = await audienceService.getAudienceCached(userId);
    onlineUserIds.add(userId);
    emitPresenceTo(io, socket.data.presenceAudience, {
      userId,
      online: true,
      lastSeen: Date.now(),
    });

    // --- TODO (Task 5 - Lesson 4.4): Typing indicator + Server rate limit ---
    // Broken: NO rate limit -&gt; rogue/buggy client floods 100 events/sec into the room!
    // Fix: cap at typingRateLimit (default 5) events / 1000 ms per socket;
    // silently drop excess events; delete rateLimiters.delete(socket.id) on disconnect.
    socket.on('thread:typing', ({ threadId, isTyping }) =&gt; {
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('thread:typing', {
        threadId,
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    // --- TASK 6 (Lesson 4.5): 3-Level Read Receipts (SENT / DELIVERED / READ) ---
    socket.on('chat:send', async ({ threadId, text }, ack) =&gt; {
      const msg = await db.insertMessage({ threadId, senderId: userId, text });
      if (typeof ack === 'function') {
        ack({ ok: true, messageId: msg.id }); // Level 1: SENT
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:new-message', msg);
    });

    socket.on('chat:new-message-ack', async ({ messageId }) =&gt; {
      const msg = db.getMessage(messageId);
      if (!msg) return;
      await db.upsertDelivery(messageId, userId); // Level 2: DELIVERED
      io.to(&#96;user:&#36;{msg.senderId}&#96;).emit('chat:delivered', {
        messageId,
        userId,
      });
    });

    // TODO (Task 6): Check readReceiptsEnabled before writing/emitting READ in all 3 handlers below!
    socket.on('chat:mark-read', async ({ threadId, messageId }) =&gt; {
      await db.insertMessageSeen(messageId, userId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        messageId,
      });
    });

    socket.on('chat:mark-read-batch', async ({ threadId, messageIds }) =&gt; {
      for (const messageId of messageIds ?? []) {
        await db.insertMessageSeen(messageId, userId);
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read-batch', {
        threadId,
        userId,
        messageIds: messageIds ?? [],
      });
    });

    socket.on('chat:mark-read-watermark', async ({ threadId, lastReadMessageId }) =&gt; {
      await db.upsertThreadReadWatermark(threadId, userId, lastReadMessageId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        lastReadMessageId,
      });
    });

    // --- TODO (Tasks 3 &amp; 4): Presence disconnect ---
    socket.on('disconnect', async (reason) =&gt; {
      if (closed) return;
      void reason;
      void offlineDebounceMs;
      void useRedisPresence;
      void socketKeyOf;
      void typingRateLimit;
      onlineUserIds.delete(userId);
      const lastSeen = Date.now();
      db.updateLastActiveAt(userId, lastSeen);
      emitPresenceTo(io, socket.data.presenceAudience ?? [], {
        userId,
        online: false,
        lastSeen,
      });
    });

    socket.emit('gateway:ready', { userId });
  });

  return {
    io,
    port,
    audienceService,
    socketsByUser,
    rateLimiters,
    async close() {
      closed = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    },
  };
}

// ============================================================================
// TASK 5 (Lesson 4.4): Client Typing Sender (throttle start + debounce stop)
// ============================================================================
export function createTypingSender(
  socket,
  threadId,
  { throttleMs = 3000, stopDebounceMs = 3000 } = {},
) {
  let stopTimer = null;

  return {
    onKeystroke() {
      // TODO (Task 5):
      // Broken: emits isTyping:true on EVERY keystroke (same bug as MessageInput.tsx) -&gt; 60 keys = 60 events!
      // Fix: throttle isTyping:true to at most once per throttleMs; debounce isTyping:false after stopDebounceMs.
      void throttleMs;
      socket.emit('thread:typing', { threadId, isTyping: true });
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() =&gt; {
        socket.emit('thread:typing', { threadId, isTyping: false });
      }, stopDebounceMs);
    },
    onSendOrClear() {
      clearTimeout(stopTimer);
      stopTimer = null;
      socket.emit('thread:typing', { threadId, isTyping: false });
    },
    destroy() {
      clearTimeout(stopTimer);
      stopTimer = null;
    },
  };
}

// ============================================================================
// TASK 5 (Lesson 4.4): Client Typing Receiver (auto-clear timeout)
// ============================================================================
export function createTypingReceiver(socket, { autoClearMs = 3500 } = {}) {
  const typingUsers = new Set();

  const onTyping = ({ userId, isTyping }) =&gt; {
    // TODO (Task 5):
    // Broken: clears userId only when isTyping:false arrives -&gt; if sender tab crashes, indicator sticks forever!
    // Fix: keep Map&lt;userId, Timeout&gt; to auto-clear after autoClearMs of silence.
    void autoClearMs;
    if (isTyping) {
      typingUsers.add(userId);
    } else {
      typingUsers.delete(userId);
    }
  };

  socket.on('thread:typing', onTyping);

  return {
    getTypingUsers() {
      return [...typingUsers].sort((a, b) =&gt; a - b);
    },
    destroy() {
      socket.off('thread:typing', onTyping);
      typingUsers.clear();
    },
  };
}

// ============================================================================
// TASK 6 (Lesson 4.5): Client Read Receipt (visibility guard + batch/watermark)
// ============================================================================
export function createReadReceiptClient(
  socket,
  {
    threadId,
    getVisibilityState = () =&gt; 'visible',
    mode = 'watermark', // 'single' | 'batch' | 'watermark'
    batchIntervalMs = 100,
  } = {},
) {
  const pendingUnread = new Set();

  const onNewMessage = (msg) =&gt; {
    if (msg.threadId !== threadId) return;
    // Level 2: DELIVERED — always ack packet arrival (even if tab is hidden)
    socket.emit('chat:new-message-ack', { messageId: msg.id });

    // TODO (Task 6):
    // Broken (exact bug from messagingStore.ts:1336 on cuongthai.com):
    // marks READ immediately without checking getVisibilityState() === 'visible',
    // and emits per message instead of batch/watermark!
    void getVisibilityState;
    void mode;
    void batchIntervalMs;
    void pendingUnread;
    socket.emit('chat:mark-read', { threadId, messageId: msg.id });
  };

  socket.on('chat:new-message', onNewMessage);

  return {
    onMessageInView(messageId) {
      // TODO (Task 6):
      // Broken: emits chat:mark-read for EVERY message without checking visibility or batching/watermark!
      socket.emit('chat:mark-read', { threadId, messageId });
    },
    onVisibilityChange(nextState) {
      // TODO (Task 6): when switching to 'visible', flush pendingUnread according to mode
      void nextState;
    },
    flush() {
      // TODO (Task 6): flush buffered reads according to mode ('single' | 'batch' | 'watermark')
    },
    destroy() {
      socket.off('chat:new-message', onNewMessage);
      pendingUnread.clear();
    },
  };
}</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all five Sprint 4 incidents before writing any fix</h4>
<p><strong>Why this step:</strong> On a real backend team, never patch blindly before reproducing every symptom with numbers. Running the diagnostic harness on unmodified starter code gives you a baseline for all five Chapter 4 failure classes (<a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-4-5-read-receipt">4.5</a>).</p>
<p><strong>What to do:</strong> Run the command below against unmodified <code>chay/io-lab-4/khoi-dau/</code>, inspect every <code>[LOI]</code> line, then fill out the root-cause table on paper or in a scratch note before moving on.</p>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Expected output (unmodified starter):</strong></p>
<div class="out">=== CHAN DOAN 5 SU CO SPRINT 4 TREN MA KHOI DAU ===
=== NHIEM VU 3: PRESENCE AUDIENCE, REDIS CACHE &amp; CHAN GIUA PHIEN ===
An(7) connect -&gt; online hits: Binh=1 Cuong=1 Dung=1 | Chi(off)=1 Em(stranger)=1 An(self)=1
emitPresenceTo([9,10,12]) JSON.stringify calls = 1
Cache MISS -&gt; aud=[9,10,11,12,13] dbQueries=2 ttl=-2
Cache HIT  -&gt; aud=[9,10,11,12,13] dbQueries=4 (tang 2 truy van)
Invalidate ket ban (7,14): truoc=true | sau: aud7_co_14=true aud14_co_7=true
Binh(9) chan An(7) giua phien -&gt; An disconnect -&gt; offline hits: Binh=1 Cuong=1 Dung=1 Em=1
  [LOI] ro presence cho nguoi ngoai audience / tat status / chinh minh: {"An":1,"Binh":1,"Cuong":1,"Chi":1,"Dung":1,"Em":1}
  [LOI] computeAudienceFromDb sai: aud=[9,10,11,12,13], dbQueries=2
  [LOI] Redis cache TTL sai: ttl=-2 (can ~300)
  [LOI] Redis cache HIT van cham DB: queriesAfterHit=4 (phai giu nguyen 4)
  [LOI] cache khong phuc vu ban cu truoc khi invalidate
  [LOI] chan giua phien bi ro offline hoac thieu nguoi nhan: {"Binh":1,"Cuong":1,"Dung":1,"Em":1}
KET QUA NHIEM VU 3: FAIL

=== NHIEM VU 4: NHIEU TAB, DEBOUNCE &amp; CUM 2 WORKER REDIS ===
4a Single worker: mo 2 tab -&gt; online=2 | dong tab 2 -&gt; offline=1 | dong tab 1 -&gt; offline=2 (hasLastSeen=true)
4a Debounce transport close: chop 150ms -&gt; offline=1 dupOnline=1 | rot han -&gt; truocDebounce=1 sauDebounce=1
4b 2 worker (Redis): mo W1+W2 -&gt; online=2 SCARD=0 TTL_set=false | dong tab W1 -&gt; offline=1 SCARD=0 fetchSockets=1
4b Worker 2 kill -9: SCARD=0 (mo coi cho TTL) vs W1 fetchSockets=0 (tu lanh)
  [LOI] mo 2 tab phat online 2 lan (phai la 1)
  [LOI] dong 1/2 tab van phat offline (1)
  [LOI] dong tab cuoi sai: offline=2, hasLastSeen=true
  [LOI] chop mang 150ms van nhay presence: offline=1, dupOnline=1
  [LOI] debounce transport close sai: truoc=1 (phai 0), sau=1 (phai 1)
  [LOI] 2-worker Redis SADD/SCARD/EXPIRE sai: online=2, scard=0, ttl=-2
  [LOI] dong tab W1 (W2 con mo) sai: offline=1, scard=0, fetchSockets=1
  [LOI] sau kill -9 W2: scard=0 (ky vong 1 mo coi), fetchSockets=0 (ky vong 0)
KET QUA NHIEM VU 4: FAIL

=== NHIEM VU 5: TYPING INDICATOR (THROTTLE, AUTO-CLEAR, RATE LIMIT) ===
5a 60 phim (thread 10 nguoi): server nhan=61 | goi toi 9 nguoi=549
5b Mat goi stop (tab chet dot ngot): dang go=[30] -&gt; sau 400ms=[30]
5c Burst 100 su kien typing -&gt; goi toi 9 nguoi=900 (gioi han 5/s = 45) | rateLimiters: truoc=0 -&gt; sau=0
  [LOI] 60 phim van ban qua nhieu goi: serverIn=61 (ky vong &lt;=5), rx9=549 (ky vong &lt;=45)
  [LOI] auto-clear hong: lucDangGo=[30], sau400ms=[30] (phai [])
  [LOI] rate limit 5/s sai: 100 burst phat toi 9 nguoi = 900 goi (phai la 5*9 = 45)
  [LOI] rateLimiters chua don khi disconnect: truoc=0, sau=0
KET QUA NHIEM VU 5: FAIL

=== NHIEM VU 6: READ RECEIPT 3 MUC, TAB AN, WATERMARK &amp; OPT-OUT ===
6a Tin #1 khi tab Ha AN: SENT=true DELIVERED=1 READ=1 -&gt; mo tab visible: READ=1 (id=1)
6b 50 tin | single:    up=50 db=50 down=50
6b 50 tin | batch 5x10: up=50 db=50 down=50
6b 50 tin | watermark: up=50 db=50 down=50
6c Tat readReceiptsEnabled: SENT=true DELIVERED=1 READ=2 dbReadWrites=2
  [LOI] BUG TAB AN: tab dang hidden nhung van phat READ (1)
  [LOI] che do batch (5 lo x 10) sai: {"eventsUp":50,"dbWrites":50,"eventsToSender":50} (ky vong 5/50/5)
  [LOI] che do watermark (50 tin) sai: {"eventsUp":50,"dbWrites":50,"eventsToSender":50} (ky vong 1/1/1)
  [LOI] tat readReceiptsEnabled van ro READ: deliv=1, read=2, dbWrites=2
KET QUA NHIEM VU 6: FAIL

=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS (4 nhiem vu DANG HONG) ===</div>
<p><strong>Fill in this diagnostic table and answer the 3 questions yourself before proceeding</strong> (check your answers against the Reference solution only after finishing):</p>
<table><thead><tr><th>Observed symptom in output</th><th>Chapter 4 lesson</th><th>Exact broken function &amp; line in <code>presence-gateway.mjs</code></th></tr></thead><tbody><tr><td><code>Chi(off)=1 Em(stranger)=1 An(self)=1</code> and <code>ttl=-2</code></td><td>?</td><td>?</td></tr><tr><td><code>Binh(9) chan An(7) giua phien -&gt; Binh=1</code></td><td>?</td><td>?</td></tr><tr><td><code>dong tab 2 -&gt; offline=1</code> and <code>dong tab W1 -&gt; offline=1</code></td><td>?</td><td>?</td></tr><tr><td><code>60 phim -&gt; 549 goi</code>, <code>sau 400ms=[30]</code>, <code>100 burst -&gt; 900 goi</code></td><td>?</td><td>?</td></tr><tr><td><code>tab Ha AN -&gt; READ=1</code> and <code>watermark: up=50 db=50 down=50</code></td><td>?</td><td>?</td></tr></tbody></table>
<p><strong>Diagnostic questions (write short 1–2 sentence answers before coding):</strong></p>
<ol>
<li>In Task 3's diagnostic output, why does <code>emitPresenceTo([9,10,12]) JSON.stringify calls = 1</code> already equal <code>1</code> even though <code>emitPresenceTo</code> is broken?</li>
<li>In Task 4's diagnostic output, why does <code>Worker 2 kill -9</code> print <code>SCARD=0</code> instead of the expected orphan count <code>SCARD=1</code>?</li>
<li>In Task 5c's diagnostic output, why does <code>rateLimiters</code> show <code>truoc=0 -&gt; sau=0</code> on starter code, whereas the passing output expects <code>truoc=2 -&gt; sau=1</code>?</li>
</ol>
<p><strong>Done when:</strong> You have run <code>kiem-thu.mjs diagnose</code>, observed <code>0/4 nhiem vu PASS</code>, mapped all 5 rows above to their exact broken function and line in <code>presence-gateway.mjs</code>, and written answers to the 3 diagnostic questions.</p>

<h4>Task 2 — Write a standalone script to measure the O(N²) presence storm live</h4>
<p><strong>Why this step:</strong> Seeing a formula on a slide is easy to forget; watching <code>io.emit</code> jump from 210 to 820 packets when N merely doubles from 20 to 40 — and watching <code>JSON.stringify</code> drop 4× when you pass an array of rooms to <code>io.to(rooms).emit()</code> instead of looping <code>io.to('user:' + v).emit()</code> — makes <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Lesson 4.1</a> unforgettable.</p>
<p><strong>What to do:</strong> Create a new file <code>chay/io-lab-4/khoi-dau/do-bao-presence.mjs</code> running on port <code>19178</code>. For both <code>N = 20</code> and <code>N = 40</code> (where each user <code>u</code> has 4 symmetric ring friends: <code>u±1, u±2 mod N</code>), connect all N clients one after another (simulating a deploy reconnect) under three modes:</p>
<ol>
<li><code>naive</code>: <code>io.emit('presence:update', payload)</code> — predict packet count <code>N(N+1)/2</code> before running!</li>
<li><code>loop-to</code>: loop <code>for (const peer of audience) io.to(&#96;user:&#36;{peer}&#96;).emit(...)</code> — predict packet count <code>N × 4 / 2</code> and <code>JSON.stringify</code> count <code>4N</code>!</li>
<li><code>batch-to</code>: single call <code>io.to(rooms).emit('presence:update', payload)</code> — predict packet count <code>N × 4 / 2</code> and <code>JSON.stringify</code> count <code>N</code> (1 per emit)!</li>
</ol>
<p><strong>Measurement protocol (follow these 5 rules so your counts match <code>210 / 40</code> and <code>20 / 80 / 20</code> exactly):</strong></p>
<ul>
<li><strong>Fresh server per mode &amp; sequential connects:</strong> Spin up a brand-new <code>new Server(19178)</code> for each <code>(mode, N)</code> run, close all clients and the server inside <code>finally</code> (wait ~40 ms before reusing the port), and connect clients <code>u = 0 .. N-1</code> strictly one after another with <code>transports: ['websocket']</code>, <code>reconnection: false</code>, <code>forceNew: true</code>, and <code>auth: { userId: u }</code>.</li>
<li><strong>Join → emit → <code>joined</code> handshake:</strong> Inside <code>io.on('connection', (socket) =&gt; ...)</code>, call <code>socket.join(&#96;user:&#36;{u}&#96;)</code> <em>before</em> emitting <code>presence:update</code> (wrapping <code>JSON.stringify</code> in <code>try / finally</code> around only the emit block), then call <code>socket.emit('joined')</code>. The client loop must register its <code>presence:update</code> listener and <code>await</code> <code>c.once('joined', ...)</code> before connecting user <code>u + 1</code>.</li>
<li><strong>Every client listens to <code>presence:update</code> (including self):</strong> Increment <code>totalPacketsReceived</code> on every received <code>presence:update</code> event. Because user <code>u</code> has already joined before <code>io.emit</code> runs, <code>naive</code> delivers to all <code>u + 1</code> connected sockets (including <code>u</code> itself), yielding <code>1 + 2 + ... + N = N(N+1)/2</code>.</li>
<li><strong>Definition of <code>stranger_or_self</code>:</strong> For each client <code>u</code>, store <code>peers = new Set(audienceOf(u, N))</code>. Whenever a received payload <code>p</code> satisfies <code>!peers.has(p.userId)</code> (either a stranger or self-echo <code>p.userId === u</code>), increment <code>strangerPackets</code> (<code>stranger_or_self</code>).</li>
<li><strong>Settle window before reading totals:</strong> After the last client receives <code>joined</code>, wait ~80 ms (<code>await wait(80)</code>) so all in-flight WebSocket frames finish arriving before reading the counters.</li>
</ul>
<pre><code class="language-bash"># Write chay/io-lab-4/khoi-dau/do-bao-presence.mjs, then run:
node chay/io-lab-4/khoi-dau/do-bao-presence.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== DO BAO PRESENCE KHI DEPLOY RECONNECT (audience = 4) ===
N=20 | io.emit (O(N^2)):   packets= 210 (ly thuyet 210) | stranger_or_self= 170 | JSON.stringify=20
N=20 | loop io.to(user):   packets=  40 (ly thuyet 40)  | stranger_or_self=   0 | JSON.stringify=80
N=20 | io.to([rooms]):     packets=  40 (ly thuyet 40)  | stranger_or_self=   0 | JSON.stringify=20 | giam 5.3x
N=40 | io.emit (O(N^2)):   packets= 820 (ly thuyet 820) | stranger_or_self= 740 | JSON.stringify=40
N=40 | loop io.to(user):   packets=  80 (ly thuyet 80)  | stranger_or_self=   0 | JSON.stringify=160
N=40 | io.to([rooms]):     packets=  80 (ly thuyet 80)  | stranger_or_self=   0 | JSON.stringify=40 | giam 10.3x</div>
<p>Notice what happens when N doubles (20 → 40): <code>io.emit</code> jumps ~4× (210 → 820, with 740 wasted stranger/self packets), while <code>io.to([rooms])</code> merely doubles (40 → 80, zero stranger leakage, only 40 <code>JSON.stringify</code> calls vs 160 for looping). At N = 10,000 with 30 friends, that is ~50,000,000 packets vs ~150,000 packets! Also think: why does "just stop emitting disconnect" NOT fix this? Because the storm you just measured had <em>zero</em> disconnect emits (just like a real <code>kill -9</code> deploy) and is still O(N²).</p>
<p><strong>Done when:</strong> Your self-written <code>do-bao-presence.mjs</code> prints exact packet counts <code>210/40/40</code> (N=20) and <code>820/80/80</code> (N=40), <code>stranger_or_self=0</code> for both audience modes, <code>JSON.stringify</code> counts <code>20/80/20</code> and <code>40/160/40</code>, closes the server cleanly, and exits with code <code>0</code>.</p>

<h4>Task 3 — Fix targeted presence, Redis audience cache, privacy filters, and mid-session block leaks</h4>
<p><strong>Why this step:</strong> Combines <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Lesson 4.1</a> and <a href="/courses/socket-io/learn?lessonSlug=io-4-2-audience">Lesson 4.2</a> (plus cache-aside fundamentals from <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> and <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4</a>). Presence is both a scalability bottleneck and private user data.</p>
<p><strong>What to do:</strong> Skim <code>chay/io-lab-4/khoi-dau/store.mjs</code> first (or use the quick-reference API table below so you know which helpers return an Array vs a <code>Set&lt;number&gt;</code> vs a synchronous object), then open <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code> and implement:</p>
<table><thead><tr><th>Method in <code>store.mjs</code></th><th>Arguments</th><th>Return type</th><th>Role</th></tr></thead><tbody><tr><td><code>db.findFriendIds(userId)</code></td><td><code>userId: number</code></td><td><code>Promise&lt;number[]&gt;</code></td><td>All friend IDs of <code>userId</code></td></tr><tr><td><code>db.findThreadPeerIds(userId)</code></td><td><code>userId: number</code></td><td><code>Promise&lt;number[]&gt;</code></td><td>Other users sharing ≥ 1 thread with <code>userId</code></td></tr><tr><td><code>db.findBlockedBetween(userId, candidateIds)</code></td><td><code>userId: number, candidateIds: number[]</code></td><td><code>Promise&lt;Set&lt;number&gt;&gt;</code></td><td>Candidates blocked in either direction (check with <code>.has(id)</code>)</td></tr><tr><td><code>db.findVisibleEnabledUsers(candidateIds)</code></td><td><code>candidateIds: number[]</code></td><td><code>Promise&lt;Set&lt;number&gt;&gt;</code></td><td>Candidates with <code>enabled &amp;&amp; showActiveStatus</code> (check with <code>.has(id)</code>)</td></tr><tr><td><code>db.getUser(userId)</code></td><td><code>userId: number</code></td><td><code>User | null</code> (sync)</td><td>User record incl. <code>readReceiptsEnabled</code> (used in Task 6)</td></tr><tr><td><code>db.updateLastActiveAt(userId, ts)</code></td><td><code>userId: number, ts: number</code></td><td><code>void</code> (sync)</td><td>Updates <code>lastActiveAt</code> on offline (used in Task 4)</td></tr></tbody></table>
<ol>
<li><strong><code>emitPresenceTo(io, audience, payload)</code>:</strong> Return early if <code>audience</code> is empty; build <code>rooms = audience.map((uid) =&gt; &#96;user:&#36;{uid}&#96;)</code>; call <code>io.to(rooms).emit('presence:update', payload)</code> once.</li>
<li><strong><code>computeAudienceFromDb(userId)</code>:</strong> Round 1 in parallel: <code>findFriendIds(userId)</code> and <code>findThreadPeerIds(userId)</code> → deduplicate and remove <code>userId</code>. If empty return <code>[]</code>. Round 2 in parallel: <code>findBlockedBetween(userId, candidates)</code> and <code>findVisibleEnabledUsers(candidates)</code> → keep only IDs present in <code>visibleEnabledSet</code> and absent from <code>blockedSet</code>, sorted ascending.</li>
<li><strong><code>getAudienceCached(userId)</code> &amp; <code>invalidateUsers(userIds)</code>:</strong> Implement Redis cache-aside on key <code>presence:audience:&lt;userId&gt;</code> with <code>redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh))</code> (TTL = 300s). In <code>invalidateUsers</code>, deduplicate IDs and call <code>redis.del(keys)</code> so friendship, thread, and block mutations invalidate all affected users immediately.</li>
<li><strong>Fix mid-session block leak on disconnect:</strong> Stop reading stale <code>socket.data.presenceAudience</code> on disconnect; instead call <code>await audienceService.getAudienceCached(userId)</code> on disconnect so any mid-session <code>blockUser + invalidateBlock</code> excludes the blocker immediately!</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 3: PRESENCE AUDIENCE, REDIS CACHE &amp; CHAN GIUA PHIEN ===
An(7) connect -&gt; online hits: Binh=1 Cuong=1 Dung=1 | Chi(off)=0 Em(stranger)=0 An(self)=0
emitPresenceTo([9,10,12]) JSON.stringify calls = 1
Cache MISS -&gt; aud=[9,10,12] dbQueries=4 ttl=290..300s
Cache HIT  -&gt; aud=[9,10,12] dbQueries=4 (tang 0 truy van)
Invalidate ket ban (7,14): truoc=false | sau: aud7_co_14=true aud14_co_7=true
Binh(9) chan An(7) giua phien -&gt; An disconnect -&gt; offline hits: Binh=0 Cuong=1 Dung=1 Em=0
KET QUA NHIEM VU 3: PASS</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 3</code> prints <code>KET QUA NHIEM VU 3: PASS</code> — strangers, self, disabled accounts (<code>Khoa 13</code>), and hidden-status accounts (<code>Chi 11</code>) get 0 hits; cache HIT adds 0 DB queries; and Binh gets <code>0</code> offline events after blocking An mid-session.</p>

<h4>Task 4 — Fix multi-tab reference counting, disconnect debounce, and 2-worker Redis presence</h4>
<p><strong>Why this step:</strong> Applies <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Lesson 4.3</a> (multi-tab ref counting, <code>lastSeen</code>, Redis Sets — see <a href="/courses/redis/learn?lessonSlug=rd-4-2-set">Redis 4.2</a> and <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Redis 2.2</a>) together with disconnect reason handling from <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">Lesson 1.2</a>.</p>
<p><strong>What to do:</strong> In <code>createPresenceGateway()</code> inside <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>:</p>
<ol>
<li><strong>Replace <code>onlineUserIds</code> with reference counting:</strong> Write helpers <code>addSocketRef(userId, socketId)</code>, <code>removeSocketRef(userId, socketId)</code>, and <code>currentSocketCount(userId)</code>.
  <ul>
  <li>When <code>useRedisPresence</code> is <code>false</code>: use local <code>socketsByUser</code> (<code>Map&lt;userId, Set&lt;socketId&gt;&gt;</code>), deleting the map entry when the Set reaches size 0.</li>
  <li>When <code>useRedisPresence</code> is <code>true</code>: use Redis key <code>presence:sockets:&lt;userId&gt;</code> with <code>redis.sAdd(key, socketId)</code>, <code>redis.expire(key, PRESENCE_SOCKET_TTL_SEC)</code> (3600s backup TTL), <code>redis.sRem(key, socketId)</code>, and <code>redis.sCard(key)</code>.</li>
  </ul>
</li>
<li><strong>Connect transition &amp; debounce cancellation:</strong> If <code>pendingOfflineTimers.has(userId)</code>, clear and delete that timer (record <code>cancelledPendingOffline = true</code>). Emit <code>online: true</code> ONLY when <code>activeCount === 1 &amp;&amp; !cancelledPendingOffline</code> (if you just cancelled a pending debounce timer, the user never appeared offline, so do not emit a duplicate <code>online: true</code>).</li>
<li><strong>Disconnect debounce, <code>lastSeen</code> &amp; <code>closed</code> shutdown guard:</strong> Starter code already declares <code>let closed = false</code> (flipped to <code>true</code> inside <code>close()</code>). Guard the start of <code>disconnect</code>, the start of <code>emitOfflineNow</code>, and <strong>right after every <code>await</code> on Redis</strong> (<code>removeSocketRef</code>, <code>currentSocketCount</code>, <code>getAudienceCached</code>) with <code>if (closed) return;</code> so async disconnect callbacks firing during server shutdown never call an already-closed Redis client (avoiding <code>ClientClosedError</code>). After decrementing, if <code>remaining &gt; 0</code>, return immediately (another tab is still open). Otherwise check <code>willReconnect = (reason === 'transport close' || reason === 'ping timeout')</code>. If <code>willReconnect &amp;&amp; offlineDebounceMs &gt; 0</code>, schedule a timer for <code>offlineDebounceMs</code> that re-checks <code>currentSocketCount(userId) === 0</code> before calling <code>emitOfflineNow(userId)</code>. Otherwise (intentional close like <code>client namespace disconnect</code>), call <code>emitOfflineNow(userId)</code> immediately. Inside <code>emitOfflineNow(userId)</code>, stamp <code>lastSeen = Date.now()</code>, call <code>db.updateLastActiveAt(userId, lastSeen)</code>, fetch fresh audience via <code>getAudienceCached(userId)</code>, and emit <code>{ userId, online: false, lastSeen }</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 4: NHIEU TAB, DEBOUNCE &amp; CUM 2 WORKER REDIS ===
4a Single worker: mo 2 tab -&gt; online=1 | dong tab 2 -&gt; offline=0 | dong tab 1 -&gt; offline=1 (hasLastSeen=true)
4a Debounce transport close: chop 150ms -&gt; offline=0 dupOnline=0 | rot han -&gt; truocDebounce=0 sauDebounce=1
4b 2 worker (Redis): mo W1+W2 -&gt; online=1 SCARD=2 TTL_set=true | dong tab W1 -&gt; offline=0 SCARD=1 fetchSockets=1
4b Worker 2 kill -9: SCARD=1 (mo coi cho TTL) vs W1 fetchSockets=0 (tu lanh)
KET QUA NHIEM VU 4: PASS</div>
<p>Look closely at the last line of the output — it reproduces the exact cluster crash experiment from Lesson 4.3: when Worker 2 is killed with a real OS <code>SIGKILL</code> while holding Tab B, Redis <code>SCARD presence:sockets:7</code> stays <code>1</code> (an orphan entry rescued only by the 3600s TTL backup), while <code>w1.io.in('user:7').fetchSockets()</code> returns <code>0</code> immediately because the dead worker no longer subscribes in Redis!</p>
<div class="callout warn"><p><strong>Important limitation of setting <code>EXPIRE 3600</code> only at <code>SADD</code> time:</strong> In this lab, <code>redis.expire(key, 3600)</code> runs only when a socket connects and is never renewed while the tab stays alive. In production, if Tab 1 stays open longer than 1 hour, Redis expires <code>presence:sockets:&lt;uid&gt;</code> even though the user is still online: opening Tab 2 then sees <code>SCARD = 1</code> and emits a duplicate <code>online: true</code>, and closing Tab 2 drops <code>SCARD</code> to <code>0</code> and falsely broadcasts <code>online: false</code> while Tab 1 is still open! Production systems solve this by refreshing <code>EXPIRE</code> periodically (every 30–60s via a timer or on Engine.IO's <code>socket.conn.on('heartbeat', ...)</code> / ping) — see <strong>Extra challenge #3</strong>.</p></div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 4</code> prints <code>KET QUA NHIEM VU 4: PASS</code> across all four lines (single-worker multi-tab, <code>transport close</code> debounce, 2-worker Redis ref counting, and <code>kill -9</code> orphan vs <code>fetchSockets()</code> observation).</p>

<h4>Task 5 — Fix typing indicators: sender throttle/debounce, receiver auto-clear, and server rate limit</h4>
<p><strong>Why this step:</strong> Applies <a href="/courses/socket-io/learn?lessonSlug=io-4-4-typing">Lesson 4.4</a> (and connects to <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">Lesson 1.5 ephemeral state</a> and <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 rate limiting</a>). A typing indicator needs two independent client fixes (cost vs correctness) plus a server security backstop against abusive clients.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>, fix all three pieces:</p>
<ol>
<li><strong><code>createTypingSender()</code>:</strong> Track <code>lastEmitAt</code> and <code>isCurrentlyTyping</code>. In <code>onKeystroke()</code>, emit <code>isTyping: true</code> ONLY when <code>!isCurrentlyTyping || now - lastEmitAt &gt;= throttleMs</code> (leading-edge <strong>throttle</strong>). Reset <code>stopTimer</code> to emit <code>isTyping: false</code> after <code>stopDebounceMs</code> of silence (trailing-edge <strong>debounce</strong>). In <code>onSendOrClear()</code>, clear timer and emit <code>isTyping: false</code> immediately if currently typing.</li>
<li><strong><code>createTypingReceiver()</code>:</strong> Keep <code>typingTimers = new Map()</code> alongside <code>typingUsers = new Set()</code>. On <code>isTyping: true</code>, add <code>userId</code> and reset a <code>setTimeout</code> for <code>autoClearMs</code> that deletes <code>userId</code> even if <code>isTyping: false</code> never arrives. On <code>isTyping: false</code>, cancel the timer and delete <code>userId</code> immediately. Clean up all timers in <code>destroy()</code>.</li>
<li><strong>Server handler <code>thread:typing</code> in <code>createPresenceGateway()</code>:</strong> Keep zero typing state on the server. Add a per-socket fixed-window rate limiter in <code>rateLimiters</code> (<code>{ count, reset: now + 1000 }</code>): if <code>now &gt; bucket.reset</code> reset the window; increment <code>bucket.count</code>; if <code>bucket.count &gt; typingRateLimit</code> (5), silently return! And delete <code>rateLimiters.delete(socket.id)</code> inside <code>socket.on('disconnect')</code> so disconnected sockets never leak memory.</li>
</ol>
<p><em>Note on test timing:</em> Production defaults remain <code>throttleMs = 3000</code>, <code>stopDebounceMs = 3000</code>, <code>autoClearMs = 3500</code>. The automated harness scales the clock down 6× (<code>500 / 350 / 400 ms</code>, 60 chars at 20 ms/key) so the test runs in ~2 seconds with the exact same ratio: <code>61 → 4</code> server events and <code>549 → 36</code> broadcast packets.</p>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== NHIEM VU 5: TYPING INDICATOR (THROTTLE, AUTO-CLEAR, RATE LIMIT) ===
5a 60 phim (thread 10 nguoi): server nhan=4 | goi toi 9 nguoi=36
5b Mat goi stop (tab chet dot ngot): dang go=[30] -&gt; sau 400ms=[]
5c Burst 100 su kien typing -&gt; goi toi 9 nguoi=45 (gioi han 5/s = 45) | rateLimiters: truoc=2 -&gt; sau=1
KET QUA NHIEM VU 5: PASS</div>
<p><strong>Why does <code>rateLimiters</code> print <code>truoc=2 -&gt; sau=1</code> (when Task 1 diagnose showed <code>0 -&gt; 0</code>)?</strong> On unmodified starter code, <code>thread:typing</code> never inserts anything into <code>rateLimiters</code>, so it prints <code>0 -&gt; 0</code>. Once rate limiting is added, check 5c runs on the same gateway while User 20 from check 5a is still connected — so <code>truoc=2</code> holds <em>both</em> User 20's bucket and the attacker socket's bucket. When the attacker disconnects, calling <code>rateLimiters.delete(socket.id)</code> drops the size to <code>sau=1</code> (PASS); if you forget <code>delete</code>, it stays <code>truoc=2 -&gt; sau=2</code> (FAIL).</p>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 5</code> prints <code>KET QUA NHIEM VU 5: PASS</code> — 60 keystrokes drop from 549 to 36 packets (~15× reduction), lost stop auto-clears from <code>[30]</code> to <code>[]</code>, and 100 burst events cap strictly at <code>45</code> packets with rate-limiter cleanup verified.</p>

<h4>Task 6 — Fix 3-level read receipts, hidden-tab guard, thread watermark, and opt-out — then run full acceptance</h4>
<p><strong>Why this step:</strong> Applies <a href="/courses/socket-io/learn?lessonSlug=io-4-5-read-receipt">Lesson 4.5</a> (and connects to <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-2-tin-cay">Networking 4.2 ACK</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-1-insert">PostgreSQL 4.1 UPSERT</a>). Confusing DELIVERED with READ breaks user trust; emitting one read event per message explodes DB write cost at scale.</p>
<p><strong>What to do:</strong> In <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>:</p>
<ol>
<li><strong>Server opt-out enforcement:</strong> At the top of <code>chat:mark-read</code>, <code>chat:mark-read-batch</code>, and <code>chat:mark-read-watermark</code>, check <code>const u = db.getUser(userId); if (!u?.readReceiptsEnabled) return;</code>. Leave <code>chat:send</code> (SENT) and <code>chat:new-message-ack</code> (DELIVERED) unaffected.</li>
<li><strong>Client visibility guard &amp; three flush modes in <code>createReadReceiptClient()</code>:</strong> Inside <code>createReadReceiptClient()</code> (alongside the starter's <code>pendingUnread</code> Set), declare two internal variables — <code>const readBuffer = new Set()</code> (for <code>'batch'</code> mode) and <code>let maxReadMessageId = null</code> (for <code>'watermark'</code> mode) — plus an internal helper function <code>recordVisibleRead(messageId)</code> to route visible reads according to <code>mode</code>:
  <ul>
  <li>Inside <code>onNewMessage(msg)</code>: ALWAYS emit <code>chat:new-message-ack</code> (DELIVERED). Check <code>getVisibilityState() === 'visible'</code>: if visible, record the read via <code>recordVisibleRead(msg.id)</code>; if hidden, store <code>msg.id</code> in <code>pendingUnread</code> and do NOT emit any read event!</li>
  <li>In <code>onMessageInView(messageId)</code>: same visibility check — record only if visible, else queue in <code>pendingUnread</code>.</li>
  <li>In <code>onVisibilityChange(nextState)</code>: when <code>nextState === 'visible'</code>, drain <code>pendingUnread</code> into <code>recordVisibleRead(id)</code>.</li>
  <li>In <code>recordVisibleRead(id)</code> and <code>flush()</code>:
    <ul>
    <li><code>'single'</code>: immediately emit <code>chat:mark-read</code> per message.</li>
    <li><code>'batch'</code>: add to <code>readBuffer</code>; <code>flush()</code> emits one <code>chat:mark-read-batch</code> with sorted <code>messageIds</code>.</li>
    <li><code>'watermark'</code>: keep only <code>maxReadMessageId = Math.max(...)</code>; <code>flush()</code> emits one <code>chat:mark-read-watermark</code> with <code>{ threadId, lastReadMessageId }</code>.</li>
    </ul>
  </li>
  <li>Run an interval timer (<code>batchIntervalMs</code>) for <code>'batch'</code> and <code>'watermark'</code> modes, and clear it in <code>destroy()</code>.</li>
  </ul>
</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-4/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output (Task 6):</strong></p>
<div class="out">=== NHIEM VU 6: READ RECEIPT 3 MUC, TAB AN, WATERMARK &amp; OPT-OUT ===
6a Tin #1 khi tab Ha AN: SENT=true DELIVERED=1 READ=0 -&gt; mo tab visible: READ=1 (id=1)
6b 50 tin | single:    up=50 db=50 down=50
6b 50 tin | batch 5x10: up=5 db=50 down=5
6b 50 tin | watermark: up=1 db=1 down=1
6c Tat readReceiptsEnabled: SENT=true DELIVERED=1 READ=0 dbReadWrites=0
KET QUA NHIEM VU 6: PASS</div>
<p><strong>Expected output (Full acceptance):</strong></p>
<div class="out">[PASS] Nhiem vu 3 (Presence Audience &amp; Redis Cache)
[PASS] Nhiem vu 4 (Multi-tab, Debounce &amp; 2-Worker Redis)
[PASS] Nhiem vu 5 (Typing Throttle, Auto-clear &amp; Rate Limit)
[PASS] Nhiem vu 6 (Read Receipt 3 muc, Watermark &amp; Opt-out)
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p>Study row <code>6b</code> carefully: batching 5×10 cuts socket events 10× (<code>50 → 5</code>), yet <strong>per-message DB writes stay 50</strong>! Switching to a single per-thread watermark (<code>MessageRead(threadId, userId, lastReadMessageId)</code>) cuts all three dimensions — client events, DB writes, and sender notifications — from <code>50</code> down to <code>1</code>.</p>
<p><strong>Done when:</strong> Both <code>kiem-thu.mjs 6</code> and <code>kiem-thu.mjs all</code> exit with code <code>0</code> and print <code>4/4 nhiem vu PASS</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Freezing <code>socket.data.presenceAudience</code> at connect time (or forgetting to invalidate both users on block).</strong> Caching the audience on the socket object looks convenient because disconnect needs zero lookups. The hidden cost is a privacy breach: if Binh blocks An mid-session, An's disconnect handler still emits <code>{ userId: 7, online: false }</code> to Binh! Even with Redis cache-aside, if you only delete <code>presence:audience:9</code> (the blocker) and forget <code>presence:audience:7</code> (the blocked user), An's cached list still contains Binh for up to 5 minutes. Fix: invalidate <em>both</em> users on every friend/block change and fetch the cached audience fresh on disconnect.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Debouncing typing on the server instead of the client, OR omitting receiver auto-clear because you have an explicit stop event.</strong> Server-side typing debounce still lets every client hammer the server on every keystroke (only broadcast shrinks, receive CPU/bandwidth stays 100%). Conversely, client-side throttle saves cost, but if a user closes their laptop lid mid-sentence, <code>isTyping: false</code> never fires and every receiver's UI shows "typing..." forever unless receivers run their own auto-clear timer. You need <em>all three</em>: client throttle/debounce (cost), receiver auto-clear (correctness), and server rate limit (security against abusive clients).</p></div>
<ul>
<li><strong>Emitting a duplicate <code>online: true</code> when cancelling a disconnect debounce timer:</strong> <em>Symptom:</em> <code>chop 150ms -&gt; offline=0 dupOnline=1</code> in Task 4a. <em>Cause:</em> User 7's socket count dropped to 0, started the debounce timer (no offline emitted), then reconnected within 150ms so <code>activeCount === 1</code> triggered <code>online: true</code> again. <em>Fix:</em> Track <code>cancelledPendingOffline = true</code> when clearing a pending timer and emit <code>online: true</code> only when <code>activeCount === 1 &amp;&amp; !cancelledPendingOffline</code>.</li>
<li><strong>Forgetting <code>if (closed) return</code> at the top of <code>disconnect</code> and after every <code>await</code> on Redis:</strong> <em>Symptom:</em> Unhandled <code>ClientClosedError: The client is closed</code> right as a test finishes and tears down the server. <em>Cause:</em> Closing the gateway disconnects remaining sockets asynchronously, so a <code>disconnect</code> handler can start — or resume after <code>await removeSocketRef(...)</code> / <code>await getAudienceCached(...)</code> — after <code>close()</code> sets <code>closed = true</code> and the test has closed Redis. <em>Fix:</em> Guard with <code>if (closed) return</code> at the start of <code>disconnect</code> and <code>emitOfflineNow</code>, and immediately after every Redis <code>await</code>.</li>
<li><strong>Forgetting <code>rateLimiters.delete(socket.id)</code> on <code>disconnect</code>:</strong> <em>Symptom:</em> Once rate limiting is implemented, Task 5c reports <code>rateLimiters: truoc=2 -&gt; sau=2</code> (where <code>truoc=2</code> holds both User 20 from 5a and the attacker socket from 5c; forgetting <code>delete</code> leaves <code>sau=2</code> instead of <code>1</code>), and long-running servers leak RAM on every reconnect. <em>Cause:</em> Every socket ID stays in the Map forever. <em>Fix:</em> Always delete per-socket state in <code>socket.on('disconnect')</code>.</li>
<li><strong>Testing <code>visibilityState</code> only on <code>onMessageInView</code> and forgetting <code>onNewMessage</code>:</strong> <em>Symptom:</em> Task 6a fails with <code>BUG TAB AN: READ=1</code>. <em>Cause:</em> Starter <code>onNewMessage</code> emits <code>chat:mark-read</code> unconditionally whenever a packet arrives for the open thread (the exact bug at <code>messagingStore.ts:1336</code>). <em>Fix:</em> Emit <code>chat:new-message-ack</code> (DELIVERED) unconditionally, but emit READ only when <code>getVisibilityState() === 'visible'</code>.</li>
<li><strong>Assuming Redis <code>SCARD</code> self-heals on worker crash — or setting <code>EXPIRE 3600</code> only once on <code>SADD</code>:</strong> <em>Symptom:</em> (1) After Worker 2 crashes with <code>kill -9</code>, a user stays permanently "online" if you omit <code>EXPIRE</code>. (2) Conversely, if you only call <code>EXPIRE 3600</code> at connect time and never refresh it, any single tab open &gt; 1 hour lets the key expire while the user is still online — opening a 2nd tab emits a duplicate <code>online: true</code> (<code>SCARD=1</code>) and closing that 2nd tab falsely emits <code>online: false</code> (<code>SCARD=0</code>) even though Tab 1 is still alive! <em>Cause:</em> A killed process never calls <code>SREM</code>, and Redis TTL does not auto-extend on an idle live socket. <em>Fix:</em> Pair <code>SADD</code> with <code>EXPIRE</code> AND refresh the TTL periodically (every 30–60s or on Engine.IO <code>heartbeat</code>/ping) for live sockets; use <code>io.in(&#96;user:&#36;{uid}&#96;).fetchSockets()</code> when you need dead workers dropped immediately.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task on your own first. Open hints one layer at a time only if stuck.</p>
<details><summary>Hint 1 — Mental model and architecture direction</summary>
<ul>
<li><strong>Task 2:</strong> Wrap <code>JSON.stringify</code> temporarily around each emit call (with <code>try / finally</code> to restore it) so you count exact serialization calls without changing Socket.IO internals.</li>
<li><strong>Task 3:</strong> Think of <code>computeAudienceFromDb</code> as a two-stage pipeline: Stage 1 gathers candidates (<code>friends ∪ threadPeers</code> minus self); Stage 2 filters candidates by privacy (<code>visibleEnabledSet.has(id) &amp;&amp; !blockedSet.has(id)</code>).</li>
<li><strong>Task 4:</strong> Separate <em>how</em> you count sockets (<code>addSocketRef</code> / <code>removeSocketRef</code> / <code>currentSocketCount</code>) from <em>when</em> you emit presence (0→1 online, 1→0 immediate vs debounced). That lets single-worker Map and 2-worker Redis Set share the exact same presence state machine!</li>
<li><strong>Task 5:</strong> Throttle fires at the <em>leading edge</em> (immediately when typing starts, then waits <code>throttleMs</code>); stop debounce fires at the <em>trailing edge</em> (resets every keystroke, fires after <code>stopDebounceMs</code> of quiet).</li>
<li><strong>Task 6:</strong> Keep three separate buckets inside <code>createReadReceiptClient</code>: <code>pendingUnread</code> (arrived while hidden), <code>readBuffer</code> (visible messages waiting for batch flush), and <code>maxReadMessageId</code> (highest visible ID for watermark flush).</li>
</ul>
</details>
<details><summary>Hint 2 — Key APIs and exact Socket.IO / Redis calls</summary>
<ul>
<li><strong>Task 3:</strong> Single-encode broadcast: <code>io.to(audience.map((uid) =&gt; &#96;user:&#36;{uid}&#96;)).emit('presence:update', payload)</code>. Redis cache-aside with <code>node-redis</code> v4: <code>await redis.get(key)</code>, <code>await redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh))</code>, <code>await redis.del(keys)</code>.</li>
<li><strong>Task 4:</strong> With <code>node-redis</code> v4, Set commands are camelCase: <code>await redis.sAdd(key, socketId)</code>, <code>await redis.expire(key, PRESENCE_SOCKET_TTL_SEC)</code>, <code>await redis.sRem(key, socketId)</code>, <code>await redis.sCard(key)</code>. Check <code>reason === 'transport close' || reason === 'ping timeout'</code> for debounce.</li>
<li><strong>Task 5:</strong> Rate-limit bucket per socket: <code>if (!bucket || now &gt; bucket.reset) bucket = { count: 0, reset: now + 1000 }; bucket.count += 1; rateLimiters.set(socket.id, bucket); if (bucket.count &gt; typingRateLimit) return;</code>.</li>
<li><strong>Task 6:</strong> In <code>onVisibilityChange(nextState)</code>, if <code>nextState === 'visible'</code>, loop <code>for (const id of pendingUnread) recordVisibleRead(id); pendingUnread.clear();</code>. On the server, check <code>const u = db.getUser(userId); if (!u?.readReceiptsEnabled) return;</code> at the top of all three <code>chat:mark-read*</code> handlers.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution snippets for the trickiest parts</summary>
<pre><code class="language-javascript">// Task 4: Sharing one presence state machine for both local Map and Redis Set
let cancelledPendingOffline = false;
const pendingTimer = pendingOfflineTimers.get(userId);
if (pendingTimer) {
  clearTimeout(pendingTimer);
  pendingOfflineTimers.delete(userId);
  cancelledPendingOffline = true;
}
const activeCount = await addSocketRef(userId, socket.id);
if (activeCount === 1 &amp;&amp; !cancelledPendingOffline) {
  const audience = await audienceService.getAudienceCached(userId);
  emitPresenceTo(io, audience, { userId, online: true, lastSeen: Date.now() });
}

// On disconnect:
rateLimiters.delete(socket.id);
if (closed) return;
const remaining = await removeSocketRef(userId, socket.id);
if (closed || remaining &gt; 0) return;
const willReconnect = reason === 'transport close' || reason === 'ping timeout';
if (willReconnect &amp;&amp; offlineDebounceMs &gt; 0) {
  const timer = setTimeout(async () =&gt; {
    pendingOfflineTimers.delete(userId);
    if (closed) return;
    const stillActive = await currentSocketCount(userId);
    if (!closed &amp;&amp; stillActive === 0) await emitOfflineNow(userId);
  }, offlineDebounceMs);
  pendingOfflineTimers.set(userId, timer);
} else {
  await emitOfflineNow(userId);
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead><tbody><tr><td>Task 1 — Accurate diagnosis of all 5 Sprint 4 incidents</td><td>1</td><td><code>kiem-thu.mjs diagnose</code> outputs <code>0/4 PASS</code> on starter; all 5 rows of the diagnostic table accurately cite the broken mechanism.</td></tr><tr><td>Task 2 — Standalone O(N²) vs audience benchmark script</td><td>1.5</td><td><code>do-bao-presence.mjs</code> runs on port <code>19178</code>, prints exact counts <code>210/40/40</code> (N=20), <code>820/80/80</code> (N=40), and <code>JSON.stringify</code> <code>20/80/20</code> &amp; <code>40/160/40</code>.</td></tr><tr><td>Task 3 — Scoped presence, Redis audience cache &amp; mid-session block fix</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>KET QUA NHIEM VU 3: PASS</code> (0 stranger/self/hidden hits, 1 stringify, 0 extra DB queries on HIT, 0 offline hits after block).</td></tr><tr><td>Task 4 — Multi-tab ref counting, debounce &amp; 2-worker Redis presence</td><td>2</td><td><code>kiem-thu.mjs 4</code> prints <code>KET QUA NHIEM VU 4: PASS</code> (2 tabs = 1 online, close 1/2 = 0 offline, 150ms blip = 0 flicker, 2-worker SCARD &amp; crash orphan check).</td></tr><tr><td>Task 5 — Typing throttle/debounce, receiver auto-clear &amp; server rate limit</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> prints <code>KET QUA NHIEM VU 5: PASS</code> (60 keys = 36 packets, lost stop clears to <code>[]</code>, 100 burst capped at 45, rate limiter cleaned on disconnect).</td></tr><tr><td>Task 6 — 3-level read receipts, visibility guard, watermark &amp; opt-out</td><td>2</td><td><code>kiem-thu.mjs 6</code> and <code>kiem-thu.mjs all</code> exit <code>0</code> with <code>4/4 nhiem vu PASS</code> (hidden tab = 0 READ, watermark = <code>1/1/1</code>, opt-out = 0 READ/DB writes).</td></tr><tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All checks green with zero lingering background servers or Redis processes.</td></tr></tbody></table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>0. Task 1 diagnostic answer key (table &amp; 3 questions):</strong></p>
<table><thead><tr><th>Observed symptom in output</th><th>Chapter 4 lesson</th><th>Exact broken function &amp; line in <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code></th></tr></thead><tbody><tr><td><code>Chi(off)=1 Em(stranger)=1 An(self)=1</code> and <code>ttl=-2</code></td><td>4.1 &amp; 4.2</td><td><code>emitPresenceTo()</code> line 18 calls global <code>io.emit('presence:update', payload)</code>; <code>computeAudienceFromDb()</code> lines 32–36 omit self/block/visibility filters (never call <code>findBlockedBetween</code> or <code>findVisibleEnabledUsers</code>); <code>getAudienceCached()</code> line 44 skips Redis <code>get</code>/<code>setEx</code> (so TTL is <code>-2</code>) and <code>invalidateUsers()</code> lines 47–53 are a no-op.</td></tr><tr><td><code>Binh(9) chan An(7) giua phien -&gt; Binh=1</code></td><td>4.2</td><td><code>createPresenceGateway()</code> line 108 freezes <code>socket.data.presenceAudience</code> at connect time, and the <code>disconnect</code> handler at line 188 reuses that stale array instead of calling <code>await audienceService.getAudienceCached(userId)</code> (compounded by <code>emitPresenceTo</code> line 18 broadcasting globally and <code>invalidateUsers</code> lines 47–53 not deleting keys).</td></tr><tr><td><code>dong tab 2 -&gt; offline=1</code> and <code>dong tab W1 -&gt; offline=1</code></td><td>4.3</td><td><code>onlineUserIds</code> (line 84) is a flat <code>Set&lt;userId&gt;</code> instead of per-user socket ref counting; connect (lines 109–114) always emits <code>online: true</code> without 0→1 check or debounce cancel; <code>disconnect</code> (lines 178–193) immediately deletes <code>userId</code> and emits <code>online: false</code> with no remaining-socket check, no <code>transport close</code> debounce, and ignores <code>useRedisPresence</code> (line 182).</td></tr><tr><td><code>60 phim -&gt; 549 goi</code>, <code>sau 400ms=[30]</code>, <code>100 burst -&gt; 900 goi</code></td><td>4.4</td><td><code>createTypingSender().onKeystroke()</code> line 230 emits <code>isTyping: true</code> on every keystroke (ignoring <code>throttleMs</code>); <code>createTypingReceiver().onTyping()</code> lines 254–265 have no <code>Map&lt;userId, Timeout&gt;</code> auto-clear timer (ignoring <code>autoClearMs</code>); server <code>thread:typing</code> handler lines 120–126 has zero rate limit and never populates/deletes <code>rateLimiters</code>.</td></tr><tr><td><code>tab Ha AN -&gt; READ=1</code> and <code>watermark: up=50 db=50 down=50</code></td><td>4.5</td><td><code>createReadReceiptClient().onNewMessage()</code> line 307 and <code>onMessageInView()</code> line 317 emit <code>chat:mark-read</code> unconditionally without checking <code>getVisibilityState() === 'visible'</code> and ignoring <code>mode</code> (<code>onVisibilityChange</code> lines 319–322 and <code>flush</code> lines 323–325 are empty); server handlers <code>chat:mark-read*</code> (lines 148, 157, 168) never check <code>db.getUser(userId)?.readReceiptsEnabled</code>.</td></tr></tbody></table>
<p><strong>Answers to the 3 diagnostic questions:</strong></p>
<ol>
<li><code>emitPresenceTo</code> calls <code>io.emit()</code> once, which also serializes JSON once — so <code>JSON.stringify = 1</code> hides the real bug (global broadcast leaking to strangers, self, and hidden users). The fix replaces <code>io.emit()</code> with a single <code>io.to(rooms).emit()</code>, preserving <code>JSON.stringify = 1</code> while restricting delivery strictly to the privacy-filtered audience.</li>
<li>Starter code ignores <code>useRedisPresence</code> (<code>void useRedisPresence</code> at line 182) and never writes to Redis <code>presence:sockets:7</code>, so <code>SCARD</code> is <code>0</code> from the start. After fixing Task 4, Worker 2 adds its socket ID via <code>SADD</code>, and <code>SIGKILL</code> kills Worker 2 before <code>SREM</code> can run, leaving <code>SCARD=1</code> as an orphan while <code>fetchSockets()</code> returns <code>0</code>.</li>
<li>On starter code, <code>thread:typing</code> never inserts any socket into <code>rateLimiters</code>, so its size stays <code>0 -&gt; 0</code>. With rate limiting enabled, <code>truoc=2</code> counts User 20 (still connected from 5a) plus the attacker socket (5c); calling <code>rateLimiters.delete(socket.id)</code> on disconnect drops it to <code>sau=1</code>.</li>
</ol>

<p><strong>1. Complete Task 2 benchmark (<code>chay/io-lab-4/giai/do-bao-presence.mjs</code>):</strong></p>
<pre><code class="language-javascript">// do-bao-presence.mjs — Task 2: Measure O(N^2) storm vs emitPresenceTo(audience)
// Run: node chay/io-lab-4/giai/do-bao-presence.mjs
// Port: 19178 (inside 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

const PORT = 19178;
const AUDIENCE_SIZE = 4; // each user has 4 ring friends (u±1, u±2)
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function audienceOf(u, n) {
  const out = [];
  for (let k = 1; k &lt;= AUDIENCE_SIZE / 2; k++) {
    out.push((u + k) % n);
    out.push((u - k + n) % n);
  }
  return out;
}

async function measureStorm(mode, n) {
  const io = new Server(PORT);
  let stringifyCalls = 0;

  io.on('connection', (socket) =&gt; {
    const u = Number(socket.handshake.auth.userId);
    socket.join(&#96;user:&#36;{u}&#96;);
    const payload = { userId: u, online: true, lastSeen: 1 };

    const orig = JSON.stringify;
    JSON.stringify = (...args) =&gt; {
      stringifyCalls += 1;
      return orig(...args);
    };
    try {
      if (mode === 'naive') {
        io.emit('presence:update', payload);
      } else if (mode === 'loop-to') {
        for (const peer of audienceOf(u, n)) {
          io.to(&#96;user:&#36;{peer}&#96;).emit('presence:update', payload);
        }
      } else if (mode === 'batch-to') {
        const rooms = audienceOf(u, n).map((peer) =&gt; &#96;user:&#36;{peer}&#96;);
        io.to(rooms).emit('presence:update', payload);
      }
    } finally {
      JSON.stringify = orig;
    }
    socket.emit('joined');
  });

  const clients = [];
  let totalPacketsReceived = 0;
  let strangerPackets = 0;

  try {
    // Simulate N clients reconnecting sequentially after a deploy (deterministic order)
    for (let u = 0; u &lt; n; u++) {
      const peers = new Set(audienceOf(u, n));
      const c = clientIo(&#96;http://127.0.0.1:&#36;{PORT}&#96;, {
        transports: ['websocket'],
        reconnection: false,
        forceNew: true,
        auth: { userId: u },
      });
      c.on('presence:update', (p) =&gt; {
        totalPacketsReceived += 1;
        if (!peers.has(p.userId)) strangerPackets += 1;
      });
      await new Promise((resolve) =&gt; c.once('joined', resolve));
      clients.push(c);
    }
    await wait(80);
    return { totalPacketsReceived, strangerPackets, stringifyCalls };
  } finally {
    for (const c of clients) c.close();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    await wait(40);
  }
}

console.log('=== DO BAO PRESENCE KHI DEPLOY RECONNECT (audience = 4) ===');
for (const n of [20, 40]) {
  const naive = await measureStorm('naive', n);
  const loopTo = await measureStorm('loop-to', n);
  const batchTo = await measureStorm('batch-to', n);
  const expectedNaive = (n * (n + 1)) / 2;
  const expectedAud = (n * AUDIENCE_SIZE) / 2;
  const ratio = (naive.totalPacketsReceived / batchTo.totalPacketsReceived).toFixed(1);

  console.log(&#96;N=&#36;{String(n).padStart(2)} | io.emit (O(N^2)):   packets=&#36;{String(naive.totalPacketsReceived).padStart(4)} (ly thuyet &#36;{expectedNaive}) | stranger_or_self=&#36;{String(naive.strangerPackets).padStart(4)} | JSON.stringify=&#36;{naive.stringifyCalls}&#96;);
  console.log(&#96;N=&#36;{String(n).padStart(2)} | loop io.to(user):   packets=&#36;{String(loopTo.totalPacketsReceived).padStart(4)} (ly thuyet &#36;{expectedAud})  | stranger_or_self=&#36;{String(loopTo.strangerPackets).padStart(4)} | JSON.stringify=&#36;{loopTo.stringifyCalls}&#96;);
  console.log(&#96;N=&#36;{String(n).padStart(2)} | io.to([rooms]):     packets=&#36;{String(batchTo.totalPacketsReceived).padStart(4)} (ly thuyet &#36;{expectedAud})  | stranger_or_self=&#36;{String(batchTo.strangerPackets).padStart(4)} | JSON.stringify=&#36;{batchTo.stringifyCalls} | giam &#36;{ratio}x&#96;);
}
process.exit(0);</code></pre>

<p><strong>2. Complete fixed gateway &amp; client helpers (<code>chay/io-lab-4/giai/presence-gateway.mjs</code>):</strong></p>
<pre><code class="language-javascript">// presence-gateway.mjs — REFERENCE SOLUTION for Lab 4 (LabFlow Live Desk - Sprint 4)

import { Server } from 'socket.io';

export const AUDIENCE_TTL_SEC = 300;
export const PRESENCE_SOCKET_TTL_SEC = 3600;
export const TYPING_RATE_LIMIT_PER_SEC = 5;

export function emitPresenceTo(io, audience, payload) {
  if (!audience || audience.length === 0) return;
  const rooms = audience.map((uid) =&gt; &#96;user:&#36;{uid}&#96;);
  // Single io.to(rooms).emit encodes JSON once instead of |audience| times
  io.to(rooms).emit('presence:update', payload);
}

export function createAudienceService(db, redis) {
  const keyOf = (userId) =&gt; &#96;presence:audience:&#36;{userId}&#96;;

  async function computeAudienceFromDb(userId) {
    // Round 1 in parallel: friends U threadPeers
    const [friendIds, threadPeerIds] = await Promise.all([
      db.findFriendIds(userId),
      db.findThreadPeerIds(userId),
    ]);
    const candidates = [...new Set([...friendIds, ...threadPeerIds])].filter(
      (id) =&gt; id !== userId,
    );
    if (candidates.length === 0) return [];

    // Round 2 in parallel: bidirectional blocks + enabled &amp; showActiveStatus=true
    const [blockedSet, visibleEnabledSet] = await Promise.all([
      db.findBlockedBetween(userId, candidates),
      db.findVisibleEnabledUsers(candidates),
    ]);
    return candidates
      .filter((id) =&gt; visibleEnabledSet.has(id) &amp;&amp; !blockedSet.has(id))
      .sort((a, b) =&gt; a - b);
  }

  async function getAudienceCached(userId) {
    if (!redis) return computeAudienceFromDb(userId);
    const key = keyOf(userId);
    const cached = await redis.get(key);
    if (cached !== null) {
      return JSON.parse(cached);
    }
    const fresh = await computeAudienceFromDb(userId);
    await redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh));
    return fresh;
  }

  async function invalidateUsers(userIds) {
    if (!redis) return;
    const keys = [...new Set(userIds)].map((id) =&gt; keyOf(id));
    if (keys.length &gt; 0) {
      await redis.del(keys);
    }
  }

  return {
    keyOf,
    computeAudienceFromDb,
    getAudienceCached,
    invalidateFriendship: (userA, userB) =&gt; invalidateUsers([userA, userB]),
    invalidateThread: (participantIds) =&gt; invalidateUsers(participantIds),
    invalidateBlock: (blockerId, blockedId) =&gt; invalidateUsers([blockerId, blockedId]),
  };
}

export function createPresenceGateway(
  port,
  {
    db,
    redis = null,
    adapter = null,
    offlineDebounceMs = 2000,
    useRedisPresence = false,
    typingRateLimit = TYPING_RATE_LIMIT_PER_SEC,
  } = {},
) {
  const io = new Server(port, adapter ? { adapter } : undefined);
  const audienceService = createAudienceService(db, redis);
  let closed = false;

  const socketsByUser = new Map();
  const pendingOfflineTimers = new Map();
  const rateLimiters = new Map();

  const socketKeyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;

  async function addSocketRef(userId, socketId) {
    if (useRedisPresence &amp;&amp; redis) {
      const key = socketKeyOf(userId);
      await redis.sAdd(key, socketId);
      await redis.expire(key, PRESENCE_SOCKET_TTL_SEC);
      return redis.sCard(key);
    }
    let set = socketsByUser.get(userId);
    if (!set) {
      set = new Set();
      socketsByUser.set(userId, set);
    }
    set.add(socketId);
    return set.size;
  }

  async function removeSocketRef(userId, socketId) {
    if (useRedisPresence &amp;&amp; redis) {
      const key = socketKeyOf(userId);
      await redis.sRem(key, socketId);
      return redis.sCard(key);
    }
    const set = socketsByUser.get(userId);
    if (!set) return 0;
    set.delete(socketId);
    if (set.size === 0) {
      socketsByUser.delete(userId);
      return 0;
    }
    return set.size;
  }

  async function currentSocketCount(userId) {
    if (useRedisPresence &amp;&amp; redis) {
      return redis.sCard(socketKeyOf(userId));
    }
    return socketsByUser.get(userId)?.size ?? 0;
  }

  async function emitOfflineNow(userId) {
    if (closed) return;
    const lastSeen = Date.now();
    db.updateLastActiveAt(userId, lastSeen);
    // Always re-fetch cached audience (invalidated on block) -&gt; zero mid-session block leak
    const freshAudience = await audienceService.getAudienceCached(userId);
    if (closed) return;
    emitPresenceTo(io, freshAudience, { userId, online: false, lastSeen });
  }

  io.on('connection', async (socket) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    const initialThreads = Array.isArray(socket.handshake.auth?.threads)
      ? socket.handshake.auth.threads
      : [];

    socket.data.userId = userId;
    socket.join(&#96;user:&#36;{userId}&#96;);
    for (const tid of initialThreads) {
      socket.join(&#96;thread:&#36;{tid}&#96;);
    }

    let cancelledPendingOffline = false;
    const pendingTimer = pendingOfflineTimers.get(userId);
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingOfflineTimers.delete(userId);
      cancelledPendingOffline = true;
    }

    const activeCount = await addSocketRef(userId, socket.id);
    if (activeCount === 1 &amp;&amp; !cancelledPendingOffline) {
      const audience = await audienceService.getAudienceCached(userId);
      emitPresenceTo(io, audience, {
        userId,
        online: true,
        lastSeen: Date.now(),
      });
    }

    socket.on('thread:typing', ({ threadId, isTyping }) =&gt; {
      const now = Date.now();
      let bucket = rateLimiters.get(socket.id);
      if (!bucket || now &gt; bucket.reset) {
        bucket = { count: 0, reset: now + 1000 };
      }
      bucket.count += 1;
      rateLimiters.set(socket.id, bucket);
      if (bucket.count &gt; typingRateLimit) return;

      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('thread:typing', {
        threadId,
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    socket.on('chat:send', async ({ threadId, text }, ack) =&gt; {
      const msg = await db.insertMessage({ threadId, senderId: userId, text });
      if (typeof ack === 'function') {
        ack({ ok: true, messageId: msg.id });
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:new-message', msg);
    });

    socket.on('chat:new-message-ack', async ({ messageId }) =&gt; {
      const msg = db.getMessage(messageId);
      if (!msg) return;
      await db.upsertDelivery(messageId, userId);
      io.to(&#96;user:&#36;{msg.senderId}&#96;).emit('chat:delivered', {
        messageId,
        userId,
      });
    });

    socket.on('chat:mark-read', async ({ threadId, messageId }) =&gt; {
      const u = db.getUser(userId);
      if (!u?.readReceiptsEnabled) return;
      await db.insertMessageSeen(messageId, userId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        messageId,
      });
    });

    socket.on('chat:mark-read-batch', async ({ threadId, messageIds }) =&gt; {
      const u = db.getUser(userId);
      if (!u?.readReceiptsEnabled) return;
      const ids = Array.isArray(messageIds) ? messageIds : [];
      if (ids.length === 0) return;
      for (const messageId of ids) {
        await db.insertMessageSeen(messageId, userId);
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read-batch', {
        threadId,
        userId,
        messageIds: ids,
      });
    });

    socket.on('chat:mark-read-watermark', async ({ threadId, lastReadMessageId }) =&gt; {
      const u = db.getUser(userId);
      if (!u?.readReceiptsEnabled) return;
      await db.upsertThreadReadWatermark(threadId, userId, lastReadMessageId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        lastReadMessageId,
      });
    });

    socket.on('disconnect', async (reason) =&gt; {
      rateLimiters.delete(socket.id);
      if (closed) return;
      const remaining = await removeSocketRef(userId, socket.id);
      if (closed || remaining &gt; 0) return;

      const willReconnect = reason === 'transport close' || reason === 'ping timeout';
      if (willReconnect &amp;&amp; offlineDebounceMs &gt; 0) {
        const existing = pendingOfflineTimers.get(userId);
        if (existing) clearTimeout(existing);
        const timer = setTimeout(async () =&gt; {
          pendingOfflineTimers.delete(userId);
          if (closed) return;
          const stillActive = await currentSocketCount(userId);
          if (closed) return;
          if (stillActive === 0) {
            await emitOfflineNow(userId);
          }
        }, offlineDebounceMs);
        pendingOfflineTimers.set(userId, timer);
      } else {
        await emitOfflineNow(userId);
      }
    });

    socket.emit('gateway:ready', { userId });
  });

  return {
    io,
    port,
    audienceService,
    socketsByUser,
    rateLimiters,
    async close() {
      closed = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    },
  };
}

export function createTypingSender(
  socket,
  threadId,
  { throttleMs = 3000, stopDebounceMs = 3000 } = {},
) {
  let lastEmitAt = 0;
  let isCurrentlyTyping = false;
  let stopTimer = null;

  return {
    onKeystroke() {
      const now = Date.now();
      if (!isCurrentlyTyping || now - lastEmitAt &gt;= throttleMs) {
        socket.emit('thread:typing', { threadId, isTyping: true });
        lastEmitAt = now;
        isCurrentlyTyping = true;
      }
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() =&gt; {
        if (isCurrentlyTyping) {
          socket.emit('thread:typing', { threadId, isTyping: false });
          isCurrentlyTyping = false;
          lastEmitAt = 0;
        }
      }, stopDebounceMs);
    },
    onSendOrClear() {
      clearTimeout(stopTimer);
      stopTimer = null;
      if (isCurrentlyTyping) {
        socket.emit('thread:typing', { threadId, isTyping: false });
        isCurrentlyTyping = false;
        lastEmitAt = 0;
      }
    },
    destroy() {
      clearTimeout(stopTimer);
      stopTimer = null;
    },
  };
}

export function createTypingReceiver(socket, { autoClearMs = 3500 } = {}) {
  const typingUsers = new Set();
  const typingTimers = new Map();

  const clearUser = (uid) =&gt; {
    const t = typingTimers.get(uid);
    if (t) {
      clearTimeout(t);
      typingTimers.delete(uid);
    }
    typingUsers.delete(uid);
  };

  const onTyping = ({ userId, isTyping }) =&gt; {
    if (isTyping) {
      typingUsers.add(userId);
      const existing = typingTimers.get(userId);
      if (existing) clearTimeout(existing);
      typingTimers.set(
        userId,
        setTimeout(() =&gt; {
          typingTimers.delete(userId);
          typingUsers.delete(userId);
        }, autoClearMs),
      );
    } else {
      clearUser(userId);
    }
  };

  socket.on('thread:typing', onTyping);

  return {
    getTypingUsers() {
      return [...typingUsers].sort((a, b) =&gt; a - b);
    },
    destroy() {
      socket.off('thread:typing', onTyping);
      for (const t of typingTimers.values()) clearTimeout(t);
      typingTimers.clear();
      typingUsers.clear();
    },
  };
}

export function createReadReceiptClient(
  socket,
  {
    threadId,
    getVisibilityState = () =&gt; 'visible',
    mode = 'watermark',
    batchIntervalMs = 100,
  } = {},
) {
  const pendingUnread = new Set();
  const readBuffer = new Set();
  let maxReadMessageId = null;

  function flush() {
    if (mode === 'batch') {
      if (readBuffer.size === 0) return;
      socket.emit('chat:mark-read-batch', {
        threadId,
        messageIds: [...readBuffer].sort((a, b) =&gt; a - b),
      });
      readBuffer.clear();
    } else if (mode === 'watermark') {
      if (maxReadMessageId === null) return;
      const lastId = maxReadMessageId;
      maxReadMessageId = null;
      socket.emit('chat:mark-read-watermark', {
        threadId,
        lastReadMessageId: lastId,
      });
    }
  }

  function recordVisibleRead(messageId) {
    if (mode === 'single') {
      socket.emit('chat:mark-read', { threadId, messageId });
    } else if (mode === 'batch') {
      readBuffer.add(messageId);
    } else if (mode === 'watermark') {
      maxReadMessageId =
        maxReadMessageId === null ? messageId : Math.max(maxReadMessageId, messageId);
    }
  }

  const flushTimer =
    mode === 'batch' || mode === 'watermark'
      ? setInterval(flush, batchIntervalMs)
      : null;

  const onNewMessage = (msg) =&gt; {
    if (msg.threadId !== threadId) return;
    socket.emit('chat:new-message-ack', { messageId: msg.id });

    if (getVisibilityState() === 'visible') {
      recordVisibleRead(msg.id);
    } else {
      pendingUnread.add(msg.id);
    }
  };

  socket.on('chat:new-message', onNewMessage);

  return {
    onMessageInView(messageId) {
      if (getVisibilityState() === 'visible') {
        recordVisibleRead(messageId);
      } else {
        pendingUnread.add(messageId);
      }
    },
    onVisibilityChange(nextState) {
      if (nextState !== 'visible') return;
      for (const id of pendingUnread) {
        recordVisibleRead(id);
      }
      pendingUnread.clear();
    },
    flush,
    destroy() {
      if (flushTimer) clearInterval(flushTimer);
      socket.off('chat:new-message', onNewMessage);
      pendingUnread.clear();
      readBuffer.clear();
      maxReadMessageId = null;
    },
  };
}</code></pre>

<p><strong>3. Verified acceptance output (authoring machine: macOS arm64, Node 26.8.1, Socket.IO 4.8.3, Redis 8.2.2):</strong></p>
<div class="out">[PASS] Nhiem vu 3 (Presence Audience &amp; Redis Cache)
[PASS] Nhiem vu 4 (Multi-tab, Debounce &amp; 2-Worker Redis)
[PASS] Nhiem vu 5 (Typing Throttle, Auto-clear &amp; Rate Limit)
[PASS] Nhiem vu 6 (Read Receipt 3 muc, Watermark &amp; Opt-out)
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Why each design decision matters:</strong></p>
<ul>
<li><strong>Single <code>io.to(rooms).emit(...)</code>:</strong> Passing the room array lets Socket.IO encode JSON once and deduplicate recipients automatically, cutting both CPU serialization and network fan-out.</li>
<li><strong>Fresh cached audience on disconnect:</strong> Fetching from Redis on disconnect costs ~1 ms on a cache hit and guarantees that mid-session blocks (which delete both users' cache keys) immediately suppress offline leakage.</li>
<li><strong><code>closed</code> guard on async disconnect:</strong> During graceful server shutdown, sockets disconnect asynchronously while Redis clients are closing; guarding with <code>if (closed) return</code> prevents unhandled <code>ClientClosedError</code> rejections.</li>
<li><strong>Stateless typing + 3-layer defense:</strong> Storing zero typing state on the server keeps RAM O(1) and cluster-friendly, while client throttle, receiver auto-clear, and per-socket rate limiting independently defend cost, UI correctness, and security.</li>
<li><strong>Thread watermark over per-message seen rows:</strong> One <code>MessageRead(threadId, userId, lastReadMessageId)</code> upsert per read burst collapses O(messages) DB writes into O(1) while preserving exact "seen up to message X" UX.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Initial presence snapshot API:</strong> <code>presence:update</code> only fires when someone <em>changes</em> state — a freshly opened app shows everyone offline until someone connects or disconnects. Add a <code>presence:snapshot</code> event (with ack) that returns the current online status + <code>lastActiveAt</code> for the caller's audience using Redis <code>SCARD</code> (or <code>fetchSockets()</code>). <strong>Done when:</strong> A newly connected user immediately sees already-online friends as <code>online: true</code> without waiting for any friend to reconnect.</li>
<li><strong>Distributed cluster rate limiter in Redis:</strong> The server typing rate limiter in Task 5 uses an in-process <code>Map</code>, which resets if an attacker splits 5 events/sec across 4 workers (20/sec total). Move the typing rate limit into Redis using an atomic counter with TTL (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a> and <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>). <strong>Done when:</strong> Firing 50 typing events split across two workers allows at most 5 relayed packets total in 1 second.</li>
<li><strong>Self-healing orphan reaper &amp; heartbeat TTL renewal for Redis presence:</strong> Fix <em>both</em> weaknesses of setting a static <code>EXPIRE 3600</code> at <code>SADD</code> time: (a) in Task 4b, <code>kill -9</code> on Worker 2 left an orphan socket ID inside <code>presence:sockets:7</code> for up to 3,600s — combine a worker-ID prefix inside the Redis Set or a periodic <code>fetchSockets()</code> reconciliation check to prune dead-worker sockets within 5 seconds; and (b) renew <code>EXPIRE</code> on live sockets every 30–60 seconds (or on Engine.IO's <code>socket.conn.on('heartbeat', ...)</code>) so a tab kept open longer than the TTL never loses its Redis key, emits a duplicate <code>online: true</code>, or drops falsely to <code>offline</code> when a second tab closes. <strong>Done when:</strong> After <code>SIGKILL</code> on Worker 2, both <code>SCARD</code> and <code>fetchSockets()</code> converge to <code>0</code> automatically; and with a short test TTL (e.g. 2 seconds) plus a 500 ms heartbeat renewal, Tab 1 stays alive past 3 seconds and opening then closing Tab 2 produces 0 duplicate <code>online</code> and 0 false <code>offline</code> events.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>On any Node.js backend team building chat, collaboration, or live dashboards (FPT Software projects, e-commerce support desks, or your own cuongthai.com / SWP391 LabFlow), presence and chat signals are the #1 source of surprise traffic spikes after deploy restarts and subtle privacy bugs.</p>
<ul>
<li><strong>Q1: "Our chat app works fine for 100 users, but every time we deploy to 10,000 online users, the Node server spikes to 100% CPU and clients fail to reconnect. Where do you look first?"</strong><br /><em>Model answer:</em> Check for global <code>io.emit('presence:update')</code> (an O(N²) reconnect storm: ~50M packets at N=10,000, all written on Node's single event-loop thread) AND uncached database queries inside <code>io.on('connection')</code> (10,000 simultaneous audience queries exhausting the Prisma/PostgreSQL connection pool). Fix both: scope presence via <code>emitPresenceTo(audience)</code> using one <code>io.to(rooms).emit()</code> call, and cache audience in Redis with a 5-minute TTL plus explicit invalidation on friend/thread/block changes.</li>
<li><strong>Q2: "How do you prevent a user's green dot from flickering when they open three browser tabs or lose Wi-Fi for one second in an elevator — and what changes when you scale to two servers?"</strong><br /><em>Model answer:</em> Use reference counting (<code>Map&lt;userId, Set&lt;socketId&gt;&gt;</code>) so <code>online: true</code> fires only on 0→1 and <code>online: false</code> only on 1→0, combined with a 2-second offline debounce for transient disconnect reasons (<code>transport close</code>, <code>ping timeout</code>) and a <code>lastSeen</code> timestamp. Across multiple workers, an in-process Map splits state, so move the Set to Redis (<code>SADD/SREM/SCARD</code> + backup <code>EXPIRE</code>) or query live sockets across the adapter with <code>io.in('user:' + id).fetchSockets()</code>, which also self-heals when a worker crashes with <code>kill -9</code>.</li>
<li><strong>Q3: "Why should a typing indicator have fixes on BOTH the sender and the receiver, and why are DELIVERED and READ strictly separate in read receipts?"</strong><br /><em>Model answer:</em> For typing, sender throttle/debounce solves <em>cost</em> (cutting 60 keystrokes down to ~4 events), receiver auto-clear solves <em>correctness</em> (if the sender disconnects abruptly and never sends stop), and a server rate limit prevents DoS spam while keeping the server stateless. For read receipts, DELIVERED means the recipient's device acked the packet (double tick, even if the tab is hidden), whereas READ means the user actually viewed it (<code>IntersectionObserver</code> + <code>document.visibilityState === 'visible'</code>); storing one thread watermark (<code>lastReadAt</code>/<code>lastReadMessageId</code>) instead of per-message rows cuts DB writes from O(messages) to O(1).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Presence storm — O(N²)</span><span class="v">Global broadcast on reconnect where N users each trigger N packets (N(N+1)/2 during a deploy restart).</span></div>
<div class="kv"><span class="k">Audience</span><span class="v">The small set of users who actually need a user's presence: <code>friends ∪ threadPeers</code> minus privacy exclusions.</span></div>
<div class="kv"><span class="k">Cache-aside + Invalidation</span><span class="v">Read Redis first, fall back to DB and store with TTL (300s), and delete affected keys whenever relationships or blocks change.</span></div>
<div class="kv"><span class="k">Reference counting</span><span class="v">Tracking <code>Set&lt;socketId&gt;</code> per user so offline fires only when the last open tab closes (0 sockets left).</span></div>
<div class="kv"><span class="k">Disconnect debounce</span><span class="v">Delaying offline broadcast (~2s) on <code>transport close</code>/<code>ping timeout</code> and cancelling it if the client reconnects in time.</span></div>
<div class="kv"><span class="k">Throttle vs Debounce</span><span class="v">Throttle limits emit rate on the leading edge (max 1 typing event per 3s); debounce waits for silence on the trailing edge (stop typing).</span></div>
<div class="kv"><span class="k">Auto-clear timeout</span><span class="v">Receiver-side timer that clears a stuck typing indicator if the sender disconnects without emitting a stop event.</span></div>
<div class="kv"><span class="k">Thread read watermark</span><span class="v">Storing one <code>(threadId, userId, lastReadMessageId/lastReadAt)</code> row instead of one DB row per read message.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never use global <code>io.emit('presence:update')</code>: replace it with a single <code>io.to(rooms).emit()</code> to the user's privacy-filtered <code>audience</code> (<code>friends ∪ threadPeers</code> minus blocks, disabled, and hidden-status accounts).</li>
<li>Cache audience lists in Redis (TTL 300s), invalidate <em>both</em> users on friend/thread/block changes, and never rely on a stale <code>socket.data.presenceAudience</code> frozen at connect time.</li>
<li>Support multiple tabs with socket reference counting (<code>Set&lt;socketId&gt;</code> per user or Redis <code>SADD/SREM/SCARD</code> + <code>EXPIRE 3600</code> in a cluster), combine with <code>transport close</code> debounce + <code>lastSeen</code>, and know how <code>fetchSockets()</code> handles crashed workers.</li>
<li>Keep typing indicators stateless on the server and defend all three sides: sender throttle + stop debounce (~15× fewer packets), receiver auto-clear timeout (no stuck UI), and server 5/s rate limit with cleanup on disconnect.</li>
<li>Strictly separate SENT (server ack), DELIVERED (client packet ack), and READ (visible tab + viewport); prefer a per-thread watermark over per-message rows and enforce user read-receipt opt-out on the server.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Core architecture, rooms, broadcasting, and scaling guides for Socket.IO 4.x.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Reference for <code>io.to(rooms)</code>, <code>socket.to()</code>, <code>fetchSockets()</code>, and disconnect reasons.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Reference for client acknowledgements, reconnection controls, and <code>socket.io</code> Manager options.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Lab thực hành · Presence và bẫy O(N²)</span>
<h2>Dập bão presence O(N²), cache audience trong Redis, đồng bộ nhiều tab, chỉ báo đang gõ và read receipt cho LabFlow Live Desk</h2>
<p class="lead">Ở Sprint 4 của LabFlow Live Desk, nhóm bạn tung ra chấm xanh trực tuyến (presence), đồng bộ trạng thái khi mở nhiều tab, chỉ báo "đang gõ…" (typing indicator) và ba mức dấu tick Đã gửi / Đã nhận / Đã xem (read receipt) cho khung chat sinh viên và trợ giảng. Ngay lần diễn tập deploy trên staging, lệnh <code>io.emit</code> toàn cục kích hoạt cơn bão nối lại O(N²), truy vấn audience không cache đánh sập pool CSDL, người vừa chặn bạn vẫn nhận thông báo bạn offline, đóng 1 trong 2 tab đã nháy ngoại tuyến, một tin 60 ký tự phun ra 549 gói đang-gõ, một script phá hoại bắn 900 gói trong một nhịp và tab ẩn dưới nền tự đánh dấu "Đã xem" sai sự thật. Trong bài lab này, bạn tự đo cơn bão đó, rồi chẩn đoán và vá trọn vẹn cả năm nhóm sự cố Chương 4 bằng Node.js + Socket.IO 4.8.3 + Redis.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sau khi gia cố vòng đời kết nối ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a>, tinh chỉnh transport và sticky session ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-2">Lab 2</a>, và chuẩn hoá room/namespace tầng 3 ở <a href="/courses/socket-io/learn?lessonSlug=io-lab-3">Lab 3</a>, nhóm bạn bước sang Sprint 4 của <strong>LabFlow Live Desk</strong>: xây tầng <em>presence</em> (trạng thái trực tuyến) và tín hiệu chat. Trước khi merge lên <code>main</code>, QA chạy bài diễn tập khởi động lại server (deploy restart) cùng nhiều client và mở năm ticket khẩn:</p>
<ul>
<li><strong>Sự cố 1 (Bão presence toàn cục O(N²) &amp; lộ trạng thái cho người lạ):</strong> Mỗi lần kết nối hoặc ngắt kết nối, server gọi <code>io.emit('presence:update', ...)</code> cho TẤT CẢ mọi socket — kể cả người lạ lẫn dội ngược lại chính người vừa kết nối. Khi deploy làm N client nối lại cùng lúc, tổng số gói phình theo công thức N(N+1)/2 — tức O(N²).</li>
<li><strong>Sự cố 2 (Tính audience thẳng từ CSDL &amp; rò offline sau khi chặn giữa phiên):</strong> Hàm <code>getAudienceCached()</code> bỏ qua Redis và đánh thẳng xuống CSDL ở mọi lượt kết nối, quên lọc cờ riêng tư (<code>showActiveStatus: false</code>, tài khoản bị khoá <code>enabled: false</code>, chặn hai chiều), không xoá cache (invalidate) khi đổi bạn bè/thread/chặn, và chốt cứng <code>socket.data.presenceAudience</code> ngay lúc connect — khiến Bình sau khi chặn An giữa phiên vẫn nhận gói <code>{ online: false }</code> của An!</li>
<li><strong>Sự cố 3 (Nháy presence khi mở nhiều tab, thiếu debounce &amp; lệch giữa 2 worker):</strong> Chỉ lưu <code>Set&lt;userId&gt;</code> khiến mở 2 tab phát <code>online: true</code> tới hai lần và đóng 1 trong 2 tab đã báo ngoại tuyến ngay lập tức. Rớt mạng thoáng qua (<code>transport close</code>) cũng nháy offline vì thiếu <em>debounce</em> (trì hoãn chờ nối lại). Khi chạy 2 worker sau Redis adapter, bộ đếm nằm trong RAM từng tiến trình bị mù lẫn nhau giữa tab ở Worker 1 và tab ở Worker 2.</li>
<li><strong>Sự cố 4 (Lũ gói mỗi phím gõ, chỉ báo kẹt sáng mãi &amp; lỗ hổng spam typing):</strong> Client người gõ phát <code>thread:typing</code> (<code>isTyping: true</code>) ở MỌI phím gõ — một câu 60 ký tự trong phòng 10 người tạo ra 61 event lên server và 549 gói tới 9 người nhận! Client nhận không có hẹn giờ tự tắt (<em>auto-clear timeout</em>), nên nếu tab người gõ chết đột ngột mà không kịp gửi <code>isTyping: false</code>, dòng "đang gõ…" kẹt sáng vĩnh viễn. Và phía server không có <em>rate limit</em> (giới hạn tần suất): kẻ xấu bắn dồn 100 event typing trong một nhịp làm khuếch đại thành 900 gói phát lại.</li>
<li><strong>Sự cố 5 (Báo "Đã xem" giả khi tab đang ẩn, bão 50 event khi cuộn &amp; tắt read receipt vẫn lộ):</strong> Client gọi <code>chat:mark-read</code> ngay khi gói <code>chat:new-message</code> vừa tới mà không kiểm tra <code>visibilityState === 'visible'</code>, nên người gửi thấy tick xanh "Đã xem" dù tab người nhận đang ẩn! Cuộn qua 50 tin nhắn bắn 50 event lẻ và 50 lượt ghi CSDL thay vì gom lô (batch) hoặc lưu một mốc đọc theo thread (<em>watermark</em>). Và khi người nhận tắt <code>readReceiptsEnabled</code>, server vẫn ghi CSDL và phát <code>chat:read</code> về cho người gửi.</li>
</ul>
<div class="note-ct">Mọi lỗi trong lab này đều bắt nguồn từ mã nguồn và phép đo thật trên <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + Redis + PostgreSQL): commit <code>331745e72</code> (10/07/2026, đợt P2-1a) thay broadcast presence toàn cục bằng <code>emitPresenceTo(audience)</code> để chặn bão nối lại O(N²) khi deploy và commit <code>39eb43755</code> (22/10/2026) gỡ nốt hai nhánh phát toàn cục kèm lọc quyền riêng tư (chặn, <code>showActiveStatus</code>, <code>enabled</code>); lỗi rò <code>online: false</code> sau khi chặn giữa phiên khi chốt <code>socket.data.presenceAudience</code> lúc connect; <code>MessageInput.tsx</code> gửi <code>isTyping: true</code> ở mọi phím trong khi <code>messaging.socket.ts</code> có 0 dòng rate limit; <code>messagingStore.ts:1336</code> đánh dấu đã đọc mà không kiểm <code>document.visibilityState</code>; và bảng <code>MessageRead(threadId, userId, lastReadAt)</code> ở <code>prisma/schema.prisma:3392</code> lưu đúng một mốc theo thread thay vì một dòng mỗi tin.</div>
<p><strong>Liên tưởng đời thường để nắm chắc bản chất:</strong> Phát presence bằng <code>io.emit</code> giống như bật loa phóng thanh toàn trường mỗi khi bạn bước qua cổng — lúc 7h30 có 10.000 sinh viên vào cùng lúc thì cả trường nghẽn cứng tiếng ồn; còn <code>emitPresenceTo(audience)</code> là chỉ vỗ vai đúng 30 người bạn và đồng đội thực sự cần biết. <strong>Cache audience trong Redis</strong> giống như giữ sẵn danh thiếp nhóm thân thiết trong túi áo thay vì mỗi lần đăng nhập lại chạy lên phòng đào tạo tra sổ — và <strong>invalidate khi chặn</strong> là xé ngay tờ danh thiếp đó giây phút bạn chặn ai đó. <strong>Đếm tham chiếu nhiều tab</strong> (<em>reference counting</em>) giống như căn nhà có hai công tắc đấu chung một đèn báo "có người ở nhà": đèn chỉ tắt khi gạt xuống chiếc công tắc <em>cuối cùng</em>; còn <strong>debounce khi rớt mạng</strong> là chờ thêm 2 giây khi ai đó vừa bước vào thang máy mất sóng rồi mới báo họ đã rời toà nhà. <strong>Chỉ báo đang gõ</strong> cần ba chốt độc lập: <em>throttle</em> (chặn nhịp) ở người gõ để báo "tôi đang gõ" vài giây một lần thay vì từng chữ cái, <em>đồng hồ hẹn giờ bếp</em> ở người nhận để tự tắt nếu người gõ biến mất đột ngột, và <em>bảo vệ cửa</em> (rate limit 5 lần/giây) ở server để chặn kẻ phá hoại. Cuối cùng, <strong>read receipt</strong> giống hệt gửi thư bảo đảm: <strong>SENT</strong> là biên lai bưu điện đã nhận thư, <strong>DELIVERED</strong> là thư đã rơi vào hòm thư nhà người nhận, còn <strong>READ</strong> là người nhận thật sự mở phong bì và đưa mắt đọc chữ bên trong.</p>
<p><strong>Các bài Chương 4 được luyện trong lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1 Presence ngây thơ &amp; O(N²)</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-2-audience">4.2 Audience &amp; cache Redis</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">4.3 Nhiều tab &amp; cụm nhiều worker</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-4-typing">4.4 Typing indicator</a> · <a href="/courses/socket-io/learn?lessonSlug=io-4-5-read-receipt">4.5 Read receipt 3 mức</a>. <em>Lưu ý:</em> Nhiệm vụ 4b bật 2 worker qua Redis adapter cục bộ để thực hành đúng phần đếm socket đa tiến trình của Bài 4.3; bạn sẽ học sâu cơ chế bên trong và các chế độ lỗi của Redis adapter ở <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Chương 5 (bài 5.1)</a> và <a href="/courses/socket-io/learn?lessonSlug=io-5-2-adapter-api">5.2</a>. <strong>Thời lượng dự kiến:</strong> 90–110 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 5 sự cố</span><span class="lz-d">Chạy bộ kiểm thử trên mã khởi đầu chưa sửa, điền bảng 5 hàng nguyên nhân gốc và trả lời 3 câu hỏi chẩn đoán.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Tự đo bão O(N²)</span><span class="lz-d">Tự viết <code>do-bao-presence.mjs</code> trên cổng <code>19178</code> so sánh <code>io.emit</code>, vòng lặp <code>io.to</code> và một lượt <code>io.to([rooms])</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Audience &amp; cache Redis</span><span class="lz-d">Thu hẹp phát presence về <code>friends ∪ threadPeers</code> đã lọc riêng tư, cache Redis (TTL 300s), xoá cache hai chiều và chặn rò khi block giữa phiên.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Nhiều tab &amp; 2 worker</span><span class="lz-d">Cài đếm tham chiếu socket, <code>lastSeen</code>, debounce <code>transport close</code>, Redis <code>SADD/SREM/SCARD</code> và quan sát mồ côi khi <code>kill -9</code> so với <code>fetchSockets()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Gia cố Typing</span><span class="lz-d">Chặn nhịp phía người gõ + debounce dừng, cài hẹn giờ tự tắt phía người nhận và thêm rate limit 5 lần/giây ở server.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Read receipt &amp; nghiệm thu</span><span class="lz-d">Tách bạch SENT/DELIVERED/READ, chốt kiểm tab ẩn, đo single/batch/watermark trên 50 tin, bật chốt opt-out và pass 4/4 bài kiểm.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp bảo vệ Client (Người gửi &amp; Người nhận)</span><span class="lz-v">Typing throttle + stop debounce; hẹn giờ tự tắt (auto-clear) ở người nhận; chốt <code>visibilityState</code> + xả lô/mốc watermark cho read receipt.</span></div>
<div class="lz-layer"><span class="lz-k">Gateway Socket.IO (<code>presence-gateway.mjs</code>)</span><span class="lz-v">Một lượt <code>io.to(rooms).emit</code>, đếm tham chiếu nhiều tab, debounce <code>transport close</code>, typing không giữ state kèm rate limit 5/s mỗi socket, và 3 mức read receipt.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng Redis Cache &amp; Cụm Worker</span><span class="lz-v"><code>presence:audience:&lt;uid&gt;</code> (TTL 300s, xoá khi đổi bạn/thread/chặn), <code>presence:sockets:&lt;uid&gt;</code> (<code>SADD/SREM/SCARD</code> + TTL 3600s), và <code>@socket.io/redis-adapter</code> cho <code>fetchSockets()</code> xuyên worker.</span></div>
<div class="lz-layer"><span class="lz-k">Kho dữ liệu giả lập (<code>store.mjs</code>)</span><span class="lz-v">Mô phỏng các bảng PostgreSQL/Prisma (<code>users</code>, <code>friendships</code>, <code>threads</code>, <code>blocks</code>, <code>messages</code>, <code>messageDeliveries</code>, <code>messageSeen</code>, <code>messageReads</code>) có bộ đếm truy vấn và lượt ghi chính xác.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn làm được:</p>
<ul>
<li>Tự viết một script Node.js + <code>socket.io-client</code> tái hiện đúng cơn bão nối lại N(N+1)/2 (O(N²)) khi deploy và chứng minh bằng số thật vì sao gọi một lượt <code>io.to(rooms).emit()</code> giảm cả số gói mạng lẫn số lần <code>JSON.stringify</code>.</li>
<li>Tính đúng tập <em>audience</em> (khán giả cần biết) an toàn quyền riêng tư (<code>friends ∪ threadPeers</code> trừ chính mình, trừ chặn hai chiều, trừ tài khoản bị khoá và tài khoản tắt <code>showActiveStatus</code>), cache bằng Redis TTL 300s, xoá cache đúng các user bị ảnh hưởng khi đổi quan hệ và triệt tiêu lỗi rò <code>online: false</code> khi bị chặn giữa phiên.</li>
<li>Cài đếm tham chiếu nhiều tab (<code>Map&lt;userId, Set&lt;socketId&gt;&gt;</code>) kết hợp <code>lastSeen</code> và debounce cho <code>transport close</code>/<code>ping timeout</code>; sau đó mở rộng sang 2 worker bằng Redis <code>SADD/SREM/SCARD</code> + <code>EXPIRE 3600</code> và giải thích được vì sao <code>fetchSockets()</code> tự lành khi worker chết <code>kill -9</code> trong khi Redis Set để lại phần tử mồ côi tới hết TTL.</li>
<li>Bảo vệ chỉ báo đang-gõ đủ cả ba tầng — chặn nhịp + debounce dừng ở client gửi, hẹn giờ tự tắt ở client nhận, và rate limit 5/s theo từng socket ở server không giữ state (nhớ dọn sạch khi <code>disconnect</code>).</li>
<li>Tách bạch ba mức read receipt (SENT, DELIVERED, READ), chặn lỗi báo "Đã xem" trên tab ẩn bằng <code>visibilityState</code>, tự đo chi phí giữa từng tin / gom lô / mốc watermark trên 50 tin nhắn và tôn trọng công tắc tắt read receipt (<code>readReceiptsEnabled</code>) ở server.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1 chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu chưa sửa, thấy <code>0/4 nhiem vu PASS</code>, và bạn tự điền xong bảng 5 hàng nguyên nhân gốc cùng 3 câu hỏi chẩn đoán trước khi viết code vá.</li>
<li>Nhiệm vụ 2 tự viết và chạy <code>chay/io-lab-4/khoi-dau/do-bao-presence.mjs</code> trên cổng <code>19178</code> khớp chính xác <code>210 / 40</code> (N=20) và <code>820 / 80</code> (N=40) cùng số lần <code>JSON.stringify</code> <code>20/80/20</code> và <code>40/160/40</code>.</li>
<li>Chạy <code>node chay/io-lab-4/khoi-dau/kiem-thu.mjs all</code> in ra <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát với mã <code>0</code>.</li>
<li>Mọi server và Redis tạm chỉ mở cổng trong dải <code>19171–19179</code> (thuộc <code>19150–19199</code>) và tự đóng sạch, không còn tiến trình chạy nền nào sau khi xong.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy học:</strong> Node.js 22+ và máy chủ Redis cục bộ:</p>
<ul>
<li><strong>macOS:</strong> <code>brew install redis</code> (tự thêm lệnh <code>redis-server</code> vào PATH).</li>
<li><strong>Ubuntu / Debian Linux:</strong> <code>sudo apt install redis-server</code>.</li>
<li><strong>Windows:</strong> cài Redis trong <strong>WSL2 (Ubuntu)</strong> bằng lệnh <code>sudo apt install redis-server</code> rồi chạy lab ngay trong terminal WSL2, HOẶC truyền biến môi trường <code>REDIS_URL=redis://127.0.0.1:6379</code> (trên PowerShell: <code>&#36;env:REDIS_URL="redis://127.0.0.1:6379"</code>) trỏ tới một Redis đang chạy sẵn — cả hai đường đều không cần Docker.</li>
</ul>
<p>Không cần mở trình duyệt. Toàn bộ output mong đợi bên dưới được đo thật trên máy soạn (macOS arm64, Node 26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>redis</code> 4.7.1, <code>redis-server</code> 8.2.2) — thời gian chạy trên máy bạn có thể nhanh hoặc chậm hơn một chút, nhưng mọi số đếm gói tin, truy vấn và kết quả PASS/FAIL đều xác định 100%.</p>


<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-4/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-4 (3 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-io-4 &amp;&amp; cd lab-io-4
mkdir -p chay/io-lab-4/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-4",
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

cat &gt; chay/io-lab-4/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Bo kiem thu &amp; chan doan cho Lab chuong 4 (hoc vien KHONG sua tep nay)
// Chay: node chay/io-lab-4/khoi-dau/kiem-thu.mjs &lt;diagnose|3|4|5|6|all&gt;
// Cong su dung: 19171-19177 (Socket.IO / TCP relay) + 19179 (Redis tam) — thuoc dai 19150-19199

import net from 'node:net';
import { fork, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { io as clientIo } from 'socket.io-client';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { createLabDb } from './store.mjs';
import {
  AUDIENCE_TTL_SEC,
  emitPresenceTo,
  createPresenceGateway,
  createTypingSender,
  createTypingReceiver,
  createReadReceiptClient,
} from './presence-gateway.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: script qua 28 giay, tu dong thoat.');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// ======================== CHE DO WORKER CON (cho bai test kill -9 o Nhiem vu 4b) ========================
if (process.env.LAB4_CRASH_WORKER === '1') {
  const port = Number(process.env.LAB4_WORKER_PORT);
  const redisUrl = process.env.LAB4_REDIS_URL;
  const db = createLabDb();
  const r = createClient({ url: redisUrl });
  const pub = r.duplicate();
  const sub = r.duplicate();
  await Promise.all([r.connect(), pub.connect(), sub.connect()]);
  createPresenceGateway(port, {
    db,
    redis: r,
    adapter: createAdapter(pub, sub),
    offlineDebounceMs: 0,
    useRedisPresence: true,
  });
  process.send?.('ready');
  // Cho den khi tien trinh cha gui SIGKILL (mo phong worker crash dot ngot)
  await new Promise(() =&gt; {});
}

// ======================== TIEN ICH REDIS TAM ========================
async function startTempRedis(port = 19179) {
  if (process.env.REDIS_URL) {
    return { url: process.env.REDIS_URL, close: async () =&gt; {} };
  }
  try {
    const { batRedisTam } = await import('../../../cong-cu/redis-tam.mjs');
    const r = await batRedisTam(port);
    return { url: &#96;redis://127.0.0.1:&#36;{r.port}&#96;, close: () =&gt; r.tat() };
  } catch (err) {
    if (err?.message?.includes('EPERM')) throw err;
    // Fallback neu hoc vien chay trong thu muc doc lap ngoai repo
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
        throw new Error('Khong bat duoc redis-server cuc bo. Hay cai redis-server hoac truyen REDIS_URL.');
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

function connectClient(url, auth = {}, extra = {}, onBeforeConnect = null) {
  return new Promise((resolve, reject) =&gt; {
    const c = clientIo(url, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      auth,
      ...extra,
    });
    if (typeof onBeforeConnect === 'function') onBeforeConnect(c);
    const t = setTimeout(() =&gt; {
      c.close();
      reject(new Error(&#96;connect timeout: &#36;{url}&#96;));
    }, 5000);
    c.once('gateway:ready', () =&gt; {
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
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; reject(new Error(&#96;ack timeout: &#36;{event}&#96;)), 4000);
    socket.emit(event, payload, (res) =&gt; {
      clearTimeout(t);
      resolve(res);
    });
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

// Tao mot TCP relay nho de gay dung loi "transport close" khi muon test debounce (Bai 1.2 + 4.3)
function createTcpRelay(listenPort, targetPort) {
  const activeSockets = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    activeSockets.add(clientSock);
    activeSockets.add(upstream);
    clientSock.pipe(upstream);
    upstream.pipe(clientSock);
    const cleanup = () =&gt; {
      activeSockets.delete(clientSock);
      activeSockets.delete(upstream);
      clientSock.destroy();
      upstream.destroy();
    };
    clientSock.on('error', cleanup);
    upstream.on('error', cleanup);
    clientSock.on('close', cleanup);
    upstream.on('close', cleanup);
  });
  return new Promise((resolve) =&gt; {
    server.listen(listenPort, '127.0.0.1', () =&gt; {
      resolve({
        dropAll() {
          for (const s of [...activeSockets]) s.destroy();
          activeSockets.clear();
        },
        close() {
          for (const s of [...activeSockets]) s.destroy();
          activeSockets.clear();
          return new Promise((r) =&gt; server.close(() =&gt; r()));
        },
      });
    });
  });
}

// ======================== NHIEM VU 3: Presence Audience, Redis Cache &amp; Mid-session Block ========================
async function runTask3(redis, { quiet = false } = {}) {
  const port = 19171;
  const db = createLabDb();
  await redis.flushDb();
  const gw = createPresenceGateway(port, { db, redis, offlineDebounceMs: 0 });
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 3a: Moi nguoi dung lien quan ket noi truoc: Binh(9), Cuong(10), Chi(11 - tat status), Dung(12 - thread 42), Em(14 - nguoi la)
    const cBinh = await connectClient(url, { userId: 9, threads: [42] });
    const cCuong = await connectClient(url, { userId: 10 });
    const cChi = await connectClient(url, { userId: 11 });
    const cDung = await connectClient(url, { userId: 12, threads: [42] });
    const cEm = await connectClient(url, { userId: 14 });
    clients.push(cBinh, cCuong, cChi, cDung, cEm);
    await wait(80);

    const onlineHits = { An: 0, Binh: 0, Cuong: 0, Chi: 0, Dung: 0, Em: 0 };
    const offlineHits = { Binh: 0, Cuong: 0, Dung: 0, Em: 0 };
    const watch = (c, name, trackOffline = false) =&gt; {
      c.on('presence:update', (p) =&gt; {
        if (p.userId !== 7) return;
        if (p.online) onlineHits[name] += 1;
        else if (trackOffline) offlineHits[name] += 1;
      });
    };
    watch(cBinh, 'Binh', true);
    watch(cCuong, 'Cuong', true);
    watch(cChi, 'Chi');
    watch(cDung, 'Dung', true);
    watch(cEm, 'Em', true);

    // An(7) ket noi -&gt; chi Binh(9), Cuong(10), Dung(12) duoc nhan online:true (gan listener TRUOC khi connect de bat ca self-echo!)
    const cAn = await connectClient(url, { userId: 7, threads: [42] }, {}, (c) =&gt; watch(c, 'An'));
    clients.push(cAn);
    await wait(120);

    // Do so lan JSON.stringify cho 1 luot emitPresenceTo toi 3 nguoi
    const origStringify = JSON.stringify;
    let stringifyCalls = 0;
    JSON.stringify = (...args) =&gt; {
      stringifyCalls += 1;
      return origStringify(...args);
    };
    emitPresenceTo(gw.io, [9, 10, 12], { userId: 999, online: true, lastSeen: 1 });
    JSON.stringify = origStringify;

    // 3b: Do cache-aside Redis + TTL + invalidation
    await redis.del('presence:audience:7');
    await redis.del('presence:audience:14');
    db.resetStats();
    const audMiss = await gw.audienceService.getAudienceCached(7);
    const queriesAfterMiss = db.stats.audienceQueries;
    const ttlAfterMiss = await redis.ttl('presence:audience:7');

    const audHit = await gw.audienceService.getAudienceCached(7);
    const queriesAfterHit = db.stats.audienceQueries;

    // Ket ban An(7) &lt;-&gt; Em(14): chua invalidate -&gt; cache cu; sau invalidate -&gt; ca hai deu thay nhau
    db.addFriendship(7, 14);
    const audStale = await gw.audienceService.getAudienceCached(7);
    await gw.audienceService.invalidateFriendship(7, 14);
    const audAfterInv7 = await gw.audienceService.getAudienceCached(7);
    const audAfterInv14 = await gw.audienceService.getAudienceCached(14);
    // Don dep quan he thu
    db.removeFriendship(7, 14);
    await gw.audienceService.invalidateFriendship(7, 14);

    // 3c: Binh(9) chan An(7) GIUA PHIEN -&gt; An ngat ket noi -&gt; Binh KHONG duoc nhan offline
    db.blockUser(9, 7);
    await gw.audienceService.invalidateBlock(9, 7);
    cAn.disconnect();
    await wait(150);

    if (onlineHits.Binh !== 1 || onlineHits.Cuong !== 1 || onlineHits.Dung !== 1) {
      issues.push(&#96;thieu nguoi trong audience nhan online: &#36;{JSON.stringify(onlineHits)}&#96;);
    }
    if (onlineHits.Chi !== 0 || onlineHits.Em !== 0 || onlineHits.An !== 0) {
      issues.push(&#96;ro presence cho nguoi ngoai audience / tat status / chinh minh: &#36;{JSON.stringify(onlineHits)}&#96;);
    }
    if (stringifyCalls !== 1) {
      issues.push(&#96;emitPresenceTo goi JSON.stringify &#36;{stringifyCalls} lan (phai la 1 voi io.to(rooms).emit)&#96;);
    }
    if (JSON.stringify(audMiss) !== '[9,10,12]' || queriesAfterMiss !== 4) {
      issues.push(&#96;computeAudienceFromDb sai: aud=&#36;{JSON.stringify(audMiss)}, dbQueries=&#36;{queriesAfterMiss}&#96;);
    }
    if (ttlAfterMiss &lt; AUDIENCE_TTL_SEC - 10 || ttlAfterMiss &gt; AUDIENCE_TTL_SEC) {
      issues.push(&#96;Redis cache TTL sai: ttl=&#36;{ttlAfterMiss} (can ~&#36;{AUDIENCE_TTL_SEC})&#96;);
    }
    if (JSON.stringify(audHit) !== '[9,10,12]' || queriesAfterHit !== 4) {
      issues.push(&#96;Redis cache HIT van cham DB: queriesAfterHit=&#36;{queriesAfterHit} (phai giu nguyen 4)&#96;);
    }
    if (audStale.includes(14)) {
      issues.push('cache khong phuc vu ban cu truoc khi invalidate');
    }
    if (!audAfterInv7.includes(14) || !audAfterInv14.includes(7)) {
      issues.push(&#96;invalidateFriendship chua xoa cache ca hai phia: aud7=&#36;{JSON.stringify(audAfterInv7)}, aud14=&#36;{JSON.stringify(audAfterInv14)}&#96;);
    }
    if (offlineHits.Binh !== 0 || offlineHits.Cuong !== 1 || offlineHits.Dung !== 1 || offlineHits.Em !== 0) {
      issues.push(&#96;chan giua phien bi ro offline hoac thieu nguoi nhan: &#36;{JSON.stringify(offlineHits)}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 3: PRESENCE AUDIENCE, REDIS CACHE &amp; CHAN GIUA PHIEN ===');
      console.log(&#96;An(7) connect -&gt; online hits: Binh=&#36;{onlineHits.Binh} Cuong=&#36;{onlineHits.Cuong} Dung=&#36;{onlineHits.Dung} | Chi(off)=&#36;{onlineHits.Chi} Em(stranger)=&#36;{onlineHits.Em} An(self)=&#36;{onlineHits.An}&#96;);
      console.log(&#96;emitPresenceTo([9,10,12]) JSON.stringify calls = &#36;{stringifyCalls}&#96;);
      console.log(&#96;Cache MISS -&gt; aud=&#36;{JSON.stringify(audMiss)} dbQueries=&#36;{queriesAfterMiss} ttl=&#36;{ttlAfterMiss &gt; 0 ? '290..300s' : String(ttlAfterMiss)}&#96;);
      console.log(&#96;Cache HIT  -&gt; aud=&#36;{JSON.stringify(audHit)} dbQueries=&#36;{queriesAfterHit} (tang &#36;{queriesAfterHit - queriesAfterMiss} truy van)&#96;);
      console.log(&#96;Invalidate ket ban (7,14): truoc=&#36;{audStale.includes(14)} | sau: aud7_co_14=&#36;{audAfterInv7.includes(14)} aud14_co_7=&#36;{audAfterInv14.includes(7)}&#96;);
      console.log(&#96;Binh(9) chan An(7) giua phien -&gt; An disconnect -&gt; offline hits: Binh=&#36;{offlineHits.Binh} Cuong=&#36;{offlineHits.Cuong} Dung=&#36;{offlineHits.Dung} Em=&#36;{offlineHits.Em}&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 4: Multi-tab Ref Counting, Debounce &amp; 2-Worker Redis Presence ========================
async function runTask4(redis, { quiet = false } = {}) {
  const portSingle = 19172;
  const portRelay = 19177;
  const portW1 = 19173;
  const portW2 = 19174;
  const db = createLabDb();
  await redis.flushDb();

  const gwSingle = createPresenceGateway(portSingle, {
    db,
    redis,
    offlineDebounceMs: 450,
    useRedisPresence: false,
  });
  const relay = await createTcpRelay(portRelay, portSingle);

  const clients = [];
  const issues = [];
  let gwW1 = null;
  let pub1 = null;
  let sub1 = null;
  let childW2 = null;

  try {
    // --- 4a: Single worker — 2 tab + lastSeen + disconnect debounce ---
    const urlSingle = &#96;http://127.0.0.1:&#36;{portSingle}&#96;;
    const urlRelay = &#96;http://127.0.0.1:&#36;{portRelay}&#96;;

    const cBinh = await connectClient(urlSingle, { userId: 9, threads: [42] });
    clients.push(cBinh);
    const events4a = [];
    cBinh.on('presence:update', (p) =&gt; {
      if (p.userId === 7) events4a.push(p);
    });

    // Mo 2 tab cua An(7) -&gt; chi phat online:true DUNG 1 lan
    const tab1 = await connectClient(urlSingle, { userId: 7, threads: [42] });
    const tab2 = await connectClient(urlSingle, { userId: 7, threads: [42] });
    clients.push(tab1, tab2);
    await wait(100);
    const onlineAfterTwoTabs = events4a.filter((e) =&gt; e.online).length;

    // Dong tab 2 khi tab 1 van mo -&gt; KHONG duoc phat offline
    tab2.disconnect();
    await wait(120);
    const offlineAfterCloseOneTab = events4a.filter((e) =&gt; !e.online).length;

    // Dong tab 1 (client namespace disconnect) -&gt; phat offline NGAY + co lastSeen
    tab1.disconnect();
    await wait(120);
    const offlineEventsAfterLastTab = events4a.filter((e) =&gt; !e.online);
    const offlineAfterLastTab = offlineEventsAfterLastTab.length;
    const hasLastSeen =
      offlineEventsAfterLastTab.length &gt; 0 &amp;&amp;
      typeof offlineEventsAfterLastTab[0].lastSeen === 'number' &amp;&amp;
      offlineEventsAfterLastTab[0].lastSeen &gt; 0 &amp;&amp;
      typeof db.getUser(7)?.lastActiveAt === 'number';

    // Test debounce: An ket noi qua TCP relay -&gt; rot mang (transport close) -&gt; noi lai sau 150 ms (&lt; 450 ms)
    events4a.length = 0;
    const tabBlip = await connectClient(urlRelay, { userId: 7, threads: [42] }, { reconnection: true, reconnectionDelay: 120, reconnectionDelayMax: 150 });
    clients.push(tabBlip);
    await wait(80);
    events4a.length = 0; // bo qua online lan dau

    const reconnected = new Promise((r) =&gt; {
      tabBlip.once('disconnect', () =&gt; {
        tabBlip.once('gateway:ready', r);
      });
      setTimeout(r, 1500);
    });
    relay.dropAll(); // gay transport close that!
    await reconnected;
    await wait(550); // cho qua cua so debounce 450 ms de chac khong nhay offline
    const blipOffline = events4a.filter((e) =&gt; !e.online).length;
    const blipDupOnline = events4a.filter((e) =&gt; e.online).length;

    // Rot mang han (khong reconnect) -&gt; sau cua so debounce phai phat dung 1 offline
    tabBlip.io.reconnection(false);
    events4a.length = 0;
    relay.dropAll();
    await wait(180);
    const offlineBeforeDebounce = events4a.filter((e) =&gt; !e.online).length;
    await wait(450);
    const offlineAfterDebounce = events4a.filter((e) =&gt; !e.online).length;
    tabBlip.close();

    // --- 4b: 2 worker (Redis adapter) + Redis SADD/SREM/SCARD + Worker 2 kill -9 orphan vs fetchSockets ---
    await redis.del('presence:sockets:7');
    pub1 = redis.duplicate();
    sub1 = redis.duplicate();
    await Promise.all([pub1.connect(), sub1.connect()]);
    gwW1 = createPresenceGateway(portW1, {
      db,
      redis,
      adapter: createAdapter(pub1, sub1),
      offlineDebounceMs: 0,
      useRedisPresence: true,
    });

    const selfPath = fileURLToPath(import.meta.url);
    childW2 = fork(selfPath, [], {
      env: {
        ...process.env,
        LAB4_CRASH_WORKER: '1',
        LAB4_WORKER_PORT: String(portW2),
        LAB4_REDIS_URL: redis.options?.url ?? 'redis://127.0.0.1:19179',
      },
      stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
    });
    await new Promise((resolve, reject) =&gt; {
      const t = setTimeout(() =&gt; reject(new Error('worker 2 timeout')), 5000);
      childW2.once('message', (m) =&gt; {
        if (m === 'ready') {
          clearTimeout(t);
          resolve();
        }
      });
      childW2.once('exit', (code) =&gt; {
        clearTimeout(t);
        reject(new Error(&#96;worker 2 exited early: &#36;{code}&#96;));
      });
    });

    const cWatcherW1 = await connectClient(&#96;http://127.0.0.1:&#36;{portW1}&#96;, { userId: 9, threads: [42] });
    clients.push(cWatcherW1);
    const clusterEvents = [];
    cWatcherW1.on('presence:update', (p) =&gt; {
      if (p.userId === 7) clusterEvents.push(p);
    });

    const tabW1 = await connectClient(&#96;http://127.0.0.1:&#36;{portW1}&#96;, { userId: 7, threads: [42] });
    const tabW2 = await connectClient(&#96;http://127.0.0.1:&#36;{portW2}&#96;, { userId: 7, threads: [42] });
    clients.push(tabW1, tabW2);
    await wait(120);

    const clusterOnlineCount = clusterEvents.filter((e) =&gt; e.online).length;
    const scardBothOpen = await redis.sCard('presence:sockets:7');
    const ttlSocketsKey = await redis.ttl('presence:sockets:7');

    // Dong tab A tren worker 1 (tab B van mo o worker 2)
    tabW1.disconnect();
    await wait(150);
    const clusterOfflineAfterCloseW1 = clusterEvents.filter((e) =&gt; !e.online).length;
    const scardAfterCloseW1 = await redis.sCard('presence:sockets:7');
    const fetchAfterCloseW1 = (await gwW1.io.in('user:7').fetchSockets()).length;

    // Giet worker 2 bang SIGKILL (crash that!) -&gt; quan sat SCARD mo coi vs fetchSockets = 0
    childW2.kill('SIGKILL');
    await new Promise((r) =&gt; childW2.once('exit', r));
    childW2 = null;
    await wait(200);
    const scardAfterCrash = await redis.sCard('presence:sockets:7');
    const fetchAfterCrash = (await gwW1.io.in('user:7').fetchSockets()).length;

    if (onlineAfterTwoTabs !== 1) issues.push(&#96;mo 2 tab phat online &#36;{onlineAfterTwoTabs} lan (phai la 1)&#96;);
    if (offlineAfterCloseOneTab !== 0) issues.push(&#96;dong 1/2 tab van phat offline (&#36;{offlineAfterCloseOneTab})&#96;);
    if (offlineAfterLastTab !== 1 || !hasLastSeen) issues.push(&#96;dong tab cuoi sai: offline=&#36;{offlineAfterLastTab}, hasLastSeen=&#36;{hasLastSeen}&#96;);
    if (blipOffline !== 0 || blipDupOnline !== 0) issues.push(&#96;chop mang 150ms van nhay presence: offline=&#36;{blipOffline}, dupOnline=&#36;{blipDupOnline}&#96;);
    if (offlineBeforeDebounce !== 0 || offlineAfterDebounce !== 1) {
      issues.push(&#96;debounce transport close sai: truoc=&#36;{offlineBeforeDebounce} (phai 0), sau=&#36;{offlineAfterDebounce} (phai 1)&#96;);
    }
    if (clusterOnlineCount !== 1 || scardBothOpen !== 2 || ttlSocketsKey &lt;= 0) {
      issues.push(&#96;2-worker Redis SADD/SCARD/EXPIRE sai: online=&#36;{clusterOnlineCount}, scard=&#36;{scardBothOpen}, ttl=&#36;{ttlSocketsKey}&#96;);
    }
    if (clusterOfflineAfterCloseW1 !== 0 || scardAfterCloseW1 !== 1 || fetchAfterCloseW1 !== 1) {
      issues.push(&#96;dong tab W1 (W2 con mo) sai: offline=&#36;{clusterOfflineAfterCloseW1}, scard=&#36;{scardAfterCloseW1}, fetchSockets=&#36;{fetchAfterCloseW1}&#96;);
    }
    if (scardAfterCrash !== 1 || fetchAfterCrash !== 0) {
      issues.push(&#96;sau kill -9 W2: scard=&#36;{scardAfterCrash} (ky vong 1 mo coi), fetchSockets=&#36;{fetchAfterCrash} (ky vong 0)&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 4: NHIEU TAB, DEBOUNCE &amp; CUM 2 WORKER REDIS ===');
      console.log(&#96;4a Single worker: mo 2 tab -&gt; online=&#36;{onlineAfterTwoTabs} | dong tab 2 -&gt; offline=&#36;{offlineAfterCloseOneTab} | dong tab 1 -&gt; offline=&#36;{offlineAfterLastTab} (hasLastSeen=&#36;{hasLastSeen})&#96;);
      console.log(&#96;4a Debounce transport close: chop 150ms -&gt; offline=&#36;{blipOffline} dupOnline=&#36;{blipDupOnline} | rot han -&gt; truocDebounce=&#36;{offlineBeforeDebounce} sauDebounce=&#36;{offlineAfterDebounce}&#96;);
      console.log(&#96;4b 2 worker (Redis): mo W1+W2 -&gt; online=&#36;{clusterOnlineCount} SCARD=&#36;{scardBothOpen} TTL_set=&#36;{ttlSocketsKey &gt; 0} | dong tab W1 -&gt; offline=&#36;{clusterOfflineAfterCloseW1} SCARD=&#36;{scardAfterCloseW1} fetchSockets=&#36;{fetchAfterCloseW1}&#96;);
      console.log(&#96;4b Worker 2 kill -9: SCARD=&#36;{scardAfterCrash} (mo coi cho TTL) vs W1 fetchSockets=&#36;{fetchAfterCrash} (tu lanh)&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    if (childW2) {
      try {
        childW2.kill('SIGKILL');
      } catch {}
    }
    await relay.close();
    await gwSingle.close();
    if (gwW1) await gwW1.close();
    await wait(30);
    if (pub1) await pub1.quit().catch(() =&gt; {});
    if (sub1) await sub1.quit().catch(() =&gt; {});
  }
}

// ======================== NHIEM VU 5: Typing Indicator (Throttle, Auto-clear, Rate Limit) ========================
async function runTask5({ quiet = false } = {}) {
  const port = 19175;
  const db = createLabDb();
  const gw = createPresenceGateway(port, { db, offlineDebounceMs: 0, typingRateLimit: 5 });
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    // 10 thanh vien trong thread:99 (User 20 go, Users 21..29 nhan)
    const members = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =&gt; connectClient(url, { userId: 20 + idx, threads: [99] })),
    );
    clients.push(...members);
    const typer = members[0];
    const receivers = members.slice(1);

    let rxPackets60 = 0;
    let serverIn60 = 0;
    const countServer = () =&gt; {
      serverIn60 += 1;
    };
    const typerServerSock = [...gw.io.sockets.sockets.values()].find((s) =&gt; s.data.userId === 20);
    typerServerSock.on('thread:typing', countServer);
    const countRx60 = () =&gt; {
      rxPackets60 += 1;
    };
    for (const r of receivers) {
      r.on('thread:typing', countRx60);
    }

    // 5a: Tin nhan 60 ky tu (nen thoi gian 6x so voi prod 3s: throttleMs=500, stopDebounceMs=350, 20ms/phim = 1200ms)
    const sender = createTypingSender(typer, 99, { throttleMs: 500, stopDebounceMs: 350 });
    const MESSAGE_60 = 'Mai 7h30 hop nhom LabFlow o thu vien nhe, nho mang laptop!!'; // 59 -&gt; pad thanh 60
    const text60 = MESSAGE_60.padEnd(60, '!');
    for (let i = 0; i &lt; text60.length; i++) {
      sender.onKeystroke();
      await wait(20);
    }
    await wait(450);
    sender.destroy();
    typerServerSock.off('thread:typing', countServer);
    for (const r of receivers) {
      r.off('thread:typing', countRx60);
    }

    // 5b: Tab nguoi go bi dong dot ngot (khong co isTyping:false) -&gt; receiver phai auto-clear sau 400ms
    const rxWatcher = createTypingReceiver(receivers[0], { autoClearMs: 400 });
    const crashTyper = await connectClient(url, { userId: 30, threads: [99] });
    clients.push(crashTyper);
    crashTyper.emit('thread:typing', { threadId: 99, isTyping: true });
    await wait(80);
    const typingWhileActive = rxWatcher.getTypingUsers();
    crashTyper.close(); // chet dot ngot, khong gui isTyping:false!
    await wait(550);
    const typingAfterTimeout = rxWatcher.getTypingUsers();
    rxWatcher.destroy();

    // 5c: Client doc hai / bug ban 100 event typing lien tuc trong 1 burst -&gt; server rate limit 5/s
    let spamPacketsTo9 = 0;
    const onSpam = () =&gt; {
      spamPacketsTo9 += 1;
    };
    for (const r of receivers) r.on('thread:typing', onSpam);

    const attacker = await connectClient(url, { userId: 31, threads: [99] });
    clients.push(attacker);
    for (let i = 0; i &lt; 100; i++) {
      attacker.emit('thread:typing', { threadId: 99, isTyping: true });
    }
    await wait(180);
    const rateLimiterSizeBeforeDisconnect = gw.rateLimiters.size;
    attacker.disconnect();
    await wait(100);
    const rateLimiterSizeAfterDisconnect = gw.rateLimiters.size;
    for (const r of receivers) r.off('thread:typing', onSpam);

    // Kiem dieu kien PASS
    if (serverIn60 &gt; 5 || rxPackets60 &gt; 45 || serverIn60 &lt; 2) {
      issues.push(&#96;60 phim van ban qua nhieu goi: serverIn=&#36;{serverIn60} (ky vong &lt;=5), rx9=&#36;{rxPackets60} (ky vong &lt;=45)&#96;);
    }
    if (JSON.stringify(typingWhileActive) !== '[30]' || typingAfterTimeout.length !== 0) {
      issues.push(&#96;auto-clear hong: lucDangGo=&#36;{JSON.stringify(typingWhileActive)}, sau400ms=&#36;{JSON.stringify(typingAfterTimeout)} (phai [])&#96;);
    }
    if (spamPacketsTo9 !== 45) {
      issues.push(&#96;rate limit 5/s sai: 100 burst phat toi 9 nguoi = &#36;{spamPacketsTo9} goi (phai la 5*9 = 45)&#96;);
    }
    if (rateLimiterSizeBeforeDisconnect === 0 || rateLimiterSizeAfterDisconnect &gt;= rateLimiterSizeBeforeDisconnect) {
      issues.push(&#96;rateLimiters chua don khi disconnect: truoc=&#36;{rateLimiterSizeBeforeDisconnect}, sau=&#36;{rateLimiterSizeAfterDisconnect}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 5: TYPING INDICATOR (THROTTLE, AUTO-CLEAR, RATE LIMIT) ===');
      console.log(&#96;5a 60 phim (thread 10 nguoi): server nhan=&#36;{serverIn60} | goi toi 9 nguoi=&#36;{rxPackets60}&#96;);
      console.log(&#96;5b Mat goi stop (tab chet dot ngot): dang go=&#36;{JSON.stringify(typingWhileActive)} -&gt; sau 400ms=&#36;{JSON.stringify(typingAfterTimeout)}&#96;);
      console.log(&#96;5c Burst 100 su kien typing -&gt; goi toi 9 nguoi=&#36;{spamPacketsTo9} (gioi han 5/s = 45) | rateLimiters: truoc=&#36;{rateLimiterSizeBeforeDisconnect} -&gt; sau=&#36;{rateLimiterSizeAfterDisconnect}&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== NHIEM VU 6: Read Receipt (3 muc, Visibility Guard, Watermark &amp; Opt-out) ========================
async function runTask6({ quiet = false } = {}) {
  const port = 19176;
  const db = createLabDb();
  const gw = createPresenceGateway(port, { db, offlineDebounceMs: 0 });
  const clients = [];
  const issues = [];

  try {
    const url = &#96;http://127.0.0.1:&#36;{port}&#96;;
    const cNam = await connectClient(url, { userId: 16, threads: [50] });
    const cHa = await connectClient(url, { userId: 15, threads: [50] });
    clients.push(cNam, cHa);

    const deliveredLog = [];
    const readLog = [];
    const readBatchLog = [];
    cNam.on('chat:delivered', (d) =&gt; deliveredLog.push(d));
    cNam.on('chat:read', (r) =&gt; readLog.push(r));
    cNam.on('chat:read-batch', (rb) =&gt; readBatchLog.push(rb));

    // 6a: Tab cua Ha(15) dang AN -&gt; Nam(16) gui tin #1 -&gt; SENT + DELIVERED, CHUA READ!
    let haVisibility = 'hidden';
    const haClient = createReadReceiptClient(cHa, {
      threadId: 50,
      getVisibilityState: () =&gt; haVisibility,
      mode: 'watermark',
      batchIntervalMs: 80,
    });

    const sentAck1 = await emitAck(cNam, 'chat:send', { threadId: 50, text: 'Mai 7h30 hop nhom nhe' });
    await wait(140);
    const deliveredWhileHidden = deliveredLog.length;
    const readWhileHidden = readLog.length;

    // Ha mo tab len ('visible') -&gt; luc nay moi duoc phat READ!
    haVisibility = 'visible';
    haClient.onVisibilityChange('visible');
    haClient.flush();
    await wait(140);
    const readAfterVisible = readLog.length;
    const lastReadIdAfterVisible = readLog[readLog.length - 1]?.lastReadMessageId ?? readLog[readLog.length - 1]?.messageId ?? null;
    haClient.destroy();

    // 6b: Cuon qua 50 tin nhan — so sanh 3 che do: single vs batch (5 lo x 10) vs watermark (1 moc)
    async function measureMode(mode) {
      db.resetStats();
      let senderEvents = 0;
      const inc = () =&gt; {
        senderEvents += 1;
      };
      cNam.on('chat:read', inc);
      cNam.on('chat:read-batch', inc);

      let clientEventsUp = 0;
      const origEmit = cHa.emit.bind(cHa);
      cHa.emit = (ev, ...args) =&gt; {
        if (ev.startsWith('chat:mark-read')) clientEventsUp += 1;
        return origEmit(ev, ...args);
      };

      const cli = createReadReceiptClient(cHa, {
        threadId: 50,
        getVisibilityState: () =&gt; 'visible',
        mode,
        batchIntervalMs: 10000, // xa chu dong theo tung lo 10 tin de xac dinh 100%
      });
      for (let i = 1; i &lt;= 50; i++) {
        cli.onMessageInView(100 + i);
        if (mode === 'batch' &amp;&amp; i % 10 === 0) cli.flush();
      }
      if (mode === 'watermark') cli.flush();
      await wait(150);
      cli.destroy();
      cHa.emit = origEmit;
      cNam.off('chat:read', inc);
      cNam.off('chat:read-batch', inc);
      return { eventsUp: clientEventsUp, dbWrites: db.stats.readWrites, eventsToSender: senderEvents };
    }

    const costSingle = await measureMode('single');
    const costBatch = await measureMode('batch');
    const costWatermark = await measureMode('watermark');

    // 6c: Ha(15) tat readReceiptsEnabled -&gt; van SENT + DELIVERED, nhung 0 READ va 0 dbReadWrites
    db.setReadReceiptsEnabled(15, false);
    db.resetStats();
    const prevDelivered = deliveredLog.length;
    const prevRead = readLog.length;
    const haOptOut = createReadReceiptClient(cHa, {
      threadId: 50,
      getVisibilityState: () =&gt; 'visible',
      mode: 'watermark',
      batchIntervalMs: 10000,
    });
    const sentAck2 = await emitAck(cNam, 'chat:send', { threadId: 50, text: 'Tin nhan khi tat read receipt' });
    await wait(100);
    haOptOut.onMessageInView(sentAck2.messageId);
    haOptOut.flush();
    await wait(120);
    const optOutDeliveredDelta = deliveredLog.length - prevDelivered;
    const optOutReadDelta = readLog.length - prevRead;
    const optOutReadWrites = db.stats.readWrites;
    haOptOut.destroy();

    if (!sentAck1?.ok || deliveredWhileHidden !== 1) {
      issues.push(&#96;muc SENT/DELIVERED sai: ack=&#36;{JSON.stringify(sentAck1)}, delivered=&#36;{deliveredWhileHidden}&#96;);
    }
    if (readWhileHidden !== 0) {
      issues.push(&#96;BUG TAB AN: tab dang hidden nhung van phat READ (&#36;{readWhileHidden})&#96;);
    }
    if (readAfterVisible !== 1 || lastReadIdAfterVisible !== sentAck1.messageId) {
      issues.push(&#96;khi tab chuyen sang visible khong phat READ dung: count=&#36;{readAfterVisible}, id=&#36;{lastReadIdAfterVisible}&#96;);
    }
    if (costSingle.eventsUp !== 50 || costSingle.dbWrites !== 50 || costSingle.eventsToSender !== 50) {
      issues.push(&#96;che do single (50 tin) sai: &#36;{JSON.stringify(costSingle)}&#96;);
    }
    if (costBatch.eventsUp !== 5 || costBatch.dbWrites !== 50 || costBatch.eventsToSender !== 5) {
      issues.push(&#96;che do batch (5 lo x 10) sai: &#36;{JSON.stringify(costBatch)} (ky vong 5/50/5)&#96;);
    }
    if (costWatermark.eventsUp !== 1 || costWatermark.dbWrites !== 1 || costWatermark.eventsToSender !== 1) {
      issues.push(&#96;che do watermark (50 tin) sai: &#36;{JSON.stringify(costWatermark)} (ky vong 1/1/1)&#96;);
    }
    if (!sentAck2?.ok || optOutDeliveredDelta !== 1 || optOutReadDelta !== 0 || optOutReadWrites !== 0) {
      issues.push(&#96;tat readReceiptsEnabled van ro READ: deliv=&#36;{optOutDeliveredDelta}, read=&#36;{optOutReadDelta}, dbWrites=&#36;{optOutReadWrites}&#96;);
    }

    const pass = issues.length === 0;
    if (!quiet) {
      console.log('=== NHIEM VU 6: READ RECEIPT 3 MUC, TAB AN, WATERMARK &amp; OPT-OUT ===');
      console.log(&#96;6a Tin #&#36;{sentAck1.messageId} khi tab Ha AN: SENT=&#36;{sentAck1.ok} DELIVERED=&#36;{deliveredWhileHidden} READ=&#36;{readWhileHidden} -&gt; mo tab visible: READ=&#36;{readAfterVisible} (id=&#36;{lastReadIdAfterVisible})&#96;);
      console.log(&#96;6b 50 tin | single:    up=&#36;{costSingle.eventsUp} db=&#36;{costSingle.dbWrites} down=&#36;{costSingle.eventsToSender}&#96;);
      console.log(&#96;6b 50 tin | batch 5x10: up=&#36;{costBatch.eventsUp} db=&#36;{costBatch.dbWrites} down=&#36;{costBatch.eventsToSender}&#96;);
      console.log(&#96;6b 50 tin | watermark: up=&#36;{costWatermark.eventsUp} db=&#36;{costWatermark.dbWrites} down=&#36;{costWatermark.eventsToSender}&#96;);
      console.log(&#96;6c Tat readReceiptsEnabled: SENT=&#36;{sentAck2.ok} DELIVERED=&#36;{optOutDeliveredDelta} READ=&#36;{optOutReadDelta} dbReadWrites=&#36;{optOutReadWrites}&#96;);
      if (!pass) {
        for (const msg of issues) console.log(&#96;  [LOI] &#36;{msg}&#96;);
      }
      console.log(&#96;KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    }
    return { pass, issues };
  } finally {
    closeClients(clients);
    await gw.close();
  }
}

// ======================== DIEU PHOI CHINH ========================
const cmd = process.argv[2] ?? 'all';
const needsRedis = ['diagnose', '3', '4', 'all'].includes(cmd);
let tempRedis = null;
let redisClient = null;
let exitCode = 0;

try {
  if (needsRedis) {
    tempRedis = await startTempRedis(19179);
    redisClient = createClient({ url: tempRedis.url });
    await redisClient.connect();
  }

  if (cmd === 'diagnose') {
    console.log('=== CHAN DOAN 5 SU CO SPRINT 4 TREN MA KHOI DAU ===');
    const r3 = await runTask3(redisClient, { quiet: false });
    console.log('');
    const r4 = await runTask4(redisClient, { quiet: false });
    console.log('');
    const r5 = await runTask5({ quiet: false });
    console.log('');
    const r6 = await runTask6({ quiet: false });
    const passed = [r3, r4, r5, r6].filter((r) =&gt; r.pass).length;
    console.log('');
    console.log(&#96;=== TONG KET CHAN DOAN: &#36;{passed}/4 nhiem vu PASS (&#36;{4 - passed} nhiem vu DANG HONG) ===&#96;);
    exitCode = 0;
  } else if (cmd === '3') {
    const r = await runTask3(redisClient);
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === '4') {
    const r = await runTask4(redisClient);
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === '5') {
    const r = await runTask5();
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === '6') {
    const r = await runTask6();
    exitCode = r.pass ? 0 : 1;
  } else if (cmd === 'all') {
    const results = [
      ['Nhiem vu 3 (Presence Audience &amp; Redis Cache)', await runTask3(redisClient, { quiet: true })],
      ['Nhiem vu 4 (Multi-tab, Debounce &amp; 2-Worker Redis)', await runTask4(redisClient, { quiet: true })],
      ['Nhiem vu 5 (Typing Throttle, Auto-clear &amp; Rate Limit)', await runTask5({ quiet: true })],
      ['Nhiem vu 6 (Read Receipt 3 muc, Watermark &amp; Opt-out)', await runTask6({ quiet: true })],
    ];
    let okCount = 0;
    for (const [label, r] of results) {
      if (r.pass) okCount += 1;
      console.log(&#96;&#36;{r.pass ? '[PASS]' : '[FAIL]'} &#36;{label}&#96;);
      if (!r.pass) {
        for (const msg of r.issues) console.log(&#96;       -&gt; &#36;{msg}&#96;);
      }
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{okCount}/&#36;{results.length} nhiem vu PASS ===&#96;);
    exitCode = okCount === results.length ? 0 : 1;
  } else {
    console.error(&#96;Tham so khong hop le: &#36;{cmd}. Dung: diagnose | 3 | 4 | 5 | 6 | all&#96;);
    exitCode = 2;
  }
} finally {
  if (redisClient) await redisClient.quit().catch(() =&gt; {});
  if (tempRedis) await tempRedis.close().catch(() =&gt; {});
}
process.exit(exitCode);
EOF

cat &gt; chay/io-lab-4/khoi-dau/presence-gateway.mjs &lt;&lt;'EOF'
// presence-gateway.mjs — Ma KHOI DAU HONG cua LabFlow Live Desk (Sprint 4)
// Hoc vien sua cac khoi TODO trong tep nay de qua 4 nhiem vu (3, 4, 5, 6).

import { Server } from 'socket.io';

export const AUDIENCE_TTL_SEC = 300; // 5 phut (Bai 4.2)
export const PRESENCE_SOCKET_TTL_SEC = 3600; // 1 gio backup TTL cho Redis Set (Bai 4.3)
export const TYPING_RATE_LIMIT_PER_SEC = 5; // toi da 5 su kien typing/giay/socket (Bai 4.4)

// ============================================================================
// NHIEM VU 3 (Bai 4.1): Phat presence theo dung audience, KHONG io.emit
// ============================================================================
export function emitPresenceTo(io, audience, payload) {
  // TODO (Nhiem vu 3):
  // Ma hong: io.emit phat toi TAT CA socket -&gt; bao O(N^2) khi deploy va ro cho nguoi la.
  // Sua: neu audience rong thi return; gom thanh mang room ['user:9', ...] va goi
  // MỘT luot io.to(rooms).emit('presence:update', payload) (chi JSON.stringify 1 lan).
  io.emit('presence:update', payload);
}

// ============================================================================
// NHIEM VU 3 (Bai 4.2): Tinh audience co loc rieng tu + Cache-aside Redis + Invalidate
// ============================================================================
export function createAudienceService(db, redis) {
  const keyOf = (userId) =&gt; &#96;presence:audience:&#36;{userId}&#96;;

  async function computeAudienceFromDb(userId) {
    // TODO (Nhiem vu 3):
    // Ma hong: chi gop ban be + thread peers, QUEN loai chinh userId,
    // QUEN loc nguoi chan / bi chan (findBlockedBetween),
    // va QUEN loc tai khoan bi khoa hoac tat showActiveStatus (findVisibleEnabledUsers).
    const [friendIds, threadPeerIds] = await Promise.all([
      db.findFriendIds(userId),
      db.findThreadPeerIds(userId),
    ]);
    return [...new Set([...friendIds, ...threadPeerIds])].sort((a, b) =&gt; a - b);
  }

  async function getAudienceCached(userId) {
    // TODO (Nhiem vu 3):
    // Ma hong: khong doc/ghi Redis -&gt; moi lan connect/disconnect deu danh thang xuong DB.
    // Sua: doc redis.get(keyOf(userId)); neu co tra JSON.parse; neu miss thi goi
    // computeAudienceFromDb(userId) va luu redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh)).
    return computeAudienceFromDb(userId);
  }

  async function invalidateUsers(userIds) {
    // TODO (Nhiem vu 3):
    // Xoa cac key presence:audience:&lt;id&gt; trong Redis bang redis.del(keys).
    void userIds;
    void redis;
    void keyOf;
  }

  return {
    keyOf,
    computeAudienceFromDb,
    getAudienceCached,
    invalidateFriendship: (userA, userB) =&gt; invalidateUsers([userA, userB]),
    invalidateThread: (participantIds) =&gt; invalidateUsers(participantIds),
    invalidateBlock: (blockerId, blockedId) =&gt; invalidateUsers([blockerId, blockedId]),
  };
}

// ============================================================================
// NHIEM VU 3, 4, 5, 6: Gateway Socket.IO cho Presence, Multi-tab, Typing &amp; Read Receipt
// ============================================================================
export function createPresenceGateway(
  port,
  {
    db,
    redis = null,
    adapter = null,
    offlineDebounceMs = 2000,
    useRedisPresence = false,
    typingRateLimit = TYPING_RATE_LIMIT_PER_SEC,
  } = {},
) {
  const io = new Server(port, adapter ? { adapter } : undefined);
  const audienceService = createAudienceService(db, redis);
  let closed = false;

  // Cau truc cho Nhiem vu 4 &amp; 5
  const onlineUserIds = new Set(); // Ma hong: chi giu Set&lt;userId&gt;, khong dem so socket
  const socketsByUser = new Map(); // Map&lt;userId, Set&lt;socketId&gt;&gt;
  const pendingOfflineTimers = new Map(); // Map&lt;userId, Timeout&gt;
  const rateLimiters = new Map(); // Map&lt;socketId, { count, reset }&gt;

  const socketKeyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;

  io.on('connection', async (socket) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    const initialThreads = Array.isArray(socket.handshake.auth?.threads)
      ? socket.handshake.auth.threads
      : [];

    socket.data.userId = userId;
    socket.join(&#96;user:&#36;{userId}&#96;);
    for (const tid of initialThreads) {
      socket.join(&#96;thread:&#36;{tid}&#96;);
    }

    // --- TODO (Nhiem vu 3 &amp; 4): Presence connect ---
    // Ma hong 1 (Bai 4.2): chot audience luc connect vao socket.data roi dung lai luc disconnect
    // -&gt; neu bi chan giua phien, nguoi chan van nhan offline!
    // Ma hong 2 (Bai 4.3): khong dem so socket (reference counting) -&gt; mo 2 tab phat online 2 lan,
    // dong 1 tab da bao offline; khong huy debounce; khong dung Redis SADD/SCARD khi useRedisPresence=true.
    socket.data.presenceAudience = await audienceService.getAudienceCached(userId);
    onlineUserIds.add(userId);
    emitPresenceTo(io, socket.data.presenceAudience, {
      userId,
      online: true,
      lastSeen: Date.now(),
    });

    // --- TODO (Nhiem vu 5 - Bai 4.4): Typing indicator + Server rate limit ---
    // Ma hong: KHONG co rate limit -&gt; client doc hai/loi ban 100 event/giay lam tran bang thong!
    // Sua: gioi han toi da typingRateLimit (mac dinh 5) su kien / 1000 ms moi socket;
    // vuot nguong thi im lang bo qua; nho xoa rateLimiters.delete(socket.id) khi disconnect.
    socket.on('thread:typing', ({ threadId, isTyping }) =&gt; {
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('thread:typing', {
        threadId,
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    // --- NHIEM VU 6 (Bai 4.5): Read Receipt 3 muc (SENT / DELIVERED / READ) ---
    socket.on('chat:send', async ({ threadId, text }, ack) =&gt; {
      const msg = await db.insertMessage({ threadId, senderId: userId, text });
      if (typeof ack === 'function') {
        ack({ ok: true, messageId: msg.id }); // Muc 1: SENT
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:new-message', msg);
    });

    socket.on('chat:new-message-ack', async ({ messageId }) =&gt; {
      const msg = db.getMessage(messageId);
      if (!msg) return;
      await db.upsertDelivery(messageId, userId); // Muc 2: DELIVERED
      io.to(&#96;user:&#36;{msg.senderId}&#96;).emit('chat:delivered', {
        messageId,
        userId,
      });
    });

    // TODO (Nhiem vu 6): Kiem tra readReceiptsEnabled truoc khi ghi/phat READ o ca 3 handler duoi day!
    socket.on('chat:mark-read', async ({ threadId, messageId }) =&gt; {
      await db.insertMessageSeen(messageId, userId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        messageId,
      });
    });

    socket.on('chat:mark-read-batch', async ({ threadId, messageIds }) =&gt; {
      for (const messageId of messageIds ?? []) {
        await db.insertMessageSeen(messageId, userId);
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read-batch', {
        threadId,
        userId,
        messageIds: messageIds ?? [],
      });
    });

    socket.on('chat:mark-read-watermark', async ({ threadId, lastReadMessageId }) =&gt; {
      await db.upsertThreadReadWatermark(threadId, userId, lastReadMessageId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        lastReadMessageId,
      });
    });

    // --- TODO (Nhiem vu 3 &amp; 4): Presence disconnect ---
    socket.on('disconnect', async (reason) =&gt; {
      if (closed) return;
      void reason;
      void offlineDebounceMs;
      void useRedisPresence;
      void socketKeyOf;
      void typingRateLimit;
      onlineUserIds.delete(userId);
      const lastSeen = Date.now();
      db.updateLastActiveAt(userId, lastSeen);
      emitPresenceTo(io, socket.data.presenceAudience ?? [], {
        userId,
        online: false,
        lastSeen,
      });
    });

    socket.emit('gateway:ready', { userId });
  });

  return {
    io,
    port,
    audienceService,
    socketsByUser,
    rateLimiters,
    async close() {
      closed = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    },
  };
}

// ============================================================================
// NHIEM VU 5 (Bai 4.4): Client helper cho Typing Sender (throttle + stop debounce)
// ============================================================================
export function createTypingSender(
  socket,
  threadId,
  { throttleMs = 3000, stopDebounceMs = 3000 } = {},
) {
  let stopTimer = null;

  return {
    onKeystroke() {
      // TODO (Nhiem vu 5):
      // Ma hong: phat isTyping:true o MOI phim go (giong bug MessageInput.tsx) -&gt; 60 phim = 60 event!
      // Sua: chan nhip (throttle) toi da 1 lan isTyping:true moi throttleMs;
      // dat/reset debounce timer de gui isTyping:false sau stopDebounceMs ngung go.
      void throttleMs;
      socket.emit('thread:typing', { threadId, isTyping: true });
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() =&gt; {
        socket.emit('thread:typing', { threadId, isTyping: false });
      }, stopDebounceMs);
    },
    onSendOrClear() {
      clearTimeout(stopTimer);
      stopTimer = null;
      socket.emit('thread:typing', { threadId, isTyping: false });
    },
    destroy() {
      clearTimeout(stopTimer);
      stopTimer = null;
    },
  };
}

// ============================================================================
// NHIEM VU 5 (Bai 4.4): Client helper cho Typing Receiver (auto-clear timeout)
// ============================================================================
export function createTypingReceiver(socket, { autoClearMs = 3500 } = {}) {
  const typingUsers = new Set();

  const onTyping = ({ userId, isTyping }) =&gt; {
    // TODO (Nhiem vu 5):
    // Ma hong: chi xoa userId khi nhan isTyping:false -&gt; neu tab nguoi go chet dot ngot,
    // chi bao "dang go..." bi ket sang mai mai!
    // Sua: giu Map&lt;userId, Timeout&gt; de tu dong xoa sau autoClearMs neu khong co goi moi.
    void autoClearMs;
    if (isTyping) {
      typingUsers.add(userId);
    } else {
      typingUsers.delete(userId);
    }
  };

  socket.on('thread:typing', onTyping);

  return {
    getTypingUsers() {
      return [...typingUsers].sort((a, b) =&gt; a - b);
    },
    destroy() {
      socket.off('thread:typing', onTyping);
      typingUsers.clear();
    },
  };
}

// ============================================================================
// NHIEM VU 6 (Bai 4.5): Client helper cho Read Receipt (visibility guard + batch/watermark)
// ============================================================================
export function createReadReceiptClient(
  socket,
  {
    threadId,
    getVisibilityState = () =&gt; 'visible',
    mode = 'watermark', // 'single' | 'batch' | 'watermark'
    batchIntervalMs = 100,
  } = {},
) {
  const pendingUnread = new Set();

  const onNewMessage = (msg) =&gt; {
    if (msg.threadId !== threadId) return;
    // Muc 2: DELIVERED — may da nhan goi tin thi luon ack ngay (ke ca khi tab an)
    socket.emit('chat:new-message-ack', { messageId: msg.id });

    // TODO (Nhiem vu 6):
    // Ma hong (giong bug messagingStore.ts:1336 cua cuongthai.com):
    // danh dau READ ngay khi nhan tin ma KHONG kiem getVisibilityState() === 'visible',
    // va luon phat tung tin rieng le thay vi gom batch/watermark!
    void getVisibilityState;
    void mode;
    void batchIntervalMs;
    void pendingUnread;
    socket.emit('chat:mark-read', { threadId, messageId: msg.id });
  };

  socket.on('chat:new-message', onNewMessage);

  return {
    onMessageInView(messageId) {
      // TODO (Nhiem vu 6):
      // Ma hong: phat tung su kien chat:mark-read cho MOI tin ma khong kiem tab visible,
      // khong gom batch va khong dung moc watermark!
      socket.emit('chat:mark-read', { threadId, messageId });
    },
    onVisibilityChange(nextState) {
      // TODO (Nhiem vu 6): khi chuyen sang 'visible' thi xa cac pendingUnread theo mode
      void nextState;
    },
    flush() {
      // TODO (Nhiem vu 6): xa ngay cac tin da xem theo mode ('single' | 'batch' | 'watermark')
    },
    destroy() {
      socket.off('chat:new-message', onNewMessage);
      pendingUnread.clear();
    },
  };
}
EOF

cat &gt; chay/io-lab-4/khoi-dau/store.mjs &lt;&lt;'EOF'
// store.mjs — CSDL gia lap (mo phong PostgreSQL + Prisma cua LabFlow Live Desk)
// Hoc vien KHONG sua tep nay.

export function createLabDb() {
  const users = new Map();
  const friendships = new Set(); // "min:max"
  const threads = new Map(); // threadId -&gt; Set&lt;userId&gt;
  const blocks = new Set(); // "blocker:blocked"

  let nextMessageId = 1;
  const messages = new Map(); // messageId -&gt; { id, threadId, senderId, text }
  const messageDeliveries = new Map(); // "messageId:userId" -&gt; { messageId, userId, deliveredAt }
  const messageSeen = new Map(); // "messageId:userId" -&gt; { messageId, userId, seenAt }
  const messageReads = new Map(); // "threadId:userId" -&gt; { threadId, userId, lastReadMessageId, lastReadAt }

  const stats = {
    audienceQueries: 0,
    messageWrites: 0,
    deliveryWrites: 0,
    readWrites: 0,
  };

  function pairKey(a, b) {
    return a &lt; b ? &#96;&#36;{a}:&#36;{b}&#96; : &#96;&#36;{b}:&#36;{a}&#96;;
  }

  function seedUser(id, opts = {}) {
    users.set(id, {
      id,
      name: opts.name ?? &#96;User&#36;{id}&#96;,
      enabled: opts.enabled ?? true,
      showActiveStatus: opts.showActiveStatus ?? true,
      readReceiptsEnabled: opts.readReceiptsEnabled ?? true,
      lastActiveAt: null,
    });
  }

  // Khoi tao tap nguoi dung mau cho LabFlow Live Desk (Sprint 4)
  seedUser(7, { name: 'An' });
  seedUser(9, { name: 'Binh' });
  seedUser(10, { name: 'Cuong' });
  seedUser(11, { name: 'Chi', showActiveStatus: false }); // tat trang thai hoat dong
  seedUser(12, { name: 'Dung' }); // chung thread 42 nhung khong phai ban be
  seedUser(13, { name: 'Khoa', enabled: false }); // tai khoan bi khoa
  seedUser(14, { name: 'Em' }); // nguoi la (khong ban, khong chung thread)
  seedUser(15, { name: 'Ha' }); // nguoi nhan Read Receipt (thread 50)
  seedUser(16, { name: 'Nam' }); // nguoi gui Read Receipt (thread 50)
  for (let id = 20; id &lt;= 35; id++) {
    seedUser(id, { name: &#96;SV&#36;{id}&#96; });
  }

  // Ban be mac dinh cua An (7): Binh (9), Cuong (10), Chi (11 - tat status), Khoa (13 - bi khoa)
  friendships.add(pairKey(7, 9));
  friendships.add(pairKey(7, 10));
  friendships.add(pairKey(7, 11));
  friendships.add(pairKey(7, 13));
  friendships.add(pairKey(9, 10));

  // Thread 42: An (7), Binh (9), Dung (12) -&gt; Dung la threadPeer cua An
  threads.set(42, new Set([7, 9, 12]));
  // Thread 50: Nam (16), Ha (15) -&gt; dung cho Read Receipt (tach biet khoi audience cua An)
  threads.set(50, new Set([16, 15]));
  // Thread 99: 10 thanh vien (20..29) -&gt; dung cho Typing Indicator
  threads.set(99, new Set([20, 21, 22, 23, 24, 25, 26, 27, 28, 29]));

  return {
    stats,
    resetStats() {
      stats.audienceQueries = 0;
      stats.messageWrites = 0;
      stats.deliveryWrites = 0;
      stats.readWrites = 0;
    },
    getUser(userId) {
      return users.get(userId) ?? null;
    },
    setShowActiveStatus(userId, showActiveStatus) {
      const u = users.get(userId);
      if (u) u.showActiveStatus = Boolean(showActiveStatus);
    },
    setReadReceiptsEnabled(userId, enabled) {
      const u = users.get(userId);
      if (u) u.readReceiptsEnabled = Boolean(enabled);
    },
    updateLastActiveAt(userId, ts) {
      const u = users.get(userId);
      if (u) u.lastActiveAt = ts;
    },
    addFriendship(a, b) {
      friendships.add(pairKey(a, b));
    },
    removeFriendship(a, b) {
      friendships.delete(pairKey(a, b));
    },
    addThreadParticipant(threadId, userId) {
      let set = threads.get(threadId);
      if (!set) {
        set = new Set();
        threads.set(threadId, set);
      }
      set.add(userId);
    },
    getThreadParticipants(threadId) {
      return [...(threads.get(threadId) ?? [])].sort((a, b) =&gt; a - b);
    },
    blockUser(blockerId, blockedId) {
      blocks.add(&#96;&#36;{blockerId}:&#36;{blockedId}&#96;);
    },
    unblockUser(blockerId, blockedId) {
      blocks.delete(&#96;&#36;{blockerId}:&#36;{blockedId}&#96;);
    },

    // --- 4 truy van mo phong dung 2 vong song song cua cuongthai.com (Bai 4.2) ---
    async findFriendIds(userId) {
      stats.audienceQueries += 1;
      const out = [];
      for (const key of friendships) {
        const [a, b] = key.split(':').map(Number);
        if (a === userId) out.push(b);
        else if (b === userId) out.push(a);
      }
      return out;
    },
    async findThreadPeerIds(userId) {
      stats.audienceQueries += 1;
      const out = new Set();
      for (const members of threads.values()) {
        if (!members.has(userId)) continue;
        for (const m of members) {
          if (m !== userId) out.add(m);
        }
      }
      return [...out];
    },
    async findBlockedBetween(userId, candidateIds) {
      stats.audienceQueries += 1;
      const blocked = new Set();
      for (const cid of candidateIds) {
        if (blocks.has(&#96;&#36;{userId}:&#36;{cid}&#96;) || blocks.has(&#96;&#36;{cid}:&#36;{userId}&#96;)) {
          blocked.add(cid);
        }
      }
      return blocked;
    },
    async findVisibleEnabledUsers(candidateIds) {
      stats.audienceQueries += 1;
      const ok = new Set();
      for (const cid of candidateIds) {
        const u = users.get(cid);
        if (u &amp;&amp; u.enabled &amp;&amp; u.showActiveStatus) {
          ok.add(cid);
        }
      }
      return ok;
    },

    // --- Cac bang tin nhan &amp; read receipt (Bai 4.5) ---
    async insertMessage({ threadId, senderId, text }) {
      stats.messageWrites += 1;
      const msg = {
        id: nextMessageId++,
        threadId,
        senderId,
        text,
      };
      messages.set(msg.id, msg);
      return msg;
    },
    getMessage(messageId) {
      return messages.get(messageId) ?? null;
    },
    async upsertDelivery(messageId, userId) {
      stats.deliveryWrites += 1;
      const key = &#96;&#36;{messageId}:&#36;{userId}&#96;;
      if (!messageDeliveries.has(key)) {
        messageDeliveries.set(key, { messageId, userId, deliveredAt: Date.now() });
      }
      return messageDeliveries.get(key);
    },
    async insertMessageSeen(messageId, userId) {
      stats.readWrites += 1;
      const key = &#96;&#36;{messageId}:&#36;{userId}&#96;;
      if (!messageSeen.has(key)) {
        messageSeen.set(key, { messageId, userId, seenAt: Date.now() });
      }
      return messageSeen.get(key);
    },
    async upsertThreadReadWatermark(threadId, userId, lastReadMessageId) {
      stats.readWrites += 1;
      const key = &#96;&#36;{threadId}:&#36;{userId}&#96;;
      const existing = messageReads.get(key);
      const nextId = existing
        ? Math.max(existing.lastReadMessageId, lastReadMessageId)
        : lastReadMessageId;
      const row = { threadId, userId, lastReadMessageId: nextId, lastReadAt: Date.now() };
      messageReads.set(key, row);
      return row;
    },
    getTableCounts() {
      return {
        messages: messages.size,
        messageDeliveries: messageDeliveries.size,
        messageSeen: messageSeen.size,
        messageReads: messageReads.size,
      };
    },
  };
}
EOF

npm install</code></pre>

<p><strong>Bước 1 — Kiểm tra thư mục khởi đầu:</strong> Chạy <strong>mọi lệnh từ thư mục gốc <code>lab-io-4/</code></strong> mà khối 📦 ở trên vừa tạo (bộ kiểm thử <code>kiem-thu.mjs</code>, CSDL giả lập <code>store.mjs</code> và tiện ích bật Redis tạm <code>cong-cu/redis-tam.mjs</code> đều tính đường dẫn từ đó). Khối 📦 đã chạy <code>npm install</code>; chỉ chạy lại nếu thiếu <code>node_modules/</code>. Bạn chỉ sửa tệp <code>presence-gateway.mjs</code> và tự tạo mới tệp <code>do-bao-presence.mjs</code> ở Nhiệm vụ 2 — tuyệt đối không sửa <code>store.mjs</code> và <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
redis-server --version
npm install   # chi chay neu thieu node_modules/ (khoi 📦 da chay roi)
ls -la chay/io-lab-4/khoi-dau

# Cay thu muc khoi dau (luon chay moi lenh tu thu muc goc lab-io-4/):
# cong-cu/redis-tam.mjs         (tien ich bat/tat Redis tam cong 19179 do kiem-thu.mjs goi)
# chay/io-lab-4/khoi-dau/
# ├── kiem-thu.mjs              (bo kiem thu chi doc — cong 19171-19177, Redis tam 19179)
# ├── store.mjs                 (CSDL gia lap PostgreSQL/Prisma co bo dem truy van/ghi — chi doc)
# ├── do-bao-presence.mjs       (BAN TU TAO o Nhiem vu 2 — script do bao O(N^2) cong 19178)
# └── presence-gateway.mjs      (gateway Sprint 4 + client helper hong co TODO — BAN SUA TEP NAY)</code></pre>

<p><strong>Bước 2 — Đọc kỹ mã khởi đầu có các chỗ <code>TODO</code> (<code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>):</strong> Xem qua mã hỏng bên dưới trước khi chạy Nhiệm vụ 1 để bạn nối được ngay triệu chứng với từng dòng code sai.</p>
<pre><code class="language-javascript">// presence-gateway.mjs — Ma KHOI DAU HONG cua LabFlow Live Desk (Sprint 4)
// Hoc vien sua cac khoi TODO trong tep nay de qua 4 nhiem vu (3, 4, 5, 6).

import { Server } from 'socket.io';

export const AUDIENCE_TTL_SEC = 300; // 5 phut (Bai 4.2)
export const PRESENCE_SOCKET_TTL_SEC = 3600; // 1 gio backup TTL cho Redis Set (Bai 4.3)
export const TYPING_RATE_LIMIT_PER_SEC = 5; // toi da 5 su kien typing/giay/socket (Bai 4.4)

// ============================================================================
// NHIEM VU 3 (Bai 4.1): Phat presence theo dung audience, KHONG io.emit
// ============================================================================
export function emitPresenceTo(io, audience, payload) {
  // TODO (Nhiem vu 3):
  // Ma hong: io.emit phat toi TAT CA socket -&gt; bao O(N^2) khi deploy va ro cho nguoi la.
  // Sua: neu audience rong thi return; gom thanh mang room ['user:9', ...] va goi
  // MOT luot io.to(rooms).emit('presence:update', payload) (chi JSON.stringify 1 lan).
  io.emit('presence:update', payload);
}

// ============================================================================
// NHIEM VU 3 (Bai 4.2): Tinh audience co loc rieng tu + Cache-aside Redis + Invalidate
// ============================================================================
export function createAudienceService(db, redis) {
  const keyOf = (userId) =&gt; &#96;presence:audience:&#36;{userId}&#96;;

  async function computeAudienceFromDb(userId) {
    // TODO (Nhiem vu 3):
    // Ma hong: chi gop ban be + thread peers, QUEN loai chinh userId,
    // QUEN loc nguoi chan / bi chan (findBlockedBetween),
    // va QUEN loc tai khoan bi khoa hoac tat showActiveStatus (findVisibleEnabledUsers).
    const [friendIds, threadPeerIds] = await Promise.all([
      db.findFriendIds(userId),
      db.findThreadPeerIds(userId),
    ]);
    return [...new Set([...friendIds, ...threadPeerIds])].sort((a, b) =&gt; a - b);
  }

  async function getAudienceCached(userId) {
    // TODO (Nhiem vu 3):
    // Ma hong: khong doc/ghi Redis -&gt; moi lan connect/disconnect deu danh thang xuong DB.
    // Sua: doc redis.get(keyOf(userId)); neu co tra JSON.parse; neu miss thi goi
    // computeAudienceFromDb(userId) va luu redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh)).
    return computeAudienceFromDb(userId);
  }

  async function invalidateUsers(userIds) {
    // TODO (Nhiem vu 3):
    // Xoa cac key presence:audience:&lt;id&gt; trong Redis bang redis.del(keys).
    void userIds;
    void redis;
    void keyOf;
  }

  return {
    keyOf,
    computeAudienceFromDb,
    getAudienceCached,
    invalidateFriendship: (userA, userB) =&gt; invalidateUsers([userA, userB]),
    invalidateThread: (participantIds) =&gt; invalidateUsers(participantIds),
    invalidateBlock: (blockerId, blockedId) =&gt; invalidateUsers([blockerId, blockedId]),
  };
}

// ============================================================================
// NHIEM VU 3, 4, 5, 6: Gateway Socket.IO cho Presence, Multi-tab, Typing &amp; Read Receipt
// ============================================================================
export function createPresenceGateway(
  port,
  {
    db,
    redis = null,
    adapter = null,
    offlineDebounceMs = 2000,
    useRedisPresence = false,
    typingRateLimit = TYPING_RATE_LIMIT_PER_SEC,
  } = {},
) {
  const io = new Server(port, adapter ? { adapter } : undefined);
  const audienceService = createAudienceService(db, redis);
  let closed = false;

  // Cau truc cho Nhiem vu 4 &amp; 5
  const onlineUserIds = new Set(); // Ma hong: chi giu Set&lt;userId&gt;, khong dem so socket
  const socketsByUser = new Map(); // Map&lt;userId, Set&lt;socketId&gt;&gt;
  const pendingOfflineTimers = new Map(); // Map&lt;userId, Timeout&gt;
  const rateLimiters = new Map(); // Map&lt;socketId, { count, reset }&gt;

  const socketKeyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;

  io.on('connection', async (socket) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    const initialThreads = Array.isArray(socket.handshake.auth?.threads)
      ? socket.handshake.auth.threads
      : [];

    socket.data.userId = userId;
    socket.join(&#96;user:&#36;{userId}&#96;);
    for (const tid of initialThreads) {
      socket.join(&#96;thread:&#36;{tid}&#96;);
    }

    // --- TODO (Nhiem vu 3 &amp; 4): Presence connect ---
    // Ma hong 1 (Bai 4.2): chot audience luc connect vao socket.data roi dung lai luc disconnect
    // -&gt; neu bi chan giua phien, nguoi chan van nhan offline!
    // Ma hong 2 (Bai 4.3): khong dem so socket (reference counting) -&gt; mo 2 tab phat online 2 lan,
    // dong 1 tab da bao offline; khong huy debounce; khong dung Redis SADD/SCARD khi useRedisPresence=true.
    socket.data.presenceAudience = await audienceService.getAudienceCached(userId);
    onlineUserIds.add(userId);
    emitPresenceTo(io, socket.data.presenceAudience, {
      userId,
      online: true,
      lastSeen: Date.now(),
    });

    // --- TODO (Nhiem vu 5 - Bai 4.4): Typing indicator + Server rate limit ---
    // Ma hong: KHONG co rate limit -&gt; client doc hai/loi ban 100 event/giay lam tran bang thong!
    // Sua: gioi han toi da typingRateLimit (mac dinh 5) su kien / 1000 ms moi socket;
    // vuot nguong thi im lang bo qua; nho xoa rateLimiters.delete(socket.id) khi disconnect.
    socket.on('thread:typing', ({ threadId, isTyping }) =&gt; {
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('thread:typing', {
        threadId,
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    // --- NHIEM VU 6 (Bai 4.5): Read Receipt 3 muc (SENT / DELIVERED / READ) ---
    socket.on('chat:send', async ({ threadId, text }, ack) =&gt; {
      const msg = await db.insertMessage({ threadId, senderId: userId, text });
      if (typeof ack === 'function') {
        ack({ ok: true, messageId: msg.id }); // Muc 1: SENT
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:new-message', msg);
    });

    socket.on('chat:new-message-ack', async ({ messageId }) =&gt; {
      const msg = db.getMessage(messageId);
      if (!msg) return;
      await db.upsertDelivery(messageId, userId); // Muc 2: DELIVERED
      io.to(&#96;user:&#36;{msg.senderId}&#96;).emit('chat:delivered', {
        messageId,
        userId,
      });
    });

    // TODO (Nhiem vu 6): Kiem tra readReceiptsEnabled truoc khi ghi/phat READ o ca 3 handler duoi day!
    socket.on('chat:mark-read', async ({ threadId, messageId }) =&gt; {
      await db.insertMessageSeen(messageId, userId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        messageId,
      });
    });

    socket.on('chat:mark-read-batch', async ({ threadId, messageIds }) =&gt; {
      for (const messageId of messageIds ?? []) {
        await db.insertMessageSeen(messageId, userId);
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read-batch', {
        threadId,
        userId,
        messageIds: messageIds ?? [],
      });
    });

    socket.on('chat:mark-read-watermark', async ({ threadId, lastReadMessageId }) =&gt; {
      await db.upsertThreadReadWatermark(threadId, userId, lastReadMessageId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        lastReadMessageId,
      });
    });

    // --- TODO (Nhiem vu 3 &amp; 4): Presence disconnect ---
    socket.on('disconnect', async (reason) =&gt; {
      if (closed) return;
      void reason;
      void offlineDebounceMs;
      void useRedisPresence;
      void socketKeyOf;
      void typingRateLimit;
      onlineUserIds.delete(userId);
      const lastSeen = Date.now();
      db.updateLastActiveAt(userId, lastSeen);
      emitPresenceTo(io, socket.data.presenceAudience ?? [], {
        userId,
        online: false,
        lastSeen,
      });
    });

    socket.emit('gateway:ready', { userId });
  });

  return {
    io,
    port,
    audienceService,
    socketsByUser,
    rateLimiters,
    async close() {
      closed = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    },
  };
}

// ============================================================================
// NHIEM VU 5 (Bai 4.4): Client helper cho Typing Sender (throttle + stop debounce)
// ============================================================================
export function createTypingSender(
  socket,
  threadId,
  { throttleMs = 3000, stopDebounceMs = 3000 } = {},
) {
  let stopTimer = null;

  return {
    onKeystroke() {
      // TODO (Nhiem vu 5):
      // Ma hong: phat isTyping:true o MOI phim go (giong bug MessageInput.tsx) -&gt; 60 phim = 60 event!
      // Sua: chan nhip (throttle) toi da 1 lan isTyping:true moi throttleMs;
      // dat/reset debounce timer de gui isTyping:false sau stopDebounceMs ngung go.
      void throttleMs;
      socket.emit('thread:typing', { threadId, isTyping: true });
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() =&gt; {
        socket.emit('thread:typing', { threadId, isTyping: false });
      }, stopDebounceMs);
    },
    onSendOrClear() {
      clearTimeout(stopTimer);
      stopTimer = null;
      socket.emit('thread:typing', { threadId, isTyping: false });
    },
    destroy() {
      clearTimeout(stopTimer);
      stopTimer = null;
    },
  };
}

// ============================================================================
// NHIEM VU 5 (Bai 4.4): Client helper cho Typing Receiver (auto-clear timeout)
// ============================================================================
export function createTypingReceiver(socket, { autoClearMs = 3500 } = {}) {
  const typingUsers = new Set();

  const onTyping = ({ userId, isTyping }) =&gt; {
    // TODO (Nhiem vu 5):
    // Ma hong: chi xoa userId khi nhan isTyping:false -&gt; neu tab nguoi go chet dot ngot,
    // chi bao "dang go..." bi ket sang mai mai!
    // Sua: giu Map&lt;userId, Timeout&gt; de tu dong xoa sau autoClearMs neu khong co goi moi.
    void autoClearMs;
    if (isTyping) {
      typingUsers.add(userId);
    } else {
      typingUsers.delete(userId);
    }
  };

  socket.on('thread:typing', onTyping);

  return {
    getTypingUsers() {
      return [...typingUsers].sort((a, b) =&gt; a - b);
    },
    destroy() {
      socket.off('thread:typing', onTyping);
      typingUsers.clear();
    },
  };
}

// ============================================================================
// NHIEM VU 6 (Bai 4.5): Client helper cho Read Receipt (visibility guard + batch/watermark)
// ============================================================================
export function createReadReceiptClient(
  socket,
  {
    threadId,
    getVisibilityState = () =&gt; 'visible',
    mode = 'watermark', // 'single' | 'batch' | 'watermark'
    batchIntervalMs = 100,
  } = {},
) {
  const pendingUnread = new Set();

  const onNewMessage = (msg) =&gt; {
    if (msg.threadId !== threadId) return;
    // Muc 2: DELIVERED — may da nhan goi tin thi luon ack ngay (ke ca khi tab an)
    socket.emit('chat:new-message-ack', { messageId: msg.id });

    // TODO (Nhiem vu 6):
    // Ma hong (giong bug messagingStore.ts:1336 cua cuongthai.com):
    // danh dau READ ngay khi nhan tin ma KHONG kiem getVisibilityState() === 'visible',
    // va luon phat tung tin rieng le thay vi gom batch/watermark!
    void getVisibilityState;
    void mode;
    void batchIntervalMs;
    void pendingUnread;
    socket.emit('chat:mark-read', { threadId, messageId: msg.id });
  };

  socket.on('chat:new-message', onNewMessage);

  return {
    onMessageInView(messageId) {
      // TODO (Nhiem vu 6):
      // Ma hong: phat tung su kien chat:mark-read cho MOI tin ma khong kiem tab visible,
      // khong gom batch va khong dung moc watermark!
      socket.emit('chat:mark-read', { threadId, messageId });
    },
    onVisibilityChange(nextState) {
      // TODO (Nhiem vu 6): khi chuyen sang 'visible' thi xa cac pendingUnread theo mode
      void nextState;
    },
    flush() {
      // TODO (Nhiem vu 6): xa ngay cac tin da xem theo mode ('single' | 'batch' | 'watermark')
    },
    destroy() {
      socket.off('chat:new-message', onNewMessage);
      pendingUnread.clear();
    },
  };
}</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán trọn bộ năm sự cố Sprint 4 trước khi sửa bất kỳ dòng nào</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật, đừng bao giờ sửa mò trước khi tái hiện được lỗi bằng con số. Chạy chế độ <code>diagnose</code> trên mã khởi đầu chưa đụng tay giúp bạn nhìn rõ mọi triệu chứng tương ứng năm bài học của Chương 4 (<a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-4-5-read-receipt">4.5</a>).</p>
<p><strong>Việc phải làm:</strong> Chạy lệnh sau trên thư mục <code>chay/io-lab-4/khoi-dau/</code> nguyên bản, đọc từng dòng <code>[LOI]</code> rồi tự điền vào bảng nguyên nhân gốc bên dưới.</p>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs diagnose</code></pre>
<p><strong>Output mong đợi (mã khởi đầu chưa sửa):</strong></p>
<div class="out">=== CHAN DOAN 5 SU CO SPRINT 4 TREN MA KHOI DAU ===
=== NHIEM VU 3: PRESENCE AUDIENCE, REDIS CACHE &amp; CHAN GIUA PHIEN ===
An(7) connect -&gt; online hits: Binh=1 Cuong=1 Dung=1 | Chi(off)=1 Em(stranger)=1 An(self)=1
emitPresenceTo([9,10,12]) JSON.stringify calls = 1
Cache MISS -&gt; aud=[9,10,11,12,13] dbQueries=2 ttl=-2
Cache HIT  -&gt; aud=[9,10,11,12,13] dbQueries=4 (tang 2 truy van)
Invalidate ket ban (7,14): truoc=true | sau: aud7_co_14=true aud14_co_7=true
Binh(9) chan An(7) giua phien -&gt; An disconnect -&gt; offline hits: Binh=1 Cuong=1 Dung=1 Em=1
  [LOI] ro presence cho nguoi ngoai audience / tat status / chinh minh: {"An":1,"Binh":1,"Cuong":1,"Chi":1,"Dung":1,"Em":1}
  [LOI] computeAudienceFromDb sai: aud=[9,10,11,12,13], dbQueries=2
  [LOI] Redis cache TTL sai: ttl=-2 (can ~300)
  [LOI] Redis cache HIT van cham DB: queriesAfterHit=4 (phai giu nguyen 4)
  [LOI] cache khong phuc vu ban cu truoc khi invalidate
  [LOI] chan giua phien bi ro offline hoac thieu nguoi nhan: {"Binh":1,"Cuong":1,"Dung":1,"Em":1}
KET QUA NHIEM VU 3: FAIL

=== NHIEM VU 4: NHIEU TAB, DEBOUNCE &amp; CUM 2 WORKER REDIS ===
4a Single worker: mo 2 tab -&gt; online=2 | dong tab 2 -&gt; offline=1 | dong tab 1 -&gt; offline=2 (hasLastSeen=true)
4a Debounce transport close: chop 150ms -&gt; offline=1 dupOnline=1 | rot han -&gt; truocDebounce=1 sauDebounce=1
4b 2 worker (Redis): mo W1+W2 -&gt; online=2 SCARD=0 TTL_set=false | dong tab W1 -&gt; offline=1 SCARD=0 fetchSockets=1
4b Worker 2 kill -9: SCARD=0 (mo coi cho TTL) vs W1 fetchSockets=0 (tu lanh)
  [LOI] mo 2 tab phat online 2 lan (phai la 1)
  [LOI] dong 1/2 tab van phat offline (1)
  [LOI] dong tab cuoi sai: offline=2, hasLastSeen=true
  [LOI] chop mang 150ms van nhay presence: offline=1, dupOnline=1
  [LOI] debounce transport close sai: truoc=1 (phai 0), sau=1 (phai 1)
  [LOI] 2-worker Redis SADD/SCARD/EXPIRE sai: online=2, scard=0, ttl=-2
  [LOI] dong tab W1 (W2 con mo) sai: offline=1, scard=0, fetchSockets=1
  [LOI] sau kill -9 W2: scard=0 (ky vong 1 mo coi), fetchSockets=0 (ky vong 0)
KET QUA NHIEM VU 4: FAIL

=== NHIEM VU 5: TYPING INDICATOR (THROTTLE, AUTO-CLEAR, RATE LIMIT) ===
5a 60 phim (thread 10 nguoi): server nhan=61 | goi toi 9 nguoi=549
5b Mat goi stop (tab chet dot ngot): dang go=[30] -&gt; sau 400ms=[30]
5c Burst 100 su kien typing -&gt; goi toi 9 nguoi=900 (gioi han 5/s = 45) | rateLimiters: truoc=0 -&gt; sau=0
  [LOI] 60 phim van ban qua nhieu goi: serverIn=61 (ky vong &lt;=5), rx9=549 (ky vong &lt;=45)
  [LOI] auto-clear hong: lucDangGo=[30], sau400ms=[30] (phai [])
  [LOI] rate limit 5/s sai: 100 burst phat toi 9 nguoi = 900 goi (phai la 5*9 = 45)
  [LOI] rateLimiters chua don khi disconnect: truoc=0, sau=0
KET QUA NHIEM VU 5: FAIL

=== NHIEM VU 6: READ RECEIPT 3 MUC, TAB AN, WATERMARK &amp; OPT-OUT ===
6a Tin #1 khi tab Ha AN: SENT=true DELIVERED=1 READ=1 -&gt; mo tab visible: READ=1 (id=1)
6b 50 tin | single:    up=50 db=50 down=50
6b 50 tin | batch 5x10: up=50 db=50 down=50
6b 50 tin | watermark: up=50 db=50 down=50
6c Tat readReceiptsEnabled: SENT=true DELIVERED=1 READ=2 dbReadWrites=2
  [LOI] BUG TAB AN: tab dang hidden nhung van phat READ (1)
  [LOI] che do batch (5 lo x 10) sai: {"eventsUp":50,"dbWrites":50,"eventsToSender":50} (ky vong 5/50/5)
  [LOI] che do watermark (50 tin) sai: {"eventsUp":50,"dbWrites":50,"eventsToSender":50} (ky vong 1/1/1)
  [LOI] tat readReceiptsEnabled van ro READ: deliv=1, read=2, dbWrites=2
KET QUA NHIEM VU 6: FAIL

=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS (4 nhiem vu DANG HONG) ===</div>
<p><strong>Tự điền bảng chẩn đoán và trả lời 3 câu hỏi dưới đây trước khi qua Nhiệm vụ 2</strong> (chỉ đối chiếu đáp án ở phần Lời giải tham khảo sau khi bạn đã tự làm xong):</p>
<table><thead><tr><th>Triệu chứng nhìn thấy trong output</th><th>Bài nền Chương 4</th><th>Hàm / dòng hỏng chính xác trong <code>presence-gateway.mjs</code></th></tr></thead><tbody><tr><td><code>Chi(off)=1 Em(stranger)=1 An(self)=1</code> và <code>ttl=-2</code></td><td>?</td><td>?</td></tr><tr><td><code>Binh(9) chan An(7) giua phien -&gt; Binh=1</code></td><td>?</td><td>?</td></tr><tr><td><code>dong tab 2 -&gt; offline=1</code> và <code>dong tab W1 -&gt; offline=1</code></td><td>?</td><td>?</td></tr><tr><td><code>60 phim -&gt; 549 goi</code>, <code>sau 400ms=[30]</code>, <code>100 burst -&gt; 900 goi</code></td><td>?</td><td>?</td></tr><tr><td><code>tab Ha AN -&gt; READ=1</code> và <code>watermark: up=50 db=50 down=50</code></td><td>?</td><td>?</td></tr></tbody></table>
<p><strong>Câu hỏi chẩn đoán (viết câu trả lời ngắn 1–2 câu trước khi viết code):</strong></p>
<ol>
<li>Trong output chẩn đoán Nhiệm vụ 3, vì sao dòng <code>emitPresenceTo([9,10,12]) JSON.stringify calls = 1</code> đã sẵn bằng <code>1</code> dù hàm <code>emitPresenceTo</code> đang hỏng?</li>
<li>Trong output chẩn đoán Nhiệm vụ 4, vì sao dòng <code>Worker 2 kill -9</code> in <code>SCARD=0</code> thay vì số mồ côi kỳ vọng <code>SCARD=1</code>?</li>
<li>Trong output chẩn đoán Nhiệm vụ 5c, vì sao <code>rateLimiters</code> in <code>truoc=0 -&gt; sau=0</code> trên mã khởi đầu, trong khi output đúng lại là <code>truoc=2 -&gt; sau=1</code>?</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy xong <code>kiem-thu.mjs diagnose</code>, thấy <code>0/4 nhiem vu PASS</code>, điền đúng hàm/dòng hỏng cho cả 5 hàng trong bảng trên và trả lời xong 3 câu hỏi chẩn đoán.</p>

<h4>Nhiệm vụ 2 — Tự viết script đo trực tiếp cơn bão presence O(N²)</h4>
<p><strong>Vì sao làm bước này:</strong> Công thức O(N²) trên slide rất dễ trôi qua mắt; tự tay nhìn số gói của <code>io.emit</code> nhảy vọt từ 210 lên 820 khi N mới tăng gấp đôi (20 → 40) — đồng thời thấy số lần gọi <code>JSON.stringify</code> giảm 4 lần khi gom phòng thành mảng <code>io.to(rooms).emit()</code> thay vì vòng lặp <code>io.to('user:' + v).emit()</code> — sẽ giúp bạn nhớ mãi <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Bài 4.1</a>.</p>
<p><strong>Việc phải làm:</strong> Tạo tệp mới <code>chay/io-lab-4/khoi-dau/do-bao-presence.mjs</code> chạy trên cổng <code>19178</code>. Với hai mức <code>N = 20</code> và <code>N = 40</code> (mỗi user <code>u</code> có 4 bạn đối xứng theo vòng tròn: <code>u±1, u±2 mod N</code>), cho N client lần lượt nối lại (mô phỏng bão reconnect sau deploy) theo ba chế độ:</p>
<ol>
<li><code>naive</code>: <code>io.emit('presence:update', payload)</code> — tự tính trước công thức <code>N(N+1)/2</code> trước khi chạy!</li>
<li><code>loop-to</code>: vòng lặp <code>for (const peer of audience) io.to(&#96;user:&#36;{peer}&#96;).emit(...)</code> — tự đoán số gói <code>N × 4 / 2</code> và số lần <code>JSON.stringify</code> bằng <code>4N</code>!</li>
<li><code>batch-to</code>: một lượt duy nhất <code>io.to(rooms).emit('presence:update', payload)</code> — tự đoán số gói <code>N × 4 / 2</code> và số lần <code>JSON.stringify</code> chỉ còn <code>N</code> (1 lần mỗi lượt emit)!</li>
</ol>
<p><strong>Giao thức đo (tuân thủ đủ 5 điểm sau để số liệu khớp đúng <code>210 / 40</code> và <code>20 / 80 / 20</code>):</strong></p>
<ul>
<li><strong>Mỗi chế độ dùng một <code>Server</code> mới và client nối tuần tự:</strong> Tạo hẳn một <code>new Server(19178)</code> mới cho mỗi lượt <code>(mode, N)</code>, đóng hết client và server trong <code>finally</code> (chờ ~40 ms trước khi mở lại cổng), và cho các client <code>u = 0 .. N-1</code> nối tuần tự từng người một với <code>transports: ['websocket']</code>, <code>reconnection: false</code>, <code>forceNew: true</code>, <code>auth: { userId: u }</code>.</li>
<li><strong>Trình tự <code>join</code> → emit → <code>joined</code>:</strong> Trong <code>io.on('connection', (socket) =&gt; ...)</code>, server gọi <code>socket.join(&#96;user:&#36;{u}&#96;)</code> <em>trước</em> khi chạy lệnh emit của chế độ đang đo (bọc <code>JSON.stringify</code> bằng <code>try / finally</code> quanh đúng khối emit), rồi mới gửi <code>socket.emit('joined')</code>. Vòng lặp client phải gắn listener <code>presence:update</code> và <code>await</code> sự kiện <code>c.once('joined', ...)</code> xong mới nối tiếp client <code>u + 1</code>.</li>
<li><strong>Mọi client đều nghe <code>presence:update</code>, kể cả chính mình:</strong> Mỗi lần nhận gói <code>presence:update</code> thì tăng <code>totalPacketsReceived</code>. Do user <code>u</code> đã nối và <code>join</code> trước lúc <code>io.emit</code> chạy, chế độ <code>naive</code> phát tới cả <code>u + 1</code> socket (gồm cả chính <code>u</code>), cho tổng chính xác <code>1 + 2 + ... + N = N(N+1)/2</code>.</li>
<li><strong>Định nghĩa <code>stranger_or_self</code>:</strong> Với mỗi client <code>u</code>, tính trước <code>peers = new Set(audienceOf(u, N))</code>. Mỗi khi nhận gói <code>p</code> thoả <code>!peers.has(p.userId)</code> (tức là gói từ người lạ ngoài 4 bạn vòng tròn, hoặc gói dội ngược từ chính <code>p.userId === u</code>), tăng biến đếm <code>strangerPackets</code> (<code>stranger_or_self</code>).</li>
<li><strong>Chờ ~80 ms rồi mới đọc số:</strong> Sau khi client cuối cùng nhận xong <code>joined</code>, chờ khoảng 80 ms (<code>await wait(80)</code>) để mọi khung WebSocket đang trên đường truyền kịp về hết rồi mới trả về <code>{ totalPacketsReceived, strangerPackets, stringifyCalls }</code>.</li>
</ul>
<pre><code class="language-bash"># Tu viet chay/io-lab-4/khoi-dau/do-bao-presence.mjs roi chay:
node chay/io-lab-4/khoi-dau/do-bao-presence.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== DO BAO PRESENCE KHI DEPLOY RECONNECT (audience = 4) ===
N=20 | io.emit (O(N^2)):   packets= 210 (ly thuyet 210) | stranger_or_self= 170 | JSON.stringify=20
N=20 | loop io.to(user):   packets=  40 (ly thuyet 40)  | stranger_or_self=   0 | JSON.stringify=80
N=20 | io.to([rooms]):     packets=  40 (ly thuyet 40)  | stranger_or_self=   0 | JSON.stringify=20 | giam 5.3x
N=40 | io.emit (O(N^2)):   packets= 820 (ly thuyet 820) | stranger_or_self= 740 | JSON.stringify=40
N=40 | loop io.to(user):   packets=  80 (ly thuyet 80)  | stranger_or_self=   0 | JSON.stringify=160
N=40 | io.to([rooms]):     packets=  80 (ly thuyet 80)  | stranger_or_self=   0 | JSON.stringify=40 | giam 10.3x</div>
<p>Nhìn kỹ khi N tăng gấp đôi (20 → 40): <code>io.emit</code> tăng gần 4 lần (210 → 820, trong đó 740 gói là gửi rác cho người lạ hoặc dội về chính mình), còn <code>io.to([rooms])</code> chỉ tăng đúng 2 lần (40 → 80, 0 gói rác, chỉ 40 lần <code>JSON.stringify</code> thay vì 160 lần của vòng lặp). Nhân lên N = 10.000 với 30 bạn là ~50 triệu gói so với ~150 nghìn gói! Tiện thể bạn cũng thấy ngay vì sao ý tưởng "chỉ bỏ không emit lúc disconnect" vô dụng: phép đo trên không phát MỘT gói disconnect nào (y hệt deploy bằng <code>kill -9</code>) mà vẫn bùng nổ O(N²).</p>
<p><strong>Đạt khi:</strong> Script <code>do-bao-presence.mjs</code> do bạn tự viết in đúng <code>210/40/40</code> (N=20) và <code>820/80/80</code> (N=40), <code>stranger_or_self=0</code> ở hai chế độ audience, <code>JSON.stringify</code> đúng <code>20/80/20</code> và <code>40/160/40</code>, tự đóng server và thoát mã <code>0</code>.</p>

<h4>Nhiệm vụ 3 — Vá phát presence theo audience, cache Redis, lọc riêng tư và lỗi chặn giữa phiên</h4>
<p><strong>Vì sao làm bước này:</strong> Kết hợp <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Bài 4.1</a> và <a href="/courses/socket-io/learn?lessonSlug=io-4-2-audience">Bài 4.2</a> (liên hệ khuôn cache-aside ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> và bài toán cache cũ ở <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4</a>). Presence vừa là nút thắt tải vừa là dữ liệu riêng tư.</p>
<p><strong>Việc phải làm:</strong> Đọc lướt <code>chay/io-lab-4/khoi-dau/store.mjs</code> trước (hoặc tra nhanh bảng chữ ký hàm ngay dưới đây để biết hàm nào trả mảng, hàm nào trả <code>Set&lt;number&gt;</code> và hàm nào chạy đồng bộ), rồi mở <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code> hoàn thiện bốn phần:</p>
<table><thead><tr><th>Hàm trong <code>store.mjs</code></th><th>Đầu vào</th><th>Kiểu trả về</th><th>Vai trò</th></tr></thead><tbody><tr><td><code>db.findFriendIds(userId)</code></td><td><code>userId: number</code></td><td><code>Promise&lt;number[]&gt;</code></td><td>Mảng ID bạn bè của <code>userId</code></td></tr><tr><td><code>db.findThreadPeerIds(userId)</code></td><td><code>userId: number</code></td><td><code>Promise&lt;number[]&gt;</code></td><td>Mảng ID người cùng ít nhất 1 thread với <code>userId</code></td></tr><tr><td><code>db.findBlockedBetween(userId, candidateIds)</code></td><td><code>userId: number, candidateIds: number[]</code></td><td><code>Promise&lt;Set&lt;number&gt;&gt;</code></td><td>Tập ứng viên bị chặn hai chiều (kiểm bằng <code>.has(id)</code>)</td></tr><tr><td><code>db.findVisibleEnabledUsers(candidateIds)</code></td><td><code>candidateIds: number[]</code></td><td><code>Promise&lt;Set&lt;number&gt;&gt;</code></td><td>Tập ứng viên đang <code>enabled &amp;&amp; showActiveStatus</code> (kiểm bằng <code>.has(id)</code>)</td></tr><tr><td><code>db.getUser(userId)</code></td><td><code>userId: number</code></td><td><code>User | null</code> (đồng bộ)</td><td>Bản ghi user gồm <code>readReceiptsEnabled</code> (dùng ở Nhiệm vụ 6)</td></tr><tr><td><code>db.updateLastActiveAt(userId, ts)</code></td><td><code>userId: number, ts: number</code></td><td><code>void</code> (đồng bộ)</td><td>Cập nhật <code>lastActiveAt</code> khi offline (dùng ở Nhiệm vụ 4)</td></tr></tbody></table>
<ol>
<li><strong><code>emitPresenceTo(io, audience, payload)</code>:</strong> Nếu <code>audience</code> rỗng thì return ngay; đổi sang mảng <code>rooms = audience.map((uid) =&gt; &#96;user:&#36;{uid}&#96;)</code>; gọi MỘT lượt <code>io.to(rooms).emit('presence:update', payload)</code>.</li>
<li><strong><code>computeAudienceFromDb(userId)</code>:</strong> Vòng 1 chạy song song <code>findFriendIds(userId)</code> và <code>findThreadPeerIds(userId)</code> → khử trùng và loại chính <code>userId</code>. Nếu rỗng trả <code>[]</code>. Vòng 2 chạy song song <code>findBlockedBetween(userId, candidates)</code> và <code>findVisibleEnabledUsers(candidates)</code> → chỉ giữ các ID nằm trong <code>visibleEnabledSet</code> và KHÔNG nằm trong <code>blockedSet</code>, sắp xếp tăng dần.</li>
<li><strong><code>getAudienceCached(userId)</code> &amp; <code>invalidateUsers(userIds)</code>:</strong> Cài cache-aside Redis theo khoá <code>presence:audience:&lt;userId&gt;</code> với <code>redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh))</code> (TTL = 300s). Trong <code>invalidateUsers</code>, khử trùng danh sách ID rồi gọi <code>redis.del(keys)</code> để mọi thay đổi kết bạn, thêm người vào thread, hay chặn nhau đều xoá cache ngay cả hai phía.</li>
<li><strong>Sửa lỗi rò khi chặn giữa phiên lúc disconnect:</strong> Không dùng lại mảng <code>socket.data.presenceAudience</code> đã đóng băng lúc connect; thay vào đó gọi <code>await audienceService.getAudienceCached(userId)</code> lúc disconnect để cú <code>blockUser + invalidateBlock</code> giữa phiên loại ngay người vừa chặn khỏi danh sách nhận <code>online: false</code>!</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 3: PRESENCE AUDIENCE, REDIS CACHE &amp; CHAN GIUA PHIEN ===
An(7) connect -&gt; online hits: Binh=1 Cuong=1 Dung=1 | Chi(off)=0 Em(stranger)=0 An(self)=0
emitPresenceTo([9,10,12]) JSON.stringify calls = 1
Cache MISS -&gt; aud=[9,10,12] dbQueries=4 ttl=290..300s
Cache HIT  -&gt; aud=[9,10,12] dbQueries=4 (tang 0 truy van)
Invalidate ket ban (7,14): truoc=false | sau: aud7_co_14=true aud14_co_7=true
Binh(9) chan An(7) giua phien -&gt; An disconnect -&gt; offline hits: Binh=0 Cuong=1 Dung=1 Em=0
KET QUA NHIEM VU 3: PASS</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 3</code> in <code>KET QUA NHIEM VU 3: PASS</code> — người lạ (<code>Em 14</code>), chính mình (<code>An 7</code>), tài khoản khoá (<code>Khoa 13</code>) và tài khoản tắt trạng thái (<code>Chi 11</code>) đều nhận 0 gói; cache HIT không tăng thêm truy vấn DB; và Bình nhận <code>0</code> gói offline sau khi chặn An giữa phiên.</p>

<h4>Nhiệm vụ 4 — Vá đếm tham chiếu nhiều tab, debounce rớt mạng và cụm 2 worker dùng Redis</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Bài 4.3</a> (đếm tham chiếu nhiều tab, <code>lastSeen</code>, Redis Set — xem thêm <a href="/courses/redis/learn?lessonSlug=rd-4-2-set">Redis 4.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Redis 2.2</a>) ghép cùng phân loại lý do ngắt kết nối ở <a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">Bài 1.2</a>.</p>
<p><strong>Việc phải làm:</strong> Trong <code>createPresenceGateway()</code> của <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>:</p>
<ol>
<li><strong>Thay <code>onlineUserIds</code> bằng bộ đếm tham chiếu (reference counting):</strong> Viết 3 hàm phụ <code>addSocketRef(userId, socketId)</code>, <code>removeSocketRef(userId, socketId)</code> và <code>currentSocketCount(userId)</code>.
  <ul>
  <li>Khi <code>useRedisPresence</code> là <code>false</code>: dùng <code>socketsByUser</code> (<code>Map&lt;userId, Set&lt;socketId&gt;&gt;</code>) trong RAM, xoá entry khỏi Map khi Set về 0.</li>
  <li>Khi <code>useRedisPresence</code> là <code>true</code>: dùng Redis Set theo khoá <code>presence:sockets:&lt;userId&gt;</code> với <code>redis.sAdd(key, socketId)</code>, <code>redis.expire(key, PRESENCE_SOCKET_TTL_SEC)</code> (TTL phòng hờ 3600 giây), <code>redis.sRem(key, socketId)</code> và <code>redis.sCard(key)</code>.</li>
  </ul>
</li>
<li><strong>Chuyển trạng thái lúc connect &amp; huỷ debounce:</strong> Nếu <code>pendingOfflineTimers.has(userId)</code> thì <code>clearTimeout</code> và xoá timer đó (ghi nhớ <code>cancelledPendingOffline = true</code>). Chỉ phát <code>online: true</code> khi <code>activeCount === 1 &amp;&amp; !cancelledPendingOffline</code> (vì nếu vừa huỷ hẹn giờ debounce thì user chưa hề bị báo offline, không phát <code>online: true</code> thừa lần thứ hai).</li>
<li><strong>Debounce khi disconnect, cập nhật <code>lastSeen</code> &amp; chốt <code>closed</code> lúc tắt server:</strong> Khung khởi đầu đã khai báo sẵn <code>let closed = false</code> (bật thành <code>true</code> trong <code>close()</code>). Hãy kiểm <code>if (closed) return;</code> ở đầu <code>disconnect</code>, đầu <code>emitOfflineNow</code> và <strong>ngay sau mỗi lệnh <code>await</code> gọi Redis</strong> (<code>removeSocketRef</code>, <code>currentSocketCount</code>, <code>getAudienceCached</code>) để handler <code>disconnect</code> chạy bất đồng bộ lúc tắt server không gọi vào kết nối Redis đã đóng (tránh lỗi <code>ClientClosedError</code>). Sau khi giảm bộ đếm, nếu <code>remaining &gt; 0</code> thì return ngay (user vẫn còn tab khác đang mở). Nếu về 0, kiểm <code>willReconnect = (reason === 'transport close' || reason === 'ping timeout')</code>. Khi <code>willReconnect &amp;&amp; offlineDebounceMs &gt; 0</code>, đặt hẹn giờ <code>offlineDebounceMs</code> rồi kiểm lại <code>currentSocketCount(userId) === 0</code> trước khi gọi <code>emitOfflineNow(userId)</code>. Trường hợp đóng chủ động (<code>client namespace disconnect</code>), gọi <code>emitOfflineNow(userId)</code> ngay. Bên trong <code>emitOfflineNow(userId)</code>: lấy <code>lastSeen = Date.now()</code>, gọi <code>db.updateLastActiveAt(userId, lastSeen)</code>, lấy lại audience mới nhất từ cache và phát <code>{ userId, online: false, lastSeen }</code>.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 4: NHIEU TAB, DEBOUNCE &amp; CUM 2 WORKER REDIS ===
4a Single worker: mo 2 tab -&gt; online=1 | dong tab 2 -&gt; offline=0 | dong tab 1 -&gt; offline=1 (hasLastSeen=true)
4a Debounce transport close: chop 150ms -&gt; offline=0 dupOnline=0 | rot han -&gt; truocDebounce=0 sauDebounce=1
4b 2 worker (Redis): mo W1+W2 -&gt; online=1 SCARD=2 TTL_set=true | dong tab W1 -&gt; offline=0 SCARD=1 fetchSockets=1
4b Worker 2 kill -9: SCARD=1 (mo coi cho TTL) vs W1 fetchSockets=0 (tu lanh)
KET QUA NHIEM VU 4: PASS</div>
<p>Hãy đọc kỹ dòng cuối cùng trong output — bạn vừa tự tay tái hiện thí nghiệm kinh điển của Bài 4.3: khi Worker 2 bị giết bằng <code>SIGKILL</code> (<code>kill -9</code> thật từ hệ điều hành) lúc đang giữ Tab B, <code>SCARD presence:sockets:7</code> trong Redis vẫn kẹt ở <code>1</code> (phần tử mồ côi chỉ được dọn nhờ TTL dự phòng 3600s), còn <code>w1.io.in('user:7').fetchSockets()</code> trả ngay <code>0</code> vì tiến trình Worker 2 đã ngắt khỏi kênh Redis!</p>
<div class="callout warn"><p><strong>Giới hạn quan trọng của việc chỉ đặt <code>EXPIRE 3600</code> lúc <code>SADD</code>:</strong> Trong bài lab này, <code>redis.expire(key, 3600)</code> chỉ chạy một lần lúc socket kết nối chứ không được gia hạn khi tab vẫn mở. Trên production, nếu Tab 1 mở liên tục hơn 1 giờ thì key <code>presence:sockets:&lt;uid&gt;</code> tự hết hạn dù user vẫn online: lúc Tab 2 mở lên, <code>SADD</code> ra <code>SCARD = 1</code> nên phát <code>online: true</code> lần thứ hai; tới lúc Tab 2 đóng lại, <code>SREM</code> đưa <code>SCARD</code> về <code>0</code> và báo <code>online: false</code> sai dù Tab 1 vẫn còn mở! Cách xử lý chuẩn ở production là gia hạn TTL (<code>EXPIRE</code>) định kỳ mỗi 30–60 giây bằng timer hoặc bám theo sự kiện ping/heartbeat của Engine.IO (<code>socket.conn.on('heartbeat', ...)</code>) — xem <strong>Thử thách thêm #3</strong>.</p></div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 4</code> in <code>KET QUA NHIEM VU 4: PASS</code> trên cả bốn dòng (1 worker nhiều tab, debounce <code>transport close</code>, cụm 2 worker dùng Redis Set và đối chiếu mồ côi <code>SCARD</code> vs <code>fetchSockets()</code>).</p>

<h4>Nhiệm vụ 5 — Vá chỉ báo đang gõ: chặn nhịp gửi, tự tắt phía nhận và rate limit phía server</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn <a href="/courses/socket-io/learn?lessonSlug=io-4-4-typing">Bài 4.4</a> (nối với mẫu trạng thái phù du <em>ephemeral</em> ở <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">Bài 1.5</a> và giới hạn tần suất ở <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>). Một chỉ báo "đang gõ…" tưởng đơn giản nhưng cần hai cách chữa độc lập ở client (chi phí vs đúng đắn) cộng thêm lá chắn bảo mật ở server.</p>
<p><strong>Việc phải làm:</strong> Trong <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>, sửa đủ cả ba phần:</p>
<ol>
<li><strong><code>createTypingSender()</code>:</strong> Lưu <code>lastEmitAt</code> và <code>isCurrentlyTyping</code>. Trong <code>onKeystroke()</code>, chỉ phát <code>isTyping: true</code> khi <code>!isCurrentlyTyping || now - lastEmitAt &gt;= throttleMs</code> (<em>throttle</em> chặn nhịp ở đầu khung). Reset <code>stopTimer</code> để gửi <code>isTyping: false</code> sau <code>stopDebounceMs</code> ngừng gõ (<em>debounce</em> ở cuối khung). Trong <code>onSendOrClear()</code>, xoá timer và gửi ngay <code>isTyping: false</code> nếu đang ở trạng thái gõ.</li>
<li><strong><code>createTypingReceiver()</code>:</strong> Dùng thêm <code>typingTimers = new Map()</code> song song với <code>typingUsers = new Set()</code>. Khi nhận <code>isTyping: true</code>, thêm <code>userId</code> và đặt/reset hẹn giờ <code>autoClearMs</code> để tự xoá <code>userId</code> ngay cả khi gói <code>isTyping: false</code> bị mất. Khi nhận <code>isTyping: false</code>, huỷ timer và xoá <code>userId</code> ngay lập tức. Dọn sạch mọi timer trong <code>destroy()</code>.</li>
<li><strong>Handler <code>thread:typing</code> phía server trong <code>createPresenceGateway()</code>:</strong> Tuyệt đối KHÔNG lưu trạng thái typing trên server. Thêm bộ đếm <code>rateLimiters</code> theo từng <code>socket.id</code> (<code>{ count, reset: now + 1000 }</code>): nếu <code>now &gt; bucket.reset</code> thì mở khung 1 giây mới; tăng <code>bucket.count</code>; vượt <code>typingRateLimit</code> (5) thì im lặng <code>return</code>! Và nhớ gọi <code>rateLimiters.delete(socket.id)</code> trong <code>socket.on('disconnect')</code> để tránh rò rỉ RAM.</li>
</ol>
<p><em>Ghi chú về thang thời gian kiểm thử:</em> Giá trị mặc định cho production vẫn là <code>throttleMs = 3000</code>, <code>stopDebounceMs = 3000</code>, <code>autoClearMs = 3500</code>. Bộ kiểm thử tự động nén đồng hồ 6 lần (<code>500 / 350 / 400 ms</code>, 60 phím × 20 ms) để chạy xong trong ~2 giây mà vẫn giữ nguyên tỷ lệ giảm: <code>61 → 4</code> event lên server và <code>549 → 36</code> gói tới 9 người nhận.</p>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== NHIEM VU 5: TYPING INDICATOR (THROTTLE, AUTO-CLEAR, RATE LIMIT) ===
5a 60 phim (thread 10 nguoi): server nhan=4 | goi toi 9 nguoi=36
5b Mat goi stop (tab chet dot ngot): dang go=[30] -&gt; sau 400ms=[]
5c Burst 100 su kien typing -&gt; goi toi 9 nguoi=45 (gioi han 5/s = 45) | rateLimiters: truoc=2 -&gt; sau=1
KET QUA NHIEM VU 5: PASS</div>
<p><strong>Vì sao <code>rateLimiters</code> in <code>truoc=2 -&gt; sau=1</code> (trong khi output <code>diagnose</code> ở Nhiệm vụ 1 là <code>0 -&gt; 0</code>)?</strong> Ở mã khởi đầu, handler <code>thread:typing</code> chưa hề ghi gì vào <code>rateLimiters</code> nên trước và sau đều là <code>0 -&gt; 0</code>. Khi bạn đã cài rate limiter, bài kiểm 5c chạy tiếp trên cùng gateway lúc User 20 từ mục 5a vẫn đang kết nối — nên <code>truoc=2</code> gồm <em>cả hai</em> socket (socket User 20 + socket kẻ tấn công). Khi kẻ tấn công ngắt kết nối, gọi <code>rateLimiters.delete(socket.id)</code> đưa số phần tử về <code>sau=1</code> (PASS); nếu bạn quên gọi <code>delete</code> thì số sau sẽ giữ nguyên là <code>truoc=2 -&gt; sau=2</code> (FAIL).</p>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 5</code> in <code>KET QUA NHIEM VU 5: PASS</code> — 60 phím giảm từ 549 xuống 36 gói (~15×), mất gói stop vẫn tự tắt từ <code>[30]</code> về <code>[]</code>, và đợt bắn 100 gói bị chặn cứng ở <code>45</code> gói kèm dọn <code>rateLimiters</code> sạch sẽ.</p>

<h4>Nhiệm vụ 6 — Vá Read Receipt 3 mức, chốt tab ẩn, mốc watermark và công tắc tắt — rồi nghiệm thu toàn bài</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn <a href="/courses/socket-io/learn?lessonSlug=io-4-5-read-receipt">Bài 4.5</a> (nối với khái niệm ACK ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-2-tin-cay">Networking 4.2</a> và <code>UPSERT</code> ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-1-insert">PostgreSQL 4.1</a>). Trộn DELIVERED với READ phá hỏng niềm tin người dùng, còn ghi một dòng DB mỗi tin nhắn khiến chi phí bùng nổ khi nhiều nhóm chat sôi nổi.</p>
<p><strong>Việc phải làm:</strong> Trong <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code>:</p>
<ol>
<li><strong>Chốt công tắc opt-out phía server:</strong> Ở đầu cả ba handler <code>chat:mark-read</code>, <code>chat:mark-read-batch</code> và <code>chat:mark-read-watermark</code>, kiểm tra <code>const u = db.getUser(userId); if (!u?.readReceiptsEnabled) return;</code>. Giữ nguyên <code>chat:send</code> (SENT) và <code>chat:new-message-ack</code> (DELIVERED) hoạt động bình thường.</li>
<li><strong>Chốt tab ẩn và ba chế độ xả tin trong <code>createReadReceiptClient()</code>:</strong> Bên trong <code>createReadReceiptClient()</code> (cùng chỗ với <code>pendingUnread</code> đã có trong khung khởi đầu), hãy tự khai báo thêm hai biến nội bộ — <code>const readBuffer = new Set()</code> (gom ID cho chế độ <code>'batch'</code>) và <code>let maxReadMessageId = null</code> (giữ ID lớn nhất cho chế độ <code>'watermark'</code>) — cùng hàm phụ <code>recordVisibleRead(messageId)</code> để phân luồng theo <code>mode</code>:
  <ul>
  <li>Trong <code>onNewMessage(msg)</code>: LUÔN gửi <code>chat:new-message-ack</code> (DELIVERED — máy đã nhận gói tin). Chỉ gọi <code>recordVisibleRead(msg.id)</code> khi <code>getVisibilityState() === 'visible'</code>; nếu tab đang <code>'hidden'</code> thì cất <code>msg.id</code> vào <code>pendingUnread</code> và tuyệt đối KHÔNG gửi event đọc nào!</li>
  <li>Trong <code>onMessageInView(messageId)</code>: cùng quy tắc kiểm tra <code>getVisibilityState() === 'visible'</code>.</li>
  <li>Trong <code>onVisibilityChange(nextState)</code>: khi <code>nextState === 'visible'</code>, xả hết <code>pendingUnread</code> qua <code>recordVisibleRead(id)</code> rồi làm rỗng <code>pendingUnread</code>.</li>
  <li>Trong <code>recordVisibleRead(id)</code> và <code>flush()</code>:
    <ul>
    <li><code>'single'</code>: phát ngay <code>chat:mark-read</code> cho từng tin.</li>
    <li><code>'batch'</code>: gom vào <code>readBuffer</code>; <code>flush()</code> phát một lần <code>chat:mark-read-batch</code> với mảng <code>messageIds</code> đã sắp xếp.</li>
    <li><code>'watermark'</code>: chỉ giữ <code>maxReadMessageId = Math.max(...)</code>; <code>flush()</code> phát đúng một lần <code>chat:mark-read-watermark</code> với <code>{ threadId, lastReadMessageId }</code>.</li>
    </ul>
  </li>
  <li>Chạy <code>setInterval(flush, batchIntervalMs)</code> cho chế độ <code>'batch'</code> và <code>'watermark'</code>, nhớ <code>clearInterval</code> trong <code>destroy()</code>.</li>
  </ul>
</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-4/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-4/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi (Nhiệm vụ 6):</strong></p>
<div class="out">=== NHIEM VU 6: READ RECEIPT 3 MUC, TAB AN, WATERMARK &amp; OPT-OUT ===
6a Tin #1 khi tab Ha AN: SENT=true DELIVERED=1 READ=0 -&gt; mo tab visible: READ=1 (id=1)
6b 50 tin | single:    up=50 db=50 down=50
6b 50 tin | batch 5x10: up=5 db=50 down=5
6b 50 tin | watermark: up=1 db=1 down=1
6c Tat readReceiptsEnabled: SENT=true DELIVERED=1 READ=0 dbReadWrites=0
KET QUA NHIEM VU 6: PASS</div>
<p><strong>Output mong đợi (Nghiệm thu toàn bộ):</strong></p>
<div class="out">[PASS] Nhiem vu 3 (Presence Audience &amp; Redis Cache)
[PASS] Nhiem vu 4 (Multi-tab, Debounce &amp; 2-Worker Redis)
[PASS] Nhiem vu 5 (Typing Throttle, Auto-clear &amp; Rate Limit)
[PASS] Nhiem vu 6 (Read Receipt 3 muc, Watermark &amp; Opt-out)
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p>Nhìn kỹ cụm <code>6b</code>: gom lô 5×10 giảm số event Socket.IO 10 lần (<code>50 → 5</code>), nhưng <strong>lượt ghi CSDL vẫn y nguyên 50</strong> nếu bạn lưu từng dòng tin đã xem! Chuyển sang mốc đọc theo thread (<code>MessageRead(threadId, userId, lastReadMessageId)</code>) kéo cả ba chỉ số — event gửi lên, lượt ghi CSDL và gói báo về người gửi — từ <code>50</code> xuống đúng <code>1</code>.</p>
<p><strong>Đạt khi:</strong> Cả <code>kiem-thu.mjs 6</code> và <code>kiem-thu.mjs all</code> thoát mã <code>0</code> và in ra <code>4/4 nhiem vu PASS</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đóng băng <code>socket.data.presenceAudience</code> lúc connect (hoặc quên xoá cache của CẢ HAI user khi chặn nhau).</strong> Cất sẵn audience trên đối tượng socket trông có vẻ tiết kiệm vì lúc disconnect không phải hỏi lại. Cái giá là lỗ hổng quyền riêng tư: Bình chặn An giữa phiên, tới lúc An đóng tab thì Bình vẫn nhận <code>{ userId: 7, online: false }</code>! Ngay cả khi đã dùng Redis cache-aside, nếu bạn chỉ xoá <code>presence:audience:9</code> (người đi chặn) mà quên xoá <code>presence:audience:7</code> (người bị chặn), bản cache của An vẫn giữ Bình tới tận 5 phút sau. Cách sửa: xoá cache của <em>cả hai</em> phía mỗi khi đổi bạn bè/chặn và gọi lại <code>getAudienceCached(userId)</code> khi disconnect.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Debounce typing ở phía server thay vì phía client, HOẶC bỏ auto-clear ở người nhận vì nghĩ đã có gói stop.</strong> Nếu chỉ debounce trên server, client vẫn bắn 60 phím/tin lên server — bạn chỉ giảm chiều phát ra chứ không giảm chiều nhận vào (CPU + băng thông vẫn bị đè). Ngược lại, client gửi đã chặn nhịp rất gọn nhưng người gõ gập máy tính đột ngột thì gói <code>isTyping: false</code> không bao giờ tới, làm màn hình người nhận kẹt "đang gõ…" vĩnh viễn nếu thiếu timer tự tắt. Phải có <em>đủ cả ba</em>: client gửi throttle/debounce (chi phí), client nhận auto-clear (đúng đắn), và server rate limit (chống spam/DDoS).</p></div>
<ul>
<li><strong>Phát lặp <code>online: true</code> khi vừa huỷ hẹn giờ debounce:</strong> <em>Triệu chứng:</em> Nhiệm vụ 4a báo <code>chop 150ms -&gt; offline=0 dupOnline=1</code>. <em>Nguyên nhân:</em> Số socket của An về 0 nên đặt timer debounce (chưa hề phát offline), 150 ms sau nối lại thì thấy <code>activeCount === 1</code> nên lại phát <code>online: true</code>. <em>Cách sửa:</em> Đặt cờ <code>cancelledPendingOffline = true</code> khi huỷ timer đang chờ và chỉ phát <code>online: true</code> khi <code>activeCount === 1 &amp;&amp; !cancelledPendingOffline</code>.</li>
<li><strong>Quên kiểm <code>if (closed) return</code> ở đầu <code>disconnect</code> và sau mỗi lệnh <code>await</code> Redis:</strong> <em>Triệu chứng:</em> Xuất hiện lỗi <code>ClientClosedError: The client is closed</code> chưa được bắt đúng lúc bài test chạy xong và tắt server. <em>Nguyên nhân:</em> Khi tắt gateway, các socket còn lại ngắt kết nối bất đồng bộ nên handler <code>disconnect</code> có thể chạy — hoặc chạy tiếp sau <code>await removeSocketRef(...)</code> / <code>await getAudienceCached(...)</code> — sau khi <code>close()</code> đã bật <code>closed = true</code> và test đã đóng kết nối Redis. <em>Cách sửa:</em> Luôn kiểm <code>if (closed) return</code> ở đầu <code>disconnect</code>, đầu <code>emitOfflineNow</code> và ngay sau mỗi <code>await</code> gọi Redis.</li>
<li><strong>Quên <code>rateLimiters.delete(socket.id)</code> khi <code>disconnect</code>:</strong> <em>Triệu chứng:</em> Sau khi đã cài rate limit, Nhiệm vụ 5c báo <code>rateLimiters: truoc=2 -&gt; sau=2</code> (<code>truoc=2</code> gồm socket User 20 ở 5a và socket kẻ tấn công ở 5c; quên <code>delete</code> khiến <code>sau</code> vẫn là <code>2</code> thay vì <code>1</code>), chạy thực tế lâu ngày sẽ rò rỉ bộ nhớ theo mỗi lượt nối lại. <em>Nguyên nhân:</em> Khoá <code>socket.id</code> cũ nằm mãi trong Map. <em>Cách sửa:</em> Luôn dọn trạng thái gắn với <code>socket.id</code> trong handler <code>disconnect</code>.</li>
<li><strong>Chỉ kiểm <code>visibilityState</code> trong <code>onMessageInView</code> mà quên kiểm trong <code>onNewMessage</code>:</strong> <em>Triệu chứng:</em> Nhiệm vụ 6a báo <code>BUG TAB AN: READ=1</code>. <em>Nguyên nhân:</em> Mã khởi đầu phát <code>chat:mark-read</code> vô điều kiện mỗi khi tin mới rơi vào thread đang mở (đúng lỗi dòng <code>messagingStore.ts:1336</code>). <em>Cách sửa:</em> Luôn gửi <code>chat:new-message-ack</code> (DELIVERED), nhưng chỉ đánh dấu READ khi <code>getVisibilityState() === 'visible'</code>.</li>
<li><strong>Tưởng Redis <code>SCARD</code> tự sạch khi worker chết đột ngột — hoặc chỉ đặt <code>EXPIRE 3600</code> một lần lúc <code>SADD</code>:</strong> <em>Triệu chứng:</em> (1) Sau khi Worker 2 dính <code>kill -9</code>, user bị treo "online" mãi mãi nếu quên <code>EXPIRE</code>. (2) Ngược lại, nếu chỉ gọi <code>EXPIRE 3600</code> lúc kết nối mà không gia hạn khi socket còn sống, một tab mở hơn 1 giờ sẽ làm key hết hạn khi user vẫn online — mở tab thứ hai sẽ thấy <code>SCARD=1</code> nên phát <code>online: true</code> lần hai, đóng tab đó sẽ đưa <code>SCARD=0</code> nên báo offline sai dù tab đầu vẫn mở! <em>Nguyên nhân:</em> Tiến trình chết đột ngột không bao giờ chạy <code>SREM</code>, còn TTL của Redis không tự gia hạn cho kết nối đang sống. <em>Cách sửa:</em> Luôn gắn <code>EXPIRE</code> sau <code>SADD</code> VÀ gia hạn TTL định kỳ mỗi 30–60 giây (hoặc theo ping/<code>heartbeat</code> của Engine.IO) cho socket còn sống; dùng <code>io.in(&#96;user:&#36;{uid}&#96;).fetchSockets()</code> khi cần loại worker chết ngay lập tức.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Chỉ mở từng tầng gợi ý khi thật sự kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ và cấu trúc</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Tạm bọc <code>JSON.stringify</code> quanh lệnh <code>emit</code> (nhớ dùng <code>try / finally</code> để trả lại hàm gốc) là bạn đếm được chính xác số lần mã hoá JSON mà không cần sửa lõi Socket.IO.</li>
<li><strong>Nhiệm vụ 3:</strong> Hình dung <code>computeAudienceFromDb</code> như đường ống 2 chặng: Chặng 1 gom ứng viên (<code>friends ∪ threadPeers</code> trừ chính mình); Chặng 2 lọc quyền riêng tư (<code>visibleEnabledSet.has(id) &amp;&amp; !blockedSet.has(id)</code>).</li>
<li><strong>Nhiệm vụ 4:</strong> Tách hẳn <em>cách đếm socket</em> (<code>addSocketRef</code> / <code>removeSocketRef</code> / <code>currentSocketCount</code>) khỏi <em>quy tắc phát presence</em> (0→1 báo online, 1→0 báo ngay hay debounce). Nhờ vậy chế độ 1 worker dùng Map và 2 worker dùng Redis Set xài chung đúng một cỗ máy trạng thái!</li>
<li><strong>Nhiệm vụ 5:</strong> <em>Throttle</em> bắn ở cạnh đầu (gửi ngay khi bắt đầu gõ, rồi khoá trong <code>throttleMs</code>); <em>debounce</em> bắn ở cạnh cuối (reset mỗi phím, chỉ gửi <code>isTyping: false</code> khi im lặng đủ <code>stopDebounceMs</code>).</li>
<li><strong>Nhiệm vụ 6:</strong> Giữ ba khay tách biệt trong <code>createReadReceiptClient</code>: <code>pendingUnread</code> (tin tới lúc tab đang ẩn), <code>readBuffer</code> (tin đã thấy chờ xả lô <code>batch</code>) và <code>maxReadMessageId</code> (ID lớn nhất đã thấy cho chế độ <code>watermark</code>).</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Tên API Socket.IO và Redis cần dùng</summary>
<ul>
<li><strong>Nhiệm vụ 3:</strong> Phát một lượt mã hoá: <code>io.to(audience.map((uid) =&gt; &#96;user:&#36;{uid}&#96;)).emit('presence:update', payload)</code>. Cache-aside với gói <code>redis</code> v4: <code>await redis.get(key)</code>, <code>await redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh))</code>, <code>await redis.del(keys)</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Với <code>redis</code> v4, các lệnh Set viết camelCase: <code>await redis.sAdd(key, socketId)</code>, <code>await redis.expire(key, PRESENCE_SOCKET_TTL_SEC)</code>, <code>await redis.sRem(key, socketId)</code>, <code>await redis.sCard(key)</code>. Điều kiện debounce là <code>reason === 'transport close' || reason === 'ping timeout'</code>.</li>
<li><strong>Nhiệm vụ 5:</strong> Cửa sổ cố định 1 giây cho rate limit: <code>if (!bucket || now &gt; bucket.reset) bucket = { count: 0, reset: now + 1000 }; bucket.count += 1; rateLimiters.set(socket.id, bucket); if (bucket.count &gt; typingRateLimit) return;</code>.</li>
<li><strong>Nhiệm vụ 6:</strong> Trong <code>onVisibilityChange(nextState)</code>, nếu <code>nextState === 'visible'</code> thì duyệt <code>for (const id of pendingUnread) recordVisibleRead(id); pendingUnread.clear();</code>. Phía server, thêm <code>const u = db.getUser(userId); if (!u?.readReceiptsEnabled) return;</code> ở đầu cả ba handler <code>chat:mark-read*</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung mã gần lời giải cho phần dễ sai nhất</summary>
<pre><code class="language-javascript">// Nhiem vu 4: Dung chung 1 may trang thai presence cho ca Map cuc bo va Redis Set
let cancelledPendingOffline = false;
const pendingTimer = pendingOfflineTimers.get(userId);
if (pendingTimer) {
  clearTimeout(pendingTimer);
  pendingOfflineTimers.delete(userId);
  cancelledPendingOffline = true;
}
const activeCount = await addSocketRef(userId, socket.id);
if (activeCount === 1 &amp;&amp; !cancelledPendingOffline) {
  const audience = await audienceService.getAudienceCached(userId);
  emitPresenceTo(io, audience, { userId, online: true, lastSeen: Date.now() });
}

// Khi disconnect:
rateLimiters.delete(socket.id);
if (closed) return;
const remaining = await removeSocketRef(userId, socket.id);
if (closed || remaining &gt; 0) return;
const willReconnect = reason === 'transport close' || reason === 'ping timeout';
if (willReconnect &amp;&amp; offlineDebounceMs &gt; 0) {
  const timer = setTimeout(async () =&gt; {
    pendingOfflineTimers.delete(userId);
    if (closed) return;
    const stillActive = await currentSocketCount(userId);
    if (!closed &amp;&amp; stillActive === 0) await emitOfflineNow(userId);
  }, offlineDebounceMs);
  pendingOfflineTimers.set(userId, timer);
} else {
  await emitOfflineNow(userId);
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead><tbody><tr><td>Nhiệm vụ 1 — Chẩn đoán đúng cả 5 nhóm sự cố Sprint 4</td><td>1</td><td>Chạy <code>kiem-thu.mjs diagnose</code> ra <code>0/4 PASS</code> trên mã khởi đầu; điền đúng cả 5 dòng bảng nguyên nhân gốc.</td></tr><tr><td>Nhiệm vụ 2 — Tự viết script đo bão O(N²) so với audience</td><td>1.5</td><td><code>do-bao-presence.mjs</code> chạy trên cổng <code>19178</code>, in đúng <code>210/40/40</code> (N=20), <code>820/80/80</code> (N=40) và <code>JSON.stringify</code> <code>20/80/20</code> &amp; <code>40/160/40</code>.</td></tr><tr><td>Nhiệm vụ 3 — Presence theo audience, cache Redis &amp; vá chặn giữa phiên</td><td>2</td><td><code>kiem-thu.mjs 3</code> in <code>KET QUA NHIEM VU 3: PASS</code> (0 gói rò người lạ/chính mình/tắt status, 1 stringify, cache HIT tăng 0 truy vấn, 0 offline sau khi chặn).</td></tr><tr><td>Nhiệm vụ 4 — Đếm tham chiếu nhiều tab, debounce &amp; cụm 2 worker Redis</td><td>2</td><td><code>kiem-thu.mjs 4</code> in <code>KET QUA NHIEM VU 4: PASS</code> (2 tab = 1 online, đóng 1/2 = 0 offline, chớp mạng 150ms không nháy, 2 worker SCARD &amp; quan sát <code>kill -9</code>).</td></tr><tr><td>Nhiệm vụ 5 — Typing throttle/debounce, receiver auto-clear &amp; rate limit</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> in <code>KET QUA NHIEM VU 5: PASS</code> (60 phím còn 36 gói, mất stop tự tắt về <code>[]</code>, 100 burst chặn cứng ở 45 gói, dọn <code>rateLimiters</code> khi disconnect).</td></tr><tr><td>Nhiệm vụ 6 — Read receipt 3 mức, chốt tab ẩn, watermark &amp; opt-out</td><td>2</td><td><code>kiem-thu.mjs 6</code> và <code>kiem-thu.mjs all</code> thoát mã <code>0</code> với <code>4/4 nhiem vu PASS</code> (tab ẩn = 0 READ, watermark = <code>1/1/1</code>, opt-out = 0 READ/DB write).</td></tr><tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Tất cả mục xanh, không để sót tiến trình server hay Redis chạy nền.</td></tr></tbody></table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>0. Đáp án Nhiệm vụ 1 (bảng chẩn đoán &amp; 3 câu hỏi):</strong></p>
<table><thead><tr><th>Triệu chứng nhìn thấy trong output</th><th>Bài nền Chương 4</th><th>Hàm / dòng hỏng chính xác trong <code>chay/io-lab-4/khoi-dau/presence-gateway.mjs</code></th></tr></thead><tbody><tr><td><code>Chi(off)=1 Em(stranger)=1 An(self)=1</code> và <code>ttl=-2</code></td><td>4.1 &amp; 4.2</td><td><code>emitPresenceTo()</code> dòng 18 gọi <code>io.emit('presence:update', payload)</code> toàn cục; <code>computeAudienceFromDb()</code> dòng 32–36 quên loại chính <code>userId</code>, quên gọi <code>findBlockedBetween</code> và <code>findVisibleEnabledUsers</code>; <code>getAudienceCached()</code> dòng 44 không đọc/ghi Redis (<code>get</code>/<code>setEx</code>) nên TTL ra <code>-2</code>, và <code>invalidateUsers()</code> dòng 47–53 để trống.</td></tr><tr><td><code>Binh(9) chan An(7) giua phien -&gt; Binh=1</code></td><td>4.2</td><td><code>createPresenceGateway()</code> dòng 108 chốt cứng <code>socket.data.presenceAudience</code> lúc connect, và handler <code>disconnect</code> dòng 188 dùng lại mảng cũ này thay vì gọi <code>await audienceService.getAudienceCached(userId)</code> (kèm lỗi <code>emitPresenceTo</code> dòng 18 phát toàn cục và <code>invalidateUsers</code> dòng 47–53 không xoá cache).</td></tr><tr><td><code>dong tab 2 -&gt; offline=1</code> và <code>dong tab W1 -&gt; offline=1</code></td><td>4.3</td><td><code>onlineUserIds</code> (dòng 84) chỉ là <code>Set&lt;userId&gt;</code> phẳng, không đếm số socket theo user; nhánh connect (dòng 109–114) luôn phát <code>online: true</code> mà không kiểm bước 0→1 hay huỷ debounce; <code>disconnect</code> (dòng 178–193) xoá thẳng <code>userId</code> và phát <code>online: false</code> ngay khi đóng tab đầu, thiếu debounce <code>transport close</code> và bỏ qua <code>useRedisPresence</code> (dòng 182).</td></tr><tr><td><code>60 phim -&gt; 549 goi</code>, <code>sau 400ms=[30]</code>, <code>100 burst -&gt; 900 goi</code></td><td>4.4</td><td><code>createTypingSender().onKeystroke()</code> dòng 230 gửi <code>isTyping: true</code> ở mọi phím (bỏ qua <code>throttleMs</code>); <code>createTypingReceiver().onTyping()</code> dòng 254–265 không có <code>Map&lt;userId, Timeout&gt;</code> tự tắt (bỏ qua <code>autoClearMs</code>); handler <code>thread:typing</code> phía server (dòng 120–126) không có rate limit và không ghi/xoá <code>rateLimiters</code>.</td></tr><tr><td><code>tab Ha AN -&gt; READ=1</code> và <code>watermark: up=50 db=50 down=50</code></td><td>4.5</td><td><code>createReadReceiptClient().onNewMessage()</code> dòng 307 và <code>onMessageInView()</code> dòng 317 gọi <code>chat:mark-read</code> vô điều kiện mà không kiểm <code>getVisibilityState() === 'visible'</code> và bỏ qua <code>mode</code> (<code>onVisibilityChange</code> dòng 319–322 và <code>flush</code> dòng 323–325 để trống); 3 handler <code>chat:mark-read*</code> phía server (dòng 148, 157, 168) không kiểm <code>db.getUser(userId)?.readReceiptsEnabled</code>.</td></tr></tbody></table>
<p><strong>Đáp án 3 câu hỏi chẩn đoán:</strong></p>
<ol>
<li><code>emitPresenceTo</code> đang gọi <code>io.emit()</code> một lần nên cũng chỉ gọi <code>JSON.stringify</code> đúng 1 lần — con số <code>1</code> che giấu lỗi thật là phát toàn cục tới cả người lạ, chính mình và tài khoản tắt trạng thái. Khi sửa thành một lượt <code>io.to(rooms).emit()</code>, ta giữ nguyên <code>JSON.stringify = 1</code> nhưng chỉ phát tới đúng tập audience đã lọc riêng tư.</li>
<li>Mã khởi đầu bỏ qua <code>useRedisPresence</code> (<code>void useRedisPresence</code> ở dòng 182) nên không bao giờ ghi vào Redis <code>presence:sockets:7</code>, khiến <code>SCARD</code> bằng <code>0</code> ngay từ đầu. Sau khi sửa Nhiệm vụ 4, Worker 2 ghi socket ID bằng <code>SADD</code> và khi bị <code>SIGKILL</code> thì chết trước lúc kịp chạy <code>SREM</code> — để lại <code>SCARD=1</code> mồ côi trong khi <code>fetchSockets()</code> trả về <code>0</code>.</li>
<li>Trên mã khởi đầu, <code>thread:typing</code> không thêm phần tử nào vào <code>rateLimiters</code> nên kích thước luôn là <code>0 -&gt; 0</code>. Khi đã bật rate limit, <code>truoc=2</code> đếm cả bucket của User 20 (vẫn đang kết nối từ 5a) lẫn bucket của socket tấn công (5c); khi kẻ tấn công ngắt kết nối, <code>rateLimiters.delete(socket.id)</code> hạ kích thước xuống <code>sau=1</code>.</li>
</ol>

<p><strong>1. Mã hoàn chỉnh Nhiệm vụ 2 (<code>chay/io-lab-4/giai/do-bao-presence.mjs</code>):</strong></p>
<pre><code class="language-javascript">// do-bao-presence.mjs — Nhiem vu 2: Tu viet script do bao O(N^2) vs emitPresenceTo(audience)
// Chay: node chay/io-lab-4/giai/do-bao-presence.mjs
// Cong: 19178 (trong dai 19150-19199)

import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: qua 25 giay.');
  process.exit(1);
}, 25000);
HARD_TIMEOUT.unref();

const PORT = 19178;
const AUDIENCE_SIZE = 4; // moi user co 4 ban (u±1, u±2 theo vong tron)
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function audienceOf(u, n) {
  const out = [];
  for (let k = 1; k &lt;= AUDIENCE_SIZE / 2; k++) {
    out.push((u + k) % n);
    out.push((u - k + n) % n);
  }
  return out;
}

async function measureStorm(mode, n) {
  const io = new Server(PORT);
  let stringifyCalls = 0;

  io.on('connection', (socket) =&gt; {
    const u = Number(socket.handshake.auth.userId);
    socket.join(&#96;user:&#36;{u}&#96;);
    const payload = { userId: u, online: true, lastSeen: 1 };

    const orig = JSON.stringify;
    JSON.stringify = (...args) =&gt; {
      stringifyCalls += 1;
      return orig(...args);
    };
    try {
      if (mode === 'naive') {
        io.emit('presence:update', payload);
      } else if (mode === 'loop-to') {
        for (const peer of audienceOf(u, n)) {
          io.to(&#96;user:&#36;{peer}&#96;).emit('presence:update', payload);
        }
      } else if (mode === 'batch-to') {
        const rooms = audienceOf(u, n).map((peer) =&gt; &#96;user:&#36;{peer}&#96;);
        io.to(rooms).emit('presence:update', payload);
      }
    } finally {
      JSON.stringify = orig;
    }
    socket.emit('joined');
  });

  const clients = [];
  let totalPacketsReceived = 0;
  let strangerPackets = 0;

  try {
    // Mo phong N client noi lai lan luot sau deploy (thu tu xac dinh de cong thuc khop 100%)
    for (let u = 0; u &lt; n; u++) {
      const peers = new Set(audienceOf(u, n));
      const c = clientIo(&#96;http://127.0.0.1:&#36;{PORT}&#96;, {
        transports: ['websocket'],
        reconnection: false,
        forceNew: true,
        auth: { userId: u },
      });
      c.on('presence:update', (p) =&gt; {
        totalPacketsReceived += 1;
        if (!peers.has(p.userId)) strangerPackets += 1;
      });
      await new Promise((resolve) =&gt; c.once('joined', resolve));
      clients.push(c);
    }
    await wait(80);
    return { totalPacketsReceived, strangerPackets, stringifyCalls };
  } finally {
    for (const c of clients) c.close();
    await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    await wait(40);
  }
}

console.log('=== DO BAO PRESENCE KHI DEPLOY RECONNECT (audience = 4) ===');
for (const n of [20, 40]) {
  const naive = await measureStorm('naive', n);
  const loopTo = await measureStorm('loop-to', n);
  const batchTo = await measureStorm('batch-to', n);
  const expectedNaive = (n * (n + 1)) / 2;
  const expectedAud = (n * AUDIENCE_SIZE) / 2;
  const ratio = (naive.totalPacketsReceived / batchTo.totalPacketsReceived).toFixed(1);

  console.log(&#96;N=&#36;{String(n).padStart(2)} | io.emit (O(N^2)):   packets=&#36;{String(naive.totalPacketsReceived).padStart(4)} (ly thuyet &#36;{expectedNaive}) | stranger_or_self=&#36;{String(naive.strangerPackets).padStart(4)} | JSON.stringify=&#36;{naive.stringifyCalls}&#96;);
  console.log(&#96;N=&#36;{String(n).padStart(2)} | loop io.to(user):   packets=&#36;{String(loopTo.totalPacketsReceived).padStart(4)} (ly thuyet &#36;{expectedAud})  | stranger_or_self=&#36;{String(loopTo.strangerPackets).padStart(4)} | JSON.stringify=&#36;{loopTo.stringifyCalls}&#96;);
  console.log(&#96;N=&#36;{String(n).padStart(2)} | io.to([rooms]):     packets=&#36;{String(batchTo.totalPacketsReceived).padStart(4)} (ly thuyet &#36;{expectedAud})  | stranger_or_self=&#36;{String(batchTo.strangerPackets).padStart(4)} | JSON.stringify=&#36;{batchTo.stringifyCalls} | giam &#36;{ratio}x&#96;);
}
process.exit(0);</code></pre>

<p><strong>2. Mã gateway và client helper đã vá đầy đủ (<code>chay/io-lab-4/giai/presence-gateway.mjs</code>):</strong></p>
<pre><code class="language-javascript">// presence-gateway.mjs — LOI GIAI THAM KHAO cho Lab chuong 4 (LabFlow Live Desk - Sprint 4)

import { Server } from 'socket.io';

export const AUDIENCE_TTL_SEC = 300;
export const PRESENCE_SOCKET_TTL_SEC = 3600;
export const TYPING_RATE_LIMIT_PER_SEC = 5;

export function emitPresenceTo(io, audience, payload) {
  if (!audience || audience.length === 0) return;
  const rooms = audience.map((uid) =&gt; &#96;user:&#36;{uid}&#96;);
  // Goi 1 luot io.to(rooms).emit -&gt; chi JSON.stringify 1 lan thay vi |audience| lan
  io.to(rooms).emit('presence:update', payload);
}

export function createAudienceService(db, redis) {
  const keyOf = (userId) =&gt; &#96;presence:audience:&#36;{userId}&#96;;

  async function computeAudienceFromDb(userId) {
    // Vong 1 song song: friends U threadPeers
    const [friendIds, threadPeerIds] = await Promise.all([
      db.findFriendIds(userId),
      db.findThreadPeerIds(userId),
    ]);
    const candidates = [...new Set([...friendIds, ...threadPeerIds])].filter(
      (id) =&gt; id !== userId,
    );
    if (candidates.length === 0) return [];

    // Vong 2 song song: loc block hai chieu + tai khoan enabled &amp; showActiveStatus=true
    const [blockedSet, visibleEnabledSet] = await Promise.all([
      db.findBlockedBetween(userId, candidates),
      db.findVisibleEnabledUsers(candidates),
    ]);
    return candidates
      .filter((id) =&gt; visibleEnabledSet.has(id) &amp;&amp; !blockedSet.has(id))
      .sort((a, b) =&gt; a - b);
  }

  async function getAudienceCached(userId) {
    if (!redis) return computeAudienceFromDb(userId);
    const key = keyOf(userId);
    const cached = await redis.get(key);
    if (cached !== null) {
      return JSON.parse(cached);
    }
    const fresh = await computeAudienceFromDb(userId);
    await redis.setEx(key, AUDIENCE_TTL_SEC, JSON.stringify(fresh));
    return fresh;
  }

  async function invalidateUsers(userIds) {
    if (!redis) return;
    const keys = [...new Set(userIds)].map((id) =&gt; keyOf(id));
    if (keys.length &gt; 0) {
      await redis.del(keys);
    }
  }

  return {
    keyOf,
    computeAudienceFromDb,
    getAudienceCached,
    invalidateFriendship: (userA, userB) =&gt; invalidateUsers([userA, userB]),
    invalidateThread: (participantIds) =&gt; invalidateUsers(participantIds),
    invalidateBlock: (blockerId, blockedId) =&gt; invalidateUsers([blockerId, blockedId]),
  };
}

export function createPresenceGateway(
  port,
  {
    db,
    redis = null,
    adapter = null,
    offlineDebounceMs = 2000,
    useRedisPresence = false,
    typingRateLimit = TYPING_RATE_LIMIT_PER_SEC,
  } = {},
) {
  const io = new Server(port, adapter ? { adapter } : undefined);
  const audienceService = createAudienceService(db, redis);
  let closed = false;

  const socketsByUser = new Map();
  const pendingOfflineTimers = new Map();
  const rateLimiters = new Map();

  const socketKeyOf = (userId) =&gt; &#96;presence:sockets:&#36;{userId}&#96;;

  async function addSocketRef(userId, socketId) {
    if (useRedisPresence &amp;&amp; redis) {
      const key = socketKeyOf(userId);
      await redis.sAdd(key, socketId);
      await redis.expire(key, PRESENCE_SOCKET_TTL_SEC);
      return redis.sCard(key);
    }
    let set = socketsByUser.get(userId);
    if (!set) {
      set = new Set();
      socketsByUser.set(userId, set);
    }
    set.add(socketId);
    return set.size;
  }

  async function removeSocketRef(userId, socketId) {
    if (useRedisPresence &amp;&amp; redis) {
      const key = socketKeyOf(userId);
      await redis.sRem(key, socketId);
      return redis.sCard(key);
    }
    const set = socketsByUser.get(userId);
    if (!set) return 0;
    set.delete(socketId);
    if (set.size === 0) {
      socketsByUser.delete(userId);
      return 0;
    }
    return set.size;
  }

  async function currentSocketCount(userId) {
    if (useRedisPresence &amp;&amp; redis) {
      return redis.sCard(socketKeyOf(userId));
    }
    return socketsByUser.get(userId)?.size ?? 0;
  }

  async function emitOfflineNow(userId) {
    if (closed) return;
    const lastSeen = Date.now();
    db.updateLastActiveAt(userId, lastSeen);
    // Luon lay lai audience moi nhat (da invalidate neu bi chan giua phien) -&gt; KHONG ro cho nguoi chan!
    const freshAudience = await audienceService.getAudienceCached(userId);
    if (closed) return;
    emitPresenceTo(io, freshAudience, { userId, online: false, lastSeen });
  }

  io.on('connection', async (socket) =&gt; {
    const userId = Number(socket.handshake.auth?.userId);
    const initialThreads = Array.isArray(socket.handshake.auth?.threads)
      ? socket.handshake.auth.threads
      : [];

    socket.data.userId = userId;
    socket.join(&#96;user:&#36;{userId}&#96;);
    for (const tid of initialThreads) {
      socket.join(&#96;thread:&#36;{tid}&#96;);
    }

    let cancelledPendingOffline = false;
    const pendingTimer = pendingOfflineTimers.get(userId);
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingOfflineTimers.delete(userId);
      cancelledPendingOffline = true;
    }

    const activeCount = await addSocketRef(userId, socket.id);
    if (activeCount === 1 &amp;&amp; !cancelledPendingOffline) {
      const audience = await audienceService.getAudienceCached(userId);
      emitPresenceTo(io, audience, {
        userId,
        online: true,
        lastSeen: Date.now(),
      });
    }

    socket.on('thread:typing', ({ threadId, isTyping }) =&gt; {
      const now = Date.now();
      let bucket = rateLimiters.get(socket.id);
      if (!bucket || now &gt; bucket.reset) {
        bucket = { count: 0, reset: now + 1000 };
      }
      bucket.count += 1;
      rateLimiters.set(socket.id, bucket);
      if (bucket.count &gt; typingRateLimit) return;

      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('thread:typing', {
        threadId,
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    socket.on('chat:send', async ({ threadId, text }, ack) =&gt; {
      const msg = await db.insertMessage({ threadId, senderId: userId, text });
      if (typeof ack === 'function') {
        ack({ ok: true, messageId: msg.id });
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:new-message', msg);
    });

    socket.on('chat:new-message-ack', async ({ messageId }) =&gt; {
      const msg = db.getMessage(messageId);
      if (!msg) return;
      await db.upsertDelivery(messageId, userId);
      io.to(&#96;user:&#36;{msg.senderId}&#96;).emit('chat:delivered', {
        messageId,
        userId,
      });
    });

    socket.on('chat:mark-read', async ({ threadId, messageId }) =&gt; {
      const u = db.getUser(userId);
      if (!u?.readReceiptsEnabled) return;
      await db.insertMessageSeen(messageId, userId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        messageId,
      });
    });

    socket.on('chat:mark-read-batch', async ({ threadId, messageIds }) =&gt; {
      const u = db.getUser(userId);
      if (!u?.readReceiptsEnabled) return;
      const ids = Array.isArray(messageIds) ? messageIds : [];
      if (ids.length === 0) return;
      for (const messageId of ids) {
        await db.insertMessageSeen(messageId, userId);
      }
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read-batch', {
        threadId,
        userId,
        messageIds: ids,
      });
    });

    socket.on('chat:mark-read-watermark', async ({ threadId, lastReadMessageId }) =&gt; {
      const u = db.getUser(userId);
      if (!u?.readReceiptsEnabled) return;
      await db.upsertThreadReadWatermark(threadId, userId, lastReadMessageId);
      socket.to(&#96;thread:&#36;{threadId}&#96;).emit('chat:read', {
        threadId,
        userId,
        lastReadMessageId,
      });
    });

    socket.on('disconnect', async (reason) =&gt; {
      rateLimiters.delete(socket.id);
      if (closed) return;
      const remaining = await removeSocketRef(userId, socket.id);
      if (closed || remaining &gt; 0) return;

      const willReconnect = reason === 'transport close' || reason === 'ping timeout';
      if (willReconnect &amp;&amp; offlineDebounceMs &gt; 0) {
        const existing = pendingOfflineTimers.get(userId);
        if (existing) clearTimeout(existing);
        const timer = setTimeout(async () =&gt; {
          pendingOfflineTimers.delete(userId);
          if (closed) return;
          const stillActive = await currentSocketCount(userId);
          if (closed) return;
          if (stillActive === 0) {
            await emitOfflineNow(userId);
          }
        }, offlineDebounceMs);
        pendingOfflineTimers.set(userId, timer);
      } else {
        await emitOfflineNow(userId);
      }
    });

    socket.emit('gateway:ready', { userId });
  });

  return {
    io,
    port,
    audienceService,
    socketsByUser,
    rateLimiters,
    async close() {
      closed = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
    },
  };
}

export function createTypingSender(
  socket,
  threadId,
  { throttleMs = 3000, stopDebounceMs = 3000 } = {},
) {
  let lastEmitAt = 0;
  let isCurrentlyTyping = false;
  let stopTimer = null;

  return {
    onKeystroke() {
      const now = Date.now();
      if (!isCurrentlyTyping || now - lastEmitAt &gt;= throttleMs) {
        socket.emit('thread:typing', { threadId, isTyping: true });
        lastEmitAt = now;
        isCurrentlyTyping = true;
      }
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() =&gt; {
        if (isCurrentlyTyping) {
          socket.emit('thread:typing', { threadId, isTyping: false });
          isCurrentlyTyping = false;
          lastEmitAt = 0;
        }
      }, stopDebounceMs);
    },
    onSendOrClear() {
      clearTimeout(stopTimer);
      stopTimer = null;
      if (isCurrentlyTyping) {
        socket.emit('thread:typing', { threadId, isTyping: false });
        isCurrentlyTyping = false;
        lastEmitAt = 0;
      }
    },
    destroy() {
      clearTimeout(stopTimer);
      stopTimer = null;
    },
  };
}

export function createTypingReceiver(socket, { autoClearMs = 3500 } = {}) {
  const typingUsers = new Set();
  const typingTimers = new Map();

  const clearUser = (uid) =&gt; {
    const t = typingTimers.get(uid);
    if (t) {
      clearTimeout(t);
      typingTimers.delete(uid);
    }
    typingUsers.delete(uid);
  };

  const onTyping = ({ userId, isTyping }) =&gt; {
    if (isTyping) {
      typingUsers.add(userId);
      const existing = typingTimers.get(userId);
      if (existing) clearTimeout(existing);
      typingTimers.set(
        userId,
        setTimeout(() =&gt; {
          typingTimers.delete(userId);
          typingUsers.delete(userId);
        }, autoClearMs),
      );
    } else {
      clearUser(userId);
    }
  };

  socket.on('thread:typing', onTyping);

  return {
    getTypingUsers() {
      return [...typingUsers].sort((a, b) =&gt; a - b);
    },
    destroy() {
      socket.off('thread:typing', onTyping);
      for (const t of typingTimers.values()) clearTimeout(t);
      typingTimers.clear();
      typingUsers.clear();
    },
  };
}

export function createReadReceiptClient(
  socket,
  {
    threadId,
    getVisibilityState = () =&gt; 'visible',
    mode = 'watermark',
    batchIntervalMs = 100,
  } = {},
) {
  const pendingUnread = new Set();
  const readBuffer = new Set();
  let maxReadMessageId = null;

  function flush() {
    if (mode === 'batch') {
      if (readBuffer.size === 0) return;
      socket.emit('chat:mark-read-batch', {
        threadId,
        messageIds: [...readBuffer].sort((a, b) =&gt; a - b),
      });
      readBuffer.clear();
    } else if (mode === 'watermark') {
      if (maxReadMessageId === null) return;
      const lastId = maxReadMessageId;
      maxReadMessageId = null;
      socket.emit('chat:mark-read-watermark', {
        threadId,
        lastReadMessageId: lastId,
      });
    }
  }

  function recordVisibleRead(messageId) {
    if (mode === 'single') {
      socket.emit('chat:mark-read', { threadId, messageId });
    } else if (mode === 'batch') {
      readBuffer.add(messageId);
    } else if (mode === 'watermark') {
      maxReadMessageId =
        maxReadMessageId === null ? messageId : Math.max(maxReadMessageId, messageId);
    }
  }

  const flushTimer =
    mode === 'batch' || mode === 'watermark'
      ? setInterval(flush, batchIntervalMs)
      : null;

  const onNewMessage = (msg) =&gt; {
    if (msg.threadId !== threadId) return;
    socket.emit('chat:new-message-ack', { messageId: msg.id });

    if (getVisibilityState() === 'visible') {
      recordVisibleRead(msg.id);
    } else {
      pendingUnread.add(msg.id);
    }
  };

  socket.on('chat:new-message', onNewMessage);

  return {
    onMessageInView(messageId) {
      if (getVisibilityState() === 'visible') {
        recordVisibleRead(messageId);
      } else {
        pendingUnread.add(messageId);
      }
    },
    onVisibilityChange(nextState) {
      if (nextState !== 'visible') return;
      for (const id of pendingUnread) {
        recordVisibleRead(id);
      }
      pendingUnread.clear();
    },
    flush,
    destroy() {
      if (flushTimer) clearInterval(flushTimer);
      socket.off('chat:new-message', onNewMessage);
      pendingUnread.clear();
      readBuffer.clear();
      maxReadMessageId = null;
    },
  };
}</code></pre>

<p><strong>3. Output nghiệm thu đã chạy thật (đo trên máy soạn: macOS arm64, Node 26.8.1, Socket.IO 4.8.3, Redis 8.2.2):</strong></p>
<div class="out">[PASS] Nhiem vu 3 (Presence Audience &amp; Redis Cache)
[PASS] Nhiem vu 4 (Multi-tab, Debounce &amp; 2-Worker Redis)
[PASS] Nhiem vu 5 (Typing Throttle, Auto-clear &amp; Rate Limit)
[PASS] Nhiem vu 6 (Read Receipt 3 muc, Watermark &amp; Opt-out)
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>

<p><strong>Giải thích vì sao chọn từng quyết định:</strong></p>
<ul>
<li><strong>Một lượt <code>io.to(rooms).emit(...)</code>:</strong> Truyền mảng phòng giúp Socket.IO gọi <code>JSON.stringify</code> đúng một lần và tự khử trùng người nhận, cắt đồng thời chi phí mã hoá CPU lẫn lưu lượng mạng.</li>
<li><strong>Lấy lại audience từ cache khi disconnect:</strong> Một lượt <code>GET</code> Redis chỉ tốn ~1 ms khi cache ấm, nhưng bảo đảm mọi cú chặn người dùng giữa phiên (vốn đã xoá cache cả hai phía) chặn đứt rò rỉ gói <code>online: false</code> ngay lập tức.</li>
<li><strong>Cờ <code>closed</code> cho handler disconnect bất đồng bộ:</strong> Khi tắt server êm (graceful shutdown), socket ngắt kết nối bất đồng bộ song song với lúc đóng Redis client; chốt <code>if (closed) return</code> tránh lỗi <code>ClientClosedError</code> không được bắt.</li>
<li><strong>Typing không giữ state ở server + phòng thủ 3 tầng:</strong> Không lưu state giúp RAM server O(1) và mở rộng nhiều worker cực dễ, trong khi throttle phía gửi, auto-clear phía nhận và rate limit ở server phụ trách độc lập ba bài toán: chi phí, tính đúng đắn giao diện và bảo mật chống spam.</li>
<li><strong>Mốc watermark thay vì một dòng mỗi tin nhắn:</strong> Một lệnh upsert <code>MessageRead(threadId, userId, lastReadMessageId)</code> gom O(số tin) lượt ghi CSDL về O(1) mà vẫn hiển thị trọn vẹn trạng thái "đã xem tới tin X".</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>API ảnh chụp trạng thái lúc mới mở app (Initial presence snapshot):</strong> Sự kiện <code>presence:update</code> chỉ phát khi ai đó <em>đổi</em> trạng thái — người vừa mở app sẽ thấy mọi bạn bè đều xám cho tới khi có người tình cờ vào/ra. Hãy thêm sự kiện <code>presence:snapshot</code> (kèm ack) trả về trạng thái đang online + <code>lastActiveAt</code> của đúng tập audience người gọi bằng Redis <code>SCARD</code> (hoặc <code>fetchSockets()</code>). <strong>Đạt khi:</strong> Một user vừa kết nối lập tức nhìn thấy bạn bè đang online hiện <code>online: true</code> mà không cần đợi ai nối lại.</li>
<li><strong>Rate limiter phân tán trên Redis cho cụm nhiều worker:</strong> Bộ đếm rate limit typing ở Nhiệm vụ 5 nằm trong <code>Map</code> từng tiến trình — nếu kẻ xấu chia đều 5 gói/giây lên 4 worker thì vẫn bắn được 20 gói/giây! Hãy chuyển bộ đếm sang Redis bằng thao tác nguyên tử kèm TTL (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a> và <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>). <strong>Đạt khi:</strong> Bắn 50 event typing chia đều sang 2 worker trong 1 giây chỉ cho lọt tối đa tổng cộng 5 gói.</li>
<li><strong>Tự dọn socket mồ côi &amp; gia hạn TTL theo heartbeat trong Redis:</strong> Xử lý <em>cả hai</em> điểm yếu của việc chỉ đặt <code>EXPIRE 3600</code> tĩnh lúc <code>SADD</code>: (a) ở Nhiệm vụ 4b, khi Worker 2 chết <code>kill -9</code> thì <code>presence:sockets:7</code> còn dư 1 socket mồ côi tới 3.600 giây — hãy gắn tiền tố mã worker vào phần tử Redis Set hoặc chạy chu kỳ đối chiếu bằng <code>fetchSockets()</code> để dọn socket của worker chết trong vòng 5 giây; và (b) gia hạn <code>EXPIRE</code> cho các socket đang sống mỗi 30–60 giây (hoặc trong <code>socket.conn.on('heartbeat', ...)</code> của Engine.IO) để một tab mở quá thời hạn TTL không bao giờ bị mất key Redis, không phát lặp <code>online: true</code> và không báo offline sai khi đóng tab thứ hai. <strong>Đạt khi:</strong> Sau khi <code>SIGKILL</code> Worker 2, cả <code>SCARD</code> lẫn <code>fetchSockets()</code> tự hội tụ về <code>0</code>; đồng thời với TTL kiểm thử ngắn (ví dụ 2 giây) kèm nhịp gia hạn 500 ms, Tab 1 vẫn giữ được key quá 3 giây và việc mở rồi đóng Tab 2 tạo ra 0 gói <code>online</code> lặp và 0 gói <code>offline</code> giả.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở mọi đội backend Node.js làm tính năng chat, cộng tác hoặc dashboard thời gian thực (dự án FPT Software, hệ thống CSKH, hay chính cuongthai.com và đồ án SWP391 LabFlow), tầng presence và tín hiệu chat là nguồn gây nghẽn bất ngờ số 1 mỗi lần deploy và cũng hay dính lỗi rò rỉ quyền riêng tư nhất.</p>
<ul>
<li><strong>Câu 1: "App chat chạy êm ở 100 user, nhưng cứ deploy lúc có 10.000 user online là server Node chạm 100% CPU và hàng nghìn client không nối lại được. Bạn kiểm tra chỗ nào đầu tiên?"</strong><br /><em>Trả lời mẫu:</em> Kiểm tra hai nút thắt ngay lập tức: (1) có gọi <code>io.emit('presence:update')</code> toàn cục hay không — đó là bão O(N²) (~50 triệu gói ở N=10.000, tất cả ghi trên 1 luồng event loop của Node), và (2) có chạy truy vấn CSDL tính audience không cache ngay trong <code>io.on('connection')</code> hay không (10.000 truy vấn cùng lúc làm cạn connection pool Prisma/PostgreSQL). Cách vá: phát bằng <code>emitPresenceTo(audience)</code> qua một lượt <code>io.to(rooms).emit()</code> và bọc audience trong cache-aside Redis TTL 5 phút kèm xoá cache khi đổi bạn bè/thread/chặn.</li>
<li><strong>Câu 2: "Làm sao chấm xanh không nhấp nháy khi người dùng mở 3 tab hoặc đi thang máy mất Wi-Fi 1 giây — và khi nhân lên 2 server thì thiết kế đổi gì?"</strong><br /><em>Trả lời mẫu:</em> Dùng đếm tham chiếu (<code>Map&lt;userId, Set&lt;socketId&gt;&gt;</code>) để chỉ phát <code>online: true</code> ở bước 0→1 và <code>online: false</code> ở bước 1→0, ghép cùng debounce ~2 giây cho các lý do rớt mạng tạm thời (<code>transport close</code>, <code>ping timeout</code>) và gửi kèm mốc <code>lastSeen</code>. Khi chạy 2 server trở lên, Map trong RAM bị tách đôi nên phải đưa Set lên Redis (<code>SADD/SREM/SCARD</code> + <code>EXPIRE</code> dự phòng) hoặc hỏi xuyên cụm bằng <code>io.in('user:' + id).fetchSockets()</code> — cách sau còn tự lành ngay khi một worker chết <code>kill -9</code>.</li>
<li><strong>Câu 3: "Vì sao chỉ báo đang-gõ phải sửa ở CẢ phía gửi lẫn phía nhận, và vì sao DELIVERED với READ không được gộp làm một?"</strong><br /><em>Trả lời mẫu:</em> Với typing: throttle/debounce ở phía gửi giải quyết bài toán <em>chi phí</em> (60 phím rút còn ~4 event), auto-clear timeout ở phía nhận giải quyết bài toán <em>đúng đắn</em> (khi người gửi sập tab không kịp gửi stop), còn rate limit ở server chặn DDoS mà vẫn giữ server không state. Với read receipt: DELIVERED chỉ chứng minh máy người nhận đã nhận gói (tick đôi, kể cả khi tab ẩn), còn READ đòi hỏi người dùng thực sự nhìn thấy (<code>IntersectionObserver</code> + <code>document.visibilityState === 'visible'</code>); lưu một mốc watermark theo thread thay vì từng dòng mỗi tin kéo lượt ghi DB từ O(số tin) về O(1).</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Presence storm — O(N²) (Bão trạng thái bậc hai)</span><span class="v">Phát trạng thái toàn cục khi nối lại khiến N người dùng tạo ra N(N+1)/2 gói tin trong vài giây lúc deploy.</span></div>
<div class="kv"><span class="k">Audience (Tập khán giả cần biết)</span><span class="v">Tập nhỏ thực sự cần trạng thái trực tuyến của một người: <code>friends ∪ threadPeers</code> trừ các ngoại lệ riêng tư.</span></div>
<div class="kv"><span class="k">Cache-aside + Invalidation (Bộ đệm đọc-rồi-nạp &amp; xoá đệm)</span><span class="v">Đọc Redis trước, hụt thì hỏi DB rồi lưu kèm TTL (300s), và chủ động xoá khoá mỗi khi quan hệ bạn bè/chặn thay đổi.</span></div>
<div class="kv"><span class="k">Reference counting (Đếm tham chiếu)</span><span class="v">Lưu <code>Set&lt;socketId&gt;</code> theo mỗi user để chỉ báo ngoại tuyến khi tab cuối cùng đóng lại (còn 0 socket).</span></div>
<div class="kv"><span class="k">Disconnect debounce (Trì hoãn báo ngoại tuyến)</span><span class="v">Chờ ~2 giây khi gặp <code>transport close</code>/<code>ping timeout</code> và huỷ báo offline nếu client kịp nối lại.</span></div>
<div class="kv"><span class="k">Throttle vs Debounce (Chặn nhịp vs Chờ ngừng)</span><span class="v">Throttle giới hạn tần suất ở cạnh đầu (tối đa 1 lần typing mỗi 3s); debounce chờ im lặng ở cạnh cuối (gửi stop).</span></div>
<div class="kv"><span class="k">Auto-clear timeout (Hẹn giờ tự tắt)</span><span class="v">Bộ đếm phía client nhận tự xoá dòng "đang gõ…" nếu người gửi rớt mạng mà không kịp gửi gói dừng.</span></div>
<div class="kv"><span class="k">Thread read watermark (Mốc đọc theo cuộc chat)</span><span class="v">Lưu đúng một dòng <code>(threadId, userId, lastReadMessageId/lastReadAt)</code> thay vì một dòng DB cho mỗi tin nhắn đã đọc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tuyệt đối không dùng <code>io.emit('presence:update')</code> toàn cục: thay bằng một lượt <code>io.to(rooms).emit()</code> tới đúng <code>audience</code> đã lọc quyền riêng tư (<code>friends ∪ threadPeers</code> trừ chặn hai chiều, tài khoản khoá và tài khoản tắt trạng thái).</li>
<li>Cache danh sách audience trong Redis (TTL 300s), xoá cache <em>cả hai</em> phía mỗi khi đổi bạn bè/thread/chặn và không dùng lại <code>socket.data.presenceAudience</code> đóng băng lúc connect.</li>
<li>Hỗ trợ nhiều tab bằng đếm tham chiếu (<code>Set&lt;socketId&gt;</code> theo user hoặc Redis <code>SADD/SREM/SCARD</code> + <code>EXPIRE 3600</code> trong cụm), ghép debounce cho <code>transport close</code> + <code>lastSeen</code>, và hiểu cơ chế tự lành của <code>fetchSockets()</code> khi worker chết đột ngột.</li>
<li>Giữ typing indicator không state trên server và chốt đủ ba lớp: throttle + stop debounce ở người gửi (giảm ~15× số gói), hẹn giờ tự tắt ở người nhận (không kẹt UI) và rate limit 5/s ở server nhớ dọn sạch khi <code>disconnect</code>.</li>
<li>Tách rạch ròi SENT (ack server), DELIVERED (ack máy nhận) và READ (tab hiện + trong vùng nhìn); ưu tiên mốc watermark theo thread thay vì ghi từng tin và kiểm công tắc tắt read receipt ngay trên server.</li>
</ul>
<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tài liệu gốc về kiến trúc, room, broadcast và mở rộng nhiều worker cho Socket.IO 4.x.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Tra cứu chi tiết <code>io.to(rooms)</code>, <code>socket.to()</code>, <code>fetchSockets()</code> và danh sách lý do disconnect.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Tra cứu cơ chế ack phía client, tuỳ chọn reconnect và đối tượng Manager <code>socket.io</code>.</span></span>
</a>
</div>
`,
};
